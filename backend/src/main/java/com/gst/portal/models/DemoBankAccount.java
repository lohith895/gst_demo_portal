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
@Document(collection = "demo_bank_accounts")
public class DemoBankAccount {

    @Id
    private String id;

    @Indexed(unique = true)
    private String accountNumber; // e.g. "STB-00829"

    private String accountEnding; // "0829"
    private String accountDescription; // "STEPWAY TRAININGS • DEMO ACCOUNT"
    private String productType; // "CA — DEMO CURRENT"

    @Indexed
    private String username;

    private Double balance; // Simulated balance e.g. 1987.48
    private String currency; // "INR"
    private boolean active;
}
