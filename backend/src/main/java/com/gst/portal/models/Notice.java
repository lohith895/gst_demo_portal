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
@Document(collection = "notices")
public class Notice {

    @Id
    private String id;

    @Indexed(unique = true)
    private String din; // Document Identification Number (e.g., 20260527010000001A)

    @Indexed
    private String gstin;

    private String noticeType; // "DRC-01", "ASMT-10", "REG-17", "REG-03"
    private String referenceNo;
    private String arn;
    private LocalDate issueDate;
    private LocalDate replyDueDate;

    private String section; // e.g. "Section 73(1) of CGST Act"
    private String subject;
    private String description;

    private Double demandAmount;
    private String status; // "PENDING_REPLY", "REPLIED", "DROPPED", "CONFIRMED"
    private String officerName;
    private String jurisdiction;

    private String replyText;
    private LocalDate replyDate;
}
