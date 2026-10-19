import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Info, ChevronDown } from 'lucide-react';
import { api } from '../../services/api';
import { getMonthCode } from '../../services/returnsFilingState';

const INDIAN_STATES = [
  '01-Jammu & Kashmir',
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

const RECIPIENT_DIRECTORY = {
  '37AAAAA0000A1Z5': 'ABC INFOTECH PRIVATE LIMITED',
  '37AAACH7409R1ZZ': 'SRI LAKSHMI ENTERPRISES',
  '29ABCDE1234F1Z5': 'INFOSYS LIMITED',
  '27AABCT3518Q1ZV': 'TATA CONSULTANCY SERVICES LIMITED',
  '07AABCR2211M1ZS': 'RELIANCE RETAIL LIMITED',
  '33AAACC1206D1ZM': 'TITAN COMPANY LIMITED'
};

const TAX_RATES = ['Select', '0', '0.1', '0.25', '1', '1.5', '3', '5', '6', '7.5', '12', '18', '28', '40'];

export default function Gstr1AddCdnrNote({
  currentTaxpayer = {},
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess
}) {
  const taxpayerStateCode = (currentTaxpayer?.gstin || '37AAICG1062F1ZT').substring(0, 2);

  // Top Checkboxes
  const [deemedExports, setDeemedExports] = useState(false);
  const [sezWithPayment, setSezWithPayment] = useState(false);
  const [sezWithoutPayment, setSezWithoutPayment] = useState(false);
  const [reverseCharge, setReverseCharge] = useState(false);
  const [intraStateIgst, setIntraStateIgst] = useState(false);
  const [isDifferential, setIsDifferential] = useState(false);

  // Form Fields
  const [recipientGstin, setRecipientGstin] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [nameInMaster, setNameInMaster] = useState('');
  const [noteNumber, setNoteNumber] = useState('');
  const [noteDate, setNoteDate] = useState('');
  const [noteType, setNoteType] = useState('Select');
  const [noteValue, setNoteValue] = useState('');
  const [pos, setPos] = useState('Select');
  const [rate, setRate] = useState('18');
  const [cess, setCess] = useState('0.00');

  const [errorMsg, setErrorMsg] = useState('');

  // Handle GSTIN input & auto-populate
  const handleGstinChange = (val) => {
    const upper = val.toUpperCase().trim();
    setRecipientGstin(upper);

    if (RECIPIENT_DIRECTORY[upper]) {
      setRecipientName(RECIPIENT_DIRECTORY[upper]);
      setNameInMaster(RECIPIENT_DIRECTORY[upper]);
    } else if (upper.length === 15) {
      setRecipientName(`TAXPAYER ${upper.substring(2, 12)}`);
      setNameInMaster(`TAXPAYER ${upper.substring(2, 12)}`);
    } else {
      setRecipientName('');
      setNameInMaster('');
    }

    if (upper.length >= 2) {
      const stateCode = upper.substring(0, 2);
      const matched = INDIAN_STATES.find(s => s.startsWith(stateCode));
      if (matched) {
        setPos(matched);
      }
    }
  };

  // Derive supply type
  const getSupplyType = () => {
    if (!pos || pos === 'Select') return '';
    const posCode = pos.substring(0, 2);
    return posCode === taxpayerStateCode ? 'Intra-State' : 'Inter-State';
  };

  const supplyType = getSupplyType();

  // Calculate taxes
  const numValue = parseFloat(noteValue) || 0;
  const numRate = rate === 'Select' ? 0 : parseFloat(rate) || 0;
  const multiplier = isDifferential ? 0.65 : 1.0;

  let integratedTax = 0;
  let centralTax = 0;
  let stateTax = 0;

  if (numRate > 0 && numValue > 0) {
    if (supplyType === 'Inter-State') {
      integratedTax = (numValue * (numRate / 100)) * multiplier;
    } else if (supplyType === 'Intra-State') {
      const halfRate = numRate / 2;
      centralTax = (numValue * (halfRate / 100)) * multiplier;
      stateTax = (numValue * (halfRate / 100)) * multiplier;
    }
  }

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (!recipientGstin || recipientGstin.length < 15) {
      setErrorMsg('Please enter a valid 15-character Recipient GSTIN/UIN.');
      return;
    }

    if (!noteNumber.trim()) {
      setErrorMsg('Please enter Debit/Credit Note No.');
      return;
    }

    if (!noteDate.trim()) {
      setErrorMsg('Please enter Debit/Credit Note Date.');
      return;
    }

    if (noteType === 'Select') {
      setErrorMsg('Please select Note Type (Credit Note / Debit Note).');
      return;
    }

    if (!noteValue || isNaN(numValue) || numValue <= 0) {
      setErrorMsg('Please enter a valid Note value (₹).');
      return;
    }

    if (pos === 'Select') {
      setErrorMsg('Please select Place of Supply (POS).');
      return;
    }

    const newNote = {
      id: `CDNR-${Date.now()}`,
      recipientGstin,
      recipientName: recipientName || 'REGISTERED BUYER',
      nameInMaster: nameInMaster || 'REGISTERED BUYER',
      noteNumber: noteNumber.trim().toUpperCase(),
      noteDate: noteDate.trim(),
      noteType: noteType,
      noteValue: numValue,
      pos,
      supplyType,
      deemedExports,
      reverseCharge: reverseCharge ? 'Y' : 'N',
      isDifferential,
      rate: `${numRate}%`,
      integratedTax: parseFloat(integratedTax.toFixed(2)),
      centralTax: parseFloat(centralTax.toFixed(2)),
      stateTax: parseFloat(stateTax.toFixed(2)),
      cess: parseFloat(parseFloat(cess || 0).toFixed(2)),
      source: 'GSTR-1/IFF',
      createdAt: new Date().toISOString()
    };

    try {
      const periodCode = typeof getMonthCode === 'function' ? getMonthCode(period) : '102026';
      const supplierState = currentTaxpayer?.stateCode || (currentTaxpayer?.gstin ? currentTaxpayer.gstin.substring(0, 2) : '27');
      const backendPayload = {
        supplierGstin: currentTaxpayer?.gstin || '27AABCA1234F1Z8',
        receiverGstin: recipientGstin,
        receiverTradeName: recipientName || 'REGISTERED BUYER',
        returnPeriod: periodCode,
        financialYear: financialYear,
        noteNumber: noteNumber.trim().toUpperCase(),
        noteDate: noteDate.trim(),
        noteType: noteType,
        totalInvoiceValue: numValue,
        noteValue: numValue,
        placeOfSupply: pos,
        supplyType: supplyType,
        ratePercent: numRate,
        differentialPercentage: isDifferential,
        taxableValue: numTaxable,
        igst: parseFloat(integratedTax.toFixed(2)),
        cgst: parseFloat(centralTax.toFixed(2)),
        sgst: parseFloat(stateTax.toFixed(2)),
        cess: parseFloat(parseFloat(cess || 0).toFixed(2)),
        source: 'GSTR-1/IFF'
      };
      const savedRes = await api.saveGstr1Cdnr(backendPayload, supplierState);
      if (savedRes && savedRes.id) {
        newNote.id = savedRes.id;
      }
    } catch (err) {
      console.warn('Backend API save failed for CDNR, persisting locally:', err);
    }

    if (onSaveSuccess) {
      onSaveSuccess(newNote);
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Top Bar with circular back button and Mandatory Fields indicator matching Image 2 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#00BFA5',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
            }}
            title="Back"
          >
            <ArrowLeft size={18} color="#FFFFFF" strokeWidth={2.5} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#334155' }}>
            <span style={{ color: '#DC2626', fontSize: '14px' }}>●</span>
            <span>Indicates Mandatory Fields</span>
          </div>
        </div>

        {/* Form Container Card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '2px',
          padding: '24px 28px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
          marginBottom: '24px',
          width: '100%',
          boxSizing: 'border-box'
        }}>

          {errorMsg && (
            <div style={{
              backgroundColor: '#FEF2F2',
              border: '1px solid #FCA5A5',
              color: '#DC2626',
              padding: '10px 14px',
              borderRadius: '2px',
              fontSize: '13px',
              marginBottom: '18px',
              fontWeight: 500
            }}>
              {errorMsg}
            </div>
          )}

          {/* Top Checkboxes Section matching Image 2 */}
          <div style={{
            backgroundColor: '#F8FAFC',
            border: '1px solid #F1F5F9',
            padding: '16px 20px',
            borderRadius: '2px',
            marginBottom: '24px'
          }}>
            {/* Row 1: Deemed Exports, SEZ Supplies with payment, SEZ Supplies without payment */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 1.2fr 1.2fr',
              gap: '16px',
              marginBottom: '16px'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={deemedExports}
                  onChange={(e) => setDeemedExports(e.target.checked)}
                  style={{ width: '15px', height: '15px', accentColor: '#1E3A8A', cursor: 'pointer' }}
                />
                <span>Deemed Exports</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#94A3B8', cursor: 'not-allowed' }}>
                <input
                  type="checkbox"
                  disabled
                  checked={sezWithPayment}
                  onChange={(e) => setSezWithPayment(e.target.checked)}
                  style={{ width: '15px', height: '15px', cursor: 'not-allowed' }}
                />
                <span>SEZ Supplies with payment</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#94A3B8', cursor: 'not-allowed' }}>
                <input
                  type="checkbox"
                  disabled
                  checked={sezWithoutPayment}
                  onChange={(e) => setSezWithoutPayment(e.target.checked)}
                  style={{ width: '15px', height: '15px', cursor: 'not-allowed' }}
                />
                <span>SEZ Supplies without payment</span>
              </label>
            </div>

            {/* Row 2: Reverse Charge, Intra-State Supplies attracting IGST */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 1.2fr 1.2fr',
              gap: '16px',
              marginBottom: '16px'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={reverseCharge}
                  onChange={(e) => setReverseCharge(e.target.checked)}
                  style={{ width: '15px', height: '15px', accentColor: '#1E3A8A', cursor: 'pointer' }}
                />
                <span>Supply attract reverse charge</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#94A3B8', cursor: 'not-allowed' }}>
                <input
                  type="checkbox"
                  disabled
                  checked={intraStateIgst}
                  onChange={(e) => setIntraStateIgst(e.target.checked)}
                  style={{ width: '15px', height: '15px', cursor: 'not-allowed' }}
                />
                <span>Intra-State Supplies attracting IGST</span>
              </label>
            </div>

            {/* Row 3: Differential Percentage Checkbox */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isDifferential}
                  onChange={(e) => setIsDifferential(e.target.checked)}
                  style={{ width: '15px', height: '15px', accentColor: '#1E3A8A', cursor: 'pointer' }}
                />
                <span>Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?</span>
              </label>
            </div>
          </div>

          {/* Form Fields Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
            
            {/* Grid Row 1: Recipient GSTIN/UIN, Recipient Name, Name as in Master */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  <span>Recipient GSTIN/UIN</span>
                  <span style={{ color: '#DC2626' }}>•</span>
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={recipientGstin}
                  onChange={(e) => handleGstinChange(e.target.value)}
                  placeholder="Search by recipient name as in master or er"
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Recipient Name
                </label>
                <input
                  type="text"
                  readOnly
                  value={recipientName}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#E5E7EB',
                    color: '#475569',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'not-allowed'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Name as in Master
                </label>
                <input
                  type="text"
                  readOnly
                  value={nameInMaster}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#E5E7EB',
                    color: '#475569',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'not-allowed'
                  }}
                />
              </div>
            </div>

            {/* Grid Row 2: Debit/Credit Note No., Debit/Credit Note Date, Note Type */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  <span>Debit/Credit Note No.</span>
                  <span style={{ color: '#DC2626' }}>•</span>
                </label>
                <input
                  type="text"
                  value={noteNumber}
                  onChange={(e) => setNoteNumber(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  <span>Debit/Credit Note Date</span>
                  <span style={{ color: '#DC2626' }}>•</span>
                </label>
                <div style={{ position: 'relative', width: '100%' }}>
                  <input
                    type="text"
                    value={noteDate}
                    onChange={(e) => setNoteDate(e.target.value)}
                    placeholder="DD/MM/YYYY"
                    style={{
                      width: '100%',
                      padding: '7px 32px 7px 10px',
                      fontSize: '12.5px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      backgroundColor: '#FFFFFF',
                      color: '#1E293B',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                  <Calendar size={15} color="#64748B" style={{ position: 'absolute', right: '10px', top: '9px', pointerEvents: 'none' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  <span>Note Type</span>
                  <span style={{ color: '#DC2626' }}>•</span>
                </label>
                <select
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                >
                  <option value="Select">Select</option>
                  <option value="Credit Note">Credit Note</option>
                  <option value="Debit Note">Debit Note</option>
                </select>
              </div>
            </div>

            {/* Grid Row 3: Note value (₹), POS, Supply Type */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  <span>Note value (₹)</span>
                  <span style={{ color: '#DC2626' }}>•</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={noteValue}
                  onChange={(e) => setNoteValue(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  <span>POS</span>
                  <Info size={13} style={{ color: '#000000', cursor: 'pointer' }} />
                  <span style={{ color: '#DC2626' }}>•</span>
                </label>
                <select
                  value={pos}
                  onChange={(e) => setPos(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                >
                  <option value="Select">Select</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Supply Type
                </label>
                <input
                  type="text"
                  readOnly
                  value={supplyType}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#E5E7EB',
                    color: '#475569',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'not-allowed'
                  }}
                />
              </div>
            </div>

            {/* Grid Row 4: Source, IRN, IRN date */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Source
                </label>
                <input
                  type="text"
                  readOnly
                  value="GSTR-1/IFF"
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#E5E7EB',
                    color: '#475569',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'not-allowed'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  IRN
                </label>
                <input
                  type="text"
                  readOnly
                  value=""
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#E5E7EB',
                    color: '#475569',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'not-allowed'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  IRN date
                </label>
                <input
                  type="text"
                  readOnly
                  value=""
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#E5E7EB',
                    color: '#475569',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'not-allowed'
                  }}
                />
              </div>
            </div>

          </div>

          {/* Tax Rates & Breakdown Details */}
          <div style={{
            marginTop: '24px',
            backgroundColor: '#F8FAFC',
            padding: '16px 20px',
            borderRadius: '2px',
            border: '1px solid #F1F5F9'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '20px', alignItems: 'center' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Tax Rate (%)
                </label>
                <select
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    fontSize: '12.5px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                >
                  {TAX_RATES.map((r) => (
                    <option key={r} value={r}>{r}%</option>
                  ))}
                </select>
              </div>

              {/* Computed Tax Heads */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: supplyType === 'Intra-State' ? '1fr 1fr 1fr' : '1fr 1fr',
                gap: '16px'
              }}>
                {supplyType === 'Intra-State' ? (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
                        Central Tax (₹)
                      </label>
                      <div style={{ fontWeight: 700, fontSize: '13px', color: '#0F172A' }}>
                        ₹ {centralTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
                        State/UT Tax (₹)
                      </label>
                      <div style={{ fontWeight: 700, fontSize: '13px', color: '#0F172A' }}>
                        ₹ {stateTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
                      Integrated Tax (₹)
                    </label>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#0F172A' }}>
                      ₹ {integratedTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
                    Cess (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={cess}
                    onChange={(e) => setCess(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '5px 8px',
                      fontSize: '12px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      backgroundColor: '#FFFFFF',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '10px',
            marginTop: '28px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #1E293B',
                padding: '7px 24px',
                fontSize: '13px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={handleSave}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 26px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              SAVE
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
