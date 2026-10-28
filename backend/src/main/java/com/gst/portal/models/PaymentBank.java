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
@Document(collection = "payment_banks")
public class PaymentBank {

    @Id
    private String id;

    @Indexed(unique = true)
    private String bankCode; // e.g. "KVB", "SBI", "AXIS", "HDFC", etc.

    @Indexed
    private String bankName; // e.g. "KARUR VYSYA BANK", "STATE BANK OF INDIA", etc.

    private String logoUrl;
    private List<String> supportedModes; // ["PREFERRED_BANKS", "NET_BANKING", "CARDS", "UPI"]
    private boolean isPreferred;
    private Integer preferredOrder; // 1, 2, 3...
    private int displayOrder;
    private boolean enabled;
    private String gatewayIdentifier;
    private String maintenanceMessage;
    private String transactionCharges;
}
