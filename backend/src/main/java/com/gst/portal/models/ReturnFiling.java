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
@Document(collection = "return_filings")
public class ReturnFiling {

    @Id
    private String id;

    @Indexed(unique = true)
    private String arn; // Application Reference Number (e.g., AA2705260012345)

    @Indexed
    private String gstin;

    private String returnType; // "GSTR1", "GSTR3B", "CMP08", "GSTR9"
    private String returnPeriod; // e.g. "May 2026"
    private String financialYear; // "2026-27"

    private LocalDateTime filedDate;
    private String status; // "FILED", "VALID"
    private String verificationMode; // "EVC_OTP", "DSC"

    private Double totalOutwardTaxable;
    private Double totalTaxLiability;
    private Double itcClaimed;
    private Double taxPaidCash;
    private Double taxPaidItc;
}
