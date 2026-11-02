package com.gst.portal.services;

import com.gst.portal.models.*;
import com.gst.portal.repositories.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@SuppressWarnings("null")
@Service
@RequiredArgsConstructor
public class DemoBankService implements CommandLineRunner {

    private final DemoBankConfigRepository configRepository;
    private final DemoBankUserRepository userRepository;
    private final DemoBankAccountRepository accountRepository;
    private final DemoBankPaymentSessionRepository sessionRepository;
    private final DemoBankBeneficiaryRepository beneficiaryRepository;
    private final DemoFilingRecordRepository filingRecordRepository;
    private final ChallanRepository challanRepository;
    private final PaymentBankRepository paymentBankRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final PaymentAuditLogRepository paymentAuditLogRepository;
    private final PaymentService paymentService;
    private final DemoBankTransactionRepository transactionRepository;
    private final Random random = new Random();

    @Override
    public void run(String... args) {
        initDemoBankConfig();
        initDemoBankUser();
        initDemoBankAccount();
        initDemoBankBeneficiaries();
        initDemoBankTransactions();
        ensureStepwayInPaymentBanks();
    }

    public static String hashPassword(String password) {
        if (password == null) return "";
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }

    private void initDemoBankConfig() {
        if (configRepository.findByBankCode("STEPWAY").isEmpty()) {
            configRepository.save(DemoBankConfig.builder()
                    .bankCode("STEPWAY")
                    .bankName("STEPWAY TRAININGS BANK")
                    .tagline("DEMO • SAMPLE DATA ONLY")
                    .active(true)
                    .maintenanceMode(false)
                    .featureSettings(Map.of("instantTransfer", true, "demoOnly", true))
                    .build());
        }
    }

    private void initDemoBankUser() {
        // Read from environment variables if present, otherwise secure defaults
        String envUser = System.getenv("DEMO_BANK_USERNAME");
        String envHash = System.getenv("DEMO_BANK_PASSWORD_HASH");

        String username = (envUser != null && !envUser.isBlank()) ? envUser.trim() : "demouser";
        String passwordHash = (envHash != null && !envHash.isBlank()) ? envHash.trim() : hashPassword("Demo@1234");

        Optional<DemoBankUser> existing = userRepository.findByUsername(username);
        if (existing.isEmpty()) {
            userRepository.save(DemoBankUser.builder()
                    .username(username)
                    .passwordHash(passwordHash)
                    .displayName("Demo User")
                    .email("demouser@stepwaybank.demo")
                    .active(true)
                    .roles(List.of("ROLE_DEMO_USER"))
                    .lastLogin(LocalDateTime.now())
                    .build());
            log.info("Initialized demo bank user [{}] with secure password hash.", username);
        }
    }

    private void initDemoBankAccount() {
        String username = System.getenv("DEMO_BANK_USERNAME");
        if (username == null || username.isBlank()) username = "demouser";

        final String finalUsername = username;
        accountRepository.findByAccountNumber("STB-00829").ifPresentOrElse(acc -> {
            acc.setBalance(1000000.00); // 10,00,000 INR
            accountRepository.save(acc);
            log.info("Updated demo bank account STB-00829 balance to ₹10,00,000.00.");
        }, () -> {
            accountRepository.save(DemoBankAccount.builder()
                    .accountNumber("STB-00829")
                    .accountEnding("0829")
                    .accountDescription("STEPWAY TRAININGS • DEMO ACCOUNT")
                    .productType("CA — DEMO CURRENT")
                    .username(finalUsername)
                    .balance(1000000.00) // Initial simulated balance: 10,00,000 INR
                    .currency("INR")
                    .active(true)
                    .build());
            log.info("Initialized demo bank account STB-00829 with ₹10,00,000.00.");
        });
    }

