package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "demo_bank_configs")
public class DemoBankConfig {

    @Id
    private String id;

    @Indexed(unique = true)
    private String bankCode; // "STEPWAY"

    private String bankName; // "STEPWAY TRAININGS BANK"
    private String tagline;  // "DEMO • SAMPLE DATA ONLY"
    private String logoUrl;
    private boolean active;
    private boolean maintenanceMode;
    private Map<String, Object> featureSettings;
}
