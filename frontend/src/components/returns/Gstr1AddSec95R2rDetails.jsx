import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Info, AlertCircle } from 'lucide-react';
import { saveUserSec95R2rRecord } from '../../services/returnsFilingState';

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

export default function Gstr1AddSec95R2rDetails({
  currentTaxpayer = {},
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess
}) {
  const taxpayerGstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const taxpayerLegalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GUPTHA INFOTECH SOLUTIONS PRIVATE LIMITED';

  // Checkboxes
  const [deemedExports, setDeemedExports] = useState(false);
  const [sezWithPayment, setSezWithPayment] = useState(false);
  const [sezWithoutPayment, setSezWithoutPayment] = useState(false);

  // Form Fields matching Image 1
  const [supplierGstin, setSupplierGstin] = useState(taxpayerGstin);
  const [supplierName, setSupplierName] = useState(taxpayerLegalName);
  const [recipientGstin, setRecipientGstin] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [docDate, setDocDate] = useState('');
  const [totalValue, setTotalValue] = useState('');
  const [pos, setPos] = useState('Select');
  const [supplyType, setSupplyType] = useState('');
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

  // Lookup recipient name & auto-suggest POS
  const handleRecipientGstinChange = (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15);
    setRecipientGstin(val);
    setErrorMsg('');

    const found = KNOWN_ENTITIES.find(ent => ent.gstin === val);
    if (found) {
      setRecipientName(found.name);
      // Auto-set POS state to recipient's state if POS not set
      if (pos === 'Select') {
        const stateCode = val.substring(0, 2);
        const matchedState = INDIAN_STATES.find(s => s.startsWith(stateCode));
        if (matchedState) setPos(matchedState);
      }
    } else if (val.length === 15) {
      const statePrefix = val.substring(0, 2);
      setRecipientName(`Registered Recipient Entity (${statePrefix})`);
      if (pos === 'Select') {
        const matchedState = INDIAN_STATES.find(s => s.startsWith(statePrefix));
        if (matchedState) setPos(matchedState);
      }
    } else if (val.length < 5) {
      setRecipientName('');
    }
  };

  // Format date input as DD/MM/YYYY
  const handleDateChange = (e) => {
    let val = e.target.value.replace(/[^0-9/]/g, '').slice(0, 10);
    setDocDate(val);
    setErrorMsg('');
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    // Validations matching Image 1
    if (!supplierGstin || supplierGstin.trim().length !== 15) {
      setErrorMsg('Please enter a valid 15-character Supplier GSTIN/UIN.');
      return;
    }
    if (!supplierName || supplierName.trim() === '') {
      setErrorMsg('Supplier Name is required.');
      return;
    }
    if (!recipientGstin || recipientGstin.trim().length !== 15) {
      setErrorMsg('Please enter a valid 15-character Recipient GSTIN/UIN.');
      return;
    }
    if (!recipientName || recipientName.trim() === '') {
      setErrorMsg('Recipient Name is required.');
      return;
    }
    if (!docNumber || docNumber.trim() === '') {
      setErrorMsg('Document number is required.');
      return;
    }
    if (!docDate || docDate.trim() === '') {
      setErrorMsg('Document date is required.');
      return;
    }
    const parsedVal = parseFloat(totalValue);
    if (isNaN(parsedVal) || parsedVal <= 0) {
      setErrorMsg('Total value of supplies made must be greater than zero.');
      return;
    }
    if (!pos || pos === 'Select') {
      setErrorMsg('Please select Place of Supply (POS).');
      return;
    }

    const newRecord = {
      id: `SEC95-${Date.now()}`,
      supplierGstin: supplierGstin.trim().toUpperCase(),
      supplierName: supplierName.trim(),
      recipientGstin: recipientGstin.trim().toUpperCase(),
      recipientName: recipientName.trim(),
      docNumber: docNumber.trim(),
      docDate: docDate.trim(),
      totalValue: parsedVal,
      pos: pos,
      supplyType: supplyType || 'Inter-State',
      deemedExports: !!deemedExports,
      sezWithPayment: !!sezWithPayment,
      sezWithoutPayment: !!sezWithoutPayment,
      createdAt: new Date().toISOString()
    };

    saveUserSec95R2rRecord(period, newRecord, taxpayerGstin);

    if (onSaveSuccess) {
      onSaveSuccess(newRecord);
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Teal Header Banner matching Image 1 */}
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
            15 - Supplies U/s 9(5) - B2B - Add Details
          </h2>
        </div>

        {/* Top Navigation Row: Back Circle Icon on left, Mandatory note on right */}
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

        {/* Form Container Card matching Image 1 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '2px',
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          overflow: 'hidden'
        }}>
          {/* Checkboxes Top Row matching Image 1 */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '40px',
            padding: '14px 28px',
            backgroundColor: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0'
          }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#1E293B',
              cursor: 'pointer',
              fontWeight: 500
            }}>
              <input
                type="checkbox"
                checked={deemedExports}
                onChange={(e) => setDeemedExports(e.target.checked)}
                style={{
                  width: '15px',
                  height: '15px',
                  accentColor: '#1E3A8A',
                  cursor: 'pointer'
                }}
              />
              <span>Deemed Exports</span>
            </label>

            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#64748B',
              cursor: 'pointer',
              fontWeight: 500
            }}>
              <input
                type="checkbox"
                checked={sezWithPayment}
                onChange={(e) => setSezWithPayment(e.target.checked)}
                style={{
                  width: '15px',
                  height: '15px',
                  accentColor: '#94A3B8',
                  cursor: 'pointer'
                }}
              />
              <span>SEZ Supplies with payment</span>
            </label>

            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#64748B',
              cursor: 'pointer',
              fontWeight: 500
            }}>
              <input
                type="checkbox"
                checked={sezWithoutPayment}
                onChange={(e) => setSezWithoutPayment(e.target.checked)}
                style={{
                  width: '15px',
                  height: '15px',
                  accentColor: '#94A3B8',
                  cursor: 'pointer'
                }}
              />
              <span>SEZ Supplies without payment</span>
            </label>
          </div>

          {/* Form Fields Grid matching Image 1 */}
          <div style={{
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

            {/* ROW 2: Recipient GSTIN/UIN */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Recipient GSTIN/UIN<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Enter Recipient GSTIN/UIN"
                value={recipientGstin}
                onChange={handleRecipientGstinChange}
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

            {/* ROW 2: Recipient name */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Recipient name<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                value={recipientName}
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

            {/* ROW 2: Document number */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Document number<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                placeholder=""
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value.slice(0, 16))}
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

            {/* ROW 3: Document date */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Document date<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                overflow: 'hidden'
              }}>
                <input
                  type="text"
                  placeholder="DD/MM/YYYY"
                  value={docDate}
                  onChange={handleDateChange}
                  style={{
                    flex: 1,
                    padding: '7px 10px',
                    fontSize: '13px',
                    color: '#1E293B',
                    border: 'none',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{
                  padding: '7px 10px',
                  backgroundColor: '#F8FAFC',
                  borderLeft: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}>
                  <Calendar size={14} color="#64748B" />
                </div>
              </div>
            </div>

            {/* ROW 3: Total value of supplies made (₹) */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Total value of supplies made (₹)<span style={{ color: '#DC2626', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                placeholder=""
                value={totalValue}
                onChange={(e) => setTotalValue(e.target.value.replace(/[^0-9.]/g, ''))}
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

            {/* ROW 3: POS */}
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

            {/* ROW 4: Supply type */}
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

            {/* ROW 4: Empty Columns */}
            <div></div>
            <div></div>
          </div>
        </div>

        {/* Action Buttons Row matching Image 1: BACK and SAVE */}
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