    private void initDemoBankBeneficiaries() {
        if (beneficiaryRepository.count() == 0) {
            beneficiaryRepository.saveAll(List.of(
                    DemoBankBeneficiary.builder()
                            .nickname("Sample supplier")
                            .beneficiaryName("Demo beneficiary A")
                            .accountReference("•••• •••• 0599")
                            .status("Active")
                            .accountType("Within bank")
                            .displayOrder(1)
                            .build(),
                    DemoBankBeneficiary.builder()
                            .nickname("Sample customer")
                            .beneficiaryName("Demo beneficiary B")
                            .accountReference("•••• •••• 0820")
                            .status("Active")
                            .accountType("Within bank")
                            .displayOrder(2)
                            .build()
            ));
            log.info("Initialized demo beneficiaries matching Image 3.");
        }
    }

    private void initDemoBankTransactions() {
        if (transactionRepository.count() == 0) {
            String username = System.getenv("DEMO_BANK_USERNAME");
            if (username == null || username.isBlank()) username = "demouser";

            LocalDateTime baseTime = LocalDateTime.now().minusDays(28);

            transactionRepository.saveAll(List.of(
                    DemoBankTransaction.builder()
                            .accountNumber("STB-00829")
                            .username(username)
                            .transactionDate(baseTime)
                            .valueDate(baseTime)
                            .narration("Opening Balance / Capital Allocation")
                            .referenceNumber("STB-CAP-20261001")
                            .type("CREDIT")
                            .amount(800000.00)
                            .runningBalance(800000.00)
                            .category("OPENING_BALANCE")
                            .status("SUCCESS")
                            .remarks("Initial demo account capital allocation")
                            .build(),
                    DemoBankTransaction.builder()
                            .accountNumber("STB-00829")
                            .username(username)
                            .transactionDate(baseTime.plusDays(9).withHour(14).withMinute(30))
                            .valueDate(baseTime.plusDays(9).withHour(14).withMinute(30))
                            .narration("Inward NEFT - Enterprise Client Invoice Settlement")
                            .referenceNumber("NEFT-CMS-9840291")
                            .type("CREDIT")
                            .amount(350000.00)
                            .runningBalance(1150000.00)
                            .category("INWARD_REMITTANCE")
                            .status("SUCCESS")
                            .remarks("Payment for Technical Training Services")
                            .build(),
                    DemoBankTransaction.builder()
                            .accountNumber("STB-00829")
                            .username(username)
                            .transactionDate(baseTime.plusDays(17).withHour(11).withMinute(15))
                            .valueDate(baseTime.plusDays(17).withHour(11).withMinute(15))
                            .narration("IMPS Outward - Cloud Infrastructure & Server Hosting")
                            .referenceNumber("IMPS-EXP-4401923")
                            .type("DEBIT")
                            .amount(154500.00)
                            .runningBalance(995500.00)
                            .category("EXPENSE")
                            .status("SUCCESS")
                            .remarks("Annual server cluster subscription renewal")
                            .build(),
                    DemoBankTransaction.builder()
                            .accountNumber("STB-00829")
                            .username(username)
                            .transactionDate(baseTime.plusDays(24).withHour(18).withMinute(0))
                            .valueDate(baseTime.plusDays(24).withHour(18).withMinute(0))
                            .narration("Current Account Quarterly Interest Credit")
                            .referenceNumber("INT-CR-2026Q3")
                            .type("CREDIT")
                            .amount(4500.00)
                            .runningBalance(1000000.00)
                            .category("INTEREST")
                            .status("SUCCESS")
                            .remarks("Automated interest credit by Stepway Trainings Bank")
                            .build()
            ));
            log.info("Initialized demo bank historical transactions for STB-00829 totaling ₹10,00,000.00.");
        }
    }

