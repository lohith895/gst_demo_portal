package com.gst.portal.models;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonFormat;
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

    @JsonAlias({"invoiceNumber", "invoice_no"})
    private String invoiceNo;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate invoiceDate;

    @Indexed
    @JsonAlias({"supplierGst", "supplier_gstin"})
    private String supplierGstin;
    private String supplierTradeName;

    @Indexed
    @JsonAlias({"receiverGst", "receiver_gstin", "recipientGstin", "recipientGst"})
    private String receiverGstin;
    @JsonAlias({"recipientName", "receiverName"})
    private String receiverTradeName;

    private String placeOfSupply; // State Code like "27", "07"
    private String posCode;
    private String posName;
    private String invoiceType; // "B2B", "B2C_LARGE", "B2C_SMALL", "EXPORT", "CDNR", "CDNUR", "ADVANCE_RECEIVED", "ADVANCE_ADJUSTMENT"

    private Double taxableValue;
    @JsonAlias({"rate", "ratePercentage"})
    private Double ratePercent; // e.g., 5.0, 12.0, 18.0, 28.0

    @Builder.Default
    @JsonAlias({"integratedTax", "igstAmount"})
    private Double igst = 0.0;

    @Builder.Default
    @JsonAlias({"centralTax", "cgstAmount"})
    private Double cgst = 0.0;

    @Builder.Default
    @JsonAlias({"stateTax", "sgstAmount"})
    private Double sgst = 0.0;

    @Builder.Default
    @JsonAlias({"cessAmount"})
    private Double cess = 0.0;

    @JsonAlias({"totalValue", "invoiceValue", "total_invoice_value"})
    private Double totalInvoiceValue;

    private String hsnCode;
    private String itemDescription;

    // IMS Status: "ACCEPTED", "REJECTED", "PENDING"
    @Builder.Default
    private String imsStatus = "PENDING";

    private String nameAsInMaster;
    private String supplyType; // "Inter-State" or "Intra-State"

    @Builder.Default
    private Boolean deemedExports = false;
    @Builder.Default
    private Boolean sezSuppliesWithPayment = false;
    @Builder.Default
    private Boolean sezSuppliesWithoutPayment = false;
    @Builder.Default
    private Boolean reverseCharge = false;
    @Builder.Default
    private Boolean intraStateIgst = false;
    @Builder.Default
    @JsonAlias({"isDifferential"})
    private Boolean differentialPercentage = false;

    private String source;
    private String irn;
    private LocalDate irnDate;

    private String returnPeriod; // e.g. "052026" or "102026"
    private String financialYear; // "2026-27"

    // CDNUR / CDNR fields
    private String noteType; // "Credit Note", "Debit Note"
    private String noteNumber;
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate noteDate;
    private String cdnurType; // "B2CL", "EXP W/O PAY", "EXP W PAY"
    private Double noteValue;
    private String itemDetailsJson;

    // Export fields
    private String portCode;
    private String shippingBillNo;
    private String shippingBillDate;
    private String gstPayment; // "With Payment of Tax" or "Without Payment of Tax"

    // B2CS / Additional info
    private String applicableRateDesc;
}
