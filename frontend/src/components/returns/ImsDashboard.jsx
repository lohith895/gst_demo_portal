import React, { useState } from 'react';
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
  ChevronDown
} from 'lucide-react';

export default function ImsDashboard({ 
  currentTaxpayer, 
  onNavigate, 
  initialView = 'inward_supplies',
  onOpenInwardOnline,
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
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Taxpayer identifiers
  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const tradeName = currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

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
      filingDate: '10/10/2026',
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
      filingDate: '09/10/2026',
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
      imsStatus: 'NO_ACTION',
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
      imsStatus: 'NO_ACTION',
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
      filingDate: '10/10/2026',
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
      filingDate: '10/10/2026',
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
      filingDate: '10/10/2026',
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
      filingDate: '10/10/2026',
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

  // Dynamic counts for B2B Invoices
  const b2bNoActionCount = b2bInvoices.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const b2bAcceptedCount = b2bInvoices.filter(i => i.imsStatus === 'ACCEPTED').length;
  const b2bRejectedCount = b2bInvoices.filter(i => i.imsStatus === 'REJECTED').length;
  const b2bPendingCount = b2bInvoices.filter(i => i.imsStatus === 'PENDING').length;
  const b2bTotalCount = b2bInvoices.length;

  // Dynamic Counts for All 4 ISD Rows (Screenshot 1: 1, 1, 1, 1 each)
  const isdInvNoAction = isdInvoices.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const isdInvAccepted = isdInvoices.filter(i => i.imsStatus === 'ACCEPTED').length;
  const isdInvRejected = isdInvoices.filter(i => i.imsStatus === 'REJECTED').length;
  const isdInvPending = isdInvoices.filter(i => i.imsStatus === 'PENDING').length;

  const isdAmdNoAction = isdInvoicesAmended.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const isdAmdAccepted = isdInvoicesAmended.filter(i => i.imsStatus === 'ACCEPTED').length;
  const isdAmdRejected = isdInvoicesAmended.filter(i => i.imsStatus === 'REJECTED').length;
  const isdAmdPending = isdInvoicesAmended.filter(i => i.imsStatus === 'PENDING').length;

  const isdCnNoAction = isdCreditNotes.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const isdCnAccepted = isdCreditNotes.filter(i => i.imsStatus === 'ACCEPTED').length;
  const isdCnRejected = isdCreditNotes.filter(i => i.imsStatus === 'REJECTED').length;
  const isdCnPending = isdCreditNotes.filter(i => i.imsStatus === 'PENDING').length;

  const isdCnaNoAction = isdCreditNotesAmended.filter(i => !i.imsStatus || i.imsStatus === 'NO_ACTION').length;
  const isdCnaAccepted = isdCreditNotesAmended.filter(i => i.imsStatus === 'ACCEPTED').length;
  const isdCnaRejected = isdCreditNotesAmended.filter(i => i.imsStatus === 'REJECTED').length;
  const isdCnaPending = isdCreditNotesAmended.filter(i => i.imsStatus === 'PENDING').length;

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      showNotification('IMS Dashboard data successfully synchronized with GSTN server.');
    }, 600);
  };

  // Generic function to open Master Table view for any clicked heading
  const handleOpenHeadingDetail = (headingTitle, initialStatus = 'ALL') => {
    setActiveHeadingTitle(headingTitle);
    setStatusFilter(initialStatus);
    setSearchTerm('');
    setMasterPage(1);
    setSelectedRecords({});
    setViewMode('b2b_detail');
  };

  // Safe navigation back to Inward Supplies Summary
  const handleBackToSummary = () => {
    if (activeHeadingTitle.startsWith('ISD')) {
      setActiveCategoryTab('isd');
    } else if (activeHeadingTitle.startsWith('IMPG')) {
      setActiveCategoryTab('import_goods');
    } else {
      setActiveCategoryTab('all_other_itc');
    }
    setViewMode('inward_supplies');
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

  // Set action for an item in the active dataset
  const handleSetRowAction = (id, targetAction) => {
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

  // Reset actions for current active heading
  const handleResetActions = () => {
    const resetIsdList = (prev) => prev.map((inv, idx) => ({
      ...inv,
      imsStatus: idx === 1 ? 'ACCEPTED' : idx === 2 ? 'REJECTED' : idx === 3 ? 'PENDING' : 'NO_ACTION'
    }));

    switch (activeHeadingTitle) {
      case 'ISD - Invoice':
        setIsdInvoices(resetIsdList);
        break;
      case 'ISD - Invoices (Amendments)':
        setIsdInvoicesAmended(resetIsdList);
        break;
      case 'ISD - Credit Notes':
        setIsdCreditNotes(resetIsdList);
        break;
      case 'ISD - Credit Notes (Amendments)':
        setIsdCreditNotesAmended(resetIsdList);
        break;
      case 'IMPG - Import of goods from overseas':
        setImpgInvoices(prev => prev.map(inv => ({ ...inv, imsStatus: 'NO_ACTION' })));
        break;
      case 'B2B - Invoices':
        setB2bInvoices(prev => prev.map((inv, idx) => ({
          ...inv,
          imsStatus: (idx === 1 || idx === 3) ? 'ACCEPTED' : 'NO_ACTION'
        })));
        break;
      default:
        break;
    }
    showNotification(`Actions reset to initial status for ${activeHeadingTitle}.`);
  };

  const handleSelectAll = (e) => {
    const checked = e.target.checked;
    const newSel = {};
    if (checked) {
      currentDataset.forEach(i => { newSel[i.id] = true; });
    }
    setSelectedRecords(newSel);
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
        `"${i.sNo}","${i.supplierGstin || ''}","${i.supplierName || ''}","${i.invNo || ''}","${i.type || ''}","${i.imsStatus || ''}","${i.source || ''}","${i.returnPeriod || ''}","${i.filingStatus || ''}","${i.filingDate || ''}","${i.frequency || ''}","${i.invDate || ''}",${Number(i.invValue) || 0},"${i.pos || ''}",${Number(i.taxableValue) || 0},${Number(i.igst) || 0},${Number(i.cgst) || 0},${Number(i.sgst) || 0},${Number(i.cess) || 0},"${i.remarks || ''}"`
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
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'NO_ACTION' && row.imsStatus !== 'NO_ACTION') return false;
      if (statusFilter !== 'NO_ACTION' && row.imsStatus !== statusFilter) return false;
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
            onClick={() => onNavigate && onNavigate('dashboard')}
            style={{ color: '#0B5CAB', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Dashboard
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span 
            onClick={() => onNavigate && onNavigate('returns')}
            style={{ color: '#0B5CAB', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Returns
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span 
            onClick={() => setViewMode('dashboard')}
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
                onClick={() => setShowComputeModal(true)}
                style={{
                  backgroundColor: '#A8BED9',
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
                COMPUTE GSTR-2B (SEP 2026)
              </button>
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
                    {['ALL', 'NO_ACTION', 'ACCEPTED', 'REJECTED', 'PENDING'].map(st => (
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
                        {st === 'NO_ACTION' ? 'No Action' : st === 'ALL' ? 'All Invoices' : st.charAt(0) + st.slice(1).toLowerCase()}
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
                        checked={currentMasterRecords.length > 0 && currentMasterRecords.every(r => selectedRecords[r.id])}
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

                    <th style={{ padding: '9px 8px', textAlign: 'center', width: '65px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Accept
                    </th>

                    {!activeHeadingTitle.startsWith('IMPG') && (
                      <th style={{ padding: '9px 8px', textAlign: 'center', width: '65px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                        Reject
                      </th>
                    )}

                    <th style={{ padding: '9px 8px', textAlign: 'center', width: '65px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                      Pending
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
                        <td style={{ padding: '6px 8px', textAlign: 'center', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          <button
                            onClick={() => handleSetRowAction(row.id, 'ACCEPTED')}
                            title="Accept Document"
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              border: '1.5px solid #16A34A',
                              backgroundColor: row.imsStatus === 'ACCEPTED' ? '#DCFCE7' : '#FFFFFF',
                              color: '#16A34A',
                              fontWeight: 700,
                              fontSize: '11px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0
                            }}
                          >
                            A
                          </button>
                        </td>

                        {/* Reject Button (R circle) - hidden if import of goods */}
                        {!activeHeadingTitle.startsWith('IMPG') && (
                          <td style={{ padding: '6px 8px', textAlign: 'center', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                            <button
                              onClick={() => handleSetRowAction(row.id, 'REJECTED')}
                              title="Reject Document"
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                border: '1.5px solid #DC2626',
                                backgroundColor: row.imsStatus === 'REJECTED' ? '#FEE2E2' : '#FFFFFF',
                                color: '#DC2626',
                                fontWeight: 700,
                                fontSize: '11px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                padding: 0
                              }}
                            >
                              R
                            </button>
                          </td>
                        )}

                        {/* Pending Button (P circle) */}
                        <td style={{ padding: '6px 8px', textAlign: 'center', borderRight: '1px solid #CBD5E1', backgroundColor: rowBg }}>
                          <button
                            onClick={() => handleSetRowAction(row.id, 'PENDING')}
                            title="Pending Document"
                            style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              border: '1.5px solid #D97706',
                              backgroundColor: row.imsStatus === 'PENDING' ? '#FEF3C7' : '#FFFFFF',
                              color: '#D97706',
                              fontWeight: 700,
                              fontSize: '11px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              padding: 0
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
                          {row.source}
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
                          {row.filingDate}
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
                onClick={handleResetActions}
                style={{
                  backgroundColor: '#A8BED9',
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
                RESET
              </button>

              <button
                onClick={() => {
                  showNotification(`All actions for ${activeHeadingTitle} saved successfully in Invoice Management System (IMS).`);
                }}
                style={{
                  backgroundColor: '#A8BED9',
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
                SAVE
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
                  onClick={() => {
                    setShowComputeModal(false);
                    showNotification('GSTR-2B for September 2026 successfully re-computed with latest IMS actions.');
                  }}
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

    </div>
  );
}
