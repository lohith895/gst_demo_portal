package com.gst.portal.models;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Data
@Builder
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

    @JsonAlias({"integratedTax", "igstAmount"})
    private Double igst;

    @JsonAlias({"centralTax", "cgstAmount"})
    private Double cgst;

    @JsonAlias({"stateTax", "sgstAmount"})
    private Double sgst;

    @JsonAlias({"cessAmount"})
    private Double cess;

    @JsonAlias({"totalValue", "invoiceValue", "total_invoice_value"})
    private Double totalInvoiceValue;

    private String hsnCode;
    private String itemDescription;

    // IMS Status: "ACCEPTED", "REJECTED", "PENDING"
    private String imsStatus;

    private String nameAsInMaster;
    private String supplyType; // "Inter-State" or "Intra-State"

    private Boolean deemedExports;
    private Boolean sezSuppliesWithPayment;
    private Boolean sezSuppliesWithoutPayment;
    private Boolean reverseCharge;
    private Boolean intraStateIgst;
    @JsonAlias({"isDifferential"})
    private Boolean differentialPercentage;

    private Boolean gstr1Filed;

    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate filingDate;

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

    public Invoice() {
        this.igst = 0.0;
        this.cgst = 0.0;
        this.sgst = 0.0;
        this.cess = 0.0;
        this.imsStatus = "PENDING";
        this.deemedExports = false;
        this.sezSuppliesWithPayment = false;
        this.sezSuppliesWithoutPayment = false;
        this.reverseCharge = false;
        this.intraStateIgst = false;
        this.differentialPercentage = false;
        this.gstr1Filed = false;
    }

    public static class InvoiceBuilder {
        private Double igst = 0.0;
        private Double cgst = 0.0;
        private Double sgst = 0.0;
        private Double cess = 0.0;
        private String imsStatus = "PENDING";
        private Boolean deemedExports = false;
        private Boolean sezSuppliesWithPayment = false;
        private Boolean sezSuppliesWithoutPayment = false;
        private Boolean reverseCharge = false;
        private Boolean intraStateIgst = false;
        private Boolean differentialPercentage = false;
        private Boolean gstr1Filed = false;
    }
}
