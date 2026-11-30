package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

// Entity representing GST electronic ledgers
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "ledgers")
public class Ledger {

    @Id
    private String id;

    @Indexed(unique = true)
    private String gstin;

    private CashLedger cashLedger;
    private CreditLedger creditLedger;
    private LiabilityRegister liabilityRegister;

    private LocalDateTime updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CashLedger {
        private HeadBreakdown igst;
        private HeadBreakdown cgst;
        private HeadBreakdown sgst;
        private HeadBreakdown cess;

        public Double getTotalCashBalance() {
            return (igst != null ? igst.getTotal() : 0.0)
                    + (cgst != null ? cgst.getTotal() : 0.0)
                    + (sgst != null ? sgst.getTotal() : 0.0)
                    + (cess != null ? cess.getTotal() : 0.0);
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HeadBreakdown {
        @Builder.Default
        private Double tax = 0.0;
        @Builder.Default
        private Double interest = 0.0;
        @Builder.Default
        private Double penalty = 0.0;
        @Builder.Default
        private Double fees = 0.0;
        @Builder.Default
        private Double others = 0.0;

        public Double getTotal() {
            return (tax != null ? tax : 0.0)
                    + (interest != null ? interest : 0.0)
                    + (penalty != null ? penalty : 0.0)
                    + (fees != null ? fees : 0.0)
                    + (others != null ? others : 0.0);
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreditLedger {
        @Builder.Default
        private Double igst = 0.0;
        @Builder.Default
        private Double cgst = 0.0;
        @Builder.Default
        private Double sgst = 0.0;
        @Builder.Default
        private Double cess = 0.0;

        public Double getTotalCreditBalance() {
            return (igst != null ? igst : 0.0)
                    + (cgst != null ? cgst : 0.0)
                    + (sgst != null ? sgst : 0.0)
                    + (cess != null ? cess : 0.0);
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LiabilityRegister {
        @Builder.Default
        private Double igst = 0.0;
        @Builder.Default
        private Double cgst = 0.0;
        @Builder.Default
        private Double sgst = 0.0;
        @Builder.Default
        private Double cess = 0.0;

        public Double getTotalLiability() {
            return (igst != null ? igst : 0.0)
                    + (cgst != null ? cgst : 0.0)
                    + (sgst != null ? sgst : 0.0)
                    + (cess != null ? cess : 0.0);
        }
    }
}
