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
@Document(collection = "demo_bank_sessions")
public class DemoBankPaymentSession {

    @Id
    private String id;

    @Indexed(unique = true)
    private String sessionId; // Secure random UUID

    @Indexed
    private String cpin;

    private String gstin;
    private String taxpayerName;
    private Double amount;
    private String paymentPurpose; // "GST Challan Payment"
    private String status; // "CREATED", "AUTHENTICATED", "COMPLETED", "EXPIRED", "CANCELLED"
    private String bankCode; // "STEPWAY"
    private String authenticatedUser;
    private String transactionReference; // CIN / BRN

    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;
    private LocalDateTime completedAt;
}
