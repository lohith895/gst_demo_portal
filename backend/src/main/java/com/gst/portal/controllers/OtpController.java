package com.gst.portal.controllers;

import com.gst.portal.models.SendOtpRequest;
import com.gst.portal.models.VerifyOtpRequest;
import com.gst.portal.services.OtpService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/otp")
public class OtpController {

    @Autowired
    private OtpService otpService;

    @PostMapping("/send-email")
    public ResponseEntity<?> sendEmailOtp(@RequestBody SendOtpRequest request) {
        if (request == null || request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            Map<String, Object> err = new HashMap<>();
            err.put("error", "Email address is required");
            return ResponseEntity.badRequest().body(err);
        }

        try {
            otpService.generateAndSendEmailOtp(request.getEmail(), request.getPurpose());
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "OTP sent successfully to your email address");
            response.put("validitySeconds", 600);
            response.put("email", request.getEmail());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Failed to generate and send OTP: {}", e.getMessage());
            Map<String, Object> err = new HashMap<>();
            err.put("error", "Failed to send OTP: " + e.getMessage());
            return ResponseEntity.internalServerError().body(err);
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyOtp(@RequestBody VerifyOtpRequest request) {
        if (request == null || request.getEmail() == null || request.getOtp() == null) {
            Map<String, Object> err = new HashMap<>();
            err.put("error", "Email and OTP are both required");
            return ResponseEntity.badRequest().body(err);
        }

        boolean isValid = otpService.verifyOtp(request.getEmail(), request.getOtp());
        Map<String, Object> response = new HashMap<>();
        if (isValid) {
            response.put("verified", true);
            response.put("message", "Email OTP verified successfully");
            return ResponseEntity.ok(response);
        } else {
            response.put("verified", false);
            response.put("error", "Invalid or expired OTP. Please check your Gmail app and enter the correct OTP.");
            return ResponseEntity.badRequest().body(response);
        }
    }
}
