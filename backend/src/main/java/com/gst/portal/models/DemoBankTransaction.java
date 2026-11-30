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
@Document(collection = "demo_bank_transactions")
public class DemoBankTransaction {

    @Id
    private String id;

    @Indexed
    private String accountNumber; // e.g. "STB-00829"

    @Indexed
    private String username; // "demouser"

    private LocalDateTime transactionDate;
    private LocalDateTime valueDate;

    private String narration; // e.g. "GST Challan Tax Payment - CPIN 26101900000045"
    private String referenceNumber; // e.g. BRN / UTR / CIN

    private String type; // "CREDIT" or "DEBIT"
    private Double amount;
    private Double runningBalance;

    private String category; // "GST_PAYMENT", "TRANSFER", "INWARD_REMITTANCE", "EXPENSE", "INTEREST"
    private String status; // "SUCCESS"
    private String remarks;
}
