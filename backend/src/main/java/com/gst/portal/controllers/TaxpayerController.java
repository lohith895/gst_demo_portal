package com.gst.portal.controllers;

import com.gst.portal.models.ApplicationRecord;
import com.gst.portal.models.Ledger;
import com.gst.portal.models.Taxpayer;
import com.gst.portal.repositories.ApplicationRecordRepository;
import com.gst.portal.repositories.LedgerRepository;
import com.gst.portal.repositories.TaxpayerRepository;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/taxpayers")
@RequiredArgsConstructor
public class TaxpayerController {

    private final TaxpayerRepository taxpayerRepository;
    private final ApplicationRecordRepository applicationRecordRepository;
    private final LedgerRepository ledgerRepository;

    @GetMapping
    public List<Taxpayer> getAllTaxpayers() {
        return taxpayerRepository.findAll();
    }

    @GetMapping("/{gstin}")
    public ResponseEntity<Taxpayer> getTaxpayerByGstin(@PathVariable String gstin) {
        String clean = gstin != null ? gstin.trim().toUpperCase() : "";
        Optional<Taxpayer> existing = taxpayerRepository.findByGstinIgnoreCase(clean);
        if (existing.isEmpty() && clean.contains("TRN")) {
            existing = taxpayerRepository.findByTrnIgnoreCase(clean);
        }
        if (existing.isPresent()) {
            Taxpayer tp = existing.get();
            ensureProfileDetails(tp);
            return ResponseEntity.ok(tp);
        }

        if (clean.matches("^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9A-Z]{3}$")) {
            String stateCode = clean.substring(0, 2);
            String pan = clean.substring(2, 12);
            Taxpayer autoGen = Taxpayer.builder()
                    .gstin(clean)
                    .pan(pan)
                    .legalName("ENTERPRISE TAXPAYER " + pan)
                    .tradeName("M/S " + pan + " TRADERS")
                    .constitution("Private Limited Company")
                    .regDate(LocalDate.of(2021, 6, 15))
                    .status("Active")
                    .taxpayerType("Regular")
                    .stateCode(stateCode)
                    .stateName(getStateName(stateCode))
                    .centerJurisdiction("Range " + stateCode + ", Division I")
                    .stateJurisdiction("State Tax Ward " + stateCode)
                    .address("Commercial Hub, State Code " + stateCode)
                    .pincode("400001")
                    .annualAggregateTurnover(5000000.0)
                    .natureOfBusiness("General Trading and Services")
                    .build();
            ensureProfileDetails(autoGen);
            taxpayerRepository.save(autoGen);
            return ResponseEntity.ok(autoGen);
        }

        return ResponseEntity.notFound().build();
    }

