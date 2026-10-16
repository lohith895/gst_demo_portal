import React, { useState, useEffect } from 'react';
import { ArrowLeft, Info, Calendar } from 'lucide-react';
import { INDIAN_STATES } from './Gstr1AddInvoice';
import { api } from '../../services/api';
import { getMonthCode } from '../../services/returnsFilingState';

const B2CL_RATES = [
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

export default function Gstr1AddB2clInvoice({
  currentTaxpayer,
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onSaveSuccess
}) {
  // Supplier State from current taxpayer
  const supplierState = currentTaxpayer?.stateCode || (currentTaxpayer?.gstin ? currentTaxpayer.gstin.substring(0, 2) : '27');

  // Form Fields matching Image 3
  const [isDifferentialTax, setIsDifferentialTax] = useState(false);
  const [pos, setPos] = useState('');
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
  const [supplyType, setSupplyType] = useState('Inter-State');
  const [totalInvoiceValue, setTotalInvoiceValue] = useState('');
  const [validationError, setValidationError] = useState('');

  // Rate Rows: object indexed by rate number: { taxable: '', igst: '', cgst: '', sgst: '', cess: '' }
  const [rateData, setRateData] = useState(() => {
    const initial = {};
    B2CL_RATES.forEach(item => {
      initial[item.rate] = { taxable: '', igst: '', cgst: '', sgst: '', cess: '' };
    });
    return initial;
  });

  // Calculate Supply Type when POS changes
  const handlePosChange = (e) => {
    const val = e.target.value;
    setPos(val);
    if (!val || val === 'Select') {
      setSupplyType('Inter-State');
      return;
    }
    const posStateCode = val.split('-')[0].trim();
    if (posStateCode === String(supplierState).trim()) {
      setSupplyType('Intra-State');
    } else {
      setSupplyType('Inter-State');
    }
  };

  // Recalculate taxes for all rates whenever isDifferentialTax or supplyType changes
  useEffect(() => {
    setRateData(prev => {
      const next = { ...prev };
      B2CL_RATES.forEach(({ rate }) => {
        const taxableNum = parseFloat(next[rate].taxable);
        if (!isNaN(taxableNum) && taxableNum > 0) {
          const effectiveRate = isDifferentialTax ? (rate * 0.65) : rate;
          if (supplyType === 'Inter-State') {
            const igst = ((taxableNum * effectiveRate) / 100).toFixed(2);
            next[rate] = { ...next[rate], igst, cgst: '0.00', sgst: '0.00' };
          } else {
            const halfTax = ((taxableNum * (effectiveRate / 2)) / 100).toFixed(2);
            next[rate] = { ...next[rate], igst: '0.00', cgst: halfTax, sgst: halfTax };
          }
        }
      });
      return next;
    });
  }, [isDifferentialTax, supplyType]);

  // Handle Taxable Value change for a specific rate row
  const handleTaxableChange = (rate, value) => {
    setRateData(prev => {
      const row = { ...prev[rate], taxable: value };
      const taxableNum = parseFloat(value);
      if (!isNaN(taxableNum) && taxableNum > 0) {
        const effectiveRate = isDifferentialTax ? (rate * 0.65) : rate;
        if (supplyType === 'Inter-State') {
          row.igst = ((taxableNum * effectiveRate) / 100).toFixed(2);
          row.cgst = '0.00';
          row.sgst = '0.00';
        } else {
          const halfTax = ((taxableNum * (effectiveRate / 2)) / 100).toFixed(2);
          row.igst = '0.00';
          row.cgst = halfTax;
          row.sgst = halfTax;
        }
      } else {
        row.igst = '';
        row.cgst = '';
        row.sgst = '';
        row.cess = '';
      }
      return { ...prev, [rate]: row };
    });
  };

  // Handle manual tax editing if desired
  const handleTaxFieldChange = (rate, field, value) => {
    setRateData(prev => ({
      ...prev,
      [rate]: {
        ...prev[rate],
        [field]: value
      }
    }));
  };

  // Auto calculate sum of all entered taxable + tax + cess to auto-fill or suggest totalInvoiceValue
  const handleAutoFillTotal = () => {
    let sum = 0;
    B2CL_RATES.forEach(({ rate }) => {
      const row = rateData[rate];
      const t = parseFloat(row.taxable) || 0;
      const igst = parseFloat(row.igst) || 0;
      const cgst = parseFloat(row.cgst) || 0;
      const sgst = parseFloat(row.sgst) || 0;
      const cess = parseFloat(row.cess) || 0;
      sum += (t + igst + cgst + sgst + cess);
    });
    if (sum > 0) {
      setTotalInvoiceValue(sum.toFixed(2));
    }
  };

  // Validation and Save
  const handleSave = async () => {
    setValidationError('');
    if (!pos || pos === 'Select') {
      setValidationError('Please select Place of Supply (POS).');
      return;
    }
    if (!invoiceNo.trim()) {
      setValidationError('Please enter Invoice Number.');
      return;
    }
    if (!invoiceDate.trim()) {
      setValidationError('Please enter Invoice Date.');
      return;
    }
    const invoiceValNum = parseFloat(totalInvoiceValue);
    if (isNaN(invoiceValNum) || invoiceValNum <= 0) {
      setValidationError('Please enter a valid Total Invoice Value (₹).');
      return;
    }

    // Check if at least one item has taxable value > 0
    const activeItems = [];
    B2CL_RATES.forEach(({ rate, label }) => {
      const row = rateData[rate];
      const taxNum = parseFloat(row.taxable);
      if (!isNaN(taxNum) && taxNum > 0) {
        activeItems.push({
          rate,
          rateLabel: label,
          taxableValue: taxNum,
          igst: parseFloat(row.igst) || 0,
          cgst: parseFloat(row.cgst) || 0,
          sgst: parseFloat(row.sgst) || 0,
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
    const totalCgst = activeItems.reduce((acc, i) => acc + i.cgst, 0);
    const totalSgst = activeItems.reduce((acc, i) => acc + i.sgst, 0);
    const totalCess = activeItems.reduce((acc, i) => acc + i.cess, 0);

    const newInvoice = {
      pos,
      posCode: pos.split('-')[0].trim(),
      posName: pos.split('-')[1] ? pos.split('-')[1].trim() : pos,
      invoiceNo: invoiceNo.trim().toUpperCase(),
      invoiceDate: invoiceDate.trim(),
      totalValue: invoiceValNum,
      supplyType,
      isDifferentialTax,
      items: activeItems,
      rate: activeItems.map(i => i.rateLabel).join(', '),
      taxableValue: totalTaxable,
      igst: totalIgst,
      cgst: totalCgst,
      sgst: totalSgst,
      cess: totalCess,
      createdAt: new Date().toISOString()
    };

    try {
      const periodCode = typeof getMonthCode === 'function' ? getMonthCode(period) : '102026';
      const backendPayload = {
        ...newInvoice,
        supplierGstin: currentTaxpayer?.gstin || '27AABCA1234F1Z8',
        returnPeriod: periodCode,
        financialYear: financialYear,
        totalInvoiceValue: invoiceValNum,
        ratePercent: activeItems[0]?.rate || 18,
        itemDetailsJson: JSON.stringify(activeItems)
      };
      const savedRes = await api.saveGstr1B2cl(backendPayload, supplierState);
      if (savedRes && savedRes.id) {
        newInvoice.id = savedRes.id;
      }
    } catch (err) {
      console.warn('Backend API save failed for B2CL, persisting locally:', err);
    }

    if (onSaveSuccess) {
      onSaveSuccess(newInvoice);
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Teal Header matching Image 3 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          borderRadius: '2px',
          padding: '10px 18px',
          marginBottom: '16px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
            B2C(Large) Invoices- Details
          </h2>
        </div>

        {/* Back Circle Arrow & Mandatory Indicator matching Image 3 */}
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

        {/* Differential Tax Checkbox Card matching Image 3 */}
        <div style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          padding: '14px 18px',
          borderRadius: '2px',
          marginBottom: '18px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <input
            type="checkbox"
            id="differentialTaxCheck"
            checked={isDifferentialTax}
            onChange={(e) => setIsDifferentialTax(e.target.checked)}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <label
            htmlFor="differentialTaxCheck"
            style={{ fontSize: '12.5px', color: '#1E293B', cursor: 'pointer', userSelect: 'none' }}
          >
            Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?
          </label>
        </div>

        {/* Invoice Header Details Form matching Image 3 */}
        <div style={{ marginBottom: '22px' }}>
          
          {/* Row 1: POS, Invoice no., Invoice date */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
            marginBottom: '16px'
          }}>
            {/* POS */}
            <div>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '12.5px',
                color: '#1E293B',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                <span>POS</span>
                <span title="Place of Supply">
                  <Info size={13} color="#475569" style={{ cursor: 'pointer' }} />
                </span>
                <span style={{ color: '#EF4444' }}>•</span>
              </label>
              <select
                value={pos}
                onChange={handlePosChange}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  fontSize: '13px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              >
                <option value="">Select</option>
                {INDIAN_STATES.map(s => (
                  <option key={s.code} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Invoice no. */}
            <div>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
                fontSize: '12.5px',
                color: '#1E293B',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                <span>Invoice no.</span>
                <span style={{ color: '#EF4444' }}>•</span>
              </label>
              <input
                type="text"
                placeholder=""
                maxLength={16}
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value.toUpperCase())}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  fontSize: '13px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Invoice date */}
            <div>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
                fontSize: '12.5px',
                color: '#1E293B',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                <span>Invoice date</span>
                <span style={{ color: '#EF4444' }}>•</span>
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                backgroundColor: '#FFFFFF',
                padding: '0 10px',
                boxSizing: 'border-box'
              }}>
                <input
                  type="text"
                  placeholder="DD/MM/YYYY"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 0',
                    border: 'none',
                    fontSize: '13px',
                    color: '#1E293B',
                    outline: 'none'
                  }}
                />
                <Calendar size={15} color="#64748B" style={{ cursor: 'pointer' }} />
              </div>
            </div>
          </div>

          {/* Row 2: Supply Type, Total invoice value */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px'
          }}>
            {/* Supply Type */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12.5px',
                color: '#1E293B',
                marginBottom: '6px',
                fontWeight: 500
              }}>
                Supply Type
              </label>
              <input
                type="text"
                readOnly
                disabled
                value={supplyType}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  fontSize: '13px',
                  backgroundColor: '#E2E8F0',
                  color: '#475569',
                  outline: 'none',
                  cursor: 'not-allowed',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Total invoice value */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                  fontSize: '12.5px',
                  color: '#1E293B',
                  fontWeight: 500
                }}>
                  <span>Total invoice value (₹)</span>
                  <span style={{ color: '#EF4444' }}>•</span>
                </label>
                <button
                  type="button"
                  onClick={handleAutoFillTotal}
                  title="Auto-fill total invoice value from item amounts"
                  style={{
                    border: 'none',
                    background: 'none',
                    color: '#2563EB',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    padding: 0
                  }}
                >
                  Auto-fill Total
                </button>
              </div>
              <input
                type="number"
                step="0.01"
                placeholder=""
                value={totalInvoiceValue}
                onChange={(e) => setTotalInvoiceValue(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  fontSize: '13px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Empty grid cell to maintain alignment matching Image 3 */}
            <div />
          </div>
        </div>

        {/* Section Heading: Item details matching Image 3 */}
        <h3 style={{
          fontSize: '14px',
          fontWeight: 700,
          color: '#1E3A8A',
          margin: '24px 0 12px 0'
        }}>
          Item details
        </h3>

        {/* Item Details Table matching Image 3 */}
        <div style={{
          border: '1px solid #CBD5E1',
          borderRadius: '2px',
          overflowX: 'auto',
          backgroundColor: '#FFFFFF',
          marginBottom: '28px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              {/* Row 1 Headers */}
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                <th
                  rowSpan={2}
                  style={{
                    padding: '10px 14px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    borderRight: '1px solid #CBD5E1',
                    width: '15%'
                  }}
                >
                  Rate (%)
                </th>
                <th
                  rowSpan={2}
                  style={{
                    padding: '10px 14px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    borderRight: '1px solid #CBD5E1',
                    width: '35%'
                  }}
                >
                  <span>Taxable value (₹)</span>
                  <span style={{ color: '#EF4444', marginLeft: '3px' }}>•</span>
                </th>
                <th
                  colSpan={supplyType === 'Inter-State' ? 2 : 3}
                  style={{
                    padding: '8px 14px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    borderBottom: '1px solid #CBD5E1'
                  }}
                >
                  Amount of Tax
                </th>
              </tr>

              {/* Row 2 Headers under Amount of Tax */}
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                {supplyType === 'Inter-State' ? (
                  <>
                    <th style={{
                      padding: '8px 12px',
                      textAlign: 'center',
                      fontWeight: 700,
                      color: '#1E293B',
                      borderRight: '1px solid #CBD5E1',
                      width: '25%'
                    }}>
                      <span>Integrated tax (₹)</span>
                      <span style={{ color: '#EF4444', marginLeft: '3px' }}>•</span>
                    </th>
                    <th style={{
                      padding: '8px 12px',
                      textAlign: 'center',
                      fontWeight: 700,
                      color: '#1E293B',
                      width: '25%'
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
                      width: '18%'
                    }}>
                      <span>Central tax (₹)</span>
                      <span style={{ color: '#EF4444', marginLeft: '3px' }}>•</span>
                    </th>
                    <th style={{
                      padding: '8px 12px',
                      textAlign: 'center',
                      fontWeight: 700,
                      color: '#1E293B',
                      borderRight: '1px solid #CBD5E1',
                      width: '18%'
                    }}>
                      <span>State/UT tax (₹)</span>
                      <span style={{ color: '#EF4444', marginLeft: '3px' }}>•</span>
                    </th>
                    <th style={{
                      padding: '8px 12px',
                      textAlign: 'center',
                      fontWeight: 700,
                      color: '#1E293B',
                      width: '14%'
                    }}>
                      Cess (₹)
                    </th>
                  </>
                )}
              </tr>
            </thead>

            <tbody>
              {B2CL_RATES.map(({ rate, label }) => {
                const row = rateData[rate] || { taxable: '', igst: '', cgst: '', sgst: '', cess: '' };
                const hasTaxable = parseFloat(row.taxable) > 0;

                return (
                  <tr key={rate} style={{ borderBottom: '1px solid #E2E8F0' }}>
                    {/* Rate (%) */}
                    <td style={{
                      padding: '8px 14px',
                      textAlign: 'center',
                      fontWeight: 500,
                      color: '#1E293B',
                      borderRight: '1px solid #CBD5E1'
                    }}>
                      {label}
                    </td>

                    {/* Taxable value (₹) input */}
                    <td style={{
                      padding: '6px 12px',
                      borderRight: '1px solid #CBD5E1'
                    }}>
                      <input
                        type="number"
                        step="0.01"
                        placeholder=""
                        value={row.taxable}
                        onChange={(e) => handleTaxableChange(rate, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          fontSize: '13px',
                          backgroundColor: '#FFFFFF',
                          color: '#1E293B',
                          outline: 'none',
                          boxSizing: 'border-box'
                        }}
                      />
                    </td>

                    {/* Inter-State Columns */}
                    {supplyType === 'Inter-State' ? (
                      <>
                        {/* Integrated Tax */}
                        <td style={{
                          padding: '6px 12px',
                          borderRight: '1px solid #CBD5E1',
                          backgroundColor: hasTaxable ? '#FFFFFF' : '#F1F5F9'
                        }}>
                          <input
                            type="number"
                            step="0.01"
                            readOnly={!hasTaxable}
                            disabled={!hasTaxable}
                            value={row.igst}
                            onChange={(e) => handleTaxFieldChange(rate, 'igst', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: hasTaxable ? '1px solid #CBD5E1' : '1px solid #E2E8F0',
                              borderRadius: '2px',
                              fontSize: '13px',
                              backgroundColor: hasTaxable ? '#FFFFFF' : '#EFEFEF',
                              color: '#1E293B',
                              outline: 'none',
                              cursor: hasTaxable ? 'text' : 'not-allowed',
                              boxSizing: 'border-box'
                            }}
                          />
                        </td>

                        {/* Cess */}
                        <td style={{
                          padding: '6px 12px',
                          backgroundColor: hasTaxable ? '#FFFFFF' : '#F1F5F9'
                        }}>
                          <input
                            type="number"
                            step="0.01"
                            readOnly={!hasTaxable}
                            disabled={!hasTaxable}
                            value={row.cess}
                            onChange={(e) => handleTaxFieldChange(rate, 'cess', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: hasTaxable ? '1px solid #CBD5E1' : '1px solid #E2E8F0',
                              borderRadius: '2px',
                              fontSize: '13px',
                              backgroundColor: hasTaxable ? '#FFFFFF' : '#EFEFEF',
                              color: '#1E293B',
                              outline: 'none',
                              cursor: hasTaxable ? 'text' : 'not-allowed',
                              boxSizing: 'border-box'
                            }}
                          />
                        </td>
                      </>
                    ) : (
                      <>
                        {/* Central Tax */}
                        <td style={{
                          padding: '6px 12px',
                          borderRight: '1px solid #CBD5E1',
                          backgroundColor: hasTaxable ? '#FFFFFF' : '#F1F5F9'
                        }}>
                          <input
                            type="number"
                            step="0.01"
                            readOnly={!hasTaxable}
                            disabled={!hasTaxable}
                            value={row.cgst}
                            onChange={(e) => handleTaxFieldChange(rate, 'cgst', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: hasTaxable ? '1px solid #CBD5E1' : '1px solid #E2E8F0',
                              borderRadius: '2px',
                              fontSize: '13px',
                              backgroundColor: hasTaxable ? '#FFFFFF' : '#EFEFEF',
                              color: '#1E293B',
                              outline: 'none',
                              cursor: hasTaxable ? 'text' : 'not-allowed',
                              boxSizing: 'border-box'
                            }}
                          />
                        </td>

                        {/* State Tax */}
                        <td style={{
                          padding: '6px 12px',
                          borderRight: '1px solid #CBD5E1',
                          backgroundColor: hasTaxable ? '#FFFFFF' : '#F1F5F9'
                        }}>
                          <input
                            type="number"
                            step="0.01"
                            readOnly={!hasTaxable}
                            disabled={!hasTaxable}
                            value={row.sgst}
                            onChange={(e) => handleTaxFieldChange(rate, 'sgst', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: hasTaxable ? '1px solid #CBD5E1' : '1px solid #E2E8F0',
                              borderRadius: '2px',
                              fontSize: '13px',
                              backgroundColor: hasTaxable ? '#FFFFFF' : '#EFEFEF',
                              color: '#1E293B',
                              outline: 'none',
                              cursor: hasTaxable ? 'text' : 'not-allowed',
                              boxSizing: 'border-box'
                            }}
                          />
                        </td>

                        {/* Cess */}
                        <td style={{
                          padding: '6px 12px',
                          backgroundColor: hasTaxable ? '#FFFFFF' : '#F1F5F9'
                        }}>
                          <input
                            type="number"
                            step="0.01"
                            readOnly={!hasTaxable}
                            disabled={!hasTaxable}
                            value={row.cess}
                            onChange={(e) => handleTaxFieldChange(rate, 'cess', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 10px',
                              border: hasTaxable ? '1px solid #CBD5E1' : '1px solid #E2E8F0',
                              borderRadius: '2px',
                              fontSize: '13px',
                              backgroundColor: hasTaxable ? '#FFFFFF' : '#EFEFEF',
                              color: '#1E293B',
                              outline: 'none',
                              cursor: hasTaxable ? 'text' : 'not-allowed',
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

        {/* Action Buttons matching Image 3 (Bottom Right) */}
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
          >
            SAVE
          </button>
        </div>

      </div>
    </div>
  );
}
