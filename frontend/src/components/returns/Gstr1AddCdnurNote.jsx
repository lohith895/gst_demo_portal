import React, { useState } from 'react';
import { ArrowLeft, Calendar, Globe } from 'lucide-react';
import { saveUserCdnurNote, getMonthCode } from '../../services/returnsFilingState';
import { api } from '../../services/api';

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

const TAX_RATE_LIST = [
  { label: '0%', rate: 0 },
  { label: '0.1%', rate: 0.1 },
  { label: '0.25%', rate: 0.25 },
  { label: '1%', rate: 1 },
  { label: '1.5%', rate: 1.5 },
  { label: '3%', rate: 3 },
  { label: '5%', rate: 5 },
  { label: '6%', rate: 6 },
  { label: '7.5%', rate: 7.5 },
  { label: '12%', rate: 12 },
  { label: '18%', rate: 18 },
  { label: '28%', rate: 28 },
  { label: '40%', rate: 40 }
];

export default function Gstr1AddCdnurNote({
  currentTaxpayer = {},
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess
}) {
  const taxpayerGstin = currentTaxpayer?.gstin || '27AAAAA0000A1Z5';
  const taxpayerStateCode = taxpayerGstin.substring(0, 2);

  // Form states matching Image 2
  const [isDifferential, setIsDifferential] = useState(false);
  
  // Image 3 options: Select, B2CL, Exports with payment, Exports without payment.
  // In Image 2, B2CL is selected.
  const [cdnurType, setCdnurType] = useState('B2CL');
  const [noteNumber, setNoteNumber] = useState('');
  
  // Date state with DD/MM/YYYY formatting matching Image 2
  const [displayDate, setDisplayDate] = useState(() => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  });
  const [isoDate, setIsoDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const [noteValue, setNoteValue] = useState('0.00');
  
  // Image 4 options: Select, Credit, Debit. In Image 2, Select is displayed.
  const [noteType, setNoteType] = useState('Select');
  const [pos, setPos] = useState('Select');
  const [supplyType, setSupplyType] = useState('Inter-State');

  // Rates line items state: map of rate -> { taxable: '', cess: '' }
  const [rateItems, setRateItems] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Date picker handlers
  const handleIsoDateChange = (e) => {
    const selected = e.target.value;
    if (selected) {
      setIsoDate(selected);
      const [y, m, d] = selected.split('-');
      setDisplayDate(`${d}/${m}/${y}`);
    }
  };

  const handleDisplayDateChange = (e) => {
    const val = e.target.value;
    setDisplayDate(val);
    const parts = val.split('/');
    if (parts.length === 3 && parts[2].length === 4) {
      const d = parts[0].padStart(2, '0');
      const m = parts[1].padStart(2, '0');
      const y = parts[2];
      setIsoDate(`${y}-${m}-${d}`);
    }
  };

  // When Type changes, re-evaluate supply type
  const handleTypeChange = (newType) => {
    setCdnurType(newType);
    if (newType === 'Exports with payment' || newType === 'Exports without payment') {
      setSupplyType('Inter-State');
    } else if (pos !== 'Select') {
      const stateCode = pos.substring(0, 2);
      setSupplyType(stateCode === taxpayerStateCode ? 'Intra-State' : 'Inter-State');
    } else {
      setSupplyType('Inter-State');
    }
  };

  // When POS changes, adjust supply type
  const handlePosChange = (val) => {
    setPos(val);
    if (cdnurType === 'Exports with payment' || cdnurType === 'Exports without payment') {
      setSupplyType('Inter-State');
      return;
    }
    if (val === 'Select') {
      setSupplyType('Inter-State');
      return;
    }
    const stateCode = val.substring(0, 2);
    if (stateCode === taxpayerStateCode) {
      setSupplyType('Intra-State');
    } else {
      setSupplyType('Inter-State');
    }
  };

  // Handle taxable amount input change for a rate
  const handleTaxableChange = (rateVal, amount) => {
    const updated = { ...rateItems };
    if (!updated[rateVal]) {
      updated[rateVal] = { taxable: '', cess: '' };
    }
    updated[rateVal].taxable = amount;
    setRateItems(updated);
    calculateTotalValue(updated, isDifferential);
  };

  // Handle cess amount change
  const handleCessChange = (rateVal, amount) => {
    const updated = { ...rateItems };
    if (!updated[rateVal]) {
      updated[rateVal] = { taxable: '', cess: '' };
    }
    updated[rateVal].cess = amount;
    setRateItems(updated);
    calculateTotalValue(updated, isDifferential);
  };

  const calculateTotalValue = (items, differentialFlag = isDifferential) => {
    let totalTaxable = 0;
    let totalIgst = 0;
    let totalCess = 0;

    TAX_RATE_LIST.forEach(({ rate }) => {
      const row = items[rate];
      if (row && row.taxable) {
        const tVal = parseFloat(row.taxable) || 0;
        const effectiveRate = differentialFlag ? rate * 0.65 : rate;
        const igstVal = Math.round((tVal * effectiveRate / 100) * 100) / 100;
        const cessVal = parseFloat(row.cess) || 0;

        totalTaxable += tVal;
        totalIgst += igstVal;
        totalCess += cessVal;
      }
    });

    const totalCalculated = Math.round((totalTaxable + totalIgst + totalCess) * 100) / 100;
    setNoteValue(totalCalculated > 0 ? totalCalculated.toFixed(2) : '0.00');
  };

  const handleSave = async () => {
    setErrorMsg('');

    if (cdnurType === 'Select') {
      setErrorMsg('Please select Type.');
      return;
    }
    if (!noteNumber.trim()) {
      setErrorMsg('Please enter Debit/Credit Note No.');
      return;
    }
    if (!displayDate.trim()) {
      setErrorMsg('Please enter Debit/Credit Note Date.');
      return;
    }
    if (noteType === 'Select') {
      setErrorMsg('Please select Note Type (Credit or Debit).');
      return;
    }
    if (pos === 'Select') {
      setErrorMsg('Please select Place of Supply (POS).');
      return;
    }

    // Collect totals from rate rows
    let totalTaxable = 0;
    let totalIgst = 0;
    let totalCess = 0;
    let primaryRate = 18;

    Object.entries(rateItems).forEach(([rateKey, row]) => {
      if (row.taxable && parseFloat(row.taxable) > 0) {
        const rateNum = parseFloat(rateKey);
        const tVal = parseFloat(row.taxable) || 0;
        const effectiveRate = isDifferential ? rateNum * 0.65 : rateNum;
        const igstVal = Math.round((tVal * effectiveRate / 100) * 100) / 100;
        const cessVal = parseFloat(row.cess) || 0;

        totalTaxable += tVal;
        totalIgst += igstVal;
        totalCess += cessVal;
        primaryRate = rateNum;
      }
    });

    const parsedNoteVal = parseFloat(noteValue) || Math.round((totalTaxable + totalIgst + totalCess) * 100) / 100;
    if (parsedNoteVal <= 0 && totalTaxable <= 0) {
      setErrorMsg('Please enter taxable value in at least one rate category.');
      return;
    }

    const noteRecord = {
      supplierGstin: taxpayerGstin,
      cdnurType: cdnurType,
      noteNumber: noteNumber.trim().toUpperCase(),
      invoiceNo: noteNumber.trim().toUpperCase(),
      noteDate: isoDate,
      invoiceDate: isoDate,
      noteType: noteType,
      noteValue: parsedNoteVal,
      totalInvoiceValue: parsedNoteVal,
      placeOfSupply: pos,
      supplyType: supplyType,
      differentialPercentage: isDifferential,
      ratePercent: primaryRate,
      taxableValue: Math.round(totalTaxable * 100) / 100,
      igst: Math.round(totalIgst * 100) / 100,
      cgst: 0.0,
      sgst: 0.0,
      cess: Math.round(totalCess * 100) / 100,
      source: 'GSTR-1/IFF',
      irn: '',
      irnDate: null,
      returnPeriod: typeof getMonthCode === 'function' ? getMonthCode(period) : '102026',
      financialYear: financialYear,
      invoiceType: 'CDNUR',
      itemDetailsJson: JSON.stringify(rateItems),
      createdAt: new Date().toISOString()
    };

    setIsSaving(true);

    let savedBackend = null;
    try {
      // 1. Save to Backend Database API (MongoDB)
      const res = await api.addCdnurNote(noteRecord, taxpayerStateCode);
      if (res && res.id) {
        savedBackend = res;
      }
    } catch (err) {
      console.warn('Backend API save failed, continuing with local storage:', err);
    }

    const finalRecord = savedBackend || { ...noteRecord, id: `CDNUR-${Date.now()}` };

    // 2. Save to local storage for instant offline reactivity (scoped to taxpayer GSTIN)
    saveUserCdnurNote(period, finalRecord, taxpayerGstin);

    setIsSaving(false);

    // 3. Callback to show Image 1 with the newly saved record
    if (onSaveSuccess) {
      onSaveSuccess(finalRecord);
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px', fontFamily: 'inherit' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>

        {/* Top Breadcrumb matching Image 2 */}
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
            <span style={{ color: '#2563EB', cursor: 'pointer' }} onClick={onBack}>Dashboard</span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span style={{ color: '#2563EB', cursor: 'pointer' }} onClick={onBack}>Returns</span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span style={{ color: '#2563EB', cursor: 'pointer' }} onClick={onBack}>GSTR-1/IFF</span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span style={{ color: '#1E293B', fontWeight: 600 }}>CDNUR</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Bar matching Image 2 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          padding: '10px 18px',
          borderRadius: '2px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <h2 style={{
            fontSize: '15px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px'
          }}>
            Credit/Debit Notes (Unregistered)- Add Note
          </h2>
        </div>

        {/* Sub-header Bar: Teal Back Button + Mandatory Indicator matching Image 2 */}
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
            title="Back to CDNUR records"
            id="cdnurBackBtn"
            style={{
              backgroundColor: '#00BFA5',
              border: 'none',
              borderRadius: '50%',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#FFFFFF',
              boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
            }}
          >
            <ArrowLeft size={16} />
          </button>

          <div style={{ fontSize: '12px', color: '#DC2626', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '16px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>
        </div>

        {/* Error message banner if validation fails */}
        {errorMsg && (
          <div style={{
            backgroundColor: '#FEE2E2',
            border: '1px solid #FCA5A5',
            color: '#991B1B',
            padding: '10px 16px',
            borderRadius: '3px',
            fontSize: '13px',
            marginBottom: '16px'
          }}>
            {errorMsg}
          </div>
        )}

        {/* Differential Rate Checkbox matching Image 2 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '3px',
          padding: '12px 16px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <input
            type="checkbox"
            id="differentialCheck"
            checked={isDifferential}
            onChange={(e) => {
              const checked = e.target.checked;
              setIsDifferential(checked);
              calculateTotalValue(rateItems, checked);
            }}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <label
            htmlFor="differentialCheck"
            style={{ fontSize: '13px', color: '#1E293B', cursor: 'pointer', userSelect: 'none' }}
          >
            Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?
          </label>
        </div>

        {/* Main Form Fields Grid matching Image 2 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '3px',
          padding: '20px 24px',
          marginBottom: '24px'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '18px 24px',
            marginBottom: '16px'
          }}>
            {/* Row 1, Col 1: Type • (Options from Image 3: Select, B2CL, Exports with payment, Exports without payment) */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                <span>Type</span>
                <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
              </label>
              <select
                id="cdnurTypeSelect"
                value={cdnurType}
                onChange={(e) => handleTypeChange(e.target.value)}
                style={{
                  width: '100%',
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="Select">Select</option>
                <option value="B2CL">B2CL</option>
                <option value="Exports with payment">Exports with payment</option>
                <option value="Exports without payment">Exports without payment</option>
              </select>
            </div>

            {/* Row 1, Col 2: Debit/Credit Note No. • */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                <span>Debit/Credit Note No.</span>
                <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
              </label>
              <input
                type="text"
                id="noteNumberInput"
                placeholder=""
                value={noteNumber}
                onChange={(e) => setNoteNumber(e.target.value.toUpperCase())}
                maxLength={16}
                style={{
                  width: '100%',
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              />
            </div>

            {/* Row 1, Col 3: Debit/Credit Note Date • */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                <span>Debit/Credit Note Date</span>
                <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
              </label>
              <div style={{ position: 'relative', width: '100%' }}>
                <input
                  type="text"
                  id="noteDisplayDateInput"
                  placeholder="DD/MM/YYYY"
                  value={displayDate}
                  onChange={handleDisplayDateChange}
                  style={{
                    width: '100%',
                    height: '36px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '3px',
                    padding: '0 36px 0 12px',
                    fontSize: '13px',
                    color: '#1E293B',
                    backgroundColor: '#FFFFFF',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
                <input
                  type="date"
                  id="hiddenDatePicker"
                  value={isoDate}
                  onChange={handleIsoDateChange}
                  style={{
                    position: 'absolute',
                    right: '6px',
                    top: '6px',
                    width: '26px',
                    height: '24px',
                    opacity: 0,
                    cursor: 'pointer',
                    zIndex: 2
                  }}
                />
                <div style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: '#64748B',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <Calendar size={17} />
                </div>
              </div>
            </div>

            {/* Row 2, Col 1: Note value (₹) • */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                <span>Note value (&#8377;)</span>
                <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
              </label>
              <input
                type="text"
                id="noteValueInput"
                placeholder="0.00"
                value={noteValue}
                onChange={(e) => setNoteValue(e.target.value)}
                style={{
                  width: '100%',
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  boxSizing: 'border-box',
                  outline: 'none',
                  textAlign: 'right'
                }}
              />
            </div>

            {/* Row 2, Col 2: Note Type • (Options from Image 4: Select, Credit, Debit) */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '2px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                <span>Note Type</span>
                <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
              </label>
              <select
                id="noteTypeSelect"
                value={noteType}
                onChange={(e) => setNoteType(e.target.value)}
                style={{
                  width: '100%',
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="Select">Select</option>
                <option value="Credit">Credit</option>
                <option value="Debit">Debit</option>
              </select>
            </div>

            {/* Row 2, Col 3: POS ⓘ • */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                <span>POS</span>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '13px',
                  height: '13px',
                  borderRadius: '50%',
                  backgroundColor: '#000000',
                  color: '#FFFFFF',
                  fontSize: '9px',
                  fontWeight: 'bold',
                  lineHeight: 1
                }}>i</span>
                <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
              </label>
              <select
                id="posSelect"
                value={pos}
                onChange={(e) => handlePosChange(e.target.value)}
                style={{
                  width: '100%',
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="Select">Select</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Row 3, Col 1: Supply type (Disabled) */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Supply type
              </label>
              <input
                type="text"
                readOnly
                value={supplyType}
                style={{
                  width: '100%',
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#64748B',
                  backgroundColor: '#F1F5F9',
                  boxSizing: 'border-box',
                  outline: 'none',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            {/* Row 3, Col 2: Empty placeholder */}
            <div />

            {/* Row 3, Col 3: Empty placeholder */}
            <div />

            {/* Row 4, Col 1: Source */}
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
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#64748B',
                  backgroundColor: '#F1F5F9',
                  boxSizing: 'border-box',
                  outline: 'none',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            {/* Row 4, Col 2: IRN */}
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
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#64748B',
                  backgroundColor: '#F1F5F9',
                  boxSizing: 'border-box',
                  outline: 'none',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            {/* Row 4, Col 3: IRN date */}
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
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#64748B',
                  backgroundColor: '#F1F5F9',
                  boxSizing: 'border-box',
                  outline: 'none',
                  cursor: 'not-allowed'
                }}
              />
            </div>
          </div>
        </div>

        {/* Item details Table matching Image 2 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '3px',
          padding: '16px 20px',
          marginBottom: '24px'
        }}>
          <h3 style={{
            fontSize: '14.5px',
            fontWeight: 700,
            color: '#1E3A8A',
            margin: '0 0 14px 0',
            letterSpacing: '0.2px'
          }}>
            Item details
          </h3>

          <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F1F5F9', color: '#1E293B' }}>
                  <th rowSpan={2} style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '18%', textAlign: 'center' }}>
                    Rate (%)
                  </th>
                  <th rowSpan={2} style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '28%', textAlign: 'center' }}>
                    Taxable value (&#8377;) <span style={{ color: '#DC2626' }}>•</span>
                  </th>
                  <th colSpan={2} style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 700, borderBottom: '1px solid #CBD5E1' }}>
                    Amount of Tax
                  </th>
                </tr>
                <tr style={{ backgroundColor: '#F1F5F9', color: '#1E293B' }}>
                  <th style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '27%', textAlign: 'center' }}>
                    Integrated tax (&#8377;) <span style={{ color: '#DC2626' }}>•</span>
                  </th>
                  <th style={{ padding: '8px 12px', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '27%', textAlign: 'center' }}>
                    Cess (&#8377;)
                  </th>
                </tr>
              </thead>
              <tbody>
                {TAX_RATE_LIST.map(({ label, rate }, idx) => {
                  const effectiveRate = isDifferential ? rate * 0.65 : rate;
                  const row = rateItems[rate] || { taxable: '', cess: '' };
                  const tVal = parseFloat(row.taxable) || 0;
                  const igstVal = tVal > 0 ? ((tVal * effectiveRate) / 100).toFixed(2) : '';

                  return (
                    <tr
                      key={label}
                      style={{
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                        borderBottom: '1px solid #E2E8F0'
                      }}
                    >
                      {/* Rate Column */}
                      <td style={{ padding: '6px 14px', borderRight: '1px solid #E2E8F0', fontWeight: 600, color: '#1E293B', textAlign: 'center' }}>
                        {label} {isDifferential && rate > 0 ? `(Eff. ${(rate * 0.65).toFixed(2)}%)` : ''}
                      </td>

                      {/* Taxable value Column */}
                      <td style={{ padding: '6px 12px', borderRight: '1px solid #E2E8F0' }}>
                        <input
                          type="number"
                          step="0.01"
                          placeholder=""
                          value={row.taxable}
                          onChange={(e) => handleTaxableChange(rate, e.target.value)}
                          style={{
                            width: '100%',
                            height: '30px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            padding: '0 8px',
                            fontSize: '12.5px',
                            textAlign: 'right',
                            boxSizing: 'border-box',
                            outline: 'none',
                            backgroundColor: '#FFFFFF'
                          }}
                        />
                      </td>

                      {/* Integrated tax Column (Auto-calculated, Disabled / Read-only) */}
                      <td style={{ padding: '6px 12px', borderRight: '1px solid #E2E8F0' }}>
                        <input
                          type="text"
                          readOnly
                          value={igstVal}
                          placeholder=""
                          style={{
                            width: '100%',
                            height: '30px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            padding: '0 8px',
                            fontSize: '12.5px',
                            textAlign: 'right',
                            backgroundColor: '#F1F5F9',
                            color: '#475569',
                            boxSizing: 'border-box',
                            outline: 'none',
                            cursor: 'not-allowed'
                          }}
                        />
                      </td>

                      {/* Cess Column */}
                      <td style={{ padding: '6px 12px' }}>
                        <input
                          type="number"
                          step="0.01"
                          placeholder=""
                          value={row.cess}
                          onChange={(e) => handleCessChange(rate, e.target.value)}
                          style={{
                            width: '100%',
                            height: '30px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            padding: '0 8px',
                            fontSize: '12.5px',
                            textAlign: 'right',
                            boxSizing: 'border-box',
                            outline: 'none',
                            backgroundColor: '#FFFFFF'
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Buttons Row matching Image 2 */}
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
            id="cdnurFormBackBtn"
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              border: '1px solid #94A3B8',
              padding: '7px 24px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer'
            }}
          >
            BACK
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            id="cdnurFormSaveBtn"
            style={{
              backgroundColor: '#1E3A8A',
              color: '#FFFFFF',
              border: 'none',
              padding: '7px 28px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              letterSpacing: '0.3px',
              opacity: isSaving ? 0.7 : 1
            }}
          >
            {isSaving ? 'SAVING...' : 'SAVE'}
          </button>
        </div>

      </div>
    </div>
  );
}
