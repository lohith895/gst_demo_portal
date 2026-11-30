import React, { useState, useEffect } from 'react';
import { Globe, Info, X, Upload, Download, CheckCircle, AlertTriangle, Lock } from 'lucide-react';
import { 
  isMonthFiled, 
  isGstr3bFiled,
  normalizeMonthName, 
  resetAllReturnsData, 
  resetGstr1Data, 
  resetGstr2bData, 
  resetGstr3bData, 
  getMonthCode 
} from '../../services/returnsFilingState';
import { api } from '../../services/api';

const FINANCIAL_YEARS = [
  '2026-27',
  '2025-26',
  '2024-25',
  '2023-24',
  '2022-23',
  '2021-22',
  '2020-21'
];

const QUARTERS = [
  { id: 'Q1', label: 'Quarter 1 (Apr - Jun)', months: ['April', 'May', 'June'] },
  { id: 'Q2', label: 'Quarter 2 (Jul - Sep)', months: ['July', 'August', 'September'] },
  { id: 'Q3', label: 'Quarter 3 (Oct - Dec)', months: ['October', 'November', 'December'] },
  { id: 'Q4', label: 'Quarter 4 (Jan - Mar)', months: ['January', 'February', 'March'] }
];

export default function FileReturnsDashboard({ 
  currentTaxpayer, 
  onNavigate, 
  onSelectReturnTab,
  initialQuarter = 'Quarter 3 (Oct - Dec)',
  initialPeriod = 'October',
  initialFy = '2026-27',
  initialSearched = false,
  onQuarterChange
}) {
  const [financialYear, setFinancialYear] = useState(initialFy);
  const [selectedQuarter, setSelectedQuarter] = useState(initialQuarter);
  const [selectedPeriod, setSelectedPeriod] = useState(initialPeriod);
  const [hasSearched, setHasSearched] = useState(initialSearched);
  const [showFrequencyNotice, setShowFrequencyNotice] = useState(true);
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [offlineReturnType, setOfflineReturnType] = useState('GSTR-1');
  const [downloadNotice, setDownloadNotice] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const handleResetGstr1 = async () => {
    const periodDisplay = selectedPeriod || 'October';
    const confirmMsg = `Are you sure you want to reset GSTR-1 data for ${periodDisplay} (${financialYear})? All outward invoices and tile records will become zero.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setIsResetting(true);
      const gstin = currentTaxpayer?.gstin;
      const norm = normalizeMonthName(selectedPeriod);
      const code = getMonthCode(norm);

      resetGstr1Data(selectedPeriod, gstin);

      try {
        await api.resetGstr1(gstin, code).catch(() => {});
        await api.resetGstr1(gstin, norm).catch(() => {});
      } catch (err) {
        console.warn('Backend reset GSTR-1 call notice:', err);
      }

      setFilingStatusVersion(v => v + 1);
      setResetNotice(`GSTR-1 for ${periodDisplay} has been reset to zero successfully.`);
      setTimeout(() => setResetNotice(''), 4500);
    } catch (err) {
      console.error('Error during GSTR-1 reset:', err);
      alert('Failed to reset GSTR-1 data. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleResetGstr2b = async () => {
    const periodDisplay = selectedPeriod || 'October';
    const confirmMsg = `Are you sure you want to reset GSTR-2B data for ${periodDisplay} (${financialYear})?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setIsResetting(true);
      const gstin = currentTaxpayer?.gstin;
      resetGstr2bData(selectedPeriod, gstin);

      setResetNotice(`GSTR-2B for ${periodDisplay} has been reset to zero successfully.`);
      setTimeout(() => setResetNotice(''), 4500);
    } catch (err) {
      console.error('Error during GSTR-2B reset:', err);
      alert('Failed to reset GSTR-2B data. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleResetGstr3b = async () => {
    const periodDisplay = selectedPeriod || 'October';
    const confirmMsg = `Are you sure you want to reset GSTR-3B data for ${periodDisplay} (${financialYear})? All table computations and liabilities will become zero.`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setIsResetting(true);
      const gstin = currentTaxpayer?.gstin;
      const norm = normalizeMonthName(selectedPeriod);
      const code = getMonthCode(norm);

      resetGstr3bData(selectedPeriod, gstin);

      try {
        await api.resetGstr3b(gstin, code).catch(() => {});
        await api.resetGstr3b(gstin, norm).catch(() => {});
      } catch (err) {
        console.warn('Backend reset GSTR-3B call notice:', err);
      }

      setFilingStatusVersion(v => v + 1);
      setResetNotice(`GSTR-3B for ${periodDisplay} has been reset to zero successfully.`);
      setTimeout(() => setResetNotice(''), 4500);
    } catch (err) {
      console.error('Error during GSTR-3B reset:', err);
      alert('Failed to reset GSTR-3B data. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  // Determine available months for currently selected quarter
  const currentQuarterObj = QUARTERS.find(q => q.label === selectedQuarter) || QUARTERS[2];
  const availableMonths = currentQuarterObj.months;

  const isQuarter1 = 
    selectedQuarter === 'Quarter 1 (Apr - Jun)' || 
    selectedQuarter === 'Q1' || 
    selectedQuarter.includes('Quarter 1');

  const isQuarter2 = 
    selectedQuarter === 'Quarter 2 (Jul - Sep)' || 
    selectedQuarter === 'Q2' || 
    selectedQuarter.includes('Quarter 2');

  const isQuarter3 = 
    selectedQuarter === 'Quarter 3 (Oct - Dec)' || 
    selectedQuarter === 'Q3' || 
    selectedQuarter.includes('Quarter 3');

  const isQuarter4 = 
    selectedQuarter === 'Quarter 4 (Jan - Mar)' || 
    selectedQuarter === 'Q4' || 
    selectedQuarter.includes('Quarter 4');

  const isQ1OrQ2 = isQuarter1 || isQuarter2;

  const [filingStatusVersion, setFilingStatusVersion] = useState(0);

  useEffect(() => {
    const handleStatusChange = (e) => {
      if (!e.detail?.gstin || !currentTaxpayer?.gstin || e.detail.gstin.trim().toUpperCase() === currentTaxpayer.gstin.trim().toUpperCase()) {
        setFilingStatusVersion(v => v + 1);
      }
    };
    window.addEventListener('gst_filing_status_changed', handleStatusChange);
    window.addEventListener('gst_gstr1_reset', handleStatusChange);
    window.addEventListener('gst_gstr2b_reset', handleStatusChange);
    window.addEventListener('gst_3b_reset', handleStatusChange);
    return () => {
      window.removeEventListener('gst_filing_status_changed', handleStatusChange);
      window.removeEventListener('gst_gstr1_reset', handleStatusChange);
      window.removeEventListener('gst_gstr2b_reset', handleStatusChange);
      window.removeEventListener('gst_3b_reset', handleStatusChange);
    };
  }, [currentTaxpayer?.gstin]);

  const isGstr1Filed = isMonthFiled(selectedPeriod, currentTaxpayer?.gstin);
  const isGstr3bFiledStatus = isGstr3bFiled(selectedPeriod, currentTaxpayer?.gstin);

  const [showGstr1aModal, setShowGstr1aModal] = useState(false);

  // When quarter changes, update period to matching default or first month of that quarter
  const handleQuarterChange = (newQuarterLabel) => {
    setSelectedQuarter(newQuarterLabel);
    setHasSearched(false);
    setShowFrequencyNotice(true);
    const qObj = QUARTERS.find(q => q.label === newQuarterLabel);
    let newPeriod = 'October';
    if (qObj) {
      if (qObj.id === 'Q1') {
        newPeriod = 'June';
      } else if (qObj.id === 'Q2') {
        newPeriod = 'September';
      } else if (qObj.id === 'Q3') {
        newPeriod = 'October';
      } else if (qObj.id === 'Q4') {
        newPeriod = 'March';
      } else {
        newPeriod = qObj.months[0];
      }
    }
    setSelectedPeriod(newPeriod);
    if (onQuarterChange) {
      onQuarterChange(newQuarterLabel, newPeriod);
    }
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setHasSearched(true);
    setShowFrequencyNotice(true);
  };

  // Compute due dates dynamically based on selected month & financial year
  const getDueDate = (type) => {
    const monthMap = {
      'April': { monthNum: '05', yearOffset: 0 },
      'May': { monthNum: '06', yearOffset: 0 },
      'June': { monthNum: '07', yearOffset: 0 },
      'July': { monthNum: '08', yearOffset: 0 },
      'August': { monthNum: '09', yearOffset: 0 },
      'September': { monthNum: '10', yearOffset: 0 },
      'October': { monthNum: '11', yearOffset: 0 },
      'November': { monthNum: '12', yearOffset: 0 },
      'December': { monthNum: '01', yearOffset: 1 },
      'January': { monthNum: '02', yearOffset: 1 },
      'February': { monthNum: '03', yearOffset: 1 },
      'March': { monthNum: '04', yearOffset: 1 },
    };

    const startYear = parseInt(financialYear.split('-')[0]) || 2026;
    const mapping = monthMap[selectedPeriod] || { monthNum: '11', yearOffset: 0 };
    const dueYear = startYear + mapping.yearOffset;

    if (type === 'gstr1') {
      return `11/${mapping.monthNum}/${dueYear}`;
    }
    if (type === 'gstr3b') {
      return `20/${mapping.monthNum}/${dueYear}`;
    }
    return '-';
  };

  const handleDownloadFile = (formName) => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      `GSTIN,${currentTaxpayer?.gstin || '37AAICG1062F1ZT'}\n` +
      `Trade Name,${currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED'}\n` +
      `Form,${formName}\n` +
      `Period,${selectedPeriod} ${financialYear}\n` +
      `Export Timestamp,${new Date().toISOString()}\n` +
      `Invoice No,Invoice Date,Taxable Value,IGST,CGST,SGST,Status\n` +
      `INV-2026-101,2026-10-04,150000.00,0.00,13500.00,13500.00,Uploaded\n` +
      `INV-2026-102,2026-10-08,85000.00,15300.00,0.00,0.00,Uploaded\n`;
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${formName}_${selectedPeriod}_${financialYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadNotice(`${formName} statement downloaded successfully.`);
    setTimeout(() => setDownloadNotice(''), 4000);
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Breadcrumb matching Image 1 & Image 2 */}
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
            <span style={{ color: '#1E293B', fontWeight: 600 }}>Returns</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B' }}>
            <Globe size={14} />
            <span>English</span>
          </div>
        </div>

        {/* Page Title matching Image 1 & Image 2 */}
        <h2 style={{
          fontSize: '20px',
          fontWeight: 700,
          color: '#1E293B',
          margin: '12px 0 14px 0'
        }}>
          File Returns
        </h2>

        {/* Yellow Notice Banner matching Image 1 & Image 2 */}
        <div style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FEF08A',
          padding: '9px 16px',
          textAlign: 'center',
          fontSize: '12.5px',
          color: '#1E293B',
          marginBottom: '14px',
          borderRadius: '2px',
          fontWeight: 500
        }}>
          {hasSearched 
            ? 'GSTR-2A can now be downloaded in excel/CSV format for your reference and further use. Nil return for GSTR-1, GSTR-3B and CMP-08 can now be filed through SMS.'
            : 'Nil return for GSTR-1, GSTR-3B and CMP-08 can now be filed through SMS by typing NIL <space> Return Type <space> GSTIN <space> Tax Period.'}
        </div>

        {/* Mandatory Indicator Notice matching Image 1 & Image 2 */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '4px',
          fontSize: '12px',
          color: '#475569',
          marginBottom: '12px'
        }}>
          <span style={{ color: '#DC2626', fontSize: '14px', lineHeight: 1 }}>●</span>
          <span>Indicates Mandatory Fields</span>
        </div>

        {/* Search Filters Row matching Image 1 & Image 2 */}
        <div style={{
          backgroundColor: '#FFFFFF',
          padding: '16px 20px',
          marginBottom: '20px',
          borderBottom: '1px solid #E2E8F0'
        }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'flex-end', gap: '22px', flexWrap: 'wrap' }}>
            
            {/* Financial Year Dropdown (Image 3) */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                Financial Year<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
              </label>
              <select
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                style={{
                  width: '185px',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  outline: 'none',
                  color: '#1E293B',
                  cursor: 'pointer'
                }}
              >
                {FINANCIAL_YEARS.map(fy => (
                  <option key={fy} value={fy}>{fy}</option>
                ))}
              </select>
            </div>

            {/* Quarter Dropdown (Image 4) */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                Quarter<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
              </label>
              <select
                value={selectedQuarter}
                onChange={(e) => handleQuarterChange(e.target.value)}
                style={{
                  width: '215px',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  outline: 'none',
                  color: '#1E293B',
                  cursor: 'pointer'
                }}
              >
                {QUARTERS.map(q => (
                  <option key={q.id} value={q.label}>{q.label}</option>
                ))}
              </select>
            </div>

            {/* Period / Month Dropdown (Image 5) */}
            <div>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                Period<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => {
                  setSelectedPeriod(e.target.value);
                  setHasSearched(true);
                }}
                style={{
                  width: '185px',
                  padding: '7px 10px',
                  fontSize: '13px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  backgroundColor: '#FFFFFF',
                  outline: 'none',
                  color: '#1E293B',
                  cursor: 'pointer'
                }}
              >
                {availableMonths.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* SEARCH Button matching Image 1 & Image 2 */}
            <button
              type="submit"
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                padding: '7px 28px',
                fontSize: '12.5px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                letterSpacing: '0.4px',
                marginBottom: '1px',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
            >
              SEARCH
            </button>

          </form>
        </div>

        {/* Download notification toast */}
        {downloadNotice && (
          <div style={{
            backgroundColor: '#DCFCE7',
            border: '1px solid #86EFAC',
            color: '#15803D',
            padding: '10px 16px',
            borderRadius: '3px',
            fontSize: '13px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <CheckCircle size={16} />
            <span>{downloadNotice}</span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* AFTER SEARCH: BLUE BANNER & CARDS GRID (EXACTLY MATCHING IMAGE 2) */}
        {/* ========================================================================= */}
        {hasSearched && (
          <div>
            
            {/* Light Blue Monthly Frequency Alert Banner matching Image 2 */}
            {showFrequencyNotice && (
              <div style={{
                backgroundColor: '#CEE9F7',
                color: '#075985',
                padding: '12px 18px',
                fontSize: '13px',
                borderRadius: '2px',
                marginBottom: '22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                lineHeight: 1.45,
                border: '1px solid #B8E0F7'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Info size={16} color="#0284C7" style={{ flexShrink: 0 }} />
                  <span style={{ color: '#0A4A6E', fontWeight: 500 }}>
                    You have selected to file the return on monthly frequency, GSTR-1 and GSTR-3B shall be required to be filed for each month of the quarter.
                  </span>
                </div>
                <button 
                  type="button"
                  onClick={() => setShowFrequencyNotice(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '15px',
                    color: '#64748B',
                    padding: '0 4px',
                    fontWeight: 700,
                    lineHeight: 1,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  title="Dismiss notification"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {/* 3-Column Cards Grid matching Quarter 1 & Quarter 2 */}
            {isQ1OrQ2 ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                gap: '22px',
                marginBottom: '28px'
              }}>
                {/* CARD 1: GSTR-1 (Quarter 1 - Filed) */}
                <div style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    backgroundColor: '#0E3867',
                    color: '#FFFFFF',
                    padding: '16px 14px',
                    textAlign: 'center',
                    minHeight: '74px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                      Details of outward supplies of goods or services
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                      GSTR-1
                    </div>
                  </div>

                  <div style={{
                    padding: '24px 18px 22px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1
                  }}>
                    {isGstr1Filed ? (
                      <>
                        <div style={{
                          marginBottom: '20px',
                          textAlign: 'center',
                          fontSize: '13.5px'
                        }}>
                          <span style={{ color: '#000000', fontWeight: 700 }}>Status- </span>
                          <span style={{ color: '#00838F', fontWeight: 700 }}>Filed</span>
                        </div>

                        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr1', { quarter: selectedQuarter, period: selectedPeriod, financialYear }) : null}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 24px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            VIEW
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr1_download', { quarter: selectedQuarter, period: selectedPeriod, financialYear }) : null}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 20px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            DOWNLOAD
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{
                          color: '#00838F',
                          fontWeight: 700,
                          fontSize: '13.5px',
                          marginBottom: '20px',
                          textAlign: 'center'
                        }}>
                          Due Date -&nbsp; {getDueDate('gstr1')}
                        </div>

                        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr1', { quarter: selectedQuarter, period: selectedPeriod, financialYear }) : null}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 18px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            PREPARE ONLINE
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOfflineReturnType('GSTR-1');
                              setShowOfflineModal(true);
                            }}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 18px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            PREPARE OFFLINE
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* CARD 2: GSTR-1A (Quarter 1 - Amendment / Slate Gray) */}
                <div style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    backgroundColor: '#9FB0C3',
                    color: '#FFFFFF',
                    padding: '16px 14px',
                    textAlign: 'center',
                    minHeight: '74px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                      Amendment of outward supplies of goods or services for current tax period
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                      GSTR-1A
                    </div>
                  </div>

                  <div style={{
                    padding: '24px 18px 22px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1
                  }}>
                    <div style={{ height: '20px', marginBottom: '20px' }}></div>

                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setShowGstr1aModal(true)}
                        style={{
                          backgroundColor: '#9FB0C3',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '7px 24px',
                          fontSize: '12px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          letterSpacing: '0.3px',
                          transition: 'background-color 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#8A9DB4'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#9FB0C3'}
                      >
                        PREPARE ONLINE
                      </button>
                    </div>
                  </div>
                </div>

                {/* CARD 3: GSTR-2B (Quarter 1) */}
                <div style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    backgroundColor: '#0E3867',
                    color: '#FFFFFF',
                    padding: '16px 14px',
                    textAlign: 'center',
                    minHeight: '74px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                      Auto - drafted ITC Statement for the month
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                      GSTR-2B
                    </div>
                  </div>

                  <div style={{
                    padding: '24px 18px 22px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1
                  }}>
                    <div style={{ height: '20px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {isGstr3bFiledStatus && (
                        <span style={{ color: '#DC2626', fontWeight: 700, fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <Lock size={12} color="#DC2626" /> Locked (3B Filed)
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr2b', { quarter: selectedQuarter, period: selectedPeriod, financialYear }) : null}
                        style={{
                          backgroundColor: '#204982',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '7px 24px',
                          fontSize: '12px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          letterSpacing: '0.3px',
                          transition: 'background-color 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                      >
                        VIEW
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr2b_download', { quarter: selectedQuarter, period: selectedPeriod, financialYear }) : handleDownloadFile('GSTR-2B')}
                        style={{
                          backgroundColor: '#204982',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '7px 20px',
                          fontSize: '12px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          letterSpacing: '0.3px',
                          transition: 'background-color 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                      >
                        DOWNLOAD
                      </button>
                    </div>
                  </div>
                </div>

                {/* CARD 4: GSTR-3B (Quarter 1 - Filed) */}
                <div style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    backgroundColor: '#0E3867',
                    color: '#FFFFFF',
                    padding: '16px 14px',
                    textAlign: 'center',
                    minHeight: '74px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                      Monthly Return
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                      GSTR-3B
                    </div>
                  </div>

                  <div style={{
                    padding: '24px 18px 22px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1
                  }}>
                    {isGstr3bFiledStatus ? (
                      <>
                        <div style={{
                          marginBottom: '20px',
                          textAlign: 'center',
                          fontSize: '13.5px'
                        }}>
                          <span style={{ color: '#000000', fontWeight: 700 }}>Status- </span>
                          <span style={{ color: '#00838F', fontWeight: 700 }}>Filed</span>
                        </div>

                        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr3b', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 18px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            VIEW GSTR3B
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadFile('GSTR-3B')}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 20px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            DOWNLOAD
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{
                          marginBottom: '20px',
                          textAlign: 'center',
                          fontSize: '13.5px'
                        }}>
                          <span style={{ color: '#000000', fontWeight: 700 }}>Due Date -&nbsp; </span>
                          <span style={{ color: '#00838F', fontWeight: 700 }}>{getDueDate('gstr3b')}</span>
                        </div>

                        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr3b', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 18px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            PREPARE ONLINE
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (onSelectReturnTab) {
                                onSelectReturnTab('gstr3b_offline', { period: selectedPeriod, financialYear, quarter: selectedQuarter });
                              } else {
                                setOfflineReturnType('GSTR-3B');
                                setShowOfflineModal(true);
                              }
                            }}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 18px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px',
                              transition: 'background-color 0.15s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            PREPARE OFFLINE
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* CARD 5: GSTR-2A (Quarter 1) */}
                <div style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <div style={{
                    backgroundColor: '#0E3867',
                    color: '#FFFFFF',
                    padding: '16px 14px',
                    textAlign: 'center',
                    minHeight: '74px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                      Auto Drafted details (For view only)
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                      GSTR-2A
                    </div>
                  </div>

                  <div style={{
                    padding: '24px 18px 22px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1
                  }}>
                    <div style={{ height: '20px', marginBottom: '20px' }}></div>

                    <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr2a', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                        style={{
                          backgroundColor: '#204982',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '7px 24px',
                          fontSize: '12px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          letterSpacing: '0.3px',
                          transition: 'background-color 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                      >
                        VIEW
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr2a_download', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                        style={{
                          backgroundColor: '#204982',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '7px 20px',
                          fontSize: '12px',
                          fontWeight: 700,
                          borderRadius: '2px',
                          cursor: 'pointer',
                          letterSpacing: '0.3px',
                          transition: 'background-color 0.15s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                      >
                        DOWNLOAD
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div>
                {/* Standard / Other Quarters Layout */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: isQuarter3 ? 'repeat(3, 1fr)' : 'repeat(auto-fit, minmax(340px, 1fr))',
                  gap: '22px',
                  marginBottom: isQuarter3 ? '10px' : '28px'
                }}>
                  {/* CARD 1: GSTR-1 */}
                  <div style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <div style={{
                      backgroundColor: '#0E3867',
                      color: '#FFFFFF',
                      padding: '16px 14px',
                      textAlign: 'center',
                      minHeight: '74px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}>
                      <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                        Details of outward supplies of goods or services
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                        GSTR-1
                      </div>
                    </div>

                    <div style={{
                      padding: '24px 18px 22px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flex: 1
                    }}>
                      {isGstr1Filed ? (
                        <>
                          <div style={{
                            marginBottom: '20px',
                            textAlign: 'center',
                            fontSize: '13.5px'
                          }}>
                            <span style={{ color: '#000000', fontWeight: 700 }}>Status- </span>
                            <span style={{ color: '#00838F', fontWeight: 700 }}>Filed</span>
                          </div>

                          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr1', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                              style={{
                                backgroundColor: '#204982',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '7px 24px',
                                fontSize: '12px',
                                fontWeight: 700,
                                borderRadius: '2px',
                                cursor: 'pointer',
                                letterSpacing: '0.3px',
                                transition: 'background-color 0.15s ease'
                              }}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                            >
                              VIEW
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr1_download', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                              style={{
                                backgroundColor: '#204982',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '7px 20px',
                                fontSize: '12px',
                                fontWeight: 700,
                                borderRadius: '2px',
                                cursor: 'pointer',
                                letterSpacing: '0.3px',
                                transition: 'background-color 0.15s ease'
                              }}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                            >
                              DOWNLOAD
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div style={{
                            color: '#00838F',
                            fontWeight: 700,
                            fontSize: '13.5px',
                            marginBottom: '20px',
                            textAlign: 'center'
                          }}>
                            Due Date -&nbsp; {getDueDate('gstr1')}
                          </div>

                          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr1', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                              style={{
                                backgroundColor: '#204982',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '7px 18px',
                                fontSize: '12px',
                                fontWeight: 700,
                                borderRadius: '2px',
                                cursor: 'pointer',
                                letterSpacing: '0.3px',
                                transition: 'background-color 0.15s ease'
                              }}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                            >
                              PREPARE ONLINE
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (onSelectReturnTab) {
                                  onSelectReturnTab('gstr1_download', { period: selectedPeriod, financialYear, quarter: selectedQuarter, initialTab: 'upload' });
                                } else {
                                  setOfflineReturnType('GSTR-1');
                                  setShowOfflineModal(true);
                                }
                              }}
                              style={{
                                backgroundColor: '#204982',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '7px 18px',
                                fontSize: '12px',
                                fontWeight: 700,
                                borderRadius: '2px',
                                cursor: 'pointer',
                                letterSpacing: '0.3px',
                                transition: 'background-color 0.15s ease'
                              }}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                            >
                              PREPARE OFFLINE
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* CARD 2: GSTR-2B */}
                  <div style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <div style={{
                      backgroundColor: '#0E3867',
                      color: '#FFFFFF',
                      padding: '16px 14px',
                      textAlign: 'center',
                      minHeight: '74px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}>
                      <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                        Auto - drafted ITC Statement for the month
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                        GSTR-2B
                      </div>
                    </div>

                    <div style={{
                      padding: '24px 18px 22px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flex: 1
                    }}>
                      <div style={{ height: '20px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {isGstr3bFiledStatus && (
                          <span style={{ color: '#DC2626', fontWeight: 700, fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <Lock size={12} color="#DC2626" /> Locked (3B Filed)
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr2b', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                          style={{
                            backgroundColor: '#204982',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '7px 24px',
                            fontSize: '12px',
                            fontWeight: 700,
                            borderRadius: '2px',
                            cursor: 'pointer',
                            letterSpacing: '0.3px',
                            transition: 'background-color 0.15s ease'
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                        >
                          VIEW
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr2b_download', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                          style={{
                            backgroundColor: '#204982',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '7px 24px',
                            fontSize: '12px',
                            fontWeight: 700,
                            borderRadius: '2px',
                            cursor: 'pointer',
                            letterSpacing: '0.3px',
                            transition: 'background-color 0.15s ease'
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                        >
                          DOWNLOAD
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* CARD 3: GSTR-2A */}
                  <div style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '2px',
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <div style={{
                      backgroundColor: '#0E3867',
                      color: '#FFFFFF',
                      padding: '16px 14px',
                      textAlign: 'center',
                      minHeight: '74px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}>
                      <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                        Auto Drafted details (For view only)
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                        GSTR-2A
                      </div>
                    </div>

                    <div style={{
                      padding: '24px 18px 22px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flex: 1
                    }}>
                      <div style={{ height: '20px', marginBottom: '20px' }}></div>

                      <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr2a', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                          style={{
                            backgroundColor: '#204982',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '7px 24px',
                            fontSize: '12px',
                            fontWeight: 700,
                            borderRadius: '2px',
                            cursor: 'pointer',
                            letterSpacing: '0.3px',
                            transition: 'background-color 0.15s ease'
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                        >
                          VIEW
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr2a_download', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                          style={{
                            backgroundColor: '#204982',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '7px 24px',
                            fontSize: '12px',
                            fontWeight: 700,
                            borderRadius: '2px',
                            cursor: 'pointer',
                            letterSpacing: '0.3px',
                            transition: 'background-color 0.15s ease'
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                        >
                          DOWNLOAD
                        </button>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Row 2: GSTR-3B & IMS (Hidden for Quarter 3) */}
                {!isQuarter3 && (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
                    gap: '22px'
                  }}>
                    {/* CARD 4: GSTR-3B */}
                    <div style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      overflow: 'hidden',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      <div style={{
                        backgroundColor: '#0E3867',
                        color: '#FFFFFF',
                        padding: '16px 14px',
                        textAlign: 'center',
                        minHeight: '74px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}>
                        <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                          Monthly Return
                        </div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                          GSTR-3B
                        </div>
                      </div>

                      <div style={{
                        padding: '24px 18px 22px 18px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flex: 1
                      }}>
                        {isGstr3bFiledStatus ? (
                          <>
                            <div style={{
                              marginBottom: '20px',
                              textAlign: 'center',
                              fontSize: '13.5px'
                            }}>
                              <span style={{ color: '#000000', fontWeight: 700 }}>Status- </span>
                              <span style={{ color: '#00838F', fontWeight: 700 }}>Filed</span>
                            </div>

                            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr3b', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                                style={{
                                  backgroundColor: '#204982',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '7px 18px',
                                  fontSize: '12px',
                                  fontWeight: 700,
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  letterSpacing: '0.3px',
                                  transition: 'background-color 0.15s ease'
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                              >
                                VIEW GSTR3B
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadFile('GSTR-3B')}
                                style={{
                                  backgroundColor: '#204982',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '7px 20px',
                                  fontSize: '12px',
                                  fontWeight: 700,
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  letterSpacing: '0.3px',
                                  transition: 'background-color 0.15s ease'
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                              >
                                DOWNLOAD
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div style={{
                              color: '#00838F',
                              fontWeight: 700,
                              fontSize: '13.5px',
                              marginBottom: '20px',
                              textAlign: 'center'
                            }}>
                              Due Date -&nbsp; {getDueDate('gstr3b')}
                            </div>

                            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                onClick={() => onSelectReturnTab ? onSelectReturnTab('gstr3b', { period: selectedPeriod, financialYear, quarter: selectedQuarter }) : null}
                                style={{
                                  backgroundColor: '#204982',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '7px 18px',
                                  fontSize: '12px',
                                  fontWeight: 700,
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  letterSpacing: '0.3px'
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                              >
                                PREPARE ONLINE
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (onSelectReturnTab) {
                                    onSelectReturnTab('gstr3b_offline', { period: selectedPeriod, financialYear, quarter: selectedQuarter });
                                  } else {
                                    setOfflineReturnType('GSTR-3B');
                                    setShowOfflineModal(true);
                                  }
                                }}
                                style={{
                                  backgroundColor: '#204982',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '7px 18px',
                                  fontSize: '12px',
                                  fontWeight: 700,
                                  borderRadius: '2px',
                                  cursor: 'pointer',
                                  letterSpacing: '0.3px'
                                }}
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                              >
                                PREPARE OFFLINE
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* CARD 5: IMS */}
                    <div style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      overflow: 'hidden',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      <div style={{
                        backgroundColor: '#0E3867',
                        color: '#FFFFFF',
                        padding: '16px 14px',
                        textAlign: 'center',
                        minHeight: '74px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}>
                        <div style={{ fontSize: '14.5px', fontWeight: 700, lineHeight: 1.35 }}>
                          Invoice Management System (IMS)
                        </div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, marginTop: '3px' }}>
                          Action on Inward Supplies
                        </div>
                      </div>

                      <div style={{
                        padding: '24px 18px 22px 18px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flex: 1
                      }}>
                        <div style={{ height: '20px', marginBottom: '20px' }}></div>

                        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
                          <button
                            type="button"
                            onClick={() => onSelectReturnTab ? onSelectReturnTab('ims') : null}
                            style={{
                              backgroundColor: '#204982',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '7px 24px',
                              fontSize: '12px',
                              fontWeight: 700,
                              borderRadius: '2px',
                              cursor: 'pointer',
                              letterSpacing: '0.3px'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
                          >
                            VIEW IMS DASHBOARD
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* RESET BUTTON DOWN TO ALL RETURN CARDS */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginTop: '32px',
              paddingTop: '22px',
              borderTop: '1px solid #CBD5E1'
            }}>
              {resetNotice && (
                <div style={{
                  backgroundColor: '#EFF6FF',
                  border: '1px solid #93C5FD',
                  color: '#1D4ED8',
                  padding: '9px 18px',
                  borderRadius: '3px',
                  fontSize: '13px',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <CheckCircle size={16} color="#1D4ED8" />
                  <span style={{ fontWeight: 600 }}>{resetNotice}</span>
                </div>
              )}

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  id="resetGstr1Btn"
                  onClick={handleResetGstr1}
                  disabled={isResetting}
                  style={{
                    backgroundColor: isResetting ? '#94A3B8' : '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 26px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isResetting ? 'not-allowed' : 'pointer',
                    letterSpacing: '0.4px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isResetting) e.target.style.backgroundColor = '#163661';
                  }}
                  onMouseLeave={(e) => {
                    if (!isResetting) e.target.style.backgroundColor = '#204982';
                  }}
                >
                  Reset- GSTR1
                </button>

                <button
                  type="button"
                  id="resetGstr2bBtn"
                  onClick={handleResetGstr2b}
                  disabled={isResetting}
                  style={{
                    backgroundColor: isResetting ? '#94A3B8' : '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 26px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isResetting ? 'not-allowed' : 'pointer',
                    letterSpacing: '0.4px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isResetting) e.target.style.backgroundColor = '#163661';
                  }}
                  onMouseLeave={(e) => {
                    if (!isResetting) e.target.style.backgroundColor = '#204982';
                  }}
                >
                  Reset-2b
                </button>

                <button
                  type="button"
                  id="resetGstr3bBtn"
                  onClick={handleResetGstr3b}
                  disabled={isResetting}
                  style={{
                    backgroundColor: isResetting ? '#94A3B8' : '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 26px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isResetting ? 'not-allowed' : 'pointer',
                    letterSpacing: '0.4px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isResetting) e.target.style.backgroundColor = '#163661';
                  }}
                  onMouseLeave={(e) => {
                    if (!isResetting) e.target.style.backgroundColor = '#204982';
                  }}
                >
                  Reset-3b
                </button>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* OFFLINE PREPARATION MODAL */}
      {showOfflineModal && (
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
            overflow: 'hidden',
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
                Upload Offline JSON File - {offlineReturnType}
              </h3>
              <button
                onClick={() => setShowOfflineModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px 22px' }}>
              <div style={{
                border: '2px dashed #CBD5E1',
                borderRadius: '4px',
                padding: '30px 20px',
                textAlign: 'center',
                backgroundColor: '#F8FAFC',
                marginBottom: '20px'
              }}>
                <Upload size={36} color="#204982" style={{ margin: '0 auto 10px auto' }} />
                <p style={{ fontSize: '13.5px', color: '#1E293B', fontWeight: 600, margin: '0 0 6px 0' }}>
                  Choose JSON file generated from GST Offline Tool
                </p>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  File size should not exceed 5MB. Only .json format is supported.
                </p>
                <input 
                  type="file" 
                  accept=".json"
                  style={{ marginTop: '16px', fontSize: '12px' }}
                  onChange={() => {
                    alert(`${offlineReturnType} JSON file processed successfully! Data updated in workspace.`);
                    setShowOfflineModal(false);
                    if (offlineReturnType === 'GSTR-1' && onSelectReturnTab) onSelectReturnTab('gstr1');
                    if (offlineReturnType === 'GSTR-3B' && onSelectReturnTab) onSelectReturnTab('gstr3b');
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowOfflineModal(false)}
                  style={{
                    backgroundColor: '#E2E8F0',
                    color: '#334155',
                    border: 'none',
                    padding: '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GSTR-1A AMENDMENT PREPARATION MODAL */}
      {showGstr1aModal && (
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
            maxWidth: '540px',
            overflow: 'hidden',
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
                Form GSTR-1A - Amendment of Outward Supplies
              </h3>
              <button
                onClick={() => setShowGstr1aModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '24px 22px' }}>
              <p style={{ fontSize: '13.5px', color: '#1E293B', lineHeight: 1.5, margin: '0 0 16px 0' }}>
                <strong>GSTR-1A</strong> provides taxpayers the facility to amend outward supplies or declare any missed supplies of current tax period (<strong>{selectedPeriod} {financialYear}</strong>) after the filing of Form GSTR-1 and before the filing of Form GSTR-3B.
              </p>
              <div style={{
                backgroundColor: '#F0F9FF',
                border: '1px solid #BAE6FD',
                padding: '12px 14px',
                borderRadius: '3px',
                fontSize: '12.5px',
                color: '#0369A1',
                marginBottom: '20px'
              }}>
                Status: Form GSTR-1 for {selectedPeriod} {financialYear} is already filed. You can proceed to add any amendment or additional invoices for reconciliation.
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowGstr1aModal(false)}
                  style={{
                    backgroundColor: '#E2E8F0',
                    color: '#334155',
                    border: 'none',
                    padding: '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CLOSE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowGstr1aModal(false);
                    if (onSelectReturnTab) onSelectReturnTab('gstr1', { period: selectedPeriod, financialYear, isAmendment: true });
                  }}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  PROCEED TO AMEND
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
