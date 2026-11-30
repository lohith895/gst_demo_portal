package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "state_districts")
public class StateDistrictData {

    @Id
    private String id;

    @Indexed
    private String code; // e.g. "27", "37", "07"

    @Indexed
    private String name; // e.g. "Maharashtra", "Andhra Pradesh"

    private String type; // "State", "Union Territory"

    private int districtCount;

    private List<String> districts;
}

