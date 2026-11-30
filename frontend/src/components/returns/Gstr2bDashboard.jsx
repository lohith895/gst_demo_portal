import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Info, 
  Download, 
  FileSpreadsheet, 
  Search, 
  Filter, 
  HelpCircle,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Globe,
  X,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { api } from '../../services/api';
import { 
  isGstr2bComputed, 
  isGstr2bReset,
  markGstr2bComputed, 
  getGstr2bComputedData, 
  normalizeMonthName,
  getMonthCode,
  isGstr3bFiled,
  isGstr2bLocked
} from '../../services/returnsFilingState';
import { jsPDF } from 'jspdf';

export const GSTR2B_TABLES = [
  { code: 'B2B', title: 'Taxable inward supplies received from registered person - B2B', subRow: 'B2B - Invoices   - IMS' },
  { code: 'B2BA', title: 'Amendments to previously filed invoices by supplier - B2BA', subRow: 'B2B - Invoices (Amendment)   - IMS' },
  { code: 'CDNR_DEBIT', title: 'Debit/Credit notes(Original) - B2B CDNR', subRow: 'B2B - Debit notes   - IMS' },
  { code: 'CDNRA_DEBIT', title: 'Amendments to previously filed Credit/Debit notes by supplier - B2B CDNRA', subRow: 'B2B - Debit notes (Amendment)   - IMS' },
  { code: 'ISD', title: 'ISD Credits', subRow: 'ISD - Invoices' },
  { code: 'ISDA', title: 'Amendments ISD Credits received - ISDA', subRow: 'ISD - Invoices (Amendment)' },
  { code: 'IMPG', title: 'Import of goods from overseas on bill of entry - IMPG', subRow: 'IMPG - Import of goods from overseas' },
  { code: 'IMPGA', title: 'IMPG (Amendments)', subRow: 'IMPG (Amendment)' },
  { code: 'IMPGSEZ', title: 'Import of goods from SEZ units/developers on bill of entry - IMPGSEZ', subRow: 'IMPGSEZ - Import of goods from SEZ' },
  { code: 'IMPGSEZA', title: 'IMPGSEZ (Amendments)', subRow: 'IMPGSEZ (Amendment)' },
  { code: 'ECO', title: 'Documents reported by ECO on which ECO is liable to pay tax u/s 9(5) - ECO', subRow: 'ECO - Documents   - IMS' },
  { code: 'ECOA', title: 'Amendments to documents reported by ECO on which ECO is liable to pay tax u/s 9(5) - ECOA', subRow: 'ECO - Documents (Amendment)   - IMS' },
  { code: 'B2B_REVERSAL', title: 'ITC Reversed - B2B', subRow: 'B2B - Credit notes   - IMS' },
  { code: 'B2BA_REVERSAL', title: 'Amendments to previously filed invoices by supplier - B2BA (ITC reversal)', subRow: 'B2B - Credit notes (Amendment)   - IMS' },
  { code: 'DNR_REVERSAL', title: 'Debit notes(Original) - B2B DNR', subRow: 'B2B DNR' },
  { code: 'DNRA_REVERSAL', title: 'Amendments to previously filed Debit notes by supplier - B2B DNRA', subRow: 'B2B DNRA' },
  { code: 'B2B_REJECTED', title: 'Taxable inward supplies received from registered person - B2B (ITC Rejected)', subRow: 'B2B (ITC Rejected)' },
  { code: 'B2BA_REJECTED', title: 'Amendments to previously filed invoices by supplier - B2BA (ITC Rejected)', subRow: 'B2BA (ITC Rejected)' },
  { code: 'CDNR_REJECTED', title: 'Debit/Credit notes (Original) - CDNR (ITC Rejected)', subRow: 'CDNR (ITC Rejected)' },
  { code: 'CDNRA_REJECTED', title: 'Amendments to previously filed Credit/Debit notes by supplier - CDNRA (ITC Rejected)', subRow: 'CDNRA (ITC Rejected)' },
  { code: 'ISD_REJECTED', title: 'ISD Credit received - ISD (ITC Rejected)', subRow: 'ISD (ITC Rejected)' },
  { code: 'ISDA_REJECTED', title: 'Amendments to ISD Credits received - ISDA (ITC Rejected)', subRow: 'ISDA (ITC Rejected)' },
  { code: 'ECO_REJECTED', title: 'Inward supplies on which ECO is liable to pay tax u/s 9(5) (ITC Rejected)', subRow: 'ECO (ITC Rejected)' },
  { code: 'ECOA_REJECTED', title: 'Amendment to previously reported supplies on which ECO is liable to pay tax u/s 9(5) (ITC Rejected)', subRow: 'ECOA (ITC Rejected)' },
];

