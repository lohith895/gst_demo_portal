import React, { useState } from 'react';
import { 
  Globe, 
  RotateCw, 
  HelpCircle, 
  FileText, 
  ChevronUp, 
  ChevronDown, 
  CheckCircle2, 
  Info, 
  X,
  Download,
  Eye,
  FileSpreadsheet
} from 'lucide-react';

export default function Gstr1IffDashboard({
  currentTaxpayer,
  period = 'October',
  financialYear = '2026-27',
  quarter = 'Quarter 3 (Oct - Dec)',
  onBack,
  onNavigate,
  onDownloadOffline
}) {
  const isQ3 = 
    period === 'October' || 
    period === 'November' || 
    period === 'December' || 
    period === '102026' || 
    period === '112026' || 
    period === '122026' ||
    (quarter && (quarter === 'Q3' || quarter.includes('Quarter 3')));

  const [addRecordOpen, setAddRecordOpen] = useState(true);
  const [amendRecordOpen, setAmendRecordOpen] = useState(!isQ3);
  const [eInvoiceOpen, setEInvoiceOpen] = useState(true);
  const [selectedTile, setSelectedTile] = useState(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showAdvisoryModal, setShowAdvisoryModal] = useState(false);
  const [refreshToast, setRefreshToast] = useState('');

  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const tradeName = currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  // Dynamic due date mapping for GSTR-1
  const getDueDate = () => {
    const map = {
      'April': '11/05/2026',
      'May': '11/06/2026',
      'June': '11/07/2026',
      'July': '11/08/2026',
      'August': '11/09/2026',
      'September': '11/10/2026',
      'October': '11/11/2026',
      'November': '11/12/2026',
      'December': '11/01/2027',
      'January': '11/02/2027',
      'February': '11/03/2027',
      'March': '11/04/2027'
    };
    return map[period] || '11/11/2026';
  };

  // Dynamic tile counts based on tax period / quarter
  // Image 3 (Quarter 3 / October): All 13 tiles count = 0
  // Quarter 2 (September): B2B = 11, HSN = 2, Doc = 1
  // Quarter 1 (June): B2B = 25, HSN = 4, Doc = 1
  const getPeriodCounts = () => {
    if (isQ3) {
      return { b2b: 0, hsn: 0, doc: 0 };
    }
    const isQ2 = period === 'September' || period === 'July' || period === 'August' || period === '092026' || period === '072026' || period === '082026';
    const isQ1 = period === 'June' || period === 'April' || period === 'May' || period === '062026' || period === '042026' || period === '052026';
    if (isQ2) {
      return { b2b: 11, hsn: 2, doc: 1 };
    }
    if (isQ1) {
      return { b2b: 25, hsn: 4, doc: 1 };
    }
    return { b2b: 0, hsn: 0, doc: 0 };
  };

  const periodCounts = getPeriodCounts();

  // 13 tiles for ADD RECORD DETAILS matching Image 3
  const addRecordTiles = [
    { id: 'b2b', title: '4A, 4B, 6B, 6C - B2B, SEZ, DE Invoices', count: periodCounts.b2b },
    { id: 'b2cl', title: '5 - B2C (Large) Invoices', count: 0 },
    { id: 'exp', title: '6A - Exports Invoices', count: 0 },
    { id: 'b2cs', title: '7 - B2C (Others)', count: 0 },
    { id: 'nil', title: '8A, 8B, 8C, 8D - Nil Rated Supplies', count: 0 },
    { id: 'cdnr', title: '9B - Credit / Debit Notes (Registered)', count: 0 },
    { id: 'cdnur', title: '9B - Credit / Debit Notes (Unregistered)', count: 0 },
    { id: 'at', title: '11A(1), 11A(2) - Tax Liability (Advances Received)', count: 0 },
    { id: 'atadj', title: '11B(1), 11B(2) - Adjustment of Advances', count: 0 },
    { id: 'hsn', title: '12 - HSN-wise summary of outward supplies', count: periodCounts.hsn },
    { id: 'doc', title: '13 - Documents Issued', count: periodCounts.doc },
    { id: 'eco', title: '14 - Supplies made through ECO', count: 0 },
    { id: 'sec9_5', title: '15 - Supplies U/s 9(5)', count: 0 }
  ];

  // 10 tiles for AMEND RECORD DETAILS matching Image 3
  const amendRecordTiles = [
    { id: 'b2ba', title: '9A - Amended B2B Invoices', count: 0 },
    { id: 'b2cla', title: '9A - Amended B2C (Large) Invoices', count: 0 },
    { id: 'expa', title: '9A - Amended Exports Invoices', count: 0 },
    { id: 'cdnra', title: '9C - Amended Credit/Debit Notes (Registered)', count: 0 },
    { id: 'cdnura', title: '9C - Amended Credit/Debit Notes (Unregistered)', count: 0 },
    { id: 'b2csa', title: '10 - Amended B2C(Others)', count: 0 },
    { id: 'ata', title: '11A - Amended Tax Liability (Advances Received)', count: 0 },
    { id: 'atadja', title: '11B - Amendment of Adjustment of Advances', count: 0 },
    { id: 'ecoa', title: '14A - Amended Supplies made through ECO', count: 0 },
    { id: 'sec9_5a', title: '15A - Amended Supplies U/s 9(5)', count: 0 }
  ];

  const monthAbbr = (period === 'September' || period === '092026') ? 'Sep' :
                    (period === 'June' || period === '062026') ? 'Jun' :
                    (period === 'October' || period === '102026') ? 'Oct' : 'Sep';

  // Sample invoices for drilldown modal (11 records matching Image 3 for September)
  const sampleInvoices = [
    { invNo: 'INV/2026/0201', date: `04-${monthAbbr}-2026`, gstin: '37AABCU9603R1ZM', name: 'ANDHRA PETROCHEMICALS LTD', taxable: 185000, igst: 33300, cgst: 0, sgst: 0 },
    { invNo: 'INV/2026/0202', date: `06-${monthAbbr}-2026`, gstin: '37AAACA4403M1Z5', name: 'COROMANDEL FERTILIZERS LTD', taxable: 92400, igst: 0, cgst: 8316, sgst: 8316 },
    { invNo: 'INV/2026/0203', date: `09-${monthAbbr}-2026`, gstin: '36AAACB1234D1ZF', name: 'HYDERABAD METRO INFRA PVT LTD', taxable: 240000, igst: 43200, cgst: 0, sgst: 0 },
    { invNo: 'INV/2026/0204', date: `11-${monthAbbr}-2026`, gstin: '37AABCS6789K1ZS', name: 'SRI KRISHNA LOGISTICS', taxable: 65000, igst: 0, cgst: 5850, sgst: 5850 },
    { invNo: 'INV/2026/0205', date: `14-${monthAbbr}-2026`, gstin: '37AAACG9876P1ZV', name: 'VIZAG STEEL ENTERPRISES', taxable: 310000, igst: 55800, cgst: 0, sgst: 0 },
    { invNo: 'INV/2026/0206', date: `17-${monthAbbr}-2026`, gstin: '37AABCT4455N1ZQ', name: 'TIRUPATI ELECTRONICS PVT LTD', taxable: 145000, igst: 26100, cgst: 0, sgst: 0 },
    { invNo: 'INV/2026/0207', date: `20-${monthAbbr}-2026`, gstin: '37AABCG2233M1ZW', name: 'GODAVARI POWER SOLUTIONS', taxable: 78000, igst: 0, cgst: 7020, sgst: 7020 },
    { invNo: 'INV/2026/0208', date: `22-${monthAbbr}-2026`, gstin: '36AABCS8899L1ZX', name: 'SECUNDERABAD METALS CORP', taxable: 195000, igst: 35100, cgst: 0, sgst: 0 },
    { invNo: 'INV/2026/0209', date: `24-${monthAbbr}-2026`, gstin: '37AAACV6677K1ZY', name: 'VIJAYAWADA AGRO TRADERS', taxable: 112000, igst: 0, cgst: 10080, sgst: 10080 },
    { invNo: 'INV/2026/0210', date: `27-${monthAbbr}-2026`, gstin: '37AABCA1122J1ZZ', name: 'AMARAVATI TECH LABS', taxable: 165000, igst: 0, cgst: 14850, sgst: 14850 },
    { invNo: 'INV/2026/0211', date: `29-${monthAbbr}-2026`, gstin: '37AAACD9988H1ZA', name: 'GUNTUR TEXTILES CORP', taxable: 88000, igst: 15840, cgst: 0, sgst: 0 }
  ];

  const sampleHsnRecords = [
    { hsnCode: '8471', desc: 'Automatic data processing machines & units', uqc: 'NOS', qty: 15, taxable: 1150000, igst: 144000, cgst: 31500, sgst: 31500 },
    { hsnCode: '9983', desc: 'Other professional, technical and business services', uqc: 'NA', qty: 1, taxable: 525400, igst: 65240, cgst: 14666, sgst: 14666 }
  ];

  const sampleDocRecords = [
    { docType: 'Invoices for outward supply', from: 'INV/2026/0201', to: 'INV/2026/0211', total: 11, cancelled: 0, netIssued: 11 }
  ];

  const totalTaxable = sampleInvoices.reduce((sum, inv) => sum + inv.taxable, 0);
  const totalTax = sampleInvoices.reduce((sum, inv) => sum + inv.igst + inv.cgst + inv.sgst, 0);

  const handleRefresh = () => {
    setRefreshToast('GSTR-1 data refreshed successfully from GST Portal records.');
    setTimeout(() => setRefreshToast(''), 3000);
  };

  const handleDownloadExcel = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      `GSTIN,${gstin}\n` +
      `Legal Name,${legalName}\n` +
      `Form,GSTR-1 Details from E-Invoices\n` +
      `Tax Period,${period} ${financialYear}\n` +
      `IRN,Invoice No,Date,Receiver GSTIN,Taxable Value,IGST,CGST,SGST,Status\n` +
      sampleInvoices.map((inv, idx) => 
        `IRN-${idx+1}000,${inv.invNo},${inv.date},${inv.gstin},${inv.taxable.toFixed(2)},${inv.igst.toFixed(2)},${inv.cgst.toFixed(2)},${inv.sgst.toFixed(2)},Active`
      ).join('\n');
    const encoded = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encoded);
    link.setAttribute("download", `GSTR1_E_Invoices_${period}_${financialYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Breadcrumb matching Image 3 */}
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>GSTR-1/IFF</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Refresh Toast */}
        {refreshToast && (
          <div style={{
            backgroundColor: '#DCFCE7',
            border: '1px solid #86EFAC',
            color: '#15803D',
            padding: '8px 14px',
            borderRadius: '2px',
            fontSize: '12.5px',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <CheckCircle2 size={15} />
            <span>{refreshToast}</span>
          </div>
        )}

        {/* Cyan/Teal Header Bar matching Image 3 */}
        <div style={{
          backgroundColor: '#00BFA5',
          color: '#FFFFFF',
          padding: '10px 18px',
          borderRadius: '2px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <h2 style={{
            fontSize: '15.5px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px'
          }}>
            GSTR-1 - Details of outward supplies of goods or services
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setShowAdvisoryModal(true)}
              style={{
                backgroundColor: '#1E3A8A',
                color: '#FFFFFF',
                border: 'none',
                padding: '5px 12px',
                fontSize: '11px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              E-INVOICE ADVISORY
            </button>
            <button
              type="button"
              onClick={() => setShowHelpModal(true)}
              style={{
                backgroundColor: '#1E3A8A',
                color: '#FFFFFF',
                border: 'none',
                padding: '5px 12px',
                fontSize: '11px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>HELP</span>
              <span style={{ fontSize: '12px' }}>?</span>
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh Records"
              style={{
                backgroundColor: '#1E3A8A',
                color: '#FFFFFF',
                border: 'none',
                padding: '5px 8px',
                borderRadius: '2px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <RotateCw size={14} />
            </button>
          </div>
        </div>

        {/* Taxpayer Details Info Box matching Image 3 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '14px 20px',
          margin: '12px 0',
          borderRadius: '2px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '12px 24px',
            fontSize: '12px',
            color: '#1E293B'
          }}>
            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 700 }}>GSTIN - </span>
                <span>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 700 }}>FY - </span>
                <span>{financialYear}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 700 }}>Legal Name - </span>
                <span>{legalName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 700 }}>Tax Period - </span>
                <span>{period}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 700 }}>Trade Name - </span>
                <span>{tradeName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 700 }}>Status - </span>
                <span style={{ color: isQ3 ? '#1E293B' : '#00838F', fontWeight: 700 }}>
                  {isQ3 ? 'Not Filed' : 'Filed'}
                </span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                <span style={{ color: '#DC2626', fontSize: '13px' }}>●</span>
                <span style={{ fontSize: '11.5px', color: '#475569' }}>Indicates Mandatory Fields</span>
              </div>
              <div>
                <span style={{ fontWeight: 700 }}>Due Date - </span>
                <span>{getDueDate()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Nil Return Bar matching Image 3 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '8px 16px',
          marginBottom: '16px',
          borderRadius: '2px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <input 
            type="checkbox" 
            id="nilReturnCheck" 
            disabled 
            style={{ width: '15px', height: '15px', cursor: 'not-allowed' }} 
          />
          <label htmlFor="nilReturnCheck" style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500, cursor: 'not-allowed' }}>
            File Nil GSTR-1
          </label>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 1: ADD RECORD DETAILS (matching Image 3) */}
        {/* ========================================================================= */}
        <div style={{ marginBottom: '18px' }}>
          <div 
            onClick={() => setAddRecordOpen(!addRecordOpen)}
            style={{
              backgroundColor: '#204982',
              color: '#FFFFFF',
              padding: '10px 16px',
              borderRadius: '2px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.4px' }}>
              ADD RECORD DETAILS
            </span>
            {addRecordOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>

          {addRecordOpen && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '14px',
              paddingTop: '14px'
            }}>
              {addRecordTiles.map((tile) => (
                <div 
                  key={tile.id}
                  onClick={() => setSelectedTile(tile)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '3px',
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.1s ease, box-shadow 0.1s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 3px 8px rgba(0,0,0,0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)';
                  }}
                >
                  {/* Blue Top Title */}
                  <div style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    padding: '11px 12px',
                    fontSize: '12px',
                    fontWeight: 700,
                    textAlign: 'center',
                    minHeight: '44px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1.3
                  }}>
                    {tile.title}
                  </div>

                  {/* Tile Count Body */}
                  <div style={{
                    padding: '18px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#FFFFFF',
                    flex: 1
                  }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#16A34A',
                      fontWeight: 700,
                      fontSize: '14px'
                    }}>
                      <CheckCircle2 size={16} color="#16A34A" />
                      <span>{tile.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* SECTION 2: AMEND RECORD DETAILS (matching Image 3) */}
        {/* ========================================================================= */}
        <div style={{ marginBottom: '18px' }}>
          <div 
            onClick={() => setAmendRecordOpen(!amendRecordOpen)}
            style={{
              backgroundColor: '#204982',
              color: '#FFFFFF',
              padding: '10px 16px',
              borderRadius: '2px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.4px' }}>
              AMEND RECORD DETAILS
            </span>
            {amendRecordOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>

          {amendRecordOpen && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '14px',
              paddingTop: '14px'
            }}>
              {amendRecordTiles.map((tile) => (
                <div 
                  key={tile.id}
                  onClick={() => setSelectedTile(tile)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '3px',
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 3px 8px rgba(0,0,0,0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)';
                  }}
                >
                  <div style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    padding: '11px 12px',
                    fontSize: '12px',
                    fontWeight: 700,
                    textAlign: 'center',
                    minHeight: '44px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1.3
                  }}>
                    {tile.title}
                  </div>

                  <div style={{
                    padding: '18px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#FFFFFF',
                    flex: 1
                  }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#16A34A',
                      fontWeight: 700,
                      fontSize: '14px'
                    }}>
                      <CheckCircle2 size={16} color="#16A34A" />
                      <span>{tile.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Light Blue E-Invoice Notice matching Image 3 */}
        <div style={{
          backgroundColor: '#E0F2FE',
          border: '1px solid #BAE6FD',
          padding: '11px 16px',
          fontSize: '12px',
          color: '#0369A1',
          lineHeight: 1.45,
          marginBottom: '16px',
          borderRadius: '2px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px'
        }}>
          <Info size={16} color="#0284C7" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            The taxpayers for whom e-invoicing is not applicable may ignore the sections/options related to e-invoice download. The downloaded file would be blank in case taxpayer is not e-invoicing or when e-invoices reported to IRP are yet to be processed by GST system
          </span>
        </div>

        {/* ========================================================================= */}
        {/* SECTION 3: E-INVOICE DOWNLOAD HISTORY (matching Image 3) */}
        {/* ========================================================================= */}
        <div style={{ marginBottom: '22px' }}>
          <div 
            onClick={() => setEInvoiceOpen(!eInvoiceOpen)}
            style={{
              backgroundColor: '#204982',
              color: '#FFFFFF',
              padding: '10px 16px',
              borderRadius: '2px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.4px' }}>
              E-INVOICE DOWNLOAD HISTORY
            </span>
            {eInvoiceOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>

          {eInvoiceOpen && (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderTop: 'none',
              padding: '16px',
              borderRadius: '0 0 2px 2px'
            }}>
              <div style={{
                backgroundColor: '#CEE9F7',
                border: '1px solid #B8E0F7',
                padding: '10px 14px',
                fontSize: '12.5px',
                color: '#075985',
                borderRadius: '2px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Info size={15} color="#0284C7" />
                <span>No files available for download</span>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* BOTTOM ACTION BUTTONS ROW (matching Image 3) */}
        {/* ========================================================================= */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          paddingTop: '6px'
        }}>
          <div>
            <button
              type="button"
              onClick={onBack}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 26px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleDownloadExcel}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 18px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.2px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
            >
              DOWNLOAD DETAILS FROM E-INVOICES (EXCEL)
            </button>

            <button
              type="button"
              disabled={!isQ3}
              onClick={() => {
                setRefreshToast('Reset request has been submitted successfully.');
                setTimeout(() => setRefreshToast(''), 3500);
              }}
              style={{
                backgroundColor: isQ3 ? '#204982' : '#94A3B8',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: isQ3 ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={(e) => isQ3 && (e.target.style.backgroundColor = '#163661')}
              onMouseLeave={(e) => isQ3 && (e.target.style.backgroundColor = '#204982')}
            >
              RESET
            </button>

            <button
              type="button"
              onClick={() => {
                if (isQ3) {
                  setRefreshToast('Generate summary request has been accepted. It might take 10-15 minutes to generate summary.');
                  setTimeout(() => setRefreshToast(''), 3500);
                } else {
                  setShowSummaryModal(true);
                }
              }}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.2px',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
            >
              {isQ3 ? 'GENERATE SUMMARY' : 'VIEW SUMMARY'}
            </button>
          </div>
        </div>

      </div>

      {/* TILE DRILLDOWN MODAL */}
      {selectedTile && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '92%',
            maxWidth: '750px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              backgroundColor: '#0E3867',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700 }}>
                {selectedTile.title} ({selectedTile.count} Records)
              </h3>
              <button
                onClick={() => setSelectedTile(null)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ marginBottom: '14px', fontSize: '13px', color: '#475569' }}>
                Tax Period: <strong>{period} {financialYear}</strong> &bull; Status: <strong style={{ color: '#00838F' }}>Filed</strong>
              </div>

              {selectedTile.count > 0 ? (
                <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '2px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#204982', color: '#FFFFFF' }}>
                        <th style={{ padding: '8px 10px', textAlign: 'left' }}>Invoice No</th>
                        <th style={{ padding: '8px 10px', textAlign: 'left' }}>Date</th>
                        <th style={{ padding: '8px 10px', textAlign: 'left' }}>Receiver GSTIN / Name</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right' }}>Taxable (₹)</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right' }}>IGST (₹)</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right' }}>CGST (₹)</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right' }}>SGST (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sampleInvoices.map((inv, idx) => (
                        <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>{inv.invNo}</td>
                          <td style={{ padding: '8px 10px' }}>{inv.date}</td>
                          <td style={{ padding: '8px 10px' }}>
                            <div style={{ fontWeight: 600 }}>{inv.gstin}</div>
                            <div style={{ fontSize: '11px', color: '#64748B' }}>{inv.name}</div>
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{inv.taxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{inv.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{inv.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{inv.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{
                  padding: '30px',
                  textAlign: 'center',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '4px',
                  color: '#64748B',
                  fontSize: '13px'
                }}>
                  No invoices or records declared under this table for {period} {financialYear}.
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedTile(null)}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '7px 22px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUMMARY MODAL */}
      {showSummaryModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '90%',
            maxWidth: '680px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              backgroundColor: '#0E3867',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>
                GSTR-1 Filed Return Summary - {period} {financialYear}
              </h3>
              <button
                onClick={() => setShowSummaryModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px' }}>
              <div style={{
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                overflow: 'hidden',
                marginBottom: '16px'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#204982', color: '#FFFFFF' }}>
                      <th style={{ padding: '8px 12px', textAlign: 'left' }}>Description</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Count</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Taxable Value (₹)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Total Tax (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 600 }}>4A, 4B, 6B, 6C - B2B Invoices</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{periodCounts.b2b}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{totalTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 600 }}>12 - HSN-wise Summary</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{periodCounts.hsn}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{totalTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 600 }}>13 - Documents Issued</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{periodCounts.doc}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>-</td>
                    </tr>
                    <tr style={{ backgroundColor: '#F1F5F9', fontWeight: 700 }}>
                      <td style={{ padding: '10px 12px' }}>Total Outward Supplies</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right' }}>{periodCounts.b2b}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right' }}>{totalTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#15803D' }}>{totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowSummaryModal(false)}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 22px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADVISORY MODAL */}
      {showAdvisoryModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '90%',
            maxWidth: '560px',
            padding: '24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', color: '#0E3867', fontWeight: 700 }}>
              E-Invoice Advisory Notice
            </h3>
            <p style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5, margin: '0 0 16px 0' }}>
              Taxpayers whose aggregate turnover exceeds the notified threshold in any preceding FY are mandatorily required to report B2B supplies to the Invoice Registration Portal (IRP). Such invoices are auto-populated into GSTR-1.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowAdvisoryModal(false)}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HELP MODAL */}
      {showHelpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '90%',
            maxWidth: '560px',
            padding: '24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', color: '#0E3867', fontWeight: 700 }}>
              GSTR-1 Guidelines & Help
            </h3>
            <ul style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.6, paddingLeft: '20px', margin: '0 0 16px 0' }}>
              <li>Form GSTR-1 is a monthly/quarterly statement of outward supplies of goods or services.</li>
              <li>Details once filed are auto-reflected in recipients' Form GSTR-2B.</li>
              <li>You can view individual table records by clicking on any section card above.</li>
            </ul>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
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
