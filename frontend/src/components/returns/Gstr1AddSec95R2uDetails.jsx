import React, { useState, useEffect } from 'react';
import { ArrowLeft, Globe, Info, AlertCircle } from 'lucide-react';
import { saveUserSec95R2uRecord } from '../../services/returnsFilingState';

const INDIAN_STATES = [
  '01-Jammu and Kashmir',
  '02-Himachal Pradesh',
  '03-Punjab',
  '04-Chandigarh',
  '05-Uttarakhand',
  '06-Haryana',
  '07-Delhi',
  '08-Rajasthan',
  '09-Uttar Pradesh',
  '10-Bihar',
  '11-Sikkim',
  '12-Arunachal Pradesh',
  '13-Nagaland',
  '14-Manipur',
  '15-Mizoram',
  '16-Tripura',
  '17-Meghalaya',
  '18-Assam',
  '19-West Bengal',
  '20-Jharkhand',
  '21-Odisha',
  '22-Chhattisgarh',
  '23-Madhya Pradesh',
  '24-Gujarat',
  '26-Dadra & Nagar Haveli and Daman & Diu',
  '27-Maharashtra',
  '29-Karnataka',
  '30-Goa',
  '31-Lakshadweep',
  '32-Kerala',
  '33-Tamil Nadu',
  '34-Puducherry',
  '35-Andaman & Nicobar Islands',
  '36-Telangana',
  '37-Andhra Pradesh',
  '38-Ladakh',
  '97-Other Territory'
];

const GST_RATES = [
  '0%',
  '0.1%',
  '0.25%',
  '1.5%',
  '3%',
  '5%',
  '6%',
  '7.5%',
  '12%',
  '18%',
  '28%'
];

const KNOWN_ENTITIES = [
  { gstin: '37AAICG1062F1ZT', name: 'GUPTHA INFOTECH SOLUTIONS PRIVATE LIMITED' },
  { gstin: '27AABCA1234F1Z8', name: 'APEX TECHNOLOGIES & CONSULTING PRIVATE LIMITED' },
  { gstin: '24AABCV5678K1Z3', name: 'Vanguard Electronics & Infotech Private Limited' },
  { gstin: '33AABCS8912M1Z7', name: 'Sunrise Logistics & Supply Chain LLP' },
  { gstin: '09AABCR3456N1Z1', name: 'Royal Heritage Hospitality & Foods' },
  { gstin: '27AAACA0000A1Z5', name: 'Amazon Seller Services Private Limited' },
  { gstin: '29AABCU9603R1ZX', name: 'Flipkart India Private Limited' },
  { gstin: '27AAGCM1345H1Z3', name: 'Fashnear Technologies Private Limited (Meesho)' },
  { gstin: '29AAGCB1456E1ZP', name: 'Bundl Technologies Private Limited (Swiggy)' },
  { gstin: '07AACCE1234F1Z8', name: 'Zomato Limited' },
  { gstin: '27AAACU1234P1Z2', name: 'Uber India Systems Private Limited' },
  { gstin: '07AADCB8901K1Z4', name: 'Blink Commerce Private Limited (Blinkit)' },
  { gstin: '36AABCT1234A1Z1', name: 'Deccan E-Commerce Retail Services Private Limited' }
];

