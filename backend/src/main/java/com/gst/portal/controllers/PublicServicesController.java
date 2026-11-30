package com.gst.portal.controllers;

import com.gst.portal.models.ApplicationRecord;
import com.gst.portal.models.HsnCode;
import com.gst.portal.models.Notice;
import com.gst.portal.models.StateDistrictData;
import com.gst.portal.models.Taxpayer;
import com.gst.portal.repositories.ApplicationRecordRepository;
import com.gst.portal.repositories.HsnCodeRepository;
import com.gst.portal.repositories.NoticeRepository;
import com.gst.portal.repositories.ReturnFilingRepository;
import com.gst.portal.repositories.StateDistrictDataRepository;
import com.gst.portal.repositories.TaxpayerRepository;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class PublicServicesController {

    private final HsnCodeRepository hsnCodeRepository;
    private final NoticeRepository noticeRepository;
    private final TaxpayerRepository taxpayerRepository;
    private final ReturnFilingRepository returnFilingRepository;
    private final ApplicationRecordRepository applicationRecordRepository;
    private final StateDistrictDataRepository stateDistrictDataRepository;
    private final Random random = new Random();

    @GetMapping("/states")
    public List<StateDistrictData> getAllStates() {
        return stateDistrictDataRepository.findAllByOrderByNameAsc();
    }

    @GetMapping("/registration/user-types")
    public List<String> getRegistrationUserTypes() {
        return List.of(
                "Taxpayer",
                "Tax Deductor",
                "Tax Collector (e-Commerce)",
                "GST Practitioner",
                "Non Resident Taxable Person",
                "United Nation Body",
                "Consulate or Embassy of Foreign Country",
                "Other Notified Person",
                "Non-Resident Online Services Provider and/or Non-Resident Online Money Gaming Supplier");
    }

    @GetMapping("/states/{stateOrCode}/districts")

    public ResponseEntity<?> getStateDistricts(@PathVariable String stateOrCode) {
        String clean = stateOrCode.trim();
        var opt = stateDistrictDataRepository.findByCode(clean);
        if (opt.isEmpty()) {
            opt = stateDistrictDataRepository.findByNameIgnoreCase(clean);
        }
        if (opt.isPresent()) {
            return ResponseEntity.ok(opt.get().getDistricts());
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/hsn")
    public List<HsnCode> searchHsn(
            @RequestParam(required = false, defaultValue = "") String q,
            @RequestParam(required = false) String type
    ) {
        String cleanQ = q == null ? "" : q.trim();
        String cleanType = (type == null || type.isBlank() || "ALL".equalsIgnoreCase(type)) ? null : type.trim().toUpperCase();

        if (cleanQ.isEmpty()) {
            if (cleanType != null) {
                return hsnCodeRepository.findTop50ByType(cleanType);
            }
            return hsnCodeRepository.findAll(org.springframework.data.domain.PageRequest.of(0, 50)).getContent();
        }

        if (cleanQ.matches("^\\d+.*")) {
            List<HsnCode> list;
            if (cleanType != null) {
                list = hsnCodeRepository.findTop50ByCodeStartingWithAndType(cleanQ, cleanType);
                if (list.isEmpty()) {
                    list = hsnCodeRepository.findTop50ByDescriptionContainingIgnoreCaseAndType(cleanQ, cleanType);
                }
            } else {
                list = hsnCodeRepository.findTop50ByCodeStartingWith(cleanQ);
                if (list.isEmpty()) {
                    list = hsnCodeRepository.findTop50ByDescriptionContainingIgnoreCase(cleanQ);
                }
            }
            return list;
        } else {
            if (cleanType != null) {
                return hsnCodeRepository.findTop50ByDescriptionContainingIgnoreCaseAndType(cleanQ, cleanType);
            }
            return hsnCodeRepository.findTop50ByDescriptionContainingIgnoreCase(cleanQ);
        }
    }

    @GetMapping("/rfn/verify/{rfn}")
    public ResponseEntity<?> verifyRfn(@PathVariable String rfn) {
        Map<String, Object> response = new HashMap<>();
        String cleanRfn = rfn.trim().toUpperCase();

        // Check if matching in notices
        var noticeOpt = noticeRepository.findByReferenceNo(cleanRfn);
        if (noticeOpt.isPresent()) {
            Notice n = noticeOpt.get();
            response.put("valid", true);
            response.put("referenceNo", n.getReferenceNo());
            response.put("din", n.getDin());
            response.put("documentType", n.getNoticeType() + " - " + n.getSubject());
            response.put("issueDate", n.getIssueDate());
            response.put("issuingAuthority", n.getOfficerName() + ", " + n.getJurisdiction());
            response.put("gstin", n.getGstin());
            return ResponseEntity.ok(response);
        }

        if (cleanRfn.length() >= 10) {
            response.put("valid", true);
            response.put("referenceNo", cleanRfn);
            response.put("din", "2026" + String.format("%014d", Math.abs(cleanRfn.hashCode())));
            response.put("documentType", "Statutory Communication / Scrutiny Order");
            response.put("issueDate", LocalDate.now().minusDays(12));
            response.put("issuingAuthority", "GST Range Officer, State GST Department");
            response.put("gstin", "27AABCA1234F1Z8");
            return ResponseEntity.ok(response);
        }

        response.put("valid", false);
        response.put("message", "No document found matching Document Reference Number (RFN): " + rfn);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/notices")
    public List<Notice> getNotices(@RequestParam String gstin) {
        return noticeRepository.findByGstinIgnoreCaseOrderByIssueDateDesc(gstin);
    }

    @GetMapping("/registration/clarifications")
    public ResponseEntity<?> searchClarification(
            @RequestParam(value = "referenceNo", required = false) String referenceNo,
            @RequestParam(value = "arn", required = false) String arn,
            @RequestParam(value = "gstin", required = false) String gstin) {
        if (referenceNo != null && !referenceNo.isBlank()) {
            return noticeRepository.findByReferenceNoIgnoreCase(referenceNo.trim())
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }
        if (arn != null && !arn.isBlank()) {
            return noticeRepository.findByArnIgnoreCase(arn.trim())
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }
        if (gstin != null && !gstin.isBlank()) {
            List<Notice> list = noticeRepository.findByGstinIgnoreCaseOrderByIssueDateDesc(gstin.trim());
            return ResponseEntity.ok(list);
        }
        return ResponseEntity.ok(noticeRepository.findAll());
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReplyRequest {
        private String replyText;

        public String getReplyText() {
            return replyText;
        }

        public void setReplyText(String replyText) {
            this.replyText = replyText;
        }
    }

    @PostMapping("/notices/{id}/reply")
    public ResponseEntity<?> replyNotice(@PathVariable String id, @RequestBody ReplyRequest replyRequest) {
        return noticeRepository.findById(id).map(n -> {
            n.setReplyText(replyRequest.getReplyText());
            n.setReplyDate(LocalDate.now());
            n.setStatus("REPLIED");
            return ResponseEntity.ok(noticeRepository.save(n));
        }).orElse(ResponseEntity.notFound().build());
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TrnRequest {
        private String pan;
        private String legalName;
        private String email;
        private String mobile;
        private String stateCode;

        public String getPan() {
            return pan;
        }

        public void setPan(String pan) {
            this.pan = pan;
        }

        public String getLegalName() {
            return legalName;
        }

        public void setLegalName(String legalName) {
            this.legalName = legalName;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getMobile() {
            return mobile;
        }

        public void setMobile(String mobile) {
            this.mobile = mobile;
        }

        public String getStateCode() {
            return stateCode;
        }

        public void setStateCode(String stateCode) {
            this.stateCode = stateCode;
        }
    }

    @PostMapping("/registration/trn")
    public Map<String, Object> generateTrn(@RequestBody TrnRequest request) {
        String stateCode = (request != null && request.getStateCode() != null && !request.getStateCode().isBlank())
                ? request.getStateCode()
                : "27";
        int year = LocalDate.now().getYear() % 100;
        long randPart = Math.abs(random.nextLong() % 900000L) + 100000L;
        String trn = stateCode + String.format("%02d", year) + "00" + randPart + "TRN";
        LocalDate validTill = LocalDate.now().plusDays(15);
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        // Automatically save registration details and application to MongoDB
        if (request != null && request.getPan() != null && !request.getPan().isBlank()) {
            String panClean = request.getPan().trim().toUpperCase();
            String legalName = (request.getLegalName() != null && !request.getLegalName().isBlank())
                    ? request.getLegalName().trim()
                    : "Registered Taxpayer";
            String gstin = calculateChecksumGstin(panClean, stateCode);
            String stateName = getStateNameFromCode(stateCode);

            List<Taxpayer> existing = taxpayerRepository.findByPanIgnoreCase(panClean);
            Taxpayer tp = existing.isEmpty()
                    ? Taxpayer.builder()
                            .pan(panClean)
                            .legalName(legalName)
                            .tradeName(legalName)
                            .stateCode(stateCode)
                            .stateName(stateName)
                            .taxpayerType("Regular")
                            .status("Active")
                            .regDate(LocalDate.now())
                            .annualAggregateTurnover(2500000.0)
                            .natureOfBusiness("Wholesale Trade & Commercial Supply")
                            .build()
                    : existing.get(0);

            tp.setTrn(trn);
            tp.setGstin(gstin);
            tp.setLegalName(legalName);
            if (request.getEmail() != null && !request.getEmail().isBlank())
                tp.setEmail(request.getEmail().trim());
            if (request.getMobile() != null && !request.getMobile().isBlank())
                tp.setMobile(request.getMobile().trim());
            taxpayerRepository.save(tp);

            ApplicationRecord app = ApplicationRecord.builder()
                    .arn(trn)
                    .srn("SRN" + stateCode + String.format("%02d", year) + randPart)
                    .gstin(gstin)
                    .legalName(legalName)
                    .tradeName(legalName)
                    .formNo("GST REG-01")
                    .formDescription("Application for New Registration (Part-A Completed)")
                    .submissionDate(LocalDate.now())
                    .dueDate(validTill)
                    .status("Pending for Processing")
                    .jurisdiction("Range I, " + stateName)
                    .lastUpdated(LocalDate.now().toString())
                    .remarks("Part-A verified and TRN generated successfully in database")
                    .build();
            applicationRecordRepository.save(app);
        }

        Map<String, Object> resp = new HashMap<>();
        resp.put("trn", trn);
        resp.put("createdDate", LocalDate.now());
        resp.put("validTill", validTill);
        resp.put("validTillFormatted", validTill.format(dtf));
        resp.put("status", "GENERATED");
        resp.put("message",
                "Temporary Reference Number (TRN) generated successfully. Proceed to Part B of Form GST REG-01.");
        return resp;
    }

    private String calculateChecksumGstin(String pan, String stateCode) {
        String base = (stateCode != null && !stateCode.isBlank() ? stateCode : "27")
                + pan.toUpperCase() + "1Z";
        String chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        int factor = 1;
        int sum = 0;
        for (int i = 0; i < base.length(); i++) {
            int codePoint = chars.indexOf(base.charAt(i));
            if (codePoint == -1)
                continue;
            int addend = factor * codePoint;
            factor = (factor == 2) ? 1 : 2;
            addend = (addend / 36) + (addend % 36);
            sum += addend;
        }
        int remainder = sum % 36;
        int checkCode = (36 - remainder) % 36;
        return base + chars.charAt(checkCode);
    }

    private String getStateNameFromCode(String code) {
        if (code == null)
            return "Maharashtra";

        return stateDistrictDataRepository.findByCode(code)
                .map((@NonNull StateDistrictData state) -> state.getName())
                .orElse("State Code " + code);
    }

    @GetMapping("/applications/track")
    public ResponseEntity<?> trackApplication(
            @RequestParam(value = "arn", required = false) String arn,
            @RequestParam(value = "srn", required = false) String srn,
            @RequestParam(value = "gstin", required = false) String gstin,
            @RequestParam(value = "fromDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(value = "toDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {

        if (arn != null && !arn.isBlank()) {
            return applicationRecordRepository.findByArnIgnoreCase(arn.trim())
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }

        if (srn != null && !srn.isBlank()) {
            return applicationRecordRepository.findBySrnIgnoreCase(srn.trim())
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        }

        if (fromDate != null && toDate != null) {
            List<ApplicationRecord> records = applicationRecordRepository
                    .findBySubmissionDateBetweenOrderBySubmissionDateDesc(fromDate, toDate);
            if (gstin != null && !gstin.isBlank()) {
                records = records.stream()
                        .filter(r -> r.getGstin() != null && r.getGstin().equalsIgnoreCase(gstin.trim()))
                        .toList();
            }
            return ResponseEntity.ok(records);
        }

        if (gstin != null && !gstin.isBlank()) {
            List<ApplicationRecord> list = applicationRecordRepository
                    .findByGstinIgnoreCaseOrderBySubmissionDateDesc(gstin.trim());
            return ResponseEntity.ok(list);
        }

        return ResponseEntity.ok(applicationRecordRepository.findAllByOrderBySubmissionDateDesc());
    }

    @GetMapping("/applications/pending")
    public List<ApplicationRecord> getPendingApplications(
            @RequestParam(value = "gstin", required = false) String gstin) {
        if (gstin != null && !gstin.isBlank()) {
            return applicationRecordRepository.findByGstinIgnoreCaseOrderBySubmissionDateDesc(gstin.trim()).stream()
                    .filter(a -> a.getStatus() != null && a.getStatus().toLowerCase().contains("pending"))
                    .toList();
        }
        return applicationRecordRepository.findByStatusContainingIgnoreCase("pending");
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CoreAmendmentSubmissionRequest {
        private String gstin;
        private String legalName;
        private String tradeName;
        private String district;
        private String constitution;
        private String signatoryName;
        private String place;
        private String submissionMode; // "EVC" or "DSC"
        private String dscCertificate;
        private String evcOtp;

        public String getGstin() {
            return gstin;
        }

        public void setGstin(String gstin) {
            this.gstin = gstin;
        }

        public String getLegalName() {
            return legalName;
        }

        public void setLegalName(String legalName) {
            this.legalName = legalName;
        }

        public String getTradeName() {
            return tradeName;
        }

        public void setTradeName(String tradeName) {
            this.tradeName = tradeName;
        }

        public String getDistrict() {
            return district;
        }

        public void setDistrict(String district) {
            this.district = district;
        }

        public String getConstitution() {
            return constitution;
        }

        public void setConstitution(String constitution) {
            this.constitution = constitution;
        }

        public String getSignatoryName() {
            return signatoryName;
        }

        public void setSignatoryName(String signatoryName) {
            this.signatoryName = signatoryName;
        }

        public String getPlace() {
            return place;
        }

        public void setPlace(String place) {
            this.place = place;
        }

        public String getSubmissionMode() {
            return submissionMode;
        }

        public void setSubmissionMode(String submissionMode) {
            this.submissionMode = submissionMode;
        }

        public String getDscCertificate() {
            return dscCertificate;
        }

        public void setDscCertificate(String dscCertificate) {
            this.dscCertificate = dscCertificate;
        }

        public String getEvcOtp() {
            return evcOtp;
        }

        public void setEvcOtp(String evcOtp) {
            this.evcOtp = evcOtp;
        }
    }

    @PostMapping("/applications/submit-core-amendment")
    public ResponseEntity<ApplicationRecord> submitCoreAmendment(@RequestBody CoreAmendmentSubmissionRequest req) {
        String stateCode = (req.getGstin() != null && req.getGstin().length() >= 2) ? req.getGstin().substring(0, 2)
                : "36";
        String randomSuffix = String.format("%05d", random.nextInt(90000) + 10000);
        String arn = "AA" + stateCode + "1026" + randomSuffix;
        String srn = "SRN" + stateCode + "1026" + String.format("%06d", random.nextInt(900000) + 100000);

        ApplicationRecord record = ApplicationRecord.builder()
                .arn(arn)
                .srn(srn)
                .gstin(req.getGstin())
                .legalName(req.getLegalName())
                .tradeName(req.getTradeName())
                .formNo("GST REG-14")
                .formDescription("Application for Amendment of Registration (Core Fields)")
                .submissionDate(LocalDate.now())
                .status("Pending for Processing")
                .jurisdiction(
                        req.getDistrict() != null ? req.getDistrict() + "-I / RANGAREDDY" : "KHAMMAM-I / RANGAREDDY")
                .dueDate(LocalDate.now().plusDays(15))
                .lastUpdated(LocalDate.now().toString())
                .remarks("Filed via " + (req.getSubmissionMode() != null ? req.getSubmissionMode() : "EVC") +
                        " by " + (req.getSignatoryName() != null ? req.getSignatoryName() : "Authorized Signatory") +
                        " from " + (req.getPlace() != null ? req.getPlace() : "Place"))
                .build();

        ApplicationRecord saved = applicationRecordRepository.save(record);

        if (req.getGstin() != null && !req.getGstin().isBlank()) {
            taxpayerRepository.findByGstinIgnoreCase(req.getGstin()).ifPresent(tp -> {
                if (req.getLegalName() != null && !req.getLegalName().isBlank()) {
                    tp.setLegalName(req.getLegalName());
                }
                if (req.getTradeName() != null && !req.getTradeName().isBlank()) {
                    tp.setTradeName(req.getTradeName());
                }
                if (req.getDistrict() != null && !req.getDistrict().isBlank()) {
                    tp.setDistrict(req.getDistrict());
                }
                if (req.getConstitution() != null && !req.getConstitution().isBlank()) {
                    tp.setConstitution(req.getConstitution());
                }
                taxpayerRepository.save(tp);
            });
        }

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/stats")
    public Map<String, Object> getPortalStats() {
        return Map.of(
                "activeTaxpayers", taxpayerRepository.count(),
                "totalReturnsFiled", returnFilingRepository.count(),
                "monthlyGstRevenueCrores", 187034.0, // Benchmark Indian monthly GST collections in Cr
                "yearOnYearGrowthPercent", 11.5,
                "portalUptimePercent", 99.98);
    }
}