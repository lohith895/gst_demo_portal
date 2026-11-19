package com.gst.portal.services;

import com.gst.portal.models.*;
import com.gst.portal.repositories.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataSeederService implements CommandLineRunner {

        private final TaxpayerRepository taxpayerRepository;
        private final LedgerRepository ledgerRepository;
        private final InvoiceRepository invoiceRepository;
        private final HsnCodeRepository hsnCodeRepository;
        private final NoticeRepository noticeRepository;
        private final ReturnFilingRepository returnFilingRepository;
        private final ApplicationRecordRepository applicationRecordRepository;
        private final HsnSummaryRepository hsnSummaryRepository;
        private final DocumentIssuedRepository documentIssuedRepository;
        private final PaymentMethodConfigRepository paymentMethodConfigRepository;
        private final PaymentBankRepository paymentBankRepository;
        private final StateDistrictDataRepository stateDistrictDataRepository;

        @Override
        public void run(String... args) {
                seedStateDistricts();
                if (hsnCodeRepository.count() == 0) {
                        seedHsnCodes();
                }
                if (taxpayerRepository.count() == 0) {
                        log.info("Seeding initial GST Portal demo data into MongoDB...");
                        seedTaxpayers();
                        seedLedgers();
                        seedInvoices();
                        seedNotices();
                        seedFilings();
                        seedApplications();
                        seedOrUpdateImsInvoices();
                        seedOrUpdateEducationalTaxpayersAndGstr1();
                        seedPaymentConfiguration();
                        log.info("GST Portal demo data successfully seeded!");
                } else {
                        log.info("MongoDB contains taxpayers. Ensuring profile details are populated...");
                        seedOrUpdateProfileDetails();
                        seedApplications();
                        seedOrUpdateImsInvoices();
                        seedOrUpdateEducationalTaxpayersAndGstr1();
                        seedPaymentConfiguration();
                }
        }

        private void seedOrUpdateProfileDetails() {
                List<Taxpayer> all = taxpayerRepository.findAll();
                for (Taxpayer t : all) {
                        boolean updated = false;
                        String fullAddr = t.getAddress() != null ? t.getAddress() : "Commercial Hub";
                        if (t.getStateName() != null && !fullAddr.contains(t.getStateName()))
                                fullAddr += ", " + t.getStateName();
                        if (t.getPincode() != null && !fullAddr.contains(t.getPincode()))
                                fullAddr += ", " + t.getPincode();

                        if (t.getPlacesOfBusiness() == null || t.getPlacesOfBusiness().isEmpty()) {
                                t.setPlacesOfBusiness(List.of(
                                                Taxpayer.PlaceOfBusiness.builder()
                                                                .type("Principal")
                                                                .natureOfBusiness(t.getNatureOfBusiness() != null
                                                                                ? t.getNatureOfBusiness()
                                                                                : "Works Contract, Supplier of Services, Recipient of Goods or Services")
                                                                .address(fullAddr)
                                                                .declaredAsSpecifiedPremises("-")
                                                                .build()));
                                updated = true;
                        }
                        if (t.getCoreBusinessActivity() == null || t.getCoreBusinessActivity().isBlank()) {
                                t.setCoreBusinessActivity("Service Provider and Others");
                                updated = true;
                        }
                        if (t.getBusinessActivities() == null || t.getBusinessActivities().isEmpty()) {
                                if (t.getNatureOfBusiness() != null && !t.getNatureOfBusiness().isBlank()) {
                                        java.util.List<String> items = java.util.Arrays
                                                        .stream(t.getNatureOfBusiness().split(","))
                                                        .map((@NonNull String activity) -> activity.trim())
                                                        .filter(s -> !s.isEmpty())
                                                        .toList();
                                        t.setBusinessActivities(items.isEmpty() ? List.of("Works Contract",
                                                        "Supplier of Services", "Recipient of Goods or Services")
                                                        : items);
                                } else {
                                        t.setBusinessActivities(List.of("Works Contract", "Supplier of Services",
                                                        "Recipient of Goods or Services"));
                                }
                                updated = true;
                        }
                        if (t.getGeocodedPlaces() == null) {
                                t.setGeocodedPlaces(List.of());
                                updated = true;
                        }
                        if (t.getPromoters() == null || t.getPromoters().isEmpty()) {
                                String pName = t.getLegalName() != null ? t.getLegalName().split(" ")[0] + " Singhania"
                                                : "Director";
                                t.setPromoters(List.of(
                                                Taxpayer.PromoterPartner.builder()
                                                                .name(pName)
                                                                .designation("Managing Director / Promoter")
                                                                .pan(t.getPan() != null ? t.getPan() : "AABCA1234F")
                                                                .din("DIN01928475")
                                                                .mobile(t.getMobile() != null ? t.getMobile()
                                                                                : "9820012345")
                                                                .email(t.getEmail() != null ? t.getEmail()
                                                                                : "compliance@apextech.in")
                                                                .residentialAddress(fullAddr)
                                                                .address(fullAddr)
                                                                .build(),
                                                Taxpayer.PromoterPartner.builder()
                                                                .name("Rohit S. Mehra")
                                                                .designation("Director & Compliance Officer")
                                                                .pan("ABCPM9876K")
                                                                .din("DIN03451298")
                                                                .mobile("9820054321")
                                                                .email("rohit.mehra@apextech.in")
                                                                .residentialAddress("Corporate Enclave, "
                                                                                + (t.getStateName() != null
                                                                                                ? t.getStateName()
                                                                                                : "India"))
                                                                .build()));
                                updated = true;
                        }
                        if (t.getAuthorizedSignatories() == null || t.getAuthorizedSignatories().isEmpty()) {
                                String aName = t.getLegalName() != null ? t.getLegalName().split(" ")[0] + " Singhania"
                                                : "Authorized Person";
                                t.setAuthorizedSignatories(List.of(
                                                Taxpayer.AuthorizedSignatory.builder()
                                                                .name(aName)
                                                                .designation("Managing Director")
                                                                .pan(t.getPan() != null ? t.getPan() : "AABCA1234F")
                                                                .mobile(t.getMobile() != null ? t.getMobile()
                                                                                : "9820012345")
                                                                .email(t.getEmail() != null ? t.getEmail()
                                                                                : "compliance@apextech.in")
                                                                .address(fullAddr)
                                                                .isPrimary(true)
                                                                .proofOfAuthorization(
                                                                                "Board Resolution / Letter of Authorization")
                                                                .build()));
                                updated = true;
                        }
                        if (t.getGstPractitioner() == null) {
                                t.setGstPractitioner(Taxpayer.GstPractitioner.builder()
                                                .name("Advocate Suresh M. Joshi")
                                                .gstpId("GSTP270002419")
                                                .mobile("9819033445")
                                                .email("suresh.joshi@taxadvisors.in")
                                                .validity("Valid till 31/12/2028")
                                                .centerJurisdiction(t.getCenterJurisdiction())
                                                .build());
                                updated = true;
                        }
                        if (t.getDistrict() == null || t.getDistrict().isBlank()) {
                                if ("Maharashtra".equalsIgnoreCase(t.getStateName()))
                                        t.setDistrict("Mumbai");
                                else if ("Delhi".equalsIgnoreCase(t.getStateName()))
                                        t.setDistrict("New Delhi");
                                else if ("Karnataka".equalsIgnoreCase(t.getStateName()))
                                        t.setDistrict("Bengaluru");
                                else if ("Telangana".equalsIgnoreCase(t.getStateName()))
                                        t.setDistrict("Khammam");
                                else
                                        t.setDistrict("Central District");
                                updated = true;
                        }
                        if (t.getPanCreationDate() == null || t.getPanCreationDate().isBlank()) {
                                if ("36CBLPB4378Q1ZY".equalsIgnoreCase(t.getGstin()))
                                        t.setPanCreationDate("11/12/2014");
                                else if ("27AABCA1234F1Z8".equalsIgnoreCase(t.getGstin()))
                                        t.setPanCreationDate("14/05/2012");
                                else if ("07ABCDE5678G1Z2".equalsIgnoreCase(t.getGstin()))
                                        t.setPanCreationDate("20/09/2015");
                                else if ("29AADCK9988H1Z4".equalsIgnoreCase(t.getGstin()))
                                        t.setPanCreationDate("18/03/2016");
                                else
                                        t.setPanCreationDate("11/12/2014");
                                updated = true;
                        }
                        if ("36CBLPB4378Q1ZY".equalsIgnoreCase(t.getGstin())) {
                                t.setPlacesOfBusiness(List.of(
                                                Taxpayer.PlaceOfBusiness.builder()
                                                                .type("Principal")
                                                                .address("4-76/A, GOVINDRLA, KAMEPALLY MANDAL/KHAMMAM, Khammam, Telangana - 507182")
                                                                .declaredAsSpecifiedPremises("-")
                                                                .pincode("507182")
                                                                .state("Telangana")
                                                                .district("Khammam")
                                                                .cityTownVillage("KAMEPALLY MANDAL/KHAMMAM")
                                                                .locality("-")
                                                                .roadStreet("GOVINDRLA")
                                                                .premisesBuildingName("-")
                                                                .buildingFlatNo("4-76/A")
                                                                .floorNo("-")
                                                                .nearbyLandmark("-")
                                                                .latitude("-")
                                                                .longitude("-")
                                                                .stateJurisdiction("circle")
                                                                .wardCircleChargeUnit("KHAMMAM-I")
                                                                .commissionerateCode("RANGAREDDY")
                                                                .divisionCode("KHAMMAM")
                                                                .rangeCode("KHAMMAM RURAL")
                                                                .officeEmail("npengineeringworks22@gmail.com")
                                                                .officePhone("-")
                                                                .mobileNumber("9573453273")
                                                                .officeFax("-")
                                                                .natureOfPossession("Rented")
                                                                .natureOfBusiness(
                                                                                "Works Contract , Supplier of Services , Recipient of Goods or Services")
                                                                .uploadedDocuments(List.of("Electricity Bill",
                                                                                "Rent receipt with NOC (In case of no/expired agreement)"))
                                                                .hasAdditionalPlaces(false)
                                                                .build()));
                                t.setPromoters(List.of(
                                                Taxpayer.PromoterPartner.builder()
                                                                .name("BHUKYA NAVEEN KUMAR")
                                                                .designation("PROPRIETOR")
                                                                .pan("CBLPB4378Q")
                                                                .din("NA")
                                                                .mobile("9573453273")
                                                                .email("npengineeringworks22@gmail.com")
                                                                .residentialAddress(
                                                                                "H.No 4-76/A, Govindrla, Kamepally Mandal, Khammam, Telangana - 507182")
                                                                .build()));
                                t.setAuthorizedSignatories(List.of(
                                                Taxpayer.AuthorizedSignatory.builder()
                                                                .name("BHUKYA NAVEEN KUMAR")
                                                                .designation("Proprietor")
                                                                .pan("CBLPB4378Q")
                                                                .mobile("9573453273")
                                                                .email("npengineeringworks22@gmail.com")
                                                                .isPrimary(true)
                                                                .proofOfAuthorization("Sole Proprietorship Declaration")
                                                                .build()));
                                updated = true;
                        }

                        if (t.getOtherBusinessWithinState() == null) {
                                t.setOtherBusinessWithinState(List.of());
                                updated = true;
                        }
                        if (t.getOtherBusinessOutsideState() == null) {
                                t.setOtherBusinessOutsideState(List.of());
                                updated = true;
                        }
                        if (updated) {
                                taxpayerRepository.save(t);
                        }
                }

                if (taxpayerRepository.findByGstinIgnoreCase("36CBLPB4378Q1ZY").isEmpty()) {
                        Taxpayer t4 = Taxpayer.builder()
                                        .gstin("36CBLPB4378Q1ZY")
                                        .pan("CBLPB4378Q")
                                        .legalName("BHUKYA NAVEEN KUMAR")
                                        .tradeName("NP ENGINEERING WORKS")
                                        .constitution("Proprietorship")
                                        .regDate(LocalDate.of(2019, 12, 4))
                                        .status("Active")
                                        .taxpayerType("Regular")
                                        .stateCode("36")
                                        .stateName("Telangana")
                                        .district("Khammam")
                                        .panCreationDate("11/12/2014")
                                        .centerJurisdiction("Commissionerate Hyderabad, Division Khammam")
                                        .stateJurisdiction("Khammam Circle, Telangana")
                                        .address("Plot No. 14, Industrial Area, Khammam - 507001")
                                        .pincode("507001")
                                        .email("bhukya.naveen@npengineering.in")
                                        .mobile("9848012345")
                                        .annualAggregateTurnover(4500000.0)
                                        .natureOfBusiness(
                                                        "Works Contract, Supplier of Services, Recipient of Goods or Services")
                                        .placesOfBusiness(List.of(
                                                        Taxpayer.PlaceOfBusiness.builder()
                                                                        .type("Principal")
                                                                        .natureOfBusiness(
                                                                                        "Works Contract, Supplier of Services, Recipient of Goods or Services")
                                                                        .address("Plot No. 14, Industrial Area, Khammam, Telangana, 507001")
                                                                        .declaredAsSpecifiedPremises("-")
                                                                        .build()))
                                        .promoters(List.of(
                                                        Taxpayer.PromoterPartner.builder()
                                                                        .name("BHUKYA NAVEEN KUMAR")
                                                                        .designation("Proprietor")
                                                                        .pan("CBLPB4378Q")
                                                                        .din("NA")
                                                                        .mobile("9848012345")
                                                                        .email("bhukya.naveen@npengineering.in")
                                                                        .residentialAddress(
                                                                                        "H.No 3-45/1, Khanapuram, Khammam, Telangana - 507002")
                                                                        .build()))
                                        .authorizedSignatories(List.of(
                                                        Taxpayer.AuthorizedSignatory.builder()
                                                                        .name("BHUKYA NAVEEN KUMAR")
                                                                        .designation("Proprietor")
                                                                        .pan("CBLPB4378Q")
                                                                        .mobile("9848012345")
                                                                        .email("bhukya.naveen@npengineering.in")
                                                                        .isPrimary(true)
                                                                        .proofOfAuthorization(
                                                                                        "Sole Proprietorship Declaration")
                                                                        .build()))
                                        .otherBusinessWithinState(List.of())
                                        .otherBusinessOutsideState(List.of())
                                        .build();
                        taxpayerRepository.save(t4);
                }

                if (noticeRepository.findByReferenceNo("ZA3610260012849").isEmpty()) {
                        Notice n2 = Notice.builder()
                                        .din("20261008360000001R")
                                        .gstin("36CBLPB4378Q1ZY")
                                        .noticeType("REG-03")
                                        .referenceNo("ZA3610260012849")
                                        .arn("AA3610260098412")
                                        .issueDate(LocalDate.of(2026, 10, 2))
                                        .replyDueDate(LocalDate.of(2026, 10, 16))
                                        .section("Rule 9(2) of CGST Rules, 2017")
                                        .subject("Notice for Seeking Additional Information / Clarification / Documents relating to Application for Registration")
                                        .description("1. Please furnish valid proof of Principal Place of Business (Electricity Bill or Notarized Rent Agreement). 2. Upload Board Resolution / authorization letter for Authorized Signatory.")
                                        .status("PENDING_REPLY")
                                        .officerName("Shri P. Venkateshwar Rao (Superintendent, Range 04)")
                                        .jurisdiction("Khammam Circle, Telangana")
                                        .build();
                        noticeRepository.save(n2);
                }

                if (noticeRepository.findByReferenceNo("ZA2710260045182").isEmpty()) {
                        Notice n3 = Notice.builder()
                                        .din("20261008270000002R")
                                        .gstin("27AABCA1234F1Z8")
                                        .noticeType("REG-03")
                                        .referenceNo("ZA2710260045182")
                                        .arn("AA2710260023910")
                                        .issueDate(LocalDate.of(2026, 10, 4))
                                        .replyDueDate(LocalDate.of(2026, 10, 18))
                                        .section("Rule 9(2) of CGST Rules, 2017")
                                        .subject("Notice for Seeking Additional Information / Clarification / Documents relating to Application for Registration")
                                        .description("Clarification required regarding principal place of business consent letter and authorized signatory identity proof.")
                                        .status("PENDING_REPLY")
                                        .officerName("Smt. Anjali S. Deshmukh (State Tax Officer, LTU-1)")
                                        .jurisdiction("Large Taxpayer Unit, LTU-1, Maharashtra")
                                        .build();
                        noticeRepository.save(n3);
                }
        }

        private void seedApplications() {
                if (applicationRecordRepository.findByArn("AA3610260098412").isEmpty()) {
                        ApplicationRecord a1 = ApplicationRecord.builder()
                                        .arn("AA3610260098412")
                                        .srn("SRN361026001284")
                                        .gstin("36CBLPB4378Q1ZY")
                                        .legalName("BHUKYA NAVEEN KUMAR")
                                        .tradeName("NP ENGINEERING WORKS")
                                        .formNo("GST REG-03")
                                        .formDescription("Application for Filing Clarifications")
                                        .submissionDate(LocalDate.of(2026, 10, 2))
                                        .status("Pending for Clarification")
                                        .jurisdiction("Khammam Circle, Telangana")
                                        .assignedTo("Shri P. Venkateshwar Rao (Superintendent, Range 04)")
                                        .dueDate(LocalDate.of(2026, 10, 16))
                                        .lastUpdated("02/10/2026 11:24:10 IST")
                                        .remarks("Notice REG-03 issued seeking premises electricity bill and signatory auth.")
                                        .build();
                        applicationRecordRepository.save(a1);
                }

                if (applicationRecordRepository.findByArn("AA3610260055104").isEmpty()) {
                        ApplicationRecord a2 = ApplicationRecord.builder()
                                        .arn("AA3610260055104")
                                        .srn("SRN361026004491")
                                        .gstin("36CBLPB4378Q1ZY")
                                        .legalName("BHUKYA NAVEEN KUMAR")
                                        .tradeName("NP ENGINEERING WORKS")
                                        .formNo("GST REG-14")
                                        .formDescription("Application for Amendment of Core Fields")
                                        .submissionDate(LocalDate.of(2026, 9, 28))
                                        .status("Pending for Processing")
                                        .jurisdiction("Khammam Circle, Telangana")
                                        .assignedTo("Superintendent (Center), Range 04")
                                        .dueDate(LocalDate.of(2026, 10, 12))
                                        .lastUpdated("28/09/2026 15:45:32 IST")
                                        .remarks("Addition of additional place of business in Khammam industrial belt.")
                                        .build();
                        applicationRecordRepository.save(a2);
                }

                if (applicationRecordRepository.findByArn("AA3610260011982").isEmpty()) {
                        ApplicationRecord a3 = ApplicationRecord.builder()
                                        .arn("AA3610260011982")
                                        .srn("SRN361026000210")
                                        .gstin("36CBLPB4378Q1ZY")
                                        .legalName("BHUKYA NAVEEN KUMAR")
                                        .tradeName("NP ENGINEERING WORKS")
                                        .formNo("GST REG-01")
                                        .formDescription("Application for New Registration")
                                        .submissionDate(LocalDate.of(2026, 8, 15))
                                        .status("Approved")
                                        .jurisdiction("Khammam Circle, Telangana")
                                        .assignedTo("Assistant Commissioner, Khammam")
                                        .dueDate(LocalDate.of(2026, 8, 22))
                                        .lastUpdated("20/08/2026 10:15:00 IST")
                                        .remarks("Registration certificate Form GST REG-06 generated.")
                                        .build();
                        applicationRecordRepository.save(a3);
                }

                if (applicationRecordRepository.findByArn("AA2710260023910").isEmpty()) {
                        ApplicationRecord a4 = ApplicationRecord.builder()
                                        .arn("AA2710260023910")
                                        .srn("SRN271026003319")
                                        .gstin("27AABCA1234F1Z8")
                                        .legalName("Apex Global Tech Solutions Private Limited")
                                        .tradeName("Apex Global Tech")
                                        .formNo("GST REG-04")
                                        .formDescription("Application for Filing Clarification")
                                        .submissionDate(LocalDate.of(2026, 10, 4))
                                        .status("Pending for Processing")
                                        .jurisdiction("Large Taxpayer Unit, LTU-1, Maharashtra")
                                        .assignedTo("Smt. Anjali S. Deshmukh (State Tax Officer, LTU-1)")
                                        .dueDate(LocalDate.of(2026, 10, 18))
                                        .lastUpdated("04/10/2026 14:10:05 IST")
                                        .remarks("Clarification submitted with electricity bill and rent agreement.")
                                        .build();
                        applicationRecordRepository.save(a4);
                }

                if (applicationRecordRepository.findByArn("AA2710260088219").isEmpty()) {
                        ApplicationRecord a5 = ApplicationRecord.builder()
                                        .arn("AA2710260088219")
                                        .srn("SRN271026009941")
                                        .gstin("27AABCA1234F1Z8")
                                        .legalName("Apex Global Tech Solutions Private Limited")
                                        .tradeName("Apex Global Tech")
                                        .formNo("GST REG-14")
                                        .formDescription("Application for Amendment of Core Fields")
                                        .submissionDate(LocalDate.of(2026, 9, 25))
                                        .status("Approved")
                                        .jurisdiction("Large Taxpayer Unit, LTU-1, Maharashtra")
                                        .assignedTo("Deputy Commissioner, LTU-1")
                                        .dueDate(LocalDate.of(2026, 10, 5))
                                        .lastUpdated("29/09/2026 17:30:20 IST")
                                        .remarks("Amendment order Form GST REG-15 issued.")
                                        .build();
                        applicationRecordRepository.save(a5);
                }
        }

        private void seedTaxpayers() {
                Taxpayer t1 = Taxpayer.builder()
                                .gstin("27AABCA1234F1Z8")
                                .pan("AABCA1234F")
                                .legalName("Apex Global Tech Solutions Private Limited")
                                .tradeName("Apex Global Tech")
                                .constitution("Private Limited Company")
                                .regDate(LocalDate.of(2017, 7, 1))
                                .status("Active")
                                .taxpayerType("Regular")
                                .stateCode("27")
                                .stateName("Maharashtra")
                                .centerJurisdiction("Commissionerate Mumbai South, Division V, Range II")
                                .stateJurisdiction("Large Taxpayer Unit, LTU-1, Maharashtra")
                                .address("Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai")
                                .pincode("400013")
                                .email("finance@apextech.in")
                                .mobile("9820012345")
                                .annualAggregateTurnover(185000000.0) // 18.5 Cr
                                .natureOfBusiness(
                                                "Works Contract, Supplier of Services, Recipient of Goods or Services")
                                .placesOfBusiness(List.of(
                                                Taxpayer.PlaceOfBusiness.builder()
                                                                .type("Principal")
                                                                .natureOfBusiness(
                                                                                "Works Contract, Supplier of Services, Recipient of Goods or Services")
                                                                .address("Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai, Maharashtra, 400013")
                                                                .declaredAsSpecifiedPremises("-")
                                                                .build()))
                                .geocodedPlaces(List.of())
                                .promoters(List.of(
                                                Taxpayer.PromoterPartner.builder()
                                                                .name("Vikramaditya Singhania")
                                                                .designation("Managing Director / Promoter")
                                                                .pan("AABCA1234F")
                                                                .din("DIN01928475")
                                                                .mobile("9820012345")
                                                                .email("v.singhania@apextech.in")
                                                                .residentialAddress(
                                                                                "Flat 1202, Sea Green Heights, Worli, Mumbai - 400018")
                                                                .build(),
                                                Taxpayer.PromoterPartner.builder()
                                                                .name("Rohit S. Mehra")
                                                                .designation("Director & CTO")
                                                                .pan("ABCPM9876K")
                                                                .din("DIN03451298")
                                                                .mobile("9820054321")
                                                                .email("rohit.mehra@apextech.in")
                                                                .residentialAddress(
                                                                                "Villa 4, Palm Meadows, Bandra West, Mumbai - 400050")
                                                                .build()))
                                .authorizedSignatories(List.of(
                                                Taxpayer.AuthorizedSignatory.builder()
                                                                .name("Vikramaditya Singhania")
                                                                .designation("Managing Director")
                                                                .pan("AABCA1234F")
                                                                .mobile("9820012345")
                                                                .email("v.singhania@apextech.in")
                                                                .isPrimary(true)
                                                                .proofOfAuthorization(
                                                                                "Board Resolution dated 12/06/2017")
                                                                .build()))
                                .gstPractitioner(Taxpayer.GstPractitioner.builder()
                                                .name("Advocate Suresh M. Joshi")
                                                .gstpId("GSTP270002419")
                                                .mobile("9819033445")
                                                .email("suresh.joshi@taxadvisors.in")
                                                .validity("Valid till 31/12/2028")
                                                .centerJurisdiction(
                                                                "Commissionerate Mumbai South, Division V, Range II")
                                                .build())
                                .otherBusinessWithinState(List.of())
                                .otherBusinessOutsideState(List.of())
                                .build();

                Taxpayer t2 = Taxpayer.builder()
                                .gstin("07ABCDE5678G1Z2")
                                .pan("ABCDE5678G")
                                .legalName("Bharat Retail Enterprises LLP")
                                .tradeName("Bharat Retail")
                                .constitution("Limited Liability Partnership")
                                .regDate(LocalDate.of(2018, 4, 15))
                                .status("Active")
                                .taxpayerType("Regular")
                                .stateCode("07")
                                .stateName("Delhi")
                                .centerJurisdiction("Delhi Central, Division 3, Range 14")
                                .stateJurisdiction("Ward 64, Zone 5, New Delhi")
                                .address("Shop 42-45, Connaught Place Outer Circle, New Delhi")
                                .pincode("110001")
                                .email("accounts@bharatretail.com")
                                .mobile("9811122334")
                                .annualAggregateTurnover(32000000.0) // 3.2 Cr
                                .natureOfBusiness("Wholesale & Retail Trading of Electronics and Consumer Goods")
                                .placesOfBusiness(List.of(
                                                Taxpayer.PlaceOfBusiness.builder()
                                                                .type("Principal")
                                                                .natureOfBusiness(
                                                                                "Wholesale & Retail Trading of Electronics and Consumer Goods")
                                                                .address("Shop 42-45, Connaught Place Outer Circle, New Delhi, Delhi, 110001")
                                                                .declaredAsSpecifiedPremises("-")
                                                                .build()))
                                .geocodedPlaces(List.of())
                                .promoters(List.of(
                                                Taxpayer.PromoterPartner.builder()
                                                                .name("Rajesh K. Aggarwal")
                                                                .designation("Designated Partner")
                                                                .pan("ABCDE5678G")
                                                                .din("DIN04829103")
                                                                .mobile("9811122334")
                                                                .email("rajesh@bharatretail.com")
                                                                .residentialAddress(
                                                                                "C-4, Greater Kailash-I, New Delhi - 110048")
                                                                .build()))
                                .authorizedSignatories(List.of(
                                                Taxpayer.AuthorizedSignatory.builder()
                                                                .name("Rajesh K. Aggarwal")
                                                                .designation("Designated Partner")
                                                                .pan("ABCDE5678G")
                                                                .mobile("9811122334")
                                                                .email("rajesh@bharatretail.com")
                                                                .isPrimary(true)
                                                                .proofOfAuthorization(
                                                                                "Partnership Agreement & Authorization")
                                                                .build()))
                                .gstPractitioner(Taxpayer.GstPractitioner.builder()
                                                .name("CA Deepak Chopra")
                                                .gstpId("GSTP070001150")
                                                .mobile("9811099881")
                                                .email("deepak@chopratax.in")
                                                .validity("Valid till 31/12/2028")
                                                .centerJurisdiction("Delhi Central, Division 3, Range 14")
                                                .build())
                                .otherBusinessWithinState(List.of())
                                .otherBusinessOutsideState(List.of())
                                .build();

                Taxpayer t3 = Taxpayer.builder()
                                .gstin("29AADCK9988H1Z4")
                                .pan("AADCK9988H")
                                .legalName("Kalyan Sweets and Traders")
                                .tradeName("Kalyan Sweets")
                                .constitution("Proprietorship")
                                .regDate(LocalDate.of(2019, 10, 10))
                                .status("Active")
                                .taxpayerType("Composition")
                                .stateCode("29")
                                .stateName("Karnataka")
                                .centerJurisdiction("Bengaluru North, Division 2")
                                .stateJurisdiction("Local GST Office, Malleshwaram, Bengaluru")
                                .address("No. 18, 8th Cross, Sampige Road, Malleshwaram, Bengaluru")
                                .pincode("560003")
                                .email("kalyan.sweets@gmail.com")
                                .mobile("9845099887")
                                .annualAggregateTurnover(6500000.0) // 65 Lakhs
                                .natureOfBusiness("Manufacturer & Retailer of Sweets and Confectionery")
                                .placesOfBusiness(List.of(
                                                Taxpayer.PlaceOfBusiness.builder()
                                                                .type("Principal")
                                                                .natureOfBusiness(
                                                                                "Manufacturer & Retailer of Sweets and Confectionery")
                                                                .address("No. 18, 8th Cross, Sampige Road, Malleshwaram, Bengaluru, Karnataka, 560003")
                                                                .declaredAsSpecifiedPremises("-")
                                                                .build()))
                                .geocodedPlaces(List.of())
                                .promoters(List.of(
                                                Taxpayer.PromoterPartner.builder()
                                                                .name("Kalyan R. Gowda")
                                                                .designation("Proprietor")
                                                                .pan("AADCK9988H")
                                                                .din("NA")
                                                                .mobile("9845099887")
                                                                .email("kalyan.sweets@gmail.com")
                                                                .residentialAddress(
                                                                                "No. 22, 11th Main, Malleshwaram, Bengaluru - 560003")
                                                                .build()))
                                .authorizedSignatories(List.of(
                                                Taxpayer.AuthorizedSignatory.builder()
                                                                .name("Kalyan R. Gowda")
                                                                .designation("Proprietor")
                                                                .pan("AADCK9988H")
                                                                .mobile("9845099887")
                                                                .email("kalyan.sweets@gmail.com")
                                                                .isPrimary(true)
                                                                .proofOfAuthorization("Sole Proprietorship Declaration")
                                                                .build()))
                                .gstPractitioner(Taxpayer.GstPractitioner.builder()
                                                .name("Advocate Manjunath B.")
                                                .gstpId("GSTP290003321")
                                                .mobile("9845112233")
                                                .email("manjunath.tax@gmail.com")
                                                .validity("Valid till 31/12/2028")
                                                .centerJurisdiction("Bengaluru North, Division 2")
                                                .build())
                                .otherBusinessWithinState(List.of())
                                .otherBusinessOutsideState(List.of())
                                .build();

                Taxpayer t4 = Taxpayer.builder()
                                .gstin("36CBLPB4378Q1ZY")
                                .pan("CBLPB4378Q")
                                .legalName("BHUKYA NAVEEN KUMAR")
                                .tradeName("NP ENGINEERING WORKS")
                                .constitution("Proprietorship")
                                .regDate(LocalDate.of(2019, 12, 4))
                                .status("Active")
                                .taxpayerType("Regular")
                                .stateCode("36")
                                .stateName("Telangana")
                                .district("Khammam")
                                .panCreationDate("11/12/2014")
                                .centerJurisdiction("Commissionerate Hyderabad, Division Khammam")
                                .stateJurisdiction("Khammam Circle, Telangana")
                                .address("Plot No. 14, Industrial Area, Khammam - 507001")
                                .pincode("507001")
                                .email("bhukya.naveen@npengineering.in")
                                .mobile("9848012345")
                                .annualAggregateTurnover(4500000.0)
                                .natureOfBusiness(
                                                "Works Contract, Supplier of Services, Recipient of Goods or Services")
                                .placesOfBusiness(List.of(
                                                Taxpayer.PlaceOfBusiness.builder()
                                                                .type("Principal")
                                                                .natureOfBusiness(
                                                                                "Works Contract, Supplier of Services, Recipient of Goods or Services")
                                                                .address("Plot No. 14, Industrial Area, Khammam, Telangana, 507001")
                                                                .declaredAsSpecifiedPremises("-")
                                                                .build()))
                                .promoters(List.of(
                                                Taxpayer.PromoterPartner.builder()
                                                                .name("BHUKYA NAVEEN KUMAR")
                                                                .designation("Proprietor")
                                                                .pan("CBLPB4378Q")
                                                                .din("NA")
                                                                .mobile("9848012345")
                                                                .email("bhukya.naveen@npengineering.in")
                                                                .residentialAddress(
                                                                                "H.No 3-45/1, Khanapuram, Khammam, Telangana - 507002")
                                                                .build()))
                                .authorizedSignatories(List.of(
                                                Taxpayer.AuthorizedSignatory.builder()
                                                                .name("BHUKYA NAVEEN KUMAR")
                                                                .designation("Proprietor")
                                                                .pan("CBLPB4378Q")
                                                                .mobile("9848012345")
                                                                .email("bhukya.naveen@npengineering.in")
                                                                .isPrimary(true)
                                                                .proofOfAuthorization("Sole Proprietorship Declaration")
                                                                .build()))
                                .otherBusinessWithinState(List.of())
                                .otherBusinessOutsideState(List.of())
                                .build();

                taxpayerRepository.saveAll(List.of(t1, t2, t3, t4));
        }

        private void seedLedgers() {
                // Apex Global Ledgers
                Ledger.HeadBreakdown cashIgst1 = Ledger.HeadBreakdown.builder().tax(75000.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();
                Ledger.HeadBreakdown cashCgst1 = Ledger.HeadBreakdown.builder().tax(25000.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();
                Ledger.HeadBreakdown cashSgst1 = Ledger.HeadBreakdown.builder().tax(25000.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();
                Ledger.HeadBreakdown cashCess1 = Ledger.HeadBreakdown.builder().tax(0.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();

                Ledger l1 = Ledger.builder()
                                .gstin("27AABCA1234F1Z8")
                                .cashLedger(Ledger.CashLedger.builder()
                                                .igst(cashIgst1)
                                                .cgst(cashCgst1)
                                                .sgst(cashSgst1)
                                                .cess(cashCess1)
                                                .build())
                                .creditLedger(Ledger.CreditLedger.builder()
                                                .igst(240000.0)
                                                .cgst(120000.0)
                                                .sgst(120000.0)
                                                .cess(0.0)
                                                .build())
                                .liabilityRegister(Ledger.LiabilityRegister.builder()
                                                .igst(0.0)
                                                .cgst(0.0)
                                                .sgst(0.0)
                                                .cess(0.0)
                                                .build())
                                .updatedAt(LocalDateTime.now())
                                .build();

                // Bharat Retail Ledgers
                Ledger.HeadBreakdown cashIgst2 = Ledger.HeadBreakdown.builder().tax(15000.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();
                Ledger.HeadBreakdown cashCgst2 = Ledger.HeadBreakdown.builder().tax(10000.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();
                Ledger.HeadBreakdown cashSgst2 = Ledger.HeadBreakdown.builder().tax(10000.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();
                Ledger.HeadBreakdown cashCess2 = Ledger.HeadBreakdown.builder().tax(0.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();

                Ledger l2 = Ledger.builder()
                                .gstin("07ABCDE5678G1Z2")
                                .cashLedger(Ledger.CashLedger.builder()
                                                .igst(cashIgst2)
                                                .cgst(cashCgst2)
                                                .sgst(cashSgst2)
                                                .cess(cashCess2)
                                                .build())
                                .creditLedger(Ledger.CreditLedger.builder()
                                                .igst(85000.0)
                                                .cgst(42000.0)
                                                .sgst(42000.0)
                                                .cess(0.0)
                                                .build())
                                .liabilityRegister(Ledger.LiabilityRegister.builder()
                                                .igst(0.0)
                                                .cgst(0.0)
                                                .sgst(0.0)
                                                .cess(0.0)
                                                .build())
                                .updatedAt(LocalDateTime.now())
                                .build();

                // Kalyan Sweets (Composition)
                Ledger.HeadBreakdown cashCgst3 = Ledger.HeadBreakdown.builder().tax(5000.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();
                Ledger.HeadBreakdown cashSgst3 = Ledger.HeadBreakdown.builder().tax(5000.0).interest(0.0).penalty(0.0)
                                .fees(0.0).others(0.0).build();

                Ledger l3 = Ledger.builder()
                                .gstin("29AADCK9988H1Z4")
                                .cashLedger(Ledger.CashLedger.builder()
                                                .igst(Ledger.HeadBreakdown.builder().build())
                                                .cgst(cashCgst3)
                                                .sgst(cashSgst3)
                                                .cess(Ledger.HeadBreakdown.builder().build())
                                                .build())
                                .creditLedger(Ledger.CreditLedger.builder().build()) // No ITC for composition
                                .liabilityRegister(Ledger.LiabilityRegister.builder().build())
                                .updatedAt(LocalDateTime.now())
                                .build();

                ledgerRepository.saveAll(List.of(l1, l2, l3));
        }

        private void seedHsnCodes() {
                try {
                        org.springframework.core.io.Resource resource = new org.springframework.core.io.ClassPathResource("data/hsn_sac_master.json");
                        if (resource.exists()) {
                                log.info("Seeding complete master HSN/SAC dataset from hsn_sac_master.json into MongoDB...");
                                tools.jackson.databind.ObjectMapper mapper = new tools.jackson.databind.ObjectMapper();
                                List<HsnCode> hsnList = mapper.readValue(
                                                resource.getInputStream(),
                                                mapper.getTypeFactory().constructCollectionType(List.class, HsnCode.class));
                                hsnCodeRepository.saveAll(hsnList);
                                log.info("Successfully seeded {} HSN/SAC codes from JSON master file into MongoDB", hsnList.size());
                                return;
                        }
                } catch (Exception e) {
                        log.error("Failed to seed HSN/SAC codes from hsn_sac_master.json: {}", e.getMessage(), e);
                }

                List<HsnCode> hsnList = List.of(
                                HsnCode.builder().code("8471").description(
                                                "Automatic data processing machines, computers and optical readers")
                                                .type("GOODS").ratePercent(18.0).chapter("84").build(),
                                HsnCode.builder().code("8517").description(
                                                "Telephone sets, smartphones and other apparatus for transmission of voice/images")
                                                .type("GOODS").ratePercent(18.0).chapter("85").build(),
                                HsnCode.builder().code("998313").description(
                                                "Information technology (IT) consulting and software support services")
                                                .type("SERVICES").ratePercent(18.0).chapter("99").build(),
                                HsnCode.builder().code("998311")
                                                .description("Management consulting and business advisory services")
                                                .type("SERVICES").ratePercent(18.0).chapter("99").build(),
                                HsnCode.builder().code("7208")
                                                .description("Flat-rolled products of iron or non-alloy steel")
                                                .type("GOODS").ratePercent(18.0).chapter("72").build(),
                                HsnCode.builder().code("2106").description(
                                                "Food preparations not elsewhere specified, traditional sweets and confectionery")
                                                .type("GOODS").ratePercent(5.0).chapter("21").build(),
                                HsnCode.builder().code("6109").description(
                                                "T-shirts, singlets and other vests, knitted or crocheted (Cotton)")
                                                .type("GOODS").ratePercent(5.0).chapter("61").build(),
                                HsnCode.builder().code("7114").description("ARTICLES OF GOLDSMITHS OR SILVERSMIT")
                                                .type("GOODS").ratePercent(18.0).chapter("71").build(),
                                HsnCode.builder().code("8703").description(
                                                "Motor cars and other motor vehicles principally designed for transport of persons")
                                                .type("GOODS").ratePercent(28.0).chapter("87").build());
                hsnCodeRepository.saveAll(hsnList);
        }

        private void seedInvoices() {
                // Apex Global as Supplier -> Bharat Retail as Buyer (Interstate: 27 -> 07)
                Invoice inv1 = Invoice.builder()
                                .invoiceNo("INV-2026-001")
                                .invoiceDate(LocalDate.of(2026, 9, 15))
                                .supplierGstin("27AABCA1234F1Z8")
                                .supplierTradeName("Apex Global Tech")
                                .receiverGstin("07ABCDE5678G1Z2")
                                .receiverTradeName("Bharat Retail")
                                .placeOfSupply("07")
                                .invoiceType("B2B")
                                .taxableValue(200000.0)
                                .ratePercent(18.0)
                                .igst(36000.0)
                                .cgst(0.0)
                                .sgst(0.0)
                                .totalInvoiceValue(236000.0)
                                .hsnCode("998313")
                                .itemDescription("Cloud Infrastructure & ERP Customization Services")
                                .imsStatus("ACCEPTED")
                                .returnPeriod("092026")
                                .financialYear("2026-27")
                                .build();

                // Apex Global as Supplier -> Local Maharashtra Buyer (Intrastate: 27 -> 27)
                Invoice inv2 = Invoice.builder()
                                .invoiceNo("INV-2026-002")
                                .invoiceDate(LocalDate.of(2026, 5, 15))
                                .supplierGstin("27AABCA1234F1Z8")
                                .supplierTradeName("Apex Global Tech")
                                .receiverGstin("27AAACR5566K1Z9")
                                .receiverTradeName("Reliance Digital Systems")
                                .placeOfSupply("27")
                                .invoiceType("B2B")
                                .taxableValue(500000.0)
                                .ratePercent(18.0)
                                .igst(0.0)
                                .cgst(45000.0)
                                .sgst(45000.0)
                                .totalInvoiceValue(590000.0)
                                .hsnCode("8471")
                                .itemDescription("Enterprise Rack Servers & Storage Units")
                                .imsStatus("PENDING")
                                .returnPeriod("052026")
                                .financialYear("2026-27")
                                .build();

                // External Vendor supplying to Apex Global (Inward supply for Apex, gives Apex
                // ITC)
                Invoice inv3 = Invoice.builder()
                                .invoiceNo("DL-9844")
                                .invoiceDate(LocalDate.of(2026, 5, 6))
                                .supplierGstin("29AAACT9876E1Z1")
                                .supplierTradeName("Dell Computer India Pvt Ltd")
                                .receiverGstin("27AABCA1234F1Z8")
                                .receiverTradeName("Apex Global Tech")
                                .placeOfSupply("27")
                                .invoiceType("B2B")
                                .taxableValue(400000.0)
                                .ratePercent(18.0)
                                .igst(72000.0) // Interstate 29 -> 27
                                .cgst(0.0)
                                .sgst(0.0)
                                .totalInvoiceValue(472000.0)
                                .hsnCode("8471")
                                .itemDescription("Developer High Performance Laptops (10 units)")
                                .imsStatus("ACCEPTED")
                                .returnPeriod("052026")
                                .financialYear("2026-27")
                                .build();

                invoiceRepository.saveAll(List.of(inv1, inv2, inv3));
        }

        private void seedNotices() {
                Notice n1 = Notice.builder()
                                .din("20260527010000001A")
                                .gstin("27AABCA1234F1Z8")
                                .noticeType("DRC-01")
                                .referenceNo("ZA2705260001928")
                                .issueDate(LocalDate.of(2026, 4, 18))
                                .replyDueDate(LocalDate.of(2026, 5, 18))
                                .section("Section 73(1) of CGST Act, 2017")
                                .subject("Intimation of tax ascertained as being payable under Section 73(5)")
                                .description("Discrepancy noticed in ITC claimed in GSTR-3B vs auto-drafted GSTR-2B for FY 2024-25. Difference of ₹18,450 observed in IGST head.")
                                .demandAmount(18450.0)
                                .status("PENDING_REPLY")
                                .officerName("Shri R. K. Sharma (Assistant Commissioner, Range II)")
                                .jurisdiction("Mumbai South Commissionerate")
                                .build();

                noticeRepository.save(n1);
        }

        private void seedFilings() {
                ReturnFiling f1 = ReturnFiling.builder()
                                .arn("AA2704260018899")
                                .gstin("27AABCA1234F1Z8")
                                .returnType("GSTR1")
                                .returnPeriod("April 2026")
                                .financialYear("2026-27")
                                .filedDate(LocalDateTime.of(2026, 5, 9, 14, 30))
                                .status("FILED")
                                .verificationMode("EVC_OTP")
                                .totalOutwardTaxable(1250000.0)
                                .totalTaxLiability(225000.0)
                                .itcClaimed(0.0)
                                .taxPaidCash(0.0)
                                .taxPaidItc(0.0)
                                .build();

                ReturnFiling f2 = ReturnFiling.builder()
                                .arn("AA2704260024411")
                                .gstin("27AABCA1234F1Z8")
                                .returnType("GSTR3B")
                                .returnPeriod("April 2026")
                                .financialYear("2026-27")
                                .filedDate(LocalDateTime.of(2026, 5, 18, 17, 12))
                                .status("FILED")
                                .verificationMode("DSC")
                                .totalOutwardTaxable(1250000.0)
                                .totalTaxLiability(225000.0)
                                .itcClaimed(180000.0)
                                .taxPaidCash(45000.0)
                                .taxPaidItc(180000.0)
                                .build();

                returnFilingRepository.saveAll(List.of(f1, f2));
        }

        public void seedOrUpdateImsInvoices() {
                List<Invoice> allExisting = invoiceRepository.findAll();
                for (Invoice inv : allExisting) {
                        String p = inv.getReturnPeriod();
                        boolean isOct = p != null && (p.toLowerCase().contains("oct") || p.contains("102026"));
                        if (inv.getGstr1Filed() == null || !isOct) {
                                inv.setGstr1Filed(!isOct);
                        }
                        if (Boolean.TRUE.equals(inv.getGstr1Filed())) {
                                if (inv.getFilingDate() == null || LocalDate.of(2026, 10, 10).equals(inv.getFilingDate())) {
                                        inv.setFilingDate(isOct ? LocalDate.now() : LocalDate.of(2026, 10, 11));
                                }
                        }
                        if (inv.getSource() == null || inv.getSource().isBlank() || "Portal / Manual".equalsIgnoreCase(inv.getSource())) {
                                String typeStr = inv.getInvoiceType() != null ? inv.getInvoiceType().toUpperCase() : "B2B";
                                if (typeStr.contains("ISD")) {
                                        inv.setSource("GSTR-6");
                                } else if (typeStr.contains("IMP") || typeStr.contains("ICEGATE")) {
                                        inv.setSource("ICEGATE");
                                } else if (typeStr.contains("ECO")) {
                                        inv.setSource("ECO");
                                } else {
                                        inv.setSource("GSTR-1/IFF");
                                }
                        }
                        invoiceRepository.save(inv);
                }

                List<Invoice> bharatInvoices = invoiceRepository.findByReceiverGstinIgnoreCase("07ABCDE5678G1Z2");
                for (Invoice inv : bharatInvoices) {
                        if ("INV-2026-001".equalsIgnoreCase(inv.getInvoiceNo())) {
                                inv.setReturnPeriod("092026");
                                inv.setInvoiceDate(LocalDate.of(2026, 9, 15));
                                inv.setGstr1Filed(true);
                                inv.setFilingDate(LocalDate.of(2026, 10, 11));
                                invoiceRepository.save(inv);
                        }
                }

                List<Invoice> rtcompuInvoices = invoiceRepository.findBySupplierGstinIgnoreCase("29AAMCR7373N1ZC");
                for (Invoice inv : rtcompuInvoices) {
                        if ("TN262722688".equalsIgnoreCase(inv.getInvoiceNo())) {
                                inv.setReturnPeriod("102026");
                                inv.setInvoiceDate(LocalDate.of(2026, 10, 10));
                                invoiceRepository.save(inv);
                        }
                }

                String gncsGstin = "37AAICG1062F1ZT";
                List<Invoice> gncsInvoices = invoiceRepository.findByReceiverGstinIgnoreCase(gncsGstin);
                if (gncsInvoices.isEmpty()) {
                        log.info("Seeding 11 inward B2B IMS invoices for buyer '{}' (GNCS PRIVATE LIMITED)...",
                                        gncsGstin);
                        List<Invoice> list = List.of(
                                        Invoice.builder()
                                                        .invoiceNo("FEC-27-09-001165")
                                                        .invoiceDate(LocalDate.of(2026, 9, 30))
                                                        .supplierGstin("09AAHCB8510A1Z1")
                                                        .supplierTradeName("BUNCH MICROTECHNOLOGIES PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(170.96)
                                                        .ratePercent(18.0)
                                                        .igst(30.77)
                                                        .cgst(0.0)
                                                        .sgst(0.0)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(201.73)
                                                        .hsnCode("998313")
                                                        .itemDescription("Microtechnologies SaaS Subscription")
                                                        .source("GSTR-1/IFF")
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("092026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("2106/26/S-8198")
                                                        .invoiceDate(LocalDate.of(2026, 9, 21))
                                                        .supplierGstin("37AAFCE1683D1ZR")
                                                        .supplierTradeName("Bajaj Electronics and Kitchen stories")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(70847.46)
                                                        .ratePercent(18.0)
                                                        .igst(0.0)
                                                        .cgst(6376.27)
                                                        .sgst(6376.27)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(83600.00)
                                                        .hsnCode("8418")
                                                        .itemDescription("Commercial Air Conditioners & Appliances")
                                                        .source("GSTR-1/IFF")
                                                        .imsStatus("ACCEPTED")
                                                        .returnPeriod("092026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("5696342623")
                                                        .invoiceDate(LocalDate.of(2026, 9, 30))
                                                        .supplierGstin("06AACCG0527D1Z8")
                                                        .supplierTradeName("GOOGLE INDIA PVT LTD")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(650.00)
                                                        .ratePercent(18.0)
                                                        .igst(117.00)
                                                        .cgst(0.0)
                                                        .sgst(0.0)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(767.00)
                                                        .hsnCode("998314")
                                                        .itemDescription("Google Workspace Enterprise Monthly")
                                                        .source("GSTR-1/IFF")
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("092026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("AP-B1-165536761")
                                                        .invoiceDate(LocalDate.of(2026, 9, 1))
                                                        .supplierGstin("37AACCA8907B1ZX")
                                                        .supplierTradeName("ATRIA CONVERGENCE TECHNOLOGIES LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(3699.30)
                                                        .ratePercent(18.0)
                                                        .igst(0.0)
                                                        .cgst(332.94)
                                                        .sgst(332.94)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(4365.17)
                                                        .hsnCode("998422")
                                                        .itemDescription("High Speed Dedicated Leased Line Internet")
                                                        .source("GSTR-1/IFF")
                                                        .imsStatus("ACCEPTED")
                                                        .returnPeriod("092026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("T39E14426900052")
                                                        .invoiceDate(LocalDate.of(2026, 10, 21))
                                                        .supplierGstin("37AABCR1718E1ZO")
                                                        .supplierTradeName("RELIANCE RETAIL LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(105923.72)
                                                        .ratePercent(18.0)
                                                        .igst(0.0)
                                                        .cgst(9533.14)
                                                        .sgst(9533.14)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(124990.00)
                                                        .hsnCode("8471")
                                                        .itemDescription("Enterprise Computing Workstations")
                                                        .source("E-Invoice")
                                                        .irn("b6d8f6fcc1e117f48bbe495a3824fe1bfa8fd8140f65daba16eb47edf400a931")
                                                        .irnDate(LocalDate.of(2026, 10, 21))
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("102026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("LBAAAMR270004322")
                                                        .invoiceDate(LocalDate.of(2026, 10, 8))
                                                        .supplierGstin("37AAICC4863G1ZG")
                                                        .supplierTradeName("CIGFIL RETAIL PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(253.38)
                                                        .ratePercent(18.0)
                                                        .igst(0.0)
                                                        .cgst(22.81)
                                                        .sgst(22.81)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(299.00)
                                                        .hsnCode("4820")
                                                        .itemDescription("Office Stationery Supplies")
                                                        .source("E-Invoice")
                                                        .irn("625aaeff5341c5352fe01a4ca5adb2e2db72777d07294348c3f91d0e8a8b4adb")
                                                        .irnDate(LocalDate.of(2026, 10, 8))
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("102026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("LIAS95J270000058")
                                                        .invoiceDate(LocalDate.of(2026, 10, 8))
                                                        .supplierGstin("37AAICC4863G1ZG")
                                                        .supplierTradeName("CIGFIL RETAIL PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(71535.60)
                                                        .ratePercent(18.0)
                                                        .igst(0.0)
                                                        .cgst(6438.20)
                                                        .sgst(6438.20)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(84412.00)
                                                        .hsnCode("8471")
                                                        .itemDescription("Workstation Units and Monitored Displays")
                                                        .source("E-Invoice")
                                                        .irn("fb223b20735ee7231c866583911473157b9e383067f54aa82e84f079434870bb")
                                                        .irnDate(LocalDate.of(2026, 10, 8))
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("102026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("NBAEM27000258065")
                                                        .invoiceDate(LocalDate.of(2026, 10, 9))
                                                        .supplierGstin("37AABCF8078M1Z0")
                                                        .supplierTradeName("FLIPKART INDIA PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(497.46)
                                                        .ratePercent(18.0)
                                                        .igst(0.0)
                                                        .cgst(44.77)
                                                        .sgst(44.77)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(587.00)
                                                        .hsnCode("8504")
                                                        .itemDescription("Power Backup Adapters")
                                                        .source("E-Invoice")
                                                        .irn("89460d7bc2c2bff6d86021215c7681aeed6b356e34007800b0a64895db4e0497")
                                                        .irnDate(LocalDate.of(2026, 10, 9))
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("102026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("WA26272289")
                                                        .invoiceDate(LocalDate.of(2026, 10, 6))
                                                        .supplierGstin("29AAMCR7373N1ZC")
                                                        .supplierTradeName("RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(880.00)
                                                        .ratePercent(18.0)
                                                        .igst(158.40)
                                                        .cgst(0.0)
                                                        .sgst(0.0)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(1038.00)
                                                        .hsnCode("8471")
                                                        .itemDescription("Networking Cables and Terminal Connectors")
                                                        .source("E-Invoice")
                                                        .irn("0b1afd2c87779c9f5ca1d7b7c47a961b13edcacca64558be948a24cca75aa7e8")
                                                        .irnDate(LocalDate.of(2026, 10, 7))
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("102026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("TDP-260169")
                                                        .invoiceDate(LocalDate.of(2026, 9, 18))
                                                        .supplierGstin("07AALCM2911N1Z6")
                                                        .supplierTradeName(
                                                                        "MISHMASH EDUCATION SERVICES PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(7999.15)
                                                        .ratePercent(18.0)
                                                        .igst(1439.85)
                                                        .cgst(0.0)
                                                        .sgst(0.0)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(9439.00)
                                                        .hsnCode("9992")
                                                        .itemDescription("Staff Skill Training Programs")
                                                        .source("GSTR-1/IFF")
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("092026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("TN262722688")
                                                        .invoiceDate(LocalDate.of(2026, 10, 10))
                                                        .supplierGstin("29AAMCR7373N1ZC")
                                                        .supplierTradeName("RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(8100.00)
                                                        .ratePercent(18.0)
                                                        .igst(1458.00)
                                                        .cgst(0.0)
                                                        .sgst(0.0)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(9558.00)
                                                        .hsnCode("8471")
                                                        .itemDescription("Server RAM Upgrades")
                                                        .source("GSTR-1/IFF")
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("102026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("TPI262705675")
                                                        .invoiceDate(LocalDate.of(2026, 9, 30))
                                                        .supplierGstin("29AAMCR7373N1ZC")
                                                        .supplierTradeName("RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(19800.00)
                                                        .ratePercent(18.0)
                                                        .igst(3564.00)
                                                        .cgst(0.0)
                                                        .sgst(0.0)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(23364.00)
                                                        .hsnCode("8471")
                                                        .itemDescription("Core Switch Network Modules")
                                                        .source("GSTR-1/IFF")
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("092026")
                                                        .financialYear("2026-27")
                                                        .build(),
                                        Invoice.builder()
                                                        .invoiceNo("TPI262702682")
                                                        .invoiceDate(LocalDate.of(2026, 9, 25))
                                                        .supplierGstin("29AAMCR7373N1ZC")
                                                        .supplierTradeName("RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED")
                                                        .receiverGstin(gncsGstin)
                                                        .receiverTradeName("GNCS PRIVATE LIMITED")
                                                        .placeOfSupply("37")
                                                        .invoiceType("B2B")
                                                        .taxableValue(19800.00)
                                                        .ratePercent(18.0)
                                                        .igst(3564.00)
                                                        .cgst(0.0)
                                                        .sgst(0.0)
                                                        .cess(0.0)
                                                        .totalInvoiceValue(23364.00)
                                                        .hsnCode("8471")
                                                        .itemDescription("Access Points & Controller")
                                                        .source("GSTR-1/IFF")
                                                        .imsStatus("NO_ACTION")
                                                        .returnPeriod("092026")
                                                        .financialYear("2026-27")
                                                        .build());
                        invoiceRepository.saveAll(list);
                        log.info("Seeded 11 inward B2B IMS invoices successfully for GNCS.");
                }
        }

        public void seedOrUpdateEducationalTaxpayersAndGstr1() {
                log.info("Ensuring all 3 educational taxpayers and complete GSTR-1 filing records are updated in database...");

                // 1. Taxpayer 1: Apex Global Tech Solutions Private Limited (27AABCA1234F1Z8,
                // Maharashtra)
                Taxpayer t1 = taxpayerRepository.findByGstinIgnoreCase("27AABCA1234F1Z8")
                                .orElseGet(() -> Taxpayer.builder().gstin("27AABCA1234F1Z8").build());
                t1.setLegalName("Apex Global Tech Solutions Private Limited");
                t1.setTradeName("Apex Global Tech");
                t1.setPan("AABCA1234F");
                t1.setConstitution("Private Limited Company");
                t1.setRegDate(LocalDate.of(2017, 7, 1));
                t1.setStatus("Active");
                t1.setTaxpayerType("Regular");
                t1.setStateCode("27");
                t1.setStateName("Maharashtra");
                t1.setDistrict("Mumbai");
                t1.setPanCreationDate("14/05/2012");
                t1.setCenterJurisdiction("Commissionerate Mumbai South, Division V, Range II");
                t1.setStateJurisdiction("Large Taxpayer Unit, LTU-1, Maharashtra");
                t1.setAddress("Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai - 400013");
                t1.setPincode("400013");
                t1.setEmail("compliance@apextech.in");
                t1.setMobile("9820012345");
                t1.setAnnualAggregateTurnover(185000000.0);
                t1.setNatureOfBusiness("IT Software Development & Digital Services");
                taxpayerRepository.save(t1);

                // 2. Taxpayer 2: Bharat Retail Enterprises LLP (07ABCDE5678G1Z2, Delhi)
                Taxpayer t2 = taxpayerRepository.findByGstinIgnoreCase("07ABCDE5678G1Z2")
                                .orElseGet(() -> Taxpayer.builder().gstin("07ABCDE5678G1Z2").build());
                t2.setLegalName("Bharat Retail Enterprises LLP");
                t2.setTradeName("Bharat Retail");
                t2.setPan("ABCDE5678G");
                t2.setConstitution("Limited Liability Partnership");
                t2.setRegDate(LocalDate.of(2018, 4, 15));
                t2.setStatus("Active");
                t2.setTaxpayerType("Regular");
                t2.setStateCode("07");
                t2.setStateName("Delhi");
                t2.setDistrict("New Delhi");
                t2.setPanCreationDate("20/09/2015");
                t2.setCenterJurisdiction("Delhi Central, Division 3, Range 14");
                t2.setStateJurisdiction("Ward 64, Zone 5, New Delhi");
                t2.setAddress("Shop 42-45, Connaught Place Outer Circle, New Delhi - 110001");
                t2.setPincode("110001");
                t2.setEmail("accounts@bharatretail.com");
                t2.setMobile("9811122334");
                t2.setAnnualAggregateTurnover(32000000.0);
                t2.setNatureOfBusiness("Wholesale & Retail Trading of Electronics and Consumer Goods");
                taxpayerRepository.save(t2);

                // 3. Taxpayer 3: Kalyan Sweets and Traders (29AADCK9988H1Z4, Karnataka)
                // Must be Regular for GSTR-1 filing
                Taxpayer t3 = taxpayerRepository.findByGstinIgnoreCase("29AADCK9988H1Z4")
                                .orElseGet(() -> Taxpayer.builder().gstin("29AADCK9988H1Z4").build());
                t3.setLegalName("Kalyan Sweets and Traders");
                t3.setTradeName("Kalyan Sweets");
                t3.setPan("AADCK9988H");
                t3.setConstitution("Proprietorship");
                t3.setRegDate(LocalDate.of(2019, 8, 20));
                t3.setStatus("Active");
                t3.setTaxpayerType("Regular"); // Updated to Regular
                t3.setStateCode("29");
                t3.setStateName("Karnataka");
                t3.setDistrict("Bengaluru");
                t3.setPanCreationDate("18/03/2016");
                t3.setCenterJurisdiction("Bengaluru South, Division 4, Range 8");
                t3.setStateJurisdiction("LGSTO 045, Bengaluru");
                t3.setAddress("No. 88, Commercial Street, Tasker Town, Shivajinagar, Bengaluru - 560001");
                t3.setPincode("560001");
                t3.setEmail("contact@kalyansweets.in");
                t3.setMobile("9845098765");
                t3.setAnnualAggregateTurnover(12500000.0);
                t3.setNatureOfBusiness("Retail & Wholesale Food Products");
                taxpayerRepository.save(t3);

                // Ensure Ledgers exist with credit balances
                ensureLedger("27AABCA1234F1Z8", 75000.0, 25000.0, 25000.0, 240000.0, 120000.0, 120000.0);
                ensureLedger("07ABCDE5678G1Z2", 20000.0, 15000.0, 15000.0, 95000.0, 48000.0, 48000.0);
                ensureLedger("29AADCK9988H1Z4", 25000.0, 12000.0, 12000.0, 60000.0, 30000.0, 30000.0);
                ensureLedger("37AAICG1062F1ZT", 150000.0, 50000.0, 50000.0, 500000.0, 250000.0, 250000.0);

                // Seed ReturnFilings history (April to September 2026) for all taxpayers
                seedFilingHistory("27AABCA1234F1Z8", "27", 1250000.0, 225000.0);
                seedFilingHistory("07ABCDE5678G1Z2", "07", 850000.0, 153000.0);
                seedFilingHistory("29AADCK9988H1Z4", "29", 420000.0, 21000.0);
                seedFilingHistory("37AAICG1062F1ZT", "37", 3500000.0, 630000.0);

                // Seed GSTR-1 October 2026 records for Taxpayer 1: Apex Global Tech Solutions
                seedApexGstr1October();

                // Seed GSTR-1 October 2026 records for Taxpayer 2: Bharat Retail Enterprises
                seedBharatGstr1October();

                // Seed GSTR-1 October 2026 records for Taxpayer 3: Kalyan Sweets and Traders
                seedKalyanGstr1October();

                log.info("Finished seeding GSTR-1 filing records for all 4 taxpayers successfully.");
        }

        private void ensureLedger(String gstin, double cashIgst, double cashCgst, double cashSgst, double crIgst,
                        double crCgst, double crSgst) {
                Ledger ledger = ledgerRepository.findByGstinIgnoreCase(gstin)
                                .orElseGet(() -> Ledger.builder().gstin(gstin).build());
                ledger.setGstin(gstin);
                ledger.setCashLedger(Ledger.CashLedger.builder()
                                .igst(Ledger.HeadBreakdown.builder().tax(cashIgst).interest(0.0).penalty(0.0).fees(0.0)
                                                .others(0.0).build())
                                .cgst(Ledger.HeadBreakdown.builder().tax(cashCgst).interest(0.0).penalty(0.0).fees(0.0)
                                                .others(0.0).build())
                                .sgst(Ledger.HeadBreakdown.builder().tax(cashSgst).interest(0.0).penalty(0.0).fees(0.0)
                                                .others(0.0).build())
                                .cess(Ledger.HeadBreakdown.builder().tax(0.0).interest(0.0).penalty(0.0).fees(0.0)
                                                .others(0.0).build())
                                .build());
                ledger.setCreditLedger(Ledger.CreditLedger.builder()
                                .igst(crIgst)
                                .cgst(crCgst)
                                .sgst(crSgst)
                                .cess(0.0)
                                .build());
                ledger.setLiabilityRegister(Ledger.LiabilityRegister.builder()
                                .igst(0.0).cgst(0.0).sgst(0.0).cess(0.0).build());
                ledger.setUpdatedAt(LocalDateTime.now());
                ledgerRepository.save(ledger);
        }

        private void seedFilingHistory(String gstin, String stateCode, double avgTaxable, double avgTax) {
                String[] months = { "April 2026", "May 2026", "June 2026", "July 2026", "August 2026",
                                "September 2026" };
                String[] monthCodes = { "0426", "0526", "0626", "0726", "0826", "0926" };

                for (int i = 0; i < months.length; i++) {
                        String month = months[i];
                        String mCode = monthCodes[i];

                        // GSTR-1
                        List<ReturnFiling> existing = returnFilingRepository.findByGstinIgnoreCaseAndReturnPeriod(gstin,
                                        month);
                        boolean hasGstr1 = existing.stream().anyMatch(f -> "GSTR1".equalsIgnoreCase(f.getReturnType())
                                        || "GSTR-1".equalsIgnoreCase(f.getReturnType()));
                        if (!hasGstr1) {
                                String arn1 = "AA" + stateCode + mCode + String.format("%07d", 100000 + (i * 12345));
                                returnFilingRepository.save(ReturnFiling.builder()
                                                .arn(arn1)
                                                .gstin(gstin)
                                                .returnType("GSTR1")
                                                .returnPeriod(month)
                                                .financialYear("2026-27")
                                                .filedDate(LocalDateTime.of(2026, 4 + i + 1, 10, 14, 30))
                                                .status("FILED")
                                                .verificationMode("EVC_OTP")
                                                .totalOutwardTaxable(avgTaxable + (i * 20000.0))
                                                .totalTaxLiability(avgTax + (i * 3600.0))
                                                .itcClaimed(0.0)
                                                .taxPaidCash(0.0)
                                                .taxPaidItc(0.0)
                                                .build());
                        }

                        // GSTR-3B
                        boolean hasGstr3b = existing.stream().anyMatch(f -> "GSTR3B".equalsIgnoreCase(f.getReturnType())
                                        || "GSTR-3B".equalsIgnoreCase(f.getReturnType()));
                        if (!hasGstr3b) {
                                String arn3b = "AA" + stateCode + mCode + String.format("%07d", 500000 + (i * 12345));
                                returnFilingRepository.save(ReturnFiling.builder()
                                                .arn(arn3b)
                                                .gstin(gstin)
                                                .returnType("GSTR3B")
                                                .returnPeriod(month)
                                                .financialYear("2026-27")
                                                .filedDate(LocalDateTime.of(2026, 4 + i + 1, 18, 16, 45))
                                                .status("FILED")
                                                .verificationMode("DSC")
                                                .totalOutwardTaxable(avgTaxable + (i * 20000.0))
                                                .totalTaxLiability(avgTax + (i * 3600.0))
                                                .itcClaimed((avgTax + (i * 3600.0)) * 0.8)
                                                .taxPaidCash((avgTax + (i * 3600.0)) * 0.2)
                                                .taxPaidItc((avgTax + (i * 3600.0)) * 0.8)
                                                .build());
                        }
                }
        }

        private void seedApexGstr1October() {
                // User creates and files records dynamically; no auto-seeded other records
        }

        private void seedBharatGstr1October() {
                String gstin = "07ABCDE5678G1Z2";
                String tradeName = "Bharat Retail";

                // B2B 1: Delhi Metro Tech Traders - Invoice BR-2627-001
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("BR-2627-001")
                                .invoiceDate(LocalDate.of(2026, 10, 3))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .receiverGstin("07AABCT2345K1Z1")
                                .receiverTradeName("DELHI METRO TECH TRADERS")
                                .nameAsInMaster("DELHI METRO TECH TRADERS")
                                .placeOfSupply("07")
                                .invoiceType("B2B")
                                .supplyType("Intra-State")
                                .taxableValue(150000.0)
                                .ratePercent(18.0)
                                .cgst(13500.0)
                                .sgst(13500.0)
                                .igst(0.0)
                                .cess(0.0)
                                .totalInvoiceValue(177000.0)
                                .hsnCode("8517")
                                .itemDescription("Smartphones & Cellular Apparatus Batch 1")
                                .imsStatus("Processed with Error")
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // B2B 2: Delhi Metro Tech Traders - Invoice BR-2627-002
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("BR-2627-002")
                                .invoiceDate(LocalDate.of(2026, 10, 8))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .receiverGstin("07AABCT2345K1Z1")
                                .receiverTradeName("DELHI METRO TECH TRADERS")
                                .nameAsInMaster("DELHI METRO TECH TRADERS")
                                .placeOfSupply("07")
                                .invoiceType("B2B")
                                .supplyType("Intra-State")
                                .taxableValue(120000.0)
                                .ratePercent(18.0)
                                .cgst(10800.0)
                                .sgst(10800.0)
                                .igst(0.0)
                                .cess(0.0)
                                .totalInvoiceValue(141600.0)
                                .hsnCode("8517")
                                .itemDescription("Wireless Headsets and Fast Chargers")
                                .imsStatus("Processed with Error")
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // B2B 3: Haryana Digital Stores
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("BR-2627-003")
                                .invoiceDate(LocalDate.of(2026, 10, 14))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .receiverGstin("06AAACH7788M1Z3")
                                .receiverTradeName("HARYANA DIGITAL STORES")
                                .nameAsInMaster("HARYANA DIGITAL STORES")
                                .placeOfSupply("06")
                                .invoiceType("B2B")
                                .supplyType("Inter-State")
                                .taxableValue(200000.0)
                                .ratePercent(18.0)
                                .igst(36000.0)
                                .cgst(0.0)
                                .sgst(0.0)
                                .cess(0.0)
                                .totalInvoiceValue(236000.0)
                                .hsnCode("8471")
                                .itemDescription("Point of Sale Hardware Terminals")
                                .imsStatus("ACCEPTED")
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // B2CL
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("BR-B2CL-01")
                                .invoiceDate(LocalDate.of(2026, 10, 10))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .posCode("08")
                                .placeOfSupply("08-Rajasthan")
                                .invoiceType("B2C_LARGE")
                                .supplyType("Inter-State")
                                .taxableValue(300000.0)
                                .ratePercent(18.0)
                                .igst(54000.0)
                                .totalInvoiceValue(354000.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // B2CS
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("BR-B2CS-01")
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .invoiceType("B2C_SMALL")
                                .placeOfSupply("07-Delhi")
                                .supplyType("Intra-State")
                                .taxableValue(95000.0)
                                .ratePercent(18.0)
                                .cgst(8550.0)
                                .sgst(8550.0)
                                .totalInvoiceValue(112100.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("BR-B2CS-02")
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .invoiceType("B2C_SMALL")
                                .placeOfSupply("06-Haryana")
                                .supplyType("Inter-State")
                                .taxableValue(60000.0)
                                .ratePercent(18.0)
                                .igst(10800.0)
                                .totalInvoiceValue(70800.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // CDNR
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("BR-CRN-001")
                                .noteNumber("BR-CRN-001")
                                .invoiceDate(LocalDate.of(2026, 10, 19))
                                .noteDate(LocalDate.of(2026, 10, 19))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .receiverGstin("07AABCT2345K1Z1")
                                .receiverTradeName("DELHI METRO TECH TRADERS")
                                .noteType("Credit Note")
                                .invoiceType("CDNR")
                                .supplyType("Intra-State")
                                .placeOfSupply("07")
                                .taxableValue(10000.0)
                                .ratePercent(18.0)
                                .cgst(900.0)
                                .sgst(900.0)
                                .totalInvoiceValue(11800.0)
                                .noteValue(11800.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // CDNUR
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("BR-CDU-001")
                                .noteNumber("BR-CDU-001")
                                .invoiceDate(LocalDate.of(2026, 10, 21))
                                .noteDate(LocalDate.of(2026, 10, 21))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .posCode("08")
                                .posName("Rajasthan")
                                .placeOfSupply("08-Rajasthan")
                                .cdnurType("B2CL")
                                .noteType("Credit Note")
                                .invoiceType("CDNUR")
                                .supplyType("Inter-State")
                                .taxableValue(15000.0)
                                .ratePercent(18.0)
                                .igst(2700.0)
                                .totalInvoiceValue(17700.0)
                                .noteValue(17700.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // HSN
                seedHsn(gstin, "102026", "8517", "Smartphones & Mobile Devices", "NOS", 20.0, 270000.0, 18.0, 0.0,
                                24300.0, 24300.0, 48600.0, "B2B");
                seedHsn(gstin, "102026", "8471", "POS Billing Terminals", "NOS", 8.0, 200000.0, 18.0, 36000.0, 0.0, 0.0,
                                36000.0, "B2B");

                // Docs
                seedDocs(gstin, "102026", 1, "Invoices for outward supply", "BR/001", "BR/004", 4, 0, 4);
                seedDocs(gstin, "102026", 2, "Credit Note", "BR-CRN/001", "BR-CRN/001", 1, 0, 1);
        }

        private void seedKalyanGstr1October() {
                String gstin = "29AADCK9988H1Z4";
                String tradeName = "Kalyan Sweets";

                // B2B 1: Bangalore Sweets Distributors - Invoice KS-2627-101
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("KS-2627-101")
                                .invoiceDate(LocalDate.of(2026, 10, 2))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .receiverGstin("29AAACG1234H1Z5")
                                .receiverTradeName("BANGALORE SWEETS DISTRIBUTORS")
                                .nameAsInMaster("BANGALORE SWEETS DISTRIBUTORS")
                                .placeOfSupply("29")
                                .invoiceType("B2B")
                                .supplyType("Intra-State")
                                .taxableValue(80000.0)
                                .ratePercent(5.0)
                                .cgst(2000.0)
                                .sgst(2000.0)
                                .igst(0.0)
                                .cess(0.0)
                                .totalInvoiceValue(84000.0)
                                .hsnCode("2106")
                                .itemDescription("Traditional Mysore Pak & Kaju Katli")
                                .imsStatus("Processed with Error")
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // B2B 2: Bangalore Sweets Distributors - Invoice KS-2627-102
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("KS-2627-102")
                                .invoiceDate(LocalDate.of(2026, 10, 6))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .receiverGstin("29AAACG1234H1Z5")
                                .receiverTradeName("BANGALORE SWEETS DISTRIBUTORS")
                                .nameAsInMaster("BANGALORE SWEETS DISTRIBUTORS")
                                .placeOfSupply("29")
                                .invoiceType("B2B")
                                .supplyType("Intra-State")
                                .taxableValue(60000.0)
                                .ratePercent(5.0)
                                .cgst(1500.0)
                                .sgst(1500.0)
                                .igst(0.0)
                                .cess(0.0)
                                .totalInvoiceValue(63000.0)
                                .hsnCode("2106")
                                .itemDescription("Festive Dry Fruit Sweets Box")
                                .imsStatus("Processed with Error")
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // B2B 3: Chennai Confectionery Mart
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("KS-2627-103")
                                .invoiceDate(LocalDate.of(2026, 10, 11))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .receiverGstin("33AAACK4567J1Z8")
                                .receiverTradeName("CHENNAI CONFECTIONERY MART")
                                .nameAsInMaster("CHENNAI CONFECTIONERY MART")
                                .placeOfSupply("33")
                                .invoiceType("B2B")
                                .supplyType("Inter-State")
                                .taxableValue(140000.0)
                                .ratePercent(5.0)
                                .igst(7000.0)
                                .cgst(0.0)
                                .sgst(0.0)
                                .cess(0.0)
                                .totalInvoiceValue(147000.0)
                                .hsnCode("2106")
                                .itemDescription("Special Halwa & Ladoo Consignment")
                                .imsStatus("ACCEPTED")
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // B2CL
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("KS-B2CL-01")
                                .invoiceDate(LocalDate.of(2026, 10, 9))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .posCode("32")
                                .placeOfSupply("32-Kerala")
                                .invoiceType("B2C_LARGE")
                                .supplyType("Inter-State")
                                .taxableValue(260000.0)
                                .ratePercent(5.0)
                                .igst(13000.0)
                                .totalInvoiceValue(273000.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // B2CS
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("KS-B2CS-01")
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .invoiceType("B2C_SMALL")
                                .placeOfSupply("29-Karnataka")
                                .supplyType("Intra-State")
                                .taxableValue(150000.0)
                                .ratePercent(5.0)
                                .cgst(3750.0)
                                .sgst(3750.0)
                                .totalInvoiceValue(157500.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("KS-B2CS-02")
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .invoiceType("B2C_SMALL")
                                .placeOfSupply("33-Tamil Nadu")
                                .supplyType("Inter-State")
                                .taxableValue(50000.0)
                                .ratePercent(5.0)
                                .igst(2500.0)
                                .totalInvoiceValue(52500.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // CDNR
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("KS-CRN-001")
                                .noteNumber("KS-CRN-001")
                                .invoiceDate(LocalDate.of(2026, 10, 18))
                                .noteDate(LocalDate.of(2026, 10, 18))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .receiverGstin("29AAACG1234H1Z5")
                                .receiverTradeName("BANGALORE SWEETS DISTRIBUTORS")
                                .noteType("Credit Note")
                                .invoiceType("CDNR")
                                .supplyType("Intra-State")
                                .placeOfSupply("29")
                                .taxableValue(5000.0)
                                .ratePercent(5.0)
                                .cgst(125.0)
                                .sgst(125.0)
                                .totalInvoiceValue(5250.0)
                                .noteValue(5250.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // CDNUR
                saveOrUpdateInvoice(Invoice.builder()
                                .invoiceNo("KS-CDU-001")
                                .noteNumber("KS-CDU-001")
                                .invoiceDate(LocalDate.of(2026, 10, 20))
                                .noteDate(LocalDate.of(2026, 10, 20))
                                .supplierGstin(gstin)
                                .supplierTradeName(tradeName)
                                .posCode("32")
                                .posName("Kerala")
                                .placeOfSupply("32-Kerala")
                                .cdnurType("B2CL")
                                .noteType("Credit Note")
                                .invoiceType("CDNUR")
                                .supplyType("Inter-State")
                                .taxableValue(10000.0)
                                .ratePercent(5.0)
                                .igst(500.0)
                                .totalInvoiceValue(10500.0)
                                .noteValue(10500.0)
                                .returnPeriod("102026")
                                .financialYear("2026-27")
                                .build());

                // HSN
                seedHsn(gstin, "102026", "2106", "Traditional Indian Sweets & Confectionery", "KGS", 450.0, 280000.0,
                                5.0, 7000.0, 3500.0, 3500.0, 14000.0, "B2B");

                // Docs
                seedDocs(gstin, "102026", 1, "Invoices for outward supply", "KS/101", "KS/104", 4, 0, 4);
                seedDocs(gstin, "102026", 2, "Credit Note", "KS-CRN/001", "KS-CRN/001", 1, 0, 1);
        }

        private void saveOrUpdateInvoice(Invoice inv) {
                if (inv == null || inv.getSupplierGstin() == null || inv.getInvoiceNo() == null)
                        return;
                if (inv.getGstr1Filed() == null) {
                        inv.setGstr1Filed(true);
                }
                if (Boolean.TRUE.equals(inv.getGstr1Filed()) && inv.getFilingDate() == null) {
                        String p = inv.getReturnPeriod();
                        boolean isOct = p != null && (p.toLowerCase().contains("oct") || p.contains("102026"));
                        inv.setFilingDate(isOct ? LocalDate.now() : LocalDate.of(2026, 10, 11));
                }
                if (inv.getSource() == null || inv.getSource().isBlank() || "Portal / Manual".equalsIgnoreCase(inv.getSource())) {
                        String typeStr = inv.getInvoiceType() != null ? inv.getInvoiceType().toUpperCase() : "B2B";
                        if (typeStr.contains("ISD")) {
                                inv.setSource("GSTR-6");
                        } else if (typeStr.contains("IMP") || typeStr.contains("ICEGATE")) {
                                inv.setSource("ICEGATE");
                        } else if (typeStr.contains("ECO")) {
                                inv.setSource("ECO");
                        } else {
                                inv.setSource("GSTR-1/IFF");
                        }
                }
                List<Invoice> existing = invoiceRepository.findBySupplierGstinIgnoreCase(inv.getSupplierGstin());
                Invoice match = existing.stream()
                                .filter(i -> inv.getInvoiceNo().equalsIgnoreCase(i.getInvoiceNo()))
                                .findFirst()
                                .orElse(null);

                if (match != null) {
                        inv.setId(match.getId());
                }
                invoiceRepository.save(inv);
        }

        private void seedHsn(String gstin, String period, String code, String desc, String uqc, double qty,
                        double taxable, double rate, double igst, double cgst, double sgst, double totalTax,
                        String type) {
                List<HsnSummary> list = hsnSummaryRepository.findBySupplierGstinIgnoreCaseAndReturnPeriod(gstin,
                                period);
                boolean exists = list.stream().anyMatch(h -> code.equalsIgnoreCase(h.getHsnCode()));
                if (!exists) {
                        hsnSummaryRepository.save(HsnSummary.builder()
                                        .supplierGstin(gstin)
                                        .returnPeriod(period)
                                        .financialYear("2026-27")
                                        .hsnCode(code)
                                        .description(desc)
                                        .uqc(uqc)
                                        .totalQuantity(qty)
                                        .totalTaxableValue(taxable)
                                        .ratePercent(rate)
                                        .igst(igst)
                                        .cgst(cgst)
                                        .sgst(sgst)
                                        .cess(0.0)
                                        .totalTax(totalTax)
                                        .hsnType(type)
                                        .build());
                }
        }

        private void seedDocs(String gstin, String period, int catId, String name, String from, String to, int total,
                        int cancel, int net) {
                List<DocumentIssued> docs = documentIssuedRepository.findBySupplierGstinAndReturnPeriod(gstin, period);
                boolean exists = docs.stream().anyMatch(d -> d.getCategoryId() != null && d.getCategoryId() == catId);
                if (!exists) {
                        documentIssuedRepository.save(DocumentIssued.builder()
                                        .supplierGstin(gstin)
                                        .returnPeriod(period)
                                        .financialYear("2026-27")
                                        .categoryId(catId)
                                        .categoryTitle(name)
                                        .serialNo(1)
                                        .fromSerialNo(from)
                                        .toSerialNo(to)
                                        .totalNumber(total)
                                        .cancelled(cancel)
                                        .netIssued(net)
                                        .build());
                }
        }

        private void seedPaymentConfiguration() {
                if (paymentMethodConfigRepository.count() == 0) {
                        log.info("Seeding dynamic payment method configurations into MongoDB...");
                        paymentMethodConfigRepository.saveAll(List.of(
                                        PaymentMethodConfig.builder()
                                                        .methodCode("PREFERRED_BANKS")
                                                        .displayName("Preferred Banks")
                                                        .icon("bi-building-fill")
                                                        .selectionTitle("Preferred Bank")
                                                        .hasTransactionChargesLink(false)
                                                        .transactionChargesUrl(null)
                                                        .termsRequired(true)
                                                        .termsText("I agree to the terms and conditions.")
                                                        .displayOrder(1)
                                                        .enabled(true)
                                                        .build(),
                                        PaymentMethodConfig.builder()
                                                        .methodCode("NET_BANKING")
                                                        .displayName("Net Banking")
                                                        .icon("bi-laptop")
                                                        .selectionTitle("*Please select a bank*")
                                                        .hasTransactionChargesLink(false)
                                                        .transactionChargesUrl(null)
                                                        .termsRequired(true)
                                                        .termsText("I agree to the terms and conditions.")
                                                        .displayOrder(2)
                                                        .enabled(true)
                                                        .build(),
                                        PaymentMethodConfig.builder()
                                                        .methodCode("CARDS")
                                                        .displayName("Credit/Debit Card")
                                                        .icon("bi-credit-card-2-front-fill")
                                                        .selectionTitle("*Please select a bank*")
                                                        .hasTransactionChargesLink(true)
                                                        .transactionChargesUrl("#")
                                                        .termsRequired(true)
                                                        .termsText("I agree to the terms and conditions.")
                                                        .displayOrder(3)
                                                        .enabled(true)
                                                        .build(),
                                        PaymentMethodConfig.builder()
                                                        .methodCode("UPI")
                                                        .displayName("BHIM UPI")
                                                        .icon("bi-qr-code-scan")
                                                        .selectionTitle("*Please select a bank*")
                                                        .hasTransactionChargesLink(true)
                                                        .transactionChargesUrl("#")
                                                        .termsRequired(true)
                                                        .termsText("I agree to the terms and conditions.")
                                                        .displayOrder(4)
                                                        .enabled(true)
                                                        .build()
                        ));
                }

                if (paymentBankRepository.count() == 0) {
                        log.info("Seeding authoritative payment gateway banks into MongoDB...");
                        paymentBankRepository.saveAll(List.of(
                                        PaymentBank.builder().bankCode("KVBL").bankName("KARUR VYSYA BANK").isPreferred(true).preferredOrder(1).supportedModes(List.of("PREFERRED_BANKS", "NET_BANKING", "UPI")).displayOrder(1).enabled(true).build(),
                                        PaymentBank.builder().bankCode("SBIN").bankName("STATE BANK OF INDIA").isPreferred(true).preferredOrder(2).supportedModes(List.of("PREFERRED_BANKS", "NET_BANKING", "CARDS", "UPI")).displayOrder(2).enabled(true).build(),
                                        PaymentBank.builder().bankCode("UTIB").bankName("AXIS BANK").isPreferred(true).preferredOrder(3).supportedModes(List.of("PREFERRED_BANKS", "NET_BANKING", "CARDS", "UPI")).displayOrder(3).enabled(true).build(),
                                        PaymentBank.builder().bankCode("BDBL").bankName("BANDHAN BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(4).enabled(true).build(),
                                        PaymentBank.builder().bankCode("BARB").bankName("BANK OF BARODA").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(5).enabled(true).build(),
                                        PaymentBank.builder().bankCode("BKID").bankName("BANK OF INDIA").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(6).enabled(true).build(),
                                        PaymentBank.builder().bankCode("MAHB").bankName("BANK OF MAHARASHTRA").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(7).enabled(true).build(),
                                        PaymentBank.builder().bankCode("CNRB").bankName("CANARA BANK").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(8).enabled(true).build(),
                                        PaymentBank.builder().bankCode("CBIN").bankName("CENTRAL BANK OF INDIA").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(9).enabled(true).build(),
                                        PaymentBank.builder().bankCode("CIUB").bankName("CITY UNION BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(10).enabled(true).build(),
                                        PaymentBank.builder().bankCode("DBSS").bankName("DBS BANK INDIA LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(11).enabled(true).build(),
                                        PaymentBank.builder().bankCode("DCBL").bankName("DCB BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(12).enabled(true).build(),
                                        PaymentBank.builder().bankCode("DLXB").bankName("DHANLAXMI BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(13).enabled(true).build(),
                                        PaymentBank.builder().bankCode("FDRL").bankName("FEDERAL BANK").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(14).enabled(true).build(),
                                        PaymentBank.builder().bankCode("HDFC").bankName("HDFC BANK").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(15).enabled(true).build(),
                                        PaymentBank.builder().bankCode("ICIC").bankName("ICICI BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(16).enabled(true).build(),
                                        PaymentBank.builder().bankCode("IBKL").bankName("IDBI BANK").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(17).enabled(true).build(),
                                        PaymentBank.builder().bankCode("IDFB").bankName("IDFC FIRST BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(18).enabled(true).build(),
                                        PaymentBank.builder().bankCode("IDIB").bankName("INDIAN BANK").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS")).displayOrder(19).enabled(true).build(),
                                        PaymentBank.builder().bankCode("IOBA").bankName("INDIAN OVERSEAS BANK").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(20).enabled(true).build(),
                                        PaymentBank.builder().bankCode("INDB").bankName("INDUSIND BANK").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(21).enabled(true).build(),
                                        PaymentBank.builder().bankCode("JAKA").bankName("JAMMU AND KASHMIR BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(22).enabled(true).build(),
                                        PaymentBank.builder().bankCode("KARB").bankName("KARNATAKA BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING", "UPI")).displayOrder(23).enabled(true).build(),
                                        PaymentBank.builder().bankCode("KKBK").bankName("KOTAK MAHINDRA BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(24).enabled(true).build(),
                                        PaymentBank.builder().bankCode("PSIB").bankName("PUNJAB AND SIND BANK").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(25).enabled(true).build(),
                                        PaymentBank.builder().bankCode("PUNB").bankName("PUNJAB NATIONAL BANK").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(26).enabled(true).build(),
                                        PaymentBank.builder().bankCode("RATN").bankName("RBL BANK LIMITED").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(27).enabled(true).build(),
                                        PaymentBank.builder().bankCode("SIBL").bankName("SOUTH INDIAN BANK").isPreferred(false).supportedModes(List.of("NET_BANKING", "UPI")).displayOrder(28).enabled(true).build(),
                                        PaymentBank.builder().bankCode("TMBL").bankName("TAMILNAD MERCANTILE BANK LTD").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(29).enabled(true).build(),
                                        PaymentBank.builder().bankCode("UCBA").bankName("UCO BANK").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(30).enabled(true).build(),
                                        PaymentBank.builder().bankCode("UBIN").bankName("UNION BANK OF INDIA").isPreferred(false).supportedModes(List.of("NET_BANKING", "CARDS", "UPI")).displayOrder(31).enabled(true).build(),
                                        PaymentBank.builder().bankCode("YESB").bankName("YES BANK").isPreferred(false).supportedModes(List.of("NET_BANKING")).displayOrder(32).enabled(true).build()
                        ));
                }
        }

        private void seedStateDistricts() {
                try {
                        if (stateDistrictDataRepository.count() < 36) {
                                log.info("Seeding all 36 States and Union Territories with districts into MongoDB...");
                                stateDistrictDataRepository.deleteAll();
                                tools.jackson.databind.ObjectMapper mapper = new tools.jackson.databind.ObjectMapper();
                                java.io.InputStream is = getClass().getResourceAsStream("/data/states_districts.json");
                                if (is != null) {
                                        List<StateDistrictData> list = mapper.readValue(is,
                                                        mapper.getTypeFactory().constructCollectionType(List.class, StateDistrictData.class));
                                        stateDistrictDataRepository.saveAll(list);
                                        log.info("Successfully seeded {} States and UTs with their exact districts into MongoDB.", list.size());
                                } else {
                                        log.warn("Could not find /data/states_districts.json in classpath resources.");
                                }
                        }
                } catch (Exception e) {
                        log.error("Failed to seed states and districts: {}", e.getMessage(), e);
                }
        }
}
