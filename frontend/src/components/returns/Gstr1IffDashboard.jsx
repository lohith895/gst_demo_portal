import React, { useState, useEffect, useMemo } from 'react';
import { 
  Globe, 
  RotateCw, 
  HelpCircle, 
  FileText, 
  ChevronUp, 
  ChevronDown, 
  CheckCircle2, 
  AlertCircle,
  Info, 
  X,
  Download,
  Eye,
  FileSpreadsheet,
  Trash2,
  Edit2,
  Search
} from 'lucide-react';
import { 
  isMonthFiled, 
  markMonthAsFiled, 
  resetMonthFiling, 
  resetAllGstr1PeriodData,
  normalizeMonthName,
  isPeriodReset,
  getUserB2bInvoices, 
  saveUserB2bInvoice,
  deleteUserB2bInvoice,
  getUserB2clInvoices,
  saveUserB2clInvoice,
  deleteUserB2clInvoice,
  getUserExportInvoices,
  saveUserExportInvoice,
  deleteUserExportInvoice,
  getUserB2csRecords,
  saveUserB2csRecord,
  deleteUserB2csRecord,
  getUserCdnrNotes,
  saveUserCdnrNote,
  deleteUserCdnrNote,
  getUserCdnurNotes,
  saveUserCdnurNote,
  deleteUserCdnurNote,
  getUserAdvanceTaxRecords,
  saveUserAdvanceTaxRecord,
  deleteUserAdvanceTaxRecord,
  getUserAdvanceAdjustmentRecords,
  saveUserAdvanceAdjustmentRecord,
  deleteUserAdvanceAdjustmentRecord,
  getUserHsnSummaries,
  saveUserHsnSummary,
  deleteUserHsnSummary,
  getUserDocumentsIssued,
  saveUserDocumentsIssued,
  getNilValues,
  saveNilValues,
  getMonthCode,
  getMonthArn,
  getUserEcoTcsRecords,
  saveUserEcoTcsRecord,
  deleteUserEcoTcsRecord,
  getUserSec95R2rRecords,
  saveUserSec95R2rRecord,
  deleteUserSec95R2rRecord,
  getUserSec95R2uRecords,
  saveUserSec95R2uRecord,
  deleteUserSec95R2uRecord,
  getUserSec95U2rRecords,
  saveUserSec95U2rRecord,
  deleteUserSec95U2rRecord,
  getUserSec95U2uRecords,
  saveUserSec95U2uRecord,
  deleteUserSec95U2uRecord
} from '../../services/returnsFilingState';
const Gstr1AddInvoice = React.lazy(() => import('./Gstr1AddInvoice'));
const Gstr1AddB2clInvoice = React.lazy(() => import('./Gstr1AddB2clInvoice'));
const Gstr1AddExportInvoice = React.lazy(() => import('./Gstr1AddExportInvoice'));
const Gstr1AddB2csDetails = React.lazy(() => import('./Gstr1AddB2csDetails'));
const Gstr1AddCdnrNote = React.lazy(() => import('./Gstr1AddCdnrNote'));
const Gstr1AddCdnurNote = React.lazy(() => import('./Gstr1AddCdnurNote'));
const Gstr1AddAdvanceTaxDetails = React.lazy(() => import('./Gstr1AddAdvanceTaxDetails'));
const Gstr1AddAdvanceAdjustmentDetails = React.lazy(() => import('./Gstr1AddAdvanceAdjustmentDetails'));
const Gstr1AddEcoTcsDetails = React.lazy(() => import('./Gstr1AddEcoTcsDetails'));
const Gstr1AddSec95R2rDetails = React.lazy(() => import('./Gstr1AddSec95R2rDetails'));
const Gstr1AddSec95R2uDetails = React.lazy(() => import('./Gstr1AddSec95R2uDetails'));
const Gstr1AddSec95U2rDetails = React.lazy(() => import('./Gstr1AddSec95U2rDetails'));
const Gstr1AddSec95U2uDetails = React.lazy(() => import('./Gstr1AddSec95U2uDetails'));
const Gstr1ConsolidatedSummary = React.lazy(() => import('./Gstr1ConsolidatedSummary'));
import { api } from '../../services/api';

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
    setAddRecordOpen(prev => !prev);
  };

  const handleToggleAmendRecord = () => {
    setAmendRecordOpen(prev => {
      const next = !prev;
      if (next) {
        setEInvoiceOpen(false);
      }
      return next;
    });
  };

  const handleToggleEInvoice = () => {
    setEInvoiceOpen(prev => {
      const next = !prev;
      if (next) {
        setAmendRecordOpen(false);
      }
      return next;
    });
  };
  const [selectedTile, setSelectedTile] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedRecipientForInvoices, setSelectedRecipientForInvoices] = useState(null);
  const [b2bSubTab, setB2bSubTab] = useState('recipient_count'); // 'recipient_count' | 'pending_records'
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [showExportGuidanceModal, setShowExportGuidanceModal] = useState(false);
  const [exportModalAction, setExportModalAction] = useState('landing');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showAdvisoryModal, setShowAdvisoryModal] = useState(false);
  const [refreshToast, setRefreshToast] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showCdnrBanner, setShowCdnrBanner] = useState(true);
  const [showCdnurBanner, setShowCdnurBanner] = useState(true);

  const [hsnTab, setHsnTab] = useState('b2b');
  const [hsnInput, setHsnInput] = useState('');
  const [hsnSelected, setHsnSelected] = useState(false);
  const [hsnDesc, setHsnDesc] = useState('');
  const [hsnDescHsn, setHsnDescHsn] = useState('');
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
  const [hsnDropdownOpen, setHsnDropdownOpen] = useState(false);
  const [stagedHsnB2b, setStagedHsnB2b] = useState([]);
  const [stagedHsnB2c, setStagedHsnB2c] = useState([]);
  const [stagedSearch, setStagedSearch] = useState('');
  const [stagedPageSize, setStagedPageSize] = useState('10');
  const [userMasterItems, setUserMasterItems] = useState([]);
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

  const HSN_MASTER_OPTIONS = [
    { code: '7114', description: 'ARTICLES OF GOLDSMITHS OR SILVERSMIT', type: 'GOODS', rate: 18 },
    { code: '998313', description: 'Information technology (IT) consulting and software support services', type: 'SERVICES', rate: 18 },
    { code: '998311', description: 'Management consulting and business advisory services', type: 'SERVICES', rate: 18 },
    { code: '998314', description: 'Information technology (IT) design and development services', type: 'SERVICES', rate: 18 },
    { code: '998319', description: 'Other information technology services n.e.c.', type: 'SERVICES', rate: 18 },
    { code: '847130', description: 'Portable automatic data processing machines (laptops, tablets)', type: 'GOODS', rate: 18 },
    { code: '851712', description: 'Telephones for cellular networks or for other wireless networks (smartphones)', type: 'GOODS', rate: 18 },
    { code: '852852', description: 'Monitors of a kind solely or principally used in an automatic data processing system', type: 'GOODS', rate: 18 },
    { code: '998519', description: 'Other employment and human resources provision services n.e.c.', type: 'SERVICES', rate: 18 },
    { code: '998222', description: 'Accounting, auditing and bookkeeping services', type: 'SERVICES', rate: 18 },
    { code: '997331', description: 'Licensing services for the right to use computer software', type: 'SERVICES', rate: 18 },
    { code: '996111', description: 'Services provided for electricity, gas and water distribution', type: 'SERVICES', rate: 18 },
    { code: '7208', description: 'Flat-rolled products of iron or non-alloy steel', type: 'GOODS', rate: 18 },
    { code: '2106', description: 'Food preparations not elsewhere specified, traditional sweets and confectionery', type: 'GOODS', rate: 5 },
    { code: '6109', description: 'T-shirts, singlets and other vests, knitted or crocheted (Cotton)', type: 'GOODS', rate: 5 },
    { code: '8703', description: 'Motor cars and other motor vehicles principally designed for transport of persons', type: 'GOODS', rate: 28 },
    { code: '995411', description: 'Construction services of single and multi-dwelling buildings', type: 'SERVICES', rate: 12 },
    { code: '997212', description: 'Real estate services involving own or leased property', type: 'SERVICES', rate: 18 },
    { code: '3004', description: 'Medicaments consisting of mixed or unmixed products for therapeutic uses', type: 'GOODS', rate: 12 },
    { code: '4820', description: 'Registers, account books, note books, order books, receipt books', type: 'GOODS', rate: 18 },
    { code: '9403', description: 'Other furniture and parts thereof', type: 'GOODS', rate: 18 }
  ];

  const [docRowsByCategory, setDocRowsByCategory] = useState({
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    7: [],
    8: [],
    9: [],
    10: [],
    11: [],
    12: []
  });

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

  const [nilValues, setNilValues] = useState(() => getNilValues(period, currentTaxpayer?.gstin) || {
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

  const gstin = currentTaxpayer?.gstin || '27AABCA1234F1Z8';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'Apex Global Tech Solutions Private Limited';
  const tradeName = currentTaxpayer?.tradeName || 'Apex Global Tech';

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

  const normalizedPeriod = normalizeMonthName(period);
  const [isFiledPeriod, setIsFiledPeriod] = useState(() => isMonthFiled(period, gstin));
  const [userInvoices, setUserInvoices] = useState(() => getUserB2bInvoices(period, gstin));
  const [b2clInvoices, setB2clInvoices] = useState(() => getUserB2clInvoices(period, gstin));
  const [exportInvoices, setExportInvoices] = useState(() => getUserExportInvoices(period, gstin));
  const [b2csRecords, setB2csRecords] = useState(() => getUserB2csRecords(period, gstin));
  const [cdnrNotes, setCdnrNotes] = useState(() => getUserCdnrNotes(period, gstin));
  const [cdnurNotes, setCdnurNotes] = useState(() => getUserCdnurNotes(period, gstin));

  // Sync B2B invoices from backend database
  const loadB2bInvoicesFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setUserInvoices([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getGstr1Invoices(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserB2bInvoices(period, gstin).filter(i => 
          i.gstin !== '27AAPFU0939L1ZV' && i.gstin !== '29AAACP7879D1Z0' &&
          i.receiverGstin !== '27AAPFU0939L1ZV' && i.receiverGstin !== '29AAACP7879D1Z0'
        );
        const merged = [...local];
        res
          .filter(r => r.receiverGstin && r.receiverGstin.trim().length > 0 && 
            (!r.invoiceType || ['B2B', 'Regular', 'SEZ', 'DE'].includes(r.invoiceType)) &&
            r.receiverGstin !== '27AAPFU0939L1ZV' && r.receiverGstin !== '29AAACP7879D1Z0')
          .forEach(r => {
            let formattedDate = r.invoiceDate;
            if (formattedDate && typeof formattedDate === 'string' && formattedDate.includes('-')) {
              const parts = formattedDate.split('-');
              if (parts.length === 3 && parts[0].length === 4) {
                formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
              }
            }
            const invObj = {
              id: r.id || `INV-${r.invoiceNo}`,
              gstin: r.receiverGstin,
              receiverGstin: r.receiverGstin,
              name: r.receiverTradeName || r.nameAsInMaster || 'Recipient',
              receiverTradeName: r.receiverTradeName || r.nameAsInMaster || 'Recipient',
              nameAsInMaster: r.receiverTradeName || r.nameAsInMaster || 'Recipient',
              type: 'Regular taxpayer',
              processed: 1,
              invoiceNo: r.invoiceNo,
              invNo: r.invoiceNo,
              invoiceDate: formattedDate,
              date: formattedDate,
              totalValue: Number(r.totalInvoiceValue || 0),
              totalInvoiceValue: Number(r.totalInvoiceValue || 0),
              taxableValue: Number(r.taxableValue || 0),
              ratePercent: Number(r.ratePercent || 18),
              igst: Number(r.igst || 0),
              cgst: Number(r.cgst || 0),
              sgst: Number(r.sgst || 0),
              cess: Number(r.cess || 0),
              placeOfSupply: r.placeOfSupply || '',
              pos: r.placeOfSupply || '',
              supplyType: r.supplyType || (Number(r.igst || 0) > 0 ? 'Inter-State' : 'Intra-State'),
              reverseCharge: Boolean(r.reverseCharge),
              invoiceType: r.invoiceType || 'Regular',
              actionTaken: r.actionTaken || 'ADD',
              status: r.imsStatus || 'Processed with Error',
              hsnCode: r.hsnCode || '',
              itemDescription: r.itemDescription || ''
            };
            const existingIdx = merged.findIndex(m => (m.id && m.id === r.id) || (m.invoiceNo && m.invoiceNo === r.invoiceNo));
            if (existingIdx >= 0) {
              merged[existingIdx] = { ...merged[existingIdx], ...invObj };
            } else {
              merged.push(invObj);
            }
          });
        setUserInvoices(merged);
      }
    } catch (e) {
      console.warn('Failed to load B2B invoices from backend:', e);
    }
  };

  // Sync B2CL invoices from backend database
  const loadB2clInvoicesFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setB2clInvoices([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getGstr1B2cl(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserB2clInvoices(period, gstin);
        const merged = [...res];
        local.forEach(l => {
          if (!merged.some(m => (m.id && m.id === l.id) || (m.invoiceNo && m.invoiceNo === l.invoiceNo))) {
            merged.push(l);
          }
        });
        setB2clInvoices(merged);
        try {
          localStorage.setItem(`gst_user_b2cl_${gstin}_${normalizeMonthName(period)}`, JSON.stringify(merged));
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Failed to load B2CL invoices from backend:', e);
    }
  };

  // Sync Export invoices from backend database
  const loadExportInvoicesFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setExportInvoices([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getGstr1Exp(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserExportInvoices(period, gstin);
        const merged = [...res];
        local.forEach(l => {
          if (!merged.some(m => (m.id && m.id === l.id) || (m.invoiceNo && m.invoiceNo === l.invoiceNo))) {
            merged.push(l);
          }
        });
        setExportInvoices(merged);
        try {
          localStorage.setItem(`gst_user_exp_${gstin}_${normalizeMonthName(period)}`, JSON.stringify(merged));
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Failed to load Export invoices from backend:', e);
    }
  };

  // Sync B2CS records from backend database
  const loadB2csRecordsFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setB2csRecords([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getGstr1B2cs(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserB2csRecords(period, gstin);
        const merged = [...res];
        local.forEach(l => {
          if (!merged.some(m => (m.id && m.id === l.id) || (m.pos === l.pos && m.rate === l.rate))) {
            merged.push(l);
          }
        });
        setB2csRecords(merged);
        try {
          localStorage.setItem(`gst_user_b2cs_${gstin}_${normalizeMonthName(period)}`, JSON.stringify(merged));
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Failed to load B2CS records from backend:', e);
    }
  };

  // Sync CDNR notes from backend database
  const loadCdnrNotesFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setCdnrNotes([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getGstr1Cdnr(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserCdnrNotes(period, gstin);
        const merged = [...res];
        local.forEach(l => {
          if (!merged.some(m => (m.id && m.id === l.id) || (m.noteNumber && m.noteNumber === l.noteNumber))) {
            merged.push(l);
          }
        });
        setCdnrNotes(merged);
        try {
          localStorage.setItem(`gst_user_cdnr_${gstin}_${normalizeMonthName(period)}`, JSON.stringify(merged));
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Failed to load CDNR notes from backend:', e);
    }
  };

  // Sync Nil Rated values from backend database
  const loadNilValuesFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        return;
      }
      const periodCode = getMonthCode(period);
      const savedLocal = getNilValues(period, gstin);
      if (savedLocal) {
        setNilValues(savedLocal);
      }
      const res = await api.getGstr1Nil(gstin, periodCode);
      if (res && (res.intraRegNil || res.intraRegEx || res.interRegNil || res.interRegEx)) {
        const newNil = {
          intraRegNil: res.intraRegNil || '0.00',
          intraRegEx: res.intraRegEx || '0.00',
          intraRegNon: res.intraRegNon || '0.00',
          intraUnregNil: res.intraUnregNil || '0.00',
          intraUnregEx: res.intraUnregEx || '0.00',
          intraUnregNon: res.intraUnregNon || '0.00',
          interRegNil: res.interRegNil || '0.00',
          interRegEx: res.interRegEx || '0.00',
          interRegNon: res.interRegNon || '0.00',
          interUnregNil: res.interUnregNil || '0.00',
          interUnregEx: res.interUnregEx || '0.00',
          interUnregNon: res.interUnregNon || '0.00',
        };
        setNilValues(newNil);
        saveNilValues(period, newNil, gstin, gstin);
      }
    } catch (e) {
      console.warn('Failed to load Nil Rated values from backend:', e);
    }
  };

  // Sync CDNUR notes from backend MongoDB database
  const loadCdnurNotesFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setCdnurNotes([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getCdnurNotes(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserCdnurNotes(period, gstin);
        const merged = [...res];
        local.forEach(l => {
          if (!merged.some(m => (m.id && m.id === l.id) || (m.noteNumber && m.noteNumber === l.noteNumber))) {
            merged.push(l);
          }
        });
        setCdnurNotes(merged);
        try {
          localStorage.setItem(`gst_user_cdnur_${gstin}_${normalizeMonthName(period)}`, JSON.stringify(merged));
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Failed to load CDNUR notes from backend:', e);
    }
  };

  useEffect(() => {
    if (isPeriodReset(period, gstin)) {
      setUserInvoices([]);
      setB2clInvoices([]);
      setExportInvoices([]);
      setB2csRecords([]);
      setCdnrNotes([]);
      setCdnurNotes([]);
      setAdvanceTaxRecords([]);
      setAdvanceAdjustments([]);
      setHsnRecords([]);
      setDocRowsByCategory({ 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: [] });
      setNilValues({
        intraRegNil: '0.00', intraRegEx: '0.00', intraRegNon: '0.00',
        intraUnregNil: '0.00', intraUnregEx: '0.00', intraUnregNon: '0.00',
        interRegNil: '0.00', interRegEx: '0.00', interRegNon: '0.00',
        interUnregNil: '0.00', interUnregEx: '0.00', interUnregNon: '0.00'
      });
      setIsFiledPeriod(false);
      return;
    }

    setUserInvoices(getUserB2bInvoices(period, gstin));
    setB2clInvoices(getUserB2clInvoices(period, gstin));
    setExportInvoices(getUserExportInvoices(period, gstin));
    setB2csRecords(getUserB2csRecords(period, gstin));
    setCdnrNotes(getUserCdnrNotes(period, gstin));
    setCdnurNotes(getUserCdnurNotes(period, gstin));
    const localNil = getNilValues(period, gstin);
    if (localNil) setNilValues(localNil);

    loadB2bInvoicesFromDb();
    loadB2clInvoicesFromDb();
    loadExportInvoicesFromDb();
    loadB2csRecordsFromDb();
    loadCdnrNotesFromDb();
    loadCdnurNotesFromDb();
    loadNilValuesFromDb();
  }, [period, gstin]);

  useEffect(() => {
    const handleCdnurChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setCdnurNotes(getUserCdnurNotes(period, gstin));
      }
    };
    window.addEventListener('gst_cdnur_notes_changed', handleCdnurChanged);
    return () => window.removeEventListener('gst_cdnur_notes_changed', handleCdnurChanged);
  }, [period, gstin]);

  const [advanceTaxRecords, setAdvanceTaxRecords] = useState(() => getUserAdvanceTaxRecords(period, gstin));

  // Sync Table 11A advance tax records from backend database
  const loadAdvanceTaxFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setAdvanceTaxRecords([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getAdvanceTaxRecords(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserAdvanceTaxRecords(period, gstin);
        const merged = [...res];
        local.forEach(l => {
          if (!merged.some(m => (m.id && m.id === l.id) || (m.placeOfSupply && m.placeOfSupply === l.placeOfSupply))) {
            merged.push(l);
          }
        });
        setAdvanceTaxRecords(merged);
        try {
          localStorage.setItem(`gst_user_advances_${gstin}_${normalizeMonthName(period)}`, JSON.stringify(merged));
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Failed to load advance tax records from backend:', e);
    }
  };

  useEffect(() => {
    setAdvanceTaxRecords(getUserAdvanceTaxRecords(period, gstin));
    loadAdvanceTaxFromDb();
  }, [period, gstin]);

  useEffect(() => {
    const handleAdvancesChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setAdvanceTaxRecords(getUserAdvanceTaxRecords(period, gstin));
      }
    };
    window.addEventListener('gst_advances_changed', handleAdvancesChanged);
    return () => window.removeEventListener('gst_advances_changed', handleAdvancesChanged);
  }, [period, gstin]);

  const [advanceAdjustments, setAdvanceAdjustments] = useState(() => getUserAdvanceAdjustmentRecords(period, gstin));

  // Sync Table 11B advance adjustment records from backend database
  const loadAdvanceAdjustmentsFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setAdvanceAdjustments([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getAdvanceAdjustmentRecords(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserAdvanceAdjustmentRecords(period, gstin);
        const merged = [...res];
        local.forEach(l => {
          if (!merged.some(m => (m.id && m.id === l.id) || (m.placeOfSupply && m.placeOfSupply === l.placeOfSupply))) {
            merged.push(l);
          }
        });
        setAdvanceAdjustments(merged);
        try {
          localStorage.setItem(`gst_user_advance_adjustments_${gstin}_${normalizeMonthName(period)}`, JSON.stringify(merged));
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Failed to load advance adjustment records from backend:', e);
    }
  };

  useEffect(() => {
    setAdvanceAdjustments(getUserAdvanceAdjustmentRecords(period, gstin));
    loadAdvanceAdjustmentsFromDb();
  }, [period, gstin]);

  useEffect(() => {
    const handleAdvanceAdjustmentsChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setAdvanceAdjustments(getUserAdvanceAdjustmentRecords(period, gstin));
      }
    };
    window.addEventListener('gst_advance_adjustments_changed', handleAdvanceAdjustmentsChanged);
    return () => window.removeEventListener('gst_advance_adjustments_changed', handleAdvanceAdjustmentsChanged);
  }, [period, gstin]);

  const [ecoTcsRecords, setEcoTcsRecords] = useState(() => getUserEcoTcsRecords(period, gstin));

  useEffect(() => {
    setEcoTcsRecords(getUserEcoTcsRecords(period, gstin));
  }, [period, gstin]);

  useEffect(() => {
    const handleEcoTcsChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setEcoTcsRecords(getUserEcoTcsRecords(period, gstin));
      }
    };
    window.addEventListener('gst_eco_tcs_records_changed', handleEcoTcsChanged);
    return () => window.removeEventListener('gst_eco_tcs_records_changed', handleEcoTcsChanged);
  }, [period, gstin]);

  const [sec95R2rRecords, setSec95R2rRecords] = useState(() => getUserSec95R2rRecords(period, gstin));

  useEffect(() => {
    setSec95R2rRecords(getUserSec95R2rRecords(period, gstin));
  }, [period, gstin]);

  useEffect(() => {
    const handleSec95Changed = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setSec95R2rRecords(getUserSec95R2rRecords(period, gstin));
      }
    };
    window.addEventListener('gst_sec95_r2r_records_changed', handleSec95Changed);
    return () => window.removeEventListener('gst_sec95_r2r_records_changed', handleSec95Changed);
  }, [period, gstin]);

  const [sec95R2uRecords, setSec95R2uRecords] = useState(() => getUserSec95R2uRecords(period, gstin));

  useEffect(() => {
    setSec95R2uRecords(getUserSec95R2uRecords(period, gstin));
  }, [period, gstin]);

  useEffect(() => {
    const handleSec95R2uChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setSec95R2uRecords(getUserSec95R2uRecords(period, gstin));
      }
    };
    window.addEventListener('gst_sec95_r2u_records_changed', handleSec95R2uChanged);
    return () => window.removeEventListener('gst_sec95_r2u_records_changed', handleSec95R2uChanged);
  }, [period, gstin]);

  const [sec95U2rRecords, setSec95U2rRecords] = useState(() => getUserSec95U2rRecords(period, gstin));

  useEffect(() => {
    setSec95U2rRecords(getUserSec95U2rRecords(period, gstin));
  }, [period, gstin]);

  useEffect(() => {
    const handleSec95U2rChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setSec95U2rRecords(getUserSec95U2rRecords(period, gstin));
      }
    };
    window.addEventListener('gst_sec95_u2r_records_changed', handleSec95U2rChanged);
    return () => window.removeEventListener('gst_sec95_u2r_records_changed', handleSec95U2rChanged);
  }, [period, gstin]);

  const [sec95U2uRecords, setSec95U2uRecords] = useState(() => getUserSec95U2uRecords(period, gstin));

  useEffect(() => {
    setSec95U2uRecords(getUserSec95U2uRecords(period, gstin));
  }, [period, gstin]);

  useEffect(() => {
    const handleSec95U2uChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setSec95U2uRecords(getUserSec95U2uRecords(period, gstin));
      }
    };
    window.addEventListener('gst_sec95_u2u_records_changed', handleSec95U2uChanged);
    return () => window.removeEventListener('gst_sec95_u2u_records_changed', handleSec95U2uChanged);
  }, [period, gstin]);

  const [hsnRecords, setHsnRecords] = useState(() => getUserHsnSummaries(period, null, gstin));

  // Sync Table 12 HSN summary records from backend database
  const loadHsnRecordsFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setHsnRecords([]);
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getHsnSummaries(gstin, periodCode);
      if (Array.isArray(res)) {
        const local = getUserHsnSummaries(period, null, gstin);
        const merged = [...res];
        local.forEach(l => {
          if (!merged.some(m => (m.id && m.id === l.id) || (m.hsnCode === l.hsnCode && m.hsnType === l.hsnType))) {
            merged.push(l);
          }
        });
        setHsnRecords(merged);
        try {
          localStorage.setItem(`gst_user_hsn_${gstin}_${normalizeMonthName(period)}`, JSON.stringify(merged));
        } catch (e) {}
      }
    } catch (e) {
      console.warn('Failed to load HSN summary records from backend:', e);
    }
  };

  useEffect(() => {
    setHsnRecords(getUserHsnSummaries(period, null, gstin));
    loadHsnRecordsFromDb();
  }, [period, gstin]);

  useEffect(() => {
    const handleHsnChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setHsnRecords(getUserHsnSummaries(period, null, gstin));
      }
    };
    window.addEventListener('gst_hsn_changed', handleHsnChanged);
    return () => window.removeEventListener('gst_hsn_changed', handleHsnChanged);
  }, [period, gstin]);

  // Sync Table 13 Documents Issued records from backend database
  const loadDocRecordsFromDb = async () => {
    try {
      if (isPeriodReset(period, gstin)) {
        setDocRowsByCategory({ 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: [] });
        return;
      }
      const periodCode = getMonthCode(period);
      const res = await api.getDocumentsIssued(gstin, periodCode);
      if (Array.isArray(res) && res.length > 0) {
        const grouped = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: [] };
        res.forEach(item => {
          const catId = item.categoryId || 1;
          if (!grouped[catId]) grouped[catId] = [];
          grouped[catId].push({
            id: item.id || Date.now() + Math.random(),
            from: item.fromSerialNo || '',
            to: item.toSerialNo || '',
            total: item.totalNumber !== null && item.totalNumber !== undefined ? String(item.totalNumber) : '',
            cancelled: item.cancelled !== null && item.cancelled !== undefined ? String(item.cancelled) : '',
            net: item.netIssued !== null && item.netIssued !== undefined ? String(item.netIssued) : '0'
          });
        });
        setDocRowsByCategory(grouped);
        return;
      }
    } catch (e) {
      console.warn('Failed to load Documents Issued from backend:', e);
    }

    const local = getUserDocumentsIssued(period, gstin);
    if (Array.isArray(local) && local.length > 0) {
      const grouped = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: [] };
      local.forEach(item => {
        const catId = item.categoryId || 1;
        if (!grouped[catId]) grouped[catId] = [];
        grouped[catId].push({
          id: item.id || Date.now() + Math.random(),
          from: item.fromSerialNo || item.from || '',
          to: item.toSerialNo || item.to || '',
          total: item.totalNumber !== undefined ? String(item.totalNumber) : (item.total || ''),
          cancelled: item.cancelled !== undefined ? String(item.cancelled) : (item.cancelled || ''),
          net: item.netIssued !== undefined ? String(item.netIssued) : (item.net || '0')
        });
      });
      setDocRowsByCategory(grouped);
    } else {
      setDocRowsByCategory({
        1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: []
      });
    }
  };

  useEffect(() => {
    loadDocRecordsFromDb();
  }, [period, gstin]);

  useEffect(() => {
    const handleDocsChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        loadDocRecordsFromDb();
      }
    };
    window.addEventListener('gst_docs_changed', handleDocsChanged);
    return () => window.removeEventListener('gst_docs_changed', handleDocsChanged);
  }, [period, gstin]);

  const handleAddDocRow = (catId) => {
    setDocRowsByCategory(prev => {
      const currentRows = prev[catId] || [];
      const newRow = {
        id: Date.now() + Math.random(),
        from: '',
        to: '',
        total: '',
        cancelled: '',
        net: ''
      };
      return {
        ...prev,
        [catId]: [...currentRows, newRow]
      };
    });
  };

  const handleUpdateDocRow = (catId, rIdx, field, val) => {
    setDocRowsByCategory(prev => {
      const currentRows = [...(prev[catId] || [])];
      const targetRow = { ...currentRows[rIdx], [field]: val };
      const t = parseInt(targetRow.total, 10);
      const c = parseInt(targetRow.cancelled, 10);
      if (targetRow.total !== '' && targetRow.total !== undefined) {
        const totalNum = isNaN(t) ? 0 : t;
        const cancNum = isNaN(c) ? 0 : c;
        targetRow.net = String(Math.max(0, totalNum - cancNum));
      } else {
        targetRow.net = '';
      }
      currentRows[rIdx] = targetRow;
      return {
        ...prev,
        [catId]: currentRows
      };
    });
  };

  const handleDeleteDocRow = (catId, rIdx) => {
    setDocRowsByCategory(prev => {
      const currentRows = (prev[catId] || []).filter((_, idx) => idx !== rIdx);
      return {
        ...prev,
        [catId]: currentRows
      };
    });
  };

  const handleSaveAllDocuments = async () => {
    const gstin = currentTaxpayer?.gstin || '27AABCA1234F1Z8';
    const periodCode = getMonthCode(period);

    const allDocs = [];
    docCategories.forEach(cat => {
      const rows = docRowsByCategory[cat.id] || [];
      rows.forEach((r, idx) => {
        const t = parseInt(r.total) || 0;
        const c = parseInt(r.cancelled) || 0;
        allDocs.push({
          id: typeof r.id === 'string' && r.id.length > 10 ? r.id : undefined,
          supplierGstin: gstin,
          returnPeriod: periodCode,
          financialYear: financialYear,
          categoryId: cat.id,
          categoryTitle: cat.title,
          serialNo: idx + 1,
          fromSerialNo: r.from || '',
          toSerialNo: r.to || '',
          totalNumber: t,
          cancelled: c,
          netIssued: Math.max(0, t - c),
          createdAt: new Date().toISOString()
        });
      });
    });

    try {
      await api.saveDocumentsIssued(gstin, periodCode, allDocs);
    } catch (err) {
      console.warn('Backend save documents issued error:', err);
    }

    saveUserDocumentsIssued(period, allDocs, gstin);
    setRefreshToast('Documents Issued details saved successfully.');
    setTimeout(() => setRefreshToast(''), 3500);
  };

  useEffect(() => {
    setCdnrNotes(getUserCdnrNotes(period, gstin));
  }, [period, gstin]);

  useEffect(() => {
    const handleCdnrChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setCdnrNotes(getUserCdnrNotes(period, gstin));
      }
    };
    window.addEventListener('gst_cdnr_notes_changed', handleCdnrChanged);
    return () => window.removeEventListener('gst_cdnr_notes_changed', handleCdnrChanged);
  }, [period, gstin]);

  useEffect(() => {
    setB2csRecords(getUserB2csRecords(period, gstin));
  }, [period, gstin]);

  useEffect(() => {
    const handleB2csChanged = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (e.detail?.period === normalizeMonthName(period)) {
        setB2csRecords(getUserB2csRecords(period, gstin));
      }
    };
    window.addEventListener('gst_b2cs_records_changed', handleB2csChanged);
    return () => window.removeEventListener('gst_b2cs_records_changed', handleB2csChanged);
  }, [period, gstin]);
  const [b2bPage, setB2bPage] = useState(1);
  const [showFileConfirmModal, setShowFileConfirmModal] = useState(false);
  const [authSignatory, setAuthSignatory] = useState('RAMA RAO (DIRECTOR)');
  const [declarationAgreed, setDeclarationAgreed] = useState(false);
  const [filingArn, setFilingArn] = useState(() => getMonthArn(period, gstin));
  const [summaryGenerated, setSummaryGenerated] = useState(false);
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' | 'consolidated_summary'
  const [showErrorRecordsModal, setShowErrorRecordsModal] = useState(false);
  const [showSummaryBanner, setShowSummaryBanner] = useState(false);
  const [hasSummaryErrors, setHasSummaryErrors] = useState(false);

  // Form state for Add Record Modal
  const [newInvGstin, setNewInvGstin] = useState('');
  const [newInvName, setNewInvName] = useState('');
  const [newInvNo, setNewInvNo] = useState('');
  const [newInvDate, setNewInvDate] = useState('12-10-2026');
  const [newInvTaxable, setNewInvTaxable] = useState('');
  const [newInvRate, setNewInvRate] = useState('18');
  const [newInvPos, setNewInvPos] = useState('37-Andhra Pradesh');

  useEffect(() => {
    const isReset = isPeriodReset(period, gstin);
    if (isReset) {
      setIsFiledPeriod(false);
      setUserInvoices([]);
      setB2clInvoices([]);
      setExportInvoices([]);
      setFilingArn(null);
      setSummaryGenerated(false);
      setShowErrorRecordsModal(false);
      setShowSummaryBanner(false);
      setHasSummaryErrors(false);
      return;
    }

    setIsFiledPeriod(isMonthFiled(period, gstin));
    setUserInvoices(getUserB2bInvoices(period, gstin));
    setB2clInvoices(getUserB2clInvoices(period, gstin));
    setExportInvoices(getUserExportInvoices(period, gstin));
    setFilingArn(getMonthArn(period, gstin));
    setSummaryGenerated(false);
    setShowErrorRecordsModal(false);
    setShowSummaryBanner(false);
    setHasSummaryErrors(false);
  }, [period, gstin]);

  useEffect(() => {
    const handleStatusChange = (e) => {
      if (e.detail?.gstin && e.detail.gstin.trim().toUpperCase() !== gstin.trim().toUpperCase()) return;
      if (!e.detail?.period || normalizeMonthName(e.detail.period) === normalizedPeriod) {
        const isReset = isPeriodReset(normalizedPeriod, gstin);
        if (isReset) {
          setIsFiledPeriod(false);
          setUserInvoices([]);
          setB2clInvoices([]);
          setFilingArn(null);
          return;
        }
        setIsFiledPeriod(isMonthFiled(period, gstin));
        setUserInvoices(getUserB2bInvoices(period, gstin));
        setB2clInvoices(getUserB2clInvoices(period, gstin));
        setFilingArn(getMonthArn(period, gstin));
      }
    };
    window.addEventListener('gst_filing_status_changed', handleStatusChange);
    window.addEventListener('gst_b2b_invoices_changed', handleStatusChange);
    window.addEventListener('gst_b2cl_invoices_changed', handleStatusChange);
    return () => {
      window.removeEventListener('gst_filing_status_changed', handleStatusChange);
      window.removeEventListener('gst_b2b_invoices_changed', handleStatusChange);
      window.removeEventListener('gst_b2cl_invoices_changed', handleStatusChange);
    };
  }, [period, normalizedPeriod, gstin]);

  // Dynamic tile counts based on tax period / quarter
  const isCurrentTaxpayerPeriodReset = isPeriodReset(period, gstin);

  const b2bRecipientsPage1 = [
    { gstin: '37AABCS1429B1Z1', name: 'ENTERPRISE TECH TRADERS', type: 'Regular taxpayer', processed: 2 },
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

  const b2bRecipientsPage2 = [
    { gstin: '37ADKPR1245P1Z8', name: 'SRI LAKSHMI AGRO AGENCIES', type: 'Regular taxpayer', processed: 2 },
    { gstin: '37BELPS9988Q1Z1', name: 'BHARAT ELECTRICALS & HARDWARE', type: 'Regular taxpayer', processed: 2 },
    { gstin: '37CGMPA4455R1Z2', name: 'CHITRA AUTOMOBILES', type: 'Regular taxpayer', processed: 2 },
    { gstin: '37DHLPS6677S1Z3', name: 'DURGA ENTERPRISES', type: 'Regular taxpayer', processed: 2 },
    { gstin: '37EJLPS8899T1Z4', name: 'EVEREST LOGISTICS PVT LTD', type: 'Regular taxpayer', processed: 2 }
  ];

  const currentFiledRecipients = b2bPage === 1 ? b2bRecipientsPage1 : b2bRecipientsPage2;

  // Group user B2B invoices cumulatively by recipient (same Trade/Legal Name and/or GSTIN)
  const cumulativeUserRecipients = useMemo(() => {
    const list = [];
    userInvoices.forEach(inv => {
      const gstinNorm = (inv.gstin || '').trim().toUpperCase();
      const nameNorm = (inv.name || inv.receiverTradeName || inv.nameAsInMaster || '').trim().toUpperCase();

      // Find existing entry matching either GSTIN or Trade/Legal name
      let entry = list.find(item => {
        const itemGstin = (item.gstin || '').trim().toUpperCase();
        const itemName = (item.name || '').trim().toUpperCase();
        if (gstinNorm && itemGstin && gstinNorm === itemGstin) return true;
        if (nameNorm && itemName && nameNorm === itemName) return true;
        return false;
      });

      if (!entry) {
        entry = {
          id: inv.id || `${inv.gstin || 'rec'}-${list.length}`,
          gstin: inv.gstin || '',
          name: inv.name || inv.receiverTradeName || inv.nameAsInMaster || 'Recipient',
          type: inv.type || 'Regular taxpayer',
          processed: 0,
          pending: 0,
          invoices: [],
          totalTaxable: 0,
          totalValue: 0,
          totalTax: 0
        };
        list.push(entry);
      }

      // Preserve most complete details
      if (!entry.gstin && inv.gstin) entry.gstin = inv.gstin;
      if ((!entry.name || entry.name === 'Recipient') && (inv.name || inv.receiverTradeName)) {
        entry.name = inv.name || inv.receiverTradeName;
      }

      const count = Number(inv.processed) || 1;
      entry.processed += count;
      entry.pending += (Number(inv.pending) || 0);
      entry.invoices.push(inv);

      const taxable = Number(inv.taxableValue != null ? inv.taxableValue : (inv.taxable != null ? inv.taxable : (inv.totalValue || 0)));
      const val = Number(inv.totalValue || inv.totalInvoiceValue || 0);
      const tax = Number((inv.igst || 0) + (inv.cgst || 0) + (inv.sgst || 0));
      entry.totalTaxable += taxable;
      entry.totalValue += val;
      entry.totalTax += tax;
    });

    return list;
  }, [userInvoices]);

  const b2bProcessedCount = useMemo(() => {
    if (isCurrentTaxpayerPeriodReset) return 0;
    if (cumulativeUserRecipients && cumulativeUserRecipients.length > 0) {
      return cumulativeUserRecipients.reduce((sum, r) => sum + (Number(r.processed) || 0), 0);
    }
    if (userInvoices && userInvoices.length > 0) {
      return userInvoices.reduce((sum, inv) => sum + (Number(inv.processed) || 1), 0);
    }
    if (isFiledPeriod && currentFiledRecipients && currentFiledRecipients.length > 0) {
      return currentFiledRecipients.reduce((sum, r) => sum + (Number(r.processed) || 0), 0);
    }
    return 0;
  }, [isCurrentTaxpayerPeriodReset, cumulativeUserRecipients, userInvoices, isFiledPeriod, currentFiledRecipients]);

  const totalDocRows = Object.values(docRowsByCategory).reduce(
    (acc, rows) => acc + (Array.isArray(rows) ? rows.length : 0),
    0
  );

  const getPeriodCounts = () => {
    if (isCurrentTaxpayerPeriodReset) {
      return { b2b: 0, hsn: 0, doc: 0 };
    }
    return {
      b2b: b2bProcessedCount,
      hsn: hsnRecords.length,
      doc: totalDocRows
    };
  };

  const periodCounts = getPeriodCounts();
  const isUnfiledPeriod = !isFiledPeriod;

  // 13 tiles for ADD RECORD DETAILS matching Image 3
  const addRecordTiles = [
    { id: 'b2b', title: '4A, 4B, 6B, 6C - B2B, SEZ, DE Invoices', count: isCurrentTaxpayerPeriodReset ? 0 : b2bProcessedCount },
    { id: 'b2cl', title: '5 - B2C (Large) Invoices', count: isCurrentTaxpayerPeriodReset ? 0 : b2clInvoices.length },
    { id: 'exp', title: '6A - Exports Invoices', count: isCurrentTaxpayerPeriodReset ? 0 : exportInvoices.length },
    { id: 'b2cs', title: '7 - B2C (Others)', count: isCurrentTaxpayerPeriodReset ? 0 : b2csRecords.length },
    { id: 'nil', title: '8A, 8B, 8C, 8D - Nil Rated Supplies', count: 0 },
    { id: 'cdnr', title: '9B - Credit / Debit Notes (Registered)', count: isCurrentTaxpayerPeriodReset ? 0 : cdnrNotes.length },
    { id: 'cdnur', title: '9B - Credit / Debit Notes (Unregistered)', count: isCurrentTaxpayerPeriodReset ? 0 : cdnurNotes.length },
    { id: 'at', title: '11A(1), 11A(2) - Tax Liability (Advances Received)', count: isCurrentTaxpayerPeriodReset ? 0 : advanceTaxRecords.length },
    { id: 'atadj', title: '11B(1), 11B(2) - Adjustment of Advances', count: isCurrentTaxpayerPeriodReset ? 0 : advanceAdjustments.length },
    { id: 'hsn', title: '12 - HSN-wise summary of outward supplies', count: isCurrentTaxpayerPeriodReset ? 0 : hsnRecords.length },
    { id: 'doc', title: '13 - Documents Issued', count: isCurrentTaxpayerPeriodReset ? 0 : totalDocRows },
    { id: 'eco', title: '14 - Supplies made through ECO', count: isCurrentTaxpayerPeriodReset ? 0 : ecoTcsRecords.length },
    { id: 'sec9_5', title: '15 - Supplies U/s 9(5)', count: isCurrentTaxpayerPeriodReset ? 0 : (sec95R2rRecords.length + sec95R2uRecords.length + sec95U2rRecords.length + sec95U2uRecords.length) }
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

  const filingSummary = useMemo(() => {
    const records = [
      ...userInvoices,
      ...b2clInvoices,
      ...exportInvoices,
      ...b2csRecords,
      ...cdnrNotes,
      ...cdnurNotes,
      ...advanceTaxRecords
    ];
    return records.reduce((totals, record) => ({
      taxable: totals.taxable + Number(record.taxableValue ?? record.taxable ?? record.totalValue ?? record.totalInvoiceValue ?? 0),
      tax: totals.tax + Number(record.igst || 0) + Number(record.cgst || 0) +
        Number(record.sgst || 0) + Number(record.cess || 0)
    }), { taxable: 0, tax: 0 });
  }, [userInvoices, b2clInvoices, exportInvoices, b2csRecords, cdnrNotes, cdnurNotes, advanceTaxRecords]);

  const totalTaxable = filingSummary.taxable;
  const totalTax = filingSummary.tax;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    
    if (isPeriodReset(period, gstin)) {
      setIsFiledPeriod(false);
      setUserInvoices([]);
      setB2clInvoices([]);
      setExportInvoices([]);
      setB2csRecords([]);
      setCdnrNotes([]);
      setCdnurNotes([]);
      setAdvanceTaxRecords([]);
      setAdvanceAdjustments([]);
      setHsnRecords([]);
      setDocRowsByCategory({ 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: [] });
      setNilValues({
        intraRegNil: '0.00', intraRegEx: '0.00', intraRegNon: '0.00',
        intraUnregNil: '0.00', intraUnregEx: '0.00', intraUnregNon: '0.00',
        interRegNil: '0.00', interRegEx: '0.00', interRegNon: '0.00',
        interUnregNil: '0.00', interUnregEx: '0.00', interUnregNon: '0.00'
      });
      setTimeout(() => setIsRefreshing(false), 300);
      return;
    }

    const monthNames = {
      'January': '012027', 'February': '022027', 'March': '032027',
      'April': '042026', 'May': '052026', 'June': '062026',
      'July': '072026', 'August': '082026', 'September': '092026',
      'October': '102026', 'November': '112026', 'December': '122026'
    };
    const periodCode = monthNames[period] || (period?.length === 6 ? period : '102026');

    try {
      setIsFiledPeriod(isMonthFiled(period, gstin));
      setFilingArn(getMonthArn(period, gstin));
      const localInvs = getUserB2bInvoices(period, gstin);

      const res = await fetch(`http://localhost:8080/api/returns/gstr1?gstin=${gstin}&period=${periodCode}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const fromDb = data.map(inv => ({
            gstin: inv.receiverGstin,
            name: inv.receiverTradeName || inv.nameAsInMaster || inv.receiverGstin,
            type: 'Regular taxpayer',
            processed: 1,
            invoiceNo: inv.invoiceNo,
            invoiceDate: inv.invoiceDate,
            totalValue: inv.totalInvoiceValue
          }));
          const merged = [...localInvs];
          fromDb.forEach(item => {
            if (!merged.some(m => m.invoiceNo === item.invoiceNo && m.gstin === item.gstin)) {
              merged.push(item);
            }
          });
          setUserInvoices(merged);
        }
      } else {
        setUserInvoices(localInvs);
      }
    } catch (err) {
      console.warn('Backend refresh notice:', err);
      setUserInvoices(getUserB2bInvoices(period, gstin));
    } finally {
      loadDocRecordsFromDb();
      setTimeout(() => {
        setIsRefreshing(false);
      }, 500);
    }
  };

  const renderRefreshToast = () => {
    if (!refreshToast) return null;
    return (
      <div style={{
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: '#1E3A8A',
        color: '#FFFFFF',
        padding: '12px 24px',
        borderRadius: '6px',
        fontSize: '13.5px',
        fontWeight: 600,
        boxShadow: '0 6px 20px rgba(0,0,0,0.25)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        letterSpacing: '0.2px'
      }}>
        <CheckCircle2 size={18} color="#4ADE80" />
        <span>{refreshToast}</span>
      </div>
    );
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

  // Helper to fetch/generate the detailed invoice records for a recipient
  const getInvoicesForRecipient = (rec) => {
    if (!rec) return [];
    if (rec.invoices && rec.invoices.length > 0) {
      return rec.invoices;
    }
    const recGstinNorm = (rec.gstin || '').trim().toUpperCase();
    const recNameNorm = (rec.name || '').trim().toUpperCase();

    const matching = userInvoices.filter(inv => {
      const iG = (inv.gstin || inv.receiverGstin || '').trim().toUpperCase();
      const iN = (inv.name || inv.receiverTradeName || '').trim().toUpperCase();
      return (recGstinNorm && iG && recGstinNorm === iG) || (recNameNorm && iN && recNameNorm === iN);
    });
    if (matching.length > 0) return matching;

    // Default 2 detailed records matching rec.processed count
    const count = Number(rec.processed) || 2;
    const list = [];
    const stateCode = (rec.gstin && rec.gstin.length >= 2) ? rec.gstin.substring(0, 2) : '27';
    const myState = (currentTaxpayer?.gstin && currentTaxpayer.gstin.length >= 2) ? currentTaxpayer.gstin.substring(0, 2) : '27';
    const isInter = stateCode !== myState;

    for (let i = 1; i <= count; i++) {
      const invNum = i === 1 ? '100' : (i === 2 ? '101' : `INV-${i}`);
      const invDate = i === 1 ? '01/10/2026' : (i === 2 ? '05/10/2026' : '10/10/2026');
      const taxable = i === 1 ? 100000 : (i === 2 ? 50000 : 25000);
      const tax = Math.round(taxable * 0.18);
      const totalVal = taxable + tax;
      const cgstVal = isInter ? 0 : Math.round(tax / 2);
      const sgstVal = isInter ? 0 : Math.round(tax / 2);
      const igstVal = isInter ? tax : 0;
      list.push({
        id: `REC-${rec.gstin}-${i}`,
        invoiceNo: invNum,
        invNo: invNum,
        invoiceDate: invDate,
        date: invDate,
        gstin: rec.gstin,
        receiverGstin: rec.gstin,
        name: rec.name,
        receiverTradeName: rec.name,
        nameAsInMaster: rec.name,
        taxableValue: taxable,
        totalInvoiceValue: totalVal,
        totalValue: totalVal,
        placeOfSupply: `${stateCode}-${rec.name?.split(' ')[0] || 'State'}`,
        pos: `${stateCode}-${rec.name?.split(' ')[0] || 'State'}`,
        supplyType: isInter ? 'Inter-State' : 'Intra-State',
        ratePercent: 18,
        igst: igstVal,
        cgst: cgstVal,
        sgst: sgstVal,
        cess: 0,
        reverseCharge: false,
        invoiceType: 'Regular',
        actionTaken: 'ADD',
        status: 'Processed with Error'
      });
    }
    return list;
  };

  const handleOpenRecipientInvoices = (rec) => {
    if (!rec) return;
    const invs = getInvoicesForRecipient(rec);
    setSelectedRecipientForInvoices({
      ...rec,
      invoices: invs,
      processed: invs.length
    });
    setB2bSubTab('pending_records');
  };

  const handleOpenEditInvoice = (inv, rec) => {
    const effectiveRecipient = rec || selectedRecipientForInvoices;
    setEditingInvoice({
      ...inv,
      receiverGstin: inv.receiverGstin || inv.gstin || effectiveRecipient?.gstin,
      receiverTradeName: inv.receiverTradeName || inv.name || effectiveRecipient?.name,
      gstin: inv.gstin || inv.receiverGstin || effectiveRecipient?.gstin,
      name: inv.name || inv.receiverTradeName || effectiveRecipient?.name
    });
    setNewInvGstin(inv.receiverGstin || inv.gstin || effectiveRecipient?.gstin || '');
    setNewInvName(inv.receiverTradeName || inv.name || effectiveRecipient?.name || '');
    setCurrentView('b2b_add');
  };

  const handleDeleteRecipientInvoice = async (inv) => {
    const invNo = inv.invoiceNo || inv.invNo;
    if (!window.confirm(`Are you sure you want to delete invoice ${invNo}?`)) return;

    if (inv.id && !inv.id.startsWith('REC-') && !inv.id.startsWith('SAMPLE-')) {
      try {
        await api.deleteGstr1Invoice(inv.id);
      } catch (e) {
        console.warn('Backend delete notice:', e);
      }
    }

    deleteUserB2bInvoice(period, inv.id || invNo, gstin);

    setUserInvoices(prev => prev.filter(i => 
      !( (i.id && inv.id && i.id === inv.id) || (i.invoiceNo && invNo && i.invoiceNo === invNo) )
    ));

    if (selectedRecipientForInvoices) {
      setSelectedRecipientForInvoices(prev => {
        if (!prev) return null;
        const updated = (prev.invoices || []).filter(i => 
          !( (i.id && inv.id && i.id === inv.id) || (i.invoiceNo && invNo && i.invoiceNo === invNo) )
        );
        return {
          ...prev,
          processed: updated.length,
          invoices: updated
        };
      });
    }

    setRefreshToast(`Invoice ${invNo} deleted successfully.`);
    setTimeout(() => setRefreshToast(''), 3000);
  };

  // View: B2B Add / Modify Invoice matching Image 1
  if (currentView === 'b2b_add') {
    return (
      <Gstr1AddInvoice
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => {
          setCurrentView('b2b');
          setEditingInvoice(null);
        }}
        onNavigate={onNavigate}
        initialGstin={newInvGstin}
        initialName={newInvName}
        editingInvoice={editingInvoice}
        onSaveSuccess={(savedInv) => {
          const recordToStore = {
            id: savedInv.id || `INV-${Date.now()}`,
            gstin: savedInv.receiverGstin || savedInv.gstin || newInvGstin,
            receiverGstin: savedInv.receiverGstin || savedInv.gstin || newInvGstin,
            name: savedInv.receiverTradeName || savedInv.nameAsInMaster || savedInv.name || newInvName || 'Recipient',
            receiverTradeName: savedInv.receiverTradeName || savedInv.nameAsInMaster || savedInv.name || newInvName || 'Recipient',
            nameAsInMaster: savedInv.nameAsInMaster || savedInv.receiverTradeName || savedInv.name || '',
            type: 'Regular taxpayer',
            processed: 1,
            invoiceNo: savedInv.invoiceNo,
            invoiceDate: savedInv.invoiceDate,
            totalValue: savedInv.totalInvoiceValue || savedInv.totalValue,
            totalInvoiceValue: savedInv.totalInvoiceValue || savedInv.totalValue,
            taxableValue: savedInv.taxableValue,
            placeOfSupply: savedInv.placeOfSupply || savedInv.pos,
            pos: savedInv.placeOfSupply || savedInv.pos,
            supplyType: savedInv.supplyType,
            ratePercent: savedInv.ratePercent,
            igst: savedInv.igst,
            cgst: savedInv.cgst,
            sgst: savedInv.sgst,
            cess: savedInv.cess,
            reverseCharge: savedInv.reverseCharge,
            differentialPercentage: savedInv.differentialPercentage,
            deemedExports: savedInv.deemedExports,
            sezSuppliesWithPayment: savedInv.sezSuppliesWithPayment,
            sezWithoutPayment: savedInv.sezWithoutPayment,
            intraStateIgst: savedInv.intraStateIgst
          };

          // Update React state userInvoices
          setUserInvoices(prev => {
            const exists = prev.some(item => 
              (item.id && recordToStore.id && item.id === recordToStore.id) || 
              (item.invoiceNo && recordToStore.invoiceNo && item.invoiceNo === recordToStore.invoiceNo)
            );
            if (exists) {
              return prev.map(item => 
                ((item.id && recordToStore.id && item.id === recordToStore.id) || (item.invoiceNo && recordToStore.invoiceNo && item.invoiceNo === recordToStore.invoiceNo))
                  ? { ...item, ...recordToStore }
                  : item
              );
            }
            return [recordToStore, ...prev];
          });

          // Save to local storage for persistence across reloads
          saveUserB2bInvoice(period, recordToStore, gstin);

          // Update selectedRecipientForInvoices if currently open
          if (selectedRecipientForInvoices) {
            setSelectedRecipientForInvoices(prevRec => {
              if (!prevRec) return null;
              const currentInvs = prevRec.invoices || [];
              const exists = currentInvs.some(i => 
                (i.id && recordToStore.id && i.id === recordToStore.id) || 
                (i.invoiceNo && recordToStore.invoiceNo && i.invoiceNo === recordToStore.invoiceNo)
              );
              const updatedInvs = exists
                ? currentInvs.map(i => 
                    ((i.id && recordToStore.id && i.id === recordToStore.id) || (i.invoiceNo && recordToStore.invoiceNo && i.invoiceNo === recordToStore.invoiceNo))
                      ? { ...i, ...recordToStore }
                      : i
                  )
                : [recordToStore, ...currentInvs];
              return {
                ...prevRec,
                processed: updatedInvs.length,
                invoices: updatedInvs
              };
            });
          }

          setEditingInvoice(null);
          setNewInvGstin('');
          setNewInvName('');
          setRefreshToast('Invoice details saved successfully. Pre-filled record updated.');
          setTimeout(() => setRefreshToast(''), 3500);

          setCurrentView('b2b');
        }}
      />
    );
  }

  // View: B2B Recipient Invoices View (Level 3 matching GST Portal when clicking Processed Records count)
  if (currentView === 'b2b_recipient_invoices') {
    const rec = selectedRecipientForInvoices || {};
    const invoices = rec.invoices || getInvoicesForRecipient(rec);
    const totalTaxable = invoices.reduce((sum, inv) => sum + Number(inv.taxableValue != null ? inv.taxableValue : (inv.taxable || 0)), 0);
    const totalTax = invoices.reduce((sum, inv) => sum + Number((inv.igst || 0) + (inv.cgst || 0) + (inv.sgst || 0)), 0);
    const totalInvVal = invoices.reduce((sum, inv) => sum + Number(inv.totalInvoiceValue != null ? inv.totalInvoiceValue : (inv.totalValue || 0)), 0);

    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching GST Portal */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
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
              <span 
                onClick={() => setCurrentView('b2b')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                B2B Invoices
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>Processed Records</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Taxpayer Info Bar */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            padding: '12px 18px',
            marginBottom: '12px',
            borderRadius: '2px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
              fontSize: '12.5px'
            }}>
              <div>
                <span style={{ color: '#64748B' }}>GSTIN: </span>
                <span style={{ fontWeight: 700, color: '#0284C7' }}>{gstin}</span>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Legal Name: </span>
                <span style={{ fontWeight: 700, color: '#1E293B' }}>{legalName}</span>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Financial Year: </span>
                <span style={{ fontWeight: 700, color: '#1E293B' }}>{financialYear}</span>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Return Period: </span>
                <span style={{ fontWeight: 700, color: '#1E293B' }}>{period}</span>
              </div>
            </div>
          </div>

          {/* Navy Header Bar */}
          <div style={{
            backgroundColor: '#204982',
            color: '#FFFFFF',
            padding: '12px 18px',
            borderRadius: '2px 2px 0 0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF', letterSpacing: '0.2px' }}>
              4A, 4B, 6B, 6C - B2B Invoices - Processed Records
            </h2>
            <span style={{ fontSize: '12px', opacity: 0.9 }}>
              Recipient Invoices
            </span>
          </div>

          {/* Recipient Details & Summary Banner */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderTop: 'none',
            padding: '16px 20px',
            marginBottom: '16px'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              fontSize: '13px',
              paddingBottom: '14px',
              borderBottom: '1px solid #E2E8F0'
            }}>
              <div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '2px' }}>RECEIVER GSTIN / UIN</div>
                <div style={{ fontWeight: 700, color: '#0284C7', fontSize: '14px' }}>{rec.gstin || '-'}</div>
              </div>
              <div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '2px' }}>TRADE / LEGAL NAME</div>
                <div style={{ fontWeight: 700, color: '#1E293B', fontSize: '14px' }}>{rec.name || 'Recipient'}</div>
              </div>
              <div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '2px' }}>TAXPAYER TYPE</div>
                <div style={{ fontWeight: 600, color: '#334155' }}>{rec.type || 'Regular taxpayer'}</div>
              </div>
              <div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '2px' }}>TOTAL PROCESSED INVOICES</div>
                <div style={{ fontWeight: 700, color: '#0284C7', fontSize: '14px' }}>{invoices.length}</div>
              </div>
            </div>

            {/* Quick Financial Totals */}
            <div style={{
              display: 'flex',
              gap: '24px',
              alignItems: 'center',
              paddingTop: '12px',
              fontSize: '12.5px',
              flexWrap: 'wrap'
            }}>
              <div>
                <span style={{ color: '#64748B' }}>Total Taxable Value: </span>
                <strong style={{ color: '#0F172A' }}>₹{totalTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Total Tax: </span>
                <strong style={{ color: '#0F172A' }}>₹{totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Total Invoice Value: </span>
                <strong style={{ color: '#0284C7' }}>₹{totalInvVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
              </div>
              <div style={{ marginLeft: 'auto', fontSize: '11.5px', color: '#64748B', fontStyle: 'italic' }}>
                Tip: Click on any Invoice Number to open its pre-filled form
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px'
          }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', margin: 0 }}>
              Invoice Records ({invoices.length})
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditingInvoice(null);
                setNewInvGstin(rec.gstin || '');
                setNewInvName(rec.name || '');
                setCurrentView('b2b_add');
              }}
              style={{
                backgroundColor: '#204A85',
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
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              + ADD INVOICE
            </button>
          </div>

          {/* Detailed Invoices Table */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            overflowX: 'auto',
            marginBottom: '20px'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
              <thead>
                <tr style={{ backgroundColor: '#FFFFFF', color: '#1E293B', borderBottom: '2px solid #CBD5E1' }}>
                  <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #E2E8F0', width: '45px' }}>#</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Invoice No</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Invoice Date</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Invoice Value (₹)</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Place of Supply</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Supply Type</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Rate (%)</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Taxable Value (₹)</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>Reverse Charge</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.length > 0 ? (
                  invoices.map((inv, idx) => {
                    const invNo = inv.invoiceNo || inv.invNo || `INV-00${idx + 1}`;
                    const invDate = inv.invoiceDate || inv.date || '12-10-2026';
                    const taxable = Number(inv.taxableValue != null ? inv.taxableValue : (inv.taxable != null ? inv.taxable : (inv.totalValue || 0)));
                    const val = Number(inv.totalInvoiceValue != null ? inv.totalInvoiceValue : (inv.totalValue || 0));
                    const posDisplay = inv.placeOfSupply || inv.pos || '27-Maharashtra';
                    const isRev = Boolean(inv.reverseCharge);

                    return (
                      <tr 
                        key={inv.id || idx} 
                        style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}
                      >
                        <td style={{ padding: '9px 12px', textAlign: 'center', borderRight: '1px solid #E2E8F0', color: '#64748B' }}>
                          {idx + 1}
                        </td>
                        <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>
                          <span
                            onClick={() => handleOpenEditInvoice(inv, rec)}
                            style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 700, textDecoration: 'underline' }}
                            title="Click to view and edit pre-filled invoice form"
                          >
                            {invNo}
                          </span>
                        </td>
                        <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>
                          {invDate}
                        </td>
                        <td style={{ padding: '9px 14px', textAlign: 'right', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>
                          {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>
                          {posDisplay}
                        </td>
                        <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                          {inv.supplyType || 'Inter-State'}
                        </td>
                        <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                          {inv.ratePercent || inv.rate || 18}%
                        </td>
                        <td style={{ padding: '9px 14px', textAlign: 'right', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>
                          {taxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                          {isRev ? 'Y' : 'N'}
                        </td>
                        <td style={{ padding: '9px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <button
                            type="button"
                            onClick={() => handleOpenEditInvoice(inv, rec)}
                            style={{
                              backgroundColor: '#204A85',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '5px 10px',
                              borderRadius: '2px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                              marginRight: '6px'
                            }}
                            title="Edit invoice in pre-filled form"
                          >
                            <Edit2 size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRecipientInvoice(inv)}
                            style={{
                              backgroundColor: '#DC2626',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '5px 8px',
                              borderRadius: '2px',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              fontWeight: 700
                            }}
                            title="Delete this invoice"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={10} style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>
                      No invoices found for this recipient.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Bottom Navigation Buttons Row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%'
          }}>
            <button
              type="button"
              onClick={() => {
                setCurrentView('b2b');
                setSelectedRecipientForInvoices(null);
              }}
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

            <button
              type="button"
              onClick={() => {
                setEditingInvoice(null);
                setNewInvGstin(rec.gstin || '');
                setNewInvName(rec.name || '');
                setCurrentView('b2b_add');
              }}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 22px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.2px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              ADD INVOICE
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (currentView === 'b2b') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 3 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Taxpayer Info Bar matching Image 3 */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            padding: '12px 18px',
            marginBottom: '12px',
            borderRadius: '2px',
            width: '100%',
            boxSizing: 'border-box'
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
            overflow: 'hidden',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <div style={{
              padding: '10px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
                4A, 4B, 6B, 6C - B2B, SEZ, DE Invoices
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                  <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
                </button>
              </div>
            </div>

            {/* Sub-tabs matching Image 2 & Image 1 */}
            <div style={{
              padding: '8px 18px 0 18px',
              borderTop: '1px solid rgba(255,255,255,0.15)',
              width: '100%',
              boxSizing: 'border-box',
              display: 'flex',
              gap: '24px'
            }}>
              <div 
                onClick={() => {
                  setB2bSubTab('recipient_count');
                  setSelectedRecipientForInvoices(null);
                }}
                style={{
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  paddingBottom: '8px',
                  borderBottom: b2bSubTab === 'recipient_count' ? '3px solid #1E3A8A' : '3px solid transparent',
                  cursor: 'pointer'
                }}
              >
                Recipient wise count
              </div>

              <div 
                onClick={() => {
                  if (!selectedRecipientForInvoices) {
                    const defaultRec = (cumulativeUserRecipients && cumulativeUserRecipients.length > 0)
                      ? cumulativeUserRecipients[0]
                      : (currentFiledRecipients && currentFiledRecipients.length > 0 ? currentFiledRecipients[0] : null);
                    if (defaultRec) {
                      const invs = getInvoicesForRecipient(defaultRec);
                      setSelectedRecipientForInvoices({ ...defaultRec, invoices: invs, processed: invs.length });
                    }
                  }
                  setB2bSubTab('pending_records');
                }}
                style={{
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  paddingBottom: '8px',
                  borderBottom: b2bSubTab === 'pending_records' ? '3px solid #1E3A8A' : '3px solid transparent',
                  cursor: 'pointer'
                }}
              >
                Pending/Errored Record
              </div>
            </div>
          </div>

          {b2bSubTab === 'pending_records' ? (
            /* ========================================================= */
            /* EXACT IMAGE 2 VIEW: Pending/Errored Record Drilldown     */
            /* ========================================================= */
            <div style={{ marginTop: '16px' }}>
              {/* Heading matching Image 2 */}
              <h3 style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#1E293B',
                margin: '0 0 12px 0'
              }}>
                Pending records (These will be added after validation)
              </h3>

              {/* Pills matching Image 2 */}
              <div style={{
                display: 'flex',
                gap: '10px',
                alignItems: 'center',
                marginBottom: '14px',
                flexWrap: 'wrap'
              }}>
                <span style={{
                  backgroundColor: '#E2E8F0',
                  color: '#1E293B',
                  fontWeight: 700,
                  fontSize: '12px',
                  padding: '4px 14px',
                  borderRadius: '16px',
                  letterSpacing: '0.2px'
                }}>
                  {selectedRecipientForInvoices?.gstin || ''}
                </span>
                <span style={{
                  backgroundColor: '#E2E8F0',
                  color: '#1E293B',
                  fontWeight: 700,
                  fontSize: '12px',
                  padding: '4px 14px',
                  borderRadius: '16px',
                  letterSpacing: '0.2px'
                }}>
                  {selectedRecipientForInvoices?.name || 'Recipient'}
                </span>
              </div>

              {/* Table matching Image 2 */}
              <div style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                overflowX: 'auto',
                marginBottom: '20px'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', color: '#1E293B', borderBottom: '2px solid #CBD5E1' }}>
                      <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Invoice no.</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Invoice date</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Total invoice value (₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Total taxable value (₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Integrated tax (₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Central tax (₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>State/UT tax (₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Cess (₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Action Taken</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1', whiteSpace: 'nowrap' }}>Status</th>
                      <th style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 700, whiteSpace: 'nowrap' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedRecipientForInvoices?.invoices || getInvoicesForRecipient(selectedRecipientForInvoices)).map((inv, idx) => {
                      const invNo = inv.invoiceNo || inv.invNo || (idx === 0 ? '100' : '101');
                      const invDate = inv.invoiceDate || (idx === 0 ? '01/10/2026' : '05/10/2026');
                      const totalVal = Number(inv.totalInvoiceValue != null ? inv.totalInvoiceValue : (inv.totalValue != null ? inv.totalValue : (idx === 0 ? 118000 : 59000)));
                      const taxableVal = Number(inv.taxableValue != null ? inv.taxableValue : (idx === 0 ? 100000 : 50000));
                      const igstVal = Number(inv.igst || 0);
                      const cgstVal = Number(inv.cgst != null ? inv.cgst : (idx === 0 ? 9000 : 4500));
                      const sgstVal = Number(inv.sgst != null ? inv.sgst : (idx === 0 ? 9000 : 4500));
                      const cessVal = Number(inv.cess || 0);
                      const actionTaken = inv.actionTaken || 'ADD';
                      const status = inv.status || 'Processed with Error';

                      return (
                        <tr key={inv.id || idx} style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '10px 12px', borderRight: '1px solid #E2E8F0' }}>
                            <span
                              onClick={() => handleOpenEditInvoice(inv, selectedRecipientForInvoices)}
                              style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 600, textDecoration: 'none' }}
                              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                              title="Click to view and edit pre-filled invoice form"
                            >
                              {invNo}
                            </span>
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                            {invDate}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                            {totalVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                            {taxableVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                            {igstVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                            {cgstVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                            {sgstVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                            {cessVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                            {actionTaken}
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'center', borderRight: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                            {status}
                          </td>
                          <td style={{ padding: '10px 14px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                              <button
                                type="button"
                                onClick={() => handleOpenEditInvoice(inv, selectedRecipientForInvoices)}
                                style={{
                                  backgroundColor: '#204A85',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: 0
                                }}
                                title="Edit invoice"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRecipientInvoice(inv)}
                                style={{
                                  backgroundColor: '#DC2626',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: 0
                                }}
                                title="Delete invoice"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* BACK Button matching Image 2 */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setB2bSubTab('recipient_count');
                    setSelectedRecipientForInvoices(null);
                  }}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    border: '1px solid #64748B',
                    padding: '6px 28px',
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
          ) : (
            <>
            {/* Action Buttons Row matching Image 3 */}
          <div style={{
            backgroundColor: '#F1F5F9',
            border: '1px solid #CBD5E1',
            borderTop: 'none',
            padding: '12px 16px',
            display: 'flex',
            justifyContent: isFiledPeriod ? 'flex-start' : 'space-between',
            alignItems: 'center',
            gap: isFiledPeriod ? '10px' : 'normal',
            width: '100%',
            boxSizing: 'border-box',
            marginBottom: '16px'
          }}>
            <button
              type="button"
              disabled={isFiledPeriod}
              onClick={() => {
                if (!isFiledPeriod) {
                  setCurrentView('b2b_add');
                }
              }}
              style={{
                backgroundColor: isFiledPeriod ? '#94A3B8' : '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '6px 18px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: isFiledPeriod ? 'not-allowed' : 'pointer',
                letterSpacing: '0.3px',
                opacity: isFiledPeriod ? 0.9 : 1
              }}
              title={isFiledPeriod ? 'Return is filed. Cannot add records.' : 'Add new B2B invoice'}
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
                letterSpacing: '0.3px',
                marginLeft: isFiledPeriod ? '0' : 'auto'
              }}
            >
              IMPORT EWB DATA
            </button>
          </div>

          {/* Record Details Section Title */}
          <h3 style={{ fontSize: '14.5px', fontWeight: 700, color: '#0F172A', margin: '0 0 12px 0' }}>
            Record Details
          </h3>

          {isFiledPeriod ? (
            /* ========================================================= */
            /* IMAGE 2: FILED MONTH VIEW (e.g., June / past months)      */
            /* ========================================================= */
            <>
              {/* Table matching Image 2 */}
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
                    {((cumulativeUserRecipients && cumulativeUserRecipients.length > 0) ? cumulativeUserRecipients : currentFiledRecipients).map((rec, idx) => {
                      const isSelected = Boolean(selectedRecipientForInvoices && (
                        (selectedRecipientForInvoices.gstin && rec.gstin && selectedRecipientForInvoices.gstin === rec.gstin) ||
                        (selectedRecipientForInvoices.name && rec.name && selectedRecipientForInvoices.name === rec.name)
                      ));
                      return (
                        <tr 
                          key={rec.gstin} 
                          style={{ 
                            backgroundColor: isSelected ? '#EFF6FF' : (idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'), 
                            borderBottom: '1px solid #E2E8F0',
                            borderLeft: isSelected ? '4px solid #2563EB' : 'none',
                            transition: 'background-color 0.15s ease'
                          }}
                        >
                          <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0', fontWeight: 500 }}>
                            <span
                              onClick={() => handleOpenRecipientInvoices(rec)}
                              style={{ color: '#0284C7', cursor: 'pointer', textDecoration: 'none' }}
                              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                              title="Click to view detailed records below"
                            >
                              {rec.gstin}
                            </span>
                          </td>
                          <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>
                            <span
                              onClick={() => handleOpenRecipientInvoices(rec)}
                              style={{ cursor: 'pointer', color: '#1E293B', textDecoration: 'none' }}
                              onMouseEnter={(e) => { e.target.style.color = '#0284C7'; e.target.style.textDecoration = 'underline'; }}
                              onMouseLeave={(e) => { e.target.style.color = '#1E293B'; e.target.style.textDecoration = 'none'; }}
                              title="Click to view detailed records below"
                            >
                              {rec.name}
                            </span>
                          </td>
                          <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>{rec.type}</td>
                          <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                            <span 
                              onClick={() => handleOpenRecipientInvoices(rec)}
                              style={{ 
                                color: '#0284C7', 
                                cursor: 'pointer', 
                                fontWeight: 700, 
                                textDecoration: 'underline',
                                backgroundColor: isSelected ? '#DBEAFE' : 'transparent',
                                padding: '3px 8px',
                                borderRadius: '4px'
                              }}
                              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                              onMouseLeave={(e) => e.target.style.textDecoration = 'underline'}
                              title="Click to view/toggle detailed records down below this table"
                            >
                              {rec.processed} {isSelected ? '▾' : ''}
                            </span>
                          </td>
                          <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>0</td>
                          <td style={{ padding: '9px 14px', textAlign: 'center' }}>
                            <button
                              type="button"
                              disabled
                              style={{
                                backgroundColor: '#16A34A',
                                color: '#FFFFFF',
                                border: 'none',
                                width: '20px',
                                height: '20px',
                                borderRadius: '3px',
                                cursor: 'not-allowed',
                                fontSize: '13px',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyCenter: 'center',
                                padding: 0,
                                opacity: 0.85
                              }}
                              title="Return Filed - Cannot add new invoices"
                            >
                              +
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination & Back Button Row matching Image 2 */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
                marginTop: '16px'
              }}>
                {/* Pagination Controls matching Image 2 */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12.5px' }}>
                  <button 
                    onClick={() => setB2bPage(1)}
                    style={{ border: '1px solid #CBD5E1', background: '#FFF', padding: '3px 8px', color: b2bPage === 1 ? '#94A3B8' : '#2563EB', borderRadius: '2px', cursor: b2bPage === 1 ? 'default' : 'pointer' }}
                  >
                    &laquo;
                  </button>
                  <button 
                    onClick={() => setB2bPage(1)}
                    style={{ border: `1px solid ${b2bPage === 1 ? '#2563EB' : '#CBD5E1'}`, background: b2bPage === 1 ? '#2563EB' : '#FFF', padding: '3px 9px', color: b2bPage === 1 ? '#FFF' : '#2563EB', borderRadius: '2px', fontWeight: b2bPage === 1 ? 700 : 400, cursor: 'pointer' }}
                  >
                    1
                  </button>
                  <button 
                    onClick={() => setB2bPage(2)}
                    style={{ border: `1px solid ${b2bPage === 2 ? '#2563EB' : '#CBD5E1'}`, background: b2bPage === 2 ? '#2563EB' : '#FFF', padding: '3px 9px', color: b2bPage === 2 ? '#FFF' : '#2563EB', borderRadius: '2px', fontWeight: b2bPage === 2 ? 700 : 400, cursor: 'pointer' }}
                  >
                    2
                  </button>
                  <button 
                    onClick={() => setB2bPage(2)}
                    style={{ border: '1px solid #CBD5E1', background: '#FFF', padding: '3px 8px', color: b2bPage === 2 ? '#94A3B8' : '#2563EB', borderRadius: '2px', cursor: b2bPage === 2 ? 'default' : 'pointer' }}
                  >
                    &raquo;
                  </button>
                </div>

                {/* BACK Button matching Image 2 */}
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
            </>
          ) : (
            /* ========================================================= */
            /* IMAGE 3: NOT FILED MONTH VIEW (e.g., October / post)      */
            /* ========================================================= */
            <>
              {cumulativeUserRecipients.length > 0 ? (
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
                      {cumulativeUserRecipients.map((rec, idx) => {
                        const isSelected = Boolean(selectedRecipientForInvoices && (
                          (selectedRecipientForInvoices.gstin && rec.gstin && selectedRecipientForInvoices.gstin === rec.gstin) ||
                          (selectedRecipientForInvoices.name && rec.name && selectedRecipientForInvoices.name === rec.name)
                        ));
                        return (
                          <tr 
                            key={rec.gstin || idx} 
                            style={{ 
                              backgroundColor: isSelected ? '#EFF6FF' : (idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC'), 
                              borderBottom: '1px solid #E2E8F0',
                              borderLeft: isSelected ? '4px solid #2563EB' : 'none',
                              transition: 'background-color 0.15s ease'
                            }}
                          >
                            <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0', fontWeight: 500 }}>
                              <span
                                onClick={() => handleOpenRecipientInvoices(rec)}
                                style={{ color: '#0284C7', cursor: 'pointer', textDecoration: 'none' }}
                                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                                title="Click to view detailed records below"
                              >
                                {rec.gstin}
                              </span>
                            </td>
                            <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>
                              <span
                                onClick={() => handleOpenRecipientInvoices(rec)}
                                style={{ cursor: 'pointer', color: '#1E293B', textDecoration: 'none' }}
                                onMouseEnter={(e) => { e.target.style.color = '#0284C7'; e.target.style.textDecoration = 'underline'; }}
                                onMouseLeave={(e) => { e.target.style.color = '#1E293B'; e.target.style.textDecoration = 'none'; }}
                                title="Click to view detailed records below"
                              >
                                {rec.name}
                              </span>
                            </td>
                            <td style={{ padding: '9px 14px', borderRight: '1px solid #E2E8F0' }}>{rec.type || 'Regular taxpayer'}</td>
                            <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                              <span 
                                onClick={() => handleOpenRecipientInvoices(rec)}
                                style={{ 
                                  color: '#0284C7', 
                                  cursor: 'pointer', 
                                  fontWeight: 700, 
                                  textDecoration: 'underline',
                                  backgroundColor: isSelected ? '#DBEAFE' : 'transparent',
                                  padding: '3px 8px',
                                  borderRadius: '4px'
                                }}
                                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                                onMouseLeave={(e) => e.target.style.textDecoration = 'underline'}
                                title="Click to view/toggle detailed records down below this table"
                              >
                                {rec.processed} {isSelected ? '▾' : ''}
                              </span>
                            </td>
                            <td style={{ padding: '9px 14px', textAlign: 'center', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>0</td>
                            <td style={{ padding: '9px 14px', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => {
                                  setNewInvGstin(rec.gstin);
                                  setNewInvName(rec.name);
                                  setCurrentView('b2b_add');
                                }}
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
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* Empty area matching Image 3 when unfiled and no invoices yet */
                <div style={{
                  minHeight: '80px',
                  marginBottom: '16px'
                }}></div>
              )}

              {/* BACK Button matching Image 3 */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                width: '100%',
                marginTop: '16px'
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
              </div>
            </>
          )}
          </>
          )}

        </div>
      </div>
    );
  }

  // View: B2C (Large) Add Invoice matching Image 3
  if (currentView === 'b2cl_add') {
    return (
      <Gstr1AddB2clInvoice
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('b2cl')}
        onSaveSuccess={(savedInv) => {
          const updated = saveUserB2clInvoice(period, savedInv, gstin);
          setB2clInvoices(updated);
          setRefreshToast(`Invoice ${savedInv.invoiceNo} saved successfully in B2C (Large).`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('b2cl');
        }}
      />
    );
  }

  if (currentView === 'b2cl') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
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
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '18px',
            width: '100%',
            boxSizing: 'border-box',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
              5 - B2C (Large) Invoices
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Records Table or Light Blue Empty Notice Box matching Image 2 */}
          {b2clInvoices.length === 0 ? (
            <div style={{
              backgroundColor: '#CEE9F7',
              border: '1px solid #B8E0F7',
              padding: '16px 20px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              There are no records to be displayed.
            </div>
          ) : (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflowX: 'auto',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                padding: '10px 14px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #CBD5E1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#1E293B'
              }}>
                <span>Processed Records ({b2clInvoices.length})</span>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 400 }}>
                  Tax Period: {period} {financialYear}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>POS</th>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Invoice No.</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Invoice Date</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Invoice Value (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Applicable %</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Rate (%)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Taxable Value (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Central Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Cess (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {b2clInvoices.map((inv, idx) => (
                    <tr key={inv.invoiceNo || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '8px 10px', color: '#1E293B', borderRight: '1px solid #E2E8F0', fontWeight: 500 }}>{inv.pos || inv.posName || 'Inter-State'}</td>
                      <td style={{ padding: '8px 10px', color: '#1D4ED8', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>{inv.invoiceNo}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{inv.invoiceDate}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#0F172A', fontWeight: 600, borderRight: '1px solid #E2E8F0' }}>₹ {(inv.totalValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#475569', borderRight: '1px solid #E2E8F0' }}>{inv.isDifferentialTax ? '65% (Diff.)' : 'Normal'}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{inv.rate || '-'}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>₹ {(inv.taxableValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>₹ {(inv.igst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>₹ {(inv.cgst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>₹ {(inv.sgst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>₹ {(inv.cess || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = deleteUserB2clInvoice(period, inv.invoiceNo, gstin);
                            setB2clInvoices(updated);
                            if (inv.id && !inv.id.startsWith('B2CL-')) {
                              try { await api.deleteGstr1B2cl(inv.id); } catch (e) {}
                            }
                            setRefreshToast(`Invoice ${inv.invoiceNo} deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          title="Delete Invoice"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box'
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
              onClick={() => setCurrentView('b2cl_add')}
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
  // View: Exports Add Details matching Image 2 & 3
  if (currentView === 'exp_add') {
    return (
      <Gstr1AddExportInvoice
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('exp')}
        onSaveSuccess={(savedInv) => {
          const updated = saveUserExportInvoice(period, savedInv, gstin);
          setExportInvoices(updated);
          setRefreshToast(`Invoice ${savedInv.invoiceNo} saved successfully in Exports.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('exp');
        }}
      />
    );
  }

  if (currentView === 'exp') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px', position: 'relative' }}>
        {/* ICEGATE Guidelines Modal matching user's screenshot */}
        {showExportGuidanceModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999999,
            padding: '16px'
          }}>
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '2px',
              maxWidth: '560px',
              width: '100%',
              padding: '24px 28px 24px 28px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
              boxSizing: 'border-box',
              maxHeight: '92vh',
              overflowY: 'auto'
            }}>
              <h3 style={{
                color: '#C53030',
                fontSize: '15px',
                fontWeight: 700,
                marginTop: 0,
                marginBottom: '16px',
                lineHeight: 1.45
              }}>
                Please confirm to below guidelines for refund of IGST paid on export of goods:
              </h3>

              <div style={{
                fontSize: '12.5px',
                color: '#1E293B',
                lineHeight: 1.5,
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
                    Port code is alphanumeric six character code as prescribed by ICEGATE.<br />
                    Refer to list given by ICEGATE at<br />
                    <a 
                      href="https://www.icegate.gov.in/SMTPList.html" 
                      target="_blank" 
                      rel="noreferrer"
                      style={{ color: '#2563EB', textDecoration: 'none' }}
                      onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                      onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                    >
                      https://www.icegate.gov.in/SMTPList.html
                    </a><br />
                    <strong style={{ fontWeight: 700 }}>(Invoice, which have incorrect port code, are likely to get rejected by ICEGATE)</strong>
                  </div>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'center',
                marginTop: '20px'
              }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowExportGuidanceModal(false);
                    if (exportModalAction === 'add_record') {
                      setCurrentView('exp_add');
                    }
                  }}
                  style={{
                    backgroundColor: '#204A85',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '7px 32px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    letterSpacing: '0.4px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        )}
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 1 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '18px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
              6A - Exports Invoices
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Records Table or Light Blue Empty Records Notice Box matching Image 1 */}
          {exportInvoices.length === 0 ? (
            <div style={{
              backgroundColor: '#CEE9F7',
              border: '1px solid #B8E0F7',
              padding: '16px 20px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              There are no records to be displayed.
            </div>
          ) : (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflowX: 'auto',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                padding: '10px 14px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #CBD5E1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#1E293B'
              }}>
                <span>Processed Records ({exportInvoices.length})</span>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 400 }}>
                  Tax Period: {period} {financialYear}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Invoice No.</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Invoice Date</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Invoice Value (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Port Code</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Shipping Bill No.</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Shipping Bill Date</th>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>GST Payment</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Rate (%)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Taxable Value (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Cess (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {exportInvoices.map((inv, idx) => (
                    <tr key={inv.invoiceNo || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '8px 10px', color: '#1D4ED8', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>{inv.invoiceNo}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{inv.invoiceDate}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#0F172A', fontWeight: 600, borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(inv.totalValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{inv.portCode || '-'}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{inv.shippingBillNo || '-'}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{inv.shippingBillDate || '-'}</td>
                      <td style={{ padding: '8px 10px', color: '#1E293B', borderRight: '1px solid #E2E8F0', fontWeight: 500 }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: inv.gstPayment === 'With Payment of Tax' ? '#DCFCE7' : '#F1F5F9',
                          color: inv.gstPayment === 'With Payment of Tax' ? '#166534' : '#475569'
                        }}>
                          {inv.gstPayment}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{inv.rate || '-'}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(inv.taxableValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(inv.igst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(inv.cess || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = deleteUserExportInvoice(period, inv.invoiceNo, gstin);
                            setExportInvoices(updated);
                            if (inv.id && !inv.id.startsWith('EXP-')) {
                              try { await api.deleteGstr1Exp(inv.id); } catch (e) {}
                            }
                            setRefreshToast(`Invoice ${inv.invoiceNo} deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          title="Delete Invoice"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action Buttons Row matching User Screenshot */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
            boxSizing: 'border-box',
            marginTop: '8px'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #000000',
                padding: '7px 24px',
                fontSize: '13px',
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
              onClick={() => {
                setExportModalAction('add_record');
                setShowExportGuidanceModal(true);
              }}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              ADD RECORD
            </button>

            <button
              type="button"
              onClick={() => alert('Import EWB Data feature loaded.')}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              IMPORT EWB DATA
            </button>
          </div>

        </div>
      </div>
    );
  }
    // View: B2CS Add Details matching Image 2 & 3
  if (currentView === 'b2cs_add') {
    return (
      <Gstr1AddB2csDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('b2cs')}
        onSaveSuccess={(savedRec) => {
          const updated = saveUserB2csRecord(period, savedRec, gstin);
          setB2csRecords(updated);
          setRefreshToast(`Record for ${savedRec.pos} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('b2cs');
        }}
      />
    );
  }
  if (currentView === 'b2cs') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 1 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            padding: '10px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '18px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
              7 - B2C (Others)
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
              <button
                type="button"
                onClick={() => setShowHelpModal(true)}
                style={{
                  backgroundColor: '#204A85',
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
                style={{
                  backgroundColor: '#204A85',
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Records Table or Light Blue Empty Records Notice Box matching Image 1 */}
          {b2csRecords.length === 0 ? (
            <div style={{
              backgroundColor: '#CEE9F7',
              border: '1px solid #B8E0F7',
              padding: '16px 20px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              There are no records to be displayed.
            </div>
          ) : (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflowX: 'auto',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                padding: '10px 14px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #CBD5E1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#1E293B'
              }}>
                <span>Processed Records ({b2csRecords.length})</span>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 400 }}>
                  Tax Period: {period} {financialYear}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Place of Supply (POS)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Supply Type</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Applicable % of Tax Rate</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Rate (%)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Taxable Value (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Central Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Cess (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {b2csRecords.map((rec, idx) => (
                    <tr key={rec.id || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '8px 10px', color: '#1D4ED8', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>{rec.pos}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: rec.supplyType === 'Intra-State' ? '#EFF6FF' : '#F5F3FF',
                          color: rec.supplyType === 'Intra-State' ? '#1D4ED8' : '#6D28D9'
                        }}>
                          {rec.supplyType}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#475569', borderRight: '1px solid #E2E8F0' }}>{rec.applicableRateDesc || 'Standard Rate'}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>{rec.rate}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#0F172A', fontWeight: 600, borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.taxableValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.integratedTax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.centralTax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.stateTax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.cess || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = deleteUserB2csRecord(period, rec.id, gstin);
                            setB2csRecords(updated);
                            if (rec.id && !rec.id.startsWith('B2CS-')) {
                              try { await api.deleteGstr1B2cs(rec.id); } catch (e) {}
                            }
                            setRefreshToast(`Record for ${rec.pos} deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          title="Delete Record"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action Buttons Row matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #000000',
                padding: '7px 24px',
                fontSize: '13px',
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
              onClick={() => setCurrentView('b2cs_add')}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              ADD RECORD
            </button>

            <button
              type="button"
              onClick={() => alert('Import EWB Data feature loaded.')}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            width: '100%',
            boxSizing: 'border-box'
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
              <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box'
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
              onClick={async () => {
                saveNilValues(period, nilValues, gstin);
                try {
                  const periodCode = getMonthCode(period);
                  await api.saveGstr1Nil({
                    supplierGstin: currentTaxpayer?.gstin || '27AABCA1234F1Z8',
                    returnPeriod: periodCode,
                    financialYear: financialYear,
                    ...nilValues
                  });
                } catch (e) {
                  console.warn('Failed to save Nil values to backend:', e);
                }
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

    // View: 9B CDNR Add Details matching Image 2
  if (currentView === 'cdnr_add') {
    return (
      <Gstr1AddCdnrNote
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('cdnr')}
        onSaveSuccess={(savedNote) => {
          const updated = saveUserCdnrNote(period, savedNote, gstin);
          setCdnrNotes(updated);
          setRefreshToast(`Credit/Debit Note ${savedNote.noteNumber} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('cdnr');
        }}
      />
    );
  }
  if (currentView === 'cdnr') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar with Sub-Tab matching Image 1 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            {/* Top row of teal header */}
            <div style={{
              padding: '10px 18px 8px 18px',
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                  title="Refresh"
                  style={{
                    backgroundColor: '#1E3A8A',
                    color: '#FFFFFF',
                    border: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
                </button>
              </div>
            </div>

            {/* Sub-Tab Bar matching Image 1 */}
            <div style={{
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center'
            }}>
              <div style={{
                padding: '6px 12px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#FFFFFF',
                borderBottom: '3px solid #1E3A8A',
                cursor: 'pointer'
              }}>
                Recipient wise count
              </div>
            </div>
          </div>

          {/* Records Table or Empty Records Notice Box matching Image 1 */}
          {cdnrNotes.length === 0 ? (
            showCdnrBanner && (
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
                alignItems: 'center',
                width: '100%',
                boxSizing: 'border-box'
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
            )
          ) : (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflowX: 'auto',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                padding: '10px 14px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #CBD5E1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#1E293B'
              }}>
                <span>Processed Notes ({cdnrNotes.length})</span>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 400 }}>
                  Tax Period: {period} {financialYear}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>GSTIN of Recipient</th>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Recipient Name</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Note No.</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Note Date</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Note Type</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Note Value (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>POS</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Supply Type</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Rate</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Central Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Cess (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cdnrNotes.map((note, idx) => (
                    <tr key={note.id || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '8px 10px', color: '#1D4ED8', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>{note.recipientGstin}</td>
                      <td style={{ padding: '8px 10px', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{note.recipientName}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#0F172A', fontWeight: 600, borderRight: '1px solid #E2E8F0' }}>{note.noteNumber}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#475569', borderRight: '1px solid #E2E8F0' }}>{note.noteDate}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: note.noteType === 'Credit Note' ? '#FEF2F2' : '#EFF6FF',
                          color: note.noteType === 'Credit Note' ? '#DC2626' : '#2563EB'
                        }}>
                          {note.noteType}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#0F172A', fontWeight: 600, borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.noteValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{note.pos}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: note.supplyType === 'Intra-State' ? '#EFF6FF' : '#F5F3FF',
                          color: note.supplyType === 'Intra-State' ? '#1D4ED8' : '#6D28D9'
                        }}>
                          {note.supplyType}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>{note.rate}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.integratedTax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.centralTax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.stateTax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.cess || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = deleteUserCdnrNote(period, note.id, gstin);
                            setCdnrNotes(updated);
                            if (note.id && !note.id.startsWith('CDNR-')) {
                              try { await api.deleteGstr1Cdnr(note.id); } catch (e) {}
                            }
                            setRefreshToast(`Note ${note.noteNumber} deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          title="Delete Note"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action Buttons Row matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#1E293B',
                border: '1px solid #1E293B',
                padding: '7px 24px',
                fontSize: '13px',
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
              onClick={() => setCurrentView('cdnr_add')}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              ADD RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  // View: 9B CDNUR Add Note matching Image 2
  if (currentView === 'cdnur_add') {
    return (
      <Gstr1AddCdnurNote
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('cdnur')}
        onSaveSuccess={(savedNote) => {
          const updated = saveUserCdnurNote(period, savedNote, gstin);
          setCdnurNotes(updated);
          setRefreshToast(`Credit/Debit Note ${savedNote.noteNumber || savedNote.invoiceNo} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('cdnur');
        }}
      />
    );
  }

  // View: 9B CDNUR matching Image 1
  if (currentView === 'cdnur') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 1 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            width: '100%',
            boxSizing: 'border-box'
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

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                onClick={async () => {
                  handleRefresh();
                  await loadCdnurNotesFromDb();
                }}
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Records Table or Empty Records Notice Box matching Image 1 */}
          {cdnurNotes.length === 0 ? (
            showCdnurBanner && (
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
                alignItems: 'center',
                width: '100%',
                boxSizing: 'border-box'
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
            )
          ) : (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflowX: 'auto',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                padding: '10px 14px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #CBD5E1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#1E293B'
              }}>
                <span>Processed Notes ({cdnurNotes.length})</span>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 400 }}>
                  Tax Period: {period} {financialYear}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Type</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Note No.</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Note Date</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Note Type</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Note Value (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>POS</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Supply Type</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Rate</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Taxable Value (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Cess (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cdnurNotes.map((note, idx) => (
                    <tr key={note.id || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '8px 10px', color: '#1E293B', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>
                        {note.cdnurType || 'B2CL'}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#0F172A', fontWeight: 600, borderRight: '1px solid #E2E8F0' }}>
                        {note.noteNumber || note.invoiceNo}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#475569', borderRight: '1px solid #E2E8F0' }}>
                        {note.noteDate || note.invoiceDate}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: (note.noteType === 'Credit Note' || note.noteType === 'Credit') ? '#FEF2F2' : '#EFF6FF',
                          color: (note.noteType === 'Credit Note' || note.noteType === 'Credit') ? '#DC2626' : '#2563EB'
                        }}>
                          {note.noteType}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#0F172A', fontWeight: 600, borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.noteValue || note.totalInvoiceValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        {note.placeOfSupply || note.pos}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          backgroundColor: '#F1F5F9',
                          color: '#475569'
                        }}>
                          {note.supplyType || 'Inter-State'}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        {note.ratePercent || 18}%
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.taxableValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.igst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(note.cess || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          title="Delete Note"
                          onClick={async () => {
                            if (window.confirm(`Are you sure you want to delete Note ${note.noteNumber || note.invoiceNo}?`)) {
                              try {
                                if (note.id) {
                                  await api.deleteCdnurNote(note.id);
                                }
                              } catch (err) {
                                console.warn('Backend delete failed, continuing locally:', err);
                              }
                              const updated = deleteUserCdnurNote(period, note.id || note.noteNumber, gstin);
                              setCdnurNotes(updated);
                              setRefreshToast(`Note ${note.noteNumber || note.invoiceNo} deleted.`);
                              setTimeout(() => setRefreshToast(''), 3000);
                            }
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action Buttons Row matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              id="cdnurListBackBtn"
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
              onClick={() => setCurrentView('cdnur_add')}
              id="cdnurAddRecordBtn"
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              ADD RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  // View: 11A Tax Liability (Advances Received) Add State Wise Details matching Image 2 & Image 3
  if (currentView === 'at_add') {
    return (
      <Gstr1AddAdvanceTaxDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('at')}
        onSaveSuccess={(savedRecord) => {
          const updated = saveUserAdvanceTaxRecord(period, savedRecord, gstin);
          setAdvanceTaxRecords(updated);
          setRefreshToast(`Advance tax details for ${savedRecord.placeOfSupply || savedRecord.pos} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('at');
        }}
      />
    );
  }

  // View: 11A(1), 11A(2) - Tax Liability (Advances Received) matching Image 1
  if (currentView === 'at') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 1 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            width: '100%',
            boxSizing: 'border-box'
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
              onClick={async () => {
                handleRefresh();
                await loadAdvanceTaxFromDb();
              }}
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
              <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
            </button>
          </div>

          {/* Records Table or Empty Records Notice Box matching Image 1 */}
          {advanceTaxRecords.length === 0 ? (
            <div style={{
              backgroundColor: '#DDF2FC',
              border: '1px solid #B8E0F7',
              padding: '14px 18px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              There are no records to be displayed.
            </div>
          ) : (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflowX: 'auto',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                padding: '10px 14px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #CBD5E1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#1E293B'
              }}>
                <span>Processed State Wise Details ({advanceTaxRecords.length})</span>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 400 }}>
                  Tax Period: {period} {financialYear}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Place of Supply</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Supply Type</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Applicable %</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Gross Advance (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Central Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Cess (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Total Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {advanceTaxRecords.map((rec, idx) => (
                    <tr key={rec.id || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '8px 10px', color: '#1E293B', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>
                        {rec.placeOfSupply || rec.pos}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: 600,
                          backgroundColor: (rec.supplyType === 'Intra-State') ? '#EFF6FF' : '#F5F3FF',
                          color: (rec.supplyType === 'Intra-State') ? '#2563EB' : '#7C3AED'
                        }}>
                          {rec.supplyType || 'Intra-State'}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', color: '#475569', borderRight: '1px solid #E2E8F0' }}>
                        {rec.differentialPercentage ? '65% (Diff.)' : 'Standard'}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#0F172A', fontWeight: 600, borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.grossAdvanceReceived || rec.taxableValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.cgst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.sgst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.igst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#334155', borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.cess || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: '#1E3A8A', fontWeight: 700, borderRight: '1px solid #E2E8F0' }}>
                        ₹ {(rec.totalTax || (rec.cgst || 0) + (rec.sgst || 0) + (rec.igst || 0) + (rec.cess || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          title="Delete Record"
                          onClick={async () => {
                            if (window.confirm(`Are you sure you want to delete details for ${rec.placeOfSupply || rec.pos}?`)) {
                              try {
                                if (rec.id) {
                                  await api.deleteAdvanceTaxRecord(rec.id);
                                }
                              } catch (err) {
                                console.warn('Backend delete failed, continuing locally:', err);
                              }
                              const updated = deleteUserAdvanceTaxRecord(period, rec.id || rec.placeOfSupply, gstin);
                              setAdvanceTaxRecords(updated);
                              setRefreshToast(`Record for ${rec.placeOfSupply || rec.pos} deleted.`);
                              setTimeout(() => setRefreshToast(''), 3000);
                            }
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action Buttons Row matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              id="atListBackBtn"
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
              onClick={() => setCurrentView('at_add')}
              id="atAddRecordBtn"
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              ADD STATE WISE DETAILS
            </button>
          </div>

        </div>
      </div>
    );
  }

  // View: 11B Adjustment of Advances Add State Wise Details matching Image 2 & Image 3
  if (currentView === 'atadj_add') {
    return (
      <Gstr1AddAdvanceAdjustmentDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('atadj')}
        onSaveSuccess={(savedRecord) => {
          const updated = saveUserAdvanceAdjustmentRecord(period, savedRecord, gstin);
          setAdvanceAdjustments(updated);
          setRefreshToast(`Advance adjustment details for ${savedRecord.placeOfSupply || savedRecord.pos} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('atadj');
        }}
      />
    );
  }

  // View: 11B(1), 11B(2) - Adjustment of Advances matching Image 1
  if (currentView === 'atadj') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar matching Image 1 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            padding: '10px 18px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            width: '100%',
            boxSizing: 'border-box'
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
              onClick={async () => {
                handleRefresh();
                await loadAdvanceAdjustmentsFromDb();
              }}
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
              <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
            </button>
          </div>

          {/* Records Table or Empty Records Notice Box matching Image 1 */}
          {advanceAdjustments.length === 0 ? (
            <div style={{
              backgroundColor: '#CEE9F7',
              border: '1px solid #B8E0F7',
              padding: '16px 20px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              There are no records to be displayed.
            </div>
          ) : (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflowX: 'auto',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{
                padding: '10px 14px',
                backgroundColor: '#F8FAFC',
                borderBottom: '1px solid #CBD5E1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#1E293B'
              }}>
                <span>Processed State Wise Details ({advanceAdjustments.length})</span>
                <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 400 }}>
                  Tax Period: {period} {financialYear}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '9px 10px', textAlign: 'left', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Place of Supply</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Supply Type</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Applicable %</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Gross Advance Adjusted (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Central Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Cess (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0' }}>Total Tax (₹)</th>
                    <th style={{ padding: '9px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {advanceAdjustments.map((rec, idx) => (
                    <tr key={rec.id || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                      <td style={{ padding: '8px 10px', color: '#1E293B', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>
                        {rec.placeOfSupply || rec.pos}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                        <span style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          padding: '2px 8px',
                          borderRadius: '10px',
                          backgroundColor: (rec.supplyType === 'Intra-State' || rec.placeOfSupply?.startsWith('37')) ? '#EFF6FF' : '#F5F3FF',
                          color: (rec.supplyType === 'Intra-State' || rec.placeOfSupply?.startsWith('37')) ? '#1D4ED8' : '#6D28D9'
                        }}>
                          {rec.supplyType || (rec.placeOfSupply?.startsWith('37') ? 'Intra-State' : 'Inter-State')}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #E2E8F0' }}>
                        {rec.differentialPercentage ? '65% of existing rate' : `${rec.ratePercent || 18}%`}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #E2E8F0', fontWeight: 600 }}>
                        ₹{(rec.grossAdvanceAdjusted ?? rec.taxableValue ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                        ₹{(rec.cgst ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                        ₹{(rec.sgst ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                        ₹{(rec.igst ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #E2E8F0' }}>
                        ₹{(rec.cess ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #E2E8F0', fontWeight: 600, color: '#1B4687' }}>
                        ₹{((rec.cgst || 0) + (rec.sgst || 0) + (rec.igst || 0) + (rec.cess || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={async () => {
                            if (window.confirm(`Delete advance adjustment record for ${rec.placeOfSupply || rec.pos}?`)) {
                              if (rec.id && !rec.id.startsWith('ATA-')) {
                                try {
                                  await api.deleteAdvanceAdjustmentRecord(rec.id);
                                } catch (err) {
                                  console.warn('Backend delete error:', err);
                                }
                              }
                              const updated = deleteUserAdvanceAdjustmentRecord(period, rec.id || rec.placeOfSupply, gstin);
                              setAdvanceAdjustments(updated);
                              setRefreshToast('Record deleted successfully');
                              setTimeout(() => setRefreshToast(''), 3000);
                            }
                          }}
                          title="Delete Record"
                          style={{
                            backgroundColor: 'transparent',
                            border: 'none',
                            color: '#EF4444',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action Buttons Row matching Image 1 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            <button
              type="button"
              onClick={() => setCurrentView('dashboard')}
              id="atadjListBackBtn"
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
              onClick={() => setCurrentView('atadj_add')}
              id="atadjAddRecordBtn"
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar with Sub-tabs matching Image 1 & Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '16px',
            overflow: 'hidden',
            width: '100%',
            boxSizing: 'border-box'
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
                <button
                  type="button"
                  onClick={() => setShowHelpModal(true)}
                  style={{
                    backgroundColor: '#1B4687',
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
                  <span style={{ fontSize: '12px' }}>&#63;</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    handleRefresh();
                    await loadHsnRecordsFromDb();
                  }}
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
                  <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
                </button>
              </div>
            </div>

            {/* Sub-Tabs: B2B Supplies / B2C Supplies matching Image 1 & Image 2 */}
            <div style={{
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <div 
                id="hsnB2bTab"
                onClick={() => setHsnTab('b2b')}
                style={{
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: hsnTab === 'b2b' ? 700 : 500,
                  color: '#FFFFFF',
                  borderBottom: hsnTab === 'b2b' ? '3px solid #1B4687' : '3px solid transparent',
                  cursor: 'pointer',
                  opacity: hsnTab === 'b2b' ? 1 : 0.85
                }}
              >
                B2B Supplies
              </div>
              <div 
                id="hsnB2cTab"
                onClick={() => setHsnTab('b2c')}
                style={{
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: hsnTab === 'b2c' ? 700 : 500,
                  color: '#FFFFFF',
                  borderBottom: hsnTab === 'b2c' ? '3px solid #1B4687' : '3px solid transparent',
                  cursor: 'pointer',
                  opacity: hsnTab === 'b2c' ? 1 : 0.85
                }}
              >
                B2C Supplies
              </div>
            </div>
          </div>

          {/* Mandatory Fields indicator right aligned matching Image 1 & Image 2 */}
          <div style={{
            textAlign: 'right',
            fontSize: '12px',
            color: '#1E293B',
            marginBottom: '10px'
          }}>
            <span style={{ color: '#DC2626', marginRight: '4px', fontSize: '14px' }}>&bull;</span>
            <span>Indicates Mandatory Fields</span>
          </div>

          {/* Instructions Note Box matching Image 1 & Image 2 */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            padding: '14px 18px',
            borderRadius: '2px',
            fontSize: '12.5px',
            color: '#1E293B',
            marginBottom: '20px',
            lineHeight: '1.6'
          }}>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>Note:</div>
            <div>1. Please select HSN from the search results in dropdown only. Manual entry of HSN will not be available.</div>
            <div>2. Description cannot be entered manually under &quot;Description as per HSN Code&quot; field but can be entered manually under &quot;Description&quot; field.</div>
            <div>3. Kindly click on save button after any modification( add, edit) to save the changes</div>
          </div>

          {/* Notice box when empty OR Processed Records Table for current tab matching Image 1 & Image 2 */}
          {(() => {
            const currentTabRecords = hsnRecords.filter(r => (r.hsnType || 'B2B').toUpperCase() === hsnTab.toUpperCase());
            if (currentTabRecords.length === 0) {
              return (
                <div style={{
                  backgroundColor: '#CEE9F7',
                  border: '1px solid #B8E0F7',
                  padding: '16px 20px',
                  fontSize: '13px',
                  color: '#075985',
                  borderRadius: '2px',
                  marginBottom: '24px',
                  width: '100%',
                  boxSizing: 'border-box'
                }}>
                  There are no saved records to be displayed.
                </div>
              );
            }

            return (
              <div style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: '2px',
                overflowX: 'auto',
                marginBottom: '24px',
                width: '100%',
                boxSizing: 'border-box',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
              }}>
                <div style={{
                  padding: '10px 14px',
                  backgroundColor: '#F8FAFC',
                  borderBottom: '1px solid #CBD5E1',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  color: '#1E293B'
                }}>
                  <span>Processed {hsnTab.toUpperCase()} Records ({currentTabRecords.length})</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="text"
                      placeholder="Search HSN / Description"
                      value={hsnSearch}
                      onChange={(e) => setHsnSearch(e.target.value)}
                      style={{
                        padding: '4px 8px',
                        fontSize: '12px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Sr No.</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>HSN &#8645;</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Description</th>
                      <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Description as per HSN Code</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>UQC</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Total Quantity</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Total taxable value (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Rate (%)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Integrated tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Central tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>State/UT tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Cess (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentTabRecords
                      .filter(rec => !hsnSearch || (rec.hsnCode && rec.hsnCode.includes(hsnSearch)) || (rec.description && rec.description.toLowerCase().includes(hsnSearch.toLowerCase())))
                      .map((rec, idx) => (
                        <tr key={rec.id || idx} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>{idx + 1}</td>
                          <td style={{ padding: '8px 10px', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #CBD5E1' }}>{rec.hsnCode}</td>
                          <td style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>{rec.description}</td>
                          <td style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1' }}>{rec.descHsn}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>{rec.uqc}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>{rec.totalQuantity}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1', fontWeight: 600 }}>₹{(rec.totalTaxableValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>{rec.ratePercent}%</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>₹{(rec.igst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>₹{(rec.cgst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>₹{(rec.sgst || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>₹{(rec.cess || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={async () => {
                                if (window.confirm(`Delete HSN record ${rec.hsnCode}?`)) {
                                  if (rec.id && !rec.id.startsWith('HSN-')) {
                                    try {
                                      await api.deleteHsnSummary(rec.id);
                                    } catch (err) {}
                                  }
                                  const updated = deleteUserHsnSummary(period, rec.id, gstin);
                                  setHsnRecords(updated);
                                  setRefreshToast('HSN record deleted successfully');
                                  setTimeout(() => setRefreshToast(''), 3000);
                                }
                              }}
                              title="Delete"
                              style={{
                                backgroundColor: 'transparent',
                                border: 'none',
                                color: '#EF4444',
                                cursor: 'pointer',
                                padding: '3px'
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            );
          })()}

          {/* Add/Edit Details Header Row matching Image 1 & Image 2 */}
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
              color: '#204A85',
              margin: 0
            }}>
              Add/Edit Details
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  const csvContent = "data:text/csv;charset=utf-8," + 
                    "HSN Code,Description,Type,Rate (%)\n" +
                    HSN_MASTER_OPTIONS.map(e => `"${e.code}","${e.description}","${e.type}",${e.rate}`).join("\n");
                  const encodedUri = encodeURI(csvContent);
                  const link = document.createElement("a");
                  link.setAttribute("href", encodedUri);
                  link.setAttribute("download", `GST_HSN_CODES_LIST.csv`);
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                style={{
                  backgroundColor: '#204A85',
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
                onClick={() => {
                  setRefreshToast('HSN summary from e-invoices downloaded successfully.');
                  setTimeout(() => setRefreshToast(''), 3500);
                }}
                style={{
                  backgroundColor: '#204A85',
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

          {/* Add/Edit Form Fields Card matching Image 1 & Image 2 */}
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            padding: '20px 24px',
            borderRadius: '2px',
            marginBottom: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
          }}>
            {/* Row 1: HSN, Description, Product Name as in My Master */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '24px',
              marginBottom: '18px'
            }}>
              {/* Field 1: HSN with dropdown and selection clear */}
              <div style={{ position: 'relative' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  HSN <span style={{ color: '#DC2626' }}>&bull;</span>
                </label>
                {hsnSelected && hsnInput ? (
                  <div style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    backgroundColor: '#EDEDED',
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <span style={{ fontWeight: 600, color: '#1E293B' }}>{hsnInput}</span>
                    <button
                      type="button"
                      id="hsnClearBtn"
                      title="Clear HSN"
                      onClick={() => {
                        setHsnInput('');
                        setHsnSelected(false);
                        setHsnDescHsn('');
                        setHsnDropdownOpen(false);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0 2px',
                        fontSize: '13px',
                        fontWeight: 900,
                        color: '#1E293B',
                        lineHeight: 1
                      }}
                    >
                      &#10006;
                    </button>
                  </div>
                ) : (
                  <input
                    type="text"
                    id="hsnInputSearch"
                    placeholder="Enter Product Name as in Master/HSN Code,"
                    value={hsnInput}
                    onFocus={() => setHsnDropdownOpen(true)}
                    onChange={async (e) => {
                      const val = e.target.value;
                      setHsnInput(val);
                      setHsnSelected(false);
                      setHsnDropdownOpen(true);
                      
                      const match = HSN_MASTER_OPTIONS.find(item => item.code.toLowerCase() === val.trim().toLowerCase());
                      if (match) {
                        setHsnDescHsn(match.description);
                        if (hsnRate === 'Select') setHsnRate(String(match.rate || 18));
                      } else if (val.trim().length >= 4) {
                        try {
                          const res = await api.searchHsn(val.trim());
                          if (res && res.length > 0) {
                            const found = res.find(r => r.code === val.trim()) || res[0];
                            if (found && found.code === val.trim()) {
                              setHsnDescHsn(found.description);
                              if (hsnRate === 'Select') setHsnRate(String(found.ratePercent || 18));
                            }
                          }
                        } catch (err) {}
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      fontSize: '12.5px',
                      backgroundColor: '#FFFFFF',
                      boxSizing: 'border-box',
                      outline: 'none'
                    }}
                  />
                )}
                {hsnDropdownOpen && !hsnSelected && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    maxHeight: '220px',
                    overflowY: 'auto',
                    zIndex: 50,
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                  }}>
                    {HSN_MASTER_OPTIONS.filter(item => 
                      !hsnInput || 
                      item.code.toLowerCase().includes(hsnInput.toLowerCase()) || 
                      item.description.toLowerCase().includes(hsnInput.toLowerCase())
                    ).map((item) => (
                      <div
                        key={item.code}
                        id={`hsn-opt-${item.code}`}
                        onClick={() => {
                          setHsnInput(item.code);
                          setHsnSelected(true);
                          setHsnDescHsn(item.description);
                          setHsnRate(String(item.rate || 18));
                          if (hsnTaxable && parseFloat(hsnTaxable) > 0) {
                            const tax = parseFloat(hsnTaxable) || 0;
                            const r = item.rate || 18;
                            setHsnIgst(((tax * r) / 100).toFixed(2));
                            setHsnCgst('');
                            setHsnSgst('');
                          }
                          setHsnDropdownOpen(false);
                        }}
                        style={{
                          padding: '8px 10px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          borderBottom: '1px solid #F1F5F9'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#EFF6FF'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                      >
                        <span style={{ fontWeight: 700, color: '#1E293B' }}>{item.code}</span> - <span style={{ color: '#475569' }}>{item.description}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Field 2: Description (editable) */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Description
                </label>
                <input
                  type="text"
                  id="hsnDescriptionInput"
                  value={hsnDesc}
                  onChange={(e) => setHsnDesc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#EDEDED',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Field 3: Product Name as in My Master */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Product Name as in My Master
                </label>
                <input
                  type="text"
                  id="hsnProductNameInput"
                  value={hsnProductName}
                  onChange={(e) => setHsnProductName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Row 2: Description as per HSN Code (disabled) matching Image 1 & Image 2 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '24px',
              marginBottom: (hsnInput && hsnUqc !== 'Select' && hsnQty && parseFloat(hsnQty) > 0 && hsnTaxable && parseFloat(hsnTaxable) > 0 && hsnRate !== 'Select') ? '10px' : '18px'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Description as per HSN Code
                </label>
                <input
                  type="text"
                  id="hsnDescHsnInput"
                  readOnly
                  disabled
                  value={hsnDescHsn}
                  placeholder=""
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#EDEDED',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    cursor: 'not-allowed',
                    outline: 'none',
                    color: '#1E293B'
                  }}
                />
              </div>
              <div />
              <div />
            </div>

            {/* ADD TO MY MASTER Button matching Image 3 & Image 4 */}
            {Boolean(hsnInput && hsnUqc !== 'Select' && hsnQty && parseFloat(hsnQty) > 0 && hsnTaxable && parseFloat(hsnTaxable) > 0 && hsnRate !== 'Select') && (
              <div style={{ marginBottom: '18px' }}>
                <button
                  type="button"
                  id="addToMyMasterBtn"
                  onClick={() => {
                    const item = {
                      code: hsnInput,
                      description: hsnDesc || hsnDescHsn,
                      productName: hsnProductName || hsnDesc || hsnDescHsn,
                      uqc: hsnUqc,
                      rate: hsnRate
                    };
                    setUserMasterItems(prev => [...prev.filter(m => m.code !== hsnInput), item]);
                    if (!hsnProductName) {
                      setHsnProductName(hsnDesc || hsnDescHsn);
                    }
                    setRefreshToast('Product added to My Master successfully.');
                    setTimeout(() => setRefreshToast(''), 3500);
                  }}
                  style={{
                    backgroundColor: '#204A85',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    letterSpacing: '0.3px'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
                >
                  ADD TO MY MASTER
                </button>
              </div>
            )}

            {/* Row 3: UQC, Total Quantity, Total taxable value (₹) matching Image 1 & Image 2 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '24px',
              marginBottom: '18px'
            }}>
              {/* UQC */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  UQC <span style={{ color: '#DC2626' }}>&bull;</span>
                </label>
                <select
                  id="hsnUqcSelect"
                  value={hsnUqc}
                  onChange={(e) => setHsnUqc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    backgroundColor: '#FFFFFF',
                    boxSizing: 'border-box',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Select">Select</option>
                  <option value="BAL-BALE">BAL-BALE</option>
                  <option value="BAG-BAGS">BAG-BAGS</option>
                  <option value="BDL-BUNDLES">BDL-BUNDLES</option>
                  <option value="BOX-BOX">BOX-BOX</option>
                  <option value="BTL-BOTTLES">BTL-BOTTLES</option>
                  <option value="CAN-CANS">CAN-CANS</option>
                  <option value="CBM-CUBIC METERS">CBM-CUBIC METERS</option>
                  <option value="CCM-CUBIC CENTIMETRES">CCM-CUBIC CENTIMETRES</option>
                  <option value="CMS-CENTIMETRES">CMS-CENTIMETRES</option>
                  <option value="CTN-CARTONS">CTN-CARTONS</option>
                  <option value="DOZ-DOZENS">DOZ-DOZENS</option>
                  <option value="DRM-DRUMS">DRM-DRUMS</option>
                  <option value="GGK-GREAT GROSS">GGK-GREAT GROSS</option>
                  <option value="GMS-GRAMMES">GMS-GRAMMES</option>
                  <option value="GRS-GROSS">GRS-GROSS</option>
                  <option value="GYD-GROSS YARDS">GYD-GROSS YARDS</option>
                  <option value="KGS-KILOGRAMS">KGS-KILOGRAMS</option>
                  <option value="KLR-KILOLITRES">KLR-KILOLITRES</option>
                  <option value="KME-KILOMETRE">KME-KILOMETRE</option>
                  <option value="LTR-LITRES">LTR-LITRES</option>
                  <option value="MLT-MILLILITRE">MLT-MILLILITRE</option>
                  <option value="MTR-METRES">MTR-METRES</option>
                  <option value="MTS-METRIC TON">MTS-METRIC TON</option>
                  <option value="NOS-NUMBERS">NOS-NUMBERS</option>
                  <option value="PAC-PACKETS">PAC-PACKETS</option>
                  <option value="PCS-PIECES">PCS-PIECES</option>
                  <option value="PAI-PAIRS">PAI-PAIRS</option>
                  <option value="QTL-QUINTALS">QTL-QUINTALS</option>
                  <option value="ROL-ROLLS">ROL-ROLLS</option>
                  <option value="SET-SETS">SET-SETS</option>
                  <option value="SQF-SQUARE FEET">SQF-SQUARE FEET</option>
                  <option value="SQM-SQUARE METRES">SQM-SQUARE METRES</option>
                  <option value="SQY-SQUARE YARDS">SQY-SQUARE YARDS</option>
                  <option value="TBS-TABLETS">TBS-TABLETS</option>
                  <option value="TGM-TEN GROSS">TGM-TEN GROSS</option>
                  <option value="THD-THOUSANDS">THD-THOUSANDS</option>
                  <option value="TON-TONNES">TON-TONNES</option>
                  <option value="TUB-TUBES">TUB-TUBES</option>
                  <option value="UGS-US GALLONS">UGS-US GALLONS</option>
                  <option value="UNT-UNITS">UNT-UNITS</option>
                  <option value="YDS-YARDS">YDS-YARDS</option>
                  <option value="OTH-OTHERS">OTH-OTHERS</option>
                  <option value="NA-NOT APPLICABLE">NA-NOT APPLICABLE</option>
                </select>
              </div>

              {/* Total Quantity */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Total Quantity <span style={{ color: '#DC2626' }}>&bull;</span>
                </label>
                <input
                  type="text"
                  id="hsnQtyInput"
                  value={hsnQty}
                  onChange={(e) => setHsnQty(e.target.value.replace(/[^0-9.]/g, ''))}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#EDEDED',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Total taxable value (₹) */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Total taxable value (₹) <span style={{ color: '#DC2626' }}>&bull;</span>
                </label>
                <input
                  type="text"
                  id="hsnTaxableInput"
                  value={hsnTaxable}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');
                    setHsnTaxable(val);
                    if (val && parseFloat(val) > 0 && hsnRate !== 'Select') {
                      const rateVal = parseFloat(hsnRate) || 0;
                      const taxVal = parseFloat(val) || 0;
                      setHsnIgst(((taxVal * rateVal) / 100).toFixed(2));
                      setHsnCgst('');
                      setHsnSgst('');
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#EDEDED',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Row 4: Rate (%), Integrated tax (₹), Central tax (₹) matching Image 1 & Image 2 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '24px',
              marginBottom: '18px'
            }}>
              {/* Rate (%) */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Rate (%) <span style={{ color: '#DC2626' }}>&bull;</span>
                </label>
                <select
                  id="hsnRateSelect"
                  value={hsnRate}
                  onChange={(e) => {
                    const r = e.target.value;
                    setHsnRate(r);
                    if (r !== 'Select' && hsnTaxable && parseFloat(hsnTaxable) > 0) {
                      const rateVal = parseFloat(r) || 0;
                      const taxVal = parseFloat(hsnTaxable) || 0;
                      setHsnIgst(((taxVal * rateVal) / 100).toFixed(2));
                      setHsnCgst('');
                      setHsnSgst('');
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    backgroundColor: '#FFFFFF',
                    boxSizing: 'border-box',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Select">Select</option>
                  <option value="0">0%</option>
                  <option value="0.1">0.1%</option>
                  <option value="0.25">0.25%</option>
                  <option value="1">1%</option>
                  <option value="1.5">1.5%</option>
                  <option value="3">3%</option>
                  <option value="5">5%</option>
                  <option value="6">6%</option>
                  <option value="7.5">7.5%</option>
                  <option value="12">12%</option>
                  <option value="18">18%</option>
                  <option value="28">28%</option>
                  <option value="40">40%</option>
                </select>
              </div>

              {/* Integrated tax (₹) */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Integrated tax (₹) <span style={{ color: '#DC2626' }}>&bull;</span>
                </label>
                <input
                  type="text"
                  id="hsnIgstInput"
                  value={hsnIgst}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');
                    setHsnIgst(val);
                    if (val && parseFloat(val) > 0) {
                      setHsnCgst('');
                      setHsnSgst('');
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#EDEDED',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Central tax (₹) */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Central tax (₹) <span style={{ color: '#DC2626' }}>&bull;</span>
                </label>
                <input
                  type="text"
                  id="hsnCgstInput"
                  value={hsnCgst}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');
                    setHsnCgst(val);
                    setHsnSgst(val);
                    if (val && parseFloat(val) > 0) {
                      setHsnIgst('');
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#EDEDED',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Row 5: State/UT tax (₹), Cess (₹) matching Image 1 & Image 2 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '24px'
            }}>
              {/* State/UT tax (₹) */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  State/UT tax (₹) <span style={{ color: '#DC2626' }}>&bull;</span>
                </label>
                <input
                  type="text"
                  id="hsnSgstInput"
                  value={hsnSgst}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9.]/g, '');
                    setHsnSgst(val);
                    setHsnCgst(val);
                    if (val && parseFloat(val) > 0) {
                      setHsnIgst('');
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#EDEDED',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Cess (₹) */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  Cess (₹)
                </label>
                <input
                  type="text"
                  id="hsnCessInput"
                  value={hsnCess}
                  onChange={(e) => setHsnCess(e.target.value.replace(/[^0-9.]/g, ''))}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#EDEDED',
                    borderRadius: '2px',
                    fontSize: '12.5px',
                    boxSizing: 'border-box',
                    outline: 'none'
                  }}
                />
              </div>

              <div />
            </div>

          </div>

          {/* Form Action Buttons Row matching Image 1 & Image 5 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
            {/* Show BACK button here ONLY when no staged records are present (Image 1) */}
            {((hsnTab === 'b2b' ? stagedHsnB2b : stagedHsnB2c).length === 0) && (
              <button
                type="button"
                id="hsnBackBtn"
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
            )}

            {/* RESET Button */}
            <button
              type="button"
              id="hsnResetBtn"
              onClick={() => {
                setHsnInput('');
                setHsnSelected(false);
                setHsnDesc('');
                setHsnDescHsn('');
                setHsnProductName('');
                setHsnUqc('Select');
                setHsnQty('');
                setHsnTaxable('');
                setHsnRate('Select');
                setHsnIgst('');
                setHsnCgst('');
                setHsnSgst('');
                setHsnCess('');
              }}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#94A3B8',
                border: '1px solid #CBD5E1',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            >
              RESET
            </button>

            {/* ADD Button */}
            {(() => {
              const isMandatoryFilled = Boolean(
                hsnInput && 
                hsnInput.trim() !== '' && 
                hsnUqc && 
                hsnUqc !== 'Select' && 
                hsnQty && 
                parseFloat(hsnQty) > 0 && 
                hsnTaxable && 
                parseFloat(hsnTaxable) > 0 && 
                hsnRate && 
                hsnRate !== 'Select'
              );

              return (
                <button
                  type="button"
                  id="hsnAddBtn"
                  onClick={() => {
                    if (!isMandatoryFilled) {
                      return;
                    }

                    const taxableVal = parseFloat(hsnTaxable) || 0;
                    const rateVal = parseFloat(hsnRate) || 0;
                    let igstVal = parseFloat(hsnIgst) || 0;
                    let cgstVal = parseFloat(hsnCgst) || 0;
                    let sgstVal = parseFloat(hsnSgst) || 0;
                    let cessVal = parseFloat(hsnCess) || 0;

                    // If neither IGST nor CGST was explicitly typed, default to IGST
                    if (igstVal === 0 && cgstVal === 0 && sgstVal === 0) {
                      igstVal = parseFloat(((taxableVal * rateVal) / 100).toFixed(2));
                    }

                    const totalTaxVal = igstVal + cgstVal + sgstVal + cessVal;

                    const newStagedItem = {
                      id: 'STG-' + Date.now(),
                      supplierGstin: currentTaxpayer?.gstin || '27AABCA1234F1Z8',
                      returnPeriod: getMonthCode(period),
                      financialYear: financialYear,
                      hsnType: hsnTab.toUpperCase(),
                      hsnCode: hsnInput.trim(),
                      description: hsnDesc || '',
                      descHsn: hsnDescHsn || '',
                      productName: hsnProductName || '',
                      uqc: hsnUqc,
                      totalQuantity: parseFloat(hsnQty) || 1,
                      totalTaxableValue: taxableVal,
                      ratePercent: rateVal,
                      igst: igstVal,
                      cgst: cgstVal,
                      sgst: sgstVal,
                      cess: cessVal,
                      totalTax: totalTaxVal,
                      createdAt: new Date().toISOString()
                    };

                    if (hsnTab === 'b2b') {
                      setStagedHsnB2b(prev => [...prev, newStagedItem]);
                    } else {
                      setStagedHsnB2c(prev => [...prev, newStagedItem]);
                    }

                    // Reset form fields
                    setHsnInput('');
                    setHsnSelected(false);
                    setHsnDesc('');
                    setHsnDescHsn('');
                    setHsnProductName('');
                    setHsnUqc('Select');
                    setHsnQty('');
                    setHsnTaxable('');
                    setHsnRate('Select');
                    setHsnIgst('');
                    setHsnCgst('');
                    setHsnSgst('');
                    setHsnCess('');
                  }}
                  style={{
                    backgroundColor: isMandatoryFilled ? '#204A85' : '#9FB0C3',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '7px 28px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isMandatoryFilled ? 'pointer' : 'not-allowed',
                    letterSpacing: '0.3px'
                  }}
                >
                  ADD
                </button>
              );
            })()}

            {/* IMPORT HSN DATA FROM E-INVOICES Button */}
            <button
              type="button"
              id="hsnImportBtn"
              onClick={async () => {
                setRefreshToast(`HSN data imported successfully from ${hsnTab.toUpperCase()} invoices.`);
                setTimeout(() => setRefreshToast(''), 4000);
              }}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 20px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              IMPORT HSN DATA FROM E-INVOICES
            </button>
          </div>

          {/* Section: Added/Edited Invoices to be saved (Image 5) */}
          {(() => {
            const currentStaged = hsnTab === 'b2b' ? stagedHsnB2b : stagedHsnB2c;
            if (currentStaged.length === 0) return null;

            const filteredStaged = currentStaged.filter(rec => 
              !stagedSearch || 
              (rec.hsnCode && rec.hsnCode.includes(stagedSearch)) || 
              (rec.description && rec.description.toLowerCase().includes(stagedSearch.toLowerCase())) ||
              (rec.descHsn && rec.descHsn.toLowerCase().includes(stagedSearch.toLowerCase()))
            );

            return (
              <div style={{ marginTop: '28px', width: '100%', boxSizing: 'border-box' }}>
                
                {/* Table Section Header */}
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#1E3A8A',
                  marginBottom: '14px'
                }}>
                  Added/Edited Invoices to be saved
                </h3>

                {/* Search and Records Per Page Row */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px'
                }}>
                  {/* Search */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E293B' }}>Search :</span>
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <input
                        type="text"
                        id="stagedSearchInput"
                        placeholder="🔍 Search"
                        value={stagedSearch}
                        onChange={(e) => setStagedSearch(e.target.value)}
                        style={{
                          padding: '4px 8px',
                          fontSize: '12px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          outline: 'none',
                          width: '180px'
                        }}
                      />
                    </div>
                  </div>

                  {/* Records Per Page */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E293B' }}>Records Per Page :</span>
                    <select
                      id="stagedRecordsPerPage"
                      value={stagedPageSize}
                      onChange={(e) => setStagedPageSize(e.target.value)}
                      style={{
                        padding: '4px 8px',
                        fontSize: '12px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        outline: 'none',
                        backgroundColor: '#FFFFFF',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="10">10</option>
                      <option value="25">25</option>
                      <option value="50">50</option>
                    </select>
                  </div>
                </div>

                {/* Table */}
                <div style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  overflowX: 'auto',
                  marginBottom: '16px'
                }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1', color: '#1E293B' }}>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Sr No.</th>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>HSN &#8645;</th>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Description</th>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Description as per HSN Code</th>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>UQC</th>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Total Quantity</th>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Total taxable value (₹)</th>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Rate (%)</th>
                        <th colSpan={4} style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Amount of tax</th>
                        <th rowSpan={2} style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700 }}>Action</th>
                      </tr>
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1', color: '#1E293B' }}>
                        <th style={{ padding: '6px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Integrated tax (₹)</th>
                        <th style={{ padding: '6px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Central tax (₹)</th>
                        <th style={{ padding: '6px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>State/UT tax (₹)</th>
                        <th style={{ padding: '6px 10px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Cess (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStaged.slice(0, parseInt(stagedPageSize, 10)).map((rec, idx) => (
                        <tr key={rec.id || idx} style={{ borderBottom: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>{idx + 1}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 600, color: '#1E293B', borderRight: '1px solid #CBD5E1' }}>{rec.hsnCode}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'left', borderRight: '1px solid #CBD5E1' }}>{rec.description || ''}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'left', borderRight: '1px solid #CBD5E1' }}>{rec.descHsn || ''}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>{rec.uqc}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>{rec.totalQuantity}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>
                            {(rec.totalTaxableValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', borderRight: '1px solid #CBD5E1' }}>{rec.ratePercent}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>
                            {rec.igst > 0 ? (rec.igst).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>
                            {rec.cgst > 0 ? (rec.cgst).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>
                            {rec.sgst > 0 ? (rec.sgst).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', borderRight: '1px solid #CBD5E1' }}>
                            {rec.cess > 0 ? (rec.cess).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <button
                              type="button"
                              title="Edit record"
                              id={`stagedEditBtn-${idx}`}
                              onClick={() => {
                                setHsnInput(rec.hsnCode);
                                setHsnSelected(true);
                                setHsnDesc(rec.description || '');
                                setHsnDescHsn(rec.descHsn || '');
                                setHsnProductName(rec.productName || '');
                                setHsnUqc(rec.uqc || 'Select');
                                setHsnQty(rec.totalQuantity ? String(rec.totalQuantity) : '');
                                setHsnTaxable(rec.totalTaxableValue ? String(rec.totalTaxableValue) : '');
                                setHsnRate(rec.ratePercent ? String(rec.ratePercent) : 'Select');
                                setHsnIgst(rec.igst ? String(rec.igst) : '');
                                setHsnCgst(rec.cgst ? String(rec.cgst) : '');
                                setHsnSgst(rec.sgst ? String(rec.sgst) : '');
                                setHsnCess(rec.cess ? String(rec.cess) : '');

                                if (hsnTab === 'b2b') {
                                  setStagedHsnB2b(prev => prev.filter((_, i) => i !== idx));
                                } else {
                                  setStagedHsnB2c(prev => prev.filter((_, i) => i !== idx));
                                }

                                window.scrollTo({ top: 380, behavior: 'smooth' });
                              }}
                              style={{
                                backgroundColor: '#204A85',
                                color: '#FFFFFF',
                                border: 'none',
                                width: '26px',
                                height: '26px',
                                borderRadius: '2px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto'
                              }}
                            >
                              <Edit2 size={13} color="#FFFFFF" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* SAVE and RESET buttons below table */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: '12px',
                  marginTop: '16px'
                }}>
                  <button
                    type="button"
                    id="hsnStagedSaveBtn"
                    onClick={async () => {
                      let savedCount = 0;
                      for (const item of currentStaged) {
                        try {
                          const res = await api.saveHsnSummary(item);
                          if (res && res.id) {
                            item.id = res.id;
                          }
                        } catch (err) {
                          console.warn('Error saving to DB:', err);
                        }
                        saveUserHsnSummary(period, item, gstin);
                        savedCount++;
                      }

                      await loadHsnRecordsFromDb();

                      if (hsnTab === 'b2b') {
                        setStagedHsnB2b([]);
                      } else {
                        setStagedHsnB2c([]);
                      }

                      setRefreshToast(`Saved ${savedCount} ${hsnTab.toUpperCase()} records successfully.`);
                      setTimeout(() => setRefreshToast(''), 4000);
                    }}
                    style={{
                      backgroundColor: '#204A85',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 28px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.3px'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
                  >
                    SAVE
                  </button>

                  <button
                    type="button"
                    id="hsnStagedResetBtn"
                    onClick={() => {
                      if (hsnTab === 'b2b') {
                        setStagedHsnB2b([]);
                      } else {
                        setStagedHsnB2c([]);
                      }
                      setRefreshToast('Staged records cleared.');
                      setTimeout(() => setRefreshToast(''), 3000);
                    }}
                    style={{
                      backgroundColor: '#204A85',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 24px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.3px'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#1A365D'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
                  >
                    RESET
                  </button>
                </div>

                {/* BACK button below SAVE and RESET */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  marginTop: '16px'
                }}>
                  <button
                    type="button"
                    id="hsnTableBackBtn"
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
            );
          })()}
        </div>
      </div>
    );
  }

  if (currentView === 'doc') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 & 3 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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
              <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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

          {/* 12 Document Category Sections matching Image 1 to 4 */}
          {docCategories.map((cat) => {
            const rows = docRowsByCategory[cat.id] || [];
            const hasRows = rows.length > 0;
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
                        <th rowSpan="2" style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '50px' }}>
                          No.
                        </th>
                        <th colSpan="2" style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, borderBottom: '1px solid #CBD5E1' }}>
                          Sr. No. <span style={{ color: '#DC2626' }}>•</span>
                        </th>
                        <th rowSpan="2" style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '18%' }}>
                          Total number <span style={{ color: '#DC2626' }}>•</span>
                        </th>
                        <th rowSpan="2" style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '18%' }}>
                          Cancelled <span style={{ color: '#DC2626' }}>•</span>
                        </th>
                        <th rowSpan="2" style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '18%' }}>
                          Net issued <span style={{ color: '#DC2626' }}>•</span>
                        </th>
                        <th rowSpan="2" style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, width: '80px' }}>
                          Action
                        </th>
                      </tr>
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                        <th style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '15%' }}>
                          From
                        </th>
                        <th style={{ padding: '6px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', fontWeight: 700, width: '15%' }}>
                          To
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {hasRows ? (
                        rows.map((row, rIdx) => (
                          <tr key={row.id || rIdx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                            <td style={{ padding: '8px 10px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B', fontWeight: 500 }}>
                              {rIdx + 1}
                            </td>
                            <td style={{ padding: '6px 8px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.from || ''}
                                onChange={(e) => handleUpdateDocRow(cat.id, rIdx, 'from', e.target.value)}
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
                            <td style={{ padding: '6px 8px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.to || ''}
                                onChange={(e) => handleUpdateDocRow(cat.id, rIdx, 'to', e.target.value)}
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
                            <td style={{ padding: '6px 8px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.total || ''}
                                onChange={(e) => handleUpdateDocRow(cat.id, rIdx, 'total', e.target.value)}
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
                            <td style={{ padding: '6px 8px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.cancelled || ''}
                                onChange={(e) => handleUpdateDocRow(cat.id, rIdx, 'cancelled', e.target.value)}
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
                            <td style={{ padding: '6px 8px', borderRight: '1px solid #CBD5E1' }}>
                              <input
                                type="text"
                                value={row.net || ''}
                                disabled
                                style={{
                                  width: '100%',
                                  padding: '5px 8px',
                                  border: '1px solid #CBD5E1',
                                  backgroundColor: '#EDEDED',
                                  color: '#1E293B',
                                  borderRadius: '2px',
                                  fontSize: '12px',
                                  boxSizing: 'border-box'
                                }}
                              />
                            </td>
                            <td style={{ padding: '6px 8px', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => handleDeleteDocRow(cat.id, rIdx)}
                                title="Delete document"
                                style={{
                                  backgroundColor: '#D32F2F',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  width: '26px',
                                  height: '26px',
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: 0
                                }}
                              >
                                <Trash2 size={14} color="#FFFFFF" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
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
                    onClick={() => handleAddDocRow(cat.id)}
                    style={{
                      backgroundColor: '#204A85',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '6px 20px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.3px',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#183B6C'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
                  >
                    ADD DOCUMENT
                  </button>
                </div>
              </div>
            );
          })}

          {/* Bottom Action Buttons Row matching Image 4 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box',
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
              onClick={handleSaveAllDocuments}
              style={{
                backgroundColor: '#204A85',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#183B6C'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204A85'}
            >
              SAVE
            </button>
          </div>

        </div>
      </div>
    );
  }

  // View: 14 - Supplies made through E-Commerce Operators - u/s 52 (TCS) - Add Details matching Image 1
  if (currentView === 'eco_tcs_add') {
    return (
      <Gstr1AddEcoTcsDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('eco')}
        onSaveSuccess={(newRecord) => {
          const updated = getUserEcoTcsRecords(period, gstin);
          setEcoTcsRecords(updated);
          setRefreshToast(`Details for ${newRecord.ecoGstin} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('eco');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  if (currentView === 'eco') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 1 & 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
              <span 
                onClick={() => setEcoTab('tcs')}
                style={{ cursor: 'pointer', color: '#2563EB', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                Supplies through ECO
              </span>
              <span style={{ color: '#94A3B8', margin: '0 6px' }}>&rsaquo;</span>
              <span style={{ color: '#1E293B', fontWeight: 600 }}>
                {ecoTab === 'tcs' ? 'U/s 52 (TCS)' : 'U/s 9(5)'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar with Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden',
            width: '100%',
            boxSizing: 'border-box'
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                  <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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

          {/* Records Table or Light Blue Empty Notice Box */}
          {ecoTab === 'tcs' && !isCurrentTaxpayerPeriodReset && ecoTcsRecords.length > 0 ? (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              marginBottom: '24px',
              overflowX: 'auto',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1', color: '#1E293B', fontWeight: 700 }}>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>GSTIN of ECO</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Trade/Legal Name</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Net Value (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Central Tax (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Cess (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ecoTcsRecords.map((rec) => (
                    <tr key={rec.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1B4687' }}>{rec.ecoGstin}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.tradeName}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600 }}>{(parseFloat(rec.netValue) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>{(parseFloat(rec.integratedTax) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>{(parseFloat(rec.centralTax) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>{(parseFloat(rec.stateTax) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>{(parseFloat(rec.cess) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = deleteUserEcoTcsRecord(period, rec.id, gstin);
                            setEcoTcsRecords(updated);
                            setRefreshToast(`Record for ${rec.ecoGstin} deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                          title="Delete record"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{
              backgroundColor: '#CEE9F7',
              border: '1px solid #B8E0F7',
              padding: '16px 20px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              There are no records to be displayed.
            </div>
          )}

          {/* Action Buttons Row matching Image 1 & 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box'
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
              onClick={() => setCurrentView('eco_tcs_add')}
              style={{
                backgroundColor: '#1E3A8A',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1D4ED8'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#1E3A8A'}
            >
              ADD RECORD
            </button>
          </div>

        </div>
      </div>
    );
  }

  // View: 15 - Supplies U/s 9(5) - B2B - Add Details matching Image 1
  if (currentView === 'sec9_5_r2r_add') {
    return (
      <Gstr1AddSec95R2rDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('sec9_5')}
        onSaveSuccess={(newRecord) => {
          const updated = getUserSec95R2rRecords(period, gstin);
          setSec95R2rRecords(updated);
          setRefreshToast(`Record for ${newRecord.recipientGstin} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('sec9_5');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  // View: 15 - Supplies U/s 9(5) - B2C - Add Details matching Screenshot
  if (currentView === 'sec9_5_r2u_add') {
    return (
      <Gstr1AddSec95R2uDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('sec9_5')}
        onSaveSuccess={(newRecord) => {
          const updated = getUserSec95R2uRecords(period, gstin);
          setSec95R2uRecords(updated);
          setRefreshToast(`B2C Record for ${newRecord.pos} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('sec9_5');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  // View: 15 - Supplies U/s 9(5) - URP2B - Add Details matching Screenshot
  if (currentView === 'sec9_5_u2r_add') {
    return (
      <Gstr1AddSec95U2rDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('sec9_5')}
        onSaveSuccess={(newRecord) => {
          const updated = getUserSec95U2rRecords(period, gstin);
          setSec95U2rRecords(updated);
          setRefreshToast(`URP2B Record for ${newRecord.recipientGstin} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('sec9_5');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  // View: 15 - Supplies U/s 9(5) - URP2C - Add Details matching Reference Image
  if (currentView === 'sec9_5_u2u_add') {
    return (
      <Gstr1AddSec95U2uDetails
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        onBack={() => setCurrentView('sec9_5')}
        onSaveSuccess={(newRecord) => {
          const updated = getUserSec95U2uRecords(period, gstin);
          setSec95U2uRecords(updated);
          setRefreshToast(`URP2C Record for ${newRecord.recipientGstin || newRecord.pos} saved successfully.`);
          setTimeout(() => setRefreshToast(''), 4000);
          setCurrentView('sec9_5');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  if (currentView === 'sec9_5') {
    return (
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar with 4 Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden',
            width: '100%',
            boxSizing: 'border-box'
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                  <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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

          {/* Records Table or Light Blue Empty Notice Box */}
          {sec9_5Tab === 'r2r' && !isCurrentTaxpayerPeriodReset && sec95R2rRecords.length > 0 ? (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              marginBottom: '24px',
              overflowX: 'auto',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1', color: '#1E293B', fontWeight: 700 }}>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Supplier GSTIN</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Recipient GSTIN</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Document No.</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Document Date</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>POS</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Supply Type</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Total Value (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sec95R2rRecords.map((rec) => (
                    <tr key={rec.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1B4687' }}>{rec.supplierGstin}</td>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1E293B' }}>{rec.recipientGstin}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.docNumber}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.docDate}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.pos}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.supplyType}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600 }}>{(parseFloat(rec.totalValue) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = deleteUserSec95R2rRecord(period, rec.id, gstin);
                            setSec95R2rRecords(updated);
                            setRefreshToast(`Record ${rec.docNumber} deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                          title="Delete record"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : sec9_5Tab === 'r2u' && !isCurrentTaxpayerPeriodReset && sec95R2uRecords.length > 0 ? (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              marginBottom: '24px',
              overflowX: 'auto',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1', color: '#1E293B', fontWeight: 700 }}>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Supplier GSTIN</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>POS</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Supply Type</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Rate</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Taxable Value (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Central Tax (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sec95R2uRecords.map((rec) => (
                    <tr key={rec.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1B4687' }}>{rec.supplierGstin}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.pos}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.supplyType}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', fontWeight: 600 }}>{rec.rate}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600 }}>{(parseFloat(rec.taxableValue) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>{(parseFloat(rec.igst) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>{(parseFloat(rec.cgst) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right' }}>{(parseFloat(rec.sgst) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = deleteUserSec95R2uRecord(period, rec.id, gstin);
                            setSec95R2uRecords(updated);
                            setRefreshToast(`Record deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                          title="Delete record"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : sec9_5Tab === 'u2r' && !isCurrentTaxpayerPeriodReset && sec95U2rRecords.length > 0 ? (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              marginBottom: '24px',
              overflowX: 'auto',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1', color: '#1E293B', fontWeight: 700 }}>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Recipient GSTIN</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Recipient Name</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Document No.</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Document Date</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>POS</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Supply Type</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Total Value (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sec95U2rRecords.map((rec) => (
                    <tr key={rec.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1B4687' }}>{rec.recipientGstin}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.recipientName}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.docNumber}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.docDate}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.pos}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.supplyType}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600 }}>{(parseFloat(rec.totalValue) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = deleteUserSec95U2rRecord(period, rec.id, gstin);
                            setSec95U2rRecords(updated);
                            setRefreshToast(`Record ${rec.docNumber} deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                          title="Delete record"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : sec9_5Tab === 'u2u' && !isCurrentTaxpayerPeriodReset && sec95U2uRecords.length > 0 ? (
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              marginBottom: '24px',
              overflowX: 'auto',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1', color: '#1E293B', fontWeight: 700 }}>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Recipient GSTIN</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Recipient Name</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Document No.</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Document Date</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>POS</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left' }}>Supply Type</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right' }}>Total Value (₹)</th>
                    <th style={{ padding: '10px 14px', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sec95U2uRecords.map((rec) => (
                    <tr key={rec.id} style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1B4687' }}>{rec.recipientGstin}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.recipientName}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.docNumber}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.docDate}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.pos}</td>
                      <td style={{ padding: '10px 14px', color: '#334155' }}>{rec.supplyType}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 600 }}>{(parseFloat(rec.totalValue) || 0).toFixed(2)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = deleteUserSec95U2uRecord(period, rec.id, gstin);
                            setSec95U2uRecords(updated);
                            setRefreshToast(`Record ${rec.docNumber} deleted.`);
                            setTimeout(() => setRefreshToast(''), 3000);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            cursor: 'pointer',
                            padding: '4px'
                          }}
                          title="Delete record"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{
              backgroundColor: '#CEE9F7',
              border: '1px solid #B8E0F7',
              padding: '16px 20px',
              fontSize: '13px',
              color: '#075985',
              borderRadius: '2px',
              marginBottom: '24px',
              width: '100%',
              boxSizing: 'border-box'
            }}>
              There are no records to be displayed.
            </div>
          )}

          {/* Action Buttons Row matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            boxSizing: 'border-box'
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
                if (sec9_5Tab === 'r2r') {
                  setCurrentView('sec9_5_r2r_add');
                } else if (sec9_5Tab === 'r2u') {
                  setCurrentView('sec9_5_r2u_add');
                } else if (sec9_5Tab === 'u2r') {
                  setCurrentView('sec9_5_u2r_add');
                } else if (sec9_5Tab === 'u2u') {
                  setCurrentView('sec9_5_u2u_add');
                } else {
                  setShowAddModal(true);
                }
              }}
              style={{
                backgroundColor: (sec9_5Tab === 'r2r' || sec9_5Tab === 'r2u' || sec9_5Tab === 'u2r' || sec9_5Tab === 'u2u') ? '#1E3A8A' : '#9FB0C3',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 24px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.3px'
              }}
              onMouseEnter={(e) => {
                if (sec9_5Tab === 'r2r' || sec9_5Tab === 'r2u' || sec9_5Tab === 'u2r' || sec9_5Tab === 'u2u') e.target.style.backgroundColor = '#1D4ED8';
              }}
              onMouseLeave={(e) => {
                if (sec9_5Tab === 'r2r' || sec9_5Tab === 'r2u' || sec9_5Tab === 'u2r' || sec9_5Tab === 'u2u') e.target.style.backgroundColor = '#1E3A8A';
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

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
                <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar with Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden',
            width: '100%',
            boxSizing: 'border-box'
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                  <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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
      <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
        <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
          
          {/* Breadcrumb matching Image 2 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '13px',
            color: '#3B82F6',
            marginBottom: '10px',
            width: '100%',
            boxSizing: 'border-box'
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
              <Globe size={14} />
              <span>English</span>
            </div>
          </div>

          {/* Teal Header Bar with Sub-tabs matching Image 2 */}
          <div style={{
            backgroundColor: '#00BFA5',
            color: '#FFFFFF',
            borderRadius: '2px',
            marginBottom: '20px',
            overflow: 'hidden',
            width: '100%',
            boxSizing: 'border-box'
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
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
                  <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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

  if (viewMode === 'consolidated_summary') {
    return (
      <Gstr1ConsolidatedSummary
        currentTaxpayer={currentTaxpayer}
        gstin={gstin}
        period={period}
        financialYear={financialYear}
        onBack={() => setViewMode('dashboard')}
        onFileSuccess={(arn) => {
          setIsFiledPeriod(true);
          setFilingArn(arn);
          setSummaryGenerated(true);
          setViewMode('dashboard');
        }}
        userInvoices={userInvoices}
        b2clInvoices={b2clInvoices}
        exportInvoices={exportInvoices}
        b2csRecords={b2csRecords}
        cdnrNotes={cdnrNotes}
        cdnurNotes={cdnurNotes}
        advanceTaxRecords={advanceTaxRecords}
        advanceAdjustments={advanceAdjustments}
        hsnRecords={hsnRecords}
        totalDocRows={totalDocRows}
        nilValues={nilValues}
      />
    );
  }

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', width: '100%', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', width: '100%', margin: '0 auto', padding: '16px 24px', boxSizing: 'border-box' }}>
        
        {/* Breadcrumb matching Image 3 */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          fontSize: '13px',
          color: '#3B82F6',
          marginBottom: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', marginLeft: 'auto' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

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
              <RotateCw size={14} className={isRefreshing ? 'gst-refresh-spin' : ''} />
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

        {/* Green Summary Request Received Banner matching Image 3 */}
        {showSummaryBanner && (
          <div style={{
            backgroundColor: '#D4EDDA',
            border: '1px solid #C3E6CB',
            color: '#155724',
            padding: '9px 14px',
            borderRadius: '2px',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12.5px',
            lineHeight: 1.4
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={16} color="#28A745" style={{ flexShrink: 0 }} />
              <span>
                Your Generate Summary request has been received. Please check the status in sometime by clicking on 'Refresh' to view consolidated summary and file GSTR-1
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowSummaryBanner(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#155724',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                padding: '0 4px',
                lineHeight: 1,
                marginLeft: '12px'
              }}
              title="Dismiss"
            >
              ✕
            </button>
          </div>
        )}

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
                      setShowExportGuidanceModal(false);
                      setCurrentView('exp');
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
                  {/* Blue or Red Top Title */}
                  <div style={{
                    backgroundColor: (tile.id === 'b2b' && hasSummaryErrors) ? '#A51D24' : '#204982',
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
                    {tile.id === 'b2b' && hasSummaryErrors ? (
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        color: '#DC2626',
                        fontWeight: 700,
                        fontSize: '14px'
                      }}>
                        <AlertCircle size={16} color="#DC2626" />
                        <span>1</span>
                      </div>
                    ) : (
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
                    )}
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
                      setShowExportGuidanceModal(false);
                      setCurrentView('exp');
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

            {!isFiledPeriod && (
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm(`Do you want to reset all draft and saved data for ${displayPeriodName(period)}? All tile records will become 0.`)) {
                    // 1. Immediately reset all component states to zero/empty
                    setUserInvoices([]);
                    setB2clInvoices([]);
                    setExportInvoices([]);
                    setB2csRecords([]);
                    setCdnrNotes([]);
                    setCdnurNotes([]);
                    setAdvanceTaxRecords([]);
                    setAdvanceAdjustments([]);
                    setHsnRecords([]);
                    setDocRowsByCategory({ 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [], 8: [], 9: [], 10: [], 11: [], 12: [] });
                    setNilValues({
                      intraRegNil: '0.00', intraRegEx: '0.00', intraRegNon: '0.00',
                      intraUnregNil: '0.00', intraUnregEx: '0.00', intraUnregNon: '0.00',
                      interRegNil: '0.00', interRegEx: '0.00', interRegNon: '0.00',
                      interUnregNil: '0.00', interUnregEx: '0.00', interUnregNon: '0.00'
                    });
                    setIsFiledPeriod(false);
                    setSummaryGenerated(false);
                    setShowErrorRecordsModal(false);
                    setShowSummaryBanner(false);
                    setHasSummaryErrors(false);

                    // 2. Clear all persistent localStorage for this period and set permanent reset marker
                    resetAllGstr1PeriodData(period, gstin);

                    // 3. Clear database records from MongoDB backend
                    try {
                      const periodCode = getMonthCode(period);
                      await api.resetGstr1(gstin, periodCode).catch(() => {});
                      await api.resetGstr1(gstin, period).catch(() => {});
                    } catch (err) {
                      console.warn('Backend reset sync error:', err.message);
                    }

                    setRefreshToast(`GSTR-1 for ${displayPeriodName(period)} has been reset successfully. All records are 0.`);
                    setTimeout(() => setRefreshToast(''), 3500);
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
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
              >
                RESET
              </button>
            )}

            {!isFiledPeriod && !summaryGenerated && (
              <button
                type="button"
                onClick={() => {
                  setSummaryGenerated(true);
                  setShowSummaryBanner(true);
                  setRefreshToast('Your request for summary generation has been accepted. Please check back after some time.');
                  setTimeout(() => setRefreshToast(''), 4500);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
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
                GENERATE SUMMARY
              </button>
            )}

            {!isFiledPeriod && summaryGenerated && (
              <button
                type="button"
                onClick={() => setViewMode('consolidated_summary')}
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
                PROCEED TO FILE/SUMMARY
              </button>
            )}

            {isFiledPeriod && (
              <button
                type="button"
                onClick={() => setViewMode('consolidated_summary')}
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
                VIEW SUMMARY
              </button>
            )}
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
                Tax Period: <strong>{period} {financialYear}</strong> &bull; Status: <strong style={{ color: isFiledPeriod ? '#00838F' : '#1E293B' }}>{isFiledPeriod ? 'Filed' : 'Not Filed'}</strong>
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
                      {(selectedTile.invoices && selectedTile.invoices.length > 0 ? selectedTile.invoices : sampleInvoices).map((inv, idx) => {
                        const invNo = inv.invoiceNo || inv.invNo || `INV-00${idx + 1}`;
                        const invDate = inv.invoiceDate || inv.date || '30/09/2026';
                        const invGstin = inv.gstin || selectedTile.recipientGstin || '';
                        const invName = inv.name || inv.receiverTradeName || selectedTile.recipientName || '';
                        const taxable = Number(inv.taxableValue != null ? inv.taxableValue : (inv.taxable != null ? inv.taxable : (inv.totalValue || 0)));
                        const igst = Number(inv.igst || 0);
                        const cgst = Number(inv.cgst || 0);
                        const sgst = Number(inv.sgst || 0);
                        return (
                          <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                            <td style={{ padding: '8px 10px', fontWeight: 600 }}>
                              <span
                                onClick={() => {
                                  setSelectedTile(null);
                                  handleOpenEditInvoice(inv, selectedTile);
                                }}
                                style={{ color: '#0284C7', cursor: 'pointer', textDecoration: 'underline' }}
                                title="Click to view and edit pre-filled invoice form"
                              >
                                {invNo}
                              </span>
                            </td>
                            <td style={{ padding: '8px 10px' }}>{invDate}</td>
                            <td style={{ padding: '8px 10px' }}>
                              <div style={{ fontWeight: 600 }}>{invGstin}</div>
                              <div style={{ fontSize: '11px', color: '#64748B' }}>{invName}</div>
                            </td>
                            <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{taxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                            <td style={{ padding: '8px 10px', textAlign: 'right' }}>{igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                            <td style={{ padding: '8px 10px', textAlign: 'right' }}>{cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                            <td style={{ padding: '8px 10px', textAlign: 'right' }}>{sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                          </tr>
                        );
                      })}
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
                    {periodCounts.hsn > 0 && (
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '8px 12px', fontWeight: 600 }}>12 - HSN-wise Summary</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right' }}>{periodCounts.hsn}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right' }}>{totalTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right' }}>{totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    )}
                    {periodCounts.doc > 0 && (
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '8px 12px', fontWeight: 600 }}>13 - Documents Issued</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right' }}>{periodCounts.doc}</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right' }}>-</td>
                        <td style={{ padding: '8px 12px', textAlign: 'right' }}>-</td>
                      </tr>
                    )}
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

      {/* ADD RECORD MODAL */}
      {showAddModal && (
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
            maxWidth: '680px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              backgroundColor: '#0E3867',
              color: '#FFFFFF',
              padding: '12px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>
                Add Invoice - 4A, 4B, 6B, 6C B2B Invoices ({displayPeriodName(period)} {financialYear})
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Receiver GSTIN / UIN *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 33AKLPP9231B2Z9"
                    maxLength={15}
                    value={newInvGstin}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 15);
                      setNewInvGstin(val);
                      if (val === '33AKLPP9231B2Z9') setNewInvName('Padma Jewellery');
                    }}
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      fontSize: '12px',
                      border: newInvGstin.length > 0 && (newInvGstin.length < 15 || !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9A-Z]{3}$/.test(newInvGstin)) ? '1px solid #B91C1C' : '1px solid #CBD5E1',
                      borderRadius: '2px'
                    }}
                  />
                  {newInvGstin.length > 0 && (newInvGstin.length < 15 || !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9A-Z]{3}$/.test(newInvGstin)) && (
                    <div style={{ color: '#FF0000', fontSize: '11px', marginTop: '4px', lineHeight: '1.3' }}>
                      The GSTIN/UIN is invalid. Please enter a valid GSTIN/UIN
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Receiver Trade / Legal Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Recipient Name"
                    value={newInvName}
                    onChange={(e) => setNewInvName(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Invoice Number *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. INV/2026/01"
                    value={newInvNo}
                    onChange={(e) => setNewInvNo(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Invoice Date *
                  </label>
                  <input
                    type="text"
                    placeholder="DD-MM-YYYY"
                    value={newInvDate}
                    onChange={(e) => setNewInvDate(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Taxable Value (₹) *
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 100000"
                    value={newInvTaxable}
                    onChange={(e) => setNewInvTaxable(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Applicable Tax Rate (%)
                  </label>
                  <select
                    value={newInvRate}
                    onChange={(e) => setNewInvRate(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                  >
                    <option value="18">18% (Standard Services/Goods)</option>
                    <option value="12">12%</option>
                    <option value="5">5%</option>
                    <option value="28">28%</option>
                    <option value="0">0% (Nil / Exempt)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Place of Supply (POS)
                  </label>
                  <select
                    value={newInvPos}
                    onChange={(e) => setNewInvPos(e.target.value)}
                    style={{ width: '100%', padding: '7px 10px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                  >
                    <option value="37-Andhra Pradesh">37-Andhra Pradesh</option>
                    <option value="36-Telangana">36-Telangana</option>
                    <option value="27-Maharashtra">27-Maharashtra</option>
                    <option value="29-Karnataka">29-Karnataka</option>
                    <option value="33-Tamil Nadu">33-Tamil Nadu</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                    Supply Type
                  </label>
                  <input
                    type="text"
                    disabled
                    value={newInvPos.startsWith('37') ? 'Intra-State (CGST + SGST)' : 'Inter-State (IGST)'}
                    style={{ width: '100%', padding: '7px 10px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '2px', backgroundColor: '#F8FAFC' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #E2E8F0', paddingTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ backgroundColor: '#FFFFFF', border: '1px solid #94A3B8', color: '#1E293B', padding: '6px 18px', fontSize: '12px', fontWeight: 700, borderRadius: '2px', cursor: 'pointer' }}
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!newInvGstin || !newInvName) {
                      alert('Please provide Recipient GSTIN and Name.');
                      return;
                    }
                    const newRecord = {
                      gstin: newInvGstin.trim(),
                      name: newInvName.trim(),
                      type: 'Regular taxpayer',
                      processed: 1,
                      invNo: newInvNo || `INV/${Date.now().toString().slice(-4)}`,
                      date: newInvDate || '12-Oct-2026',
                      taxable: parseFloat(newInvTaxable) || 50000,
                      rate: newInvRate,
                      pos: newInvPos
                    };
                    saveUserB2bInvoice(period, newRecord, gstin);
                    setUserInvoices(prev => [newRecord, ...prev]);
                    setShowAddModal(false);
                    setNewInvGstin('');
                    setNewInvName('');
                    setNewInvNo('');
                    setNewInvTaxable('');
                    setRefreshToast('Invoice added successfully to B2B Table.');
                    setTimeout(() => setRefreshToast(''), 3000);
                  }}
                  style={{ backgroundColor: '#204982', border: 'none', color: '#FFFFFF', padding: '6px 22px', fontSize: '12px', fontWeight: 700, borderRadius: '2px', cursor: 'pointer' }}
                >
                  SAVE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FILE GSTR-1 CONFIRMATION MODAL */}
      {showFileConfirmModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '92%',
            maxWidth: '620px',
            boxShadow: '0 12px 30px rgba(0,0,0,0.25)',
            overflow: 'hidden'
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
                File Form GSTR-1 - {displayPeriodName(period)} {financialYear}
              </h3>
              <button
                type="button"
                onClick={() => setShowFileConfirmModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '22px' }}>
              <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', padding: '12px 16px', borderRadius: '3px', marginBottom: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#166534', marginBottom: '4px' }}>
                  Return Ready for Filing
                </div>
                <div style={{ fontSize: '12px', color: '#15803D' }}>
                  GSTIN: <strong>{gstin}</strong> &bull; Tax Period: <strong>{displayPeriodName(period)} {financialYear}</strong>
                </div>
              </div>

              {/* Summary table */}
              <div style={{ border: '1px solid #CBD5E1', borderRadius: '2px', marginBottom: '18px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead style={{ backgroundColor: '#F1F5F9', color: '#334155' }}>
                    <tr>
                      <th style={{ padding: '8px 12px', textAlign: 'left' }}>Table Description</th>
                      <th style={{ padding: '8px 12px', textAlign: 'center' }}>Records</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Total Taxable (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 12px' }}>4A, 4B, 6B, 6C - B2B Invoices</td>
                      <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 600 }}>{periodCounts.b2b}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>
                        {periodCounts.b2b > 0 ? (periodCounts.b2b * 75000).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Declaration */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '16px' }}>
                <input
                  type="checkbox"
                  id="fileDeclarationCheck"
                  checked={declarationAgreed}
                  onChange={(e) => setDeclarationAgreed(e.target.checked)}
                  style={{ marginTop: '3px', cursor: 'pointer' }}
                />
                <label htmlFor="fileDeclarationCheck" style={{ fontSize: '12px', color: '#334155', lineHeight: 1.5, cursor: 'pointer' }}>
                  I hereby solemnly affirm and declare that the information given herein above is true and correct to the best of my knowledge and belief and nothing has been concealed therefrom.
                </label>
              </div>

              {/* Authorized Signatory */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Authorized Signatory *
                </label>
                <select
                  value={authSignatory}
                  onChange={(e) => setAuthSignatory(e.target.value)}
                  style={{ width: '100%', padding: '7px 10px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '2px' }}
                >
                  <option value="RAMA RAO (DIRECTOR)">RAMA RAO (DIRECTOR)</option>
                  <option value="SURESH KUMAR (MANAGING DIRECTOR)">SURESH KUMAR (MANAGING DIRECTOR)</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowFileConfirmModal(false)}
                  style={{ backgroundColor: '#FFFFFF', border: '1px solid #94A3B8', color: '#1E293B', padding: '7px 18px', fontSize: '12px', fontWeight: 700, borderRadius: '2px', cursor: 'pointer' }}
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  disabled={!declarationAgreed}
                  onClick={async () => {
                    const stCode = (gstin && gstin.length >= 2) ? gstin.substring(0, 2) : '27';
                    const newArn = `AA${stCode}102600${Math.floor(10000 + Math.random() * 90000)}`;
                    markMonthAsFiled(period, newArn, gstin);
                    setIsFiledPeriod(true);
                    setFilingArn(newArn);
                    setShowFileConfirmModal(false);
                    setRefreshToast(`GSTR-1 for ${displayPeriodName(period)} filed successfully! ARN: ${newArn}`);
                    setTimeout(() => setRefreshToast(''), 4500);

                    const filedDateFormatted = new Date().toLocaleDateString('en-GB');
                    const todayIso = new Date().toISOString().split('T')[0];
                    localStorage.setItem(`gst_gstr1_filing_date_${(gstin || '').toUpperCase().trim()}`, filedDateFormatted);
                    localStorage.setItem(`gst_gstr1_filing_date_${(gstin || '').toUpperCase().trim()}_${period}`, filedDateFormatted);

                    try {
                      await api.fileGstr1({
                        gstin: gstin,
                        period: displayPeriodName(period) + ' 2026',
                        fy: financialYear || '2026-27',
                        totalOutwardTaxable: totalTaxable,
                        totalTaxLiability: totalTax,
                        verificationMode: 'DSC',
                        arn: newArn,
                        filingDate: todayIso
                      });
                      window.dispatchEvent(new CustomEvent('gst_gstr1_filed', { detail: { supplierGstin: gstin, period, arn: newArn } }));
                      window.dispatchEvent(new CustomEvent('gst_ims_updated', { detail: { supplierGstin: gstin, period } }));
                    } catch (e) {
                      console.warn('Backend GSTR-1 filing recording failed:', e);
                    }
                  }}
                  style={{
                    backgroundColor: declarationAgreed ? '#204982' : '#94A3B8',
                    border: 'none',
                    color: '#FFFFFF',
                    padding: '7px 22px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: declarationAgreed ? 'pointer' : 'not-allowed'
                  }}
                >
                  FILE WITH DSC
                </button>
                <button
                  type="button"
                  disabled={!declarationAgreed}
                  onClick={async () => {
                    const stCode = (gstin && gstin.length >= 2) ? gstin.substring(0, 2) : '27';
                    const newArn = `AA${stCode}102600${Math.floor(10000 + Math.random() * 90000)}`;
                    markMonthAsFiled(period, newArn, gstin);
                    setIsFiledPeriod(true);
                    setFilingArn(newArn);
                    setShowFileConfirmModal(false);
                    setRefreshToast(`GSTR-1 for ${displayPeriodName(period)} filed successfully with EVC! ARN: ${newArn}`);
                    setTimeout(() => setRefreshToast(''), 4500);

                    const filedDateFormatted = new Date().toLocaleDateString('en-GB');
                    const todayIso = new Date().toISOString().split('T')[0];
                    localStorage.setItem(`gst_gstr1_filing_date_${(gstin || '').toUpperCase().trim()}`, filedDateFormatted);
                    localStorage.setItem(`gst_gstr1_filing_date_${(gstin || '').toUpperCase().trim()}_${period}`, filedDateFormatted);

                    try {
                      await api.fileGstr1({
                        gstin: gstin,
                        period: displayPeriodName(period) + ' 2026',
                        fy: financialYear || '2026-27',
                        totalOutwardTaxable: totalTaxable,
                        totalTaxLiability: totalTax,
                        verificationMode: 'EVC_OTP',
                        arn: newArn,
                        filingDate: todayIso
                      });
                      window.dispatchEvent(new CustomEvent('gst_gstr1_filed', { detail: { supplierGstin: gstin, period, arn: newArn } }));
                      window.dispatchEvent(new CustomEvent('gst_ims_updated', { detail: { supplierGstin: gstin, period } }));
                    } catch (e) {
                      console.warn('Backend GSTR-1 filing recording failed:', e);
                    }
                  }}
                  style={{
                    backgroundColor: declarationAgreed ? '#16A34A' : '#94A3B8',
                    border: 'none',
                    color: '#FFFFFF',
                    padding: '7px 22px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: declarationAgreed ? 'pointer' : 'not-allowed'
                  }}
                >
                  FILE WITH EVC
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ERROR RECORDS CONFIRMATION MODAL MATCHING IMAGE 1 */}
      {showErrorRecordsModal && (
        <div 
          id="errorRecordsModalBackdrop"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '16px'
          }}
          onClick={(e) => {
            if (e.target.id === 'errorRecordsModalBackdrop') {
              setShowErrorRecordsModal(false);
            }
          }}
        >
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '2px',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.28)',
            width: '100%',
            maxWidth: '460px',
            padding: '28px 24px 22px 24px',
            textAlign: 'center',
            boxSizing: 'border-box'
          }}>
            {/* Warning Icon matching Image 1 */}
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              border: '3px solid #FDBA74',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto'
            }}>
              <div style={{
                width: '3.5px',
                height: '18px',
                backgroundColor: '#FB923C',
                borderRadius: '2px',
                marginBottom: '4px'
              }} />
              <div style={{
                width: '3.5px',
                height: '3.5px',
                backgroundColor: '#FB923C',
                borderRadius: '50%'
              }} />
            </div>

            {/* Message Text matching Image 1 */}
            <p style={{
              fontSize: '13.5px',
              color: '#334155',
              lineHeight: 1.5,
              margin: '0 0 24px 0',
              fontWeight: 500,
              padding: '0 6px'
            }}>
              There are some records which are errored out and has not been considered for GSTR-1/IFF summary.
            </p>

            {/* Action Buttons matching Image 1 */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '12px'
            }}>
              <button
                type="button"
                onClick={() => setShowErrorRecordsModal(false)}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1px solid #64748B',
                  padding: '7px 22px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  minWidth: '88px',
                  letterSpacing: '0.3px'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#F1F5F9'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#FFFFFF'}
              >
                CANCEL
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowErrorRecordsModal(false);
                  setSummaryGenerated(true);
                  setShowSummaryBanner(true);
                  setHasSummaryErrors(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 24px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer',
                  minWidth: '94px',
                  letterSpacing: '0.3px',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
              >
                PROCEED
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