    public void ensureStepwayInPaymentBanks() {
        Optional<PaymentBank> existing = paymentBankRepository.findByBankCode("STEPWAY");
        PaymentBank bank = existing.orElseGet(() -> PaymentBank.builder().bankCode("STEPWAY").build());

        bank.setBankName("STEPWAY TRAININGS BANK");
        bank.setSupportedModes(List.of("PREFERRED_BANKS", "NET_BANKING", "CARDS", "UPI"));
        bank.setPreferred(true);
        bank.setPreferredOrder(0); // Displayed FIRST in Preferred Banks (Image 1)
        bank.setDisplayOrder(0);   // Displayed FIRST in Net Banking, Credit/Debit Card, and BHIM UPI
        bank.setEnabled(true);
        bank.setGatewayIdentifier("STEPWAY_DEMO");
        bank.setTransactionCharges("NIL (Training Environment)");

        paymentBankRepository.save(bank);
        log.info("Configured STEPWAY TRAININGS BANK as first preferred and first option across all payment modes.");
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateSessionRequest {
        private String cpin;
        private String gstin;
        private Double amount;
        private String taxpayerName;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SessionResponse {
        private String sessionId;
        private String cpin;
        private String gstin;
        private Double amount;
        private String taxpayerName;
        private String paymentPurpose;
        private String status;
        private LocalDateTime expiresAt;
        private String redirectUrl;
    }

    public SessionResponse createSession(CreateSessionRequest request) {
        if (request.getCpin() == null || request.getCpin().isBlank()) {
            throw new IllegalArgumentException("CPIN is required to create demo bank session");
        }

        Challan challan = challanRepository.findByCpin(request.getCpin())
                .orElseThrow(() -> new IllegalArgumentException("Challan not found for CPIN: " + request.getCpin()));

        if ("PAID".equalsIgnoreCase(challan.getStatus())) {
            throw new IllegalStateException("Challan with CPIN " + request.getCpin() + " is already paid.");
        }

        String sessionId = UUID.randomUUID().toString();
        LocalDateTime now = LocalDateTime.now();

        DemoBankPaymentSession session = DemoBankPaymentSession.builder()
                .sessionId(sessionId)
                .cpin(challan.getCpin())
                .gstin(challan.getGstin())
                .taxpayerName(challan.getTaxpayerLegalName() != null ? challan.getTaxpayerLegalName() : challan.getTradeName())
                .amount(challan.getTotalAmount())
                .paymentPurpose("GST Challan Payment")
                .status("CREATED")
                .bankCode("STEPWAY")
                .createdAt(now)
                .expiresAt(now.plusMinutes(30))
                .build();

        sessionRepository.save(session);

        // Also initiate transaction in payment_transactions
        String transactionId = "TXN" + System.currentTimeMillis() + (1000 + random.nextInt(9000));
        paymentTransactionRepository.save(PaymentTransaction.builder()
                .transactionId(transactionId)
                .cpin(challan.getCpin())
                .gstin(challan.getGstin())
                .amount(challan.getTotalAmount())
                .paymentMethod("NET_BANKING")
                .bankCode("STEPWAY")
                .bankName("STEPWAY TRAININGS BANK")
                .status("INITIATED")
                .idempotencyKey("STEPWAY-" + sessionId)
                .createdAt(now)
                .updatedAt(now)
                .build());

        paymentAuditLogRepository.save(PaymentAuditLog.builder()
                .transactionId(transactionId)
                .cpin(challan.getCpin())
                .gstin(challan.getGstin())
                .action("STEPWAY_SESSION_CREATED")
                .details("Demo bank session created with ID: " + sessionId)
                .timestamp(now)
                .build());

        return SessionResponse.builder()
                .sessionId(sessionId)
                .cpin(challan.getCpin())
                .gstin(challan.getGstin())
                .amount(challan.getTotalAmount())
                .taxpayerName(session.getTaxpayerName())
                .paymentPurpose(session.getPaymentPurpose())
                .status("CREATED")
                .expiresAt(session.getExpiresAt())
                .redirectUrl("/#/demo-bank?sessionId=" + sessionId)
                .build();
    }

    public SessionResponse getSession(String sessionId) {
        DemoBankPaymentSession session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found or expired"));

        if (session.getExpiresAt() != null && session.getExpiresAt().isBefore(LocalDateTime.now())) {
            session.setStatus("EXPIRED");
            sessionRepository.save(session);
            throw new IllegalStateException("Payment session has expired. Please initiate payment again from GST portal.");
        }

        return SessionResponse.builder()
                .sessionId(session.getSessionId())
                .cpin(session.getCpin())
                .gstin(session.getGstin())
                .amount(session.getAmount())
                .taxpayerName(session.getTaxpayerName())
                .paymentPurpose(session.getPaymentPurpose())
                .status(session.getStatus())
                .expiresAt(session.getExpiresAt())
                .redirectUrl("/#/demo-bank?sessionId=" + sessionId)
                .build();
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        private String username;
        private String password;
        private String sessionId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginResponse {
        private boolean success;
        private String token;
        private String username;
        private String displayName;
        private String sessionId;
        private String message;
    }

    public LoginResponse authenticate(LoginRequest request) {
        if (request.getUsername() == null || request.getUsername().isBlank()) {
            throw new IllegalArgumentException("Demo User ID is required");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new IllegalArgumentException("Demo password is required");
        }

        DemoBankUser user = userRepository.findByUsername(request.getUsername().trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid demo user ID or password. Please use configured training credentials."));

        if (!user.isActive()) {
            throw new IllegalStateException("Demo user account is disabled.");
        }

        String inputHash = hashPassword(request.getPassword().trim());
        if (!inputHash.equalsIgnoreCase(user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid demo user ID or password. Please use configured training credentials.");
        }

        // Update session if sessionId provided
        if (request.getSessionId() != null && !request.getSessionId().isBlank()) {
            sessionRepository.findBySessionId(request.getSessionId()).ifPresent(session -> {
                session.setStatus("AUTHENTICATED");
                session.setAuthenticatedUser(user.getUsername());
                sessionRepository.save(session);
            });
        }

        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        String token = UUID.randomUUID().toString();
        return LoginResponse.builder()
                .success(true)
                .token(token)
                .username(user.getUsername())
                .displayName(user.getDisplayName())
                .sessionId(request.getSessionId())
                .message("Demo authentication successful")
                .build();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DashboardResponse {
        private String username;
        private String displayName;
        private DemoBankAccount primaryAccount;
        private Map<String, Object> accountSummaryCards;
        private SessionResponse activePaymentSession;
        private List<DemoBankBeneficiary> beneficiaries;
        private List<DemoBankTransaction> recentTransactions;
    }

    public DashboardResponse getDashboard(String sessionId) {
        String username = System.getenv("DEMO_BANK_USERNAME");
        if (username == null || username.isBlank()) username = "demouser";

        DemoBankAccount account = accountRepository.findFirstByUsernameAndActiveTrue(username)
                .orElseGet(() -> accountRepository.findByAccountNumber("STB-00829")
                        .orElse(DemoBankAccount.builder()
                                .accountNumber("STB-00829")
                                .accountEnding("0829")
                                .accountDescription("STEPWAY TRAININGS • DEMO ACCOUNT")
                                .productType("CA — DEMO CURRENT")
                                .balance(1000000.00)
                                .currency("INR")
                                .active(true)
                                .build()));

        SessionResponse activeSession = null;
        if (sessionId != null && !sessionId.isBlank()) {
            try {
                activeSession = getSession(sessionId);
            } catch (Exception e) {
                log.warn("Could not load session for dashboard: {}", e.getMessage());
            }
        }

        List<DemoBankBeneficiary> beneficiaries = beneficiaryRepository.findByStatusOrderByDisplayOrderAsc("Active");
        List<DemoBankTransaction> recent = transactionRepository.findTop10ByAccountNumberOrderByTransactionDateDesc(account.getAccountNumber());
        if (recent.isEmpty()) {
            recent = transactionRepository.findByUsernameOrderByTransactionDateDesc(username);
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("currentSavings", Map.of("title", "Current & Savings", "subtitle", "1 sample account", "balance", account.getBalance()));
        summary.put("termDeposits", Map.of("title", "Term Deposits", "subtitle", "No sample deposits", "balance", "—"));
        summary.put("retailLoans", Map.of("title", "Retail Loans", "subtitle", "No sample loans", "balance", "—"));
        summary.put("recurringDeposits", Map.of("title", "Recurring Deposits", "subtitle", "No sample RD accounts", "balance", "—"));
        summary.put("corporateLoans", Map.of("title", "Corporate Loans", "subtitle", "No sample loans", "balance", "—"));

        return DashboardResponse.builder()
                .username(username)
                .displayName("Demo User")
                .primaryAccount(account)
                .accountSummaryCards(summary)
                .activePaymentSession(activeSession)
                .beneficiaries(beneficiaries)
                .recentTransactions(recent)
                .build();
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuthorizeTransferRequest {
        private String sessionId;
        private String accountId;
        private String beneficiaryNickname;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuthorizeTransferResponse {
        private boolean success;
        private String status;
        private String cpin;
        private String cin;
        private String brn;
        private Double amount;
        private String bankName;
        private String paymentMethod;
        private LocalDateTime paymentDate;
        private String filingStatus;
        private String arn;
        private String message;
        private String callbackUrl;
    }

    public AuthorizeTransferResponse authorizeTransfer(AuthorizeTransferRequest request) {
        if (request.getSessionId() == null || request.getSessionId().isBlank()) {
            throw new IllegalArgumentException("Session ID is required for transfer authorization");
        }

        DemoBankPaymentSession session = sessionRepository.findBySessionId(request.getSessionId())
                .orElseThrow(() -> new IllegalArgumentException("Payment session not found"));

        if ("COMPLETED".equalsIgnoreCase(session.getStatus())) {
            // Already completed - idempotent return
            Challan challan = challanRepository.findByCpin(session.getCpin()).orElse(null);
            DemoFilingRecord filing = filingRecordRepository.findByCpin(session.getCpin()).orElse(null);

            return AuthorizeTransferResponse.builder()
                    .success(true)
                    .status("SUCCESS")
                    .cpin(session.getCpin())
                    .cin(challan != null ? challan.getCin() : "STEPWAY" + session.getCpin())
                    .brn(session.getTransactionReference() != null ? session.getTransactionReference() : "BRN" + session.getCpin())
                    .amount(session.getAmount())
                    .bankName("Stepway Trainings Bank")
                    .paymentMethod("Net Banking")
                    .paymentDate(challan != null ? challan.getPaymentDate() : LocalDateTime.now())
                    .filingStatus(filing != null ? filing.getFilingStatus() : "Filed Successfully")
                    .arn(filing != null ? filing.getArn() : "ARN" + session.getCpin())
                    .message("Payment already authorized successfully")
                    .callbackUrl("/#/demo-bank/callback?sessionId=" + session.getSessionId())
                    .build();
        }

        Challan challan = challanRepository.findByCpin(session.getCpin())
                .orElseThrow(() -> new IllegalArgumentException("Challan not found: " + session.getCpin()));

        LocalDateTime now = LocalDateTime.now();

        // 1. Deduct simulated balance from DemoBankAccount
        final double[] updatedBalanceHolder = new double[]{1000000.00};
        String username = session.getAuthenticatedUser() != null ? session.getAuthenticatedUser() : "demouser";
        accountRepository.findFirstByUsernameAndActiveTrue(username).ifPresent(acc -> {
            if (acc.getBalance() != null) {
                double newBal = Math.max(0.0, Math.round((acc.getBalance() - session.getAmount()) * 100.0) / 100.0);
                acc.setBalance(newBal);
                accountRepository.save(acc);
                updatedBalanceHolder[0] = newBal;
            }
        });

        // 2. Authoritative payment verification & CIN generation
        String cin = "STEPWAY" + challan.getCpin();
        String brn = "BRN" + (10000000 + random.nextInt(90000000));

        challan.setStatus("PAID");
        challan.setPaymentDate(now);
        challan.setCin(cin);
        challan.setBrn(brn);
        challan.setBankName("Stepway Trainings Bank");
        challan.setPaymentMode("NET_BANKING");
        challanRepository.save(challan);

        // 2b. Record simulated debit transaction in statement
        transactionRepository.save(DemoBankTransaction.builder()
                .accountNumber("STB-00829")
                .username(username)
                .transactionDate(now)
                .valueDate(now)
                .narration("GST Challan Tax Payment - CPIN " + challan.getCpin())
                .referenceNumber(brn)
                .type("DEBIT")
                .amount(challan.getTotalAmount())
                .runningBalance(updatedBalanceHolder[0])
                .category("GST_PAYMENT")
                .status("SUCCESS")
                .remarks("GSTR-3B Tax Settlement via Stepway Trainings Net Banking")
                .build());

        // 3. Credit Electronic Cash Ledger
        paymentService.creditCashLedger(challan);

        // 4. Update session
        session.setStatus("COMPLETED");
        session.setCompletedAt(now);
        session.setTransactionReference(brn);
        sessionRepository.save(session);

        // 5. Create DemoFilingRecord with status "Filed Successfully"
        String arn = "AA" + (challan.getGstin() != null ? challan.getGstin().substring(0, 2) : "37") + "1026" + (1000000 + random.nextInt(9000000)) + "1";
        DemoFilingRecord filingRecord = DemoFilingRecord.builder()
                .cpin(challan.getCpin())
                .paymentReference(brn)
                .gstin(challan.getGstin())
                .returnPeriod("October 2026")
                .filingStatus("Filed Successfully")
                .filingTimestamp(now)
                .arn(arn)
                .details("GSTR-3B tax payment & filing successfully processed via Stepway Trainings Bank")
                .build();
        filingRecordRepository.save(filingRecord);

        // 6. Audit log
        paymentAuditLogRepository.save(PaymentAuditLog.builder()
                .transactionId("TXN-" + session.getSessionId())
                .cpin(challan.getCpin())
                .gstin(challan.getGstin())
                .action("STEPWAY_TRANSFER_AUTHORIZED")
                .details("Simulated transfer authorized. CIN: " + cin + ", BRN: " + brn + ", ARN: " + arn)
                .timestamp(now)
                .build());

        return AuthorizeTransferResponse.builder()
                .success(true)
                .status("SUCCESS")
                .cpin(challan.getCpin())
                .cin(cin)
                .brn(brn)
                .amount(challan.getTotalAmount())
                .bankName("Stepway Trainings Bank")
                .paymentMethod("Net Banking")
                .paymentDate(now)
                .filingStatus("Filed Successfully")
                .arn(arn)
                .message("Simulated transfer authorized and filing marked as Filed Successfully")
                .callbackUrl("/#/demo-bank/callback?sessionId=" + session.getSessionId())
                .build();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerifySessionResponse {
        private boolean verified;
        private String paymentStatus;
        private String filingStatus;
        private String cpin;
        private String cin;
        private String brn;
        private Double amount;
        private String bankName;
        private String paymentMethod;
        private LocalDateTime paymentDate;
        private String arn;
        private String gstin;
        private String message;
    }

    public VerifySessionResponse verifySession(String sessionId) {
        DemoBankPaymentSession session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));

        Challan challan = challanRepository.findByCpin(session.getCpin()).orElse(null);
        DemoFilingRecord filing = filingRecordRepository.findByCpin(session.getCpin()).orElse(null);

        boolean isPaid = challan != null && "PAID".equalsIgnoreCase(challan.getStatus());
        String filingStatus = (filing != null && filing.getFilingStatus() != null) ? filing.getFilingStatus() : "Pending";

        return VerifySessionResponse.builder()
                .verified(isPaid)
                .paymentStatus(isPaid ? "Successful" : "Pending")
                .filingStatus(isPaid ? filingStatus : "Pending")
                .cpin(session.getCpin())
                .cin(challan != null ? challan.getCin() : null)
                .brn(challan != null ? challan.getBrn() : session.getTransactionReference())
                .amount(session.getAmount())
                .bankName("Stepway Trainings Bank")
                .paymentMethod("Net Banking")
                .paymentDate(challan != null ? challan.getPaymentDate() : null)
                .arn(filing != null ? filing.getArn() : null)
                .gstin(session.getGstin())
                .message(isPaid ? "Payment and filing verified authoritatively from database" : "Payment not yet completed")
                .build();
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AccountStatementResponse {
        private DemoBankAccount account;
        private String accountNumber;
        private String accountName;
        private String branch;
        private String ifsc;
        private String currency;
        private Double openingBalance;
        private Double closingBalance;
        private Double totalCredits;
        private Double totalDebits;
        private Integer transactionCount;
        private List<DemoBankTransaction> transactions;
    }

    public AccountStatementResponse getAccountStatement(String accountNumber, String fromDate, String toDate, String type) {
        String accNum = (accountNumber != null && !accountNumber.isBlank()) ? accountNumber.trim() : "STB-00829";
        DemoBankAccount account = accountRepository.findByAccountNumber(accNum)
                .orElseGet(() -> accountRepository.findFirstByUsernameAndActiveTrue("demouser")
                        .orElse(DemoBankAccount.builder()
                                .accountNumber("STB-00829")
                                .accountEnding("0829")
                                .accountDescription("STEPWAY TRAININGS • DEMO ACCOUNT")
                                .productType("CA — DEMO CURRENT")
                                .balance(1000000.00)
                                .currency("INR")
                                .active(true)
                                .build()));

        List<DemoBankTransaction> allTxns = transactionRepository.findByAccountNumberOrderByTransactionDateDesc(account.getAccountNumber());

        List<DemoBankTransaction> filtered = new ArrayList<>();
        double totalCredits = 0.0;
        double totalDebits = 0.0;

        for (DemoBankTransaction t : allTxns) {
            boolean matchesType = true;
            if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
                matchesType = type.equalsIgnoreCase(t.getType());
            }

            boolean matchesDate = true;
            if (fromDate != null && !fromDate.isBlank() && t.getTransactionDate() != null) {
                try {
                    LocalDateTime from = LocalDateTime.parse(fromDate + "T00:00:00");
                    if (t.getTransactionDate().isBefore(from)) matchesDate = false;
                } catch (Exception ignored) {}
            }
            if (toDate != null && !toDate.isBlank() && t.getTransactionDate() != null) {
                try {
                    LocalDateTime to = LocalDateTime.parse(toDate + "T23:59:59");
                    if (t.getTransactionDate().isAfter(to)) matchesDate = false;
                } catch (Exception ignored) {}
            }

            if (matchesType && matchesDate) {
                filtered.add(t);
            }

            if ("CREDIT".equalsIgnoreCase(t.getType())) {
                totalCredits += (t.getAmount() != null ? t.getAmount() : 0.0);
            } else if ("DEBIT".equalsIgnoreCase(t.getType())) {
                totalDebits += (t.getAmount() != null ? t.getAmount() : 0.0);
            }
        }

        totalCredits = Math.round(totalCredits * 100.0) / 100.0;
        totalDebits = Math.round(totalDebits * 100.0) / 100.0;

        double closing = account.getBalance() != null ? account.getBalance() : 1000000.00;
        double opening = Math.round((closing + totalDebits - totalCredits) * 100.0) / 100.0;
        if (opening <= 0) opening = 800000.00;

        return AccountStatementResponse.builder()
                .account(account)
                .accountNumber(account.getAccountNumber())
                .accountName(account.getAccountDescription())
                .branch("Cyber City Corporate Branch, Hyderabad")
                .ifsc("STBW0000829")
                .currency("INR")
                .openingBalance(opening)
                .closingBalance(closing)
                .totalCredits(totalCredits)
                .totalDebits(totalDebits)
                .transactionCount(filtered.size())
                .transactions(filtered)
                .build();
    }
}

