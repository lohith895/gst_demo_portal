package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "invoices")
public class Invoice {

    @Id
    private String id;

    private String invoiceNo;
    private LocalDate invoiceDate;

    @Indexed
    private String supplierGstin;
    private String supplierTradeName;

    @Indexed
    private String receiverGstin;
    private String receiverTradeName;

    private String placeOfSupply; // State Code like "27", "07"
    private String invoiceType; // "B2B", "B2C_LARGE", "B2C_SMALL", "EXPORT"

    private Double taxableValue;
    private Double ratePercent; // e.g., 5.0, 12.0, 18.0, 28.0

    @Builder.Default
    private Double igst = 0.0;
    @Builder.Default
    private Double cgst = 0.0;
    @Builder.Default
    private Double sgst = 0.0;
    @Builder.Default
    private Double cess = 0.0;

    private Double totalInvoiceValue;

    private String hsnCode;
    private String itemDescription;

    // IMS Status: "ACCEPTED", "REJECTED", "PENDING"
    @Builder.Default
    private String imsStatus = "PENDING";

    private String returnPeriod; // e.g. "052026"
    private String financialYear; // "2026-27"
}
