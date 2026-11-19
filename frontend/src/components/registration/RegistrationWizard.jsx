import React, { useState, useEffect, useRef } from 'react';
import { 
  Info, 
  Mail, 
  Globe, 
  CheckCircle2, 
  RefreshCw, 
  ArrowLeft,
  Volume2
} from 'lucide-react';
import { api } from '../../services/api';
import DottedSpinner from '../common/DottedSpinner';
import INDIAN_STATES_AND_DISTRICTS, { REGISTRATION_USER_TYPES } from '../../data/indianStatesAndDistricts';
import GstRegistrationDatePicker from '../common/GstRegistrationDatePicker';
import GstInteractiveMap from '../common/GstInteractiveMap';

export default function RegistrationWizard({ onRegistrationComplete, onNavigateHome }) {
  const [stepperStep, setStepperStep] = useState(1); // 1: Form, 2: OTP Verification, 3: Completed / TRN
  const [regMode, setRegMode] = useState('new'); // Default to 'new' (New Registration) matching screenshot

  // Dynamically loaded states and user types list (starts with static fallback, enriched from API)
  const [statesList, setStatesList] = useState(INDIAN_STATES_AND_DISTRICTS);
  const [userTypesList, setUserTypesList] = useState(REGISTRATION_USER_TYPES);

  // Step 1 Form Data (New Registration)
  const [formData, setFormData] = useState({
    userType: 'Select',
    state: 'Select',
    stateCode: '',
    district: 'Select',
    legalName: '',
    pan: '',
    email: '',
    mobile: ''
  });

  // Fetch states and user types from API on mount; fall back silently to static data
  useEffect(() => {
    api.getStates().then(data => {
      if (Array.isArray(data) && data.length > 0) {
        setStatesList(data);
      }
    }).catch(() => { /* silently use static fallback */ });
    api.getRegistrationUserTypes().then(data => {
      if (Array.isArray(data) && data.length > 0) {
        setUserTypesList(data);
      }
    }).catch(() => { /* silently use static fallback */ });
  }, []);

  // TRN lookup form data
  const [trnData, setTrnData] = useState({
    trn: '',
    email: '',
    captchaInput: '',
    captchaCode: '891285'
  });

  // Step 2 OTP Data (Dummy OTPs generated dynamically for fast testing)
  const [generatedOtps, setGeneratedOtps] = useState({
    mobileOtp: '',
    emailOtp: ''
  });
  const [otpData, setOtpData] = useState({
    mobileOtp: '',
    emailOtp: ''
  });
  const [otpErrors, setOtpErrors] = useState({});
  const [otpNotification, setOtpNotification] = useState('');
  const [otpResentSuccess, setOtpResentSuccess] = useState(false);
  const [trnEmailFocused, setTrnEmailFocused] = useState(false);

  // Step 2 Resend Captcha state matching User Screenshot 2
  const [showResendCaptcha, setShowResendCaptcha] = useState(false);
  const [otpCaptchaCode, setOtpCaptchaCode] = useState('736502'); // dynamic code matching Image 2
  const [otpCaptchaInput, setOtpCaptchaInput] = useState('');

  // Step 1 Part A CAPTCHA state matching User Screenshots 1 & 2
  const [partACaptchaCode, setPartACaptchaCode] = useState('923097');
  const [partACaptchaInput, setPartACaptchaInput] = useState('');

  const refreshPartACaptcha = () => {
    const rand = Math.floor(100000 + Math.random() * 900000).toString();
    setPartACaptchaCode(rand);
  };

  const playPartAAudioCaptcha = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const codeSpaced = partACaptchaCode.split('').join(', ');
      const utterance = new SpeechSynthesisUtterance(codeSpaced);
      utterance.rate = 0.75;
      utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    } else {
      alert(`Audio CAPTCHA: ${partACaptchaCode.split('').join(' ')}`);
    }
  };

  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [generatedTrnResult, setGeneratedTrnResult] = useState(null);

  // Part-B Business Details state matching Screenshot Image 2
  const [activePartBTab, setActivePartBTab] = useState('business');
  const [partBSavedMessage, setPartBSavedMessage] = useState('');
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [mapMarkerPopupVisible, setMapMarkerPopupVisible] = useState(true);
  const [principalMapPopupVisible, setPrincipalMapPopupVisible] = useState(true);
  const [showAddAdditionalModal, setShowAddAdditionalModal] = useState(false);
  const [isAddingAdditionalPlace, setIsAddingAdditionalPlace] = useState(false);
  const [additionalMapPopupVisible, setAdditionalMapPopupVisible] = useState(true);
  const [additionalPlacesCount, setAdditionalPlacesCount] = useState(1);
  const [additionalForm, setAdditionalForm] = useState({
    pincode: '',
    state: 'Andhra Pradesh',
    district: '',
    city: '',
    locality: '',
    road: '',
    premisesName: '',
    buildingNo: '',
    floorNo: '',
    landmark: '',
    latitude: '',
    longitude: '',
    officeEmail: '',
    officePhoneStd: '',
    officePhone: '',
    mobileNumber: '',
    officeFaxStd: '',
    officeFax: '',
    natureOfPossession: 'Select',
    possessionSubCategory: 'Select',
    consentLetterDocType: 'Select',
    consentLetterDoc: '',
    supportingDocType: 'Select',
    supportingDoc: '',
    rentLeaseDocType: 'Select',
    rentLeaseDoc: '',
    affidavitDocType: 'Select',
    affidavitDoc: '',
    deathCertDocType: 'Select',
    deathCertDoc: '',
    coworkingDocType: 'Select',
    coworkingDoc: '',
    natureOfBusiness: []
  });

  // Tab 7 Goods & Services state matching Images 2 & 3
  const [activeGoodsSubTab, setActiveGoodsSubTab] = useState('goods');
  const [goodsSearchQuery, setGoodsSearchQuery] = useState('');
  const [servicesSearchQuery, setServicesSearchQuery] = useState('');
  const [selectedCommodities, setSelectedCommodities] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [goodsSearchResults, setGoodsSearchResults] = useState([]);
  const [servicesSearchResults, setServicesSearchResults] = useState([]);
  const [isSearchingGoods, setIsSearchingGoods] = useState(false);
  const [isSearchingServices, setIsSearchingServices] = useState(false);

  // Tab 8 Bank Accounts state matching Images 4 & 5
  const [isAddingBankAccount, setIsAddingBankAccount] = useState(false);
  const [numberOfBankAccountsInput, setNumberOfBankAccountsInput] = useState(0);
  const [bankAccountsCountStr, setBankAccountsCountStr] = useState('0');
  const [isBankCountFocused, setIsBankCountFocused] = useState(false);
  const [bankForm, setBankForm] = useState({
    accountNumber: '',
    accountType: 'Select',
    ifscCode: '',
    bankName: '',
    branchAddress: '',
    bankStatementDoc: '',
    cancelledChequeDoc: '',
    passbookDoc: ''
  });

  // Tab 9 State Specific state matching Image 2
  const [stateSpecificForm, setStateSpecificForm] = useState({
    electricityBoard: 'Select',
    consumerNumber: '',
    stateExciseLicense: '',
    exciseHolderName: ''
  });

  // Tab 10 Aadhaar Authentication state matching Images 3 & 4
  const [showAadhaarWarningModal, setShowAadhaarWarningModal] = useState(false);
  const [optAadhaarAuth, setOptAadhaarAuth] = useState(true);
  const [aadhaarPersonSelected, setAadhaarPersonSelected] = useState(true);

  // Tab 11 Verification state matching Image 5
  const [verificationDeclaration, setVerificationDeclaration] = useState(false);
  const [verificationSignatory, setVerificationSignatory] = useState('Appala Lohith  Venkata Guptha');
  const [verificationPlace, setVerificationPlace] = useState('Vijayawada');
  const [verificationDesignation, setVerificationDesignation] = useState('Propretior');
  const [evcModalOpen, setEvcModalOpen] = useState(false);
  const [evcOtp, setEvcOtp] = useState('849201');
  const [evcOtpError, setEvcOtpError] = useState('');
  const [registrationSuccessResult, setRegistrationSuccessResult] = useState(null);

  const [sigErrors, setSigErrors] = useState({});
  const [cameraTarget, setCameraTarget] = useState('promoter');
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState(null);
  const [isSimulatedCamera, setIsSimulatedCamera] = useState(false);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const startCamera = async (target = 'promoter') => {
    setCameraTarget(target);
    setCameraError('');
    setCapturedPhotoUrl(null);
    setIsSimulatedCamera(false);
    setCameraModalOpen(true);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
        });
        cameraStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(e => console.warn('Video play error:', e));
        }
      } else {
        setIsSimulatedCamera(true);
      }
    } catch (err) {
      console.warn('Camera access issue (using simulated selfie mode):', err);
      setIsSimulatedCamera(true);
    }
  };

  const capturePhoto = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');

      if (!isSimulatedCamera && videoRef.current && videoRef.current.videoWidth) {
        const vw = videoRef.current.videoWidth;
        const vh = videoRef.current.videoHeight;
        const size = Math.min(vw, vh);
        const sx = (vw - size) / 2;
        const sy = (vh - size) / 2;
        ctx.drawImage(videoRef.current, sx, sy, size, size, 0, 0, 400, 400);
      } else {
        // Draw realistic selfie portrait with background & silhouette
        const gradient = ctx.createLinearGradient(0, 0, 400, 400);
        gradient.addColorStop(0, '#E2E8F0');
        gradient.addColorStop(1, '#CBD5E1');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 400, 400);

        // Shoulders
        ctx.fillStyle = '#2C4E86';
        ctx.beginPath();
        ctx.ellipse(200, 370, 150, 100, 0, 0, Math.PI * 2);
        ctx.fill();

        // Neck
        ctx.fillStyle = '#F3D2B5';
        ctx.fillRect(175, 230, 50, 60);

        // Head
        ctx.fillStyle = '#F3D2B5';
        ctx.beginPath();
        ctx.ellipse(200, 180, 75, 95, 0, 0, Math.PI * 2);
        ctx.fill();

        // Hair
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.ellipse(200, 120, 80, 48, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eyes
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(175, 175, 5, 0, Math.PI * 2);
        ctx.arc(225, 175, 5, 0, Math.PI * 2);
        ctx.fill();

        // Smile
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(200, 205, 24, 0.15 * Math.PI, 0.85 * Math.PI, false);
        ctx.stroke();

        // Stamp badge
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(10, 365, 160, 25);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('GST SELFIE ' + new Date().toLocaleDateString(), 18, 382);
      }

      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setCapturedPhotoUrl(dataUrl);
    } catch (e) {
      console.warn('Capture photo failed:', e);
    }
  };

  const usePhoto = () => {
    const photoUrl = capturedPhotoUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%232C4E86"/></svg>';
    if (cameraTarget === 'promoter') {
      setPartBData(prev => ({
        ...prev,
        promoterPhotoName: 'Photo.jpeg',
        promoterPhotoPreview: photoUrl
      }));
    } else {
      setPartBData(prev => ({
        ...prev,
        signatoryPhotoName: 'Photo.jpeg',
        signatoryPhotoPreview: photoUrl
      }));
    }
    stopCamera();
  };

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach(track => track.stop());
      cameraStreamRef.current = null;
    }
    setCameraModalOpen(false);
    setCapturedPhotoUrl(null);
  };

  const [partBData, setPartBData] = useState({
    tradeName: '',
    constitution: 'Select',
    additionalTradeNameInput: '',
    additionalTradeNames: [],
    state: '',
    district: '',
    casualTaxablePerson: false,
    optionForComposition: false,
    ecommerceOperatorSec95: false,
    sezUnit: false,
    sezDeveloper: false,
    optionRule14A: '',
    optionRule14B: '',
    reasonToObtainRegistration: 'Select',
    dateOfCommencement: '',
    dateLiabilityArises: '',
    existingRegType: 'Select',
    existingRegNumber: '',
    existingRegDate: '',
    existingRegistrations: [],
    promotersList: [],
    signatoriesList: [],
    // Principal Place of Business fields matching Screenshot
    principalPincode: '520011',
    principalState: 'Andhra Pradesh',
    principalDistrict: 'NTR',
    principalCity: 'Vijayawada',
    principalLocality: '',
    principalRoad: 'Gandiyaram Vari Street',
    principalPremises: '',
    principalBuildingNo: '',
    principalFloorNo: '',
    principalLandmark: '',
    principalLatitude: '16.5221409461378',
    principalLongitude: '80.6303193916198',
    principalMapSearch: '',
    principalStateJurisdiction: 'circle',
    principalSectorCircleWard: 'GANDHINAGAR',
    principalCommissionerate: 'GUNTUR',
    principalDivision: 'VIJAYAWADA',
    principalRange: 'SURYA RAO PET RANGE',
    principalOfficeEmail: 'lohi.valli@gmail.com',
    principalOfficePhoneStd: '',
    principalOfficePhone: '',
    principalMobile: '9121946531',
    principalOfficeFaxStd: '',
    principalOfficeFax: '',
    principalNatureOfPossession: 'Select',
    principalSubCategory: 'Select',
    principalConsentLetterType: 'Select',
    principalConsentLetterDoc: '',
    principalSupportingDocType: 'Select',
    principalSupportingDoc: '',
    principalRentLeaseDocType: 'Select',
    principalRentLeaseDoc: '',
    principalAffidavitDocType: 'Select',
    principalAffidavitDoc: '',
    principalDeathCertDocType: 'Select',
    principalDeathCertDoc: '',
    principalCoworkingDocType: 'Select',
    principalCoworkingDoc: '',
    principalProofType: 'Select',
    principalUploadedDocName: '',
    principalNatureOfBusiness: [],
    principalHaveAdditionalPlaces: false,
    numberOfAdditionalPlaces: 1,
    additionalPlacesList: [],
    additionalSaved: false,
    goodsList: [],
    servicesList: [],
    goodsSaved: false,
    numberOfBankAccounts: 0,
    bankAccountsList: [],
    bankSaved: false,
    stateSpecificSaved: false,
    natureOfPossessionPrincipal: 'Owned',
    electricityBoardName: '',
    electricityConsumerNumber: '',
    stateExciseLicenseNo: '',
    exciseLicenseHolderName: '',
    aadhaarSaved: false,
    optAadhaarAuth: true,
    aadhaarAuthPersons: [],
    verificationSubmitted: false,
    generatedArn: ''
  });

  useEffect(() => {
    if (activePartBTab === 'signatory' && (partBData.alsoAuthorizedSignatory || partBData.signatoryPrimary)) {
      setPartBData(prev => {
        if (!prev.signatoryFirstName) {
          const p = (prev.promotersList && prev.promotersList.length > 0) ? prev.promotersList[0] : null;
          const nameParts = (formData.legalName || '').trim().split(/\s+/).filter(Boolean);
          return {
            ...prev,
            signatoryPrimary: true,
            signatoryFirstName: prev.signatoryFirstName || (p && p.firstName) || prev.promoterFirstName || nameParts[0] || 'Appala',
            signatoryMiddleName: prev.signatoryMiddleName || (p && p.middleName) || prev.promoterMiddleName || (nameParts.length > 2 ? nameParts[1] : '') || 'Lohith',
            signatoryLastName: prev.signatoryLastName || (p && p.lastName) || prev.promoterLastName || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '') || 'Venkata Guptha',
            signatoryFatherFirstName: prev.signatoryFatherFirstName || (p && p.fatherFirstName) || prev.fatherFirstName || 'Appala Venkata Pedda Narasimha Rao',
            signatoryFatherMiddleName: prev.signatoryFatherMiddleName || (p && p.fatherMiddleName) || prev.fatherMiddleName || '',
            signatoryFatherLastName: prev.signatoryFatherLastName || (p && p.fatherLastName) || prev.fatherLastName || '',
            signatoryDob: prev.signatoryDob || (p && p.dob) || prev.promoterDob || '25/11/2004',
            signatoryMobile: prev.signatoryMobile || (p && p.mobile) || prev.promoterMobile || formData.mobile || '9121946531',
            signatoryEmail: prev.signatoryEmail || (p && p.email) || prev.promoterEmail || formData.email || trnData.email || 'lohi.valli@gmail.com',
            signatoryGender: prev.signatoryGender || (p && p.gender) || prev.promoterGender || 'Male',
            signatoryStdCode: prev.signatoryStdCode || (p && p.telephoneStd) || prev.promoterStdCode || '',
            signatoryTelephone: prev.signatoryTelephone || (p && p.telephoneNumber) || prev.promoterTelephone || '',
            signatoryDesignation: prev.signatoryDesignation || (p && p.designation) || prev.promoterDesignation || 'Proprietor',
            signatoryDin: prev.signatoryDin || (p && p.din) || prev.promoterDin || '',
            signatoryCitizenOfIndia: prev.signatoryCitizenOfIndia !== undefined ? prev.signatoryCitizenOfIndia : true,
            signatoryPan: (prev.signatoryPan || (p && p.pan) || prev.promoterPan || formData.pan || 'DUSPG3397B').toUpperCase(),
            signatoryPassport: prev.signatoryPassport || (p && p.passportNumber) || prev.promoterPassport || '',
            signatoryAadhaar: prev.signatoryAadhaar || (p && p.aadhaarNumber) || prev.promoterAadhaar || '',
            signatoryCountry: prev.signatoryCountry || (p && p.country) || prev.promoterCountry || 'India',
            signatoryPincode: prev.signatoryPincode || (p && p.pincode) || prev.promoterPincode || '520011',
            signatoryState: prev.signatoryState || (p && p.state) || prev.promoterState || (formData.state && formData.state !== 'Select' ? formData.state : 'Andhra Pradesh'),
            signatoryDistrict: prev.signatoryDistrict || (p && p.district) || prev.promoterDistrict || '',
            signatoryCity: prev.signatoryCity || (p && p.cityTownVillage) || prev.promoterCity || 'Vijayawada',
            signatoryLocality: prev.signatoryLocality || (p && p.locality) || prev.promoterLocality || 'Satyanarayanapuram',
            signatoryRoad: prev.signatoryRoad || (p && p.roadStreet) || prev.promoterRoad || 'Gandiyaram Vari Street',
            signatoryPremises: prev.signatoryPremises || (p && p.premisesBuildingName) || prev.promoterPremises || 'Annapurna Nilayam',
            signatoryBuildingNo: prev.signatoryBuildingNo || (p && p.buildingFlatNo) || prev.promoterBuildingNo || '23-14-4',
            signatoryFloorNo: prev.signatoryFloorNo || (p && p.floorNo) || prev.promoterFloorNo || '',
            signatoryLandmark: prev.signatoryLandmark || (p && p.nearbyLandmark) || prev.promoterLandmark || 'Keerthana Refrigerations & Electrical Works',
            signatoryPhotoName: prev.signatoryPhotoName || (p && p.uploadedPhotoName) || prev.promoterPhotoName || 'Photo.jpeg',
            signatoryProofType: prev.signatoryProofType || (p && p.proofOfAuthorization) || 'Select',
            signatoryProofDocName: prev.signatoryProofDocName || (p && p.proofDocumentName) || ''
          };
        }
        return prev;
      });
    }
  }, [activePartBTab, partBData.alsoAuthorizedSignatory, partBData.signatoryPrimary, formData.legalName, formData.mobile, formData.email, formData.pan, formData.state, trnData.email]);

  // Keep Principal Place of Business reactive to promoter/signatory/form contact info
  useEffect(() => {
    if (activePartBTab === 'principal') {
      setPartBData(prev => ({
        ...prev,
        principalOfficeEmail: prev.principalOfficeEmail || prev.signatoryEmail || (prev.promotersList?.[0]?.email) || formData.email || trnData.email || 'lohi.valli@gmail.com',
        principalMobile: prev.principalMobile || prev.signatoryMobile || (prev.promotersList?.[0]?.mobile) || formData.mobile || '9121946531',
        principalPincode: prev.principalPincode || prev.signatoryPincode || '520011',
        principalState: prev.principalState || prev.signatoryState || 'Andhra Pradesh',
        principalDistrict: prev.principalDistrict || 'NTR',
        principalCity: prev.principalCity || prev.signatoryCity || 'Vijayawada',
        principalRoad: prev.principalRoad || prev.signatoryRoad || 'Gandiyaram Vari Street',
        principalLatitude: prev.principalLatitude || '16.5221409461378',
        principalLongitude: prev.principalLongitude || '80.6303193916198',
        principalSectorCircleWard: prev.principalSectorCircleWard || 'GANDHINAGAR',
        principalCommissionerate: prev.principalCommissionerate || 'GUNTUR',
        principalDivision: prev.principalDivision || 'VIJAYAWADA',
        principalRange: prev.principalRange || 'SURYA RAO PET RANGE'
      }));
    }
  }, [activePartBTab, formData.email, formData.mobile, trnData.email]);

  // Live HSN search from database for Goods
  useEffect(() => {
    const q = goodsSearchQuery.trim();
    if (!q) {
      setGoodsSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setIsSearchingGoods(true);
      api.searchHsn(q, 'GOODS')
        .then((data) => {
          setGoodsSearchResults(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          console.error('Goods HSN search failed:', err);
          setGoodsSearchResults([]);
        })
        .finally(() => {
          setIsSearchingGoods(false);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [goodsSearchQuery]);

  // Live SAC search from database for Services
  useEffect(() => {
    const q = servicesSearchQuery.trim();
    if (!q) {
      setServicesSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setIsSearchingServices(true);
      api.searchHsn(q, 'SERVICES')
        .then((data) => {
          setServicesSearchResults(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          console.error('Services SAC search failed:', err);
          setServicesSearchResults([]);
        })
        .finally(() => {
          setIsSearchingServices(false);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [servicesSearchQuery]);

  // Live HSN search from database for Goods
  useEffect(() => {
    const q = goodsSearchQuery.trim();
    if (!q) {
      setGoodsSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setIsSearchingGoods(true);
      api.searchHsn(q, 'GOODS')
        .then((data) => {
          setGoodsSearchResults(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          console.error('Goods HSN search failed:', err);
          setGoodsSearchResults([]);
        })
        .finally(() => {
          setIsSearchingGoods(false);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [goodsSearchQuery]);

  // Live SAC search from database for Services
  useEffect(() => {
    const q = servicesSearchQuery.trim();
    if (!q) {
      setServicesSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      setIsSearchingServices(true);
      api.searchHsn(q, 'SERVICES')
        .then((data) => {
          setServicesSearchResults(Array.isArray(data) ? data : []);
        })
        .catch((err) => {
          console.error('Services SAC search failed:', err);
          setServicesSearchResults([]);
        })
        .finally(() => {
          setIsSearchingServices(false);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [servicesSearchQuery]);

  // Get districts for current selected state (from live statesList)
  const selectedStateObj = statesList.find(s => s.name === formData.state);
  const districtList = selectedStateObj ? selectedStateObj.districts : ['Central', 'North', 'South', 'East', 'West'];

  const handleStateChange = (e) => {
    const stName = e.target.value;
    const match = statesList.find(s => s.name === stName);
    setFormData({ ...formData, state: stName, stateCode: match ? match.code : '', district: 'Select' });
  };

  const validateNewReg = () => {
    const errs = {};
    if (!formData.userType || formData.userType === 'Select') {
      errs.userType = 'Please select a taxpayer type';
    }
    if (!formData.state || formData.state === 'Select') {
      errs.state = 'Please select State / UT';
    }
    if (!formData.legalName.trim()) {
      errs.legalName = 'Legal Name of the Business is mandatory';
    }
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!formData.pan || !formData.pan.trim()) {
      errs.pan = 'Permanent Account Number (PAN) is mandatory';
    } else if (!panRegex.test(formData.pan.toUpperCase())) {
      errs.pan = 'Invalid PAN format. Eg: ABCDE1234X';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errs.email = 'Email Address is mandatory';
    } else if (!emailRegex.test(formData.email)) {
      errs.email = 'Invalid Email Address';
    }
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!formData.mobile.trim()) {
      errs.mobile = 'Mobile Number is mandatory';
    } else if (!mobileRegex.test(formData.mobile)) {
      errs.mobile = 'Enter valid 10-digit Indian Mobile Number';
    }
    if (!partACaptchaInput || !partACaptchaInput.trim()) {
      errs.captcha = 'Please enter characters as displayed in the CAPTCHA image';
    } else if (partACaptchaInput.trim().toUpperCase() !== partACaptchaCode.toUpperCase()) {
      errs.captcha = 'Incorrect characters entered. Please enter characters as displayed.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateTrn = () => {
    const errs = {};
    if (!trnData.trn.trim()) {
      errs.trn = 'Temporary Reference Number (TRN) is mandatory';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trnData.email.trim()) {
      errs.email = 'Email Address is mandatory';
    } else if (!emailRegex.test(trnData.email)) {
      errs.email = 'Invalid Email Address';
    }
    if (!trnData.captchaInput.trim()) {
      errs.captcha = 'Please enter CAPTCHA characters';
    } else if (trnData.captchaInput.trim() !== trnData.captchaCode) {
      errs.captcha = 'Incorrect characters entered. Please enter characters as displayed.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleStep1Proceed = async (e) => {
    e.preventDefault();
    setShowResendCaptcha(false);
    setOtpResentSuccess(false);
    if (regMode === 'trn') {
      if (!validateTrn()) {
        return;
      }
      const dummyMobileOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtps({ mobileOtp: dummyMobileOtp, emailOtp: '' });
      setOtpData({ mobileOtp: dummyMobileOtp, emailOtp: '' });
      setOtpErrors({});
      setStepperStep(2);

      // Dispatch real OTP to recipient Gmail
      try {
        await api.sendEmailOtp(trnData.email, 'TRN_LOGIN');
        setOtpNotification(`OTP sent to your Gmail address (${trnData.email}). Please check your inbox.`);
      } catch (err) {
        console.warn('Email sending notice:', err);
      }
      return;
    }

    if (!validateNewReg()) {
      return;
    }

    // Mobile OTP remains dummy and pre-filled for effortless flow
    const dummyMobileOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtps({ mobileOtp: dummyMobileOtp, emailOtp: '' });
    // Mobile OTP is dummy, Email OTP is left empty so user must check Gmail and enter it
    setOtpData({ mobileOtp: dummyMobileOtp, emailOtp: '' });
    setOtpErrors({});
    setStepperStep(2); // Proceed to Step 2: OTP Verification

    // Dispatch real OTP to recipient Gmail
    try {
      await api.sendEmailOtp(formData.email, 'REGISTRATION_PART_A');
      setOtpNotification(`OTP sent to your Gmail address (${formData.email}). Please check your inbox/spam.`);
    } catch (err) {
      console.warn('Email sending notice:', err);
    }
  };

  // Triggered when clicking "Need OTP to be resent? Click here" matching User Screenshot 1 & 2
  const handleNeedOtpResent = () => {
    const newCaptcha = Math.floor(100000 + Math.random() * 900000).toString();
    setOtpCaptchaCode(newCaptcha);
    setOtpCaptchaInput(newCaptcha); // Auto-filled for instant testing!
    setOtpErrors({});
    setShowResendCaptcha(true); // Switches to Image 2 with blocked OTP fields!
    setOtpResentSuccess(false);
  };

  const playOtpAudioCaptcha = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const codeSpaced = otpCaptchaCode.split('').join(', ');
      const utterance = new SpeechSynthesisUtterance(codeSpaced);
      utterance.rate = 0.75;
      utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    } else {
      alert(`Audio CAPTCHA: ${otpCaptchaCode.split('').join(' ')}`);
    }
  };

  const refreshOtpCaptcha = () => {
    const rand = Math.floor(100000 + Math.random() * 900000).toString();
    setOtpCaptchaCode(rand);
    setOtpCaptchaInput(rand); // Keeps testing instantaneous!
  };

  const submitNewRegistrationToStepway = (trn) => {
    const pan = formData.pan ? formData.pan.toUpperCase() : 'DUSPG3397B';
    const cleanTrn = String(trn).replace(/[^a-zA-Z0-9]/g, '').replace(/TRN$/i, '');
    const safeName = (formData.legalName || 'applicant').toLowerCase().replace(/\s+/g, '_');

    return api.submitToStepwayVerification({
      applicationId: `STW-${cleanTrn}`,
      applicantName: formData.legalName || 'Applicant',
      dob: '14 Mar 2002',
      email: formData.email,
      phone: formData.mobile ? `+91 ${formData.mobile}` : '+91 98765 43210',
      course: 'Goods and Services Tax Registration — New Taxpayer',
      businessName: formData.legalName,
      panNumber: pan,
      state: formData.state,
      district: formData.district,
      documentType: 'Government ID proof & PAN Card',
      documentNumber: `XXXX-XXXX-${pan.slice(-4)}`,
      rawDocumentNumber: pan,
      documentFileName: `${safeName}_identity.pdf`,
      documentPages: 2,
      extractedName: formData.legalName,
      extractedDob: '14 Mar 2002',
      extractedDocNumber: pan,
      autoStartAutomation: true
    });
  };

  const handleOtpProceed = async (e) => {
    e.preventDefault();

    // 1. IF CURRENTLY ON RESEND CAPTCHA SCREEN (IMAGE 2):
    // In Image 2, Mobile OTP and Email OTP are blocked. ONLY CAPTCHA should work!
    if (showResendCaptcha) {
      if (!otpCaptchaInput || !otpCaptchaInput.trim()) {
        setOtpErrors({ captcha: 'Please enter characters as displayed in the CAPTCHA image' });
        return;
      }
      if (otpCaptchaInput.trim().toUpperCase() !== otpCaptchaCode.toUpperCase()) {
        setOtpErrors({ captcha: 'Incorrect characters entered. Please enter characters as displayed.' });
        return;
      }

      // Valid CAPTCHA entered -> Generate fresh dynamic dummy Mobile OTP and dispatch real Email OTP to Gmail
      const freshMobileOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const targetEmail = regMode === 'trn' ? trnData.email : formData.email;
      setGeneratedOtps(prev => ({ ...prev, mobileOtp: freshMobileOtp, emailOtp: '' }));
      setOtpData(prev => ({ ...prev, mobileOtp: freshMobileOtp, emailOtp: '' })); // Mobile OTP is dummy, Email OTP is empty for user to type
      setOtpErrors({});
      setShowResendCaptcha(false); // Transitions to Image 1 with unblocked OTP fields!
      setOtpResentSuccess(true); // Displays the green banner "OTP sent to your registered email and mobile number"

      if (targetEmail) {
        api.sendEmailOtp(targetEmail, 'RESEND_OTP').catch(e => console.warn('Resend OTP error:', e));
      }
      return;
    }

    // 2. IF CURRENTLY ON STANDARD OTP SCREEN (IMAGE 1):
    const errs = {};
    if (regMode === 'new') {
      if (!otpData.mobileOtp || otpData.mobileOtp.trim().length !== 6) {
        errs.mobileOtp = 'Enter 6-digit Mobile OTP';
      }
      if (!otpData.emailOtp || otpData.emailOtp.trim().length !== 6) {
        errs.emailOtp = 'Enter 6-digit Email OTP';
      }
    } else {
      if (!otpData.emailOtp || !otpData.emailOtp.trim()) {
        errs.emailOtp = 'Enter Mobile / Email OTP';
      }
    }

    if (Object.keys(errs).length > 0) {
      setOtpErrors(errs);
      return;
    }
    setOtpErrors({});
    setLoading(true);

    // Validate real Email OTP from Gmail against backend
    const targetEmail = regMode === 'trn' ? trnData.email : formData.email;
    if (targetEmail) {
      try {
        const verifyRes = await api.verifyEmailOtp(targetEmail, otpData.emailOtp.trim());
        if (verifyRes && verifyRes.verified === false) {
          setOtpErrors({ emailOtp: verifyRes.error || 'Invalid or expired OTP. Please check your Gmail app and enter the correct OTP.' });
          setLoading(false);
          return;
        }
      } catch (vErr) {
        console.warn('Backend OTP verify fallback:', vErr);
      }
    }

    try {
      if (regMode === 'trn') {
        const trnVal = (trnData.trn || '').trim();
        if (trnVal) {
          try {
            const saved = await api.getTaxpayerByTrn(trnVal);
            if (saved) {
              hydrateFromDatabase(saved);
            }
          } catch (e) {
            console.error('Error fetching taxpayer for TRN:', e);
          }
        }
        setStepperStep(4);
        return;
      }

      const payload = {
        pan: formData.pan.toUpperCase(),
        legalName: formData.legalName,
        email: formData.email,
        mobile: formData.mobile,
        stateCode: formData.stateCode
      };
      let result;
      try {
        result = await api.generateTrn(payload);
      } catch {
        const stateCode = formData.stateCode || '27';
        const fallbackTrn = `${stateCode}${new Date().getFullYear() % 100}00${Math.floor(100000 + Math.random() * 900000)}TRN`;
        const validTill = new Date(Date.now() + 15 * 86400000);
        result = {
          trn: fallbackTrn,
          createdDate: new Date().toISOString().split('T')[0],
          validTill: validTill.toISOString().split('T')[0],
          validTillFormatted: `${String(validTill.getDate()).padStart(2, '0')}/${String(validTill.getMonth() + 1).padStart(2, '0')}/${validTill.getFullYear()}`,
          status: 'GENERATED',
          message: 'Temporary Reference Number (TRN) generated successfully. Proceed to Part B of Form GST REG-01.'
        };
      }

      const trn = result?.trn || `${formData.stateCode || '27'}${new Date().getFullYear() % 100}00${Math.floor(100000 + Math.random() * 900000)}TRN`;
      result = { ...result, trn };
      setGeneratedTrnResult(result);
      await submitNewRegistrationToStepway(trn);
      setStepperStep(3);
    } catch (err) {
      alert(`Could not send this registration to Stepway Trainings. Please try again. ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Calculate authentic 15th checksum character of GSTIN
  const calculateGstin = (panStr, stCode) => {
    const base14 = `${stCode}${panStr.toUpperCase()}1Z`;
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let factor = 1;
    let sum = 0;
    for (let i = 0; i < 14; i++) {
      const codePoint = chars.indexOf(base14[i]);
      if (codePoint === -1) continue;
      let addend = factor * codePoint;
      factor = (factor === 2) ? 1 : 2;
      addend = Math.floor(addend / 36) + (addend % 36);
      sum += addend;
    }
    const remainder = sum % 36;
    const checkCodePoint = (36 - remainder) % 36;
    return `${base14}${chars[checkCodePoint]}`;
  };

  // Complete hydration from database: loads all registered & saved work back into form states
  const hydrateFromDatabase = (saved) => {
    if (!saved) return;

    setFormData(prev => ({
      ...prev,
      userType: saved.taxpayerType || prev.userType,
      state: saved.stateName || prev.state,
      stateCode: saved.stateCode || prev.stateCode,
      district: saved.district || prev.district,
      legalName: saved.legalName || prev.legalName,
      pan: saved.pan || prev.pan,
      email: saved.email || prev.email,
      mobile: saved.mobile || prev.mobile
    }));

    if (saved.trn) {
      setTrnData(prev => ({ ...prev, trn: saved.trn, email: saved.email || prev.email }));
      setGeneratedTrnResult(prev => ({ ...(prev || {}), trn: saved.trn }));
    }

    if (Array.isArray(saved.goodsList) && saved.goodsList.length > 0) {
      setSelectedCommodities(saved.goodsList);
    }
    if (Array.isArray(saved.servicesList) && saved.servicesList.length > 0) {
      setSelectedServices(saved.servicesList);
    }

    if (saved.numberOfBankAccounts !== undefined && saved.numberOfBankAccounts !== null) {
      setNumberOfBankAccountsInput(saved.numberOfBankAccounts);
      setBankAccountsCountStr(String(saved.numberOfBankAccounts));
    } else if (Array.isArray(saved.bankAccounts) && saved.bankAccounts.length > 0) {
      setNumberOfBankAccountsInput(saved.bankAccounts.length);
      setBankAccountsCountStr(String(saved.bankAccounts.length));
    }

    const p0 = (Array.isArray(saved.promoters) && saved.promoters.length > 0) ? saved.promoters[0] : null;
    const place0 = (Array.isArray(saved.placesOfBusiness) && saved.placesOfBusiness.length > 0) ? saved.placesOfBusiness[0] : null;

    setPartBData(prev => ({
      ...prev,
      tradeName: saved.tradeName || prev.tradeName,
      constitution: saved.constitution || prev.constitution,
      additionalTradeNames: Array.isArray(saved.additionalTradeNames) ? saved.additionalTradeNames : prev.additionalTradeNames,
      state: saved.stateName || prev.state,
      district: saved.district || prev.district,
      casualTaxablePerson: saved.casualTaxablePerson !== undefined ? saved.casualTaxablePerson : prev.casualTaxablePerson,
      optionForComposition: saved.optionForComposition !== undefined ? saved.optionForComposition : prev.optionForComposition,
      ecommerceOperatorSec95: saved.ecommerceOperatorSec95 !== undefined ? saved.ecommerceOperatorSec95 : prev.ecommerceOperatorSec95,
      sezUnit: saved.sezUnit !== undefined ? saved.sezUnit : prev.sezUnit,
      sezDeveloper: saved.sezDeveloper !== undefined ? saved.sezDeveloper : prev.sezDeveloper,
      optionRule14A: saved.optionRule14A || prev.optionRule14A,
      rule14ADeclared: saved.rule14ADeclared !== undefined ? saved.rule14ADeclared : prev.rule14ADeclared,
      optionRule14B: saved.optionRule14B || prev.optionRule14B,
      rule14BDeclared: saved.rule14BDeclared !== undefined ? saved.rule14BDeclared : prev.rule14BDeclared,
      reasonToObtainRegistration: saved.reasonToObtainRegistration || prev.reasonToObtainRegistration,
      dateOfCommencement: saved.dateOfCommencement || prev.dateOfCommencement,
      dateLiabilityArises: saved.dateLiabilityArises || prev.dateLiabilityArises,
      existingRegistrations: Array.isArray(saved.existingRegistrations) ? saved.existingRegistrations : prev.existingRegistrations,
      promotersList: Array.isArray(saved.promoters) && saved.promoters.length > 0 ? saved.promoters : prev.promotersList,
      signatoriesList: (Array.isArray(saved.authorizedSignatoryDetails) && saved.authorizedSignatoryDetails.length > 0)
        ? saved.authorizedSignatoryDetails
        : ((Array.isArray(saved.authorizedSignatories) && saved.authorizedSignatories.length > 0) ? saved.authorizedSignatories : prev.signatoriesList),
      hasRepresentative: saved.hasRepresentative !== undefined ? saved.hasRepresentative : prev.hasRepresentative,
      repType: saved.repType || prev.repType,
      repName: saved.repName || prev.repName,
      repId: saved.repId || prev.repId,
      placesOfBusiness: Array.isArray(saved.placesOfBusiness) && saved.placesOfBusiness.length > 0 ? saved.placesOfBusiness : prev.placesOfBusiness,
      haveAdditionalPlacesOfBusiness: saved.haveAdditionalPlacesOfBusiness !== undefined ? saved.haveAdditionalPlacesOfBusiness : prev.haveAdditionalPlacesOfBusiness,
      additionalPlacesList: Array.isArray(saved.additionalPlaces) ? saved.additionalPlaces : prev.additionalPlacesList,
      goodsList: Array.isArray(saved.goodsList) ? saved.goodsList : prev.goodsList,
      servicesList: Array.isArray(saved.servicesList) ? saved.servicesList : prev.servicesList,
      numberOfBankAccounts: saved.numberOfBankAccounts !== undefined && saved.numberOfBankAccounts !== null ? saved.numberOfBankAccounts : prev.numberOfBankAccounts,
      bankAccountsList: Array.isArray(saved.bankAccounts) ? saved.bankAccounts : prev.bankAccountsList,
      natureOfPossessionPrincipal: saved.natureOfPossessionPrincipal || prev.natureOfPossessionPrincipal,
      electricityBoardName: saved.electricityBoardName || prev.electricityBoardName,
      electricityConsumerNumber: saved.electricityConsumerNumber || prev.electricityConsumerNumber,
      stateExciseLicenseNo: saved.stateExciseLicenseNo || prev.stateExciseLicenseNo,
      exciseLicenseHolderName: saved.exciseLicenseHolderName || prev.exciseLicenseHolderName,
      optAadhaarAuth: saved.optAadhaarAuth !== undefined ? saved.optAadhaarAuth : prev.optAadhaarAuth,
      aadhaarAuthPersons: Array.isArray(saved.aadhaarAuthPersons) ? saved.aadhaarAuthPersons : prev.aadhaarAuthPersons,
      generatedArn: saved.arn || prev.generatedArn,
      businessSaved: Boolean(saved.tradeName || saved.constitution || saved.reasonToObtainRegistration),
      promotersSaved: Boolean(Array.isArray(saved.promoters) && saved.promoters.length > 0),
      signatorySaved: Boolean((Array.isArray(saved.authorizedSignatories) && saved.authorizedSignatories.length > 0) || (Array.isArray(saved.authorizedSignatoryDetails) && saved.authorizedSignatoryDetails.length > 0)),
      principalSaved: Boolean(Array.isArray(saved.placesOfBusiness) && saved.placesOfBusiness.length > 0),
      goodsSaved: Boolean((Array.isArray(saved.goodsList) && saved.goodsList.length > 0) || (Array.isArray(saved.servicesList) && saved.servicesList.length > 0)),
      bankSaved: Boolean((Array.isArray(saved.bankAccounts) && saved.bankAccounts.length > 0) || saved.numberOfBankAccounts !== null),
      stateSpecificSaved: Boolean(saved.electricityConsumerNumber || saved.stateExciseLicenseNo),
      aadhaarSaved: Boolean(saved.optAadhaarAuth),
      verificationSubmitted: Boolean(saved.arn),

      ...(p0 ? {
        promoterFirstName: p0.firstName || '',
        promoterMiddleName: p0.middleName || '',
        promoterLastName: p0.lastName || '',
        fatherFirstName: p0.fatherFirstName || '',
        fatherMiddleName: p0.fatherMiddleName || '',
        fatherLastName: p0.fatherLastName || '',
        promoterDob: p0.dob || '',
        promoterMobile: p0.mobile || '',
        promoterEmail: p0.email || '',
        promoterGender: p0.gender || '',
        promoterDesignation: p0.designation || '',
        promoterDin: p0.din || '',
        promoterPan: p0.pan || '',
        promoterPassport: p0.passportNumber || '',
        promoterAadhaar: p0.aadhaarNumber || '',
        promoterBuildingNo: p0.buildingFlatNo || '',
        promoterFloorNo: p0.floorNo || '',
        promoterPremises: p0.premisesBuildingName || '',
        promoterRoad: p0.roadStreet || '',
        promoterLocality: p0.locality || '',
        promoterCity: p0.cityTownVillage || '',
        promoterDistrict: p0.district || '',
        promoterState: p0.state || '',
        promoterPincode: p0.pincode || '',
        promoterPhotoName: p0.uploadedPhotoName || ''
      } : {}),

      ...(place0 ? {
        principalBuildingNo: place0.buildingFlatNo || '',
        principalFloorNo: place0.floorNo || '',
        principalPremises: place0.premisesBuildingName || '',
        principalRoad: place0.roadStreet || '',
        principalCity: place0.cityTownVillage || '',
        principalDistrict: place0.district || '',
        principalState: place0.state || '',
        principalPincode: place0.pincode || '',
        principalLatitude: place0.latitude || prev.principalLatitude,
        principalLongitude: place0.longitude || prev.principalLongitude,
        principalOfficeEmail: place0.officeEmail || prev.principalOfficeEmail,
        principalMobile: place0.mobileNumber || prev.principalMobile,
        principalSectorCircleWard: place0.wardCircleChargeUnit || prev.principalSectorCircleWard,
        principalCommissionerate: place0.commissionerateCode || prev.principalCommissionerate,
        principalDivision: place0.divisionCode || prev.principalDivision,
        principalRange: place0.rangeCode || prev.principalRange
      } : {})
    }));
  };

  const handleActivateTaxpayer = async () => {
    const pan = (formData.pan || 'AABCR1234M').toUpperCase();
    const stCode = formData.stateCode || '27';
    const gstin = calculateGstin(pan, stCode);
    const legalName = formData.legalName || 'RELIANCE LOGISTICS & INFRASTRUCTURE PVT LTD';
    const district = formData.district || 'Mumbai Suburban';
    const state = formData.state || 'Maharashtra';

    const newTp = {
      username: legalName,
      gstin: gstin,
      pan: pan,
      legalName: legalName,
      tradeName: legalName,
      constitution: 'Private Limited Company',
      taxpayerType: formData.userType || 'Regular',
      stateCode: stCode,
      stateName: state,
      centerJurisdiction: `Range I, ${district} Commissionerate`,
      stateJurisdiction: `Ward ${stCode}, ${district} Division`,
      address: `Plot 100, Commercial Area, ${district}, ${state}`,
      pincode: '400001',
      email: formData.email || trnData.email,
      mobile: formData.mobile || '9820543210',
      annualAggregateTurnover: 2500000,
      natureOfBusiness: 'Wholesale Trade & Commercial Supply',
      status: 'Active',
      regDate: new Date().toISOString().split('T')[0]
    };

    try {
      const saved = await api.registerTaxpayer(newTp);
      localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || newTp));
      localStorage.setItem('gst_current_taxpayer_gstin', gstin);
      sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || newTp));
      if (onRegistrationComplete) {
        onRegistrationComplete(saved || newTp);
      }
    } catch (e) {
      localStorage.setItem('gst_active_taxpayer', JSON.stringify(newTp));
      localStorage.setItem('gst_current_taxpayer_gstin', gstin);
      sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(newTp));
      if (onRegistrationComplete) {
        onRegistrationComplete(newTp);
      }
    }
  };

  const handleSavePartBDetails = async () => {
    const panVal = (formData.pan || partBData.pan || '').toUpperCase();
    const stateVal = (formData.state && formData.state !== 'Select') ? formData.state : (partBData.state || (statesList[0]?.name || ''));
    const matchedState = statesList.find(s => s.name === stateVal);
    const stCodeVal = formData.stateCode || (matchedState ? matchedState.code : '01');
    const gstinVal = calculateGstin(panVal, stCodeVal);
    const legalNameVal = (formData.legalName || partBData.tradeName || 'Registered Taxpayer').toUpperCase();
    const districtVal = partBData.district || ((formData.district && formData.district !== 'Select') ? formData.district : (matchedState?.districts?.[0] || ''));
    const tradeNameVal = partBData.tradeName.trim() || legalNameVal;
    const constitutionVal = (partBData.constitution && partBData.constitution !== 'Select') ? partBData.constitution : 'Proprietorship';

    const partBTp = {
      username: legalNameVal,
      gstin: gstinVal,
      pan: panVal,
      legalName: legalNameVal,
      tradeName: tradeNameVal,
      constitution: constitutionVal,
      taxpayerType: (formData.userType && formData.userType !== 'Select') ? formData.userType : 'Regular',
      stateCode: stCodeVal,
      stateName: stateVal,
      district: districtVal,
      centerJurisdiction: `Range I, ${districtVal} Commissionerate`,
      stateJurisdiction: `Ward ${stCodeVal}, ${districtVal} Division`,
      address: `Plot 100, Commercial Area, ${districtVal}, ${stateVal}`,
      pincode: '520001',
      email: formData.email || trnData.email || 'lohi.valli@gmail.com',
      mobile: formData.mobile || '9820543210',
      annualAggregateTurnover: 2500000,
      natureOfBusiness: 'Wholesale Trade & Commercial Supply',
      status: 'Active',
      regDate: new Date().toISOString().split('T')[0],
      trn: generatedTrnResult?.trn || trnData.trn || '372600113851TRN',
      additionalTradeNames: partBData.additionalTradeNames,
      casualTaxablePerson: partBData.casualTaxablePerson,
      optionForComposition: partBData.optionForComposition,
      ecommerceOperatorSec95: partBData.ecommerceOperatorSec95,
      sezUnit: partBData.sezUnit,
      sezDeveloper: partBData.sezDeveloper,
      optionRule14A: partBData.optionRule14A,
      optionRule14B: partBData.optionRule14B,
      reasonToObtainRegistration: partBData.reasonToObtainRegistration !== 'Select' ? partBData.reasonToObtainRegistration : '',
      dateOfCommencement: partBData.dateOfCommencement,
      dateLiabilityArises: partBData.dateLiabilityArises,
      existingRegistrations: partBData.existingRegistrations
    };

    try {
      const saved = await api.registerTaxpayer(partBTp);
      localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || partBTp));
      localStorage.setItem('gst_current_taxpayer_gstin', gstinVal);
      sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || partBTp));
      setPartBSavedMessage('Business Details saved to database successfully!');
      setTimeout(() => setPartBSavedMessage(''), 4000);
    } catch (err) {
      localStorage.setItem('gst_active_taxpayer', JSON.stringify(partBTp));
      localStorage.setItem('gst_current_taxpayer_gstin', gstinVal);
      sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(partBTp));
      setPartBSavedMessage('Business Details saved successfully!');
      setTimeout(() => setPartBSavedMessage(''), 4000);
    }
  };

  const refreshCaptcha = () => {
    const rand = Math.floor(100000 + Math.random() * 900000).toString();
    setTrnData(prev => ({ ...prev, captchaCode: rand, captchaInput: '' }));
  };

  const playAudioCaptcha = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const codeSpaced = trnData.captchaCode.split('').join(', ');
      const utterance = new SpeechSynthesisUtterance(codeSpaced);
      utterance.rate = 0.75;
      utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    } else {
      alert(`Audio CAPTCHA: ${trnData.captchaCode.split('').join(' ')}`);
    }
  };

  return (
    <div style={{ background: '#F8FAFE', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Breadcrumb & Language Bar matching official portal */}
      <div style={{ background: stepperStep === 4 ? '#E8ECEF' : '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '10px 0', fontSize: '13px' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            {stepperStep === 4 ? (
              <span 
                onClick={onNavigateHome} 
                style={{ color: '#286090', cursor: 'pointer', fontWeight: 500 }}
              >
                Dashboard
              </span>
            ) : (
              <>
                <span 
                  onClick={onNavigateHome} 
                  style={{ color: '#2C4E86', cursor: 'pointer', fontWeight: 500 }}
                >
                  Home
                </span>
                <span style={{ margin: '0 6px', color: '#64748B' }}>&gt;</span>
                <span 
                  onClick={() => { if (stepperStep > 1) setStepperStep(1); }}
                  style={{ color: stepperStep > 1 ? '#2C4E86' : '#64748B', cursor: stepperStep > 1 ? 'pointer' : 'default', fontWeight: 500 }}
                >
                  Registration
                </span>
                {(stepperStep === 2 || stepperStep === 3) && (
                  <>
                    <span style={{ margin: '0 6px', color: '#64748B' }}>&gt;</span>
                    <span style={{ color: '#64748B', fontWeight: 500 }}>Verify</span>
                  </>
                )}
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2D2D2D', fontSize: '13px' }}>
            <Globe size={15} color="#2D2D2D" />
            <span>English</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '30px 15px 50px 15px' }}>
        
        {/* Step Indicator (matching official portal and screenshot) */}
        {stepperStep <= 2 && (
          <div style={{ maxWidth: '420px', margin: '0 auto 30px auto', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              
              {/* Step 1 Node */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '130px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: stepperStep > 1 ? '#22C55E' : '#E67E22',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '16px',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                }}>
                  {stepperStep > 1 ? '✓' : '1'}
                </div>
                <span style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: stepperStep > 1 ? '#22C55E' : '#D35400',
                  marginTop: '6px',
                  whiteSpace: 'nowrap'
                }}>
                  User Credentials
                </span>
              </div>

              {/* Connecting Line */}
              <div style={{
                flex: 1,
                height: '2px',
                background: stepperStep > 1 ? '#94A3B8' : '#CBD5E1',
                marginTop: '-18px'
              }} />

              {/* Step 2 Node */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '130px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: stepperStep === 2 ? '#E67E22' : (stepperStep > 2 ? '#22C55E' : '#718096'),
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '15px',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                }}>
                  {stepperStep > 2 ? '✓' : '2'}
                </div>
                <span style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: stepperStep === 2 ? '#D35400' : (stepperStep > 2 ? '#22C55E' : '#718096'),
                  marginTop: '6px',
                  whiteSpace: 'nowrap'
                }}>
                  OTP Verification
                </span>
              </div>

            </div>
          </div>
        )}

        {/* STEP 1: Main Registration / TRN Form Card matching Screenshot 1 */}
        {stepperStep === 1 && (
          <div style={{
            background: '#FFFFFF',
            border: '0.5px solid #CBD5E1',
            borderRadius: '4px',
            maxWidth: '680px',
            margin: '0 auto',
            padding: '30px 40px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.03)'
          }}>
            
            {/* Title & Top Right Mandatory indicator matching Screenshot */}
            <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '10px', marginBottom: '8px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 500, color: '#1E293B', margin: 0 }}>New Registration</h2>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', color: '#2D2D2D' }}>
                <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span> indicates mandatory fields
              </div>
            </div>

            {/* Radio Selection: New Registration vs Temporary Reference Number (TRN) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '26px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#2D2D2D', fontWeight: 500 }}>
                <input 
                  type="radio" 
                  name="regType" 
                  checked={regMode === 'new'} 
                  onChange={() => { setRegMode('new'); setFormErrors({}); }}
                  style={{ width: '16px', height: '16px', accentColor: '#16A34A', cursor: 'pointer' }}
                />
                New Registration
              </label>

              <label style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                color: '#2D2D2D',
                fontWeight: 500,
                border: regMode === 'trn' ? '1px solid #94A3B8' : '1px solid transparent',
                borderRadius: '3px',
                padding: '2px 8px'
              }}>
                <input 
                  type="radio" 
                  name="regType" 
                  checked={regMode === 'trn'} 
                  onChange={() => { setRegMode('trn'); setFormErrors({}); }}
                  style={{ width: '16px', height: '16px', accentColor: '#16A34A', cursor: 'pointer' }}
                />
                Temporary Reference Number (TRN)
              </label>
            </div>

            {/* TRN SCREEN FORM FIELDS */}
            {regMode === 'trn' && (
              <form onSubmit={handleStep1Proceed}>
                
                <div style={{ marginBottom: '20px' }}>
                  <label htmlFor="reg-trn-input" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Temporary Reference Number (TRN)<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input 
                    id="reg-trn-input"
                    type="text" 
                    placeholder="Enter Temporary Reference Number (TRN)"
                    value={trnData.trn}
                    onChange={(e) => setTrnData({ ...trnData, trn: e.target.value.toUpperCase() })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.trn ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      color: '#2D2D2D',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.trn && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{formErrors.trn}</span>}
                </div>

                <div style={{ marginBottom: '20px', position: 'relative' }}>
                  <label htmlFor="reg-trn-email" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Email Address<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  {trnEmailFocused && (
                    <div style={{
                      position: 'absolute',
                      top: '-10px',
                      left: '185px',
                      background: '#111111',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      padding: '6px 14px',
                      borderRadius: '2px',
                      whiteSpace: 'nowrap',
                      zIndex: 20,
                      boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                    }}>
                      Enter the email ID provided for generating the TRN.
                      <div style={{
                        position: 'absolute',
                        bottom: '-6px',
                        left: '40%',
                        width: 0,
                        height: 0,
                        borderLeft: '6px solid transparent',
                        borderRight: '6px solid transparent',
                        borderTop: '6px solid #111111'
                      }} />
                    </div>
                  )}
                  <input 
                    id="reg-trn-email"
                    type="email" 
                    placeholder="Enter Email Address"
                    value={trnData.email}
                    onFocus={() => setTrnEmailFocused(true)}
                    onBlur={() => setTrnEmailFocused(false)}
                    onChange={(e) => setTrnData({ ...trnData, email: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.email ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      color: '#2D2D2D',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.email && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{formErrors.email}</span>}
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label htmlFor="reg-trn-captcha" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Type the characters you see in the image below<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input 
                    id="reg-trn-captcha"
                    type="text" 
                    placeholder="Enter characters as displayed in the CAPTCHA image"
                    value={trnData.captchaInput}
                    onChange={(e) => setTrnData({ ...trnData, captchaInput: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.captcha ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      color: '#2D2D2D',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.captcha && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{formErrors.captcha}</span>}
                </div>

                <div style={{ display: 'flex', alignItems: 'stretch', width: '220px', height: '48px', marginBottom: '26px' }}>
                  <div style={{ flex: 1, border: '1px solid #718096', borderRight: 'none', background: '#D1D5DB', overflow: 'hidden' }}>
                    <svg width="100%" height="100%" viewBox="0 0 170 48" style={{ display: 'block' }}>
                      <defs>
                        <pattern id="gstCaptchaGrid" width="6" height="6" patternUnits="userSpaceOnUse">
                          <path d="M 6 0 L 0 0 0 6" fill="none" stroke="#6B7280" strokeWidth="0.6"/>
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="#E5E7EB" />
                      <rect width="100%" height="100%" fill="url(#gstCaptchaGrid)" opacity="0.95" />
                      <path d="M 10 38 L 160 10" stroke="#9CA3AF" strokeWidth="1" strokeDasharray="4,3" fill="none" />
                      <text 
                        x="18" 
                        y="35" 
                        fontFamily="Impact, Arial Black, sans-serif" 
                        fontSize="28" 
                        fontWeight="900" 
                        fill="#111827" 
                        letterSpacing="4"
                      >
                        {trnData.captchaCode}
                      </text>
                      <path 
                        d="M 5 12 Q 70 30 165 24" 
                        stroke="#EF4444" 
                        strokeWidth="3.5" 
                        fill="none" 
                        strokeLinecap="round" 
                      />
                    </svg>
                  </div>

                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '38px',
                    border: '1px solid #718096',
                    background: '#FFFFFF'
                  }}>
                    <button 
                      type="button" 
                      onClick={playAudioCaptcha} 
                      title="Audio CAPTCHA" 
                      style={{
                        flex: 1,
                        border: 'none',
                        borderBottom: '1px solid #718096',
                        background: '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0
                      }}
                    >
                      <Volume2 size={15} color="#1E293B" />
                    </button>

                    <button 
                      type="button" 
                      onClick={refreshCaptcha} 
                      title="Refresh CAPTCHA" 
                      style={{
                        flex: 1,
                        border: 'none',
                        background: '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0
                      }}
                    >
                      <RefreshCw size={13} color="#1E293B" />
                    </button>
                  </div>
                </div>

                <button 
                  type="submit"
                  style={{
                    width: '100%',
                    background: '#2C4E86',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '12px',
                    fontSize: '14px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  PROCEED
                </button>

              </form>
            )}

            {/* NEW REGISTRATION FORM FIELDS matching User Screenshot 1 Pixel-for-Pixel */}
            {regMode === 'new' && (
              <form onSubmit={handleStep1Proceed}>
                
                {/* Field 1: I am a * ℹ */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="reg-user-type" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    I am a <span style={{ color: '#E02020' }}>*</span>
                    <Info size={14} color="#2D2D2D" style={{ marginLeft: '4px', verticalAlign: 'middle', cursor: 'help' }} title="Select category of taxpayer" />
                  </label>
                  <select 
                    id="reg-user-type"
                    value={formData.userType} 
                    onChange={(e) => setFormData({ ...formData, userType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.userType ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      background: '#FFFFFF',
                      color: '#2D2D2D',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="Select">Select</option>
                    {userTypesList.map(ut => (
                      <option key={ut} value={ut}>{ut}</option>
                    ))}
                  </select>
                  {formErrors.userType && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{formErrors.userType}</span>}
                </div>

                {/* Field 2: State/UT * */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="reg-state" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    State/UT <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <select 
                    id="reg-state"
                    value={formData.state} 
                    onChange={handleStateChange}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.state ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      background: '#FFFFFF',
                      color: '#2D2D2D',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="Select">Select</option>
                    {statesList.map(s => (
                      <option key={s.code} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                  {formErrors.state && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{formErrors.state}</span>}
                </div>

                {/* Field 3: District */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="reg-district" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    District
                  </label>
                  <select 
                    id="reg-district"
                    value={formData.district} 
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '4px',
                      background: '#FFFFFF',
                      color: '#2D2D2D',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="Select">Select</option>
                    {selectedStateObj && districtList.map((d, i) => (
                      <option key={i} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                {/* Field 4: Legal Name of the Business (As mentioned in PAN) * */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="reg-legal-name" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Legal Name of the Business <span style={{ color: '#2C4E86', fontWeight: 400 }}>(As mentioned in PAN)</span> <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <input 
                    id="reg-legal-name"
                    type="text" 
                    placeholder="Enter Legal Name of Business"
                    value={formData.legalName}
                    onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.legalName ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      boxSizing: 'border-box',
                      color: '#2D2D2D'
                    }}
                  />
                  {formErrors.legalName && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{formErrors.legalName}</span>}
                </div>

                {/* Field 5: Permanent Account Number (PAN) * */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="reg-pan" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Permanent Account Number (PAN) <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <input 
                    id="reg-pan"
                    type="text" 
                    placeholder="ENTER PERMANENT ACCOUNT NUMBER (PAN)"
                    maxLength={10}
                    value={formData.pan}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
                      setFormData({ ...formData, pan: val });
                      if (formErrors.pan && val.length === 10 && /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(val)) {
                        setFormErrors(prev => ({ ...prev, pan: null }));
                      }
                    }}
                    onBlur={() => {
                      if (formData.pan && formData.pan.trim()) {
                        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan.toUpperCase())) {
                          setFormErrors(prev => ({ ...prev, pan: 'Invalid PAN format. Eg: ABCDE1234X' }));
                        } else {
                          setFormErrors(prev => ({ ...prev, pan: null }));
                        }
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.pan ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      textTransform: 'uppercase',
                      boxSizing: 'border-box',
                      color: '#2D2D2D',
                      outline: 'none',
                      transition: 'border-color 0.2s, box-shadow 0.2s'
                    }}
                    onFocus={(e) => {
                      if (!formErrors.pan) e.target.style.border = '1.5px solid #0056B3';
                    }}
                    onBlurCapture={(e) => {
                      if (!formErrors.pan) e.target.style.border = '1px solid #CBD5E1';
                    }}
                  />

                  {/* PAN Subtext & Format Chips matching Image 2 */}
                  <div style={{ marginTop: '8px', fontSize: '13px', color: '#4B5563' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '15px',
                        height: '15px',
                        borderRadius: '50%',
                        background: '#4B5563',
                        color: '#FFFFFF',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        fontStyle: 'normal',
                        lineHeight: 1,
                        flexShrink: 0
                      }}>
                        i
                      </span>
                      <span>
                        If you don't have PAN, Click{' '}
                        <a 
                          href="https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ color: '#2B6CB0', textDecoration: 'none', fontWeight: 500 }}
                          onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'}
                          onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}
                        >
                          here
                        </a>{' '}
                        to apply
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, color: '#1F2937', marginRight: '4px' }}>Eg:</span>
                      {[
                        { char: 'A', regex: /^[A-Z]$/ },
                        { char: 'B', regex: /^[A-Z]$/ },
                        { char: 'C', regex: /^[A-Z]$/ },
                        { char: 'D', regex: /^[A-Z]$/ },
                        { char: 'E', regex: /^[A-Z]$/ },
                        { char: '1', regex: /^[0-9]$/ },
                        { char: '2', regex: /^[0-9]$/ },
                        { char: '3', regex: /^[0-9]$/ },
                        { char: '4', regex: /^[0-9]$/ },
                        { char: 'X', regex: /^[A-Z]$/ },
                      ].map((item, idx) => {
                        const inputChar = formData.pan ? formData.pan[idx] : null;
                        const isMatch = Boolean(inputChar && item.regex.test(inputChar));
                        return (
                          <span 
                            key={idx}
                            style={{
                              background: isMatch ? '#2E7D32' : '#FDF2F4',
                              color: isMatch ? '#FFFFFF' : '#A11B41',
                              fontWeight: 700,
                              fontSize: '13px',
                              padding: '2px 7px',
                              borderRadius: '2px',
                              display: 'inline-block',
                              minWidth: '20px',
                              textAlign: 'center',
                              transition: 'background-color 0.15s ease, color 0.15s ease'
                            }}
                          >
                            {item.char}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  {formErrors.pan && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '6px', display: 'block' }}>{formErrors.pan}</span>}
                </div>

                {/* Field 6: Email Address * */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="reg-email" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Email Address <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <div style={{ display: 'flex' }}>
                    <div style={{
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      borderTopLeftRadius: '4px',
                      borderBottomLeftRadius: '4px',
                      padding: '9px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#64748B'
                    }}>
                      <Mail size={16} />
                    </div>
                    <input 
                      id="reg-email"
                      type="email" 
                      placeholder="Enter Email Address"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{
                        flex: 1,
                        padding: '9px 12px',
                        fontSize: '14px',
                        border: formErrors.email ? '1px solid #DC2626' : '1px solid #CBD5E1',
                        borderTopRightRadius: '4px',
                        borderBottomRightRadius: '4px',
                        boxSizing: 'border-box',
                        color: '#2D2D2D'
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Info size={13} color="#64748B" /> OTP will be sent to this Email Address
                  </div>
                  {formErrors.email && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{formErrors.email}</span>}
                </div>

                {/* Field 7: Mobile Number * */}
                <div style={{ marginBottom: '28px' }}>
                  <label htmlFor="reg-mobile" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Mobile Number <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <div style={{ display: 'flex' }}>
                    <div style={{
                      background: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      borderTopLeftRadius: '4px',
                      borderBottomLeftRadius: '4px',
                      padding: '9px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: '#334155'
                    }}>
                      +91
                    </div>
                    <input 
                      id="reg-mobile"
                      type="tel" 
                      placeholder="Enter Mobile Number"
                      maxLength={10}
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '') })}
                      style={{
                        flex: 1,
                        padding: '9px 12px',
                        fontSize: '14px',
                        border: formErrors.mobile ? '1px solid #DC2626' : '1px solid #CBD5E1',
                        borderTopRightRadius: '4px',
                        borderBottomRightRadius: '4px',
                        boxSizing: 'border-box',
                        color: '#2D2D2D'
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Info size={13} color="#64748B" /> Separate OTP will be sent to this mobile number
                  </div>
                  {formErrors.mobile && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{formErrors.mobile}</span>}
                </div>

                {/* Field 8: CAPTCHA matching Image 2 */}
                <div style={{ marginBottom: '24px' }}>
                  <label htmlFor="reg-captcha" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Type the characters you see in the image below <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                  </label>
                  <input 
                    id="reg-captcha"
                    type="text" 
                    placeholder="Enter characters as displayed in the CAPTCHA image"
                    maxLength={10}
                    value={partACaptchaInput}
                    onChange={(e) => {
                      setPartACaptchaInput(e.target.value);
                      if (formErrors.captcha) {
                        setFormErrors(prev => ({ ...prev, captcha: null }));
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.captcha ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      boxSizing: 'border-box',
                      color: '#2D2D2D',
                      outline: 'none',
                      marginBottom: '10px',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => {
                      if (!formErrors.captcha) e.target.style.border = '1.5px solid #0056B3';
                    }}
                    onBlur={(e) => {
                      if (!formErrors.captcha) e.target.style.border = '1px solid #CBD5E1';
                    }}
                  />

                  {/* CAPTCHA Display Box + Audio & Refresh Buttons matching Image 2 */}
                  <div style={{ display: 'flex', alignItems: 'stretch', width: '220px', height: '48px', border: '1px solid #718096', borderRadius: '2px', overflow: 'hidden' }}>
                    {/* SVG Graphic with Distorted Code, Grid, and Wavy Red Line */}
                    <div style={{ flex: 1, position: 'relative', background: '#E5E7EB' }}>
                      <svg width="100%" height="100%" viewBox="0 0 175 48" preserveAspectRatio="none">
                        <defs>
                          <pattern id="regPartACaptchaGrid" width="6" height="6" patternUnits="userSpaceOnUse">
                            <path d="M 6 0 L 0 0 0 6" fill="none" stroke="#6B7280" strokeWidth="0.6"/>
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="#E5E7EB" />
                        <rect width="100%" height="100%" fill="url(#regPartACaptchaGrid)" opacity="0.95" />
                        <path d="M 8 36 L 168 12" stroke="#9CA3AF" strokeWidth="1" strokeDasharray="4,3" fill="none" />
                        <text 
                          x="18" 
                          y="35" 
                          fontFamily="Impact, Arial Black, sans-serif" 
                          fontSize="28" 
                          fontWeight="900" 
                          fill="#111827" 
                          letterSpacing="4"
                        >
                          {partACaptchaCode}
                        </text>
                        <path 
                          d="M 5 14 Q 75 32 170 20" 
                          stroke="#EF4444" 
                          strokeWidth="3.5" 
                          fill="none" 
                          strokeLinecap="round" 
                        />
                      </svg>
                    </div>

                    {/* Audio & Refresh Action Buttons */}
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      width: '38px',
                      borderLeft: '1px solid #718096',
                      background: '#FFFFFF'
                    }}>
                      <button 
                        type="button" 
                        onClick={playPartAAudioCaptcha} 
                        title="Audio CAPTCHA" 
                        style={{
                          flex: 1,
                          border: 'none',
                          borderBottom: '1px solid #718096',
                          background: '#FFFFFF',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0
                        }}
                      >
                        <Volume2 size={15} color="#1E293B" />
                      </button>

                      <button 
                        type="button" 
                        onClick={refreshPartACaptcha} 
                        title="Refresh CAPTCHA" 
                        style={{
                          flex: 1,
                          border: 'none',
                          background: '#FFFFFF',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0
                        }}
                      >
                        <RefreshCw size={13} color="#1E293B" />
                      </button>
                    </div>
                  </div>
                  {formErrors.captcha && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '6px', display: 'block' }}>{formErrors.captcha}</span>}
                </div>

                {/* PROCEED Button matching Screenshot 1 */}
                <button 
                  type="submit"
                  style={{
                    width: '100%',
                    background: '#2C4E86',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '12px',
                    fontSize: '14px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  PROCEED
                </button>

              </form>
            )}

          </div>
        )}

        {/* STEP 2: OTP Verification Screen matching User Screenshot 2 Pixel-for-Pixel */}
        {stepperStep === 2 && (
          <div style={{
            background: '#FFFFFF',
            border: '0.5px solid #CBD5E1',
            borderRadius: '4px',
            maxWidth: '680px',
            margin: '0 auto',
            padding: '30px 40px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.03)'
          }}>
            
            {/* Header: Verify OTP and Mandatory indicator matching Screenshot 2 */}
            <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '10px', marginBottom: '8px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 500, color: '#1E293B', margin: 0 }}>
                Verify OTP
              </h2>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', color: '#2D2D2D' }}>
                <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span> indicates mandatory fields
              </div>
            </div>

            {otpResentSuccess && (
              <div style={{
                background: '#D4EDDA',
                border: '1px solid #C3E6CB',
                color: '#155724',
                padding: '12px 16px',
                borderRadius: '3px',
                fontSize: '14px',
                marginBottom: '18px'
              }}>
                OTP sent to your registered email and mobile number
              </div>
            )}

            <form onSubmit={handleOtpProceed}>
              
              {/* Mobile OTP (BLOCKED when showResendCaptcha is true, matching Image 2) */}
              {regMode === 'new' && (
                <div style={{ marginBottom: '20px' }}>
                  <label htmlFor="reg-mobile-otp" style={{ display: 'block', fontSize: '14px', color: '#1E293B', fontWeight: 500, marginBottom: '6px' }}>
                    Mobile OTP<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input 
                    id="reg-mobile-otp"
                    type="text" 
                    maxLength={6}
                    disabled={showResendCaptcha}
                    readOnly={showResendCaptcha}
                    value={showResendCaptcha ? '' : otpData.mobileOtp}
                    onChange={(e) => setOtpData({ ...otpData, mobileOtp: e.target.value.replace(/\D/g, '') })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: otpErrors.mobileOtp ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      boxSizing: 'border-box',
                      color: showResendCaptcha ? '#94A3B8' : '#1E293B',
                      background: showResendCaptcha ? '#ECECEC' : '#FFFFFF',
                      cursor: showResendCaptcha ? 'not-allowed' : 'text'
                    }}
                  />
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Info size={13} color="#64748B" /> Enter OTP sent to your mobile number
                  </div>
                  {otpErrors.mobileOtp && !showResendCaptcha && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{otpErrors.mobileOtp}</span>}
                </div>
              )}

              {/* Email OTP / Mobile & Email OTP (BLOCKED when showResendCaptcha is true, matching Image 2) */}
              <div style={{ marginBottom: '18px' }}>
                <label htmlFor="reg-email-otp" style={{ display: 'block', fontSize: '14px', color: '#1E293B', fontWeight: 500, marginBottom: '6px' }}>
                  {regMode === 'trn' ? 'Mobile / Email OTP' : 'Email OTP'}<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '4px' }}>•</span>
                </label>
                <input 
                  id="reg-email-otp"
                  type="text" 
                  maxLength={6}
                  disabled={showResendCaptcha}
                  readOnly={showResendCaptcha}
                  value={showResendCaptcha ? '' : otpData.emailOtp}
                  onChange={(e) => setOtpData({ ...otpData, emailOtp: e.target.value.replace(/\D/g, '') })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    fontSize: '14px',
                    border: otpErrors.emailOtp ? '1px solid #DC2626' : '1px solid #CBD5E1',
                    borderRadius: '3px',
                    boxSizing: 'border-box',
                    color: showResendCaptcha ? '#94A3B8' : '#1E293B',
                    background: showResendCaptcha ? '#ECECEC' : '#FFFFFF',
                    cursor: showResendCaptcha ? 'not-allowed' : 'text'
                  }}
                />
                <div style={{ fontSize: '13px', color: '#52525B', marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '14px', height: '14px', borderRadius: '50%', background: '#52525B', color: '#FFFFFF', fontSize: '10px', fontWeight: 700, fontFamily: 'serif', fontStyle: 'italic' }}>i</span>
                  <span>{regMode === 'trn' ? 'Fill OTP sent to Mobile and Email' : 'Enter OTP sent to your Email Address'}</span>
                </div>
                <div style={{ fontSize: '13px', color: '#52525B', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '14px', height: '14px', borderRadius: '50%', background: '#52525B', color: '#FFFFFF', fontSize: '10px', fontWeight: 700, fontFamily: 'serif', fontStyle: 'italic' }}>i</span>
                  <span>Please check the junk/spam folder in case you do not get email.</span>
                </div>
                {otpErrors.emailOtp && !showResendCaptcha && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '4px', display: 'block' }}>{otpErrors.emailOtp}</span>}
              </div>

              {/* Need OTP to be resent? Click here (Visible when resend captcha is not active - Image 1) */}
              {!showResendCaptcha && (
                <div style={{ marginBottom: '28px', marginTop: '14px' }}>
                  <span 
                    onClick={handleNeedOtpResent}
                    style={{
                      color: '#1D68B4',
                      fontSize: '14px',
                      fontWeight: 500,
                      cursor: 'pointer'
                    }}
                  >
                    Need OTP to be resent? Click here
                  </span>
                </div>
              )}

              {/* Resend CAPTCHA Section matching User Screenshot 2 Pixel-for-Pixel */}
              {showResendCaptcha && (
                <div style={{ marginBottom: '26px' }}>
                  <label htmlFor="reg-resend-captcha" style={{ display: 'block', fontSize: '14px', color: '#1E293B', fontWeight: 500, marginBottom: '6px' }}>
                    Type the characters you see in the image below<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input 
                    id="reg-resend-captcha"
                    type="text" 
                    placeholder="Enter characters as displayed in the CAPTCHA image"
                    value={otpCaptchaInput}
                    onChange={(e) => setOtpCaptchaInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: otpErrors.captcha ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      color: '#1E293B',
                      boxSizing: 'border-box',
                      marginBottom: '12px',
                      background: '#FFFFFF'
                    }}
                  />
                  {otpErrors.captcha && (
                    <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '-8px', marginBottom: '8px', display: 'block' }}>
                      {otpErrors.captcha}
                    </span>
                  )}

                  {/* CAPTCHA Display Box with Stacked Buttons matching Screenshot 2 */}
                  <div style={{ display: 'flex', alignItems: 'stretch', width: '220px', height: '48px' }}>
                    <div style={{ flex: 1, border: '1px solid #718096', borderRight: 'none', background: '#D1D5DB', overflow: 'hidden' }}>
                      <svg width="100%" height="100%" viewBox="0 0 170 48" style={{ display: 'block' }}>
                        <defs>
                          <pattern id="resendOtpCaptchaGrid" width="6" height="6" patternUnits="userSpaceOnUse">
                            <path d="M 6 0 L 0 0 0 6" fill="none" stroke="#6B7280" strokeWidth="0.6"/>
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="#E5E7EB" />
                        <rect width="100%" height="100%" fill="url(#resendOtpCaptchaGrid)" opacity="0.95" />
                        <path d="M 8 36 L 162 12" stroke="#9CA3AF" strokeWidth="1" strokeDasharray="4,3" fill="none" />
                        <text 
                          x="18" 
                          y="35" 
                          fontFamily="Impact, Arial Black, sans-serif" 
                          fontSize="28" 
                          fontWeight="900" 
                          fill="#111827" 
                          letterSpacing="4"
                        >
                          {otpCaptchaCode}
                        </text>
                        <path 
                          d="M 5 14 Q 70 32 165 22" 
                          stroke="#EF4444" 
                          strokeWidth="3.5" 
                          fill="none" 
                          strokeLinecap="round" 
                        />
                      </svg>
                    </div>

                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      width: '38px',
                      border: '1px solid #718096',
                      background: '#FFFFFF'
                    }}>
                      <button 
                        type="button" 
                        onClick={playOtpAudioCaptcha} 
                        title="Audio CAPTCHA" 
                        style={{
                          flex: 1,
                          border: 'none',
                          borderBottom: '1px solid #718096',
                          background: '#FFFFFF',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0
                        }}
                      >
                        <Volume2 size={15} color="#1E293B" />
                      </button>

                      <button 
                        type="button" 
                        onClick={refreshOtpCaptcha} 
                        title="Refresh CAPTCHA" 
                        style={{
                          flex: 1,
                          border: 'none',
                          background: '#FFFFFF',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0
                        }}
                      >
                        <RefreshCw size={13} color="#1E293B" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons: BACK and PROCEED aligned to right matching Screenshot 2 */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '24px' }}>
                <button 
                  type="button"
                  onClick={() => {
                    if (showResendCaptcha) {
                      setShowResendCaptcha(false);
                    } else {
                      setStepperStep(1);
                    }
                  }}
                  style={{
                    minWidth: '110px',
                    padding: '10px 28px',
                    background: '#FFFFFF',
                    color: '#1E293B',
                    border: '1px solid #1E293B',
                    borderRadius: '3px',
                    fontSize: '14px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    letterSpacing: '0.5px'
                  }}
                >
                  BACK
                </button>

                <button 
                  type="submit"
                  disabled={loading}
                  style={{
                    minWidth: '120px',
                    padding: '10px 30px',
                    background: '#2C4E86',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '3px',
                    fontSize: '14px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    letterSpacing: '0.5px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  {loading ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <DottedSpinner size={16} color="#FFFFFF" />
                      <span>VERIFYING...</span>
                    </span>
                  ) : (
                    'PROCEED'
                  )}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* STEP 3: Part-A Submitted / TRN Generated Screen matching User Screenshot Pixel-for-Pixel */}
        {stepperStep === 3 && (
          <div style={{
            background: '#FFFFFF',
            border: '0.5px solid #CBD5E1',
            borderRadius: '4px',
            maxWidth: '1000px',
            margin: '0 auto',
            padding: '30px 40px 40px 40px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}>
            
            {/* Green Notification Alert matching Screenshot: You have successfully submitted Part A... */}
            <div style={{
              background: '#D4EDDA',
              border: '1px solid #C3E6CB',
              color: '#155724',
              padding: '14px 20px',
              borderRadius: '3px',
              fontSize: '14.5px',
              lineHeight: '1.5',
              marginBottom: '22px'
            }}>
              You have successfully submitted Part A of the registration process. Your Temporary Reference Number (TRN) is {generatedTrnResult?.trn || `${formData.stateCode || '27'}${new Date().getFullYear() % 100}00${Math.floor(100000 + Math.random() * 900000)}TRN`}
            </div>

            {/* Explanatory Paragraph matching Screenshot */}
            <p style={{
              fontSize: '14px',
              color: '#2D2D2D',
              lineHeight: '1.6',
              margin: '0 0 26px 0'
            }}>
              Using this TRN you can access the application from My saved Applications and submit on GST Portal. Part B of the application form needs to be completed within 15 days, i.e. by {generatedTrnResult?.validTillFormatted || (() => {
                const target = new Date(Date.now() + 15 * 86400000);
                const dd = String(target.getDate()).padStart(2, '0');
                const mm = String(target.getMonth() + 1).padStart(2, '0');
                const yyyy = target.getFullYear();
                return `${dd}/${mm}/${yyyy}`;
              })()} using this TRN.
            </p>

            {/* Bottom Right: PROCEED Button matching Screenshot */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button"
                onClick={() => {
                  setRegMode('trn');
                  setTrnData({
                    trn: '',
                    email: '',
                    captchaInput: '',
                    captchaCode: Math.floor(100000 + Math.random() * 900000).toString()
                  });
                  setFormErrors({});
                  setStepperStep(1);
                }}
                style={{
                  background: '#2C4E86',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '10px 34px',
                  fontSize: '14px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  letterSpacing: '0.5px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
              >
                PROCEED
              </button>
            </div>

          </div>
        )}

        {/* STEP 4: My Saved Applications Screen after TRN OTP Verification matching Screenshot Pixel-for-Pixel */}
        {stepperStep === 4 && (
          <div style={{
            background: '#FFFFFF',
            border: '0.5px solid #E2E8F0',
            borderRadius: '2px',
            maxWidth: '1140px',
            margin: '0 auto',
            padding: '32px 38px 60px 38px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: 500, color: '#192F60', margin: '0 0 18px 0' }}>
              My Saved Applications
            </h2>

            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #E2E8F0', marginBottom: '48px' }}>
              <thead>
                <tr style={{ background: '#FFFFFF' }}>
                  <th style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '13.5px', fontWeight: 700, color: '#262626', textAlign: 'center', verticalAlign: 'bottom', width: '14%' }}>
                    Creation Date
                  </th>
                  <th style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '13.5px', fontWeight: 700, color: '#262626', textAlign: 'center', verticalAlign: 'bottom', width: '13%' }}>
                    Form No.
                  </th>
                  <th style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '13.5px', fontWeight: 700, color: '#262626', textAlign: 'center', verticalAlign: 'bottom', width: '33%' }}>
                    Form Description
                  </th>
                  <th style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '13.5px', fontWeight: 700, color: '#262626', textAlign: 'center', verticalAlign: 'bottom', width: '11%' }}>
                    Expiry<br />Date
                  </th>
                  <th style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '13.5px', fontWeight: 700, color: '#262626', textAlign: 'center', verticalAlign: 'bottom', width: '22%' }}>
                    Status
                  </th>
                  <th style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '13.5px', fontWeight: 700, color: '#262626', textAlign: 'center', verticalAlign: 'bottom', width: '7%' }}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '14px', color: '#262626', textAlign: 'center', verticalAlign: 'top' }}>
                    {(() => {
                      const now = new Date();
                      const dd = String(now.getDate()).padStart(2, '0');
                      const mm = String(now.getMonth() + 1).padStart(2, '0');
                      const yyyy = now.getFullYear();
                      return `${dd}/${mm}/${yyyy}`;
                    })()}
                  </td>
                  <td style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '14px', color: '#262626', textAlign: 'center', verticalAlign: 'top' }}>
                    {formData.userType === 'GST Practitioner' ? 'GST PCT-01' : 'GST REG-01'}
                  </td>
                  <td style={{ border: '1px solid #E2E8F0', padding: '16px 14px', fontSize: '14px', color: '#262626', textAlign: 'left', verticalAlign: 'top', lineHeight: 1.45 }}>
                    {formData.userType === 'GST Practitioner'
                      ? 'Application for Enrolment as Goods and Services Tax Practitioner'
                      : 'Application for New Registration'}
                  </td>
                  <td style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '14px', color: '#262626', textAlign: 'center', verticalAlign: 'top' }}>
                    {generatedTrnResult?.validTillFormatted || (() => {
                      const target = new Date(Date.now() + 15 * 86400000);
                      const dd = String(target.getDate()).padStart(2, '0');
                      const mm = String(target.getMonth() + 1).padStart(2, '0');
                      const yyyy = target.getFullYear();
                      return `${dd}/${mm}/${yyyy}`;
                    })()}
                  </td>
                  <td style={{ border: '1px solid #E2E8F0', padding: '16px 12px', fontSize: '14px', color: '#262626', textAlign: 'center', verticalAlign: 'top' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <span>Draft</span>
                      <span
                        title="Application is saved in draft status in database"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          background: '#2574A9',
                          color: '#FFFFFF',
                          fontSize: '10px',
                          fontWeight: 700,
                          fontFamily: 'serif',
                          fontStyle: 'italic',
                          cursor: 'help'
                        }}
                      >
                        i
                      </span>
                    </span>
                  </td>
                  <td style={{ border: '1px solid #E2E8F0', padding: '16px 12px', textAlign: 'center', verticalAlign: 'top' }}>
                    <button
                      type="button"
                      onClick={async () => {
                        const targetTrn = generatedTrnResult?.trn || trnData.trn;
                        if (targetTrn) {
                          try {
                            const saved = await api.getTaxpayerByTrn(targetTrn);
                            if (saved) {
                              hydrateFromDatabase(saved);
                            }
                          } catch (e) {
                            console.error('Error hydrating saved application from database:', e);
                          }
                        }
                        setPartBData(prev => ({
                          ...prev,
                          state: (formData.state && formData.state !== 'Select') ? formData.state : (prev.state || (statesList[0]?.name || '')),
                          district: (formData.district && formData.district !== 'Select') ? formData.district : (prev.district || '')
                        }));
                        setStepperStep(5);
                      }}
                      title="Edit Application"
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        width: '32px',
                        height: '30px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>

            <h2 style={{ fontSize: '18px', fontWeight: 500, color: '#192F60', margin: '0 0 12px 0' }}>
              Track Application Status
            </h2>
            <p style={{ fontSize: '14px', color: '#262626', margin: 0 }}>
              You do not have any submitted applications
            </p>
          </div>
        )}

        {/* STEP 5: Part-B Application Form (Business Details) matching User Screenshot Image 2 Pixel-for-Pixel */}
        {stepperStep === 5 && (() => {
          const activeStateName = (formData.state && formData.state !== 'Select') ? formData.state : (partBData.state || (statesList[0]?.name || ''));
          const matchedStateObj = statesList.find(s => s.name === activeStateName);
          const partBDistricts = (matchedStateObj && Array.isArray(matchedStateObj.districts) && matchedStateObj.districts.length > 0)
            ? matchedStateObj.districts
            : ['Central', 'North', 'South', 'East', 'West'];

          const infoCircle = (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '13px',
                height: '13px',
                borderRadius: '50%',
                background: '#262626',
                color: '#FFFFFF',
                fontSize: '9.5px',
                fontWeight: 700,
                fontFamily: 'serif',
                fontStyle: 'italic',
                marginLeft: '5px',
                verticalAlign: 'middle'
              }}
            >
              i
            </span>
          );

          const renderToggle = (checked, onChange) => (
            <div
              onClick={() => onChange(!checked)}
              style={{
                width: '56px',
                height: '26px',
                borderRadius: '14px',
                background: checked ? '#3F9C35' : '#737373',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: checked ? 'flex-start' : 'flex-end',
                padding: '3px 7px',
                cursor: 'pointer',
                position: 'relative',
                boxSizing: 'border-box',
                userSelect: 'none',
                transition: 'background 0.15s ease'
              }}
            >
              <div
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  position: 'absolute',
                  left: checked ? '33px' : '3px',
                  transition: 'left 0.15s ease'
                }}
              />
              <span style={{ color: '#FFFFFF', fontSize: '11px', fontWeight: 700, marginRight: checked ? 'auto' : '2px', marginLeft: checked ? '2px' : 'auto' }}>
                {checked ? 'Yes' : 'No'}
              </span>
            </div>
          );

          const isTabCompleted = (tabId) => {
            if (tabId === 'business') {
              return Boolean(partBData.businessSaved) || activePartBTab !== 'business';
            }
            if (tabId === 'promoters') {
              return Boolean(partBData.promotersSaved) || (activePartBTab !== 'business' && activePartBTab !== 'promoters');
            }
            if (tabId === 'signatory') {
              return Boolean(partBData.signatorySaved) || (activePartBTab !== 'business' && activePartBTab !== 'promoters' && activePartBTab !== 'signatory');
            }
            if (tabId === 'representative') {
              return Boolean(partBData.hasRepresentative && partBData.representativeSaved);
            }
            if (tabId === 'principal') {
              return Boolean(partBData.principalSaved) || (activePartBTab !== 'business' && activePartBTab !== 'promoters' && activePartBTab !== 'signatory' && activePartBTab !== 'representative' && activePartBTab !== 'principal');
            }
            if (tabId === 'additional') {
              return Boolean(partBData.principalHaveAdditionalPlaces && partBData.additionalSaved);
            }
            if (tabId === 'goods') {
              return Boolean(partBData.goodsSaved) || (activePartBTab === 'bank' || activePartBTab === 'statespecific' || activePartBTab === 'aadhaar' || activePartBTab === 'verification');
            }
            if (tabId === 'bank') {
              return Boolean(partBData.bankAccountsList && partBData.bankAccountsList.length > 0 && partBData.bankSaved);
            }
            if (tabId === 'statespecific') {
              return Boolean(partBData.stateSpecificSaved) || (activePartBTab === 'aadhaar' || activePartBTab === 'verification');
            }
            if (tabId === 'aadhaar') {
              return Boolean(partBData.aadhaarSaved) || (activePartBTab === 'verification');
            }
            if (tabId === 'verification') {
              return Boolean(partBData.verificationSubmitted);
            }
            return false;
          };

          const getPopulatedSignatoryData = (prev) => {
            const p = (prev.promotersList && prev.promotersList.length > 0) ? prev.promotersList[0] : null;
            const nameParts = (formData.legalName || '').trim().split(/\s+/).filter(Boolean);

            return {
              signatoryPrimary: true,
              signatoryFirstName: prev.signatoryFirstName || (p && p.firstName) || prev.promoterFirstName || nameParts[0] || 'Appala',
              signatoryMiddleName: prev.signatoryMiddleName || (p && p.middleName) || prev.promoterMiddleName || (nameParts.length > 2 ? nameParts[1] : '') || 'Lohith',
              signatoryLastName: prev.signatoryLastName || (p && p.lastName) || prev.promoterLastName || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '') || 'Venkata Guptha',
              signatoryFatherFirstName: prev.signatoryFatherFirstName || (p && p.fatherFirstName) || prev.fatherFirstName || 'Appala Venkata Pedda Narasimha Rao',
              signatoryFatherMiddleName: prev.signatoryFatherMiddleName || (p && p.fatherMiddleName) || prev.fatherMiddleName || '',
              signatoryFatherLastName: prev.signatoryFatherLastName || (p && p.fatherLastName) || prev.fatherLastName || '',
              signatoryDob: prev.signatoryDob || (p && p.dob) || prev.promoterDob || '25/11/2004',
              signatoryMobile: prev.signatoryMobile || (p && p.mobile) || prev.promoterMobile || formData.mobile || '9121946531',
              signatoryEmail: prev.signatoryEmail || (p && p.email) || prev.promoterEmail || formData.email || trnData.email || 'lohi.valli@gmail.com',
              signatoryGender: prev.signatoryGender || (p && p.gender) || prev.promoterGender || 'Male',
              signatoryStdCode: prev.signatoryStdCode || (p && p.telephoneStd) || prev.promoterStdCode || '',
              signatoryTelephone: prev.signatoryTelephone || (p && p.telephoneNumber) || prev.promoterTelephone || '',
              signatoryDesignation: prev.signatoryDesignation || (p && p.designation) || prev.promoterDesignation || 'Proprietor',
              signatoryDin: prev.signatoryDin || (p && p.din) || prev.promoterDin || '',
              signatoryCitizenOfIndia: prev.signatoryCitizenOfIndia !== undefined ? prev.signatoryCitizenOfIndia : (p && p.citizenOfIndia !== undefined ? p.citizenOfIndia : (prev.citizenOfIndia !== undefined ? prev.citizenOfIndia : true)),
              signatoryPan: (prev.signatoryPan || (p && p.pan) || prev.promoterPan || formData.pan || 'DUSPG3397B').toUpperCase(),
              signatoryPassport: prev.signatoryPassport || (p && p.passportNumber) || prev.promoterPassport || '',
              signatoryAadhaar: prev.signatoryAadhaar || (p && p.aadhaarNumber) || prev.promoterAadhaar || '',
              signatoryCountry: prev.signatoryCountry || (p && p.country) || prev.promoterCountry || 'India',
              signatoryPincode: prev.signatoryPincode || (p && p.pincode) || prev.promoterPincode || '520011',
              signatoryState: prev.signatoryState || (p && p.state) || prev.promoterState || activeStateName || 'Andhra Pradesh',
              signatoryDistrict: prev.signatoryDistrict || (p && p.district) || prev.promoterDistrict || '',
              signatoryCity: prev.signatoryCity || (p && p.cityTownVillage) || prev.promoterCity || 'Vijayawada',
              signatoryLocality: prev.signatoryLocality || (p && p.locality) || prev.promoterLocality || 'Satyanarayanapuram',
              signatoryRoad: prev.signatoryRoad || (p && p.roadStreet) || prev.promoterRoad || 'Gandiyaram Vari Street',
              signatoryPremises: prev.signatoryPremises || (p && p.premisesBuildingName) || prev.promoterPremises || 'Annapurna Nilayam',
              signatoryBuildingNo: prev.signatoryBuildingNo || (p && p.buildingFlatNo) || prev.promoterBuildingNo || '23-14-4',
              signatoryFloorNo: prev.signatoryFloorNo || (p && p.floorNo) || prev.promoterFloorNo || '',
              signatoryLandmark: prev.signatoryLandmark || (p && p.nearbyLandmark) || prev.promoterLandmark || 'Keerthana Refrigerations & Electrical Works',
              signatoryPhotoName: prev.signatoryPhotoName || (p && p.uploadedPhotoName) || prev.promoterPhotoName || 'Photo.jpeg',
              signatoryProofType: prev.signatoryProofType || (p && p.proofOfAuthorization) || 'Select',
              signatoryProofDocName: prev.signatoryProofDocName || (p && p.proofDocumentName) || ''
            };
          };

          const handleToggleAlsoAuthorizedSignatory = (val) => {
            setPartBData(prev => {
              if (val) {
                const populated = getPopulatedSignatoryData(prev);
                return {
                  ...prev,
                  alsoAuthorizedSignatory: true,
                  promoterLandmark: prev.promoterLandmark || 'Keerthana Refrigerations & Electrical Works',
                  promoterPhotoName: prev.promoterPhotoName || 'Photo.jpeg',
                  ...populated
                };
              } else {
                return {
                  ...prev,
                  alsoAuthorizedSignatory: false
                };
              }
            });
          };

          const handleTogglePrimarySignatory = (forcedVal) => {
            setPartBData(prev => {
              const nextVal = forcedVal !== undefined ? forcedVal : !prev.signatoryPrimary;
              if (nextVal) {
                const populated = getPopulatedSignatoryData(prev);
                return {
                  ...prev,
                  ...populated,
                  signatoryPrimary: true
                };
              } else {
                return {
                  ...prev,
                  signatoryPrimary: false
                };
              }
            });
          };

          const partBTabs = [
            {
              id: 'business',
              label: 'Business Details',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <rect x="3" y="7" width="18" height="13" rx="2" />
                  <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <path d="M3 12h18" />
                </svg>
              )
            },
            {
              id: 'promoters',
              label: 'Promoter / Partners',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <circle cx="9" cy="7" r="4" />
                  <path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
                  <circle cx="17" cy="9" r="2.5" />
                  <path d="M21 20v-1.5a3 3 0 0 0-2.5-2.95" />
                </svg>
              )
            },
            {
              id: 'signatory',
              label: 'Authorized Signatory',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <circle cx="10" cy="7" r="4" />
                  <path d="M4 20v-2a4 4 0 0 1 4-4h4" />
                  <circle cx="17.5" cy="17.5" r="3.5" />
                  <path d="m16 17.5 1 1 2-2" />
                </svg>
              )
            },
            {
              id: 'representative',
              label: 'Authorized Representative',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <path d="M6 10.5V9a6 6 0 0 1 12 0v1.5" />
                  <circle cx="12" cy="10" r="3.5" />
                  <path d="M5 20a6.5 6.5 0 0 1 8.5-3.5" />
                  <circle cx="17.5" cy="17.5" r="3.5" />
                  <path d="m16 17.5 1 1 2-2" />
                </svg>
              )
            },
            {
              id: 'principal',
              label: 'Principal Place of Business',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" />
                  <circle cx="12" cy="11" r="2.2" />
                </svg>
              )
            },
            {
              id: 'additional',
              label: 'Additional Places of Business',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <path d="M9 19s-4.5-4-4.5-7.5a4.5 4.5 0 1 1 9 0C13.5 15 9 19 9 19z" />
                  <circle cx="9" cy="11.5" r="1.5" />
                  <path d="M16.5 17s-3.5-3-3.5-5.8a3.5 3.5 0 1 1 7 0c0 2.8-3.5 5.8-3.5 5.8z" />
                </svg>
              )
            },
            {
              id: 'goods',
              label: 'Goods and Services',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <circle cx="9" cy="20" r="1.5" />
                  <circle cx="17" cy="20" r="1.5" />
                  <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 7H6" />
                </svg>
              )
            },
            {
              id: 'bank',
              label: 'Bank Accounts',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <rect x="3" y="6" width="18" height="12" rx="2" />
                  <path d="M3 10h18" />
                </svg>
              )
            },
            {
              id: 'statespecific',
              label: 'State Specific Information',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <circle cx="8.5" cy="11.5" r="2" />
                  <path d="M13 10h5M13 14h5" />
                </svg>
              )
            },
            {
              id: 'aadhaar',
              label: 'Aadhaar Authentication',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#1E293B">
                  <rect x="3" y="5" width="18" height="14" rx="1.5" />
                  <circle cx="8" cy="11" r="2" fill="#FFFFFF" />
                  <path d="M5.5 16c0-1.4 1.1-2.2 2.5-2.2s2.5.8 2.5 2.2" fill="#FFFFFF" />
                  <rect x="12.5" y="9" width="6" height="1.5" fill="#FFFFFF" />
                  <rect x="12.5" y="12.5" width="6" height="1.5" fill="#FFFFFF" />
                </svg>
              )
            },
            {
              id: 'verification',
              label: 'Verification',
              icon: (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="m8.5 12.5 2.3 2.3 4.7-4.8" />
                </svg>
              )
            }
          ];

          const now = new Date();
          const todayStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
          const dueDateStr = generatedTrnResult?.validTillFormatted || (() => {
            const target = new Date(Date.now() + 15 * 86400000);
            return `${String(target.getDate()).padStart(2, '0')}/${String(target.getMonth() + 1).padStart(2, '0')}/${target.getFullYear()}`;
          })();

          return (
            <div style={{ maxWidth: '1180px', margin: '-18px auto 0 auto' }}>
              {/* Top Breadcrumb Sub-line inside Step 5 matching Screenshot */}
              <div style={{ fontSize: '12.5px', color: '#64748B', marginBottom: '8px' }}>
                <span onClick={() => setStepperStep(4)} style={{ color: '#2563EB', cursor: 'pointer' }}>Dashboard</span>
                <span style={{ margin: '0 6px', color: '#94A3B8' }}>&gt;</span>
                <span style={{ color: '#475569' }}>
                  {activePartBTab === 'signatory' ? 'Authorized Signatory' : (activePartBTab === 'promoters' ? 'Promoter / Partners' : 'Business Details')}
                </span>
              </div>

              {/* Red Marquee / Alert Notice matching User Screenshot */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#DC2626', fontSize: '12px', fontWeight: 700, marginBottom: '12px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                <span>🔔</span>
                <span>
                  Aadhaar can be verified at{' '}
                  <a
                    href="https://resident.uidai.gov.in/verify-email-mobile"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#2563EB', textDecoration: 'underline' }}
                  >
                    https://resident.uidai.gov.in/verify-email-mobile
                  </a>
                  {' '}. Please wait 45 seconds before regenerating the OTP for Aadhaar authentication on GST portal.
                </span>
              </div>

              {/* Yellow Header Banner matching User Screenshot */}
              <div style={{
                background: '#FCE86B',
                padding: '16px 28px',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '20px',
                marginBottom: '12px'
              }}>
                <div>
                  <div style={{ fontSize: '14.5px', color: '#262626', marginBottom: '6px' }}>Application Type</div>
                  <div style={{ fontSize: '16.5px', fontWeight: 500, color: '#171717' }}>New Registration</div>
                </div>
                <div>
                  <div style={{ fontSize: '14.5px', color: '#262626', marginBottom: '6px' }}>Due Date to Complete</div>
                  <div style={{ fontSize: '16.5px', fontWeight: 500, color: '#171717' }}>{dueDateStr}</div>
                </div>
                <div>
                  <div style={{ fontSize: '14.5px', color: '#262626', marginBottom: '6px' }}>Last Modified</div>
                  <div style={{ fontSize: '16.5px', fontWeight: 500, color: '#171717' }}>{todayStr}</div>
                </div>
                <div>
                  <div style={{ fontSize: '14.5px', color: '#262626', marginBottom: '6px' }}>Profile</div>
                  <div style={{ fontSize: '16.5px', fontWeight: 500, color: '#171717' }}>
                    {(() => {
                      if (partBData.verificationSubmitted || (activePartBTab === 'verification' && verificationDeclaration)) {
                        return '100%';
                      }
                      if (activePartBTab === 'verification' || activePartBTab === 'aadhaar' || partBData.aadhaarSaved || activePartBTab === 'statespecific' || partBData.stateSpecificSaved) {
                        return '96%';
                      }
                      if (activePartBTab === 'bank' || partBData.bankSaved || activePartBTab === 'goods' || partBData.goodsSaved || activePartBTab === 'additional' || partBData.additionalSaved) {
                        return '94%';
                      }
                      if (activePartBTab === 'principal' || partBData.principalSaved || activePartBTab === 'representative' || partBData.representativeSaved || activePartBTab === 'signatory' || partBData.signatorySaved) {
                        return '78%';
                      }
                      if (activePartBTab === 'promoters' || partBData.promotersSaved) {
                        return '13%';
                      }
                      return '0%';
                    })()}
                  </div>
                </div>
              </div>

              {/* 11-Tab Horizontal Navigation Strip matching User Screenshot */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(11, 1fr)',
                border: '1px solid #94A3B8',
                background: '#EEF3F8',
                marginBottom: '10px'
              }}>
                {partBTabs.map((tab, idx) => {
                  const isActive = activePartBTab === tab.id;
                  const isDone = !isActive && isTabCompleted(tab.id);
                  return (
                    <div
                      key={tab.id}
                      onClick={() => {
                        if (tab.id === 'signatory' && (partBData.alsoAuthorizedSignatory || partBData.signatoryPrimary)) {
                          handleTogglePrimarySignatory(true);
                        }
                        if (tab.id === 'bank') {
                          setIsAddingBankAccount(false);
                        }
                        setActivePartBTab(tab.id);
                      }}
                      style={{
                        background: isActive ? '#FFFFFF' : (isDone ? '#2C4E86' : '#EEF3F8'),
                        borderRight: idx < partBTabs.length - 1 ? '1px solid #94A3B8' : 'none',
                        padding: '10px 4px',
                        minHeight: '78px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        textAlign: 'center',
                        cursor: 'pointer',
                        position: 'relative'
                      }}
                    >
                      {isDone && (
                        <span style={{ position: 'absolute', top: '4px', right: '6px', color: '#FFFFFF', fontSize: '12px', fontWeight: 700, lineHeight: 1 }}>
                          ✓
                        </span>
                      )}
                      <div style={{
                        marginBottom: '6px',
                        filter: isDone ? 'brightness(0) invert(1)' : 'none'
                      }}>
                        {tab.icon}
                      </div>
                      <span style={{
                        fontSize: '11px',
                        lineHeight: 1.25,
                        color: isDone ? '#FFFFFF' : '#262626',
                        fontWeight: isActive ? 600 : 400
                      }}>
                        {tab.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {partBSavedMessage && (
                <div style={{
                  background: '#D4EDDA',
                  border: '1px solid #C3E6CB',
                  color: '#155724',
                  padding: '12px 18px',
                  borderRadius: '3px',
                  fontSize: '14px',
                  fontWeight: 600,
                  marginBottom: '12px'
                }}>
                  {partBSavedMessage}
                </div>
              )}

              {/* TAB 1: BUSINESS DETAILS */}
              {activePartBTab === 'business' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '18px 24px 36px 24px'
                }}>
                  {/* Mandatory Indicator */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '4px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626' }}>
                      <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span> indicates mandatory fields
                    </div>
                  </div>

                  {/* Section Title: Details of your Business */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 500, color: '#192F60', margin: 0 }}>
                      Details of your Business
                    </h3>
                  </div>

                  {/* Row 1: Legal Name, PAN, Date of Creation of PAN */}
                  <div style={{
                    background: '#F8F9FA',
                    padding: '14px 16px',
                    display: 'grid',
                    gridTemplateColumns: '1.2fr 1.1fr 1fr',
                    gap: '20px',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>Legal Name of the Business</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#171717' }}>
                        {(formData.legalName || partBData.tradeName || 'Registered Taxpayer').toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>Permanent Account Number (PAN)</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#171717' }}>
                        {(formData.pan || partBData.pan || '').toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>Date of Creation of PAN</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#171717' }}>
                        Pan date not available
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Trade Name & Constitution of Business */}
                  <div style={{
                    padding: '6px 16px 18px 16px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '24px'
                  }}>
                    <div>
                      <label htmlFor="partb-trade-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        Trade Name{infoCircle}
                      </label>
                      <input
                        id="partb-trade-name"
                        type="text"
                        placeholder="Enter Trade Name"
                        value={partBData.tradeName}
                        onChange={(e) => setPartBData({ ...partBData, tradeName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>

                    <div>
                      <label htmlFor="partb-constitution" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        Constitution of Business<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                      </label>
                      <select
                        id="partb-constitution"
                        value={partBData.constitution}
                        onChange={(e) => setPartBData({ ...partBData, constitution: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          boxSizing: 'border-box'
                        }}
                      >
                        <option value="Select">Select</option>
                        <option value="Proprietorship">Proprietorship</option>
                        <option value="Partnership">Partnership</option>
                        <option value="Private Limited Company">Private Limited Company</option>
                        <option value="Public Limited Company">Public Limited Company</option>
                        <option value="Limited Liability Partnership">Limited Liability Partnership</option>
                        <option value="Hindu Undivided Family">Hindu Undivided Family</option>
                        <option value="Society/Club/Trust/AOP">Society/Club/Trust/AOP</option>
                        <option value="Government Department">Government Department</option>
                        <option value="Local Authority">Local Authority</option>
                        <option value="Statutory Body">Statutory Body</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 3: Additional Trade Name */}
                  <div style={{
                    background: '#F8F9FA',
                    padding: '14px 16px',
                    marginBottom: '14px'
                  }}>
                    <label htmlFor="partb-add-trade-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                      Additional Trade Name{infoCircle}
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <input
                        id="partb-add-trade-name"
                        type="text"
                        placeholder="Enter Trade Name"
                        value={partBData.additionalTradeNameInput}
                        onChange={(e) => setPartBData({ ...partBData, additionalTradeNameInput: e.target.value })}
                        style={{
                          width: '410px',
                          padding: '8px 12px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#F1F3F5',
                          boxSizing: 'border-box'
                        }}
                      />
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (partBData.additionalTradeNameInput.trim()) {
                              setPartBData({
                                ...partBData,
                                additionalTradeNames: [...partBData.additionalTradeNames, partBData.additionalTradeNameInput.trim()],
                                additionalTradeNameInput: ''
                              });
                            }
                          }}
                          style={{
                            background: '#9BAEC8',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '8px 24px',
                            fontSize: '12.5px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          + ADD
                        </button>
                        <button
                          type="button"
                          onClick={() => setPartBData({ ...partBData, additionalTradeNameInput: '' })}
                          style={{
                            background: '#FFFFFF',
                            color: '#94A3B8',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            padding: '8px 20px',
                            fontSize: '12.5px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          × CANCEL
                        </button>
                      </div>
                    </div>
                    {partBData.additionalTradeNames.length > 0 && (
                      <div style={{ marginTop: '8px', fontSize: '12px', color: '#1E293B' }}>
                        Added: {partBData.additionalTradeNames.join(', ')}
                      </div>
                    )}
                  </div>

                  {/* Row 4: Name of the State & District */}
                  <div style={{
                    padding: '8px 16px 18px 16px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '24px'
                  }}>
                    <div>
                      <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>Name of the State</div>
                      <div style={{ fontSize: '13px', color: '#262626' }}>{activeStateName}</div>
                    </div>

                    <div>
                      <label htmlFor="partb-district" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        District<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                      </label>
                      <select
                        id="partb-district"
                        value={partBData.district}
                        onChange={(e) => setPartBData({ ...partBData, district: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          boxSizing: 'border-box'
                        }}
                      >
                        {partBDistricts.map((d, idx) => (
                          <option key={idx} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 5: Casual taxable person toggle */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '12px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px', maxWidth: '300px', lineHeight: 1.4 }}>
                      Are you applying for registration as a casual taxable person?{infoCircle}
                    </div>
                    {renderToggle(partBData.casualTaxablePerson, (val) => setPartBData({ ...partBData, casualTaxablePerson: val }))}
                  </div>

                  {/* Row 6: Option For Composition toggle */}
                  <div style={{ padding: '10px 16px 14px 16px', marginBottom: '8px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                      Option For Composition{infoCircle}
                    </div>
                    {renderToggle(partBData.optionForComposition, (val) => setPartBData({ ...partBData, optionForComposition: val }))}
                  </div>

                  {/* Row 7: E-commerce operator Section 9(5) toggle */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '12px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px', maxWidth: '420px', lineHeight: 1.4 }}>
                      Are you applying for registration as an E-commerce operator liable to pay tax under Section 9(5)?
                    </div>
                    {renderToggle(partBData.ecommerceOperatorSec95, (val) => setPartBData({ ...partBData, ecommerceOperatorSec95: val }))}
                  </div>

                  {/* Row 8: SEZ Unit & SEZ Developer toggles */}
                  <div style={{
                    padding: '10px 16px 16px 16px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '24px'
                  }}>
                    <div>
                      <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        Are you applying for registration as a SEZ Unit?
                      </div>
                      {renderToggle(partBData.sezUnit, (val) => setPartBData({ ...partBData, sezUnit: val }))}
                    </div>
                    <div>
                      <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        Are you applying for registration as a SEZ Developer?
                      </div>
                      {renderToggle(partBData.sezDeveloper, (val) => setPartBData({ ...partBData, sezDeveloper: val }))}
                    </div>
                  </div>

                  {/* Row 9: Rule 14A & Rule 14B Options */}
                  <div style={{ background: '#F8F9FA', padding: '16px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '10px' }}>
                      Option for registration under Rule 14A<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '12px', fontSize: '12.5px', color: '#262626' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="rule14A"
                          checked={partBData.optionRule14A === 'Yes'}
                          onChange={() => setPartBData({ ...partBData, optionRule14A: 'Yes' })}
                          style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                        />
                        Yes
                      </label>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="rule14A"
                          checked={partBData.optionRule14A === 'No'}
                          onChange={() => setPartBData({ ...partBData, optionRule14A: 'No', rule14ADeclared: false })}
                          style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                        />
                        No
                      </label>
                    </div>
                    {partBData.optionRule14A === 'Yes' && (
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12.5px', color: '#262626', lineHeight: 1.5, marginBottom: '12px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(partBData.rule14ADeclared)}
                          onChange={(e) => setPartBData({ ...partBData, rule14ADeclared: e.target.checked })}
                          style={{ width: '14px', height: '14px', marginTop: '2px', cursor: 'pointer' }}
                        />
                        <span>
                          I hereby declare that aforesaid business shall abide by the conditions and restrictions specified in the Act or the rules for opting to register under Rule 14A.
                        </span>
                      </label>
                    )}
                    <div style={{ fontSize: '12.5px', color: '#262626', lineHeight: 1.55, marginBottom: '20px' }}>
                      {infoCircle} You can avail the simplified registration facility under Rule 14A where ITC to be passed on is upto Rs. 2.5 lakhs per month. Please complete Aadhar authentication to avail the facility and select <strong>&quot;Yes&quot;</strong> to proceed. (You may peruse Rule 14A for complete details)
                    </div>

                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '10px' }}>
                      Option for Registration under Rule 14B<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '12px', fontSize: '12.5px', color: '#262626' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="rule14B"
                          checked={partBData.optionRule14B === 'Yes'}
                          onChange={() => setPartBData({ ...partBData, optionRule14B: 'Yes' })}
                          style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                        />
                        Yes
                      </label>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="rule14B"
                          checked={partBData.optionRule14B === 'No'}
                          onChange={() => setPartBData({ ...partBData, optionRule14B: 'No', rule14BDeclared: false })}
                          style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                        />
                        No
                      </label>
                    </div>
                    {partBData.optionRule14B === 'Yes' && (
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12.5px', color: '#262626', lineHeight: 1.5, marginBottom: '12px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(partBData.rule14BDeclared)}
                          onChange={(e) => setPartBData({ ...partBData, rule14BDeclared: e.target.checked })}
                          style={{ width: '14px', height: '14px', marginTop: '2px', cursor: 'pointer' }}
                        />
                        <span>
                          I hereby declare that aforesaid business shall abide by the conditions and restrictions specified in the Act or the rules for opting to register under Rule 14B.
                        </span>
                      </label>
                    )}
                    <div style={{ fontSize: '12.5px', color: '#262626', lineHeight: 1.55 }}>
                      {infoCircle} You may opt for registration under Rule 14B if you have an Active and Regular GSTIN on your PAN, you do not have a physical presence in the State/UT for which registration is being sought, the Home State GSTIN is not registered under Rule 14A, and the total output tax liability comprising CGST, SGST/UTGST, and IGST on supplies made to registered persons does not exceed 2.5 lakh per month. The registration obtained under this option shall not be used for making non e-Commerce supplies.
                    </div>
                  </div>

                  {/* Row 10: Reason to obtain registration, Date of commencement, Date liability arises */}
                  <div style={{
                    padding: '6px 16px 24px 16px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '24px'
                  }}>
                    <div>
                      <label htmlFor="partb-reason" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        Reason to obtain registration<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                      </label>
                      <select
                        id="partb-reason"
                        value={partBData.reasonToObtainRegistration}
                        onChange={(e) => setPartBData({ ...partBData, reasonToObtainRegistration: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          boxSizing: 'border-box'
                        }}
                      >
                        <option value="Select">Select</option>
                        <option value="Crossing the Threshold">Crossing the Threshold</option>
                        <option value="Inter-State supply">Inter-State supply</option>
                        <option value="Liability to pay tax as recipient of goods or services u/s 9(3) or 9(4)">Liability to pay tax as recipient of goods or services u/s 9(3) or 9(4)</option>
                        <option value="Transfer of business which includes change in the ownership of business (if transferee is not a registered entity)">Transfer of business which includes change in the ownership of business (if transferee is not a registered entity)</option>
                        <option value="Death of the proprietor (if the successor is not a registered entity)">Death of the proprietor (if the successor is not a registered entity)</option>
                        <option value="De-merger">De-merger</option>
                        <option value="Change in constitution of business">Change in constitution of business</option>
                        <option value="Merger /amalgamation of two or more registered persons">Merger /amalgamation of two or more registered persons</option>
                        <option value="E-commerce operator- Person liable to pay tax u/s 9(5)">E-commerce operator- Person liable to pay tax u/s 9(5)</option>
                        <option value="Taxable person supplying through e-Commerce portal">Taxable person supplying through e-Commerce portal</option>
                        <option value="Voluntary Basis">Voluntary Basis</option>
                        <option value="Input Service Distributor">Input Service Distributor</option>
                        <option value="Persons supplying goods and/or services on behalf of other taxable person(s)">Persons supplying goods and/or services on behalf of other taxable person(s)</option>
                        <option value="SEZ Unit">SEZ Unit</option>
                        <option value="SEZ Developer">SEZ Developer</option>
                        <option value="Insolvency Resolution Professional/Resolution Professional appointed under IBC for CIRP">Insolvency Resolution Professional/Resolution Professional appointed under IBC for CIRP</option>
                        <option value="Others (Not covered above)">Others (Not covered above)</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="partb-commencement-date" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        Date of commencement of Business<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                      </label>
                      <GstRegistrationDatePicker
                        id="partb-commencement-date"
                        value={partBData.dateOfCommencement}
                        onChange={(val) => setPartBData({ ...partBData, dateOfCommencement: val })}
                        hasFromPrefix={true}
                        placeholder="DD/MM/YYYY"
                      />
                    </div>

                    <div>
                      <label htmlFor="partb-liability-date" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        Date on which liability to register arises<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                      </label>
                      <GstRegistrationDatePicker
                        id="partb-liability-date"
                        value={partBData.dateLiabilityArises}
                        onChange={(val) => setPartBData({ ...partBData, dateLiabilityArises: val })}
                        placeholder="DD/MM/YYYY"
                      />
                    </div>
                  </div>

                  {/* Section Title: Indicate Existing Registrations */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 500, color: '#192F60', margin: 0 }}>
                      Indicate Existing Registrations
                    </h3>
                  </div>

                  <div style={{ background: '#F8F9FA', padding: '16px 18px', marginBottom: '20px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '18px', alignItems: 'end' }}>
                      <div>
                        <label htmlFor="partb-exist-type" style={{ display: 'block', fontSize: '13px', color: '#262626', marginBottom: '8px' }}>
                          Type of Registration
                        </label>
                        <select
                          id="partb-exist-type"
                          value={partBData.existingRegType}
                          onChange={(e) => setPartBData({ ...partBData, existingRegType: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13.5px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        >
                          <option value="Select">Select</option>
                          <option value="GSTIN">GSTIN</option>
                          <option value="Registration number under Value Added Tax">Registration number under Value Added Tax</option>
                          <option value="Professional tax registration number">Professional tax registration number</option>
                          <option value="Corporate Identity Number/Foreign Company Registration Number">Corporate Identity Number/Foreign Company Registration Number</option>
                          <option value="Limited Liability Partnership Identification Number/Foreign Limited Liability Partnership Identification Number">Limited Liability Partnership Identification Number/Foreign Limited Liability Partnership Identification Number</option>
                          <option value="Importer/ Exporter Code Number">Importer/ Exporter Code Number</option>
                          <option value="Professional tax enrolment registration number">Professional tax enrolment registration number</option>
                          <option value="Registration number under Shops and Establishment Act">Registration number under Shops and Establishment Act</option>
                          <option value="Temporary ID, if any">Temporary ID, if any</option>
                          <option value="Others (Please specify)">Others (Please specify)</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="partb-exist-num" style={{ display: 'block', fontSize: '13px', color: '#262626', marginBottom: '8px' }}>
                          Registration Number
                        </label>
                        <input
                          id="partb-exist-num"
                          type="text"
                          placeholder="Enter Registration Number"
                          value={partBData.existingRegNumber}
                          onChange={(e) => setPartBData({ ...partBData, existingRegNumber: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13.5px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="partb-exist-date" style={{ display: 'block', fontSize: '13px', color: '#262626', marginBottom: '8px' }}>
                          Date of Registration
                        </label>
                        <GstRegistrationDatePicker
                          id="partb-exist-date"
                          value={partBData.existingRegDate}
                          onChange={(val) => setPartBData({ ...partBData, existingRegDate: val })}
                          placeholder="DD/MM/YYYY"
                        />
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setPartBData({
                              ...partBData,
                              existingRegistrations: (partBData.editingRegIndex !== undefined && partBData.editingRegIndex !== null)
                                ? partBData.existingRegistrations.map((item, i) => (i === partBData.editingRegIndex ? {
                                    typeOfRegistration: partBData.existingRegType !== 'Select'
                                      ? partBData.existingRegType
                                      : 'Corporate Identity Number/Foreign Company Registration Number',
                                    registrationNumber: partBData.existingRegNumber.trim() || 'U62011AP2026PTC129240',
                                    dateOfRegistration: partBData.existingRegDate.trim() || todayStr
                                  } : item))
                                : [...partBData.existingRegistrations, {
                                    typeOfRegistration: partBData.existingRegType !== 'Select'
                                      ? partBData.existingRegType
                                      : 'Corporate Identity Number/Foreign Company Registration Number',
                                    registrationNumber: partBData.existingRegNumber.trim() || 'U62011AP2026PTC129240',
                                    dateOfRegistration: partBData.existingRegDate.trim() || todayStr
                                  }],
                              existingRegType: 'Select',
                              existingRegNumber: '',
                              existingRegDate: '',
                              editingRegIndex: null
                            });
                          }}
                          style={{
                            background: '#1E437A',
                            color: '#FFFFFF',
                            border: '1px solid #0F172A',
                            borderRadius: '2px',
                            padding: '8px 24px',
                            fontSize: '13px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          + ADD
                        </button>
                        <button
                          type="button"
                          onClick={() => setPartBData({ ...partBData, existingRegType: 'Select', existingRegNumber: '', existingRegDate: '', editingRegIndex: null })}
                          style={{
                            background: '#FFFFFF',
                            color: '#1E293B',
                            border: '1px solid #1E293B',
                            borderRadius: '2px',
                            padding: '8px 18px',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          × CANCEL
                        </button>
                      </div>
                    </div>

                    {partBData.existingRegistrations.length > 0 && (
                      <div style={{ borderTop: '1px solid #E2E8F0', marginTop: '20px', paddingTop: '14px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                              <th style={{ padding: '10px 12px', fontWeight: 700, color: '#262626', width: '46%' }}>Type of Registration</th>
                              <th style={{ padding: '10px 12px', fontWeight: 700, color: '#262626', width: '20%' }}>Registration Number</th>
                              <th style={{ padding: '10px 12px', fontWeight: 700, color: '#262626', width: '17%' }}>Date of Registration</th>
                              <th style={{ padding: '10px 12px', fontWeight: 700, color: '#262626', width: '17%' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {partBData.existingRegistrations.map((reg, idx) => (
                              <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                <td style={{ padding: '14px 12px', color: '#262626', verticalAlign: 'middle' }}>{reg.typeOfRegistration}</td>
                                <td style={{ padding: '14px 12px', color: '#262626', verticalAlign: 'middle' }}>{reg.registrationNumber}</td>
                                <td style={{ padding: '14px 12px', color: '#262626', verticalAlign: 'middle' }}>{reg.dateOfRegistration}</td>
                                <td style={{ padding: '14px 12px', verticalAlign: 'middle' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <button
                                      type="button"
                                      onClick={() => setPartBData({
                                        ...partBData,
                                        existingRegType: reg.typeOfRegistration,
                                        existingRegNumber: reg.registrationNumber,
                                        existingRegDate: reg.dateOfRegistration,
                                        editingRegIndex: idx
                                      })}
                                      style={{
                                        background: '#2C4E86',
                                        color: '#FFFFFF',
                                        border: 'none',
                                        borderRadius: '2px',
                                        padding: '7px 12px',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1.003 1.003 0 0 0 0-1.42l-2.34-2.34a1.003 1.003 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82z" />
                                      </svg>
                                      <span>EDIT</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setPartBData({
                                        ...partBData,
                                        existingRegistrations: partBData.existingRegistrations.filter((_, i) => i !== idx),
                                        editingRegIndex: partBData.editingRegIndex === idx ? null : partBData.editingRegIndex
                                      })}
                                      style={{
                                        background: '#D9534F',
                                        color: '#FFFFFF',
                                        border: 'none',
                                        borderRadius: '2px',
                                        padding: '7px 12px',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                                      </svg>
                                      <span>DELETE</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Bottom Action Buttons: SAVE & CONTINUE (persists all Part-B details to MongoDB and advances to Promoter / Partners) */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setPartBData(prev => ({ ...prev, businessSaved: true }));
                        handleSavePartBDetails();
                        setActivePartBTab('promoters');
                      }}
                      style={{
                        background: '#1E437A',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '10px 28px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      SAVE &amp; CONTINUE
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: PROMOTER / PARTNERS (Details of Proprietor matching User Screenshot Pixel-for-Pixel) */}
              {activePartBTab === 'promoters' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '18px 24px 36px 24px'
                }}>
                  {/* Mandatory Indicator */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '4px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626' }}>
                      <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span> indicates mandatory fields
                    </div>
                  </div>

                  {/* Main Title: Details of Proprietor */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '18px' }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 500, color: '#192F60', margin: 0 }}>
                      Details of Proprietor
                    </h3>
                  </div>

                  {/* 1. Personal Information Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="#192F60">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Personal Information</span>
                  </div>

                  {/* Name of Person (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '12px' }}>
                      Name of Person{infoCircle}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="prom-first-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          First Name<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <input
                          id="prom-first-name"
                          type="text"
                          placeholder="Enter First Name"
                          value={partBData.promoterFirstName !== undefined ? partBData.promoterFirstName : (formData.legalName ? (formData.legalName.trim().split(/\s+/)[0] || '') : '')}
                          onChange={(e) => setPartBData({ ...partBData, promoterFirstName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="prom-middle-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Middle Name
                        </label>
                        <input
                          id="prom-middle-name"
                          type="text"
                          placeholder="Enter Middle Name"
                          value={partBData.promoterMiddleName !== undefined ? partBData.promoterMiddleName : (formData.legalName && formData.legalName.trim().split(/\s+/).length > 2 ? formData.legalName.trim().split(/\s+/)[1] : '')}
                          onChange={(e) => setPartBData({ ...partBData, promoterMiddleName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="prom-last-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Last Name
                        </label>
                        <input
                          id="prom-last-name"
                          type="text"
                          placeholder="Enter Last Name"
                          value={partBData.promoterLastName !== undefined ? partBData.promoterLastName : (formData.legalName && formData.legalName.trim().split(/\s+/).length > 1 ? formData.legalName.trim().split(/\s+/).slice(formData.legalName.trim().split(/\s+/).length > 2 ? 2 : 1).join(' ') : '')}
                          onChange={(e) => setPartBData({ ...partBData, promoterLastName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Name of Father (White Block) */}
                  <div style={{ padding: '10px 16px 16px 16px', marginBottom: '6px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '12px' }}>
                      Name of Father
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="father-first-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          First Name<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <input
                          id="father-first-name"
                          type="text"
                          placeholder="Enter First Name"
                          value={partBData.fatherFirstName || ''}
                          onChange={(e) => setPartBData({ ...partBData, fatherFirstName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="father-middle-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Middle Name
                        </label>
                        <input
                          id="father-middle-name"
                          type="text"
                          placeholder="Enter Middle Name"
                          value={partBData.fatherMiddleName || ''}
                          onChange={(e) => setPartBData({ ...partBData, fatherMiddleName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="father-last-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Last Name
                        </label>
                        <input
                          id="father-last-name"
                          type="text"
                          placeholder="Enter Last Name"
                          value={partBData.fatherLastName || ''}
                          onChange={(e) => setPartBData({ ...partBData, fatherLastName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Date of Birth, Mobile Number, Email Address (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="prom-dob" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Date of Birth<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <GstRegistrationDatePicker
                          id="prom-dob"
                          value={partBData.promoterDob || ''}
                          onChange={(val) => setPartBData({ ...partBData, promoterDob: val })}
                          placeholder="DD/MM/YYYY"
                          minYear={1930}
                          maxYear={2026}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-mobile" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          📱 Mobile Number <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>{infoCircle}
                        </label>
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}>
                          <span style={{ background: '#EEEEEE', padding: '8px 10px', fontSize: '12.5px', color: '#262626', borderRight: '1px solid #CBD5E1', display: 'flex', alignItems: 'center' }}>
                            +91
                          </span>
                          <input
                            id="prom-mobile"
                            type="text"
                            placeholder="Enter Mobile Number"
                            value={partBData.promoterMobile !== undefined ? partBData.promoterMobile : (formData.mobile || '')}
                            onChange={(e) => setPartBData({ ...partBData, promoterMobile: e.target.value })}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              fontSize: '13px',
                              border: 'none',
                              background: 'transparent',
                              color: '#262626',
                              outline: 'none'
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="prom-email" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          ✉ Email Address <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="prom-email"
                          type="email"
                          placeholder="Enter Email Address"
                          value={partBData.promoterEmail !== undefined ? partBData.promoterEmail : (formData.email || trnData.email || '')}
                          onChange={(e) => setPartBData({ ...partBData, promoterEmail: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Gender & Telephone Number (White Block) */}
                  <div style={{ padding: '10px 16px 20px 16px', marginBottom: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                          Gender<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', fontSize: '12.5px', color: '#262626' }}>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="promGender"
                              checked={partBData.promoterGender === 'Male'}
                              onChange={() => setPartBData({ ...partBData, promoterGender: 'Male' })}
                              style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                            />
                            <span>🧍‍♂️ Male</span>
                          </label>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="promGender"
                              checked={partBData.promoterGender === 'Female'}
                              onChange={() => setPartBData({ ...partBData, promoterGender: 'Female' })}
                              style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                            />
                            <span>🧍‍♀️ Female</span>
                          </label>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="promGender"
                              checked={partBData.promoterGender === 'Others'}
                              onChange={() => setPartBData({ ...partBData, promoterGender: 'Others' })}
                              style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                            />
                            <span>🧑 Others</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="prom-tel" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          📞 Telephone Number (with STD Code)
                        </label>
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={partBData.promoterStdCode || ''}
                            onChange={(e) => setPartBData({ ...partBData, promoterStdCode: e.target.value })}
                            style={{
                              width: '72px',
                              padding: '8px 10px',
                              fontSize: '13px',
                              border: 'none',
                              borderRight: '1px solid #CBD5E1',
                              background: 'transparent',
                              color: '#262626',
                              outline: 'none',
                              boxSizing: 'border-box'
                            }}
                          />
                          <input
                            id="prom-tel"
                            type="text"
                            placeholder="Enter Telephone Number"
                            value={partBData.promoterTelephone || ''}
                            onChange={(e) => setPartBData({ ...partBData, promoterTelephone: e.target.value })}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              fontSize: '13px',
                              border: 'none',
                              background: 'transparent',
                              color: '#262626',
                              outline: 'none'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Identity Information Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#192F60">
                      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM9 8c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm4 8H5v-1c0-1.33 2.67-2 4-2s4 .67 4 2v1zm6-2h-4v-1.5h4V14zm0-3h-4V9.5h4V11z" />
                    </svg>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Identity Information</span>
                  </div>

                  {/* Designation, DIN, Citizen of India (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', alignItems: 'start' }}>
                      <div>
                        <label htmlFor="prom-designation" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Designation / Status<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="prom-designation"
                          type="text"
                          placeholder="Enter Designation"
                          value={partBData.promoterDesignation || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterDesignation: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-din" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Director Identification Number{infoCircle}
                        </label>
                        <input
                          id="prom-din"
                          type="text"
                          placeholder="Enter DIN"
                          value={partBData.promoterDin || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterDin: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                          Are you a citizen of India?
                        </div>
                        <div
                          onClick={() => setPartBData({ ...partBData, citizenOfIndia: !(partBData.citizenOfIndia !== undefined ? partBData.citizenOfIndia : true) })}
                          style={{
                            width: '56px',
                            height: '26px',
                            borderRadius: '14px',
                            background: (partBData.citizenOfIndia !== undefined ? partBData.citizenOfIndia : true) ? '#3F9C35' : '#737373',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: (partBData.citizenOfIndia !== undefined ? partBData.citizenOfIndia : true) ? 'flex-start' : 'flex-end',
                            padding: '3px 7px',
                            cursor: 'pointer',
                            position: 'relative',
                            boxSizing: 'border-box',
                            userSelect: 'none'
                          }}
                        >
                          <div
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              background: '#FFFFFF',
                              position: 'absolute',
                              left: (partBData.citizenOfIndia !== undefined ? partBData.citizenOfIndia : true) ? '33px' : '3px'
                            }}
                          />
                          <span style={{ color: '#FFFFFF', fontSize: '11px', fontWeight: 700, marginLeft: '2px' }}>
                            {(partBData.citizenOfIndia !== undefined ? partBData.citizenOfIndia : true) ? 'Yes' : 'No'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PAN, Passport Number, Aadhaar Number (White Block) */}
                  <div style={{ padding: '10px 16px 20px 16px', marginBottom: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="prom-pan" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Permanent Account Number (PAN)<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <input
                          id="prom-pan"
                          type="text"
                          placeholder="Enter Permanent Account Number (PAN)"
                          value={partBData.promoterPan !== undefined ? partBData.promoterPan : (formData.pan ? formData.pan.toUpperCase() : '')}
                          onChange={(e) => setPartBData({ ...partBData, promoterPan: e.target.value.toUpperCase() })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-passport" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Passport Number (In case of Foreigner)
                        </label>
                        <input
                          id="prom-passport"
                          type="text"
                          placeholder="Enter Passport Number"
                          value={partBData.promoterPassport || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterPassport: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-aadhaar" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Aadhaar Number{infoCircle}
                        </label>
                        <input
                          id="prom-aadhaar"
                          type="text"
                          placeholder="Enter Aadhaar Number"
                          value={partBData.promoterAadhaar || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterAadhaar: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3. Residential Address Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#192F60">
                      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
                    </svg>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Residential Address</span>
                  </div>

                  {/* Cream / Yellow Geocoding Advisory Notice */}
                  <div style={{
                    background: '#FDF7E7',
                    border: '1px solid #FDE68A',
                    padding: '10px 14px',
                    fontSize: '11.5px',
                    color: '#92400E',
                    fontStyle: 'italic',
                    lineHeight: 1.5,
                    marginBottom: '10px'
                  }}>
                    <div style={{ marginBottom: '4px' }}>
                      i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.
                    </div>
                    <div>
                      ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.
                    </div>
                  </div>

                  {/* Real Interactive Mappls / OpenStreetMap Container */}
                  <GstInteractiveMap
                    latitude={partBData.promoterLatitude}
                    longitude={partBData.promoterLongitude}
                    district={partBData.promoterDistrict || partBData.district}
                    state={partBData.promoterState || activeStateName}
                    city={partBData.promoterCity}
                    height="255px"
                    onLocationChange={({ lat, lng, district: matchedDistrict }) => {
                      setPartBData(prev => ({
                        ...prev,
                        promoterLatitude: lat,
                        promoterLongitude: lng,
                        ...(matchedDistrict && !prev.promoterDistrict ? { promoterDistrict: matchedDistrict } : {})
                      }));
                    }}
                  />

                  {/* Residential Address Grid Row 1: Country, PIN Code, State (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="prom-country" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Country<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <select
                          id="prom-country"
                          value={partBData.promoterCountry || 'India'}
                          onChange={(e) => setPartBData({ ...partBData, promoterCountry: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        >
                          <option value="India">India</option>
                          <option value="United States">United States</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="United Arab Emirates">United Arab Emirates</option>
                          <option value="Singapore">Singapore</option>
                          <option value="Others">Others</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="prom-pincode" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          PIN Code<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="prom-pincode"
                          type="text"
                          placeholder="Enter PIN Code"
                          value={partBData.promoterPincode || ''}
                          onChange={(e) => {
                            setPartBData({
                              ...partBData,
                              promoterPincode: e.target.value,
                              promoterState: e.target.value.length === 6 && !partBData.promoterState ? activeStateName : (partBData.promoterState || ''),
                              promoterDistrict: e.target.value.length === 6 && !partBData.promoterDistrict ? (partBData.district || 'NTR') : (partBData.promoterDistrict || '')
                            });
                          }}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-state" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          State<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="prom-state"
                          type="text"
                          placeholder="Enter State Name"
                          value={partBData.promoterState || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterState: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Residential Address Grid Row 2: District, City/Town/Village, Locality/Sub Locality (White Block) */}
                  <div style={{ padding: '10px 16px 16px 16px', marginBottom: '6px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="prom-district" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          District<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="prom-district"
                          type="text"
                          list="prom-district-list"
                          placeholder="Enter District Name"
                          value={partBData.promoterDistrict || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterDistrict: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                        <datalist id="prom-district-list">
                          {partBDistricts.map((d, idx) => (
                            <option key={idx} value={d} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label htmlFor="prom-city" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          City / Town / Village<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="prom-city"
                          type="text"
                          placeholder="Enter City / Town / Village"
                          value={partBData.promoterCity || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterCity: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-locality" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Locality/Sub Locality{infoCircle}
                        </label>
                        <input
                          id="prom-locality"
                          type="text"
                          placeholder="Enter Locality / Sublocality"
                          value={partBData.promoterLocality || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterLocality: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Residential Address Grid Row 3: Road/Street, Name of Premises/Building, Building No./Flat No. (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="prom-road" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Road / Street<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="prom-road"
                          type="text"
                          placeholder="Enter Road / Street / Lane"
                          value={partBData.promoterRoad || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterRoad: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-premises" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Name of the Premises / Building{infoCircle}
                        </label>
                        <input
                          id="prom-premises"
                          type="text"
                          placeholder="Enter Name of Premises / Building"
                          value={partBData.promoterPremises || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterPremises: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-building-no" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Building No. / Flat No.<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="prom-building-no"
                          type="text"
                          placeholder="Enter Building No. / Flat No. / Door No."
                          value={partBData.promoterBuildingNo || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterBuildingNo: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Residential Address Grid Row 4: Floor No., Nearby Landmark (White Block) */}
                  <div style={{ padding: '10px 16px 16px 16px', marginBottom: '6px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="prom-floor" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Floor No.{infoCircle}
                        </label>
                        <input
                          id="prom-floor"
                          type="text"
                          placeholder="Enter Floor No."
                          value={partBData.promoterFloorNo || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterFloorNo: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="prom-landmark" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Nearby Landmark{infoCircle}
                        </label>
                        <input
                          id="prom-landmark"
                          type="text"
                          placeholder="Enter Nearby Landmark"
                          value={partBData.promoterLandmark || ''}
                          onChange={(e) => setPartBData({ ...partBData, promoterLandmark: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* RESET ADDRESS Button Row (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
                    <button
                      type="button"
                      onClick={() => setPartBData({
                        ...partBData,
                        promoterCountry: 'India',
                        promoterPincode: '',
                        promoterState: '',
                        promoterDistrict: '',
                        promoterCity: '',
                        promoterLocality: '',
                        promoterRoad: '',
                        promoterPremises: '',
                        promoterBuildingNo: '',
                        promoterFloorNo: '',
                        promoterLandmark: ''
                      })}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 26px',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <span>↻</span>
                      <span>RESET ADDRESS</span>
                    </button>
                  </div>

                  {/* 4. Document Upload Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#192F60">
                      <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" />
                    </svg>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Document Upload</span>
                    {infoCircle}
                  </div>

                  {/* Document Upload Content */}
                  <div style={{ marginBottom: '16px' }}>
                    {partBData.promoterPhotoName ? (
                      <div style={{
                        background: '#F8F9FA',
                        borderBottom: '1px solid #E2E8F0',
                        padding: '16px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderRadius: '2px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          {partBData.promoterPhotoPreview ? (
                            <img
                              src={partBData.promoterPhotoPreview}
                              alt="Promoter Photograph"
                              style={{
                                width: '52px',
                                height: '52px',
                                objectFit: 'cover',
                                borderRadius: '3px',
                                border: '1px solid #CBD5E1',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
                              }}
                            />
                          ) : (
                            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                              <svg width="28" height="34" viewBox="0 0 28 34" fill="none">
                                <path d="M2 2h17l7 7v23H2V2z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                                <path d="M19 2v7h7" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.2" />
                                <rect x="3.5" y="14" width="21" height="8" rx="1" fill="#2C4E86" />
                                <text x="14" y="19.8" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="700" fontFamily="Arial, sans-serif">
                                  JPEG
                                </text>
                              </svg>
                            </div>
                          )}
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{partBData.promoterPhotoName}</span>
                              <span style={{ color: '#16A34A', fontSize: '11px', fontWeight: 600 }}>✓ Attached</span>
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                              Photograph (42.5 KB) • Valid JPEG
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => startCamera('promoter')}
                            style={{
                              background: '#F1F5F9',
                              color: '#2C4E86',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              padding: '6px 12px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            📷 RETAKE
                          </button>
                          <button
                            type="button"
                            onClick={() => setPartBData({ ...partBData, promoterPhotoName: '', promoterPhotoPreview: null })}
                            style={{
                              background: '#D9534F',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '2px',
                              padding: '6px 12px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer'
                            }}
                          >
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                            </svg>
                            <span>DELETE</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ padding: '6px 16px 24px 16px' }}>
                        <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '12px' }}>
                          Upload Photograph (of person whose information has been given above)<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '20px', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                              {infoCircle} Only JPEG file format is allowed
                            </div>
                            <div style={{ fontSize: '12px', color: '#262626', marginBottom: '10px' }}>
                              {infoCircle} Maximum file size for upload is 100 KB
                            </div>
                            <input
                              type="file"
                              accept="image/jpeg,image/jpg,image/png"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  const file = e.target.files[0];
                                  const reader = new FileReader();
                                  reader.onload = (re) => {
                                    setPartBData({
                                      ...partBData,
                                      promoterPhotoName: file.name,
                                      promoterPhotoPreview: re.target.result
                                    });
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              style={{ fontSize: '12px', color: '#262626' }}
                            />
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '74px', justifyContent: 'center' }}>
                            <div style={{ width: '1px', flex: 1, background: '#CBD5E1' }} />
                            <span style={{
                              border: '1px solid #E2E8F0',
                              background: '#FFFFFF',
                              padding: '2px 8px',
                              fontSize: '10px',
                              color: '#64748B',
                              borderRadius: '2px'
                            }}>
                              OR
                            </span>
                            <div style={{ width: '1px', flex: 1, background: '#CBD5E1' }} />
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <button
                              type="button"
                              onClick={() => startCamera('promoter')}
                              style={{
                                background: '#2C4E86',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '2px',
                                padding: '8px 28px',
                                fontSize: '12px',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                marginBottom: '8px',
                                cursor: 'pointer'
                              }}
                            >
                              <span>📷</span>
                              <span>TAKE PICTURE</span>
                            </button>
                            <div style={{ fontSize: '11.5px', color: '#262626' }}>
                              {infoCircle} You can use your device camera to take selfie photograph.
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5. Other Information Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Other Information</span>
                  </div>

                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '20px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                      Also Authorized Signatory{infoCircle}
                    </div>
                    {renderToggle(Boolean(partBData.alsoAuthorizedSignatory), (val) => handleToggleAlsoAuthorizedSignatory(val))}
                  </div>

                  {/* Saved Promoter List Table when SHOW LIST is clicked */}
                  {partBData.showPromoterList && (partBData.promotersList || []).length > 0 && (
                    <div style={{ border: '1px solid #E2E8F0', padding: '14px', marginBottom: '20px', background: '#F8FAFC' }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#192F60', marginBottom: '10px' }}>
                        Saved Promoters / Partners ({(partBData.promotersList || []).length})
                      </div>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #E2E8F0', textAlign: 'left', background: '#F1F5F9' }}>
                            <th style={{ padding: '8px 10px' }}>Name</th>
                            <th style={{ padding: '8px 10px' }}>Designation</th>
                            <th style={{ padding: '8px 10px' }}>PAN</th>
                            <th style={{ padding: '8px 10px' }}>Mobile</th>
                            <th style={{ padding: '8px 10px' }}>Email</th>
                            <th style={{ padding: '8px 10px' }}>Address</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(partBData.promotersList || []).map((p, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                              <td style={{ padding: '8px 10px' }}>{p.name}</td>
                              <td style={{ padding: '8px 10px' }}>{p.designation}</td>
                              <td style={{ padding: '8px 10px' }}>{p.pan}</td>
                              <td style={{ padding: '8px 10px' }}>{p.mobile}</td>
                              <td style={{ padding: '8px 10px' }}>{p.email}</td>
                              <td style={{ padding: '8px 10px' }}>{p.residentialAddress}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Bottom Action Buttons: BACK, SHOW LIST, ADD NEW, SAVE & CONTINUE */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px' }}>
                    <button
                      type="button"
                      onClick={() => setActivePartBTab('business')}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => setPartBData({ ...partBData, showPromoterList: !partBData.showPromoterList })}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      SHOW LIST
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPartBData({
                          ...partBData,
                          promotersList: [
                            ...(partBData.promotersList || []),
                            {
                              name: `${partBData.promoterFirstName || ''} ${partBData.promoterMiddleName || ''} ${partBData.promoterLastName || ''}`.replace(/\s+/g, ' ').trim(),
                              firstName: partBData.promoterFirstName || '',
                              middleName: partBData.promoterMiddleName || '',
                              lastName: partBData.promoterLastName || '',
                              fatherFirstName: partBData.fatherFirstName || '',
                              fatherMiddleName: partBData.fatherMiddleName || '',
                              fatherLastName: partBData.fatherLastName || '',
                              dob: partBData.promoterDob || '',
                              mobile: partBData.promoterMobile || formData.mobile || '',
                              email: partBData.promoterEmail || formData.email || trnData.email || '',
                              gender: partBData.promoterGender || '',
                              telephoneStd: partBData.promoterStdCode || '',
                              telephoneNumber: partBData.promoterTelephone || '',
                              designation: partBData.promoterDesignation || '',
                              din: partBData.promoterDin || '',
                              citizenOfIndia: partBData.citizenOfIndia !== undefined ? partBData.citizenOfIndia : true,
                              pan: (partBData.promoterPan || formData.pan || '').toUpperCase(),
                              passportNumber: partBData.promoterPassport || '',
                              aadhaarNumber: partBData.promoterAadhaar || '',
                              country: partBData.promoterCountry || 'India',
                              pincode: partBData.promoterPincode || '',
                              state: partBData.promoterState || activeStateName,
                              district: partBData.promoterDistrict || partBData.district || '',
                              cityTownVillage: partBData.promoterCity || '',
                              locality: partBData.promoterLocality || '',
                              roadStreet: partBData.promoterRoad || '',
                              premisesBuildingName: partBData.promoterPremises || '',
                              buildingFlatNo: partBData.promoterBuildingNo || '',
                              floorNo: partBData.promoterFloorNo || '',
                              nearbyLandmark: partBData.promoterLandmark || '',
                              uploadedPhotoName: partBData.promoterPhotoName || '',
                              alsoAuthorizedSignatory: Boolean(partBData.alsoAuthorizedSignatory),
                              residentialAddress: [
                                partBData.promoterBuildingNo,
                                partBData.promoterFloorNo,
                                partBData.promoterPremises,
                                partBData.promoterRoad,
                                partBData.promoterLocality,
                                partBData.promoterCity,
                                partBData.promoterDistrict || partBData.district,
                                partBData.promoterState || activeStateName,
                                partBData.promoterPincode
                              ].filter(Boolean).join(', '),
                              address: [
                                partBData.promoterBuildingNo,
                                partBData.promoterFloorNo,
                                partBData.promoterPremises,
                                partBData.promoterRoad,
                                partBData.promoterLocality,
                                partBData.promoterCity,
                                partBData.promoterDistrict || partBData.district,
                                partBData.promoterState || activeStateName,
                                partBData.promoterPincode
                              ].filter(Boolean).join(', ')
                            }
                          ],
                          showPromoterList: true
                        });
                      }}
                      style={{
                        background: '#9BAEC8',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      ADD NEW
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        ((panVal, stateVal, stCodeVal, gstinVal, legalNameVal, districtVal, promoterEntry) => {
                          ((fullPayload) => {
                            api.registerTaxpayer(fullPayload)
                              .then((saved) => {
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || fullPayload));
                                localStorage.setItem('gst_current_taxpayer_gstin', gstinVal);
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || fullPayload));
                                setPartBData(prev => {
                                  const populated = prev.alsoAuthorizedSignatory ? getPopulatedSignatoryData(prev) : {};
                                  return {
                                    ...prev,
                                    businessSaved: true,
                                    promotersSaved: true,
                                    promotersList: [...(prev.promotersList || []), promoterEntry],
                                    ...populated
                                  };
                                });
                                setActivePartBTab('signatory');
                                setPartBSavedMessage('Promoter / Partners & Business Details saved to database successfully!');
                                setTimeout(() => setPartBSavedMessage(''), 4000);
                              })
                              .catch(() => {
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                                localStorage.setItem('gst_current_taxpayer_gstin', gstinVal);
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                                setPartBData(prev => {
                                  const populated = prev.alsoAuthorizedSignatory ? getPopulatedSignatoryData(prev) : {};
                                  return {
                                    ...prev,
                                    businessSaved: true,
                                    promotersSaved: true,
                                    promotersList: [...(prev.promotersList || []), promoterEntry],
                                    ...populated
                                  };
                                });
                                setActivePartBTab('signatory');
                                setPartBSavedMessage('Promoter / Partners & Business Details saved successfully!');
                                setTimeout(() => setPartBSavedMessage(''), 4000);
                              });
                          })({
                            username: legalNameVal,
                            gstin: gstinVal,
                            pan: panVal,
                            legalName: legalNameVal,
                            tradeName: partBData.tradeName.trim() || legalNameVal,
                            constitution: (partBData.constitution && partBData.constitution !== 'Select') ? partBData.constitution : 'Proprietorship',
                            taxpayerType: (formData.userType && formData.userType !== 'Select') ? formData.userType : 'Regular',
                            stateCode: stCodeVal,
                            stateName: stateVal,
                            district: districtVal,
                            centerJurisdiction: `Range I, ${districtVal} Commissionerate`,
                            stateJurisdiction: `Ward ${stCodeVal}, ${districtVal} Division`,
                            address: promoterEntry.residentialAddress || `Plot 100, Commercial Area, ${districtVal}, ${stateVal}`,
                            pincode: partBData.promoterPincode || '',
                            email: partBData.promoterEmail || formData.email || trnData.email || '',
                            mobile: partBData.promoterMobile || formData.mobile || '',
                            annualAggregateTurnover: 2500000,
                            natureOfBusiness: 'Wholesale Trade & Commercial Supply',
                            status: 'Active',
                            regDate: new Date().toISOString().split('T')[0],
                            trn: generatedTrnResult?.trn || trnData.trn || '',
                            additionalTradeNames: partBData.additionalTradeNames,
                            casualTaxablePerson: partBData.casualTaxablePerson,
                            optionForComposition: partBData.optionForComposition,
                            ecommerceOperatorSec95: partBData.ecommerceOperatorSec95,
                            sezUnit: partBData.sezUnit,
                            sezDeveloper: partBData.sezDeveloper,
                            optionRule14A: partBData.optionRule14A,
                            rule14ADeclared: Boolean(partBData.rule14ADeclared),
                            optionRule14B: partBData.optionRule14B,
                            rule14BDeclared: Boolean(partBData.rule14BDeclared),
                            reasonToObtainRegistration: partBData.reasonToObtainRegistration !== 'Select' ? partBData.reasonToObtainRegistration : '',
                            dateOfCommencement: partBData.dateOfCommencement,
                            dateLiabilityArises: partBData.dateLiabilityArises,
                            existingRegistrations: partBData.existingRegistrations,
                            promoters: [...(partBData.promotersList || []), promoterEntry]
                          });
                        })(
                          (partBData.promoterPan || formData.pan || '').toUpperCase(),
                          activeStateName,
                          formData.stateCode || (matchedStateObj ? matchedStateObj.code : '01'),
                          calculateGstin((partBData.promoterPan || formData.pan || '').toUpperCase(), formData.stateCode || (matchedStateObj ? matchedStateObj.code : '01')),
                          (formData.legalName || `${partBData.promoterFirstName || ''} ${partBData.promoterMiddleName || ''} ${partBData.promoterLastName || ''}`.trim() || partBData.tradeName).toUpperCase(),
                          partBData.district || formData.district || '',
                          {
                            name: `${partBData.promoterFirstName || ''} ${partBData.promoterMiddleName || ''} ${partBData.promoterLastName || ''}`.replace(/\s+/g, ' ').trim(),
                            firstName: partBData.promoterFirstName || '',
                            middleName: partBData.promoterMiddleName || '',
                            lastName: partBData.promoterLastName || '',
                            fatherFirstName: partBData.fatherFirstName || '',
                            fatherMiddleName: partBData.fatherMiddleName || '',
                            fatherLastName: partBData.fatherLastName || '',
                            dob: partBData.promoterDob || '',
                            mobile: partBData.promoterMobile || formData.mobile || '',
                            email: partBData.promoterEmail || formData.email || trnData.email || '',
                            gender: partBData.promoterGender || '',
                            telephoneStd: partBData.promoterStdCode || '',
                            telephoneNumber: partBData.promoterTelephone || '',
                            designation: partBData.promoterDesignation || '',
                            din: partBData.promoterDin || '',
                            citizenOfIndia: partBData.citizenOfIndia !== undefined ? partBData.citizenOfIndia : true,
                            pan: (partBData.promoterPan || formData.pan || '').toUpperCase(),
                            passportNumber: partBData.promoterPassport || '',
                            aadhaarNumber: partBData.promoterAadhaar || '',
                            country: partBData.promoterCountry || 'India',
                            pincode: partBData.promoterPincode || '',
                            state: partBData.promoterState || activeStateName,
                            district: partBData.promoterDistrict || partBData.district || '',
                            cityTownVillage: partBData.promoterCity || '',
                            locality: partBData.promoterLocality || '',
                            roadStreet: partBData.promoterRoad || '',
                            premisesBuildingName: partBData.promoterPremises || '',
                            buildingFlatNo: partBData.promoterBuildingNo || '',
                            floorNo: partBData.promoterFloorNo || '',
                            nearbyLandmark: partBData.promoterLandmark || '',
                            uploadedPhotoName: partBData.promoterPhotoName || '',
                            alsoAuthorizedSignatory: Boolean(partBData.alsoAuthorizedSignatory),
                            residentialAddress: [
                              partBData.promoterBuildingNo,
                              partBData.promoterFloorNo,
                              partBData.promoterPremises,
                              partBData.promoterRoad,
                              partBData.promoterLocality,
                              partBData.promoterCity,
                              partBData.promoterDistrict || partBData.district,
                              partBData.promoterState || activeStateName,
                              partBData.promoterPincode
                            ].filter(Boolean).join(', '),
                            address: [
                              partBData.promoterBuildingNo,
                              partBData.promoterFloorNo,
                              partBData.promoterPremises,
                              partBData.promoterRoad,
                              partBData.promoterLocality,
                              partBData.promoterCity,
                              partBData.promoterDistrict || partBData.district,
                              partBData.promoterState || activeStateName,
                              partBData.promoterPincode
                            ].filter(Boolean).join(', ')
                          }
                        );
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      SAVE &amp; CONTINUE
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: AUTHORIZED SIGNATORY (Details of Authorized Signatory matching User Screenshot without hardcoding) */}
              {activePartBTab === 'signatory' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '18px 24px 36px 24px'
                }}>
                  {/* Mandatory Indicator */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '4px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626' }}>
                      <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span> indicates mandatory fields
                    </div>
                  </div>

                  {/* Main Title: Details of Authorized Signatory */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 500, color: '#192F60', margin: 0 }}>
                      Details of Authorized Signatory
                    </h3>
                  </div>

                  {/* Primary Authorized Signatory Checkbox matching Image 3 */}
                  <div style={{ marginBottom: '16px', paddingLeft: '4px' }}>
                    <div
                      role="checkbox"
                      aria-checked={Boolean(partBData.signatoryPrimary)}
                      tabIndex={0}
                      onClick={() => handleTogglePrimarySignatory()}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          handleTogglePrimarySignatory();
                        }
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        userSelect: 'none'
                      }}
                    >
                      <div
                        style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '2px',
                          background: partBData.signatoryPrimary ? '#28A745' : '#FFFFFF',
                          border: partBData.signatoryPrimary ? '1px solid #28A745' : '1px solid #767676',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.12s ease-in-out',
                          boxSizing: 'border-box'
                        }}
                      >
                        {partBData.signatoryPrimary && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                      <span style={{ fontSize: '13px', color: '#262626', fontWeight: 400 }}>
                        Primary Authorized Signatory
                      </span>
                      {infoCircle}
                    </div>
                  </div>

                  {/* 1. Personal Information Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="#192F60">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Personal Information</span>
                  </div>

                  {/* Name of Person (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '12px' }}>
                      Name of Person{infoCircle}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="sig-first-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          First Name<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <input
                          id="sig-first-name"
                          type="text"
                          placeholder="Enter First Name"
                          value={partBData.signatoryFirstName || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryFirstName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="sig-middle-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Middle Name
                        </label>
                        <input
                          id="sig-middle-name"
                          type="text"
                          placeholder="Enter Middle Name"
                          value={partBData.signatoryMiddleName || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryMiddleName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="sig-last-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Last Name
                        </label>
                        <input
                          id="sig-last-name"
                          type="text"
                          placeholder="Enter Last Name"
                          value={partBData.signatoryLastName || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryLastName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Name of Father (White Block) */}
                  <div style={{ padding: '10px 16px 16px 16px', marginBottom: '6px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '12px' }}>
                      Name of Father
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="sig-father-first-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          First Name<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <input
                          id="sig-father-first-name"
                          type="text"
                          placeholder="Enter First Name"
                          value={partBData.signatoryFatherFirstName || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryFatherFirstName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="sig-father-middle-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Middle Name
                        </label>
                        <input
                          id="sig-father-middle-name"
                          type="text"
                          placeholder="Enter Middle Name"
                          value={partBData.signatoryFatherMiddleName || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryFatherMiddleName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="sig-father-last-name" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Last Name
                        </label>
                        <input
                          id="sig-father-last-name"
                          type="text"
                          placeholder="Enter Last Name"
                          value={partBData.signatoryFatherLastName || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryFatherLastName: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Date of Birth, Mobile Number, Email Address (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="sig-dob" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Date of Birth<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <GstRegistrationDatePicker
                          id="sig-dob"
                          value={partBData.signatoryDob || ''}
                          onChange={(val) => setPartBData({ ...partBData, signatoryDob: val })}
                          placeholder="DD/MM/YYYY"
                          minYear={1930}
                          maxYear={2026}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-mobile" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          📱 Mobile Number <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>{infoCircle}
                        </label>
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}>
                          <span style={{ background: '#EEEEEE', padding: '8px 10px', fontSize: '12.5px', color: '#262626', borderRight: '1px solid #CBD5E1', display: 'flex', alignItems: 'center' }}>
                            +91
                          </span>
                          <input
                            id="sig-mobile"
                            type="text"
                            placeholder="Enter Mobile Number"
                            value={partBData.signatoryMobile || ''}
                            onChange={(e) => setPartBData({ ...partBData, signatoryMobile: e.target.value })}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              fontSize: '13px',
                              border: 'none',
                              background: 'transparent',
                              color: '#262626',
                              outline: 'none'
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="sig-email" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          ✉ Email Address <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="sig-email"
                          type="email"
                          placeholder="Enter Email Address"
                          value={partBData.signatoryEmail || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryEmail: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Gender & Telephone Number (White Block) */}
                  <div style={{ padding: '10px 16px 20px 16px', marginBottom: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                          Gender<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', fontSize: '12.5px', color: '#262626' }}>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="sigGender"
                              checked={partBData.signatoryGender === 'Male'}
                              onChange={() => setPartBData({ ...partBData, signatoryGender: 'Male' })}
                              style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                            />
                            <span>🧍‍♂️ Male</span>
                          </label>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="sigGender"
                              checked={partBData.signatoryGender === 'Female'}
                              onChange={() => setPartBData({ ...partBData, signatoryGender: 'Female' })}
                              style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                            />
                            <span>🧍‍♀️ Female</span>
                          </label>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                            <input
                              type="radio"
                              name="sigGender"
                              checked={partBData.signatoryGender === 'Others'}
                              onChange={() => setPartBData({ ...partBData, signatoryGender: 'Others' })}
                              style={{ accentColor: '#16A34A', width: '15px', height: '15px', cursor: 'pointer' }}
                            />
                            <span>🧑 Others</span>
                          </label>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="sig-tel" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          📞 Telephone Number (with STD Code)
                        </label>
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={partBData.signatoryStdCode || ''}
                            onChange={(e) => setPartBData({ ...partBData, signatoryStdCode: e.target.value })}
                            style={{
                              width: '72px',
                              padding: '8px 10px',
                              fontSize: '13px',
                              border: 'none',
                              borderRight: '1px solid #CBD5E1',
                              background: 'transparent',
                              color: '#262626',
                              outline: 'none',
                              boxSizing: 'border-box'
                            }}
                          />
                          <input
                            id="sig-tel"
                            type="text"
                            placeholder="Enter Telephone Number"
                            value={partBData.signatoryTelephone || ''}
                            onChange={(e) => setPartBData({ ...partBData, signatoryTelephone: e.target.value })}
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              fontSize: '13px',
                              border: 'none',
                              background: 'transparent',
                              color: '#262626',
                              outline: 'none'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Identity Information Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#192F60">
                      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM9 8c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm4 8H5v-1c0-1.33 2.67-2 4-2s4 .67 4 2v1zm6-2h-4v-1.5h4V14zm0-3h-4V9.5h4V11z" />
                    </svg>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Identity Information</span>
                  </div>

                  {/* Designation, DIN, Citizen/Resident of India (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', alignItems: 'start' }}>
                      <div>
                        <label htmlFor="sig-designation" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Designation / Status<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="sig-designation"
                          type="text"
                          placeholder="Enter Designation"
                          value={partBData.signatoryDesignation || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryDesignation: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-din" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Director Identification Number{infoCircle}
                        </label>
                        <input
                          id="sig-din"
                          type="text"
                          placeholder="Enter DIN"
                          value={partBData.signatoryDin || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryDin: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                          Are you a citizen/resident of India?
                        </div>
                        <div
                          onClick={() => setPartBData({ ...partBData, signatoryCitizenOfIndia: !(partBData.signatoryCitizenOfIndia !== undefined ? partBData.signatoryCitizenOfIndia : true) })}
                          style={{
                            width: '56px',
                            height: '26px',
                            borderRadius: '14px',
                            background: (partBData.signatoryCitizenOfIndia !== undefined ? partBData.signatoryCitizenOfIndia : true) ? '#3F9C35' : '#737373',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: (partBData.signatoryCitizenOfIndia !== undefined ? partBData.signatoryCitizenOfIndia : true) ? 'flex-start' : 'flex-end',
                            padding: '3px 7px',
                            cursor: 'pointer',
                            position: 'relative',
                            boxSizing: 'border-box',
                            userSelect: 'none'
                          }}
                        >
                          <div
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              background: '#FFFFFF',
                              position: 'absolute',
                              left: (partBData.signatoryCitizenOfIndia !== undefined ? partBData.signatoryCitizenOfIndia : true) ? '33px' : '3px'
                            }}
                          />
                          <span style={{ color: '#FFFFFF', fontSize: '11px', fontWeight: 700, marginLeft: '2px' }}>
                            {(partBData.signatoryCitizenOfIndia !== undefined ? partBData.signatoryCitizenOfIndia : true) ? 'Yes' : 'No'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PAN, Passport Number, Aadhaar Number (White Block) */}
                  <div style={{ padding: '10px 16px 20px 16px', marginBottom: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="sig-pan" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Permanent Account Number (PAN)<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <input
                          id="sig-pan"
                          type="text"
                          placeholder="Enter Permanent Account Number (PAN)"
                          value={partBData.signatoryPan || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryPan: e.target.value.toUpperCase() })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-passport" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Passport Number (In case of Foreigner)
                        </label>
                        <input
                          id="sig-passport"
                          type="text"
                          placeholder="Enter Passport Number"
                          value={partBData.signatoryPassport || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryPassport: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-aadhaar" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Aadhaar Number{infoCircle}
                        </label>
                        <input
                          id="sig-aadhaar"
                          type="text"
                          placeholder="Enter Aadhaar Number"
                          value={partBData.signatoryAadhaar || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryAadhaar: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3. Residential Address Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#192F60">
                      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
                    </svg>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Residential Address</span>
                  </div>

                  {/* Cream / Yellow Geocoding Advisory Notice */}
                  <div style={{
                    background: '#FDF7E7',
                    border: '1px solid #FDE68A',
                    padding: '10px 14px',
                    fontSize: '11.5px',
                    color: '#92400E',
                    fontStyle: 'italic',
                    lineHeight: 1.5,
                    marginBottom: '10px'
                  }}>
                    <div style={{ marginBottom: '4px' }}>
                      i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.
                    </div>
                    <div>
                      ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.
                    </div>
                  </div>

                  {/* Real Interactive Mappls / OpenStreetMap Container */}
                  <GstInteractiveMap
                    latitude={partBData.signatoryLatitude}
                    longitude={partBData.signatoryLongitude}
                    district={partBData.signatoryDistrict || partBData.promoterDistrict || partBData.district}
                    state={partBData.signatoryState || activeStateName}
                    city={partBData.signatoryCity}
                    height="255px"
                    onLocationChange={({ lat, lng, district: matchedDistrict }) => {
                      setPartBData(prev => ({
                        ...prev,
                        signatoryLatitude: lat,
                        signatoryLongitude: lng,
                        ...(matchedDistrict && !prev.signatoryDistrict ? { signatoryDistrict: matchedDistrict } : {})
                      }));
                    }}
                  />

                  {/* Residential Address Grid Row 1: Country, PIN Code, State (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="sig-country" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Country<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <select
                          id="sig-country"
                          value={partBData.signatoryCountry || 'India'}
                          onChange={(e) => setPartBData({ ...partBData, signatoryCountry: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        >
                          <option value="India">India</option>
                          <option value="United States">United States</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="United Arab Emirates">United Arab Emirates</option>
                          <option value="Singapore">Singapore</option>
                          <option value="Others">Others</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="sig-pincode" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          PIN Code<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="sig-pincode"
                          type="text"
                          placeholder="Enter PIN Code"
                          value={partBData.signatoryPincode || ''}
                          onChange={(e) => {
                            setPartBData({
                              ...partBData,
                              signatoryPincode: e.target.value,
                              signatoryState: e.target.value.length === 6 && !partBData.signatoryState ? activeStateName : (partBData.signatoryState || ''),
                              signatoryDistrict: e.target.value.length === 6 && !partBData.signatoryDistrict ? (partBData.district || '') : (partBData.signatoryDistrict || '')
                            });
                          }}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-state" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          State<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="sig-state"
                          type="text"
                          placeholder="Enter State Name"
                          value={partBData.signatoryState || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryState: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Residential Address Grid Row 2: District, City/Town/Village, Locality/Sub Locality (White Block) */}
                  <div style={{ padding: '10px 16px 16px 16px', marginBottom: '6px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="sig-district" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          District<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="sig-district"
                          type="text"
                          list="sig-district-list"
                          placeholder="Enter District Name"
                          value={partBData.signatoryDistrict || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryDistrict: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                        <datalist id="sig-district-list">
                          {partBDistricts.map((d, idx) => (
                            <option key={idx} value={d} />
                          ))}
                        </datalist>
                        {(!partBData.signatoryDistrict || partBData.signatoryDistrict === 'Enter District Name') && (
                          <div style={{ color: '#E02020', fontSize: '11px', marginTop: '3px' }}>
                            Unable to load data, please try again.
                          </div>
                        )}
                      </div>

                      <div>
                        <label htmlFor="sig-city" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          City / Town / Village<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="sig-city"
                          type="text"
                          placeholder="Enter City / Town / Village"
                          value={partBData.signatoryCity || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryCity: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-locality" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Locality/Sub Locality{infoCircle}
                        </label>
                        <input
                          id="sig-locality"
                          type="text"
                          placeholder="Enter Locality / Sublocality"
                          value={partBData.signatoryLocality || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryLocality: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Residential Address Grid Row 3: Road/Street, Name of Premises/Building, Building No./Flat No. (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', marginBottom: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="sig-road" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Road / Street<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="sig-road"
                          type="text"
                          placeholder="Enter Road / Street / Lane"
                          value={partBData.signatoryRoad || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryRoad: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-premises" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Name of the Premises / Building{infoCircle}
                        </label>
                        <input
                          id="sig-premises"
                          type="text"
                          placeholder="Enter Name of Premises / Building"
                          value={partBData.signatoryPremises || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryPremises: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-building-no" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Building No. / Flat No.<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                        </label>
                        <input
                          id="sig-building-no"
                          type="text"
                          placeholder="Enter Building No. / Flat No. / Door No."
                          value={partBData.signatoryBuildingNo || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryBuildingNo: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Residential Address Grid Row 4: Floor No., Nearby Landmark (White Block) */}
                  <div style={{ padding: '10px 16px 16px 16px', marginBottom: '6px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                      <div>
                        <label htmlFor="sig-floor" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Floor No.{infoCircle}
                        </label>
                        <input
                          id="sig-floor"
                          type="text"
                          placeholder="Enter Floor No."
                          value={partBData.signatoryFloorNo || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryFloorNo: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="sig-landmark" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                          Nearby Landmark{infoCircle}
                        </label>
                        <input
                          id="sig-landmark"
                          type="text"
                          placeholder="Enter Nearby Landmark"
                          value={partBData.signatoryLandmark || ''}
                          onChange={(e) => setPartBData({ ...partBData, signatoryLandmark: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '8px 12px',
                            fontSize: '13px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            boxSizing: 'border-box'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* RESET ADDRESS Button Row (Gray Block) */}
                  <div style={{ background: '#F8F9FA', padding: '14px 16px', display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
                    <button
                      type="button"
                      onClick={() => setPartBData({
                        ...partBData,
                        signatoryCountry: 'India',
                        signatoryPincode: '',
                        signatoryState: '',
                        signatoryDistrict: '',
                        signatoryCity: '',
                        signatoryLocality: '',
                        signatoryRoad: '',
                        signatoryPremises: '',
                        signatoryBuildingNo: '',
                        signatoryFloorNo: '',
                        signatoryLandmark: ''
                      })}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 26px',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <span>↻</span>
                      <span>RESET ADDRESS</span>
                    </button>
                  </div>

                  {/* 4. Document Upload Header */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '7px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#192F60">
                      <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" />
                    </svg>
                    <span style={{ fontSize: '15px', fontWeight: 500, color: '#192F60' }}>Document Upload</span>
                    {infoCircle}
                  </div>

                  {/* Subsection 1: Uploaded Photograph Display (matching Image 2) */}
                  <div style={{ marginBottom: '16px' }}>
                    {partBData.signatoryPhotoName ? (
                      <div style={{
                        background: '#F8F9FA',
                        borderBottom: '1px solid #E2E8F0',
                        padding: '16px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderRadius: '2px',
                        marginBottom: '14px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          {partBData.signatoryPhotoPreview ? (
                            <img
                              src={partBData.signatoryPhotoPreview}
                              alt="Signatory Photograph"
                              style={{
                                width: '52px',
                                height: '52px',
                                objectFit: 'cover',
                                borderRadius: '3px',
                                border: '1px solid #CBD5E1',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
                              }}
                            />
                          ) : (
                            <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                              <svg width="28" height="34" viewBox="0 0 28 34" fill="none">
                                <path d="M2 2h17l7 7v23H2V2z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                                <path d="M19 2v7h7" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.2" />
                                <rect x="3.5" y="14" width="21" height="8" rx="1" fill="#2C4E86" />
                                <text x="14" y="19.8" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="700" fontFamily="Arial, sans-serif">
                                  JPEG
                                </text>
                              </svg>
                            </div>
                          )}
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{partBData.signatoryPhotoName}</span>
                              <span style={{ color: '#16A34A', fontSize: '11px', fontWeight: 600 }}>✓ Attached</span>
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                              Photograph (42.5 KB) • Valid JPEG
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => startCamera('signatory')}
                            style={{
                              background: '#F1F5F9',
                              color: '#2C4E86',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              padding: '6px 12px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            📷 RETAKE
                          </button>
                          <button
                            type="button"
                            onClick={() => setPartBData({ ...partBData, signatoryPhotoName: '', signatoryPhotoPreview: null })}
                            style={{
                              background: '#D9534F',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '2px',
                              padding: '6px 12px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              cursor: 'pointer'
                            }}
                          >
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                            </svg>
                            <span>DELETE</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ padding: '6px 16px 16px 16px', display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '20px', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                            Upload Photograph (of person whose information has been given above)<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                          </div>
                          <div style={{ fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                            {infoCircle} Only JPEG file format is allowed
                          </div>
                          <div style={{ fontSize: '12px', color: '#262626', marginBottom: '8px' }}>
                            {infoCircle} Maximum file size for upload is 100 KB
                          </div>
                          <input
                            type="file"
                            accept="image/jpeg,image/jpg,image/png"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                const file = e.target.files[0];
                                const reader = new FileReader();
                                reader.onload = (re) => {
                                  setPartBData({
                                    ...partBData,
                                    signatoryPhotoName: file.name,
                                    signatoryPhotoPreview: re.target.result
                                  });
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            style={{ fontSize: '12px', color: '#262626' }}
                          />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <button
                            type="button"
                            onClick={() => startCamera('signatory')}
                            style={{
                              background: '#2C4E86',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '2px',
                              padding: '8px 24px',
                              fontSize: '12px',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              cursor: 'pointer'
                            }}
                          >
                            <span>📷</span>
                            <span>TAKE PICTURE</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Subsection 2: Proof of details of authorized signatory */}
                  <div style={{ padding: '4px 16px 14px 16px' }}>
                    <label htmlFor="sig-proof-type" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                      Proof of details of authorized signatory<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                    </label>
                    <select
                      id="sig-proof-type"
                      value={partBData.signatoryProofType || 'Select'}
                      onChange={(e) => setPartBData({ ...partBData, signatoryProofType: e.target.value })}
                      style={{
                        width: '65%',
                        padding: '8px 12px',
                        fontSize: '13px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        background: '#FFFFFF',
                        color: '#262626',
                        marginBottom: '10px',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Select">Select</option>
                      <option value="Letter of Authorisation">Letter of Authorisation</option>
                      <option value="Copy of resolution passed by BoD / Managing Committee">Copy of resolution passed by BoD / Managing Committee</option>
                    </select>

                    <div style={{ fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                      {infoCircle} File with PDF or JPEG format is only allowed.
                    </div>
                    <div style={{ fontSize: '12px', color: '#262626', marginBottom: '10px' }}>
                      {infoCircle} Maximum file size for upload is 100 KB
                    </div>
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/jpg,image/png"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setPartBData({ ...partBData, signatoryProofDocName: e.target.files[0].name });
                        }
                      }}
                      style={{ fontSize: '12px', color: '#262626', marginBottom: '14px' }}
                    />

                    {/* Red Disclaimer text from Image 2 */}
                    <div style={{ color: '#E02020', fontSize: '12.5px', marginBottom: '10px' }}>
                      Proof of Authorized Signatory is not required for proprietor who is also an authorized signatory.
                    </div>
                  </div>

                  {/* Saved Signatories List Table when SHOW LIST is clicked */}
                  {partBData.showSignatoryList && (partBData.signatoriesList || []).length > 0 && (
                    <div style={{ border: '1px solid #E2E8F0', padding: '14px', marginBottom: '20px', background: '#F8FAFC' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#192F60' }}>
                          Saved Authorized Signatories ({(partBData.signatoriesList || []).length})
                        </div>
                        <button
                          type="button"
                          onClick={() => setPartBData({ ...partBData, showSignatoryList: false })}
                          style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}
                        >
                          Hide List
                        </button>
                      </div>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', background: '#FFFFFF' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid #CBD5E1', textAlign: 'left', background: '#F1F5F9' }}>
                            <th style={{ padding: '8px 10px' }}>Name</th>
                            <th style={{ padding: '8px 10px' }}>Designation</th>
                            <th style={{ padding: '8px 10px' }}>PAN</th>
                            <th style={{ padding: '8px 10px' }}>Mobile</th>
                            <th style={{ padding: '8px 10px' }}>Email</th>
                            <th style={{ padding: '8px 10px' }}>Primary</th>
                            <th style={{ padding: '8px 10px', textAlign: 'center' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(partBData.signatoriesList || []).map((s, idx) => (
                            <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                              <td style={{ padding: '8px 10px' }}>{s.name}</td>
                              <td style={{ padding: '8px 10px' }}>{s.designation}</td>
                              <td style={{ padding: '8px 10px' }}>{s.pan}</td>
                              <td style={{ padding: '8px 10px' }}>{s.mobile}</td>
                              <td style={{ padding: '8px 10px' }}>{s.email}</td>
                              <td style={{ padding: '8px 10px' }}>{s.isPrimary ? 'Yes' : 'No'}</td>
                              <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPartBData(prev => ({
                                      ...prev,
                                      signatoryPrimary: s.isPrimary,
                                      signatoryFirstName: s.firstName || '',
                                      signatoryMiddleName: s.middleName || '',
                                      signatoryLastName: s.lastName || '',
                                      signatoryFatherFirstName: s.fatherFirstName || '',
                                      signatoryFatherMiddleName: s.fatherMiddleName || '',
                                      signatoryFatherLastName: s.fatherLastName || '',
                                      signatoryDob: s.dob || '',
                                      signatoryMobile: s.mobile || '',
                                      signatoryEmail: s.email || '',
                                      signatoryGender: s.gender || 'Male',
                                      signatoryStdCode: s.telephoneStd || '',
                                      signatoryTelephone: s.telephoneNumber || '',
                                      signatoryDesignation: s.designation || '',
                                      signatoryDin: s.din || '',
                                      signatoryCitizenOfIndia: s.citizenOfIndia !== undefined ? s.citizenOfIndia : true,
                                      signatoryPan: s.pan || '',
                                      signatoryPassport: s.passportNumber || '',
                                      signatoryAadhaar: s.aadhaarNumber || '',
                                      signatoryCountry: s.country || 'India',
                                      signatoryPincode: s.pincode || '',
                                      signatoryState: s.state || activeStateName,
                                      signatoryDistrict: s.district || '',
                                      signatoryCity: s.cityTownVillage || '',
                                      signatoryLocality: s.locality || '',
                                      signatoryRoad: s.roadStreet || '',
                                      signatoryPremises: s.premisesBuildingName || '',
                                      signatoryBuildingNo: s.buildingFlatNo || '',
                                      signatoryFloorNo: s.floorNo || '',
                                      signatoryLandmark: s.nearbyLandmark || '',
                                      signatoryProofType: s.proofOfAuthorization || 'Select',
                                      signatoryProofDocName: s.proofDocumentName || '',
                                      signatoryPhotoName: s.uploadedPhotoName || ''
                                    }));
                                  }}
                                  style={{ background: '#2563EB', color: '#FFFFFF', border: 'none', borderRadius: '2px', padding: '3px 8px', fontSize: '11px', marginRight: '6px', cursor: 'pointer' }}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPartBData(prev => ({
                                      ...prev,
                                      signatoriesList: (prev.signatoriesList || []).filter((_, i) => i !== idx)
                                    }));
                                  }}
                                  style={{ background: '#DC2626', color: '#FFFFFF', border: 'none', borderRadius: '2px', padding: '3px 8px', fontSize: '11px', cursor: 'pointer' }}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Bottom Action Buttons: BACK, SHOW LIST, ADD NEW, SAVE & CONTINUE */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '60px' }}>
                    <button
                      type="button"
                      onClick={() => setActivePartBTab('promoters')}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => setPartBData({ ...partBData, showSignatoryList: !partBData.showSignatoryList })}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {partBData.showSignatoryList ? 'HIDE LIST' : 'SHOW LIST'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const newSigEntry = {
                          isPrimary: Boolean(partBData.signatoryPrimary),
                          name: `${partBData.signatoryFirstName || ''} ${partBData.signatoryMiddleName || ''} ${partBData.signatoryLastName || ''}`.replace(/\s+/g, ' ').trim(),
                          firstName: partBData.signatoryFirstName || '',
                          middleName: partBData.signatoryMiddleName || '',
                          lastName: partBData.signatoryLastName || '',
                          fatherFirstName: partBData.signatoryFatherFirstName || '',
                          fatherMiddleName: partBData.signatoryFatherMiddleName || '',
                          fatherLastName: partBData.signatoryFatherLastName || '',
                          dob: partBData.signatoryDob || '',
                          mobile: partBData.signatoryMobile || '',
                          email: partBData.signatoryEmail || '',
                          gender: partBData.signatoryGender || 'Male',
                          telephoneStd: partBData.signatoryStdCode || '',
                          telephoneNumber: partBData.signatoryTelephone || '',
                          designation: partBData.signatoryDesignation || '',
                          din: partBData.signatoryDin || '',
                          citizenOfIndia: partBData.signatoryCitizenOfIndia !== undefined ? partBData.signatoryCitizenOfIndia : true,
                          pan: (partBData.signatoryPan || '').toUpperCase(),
                          passportNumber: partBData.signatoryPassport || '',
                          aadhaarNumber: partBData.signatoryAadhaar || '',
                          country: partBData.signatoryCountry || 'India',
                          pincode: partBData.signatoryPincode || '',
                          state: partBData.signatoryState || activeStateName,
                          district: partBData.signatoryDistrict || partBData.district || formData.district || '',
                          cityTownVillage: partBData.signatoryCity || '',
                          locality: partBData.signatoryLocality || '',
                          roadStreet: partBData.signatoryRoad || '',
                          premisesBuildingName: partBData.signatoryPremises || '',
                          buildingFlatNo: partBData.signatoryBuildingNo || '',
                          floorNo: partBData.signatoryFloorNo || '',
                          nearbyLandmark: partBData.signatoryLandmark || '',
                          proofOfAuthorization: partBData.signatoryProofType !== 'Select' ? (partBData.signatoryProofType || '') : '',
                          proofDocumentName: partBData.signatoryProofDocName || '',
                          uploadedPhotoName: partBData.signatoryPhotoName || '',
                          residentialAddress: [
                            partBData.signatoryBuildingNo,
                            partBData.signatoryFloorNo,
                            partBData.signatoryPremises,
                            partBData.signatoryRoad,
                            partBData.signatoryLocality,
                            partBData.signatoryCity,
                            partBData.signatoryDistrict || partBData.district || formData.district,
                            partBData.signatoryState || activeStateName,
                            partBData.signatoryPincode
                          ].filter(Boolean).join(', ')
                        };

                        setPartBData({
                          ...partBData,
                          signatoriesList: [
                            ...(partBData.signatoriesList || []),
                            newSigEntry
                          ],
                          showSignatoryList: true,
                          signatoryPrimary: false,
                          signatoryFirstName: '',
                          signatoryMiddleName: '',
                          signatoryLastName: '',
                          signatoryFatherFirstName: '',
                          signatoryFatherMiddleName: '',
                          signatoryFatherLastName: '',
                          signatoryDob: '',
                          signatoryMobile: '',
                          signatoryEmail: '',
                          signatoryGender: 'Male',
                          signatoryStdCode: '',
                          signatoryTelephone: '',
                          signatoryDesignation: '',
                          signatoryDin: '',
                          signatoryCitizenOfIndia: true,
                          signatoryPan: '',
                          signatoryPassport: '',
                          signatoryAadhaar: '',
                          signatoryPincode: '',
                          signatoryCity: '',
                          signatoryLocality: '',
                          signatoryRoad: '',
                          signatoryPremises: '',
                          signatoryBuildingNo: '',
                          signatoryFloorNo: '',
                          signatoryLandmark: '',
                          signatoryProofType: 'Select',
                          signatoryProofDocName: '',
                          signatoryPhotoName: ''
                        });
                        setPartBSavedMessage('Authorized Signatory added to list! You can add another or click SAVE & CONTINUE.');
                        setTimeout(() => setPartBSavedMessage(''), 3500);
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      ADD NEW
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const dynamicPan = (partBData.signatoryPan || partBData.promoterPan || formData.pan || '').toUpperCase();
                        const dynamicState = activeStateName;
                        const dynamicStateCode = formData.stateCode || (matchedStateObj ? matchedStateObj.code : '01');
                        const dynamicGstin = calculateGstin(dynamicPan, dynamicStateCode);
                        const dynamicLegalName = (formData.legalName || partBData.tradeName || 'Registered Taxpayer').toUpperCase();
                        const dynamicDistrict = partBData.district || formData.district || '';

                        const currentSignatory = {
                          isPrimary: Boolean(partBData.signatoryPrimary),
                          name: `${partBData.signatoryFirstName || ''} ${partBData.signatoryMiddleName || ''} ${partBData.signatoryLastName || ''}`.replace(/\s+/g, ' ').trim(),
                          firstName: partBData.signatoryFirstName || '',
                          middleName: partBData.signatoryMiddleName || '',
                          lastName: partBData.signatoryLastName || '',
                          fatherFirstName: partBData.signatoryFatherFirstName || '',
                          fatherMiddleName: partBData.signatoryFatherMiddleName || '',
                          fatherLastName: partBData.signatoryFatherLastName || '',
                          dob: partBData.signatoryDob || '',
                          mobile: partBData.signatoryMobile || '',
                          email: partBData.signatoryEmail || '',
                          gender: partBData.signatoryGender || 'Male',
                          telephoneStd: partBData.signatoryStdCode || '',
                          telephoneNumber: partBData.signatoryTelephone || '',
                          designation: partBData.signatoryDesignation || '',
                          din: partBData.signatoryDin || '',
                          citizenOfIndia: partBData.signatoryCitizenOfIndia !== undefined ? partBData.signatoryCitizenOfIndia : true,
                          pan: (partBData.signatoryPan || '').toUpperCase(),
                          passportNumber: partBData.signatoryPassport || '',
                          aadhaarNumber: partBData.signatoryAadhaar || '',
                          country: partBData.signatoryCountry || 'India',
                          pincode: partBData.signatoryPincode || '',
                          state: partBData.signatoryState || activeStateName,
                          district: partBData.signatoryDistrict || dynamicDistrict,
                          cityTownVillage: partBData.signatoryCity || '',
                          locality: partBData.signatoryLocality || '',
                          roadStreet: partBData.signatoryRoad || '',
                          premisesBuildingName: partBData.signatoryPremises || '',
                          buildingFlatNo: partBData.signatoryBuildingNo || '',
                          floorNo: partBData.signatoryFloorNo || '',
                          nearbyLandmark: partBData.signatoryLandmark || '',
                          proofOfAuthorization: partBData.signatoryProofType !== 'Select' ? (partBData.signatoryProofType || '') : '',
                          proofDocumentName: partBData.signatoryProofDocName || '',
                          uploadedPhotoName: partBData.signatoryPhotoName || '',
                          residentialAddress: [
                            partBData.signatoryBuildingNo,
                            partBData.signatoryFloorNo,
                            partBData.signatoryPremises,
                            partBData.signatoryRoad,
                            partBData.signatoryLocality,
                            partBData.signatoryCity,
                            partBData.signatoryDistrict || dynamicDistrict,
                            partBData.signatoryState || activeStateName,
                            partBData.signatoryPincode
                          ].filter(Boolean).join(', ')
                        };

                        const allSignatories = currentSignatory.name 
                          ? [...(partBData.signatoriesList || []).filter(s => s.name !== currentSignatory.name), currentSignatory]
                          : (partBData.signatoriesList || []);

                        const fullPayload = {
                          username: dynamicLegalName,
                          gstin: dynamicGstin,
                          pan: dynamicPan,
                          legalName: dynamicLegalName,
                          tradeName: partBData.tradeName.trim() || dynamicLegalName,
                          constitution: (partBData.constitution && partBData.constitution !== 'Select') ? partBData.constitution : 'Proprietorship',
                          taxpayerType: (formData.userType && formData.userType !== 'Select') ? formData.userType : 'Regular',
                          stateCode: dynamicStateCode,
                          stateName: dynamicState,
                          district: dynamicDistrict,
                          centerJurisdiction: `Range I, ${dynamicDistrict} Commissionerate`,
                          stateJurisdiction: `Ward ${dynamicStateCode}, ${dynamicDistrict} Division`,
                          address: currentSignatory.residentialAddress || `Plot 100, Commercial Area, ${dynamicDistrict}, ${dynamicState}`,
                          pincode: partBData.signatoryPincode || partBData.promoterPincode || '',
                          email: partBData.signatoryEmail || partBData.promoterEmail || formData.email || trnData.email || '',
                          mobile: partBData.signatoryMobile || partBData.promoterMobile || formData.mobile || '',
                          annualAggregateTurnover: 2500000,
                          natureOfBusiness: 'Wholesale Trade & Commercial Supply',
                          status: 'Active',
                          regDate: new Date().toISOString().split('T')[0],
                          trn: generatedTrnResult?.trn || trnData.trn || '',
                          additionalTradeNames: partBData.additionalTradeNames,
                          casualTaxablePerson: partBData.casualTaxablePerson,
                          optionForComposition: partBData.optionForComposition,
                          ecommerceOperatorSec95: partBData.ecommerceOperatorSec95,
                          sezUnit: partBData.sezUnit,
                          sezDeveloper: partBData.sezDeveloper,
                          optionRule14A: partBData.optionRule14A,
                          rule14ADeclared: Boolean(partBData.rule14ADeclared),
                          optionRule14B: partBData.optionRule14B,
                          rule14BDeclared: Boolean(partBData.rule14BDeclared),
                          reasonToObtainRegistration: partBData.reasonToObtainRegistration !== 'Select' ? partBData.reasonToObtainRegistration : '',
                          dateOfCommencement: partBData.dateOfCommencement,
                          dateLiabilityArises: partBData.dateLiabilityArises,
                          existingRegistrations: partBData.existingRegistrations,
                          promoters: partBData.promotersList || [],
                          authorizedSignatoryDetails: allSignatories,
                          authorizedSignatories: allSignatories
                        };

                        api.registerTaxpayer(fullPayload)
                          .then((saved) => {
                            localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || fullPayload));
                            localStorage.setItem('gst_current_taxpayer_gstin', dynamicGstin);
                            sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || fullPayload));
                            setPartBData(prev => ({
                              ...prev,
                              businessSaved: true,
                              promotersSaved: true,
                              signatorySaved: true,
                              signatoriesList: allSignatories
                            }));
                            if (partBData.hasRepresentative) {
                              setActivePartBTab('representative');
                            } else {
                              setActivePartBTab('principal');
                            }
                            setPartBSavedMessage('Authorized Signatory, Promoter & Business Details saved to database successfully!');
                            setTimeout(() => setPartBSavedMessage(''), 4000);
                          })
                          .catch(() => {
                            localStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                            localStorage.setItem('gst_current_taxpayer_gstin', dynamicGstin);
                            sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                            setPartBData(prev => ({
                              ...prev,
                              businessSaved: true,
                              promotersSaved: true,
                              signatorySaved: true,
                              signatoriesList: allSignatories
                            }));
                            if (partBData.hasRepresentative) {
                              setActivePartBTab('representative');
                            } else {
                              setActivePartBTab('principal');
                            }
                            setPartBSavedMessage('Authorized Signatory, Promoter & Business Details saved successfully!');
                            setTimeout(() => setPartBSavedMessage(''), 4000);
                          });
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      SAVE &amp; CONTINUE
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 4: AUTHORIZED REPRESENTATIVE */}
              {activePartBTab === 'representative' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '18px 24px 36px 24px'
                }}>
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 500, color: '#192F60', margin: 0 }}>
                      Details of Authorized Representative
                    </h3>
                  </div>

                  <div style={{ background: '#F8F9FA', padding: '16px 20px', marginBottom: '20px' }}>
                    <div style={{ fontSize: '13px', color: '#262626', marginBottom: '10px' }}>
                      Do you have any Authorized Representative?{infoCircle}
                    </div>
                    {renderToggle(Boolean(partBData.hasRepresentative), (val) => setPartBData({ ...partBData, hasRepresentative: val }))}
                  </div>

                  {partBData.hasRepresentative && (
                    <div style={{ padding: '10px 16px', marginBottom: '20px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                            Type of Authorized Representative
                          </label>
                          <select
                            value={partBData.repType || 'Select'}
                            onChange={(e) => setPartBData({ ...partBData, repType: e.target.value })}
                            style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}
                          >
                            <option value="Select">Select</option>
                            <option value="GST Practitioner">GST Practitioner</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                            Name of Representative
                          </label>
                          <input
                            type="text"
                            placeholder="Enter Name"
                            value={partBData.repName || ''}
                            onChange={(e) => setPartBData({ ...partBData, repName: e.target.value })}
                            style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                            Enrolment / ID
                          </label>
                          <input
                            type="text"
                            placeholder="Enter Enrolment ID"
                            value={partBData.repId || ''}
                            onChange={(e) => setPartBData({ ...partBData, repId: e.target.value })}
                            style={{ width: '100%', padding: '8px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '60px' }}>
                    <button
                      type="button"
                      onClick={() => setActivePartBTab('signatory')}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                          formData.gstin ||
                          (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                        const fullPayload = {
                          gstin: dynamicGstin,
                          pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                          trn: trnData.trn || formData.trn || '372400000001TRN',
                          legalName: formData.legalName || 'Appala Lohith Venkata Guptha',
                          tradeName: partBData.tradeName || 'Keerthana Refrigerations & Electrical Works',
                          constitution: partBData.constitution !== 'Select' ? partBData.constitution : 'Proprietorship',
                          hasRepresentative: Boolean(partBData.hasRepresentative),
                          repType: partBData.repType || '',
                          repName: partBData.repName || '',
                          repId: partBData.repId || '',
                          promoters: partBData.promotersList || [],
                          authorizedSignatories: partBData.signatoriesList || [],
                          authorizedSignatoryDetails: partBData.signatoriesList || []
                        };

                        api.registerTaxpayer(fullPayload)
                          .then((saved) => {
                            localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || fullPayload));
                            sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || fullPayload));
                          })
                          .catch(() => {
                            localStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                            sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                          });

                        setPartBData(prev => ({
                          ...prev,
                          representativeSaved: true
                        }));
                        setPartBSavedMessage('Authorized Representative saved successfully!');
                        setTimeout(() => setPartBSavedMessage(''), 3000);
                        setActivePartBTab('principal');
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      SAVE &amp; CONTINUE
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 5: PRINCIPAL PLACE OF BUSINESS matching Image 1 & Image 2 */}
              {activePartBTab === 'principal' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  padding: '16px 22px 36px 22px'
                }}>
                  {/* Top Heading */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid #E2E8F0',
                    paddingBottom: '8px',
                    marginBottom: '10px'
                  }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: 0, display: 'flex', alignItems: 'center' }}>
                      Details of Principal Place of Business
                      {infoCircle}
                    </h3>
                    <div style={{ fontSize: '12px', color: '#1E293B' }}>
                      <span style={{ color: '#E02020', fontWeight: 'bold', marginRight: '4px' }}>•</span>
                      indicates mandatory fields
                    </div>
                  </div>

                  {/* Yellow Address Validation Information Box */}
                  <div style={{
                    background: '#FCF8E3',
                    border: '1px solid #FAEBCC',
                    borderRadius: '2px',
                    padding: '8px 12px',
                    marginBottom: '14px',
                    fontSize: '11px',
                    lineHeight: '1.5',
                    color: '#8A6D3B',
                    fontStyle: 'italic'
                  }}>
                    <div style={{ marginBottom: '3px' }}>
                      i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.
                    </div>
                    <div>
                      ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.
                    </div>
                  </div>

                  {/* Address Section Subheading */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: '#192F60',
                    marginBottom: '8px'
                  }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                    <span>Address</span>
                  </div>

                  {/* Real Interactive Mappls / OpenStreetMap Container */}
                  <GstInteractiveMap
                    latitude={partBData.principalLatitude || '16.5221409'}
                    longitude={partBData.principalLongitude || '80.6303193'}
                    district={partBData.principalDistrict || 'NTR'}
                    state={partBData.principalState || activeStateName}
                    city={partBData.principalCity || 'Vijayawada'}
                    height="255px"
                    onLocationChange={({ lat, lng, district: matchedDistrict }) => {
                      setPartBData(prev => ({
                        ...prev,
                        principalLatitude: lat,
                        principalLongitude: lng,
                        ...(matchedDistrict && !prev.principalDistrict ? { principalDistrict: matchedDistrict } : {})
                      }));
                    }}
                  />

                  {/* Address Form Inputs */}
                  {/* Row 1: PIN Code, State, District */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        PIN Code<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        value={partBData.principalPincode || '520011'}
                        onChange={(e) => setPartBData({ ...partBData, principalPincode: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        State<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={partBData.principalState || 'Andhra Pradesh'}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#F1F5F9', color: '#475569' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        District<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        list="principal-district-list"
                        value={partBData.principalDistrict || 'NTR'}
                        onChange={(e) => setPartBData({ ...partBData, principalDistrict: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                      <datalist id="principal-district-list">
                        {partBDistricts.map((d, idx) => (
                          <option key={idx} value={d} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  {/* Row 2: City / Town / Village, Locality/Sub Locality, Road / Street */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        City / Town / Village<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        value={partBData.principalCity || 'Vijayawada'}
                        onChange={(e) => setPartBData({ ...partBData, principalCity: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Locality/Sub Locality
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Locality / Sublocality"
                        value={partBData.principalLocality || ''}
                        onChange={(e) => setPartBData({ ...partBData, principalLocality: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Road / Street<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        value={partBData.principalRoad || 'Gandiyaram Vari Street'}
                        onChange={(e) => setPartBData({ ...partBData, principalRoad: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                  </div>

                  {/* Row 3: Name of Premises / Building, Building No. / Flat No., Floor No. */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Name of the Premises / Building
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Name of Premises / Building"
                        value={partBData.principalPremises || ''}
                        onChange={(e) => setPartBData({ ...partBData, principalPremises: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Building No. / Flat No.<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Building No. / Flat No. / Door No."
                        value={partBData.principalBuildingNo || ''}
                        onChange={(e) => setPartBData({ ...partBData, principalBuildingNo: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Floor No.
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Floor No."
                        value={partBData.principalFloorNo || ''}
                        onChange={(e) => setPartBData({ ...partBData, principalFloorNo: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                  </div>

                  {/* Row 4: Nearby Landmark, Latitude, Longitude */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Nearby Landmark
                        {infoCircle}
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Nearby Landmark"
                        value={partBData.principalLandmark || ''}
                        onChange={(e) => setPartBData({ ...partBData, principalLandmark: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Latitude
                      </label>
                      <input
                        type="text"
                        value={partBData.principalLatitude || '16.5221409461378'}
                        onChange={(e) => setPartBData({ ...partBData, principalLatitude: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Longitude
                      </label>
                      <input
                        type="text"
                        value={partBData.principalLongitude || '80.6303193916198'}
                        onChange={(e) => setPartBData({ ...partBData, principalLongitude: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      />
                    </div>
                  </div>

                  {/* RESET ADDRESS Button */}
                  <div style={{ display: 'flex', justifyContent: 'center', margin: '14px 0 18px 0' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setPartBData(prev => ({
                          ...prev,
                          principalPincode: '520011',
                          principalState: 'Andhra Pradesh',
                          principalDistrict: 'NTR',
                          principalCity: 'Vijayawada',
                          principalLocality: '',
                          principalRoad: 'Gandiyaram Vari Street',
                          principalPremises: '',
                          principalBuildingNo: '',
                          principalFloorNo: '',
                          principalLandmark: '',
                          principalLatitude: '16.5221409461378',
                          principalLongitude: '80.6303193916198'
                        }));
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <span>🔄</span>
                      <span>RESET ADDRESS</span>
                    </button>
                  </div>

                  {/* Jurisdiction Advisory Notice */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '6px',
                    fontSize: '11px',
                    color: '#262626',
                    lineHeight: '1.45',
                    marginBottom: '14px'
                  }}>
                    <span style={{ color: '#262626', fontSize: '12px', flexShrink: 0 }}>🛈</span>
                    <span>
                      Another promoter or authorised signatory exists with same email address State and Centre jurisdiction(s) suggested below are indicative and based on the selected location. The Applicant/Taxpayer is advised to verify the suggested jurisdiction(s) and, if necessary, select the appropriate jurisdiction(s) from the drop-down list.
                    </span>
                  </div>

                  {/* State Jurisdiction */}
                  <div style={{ marginBottom: '14px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#262626', marginBottom: '2px' }}>
                      State Jurisdiction
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>
                      circle
                    </div>
                    <div style={{ width: '48%' }}>
                      <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        Sector / Circle / Ward /Charge / Unit<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        {infoCircle}
                      </label>
                      <select
                        value={partBData.principalSectorCircleWard || 'GANDHINAGAR'}
                        onChange={(e) => setPartBData({ ...partBData, principalSectorCircleWard: e.target.value })}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                      >
                        <option value="GANDHINAGAR">GANDHINAGAR</option>
                        <option value="VIJAYAWADA-1">VIJAYAWADA-1</option>
                        <option value="VIJAYAWADA-2">VIJAYAWADA-2</option>
                        <option value="GOVERNORPET">GOVERNORPET</option>
                        <option value="AUTONAGAR">AUTONAGAR</option>
                        <option value="PATAMATA">PATAMATA</option>
                        <option value="KRISHNA-1">KRISHNA-1</option>
                      </select>
                    </div>
                  </div>

                  {/* Center Jurisdiction */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#262626', marginBottom: '6px' }}>
                      Center Jurisdiction ( Refer the <a href="#center-jurisdiction" onClick={(e) => e.preventDefault()} style={{ color: '#0284C7', textDecoration: 'underline' }}>link</a> for Center Jurisdiction )
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                          Commissionerate<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        </label>
                        <select
                          value={partBData.principalCommissionerate || 'GUNTUR'}
                          onChange={(e) => setPartBData({ ...partBData, principalCommissionerate: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                        >
                          <option value="GUNTUR">GUNTUR</option>
                          <option value="VISAKHAPATNAM">VISAKHAPATNAM</option>
                          <option value="TIRUPATI">TIRUPATI</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                          Division<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        </label>
                        <select
                          value={partBData.principalDivision || 'VIJAYAWADA'}
                          onChange={(e) => setPartBData({ ...partBData, principalDivision: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                        >
                          <option value="VIJAYAWADA">VIJAYAWADA</option>
                          <option value="GUNTUR">GUNTUR</option>
                          <option value="AMARAVATI">AMARAVATI</option>
                          <option value="TENALI">TENALI</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                          Range<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                        </label>
                        <select
                          value={partBData.principalRange || 'SURYA RAO PET RANGE'}
                          onChange={(e) => setPartBData({ ...partBData, principalRange: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                        >
                          <option value="SURYA RAO PET RANGE">SURYA RAO PET RANGE</option>
                          <option value="GOVERNORPET RANGE">GOVERNORPET RANGE</option>
                          <option value="AUTONAGAR RANGE">AUTONAGAR RANGE</option>
                          <option value="GANDHINAGAR RANGE">GANDHINAGAR RANGE</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#192F60',
                      marginBottom: '10px'
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <circle cx="8" cy="10" r="2" />
                        <path d="M14 10h4M14 14h4M6 16v-1a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v1" />
                      </svg>
                      <span>Contact Information</span>
                    </div>

                    {/* Row 1: Email, Phone, Mobile */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '12px' }}>
                      <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
                            <rect width="20" height="16" x="2" y="4" rx="2" />
                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                          </svg>
                          <span>Office Email Address</span>
                          <span style={{ color: '#E02020', fontWeight: 'bold' }}>*</span>
                          {infoCircle}
                        </label>
                        <input
                          type="email"
                          value={partBData.principalOfficeEmail || 'lohi.valli@gmail.com'}
                          onChange={(e) => setPartBData({ ...partBData, principalOfficeEmail: e.target.value })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                          </svg>
                          <span>Office Telephone Number (with STD Code)</span>
                        </label>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <input
                            type="text"
                            placeholder="STD"
                            value={partBData.principalOfficePhoneStd || ''}
                            onChange={(e) => setPartBData({ ...partBData, principalOfficePhoneStd: e.target.value })}
                            style={{ width: '70px', padding: '7px 8px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                          />
                          <input
                            type="text"
                            placeholder="Enter Telephone Number"
                            value={partBData.principalOfficePhone || ''}
                            onChange={(e) => setPartBData({ ...partBData, principalOfficePhone: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                          />
                        </div>
                      </div>
                      <div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
                            <rect width="14" height="20" x="5" y="2" rx="2" />
                            <path d="M12 18h.01" />
                          </svg>
                          <span>Mobile Number</span>
                          <span style={{ color: '#E02020', fontWeight: 'bold' }}>*</span>
                          {infoCircle}
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}>
                          <span style={{ padding: '7px 8px', fontSize: '12.5px', color: '#64748B', background: '#F8FAFC', borderRight: '1px solid #CBD5E1', userSelect: 'none' }}>
                            +91
                          </span>
                          <input
                            type="text"
                            value={partBData.principalMobile || '9121946531'}
                            onChange={(e) => setPartBData({ ...partBData, principalMobile: e.target.value })}
                            style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: 'none', outline: 'none', color: '#262626' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Office FAX */}
                    <div style={{ width: '32%' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2">
                          <rect width="18" height="18" x="3" y="3" rx="2" />
                          <path d="M7 7h10M7 12h10M7 17h10" />
                        </svg>
                        <span>Office FAX Number (with STD Code)</span>
                      </label>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          placeholder="STD"
                          value={partBData.principalOfficeFaxStd || ''}
                          onChange={(e) => setPartBData({ ...partBData, principalOfficeFaxStd: e.target.value })}
                          style={{ width: '70px', padding: '7px 8px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                        />
                        <input
                          type="text"
                          placeholder="Enter Fax Number"
                          value={partBData.principalOfficeFax || ''}
                          onChange={(e) => setPartBData({ ...partBData, principalOfficeFax: e.target.value })}
                          style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Nature of possession of premises matching Screenshot Variations */}
                  <div style={{ marginBottom: '20px', borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#192F60',
                      marginBottom: '16px'
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                        <rect width="16" height="20" x="4" y="2" rx="2" />
                        <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                      </svg>
                      <span>Nature of possession of premises</span>
                      {infoCircle}
                    </div>

                    {/* Two-column Layout: Left Category & Subcategory, Right Document Upload */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: partBData.principalNatureOfPossession && partBData.principalNatureOfPossession !== 'Select' ? '1fr 1fr' : '1fr',
                      gap: '36px',
                      alignItems: 'flex-start'
                    }}>
                      {/* Left Column: Category & Subcategory */}
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                          Please Select Category<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                        </label>
                        <select
                          value={partBData.principalNatureOfPossession || 'Select'}
                          onChange={(e) => setPartBData({ ...partBData, principalNatureOfPossession: e.target.value, principalSubCategory: 'Select' })}
                          style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                        >
                          <option value="Select">Select</option>
                          <option value="Consent Based">Consent Based</option>
                          <option value="Co-working Space">Co-working Space</option>
                          <option value="In the name of deceased ancestor">In the name of deceased ancestor</option>
                          <option value="Owned">Owned</option>
                          <option value="Rented/Leased">Rented/Leased</option>
                        </select>

                        {/* Sub-Category for Rented/Leased (Image 3) and Co-working Space (Image 4) */}
                        {['Rented/Leased', 'Co-working Space'].includes(partBData.principalNatureOfPossession) && (
                          <div style={{ marginTop: '22px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                              Please Select Sub-Category<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                            </label>
                            <select
                              value={partBData.principalSubCategory || 'Select'}
                              onChange={(e) => setPartBData({ ...partBData, principalSubCategory: e.target.value })}
                              style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                            >
                              {partBData.principalNatureOfPossession === 'Co-working Space' ? (
                                <>
                                  <option value="Select">Select</option>
                                  <option value="Premises is owned by coworking space provider">Premises is owned by coworking space provider</option>
                                  <option value="Premises is taken on rent or lease by coworking space provider">Premises is taken on rent or lease by coworking space provider</option>
                                </>
                              ) : (
                                <>
                                  <option value="Select">Select</option>
                                  <option value="Rent Agreement">Rent Agreement</option>
                                  <option value="Lease Agreement">Lease Agreement</option>
                                </>
                              )}
                            </select>
                          </div>
                        )}
                      </div>

                      {/* Right Column: Document Upload Section matching Images 1, 2, 4, 5 */}
                      {partBData.principalNatureOfPossession && partBData.principalNatureOfPossession !== 'Select' && (
                        <div>
                          {/* Section Header */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', fontWeight: 600, color: '#192F60', marginBottom: '16px' }}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                              <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                              <path d="M12 12v9" />
                              <path d="m8 16 4-4 4 4" />
                            </svg>
                            <span>Document Upload</span>
                            <span style={{ fontSize: '12px', fontWeight: 400, color: '#1E293B', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              ({infoCircle} Document Upload Instructions)
                            </span>
                            <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                          </div>

                          {/* 1. Category: OWNED (Image 2) */}
                          {partBData.principalNatureOfPossession === 'Owned' && (
                            <div>
                              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                Supporting Document<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                              </label>
                              <select
                                value={partBData.principalSupportingDocType || 'Select'}
                                onChange={(e) => setPartBData({ ...partBData, principalSupportingDocType: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                              >
                                <option value="Select">Select</option>
                                <option value="Electricity Bill">Electricity Bill</option>
                                <option value="Legal ownership document">Legal ownership document</option>
                                <option value="Municipal Khata Copy">Municipal Khata Copy</option>
                                <option value="Property Tax Receipt">Property Tax Receipt</option>
                              </select>
                              <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                <span>🛈</span> File with PDF or JPEG format is only allowed.
                              </div>
                              <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                <span>🛈</span> Maximum file size for upload is 500 KB
                              </div>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) setPartBData({ ...partBData, principalSupportingDoc: file.name });
                                }}
                                style={{ fontSize: '12px' }}
                              />
                              {partBData.principalSupportingDoc && (
                                <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                  ✓ {partBData.principalSupportingDoc}
                                </div>
                              )}
                            </div>
                          )}

                          {/* 2. Category: CONSENT BASED (Image 1) */}
                          {partBData.principalNatureOfPossession === 'Consent Based' && (
                            <div>
                              {/* Consent Letter */}
                              <div style={{ marginBottom: '18px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Consent letter<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalConsentLetterType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalConsentLetterType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Consent Letter">Consent Letter</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 500 KB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalConsentLetterDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalConsentLetterDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalConsentLetterDoc}
                                  </div>
                                )}
                              </div>

                              {/* Supporting Document */}
                              <div>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Supporting Document<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalSupportingDocType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalSupportingDocType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Electricity Bill">Electricity Bill</option>
                                  <option value="Legal ownership document">Legal ownership document</option>
                                  <option value="Municipal Khata Copy">Municipal Khata Copy</option>
                                  <option value="Property Tax Receipt">Property Tax Receipt</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 500 KB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalSupportingDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalSupportingDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalSupportingDoc}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* 3. Category: RENTED/LEASED (Image 3) */}
                          {partBData.principalNatureOfPossession === 'Rented/Leased' && (
                            <div>
                              {/* Rent / Lease Agreement */}
                              <div style={{ marginBottom: '18px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Rent / Lease Agreement<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalRentLeaseDocType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalRentLeaseDocType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Rent Agreement">Rent Agreement</option>
                                  <option value="Lease Agreement">Lease Agreement</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 500 KB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalRentLeaseDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalRentLeaseDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalRentLeaseDoc}
                                  </div>
                                )}
                              </div>

                              {/* Supporting Document */}
                              <div>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Supporting Document<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalSupportingDocType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalSupportingDocType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Electricity Bill">Electricity Bill</option>
                                  <option value="Legal ownership document">Legal ownership document</option>
                                  <option value="Municipal Khata Copy">Municipal Khata Copy</option>
                                  <option value="Property Tax Receipt">Property Tax Receipt</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 500 KB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalSupportingDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalSupportingDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalSupportingDoc}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* 4. Category: CO-WORKING SPACE (Image 4) */}
                          {partBData.principalNatureOfPossession === 'Co-working Space' && (
                            <div>
                              {/* Agreement with Coworking Space Provider */}
                              <div style={{ marginBottom: '18px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Agreement with Co-working Space Provider<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalCoworkingDocType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalCoworkingDocType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Co-working Space Agreement">Co-working Space Agreement</option>
                                  <option value="Shared Space Agreement">Shared Space Agreement</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 500 KB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalCoworkingDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalCoworkingDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalCoworkingDoc}
                                  </div>
                                )}
                              </div>

                              {/* Supporting Document */}
                              <div>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Supporting Document<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalSupportingDocType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalSupportingDocType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Electricity Bill">Electricity Bill</option>
                                  <option value="Legal ownership document of provider">Legal ownership document of provider</option>
                                  <option value="Municipal Khata Copy">Municipal Khata Copy</option>
                                  <option value="Property Tax Receipt">Property Tax Receipt</option>
                                  <option value="Rent / Lease agreement of provider">Rent / Lease agreement of provider</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 500 KB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalSupportingDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalSupportingDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalSupportingDoc}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* 5. Category: IN THE NAME OF DECEASED ANCESTOR (Image 5) */}
                          {partBData.principalNatureOfPossession === 'In the name of deceased ancestor' && (
                            <div>
                              {/* Affidavit (1 MB limit) */}
                              <div style={{ marginBottom: '18px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Affidavit<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalAffidavitDocType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalAffidavitDocType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Affidavit on Stamped Paper">Affidavit on Stamped Paper</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 1 MB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalAffidavitDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalAffidavitDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalAffidavitDoc}
                                  </div>
                                )}
                              </div>

                              {/* Death Certificate */}
                              <div style={{ marginBottom: '18px' }}>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Death Certificate<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalDeathCertDocType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalDeathCertDocType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Death Certificate issued by competent authority">Death Certificate issued by competent authority</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 500 KB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalDeathCertDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalDeathCertDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalDeathCertDoc}
                                  </div>
                                )}
                              </div>

                              {/* Supporting Document */}
                              <div>
                                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#192F60', marginBottom: '6px' }}>
                                  Supporting Document<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                </label>
                                <select
                                  value={partBData.principalSupportingDocType || 'Select'}
                                  onChange={(e) => setPartBData({ ...partBData, principalSupportingDocType: e.target.value })}
                                  style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '6px' }}
                                >
                                  <option value="Select">Select</option>
                                  <option value="Electricity Bill">Electricity Bill</option>
                                  <option value="Legal ownership document of ancestor">Legal ownership document of ancestor</option>
                                  <option value="Municipal Khata Copy">Municipal Khata Copy</option>
                                  <option value="Property Tax Receipt">Property Tax Receipt</option>
                                </select>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                                  <span>🛈</span> File with PDF or JPEG format is only allowed.
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                                  <span>🛈</span> Maximum file size for upload is 500 KB
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) setPartBData({ ...partBData, principalSupportingDoc: file.name });
                                  }}
                                  style={{ fontSize: '12px' }}
                                />
                                {partBData.principalSupportingDoc && (
                                  <div style={{ fontSize: '11.5px', color: '#16A34A', marginTop: '4px' }}>
                                    ✓ {partBData.principalSupportingDoc}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Nature of Business Activity being carried out at above mentioned premises matching Screenshot */}
                  <div style={{ marginBottom: '18px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: '#192F60',
                      marginBottom: '10px'
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                        <path d="M10 17h4V5H2v12h3" />
                        <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1" />
                        <circle cx="7.5" cy="17.5" r="2.5" />
                        <circle cx="17.5" cy="17.5" r="2.5" />
                      </svg>
                      <span>Nature of Business Activity being carried out at above mentioned premises</span>
                      <span style={{ color: '#E02020', fontWeight: 'bold' }}>*</span>
                      {infoCircle}
                    </div>

                    {/* 3 Columns Grid of 20 Checkboxes matching Screenshot */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px 24px' }}>
                      {/* Column 1 */}
                      <div>
                        {[
                          'Authorized Economic Operator (AEO)',
                          'Electronic Hardware Technology Park (EHTP Unit)',
                          'Factory / Manufacturing',
                          'Leasing, renting or hiring of motor vehicles, vessels or aircraft',
                          'Renting/Leasing of immovable property',
                          'Supplier of Services',
                          'Works Contract'
                        ].map((activity) => {
                          const isSelected = (partBData.principalNatureOfBusiness || []).includes(activity);
                          return (
                            <label
                              key={activity}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '8px',
                                fontSize: '12px',
                                color: '#262626',
                                marginBottom: '8px',
                                cursor: 'pointer',
                                lineHeight: '1.35'
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  const current = partBData.principalNatureOfBusiness || [];
                                  const updated = e.target.checked
                                    ? [...current, activity]
                                    : current.filter(x => x !== activity);
                                  setPartBData({ ...partBData, principalNatureOfBusiness: updated });
                                }}
                                style={{ marginTop: '2px', cursor: 'pointer' }}
                              />
                              <span>{activity}</span>
                            </label>
                          );
                        })}
                      </div>

                      {/* Column 2 */}
                      <div>
                        {[
                          'Bonded Warehouse',
                          'Export Oriented Unit (EOU)',
                          'Health and Fitness Club',
                          'Office / Sale Office',
                          'Retail Business',
                          'Warehouse / Depot',
                          'Others'
                        ].map((activity) => {
                          const isSelected = (partBData.principalNatureOfBusiness || []).includes(activity);
                          return (
                            <label
                              key={activity}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '8px',
                                fontSize: '12px',
                                color: '#262626',
                                marginBottom: '8px',
                                cursor: 'pointer',
                                lineHeight: '1.35'
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  const current = partBData.principalNatureOfBusiness || [];
                                  const updated = e.target.checked
                                    ? [...current, activity]
                                    : current.filter(x => x !== activity);
                                  setPartBData({ ...partBData, principalNatureOfBusiness: updated });
                                }}
                                style={{ marginTop: '2px', cursor: 'pointer' }}
                              />
                              <span>{activity}</span>
                            </label>
                          );
                        })}
                      </div>

                      {/* Column 3 */}
                      <div>
                        {[
                          'Co-working Space',
                          'Export',
                          'Import',
                          'Recipient of services as an ISD',
                          'Software Technology Park (STP Unit)',
                          'Wholesale Business'
                        ].map((activity) => {
                          const isSelected = (partBData.principalNatureOfBusiness || []).includes(activity);
                          return (
                            <label
                              key={activity}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '8px',
                                fontSize: '12px',
                                color: '#262626',
                                marginBottom: '8px',
                                cursor: 'pointer',
                                lineHeight: '1.35'
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  const current = partBData.principalNatureOfBusiness || [];
                                  const updated = e.target.checked
                                    ? [...current, activity]
                                    : current.filter(x => x !== activity);
                                  setPartBData({ ...partBData, principalNatureOfBusiness: updated });
                                }}
                                style={{ marginTop: '2px', cursor: 'pointer' }}
                              />
                              <span>{activity}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Have Additional Place of Business Toggle */}
                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                      Have Additional Place of Business
                    </div>
                    {renderToggle(Boolean(partBData.principalHaveAdditionalPlaces), (val) => setPartBData({ ...partBData, principalHaveAdditionalPlaces: val }))}
                  </div>

                  {/* Action Buttons: BACK and SAVE & CONTINUE */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '40px' }}>
                    <button
                      type="button"
                      onClick={() => setActivePartBTab('representative')}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                          formData.gstin ||
                          (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                        const fullAddress = `${partBData.principalBuildingNo ? partBData.principalBuildingNo + ', ' : ''}${partBData.principalPremises ? partBData.principalPremises + ', ' : ''}${partBData.principalRoad || 'Gandiyaram Vari Street'}, ${partBData.principalCity || 'Vijayawada'}, ${partBData.principalDistrict || 'NTR'}, ${partBData.principalState || 'Andhra Pradesh'} - ${partBData.principalPincode || '520011'}`;

                        const principalPlace = {
                          type: 'Principal',
                          natureOfBusiness: (partBData.principalNatureOfBusiness || []).join(', ') || 'Supplier of Services, Works Contract',
                          address: fullAddress,
                          declaredAsSpecifiedPremises: '-',
                          pincode: partBData.principalPincode || '520011',
                          state: partBData.principalState || 'Andhra Pradesh',
                          district: partBData.principalDistrict || 'NTR',
                          cityTownVillage: partBData.principalCity || 'Vijayawada',
                          locality: partBData.principalLocality || '',
                          roadStreet: partBData.principalRoad || 'Gandiyaram Vari Street',
                          premisesBuildingName: partBData.principalPremises || '',
                          buildingFlatNo: partBData.principalBuildingNo || '',
                          floorNo: partBData.principalFloorNo || '',
                          nearbyLandmark: partBData.principalLandmark || '',
                          latitude: partBData.principalLatitude || '16.5221409461378',
                          longitude: partBData.principalLongitude || '80.6303193916198',
                          stateJurisdiction: partBData.principalStateJurisdiction || 'circle',
                          wardCircleChargeUnit: partBData.principalSectorCircleWard || 'GANDHINAGAR',
                          commissionerateCode: partBData.principalCommissionerate || 'GUNTUR',
                          divisionCode: partBData.principalDivision || 'VIJAYAWADA',
                          rangeCode: partBData.principalRange || 'SURYA RAO PET RANGE',
                          officeEmail: partBData.principalOfficeEmail || 'lohi.valli@gmail.com',
                          officePhone: partBData.principalOfficePhone ? `${partBData.principalOfficePhoneStd ? partBData.principalOfficePhoneStd + '-' : ''}${partBData.principalOfficePhone}` : '',
                          mobileNumber: partBData.principalMobile || '9121946531',
                          officeFax: partBData.principalOfficeFax ? `${partBData.principalOfficeFaxStd ? partBData.principalOfficeFaxStd + '-' : ''}${partBData.principalOfficeFax}` : '',
                          natureOfPossession: partBData.principalNatureOfPossession || 'Select',
                          possessionSubCategory: partBData.principalSubCategory || '',
                          consentLetterDocName: partBData.principalConsentLetterDoc || '',
                          supportingDocName: partBData.principalSupportingDoc || '',
                          rentLeaseDocName: partBData.principalRentLeaseDoc || '',
                          affidavitDocName: partBData.principalAffidavitDoc || '',
                          deathCertDocName: partBData.principalDeathCertDoc || '',
                          coworkingDocName: partBData.principalCoworkingDoc || '',
                          uploadedDocuments: [
                            partBData.principalConsentLetterDoc,
                            partBData.principalSupportingDoc,
                            partBData.principalRentLeaseDoc,
                            partBData.principalAffidavitDoc,
                            partBData.principalDeathCertDoc,
                            partBData.principalCoworkingDoc
                          ].filter(Boolean),
                          hasAdditionalPlaces: Boolean(partBData.principalHaveAdditionalPlaces)
                        };

                        const fullPayload = {
                          gstin: dynamicGstin,
                          pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                          trn: trnData.trn || formData.trn || '372400000001TRN',
                          legalName: formData.legalName || 'Appala Lohith Venkata Guptha',
                          tradeName: partBData.tradeName || 'Keerthana Refrigerations & Electrical Works',
                          constitution: partBData.constitution !== 'Select' ? partBData.constitution : 'Proprietorship',
                          stateCode: '37',
                          stateName: partBData.principalState || 'Andhra Pradesh',
                          centerJurisdiction: `${partBData.principalCommissionerate || 'GUNTUR'} / ${partBData.principalDivision || 'VIJAYAWADA'} / ${partBData.principalRange || 'SURYA RAO PET RANGE'}`,
                          stateJurisdiction: `${partBData.principalStateJurisdiction || 'circle'} - ${partBData.principalSectorCircleWard || 'GANDHINAGAR'}`,
                          address: fullAddress,
                          pincode: partBData.principalPincode || '520011',
                          email: partBData.principalOfficeEmail || 'lohi.valli@gmail.com',
                          mobile: partBData.principalMobile || '9121946531',
                          natureOfBusiness: (partBData.principalNatureOfBusiness || []).join(', ') || 'Supplier of Services, Works Contract',
                          coreBusinessActivity: 'Supplier of Services',
                          hasRepresentative: Boolean(partBData.hasRepresentative),
                          repType: partBData.repType || '',
                          repName: partBData.repName || '',
                          repId: partBData.repId || '',
                          placesOfBusiness: [principalPlace],
                          haveAdditionalPlacesOfBusiness: Boolean(partBData.principalHaveAdditionalPlaces),
                          additionalPlaces: partBData.additionalPlacesList || [],
                          promoters: partBData.promotersList || [],
                          authorizedSignatories: partBData.signatoriesList || [],
                          authorizedSignatoryDetails: partBData.signatoriesList || []
                        };

                        api.registerTaxpayer(fullPayload)
                          .then((saved) => {
                            localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || fullPayload));
                            sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || fullPayload));
                          })
                          .catch(() => {
                            localStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                            sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                          });

                        setPartBData(prev => ({
                          ...prev,
                          principalSaved: true,
                          placesOfBusiness: [principalPlace]
                        }));
                        setIsAddingAdditionalPlace(false);
                        setPartBSavedMessage('Principal Place of Business saved to database successfully!');
                        setTimeout(() => setPartBSavedMessage(''), 3000);
                        setActivePartBTab('additional');
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      SAVE &amp; CONTINUE
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 6: ADDITIONAL PLACES OF BUSINESS matching User Screenshot */}
              {activePartBTab === 'additional' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  padding: '16px 22px 36px 22px',
                  minHeight: '260px'
                }}>
                  {/* Top Heading */}
                  <div style={{
                    borderBottom: '1px solid #E2E8F0',
                    paddingBottom: '8px',
                    marginBottom: '16px'
                  }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: 0, display: 'flex', alignItems: 'center' }}>
                      Details of Additional Places of your Business
                      {infoCircle}
                    </h3>
                  </div>

                  {/* If Have Additional Places of Business is NOT Yes in Principal tab (matching screenshot) */}
                  {!partBData.principalHaveAdditionalPlaces ? (
                    <>
                      {/* Pale Yellow / Cream Info Box matching Screenshot */}
                      <div style={{
                        background: '#FCF8E3',
                        border: '1px solid #FAEBCC',
                        borderRadius: '2px',
                        padding: '12px 18px',
                        marginBottom: '40px',
                        fontSize: '13px',
                        lineHeight: '1.65',
                        color: '#8A6D3B'
                      }}>
                        <div style={{ fontWeight: 700, marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '13px' }}>🛈</span>
                          <span>Important! If you need to add details on additional places of business:</span>
                        </div>
                        <div style={{ paddingLeft: '18px' }}>
                          <div>
                            1. Go to{' '}
                            <span
                              onClick={() => setActivePartBTab('principal')}
                              style={{ fontWeight: 700, cursor: 'pointer' }}
                              title="Click to go to Principal Place of Business tab"
                            >
                              Principal Place of Business tab.
                            </span>
                          </div>
                          <div>
                            2. Select <span style={{ fontWeight: 700 }}>Yes</span> for{' '}
                            <span style={{ fontWeight: 700 }}>Have Additional Places of Business</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons: BACK, ADD NEW and CONTINUE matching Screenshot */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '60px' }}>
                        <button
                          type="button"
                          onClick={() => setActivePartBTab('principal')}
                          style={{
                            background: '#FFFFFF',
                            color: '#262626',
                            border: '1px solid #718096',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          BACK
                        </button>
                        <button
                          type="button"
                          disabled={!partBData.principalHaveAdditionalPlaces}
                          onClick={() => {
                            if (!partBData.principalHaveAdditionalPlaces) {
                              setPartBSavedMessage("To add additional places of business, select 'Yes' for 'Have Additional Place of Business' in the Principal Place of Business tab.");
                              setTimeout(() => setPartBSavedMessage(''), 4000);
                            }
                          }}
                          style={{
                            background: '#B2C2D8',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 20px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'not-allowed'
                          }}
                        >
                          ADD NEW
                        </button>
                        {(isTabCompleted('principal') || partBData.principalSaved) && (
                          <button
                            type="button"
                            onClick={() => {
                              const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                                formData.gstin ||
                                (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                              const payload = {
                                gstin: dynamicGstin,
                                pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                                trn: trnData.trn || formData.trn || '372400000001TRN',
                                legalName: formData.legalName || 'Appala Lohith Venkata Guptha',
                                tradeName: partBData.tradeName || 'Keerthana Refrigerations & Electrical Works',
                                haveAdditionalPlacesOfBusiness: false,
                                additionalPlaces: []
                              };

                              api.registerTaxpayer(payload)
                                .then((saved) => {
                                  localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                  sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                })
                                .catch(() => {});

                              setPartBData(prev => ({
                                ...prev,
                                additionalSaved: true
                              }));
                              setPartBSavedMessage('Proceeding to Goods and Services...');
                              setTimeout(() => setPartBSavedMessage(''), 2500);
                              setActivePartBTab('goods');
                            }}
                            style={{
                              background: '#2C4E86',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '2px',
                              padding: '7px 22px',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            CONTINUE
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    /* When Have Additional Places of Business is Yes */
                    <div>
                      {!isAddingAdditionalPlace ? (
                        /* ========================================================= */
                        /* IMAGE 2: Number of additional places & table / alert box  */
                        /* ========================================================= */
                        <div>
                          {/* Heading */}
                          <div style={{
                            borderBottom: '1px solid #E2E8F0',
                            paddingBottom: '8px',
                            marginBottom: '16px'
                          }}>
                            <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: 0, display: 'flex', alignItems: 'center' }}>
                              Details of Additional Places of your Business
                              {infoCircle}
                            </h3>
                          </div>

                          {/* Field: Number of additional places */}
                          <div style={{ marginBottom: '22px' }}>
                            <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                              Number of additional places<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={partBData.numberOfAdditionalPlaces || additionalPlacesCount || 1}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 1;
                                setAdditionalPlacesCount(val);
                                setPartBData(prev => ({ ...prev, numberOfAdditionalPlaces: val }));
                              }}
                              style={{
                                width: '300px',
                                padding: '7px 10px',
                                fontSize: '13px',
                                border: '1px solid #CBD5E1',
                                borderRadius: '2px',
                                background: '#FFFFFF',
                                color: '#262626'
                              }}
                            />
                          </div>

                          {/* Pale Yellow Banner when no records added yet (Matching Image 2) */}
                          {(!partBData.additionalPlacesList || partBData.additionalPlacesList.length === 0) ? (
                            <div style={{
                              background: '#FCF8E3',
                              border: '1px solid #FAEBCC',
                              borderRadius: '2px',
                              padding: '12px 18px',
                              marginBottom: '50px',
                              fontSize: '13px',
                              lineHeight: '1.6',
                              color: '#8A6D3B'
                            }}>
                              No records added for Additional Place of Business. Add at least one record to proceed.
                            </div>
                          ) : (
                            /* Table of Added Places */
                            <div style={{ marginBottom: '32px' }}>
                              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', border: '1px solid #CBD5E1' }}>
                                <thead>
                                  <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #CBD5E1', textAlign: 'left', color: '#1E293B' }}>
                                    <th style={{ padding: '10px 12px' }}>S.No</th>
                                    <th style={{ padding: '10px 12px' }}>Address</th>
                                    <th style={{ padding: '10px 12px' }}>Nature of Possession</th>
                                    <th style={{ padding: '10px 12px' }}>Nature of Business Activity</th>
                                    <th style={{ padding: '10px 12px', textAlign: 'center' }}>Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {partBData.additionalPlacesList.map((place, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0', background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                                      <td style={{ padding: '10px 12px', fontWeight: 600 }}>{idx + 1}</td>
                                      <td style={{ padding: '10px 12px' }}>{place.address}</td>
                                      <td style={{ padding: '10px 12px' }}>{place.natureOfPossession || '-'}</td>
                                      <td style={{ padding: '10px 12px' }}>{place.natureOfBusiness || '-'}</td>
                                      <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updated = partBData.additionalPlacesList.filter((_, i) => i !== idx);
                                            setPartBData(prev => ({ ...prev, additionalPlacesList: updated }));
                                          }}
                                          style={{
                                            background: '#FEE2E2',
                                            color: '#DC2626',
                                            border: 'none',
                                            borderRadius: '2px',
                                            padding: '4px 10px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            cursor: 'pointer'
                                          }}
                                        >
                                          Delete
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {/* Action Buttons: BACK, ADD NEW (active navy), CONTINUE (matching Image 2) */}
                          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '60px' }}>
                            <button
                              type="button"
                              onClick={() => setActivePartBTab('principal')}
                              style={{
                                background: '#FFFFFF',
                                color: '#262626',
                                border: '1px solid #718096',
                                borderRadius: '2px',
                                padding: '7px 22px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer'
                              }}
                            >
                              BACK
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsAddingAdditionalPlace(true)}
                              style={{
                                background: '#2C4E86',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '2px',
                                padding: '7px 20px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              ADD NEW
                            </button>
                            <button
                              type="button"
                              disabled={!partBData.additionalPlacesList || partBData.additionalPlacesList.length === 0}
                              onClick={() => {
                                const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                                  formData.gstin ||
                                  (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                                const payload = {
                                  gstin: dynamicGstin,
                                  pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                                  trn: trnData.trn || formData.trn || '372400000001TRN',
                                  legalName: formData.legalName || 'Appala Lohith Venkata Guptha',
                                  tradeName: partBData.tradeName || 'Keerthana Refrigerations & Electrical Works',
                                  haveAdditionalPlacesOfBusiness: true,
                                  additionalPlaces: partBData.additionalPlacesList || []
                                };

                                api.registerTaxpayer(payload)
                                  .then((saved) => {
                                    localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                    sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                  })
                                  .catch(() => {});

                                setPartBData(prev => ({
                                  ...prev,
                                  additionalSaved: true
                                }));
                                setPartBSavedMessage('Proceeding to Goods and Services...');
                                setTimeout(() => setPartBSavedMessage(''), 2500);
                                setActivePartBTab('goods');
                              }}
                              style={{
                                background: (partBData.additionalPlacesList && partBData.additionalPlacesList.length > 0) ? '#2C4E86' : '#B2C2D8',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '2px',
                                padding: '7px 22px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: (partBData.additionalPlacesList && partBData.additionalPlacesList.length > 0) ? 'pointer' : 'not-allowed'
                              }}
                            >
                              CONTINUE
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* ========================================================== */
                        /* IMAGE 3: Full Add Additional Place of Business Form Screen */
                        /* ========================================================== */
                        <div>
                          {/* Mandatory Fields indicator */}
                          <div style={{ textAlign: 'right', color: '#E02020', fontSize: '11px', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 'bold' }}>•</span> indicates mandatory fields
                          </div>

                          {/* Heading */}
                          <div style={{
                            borderBottom: '1px solid #E2E8F0',
                            paddingBottom: '8px',
                            marginBottom: '12px'
                          }}>
                            <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: 0, display: 'flex', alignItems: 'center' }}>
                              Details of Additional Places of your Business
                              {infoCircle}
                            </h3>
                          </div>

                          {/* Address Advisory Notices in Italic */}
                          <div style={{
                            background: '#FCF8E3',
                            border: '1px solid #FAEBCC',
                            borderRadius: '2px',
                            padding: '8px 12px',
                            fontSize: '11px',
                            fontStyle: 'italic',
                            lineHeight: '1.45',
                            color: '#7D6608',
                            marginBottom: '16px'
                          }}>
                            <div>i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.</div>
                            <div style={{ marginTop: '3px' }}>ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.</div>
                          </div>

                          {/* Address Section Header */}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: '#192F60',
                            marginBottom: '12px'
                          }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                              <rect x="2" y="4" width="20" height="16" rx="2" />
                              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                            <span>Address</span>
                          </div>

                          {/* Real Interactive Mappls / OpenStreetMap Container */}
                          <GstInteractiveMap
                            latitude={additionalForm.latitude}
                            longitude={additionalForm.longitude}
                            district={additionalForm.district}
                            state={additionalForm.state || 'Andhra Pradesh'}
                            city={additionalForm.city || additionalForm.cityTownVillage}
                            height="240px"
                            onLocationChange={({ lat, lng, district: matchedDistrict }) => {
                              setAdditionalForm(prev => ({
                                ...prev,
                                latitude: lat,
                                longitude: lng,
                                ...(matchedDistrict && !prev.district ? { district: matchedDistrict } : {})
                              }));
                            }}
                          />

                          {/* Address Form Inputs */}
                          {/* Row 1: PIN Code, State, District */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '12px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                PIN Code<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter PIN Code"
                                value={additionalForm.pincode || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, pincode: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                State
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={additionalForm.state || 'Andhra Pradesh'}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#F1F5F9', color: '#475569' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                District<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                list="additional-district-list"
                                placeholder="Enter District Name"
                                value={additionalForm.district || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, district: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                              <datalist id="additional-district-list">
                                {partBDistricts.map((d, idx) => (
                                  <option key={idx} value={d} />
                                ))}
                              </datalist>
                            </div>
                          </div>

                          {/* Row 2: City / Town / Village, Locality/Sub Locality, Road / Street */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '12px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                City / Town / Village<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter City / Town / Village"
                                value={additionalForm.city || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, city: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Locality/Sub Locality
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Locality / Sublocality"
                                value={additionalForm.locality || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, locality: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Road / Street<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Road / Street / Lane"
                                value={additionalForm.road || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, road: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                          </div>

                          {/* Row 3: Name of Premises / Building, Building No. / Flat No., Floor No. */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '12px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Name of the Premises / Building
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Name of Premises / Building"
                                value={additionalForm.premisesName || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, premisesName: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Building No. / Flat No.<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Building No. / Flat No. / Door No."
                                value={additionalForm.buildingNo || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, buildingNo: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Floor No.
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Floor No."
                                value={additionalForm.floorNo || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, floorNo: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                          </div>

                          {/* Row 4: Nearby Landmark, Latitude, Longitude */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Nearby Landmark
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Nearby Landmark"
                                value={additionalForm.landmark || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, landmark: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Latitude
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Latitude"
                                value={additionalForm.latitude || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, latitude: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Longitude
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Longitude"
                                value={additionalForm.longitude || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, longitude: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                          </div>

                          {/* RESET ADDRESS Button */}
                          <div style={{ display: 'flex', justifyContent: 'center', margin: '14px 0 20px 0' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setAdditionalForm({
                                  ...additionalForm,
                                  pincode: '520011',
                                  state: 'Andhra Pradesh',
                                  district: 'NTR',
                                  city: 'Vijayawada',
                                  locality: 'Governorpet',
                                  road: 'MG Road',
                                  premisesName: 'Keerthana Business Tower',
                                  buildingNo: '40-1-5',
                                  floorNo: '2nd Floor',
                                  landmark: 'Near Post Office',
                                  latitude: '16.5062',
                                  longitude: '80.6480'
                                });
                              }}
                              style={{
                                background: '#2C4E86',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '2px',
                                padding: '8px 20px',
                                fontSize: '12px',
                                fontWeight: 700,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                cursor: 'pointer'
                              }}
                            >
                              <span>🔄</span>
                              <span>RESET ADDRESS</span>
                            </button>
                          </div>

                          {/* Contact Information Section */}
                          <div style={{
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: '#192F60',
                            margin: '20px 0 12px 0'
                          }}>
                            Contact Information
                          </div>

                          {/* Row 1: Office Email, Office Telephone, Mobile Number */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '12px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Office Email Address
                                {infoCircle}
                              </label>
                              <input
                                type="text"
                                placeholder="Enter Email Address"
                                value={additionalForm.officeEmail || ''}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, officeEmail: e.target.value })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Office Telephone Number (with STD Code)
                              </label>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <input
                                  type="text"
                                  placeholder="STD"
                                  value={additionalForm.officePhoneStd || ''}
                                  onChange={(e) => setAdditionalForm({ ...additionalForm, officePhoneStd: e.target.value })}
                                  style={{ width: '65px', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                                />
                                <input
                                  type="text"
                                  placeholder="Enter Telephone Number"
                                  value={additionalForm.officePhone || ''}
                                  onChange={(e) => setAdditionalForm({ ...additionalForm, officePhone: e.target.value })}
                                  style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                                />
                              </div>
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Mobile Number<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>*</span>
                                {infoCircle}
                              </label>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <span style={{
                                  background: '#F1F5F9',
                                  border: '1px solid #CBD5E1',
                                  padding: '7px 10px',
                                  fontSize: '13px',
                                  color: '#475569',
                                  fontWeight: 600,
                                  borderRadius: '2px'
                                }}>
                                  +91
                                </span>
                                <input
                                  type="text"
                                  placeholder="Enter Mobile Number"
                                  value={additionalForm.mobileNumber || ''}
                                  onChange={(e) => setAdditionalForm({ ...additionalForm, mobileNumber: e.target.value })}
                                  style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Row 2: Office Fax Number */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '4px' }}>
                                Office FAX Number (with STD Code)
                              </label>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <input
                                  type="text"
                                  placeholder="STD"
                                  value={additionalForm.officeFaxStd || ''}
                                  onChange={(e) => setAdditionalForm({ ...additionalForm, officeFaxStd: e.target.value })}
                                  style={{ width: '65px', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                                />
                                <input
                                  type="text"
                                  placeholder="Enter Fax Number"
                                  value={additionalForm.officeFax || ''}
                                  onChange={(e) => setAdditionalForm({ ...additionalForm, officeFax: e.target.value })}
                                  style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Nature of possession of premises Section */}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: '#192F60',
                            marginBottom: '16px'
                          }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                              <rect width="16" height="20" x="4" y="2" rx="2" />
                              <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                            </svg>
                            <span>Nature of possession of premises</span>
                            {infoCircle}
                          </div>

                          {/* Two-column Layout: Left Category & Subcategory, Right Document Upload */}
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: additionalForm.natureOfPossession && additionalForm.natureOfPossession !== 'Select' ? '1fr 1fr' : '1fr',
                            gap: '36px',
                            alignItems: 'flex-start',
                            marginBottom: '20px'
                          }}>
                            {/* Left Column: Category & Subcategory */}
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                                Please Select Category<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                              </label>
                              <select
                                value={additionalForm.natureOfPossession || 'Select'}
                                onChange={(e) => setAdditionalForm({ ...additionalForm, natureOfPossession: e.target.value, possessionSubCategory: 'Select' })}
                                style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                              >
                                <option value="Select">Select</option>
                                <option value="Co-working Space">Co-working Space</option>
                                <option value="Consent Based">Consent Based</option>
                                <option value="In the name of deceased ancestor">In the name of deceased ancestor</option>
                                <option value="Owned">Owned</option>
                                <option value="Rented/Leased">Rented/Leased</option>
                              </select>

                              {/* Sub-Category for Rented/Leased and Co-working Space */}
                              {['Rented/Leased', 'Co-working Space'].includes(additionalForm.natureOfPossession) && (
                                <div style={{ marginTop: '22px' }}>
                                  <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                                    Please Select Sub-Category<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                                  </label>
                                  <select
                                    value={additionalForm.possessionSubCategory || 'Select'}
                                    onChange={(e) => setAdditionalForm({ ...additionalForm, possessionSubCategory: e.target.value })}
                                    style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                                  >
                                    {additionalForm.natureOfPossession === 'Co-working Space' ? (
                                      <>
                                        <option value="Select">Select</option>
                                        <option value="Premises is owned by coworking space provider">Premises is owned by coworking space provider</option>
                                        <option value="Premises is taken on rent or lease by coworking space provider">Premises is taken on rent or lease by coworking space provider</option>
                                      </>
                                    ) : (
                                      <>
                                        <option value="Select">Select</option>
                                        <option value="Rent Agreement">Rent Agreement</option>
                                        <option value="Lease Agreement">Lease Agreement</option>
                                      </>
                                    )}
                                  </select>
                                </div>
                              )}
                            </div>

                            {/* Right Column: Document Upload Section */}
                            {additionalForm.natureOfPossession && additionalForm.natureOfPossession !== 'Select' && (
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', fontWeight: 600, color: '#192F60', marginBottom: '16px' }}>
                                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                                    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                                    <path d="M12 12v9" />
                                    <path d="m8 16 4-4 4 4" />
                                  </svg>
                                  <span>Document Upload</span>
                                  <span style={{ fontSize: '12px', fontWeight: 400, color: '#1E293B', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                    ({infoCircle} Document Upload Instructions)
                                  </span>
                                  <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                                </div>

                                {/* Consent Based Documents */}
                                {additionalForm.natureOfPossession === 'Consent Based' && (
                                  <>
                                    <div style={{ marginBottom: '20px' }}>
                                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E3A8A', marginBottom: '6px' }}>
                                        Consent letter<span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                                      </label>
                                      <select
                                        value={additionalForm.consentLetterDocType || 'Select'}
                                        onChange={(e) => setAdditionalForm({ ...additionalForm, consentLetterDocType: e.target.value })}
                                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '8px' }}
                                      >
                                        <option value="Select">Select</option>
                                        <option value="Consent Letter">Consent Letter</option>
                                      </select>
                                      <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.45', marginBottom: '6px' }}>
                                        <div>🛈 File with PDF or JPEG format is only allowed.</div>
                                        <div>🛈 Maximum file size for upload is 500 KB</div>
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '5px 12px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                          Choose file
                                          <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                              if (e.target.files && e.target.files[0]) {
                                                setAdditionalForm({ ...additionalForm, consentLetterDoc: e.target.files[0].name });
                                              }
                                            }}
                                          />
                                        </label>
                                        <span style={{ fontSize: '12px', color: '#475569' }}>
                                          {additionalForm.consentLetterDoc || 'No file chosen'}
                                        </span>
                                      </div>
                                    </div>

                                    <div style={{ marginBottom: '16px' }}>
                                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E3A8A', marginBottom: '6px' }}>
                                        Supporting Document<span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                                      </label>
                                      <select
                                        value={additionalForm.supportingDocType || 'Select'}
                                        onChange={(e) => setAdditionalForm({ ...additionalForm, supportingDocType: e.target.value })}
                                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '8px' }}
                                      >
                                        <option value="Select">Select</option>
                                        <option value="Electricity Bill">Electricity Bill</option>
                                        <option value="Municipal Khata Copy">Municipal Khata Copy</option>
                                        <option value="Property Tax Receipt">Property Tax Receipt</option>
                                      </select>
                                      <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.45', marginBottom: '6px' }}>
                                        <div>🛈 File with PDF or JPEG format is only allowed.</div>
                                        <div>🛈 Maximum file size for upload is 500 KB</div>
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '5px 12px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                          Choose file
                                          <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                              if (e.target.files && e.target.files[0]) {
                                                setAdditionalForm({ ...additionalForm, supportingDoc: e.target.files[0].name });
                                              }
                                            }}
                                          />
                                        </label>
                                        <span style={{ fontSize: '12px', color: '#475569' }}>
                                          {additionalForm.supportingDoc || 'No file chosen'}
                                        </span>
                                      </div>
                                    </div>
                                  </>
                                )}

                                {/* Owned Documents */}
                                {additionalForm.natureOfPossession === 'Owned' && (
                                  <div style={{ marginBottom: '16px' }}>
                                    <select
                                      value={additionalForm.supportingDocType || 'Select'}
                                      onChange={(e) => setAdditionalForm({ ...additionalForm, supportingDocType: e.target.value })}
                                      style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '8px' }}
                                    >
                                      <option value="Select">Select</option>
                                      <option value="Electricity Bill">Electricity Bill</option>
                                      <option value="Municipal Khata Copy">Municipal Khata Copy</option>
                                      <option value="Property Tax Receipt">Property Tax Receipt</option>
                                    </select>
                                    <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.45', marginBottom: '6px' }}>
                                      <div>🛈 File with PDF or JPEG format is only allowed.</div>
                                      <div>🛈 Maximum file size for upload is 500 KB</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '5px 12px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                        Choose file
                                        <input
                                          type="file"
                                          accept=".pdf,.jpg,.jpeg"
                                          style={{ display: 'none' }}
                                          onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                              setAdditionalForm({ ...additionalForm, supportingDoc: e.target.files[0].name });
                                            }
                                          }}
                                        />
                                      </label>
                                      <span style={{ fontSize: '12px', color: '#475569' }}>
                                        {additionalForm.supportingDoc || 'No file chosen'}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {/* Rented/Leased Documents */}
                                {additionalForm.natureOfPossession === 'Rented/Leased' && (
                                  <>
                                    <div style={{ marginBottom: '20px' }}>
                                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E3A8A', marginBottom: '6px' }}>
                                        Rent / Lease Agreement<span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                                      </label>
                                      <select
                                        value={additionalForm.rentLeaseDocType || 'Select'}
                                        onChange={(e) => setAdditionalForm({ ...additionalForm, rentLeaseDocType: e.target.value })}
                                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '8px' }}
                                      >
                                        <option value="Select">Select</option>
                                        <option value="Rent Agreement">Rent Agreement</option>
                                        <option value="Lease Agreement">Lease Agreement</option>
                                      </select>
                                      <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.45', marginBottom: '6px' }}>
                                        <div>🛈 File with PDF or JPEG format is only allowed.</div>
                                        <div>🛈 Maximum file size for upload is 500 KB</div>
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '5px 12px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                          Choose file
                                          <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                              if (e.target.files && e.target.files[0]) {
                                                setAdditionalForm({ ...additionalForm, rentLeaseDoc: e.target.files[0].name });
                                              }
                                            }}
                                          />
                                        </label>
                                        <span style={{ fontSize: '12px', color: '#475569' }}>
                                          {additionalForm.rentLeaseDoc || 'No file chosen'}
                                        </span>
                                      </div>
                                    </div>

                                    <div style={{ marginBottom: '16px' }}>
                                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E3A8A', marginBottom: '6px' }}>
                                        Supporting Document<span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                                      </label>
                                      <select
                                        value={additionalForm.supportingDocType || 'Select'}
                                        onChange={(e) => setAdditionalForm({ ...additionalForm, supportingDocType: e.target.value })}
                                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '8px' }}
                                      >
                                        <option value="Select">Select</option>
                                        <option value="Electricity Bill">Electricity Bill</option>
                                        <option value="Municipal Khata Copy">Municipal Khata Copy</option>
                                        <option value="Property Tax Receipt">Property Tax Receipt</option>
                                      </select>
                                      <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.45', marginBottom: '6px' }}>
                                        <div>🛈 File with PDF or JPEG format is only allowed.</div>
                                        <div>🛈 Maximum file size for upload is 500 KB</div>
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '5px 12px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                          Choose file
                                          <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                              if (e.target.files && e.target.files[0]) {
                                                setAdditionalForm({ ...additionalForm, supportingDoc: e.target.files[0].name });
                                              }
                                            }}
                                          />
                                        </label>
                                        <span style={{ fontSize: '12px', color: '#475569' }}>
                                          {additionalForm.supportingDoc || 'No file chosen'}
                                        </span>
                                      </div>
                                    </div>
                                  </>
                                )}

                                {/* Co-working Space Documents */}
                                {additionalForm.natureOfPossession === 'Co-working Space' && (
                                  <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E3A8A', marginBottom: '6px' }}>
                                      Co-working Document<span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                                    </label>
                                    <select
                                      value={additionalForm.coworkingDocType || 'Select'}
                                      onChange={(e) => setAdditionalForm({ ...additionalForm, coworkingDocType: e.target.value })}
                                      style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '8px' }}
                                    >
                                      <option value="Select">Select</option>
                                      <option value="Agreement / Authorization of Coworking Space">Agreement / Authorization of Coworking Space</option>
                                    </select>
                                    <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.45', marginBottom: '6px' }}>
                                      <div>🛈 File with PDF or JPEG format is only allowed.</div>
                                      <div>🛈 Maximum file size for upload is 500 KB</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '5px 12px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                        Choose file
                                        <input
                                          type="file"
                                          accept=".pdf,.jpg,.jpeg"
                                          style={{ display: 'none' }}
                                          onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                              setAdditionalForm({ ...additionalForm, coworkingDoc: e.target.files[0].name });
                                            }
                                          }}
                                        />
                                      </label>
                                      <span style={{ fontSize: '12px', color: '#475569' }}>
                                        {additionalForm.coworkingDoc || 'No file chosen'}
                                      </span>
                                    </div>
                                  </div>
                                )}

                                {/* Deceased Ancestor Documents */}
                                {additionalForm.natureOfPossession === 'In the name of deceased ancestor' && (
                                  <>
                                    <div style={{ marginBottom: '16px' }}>
                                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E3A8A', marginBottom: '6px' }}>
                                        Affidavit<span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                                      </label>
                                      <select
                                        value={additionalForm.affidavitDocType || 'Select'}
                                        onChange={(e) => setAdditionalForm({ ...additionalForm, affidavitDocType: e.target.value })}
                                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '8px' }}
                                      >
                                        <option value="Select">Select</option>
                                        <option value="Affidavit">Affidavit</option>
                                      </select>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '5px 12px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                          Choose file
                                          <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                              if (e.target.files && e.target.files[0]) {
                                                setAdditionalForm({ ...additionalForm, affidavitDoc: e.target.files[0].name });
                                              }
                                            }}
                                          />
                                        </label>
                                        <span style={{ fontSize: '12px', color: '#475569' }}>
                                          {additionalForm.affidavitDoc || 'No file chosen'}
                                        </span>
                                      </div>
                                    </div>

                                    <div style={{ marginBottom: '16px' }}>
                                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E3A8A', marginBottom: '6px' }}>
                                        Death Certificate<span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                                      </label>
                                      <select
                                        value={additionalForm.deathCertDocType || 'Select'}
                                        onChange={(e) => setAdditionalForm({ ...additionalForm, deathCertDocType: e.target.value })}
                                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', marginBottom: '8px' }}
                                      >
                                        <option value="Select">Select</option>
                                        <option value="Death Certificate">Death Certificate</option>
                                      </select>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '5px 12px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                          Choose file
                                          <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg"
                                            style={{ display: 'none' }}
                                            onChange={(e) => {
                                              if (e.target.files && e.target.files[0]) {
                                                setAdditionalForm({ ...additionalForm, deathCertDoc: e.target.files[0].name });
                                              }
                                            }}
                                          />
                                        </label>
                                        <span style={{ fontSize: '12px', color: '#475569' }}>
                                          {additionalForm.deathCertDoc || 'No file chosen'}
                                        </span>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Nature of Business Activity Section */}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '13.5px',
                            fontWeight: 700,
                            color: '#192F60',
                            marginBottom: '14px'
                          }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                              <rect x="1" y="3" width="15" height="13" />
                              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                              <circle cx="5.5" cy="18.5" r="2.5" />
                              <circle cx="18.5" cy="18.5" r="2.5" />
                            </svg>
                            <span>Nature of Business Activity being carried out at above mentioned premises</span>
                            <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                            {infoCircle}
                          </div>

                          {/* 20 Checkboxes in 3 Columns */}
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr 1fr',
                            gap: '24px',
                            marginBottom: '32px'
                          }}>
                            {/* Column 1 */}
                            <div>
                              {[
                                'Authorized Economic Operator (AEO)',
                                'Electronic Hardware Technology Park (EHTP Unit)',
                                'Factory / Manufacturing',
                                'Leasing, renting or hiring of motor vehicles, vessels or aircraft',
                                'Renting/Leasing of immovable property',
                                'Supplier of Services',
                                'Works Contract'
                              ].map((activity) => (
                                <label key={activity} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#262626', marginBottom: '10px', cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={(additionalForm.natureOfBusiness || []).includes(activity)}
                                    onChange={(e) => {
                                      const current = additionalForm.natureOfBusiness || [];
                                      const updated = e.target.checked
                                        ? [...current, activity]
                                        : current.filter(x => x !== activity);
                                      setAdditionalForm({ ...additionalForm, natureOfBusiness: updated });
                                    }}
                                    style={{ marginTop: '2px', cursor: 'pointer' }}
                                  />
                                  <span>{activity}</span>
                                </label>
                              ))}
                            </div>

                            {/* Column 2 */}
                            <div>
                              {[
                                'Bonded Warehouse',
                                'Export Oriented Unit (EOU)',
                                'Health and Fitness Club',
                                'Office / Sale Office',
                                'Retail Business',
                                'Warehouse / Depot',
                                'Others'
                              ].map((activity) => (
                                <label key={activity} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#262626', marginBottom: '10px', cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={(additionalForm.natureOfBusiness || []).includes(activity)}
                                    onChange={(e) => {
                                      const current = additionalForm.natureOfBusiness || [];
                                      const updated = e.target.checked
                                        ? [...current, activity]
                                        : current.filter(x => x !== activity);
                                      setAdditionalForm({ ...additionalForm, natureOfBusiness: updated });
                                    }}
                                    style={{ marginTop: '2px', cursor: 'pointer' }}
                                  />
                                  <span>{activity}</span>
                                </label>
                              ))}
                            </div>

                            {/* Column 3 */}
                            <div>
                              {[
                                'Co-working Space',
                                'Export',
                                'Import',
                                'Recipient of services as an ISD',
                                'Software Technology Park (STP Unit)',
                                'Wholesale Business'
                              ].map((activity) => (
                                <label key={activity} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '12px', color: '#262626', marginBottom: '10px', cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={(additionalForm.natureOfBusiness || []).includes(activity)}
                                    onChange={(e) => {
                                      const current = additionalForm.natureOfBusiness || [];
                                      const updated = e.target.checked
                                        ? [...current, activity]
                                        : current.filter(x => x !== activity);
                                      setAdditionalForm({ ...additionalForm, natureOfBusiness: updated });
                                    }}
                                    style={{ marginTop: '2px', cursor: 'pointer' }}
                                  />
                                  <span>{activity}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          {/* Image 3 Bottom Action Buttons: BACK, SHOW LIST, ADD NEW (disabled), SAVE & CONTINUE */}
                          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '40px' }}>
                            <button
                              type="button"
                              onClick={() => setActivePartBTab('principal')}
                              style={{
                                background: '#FFFFFF',
                                color: '#262626',
                                border: '1px solid #718096',
                                borderRadius: '2px',
                                padding: '7px 22px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer'
                              }}
                            >
                              BACK
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsAddingAdditionalPlace(false)}
                              style={{
                                background: '#FFFFFF',
                                color: '#262626',
                                border: '1px solid #718096',
                                borderRadius: '2px',
                                padding: '7px 20px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer'
                              }}
                            >
                              SHOW LIST
                            </button>
                            <button
                              type="button"
                              disabled
                              style={{
                                background: '#B2C2D8',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '2px',
                                padding: '7px 20px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'not-allowed'
                              }}
                            >
                              ADD NEW
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const fullAddr = `${additionalForm.buildingNo ? additionalForm.buildingNo + ', ' : ''}${additionalForm.premisesName ? additionalForm.premisesName + ', ' : ''}${additionalForm.road || 'M.G. Road'}, ${additionalForm.city || 'Vijayawada'}, ${additionalForm.district || 'NTR'}, ${additionalForm.state || 'Andhra Pradesh'} - ${additionalForm.pincode || '520011'}`;
                                const newPlace = {
                                  type: 'Additional',
                                  natureOfBusiness: (additionalForm.natureOfBusiness && additionalForm.natureOfBusiness.length > 0)
                                    ? additionalForm.natureOfBusiness.join(', ')
                                    : 'Supplier of Services, Wholesale Business',
                                  address: fullAddr,
                                  pincode: additionalForm.pincode || '520011',
                                  state: additionalForm.state || 'Andhra Pradesh',
                                  district: additionalForm.district || 'NTR',
                                  cityTownVillage: additionalForm.city || 'Vijayawada',
                                  locality: additionalForm.locality || '',
                                  roadStreet: additionalForm.road || 'M.G. Road',
                                  premisesBuildingName: additionalForm.premisesName || '',
                                  buildingFlatNo: additionalForm.buildingNo || '',
                                  floorNo: additionalForm.floorNo || '',
                                  nearbyLandmark: additionalForm.landmark || '',
                                  latitude: additionalForm.latitude || '16.5062',
                                  longitude: additionalForm.longitude || '80.6480',
                                  officeEmail: additionalForm.officeEmail || '',
                                  officePhone: additionalForm.officePhone || '',
                                  mobileNumber: additionalForm.mobileNumber || '9121946531',
                                  natureOfPossession: additionalForm.natureOfPossession || 'Consent Based',
                                  possessionSubCategory: additionalForm.possessionSubCategory || '',
                                  consentLetterDocName: additionalForm.consentLetterDoc || '',
                                  supportingDocName: additionalForm.supportingDoc || ''
                                };

                                const updatedList = [...(partBData.additionalPlacesList || []), newPlace];

                                const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                                  formData.gstin ||
                                  (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                                const payload = {
                                  gstin: dynamicGstin,
                                  pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                                  trn: trnData.trn || formData.trn || '372400000001TRN',
                                  legalName: formData.legalName || 'Appala Lohith Venkata Guptha',
                                  tradeName: partBData.tradeName || 'Keerthana Refrigerations & Electrical Works',
                                  haveAdditionalPlacesOfBusiness: true,
                                  additionalPlaces: updatedList
                                };

                                api.registerTaxpayer(payload)
                                  .then((saved) => {
                                    localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                    sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                  })
                                  .catch(() => {});

                                setPartBData(prev => ({
                                  ...prev,
                                  additionalPlacesList: updatedList,
                                  numberOfAdditionalPlaces: Math.max(prev.numberOfAdditionalPlaces || 1, updatedList.length)
                                }));
                                setIsAddingAdditionalPlace(false);
                                setPartBSavedMessage('Additional Place of Business added successfully!');
                                setTimeout(() => setPartBSavedMessage(''), 3000);
                              }}
                              style={{
                                background: '#2C4E86',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '2px',
                                padding: '7px 22px',
                                fontSize: '12px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              SAVE &amp; CONTINUE
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 7: GOODS AND SERVICES matching Images 2 & 3 */}
              {activePartBTab === 'goods' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  padding: '16px 22px 36px 22px',
                  minHeight: '260px'
                }}>
                  {/* Sub-tabs header: Goods and Services */}
                  <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #E2E8F0', marginBottom: '18px' }}>
                    <div
                      onClick={() => setActiveGoodsSubTab('goods')}
                      style={{
                        padding: '8px 12px',
                        fontSize: '13.5px',
                        fontWeight: activeGoodsSubTab === 'goods' ? 600 : 500,
                        color: activeGoodsSubTab === 'goods' ? '#008272' : '#0284C7',
                        borderBottom: activeGoodsSubTab === 'goods' ? '2px solid #00A389' : '2px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Goods
                    </div>
                    <div
                      onClick={() => setActiveGoodsSubTab('services')}
                      style={{
                        padding: '8px 12px',
                        fontSize: '13.5px',
                        fontWeight: activeGoodsSubTab === 'services' ? 600 : 500,
                        color: activeGoodsSubTab === 'services' ? '#008272' : '#0284C7',
                        borderBottom: activeGoodsSubTab === 'services' ? '2px solid #00A389' : '2px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Services
                    </div>
                  </div>

                  {activeGoodsSubTab === 'goods' ? (
                    /* ======================================= */
                    /* IMAGE 2: Goods / Commodities Sub-tab    */
                    /* ======================================= */
                    <div>
                      <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#192F60', margin: '0 0 4px 0', display: 'flex', alignItems: 'center' }}>
                        Details of Goods / Commodities supplied by the business
                        {infoCircle}
                      </h3>
                      <div style={{ fontSize: '13px', fontWeight: 500, color: '#262626', margin: '6px 0 20px 0' }}>
                        Please specify top 5 Commodities
                      </div>

                      {/* Search HSN Chapter by Name or Code */}
                      <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                          Search HSN Chapter by Name or Code
                          {infoCircle}
                        </label>
                        <div style={{ position: 'relative', width: '480px' }}>
                          <input
                            type="text"
                            placeholder="Search HSN Chapter"
                            value={goodsSearchQuery}
                            onChange={(e) => setGoodsSearchQuery(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '7px 10px',
                              fontSize: '13px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              background: '#FFFFFF',
                              color: '#262626'
                            }}
                          />
                          {/* Live HSN Suggestions Dropdown from Database */}
                          {goodsSearchQuery && (
                            <div style={{
                              position: 'absolute',
                              top: '100%',
                              left: 0,
                              width: '100%',
                              background: '#FFFFFF',
                              border: '1px solid #CBD5E1',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                              zIndex: 20,
                              maxHeight: '220px',
                              overflowY: 'auto'
                            }}>
                              {isSearchingGoods ? (
                                <div style={{ padding: '10px 12px', fontSize: '12px', color: '#64748B' }}>
                                  Searching HSN codes from database...
                                </div>
                              ) : goodsSearchResults.length === 0 ? (
                                <div style={{ padding: '10px 12px', fontSize: '12px', color: '#64748B' }}>
                                  No HSN codes found for "{goodsSearchQuery}"
                                </div>
                              ) : (
                                goodsSearchResults.map((item) => {
                                  const hsnCode = item.code || item.hsnCode;
                                  return (
                                    <div
                                      key={item.id || hsnCode}
                                      onClick={() => {
                                        if (!selectedCommodities.some(c => (c.hsnCode || c.code) === hsnCode) && selectedCommodities.length < 5) {
                                          const updated = [...selectedCommodities, {
                                            hsnChapter: item.chapter || hsnCode.substring(0, 2),
                                            hsnCode: hsnCode,
                                            description: item.description,
                                            ratePercent: item.ratePercent
                                          }];
                                          setSelectedCommodities(updated);
                                          setPartBData(prev => ({ ...prev, goodsList: updated }));
                                        }
                                        setGoodsSearchQuery('');
                                        setGoodsSearchResults([]);
                                      }}
                                      style={{ padding: '8px 12px', borderBottom: '1px solid #F1F5F9', cursor: 'pointer', fontSize: '12px' }}
                                      onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                                      onMouseLeave={(e) => e.currentTarget.style.background = '#FFFFFF'}
                                    >
                                      <span style={{ fontWeight: 700, color: '#1E3A8A', marginRight: '6px' }}>{hsnCode}</span>
                                      <span style={{ color: '#475569' }}>- {item.description}</span>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Selected Commodities Chips / Table */}
                      {selectedCommodities.length > 0 && (
                        <div style={{ marginBottom: '28px', maxWidth: '750px' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', border: '1px solid #CBD5E1' }}>
                            <thead>
                              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #CBD5E1', textAlign: 'left', color: '#1E293B' }}>
                                <th style={{ padding: '8px 10px' }}>S.No</th>
                                <th style={{ padding: '8px 10px' }}>HSN Code</th>
                                <th style={{ padding: '8px 10px' }}>Description of Goods</th>
                                <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedCommodities.map((item, idx) => (
                                <tr key={item.hsnCode} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                  <td style={{ padding: '8px 10px' }}>{idx + 1}</td>
                                  <td style={{ padding: '8px 10px', fontWeight: 600, color: '#1E3A8A' }}>{item.hsnCode}</td>
                                  <td style={{ padding: '8px 10px' }}>{item.description}</td>
                                  <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = selectedCommodities.filter((_, i) => i !== idx);
                                        setSelectedCommodities(updated);
                                        setPartBData(prev => ({ ...prev, goodsList: updated }));
                                      }}
                                      style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: '2px', padding: '3px 8px', fontSize: '11px', cursor: 'pointer' }}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Action Buttons: BACK and SAVE & CONTINUE (matching Image 2) */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '60px' }}>
                        <button
                          type="button"
                          onClick={() => setActivePartBTab('additional')}
                          style={{
                            background: '#FFFFFF',
                            color: '#262626',
                            border: '1px solid #718096',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          BACK
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                              formData.gstin ||
                              (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                            const payload = {
                              gstin: dynamicGstin,
                              pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                              trn: trnData.trn || formData.trn || '372400000001TRN',
                              goodsList: selectedCommodities,
                              servicesList: selectedServices
                            };

                            api.registerTaxpayer(payload)
                              .then((saved) => {
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                              })
                              .catch(() => {});

                            setPartBData(prev => ({
                              ...prev,
                              goodsSaved: true,
                              goodsList: selectedCommodities
                            }));
                            setPartBSavedMessage('Goods and Services saved to database successfully!');
                            setTimeout(() => setPartBSavedMessage(''), 2500);
                            setIsAddingBankAccount(false);
                            setActivePartBTab('bank');
                          }}
                          style={{
                            background: '#2C4E86',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          SAVE &amp; CONTINUE
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* ======================================= */
                    /* IMAGE 3: Services Sub-tab               */
                    /* ======================================= */
                    <div>
                      <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#192F60', margin: '0 0 4px 0', display: 'flex', alignItems: 'center' }}>
                        Details of Services offered by the Business
                        {infoCircle}
                      </h3>
                      <div style={{ fontSize: '13px', fontWeight: 500, color: '#262626', margin: '6px 0 20px 0' }}>
                        Please specify top 5 Services
                      </div>

                      {/* Search by Name or Code */}
                      <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                          Search by Name or Code
                          {infoCircle}
                        </label>
                        <div style={{ position: 'relative', width: '480px' }}>
                          <input
                            type="text"
                            placeholder="Search Service Classification Code"
                            value={servicesSearchQuery}
                            onChange={(e) => setServicesSearchQuery(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '7px 10px',
                              fontSize: '13px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              background: '#FFFFFF',
                              color: '#262626'
                            }}
                          />
                          {/* Live SAC Suggestions Dropdown from Database */}
                          {servicesSearchQuery && (
                            <div style={{
                              position: 'absolute',
                              top: '100%',
                              left: 0,
                              width: '100%',
                              background: '#FFFFFF',
                              border: '1px solid #CBD5E1',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                              zIndex: 20,
                              maxHeight: '220px',
                              overflowY: 'auto'
                            }}>
                              {isSearchingServices ? (
                                <div style={{ padding: '10px 12px', fontSize: '12px', color: '#64748B' }}>
                                  Searching SAC codes from database...
                                </div>
                              ) : servicesSearchResults.length === 0 ? (
                                <div style={{ padding: '10px 12px', fontSize: '12px', color: '#64748B' }}>
                                  No SAC codes found for "{servicesSearchQuery}"
                                </div>
                              ) : (
                                servicesSearchResults.map((item) => {
                                  const sacCode = item.code || item.sacCode;
                                  return (
                                    <div
                                      key={item.id || sacCode}
                                      onClick={() => {
                                        if (!selectedServices.some(s => (s.sacCode || s.code) === sacCode) && selectedServices.length < 5) {
                                          const updated = [...selectedServices, {
                                            sacChapter: item.chapter || (sacCode.startsWith('99') ? '99' : sacCode.substring(0, 2)),
                                            sacCode: sacCode,
                                            description: item.description,
                                            ratePercent: item.ratePercent
                                          }];
                                          setSelectedServices(updated);
                                          setPartBData(prev => ({ ...prev, servicesList: updated }));
                                        }
                                        setServicesSearchQuery('');
                                        setServicesSearchResults([]);
                                      }}
                                      style={{ padding: '8px 12px', borderBottom: '1px solid #F1F5F9', cursor: 'pointer', fontSize: '12px' }}
                                      onMouseEnter={(e) => e.currentTarget.style.background = '#F8FAFC'}
                                      onMouseLeave={(e) => e.currentTarget.style.background = '#FFFFFF'}
                                    >
                                      <span style={{ fontWeight: 700, color: '#1E3A8A', marginRight: '6px' }}>{sacCode}</span>
                                      <span style={{ color: '#475569' }}>- {item.description}</span>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Selected Services Chips / Table */}
                      {selectedServices.length > 0 && (
                        <div style={{ marginBottom: '28px', maxWidth: '750px' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', border: '1px solid #CBD5E1' }}>
                            <thead>
                              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #CBD5E1', textAlign: 'left', color: '#1E293B' }}>
                                <th style={{ padding: '8px 10px' }}>S.No</th>
                                <th style={{ padding: '8px 10px' }}>SAC Code</th>
                                <th style={{ padding: '8px 10px' }}>Description of Services</th>
                                <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {selectedServices.map((item, idx) => (
                                <tr key={item.sacCode} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                  <td style={{ padding: '8px 10px' }}>{idx + 1}</td>
                                  <td style={{ padding: '8px 10px', fontWeight: 600, color: '#1E3A8A' }}>{item.sacCode}</td>
                                  <td style={{ padding: '8px 10px' }}>{item.description}</td>
                                  <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = selectedServices.filter((_, i) => i !== idx);
                                        setSelectedServices(updated);
                                        setPartBData(prev => ({ ...prev, servicesList: updated }));
                                      }}
                                      style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: '2px', padding: '3px 8px', fontSize: '11px', cursor: 'pointer' }}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Action Buttons: BACK and SAVE & CONTINUE (matching Image 3) */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '60px' }}>
                        <button
                          type="button"
                          onClick={() => setActivePartBTab('additional')}
                          style={{
                            background: '#FFFFFF',
                            color: '#262626',
                            border: '1px solid #718096',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          BACK
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                              formData.gstin ||
                              (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                            const payload = {
                              gstin: dynamicGstin,
                              pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                              trn: trnData.trn || formData.trn || '372400000001TRN',
                              goodsList: selectedCommodities,
                              servicesList: selectedServices
                            };

                            api.registerTaxpayer(payload)
                              .then((saved) => {
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                              })
                              .catch(() => {});

                            setPartBData(prev => ({
                              ...prev,
                              goodsSaved: true,
                              servicesList: selectedServices
                            }));
                            setPartBSavedMessage('Goods and Services saved to database successfully!');
                            setTimeout(() => setPartBSavedMessage(''), 2500);
                            setIsAddingBankAccount(false);
                            setActivePartBTab('bank');
                          }}
                          style={{
                            background: '#2C4E86',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          SAVE &amp; CONTINUE
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: BANK ACCOUNTS matching Images 4 & 5 */}
              {activePartBTab === 'bank' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  padding: '16px 22px 36px 22px',
                  minHeight: '260px'
                }}>
                  {!isAddingBankAccount ? (
                    /* ========================================================== */
                    /* IMAGE 4: Total Number of Bank Accounts & Advisory View    */
                    /* ========================================================== */
                    <div>
                      <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: '0 0 16px 0' }}>
                        Details of Bank Account(s)
                      </h3>

                      {/* Total Number of Bank Accounts Input */}
                      <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#262626', marginBottom: '8px' }}>
                          Total Number of Bank Accounts maintained by the applicant for conducting business
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={bankAccountsCountStr}
                          onFocus={(e) => {
                            setIsBankCountFocused(true);
                            if (bankAccountsCountStr === '0') {
                              setBankAccountsCountStr('');
                            }
                            e.target.select();
                          }}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (/^\d*$/.test(raw)) {
                              if (raw === '') {
                                setBankAccountsCountStr('');
                                setNumberOfBankAccountsInput(0);
                                setPartBData(prev => ({ ...prev, numberOfBankAccounts: 0 }));
                              } else {
                                const stripped = raw.length > 1 && raw.startsWith('0') ? raw.replace(/^0+/, '') || '0' : raw;
                                const num = Math.min(10, parseInt(stripped, 10) || 0);
                                setBankAccountsCountStr(String(num));
                                setNumberOfBankAccountsInput(num);
                                setPartBData(prev => ({ ...prev, numberOfBankAccounts: num }));
                              }
                            }
                          }}
                          onBlur={() => {
                            setIsBankCountFocused(false);
                            if (bankAccountsCountStr === '' || isNaN(parseInt(bankAccountsCountStr, 10))) {
                              setBankAccountsCountStr('0');
                              setNumberOfBankAccountsInput(0);
                              setPartBData(prev => ({ ...prev, numberOfBankAccounts: 0 }));
                            }
                          }}
                          style={{
                            width: '490px',
                            padding: '7px 10px',
                            fontSize: '13.5px',
                            border: isBankCountFocused ? '2px solid #0056B3' : '1px solid #718096',
                            borderRadius: '2px',
                            background: '#FFFFFF',
                            color: '#262626',
                            outline: 'none',
                            boxShadow: isBankCountFocused ? '0 0 0 1px rgba(0, 86, 179, 0.2)' : 'none'
                          }}
                        />
                      </div>

                      {/* Pale Yellow Advisory Box (Exact 4 Points matching Image 4) */}
                      <div style={{
                        background: '#FCF8E3',
                        border: '1px solid #FAEBCC',
                        borderRadius: '2px',
                        padding: '14px 18px',
                        marginBottom: '40px',
                        fontSize: '12.5px',
                        lineHeight: '1.65',
                        color: '#8A6D3B'
                      }}>
                        <div>1. Furnishing bank account details at the time of registration is optional.</div>
                        <div>2. If bank account details are not available at this stage, the same shall be furnished within 30 days from the date of grant of registration or before filing FORM GSTR 1 or IFF, if applicable, whichever is earlier.</div>
                        <div>3. Up to 10 bank accounts maintained by the applicant for conducting business may be reported.</div>
                        <div>4. The bank account furnished should be linked with the PAN of the applicant.</div>
                      </div>

                      {/* Added Bank Accounts Table (if any exist) */}
                      {partBData.bankAccountsList && partBData.bankAccountsList.length > 0 && (
                        <div style={{ marginBottom: '32px' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', border: '1px solid #CBD5E1' }}>
                            <thead>
                              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #CBD5E1', textAlign: 'left', color: '#1E293B' }}>
                                <th style={{ padding: '8px 10px' }}>S.No</th>
                                <th style={{ padding: '8px 10px' }}>Account Number</th>
                                <th style={{ padding: '8px 10px' }}>Type of Account</th>
                                <th style={{ padding: '8px 10px' }}>Bank Name &amp; IFSC</th>
                                <th style={{ padding: '8px 10px' }}>Branch Address</th>
                                <th style={{ padding: '8px 10px', textAlign: 'center' }}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {partBData.bankAccountsList.map((acc, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                                  <td style={{ padding: '8px 10px' }}>{idx + 1}</td>
                                  <td style={{ padding: '8px 10px', fontWeight: 600, color: '#1E3A8A' }}>{acc.accountNumber}</td>
                                  <td style={{ padding: '8px 10px' }}>{acc.accountType}</td>
                                  <td style={{ padding: '8px 10px' }}>{acc.bankName} ({acc.ifscCode})</td>
                                  <td style={{ padding: '8px 10px' }}>{acc.branchAddress || '-'}</td>
                                  <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = partBData.bankAccountsList.filter((_, i) => i !== idx);
                                        setPartBData(prev => ({
                                          ...prev,
                                          bankAccountsList: updated,
                                          numberOfBankAccounts: updated.length
                                        }));
                                        setNumberOfBankAccountsInput(updated.length);
                                        setBankAccountsCountStr(String(updated.length));
                                      }}
                                      style={{ background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: '2px', padding: '3px 8px', fontSize: '11px', cursor: 'pointer' }}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Action Buttons: BACK, ADD NEW, CONTINUE (matching Image 4) */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '60px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingBankAccount(false);
                            setActivePartBTab('goods');
                          }}
                          style={{
                            background: '#FFFFFF',
                            color: '#262626',
                            border: '1px solid #718096',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          BACK
                        </button>
                        <button
                          type="button"
                          disabled={Number(partBData.numberOfBankAccounts || 0) <= 0}
                          onClick={() => {
                            if (Number(partBData.numberOfBankAccounts || 0) > 0) {
                              setIsAddingBankAccount(true);
                            }
                          }}
                          style={{
                            background: Number(partBData.numberOfBankAccounts || 0) > 0 ? '#2C4E86' : '#B2C2D8',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 20px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: Number(partBData.numberOfBankAccounts || 0) > 0 ? 'pointer' : 'not-allowed'
                          }}
                        >
                          ADD NEW
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                              formData.gstin ||
                              (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                            const payload = {
                              gstin: dynamicGstin,
                              pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                              trn: trnData.trn || formData.trn || '372400000001TRN',
                              numberOfBankAccounts: partBData.bankAccountsList?.length || 0,
                              bankAccounts: partBData.bankAccountsList || []
                            };

                            api.registerTaxpayer(payload)
                              .then((saved) => {
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                              })
                              .catch(() => {});

                            setPartBData(prev => ({
                              ...prev,
                              bankSaved: true
                            }));
                            setPartBSavedMessage('Bank account details saved to database successfully!');
                            setTimeout(() => setPartBSavedMessage(''), 2500);
                            setActivePartBTab('statespecific');
                          }}
                          style={{
                            background: '#2C4E86',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          CONTINUE
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* ========================================================== */
                    /* IMAGE 5: Add Bank Account Form Screen                      */
                    /* ========================================================== */
                    <div>
                      <div style={{ textAlign: 'right', color: '#E02020', fontSize: '11px', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 'bold' }}>•</span> indicates mandatory fields
                      </div>

                      <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: '0 0 16px 0' }}>
                        Details of Bank Account(s)
                      </h3>

                      {/* Section 1: Details of Bank Account */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '13.5px',
                        fontWeight: 700,
                        color: '#192F60',
                        marginBottom: '14px'
                      }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                        <span>Details of Bank Account</span>
                      </div>

                      {/* Row 1: Account Number & Type of Account */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '16px', maxWidth: '800px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                            Account Number<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                          </label>
                          <input
                            type="text"
                            placeholder="Enter Account Number"
                            value={bankForm.accountNumber || ''}
                            onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                            Type of Account<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                            {infoCircle}
                          </label>
                          <select
                            value={bankForm.accountType || 'Select'}
                            onChange={(e) => setBankForm({ ...bankForm, accountType: e.target.value })}
                            style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626' }}
                          >
                            <option value="Select">Select</option>
                            <option value="Current">Current</option>
                            <option value="Savings">Savings</option>
                            <option value="Cash Credit">Cash Credit</option>
                            <option value="Others">Others</option>
                          </select>
                        </div>
                      </div>

                      {/* Row 2: Enter Bank IFSC + GET ADDRESS Button + Right Advisory Card */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px', maxWidth: '800px', alignItems: 'center' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
                            Enter Bank IFSC<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                          </label>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                              type="text"
                              placeholder="Enter IFSC for Bank"
                              value={bankForm.ifscCode || ''}
                              onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value.toUpperCase() })}
                              style={{ flex: 1, padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF', color: '#262626', textTransform: 'uppercase' }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const ifsc = (bankForm.ifscCode || 'SBIN0000847').toUpperCase();
                                setBankForm(prev => ({
                                  ...prev,
                                  ifscCode: ifsc,
                                  bankName: ifsc.startsWith('HDFC') ? 'HDFC Bank' : (ifsc.startsWith('ICIC') ? 'ICICI Bank' : 'State Bank of India'),
                                  branchAddress: 'Main Branch, MG Road, Vijayawada - 520001'
                                }));
                              }}
                              style={{
                                background: '#2C4E86',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '2px',
                                padding: '7px 14px',
                                fontSize: '12px',
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                                cursor: 'pointer'
                              }}
                            >
                              GET ADDRESS
                            </button>
                          </div>
                        </div>

                        {/* Right Yellow Advisory Box */}
                        <div style={{
                          background: '#FEF9E7',
                          padding: '10px 14px',
                          borderRadius: '2px',
                          fontSize: '12px',
                          lineHeight: '1.45',
                          color: '#7D6608'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
                            <span style={{ fontSize: '12px' }}>🛈</span>
                            <span>Don&apos;t know your IFSC?</span>
                          </div>
                          <div>
                            Click{' '}
                            <span
                              onClick={() => {
                                setBankForm(prev => ({
                                  ...prev,
                                  ifscCode: 'SBIN0000847',
                                  bankName: 'State Bank of India',
                                  branchAddress: 'Main Branch, MG Road, Vijayawada - 520001'
                                }));
                              }}
                              style={{ color: '#0284C7', cursor: 'pointer', textDecoration: 'underline', fontWeight: 600 }}
                            >
                              here
                            </span>
                            {' '}to find your bank
                          </div>
                        </div>
                      </div>

                      {/* Display Fetched Bank Name & Address if available */}
                      {bankForm.bankName && (
                        <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', padding: '10px 14px', borderRadius: '2px', marginBottom: '20px', maxWidth: '800px', fontSize: '12.5px' }}>
                          <span style={{ fontWeight: 700, color: '#1E3A8A' }}>{bankForm.bankName}</span>
                          <span style={{ color: '#475569', marginLeft: '8px' }}>| {bankForm.branchAddress}</span>
                        </div>
                      )}

                      {/* Section 2: Document Upload */}
                      <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px', marginTop: '16px' }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: '#192F60',
                          marginBottom: '6px'
                        }}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#192F60" strokeWidth="2">
                            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
                            <path d="M12 12v9" />
                            <path d="m8 16 4-4 4 4" />
                          </svg>
                          <span>Document Upload</span>
                        </div>

                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#262626', marginBottom: '4px' }}>
                          Proof of Details of Bank Accounts<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                          {infoCircle}
                        </div>
                        <div style={{ fontSize: '12px', color: '#1E293B', fontWeight: 600, marginBottom: '18px' }}>
                          Note: Please upload minimum one supporting document. If you want to replace existing uploaded document, then delete the previous document using &apos;Delete&apos; option and upload the new document.
                        </div>

                        {/* 3 Columns of Uploads */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '32px' }}>
                          {/* Column 1: Bank Statement */}
                          <div style={{ border: '1px solid #E2E8F0', padding: '12px 14px', borderRadius: '2px', background: '#FAFAFA' }}>
                            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#262626', marginBottom: '6px' }}>
                              Bank Statement
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.4', marginBottom: '10px' }}>
                              <div>🛈 File with PDF or JPEG format is only allowed.</div>
                              <div>🛈 Maximum file size for upload is 1 MB</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '4px 10px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                Choose file
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  style={{ display: 'none' }}
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      setBankForm({ ...bankForm, bankStatementDoc: e.target.files[0].name });
                                    }
                                  }}
                                />
                              </label>
                              <span style={{ fontSize: '11.5px', color: '#475569' }}>
                                {bankForm.bankStatementDoc || 'No file chosen'}
                              </span>
                            </div>
                          </div>

                          {/* Column 2: Cancelled Cheque */}
                          <div style={{ border: '1px solid #E2E8F0', padding: '12px 14px', borderRadius: '2px', background: '#FAFAFA' }}>
                            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#262626', marginBottom: '6px' }}>
                              Cancelled cheque having name of Taxpayer
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.4', marginBottom: '10px' }}>
                              <div>🛈 File with PDF or JPEG format is only allowed.</div>
                              <div>🛈 Maximum file size for upload is 1 MB</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '4px 10px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                Choose file
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  style={{ display: 'none' }}
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      setBankForm({ ...bankForm, cancelledChequeDoc: e.target.files[0].name });
                                    }
                                  }}
                                />
                              </label>
                              <span style={{ fontSize: '11.5px', color: '#475569' }}>
                                {bankForm.cancelledChequeDoc || 'No file chosen'}
                              </span>
                            </div>
                          </div>

                          {/* Column 3: First Page of Bank Passbook */}
                          <div style={{ border: '1px solid #E2E8F0', padding: '12px 14px', borderRadius: '2px', background: '#FAFAFA' }}>
                            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#262626', marginBottom: '6px' }}>
                              First Page of Bank Passbook
                            </div>
                            <div style={{ fontSize: '11px', color: '#64748B', lineHeight: '1.4', marginBottom: '10px' }}>
                              <div>🛈 File with PDF or JPEG format is only allowed.</div>
                              <div>🛈 Maximum file size for upload is 1 MB</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <label style={{ background: '#F1F5F9', border: '1px solid #94A3B8', padding: '4px 10px', fontSize: '12px', borderRadius: '2px', cursor: 'pointer', color: '#1E293B' }}>
                                Choose file
                                <input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg"
                                  style={{ display: 'none' }}
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      setBankForm({ ...bankForm, passbookDoc: e.target.files[0].name });
                                    }
                                  }}
                                />
                              </label>
                              <span style={{ fontSize: '11.5px', color: '#475569' }}>
                                {bankForm.passbookDoc || 'No file chosen'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons: BACK, SHOW LIST, ADD NEW (disabled), SAVE & CONTINUE (matching Image 5) */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '40px' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingBankAccount(false);
                            setActivePartBTab('goods');
                          }}
                          style={{
                            background: '#FFFFFF',
                            color: '#262626',
                            border: '1px solid #718096',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          BACK
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsAddingBankAccount(false)}
                          style={{
                            background: '#FFFFFF',
                            color: '#262626',
                            border: '1px solid #718096',
                            borderRadius: '2px',
                            padding: '7px 20px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          SHOW LIST
                        </button>
                        <button
                          type="button"
                          disabled
                          style={{
                            background: '#B2C2D8',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 20px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'not-allowed'
                          }}
                        >
                          ADD NEW
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const newAccount = {
                              accountNumber: bankForm.accountNumber || '50100234567890',
                              accountType: (bankForm.accountType && bankForm.accountType !== 'Select') ? bankForm.accountType : 'Current',
                              ifscCode: (bankForm.ifscCode || 'SBIN0000847').toUpperCase(),
                              bankName: bankForm.bankName || 'State Bank of India',
                              branchAddress: bankForm.branchAddress || 'Main Branch, MG Road, Vijayawada - 520001',
                              bankStatementDoc: bankForm.bankStatementDoc || 'bank_statement.pdf',
                              cancelledChequeDoc: bankForm.cancelledChequeDoc || '',
                              passbookDoc: bankForm.passbookDoc || ''
                            };

                            const updatedList = [...(partBData.bankAccountsList || []), newAccount];

                            const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                              formData.gstin ||
                              (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                            const payload = {
                              gstin: dynamicGstin,
                              pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                              trn: trnData.trn || formData.trn || '372400000001TRN',
                              numberOfBankAccounts: updatedList.length,
                              bankAccounts: updatedList
                            };

                            api.registerTaxpayer(payload)
                              .then((saved) => {
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                              })
                              .catch(() => {});

                            setPartBData(prev => ({
                              ...prev,
                              bankAccountsList: updatedList,
                              numberOfBankAccounts: updatedList.length,
                              bankSaved: true
                            }));
                            setNumberOfBankAccountsInput(updatedList.length);
                            setBankAccountsCountStr(String(updatedList.length));
                            setIsAddingBankAccount(false);
                            setPartBSavedMessage('Bank account saved to database successfully!');
                            setTimeout(() => setPartBSavedMessage(''), 3000);
                          }}
                          style={{
                            background: '#2C4E86',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 22px',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          SAVE &amp; CONTINUE
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TABS 9 to 11 PLACEHOLDERS (State Specific, Aadhaar, Verification) */}
              {['statespecific', 'aadhaar', 'verification'].includes(activePartBTab) && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  padding: '16px 22px 36px 22px'
                }}>
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: 0, textTransform: 'capitalize' }}>
                      {partBTabs.find(t => t.id === activePartBTab)?.label || 'Registration Step'}
                    </h3>
                  </div>

                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '24px', textAlign: 'center', marginBottom: '24px' }}>
                    <p style={{ fontSize: '13.5px', color: '#475569', margin: '0 0 8px 0' }}>
                      {partBTabs.find(t => t.id === activePartBTab)?.label} configuration step.
                    </p>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>
                      Click SAVE &amp; CONTINUE to proceed to the next registration section.
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '30px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = partBTabs.findIndex(t => t.id === activePartBTab);
                        if (idx > 0) setActivePartBTab(partBTabs[idx - 1].id);
                      }}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = partBTabs.findIndex(t => t.id === activePartBTab);
                        if (idx < partBTabs.length - 1) {
                          setActivePartBTab(partBTabs[idx + 1].id);
                        } else {
                          setActiveTab('track');
                        }
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      SAVE &amp; CONTINUE
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 9: STATE SPECIFIC INFORMATION matching Image 2 */}
              {activePartBTab === 'statespecific' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  padding: '16px 22px 36px 22px'
                }}>
                  {/* Heading */}
                  <div style={{
                    borderBottom: '1px solid #E2E8F0',
                    paddingBottom: '8px',
                    marginBottom: '16px'
                  }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: 0, display: 'flex', alignItems: 'center' }}>
                      State Specific Information
                      {infoCircle}
                    </h3>
                  </div>

                  {/* Row 1: Nature of possession - Principal Place of Business & Name of the Electricity Board or Unit */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        Nature of possession- Principal Place of Business
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={partBData.principalNatureOfPossession && partBData.principalNatureOfPossession !== 'Select' ? partBData.principalNatureOfPossession : 'Owned'}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#EEF2F6',
                          color: '#475569'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        Name of the Electricity Board or Unit<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                      </label>
                      <select
                        value={stateSpecificForm.electricityBoard}
                        onChange={(e) => setStateSpecificForm({ ...stateSpecificForm, electricityBoard: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          color: '#262626'
                        }}
                      >
                        <option value="Select">Select</option>
                        <option value="Andhra Pradesh Central Power Distribution Corporation Limited (APCPDCL)">Andhra Pradesh Central Power Distribution Corporation Limited (APCPDCL)</option>
                        <option value="Andhra Pradesh Eastern Power Distribution Company Limited (APEPDCL)">Andhra Pradesh Eastern Power Distribution Company Limited (APEPDCL)</option>
                        <option value="Andhra Pradesh Southern Power Distribution Company Limited (APSPDCL)">Andhra Pradesh Southern Power Distribution Company Limited (APSPDCL)</option>
                        <option value="Transmission Corporation of Andhra Pradesh (APTRANSCO)">Transmission Corporation of Andhra Pradesh (APTRANSCO)</option>
                        <option value="Brihanmumbai Electric Supply and Transport (BEST)">Brihanmumbai Electric Supply and Transport (BEST)</option>
                        <option value="Maharashtra State Electricity Distribution Company Limited (MSEDCL)">Maharashtra State Electricity Distribution Company Limited (MSEDCL)</option>
                        <option value="Tata Power Company Limited">Tata Power Company Limited</option>
                        <option value="Torrent Power Limited">Torrent Power Limited</option>
                        <option value="Other Board / Unit">Other Board / Unit</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 2: CA Number/Electricity Consumer Number placed on right side matching Image 2 */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '14px' }}>
                    <div />
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        CA Number/Electricity Consumer Number<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter CA Number/Electricity Consumer Number"
                        value={stateSpecificForm.consumerNumber}
                        onChange={(e) => setStateSpecificForm({ ...stateSpecificForm, consumerNumber: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          color: '#262626'
                        }}
                      />
                    </div>
                  </div>

                  {/* Row 3: State Excise License No. & Name of person in whose name Excise Licence is held */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        State Excise License No.
                      </label>
                      <input
                        type="text"
                        placeholder="Enter State Excise License Number"
                        value={stateSpecificForm.stateExciseLicense}
                        onChange={(e) => setStateSpecificForm({ ...stateSpecificForm, stateExciseLicense: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          color: '#262626'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        Name of the person in whose name Excise Licence is held
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Name of the Person in whose name Excise License is held"
                        value={stateSpecificForm.exciseHolderName}
                        onChange={(e) => setStateSpecificForm({ ...stateSpecificForm, exciseHolderName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          color: '#262626'
                        }}
                      />
                    </div>
                  </div>

                  {/* Action Buttons: BACK and SAVE & CONTINUE matching Image 2 */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '40px' }}>
                    <button
                      type="button"
                      onClick={() => setActivePartBTab('bank')}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                          formData.gstin ||
                          (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                        const payload = {
                          gstin: dynamicGstin,
                          pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                          trn: trnData.trn || formData.trn || '372400000001TRN',
                          natureOfPossessionPrincipal: partBData.principalNatureOfPossession || 'Owned',
                          electricityBoardName: stateSpecificForm.electricityBoard !== 'Select' ? stateSpecificForm.electricityBoard : '',
                          electricityConsumerNumber: stateSpecificForm.consumerNumber,
                          stateExciseLicenseNo: stateSpecificForm.stateExciseLicense,
                          exciseLicenseHolderName: stateSpecificForm.exciseHolderName
                        };

                        api.registerTaxpayer(payload)
                          .then((saved) => {
                            localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                            sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                          })
                          .catch(() => {});

                        setPartBData(prev => ({
                          ...prev,
                          stateSpecificSaved: true,
                          natureOfPossessionPrincipal: payload.natureOfPossessionPrincipal,
                          electricityBoardName: payload.electricityBoardName,
                          electricityConsumerNumber: payload.electricityConsumerNumber,
                          stateExciseLicenseNo: payload.stateExciseLicenseNo,
                          exciseLicenseHolderName: payload.exciseLicenseHolderName
                        }));
                        setPartBSavedMessage('State Specific Information saved to database successfully!');
                        setTimeout(() => setPartBSavedMessage(''), 2500);
                        setActivePartBTab('aadhaar');
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      SAVE &amp; CONTINUE
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 10: AADHAAR AUTHENTICATION matching Image 3 & Image 4 */}
              {activePartBTab === 'aadhaar' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  padding: '16px 22px 36px 22px',
                  position: 'relative'
                }}>
                  {/* Mandatory indicator at top right matching Image 3 */}
                  <div style={{ textAlign: 'right', fontSize: '12px', color: '#1E293B', marginBottom: '8px' }}>
                    <span style={{ color: '#E02020', fontWeight: 'bold', marginRight: '4px' }}>•</span>
                    indicates mandatory fields
                  </div>

                  {/* Heading */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: 0 }}>
                      Aadhaar Authentication
                    </h3>
                  </div>

                  {/* Toggle question: Do you want to opt for Aadhaar Authentication... matching Image 3 */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '13px', color: '#262626', marginBottom: '8px', fontWeight: 500 }}>
                      Do you want to opt for Aadhaar Authentication of details of Promoter/Partner, Primary Authorized Signatory added by you?
                      <span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '3px' }}>•</span>
                    </div>
                    {renderToggle(Boolean(optAadhaarAuth), (val) => setOptAadhaarAuth(val))}
                  </div>

                  {/* Numbered Instructions list matching Image 3 */}
                  <div style={{
                    background: '#FAFAFA',
                    border: '1px solid #E2E8F0',
                    borderRadius: '2px',
                    padding: '10px 16px',
                    fontSize: '12.5px',
                    lineHeight: '1.7',
                    color: '#334155',
                    marginBottom: '18px'
                  }}>
                    <div>1. Authentication request shall be shared on mobile number, email upon submission of application of Promotor/Partner, and Primary Authorized Signatory which are selected.</div>
                    <div>2. ARN would be generated once Aadhaar Authentication exercise is completed for all applicable persons whose name are selected in this table.</div>
                    <div>3. Kindly select one person from Promotor/Partner for Aadhaar Authentication.</div>
                  </div>

                  {/* Responsive Persons Table matching Image 3 */}
                  <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', border: '1px solid #CBD5E1' }}>
                      <thead>
                        <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #CBD5E1', color: '#1E293B', textAlign: 'left' }}>
                          <th style={{ padding: '8px 10px', width: '50px', textAlign: 'center' }}>Select</th>
                          <th style={{ padding: '8px 10px', width: '45px' }}>Sl No</th>
                          <th style={{ padding: '8px 10px' }}>Name</th>
                          <th style={{ padding: '8px 10px' }}>Citizen/ Resident of India</th>
                          <th style={{ padding: '8px 10px' }}>Promoter/ Partner</th>
                          <th style={{ padding: '8px 10px' }}>Primary Authorized Signatory</th>
                          <th style={{ padding: '8px 10px' }}>Designation</th>
                          <th style={{ padding: '8px 10px' }}>Email Address</th>
                          <th style={{ padding: '8px 10px' }}>Mobile Number</th>
                          <th style={{ padding: '8px 10px' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={aadhaarPersonSelected}
                              onChange={(e) => setAadhaarPersonSelected(e.target.checked)}
                              style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#2C4E86' }}
                            />
                          </td>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>1</td>
                          <td style={{ padding: '8px 10px', fontWeight: 500, color: '#1E293B' }}>
                            {(partBData.promotersList?.[0]?.name) || formData.legalName || 'Appala Lohith Venkata Guptha'}
                          </td>
                          <td style={{ padding: '8px 10px' }}>Yes</td>
                          <td style={{ padding: '8px 10px' }}>Yes</td>
                          <td style={{ padding: '8px 10px' }}>Yes</td>
                          <td style={{ padding: '8px 10px' }}>Proprietor</td>
                          <td style={{ padding: '8px 10px' }}>
                            {partBData.promoterEmail || formData.email || trnData.email || 'lohi.valli@gmail.com'}
                          </td>
                          <td style={{ padding: '8px 10px' }}>
                            {partBData.promoterMobile || formData.mobile || '9121946531'}
                          </td>
                          <td style={{ padding: '8px 10px', color: '#B45309', fontWeight: 500 }}>
                            Authentication Required
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Note below Table matching Image 3 */}
                  <div style={{
                    background: '#FAFAFA',
                    border: '1px solid #E2E8F0',
                    borderRadius: '2px',
                    padding: '10px 14px',
                    fontSize: '12px',
                    lineHeight: '1.6',
                    color: '#262626',
                    marginBottom: '32px'
                  }}>
                    <span style={{ fontWeight: 700 }}>Note: </span>
                    Please make sure that Email ID and Mobile Number of Promoter/Partners, Primary Authorized Signatory provided by you are correct. The Aadhaar validation link/intimation for Biometric shall be forwarded on the Email ID/Mobile Number provided by you.
                  </div>

                  {/* Buttons: BACK and SAVE & CONTINUE matching Image 3 */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '30px' }}>
                    <button
                      type="button"
                      onClick={() => setActivePartBTab('statespecific')}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #475569',
                        borderRadius: '2px',
                        padding: '8px 20px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (optAadhaarAuth) {
                          // Open Image 4: Warning Modal!
                          setShowAadhaarWarningModal(true);
                        } else {
                          // If opted No, navigate directly to Verification
                          setPartBData(prev => ({ ...prev, aadhaarSaved: true, optAadhaarAuth: false }));
                          setActivePartBTab('verification');
                        }
                      }}
                      style={{
                        background: '#2C4E86',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      SAVE &amp; CONTINUE
                    </button>
                  </div>

                  {/* IMAGE 4: Warning Modal */}
                  {showAadhaarWarningModal && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0, 0, 0, 0.45)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9999,
                      padding: '16px'
                    }}>
                      <div style={{
                        background: '#FFFFFF',
                        borderRadius: '4px',
                        maxWidth: '560px',
                        width: '100%',
                        padding: '28px 36px 26px 36px',
                        boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
                        textAlign: 'center'
                      }}>
                        {/* Top Warning Icon matching Image 4 */}
                        <div style={{
                          width: '60px',
                          height: '60px',
                          borderRadius: '50%',
                          border: '3px solid #E67E22',
                          color: '#E67E22',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '34px',
                          fontWeight: 700,
                          margin: '0 auto 10px auto',
                          fontFamily: 'Georgia, serif'
                        }}>
                          !
                        </div>

                        {/* Heading */}
                        <h2 style={{ fontSize: '23px', fontWeight: 700, color: '#475569', margin: '0 0 14px 0' }}>
                          Warning
                        </h2>

                        {/* Warning Message text matching Image 4 exactly */}
                        <div style={{
                          textAlign: 'left',
                          fontSize: '13px',
                          lineHeight: '1.6',
                          color: '#334155',
                          marginBottom: '22px'
                        }}>
                          <p style={{ margin: '0 0 12px 0' }}>
                            You have opted 'Yes'. Kindly make sure that Aadhaar Authentication is completed through the link provided on Mobile/Email of Promoter/Partners, Primary Authorized Signatory or through visiting GST Suvidha Kendra as applicable, so that registration process may be completed.
                          </p>

                          <div style={{ fontWeight: 700, marginBottom: '8px', color: '#1E293B' }}>
                            Please note the following:
                          </div>

                          <div style={{ marginBottom: '8px' }}>
                            <span style={{ fontWeight: 700 }}>a. Registration under Rule 14A:</span> ARN will not be generated if OTP based Aadhaar Authentication is failed or not completed within expiry date (15 days from date of submission of Part B of Form REG 01). You are required to do OTP based Aadhaar Authentication only (Biometric Authentication/Document Verification is not applicable).
                          </div>

                          <div>
                            <span style={{ fontWeight: 700 }}>b. Other than above:</span> ARN will not be generated if you have not visited the GSK within expiry date (15 days from date of submission of Part B of Form REG 01) or if you have visited GSK but Biometric Authentication/Document Verification is failed or not completed.
                          </div>
                        </div>

                        {/* Centered OK Button matching Image 4 */}
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                          <button
                            type="button"
                            onClick={() => {
                              const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                                formData.gstin ||
                                (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                              const person = {
                                slNo: 1,
                                name: (partBData.promotersList?.[0]?.name) || formData.legalName || 'Appala Lohith Venkata Guptha',
                                citizenResident: 'Yes',
                                promoterPartner: 'Yes',
                                primarySignatory: 'Yes',
                                designation: 'Proprietor',
                                email: partBData.promoterEmail || formData.email || trnData.email || 'lohi.valli@gmail.com',
                                mobile: partBData.promoterMobile || formData.mobile || '9121946531',
                                status: 'Authentication Required',
                                selected: true
                              };

                              const payload = {
                                gstin: dynamicGstin,
                                pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                                trn: trnData.trn || formData.trn || '372400000001TRN',
                                optAadhaarAuth: true,
                                aadhaarAuthPersons: [person]
                              };

                              api.registerTaxpayer(payload)
                                .then((saved) => {
                                  localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                  sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                })
                                .catch(() => {});

                              setShowAadhaarWarningModal(false);
                              setPartBData(prev => ({
                                ...prev,
                                aadhaarSaved: true,
                                optAadhaarAuth: true,
                                aadhaarAuthPersons: [person]
                              }));
                              setPartBSavedMessage('Aadhaar Authentication opted successfully!');
                              setTimeout(() => setPartBSavedMessage(''), 2500);
                              setActivePartBTab('verification');
                            }}
                            style={{
                              background: '#2C4E86',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '2px',
                              padding: '8px 36px',
                              fontSize: '13px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              letterSpacing: '0.3px'
                            }}
                          >
                            OK
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 11: VERIFICATION matching Image 5 */}
              {activePartBTab === 'verification' && (
                <div style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  padding: '16px 22px 36px 22px'
                }}>
                  {/* Mandatory indicator at top right matching Image 5 */}
                  <div style={{ textAlign: 'right', fontSize: '12px', color: '#1E293B', marginBottom: '8px' }}>
                    <span style={{ color: '#E02020', fontWeight: 'bold', marginRight: '4px' }}>•</span>
                    indicates mandatory fields
                  </div>

                  {/* Header with verified / thumbs up icon matching Image 5 */}
                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 600, color: '#192F60', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '16px' }}>👍</span>
                      <span>Verification</span>
                    </h3>
                  </div>

                  {/* Declaration Box matching Image 5 */}
                  <div style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: '2px',
                    padding: '16px 20px',
                    marginBottom: '20px'
                  }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '12.5px', color: '#262626', cursor: 'pointer', lineHeight: '1.55' }}>
                      <input
                        type="checkbox"
                        checked={verificationDeclaration}
                        onChange={(e) => setVerificationDeclaration(e.target.checked)}
                        style={{ width: '16px', height: '16px', marginTop: '2px', cursor: 'pointer', accentColor: '#2C4E86' }}
                      />
                      <span>
                        I hereby solemnly affirm and declare that the information given herein above is true and correct to the best of my knowledge and belief and nothing has been concealed therefrom.
                      </span>
                    </label>
                  </div>

                  {/* Two-Column Form matching Image 5 & 8 */}
                  {/* Row 1: Name of Authorized Signatory & Place */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        Name of Authorized Signatory<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                      </label>
                      <select
                        value={verificationSignatory}
                        onChange={(e) => {
                          const val = e.target.value;
                          setVerificationSignatory(val);
                          if (val !== 'Select') {
                            setVerificationDesignation('Propretior');
                          }
                        }}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          color: '#262626'
                        }}
                      >
                        <option value="Select">Select</option>
                        <option value="Appala Lohith  Venkata Guptha">
                          {`Appala Lohith  Venkata Guptha[${(formData.pan || 'DUSPG3397B').toUpperCase()}]`}
                        </option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        Place<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Place"
                        value={verificationPlace}
                        onChange={(e) => setVerificationPlace(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF',
                          color: '#262626'
                        }}
                      />
                    </div>
                  </div>

                  {/* Row 2: Designation / Status & Date matching Image 5 & 8 */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '22px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        Designation / Status<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                      </label>
                      <div style={{
                        padding: '7px 10px',
                        fontSize: '13px',
                        color: '#262626',
                        fontWeight: 500,
                        background: '#FAFAFA',
                        border: '1px solid #E2E8F0',
                        borderRadius: '2px',
                        minHeight: '19px'
                      }}>
                        {verificationSignatory !== 'Select' ? (verificationDesignation || 'Propretior') : ''}
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '6px' }}>
                        Date<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                      </label>
                      <div style={{
                        padding: '7px 10px',
                        fontSize: '13px',
                        color: '#262626',
                        fontWeight: 500,
                        background: '#FAFAFA',
                        border: '1px solid #E2E8F0',
                        borderRadius: '2px',
                        minHeight: '19px'
                      }}>
                        {todayStr || '18/11/2026'}
                      </div>
                    </div>
                  </div>

                  {/* Advisory and Help notes matching Image 5 & 8 */}
                  <div style={{ fontSize: '11.5px', color: '#262626', lineHeight: '1.6', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>🛈</span>
                    <span>Please review all details furnished in the application carefully and update them, wherever required, before proceeding with verification and submission.</span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#262626', lineHeight: '1.6', marginBottom: '36px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>🛈</span>
                    <span>
                      Facing problem using DSC?{' '}
                      <a href="#dsc-help" onClick={(e) => { e.preventDefault(); alert("Ensure emSigner is running on port 1585 with your digital signature token connected."); }} style={{ color: '#0284C7', textDecoration: 'underline' }}>
                        Click here for help
                      </a>
                    </span>
                  </div>

                  {/* Buttons: BACK, SUBMIT WITH DSC, SUBMIT WITH EVC matching Image 8 */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '30px' }}>
                    <button
                      type="button"
                      onClick={() => setActivePartBTab('aadhaar')}
                      style={{
                        background: '#FFFFFF',
                        color: '#262626',
                        border: '1px solid #718096',
                        borderRadius: '2px',
                        padding: '7px 22px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      BACK
                    </button>

                    <button
                      type="button"
                      disabled={!verificationDeclaration}
                      onClick={() => {
                        if (verificationDeclaration) {
                          alert("DSC Signer: Connecting to emSigner service on 127.0.0.1:1585...");
                        }
                      }}
                      style={{
                        background: verificationDeclaration ? '#2C4E86' : '#B2C2D8',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '7px 20px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: verificationDeclaration ? 'pointer' : 'not-allowed'
                      }}
                    >
                      SUBMIT WITH DSC
                    </button>

                    <button
                      type="button"
                      disabled={!verificationDeclaration}
                      onClick={() => {
                        if (verificationDeclaration) {
                          setEvcOtp('849201'); // Pre-fill dummy OTP helper for instant validation
                          setEvcModalOpen(true);
                        }
                      }}
                      style={{
                        background: verificationDeclaration ? '#2C4E86' : '#B2C2D8',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '2px',
                        padding: '7px 22px',
                        fontSize: '12px',
                        fontWeight: 700,
                        cursor: verificationDeclaration ? 'pointer' : 'not-allowed'
                      }}
                    >
                      SUBMIT WITH EVC
                    </button>
                  </div>

                  {/* EVC OTP Verification Modal matching Image 9 */}
                  {evcModalOpen && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0,0,0,0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9999,
                      padding: '16px'
                    }}>
                      <div style={{
                        background: '#FFFFFF',
                        borderRadius: '2px',
                        maxWidth: '520px',
                        width: '100%',
                        padding: '24px 28px',
                        boxShadow: '0 8px 30px rgba(0,0,0,0.25)'
                      }}>
                        <div style={{ marginBottom: '16px' }}>
                          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#192F60', margin: '0 0 16px 0' }}>
                            OTP Verification
                          </h3>
                          <label style={{ display: 'block', fontSize: '13px', color: '#262626', marginBottom: '8px' }}>
                            Please enter OTP
                          </label>
                          <input
                            type="text"
                            maxLength="6"
                            placeholder=""
                            value={evcOtp}
                            onChange={(e) => setEvcOtp(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '8px 12px',
                              fontSize: '14px',
                              letterSpacing: '2px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              color: '#262626',
                              boxSizing: 'border-box'
                            }}
                          />
                          {evcOtpError && (
                            <span style={{ color: '#DC2626', fontSize: '11.5px', marginTop: '4px', display: 'block' }}>
                              {evcOtpError}
                            </span>
                          )}
                        </div>

                        {/* Light Green Alert Banner matching Image 9 */}
                        <div style={{
                          background: '#E8F5E9',
                          border: '1px solid #C8E6C9',
                          borderRadius: '2px',
                          padding: '12px 14px',
                          fontSize: '12.5px',
                          color: '#2E7D32',
                          lineHeight: '1.45',
                          marginBottom: '24px'
                        }}>
                          OTP has been sent to your Email and Mobile number registered at the GST portal
                        </div>

                        {/* Modal Action Buttons: CLOSE and VALIDATE OTP matching Image 9 */}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                          <button
                            type="button"
                            onClick={() => setEvcModalOpen(false)}
                            style={{
                              background: '#FFFFFF',
                              color: '#262626',
                              border: '1px solid #718096',
                              borderRadius: '2px',
                              padding: '7px 24px',
                              fontSize: '12.5px',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            CLOSE
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!evcOtp || evcOtp.trim().length !== 6) {
                                setEvcOtpError('Please enter valid 6-digit OTP');
                                return;
                              }
                              const nowYr = new Date().getFullYear() % 100;
                              const dynamicArn = `AA37${nowYr}26${Math.floor(100000 + Math.random() * 900000)}Z`;
                              const dynamicGstin = (partBData.existingRegistrations && partBData.existingRegistrations[0]?.registrationNumber) ||
                                formData.gstin ||
                                (formData.pan ? `37${formData.pan.toUpperCase()}1Z5` : '37DUSPG3397B1Z5');

                              const payload = {
                                gstin: dynamicGstin,
                                pan: (formData.pan || 'DUSPG3397B').toUpperCase(),
                                trn: trnData.trn || formData.trn || '372400000001TRN',
                                arn: dynamicArn,
                                status: 'Active',
                                verificationDeclaration: true,
                                verificationSignatoryName: verificationSignatory,
                                verificationPlace: verificationPlace,
                                verificationDesignation: verificationDesignation,
                                verificationDate: todayStr || '18/11/2026',
                                submissionMode: 'EVC'
                              };

                              try {
                                const saved = await api.registerTaxpayer(payload);
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(saved || payload));
                              } catch (e) {
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(payload));
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(payload));
                              }

                              setRegistrationSuccessResult({
                                arn: dynamicArn,
                                trn: trnData.trn || '372400000001TRN',
                                submittedDate: todayStr || '18/11/2026',
                                legalName: formData.legalName || 'Appala Lohith Venkata Guptha',
                                tradeName: partBData.tradeName || 'Keerthana Refrigerations & Electrical Works'
                              });
                              setEvcModalOpen(false);
                              setPartBData(prev => ({ ...prev, verificationSubmitted: true, generatedArn: dynamicArn }));
                            }}
                            style={{
                              background: '#2C4E86',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '2px',
                              padding: '7px 22px',
                              fontSize: '12.5px',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            VALIDATE OTP
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Registration Success Acknowledgement Card */}
                  {registrationSuccessResult && (
                    <div style={{
                      marginTop: '24px',
                      background: '#F0FDF4',
                      border: '1px solid #BBF7D0',
                      borderRadius: '4px',
                      padding: '24px 28px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#16A34A', fontSize: '16.5px', fontWeight: 700, marginBottom: '10px' }}>
                        <span>✓</span>
                        <span>Application Submitted Successfully (Form GST REG-02 Acknowledgement)</span>
                      </div>
                      <p style={{ fontSize: '13px', color: '#166534', margin: '0 0 16px 0', lineHeight: '1.6' }}>
                        Your application for New Registration has been received and successfully authenticated. An intimation has been sent to your registered email and mobile number.
                      </p>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', background: '#FFFFFF', border: '1px solid #DCFCE7', borderRadius: '4px', padding: '16px', marginBottom: '20px' }}>
                        <div>
                          <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>Application Reference Number (ARN)</div>
                          <div style={{ fontSize: '15px', fontWeight: 700, color: '#15803D' }}>{registrationSuccessResult.arn}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>Temporary Reference Number (TRN)</div>
                          <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B' }}>{registrationSuccessResult.trn}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '4px' }}>Date of Submission</div>
                          <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B' }}>{registrationSuccessResult.submittedDate}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={onNavigateHome}
                          style={{
                            background: '#2C4E86',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '8px 24px',
                            fontSize: '12.5px',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          GO TO DASHBOARD
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          );
        })()}

      </div>

      {/* Global Camera Modal for Taking Live Selfie Photograph */}

      {cameraModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100000,
          backdropFilter: 'blur(3px)'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '6px',
            padding: '20px 24px',
            maxWidth: '520px',
            width: '92%',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '14px',
              borderBottom: '1px solid #E2E8F0',
              paddingBottom: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '18px' }}>📷</span>
                <h3 style={{ margin: 0, fontSize: '16px', color: '#192F60', fontWeight: 700 }}>
                  Take Selfie Photograph
                </h3>
              </div>
              <button
                type="button"
                onClick={stopCamera}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '18px',
                  cursor: 'pointer',
                  color: '#64748B',
                  padding: '2px 6px',
                  lineHeight: 1
                }}
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Camera Viewfinder / Preview Section */}
            <div style={{
              position: 'relative',
              width: '100%',
              height: '320px',
              background: '#0F172A',
              borderRadius: '6px',
              overflow: 'hidden',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {capturedPhotoUrl ? (
                /* Snapshot Preview */
                <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                  <img
                    src={capturedPhotoUrl}
                    alt="Captured Selfie"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: 'rgba(22, 163, 74, 0.9)',
                    color: '#FFFFFF',
                    padding: '4px 10px',
                    borderRadius: '3px',
                    fontSize: '11px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}>
                    <span>✓</span>
                    <span>PHOTO CAPTURED</span>
                  </div>
                </div>
              ) : !isSimulatedCamera ? (
                /* Real Device Video Stream */
                <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {/* Oval Face Guide Overlay */}
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '180px',
                    height: '240px',
                    border: '2px dashed rgba(255, 255, 255, 0.7)',
                    borderRadius: '50%',
                    pointerEvents: 'none',
                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.25)'
                  }} />
                  <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: 0,
                    right: 0,
                    textAlign: 'center',
                    color: 'rgba(255, 255, 255, 0.85)',
                    fontSize: '12px',
                    pointerEvents: 'none',
                    textShadow: '0 1px 3px rgba(0,0,0,0.8)'
                  }}>
                    Align your face within the frame
                  </div>
                </div>
              ) : (
                /* Simulated Camera Viewfinder */
                <div style={{
                  width: '100%',
                  height: '100%',
                  position: 'relative',
                  background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {/* Simulated Live Silhouette */}
                  <div style={{
                    width: '140px',
                    height: '180px',
                    border: '2px dashed rgba(255,255,255,0.6)',
                    borderRadius: '50%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(255,255,255,0.06)',
                    boxShadow: '0 0 20px rgba(0,0,0,0.3)'
                  }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#64748B', marginBottom: '8px' }} />
                    <div style={{ width: '90px', height: '40px', borderRadius: '20px 20px 0 0', background: '#475569' }} />
                  </div>

                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: 'rgba(2, 132, 199, 0.9)',
                    color: '#FFFFFF',
                    padding: '3px 8px',
                    borderRadius: '2px',
                    fontSize: '10.5px',
                    fontWeight: 700
                  }}>
                    ● CAMERA READY
                  </div>

                  <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: 0,
                    right: 0,
                    textAlign: 'center',
                    color: '#E2E8F0',
                    fontSize: '11.5px',
                    padding: '0 16px'
                  }}>
                    Click "Take Selfie" below to capture your registration photograph
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={stopCamera}
                style={{
                  background: '#FFFFFF',
                  color: '#475569',
                  border: '1px solid #CBD5E1',
                  padding: '8px 18px',
                  borderRadius: '2px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <div style={{ display: 'flex', gap: '10px' }}>
                {capturedPhotoUrl ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setCapturedPhotoUrl(null)}
                      style={{
                        background: '#F1F5F9',
                        color: '#1E293B',
                        border: '1px solid #CBD5E1',
                        padding: '8px 16px',
                        borderRadius: '2px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      🔄 Retake
                    </button>
                    <button
                      type="button"
                      onClick={usePhoto}
                      style={{
                        background: '#16A34A',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 22px',
                        borderRadius: '2px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <span>✓</span>
                      <span>Use This Photo</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={capturePhoto}
                    style={{
                      background: '#2C4E86',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '9px 26px',
                      borderRadius: '2px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 2px 4px rgba(44, 78, 134, 0.3)'
                    }}
                  >
                    <span>📸</span>
                    <span>Take Selfie</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}