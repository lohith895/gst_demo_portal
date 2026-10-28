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
@Document(collection = "payment_methods")
public class PaymentMethodConfig {

    @Id
    private String id;

    @Indexed(unique = true)
    private String methodCode; // e.g. "PREFERRED_BANKS", "NET_BANKING", "CARDS", "UPI"

    private String displayName; // "Preferred Banks", "Net Banking", "Credit/Debit Card", "BHIM UPI"
    private String icon; // Icon identifier
    private String selectionTitle; // "Preferred Bank" or "*Please select a bank*"
    private boolean hasTransactionChargesLink;
    private String transactionChargesUrl;
    private boolean termsRequired;
    private String termsText;
    private String disclaimerText;
    private int displayOrder;
    private boolean enabled;
}
