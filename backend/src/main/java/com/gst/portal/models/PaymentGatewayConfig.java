package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "payment_gateway_configs")
public class PaymentGatewayConfig {
    @Id
    private String id;
    private String gatewayName;
    private String apiUrl;
    private String merchantId;
    private String merchantKey;
    private String shaSecretKey;
    private String shaAlgorithm; // "SHA-256", "SHA-512"
    private String callbackUrl;
    private String mode; // "SIMULATED" or "LIVE"
    private Boolean active;
    private LocalDateTime updatedAt;
}

