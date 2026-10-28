package com.gst.portal.services;

import com.gst.portal.models.*;
import com.gst.portal.repositories.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@Slf4j
@SuppressWarnings("null")
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final ChallanRepository challanRepository;
    private final LedgerRepository ledgerRepository;
    private final TaxpayerRepository taxpayerRepository;
    private final PaymentMethodConfigRepository paymentMethodConfigRepository;
    private final PaymentBankRepository paymentBankRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final PaymentAuditLogRepository paymentAuditLogRepository;
    private final Random random = new Random();

    public Challan createChallan(Challan request) {
        String cpin = generateCpin();
        LocalDateTime now = LocalDateTime.now();

        double total = 0.0;
        if (request.getIgst() != null) total += request.getIgst().getTotal();
        if (request.getCgst() != null) total += request.getCgst().getTotal();
        if (request.getSgst() != null) total += request.getSgst().getTotal();
        if (request.getCess() != null) total += request.getCess().getTotal();

        // Enrich with Taxpayer details if available
        String legalName = request.getTaxpayerLegalName();
        String tradeName = request.getTradeName();
        String email = request.getTaxpayerEmail();
        String mobile = request.getTaxpayerMobile();
        String address = request.getTaxpayerAddress();
        String stateName = request.getTaxpayerStateName();

        if (request.getGstin() != null) {
            taxpayerRepository.findByGstinIgnoreCase(request.getGstin()).ifPresent(taxpayer -> {
                request.setTaxpayerLegalName(taxpayer.getLegalName());
                request.setTradeName(taxpayer.getTradeName() != null ? taxpayer.getTradeName() : taxpayer.getLegalName());
                request.setTaxpayerEmail(taxpayer.getEmail());
                request.setTaxpayerMobile(taxpayer.getMobile());
                request.setTaxpayerAddress(taxpayer.getAddress());
                request.setTaxpayerStateName(taxpayer.getStateName() != null ? taxpayer.getStateName() : "Andhra Pradesh");
            });
            legalName = request.getTaxpayerLegalName();
            tradeName = request.getTradeName();
            email = request.getTaxpayerEmail();
            mobile = request.getTaxpayerMobile();
            address = request.getTaxpayerAddress();
            stateName = request.getTaxpayerStateName();
        }

        Challan challan = Challan.builder()
                .cpin(cpin)
                .gstin(request.getGstin())
                .tradeName(tradeName)
                .taxpayerLegalName(legalName != null ? legalName : "GNCS PRIVATE LIMITED")
                .taxpayerEmail(email != null ? email : "info@example.com")
                .taxpayerMobile(mobile != null ? mobile : "9876543210")
                .taxpayerAddress(address != null ? address : "Andhra Pradesh, 521137")
                .taxpayerStateName(stateName != null ? stateName : "Andhra Pradesh")
                .reasonForChallan(request.getReasonForChallan() != null && !request.getReasonForChallan().isBlank() 
                        ? request.getReasonForChallan() : "Any other payment")
                .createdDate(now)
                .expiryDate(now.plusDays(15))
                .status("PENDING")
                .paymentMode(request.getPaymentMode() != null ? request.getPaymentMode() : "E_PAYMENT")
                .igst(request.getIgst() != null ? request.getIgst() : new Ledger.HeadBreakdown())
                .cgst(request.getCgst() != null ? request.getCgst() : new Ledger.HeadBreakdown())
                .sgst(request.getSgst() != null ? request.getSgst() : new Ledger.HeadBreakdown())
                .cess(request.getCess() != null ? request.getCess() : new Ledger.HeadBreakdown())
                .totalAmount(Math.round(total * 100.0) / 100.0)
                .build();

        challan = challanRepository.save(challan);

        // Audit log for Challan generation
        paymentAuditLogRepository.save(PaymentAuditLog.builder()
                .cpin(cpin)
                .gstin(challan.getGstin())
                .action("CHALLAN_GENERATED")
                .details("Challan generated for amount ₹" + challan.getTotalAmount() + " with reason: " + challan.getReasonForChallan())
                .timestamp(now)
                .build());

        return challan;
    }

    public List<PaymentMethodConfig> getPaymentMethods() {
        return paymentMethodConfigRepository.findByEnabledTrueOrderByDisplayOrderAsc();
    }

    public List<PaymentBank> getBanksByMode(String mode) {
        if (mode == null || mode.trim().isEmpty() || "PREFERRED_BANKS".equalsIgnoreCase(mode.trim())) {
            return paymentBankRepository.findPreferredBanksOrderByPreferredOrderAsc();
        }
        return paymentBankRepository.findByEnabledTrueAndSupportedModesContaining(mode.trim().toUpperCase());
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InitiatePaymentRequest {
        private String cpin;
        private String paymentMode;
        private String bankCode;
        private String idempotencyKey;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InitiatePaymentResponse {
        private String transactionId;
        private String cpin;
        private Double amount;
        private String bankCode;
        private String bankName;
        private String paymentMode;
        private String status;
        private String idempotencyKey;
        private String redirectUrl;
        private String message;
    }

    public InitiatePaymentResponse initiatePayment(InitiatePaymentRequest request) {
        if (request.getCpin() == null || request.getCpin().isBlank()) {
            throw new IllegalArgumentException("CPIN is required");
        }
        if (request.getPaymentMode() == null || request.getPaymentMode().isBlank()) {
            throw new IllegalArgumentException("Payment Mode is required");
        }

        Challan challan = challanRepository.findByCpin(request.getCpin())
                .orElseThrow(() -> new IllegalArgumentException("Challan not found with CPIN: " + request.getCpin()));

        if ("PAID".equalsIgnoreCase(challan.getStatus())) {
            throw new IllegalStateException("Challan with CPIN " + request.getCpin() + " is already paid.");
        }
        if ("EXPIRED".equalsIgnoreCase(challan.getStatus()) || 
                (challan.getExpiryDate() != null && challan.getExpiryDate().isBefore(LocalDateTime.now()))) {
            throw new IllegalStateException("Challan with CPIN " + request.getCpin() + " has expired.");
        }

        // Validate bank
        PaymentBank bank = null;
        if (request.getBankCode() != null && !request.getBankCode().isBlank()) {
            bank = paymentBankRepository.findByBankCode(request.getBankCode())
                    .orElse(null);
        }
        if (bank == null && request.getBankCode() != null) {
            // Try by bankName match
            bank = paymentBankRepository.findAll().stream()
                    .filter(b -> b.getBankName().equalsIgnoreCase(request.getBankCode()))
                    .findFirst().orElse(null);
        }

        String bankName = bank != null ? bank.getBankName() : (request.getBankCode() != null ? request.getBankCode() : "STATE BANK OF INDIA");
        String bankCode = bank != null ? bank.getBankCode() : "SBIN";

        // Idempotency check
        String idempotencyKey = (request.getIdempotencyKey() != null && !request.getIdempotencyKey().isBlank())
                ? request.getIdempotencyKey()
                : UUID.randomUUID().toString();

        var existingTxn = paymentTransactionRepository.findByIdempotencyKey(idempotencyKey);
        if (existingTxn.isPresent()) {
            PaymentTransaction txn = existingTxn.get();
            return InitiatePaymentResponse.builder()
                    .transactionId(txn.getTransactionId())
                    .cpin(txn.getCpin())
                    .amount(txn.getAmount())
                    .bankCode(txn.getBankCode())
                    .bankName(txn.getBankName())
                    .paymentMode(txn.getPaymentMethod())
                    .status(txn.getStatus())
                    .idempotencyKey(txn.getIdempotencyKey())
                    .redirectUrl("/payments/checkout/" + txn.getTransactionId())
                    .message("Existing transaction resumed")
                    .build();
        }

        String transactionId = "TXN" + System.currentTimeMillis() + (1000 + random.nextInt(9000));
        LocalDateTime now = LocalDateTime.now();

        PaymentTransaction transaction = PaymentTransaction.builder()
                .transactionId(transactionId)
                .cpin(challan.getCpin())
                .gstin(challan.getGstin())
                .amount(challan.getTotalAmount())
                .paymentMethod(request.getPaymentMode())
                .bankCode(bankCode)
                .bankName(bankName)
                .status("INITIATED")
                .idempotencyKey(idempotencyKey)
                .createdAt(now)
                .updatedAt(now)
                .build();

        paymentTransactionRepository.save(transaction);

        paymentAuditLogRepository.save(PaymentAuditLog.builder()
                .transactionId(transactionId)
                .cpin(challan.getCpin())
                .gstin(challan.getGstin())
                .action("INITIATED")
                .details("Payment initiated via " + request.getPaymentMode() + " (" + bankName + ") for ₹" + challan.getTotalAmount())
                .timestamp(now)
                .build());

        return InitiatePaymentResponse.builder()
                .transactionId(transactionId)
                .cpin(challan.getCpin())
                .amount(challan.getTotalAmount())
                .bankCode(bankCode)
                .bankName(bankName)
                .paymentMode(request.getPaymentMode())
                .status("INITIATED")
                .idempotencyKey(idempotencyKey)
                .redirectUrl("/payments/checkout/" + transactionId)
                .message("Payment session initiated successfully")
                .build();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerifyPaymentRequest {
        private String transactionId;
        private String cpin;
        private String gatewayStatus; // "SUCCESS", "FAILED"
        private String bankReference;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerifyPaymentResponse {
        private boolean success;
        private String status;
        private String transactionId;
        private String cpin;
        private String cin;
        private String brn;
        private Double amount;
        private String bankName;
        private String paymentMode;
        private LocalDateTime paymentDate;
        private String message;
    }

    public VerifyPaymentResponse verifyPayment(VerifyPaymentRequest request) {
        PaymentTransaction transaction = null;
        if (request.getTransactionId() != null && !request.getTransactionId().isBlank()) {
            transaction = paymentTransactionRepository.findByTransactionId(request.getTransactionId()).orElse(null);
        }
        if (transaction == null && request.getCpin() != null) {
            transaction = paymentTransactionRepository.findFirstByCpinAndStatus(request.getCpin(), "INITIATED").orElse(null);
        }
        if (transaction == null && request.getCpin() != null) {
            transaction = paymentTransactionRepository.findByCpinOrderByCreatedAtDesc(request.getCpin()).stream()
                    .findFirst().orElse(null);
        }

        if (transaction == null) {
            throw new IllegalArgumentException("No transaction found to verify for given transactionId/cpin");
        }

        final String txnCpin = transaction.getCpin();
        Challan challan = challanRepository.findByCpin(txnCpin)
                .orElseThrow(() -> new IllegalArgumentException("Challan not found: " + txnCpin));

        LocalDateTime now = LocalDateTime.now();

        if ("SUCCESS".equalsIgnoreCase(transaction.getStatus()) && "PAID".equalsIgnoreCase(challan.getStatus())) {
            return VerifyPaymentResponse.builder()
                    .success(true)
                    .status("SUCCESS")
                    .transactionId(transaction.getTransactionId())
                    .cpin(challan.getCpin())
                    .cin(challan.getCin())
                    .brn(challan.getBrn())
                    .amount(challan.getTotalAmount())
                    .bankName(challan.getBankName())
                    .paymentMode(challan.getPaymentMode())
                    .paymentDate(challan.getPaymentDate())
                    .message("Payment already verified successfully")
                    .build();
        }

        // Simulate gateway validation (in production, validates gateway signature / provider server check)
        boolean isSuccess = !"FAILED".equalsIgnoreCase(request.getGatewayStatus());

        if (!isSuccess) {
            transaction.setStatus("FAILED");
            transaction.setErrorMessage("Payment failed or cancelled by user at gateway");
            transaction.setUpdatedAt(now);
            paymentTransactionRepository.save(transaction);

            paymentAuditLogRepository.save(PaymentAuditLog.builder()
                    .transactionId(transaction.getTransactionId())
                    .cpin(challan.getCpin())
                    .gstin(challan.getGstin())
                    .action("FAILED")
                    .details("Payment failed during gateway verification")
                    .timestamp(now)
                    .build());

            return VerifyPaymentResponse.builder()
                    .success(false)
                    .status("FAILED")
                    .transactionId(transaction.getTransactionId())
                    .cpin(challan.getCpin())
                    .amount(challan.getTotalAmount())
                    .message("Payment verification failed at payment gateway")
                    .build();
        }

        // SUCCESSFUL VERIFICATION:
        String bankCode = (transaction.getBankCode() != null && transaction.getBankCode().length() >= 3)
                ? transaction.getBankCode().substring(0, 3).toUpperCase() : "SBI";
        String cin = challan.getCpin() + bankCode;
        String brn = (request.getBankReference() != null && !request.getBankReference().isBlank())
                ? request.getBankReference()
                : "BRN" + (10000000 + random.nextInt(90000000));

        transaction.setStatus("SUCCESS");
        transaction.setCin(cin);
        transaction.setGatewayReference(brn);
        transaction.setVerifiedAt(now);
        transaction.setUpdatedAt(now);
        paymentTransactionRepository.save(transaction);

        challan.setStatus("PAID");
        challan.setPaymentDate(now);
        challan.setCin(cin);
        challan.setBankName(transaction.getBankName());
        challan.setPaymentMode(transaction.getPaymentMethod());
        challan.setBrn(brn);
        challan = challanRepository.save(challan);

        // Credit Electronic Cash Ledger
        creditCashLedger(challan);

        paymentAuditLogRepository.save(PaymentAuditLog.builder()
                .transactionId(transaction.getTransactionId())
                .cpin(challan.getCpin())
                .gstin(challan.getGstin())
                .action("VERIFIED_AND_LEDGER_CREDITED")
                .details("Payment successfully verified. CIN: " + cin + ", BRN: " + brn + ". Cash ledger credited with ₹" + challan.getTotalAmount())
                .timestamp(now)
                .build());

        return VerifyPaymentResponse.builder()
                .success(true)
                .status("SUCCESS")
                .transactionId(transaction.getTransactionId())
                .cpin(challan.getCpin())
                .cin(cin)
                .brn(brn)
                .amount(challan.getTotalAmount())
                .bankName(challan.getBankName())
                .paymentMode(challan.getPaymentMode())
                .paymentDate(now)
                .message("Payment verified and credited to Electronic Cash Ledger successfully")
                .build();
    }

    public Challan payChallan(String cpin, String bankName, String mode) {
        Challan challan = challanRepository.findByCpin(cpin)
                .orElseThrow(() -> new IllegalArgumentException("Challan not found with CPIN: " + cpin));

        if ("PAID".equalsIgnoreCase(challan.getStatus())) {
            return challan; // Already paid
        }

        LocalDateTime now = LocalDateTime.now();
        String bankCode = (bankName != null && bankName.length() >= 3) ? bankName.substring(0, 3).toUpperCase() : "SBI";
        String cin = cpin + bankCode;
        String brn = "BRN" + (10000000 + random.nextInt(90000000));

        challan.setStatus("PAID");
        challan.setPaymentDate(now);
        challan.setCin(cin);
        challan.setBankName(bankName != null ? bankName : "STATE BANK OF INDIA");
        challan.setPaymentMode(mode != null ? mode : "NET_BANKING");
        challan.setBrn(brn);

        challan = challanRepository.save(challan);

        // Credit the Electronic Cash Ledger
        creditCashLedger(challan);

        paymentAuditLogRepository.save(PaymentAuditLog.builder()
                .cpin(cpin)
                .gstin(challan.getGstin())
                .action("PAID_DIRECT")
                .details("Challan paid directly. CIN: " + cin + ", BRN: " + brn)
                .timestamp(now)
                .build());

        return challan;
    }

    public void processWebhook(Map<String, Object> payload) {
        log.info("Processing gateway webhook: {}", payload);
        String txnId = (String) payload.get("transactionId");
        String cpin = (String) payload.get("cpin");
        String status = (String) payload.get("status");
        String brn = (String) payload.get("bankReference");

        if (txnId != null || cpin != null) {
            verifyPayment(VerifyPaymentRequest.builder()
                    .transactionId(txnId)
                    .cpin(cpin)
                    .gatewayStatus(status != null ? status : "SUCCESS")
                    .bankReference(brn)
                    .build());
        }
    }

    public List<PaymentTransaction> getTransactionsByCpin(String cpin) {
        return paymentTransactionRepository.findByCpinOrderByCreatedAtDesc(cpin);
    }

    public List<PaymentAuditLog> getAuditLogsByCpin(String cpin) {
        return paymentAuditLogRepository.findByCpinOrderByTimestampDesc(cpin);
    }

    public void creditCashLedger(Challan challan) {
        Ledger ledger = ledgerRepository.findByGstinIgnoreCase(challan.getGstin())
                .orElseGet(() -> Ledger.builder()
                        .gstin(challan.getGstin())
                        .cashLedger(new Ledger.CashLedger(new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown()))
                        .creditLedger(new Ledger.CreditLedger())
                        .liabilityRegister(new Ledger.LiabilityRegister())
                        .build());

        Ledger.CashLedger cash = ledger.getCashLedger();
        if (cash == null) {
            cash = new Ledger.CashLedger(new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown(), new Ledger.HeadBreakdown());
            ledger.setCashLedger(cash);
        }

        // Add amounts
        addBreakdown(cash.getIgst(), challan.getIgst());
        addBreakdown(cash.getCgst(), challan.getCgst());
        addBreakdown(cash.getSgst(), challan.getSgst());
        addBreakdown(cash.getCess(), challan.getCess());

        ledger.setUpdatedAt(LocalDateTime.now());
        ledgerRepository.save(ledger);
    }

    private void addBreakdown(Ledger.HeadBreakdown target, Ledger.HeadBreakdown source) {
        if (target == null || source == null) return;
        target.setTax(round((target.getTax() != null ? target.getTax() : 0.0) + (source.getTax() != null ? source.getTax() : 0.0)));
        target.setInterest(round((target.getInterest() != null ? target.getInterest() : 0.0) + (source.getInterest() != null ? source.getInterest() : 0.0)));
        target.setPenalty(round((target.getPenalty() != null ? target.getPenalty() : 0.0) + (source.getPenalty() != null ? source.getPenalty() : 0.0)));
        target.setFees(round((target.getFees() != null ? target.getFees() : 0.0) + (source.getFees() != null ? source.getFees() : 0.0)));
        target.setOthers(round((target.getOthers() != null ? target.getOthers() : 0.0) + (source.getOthers() != null ? source.getOthers() : 0.0)));
    }

    private String generateCpin() {
        long num = 10000000000000L + (long)(random.nextDouble() * 89999999999999L);
        return String.valueOf(num);
    }

    private double round(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
