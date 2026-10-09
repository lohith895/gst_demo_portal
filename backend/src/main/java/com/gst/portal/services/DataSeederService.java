package com.gst.portal.services;

import com.gst.portal.models.*;
import com.gst.portal.repositories.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@SuppressWarnings("null")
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

    @Override
    public void run(String... args) {
        if (taxpayerRepository.count() == 0) {
            log.info("Seeding initial GST Portal demo data into MongoDB...");
            seedTaxpayers();
            seedLedgers();
            seedHsnCodes();
            seedInvoices();
            seedNotices();
            seedFilings();
            seedApplications();
            log.info("GST Portal demo data successfully seeded!");
        } else {
            log.info("MongoDB contains taxpayers. Ensuring profile details are populated...");
            seedOrUpdateProfileDetails();
            seedApplications();
        }
    }

    private void seedOrUpdateProfileDetails() {
        List<Taxpayer> all = taxpayerRepository.findAll();
        for (Taxpayer t : all) {
            boolean updated = false;
            String fullAddr = t.getAddress() != null ? t.getAddress() : "Commercial Hub";
            if (t.getStateName() != null && !fullAddr.contains(t.getStateName())) fullAddr += ", " + t.getStateName();
            if (t.getPincode() != null && !fullAddr.contains(t.getPincode())) fullAddr += ", " + t.getPincode();

            if (t.getPlacesOfBusiness() == null || t.getPlacesOfBusiness().isEmpty()) {
                t.setPlacesOfBusiness(List.of(
                        Taxpayer.PlaceOfBusiness.builder()
                                .type("Principal")
                                .natureOfBusiness(t.getNatureOfBusiness() != null ? t.getNatureOfBusiness() : "Works Contract, Supplier of Services, Recipient of Goods or Services")
                                .address(fullAddr)
                                .declaredAsSpecifiedPremises("-")
                                .build()
                ));
                updated = true;
            }
            if (t.getCoreBusinessActivity() == null || t.getCoreBusinessActivity().isBlank()) {
                t.setCoreBusinessActivity("Service Provider and Others");
                updated = true;
            }
            if (t.getBusinessActivities() == null || t.getBusinessActivities().isEmpty()) {
                if (t.getNatureOfBusiness() != null && !t.getNatureOfBusiness().isBlank()) {
                    java.util.List<String> items = java.util.Arrays.stream(t.getNatureOfBusiness().split(","))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .toList();
                    t.setBusinessActivities(items.isEmpty() ? List.of("Works Contract", "Supplier of Services", "Recipient of Goods or Services") : items);
                } else {
                    t.setBusinessActivities(List.of("Works Contract", "Supplier of Services", "Recipient of Goods or Services"));
                }
                updated = true;
            }
            if (t.getGeocodedPlaces() == null) {
                t.setGeocodedPlaces(List.of());
                updated = true;
            }
            if (t.getPromoters() == null || t.getPromoters().isEmpty()) {
                String pName = t.getLegalName() != null ? t.getLegalName().split(" ")[0] + " Singhania" : "Director";
                t.setPromoters(List.of(
                        Taxpayer.PromoterPartner.builder()
                                .name(pName)
                                .designation("Managing Director / Promoter")
                                .pan(t.getPan() != null ? t.getPan() : "AABCA1234F")
                                .din("DIN01928475")
                                .mobile(t.getMobile() != null ? t.getMobile() : "9820012345")
                                .email(t.getEmail() != null ? t.getEmail() : "compliance@apextech.in")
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
                                .residentialAddress("Corporate Enclave, " + (t.getStateName() != null ? t.getStateName() : "India"))
                                .build()
                ));
                updated = true;
            }
            if (t.getAuthorizedSignatories() == null || t.getAuthorizedSignatories().isEmpty()) {
                String aName = t.getLegalName() != null ? t.getLegalName().split(" ")[0] + " Singhania" : "Authorized Person";
                t.setAuthorizedSignatories(List.of(
                        Taxpayer.AuthorizedSignatory.builder()
                                .name(aName)
                                .designation("Managing Director")
                                .pan(t.getPan() != null ? t.getPan() : "AABCA1234F")
                                .mobile(t.getMobile() != null ? t.getMobile() : "9820012345")
                                .email(t.getEmail() != null ? t.getEmail() : "compliance@apextech.in")
                                .address(fullAddr)
                                .isPrimary(true)
                                .proofOfAuthorization("Board Resolution / Letter of Authorization")
                                .build()
                ));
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
                if ("Maharashtra".equalsIgnoreCase(t.getStateName())) t.setDistrict("Mumbai");
                else if ("Delhi".equalsIgnoreCase(t.getStateName())) t.setDistrict("New Delhi");
                else if ("Karnataka".equalsIgnoreCase(t.getStateName())) t.setDistrict("Bengaluru");
                else if ("Telangana".equalsIgnoreCase(t.getStateName())) t.setDistrict("Khammam");
                else t.setDistrict("Central District");
                updated = true;
            }
            if (t.getPanCreationDate() == null || t.getPanCreationDate().isBlank()) {
                if ("36CBLPB4378Q1ZY".equalsIgnoreCase(t.getGstin())) t.setPanCreationDate("11/12/2014");
                else if ("27AABCA1234F1Z8".equalsIgnoreCase(t.getGstin())) t.setPanCreationDate("14/05/2012");
                else if ("07ABCDE5678G1Z2".equalsIgnoreCase(t.getGstin())) t.setPanCreationDate("20/09/2015");
                else if ("29AADCK9988H1Z4".equalsIgnoreCase(t.getGstin())) t.setPanCreationDate("18/03/2016");
                else t.setPanCreationDate("11/12/2014");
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
                                .natureOfBusiness("Works Contract , Supplier of Services , Recipient of Goods or Services")
                                .uploadedDocuments(List.of("Electricity Bill", "Rent receipt with NOC (In case of no/expired agreement)"))
                                .hasAdditionalPlaces(false)
                                .build()
                ));
                t.setPromoters(List.of(
                        Taxpayer.PromoterPartner.builder()
                                .name("BHUKYA NAVEEN KUMAR")
                                .designation("PROPRIETOR")
                                .pan("CBLPB4378Q")
                                .din("NA")
                                .mobile("9573453273")
                                .email("npengineeringworks22@gmail.com")
                                .residentialAddress("H.No 4-76/A, Govindrla, Kamepally Mandal, Khammam, Telangana - 507182")
                                .build()
                ));
                t.setAuthorizedSignatories(List.of(
                        Taxpayer.AuthorizedSignatory.builder()
                                .name("BHUKYA NAVEEN KUMAR")
                                .designation("Proprietor")
                                .pan("CBLPB4378Q")
                                .mobile("9573453273")
                                .email("npengineeringworks22@gmail.com")
                                .isPrimary(true)
                                .proofOfAuthorization("Sole Proprietorship Declaration")
                                .build()
                ));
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
                    .natureOfBusiness("Works Contract, Supplier of Services, Recipient of Goods or Services")
                    .placesOfBusiness(List.of(
                            Taxpayer.PlaceOfBusiness.builder()
                                    .type("Principal")
                                    .natureOfBusiness("Works Contract, Supplier of Services, Recipient of Goods or Services")
                                    .address("Plot No. 14, Industrial Area, Khammam, Telangana, 507001")
                                    .declaredAsSpecifiedPremises("-")
                                    .build()
                    ))
                    .promoters(List.of(
                            Taxpayer.PromoterPartner.builder()
                                    .name("BHUKYA NAVEEN KUMAR")
                                    .designation("Proprietor")
                                    .pan("CBLPB4378Q")
                                    .din("NA")
                                    .mobile("9848012345")
                                    .email("bhukya.naveen@npengineering.in")
                                    .residentialAddress("H.No 3-45/1, Khanapuram, Khammam, Telangana - 507002")
                                    .build()
                    ))
                    .authorizedSignatories(List.of(
                            Taxpayer.AuthorizedSignatory.builder()
                                    .name("BHUKYA NAVEEN KUMAR")
                                    .designation("Proprietor")
                                    .pan("CBLPB4378Q")
                                    .mobile("9848012345")
                                    .email("bhukya.naveen@npengineering.in")
                                    .isPrimary(true)
                                    .proofOfAuthorization("Sole Proprietorship Declaration")
                                    .build()
                    ))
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
                .natureOfBusiness("Works Contract, Supplier of Services, Recipient of Goods or Services")
                .placesOfBusiness(List.of(
                        Taxpayer.PlaceOfBusiness.builder()
                                .type("Principal")
                                .natureOfBusiness("Works Contract, Supplier of Services, Recipient of Goods or Services")
                                .address("Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai, Maharashtra, 400013")
                                .declaredAsSpecifiedPremises("-")
                                .build()
                ))
                .geocodedPlaces(List.of())
                .promoters(List.of(
                        Taxpayer.PromoterPartner.builder()
                                .name("Vikramaditya Singhania")
                                .designation("Managing Director / Promoter")
                                .pan("AABCA1234F")
                                .din("DIN01928475")
                                .mobile("9820012345")
                                .email("v.singhania@apextech.in")
                                .residentialAddress("Flat 1202, Sea Green Heights, Worli, Mumbai - 400018")
                                .build(),
                        Taxpayer.PromoterPartner.builder()
                                .name("Rohit S. Mehra")
                                .designation("Director & CTO")
                                .pan("ABCPM9876K")
                                .din("DIN03451298")
                                .mobile("9820054321")
                                .email("rohit.mehra@apextech.in")
                                .residentialAddress("Villa 4, Palm Meadows, Bandra West, Mumbai - 400050")
                                .build()
                ))
                .authorizedSignatories(List.of(
                        Taxpayer.AuthorizedSignatory.builder()
                                .name("Vikramaditya Singhania")
                                .designation("Managing Director")
                                .pan("AABCA1234F")
                                .mobile("9820012345")
                                .email("v.singhania@apextech.in")
                                .isPrimary(true)
                                .proofOfAuthorization("Board Resolution dated 12/06/2017")
                                .build()
                ))
                .gstPractitioner(Taxpayer.GstPractitioner.builder()
                        .name("Advocate Suresh M. Joshi")
                        .gstpId("GSTP270002419")
                        .mobile("9819033445")
                        .email("suresh.joshi@taxadvisors.in")
                        .validity("Valid till 31/12/2028")
                        .centerJurisdiction("Commissionerate Mumbai South, Division V, Range II")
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
                                .natureOfBusiness("Wholesale & Retail Trading of Electronics and Consumer Goods")
                                .address("Shop 42-45, Connaught Place Outer Circle, New Delhi, Delhi, 110001")
                                .declaredAsSpecifiedPremises("-")
                                .build()
                ))
                .geocodedPlaces(List.of())
                .promoters(List.of(
                        Taxpayer.PromoterPartner.builder()
                                .name("Rajesh K. Aggarwal")
                                .designation("Designated Partner")
                                .pan("ABCDE5678G")
                                .din("DIN04829103")
                                .mobile("9811122334")
                                .email("rajesh@bharatretail.com")
                                .residentialAddress("C-4, Greater Kailash-I, New Delhi - 110048")
                                .build()
                ))
                .authorizedSignatories(List.of(
                        Taxpayer.AuthorizedSignatory.builder()
                                .name("Rajesh K. Aggarwal")
                                .designation("Designated Partner")
                                .pan("ABCDE5678G")
                                .mobile("9811122334")
                                .email("rajesh@bharatretail.com")
                                .isPrimary(true)
                                .proofOfAuthorization("Partnership Agreement & Authorization")
                                .build()
                ))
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
                                .natureOfBusiness("Manufacturer & Retailer of Sweets and Confectionery")
                                .address("No. 18, 8th Cross, Sampige Road, Malleshwaram, Bengaluru, Karnataka, 560003")
                                .declaredAsSpecifiedPremises("-")
                                .build()
                ))
                .geocodedPlaces(List.of())
                .promoters(List.of(
                        Taxpayer.PromoterPartner.builder()
                                .name("Kalyan R. Gowda")
                                .designation("Proprietor")
                                .pan("AADCK9988H")
                                .din("NA")
                                .mobile("9845099887")
                                .email("kalyan.sweets@gmail.com")
                                .residentialAddress("No. 22, 11th Main, Malleshwaram, Bengaluru - 560003")
                                .build()
                ))
                .authorizedSignatories(List.of(
                        Taxpayer.AuthorizedSignatory.builder()
                                .name("Kalyan R. Gowda")
                                .designation("Proprietor")
                                .pan("AADCK9988H")
                                .mobile("9845099887")
                                .email("kalyan.sweets@gmail.com")
                                .isPrimary(true)
                                .proofOfAuthorization("Sole Proprietorship Declaration")
                                .build()
                ))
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
                .natureOfBusiness("Works Contract, Supplier of Services, Recipient of Goods or Services")
                .placesOfBusiness(List.of(
                        Taxpayer.PlaceOfBusiness.builder()
                                .type("Principal")
                                .natureOfBusiness("Works Contract, Supplier of Services, Recipient of Goods or Services")
                                .address("Plot No. 14, Industrial Area, Khammam, Telangana, 507001")
                                .declaredAsSpecifiedPremises("-")
                                .build()
                ))
                .promoters(List.of(
                        Taxpayer.PromoterPartner.builder()
                                .name("BHUKYA NAVEEN KUMAR")
                                .designation("Proprietor")
                                .pan("CBLPB4378Q")
                                .din("NA")
                                .mobile("9848012345")
                                .email("bhukya.naveen@npengineering.in")
                                .residentialAddress("H.No 3-45/1, Khanapuram, Khammam, Telangana - 507002")
                                .build()
                ))
                .authorizedSignatories(List.of(
                        Taxpayer.AuthorizedSignatory.builder()
                                .name("BHUKYA NAVEEN KUMAR")
                                .designation("Proprietor")
                                .pan("CBLPB4378Q")
                                .mobile("9848012345")
                                .email("bhukya.naveen@npengineering.in")
                                .isPrimary(true)
                                .proofOfAuthorization("Sole Proprietorship Declaration")
                                .build()
                ))
                .otherBusinessWithinState(List.of())
                .otherBusinessOutsideState(List.of())
                .build();

        taxpayerRepository.saveAll(List.of(t1, t2, t3, t4));
    }

    private void seedLedgers() {
        // Apex Global Ledgers
        Ledger.HeadBreakdown cashIgst1 = Ledger.HeadBreakdown.builder().tax(75000.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();
        Ledger.HeadBreakdown cashCgst1 = Ledger.HeadBreakdown.builder().tax(25000.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();
        Ledger.HeadBreakdown cashSgst1 = Ledger.HeadBreakdown.builder().tax(25000.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();
        Ledger.HeadBreakdown cashCess1 = Ledger.HeadBreakdown.builder().tax(0.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();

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
        Ledger.HeadBreakdown cashIgst2 = Ledger.HeadBreakdown.builder().tax(15000.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();
        Ledger.HeadBreakdown cashCgst2 = Ledger.HeadBreakdown.builder().tax(10000.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();
        Ledger.HeadBreakdown cashSgst2 = Ledger.HeadBreakdown.builder().tax(10000.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();
        Ledger.HeadBreakdown cashCess2 = Ledger.HeadBreakdown.builder().tax(0.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();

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
        Ledger.HeadBreakdown cashCgst3 = Ledger.HeadBreakdown.builder().tax(5000.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();
        Ledger.HeadBreakdown cashSgst3 = Ledger.HeadBreakdown.builder().tax(5000.0).interest(0.0).penalty(0.0).fees(0.0).others(0.0).build();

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
        List<HsnCode> hsnList = List.of(
                HsnCode.builder().code("8471").description("Automatic data processing machines, computers and optical readers").type("GOODS").ratePercent(18.0).chapter("84").build(),
                HsnCode.builder().code("8517").description("Telephone sets, smartphones and other apparatus for transmission of voice/images").type("GOODS").ratePercent(18.0).chapter("85").build(),
                HsnCode.builder().code("998313").description("Information technology (IT) consulting and software support services").type("SERVICES").ratePercent(18.0).chapter("99").build(),
                HsnCode.builder().code("998311").description("Management consulting and business advisory services").type("SERVICES").ratePercent(18.0).chapter("99").build(),
                HsnCode.builder().code("7208").description("Flat-rolled products of iron or non-alloy steel").type("GOODS").ratePercent(18.0).chapter("72").build(),
                HsnCode.builder().code("2106").description("Food preparations not elsewhere specified, traditional sweets and confectionery").type("GOODS").ratePercent(5.0).chapter("21").build(),
                HsnCode.builder().code("6109").description("T-shirts, singlets and other vests, knitted or crocheted (Cotton)").type("GOODS").ratePercent(5.0).chapter("61").build(),
                HsnCode.builder().code("8703").description("Motor cars and other motor vehicles principally designed for transport of persons").type("GOODS").ratePercent(28.0).chapter("87").build()
        );
        hsnCodeRepository.saveAll(hsnList);
    }

    private void seedInvoices() {
        // Apex Global as Supplier -> Bharat Retail as Buyer (Interstate: 27 -> 07)
        Invoice inv1 = Invoice.builder()
                .invoiceNo("INV-2026-001")
                .invoiceDate(LocalDate.of(2026, 5, 10))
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
                .returnPeriod("052026")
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

        // External Vendor supplying to Apex Global (Inward supply for Apex, gives Apex ITC)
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
}
