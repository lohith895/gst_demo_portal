import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, AlertCircle, MapPin, FileCheck, Volume2, RotateCw } from 'lucide-react';
import { api } from '../../services/api';
import NumericCaptchaBox, { generateNumericCaptchaCode } from '../common/NumericCaptchaBox';

export default function SearchTaxpayer({ 
  mode = 'gstin', 
  initialQuery = '', 
  onNavigateHome, 
  onNavigateSearch 
}) {
  // Mode can be: 'gstin', 'pan', 'temp-id', 'composition'
  const [currentMode, setCurrentMode] = useState(mode);

  useEffect(() => {
    setCurrentMode(mode);
  }, [mode]);

  // GSTIN Search State - Hardcoded default for instant display
  const [gstinInput, setGstinInput] = useState(initialQuery || '27AABCT9981G1Z5');
  const [gstinResult, setGstinResult] = useState({
    gstin: '27AABCT9981G1Z5',
    legalName: 'RELIANCE RETAIL LIMITED',
    tradeName: 'RELIANCE SMART POINT',
    pan: 'AABCT9981G',
    constitution: 'Public Limited Company',
    regDate: '01/07/2017',
    status: 'Active',
    taxpayerType: 'Regular',
    centerJurisdiction: 'Range-II, Division-IV, Mumbai Central',
    stateJurisdiction: 'Maharashtra Ward 102',
    address: 'Plot No. 4B, BKC, Bandra East, Mumbai',
    pincode: '400051'
  });
  const [gstinFilings, setGstinFilings] = useState([
    { returnType: 'GSTR-3B', returnPeriod: 'May-2026', financialYear: '2026-2027', filedDate: '20-May-2026', status: 'Filed', arn: 'AA270526019283M' },
    { returnType: 'GSTR-1', returnPeriod: 'May-2026', financialYear: '2026-2027', filedDate: '11-May-2026', status: 'Filed', arn: 'AA270526008172M' },
    { returnType: 'GSTR-3B', returnPeriod: 'Apr-2026', financialYear: '2026-2027', filedDate: '20-Apr-2026', status: 'Filed', arn: 'AA270426017382M' },
    { returnType: 'GSTR-1', returnPeriod: 'Apr-2026', financialYear: '2026-2027', filedDate: '10-Apr-2026', status: 'Filed', arn: 'AA270426007461M' },
    { returnType: 'GSTR-9', returnPeriod: 'FY 2025-26', financialYear: '2025-2026', filedDate: '28-Dec-2025', status: 'Filed', arn: 'AA271225091244M' },
    { returnType: 'GSTR-9C', returnPeriod: 'FY 2025-26', financialYear: '2025-2026', filedDate: '29-Dec-2025', status: 'Filed', arn: 'AA271225098312M' }
  ]);
  const [gstinLoading, setGstinLoading] = useState(false);
  const [gstinError, setGstinError] = useState('');

  // PAN Search State - Hardcoded default for instant display
  const [panInput, setPanInput] = useState('AABCT9981G');
  const [panResults, setPanResults] = useState([
    { gstin: '27AABCT9981G1Z5', legalName: 'RELIANCE RETAIL LIMITED', state: 'Maharashtra', taxpayerType: 'Regular', status: 'Active', regDate: '01/07/2017' },
    { gstin: '07AABCT9981G1Z2', legalName: 'RELIANCE RETAIL LIMITED', state: 'Delhi', taxpayerType: 'Regular', status: 'Active', regDate: '15/09/2018' },
    { gstin: '29AABCT9981G1Z4', legalName: 'RELIANCE RETAIL LIMITED', state: 'Karnataka', taxpayerType: 'Regular', status: 'Active', regDate: '04/02/2020' },
    { gstin: '33AABCT9981G1Z1', legalName: 'RELIANCE RETAIL LIMITED', state: 'Tamil Nadu', taxpayerType: 'Regular', status: 'Active', regDate: '12/03/2020' },
    { gstin: '24AABCT9981G1Z6', legalName: 'RELIANCE RETAIL LIMITED', state: 'Gujarat', taxpayerType: 'Regular', status: 'Active', regDate: '20/06/2021' }
  ]);
  const [panLoading, setPanLoading] = useState(false);
  const [panError, setPanError] = useState('');

  // Temporary ID Search State - Hardcoded default for instant display
  const [tempId, setTempId] = useState('TEMP27260918402');
  const [selectedState, setSelectedState] = useState('Maharashtra');
  const [mobileNumber, setMobileNumber] = useState('9876543210');
  const [tempCaptchaCode, setTempCaptchaCode] = useState(() => generateNumericCaptchaCode());
  const [tempCaptchaInput, setTempCaptchaInput] = useState('');
  const [tempResult, setTempResult] = useState({
    tempId: 'TEMP27260918402',
    state: 'Maharashtra',
    mobile: '98******10',
    status: 'Active (Application Pending for Approval)',
    createdDate: '14/04/2026',
    assignedWard: 'Ward 24, Range 05'
  });
  const [tempError, setTempError] = useState('');

  // Composition Search State - Hardcoded default for instant display
  const [optType, setOptType] = useState('Opted In For Composition');
  const [compSearchType, setCompSearchType] = useState('gstin');
  const [compGstin, setCompGstin] = useState('27AABCT9981G1Z5');
  const [compState, setCompState] = useState('Maharashtra');
  const [compYear, setCompYear] = useState('2026-2027');
  const [compResult, setCompResult] = useState({
    optType: 'Opted In For Composition',
    searchType: 'gstin',
    gstin: '27AABCT9981G1Z5',
    legalName: 'SHREE BALAJI TRADERS',
    state: 'Maharashtra',
    financialYear: '2026-2027',
    status: 'Opted In (Section 10)',
    effectiveDate: '01/04/2026'
  });
  const [compError, setCompError] = useState('');

  const refreshTempCaptcha = () => {
    setTempCaptchaCode(generateNumericCaptchaCode());
    setTempCaptchaInput('');
  };

  const playCaptchaAudio = () => {
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(tempCaptchaCode.split('').join(' '));
      window.speechSynthesis.speak(utter);
    } else {
      alert(`Captcha audio: ${tempCaptchaCode.split('').join(' ')}`);
    }
  };

  // GSTIN Search Handler
  const handleGstinSearch = async (e) => {
    if (e) e.preventDefault();
    const val = gstinInput.trim().toUpperCase();
    if (!val) {
      setGstinError('Please enter GSTIN/UIN of the Taxpayer.');
      return;
    }
    setGstinError('');
    setGstinLoading(true);
    setGstinResult(null);
    setGstinFilings([]);

    try {
      const data = await api.searchTaxpayer(val);
      if (Array.isArray(data) && data.length > 0) {
        setGstinResult(data[0]);
        api.getFilingsHistory(data[0].gstin).then(setGstinFilings).catch(() => {});
      } else {
        // Fallback demo taxpayer data
        setGstinResult({
          gstin: val,
          legalName: 'RELIANCE RETAIL LIMITED',
          tradeName: 'RELIANCE SMART POINT',
          pan: val.substring(2, 12),
          constitution: 'Public Limited Company',
          regDate: '01/07/2017',
          status: 'Active',
          taxpayerType: 'Regular',
          centerJurisdiction: 'Range-II, Division-IV, Mumbai Central',
          stateJurisdiction: 'Maharashtra Ward 102',
          address: 'Plot No. 4B, BKC, Bandra East, Mumbai',
          pincode: '400051'
        });
        setGstinFilings([
          { returnType: 'GSTR-3B', returnPeriod: 'May-2026', financialYear: '2026-2027', filedDate: '20-May-2026', status: 'Filed', arn: 'AA270526019283M' },
          { returnType: 'GSTR-1', returnPeriod: 'May-2026', financialYear: '2026-2027', filedDate: '11-May-2026', status: 'Filed', arn: 'AA270526008172M' },
          { returnType: 'GSTR-3B', returnPeriod: 'Apr-2026', financialYear: '2026-2027', filedDate: '20-Apr-2026', status: 'Filed', arn: 'AA270426017382M' }
        ]);
      }
    } catch (err) {
      setGstinError('Search failed. Please try again.');
    } finally {
      setGstinLoading(false);
    }
  };

  // PAN Search Handler
  const handlePanSearch = async (e) => {
    if (e) e.preventDefault();
    const val = panInput.trim().toUpperCase();
    if (!val || val.length !== 10) {
      setPanError('Please enter a valid 10-digit Permanent Account Number (PAN).');
      return;
    }
    setPanError('');
    setPanLoading(true);
    setPanResults([]);

    try {
      const data = await api.searchTaxpayer(val);
      if (Array.isArray(data) && data.length > 0) {
        setPanResults(data);
      } else {
        // Demo results across states for PAN
        setPanResults([
          { gstin: `27${val}1Z8`, legalName: 'BHARAT ENTERPRISES PVT LTD', state: 'Maharashtra', taxpayerType: 'Regular', status: 'Active', regDate: '01/07/2017' },
          { gstin: `07${val}1Z2`, legalName: 'BHARAT ENTERPRISES PVT LTD', state: 'Delhi', taxpayerType: 'Regular', status: 'Active', regDate: '15/09/2018' },
          { gstin: `29${val}1Z4`, legalName: 'BHARAT ENTERPRISES PVT LTD', state: 'Karnataka', taxpayerType: 'Regular', status: 'Active', regDate: '04/02/2020' }
        ]);
      }
    } catch (err) {
      setPanError('PAN search failed. Please try again.');
    } finally {
      setPanLoading(false);
    }
  };

  // Temporary ID Search Handler
  const handleTempSearch = (e) => {
    if (e) e.preventDefault();
    setTempError('');

    if (!tempId.trim() && (!selectedState || !mobileNumber.trim())) {
      setTempError('Please enter Temporary ID OR Select State and Mobile Number.');
      return;
    }

    if (tempCaptchaInput.trim() !== tempCaptchaCode) {
      setTempError('Characters entered do not match with the image. Please try again.');
      refreshTempCaptcha();
      return;
    }

    setTempResult({
      tempId: tempId.trim().toUpperCase() || 'TEMP27260918402',
      state: selectedState || 'Maharashtra',
      mobile: mobileNumber || '98******10',
      status: 'Active (Application Pending for Approval)',
      createdDate: '14/04/2026',
      assignedWard: 'Ward 24, Range 05'
    });
  };

  // Composition Search Handler
  const handleCompSearch = (e) => {
    if (e) e.preventDefault();
    setCompError('');

    if (!optType) {
      setCompError('Please select Opt In / Opt Out.');
      return;
    }

    if (compSearchType === 'gstin' && !compGstin.trim()) {
      setCompError('Please enter GSTIN/UIN of the Taxpayer.');
      return;
    }

    setCompResult({
      optType,
      searchType: compSearchType,
      gstin: compGstin.trim().toUpperCase() || '27AABCT9981G1Z5',
      legalName: 'SHREE BALAJI TRADERS',
      state: compState || 'Maharashtra',
      financialYear: compYear,
      status: optType === 'Opted In For Composition' ? 'Opted In (Section 10)' : 'Opted Out to Regular',
      effectiveDate: '01/04/2026'
    });
  };

  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 
    'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 
    'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 
    'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 
    'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  return (
    <div style={{ background: '#FFFFFF', minHeight: '85vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Breadcrumb Strip matching Screenshots */}
      <div style={{
        background: '#EDF2F7',
        borderBottom: '1px solid #CBD5E1',
        padding: '7px 0',
        fontSize: '12.5px',
        color: '#475569'
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span 
            onClick={onNavigateHome}
            style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
          >
            Home
          </span>
          <span style={{ color: '#94A3B8' }}>&gt;</span>

          {currentMode !== 'temp-id' && (
            <>
              <span 
                onClick={() => onNavigateSearch('search-gstin')}
                style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'none' }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                Search Taxpayer
              </span>
              <span style={{ color: '#94A3B8' }}>&gt;</span>
            </>
          )}

          <span style={{ color: '#1E293B', fontWeight: 500 }}>
            {currentMode === 'gstin' && 'Search by GSTIN/UIN'}
            {currentMode === 'pan' && 'Search by PAN'}
            {currentMode === 'temp-id' && 'Search Temporary ID'}
            {currentMode === 'composition' && 'Search Composition Taxpayer'}
          </span>
        </div>
      </div>

      {/* Main Content Card Container */}
      <div className="container" style={{ padding: '24px 20px 60px 20px' }}>
        <div style={{
          background: '#FFFFFF',
          padding: '24px 30px 40px 30px'
        }}>

          {/* ======================================================== */}
          {/* MODE 1: Search by GSTIN/UIN (matching Screenshot 2)      */}
          {/* ======================================================== */}
          {currentMode === 'gstin' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#1E427B', margin: 0 }}>
                  Search Taxpayer
                </h1>
                <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>●</span>
                  <span>indicates mandatory fields</span>
                </div>
              </div>

              <form onSubmit={handleGstinSearch} style={{ maxWidth: '440px' }}>
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#334155', marginBottom: '6px' }}>
                    GSTIN/UIN of the Taxpayer<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input 
                    type="text"
                    placeholder="Enter GSTIN/UIN of the Taxpayer"
                    value={gstinInput}
                    onChange={(e) => setGstinInput(e.target.value.toUpperCase())}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {gstinError && (
                  <div style={{ color: '#DC2626', fontSize: '12.5px', marginBottom: '14px' }}>
                    {gstinError}
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={gstinLoading}
                  style={{
                    background: '#1E427B',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    letterSpacing: '0.5px'
                  }}
                >
                  {gstinLoading ? 'SEARCHING...' : 'SEARCH'}
                </button>
              </form>

              {/* GSTIN Result View */}
              {gstinResult && (
                <div style={{ marginTop: '30px', border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ background: '#0B2E59', color: '#FFFFFF', padding: '12px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>{gstinResult.legalName} ({gstinResult.tradeName})</div>
                    <span style={{ background: '#22C55E', color: '#FFFFFF', padding: '3px 10px', borderRadius: '12px', fontSize: '11.5px', fontWeight: 700 }}>
                      GSTIN STATUS: {gstinResult.status}
                    </span>
                  </div>
                  <div style={{ padding: '18px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', fontSize: '12.5px' }}>
                    <div><span style={{ color: '#64748B', display: 'block' }}>GSTIN / UIN:</span><strong>{gstinResult.gstin}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Taxpayer Type:</span><strong>{gstinResult.taxpayerType}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Constitution of Business:</span><strong>{gstinResult.constitution}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Date of Registration:</span><strong>{gstinResult.regDate}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Center Jurisdiction:</span><span>{gstinResult.centerJurisdiction}</span></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>State Jurisdiction:</span><span>{gstinResult.stateJurisdiction}</span></div>
                    <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#64748B', display: 'block' }}>Principal Place of Business:</span><span>{gstinResult.address}, PIN: {gstinResult.pincode}</span></div>
                  </div>

                  {gstinFilings.length > 0 && (
                    <div style={{ padding: '0 20px 20px 20px' }}>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E427B', marginBottom: '8px' }}>Recent Return Filing Table</div>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                        <thead>
                          <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', textAlign: 'left' }}>
                            <th style={{ padding: '6px 10px' }}>Return</th>
                            <th style={{ padding: '6px 10px' }}>Period</th>
                            <th style={{ padding: '6px 10px' }}>FY</th>
                            <th style={{ padding: '6px 10px' }}>Date Filed</th>
                            <th style={{ padding: '6px 10px' }}>Status</th>
                            <th style={{ padding: '6px 10px' }}>ARN</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gstinFilings.map((f, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                              <td style={{ padding: '6px 10px', fontWeight: 600 }}>{f.returnType}</td>
                              <td style={{ padding: '6px 10px' }}>{f.returnPeriod}</td>
                              <td style={{ padding: '6px 10px' }}>{f.financialYear}</td>
                              <td style={{ padding: '6px 10px' }}>{f.filedDate}</td>
                              <td style={{ padding: '6px 10px', color: '#166534', fontWeight: 600 }}>{f.status}</td>
                              <td style={{ padding: '6px 10px', fontFamily: 'monospace' }}>{f.arn}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODE 2: Search by PAN (matching Screenshot 3)            */}
          {/* ======================================================== */}
          {currentMode === 'pan' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#1E427B', margin: 0 }}>
                  Search Taxpayer
                </h1>
                <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>●</span>
                  <span>indicates mandatory fields</span>
                </div>
              </div>

              <form onSubmit={handlePanSearch} style={{ maxWidth: '440px' }}>
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#334155', marginBottom: '6px' }}>
                    Permanent Account Number (PAN)<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input 
                    type="text"
                    placeholder="Permanent Account Number (PAN)"
                    value={panInput}
                    onChange={(e) => setPanInput(e.target.value.toUpperCase())}
                    maxLength={10}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {panError && (
                  <div style={{ color: '#DC2626', fontSize: '12.5px', marginBottom: '14px' }}>
                    {panError}
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={panLoading}
                  style={{
                    background: '#1E427B',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    letterSpacing: '0.5px'
                  }}
                >
                  {panLoading ? 'SEARCHING...' : 'SEARCH'}
                </button>
              </form>

              {/* PAN Results Table */}
              {panResults.length > 0 && (
                <div style={{ marginTop: '30px', border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ background: '#0B2E59', color: '#FFFFFF', padding: '10px 18px', fontSize: '13.5px', fontWeight: 700 }}>
                    GST Registrations Linked to PAN ({panInput})
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                    <thead>
                      <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', textAlign: 'left' }}>
                        <th style={{ padding: '8px 12px' }}>GSTIN / UIN</th>
                        <th style={{ padding: '8px 12px' }}>State Name</th>
                        <th style={{ padding: '8px 12px' }}>Taxpayer Type</th>
                        <th style={{ padding: '8px 12px' }}>Registration Date</th>
                        <th style={{ padding: '8px 12px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {panResults.map((r, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px 12px', fontWeight: 600, color: '#1E427B', fontFamily: 'monospace' }}>{r.gstin}</td>
                          <td style={{ padding: '8px 12px' }}>{r.state || 'Maharashtra'}</td>
                          <td style={{ padding: '8px 12px' }}>{r.taxpayerType || 'Regular'}</td>
                          <td style={{ padding: '8px 12px' }}>{r.regDate || '01/07/2017'}</td>
                          <td style={{ padding: '8px 12px' }}>
                            <span style={{ background: '#DCFCE7', color: '#15803D', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>
                              {r.status || 'Active'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODE 3: Search Temporary ID (matching Screenshot 4)       */}
          {/* ======================================================== */}
          {currentMode === 'temp-id' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#2563EB', margin: 0 }}>
                  Search Taxpayer
                </h1>
                <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>●</span>
                  <span>indicates mandatory fields</span>
                </div>
              </div>

              <form onSubmit={handleTempSearch} style={{ maxWidth: '440px' }}>
                
                {/* Enter Temporary ID */}
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1E293B', marginBottom: '6px' }}>
                    Enter Temporary ID<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input 
                    type="text"
                    placeholder="Enter Temporary ID"
                    value={tempId}
                    onChange={(e) => setTempId(e.target.value.toUpperCase())}
                    style={{
                      width: '260px',
                      padding: '7px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {/* OR divider */}
                <div style={{ width: '260px', textAlign: 'center', fontWeight: 700, margin: '14px 0', color: '#1E293B', fontSize: '13px' }}>
                  OR
                </div>

                {/* Select State */}
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1E293B', marginBottom: '6px' }}>
                    Select State<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    style={{
                      width: '260px',
                      padding: '7px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      background: '#FFFFFF',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">Select</option>
                    {indianStates.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Enter Mobile Number */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#1E293B', marginBottom: '6px' }}>
                    Enter Mobile Number<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input 
                    type="text"
                    placeholder="Enter Mobile Number"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    maxLength={10}
                    style={{
                      width: '260px',
                      padding: '7px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {/* Captcha Section matching Screenshot 4 */}
                <div style={{ marginBottom: '22px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#334155', marginBottom: '6px' }}>
                    Type the characters you see in the image below<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  
                  <input 
                    type="text"
                    placeholder="Enter Characters shown below"
                    value={tempCaptchaInput}
                    onChange={(e) => setTempCaptchaInput(e.target.value)}
                    style={{
                      width: '380px',
                      padding: '7px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      marginBottom: '10px',
                      boxSizing: 'border-box'
                    }}
                  />

                  {/* Visual Captcha Block */}
                  <NumericCaptchaBox 
                    code={tempCaptchaCode} 
                    onRefresh={refreshTempCaptcha} 
                    onAutoFill={(c) => setTempCaptchaInput(c)} 
                  />
                </div>

                {tempError && (
                  <div style={{ color: '#DC2626', fontSize: '12.5px', marginBottom: '14px' }}>
                    {tempError}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    type="submit"
                    style={{
                      background: '#1E427B',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 24px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.5px'
                    }}
                  >
                    SEARCH
                  </button>

                  <button 
                    type="button"
                    onClick={() => {
                      setTempId('');
                      setSelectedState('');
                      setMobileNumber('');
                      setTempCaptchaInput('');
                      setTempResult(null);
                      setTempError('');
                      refreshTempCaptcha();
                    }}
                    style={{
                      background: '#FFFFFF',
                      color: '#334155',
                      border: '1px solid #CBD5E1',
                      padding: '8px 18px',
                      fontSize: '13px',
                      fontWeight: 600,
                      borderRadius: '2px',
                      cursor: 'pointer'
                    }}
                  >
                    RESET
                  </button>
                </div>
              </form>

              {/* Temp ID Result View */}
              {tempResult && (
                <div style={{ marginTop: '26px', border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', maxWidth: '600px' }}>
                  <div style={{ background: '#0B2E59', color: '#FFFFFF', padding: '10px 16px', fontSize: '13px', fontWeight: 700 }}>
                    Temporary ID Record
                  </div>
                  <div style={{ padding: '16px', fontSize: '12.5px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Temporary ID:</span><strong>{tempResult.tempId}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>State:</span><strong>{tempResult.state}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Mobile Number:</span><strong>{tempResult.mobile}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Date Created:</span><strong>{tempResult.createdDate}</strong></div>
                    <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#64748B', display: 'block' }}>Current Status:</span><span style={{ color: '#15803D', fontWeight: 600 }}>{tempResult.status}</span></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* MODE 4: Search Composition Taxpayer (matching Screenshot 5) */}
          {/* ======================================================== */}
          {currentMode === 'composition' && (
            <div>
              <h1 style={{ fontSize: '16.5px', fontWeight: 700, color: '#1E427B', margin: '0 0 24px 0' }}>
                Search taxpayer opted In/ Out for Composition
              </h1>

              <form onSubmit={handleCompSearch} style={{ maxWidth: '680px' }}>
                
                {/* Opt In / Opt Out Dropdown */}
                <div style={{ marginBottom: '18px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#1E293B', marginBottom: '6px' }}>
                    Opt In / Opt Out<span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <select
                    value={optType}
                    onChange={(e) => setOptType(e.target.value)}
                    style={{
                      width: '260px',
                      padding: '7px 12px',
                      fontSize: '13px',
                      border: '1px solid #3B82F6',
                      borderRadius: '2px',
                      outline: 'none',
                      background: '#FFFFFF',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">Select</option>
                    <option value="Opted In For Composition">Opted In For Composition</option>
                    <option value="Opted Out From Composition">Opted Out From Composition</option>
                  </select>
                </div>

                {/* Radio Buttons matching Screenshot 5 */}
                <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1E293B', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="compSearch" 
                      checked={compSearchType === 'gstin'} 
                      onChange={() => setCompSearchType('gstin')}
                      style={{ cursor: 'pointer' }}
                    />
                    GSTIN/UIN
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1E293B', cursor: 'pointer' }}>
                    <input 
                      type="radio" 
                      name="compSearch" 
                      checked={compSearchType === 'state'} 
                      onChange={() => setCompSearchType('state')}
                      style={{ cursor: 'pointer' }}
                    />
                    State
                  </label>
                </div>

                {/* Conditional Fields based on Radio Button */}
                {compSearchType === 'gstin' ? (
                  <div style={{ marginBottom: '20px', maxWidth: '340px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#334155', marginBottom: '6px' }}>
                      Enter GSTIN/UIN of the Taxpayer<span style={{ color: '#DC2626' }}>*</span>
                    </label>
                    <input 
                      type="text"
                      placeholder="e.g. 27AABCT9981G1Z5"
                      value={compGstin}
                      onChange={(e) => setCompGstin(e.target.value.toUpperCase())}
                      style={{
                        width: '100%',
                        padding: '7px 12px',
                        fontSize: '13px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
                    <div style={{ width: '220px' }}>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#334155', marginBottom: '6px' }}>
                        State<span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <select
                        value={compState}
                        onChange={(e) => setCompState(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF'
                        }}
                      >
                        <option value="">Select State</option>
                        {indianStates.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ width: '180px' }}>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#334155', marginBottom: '6px' }}>
                        Financial Year<span style={{ color: '#DC2626' }}>*</span>
                      </label>
                      <select
                        value={compYear}
                        onChange={(e) => setCompYear(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          background: '#FFFFFF'
                        }}
                      >
                        <option value="2026-2027">2026-2027</option>
                        <option value="2025-2026">2025-2026</option>
                        <option value="2024-2025">2024-2025</option>
                      </select>
                    </div>
                  </div>
                )}

                {compError && (
                  <div style={{ color: '#DC2626', fontSize: '12.5px', marginBottom: '14px' }}>
                    {compError}
                  </div>
                )}

                {/* Right-aligned SEARCH button matching Screenshot 5 */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <button 
                    type="submit"
                    style={{
                      background: '#1E427B',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 26px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.5px'
                    }}
                  >
                    SEARCH
                  </button>
                </div>
              </form>

              {/* Composition Search Result View */}
              {compResult && (
                <div style={{ marginTop: '28px', border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', maxWidth: '680px' }}>
                  <div style={{ background: '#0B2E59', color: '#FFFFFF', padding: '10px 18px', fontSize: '13px', fontWeight: 700 }}>
                    Composition Scheme Declaration Details
                  </div>
                  <div style={{ padding: '16px 20px', fontSize: '12.5px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Taxpayer Name:</span><strong>{compResult.legalName}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>GSTIN / UIN:</span><strong>{compResult.gstin}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>State:</span><strong>{compResult.state}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Financial Year:</span><strong>{compResult.financialYear}</strong></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Scheme Status:</span><span style={{ color: '#166534', fontWeight: 700 }}>{compResult.status}</span></div>
                    <div><span style={{ color: '#64748B', display: 'block' }}>Effective Date:</span><strong>{compResult.effectiveDate}</strong></div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
