package com.gst.portal.controllers;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.RequestEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Map;

@RestController
@RequestMapping("/api/student-access")
public class StudentAccessController {

    private static final Logger log = LoggerFactory.getLogger(StudentAccessController.class);

    @Value("${stepway.main-portal.api-url:http://localhost:8081/api}")
    private String mainPortalApiUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @GetMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyStudentAccess(
            @RequestParam String email,
            @RequestParam(required = false, defaultValue = "gst") String portal,
            HttpServletRequest request) {

        String clientIp = extractClientIp(request);
        log.info("Verifying student access for {} from client IP: {} via main portal", email, clientIp);

        try {
            URI verifyUri = UriComponentsBuilder
                    .fromUriString(mainPortalApiUrl + "/auth/verify-portal-access")
                    .queryParam("email", email)
                    .queryParam("portal", portal)
                    .queryParam("clientIp", clientIp)
                    .build()
                    .encode()
                    .toUri();

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    RequestEntity.get(verifyUri).build(),
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            return ResponseEntity.status(response.getStatusCode()).body(response.getBody());
        } catch (Exception e) {
            log.warn("Main portal access verification returned error: {}", e.getMessage());
            return ResponseEntity.status(403).body(Map.of(
                    "valid", false,
                    "reason", "VERIFICATION_FAILED",
                    "message", "Your Portal Access has been Stopped. Contact admin for further updates"
            ));
        }
    }

    private String extractClientIp(HttpServletRequest request) {
        if (request == null) return "127.0.0.1";
        String[] headers = { "X-Forwarded-For", "CF-Connecting-IP", "X-Real-IP" };
        for (String h : headers) {
            String val = request.getHeader(h);
            if (val != null && !val.isBlank() && !"unknown".equalsIgnoreCase(val.trim())) {
                String first = val.split(",")[0].trim();
                if (first.startsWith("[") && first.endsWith("]")) first = first.substring(1, first.length() - 1);
                if (first.startsWith("::ffff:")) first = first.substring(7);
                return first;
            }
        }
        String remote = request.getRemoteAddr();
        if (remote == null) return "127.0.0.1";
        if (remote.startsWith("[") && remote.endsWith("]")) remote = remote.substring(1, remote.length() - 1);
        if (remote.startsWith("::ffff:")) remote = remote.substring(7);
        if ("0:0:0:0:0:0:0:1".equals(remote) || "::1".equals(remote)) return "127.0.0.1";
        return remote;
    }
}
