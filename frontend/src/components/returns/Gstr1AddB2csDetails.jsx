import React, { useState, useEffect, useRef } from 'react';
import { Globe, HelpCircle, Info, ChevronDown } from 'lucide-react';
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

const TAX_RATES = ['Select', '0', '0.1', '0.25', '1', '1.5', '3', '5', '6', '7.5', '12', '18', '28', '40'];

export default function Gstr1AddB2csDetails({
  currentTaxpayer = {},
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess
}) {
  const taxpayerStateCode = (currentTaxpayer?.gstin || '37AAICG1062F1ZT').substring(0, 2);

  const [pos, setPos] = useState('Select');
  const [taxableValue, setTaxableValue] = useState('');
  const [isDifferential, setIsDifferential] = useState(false);
  const [rate, setRate] = useState('Select');
  const [cess, setCess] = useState('0.00');
  const [errorMsg, setErrorMsg] = useState('');

  // Dropdown open state for custom Rate select matching Screenshot 2
  const [isRateOpen, setIsRateOpen] = useState(false);
  const rateDropdownRef = useRef(null);

  // Close dropdown when clicked outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (rateDropdownRef.current && !rateDropdownRef.current.contains(event.target)) {
        setIsRateOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute supply type based on POS vs taxpayer state code
  const getSupplyType = () => {
    if (!pos || pos === 'Select') return '';
    const posCode = pos.substring(0, 2);
    return posCode === taxpayerStateCode ? 'Intra-State' : 'Inter-State';
  };

  const supplyType = getSupplyType();

  // Compute tax amounts
  const numTaxable = parseFloat(taxableValue) || 0;
  const numRate = rate === 'Select' ? 0 : parseFloat(rate) || 0;
  const multiplier = isDifferential ? 0.65 : 1.0;

  let integratedTax = 0;
  let centralTax = 0;
  let stateTax = 0;

  if (numRate > 0 && numTaxable > 0) {
    if (supplyType === 'Inter-State') {
      integratedTax = (numTaxable * (numRate / 100)) * multiplier;
    } else if (supplyType === 'Intra-State') {
      const halfRate = numRate / 2;
      centralTax = (numTaxable * (halfRate / 100)) * multiplier;
      stateTax = (numTaxable * (halfRate / 100)) * multiplier;
    }
  }

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (pos === 'Select') {
      setErrorMsg('Please select Place of Supply (POS).');
      return;
    }

    if (!taxableValue || isNaN(numTaxable) || numTaxable <= 0) {
      setErrorMsg('Please enter a valid Taxable Value greater than 0.');
      return;
    }

    if (rate === 'Select') {
      setErrorMsg('Please select a Tax Rate.');
      return;
    }

    const newRecord = {
      id: `B2CS-${Date.now()}`,
      pos,
      supplyType,
      isDifferential,
      rate: `${numRate}%`,
      taxableValue: numTaxable,
      integratedTax: parseFloat(integratedTax.toFixed(2)),
      centralTax: parseFloat(centralTax.toFixed(2)),
      stateTax: parseFloat(stateTax.toFixed(2)),
      cess: parseFloat(parseFloat(cess || 0).toFixed(2)),
      applicableRateDesc: isDifferential ? 'Differential (65%)' : 'Standard Rate',
      createdAt: new Date().toISOString()
    };

    try {
      const periodCode = typeof getMonthCode === 'function' ? getMonthCode(period) : '102026';
      const backendPayload = {
        supplierGstin: currentTaxpayer?.gstin || '27AABCA1234F1Z8',
        returnPeriod: periodCode,
        financialYear: financialYear,
        placeOfSupply: pos,
        supplyType: supplyType,
        taxableValue: numTaxable,
        ratePercent: numRate,
        differentialPercentage: isDifferential,
        igst: parseFloat(integratedTax.toFixed(2)),
        cgst: parseFloat(centralTax.toFixed(2)),
        sgst: parseFloat(stateTax.toFixed(2)),
        cess: parseFloat(parseFloat(cess || 0).toFixed(2)),
        applicableRateDesc: newRecord.applicableRateDesc
      };
      const savedRes = await api.saveGstr1B2cs(backendPayload, taxpayerStateCode);
      if (savedRes && savedRes.id) {
        newRecord.id = savedRes.id;
      }
    } catch (err) {
      console.warn('Backend API save failed for B2CS, persisting locally:', err);
    }

    if (onSaveSuccess) {
      onSaveSuccess(newRecord);
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Breadcrumb matching Screenshot 2 */}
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
              onClick={onBack} 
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>B2CS</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Bar matching Screenshot 2 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          borderRadius: '2px',
          padding: '10px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
            B2CS- Add Details
          </h2>
          <div style={{
            backgroundColor: '#0284C7',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer'
          }} title="Help">
            ?
          </div>
        </div>

        {/* Mandatory indicator */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px', width: '100%' }}>
          <span style={{ fontSize: '12px', color: '#334155', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ color: '#DC2626', fontSize: '14px' }}>●</span> Indicates Mandatory Fields
          </span>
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

          {/* Row 1: POS, Taxable Value, Supply Type */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '24px',
            marginBottom: '20px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            {/* POS */}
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
                  fontSize: '13px',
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

            {/* Taxable value (₹) */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                <span>Taxable value (₹)</span>
                <span style={{ color: '#DC2626' }}>•</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={taxableValue}
                onChange={(e) => setTaxableValue(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Supply Type (Read only) */}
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
                  fontSize: '13px',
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

          {/* Row 2: Checkbox for differential percentage */}
          <div style={{ marginBottom: '22px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              id="b2cs-differential"
              checked={isDifferential}
              onChange={(e) => setIsDifferential(e.target.checked)}
              style={{
                width: '15px',
                height: '15px',
                cursor: 'pointer',
                accentColor: '#1E3A8A'
              }}
            />
            <label
              htmlFor="b2cs-differential"
              style={{
                fontSize: '12px',
                color: '#334155',
                cursor: 'pointer',
                lineHeight: 1.4
              }}
            >
              Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?
            </label>
          </div>

          {/* Row 3: Rate dropdown matching Screenshot 2 */}
          <div style={{
            backgroundColor: '#F8FAFC',
            padding: '16px',
            borderRadius: '2px',
            border: '1px solid #F1F5F9',
            marginBottom: '20px'
          }}>
            <div style={{ maxWidth: '320px', position: 'relative' }} ref={rateDropdownRef}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                <span>Rate</span>
                <span style={{ color: '#DC2626' }}>•</span>
              </label>

              {/* Rate Select Trigger matching Screenshot 2 */}
              <div
                onClick={() => setIsRateOpen(!isRateOpen)}
                style={{
                  width: '100%',
                  padding: '7px 12px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: rate === 'Select' ? '#64748B' : '#1E293B',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  boxSizing: 'border-box'
                }}
              >
                <span>{rate}</span>
                <ChevronDown size={15} color="#64748B" />
              </div>

              {/* Custom Popup Dropdown matching Screenshot 2 */}
              {isRateOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  width: '100%',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '10px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18)',
                  marginTop: '4px',
                  zIndex: 9999,
                  overflow: 'hidden',
                  border: '1px solid #E2E8F0',
                  maxHeight: '260px',
                  overflowY: 'auto'
                }}>
                  {TAX_RATES.map((r) => {
                    const isSelected = rate === r;
                    const isHeaderOption = r === 'Select';
                    return (
                      <div
                        key={r}
                        onClick={() => {
                          setRate(r);
                          setIsRateOpen(false);
                        }}
                        style={{
                          padding: '7px 14px',
                          fontSize: '13px',
                          cursor: 'pointer',
                          backgroundColor: isSelected ? '#8198D6' : '#FFFFFF',
                          color: isSelected ? '#FFFFFF' : '#1E293B',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          transition: 'background-color 0.1s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.backgroundColor = '#F1F5F9';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.backgroundColor = '#FFFFFF';
                        }}
                      >
                        {isSelected && <span style={{ fontWeight: 700, fontSize: '12px' }}>✓</span>}
                        <span>{r}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Auto-computed Tax Heads */}
            {rate !== 'Select' && (
              <div style={{
                marginTop: '18px',
                display: 'grid',
                gridTemplateColumns: supplyType === 'Intra-State' ? '1fr 1fr 1fr' : '1fr 1fr',
                gap: '20px'
              }}>
                {supplyType === 'Intra-State' ? (
                  <>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                        Central Tax (₹)
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={centralTax.toFixed(2)}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: '#F1F5F9',
                          color: '#0F172A',
                          fontWeight: 600,
                          outline: 'none',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                        State/UT Tax (₹)
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={stateTax.toFixed(2)}
                        style={{
                          width: '100%',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: '#F1F5F9',
                          color: '#0F172A',
                          fontWeight: 600,
                          outline: 'none',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Integrated Tax (₹)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={integratedTax.toFixed(2)}
                      style={{
                        width: '100%',
                        padding: '7px 10px',
                        fontSize: '13px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        backgroundColor: '#F1F5F9',
                        color: '#0F172A',
                        fontWeight: 600,
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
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
                      padding: '7px 10px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      backgroundColor: '#FFFFFF',
                      color: '#1E293B',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons Row matching Screenshot 2 */}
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
                padding: '8px 24px',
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
