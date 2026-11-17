package com.gst.portal.controllers;

import com.gst.portal.models.Challan;
import com.gst.portal.models.PaymentBank;
import com.gst.portal.models.PaymentMethodConfig;
import com.gst.portal.models.PaymentTransaction;
import com.gst.portal.models.PaymentAuditLog;
import com.gst.portal.repositories.ChallanRepository;
import com.gst.portal.services.PaymentService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final ChallanRepository challanRepository;
    private final com.gst.portal.services.PaymentGatewayService paymentGatewayService;

    @GetMapping("/gateway/config")
    public ResponseEntity<?> getGatewayConfig() {
        var cfg = paymentGatewayService.getActiveConfig();
        // Return masked secret key for safety
        String maskedSecret = (cfg.getShaSecretKey() != null && cfg.getShaSecretKey().length() > 4)
                ? cfg.getShaSecretKey().substring(0, 3) + "••••••••" + cfg.getShaSecretKey().substring(cfg.getShaSecretKey().length() - 2)
                : (cfg.getShaSecretKey() != null && !cfg.getShaSecretKey().isBlank() ? "••••••••" : "");
        
        return ResponseEntity.ok(Map.of(
                "apiUrl", cfg.getApiUrl() != null ? cfg.getApiUrl() : "",
                "merchantId", cfg.getMerchantId() != null ? cfg.getMerchantId() : "",
                "merchantKey", cfg.getMerchantKey() != null ? cfg.getMerchantKey() : "",
                "shaSecretKeyMasked", maskedSecret,
                "hasShaKey", cfg.getShaSecretKey() != null && !cfg.getShaSecretKey().isBlank(),
                "shaAlgorithm", cfg.getShaAlgorithm() != null ? cfg.getShaAlgorithm() : "SHA-256",
                "callbackUrl", cfg.getCallbackUrl() != null ? cfg.getCallbackUrl() : "",
                "mode", cfg.getMode() != null ? cfg.getMode() : "SIMULATED"
        ));
    }

    @PostMapping("/gateway/config")
    public ResponseEntity<?> updateGatewayConfig(@RequestBody com.gst.portal.models.PaymentGatewayConfig config) {
        try {
            var updated = paymentGatewayService.updateConfig(config);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Payment gateway configuration and SHA keys updated successfully",
                    "mode", updated.getMode(),
                    "apiUrl", updated.getApiUrl() != null ? updated.getApiUrl() : ""
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/gateway/prepare")
    public ResponseEntity<?> prepareSignedPayload(@RequestBody Map<String, Object> req) {
        try {
            String cpin = (String) req.get("cpin");
            double amount = req.get("amount") instanceof Number ? ((Number) req.get("amount")).doubleValue() : 0.0;
            String bankCode = (String) req.getOrDefault("bankCode", "NET_BANKING");
            var payload = paymentGatewayService.prepareSignedPaymentPayload(cpin, amount, bankCode);
            return ResponseEntity.ok(payload);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/challan")
    public ResponseEntity<?> createChallan(@RequestBody Challan request) {
        try {
            Challan created = paymentService.createChallan(request);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/challans/{gstin}")
    public List<Challan> getChallansByGstin(@PathVariable String gstin) {
        return challanRepository.findByGstinIgnoreCaseOrderByCreatedDateDesc(gstin);
    }

    @GetMapping("/challan/{cpin}")
    public ResponseEntity<Challan> getChallanByCpin(@PathVariable String cpin) {
        return challanRepository.findByCpin(cpin)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/config/methods")
    public List<PaymentMethodConfig> getPaymentMethods() {
        return paymentService.getPaymentMethods();
    }

    @GetMapping("/config/banks")
    public List<PaymentBank> getBanksByMode(@RequestParam(required = false) String mode) {
        return paymentService.getBanksByMode(mode);
    }

    @PostMapping("/initiate")
    public ResponseEntity<?> initiatePayment(@RequestBody PaymentService.InitiatePaymentRequest request) {
        try {
            var response = paymentService.initiatePayment(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to initiate payment: " + e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(@RequestBody PaymentService.VerifyPaymentRequest request) {
        try {
            var response = paymentService.verifyPayment(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to verify payment: " + e.getMessage()));
        }
    }

    @PostMapping("/webhook")
    public ResponseEntity<?> handleWebhook(@RequestBody Map<String, Object> payload) {
        try {
            paymentService.processWebhook(payload);
            return ResponseEntity.ok(Map.of("received", true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/transactions/{cpin}")
    public List<PaymentTransaction> getTransactionsByCpin(@PathVariable String cpin) {
        return paymentService.getTransactionsByCpin(cpin);
    }

    @GetMapping("/logs/{cpin}")
    public List<PaymentAuditLog> getAuditLogsByCpin(@PathVariable String cpin) {
        return paymentService.getAuditLogsByCpin(cpin);
    }

    @Data
    public static class PayRequest {
        private String cpin;
        private String bankName;
        private String paymentMode;
    }

    @PostMapping("/pay")
    public ResponseEntity<?> payChallan(@RequestBody PayRequest request) {
        try {
            Challan paid = paymentService.payChallan(request.getCpin(), request.getBankName(), request.getPaymentMode());
            return ResponseEntity.ok(paid);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