    @GetMapping("/trn/{trn}")
    public ResponseEntity<Taxpayer> getTaxpayerByTrn(@PathVariable String trn) {
        String cleanTrn = trn != null ? trn.trim().toUpperCase() : "";
        Optional<Taxpayer> existing = taxpayerRepository.findByTrnIgnoreCase(cleanTrn);
        if (existing.isPresent()) {
            Taxpayer tp = existing.get();
            ensureProfileDetails(tp);
            return ResponseEntity.ok(tp);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/arn/{arn}")
    public ResponseEntity<Taxpayer> getTaxpayerByArn(@PathVariable String arn) {
        String cleanArn = arn != null ? arn.trim().toUpperCase() : "";
        for (Taxpayer tp : taxpayerRepository.findAll()) {
            if (cleanArn.equalsIgnoreCase(tp.getArn())) {
                ensureProfileDetails(tp);
                return ResponseEntity.ok(tp);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/{gstin}/profile")
    public ResponseEntity<Taxpayer> getTaxpayerProfile(@PathVariable String gstin) {
        return getTaxpayerByGstin(gstin);
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchTaxpayer(@RequestParam("q") String query) {
        String cleanQuery = query != null ? query.trim().toUpperCase() : "";
        if (cleanQuery.isBlank()) {
            return ResponseEntity.badRequest().body("Query parameter 'q' cannot be empty");
        }

        // Try exact GSTIN match first
        Optional<Taxpayer> byGstin = taxpayerRepository.findByGstinIgnoreCase(cleanQuery);
        if (byGstin.isPresent()) {
            return ResponseEntity.ok(List.of(byGstin.get()));
        }

        // Try TRN match
        Optional<Taxpayer> byTrn = taxpayerRepository.findByTrnIgnoreCase(cleanQuery);
        if (byTrn.isPresent()) {
            return ResponseEntity.ok(List.of(byTrn.get()));
        }

        // Try ARN match
        for (Taxpayer tp : taxpayerRepository.findAll()) {
            if (cleanQuery.equalsIgnoreCase(tp.getArn())) {
                return ResponseEntity.ok(List.of(tp));
            }
        }

        // Try PAN match (10 chars)
        List<Taxpayer> byPan = taxpayerRepository.findByPanIgnoreCase(cleanQuery);
        if (!byPan.isEmpty()) {
            return ResponseEntity.ok(byPan);
        }

        if (cleanQuery.matches("^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9A-Z]{3}$")) {
            String stateCode = cleanQuery.substring(0, 2);
            String pan = cleanQuery.substring(2, 12);
            Taxpayer autoGen = Taxpayer.builder()
                    .gstin(cleanQuery)
                    .pan(pan)
                    .legalName("ENTERPRISE TAXPAYER " + pan)
                    .tradeName("M/S " + pan + " TRADERS")
                    .constitution("Private Limited Company")
                    .regDate(LocalDate.of(2021, 6, 15))
                    .status("Active")
                    .taxpayerType("Regular")
                    .stateCode(stateCode)
                    .stateName(getStateName(stateCode))
                    .centerJurisdiction("Range " + stateCode + ", Division I")
                    .stateJurisdiction("State Tax Ward " + stateCode)
                    .address("Commercial Hub, State Code " + stateCode)
                    .pincode("400001")
                    .annualAggregateTurnover(5000000.0)
                    .natureOfBusiness("General Trading and Services")
                    .build();
            taxpayerRepository.save(autoGen);
            return ResponseEntity.ok(List.of(autoGen));
        }

        return ResponseEntity.ok(List.of());
    }

    @PostMapping
    public Taxpayer registerTaxpayer(@RequestBody Taxpayer incoming) {
        Taxpayer target;
        Optional<Taxpayer> existing = Optional.empty();

        if (incoming.getGstin() != null && !incoming.getGstin().isBlank()) {
            existing = taxpayerRepository.findByGstinIgnoreCase(incoming.getGstin().trim());
        }
        if (existing.isEmpty() && incoming.getTrn() != null && !incoming.getTrn().isBlank()) {
            existing = taxpayerRepository.findByTrnIgnoreCase(incoming.getTrn().trim());
        }
        if (existing.isEmpty() && incoming.getPan() != null && !incoming.getPan().isBlank()) {
            List<Taxpayer> existingList = taxpayerRepository.findByPanIgnoreCase(incoming.getPan().trim());
            if (!existingList.isEmpty()) existing = Optional.of(existingList.get(0));
        }

        if (existing.isPresent()) {
            target = existing.get();
        } else {
            target = new Taxpayer();
            target.setStatus("Active");
            target.setRegDate(LocalDate.now());
            target.setTaxpayerType("Regular");
        }

        // Comprehensive field-by-field merge so subsequent tab saves never overwrite previous tabs with null
        mergeTaxpayerData(target, incoming);

        if (target.getStatus() == null) target.setStatus("Active");
        if (target.getRegDate() == null) target.setRegDate(LocalDate.now());
        if (target.getTaxpayerType() == null) target.setTaxpayerType("Regular");
        if (target.getStateName() == null && target.getStateCode() != null) {
            target.setStateName(getStateName(target.getStateCode()));
        }

        Taxpayer saved = taxpayerRepository.save(target);

        // 1. Maintain ApplicationRecord in MongoDB applications collection for tracking
        maintainApplicationRecord(saved);

        // 2. Maintain Ledger in MongoDB ledgers collection
        maintainLedgerRecord(saved);

        return saved;
    }

    private void mergeTaxpayerData(Taxpayer target, Taxpayer incoming) {
        if (incoming.getGstin() != null && !incoming.getGstin().isBlank()) target.setGstin(incoming.getGstin().trim().toUpperCase());
        if (incoming.getPan() != null && !incoming.getPan().isBlank()) target.setPan(incoming.getPan().trim().toUpperCase());
        if (incoming.getTrn() != null && !incoming.getTrn().isBlank()) target.setTrn(incoming.getTrn().trim().toUpperCase());
        if (incoming.getLegalName() != null && !incoming.getLegalName().isBlank()) target.setLegalName(incoming.getLegalName().trim());
        if (incoming.getTradeName() != null && !incoming.getTradeName().isBlank()) target.setTradeName(incoming.getTradeName().trim());
        if (incoming.getAdditionalTradeNames() != null) target.setAdditionalTradeNames(incoming.getAdditionalTradeNames());
        if (incoming.getConstitution() != null && !incoming.getConstitution().isBlank()) target.setConstitution(incoming.getConstitution());
        if (incoming.getRegDate() != null) target.setRegDate(incoming.getRegDate());
        if (incoming.getStatus() != null && !incoming.getStatus().isBlank()) target.setStatus(incoming.getStatus());
        if (incoming.getTaxpayerType() != null && !incoming.getTaxpayerType().isBlank()) target.setTaxpayerType(incoming.getTaxpayerType());
        if (incoming.getStateCode() != null && !incoming.getStateCode().isBlank()) target.setStateCode(incoming.getStateCode());
        if (incoming.getStateName() != null && !incoming.getStateName().isBlank()) target.setStateName(incoming.getStateName());
        if (incoming.getCenterJurisdiction() != null && !incoming.getCenterJurisdiction().isBlank()) target.setCenterJurisdiction(incoming.getCenterJurisdiction());
        if (incoming.getStateJurisdiction() != null && !incoming.getStateJurisdiction().isBlank()) target.setStateJurisdiction(incoming.getStateJurisdiction());
        if (incoming.getDistrict() != null && !incoming.getDistrict().isBlank()) target.setDistrict(incoming.getDistrict());
        if (incoming.getPanCreationDate() != null && !incoming.getPanCreationDate().isBlank()) target.setPanCreationDate(incoming.getPanCreationDate());
        if (incoming.getAddress() != null && !incoming.getAddress().isBlank()) target.setAddress(incoming.getAddress());
        if (incoming.getPincode() != null && !incoming.getPincode().isBlank()) target.setPincode(incoming.getPincode());
        if (incoming.getEmail() != null && !incoming.getEmail().isBlank()) target.setEmail(incoming.getEmail());
        if (incoming.getMobile() != null && !incoming.getMobile().isBlank()) target.setMobile(incoming.getMobile());
        if (incoming.getAnnualAggregateTurnover() != null) target.setAnnualAggregateTurnover(incoming.getAnnualAggregateTurnover());
        if (incoming.getNatureOfBusiness() != null && !incoming.getNatureOfBusiness().isBlank()) target.setNatureOfBusiness(incoming.getNatureOfBusiness());
        if (incoming.getCoreBusinessActivity() != null && !incoming.getCoreBusinessActivity().isBlank()) target.setCoreBusinessActivity(incoming.getCoreBusinessActivity());
        if (incoming.getBusinessActivities() != null && !incoming.getBusinessActivities().isEmpty()) target.setBusinessActivities(incoming.getBusinessActivities());
        if (incoming.getPlacesOfBusiness() != null && !incoming.getPlacesOfBusiness().isEmpty()) target.setPlacesOfBusiness(incoming.getPlacesOfBusiness());
        if (incoming.getGeocodedPlaces() != null && !incoming.getGeocodedPlaces().isEmpty()) target.setGeocodedPlaces(incoming.getGeocodedPlaces());
        if (incoming.getPromoters() != null && !incoming.getPromoters().isEmpty()) target.setPromoters(incoming.getPromoters());
        if (incoming.getAuthorizedSignatories() != null && !incoming.getAuthorizedSignatories().isEmpty()) target.setAuthorizedSignatories(incoming.getAuthorizedSignatories());
        if (incoming.getAuthorizedSignatoryDetails() != null && !incoming.getAuthorizedSignatoryDetails().isEmpty()) target.setAuthorizedSignatoryDetails(incoming.getAuthorizedSignatoryDetails());
        if (incoming.getGstPractitioner() != null) target.setGstPractitioner(incoming.getGstPractitioner());
        if (incoming.getOtherBusinessWithinState() != null) target.setOtherBusinessWithinState(incoming.getOtherBusinessWithinState());
        if (incoming.getOtherBusinessOutsideState() != null) target.setOtherBusinessOutsideState(incoming.getOtherBusinessOutsideState());
        if (incoming.getCasualTaxablePerson() != null) target.setCasualTaxablePerson(incoming.getCasualTaxablePerson());
        if (incoming.getOptionForComposition() != null) target.setOptionForComposition(incoming.getOptionForComposition());
        if (incoming.getEcommerceOperatorSec95() != null) target.setEcommerceOperatorSec95(incoming.getEcommerceOperatorSec95());
        if (incoming.getSezUnit() != null) target.setSezUnit(incoming.getSezUnit());
        if (incoming.getSezDeveloper() != null) target.setSezDeveloper(incoming.getSezDeveloper());
        if (incoming.getOptionRule14A() != null) target.setOptionRule14A(incoming.getOptionRule14A());
        if (incoming.getRule14ADeclared() != null) target.setRule14ADeclared(incoming.getRule14ADeclared());
        if (incoming.getOptionRule14B() != null) target.setOptionRule14B(incoming.getOptionRule14B());
        if (incoming.getRule14BDeclared() != null) target.setRule14BDeclared(incoming.getRule14BDeclared());
        if (incoming.getReasonToObtainRegistration() != null) target.setReasonToObtainRegistration(incoming.getReasonToObtainRegistration());
        if (incoming.getDateOfCommencement() != null) target.setDateOfCommencement(incoming.getDateOfCommencement());
        if (incoming.getDateLiabilityArises() != null) target.setDateLiabilityArises(incoming.getDateLiabilityArises());
        if (incoming.getExistingRegistrations() != null && !incoming.getExistingRegistrations().isEmpty()) target.setExistingRegistrations(incoming.getExistingRegistrations());
        if (incoming.getHasRepresentative() != null) target.setHasRepresentative(incoming.getHasRepresentative());
        if (incoming.getRepType() != null) target.setRepType(incoming.getRepType());
        if (incoming.getRepName() != null) target.setRepName(incoming.getRepName());
        if (incoming.getRepId() != null) target.setRepId(incoming.getRepId());
        if (incoming.getHaveAdditionalPlacesOfBusiness() != null) target.setHaveAdditionalPlacesOfBusiness(incoming.getHaveAdditionalPlacesOfBusiness());
        if (incoming.getAdditionalPlaces() != null && !incoming.getAdditionalPlaces().isEmpty()) target.setAdditionalPlaces(incoming.getAdditionalPlaces());
        if (incoming.getGoodsList() != null && !incoming.getGoodsList().isEmpty()) target.setGoodsList(incoming.getGoodsList());
        if (incoming.getServicesList() != null && !incoming.getServicesList().isEmpty()) target.setServicesList(incoming.getServicesList());
        if (incoming.getNumberOfBankAccounts() != null) target.setNumberOfBankAccounts(incoming.getNumberOfBankAccounts());
        if (incoming.getBankAccounts() != null && !incoming.getBankAccounts().isEmpty()) target.setBankAccounts(incoming.getBankAccounts());
        if (incoming.getNatureOfPossessionPrincipal() != null) target.setNatureOfPossessionPrincipal(incoming.getNatureOfPossessionPrincipal());
        if (incoming.getElectricityBoardName() != null) target.setElectricityBoardName(incoming.getElectricityBoardName());
        if (incoming.getElectricityConsumerNumber() != null) target.setElectricityConsumerNumber(incoming.getElectricityConsumerNumber());
        if (incoming.getStateExciseLicenseNo() != null) target.setStateExciseLicenseNo(incoming.getStateExciseLicenseNo());
        if (incoming.getExciseLicenseHolderName() != null) target.setExciseLicenseHolderName(incoming.getExciseLicenseHolderName());
        if (incoming.getOptAadhaarAuth() != null) target.setOptAadhaarAuth(incoming.getOptAadhaarAuth());
        if (incoming.getAadhaarAuthPersons() != null && !incoming.getAadhaarAuthPersons().isEmpty()) target.setAadhaarAuthPersons(incoming.getAadhaarAuthPersons());
        if (incoming.getVerificationDeclaration() != null) target.setVerificationDeclaration(incoming.getVerificationDeclaration());
        if (incoming.getVerificationSignatoryName() != null) target.setVerificationSignatoryName(incoming.getVerificationSignatoryName());
        if (incoming.getVerificationPlace() != null) target.setVerificationPlace(incoming.getVerificationPlace());
        if (incoming.getVerificationDesignation() != null) target.setVerificationDesignation(incoming.getVerificationDesignation());
        if (incoming.getVerificationDate() != null) target.setVerificationDate(incoming.getVerificationDate());
        if (incoming.getArn() != null && !incoming.getArn().isBlank()) target.setArn(incoming.getArn().trim().toUpperCase());
        if (incoming.getSubmissionMode() != null) target.setSubmissionMode(incoming.getSubmissionMode());
    }

    private void maintainApplicationRecord(Taxpayer tp) {
        String refNo = (tp.getArn() != null && !tp.getArn().isBlank()) ? tp.getArn() : tp.getTrn();
        if (refNo == null || refNo.isBlank()) return;

        Optional<ApplicationRecord> existingApp = applicationRecordRepository.findByArnIgnoreCase(refNo);
        if (existingApp.isEmpty() && tp.getTrn() != null) {
            existingApp = applicationRecordRepository.findByArnIgnoreCase(tp.getTrn());
        }

        ApplicationRecord app = existingApp.orElseGet(() -> ApplicationRecord.builder()
                .arn(refNo)
                .build());

        if (tp.getArn() != null && !tp.getArn().isBlank()) {
            app.setArn(tp.getArn());
            app.setFormDescription("Application for New Registration");
            app.setStatus("Pending for Processing");
            app.setRemarks("Application submitted successfully with " + (tp.getSubmissionMode() != null ? tp.getSubmissionMode() : "EVC"));
            app.setDueDate(LocalDate.now().plusDays(7));
        } else {
            app.setFormDescription("Application for New Registration (Part-A Completed)");
            app.setStatus("Pending for Processing");
            app.setRemarks("Part-A verified and TRN generated successfully");
            app.setDueDate(LocalDate.now().plusDays(15));
        }

        if (app.getSrn() == null) {
            app.setSrn(tp.getTrn() != null ? tp.getTrn().replace("TRN", "SRN") : "SRN" + System.currentTimeMillis());
        }
        app.setGstin(tp.getGstin());
        app.setLegalName(tp.getLegalName() != null ? tp.getLegalName() : tp.getTradeName());
        app.setTradeName(tp.getTradeName() != null ? tp.getTradeName() : tp.getLegalName());
        app.setFormNo("GST REG-01");
        if (app.getSubmissionDate() == null) {
            app.setSubmissionDate(LocalDate.now());
        }
        app.setJurisdiction(tp.getCenterJurisdiction() != null ? tp.getCenterJurisdiction() : ("Range I, " + (tp.getStateName() != null ? tp.getStateName() : "State Tax Ward")));
        app.setLastUpdated(LocalDate.now().toString());

        applicationRecordRepository.save(app);
    }

    private void maintainLedgerRecord(Taxpayer tp) {
        if (tp.getGstin() == null || tp.getGstin().isBlank()) return;
        String cleanGstin = tp.getGstin().trim().toUpperCase();
        if (ledgerRepository.findByGstinIgnoreCase(cleanGstin).isEmpty()) {
            Ledger newLedger = Ledger.builder()
                    .gstin(cleanGstin)
                    .cashLedger(new Ledger.CashLedger(
                            new Ledger.HeadBreakdown(),
                            new Ledger.HeadBreakdown(),
                            new Ledger.HeadBreakdown(),
                            new Ledger.HeadBreakdown()
                    ))
                    .creditLedger(new Ledger.CreditLedger(0.0, 0.0, 0.0, 0.0))
                    .liabilityRegister(new Ledger.LiabilityRegister(0.0, 0.0, 0.0, 0.0))
                    .updatedAt(LocalDateTime.now())
                    .build();
            ledgerRepository.save(newLedger);
        }
    }

    private String getStateName(String code) {
        return switch (code) {
            case "01" -> "Jammu and Kashmir";
            case "02" -> "Himachal Pradesh";
            case "03" -> "Punjab";
            case "06" -> "Haryana";
            case "07" -> "Delhi";
            case "08" -> "Rajasthan";
            case "09" -> "Uttar Pradesh";
            case "19" -> "West Bengal";
            case "24" -> "Gujarat";
            case "27" -> "Maharashtra";
            case "29" -> "Karnataka";
            case "32" -> "Kerala";
            case "33" -> "Tamil Nadu";
            case "36" -> "Telangana";
            case "37" -> "Andhra Pradesh";
            default -> "State (" + code + ")";
        };
    }

    private void ensureProfileDetails(Taxpayer tp) {
        boolean changed = false;
        if (tp.getPlacesOfBusiness() == null || tp.getPlacesOfBusiness().isEmpty()) {
            String fullAddr = tp.getAddress() != null ? tp.getAddress() : "Principal Place of Business";
            if (tp.getStateName() != null && !fullAddr.contains(tp.getStateName())) fullAddr += ", " + tp.getStateName();
            if (tp.getPincode() != null && !fullAddr.contains(tp.getPincode())) fullAddr += ", " + tp.getPincode();

            tp.setPlacesOfBusiness(List.of(
                    Taxpayer.PlaceOfBusiness.builder()
                            .type("Principal")
                            .natureOfBusiness(tp.getNatureOfBusiness() != null ? tp.getNatureOfBusiness() : "Works Contract, Supplier of Services, Recipient of Goods or Services")
                            .address(fullAddr)
                            .declaredAsSpecifiedPremises("-")
                            .build()
            ));
            changed = true;
        }
        if (tp.getCoreBusinessActivity() == null || tp.getCoreBusinessActivity().isBlank()) {
            tp.setCoreBusinessActivity("Service Provider and Others");
            changed = true;
        }
        if (tp.getBusinessActivities() == null || tp.getBusinessActivities().isEmpty()) {
            if (tp.getNatureOfBusiness() != null && !tp.getNatureOfBusiness().isBlank()) {
                java.util.List<String> items = java.util.Arrays.stream(tp.getNatureOfBusiness().split(","))
                        .map((@NonNull String activity) -> activity.trim())
                        .filter(s -> !s.isEmpty())
                        .toList();
                tp.setBusinessActivities(items.isEmpty() ? List.of("Works Contract", "Supplier of Services", "Recipient of Goods or Services") : items);
            } else {
                tp.setBusinessActivities(List.of("Works Contract", "Supplier of Services", "Recipient of Goods or Services"));
            }
            changed = true;
        }
        if (tp.getGeocodedPlaces() == null) {
            tp.setGeocodedPlaces(List.of());
            changed = true;
        }
        if (tp.getPromoters() == null || tp.getPromoters().isEmpty()) {
            String pName = tp.getLegalName() != null ? tp.getLegalName().split(" ")[0] + " Singhania" : "Director";
            String promAddr = tp.getAddress() != null ? tp.getAddress() : "Principal Place of Business";
            if (tp.getStateName() != null && !promAddr.contains(tp.getStateName())) promAddr += ", " + tp.getStateName();
            if (tp.getPincode() != null && !promAddr.contains(tp.getPincode())) promAddr += ", " + tp.getPincode();

            tp.setPromoters(List.of(
                    Taxpayer.PromoterPartner.builder()
                            .name(pName)
                            .designation(tp.getConstitution() != null && tp.getConstitution().contains("Proprietor") ? "Proprietor" : "Managing Director / Partner")
                            .pan(tp.getPan() != null ? tp.getPan() : "AABCA1234F")
                            .din("DIN01928475")
                            .mobile(tp.getMobile() != null ? tp.getMobile() : "9820012345")
                            .email(tp.getEmail() != null ? tp.getEmail() : "compliance@apextech.in")
                            .residentialAddress(promAddr)
                            .address(promAddr)
                            .build()
            ));
            changed = true;
        }
        if (tp.getAuthorizedSignatories() == null || tp.getAuthorizedSignatories().isEmpty()) {
            String aName = tp.getLegalName() != null ? tp.getLegalName().split(" ")[0] + " Singhania" : "Authorized Person";
            String authAddr = tp.getAddress() != null ? tp.getAddress() : "Principal Place of Business";
            if (tp.getStateName() != null && !authAddr.contains(tp.getStateName())) authAddr += ", " + tp.getStateName();
            if (tp.getPincode() != null && !authAddr.contains(tp.getPincode())) authAddr += ", " + tp.getPincode();

            tp.setAuthorizedSignatories(List.of(
                    Taxpayer.AuthorizedSignatory.builder()
                            .name(aName)
                            .designation(tp.getConstitution() != null && tp.getConstitution().contains("Proprietor") ? "Proprietor" : "Managing Director")
                            .pan(tp.getPan() != null ? tp.getPan() : "AABCA1234F")
                            .mobile(tp.getMobile() != null ? tp.getMobile() : "9820012345")
                            .email(tp.getEmail() != null ? tp.getEmail() : "compliance@apextech.in")
                            .address(authAddr)
                            .isPrimary(true)
                            .proofOfAuthorization("Board Resolution / Letter of Authorization")
                            .build()
            ));
            changed = true;
        }
        if (tp.getGstPractitioner() == null) {
            tp.setGstPractitioner(Taxpayer.GstPractitioner.builder()
                    .name("Advocate Suresh M. Joshi")
                    .gstpId("GSTP270002419")
                    .mobile("9819033445")
                    .email("suresh.joshi@taxadvisors.in")
                    .validity("Valid till 31/12/2028")
                    .centerJurisdiction(tp.getCenterJurisdiction())
                    .build());
            changed = true;
        }
        if (tp.getOtherBusinessWithinState() == null) {
            tp.setOtherBusinessWithinState(List.of());
            changed = true;
        }
        if (tp.getOtherBusinessOutsideState() == null) {
            tp.setOtherBusinessOutsideState(List.of());
            changed = true;
        }
        if (changed) {
            taxpayerRepository.save(tp);
        }
    }

    @PutMapping("/{gstin}/amend-core")
    public ResponseEntity<Taxpayer> amendCoreFields(
            @PathVariable String gstin,
            @RequestBody java.util.Map<String, String> payload) {
        return taxpayerRepository.findByGstinIgnoreCase(gstin)
                .map(tp -> {
                    if (payload.containsKey("legalName") && payload.get("legalName") != null && !payload.get("legalName").isBlank()) {
                        tp.setLegalName(payload.get("legalName").trim());
                    }
                    if (payload.containsKey("tradeName") && payload.get("tradeName") != null && !payload.get("tradeName").isBlank()) {
                        tp.setTradeName(payload.get("tradeName").trim());
                    }
                    if (payload.containsKey("district") && payload.get("district") != null && !payload.get("district").isBlank()) {
                        tp.setDistrict(payload.get("district").trim());
                    }
                    if (payload.containsKey("constitution") && payload.get("constitution") != null && !payload.get("constitution").isBlank()) {
                        tp.setConstitution(payload.get("constitution").trim());
                    }
                    Taxpayer saved = taxpayerRepository.save(tp);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
