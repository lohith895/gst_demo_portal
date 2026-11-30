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
@Document(collection = "nil_rated_supplies")
public class NilRatedSummary {

    @Id
    private String id;

    @Indexed
    private String supplierGstin;

    @Indexed
    private String returnPeriod; // e.g. "102026"

    private String financialYear; // e.g. "2026-27"

    // Intra-state registered
    @Builder.Default
    private String intraRegNil = "0.00";
    @Builder.Default
    private String intraRegEx = "0.00";
    @Builder.Default
    private String intraRegNon = "0.00";

    // Intra-state unregistered
    @Builder.Default
    private String intraUnregNil = "0.00";
    @Builder.Default
    private String intraUnregEx = "0.00";
    @Builder.Default
    private String intraUnregNon = "0.00";

    // Inter-state registered
    @Builder.Default
    private String interRegNil = "0.00";
    @Builder.Default
    private String interRegEx = "0.00";
    @Builder.Default
    private String interRegNon = "0.00";

    // Inter-state unregistered
    @Builder.Default
    private String interUnregNil = "0.00";
    @Builder.Default
    private String interUnregEx = "0.00";
    @Builder.Default
    private String interUnregNon = "0.00";

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
