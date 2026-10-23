import React, { useState } from 'react';
import { Globe, HelpCircle, X } from 'lucide-react';

export default function Gstr3bTable5Details({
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
  const [showSaveBanner, setShowSaveBanner] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Dynamic initialization with zero hardcoding
  const getInitialValues = () => {
    try {
      const stored = localStorage.getItem(`gst_3b_table5_${gstin}_${normPeriod}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Error reading stored table 5 data', e);
    }

    // Auto-draft from summaryData.table5 if available
    const t5 = summaryData?.table5 || {};

    const parseVal = (val) => {
      if (val === undefined || val === null || isNaN(val)) return '0.00';
      const n = parseFloat(val);
      return n > 0 ? n.toFixed(2) : '0.00';
    };

    return {
      compositionExemptNil: {
        interstate: parseVal(t5.compositionExemptInterstate || (t5.interStateSupplies > 0 && !t5.nonGstInterstate ? t5.interStateSupplies : 0)),
        intrastate: parseVal(t5.compositionExemptIntrastate || (t5.intraStateSupplies > 0 && !t5.nonGstIntrastate ? t5.intraStateSupplies : 0))
      },
      nonGst: {
        interstate: parseVal(t5.nonGstInterstate || 0),
        intrastate: parseVal(t5.nonGstIntrastate || t5.nonGstSupplies || 0)
      }
    };
  };

  const [formData, setFormData] = useState(getInitialValues);

  const cleanNum = (val) => {
    if (!val) return 0;
    const str = String(val).replace(/,/g, '').trim();
    const parsed = parseFloat(str);
    return isNaN(parsed) ? 0 : parsed;
  };

  const formatWithCommas = (num) => {
    if (num === undefined || num === null || isNaN(num)) return '0.00';
    return Number(num).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleInputChange = (category, field, value) => {
    setFormData(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  const handleBlur = (category, field, value) => {
    const num = cleanNum(value);
    const formatted = formatWithCommas(num);
    setFormData(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: formatted
      }
    }));
  };

  const handleConfirm = () => {
    const compInter = cleanNum(formData.compositionExemptNil.interstate);
    const compIntra = cleanNum(formData.compositionExemptNil.intrastate);
    const nonGstInter = cleanNum(formData.nonGst.interstate);
    const nonGstIntra = cleanNum(formData.nonGst.intrastate);

    const totalInterstate = Math.round((compInter + nonGstInter) * 100) / 100;
    const totalIntrastate = Math.round((compIntra + nonGstIntra) * 100) / 100;

    const computedPayload = {
      compositionExemptInterstate: compInter,
      compositionExemptIntrastate: compIntra,
      nonGstInterstate: nonGstInter,
      nonGstIntrastate: nonGstIntra,
      interStateSupplies: totalInterstate,
      intraStateSupplies: totalIntrastate,
      nonGstSupplies: nonGstIntra
    };

    // Save detailed form & computed summary to localStorage
    try {
      localStorage.setItem(`gst_3b_table5_${gstin}_${normPeriod}`, JSON.stringify(formData));
      localStorage.setItem(`gst_3b_table5_computed_${gstin}_${normPeriod}`, JSON.stringify(computedPayload));
    } catch (e) {
      console.warn('Error saving table 5 data to localStorage', e);
    }

    // Dispatch sync event
    try {
      window.dispatchEvent(new CustomEvent('gst_3b_table5_updated', { detail: computedPayload }));
    } catch (e) {}

    if (onConfirm) {
      onConfirm(computedPayload);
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
              <h3 style={{ margin: 0, fontSize: '15px', color: '#1E3A8A', fontWeight: 700 }}>Table 5 Help & Instructions</h3>
              <button type="button" onClick={() => setShowHelpModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
              <p>• <strong>Table 5:</strong> Furnish details of inward supplies received which are exempt from GST, nil-rated, or procured from suppliers operating under the composition levy scheme, as well as non-GST supplies.</p>
              <p>• <strong>From a supplier under composition scheme, Exempt and Nil rated supply:</strong> Cumulative value of inward purchases of goods and services that bear 0% tax or are exempt under Section 11 of CGST Act, or received from composition dealers.</p>
              <p>• <strong>Non GST supply:</strong> Inward supplies of goods not leviable to GST such as petroleum crude, high-speed diesel, motor spirit (petrol), natural gas, aviation turbine fuel, and alcoholic liquor for human consumption.</p>
              <p>• Break up values between <strong>Inter-State</strong> and <strong>Intra-State</strong> supplies based on the location of the supplier.</p>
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
        
        {/* Breadcrumb: Dashboard > Returns > GSTR-3B > Inward Supplies | English */}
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>Inward Supplies</span>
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
            letterSpacing: '0.2px'
          }}>
            5. Values of exempt, nil-rated and non-GST inward supplies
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

        {/* Green Save Success Notification Banner */}
        {showSaveBanner && (
          <div style={{
            backgroundColor: '#DCFCE7',
            border: '1px solid #BBF7D0',
            color: '#15803D',
            padding: '10px 16px',
            borderRadius: '2px',
            marginBottom: '18px',
            fontSize: '12.5px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>Last Save request has been processed successfully.</span>
            <button 
              type="button" 
              onClick={() => setShowSaveBanner(false)} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#15803D', display: 'flex', alignItems: 'center', padding: 0 }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Main Table matching Image 2 */}
        <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '2px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                <th style={{
                  padding: '12px 14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  borderRight: '1px solid #CBD5E1',
                  width: '58%'
                }}>
                  Nature of Supplies
                </th>
                <th style={{
                  padding: '12px 14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  borderRight: '1px solid #CBD5E1',
                  width: '21%'
                }}>
                  Inter-State Supplies (₹)
                </th>
                <th style={{
                  padding: '12px 14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  width: '21%'
                }}>
                  Intra-State Supplies (₹)
                </th>
              </tr>
            </thead>
            <tbody>
              
              {/* Row 1: From a supplier under composition scheme, Exempt and Nil rated supply */}
              <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                <td style={{ padding: '10px 14px', fontSize: '13px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #E2E8F0' }}>
                  From a supplier under composition scheme, Exempt and Nil rated supply
                </td>
                <td style={{ padding: '8px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.compositionExemptNil.interstate}
                    onChange={(e) => handleInputChange('compositionExemptNil', 'interstate', e.target.value)}
                    onBlur={(e) => handleBlur('compositionExemptNil', 'interstate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      color: '#0F172A',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
                <td style={{ padding: '8px 12px' }}>
                  <input
                    type="text"
                    value={formData.compositionExemptNil.intrastate}
                    onChange={(e) => handleInputChange('compositionExemptNil', 'intrastate', e.target.value)}
                    onBlur={(e) => handleBlur('compositionExemptNil', 'intrastate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      color: '#0F172A',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
              </tr>

              {/* Row 2: Non GST supply */}
              <tr style={{ backgroundColor: '#FFFFFF' }}>
                <td style={{ padding: '10px 14px', fontSize: '13px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #E2E8F0' }}>
                  Non GST supply
                </td>
                <td style={{ padding: '8px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    value={formData.nonGst.interstate}
                    onChange={(e) => handleInputChange('nonGst', 'interstate', e.target.value)}
                    onBlur={(e) => handleBlur('nonGst', 'interstate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      color: '#0F172A',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
                <td style={{ padding: '8px 12px' }}>
                  <input
                    type="text"
                    value={formData.nonGst.intrastate}
                    onChange={(e) => handleInputChange('nonGst', 'intrastate', e.target.value)}
                    onBlur={(e) => handleBlur('nonGst', 'intrastate', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      color: '#0F172A',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
              </tr>

            </tbody>
          </table>
        </div>

        {/* Action Buttons: CANCEL and CONFIRM */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#204A74',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 26px',
              fontSize: '13px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.4px',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#183B5E'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#204A74'}
          >
            CANCEL
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            style={{
              backgroundColor: '#204A74',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 26px',
              fontSize: '13px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.4px',
              transition: 'background-color 0.15s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#183B5E'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#204A74'}
          >
            CONFIRM
          </button>
        </div>

      </div>
    </div>
  );
}
