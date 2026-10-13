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
  const [amendRecordOpen, setAmendRecordOpen] = useState(false);
  const [eInvoiceOpen, setEInvoiceOpen] = useState(false);

  const handleToggleAddRecord = () => {
    if (!addRecordOpen) {
      setAddRecordOpen(true);
      setAmendRecordOpen(false);
      setEInvoiceOpen(false);
    } else {
      setAddRecordOpen(false);
    }
  };

  const handleToggleAmendRecord = () => {
    if (!amendRecordOpen) {
      setAmendRecordOpen(true);
      setAddRecordOpen(false);
      setEInvoiceOpen(false);
    } else {
      setAmendRecordOpen(false);
    }
  };

  const handleToggleEInvoice = () => {
    if (!eInvoiceOpen) {
      setEInvoiceOpen(true);
      setAddRecordOpen(false);
      setAmendRecordOpen(false);
    } else {
      setEInvoiceOpen(false);
    }
  };
  const [selectedTile, setSelectedTile] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [showExportGuidanceModal, setShowExportGuidanceModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showAdvisoryModal, setShowAdvisoryModal] = useState(false);
  const [refreshToast, setRefreshToast] = useState('');
  const [showCdnrBanner, setShowCdnrBanner] = useState(true);
  const [showCdnurBanner, setShowCdnurBanner] = useState(true);

  const [hsnTab, setHsnTab] = useState('b2b');
  const [hsnInput, setHsnInput] = useState('');
  const [hsnDesc, setHsnDesc] = useState('');
  const [hsnProductName, setHsnProductName] = useState('');
  const [hsnUqc, setHsnUqc] = useState('Select');
  const [hsnQty, setHsnQty] = useState('');
  const [hsnTaxable, setHsnTaxable] = useState('');
  const [hsnRate, setHsnRate] = useState('Select');
  const [hsnIgst, setHsnIgst] = useState('');
  const [hsnCgst, setHsnCgst] = useState('');
  const [hsnSgst, setHsnSgst] = useState('');
  const [hsnCess, setHsnCess] = useState('');
  const [hsnSearch, setHsnSearch] = useState('');
  const [ecoTab, setEcoTab] = useState('tcs');
  const [sec9_5Tab, setSec9_5Tab] = useState('r2r');
  const [amendFy, setAmendFy] = useState(financialYear || '2026-27');
  const [amendInvNo, setAmendInvNo] = useState('');
  const [amendExpFy, setAmendExpFy] = useState(financialYear || '2026-27');
  const [amendExpInvNo, setAmendExpInvNo] = useState('');
  const [amendCdnrFy, setAmendCdnrFy] = useState(financialYear || '2026-27');
  const [amendCdnrNoteNo, setAmendCdnrNoteNo] = useState('');
  const [amendCdnurFy, setAmendCdnurFy] = useState(financialYear || '2026-27');
  const [amendCdnurNoteNo, setAmendCdnurNoteNo] = useState('');
  const [amendB2clFy, setAmendB2clFy] = useState(financialYear || '2026-27');
  const [amendB2clInvNo, setAmendB2clInvNo] = useState('');
  const [amendB2csYear, setAmendB2csYear] = useState(financialYear || '2026-27');
  const [amendB2csMonth, setAmendB2csMonth] = useState(period || 'May');
  const [amendB2csPos, setAmendB2csPos] = useState('Select');
  const [amendB2csDiffRate, setAmendB2csDiffRate] = useState(false);
  const [amendAtaFy, setAmendAtaFy] = useState(financialYear || '2026-27');
  const [amendAtaPeriod, setAmendAtaPeriod] = useState(period || 'May');
  const [amendAtaPos, setAmendAtaPos] = useState('Select');
  const [amendAtaDiffRate, setAmendAtaDiffRate] = useState(false);
  const [amendAtadjFy, setAmendAtadjFy] = useState(financialYear || '2026-27');
  const [amendAtadjPeriod, setAmendAtadjPeriod] = useState(period || 'May');
  const [amendAtadjPos, setAmendAtadjPos] = useState('Select');
  const [amendAtadjDiffRate, setAmendAtadjDiffRate] = useState(false);
  const [ecoaTab, setEcoaTab] = useState('tcs');
  const [amendEcoaFy, setAmendEcoaFy] = useState(financialYear || '2026-27');
  const [amendEcoaPeriod, setAmendEcoaPeriod] = useState(period || 'May');
  const [amendEcoaGstin, setAmendEcoaGstin] = useState('');
  const [sec9_5aTab, setSec9_5aTab] = useState('r2r');
  const [amendSec9_5Fy, setAmendSec9_5Fy] = useState(financialYear || '2026-27');
  const [amendSec9_5DocNo, setAmendSec9_5DocNo] = useState('');

  const hsnProcessedRecords = [
    { srNo: 1, hsnCode: '998519', desc: '', descHsn: 'Other employment and..', uqc: 'NA', qty: 0, taxable: 267457.63, rate: 18, igst: 1342.37, cgst: 23400.00, sgst: 23400.00 },
    { srNo: 2, hsnCode: '998222', desc: 'Accounting And Bookk..', descHsn: 'Accounting and bookk..', uqc: 'NA', qty: 0, taxable: 4000.00, rate: 18, igst: 0.00, cgst: 360.00, sgst: 360.00 },
    { srNo: 3, hsnCode: '997331', desc: 'Licensing services', descHsn: 'Licensing services f..', uqc: 'NA', qty: 0, taxable: 141480.50, rate: 18, igst: 0.00, cgst: 12733.25, sgst: 12733.25 },
    { srNo: 4, hsnCode: '996111', desc: '', descHsn: 'Services provided fo..', uqc: 'NA', qty: 0, taxable: 36225.00, rate: 18, igst: 6520.50, cgst: 0.00, sgst: 0.00 }
  ];

  const [docSection1Rows, setDocSection1Rows] = useState([
    { id: 1, from: 'GNCS-43/26-27', to: 'GNCS-67/26-27', total: '25', cancelled: '0', net: '25' }
  ]);

  const docCategories = [
    { id: 1, title: '1. Invoices for outward supply' },
    { id: 2, title: '2. Invoices for inward supply from unregistered person' },
    { id: 3, title: '3. Revised Invoice' },
    { id: 4, title: '4. Debit Note' },
    { id: 5, title: '5. Credit Note' },
    { id: 6, title: '6. Receipt voucher' },
    { id: 7, title: '7. Payment Voucher' },
    { id: 8, title: '8. Refund voucher' },
    { id: 9, title: '9. Delivery Challan for job work' },
    { id: 10, title: '10. Delivery Challan for supply on approval' },
    { id: 11, title: '11. Delivery Challan in case of liquid gas' },
    { id: 12, title: '12. Delivery Challan in cases other than by way of supply (excluding at S no. 9 to 11)' }
  ];

  const [nilValues, setNilValues] = useState({
    intraRegNil: '0.00',
    intraRegEx: '0.00',
    intraRegNon: '0.00',
    intraUnregNil: '0.00',
    intraUnregEx: '0.00',
    intraUnregNon: '0.00',
    interRegNil: '0.00',
    interRegEx: '0.00',
    interRegNon: '0.00',
    interUnregNil: '0.00',
    interUnregEx: '0.00',
    interUnregNon: '0.00',
  });

  const nilRows = [
    {
      label: 'Intra-state supplies to registered person',
      keyNil: 'intraRegNil',
      keyEx: 'intraRegEx',
      keyNon: 'intraRegNon'
    },
    {
      label: 'Intra-state supplies to unregistered person',
      keyNil: 'intraUnregNil',
      keyEx: 'intraUnregEx',
      keyNon: 'intraUnregNon'
    },
    {
      label: 'Inter-state supplies to registered person',
      keyNil: 'interRegNil',
      keyEx: 'interRegEx',
      keyNon: 'interRegNon'
    },
    {
      label: 'Inter-state supplies to unregistered person',
      keyNil: 'interUnregNil',
      keyEx: 'interUnregEx',
      keyNon: 'interUnregNon'
    }
  ];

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
  // Filed returns (September, June) return filed counts.
  // Unfiled returns (October, November, December, April, May, July, August, Jan, Feb, Mar) return 0.
  const getPeriodCounts = () => {
    if (period === 'September' || period === '092026') {
      return { b2b: 11, hsn: 2, doc: 1 };
    }
    if (period === 'June' || period === '062026') {
      return { b2b: 25, hsn: 4, doc: 1 };
    }
    return { b2b: 0, hsn: 0, doc: 0 };
  };

  const periodCounts = getPeriodCounts();
  const isFiledPeriod = periodCounts.b2b > 0;
  const isUnfiledPeriod = !isFiledPeriod;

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

  const displayPeriodName = (p) => {
    const monthNames = {
      '012027': 'January', '022027': 'February', '032027': 'March',
      '042026': 'April', '052026': 'May', '062026': 'June',
      '072026': 'July', '082026': 'August', '092026': 'September',
      '102026': 'October', '112026': 'November', '122026': 'December'
    };
    return monthNames[p] || p;
  };

  const b2bRecipients = [
    { gstin: '29AAACP7879D1Z0', name: 'TALLY SOLUTIONS PVT LTD', type: 'Regular taxpayer', processed: 4 },
    { gstin: '33AKLPP9231B2Z9', name: 'Padma Jewellery', type: 'Regular taxpayer', processed: 1 },
    { gstin: '37AABCB7814M1ZE', name: 'M/S J.R.JEWELLERS PRIVATE LTD', type: 'Regular taxpayer', processed: 1 },
    { gstin: '37AALCD6114G1ZO', name: 'DEVIDHAM SILVERS INDIA PRIVATE LIMITED', type: 'Regular taxpayer', processed: 2 },
    { gstin: '37AAUFD4583F1ZY', name: 'DEVI PAVITRA GOLD & DIAMONDS', type: 'Regular taxpayer', processed: 2 },
    { gstin: '37AAVFC0049C1ZJ', name: "CHERRY'S THE SWEET WAY", type: 'Regular taxpayer', processed: 1 },
    { gstin: '37AAWCS5820M1ZI', name: 'SAHNI AUTOMOTIVES PRIVATE LIMITED', type: 'Regular taxpayer', processed: 1 },
    { gstin: '37AAXFN9662J1Z6', name: 'NAMRATHA JEWELLERS', type: 'Regular taxpayer', processed: 1 },
    { gstin: '37ABIPD4476G1ZL', name: 'M/S JAIN SILVER PLAZA', type: 'Regular taxpayer', processed: 1 },
    { gstin: '37ACEPM0630N2ZI', name: 'ARIHANT GOLD', type: 'Regular taxpayer', processed: 1 }
  ];

  if (currentView === 'b2b') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 3 */}
          <div style={{
            display: 'flex',
            justify: 'space-between',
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>B2B</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Taxpayer Info Bar matching Image 3 */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            padding: '12px 18px',
            marginBottom: '12px',
            borderRadius: '2px'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1.2fr 1.5fr 1.5fr',
              gap: '8px 20px',
              fontSize: '12px',
              color: '#1E293B'
            }}>
              <div>
                <span style={{ fontWeight: 600 }}>GSTIN - </span>
                <span>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Legal Name - </span>
                <span>{legalName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Trade Name - </span>
                <span>{tradeName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>FY - </span>
                <span>{financialYear}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Tax Period - </span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{displayPeriodName(period)}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Status - </span>
                <span style={{ fontWeight: 700, color: isFiledPeriod ? '#00838F' : '#1E293B' }}>{isFiledPeriod ? 'Filed' : 'Not Filed'}</span>
              </div>
            </div>
          </div>

          {/* Teal Header Bar matching Image 3 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px 2px 0 0',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '10px 18px',
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
                4A, 4B, 6B, 6C - B2B, SEZ, DE Invoices
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#1E3A8A',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '4px 10px',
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
                  style={{
                    backgroundColor: '#1E3A8A',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '4px 8px',
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  <RotateCw size={14} />
                </button>
              </div>
            </div>

            {/* Sub-tab: Recipient wise count matching Image 3 */}
            <div style={{
              padding: '8px 18px 0 18px',
              borderTop: '1px solid rgba(255,255,255,0.15)'
            }}>
              <div style={{
                display: 'inline-block',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#FFFFFF',
                paddingBottom: '8px',
                borderBottom: '2px solid #FFFFFF'
              }}>
                Recipient wise count
              </div>
            </div>
          </div>

          {/* Action Buttons Row matching Image 3 */}
          <div style={{
            backgroundColor: '#F1F5F9',
            border: '1px solid #E2E8F0',
            borderTop: 'none',
            padding: '12px 16px',
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '6px 18px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD RECORD
            </button>

            <button
              type="button"
              onClick={() => alert('Import EWB Data feature loaded.')}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                padding: '6px 18px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              IMPORT EWB DATA
            </button>
          </div>

          {/* Record Details Section Title */}
          <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', margin: '0 0 12px 0' }}>
            Record Details
          </h3>

          {/* Table matching Image 3 */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            overflow: 'hidden',
            marginBottom: '16px'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ backgroundColor: '#FFFFFF', color: '#1E293B', borderBottom: '2px solid #CBD5E1' }}>
                  <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Recipient Details</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Trade/Legal Name</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Taxpayer Type</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Processed Records</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Pending/Errored Invoices</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700 }}>Add Invoice</th>
                </tr>
              </thead>
              <tbody>
                {b2bRecipients.map((rec, idx) => (
                  <tr key={rec.gstin} style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0', fontWeight: 500 }}>{rec.gstin}</td>
                    <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>{rec.name}</td>
                    <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>{rec.type}</td>
                    <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                      <span 
                        onClick={() => setSelectedTile({ title: `B2B Invoices - ${rec.name}`, count: rec.processed })}
                        style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 600, textDecoration: 'none' }}
                        onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                        onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                      >
                        {rec.processed}
                      </span>
                    </td>
                    <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>0</td>
                    <td style={{ padding: '9px 14px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setShowAddModal(true)}
                        style={{
                          backgroundColor: '#16A34A',
                          color: '#FFFFFF',
                          border: 'none',
                          width: '20px',
                          height: '20px',
                          borderRadius: '3px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0
                        }}
                        title="Add Invoice"
                      >
                        +
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination & Back Button Row matching Image 3 */}
          <div style={{
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            marginTop: '16px'
          }}>
            {/* Pagination Controls matching Image 3 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px' }}>
              <button style={{ border: '1px solid #CBD5E1', background: '#FFF', padding: '3px 8px', color: '#64748B', borderRadius: '2px', cursor: 'pointer' }}>&laquo;</button>
              <button style={{ border: '1px solid #2563EB', background: '#2563EB', padding: '3px 9px', color: '#FFF', borderRadius: '2px', fontWeight: 700, cursor: 'pointer' }}>1</button>
              <button style={{ border: '1px solid #CBD5E1', background: '#FFF', padding: '3px 9px', color: '#2563EB', borderRadius: '2px', cursor: 'pointer' }}>2</button>
              <button style={{ border: '1px solid #CBD5E1', background: '#FFF', padding: '3px 8px', color: '#2563EB', borderRadius: '2px', cursor: 'pointer' }}>&raquo;</button>
            </div>

            {/* BACK Button matching Image 3 */}
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'b2cl') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justify: 'space-between',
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>B2CL</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 18px',
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            marginBottom: '18px'
          }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
              5 - B2C (Large) Invoices
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1E3A8A',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                style={{
                  backgroundColor: '#1E3A8A',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Light Blue Empty Records Notice Box matching Image 2 */}
          <div style={{
            backgroundColor: '#CEE9F7',
            border: '1px solid #B8E0F7',
            padding: '16px 20px',
            fontSize: '13px',
            color: '#075985',
            borderRadius: '2px',
            marginBottom: '24px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justify: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#CBD5E1',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD RECORD
            </button>

            <button
              type="button"
              onClick={() => alert('Import EWB Data feature loaded.')}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              IMPORT EWB DATA
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'exp') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 3 */}
          <div style={{
            display: 'flex',
            justify: 'space-between',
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>EXP</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 3 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 18px',
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            marginBottom: '18px'
          }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
              6A - Exports Invoices
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1E3A8A',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                style={{
                  backgroundColor: '#1E3A8A',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Light Blue Empty Records Notice Box matching Image 3 */}
          <div style={{
            backgroundColor: '#CEE9F7',
            border: '1px solid #B8E0F7',
            padding: '16px 20px',
            fontSize: '13px',
            color: '#075985',
            borderRadius: '2px',
            marginBottom: '24px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Action Buttons Row matching Image 3 */}
          <div style={{
            display: 'flex',
            justify: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#CBD5E1',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD RECORD
            </button>

            <button
              type="button"
              onClick={() => alert('Import EWB Data feature loaded.')}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              IMPORT EWB DATA
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'b2cs') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justify: 'space-between',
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>B2CS</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 18px',
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            marginBottom: '18px'
          }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
              7 - B2C (Others)
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1E3A8A',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                style={{
                  backgroundColor: '#1E3A8A',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 8px',
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Light Blue Empty Records Notice Box matching Image 2 */}
          <div style={{
            backgroundColor: '#CEE9F7',
            border: '1px solid #B8E0F7',
            padding: '16px 20px',
            fontSize: '13px',
            color: '#075985',
            borderRadius: '2px',
            marginBottom: '24px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justify: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#CBD5E1',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD RECORD
            </button>

            <button
              type="button"
              onClick={() => alert('Import EWB Data feature loaded.')}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              IMPORT EWB DATA
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'nil') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>NIL-RATED</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 700,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              8A, 8B, 8C, 8D - Nil Rated, Exempted and Non-GST Supplies
            </h2>

            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh"
              style={{
                backgroundColor: '#1B4687',
                color: '#FFFFFF',
                border: 'none',
                width: '28px',
                height: '28px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <RotateCw size={14} />
            </button>
          </div>

          {/* Item details Heading */}
          <h3 style={{
            fontSize: '14px',
            fontWeight: 700,
            color: '#204982',
            marginBottom: '14px'
          }}>
            Item details
          </h3>

          {/* Item Details Form Table matching Image 2 */}
          <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              backgroundColor: '#FFFFFF',
              border: '1px solid #D1D5DB',
              fontSize: '12.5px'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #D1D5DB' }}>
                  <th style={{
                    padding: '12px 14px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    borderRight: '1px solid #D1D5DB',
                    width: '32%'
                  }}>
                    Description
                  </th>
                  <th style={{
                    padding: '12px 14px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    borderRight: '1px solid #D1D5DB',
                    width: '22.6%'
                  }}>
                    Nil Rated Supplies<br /><span style={{ fontWeight: 600, fontSize: '11.5px' }}>(₹)</span>
                  </th>
                  <th style={{
                    padding: '12px 14px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    borderRight: '1px solid #D1D5DB',
                    width: '22.6%'
                  }}>
                    Exempted(Other than Nil rated/non-GST supply)<br /><span style={{ fontWeight: 600, fontSize: '11.5px' }}>(₹)</span>
                  </th>
                  <th style={{
                    padding: '12px 14px',
                    textAlign: 'center',
                    fontWeight: 700,
                    color: '#1E293B',
                    width: '22.8%'
                  }}>
                    Non-GST Supplies<br /><span style={{ fontWeight: 600, fontSize: '11.5px' }}>(₹)</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {nilRows.map((row, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{
                      padding: '12px 14px',
                      color: '#334155',
                      fontWeight: 500,
                      borderRight: '1px solid #D1D5DB'
                    }}>
                      {row.label}
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid #D1D5DB' }}>
                      <input
                        type="text"
                        value={nilValues[row.keyNil]}
                        onChange={(e) => setNilValues({ ...nilValues, [row.keyNil]: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          textAlign: 'right',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          fontSize: '12.5px',
                          color: '#1E293B',
                          boxSizing: 'border-box'
                        }}
                      />
                    </td>
                    <td style={{ padding: '8px 12px', borderRight: '1px solid #D1D5DB' }}>
                      <input
                        type="text"
                        value={nilValues[row.keyEx]}
                        onChange={(e) => setNilValues({ ...nilValues, [row.keyEx]: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          textAlign: 'right',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          fontSize: '12.5px',
                          color: '#1E293B',
                          boxSizing: 'border-box'
                        }}
                      />
                    </td>
                    <td style={{ padding: '8px 12px' }}>
                      <input
                        type="text"
                        value={nilValues[row.keyNon]}
                        onChange={(e) => setNilValues({ ...nilValues, [row.keyNon]: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          textAlign: 'right',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          fontSize: '12.5px',
                          color: '#1E293B',
                          boxSizing: 'border-box'
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => {
                setRefreshToast('Nil Rated details saved successfully.');
                setTimeout(() => setRefreshToast(''), 3000);
              }}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              SAVE
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'cdnr') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>CDNR</span>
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

          {/* Teal Header Bar with Sub-Tab matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden'
          }}>
            {/* Top row of teal header */}
            <div style={{
              padding: '12px 18px 8px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '15.5px',
                fontWeight: 700,
                margin: 0,
                color: '#FFFFFF',
                letterSpacing: '0.2px'
              }}>
                9B - Credit / Debit Notes (Registered)
              </h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '4px 10px',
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
                  title="Refresh"
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <RotateCw size={14} />
                </button>
              </div>
            </div>

            {/* Sub-Tab Bar matching Image 2 */}
            <div style={{
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center'
            }}>
              <div style={{
                padding: '8px 12px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#FFFFFF',
                borderBottom: '3px solid #1B4687',
                cursor: 'pointer'
              }}>
                Recipient wise count
              </div>
            </div>
          </div>

          {/* Light Blue Empty Records Banner matching Image 2 */}
          {showCdnrBanner && (
            <div style={{
              backgroundColor: '#DDF2FC',
              border: '1px solid #B8E0F7',
              padding: '14px 18px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>There are no records to be displayed.</span>
              <button
                type="button"
                onClick={() => setShowCdnrBanner(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'cdnur') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>CDNUR</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 700,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              9B - Credit / Debit Notes (Unregistered)
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Light Blue Empty Records Notice Box matching Image 2 */}
          {showCdnurBanner && (
            <div style={{
              backgroundColor: '#DDF2FC',
              border: '1px solid #B8E0F7',
              padding: '14px 18px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Info size={16} color="#075985" />
                <span>There are no records to be displayed.</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCdnurBanner(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'at') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Tax Liability (Advances Received)</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 700,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              11A(1), 11A(2) - Tax Liability (Advances Received)
            </h2>

            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh"
              style={{
                backgroundColor: '#1B4687',
                color: '#FFFFFF',
                border: 'none',
                width: '28px',
                height: '28px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <RotateCw size={14} />
            </button>
          </div>

          {/* Light Blue Empty Records Notice Box matching Image 2 */}
          <div style={{
            backgroundColor: '#CEE9F7',
            border: '1px solid #B8E0F7',
            padding: '16px 20px',
            fontSize: '13px',
            color: '#075985',
            borderRadius: '2px',
            marginBottom: '24px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD STATE WISE DETAILS
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'atadj') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Adjustment of Advances</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 700,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              11B(1), 11B(2) - Adjustment of Advances
            </h2>

            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh"
              style={{
                backgroundColor: '#1B4687',
                color: '#FFFFFF',
                border: 'none',
                width: '28px',
                height: '28px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <RotateCw size={14} />
            </button>
          </div>

          {/* Light Blue Empty Records Notice Box matching Image 2 */}
          <div style={{
            backgroundColor: '#CEE9F7',
            border: '1px solid #B8E0F7',
            padding: '16px 20px',
            fontSize: '13px',
            color: '#075985',
            borderRadius: '2px',
            marginBottom: '24px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD STATE WISE DETAILS
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'hsn') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>HSN</span>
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

          {/* Teal Header Bar with Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '16px',
            overflow: 'hidden'
          }}>
            {/* Top row of teal header */}
            <div style={{
              padding: '12px 18px 8px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '15.5px',
                fontWeight: 700,
                margin: 0,
                color: '#FFFFFF',
                letterSpacing: '0.2px'
              }}>
                12 - HSN - wise summary of outward supplies
              </h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '4px 10px',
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
                  title="Refresh"
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <RotateCw size={14} />
                </button>
              </div>
            </div>

            {/* Sub-Tabs: B2B Supplies / B2C Supplies matching Image 2 */}
            <div style={{
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div 
                onClick={() => setHsnTab('b2b')}
                style={{
                  padding: '8px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  borderBottom: hsnTab === 'b2b' ? '3px solid #1B4687' : 'none',
                  cursor: 'pointer'
                }}
              >
                B2B Supplies
              </div>
              <div 
                onClick={() => setHsnTab('b2c')}
                style={{
                  padding: '8px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  opacity: hsnTab === 'b2c' ? 1 : 0.85,
                  borderBottom: hsnTab === 'b2c' ? '3px solid #1B4687' : 'none',
                  cursor: 'pointer'
                }}
              >
                B2C Supplies
              </div>
            </div>
          </div>

          {/* Mandatory Fields indicator right aligned */}
          <div style={{
            textAlign: 'right',
            fontSize: '12px',
            color: '#DC2626',
            marginBottom: '10px'
          }}>
            <span style={{ color: '#DC2626', marginRight: '4px' }}>&#9679;</span>
            <span style={{ color: '#475569' }}>Indicates Mandatory Fields</span>
          </div>

          {/* Instructions Note Box matching Image 2 */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '12.5px',
            color: '#334155',
            marginBottom: '20px',
            lineHeight: '1.6'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>Note:</div>
            <div>1. Please select HSN from the search results in dropdown only. Manual entry of HSN will not be available.</div>
            <div>2. Description cannot be entered manually under &quot;Description as per HSN Code&quot; field but can be entered manually under &quot;Description&quot; field.</div>
            <div>3. Kindly click on save button after any modification( add, edit) to save the changes</div>
          </div>

          {/* Add/Edit Details Header Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <h3 style={{
              fontSize: '15px',
              fontWeight: 700,
              color: '#204982',
              margin: 0
            }}>
              Add/Edit Details
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 16px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                DOWNLOAD HSN CODES LIST
              </button>
              <button
                type="button"
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 16px',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                DOWNLOAD HSN SUMMARY FROM E-INVOICES
              </button>
            </div>
          </div>

          {/* Add/Edit Form Fields Grid matching Image 2 */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            padding: '20px',
            borderRadius: '2px',
            marginBottom: '20px'
          }}>
            {/* Row 1 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '16px',
              marginBottom: '14px'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  HSN<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter Product Name as in Master/HSN Code"
                  value={hsnInput}
                  onChange={(e) => setHsnInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Description
                </label>
                <input
                  type="text"
                  value={hsnDesc}
                  onChange={(e) => setHsnDesc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F1F5F9',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Product Name as in My Master
                </label>
                <input
                  type="text"
                  value={hsnProductName}
                  onChange={(e) => setHsnProductName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Row 2 */}
            <div style={{ marginBottom: '14px', maxWidth: '380px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                Description as per HSN Code
              </label>
              <input
                type="text"
                disabled
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#F1F5F9',
                  borderRadius: '2px',
                  fontSize: '12px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Row 3 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '16px',
              marginBottom: '14px'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  UQC<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <select
                  value={hsnUqc}
                  onChange={(e) => setHsnUqc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12px',
                    backgroundColor: '#FFFFFF',
                    boxSizing: 'border-box'
                  }}
                >
                  <option value="Select">Select</option>
                  <option value="NA">NA - NOT APPLICABLE</option>
                  <option value="NOS">NOS - NUMBERS</option>
                  <option value="KGS">KGS - KILOGRAMS</option>
                  <option value="PCS">PCS - PIECES</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Total Quantity<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={hsnQty}
                  onChange={(e) => setHsnQty(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F1F5F9',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Total taxable value (₹)<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={hsnTaxable}
                  onChange={(e) => setHsnTaxable(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Row 4 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '16px',
              marginBottom: '14px'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Rate (%)<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <select
                  value={hsnRate}
                  onChange={(e) => setHsnRate(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12px',
                    backgroundColor: '#FFFFFF',
                    boxSizing: 'border-box'
                  }}
                >
                  <option value="Select">Select</option>
                  <option value="18">18%</option>
                  <option value="12">12%</option>
                  <option value="5">5%</option>
                  <option value="28">28%</option>
                  <option value="0">0%</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Integrated tax (₹)<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={hsnIgst}
                  onChange={(e) => setHsnIgst(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F1F5F9',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Central tax (₹)<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={hsnCgst}
                  onChange={(e) => setHsnCgst(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F1F5F9',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Row 5 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '16px'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  State/UT tax (₹)<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={hsnSgst}
                  onChange={(e) => setHsnSgst(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F1F5F9',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Cess (₹)
                </label>
                <input
                  type="text"
                  value={hsnCess}
                  onChange={(e) => setHsnCess(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F1F5F9',
                    borderRadius: '2px',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div />
            </div>

            {/* Form Buttons Row matching Image 2 */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '10px',
              marginTop: '20px'
            }}>
              <button
                type="button"
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#94A3B8',
                  border: '1px solid #CBD5E1',
                  padding: '6px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                RESET
              </button>

              <button
                type="button"
                onClick={() => {
                  setRefreshToast('HSN details added successfully.');
                  setTimeout(() => setRefreshToast(''), 3000);
                }}
                style={{
                  backgroundColor: '#9FB0C3',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '6px 24px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                ADD
              </button>

              <button
                type="button"
                style={{
                  backgroundColor: '#9FB0C3',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '6px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                IMPORT HSN DATA FROM E-INVOICES
              </button>
            </div>
          </div>

          {/* Processed Records Section matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <h3 style={{
              fontSize: '15px',
              fontWeight: 700,
              color: '#204982',
              margin: 0
            }}>
              Processed Records
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '12.5px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontWeight: 700, color: '#1E293B' }}>Search :</span>
                <input
                  type="text"
                  placeholder="Search"
                  value={hsnSearch}
                  onChange={(e) => setHsnSearch(e.target.value)}
                  style={{
                    padding: '5px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12px',
                    width: '160px'
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontWeight: 700, color: '#1E293B' }}>Records Per Page :</span>
                <select
                  style={{
                    padding: '5px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12px'
                  }}
                >
                  <option>10</option>
                  <option>25</option>
                  <option>50</option>
                </select>
              </div>
            </div>
          </div>

          {/* Processed Records Table matching Image 2 */}
          <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              fontSize: '12px'
            }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', width: '36px' }}>
                    <input type="checkbox" />
                  </th>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700 }}>
                    Sr No.
                  </th>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'left', fontWeight: 700 }}>
                    HSN &#8645;
                  </th>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'left', fontWeight: 700 }}>
                    Description
                  </th>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'left', fontWeight: 700 }}>
                    Description as per HSN Code
                  </th>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700 }}>
                    UQC
                  </th>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'right', fontWeight: 700 }}>
                    Total Quantity
                  </th>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'right', fontWeight: 700 }}>
                    Total taxable value (₹)
                  </th>
                  <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700 }}>
                    Rate (%)
                  </th>
                  <th colSpan="3" style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 700, borderBottom: '1px solid #CBD5E1' }}>
                    Amount of tax
                  </th>
                </tr>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                  <th colSpan="9" style={{ borderRight: '1px solid #CBD5E1' }}></th>
                  <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'right', fontWeight: 700 }}>
                    Integrated tax (₹)
                  </th>
                  <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'right', fontWeight: 700 }}>
                    Central tax (₹)
                  </th>
                  <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>
                    State/UT tax (₹)
                  </th>
                </tr>
              </thead>
              <tbody>
                {hsnProcessedRecords
                  .filter(rec => !hsnSearch || rec.hsnCode.includes(hsnSearch) || rec.desc.toLowerCase().includes(hsnSearch.toLowerCase()))
                  .map((rec) => (
                    <tr key={rec.srNo} style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                        <input type="checkbox" />
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#334155' }}>
                        {rec.srNo}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', fontWeight: 600, color: '#1E293B' }}>
                        {rec.hsnCode}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', color: '#334155' }}>
                        {rec.desc}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', color: '#334155' }}>
                        {rec.descHsn}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#334155' }}>
                        {rec.uqc}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'right', color: '#334155' }}>
                        {rec.qty}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'right', color: '#334155' }}>
                        {rec.taxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#334155' }}>
                        {rec.rate}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'right', color: '#334155' }}>
                        {rec.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'right', color: '#334155' }}>
                        {rec.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#334155' }}>
                        {rec.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Bottom Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              DELETE
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'doc') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 & 3 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Documents Issued</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 700,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              13 - Documents issued during the tax period
            </h2>

            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh"
              style={{
                backgroundColor: '#1B4687',
                color: '#FFFFFF',
                border: 'none',
                width: '28px',
                height: '28px',
                borderRadius: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <RotateCw size={14} />
            </button>
          </div>

          {/* Note Banner */}
          <div style={{
            fontSize: '12px',
            color: '#334155',
            marginBottom: '20px',
            fontWeight: 500
          }}>
            Note: Kindly click on save button after any modification( add, edit, delete) to save the changes
          </div>

          {/* 12 Document Category Sections matching Image 2 & 3 */}
          {docCategories.map((cat) => {
            const hasData = cat.id === 1 && periodCounts.doc > 0 && docSection1Rows.length > 0;
            return (
              <div key={cat.id} style={{ marginBottom: '24px' }}>
                <h3 style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: '#204982',
                  marginBottom: '10px'
                }}>
                  {cat.title}
                </h3>

                <div style={{ overflowX: 'auto', marginBottom: '8px' }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    fontSize: '12px'
                  }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                        <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '60px' }}>
                          No.
                        </th>
                        <th colSpan="2" style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, borderBottom: '1px solid #CBD5E1' }}>
                          Sr. No. <span style={{ color: '#DC2626' }}>*</span>
                        </th>
                        <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '18%' }}>
                          Total number <span style={{ color: '#DC2626' }}>*</span>
                        </th>
                        <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '18%' }}>
                          Cancelled <span style={{ color: '#DC2626' }}>*</span>
                        </th>
                        <th style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '18%' }}>
                          Net issued <span style={{ color: '#DC2626' }}>*</span>
                        </th>
                        <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, width: '90px' }}>
                          Action
                        </th>
                      </tr>
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                        <th style={{ borderRight: '1px solid #CBD5E1' }}></th>
                        <th style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '18%' }}>
                          From
                        </th>
                        <th style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '18%' }}>
                          To
                        </th>
                        <th colSpan="4"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {hasData ? docSection1Rows.map((row, rIdx) => (
                          <tr key={row.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                            <td style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center' }}>
                              {rIdx + 1}
                            </td>
                            <td style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.from}
                                onChange={(e) => {
                                  const newRows = [...docSection1Rows];
                                  newRows[rIdx].from = e.target.value;
                                  setDocSection1Rows(newRows);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '5px 8px',
                                  border: '1px solid #CBD5E1',
                                  borderRadius: '2px',
                                  fontSize: '12px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </td>
                            <td style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.to}
                                onChange={(e) => {
                                  const newRows = [...docSection1Rows];
                                  newRows[rIdx].to = e.target.value;
                                  setDocSection1Rows(newRows);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '5px 8px',
                                  border: '1px solid #CBD5E1',
                                  borderRadius: '2px',
                                  fontSize: '12px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </td>
                            <td style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.total}
                                onChange={(e) => {
                                  const newRows = [...docSection1Rows];
                                  newRows[rIdx].total = e.target.value;
                                  const t = parseInt(e.target.value) || 0;
                                  const c = parseInt(newRows[rIdx].cancelled) || 0;
                                  newRows[rIdx].net = String(t - c);
                                  setDocSection1Rows(newRows);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '5px 8px',
                                  border: '1px solid #CBD5E1',
                                  borderRadius: '2px',
                                  fontSize: '12px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </td>
                            <td style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.cancelled}
                                onChange={(e) => {
                                  const newRows = [...docSection1Rows];
                                  newRows[rIdx].cancelled = e.target.value;
                                  const t = parseInt(newRows[rIdx].total) || 0;
                                  const c = parseInt(e.target.value) || 0;
                                  newRows[rIdx].net = String(t - c);
                                  setDocSection1Rows(newRows);
                                }}
                                style={{
                                  width: '100%',
                                  padding: '5px 8px',
                                  border: '1px solid #CBD5E1',
                                  borderRadius: '2px',
                                  fontSize: '12px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </td>
                            <td style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.net}
                                disabled
                                style={{
                                  width: '100%',
                                  padding: '5px 8px',
                                  border: '1px solid #CBD5E1',
                                  backgroundColor: '#E2E8F0',
                                  borderRadius: '2px',
                                  fontSize: '12px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </td>
                            <td style={{ padding: '6px 10px', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  const newRows = docSection1Rows.filter((_, idx) => idx !== rIdx);
                                  setDocSection1Rows(newRows);
                                }}
                                title="Delete row"
                                style={{
                                  backgroundColor: '#FCA5A5',
                                  color: '#7F1D1D',
                                  border: '1px solid #F87171',
                                  width: '26px',
                                  height: '26px',
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  fontWeight: 700
                                }}
                              >
                                &#128465;
                              </button>
                            </td>
                          </tr>
                        )) : (
                        <tr>
                          <td colSpan="7" style={{ padding: '0' }}>
                            <div style={{
                              backgroundColor: '#CEE9F7',
                              borderTop: '1px solid #CBD5E1',
                              padding: '12px 16px',
                              fontSize: '12.5px',
                              color: '#075985'
                            }}>
                              There are no documents to be displayed.
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (cat.id === 1) {
                        setDocSection1Rows([
                          ...docSection1Rows,
                          { id: Date.now(), from: '', to: '', total: '0', cancelled: '0', net: '0' }
                        ]);
                      } else {
                        alert(`Add document for ${cat.title} row created.`);
                      }
                    }}
                    style={{
                      backgroundColor: '#9FB0C3',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '6px 18px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.3px'
                    }}
                  >
                    ADD DOCUMENT
                  </button>
                </div>
              </div>
            );
          })}

          {/* Bottom Action Buttons Row matching Image 3 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            marginTop: '20px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => {
                setRefreshToast('Documents Issued details saved successfully.');
                setTimeout(() => setRefreshToast(''), 3000);
              }}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              SAVE
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'eco') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Supplies through ECO</span>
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

          {/* Teal Header Bar with Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden'
          }}>
            {/* Top row of teal header */}
            <div style={{
              padding: '12px 18px 8px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '15.5px',
                fontWeight: 700,
                margin: 0,
                color: '#FFFFFF',
                letterSpacing: '0.2px'
              }}>
                14 - Supplies made through E-Commerce Operators
              </h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '4px 10px',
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
                  title="Refresh"
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <RotateCw size={14} />
                </button>
              </div>
            </div>

            {/* Sub-Tabs: Liable to collect tax u/s 52 (TCS) / Liable to pay tax u/s 9(5) matching Image 2 */}
            <div style={{
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div 
                onClick={() => setEcoTab('tcs')}
                style={{
                  padding: '8px 12px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  borderBottom: ecoTab === 'tcs' ? '3px solid #1B4687' : 'none',
                  cursor: 'pointer'
                }}
              >
                Liable to collect tax u/s 52 (TCS)
              </div>
              <div 
                onClick={() => setEcoTab('sec9_5')}
                style={{
                  padding: '8px 12px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  opacity: ecoTab === 'sec9_5' ? 1 : 0.85,
                  borderBottom: ecoTab === 'sec9_5' ? '3px solid #1B4687' : 'none',
                  cursor: 'pointer'
                }}
              >
                Liable to pay tax u/s 9(5)
              </div>
            </div>
          </div>

          {/* Light Blue Empty Records Notice Box matching Image 2 */}
          <div style={{
            backgroundColor: '#CEE9F7',
            border: '1px solid #B8E0F7',
            padding: '16px 20px',
            fontSize: '13px',
            color: '#075985',
            borderRadius: '2px',
            marginBottom: '24px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'sec9_5') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Supplies U/s 9(5)</span>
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

          {/* Teal Header Bar with 4 Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden'
          }}>
            {/* Top row of teal header */}
            <div style={{
              padding: '12px 18px 8px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '15.5px',
                fontWeight: 700,
                margin: 0,
                color: '#FFFFFF',
                letterSpacing: '0.2px'
              }}>
                15 - Supplies U/s 9(5)
              </h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '4px 10px',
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
                  title="Refresh"
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <RotateCw size={14} />
                </button>
              </div>
            </div>

            {/* 4 Sub-Tabs matching Image 2 */}
            <div style={{
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              overflowX: 'auto'
            }}>
              {[
                { id: 'r2r', label: 'Registered to Registered' },
                { id: 'r2u', label: 'Registered to Unregistered' },
                { id: 'u2r', label: 'Unregistered to Registered' },
                { id: 'u2u', label: 'Unregistered to Unregistered' }
              ].map((tab) => (
                <div 
                  key={tab.id}
                  onClick={() => setSec9_5Tab(tab.id)}
                  style={{
                    padding: '8px 12px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#FFFFFF',
                    opacity: sec9_5Tab === tab.id ? 1 : 0.85,
                    borderBottom: sec9_5Tab === tab.id ? '3px solid #1B4687' : 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {tab.label}
                </div>
              ))}
            </div>
          </div>

          {/* Light Blue Empty Records Notice Box matching Image 2 */}
          <div style={{
            backgroundColor: '#CEE9F7',
            border: '1px solid #B8E0F7',
            padding: '16px 20px',
            fontSize: '13px',
            color: '#075985',
            borderRadius: '2px',
            marginBottom: '24px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #94A3B8',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              ADD RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'b2ba') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>9A - Amended B2B Invoices</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 600,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              9A - Amended B2B Invoices
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0284C7',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13.5px',
            marginBottom: '20px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '30px',
            alignItems: 'flex-start',
            marginBottom: '40px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendFy}
                onChange={(e) => setAmendFy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Invoice no. */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Invoice no.<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <input
                type="text"
                value={amendInvNo}
                onChange={(e) => setAmendInvNo(e.target.value)}
                placeholder="Enter Invoice No"
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #38BDF8',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none',
                  boxShadow: '0 0 0 2px rgba(56, 189, 248, 0.2)'
                }}
              />
            </div>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'expa') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>EXPA</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 600,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              9A - Amended Exports Invoices
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={handleRefresh}
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0284C7',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13.5px',
            marginBottom: '20px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '30px',
            alignItems: 'flex-start',
            marginBottom: '40px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year
              </label>
              <select
                value={amendExpFy}
                onChange={(e) => setAmendExpFy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
                <option value="2022-23">2022-23</option>
                <option value="2021-22">2021-22</option>
                <option value="2020-21">2020-21</option>
              </select>
            </div>

            {/* Invoice no. */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Invoice no.<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <input
                type="text"
                value={amendExpInvNo}
                onChange={(e) => setAmendExpInvNo(e.target.value)}
                placeholder="Enter Invoice No."
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'cdnra') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>CDNRA</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 600,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              9C - Amended Credit / Debit Notes (Registered)
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 with Info Icon & Dismiss X */}
          {showCdnrBanner && (
            <div style={{
              backgroundColor: '#E1F5FE',
              border: 'none',
              color: '#0284C7',
              padding: '14px 18px',
              borderRadius: '2px',
              fontSize: '13.5px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Info size={16} color="#0284C7" />
                <span>There are no records to be displayed.</span>
              </div>
              <X 
                size={16} 
                style={{ cursor: 'pointer', color: '#64748B' }} 
                onClick={() => setShowCdnrBanner(false)}
              />
            </div>
          )}

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '30px',
            alignItems: 'flex-start',
            marginBottom: '40px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendCdnrFy}
                onChange={(e) => setAmendCdnrFy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Credit/Debit Note No. */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Credit/Debit Note No.<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <input
                type="text"
                value={amendCdnrNoteNo}
                onChange={(e) => setAmendCdnrNoteNo(e.target.value)}
                placeholder="Enter Credit/Debit Note No."
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'cdnura') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>CDNURA</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 600,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              9C - Amended Credit/Debit Notes (Unregistered)
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 with Info Icon & Dismiss X */}
          {showCdnurBanner && (
            <div style={{
              backgroundColor: '#E1F5FE',
              border: 'none',
              color: '#0284C7',
              padding: '14px 18px',
              borderRadius: '2px',
              fontSize: '13.5px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Info size={16} color="#0284C7" />
                <span>There are no records to be displayed.</span>
              </div>
              <X 
                size={16} 
                style={{ cursor: 'pointer', color: '#64748B' }} 
                onClick={() => setShowCdnurBanner(false)}
              />
            </div>
          )}

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '30px',
            alignItems: 'flex-start',
            marginBottom: '40px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendCdnurFy}
                onChange={(e) => setAmendCdnurFy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Credit/Debit Note No. */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Credit/Debit Note No.<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <input
                type="text"
                value={amendCdnurNoteNo}
                onChange={(e) => setAmendCdnurNoteNo(e.target.value)}
                placeholder="Enter Credit/Debit Note No."
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'b2cla') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>B2CLA</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 600,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              9A - Amended B2C (Large) Invoices
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0284C7',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13.5px',
            marginBottom: '20px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '30px',
            alignItems: 'flex-start',
            marginBottom: '40px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendB2clFy}
                onChange={(e) => setAmendB2clFy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Invoice no. */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Invoice no.<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <input
                type="text"
                value={amendB2clInvNo}
                onChange={(e) => setAmendB2clInvNo(e.target.value)}
                placeholder="Enter Invoice No"
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'b2csa') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>B2CSA</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 600,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              10 - Amended B2C(Others)
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '4px 10px',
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
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Blue Info Box 1 matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0284C7',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13.5px',
            marginBottom: '16px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Blue Guidance Box 2 matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0369A1',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13px',
            fontStyle: 'italic',
            lineHeight: 1.6,
            marginBottom: '20px'
          }}>
            <div>To amend the POS of an already filed record (as reported in table 7 of earlier return period), you are required to use the following steps:</div>
            <div style={{ marginLeft: '12px', marginTop: '4px' }}>1. Search the POS which was originally reported and filed in earlier return period and save with '0' values.</div>
            <div style={{ marginLeft: '12px' }}>2. Search the new POS and save the new POS after adding respective details.</div>
          </div>

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '24px',
            alignItems: 'flex-start',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {/* Year */}
            <div style={{ width: '260px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendB2csYear}
                onChange={(e) => setAmendB2csYear(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Month */}
            <div style={{ width: '260px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Month<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendB2csMonth}
                onChange={(e) => setAmendB2csMonth(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="May">May</option>
                <option value="April">April</option>
                <option value="June">June</option>
                <option value="July">July</option>
                <option value="August">August</option>
                <option value="September">September</option>
                <option value="October">October</option>
                <option value="November">November</option>
                <option value="December">December</option>
                <option value="January">January</option>
                <option value="February">February</option>
                <option value="March">March</option>
              </select>
            </div>

            {/* Original POS */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                <span>Original POS</span>
                <Info size={13} color="#1E293B" />
                <span style={{ color: '#DC2626' }}>•</span>
              </label>
              <select
                value={amendB2csPos}
                onChange={(e) => setAmendB2csPos(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="Select">Select</option>
                <option value="37-Andhra Pradesh">37-Andhra Pradesh</option>
                <option value="36-Telangana">36-Telangana</option>
                <option value="29-Karnataka">29-Karnataka</option>
                <option value="33-Tamil Nadu">33-Tamil Nadu</option>
                <option value="27-Maharashtra">27-Maharashtra</option>
                <option value="07-Delhi">07-Delhi</option>
              </select>
            </div>
          </div>

          {/* Differential rate checkbox matching Image 2 */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            marginBottom: '40px',
            fontSize: '13px',
            color: '#334155'
          }}>
            <input 
              type="checkbox" 
              id="amendB2csDiffRate"
              checked={amendB2csDiffRate}
              onChange={(e) => setAmendB2csDiffRate(e.target.checked)}
              style={{ marginTop: '3px', cursor: 'pointer' }}
            />
            <label htmlFor="amendB2csDiffRate" style={{ cursor: 'pointer', lineHeight: 1.5 }}>
              Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?
            </label>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'ata') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Amended Tax Liability (Advances Received)</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 600,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              11A - Amended Tax Liability (Advances Received)
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={handleRefresh}
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0284C7',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13.5px',
            marginBottom: '20px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '24px',
            alignItems: 'flex-start',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '260px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendAtaFy}
                onChange={(e) => setAmendAtaFy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Return Filing Period */}
            <div style={{ width: '260px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Return Filing Period<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendAtaPeriod}
                onChange={(e) => setAmendAtaPeriod(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="May">May</option>
                <option value="April">April</option>
                <option value="June">June</option>
                <option value="July">July</option>
                <option value="August">August</option>
                <option value="September">September</option>
                <option value="October">October</option>
                <option value="November">November</option>
                <option value="December">December</option>
                <option value="January">January</option>
                <option value="February">February</option>
                <option value="March">March</option>
              </select>
            </div>

            {/* POS */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                <span>POS</span>
                <Info size={13} color="#1E293B" />
                <span style={{ color: '#DC2626' }}>•</span>
              </label>
              <select
                value={amendAtaPos}
                onChange={(e) => setAmendAtaPos(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="Select">Select</option>
                <option value="37-Andhra Pradesh">37-Andhra Pradesh</option>
                <option value="36-Telangana">36-Telangana</option>
                <option value="29-Karnataka">29-Karnataka</option>
                <option value="33-Tamil Nadu">33-Tamil Nadu</option>
                <option value="27-Maharashtra">27-Maharashtra</option>
                <option value="07-Delhi">07-Delhi</option>
              </select>
            </div>
          </div>

          {/* Differential rate checkbox matching Image 2 */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            marginBottom: '40px',
            fontSize: '13px',
            color: '#334155'
          }}>
            <input 
              type="checkbox" 
              id="amendAtaDiffRate"
              checked={amendAtaDiffRate}
              onChange={(e) => setAmendAtaDiffRate(e.target.checked)}
              style={{ marginTop: '3px', cursor: 'pointer' }}
            />
            <label htmlFor="amendAtaDiffRate" style={{ cursor: 'pointer', lineHeight: 1.5 }}>
              Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?
            </label>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'atadja') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Amendment of Adjustment of Advances</span>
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

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{
              fontSize: '15.5px',
              fontWeight: 600,
              margin: 0,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              11B - Amendment of Adjustment of Advances
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={handleRefresh}
                title="Refresh"
                style={{
                  backgroundColor: '#1B4687',
                  color: '#FFFFFF',
                  border: 'none',
                  width: '28px',
                  height: '28px',
                  borderRadius: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0284C7',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13.5px',
            marginBottom: '20px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '24px',
            alignItems: 'flex-start',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '260px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendAtadjFy}
                onChange={(e) => setAmendAtadjFy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Return Filing Period */}
            <div style={{ width: '260px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Return Filing Period<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendAtadjPeriod}
                onChange={(e) => setAmendAtadjPeriod(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="May">May</option>
                <option value="April">April</option>
                <option value="June">June</option>
                <option value="July">July</option>
                <option value="August">August</option>
                <option value="September">September</option>
                <option value="October">October</option>
                <option value="November">November</option>
                <option value="December">December</option>
                <option value="January">January</option>
                <option value="February">February</option>
                <option value="March">March</option>
              </select>
            </div>

            {/* POS */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                <span>POS</span>
                <Info size={13} color="#1E293B" />
                <span style={{ color: '#DC2626' }}>•</span>
              </label>
              <select
                value={amendAtadjPos}
                onChange={(e) => setAmendAtadjPos(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="Select">Select</option>
                <option value="37-Andhra Pradesh">37-Andhra Pradesh</option>
                <option value="36-Telangana">36-Telangana</option>
                <option value="29-Karnataka">29-Karnataka</option>
                <option value="33-Tamil Nadu">33-Tamil Nadu</option>
                <option value="27-Maharashtra">27-Maharashtra</option>
                <option value="07-Delhi">07-Delhi</option>
              </select>
            </div>
          </div>

          {/* Differential rate checkbox matching Image 2 */}
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            marginBottom: '40px',
            fontSize: '13px',
            color: '#334155'
          }}>
            <input 
              type="checkbox" 
              id="amendAtadjDiffRate"
              checked={amendAtadjDiffRate}
              onChange={(e) => setAmendAtadjDiffRate(e.target.checked)}
              style={{ marginTop: '3px', cursor: 'pointer' }}
            />
            <label htmlFor="amendAtadjDiffRate" style={{ cursor: 'pointer', lineHeight: 1.5 }}>
              Is the supply eligible to be taxed at a differential percentage (%) of the existing rate of tax, as notified by the Government?
            </label>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'ecoa') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>14A - Amended Supplies made through E-Commerce Operators</span>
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

          {/* Teal Header Bar with Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden'
          }}>
            {/* Top row of teal header */}
            <div style={{
              padding: '12px 18px 8px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '15.5px',
                fontWeight: 600,
                margin: 0,
                color: '#FFFFFF',
                letterSpacing: '0.2px'
              }}>
                14A - Amended Supplies made through E-Commerce Operators
              </h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '4px 10px',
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
                  title="Refresh"
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <RotateCw size={14} />
                </button>
              </div>
            </div>

            {/* Sub-Tabs matching Image 2 */}
            <div style={{
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '24px'
            }}>
              <div 
                onClick={() => setEcoaTab('tcs')}
                style={{
                  padding: '10px 0',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  borderBottom: ecoaTab === 'tcs' ? '3px solid #FFFFFF' : '3px solid transparent'
                }}
              >
                Liable to collect tax u/s 52 (TCS)
              </div>
              <div 
                onClick={() => setEcoaTab('sec9_5')}
                style={{
                  padding: '10px 0',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  borderBottom: ecoaTab === 'sec9_5' ? '3px solid #FFFFFF' : '3px solid transparent'
                }}
              >
                Liable to pay tax u/s 9(5)
              </div>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0284C7',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13.5px',
            marginBottom: '20px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs (3 in a row) matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '24px',
            alignItems: 'flex-start',
            marginBottom: '40px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '260px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendEcoaFy}
                onChange={(e) => setAmendEcoaFy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Month/Quarter */}
            <div style={{ width: '260px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Month/Quarter<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendEcoaPeriod}
                onChange={(e) => setAmendEcoaPeriod(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="May">May</option>
                <option value="April">April</option>
                <option value="June">June</option>
                <option value="July">July</option>
                <option value="August">August</option>
                <option value="September">September</option>
                <option value="October">October</option>
                <option value="November">November</option>
                <option value="December">December</option>
                <option value="January">January</option>
                <option value="February">February</option>
                <option value="March">March</option>
              </select>
            </div>

            {/* GSTIN of e-commerce operator */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                GSTIN of e-commerce operator<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <input
                type="text"
                value={amendEcoaGstin}
                onChange={(e) => setAmendEcoaGstin(e.target.value)}
                placeholder=""
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'sec9_5a') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
          
          {/* Breadcrumb matching Image 2 */}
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
              <span 
                onClick={() => setCurrentView('dashboard')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                GSTR-1/IFF
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Amended Supplies U/s 9(5)</span>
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

          {/* Teal Header Bar with Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden'
          }}>
            {/* Top row of teal header */}
            <div style={{
              padding: '12px 18px 8px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '15.5px',
                fontWeight: 600,
                margin: 0,
                color: '#FFFFFF',
                letterSpacing: '0.2px'
              }}>
                15A- Amended Supplies U/s 9(5)
              </h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '4px 10px',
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
                  title="Refresh"
                  style={{
                    backgroundColor: '#1B4687',
                    color: '#FFFFFF',
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <RotateCw size={14} />
                </button>
              </div>
            </div>

            {/* Sub-Tabs (4 tabs) matching Image 2 */}
            <div style={{
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '24px'
            }}>
              <div 
                onClick={() => setSec9_5aTab('r2r')}
                style={{
                  padding: '10px 0',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  borderBottom: sec9_5aTab === 'r2r' ? '3px solid #FFFFFF' : '3px solid transparent'
                }}
              >
                Registered to Registered
              </div>
              <div 
                onClick={() => setSec9_5aTab('r2u')}
                style={{
                  padding: '10px 0',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  borderBottom: sec9_5aTab === 'r2u' ? '3px solid #FFFFFF' : '3px solid transparent'
                }}
              >
                Registered to Unregistered
              </div>
              <div 
                onClick={() => setSec9_5aTab('u2r')}
                style={{
                  padding: '10px 0',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  borderBottom: sec9_5aTab === 'u2r' ? '3px solid #FFFFFF' : '3px solid transparent'
                }}
              >
                Unregistered to Registered
              </div>
              <div 
                onClick={() => setSec9_5aTab('u2u')}
                style={{
                  padding: '10px 0',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  borderBottom: sec9_5aTab === 'u2u' ? '3px solid #FFFFFF' : '3px solid transparent'
                }}
              >
                Unregistered to Unregistered
              </div>
            </div>
          </div>

          {/* Blue Info Box matching Image 2 */}
          <div style={{
            backgroundColor: '#E1F5FE',
            border: 'none',
            color: '#0284C7',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '13.5px',
            marginBottom: '20px'
          }}>
            There are no records to be displayed.
          </div>

          {/* Mandatory Fields Indicator matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '8px',
            fontSize: '12.5px',
            fontWeight: 600,
            color: '#334155',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>•</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', marginBottom: '20px' }} />

          {/* Form Inputs matching Image 2 */}
          <div style={{
            display: 'flex',
            gap: '30px',
            alignItems: 'flex-start',
            marginBottom: '40px',
            flexWrap: 'wrap'
          }}>
            {/* Financial Year */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <select
                value={amendSec9_5Fy}
                onChange={(e) => setAmendSec9_5Fy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              >
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
                <option value="2023-24">2023-24</option>
              </select>
            </div>

            {/* Document No. */}
            <div style={{ width: '280px' }}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '6px'
              }}>
                Document No.<span style={{ color: '#DC2626', marginLeft: '2px' }}>•</span>
              </label>
              <input
                type="text"
                value={amendSec9_5DocNo}
                onChange={(e) => setAmendSec9_5DocNo(e.target.value)}
                placeholder="Enter Document No."
                style={{
                  width: '100%',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Action Buttons matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '30px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #334155',
                padding: '7px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
            >
              BACK
            </button>
            <button
              type="button"
              style={{
                backgroundColor: '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'not-allowed',
                letterSpacing: '0.3px'
              }}
              disabled
            >
              AMEND RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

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
                <span style={{ color: isFiledPeriod ? '#00838F' : '#1E293B', fontWeight: 700 }}>
                  {isFiledPeriod ? 'Filed' : 'Not Filed'}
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
            onClick={handleToggleAddRecord}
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
                  onClick={() => {
                    if (tile.id === 'b2b' || tile.id === 'b2ba') {
                      setCurrentView('b2b');
                    } else if (tile.id === 'b2cl' || tile.id === 'b2cla') {
                      setCurrentView('b2cl');
                    } else if (tile.id === 'exp' || tile.id === 'expa') {
                      setShowExportGuidanceModal(true);
                    } else if (tile.id === 'b2cs' || tile.id === 'b2csa') {
                      setCurrentView('b2cs');
                    } else if (tile.id === 'nil' || tile.id === 'nila') {
                      setCurrentView('nil');
                    } else if (tile.id === 'cdnr' || tile.id === 'cdnra') {
                      setCurrentView('cdnr');
                    } else if (tile.id === 'cdnur' || tile.id === 'cdnura') {
                      setCurrentView('cdnur');
                    } else if (tile.id === 'at' || tile.id === 'ata') {
                      setCurrentView('at');
                    } else if (tile.id === 'atadj' || tile.id === 'atadja') {
                      setCurrentView('atadj');
                    } else if (tile.id === 'hsn' || tile.id === 'hsna') {
                      setCurrentView('hsn');
                    } else if (tile.id === 'doc' || tile.id === 'doca') {
                      setCurrentView('doc');
                    } else if (tile.id === 'eco' || tile.id === 'ecoa') {
                      setCurrentView('eco');
                    } else if (tile.id === 'sec9_5' || tile.id === 'sec9_5a') {
                      setCurrentView('sec9_5');
                    } else {
                      setSelectedTile(tile);
                    }
                  }}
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
            onClick={handleToggleAmendRecord}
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
                  onClick={() => {
                    if (tile.id === 'b2ba') {
                      setCurrentView('b2ba');
                    } else if (tile.id === 'b2b') {
                      setCurrentView('b2b');
                    } else if (tile.id === 'b2cla') {
                      setCurrentView('b2cla');
                    } else if (tile.id === 'b2cl') {
                      setCurrentView('b2cl');
                    } else if (tile.id === 'expa') {
                      setCurrentView('expa');
                    } else if (tile.id === 'exp') {
                      setShowExportGuidanceModal(true);
                    } else if (tile.id === 'b2csa') {
                      setCurrentView('b2csa');
                    } else if (tile.id === 'b2cs') {
                      setCurrentView('b2cs');
                    } else if (tile.id === 'nil' || tile.id === 'nila') {
                      setCurrentView('nil');
                    } else if (tile.id === 'cdnra') {
                      setCurrentView('cdnra');
                    } else if (tile.id === 'cdnr') {
                      setCurrentView('cdnr');
                    } else if (tile.id === 'cdnura') {
                      setCurrentView('cdnura');
                    } else if (tile.id === 'cdnur') {
                      setCurrentView('cdnur');
                    } else if (tile.id === 'ata') {
                      setCurrentView('ata');
                    } else if (tile.id === 'at') {
                      setCurrentView('at');
                    } else if (tile.id === 'atadja') {
                      setCurrentView('atadja');
                    } else if (tile.id === 'atadj') {
                      setCurrentView('atadj');
                    } else if (tile.id === 'hsn' || tile.id === 'hsna') {
                      setCurrentView('hsn');
                    } else if (tile.id === 'doc' || tile.id === 'doca') {
                      setCurrentView('doc');
                    } else if (tile.id === 'ecoa') {
                      setCurrentView('ecoa');
                    } else if (tile.id === 'eco') {
                      setCurrentView('eco');
                    } else if (tile.id === 'sec9_5a') {
                      setCurrentView('sec9_5a');
                    } else if (tile.id === 'sec9_5') {
                      setCurrentView('sec9_5');
                    } else {
                      setSelectedTile(tile);
                    }
                  }}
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
            onClick={handleToggleEInvoice}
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

      {/* EXPORT GUIDELINES MODAL MATCHING IMAGE 2 */}
      {showExportGuidanceModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justify: 'center',
          zIndex: 99999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            maxWidth: '720px',
            width: '90%',
            padding: '28px 32px 24px 32px',
            boxShadow: '0 12px 30px rgba(0,0,0,0.25)',
            fontFamily: 'Helvetica, Arial, sans-serif'
          }}>
            <h3 style={{
              color: '#B91C1C',
              fontSize: '15px',
              fontWeight: 700,
              marginTop: 0,
              marginBottom: '18px',
              lineHeight: 1.4
            }}>
              Please confirm to below guidelines for refund of IGST paid on export of goods:
            </h3>

            <div style={{
              fontSize: '12.5px',
              color: '#1E293B',
              lineHeight: 1.55,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ fontWeight: 600, flexShrink: 0 }}>a.</span>
                <span>Invoice data for export of goods is provided in Table 6A of GSTR 1 for the relevant tax period</span>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ fontWeight: 600, flexShrink: 0 }}>b.</span>
                <div>
                  Invoice numbers provided in Table-6A of GSTR 1 are same as that of the invoice details given in Shipping Bill.<br />
                  <strong style={{ fontWeight: 700 }}>(The invoice with different invoice number/date than given in shipping bill will be rejected by ICEGATE)</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ fontWeight: 600, flexShrink: 0 }}>c.</span>
                <div>
                  Select With payment of tax from the GST Payment drop down when filling the invoice details<br />
                  <strong style={{ fontWeight: 700 }}>(Invoices selected as without payment of tax are not eligible for refund from ICEGATE)</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ fontWeight: 600, flexShrink: 0 }}>d.</span>
                <div>
                  Shipping bill number, shipping bill date and port code are specified mandatorily and correctly, in case of export of goods.<br />
                  <strong style={{ fontWeight: 700 }}>(Invoices, which don’t have these details, shall not be sent to ICEGATE for further processing)</strong>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ fontWeight: 600, flexShrink: 0 }}>e.</span>
                <div>
                  Port code is alphanumeric six character code as prescribed by ICEGATE. Refer to list given by ICEGATE at{' '}
                  <a 
                    href="https://www.icegate.gov.in/SMTPList.html" 
                    target="_blank" 
                    rel="noreferrer"
                    style={{ color: '#2563EB', textDecoration: 'underline' }}
                  >
                    https://www.icegate.gov.in/SMTPList.html
                  </a><br />
                  <strong style={{ fontWeight: 700 }}>(Invoice, which have incorrect port code, are likely to get rejected by ICEGATE)</strong>
                </div>
              </div>
            </div>

            <div style={{
              borderTop: '1px solid #E2E8F0',
              paddingTop: '16px',
              display: 'flex',
              justify: 'center'
            }}>
              <button
                type="button"
                onClick={() => {
                  setShowExportGuidanceModal(false);
                  setCurrentView('exp');
                }}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '9px 40px',
                  fontSize: '13px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
              >
                OK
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
