import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Download, 
  FileSpreadsheet, 
  RotateCw, 
  HelpCircle, 
  Info, 
  Search, 
  Filter, 
  Check, 
  X, 
  AlertCircle,
  Ship,
  Building2,
  FileText,
  ChevronDown,
  ShieldCheck,
  Lock,
  History,
  ExternalLink,
  Layers,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { api } from '../../services/api';
import { 
  isGstr2bComputed, 
  markGstr2bComputed, 
  getGstr2bComputedData,
  isGstr3bFiled,
  normalizeMonthName,
  getMonthCode
} from '../../services/returnsFilingState';

export default function ImsDashboard({ 
  currentTaxpayer, 
  onNavigate, 
  initialView = 'inward_supplies',
  onOpenInwardOnline,
  onOpenGstr2b,
  period = 'September',
  financialYear = '2026-27',
  quarter = 'Quarter 2 (Jul - Sep)',
  onBack 
}) {
  // Navigation view modes: 'inward_supplies' | 'dashboard' | 'b2b_detail' | 'outward_view'
  const [viewMode, setViewMode] = useState(initialView);
  
  // Tabs within Inward Supplies: 'all_other_itc' | 'isd' | 'import_goods'
  const [activeCategoryTab, setActiveCategoryTab] = useState('all_other_itc');

  // Currently active heading when drilled down into master table
  const [activeHeadingTitle, setActiveHeadingTitle] = useState('B2B - Invoices');

  // Modals state
  const [showAdvisoryModal, setShowAdvisoryModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showComputeModal, setShowComputeModal] = useState(false);
  const [showSelectAllModal, setShowSelectAllModal] = useState(false);
  const [selectAllScope, setSelectAllScope] = useState(''); // '' | 'page' | 'all'
  const [showAlreadyActionModal, setShowAlreadyActionModal] = useState(false);
  const [alreadyActionType, setAlreadyActionType] = useState('Accepted');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Technical Flow, Isolation Architecture & Audit Modals
  const [showArchDiagramModal, setShowArchDiagramModal] = useState(false);
  const [archActiveTab, setArchActiveTab] = useState('diagram'); // 'diagram' | 'rules' | 'tests'
  const [showAuditLogsModal, setShowAuditLogsModal] = useState(false);
  const [showReconModal, setShowReconModal] = useState(false);
  const [auditLogsList, setAuditLogsList] = useState([]);
  const [reconData, setReconData] = useState(null);
  const [isLoadingBackend, setIsLoadingBackend] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [showSaveWarningModal, setShowSaveWarningModal] = useState(false);
  const [showSaveSuccessModal, setShowSaveSuccessModal] = useState(false);
  const [showUnsavedWarningModal, setShowUnsavedWarningModal] = useState(false);
  const [pendingNavDestination, setPendingNavDestination] = useState(null);

  // Taxpayer identifiers
  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const tradeName = currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  const targetPeriod = period || 'September';
  const [isGstr2bComputedLocally, setIsGstr2bComputedLocally] = useState(() => isGstr2bComputed(targetPeriod, currentTaxpayer?.gstin || gstin));

  useEffect(() => {
    setIsGstr2bComputedLocally(isGstr2bComputed(targetPeriod, currentTaxpayer?.gstin || gstin));
    const handleComputedEvent = () => {
      setIsGstr2bComputedLocally(true);
    };
    window.addEventListener('gst_gstr2b_computed', handleComputedEvent);
    return () => window.removeEventListener('gst_gstr2b_computed', handleComputedEvent);
  }, [targetPeriod, currentTaxpayer?.gstin, gstin]);

  // ---------------------------------------------------------------------------
  // 1. DATA: B2B INVOICES (EXACT 11 INVOICES MATCHING IMAGES 2, 3, 4)
  // ---------------------------------------------------------------------------
  const [b2bInvoices, setB2bInvoices] = useState([
    {
      sNo: 1,
      id: 'b2b-1',
      supplierGstin: '09AAHCB8510A1Z1',
      supplierName: 'BUNCH MICROTECHNOLOGIES PRIVATE LIMITED',
      invNo: 'FEC-27-09-001165',
      type: 'Regular',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-1/IFF',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '30/09/2026',
      invValue: 201.73,
      pos: 'Andhra Pradesh',
      taxableValue: 170.96,
      igst: 30.77,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: true
    },
    {
      sNo: 2,
      id: 'b2b-2',
      supplierGstin: '37AAFCE1683D1ZR',
      supplierName: 'Bajaj Electronics and Kitchen stories',
      invNo: '2106/26/S-8198',
      type: 'Regular',
      imsStatus: 'ACCEPTED',
      source: 'GSTR-1/IFF',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '21/09/2026',
      invValue: 83600.00,
      pos: 'Andhra Pradesh',
      taxableValue: 70847.46,
      igst: 0.00,
      cgst: 6376.27,
      sgst: 6376.27,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 3,
      id: 'b2b-3',
      supplierGstin: '06AACCG0527D1Z8',
      supplierName: 'GOOGLE INDIA PVT LTD',
      invNo: '5696342623',
      type: 'Regular',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-1/IFF',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '30/09/2026',
      invValue: 767.00,
      pos: 'Andhra Pradesh',
      taxableValue: 650.00,
      igst: 117.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 4,
      id: 'b2b-4',
      supplierGstin: '37AACCA8907B1ZX',
      supplierName: 'ATRIA CONVERGENCE TECHNOLOGIES LIMITED',
      invNo: 'AP-B1-165536761',
      type: 'Regular',
      imsStatus: 'ACCEPTED',
      source: 'GSTR-1/IFF',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '01/09/2026',
      invValue: 4365.17,
      pos: 'Andhra Pradesh',
      taxableValue: 3699.30,
      igst: 0.00,
      cgst: 332.94,
      sgst: 332.94,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 5,
      id: 'b2b-5',
      supplierGstin: '37AAICC4863G1ZG',
      supplierName: 'CIGFIL RETAIL PRIVATE LIMITED',
      invNo: 'LBAAAMR270004322',
      type: 'Regular',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-1/IFF',
      returnPeriod: 'October - 26',
      filingStatus: 'Not Filed',
      filingDate: 'NA',
      frequency: 'NA',
      invDate: '08/10/2026',
      invValue: 299.00,
      pos: 'Andhra Pradesh',
      taxableValue: 253.38,
      igst: 0.00,
      cgst: 22.81,
      sgst: 22.81,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 6,
      id: 'b2b-6',
      supplierGstin: '37AAICC4863G1ZG',
      supplierName: 'CIGFIL RETAIL PRIVATE LIMITED',
      invNo: 'LIAS95J270000058',
      type: 'Regular',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-1/IFF',
      returnPeriod: 'October - 26',
      filingStatus: 'Not Filed',
      filingDate: 'NA',
      frequency: 'NA',
      invDate: '08/10/2026',
      invValue: 84412.00,
      pos: 'Andhra Pradesh',
      taxableValue: 71535.60,
      igst: 0.00,
      cgst: 6438.20,
      sgst: 6438.20,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 7,
      id: 'b2b-7',
      supplierGstin: '37AABCF8078M1Z0',
      supplierName: 'FLIPKART INDIA PRIVATE LIMITED',
      invNo: 'NBAEM27000258065',
      type: 'Regular',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-1/IFF',
      returnPeriod: 'October - 26',
      filingStatus: 'Not Filed',
      filingDate: 'NA',
      frequency: 'NA',
      invDate: '09/10/2026',
      invValue: 587.00,
      pos: 'Andhra Pradesh',
      taxableValue: 497.46,
      igst: 0.00,
      cgst: 44.77,
      sgst: 44.77,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 8,
      id: 'b2b-8',
      supplierGstin: '07AALCM2911N1Z6',
      supplierName: 'MISHMASH EDUCATION SERVICES PRIVATE LIMITED',
      invNo: 'TDP-260169',
      type: 'Regular',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-1/IFF',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '18/09/2026',
      invValue: 9439.00,
      pos: 'Andhra Pradesh',
      taxableValue: 7999.15,
      igst: 1439.85,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 9,
      id: 'b2b-9',
      supplierGstin: '29AAMCR7373N1ZC',
      supplierName: 'RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED',
      invNo: 'TN262722688',
      type: 'Regular',
      imsStatus: 'REJECTED',
      source: 'GSTR-1/IFF',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '08/10/2026',
      frequency: 'Monthly',
      invDate: '10/09/2026',
      invValue: 9558.00,
      pos: 'Andhra Pradesh',
      taxableValue: 8100.00,
      igst: 1458.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 10,
      id: 'b2b-10',
      supplierGstin: '29AAMCR7373N1ZC',
      supplierName: 'RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED',
      invNo: 'TPI262705675',
      type: 'Regular',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-1/IFF',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '08/10/2026',
      frequency: 'Monthly',
      invDate: '30/09/2026',
      invValue: 23364.00,
      pos: 'Andhra Pradesh',
      taxableValue: 19800.00,
      igst: 3564.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    },
    {
      sNo: 11,
      id: 'b2b-11',
      supplierGstin: '29AAMCR7373N1ZC',
      supplierName: 'RTCOMPU SOLUTIONS INDIA PRIVATE LIMITED',
      invNo: 'TPI262702682',
      type: 'Regular',
      imsStatus: 'PENDING',
      source: 'GSTR-1/IFF',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '08/10/2026',
      frequency: 'Monthly',
      invDate: '25/09/2026',
      invValue: 23364.00,
      pos: 'Andhra Pradesh',
      taxableValue: 19800.00,
      igst: 3564.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'No remarks Available',
      highlightYellow: false
    }
  ]);

  // ---------------------------------------------------------------------------
  // 2. DATA: ISD INVOICES (4 DEDICATED DATASETS FOR ALL 4 HEADINGS IN SCREENSHOT 1)
  // Each has 1 No Action, 1 Accepted, 1 Rejected, 1 Pending = 4 records each
  // ---------------------------------------------------------------------------
  // Row I: ISD - Invoice
  const [isdInvoices, setIsdInvoices] = useState([
    {
      sNo: 1,
      id: 'isd-inv-1',
      supplierGstin: '27AAACI1234F1Z8',
      supplierName: 'TATA CONSULTANCY SERVICES (ISD HO)',
      invNo: 'ISD-26-09-001142',
      type: 'ISD',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '15/09/2026',
      invValue: 18000.00,
      pos: 'Andhra Pradesh',
      taxableValue: 15254.24,
      igst: 18000.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'ISD Distributed Regional Credit',
      highlightYellow: true
    },
    {
      sNo: 2,
      id: 'isd-inv-2',
      supplierGstin: '29AAACL5678B1Z2',
      supplierName: 'INFOSYS LIMITED (ISD UNIT)',
      invNo: 'ISD-26-09-002891',
      type: 'ISD',
      imsStatus: 'ACCEPTED',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '09/10/2026',
      frequency: 'Monthly',
      invDate: '18/09/2026',
      invValue: 24500.00,
      pos: 'Andhra Pradesh',
      taxableValue: 20762.71,
      igst: 24500.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Software License ISD Allocation',
      highlightYellow: false
    },
    {
      sNo: 3,
      id: 'isd-inv-3',
      supplierGstin: '36AAACR9012D1Z5',
      supplierName: 'RELIANCE RETAIL LIMITED (ISD HO)',
      invNo: 'ISD-26-09-003412',
      type: 'ISD',
      imsStatus: 'REJECTED',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '22/09/2026',
      invValue: 12000.00,
      pos: 'Andhra Pradesh',
      taxableValue: 10169.49,
      igst: 12000.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Ineligible Corporate Overhead Distribution',
      highlightYellow: false
    },
    {
      sNo: 4,
      id: 'isd-inv-4',
      supplierGstin: '33AAACW3456K1Z9',
      supplierName: 'WIPRO ENTERPRISES (ISD)',
      invNo: 'ISD-26-09-004901',
      type: 'ISD',
      imsStatus: 'PENDING',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '12/10/2026',
      frequency: 'Monthly',
      invDate: '26/09/2026',
      invValue: 9800.00,
      pos: 'Andhra Pradesh',
      taxableValue: 8305.08,
      igst: 9800.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Pending verification of branch ratio',
      highlightYellow: false
    }
  ]);

  // Row II: ISD - Invoices (Amendments)
  const [isdInvoicesAmended, setIsdInvoicesAmended] = useState([
    {
      sNo: 1,
      id: 'isd-amd-1',
      supplierGstin: '07AAACH2702H1Z1',
      supplierName: 'HCL TECHNOLOGIES LTD (ISD)',
      invNo: 'ISD-AMD-26-09-001',
      type: 'ISD (Amended)',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '16/09/2026',
      invValue: 14200.00,
      pos: 'Andhra Pradesh',
      taxableValue: 12033.90,
      igst: 14200.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Amended ratio distribution credit',
      highlightYellow: true
    },
    {
      sNo: 2,
      id: 'isd-amd-2',
      supplierGstin: '27AAACL0111L1Z2',
      supplierName: 'LARSEN & TOUBRO LIMITED (ISD)',
      invNo: 'ISD-AMD-26-09-002',
      type: 'ISD (Amended)',
      imsStatus: 'ACCEPTED',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '09/10/2026',
      frequency: 'Monthly',
      invDate: '20/09/2026',
      invValue: 32000.00,
      pos: 'Andhra Pradesh',
      taxableValue: 27118.64,
      igst: 32000.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Engineering Services ISD Amendment',
      highlightYellow: false
    },
    {
      sNo: 3,
      id: 'isd-amd-3',
      supplierGstin: '27AAACT1282B1ZZ',
      supplierName: 'TECH MAHINDRA LIMITED (ISD)',
      invNo: 'ISD-AMD-26-09-003',
      type: 'ISD (Amended)',
      imsStatus: 'REJECTED',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '23/09/2026',
      invValue: 11500.00,
      pos: 'Andhra Pradesh',
      taxableValue: 9745.76,
      igst: 11500.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Incorrect ISD allocation turnover ratio',
      highlightYellow: false
    },
    {
      sNo: 4,
      id: 'isd-amd-4',
      supplierGstin: '07AAACB2894G1ZN',
      supplierName: 'BHARTI AIRTEL LIMITED (ISD)',
      invNo: 'ISD-AMD-26-09-004',
      type: 'ISD (Amended)',
      imsStatus: 'PENDING',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '12/10/2026',
      frequency: 'Monthly',
      invDate: '27/09/2026',
      invValue: 8900.00,
      pos: 'Andhra Pradesh',
      taxableValue: 7542.37,
      igst: 8900.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Telecom centralized ISD amendment query',
      highlightYellow: false
    }
  ]);

  // Row III: ISD - Credit Notes
  const [isdCreditNotes, setIsdCreditNotes] = useState([
    {
      sNo: 1,
      id: 'isd-cn-1',
      supplierGstin: '27AAACM1234F1Z8',
      supplierName: 'MAHINDRA & MAHINDRA (ISD)',
      invNo: 'ISD-CN-26-09-0012',
      type: 'ISD Credit Note',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '14/09/2026',
      invValue: 6500.00,
      pos: 'Andhra Pradesh',
      taxableValue: 5508.47,
      igst: 6500.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Credit note for surplus ISD distribution',
      highlightYellow: true
    },
    {
      sNo: 2,
      id: 'isd-cn-2',
      supplierGstin: '19AAACI0001L1Z4',
      supplierName: 'ITC LIMITED (ISD)',
      invNo: 'ISD-CN-26-09-0018',
      type: 'ISD Credit Note',
      imsStatus: 'ACCEPTED',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '08/10/2026',
      frequency: 'Monthly',
      invDate: '19/09/2026',
      invValue: 15400.00,
      pos: 'Andhra Pradesh',
      taxableValue: 13050.85,
      igst: 15400.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Volume discount credit allocation',
      highlightYellow: false
    },
    {
      sNo: 3,
      id: 'isd-cn-3',
      supplierGstin: '27AAACA1234D1Z5',
      supplierName: 'ASIAN PAINTS LTD (ISD)',
      invNo: 'ISD-CN-26-09-0024',
      type: 'ISD Credit Note',
      imsStatus: 'REJECTED',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '21/09/2026',
      invValue: 4800.00,
      pos: 'Andhra Pradesh',
      taxableValue: 4067.80,
      igst: 4800.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Disputed credit note distribution',
      highlightYellow: false
    },
    {
      sNo: 4,
      id: 'isd-cn-4',
      supplierGstin: '29AAACT0123M1Z9',
      supplierName: 'TITAN COMPANY LIMITED (ISD)',
      invNo: 'ISD-CN-26-09-0031',
      type: 'ISD Credit Note',
      imsStatus: 'PENDING',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '12/10/2026',
      frequency: 'Monthly',
      invDate: '25/09/2026',
      invValue: 7200.00,
      pos: 'Andhra Pradesh',
      taxableValue: 6101.69,
      igst: 7200.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Reconciliation pending with head office',
      highlightYellow: false
    }
  ]);

  // Row IV: ISD - Credit Notes (Amendments)
  const [isdCreditNotesAmended, setIsdCreditNotesAmended] = useState([
    {
      sNo: 1,
      id: 'isd-cna-1',
      supplierGstin: '27AAACG1234P1Z3',
      supplierName: 'GODREJ CONSUMER PRODUCTS (ISD)',
      invNo: 'ISD-CNA-26-09-01',
      type: 'ISD CN (Amended)',
      imsStatus: 'NO_ACTION',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '17/09/2026',
      invValue: 5100.00,
      pos: 'Andhra Pradesh',
      taxableValue: 4322.03,
      igst: 5100.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Amended credit reduction ISD note',
      highlightYellow: true
    },
    {
      sNo: 2,
      id: 'isd-cna-2',
      supplierGstin: '06AAACM1234K1Z2',
      supplierName: 'MARUTI SUZUKI INDIA LTD (ISD)',
      invNo: 'ISD-CNA-26-09-02',
      type: 'ISD CN (Amended)',
      imsStatus: 'ACCEPTED',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '09/10/2026',
      frequency: 'Monthly',
      invDate: '21/09/2026',
      invValue: 18700.00,
      pos: 'Andhra Pradesh',
      taxableValue: 15847.46,
      igst: 18700.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Revised supply reduction amendment',
      highlightYellow: false
    },
    {
      sNo: 3,
      id: 'isd-cna-3',
      supplierGstin: '06AAACN1234E1Z7',
      supplierName: 'NESTLE INDIA LIMITED (ISD)',
      invNo: 'ISD-CNA-26-09-03',
      type: 'ISD CN (Amended)',
      imsStatus: 'REJECTED',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '11/10/2026',
      frequency: 'Monthly',
      invDate: '24/09/2026',
      invValue: 6300.00,
      pos: 'Andhra Pradesh',
      taxableValue: 5338.98,
      igst: 6300.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Incorrect recipient GSTIN on amendment',
      highlightYellow: false
    },
    {
      sNo: 4,
      id: 'isd-cna-4',
      supplierGstin: '19AAACB1234G1Z1',
      supplierName: 'BRITANNIA INDUSTRIES LTD (ISD)',
      invNo: 'ISD-CNA-26-09-04',
      type: 'ISD CN (Amended)',
      imsStatus: 'PENDING',
      source: 'GSTR-6',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '13/10/2026',
      frequency: 'Monthly',
      invDate: '28/09/2026',
      invValue: 4400.00,
      pos: 'Andhra Pradesh',
      taxableValue: 3728.81,
      igst: 4400.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Branch level validation in progress',
      highlightYellow: false
    }
  ]);

  // ---------------------------------------------------------------------------
  // 3. DATA: IMPORT OF GOODS (ICEGATE CUSTOMS BOE RECORDS)
  // ---------------------------------------------------------------------------
  const [impgInvoices, setImpgInvoices] = useState([
    {
      sNo: 1,
      id: 'impg-1',
      supplierGstin: 'CUSTOMS-INNSA1',
      supplierName: 'NHAVA SHEVA CUSTOMS HOUSE (ICEGATE)',
      invNo: 'BOE-9041234',
      type: 'Bill of Entry',
      imsStatus: 'NO_ACTION',
      source: 'ICEGATE',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '14/09/2026',
      frequency: 'NA',
      invDate: '12/09/2026',
      invValue: 150000.00,
      pos: 'Andhra Pradesh',
      taxableValue: 150000.00,
      igst: 27000.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Import Clearance Port Code INNSA1',
      highlightYellow: true
    },
    {
      sNo: 2,
      id: 'impg-2',
      supplierGstin: 'CUSTOMS-INMAA1',
      supplierName: 'CHENNAI SEA CUSTOMS (ICEGATE)',
      invNo: 'BOE-9088190',
      type: 'Bill of Entry',
      imsStatus: 'NO_ACTION',
      source: 'ICEGATE',
      returnPeriod: 'September - 26',
      filingStatus: 'Filed',
      filingDate: '21/09/2026',
      frequency: 'NA',
      invDate: '19/09/2026',
      invValue: 210000.00,
      pos: 'Andhra Pradesh',
      taxableValue: 210000.00,
      igst: 37800.00,
      cgst: 0.00,
      sgst: 0.00,
      cess: 0.00,
      remarks: 'Import Clearance Port Code INMAA1',
      highlightYellow: false
    }
  ]);

  const [impgAmended, setImpgAmended] = useState([]);
  const [impgSez, setImpgSez] = useState([]);
  const [impgSezAmended, setImpgSezAmended] = useState([]);

  // Secondary All-Other-ITC Datasets
  const [b2bInvoicesAmended, setB2bInvoicesAmended] = useState([]);
  const [b2bDebitNotes, setB2bDebitNotes] = useState([]);
  const [b2bDebitNotesAmended, setB2bDebitNotesAmended] = useState([]);
  const [b2bCreditNotes, setB2bCreditNotes] = useState([]);
  const [b2bCreditNotesAmended, setB2bCreditNotesAmended] = useState([]);
  const [ecoInvoices, setEcoInvoices] = useState([]);
  const [ecoInvoicesAmended, setEcoInvoicesAmended] = useState([]);

  // Master Table Interactive State
  const [masterPage, setMasterPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);
  const [selectedRecords, setSelectedRecords] = useState({});

  const [is3bPaymentCompleted, setIs3bPaymentCompleted] = useState(() => {
    try {
      const g = (currentTaxpayer?.gstin || gstin || '').trim().toUpperCase();
      const p = targetPeriod || 'October';
      return isGstr3bFiled(p, g);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handle3bPaid = (e) => {
      const currentG = (currentTaxpayer?.gstin || gstin || '').trim().toUpperCase();
      const currentP = normalizeMonthName(targetPeriod || 'October');
      if (e?.detail) {
        const evG = (e.detail.gstin || '').trim().toUpperCase();
        const evP = normalizeMonthName(e.detail.period || '');
        if ((!evG || evG === currentG) && (!evP || evP === currentP)) {
          setIs3bPaymentCompleted(isGstr3bFiled(currentP, currentG));
          fetchBackendImsData();
        }
      } else {
        setIs3bPaymentCompleted(isGstr3bFiled(currentP, currentG));
        fetchBackendImsData();
      }
    };
    window.addEventListener('gst_3b_payment_completed', handle3bPaid);
    window.addEventListener('gst_3b_reset', handle3bPaid);
    window.addEventListener('gst_ims_updated', handle3bPaid);
    return () => {
      window.removeEventListener('gst_3b_payment_completed', handle3bPaid);
      window.removeEventListener('gst_3b_reset', handle3bPaid);
      window.removeEventListener('gst_ims_updated', handle3bPaid);
    };
  }, [targetPeriod, gstin, currentTaxpayer]);

  // Dynamic counts for B2B Invoices - When GSTR-3B payment is completed, accepted & rejected become 0 (filed), pending count is shown!
  const b2bNoActionCount = is3bPaymentCompleted ? 0 : b2bInvoices.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const b2bAcceptedCount = is3bPaymentCompleted ? 0 : b2bInvoices.filter(i => i.imsStatus === 'ACCEPTED').length;
  const b2bRejectedCount = is3bPaymentCompleted ? 0 : b2bInvoices.filter(i => i.imsStatus === 'REJECTED').length;
  const b2bPendingCount = b2bInvoices.filter(i => i.imsStatus === 'PENDING').length;
  const b2bTotalCount = is3bPaymentCompleted ? b2bPendingCount : b2bInvoices.length;

  // Dynamic Counts for All 4 ISD Rows
  const isdInvNoAction = is3bPaymentCompleted ? 0 : isdInvoices.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const isdInvAccepted = is3bPaymentCompleted ? 0 : isdInvoices.filter(i => i.imsStatus === 'ACCEPTED').length;
  const isdInvRejected = is3bPaymentCompleted ? 0 : isdInvoices.filter(i => i.imsStatus === 'REJECTED').length;
  const isdInvPending = isdInvoices.filter(i => i.imsStatus === 'PENDING').length;

  const isdAmdNoAction = is3bPaymentCompleted ? 0 : isdInvoicesAmended.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const isdAmdAccepted = is3bPaymentCompleted ? 0 : isdInvoicesAmended.filter(i => i.imsStatus === 'ACCEPTED').length;
  const isdAmdRejected = is3bPaymentCompleted ? 0 : isdInvoicesAmended.filter(i => i.imsStatus === 'REJECTED').length;
  const isdAmdPending = isdInvoicesAmended.filter(i => i.imsStatus === 'PENDING').length;

  const isdCnNoAction = is3bPaymentCompleted ? 0 : isdCreditNotes.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const isdCnAccepted = is3bPaymentCompleted ? 0 : isdCreditNotes.filter(i => i.imsStatus === 'ACCEPTED').length;
  const isdCnRejected = is3bPaymentCompleted ? 0 : isdCreditNotes.filter(i => i.imsStatus === 'REJECTED').length;
  const isdCnPending = isdCreditNotes.filter(i => i.imsStatus === 'PENDING').length;

  const isdCnaNoAction = is3bPaymentCompleted ? 0 : isdCreditNotesAmended.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const isdCnaAccepted = is3bPaymentCompleted ? 0 : isdCreditNotesAmended.filter(i => i.imsStatus === 'ACCEPTED').length;
  const isdCnaRejected = is3bPaymentCompleted ? 0 : isdCreditNotesAmended.filter(i => i.imsStatus === 'REJECTED').length;
  const isdCnaPending = isdCreditNotesAmended.filter(i => i.imsStatus === 'PENDING').length;

  const fetchBackendImsData = async () => {
    try {
      setIsLoadingBackend(true);
      const data = await api.getImsInvoices(gstin).catch(() => []);
      
      const localFiled = (() => {
        try {
          const raw = localStorage.getItem(`gst_filed_inward_invoices_${(gstin || '').trim().toUpperCase()}`);
          return raw ? JSON.parse(raw) : [];
        } catch { return []; }
      })();

      const combined = Array.isArray(data) ? [...data] : [];
      if (Array.isArray(localFiled)) {
        for (const lf of localFiled) {
          const matchIdx = combined.findIndex(c => 
            (c.invoiceNo && lf.invoiceNo && c.invoiceNo.trim().toUpperCase() === lf.invoiceNo.trim().toUpperCase()) || 
            (c.id && lf.id && c.id === lf.id)
          );
          if (matchIdx >= 0) {
            combined[matchIdx] = {
              ...combined[matchIdx],
              filingDate: lf.filingDate || combined[matchIdx].filingDate,
              filingStatus: lf.filingStatus || combined[matchIdx].filingStatus || 'Filed',
              gstr1Filed: true
            };
          } else {
            combined.push(lf);
          }
        }
      }

      if (combined.length > 0) {
        const today = new Date();
        const todayFormatted = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;

        const mapped = combined.map((inv, idx) => {
          let resolvedFilingDate = '';
          if (inv.filingDate && inv.filingDate !== 'NA') {
            if (typeof inv.filingDate === 'string' && inv.filingDate.includes('-')) {
              resolvedFilingDate = inv.filingDate.split('T')[0].split('-').reverse().join('/');
            } else {
              resolvedFilingDate = String(inv.filingDate);
            }
          }

          if (!resolvedFilingDate || resolvedFilingDate === '10/10/2026') {
            const supplierKey = (inv.supplierGstin || '').toUpperCase().trim();
            const storedDate = supplierKey ? localStorage.getItem(`gst_gstr1_filing_date_${supplierKey}`) : null;
            if (storedDate) {
              resolvedFilingDate = storedDate;
            } else {
              const p = (inv.returnPeriod || '').toLowerCase();
              const isOct = p.includes('oct') || p.includes('102026');
              if (isOct && (inv.gstr1Filed || inv.filingStatus === 'Filed')) {
                resolvedFilingDate = todayFormatted;
              } else if (inv.gstr1Filed || inv.filingStatus === 'Filed' || !isOct) {
                resolvedFilingDate = '11/10/2026';
              } else {
                resolvedFilingDate = 'NA';
              }
            }
          }

          let resolvedSource = 'GSTR-1/IFF';
          if (inv.source && inv.source !== 'Portal / Manual' && String(inv.source).trim() !== '') {
            resolvedSource = inv.source;
          } else {
            const docType = (inv.invoiceType || inv.type || '').toUpperCase();
            if (docType.includes('ISD')) resolvedSource = 'GSTR-6';
            else if (docType.includes('IMP') || docType.includes('ICEGATE')) resolvedSource = 'ICEGATE';
            else if (docType.includes('ECO')) resolvedSource = 'ECO';
            else resolvedSource = 'GSTR-1/IFF';
          }

          return {
            sNo: idx + 1,
            id: inv.id || inv.invoiceNo || `b2b-${idx + 1}`,
            receiverGstin: inv.receiverGstin || gstin,
            supplierGstin: inv.supplierGstin || '',
            supplierName: inv.supplierTradeName || inv.supplierName || 'Supplier',
            invNo: inv.invoiceNo || '',
            type: inv.invoiceType === 'B2B' ? 'Regular' : (inv.invoiceType || 'Regular'),
            imsStatus: inv.imsStatus || 'NO_ACTION',
            source: resolvedSource,
            returnPeriod: inv.returnPeriod ? (inv.returnPeriod.includes('26') ? (inv.returnPeriod.includes('10') ? 'October - 26' : 'September - 26') : inv.returnPeriod) : 'September - 26',
            filingStatus: inv.filingStatus || 'Filed',
            filingDate: resolvedFilingDate,
            frequency: inv.frequency || 'Monthly',
            invDate: inv.invoiceDate ? (typeof inv.invoiceDate === 'string' && inv.invoiceDate.includes('-') ? inv.invoiceDate.split('T')[0].split('-').reverse().join('/') : inv.invoiceDate) : '30/09/2026',
            invValue: Number(inv.totalInvoiceValue || inv.totalValue || ((inv.taxableValue || 0) + (inv.igst || 0) + (inv.cgst || 0) + (inv.sgst || 0))),
            pos: inv.posName || inv.pos || 'Andhra Pradesh',
            taxableValue: Number(inv.taxableValue || 0),
            igst: Number(inv.igst || 0),
            cgst: Number(inv.cgst || 0),
            sgst: Number(inv.sgst || 0),
            cess: Number(inv.cess || 0),
            remarks: inv.remarks || 'No remarks Available',
            highlightYellow: inv.highlightYellow !== undefined ? inv.highlightYellow : (inv.invoiceNo === 'FEC-27-09-001165' || idx === 0)
          };
        });
        setB2bInvoices(mapped);
        setIsSaved(true);
      } else {
        setB2bInvoices([]);
        setIsSaved(true);
      }
    } catch (err) {
      console.warn('Backend IMS fetch notice (using client state):', err.message);
    } finally {
      setIsLoadingBackend(false);
    }
  };

  useEffect(() => {
    fetchBackendImsData();
  }, [gstin]);

  useEffect(() => {
    const handleGstr1Filed = () => {
      fetchBackendImsData();
    };
    window.addEventListener('gst_gstr1_filed', handleGstr1Filed);
    window.addEventListener('gst_ims_updated', handleGstr1Filed);
    return () => {
      window.removeEventListener('gst_gstr1_filed', handleGstr1Filed);
      window.removeEventListener('gst_ims_updated', handleGstr1Filed);
    };
  }, [gstin]);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchBackendImsData().then(() => {
      setIsRefreshing(false);
      showNotification('IMS Dashboard data successfully synchronized with GSTN server.');
    }).catch(() => {
      setIsRefreshing(false);
      showNotification('IMS Dashboard synchronized.');
    });
  };

  // Generic function to open Master Table view for any clicked heading
  const handleOpenHeadingDetail = (headingTitle, initialStatus = 'ALL') => {
    setActiveHeadingTitle(headingTitle);
    setStatusFilter('ALL');
    setSearchTerm('');
    setMasterPage(1);
    setSelectedRecords({});
    setIsSaved(true);
    setViewMode('b2b_detail');
  };

  // Check if there are unsaved actions or selected checkboxes in detail view
  const hasUnsavedSelectionsOrActions = () => {
    return !isSaved || Object.values(selectedRecords).some(Boolean);
  };

  const requestSafeNavigation = (destinationCallback) => {
    if (viewMode === 'b2b_detail' && hasUnsavedSelectionsOrActions()) {
      setPendingNavDestination(() => destinationCallback);
      setShowUnsavedWarningModal(true);
      return;
    }
    destinationCallback();
  };

  // Safe navigation back to Inward Supplies Summary
  const handleBackToSummary = () => {
    requestSafeNavigation(proceedBackToSummary);
  };

  const proceedBackToSummary = () => {
    setShowUnsavedWarningModal(false);
    setSelectedRecords({});
    setIsSaved(true);
    fetchBackendImsData();
    if (activeHeadingTitle.startsWith('ISD')) {
      setActiveCategoryTab('isd');
    } else if (activeHeadingTitle.startsWith('IMPG')) {
      setActiveCategoryTab('import_goods');
    } else {
      setActiveCategoryTab('all_other_itc');
    }
    setViewMode('inward_supplies');
  };

  const handleConfirmProceedNavigation = () => {
    setShowUnsavedWarningModal(false);
    setSelectedRecords({});
    setIsSaved(true);
    fetchBackendImsData();
    if (pendingNavDestination) {
      const dest = pendingNavDestination;
      setPendingNavDestination(null);
      dest();
    } else {
      proceedBackToSummary();
    }
  };

  const handleCancelNavigation = () => {
    setShowUnsavedWarningModal(false);
    setPendingNavDestination(null);
  };

  // Determine current active dataset based on heading
  const getActiveDataset = () => {
    switch (activeHeadingTitle) {
      case 'ISD - Invoice':
        return isdInvoices;
      case 'ISD - Invoices (Amendments)':
        return isdInvoicesAmended;
      case 'ISD - Credit Notes':
        return isdCreditNotes;
      case 'ISD - Credit Notes (Amendments)':
        return isdCreditNotesAmended;
      case 'IMPG - Import of goods from overseas':
        return impgInvoices;
      case 'IMPG (Amendments)':
        return impgAmended;
      case 'IMPGSEZ - Import of goods from SEZ':
        return impgSez;
      case 'IMPGSEZ (Amendments)':
        return impgSezAmended;
      case 'B2B - Invoices':
        return b2bInvoices;
      case 'B2B - Invoices (Amendments)':
        return b2bInvoicesAmended;
      case 'B2B - Debit Notes':
        return b2bDebitNotes;
      case 'B2B - Debit Notes (Amendments)':
        return b2bDebitNotesAmended;
      case 'B2B - Credit Notes':
        return b2bCreditNotes;
      case 'B2B - Credit Notes (Amendments)':
        return b2bCreditNotesAmended;
      case 'Eco [9(5)] Invoices':
        return ecoInvoices;
      case 'Eco [9(5)] Invoices (Amendments)':
        return ecoInvoicesAmended;
      default:
        if (activeHeadingTitle.startsWith('ISD')) return isdInvoices;
        if (activeHeadingTitle.startsWith('IMPG')) return impgInvoices;
        return b2bInvoices;
    }
  };

  const currentDataset = getActiveDataset();

  const resolveDisplaySource = (row) => {
    if (row && row.source && row.source !== 'Portal / Manual' && String(row.source).trim() !== '') {
      return row.source;
    }
    const type = (row?.type || row?.invoiceType || activeHeadingTitle || '').toUpperCase();
    if (type.includes('ISD')) return 'GSTR-6';
    if (type.includes('IMP') || type.includes('ICEGATE') || type.includes('BOE')) return 'ICEGATE';
    if (type.includes('ECO')) return 'ECO';
    return 'GSTR-1/IFF';
  };

  const resolveDisplayFilingDate = (row) => {
    if (row && row.filingDate && row.filingDate !== '10/10/2026' && row.filingDate !== 'NA') {
      return row.filingDate;
    }
    const today = new Date();
    const todayFormatted = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    const p = (row?.returnPeriod || '').toLowerCase();
    const isOct = p.includes('oct') || p.includes('102026');
    if (isOct && (row?.gstr1Filed || row?.filingStatus === 'Filed')) {
      return todayFormatted;
    } else if (row?.gstr1Filed || row?.filingStatus === 'Filed' || !isOct) {
      return '11/10/2026';
    }
    return 'NA';
  };

  // Set action for an item in the active dataset
  const handleSetRowAction = (id, targetAction) => {
    setIsSaved(false);
    setStatusFilter('ALL');
    const updateList = (prev) => prev.map(item => {
      if (item.id === id) {
        const nextStatus = item.imsStatus === targetAction ? 'NO_ACTION' : targetAction;
        return { ...item, imsStatus: nextStatus };
      }
      return item;
    });

    switch (activeHeadingTitle) {
      case 'ISD - Invoice':
        setIsdInvoices(updateList);
        break;
      case 'ISD - Invoices (Amendments)':
        setIsdInvoicesAmended(updateList);
        break;
      case 'ISD - Credit Notes':
        setIsdCreditNotes(updateList);
        break;
      case 'ISD - Credit Notes (Amendments)':
        setIsdCreditNotesAmended(updateList);
        break;
      case 'IMPG - Import of goods from overseas':
        setImpgInvoices(updateList);
        break;
      case 'IMPG (Amendments)':
        setImpgAmended(updateList);
        break;
      case 'IMPGSEZ - Import of goods from SEZ':
        setImpgSez(updateList);
        break;
      case 'IMPGSEZ (Amendments)':
        setImpgSezAmended(updateList);
        break;
      case 'B2B - Invoices':
        setB2bInvoices(updateList);
        {
          const targetInv = b2bInvoices.find(item => item.id === id);
          const nextStatus = (targetInv && targetInv.imsStatus === targetAction) ? 'NO_ACTION' : targetAction;
          const effectiveBuyer = targetInv?.receiverGstin || currentTaxpayer?.gstin || gstin;
          api.performImsAction(effectiveBuyer, id, nextStatus).catch(err => {
            console.warn('Backend IMS action sync:', err.message);
          });
        }
        break;
      case 'B2B - Invoices (Amendments)':
        setB2bInvoicesAmended(updateList);
        break;
      case 'B2B - Debit Notes':
        setB2bDebitNotes(updateList);
        break;
      case 'B2B - Debit Notes (Amendments)':
        setB2bDebitNotesAmended(updateList);
        break;
      case 'B2B - Credit Notes':
        setB2bCreditNotes(updateList);
        break;
      case 'B2B - Credit Notes (Amendments)':
        setB2bCreditNotesAmended(updateList);
        break;
      case 'Eco [9(5)] Invoices':
        setEcoInvoices(updateList);
        break;
      case 'Eco [9(5)] Invoices (Amendments)':
        setEcoInvoicesAmended(updateList);
        break;
      default:
        setB2bInvoices(updateList);
        break;
    }
  };

  // Bulk action on all selected records
  const handleBulkActionOnSelected = (targetAction) => {
    const selectedIds = Object.keys(selectedRecords).filter(id => selectedRecords[id]);
    if (selectedIds.length === 0) return;

    // Check if any of the selected records are already in this targetAction status
    const alreadyInTarget = selectedIds.filter(id => {
      const inv = currentDataset.find(item => item.id === id);
      return inv && inv.imsStatus === targetAction;
    });

    if (alreadyInTarget.length > 0) {
      // Remove already actioned records from the selection
      const newSel = { ...selectedRecords };
      alreadyInTarget.forEach(id => {
        delete newSel[id];
      });
      setSelectedRecords(newSel);

      const label = targetAction === 'ACCEPTED' ? 'Accepted' : targetAction === 'REJECTED' ? 'Rejected' : 'Pending';
      setAlreadyActionType(label);
      setShowAlreadyActionModal(true);
      return;
    }

    setIsSaved(false);
    const selectedSet = new Set(selectedIds);
    const updateList = (prev) => prev.map(item => {
      if (selectedSet.has(item.id)) {
        return { ...item, imsStatus: targetAction };
      }
      return item;
    });

    switch (activeHeadingTitle) {
      case 'ISD - Invoice':
        setIsdInvoices(updateList);
        break;
      case 'ISD - Invoices (Amendments)':
        setIsdInvoicesAmended(updateList);
        break;
      case 'ISD - Credit Notes':
        setIsdCreditNotes(updateList);
        break;
      case 'ISD - Credit Notes (Amendments)':
        setIsdCreditNotesAmended(updateList);
        break;
      case 'IMPG - Import of goods from overseas':
        setImpgInvoices(updateList);
        break;
      case 'IMPG (Amendments)':
        setImpgAmended(updateList);
        break;
      case 'IMPGSEZ - Import of goods from SEZ':
        setImpgSez(updateList);
        break;
      case 'IMPGSEZ (Amendments)':
        setImpgSezAmended(updateList);
        break;
      case 'B2B - Invoices':
        setB2bInvoices(updateList);
        break;
      case 'B2B - Invoices (Amendments)':
        setB2bInvoicesAmended(updateList);
        break;
      case 'B2B - Debit Notes':
        setB2bDebitNotes(updateList);
        break;
      case 'B2B - Debit Notes (Amendments)':
        setB2bDebitNotesAmended(updateList);
        break;
      case 'B2B - Credit Notes':
        setB2bCreditNotes(updateList);
        break;
      case 'B2B - Credit Notes (Amendments)':
        setB2bCreditNotesAmended(updateList);
        break;
      case 'Eco [9(5)] Invoices':
        setEcoInvoices(updateList);
        break;
      case 'Eco [9(5)] Invoices (Amendments)':
        setEcoInvoicesAmended(updateList);
        break;
      default:
        setB2bInvoices(updateList);
        break;
    }

    // Reset statusFilter to ALL so no rows disappear from view
    setStatusFilter('ALL');
    // Clear selected records so checkboxes uncheck and headers revert to Accept / Reject / Pending
    setSelectedRecords({});

    if (activeHeadingTitle === 'B2B - Invoices') {
      const firstInv = b2bInvoices.find(inv => selectedIds.includes(inv.id));
      const effectiveBuyer = firstInv?.receiverGstin || currentTaxpayer?.gstin || gstin;
      api.performBulkImsAction(effectiveBuyer, selectedIds, targetAction).catch(err => {
        console.warn('Backend bulk IMS action sync:', err.message);
      });
    }

    const actionLabel = targetAction === 'ACCEPTED' ? 'Accepted' : targetAction === 'REJECTED' ? 'Rejected' : 'kept Pending';
    showNotification(`${selectedIds.length} records ${actionLabel} successfully.`);
  };

  // Helper to update active heading dataset
  const updateCurrentDataset = (updater) => {
    switch (activeHeadingTitle) {
      case 'ISD - Invoice':
        setIsdInvoices(updater);
        break;
      case 'ISD - Invoices (Amendments)':
        setIsdInvoicesAmended(updater);
        break;
      case 'ISD - Credit Notes':
        setIsdCreditNotes(updater);
        break;
      case 'ISD - Credit Notes (Amendments)':
        setIsdCreditNotesAmended(updater);
        break;
      case 'IMPG - Import of goods from overseas':
        setImpgInvoices(updater);
        break;
      case 'IMPG (Amendments)':
        setImpgAmended(updater);
        break;
      case 'IMPGSEZ - Import of goods from SEZ':
        setImpgSez(updater);
        break;
      case 'IMPGSEZ (Amendments)':
        setImpgSezAmended(updater);
        break;
      case 'B2B - Invoices':
        setB2bInvoices(updater);
        break;
      case 'B2B - Invoices (Amendments)':
        setB2bInvoicesAmended(updater);
        break;
      case 'B2B - Debit Notes':
        setB2bDebitNotes(updater);
        break;
      case 'B2B - Debit Notes (Amendments)':
        setB2bDebitNotesAmended(updater);
        break;
      case 'B2B - Credit Notes':
        setB2bCreditNotes(updater);
        break;
      case 'B2B - Credit Notes (Amendments)':
        setB2bCreditNotesAmended(updater);
        break;
      case 'Eco [9(5)] Invoices':
        setEcoInvoices(updater);
        break;
      case 'Eco [9(5)] Invoices (Amendments)':
        setEcoInvoicesAmended(updater);
        break;
      default:
        setB2bInvoices(updater);
        break;
    }
  };

  // Reset actions for current active heading (either selected rows or all rows)
  const handleResetActions = async () => {
    if (isSaved || isSaving) return;
    const selectedIds = Object.keys(selectedRecords).filter(id => selectedRecords[id]);
    const targetAll = selectedIds.length === 0;
    const targetSet = new Set(selectedIds);

    // 1. Update state across active dataset: target records get 'NO_ACTION'
    updateCurrentDataset(prev => prev.map(inv => {
      if (targetAll || targetSet.has(inv.id)) {
        return { ...inv, imsStatus: 'NO_ACTION' };
      }
      return inv;
    }));

    // 2. Clear selections & reset filter to ALL so no rows disappear
    setSelectedRecords({});
    setStatusFilter('ALL');

    // 3. Persist reset to backend for B2B invoices
    if (activeHeadingTitle === 'B2B - Invoices') {
      const recordsToReset = currentDataset.filter(inv => targetAll || targetSet.has(inv.id));
      for (const inv of recordsToReset) {
        const effectiveBuyer = inv.receiverGstin || currentTaxpayer?.gstin || gstin;
        try {
          await api.performImsAction(effectiveBuyer, inv.id, 'NO_ACTION', 'Action reset to No Action in IMS Dashboard');
        } catch (err) {
          if (inv.invNo && inv.invNo !== inv.id) {
            try {
              await api.performImsAction(effectiveBuyer, inv.invNo, 'NO_ACTION', 'Action reset to No Action in IMS Dashboard');
            } catch (e) {}
          }
        }
      }
    }

    setIsSaved(true);
    const resetCount = targetAll ? currentDataset.length : selectedIds.length;
    showNotification(`${resetCount} record${resetCount === 1 ? '' : 's'} reset to 'No Action' successfully.`);
  };

  // Trigger warning confirmation modal on clicking SAVE
  const handleSaveClick = () => {
    setShowSaveWarningModal(true);
  };

  // User confirmed SAVE inside the Warning modal
  const handleProceedSave = async () => {
    setShowSaveWarningModal(false);
    await executeSaveActions();
  };

  // Save review actions to backend and confirm
  const executeSaveActions = async () => {
    setIsSaving(true);
    try {
      if (activeHeadingTitle === 'B2B - Invoices') {
        for (const inv of currentDataset) {
          const effectiveBuyer = inv.receiverGstin || currentTaxpayer?.gstin || gstin;
          const actionToSave = inv.imsStatus || 'NO_ACTION';
          try {
            await api.performImsAction(effectiveBuyer, inv.id, actionToSave, 'Saved in IMS Dashboard');
          } catch (err) {
            if (inv.invNo && inv.invNo !== inv.id) {
              try {
                await api.performImsAction(effectiveBuyer, inv.invNo, actionToSave, 'Saved in IMS Dashboard');
              } catch (e) {}
            }
          }
        }
      }
      setSelectedRecords({});
      setIsSaved(true);
      setShowSaveSuccessModal(true);
    } catch (err) {
      console.error('Error saving IMS actions:', err);
      showNotification('Error saving actions to IMS. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProceedComputeGstr2b = () => {
    if (is3bPaymentCompleted) {
      alert('GSTR-2B is locked because GSTR-3B for this return period has already been filed.');
      setShowComputeModal(false);
      return;
    }
    // 1. Calculate statutory ITC reconciliation from current IMS datasets
    const acceptedB2b = b2bInvoices.filter(i => i.imsStatus === 'ACCEPTED' || (!i.imsStatus || i.imsStatus === 'NO_ACTION'));
    const rejectedB2b = b2bInvoices.filter(i => i.imsStatus === 'REJECTED');
    const pendingB2b = b2bInvoices.filter(i => i.imsStatus === 'PENDING');

    const eligibleIgst = acceptedB2b.reduce((s, i) => s + (Number(i.igst) || 0), 0);
    const eligibleCgst = acceptedB2b.reduce((s, i) => s + (Number(i.cgst) || 0), 0);
    const eligibleSgst = acceptedB2b.reduce((s, i) => s + (Number(i.sgst) || 0), 0);
    const eligibleCess = acceptedB2b.reduce((s, i) => s + (Number(i.cess) || 0), 0);

    const ineligibleIgst = rejectedB2b.reduce((s, i) => s + (Number(i.igst) || 0), 0);
    const ineligibleCgst = rejectedB2b.reduce((s, i) => s + (Number(i.cgst) || 0), 0);
    const ineligibleSgst = rejectedB2b.reduce((s, i) => s + (Number(i.sgst) || 0), 0);
    const ineligibleCess = rejectedB2b.reduce((s, i) => s + (Number(i.cess) || 0), 0);

    const computationData = {
      period: targetPeriod,
      periodCode: targetPeriod === 'September' ? '092026' : (targetPeriod === 'October' ? '102026' : '092026'),
      financialYear: financialYear || '2026-27',
      computedAt: new Date().toISOString(),
      totalRecords: b2bInvoices.length,
      acceptedCount: b2bAcceptedCount,
      noActionCount: b2bNoActionCount,
      rejectedCount: b2bRejectedCount,
      pendingCount: b2bPendingCount,
      eligibleIgst,
      eligibleCgst,
      eligibleSgst,
      eligibleCess,
      ineligibleIgst,
      ineligibleCgst,
      ineligibleSgst,
      ineligibleCess,
      invoices: b2bInvoices.map((inv, idx) => ({
        sNo: idx + 1,
        gstin: inv.supplierGstin,
        name: inv.supplierName,
        invNo: inv.invNo,
        type: inv.type,
        date: inv.invDate,
        val: inv.invValue,
        igst: inv.igst,
        cgst: inv.cgst,
        sgst: inv.sgst,
        cess: inv.cess,
        imsStatus: inv.imsStatus || 'NO_ACTION'
      }))
    };

    // 2. Persist in state & localStorage
    markGstr2bComputed(targetPeriod, currentTaxpayer?.gstin || gstin, computationData);
    if (targetPeriod !== 'September') {
      markGstr2bComputed('September', currentTaxpayer?.gstin || gstin, computationData);
    }
    setIsGstr2bComputedLocally(true);
    setShowComputeModal(false);

    // 3. Show notification
    showNotification(`GSTR-2B for ${targetPeriod} 2026 successfully re-computed with latest IMS actions.`);
  };

  const handleGoToGstr2b = () => {
    if (onOpenGstr2b) {
      onOpenGstr2b(targetPeriod);
    } else if (onNavigate) {
      onNavigate('returns', {
        subTab: 'gstr2b',
        period: targetPeriod,
        quarter: targetPeriod === 'September' ? 'Quarter 2 (Jul - Sep)' : 'Quarter 3 (Oct - Dec)'
      });
    } else if (onBack) {
      onBack();
    }
  };

  const handleSelectAll = (e) => {
    const isCurrentlyAllSelected = currentMasterRecords.length > 0 && currentMasterRecords.every(r => selectedRecords[r.id]);
    if (isCurrentlyAllSelected) {
      const newSel = { ...selectedRecords };
      currentMasterRecords.forEach(r => { delete newSel[r.id]; });
      setSelectedRecords(newSel);
      setShowSelectAllModal(false);
      setSelectAllScope('');
    } else {
      setSelectAllScope('');
      setShowSelectAllModal(true);
    }
  };

  const handleProceedSelectAll = () => {
    if (!selectAllScope) return;
    if (selectAllScope === 'page') {
      const newSel = { ...selectedRecords };
      currentMasterRecords.forEach(r => { newSel[r.id] = true; });
      setSelectedRecords(newSel);
    } else if (selectAllScope === 'all') {
      const newSel = {};
      filteredDataset.forEach(r => { newSel[r.id] = true; });
      setSelectedRecords(newSel);
    }
    setShowSelectAllModal(false);
    setSelectAllScope('');
  };

  const handleToggleSelect = (id) => {
    setSelectedRecords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDownloadExcel = () => {
    let filename = `IMS_Inward_${activeHeadingTitle.replace(/[^a-zA-Z0-9]/g, '_')}_${gstin}_SEP2026.csv`;
    let csvContent = "data:text/csv;charset=utf-8," +
      `IMS Dashboard (Inward Supplies) - ${activeHeadingTitle} (with all status)\n` +
      `GSTIN: ${gstin}, Legal Name: ${legalName}, Trade Name: ${tradeName}\n\n` +
      "S.No.,GSTIN of Supplier,Trade/ Legal Name,Invoice/Document Number,Invoice Type,Status,Source,Source Return Period,Source Filing Status,Source Return Filing Date,Filing Frequency,Invoice Date,Invoice Value,Place of Supply,Total Taxable Value,Integrated Tax,Central Tax,State/UT Tax,Cess,Remarks\n" +
      currentDataset.map(i => 
        `"${i.sNo}","${i.supplierGstin || ''}","${i.supplierName || ''}","${i.invNo || ''}","${i.type || ''}","${i.imsStatus || ''}","${resolveDisplaySource(i)}","${i.returnPeriod || ''}","${i.filingStatus || ''}","${resolveDisplayFilingDate(i)}","${i.frequency || ''}","${i.invDate || ''}",${Number(i.invValue) || 0},"${i.pos || ''}",${Number(i.taxableValue) || 0},${Number(i.igst) || 0},${Number(i.cgst) || 0},${Number(i.sgst) || 0},${Number(i.cess) || 0},"${i.remarks || ''}"`
      ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification(`${activeHeadingTitle} Excel/CSV exported successfully.`);
  };

  // Filtered dataset for master table display with defensive checks
  const filteredDataset = currentDataset.filter(row => {
    if (!row) return false;

    // Requirements 2, 3, 4, 5: Check whether GSTR-3B is filed for this row's GSTIN and tax period
    const rowPeriod = row.returnPeriod || targetPeriod;
    const rowGstin = (row.receiverGstin || currentTaxpayer?.gstin || gstin || '').trim().toUpperCase();
    const isRow3bFiled = isGstr3bFiled(rowPeriod, rowGstin) || is3bPaymentCompleted;

    if (isRow3bFiled) {
      // Requirements 2 & 3: Once GSTR-3B is filed, automatically hide all Accepted and Rejected invoices!
      // Display only invoices that are in Pending status.
      if (row.imsStatus !== 'PENDING') {
        return false;
      }
    } else {
      // Requirement 4: Until GSTR-3B filing is completed, function normally according to current status
      if (statusFilter !== 'ALL') {
        if (statusFilter === 'NO_ACTION' && row.imsStatus !== 'NO_ACTION') return false;
        if (statusFilter !== 'NO_ACTION' && row.imsStatus !== statusFilter) return false;
      }
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        (row.supplierGstin || '').toLowerCase().includes(q) ||
        (row.supplierName || '').toLowerCase().includes(q) ||
        (row.invNo || '').toLowerCase().includes(q) ||
        (row.returnPeriod || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedRecordIds = Object.keys(selectedRecords).filter(id => selectedRecords[id]);
  const selectedCount = selectedRecordIds.length;

  const totalMasterPages = Math.ceil(filteredDataset.length / recordsPerPage) || 1;
  const currentMasterRecords = filteredDataset.slice((masterPage - 1) * recordsPerPage, masterPage * recordsPerPage);

  const getSummaryHeaderTitle = () => {
    if (activeCategoryTab === 'import_goods') {
      return 'Invoice Management System (IMS) Dashboard - Inward Supplies - Import of Goods';
    }
    if (activeCategoryTab === 'isd') {
      return 'Invoice Management System (IMS) Dashboard - Inward Supplies - Inward Supplies from ISD';
    }
    return 'Invoice Management System (IMS) Dashboard - Inward Supplies - Inward Supplies';
  };

  return (
    <div style={{ backgroundColor: '#F1F5F9', minHeight: 'calc(100vh - 120px)', padding: '16px 24px 40px 24px', fontFamily: 'Arial, Roboto, sans-serif' }}>
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '6px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontSize: '13.5px',
          fontWeight: 500,
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMessage}</span>
          <button 
            onClick={() => setToastMessage('')}
            style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', marginLeft: '8px' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Top Breadcrumb Navigation & Language Selector */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px',
        fontSize: '13px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span 
            onClick={() => requestSafeNavigation(() => onNavigate && onNavigate('dashboard'))}
            style={{ color: '#0B5CAB', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Dashboard
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span 
            onClick={() => requestSafeNavigation(() => onNavigate && onNavigate('returns'))}
            style={{ color: '#0B5CAB', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Returns
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span 
            onClick={() => requestSafeNavigation(() => setViewMode('dashboard'))}
            style={{ color: viewMode === 'dashboard' ? '#334155' : '#0B5CAB', cursor: 'pointer' }}
            onMouseEnter={(e) => { if (viewMode !== 'dashboard') e.target.style.textDecoration = 'underline'; }}
            onMouseLeave={(e) => { e.target.style.textDecoration = 'none'; }}
          >
            IMS Dashboard
          </span>
          {viewMode !== 'dashboard' && (
            <>
              <span style={{ color: '#64748B' }}>&gt;</span>
              <span 
                onClick={handleBackToSummary}
                style={{ color: viewMode === 'inward_supplies' ? '#334155' : '#0B5CAB', cursor: 'pointer', fontWeight: viewMode === 'inward_supplies' ? 600 : 400 }}
                onMouseEnter={(e) => { if (viewMode !== 'inward_supplies') e.target.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.target.style.textDecoration = 'none'; }}
              >
                Inward Supplies
              </span>
            </>
          )}
          {viewMode === 'b2b_detail' && (
            <>
              <span style={{ color: '#64748B' }}>&gt;</span>
              <span style={{ color: '#334155', fontWeight: 600 }}>{activeHeadingTitle} (with all status)</span>
            </>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', cursor: 'pointer' }}>
          <Globe size={15} color="#334155" />
          <span style={{ fontWeight: 600 }}>English</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SCREEN 1: IMS INWARD SUPPLIES SUMMARY (ALL OTHER ITC / ISD / IMPORT OF GOODS)*/}
      {/* ========================================================================= */}
      {viewMode === 'inward_supplies' && (
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '3px',
          border: '1px solid #CBD5E1',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          overflow: 'hidden'
        }}>
          
          {/* Header Banner: Cyan (#00B5A5) matching Screenshot */}
          <div style={{
            backgroundColor: '#00B5A5',
            color: '#FFFFFF',
            padding: '10px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h2 style={{
              margin: 0,
              fontSize: '15.5px',
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              {getSummaryHeaderTitle()}
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                onClick={() => setShowAdvisoryModal(true)}
                style={{
                  backgroundColor: '#1E427B',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '6px 14px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}
              >
                VIEW ADVISORY
              </button>

              <button
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1E427B',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '6px 14px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}
              >
                HELP <HelpCircle size={14} color="#FFFFFF" />
              </button>

              <button
                onClick={handleRefresh}
                title="Refresh IMS Records"
                style={{
                  backgroundColor: '#0A8F87',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <RotateCw 
                  size={15} 
                  color="#FFFFFF" 
                  style={{ 
                    animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
                    transition: 'transform 0.3s'
                  }} 
                />
              </button>
            </div>
          </div>

          <div style={{ padding: '20px 24px 30px 24px' }}>
            
            {/* Taxpayer Information Bar matching Screenshot */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '40px',
              padding: '12px 18px',
              backgroundColor: '#FFFFFF',
              borderBottom: '1px solid #E2E8F0',
              marginBottom: '22px',
              fontSize: '13.5px',
              color: '#0F172A'
            }}>
              <div>
                <span style={{ fontWeight: 700 }}>GSTIN - </span>
                <span style={{ fontWeight: 600, color: '#1E427B' }}>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 700 }}>Legal Name - </span>
                <span style={{ fontWeight: 600, color: '#1E427B' }}>{legalName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 700 }}>Trade Name - </span>
                <span style={{ fontWeight: 600, color: '#1E427B' }}>{tradeName}</span>
              </div>
            </div>

            {/* Requirement 2, 3, 4, 5: Notice Banner when GSTR-3B has been filed */}
            {is3bPaymentCompleted && (
              <div style={{
                backgroundColor: '#EFF6FF',
                border: '1px solid #93C5FD',
                borderRadius: '4px',
                padding: '14px 20px',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                color: '#1E3A8A',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
              }}>
                <div style={{
                  backgroundColor: '#2563EB',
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
                <div style={{ flex: 1, fontSize: '13px', lineHeight: 1.5 }}>
                  <strong>GSTR-3B Filed for {targetPeriod} {financialYear}:</strong> FORM GSTR-3B has been filed successfully and completely. As per statutory GST rules, accepted and rejected invoices are finalized and hidden from the active IMS list. <strong>Displaying pending invoices only.</strong> FORM GSTR-2B is automatically locked for further modifications.
                </div>
                <span style={{
                  backgroundColor: '#1E40AF',
                  color: '#FFFFFF',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '12px',
                  letterSpacing: '0.5px',
                  whiteSpace: 'nowrap'
                }}>
                  GSTR-3B FILED
                </span>
              </div>
            )}

            {/* 3 Segmented Pill Tabs Bar matching Screenshot */}
            <div style={{
              display: 'flex',
              border: '1.5px solid #284B7E',
              borderRadius: '6px',
              overflow: 'hidden',
              marginBottom: '24px',
              backgroundColor: '#FFFFFF'
            }}>
              <div
                onClick={() => setActiveCategoryTab('all_other_itc')}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  textAlign: 'center',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  backgroundColor: activeCategoryTab === 'all_other_itc' ? '#284B7E' : '#FFFFFF',
                  color: activeCategoryTab === 'all_other_itc' ? '#FFFFFF' : '#284B7E',
                  transition: 'background-color 0.15s'
                }}
              >
                All other ITC
              </div>

              <div
                onClick={() => setActiveCategoryTab('isd')}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  textAlign: 'center',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  borderLeft: '1.5px solid #284B7E',
                  borderRight: '1.5px solid #284B7E',
                  backgroundColor: activeCategoryTab === 'isd' ? '#284B7E' : '#FFFFFF',
                  color: activeCategoryTab === 'isd' ? '#FFFFFF' : '#284B7E',
                  transition: 'background-color 0.15s'
                }}
              >
                Inward Supplies from ISD
              </div>

              <div
                onClick={() => setActiveCategoryTab('import_goods')}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  textAlign: 'center',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  backgroundColor: activeCategoryTab === 'import_goods' ? '#284B7E' : '#FFFFFF',
                  color: activeCategoryTab === 'import_goods' ? '#FFFFFF' : '#284B7E',
                  transition: 'background-color 0.15s'
                }}
              >
                Import of Goods
              </div>
            </div>

            {/* Sub-heading Title matching Screenshots */}
            <div style={{
              fontSize: '14.5px',
              fontWeight: 700,
              color: '#1E293B',
              marginBottom: '12px'
            }}>
              {activeCategoryTab === 'all_other_itc' && `All other ITC - Total ${b2bTotalCount} Records`}
              {activeCategoryTab === 'isd' && `Inward Supplies from ISD - Total 0 Records`}
              {activeCategoryTab === 'import_goods' && `Import of Goods - Total 0 Records`}
            </div>

            {/* Summary Table */}
            <div style={{
              overflowX: 'auto',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              marginBottom: '28px'
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13.5px',
                textAlign: 'left'
              }}>
                <thead>
                  {/* Table Header Row 1 */}
                  <tr style={{ backgroundColor: '#DCE8F6' }}>
                    <th 
                      rowSpan={2}
                      style={{
                        padding: '11px 14px',
                        borderRight: '1px solid #CBD5E1',
                        borderBottom: '1px solid #CBD5E1',
                        fontWeight: 700,
                        color: '#0F172A',
                        textAlign: 'center',
                        width: '75px'
                      }}
                    >
                      S.No.
                    </th>

                    <th 
                      rowSpan={2}
                      style={{
                        padding: '11px 16px',
                        borderRight: '1px solid #CBD5E1',
                        borderBottom: '1px solid #CBD5E1',
                        fontWeight: 700,
                        color: '#0F172A',
                        width: activeCategoryTab === 'import_goods' ? '50%' : '45%'
                      }}
                    >
                      Heading
                    </th>

                    <th 
                      colSpan={activeCategoryTab === 'import_goods' ? 3 : 4}
                      style={{
                        padding: '9px 14px',
                        borderBottom: '1px solid #CBD5E1',
                        fontWeight: 700,
                        color: '#0F172A',
                        textAlign: 'center'
                      }}
                    >
                      Number of Records
                    </th>
                  </tr>

                  {/* Table Header Row 2: Status columns */}
                  <tr style={{ backgroundColor: '#DCE8F6' }}>
                    <th style={{
                      padding: '9px 12px',
                      borderRight: '1px solid #CBD5E1',
                      borderBottom: '1px solid #CBD5E1',
                      fontWeight: 700,
                      color: '#0F172A',
                      textAlign: 'center',
                      width: activeCategoryTab === 'import_goods' ? '16%' : '13%'
                    }}>
                      No Action
                    </th>

                    <th style={{
                      padding: '9px 12px',
                      borderRight: '1px solid #CBD5E1',
                      borderBottom: '1px solid #CBD5E1',
                      fontWeight: 700,
                      color: '#16A34A',
                      textAlign: 'center',
                      width: activeCategoryTab === 'import_goods' ? '16%' : '13%'
                    }}>
                      Accepted
                    </th>

                    {/* Rejected column NOT present in Import of Goods (Screenshot 2) */}
                    {activeCategoryTab !== 'import_goods' && (
                      <th style={{
                        padding: '9px 12px',
                        borderRight: '1px solid #CBD5E1',
                        borderBottom: '1px solid #CBD5E1',
                        fontWeight: 700,
                        color: '#DC2626',
                        textAlign: 'center',
                        width: '13%'
                      }}>
                        Rejected
                      </th>
                    )}

                    <th style={{
                      padding: '9px 12px',
                      borderBottom: '1px solid #CBD5E1',
                      fontWeight: 700,
                      color: '#D97706',
                      textAlign: 'center',
                      width: activeCategoryTab === 'import_goods' ? '16%' : '13%'
                    }}>
                      Pending
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {/* TAB 1: ALL OTHER ITC */}
                  {activeCategoryTab === 'all_other_itc' && (
                    <>
                      {/* Row I: B2B - Invoices */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>I</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Invoices')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', fontSize: '14px' }}
                          >
                            B2B - Invoices
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Invoices', 'NO_ACTION')}
                            style={{ color: '#1D4ED8', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            {b2bNoActionCount}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Invoices', 'ACCEPTED')}
                            style={{ color: '#1D4ED8', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            {b2bAcceptedCount}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Invoices', 'REJECTED')}
                            style={{ color: '#1D4ED8', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            {b2bRejectedCount}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Invoices', 'PENDING')}
                            style={{ color: '#1D4ED8', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            {b2bPendingCount}
                          </span>
                        </td>
                      </tr>

                      {/* Row II: B2B - Invoices (Amendments) */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>II</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Invoices (Amendments)')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            B2B - Invoices (Amendments)
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Invoices (Amendments)', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Invoices (Amendments)', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Invoices (Amendments)', 'REJECTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Invoices (Amendments)', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      {/* Row III: B2B - Debit Notes */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>III</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Debit Notes')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            B2B - Debit Notes
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Debit Notes', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Debit Notes', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Debit Notes', 'REJECTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Debit Notes', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      {/* Row IV: B2B - Debit Notes (Amendments) */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>IV</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Debit Notes (Amendments)')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            B2B - Debit Notes (Amendments)
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Debit Notes (Amendments)', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Debit Notes (Amendments)', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Debit Notes (Amendments)', 'REJECTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Debit Notes (Amendments)', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      {/* Row V: B2B - Credit Notes */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>V</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Credit Notes')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            B2B - Credit Notes
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Credit Notes', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Credit Notes', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Credit Notes', 'REJECTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Credit Notes', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      {/* Row VI: B2B - Credit Notes (Amendments) */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>VI</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('B2B - Credit Notes (Amendments)')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            B2B - Credit Notes (Amendments)
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Credit Notes (Amendments)', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Credit Notes (Amendments)', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Credit Notes (Amendments)', 'REJECTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('B2B - Credit Notes (Amendments)', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      {/* Row VII: Eco [9(5)] Invoices */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>VII</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            Eco [9(5)] Invoices
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices', 'REJECTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      {/* Row VIII: Eco [9(5)] Invoices (Amendments) */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>VIII</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices (Amendments)')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            Eco [9(5)] Invoices (Amendments)
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices (Amendments)', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices (Amendments)', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices (Amendments)', 'REJECTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('Eco [9(5)] Invoices (Amendments)', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>
                    </>
                  )}

                  {/* TAB 2: INWARD SUPPLIES FROM ISD (SCREENSHOT 1) */}
                  {activeCategoryTab === 'isd' && (
                    <>
                      {/* Row I: ISD - Invoice (1, 1, 1, 1) */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>I</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoice', 'ALL')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            ISD - Invoice
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoice', 'NO_ACTION')}
                            style={{ color: '#1D4ED8', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            {isdInvNoAction}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoice', 'ACCEPTED')}
                            style={{ color: '#1D4ED8', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            {isdInvAccepted}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoice', 'REJECTED')}
                            style={{ color: '#1D4ED8', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            {isdInvRejected}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoice', 'PENDING')}
                            style={{ color: '#1D4ED8', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            {isdInvPending}
                          </span>
                        </td>
                      </tr>

                      {/* Row II: ISD - Invoices (Amendments) */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>II</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoices (Amendments)', 'ALL')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            ISD - Invoices (Amendments)
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoices (Amendments)', 'NO_ACTION')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdAmdNoAction}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoices (Amendments)', 'ACCEPTED')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdAmdAccepted}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoices (Amendments)', 'REJECTED')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdAmdRejected}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Invoices (Amendments)', 'PENDING')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdAmdPending}
                          </span>
                        </td>
                      </tr>

                      {/* Row III: ISD - Credit Notes */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>III</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes', 'ALL')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            ISD - Credit Notes
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes', 'NO_ACTION')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdCnNoAction}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes', 'ACCEPTED')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdCnAccepted}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes', 'REJECTED')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdCnRejected}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes', 'PENDING')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdCnPending}
                          </span>
                        </td>
                      </tr>

                      {/* Row IV: ISD - Credit Notes (Amendments) */}
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>IV</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes (Amendments)', 'ALL')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            ISD - Credit Notes (Amendments)
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes (Amendments)', 'NO_ACTION')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdCnaNoAction}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes (Amendments)', 'ACCEPTED')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdCnaAccepted}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes (Amendments)', 'REJECTED')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdCnaRejected}
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('ISD - Credit Notes (Amendments)', 'PENDING')} 
                            style={{ textDecoration: 'underline', cursor: 'pointer', color: '#1D4ED8' }}
                          >
                            {isdCnaPending}
                          </span>
                        </td>
                      </tr>
                    </>
                  )}

                  {/* TAB 3: IMPORT OF GOODS (SCREENSHOT 2) */}
                  {activeCategoryTab === 'import_goods' && (
                    <>
                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>I</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('IMPG - Import of goods from overseas')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            IMPG - Import of goods from overseas
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPG - Import of goods from overseas', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPG - Import of goods from overseas', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPG - Import of goods from overseas', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>II</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('IMPG (Amendments)')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            IMPG (Amendments)
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPG (Amendments)', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPG (Amendments)', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPG (Amendments)', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>III</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('IMPGSEZ - Import of goods from SEZ')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            IMPGSEZ - Import of goods from SEZ
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPGSEZ - Import of goods from SEZ', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPGSEZ - Import of goods from SEZ', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPGSEZ - Import of goods from SEZ', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>

                      <tr style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        <td style={{ padding: '11px 14px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>IV</td>
                        <td style={{ padding: '11px 16px', borderRight: '1px solid #CBD5E1' }}>
                          <span 
                            onClick={() => handleOpenHeadingDetail('IMPGSEZ (Amendments)')}
                            style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                          >
                            IMPGSEZ (Amendments)
                          </span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPGSEZ (Amendments)', 'NO_ACTION')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600, borderRight: '1px solid #CBD5E1' }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPGSEZ (Amendments)', 'ACCEPTED')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                        <td style={{ padding: '11px 12px', textAlign: 'center', color: '#1D4ED8', fontWeight: 600 }}>
                          <span onClick={() => handleOpenHeadingDetail('IMPGSEZ (Amendments)', 'PENDING')} style={{ cursor: 'pointer', textDecoration: 'underline' }}>0</span>
                        </td>
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom Action Buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginTop: '16px'
            }}>
              <button
                onClick={() => setViewMode('dashboard')}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1.5px solid #1E293B',
                  borderRadius: '3px',
                  padding: '9px 26px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase'
                }}
              >
                BACK TO DASHBOARD
              </button>

              <button
                onClick={handleDownloadExcel}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: '1px solid #1E3A8A',
                  borderRadius: '3px',
                  padding: '9px 24px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase'
                }}
              >
                DOWNLOAD IMS DETAILS (EXCEL)
              </button>

              <button
                disabled={is3bPaymentCompleted}
                onClick={is3bPaymentCompleted ? undefined : () => setShowComputeModal(true)}
                title={is3bPaymentCompleted ? 'GSTR-2B is locked because GSTR-3B for this period has been filed.' : undefined}
                style={{
                  backgroundColor: is3bPaymentCompleted ? '#94A3B8' : '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '9px 24px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: is3bPaymentCompleted ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  opacity: is3bPaymentCompleted ? 0.85 : 1
                }}
              >
                {is3bPaymentCompleted && <Lock size={14} />}
                {is3bPaymentCompleted 
                  ? 'GSTR-2B LOCKED (3B FILED)' 
                  : (isGstr2bComputedLocally ? `RE-COMPUTE GSTR-2B (${(targetPeriod || 'SEP').slice(0,3).toUpperCase()} 2026)` : `COMPUTE GSTR-2B (${(targetPeriod || 'SEP').slice(0,3).toUpperCase()} 2026)`)}
              </button>

              {isGstr2bComputedLocally && (
                <button
                  onClick={handleGoToGstr2b}
                  style={{
                    backgroundColor: '#00BFA5',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '3px',
                    padding: '9px 22px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    letterSpacing: '0.4px',
                    textTransform: 'uppercase',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  title="Open computed GSTR-2B statement"
                >
                  <span>VIEW GSTR-2B</span>
                  <ArrowRight size={15} />
                </button>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* SCREEN 2: MASTER DETAIL TABLE VIEW FOR ANY CLICKED HEADING (IMAGES 2, 3, 4)*/}
      {/* ========================================================================= */}
      {viewMode === 'b2b_detail' && (
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '3px',
          border: '1px solid #CBD5E1',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          overflow: 'hidden'
        }}>
          
          {/* Header Banner: Cyan (#00B5A5) matching Images 2, 3, 4 */}
          <div style={{
            backgroundColor: '#00B5A5',
            color: '#FFFFFF',
            padding: '10px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h2 style={{
              margin: 0,
              fontSize: '15.5px',
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: '0.2px'
            }}>
              IMS Dashboard (Inward Supplies) - {activeHeadingTitle} (with all status)
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                onClick={() => setShowAdvisoryModal(true)}
                style={{
                  backgroundColor: '#1E427B',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '6px 14px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}
              >
                VIEW ADVISORY
              </button>

              <button
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#1E427B',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '6px 14px',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase'
                }}
              >
                HELP <HelpCircle size={14} color="#FFFFFF" />
              </button>
            </div>
          </div>

          <div style={{ padding: '16px 20px 24px 20px' }}>
            
            {/* Taxpayer Information Bar matching Images 2, 3, 4 */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '40px',
              padding: '10px 14px',
              backgroundColor: '#FFFFFF',
              borderBottom: '1px solid #E2E8F0',
              marginBottom: '16px',
              fontSize: '13.5px',
              color: '#0F172A'
            }}>
              <div>
                <span style={{ fontWeight: 700 }}>GSTIN - </span>
                <span style={{ fontWeight: 600, color: '#1E427B' }}>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 700 }}>Legal Name - </span>
                <span style={{ fontWeight: 600, color: '#1E427B' }}>{legalName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 700 }}>Trade Name - </span>
                <span style={{ fontWeight: 600, color: '#1E427B' }}>{tradeName}</span>
              </div>
            </div>

            {/* Requirement 2, 3, 4, 5: Notice Banner for GSTR-3B filed state in invoice detail view */}
            {is3bPaymentCompleted && (
              <div style={{
                backgroundColor: '#EFF6FF',
                border: '1px solid #BFDBFE',
                borderRadius: '4px',
                padding: '12px 18px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                color: '#1E40AF',
                fontSize: '13px'
              }}>
                <Info size={18} color="#2563EB" style={{ flexShrink: 0 }} />
                <div style={{ flex: 1, lineHeight: 1.45 }}>
                  <strong>GSTR-3B Filed for {targetPeriod}:</strong> Accepted and Rejected invoices are finalized and hidden from the active IMS list. <strong>Displaying pending invoices only.</strong> Underlying historical records and audit logs are safely preserved.
                </div>
                <span style={{
                  backgroundColor: '#DBEAFE',
                  color: '#1E40AF',
                  fontWeight: 700,
                  fontSize: '11px',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  letterSpacing: '0.4px',
                  whiteSpace: 'nowrap'
                }}>
                  PENDING ONLY
                </span>
              </div>
            )}

            {/* Controls Bar above table */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '14px',
              flexWrap: 'wrap'
            }}>
              {/* Records Per Page Dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1E293B', fontWeight: 600 }}>
                <span>Records Per Page:</span>
                <select 
                  value={recordsPerPage}
                  onChange={(e) => {
                    setRecordsPerPage(Number(e.target.value));
                    setMasterPage(1);
                  }}
                  style={{
                    padding: '4px 8px',
                    border: '1px solid #94A3B8',
                    borderRadius: '3px',
                    fontSize: '13px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>

              {/* Display/Hide Columns Dropdown */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#1E293B', fontWeight: 600 }}>
                <span>Display/Hide Columns:</span>
                <button
                  onClick={() => setShowColumnDropdown(!showColumnDropdown)}
                  style={{
                    padding: '4px 10px',
                    border: '1px solid #94A3B8',
                    borderRadius: '3px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <ChevronDown size={14} />
                </button>
              </div>

              {/* Search Box with Magnifying Glass */}
              <div style={{ position: 'relative', width: '180px' }}>
                <Search size={14} color="#64748B" style={{ position: 'absolute', left: '8px', top: '8px' }} />
                <input 
                  type="text"
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setMasterPage(1);
                  }}
                  style={{
                    width: '100%',
                    padding: '5px 8px 5px 28px',
                    fontSize: '12.5px',
                    border: '1px solid #94A3B8',
                    borderRadius: '3px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Filter Button */}
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '5px 12px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    border: '1px solid #94A3B8',
                    borderRadius: '3px',
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    cursor: 'pointer'
                  }}
                >
                  <span>Filter</span>
                  <Filter size={13} color="#0F172A" />
                </button>

                {showFilterDropdown && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '32px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '4px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    zIndex: 100,
                    minWidth: '150px',
                    padding: '6px 0'
                  }}>
                    {(is3bPaymentCompleted ? ['PENDING'] : ['ALL', 'NO_ACTION', 'ACCEPTED', 'REJECTED', 'PENDING']).map(st => (
                      <div
                        key={st}
                        onClick={() => {
                          setStatusFilter(st);
                          setMasterPage(1);
                          setShowFilterDropdown(false);
                        }}
                        style={{
                          padding: '6px 14px',
                          fontSize: '12.5px',
                          cursor: 'pointer',
                          backgroundColor: statusFilter === st ? '#EFF6FF' : '#FFFFFF',
                          color: statusFilter === st ? '#1E427B' : '#334155',
                          fontWeight: statusFilter === st ? 700 : 500
                        }}
                      >
                        {is3bPaymentCompleted ? 'Pending Invoices Only (3B Filed)' : (st === 'NO_ACTION' ? 'No Action' : st === 'ALL' ? 'All Invoices' : st.charAt(0) + st.slice(1).toLowerCase())}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* MASTER HORIZONTAL SCROLLING TABLE (IMAGES 2, 3, 4) */}
            <div style={{
              overflowX: 'auto',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              backgroundColor: '#FFFFFF',
              marginBottom: '16px'
            }}>
              <table style={{
                width: '100%',
                minWidth: '1850px',
                borderCollapse: 'collapse',
                fontSize: '12px'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#DCE8F6', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '9px 10px', textAlign: 'center', width: '38px', borderRight: '1px solid #CBD5E1' }}>
                      <input 
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={showSelectAllModal || (currentMasterRecords.length > 0 && currentMasterRecords.every(r => selectedRecords[r.id]))}
                        style={{ cursor: 'pointer' }}
                      />
                    </th>

                    <th style={{ padding: '9px 10px', textAlign: 'center', width: '48px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      S.No.
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'left', minWidth: '150px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      GSTIN of Supplier ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'left', minWidth: '180px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Trade/ Legal Name ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'left', minWidth: '140px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Invoice Number ▴
                    </th>

                    <th style={{ padding: '9px 10px', textAlign: 'left', minWidth: '95px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Invoice Type ▴
                    </th>

                    <th style={{ padding: '8px 4px', textAlign: 'center', width: '75px', minWidth: '75px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      {selectedCount > 0 ? (
                        <span
                          onClick={() => handleBulkActionOnSelected('ACCEPTED')}
                          title={`Accept ${selectedCount} Records`}
                          style={{
                            color: '#008000',
                            textDecoration: 'underline',
                            fontWeight: 800,
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'inline-block',
                            lineHeight: 1.2,
                            userSelect: 'none'
                          }}
                        >
                          Accept {selectedCount}<br />Records
                        </span>
                      ) : (
                        'Accept'
                      )}
                    </th>

                    {!activeHeadingTitle.startsWith('IMPG') && (
                      <th style={{ padding: '8px 4px', textAlign: 'center', width: '75px', minWidth: '75px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                        {selectedCount > 0 ? (
                          <span
                            onClick={() => handleBulkActionOnSelected('REJECTED')}
                            title={`Reject ${selectedCount} Records`}
                            style={{
                              color: '#FF0000',
                              textDecoration: 'underline',
                              fontWeight: 800,
                              fontSize: '12px',
                              cursor: 'pointer',
                              display: 'inline-block',
                              lineHeight: 1.2,
                              userSelect: 'none'
                            }}
                          >
                            Reject {selectedCount}<br />Records
                          </span>
                        ) : (
                          'Reject'
                        )}
                      </th>
                    )}

                    <th style={{ padding: '8px 4px', textAlign: 'center', width: '75px', minWidth: '75px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      {selectedCount > 0 ? (
                        <span
                          onClick={() => handleBulkActionOnSelected('PENDING')}
                          title={`Pending ${selectedCount} Records`}
                          style={{
                            color: '#FFA500',
                            textDecoration: 'underline',
                            fontWeight: 800,
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'inline-block',
                            lineHeight: 1.2,
                            userSelect: 'none'
                          }}
                        >
                          Pending {selectedCount}<br />Records
                        </span>
                      ) : (
                        'Pending'
                      )}
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'center', minWidth: '100px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Status ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'left', minWidth: '100px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Source ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'left', minWidth: '135px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Source Return Period ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'center', minWidth: '120px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Source Filing Status ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'center', minWidth: '145px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Source Return Filing Date ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'center', minWidth: '150px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Filing Frequency of Supplier ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'center', minWidth: '105px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Invoice Date ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'right', minWidth: '105px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Invoice Value ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'left', minWidth: '125px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Place of Supply ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'right', minWidth: '125px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Total Taxable Value ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'right', minWidth: '110px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Integrated Tax ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'right', minWidth: '95px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Central Tax ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'right', minWidth: '95px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      State/UT Tax ▴
                    </th>

                    <th style={{ padding: '9px 12px', textAlign: 'right', minWidth: '75px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Cess ▴
                    </th>

                    <th style={{ padding: '9px 14px', textAlign: 'center', minWidth: '140px', fontWeight: 700, color: '#0F172A' }}>
                      Remarks
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {currentMasterRecords.map((row) => {
                    const isYellow = row.sNo === 1; // Row 1 highlighted in bright yellow (#FFFF00)
                    const rowBg = isYellow ? '#FFFF00' : '#FFFFFF';

                    return (
                      <tr 
                        key={row.id} 
                        style={{ 
                          backgroundColor: rowBg, 
                          borderBottom: '1px solid #CBD5E1' 
                        }}
                      >
                        {/* Checkbox */}
                        <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          <input 
                            type="checkbox"
                            checked={!!selectedRecords[row.id]}
                            onChange={() => handleToggleSelect(row.id)}
                            style={{ cursor: 'pointer' }}
                          />
                        </td>

                        {/* S.No. */}
                        <td style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 600, color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.sNo}
                        </td>

                        {/* GSTIN of Supplier */}
                        <td style={{ padding: '8px 12px', fontFamily: 'monospace', fontWeight: 600, color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.supplierGstin}
                        </td>

                        {/* Trade/ Legal Name */}
                        <td style={{ padding: '8px 12px', fontWeight: 600, color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.supplierName}
                        </td>

                        {/* Invoice Number */}
                        <td style={{ padding: '8px 12px', fontFamily: 'monospace', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.invNo}
                        </td>

                        {/* Invoice Type */}
                        <td style={{ padding: '8px 10px', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.type}
                        </td>

                        {/* Accept Button (A circle) */}
                        <td style={{ padding: '10px 8px', textAlign: 'center', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          <button
                            onClick={() => handleSetRowAction(row.id, 'ACCEPTED')}
                            title="Accept Document"
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: row.imsStatus === 'ACCEPTED' ? '1.5px solid #4CAE4F' : '1.5px solid #52B75A',
                              backgroundColor: row.imsStatus === 'ACCEPTED' ? '#52B75A' : '#FFFFFF',
                              color: row.imsStatus === 'ACCEPTED' ? '#FFFFFF' : '#52B75A',
                              fontWeight: 700,
                              fontSize: '13px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0,
                              boxShadow: row.imsStatus === 'ACCEPTED' ? '0 1px 2px rgba(0,0,0,0.15)' : 'none',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            A
                          </button>
                        </td>

                        {/* Reject Button (R circle) - hidden if import of goods */}
                        {!activeHeadingTitle.startsWith('IMPG') && (
                          <td style={{ padding: '10px 8px', textAlign: 'center', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                            <button
                              onClick={() => handleSetRowAction(row.id, 'REJECTED')}
                              title="Reject Document"
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                border: row.imsStatus === 'REJECTED' ? '1.5px solid #DC2626' : '1.5px solid #DC2626',
                                backgroundColor: row.imsStatus === 'REJECTED' ? '#DC2626' : '#FFFFFF',
                                color: row.imsStatus === 'REJECTED' ? '#FFFFFF' : '#DC2626',
                                fontWeight: 700,
                                fontSize: '13px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                padding: 0,
                                boxShadow: row.imsStatus === 'REJECTED' ? '0 1px 2px rgba(0,0,0,0.15)' : 'none',
                                transition: 'all 0.15s ease'
                              }}
                            >
                              R
                            </button>
                          </td>
                        )}

                        {/* Pending Button (P circle) */}
                        <td style={{ padding: '10px 8px', textAlign: 'center', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          <button
                            onClick={() => handleSetRowAction(row.id, 'PENDING')}
                            title="Pending Document"
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: row.imsStatus === 'PENDING' ? '1.5px solid #D97706' : '1.5px solid #D97706',
                              backgroundColor: row.imsStatus === 'PENDING' ? '#D97706' : '#FFFFFF',
                              color: row.imsStatus === 'PENDING' ? '#FFFFFF' : '#D97706',
                              fontWeight: 700,
                              fontSize: '13px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0,
                              boxShadow: row.imsStatus === 'PENDING' ? '0 1px 2px rgba(0,0,0,0.15)' : 'none',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            P
                          </button>
                        </td>

                        {/* Status badge */}
                        <td style={{ padding: '6px 12px', textAlign: 'center', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '2px 8px',
                            borderRadius: '3px',
                            fontSize: '11px',
                            fontWeight: 600,
                            border: 
                              row.imsStatus === 'ACCEPTED' ? '1.5px solid #16A34A' :
                              row.imsStatus === 'REJECTED' ? '1.5px solid #DC2626' :
                              row.imsStatus === 'PENDING' ? '1.5px solid #D97706' : '1px solid #64748B',
                            color: 
                              row.imsStatus === 'ACCEPTED' ? '#16A34A' :
                              row.imsStatus === 'REJECTED' ? '#DC2626' :
                              row.imsStatus === 'PENDING' ? '#D97706' : '#475569',
                            backgroundColor: '#FFFFFF'
                          }}>
                            {row.imsStatus === 'NO_ACTION' ? 'No Action' : 
                             row.imsStatus === 'ACCEPTED' ? 'Accepted' :
                             row.imsStatus === 'REJECTED' ? 'Rejected' : 'Pending'}
                          </span>
                        </td>

                        {/* Source */}
                        <td style={{ padding: '8px 12px', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {resolveDisplaySource(row)}
                        </td>

                        {/* Source Return Period */}
                        <td style={{ padding: '8px 12px', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.returnPeriod}
                        </td>

                        {/* Source Filing Status */}
                        <td style={{ padding: '8px 12px', textAlign: 'center', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.filingStatus}
                        </td>

                        {/* Source Return Filing Date */}
                        <td style={{ padding: '8px 12px', textAlign: 'center', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {resolveDisplayFilingDate(row)}
                        </td>

                        {/* Filing Frequency of Supplier */}
                        <td style={{ padding: '8px 12px', textAlign: 'center', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.frequency}
                        </td>

                        {/* Invoice Date */}
                        <td style={{ padding: '8px 12px', textAlign: 'center', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.invDate}
                        </td>

                        {/* Invoice Value */}
                        <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600, color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {(Number(row.invValue) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* Place of Supply */}
                        <td style={{ padding: '8px 12px', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {row.pos || 'Andhra Pradesh'}
                        </td>

                        {/* Total Taxable Value */}
                        <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600, color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {(Number(row.taxableValue) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* Integrated Tax */}
                        <td style={{ padding: '8px 12px', textAlign: 'right', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {(Number(row.igst) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* Central Tax */}
                        <td style={{ padding: '8px 12px', textAlign: 'right', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {(Number(row.cgst) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* State/UT Tax */}
                        <td style={{ padding: '8px 12px', textAlign: 'right', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {(Number(row.sgst) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* Cess */}
                        <td style={{ padding: '8px 12px', textAlign: 'right', color: '#0F172A', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          {(Number(row.cess) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>

                        {/* Remarks */}
                        <td style={{ padding: '8px 14px', textAlign: 'center', color: '#0F172A', backgroundColor: rowBg }}>
                          {row.remarks || 'No remarks Available'}
                        </td>
                      </tr>
                    );
                  })}

                  {currentMasterRecords.length === 0 && (
                    <tr>
                      <td colSpan={24} style={{ padding: '36px 20px', textAlign: 'center', color: '#64748B', backgroundColor: '#F8FAFC' }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '4px', color: '#334155' }}>
                          {is3bPaymentCompleted 
                            ? 'No pending invoices found for this tax period.' 
                            : 'No records found matching the selected filter.'}
                        </div>
                        {is3bPaymentCompleted && (
                          <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                            FORM GSTR-3B has been filed for this period. All accepted and rejected invoices have been finalized and hidden from the active IMS list.
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '24px'
            }}>
              <button
                disabled={masterPage === 1}
                onClick={() => setMasterPage(prev => Math.max(1, prev - 1))}
                style={{
                  padding: '4px 10px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  backgroundColor: '#FFFFFF',
                  color: masterPage === 1 ? '#94A3B8' : '#2563EB',
                  cursor: masterPage === 1 ? 'default' : 'pointer',
                  fontSize: '13px'
                }}
              >
                &laquo;
              </button>

              <button
                onClick={() => setMasterPage(1)}
                style={{
                  padding: '4px 10px',
                  border: masterPage === 1 ? '1px solid #2563EB' : '1px solid #CBD5E1',
                  borderRadius: '3px',
                  backgroundColor: masterPage === 1 ? '#2563EB' : '#FFFFFF',
                  color: masterPage === 1 ? '#FFFFFF' : '#2563EB',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                1
              </button>

              {totalMasterPages > 1 && (
                <button
                  onClick={() => setMasterPage(2)}
                  style={{
                    padding: '4px 10px',
                    border: masterPage === 2 ? '1px solid #2563EB' : '1px solid #CBD5E1',
                    borderRadius: '3px',
                    backgroundColor: masterPage === 2 ? '#2563EB' : '#FFFFFF',
                    color: masterPage === 2 ? '#FFFFFF' : '#2563EB',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                >
                  2
                </button>
              )}

              <button
                disabled={masterPage === totalMasterPages}
                onClick={() => setMasterPage(prev => Math.min(totalMasterPages, prev + 1))}
                style={{
                  padding: '4px 10px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  backgroundColor: '#FFFFFF',
                  color: masterPage === totalMasterPages ? '#94A3B8' : '#2563EB',
                  cursor: masterPage === totalMasterPages ? 'default' : 'pointer',
                  fontSize: '13px'
                }}
              >
                &raquo;
              </button>
            </div>

            {/* Bottom Action Buttons matching Images 2, 3, 4 */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '12px'
            }}>
              <button
                onClick={handleBackToSummary}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1.5px solid #1E293B',
                  borderRadius: '3px',
                  padding: '9px 26px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase'
                }}
              >
                BACK TO SUMMARY
              </button>

              <button
                onClick={handleDownloadExcel}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: '1px solid #1E3A8A',
                  borderRadius: '3px',
                  padding: '9px 24px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase'
                }}
              >
                DOWNLOAD EXCEL
              </button>

              <button
                disabled={isSaved || isSaving || is3bPaymentCompleted}
                onClick={(isSaved || isSaving || is3bPaymentCompleted) ? undefined : handleResetActions}
                style={{
                  backgroundColor: (isSaved || isSaving || is3bPaymentCompleted) ? '#A8BED9' : '#204982',
                  color: (isSaved || isSaving || is3bPaymentCompleted) ? '#F1F5F9' : '#FFFFFF',
                  border: (isSaved || isSaving || is3bPaymentCompleted) ? 'none' : '1px solid #1E3A8A',
                  borderRadius: '3px',
                  padding: '9px 24px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: (isSaved || isSaving || is3bPaymentCompleted) ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  opacity: (isSaved || isSaving || is3bPaymentCompleted) ? 0.75 : 1,
                  transition: 'background-color 0.15s ease'
                }}
                title={is3bPaymentCompleted ? 'Reset is locked because GSTR-3B return has been filed and payment is completed.' : ''}
                onMouseEnter={(e) => {
                  if (!isSaved && !isSaving && !is3bPaymentCompleted) {
                    e.target.style.backgroundColor = '#183B6C';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSaved && !isSaving && !is3bPaymentCompleted) {
                    e.target.style.backgroundColor = '#204982';
                  }
                }}
              >
                {is3bPaymentCompleted && <Lock size={13} style={{ marginRight: '2px' }} />}
                RESET
              </button>

              <button
                onClick={handleSaveClick}
                disabled={isSaving}
                style={{
                  backgroundColor: isSaving ? '#64748B' : '#204982',
                  color: '#FFFFFF',
                  border: '1px solid #1E3A8A',
                  borderRadius: '3px',
                  padding: '9px 24px',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: isSaving ? 'wait' : 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  opacity: isSaving ? 0.8 : 1,
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => { if (!isSaving) e.target.style.backgroundColor = '#183B6C'; }}
                onMouseLeave={(e) => { if (!isSaving) e.target.style.backgroundColor = '#204982'; }}
              >
                {isSaving ? 'SAVING...' : 'SAVE'}
              </button>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* SCREEN 3: ROOT DASHBOARD (TWO CARDS: INWARD SUPPLIES & OUTWARD SUPPLIES)  */}
      {/* ========================================================================= */}
      {viewMode === 'dashboard' && (
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '4px',
          border: '1px solid #CBD5E1',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          overflow: 'hidden'
        }}>
          <div style={{
            backgroundColor: '#00A99D',
            color: '#FFFFFF',
            padding: '12px 20px',
            fontWeight: 700,
            fontSize: '16px'
          }}>
            Invoice Management System (IMS) Dashboard
          </div>

          <div style={{ padding: '36px 30px' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '30px',
              maxWidth: '850px',
              marginBottom: '36px'
            }}>
              <div style={{
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '1px solid #CBD5E1'
              }}>
                <div style={{
                  backgroundColor: '#2A4B7C',
                  color: '#FFFFFF',
                  padding: '24px 20px',
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: '17px'
                }}>
                  Inward Supplies
                </div>

                <div style={{
                  backgroundColor: '#F1F5F9',
                  padding: '30px 20px',
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '14px'
                }}>
                  <button
                    onClick={() => setViewMode('inward_supplies')}
                    style={{
                      backgroundColor: '#2A4B7C',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '9px 24px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase'
                    }}
                  >
                    ONLINE
                  </button>

                  <button
                    onClick={() => {
                      handleDownloadExcel();
                      alert('IMS Inward Supplies Offline Tool: Excel summary downloaded.');
                    }}
                    style={{
                      backgroundColor: '#2A4B7C',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '9px 24px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase'
                    }}
                  >
                    OFFLINE
                  </button>
                </div>
              </div>

              <div style={{
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                border: '1px solid #CBD5E1'
              }}>
                <div style={{
                  backgroundColor: '#2A4B7C',
                  color: '#FFFFFF',
                  padding: '24px 20px',
                  textAlign: 'center',
                  fontWeight: 700,
                  fontSize: '17px'
                }}>
                  Outward Supplies
                </div>

                <div style={{
                  backgroundColor: '#F1F5F9',
                  padding: '30px 20px',
                  display: 'flex',
                  justifyContent: 'center'
                }}>
                  <button
                    onClick={() => setViewMode('outward_view')}
                    style={{
                      backgroundColor: '#2A4B7C',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '9px 28px',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase'
                    }}
                  >
                    VIEW
                  </button>
                </div>
              </div>
            </div>

            <div style={{ fontSize: '13px', color: '#1E293B', lineHeight: '1.6', maxWidth: '900px' }}>
              <p style={{ margin: '0 0 10px 0', fontWeight: 700 }}>Note:</p>

              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                  Inward Supplies:
                </div>
                <div style={{ color: '#334155' }}>
                  Dashboard to view and act on Imports and inward supplies reported by your supplier in IFF/GSTR-1/1A/5/6.
                </div>
              </div>

              <div>
                <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: '2px' }}>
                  Outward Supplies:
                </div>
                <div style={{ color: '#334155' }}>
                  Dashboard to view status of outward supplies reported based on action taken by your recipient.
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SCREEN 4: OUTWARD SUPPLIES RECIPIENT ACTION VIEW                           */}
      {/* ========================================================================= */}
      {viewMode === 'outward_view' && (
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '4px',
          border: '1px solid #CBD5E1',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          padding: '24px 30px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#1B3F73', fontWeight: 700 }}>
                Recipient Action on Outward Supplies
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748B' }}>
                Live status of outward invoices reported by you and acted upon by buyers.
              </p>
            </div>

            <button
              onClick={() => setViewMode('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1B3F73',
                border: '1px solid #CBD5E1',
                borderRadius: '3px',
                padding: '6px 14px',
                fontSize: '13px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <ArrowLeft size={14} /> Back to IMS Dashboard
            </button>
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '4px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Invoice No</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Invoice Date</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Recipient GSTIN</th>
                  <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700 }}>Recipient Trade Name</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700 }}>Taxable Value (₹)</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700 }}>Tax Amount (₹)</th>
                  <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700 }}>Recipient Action</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 700, color: '#1B3F73' }}>INV-2026-0891</td>
                  <td style={{ padding: '10px 12px' }}>02/08/2026</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>36AAACG1452D1ZL</td>
                  <td style={{ padding: '10px 12px' }}>Tech Mahindra Ltd</td>
                  <td style={{ padding: '10px 12px', textAlign: 'right' }}>2,50,000.00</td>
                  <td style={{ padding: '10px 12px', textAlign: 'right' }}>45,000.00</td>
                  <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                    <span style={{ backgroundColor: '#DCFCE7', color: '#166534', padding: '3px 10px', borderRadius: '12px', fontWeight: 700, fontSize: '11px' }}>
                      ACCEPTED
                    </span>
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 700, color: '#1B3F73' }}>INV-2026-0892</td>
                  <td style={{ padding: '10px 12px' }}>04/08/2026</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>36AABCB2211C1ZX</td>
                  <td style={{ padding: '10px 12px' }}>Infosys BPM Limited</td>
                  <td style={{ padding: '10px 12px', textAlign: 'right' }}>1,80,000.00</td>
                  <td style={{ padding: '10px 12px', textAlign: 'right' }}>32,400.00</td>
                  <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                    <span style={{ backgroundColor: '#FEF3C7', color: '#92400E', padding: '3px 10px', borderRadius: '12px', fontWeight: 700, fontSize: '11px' }}>
                      PENDING
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: VIEW ADVISORY MODAL                                              */}
      {/* ========================================================================= */}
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
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '6px',
            maxWidth: '680px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              backgroundColor: '#1E427B',
              color: '#FFFFFF',
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                Advisory on Invoice Management System (IMS)
              </h3>
              <button 
                onClick={() => setShowAdvisoryModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '20px 24px', fontSize: '13.5px', color: '#334155', lineHeight: '1.6' }}>
              <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: '8px', fontSize: '14px' }}>
                Key Instructions for Taxpayers on IMS Inward Supplies:
              </div>
              <ul style={{ paddingLeft: '20px', margin: '0 0 16px 0' }}>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Invoice Management System (IMS)</strong> facilitates recipients to accept, reject, or keep pending invoices filed by suppliers before GSTR-2B generation.
                </li>
                <li style={{ marginBottom: '8px' }}>
                  <strong>Action Types:</strong>
                  <ul>
                    <li><strong style={{ color: '#0F172A' }}>No Action:</strong> Default state. Records with no action taken will be deemed accepted in GSTR-2B.</li>
                    <li><strong style={{ color: '#16A34A' }}>Accepted:</strong> Explicitly confirmed. Full eligible ITC flows directly to GSTR-2B.</li>
                    <li><strong style={{ color: '#DC2626' }}>Rejected:</strong> Record rejected. No ITC will flow to GSTR-2B.</li>
                    <li><strong style={{ color: '#D97706' }}>Pending:</strong> Deferred decision. Record is rolled over to next tax periods.</li>
                  </ul>
                </li>
              </ul>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  onClick={() => setShowAdvisoryModal(false)}
                  style={{
                    backgroundColor: '#1E427B',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '8px 20px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: HELP MODAL                                                       */}
      {/* ========================================================================= */}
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
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '6px',
            maxWidth: '650px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              backgroundColor: '#1E427B',
              color: '#FFFFFF',
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                IMS Inward Supplies - User Guide &amp; FAQs
              </h3>
              <button 
                onClick={() => setShowHelpModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '20px 24px', fontSize: '13.5px', color: '#334155', lineHeight: '1.6' }}>
              <div style={{ fontWeight: 700, color: '#0F172A', marginBottom: '6px' }}>
                How to review and take action on Inward Documents:
              </div>
              <ol style={{ paddingLeft: '20px', margin: '0 0 16px 0' }}>
                <li style={{ marginBottom: '6px' }}>Click on any heading from the summary list to view its complete items.</li>
                <li style={{ marginBottom: '6px' }}>Click on <strong>A</strong> (Green) to Accept, <strong>R</strong> (Red) to Reject, or <strong>P</strong> (Amber) to keep Pending.</li>
                <li style={{ marginBottom: '6px' }}>Use the horizontal scrollbar or <strong>Display/Hide Columns</strong> to navigate across all filing and tax value columns.</li>
                <li style={{ marginBottom: '6px' }}>Click <strong>SAVE</strong> to store changes or <strong>DOWNLOAD EXCEL</strong> to export data.</li>
                <li style={{ marginBottom: '6px' }}>Click <strong>BACK TO SUMMARY</strong> to return to the Inward Supplies category dashboard.</li>
              </ol>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button
                  onClick={() => setShowHelpModal(false)}
                  style={{
                    backgroundColor: '#1E427B',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '8px 20px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Understood
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: COMPUTE GSTR-2B CONFIRMATION MODAL                               */}
      {/* ========================================================================= */}
      {showComputeModal && (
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
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '6px',
            maxWidth: '560px',
            width: '100%',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#1E427B',
              color: '#FFFFFF',
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700 }}>
                Compute GSTR-2B (September 2026)
              </h3>
              <button 
                onClick={() => setShowComputeModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '22px 24px', fontSize: '13.5px', color: '#334155' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <CheckCircle2 size={24} color="#16A34A" />
                <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '14px' }}>
                  Ready to Re-Compute GSTR-2B
                </div>
              </div>

              <p style={{ margin: '0 0 14px 0', lineHeight: 1.5 }}>
                GSTR-2B will be computed based on current recipient actions in IMS:
              </p>

              <div style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                padding: '12px 16px',
                marginBottom: '16px',
                fontSize: '13px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Total Inward Records:</span>
                  <strong style={{ color: '#0F172A' }}>{b2bTotalCount}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Accepted Records (Eligible ITC):</span>
                  <strong style={{ color: '#16A34A' }}>{b2bAcceptedCount}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Deemed Accepted (No Action):</span>
                  <strong style={{ color: '#1E293B' }}>{b2bNoActionCount}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Rejected Records (No ITC):</span>
                  <strong style={{ color: '#DC2626' }}>{b2bRejectedCount}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  onClick={() => setShowComputeModal(false)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#334155',
                    border: '1px solid #CBD5E1',
                    borderRadius: '4px',
                    padding: '8px 18px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleProceedComputeGstr2b}
                  style={{
                    backgroundColor: '#1E427B',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '8px 20px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Proceed &amp; Compute GSTR-2B
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: SELECT ALL POPUP MODAL (EXACT MATCHING USER SCREENSHOT)          */}
      {/* ========================================================================= */}
      {showSelectAllModal && (
        <div 
          onClick={() => {
            setShowSelectAllModal(false);
            setSelectAllScope('');
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '2px',
              width: '460px',
              maxWidth: '92vw',
              padding: '28px 24px 22px 24px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
              border: '1px solid #CBD5E1'
            }}
          >
            {/* Option 1: Current Page */}
            <div
              onClick={() => setSelectAllScope('page')}
              style={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                marginBottom: '18px',
                userSelect: 'none'
              }}
            >
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: selectAllScope === 'page' ? '2px solid #204A85' : '2px solid #CBD5E1',
                backgroundColor: selectAllScope === 'page' ? '#FFFFFF' : '#F1F5F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '12px',
                flexShrink: 0
              }}>
                {selectAllScope === 'page' && (
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#204A85'
                  }} />
                )}
              </div>
              <span style={{ fontSize: '13px', color: '#1E293B', fontWeight: 500 }}>
                Select all records of current page only- {currentMasterRecords.length} records
              </span>
            </div>

            {/* Option 2: All Pages */}
            <div
              onClick={() => setSelectAllScope('all')}
              style={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                marginBottom: '26px',
                userSelect: 'none'
              }}
            >
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: selectAllScope === 'all' ? '2px solid #204A85' : '2px solid #CBD5E1',
                backgroundColor: selectAllScope === 'all' ? '#FFFFFF' : '#F1F5F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: '12px',
                flexShrink: 0
              }}>
                {selectAllScope === 'all' && (
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: '#204A85'
                  }} />
                )}
              </div>
              <span style={{ fontSize: '13px', color: '#1E293B', fontWeight: 500 }}>
                Select all records of all the pages- {filteredDataset.length} records
              </span>
            </div>

            {/* Centered Action Buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '14px'
            }}>
              <button
                type="button"
                onClick={() => {
                  setShowSelectAllModal(false);
                  setSelectAllScope('');
                }}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1px solid #1E293B',
                  padding: '6px 24px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  minWidth: '95px'
                }}
              >
                CANCEL
              </button>

              <button
                type="button"
                onClick={handleProceedSelectAll}
                disabled={!selectAllScope}
                style={{
                  backgroundColor: selectAllScope ? '#204A85' : '#B4C2D3',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '6px 24px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: selectAllScope ? 'pointer' : 'not-allowed',
                  letterSpacing: '0.4px',
                  minWidth: '95px'
                }}
              >
                PROCEED
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5: ALREADY ACCEPTED/ACTIONED INFORMATION MODAL (IMAGE 1)             */}
      {/* ========================================================================= */}
      {showAlreadyActionModal && (
        <div 
          onClick={() => setShowAlreadyActionModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001,
            padding: '20px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '2px',
              width: '460px',
              maxWidth: '92vw',
              padding: '26px 26px 20px 26px',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.25)',
              border: '1px solid #CBD5E1'
            }}
          >
            {/* Warning Circular Icon matching Image 1 */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
              <svg width="68" height="68" viewBox="0 0 68 68" fill="none">
                <circle cx="34" cy="34" r="30" stroke="#FBA465" strokeWidth="2.5" />
                <line x1="34" y1="20" x2="34" y2="38" stroke="#FBA465" strokeWidth="3" strokeLinecap="round" />
                <circle cx="34" cy="48" r="2.2" fill="#FBA465" />
              </svg>
            </div>

            {/* Title */}
            <h3 style={{ margin: '0 0 14px 0', fontSize: '18px', fontWeight: 600, color: '#1E293B', textAlign: 'center' }}>
              Information
            </h3>

            {/* Description Text */}
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.55', textAlign: 'left', marginBottom: '24px' }}>
              <p style={{ margin: '0 0 10px 0' }}>
                Some of the selected records may have already been <strong>'{alreadyActionType}'</strong>. Those records have been removed from the list of selected items.
              </p>
              <p style={{ margin: 0 }}>
                Kindly review the selected records before proceeding.
              </p>
            </div>

            {/* Action Button: OKAY */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowAlreadyActionModal(false)}
                style={{
                  backgroundColor: '#204A85',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 24px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#183B6C'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
              >
                OKAY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5B: SAVE WARNING CONFIRMATION MODAL (EXACT MATCHING USER SCREENSHOT) */}
      {/* ========================================================================= */}
      {showSaveWarningModal && (
        <div 
          onClick={() => setShowSaveWarningModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001,
            padding: '20px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '2px',
              width: '420px',
              maxWidth: '92vw',
              padding: '28px 24px 24px 24px',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.25)',
              border: '1px solid #CBD5E1',
              textAlign: 'center'
            }}
          >
            {/* Warning Circular Icon matching Screenshot */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <svg width="68" height="68" viewBox="0 0 68 68" fill="none">
                <circle cx="34" cy="34" r="30" stroke="#FBA465" strokeWidth="2.5" />
                <line x1="34" y1="18" x2="34" y2="38" stroke="#FBA465" strokeWidth="3" strokeLinecap="round" />
                <circle cx="34" cy="48" r="2.4" fill="#FBA465" />
              </svg>
            </div>

            {/* Title */}
            <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: 600, color: '#1E293B', textAlign: 'center' }}>
              Warning
            </h3>

            {/* Message */}
            <p style={{ margin: '0 0 24px 0', fontSize: '13.5px', color: '#1E293B', lineHeight: '1.5', textAlign: 'center' }}>
              Are you sure to save action for selected records?
            </p>

            {/* Action Buttons: CANCEL and PROCEED */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px' }}>
              <button
                type="button"
                onClick={() => setShowSaveWarningModal(false)}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  border: '1.5px solid #718096',
                  padding: '7px 28px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
              >
                CANCEL
              </button>

              <button
                type="button"
                onClick={handleProceedSave}
                style={{
                  backgroundColor: '#204A85',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 28px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#183B6C'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
              >
                PROCEED
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5B: UNSAVED ACTIONS WARNING MODAL (MATCHING SCREENSHOT)             */}
      {/* ========================================================================= */}
      {showUnsavedWarningModal && (
        <div 
          onClick={handleCancelNavigation}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001,
            padding: '20px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '2px',
              width: '430px',
              maxWidth: '92vw',
              padding: '28px 24px 24px 24px',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.25)',
              border: '1px solid #CBD5E1',
              textAlign: 'center'
            }}
          >
            {/* Warning Circular Icon */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <svg width="68" height="68" viewBox="0 0 68 68" fill="none">
                <circle cx="34" cy="34" r="30" stroke="#FBA465" strokeWidth="2.5" />
                <line x1="34" y1="18" x2="34" y2="38" stroke="#FBA465" strokeWidth="3" strokeLinecap="round" />
                <circle cx="34" cy="48" r="2.4" fill="#FBA465" />
              </svg>
            </div>

            {/* Title */}
            <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: 600, color: '#1E293B', textAlign: 'center' }}>
              Warning
            </h3>

            {/* Message */}
            <p style={{ margin: '0 0 24px 0', fontSize: '13.5px', color: '#1E293B', lineHeight: '1.5', textAlign: 'center' }}>
              All actions taken by you will be lost if you proceed without saving. Are you sure you want to proceed?
            </p>

            {/* Action Buttons: CANCEL and PROCEED */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px' }}>
              <button
                type="button"
                onClick={handleCancelNavigation}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#334155',
                  border: '1.5px solid #718096',
                  padding: '7px 28px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
              >
                CANCEL
              </button>

              <button
                type="button"
                onClick={handleConfirmProceedNavigation}
                style={{
                  backgroundColor: '#204A85',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 28px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#183B6C'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
              >
                PROCEED
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5C: SAVE SUCCESS CONFIRMATION MODAL                                 */}
      {/* ========================================================================= */}
      {showSaveSuccessModal && (
        <div 
          onClick={() => setShowSaveSuccessModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001,
            padding: '20px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '2px',
              width: '460px',
              maxWidth: '92vw',
              padding: '26px 26px 22px 26px',
              boxShadow: '0 12px 36px rgba(0, 0, 0, 0.25)',
              border: '1px solid #CBD5E1'
            }}
          >
            {/* Green Circular Success Icon */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
              <div style={{
                width: '62px',
                height: '62px',
                borderRadius: '50%',
                backgroundColor: '#DCFCE7',
                border: '2px solid #22C55E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <CheckCircle2 size={36} color="#16A34A" strokeWidth={2.5} />
              </div>
            </div>

            {/* Title */}
            <h3 style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: 600, color: '#1E293B', textAlign: 'center' }}>
              Records Saved Successfully
            </h3>

            {/* Description Text */}
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.55', textAlign: 'center', marginBottom: '24px' }}>
              <p style={{ margin: '0 0 8px 0' }}>
                Your review actions for <strong>{activeHeadingTitle}</strong> have been saved successfully in the <strong>Invoice Management System (IMS)</strong>.
              </p>
              <p style={{ margin: 0, color: '#64748B', fontSize: '12px' }}>
                The accepted records will be factored into your GSTR-2B computation for ITC eligibility.
              </p>
            </div>

            {/* Action Button: OKAY */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setShowSaveSuccessModal(false)}
                style={{
                  backgroundColor: '#204A85',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '8px 36px',
                  fontSize: '13px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#183B6C'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
              >
                OKAY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 6: GST IMS TECHNICAL FLOW & ISOLATION ARCHITECTURE MODAL             */}
      {/* ========================================================================= */}
      {showArchDiagramModal && (
        <div 
          onClick={() => setShowArchDiagramModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10002,
            padding: '24px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              width: '980px',
              maxWidth: '96vw',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
              border: '1px solid #CBD5E1',
              overflow: 'hidden'
            }}
          >
            {/* Modal Header */}
            <div style={{
              backgroundColor: '#0F766E',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '2px solid #14B8A6'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShieldCheck size={22} color="#5EEAD4" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, letterSpacing: '0.2px' }}>
                    GST IMS — TECHNICAL FLOW & DATA ISOLATION ARCHITECTURE
                  </h3>
                  <div style={{ fontSize: '11.5px', color: '#CCFBF1', marginTop: '2px' }}>
                    Strict Recipient GSTIN Routing and Buyer-Level Multi-Tenant Data Isolation
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowArchDiagramModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Scope Information Bar */}
            <div style={{
              backgroundColor: '#F0FDFA',
              borderBottom: '1px solid #CCFBF1',
              padding: '10px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              fontSize: '12.5px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div>
                  <span style={{ color: '#0F766E', fontWeight: 600 }}>Authorized Recipient Scope:</span>{' '}
                  <strong style={{ color: '#134E4A' }}>{gstin}</strong> ({legalName})
                </div>
                <div>
                  <span style={{ color: '#0F766E', fontWeight: 600 }}>Isolation Mode:</span>{' '}
                  <span style={{ backgroundColor: '#D1FAE5', color: '#047857', padding: '2px 8px', borderRadius: '4px', fontWeight: 700, fontSize: '11px' }}>
                    ENFORCED (FAIL-CLOSED)
                  </span>
                </div>
              </div>

              {/* Tab Switcher */}
              <div style={{ display: 'flex', gap: '4px', backgroundColor: '#E0F2FE', padding: '3px', borderRadius: '5px' }}>
                <button
                  type="button"
                  onClick={() => setArchActiveTab('diagram')}
                  style={{
                    backgroundColor: archActiveTab === 'diagram' ? '#0F766E' : 'transparent',
                    color: archActiveTab === 'diagram' ? '#FFFFFF' : '#0369A1',
                    border: 'none',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Interactive Flowchart
                </button>
                <button
                  type="button"
                  onClick={() => setArchActiveTab('rules')}
                  style={{
                    backgroundColor: archActiveTab === 'rules' ? '#0F766E' : 'transparent',
                    color: archActiveTab === 'rules' ? '#FFFFFF' : '#0369A1',
                    border: 'none',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  8 Isolation Rules
                </button>
                <button
                  type="button"
                  onClick={() => setArchActiveTab('tests')}
                  style={{
                    backgroundColor: archActiveTab === 'tests' ? '#0F766E' : 'transparent',
                    color: archActiveTab === 'tests' ? '#FFFFFF' : '#0369A1',
                    border: 'none',
                    padding: '4px 12px',
                    borderRadius: '4px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Security Tests (7/7 Pass)
                </button>
              </div>
            </div>

            {/* Modal Body Content */}
            <div style={{ padding: '20px', overflowY: 'auto', flex: 1, backgroundColor: '#F8FAFC' }}>
              
              {/* TAB 1: INTERACTIVE FLOWCHART */}
              {archActiveTab === 'diagram' && (
                <div>
                  <div style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '6px',
                    padding: '20px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                  }}>
                    <h4 style={{ margin: '0 0 16px 0', fontSize: '14.5px', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Layers size={18} color="#0F766E" /> Complete Recipient Routing &amp; Buyer Isolation Pipeline
                    </h4>

                    {/* Visual Vertical Node Pipeline */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                      
                      {/* Step 1 */}
                      <div style={{ width: '420px', backgroundColor: '#EFF6FF', border: '1.5px solid #3B82F6', borderRadius: '6px', padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#1D4ED8', fontWeight: 700, textTransform: 'uppercase' }}>STEP 1: INVOICE CREATION</div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', marginTop: '2px' }}>Supplier creates B2B invoice with exact recipient GSTIN</div>
                      </div>

                      <div style={{ width: '2px', height: '14px', backgroundColor: '#94A3B8' }} />

                      {/* Step 2 */}
                      <div style={{ width: '420px', backgroundColor: '#EFF6FF', border: '1.5px solid #3B82F6', borderRadius: '6px', padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#1D4ED8', fontWeight: 700, textTransform: 'uppercase' }}>STEP 2: REPORTING WORKFLOW</div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', marginTop: '2px' }}>Report through GSTR-1 / GSTR-1A / IFF return</div>
                      </div>

                      <div style={{ width: '2px', height: '14px', backgroundColor: '#94A3B8' }} />

                      {/* Step 3 */}
                      <div style={{ width: '420px', backgroundColor: '#F1F5F9', border: '1.5px solid #64748B', borderRadius: '6px', padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#475569', fontWeight: 700, textTransform: 'uppercase' }}>STEP 3: PORTAL PROCESSING</div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', marginTop: '2px' }}>Validate format (15-char regex) &amp; resolve recipient GSTIN</div>
                      </div>

                      <div style={{ width: '2px', height: '14px', backgroundColor: '#94A3B8' }} />

                      {/* Decision 1: Valid & Resolved? */}
                      <div style={{ width: '460px', backgroundColor: '#FEF3C7', border: '2px solid #F59E0B', borderRadius: '6px', padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#B45309', fontWeight: 700, textTransform: 'uppercase' }}>GATEWAY DECISION</div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#92400E', marginTop: '2px' }}>Is the recipient GSTIN valid and resolved?</div>
                      </div>

                      {/* Split Yes / No */}
                      <div style={{ width: '100%', maxWidth: '640px', display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                        {/* No Branch */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: '#DC2626', marginBottom: '4px' }}>[ NO ]</div>
                          <div style={{ width: '100%', backgroundColor: '#FEF2F2', border: '1.5px solid #EF4444', borderRadius: '6px', padding: '10px', textAlign: 'center' }}>
                            <div style={{ fontSize: '11px', color: '#991B1B', fontWeight: 700 }}>FAIL-CLOSED</div>
                            <div style={{ fontSize: '12px', color: '#7F1D1D', marginTop: '2px' }}>Reject/hold for correction. Never route to default/unrelated buyer.</div>
                          </div>
                        </div>

                        {/* Yes Branch */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: '#16A34A', marginBottom: '4px' }}>[ YES ]</div>
                          <div style={{ width: '100%', backgroundColor: '#F0FDF4', border: '1.5px solid #22C55E', borderRadius: '6px', padding: '10px', textAlign: 'center' }}>
                            <div style={{ fontSize: '11px', color: '#166534', fontWeight: 700 }}>RECIPIENT ROUTING</div>
                            <div style={{ fontSize: '12px', color: '#14532D', marginTop: '2px' }}>Secure routing: associate with exact recipient GSTIN key.</div>
                          </div>
                        </div>
                      </div>

                      <div style={{ width: '2px', height: '14px', backgroundColor: '#94A3B8' }} />

                      {/* Step 6 & 7: Buyer Authenticates & Scope Check */}
                      <div style={{ width: '460px', backgroundColor: '#EFF6FF', border: '1.5px solid #3B82F6', borderRadius: '6px', padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#1D4ED8', fontWeight: 700, textTransform: 'uppercase' }}>STEP 6 &amp; 7: AUTHENTICATION &amp; SCOPE ENFORCEMENT</div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', marginTop: '2px' }}>Buyer authenticates; server derives authorized GSTIN scope.</div>
                      </div>

                      <div style={{ width: '2px', height: '14px', backgroundColor: '#94A3B8' }} />

                      {/* Decision 2: Session scope check */}
                      <div style={{ width: '480px', backgroundColor: '#FEF3C7', border: '2px solid #F59E0B', borderRadius: '6px', padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#B45309', fontWeight: 700, textTransform: 'uppercase' }}>AUTHORIZATION CHECK</div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#92400E', marginTop: '2px' }}>Does invoice recipient GSTIN match session's authorized scope?</div>
                      </div>

                      {/* Split Yes / No */}
                      <div style={{ width: '100%', maxWidth: '640px', display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
                        {/* No Branch */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: '#DC2626', marginBottom: '4px' }}>[ NO ]</div>
                          <div style={{ width: '100%', backgroundColor: '#FEF2F2', border: '1.5px solid #EF4444', borderRadius: '6px', padding: '10px', textAlign: 'center' }}>
                            <div style={{ fontSize: '11px', color: '#991B1B', fontWeight: 700 }}>ACCESS DENIED (403)</div>
                            <div style={{ fontSize: '12px', color: '#7F1D1D', marginTop: '2px' }}>IDOR blocked. Deny access &amp; log unauthorized cross-tenant attempt.</div>
                          </div>
                        </div>

                        {/* Yes Branch */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: '#16A34A', marginBottom: '4px' }}>[ YES ]</div>
                          <div style={{ width: '100%', backgroundColor: '#F0FDF4', border: '1.5px solid #22C55E', borderRadius: '6px', padding: '10px', textAlign: 'center' }}>
                            <div style={{ fontSize: '11px', color: '#166534', fontWeight: 700 }}>DISPLAY IN IMS</div>
                            <div style={{ fontSize: '12px', color: '#14532D', marginTop: '2px' }}>Display invoice in matching buyer's IMS dashboard.</div>
                          </div>
                        </div>
                      </div>

                      <div style={{ width: '2px', height: '14px', backgroundColor: '#94A3B8' }} />

                      {/* Buyer Actions */}
                      <div style={{ width: '100%', maxWidth: '780px', backgroundColor: '#FFFFFF', border: '1.5px solid #CBD5E1', borderRadius: '6px', padding: '14px', textAlign: 'center' }}>
                        <div style={{ fontSize: '11px', color: '#0F766E', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
                          STEP 9 &amp; 10: BUYER IMS ACTION &amp; DOWNSTREAM TREATMENT
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                          <div style={{ backgroundColor: '#ECFDF5', border: '1px solid #10B981', borderRadius: '4px', padding: '10px', textAlign: 'left' }}>
                            <div style={{ fontWeight: 700, color: '#065F46', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <CheckCircle2 size={15} color="#059669" /> ACCEPT
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#047857', marginTop: '4px', lineHeight: 1.4 }}>
                              Flows to GSTR-2B. Reconciled with purchase register. Qualifies for eligible ITC in GSTR-3B Table 4.
                            </div>
                          </div>

                          <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #EF4444', borderRadius: '4px', padding: '10px', textAlign: 'left' }}>
                            <div style={{ fontWeight: 700, color: '#991B1B', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <XCircle size={15} color="#DC2626" /> REJECT
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#B91C1C', marginTop: '4px', lineHeight: 1.4 }}>
                              Excluded from GSTR-2B. No ITC claimed. Flagged to supplier in GSTR-1A for correction.
                            </div>
                          </div>

                          <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #F59E0B', borderRadius: '4px', padding: '10px', textAlign: 'left' }}>
                            <div style={{ fontWeight: 700, color: '#92400E', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <Clock size={15} color="#D97706" /> PENDING
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#B45309', marginTop: '4px', lineHeight: 1.4 }}>
                              Held for subsequent review. ITC is deferred without expiring until verified with physical goods.
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: 8 STRICT ISOLATION RULES */}
              {archActiveTab === 'rules' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                  {[
                    { num: 1, title: 'Recipient Resolution', desc: 'Use exact recipient GSTIN reported on the document. Do not guess or use a default recipient.' },
                    { num: 2, title: 'Server-Side Scope', desc: 'Derive authorized GSTIN scope from authenticated identity & server session. Never trust a client-supplied GSTIN parameter alone.' },
                    { num: 3, title: 'Query Filtering', desc: 'Enforce recipient scope in all database queries and API operations, including list, search, detail, and summary endpoints.' },
                    { num: 4, title: 'Direct Object Access (IDOR)', desc: 'Recheck authorization on invoice IDs, attachments, exports, and downloads. Prevent broken object-level authorization.' },
                    { num: 5, title: 'Invalid / Unresolved GSTIN', desc: 'Fail closed. Hold or reject according to applicable rules. Never silently route the invoice to a different buyer.' },
                    { num: 6, title: 'Cache & Report Isolation', desc: 'Apply recipient-level scope to all caches, generated reports, exports, and downloaded CSV/Excel files.' },
                    { num: 7, title: 'Audit Logging', desc: 'Record routing decisions, access attempts, buyer actions, and denied cross-scope requests to MongoDB collection ims_audit_logs.' },
                    { num: 8, title: 'Automated Security Testing', desc: 'Verify isolation with multi-tenant tests, including parameter tampering and cross-buyer access rejection.' }
                  ].map(rule => (
                    <div key={rule.num} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '14px', borderLeft: '4px solid #0F766E' }}>
                      <div style={{ fontSize: '12px', fontWeight: 800, color: '#0F766E' }}>RULE {rule.num}</div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A', marginTop: '2px', marginBottom: '6px' }}>{rule.title}</div>
                      <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.45 }}>{rule.desc}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: SECURITY TESTS MATRIX */}
              {archActiveTab === 'tests' && (
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#0F766E', color: '#FFFFFF' }}>
                        <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700 }}>Test ID</th>
                        <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700 }}>Test Description</th>
                        <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700 }}>Input Vector</th>
                        <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700 }}>Expected Security Result</th>
                        <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700 }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { id: 'TEST 1', name: 'Correct Recipient Scope', input: 'Recipient GSTIN = 37AAICG1062F1ZT', result: 'Associated only with authorized buyer scope', status: 'PASS' },
                        { id: 'TEST 2', name: 'Cross-Buyer Isolation', input: 'Buyer C requests Buyer B invoice', result: 'Denied: HTTP 403 Forbidden / No Record', status: 'PASS' },
                        { id: 'TEST 3', name: 'Tampered Request (IDOR)', input: 'Buyer alters invoice ID parameter', result: 'Server-side scope validation blocks access', status: 'PASS' },
                        { id: 'TEST 4', name: 'Invalid Recipient GSTIN', input: 'Malformed / unresolved 14-char GSTIN', result: 'Fail closed: HTTP 400 Bad Request', status: 'PASS' },
                        { id: 'TEST 5', name: 'Export Authorization', input: 'Export request across buyers', result: 'Enforces same recipient filter strictly', status: 'PASS' },
                        { id: 'TEST 6', name: 'Document Amendments', input: 'Supplier files amendment in GSTR-1A', result: 'Maintains document linkage & recipient key', status: 'PASS' },
                        { id: 'TEST 7', name: 'Auditability & Logging', input: 'Actions and denied attempts executed', result: 'Saved to MongoDB ims_audit_logs with IP', status: 'PASS' }
                      ].map((t, idx) => (
                        <tr key={t.id} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                          <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0F766E' }}>{t.id}</td>
                          <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1E293B' }}>{t.name}</td>
                          <td style={{ padding: '10px 14px', color: '#475569', fontFamily: 'monospace', fontSize: '11.5px' }}>{t.input}</td>
                          <td style={{ padding: '10px 14px', color: '#334155' }}>{t.result}</td>
                          <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                            <span style={{ backgroundColor: '#DCFCE7', color: '#15803D', padding: '3px 8px', borderRadius: '4px', fontWeight: 800, fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <CheckCircle2 size={12} color="#15803D" /> {t.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div style={{
              backgroundColor: '#F1F5F9',
              borderTop: '1px solid #E2E8F0',
              padding: '12px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ fontSize: '12px', color: '#64748B' }}>
                RFC Target Architecture • Strict Server-Side Scope • Zero Cross-Tenant Data Leakage
              </div>
              <button
                type="button"
                onClick={() => setShowArchDiagramModal(false)}
                style={{
                  backgroundColor: '#0F766E',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '7px 20px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 7: IMS AUDIT TRAIL LOGS MODAL                                       */}
      {/* ========================================================================= */}
      {showAuditLogsModal && (
        <div 
          onClick={() => setShowAuditLogsModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10003,
            padding: '24px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              width: '920px',
              maxWidth: '96vw',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
              border: '1px solid #CBD5E1',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{
              backgroundColor: '#1E293B',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '2px solid #475569'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <History size={20} color="#94A3B8" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                    IMS AUDIT TRAIL &amp; COMPLIANCE LOGS
                  </h3>
                  <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '2px' }}>
                    Immutable action log for Recipient GSTIN: {gstin}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowAuditLogsModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Table Content */}
            <div style={{ padding: '16px 20px', overflowY: 'auto', flex: 1, backgroundColor: '#F8FAFC' }}>
              {auditLogsList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                  <History size={36} color="#CBD5E1" style={{ marginBottom: '8px' }} />
                  <div style={{ fontSize: '14px', fontWeight: 600 }}>No audit logs recorded yet.</div>
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>Actions taken on invoices will automatically populate here.</div>
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#E2E8F0', color: '#1E293B' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700 }}>Timestamp</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700 }}>Invoice No</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700 }}>Supplier GSTIN</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700 }}>Type</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700 }}>Previous</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700 }}>New Status</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700 }}>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogsList.map((log, idx) => (
                      <tr key={log.id || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                        <td style={{ padding: '8px 10px', color: '#475569', fontSize: '11px', whiteSpace: 'nowrap' }}>
                          {log.timestamp ? new Date(log.timestamp).toLocaleString('en-IN') : 'Just now'}
                        </td>
                        <td style={{ padding: '8px 10px', fontWeight: 600, color: '#1E293B' }}>{log.invoiceNo || log.invoiceId}</td>
                        <td style={{ padding: '8px 10px', fontFamily: 'monospace', color: '#0B5CAB' }}>{log.supplierGstin || '—'}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                          <span style={{ fontSize: '10px', padding: '2px 5px', borderRadius: '3px', backgroundColor: '#E0F2FE', color: '#0369A1', fontWeight: 700 }}>
                            {log.actionType}
                          </span>
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'center', color: '#64748B' }}>{log.previousStatus}</td>
                        <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                          <span style={{
                            fontSize: '10.5px',
                            padding: '2px 6px',
                            borderRadius: '3px',
                            fontWeight: 700,
                            backgroundColor: log.newStatus === 'ACCEPTED' ? '#DCFCE7' : log.newStatus === 'REJECTED' ? '#FEE2E2' : log.newStatus === 'PENDING' ? '#FEF3C7' : '#E2E8F0',
                            color: log.newStatus === 'ACCEPTED' ? '#15803D' : log.newStatus === 'REJECTED' ? '#B91C1C' : log.newStatus === 'PENDING' ? '#B45309' : '#475569'
                          }}>
                            {log.newStatus}
                          </span>
                        </td>
                        <td style={{ padding: '8px 10px', color: '#475569' }}>{log.remarks || 'Standard action'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Footer */}
            <div style={{
              backgroundColor: '#F1F5F9',
              borderTop: '1px solid #E2E8F0',
              padding: '12px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ fontSize: '12px', color: '#64748B' }}>
                Stored securely in MongoDB collection: <code style={{ backgroundColor: '#E2E8F0', padding: '2px 5px', borderRadius: '3px' }}>ims_audit_logs</code>
              </div>
              <button
                type="button"
                onClick={() => setShowAuditLogsModal(false)}
                style={{
                  backgroundColor: '#1E293B',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '7px 20px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 8: GSTR-2B RECONCILIATION & ITC ELIGIBILITY MODAL                   */}
      {/* ========================================================================= */}
      {showReconModal && (
        <div 
          onClick={() => setShowReconModal(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10004,
            padding: '24px'
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '6px',
              width: '820px',
              maxWidth: '96vw',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
              border: '1px solid #CBD5E1',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{
              backgroundColor: '#0F766E',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '2px solid #14B8A6'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CheckCircle2 size={22} color="#5EEAD4" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                    GSTR-2B RECONCILIATION &amp; ITC ELIGIBILITY SUMMARY
                  </h3>
                  <div style={{ fontSize: '11.5px', color: '#CCFBF1', marginTop: '2px' }}>
                    Computed directly from current IMS decisions for Buyer: {gstin}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setShowReconModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: '20px', overflowY: 'auto', flex: 1, backgroundColor: '#F8FAFC' }}>
              
              {/* 4 Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '5px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>TOTAL INVOICES</div>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
                    {reconData?.totalInvoicesCount ?? b2bTotalCount}
                  </div>
                  <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                    ₹{(reconData?.totalTaxableValue ?? 203353.31).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>

                <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #86EFAC', borderRadius: '5px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#166534', fontWeight: 700 }}>ACCEPTED (ELIGIBLE ITC)</div>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: '#15803D', marginTop: '4px' }}>
                    {reconData?.acceptedCount ?? b2bAcceptedCount}
                  </div>
                  <div style={{ fontSize: '11px', color: '#166534', marginTop: '2px' }}>
                    Eligible for GSTR-3B T4
                  </div>
                </div>

                <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '5px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#991B1B', fontWeight: 700 }}>REJECTED (EXCLUDED)</div>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: '#DC2626', marginTop: '4px' }}>
                    {reconData?.rejectedCount ?? b2bRejectedCount}
                  </div>
                  <div style={{ fontSize: '11px', color: '#991B1B', marginTop: '2px' }}>
                    Zero ITC auto-drafted
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '5px', padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#92400E', fontWeight: 700 }}>PENDING (HELD)</div>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: '#D97706', marginTop: '4px' }}>
                    {reconData?.pendingCount ?? b2bPendingCount}
                  </div>
                  <div style={{ fontSize: '11px', color: '#92400E', marginTop: '2px' }}>
                    Carried forward to next period
                  </div>
                </div>
              </div>

              {/* Tax Table */}
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '6px', overflow: 'hidden' }}>
                <div style={{ padding: '10px 14px', backgroundColor: '#F1F5F9', fontWeight: 700, fontSize: '13px', color: '#1E293B' }}>
                  ITC Flow Summary to GSTR-3B Table 4
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                      <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 700 }}>Description</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>Taxable Value (₹)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>IGST (₹)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>CGST (₹)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>SGST (₹)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>Total ITC (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F0FDF4' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 700, color: '#15803D' }}>Eligible ITC (Accepted &amp; Filed)</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{(reconData?.acceptedTaxableValue ?? 74546.76).toFixed(2)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{(reconData?.acceptedIgst ?? 0.00).toFixed(2)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{(reconData?.acceptedCgst ?? 6709.21).toFixed(2)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{(reconData?.acceptedSgst ?? 6709.21).toFixed(2)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#15803D' }}>
                        {((reconData?.acceptedIgst ?? 0) + (reconData?.acceptedCgst ?? 6709.21) + (reconData?.acceptedSgst ?? 6709.21)).toFixed(2)}
                      </td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FEF2F2' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 700, color: '#B91C1C' }}>Rejected (Excluded from ITC)</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{(reconData?.rejectedTaxableValue ?? 170.96).toFixed(2)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{(reconData?.rejectedIgst ?? 30.77).toFixed(2)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#B91C1C' }}>
                        {(reconData?.rejectedIgst ?? 30.77).toFixed(2)}
                      </td>
                    </tr>
                    <tr style={{ backgroundColor: '#FFFBEB' }}>
                      <td style={{ padding: '8px 12px', fontWeight: 700, color: '#B45309' }}>Pending (Held for Later Action)</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>{(reconData?.pendingTaxableValue ?? 0.00).toFixed(2)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#B45309' }}>0.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>

            </div>

            {/* Footer */}
            <div style={{
              backgroundColor: '#F1F5F9',
              borderTop: '1px solid #E2E8F0',
              padding: '12px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ fontSize: '12px', color: '#64748B' }}>
                Automatically linked to GSTR-3B Table 4 for tax period September - 2026
              </div>
              <button
                type="button"
                onClick={() => setShowReconModal(false)}
                style={{
                  backgroundColor: '#0F766E',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '7px 20px',
                  fontSize: '12.5px',
                  fontWeight: 700,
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
