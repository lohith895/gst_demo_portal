import React, { useState, useEffect } from 'react';
import { Globe, HelpCircle, X, Info } from 'lucide-react';
import { 
  getUserSec95R2rRecords,
  getUserSec95R2uRecords,
  getUserSec95U2rRecords,
  getUserSec95U2uRecords,
  getUserEcoTcsRecords
} from '../../services/returnsFilingState';

export default function Gstr3bTable311Details({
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

  // Dismissable alert banner matching Image 2
  const [showAutoDraftBanner, setShowAutoDraftBanner] = useState(true);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Dynamic initialization with zero hardcoding: auto-draft from Table 15 and Table 14
  const initialRowValues = () => {
    try {
      const stored = localStorage.getItem(`gst_3b_table311_${gstin}_${normPeriod}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Error reading stored table 3.1.1 data', e);
    }

    // Auto-draft Row (i) from GSTR-1 Table 15 records
    let ecoPaysTaxable = 0;
    let ecoPaysIgst = 0;
    let ecoPaysCgst = 0;
    let ecoPaysSgst = 0;
    let ecoPaysCess = 0;

    const r2r = getUserSec95R2rRecords(normPeriod, gstin);
    r2r.forEach(rec => {
      const val = parseFloat(rec.totalValue) || 0;
      ecoPaysTaxable += val;
      if (rec.supplyType === 'Inter-State') {
        ecoPaysIgst += (val * 0.18);
      } else {
        ecoPaysCgst += (val * 0.09);
        ecoPaysSgst += (val * 0.09);
      }
    });

    const r2u = getUserSec95R2uRecords(normPeriod, gstin);
    r2u.forEach(rec => {
      ecoPaysTaxable += parseFloat(rec.taxableValue) || 0;
      ecoPaysIgst += parseFloat(rec.igst) || 0;
      ecoPaysCgst += parseFloat(rec.cgst) || 0;
      ecoPaysSgst += parseFloat(rec.sgst) || 0;
      ecoPaysCess += parseFloat(rec.cess) || 0;
    });

    const u2r = getUserSec95U2rRecords(normPeriod, gstin);
    u2r.forEach(rec => {
      const val = parseFloat(rec.totalValue) || 0;
      ecoPaysTaxable += val;
      if (rec.supplyType === 'Inter-State') {
        ecoPaysIgst += (val * 0.18);
      } else {
        ecoPaysCgst += (val * 0.09);
        ecoPaysSgst += (val * 0.09);
      }
    });

    const u2u = getUserSec95U2uRecords(normPeriod, gstin);
    u2u.forEach(rec => {
      const val = parseFloat(rec.totalValue) || 0;
      ecoPaysTaxable += val;
      if (rec.supplyType === 'Inter-State') {
        ecoPaysIgst += (val * 0.18);
      } else {
        ecoPaysCgst += (val * 0.09);
        ecoPaysSgst += (val * 0.09);
      }
    });

    // Also check summaryData from backend if present
    const t311 = summaryData?.table311;
    if (t311?.suppliesEcoPays) {
      ecoPaysTaxable = Math.max(ecoPaysTaxable, t311.suppliesEcoPays.taxableValue || 0);
      ecoPaysIgst = Math.max(ecoPaysIgst, t311.suppliesEcoPays.igst || 0);
      ecoPaysCgst = Math.max(ecoPaysCgst, t311.suppliesEcoPays.cgst || 0);
      ecoPaysSgst = Math.max(ecoPaysSgst, t311.suppliesEcoPays.sgst || 0);
      ecoPaysCess = Math.max(ecoPaysCess, t311.suppliesEcoPays.cess || 0);
    }

    // Auto-draft Row (ii) from GSTR-1 Table 14 records
    let throughEcoTaxable = 0;
    const ecoTcs = getUserEcoTcsRecords(normPeriod, gstin);
    ecoTcs.forEach(rec => {
      throughEcoTaxable += (parseFloat(rec.valueSupplies) || 0) - (parseFloat(rec.valueReturned) || 0);
    });
    if (t311?.suppliesThroughEco) {
      throughEcoTaxable = Math.max(throughEcoTaxable, t311.suppliesThroughEco.taxableValue || 0);
    }

    return {
      row1: {
        taxable: ecoPaysTaxable > 0 ? ecoPaysTaxable.toFixed(2) : '0.00',
        igst: ecoPaysIgst > 0 ? ecoPaysIgst.toFixed(2) : '0.00',
        cgst: ecoPaysCgst > 0 ? ecoPaysCgst.toFixed(2) : '0.00',
        sgst: ecoPaysSgst > 0 ? ecoPaysSgst.toFixed(2) : '0.00',
        cess: ecoPaysCess > 0 ? ecoPaysCess.toFixed(2) : '0.00'
      },
      row2: {
        taxable: throughEcoTaxable > 0 ? throughEcoTaxable.toFixed(2) : '0.00'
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
    const parseNum = (v) => {
      const clean = String(v || '').replace(/,/g, '');
      const n = parseFloat(clean);
      return isNaN(n) ? 0 : n;
    };

    const row1 = {
      taxableValue: parseNum(formData.row1?.taxable),
      igst: parseNum(formData.row1?.igst),
      cgst: parseNum(formData.row1?.cgst),
      sgst: parseNum(formData.row1?.sgst),
      cess: parseNum(formData.row1?.cess)
    };

    const row2 = {
      taxableValue: parseNum(formData.row2?.taxable),
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0
    };

    const total = {
      taxableValue: row1.taxableValue + row2.taxableValue,
      igst: row1.igst,
      cgst: row1.cgst,
      sgst: row1.sgst,
      cess: row1.cess
    };

    const result = {
      suppliesEcoPays: row1,
      suppliesThroughEco: row2,
      total: total
    };

    // Store in localStorage for persistent state across reloads
    try {
      localStorage.setItem(`gst_3b_table311_${gstin}_${normPeriod}`, JSON.stringify(formData));
      localStorage.setItem(`gst_3b_table311_computed_${gstin}_${normPeriod}`, JSON.stringify(result));
    } catch (e) {
      console.warn('Error saving table 3.1.1 to localStorage', e);
    }

    if (onConfirm) {
      onConfirm(result);
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '90vh', width: '100%', paddingBottom: '60px' }}>
      
      {/* Help Modal */}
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
            maxWidth: '620px',
            width: '100%',
            padding: '22px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', color: '#1E3A8A', fontWeight: 700 }}>Table 3.1.1 Help & Instructions</h3>
              <button type="button" onClick={() => setShowHelpModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
              <p>• <strong>Table 3.1.1(i):</strong> Taxable supplies on which Electronic Commerce Operator (ECO) pays tax u/s 9(5). Auto-drafted from Table 15 of GSTR-1 filed by the ECO.</p>
              <p>• <strong>Table 3.1.1(ii):</strong> Taxable supplies made by registered persons through ECO on which ECO is required to pay tax u/s 9(5). Auto-drafted from Table 14(b) of GSTR-1 filed by the registered person making supplies through ECO. (No tax is payable by the supplier here as ECO pays the tax).</p>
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

      {/* Main Container */}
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>Supplies through E-commerce operators</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Banner matching Image 2 */}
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
            3.1.1 Details of supplies notified under section 9(5) of the CGST Act, 2017 and corresponding provision in IGST/UTGST/SGST Acts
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
              userSelect: 'none',
              marginLeft: '16px',
              flexShrink: 0
            }}
          >
            <span>Help</span>
            <HelpCircle size={15} />
          </div>
        </div>

        {/* Alert Banner (Blue with Info icon) matching Image 2 */}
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
              <span>Table 3.1.1 (i) and (ii) are auto-drafted based on values provided in GSTR-1.</span>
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

        {/* Note Banner (Light Blue Note with GSTR-1A link) matching Image 2 */}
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
        {/* Table 3.1.1 Form Grid matching Image 2 */}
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
                  Description
                </th>
                <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, width: '15%', borderRight: '1px solid #E2E8F0' }}>
                  Total Taxable Value(₹)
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
              {/* Row (i) */}
              <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                <td style={{ padding: '12px 14px', fontWeight: 500, color: '#1E293B', borderRight: '1px solid #E2E8F0', lineHeight: 1.4 }}>
                  (i) Taxable supplies on which electronic commerce operator pays tax u/s 9(5) [to be furnished by electronic commerce operator]
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.row1?.taxable ?? ''}
                    onChange={(e) => handleInputChange('row1', 'taxable', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.row1?.igst ?? ''}
                    onChange={(e) => handleInputChange('row1', 'igst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.row1?.cgst ?? ''}
                    onChange={(e) => handleInputChange('row1', 'cgst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.row1?.sgst ?? ''}
                    onChange={(e) => handleInputChange('row1', 'sgst', e.target.value)}
                    style={inputStyle}
                  />
                </td>
                <td style={{ padding: '10px 12px' }}>
                  <input
                    type="text"
                    value={formData.row1?.cess ?? ''}
                    onChange={(e) => handleInputChange('row1', 'cess', e.target.value)}
                    style={inputStyle}
                  />
                </td>
              </tr>

              {/* Row (ii) */}
              <tr>
                <td style={{ padding: '12px 14px', fontWeight: 500, color: '#1E293B', borderRight: '1px solid #E2E8F0', lineHeight: 1.4 }}>
                  (ii) Taxable supplies made by registered person through electronic commerce operator, on which electronic commerce operator is required to pay tax u/s 9(5) [to be furnished by registered person making supplies through electronic commerce operator]
                </td>
                <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.row2?.taxable ?? ''}
                    onChange={(e) => handleInputChange('row2', 'taxable', e.target.value)}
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

        {/* Action Buttons Row matching Image 2: CANCEL and CONFIRM */}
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
