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
        private String supplyType;
    }

    public TaxBreakdown calculateTax(Double taxableValue, Double ratePercent, String supplierState, String posState) {
        return calculateTax(taxableValue, ratePercent, supplierState, posState, null);
    }

    public String normalizeStateCode(String state) {
        if (state == null || state.trim().isBlank()) return "";
        String s = state.trim().toUpperCase();
        if (s.length() >= 2 && Character.isDigit(s.charAt(0)) && Character.isDigit(s.charAt(1))) {
            return s.substring(0, 2);
        }
        if (s.contains("JAMMU") || s.contains("KASHMIR")) return "01";
        if (s.contains("HIMACHAL")) return "02";
        if (s.contains("PUNJAB")) return "03";
        if (s.contains("CHANDIGARH")) return "04";
        if (s.contains("UTTARAKHAND")) return "05";
        if (s.contains("HARYANA")) return "06";
        if (s.contains("DELHI")) return "07";
        if (s.contains("RAJASTHAN")) return "08";
        if (s.contains("UTTAR PRADESH")) return "09";
        if (s.contains("BIHAR")) return "10";
        if (s.contains("SIKKIM")) return "11";
        if (s.contains("ARUNACHAL")) return "12";
        if (s.contains("NAGALAND")) return "13";
        if (s.contains("MANIPUR")) return "14";
        if (s.contains("MIZORAM")) return "15";
        if (s.contains("TRIPURA")) return "16";
        if (s.contains("MEGHALAYA")) return "17";
        if (s.contains("ASSAM")) return "18";
        if (s.contains("WEST BENGAL")) return "19";
        if (s.contains("JHARKHAND")) return "20";
        if (s.contains("ODISHA")) return "21";
        if (s.contains("CHHATTISGARH")) return "22";
        if (s.contains("MADHYA PRADESH")) return "23";
        if (s.contains("GUJARAT")) return "24";
        if (s.contains("MAHARASHTRA")) return "27";
        if (s.contains("ANDHRA")) return "37";
        if (s.contains("KARNATAKA")) return "29";
        if (s.contains("GOA")) return "30";
        if (s.contains("KERALA")) return "32";
        if (s.contains("TAMIL")) return "33";
        if (s.contains("PUDUCHERRY")) return "34";
        if (s.contains("TELANGANA")) return "36";
        if (s.contains("LADAKH")) return "38";
        return s;
    }

    /**
     * Calculates GST according to Supply Type:
     * - IF SAME STATE: Transaction is INTRA-STATE -> CGST (50%) and SGST (50%), IGST = 0
     * - IF DIFFERENT STATE: Transaction is INTER-STATE -> IGST (100% of GST at ratePercent), CGST = 0, SGST = 0
     */
    public TaxBreakdown calculateTax(Double taxableValue, Double ratePercent, String supplierState, String posState, String supplyType) {
        if (taxableValue == null) taxableValue = 0.0;
        if (ratePercent == null) ratePercent = 18.0;

        // Extract normalized 2-digit state codes
        String supCode = normalizeStateCode(supplierState);
        String posCode = normalizeStateCode(posState);

        // Core rule: Same state = Intra-State, Different state = Inter-State
        boolean isInterstate;
        if (!supCode.isBlank() && !posCode.isBlank()) {
            isInterstate = !supCode.equals(posCode);
        } else if (supplyType != null && !supplyType.trim().isBlank()) {
            isInterstate = supplyType.trim().toLowerCase().contains("inter");
        } else {
            isInterstate = true;
        }

        double totalTaxRate = ratePercent / 100.0;
        double totalTax = round(taxableValue * totalTaxRate);

        double igst = 0.0;
        double cgst = 0.0;
        double sgst = 0.0;
        double cess = 0.0;

        if (isInterstate) {
            // Different State: Inter-State -> 100% IGST, 0 CGST, 0 SGST
            igst = totalTax;
            cgst = 0.0;
            sgst = 0.0;
        } else {
            // Same State: Intra-State -> 50% CGST, 50% SGST, 0 IGST
            igst = 0.0;
            cgst = round(totalTax / 2.0);
            sgst = round(totalTax / 2.0);
        }

        double totalInvoiceVal = round(taxableValue + totalTax + cess);
        String resolvedSupplyType = isInterstate ? "Inter-State" : "Intra-State";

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
                .supplyType(resolvedSupplyType)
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
