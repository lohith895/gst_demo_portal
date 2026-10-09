import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  ShieldCheck, 
  Printer, 
  Check, 
  X, 
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { api } from '../../services/api';

export default function UserServicesModule({ 
  currentTaxpayer, 
  taxpayers = [], 
  initialSubTab = 'certificate',
  onNavigate 
}) {
  // Determine active taxpayer from props / DB
  const tp = currentTaxpayer || taxpayers.find(t => t.gstin === '36CBLPB4378Q1ZY') || taxpayers[0] || {
    gstin: '36CBLPB4378Q1ZY',
    pan: 'CBLPB4378Q',
    legalName: 'BHUKYA NAVEEN KUMAR',
    tradeName: 'NP ENGINEERING WORKS',
    constitution: 'Proprietorship',
    taxpayerType: 'Regular',
    regDate: '2019-12-04',
    stateName: 'Telangana',
    district: 'Khammam',
    address: 'Plot No. 14, Industrial Area, Khammam - 507001',
    pincode: '507001',
    centerJurisdiction: 'Commissionerate Hyderabad, Division Khammam'
  };

  const [activeTab, setActiveTab] = useState(initialSubTab);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [showTdsModal, setShowTdsModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  useEffect(() => {
    if (initialSubTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab]);

  // Format registration date from database (e.g. 2019-12-04 -> 04/12/2019)
  const formatRegDate = (rawDate) => {
    if (!rawDate) return '04/12/2019';
    if (rawDate.includes('/')) return rawDate;
    const parts = rawDate.split('-');
    if (parts.length === 3) {
      return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
    }
    return rawDate;
  };

  const issueDateFormatted = formatRegDate(tp.regDate);

  const handleDownloadCertificate = () => {
    showToast(`Downloading official Form GST REG-06 Certificate for ${tp.gstin}`);
    setShowCertificateModal(true);
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '85vh', paddingBottom: '40px' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#059669',
          color: '#FFF',
          padding: '12px 20px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 9999,
          fontWeight: 600,
          fontSize: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Check size={18} />
          {toastMessage}
        </div>
      )}

      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 20px 0 20px' }}>
        
        {/* Breadcrumb Header Bar matching Screenshot */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', color: '#475569' }}>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              Dashboard
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              Services
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => setActiveTab('certificate')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              User Services
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span style={{ color: '#334155', fontWeight: 500 }}>
              View/Download Certificates
            </span>
          </div>
        </div>

        {/* White Main Container matching Screenshot */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '28px 32px 60px 32px',
          borderRadius: '3px',
          minHeight: '400px'
        }}>
          
          {/* Page Heading matching Screenshot */}
          <h1 style={{
            fontSize: '18px',
            fontWeight: 700,
            color: '#1E3A8A',
            marginBottom: '28px'
          }}>
            View/Download Certificates
          </h1>

          {/* Table matching Screenshot */}
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              border: '1px solid #E2E8F0',
              fontSize: '13.5px'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #CBD5E1' }}>
                  <th style={{
                    width: '20%',
                    padding: '12px 16px',
                    fontWeight: 700,
                    color: '#1E293B',
                    textAlign: 'center',
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    Form No.
                  </th>
                  <th style={{
                    width: '35%',
                    padding: '12px 16px',
                    fontWeight: 700,
                    color: '#1E293B',
                    textAlign: 'center',
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    Form Description
                  </th>
                  <th style={{
                    width: '25%',
                    padding: '12px 16px',
                    fontWeight: 700,
                    color: '#1E293B',
                    textAlign: 'center',
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    Date of Issue <span style={{ fontSize: '10px', marginLeft: '4px' }}>▼</span>
                  </th>
                  <th style={{
                    width: '20%',
                    padding: '12px 16px',
                    fontWeight: 700,
                    color: '#1E293B',
                    textAlign: 'center'
                  }}>
                    Download
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* Row 1: GST REG-06 Registration Certificate */}
                <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                    color: '#1E293B',
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    GST REG-06
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                    color: '#1E293B',
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    Registration Certificate
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                    color: '#1E293B',
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    {issueDateFormatted}
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center'
                  }}>
                    <button
                      type="button"
                      onClick={handleDownloadCertificate}
                      title="Download Form GST REG-06 Certificate"
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#0B5CAB'
                      }}
                    >
                      {/* SVG Download Icon matching Screenshot */}
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
                      </svg>
                    </button>
                  </td>
                </tr>

                {/* Row 2: GSTR7A TDS Certificate (with greyed cells) */}
                <tr style={{ backgroundColor: '#FFFFFF' }}>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                    color: '#1E293B',
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    GSTR7A
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    <span 
                      onClick={() => setShowTdsModal(true)}
                      style={{
                        color: '#0B5CAB',
                        cursor: 'pointer',
                        textDecoration: 'none'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                      onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                    >
                      TDS Certificate
                    </span>
                  </td>
                  {/* Grey shaded cell matching Screenshot */}
                  <td style={{
                    padding: '12px 16px',
                    backgroundColor: '#E2E8F0',
                    borderRight: '1px solid #CBD5E1'
                  }}>
                  </td>
                  {/* Grey shaded cell matching Screenshot */}
                  <td style={{
                    padding: '12px 16px',
                    backgroundColor: '#E2E8F0'
                  }}>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>

      </div>

      {/* Official Form GST REG-06 Certificate Modal */}
      {showCertificateModal && (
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
          zIndex: 99999,
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '4px',
            maxWidth: '840px',
            width: '100%',
            maxHeight: '92vh',
            overflowY: 'auto',
            padding: '36px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
            border: '6px double #18436B',
            position: 'relative'
          }}>
            
            {/* Modal Close Button */}
            <button
              onClick={() => setShowCertificateModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: '#F1F5F9',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#475569'
              }}
            >
              <X size={18} />
            </button>

            {/* Certificate Header */}
            <div style={{ textAlign: 'center', borderBottom: '2px solid #18436B', paddingBottom: '16px', marginBottom: '20px' }}>
              <div style={{
                width: '48px',
                height: '56px',
                margin: '0 auto 8px auto',
                border: '1px solid #18436B',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <ShieldCheck size={36} color="#18436B" />
              </div>
              <h4 style={{ color: '#18436B', fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase', margin: 0, fontWeight: 700 }}>
                Government of India
              </h4>
              <h2 style={{ color: '#18436B', fontSize: '20px', margin: '4px 0', textTransform: 'uppercase', fontWeight: 800 }}>
                Form GST REG-06
              </h2>
              <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>[See Rule 10(1)]</p>
              <h3 style={{ fontSize: '16px', color: '#0F2C47', marginTop: '6px', fontWeight: 800, letterSpacing: '0.5px' }}>
                REGISTRATION CERTIFICATE
              </h3>
            </div>

            {/* Certificate Table Details */}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', marginBottom: '24px' }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px 10px', width: '38%', color: '#64748B' }}>1. Goods and Services Tax Identification Number (GSTIN)</td>
                  <td style={{ padding: '8px 10px', fontWeight: 800, color: '#18436B', fontSize: '15px', letterSpacing: '0.5px' }}>
                    {tp.gstin}
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>2. Legal Name of Business</td>
                  <td style={{ padding: '8px 10px', fontWeight: 700 }}>{tp.legalName}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>3. Trade Name, if any</td>
                  <td style={{ padding: '8px 10px', fontWeight: 600 }}>{tp.tradeName}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>4. Constitution of Business</td>
                  <td style={{ padding: '8px 10px' }}>{tp.constitution || 'Proprietorship'}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>5. Address of Principal Place of Business</td>
                  <td style={{ padding: '8px 10px' }}>{tp.address || 'Plot No. 14, Industrial Area, Khammam'}, PIN: {tp.pincode || '507001'}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>6. Date of Liability</td>
                  <td style={{ padding: '8px 10px' }}>01/07/2017</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>7. Period of Validity</td>
                  <td style={{ padding: '8px 10px' }}>From {issueDateFormatted} to <strong>Regular (Perpetual)</strong></td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>8. Type of Registration</td>
                  <td style={{ padding: '8px 10px' }}><strong>{tp.taxpayerType || 'Regular'} Taxpayer</strong></td>
                </tr>
                <tr>
                  <td style={{ padding: '8px 10px', color: '#64748B' }}>9. Jurisdictional Office</td>
                  <td style={{ padding: '8px 10px' }}>{tp.centerJurisdiction || `${tp.district || 'Khammam'} Circle, ${tp.stateName || 'Telangana'}`}</td>
                </tr>
              </tbody>
            </table>

            {/* Signature & QR simulation */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '16px', paddingTop: '15px', borderTop: '1px solid #CBD5E1' }}>
              <div style={{ border: '1px dashed #94A3B8', padding: '8px', borderRadius: '4px', textAlign: 'center', width: '100px' }}>
                <div style={{ width: '64px', height: '64px', background: 'repeating-linear-gradient(45deg, #000, #000 3px, #FFF 3px, #FFF 6px)', margin: '0 auto' }}></div>
                <span style={{ fontSize: '10px', color: '#64748B', display: 'block', marginTop: '4px' }}>Digitally Signed</span>
              </div>
              <div style={{ textAlign: 'right', fontSize: '12px', lineHeight: 1.5 }}>
                <div style={{ fontWeight: 800, color: '#18436B' }}>Authorized Signatory</div>
                <div>Goods and Services Tax Authority</div>
                <div>Government of India</div>
                <div style={{ fontSize: '11px', color: '#64748B' }}>Issued On: {issueDateFormatted}</div>
              </div>
            </div>

            {/* Modal Bottom Controls */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #E2E8F0' }}>
              <button
                type="button"
                onClick={() => window.print()}
                style={{
                  background: '#FFFFFF',
                  color: '#1E293B',
                  border: '1px solid #CBD5E1',
                  padding: '7px 18px',
                  borderRadius: '3px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Printer size={15} /> Print Certificate
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Official Form GST REG-06 PDF downloaded successfully');
                  setShowCertificateModal(false);
                }}
                style={{
                  background: '#234982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 22px',
                  borderRadius: '3px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Download size={15} /> Download PDF
              </button>
            </div>

          </div>
        </div>
      )}

      {/* TDS Certificate GSTR-7A Modal */}
      {showTdsModal && (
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
          zIndex: 99999,
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '4px',
            maxWidth: '560px',
            width: '100%',
            padding: '28px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowTdsModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#64748B'
              }}
            >
              <X size={18} />
            </button>

            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#1E3A8A', marginBottom: '12px' }}>
              TDS Certificate (Form GSTR-7A)
            </h3>
            
            <p style={{ fontSize: '13px', color: '#475569', lineHeight: 1.6, marginBottom: '16px' }}>
              Form GSTR-7A is generated automatically when a Tax Deductor files Form GSTR-7 under Section 51 of the CGST Act. The certificate reflects tax deducted from payments made to the supplier.
            </p>

            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '14px', borderRadius: '4px', fontSize: '12.5px', color: '#1E293B', marginBottom: '20px' }}>
              <div><strong>GSTIN:</strong> {tp.gstin}</div>
              <div style={{ marginTop: '4px' }}><strong>Taxpayer Name:</strong> {tp.legalName}</div>
              <div style={{ marginTop: '4px' }}><strong>Status:</strong> No TDS deductions credited in the current quarter.</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowTdsModal(false)}
                style={{
                  background: '#234982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  borderRadius: '3px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
