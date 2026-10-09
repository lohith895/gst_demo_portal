package com.gst.portal.services;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.stereotype.Service;

@Service
public class GstTaxCalculationService {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TaxBreakdown {
        private Double taxableValue;
        private Double ratePercent;
        private Double igst;
        private Double cgst;
        private Double sgst;
        private Double cess;
        private Double totalTax;
        private Double totalInvoiceValue;
        private boolean isInterstate;
    }

    /**
     * Determines whether transaction is interstate or intrastate and computes tax.
     */
    public TaxBreakdown calculateTax(Double taxableValue, Double ratePercent, String supplierState, String posState) {
        if (taxableValue == null) taxableValue = 0.0;
        if (ratePercent == null) ratePercent = 18.0;

        boolean isInterstate = supplierState != null && posState != null && !supplierState.trim().equals(posState.trim());
        double totalTaxRate = ratePercent / 100.0;
        double totalTax = round(taxableValue * totalTaxRate);

        double igst = 0.0;
        double cgst = 0.0;
        double sgst = 0.0;
        double cess = 0.0;

        if (isInterstate) {
            igst = totalTax;
        } else {
            cgst = round(totalTax / 2.0);
            sgst = round(totalTax / 2.0);
        }

        double totalInvoiceVal = round(taxableValue + totalTax);

        return TaxBreakdown.builder()
                .taxableValue(taxableValue)
                .ratePercent(ratePercent)
                .igst(igst)
                .cgst(cgst)
                .sgst(sgst)
                .cess(cess)
                .totalTax(totalTax)
                .totalInvoiceValue(totalInvoiceVal)
                .isInterstate(isInterstate)
                .build();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OffsetResult {
        // Liabilities
        private Double originalIgstLiab;
        private Double originalCgstLiab;
        private Double originalSgstLiab;

        // Paid via ITC
        private Double igstPaidByIgstItc;
        private Double cgstPaidByIgstItc;
        private Double sgstPaidByIgstItc;
        private Double cgstPaidByCgstItc;
        private Double igstPaidByCgstItc;
        private Double sgstPaidBySgstItc;
        private Double igstPaidBySgstItc;

        // Total ITC utilized
        private Double totalIgstItcUsed;
        private Double totalCgstItcUsed;
        private Double totalSgstItcUsed;

        // Remaining Liability to be paid via Cash
        private Double igstCashRequired;
        private Double cgstCashRequired;
        private Double sgstCashRequired;

        // Cash Shortfall (if cash ledger is insufficient)
        private Double igstCashShortfall;
        private Double cgstCashShortfall;
        private Double sgstCashShortfall;
        private Double totalShortfall;

        private boolean canFileWithoutChallan;
    }

    /**
     * Implements Section 49, 49A, 49B Statutory ITC Set-off Sequence.
     */
    public OffsetResult computeItcOffset(
            double igstLiab, double cgstLiab, double sgstLiab,
            double igstItc, double cgstItc, double sgstItc,
            double igstCash, double cgstCash, double sgstCash) {

        double remIgstLiab = igstLiab;
        double remCgstLiab = cgstLiab;
        double remSgstLiab = sgstLiab;

        double remIgstItc = igstItc;
        double remCgstItc = cgstItc;
        double remSgstItc = sgstItc;

        // Step 1: Utilize IGST Credit against IGST Liability
        double igstPaidByIgst = Math.min(remIgstLiab, remIgstItc);
        remIgstLiab -= igstPaidByIgst;
        remIgstItc -= igstPaidByIgst;

        // Step 2: Utilize remaining IGST Credit against CGST Liability
        double cgstPaidByIgst = Math.min(remCgstLiab, remIgstItc);
        remCgstLiab -= cgstPaidByIgst;
        remIgstItc -= cgstPaidByIgst;

        // Step 3: Utilize remaining IGST Credit against SGST Liability
        double sgstPaidByIgst = Math.min(remSgstLiab, remIgstItc);
        remSgstLiab -= sgstPaidByIgst;
        remIgstItc -= sgstPaidByIgst;

        // Step 4: Utilize CGST Credit against CGST Liability
        double cgstPaidByCgst = Math.min(remCgstLiab, remCgstItc);
        remCgstLiab -= cgstPaidByCgst;
        remCgstItc -= cgstPaidByCgst;

        // Step 5: Utilize remaining CGST Credit against IGST Liability (NEVER SGST!)
        double igstPaidByCgst = Math.min(remIgstLiab, remCgstItc);
        remIgstLiab -= igstPaidByCgst;
        remCgstItc -= igstPaidByCgst;

        // Step 6: Utilize SGST Credit against SGST Liability
        double sgstPaidBySgst = Math.min(remSgstLiab, remSgstItc);
        remSgstLiab -= sgstPaidBySgst;
        remSgstItc -= sgstPaidBySgst;

        // Step 7: Utilize remaining SGST Credit against IGST Liability (NEVER CGST!)
        double igstPaidBySgst = Math.min(remIgstLiab, remSgstItc);
        remIgstLiab -= igstPaidBySgst;
        remSgstItc -= igstPaidBySgst;

        // Cash required
        double igstCashReq = remIgstLiab;
        double cgstCashReq = remCgstLiab;
        double sgstCashReq = remSgstLiab;

        // Shortfalls against existing cash ledger balance
        double igstShortfall = Math.max(0.0, igstCashReq - igstCash);
        double cgstShortfall = Math.max(0.0, cgstCashReq - cgstCash);
        double sgstShortfall = Math.max(0.0, sgstCashReq - sgstCash);
        double totalShortfall = round(igstShortfall + cgstShortfall + sgstShortfall);

        return OffsetResult.builder()
                .originalIgstLiab(igstLiab)
                .originalCgstLiab(cgstLiab)
                .originalSgstLiab(sgstLiab)
                .igstPaidByIgstItc(igstPaidByIgst)
                .cgstPaidByIgstItc(cgstPaidByIgst)
                .sgstPaidByIgstItc(sgstPaidByIgst)
                .cgstPaidByCgstItc(cgstPaidByCgst)
                .igstPaidByCgstItc(igstPaidByCgst)
                .sgstPaidBySgstItc(sgstPaidBySgst)
                .igstPaidBySgstItc(igstPaidBySgst)
                .totalIgstItcUsed(round(igstPaidByIgst + cgstPaidByIgst + sgstPaidByIgst))
                .totalCgstItcUsed(round(cgstPaidByCgst + igstPaidByCgst))
                .totalSgstItcUsed(round(sgstPaidBySgst + igstPaidBySgst))
                .igstCashRequired(igstCashReq)
                .cgstCashRequired(cgstCashReq)
                .sgstCashRequired(sgstCashReq)
                .igstCashShortfall(igstShortfall)
                .cgstCashShortfall(cgstShortfall)
                .sgstCashShortfall(sgstShortfall)
                .totalShortfall(totalShortfall)
                .canFileWithoutChallan(totalShortfall <= 0.0)
                .build();
    }

    private static double round(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
