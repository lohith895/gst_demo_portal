import React, { useState } from 'react';
import { Globe, RotateCw, CheckCircle2, Download, Info, X } from 'lucide-react';

export default function Gstr1OfflineDownload({
  currentTaxpayer,
  period = 'October',
  financialYear = '2026-27',
  quarter = 'Quarter 3 (Oct - Dec)',
  initialTab = 'upload',
  onBack,
  onNavigate
}) {
  const [activeTab, setActiveTab] = useState(initialTab || 'upload');
  const [showErrorNotice, setShowErrorNotice] = useState(true);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const tradeName = currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFileName(e.target.files[0].name);
      setUploadSuccess(true);
    }
  };

  const handleGenerateJson = () => {
    setIsGenerating(true);

    setTimeout(() => {
      const periodFpMap = {
        'April': '042026', 'May': '052026', 'June': '062026',
        'July': '072026', 'August': '082026', 'September': '092026',
        'October': '102026', 'November': '112026', 'December': '122026',
        'January': '012027', 'February': '022027', 'March': '032027'
      };
      const fp = periodFpMap[period] || (period?.length === 6 ? period : '102026');

      // Authentic GSTR-1 offline tool JSON structure
      const gstr1OfflineData = {
        gstin: gstin,
        fp: fp,
        version: 'GSTR1_3.0.4',
        hash: 'hash_gstr1_' + Date.now(),
        b2b: [
          {
            ctin: '37AABCU9603R1ZM',
            inv: [
              {
                inum: 'INV/2026/0201',
                idt: '04-10-2026',
                val: 218300.0,
                pos: '37',
                rchrg: 'N',
                inv_typ: 'R',
                itms: [
                  {
                    num: 1,
                    itm_det: {
                      txval: 185000.0,
                      rt: 18.0,
                      iamt: 33300.0,
                      camt: 0.0,
                      samt: 0.0,
                      csamt: 0.0
                    }
                  }
                ]
              }
            ]
          }
        ],
        hsn: {
          data: [
            {
              num: 1,
              hsn_sc: '8471',
              desc: 'Automatic data processing machines',
              uqc: 'NOS',
              qty: 15,
              val: 1150000.0,
              txval: 1150000.0,
              iamt: 144000.0,
              camt: 31500.0,
              samt: 31500.0,
              csamt: 0.0
            }
          ]
        },
        doc_issue: {
          doc_det: [
            {
              doc_num: 1,
              docs: [
                {
                  num: 1,
                  from: 'INV/2026/0201',
                  to: 'INV/2026/0211',
                  totnum: 11,
                  canc: 0,
                  net_issue: 11
                }
              ]
            }
          ]
        }
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(gstr1OfflineData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `returns_${(period || 'october').toLowerCase()}_2026_R1_${gstin}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setIsGenerating(false);
      setDownloadSuccess(true);
    }, 600);
  };

  return (
    <div style={{ backgroundColor: '#FFFFFF', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Breadcrumb matching Image 4: Dashboard > Returns > GSTR | English */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '13px',
          color: '#3B82F6',
          marginBottom: '10px'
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>GSTR</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Cyan/Teal Header Bar matching Image 4 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          borderRadius: '2px 2px 0 0',
          marginBottom: '0px'
        }}>
          {/* Top Title Row with Refresh Icon */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 18px 8px 18px'
          }}>
            <h2 style={{
              fontSize: '16px',
              fontWeight: 700,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              Offline Upload and Download for GSTR-1
            </h2>

            <div>
              <button
                type="button"
                onClick={() => {
                  setDownloadSuccess(false);
                  setUploadSuccess(false);
                  setShowErrorNotice(true);
                }}
                title="Refresh"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '4px'
                }}
              >
                <RotateCw size={17} />
              </button>
            </div>
          </div>

          {/* Tabs directly below title on the same teal bar matching Image 4 */}
          <div style={{
            display: 'flex',
            gap: '20px',
            padding: '0 18px',
            borderTop: 'none'
          }}>
            <div 
              onClick={() => setActiveTab('upload')}
              style={{
                padding: '8px 14px 10px 14px',
                fontSize: '13.5px',
                fontWeight: 600,
                color: '#FFFFFF',
                cursor: 'pointer',
                borderBottom: activeTab === 'upload' ? '4px solid #004D40' : '4px solid transparent',
                transition: 'border-color 0.15s ease'
              }}
            >
              Upload
            </div>
            <div 
              onClick={() => setActiveTab('download')}
              style={{
                padding: '8px 14px 10px 14px',
                fontSize: '13.5px',
                fontWeight: 600,
                color: '#FFFFFF',
                cursor: 'pointer',
                borderBottom: activeTab === 'download' ? '4px solid #004D40' : '4px solid transparent',
                transition: 'border-color 0.15s ease'
              }}
            >
              Download
            </div>
          </div>
        </div>

        {/* Pink Error Notification Banner matching Image 4 */}
        {showErrorNotice && (
          <div style={{
            backgroundColor: '#FDE8E8',
            border: '1px solid #FCD4D4',
            borderRadius: '2px',
            padding: '12px 18px',
            marginTop: '16px',
            marginBottom: '32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#B91C1C'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                backgroundColor: '#B91C1C',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 700
              }}>
                i
              </span>
              <span>No offline transaction for the given return period</span>
            </div>

            <button
              type="button"
              onClick={() => setShowErrorNotice(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#B91C1C',
                cursor: 'pointer',
                padding: '0 4px',
                display: 'flex',
                alignItems: 'center',
                fontSize: '18px',
                fontWeight: 'bold',
                lineHeight: 1
              }}
              title="Close"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 1: UPLOAD CONTENT (EXACTLY MATCHING IMAGE 4) */}
        {/* ========================================================================= */}
        {activeTab === 'upload' && (
          <div style={{ paddingTop: showErrorNotice ? '10px' : '30px' }}>
            {/* Explanatory text matching Image 4 */}
            <div style={{
              textAlign: 'center',
              maxWidth: '850px',
              margin: '0 auto 28px auto'
            }}>
              <p style={{
                fontSize: '13.5px',
                color: '#1E293B',
                margin: 0,
                lineHeight: 1.5
              }}>
                In case uploaded data (invoice data or other record) fails validation, an Error File will be created on the online portal
              </p>
            </div>

            {/* Invoice Upload Section matching Image 4 */}
            <div style={{
              textAlign: 'center',
              padding: '20px 0 60px 0'
            }}>
              <h3 style={{
                fontSize: '17px',
                fontWeight: 700,
                color: '#1E3A62',
                margin: '0 0 16px 0'
              }}>
                Invoice Upload
              </h3>

              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: '20px'
              }}>
                <input 
                  type="file" 
                  accept=".json,.zip"
                  onChange={handleFileChange}
                  style={{
                    fontSize: '13px',
                    color: '#1E293B',
                    cursor: 'pointer'
                  }}
                />
              </div>

              {uploadSuccess && (
                <div style={{
                  backgroundColor: '#DCFCE7',
                  border: '1px solid #86EFAC',
                  color: '#15803D',
                  padding: '10px 16px',
                  borderRadius: '2px',
                  fontSize: '13px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '10px'
                }}>
                  <CheckCircle2 size={16} />
                  <span>File <strong>{selectedFileName}</strong> uploaded successfully. Validation is in progress.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: DOWNLOAD CONTENT (GSTR-1 JSON GENERATION) */}
        {/* ========================================================================= */}
        {activeTab === 'download' && (
          <div style={{ paddingTop: '20px' }}>
            {downloadSuccess && (
              <div style={{
                backgroundColor: '#DCFCE7',
                border: '1px solid #86EFAC',
                color: '#15803D',
                padding: '12px 18px',
                borderRadius: '2px',
                fontSize: '13px',
                marginBottom: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                maxWidth: '700px',
                margin: '0 auto 24px auto'
              }}>
                <CheckCircle2 size={16} />
                <span>File generation request has been accepted. GSTR-1 offline JSON file has been downloaded successfully.</span>
              </div>
            )}

            <div style={{
              padding: '40px 24px 60px 24px',
              textAlign: 'center',
              maxWidth: '800px',
              margin: '0 auto 50px auto'
            }}>
              <h3 style={{
                fontSize: '20px',
                fontWeight: 600,
                color: '#1E3A62',
                margin: '0 0 12px 0'
              }}>
                Download data for GSTR-1
              </h3>

              <p style={{
                fontSize: '14.5px',
                color: '#1E3A62',
                margin: '0 0 28px 0',
                letterSpacing: '0.1px'
              }}>
                Note:Please refer help section for more details.
              </p>

              <div>
                <button
                  type="button"
                  onClick={handleGenerateJson}
                  disabled={isGenerating}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '10px 26px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isGenerating ? 'wait' : 'pointer',
                    letterSpacing: '0.4px',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={(e) => !isGenerating && (e.target.style.backgroundColor = '#163661')}
                  onMouseLeave={(e) => !isGenerating && (e.target.style.backgroundColor = '#204982')}
                >
                  {isGenerating ? 'GENERATING FILE...' : 'GENERATE JSON FILE TO DOWNLOAD'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Back Button matching Image 4: [BACK TO FILE RETURNS] */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          paddingRight: '12px',
          marginTop: '40px'
        }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              border: '1px solid #1E293B',
              padding: '7px 20px',
              fontSize: '12.5px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.3px',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#F8FAFC';
              e.target.style.borderColor = '#0F172A';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#FFFFFF';
              e.target.style.borderColor = '#1E293B';
            }}
          >
            BACK TO FILE RETURNS
          </button>
        </div>

      </div>
    </div>
  );
}
