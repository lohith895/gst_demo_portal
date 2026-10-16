import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import { saveUserAdvanceTaxRecord, getMonthCode } from '../../services/returnsFilingState';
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

export default function Gstr1AddAdvanceTaxDetails({
  currentTaxpayer = {},
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess
}) {
  // Taxpayer home state code
  const taxpayerGstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const taxpayerHomeState = currentTaxpayer?.stateCode || taxpayerGstin.substring(0, 2) || '37';

  // Form states matching Image 2
  const [pos, setPos] = useState('Select');
  const [supplyType, setSupplyType] = useState('');
  const [isDifferential, setIsDifferential] = useState(false);

  // Rate rows state: map of rate -> { grossAdvance: '', cess: '' }
  const [rateItems, setRateItems] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Handle POS Selection (Transition from Image 2 to Image 3)
  const handlePosChange = (val) => {
    setPos(val);
    if (val === 'Select') {
      setSupplyType('');
      return;
    }
    const selectedStateCode = val.substring(0, 2);
    // If selected POS state equals taxpayer's home state -> Intra-State, else Inter-State
    if (selectedStateCode === taxpayerHomeState) {
      setSupplyType('Intra-State');
    } else {
      setSupplyType('Inter-State');
    }
  };

  // Handle Gross Advance input change for a rate row
  const handleGrossAdvanceChange = (rateVal, amount) => {
    const updated = { ...rateItems };
    if (!updated[rateVal]) {
      updated[rateVal] = { grossAdvance: '', cess: '' };
    }
    updated[rateVal].grossAdvance = amount;
    setRateItems(updated);
  };

  // Handle Cess input change for a rate row
  const handleCessChange = (rateVal, amount) => {
    const updated = { ...rateItems };
    if (!updated[rateVal]) {
      updated[rateVal] = { grossAdvance: '', cess: '' };
    }
    updated[rateVal].cess = amount;
    setRateItems(updated);
  };

  const isIntraState = supplyType === 'Intra-State';
  const isInterState = supplyType === 'Inter-State';

  const handleSave = async () => {
    setErrorMsg('');

    if (pos === 'Select') {
      setErrorMsg('Please select Place of Supply (POS).');
      return;
    }

    let totalGrossAdvance = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;
    let totalCess = 0;
    let primaryRate = 18;

    Object.entries(rateItems).forEach(([rateKey, row]) => {
      if (row.grossAdvance && parseFloat(row.grossAdvance) > 0) {
        const rateNum = parseFloat(rateKey);
        const grossVal = parseFloat(row.grossAdvance) || 0;
        const effectiveRate = isDifferential ? rateNum * 0.65 : rateNum;
        const cessVal = parseFloat(row.cess) || 0;

        totalGrossAdvance += grossVal;
        totalCess += cessVal;
        primaryRate = rateNum;

        if (isIntraState) {
          const halfRate = effectiveRate / 2;
          const cgstVal = Math.round((grossVal * halfRate / 100) * 100) / 100;
          const sgstVal = Math.round((grossVal * halfRate / 100) * 100) / 100;
          totalCgst += cgstVal;
          totalSgst += sgstVal;
        } else {
          const igstVal = Math.round((grossVal * effectiveRate / 100) * 100) / 100;
          totalIgst += igstVal;
        }
      }
    });

    if (totalGrossAdvance <= 0) {
      setErrorMsg('Please enter Gross Advance Received in at least one rate category.');
      return;
    }

    const totalTax = totalCgst + totalSgst + totalIgst + totalCess;
    const sanitizedPos = pos.replaceAll(/[^a-zA-Z0-9]/g, '');

    const advanceRecord = {
      supplierGstin: taxpayerGstin,
      placeOfSupply: pos,
      pos: pos,
      supplyType: supplyType,
      differentialPercentage: isDifferential,
      ratePercent: primaryRate,
      taxableValue: Math.round(totalGrossAdvance * 100) / 100,
      grossAdvanceReceived: Math.round(totalGrossAdvance * 100) / 100,
      cgst: Math.round(totalCgst * 100) / 100,
      sgst: Math.round(totalSgst * 100) / 100,
      igst: Math.round(totalIgst * 100) / 100,
      cess: Math.round(totalCess * 100) / 100,
      totalTax: Math.round(totalTax * 100) / 100,
      totalInvoiceValue: Math.round((totalGrossAdvance + totalTax) * 100) / 100,
      invoiceNo: `AT-${sanitizedPos}-${typeof getMonthCode === 'function' ? getMonthCode(period) : '102026'}`,
      returnPeriod: typeof getMonthCode === 'function' ? getMonthCode(period) : '102026',
      financialYear: financialYear,
      invoiceType: 'ADVANCE_RECEIVED',
      itemDetailsJson: JSON.stringify(rateItems),
      createdAt: new Date().toISOString()
    };

    setIsSaving(true);

    let savedBackend = null;
    try {
      // 1. Save to backend database API (MongoDB)
      const res = await api.addAdvanceTaxRecord(advanceRecord, taxpayerHomeState);
      if (res && res.id) {
        savedBackend = res;
      }
    } catch (err) {
      console.warn('Backend API save failed, continuing with local storage:', err);
    }

    const finalRecord = savedBackend || { ...advanceRecord, id: `AT-${Date.now()}` };

    // 2. Save to local storage for fast reactivity (scoped to taxpayer GSTIN)
    saveUserAdvanceTaxRecord(period, finalRecord, taxpayerGstin);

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

        {/* Top Breadcrumb matching Image 2 & Image 3 */}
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>Tax Liability (Advances Received)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Bar matching Image 2 & Image 3 */}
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
            Tax Liability (Advance Received) - Add Details
          </h2>
        </div>

        {/* Note Bar & Mandatory Indicator matching Image 2 & Image 3 */}
        <div style={{
          marginBottom: '14px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '8px' }}>
            Note: Declare here the tax liability arising on account of receipt of consideration for which invoices have not been issued in the same tax period.
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '12px', color: '#DC2626', fontWeight: 500, alignItems: 'center', gap: '4px' }}>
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

        {/* Top Form Box: POS and Supply Type matching Image 2 & Image 3 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '2px',
          padding: '18px 24px',
          marginBottom: '18px'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '24px',
            maxWidth: '720px'
          }}>
            {/* Field 1: POS ⓘ • */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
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

            {/* Field 2: Supply Type (Disabled / Readonly) */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Supply Type
              </label>
              <input
                type="text"
                readOnly
                id="supplyTypeInput"
                value={supplyType}
                placeholder=""
                style={{
                  width: '100%',
                  height: '36px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '0 12px',
                  fontSize: '13px',
                  color: '#475569',
                  backgroundColor: '#F1F5F9',
                  boxSizing: 'border-box',
                  outline: 'none',
                  cursor: 'not-allowed'
                }}
              />
            </div>
          </div>
        </div>

        {/* Differential Rate Checkbox matching Image 2 & Image 3 */}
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
            onChange={(e) => setIsDifferential(e.target.checked)}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <label
            htmlFor="differentialCheck"
            style={{ fontSize: '13px', color: '#1E293B', cursor: 'pointer', userSelect: 'none' }}
          >
            Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?
          </label>
        </div>

        {/* Item details Table: Visible only when POS is selected (Image 3) */}
        {pos !== 'Select' && (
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
                  {/* Header Row 1 */}
                  <tr style={{ backgroundColor: '#F1F5F9', color: '#1E293B' }}>
                    <th rowSpan={2} style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '14%', textAlign: 'center' }}>
                      Rate (%)
                    </th>
                    <th rowSpan={2} style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '38%', textAlign: 'center' }}>
                      Gross Advance Received (excluding tax) (&#8377;) <span style={{ color: '#DC2626' }}>*</span>
                    </th>
                    <th colSpan={isIntraState ? 3 : 2} style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 700, borderBottom: '1px solid #CBD5E1' }}>
                      Amount of Tax
                    </th>
                  </tr>

                  {/* Header Row 2: Intra-State shows Central tax & State/UT tax; Inter-State shows Integrated tax */}
                  <tr style={{ backgroundColor: '#F1F5F9', color: '#1E293B' }}>
                    {isIntraState ? (
                      <>
                        <th style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '16%', textAlign: 'center' }}>
                          Central tax (&#8377;) <span style={{ color: '#DC2626' }}>*</span>
                        </th>
                        <th style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '16%', textAlign: 'center' }}>
                          State/UT tax (&#8377;) <span style={{ color: '#DC2626' }}>*</span>
                        </th>
                        <th style={{ padding: '8px 12px', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '16%', textAlign: 'center' }}>
                          Cess (&#8377;)
                        </th>
                      </>
                    ) : (
                      <>
                        <th style={{ padding: '8px 12px', borderRight: '1px solid #CBD5E1', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '24%', textAlign: 'center' }}>
                          Integrated tax (&#8377;) <span style={{ color: '#DC2626' }}>*</span>
                        </th>
                        <th style={{ padding: '8px 12px', borderBottom: '1px solid #CBD5E1', fontWeight: 700, width: '24%', textAlign: 'center' }}>
                          Cess (&#8377;)
                        </th>
                      </>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {TAX_RATE_LIST.map(({ label, rate }, idx) => {
                    const row = rateItems[rate] || { grossAdvance: '', cess: '' };
                    const grossVal = parseFloat(row.grossAdvance) || 0;
                    const effectiveRate = isDifferential ? rate * 0.65 : rate;

                    // Intra-State: Split into 50% CGST and 50% SGST
                    const halfRate = effectiveRate / 2;
                    const cgstVal = grossVal > 0 ? ((grossVal * halfRate) / 100).toFixed(2) : '';
                    const sgstVal = grossVal > 0 ? ((grossVal * halfRate) / 100).toFixed(2) : '';

                    // Inter-State: 100% IGST
                    const igstVal = grossVal > 0 ? ((grossVal * effectiveRate) / 100).toFixed(2) : '';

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

                        {/* Gross Advance Received (excluding tax) (₹) Column */}
                        <td style={{ padding: '6px 12px', borderRight: '1px solid #E2E8F0' }}>
                          <input
                            type="number"
                            step="0.01"
                            placeholder=""
                            value={row.grossAdvance}
                            onChange={(e) => handleGrossAdvanceChange(rate, e.target.value)}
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

                        {/* Tax Columns */}
                        {isIntraState ? (
                          <>
                            {/* Central tax (CGST) Column (Auto-calculated, Read-only) */}
                            <td style={{ padding: '6px 12px', borderRight: '1px solid #E2E8F0' }}>
                              <input
                                type="text"
                                readOnly
                                value={cgstVal}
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

                            {/* State/UT tax (SGST) Column (Auto-calculated, Read-only) */}
                            <td style={{ padding: '6px 12px', borderRight: '1px solid #E2E8F0' }}>
                              <input
                                type="text"
                                readOnly
                                value={sgstVal}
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
                          </>
                        ) : (
                          <>
                            {/* Integrated tax (IGST) Column (Auto-calculated, Read-only) */}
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
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Action Buttons Row matching Image 2 & Image 3 */}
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
            id="atFormBackBtn"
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
            id="atFormSaveBtn"
            style={{
              backgroundColor: '#204A85',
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
