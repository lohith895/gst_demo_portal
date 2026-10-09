import React, { useState } from 'react';
import { Download, FileText, Search, HardDrive, X, CheckCircle, Info } from 'lucide-react';

export default function DownloadsModule({ onNavigateHome, onNavigateStatistics }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [downloadToast, setDownloadToast] = useState(null);
  const [selectedTool, setSelectedTool] = useState(null);

  const tools = [
    { name: 'Returns Offline Tool', version: 'v3.1.8', size: '28.4 MB', desc: 'Prepares GSTR-1 outward invoices and matches GSTR-2B data offline in Excel / JSON payload.' },
    { name: 'Matching Offline Tool', version: 'v2.0.4', size: '14.2 MB', desc: 'Offline tool for matching inward supply invoices with auto-drafted GSTR-2B.' },
    { name: 'Tran-1 Offline Tools', version: 'v1.2.0', size: '4.8 MB', desc: 'Declaration for transition tax credit claimed under pre-GST laws.' },
    { name: 'Tran-2 Offline Tools', version: 'v1.1.5', size: '4.2 MB', desc: 'Declaration for transition tax credit on goods held in stock.' },
    { name: 'GSTR3B Offline Utility', version: 'v1.4.2', size: '8.2 MB', desc: 'Prepares summary liability and ITC returns in spreadsheet template before uploading.' },
    { name: 'ITC01 Offline Tool', version: 'v1.0.8', size: '5.1 MB', desc: 'Declaration for claim of ITC on inputs in stock or contained in semi-finished/finished goods.' },
    { name: 'ITC03 Offline Tool', version: 'v1.0.5', size: '4.6 MB', desc: 'Declaration for intimation of ITC reversal/payment of tax on opting for composition.' },
    { name: 'ITC04 Offline Tool', version: 'v1.3.1', size: '6.9 MB', desc: 'Quarterly statement of goods sent to and received back from job workers.' },
    { name: 'GST ARA 01 - Application for Advance Ruling', version: 'v1.0.0', size: '3.9 MB', desc: 'Application form template for advance ruling questions.' },
    { name: 'GSTR-4 Offline Tool (Quarterly filing)', version: 'v1.1.2', size: '7.5 MB', desc: 'Quarterly return offline utility for composition taxpayers.' },
    { name: 'GSTR 6 Offline Tool With Amendments', version: 'v1.2.4', size: '8.8 MB', desc: 'Input Service Distributor (ISD) return preparation utility.' },
    { name: 'GSTR 11 Offline Tool', version: 'v1.0.3', size: '4.1 MB', desc: 'Statement of inward supplies for persons having Unique Identification Number (UIN).' },
    { name: 'GSTR7 Offline Utility', version: 'v1.2.0', size: '6.3 MB', desc: 'Tax Deducted at Source (TDS) return offline tool.' },
    { name: 'GSTR8 Offline Tool', version: 'v1.1.9', size: '7.1 MB', desc: 'Tax Collected at Source (TCS) statement for e-Commerce operators.' },
    { name: 'SRM-I Offline Tool', version: 'v1.0.2', size: '5.4 MB', desc: 'Special return filing utility for specific registered manufacturers.' },
    { name: 'SRM-II Offline Tool', version: 'v1.0.1', size: '5.0 MB', desc: 'Monthly summary statement for designated manufacturing entities.' },
    { name: 'GSTR10 Offline Tool', version: 'v1.0.6', size: '4.5 MB', desc: 'Final return utility to be filed when GST registration is cancelled or surrendered.' },
    { name: 'GSTR-9 Offline Tool', version: 'v2.2.0', size: '18.4 MB', desc: 'Annual return preparation tool for regular taxpayers.' },
    { name: 'GSTR-9A Offline Tool', version: 'v1.5.0', size: '11.2 MB', desc: 'Annual return preparation tool for composition taxpayers.' },
    { name: 'GSTR-9C Offline Tool', version: 'v2.1.2', size: '16.7 MB', desc: 'Reconciliation statement and certification tool.' },
    { name: 'GSTR-4 Offline Tool (Annual)', version: 'v2.0.1', size: '9.4 MB', desc: 'Annual return offline tool for composition taxpayers.' },
    { name: 'GST DRC-22A - Application for Objection to Provisional Attachment Order', version: 'v1.0.0', size: '3.6 MB', desc: 'Objection submission tool against provisional property attachment.' },
    { name: 'IMS Offline Tool', version: 'v1.0.1', size: '14.1 MB', desc: 'Invoice Management System tool to bulk accept, reject, and match supplier invoices.' },
    { name: 'TDS & TCS Credit Received Offline Tool', version: 'v1.0.4', size: '5.8 MB', desc: 'Utility to accept or reject TDS and TCS credit certificates.' },
  ];

  const handleDownload = (toolName) => {
    const filename = `${toolName.replace(/[^a-zA-Z0-9]/g, '_')}_v3.1.8.zip`;
    const blob = new Blob(['Simulated GST Offline Tool Package - Government of India'], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadToast(`Download started: ${filename}`);
    setTimeout(() => setDownloadToast(null), 3500);
  };

  const filtered = tools.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.desc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ background: '#FFFFFF', minHeight: '80vh', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      
      {/* Toast Notification */}
      {downloadToast && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#0B2E59',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '4px',
          boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '13px',
          fontWeight: 600
        }}>
          <HardDrive size={18} color="#22C55E" />
          {downloadToast}
        </div>
      )}

      {/* Breadcrumb Strip matching official portal */}
      <div style={{
        background: '#EDF2F7',
        borderBottom: '1px solid #CBD5E1',
        padding: '7px 0',
        fontSize: '12.5px',
        color: '#475569'
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span 
            onClick={onNavigateHome}
            style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
          >
            Home
          </span>
          <span style={{ color: '#94A3B8' }}>&gt;</span>
          <span style={{ color: '#1E293B', fontWeight: 500 }}>Downloads</span>
          <span style={{ color: '#94A3B8' }}>&gt;</span>
          <span style={{ color: '#1E293B', fontWeight: 500 }}>Offline Tools</span>
        </div>
      </div>

      {/* Navigation Sub-tab bar */}
      <div style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
        <div className="container" style={{ display: 'flex', gap: '8px' }}>
          <button style={{
            background: '#FFFFFF',
            color: '#0B2E59',
            border: 'none',
            borderBottom: '3px solid #0B2E59',
            padding: '10px 22px',
            fontSize: '13.5px',
            fontWeight: 600,
            cursor: 'pointer'
          }}>
            Offline Tools ({tools.length})
          </button>
          <button 
            onClick={onNavigateStatistics}
            style={{
              background: 'transparent',
              color: '#475569',
              border: 'none',
              borderBottom: '3px solid transparent',
              padding: '10px 22px',
              fontSize: '13.5px',
              fontWeight: 500,
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#0B2E59'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#475569'}
          >
            GST Statistics
          </button>
        </div>
      </div>

      <div className="container" style={{ padding: '24px 20px 50px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B', margin: '0 0 4px 0' }}>
              GST Offline Tools
            </h1>
            <p style={{ margin: 0, fontSize: '12.5px', color: '#64748B' }}>
              Download official spreadsheet templates, return preparation utilities, and matching software.
            </p>
          </div>

          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              placeholder="Search offline tool..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px 8px 32px',
                fontSize: '12.5px',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        {/* Tools Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
          {filtered.map((tool, idx) => (
            <div 
              key={idx} 
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                padding: '16px 18px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'border-color 0.15s, box-shadow 0.15s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#93C5FD';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(37,99,235,0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)';
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span style={{
                    background: '#EFF6FF',
                    color: '#1D4ED8',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '12px'
                  }}>
                    {tool.version}
                  </span>
                  <span style={{ fontSize: '11px', color: '#94A3B8' }}>{tool.size}</span>
                </div>

                <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#0B2E59', margin: '0 0 6px 0' }}>
                  {tool.name}
                </h3>
                <p style={{ fontSize: '12px', color: '#64748B', margin: '0 0 14px 0', lineHeight: 1.5 }}>
                  {tool.desc}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                <button 
                  onClick={() => setSelectedTool(tool)}
                  style={{
                    flex: 1,
                    background: '#2B74B9',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#1E5894'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#2B74B9'}
                >
                  <FileText size={13} /> View Contents & Specs
                </button>

                <button 
                  onClick={() => handleDownload(tool.name)}
                  style={{
                    background: '#F1F5F9',
                    color: '#334155',
                    border: '1px solid #CBD5E1',
                    padding: '8px 10px',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#E2E8F0'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#F1F5F9'}
                  title="Download Offline Package"
                >
                  <Download size={13} /> Download
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tool Specification & Hardcoded Contents Modal */}
      {selectedTool && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '6px',
            maxWidth: '680px',
            width: '100%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            <div style={{
              background: '#0B2E59',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: '#FFFFFF' }}>
                {selectedTool.name} (Release {selectedTool.version})
              </h3>
              <button 
                onClick={() => setSelectedTool(null)}
                style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer', display: 'flex' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px', fontSize: '13px', color: '#334155', maxHeight: '80vh', overflowY: 'auto' }}>
              <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '14px 18px', borderRadius: '4px', marginBottom: '18px' }}>
                <div style={{ fontWeight: 700, color: '#1E40AF', marginBottom: '4px' }}>Utility Specification & Purpose</div>
                <p style={{ margin: 0, fontSize: '12.5px', color: '#1E3A8A', lineHeight: 1.55 }}>
                  {selectedTool.desc} It allows taxpayers to prepare and validate return payload records locally in an offline environment without an active internet connection.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
                <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '12px 14px', borderRadius: '4px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>SYSTEM REQUIREMENTS:</div>
                  <div style={{ fontWeight: 600, color: '#0B2E59', marginTop: '2px' }}>Windows 7/8/10/11, macOS Sierra+, Linux</div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>MS Excel 2007+ or LibreOffice Calc 4.0+</div>
                </div>
                <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '12px 14px', borderRadius: '4px' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>PACKAGE SPECIFICATIONS:</div>
                  <div style={{ fontWeight: 600, color: '#0B2E59', marginTop: '2px' }}>ZIP Archive (~{selectedTool.size})</div>
                  <div style={{ fontSize: '11.5px', color: '#059669', fontWeight: 600, marginTop: '2px' }}>Official Hash Verified (SHA-256)</div>
                </div>
              </div>

              <div style={{ fontWeight: 700, color: '#1E293B', marginBottom: '8px', fontSize: '13.5px' }}>
                Included Templates & Data Schemas:
              </div>
              <ul style={{ margin: '0 0 18px 0', paddingLeft: '20px', lineHeight: 1.7, fontSize: '12.5px', color: '#475569' }}>
                <li>Standard Excel Input Template with auto-validation macros</li>
                <li>JSON Schema Definition (.json) compliant with GST API v2.4</li>
                <li>Sample CSV Import Files and Master Code Tables (HSN / SAC / State Codes)</li>
                <li>Comprehensive User Manual PDF with screenshot walkthroughs</li>
              </ul>

              <div style={{ fontWeight: 700, color: '#1E293B', marginBottom: '8px', fontSize: '13.5px' }}>
                Offline Preparation Workflow:
              </div>
              <ol style={{ margin: '0 0 20px 0', paddingLeft: '20px', lineHeight: 1.7, fontSize: '12.5px', color: '#475569' }}>
                <li>Enter outward invoice records or tax liability in the provided template.</li>
                <li>Click <strong>'Validate Sheet'</strong> to verify HSN, GSTIN formats, and calculation rules.</li>
                <li>Click <strong>'Generate JSON File'</strong> to produce the portal-ready payload.</li>
                <li>Login to GST Common Portal &gt; Returns &gt; Upload JSON.</li>
              </ol>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  onClick={() => setSelectedTool(null)}
                  style={{ background: '#0B2E59', color: '#FFFFFF', border: 'none', padding: '8px 22px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
