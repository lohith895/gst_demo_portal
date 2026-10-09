package com.gst.portal.services;

import com.gst.portal.models.Challan;
import com.gst.portal.models.Ledger;
import com.gst.portal.repositories.ChallanRepository;
import com.gst.portal.repositories.LedgerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Random;

@SuppressWarnings("null")
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final ChallanRepository challanRepository;
    private final LedgerRepository ledgerRepository;
    private final Random random = new Random();

    public Challan createChallan(Challan request) {
        String cpin = generateCpin();
        LocalDateTime now = LocalDateTime.now();

        double total = 0.0;
        if (request.getIgst() != null) total += request.getIgst().getTotal();
        if (request.getCgst() != null) total += request.getCgst().getTotal();
        if (request.getSgst() != null) total += request.getSgst().getTotal();
        if (request.getCess() != null) total += request.getCess().getTotal();

        Challan challan = Challan.builder()
                .cpin(cpin)
                .gstin(request.getGstin())
                .tradeName(request.getTradeName())
                .createdDate(now)
                .expiryDate(now.plusDays(15))
                .status("PENDING")
                .paymentMode(request.getPaymentMode() != null ? request.getPaymentMode() : "E_PAYMENT")
                .igst(request.getIgst() != null ? request.getIgst() : new Ledger.HeadBreakdown())
                .cgst(request.getCgst() != null ? request.getCgst() : new Ledger.HeadBreakdown())
                .sgst(request.getSgst() != null ? request.getSgst() : new Ledger.HeadBreakdown())
                .cess(request.getCess() != null ? request.getCess() : new Ledger.HeadBreakdown())
                .totalAmount(Math.round(total * 100.0) / 100.0)
                .build();

        return challanRepository.save(challan);
    }

    public Challan payChallan(String cpin, String bankName, String mode) {
        Challan challan = challanRepository.findByCpin(cpin)
                .orElseThrow(() -> new IllegalArgumentException("Challan not found with CPIN: " + cpin));

        if ("PAID".equalsIgnoreCase(challan.getStatus())) {
            return challan; // Already paid
        }

        LocalDateTime now = LocalDateTime.now();
        String bankCode = (bankName != null && bankName.length() >= 3) ? bankName.substring(0, 3).toUpperCase() : "SBI";
        String cin = cpin + bankCode;
        String brn = "BRN" + (10000000 + random.nextInt(90000000));

        challan.setStatus("PAID");
        challan.setPaymentDate(now);
        challan.setCin(cin);
        challan.setBankName(bankName != null ? bankName : "State Bank of India");
        challan.setPaymentMode(mode != null ? mode : "NET_BANKING");
        challan.setBrn(brn);

        challan = challanRepository.save(challan);

        // Credit the Electronic Cash Ledger!
        creditCashLedger(challan);

        return challan;
    }

    private void creditCashLedger(Challan challan) {
        Ledger ledger = ledgerRepository.findByGstinIgnoreCase(challan.getGstin())
                .orElseGet(() -> Ledger.builder()
                        .gstin(challan.getGstin())
                        .cashLedger(new Ledger.CashLedger(new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown()))
                        .creditLedger(new Ledger.CreditLedger())
                        .liabilityRegister(new Ledger.LiabilityRegister())
                        .build());

        Ledger.CashLedger cash = ledger.getCashLedger();
        if (cash == null) {
            cash = new Ledger.CashLedger(new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown());
            ledger.setCashLedger(cash);
        }

        // Add amounts
        addBreakdown(cash.getIgst(), challan.getIgst());
        addBreakdown(cash.getCgst(), challan.getCgst());
        addBreakdown(cash.getSgst(), challan.getSgst());
        addBreakdown(cash.getCess(), challan.getCess());

        ledger.setUpdatedAt(LocalDateTime.now());
        ledgerRepository.save(ledger);
    }

    private void addBreakdown(Ledger.HeadBreakdown target, Ledger.HeadBreakdown source) {
        if (target == null || source == null) return;
        target.setTax(round((target.getTax() != null ? target.getTax() : 0.0) + (source.getTax() != null ? source.getTax() : 0.0)));
        target.setInterest(round((target.getInterest() != null ? target.getInterest() : 0.0) + (source.getInterest() != null ? source.getInterest() : 0.0)));
        target.setPenalty(round((target.getPenalty() != null ? target.getPenalty() : 0.0) + (source.getPenalty() != null ? source.getPenalty() : 0.0)));
        target.setFees(round((target.getFees() != null ? target.getFees() : 0.0) + (source.getFees() != null ? source.getFees() : 0.0)));
        target.setOthers(round((target.getOthers() != null ? target.getOthers() : 0.0) + (source.getOthers() != null ? source.getOthers() : 0.0)));
    }

    private String generateCpin() {
        long num = 10000000000000L + (long)(random.nextDouble() * 89999999999999L);
        return String.valueOf(num);
    }

    private double round(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
