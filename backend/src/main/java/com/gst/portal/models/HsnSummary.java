package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "hsn_summaries")
public class HsnSummary {

    @Id
    private String id;

    @Indexed
    private String supplierGstin;

    @Indexed
    private String returnPeriod; // e.g. "102026"
    private String financialYear; // "2026-27"

    private String hsnType; // "B2B" or "B2C"

    private String hsnCode;
    private String description;
    private String descHsn; // Description as per HSN Code
    private String productName; // Product Name as in My Master

    private String uqc; // e.g. "NOS", "KGS", "OTH-OTHERS"
    private Double totalQuantity;
    private Double totalTaxableValue;
    private Double ratePercent;

    @Builder.Default
    private Double igst = 0.0;
    @Builder.Default
    private Double cgst = 0.0;
    @Builder.Default
    private Double sgst = 0.0;
    @Builder.Default
    private Double cess = 0.0;
    @Builder.Default
    private Double totalTax = 0.0;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
