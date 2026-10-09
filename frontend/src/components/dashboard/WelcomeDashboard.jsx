import React, { useState, useEffect } from 'react';
import { 
  Info, 
  ChevronRight, 
  X, 
  Building2, 
  ShieldCheck, 
  MapPin, 
  FileText, 
  CheckCircle,
  ExternalLink,
  AlertCircle,
  CreditCard
} from 'lucide-react';

export default function WelcomeDashboard({ 
  currentTaxpayer, 
  onNavigate, 
  onContinueToDashboard 
}) {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showGeocodeModal, setShowGeocodeModal] = useState(false);
  const [showNoticesModal, setShowNoticesModal] = useState(false);
  const [statementModalData, setStatementModalData] = useState(null);

  // Dynamic login timestamp and IP calculation
  const [loginTime, setLoginTime] = useState('');
  const [loginIp, setLoginIp] = useState('');

  useEffect(() => {
    // Generate dynamic formatted timestamp: DD/MM/YYYY HH:mm
    if (currentTaxpayer?.lastLogin) {
      setLoginTime(currentTaxpayer.lastLogin);
    } else {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const formatted = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      setLoginTime(formatted);
    }

    if (currentTaxpayer?.loginIp) {
      setLoginIp(currentTaxpayer.loginIp);
    } else {
      setLoginIp('49.205.106.118');
    }
  }, [currentTaxpayer]);

  if (!currentTaxpayer) {
    return (
      <div style={{ background: '#F0F3F7', minHeight: '80vh', padding: '40px 20px', fontFamily: 'Helvetica, Arial, sans-serif' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', background: '#FFF', padding: '30px', textAlign: 'center', borderRadius: '4px', border: '1px solid #CBD5E1' }}>
          <AlertCircle size={40} color="#D97706" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '18px', color: '#1E293B', marginBottom: '8px' }}>Taxpayer Login Required</h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
            Please login or select a taxpayer persona from the header to view the Post-Login Dashboard.
          </p>
          <button 
            onClick={() => onNavigate('login')}
            style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 24px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const legalName = currentTaxpayer.legalName || currentTaxpayer.tradeName || 'Apex Global Tech Solutions Private Limited';
  const gstin = currentTaxpayer.gstin || '27AABCA1234F1Z8';

  const openStatement = (title, description, statementId) => {
    setStatementModalData({ title, description, statementId });
  };

  return (
    <div style={{ background: '#F0F3F7', minHeight: '84vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      <div className="container" style={{ padding: '14px 15px 40px 15px' }}>
        
        {/* Info Line: Last logged in on & Currently logged in from IP */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12.5px',
          color: '#1E293B',
          padding: '4px 2px 14px 2px',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div>
            Last logged in on <strong>{loginTime}</strong>
          </div>
          <div>
            Currently logged in from IP: <strong>{loginIp}</strong>
          </div>
        </div>

        {/* Main Dashboard Card matching Screenshot */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: '3px',
          padding: '24px 30px 36px 30px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '24px',
          minHeight: '480px'
        }}>
          
          {/* Left Column: Welcome, Facility Box, Action Buttons */}
          <div style={{ flex: '1 1 640px', minWidth: '320px', paddingRight: '20px', borderRight: '1px solid #E2E8F0' }}>
            
            {/* Welcome Title */}
            <h2 style={{
              fontSize: '18px',
              fontWeight: 600,
              color: '#1E3A8A',
              textAlign: 'center',
              margin: '12px 0 8px 0',
              lineHeight: 1.3
            }}>
              Welcome {legalName} to GST Common Portal
            </h2>

            {/* Return filing preference (Oct-Dec 2026) : Monthly (Change) - Matching Image 2 */}
            <div style={{
              textAlign: 'center',
              fontSize: '13px',
              fontWeight: 700,
              color: '#0F172A',
              marginBottom: '18px'
            }}>
              Return filing preference (Oct-Dec 2026) : Monthly{' '}
              <span 
                onClick={() => onNavigate && onNavigate('qrmp_scheme')}
                style={{ color: '#2563EB', cursor: 'pointer', fontWeight: 500, textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                (Change)
              </span>
            </div>

            {/* Returns Calendar (Last 5 return periods) - Matching Image 1 & Image 2 */}
            <div style={{ maxWidth: '580px', margin: '0 auto 24px auto' }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: 700,
                color: '#1E293B',
                margin: '0 0 10px 0',
                textAlign: 'left'
              }}>
                Returns Calendar (Last 5 return periods)
              </h3>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '120px repeat(5, 1fr)',
                borderRadius: '2px',
                overflow: 'hidden',
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                border: '1px solid #CBD5E1'
              }}>
                {/* Row 1 Header: GSTR-1 / IFF */}
                <div 
                  onClick={() => onNavigate && onNavigate('returns', { subTab: 'gstr1' })}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '9px 6px',
                    borderRight: '1px solid rgba(255,255,255,0.2)',
                    borderBottom: '1px solid rgba(255,255,255,0.2)',
                    cursor: 'pointer'
                  }}
                  title="Go to GSTR-1"
                >
                  GSTR-1 / IFF
                </div>

                {/* Row 1 Cells: GSTR-1 Months */}
                {[
                  { month: 'May - 2026', status: 'Filed', bg: '#2BB673', text: '#FFFFFF' },
                  { month: 'Jun - 2026', status: 'Filed', bg: '#2BB673', text: '#FFFFFF' },
                  { month: 'Jul - 2026', status: 'Filed', bg: '#2BB673', text: '#FFFFFF' },
                  { month: 'Aug - 2026', status: 'Filed', bg: '#2BB673', text: '#FFFFFF' },
                  { month: 'Sep - 2026', status: 'Filed', bg: '#2BB673', text: '#FFFFFF' }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => onNavigate && onNavigate('returns', { subTab: 'filed' })}
                    style={{
                      backgroundColor: item.bg,
                      color: item.text,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '9px 4px',
                      borderRight: idx < 4 ? '1px solid rgba(255,255,255,0.2)' : 'none',
                      borderBottom: '1px solid rgba(255,255,255,0.2)',
                      cursor: 'pointer',
                      transition: 'filter 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.filter = 'brightness(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.filter = 'brightness(1)'}
                    title={`View Filed Return - ${item.month}`}
                  >
                    <span style={{ fontWeight: 700, fontSize: '12px', lineHeight: 1.25 }}>{item.month}</span>
                    <span style={{ fontSize: '11px', marginTop: '2px', fontWeight: 500 }}>{item.status}</span>
                  </div>
                ))}

                {/* Row 2 Header: GSTR-3B */}
                <div 
                  onClick={() => onNavigate && onNavigate('returns', { subTab: 'gstr3b' })}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '9px 6px',
                    borderRight: '1px solid rgba(255,255,255,0.2)',
                    cursor: 'pointer'
                  }}
                  title="Go to GSTR-3B"
                >
                  GSTR-3B
                </div>

                {/* Row 2 Cells: GSTR-3B Months matching Image 1 & 2 */}
                {[
                  { month: 'May - 2026', status: 'Filed', bg: '#2BB673', text: '#FFFFFF', action: 'filed' },
                  { month: 'Jun - 2026', status: 'Filed', bg: '#2BB673', text: '#FFFFFF', action: 'filed' },
                  { month: 'Jul - 2026', status: 'Filed', bg: '#C8E6C9', text: '#1E4620', action: 'filed' },
                  { month: 'Aug - 2026', status: 'Filed', bg: '#2BB673', text: '#FFFFFF', action: 'filed' },
                  { month: 'Sep - 2026', status: 'To be Filed', bg: '#E67E22', text: '#FFFFFF', action: 'gstr3b' }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => onNavigate && onNavigate('returns', { subTab: item.action })}
                    style={{
                      backgroundColor: item.bg,
                      color: item.text,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '9px 4px',
                      borderRight: idx < 4 ? '1px solid rgba(255,255,255,0.2)' : 'none',
                      cursor: 'pointer',
                      transition: 'filter 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.filter = 'brightness(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.filter = 'brightness(1)'}
                    title={item.status === 'Filed' ? `View Filed Return - ${item.month}` : `File GSTR-3B for ${item.month}`}
                  >
                    <span style={{ fontWeight: 700, fontSize: '12px', lineHeight: 1.25 }}>{item.month}</span>
                    <span style={{ fontSize: '11px', marginTop: '2px', fontWeight: item.status === 'To be Filed' ? 700 : 500 }}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Box 1: Navigation Panel guidance note */}
            <div style={{
              border: '1px solid #94A3B8',
              background: '#FFFFFF',
              maxWidth: '520px',
              margin: '0 auto 18px auto',
              padding: '8px 18px',
              textAlign: 'center',
              boxSizing: 'border-box'
            }}>
              <p style={{
                margin: 0,
                fontStyle: 'italic',
                fontSize: '12px',
                color: '#334155'
              }}>
                You can navigate to your chosen page through navigation panel given below
              </p>
            </div>

            {/* Box 2: Geocoding facility notice box */}
            <div style={{
              border: '1px solid #475569',
              background: '#FFFFFF',
              maxWidth: '520px',
              margin: '0 auto 28px auto',
              padding: '12px 16px',
              boxSizing: 'border-box'
            }}>
              <p style={{
                margin: 0,
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: '11.5px',
                color: '#0F172A',
                lineHeight: 1.5,
                textAlign: 'justify'
              }}>
                A facility is provided to you to Geocode the existing business addresses saved in GST system. Kindly click on Continue to update the Geocoded Addresses. Please note that the existing addresses appearing in the GST system/Registration Certificate will not be impacted.{' '}
                <span 
                  onClick={() => setShowGeocodeModal(true)}
                  style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px', fontWeight: 700 }}
                >
                  Continue <Info size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
                </span>
              </p>
            </div>

            {/* Action Buttons: Row 1 */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
              <button 
                onClick={() => onNavigate('returns')}
                style={{
                  background: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  padding: '9px 18px',
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
              >
                RETURN DASHBOARD &gt;
              </button>

              <button 
                onClick={() => onNavigate('payments')}
                style={{
                  background: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  padding: '9px 18px',
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
              >
                CREATE CHALLAN &gt;
              </button>

              <button 
                onClick={() => setShowNoticesModal(true)}
                style={{
                  background: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  padding: '9px 18px',
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
              >
                VIEW NOTICE(S) AND ORDER(S) &gt;
              </button>
            </div>

            {/* Action Buttons: Row 2 */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '38px' }}>
              <button 
                onClick={() => onNavigate('returns', { subTab: 'annual' })}
                style={{
                  background: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  padding: '9px 24px',
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
              >
                ANNUAL RETURN &gt;
              </button>
            </div>

            {/* Else Go to >> CONTINUE TO DASHBOARD > with hover tooltip matching Screenshot */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
                  Else Go to &gt;&gt;
                </span>
                <button 
                  onClick={onContinueToDashboard}
                  style={{
                    background: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '8px 24px',
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                  }}
                >
                  CONTINUE TO DASHBOARD &gt;
                </button>
              </div>

              {/* Tooltip bubble matching Screenshot */}
              <div style={{
                marginTop: '6px',
                marginLeft: '100px',
                background: '#E2E8F0',
                color: '#334155',
                padding: '3px 12px',
                borderRadius: '4px',
                fontSize: '11px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                border: '1px solid #CBD5E1'
              }}>
                Continue to Dashboard
              </div>
            </div>

          </div>

          {/* Right Column: Taxpayer Profile Card & Quick Links */}
          <div style={{ flex: '0 0 280px', minWidth: '260px', paddingLeft: '8px' }}>
            
            {/* Taxpayer Identity */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{
                fontSize: '14.5px',
                fontWeight: 700,
                color: '#0F172A',
                textTransform: 'uppercase',
                marginBottom: '4px',
                lineHeight: 1.25
              }}>
                {legalName}
              </div>

              <div style={{
                fontSize: '14.5px',
                fontWeight: 700,
                color: '#0F172A',
                letterSpacing: '0.5px',
                marginBottom: '8px'
              }}>
                {gstin}
              </div>

              <div 
                onClick={() => onNavigate('profile')}
                style={{
                  color: '#0284C7',
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 500
                }}
              >
                View Profile 
                <span style={{
                  background: '#0284C7',
                  color: '#FFFFFF',
                  borderRadius: '50%',
                  width: '15px',
                  height: '15px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '9px',
                  fontWeight: 900
                }}>
                  &gt;
                </span>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: '1px', background: '#CBD5E1', margin: '14px 0 16px 0' }} />

            {/* Quick Links Section matching Screenshot */}
            <div>
              <h3 style={{
                fontSize: '15px',
                fontWeight: 700,
                color: '#1E3A8A',
                textAlign: 'center',
                margin: '0 0 14px 0'
              }}>
                Quick Links
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span 
                  onClick={() => onNavigate('ledgers')}
                  style={{ color: '#0284C7', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  Check Cash Balance
                </span>

                <span 
                  onClick={() => onNavigate('ledgers')}
                  style={{ color: '#0284C7', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  Liability ledger
                </span>

                <span 
                  onClick={() => onNavigate('ledgers')}
                  style={{ color: '#0284C7', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  Credit ledger
                </span>

                <span 
                  onClick={() => openStatement(
                    'Electronic Credit Reversal and Re-claimed Statement',
                    'Comprehensive ledger of ITC reversed under Rule 38, 42 & 43 of CGST Rules, and re-claimed in subsequent tax periods under Table 4(D)(1) of GSTR-3B.',
                    'ECRRS-2026-OCT'
                  )}
                  style={{ color: '#0284C7', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  Electronic Credit Reversal and Re-claimed Statement
                </span>

                <span 
                  onClick={() => openStatement(
                    'Negative Liability Statement - Regular Taxpayers',
                    'Details of negative liability reported across CGST, SGST, IGST and Cess in previous GSTR-3B returns carried forward for adjustment in current tax period.',
                    'NLS-REG-2026'
                  )}
                  style={{ color: '#0284C7', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  Negative Liability Statement - Regular Taxpayers
                </span>

                <span 
                  onClick={() => openStatement(
                    'RCM Liability / ITC Statement',
                    'Summary of Reverse Charge Mechanism (RCM) liabilities declared in Table 3.1(d) of GSTR-3B and corresponding eligible Input Tax Credit availed in Table 4(A)(2) & 4(A)(3).',
                    'RCM-ITC-REPORT-26'
                  )}
                  style={{ color: '#0284C7', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  RCM Liability/ITC Statement
                </span>

                <span 
                  onClick={() => openStatement(
                    'Application for Unbarring Returns',
                    'Facility to request unlocking or unbarring of tax returns filing where filing was restricted due to Rule 21A (suspension) or compliance defaults.',
                    'UNBAR-APP-FORM'
                  )}
                  style={{ color: '#0284C7', fontSize: '13px', cursor: 'pointer', fontWeight: 500 }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  Application for Unbarring Returns
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* MODAL 1: Taxpayer Profile Modal */}
      {showProfileModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '4px',
            maxWidth: '650px',
            width: '100%',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ background: '#1E427B', color: '#FFF', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '15px' }}>
                <Building2 size={18} /> Taxpayer Profile & Registration Details
              </div>
              <button onClick={() => setShowProfileModal(false)} style={{ background: 'transparent', border: 'none', color: '#FFF', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '13px', marginBottom: '20px' }}>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase' }}>Legal Name of Business</span>
                  <strong style={{ color: '#0F172A', fontSize: '14px' }}>{legalName}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase' }}>Trade Name</span>
                  <strong style={{ color: '#0F172A', fontSize: '14px' }}>{currentTaxpayer.tradeName || legalName}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase' }}>GSTIN</span>
                  <strong style={{ color: '#0284C7', fontSize: '14px' }}>{gstin}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase' }}>Permanent Account Number (PAN)</span>
                  <strong style={{ color: '#0F172A', fontSize: '14px' }}>{currentTaxpayer.pan || gstin.substring(2, 12)}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase' }}>Taxpayer Type</span>
                  <span style={{ background: '#ECFDF5', color: '#065F46', padding: '2px 8px', borderRadius: '3px', fontWeight: 600, fontSize: '12px' }}>
                    {currentTaxpayer.taxpayerType || 'Regular'} Taxpayer
                  </span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase' }}>Registration Status</span>
                  <span style={{ background: '#ECFDF5', color: '#065F46', padding: '2px 8px', borderRadius: '3px', fontWeight: 600, fontSize: '12px' }}>
                    Active
                  </span>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase' }}>State / Jurisdiction</span>
                  <strong style={{ color: '#0F172A' }}>{currentTaxpayer.stateName || currentTaxpayer.state || 'Telangana'} ({currentTaxpayer.stateCode || gstin.substring(0, 2)})</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase' }}>Center Jurisdiction</span>
                  <strong style={{ color: '#0F172A' }}>{currentTaxpayer.centerJurisdiction || 'Division IV, Range 2'}</strong>
                </div>
              </div>

              <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '16px', marginBottom: '20px' }}>
                <span style={{ color: '#64748B', display: 'block', fontSize: '11px', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Principal Place of Business
                </span>
                <p style={{ margin: 0, fontSize: '13px', color: '#1E293B', lineHeight: 1.5 }}>
                  {currentTaxpayer.address || 'Plot No. 44, Hi-Tech City Road, Madhapur, Hyderabad, Telangana - 500081'}
                </p>
              </div>

              <div style={{ textAlign: 'right' }}>
                <button 
                  onClick={() => setShowProfileModal(false)}
                  style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Geocoding Address Modal */}
      {showGeocodeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '4px',
            maxWidth: '620px',
            width: '100%',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)'
          }}>
            <div style={{ background: '#1E427B', color: '#FFF', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '15px' }}>
                <MapPin size={18} /> Geocode Principal Place of Business Address
              </div>
              <button onClick={() => setShowGeocodeModal(false)} style={{ background: 'transparent', border: 'none', color: '#FFF', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF' }}>
                Geocoding ensures accurate spatial mapping of principal and additional business places on GSTN GIS grid. This does not modify the registered legal address.
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#64748B', fontWeight: 600, marginBottom: '4px' }}>Registered Business Address:</label>
                <div style={{ padding: '10px 14px', background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '3px', fontSize: '13px', color: '#0F172A' }}>
                  {currentTaxpayer.address || 'Plot No. 44, Hi-Tech City Road, Madhapur, Hyderabad, Telangana - 500081'}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#64748B', fontWeight: 600, marginBottom: '4px' }}>Latitude:</label>
                  <input readOnly value="17.4485° N" style={{ width: '100%', padding: '6px 10px', fontSize: '13px', background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#64748B', fontWeight: 600, marginBottom: '4px' }}>Longitude:</label>
                  <input readOnly value="78.3748° E" style={{ width: '100%', padding: '6px 10px', fontSize: '13px', background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  onClick={() => setShowGeocodeModal(false)}
                  style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    alert('Geocoded coordinates successfully verified and synchronized with GSTN Registry.');
                    setShowGeocodeModal(false);
                  }}
                  style={{ background: '#059669', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Confirm &amp; Update Geocode
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Notices and Orders Modal */}
      {showNoticesModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '4px',
            maxWidth: '750px',
            width: '100%',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ background: '#1E427B', color: '#FFF', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '15px' }}>
                <FileText size={18} /> Issued Notice(s) and Order(s)
              </div>
              <button onClick={() => setShowNoticesModal(false)} style={{ background: 'transparent', border: 'none', color: '#FFF', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                <thead>
                  <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', textAlign: 'left' }}>
                    <th style={{ padding: '8px' }}>Ref Number</th>
                    <th style={{ padding: '8px' }}>Type of Notice / Order</th>
                    <th style={{ padding: '8px' }}>Date of Issue</th>
                    <th style={{ padding: '8px' }}>Due Date</th>
                    <th style={{ padding: '8px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '10px 8px', color: '#0284C7', fontWeight: 600 }}>ZA361026001928</td>
                    <td style={{ padding: '10px 8px' }}>Scrutiny of Returns (ASMT-10)</td>
                    <td style={{ padding: '10px 8px' }}>24/09/2026</td>
                    <td style={{ padding: '10px 8px' }}>24/10/2026</td>
                    <td style={{ padding: '10px 8px' }}><span style={{ background: '#FEF3C7', color: '#92400E', padding: '2px 6px', borderRadius: '3px', fontSize: '11px', fontWeight: 600 }}>Pending Reply</span></td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '10px 8px', color: '#0284C7', fontWeight: 600 }}>DRC01A2600817</td>
                    <td style={{ padding: '10px 8px' }}>Intimation under Sec 73(5) (DRC-01A)</td>
                    <td style={{ padding: '10px 8px' }}>15/07/2026</td>
                    <td style={{ padding: '10px 8px' }}>14/08/2026</td>
                    <td style={{ padding: '10px 8px' }}><span style={{ background: '#D1FAE5', color: '#065F46', padding: '2px 6px', borderRadius: '3px', fontSize: '11px', fontWeight: 600 }}>Replied (Closed)</span></td>
                  </tr>
                </tbody>
              </table>

              <div style={{ textAlign: 'right', marginTop: '20px' }}>
                <button 
                  onClick={() => setShowNoticesModal(false)}
                  style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Quick Link Statement Modal */}
      {statementModalData && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '4px',
            maxWidth: '600px',
            width: '100%',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)'
          }}>
            <div style={{ background: '#1E427B', color: '#FFF', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '15px' }}>
                <CreditCard size={18} /> {statementModalData.title}
              </div>
              <button onClick={() => setStatementModalData(null)} style={{ background: 'transparent', border: 'none', color: '#FFF', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <p style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5, marginBottom: '16px' }}>
                {statementModalData.description}
              </p>

              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '14px', borderRadius: '4px', fontSize: '12.5px', marginBottom: '20px' }}>
                <div><strong>Taxpayer:</strong> {legalName}</div>
                <div><strong>GSTIN:</strong> {gstin}</div>
                <div><strong>Reference ID:</strong> {statementModalData.statementId}</div>
                <div><strong>Statement Status:</strong> Active &amp; Up to Date</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  onClick={() => setStatementModalData(null)}
                  style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Close
                </button>
                <button 
                  onClick={() => {
                    alert(`Statement ${statementModalData.statementId} downloaded in Excel/PDF format.`);
                    setStatementModalData(null);
                  }}
                  style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Download Statement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
