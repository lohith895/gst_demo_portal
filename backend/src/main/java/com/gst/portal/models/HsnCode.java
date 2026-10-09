package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "hsn_codes")
public class HsnCode {

    @Id
    private String id;

    @Indexed
    private String code; // e.g. "8471", "998313"

    private String description;
    private String type; // "GOODS", "SERVICES"
    private Double ratePercent; // e.g., 18.0
    private String chapter;
}
