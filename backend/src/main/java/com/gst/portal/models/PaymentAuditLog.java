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
@Document(collection = "payment_audit_logs")
public class PaymentAuditLog {

    @Id
    private String id;

    @Indexed
    private String transactionId;

    @Indexed
    private String cpin;

    @Indexed
    private String gstin;

    private String action; // "INITIATED", "GATEWAY_REDIRECT", "VERIFIED", "LEDGER_CREDITED", "FAILED"
    private String details;
    private LocalDateTime timestamp;
    private String ipAddress;
}
