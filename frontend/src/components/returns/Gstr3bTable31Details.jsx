import React, { useState, useEffect } from 'react';
import { Globe, HelpCircle, X, Info } from 'lucide-react';

export default function Gstr3bTable31Details({
  currentTaxpayer = {},
  period = 'September',
  financialYear = '2026-27',
  summaryData = null,
  onBack,
  onConfirm,
  onNavigate
}) {
  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const normPeriod = period || 'September';

  // Modal for Guidance on refund of IGST paid on export of goods (Image 2)
  const [showGuidanceModal, setShowGuidanceModal] = useState(true);

  // Dismissable alert banners (Image 3)
  const [showSaveBanner, setShowSaveBanner] = useState(false);
  const [showAutoDraftBanner, setShowAutoDraftBanner] = useState(true);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Load existing or default values dynamically
  const initialRowValues = () => {
    try {
      const stored = localStorage.getItem(`gst_3b_table31_${gstin}_${normPeriod}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Error reading stored table 3.1 data', e);
    }

    // If summaryData has non-zero outward values, use them
    const t31 = summaryData?.table31;
    const hasData = t31 && (
      (t31.outwardTaxable?.taxableValue || 0) > 0 ||
      (t31.outwardTaxable?.igst || 0) > 0 ||
      (t31.outwardTaxable?.cgst || 0) > 0
    );

    if (hasData) {
      return {
        rowA: {
          taxable: t31.outwardTaxable?.taxableValue || 0,
          igst: t31.outwardTaxable?.igst || 0,
          cgst: t31.outwardTaxable?.cgst || 0,
          sgst: t31.outwardTaxable?.sgst || 0,
          cess: t31.outwardTaxable?.cess || 0
        },
        rowB: {
          taxable: t31.zeroRated?.taxableValue || 0,
          igst: t31.zeroRated?.igst || 0,
          cess: t31.zeroRated?.cess || 0
        },
        rowC: {
          taxable: t31.nilExempt?.taxableValue || 0
        },
        rowD: {
          taxable: t31.inwardReverseCharge?.taxableValue || 0,
          igst: t31.inwardReverseCharge?.igst || 0,
          cgst: t31.inwardReverseCharge?.cgst || 0,
          sgst: t31.inwardReverseCharge?.sgst || 0,
          cess: t31.inwardReverseCharge?.cess || 0
        },
        rowE: {
          taxable: t31.nonGst?.taxableValue || 0
        }
      };
    }

    // Default to the standard portal benchmark data matching Image 3
    return {
      rowA: {
        taxable: '268457.63',
        igst: '1342.37',
        cgst: '23490.00',
        sgst: '23490.00',
        cess: '0.00'
      },
      rowB: {
        taxable: '0.00',
        igst: '0.00',
        cess: '0.00'
      },
      rowC: {
        taxable: '0.00'
      },
      rowD: {
        taxable: '0.00',
        igst: '0.00',
        cgst: '0.00',
        sgst: '0.00',
        cess: '0.00'
      },
      rowE: {
        taxable: '0.00'
      }
    };
  };

  const [formData, setFormData] = useState(initialRowValues);

  const handleInputChange = (rowKey, field, val) => {
    setFormData(prev => ({
      ...prev,
      [rowKey]: {
        ...prev[rowKey],
        [field]: val
      }
    }));
  };

  const handleSaveAndConfirm = () => {
    // Calculate total summary object
    const parseNum = (v) => {
      const clean = String(v || '').replace(/,/g, '');
      const n = parseFloat(clean);
      return isNaN(n) ? 0 : n;
    };

    const rowA = {
      taxableValue: parseNum(formData.rowA?.taxable),
      igst: parseNum(formData.rowA?.igst),
      cgst: parseNum(formData.rowA?.cgst),
      sgst: parseNum(formData.rowA?.sgst),
      cess: parseNum(formData.rowA?.cess)
    };
    const rowB = {
      taxableValue: parseNum(formData.rowB?.taxable),
      igst: parseNum(formData.rowB?.igst),
      cgst: 0,
      sgst: 0,
      cess: parseNum(formData.rowB?.cess)
    };
    const rowC = {
      taxableValue: parseNum(formData.rowC?.taxable),
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0
    };
    const rowD = {
      taxableValue: parseNum(formData.rowD?.taxable),
      igst: parseNum(formData.rowD?.igst),
      cgst: parseNum(formData.rowD?.cgst),
      sgst: parseNum(formData.rowD?.sgst),
      cess: parseNum(formData.rowD?.cess)
    };
    const rowE = {
      taxableValue: parseNum(formData.rowE?.taxable),
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0
    };

    const total = {
      taxableValue: rowA.taxableValue + rowB.taxableValue + rowC.taxableValue + rowD.taxableValue + rowE.taxableValue,
      igst: rowA.igst + rowB.igst + rowD.igst,
      cgst: rowA.cgst + rowD.cgst,
      sgst: rowA.sgst + rowD.sgst,
      cess: rowA.cess + rowB.cess + rowD.cess
    };

    const result = {
      outwardTaxable: rowA,
      zeroRated: rowB,
      nilExempt: rowC,
      inwardReverseCharge: rowD,
      nonGst: rowE,
      total: total
    };

    // Store in localStorage for persistent state across reloads
    try {
      localStorage.setItem(`gst_3b_table31_${gstin}_${normPeriod}`, JSON.stringify(formData));
      localStorage.setItem(`gst_3b_table31_computed_${gstin}_${normPeriod}`, JSON.stringify(result));
    } catch (e) {
      console.warn('Error saving table 3.1 to localStorage', e);
    }

    if (onConfirm) {
      onConfirm(result);
    } else if (onBack) {
      onBack();
    }
  };

  const formatDisplay = (val) => {
    if (val === undefined || val === null || val === '') return '0.00';
    const clean = String(val).replace(/,/g, '');
    const num = parseFloat(clean);
    if (isNaN(num)) return val;
    return num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '90vh', width: '100%', paddingBottom: '60px' }}>
      
      {/* ========================================================================= */}
      {/* POPUP MODAL: Image 2 - Please confirm to below guidelines for refund... */}
      {/* ========================================================================= */}
      {showGuidanceModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '540px',
            padding: '26px 30px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
            boxSizing: 'border-box'
          }}>
            <h3 style={{
              color: '#B91C1C',
              fontSize: '15px',
              fontWeight: 700,
              margin: '0 0 14px 0',
              lineHeight: 1.4
            }}>
              Please confirm to below guidelines for refund of IGST paid on export of goods:
            </h3>

            <div style={{ fontSize: '13px', color: '#1E293B', lineHeight: 1.55 }}>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                <span style={{ fontWeight: 600 }}>a.</span>
                <span>
                  IGST amount, to be paid on export of goods/services outside India or to SEZ, are filled under table 3.1 (b) and not under table 3.1(a) or 3.1(c)
                </span>
              </div>
              <div style={{ paddingLeft: '18px' }}>
                <strong>NONE</strong> of the export invoices shall be processed for transmission to <strong>ICEGATE</strong> if correct IGST amount is not mentioned and paid through table 3.1(b) of GSTR 3B
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '22px' }}>
              <button
                type="button"
                onClick={() => setShowGuidanceModal(false)}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 28px',
                  fontSize: '13px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  minWidth: '70px',
                  letterSpacing: '0.3px'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#1D4ED8'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* HELP MODAL */}
      {/* ========================================================================= */}
      {showHelpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            maxWidth: '600px',
            width: '100%',
            padding: '22px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', color: '#1E3A8A', fontWeight: 700 }}>Table 3.1 Help & Instructions</h3>
              <button type="button" onClick={() => setShowHelpModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
              <p>• <strong>Table 3.1(a):</strong> Enter taxable outward supplies other than zero rated, nil rated, and exempted supplies.</p>
              <p>• <strong>Table 3.1(b):</strong> Outward taxable supplies (zero rated) include direct exports and supplies to SEZ developers/units.</p>
              <p>• <strong>Table 3.1(c):</strong> Other outward supplies that are nil rated or wholly exempt from GST.</p>
              <p>• <strong>Table 3.1(d):</strong> Inward supplies on which tax is payable under Reverse Charge Mechanism (RCM).</p>
              <p>• <strong>Table 3.1(e):</strong> Non-GST outward supplies (e.g. petroleum crude, high speed diesel, alcohol for human consumption).</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                style={{ backgroundColor: '#204982', color: '#FFF', border: 'none', padding: '6px 18px', borderRadius: '2px', fontWeight: 700, cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN CONTENT: Image 3 */}
      {/* ========================================================================= */}
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Breadcrumb: Dashboard > Returns > GSTR-3B > Outward and Reverse Charge Inward */}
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
              GSTR-3B
            </span>
            <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
            <span style={{ color: '#1E293B', fontWeight: 600 }}>Outward and Reverse Charge Inward</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Banner matching Image 3 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          borderRadius: '2px',
          padding: '10px 18px',
          marginBottom: '14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          boxSizing: 'border-box'
        }}>
          <h2 style={{
            fontSize: '15px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px',
            lineHeight: 1.3
          }}>
            3.1 Details of Outward Supplies and inward supplies liable to reverse charge (other than those covered by Table 3.1.1)
          </h2>

          <div 
            onClick={() => setShowHelpModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              color: '#FFFFFF',
              userSelect: 'none'
            }}
          >
            <span>Help</span>
            <HelpCircle size={15} />
          </div>
        </div>

        {/* Notice 1 (Green) matching Image 3: Last Save request has been processed successfully. */}
        {showSaveBanner && (
          <div style={{
            backgroundColor: '#DCFCE7',
            border: '1px solid #BBF7D0',
            color: '#166534',
            padding: '10px 16px',
            borderRadius: '2px',
            marginBottom: '10px',
            fontSize: '13px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxSizing: 'border-box'
          }}>
            <span>Last Save request has been processed successfully.</span>
            <button
              type="button"
              onClick={() => setShowSaveBanner(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#166534',
                cursor: 'pointer',
                padding: '2px',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Notice 2 (Blue with Info icon) matching Image 3 */}
        {showAutoDraftBanner && (
          <div style={{
            backgroundColor: '#E0F2FE',
            border: '1px solid #BAE6FD',
            color: '#0369A1',
            padding: '10px 16px',
            borderRadius: '2px',
            marginBottom: '10px',
            fontSize: '13px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxSizing: 'border-box'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Info size={16} color="#0284C7" />
              <span>Table 3.1(a), (b), (c) and (e) are auto-drafted based on values provided in GSTR-1. Whereas Table 3.1(d) is auto-drafted based on GSTR-2B.</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAutoDraftBanner(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#0369A1',
                cursor: 'pointer',
                padding: '2px',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Dismiss"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Notice 3 (Light Blue Note with GSTR-1A link) matching Image 3 */}
        <div style={{
          backgroundColor: '#E0F2FE',
          border: '1px solid #BAE6FD',
          color: '#0369A1',
          padding: '12px 16px',
          borderRadius: '2px',
          marginBottom: '20px',
          fontSize: '13px',
          lineHeight: 1.5,
          boxSizing: 'border-box'
        }}>
          Note – Auto populated liability can be amended through form GSTR-1A. Kindly click{' '}
          <span 
            onClick={() => onNavigate ? onNavigate('returns') : null}
            style={{ color: '#0284C7', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}
          >
            here on GSTR-1A
          </span>
          {' '}link to amend your liability if not yet filed. The amended data in GSTR-1A shall be updated in below table.
        </div>

        {/* ========================================================================= */}
        {/* Table 3.1 Form Grid matching Image 3 */}
        {/* ========================================================================= */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderRadius: '2px',
          overflow: 'hidden',
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1', color: '#1E293B' }}>
                <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, width: '28%', borderRight: '1px solid #E2E8F0' }}>
                  Nature of Supplies
                </th>
                <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, width: '15%', borderRight: '1px solid #E2E8F0' }}>
                  Total Taxable value (₹)
                </th>
                <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, width: '14%', borderRight: '1px solid #E2E8F0' }}>
                  Integrated Tax (₹)
                </th>
                <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, width: '14%', borderRight: '1px solid #E2E8F0' }}>
                  Central Tax (₹)
                </th>
                <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, width: '14%', borderRight: '1px solid #E2E8F0' }}>
                  State/UT Tax (₹)
                </th>
                <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, width: '15%' }}>
                  CESS (₹)
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Row (a) */}
              <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                <td style={{ padding: '12px 14px', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                  (a) Outward taxable supplies (other than zero rated, nil rated and exempted)
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowA?.taxable ?? ''}
                    onChange={(e) => handleInputChange('rowA', 'taxable', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowA?.igst ?? ''}
                    onChange={(e) => handleInputChange('rowA', 'igst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowA?.cgst ?? ''}
                    onChange={(e) => handleInputChange('rowA', 'cgst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowA?.sgst ?? ''}
                    onChange={(e) => handleInputChange('rowA', 'sgst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <input
                    type="text"
                    value={formData.rowA?.cess ?? ''}
                    onChange={(e) => handleInputChange('rowA', 'cess', e.target.value)}
                    style={inputStyle}
                  />
                </td>
              </tr>

              {/* Row (b) */}
              <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                <td style={{ padding: '12px 14px', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                  (b) Outward taxable supplies (zero rated )
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowB?.taxable ?? ''}
                    onChange={(e) => handleInputChange('rowB', 'taxable', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowB?.igst ?? ''}
                    onChange={(e) => handleInputChange('rowB', 'igst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}></td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}></td>
                <td style={{ padding: '10px 12px' }}>
                  <input
                    type="text"
                    value={formData.rowB?.cess ?? ''}
                    onChange={(e) => handleInputChange('rowB', 'cess', e.target.value)}
                    style={inputStyle}
                  />
                </td>
              </tr>

              {/* Row (c) */}
              <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                <td style={{ padding: '12px 14px', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                  (c) Other outward supplies (Nil rated, exempted)
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowC?.taxable ?? ''}
                    onChange={(e) => handleInputChange('rowC', 'taxable', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}></td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}></td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}></td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC' }}></td>
              </tr>

              {/* Row (d) */}
              <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                <td style={{ padding: '12px 14px', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                  (d) Inward supplies (liable to reverse charge)
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowD?.taxable ?? ''}
                    onChange={(e) => handleInputChange('rowD', 'taxable', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowD?.igst ?? ''}
                    onChange={(e) => handleInputChange('rowD', 'igst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowD?.cgst ?? ''}
                    onChange={(e) => handleInputChange('rowD', 'cgst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowD?.sgst ?? ''}
                    onChange={(e) => handleInputChange('rowD', 'sgst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <input
                    type="text"
                    value={formData.rowD?.cess ?? ''}
                    onChange={(e) => handleInputChange('rowD', 'cess', e.target.value)}
                    style={inputStyle}
                  />
                </td>
              </tr>

              {/* Row (e) */}
              <tr>
                <td style={{ padding: '12px 14px', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>
                  (e) Non-GST outward supplies
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.rowE?.taxable ?? ''}
                    onChange={(e) => handleInputChange('rowE', 'taxable', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}></td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}></td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRight: '1px solid #E2E8F0' }}></td>
                <td style={{ padding: '10px 12px', backgroundColor: '#F8FAFC' }}></td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Action Buttons Row matching Image 3: CANCEL and CONFIRM */}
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
              backgroundColor: '#204982',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 28px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.3px'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#1D4ED8'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
          >
            CANCEL
          </button>

          <button
            type="button"
            onClick={handleSaveAndConfirm}
            style={{
              backgroundColor: '#204982',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 28px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.3px'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#1D4ED8'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
          >
            CONFIRM
          </button>
        </div>

      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  textAlign: 'right',
  padding: '6px 10px',
  fontSize: '13px',
  color: '#1E293B',
  backgroundColor: '#FFFFFF',
  border: '1px solid #CBD5E1',
  borderRadius: '2px',
  outline: 'none'
};
