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
@Document(collection = "payment_transactions")
public class PaymentTransaction {

    @Id
    private String id;

    @Indexed(unique = true)
    private String transactionId;

    @Indexed
    private String cpin;

    private String cin;

    @Indexed
    private String gstin;

    private Double amount;
    private String paymentMethod; // e.g. "PREFERRED_BANKS", "NET_BANKING", "CARDS", "UPI"
    private String bankCode;
    private String bankName;
    private String status; // "INITIATED", "PENDING", "SUCCESS", "FAILED", "CANCELLED"
    private String gatewayReference; // BRN or Gateway Ref

    @Indexed(unique = true)
    private String idempotencyKey;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime verifiedAt;
    private String errorMessage;
}
