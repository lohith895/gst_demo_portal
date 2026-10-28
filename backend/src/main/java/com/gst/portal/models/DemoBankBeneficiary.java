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
@Document(collection = "demo_bank_beneficiaries")
public class DemoBankBeneficiary {

    @Id
    private String id;

    private String nickname; // e.g. "Sample supplier", "GST Portal Challan"
    private String beneficiaryName; // e.g. "Demo beneficiary A", "Goods and Services Tax Network"
    private String accountReference; // e.g. "•••• •••• 0599"
    private String status; // "Active"
    private String accountType; // "Within bank", "Other bank"
    private int displayOrder;
}
