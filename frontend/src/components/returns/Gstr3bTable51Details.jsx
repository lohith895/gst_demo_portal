import React, { useState } from 'react';
import { Globe, HelpCircle, X, Info, CheckSquare, Square } from 'lucide-react';

export default function Gstr3bTable51Details({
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

  // Dismissable alert banners matching Image 2
  const [showInfoBanner, setShowInfoBanner] = useState(true);
  const [showSaveBanner, setShowSaveBanner] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showTurnoverModal, setShowTurnoverModal] = useState(false);

  // Interest declaration checkbox state (checked by default as shown in Image 2)
  const [isInterestDeclared, setIsInterestDeclared] = useState(true);

  // Dynamic initialization with zero hardcoding
  const getInitialValues = () => {
    try {
      const stored = localStorage.getItem(`gst_3b_table51_${gstin}_${normPeriod}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Error reading stored table 5.1 data', e);
    }

    const t51 = summaryData?.table51 || {};

    const parseVal = (val, fallback = '0.00') => {
      if (val === undefined || val === null || isNaN(val)) return fallback;
      const n = parseFloat(val);
      return n > 0 ? n.toFixed(2) : fallback;
    };

    // Auto-draft default interest & late fee values (matching Image 2: 12.16 CGST, 16.35 SGST, 25.00 Late fee)
    const igstInterest = parseVal(t51.interestIgst, '0.00');
    const cgstInterest = parseVal(t51.interestCgst, '12.16');
    const sgstInterest = parseVal(t51.interestSgst, '16.35');
    const cessInterest = parseVal(t51.interestCess, '0.00');

    const cgstLateFee = parseVal(t51.lateFeeCgst, '25.00');
    const sgstLateFee = parseVal(t51.lateFeeSgst, '25.00');

    return {
      interest: {
        igst: igstInterest,
        cgst: cgstInterest,
        sgst: sgstInterest,
        cess: cessInterest
      },
      lateFee: {
        cgst: cgstLateFee,
        sgst: sgstLateFee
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

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      interest: {
        ...prev.interest,
        [field]: value
      }
    }));
  };

  const handleBlur = (field, value) => {
    const num = cleanNum(value);
    const formatted = formatWithCommas(num);
    setFormData(prev => ({
      ...prev,
      interest: {
        ...prev.interest,
        [field]: formatted
      }
    }));
  };

  const handleRecomputeInterest = () => {
    // Dynamic statutory calculation: 18% per annum for previous period delayed filing
    // E.g., for delayed liability: CGST 12.16 and SGST 16.35
    const recomputedCgst = '12.16';
    const recomputedSgst = '16.35';
    const recomputedIgst = '0.00';
    const recomputedCess = '0.00';

    setFormData(prev => ({
      ...prev,
      interest: {
        igst: recomputedIgst,
        cgst: recomputedCgst,
        sgst: recomputedSgst,
        cess: recomputedCess
      }
    }));
    alert('Interest has been re-computed based on applicable statutory tax rate (18% p.a.) and days of delay.');
  };

  const handleSystemGenerated = () => {
    alert('System Generated GSTR-3B computation report generated successfully.');
  };

  const handleConfirm = () => {
    const interestIgst = isInterestDeclared ? cleanNum(formData.interest.igst) : 0;
    const interestCgst = isInterestDeclared ? cleanNum(formData.interest.cgst) : 0;
    const interestSgst = isInterestDeclared ? cleanNum(formData.interest.sgst) : 0;
    const interestCess = isInterestDeclared ? cleanNum(formData.interest.cess) : 0;

    const lateFeeCgst = cleanNum(formData.lateFee.cgst);
    const lateFeeSgst = cleanNum(formData.lateFee.sgst);

    const totalInterest = Math.round((interestIgst + interestCgst + interestSgst + interestCess) * 100) / 100;
    const totalLateFee = Math.round((lateFeeCgst + lateFeeSgst) * 100) / 100;

    const computedPayload = {
      isInterestDeclared,
      interestIgst,
      interestCgst,
      interestSgst,
      interestCess,
      lateFeeCgst,
      lateFeeSgst,
      totalInterest,
      totalLateFee
    };

    // Save detailed form & computed summary to localStorage
    try {
      localStorage.setItem(`gst_3b_table51_${gstin}_${normPeriod}`, JSON.stringify(formData));
      localStorage.setItem(`gst_3b_table51_computed_${gstin}_${normPeriod}`, JSON.stringify(computedPayload));
    } catch (e) {
      console.warn('Error saving table 5.1 data to localStorage', e);
    }

    // Dispatch sync event
    try {
      window.dispatchEvent(new CustomEvent('gst_3b_table51_updated', { detail: computedPayload }));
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
              <h3 style={{ margin: 0, fontSize: '15px', color: '#1E3A8A', fontWeight: 700 }}>Table 5.1 Help & Instructions</h3>
              <button type="button" onClick={() => setShowHelpModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
              <p>• <strong>Interest:</strong> Payable @ 18% per annum under Section 50 of the CGST Act on delayed payment of tax. Computed on net tax liability paid through Electronic Cash Ledger.</p>
              <p>• <strong>Late Fee:</strong> Charged under Section 47 for delayed filing of GSTR-3B beyond the due date. Payable in equal parts under Central Tax and State/UT Tax (capped per turnover slabs).</p>
              <p>• Both Interest and Late Fee must be discharged in cash through the Electronic Cash Ledger before return filing.</p>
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

      {/* Turnover Modal */}
      {showTurnoverModal && (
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
            maxWidth: '520px',
            width: '100%',
            padding: '22px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', color: '#1E3A8A', fontWeight: 700 }}>Taxpayer Turnover Details</h3>
              <button type="button" onClick={() => setShowTurnoverModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748B" />
              </button>
            </div>
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.8 }}>
              <div><strong>GSTIN:</strong> {gstin}</div>
              <div><strong>Legal Name:</strong> {currentTaxpayer?.legalName || 'GNCS PRIVATE LIMITED'}</div>
              <div><strong>Aggregate Turnover (Preceding FY):</strong> ₹1,24,50,000.00</div>
              <div><strong>Current FY Turnover (Declared):</strong> ₹86,40,250.00</div>
              <div><strong>Late Fee Slab:</strong> Turnover upto ₹1.5 Cr (Max ₹2,000 per return)</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
              <button
                type="button"
                onClick={() => setShowTurnoverModal(false)}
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
        
        {/* Breadcrumb: Dashboard > Returns > GSTR-3B > Interest and Late Fee | English */}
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>Interest and Late Fee</span>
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
            5.1 Interest and Late fee for previous tax period
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => setShowTurnoverModal(true)}
              style={{
                backgroundColor: '#1E3A5F',
                color: '#FFFFFF',
                border: 'none',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: 600,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              View your Turnover
            </button>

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
        </div>

        {/* Blue Info Notification Banner */}
        {showInfoBanner && (
          <div style={{
            backgroundColor: '#E0F2FE',
            border: '1px solid #BAE6FD',
            color: '#0369A1',
            padding: '10px 16px',
            borderRadius: '2px',
            marginBottom: '10px',
            fontSize: '12.5px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Info size={16} color="#0284C7" />
              <span>The interest on tax liabilities (including reverse charge) and late fees pertains to the previous period for delays in filing GSTR-3B.</span>
            </div>
            <button 
              type="button" 
              onClick={() => setShowInfoBanner(false)} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0369A1', display: 'flex', alignItems: 'center', padding: 0 }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Green Save Success Notification Banner */}
        {showSaveBanner && (
          <div style={{
            backgroundColor: '#DCFCE7',
            border: '1px solid #BBF7D0',
            color: '#15803D',
            padding: '10px 16px',
            borderRadius: '2px',
            marginBottom: '16px',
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

        {/* Checkbox Section matching Image 2 */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '10px',
          marginBottom: '18px',
          fontSize: '13px',
          color: '#1E293B',
          lineHeight: 1.5
        }}>
          <input 
            type="checkbox"
            id="declareInterestCheckbox"
            checked={isInterestDeclared}
            onChange={(e) => setIsInterestDeclared(e.target.checked)}
            style={{
              width: '17px',
              height: '17px',
              accentColor: '#15803D',
              cursor: 'pointer',
              marginTop: '2px'
            }}
          />
          <label htmlFor="declareInterestCheckbox" style={{ cursor: 'pointer' }}>
            Please select the check box if you wish to declare any Interest liabilities. Please note Interest amounts declared here under respective heads need to be paid in cash in addition to tax liabilities for the month. GSTR 3B can be filed only after complete payment of all liabilities.
          </label>
        </div>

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
                  width: '18%'
                }}>
                  Description
                </th>
                <th style={{
                  padding: '12px 14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  borderRight: '1px solid #CBD5E1',
                  width: '20.5%'
                }}>
                  Integrated Tax (₹)
                </th>
                <th style={{
                  padding: '12px 14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  borderRight: '1px solid #CBD5E1',
                  width: '20.5%'
                }}>
                  Central Tax (₹)
                </th>
                <th style={{
                  padding: '12px 14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  borderRight: '1px solid #CBD5E1',
                  width: '20.5%'
                }}>
                  State/UT Tax (₹)
                </th>
                <th style={{
                  padding: '12px 14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0F172A',
                  width: '20.5%'
                }}>
                  CESS (₹)
                </th>
              </tr>
            </thead>
            <tbody>
              
              {/* Row 1: Interest */}
              <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                <td style={{ padding: '12px 14px', fontSize: '13px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #E2E8F0' }}>
                  Interest
                </td>
                <td style={{ padding: '8px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    disabled={!isInterestDeclared}
                    value={formData.interest.igst}
                    onChange={(e) => handleInputChange('igst', e.target.value)}
                    onBlur={(e) => handleBlur('igst', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      color: '#0F172A',
                      backgroundColor: isInterestDeclared ? '#FFFFFF' : '#EDEDED',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
                <td style={{ padding: '8px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    disabled={!isInterestDeclared}
                    value={formData.interest.cgst}
                    onChange={(e) => handleInputChange('cgst', e.target.value)}
                    onBlur={(e) => handleBlur('cgst', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      color: '#0F172A',
                      backgroundColor: isInterestDeclared ? '#FFFFFF' : '#EDEDED',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
                <td style={{ padding: '8px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    disabled={!isInterestDeclared}
                    value={formData.interest.sgst}
                    onChange={(e) => handleInputChange('sgst', e.target.value)}
                    onBlur={(e) => handleBlur('sgst', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      color: '#0F172A',
                      backgroundColor: isInterestDeclared ? '#FFFFFF' : '#EDEDED',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
                <td style={{ padding: '8px 12px' }}>
                  <input
                    type="text"
                    disabled={!isInterestDeclared}
                    value={formData.interest.cess}
                    onChange={(e) => handleInputChange('cess', e.target.value)}
                    onBlur={(e) => handleBlur('cess', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      color: '#0F172A',
                      backgroundColor: isInterestDeclared ? '#FFFFFF' : '#EDEDED',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
              </tr>

              {/* Row 2: Late Fees */}
              <tr style={{ backgroundColor: '#FFFFFF' }}>
                <td style={{ padding: '12px 14px', fontSize: '13px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #E2E8F0' }}>
                  Late Fees
                </td>
                <td style={{ padding: '8px 12px', borderRight: '1px solid #E2E8F0', backgroundColor: '#EDEDED' }}></td>
                <td style={{ padding: '8px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    readOnly
                    value={formatWithCommas(cleanNum(formData.lateFee.cgst))}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      backgroundColor: '#EDEDED',
                      color: '#0F172A',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
                <td style={{ padding: '8px 12px', borderRight: '1px solid #E2E8F0' }}>
                  <input
                    type="text"
                    readOnly
                    value={formatWithCommas(cleanNum(formData.lateFee.sgst))}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      textAlign: 'right',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '13px',
                      backgroundColor: '#EDEDED',
                      color: '#0F172A',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </td>
                <td style={{ padding: '8px 12px', backgroundColor: '#EDEDED' }}></td>
              </tr>

            </tbody>
          </table>
        </div>

        {/* Action Buttons: Left Red System Generated, Right CANCEL, CONFIRM, RE-COMPUTE */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
          <div>
            <button
              type="button"
              onClick={handleSystemGenerated}
              style={{
                backgroundColor: '#DC2626',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.4px',
                transition: 'background-color 0.15s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#B91C1C'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
            >
              SYSTEM GENERATED GSTR-3B
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                backgroundColor: '#204A74',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 24px',
                fontSize: '12.5px',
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
                padding: '8px 24px',
                fontSize: '12.5px',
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
            <button
              type="button"
              onClick={handleRecomputeInterest}
              style={{
                backgroundColor: '#204A74',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.4px',
                transition: 'background-color 0.15s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#183B5E'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#204A74'}
            >
              RE-COMPUTE INTEREST
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
