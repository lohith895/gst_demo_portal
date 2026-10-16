import React, { useState } from 'react';
import { Globe, Info } from 'lucide-react';
import { saveUserAdvanceAdjustmentRecord, getMonthCode } from '../../services/returnsFilingState';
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

export default function Gstr1AddAdvanceAdjustmentDetails({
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
    // Allow numbers and decimals only
    const sanitized = amount.replace(/[^0-9.]/g, '');
    updated[rateVal].grossAdvance = sanitized;
    setRateItems(updated);
  };

  // Handle Cess input change for a rate row
  const handleCessChange = (rateVal, amount) => {
    const updated = { ...rateItems };
    if (!updated[rateVal]) {
      updated[rateVal] = { grossAdvance: '', cess: '' };
    }
    const sanitized = amount.replace(/[^0-9.]/g, '');
    updated[rateVal].cess = sanitized;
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
      setErrorMsg('Please enter Gross Advance Adjusted in at least one rate category.');
      return;
    }

    const totalTax = totalCgst + totalSgst + totalIgst + totalCess;
    const sanitizedPos = pos.replaceAll(/[^a-zA-Z0-9]/g, '');

    const adjustmentRecord = {
      supplierGstin: taxpayerGstin,
      placeOfSupply: pos,
      pos: pos,
      supplyType: supplyType,
      differentialPercentage: isDifferential,
      ratePercent: primaryRate,
      taxableValue: Math.round(totalGrossAdvance * 100) / 100,
      grossAdvanceAdjusted: Math.round(totalGrossAdvance * 100) / 100,
      cgst: Math.round(totalCgst * 100) / 100,
      sgst: Math.round(totalSgst * 100) / 100,
      igst: Math.round(totalIgst * 100) / 100,
      cess: Math.round(totalCess * 100) / 100,
      totalTax: Math.round(totalTax * 100) / 100,
      totalInvoiceValue: Math.round((totalGrossAdvance + totalTax) * 100) / 100,
      invoiceNo: `ATA-${sanitizedPos}-${typeof getMonthCode === 'function' ? getMonthCode(period) : '102026'}`,
      returnPeriod: typeof getMonthCode === 'function' ? getMonthCode(period) : '102026',
      financialYear: financialYear,
      invoiceType: 'ADVANCE_ADJUSTMENT',
      itemDetailsJson: JSON.stringify(rateItems),
      createdAt: new Date().toISOString()
    };

    setIsSaving(true);

    let savedBackend = null;
    try {
      // 1. Save to backend database API (MongoDB)
      const res = await api.addAdvanceAdjustmentRecord(adjustmentRecord, taxpayerHomeState);
      if (res && res.id) {
        savedBackend = res;
      }
    } catch (err) {
      console.warn('Backend API save failed, continuing with local storage:', err);
    }

    const finalRecord = savedBackend || { ...adjustmentRecord, id: `ATA-${Date.now()}` };

    // 2. Save to local storage for fast reactivity (scoped to taxpayer GSTIN)
    saveUserAdvanceAdjustmentRecord(period, finalRecord, taxpayerGstin);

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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>Adjustment of Advances</span>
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
            fontWeight: 600,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px'
          }}>
            Tax already paid on invoices issued in the current period - Add Details
          </h2>
        </div>

        {/* Main Content Card matching Image 2 & Image 3 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '2px',
          padding: '18px 24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          marginBottom: '20px'
        }}>

          {/* Note & Mandatory Indicator matching Image 2 & Image 3 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '20px',
            marginBottom: '14px'
          }}>
            <div style={{ fontSize: '13px', color: '#1E293B', lineHeight: '1.5', flex: 1 }}>
              <span style={{ fontWeight: 400 }}>
                Note: Declare the amount of advance for which tax has already been paid receipt of consideration in an earlier period and invoices issued in the current period for the supplies
              </span>
            </div>
            <div style={{
              fontSize: '12px',
              color: '#1E293B',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>&bull;</span>
              <span>Indicates Mandatory Fields</span>
            </div>
          </div>

          {/* Form Fields: POS & Supply Type matching Image 2 & Image 3 */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(280px, 340px) minmax(280px, 340px)',
            gap: '24px',
            marginBottom: '18px',
            alignItems: 'start'
          }}>
            {/* POS dropdown */}
            <div>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                <span>POS</span>
                <Info size={13} style={{ color: '#1E293B', cursor: 'help' }} />
                <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>&bull;</span>
              </label>
              <select
                id="posSelect"
                value={pos}
                onChange={(e) => handlePosChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  outline: 'none',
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

            {/* Supply Type (read-only) */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: '#1E293B',
                marginBottom: '6px'
              }}>
                Supply Type
              </label>
              <input
                type="text"
                readOnly
                value={supplyType}
                placeholder=""
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  color: '#1E293B',
                  backgroundColor: '#E5E7EB',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  outline: 'none',
                  cursor: 'not-allowed',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Differential Percentage Checkbox matching Image 2 & Image 3 */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            marginBottom: pos !== 'Select' ? '24px' : '36px'
          }}>
            <input
              type="checkbox"
              id="diffTaxRate"
              checked={isDifferential}
              onChange={(e) => setIsDifferential(e.target.checked)}
              style={{
                marginTop: '3px',
                width: '15px',
                height: '15px',
                cursor: 'pointer',
                accentColor: '#1B4687'
              }}
            />
            <label
              htmlFor="diffTaxRate"
              style={{
                fontSize: '13px',
                color: '#1E293B',
                cursor: 'pointer',
                lineHeight: '1.4'
              }}
            >
              Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?
            </label>
          </div>

          {/* Error Message if any */}
          {errorMsg && (
            <div style={{
              backgroundColor: '#FEF2F2',
              border: '1px solid #FCA5A5',
              color: '#B91C1C',
              padding: '8px 12px',
              borderRadius: '2px',
              fontSize: '12px',
              marginBottom: '16px'
            }}>
              {errorMsg}
            </div>
          )}

          {/* Dynamic Item details section matching Image 3 (appears when POS is selected) */}
          {pos !== 'Select' && (
            <div style={{ marginTop: '10px', marginBottom: '24px' }}>
              <h3 style={{
                fontSize: '14.5px',
                fontWeight: 700,
                color: '#1B4687',
                marginBottom: '12px',
                letterSpacing: '0.1px'
              }}>
                Item details
              </h3>

              <div style={{ border: '1px solid #CBD5E1', borderRadius: '2px', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    {/* Header Row 1 matching Image 3 */}
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                      <th
                        rowSpan={2}
                        style={{
                          width: '100px',
                          padding: '9px 12px',
                          textAlign: 'center',
                          fontWeight: 700,
                          color: '#1E293B',
                          borderRight: '1px solid #CBD5E1'
                        }}
                      >
                        Rate (%)
                      </th>
                      <th
                        rowSpan={2}
                        style={{
                          minWidth: '280px',
                          padding: '9px 14px',
                          textAlign: 'center',
                          fontWeight: 700,
                          color: '#1E293B',
                          borderRight: '1px solid #CBD5E1'
                        }}
                      >
                        Gross Advance Adjusted (excluding tax) (₹) <span style={{ color: '#DC2626' }}>*</span>
                      </th>
                      <th
                        colSpan={isIntraState ? 3 : 2}
                        style={{
                          padding: '8px 12px',
                          textAlign: 'center',
                          fontWeight: 700,
                          color: '#1E293B',
                          borderBottom: '1px solid #CBD5E1'
                        }}
                      >
                        Amount of Tax
                      </th>
                    </tr>

                    {/* Header Row 2 matching Image 3: Intra-State vs Inter-State */}
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                      {isIntraState ? (
                        <>
                          <th style={{
                            padding: '8px 12px',
                            textAlign: 'center',
                            fontWeight: 700,
                            color: '#1E293B',
                            borderRight: '1px solid #CBD5E1',
                            minWidth: '150px'
                          }}>
                            Central tax (₹) <span style={{ color: '#DC2626' }}>*</span>
                          </th>
                          <th style={{
                            padding: '8px 12px',
                            textAlign: 'center',
                            fontWeight: 700,
                            color: '#1E293B',
                            borderRight: '1px solid #CBD5E1',
                            minWidth: '150px'
                          }}>
                            State/UT tax (₹) <span style={{ color: '#DC2626' }}>*</span>
                          </th>
                          <th style={{
                            padding: '8px 12px',
                            textAlign: 'center',
                            fontWeight: 700,
                            color: '#1E293B',
                            minWidth: '130px'
                          }}>
                            Cess (₹)
                          </th>
                        </>
                      ) : (
                        <>
                          <th style={{
                            padding: '8px 12px',
                            textAlign: 'center',
                            fontWeight: 700,
                            color: '#1E293B',
                            borderRight: '1px solid #CBD5E1',
                            minWidth: '180px'
                          }}>
                            Integrated tax (₹) <span style={{ color: '#DC2626' }}>*</span>
                          </th>
                          <th style={{
                            padding: '8px 12px',
                            textAlign: 'center',
                            fontWeight: 700,
                            color: '#1E293B',
                            minWidth: '130px'
                          }}>
                            Cess (₹)
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {TAX_RATE_LIST.map((item, idx) => {
                      const rateVal = item.rate;
                      const rowData = rateItems[rateVal] || { grossAdvance: '', cess: '' };
                      const grossNum = parseFloat(rowData.grossAdvance) || 0;
                      const hasGross = rowData.grossAdvance !== '' && !isNaN(grossNum) && grossNum > 0;

                      // Calculate tax amounts
                      const effectiveRate = isDifferential ? rateVal * 0.65 : rateVal;
                      let calculatedCgst = '';
                      let calculatedSgst = '';
                      let calculatedIgst = '';

                      if (hasGross) {
                        if (isIntraState) {
                          const halfRate = effectiveRate / 2;
                          calculatedCgst = ((grossNum * halfRate) / 100).toFixed(2);
                          calculatedSgst = ((grossNum * halfRate) / 100).toFixed(2);
                        } else {
                          calculatedIgst = ((grossNum * effectiveRate) / 100).toFixed(2);
                        }
                      }

                      return (
                        <tr
                          key={item.label}
                          style={{
                            borderBottom: idx === TAX_RATE_LIST.length - 1 ? 'none' : '1px solid #E2E8F0',
                            backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA'
                          }}
                        >
                          {/* Rate Column */}
                          <td style={{
                            padding: '8px 12px',
                            textAlign: 'center',
                            fontWeight: 600,
                            color: '#1E293B',
                            borderRight: '1px solid #E2E8F0'
                          }}>
                            {item.label}
                          </td>

                          {/* Gross Advance Adjusted Column */}
                          <td style={{
                            padding: '6px 12px',
                            borderRight: '1px solid #E2E8F0'
                          }}>
                            <input
                              type="text"
                              value={rowData.grossAdvance}
                              onChange={(e) => handleGrossAdvanceChange(rateVal, e.target.value)}
                              placeholder=""
                              style={{
                                width: '100%',
                                padding: '6px 10px',
                                fontSize: '13px',
                                color: '#1E293B',
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #CBD5E1',
                                borderRadius: '2px',
                                outline: 'none',
                                boxSizing: 'border-box'
                              }}
                            />
                          </td>

                          {/* Tax Columns */}
                          {isIntraState ? (
                            <>
                              {/* Central Tax (auto-calculated, disabled) */}
                              <td style={{ padding: '6px 12px', borderRight: '1px solid #E2E8F0' }}>
                                <input
                                  type="text"
                                  readOnly
                                  value={calculatedCgst}
                                  placeholder=""
                                  style={{
                                    width: '100%',
                                    padding: '6px 10px',
                                    fontSize: '13px',
                                    color: '#1E293B',
                                    backgroundColor: '#EDEDED',
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '2px',
                                    outline: 'none',
                                    cursor: 'not-allowed',
                                    boxSizing: 'border-box'
                                  }}
                                />
                              </td>

                              {/* State/UT Tax (auto-calculated, disabled) */}
                              <td style={{ padding: '6px 12px', borderRight: '1px solid #E2E8F0' }}>
                                <input
                                  type="text"
                                  readOnly
                                  value={calculatedSgst}
                                  placeholder=""
                                  style={{
                                    width: '100%',
                                    padding: '6px 10px',
                                    fontSize: '13px',
                                    color: '#1E293B',
                                    backgroundColor: '#EDEDED',
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '2px',
                                    outline: 'none',
                                    cursor: 'not-allowed',
                                    boxSizing: 'border-box'
                                  }}
                                />
                              </td>

                              {/* Cess */}
                              <td style={{ padding: '6px 12px' }}>
                                <input
                                  type="text"
                                  value={rowData.cess}
                                  onChange={(e) => handleCessChange(rateVal, e.target.value)}
                                  placeholder=""
                                  style={{
                                    width: '100%',
                                    padding: '6px 10px',
                                    fontSize: '13px',
                                    color: '#1E293B',
                                    backgroundColor: '#EDEDED',
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '2px',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                  }}
                                />
                              </td>
                            </>
                          ) : (
                            <>
                              {/* Integrated Tax (auto-calculated, disabled) */}
                              <td style={{ padding: '6px 12px', borderRight: '1px solid #E2E8F0' }}>
                                <input
                                  type="text"
                                  readOnly
                                  value={calculatedIgst}
                                  placeholder=""
                                  style={{
                                    width: '100%',
                                    padding: '6px 10px',
                                    fontSize: '13px',
                                    color: '#1E293B',
                                    backgroundColor: '#EDEDED',
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '2px',
                                    outline: 'none',
                                    cursor: 'not-allowed',
                                    boxSizing: 'border-box'
                                  }}
                                />
                              </td>

                              {/* Cess */}
                              <td style={{ padding: '6px 12px' }}>
                                <input
                                  type="text"
                                  value={rowData.cess}
                                  onChange={(e) => handleCessChange(rateVal, e.target.value)}
                                  placeholder=""
                                  style={{
                                    width: '100%',
                                    padding: '6px 10px',
                                    fontSize: '13px',
                                    color: '#1E293B',
                                    backgroundColor: '#EDEDED',
                                    border: '1px solid #CBD5E1',
                                    borderRadius: '2px',
                                    outline: 'none',
                                    boxSizing: 'border-box'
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

        </div>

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
