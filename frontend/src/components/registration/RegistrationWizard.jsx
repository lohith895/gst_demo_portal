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
  const [sigErrors, setSigErrors] = useState({});
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  const startCamera = async () => {
    setCameraError('');
    setCameraModalOpen(true);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
        });
        cameraStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } else {
        setCameraError('Camera access is not supported by your browser.');
      }
    } catch (err) {
      console.warn('Camera access error:', err);
      setCameraError('Could not access device camera. Please grant camera permission or upload a photo directly.');
    }
  };

  const capturePhoto = () => {
    try {
      if (videoRef.current) {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth || 320;
        canvas.height = videoRef.current.videoHeight || 240;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setPartBData(prev => ({
          ...prev,
          signatoryPhotoName: 'photo_signatory_' + Date.now().toString().slice(-4) + '.jpeg',
          signatoryPhotoPreview: dataUrl
        }));
      }
    } catch (e) {
      setPartBData(prev => ({
        ...prev,
        signatoryPhotoName: 'selfie_photo.jpeg'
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
  });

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
                    GST PCT-01
                  </td>
                  <td style={{ border: '1px solid #E2E8F0', padding: '16px 14px', fontSize: '14px', color: '#262626', textAlign: 'left', verticalAlign: 'top', lineHeight: 1.45 }}>
                    Application for Enrolment as Goods and Services Tax Practitioner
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
                        title="Application is saved in draft status"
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
                      onClick={() => {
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
                background: checked ? '#2C4E86' : '#737373',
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
                  <circle cx="10" cy="7" r="4" />
                  <path d="M4 20v-2a4 4 0 0 1 4-4h4" />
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
                    {activePartBTab === 'signatory' || partBData.promotersSaved ? '65%' : (activePartBTab === 'promoters' || partBData.businessSaved ? '13%' : '0%')}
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
                {partBTabs.map((tab, idx) => (
                  <div
                    key={tab.id}
                    onClick={() => setActivePartBTab(tab.id)}
                    style={{
                      background: activePartBTab === tab.id
                        ? '#FFFFFF'
                        : ((tab.id === 'business' && (activePartBTab !== 'business' || partBData.businessSaved)) ||
                           (tab.id === 'promoters' && (activePartBTab === 'signatory' || partBData.promotersSaved)) ||
                           (tab.id === 'signatory' && partBData.signatorySaved))
                          ? '#2C4E86'
                          : '#EEF3F8',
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
                    {activePartBTab !== tab.id && (
                      (tab.id === 'business' && (activePartBTab !== 'business' || partBData.businessSaved)) ||
                      (tab.id === 'promoters' && (activePartBTab === 'signatory' || partBData.promotersSaved)) ||
                      (tab.id === 'signatory' && partBData.signatorySaved)
                    ) && (
                      <span style={{ position: 'absolute', top: '4px', right: '6px', color: '#FFFFFF', fontSize: '12px', fontWeight: 700, lineHeight: 1 }}>
                        ✓
                      </span>
                    )}
                    <div style={{
                      marginBottom: '6px',
                      filter: (activePartBTab !== tab.id && (
                        (tab.id === 'business' && (activePartBTab !== 'business' || partBData.businessSaved)) ||
                        (tab.id === 'promoters' && (activePartBTab === 'signatory' || partBData.promotersSaved)) ||
                        (tab.id === 'signatory' && partBData.signatorySaved)
                      ))
                        ? 'brightness(0) invert(1)'
                        : 'none'
                    }}>
                      {tab.icon}
                    </div>
                    <span style={{
                      fontSize: '11px',
                      lineHeight: 1.25,
                      color: (activePartBTab !== tab.id && (
                        (tab.id === 'business' && (activePartBTab !== 'business' || partBData.businessSaved)) ||
                        (tab.id === 'promoters' && (activePartBTab === 'signatory' || partBData.promotersSaved)) ||
                        (tab.id === 'signatory' && partBData.signatorySaved)
                      ))
                        ? '#FFFFFF'
                        : '#262626',
                      fontWeight: activePartBTab === tab.id ? 600 : 400
                    }}>
                      {tab.label}
                    </span>
                  </div>
                ))}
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
                      <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                        <span style={{ background: '#EEEEEE', padding: '8px 10px', fontSize: '12.5px', color: '#262626', borderRight: '1px solid #CBD5E1' }}>
                          From
                        </span>
                        <input
                          id="partb-commencement-date"
                          type="text"
                          placeholder="DD/MM/YYYY"
                          value={partBData.dateOfCommencement}
                          onChange={(e) => setPartBData({ ...partBData, dateOfCommencement: e.target.value })}
                          style={{
                            flex: 1,
                            padding: '8px 10px',
                            fontSize: '13px',
                            border: 'none',
                            outline: 'none'
                          }}
                        />
                        <span style={{ background: '#EEEEEE', padding: '8px 10px', fontSize: '12.5px', color: '#52525B', borderLeft: '1px solid #CBD5E1', display: 'flex', alignItems: 'center' }}>
                          📅
                        </span>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="partb-liability-date" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
                        Date on which liability to register arises<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>{infoCircle}
                      </label>
                      <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                        <input
                          id="partb-liability-date"
                          type="text"
                          placeholder="DD/MM/YYYY"
                          value={partBData.dateLiabilityArises}
                          onChange={(e) => setPartBData({ ...partBData, dateLiabilityArises: e.target.value })}
                          style={{
                            flex: 1,
                            padding: '8px 10px',
                            fontSize: '13px',
                            border: 'none',
                            outline: 'none'
                          }}
                        />
                        <span style={{ background: '#EEEEEE', padding: '8px 10px', fontSize: '12.5px', color: '#52525B', borderLeft: '1px solid #CBD5E1', display: 'flex', alignItems: 'center' }}>
                          📅
                        </span>
                      </div>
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
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}>
                          <input
                            id="partb-exist-date"
                            type="text"
                            placeholder="DD/MM/YYYY"
                            value={partBData.existingRegDate}
                            onChange={(e) => setPartBData({ ...partBData, existingRegDate: e.target.value })}
                            style={{
                              flex: 1,
                              padding: '8px 10px',
                              fontSize: '13.5px',
                              border: 'none',
                              background: 'transparent',
                              color: '#262626',
                              outline: 'none'
                            }}
                          />
                          <span style={{ background: '#EEEEEE', padding: '8px 10px', fontSize: '12.5px', color: '#52525B', borderLeft: '1px solid #CBD5E1', display: 'flex', alignItems: 'center' }}>
                            📅
                          </span>
                        </div>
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
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}>
                          <input
                            id="prom-dob"
                            type="text"
                            placeholder="DD/MM/YYYY"
                            value={partBData.promoterDob || ''}
                            onChange={(e) => setPartBData({ ...partBData, promoterDob: e.target.value })}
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
                          <span style={{ background: '#EEEEEE', padding: '8px 10px', fontSize: '12.5px', color: '#52525B', borderLeft: '1px solid #CBD5E1', display: 'flex', alignItems: 'center' }}>
                            📅
                          </span>
                        </div>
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

                  {/* Mappls / MapmyIndia Interactive Map Container matching Screenshot */}
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    height: '255px',
                    border: '1px solid #CBD5E1',
                    marginBottom: '12px',
                    overflow: 'hidden',
                    background: '#A5D8F3'
                  }}>
                    <iframe
                      title="Residential Address Map"
                      src="https://www.openstreetmap.org/export/embed.html?bbox=50.0%2C6.0%2C105.0%2C38.0&layer=mapnik"
                      style={{ width: '100%', height: '100%', border: 'none', pointerEvents: 'none', filter: 'saturate(1.05)' }}
                    />

                    {/* Top-Left Map Search Bar */}
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px 8px',
                      width: '260px',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                      zIndex: 5
                    }}>
                      <span style={{ fontSize: '13px', color: '#475569', marginRight: '6px' }}>🔍</span>
                      <input
                        type="text"
                        placeholder="Enter Address or Latitude, Longitude"
                        value={partBData.mapSearchQuery || ''}
                        onChange={(e) => setPartBData({ ...partBData, mapSearchQuery: e.target.value })}
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          fontSize: '11.5px',
                          color: '#262626'
                        }}
                      />
                      <span
                        onClick={() => setPartBData({ ...partBData, mapSearchQuery: '' })}
                        style={{ fontSize: '12px', color: '#94A3B8', cursor: 'pointer', marginLeft: '4px' }}
                      >
                        ×
                      </span>
                    </div>

                    {/* Top-Right Fullscreen Icon */}
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      width: '22px',
                      height: '22px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      color: '#334155',
                      cursor: 'pointer',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                      zIndex: 5
                    }}>
                      ⛶
                    </div>

                    {/* Center Pin & "drag the marker to your location" Popup */}
                    <div style={{
                      position: 'absolute',
                      top: '44%',
                      left: '51%',
                      transform: 'translate(-50%, -100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      zIndex: 5
                    }}>
                      {mapMarkerPopupVisible && (
                        <div style={{
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: '3px',
                          padding: '6px 14px',
                          fontSize: '11px',
                          color: '#262626',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                          whiteSpace: 'nowrap',
                          position: 'relative',
                          marginBottom: '6px'
                        }}>
                          <span>drag the marker to your location</span>
                          <span
                            onClick={() => setMapMarkerPopupVisible(false)}
                            style={{ position: 'absolute', top: '2px', right: '5px', fontSize: '10px', color: '#64748B', cursor: 'pointer' }}
                          >
                            ×
                          </span>
                        </div>
                      )}
                      <svg width="26" height="34" viewBox="0 0 24 32">
                        <path d="M12 0C6.48 0 2 4.48 2 10c0 7.5 10 20 10 20s10-12.5 10-20c0-5.52-4.48-10-10-10z" fill="#1F6327" stroke="#FFFFFF" strokeWidth="1.5" />
                        <circle cx="12" cy="10" r="4" fill="#FFFFFF" />
                      </svg>
                    </div>

                    {/* Right Zoom Controls */}
                    <div style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      display: 'flex',
                      flexDirection: 'column',
                      background: 'rgba(100,116,139,0.85)',
                      borderRadius: '2px',
                      overflow: 'hidden',
                      zIndex: 5
                    }}>
                      <button type="button" style={{ width: '24px', height: '24px', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.4)', background: 'transparent', color: '#FFFFFF', fontWeight: 700, cursor: 'pointer' }}>+</button>
                      <button type="button" style={{ width: '24px', height: '24px', border: 'none', background: 'transparent', color: '#FFFFFF', fontWeight: 700, cursor: 'pointer' }}>−</button>
                    </div>

                    {/* Bottom-Left Scale */}
                    <div style={{
                      position: 'absolute',
                      bottom: '6px',
                      left: '8px',
                      background: 'rgba(255,255,255,0.85)',
                      border: '1px solid #64748B',
                      borderTop: 'none',
                      padding: '1px 8px',
                      fontSize: '9.5px',
                      color: '#1E293B',
                      zIndex: 5
                    }}>
                      500 km
                    </div>

                    {/* Bottom-Right Mappls / MapmyIndia Branding */}
                    <div style={{
                      position: 'absolute',
                      bottom: '4px',
                      right: '8px',
                      textAlign: 'right',
                      zIndex: 5
                    }}>
                      <div style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.3px' }}>
                        <span style={{ color: '#0284C7' }}>MAPPLS</span>
                        <span style={{ color: '#64748B', margin: '0 3px' }}>|</span>
                        <span style={{ color: '#EA580C' }}>MapmyIndia</span>
                      </div>
                      <div style={{ fontSize: '9px', color: '#1E293B', background: 'rgba(255,255,255,0.75)', padding: '0 3px' }}>
                        Map data ©2026 MapmyIndia
                      </div>
                    </div>
                  </div>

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
                        padding: '18px 44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingRight: '36%'
                      }}>
                        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                          <svg width="28" height="34" viewBox="0 0 28 34" fill="none">
                            <path d="M2 2h17l7 7v23H2V2z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                            <path d="M19 2v7h7" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.2" />
                            <rect x="3.5" y="14" width="21" height="8" rx="1" fill="#2C4E86" />
                            <text x="14" y="19.8" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="700" fontFamily="Arial, sans-serif">
                              JPEG
                            </text>
                          </svg>
                          <span style={{ fontSize: '13.5px', color: '#2574A9', marginTop: '6px' }}>
                            Photo
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPartBData({ ...partBData, promoterPhotoName: '' })}
                          style={{
                            background: '#D9534F',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 14px',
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
                                  setPartBData({ ...partBData, promoterPhotoName: e.target.files[0].name });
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
                              onClick={() => setPartBData({ ...partBData, promoterPhotoName: 'Photo.jpeg' })}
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
                    {renderToggle(Boolean(partBData.alsoAuthorizedSignatory), (val) => setPartBData({ ...partBData, alsoAuthorizedSignatory: val }))}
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
                                setPartBData(prev => ({
                                  ...prev,
                                  businessSaved: true,
                                  promotersSaved: true,
                                  promotersList: [...(prev.promotersList || []), promoterEntry]
                                }));
                                setActivePartBTab('signatory');
                                setPartBSavedMessage('Promoter / Partners & Business Details saved to database successfully!');
                                setTimeout(() => setPartBSavedMessage(''), 4000);
                              })
                              .catch(() => {
                                localStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                                localStorage.setItem('gst_current_taxpayer_gstin', gstinVal);
                                sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(fullPayload));
                                setPartBData(prev => ({
                                  ...prev,
                                  businessSaved: true,
                                  promotersSaved: true,
                                  promotersList: [...(prev.promotersList || []), promoterEntry]
                                }));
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

                  {/* Primary Authorized Signatory Checkbox */}
                  <div style={{ marginBottom: '16px', paddingLeft: '4px' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#262626', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(partBData.signatoryPrimary)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          if (checked) {
                            const p = (partBData.promotersList && partBData.promotersList.length > 0) ? partBData.promotersList[0] : null;
                            const nameParts = (formData.legalName || '').trim().split(/\s+/).filter(Boolean);
                            setPartBData(prev => ({
                              ...prev,
                              signatoryPrimary: true,
                              signatoryFirstName: prev.signatoryFirstName || (p && p.firstName) || nameParts[0] || '',
                              signatoryMiddleName: prev.signatoryMiddleName || (p && p.middleName) || (nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : ''),
                              signatoryLastName: prev.signatoryLastName || (p && p.lastName) || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : ''),
                              signatoryFatherFirstName: prev.signatoryFatherFirstName || (p && p.fatherFirstName) || '',
                              signatoryFatherMiddleName: prev.signatoryFatherMiddleName || (p && p.fatherMiddleName) || '',
                              signatoryFatherLastName: prev.signatoryFatherLastName || (p && p.fatherLastName) || '',
                              signatoryDob: prev.signatoryDob || (p && p.dob) || '',
                              signatoryMobile: prev.signatoryMobile || (p && p.mobile) || formData.mobile || '',
                              signatoryEmail: prev.signatoryEmail || (p && p.email) || formData.email || trnData.email || '',
                              signatoryGender: prev.signatoryGender || (p && p.gender) || 'Male',
                              signatoryStdCode: prev.signatoryStdCode || (p && p.telephoneStd) || '',
                              signatoryTelephone: prev.signatoryTelephone || (p && p.telephoneNumber) || '',
                              signatoryDesignation: prev.signatoryDesignation || (p && p.designation) || 'Proprietor',
                              signatoryDin: prev.signatoryDin || (p && p.din) || '',
                              signatoryCitizenOfIndia: prev.signatoryCitizenOfIndia !== undefined ? prev.signatoryCitizenOfIndia : (p && p.citizenOfIndia !== undefined ? p.citizenOfIndia : true),
                              signatoryPan: prev.signatoryPan || (p && p.pan) || (formData.pan || '').toUpperCase(),
                              signatoryPassport: prev.signatoryPassport || (p && p.passportNumber) || '',
                              signatoryAadhaar: prev.signatoryAadhaar || (p && p.aadhaarNumber) || '',
                              signatoryCountry: prev.signatoryCountry || (p && p.country) || 'India',
                              signatoryPincode: prev.signatoryPincode || (p && p.pincode) || '',
                              signatoryState: prev.signatoryState || (p && p.state) || activeStateName || '',
                              signatoryDistrict: prev.signatoryDistrict || (p && p.district) || partBData.district || formData.district || '',
                              signatoryCity: prev.signatoryCity || (p && p.cityTownVillage) || '',
                              signatoryLocality: prev.signatoryLocality || (p && p.locality) || '',
                              signatoryRoad: prev.signatoryRoad || (p && p.roadStreet) || '',
                              signatoryPremises: prev.signatoryPremises || (p && p.premisesBuildingName) || '',
                              signatoryBuildingNo: prev.signatoryBuildingNo || (p && p.buildingFlatNo) || '',
                              signatoryFloorNo: prev.signatoryFloorNo || (p && p.floorNo) || '',
                              signatoryLandmark: prev.signatoryLandmark || (p && p.nearbyLandmark) || '',
                              signatoryPhotoName: prev.signatoryPhotoName || (p && p.uploadedPhotoName) || ''
                            }));
                          } else {
                            setPartBData(prev => ({
                              ...prev,
                              signatoryPrimary: false
                            }));
                          }
                        }}
                        style={{ width: '14px', height: '14px', cursor: 'pointer' }}
                      />
                      <span>Primary Authorized Signatory{infoCircle}</span>
                    </label>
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
                        <div style={{ display: 'flex', border: '1px solid #CBD5E1', borderRadius: '2px', background: '#FFFFFF' }}>
                          <input
                            id="sig-dob"
                            type="text"
                            placeholder="DD/MM/YYYY"
                            value={partBData.signatoryDob || ''}
                            onChange={(e) => setPartBData({ ...partBData, signatoryDob: e.target.value })}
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
                          <span style={{ background: '#EEEEEE', padding: '8px 10px', fontSize: '12.5px', color: '#52525B', borderLeft: '1px solid #CBD5E1', display: 'flex', alignItems: 'center' }}>
                            📅
                          </span>
                        </div>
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

                  {/* Mappls / MapmyIndia Interactive Map Container matching Screenshot */}
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    height: '255px',
                    border: '1px solid #CBD5E1',
                    marginBottom: '12px',
                    overflow: 'hidden',
                    background: '#A5D8F3'
                  }}>
                    <iframe
                      title="Signatory Residential Address Map"
                      src="https://www.openstreetmap.org/export/embed.html?bbox=50.0%2C6.0%2C105.0%2C38.0&layer=mapnik"
                      style={{ width: '100%', height: '100%', border: 'none', pointerEvents: 'none', filter: 'saturate(1.05)' }}
                    />

                    {/* Top-Left Map Search Bar */}
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px 8px',
                      width: '260px',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                      zIndex: 5
                    }}>
                      <span style={{ fontSize: '13px', color: '#475569', marginRight: '6px' }}>🔍</span>
                      <input
                        type="text"
                        placeholder="Enter Address or Latitude, Longitude"
                        value={partBData.sigMapSearchQuery || ''}
                        onChange={(e) => setPartBData({ ...partBData, sigMapSearchQuery: e.target.value })}
                        style={{
                          flex: 1,
                          border: 'none',
                          outline: 'none',
                          fontSize: '11.5px',
                          color: '#262626'
                        }}
                      />
                      <span
                        onClick={() => setPartBData({ ...partBData, sigMapSearchQuery: '' })}
                        style={{ fontSize: '12px', color: '#94A3B8', cursor: 'pointer', marginLeft: '4px' }}
                      >
                        ×
                      </span>
                    </div>

                    {/* Top-Right Fullscreen Icon */}
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      background: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      width: '22px',
                      height: '22px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      color: '#334155',
                      cursor: 'pointer',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                      zIndex: 5
                    }}>
                      ⛶
                    </div>

                    {/* Center Pin & "drag the marker to your location" Popup */}
                    <div style={{
                      position: 'absolute',
                      top: '44%',
                      left: '51%',
                      transform: 'translate(-50%, -100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      zIndex: 5
                    }}>
                      {mapMarkerPopupVisible && (
                        <div style={{
                          background: '#FFFFFF',
                          border: '1px solid #CBD5E1',
                          borderRadius: '3px',
                          padding: '6px 14px',
                          fontSize: '11px',
                          color: '#262626',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                          whiteSpace: 'nowrap',
                          position: 'relative',
                          marginBottom: '6px'
                        }}>
                          <span>drag the marker to your location</span>
                          <span
                            onClick={() => setMapMarkerPopupVisible(false)}
                            style={{ position: 'absolute', top: '2px', right: '5px', fontSize: '10px', color: '#64748B', cursor: 'pointer' }}
                          >
                            ×
                          </span>
                        </div>
                      )}
                      <svg width="26" height="34" viewBox="0 0 24 32">
                        <path d="M12 0C6.48 0 2 4.48 2 10c0 7.5 10 20 10 20s10-12.5 10-20c0-5.52-4.48-10-10-10z" fill="#1F6327" stroke="#FFFFFF" strokeWidth="1.5" />
                        <circle cx="12" cy="10" r="4" fill="#FFFFFF" />
                      </svg>
                    </div>

                    {/* Right Zoom Controls */}
                    <div style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      display: 'flex',
                      flexDirection: 'column',
                      background: 'rgba(100,116,139,0.85)',
                      borderRadius: '2px',
                      overflow: 'hidden',
                      zIndex: 5
                    }}>
                      <button type="button" style={{ width: '24px', height: '24px', border: 'none', borderBottom: '1px solid rgba(255,255,255,0.4)', background: 'transparent', color: '#FFFFFF', fontWeight: 700, cursor: 'pointer' }}>+</button>
                      <button type="button" style={{ width: '24px', height: '24px', border: 'none', background: 'transparent', color: '#FFFFFF', fontWeight: 700, cursor: 'pointer' }}>−</button>
                    </div>

                    {/* Bottom-Left Scale */}
                    <div style={{
                      position: 'absolute',
                      bottom: '6px',
                      left: '8px',
                      background: 'rgba(255,255,255,0.85)',
                      border: '1px solid #64748B',
                      borderTop: 'none',
                      padding: '1px 8px',
                      fontSize: '9.5px',
                      color: '#1E293B',
                      zIndex: 5
                    }}>
                      500 km
                    </div>

                    {/* Bottom-Right Mappls / MapmyIndia Branding */}
                    <div style={{
                      position: 'absolute',
                      bottom: '4px',
                      right: '8px',
                      textAlign: 'right',
                      zIndex: 5
                    }}>
                      <div style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.3px' }}>
                        <span style={{ color: '#0284C7' }}>MAPPLS</span>
                        <span style={{ color: '#64748B', margin: '0 3px' }}>|</span>
                        <span style={{ color: '#EA580C' }}>MapmyIndia</span>
                      </div>
                      <div style={{ fontSize: '9px', color: '#1E293B', background: 'rgba(255,255,255,0.75)', padding: '0 3px' }}>
                        Map data ©2026 MapmyIndia
                      </div>
                    </div>
                  </div>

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

                  {/* Document Upload Subsection 1: Proof of details of authorized signatory */}
                  <div style={{ padding: '6px 16px 20px 16px', marginBottom: '8px' }}>
                    <label htmlFor="sig-proof-type" style={{ display: 'block', fontSize: '12.5px', color: '#262626', marginBottom: '8px' }}>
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
                        marginBottom: '12px',
                        boxSizing: 'border-box'
                      }}
                    >
                      <option value="Select">Select</option>
                      <option value="Letter of Authorisation">Letter of Authorisation</option>
                      <option value="Copy of resolution passed by BoD / Managing Committee">Copy of resolution passed by BoD / Managing Committee</option>
                    </select>

                    {partBData.signatoryProofDocName ? (
                      <div style={{
                        background: '#F8F9FA',
                        borderBottom: '1px solid #E2E8F0',
                        padding: '16px 44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingRight: '36%',
                        marginTop: '6px'
                      }}>
                        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                          <svg width="28" height="34" viewBox="0 0 28 34" fill="none">
                            <path d="M2 2h17l7 7v23H2V2z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                            <path d="M19 2v7h7" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.2" />
                            <rect x="3.5" y="14" width="21" height="8" rx="1" fill="#2C4E86" />
                            <text x="14" y="19.8" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="700" fontFamily="Arial, sans-serif">
                              PDF
                            </text>
                          </svg>
                          <span style={{ fontSize: '13px', color: '#2574A9', marginTop: '6px' }}>
                            {partBData.signatoryProofType && partBData.signatoryProofType !== 'Select' ? partBData.signatoryProofType : 'Proof Document'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPartBData({ ...partBData, signatoryProofDocName: '' })}
                          style={{
                            background: '#D9534F',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 14px',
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
                    ) : (
                      <div>
                        <div style={{ fontSize: '12px', color: '#262626', marginBottom: '6px' }}>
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
                          style={{ fontSize: '12px', color: '#262626' }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Document Upload Subsection 2: Upload Photograph */}
                  <div style={{ marginBottom: '20px' }}>
                    {partBData.signatoryPhotoName ? (
                      <div style={{
                        background: '#F8F9FA',
                        borderBottom: '1px solid #E2E8F0',
                        padding: '18px 44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingRight: '36%'
                      }}>
                        <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                          <svg width="28" height="34" viewBox="0 0 28 34" fill="none">
                            <path d="M2 2h17l7 7v23H2V2z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                            <path d="M19 2v7h7" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.2" />
                            <rect x="3.5" y="14" width="21" height="8" rx="1" fill="#2C4E86" />
                            <text x="14" y="19.8" textAnchor="middle" fill="#FFFFFF" fontSize="6.2" fontWeight="700" fontFamily="Arial, sans-serif">
                              JPEG
                            </text>
                          </svg>
                          <span style={{ fontSize: '13.5px', color: '#2574A9', marginTop: '6px' }}>
                            Photo
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPartBData({ ...partBData, signatoryPhotoName: '' })}
                          style={{
                            background: '#D9534F',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '2px',
                            padding: '7px 14px',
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
                    ) : (
                      <div style={{ padding: '6px 16px 20px 16px', display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '20px', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontSize: '12.5px', color: '#262626', marginBottom: '12px' }}>
                            Upload Photograph (of person whose information has been given above)<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                          </div>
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
                                setPartBData({ ...partBData, signatoryPhotoName: e.target.files[0].name });
                              }
                            }}
                            style={{ fontSize: '12px', color: '#262626' }}
                          />
                        </div>

                        <div style={{
                          background: '#F5F6F8',
                          padding: '18px 20px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '18px'
                        }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '74px', justifyContent: 'center' }}>
                            <div style={{ width: '1px', flex: 1, background: '#CBD5E1' }} />
                            <span style={{
                              border: '1px solid #E2E8F0',
                              background: '#FFFFFF',
                              padding: '2px 6px',
                              fontSize: '9.5px',
                              color: '#64748B',
                              borderRadius: '2px'
                            }}>
                              OR
                            </span>
                            <div style={{ width: '1px', flex: 1, background: '#CBD5E1' }} />
                          </div>

                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={startCamera}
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
                                marginBottom: '8px',
                                cursor: 'pointer'
                              }}
                            >
                              <span>📷</span>
                              <span>TAKE PICTURE</span>
                            </button>
                            <div style={{ fontSize: '11px', color: '#262626', lineHeight: 1.4 }}>
                              {infoCircle} You can use your device camera to take selfie photograph.
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Camera Modal for Taking Live Selfie */}
                  {cameraModalOpen && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(0,0,0,0.65)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 9999
                    }}>
                      <div style={{
                        background: '#FFFFFF',
                        borderRadius: '4px',
                        padding: '22px 26px',
                        maxWidth: '540px',
                        width: '90%',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px' }}>
                          <h3 style={{ margin: 0, fontSize: '15.5px', color: '#192F60', fontWeight: 600 }}>
                            📷 Take Selfie Photograph
                          </h3>
                          <button
                            type="button"
                            onClick={stopCamera}
                            style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748B' }}
                          >
                            ✕
                          </button>
                        </div>

                        {cameraError ? (
                          <div style={{ padding: '20px', textAlign: 'center', color: '#DC2626', background: '#FEF2F2', borderRadius: '4px', marginBottom: '16px', fontSize: '13px' }}>
                            {cameraError}
                          </div>
                        ) : (
                          <div style={{ position: 'relative', width: '100%', height: '300px', background: '#000000', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                            <video
                              ref={videoRef}
                              autoPlay
                              playsInline
                              muted
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <div style={{ position: 'absolute', inset: 0, border: '2px dashed rgba(255,255,255,0.4)', pointerEvents: 'none', borderRadius: '4px', margin: '20px' }} />
                          </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                          <button
                            type="button"
                            onClick={stopCamera}
                            style={{
                              background: '#FFFFFF',
                              color: '#334155',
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
                          {!cameraError && (
                            <button
                              type="button"
                              onClick={capturePhoto}
                              style={{
                                background: '#2C4E86',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '8px 22px',
                                borderRadius: '2px',
                                fontSize: '12.5px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              📸 Capture Photo
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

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
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px', borderTop: '1px solid #E2E8F0', paddingTop: '18px' }}>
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
                            setActivePartBTab('representative');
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
                            setActivePartBTab('representative');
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
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '4px' }}>
                    <div style={{ fontSize: '12.5px', color: '#262626' }}>
                      <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span> indicates mandatory fields
                    </div>
                  </div>

                  <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '15.5px', fontWeight: 500, color: '#192F60', margin: 0 }}>
                      Details of Authorized Representative
                    </h3>
                  </div>

                  <div style={{ background: '#F8F9FA', padding: '16px 20px', marginBottom: '20px' }}>
                    <div style={{ fontSize: '13px', color: '#262626', marginBottom: '10px' }}>
                      Do you have any Authorized Representative?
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

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px', borderTop: '1px solid #E2E8F0', paddingTop: '18px' }}>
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
            </div>
          );
        })()}

      </div>

    </div>
  );
}
