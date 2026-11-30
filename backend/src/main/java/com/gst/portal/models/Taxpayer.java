package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "taxpayers")
public class Taxpayer {

    @Id
    private String id;

    @Indexed(unique = true)
    private String gstin;

    @Indexed
    private String pan;

    private String legalName;
    private String tradeName;
    private String constitution; // "Private Limited Company", "Proprietorship", "Partnership"
    private LocalDate regDate;
    private String status; // "Active", "Suspended", "Cancelled"
    private String taxpayerType; // "Regular", "Composition", "SEZ"
    
    private String stateCode; // "27"
    private String stateName; // "Maharashtra"
    private String centerJurisdiction;
    private String stateJurisdiction;
    private String district;
    private String panCreationDate;
    
    private String address;
    private String pincode;
    private String email;
    private String mobile;
    
    private Double annualAggregateTurnover; // in INR
    private String natureOfBusiness; // "Manufacturer", "Wholesale Business", "Service Provision"

    // Profile Details
    private String coreBusinessActivity; // e.g. "Service Provider and Others"
    private List<String> businessActivities; // e.g. ["Works Contract", "Supplier of Services", "Recipient of Goods or Services"]
    private List<PlaceOfBusiness> placesOfBusiness;
    private List<GeocodedPlace> geocodedPlaces;
    private List<PromoterPartner> promoters;
    private List<AuthorizedSignatory> authorizedSignatories;
    private GstPractitioner gstPractitioner;
    private List<OtherBusinessEntry> otherBusinessWithinState;
    private List<OtherBusinessEntry> otherBusinessOutsideState;

    // Part-B Business Details Registration Fields
    private String trn;
    private List<String> additionalTradeNames;
    private Boolean casualTaxablePerson;
    private Boolean optionForComposition;
    private Boolean ecommerceOperatorSec95;
    private Boolean sezUnit;
    private Boolean sezDeveloper;
    private String optionRule14A;
    private Boolean rule14ADeclared;
    private String optionRule14B;
    private Boolean rule14BDeclared;
    private String reasonToObtainRegistration;
    private String dateOfCommencement;
    private String dateLiabilityArises;
    private List<ExistingRegistration> existingRegistrations;
    private List<SignatoryDetail> authorizedSignatoryDetails;

    // Authorized Representative fields
    private Boolean hasRepresentative;
    private String repType;
    private String repName;
    private String repId;

    // Additional Places of Business fields
    private Boolean haveAdditionalPlacesOfBusiness;
    private List<PlaceOfBusiness> additionalPlaces;

    // Goods and Services
    private List<CommodityItem> goodsList;
    private List<ServiceItem> servicesList;

    // Bank Accounts
    private Integer numberOfBankAccounts;
    private List<BankAccount> bankAccounts;

    // State Specific Information
    private String natureOfPossessionPrincipal;
    private String electricityBoardName;
    private String electricityConsumerNumber;
    private String stateExciseLicenseNo;
    private String exciseLicenseHolderName;

    // Aadhaar Authentication
    private Boolean optAadhaarAuth;
    private List<AadhaarAuthPerson> aadhaarAuthPersons;

    // Verification
    private Boolean verificationDeclaration;
    private String verificationSignatoryName;
    private String verificationPlace;
    private String verificationDesignation;
    private String verificationDate;
    private String arn;
    private String submissionMode;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AadhaarAuthPerson {
        private Integer slNo;
        private String name;
        private String citizenResident;
        private String promoterPartner;
        private String primarySignatory;
        private String designation;
        private String email;
        private String mobile;
        private String status;
        private Boolean selected;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CommodityItem {
        private String hsnChapter;
        private String hsnCode;
        private String description;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ServiceItem {
        private String sacCode;
        private String description;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BankAccount {
        private String accountNumber;
        private String accountType; // Current, Savings, Cash Credit, Others
        private String ifscCode;
        private String bankName;
        private String branchAddress;
        private String bankStatementDoc;
        private String cancelledChequeDoc;
        private String passbookDoc;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExistingRegistration {
        private String typeOfRegistration;
        private String registrationNumber;
        private String dateOfRegistration;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PlaceOfBusiness {
        private String type; // "Principal"
        private String natureOfBusiness; // "Works Contract, Supplier of Services, Recipient of Goods or Services"
        private String address;
        private String declaredAsSpecifiedPremises; // "-"
        
        private String pincode;
        private String state;
        private String district;
        private String cityTownVillage;
        private String locality;
        private String roadStreet;
        private String premisesBuildingName;
        private String buildingFlatNo;
        private String floorNo;
        private String nearbyLandmark;
        private String latitude;
        private String longitude;
        
        private String stateJurisdiction;
        private String wardCircleChargeUnit;
        private String commissionerateCode;
        private String divisionCode;
        private String rangeCode;
        
        private String officeEmail;
        private String officePhone;
        private String mobileNumber;
        private String officeFax;
        
        private String natureOfPossession;
        private String possessionSubCategory;
        private String consentLetterDocName;
        private String supportingDocName;
        private String rentLeaseDocName;
        private String affidavitDocName;
        private String deathCertDocName;
        private String coworkingDocName;
        private List<String> uploadedDocuments;
        private Boolean hasAdditionalPlaces;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GeocodedPlace {
        private String type;
        private String address;
        private String latitude;
        private String longitude;
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PromoterPartner {
        private String name;
        private String firstName;
        private String middleName;
        private String lastName;
        private String fatherFirstName;
        private String fatherMiddleName;
        private String fatherLastName;
        private String dob;
        private String mobile;
        private String email;
        private String gender;
        private String telephoneStd;
        private String telephoneNumber;
        private String designation;
        private String din;
        private Boolean citizenOfIndia;
        private String pan;
        private String passportNumber;
        private String aadhaarNumber;
        private String country;
        private String pincode;
        private String state;
        private String district;
        private String cityTownVillage;
        private String locality;
        private String roadStreet;
        private String premisesBuildingName;
        private String buildingFlatNo;
        private String floorNo;
        private String nearbyLandmark;
        private String latitude;
        private String longitude;
        private String uploadedPhotoName;
        private Boolean alsoAuthorizedSignatory;
        private String residentialAddress;
        private String address;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuthorizedSignatory {
        private String name;
        private String designation;
        private String pan;
        private String mobile;
        private String email;
        private String address;
        private Boolean isPrimary;
        private String proofOfAuthorization;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SignatoryDetail {
        private Boolean isPrimary;
        private String name;
        private String firstName;
        private String middleName;
        private String lastName;
        private String fatherFirstName;
        private String fatherMiddleName;
        private String fatherLastName;
        private String dob;
        private String mobile;
        private String email;
        private String gender;
        private String telephoneStd;
        private String telephoneNumber;
        private String designation;
        private String din;
        private Boolean citizenOfIndia;
        private String pan;
        private String passportNumber;
        private String aadhaarNumber;
        private String country;
        private String pincode;
        private String state;
        private String district;
        private String cityTownVillage;
        private String locality;
        private String roadStreet;
        private String premisesBuildingName;
        private String buildingFlatNo;
        private String floorNo;
        private String nearbyLandmark;
        private String proofOfAuthorization;
        private String proofDocumentName;
        private String uploadedPhotoName;
        private String residentialAddress;
        private String address;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GstPractitioner {
        private String name;
        private String gstpId;
        private String mobile;
        private String email;
        private String validity;
        private String centerJurisdiction;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OtherBusinessEntry {
        private String gstin;
        private String tradeName;
        private String address;
        private String stateName;
        private String stateCode;
        private String status;
    }
}
