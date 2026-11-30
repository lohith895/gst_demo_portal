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
@Document(collection = "ims_audit_logs")
public class ImsAuditLog {

    @Id
    private String id;

    @Indexed
    private String buyerGstin;

    @Indexed
    private String invoiceId;
    private String invoiceNo;
    private String supplierGstin;

    private String previousStatus;
    private String newStatus;
    private String actionType; // "SINGLE_ACTION", "BULK_ACTION", "RESET"
    private String remarks;

    private LocalDateTime timestamp;
    private String clientIp;
}
