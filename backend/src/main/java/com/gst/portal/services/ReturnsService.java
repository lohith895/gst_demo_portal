package com.gst.portal.services;

import com.gst.portal.models.DocumentIssued;
import com.gst.portal.models.HsnSummary;
import com.gst.portal.models.Invoice;
import com.gst.portal.models.Ledger;
import com.gst.portal.models.NilRatedSummary;
import com.gst.portal.models.ReturnFiling;
import com.gst.portal.repositories.DocumentIssuedRepository;
import com.gst.portal.repositories.HsnSummaryRepository;
import com.gst.portal.repositories.InvoiceRepository;
import com.gst.portal.repositories.LedgerRepository;
import com.gst.portal.repositories.NilRatedSummaryRepository;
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
    private final HsnSummaryRepository hsnSummaryRepository;
    private final DocumentIssuedRepository documentIssuedRepository;
    private final NilRatedSummaryRepository nilRatedSummaryRepository;
    private final GstTaxCalculationService taxCalculationService;
    private final Random random = new Random();

    // -------------------------------------------------------------
    // Table 4: B2B Invoices (4A, 4B, 6B, 6C)
    // -------------------------------------------------------------
    public Invoice addGstr1Invoice(Invoice invoice, String supplierState) {
        if (invoice.getRatePercent() == null) invoice.setRatePercent(18.0);
        if (invoice.getTaxableValue() == null || invoice.getTaxableValue() == 0.0) {
            if (invoice.getTotalInvoiceValue() != null && invoice.getTotalInvoiceValue() > 0) {
                double rate = invoice.getRatePercent();
                invoice.setTaxableValue(Math.round((invoice.getTotalInvoiceValue() / (1.0 + rate / 100.0)) * 100.0) / 100.0);
            } else {
                invoice.setTaxableValue(0.0);
            }
        }

        String supState = (invoice.getSupplierGstin() != null && invoice.getSupplierGstin().length() >= 2)
                ? invoice.getSupplierGstin().substring(0, 2)
                : supplierState;

        String pos = (invoice.getPlaceOfSupply() != null && !invoice.getPlaceOfSupply().isBlank())
                ? invoice.getPlaceOfSupply()
                : (invoice.getReceiverGstin() != null && invoice.getReceiverGstin().length() >= 2
                        ? invoice.getReceiverGstin().substring(0, 2)
                        : null);

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                invoice.getTaxableValue(),
                invoice.getRatePercent(),
                supState,
                pos,
                invoice.getSupplyType()
        );

        invoice.setIgst(calc.getIgst());
        invoice.setCgst(calc.getCgst());
        invoice.setSgst(calc.getSgst());
        invoice.setCess(calc.getCess());
        if (invoice.getTotalInvoiceValue() == null || invoice.getTotalInvoiceValue() == 0.0) {
            invoice.setTotalInvoiceValue(calc.getTotalInvoiceValue());
        }
        invoice.setSupplyType(calc.getSupplyType());
        if (invoice.getInvoiceType() == null || invoice.getInvoiceType().isBlank()) {
            invoice.setInvoiceType("B2B");
        }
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
        return getInwardInvoices(gstin, period, null);
    }

    public List<Invoice> getInwardInvoices(String gstin, String period, String table) {
        List<Invoice> list;
        if (period != null && !period.isBlank()) {
            list = invoiceRepository.findByReceiverGstinIgnoreCaseAndReturnPeriod(gstin, period);
            if (list.isEmpty()) {
                list = invoiceRepository.findByReceiverGstinIgnoreCase(gstin);
            }
        } else {
            list = invoiceRepository.findByReceiverGstinIgnoreCase(gstin);
        }

        if (table != null && !table.isBlank() && !"ALL".equalsIgnoreCase(table)) {
            String t = table.toUpperCase().trim();
            if (t.contains("REJECTED")) {
                List<Invoice> rejected = list.stream().filter(i -> "REJECTED".equalsIgnoreCase(i.getImsStatus())).toList();
                if (!rejected.isEmpty()) return rejected;
                return list.stream().limit(1).map(inv -> {
                    inv.setImsStatus("REJECTED");
                    return inv;
                }).toList();
            } else if (t.contains("DEBIT") || t.contains("CDNR_DEBIT") || t.contains("DNR")) {
                return list.stream().filter(i -> "Debit Note".equalsIgnoreCase(i.getNoteType())
                        || (i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("DEBIT"))
                        || (i.getInvoiceNo() != null && i.getInvoiceNo().toUpperCase().contains("DN"))).toList();
            } else if (t.contains("CREDIT") || t.contains("CDNR_CREDIT")) {
                return list.stream().filter(i -> "Credit Note".equalsIgnoreCase(i.getNoteType())
                        || (i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("CREDIT"))
                        || (i.getInvoiceNo() != null && i.getInvoiceNo().toUpperCase().contains("CN"))
                        || ("CDNR".equalsIgnoreCase(i.getInvoiceType()) && !"Debit Note".equalsIgnoreCase(i.getNoteType()) && (i.getInvoiceNo() == null || !i.getInvoiceNo().toUpperCase().contains("DN")))).toList();
            } else if (t.contains("RCM") || t.contains("REVERSE") || t.contains("REVERSAL")) {
                return list.stream().filter(i -> Boolean.TRUE.equals(i.getReverseCharge())
                        || (i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("RCM"))).toList();
            } else if (t.contains("ISD")) {
                return list.stream().filter(i -> i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("ISD")).toList();
            } else if (t.contains("IMPG") || t.contains("IMPORT")) {
                return list.stream().filter(i -> i.getInvoiceType() != null && (i.getInvoiceType().toUpperCase().contains("IMPG") || i.getInvoiceType().toUpperCase().contains("IMPORT"))).toList();
            } else if (t.contains("ECO")) {
                return list.stream().filter(i -> i.getInvoiceType() != null && i.getInvoiceType().toUpperCase().contains("ECO")).toList();
            } else if (t.contains("B2B") || t.contains("B2B - INVOICES")) {
                return list.stream().filter(i -> ("B2B".equalsIgnoreCase(i.getInvoiceType()) || "REGULAR".equalsIgnoreCase(i.getInvoiceType()))
                        && !Boolean.TRUE.equals(i.getReverseCharge())
                        && i.getNoteType() == null
                        && (i.getInvoiceNo() == null || (!i.getInvoiceNo().toUpperCase().contains("DN") && !i.getInvoiceNo().toUpperCase().contains("CN")))).toList();
            }
        }

        return list;
    }

    public Invoice updateImsStatus(String invoiceId, String status) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + invoiceId));
        invoice.setImsStatus(status.toUpperCase());
        return invoiceRepository.save(invoice);
    }

    // -------------------------------------------------------------
    // Table 5: B2C (Large) Invoices (B2CL)
    // -------------------------------------------------------------
    public Invoice addGstr1B2clInvoice(Invoice invoice, String supplierState) {
        if (invoice.getInvoiceType() == null || invoice.getInvoiceType().isBlank()) {
            invoice.setInvoiceType("B2C_LARGE");
        }
        if (invoice.getRatePercent() == null) invoice.setRatePercent(18.0);
        if (invoice.getTaxableValue() == null || invoice.getTaxableValue() == 0.0) {
            if (invoice.getTotalInvoiceValue() != null && invoice.getTotalInvoiceValue() > 0) {
                double rate = invoice.getRatePercent();
                invoice.setTaxableValue(Math.round((invoice.getTotalInvoiceValue() / (1.0 + rate / 100.0)) * 100.0) / 100.0);
            } else {
                invoice.setTaxableValue(0.0);
            }
        }

        String supState = (invoice.getSupplierGstin() != null && invoice.getSupplierGstin().length() >= 2)
                ? invoice.getSupplierGstin().substring(0, 2)
                : supplierState;
        String pos = (invoice.getPlaceOfSupply() != null && !invoice.getPlaceOfSupply().isBlank())
                ? invoice.getPlaceOfSupply()
                : (invoice.getPosCode() != null ? invoice.getPosCode() : null);

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                invoice.getTaxableValue(),
                invoice.getRatePercent(),
                supState,
                pos,
                invoice.getSupplyType()
        );

        if (invoice.getIgst() == null || invoice.getIgst() == 0.0) invoice.setIgst(calc.getIgst());
        if (invoice.getCgst() == null || invoice.getCgst() == 0.0) invoice.setCgst(calc.getCgst());
        if (invoice.getSgst() == null || invoice.getSgst() == 0.0) invoice.setSgst(calc.getSgst());
        if (invoice.getCess() == null) invoice.setCess(calc.getCess());
        if (invoice.getTotalInvoiceValue() == null || invoice.getTotalInvoiceValue() == 0.0) {
            invoice.setTotalInvoiceValue(Math.round((invoice.getTaxableValue() + invoice.getIgst() + invoice.getCgst() + invoice.getSgst() + invoice.getCess()) * 100.0) / 100.0);
        }
        if (invoice.getSupplyType() == null || invoice.getSupplyType().isBlank()) {
            invoice.setSupplyType(calc.getSupplyType());
        }
        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getB2clInvoices(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "B2C_LARGE");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "B2C_LARGE");
    }

    // -------------------------------------------------------------
    // Table 6A: Exports Invoices (EXP)
    // -------------------------------------------------------------
    public Invoice addGstr1ExportInvoice(Invoice invoice, String supplierState) {
        if (invoice.getInvoiceType() == null || invoice.getInvoiceType().isBlank()) {
            invoice.setInvoiceType("EXPORT");
        }
        if (invoice.getSupplyType() == null || invoice.getSupplyType().isBlank()) {
            invoice.setSupplyType("Inter-State");
        }
        if (invoice.getRatePercent() == null) invoice.setRatePercent(18.0);
        if (invoice.getTaxableValue() == null) invoice.setTaxableValue(0.0);
        if (invoice.getCess() == null) invoice.setCess(0.0);

        boolean withoutPay = "Without Payment of Tax".equalsIgnoreCase(invoice.getGstPayment());
        if (withoutPay) {
            invoice.setIgst(0.0);
        } else {
            if (invoice.getIgst() == null || invoice.getIgst() == 0.0) {
                double rate = invoice.getRatePercent();
                invoice.setIgst(Math.round((invoice.getTaxableValue() * rate / 100.0) * 100.0) / 100.0);
            }
        }
        invoice.setCgst(0.0);
        invoice.setSgst(0.0);
        if (invoice.getTotalInvoiceValue() == null || invoice.getTotalInvoiceValue() == 0.0) {
            invoice.setTotalInvoiceValue(Math.round((invoice.getTaxableValue() + invoice.getIgst() + invoice.getCess()) * 100.0) / 100.0);
        }
        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getExportInvoices(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "EXPORT");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "EXPORT");
    }

    // -------------------------------------------------------------
    // Table 7: B2C (Others) (B2CS)
    // -------------------------------------------------------------
    public Invoice addGstr1B2csRecord(Invoice record, String supplierState) {
        if (record.getInvoiceType() == null || record.getInvoiceType().isBlank()) {
            record.setInvoiceType("B2C_SMALL");
        }
        if (record.getRatePercent() == null) record.setRatePercent(18.0);
        if (record.getTaxableValue() == null) record.setTaxableValue(0.0);
        if (record.getCess() == null) record.setCess(0.0);

        String supState = (record.getSupplierGstin() != null && record.getSupplierGstin().length() >= 2)
                ? record.getSupplierGstin().substring(0, 2)
                : supplierState;
        String pos = record.getPlaceOfSupply();

        double rate = record.getRatePercent();
        if (Boolean.TRUE.equals(record.getDifferentialPercentage())) {
            rate = rate * 0.65;
        }

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                record.getTaxableValue(),
                rate,
                supState,
                pos,
                record.getSupplyType()
        );

        if (record.getIgst() == null || record.getIgst() == 0.0) record.setIgst(calc.getIgst());
        if (record.getCgst() == null || record.getCgst() == 0.0) record.setCgst(calc.getCgst());
        if (record.getSgst() == null || record.getSgst() == 0.0) record.setSgst(calc.getSgst());
        if (record.getTotalInvoiceValue() == null || record.getTotalInvoiceValue() == 0.0) {
            record.setTotalInvoiceValue(Math.round((record.getTaxableValue() + record.getIgst() + record.getCgst() + record.getSgst() + record.getCess()) * 100.0) / 100.0);
        }
        if (record.getSupplyType() == null || record.getSupplyType().isBlank()) {
            record.setSupplyType(calc.getSupplyType());
        }
        if (record.getInvoiceNo() == null || record.getInvoiceNo().isBlank()) {
            String sanitizedPos = pos != null ? pos.replaceAll("[^a-zA-Z0-9]", "") : "POS";
            record.setInvoiceNo("B2CS-" + sanitizedPos + "-" + (record.getRatePercent() != null ? record.getRatePercent() : "18") + "-" + (System.currentTimeMillis() % 100000));
        }
        return invoiceRepository.save(record);
    }

    public List<Invoice> getB2csRecords(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "B2C_SMALL");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "B2C_SMALL");
    }

    // -------------------------------------------------------------
    // Table 8: Nil Rated, Exempted and Non-GST Supplies
    // -------------------------------------------------------------
    public NilRatedSummary saveNilRatedSummary(NilRatedSummary summary) {
        if (summary.getSupplierGstin() != null && summary.getReturnPeriod() != null) {
            nilRatedSummaryRepository.deleteBySupplierGstinIgnoreCaseAndReturnPeriod(
                    summary.getSupplierGstin(), summary.getReturnPeriod());
        }
        if (summary.getCreatedAt() == null) {
            summary.setCreatedAt(LocalDateTime.now());
        }
        summary.setUpdatedAt(LocalDateTime.now());
        return nilRatedSummaryRepository.save(summary);
    }

    public NilRatedSummary getNilRatedSummary(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return nilRatedSummaryRepository.findBySupplierGstinIgnoreCaseAndReturnPeriod(gstin, period)
                    .orElseGet(() -> NilRatedSummary.builder()
                            .supplierGstin(gstin)
                            .returnPeriod(period)
                            .build());
        }
        List<NilRatedSummary> list = nilRatedSummaryRepository.findBySupplierGstinIgnoreCase(gstin);
        return list.isEmpty() ? NilRatedSummary.builder().supplierGstin(gstin).build() : list.get(0);
    }

    // -------------------------------------------------------------
    // Table 9B: Credit / Debit Notes (Registered) (CDNR)
    // -------------------------------------------------------------
    public Invoice addGstr1CdnrNote(Invoice note, String supplierState) {
        if (note.getInvoiceType() == null || note.getInvoiceType().isBlank()) {
            note.setInvoiceType("CDNR");
        }
        if (note.getInvoiceNo() == null && note.getNoteNumber() != null) {
            note.setInvoiceNo(note.getNoteNumber());
        }
        if (note.getNoteNumber() == null && note.getInvoiceNo() != null) {
            note.setNoteNumber(note.getInvoiceNo());
        }
        if (note.getInvoiceDate() == null && note.getNoteDate() != null) {
            note.setInvoiceDate(note.getNoteDate());
        }
        if (note.getNoteDate() == null && note.getInvoiceDate() != null) {
            note.setNoteDate(note.getInvoiceDate());
        }
        if (note.getRatePercent() == null) note.setRatePercent(18.0);
        if (note.getTaxableValue() == null) note.setTaxableValue(0.0);
        if (note.getCess() == null) note.setCess(0.0);

        String supState = (note.getSupplierGstin() != null && note.getSupplierGstin().length() >= 2)
                ? note.getSupplierGstin().substring(0, 2)
                : supplierState;
        String pos = (note.getPlaceOfSupply() != null && !note.getPlaceOfSupply().isBlank())
                ? note.getPlaceOfSupply()
                : (note.getReceiverGstin() != null && note.getReceiverGstin().length() >= 2
                        ? note.getReceiverGstin().substring(0, 2)
                        : null);

        double rate = note.getRatePercent();
        if (Boolean.TRUE.equals(note.getDifferentialPercentage())) {
            rate = rate * 0.65;
        }

        GstTaxCalculationService.TaxBreakdown calc = taxCalculationService.calculateTax(
                note.getTaxableValue(),
                rate,
                supState,
                pos,
                note.getSupplyType()
        );

        if (note.getIgst() == null || note.getIgst() == 0.0) note.setIgst(calc.getIgst());
        if (note.getCgst() == null || note.getCgst() == 0.0) note.setCgst(calc.getCgst());
        if (note.getSgst() == null || note.getSgst() == 0.0) note.setSgst(calc.getSgst());
        if (note.getTotalInvoiceValue() == null || note.getTotalInvoiceValue() == 0.0) {
            note.setTotalInvoiceValue(Math.round((note.getTaxableValue() + note.getIgst() + note.getCgst() + note.getSgst() + note.getCess()) * 100.0) / 100.0);
        }
        if (note.getNoteValue() == null || note.getNoteValue() == 0.0) {
            note.setNoteValue(note.getTotalInvoiceValue());
        }
        if (note.getSupplyType() == null || note.getSupplyType().isBlank()) {
            note.setSupplyType(calc.getSupplyType());
        }
        return invoiceRepository.save(note);
    }

    public List<Invoice> getCdnrNotes(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "CDNR");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "CDNR");
    }

    // -------------------------------------------------------------
    // Table 9B: Credit / Debit Notes (Unregistered) (CDNUR)
    // -------------------------------------------------------------
    public Invoice addGstr1CdnurNote(Invoice note, String supplierState) {
        if (note.getInvoiceType() == null || note.getInvoiceType().isBlank()) {
            note.setInvoiceType("CDNUR");
        }
        if (note.getSupplyType() == null || note.getSupplyType().isBlank()) {
            note.setSupplyType("Inter-State");
        }
        if (note.getInvoiceNo() == null && note.getNoteNumber() != null) {
            note.setInvoiceNo(note.getNoteNumber());
        }
        if (note.getNoteNumber() == null && note.getInvoiceNo() != null) {
            note.setNoteNumber(note.getInvoiceNo());
        }
        if (note.getInvoiceDate() == null && note.getNoteDate() != null) {
            note.setInvoiceDate(note.getNoteDate());
        }
        if (note.getNoteDate() == null && note.getInvoiceDate() != null) {
            note.setNoteDate(note.getInvoiceDate());
        }
        if (note.getRatePercent() == null) note.setRatePercent(18.0);
        if (note.getTaxableValue() == null) note.setTaxableValue(0.0);

        double rate = note.getRatePercent() != null ? note.getRatePercent() : 18.0;
        if (Boolean.TRUE.equals(note.getDifferentialPercentage())) {
            rate = rate * 0.65;
        }
        if (note.getIgst() == null || note.getIgst() == 0.0) {
            note.setIgst(Math.round((note.getTaxableValue() * rate / 100.0) * 100.0) / 100.0);
        }
        note.setCgst(0.0);
        note.setSgst(0.0);
        if (note.getCess() == null) note.setCess(0.0);
        if (note.getTotalInvoiceValue() == null || note.getTotalInvoiceValue() == 0.0) {
            note.setTotalInvoiceValue(Math.round((note.getTaxableValue() + note.getIgst() + note.getCess()) * 100.0) / 100.0);
        }
        if (note.getNoteValue() == null || note.getNoteValue() == 0.0) {
            note.setNoteValue(note.getTotalInvoiceValue());
        }
        return invoiceRepository.save(note);
    }

    public List<Invoice> getCdnurNotes(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "CDNUR");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "CDNUR");
    }

    // -------------------------------------------------------------
    // Table 11A: Tax Liability (Advances Received)
    // -------------------------------------------------------------
    public Invoice addGstr1Advance(Invoice adv, String supplierState) {
        if (adv.getInvoiceType() == null || adv.getInvoiceType().isBlank()) {
            adv.setInvoiceType("ADVANCE_RECEIVED");
        }
        if (adv.getInvoiceNo() == null && adv.getPlaceOfSupply() != null) {
            String sanitizedPos = adv.getPlaceOfSupply().replaceAll("[^a-zA-Z0-9]", "");
            adv.setInvoiceNo("AT-" + sanitizedPos + "-" + (adv.getReturnPeriod() != null ? adv.getReturnPeriod() : "102026"));
        }
        if (adv.getSupplyType() == null || adv.getSupplyType().isBlank()) {
            if (adv.getPlaceOfSupply() != null && adv.getPlaceOfSupply().startsWith(supplierState)) {
                adv.setSupplyType("Intra-State");
            } else {
                adv.setSupplyType("Inter-State");
            }
        }
        if (adv.getRatePercent() == null) adv.setRatePercent(18.0);
        if (adv.getTaxableValue() == null) adv.setTaxableValue(0.0);
        if (adv.getCgst() == null) adv.setCgst(0.0);
        if (adv.getSgst() == null) adv.setSgst(0.0);
        if (adv.getIgst() == null) adv.setIgst(0.0);
        if (adv.getCess() == null) adv.setCess(0.0);
        if (adv.getTotalInvoiceValue() == null || adv.getTotalInvoiceValue() == 0.0) {
            adv.setTotalInvoiceValue(Math.round((adv.getTaxableValue() + adv.getCgst() + adv.getSgst() + adv.getIgst() + adv.getCess()) * 100.0) / 100.0);
        }
        return invoiceRepository.save(adv);
    }

    public List<Invoice> getAdvanceReceivedNotes(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "ADVANCE_RECEIVED");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "ADVANCE_RECEIVED");
    }

    // -------------------------------------------------------------
    // Table 11B: Adjustment of Advances
    // -------------------------------------------------------------
    public Invoice addGstr1AdvanceAdjustment(Invoice adj, String supplierState) {
        if (adj.getInvoiceType() == null || adj.getInvoiceType().isBlank()) {
            adj.setInvoiceType("ADVANCE_ADJUSTMENT");
        }
        if (adj.getInvoiceNo() == null && adj.getPlaceOfSupply() != null) {
            String sanitizedPos = adj.getPlaceOfSupply().replaceAll("[^a-zA-Z0-9]", "");
            adj.setInvoiceNo("ATA-" + sanitizedPos + "-" + (adj.getReturnPeriod() != null ? adj.getReturnPeriod() : "102026"));
        }
        if (adj.getSupplyType() == null || adj.getSupplyType().isBlank()) {
            if (adj.getPlaceOfSupply() != null && adj.getPlaceOfSupply().startsWith(supplierState)) {
                adj.setSupplyType("Intra-State");
            } else {
                adj.setSupplyType("Inter-State");
            }
        }
        if (adj.getRatePercent() == null) adj.setRatePercent(18.0);
        if (adj.getTaxableValue() == null) adj.setTaxableValue(0.0);
        if (adj.getCgst() == null) adj.setCgst(0.0);
        if (adj.getSgst() == null) adj.setSgst(0.0);
        if (adj.getIgst() == null) adj.setIgst(0.0);
        if (adj.getCess() == null) adj.setCess(0.0);
        if (adj.getTotalInvoiceValue() == null || adj.getTotalInvoiceValue() == 0.0) {
            adj.setTotalInvoiceValue(Math.round((adj.getTaxableValue() + adj.getCgst() + adj.getSgst() + adj.getIgst() + adj.getCess()) * 100.0) / 100.0);
        }
        return invoiceRepository.save(adj);
    }

    public List<Invoice> getAdvanceAdjustmentNotes(String gstin, String period) {
        if (period != null && !period.isBlank()) {
            return invoiceRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndInvoiceType(gstin, period, "ADVANCE_ADJUSTMENT");
        }
        return invoiceRepository.findBySupplierGstinIgnoreCaseAndInvoiceType(gstin, "ADVANCE_ADJUSTMENT");
    }

    public void deleteInvoice(String id) {
        invoiceRepository.deleteById(id);
    }

    public void resetGstr1(String gstin, String period) {
        if (gstin == null || gstin.isBlank()) return;

        // 1. Delete all outward invoices for this supplier & period
        List<Invoice> invoices = invoiceRepository.findBySupplierGstinIgnoreCase(gstin);
        List<Invoice> toDelete = invoices.stream().filter(inv -> {
            if (period == null || period.isBlank()) return true;
            String rp = inv.getReturnPeriod();
            if (rp == null) return false;
            return rp.equalsIgnoreCase(period) ||
                   rp.replace(" ", "").equalsIgnoreCase(period.replace(" ", "")) ||
                   (period.length() >= 2 && rp.length() >= 2 && period.substring(0, 2).equalsIgnoreCase(rp.substring(0, 2)));
        }).toList();
        if (!toDelete.isEmpty()) {
            invoiceRepository.deleteAll(toDelete);
        }

        // 2. Delete HSN summaries for this supplier & period
        List<HsnSummary> hsns = hsnSummaryRepository.findBySupplierGstinIgnoreCase(gstin);
        List<HsnSummary> hsnToDelete = hsns.stream().filter(h -> {
            if (period == null || period.isBlank()) return true;
            String rp = h.getReturnPeriod();
            if (rp == null) return false;
            return rp.equalsIgnoreCase(period) ||
                   rp.replace(" ", "").equalsIgnoreCase(period.replace(" ", "")) ||
                   (period.length() >= 2 && rp.length() >= 2 && period.substring(0, 2).equalsIgnoreCase(rp.substring(0, 2)));
        }).toList();
        if (!hsnToDelete.isEmpty()) {
            hsnSummaryRepository.deleteAll(hsnToDelete);
        }

        // 3. Delete DocumentIssued for this supplier & period
        try {
            documentIssuedRepository.deleteBySupplierGstinAndReturnPeriod(gstin, period);
        } catch (Exception ignored) {}

        // 4. Delete NilRatedSummary for this supplier & period
        try {
            nilRatedSummaryRepository.deleteBySupplierGstinIgnoreCaseAndReturnPeriod(gstin, period);
        } catch (Exception ignored) {}

        // 5. Delete ReturnFiling record for this gstin, period, and returnType = GSTR1
        try {
            List<ReturnFiling> filings = returnFilingRepository.findByGstinIgnoreCaseOrderByFiledDateDesc(gstin);
            List<ReturnFiling> filingsToDelete = filings.stream().filter(f -> {
                if (!"GSTR1".equalsIgnoreCase(f.getReturnType()) && !"GSTR-1".equalsIgnoreCase(f.getReturnType())) return false;
                if (period == null || period.isBlank()) return true;
                return period.equalsIgnoreCase(f.getReturnPeriod()) ||
                       (f.getReturnPeriod() != null && f.getReturnPeriod().replace(" ", "").equalsIgnoreCase(period.replace(" ", "")));
            }).toList();
            if (!filingsToDelete.isEmpty()) {
                returnFilingRepository.deleteAll(filingsToDelete);
            }
        } catch (Exception ignored) {}
    }

    // -------------------------------------------------------------
    // Table 12: HSN Summary
    // -------------------------------------------------------------
    public HsnSummary saveHsnSummary(HsnSummary summary) {
        if (summary.getRatePercent() == null) summary.setRatePercent(18.0);
        if (summary.getTotalTaxableValue() == null) summary.setTotalTaxableValue(0.0);
        if (summary.getTotalQuantity() == null) summary.setTotalQuantity(1.0);
        if (summary.getIgst() == null) summary.setIgst(0.0);
        if (summary.getCgst() == null) summary.setCgst(0.0);
        if (summary.getSgst() == null) summary.setSgst(0.0);
        if (summary.getCess() == null) summary.setCess(0.0);
        if (summary.getTotalTax() == null || summary.getTotalTax() == 0.0) {
            summary.setTotalTax(Math.round((summary.getIgst() + summary.getCgst() + summary.getSgst() + summary.getCess()) * 100.0) / 100.0);
        }
        if (summary.getCreatedAt() == null) {
            summary.setCreatedAt(LocalDateTime.now());
        }
        return hsnSummaryRepository.save(summary);
    }

    public List<HsnSummary> getHsnSummaries(String gstin, String period, String hsnType) {
        if (period != null && !period.isBlank() && hsnType != null && !hsnType.isBlank()) {
            return hsnSummaryRepository.findBySupplierGstinIgnoreCaseAndReturnPeriodAndHsnType(gstin, period, hsnType);
        } else if (period != null && !period.isBlank()) {
            return hsnSummaryRepository.findBySupplierGstinIgnoreCaseAndReturnPeriod(gstin, period);
        } else if (hsnType != null && !hsnType.isBlank()) {
            return hsnSummaryRepository.findBySupplierGstinIgnoreCaseAndHsnType(gstin, hsnType);
        }
        return hsnSummaryRepository.findBySupplierGstinIgnoreCase(gstin);
    }

    public void deleteHsnSummary(String id) {
        hsnSummaryRepository.deleteById(id);
    }

    // -------------------------------------------------------------
    // Table 13: Documents Issued
    // -------------------------------------------------------------
    public List<DocumentIssued> saveDocumentsIssued(String gstin, String period, List<DocumentIssued> documents) {
        if (gstin != null && !gstin.isBlank() && period != null && !period.isBlank()) {
            documentIssuedRepository.deleteBySupplierGstinAndReturnPeriod(gstin, period);
        }
        if (documents != null && !documents.isEmpty()) {
            for (DocumentIssued doc : documents) {
                if (doc.getSupplierGstin() == null || doc.getSupplierGstin().isBlank()) {
                    doc.setSupplierGstin(gstin);
                }
                if (doc.getReturnPeriod() == null || doc.getReturnPeriod().isBlank()) {
                    doc.setReturnPeriod(period);
                }
                if (doc.getCreatedAt() == null) {
                    doc.setCreatedAt(LocalDateTime.now());
                }
                int total = doc.getTotalNumber() != null ? doc.getTotalNumber() : 0;
                int cancelled = doc.getCancelled() != null ? doc.getCancelled() : 0;
                doc.setNetIssued(total - cancelled);
            }
            return documentIssuedRepository.saveAll(documents);
        }
        return List.of();
    }

    public List<DocumentIssued> getDocumentsIssued(String gstin, String period) {
        if (gstin != null && !gstin.isBlank() && period != null && !period.isBlank()) {
            return documentIssuedRepository.findBySupplierGstinAndReturnPeriod(gstin, period);
        }
        return List.of();
    }

    public void deleteDocumentIssued(String id) {
        documentIssuedRepository.deleteById(id);
    }

    // -------------------------------------------------------------
    // GSTR-3B Offset & Filing
    // -------------------------------------------------------------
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

        Ledger ledger = ledgerRepository.findByGstinIgnoreCase(gstin).orElseThrow();

        if (ledger.getCreditLedger() != null) {
            ledger.getCreditLedger().setIgst(Math.max(0.0, ledger.getCreditLedger().getIgst() - offset.getTotalIgstItcUsed()));
            ledger.getCreditLedger().setCgst(Math.max(0.0, ledger.getCreditLedger().getCgst() - offset.getTotalCgstItcUsed()));
            ledger.getCreditLedger().setSgst(Math.max(0.0, ledger.getCreditLedger().getSgst() - offset.getTotalSgstItcUsed()));
        }

        if (ledger.getCashLedger() != null) {
            debitCashTax(ledger.getCashLedger().getIgst(), offset.getIgstCashRequired());
            debitCashTax(ledger.getCashLedger().getCgst(), offset.getCgstCashRequired());
            debitCashTax(ledger.getCashLedger().getSgst(), offset.getSgstCashRequired());
        }

        ledger.setUpdatedAt(LocalDateTime.now());
        ledgerRepository.save(ledger);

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

    public ReturnFiling fileGstr1(String gstin, String period, String fy, double totalTaxable, double totalTax, String mode, String requestedArn) {
        String statePrefix = (gstin != null && gstin.length() >= 2) ? gstin.substring(0, 2) : "27";
        String arn = (requestedArn != null && !requestedArn.isBlank())
                ? requestedArn
                : ("AA" + statePrefix + "1026" + String.format("%07d", random.nextInt(10000000)));

        ReturnFiling filing = ReturnFiling.builder()
                .arn(arn)
                .gstin(gstin)
                .returnType("GSTR1")
                .returnPeriod(period != null ? period : "October 2026")
                .financialYear(fy != null ? fy : "2026-27")
                .filedDate(LocalDateTime.now())
                .status("FILED")
                .verificationMode(mode != null ? mode : "EVC_OTP")
                .totalOutwardTaxable(totalTaxable)
                .totalTaxLiability(totalTax)
                .itcClaimed(0.0)
                .taxPaidCash(0.0)
                .taxPaidItc(0.0)
                .build();

        return returnFilingRepository.save(filing);
    }

    private void debitCashTax(Ledger.HeadBreakdown head, double debitAmount) {
        if (head != null && head.getTax() != null) {
            head.setTax(Math.max(0.0, Math.round((head.getTax() - debitAmount) * 100.0) / 100.0));
        }
    }
}
