import React, { useState } from 'react';
import { Globe, X, FileText, ChevronRight } from 'lucide-react';
import Gstr2aB2bSupplierDetails from './Gstr2aB2bSupplierDetails';

export default function Gstr2aDashboard({
  currentTaxpayer,
  period = 'October',
  periodCode = '102026',
  financialYear = '2026-27',
  quarter = 'Quarter 3 (Oct - Dec)',
  onBack,
  onNavigate,
  onDownloadOffline
}) {
  const [activeView, setActiveView] = useState('tiles');
  const [activeTileModal, setActiveTileModal] = useState(null);

  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const tradeName = currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  if (activeView === 'b2b') {
    return (
      <Gstr2aB2bSupplierDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        periodCode={periodCode}
        financialYear={financialYear}
        onBack={() => setActiveView('tiles')}
        onNavigate={onNavigate}
      />
    );
  }

  // Sample inward supplies data for B2B drilldown
  const sampleInwardInvoices = period === 'September' ? [
    { gstin: '29AAHCG3435D1ZQ', name: 'GYANKAAR TECHNOLOGIES PRIVATE LIMITED', invNo: 'INV-27-G-008921', date: '04/09/2026', value: 8450.00, igst: 1289.00, cgst: 0.00, sgst: 0.00, filingStatus: 'Filed', filingDate: '11/10/2026' },
    { gstin: '37AABCB1518L1ZR', name: 'BAJAJ FINANCE LTD', invNo: '37CFIP0789123412', date: '18/09/2026', value: 16580.00, igst: 0.00, cgst: 1264.75, sgst: 1264.75, filingStatus: 'Filed', filingDate: '11/10/2026' },
    { gstin: '36AAACA8049G1ZQ', name: 'JUST DIAL', invNo: 'TSAC11SEB0005432', date: '10/09/2026', value: 5310.00, igst: 810.00, cgst: 0.00, sgst: 0.00, filingStatus: 'Filed', filingDate: '09/10/2026' },
    { gstin: '29AACFW2560P1ZK', name: 'WINMAN SOFTWARE INDIA LLP', invNo: 'G51204', date: '12/09/2026', value: 9990.00, igst: 1523.90, cgst: 0.00, sgst: 0.00, filingStatus: 'Filed', filingDate: '11/10/2026' },
    { gstin: '37AZTPD7433L1ZR', name: 'DARAS', invNo: 'DA/00089/26-27', date: '28/09/2026', value: 30000.00, igst: 0.00, cgst: 2287.97, sgst: 2287.97, filingStatus: 'Filed', filingDate: '11/10/2026' }
  ] : [
    { gstin: '29AAHCG3435D1ZQ', name: 'GYANKAAR TECHNOLOGIES PRIVATE LIMITED', invNo: 'INV-27-G-003744', date: '04/06/2026', value: 5900.00, igst: 900.00, cgst: 0.00, sgst: 0.00, filingStatus: 'Filed', filingDate: '11/07/2026' },
    { gstin: '37AABCB1518L1ZR', name: 'BAJAJ FINANCE LTD', invNo: '37CFIP0787083839', date: '18/06/2026', value: 16580.00, igst: 0.00, cgst: 1264.75, sgst: 1264.75, filingStatus: 'Filed', filingDate: '11/07/2026' },
    { gstin: '36AAACA8049G1ZQ', name: 'JUST DIAL', invNo: 'TSAC11SEB0002141', date: '10/06/2026', value: 5310.00, igst: 810.00, cgst: 0.00, sgst: 0.00, filingStatus: 'Filed', filingDate: '09/07/2026' },
    { gstin: '29AACFW2560P1ZK', name: 'WINMAN SOFTWARE INDIA LLP', invNo: 'G42253', date: '12/06/2026', value: 9990.00, igst: 1523.90, cgst: 0.00, sgst: 0.00, filingStatus: 'Filed', filingDate: '11/07/2026' },
    { gstin: '37AZTPD7433L1ZR', name: 'DARAS', invNo: 'DA/00038/26-27', date: '30/05/2026', value: 30000.00, igst: 0.00, cgst: 2287.97, sgst: 2287.97, filingStatus: 'Filed', filingDate: '11/07/2026' }
  ];

  const tileStyle = {
    backgroundColor: '#133863',
    color: '#FFFFFF',
    padding: '13px 18px',
    borderRadius: '2px',
    textAlign: 'center',
    fontWeight: 700,
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '44px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
  };

  const handleTileHover = (e, isEnter) => {
    e.currentTarget.style.backgroundColor = isEnter ? '#0F2C50' : '#133863';
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Breadcrumb & Language Bar matching Image 2 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          fontSize: '13px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span 
              onClick={() => onNavigate ? onNavigate('dashboard') : onBack()}
              style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 500 }}
            >
              Dashboard
            </span>
            <span style={{ color: '#94A3B8' }}>&gt;</span>
            <span 
              onClick={() => onNavigate ? onNavigate('file_returns') : onBack()}
              style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 500 }}
            >
              Returns
            </span>
            <span style={{ color: '#94A3B8' }}>&gt;</span>
            <span style={{ color: '#334155', fontWeight: 600 }}>GSTR2A</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', fontSize: '13px' }}>
            <Globe size={15} color="#475569" />
            <span>English</span>
          </div>
        </div>

        {/* Teal Header Bar matching Image 2 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          padding: '10px 18px',
          borderRadius: '2px',
          marginBottom: '14px'
        }}>
          <h2 style={{
            fontSize: '15px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px'
          }}>
            GSTR2A - AUTO DRAFTED DETAILS
          </h2>
        </div>

        {/* Taxpayer Information Card matching Image 2 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '14px 20px',
          marginBottom: '14px',
          borderRadius: '2px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '8px 24px',
            fontSize: '12.5px',
            color: '#1E293B'
          }}>
            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>GSTIN - </span>
                <span>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>FY - </span>
                <span>{financialYear}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>Legal Name - </span>
                <span>{legalName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Return Period - </span>
                <span>{period}</span>
              </div>
            </div>

            <div>
              <div>
                <span style={{ fontWeight: 600 }}>Trade Name - </span>
                <span>{tradeName}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Note Notices matching Image 2 */}
        <div style={{ marginBottom: '18px', fontSize: '12px', lineHeight: 1.5 }}>
          <div style={{ color: '#1E293B', fontWeight: 600 }}>
            <span style={{ color: '#DC2626' }}>**</span>NOTE:You can only view details of inward supplies in GSTR-2A
          </div>
          <div style={{ color: '#475569', fontSize: '11.5px', marginTop: '2px' }}>
            NOTE : In case supplier is regular taxpayer, the filing status and date will be based on data saved or filed in GSTR1A otherwise based on GSTR1.
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PART-A */}
        {/* ========================================================================= */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px'
          }}>
            <h3 style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
              PART-A
            </h3>
            <div style={{ fontSize: '11.5px', color: '#1E293B' }}>
              <span style={{ color: '#DC2626', fontWeight: 700 }}>** </span>
              <span>Important Notice: If the invoices are more than 500, please check </span>
              <span 
                onClick={onDownloadOffline}
                style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'underline' }}
              >
                here
              </span>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px'
          }}>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveView('b2b')}
            >
              B2B Invoices
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('Credit/Debit Notes')}
            >
              Credit/Debit Notes
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('Amendments to B2B Invoices')}
            >
              Amendments to B2B Invoices
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('Amendments to Credit/Debit Notes')}
            >
              Amendments to Credit/Debit Notes
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('ECO Documents')}
            >
              ECO Documents
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('Amendments to ECO Documents')}
            >
              Amendments to ECO Documents
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PART-B */}
        {/* ========================================================================= */}
        <div style={{ marginBottom: '22px' }}>
          <h3 style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B', margin: '0 0 10px 0' }}>
            PART-B
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px'
          }}>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('ISD Credits')}
            >
              ISD Credits
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('Amendments to ISD Credits')}
            >
              Amendments to ISD Credits
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PART-C */}
        {/* ========================================================================= */}
        <div style={{ marginBottom: '22px' }}>
          <h3 style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B', margin: '0 0 10px 0' }}>
            PART-C
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '12px'
          }}>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('TDS Credits')}
            >
              TDS Credits
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('Amendments to TDS Credits')}
            >
              Amendments to TDS Credits
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('TCS Credits')}
            >
              TCS Credits
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PART-D */}
        {/* ========================================================================= */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B', margin: '0 0 10px 0' }}>
            PART-D
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px'
          }}>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('Import of goods from overseas on bill of entry')}
            >
              Import of goods from overseas on bill of entry
            </div>
            <div 
              style={tileStyle} 
              onMouseEnter={(e) => handleTileHover(e, true)} 
              onMouseLeave={(e) => handleTileHover(e, false)}
              onClick={() => setActiveTileModal('Import of goods from SEZ units / developers on bill of entry')}
            >
              Import of goods from SEZ units / developers on bill of entry
            </div>
          </div>
        </div>

        {/* Bottom Right Back and Download Buttons matching Image 2 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              border: '1px solid #1E293B',
              padding: '7px 26px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer',
              letterSpacing: '0.3px',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
          >
            BACK
          </button>
        </div>

      </div>

      {/* Drilldown Details Modal for Tiles */}
      {activeTileModal && (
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
            borderRadius: '3px',
            width: '100%',
            maxWidth: '960px',
            padding: '22px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
                {activeTileModal} - {period} {financialYear}
              </h3>
              <button 
                type="button" 
                onClick={() => setActiveTileModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: '18px', lineHeight: 1 }}
              >
                ✕
              </button>
            </div>

            {activeTileModal === 'B2B Invoices' ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Supplier GSTIN</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Supplier Legal Name</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center' }}>Invoice No</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center' }}>Date</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Invoice Value</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>IGST</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>CGST</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>SGST</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sampleInwardInvoices.map((inv, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '8px 10px', fontFamily: 'monospace' }}>{inv.gstin}</td>
                        <td style={{ padding: '8px 10px' }}>{inv.name}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'center' }}>{inv.invNo}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'center' }}>{inv.date}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{inv.value.toFixed(2)}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{inv.igst.toFixed(2)}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{inv.cgst.toFixed(2)}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'right' }}>₹{inv.sgst.toFixed(2)}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'center', color: '#16A34A', fontWeight: 600 }}>{inv.filingStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: '30px 20px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                No records found for {activeTileModal} in return period {period} {financialYear}.
              </div>
            )}

            <div style={{ textAlign: 'right', marginTop: '18px' }}>
              <button 
                type="button" 
                onClick={() => setActiveTileModal(null)}
                style={{ backgroundColor: '#204982', color: '#FFF', border: 'none', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700, fontSize: '12px' }}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
