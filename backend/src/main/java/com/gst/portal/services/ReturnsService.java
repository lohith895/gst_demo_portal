package com.gst.portal.services;

import com.gst.portal.models.Invoice;
import com.gst.portal.models.Ledger;
import com.gst.portal.models.ReturnFiling;
import com.gst.portal.repositories.InvoiceRepository;
import com.gst.portal.repositories.LedgerRepository;
import com.gst.portal.repositories.ReturnFilingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@SuppressWarnings("null")
@Service
@RequiredArgsConstructor
public class ReturnsService {

    private final InvoiceRepository invoiceRepository;
    private final LedgerRepository ledgerRepository;
    private final ReturnFilingRepository returnFilingRepository;
    private final GstTaxCalculationService taxCalculationService;
    private final Random random = new Random();

    public Invoice addGstr1Invoice(Invoice invoice, String supplierState) {
        if (invoice.getTaxableValue() == null) invoice.setTaxableValue(0.0);
        if (invoice.getRatePercent() == null) invoice.setRatePercent(18.0);

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                invoice.getTaxableValue(),
                invoice.getRatePercent(),
                supplierState,
                invoice.getPlaceOfSupply()
        );

        invoice.setIgst(calc.getIgst());
        invoice.setCgst(calc.getCgst());
        invoice.setSgst(calc.getSgst());
        invoice.setCess(calc.getCess());
        invoice.setTotalInvoiceValue(calc.getTotalInvoiceValue());
        if (invoice.getImsStatus() == null) {
            invoice.setImsStatus("PENDING");
        }

        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getOutwardInvoices(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriod(gstin, period);
        }
        return invoiceRepository.findBySupplierGstinIgnoreCase(gstin);
    }

    public List<Invoice> getInwardInvoices(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findByReceiverGstinIgnoreCaseAndReturnPeriod(gstin, period);
        }
        return invoiceRepository.findByReceiverGstinIgnoreCase(gstin);
    }

    public Invoice updateImsStatus(String invoiceId, String status) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + invoiceId));
        invoice.setImsStatus(status.toUpperCase());
        return invoiceRepository.save(invoice);
    }

    public GstTaxCalculationService.OffsetResult calculateGstr3bOffset(String gstin, double igstLiab, double cgstLiab, double sgstLiab) {
        Ledger ledger = ledgerRepository.findByGstinIgnoreCase(gstin)
                .orElseGet(() -> Ledger.builder().build());

        double igstCredit = ledger.getCreditLedger() != null && ledger.getCreditLedger().getIgst() != null ? ledger.getCreditLedger().getIgst() : 0.0;
        double cgstCredit = ledger.getCreditLedger() != null && ledger.getCreditLedger().getCgst() != null ? ledger.getCreditLedger().getCgst() : 0.0;
        double sgstCredit = ledger.getCreditLedger() != null && ledger.getCreditLedger().getSgst() != null ? ledger.getCreditLedger().getSgst() : 0.0;

        double igstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getIgst() != null ? ledger.getCashLedger().getIgst().getTax() : 0.0;
        double cgstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getCgst() != null ? ledger.getCashLedger().getCgst().getTax() : 0.0;
        double sgstCash = ledger.getCashLedger() != null && ledger.getCashLedger().getSgst() != null ? ledger.getCashLedger().getSgst().getTax() : 0.0;

        return taxCalculationService.computeItcOffset(
                igstLiab, cgstLiab, sgstLiab,
                igstCredit, cgstCredit, sgstCredit,
                igstCash, cgstCash, sgstCash
        );
    }

    public ReturnFiling fileGstr3b(String gstin, String period, String fy, double igstLiab, double cgstLiab, double sgstLiab, String mode) {
        GstTaxCalculationService.OffsetResult offset = calculateGstr3bOffset(gstin, igstLiab, cgstLiab, sgstLiab);

        if (!offset.isCanFileWithoutChallan()) {
            throw new IllegalStateException("Insufficient Electronic Cash Ledger balance! Shortfall: ₹" + offset.getTotalShortfall() + ". Please generate and pay challan first.");
        }

        // Debit the Ledgers
        Ledger ledger = ledgerRepository.findByGstinIgnoreCase(gstin).orElseThrow();

        // Debit Credit Ledger
        if (ledger.getCreditLedger() != null) {
            ledger.getCreditLedger().setIgst(Math.max(0.0, ledger.getCreditLedger().getIgst() - offset.getTotalIgstItcUsed()));
            ledger.getCreditLedger().setCgst(Math.max(0.0, ledger.getCreditLedger().getCgst() - offset.getTotalCgstItcUsed()));
            ledger.getCreditLedger().setSgst(Math.max(0.0, ledger.getCreditLedger().getSgst() - offset.getTotalSgstItcUsed()));
        }

        // Debit Cash Ledger
        if (ledger.getCashLedger() != null) {
            debitCashTax(ledger.getCashLedger().getIgst(), offset.getIgstCashRequired());
            debitCashTax(ledger.getCashLedger().getCgst(), offset.getCgstCashRequired());
            debitCashTax(ledger.getCashLedger().getSgst(), offset.getSgstCashRequired());
        }

        ledger.setUpdatedAt(LocalDateTime.now());
        ledgerRepository.save(ledger);

        // Generate Filing Record with ARN
        String statePrefix = gstin.length() >= 2 ? gstin.substring(0, 2) : "27";
        String arn = "AA" + statePrefix + "0526" + String.format("%07d", random.nextInt(10000000));

        double totalLiab = igstLiab + cgstLiab + sgstLiab;
        double totalItcUsed = offset.getTotalIgstItcUsed() + offset.getTotalCgstItcUsed() + offset.getTotalSgstItcUsed();
        double totalCashUsed = offset.getIgstCashRequired() + offset.getCgstCashRequired() + offset.getSgstCashRequired();

        ReturnFiling filing = ReturnFiling.builder()
                .arn(arn)
                .gstin(gstin)
                .returnType("GSTR3B")
                .returnPeriod(period != null ? period : "May 2026")
                .financialYear(fy != null ? fy : "2026-27")
                .filedDate(LocalDateTime.now())
                .status("FILED")
                .verificationMode(mode != null ? mode : "EVC_OTP")
                .totalTaxLiability(totalLiab)
                .itcClaimed(totalItcUsed)
                .taxPaidCash(totalCashUsed)
                .taxPaidItc(totalItcUsed)
                .build();

        return returnFilingRepository.save(filing);
    }

    private void debitCashTax(Ledger.HeadBreakdown head, double debitAmount) {
        if (head != null && head.getTax() != null) {
            head.setTax(Math.max(0.0, Math.round((head.getTax() - debitAmount) * 100.0) / 100.0));
        }
    }
}
