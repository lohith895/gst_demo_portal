import React, { useState } from 'react';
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

const INDIAN_STATES = [
  { code: '35', name: 'Andaman and Nicobar Islands', districts: ['Nicobar', 'North and Middle Andaman', 'South Andaman'] },
  { code: '28', name: 'Andhra Pradesh', districts: ['Anantapur', 'Chittoor', 'East Godavari', 'Guntur', 'Krishna', 'Kurnool', 'Nellore', 'Prakasam', 'Srikakulam', 'Visakhapatnam', 'Vizianagaram', 'West Godavari', 'YSR Kadapa'] },
  { code: '12', name: 'Arunachal Pradesh', districts: ['Changlang', 'Dibang Valley', 'East Kameng', 'East Siang', 'Papum Pare', 'Tawang'] },
  { code: '18', name: 'Assam', districts: ['Baksa', 'Barpeta', 'Cachar', 'Darrang', 'Dhubri', 'Dibrugarh', 'Guwahati', 'Kamrup', 'Nagaon', 'Sonitpur'] },
  { code: '10', name: 'Bihar', districts: ['Araria', 'Bhagalpur', 'Gaya', 'Muzaffarpur', 'Patna', 'Purnia', 'Rohtas', 'Vaishali'] },
  { code: '04', name: 'Chandigarh', districts: ['Chandigarh'] },
  { code: '22', name: 'Chhattisgarh', districts: ['Bastar', 'Bilaspur', 'Durg', 'Raipur', 'Rajnandgaon'] },
  { code: '26', name: 'Dadra and Nagar Haveli and Daman and Diu', districts: ['Daman', 'Diu', 'Dadra and Nagar Haveli'] },
  { code: '07', name: 'Delhi', districts: ['Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'North East Delhi', 'North West Delhi', 'South Delhi', 'South East Delhi', 'South West Delhi', 'West Delhi'] },
  { code: '30', name: 'Goa', districts: ['North Goa', 'South Goa'] },
  { code: '24', name: 'Gujarat', districts: ['Ahmedabad', 'Amreli', 'Anand', 'Bharuch', 'Bhavnagar', 'Gandhinagar', 'Jamnagar', 'Junagadh', 'Kutch', 'Rajkot', 'Surat', 'Vadodara'] },
  { code: '06', name: 'Haryana', districts: ['Ambala', 'Faridabad', 'Gurugram', 'Hisar', 'Karnal', 'Panipat', 'Rohtak', 'Sonipat'] },
  { code: '02', name: 'Himachal Pradesh', districts: ['Kangra', 'Kullu', 'Mandi', 'Shimla', 'Solan'] },
  { code: '01', name: 'Jammu and Kashmir', districts: ['Anantnag', 'Baramulla', 'Budgam', 'Jammu', 'Kathua', 'Srinagar', 'Udhampur'] },
  { code: '20', name: 'Jharkhand', districts: ['Bokaro', 'Dhanbad', 'East Singhbhum', 'Hazaribagh', 'Ranchi'] },
  { code: '29', name: 'Karnataka', districts: ['Bagalkot', 'Belagavi', 'Bengaluru Rural', 'Bengaluru Urban', 'Dakshina Kannada', 'Dharwad', 'Kalaburagi', 'Mysuru', 'Shivamogga', 'Tumakuru', 'Udupi'] },
  { code: '32', name: 'Kerala', districts: ['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Thiruvananthapuram', 'Thrissur'] },
  { code: '37', name: 'Ladakh', districts: ['Kargil', 'Leh'] },
  { code: '31', name: 'Lakshadweep', districts: ['Lakshadweep'] },
  { code: '23', name: 'Madhya Pradesh', districts: ['Bhopal', 'Gwalior', 'Indore', 'Jabalpur', 'Rewa', 'Sagar', 'Ujjain'] },
  { code: '27', name: 'Maharashtra', districts: ['Ahmednagar', 'Aurangabad', 'Kolhapur', 'Mumbai City', 'Mumbai Suburban', 'Nagpur', 'Nashik', 'Navi Mumbai', 'Pune', 'Solapur', 'Thane'] },
  { code: '14', name: 'Manipur', districts: ['Bishnupur', 'Churachandpur', 'Imphal East', 'Imphal West', 'Thoubal'] },
  { code: '17', name: 'Meghalaya', districts: ['East Khasi Hills', 'Ri Bhoi', 'West Garo Hills'] },
  { code: '15', name: 'Mizoram', districts: ['Aizawl', 'Lunglei', 'Champhai'] },
  { code: '13', name: 'Nagaland', districts: ['Dimapur', 'Kohima', 'Mokokchung'] },
  { code: '21', name: 'Odisha', districts: ['Balasore', 'Bhadrak', 'Cuttack', 'Ganjam', 'Khordha', 'Puri', 'Rourkela', 'Sambalpur'] },
  { code: '34', name: 'Puducherry', districts: ['Karaikal', 'Puducherry'] },
  { code: '03', name: 'Punjab', districts: ['Amritsar', 'Bathinda', 'Jalandhar', 'Ludhiana', 'Mohali', 'Patiala'] },
  { code: '08', name: 'Rajasthan', districts: ['Ajmer', 'Alwar', 'Bikaner', 'Jaipur', 'Jodhpur', 'Kota', 'Udaipur'] },
  { code: '11', name: 'Sikkim', districts: ['East Sikkim', 'North Sikkim', 'South Sikkim', 'West Sikkim'] },
  { code: '33', name: 'Tamil Nadu', districts: ['Chennai', 'Coimbatore', 'Cuddalore', 'Madurai', 'Salem', 'Thanjavur', 'Tiruchirappalli', 'Tirunelveli', 'Vellore'] },
  { code: '36', name: 'Telangana', districts: ['Hyderabad', 'Karimnagar', 'Khammam', 'Medchal', 'Rangareddy', 'Warangal'] },
  { code: '16', name: 'Tripura', districts: ['Dhalai', 'North Tripura', 'South Tripura', 'West Tripura'] },
  { code: '09', name: 'Uttar Pradesh', districts: ['Agra', 'Aligarh', 'Bareilly', 'Ghaziabad', 'Gorakhpur', 'Kanpur', 'Lucknow', 'Meerut', 'Noida', 'Prayagraj', 'Varanasi'] },
  { code: '05', name: 'Uttarakhand', districts: ['Dehradun', 'Haridwar', 'Nainital', 'Udham Singh Nagar'] },
  { code: '19', name: 'West Bengal', districts: ['Bankura', 'Howrah', 'Hooghly', 'Kolkata', 'North 24 Parganas', 'Paschim Bardhaman', 'Siliguri', 'South 24 Parganas'] }
];

export default function RegistrationWizard({ onRegistrationComplete, onNavigateHome }) {
  const [stepperStep, setStepperStep] = useState(1); // 1: Form, 2: OTP Verification, 3: Completed / TRN
  const [regMode, setRegMode] = useState('trn'); // 'new' | 'trn' (default 'trn' or 'new')

  // Step 1 Form Data (New Registration)
  const [formData, setFormData] = useState({
    userType: 'Taxpayer',
    state: 'Maharashtra',
    stateCode: '27',
    district: 'Mumbai Suburban',
    legalName: '',
    pan: '',
    email: '',
    mobile: ''
  });

  // TRN lookup form data matching the exact screenshot
  const [trnData, setTrnData] = useState({
    trn: '',
    email: '',
    captchaInput: '',
    captchaCode: '891285' // exact code from user screenshot!
  });

  // Step 2 OTP Data
  const [otpData, setOtpData] = useState({
    mobileOtp: '',
    emailOtp: ''
  });

  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [generatedTrnResult, setGeneratedTrnResult] = useState(null);

  // Get districts for current selected state
  const selectedStateObj = INDIAN_STATES.find(s => s.name === formData.state);
  const districtList = selectedStateObj ? selectedStateObj.districts : [];

  const handleStateChange = (e) => {
    const stName = e.target.value;
    const match = INDIAN_STATES.find(s => s.name === stName);
    setFormData(prev => ({
      ...prev,
      state: stName,
      stateCode: match ? match.code : '',
      district: match && match.districts.length > 0 ? match.districts[0] : ''
    }));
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
    if (!formData.pan.trim()) {
      errs.pan = 'PAN is mandatory';
    } else if (!panRegex.test(formData.pan.toUpperCase())) {
      errs.pan = 'Invalid PAN format (e.g. ABCDE1234F)';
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

  const handleStep1Proceed = (e) => {
    e.preventDefault();
    if (regMode === 'trn') {
      if (!validateTrn()) {
        return;
      }
      setStepperStep(2); // Proceed to OTP verification for TRN
      return;
    }

    if (!validateNewReg()) {
      return;
    }
    setStepperStep(2); // Move to Step 2: OTP Verification
  };

  const handleOtpProceed = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (regMode === 'trn') {
        // TRN retrieved draft application
        setGeneratedTrnResult({
          trn: trnData.trn,
          createdDate: new Date().toISOString().split('T')[0],
          validTill: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
          status: 'DRAFT_APPLICATION_FOUND',
          message: 'Draft Application retrieved successfully for TRN.'
        });
        setStepperStep(3);
      } else {
        // Call backend to generate real TRN
        const payload = {
          pan: formData.pan.toUpperCase(),
          legalName: formData.legalName,
          email: formData.email,
          mobile: formData.mobile,
          stateCode: formData.stateCode
        };
        const res = await api.generateTrn(payload);
        setGeneratedTrnResult(res);
        setStepperStep(3); // Success Screen
      }
    } catch (err) {
      alert('Operation failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const autoFillDemoData = () => {
    setFormData({
      userType: 'Taxpayer',
      state: 'Maharashtra',
      stateCode: '27',
      district: 'Mumbai Suburban',
      legalName: 'RELIANCE LOGISTICS & INFRASTRUCTURE PVT LTD',
      pan: 'AABCR1234M',
      email: 'tax.compliance@reliancelogistics.in',
      mobile: '9820543210'
    });
    setFormErrors({});
  };

  const autoFillDemoTrn = () => {
    setTrnData({
      trn: '272600001234TRN',
      email: 'compliance@reliancelogistics.in',
      captchaInput: trnData.captchaCode,
      captchaCode: trnData.captchaCode
    });
    setFormErrors({});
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
            <span style={{ color: '#64748B' }}>Registration</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#2D2D2D', fontSize: '13px' }}>
            <Globe size={15} color="#2D2D2D" />
            <span>English</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '30px 15px 50px 15px' }}>
        
        {/* Step Indicator (Visible during New Registration flow) */}
        {stepperStep <= 2 && regMode === 'new' && (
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

        {/* STEP 1: Main Registration / TRN Form Card matching Screenshots */}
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
            
            {/* Top Right: Mandatory indicator matching Screenshot */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', color: '#2D2D2D' }}>
                <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span> indicates mandatory fields
              </div>
            </div>

            {/* Quick Demo Pre-fill Toolbar */}
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'flex-end' }}>
              {regMode === 'new' ? (
                <button 
                  type="button"
                  onClick={autoFillDemoData} 
                  style={{
                    background: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                    color: '#1D4ED8',
                    padding: '3px 10px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  ⚡ Auto-fill Sample Taxpayer Data
                </button>
              ) : (
                <button 
                  type="button"
                  onClick={autoFillDemoTrn} 
                  style={{
                    background: '#EFF6FF',
                    border: '1px solid #BFDBFE',
                    color: '#1D4ED8',
                    padding: '3px 10px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  ⚡ Auto-fill Sample TRN &amp; CAPTCHA
                </button>
              )}
            </div>

            {/* Radio Selection matching Screenshot: New Registration vs Temporary Reference Number (TRN) */}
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

              {/* Bounded selection style for TRN matching Screenshot */}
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

            {/* ============================================================== */}
            {/* TRN SCREEN FORM FIELDS matching User Screenshot Pixel-for-Pixel */}
            {/* ============================================================== */}
            {regMode === 'trn' && (
              <form onSubmit={handleStep1Proceed}>
                
                {/* Field 1: Temporary Reference Number (TRN)• */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Temporary Reference Number (TRN)<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input 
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

                {/* Field 2: Email Address• */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Email Address<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input 
                    type="email" 
                    placeholder="Enter Email Address"
                    value={trnData.email}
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

                {/* Field 3: Type the characters you see in the image below• */}
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '14px', color: '#2D2D2D', fontWeight: 500, marginBottom: '6px' }}>
                    Type the characters you see in the image below<span style={{ color: '#E02020', fontWeight: 'bold', marginLeft: '2px' }}>•</span>
                  </label>
                  <input 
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

                {/* Captcha Image & Stacked Audio/Refresh Buttons matching Screenshot */}
                <div style={{ display: 'flex', alignItems: 'stretch', width: '220px', height: '48px', marginBottom: '26px' }}>
                  
                  {/* Patterned Grid Captcha with distorted numbers & red slash */}
                  <div style={{ flex: 1, border: '1px solid #718096', borderRight: 'none', background: '#D1D5DB', overflow: 'hidden' }}>
                    <svg width="100%" height="100%" viewBox="0 0 170 48" style={{ display: 'block' }}>
                      <defs>
                        {/* Grid Pattern */}
                        <pattern id="gstCaptchaGrid" width="6" height="6" patternUnits="userSpaceOnUse">
                          <path d="M 6 0 L 0 0 0 6" fill="none" stroke="#6B7280" strokeWidth="0.6"/>
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="#E5E7EB" />
                      <rect width="100%" height="100%" fill="url(#gstCaptchaGrid)" opacity="0.95" />
                      
                      {/* Random noise streaks */}
                      <path d="M 10 38 L 160 10" stroke="#9CA3AF" strokeWidth="1" strokeDasharray="4,3" fill="none" />
                      
                      {/* CAPTCHA Text */}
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
                      
                      {/* Red slash across numbers matching screenshot */}
                      <path 
                        d="M 5 12 Q 70 30 165 24" 
                        stroke="#EF4444" 
                        strokeWidth="3.5" 
                        fill="none" 
                        strokeLinecap="round" 
                      />
                    </svg>
                  </div>

                  {/* Stacked Audio & Refresh Buttons on the right */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '38px',
                    border: '1px solid #718096',
                    background: '#FFFFFF'
                  }}>
                    {/* Audio speaker button */}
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

                    {/* Refresh CAPTCHA button */}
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

                {/* PROCEED Button matching Screenshot 2 */}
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
            {/* NEW REGISTRATION FORM FIELDS */}
            {/* ============================================================== */}
            {regMode === 'new' && (
              <form onSubmit={handleStep1Proceed}>
                
                {/* Field 1: I am a * ℹ */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    I am a <span style={{ color: '#E02020' }}>*</span>
                    <Info size={13} color="#2D2D2D" style={{ marginLeft: '4px', verticalAlign: 'middle', cursor: 'help' }} title="Select category of taxpayer" />
                  </label>
                  <select 
                    value={formData.userType} 
                    onChange={(e) => setFormData({ ...formData, userType: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: formErrors.userType ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      background: '#FFFFFF',
                      color: '#2D2D2D'
                    }}
                  >
                    <option value="Select">Select</option>
                    <option value="Taxpayer">Taxpayer</option>
                    <option value="Tax Deductor">Tax Deductor</option>
                    <option value="Tax Collector (e-Commerce)">Tax Collector (e-Commerce)</option>
                    <option value="GST Practitioner">GST Practitioner</option>
                    <option value="Non-Resident Taxable Person">Non-Resident Taxable Person</option>
                    <option value="United Nations Body">United Nations Body</option>
                    <option value="Consulate or Embassy of Foreign Country">Consulate or Embassy of Foreign Country</option>
                    <option value="Other Notified Person">Other Notified Person</option>
                  </select>
                  {formErrors.userType && <span style={{ color: '#DC2626', fontSize: '11px' }}>{formErrors.userType}</span>}
                </div>

                {/* Field 2: State/UT * */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    State/UT <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <select 
                    value={formData.state} 
                    onChange={handleStateChange}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: formErrors.state ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      background: '#FFFFFF',
                      color: '#2D2D2D'
                    }}
                  >
                    <option value="Select">Select</option>
                    {INDIAN_STATES.map(s => (
                      <option key={s.code} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                  {formErrors.state && <span style={{ color: '#DC2626', fontSize: '11px' }}>{formErrors.state}</span>}
                </div>

                {/* Field 3: District */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    District
                  </label>
                  <select 
                    value={formData.district} 
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '4px',
                      background: '#FFFFFF',
                      color: '#2D2D2D'
                    }}
                  >
                    <option value="">Select</option>
                    {districtList.map((d, i) => (
                      <option key={i} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                {/* Field 4: Legal Name of the Business (As mentioned in PAN) * */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Legal Name of the Business <span style={{ color: '#2C4E86', fontWeight: 400 }}>(As mentioned in PAN)</span> <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="Enter Legal Name of Business"
                    value={formData.legalName}
                    onChange={(e) => setFormData({ ...formData, legalName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: formErrors.legalName ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.legalName && <span style={{ color: '#DC2626', fontSize: '11px' }}>{formErrors.legalName}</span>}
                </div>

                {/* Field 5: Permanent Account Number (PAN) * */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Permanent Account Number (PAN) <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <input 
                    type="text" 
                    placeholder="Enter Permanent Account Number (PAN)"
                    maxLength={10}
                    value={formData.pan}
                    onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: formErrors.pan ? '1px solid #DC2626' : '1px solid #CBD5E1',
                      borderRadius: '4px',
                      textTransform: 'uppercase',
                      boxSizing: 'border-box'
                    }}
                  />
                  {formErrors.pan && <span style={{ color: '#DC2626', fontSize: '11px' }}>{formErrors.pan}</span>}
                </div>

                {/* Field 6: Email Address * */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Email Address <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <div style={{ display: 'flex' }}>
                    <div style={{
                      background: '#F1F5F9',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      borderTopLeftRadius: '4px',
                      borderBottomLeftRadius: '4px',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#64748B'
                    }}>
                      <Mail size={16} />
                    </div>
                    <input 
                      type="email" 
                      placeholder="Enter Email Address"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        fontSize: '13px',
                        border: formErrors.email ? '1px solid #DC2626' : '1px solid #CBD5E1',
                        borderTopRightRadius: '4px',
                        borderBottomRightRadius: '4px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Info size={11} color="#64748B" /> OTP will be sent to this Email Address
                  </div>
                  {formErrors.email && <span style={{ color: '#DC2626', fontSize: '11px' }}>{formErrors.email}</span>}
                </div>

                {/* Field 7: Mobile Number * */}
                <div style={{ marginBottom: '26px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Mobile Number <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <div style={{ display: 'flex' }}>
                    <div style={{
                      background: '#F1F5F9',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      borderTopLeftRadius: '4px',
                      borderBottomLeftRadius: '4px',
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
                      type="tel" 
                      placeholder="Enter Mobile Number"
                      maxLength={10}
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '') })}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        fontSize: '13px',
                        border: formErrors.mobile ? '1px solid #DC2626' : '1px solid #CBD5E1',
                        borderTopRightRadius: '4px',
                        borderBottomRightRadius: '4px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Info size={11} color="#64748B" /> Separate OTP will be sent to this mobile number
                  </div>
                  {formErrors.mobile && <span style={{ color: '#DC2626', fontSize: '11px' }}>{formErrors.mobile}</span>}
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
              {regMode === 'trn' 
                ? `Please enter the One Time Password (OTP) sent to ${trnData.email || 'your registered email address'}.`
                : 'Please enter the One Time Passwords (OTPs) sent to your Mobile Number and Email Address.'}
            </p>

            <form onSubmit={handleOtpProceed}>
              
              {/* Mobile OTP (for New Registration) */}
              {regMode === 'new' && (
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                    Mobile OTP <span style={{ color: '#E02020' }}>*</span>
                  </label>
                  <input 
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
              )}

              {/* Email OTP */}
              <div style={{ marginBottom: '26px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: '#2D2D2D', fontWeight: 600, marginBottom: '6px' }}>
                  Email OTP <span style={{ color: '#E02020' }}>*</span>
                </label>
                <input 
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
                  Sent to {regMode === 'trn' ? trnData.email : (formData.email || 'your email address')}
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
                  {loading ? 'VERIFYING...' : 'PROCEED'}
                </button>
              </div>

            </form>
          </div>
        )}

        {/* STEP 3: TRN Generated / Verified Success Screen */}
        {stepperStep === 3 && generatedTrnResult && (
          <div style={{
            background: '#FFFFFF',
            border: '0.5px solid #CBD5E1',
            borderRadius: '4px',
            maxWidth: '680px',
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
              {regMode === 'trn' ? 'TRN Application Retrieved' : 'Temporary Reference Number (TRN) Generated'}
            </h3>

            <p style={{ fontSize: '13px', color: '#475569', marginBottom: '24px' }}>
              {generatedTrnResult.message}
            </p>

            {/* TRN Highlight Box */}
            <div style={{
              background: '#F0FDF4',
              border: '2px dashed #86EFAC',
              borderRadius: '8px',
              padding: '20px',
              marginBottom: '24px'
            }}>
              <div style={{ fontSize: '12px', color: '#15803D', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
                Temporary Reference Number (TRN):
              </div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#166534', letterSpacing: '2px', fontFamily: 'monospace' }}>
                {generatedTrnResult.trn}
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '8px' }}>
                Valid till: <strong>{generatedTrnResult.validTill}</strong> (15 Days from generation)
              </div>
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
                  const demoPan = formData.pan || 'AABCR1234M';
                  const demoLegal = formData.legalName || 'RELIANCE LOGISTICS & INFRASTRUCTURE PVT LTD';
                  const newTp = {
                    username: formData.legalName || demoLegal,
                    gstin: `27${demoPan}1Z5`,
                    pan: demoPan,
                    legalName: demoLegal,
                    tradeName: demoLegal,
                    constitution: 'Private Limited Company',
                    taxpayerType: 'Regular',
                    stateCode: '27',
                    stateName: 'Maharashtra',
                    centerJurisdiction: 'Range I, Mumbai West Commissionerate',
                    stateJurisdiction: 'Ward 27, Andheri Division',
                    address: `Plot 100, Industrial Area, Mumbai, Maharashtra`,
                    pincode: '400001',
                    email: formData.email || trnData.email,
                    mobile: formData.mobile || '9820543210',
                    annualAggregateTurnover: 2500000,
                    natureOfBusiness: 'Wholesale Trade & Commercial Supply',
                    status: 'Active'
                  };
                  api.registerTaxpayer(newTp).then(saved => {
                    if (onRegistrationComplete) {
                      onRegistrationComplete(saved);
                    }
                  });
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
                PROCEED TO PART-B &amp; ACTIVATE
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
