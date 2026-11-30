import React, { useState } from 'react';
import { Globe, AlertCircle } from 'lucide-react';
import { saveUserEcoTcsRecord } from '../../services/returnsFilingState';

const ECO_OPERATORS = [
  { gstin: '27AAACA0000A1Z5', tradeName: 'Amazon Seller Services Private Limited' },
  { gstin: '29AABCU9603R1ZX', tradeName: 'Flipkart India Private Limited' },
  { gstin: '27AAGCM1345H1Z3', tradeName: 'Fashnear Technologies Private Limited (Meesho)' },
  { gstin: '29AAGCB1456E1ZP', tradeName: 'Bundl Technologies Private Limited (Swiggy)' },
  { gstin: '07AACCE1234F1Z8', tradeName: 'Zomato Limited' },
  { gstin: '27AAACU1234P1Z2', tradeName: 'Uber India Systems Private Limited' },
  { gstin: '07AADCB8901K1Z4', tradeName: 'Blink Commerce Private Limited (Blinkit)' },
  { gstin: '33AABCS8912M1Z7', tradeName: 'Sunrise Logistics & Supply Chain LLP' },
  { gstin: '24AABCV5678K1Z3', tradeName: 'Vanguard Electronics Marketplace LLP' }
];

export default function Gstr1AddEcoTcsDetails({
  currentTaxpayer = {},
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess,
  onNavigate
}) {
  const taxpayerGstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const taxpayerHomeState = currentTaxpayer?.stateCode || taxpayerGstin.substring(0, 2) || '37';

  // Form Fields matching Image 1
  const [ecoGstin, setEcoGstin] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [netValue, setNetValue] = useState('');
  const [integratedTax, setIntegratedTax] = useState('');
  const [centralTax, setCentralTax] = useState('');
  const [stateTax, setStateTax] = useState('');
  const [cess, setCess] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isFocusedGstin, setIsFocusedGstin] = useState(false);

  // Auto-lookup trade name when GSTIN is typed
  const handleGstinChange = (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
    setEcoGstin(val);
    setErrorMsg('');

    // Check pre-populated ECO list
    const found = ECO_OPERATORS.find(item => item.gstin === val);
    if (found) {
      setTradeName(found.tradeName);
      calculateSuggestedTax(val, netValue);
    } else if (val.length === 15) {
      const statePrefix = val.substring(0, 2);
      setTradeName(`E-Commerce Operator (State ${statePrefix}) Private Limited`);
      calculateSuggestedTax(val, netValue);
    } else if (val.length < 5) {
      setTradeName('');
    }
  };

  // Auto-calculate suggested tax split on value change
  const calculateSuggestedTax = (gstinCode, valStr) => {
    const num = parseFloat(valStr);
    if (!num || isNaN(num) || num <= 0) return;
    const ecoState = (gstinCode && gstinCode.length >= 2) ? gstinCode.substring(0, 2) : '';
    if (!ecoState) return;

    // Standard TCS rate is 1% (or applicable GST rate)
    if (ecoState !== taxpayerHomeState) {
      // Inter-state: IGST
      setIntegratedTax((num * 0.18).toFixed(2));
      setCentralTax('0.00');
      setStateTax('0.00');
    } else {
      // Intra-state: CGST + SGST
      const half = (num * 0.09).toFixed(2);
      setIntegratedTax('0.00');
      setCentralTax(half);
      setStateTax(half);
    }
  };

  const handleNetValueChange = (e) => {
    const val = e.target.value.replace(/[^0-9.]/g, '');
    setNetValue(val);
    setErrorMsg('');
    if (ecoGstin && ecoGstin.length >= 2 && (!integratedTax || integratedTax === '0.00') && (!centralTax || centralTax === '0.00')) {
      calculateSuggestedTax(ecoGstin, val);
    }
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    // Mandatory validations matching Image 1 asterisks
    if (!ecoGstin || ecoGstin.trim().length !== 15) {
      setErrorMsg('Please enter a valid 15-character GSTIN of e-commerce operator.');
      return;
    }
    if (!tradeName || tradeName.trim() === '') {
      setErrorMsg('Trade/Legal Name of the e-commerce operator is required.');
      return;
    }
    const parsedNet = parseFloat(netValue);
    if (isNaN(parsedNet) || parsedNet <= 0) {
      setErrorMsg('Please enter a valid Net value of supplies greater than zero.');
      return;
    }

    const numIgst = parseFloat(integratedTax) || 0;
    const numCgst = parseFloat(centralTax) || 0;
    const numSgst = parseFloat(stateTax) || 0;
    const numCess = parseFloat(cess) || 0;

    if (numIgst <= 0 && numCgst <= 0 && numSgst <= 0) {
      setErrorMsg('Please enter at least one applicable tax amount (Integrated tax, Central tax, or State/UT tax).');
      return;
    }

    const newRecord = {
      id: `ECO-${Date.now()}`,
      ecoGstin: ecoGstin.trim().toUpperCase(),
      tradeName: tradeName.trim(),
      netValue: parsedNet,
      integratedTax: numIgst,
      centralTax: numCgst,
      stateTax: numSgst,
      cess: numCess,
      totalTax: numIgst + numCgst + numSgst + numCess,
      createdAt: new Date().toISOString()
    };

    saveUserEcoTcsRecord(period, newRecord, taxpayerGstin);

    if (onSaveSuccess) {
      onSaveSuccess(newRecord);
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Breadcrumb Row matching Image 1: Dashboard > Returns > GSTR-1/IFF > Supplies through ECO > U/s 52 (TCS) */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '13px',
          color: '#3B82F6',
          marginBottom: '10px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <div>
            <span 
              onClick={() => onNavigate ? onNavigate('dashboard') : null} 
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Dashboard
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span 
              onClick={onBack}
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Returns
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span 
              onClick={onBack}
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              GSTR-1/IFF
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span 
              onClick={onBack}
              style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Supplies through ECO
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span style={{ color: '#1E293B', fontWeight: 600 }}>U/s 52 (TCS)</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span style={{ fontSize: '13px' }}>English</span>
          </div>
        </div>

        {/* Teal Header Bar matching Image 1 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          borderRadius: '2px',
          padding: '12px 18px',
          marginBottom: '10px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <h2 style={{
            fontSize: '15.5px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px'
          }}>
            14 - Supplies made through E-Commerce Operators - u/s 52 (TCS) - Add Details
          </h2>
        </div>

        {/* Mandatory Indicator Right Aligned */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '4px',
          marginBottom: '14px',
          fontSize: '12px',
          fontWeight: 600,
          color: '#1E293B'
        }}>
          <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>*</span>
          <span>Indicates Mandatory Fields</span>
        </div>

        {/* Validation Error banner if any */}
        {errorMsg && (
          <div style={{
            backgroundColor: '#FEE2E2',
            border: '1px solid #FCA5A5',
            color: '#B91C1C',
            padding: '10px 14px',
            borderRadius: '3px',
            fontSize: '13px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Container Card matching Image 1 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '2px',
          padding: '24px 28px',
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            columnGap: '24px',
            rowGap: '20px'
          }}>
            {/* ROW 1: Field 1 - GSTIN of e-commerce operator */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                GSTIN of e-commerce operator<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Enter GSTIN"
                value={ecoGstin}
                onChange={handleGstinChange}
                onFocus={() => setIsFocusedGstin(true)}
                onBlur={() => setIsFocusedGstin(false)}
                maxLength={15}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  border: isFocusedGstin ? '1px solid #38BDF8' : '1px solid #CBD5E1',
                  boxShadow: isFocusedGstin ? '0 0 0 3px rgba(56, 189, 248, 0.25)' : 'none',
                  borderRadius: '2px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* ROW 1: Field 2 - Trade/Legal Name */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Trade/Legal Name<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                value={tradeName}
                readOnly
                placeholder=""
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#334155',
                  backgroundColor: '#EFEFEF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            {/* ROW 1: Field 3 - Net value of supplies (₹) */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Net value of supplies (₹)<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                placeholder=""
                value={netValue}
                onChange={handleNetValueChange}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* ROW 2: Field 4 - Integrated tax (₹) */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Integrated tax (₹)<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                placeholder=""
                value={integratedTax}
                onChange={(e) => setIntegratedTax(e.target.value.replace(/[^0-9.]/g, ''))}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* ROW 2: Field 5 - Central tax (₹) */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Central tax (₹)<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                placeholder=""
                value={centralTax}
                onChange={(e) => setCentralTax(e.target.value.replace(/[^0-9.]/g, ''))}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* ROW 2: Field 6 - State/UT tax (₹) */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                State/UT tax (₹)<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                placeholder=""
                value={stateTax}
                onChange={(e) => setStateTax(e.target.value.replace(/[^0-9.]/g, ''))}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* ROW 3: Field 7 - Cess (₹) (Not mandatory) */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Cess (₹)
              </label>
              <input
                type="text"
                placeholder=""
                value={cess}
                onChange={(e) => setCess(e.target.value.replace(/[^0-9.]/g, ''))}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons Row matching Image 1 (BACK and SAVE) */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '12px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              border: '1px solid #94A3B8',
              padding: '7px 26px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.2px'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
          >
            BACK
          </button>

          <button
            type="button"
            onClick={handleSave}
            style={{
              backgroundColor: '#1E3A8A',
              color: '#FFFFFF',
              border: 'none',
              padding: '7px 28px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.3px'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#1D4ED8'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#1E3A8A'}
          >
            SAVE
          </button>
        </div>

      </div>
    </div>
  );
}
