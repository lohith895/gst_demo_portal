package com.gst.portal.controllers;

import com.gst.portal.models.Taxpayer;
import com.gst.portal.repositories.TaxpayerRepository;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/taxpayers")
@RequiredArgsConstructor
public class TaxpayerController {

    private final TaxpayerRepository taxpayerRepository;

    @GetMapping
    public List<Taxpayer> getAllTaxpayers() {
        return taxpayerRepository.findAll();
    }

    @GetMapping("/{gstin}")
    public ResponseEntity<Taxpayer> getTaxpayerByGstin(@PathVariable String gstin) {
        Optional<Taxpayer> existing = taxpayerRepository.findByGstinIgnoreCase(gstin);
        if (existing.isPresent()) {
            Taxpayer tp = existing.get();
            ensureProfileDetails(tp);
            return ResponseEntity.ok(tp);
        }

        String clean = gstin != null ? gstin.trim().toUpperCase() : "";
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
    public Taxpayer registerTaxpayer(@RequestBody Taxpayer taxpayer) {
        if (taxpayer.getStatus() == null) taxpayer.setStatus("Active");
        if (taxpayer.getRegDate() == null) taxpayer.setRegDate(LocalDate.now());
        if (taxpayer.getTaxpayerType() == null) taxpayer.setTaxpayerType("Regular");
        if (taxpayer.getGstin() != null && !taxpayer.getGstin().isBlank()) {
            Optional<Taxpayer> existing = taxpayerRepository.findByGstinIgnoreCase(taxpayer.getGstin());
            existing.ifPresent(tp -> taxpayer.setId(tp.getId()));
        } else if (taxpayer.getPan() != null && !taxpayer.getPan().isBlank()) {
            List<Taxpayer> existingList = taxpayerRepository.findByPanIgnoreCase(taxpayer.getPan());
            if (!existingList.isEmpty()) {
                taxpayer.setId(existingList.get(0).getId());
            }
        }
        return taxpayerRepository.save(taxpayer);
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
