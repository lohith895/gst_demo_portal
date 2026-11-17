package com.gst.portal.services;

import com.gst.portal.models.PaymentGatewayConfig;
import com.gst.portal.repositories.PaymentGatewayConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentGatewayService {

    private final PaymentGatewayConfigRepository gatewayConfigRepository;

    @Value("${gst.payment.gateway.api-url:}")
    private String propApiUrl;

    @Value("${gst.payment.gateway.merchant-id:}")
    private String propMerchantId;

    @Value("${gst.payment.gateway.merchant-key:}")
    private String propMerchantKey;

    @Value("${gst.payment.gateway.sha-secret:}")
    private String propShaSecret;

    @Value("${gst.payment.gateway.sha-algorithm:SHA-256}")
    private String propShaAlgo;

    @Value("${gst.payment.gateway.callback-url:http://localhost:5173/#/payment-receipt}")
    private String propCallbackUrl;

    @Value("${gst.payment.gateway.mode:SIMULATED}")
    private String propMode;

    /**
     * Get active Payment Gateway configuration (MongoDB overrides properties if present)
     */
    public PaymentGatewayConfig getActiveConfig() {
        return gatewayConfigRepository.findFirstByActiveTrueOrderByUpdatedAtDesc()
                .orElseGet(() -> PaymentGatewayConfig.builder()
                        .gatewayName("DEFAULT_GATEWAY")
                        .apiUrl(propApiUrl)
                        .merchantId(propMerchantId)
                        .merchantKey(propMerchantKey)
                        .shaSecretKey(propShaSecret)
                        .shaAlgorithm(propShaAlgo != null && !propShaAlgo.isBlank() ? propShaAlgo : "SHA-256")
                        .callbackUrl(propCallbackUrl)
                        .mode(propMode != null && !propMode.isBlank() ? propMode : "SIMULATED")
                        .active(true)
                        .updatedAt(LocalDateTime.now())
                        .build());
    }

    /**
     * Update Payment Gateway configuration (e.g. when user enters real API & SHA keys)
     */
    public PaymentGatewayConfig updateConfig(PaymentGatewayConfig newConfig) {
        PaymentGatewayConfig existing = gatewayConfigRepository.findFirstByActiveTrueOrderByUpdatedAtDesc()
                .orElse(new PaymentGatewayConfig());

        existing.setGatewayName(newConfig.getGatewayName() != null ? newConfig.getGatewayName() : "CUSTOM_GATEWAY");
        existing.setApiUrl(newConfig.getApiUrl());
        existing.setMerchantId(newConfig.getMerchantId());
        existing.setMerchantKey(newConfig.getMerchantKey());
        existing.setShaSecretKey(newConfig.getShaSecretKey());
        existing.setShaAlgorithm(newConfig.getShaAlgorithm() != null ? newConfig.getShaAlgorithm() : "SHA-256");
        existing.setCallbackUrl(newConfig.getCallbackUrl() != null ? newConfig.getCallbackUrl() : propCallbackUrl);
        existing.setMode(newConfig.getMode() != null ? newConfig.getMode() : "LIVE");
        existing.setActive(true);
        existing.setUpdatedAt(LocalDateTime.now());

        log.info("Updated payment gateway configuration for API URL: {}, SHA Algo: {}", 
                existing.getApiUrl(), existing.getShaAlgorithm());
        return gatewayConfigRepository.save(existing);
    }

    /**
     * Computes cryptographic SHA hash (SHA-256 or SHA-512) over input string
     */
    public String computeShaHash(String input, String algorithm) {
        try {
            String algo = (algorithm != null && algorithm.equalsIgnoreCase("SHA-512")) ? "SHA-512" : "SHA-256";
            MessageDigest md = MessageDigest.getInstance(algo);
            byte[] hashBytes = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hashBytes) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            log.error("Failed to calculate SHA hash:", e);
            throw new RuntimeException("SHA hash calculation failed", e);
        }
    }

    /**
     * Computes HMAC-SHA (HMAC-SHA256 or HMAC-SHA512) using secret key
     */
    public String computeHmacSha(String data, String key, String algorithm) {
        try {
            String algo = (algorithm != null && algorithm.equalsIgnoreCase("SHA-512")) 
                    ? "HmacSHA512" : "HmacSHA256";
            Mac mac = Mac.getInstance(algo);
            SecretKeySpec secretKeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), algo);
            mac.init(secretKeySpec);
            byte[] bytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            log.error("Failed to calculate HMAC-SHA:", e);
            throw new RuntimeException("HMAC-SHA calculation failed", e);
        }
    }

    /**
     * Prepare a signed payment request package with SHA checksum
     */
    public Map<String, Object> prepareSignedPaymentPayload(String cpin, double amount, String bankCode) {
        PaymentGatewayConfig config = getActiveConfig();
        String merchantId = config.getMerchantId() != null && !config.getMerchantId().isBlank() 
                ? config.getMerchantId() : "GST_MERCHANT_DEFAULT";
        String secret = config.getShaSecretKey() != null ? config.getShaSecretKey() : "";
        String algo = config.getShaAlgorithm() != null ? config.getShaAlgorithm() : "SHA-256";

        String rawData = String.format("%s|%s|%.2f|INR|%s|%s", merchantId, cpin, amount, bankCode, secret);
        String checksum = computeShaHash(rawData, algo);

        Map<String, Object> payload = new HashMap<>();
        payload.put("cpin", cpin);
        payload.put("amount", amount);
        payload.put("currency", "INR");
        payload.put("merchantId", merchantId);
        payload.put("bankCode", bankCode);
        payload.put("apiUrl", config.getApiUrl());
        payload.put("callbackUrl", config.getCallbackUrl());
        payload.put("mode", config.getMode());
        payload.put("checksum", checksum);
        payload.put("algorithm", algo);
        payload.put("timestamp", LocalDateTime.now().toString());

        return payload;
    }

    /**
     * Verify response checksum from payment gateway callback
     */
    public boolean verifyResponseChecksum(String cpin, double amount, String status, String receivedChecksum) {
        if (receivedChecksum == null || receivedChecksum.isBlank()) return false;
        PaymentGatewayConfig config = getActiveConfig();
        String merchantId = config.getMerchantId() != null ? config.getMerchantId() : "GST_MERCHANT_DEFAULT";
        String secret = config.getShaSecretKey() != null ? config.getShaSecretKey() : "";
        String algo = config.getShaAlgorithm() != null ? config.getShaAlgorithm() : "SHA-256";

        String expectedRaw = String.format("%s|%s|%.2f|%s|%s", merchantId, cpin, amount, status, secret);
        String expectedChecksum = computeShaHash(expectedRaw, algo);

        return expectedChecksum.equalsIgnoreCase(receivedChecksum);
    }
}

