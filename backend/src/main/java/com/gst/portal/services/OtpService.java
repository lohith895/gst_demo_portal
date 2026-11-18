package com.gst.portal.services;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@SuppressWarnings("null")
public class OtpService {

    private final JavaMailSender mailSender;

    private final String fromEmail;

    private static final long OTP_VALIDITY_SECONDS = 600; // 10 minutes
    private static final SecureRandom RANDOM = new SecureRandom();

    public OtpService(
            ObjectProvider<JavaMailSender> mailSenders,
            @Value("${spring.mail.username:no-reply@gst.gov.in}") String fromEmail) {
        this.mailSender = mailSenders.getIfAvailable();
        this.fromEmail = fromEmail;
    }

    public static class OtpEntry {
        private final String code;
        private final Instant expiresAt;

        public OtpEntry(String code, Instant expiresAt) {
            this.code = code;
            this.expiresAt = expiresAt;
        }

        public String getCode() {
            return code;
        }

        public boolean isExpired() {
            return Instant.now().isAfter(expiresAt);
        }
    }

    // In-memory thread-safe OTP store keyed by email (lowercase)
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    public String generateAndSendEmailOtp(String toEmail, String purpose) {
        if (toEmail == null || toEmail.trim().isEmpty()) {
            throw new IllegalArgumentException("Recipient email cannot be empty");
        }

        String cleanEmail = toEmail.trim().toLowerCase();
        // Generate 6-digit numeric OTP
        int num = 100000 + RANDOM.nextInt(900000);
        String otpCode = String.valueOf(num);

        otpStore.put(cleanEmail, new OtpEntry(otpCode, Instant.now().plusSeconds(OTP_VALIDITY_SECONDS)));
        log.info("Generated OTP for [{}] with purpose [{}]: {}", cleanEmail, purpose, otpCode);

        // Attempt sending via JavaMailSender (Gmail SMTP)
        if (mailSender != null) {
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
                String sender = (fromEmail != null && !fromEmail.isBlank()) ? fromEmail : "no-reply@gst.gov.in";
                helper.setFrom(sender, "Goods and Service Tax");
                helper.setTo(cleanEmail);
                helper.setSubject("GST Portal - One Time Password (OTP) for Registration");

                String htmlContent = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; padding: 24px; border-radius: 4px; background: #FFFFFF;\">"
                        + "<div style=\"background: #1B365D; padding: 16px 20px; border-radius: 3px; color: #FFFFFF;\">"
                        + "<div style=\"font-size: 17px; font-weight: bold; margin-bottom: 4px; letter-spacing: 0.3px;\">"
                        + "Goods and Service Tax"
                        + "</div>"
                        + "<div style=\"font-size: 12px; font-weight: normal; color: #E2E8F0; letter-spacing: 0.2px;\">"
                        + "(Subjected and Completely it is under <span style=\"font-weight: bold; color: #FFFFFF;\">EDUCATIONAL</span> purpose only)"
                        + "</div>"
                        + "</div>"
                        + "<div style=\"padding: 24px 8px 16px 8px;\">"
                        + "<p style=\"font-size: 14px; color: #262626; margin-bottom: 16px;\">Dear Taxpayer,</p>"
                        + "<p style=\"font-size: 14px; color: #262626; line-height: 1.6;\">Your One Time Password (OTP) for GST portal registration verification is:</p>"
                        + "<div style=\"background: #F1F5F9; border: 1px dashed #2C4E86; padding: 14px 20px; font-size: 26px; font-weight: bold; letter-spacing: 6px; color: #1E3A8A; text-align: center; margin: 20px 0; border-radius: 4px;\">"
                        + otpCode
                        + "</div>"
                        + "<p style=\"font-size: 13px; color: #555555; line-height: 1.5;\">This OTP is valid for <strong>10 minutes</strong>. Please do not share this OTP with anyone.</p>"
                        + "<p style=\"font-size: 12px; color: #718096; margin-top: 24px; border-top: 1px solid #E2E8F0; padding-top: 12px;\">"
                        + "<strong>Note:</strong> GSTN or its representatives will never call or ask you for your OTP, Password, or PIN. (Subjected and Completely it is under EDUCATIONAL purpose only)"
                        + "</p>"
                        + "</div>"
                        + "</div>";

                helper.setText(htmlContent, true);
                mailSender.send(message);
                log.info("Successfully delivered OTP email to Gmail: {}", cleanEmail);
            } catch (Exception ex) {
                log.warn("Could not dispatch email via SMTP (error: {}). The OTP [{}] is still valid for verification.", ex.getMessage(), otpCode);
            }
        } else {
            log.warn("JavaMailSender is not initialized. Active OTP for [{}]: {}", cleanEmail, otpCode);
        }

        return otpCode;
    }

    public boolean verifyOtp(String email, String enteredOtp) {
        if (email == null || enteredOtp == null) {
            return false;
        }

        String cleanEmail = email.trim().toLowerCase();
        String cleanOtp = enteredOtp.trim();

        OtpEntry entry = otpStore.get(cleanEmail);
        if (entry == null) {
            log.warn("No OTP found for [{}]", cleanEmail);
            return false;
        }

        if (entry.isExpired()) {
            otpStore.remove(cleanEmail);
            log.warn("OTP for [{}] has expired", cleanEmail);
            return false;
        }

        if (entry.getCode().equals(cleanOtp)) {
            otpStore.remove(cleanEmail); // Single use
            log.info("OTP verified successfully for [{}]", cleanEmail);
            return true;
        }

        log.warn("Incorrect OTP entered for [{}]: entered [{}], expected [{}]", cleanEmail, cleanOtp, entry.getCode());
        return false;
    }

    public String getStoredOtpForTesting(String email) {
        if (email == null) return null;
        OtpEntry entry = otpStore.get(email.trim().toLowerCase());
        return (entry != null && !entry.isExpired()) ? entry.getCode() : null;
    }
}

