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
import GstRegistrationCertificatePages, { 
  downloadRegistrationCertificatePdf, 
  formatDisplayDate 
} from './GstRegistrationCertificateTemplate';
import GstRegistrationCertificateModal from './GstRegistrationCertificateModal';

export default function UserServicesModule({ 
  currentTaxpayer, 
  taxpayers = [], 
  initialSubTab = 'certificate',
  onNavigate 
}) {
  // Determine active taxpayer strictly from logged-in session / props
  const tp = currentTaxpayer || (taxpayers && taxpayers.find(t => t.gstin === '27AABCA1234F1Z8')) || (taxpayers && taxpayers[0]) || {
    gstin: '27AABCA1234F1Z8',
    pan: 'AABCA1234F',
    legalName: 'Apex Global Tech Solutions Private Limited',
    tradeName: 'Apex Global Tech',
    constitution: 'Private Limited Company',
    taxpayerType: 'Regular',
    regDate: '2017-07-01',
    stateName: 'Maharashtra',
    district: 'Mumbai',
    address: 'Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai',
    pincode: '400013',
    centerJurisdiction: 'Commissionerate Mumbai South, Division V, Range II'
  };

  const [activeTab, setActiveTab] = useState(initialSubTab);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [showTdsModal, setShowTdsModal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  useEffect(() => {
    if (initialSubTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab]);

  // Dynamic Date of Issue from active profile's regDate (e.g. 2017-07-01 -> 01/07/2017)
  const issueDateFormatted = formatDisplayDate(tp.regDate);

  // Direct 1-Click PDF Download handler
  const handleDirectDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    showToast(`Generating official Form GST REG-06 Certificate (3 Pages) for ${tp.gstin}...`);

    try {
      await downloadRegistrationCertificatePdf(tp, 'export-reg06');
      showToast('Form GST REG-06 Registration Certificate downloaded successfully!');
    } catch (err) {
      console.error('Direct PDF download error:', err);
      showToast('Opening certificate preview...');
      setShowCertificateModal(true);
    } finally {
      setIsDownloading(false);
    }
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
          zIndex: 9999999,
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

      {/* Downloading Progress Indicator */}
      {isDownloading && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            padding: '28px 36px',
            borderRadius: '8px',
            boxShadow: '0 20px 30px rgba(0,0,0,0.3)',
            textAlign: 'center',
            minWidth: '320px'
          }}>
            <div style={{
              width: '42px',
              height: '42px',
              border: '3px solid #E2E8F0',
              borderTopColor: '#0B5CAB',
              borderRadius: '50%',
              margin: '0 auto 16px auto',
              animation: 'spin 0.8s linear infinite'
            }} />
            <style>{`
              @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
            <div style={{ fontWeight: 700, fontSize: '16px', color: '#002D62' }}>
              Downloading Registration Certificate...
            </div>
            <div style={{ fontSize: '13px', color: '#64748B', marginTop: '6px' }}>
              Form GST REG-06 (3 Pages) • {tp.gstin}
            </div>
            <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '4px' }}>
              {tp.legalName}
            </div>
          </div>
        </div>
      )}

      {/* Off-screen Document Container for Direct PDF Export (ALWAYS available in DOM) */}
      <div 
        id="gst-certificate-export-container"
        style={{
          position: 'absolute',
          left: '-9999px',
          top: 0,
          width: '794px',
          backgroundColor: '#FFFFFF',
          pointerEvents: 'none'
        }}
        aria-hidden="true"
      >
        <GstRegistrationCertificatePages taxpayer={tp} idPrefix="export-reg06" />
      </div>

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
                    borderRight: '1px solid #E2E8F0'
                  }}>
                    <span 
                      onClick={() => setShowCertificateModal(true)}
                      style={{
                        color: '#0B5CAB',
                        cursor: 'pointer',
                        textDecoration: 'none',
                        fontWeight: 500
                      }}
                      title="Click to view Registration Certificate"
                      onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                      onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                    >
                      Registration Certificate
                    </span>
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
                      onClick={handleDirectDownload}
                      disabled={isDownloading}
                      title="Download Form GST REG-06 Certificate PDF"
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: isDownloading ? 'wait' : 'pointer',
                        padding: '6px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#0B5CAB',
                        borderRadius: '4px',
                        transition: 'background-color 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#EFF6FF'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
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

      {/* Official Form GST REG-06 3-Page Certificate Modal */}
      {showCertificateModal && (
        <GstRegistrationCertificateModal 
          taxpayer={tp}
          onClose={() => setShowCertificateModal(false)}
          showToast={showToast}
        />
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
