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
@Document(collection = "demo_filing_records")
public class DemoFilingRecord {

    @Id
    private String id;

    @Indexed
    private String cpin;

    @Indexed
    private String paymentReference;

    @Indexed
    private String gstin;

    private String returnPeriod;
    private String filingStatus; // "Filed Successfully", "Pending", "Failed"
    private LocalDateTime filingTimestamp;
    private String arn; // Application Reference Number
    private String details;
    private String failureReason;
}