export default function Gstr2bDashboard({
  currentTaxpayer,
  period = 'October',
  financialYear = '2026-27',
  quarter = 'Quarter 3 (Oct - Dec)',
  onBack,
  onNavigate,
  onOpenGstr3b,
  onOpenIms
}) {
  const [mainTab, setMainTab] = useState('SUMMARY'); // 'SUMMARY' or 'ALL_TABLES'
  const [summarySubTab, setSummarySubTab] = useState('itc_available'); // 'itc_available', 'itc_not_available', 'itc_reversal', 'itc_rejected'
  const [expandedRows, setExpandedRows] = useState({});
  const [expandAll, setExpandAll] = useState(false);
  const [showAdvisoryModal, setShowAdvisoryModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showReversalNotice, setShowReversalNotice] = useState(true);
  const [allTablesSubTab, setAllTablesSubTab] = useState('document'); // 'supplier' or 'document'
  const [selectedTableCode, setSelectedTableCode] = useState('B2B');
  const [selectedTableTitle, setSelectedTableTitle] = useState('Taxable inward supplies received from registered person - B2B');
  const [showTableSelectDropdown, setShowTableSelectDropdown] = useState(false);
  const [backendInvoices, setBackendInvoices] = useState([]);
  
  // Table search & pagination state for ALL TABLES (Image 4)
  const [searchTerm, setSearchTerm] = useState('');
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const activeTaxpayer = currentTaxpayer || (() => {
    try {
      const s = sessionStorage.getItem('gst_active_taxpayer');
      if (s) return JSON.parse(s);
    } catch (e) {}
    return null;
  })();

  const gstin = activeTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = activeTaxpayer?.legalName || activeTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const tradeName = activeTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  const normPeriod = normalizeMonthName(period);
  const periodCode = period && period.length === 6 && /^\d+$/.test(period)
    ? period
    : (normPeriod === 'September' ? '092026' : (normPeriod === 'October' ? '102026' : getMonthCode(normPeriod)));

  const isQuarter2Period = normPeriod === 'September' || normPeriod === 'July' || normPeriod === 'August';
  const isQuarter3Period = normPeriod === 'October' || normPeriod === 'November' || normPeriod === 'December' || (quarter && (quarter === 'Q3' || quarter.includes('Quarter 3')));

  const [computedStatus, setComputedStatus] = useState(() => isGstr2bComputed(normPeriod, gstin));
  const [computedData, setComputedData] = useState(() => getGstr2bComputedData(normPeriod, gstin));
  const [reconData, setReconData] = useState(null);
  const [isLoadingRecon, setIsLoadingRecon] = useState(false);

  // Requirement 1 & 5: Automatically lock GSTR-2B when GSTR-3B for this period/GSTIN is filed
  const [isLocked, setIsLocked] = useState(() => {
    try {
      return isGstr2bLocked(normPeriod, gstin);
    } catch {
      return false;
    }
  });

  const fetchReconciliation = async () => {
    if (isGstr2bReset(normPeriod, gstin)) {
      setReconData(null);
      setComputedStatus(false);
      return;
    }
    try {
      setIsLoadingRecon(true);
      const data = await api.getImsGstr2bReconciliation(gstin, periodCode);
      if (data) {
        setReconData(data);
        if (data.totalRecords > 0 || data.acceptedRecords > 0) {
          setComputedStatus(true);
        }
      }
    } catch (err) {
      console.warn('Backend GSTR-2B reconciliation fetch notice:', err.message);
    } finally {
      setIsLoadingRecon(false);
    }
  };

  useEffect(() => {
    const isComp = isGstr2bComputed(normPeriod, gstin);
    setComputedStatus(isComp);
    setComputedData(getGstr2bComputedData(normPeriod, gstin));
    setIsLocked(isGstr2bLocked(normPeriod, gstin));
    fetchReconciliation();

    const handleComputedEvent = (e) => {
      const p = e.detail?.period;
      const g = e.detail?.gstin;
      if ((!g || g.toUpperCase() === gstin.toUpperCase()) && (!p || p === normPeriod || p === period)) {
        setComputedStatus(true);
        setComputedData(getGstr2bComputedData(normPeriod, gstin));
        fetchReconciliation();
      }
    };

    const handleResetEvent = (e) => {
      const p = e.detail?.period;
      const g = e.detail?.gstin;
      if ((!g || g.toUpperCase() === gstin.toUpperCase()) && (!p || p === normPeriod || p === period)) {
        setComputedStatus(false);
        setComputedData(null);
        setReconData(null);
      }
    };

    const handle3bFilingEvent = (e) => {
      const p = e.detail?.period ? normalizeMonthName(e.detail.period) : null;
      const g = e.detail?.gstin ? e.detail.gstin.toUpperCase() : null;
      if ((!g || g === gstin.toUpperCase()) && (!p || p === normPeriod)) {
        setIsLocked(isGstr2bLocked(normPeriod, gstin));
      }
    };

    window.addEventListener('gst_gstr2b_computed', handleComputedEvent);
    window.addEventListener('gst_gstr2b_reset', handleResetEvent);
    window.addEventListener('gst_3b_payment_completed', handle3bFilingEvent);
    window.addEventListener('gst_3b_reset', handle3bFilingEvent);
    window.addEventListener('gst_filing_status_changed', handle3bFilingEvent);
    return () => {
      window.removeEventListener('gst_gstr2b_computed', handleComputedEvent);
      window.removeEventListener('gst_gstr2b_reset', handleResetEvent);
      window.removeEventListener('gst_3b_payment_completed', handle3bFilingEvent);
      window.removeEventListener('gst_3b_reset', handle3bFilingEvent);
      window.removeEventListener('gst_filing_status_changed', handle3bFilingEvent);
    };
  }, [normPeriod, gstin, periodCode]);

  const hasReconciliationRecords = Boolean(reconData && (reconData.totalRecords > 0 || reconData.acceptedRecords > 0));
  const isUncomputedGstr2b = (isQuarter2Period || isQuarter3Period) && !computedStatus && !hasReconciliationRecords;

  const formatAmount = (num, fallback = '0.00') => {
    if (num === undefined || num === null || isNaN(num)) return fallback;
    return Number(num).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Dynamic generation date (14th of succeeding month in GST)
  const getGenerationDate = () => {
    const genMap = {
      'April': '14/05/2026',
      'May': '14/06/2026',
      'June': '14/07/2026',
      'July': '14/08/2026',
      'August': '14/09/2026',
      'September': '14/10/2026',
      'October': '14/11/2026',
      'November': '14/12/2026',
      'December': '14/01/2027',
      'January': '14/02/2027',
      'February': '14/03/2027',
      'March': '14/04/2027'
    };
    return genMap[period] || '14/07/2026';
  };

  const fetchBackendInvoices = async (tableCode = selectedTableCode) => {
    try {
      const data = await api.getGstr2bInvoices(gstin, periodCode, tableCode);
      if (Array.isArray(data)) {
        setBackendInvoices(data);
      }
    } catch (e) {
      console.warn('Backend GSTR-2B invoices fetch notice:', e);
    }
  };

  useEffect(() => {
    if (mainTab === 'ALL_TABLES') {
      fetchBackendInvoices(selectedTableCode);
    }
  }, [mainTab, selectedTableCode, gstin, periodCode]);

  // 7 authentic September B2B invoices matching Images 2-4 and row I totals
  const defaultInvoicesData = [
    { 
      sNo: 1, 
      gstin: '09AAHCB8510A1Z1', 
      name: 'BUNCH MICROTECHNOLOGIES PRIVATE LIMITED', 
      invNo: 'FEC-27-09-001165', 
      type: 'Regular', 
      date: '30/09/2026', 
      val: 201.73, 
      pos: 'Andhra Pradesh', 
      reverseCharge: 'No', 
      taxableVal: 170.96, 
      igst: 30.77, 
      cgst: 0.00, 
      sgst: 0.00, 
      cess: 0.00, 
      returnPeriodStr: "Sep'26", 
      filingDate: '11/10/2026', 
      itcAvailable: 'Yes', 
      reason: '', 
      source: 'GSTR-1/IFF', 
      irn: '', 
      irnDate: '' 
    },
    { 
      sNo: 2, 
      gstin: '29AAMCR7373N1ZC', 
      name: 'RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED', 
      invNo: 'TN262722688', 
      type: 'Regular', 
      date: '10/09/2026', 
      val: 9558.00, 
      pos: 'Andhra Pradesh', 
      reverseCharge: 'No', 
      taxableVal: 8100.00, 
      igst: 1458.00, 
      cgst: 0.00, 
      sgst: 0.00, 
      cess: 0.00, 
      returnPeriodStr: "Sep'26", 
      filingDate: '08/10/2026', 
      itcAvailable: 'Yes', 
      reason: '', 
      source: 'GSTR-1/IFF', 
      irn: '', 
      irnDate: '' 
    },
    { 
      sNo: 3, 
      gstin: '29AAMCR7373N1ZC', 
      name: 'RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED', 
      invNo: 'TPI262705675', 
      type: 'Regular', 
      date: '30/09/2026', 
      val: 23364.00, 
      pos: 'Andhra Pradesh', 
      reverseCharge: 'No', 
      taxableVal: 19800.00, 
      igst: 3564.00, 
      cgst: 0.00, 
      sgst: 0.00, 
      cess: 0.00, 
      returnPeriodStr: "Sep'26", 
      filingDate: '08/10/2026', 
      itcAvailable: 'Yes', 
      reason: '', 
      source: 'GSTR-1/IFF', 
      irn: '', 
      irnDate: '' 
    },
    { 
      sNo: 4, 
      gstin: '37AACCA8907B1ZX', 
      name: 'ATRIA CONVERGENCE TECHNOLOGIES LIMITED', 
      invNo: 'AP-B1-165536761', 
      type: 'Regular', 
      date: '01/09/2026', 
      val: 4365.17, 
      pos: 'Andhra Pradesh', 
      reverseCharge: 'No', 
      taxableVal: 3699.30, 
      igst: 0.00, 
      cgst: 332.94, 
      sgst: 332.94, 
      cess: 0.00, 
      returnPeriodStr: "Sep'26", 
      filingDate: '11/10/2026', 
      itcAvailable: 'Yes', 
      reason: '', 
      source: 'GSTR-1/IFF', 
      irn: '', 
      irnDate: '' 
    },
    { 
      sNo: 5, 
      gstin: '07AALCM2911N1Z6', 
      name: 'MISHMASH EDUCATION SERVICES PRIVATE LIMITED', 
      invNo: 'TDP-260169', 
      type: 'Regular', 
      date: '18/09/2026', 
      val: 9439.00, 
      pos: 'Andhra Pradesh', 
      reverseCharge: 'No', 
      taxableVal: 7999.15, 
      igst: 1439.85, 
      cgst: 0.00, 
      sgst: 0.00, 
      cess: 0.00, 
      returnPeriodStr: "Sep'26", 
      filingDate: '11/10/2026', 
      itcAvailable: 'Yes', 
      reason: '', 
      source: 'GSTR-1/IFF', 
      irn: '', 
      irnDate: '' 
    },
    { 
      sNo: 6, 
      gstin: '06AACCG0527D1Z8', 
      name: 'GOOGLE INDIA PVT LTD', 
      invNo: '5696342623', 
      type: 'Regular', 
      date: '30/09/2026', 
      val: 767.00, 
      pos: 'Andhra Pradesh', 
      reverseCharge: 'No', 
      taxableVal: 650.00, 
      igst: 117.00, 
      cgst: 0.00, 
      sgst: 0.00, 
      cess: 0.00, 
      returnPeriodStr: "Sep'26", 
      filingDate: '11/10/2026', 
      itcAvailable: 'Yes', 
      reason: '', 
      source: 'GSTR-1/IFF', 
      irn: '', 
      irnDate: '' 
    },
    { 
      sNo: 7, 
      gstin: '37AAFCE1683D1ZR', 
      name: 'Bajaj Electronics and Kitchen stories', 
      invNo: '2106/26/S-8198', 
      type: 'Regular', 
      date: '21/09/2026', 
      val: 83600.00, 
      pos: 'Andhra Pradesh', 
      reverseCharge: 'No', 
      taxableVal: 70847.46, 
      igst: 0.00, 
      cgst: 6376.27, 
      sgst: 6376.27, 
      cess: 0.00, 
      returnPeriodStr: "Sep'26", 
      filingDate: '09/10/2026', 
      itcAvailable: 'Yes', 
      reason: '', 
      source: 'GSTR-1/IFF', 
      irn: '', 
      irnDate: '' 
    }
  ];

  const formatInvoiceDate = (d) => {
    if (!d) return '15/09/2026';
    const s = String(d).trim();
    if (s.includes('/') && s.length >= 8) return s.substring(0, 10);
    if (s.includes('-')) {
      const parts = s.split('-');
      if (parts.length >= 3) {
        const y = parts[0].length === 4 ? parts[0] : parts[2];
        const m = parts[1];
        const day = parts[0].length === 4 ? parts[2].substring(0, 2) : parts[0];
        return `${day}/${m}/${y}`;
      }
    }
    return s.substring(0, 10);
  };

  const resolveFilingDate = (inv) => {
    if (inv && inv.filingDate && inv.filingDate !== 'NA') {
      if (typeof inv.filingDate === 'string' && inv.filingDate.includes('-')) {
        return inv.filingDate.split('T')[0].split('-').reverse().join('/');
      }
      return String(inv.filingDate);
    }
    const sGstin = (inv?.supplierGstin || inv?.gstin || '').toUpperCase().trim();
    if (sGstin && typeof window !== 'undefined') {
      const stored = localStorage.getItem(`gst_gstr1_filing_date_${sGstin}`);
      if (stored) return stored;
    }
    const today = new Date();
    const todayFormatted = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    const p = (inv?.returnPeriod || inv?.returnPeriodStr || '').toLowerCase();
    if (p.includes('oct') || p.includes('102026')) {
      return todayFormatted;
    }
    return '11/10/2026';
  };

  const resolveSource = (inv) => {
    if (inv && inv.source && inv.source !== 'Portal / Manual' && String(inv.source).trim() !== '') {
      return inv.source;
    }
    const type = (inv?.invoiceType || inv?.type || inv?.noteType || '').toUpperCase();
    if (type.includes('ISD')) return 'GSTR-6';
    if (type.includes('IMP') || type.includes('ICEGATE')) return 'ICEGATE';
    if (type.includes('ECO')) return 'ECO';
    return 'GSTR-1/IFF';
  };

  let invoicesData = defaultInvoicesData;
  if (reconData && Array.isArray(reconData.acceptedInvoices) && reconData.acceptedInvoices.length > 0) {
    invoicesData = reconData.acceptedInvoices
      .filter(inv => (inv.imsStatus || '').toUpperCase() !== 'REJECTED')
      .map((inv, idx) => ({
      sNo: idx + 1,
      gstin: inv.supplierGstin || '',
      name: inv.supplierTradeName || inv.name || 'Supplier',
      invNo: inv.invoiceNo || inv.invNo || '',
      type: inv.invoiceType === 'B2B' ? 'Regular' : (inv.invoiceType || 'Regular'),
      date: formatInvoiceDate(inv.invoiceDate),
      val: Number(inv.totalInvoiceValue || ((inv.taxableValue || 0) + (inv.igst || 0) + (inv.cgst || 0) + (inv.sgst || 0))),
      pos: inv.posName || (inv.placeOfSupply === '37' ? 'Andhra Pradesh' : (inv.placeOfSupply || 'Andhra Pradesh')),
      reverseCharge: inv.reverseCharge ? 'Yes' : 'No',
      taxableVal: Number(inv.taxableValue || 0),
      igst: Number(inv.igst || 0),
      cgst: Number(inv.cgst || 0),
      sgst: Number(inv.sgst || 0),
      cess: Number(inv.cess || 0),
      returnPeriodStr: inv.returnPeriod ? (inv.returnPeriod === '092026' ? "Sep'26" : inv.returnPeriod) : "Sep'26",
      filingDate: resolveFilingDate(inv),
      itcAvailable: 'Yes',
      reason: inv.reason || '',
      source: resolveSource(inv),
      irn: inv.irn || '',
      irnDate: inv.irnDate ? formatInvoiceDate(inv.irnDate) : '',
      imsStatus: inv.imsStatus || 'ACCEPTED'
    }));
  } else if (computedData && Array.isArray(computedData.invoices) && computedData.invoices.length > 0) {
    invoicesData = computedData.invoices.filter(i => (i.imsStatus || '').toUpperCase() !== 'REJECTED');
  } else if (backendInvoices && backendInvoices.length > 0) {
    invoicesData = backendInvoices
      .filter(inv => (inv.imsStatus || '').toUpperCase() !== 'REJECTED')
      .map((inv, idx) => ({
        sNo: idx + 1,
        gstin: inv.supplierGstin || '',
        name: inv.supplierTradeName || 'Supplier',
        invNo: inv.invoiceNo || inv.noteNumber || '',
        type: inv.noteType || (inv.invoiceType === 'B2B' ? 'Regular' : (inv.invoiceType || 'Regular')),
        date: formatInvoiceDate(inv.invoiceDate || inv.noteDate),
        val: Number(inv.totalInvoiceValue || inv.noteValue || ((inv.taxableValue || 0) + (inv.igst || 0) + (inv.cgst || 0) + (inv.sgst || 0))),
        pos: inv.posName || (inv.placeOfSupply === '37' ? 'Andhra Pradesh' : (inv.placeOfSupply || 'Andhra Pradesh')),
        reverseCharge: inv.reverseCharge ? 'Yes' : 'No',
        taxableVal: Number(inv.taxableValue || 0),
        igst: Number(inv.igst || 0),
        cgst: Number(inv.cgst || 0),
        sgst: Number(inv.sgst || 0),
        cess: Number(inv.cess || 0),
        returnPeriodStr: inv.returnPeriod ? (inv.returnPeriod === '092026' ? "Sep'26" : inv.returnPeriod) : "Sep'26",
        filingDate: resolveFilingDate(inv),
        itcAvailable: 'Yes',
        reason: inv.reason || '',
        source: resolveSource(inv),
        irn: inv.irn || '',
        irnDate: inv.irnDate ? formatInvoiceDate(inv.irnDate) : '',
        imsStatus: inv.imsStatus || 'ACCEPTED'
      }));
  } else if (gstin === '07ABCDE5678G1Z2') {
    invoicesData = [
      { sNo: 1, gstin: '27AABCA1234F1Z8', name: 'Apex Global Tech', invNo: 'INV-2026-001', type: 'Regular', date: '15/09/2026', val: 236000.00, pos: 'Delhi', reverseCharge: 'No', taxableVal: 200000.00, igst: 36000.00, cgst: 0.00, sgst: 0.00, cess: 0.00, returnPeriodStr: "Sep'26", filingDate: '11/10/2026', itcAvailable: 'Yes', reason: '', source: 'GSTR-1/IFF', irn: '', irnDate: '' }
    ];
  }

  let effectiveEligibleIgst = 0;
  let effectiveEligibleCgst = 0;
  let effectiveEligibleSgst = 0;
  let effectiveEligibleCess = 0;

  let effectiveIneligibleIgst = 0;
  let effectiveIneligibleCgst = 0;
  let effectiveIneligibleSgst = 0;
  let effectiveIneligibleCess = 0;

  if (reconData) {
    effectiveEligibleIgst = Number(reconData.eligibleItcIgst || 0);
    effectiveEligibleCgst = Number(reconData.eligibleItcCgst || 0);
    effectiveEligibleSgst = Number(reconData.eligibleItcSgst || 0);
    effectiveEligibleCess = Number(reconData.eligibleItcCess || 0);

    if (Array.isArray(reconData.rejectedInvoices)) {
      effectiveIneligibleIgst = reconData.rejectedInvoices.reduce((s, i) => s + (Number(i.igst) || 0), 0);
      effectiveIneligibleCgst = reconData.rejectedInvoices.reduce((s, i) => s + (Number(i.cgst) || 0), 0);
      effectiveIneligibleSgst = reconData.rejectedInvoices.reduce((s, i) => s + (Number(i.sgst) || 0), 0);
      effectiveIneligibleCess = reconData.rejectedInvoices.reduce((s, i) => s + (Number(i.cess) || 0), 0);
    }
  } else if (computedData) {
    effectiveEligibleIgst = Number(computedData.eligibleIgst || 0);
    effectiveEligibleCgst = Number(computedData.eligibleCgst || 0);
    effectiveEligibleSgst = Number(computedData.eligibleSgst || 0);
    effectiveEligibleCess = Number(computedData.eligibleCess || 0);

    effectiveIneligibleIgst = Number(computedData.ineligibleIgst || 0);
    effectiveIneligibleCgst = Number(computedData.ineligibleCgst || 0);
    effectiveIneligibleSgst = Number(computedData.ineligibleSgst || 0);
    effectiveIneligibleCess = Number(computedData.ineligibleCess || 0);
  } else if (gstin === '07ABCDE5678G1Z2') {
    effectiveEligibleIgst = 36000.00;
    effectiveEligibleCgst = 0.00;
    effectiveEligibleSgst = 0.00;
  } else if (gstin === '27AABCA1234F1Z8') {
    effectiveEligibleIgst = 72000.00;
    effectiveEligibleCgst = 0.00;
    effectiveEligibleSgst = 0.00;
  } else {
    effectiveEligibleIgst = 35532.28;
    effectiveEligibleCgst = 3557.22;
    effectiveEligibleSgst = 3557.22;
  }

  const effectivePartBOthersIgst = (gstin === '37AAICG1062F1ZT') ? 996.85 : 0.00;
  const effectiveTotalEligibleIgst = effectiveEligibleIgst + effectivePartBOthersIgst;

  // Dynamic breakdown computation for GSTR-2B sub-rows from invoicesData
  const isDebitNote = (inv) => {
    const t = String(inv.type || '').toLowerCase();
    const no = String(inv.invNo || '').toLowerCase();
    return t.includes('debit') || t === 'dn' || no.includes('dn') || inv.isDebitNote === true;
  };

  const isCreditNote = (inv) => {
    const t = String(inv.type || '').toLowerCase();
    const no = String(inv.invNo || '').toLowerCase();
    return t.includes('credit') || t === 'cn' || t === 'cdnr' || no.includes('cn') || inv.isCreditNote === true;
  };

  const isEcoSupply = (inv) => {
    const t = String(inv.type || '').toLowerCase();
    return t.includes('eco') || inv.isEco === true;
  };

  const isAmendmentRecord = (inv) => {
    const t = String(inv.type || '').toLowerCase();
    return t.includes('amend') || inv.isAmendment === true;
  };

  const isIsdRecord = (inv) => {
    const t = String(inv.type || '').toLowerCase();
    return t.includes('isd') || inv.isISD === true;
  };

  const isRcmRecord = (inv) => {
    const t = String(inv.type || '').toLowerCase();
    return t.includes('rcm') || t.includes('reverse') || inv.isRcm === true || inv.reverseCharge === 'Y';
  };

  const isImportRecord = (inv) => {
    const t = String(inv.type || '').toLowerCase();
    return t.includes('impg') || t.includes('import') || inv.isImport === true;
  };

  const isImportSezRecord = (inv) => {
    const t = String(inv.type || '').toLowerCase();
    return t.includes('sez') && (t.includes('import') || t.includes('impg'));
  };

  const sumInvoices = (filterFn) => {
    return invoicesData.filter(filterFn).reduce((acc, inv) => {
      acc.igst += Number(inv.igst || 0);
      acc.cgst += Number(inv.cgst || 0);
      acc.sgst += Number(inv.sgst || 0);
      acc.cess += Number(inv.cess || 0);
      acc.count += 1;
      return acc;
    }, { igst: 0, cgst: 0, sgst: 0, cess: 0, count: 0 });
  };

  // 1. Part A - Row I: All other ITC
  const b2bDebitNotesTot = sumInvoices(i => isDebitNote(i) && !isAmendmentRecord(i) && !isRcmRecord(i));
  const b2bDebitNotesAmendTot = sumInvoices(i => isDebitNote(i) && isAmendmentRecord(i) && !isRcmRecord(i));
  const ecoDocsTot = sumInvoices(i => isEcoSupply(i) && !isAmendmentRecord(i));
  const ecoDocsAmendTot = sumInvoices(i => isEcoSupply(i) && isAmendmentRecord(i));
  const b2bAmendTot = sumInvoices(i => !isDebitNote(i) && !isCreditNote(i) && !isEcoSupply(i) && isAmendmentRecord(i) && !isRcmRecord(i));

  const otherAllOtherIgst = b2bDebitNotesTot.igst + b2bDebitNotesAmendTot.igst + ecoDocsTot.igst + ecoDocsAmendTot.igst + b2bAmendTot.igst;
  const otherAllOtherCgst = b2bDebitNotesTot.cgst + b2bDebitNotesAmendTot.cgst + ecoDocsTot.cgst + ecoDocsAmendTot.cgst + b2bAmendTot.cgst;
  const otherAllOtherSgst = b2bDebitNotesTot.sgst + b2bDebitNotesAmendTot.sgst + ecoDocsTot.sgst + ecoDocsAmendTot.sgst + b2bAmendTot.sgst;
  const otherAllOtherCess = b2bDebitNotesTot.cess + b2bDebitNotesAmendTot.cess + ecoDocsTot.cess + ecoDocsAmendTot.cess + b2bAmendTot.cess;

  const b2bInvoicesTot = {
    igst: Math.max(0, (effectiveEligibleIgst || 0) - otherAllOtherIgst),
    cgst: Math.max(0, (effectiveEligibleCgst || 0) - otherAllOtherCgst),
    sgst: Math.max(0, (effectiveEligibleSgst || 0) - otherAllOtherSgst),
    cess: Math.max(0, (effectiveEligibleCess || 0) - otherAllOtherCess)
  };

  // 2. Part A - Row II: ISD
  const isdInvoicesTot = sumInvoices(i => isIsdRecord(i) && !isAmendmentRecord(i) && !isCreditNote(i));
  const isdAmendTot = sumInvoices(i => isIsdRecord(i) && isAmendmentRecord(i) && !isCreditNote(i));
  const parentIsdIgst = isdInvoicesTot.igst + isdAmendTot.igst;
  const parentIsdCgst = isdInvoicesTot.cgst + isdAmendTot.cgst;
  const parentIsdSgst = isdInvoicesTot.sgst + isdAmendTot.sgst;
  const parentIsdCess = isdInvoicesTot.cess + isdAmendTot.cess;

  // 3. Part A - Row III: Reverse Charge
  const rcmB2bTot = sumInvoices(i => isRcmRecord(i) && !isDebitNote(i) && !isCreditNote(i) && !isAmendmentRecord(i));
  const rcmDnTot = sumInvoices(i => isRcmRecord(i) && isDebitNote(i) && !isAmendmentRecord(i));
  const rcmB2bAmendTot = sumInvoices(i => isRcmRecord(i) && !isDebitNote(i) && !isCreditNote(i) && isAmendmentRecord(i));
  const rcmDnAmendTot = sumInvoices(i => isRcmRecord(i) && isDebitNote(i) && isAmendmentRecord(i));
  const parentRcmIgst = rcmB2bTot.igst + rcmDnTot.igst + rcmB2bAmendTot.igst + rcmDnAmendTot.igst;
  const parentRcmCgst = rcmB2bTot.cgst + rcmDnTot.cgst + rcmB2bAmendTot.cgst + rcmDnAmendTot.cgst;
  const parentRcmSgst = rcmB2bTot.sgst + rcmDnTot.sgst + rcmB2bAmendTot.sgst + rcmDnAmendTot.sgst;
  const parentRcmCess = rcmB2bTot.cess + rcmDnTot.cess + rcmB2bAmendTot.cess + rcmDnAmendTot.cess;

  // 4. Part A - Row IV: Import of Goods
  const impgOverseasTot = sumInvoices(i => isImportRecord(i) && !isImportSezRecord(i) && !isAmendmentRecord(i));
  const impgOverseasAmendTot = sumInvoices(i => isImportRecord(i) && !isImportSezRecord(i) && isAmendmentRecord(i));
  const impgSezTot = sumInvoices(i => isImportSezRecord(i) && !isAmendmentRecord(i));
  const impgSezAmendTot = sumInvoices(i => isImportSezRecord(i) && isAmendmentRecord(i));
  const parentImportIgst = impgOverseasTot.igst + impgOverseasAmendTot.igst + impgSezTot.igst + impgSezAmendTot.igst;
  const parentImportCgst = impgOverseasTot.cgst + impgOverseasAmendTot.cgst + impgSezTot.cgst + impgSezAmendTot.cgst;
  const parentImportSgst = impgOverseasTot.sgst + impgOverseasAmendTot.sgst + impgSezTot.sgst + impgSezAmendTot.sgst;
  const parentImportCess = impgOverseasTot.cess + impgOverseasAmendTot.cess + impgSezTot.cess + impgSezAmendTot.cess;

  // 5. Part B - Row I: Others (Credit Notes)
  const rawB2bCreditNotesTot = sumInvoices(i => isCreditNote(i) && !isRcmRecord(i) && !isIsdRecord(i) && !isAmendmentRecord(i));
  const b2bCreditNotesTot = {
    igst: rawB2bCreditNotesTot.igst > 0 ? rawB2bCreditNotesTot.igst : effectivePartBOthersIgst,
    cgst: rawB2bCreditNotesTot.cgst,
    sgst: rawB2bCreditNotesTot.sgst,
    cess: rawB2bCreditNotesTot.cess
  };
  const b2bCreditNotesAmendTot = sumInvoices(i => isCreditNote(i) && !isRcmRecord(i) && !isIsdRecord(i) && isAmendmentRecord(i));
  const rcmCreditNotesTot = sumInvoices(i => isCreditNote(i) && isRcmRecord(i) && !isAmendmentRecord(i));
  const rcmCreditNotesAmendTot = sumInvoices(i => isCreditNote(i) && isRcmRecord(i) && isAmendmentRecord(i));
  const isdCreditNotesTot = sumInvoices(i => isCreditNote(i) && isIsdRecord(i) && !isAmendmentRecord(i));
  const isdCreditNotesAmendTot = sumInvoices(i => isCreditNote(i) && isIsdRecord(i) && isAmendmentRecord(i));

  const parentPartBOthersIgst = b2bCreditNotesTot.igst + b2bCreditNotesAmendTot.igst + rcmCreditNotesTot.igst + rcmCreditNotesAmendTot.igst + isdCreditNotesTot.igst + isdCreditNotesAmendTot.igst;
  const parentPartBOthersCgst = b2bCreditNotesTot.cgst + b2bCreditNotesAmendTot.cgst + rcmCreditNotesTot.cgst + rcmCreditNotesAmendTot.cgst + isdCreditNotesTot.cgst + isdCreditNotesAmendTot.cgst;
  const parentPartBOthersSgst = b2bCreditNotesTot.sgst + b2bCreditNotesAmendTot.sgst + rcmCreditNotesTot.sgst + rcmCreditNotesAmendTot.sgst + isdCreditNotesTot.sgst + isdCreditNotesAmendTot.sgst;
  const parentPartBOthersCess = b2bCreditNotesTot.cess + b2bCreditNotesAmendTot.cess + rcmCreditNotesTot.cess + rcmCreditNotesAmendTot.cess + isdCreditNotesTot.cess + isdCreditNotesAmendTot.cess;

  const handleSubRowClick = (title) => {
    const norm = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const cleanTitle = norm(title);
    const match = GSTR2B_TABLES.find(t => norm(t.subRow) === cleanTitle)
      || GSTR2B_TABLES.find(t => cleanTitle.includes(norm(t.code)))
      || GSTR2B_TABLES.find(t => t.subRow && cleanTitle.startsWith(norm(t.subRow).split(' ')[0]));

    if (match) {
      setSelectedTableCode(match.code);
      setSelectedTableTitle(match.title);
      fetchBackendInvoices(match.code);
    } else {
      setSelectedTableCode('B2B');
      setSelectedTableTitle('Taxable inward supplies received from registered person - B2B');
      fetchBackendInvoices('B2B');
    }
    setAllTablesSubTab('document');
    setMainTab('ALL_TABLES');
    setCurrentPage(1);
  };

  const renderSubRow = (title, gstr3bTable, totals) => (
    <tr 
      key={title}
      style={{ 
        backgroundColor: '#FFFFFF', 
        borderBottom: '1px solid #E2E8F0', 
        fontSize: '12px',
        transition: 'background-color 0.1s ease'
      }}
      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
    >
      <td style={{ padding: '7px 12px', textAlign: 'center' }}></td>
      <td style={{ padding: '7px 12px 7px 32px' }}>
        <span 
          onClick={() => handleSubRowClick(title)}
          style={{ 
            color: '#0284C7', 
            cursor: 'pointer', 
            fontWeight: 500,
            textDecoration: 'none'
          }}
          onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
          onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
        >
          {title}
        </span>
      </td>
      <td style={{ padding: '7px 12px', textAlign: 'center', color: '#334155', fontSize: '11px', whiteSpace: 'pre-line' }}>
        {gstr3bTable || ''}
      </td>
      <td style={{ padding: '7px 12px', textAlign: 'right', color: '#1E293B' }}>{formatAmount(totals?.igst || 0)}</td>
      <td style={{ padding: '7px 12px', textAlign: 'right', color: '#1E293B' }}>{formatAmount(totals?.cgst || 0)}</td>
      <td style={{ padding: '7px 12px', textAlign: 'right', color: '#1E293B' }}>{formatAmount(totals?.sgst || 0)}</td>
      <td style={{ padding: '7px 12px', textAlign: 'right', color: '#1E293B' }}>{formatAmount(totals?.cess || 0)}</td>
    </tr>
  );

  const mapBackendToRow = (inv, idx) => ({
    sNo: idx + 1,
    gstin: inv.supplierGstin || '',
    name: inv.supplierTradeName || 'Supplier',
    invNo: inv.invoiceNo || inv.noteNumber || '',
    type: inv.noteType || (inv.invoiceType === 'B2B' ? 'Regular' : (inv.invoiceType || 'Regular')),
    date: formatInvoiceDate(inv.invoiceDate || inv.noteDate),
    val: Number(inv.totalInvoiceValue || inv.noteValue || ((inv.taxableValue || 0) + (inv.igst || 0) + (inv.cgst || 0) + (inv.sgst || 0))),
    pos: inv.posName || (inv.placeOfSupply === '37' ? 'Andhra Pradesh' : (inv.placeOfSupply || 'Andhra Pradesh')),
    reverseCharge: inv.reverseCharge ? 'Yes' : 'No',
    taxableVal: Number(inv.taxableValue || 0),
    igst: Number(inv.igst || 0),
    cgst: Number(inv.cgst || 0),
    sgst: Number(inv.sgst || 0),
    cess: Number(inv.cess || 0),
    returnPeriodStr: inv.returnPeriod ? (inv.returnPeriod === '092026' ? "Sep'26" : inv.returnPeriod) : "Sep'26",
    filingDate: resolveFilingDate(inv),
    itcAvailable: (inv.imsStatus || '').toUpperCase() === 'REJECTED' ? 'No' : 'Yes',
    reason: inv.reason || '',
    source: resolveSource(inv),
    irn: inv.irn || '',
    irnDate: inv.irnDate ? formatInvoiceDate(inv.irnDate) : '',
    imsStatus: inv.imsStatus || 'ACCEPTED'
  });

  const activeTableInvoices = React.useMemo(() => {
    let rows = [];
    if (backendInvoices && backendInvoices.length > 0) {
      rows = backendInvoices.map(mapBackendToRow);
    } else if (selectedTableCode === 'B2B') {
      rows = invoicesData;
    }

    const isRejectedTable = selectedTableCode && selectedTableCode.toUpperCase().includes('REJECTED');
    if (!isRejectedTable) {
      rows = rows.filter(inv => (inv.imsStatus || '').toUpperCase() !== 'REJECTED' && inv.itcAvailable !== 'No');
    } else {
      rows = rows.filter(inv => (inv.imsStatus || '').toUpperCase() === 'REJECTED' || inv.itcAvailable === 'No');
    }

    return rows.map((r, i) => ({ ...r, sNo: i + 1 }));
  }, [backendInvoices, selectedTableCode, invoicesData]);

  const filteredInvoices = activeTableInvoices.filter(inv => 
    (inv.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (inv.gstin || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (inv.invNo || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredInvoices.length / recordsPerPage) || 1;
  const displayedInvoices = filteredInvoices.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  const supplierWiseData = React.useMemo(() => {
    const grouped = {};
    activeTableInvoices.forEach(inv => {
      const g = inv.gstin || 'UNKNOWN';
      if (!grouped[g]) {
        grouped[g] = {
          gstin: g,
          name: inv.name,
          invoiceCount: 0,
          totalVal: 0,
          taxableVal: 0,
          igst: 0,
          cgst: 0,
          sgst: 0,
          cess: 0
        };
      }
      grouped[g].invoiceCount += 1;
      grouped[g].totalVal += inv.val;
      grouped[g].taxableVal += inv.taxableVal || 0;
      grouped[g].igst += inv.igst || 0;
      grouped[g].cgst += inv.cgst || 0;
      grouped[g].sgst += inv.sgst || 0;
      grouped[g].cess += inv.cess || 0;
    });
    return Object.values(grouped);
  }, [activeTableInvoices]);

  const toggleRow = (id) => {
    setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleExpandAll = () => {
    const next = !expandAll;
    setExpandAll(next);
    setExpandedRows({
      'all_other': next,
      'isd': next,
      'rcm': next,
      'import': next,
      'others': next,
      'rule_37a': next,
      'rej_all_other': next,
      'rej_isd': next,
      'rej_others': next
    });
  };

  // Export handlers
  const handleDownloadExcel = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      `GSTIN,${gstin}\n` +
      `Legal Name,${legalName}\n` +
      `Return Period,${period} ${financialYear}\n` +
      `Generation Date,${getGenerationDate()}\n\n` +
      `S.No.,GSTIN of Supplier,Trade/Legal Name,Invoice Number,Invoice Type,Invoice Date,Invoice Value,IGST,CGST,SGST\n` +
      invoicesData.map(i => `${i.sNo},${i.gstin},"${i.name}",${i.invNo},${i.type},${i.date},${i.val},${i.igst},${i.cgst},${i.sgst}`).join('\n');
    
    const encoded = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encoded);
    link.setAttribute("download", `GSTR2B_Details_${period}_${financialYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPdf = () => {
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth(); // 210
      const pageHeight = doc.internal.pageSize.getHeight(); // 297
      const margin = 12;
      const contentWidth = pageWidth - (margin * 2); // 186
      let currentY = 14;

      const drawHeader = () => {
        // Top banner matching GST Portal theme
        doc.setFillColor(32, 73, 130);
        doc.rect(0, 0, pageWidth, 20, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('FORM GSTR-2B', pageWidth / 2, 8.5, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.text('[See Rule 60(7)] - Auto-drafted ITC Statement', pageWidth / 2, 14.5, { align: 'center' });
        doc.setTextColor(0, 0, 0);
      };

      const addFooter = (pageNo, totalPages) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(120, 120, 120);
        doc.setDrawColor(210, 215, 220);
        doc.line(margin, pageHeight - 9, pageWidth - margin, pageHeight - 9);
        doc.text('Goods and Services Tax Portal • Auto-drafted ITC Statement (Form GSTR-2B)', margin, pageHeight - 5);
        doc.text(`Page ${pageNo} of ${totalPages}`, pageWidth - margin, pageHeight - 5, { align: 'right' });
      };

      drawHeader();
      currentY = 25;

      // Sub-header details
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(90, 100, 110);
      doc.text('(Auto drafted from GSTR-1, GSTR-5, GSTR-6 and import data filed by suppliers)', pageWidth / 2, currentY, { align: 'center' });
      currentY += 5;

      // Taxpayer Profile Box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, currentY, contentWidth, 23, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);

      // Row 1
      doc.text('1. GSTIN:', margin + 3, currentY + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.text(gstin, margin + 22, currentY + 5.5);

      doc.setFont('helvetica', 'bold');
      doc.text('2. Legal Name:', margin + 68, currentY + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.text(legalName.length > 30 ? legalName.substring(0, 30) + '...' : legalName, margin + 92, currentY + 5.5);

      // Row 2
      doc.setFont('helvetica', 'bold');
      doc.text('3. Trade Name:', margin + 3, currentY + 12);
      doc.setFont('helvetica', 'normal');
      doc.text(tradeName.length > 28 ? tradeName.substring(0, 28) + '...' : tradeName, margin + 25, currentY + 12);

      doc.setFont('helvetica', 'bold');
      doc.text('4. Financial Year:', margin + 68, currentY + 12);
      doc.setFont('helvetica', 'normal');
      doc.text(financialYear, margin + 95, currentY + 12);

      // Row 3
      doc.setFont('helvetica', 'bold');
      doc.text('5. Tax Period:', margin + 3, currentY + 18.5);
      doc.setFont('helvetica', 'normal');
      doc.text(`${period} ${financialYear}`, margin + 25, currentY + 18.5);

      doc.setFont('helvetica', 'bold');
      doc.text('6. Date of Generation:', margin + 68, currentY + 18.5);
      doc.setFont('helvetica', 'normal');
      doc.text(getGenerationDate(), margin + 101, currentY + 18.5);

      currentY += 28;

      // Section: PART A - ITC Available
      doc.setFillColor(0, 191, 165); // Teal header
      doc.rect(margin, currentY, contentWidth, 6, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('PART A: ITC Available as on generation date', margin + 3, currentY + 4.2);
      currentY += 6;

      // Table Header
      const colW = [86, 25, 25, 25, 25]; // total 186
      const drawTableHead = (y) => {
        doc.setFillColor(235, 241, 248);
        doc.setDrawColor(203, 213, 225);
        doc.rect(margin, y, contentWidth, 7, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(30, 41, 59);

        let cx = margin;
        doc.text('Heading / Credit Category', cx + 2, y + 4.8);
        cx += colW[0];
        doc.text('Integrated (₹)', cx + colW[1] - 2, y + 4.8, { align: 'right' });
        cx += colW[1];
        doc.text('Central (₹)', cx + colW[2] - 2, y + 4.8, { align: 'right' });
        cx += colW[2];
        doc.text('State/UT (₹)', cx + colW[3] - 2, y + 4.8, { align: 'right' });
        cx += colW[3];
        doc.text('Cess (₹)', cx + colW[4] - 2, y + 4.8, { align: 'right' });
      };

      drawTableHead(currentY);
      currentY += 7;

      const partARows = [
        ['I. All other ITC - Supplies from registered persons (B2B, SEZ)', formatAmount(effectiveEligibleIgst), formatAmount(effectiveEligibleCgst), formatAmount(effectiveEligibleSgst), formatAmount(effectiveEligibleCess)],
        ['II. Inward supplies from Input Service Distributor (ISD)', '0.00', '0.00', '0.00', '0.00'],
        ['III. Inward supplies liable for reverse charge', '0.00', '0.00', '0.00', '0.00'],
        ['IV. Import of Goods from SEZ / Overseas on Bill of Entry', '0.00', '0.00', '0.00', '0.00'],
        ['V. Others (Credit Notes Net Off / Amendments)', formatAmount(effectivePartBOthersIgst), '0.00', '0.00', '0.00']
      ];

      partARows.forEach((r, idx) => {
        const bg = idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252];
        doc.setFillColor(bg[0], bg[1], bg[2]);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, contentWidth, 6, 'FD');

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(30, 41, 59);

        let cx = margin;
        doc.text(r[0], cx + 2, currentY + 4.2);
        cx += colW[0];
        doc.text(r[1], cx + colW[1] - 2, currentY + 4.2, { align: 'right' });
        cx += colW[1];
        doc.text(r[2], cx + colW[2] - 2, currentY + 4.2, { align: 'right' });
        cx += colW[2];
        doc.text(r[3], cx + colW[3] - 2, currentY + 4.2, { align: 'right' });
        cx += colW[3];
        doc.text(r[4], cx + colW[4] - 2, currentY + 4.2, { align: 'right' });

        currentY += 6;
      });

      // Part A Total
      doc.setFillColor(224, 238, 250);
      doc.setDrawColor(180, 205, 230);
      doc.rect(margin, currentY, contentWidth, 6.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);

      let cxA = margin;
      doc.text('Sub-total: Net Eligible ITC (Part A)', cxA + 2, currentY + 4.5);
      cxA += colW[0];
      doc.text(formatAmount(effectiveTotalEligibleIgst), cxA + colW[1] - 2, currentY + 4.5, { align: 'right' });
      cxA += colW[1];
      doc.text(formatAmount(effectiveEligibleCgst), cxA + colW[2] - 2, currentY + 4.5, { align: 'right' });
      cxA += colW[2];
      doc.text(formatAmount(effectiveEligibleSgst), cxA + colW[3] - 2, currentY + 4.5, { align: 'right' });
      cxA += colW[3];
      doc.text(formatAmount(effectiveEligibleCess), cxA + colW[4] - 2, currentY + 4.5, { align: 'right' });

      currentY += 10;

      // Section: PART B - ITC Not Available
      doc.setFillColor(239, 68, 68); // Red header
      doc.rect(margin, currentY, contentWidth, 6, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('PART B: ITC Not Available (Ineligible / Rejected Invoices)', margin + 3, currentY + 4.2);
      currentY += 6;

      drawTableHead(currentY);
      currentY += 7;

      const partBRows = [
        ['I. All other ITC - Supplies from registered persons (Ineligible / Rejected)', formatAmount(effectiveIneligibleIgst), formatAmount(effectiveIneligibleCgst), formatAmount(effectiveIneligibleSgst), formatAmount(effectiveIneligibleCess)],
        ['II. Inward supplies from Input Service Distributor (ISD)', '0.00', '0.00', '0.00', '0.00']
      ];

      partBRows.forEach((r, idx) => {
        const bg = idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252];
        doc.setFillColor(bg[0], bg[1], bg[2]);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, contentWidth, 6, 'FD');

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(30, 41, 59);

        let cx = margin;
        doc.text(r[0], cx + 2, currentY + 4.2);
        cx += colW[0];
        doc.text(r[1], cx + colW[1] - 2, currentY + 4.2, { align: 'right' });
        cx += colW[1];
        doc.text(r[2], cx + colW[2] - 2, currentY + 4.2, { align: 'right' });
        cx += colW[2];
        doc.text(r[3], cx + colW[3] - 2, currentY + 4.2, { align: 'right' });
        cx += colW[3];
        doc.text(r[4], cx + colW[4] - 2, currentY + 4.2, { align: 'right' });

        currentY += 6;
      });

      // Part B Total
      doc.setFillColor(254, 242, 242);
      doc.setDrawColor(254, 202, 202);
      doc.rect(margin, currentY, contentWidth, 6.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(153, 27, 27);

      let cxB = margin;
      doc.text('Sub-total: Ineligible ITC (Part B)', cxB + 2, currentY + 4.5);
      cxB += colW[0];
      doc.text(formatAmount(effectiveIneligibleIgst), cxB + colW[1] - 2, currentY + 4.5, { align: 'right' });
      cxB += colW[1];
      doc.text(formatAmount(effectiveIneligibleCgst), cxB + colW[2] - 2, currentY + 4.5, { align: 'right' });
      cxB += colW[2];
      doc.text(formatAmount(effectiveIneligibleSgst), cxB + colW[3] - 2, currentY + 4.5, { align: 'right' });
      cxB += colW[3];
      doc.text(formatAmount(effectiveIneligibleCess), cxB + colW[4] - 2, currentY + 4.5, { align: 'right' });

      currentY += 10;

      // Section: B2B Invoices Itemized Details
      if (invoicesData && invoicesData.length > 0) {
        const invCols = [8, 34, 42, 26, 18, 20, 20, 18]; // total 186

        const drawInvoiceTableHeader = (y) => {
          doc.setFillColor(32, 73, 130);
          doc.rect(margin, y, contentWidth, 6, 'F');
          doc.setTextColor(255, 255, 255);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.text(`DETAILS OF INWARD SUPPLIES (B2B INVOICES) - Total: ${invoicesData.length} records`, margin + 3, y + 4.2);

          y += 6;
          doc.setFillColor(235, 241, 248);
          doc.setDrawColor(203, 213, 225);
          doc.rect(margin, y, contentWidth, 6.5, 'FD');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7);
          doc.setTextColor(30, 41, 59);

          let cx = margin;
          doc.text('#', cx + 2, y + 4.5);
          cx += invCols[0];
          doc.text('Supplier GSTIN', cx + 2, y + 4.5);
          cx += invCols[1];
          doc.text('Supplier Name', cx + 2, y + 4.5);
          cx += invCols[2];
          doc.text('Invoice No', cx + 2, y + 4.5);
          cx += invCols[3];
          doc.text('Date', cx + 2, y + 4.5);
          cx += invCols[4];
          doc.text('Value (₹)', cx + invCols[5] - 2, y + 4.5, { align: 'right' });
          cx += invCols[5];
          doc.text('IGST (₹)', cx + invCols[6] - 2, y + 4.5, { align: 'right' });
          cx += invCols[6];
          doc.text('CGST/SGST (₹)', cx + invCols[7] - 2, y + 4.5, { align: 'right' });

          return y + 6.5;
        };

        if (currentY > 210) {
          doc.addPage();
          drawHeader();
          currentY = 26;
        }

        currentY = drawInvoiceTableHeader(currentY);

        invoicesData.forEach((inv, index) => {
          if (currentY > 275) {
            doc.addPage();
            drawHeader();
            currentY = drawInvoiceTableHeader(24);
          }

          const bg = index % 2 === 0 ? [255, 255, 255] : [248, 250, 252];
          doc.setFillColor(bg[0], bg[1], bg[2]);
          doc.setDrawColor(226, 232, 240);
          doc.rect(margin, currentY, contentWidth, 5.5, 'FD');

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.5);
          doc.setTextColor(30, 41, 59);

          let cx = margin;
          doc.text(String(inv.sNo || index + 1), cx + 2, currentY + 3.8);
          cx += invCols[0];
          doc.text(String(inv.gstin || ''), cx + 2, currentY + 3.8);
          cx += invCols[1];
          const nameStr = String(inv.name || 'Supplier');
          doc.text(nameStr.length > 24 ? nameStr.substring(0, 24) + '...' : nameStr, cx + 2, currentY + 3.8);
          cx += invCols[2];
          const invNoStr = String(inv.invNo || '');
          doc.text(invNoStr.length > 16 ? invNoStr.substring(0, 16) + '...' : invNoStr, cx + 2, currentY + 3.8);
          cx += invCols[3];
          doc.text(String(inv.date || ''), cx + 2, currentY + 3.8);
          cx += invCols[4];
          doc.text(formatAmount(inv.val), cx + invCols[5] - 2, currentY + 3.8, { align: 'right' });
          cx += invCols[5];
          doc.text(formatAmount(inv.igst), cx + invCols[6] - 2, currentY + 3.8, { align: 'right' });
          cx += invCols[6];
          const taxCgSg = Number(inv.cgst || 0) > 0 ? formatAmount(inv.cgst) : '0.00';
          doc.text(taxCgSg, cx + invCols[7] - 2, currentY + 3.8, { align: 'right' });

          currentY += 5.5;
        });
      }

      // Add page numbers on all pages
      const totalPages = doc.internal.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        addFooter(p, totalPages);
      }

      doc.save(`GSTR2B_Summary_${gstin}_${period}_${financialYear}.pdf`);
    } catch (err) {
      console.error('Error generating GSTR-2B PDF:', err);
      alert('Failed to generate GSTR-2B PDF. Please try again.');
    }
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Top Breadcrumb & Language Bar */}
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
            <span style={{ color: '#334155', fontWeight: 600 }}>GSTR-2B</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', fontSize: '13px' }}>
            <Globe size={15} color="#475569" />
            <span>English</span>
          </div>
        </div>

        {/* Requirement 1: Statutory Lock Banner when GSTR-3B is filed for this period */}
        {isLocked && (
          <div style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FCA5A5',
            borderRadius: '4px',
            padding: '14px 20px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            color: '#991B1B',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            <div style={{
              backgroundColor: '#DC2626',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Lock size={18} color="#FFFFFF" />
            </div>
            <div style={{ flex: 1, lineHeight: 1.45 }}>
              <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '2px', color: '#991B1B' }}>
                FORM GSTR-2B Locked ({period} {financialYear})
              </div>
              <div style={{ fontSize: '12.5px', color: '#7F1D1D' }}>
                FORM GSTR-3B for tax period <strong>{period} {financialYear}</strong> has been successfully filed and completely set off. As per GST statutory provisions, FORM GSTR-2B for this tax period is automatically locked to prevent further changes, modifications, or re-computation.
              </div>
            </div>
            <span style={{
              backgroundColor: '#DC2626',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              flexShrink: 0
            }}>
              LOCKED
            </span>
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
          marginBottom: '10px'
        }}>
          <h2 style={{
            fontSize: '15px',
            fontWeight: 700,
            margin: 0,
            color: '#FFFFFF',
            letterSpacing: '0.2px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>GSTR-2B- AUTO-DRAFTED ITC STATEMENT</span>
            {isLocked && (
              <span style={{
                backgroundColor: 'rgba(0,0,0,0.2)',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <Lock size={11} /> LOCKED
              </span>
            )}
          </h2>
          <div>
            <ChevronUp size={20} color="#FFFFFF" style={{ cursor: 'pointer' }} />
          </div>
        </div>

        {/* Taxpayer Details Header Strip matching Image 3 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          padding: '14px 20px',
          marginBottom: '20px',
          borderRadius: '2px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '10px 24px',
            fontSize: '12.5px',
            color: '#1E293B'
          }}>
            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>GSTIN- </span>
                <span>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Financial Year - </span>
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
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>Trade Name - </span>
                <span>{tradeName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Generation date - </span>
                <span>{isUncomputedGstr2b ? '' : getGenerationDate()}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '6px' }}>
                <span style={{ fontWeight: 600 }}>Status - </span>
                {isLocked ? (
                  <span style={{ color: '#DC2626', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Lock size={12} color="#DC2626" /> Locked (GSTR-3B Filed)
                  </span>
                ) : (
                  <span style={{ color: '#16A34A', fontWeight: 600 }}>Active</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Tabs Row: SUMMARY / ALL TABLES / View Advisory */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #E2E8F0',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              type="button"
              onClick={() => setMainTab('SUMMARY')}
              style={{
                backgroundColor: mainTab === 'SUMMARY' ? '#FFFFFF' : 'transparent',
                color: mainTab === 'SUMMARY' ? '#0F172A' : '#64748B',
                border: mainTab === 'SUMMARY' ? '1px solid #CBD5E1' : 'none',
                borderBottom: mainTab === 'SUMMARY' ? '2px solid #FFFFFF' : 'none',
                marginBottom: '-2px',
                padding: '9px 24px',
                fontSize: '13px',
                fontWeight: 700,
                borderRadius: '4px 4px 0 0',
                cursor: 'pointer'
              }}
            >
              SUMMARY
            </button>
            <button
              type="button"
              onClick={() => setMainTab('ALL_TABLES')}
              style={{
                backgroundColor: mainTab === 'ALL_TABLES' ? '#FFFFFF' : 'transparent',
                color: mainTab === 'ALL_TABLES' ? '#0F172A' : '#64748B',
                border: mainTab === 'ALL_TABLES' ? '1px solid #CBD5E1' : 'none',
                borderBottom: mainTab === 'ALL_TABLES' ? '2px solid #FFFFFF' : 'none',
                marginBottom: '-2px',
                padding: '9px 24px',
                fontSize: '13px',
                fontWeight: 700,
                borderRadius: '4px 4px 0 0',
                cursor: 'pointer'
              }}
            >
              ALL TABLES
            </button>
          </div>

          <div>
            <span 
              onClick={() => setShowAdvisoryModal(true)}
              style={{
                fontSize: '12.5px',
                color: '#2563EB',
                cursor: 'pointer',
                fontWeight: 500,
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              View Advisory
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: SUMMARY TAB (Image 2 for Quarter 2; Images 1, 3 & 5 for Quarter 1) */}
        {/* ========================================================================= */}
        {mainTab === 'SUMMARY' && (
          isUncomputedGstr2b ? (
            <div>
              {/* Error Box matching Image 2 */}
              <div style={{
                backgroundColor: '#FDE8E8',
                border: '1px solid #FCD4D4',
                borderRadius: '3px',
                padding: '24px 28px',
                marginBottom: '35px',
                color: '#991B1B',
                fontSize: '13px',
                lineHeight: '1.65'
              }}>
                <div style={{ fontWeight: 700, fontSize: '14.5px', marginBottom: '14px', color: '#991B1B' }}>
                  Error!
                </div>
                <p style={{ margin: '0 0 16px 0', color: '#991B1B' }}>
                  GSTR-2B could not be generated by the System. Kindly compute your GSTR 2B manually by clicking Compute GSTR-2B button available at IMS Dashboard{' '}
                  <span 
                    onClick={onOpenIms}
                    style={{ cursor: 'pointer', fontWeight: 600, textDecoration: 'underline' }}
                    title="Open IMS Dashboard"
                  >
                    [Services &gt;&gt; Returns &gt;&gt; Invoice Management System (IMS) Dashboard &gt;&gt; Inward Supplies section]
                  </span>
                </p>
                <div style={{ fontWeight: 600, marginBottom: '10px', color: '#991B1B' }}>
                  Attention: System will not generate GSTR 2B for the current return period in any one of the following circumstances:
                </div>
                <div style={{ paddingLeft: '20px', color: '#991B1B' }}>
                  <div style={{ marginBottom: '4px' }}>i. There are no records to generate GSTR 2B for the current return period</div>
                  <div style={{ paddingLeft: '16px', margin: '3px 0' }}>Or</div>
                  <div style={{ marginBottom: '4px' }}>ii. GSTR 3B of last return period is not filed till GSTR 2B generation date of current return period</div>
                  <div style={{ paddingLeft: '16px', margin: '3px 0' }}>Or</div>
                  <div>iii. You are a QRMP taxpayer and current return period is not a quarter ending month</div>
                </div>

                <div style={{ marginTop: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={async () => {
                      if (isLocked) {
                        alert('GSTR-2B is locked because GSTR-3B for this return period has already been filed.');
                        return;
                      }
                      markGstr2bComputed(period, gstin);
                      setComputedStatus(true);
                      await fetchReconciliation();
                      setComputedData(getGstr2bComputedData(period, gstin));
                    }}
                    style={{
                      backgroundColor: isLocked ? '#94A3B8' : '#204982',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '9px 22px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: isLocked ? 'not-allowed' : 'pointer',
                      letterSpacing: '0.3px',
                      textTransform: 'uppercase',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      opacity: isLocked ? 0.85 : 1
                    }}
                    title={isLocked ? 'GSTR-2B is locked because GSTR-3B has already been filed for this period.' : undefined}
                  >
                    {isLocked && <Lock size={14} />}
                    {isLocked ? 'GSTR-2B LOCKED (3B FILED)' : `COMPUTE GSTR-2B (${period.toUpperCase()} ${financialYear.split('-')[0]})`}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenIms}
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#1E427B',
                      border: '1px solid #1E427B',
                      borderRadius: '3px',
                      padding: '9px 20px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    Go to IMS Dashboard &gt;&gt;
                  </button>
                </div>
              </div>

              {/* Bottom Right BACK TO DASHBOARD Button matching Image 2 */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={onBack}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    border: '1px solid #CBD5E1',
                    padding: '8px 24px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    letterSpacing: '0.2px'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
                >
                  BACK TO DASHBOARD
                </button>
              </div>
            </div>
          ) : (
          <div>
            {/* Sub-tabs: ITC available / ITC Not Available / ITC Reversal / ITC Rejected */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {/* 1. ITC available (Image 3) */}
                <button
                  type="button"
                  onClick={() => setSummarySubTab('itc_available')}
                  style={{
                    backgroundColor: summarySubTab === 'itc_available' ? '#00BFA5' : '#FFFFFF',
                    color: summarySubTab === 'itc_available' ? '#FFFFFF' : '#0284C7',
                    border: '1px solid ' + (summarySubTab === 'itc_available' ? '#00BFA5' : '#CBD5E1'),
                    padding: '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '3px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  ITC available
                </button>

                {/* 2. ITC Not Available (Image 5) */}
                <button
                  type="button"
                  onClick={() => setSummarySubTab('itc_not_available')}
                  style={{
                    backgroundColor: summarySubTab === 'itc_not_available' ? '#E57373' : '#FFFFFF',
                    color: summarySubTab === 'itc_not_available' ? '#FFFFFF' : '#0284C7',
                    border: summarySubTab === 'itc_not_available' ? '2px solid #2563EB' : '1px solid #CBD5E1',
                    padding: summarySubTab === 'itc_not_available' ? '7px 17px' : '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '3px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  ITC Not Available
                </button>

                {/* 3. ITC Reversal (Image 1) */}
                <button
                  type="button"
                  onClick={() => {
                    setSummarySubTab('itc_reversal');
                    setShowReversalNotice(true);
                  }}
                  style={{
                    backgroundColor: summarySubTab === 'itc_reversal' ? '#E57373' : '#FFFFFF',
                    color: summarySubTab === 'itc_reversal' ? '#FFFFFF' : '#0284C7',
                    border: summarySubTab === 'itc_reversal' ? '2px solid #2563EB' : '1px solid #CBD5E1',
                    padding: summarySubTab === 'itc_reversal' ? '7px 17px' : '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '3px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  ITC Reversal
                </button>

                {/* 4. ITC Rejected (Image 2) */}
                <button
                  type="button"
                  onClick={() => setSummarySubTab('itc_rejected')}
                  style={{
                    backgroundColor: summarySubTab === 'itc_rejected' ? '#E57373' : '#FFFFFF',
                    color: summarySubTab === 'itc_rejected' ? '#FFFFFF' : '#0284C7',
                    border: summarySubTab === 'itc_rejected' ? '2px solid #2563EB' : '1px solid #CBD5E1',
                    padding: summarySubTab === 'itc_rejected' ? '7px 17px' : '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '3px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  ITC Rejected
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '6px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>HELP</span>
                  <span style={{ fontSize: '13px' }}>?</span>
                </button>
              </div>
            </div>

            {/* Notification Banner for ITC Reversal (Image 1) */}
            {summarySubTab === 'itc_reversal' && showReversalNotice && (
              <div style={{
                backgroundColor: '#CEE9F7',
                border: '1px solid #BAE6FD',
                padding: '9px 16px',
                borderRadius: '3px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#075985',
                fontSize: '12.5px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Info size={16} color="#0284C7" />
                  <span>Data will be available in GSTR-2B of September month.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReversalNotice(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#075985',
                    cursor: 'pointer',
                    fontSize: '14px',
                    lineHeight: 1,
                    padding: '2px'
                  }}
                  title="Dismiss notice"
                >
                  ✕
                </button>
              </div>
            )}

            {/* SUMMARY TABLE: ITC available, ITC Not Available, ITC Reversal, or ITC Rejected */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflowX: 'auto',
              marginBottom: '24px'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', minWidth: '900px' }}>
                <thead>
                  <tr style={{
                    backgroundColor: summarySubTab === 'itc_available' ? '#D1FAE5' : '#FEE2E2',
                    color: '#1E293B',
                    borderBottom: '1px solid #CBD5E1'
                  }}>
                    <th style={{ padding: '10px 12px', textAlign: 'center', width: '60px', fontWeight: 700 }}>S.NO.</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>
                      Heading{' '}
                      <span 
                        onClick={handleToggleExpandAll}
                        style={{ color: '#2563EB', cursor: 'pointer', fontWeight: 600, fontSize: '12px', marginLeft: '6px' }}
                      >
                        [Expand All ∨]
                      </span>
                    </th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', width: '120px', fontWeight: 700 }}>GSTR-3B table</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', width: '130px', fontWeight: 700 }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', width: '130px', fontWeight: 700 }}>Central Tax (₹)</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', width: '130px', fontWeight: 700 }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', width: '110px', fontWeight: 700 }}>Cess (₹)</th>
                  </tr>
                </thead>

                <tbody>
                  {/* ========================================================================= */}
                  {/* 1 & 2: ITC AVAILABLE (Image 3) & ITC NOT AVAILABLE (Image 5) */}
                  {/* ========================================================================= */}
                  {(summarySubTab === 'itc_available' || summarySubTab === 'itc_not_available') && (
                    <>
                      {/* PART A HEADER ROW */}
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontWeight: 700 }}>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}>Part A</td>
                        <td colSpan={6} style={{ padding: '8px 12px', color: '#1E293B' }}>
                          {summarySubTab === 'itc_not_available'
                            ? 'ITC Not Available'
                            : 'ITC Available - Credit may be claimed in relevant headings in GSTR-3B'}
                        </td>
                      </tr>

                      {/* PART A - ROW I: All other ITC */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600 }}>I</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span 
                              onClick={() => toggleRow('all_other')}
                              style={{ cursor: 'pointer', fontWeight: 600, color: '#1E293B' }}
                            >
                              All other ITC - Supplies from registered persons
                            </span>
                            <span 
                              onClick={() => toggleRow('all_other')}
                              style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                            >
                              {expandedRows['all_other'] ? (
                                <ChevronUp size={15} color="#1E293B" />
                              ) : (
                                <ChevronDown size={15} color="#2563EB" />
                              )}
                            </span>
                            {summarySubTab === 'itc_available' && (
                              <span 
                                onClick={() => onOpenIms ? onOpenIms() : setMainTab('ALL_TABLES')}
                                style={{ color: '#2563EB', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}
                              >
                                (IMS)
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <span>{summarySubTab === 'itc_not_available' ? '4(D)(2)' : '4(A)(5)'}</span>
                            <Info size={13} color="#64748B" />
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>
                          {summarySubTab === 'itc_available' 
                            ? formatAmount(effectiveEligibleIgst)
                            : formatAmount(effectiveIneligibleIgst)}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>
                          {summarySubTab === 'itc_available' 
                            ? formatAmount(effectiveEligibleCgst)
                            : formatAmount(effectiveIneligibleCgst)}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>
                          {summarySubTab === 'itc_available' 
                            ? formatAmount(effectiveEligibleSgst)
                            : formatAmount(effectiveIneligibleSgst)}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>
                          {summarySubTab === 'itc_available'
                            ? formatAmount(effectiveEligibleCess)
                            : formatAmount(effectiveIneligibleCess)}
                        </td>
                      </tr>

                      {/* Expandable sub-breakdown for All other ITC matching reference image */}
                      {expandedRows['all_other'] && (
                        <>
                          {renderSubRow('B2B - Invoices   - IMS', '', summarySubTab === 'itc_available' ? b2bInvoicesTot : { igst: effectiveIneligibleIgst, cgst: effectiveIneligibleCgst, sgst: effectiveIneligibleSgst, cess: effectiveIneligibleCess })}
                          {renderSubRow('B2B - Debit notes   - IMS', '', b2bDebitNotesTot)}
                          {renderSubRow('ECO - Documents   - IMS', '', ecoDocsTot)}
                          {renderSubRow('B2B - Invoices (Amendment)   - IMS', '', b2bAmendTot)}
                          {renderSubRow('B2B - Debit notes (Amendment)   - IMS', '', b2bDebitNotesAmendTot)}
                          {renderSubRow('ECO - Documents (Amendment)   - IMS', '', ecoDocsAmendTot)}
                        </>
                      )}

                      {/* PART A - ROW II: Inward Supplies from ISD */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600 }}>II</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span 
                              onClick={() => toggleRow('isd')}
                              style={{ cursor: 'pointer', fontWeight: 600, color: '#1E293B' }}
                            >
                              Inward Supplies from ISD
                            </span>
                            <span 
                              onClick={() => toggleRow('isd')}
                              style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                            >
                              {expandedRows['isd'] ? (
                                <ChevronUp size={15} color="#1E293B" />
                              ) : (
                                <ChevronDown size={15} color="#2563EB" />
                              )}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <span>{summarySubTab === 'itc_not_available' ? '4(D)(2)' : '4(A)(4)'}</span>
                            <Info size={13} color="#64748B" />
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentIsdIgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentIsdCgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentIsdSgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentIsdCess)}</td>
                      </tr>

                      {/* Expandable sub-breakdown for ISD matching reference image */}
                      {expandedRows['isd'] && (
                        <>
                          {renderSubRow('ISD - Invoices', '', isdInvoicesTot)}
                          {renderSubRow('ISD - Invoices (Amendment)', '', isdAmendTot)}
                        </>
                      )}

                      {/* PART A - ROW III: Reverse charge */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600 }}>III</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span 
                              onClick={() => toggleRow('rcm')}
                              style={{ cursor: 'pointer', fontWeight: 600, color: '#1E293B' }}
                            >
                              Inward Supplies liable for reverse charge
                            </span>
                            <span 
                              onClick={() => toggleRow('rcm')}
                              style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                            >
                              {expandedRows['rcm'] ? (
                                <ChevronUp size={15} color="#1E293B" />
                              ) : (
                                <ChevronDown size={15} color="#2563EB" />
                              )}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <div style={{ fontSize: '11px', lineHeight: 1.2 }}>
                              <div>3.1(d)</div>
                              <div>{summarySubTab === 'itc_not_available' ? '4(D)(2)' : '4(A)(3)'}</div>
                            </div>
                            <Info size={13} color="#64748B" />
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentRcmIgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentRcmCgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentRcmSgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentRcmCess)}</td>
                      </tr>

                      {/* Expandable sub-breakdown for RCM matching reference image */}
                      {expandedRows['rcm'] && (
                        <>
                          {renderSubRow('B2B - Invoices', '', rcmB2bTot)}
                          {renderSubRow('B2B - Debit notes', '', rcmDnTot)}
                          {renderSubRow('B2B - Invoices (Amendment)', '', rcmB2bAmendTot)}
                          {renderSubRow('B2B - Debit notes (Amendment)', '', rcmDnAmendTot)}
                        </>
                      )}

                      {/* PART A - ROW IV: Import of Goods */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600 }}>IV</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span 
                              onClick={() => toggleRow('import')}
                              style={{ cursor: 'pointer', fontWeight: 600, color: '#1E293B' }}
                            >
                              Import of Goods
                            </span>
                            <span 
                              onClick={() => toggleRow('import')}
                              style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                            >
                              {expandedRows['import'] ? (
                                <ChevronUp size={15} color="#1E293B" />
                              ) : (
                                <ChevronDown size={15} color="#2563EB" />
                              )}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <span>{summarySubTab === 'itc_not_available' ? '4(D)(2)' : '4(A)(1)'}</span>
                            <Info size={13} color="#64748B" />
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentImportIgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentImportCgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentImportSgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentImportCess)}</td>
                      </tr>

                      {/* Expandable sub-breakdown for Import of Goods matching reference image */}
                      {expandedRows['import'] && (
                        <>
                          {renderSubRow('IMPG - Import of goods from overseas', '', impgOverseasTot)}
                          {renderSubRow('IMPG (Amendment)', '', impgOverseasAmendTot)}
                          {renderSubRow('IMPGSEZ - Import of goods from SEZ', '', impgSezTot)}
                          {renderSubRow('IMPGSEZ (Amendment)', '', impgSezAmendTot)}
                        </>
                      )}

                      {/* PART B HEADER ROW */}
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontWeight: 700 }}>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}>Part B</td>
                        <td colSpan={6} style={{ padding: '8px 12px', color: '#1E293B' }}>
                          {summarySubTab === 'itc_not_available'
                            ? 'ITC Not Available - Credit notes should be net off against relevant ITC available headings in GSTR-3B'
                            : 'ITC Available - Credit notes should be net off against relevant ITC available headings in GSTR-3B'}
                        </td>
                      </tr>

                      {/* PART B - ROW I: Others */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600 }}>I</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span 
                              onClick={() => toggleRow('others')}
                              style={{ cursor: 'pointer', fontWeight: 600, color: '#1E293B' }}
                            >
                              Others
                            </span>
                            <span 
                              onClick={() => toggleRow('others')}
                              style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                            >
                              {expandedRows['others'] ? (
                                <ChevronUp size={15} color="#1E293B" />
                              ) : (
                                <ChevronDown size={15} color="#2563EB" />
                              )}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <span>4(A)</span>
                            <Info size={13} color="#64748B" />
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>
                          {summarySubTab === 'itc_available' ? formatAmount(parentPartBOthersIgst) : '0.00'}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentPartBOthersCgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentPartBOthersSgst)}</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(parentPartBOthersCess)}</td>
                      </tr>

                      {/* Expandable sub-breakdown for Part B Others matching reference image */}
                      {expandedRows['others'] && (
                        <>
                          {renderSubRow('B2B - Credit notes   - IMS', '4(A)(5)', b2bCreditNotesTot)}
                          {renderSubRow('B2B - Credit notes (Amendment)   - IMS', '4(A)(5)', b2bCreditNotesAmendTot)}
                          {renderSubRow('B2B - Credit notes (Reverse charge)', '3.1(d)\n4(A)(3)', rcmCreditNotesTot)}
                          {renderSubRow('B2B - Credit notes (Reverse charge) (Amendment)', '3.1(d)\n4(A)(3)', rcmCreditNotesAmendTot)}
                          {renderSubRow('ISD - Credit notes', '4(A)(4)', isdCreditNotesTot)}
                          {renderSubRow('ISD - Credit notes (Amendment)', '4(A)(4)', isdCreditNotesAmendTot)}
                        </>
                      )}
                    </>
                  )}

                  {/* ========================================================================= */}
                  {/* 3: ITC REVERSAL (Image 1) */}
                  {/* ========================================================================= */}
                  {summarySubTab === 'itc_reversal' && (
                    <>
                      {/* Part A Header */}
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontWeight: 700 }}>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}>Part A</td>
                        <td colSpan={6} style={{ padding: '8px 12px', color: '#1E293B' }}>
                          ITC Reversed - Others
                        </td>
                      </tr>

                      {/* Part A - Row I: ITC Reversal on account of Rule 37A */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>I</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>ITC Reversal on account of Rule 37A</span>
                            <ChevronDown 
                              size={15} 
                              color="#2563EB" 
                              style={{ cursor: 'pointer', transform: expandedRows['rule_37a'] ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}
                              onClick={() => toggleRow('rule_37a')}
                            />
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <span>4(B)(2)</span>
                            <Info size={13} color="#64748B" />
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                      </tr>

                      {expandedRows['rule_37a'] && (
                        <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #E2E8F0', fontSize: '11.5px' }}>
                          <td></td>
                          <td colSpan={6} style={{ padding: '8px 18px', color: '#64748B' }}>
                            &bull; Reversal under Rule 37A (tax payment default by supplier beyond specified date): No records reported for this period.
                          </td>
                        </tr>
                      )}
                    </>
                  )}

                  {/* ========================================================================= */}
                  {/* 4: ITC REJECTED (Image 2) */}
                  {/* ========================================================================= */}
                  {summarySubTab === 'itc_rejected' && (
                    <>
                      {/* Part A Header */}
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontWeight: 700 }}>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}>Part A</td>
                        <td colSpan={6} style={{ padding: '8px 12px', color: '#1E293B' }}>
                          ITC Rejected
                        </td>
                      </tr>

                      {/* Part A - Row I: All other ITC - Supplies from registered persons */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>I</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>All other ITC - Supplies from registered persons</span>
                            <ChevronDown 
                              size={15} 
                              color="#2563EB" 
                              style={{ cursor: 'pointer', transform: expandedRows['rej_all_other'] ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}
                              onClick={() => toggleRow('rej_all_other')}
                            />
                            <span 
                              onClick={() => onOpenIms ? onOpenIms() : setMainTab('ALL_TABLES')}
                              style={{ color: '#2563EB', cursor: 'pointer', fontWeight: 500 }}
                            >
                              (IMS)
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center', color: '#334155', fontWeight: 600 }}>
                          NA
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                          {formatAmount(effectiveIneligibleIgst)}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                          {formatAmount(effectiveIneligibleCgst)}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                          {formatAmount(effectiveIneligibleSgst)}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                          {formatAmount(effectiveIneligibleCess)}
                        </td>
                      </tr>

                      {expandedRows['rej_all_other'] && (
                        <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #E2E8F0', fontSize: '11.5px' }}>
                          <td></td>
                          <td colSpan={6} style={{ padding: '8px 18px', color: '#64748B' }}>
                            &bull; Records rejected on Invoice Management System (IMS): {reconData?.rejectedRecords ?? (computedData?.rejectedCount || 0)} rejected invoice{(reconData?.rejectedRecords ?? computedData?.rejectedCount) === 1 ? '' : 's'}.
                          </td>
                        </tr>
                      )}

                      {/* Part A - Row II: Inward Supplies from ISD */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>II</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>Inward Supplies from ISD</span>
                            <ChevronDown 
                              size={15} 
                              color="#2563EB" 
                              style={{ cursor: 'pointer', transform: expandedRows['rej_isd'] ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}
                              onClick={() => toggleRow('rej_isd')}
                            />
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center', color: '#334155', fontWeight: 600 }}>
                          NA
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                      </tr>

                      {expandedRows['rej_isd'] && (
                        <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #E2E8F0', fontSize: '11.5px' }}>
                          <td></td>
                          <td colSpan={6} style={{ padding: '8px 18px', color: '#64748B' }}>
                            &bull; ISD distributed records rejected: 0 records.
                          </td>
                        </tr>
                      )}

                      {/* Part B Header */}
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontWeight: 700 }}>
                        <td style={{ padding: '8px 12px', textAlign: 'center' }}>Part B</td>
                        <td colSpan={6} style={{ padding: '8px 12px', color: '#1E293B' }}>
                          Rejected Records - Credit Notes rejected on IMS Dashboard
                        </td>
                      </tr>

                      {/* Part B - Row I: Others */}
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>I</td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>Others</span>
                            <ChevronDown 
                              size={15} 
                              color="#2563EB" 
                              style={{ cursor: 'pointer', transform: expandedRows['rej_others'] ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}
                              onClick={() => toggleRow('rej_others')}
                            />
                            <span 
                              onClick={() => onOpenIms ? onOpenIms() : setMainTab('ALL_TABLES')}
                              style={{ color: '#2563EB', cursor: 'pointer', fontWeight: 500 }}
                            >
                              (IMS)
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center', color: '#334155', fontWeight: 600 }}>
                          NA
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                        <td style={{ padding: '10px 12px', textAlign: 'right' }}>0.00</td>
                      </tr>

                      {expandedRows['rej_others'] && (
                        <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #E2E8F0', fontSize: '11.5px' }}>
                          <td></td>
                          <td colSpan={6} style={{ padding: '8px 18px', color: '#64748B' }}>
                            &bull; Credit notes rejected on IMS dashboard: 0 records.
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            {/* ACTION BUTTONS AT BOTTOM OF SUMMARY (matching Image 1) */}
            <div style={{
              display: 'flex',
              justify: 'space-between',
              alignItems: 'flex-start',
              gap: '16px',
              marginTop: '16px',
              paddingTop: '4px',
              flexWrap: 'wrap'
            }}>
              {/* Left Side: BACK TO DASHBOARD Button */}
              <div>
                <button
                  type="button"
                  onClick={onBack}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    border: '1px solid #94A3B8',
                    padding: '8px 24px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
                >
                  BACK TO DASHBOARD
                </button>
              </div>

              {/* Right Side: 2x2 Grid of dark blue buttons matching Image 1 */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'auto auto',
                gap: '10px 14px',
                alignItems: 'center'
              }}>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 18px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    textAlign: 'center'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                >
                  DOWNLOAD GSTR-2B SUMMARY (PDF)
                </button>

                <button
                  type="button"
                  onClick={handleDownloadExcel}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 18px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    textAlign: 'center'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                >
                  DOWNLOAD GSTR-2B DETAILS (EXCEL)
                </button>

                <button
                  type="button"
                  onClick={onOpenGstr3b}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 18px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    textAlign: 'center'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                >
                  OPEN GSTR-3B
                </button>

                <button
                  type="button"
                  onClick={onOpenIms}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 18px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    textAlign: 'center'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                >
                  OPEN IMS DASHBOARD
                </button>
              </div>
            </div>

          </div>
        )
      )}

        {/* ========================================================================= */}
        {/* VIEW 2: ALL TABLES TAB (Image 4) */}
        {/* ========================================================================= */}
        {mainTab === 'ALL_TABLES' && (
          <div>
            
            {/* Top Table Select Bar matching Images 2-4 */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '16px',
              flexWrap: 'wrap',
              position: 'relative'
            }}>
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setShowTableSelectDropdown(prev => !prev)}
                  style={{
                    backgroundColor: '#2570B0',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 20px',
                    fontSize: '14.5px',
                    fontWeight: 700,
                    borderRadius: '4px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D5C92'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2570B0'}
                >
                  <span>Select table to view details</span>
                  <ChevronDown size={18} strokeWidth={2.5} />
                </button>

                {showTableSelectDropdown && (
                  <>
                    <div 
                      onClick={() => setShowTableSelectDropdown(false)}
                      style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 999
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      marginTop: '4px',
                      backgroundColor: '#FFFFFF',
                      boxShadow: '0 6px 20px rgba(0,0,0,0.16)',
                      borderRadius: '3px',
                      border: '1px solid #CBD5E1',
                      zIndex: 1000,
                      minWidth: '580px',
                      maxWidth: '750px',
                      maxHeight: '480px',
                      overflowY: 'auto',
                      padding: '8px 0'
                    }}>
                      {GSTR2B_TABLES.map(tbl => {
                        const isSelected = selectedTableCode === tbl.code;
                        return (
                          <div
                            key={tbl.code}
                            onClick={() => {
                              setSelectedTableCode(tbl.code);
                              setSelectedTableTitle(tbl.title);
                              setShowTableSelectDropdown(false);
                              fetchBackendInvoices(tbl.code);
                              setCurrentPage(1);
                            }}
                            style={{
                              padding: '6px 18px',
                              fontSize: '13.5px',
                              color: '#0070BA',
                              fontWeight: 500,
                              lineHeight: 1.45,
                              cursor: 'pointer',
                              backgroundColor: isSelected ? '#F0F9FF' : '#FFFFFF',
                              textDecoration: 'none'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.textDecoration = 'underline';
                              e.currentTarget.style.backgroundColor = '#F8FAFC';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.textDecoration = 'none';
                              e.currentTarget.style.backgroundColor = isSelected ? '#F0F9FF' : '#FFFFFF';
                            }}
                          >
                            {tbl.title}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <div style={{
                backgroundColor: '#CEE9F7',
                border: '1px solid #BAE6FD',
                padding: '8px 16px',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#075985',
                borderRadius: '2px',
                flex: 1
              }}>
                {selectedTableTitle}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '7px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>HELP</span>
                  <span style={{ fontSize: '13px' }}>?</span>
                </button>
              </div>
            </div>

            {/* Sub-navigation pills & Download Excel matching Images 2-4 */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '14px',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setAllTablesSubTab('supplier')}
                  style={{
                    backgroundColor: allTablesSubTab === 'supplier' ? '#26A69A' : '#FFFFFF',
                    color: allTablesSubTab === 'supplier' ? '#FFFFFF' : '#0284C7',
                    border: '1px solid ' + (allTablesSubTab === 'supplier' ? '#26A69A' : '#CBD5E1'),
                    padding: '7px 18px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '3px',
                    cursor: 'pointer'
                  }}
                >
                  Supplier wise details
                </button>

                <button
                  type="button"
                  onClick={() => setAllTablesSubTab('document')}
                  style={{
                    backgroundColor: allTablesSubTab === 'document' ? '#26A69A' : '#FFFFFF',
                    color: allTablesSubTab === 'document' ? '#FFFFFF' : '#0284C7',
                    border: '1px solid ' + (allTablesSubTab === 'document' ? '#26A69A' : '#CBD5E1'),
                    padding: '7px 18px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '3px',
                    cursor: 'pointer'
                  }}
                >
                  Document details
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleDownloadExcel}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#0284C7',
                    fontSize: '13px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: 'pointer'
                  }}
                >
                  <span>Download Excel</span>
                  <Download size={14} />
                </button>
              </div>
            </div>

            {/* Table Filters & Search Row matching Image 2 */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#1E293B', fontWeight: 600 }}>
                  <span>Display/Hide Columns:</span>
                  <select style={{ border: '1px solid #CBD5E1', borderRadius: '2px', padding: '4px 8px', fontSize: '12px' }}>
                    <option>+3</option>
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#1E293B', fontWeight: 600 }}>
                  <span>Records Per Page:</span>
                  <select 
                    value={recordsPerPage}
                    onChange={(e) => {
                      setRecordsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    style={{ border: '1px solid #CBD5E1', borderRadius: '2px', padding: '4px 8px', fontSize: '12px' }}
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                </div>

                <div>
                  <button
                    type="button"
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      padding: '4px 12px',
                      fontSize: '12px',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <span>Apply filter</span>
                    <Filter size={12} />
                  </button>
                </div>
              </div>

              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    padding: '5px 28px 5px 10px',
                    fontSize: '12.5px',
                    width: '190px',
                    outline: 'none'
                  }}
                />
                <Search size={14} color="#94A3B8" style={{ position: 'absolute', right: '8px', top: '8px' }} />
              </div>
            </div>

            {/* TAB VIEW 1: Document Details - 21-Column Table matching Images 2, 3, 4 */}
            {allTablesSubTab === 'document' && (
              <div style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                overflowX: 'auto',
                marginBottom: '16px',
                maxWidth: '100%'
              }}>
                <table style={{ width: '100%', minWidth: '2200px', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#BDD8EC', color: '#0F172A', borderBottom: '1px solid #94A3B8' }}>
                      <th style={{ padding: '9px 8px', textAlign: 'center', width: '50px', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>S.NO.</th>
                      <th style={{ padding: '9px 8px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span>GSTIN of supplier</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span>Trade/legal name</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span>Invoice number</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>Invoice type</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>Invoice Date</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                          <span>Invoice Value (₹)</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span>Place of supply</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>Supply Attract Reverse Charge</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                          <span>Total Taxable Value (₹)</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                          <span>Integrated Tax (₹)</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                          <span>Central Tax (₹)</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                          <span>State/UT Tax (₹)</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                          <span>Cess (₹)</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>GSTR-1/IFF/GSTR-1A/GSTR-5 Period</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>GSTR-1/IFF/GSTR-1A/GSTR-5 Filing Date</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>ITC Availability</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>Reason</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>Source</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>IRN</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                      <th style={{ padding: '9px 8px', textAlign: 'center', fontWeight: 700, whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                          <span>IRN date</span>
                          <ChevronUp size={13} />
                        </div>
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {displayedInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={21} style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                          No records found for this table.
                        </td>
                      </tr>
                    ) : (
                      displayedInvoices.map((inv) => (
                        <tr 
                          key={inv.sNo + '-' + (inv.invNo || '')}
                          style={{
                            backgroundColor: '#FFFFFF',
                            borderBottom: '1px solid #E2E8F0'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
                        >
                          <td style={{ padding: '8px 8px', textAlign: 'center', fontWeight: 500, borderRight: '1px solid #E2E8F0' }}>
                            {inv.sNo}
                          </td>
                          <td style={{ padding: '8px 8px', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.gstin}
                          </td>
                          <td style={{ padding: '8px 8px', color: '#1E293B', fontWeight: 500, borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.name}
                          </td>
                          <td style={{ padding: '8px 8px', color: '#1E293B', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <span style={{ fontWeight: 600 }}>{inv.invNo}</span>
                              <ChevronDown size={13} color="#0284C7" style={{ cursor: 'pointer' }} />
                            </div>
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.type || 'Regular'}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.date}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'right', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {formatAmount(inv.val)}
                          </td>
                          <td style={{ padding: '8px 8px', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.pos || 'Andhra Pradesh'}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.reverseCharge || 'No'}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'right', color: '#1E293B', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {formatAmount(inv.taxableVal)}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'right', color: '#1E293B', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {formatAmount(inv.igst)}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'right', color: '#1E293B', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {formatAmount(inv.cgst)}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'right', color: '#1E293B', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {formatAmount(inv.sgst)}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'right', color: '#1E293B', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {formatAmount(inv.cess)}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.returnPeriodStr || "Sep'26"}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {resolveFilingDate(inv)}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.itcAvailable || 'Yes'}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.reason || ''}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {resolveSource(inv)}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {inv.irn || ''}
                          </td>
                          <td style={{ padding: '8px 8px', textAlign: 'center', color: '#334155', whiteSpace: 'nowrap' }}>
                            {inv.irnDate || ''}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB VIEW 2: Supplier Wise Details */}
            {allTablesSubTab === 'supplier' && (
              <div style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                overflowX: 'auto',
                marginBottom: '16px'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#BDD8EC', color: '#0F172A', borderBottom: '1px solid #94A3B8' }}>
                      <th style={{ padding: '9px 10px', textAlign: 'center', width: '50px', fontWeight: 700 }}>S.NO.</th>
                      <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700 }}>GSTIN of supplier</th>
                      <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700 }}>Trade/legal name</th>
                      <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700 }}>Invoice Count</th>
                      <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700 }}>Total Invoice Value (₹)</th>
                      <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700 }}>Total Taxable Value (₹)</th>
                      <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700 }}>Integrated Tax (₹)</th>
                      <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700 }}>Central Tax (₹)</th>
                      <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700 }}>State/UT Tax (₹)</th>
                      <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700 }}>Cess (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {supplierWiseData.length === 0 ? (
                      <tr>
                        <td colSpan={10} style={{ padding: '24px', textAlign: 'center', color: '#64748B' }}>
                          No records found.
                        </td>
                      </tr>
                    ) : (
                      supplierWiseData.map((sup, idx) => (
                        <tr 
                          key={sup.gstin}
                          style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
                        >
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>{idx + 1}</td>
                          <td style={{ padding: '8px 10px', fontWeight: 600, color: '#1E293B' }}>{sup.gstin}</td>
                          <td style={{ padding: '8px 10px', fontWeight: 500, color: '#1E293B' }}>{sup.name}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 600, color: '#0284C7' }}>{sup.invoiceCount}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(sup.totalVal)}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(sup.taxableVal)}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(sup.igst)}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(sup.cgst)}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(sup.sgst)}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(sup.cess)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination & Back to Summary matching Image 2, 3, 4 */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              paddingTop: '6px'
            }}>
              {/* Pagination */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}>
                <span 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  style={{
                    color: currentPage > 1 ? '#0284C7' : '#94A3B8',
                    cursor: currentPage > 1 ? 'pointer' : 'default',
                    userSelect: 'none'
                  }}
                >
                  &laquo; Previous
                </span>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(pageNum => (
                  <span 
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    style={{
                      backgroundColor: currentPage === pageNum ? '#0284C7' : 'transparent',
                      color: currentPage === pageNum ? '#FFFFFF' : '#0284C7',
                      padding: '2px 8px',
                      borderRadius: '2px',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: 'pointer',
                      userSelect: 'none'
                    }}
                  >
                    {pageNum}
                  </span>
                ))}

                <span 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  style={{
                    color: currentPage < totalPages ? '#0284C7' : '#94A3B8',
                    cursor: currentPage < totalPages ? 'pointer' : 'default',
                    userSelect: 'none'
                  }}
                >
                  Next &raquo;
                </span>
              </div>

              {/* Back to Summary Button */}
              <div>
                <button
                  type="button"
                  onClick={() => setMainTab('SUMMARY')}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#334155',
                    border: '1px solid #CBD5E1',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 500,
                    borderRadius: '4px',
                    cursor: 'pointer',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
                >
                  Back to Summary
                </button>
              </div>
            </div>

          </div>
        )}

      </div>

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
              GSTR-2B Advisory for Taxpayers
            </h3>
            <p style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5, margin: '0 0 16px 0' }}>
              Form GSTR-2B is a static monthly auto-drafted ITC statement generated on the 14th of every month. It categorizes eligible ITC under Part A and ineligible ITC under Part B based on supplier filings up to the due date.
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
              GSTR-2B Help & Guidance
            </h3>
            <ul style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.6, paddingLeft: '20px', margin: '0 0 16px 0' }}>
              <li><strong>SUMMARY:</strong> Summarizes total available and non-available ITC for auto-population into Form GSTR-3B.</li>
              <li><strong>ALL TABLES:</strong> Lists detailed B2B invoices received from registered suppliers with invoice numbers, dates, and values.</li>
              <li>Credit notes are netted off under Part B.</li>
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
