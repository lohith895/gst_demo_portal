import React, { useState, useEffect } from 'react';
import { Globe, Download, Eye, CheckCircle2, ChevronUp, AlertCircle, RefreshCw, X, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';

const FY_OPTIONS = [
  'Select',
  '2026-27',
  '2025-26',
  '2024-25',
  '2023-24',
  '2022-23',
  '2021-22',
  '2020-21',
  '2019-20',
  '2018-19',
  '2017-18'
];

const PERIOD_OPTIONS = [
  'Select',
  'Annual',
  'Half Yearly',
  'Quarterly',
  'Monthly'
];

const SUB_PERIOD_CONFIG = {
  'Half Yearly': {
    label: 'Half Yearly',
    options: ['Apr-Sep', 'Oct-Mar'],
    default: 'Apr-Sep'
  },
  'Quarterly': {
    label: 'Quarter',
    options: ['Quarter 1 (Apr - Jun)', 'Quarter 2 (Jul - Sep)', 'Quarter 3 (Oct - Dec)', 'Quarter 4 (Jan - Mar)'],
    default: 'Quarter 1 (Apr - Jun)'
  },
  'Monthly': {
    label: 'Month',
    options: [
      'April', 'May', 'June', 'July', 'August', 'September',
      'October', 'November', 'December', 'January', 'February', 'March'
    ],
    default: 'April'
  }
};

const getReturnTypeOptions = (period) => {
  if (period === 'Half Yearly') {
    // Exactly matches Image 3 reference: Select, ITC04
    return ['Select', 'ITC04'];
  }
  if (period === 'Annual') {
    return [
      'Select',
      'GSTR-4 (Annual)',
      'GSTR9',
      'GSTR9A',
      'GSTR9C',
      'GSTR10',
      'ITC01-18(1)(c)',
      'ITC04'
    ];
  }
  if (period === 'Quarterly') {
    return ['Select', 'GSTR1', 'CMP08', 'GSTR4'];
  }
  if (period === 'Monthly') {
    return ['Select', 'GSTR1', 'GSTR3B'];
  }
  // Default / 'Select'
  return [
    'Select',
    'GSTR-4 (Annual)',
    'GSTR9',
    'GSTR9A',
    'GSTR9C',
    'GSTR10',
    'ITC01-18(1)(c)',
    'ITC04'
  ];
};

export default function ViewFiledReturns({ currentTaxpayer, onNavigate, onBackToWorkspace }) {
  const [financialYear, setFinancialYear] = useState('2025-26');
  const [filingPeriod, setFilingPeriod] = useState('Annual');
  const [subPeriod, setSubPeriod] = useState('Apr-Sep');
  const [returnType, setReturnType] = useState('Select');
  const [hasSearched, setHasSearched] = useState(false);
  const [dbFilings, setDbFilings] = useState([]);
  const [loadingDb, setLoadingDb] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Sample standard historical filings to complement live filings
  const defaultHistoricalFilings = [
    {
      id: 'ret-1',
      returnType: 'GSTR1',
      financialYear: '2026-27',
      returnPeriod: 'May 2026',
      periodType: 'Monthly',
      filedDate: '2026-06-11T14:32:00',
      arn: 'AA2705260012051',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 450000,
      totalTaxLiability: 81000,
      taxPaidCash: 0,
      taxPaidItc: 81000
    },
    {
      id: 'ret-2',
      returnType: 'GSTR3B',
      financialYear: '2026-27',
      returnPeriod: 'May 2026',
      periodType: 'Monthly',
      filedDate: '2026-06-20T18:05:00',
      arn: 'AA2705260018493',
      status: 'FILED',
      verificationMode: 'EVC_OTP',
      totalOutwardTaxable: 450000,
      totalTaxLiability: 81000,
      taxPaidCash: 35000,
      taxPaidItc: 46000
    },
    {
      id: 'ret-3',
      returnType: 'GSTR1',
      financialYear: '2026-27',
      returnPeriod: 'Apr 2026',
      periodType: 'Monthly',
      filedDate: '2026-05-10T11:15:00',
      arn: 'AA2704260009842',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 380000,
      totalTaxLiability: 68400,
      taxPaidCash: 0,
      taxPaidItc: 68400
    },
    {
      id: 'ret-4',
      returnType: 'GSTR3B',
      financialYear: '2026-27',
      returnPeriod: 'Apr 2026',
      periodType: 'Monthly',
      filedDate: '2026-05-19T16:40:00',
      arn: 'AA2704260014321',
      status: 'FILED',
      verificationMode: 'EVC_OTP',
      totalOutwardTaxable: 380000,
      totalTaxLiability: 68400,
      taxPaidCash: 28400,
      taxPaidItc: 40000
    },
    {
      id: 'ret-5',
      returnType: 'GSTR9',
      financialYear: '2025-26',
      returnPeriod: 'Annual',
      periodType: 'Annual',
      filedDate: '2025-12-28T15:30:00',
      arn: 'AA2712250089124',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 18500000,
      totalTaxLiability: 3330000,
      taxPaidCash: 1250000,
      taxPaidItc: 2080000
    },
    {
      id: 'ret-6',
      returnType: 'GSTR1',
      financialYear: '2025-26',
      returnPeriod: 'Mar 2026',
      periodType: 'Monthly',
      filedDate: '2026-04-11T12:00:00',
      arn: 'AA2703260078129',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 520000,
      totalTaxLiability: 93600,
      taxPaidCash: 0,
      taxPaidItc: 93600
    },
    {
      id: 'ret-7',
      returnType: 'GSTR3B',
      financialYear: '2025-26',
      returnPeriod: 'Mar 2026',
      periodType: 'Monthly',
      filedDate: '2026-04-20T17:22:00',
      arn: 'AA2703260081295',
      status: 'FILED',
      verificationMode: 'EVC_OTP',
      totalOutwardTaxable: 520000,
      totalTaxLiability: 93600,
      taxPaidCash: 41600,
      taxPaidItc: 52000
    },
    {
      id: 'ret-8',
      returnType: 'ITC01-18(1)(a)',
      financialYear: '2024-25',
      returnPeriod: 'Annual',
      periodType: 'Annual',
      filedDate: '2024-08-14T10:12:00',
      arn: 'AA2708240034191',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 0,
      totalTaxLiability: 0,
      taxPaidCash: 0,
      taxPaidItc: 145000
    },
    {
      id: 'ret-9',
      returnType: 'TRAN1',
      financialYear: '2017-18',
      returnPeriod: 'Annual',
      periodType: 'Annual',
      filedDate: '2017-12-27T17:45:00',
      arn: 'AA2712170054320',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 0,
      totalTaxLiability: 0,
      taxPaidCash: 0,
      taxPaidItc: 148500
    },
    {
      id: 'ret-10',
      returnType: 'CMP08',
      financialYear: '2025-26',
      returnPeriod: 'Q4 (Jan - Mar)',
      periodType: 'Quarterly',
      filedDate: '2026-04-18T16:10:00',
      arn: 'AA2704260055112',
      status: 'FILED',
      verificationMode: 'EVC_OTP',
      totalOutwardTaxable: 250000,
      totalTaxLiability: 2500,
      taxPaidCash: 2500,
      taxPaidItc: 0
    },
    {
      id: 'ret-11',
      returnType: 'GSTR-4 (Annual)',
      financialYear: '2025-26',
      returnPeriod: 'Annual',
      periodType: 'Annual',
      filedDate: '2026-04-28T14:20:00',
      arn: 'AA3704260023819',
      status: 'FILED',
      verificationMode: 'EVC_OTP',
      totalOutwardTaxable: 1250000,
      totalTaxLiability: 12500,
      taxPaidCash: 12500,
      taxPaidItc: 0
    },
    {
      id: 'ret-12',
      returnType: 'GSTR9A',
      financialYear: '2024-25',
      returnPeriod: 'Annual',
      periodType: 'Annual',
      filedDate: '2025-11-20T11:45:00',
      arn: 'AA3711250049182',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 840000,
      totalTaxLiability: 8400,
      taxPaidCash: 8400,
      taxPaidItc: 0
    },
    {
      id: 'ret-13',
      returnType: 'GSTR9C',
      financialYear: '2025-26',
      returnPeriod: 'Annual',
      periodType: 'Annual',
      filedDate: '2025-12-30T17:15:00',
      arn: 'AA3712250091044',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 18500000,
      totalTaxLiability: 3330000,
      taxPaidCash: 1250000,
      taxPaidItc: 2080000
    },
    {
      id: 'ret-14',
      returnType: 'GSTR10',
      financialYear: '2025-26',
      returnPeriod: 'Final Return',
      periodType: 'Annual',
      filedDate: '2026-01-15T15:10:00',
      arn: 'AA3701260058321',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 0,
      totalTaxLiability: 25000,
      taxPaidCash: 25000,
      taxPaidItc: 0
    },
    {
      id: 'ret-15',
      returnType: 'ITC01-18(1)(c)',
      financialYear: '2025-26',
      returnPeriod: 'Annual',
      periodType: 'Annual',
      filedDate: '2025-09-12T10:30:00',
      arn: 'AA3709250031890',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 0,
      totalTaxLiability: 0,
      taxPaidCash: 0,
      taxPaidItc: 68500
    },
    {
      id: 'ret-16a',
      returnType: 'ITC04',
      financialYear: '2025-26',
      returnPeriod: 'Apr-Sep',
      periodType: 'Half Yearly',
      filedDate: '2025-10-22T13:40:00',
      arn: 'AA3710250041289',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 0,
      totalTaxLiability: 0,
      taxPaidCash: 0,
      taxPaidItc: 0
    },
    {
      id: 'ret-16b',
      returnType: 'ITC04',
      financialYear: '2025-26',
      returnPeriod: 'Oct-Mar',
      periodType: 'Half Yearly',
      filedDate: '2026-04-22T13:40:00',
      arn: 'AA3704260067412',
      status: 'FILED',
      verificationMode: 'DSC',
      totalOutwardTaxable: 0,
      totalTaxLiability: 0,
      taxPaidCash: 0,
      taxPaidItc: 0
    }
  ];

  useEffect(() => {
    if (currentTaxpayer?.gstin) {
      loadDbFilings();
    }
  }, [currentTaxpayer]);

  const loadDbFilings = async () => {
    if (!currentTaxpayer?.gstin) return;
    setLoadingDb(true);
    try {
      const data = await api.getFilingsHistory(currentTaxpayer.gstin);
      if (Array.isArray(data)) {
        setDbFilings(data);
      }
    } catch (err) {
      console.error('Error loading db filings:', err);
    } finally {
      setLoadingDb(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const handleFilingPeriodChange = (val) => {
    setFilingPeriod(val);
    if (SUB_PERIOD_CONFIG[val]) {
      setSubPeriod(SUB_PERIOD_CONFIG[val].default);
    }
    const availableReturnTypes = getReturnTypeOptions(val);
    if (!availableReturnTypes.includes(returnType)) {
      setReturnType('Select');
    }
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
  };

  // Use live database filings strictly for this taxpayer; fallback adapts to current taxpayer's state code and GSTIN
  const allFilings = dbFilings && dbFilings.length > 0 
    ? dbFilings 
    : defaultHistoricalFilings.map(f => {
        const stCode = (currentTaxpayer?.gstin && currentTaxpayer.gstin.length >= 2) ? currentTaxpayer.gstin.substring(0, 2) : '27';
        return {
          ...f,
          gstin: currentTaxpayer?.gstin || f.gstin,
          arn: f.arn ? f.arn.replace(/^AA\d{2}/, `AA${stCode}`) : f.arn
        };
      });

  // Remove duplicates based on ARN or id
  const uniqueFilings = [];
  const seenArns = new Set();
  for (const f of allFilings) {
    const key = f.arn || f.id;
    if (key && !seenArns.has(key)) {
      seenArns.add(key);
      uniqueFilings.push(f);
    }
  }

  // Filter based on user selections
  const filteredFilings = uniqueFilings.filter((f) => {
    // 1. Financial year filter
    if (financialYear !== 'Select') {
      const fYear = f.financialYear || '';
      if (!fYear.includes(financialYear)) {
        return false;
      }
    }

    // 2. Return Filing Period filter
    if (filingPeriod !== 'Select') {
      if (f.periodType && f.periodType.toLowerCase() !== filingPeriod.toLowerCase()) {
        const periodStr = (f.returnPeriod || '').toLowerCase();
        if (filingPeriod.toLowerCase() === 'annual' && !periodStr.includes('annual') && !periodStr.includes('final')) return false;
        if (filingPeriod.toLowerCase() === 'monthly' && periodStr.includes('annual')) return false;
        if (filingPeriod.toLowerCase() === 'quarterly' && !periodStr.includes('q') && !periodStr.includes('quarter')) return false;
        if (filingPeriod.toLowerCase() === 'half yearly' && !periodStr.includes('half') && !periodStr.includes('sep') && !periodStr.includes('mar')) return false;
      }

      // 2b. Sub-period filter (e.g. Apr-Sep vs Oct-Mar)
      if (filingPeriod !== 'Annual' && subPeriod && f.returnPeriod) {
        const cleanSub = subPeriod.toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanFilingPeriod = f.returnPeriod.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (filingPeriod === 'Half Yearly') {
          if (cleanSub.includes('sep') && !cleanFilingPeriod.includes('sep')) return false;
          if (cleanSub.includes('mar') && !cleanFilingPeriod.includes('mar')) return false;
        }
      }
    }

    // 3. Return Type filter
    if (returnType !== 'Select') {
      const cleanTarget = returnType.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const cleanActual = (f.returnType || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cleanTarget === 'GSTR4ANNUAL') {
        if (!cleanActual.includes('GSTR4')) return false;
      } else if (!cleanActual.includes(cleanTarget) && !cleanTarget.includes(cleanActual)) {
        return false;
      }
    }

    return true;
  });

  return (
    <div style={{ backgroundColor: '#F1F5F9', minHeight: 'calc(100vh - 120px)', padding: '16px 24px 60px 24px', fontFamily: 'Arial, Roboto, sans-serif' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '10px 18px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          zIndex: 999999,
          fontSize: '13px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb Navigation & Language Selector (Matches Image 1) */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px',
        fontSize: '13px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span 
            onClick={() => onNavigate && onNavigate('dashboard')}
            style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Dashboard
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span 
            onClick={() => onBackToWorkspace ? onBackToWorkspace() : (onNavigate && onNavigate('returns'))}
            style={{ color: '#64748B', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Returns
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', fontSize: '13px' }}>
          <Globe size={15} color="#475569" />
          <span>English</span>
        </div>
      </div>

      {/* Main White Card (Matches Image 1) */}
      <div style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '3px',
        padding: '24px 30px 32px 30px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
      }}>
        {/* Title */}
        <h2 style={{
          fontSize: '20px',
          fontWeight: 600,
          color: '#2E384D',
          margin: '0 0 16px 0',
          fontFamily: 'Arial, Roboto, sans-serif'
        }}>
          View Filed Returns
        </h2>

        {/* Yellow Notice Banner (Matches Image 2 & 3) */}
        <div style={{
          backgroundColor: '#FFFDE7',
          border: '1px solid #FFF59D',
          padding: '12px 18px',
          marginBottom: '12px',
          fontSize: '13px',
          color: '#333333',
          fontFamily: 'Arial, Roboto, sans-serif',
          lineHeight: '1.4'
        }}>
          To view the filed GST ITC-01/02A/03, TRAN-1/2 forms; please click on 'Search' post selection of 'Financial Year' and 'Return Type'. Please do not select any value in 'Return Filing Period'.
        </div>

        {/* Mandatory Fields Indicator (Matches Image 1, 2, 3) */}
        <div style={{
          textAlign: 'right',
          marginBottom: '18px',
          fontSize: '12.5px',
          fontStyle: 'italic',
          color: '#333333',
          fontFamily: 'Arial, Roboto, sans-serif'
        }}>
          <span style={{ color: '#DC2626', marginRight: '4px', fontStyle: 'normal', fontSize: '13px' }}>●</span>
          Indicates Mandatory Fields
        </div>

        {/* Form Inputs (Matches Image 1 for Annual, Image 2 & 3 for Half Yearly / other periods) */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '28px',
          alignItems: 'flex-start',
          marginBottom: '18px'
        }}>
          {/* Dropdown 1: Financial year (Image 1, 2, 3) */}
          <div style={{ width: '225px' }}>
            <label style={{
              display: 'block',
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#2E384D',
              marginBottom: '8px'
            }}>
              Financial year<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
            </label>
            <select
              value={financialYear}
              onChange={(e) => setFinancialYear(e.target.value)}
              title="Select Financial Year"
              style={{
                width: '100%',
                height: '36px',
                padding: '6px 10px',
                fontSize: '13px',
                border: '1px solid #A0B4C8',
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: '#333333',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {FY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* Dropdown 2: Return Filing Period (Image 1, 2, 3) */}
          <div style={{ width: '225px' }}>
            <label style={{
              display: 'block',
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#2E384D',
              marginBottom: '8px'
            }}>
              Return Filing Period<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
            </label>
            <select
              value={filingPeriod}
              onChange={(e) => handleFilingPeriodChange(e.target.value)}
              title="Select Return Filing Period"
              style={{
                width: '100%',
                height: '36px',
                padding: '6px 10px',
                fontSize: '13px',
                border: '1px solid #A0B4C8',
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: '#333333',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* Dropdown 3: Intermediate Sub-period (Shown when filingPeriod is NOT Annual and NOT Select - matches Image 2 & 3) */}
          {filingPeriod !== 'Annual' && filingPeriod !== 'Select' && SUB_PERIOD_CONFIG[filingPeriod] && (
            <div style={{ width: '225px' }}>
              <label style={{
                display: 'block',
                fontSize: '13.5px',
                fontWeight: 600,
                color: '#2E384D',
                marginBottom: '8px'
              }}>
                {SUB_PERIOD_CONFIG[filingPeriod].label}
              </label>
              <select
                value={subPeriod}
                onChange={(e) => setSubPeriod(e.target.value)}
                title={SUB_PERIOD_CONFIG[filingPeriod].label}
                style={{
                  width: '100%',
                  height: '36px',
                  padding: '6px 10px',
                  fontSize: '13px',
                  border: '1px solid #A0B4C8',
                  borderRadius: '3px',
                  backgroundColor: '#FFFFFF',
                  color: '#333333',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {SUB_PERIOD_CONFIG[filingPeriod].options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          )}

          {/* Dropdown 4: Return Type (Image 1, 2, 3) */}
          <div style={{ width: '225px' }}>
            <label style={{
              display: 'block',
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#2E384D',
              marginBottom: '8px'
            }}>
              Return Type<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
            </label>
            <select
              value={returnType}
              onChange={(e) => setReturnType(e.target.value)}
              title="Return Type"
              style={{
                width: '100%',
                height: '36px',
                padding: '6px 10px',
                fontSize: '13px',
                border: '1px solid #A0B4C8',
                borderRadius: '3px',
                backgroundColor: '#FFFFFF',
                color: '#333333',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {getReturnTypeOptions(filingPeriod).map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>

        {/* SEARCH Button Row (Aligned on the right matching Image 1) */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
          <button
            type="button"
            onClick={handleSearch}
            style={{
              backgroundColor: '#204982',
              color: '#FFFFFF',
              padding: '8px 28px',
              fontSize: '13px',
              fontWeight: 700,
              borderRadius: '2px',
              border: 'none',
              cursor: 'pointer',
              letterSpacing: '0.6px',
              textTransform: 'uppercase',
              boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#173966'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
          >
            SEARCH
          </button>
        </div>

        {/* Search Results Section */}
        {hasSearched && (
          <div style={{ marginTop: '30px', borderTop: '1px solid #E2E8F0', paddingTop: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h4 style={{ margin: 0, fontSize: '15px', color: '#18436B', fontWeight: 700 }}>
                  Filed Returns Repository Details
                </h4>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                  Showing records {financialYear !== 'Select' ? `for FY ${financialYear}` : 'across all financial years'} {returnType !== 'Select' ? `• Type: ${returnType}` : ''} {filingPeriod !== 'Select' ? `• Period: ${filingPeriod}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={loadDbFilings}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    color: '#334155',
                    fontSize: '12px',
                    fontWeight: 600,
                    padding: '5px 12px',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <RefreshCw size={13} /> {loadingDb ? 'Refreshing...' : 'Refresh Records'}
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', textAlign: 'left', fontFamily: 'Arial, Roboto, sans-serif' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                    <th style={{ padding: '10px 12px' }}>Return Form</th>
                    <th style={{ padding: '10px 12px' }}>FY</th>
                    <th style={{ padding: '10px 12px' }}>Tax Period</th>
                    <th style={{ padding: '10px 12px' }}>Filing Date & Time</th>
                    <th style={{ padding: '10px 12px' }}>Application Ref No. (ARN)</th>
                    <th style={{ padding: '10px 12px' }}>Mode</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center' }}>Status</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFilings.length > 0 ? (
                    filteredFilings.map((f, idx) => (
                      <tr 
                        key={f.id || f.arn || idx}
                        style={{
                          borderBottom: '1px solid #E2E8F0',
                          backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FBFDFE'
                        }}
                      >
                        <td style={{ padding: '10px 12px', fontWeight: 700, color: '#0B2E59' }}>
                          {f.returnType}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          {f.financialYear || financialYear}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          {f.returnPeriod || '—'}
                        </td>
                        <td style={{ padding: '10px 12px', color: '#475569' }}>
                          {f.filedDate ? new Date(f.filedDate).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : '—'}
                        </td>
                        <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontWeight: 700, color: '#18436B' }}>
                          {f.arn || '—'}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          <span style={{ fontSize: '11.5px', color: '#475569', fontWeight: 600 }}>
                            {f.verificationMode || 'DSC'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <span style={{
                            backgroundColor: '#DCFCE7',
                            color: '#166534',
                            padding: '3px 9px',
                            borderRadius: '10px',
                            fontSize: '11px',
                            fontWeight: 700
                          }}>
                            {f.status || 'FILED'}
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => setSelectedReturn(f)}
                              style={{
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #204982',
                                color: '#204982',
                                padding: '3px 9px',
                                borderRadius: '3px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <Eye size={12} /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => showToast(`Downloading digitally signed PDF receipt for ARN ${f.arn}...`)}
                              style={{
                                backgroundColor: '#204982',
                                border: 'none',
                                color: '#FFFFFF',
                                padding: '3px 9px',
                                borderRadius: '3px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <Download size={12} /> Download
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '36px 20px', color: '#64748B' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                          <AlertCircle size={24} color="#94A3B8" />
                          <div style={{ fontWeight: 600, fontSize: '14px', color: '#334155' }}>
                            No filed returns found for the selected criteria.
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748B' }}>
                            Please refine your Financial Year, Return Filing Period, or Return Type selections and search again.
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Floating Scroll to Top button (Matching Image 1 bottom right icon) */}
      <button 
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          backgroundColor: '#0B2E59',
          color: '#FFFFFF',
          width: '36px',
          height: '36px',
          borderRadius: '3px',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
          zIndex: 99
        }}
        title="Back to Top"
      >
        <ChevronUp size={18} />
      </button>

      {/* Modal: View Filed Return Details */}
      {selectedReturn && (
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
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '680px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
            fontFamily: 'Arial, Roboto, sans-serif'
          }}>
            {/* Modal Header */}
            <div style={{
              backgroundColor: '#0B2E59',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} color="#60A5FA" />
                Statutory Filing Details: {selectedReturn.returnType}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReturn(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '2px'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '20px' }}>
              {/* Filing Status Banner */}
              <div style={{
                backgroundColor: '#DCFCE7',
                border: '1px solid #86EFAC',
                borderRadius: '4px',
                padding: '12px 16px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <CheckCircle2 size={20} color="#15803D" />
                <div>
                  <div style={{ fontWeight: 700, color: '#166534', fontSize: '13px' }}>
                    Return Successfully Filed &amp; Authenticated
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#14532D', marginTop: '2px' }}>
                    Acknowledgment Reference Number: <strong>{selectedReturn.arn}</strong>
                  </div>
                </div>
              </div>

              {/* Taxpayer & Filing Overview */}
              <div style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '4px',
                padding: '14px',
                marginBottom: '16px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                fontSize: '12.5px'
              }}>
                <div>
                  <span style={{ color: '#64748B', display: 'block' }}>Taxpayer GSTIN:</span>
                  <strong style={{ color: '#0F172A', fontFamily: 'monospace' }}>
                    {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block' }}>Legal / Trade Name:</span>
                  <strong style={{ color: '#0F172A' }}>
                    {currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'Apex Global Tech Solutions Pvt Ltd'}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block' }}>Financial Year:</span>
                  <strong style={{ color: '#0F172A' }}>{selectedReturn.financialYear}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block' }}>Tax Period:</span>
                  <strong style={{ color: '#0F172A' }}>{selectedReturn.returnPeriod}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block' }}>Filing Date &amp; Time:</span>
                  <strong style={{ color: '#0F172A' }}>
                    {selectedReturn.filedDate ? new Date(selectedReturn.filedDate).toLocaleString('en-IN') : '—'}
                  </strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', display: 'block' }}>Authentication Mode:</span>
                  <strong style={{ color: '#0F172A' }}>
                    {selectedReturn.verificationMode === 'DSC' ? 'Digital Signature Certificate (DSC)' : 'Electronic Verification Code (EVC - OTP)'}
                  </strong>
                </div>
              </div>

              {/* Financial Summary */}
              <h5 style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#1E293B', fontWeight: 700 }}>
                Declared Financial Breakdown
              </h5>
              <div style={{
                border: '1px solid #CBD5E1',
                borderRadius: '4px',
                overflow: 'hidden',
                marginBottom: '18px',
                fontSize: '12px'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                      <td style={{ padding: '8px 12px', color: '#475569' }}>Total Outward Taxable Value</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                        ₹{(selectedReturn.totalOutwardTaxable || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 12px', color: '#475569' }}>Total Tax Liability Discharged</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                        ₹{(selectedReturn.totalTaxLiability || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                      <td style={{ padding: '8px 12px', color: '#475569' }}>Tax Paid via Electronic Cash Ledger</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#059669' }}>
                        ₹{(selectedReturn.taxPaidCash || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px 12px', color: '#475569' }}>Tax Paid via Electronic Credit Ledger (ITC)</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#2563EB' }}>
                        ₹{(selectedReturn.taxPaidItc || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Downloading signed filing receipt for ARN ${selectedReturn.arn}...`);
                    setSelectedReturn(null);
                  }}
                  style={{
                    backgroundColor: '#059669',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '3px',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <Download size={14} /> Download Signed Receipt (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReturn(null)}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 20px',
                    borderRadius: '3px',
                    fontWeight: 700,
                    fontSize: '12px',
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

    </div>
  );
}
