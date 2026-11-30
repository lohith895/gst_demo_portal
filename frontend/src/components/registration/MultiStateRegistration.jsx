import React, { useState, useEffect } from 'react';
import {
  Globe,
  Mail,
  RefreshCw,
  Volume2,
  CheckCircle2,
  ArrowLeft,
  X,
  Info
} from 'lucide-react';
import { api } from '../../services/api';
import DottedSpinner from '../common/DottedSpinner';
import INDIAN_STATES_AND_DISTRICTS, { REGISTRATION_USER_TYPES } from '../../data/indianStatesAndDistricts';

export default function MultiStateRegistration({ onRegistrationComplete, onNavigateHome }) {
  const [stepperStep, setStepperStep] = useState(1); // 1: Form, 2: OTP, 3: Completed
  const [regMode, setRegMode] = useState('new'); // 'new' | 'masterTrn'

  // Dynamically loaded states and user types list (starts with static fallback, enriched from API)
  const [statesList, setStatesList] = useState(INDIAN_STATES_AND_DISTRICTS);
  const [userTypesList, setUserTypesList] = useState(REGISTRATION_USER_TYPES);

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

  // Form Data for New Multi-State Registration (Screenshots 1 & 2)
  const [formData, setFormData] = useState({
    userType: 'Select',
    selectedStates: ['Maharashtra', 'Karnataka'],
    legalName: '',
    pan: '',
    email: '',
    mobile: ''
  });

  // Master TRN Form Data (Screenshot 4)
  const [masterTrnData, setMasterTrnData] = useState({
    masterTrn: '',
    email: '',
    captchaInput: '',
    captchaCode: '291284' // Exact code from Screenshot 4
  });

  // Captcha for New Registration (Screenshot 2)
  const [newRegCaptcha, setNewRegCaptcha] = useState({
    input: '',
    code: '767568' // Exact code from Screenshot 2
  });

  // Step 2 OTP Data
  const [otpData, setOtpData] = useState({
    mobileOtp: '',
    emailOtp: ''
  });

  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [generatedMasterResult, setGeneratedMasterResult] = useState(null);

  // Add a state to selectedStates list
  const handleAddState = (e) => {
    const val = e.target.value;
    if (val && val !== 'Select' && !formData.selectedStates.includes(val)) {
      setFormData(prev => ({ ...prev, selectedStates: [...prev.selectedStates, val] }));
    }
  };

  const handleRemoveState = (stName) => {
    if (formData.selectedStates.length > 1) {
      setFormData(prev => ({
        ...prev,
        selectedStates: prev.selectedStates.filter(s => s !== stName)
      }));
    } else {
      alert('At least one State/UT must be selected for Multi-State Registration.');
    }
  };

  const validateNewReg = () => {
    const errs = {};
    if (!formData.userType || formData.userType === 'Select') {
      errs.userType = 'Please select a taxpayer type';
    }
    if (!formData.selectedStates || formData.selectedStates.length === 0) {
      errs.state = 'Please select at least one State/UT';
    }
    if (!formData.legalName.trim()) {
      errs.legalName = 'Legal Name of the Business is mandatory';
    }
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!formData.pan.trim()) {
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
    if (!newRegCaptcha.input.trim()) {
      errs.captcha = 'Please enter CAPTCHA characters';
    } else if (newRegCaptcha.input.trim() !== newRegCaptcha.code) {
      errs.captcha = 'Incorrect characters. Please enter characters as displayed.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateMasterTrn = () => {
    const errs = {};
    if (!masterTrnData.masterTrn.trim()) {
      errs.masterTrn = 'Master Temporary Reference Number (Master TRN) is mandatory';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!masterTrnData.email.trim()) {
      errs.email = 'Email Address is mandatory';
    } else if (!emailRegex.test(masterTrnData.email)) {
      errs.email = 'Invalid Email Address';
    }
    if (!masterTrnData.captchaInput.trim()) {
      errs.captcha = 'Please enter CAPTCHA characters';
    } else if (masterTrnData.captchaInput.trim() !== masterTrnData.captchaCode) {
      errs.captcha = 'Incorrect characters. Please enter characters as displayed.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleProceed = (e) => {
    e.preventDefault();
    if (regMode === 'new') {
      if (!validateNewReg()) return;
      setStepperStep(2); // Proceed to OTP Verification
    } else {
      if (!validateMasterTrn()) return;
      setStepperStep(2); // Proceed to OTP Verification
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const generatedMtrn = "MTRN" + new Date().getFullYear() + Math.floor(100000 + Math.random() * 900000);

      // Generate state-specific TRNs for all selected states
      const stateTrns = (regMode === 'new' ? formData.selectedStates : ['Maharashtra', 'Karnataka']).map(st => {
        const matched = statesList.find(s => s.name === st);
        const code = matched ? matched.code : '27';
        return {
          state: st,
          stateCode: code,
          stateTrn: `${code}26${Math.floor(10000000000 + Math.random() * 90000000000)}TRN`
        };
      });

      setGeneratedMasterResult({
        masterTrn: regMode === 'new' ? generatedMtrn : masterTrnData.masterTrn,
        stateTrns,
        legalName: formData.legalName || 'BHARAT CONGLOMERATE ENTERPRISES LTD',
        pan: formData.pan || 'AABCB9876K',
        email: formData.email || masterTrnData.email,
        mobile: formData.mobile || '9820123456',
        validTill: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
      });

      await api.submitToStepwayVerification({
        applicationId: `STW-${generatedMtrn}`,
        applicantName: formData.legalName || 'Bharat Conglomerate Enterprises Ltd',
        dob: '10 Aug 1998',
        email: formData.email || masterTrnData.email || 'compliance@bharatconglom.in',
        phone: formData.mobile ? `+91 ${formData.mobile}` : '+91 9820123456',
        course: 'Multi-State GST Master Registration',
        businessName: formData.legalName,
        panNumber: formData.pan?.toUpperCase() || 'AABCB9876K',
        state: formData.selectedStates.join(', '),
        district: 'All Selected',
        documentType: 'Corporate Incorporation & Master PAN',
        documentNumber: formData.pan ? `XXXX-XXXX-${formData.pan.slice(-4)}` : 'XXXX-XXXX-9876',
        rawDocumentNumber: formData.pan?.toUpperCase() || 'AABCB9876K',
        documentFileName: `${(formData.legalName || 'multi_state_corp').toLowerCase().replace(/\s+/g, '_')}_master_pan.pdf`,
        documentPages: 3,
        extractedName: formData.legalName,
        extractedDob: '10 Aug 1998',
        extractedDocNumber: formData.pan?.toUpperCase() || 'AABCB9876K',
        autoStartAutomation: true
      });

      setStepperStep(3); // Show Success Screen
    } catch (err) {
      alert('Verification failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const refreshCaptcha = (type) => {
    const rand = Math.floor(100000 + Math.random() * 900000).toString();
    if (type === 'new') {
      setNewRegCaptcha({ input: '', code: rand });
    } else {
      setMasterTrnData(prev => ({ ...prev, captchaInput: '', captchaCode: rand }));
    }
  };

  const playAudioCaptcha = (code) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const codeSpaced = code.split('').join(', ');
      const utterance = new SpeechSynthesisUtterance(codeSpaced);
      utterance.rate = 0.75;
      utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    } else {
      alert(`Audio CAPTCHA: ${code.split('').join(' ')}`);
    }
  };

  return (
    <div style={{ background: '#F8FAFE', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>

      {/* Breadcrumb & Language Bar matching Screenshots */}
      <div style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '10px 0', fontSize: '13px' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span
              onClick={onNavigateHome}
              style={{ color: '#2C4E86', cursor: 'pointer', fontWeight: 500 }}
            >
              Home
            </span>
            <span style={{ margin: '0 6px', color: '#64748B' }}>&gt;</span>
            <span style={{ color: '#64748B' }}>Multi-State Registration</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2D2D2D', fontSize: '13px' }}>
            <Globe size={15} color="#2D2D2D" />
            <span>English</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '30px 15px 50px 15px' }}>

        {/* Step Indicator (Visible in New Registration flow matching Screenshot 1 & 4) */}
        {stepperStep <= 2 && (
          <div style={{ maxWidth: '420px', margin: '0 auto 30px auto', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

              {/* Step 1 Node */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '130px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: stepperStep === 1 ? '#E67E22' : '#22C55E',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '15px',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                }}>
                  {stepperStep > 1 ? '✓' : '1'}
                </div>
                <span style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: stepperStep === 1 ? '#D35400' : '#22C55E',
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
                background: stepperStep > 1 ? '#22C55E' : '#CBD5E1',
                marginTop: '-18px'
              }} />

              {/* Step 2 Node */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '130px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: stepperStep === 2 ? '#E67E22' : '#718096',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '15px',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                }}>
                  2
                </div>
                <span style={{
                  fontSize: '12px',
                  fontWeight: stepperStep === 2 ? 700 : 500,
                  color: stepperStep === 2 ? '#D35400' : '#718096',
                  marginTop: '6px',
                  whiteSpace: 'nowrap'
                }}>
                  OTP Verification
                </span>
              </div>

            </div>
          </div>
        )}

        {/* STEP 1: Main Form Card */}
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

            {/* Title & Mandatory indicator matching Screenshot 1 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#2D2D2D', margin: 0 }}>
                Multi-State Registration
              </h2>
              <div style={{ fontSize: '13px', color: '#2D2D2D' }}>
                <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span> indicates mandatory fields
              </div>
            </div>

            {/* Radio Selection: New Registration vs Master TRN matching Screenshots */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '26px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: '#2D2D2D', fontWeight: 500 }}>
                <input
                  type="radio"
                  name="msrType"
                  checked={regMode === 'new'}
                  onChange={() => { setRegMode('new'); setFormErrors({}); }}
                  style={{ width: '16px', height: '16px', accentColor: '#16A34A', cursor: 'pointer' }}
                />
                New Registration
              </label>

              {/* Bounded selection style when Master TRN is active matching Screenshot 4 */}
              <label style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                color: '#2D2D2D',
                fontWeight: 500,
                border: regMode === 'masterTrn' ? '1px solid #94A3B8' : '1px solid transparent',
                borderRadius: '3px',
                padding: '2px 8px'
              }}>
                <input
                  type="radio"
                  name="msrType"
                  checked={regMode === 'masterTrn'}
                  onChange={() => { setRegMode('masterTrn'); setFormErrors({}); }}
                  style={{ width: '16px', height: '16px', accentColor: '#16A34A', cursor: 'pointer' }}
                />
                Master Temporary Reference Number (Master TRN)
              </label>
            </div>

            {/* ============================================================== */}
            {/* NEW REGISTRATION FORM FIELDS matching Screenshots 1 & 2 */}
            {/* ============================================================== */}
            {regMode === 'new' && (
              <form onSubmit={handleProceed}>

                {/* Field 1: I am a• ℹ */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="msr-user-type" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    I am a<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                    <Info size={14} color="#2D2D2D" style={{ marginLeft: '4px', verticalAlign: 'middle', cursor: 'help' }} title="Select category of taxpayer" />
                  </label>
                  <select
                    id="msr-user-type"
                    value={formData.userType}
                    onChange={(e) => setFormData({ ...formData, userType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.userType ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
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
                  {formErrors.userType && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.userType}</span>}
                </div>

                {/* Field 2: State/UT• (Multi-select dropdown matching Screenshot 1) */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="msr-state" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    State/UT<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <select
                    id="msr-state"
                    onChange={handleAddState}
                    defaultValue="Select"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.state ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      background: '#FFFFFF',
                      color: '#2D2D2D',
                      boxSizing: 'border-box'
                    }}
                  >
                    <option value="Select">Select</option>
                    {
                      statesList.map(s => (
                        <option key={s.code} value={s.name}>{s.name}, ({s.code})</option>
                      ))
                    }
                  </select>

                  {/* Selected States Pills */}
                  {formData.selectedStates.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                      {formData.selectedStates.map(st => (
                        <span
                          key={st}
                          style={{
                            background: '#EFF6FF',
                            border: '1px solid #BFDBFE',
                            color: '#1E40AF',
                            padding: '3px 8px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          {st}
                          <X
                            size={12}
                            onClick={() => handleRemoveState(st)}
                            style={{ cursor: 'pointer', color: '#1E40AF' }}
                            title="Remove State"
                          />
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Info size={11} color="#64748B" /> Multiple States/UTs can be selected but only one registration can be applied for a particular State/UT using one Master TRN
                  </div>
                  {formErrors.state && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.state}</span>}
                </div>

                {/* Field 3: Legal Name of the Business (As mentioned in PAN) • */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="msr-legal-name" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Legal Name of the Business <span style={{ color: '#2C4E86' }}>(As mentioned in PAN)</span><span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input
                    id="msr-legal-name"
                    type="text"
                    placeholder="Enter Legal Name of Business"
                    value={formData.legalName}
                    onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.legalName ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      boxSizing: 'border-box'
                    }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Info size={11} color="#64748B" /> As mentioned in PAN and, MCA records if applicable
                  </div>
                  {formErrors.legalName && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.legalName}</span>}
                </div>

                {/* Field 4: Permanent Account Number (PAN)• */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="msr-pan" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Permanent Account Number (PAN) <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <input
                    id="msr-pan"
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
                          rel="noreferrer" 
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

                {/* Field 5: Email Address• */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="msr-email" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Email Address<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <div style={{ display: 'flex' }}>
                    <div style={{
                      background: '#F1F5F9',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      borderTopLeftRadius: '3px',
                      borderBottomLeftRadius: '3px',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#64748B'
                    }}>
                      <Mail size={16} />
                    </div>
                    <input
                      id="msr-email"
                      type="email"
                      placeholder="Enter Email Address"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{
                        flex: 1,
                        padding: '9px 12px',
                        fontSize: '14px',
                        border: formErrors.email ? '1px solid #DC2626' : '1px solid #CBD5E1',
                        borderTopRightRadius: '3px',
                        borderBottomRightRadius: '3px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Info size={11} color="#64748B" /> OTP will be sent to this Email Address
                  </div>
                  {formErrors.email && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.email}</span>}
                </div>

                {/* Field 6: Mobile Number• */}
                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="msr-mobile" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Mobile Number<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <div style={{ display: 'flex' }}>
                    <div style={{
                      background: '#F1F5F9',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      borderTopLeftRadius: '3px',
                      borderBottomLeftRadius: '3px',
                      padding: '8px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#334155'
                    }}>
                      +91
                    </div>
                    <input
                      id="msr-mobile"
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
                        borderTopRightRadius: '3px',
                        borderBottomRightRadius: '3px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Info size={11} color="#64748B" /> Separate OTP will be sent to this mobile number
                  </div>
                  {formErrors.mobile && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.mobile}</span>}
                </div>

                {/* Field 7: Type the characters you see in the image below• */}
                <div style={{ marginBottom: '14px' }}>
                  <label htmlFor="msr-captcha" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Type the characters you see in the image below<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input
                    id="msr-captcha"
                    type="text"
                    placeholder="Enter characters as displayed in the CAPTCHA image"
                    value={newRegCaptcha.input}
                    onChange={(e) => setNewRegCaptcha({ ...newRegCaptcha, input: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.captcha ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.captcha && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.captcha}</span>}
                </div>

                {/* CAPTCHA Box for New Registration matching Screenshot 2 */}
                <div style={{ display: 'flex', alignItems: 'stretch', width: '220px', height: '48px', marginBottom: '22px' }}>
                  <div style={{ flex: 1, border: '1px solid #718096', borderRight: 'none', background: '#D1D5DB', overflow: 'hidden' }}>
                    <svg width="100%" height="100%" viewBox="0 0 170 48" style={{ display: 'block' }}>
                      <defs>
                        <pattern id="msrCaptchaGrid" width="6" height="6" patternUnits="userSpaceOnUse">
                          <path d="M 6 0 L 0 0 0 6" fill="none" stroke="#6B7280" strokeWidth="0.6" />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="#E5E7EB" />
                      <rect width="100%" height="100%" fill="url(#msrCaptchaGrid)" opacity="0.95" />
                      <text x="18" y="35" fontFamily="Impact, Arial Black, sans-serif" fontSize="28" fontWeight="900" fill="#111827" letterSpacing="4">
                        {newRegCaptcha.code}
                      </text>
                      {/* Red line across numbers */}
                      <path d="M 5 14 Q 70 28 165 22" stroke="#EF4444" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                    </svg>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', width: '38px', border: '1px solid #718096', background: '#FFFFFF' }}>
                    <button
                      type="button"
                      onClick={() => playAudioCaptcha(newRegCaptcha.code)}
                      title="Audio CAPTCHA"
                      style={{ flex: 1, border: 'none', borderBottom: '1px solid #718096', background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Volume2 size={15} color="#1E293B" />
                    </button>
                    <button
                      type="button"
                      onClick={() => refreshCaptcha('new')}
                      title="Refresh CAPTCHA"
                      style={{ flex: 1, border: 'none', background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <RefreshCw size={13} color="#1E293B" />
                    </button>
                  </div>
                </div>

                {/* Important Notice below CAPTCHA matching Screenshot 2 */}
                <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.5, marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                  <Info size={14} color="#64748B" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    One Master TRN will be generated for all the States/UTs selected. Upon submitting Master TRN, State specific TRNs will be generated for each State/UT selected.
                  </span>
                </div>

                {/* PROCEED Button */}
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

            {/* ============================================================== */}
            {/* MASTER TRN FORM FIELDS matching Screenshot 4 */}
            {/* ============================================================== */}
            {regMode === 'masterTrn' && (
              <form onSubmit={handleProceed}>

                {/* Field 1: Master Temporary Reference Number (Master TRN)• */}
                <div style={{ marginBottom: '20px' }}>
                  <label htmlFor="msr-master-trn" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Master Temporary Reference Number (Master TRN)<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input
                    id="msr-master-trn"
                    type="text"
                    placeholder="Enter Master Temporary Reference Number (Master TRN)"
                    value={masterTrnData.masterTrn}
                    onChange={(e) => setMasterTrnData({ ...masterTrnData, masterTrn: e.target.value.toUpperCase() })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.masterTrn ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.masterTrn && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.masterTrn}</span>}
                </div>

                {/* Field 2: Email Address• */}
                <div style={{ marginBottom: '20px' }}>
                  <label htmlFor="msr-master-email" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Email Address<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input
                    id="msr-master-email"
                    type="email"
                    placeholder="Enter Email Address"
                    value={masterTrnData.email}
                    onChange={(e) => setMasterTrnData({ ...masterTrnData, email: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.email ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.email && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.email}</span>}
                </div>

                {/* Field 3: Type the characters you see in the image below• */}
                <div style={{ marginBottom: '14px' }}>
                  <label htmlFor="msr-master-captcha" style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Type the characters you see in the image below<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input
                    id="msr-master-captcha"
                    type="text"
                    placeholder="Enter characters as displayed in the CAPTCHA image"
                    value={masterTrnData.captchaInput}
                    onChange={(e) => setMasterTrnData({ ...masterTrnData, captchaInput: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      fontSize: '14px',
                      border: formErrors.captcha ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '3px',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.captcha && <span style={{ color: '#DC2626', fontSize: '11px', marginTop: '2px', display: 'block' }}>{formErrors.captcha}</span>}
                </div>

                {/* CAPTCHA Box for Master TRN matching Screenshot 4 */}
                <div style={{ display: 'flex', alignItems: 'stretch', width: '220px', height: '48px', marginBottom: '26px' }}>
                  <div style={{ flex: 1, border: '1px solid #718096', borderRight: 'none', background: '#D1D5DB', overflow: 'hidden' }}>
                    <svg width="100%" height="100%" viewBox="0 0 170 48" style={{ display: 'block' }}>
                      <defs>
                        <pattern id="mtrnCaptchaGrid" width="6" height="6" patternUnits="userSpaceOnUse">
                          <path d="M 6 0 L 0 0 0 6" fill="none" stroke="#6B7280" strokeWidth="0.6" />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="#E5E7EB" />
                      <rect width="100%" height="100%" fill="url(#mtrnCaptchaGrid)" opacity="0.95" />
                      <text x="18" y="35" fontFamily="Impact, Arial Black, sans-serif" fontSize="28" fontWeight="900" fill="#111827" letterSpacing="4">
                        {masterTrnData.captchaCode}
                      </text>
                      {/* Red line across numbers */}
                      <path d="M 5 12 Q 70 30 165 24" stroke="#EF4444" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                    </svg>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', width: '38px', border: '1px solid #718096', background: '#FFFFFF' }}>
                    <button
                      type="button"
                      onClick={() => playAudioCaptcha(masterTrnData.captchaCode)}
                      title="Audio CAPTCHA"
                      style={{ flex: 1, border: 'none', borderBottom: '1px solid #718096', background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Volume2 size={15} color="#1E293B" />
                    </button>
                    <button
                      type="button"
                      onClick={() => refreshCaptcha('mtrn')}
                      title="Refresh CAPTCHA"
                      style={{ flex: 1, border: 'none', background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <RefreshCw size={13} color="#1E293B" />
                    </button>
                  </div>
                </div>

                {/* PROCEED Button */}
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

        {/* STEP 2: OTP Verification Screen */}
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
            <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#2D2D2D', marginBottom: '8px' }}>
              OTP Verification
            </h2>
            <p style={{ fontSize: '13px', color: '#475569', marginBottom: '24px', lineHeight: 1.5 }}>
              Please enter the One Time Passwords (OTPs) sent to your registered Email Address and Mobile Number.
            </p>

            <form onSubmit={handleOtpSubmit}>

              {/* Mobile OTP */}
              <div style={{ marginBottom: '20px' }}>
                <label htmlFor="msr-mobile-otp" style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                  Mobile OTP <span style={{ color: '#E02020' }}>*</span>
                </label>
                <input
                  id="msr-mobile-otp"
                  type="text"
                  placeholder="Enter 6-digit Mobile OTP"
                  maxLength={6}
                  value={otpData.mobileOtp}
                  onChange={(e) => setOtpData({ ...otpData, mobileOtp: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    fontSize: '14px',
                    letterSpacing: '2px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '4px',
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                  Sent to +91 {formData.mobile ? `${formData.mobile.slice(0, 2)}XXXXXX${formData.mobile.slice(-2)}` : 'XXXXXXXXXX'}
                </div>
              </div>

              {/* Email OTP */}
              <div style={{ marginBottom: '26px' }}>
                <label htmlFor="msr-email-otp" style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                  Email OTP <span style={{ color: '#E02020' }}>*</span>
                </label>
                <input
                  id="msr-email-otp"
                  type="text"
                  placeholder="Enter 6-digit Email OTP"
                  maxLength={6}
                  value={otpData.emailOtp}
                  onChange={(e) => setOtpData({ ...otpData, emailOtp: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    fontSize: '14px',
                    letterSpacing: '2px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '4px',
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>
                  Sent to {regMode === 'masterTrn' ? masterTrnData.email : (formData.email || 'your email address')}
                </div>
              </div>

              {/* Demo Helper Auto-fill */}
              <div style={{ background: '#F8FAFC', border: '1px dashed #CBD5E1', padding: '10px 14px', borderRadius: '4px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  For testing: Enter any 6 digits or auto-fill:
                </span>
                <button
                  type="button"
                  onClick={() => setOtpData({ mobileOtp: '123456', emailOtp: '654321' })}
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid #3B82F6',
                    color: '#2563EB',
                    padding: '3px 10px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  ⚡ Fill Sample OTPs
                </button>
              </div>

              <div style={{ display: 'flex', gap: '14px' }}>
                <button
                  type="button"
                  onClick={() => setStepperStep(1)}
                  style={{
                    background: '#FFFFFF',
                    color: '#475569',
                    border: '1px solid #CBD5E1',
                    borderRadius: '4px',
                    padding: '12px 20px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <ArrowLeft size={14} /> Back
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    flex: 1,
                    background: '#2C4E86',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '12px',
                    fontSize: '14px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    cursor: 'pointer'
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

        {/* STEP 3: Master TRN & State TRNs Generated Success Screen */}
        {stepperStep === 3 && generatedMasterResult && (
          <div style={{
            background: '#FFFFFF',
            border: '0.5px solid #CBD5E1',
            borderRadius: '4px',
            maxWidth: '720px',
            margin: '0 auto',
            padding: '40px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: '#DCFCE7',
              color: '#16A34A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px auto'
            }}>
              <CheckCircle2 size={36} />
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#166534', margin: '0 0 10px 0' }}>
              Master Temporary Reference Number (Master TRN) Generated
            </h3>

            <p style={{ fontSize: '13px', color: '#475569', marginBottom: '24px' }}>
              Your Multi-State Registration request has been accepted. One Master TRN connects all your state registrations.
            </p>

            {/* Master TRN Card */}
            <div style={{
              background: '#F0FDF4',
              border: '2px dashed #86EFAC',
              borderRadius: '8px',
              padding: '20px',
              marginBottom: '24px'
            }}>
              <div style={{ fontSize: '12px', color: '#15803D', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                Master TRN:
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#166534', letterSpacing: '2px', fontFamily: 'monospace' }}>
                {generatedMasterResult.masterTrn}
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '8px' }}>
                Valid till: <strong>{generatedMasterResult.validTill}</strong> (15 Days from generation)
              </div>
            </div>

            {/* State-wise TRN Table */}
            <div style={{ textAlign: 'left', marginBottom: '28px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', marginBottom: '10px' }}>
                State-Specific TRNs Generated Under Master TRN:
              </h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #E2E8F0', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F1F5F9', borderBottom: '1px solid #CBD5E1', textAlign: 'left' }}>
                    <th style={{ padding: '8px 12px' }}>State / UT</th>
                    <th style={{ padding: '8px 12px' }}>State Code</th>
                    <th style={{ padding: '8px 12px' }}>Individual State TRN</th>
                    <th style={{ padding: '8px 12px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {generatedMasterResult.stateTrns.map((st, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #E2E8F0', background: i % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '10px 12px', fontWeight: 600, color: '#1E3A8A' }}>{st.state}</td>
                      <td style={{ padding: '10px 12px' }}>{st.stateCode}</td>
                      <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 700, color: '#0F766E' }}>{st.stateTrn}</td>
                      <td style={{ padding: '10px 12px' }}><span style={{ background: '#DCFCE7', color: '#15803D', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>GENERATED</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
              <button
                onClick={onNavigateHome}
                style={{
                  background: '#FFFFFF',
                  color: '#2C4E86',
                  border: '1px solid #2C4E86',
                  borderRadius: '4px',
                  padding: '10px 22px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Go to Home
              </button>

              <button
                onClick={() => {
                  alert(`Master TRN Application Saved! Individual Part-B registrations for all ${generatedMasterResult.stateTrns.length} states can now be completed.`);
                  onNavigateHome();
                }}
                style={{
                  background: '#2C4E86',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '10px 24px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                PROCEED TO PART-B APPLICATIONS
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
