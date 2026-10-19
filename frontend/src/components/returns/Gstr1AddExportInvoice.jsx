import React, { useState, useEffect } from 'react';
import { ArrowLeft, Globe, Calendar, Check, ChevronDown } from 'lucide-react';
import GstDatePicker from '../common/GstDatePicker';
import { api } from '../../services/api';
import { getMonthCode } from '../../services/returnsFilingState';

export const EXPORT_RATES = [
  { rate: 0, label: '0%' },
  { rate: 0.1, label: '0.1%' },
  { rate: 0.25, label: '0.25%' },
  { rate: 1, label: '1%' },
  { rate: 1.5, label: '1.5%' },
  { rate: 3, label: '3%' },
  { rate: 5, label: '5%' },
  { rate: 6, label: '6%' },
  { rate: 7.5, label: '7.5%' },
  { rate: 12, label: '12%' },
  { rate: 18, label: '18%' },
  { rate: 28, label: '28%' },
  { rate: 40, label: '40%' }
];

export default function Gstr1AddExportInvoice({
  currentTaxpayer,
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess
}) {
  // Form fields matching Image 2
  const [invoiceNo, setInvoiceNo] = useState('');
  
  // Format current date as DD/MM/YYYY
  const getTodayFormatted = () => {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  const [invoiceDate, setInvoiceDate] = useState(getTodayFormatted());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [portCode, setPortCode] = useState('');
  const [shippingBillNo, setShippingBillNo] = useState('');
  const [shippingBillDate, setShippingBillDate] = useState('');
  const [showShippingDatePicker, setShowShippingDatePicker] = useState(false);
  const [totalInvoiceValue, setTotalInvoiceValue] = useState('');

  // GST Payment options matching Image 3: 'With Payment of Tax' vs 'Without Payment of Tax'
  const [gstPayment, setGstPayment] = useState('With Payment of Tax');
  const [isGstPaymentOpen, setIsGstPaymentOpen] = useState(false);

  const [validationError, setValidationError] = useState('');

  // Rate Rows: object indexed by rate number: { taxable: '', igst: '', cess: '' }
  const [rateData, setRateData] = useState(() => {
    const initial = {};
    EXPORT_RATES.forEach(item => {
      initial[item.rate] = { taxable: '', igst: '', cess: '' };
    });
    return initial;
  });

  // Recalculate IGST whenever gstPayment changes
  useEffect(() => {
    setRateData(prev => {
      const next = { ...prev };
      EXPORT_RATES.forEach(({ rate }) => {
        const taxableNum = parseFloat(next[rate].taxable);
        if (!isNaN(taxableNum) && taxableNum > 0) {
          if (gstPayment === 'With Payment of Tax') {
            const igst = ((taxableNum * rate) / 100).toFixed(2);
            next[rate] = { ...next[rate], igst };
          } else {
            next[rate] = { ...next[rate], igst: '0.00' };
          }
        }
      });
      return next;
    });
  }, [gstPayment]);

  // Handle Taxable Value change for a specific rate row
  const handleTaxableChange = (rate, value) => {
    setRateData(prev => {
      const row = { ...prev[rate], taxable: value };
      const taxableNum = parseFloat(value);
      if (!isNaN(taxableNum) && taxableNum > 0) {
        if (gstPayment === 'With Payment of Tax') {
          row.igst = ((taxableNum * rate) / 100).toFixed(2);
        } else {
          row.igst = '0.00';
        }
      } else {
        row.igst = '';
        row.cess = '';
      }
      return { ...prev, [rate]: row };
    });
  };

  const handleCessChange = (rate, value) => {
    setRateData(prev => ({
      ...prev,
      [rate]: {
        ...prev[rate],
        cess: value
      }
    }));
  };

  const handleIgstChange = (rate, value) => {
    setRateData(prev => ({
      ...prev,
      [rate]: {
        ...prev[rate],
        igst: value
      }
    }));
  };

  // Auto-calculate suggested total invoice value if user hasn't typed one
  useEffect(() => {
    let sum = 0;
    EXPORT_RATES.forEach(({ rate }) => {
      const row = rateData[rate];
      const t = parseFloat(row.taxable) || 0;
      const igst = parseFloat(row.igst) || 0;
      const cess = parseFloat(row.cess) || 0;
      sum += (t + igst + cess);
    });
    if (sum > 0 && !totalInvoiceValue) {
      setTotalInvoiceValue(sum.toFixed(2));
    }
  }, [rateData]);

  // Validation and Save
  const handleSave = async () => {
    setValidationError('');
    if (!invoiceNo.trim()) {
      setValidationError('Please enter Invoice number.');
      return;
    }
    if (!invoiceDate.trim()) {
      setValidationError('Please enter Invoice date.');
      return;
    }
    const invoiceValNum = parseFloat(totalInvoiceValue);
    if (isNaN(invoiceValNum) || invoiceValNum <= 0) {
      setValidationError('Please enter a valid Total invoice value (₹).');
      return;
    }

    // Check if at least one rate row has taxable value > 0
    const activeItems = [];
    EXPORT_RATES.forEach(({ rate, label }) => {
      const row = rateData[rate];
      const taxNum = parseFloat(row.taxable);
      if (!isNaN(taxNum) && taxNum > 0) {
        activeItems.push({
          rate,
          rateLabel: label,
          taxableValue: taxNum,
          igst: parseFloat(row.igst) || 0,
          cess: parseFloat(row.cess) || 0
        });
      }
    });

    if (activeItems.length === 0) {
      setValidationError('Please enter taxable value for at least one tax rate row.');
      return;
    }

    const totalTaxable = activeItems.reduce((acc, i) => acc + i.taxableValue, 0);
    const totalIgst = activeItems.reduce((acc, i) => acc + i.igst, 0);
    const totalCess = activeItems.reduce((acc, i) => acc + i.cess, 0);

    const newInvoice = {
      invoiceNo: invoiceNo.trim().toUpperCase(),
      invoiceDate: invoiceDate.trim(),
      portCode: portCode.trim().toUpperCase() || '-',
      shippingBillNo: shippingBillNo.trim() || '-',
      shippingBillDate: shippingBillDate.trim() || '-',
      totalValue: invoiceValNum,
      supplyType: 'Inter-State',
      gstPayment: gstPayment,
      items: activeItems,
      rate: activeItems.map(i => i.rateLabel).join(', '),
      taxableValue: totalTaxable,
      igst: totalIgst,
      cess: totalCess,
      source: 'GSTR-1/IFF',
      createdAt: new Date().toISOString()
    };

    try {
      const periodCode = typeof getMonthCode === 'function' ? getMonthCode(period) : '102026';
      const supplierState = currentTaxpayer?.stateCode || (currentTaxpayer?.gstin ? currentTaxpayer.gstin.substring(0, 2) : '27');
      const backendPayload = {
        ...newInvoice,
        supplierGstin: currentTaxpayer?.gstin || '27AABCA1234F1Z8',
        returnPeriod: periodCode,
        financialYear: financialYear,
        totalInvoiceValue: invoiceValNum,
        ratePercent: activeItems[0]?.rate || 18,
        itemDetailsJson: JSON.stringify(activeItems)
      };
      const savedRes = await api.saveGstr1Exp(backendPayload, supplierState);
      if (savedRes && savedRes.id) {
        newInvoice.id = savedRes.id;
      }
    } catch (err) {
      console.warn('Backend API save failed for Export invoice, persisting locally:', err);
    }

    if (onSaveSuccess) {
      onSaveSuccess(newInvoice);
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Breadcrumb matching Image 2 */}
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>EXP</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header matching Image 2 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          borderRadius: '2px',
          padding: '10px 18px',
          marginBottom: '16px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <h2 style={{ fontSize: '15.5px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
            Exports - Add Details
          </h2>
        </div>

        {/* Back Circle Arrow & Mandatory Indicator matching Image 2 */}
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
            title="Go Back"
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
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}
          >
            <ArrowLeft size={16} color="#FFFFFF" strokeWidth={2.5} />
          </button>

          <div style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ color: '#EF4444', fontSize: '14px', lineHeight: 1 }}>●</span>
            <span style={{ color: '#334155' }}>Indicates Mandatory Fields</span>
          </div>
        </div>

        {/* Validation Alert */}
        {validationError && (
          <div style={{
            backgroundColor: '#FEE2E2',
            border: '1px solid #F87171',
            color: '#B91C1C',
            padding: '10px 16px',
            borderRadius: '3px',
            fontSize: '13px',
            marginBottom: '14px'
          }}>
            {validationError}
          </div>
        )}

        {/* Form Inputs Grid matching Image 2 (3 Columns) */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '20px 24px',
          borderRadius: '2px',
          marginBottom: '20px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '18px 24px'
          }}>

            {/* Row 1, Col 1: Invoice no.* */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                Invoice no.<span style={{ color: '#EF4444', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="text"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value.toUpperCase())}
                placeholder=""
                maxLength={16}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  outline: 'none',
                  backgroundColor: '#FFFFFF'
                }}
              />
            </div>

            {/* Row 1, Col 2: Invoice date* */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                Invoice date<span style={{ color: '#EF4444', marginLeft: '2px' }}>*</span>
              </label>
              <div style={{ position: 'relative', width: '100%' }}>
                <input
                  type="text"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  style={{
                    width: '100%',
                    padding: '7px 32px 7px 10px',
                    fontSize: '13px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    boxSizing: 'border-box',
                    outline: 'none',
                    backgroundColor: '#FFFFFF'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowDatePicker(prev => !prev)}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#64748B',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <Calendar size={16} />
                </button>
                {showDatePicker && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 100, marginTop: '4px' }}>
                    <GstDatePicker
                      value={invoiceDate}
                      onChange={(newDate) => {
                        setInvoiceDate(newDate);
                        setShowDatePicker(false);
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Row 1, Col 3: Port Code */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                Port Code
              </label>
              <input
                type="text"
                value={portCode}
                onChange={(e) => setPortCode(e.target.value.toUpperCase())}
                placeholder=""
                maxLength={6}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  outline: 'none',
                  backgroundColor: '#FFFFFF'
                }}
              />
            </div>

            {/* Row 2, Col 1: Shipping Bill No./Bill of Export No. */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                Shipping Bill No./Bill of Export No.
              </label>
              <input
                type="text"
                value={shippingBillNo}
                onChange={(e) => setShippingBillNo(e.target.value)}
                placeholder=""
                maxLength={15}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  outline: 'none',
                  backgroundColor: '#FFFFFF'
                }}
              />
            </div>

            {/* Row 2, Col 2: Shipping Bill Date/Bill of Export Date */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                Shipping Bill Date/Bill of Export Date
              </label>
              <div style={{ position: 'relative', width: '100%' }}>
                <input
                  type="text"
                  value={shippingBillDate}
                  onChange={(e) => setShippingBillDate(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  style={{
                    width: '100%',
                    padding: '7px 32px 7px 10px',
                    fontSize: '13px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    boxSizing: 'border-box',
                    outline: 'none',
                    backgroundColor: '#F8FAFC'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowShippingDatePicker(prev => !prev)}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#64748B',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <Calendar size={16} />
                </button>
                {showShippingDatePicker && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, zIndex: 100, marginTop: '4px' }}>
                    <GstDatePicker
                      value={shippingBillDate || '12/10/2026'}
                      onChange={(newDate) => {
                        setShippingBillDate(newDate);
                        setShowShippingDatePicker(false);
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Row 2, Col 3: Total invoice value (₹)* */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                Total invoice value (₹)<span style={{ color: '#EF4444', marginLeft: '2px' }}>*</span>
              </label>
              <input
                type="number"
                step="0.01"
                value={totalInvoiceValue}
                onChange={(e) => setTotalInvoiceValue(e.target.value)}
                placeholder=""
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  outline: 'none',
                  backgroundColor: '#FFFFFF'
                }}
              />
            </div>

            {/* Row 3, Col 1: Supply Type */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                Supply Type
              </label>
              <input
                type="text"
                value="Inter-State"
                readOnly
                disabled
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  backgroundColor: '#EEEEEE',
                  color: '#334155',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            {/* Row 3, Col 2: GST Payment* (Dropdown matching Image 3) */}
            <div style={{ position: 'relative' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                GST Payment<span style={{ color: '#EF4444', marginLeft: '2px' }}>*</span>
              </label>
              <div
                onClick={() => setIsGstPaymentOpen(prev => !prev)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: isGstPaymentOpen ? '1px solid #3B82F6' : '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                <span>{gstPayment}</span>
                <ChevronDown size={16} color="#64748B" />
              </div>

              {/* Dropdown Options Popup matching Image 3 */}
              {isGstPaymentOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: '4px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  border: '1px solid #E2E8F0',
                  zIndex: 50,
                  overflow: 'hidden',
                  padding: '4px 0'
                }}>
                  <div
                    onClick={() => {
                      setGstPayment('With Payment of Tax');
                      setIsGstPaymentOpen(false);
                    }}
                    style={{
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '13.5px',
                      fontWeight: gstPayment === 'With Payment of Tax' ? 600 : 400,
                      backgroundColor: gstPayment === 'With Payment of Tax' ? '#8198D6' : 'transparent',
                      color: gstPayment === 'With Payment of Tax' ? '#FFFFFF' : '#1E293B',
                      borderRadius: '8px',
                      margin: '2px 6px',
                      cursor: 'pointer'
                    }}
                  >
                    {gstPayment === 'With Payment of Tax' ? (
                      <Check size={16} color="#FFFFFF" strokeWidth={2.5} />
                    ) : (
                      <div style={{ width: '16px' }} />
                    )}
                    <span>With Payment of Tax</span>
                  </div>

                  <div
                    onClick={() => {
                      setGstPayment('Without Payment of Tax');
                      setIsGstPaymentOpen(false);
                    }}
                    style={{
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '13.5px',
                      fontWeight: gstPayment === 'Without Payment of Tax' ? 600 : 400,
                      backgroundColor: gstPayment === 'Without Payment of Tax' ? '#8198D6' : 'transparent',
                      color: gstPayment === 'Without Payment of Tax' ? '#FFFFFF' : '#1E293B',
                      borderRadius: '8px',
                      margin: '2px 6px',
                      cursor: 'pointer'
                    }}
                  >
                    {gstPayment === 'Without Payment of Tax' ? (
                      <Check size={16} color="#FFFFFF" strokeWidth={2.5} />
                    ) : (
                      <div style={{ width: '16px' }} />
                    )}
                    <span>Without Payment of Tax</span>
                  </div>
                </div>
              )}
            </div>

            {/* Row 3, Col 3: Empty to match 3-column layout */}
            <div />

            {/* Row 4, Col 1: Source */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                Source
              </label>
              <input
                type="text"
                value="GSTR-1/IFF"
                readOnly
                disabled
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  backgroundColor: '#EEEEEE',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            {/* Row 4, Col 2: IRN */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                IRN
              </label>
              <input
                type="text"
                value=""
                readOnly
                disabled
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  backgroundColor: '#EEEEEE',
                  cursor: 'not-allowed'
                }}
              />
            </div>

            {/* Row 4, Col 3: IRN date */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#1E293B', fontWeight: 500, marginBottom: '5px' }}>
                IRN date
              </label>
              <input
                type="text"
                value=""
                readOnly
                disabled
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  boxSizing: 'border-box',
                  backgroundColor: '#EEEEEE',
                  cursor: 'not-allowed'
                }}
              />
            </div>

          </div>
        </div>

        {/* Item details Section Header matching Image 2 */}
        <div style={{
          color: '#1E3A8A',
          fontSize: '14.5px',
          fontWeight: 700,
          margin: '24px 0 12px 0'
        }}>
          Item details
        </div>

        {/* Item details Two-Tier Table matching Image 2 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderRadius: '2px',
          overflowX: 'auto',
          marginBottom: '24px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                <th
                  rowSpan={2}
                  style={{
                    borderRight: '1px solid #CBD5E1',
                    borderBottom: '1px solid #CBD5E1',
                    padding: '10px 12px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    width: '12%'
                  }}
                >
                  Rate
                </th>
                <th
                  rowSpan={2}
                  style={{
                    borderRight: '1px solid #CBD5E1',
                    borderBottom: '1px solid #CBD5E1',
                    padding: '10px 12px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    width: '32%'
                  }}
                >
                  Taxable value (₹)<span style={{ color: '#EF4444', marginLeft: '2px' }}>*</span>
                </th>
                <th
                  colSpan={2}
                  style={{
                    borderBottom: '1px solid #CBD5E1',
                    padding: '8px 12px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B'
                  }}
                >
                  Amount of tax
                </th>
              </tr>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                <th
                  style={{
                    borderRight: '1px solid #CBD5E1',
                    borderBottom: '1px solid #CBD5E1',
                    padding: '8px 12px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    width: '28%'
                  }}
                >
                  Integrated tax (₹)<span style={{ color: '#EF4444', marginLeft: '2px' }}>*</span>
                </th>
                <th
                  style={{
                    borderBottom: '1px solid #CBD5E1',
                    padding: '8px 12px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    width: '28%'
                  }}
                >
                  CESS (₹)
                </th>
              </tr>
            </thead>
            <tbody>
              {EXPORT_RATES.map((item, idx) => {
                const row = rateData[item.rate];
                const hasTaxable = parseFloat(row.taxable) > 0;
                const isWithTax = gstPayment === 'With Payment of Tax';

                return (
                  <tr key={item.rate} style={{ borderBottom: '1px solid #E2E8F0' }}>
                    
                    {/* Rate Column */}
                    <td style={{
                      padding: '8px 12px',
                      textAlign: 'center',
                      color: '#1E293B',
                      fontWeight: 500,
                      borderRight: '1px solid #CBD5E1'
                    }}>
                      {item.label}
                    </td>

                    {/* Taxable value (₹)* Column (Editable, white box) */}
                    <td style={{
                      padding: '6px 12px',
                      borderRight: '1px solid #CBD5E1'
                    }}>
                      <input
                        type="number"
                        step="0.01"
                        value={row.taxable}
                        onChange={(e) => handleTaxableChange(item.rate, e.target.value)}
                        placeholder=""
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          fontSize: '12.5px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: '#FFFFFF',
                          textAlign: 'right',
                          outline: 'none',
                          boxSizing: 'border-box'
                        }}
                      />
                    </td>

                    {/* Integrated tax (₹)* Column */}
                    <td style={{
                      padding: '6px 12px',
                      borderRight: '1px solid #CBD5E1'
                    }}>
                      <input
                        type="number"
                        step="0.01"
                        value={row.igst}
                        onChange={(e) => handleIgstChange(item.rate, e.target.value)}
                        readOnly={!hasTaxable || !isWithTax}
                        placeholder=""
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          fontSize: '12.5px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: (hasTaxable && isWithTax) ? '#FFFFFF' : '#EEEEEE',
                          color: '#1E293B',
                          textAlign: 'right',
                          outline: 'none',
                          cursor: (hasTaxable && isWithTax) ? 'text' : 'not-allowed',
                          boxSizing: 'border-box'
                        }}
                      />
                    </td>

                    {/* CESS (₹) Column */}
                    <td style={{
                      padding: '6px 12px'
                    }}>
                      <input
                        type="number"
                        step="0.01"
                        value={row.cess}
                        onChange={(e) => handleCessChange(item.rate, e.target.value)}
                        readOnly={!hasTaxable}
                        placeholder=""
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          fontSize: '12.5px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: hasTaxable ? '#FFFFFF' : '#EEEEEE',
                          color: '#1E293B',
                          textAlign: 'right',
                          outline: 'none',
                          cursor: hasTaxable ? 'text' : 'not-allowed',
                          boxSizing: 'border-box'
                        }}
                      />
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Action Buttons matching Image 2 (Bottom Right) */}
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
            style={{
              backgroundColor: '#204982',
              color: '#FFFFFF',
              border: 'none',
              padding: '7px 28px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.3px'
            }}
          >
            SAVE
          </button>
        </div>

      </div>
    </div>
  );
}
