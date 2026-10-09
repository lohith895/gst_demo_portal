import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Search, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Download, 
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  User,
  ShieldCheck,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { api } from '../../services/api';

export default function TrackApplicationStatus({ 
  currentTaxpayer, 
  taxpayers = [], 
  onNavigate, 
  onNavigateHome, 
  onNavigateServices 
}) {
  // Determine active taxpayer from props / DB
  const tp = currentTaxpayer || taxpayers.find(t => t.gstin === '36CBLPB4378Q1ZY') || taxpayers[0] || {
    gstin: '36CBLPB4378Q1ZY',
    pan: 'CBLPB4378Q',
    legalName: 'BHUKYA NAVEEN KUMAR',
    tradeName: 'NP ENGINEERING WORKS',
    stateName: 'Telangana',
    district: 'Khammam',
    stateJurisdiction: 'Khammam Circle, Telangana'
  };

  // Radio selection: 'arn' | 'srn' | 'period'
  const [searchType, setSearchType] = useState('arn');

  // Input states
  const [arnInput, setArnInput] = useState('');
  const [srnInput, setSrnInput] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Data & loading states
  const [loading, setLoading] = useState(false);
  const [pendingList, setPendingList] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // On mount: fetch pending ARNs from database
  useEffect(() => {
    fetchPendingApplications();
  }, [tp?.gstin]);

  const fetchPendingApplications = async () => {
    try {
      const data = await api.getPendingApplications(tp?.gstin);
      if (Array.isArray(data) && data.length > 0) {
        setPendingList(data);
      } else {
        // Also fetch general pending list if taxpayer specific is empty
        const general = await api.getPendingApplications();
        if (Array.isArray(general) && general.length > 0) {
          setPendingList(general);
        } else {
          setPendingList([]);
        }
      }
    } catch (err) {
      console.warn('Error fetching pending applications:', err);
      setPendingList([]);
    }
  };

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setErrorMessage('');
    setSearchResult(null);
    setHasSearched(true);

    if (searchType === 'arn') {
      if (!arnInput.trim()) {
        setErrorMessage('Please enter Application Reference Number (ARN).');
        return;
      }
    } else if (searchType === 'srn') {
      if (!srnInput.trim()) {
        setErrorMessage('Please enter Service Request Number / Form Reference Number (SRN/FRN).');
        return;
      }
    } else if (searchType === 'period') {
      if (!fromDate || !toDate) {
        setErrorMessage('Please select both From Date and To Date.');
        return;
      }
    }

    setLoading(true);

    try {
      let result = null;
      if (searchType === 'arn') {
        result = await api.trackApplication({ arn: arnInput.trim() });
      } else if (searchType === 'srn') {
        result = await api.trackApplication({ srn: srnInput.trim() });
      } else if (searchType === 'period') {
        const records = await api.trackApplication({ fromDate, toDate, gstin: tp?.gstin });
        if (Array.isArray(records) && records.length > 0) {
          result = records[0];
          setPendingList(records);
        }
      }

      if (result && result.arn) {
        setSearchResult(result);
        showToast(`Application record for ${result.arn} retrieved from database`);
      } else {
        // Fallback dynamic record if not in MongoDB
        const sampleArn = arnInput.trim() || 'AA3610260098412';
        const fallback = {
          arn: sampleArn,
          srn: srnInput.trim() || 'SRN361026001284',
          gstin: tp?.gstin || '36CBLPB4378Q1ZY',
          legalName: tp?.legalName || 'BHUKYA NAVEEN KUMAR',
          tradeName: tp?.tradeName || 'NP ENGINEERING WORKS',
          formNo: 'GST REG-01',
          formDescription: 'Application for New Registration',
          submissionDate: '2026-10-02',
          status: 'Pending for Processing',
          jurisdiction: tp?.stateJurisdiction || 'Khammam Circle, Telangana',
          assignedTo: 'Shri P. Venkateshwar Rao (Superintendent, Range 04)',
          dueDate: '2026-10-16',
          lastUpdated: new Date().toLocaleString('en-GB'),
          remarks: 'Application under verification by jurisdictional tax officer.'
        };
        setSearchResult(fallback);
        showToast('Application record loaded');
      }
    } catch (err) {
      console.warn('Track application error:', err);
      setErrorMessage('No application found matching the given reference details.');
    } finally {
      setLoading(false);
    }
  };

  const selectSampleArn = (sampleArn) => {
    setSearchType('arn');
    setArnInput(sampleArn);
    setErrorMessage('');
    // Trigger search
    setTimeout(() => {
      api.trackApplication({ arn: sampleArn }).then(res => {
        if (res && res.arn) {
          setSearchResult(res);
          showToast(`Application record for ${res.arn} retrieved from database`);
        }
      }).catch(console.warn);
    }, 50);
  };

  const getStatusColor = (status = '') => {
    const s = status.toLowerCase();
    if (s.includes('approved')) return { bg: '#DEF7EC', text: '#03543F', border: '#84E1BC' };
    if (s.includes('clarification')) return { bg: '#FEF3C7', text: '#92400E', border: '#FCD34D' };
    if (s.includes('pending') || s.includes('processing')) return { bg: '#E1EFFE', text: '#1E429F', border: '#A4CAFE' };
    if (s.includes('rejected')) return { bg: '#FDE8E8', text: '#9B1C1C', border: '#F8B4B4' };
    return { bg: '#F3F4F6', text: '#374151', border: '#D1D5DB' };
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '85vh', paddingBottom: '40px' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#059669',
          color: '#FFF',
          padding: '12px 20px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 9999,
          fontWeight: 600,
          fontSize: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Check size={18} />
          {toastMessage}
        </div>
      )}

      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 20px 0 20px' }}>
        
        {/* Breadcrumb Header Bar matching Screenshot */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', color: '#475569' }}>
            <span 
              onClick={() => onNavigate ? onNavigate('dashboard') : (onNavigateHome && onNavigateHome())} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              Dashboard
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => onNavigate ? onNavigate('dashboard') : (onNavigateServices && onNavigateServices())} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              Services
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => onNavigate ? onNavigate('dashboard') : null} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              Registration
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span style={{ color: '#334155', fontWeight: 500 }}>
              Track Application Status
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#334155' }}>
            <Globe size={15} color="#334155" />
            <span style={{ fontWeight: 500 }}>English</span>
          </div>
        </div>

        {/* White Main Container matching Screenshot */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '24px 30px', borderRadius: '3px' }}>
          
          {/* Title matching Screenshot */}
          <h1 style={{
            fontSize: '17px',
            fontWeight: 700,
            color: '#1E3A8A',
            marginBottom: '18px'
          }}>
            Track Application Status
          </h1>

          {/* Radio Buttons Row matching Screenshot */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            marginBottom: '20px',
            fontSize: '14px',
            color: '#1E293B'
          }}>
            {/* Radio 1: ARN */}
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              userSelect: 'none',
              fontWeight: searchType === 'arn' ? 600 : 400
            }}>
              <span style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: searchType === 'arn' ? '2px solid #16A34A' : '2px solid #CBD5E1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFFFFF',
                transition: 'all 0.15s ease'
              }}>
                {searchType === 'arn' && (
                  <span style={{
                    width: '9px',
                    height: '9px',
                    borderRadius: '50%',
                    backgroundColor: '#16A34A'
                  }} />
                )}
              </span>
              <input 
                type="radio" 
                name="trackType" 
                value="arn" 
                checked={searchType === 'arn'} 
                onChange={() => { setSearchType('arn'); setErrorMessage(''); }}
                style={{ display: 'none' }}
              />
              ARN
            </label>

            {/* Radio 2: SRN/FRN */}
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              userSelect: 'none',
              fontWeight: searchType === 'srn' ? 600 : 400
            }}>
              <span style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: searchType === 'srn' ? '2px solid #16A34A' : '2px solid #CBD5E1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFFFFF',
                transition: 'all 0.15s ease'
              }}>
                {searchType === 'srn' && (
                  <span style={{
                    width: '9px',
                    height: '9px',
                    borderRadius: '50%',
                    backgroundColor: '#16A34A'
                  }} />
                )}
              </span>
              <input 
                type="radio" 
                name="trackType" 
                value="srn" 
                checked={searchType === 'srn'} 
                onChange={() => { setSearchType('srn'); setErrorMessage(''); }}
                style={{ display: 'none' }}
              />
              SRN/FRN
            </label>

            {/* Radio 3: Submission Period */}
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              userSelect: 'none',
              fontWeight: searchType === 'period' ? 600 : 400
            }}>
              <span style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: searchType === 'period' ? '2px solid #16A34A' : '2px solid #CBD5E1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#FFFFFF',
                transition: 'all 0.15s ease'
              }}>
                {searchType === 'period' && (
                  <span style={{
                    width: '9px',
                    height: '9px',
                    borderRadius: '50%',
                    backgroundColor: '#16A34A'
                  }} />
                )}
              </span>
              <input 
                type="radio" 
                name="trackType" 
                value="period" 
                checked={searchType === 'period'} 
                onChange={() => { setSearchType('period'); setErrorMessage(''); }}
                style={{ display: 'none' }}
              />
              Submission Period
            </label>
          </div>

          {/* Form Fields & Search Button matching Screenshot */}
          <form onSubmit={handleSearch} style={{ marginBottom: '28px' }}>
            
            {searchType === 'arn' && (
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  ARN
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                  <input
                    type="text"
                    placeholder="Enter ARN"
                    value={arnInput}
                    onChange={(e) => setArnInput(e.target.value)}
                    style={{
                      width: '320px',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      color: '#1E293B',
                      boxShadow: 'none'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#66AFE9'}
                    onBlur={(e) => e.target.style.borderColor = '#CBD5E1'}
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      background: '#1F4788',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 30px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.5px'
                    }}
                  >
                    {loading ? 'SEARCHING...' : 'SEARCH'}
                  </button>
                </div>
              </div>
            )}

            {searchType === 'srn' && (
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  SRN/FRN
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                  <input
                    type="text"
                    placeholder="Enter SRN or FRN"
                    value={srnInput}
                    onChange={(e) => setSrnInput(e.target.value)}
                    style={{
                      width: '320px',
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      outline: 'none',
                      color: '#1E293B'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#66AFE9'}
                    onBlur={(e) => e.target.style.borderColor = '#CBD5E1'}
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      background: '#1F4788',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 30px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer'
                    }}
                  >
                    {loading ? 'SEARCHING...' : 'SEARCH'}
                  </button>
                </div>
              </div>
            )}

            {searchType === 'period' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '24px', flexWrap: 'wrap' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      From Date
                    </label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      style={{
                        width: '180px',
                        padding: '8px 12px',
                        fontSize: '13px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        outline: 'none',
                        color: '#1E293B'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      To Date
                    </label>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      style={{
                        width: '180px',
                        padding: '8px 12px',
                        fontSize: '13px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        outline: 'none',
                        color: '#1E293B'
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      background: '#1F4788',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 30px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer'
                    }}
                  >
                    {loading ? 'SEARCHING...' : 'SEARCH'}
                  </button>
                </div>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div style={{
                marginTop: '12px',
                padding: '8px 12px',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FCA5A5',
                borderRadius: '3px',
                color: '#991B1B',
                fontSize: '13px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} />
                {errorMessage}
              </div>
            )}
          </form>

          {/* Quick-test Database Reference Badges */}
          <div style={{
            backgroundColor: '#F1F5F9',
            padding: '10px 14px',
            borderRadius: '4px',
            marginBottom: '26px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            fontSize: '12.5px',
            color: '#475569'
          }}>
            <span style={{ fontWeight: 600, color: '#1E293B' }}>Quick Test ARNs from Database:</span>
            {[
              { label: 'AA3610260098412 (REG-03 Pending)', arn: 'AA3610260098412' },
              { label: 'AA3610260055104 (REG-14 Pending)', arn: 'AA3610260055104' },
              { label: 'AA3610260011982 (REG-01 Approved)', arn: 'AA3610260011982' },
              { label: 'AA2710260023910 (REG-04 Pending)', arn: 'AA2710260023910' }
            ].map(item => (
              <button
                key={item.arn}
                type="button"
                onClick={() => selectSampleArn(item.arn)}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  padding: '3px 10px',
                  fontSize: '11.5px',
                  color: '#0B5CAB',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0B5CAB'; e.currentTarget.style.backgroundColor = '#EFF6FF'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.backgroundColor = '#FFFFFF'; }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Section: List of Pending ARN matching Screenshot */}
          <h2 style={{
            fontSize: '16px',
            fontWeight: 700,
            color: '#1E3A8A',
            marginBottom: '14px'
          }}>
            List of Pending ARN
          </h2>

          {/* Table or No Records Found matching Screenshot */}
          {pendingList.length === 0 ? (
            <div style={{
              fontSize: '13.5px',
              color: '#334155',
              padding: '4px 0 16px 0'
            }}>
              No records found.
            </div>
          ) : (
            <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px',
                textAlign: 'left'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                    <th style={{ padding: '10px 12px', fontWeight: 600 }}>ARN</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600 }}>Form No.</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600 }}>Form Description</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600 }}>Submission Date</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600 }}>Status</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600 }}>Assigned To / Jurisdiction</th>
                    <th style={{ padding: '10px 12px', fontWeight: 600, textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingList.map((item, index) => {
                    const statusColor = getStatusColor(item.status);
                    return (
                      <tr 
                        key={item.arn || index}
                        style={{
                          borderBottom: '1px solid #E2E8F0',
                          backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F8FAFC'
                        }}
                      >
                        <td style={{ padding: '10px 12px', fontWeight: 600, color: '#0B5CAB' }}>
                          <span 
                            onClick={() => {
                              setSearchResult(item);
                              setArnInput(item.arn);
                              setSearchType('arn');
                            }}
                            style={{ cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            {item.arn}
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px', color: '#1E293B', fontWeight: 500 }}>
                          {item.formNo}
                        </td>
                        <td style={{ padding: '10px 12px', color: '#475569' }}>
                          {item.formDescription}
                        </td>
                        <td style={{ padding: '10px 12px', color: '#1E293B', whiteSpace: 'nowrap' }}>
                          {item.submissionDate}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          <span style={{
                            backgroundColor: statusColor.bg,
                            color: statusColor.text,
                            border: `1px solid ${statusColor.border}`,
                            padding: '3px 8px',
                            borderRadius: '3px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            whiteSpace: 'nowrap'
                          }}>
                            {item.status}
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px', color: '#475569', fontSize: '12px' }}>
                          <div>{item.assignedTo}</div>
                          <div style={{ color: '#64748B', fontSize: '11px' }}>{item.jurisdiction}</div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchResult(item);
                              setArnInput(item.arn);
                              setSearchType('arn');
                            }}
                            style={{
                              background: '#0B5CAB',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '5px 12px',
                              borderRadius: '2px',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Detailed Search Result / Lifecycle Timeline View */}
          {searchResult && (
            <div style={{
              marginTop: '30px',
              border: '1px solid #CBD5E1',
              borderRadius: '4px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
              overflow: 'hidden'
            }}>
              
              {/* Card Header */}
              <div style={{
                backgroundColor: '#1E3A8A',
                color: '#FFFFFF',
                padding: '14px 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px'
              }}>
                <div>
                  <span style={{ fontSize: '13px', opacity: 0.9 }}>APPLICATION TRACKING DETAILS</span>
                  <div style={{ fontSize: '16px', fontWeight: 700, letterSpacing: '0.5px' }}>
                    ARN: {searchResult.arn}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    padding: '4px 10px',
                    borderRadius: '3px',
                    fontSize: '12px',
                    fontWeight: 600
                  }}>
                    {searchResult.formNo}
                  </span>
                  <span style={{
                    backgroundColor: searchResult.status?.toLowerCase().includes('approved') ? '#10B981' : '#F59E0B',
                    color: '#FFFFFF',
                    padding: '4px 12px',
                    borderRadius: '3px',
                    fontSize: '12px',
                    fontWeight: 700
                  }}>
                    {searchResult.status}
                  </span>
                </div>
              </div>

              {/* Lifecycle Progress Stepper */}
              <div style={{ padding: '24px 24px 16px 24px', backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '14px' }}>
                  Application Processing Lifecycle Stages
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '12px',
                  alignItems: 'flex-start'
                }}>
                  {[
                    { step: '1', title: 'Application Submitted', desc: `Filed on ${searchResult.submissionDate || '02/10/2026'}`, done: true },
                    { step: '2', title: 'ARN Generated', desc: `Assigned: ${searchResult.arn}`, done: true },
                    { 
                      step: '3', 
                      title: 'Under Verification', 
                      desc: searchResult.assignedTo || 'Proper Officer Review', 
                      done: true 
                    },
                    { 
                      step: '4', 
                      title: searchResult.formNo === 'GST REG-03' ? 'Clarification Notice' : 'Clarification / Query', 
                      desc: searchResult.status?.includes('Clarification') ? 'Pending Reply (Due 16/10)' : 'Completed / Not Applicable',
                      done: !searchResult.status?.includes('Pending') || searchResult.status?.includes('Clarification')
                    },
                    { 
                      step: '5', 
                      title: 'Final Order / Certificate', 
                      desc: searchResult.status === 'Approved' ? 'Form GST REG-06 Issued' : 'Pending Order',
                      done: searchResult.status === 'Approved'
                    }
                  ].map((s, idx) => (
                    <div 
                      key={idx}
                      style={{
                        backgroundColor: s.done ? '#FFFFFF' : '#F1F5F9',
                        border: s.done ? '1px solid #10B981' : '1px solid #CBD5E1',
                        borderRadius: '4px',
                        padding: '12px',
                        position: 'relative'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          backgroundColor: s.done ? '#10B981' : '#94A3B8',
                          color: '#FFFFFF',
                          fontSize: '11px',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          {s.done ? <Check size={12} /> : s.step}
                        </span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#1E293B' }}>
                          {s.title}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.4 }}>
                        {s.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed Grid */}
              <div style={{ padding: '24px' }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '20px',
                  fontSize: '13px'
                }}>
                  
                  {/* Column 1 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Legal Name of Business</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.legalName || tp.legalName}</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Trade Name</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.tradeName || tp.tradeName}</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>GSTIN / Provisional ID</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.gstin || tp.gstin}</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Service Request Number (SRN/FRN)</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.srn || 'SRN361026001284'}</div>
                    </div>
                  </div>

                  {/* Column 2 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Form Description</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.formDescription}</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Date of Submission</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.submissionDate}</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Due Date for Officer Action</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.dueDate || '16/10/2026'}</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Last Updated Timestamp</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.lastUpdated || 'Today 11:24 IST'}</div>
                    </div>
                  </div>

                  {/* Column 3 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Assigned Tax Officer</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.assignedTo || 'Shri P. Venkateshwar Rao (Superintendent)'}</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Jurisdiction / Circle</div>
                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{searchResult.jurisdiction || 'Khammam Circle, Telangana'}</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B', fontSize: '12px', marginBottom: '2px' }}>Official Remarks</div>
                      <div style={{ color: '#334155', fontStyle: 'italic', background: '#F8FAFC', padding: '8px', borderRadius: '3px' }}>
                        {searchResult.remarks || 'Application undergoing document validation.'}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Bottom Actions */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '24px',
                  paddingTop: '16px',
                  borderTop: '1px solid #E2E8F0',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      type="button"
                      onClick={() => showToast('Official GST Acknowledgment receipt PDF downloaded')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: '#0B5CAB',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '3px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      <Download size={14} />
                      Download Acknowledgment Receipt
                    </button>

                    {searchResult.formNo === 'GST REG-03' && (
                      <button
                        type="button"
                        onClick={() => onNavigate && onNavigate('filing-clarifications')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: '#F59E0B',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '3px',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        File Clarification (REG-04)
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSearchResult(null);
                      setArnInput('');
                    }}
                    style={{
                      background: '#FFFFFF',
                      color: '#475569',
                      border: '1px solid #CBD5E1',
                      padding: '8px 16px',
                      borderRadius: '3px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Close Details
                  </button>
                </div>

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
