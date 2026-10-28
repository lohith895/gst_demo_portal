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
@Document(collection = "challans")
public class Challan {

    @Id
    private String id;

    @Indexed(unique = true)
    private String cpin; // 14-digit Common Portal Identification Number

    private String cin;  // 17-digit Challan Identification Number (upon payment)

    @Indexed
    private String gstin;
    private String tradeName;
    private String reasonForChallan;
    private String taxpayerLegalName;
    private String taxpayerEmail;
    private String taxpayerMobile;
    private String taxpayerAddress;
    private String taxpayerStateName;

    private LocalDateTime createdDate;
    private LocalDateTime paymentDate;
    private LocalDateTime expiryDate;

    private String paymentMode; // "E_PAYMENT", "UPI", "NET_BANKING", "OTC", "NEFT_RTGS"
    private String bankName;
    private String brn;         // Bank Reference Number

    private String status;      // "PENDING", "PAID", "EXPIRED"

    // Major & Minor Head details
    private Ledger.HeadBreakdown igst;
    private Ledger.HeadBreakdown cgst;
    private Ledger.HeadBreakdown sgst;
    private Ledger.HeadBreakdown cess;

    private Double totalAmount;
}
