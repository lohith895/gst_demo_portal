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
@Document(collection = "documents_issued")
public class DocumentIssued {

    @Id
    private String id;

    @Indexed
    private String supplierGstin;

    @Indexed
    private String returnPeriod; // e.g. "052026"
    private String financialYear; // "2026-27"

    private Integer categoryId; // 1 to 12
    private String categoryTitle; // e.g. "1. Invoices for outward supply"

    private Integer serialNo; // Row index: 1, 2, ...
    private String fromSerialNo; // e.g. "INV-001"
    private String toSerialNo; // e.g. "INV-025"
    private Integer totalNumber; // e.g. 25
    private Integer cancelled; // e.g. 0
    private Integer netIssued; // e.g. 25

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
