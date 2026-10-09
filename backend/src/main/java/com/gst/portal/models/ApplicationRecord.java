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
@Document(collection = "applications")
public class ApplicationRecord {

    @Id
    private String id;

    @Indexed(unique = true)
    private String arn; // Application Reference Number (e.g., AA3610260098412)

    @Indexed
    private String srn; // Service Request Number / Form Reference Number (e.g., SRN361026001284)

    @Indexed
    private String gstin;

    private String legalName;
    private String tradeName;

    private String formNo; // e.g. "GST REG-01", "GST REG-04", "GST REG-14"
    private String formDescription; // e.g. "Application for New Registration", "Application for Filing Clarifications"

    private LocalDate submissionDate;
    private String status; // "Pending for Processing", "Pending for Clarification", "Approved", "Under Processing"
    
    private String jurisdiction;
    private String assignedTo;
    private LocalDate dueDate;
    private String lastUpdated;
    private String remarks;
}
