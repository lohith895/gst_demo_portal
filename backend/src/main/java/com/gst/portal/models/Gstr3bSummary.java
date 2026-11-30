package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Gstr3bSummary {

    private String gstin;
    private String legalName;
    private String tradeName;
    private String period; // e.g. "092026" or "September"
    private String periodCode; // "092026"
    private String monthName; // "September"
    private String financialYear; // "2026-27"
    private String status; // "Filed" or "Not Filed"
    private String dueDate; // "20/10/2026"
    private String arn;
    private LocalDate filedDate;

    // Table 3.1: Tax on outward and reverse charge inward supplies
    @Builder.Default
    private Table31Data table31 = new Table31Data();

    // Table 3.1.1: Supplies notified under section 9(5)
    @Builder.Default
    private Table311Data table311 = new Table311Data();

    // Table 3.2: Inter-state supplies to unregistered, composition, UIN
    @Builder.Default
    private Table32Data table32 = new Table32Data();

    // Table 4: Eligible ITC
    @Builder.Default
    private Table4Data table4 = new Table4Data();

    // Table 5: Exempt, nil and Non-GST inward supplies
    @Builder.Default
    private Table5Data table5 = new Table5Data();

    // Table 5.1: Interest and Late fee
    @Builder.Default
    private Table51Data table51 = new Table51Data();

    // Payment & Set-off Summary
    @Builder.Default
    private OffsetSummary offsetSummary = new OffsetSummary();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TaxAmounts {
        @Builder.Default private Double taxableValue = 0.0;
        @Builder.Default private Double igst = 0.0;
        @Builder.Default private Double cgst = 0.0;
        @Builder.Default private Double sgst = 0.0;
        @Builder.Default private Double cess = 0.0;
        @Builder.Default private Double totalTax = 0.0;

        public static TaxAmounts zero() {
            return TaxAmounts.builder()
                    .taxableValue(0.0)
                    .igst(0.0)
                    .cgst(0.0)
                    .sgst(0.0)
                    .cess(0.0)
                    .totalTax(0.0)
                    .build();
        }

        public void roundAll() {
            this.taxableValue = round(this.taxableValue);
            this.igst = round(this.igst);
            this.cgst = round(this.cgst);
            this.sgst = round(this.sgst);
            this.cess = round(this.cess);
            this.totalTax = round(this.igst + this.cgst + this.sgst + this.cess);
        }

        private static double round(Double v) {
            if (v == null) return 0.0;
            return Math.round(v * 100.0) / 100.0;
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Table31Data {
        @Builder.Default private TaxAmounts outwardTaxable = TaxAmounts.zero();
        @Builder.Default private TaxAmounts zeroRated = TaxAmounts.zero();
        @Builder.Default private TaxAmounts nilExempt = TaxAmounts.zero();
        @Builder.Default private TaxAmounts inwardReverseCharge = TaxAmounts.zero();
        @Builder.Default private TaxAmounts nonGst = TaxAmounts.zero();
        @Builder.Default private TaxAmounts total = TaxAmounts.zero();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Table311Data {
        @Builder.Default private TaxAmounts suppliesEcoPays = TaxAmounts.zero();
        @Builder.Default private TaxAmounts suppliesThroughEco = TaxAmounts.zero();
        @Builder.Default private TaxAmounts total = TaxAmounts.zero();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Table32Item {
        private String placeOfSupply;
        private Double taxableValue;
        private Double igst;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Table32Data {
        @Builder.Default private List<Table32Item> suppliesToUnregistered = new ArrayList<>();
        @Builder.Default private List<Table32Item> suppliesToComposition = new ArrayList<>();
        @Builder.Default private List<Table32Item> suppliesToUin = new ArrayList<>();
        @Builder.Default private Double totalTaxableValue = 0.0;
        @Builder.Default private Double totalIgst = 0.0;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Table4Data {
        @Builder.Default private TaxAmounts importGoods = TaxAmounts.zero();
        @Builder.Default private TaxAmounts importServices = TaxAmounts.zero();
        @Builder.Default private TaxAmounts inwardReverseCharge = TaxAmounts.zero();
        @Builder.Default private TaxAmounts isd = TaxAmounts.zero();
        @Builder.Default private TaxAmounts allOtherItc = TaxAmounts.zero();
        @Builder.Default private TaxAmounts totalItcAvailable = TaxAmounts.zero();

        @Builder.Default private TaxAmounts reversedRule38_42_43 = TaxAmounts.zero();
        @Builder.Default private TaxAmounts reversedOthers = TaxAmounts.zero();
        @Builder.Default private TaxAmounts totalItcReversed = TaxAmounts.zero();

        @Builder.Default private TaxAmounts netItc = TaxAmounts.zero();

        @Builder.Default private TaxAmounts ineligibleAsPer17_5 = TaxAmounts.zero();
        @Builder.Default private TaxAmounts ineligibleOthers = TaxAmounts.zero();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Table5Data {
        @Builder.Default private Double interStateSupplies = 0.0;
        @Builder.Default private Double intraStateSupplies = 0.0;
        @Builder.Default private Double nonGstSupplies = 0.0;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Table51Data {
        @Builder.Default private Double interestIgst = 0.0;
        @Builder.Default private Double interestCgst = 0.0;
        @Builder.Default private Double interestSgst = 0.0;
        @Builder.Default private Double interestCess = 0.0;
        @Builder.Default private Double lateFeeCgst = 0.0;
        @Builder.Default private Double lateFeeSgst = 0.0;
        @Builder.Default private Double totalInterest = 0.0;
        @Builder.Default private Double totalLateFee = 0.0;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OffsetSummary {
        @Builder.Default private TaxAmounts totalLiability = TaxAmounts.zero();
        @Builder.Default private TaxAmounts availableCreditLedger = TaxAmounts.zero();
        @Builder.Default private TaxAmounts availableCashLedger = TaxAmounts.zero();
        @Builder.Default private TaxAmounts paidViaItc = TaxAmounts.zero();
        @Builder.Default private TaxAmounts netCashPayable = TaxAmounts.zero();
        @Builder.Default private TaxAmounts cashShortfall = TaxAmounts.zero();
        @Builder.Default private Double totalShortfall = 0.0;
        @Builder.Default private boolean canFileWithoutChallan = true;
    }
}