export default function Gstr1AddSec95R2uDetails({
  currentTaxpayer = {},
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess,
  onNavigate
}) {
  const taxpayerGstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const taxpayerLegalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GUPTHA INFOTECH SOLUTIONS PRIVATE LIMITED';

  // Form Fields matching Image: 15 - Supplies U/s 9(5) - B2C - Add Details
  const [supplierGstin, setSupplierGstin] = useState(taxpayerGstin);
  const [supplierName, setSupplierName] = useState(taxpayerLegalName);
  const [pos, setPos] = useState('Select');
  const [taxableValue, setTaxableValue] = useState('');
  const [supplyType, setSupplyType] = useState('');
  const [rate, setRate] = useState('Select');
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-calculate supply type whenever POS or supplier GSTIN changes
  useEffect(() => {
    if (!pos || pos === 'Select' || !supplierGstin || supplierGstin.length < 2) {
      setSupplyType('');
      return;
    }
    const supplierStateCode = supplierGstin.substring(0, 2);
    const posStateCode = pos.substring(0, 2);

    if (posStateCode === supplierStateCode) {
      setSupplyType('Intra-State');
    } else {
      setSupplyType('Inter-State');
    }
  }, [pos, supplierGstin]);

  // Lookup supplier name
  const handleSupplierGstinChange = (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
    setSupplierGstin(val);
    setErrorMsg('');

    const found = KNOWN_ENTITIES.find(ent => ent.gstin === val);
    if (found) {
      setSupplierName(found.name);
    } else if (val.length === 15) {
      const statePrefix = val.substring(0, 2);
      setSupplierName(`Registered Supplier (State ${statePrefix}) Private Limited`);
    } else if (val.length < 5) {
      setSupplierName('');
    }
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    // Validations matching screenshot
    if (!supplierGstin || supplierGstin.trim().length !== 15) {
      setErrorMsg('Please enter a valid 15-character Supplier GSTIN/UIN.');
      return;
    }
    if (!supplierName || supplierName.trim() === '') {
      setErrorMsg('Supplier Name is required.');
      return;
    }
    if (!pos || pos === 'Select') {
      setErrorMsg('Please select Place of Supply (POS).');
      return;
    }
    const parsedVal = parseFloat(taxableValue);
    if (isNaN(parsedVal) || parsedVal <= 0) {
      setErrorMsg('Taxable value must be greater than zero.');
      return;
    }
    if (!rate || rate === 'Select') {
      setErrorMsg('Please select applicable Tax Rate.');
      return;
    }

    const rateNum = parseFloat(rate.replace('%', '')) || 0;
    const computedSupplyType = supplyType || 'Inter-State';
    const isInter = computedSupplyType === 'Inter-State';

    const igst = isInter ? (parsedVal * rateNum) / 100 : 0;
    const cgst = !isInter ? (parsedVal * (rateNum / 2)) / 100 : 0;
    const sgst = !isInter ? (parsedVal * (rateNum / 2)) / 100 : 0;

    const newRecord = {
      id: `SEC95-B2C-${Date.now()}`,
      supplierGstin: supplierGstin.trim().toUpperCase(),
      supplierName: supplierName.trim(),
      pos: pos,
      taxableValue: parsedVal,
      supplyType: computedSupplyType,
      rate: rate,
      rateNum: rateNum,
      igst: igst,
      cgst: cgst,
      sgst: sgst,
      cess: 0,
      createdAt: new Date().toISOString()
    };

    saveUserSec95R2uRecord(period, newRecord, taxpayerGstin);

    if (onSaveSuccess) {
      onSaveSuccess(newRecord);
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Breadcrumb matching Screenshot: Dashboard > Returns > GSTR-1/IFF > Supplies U/s 9(5) > B2C */}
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
              Supplies U/s 9(5)
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span style={{ color: '#1E293B', fontWeight: 600 }}>B2C</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Banner matching Screenshot */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          borderRadius: '2px',
          padding: '12px 18px',
          marginBottom: '14px',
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
            15 - Supplies U/s 9(5) - B2C - Add Details
          </h2>
        </div>

        {/* Navigation Row: Circular teal back button on left, Mandatory note on right */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#00BFA5',
              color: '#FFFFFF',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0
            }}
            title="Back"
          >
            <ArrowLeft size={16} />
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#1E293B'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>*</span>
            <span>Indicates Mandatory Fields</span>
          </div>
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

        {/* Form Container Card matching Screenshot */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '2px',
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          padding: '24px 28px',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          columnGap: '24px',
          rowGap: '20px'
        }}>
          {/* ROW 1: Supplier GSTIN/UIN */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 600,
              color: '#1E293B',
              marginBottom: '6px'
            }}>
              Supplier GSTIN/UIN<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
            </label>
            <input
              type="text"
              placeholder="Enter Supplier GSTIN/UIN"
              value={supplierGstin}
              onChange={handleSupplierGstinChange}
              maxLength={15}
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
              onFocus={(e) => e.target.style.borderColor = '#38BDF8'}
              onBlur={(e) => e.target.style.borderColor = '#CBD5E1'}
            />
          </div>

          {/* ROW 1: Supplier Name */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 600,
              color: '#1E293B',
              marginBottom: '6px'
            }}>
              Supplier Name<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
            </label>
            <input
              type="text"
              value={supplierName}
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

          {/* ROW 1: Empty Column */}
          <div></div>

          {/* ROW 2: POS */}
          <div>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              fontSize: '13px',
              fontWeight: 600,
              color: '#1E293B',
              marginBottom: '6px'
            }}>
              <span>POS</span>
              <Info size={13} style={{ margin: '0 3px', color: '#0284C7' }} />
              <span style={{ color: '#DC2626' }}>*</span>
            </label>
            <select
              value={pos}
              onChange={(e) => setPos(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px',
                fontSize: '13px',
                color: pos === 'Select' ? '#64748B' : '#1E293B',
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                outline: 'none',
                boxSizing: 'border-box',
                cursor: 'pointer'
              }}
            >
              <option value="Select">Select</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* ROW 2: Taxable value (₹) */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 600,
              color: '#1E293B',
              marginBottom: '6px'
            }}>
              Taxable value (₹)<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
            </label>
            <input
              type="text"
              placeholder=""
              value={taxableValue}
              onChange={(e) => setTaxableValue(e.target.value.replace(/[^0-9.]/g, ''))}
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
              onFocus={(e) => e.target.style.borderColor = '#38BDF8'}
              onBlur={(e) => e.target.style.borderColor = '#CBD5E1'}
            />
          </div>

          {/* ROW 2: Supply type */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 600,
              color: '#1E293B',
              marginBottom: '6px'
            }}>
              Supply type
            </label>
            <input
              type="text"
              value={supplyType}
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

          {/* ROW 3: Rate */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: 600,
              color: '#1E293B',
              marginBottom: '6px'
            }}>
              Rate<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
            </label>
            <select
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px',
                fontSize: '13px',
                color: rate === 'Select' ? '#64748B' : '#1E293B',
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                outline: 'none',
                boxSizing: 'border-box',
                cursor: 'pointer'
              }}
            >
              <option value="Select">Select</option>
              {GST_RATES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* ROW 3: Empty Columns */}
          <div></div>
          <div></div>
        </div>

        {/* Action Buttons Row matching Screenshot: BACK and SAVE */}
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
