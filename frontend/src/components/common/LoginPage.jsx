import React, { useState } from 'react';
import { Info, Volume2, RotateCw, Key } from 'lucide-react';
import NumericCaptchaBox, { generateNumericCaptchaCode } from './NumericCaptchaBox';
import { getRealtimeISTTimestamp } from '../../utils/dateTimeUtils';

export default function LoginPage({ taxpayers = [], onLoginSuccess, onNavigateHome, onNavigateRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [captchaCode, setCaptchaCode] = useState(() => generateNumericCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const refreshCaptcha = () => {
    setCaptchaCode(generateNumericCaptchaCode());
    setCaptchaInput('');
  };

  const handleUsernameChange = (e) => {
    const val = e.target.value;
    if (!username.trim() && val.trim()) {
      setCaptchaCode(generateNumericCaptchaCode());
      setCaptchaInput('');
    }
    setUsername(val);
  };

  const playCaptchaAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(captchaCode.split('').join(' '));
      utter.rate = 0.8;
      window.speechSynthesis.speak(utter);
    } else {
      alert(`Captcha audio: ${captchaCode.split('').join(' ')}`);
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Username is mandatory');
      return;
    }
    if (!password.trim()) {
      setError('Password is mandatory');
      return;
    }
    if (!captchaInput.trim()) {
      setError('Captcha is mandatory');
      return;
    }
    if (captchaInput.trim() !== captchaCode) {
      setError('Characters entered do not match with the image. Please try again.');
      refreshCaptcha();
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const trimmedUser = username.trim();
      let matched = taxpayers.find(t =>
        (t.gstin && t.gstin.toLowerCase() === trimmedUser.toLowerCase()) ||
        (t.pan && t.pan.toLowerCase() === trimmedUser.toLowerCase()) ||
        (t.legalName && t.legalName.toLowerCase() === trimmedUser.toLowerCase()) ||
        (t.tradeName && t.tradeName.toLowerCase() === trimmedUser.toLowerCase()) ||
        (trimmedUser.toLowerCase() === 'apex_tech' && t.gstin === '27AABCA1234F1Z8') ||
        (trimmedUser.toLowerCase() === 'bharat_retail' && t.gstin === '07ABCDE5678G1Z2') ||
        (trimmedUser.toLowerCase() === 'kalyan_sweets' && t.gstin === '29AADCK9988H1Z4') ||
        (trimmedUser.toLowerCase() === 'vanguard_tech' && t.gstin === '24AABCV5678K1Z3') ||
        (trimmedUser.toLowerCase() === 'sunrise_logistics' && t.gstin === '33AABCS8912M1Z7') ||
        (trimmedUser.toLowerCase() === 'royal_heritage' && t.gstin === '09AABCR3456N1Z1')
      );

      // If no exact match found, dynamically create or adopt taxpayer based on user input
      if (!matched) {
        const looksLikeGstin = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i.test(trimmedUser);
        const looksLikePan = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(trimmedUser);

        if (looksLikeGstin) {
          const gVal = trimmedUser.toUpperCase();
          matched = {
            id: `dyn-${Date.now()}`,
            gstin: gVal,
            pan: gVal.substring(2, 12),
            legalName: 'TAXPAYER ' + gVal.substring(2, 6),
            tradeName: 'TAXPAYER ' + gVal.substring(2, 6),
            stateCode: gVal.substring(0, 2),
            stateName: 'State ' + gVal.substring(0, 2),
            status: 'Active',
            taxpayerType: 'Regular',
            address: 'Registered Commercial Premises'
          };
        } else if (looksLikePan) {
          const pVal = trimmedUser.toUpperCase();
          matched = {
            id: `dyn-${Date.now()}`,
            gstin: `36${pVal}1ZY`,
            pan: pVal,
            legalName: 'TAXPAYER ' + pVal,
            tradeName: 'TAXPAYER ' + pVal,
            stateCode: '36',
            stateName: 'Telangana',
            status: 'Active',
            taxpayerType: 'Regular'
          };
        } else if (trimmedUser.toLowerCase().includes('apex') || trimmedUser.toLowerCase() === 'admin') {
          matched = {
            id: 'apex-global-tech',
            gstin: '27AABCA1234F1Z8',
            pan: 'AABCA1234F',
            legalName: 'Apex Global Tech Solutions Private Limited',
            tradeName: 'Apex Global Tech',
            constitution: 'Private Limited Company',
            regDate: '2017-07-01',
            status: 'Active',
            taxpayerType: 'Regular',
            stateCode: '27',
            stateName: 'Maharashtra',
            centerJurisdiction: 'Commissionerate Mumbai South, Division V, Range II',
            stateJurisdiction: 'Large Taxpayer Unit, LTU-1, Maharashtra',
            address: 'Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai - 400013',
            pincode: '400013',
            email: 'compliance@apextech.in',
            mobile: '9820012345',
            annualAggregateTurnover: 185000000.0,
            natureOfBusiness: 'IT Software Development & Digital Services'
          };
        } else if (trimmedUser.toLowerCase().includes('bharat')) {
          matched = {
            id: 'bharat-retail',
            gstin: '07ABCDE5678G1Z2',
            pan: 'ABCDE5678G',
            legalName: 'Bharat Retail Enterprises LLP',
            tradeName: 'Bharat Retail',
            constitution: 'Limited Liability Partnership',
            regDate: '2018-04-15',
            status: 'Active',
            taxpayerType: 'Regular',
            stateCode: '07',
            stateName: 'Delhi',
            centerJurisdiction: 'Delhi Central, Division 3, Range 14',
            stateJurisdiction: 'Ward 64, Zone 5, New Delhi',
            address: 'Shop 42-45, Connaught Place Outer Circle, New Delhi - 110001',
            pincode: '110001',
            email: 'accounts@bharatretail.com',
            mobile: '9811122334',
            annualAggregateTurnover: 32000000.0
          };
        } else if (trimmedUser.toLowerCase().includes('kalyan')) {
          matched = {
            id: 'kalyan-sweets',
            gstin: '29AADCK9988H1Z4',
            pan: 'AADCK9988H',
            legalName: 'Kalyan Sweets and Traders',
            tradeName: 'Kalyan Sweets',
            constitution: 'Proprietorship',
            regDate: '2019-08-20',
            status: 'Active',
            taxpayerType: 'Regular',
            stateCode: '29',
            stateName: 'Karnataka',
            centerJurisdiction: 'Bengaluru South, Division 4, Range 8',
            stateJurisdiction: 'LGSTO 045, Bengaluru',
            address: 'No. 88, Commercial Street, Tasker Town, Shivajinagar, Bengaluru - 560001',
            pincode: '560001',
            email: 'contact@kalyansweets.in',
            mobile: '9845098765',
            annualAggregateTurnover: 12500000.0,
            natureOfBusiness: 'Retail & Wholesale Food Products'
          };
        } else if (trimmedUser.toLowerCase().includes('vanguard')) {
          matched = {
            id: 'vanguard-tech',
            gstin: '24AABCV5678K1Z3',
            pan: 'AABCV5678K',
            legalName: 'Vanguard Electronics & Infotech Private Limited',
            tradeName: 'Vanguard Electronics',
            constitution: 'Private Limited Company',
            regDate: '2021-04-10',
            status: 'Active',
            taxpayerType: 'Regular',
            stateCode: '24',
            stateName: 'Gujarat',
            centerJurisdiction: 'Ahmedabad South, Division 2, Range 5',
            stateJurisdiction: 'Ghatak 14, Ahmedabad',
            address: 'Plot 45-46, Electronics Zone, GIDC Gandhinagar, Gujarat - 382028',
            pincode: '382028',
            email: 'finance@vanguardtech.in',
            mobile: '9825012345',
            annualAggregateTurnover: 45000000.0,
            natureOfBusiness: 'Manufacturer & Service Provider of Electronics & Software'
          };
        } else if (trimmedUser.toLowerCase().includes('sunrise')) {
          matched = {
            id: 'sunrise-logistics',
            gstin: '33AABCS8912M1Z7',
            pan: 'AABCS8912M',
            legalName: 'Sunrise Logistics & Supply Chain LLP',
            tradeName: 'Sunrise Logistics',
            constitution: 'Limited Liability Partnership',
            regDate: '2020-09-15',
            status: 'Active',
            taxpayerType: 'Regular',
            stateCode: '33',
            stateName: 'Tamil Nadu',
            centerJurisdiction: 'Chennai Central, Division 1, Range 3',
            stateJurisdiction: 'Assessment Circle, Chennai North',
            address: 'SF No. 102, Guindy Industrial Estate, Guindy, Chennai, Tamil Nadu - 600032',
            pincode: '600032',
            email: 'accounts@sunriselogistics.in',
            mobile: '9840123456',
            annualAggregateTurnover: 28000000.0,
            natureOfBusiness: 'Logistics, Warehousing and Freight Transport'
          };
        } else if (trimmedUser.toLowerCase().includes('royal')) {
          matched = {
            id: 'royal-heritage',
            gstin: '09AABCR3456N1Z1',
            pan: 'AABCR3456N',
            legalName: 'Royal Heritage Hospitality & Foods',
            tradeName: 'Royal Heritage Foods',
            constitution: 'Partnership',
            regDate: '2022-01-20',
            status: 'Active',
            taxpayerType: 'Regular',
            stateCode: '09',
            stateName: 'Uttar Pradesh',
            centerJurisdiction: 'Lucknow Central, Division 4, Range 2',
            stateJurisdiction: 'Sector 5 Circle, Lucknow',
            address: '14/3, Gomti Nagar Extension, Lucknow, Uttar Pradesh - 226010',
            pincode: '226010',
            email: 'info@royalheritagefoods.in',
            mobile: '9839012345',
            annualAggregateTurnover: 18000000.0,
            natureOfBusiness: 'Hospitality, Catering and Food Processing'
          };
        } else if (trimmedUser.toLowerCase() !== 'user' && trimmedUser.length > 2) {
          // Dynamic custom name entered by user!
          const cleanName = trimmedUser.toUpperCase();
          const cleanPan = (cleanName.replace(/[^A-Z]/g, '') + 'ABCDE1234F').substring(0, 10);
          matched = {
            id: `dyn-${Date.now()}`,
            gstin: `27${cleanPan}1Z5`,
            pan: cleanPan,
            legalName: cleanName,
            tradeName: cleanName,
            stateCode: '27',
            stateName: 'Maharashtra',
            status: 'Active',
            taxpayerType: 'Regular',
            address: 'Principal Business Address, Mumbai'
          };
        } else {
          // Default to first taxpayer in system
          matched = taxpayers.length > 0 ? { ...taxpayers[0] } : {
            gstin: '27AABCA1234F1Z8',
            pan: 'AABCA1234F',
            legalName: 'Apex Global Tech Solutions Private Limited',
            tradeName: 'Apex Global Tech',
            constitution: 'Private Limited Company',
            stateCode: '27',
            stateName: 'Maharashtra',
            status: 'Active',
            taxpayerType: 'Regular'
          };
        }
      }

      // Dynamic real-time login timestamp in IST and IP
      const dynamicTimestamp = getRealtimeISTTimestamp(true);
      try {
        sessionStorage.setItem('gst_last_login_time', dynamicTimestamp);
      } catch {}

      const sessionTaxpayer = {
        ...matched,
        lastLogin: dynamicTimestamp,
        loginIp: '49.205.106.118'
      };

      setLoading(false);
      onLoginSuccess(sessionTaxpayer);
    }, 250);
  };

  return (
    <div style={{ background: '#F0F3F7', minHeight: '82vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>

      {/* Breadcrumb matching Screenshot: Home > Login directly beneath navigation */}
      <div className="container" style={{ padding: '12px 15px 14px 15px', fontSize: '13px' }}>
        <span
          onClick={onNavigateHome}
          style={{ color: '#2C4E86', cursor: 'pointer', fontWeight: 500 }}
        >
          Home
        </span>
        <span style={{ margin: '0 6px', color: '#94A3B8' }}>&gt;</span>
        <span style={{ color: '#475569' }}>Login</span>
      </div>

      <div className="container" style={{ padding: '0 15px 45px 15px' }}>

        {/* Main Login Card matching Screenshot */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '3px',
          maxWidth: '580px',
          margin: '0 auto',
          padding: '24px 36px 30px 36px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
        }}>

          {/* Card Title */}
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#2D3748', margin: '0 0 10px 0' }}>
            Login
          </h2>

          {/* Thin horizontal divider */}
          <div style={{ height: '1px', background: '#E2E8F0', width: '100%', marginBottom: '8px' }} />

          {/* Mandatory Indicator Right-Aligned matching Screenshot */}
          <div style={{ textAlign: 'right', fontSize: '13px', color: '#334155', marginBottom: '18px' }}>
            <span style={{ color: '#E02020', fontWeight: 'bold', marginRight: '3px' }}>•</span>indicates mandatory fields
          </div>

          {error && (
            <div style={{ background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '8px 12px', borderRadius: '3px', fontSize: '13px', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLoginSubmit}>

            {/* Field 1: Username• matching Screenshot */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#334155', fontWeight: 600, marginBottom: '6px' }}>
                Username <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
              </label>
              <input
                type="text"
                placeholder="Enter Username"
                value={username}
                onChange={handleUsernameChange}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '14px',
                  border: '1px solid #66AFE9',
                  boxShadow: '0 0 7px rgba(102, 175, 233, 0.5)',
                  borderRadius: '3px',
                  color: '#1E293B',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Field 2: Password• matching Screenshot */}
            <div style={{ marginBottom: '22px' }}>
              <label style={{ display: 'block', fontSize: '13px', color: '#334155', fontWeight: 600, marginBottom: '6px' }}>
                Password <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
              </label>
              <input
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '14px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  color: '#1E293B',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Field 3: Captcha - Displays only when username is typed */}
            {username.trim().length > 0 && (
              <div style={{
                marginBottom: '22px',
                animation: 'gstFadeInSlide 0.25s ease-out'
              }}>
                <label style={{ display: 'block', fontSize: '13px', color: '#334155', fontWeight: 600, marginBottom: '6px' }}>
                  Type the characters you see in the image below <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                </label>

                <input
                  type="text"
                  placeholder="Enter Characters shown below"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  maxLength={6}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    fontSize: '14px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '3px',
                    color: '#1E293B',
                    outline: 'none',
                    marginBottom: '10px',
                    boxSizing: 'border-box'
                  }}
                />

                {/* Visual Numerical Captcha Display matching official portal */}
                <NumericCaptchaBox
                  code={captchaCode}
                  onRefresh={refreshCaptcha}
                  onAutoFill={(c) => setCaptchaInput(c)}
                />
              </div>
            )}

            {/* Action Button: LOGIN (Left aligned, compact navy button matching Screenshot) */}
            <div style={{ marginBottom: '22px' }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  background: '#2C4E86',
                  color: '#FFFFFF',
                  border: '1px solid #204170',
                  borderRadius: '3px',
                  padding: '8px 26px',
                  fontSize: '13px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
              >
                {loading ? 'LOGGING IN...' : 'LOGIN'}
              </button>
            </div>

            {/* Links Row: Forgot Username (Left) & Forgot Password (Right) matching Screenshot */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
              <a
                href="#forgot-username"
                onClick={(e) => { e.preventDefault(); alert('Username recovery details have been dispatched to registered mobile/email.'); }}
                style={{ color: '#2563EB', fontSize: '13px', textDecoration: 'none', fontWeight: 500 }}
              >
                Forgot Username
              </a>

              <a
                href="#forgot-password"
                onClick={(e) => { e.preventDefault(); alert('Password reset link dispatched to registered mobile/email.'); }}
                style={{ color: '#2563EB', fontSize: '13px', textDecoration: 'none', fontWeight: 500 }}
              >
                Forgot Password
              </a>
            </div>

            {/* First time login notice matching Screenshot */}
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5, display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
              <Info size={15} color="#334155" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                <strong>First time login:</strong> If you are logging in for the first time, click{' '}
                <span
                  onClick={onNavigateRegister}
                  style={{ color: '#2563EB', textDecoration: 'underline', cursor: 'pointer', fontWeight: 500 }}
                >
                  here
                </span>{' '}
                to log in.
              </span>
            </div>

          </form>

        </div>

        {/* Quick Demo Taxpayer Accounts Card */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '3px',
          maxWidth: '580px',
          margin: '18px auto 0 auto',
          padding: '18px 24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          border: '1px solid #E2E8F0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Key size={16} color="#1E427B" />
            <h3 style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: '#1E427B' }}>
              Fresh Demo Taxpayer Credentials (Click Any to Auto-Fill & Test)
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div
              onClick={() => {
                setUsername('apex_tech');
                setPassword('Password@123');
                setCaptchaInput(captchaCode);
                setError('');
              }}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 14px',
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1E427B'; e.currentTarget.style.background = '#EFF6FF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                  Apex Global Tech Solutions Private Limited
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  GSTIN: <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E427B' }}>27AABCA1234F1Z8</span> | User: <span style={{ fontFamily: 'monospace' }}>apex_tech</span>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: '#1E427B', fontWeight: 600, background: '#DBEAFE', padding: '4px 10px', borderRadius: '3px' }}>
                Auto-Fill
              </span>
            </div>

            <div
              onClick={() => {
                setUsername('bharat_retail');
                setPassword('Password@123');
                setCaptchaInput(captchaCode);
                setError('');
              }}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 14px',
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1E427B'; e.currentTarget.style.background = '#EFF6FF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                  Bharat Retail Enterprises LLP
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  GSTIN: <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E427B' }}>07ABCDE5678G1Z2</span> | User: <span style={{ fontFamily: 'monospace' }}>bharat_retail</span>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: '#1E427B', fontWeight: 600, background: '#DBEAFE', padding: '4px 10px', borderRadius: '3px' }}>
                Auto-Fill
              </span>
            </div>

            <div
              onClick={() => {
                setUsername('kalyan_sweets');
                setPassword('Password@123');
                setCaptchaInput(captchaCode);
                setError('');
              }}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 14px',
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1E427B'; e.currentTarget.style.background = '#EFF6FF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                  Kalyan Sweets and Traders
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  GSTIN: <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E427B' }}>29AADCK9988H1Z4</span> | User: <span style={{ fontFamily: 'monospace' }}>kalyan_sweets</span>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: '#1E427B', fontWeight: 600, background: '#DBEAFE', padding: '4px 10px', borderRadius: '3px' }}>
                Auto-Fill
              </span>
            </div>

            <div
              onClick={() => {
                setUsername('vanguard_tech');
                setPassword('Password@123');
                setCaptchaInput(captchaCode);
                setError('');
              }}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 14px',
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1E427B'; e.currentTarget.style.background = '#EFF6FF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                  Vanguard Electronics & Infotech Private Limited
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  GSTIN: <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E427B' }}>24AABCV5678K1Z3</span> | User: <span style={{ fontFamily: 'monospace' }}>vanguard_tech</span>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: '#1E427B', fontWeight: 600, background: '#DBEAFE', padding: '4px 10px', borderRadius: '3px' }}>
                Auto-Fill
              </span>
            </div>

            <div
              onClick={() => {
                setUsername('sunrise_logistics');
                setPassword('Password@123');
                setCaptchaInput(captchaCode);
                setError('');
              }}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 14px',
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1E427B'; e.currentTarget.style.background = '#EFF6FF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                  Sunrise Logistics & Supply Chain LLP
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  GSTIN: <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E427B' }}>33AABCS8912M1Z7</span> | User: <span style={{ fontFamily: 'monospace' }}>sunrise_logistics</span>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: '#1E427B', fontWeight: 600, background: '#DBEAFE', padding: '4px 10px', borderRadius: '3px' }}>
                Auto-Fill
              </span>
            </div>

            <div
              onClick={() => {
                setUsername('royal_heritage');
                setPassword('Password@123');
                setCaptchaInput(captchaCode);
                setError('');
              }}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 14px',
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1E427B'; e.currentTarget.style.background = '#EFF6FF'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.background = '#F8FAFC'; }}
            >
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                  Royal Heritage Hospitality & Foods
                </div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  GSTIN: <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E427B' }}>09AABCR3456N1Z1</span> | User: <span style={{ fontFamily: 'monospace' }}>royal_heritage</span>
                </div>
              </div>
              <span style={{ fontSize: '12px', color: '#1E427B', fontWeight: 600, background: '#DBEAFE', padding: '4px 10px', borderRadius: '3px' }}>
                Auto-Fill
              </span>
            </div>
          </div>

          <div style={{ marginTop: '12px', fontSize: '12px', color: '#64748B', textAlign: 'center' }}>
            Password for all accounts: <code style={{ background: '#F1F5F9', padding: '2px 6px', borderRadius: '3px', color: '#1E293B', fontWeight: 600 }}>Password@123</code>
          </div>
        </div>

      </div>

    </div>
  );
}
