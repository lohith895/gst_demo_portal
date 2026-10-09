import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Search, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Upload, 
  Check, 
  Clock, 
  ArrowLeft,
  Download,
  Building2,
  Calendar,
  X
} from 'lucide-react';
import { api } from '../../services/api';

export default function FilingClarificationsModule({ currentTaxpayer, taxpayers = [], onNavigate }) {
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

  // Dual search inputs
  const [noticeRefInput, setNoticeRefInput] = useState('');
  const [arnInput, setArnInput] = useState('');
  const [activeSearchType, setActiveSearchType] = useState('ref'); // 'ref' | 'arn'

  // Search result and reply states
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [loading, setLoading] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [verificationChecked, setVerificationChecked] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Sample database reference numbers based on active taxpayer
  const sampleRefNo = tp.gstin === '36CBLPB4378Q1ZY' ? 'ZA3610260012849' : 'ZA2710260045182';
  const sampleArn = tp.gstin === '36CBLPB4378Q1ZY' ? 'AA3610260098412' : 'AA2710260023910';

  const handleSearch = async (type) => {
    setSearchError('');
    setSubmissionSuccess(null);
    const query = type === 'ref' ? noticeRefInput.trim() : arnInput.trim();

    if (!query) {
      setSearchError(type === 'ref' ? 'Please enter Reference Number of Notice.' : 'Please enter Application Reference Number (ARN).');
      return;
    }

    setLoading(true);

    try {
      let dbNotice = null;
      try {
        dbNotice = await api.searchClarificationNotice(
          type === 'ref' ? { referenceNo: query } : { arn: query }
        );
      } catch (e) {
        console.warn('DB search error:', e);
      }

      if (dbNotice && dbNotice.referenceNo) {
        const matchedTaxpayer = taxpayers.find(t => t.gstin === dbNotice.gstin) || tp;
        const queries = dbNotice.description 
          ? dbNotice.description.split(/\d+\.\s*/).filter(Boolean).map(q => q.trim())
          : [
            'Valid proof of Principal Place of Business (Latest Electricity Bill not older than 2 months or Notarized Rent Agreement) is required.',
            'Please upload Board Resolution / Sole Proprietorship authorization letter for Authorized Signatory with DSC/EVC signatory details.'
          ];

        const formattedNotice = {
          id: dbNotice.id,
          noticeRefNo: dbNotice.referenceNo,
          arn: dbNotice.arn || (type === 'arn' ? query : sampleArn),
          noticeDate: dbNotice.issueDate || '02/10/2026',
          applicationDate: '28/09/2026',
          replyDueDate: dbNotice.replyDueDate || '16/10/2026',
          formType: 'Form GST REG-03',
          formTitle: dbNotice.subject || 'Notice for Seeking Additional Information / Clarification / Documents relating to Application for Registration',
          legalName: matchedTaxpayer.legalName || 'BHUKYA NAVEEN KUMAR',
          tradeName: matchedTaxpayer.tradeName || 'NP ENGINEERING WORKS',
          gstinOrTrn: dbNotice.gstin || matchedTaxpayer.gstin,
          jurisdiction: dbNotice.jurisdiction || matchedTaxpayer.stateJurisdiction || `${matchedTaxpayer.district || 'Khammam'} Circle, ${matchedTaxpayer.stateName || 'Telangana'}`,
          issuingOfficer: dbNotice.officerName || 'Shri P. Venkateshwar Rao (Superintendent, Range 04)',
          queriesRaised: queries.length > 0 ? queries : [dbNotice.description],
          status: dbNotice.status || 'PENDING_REPLY'
        };

        setSearchResult(formattedNotice);
        showToast('Notice retrieved successfully from database');
      } else {
        const matchedGstin = tp.gstin || '36CBLPB4378Q1ZY';
        const dynamicNotice = {
          noticeRefNo: type === 'ref' ? query : sampleRefNo,
          arn: type === 'arn' ? query : sampleArn,
          noticeDate: '02/10/2026',
          applicationDate: '28/09/2026',
          replyDueDate: '16/10/2026',
          formType: 'Form GST REG-03',
          formTitle: 'Notice for Seeking Additional Information / Clarification / Documents relating to Application for Registration',
          legalName: tp.legalName || 'BHUKYA NAVEEN KUMAR',
          tradeName: tp.tradeName || 'NP ENGINEERING WORKS',
          gstinOrTrn: matchedGstin,
          jurisdiction: tp.stateJurisdiction || `${tp.district || 'Khammam'} Circle, ${tp.stateName || 'Telangana'}`,
          issuingOfficer: tp.stateName === 'Telangana' 
            ? 'Shri P. Venkateshwar Rao (Superintendent, Range 04)' 
            : 'Smt. Anjali S. Deshmukh (State Tax Officer, LTU-1)',
          queriesRaised: [
            'Valid proof of Principal Place of Business (Latest Electricity Bill not older than 2 months or Notarized Rent Agreement) is required.',
            'Please upload Board Resolution / Sole Proprietorship authorization letter for Authorized Signatory with DSC/EVC signatory details.'
          ],
          status: 'PENDING_REPLY'
        };

        setSearchResult(dynamicNotice);
        showToast('Notice retrieved successfully');
      }
    } catch (err) {
      console.error(err);
      setSearchError('Error retrieving notice. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const newFiles = files.map(f => ({
        name: f.name,
        size: (f.size / 1024).toFixed(1) + ' KB',
        date: new Date().toLocaleDateString('en-GB')
      }));
      setUploadedFiles(prev => [...prev, ...newFiles]);
      showToast(`${files.length} document(s) uploaded successfully`);
    }
  };

  const handleRemoveFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) {
      alert('Please enter clarification explanation in the response field.');
      return;
    }
    if (!verificationChecked) {
      alert('Please check the verification declaration checkbox before submitting.');
      return;
    }

    try {
      if (searchResult && searchResult.id) {
        await api.replyNotice(searchResult.id, replyText);
      }
    } catch (e) {
      console.warn('Error updating notice in DB:', e);
    }

    const ackArn = 'AA' + (tp.stateCode || '36') + '102600' + Math.floor(10000 + Math.random() * 90000);
    const submissionData = {
      acknowledgmentArn: ackArn,
      submissionDate: new Date().toLocaleDateString('en-GB'),
      submissionTime: new Date().toLocaleTimeString('en-GB'),
      replyText,
      filesCount: uploadedFiles.length,
      signatory: tp.legalName,
      status: 'CLARIFICATION_FILED'
    };

    setSubmissionSuccess(submissionData);
    setSearchResult(prev => ({ ...prev, status: 'REPLIED' }));
    showToast('Clarification (Form GST REG-04) filed successfully!');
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
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              Dashboard
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              Services
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              Registration
            </span>
            <span style={{ margin: '0 6px', color: '#94A3B8' }}>›</span>
            <span style={{ color: '#334155', fontWeight: 500 }}>
              Application for Filing Clarifications
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#334155' }}>
            <Globe size={15} color="#334155" />
            <span style={{ fontWeight: 500 }}>English</span>
          </div>
        </div>

        {/* White Main Container matching Screenshot */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '24px 30px', borderRadius: '3px' }}>
          
          {/* Top Row: Note on left/center + Mandatory indicator on right */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            
            {/* Note banner matching Screenshot */}
            <div style={{
              backgroundColor: '#FEF9C3',
              border: '1px solid #FEF08A',
              padding: '12px 18px',
              borderRadius: '2px',
              fontSize: '13px',
              color: '#713F12',
              lineHeight: 1.5,
              maxWidth: '820px',
              flex: 1
            }}>
              <strong style={{ fontWeight: 700 }}>NOTE:</strong> Please use Reference Number of Notice or Application Reference Number as applicable to reply to Show Cause Notice
            </div>

            {/* Mandatory indicator matching Screenshot */}
            <div style={{ fontSize: '13px', color: '#334155', whiteSpace: 'nowrap' }}>
              <span style={{ color: '#E02020', fontWeight: 'bold', marginRight: '4px' }}>•</span>indicates mandatory fields
            </div>

          </div>

          {/* Section Heading matching Screenshot */}
          <h2 style={{
            fontSize: '17px',
            fontWeight: 700,
            color: '#1E3A8A',
            marginBottom: '8px'
          }}>
            Application for Filing Clarification
          </h2>

          {/* Thin horizontal divider */}
          <div style={{ height: '1px', background: '#E2E8F0', width: '100%', marginBottom: '22px' }} />

          {/* Dual Search Controls Row matching Screenshot */}
          <div style={{
            backgroundColor: '#F8FAFC',
            border: '1px solid #E2E8F0',
            padding: '24px 28px',
            borderRadius: '3px',
            marginBottom: '20px'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'flex-end',
              columnGap: '28px',
              rowGap: '16px'
            }}>
              
              {/* Option 1: Reference Number of Notice • */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Reference Number of Notice <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                </label>
                <div style={{ display: 'flex' }}>
                  <input
                    type="text"
                    placeholder="Enter Reference Number of Notice"
                    value={noticeRefInput}
                    onChange={(e) => {
                      setNoticeRefInput(e.target.value);
                      setActiveSearchType('ref');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSearch('ref');
                    }}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: '1px solid #66AFE9',
                      borderRight: 'none',
                      borderRadius: '2px 0 0 2px',
                      outline: 'none',
                      color: '#1E293B',
                      boxShadow: '0 0 5px rgba(102, 175, 233, 0.4)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleSearch('ref')}
                    disabled={loading}
                    style={{
                      background: '#1E4085',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 24px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '0 2px 2px 0',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    SEARCH
                  </button>
                </div>
              </div>

              {/* Center Divider: OR */}
              <div style={{
                fontSize: '14px',
                fontWeight: 700,
                color: '#475569',
                paddingBottom: '10px',
                userSelect: 'none'
              }}>
                OR
              </div>

              {/* Option 2: Application Reference Number(ARN) • */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Application Reference Number(ARN) <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                </label>
                <div style={{ display: 'flex' }}>
                  <input
                    type="text"
                    placeholder="Enter ARN"
                    value={arnInput}
                    onChange={(e) => {
                      setArnInput(e.target.value);
                      setActiveSearchType('arn');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSearch('arn');
                    }}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontSize: '13px',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      borderRadius: '2px 0 0 2px',
                      outline: 'none',
                      color: '#1E293B'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleSearch('arn')}
                    disabled={loading}
                    style={{
                      background: '#1E4085',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '8px 24px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '0 2px 2px 0',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    SEARCH
                  </button>
                </div>
              </div>

            </div>

            {/* Quick Auto-Fill Helpers */}
            <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', fontSize: '12px', color: '#64748B' }}>
              <span>Database Sample Notices:</span>
              <button
                type="button"
                onClick={() => {
                  setNoticeRefInput(sampleRefNo);
                  setArnInput('');
                  setTimeout(() => handleSearch('ref'), 50);
                }}
                style={{
                  background: '#EEF2FF',
                  border: '1px solid #C7D2FE',
                  color: '#1E4085',
                  padding: '3px 10px',
                  borderRadius: '3px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Ref No: {sampleRefNo}
              </button>
              <button
                type="button"
                onClick={() => {
                  setArnInput(sampleArn);
                  setNoticeRefInput('');
                  setTimeout(() => handleSearch('arn'), 50);
                }}
                style={{
                  background: '#EEF2FF',
                  border: '1px solid #C7D2FE',
                  color: '#1E4085',
                  padding: '3px 10px',
                  borderRadius: '3px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                ARN: {sampleArn}
              </button>
            </div>

            {searchError && (
              <div style={{ color: '#DC2626', fontSize: '13px', marginTop: '12px', fontWeight: 500 }}>
                {searchError}
              </div>
            )}
          </div>

          {/* Submission Success Box */}
          {submissionSuccess && (
            <div style={{
              background: '#F0FDF4',
              border: '1px solid #86EFAC',
              borderRadius: '3px',
              padding: '20px 24px',
              marginBottom: '26px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#166534', marginBottom: '10px' }}>
                <CheckCircle2 size={22} color="#166534" />
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0 }}>
                  Application for Clarification Submitted Successfully (Form GST REG-04)
                </h3>
              </div>
              <p style={{ fontSize: '13px', color: '#15803D', lineHeight: 1.5, marginBottom: '12px' }}>
                Your reply to the Show Cause Notice has been officially recorded in the GST System. The jurisdictional proper officer will review your clarification and uploaded documents.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', background: '#FFFFFF', padding: '12px 16px', borderRadius: '3px', border: '1px solid #DCFCE7', fontSize: '13px' }}>
                <div><strong>Acknowledgment ARN:</strong> <span style={{ color: '#1E4085', fontWeight: 800 }}>{submissionSuccess.acknowledgmentArn}</span></div>
                <div><strong>Submission Date:</strong> {submissionSuccess.submissionDate} {submissionSuccess.submissionTime}</div>
                <div><strong>Authorized Signatory:</strong> {submissionSuccess.signatory}</div>
              </div>
            </div>
          )}

          {/* Search Result: Show Cause Notice & Form GST REG-04 Reply Form */}
          {searchResult && (
            <div style={{ border: '1px solid #CBD5E1', borderRadius: '3px', overflow: 'hidden' }}>
              
              {/* Notice Header Banner */}
              <div style={{ background: '#1E4085', color: '#FFFFFF', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700 }}>
                    {searchResult.formType} - {searchResult.formTitle}
                  </div>
                  <div style={{ fontSize: '12px', opacity: 0.9, marginTop: '2px' }}>
                    Notice Reference No: {searchResult.noticeRefNo} | ARN: {searchResult.arn}
                  </div>
                </div>
                <span style={{
                  background: searchResult.status === 'REPLIED' ? '#16A34A' : '#DC2626',
                  color: '#FFFFFF',
                  padding: '4px 10px',
                  borderRadius: '3px',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.5px'
                }}>
                  {searchResult.status === 'REPLIED' ? 'CLARIFICATION FILED' : 'REPLY PENDING'}
                </span>
              </div>

              {/* Notice Details Grid from Database */}
              <div style={{ padding: '20px 24px', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', fontSize: '13px' }}>
                  <div>
                    <div style={{ color: '#64748B', marginBottom: '2px' }}>Legal Name of Business</div>
                    <div style={{ fontWeight: 800, color: '#0F172A', textTransform: 'uppercase' }}>{searchResult.legalName}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', marginBottom: '2px' }}>Trade Name</div>
                    <div style={{ fontWeight: 800, color: '#0F172A', textTransform: 'uppercase' }}>{searchResult.tradeName}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', marginBottom: '2px' }}>GSTIN / TRN</div>
                    <div style={{ fontWeight: 800, color: '#0F172A' }}>{searchResult.gstinOrTrn}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', marginBottom: '2px' }}>Date of Issue of Notice</div>
                    <div style={{ fontWeight: 700, color: '#0F172A' }}>{searchResult.noticeDate}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', marginBottom: '2px' }}>Last Date to Reply</div>
                    <div style={{ fontWeight: 700, color: '#DC2626' }}>{searchResult.replyDueDate}</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B', marginBottom: '2px' }}>Issuing Officer & Jurisdiction</div>
                    <div style={{ fontWeight: 700, color: '#0F172A' }}>{searchResult.issuingOfficer}</div>
                  </div>
                </div>

                {/* Queries Raised by Proper Officer */}
                <div style={{
                  marginTop: '18px',
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  padding: '14px 18px',
                  borderRadius: '3px'
                }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#991B1B', marginBottom: '8px' }}>
                    Specific Queries / Grounds Raised by Proper Officer:
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', color: '#7F1D1D', lineHeight: 1.6 }}>
                    {searchResult.queriesRaised.map((q, idx) => (
                      <li key={idx} style={{ marginBottom: '4px' }}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Form GST REG-04 Clarification Reply Area */}
              <div style={{ padding: '24px 26px', background: '#FFFFFF' }}>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#1E3A8A', marginBottom: '14px' }}>
                  Filing of Clarification / Reply (Form GST REG-04)
                </h4>

                <form onSubmit={handleSubmitReply}>
                  {/* Clarification Explanation */}
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Clarification / Explanation to Queries <span style={{ color: '#E02020', fontWeight: 'bold' }}>•</span>
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Provide comprehensive point-by-point explanation to the queries raised by the proper officer..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        fontSize: '13px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '2px',
                        outline: 'none',
                        color: '#1E293B',
                        boxSizing: 'border-box'
                      }}
                    />
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px', textAlign: 'right' }}>
                      {replyText.length} / 2000 characters
                    </div>
                  </div>

                  {/* Document Upload */}
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Upload Supporting Documents (Electricity Bill, Rent Agreement, Authorization Proof)
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <label style={{
                        background: '#F1F5F9',
                        border: '1px solid #94A3B8',
                        padding: '8px 16px',
                        borderRadius: '2px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#334155',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <Upload size={14} />
                        Choose File
                        <input
                          type="file"
                          multiple
                          onChange={handleFileUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <span style={{ fontSize: '12px', color: '#64748B' }}>
                        Accepted formats: PDF, JPEG (Max 5MB per file)
                      </span>
                    </div>

                    {/* Attached files list */}
                    {uploadedFiles.length > 0 && (
                      <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {uploadedFiles.map((file, idx) => (
                          <div key={idx} style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: '#F8FAFC',
                            border: '1px solid #E2E8F0',
                            padding: '6px 12px',
                            borderRadius: '2px',
                            fontSize: '12px',
                            width: '450px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <FileText size={14} color="#0B5CAB" />
                              <span style={{ fontWeight: 600, color: '#1E293B' }}>{file.name}</span>
                              <span style={{ color: '#64748B' }}>({file.size})</span>
                            </div>
                            <X size={14} color="#EF4444" style={{ cursor: 'pointer' }} onClick={() => handleRemoveFile(idx)} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Verification Declaration Checkbox */}
                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '16px', borderRadius: '2px', marginBottom: '22px' }}>
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: '#1E293B', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={verificationChecked}
                        onChange={(e) => setVerificationChecked(e.target.checked)}
                        style={{ marginTop: '3px' }}
                      />
                      <span>
                        I hereby solemnly affirm and declare that the information given herein above is true and correct to the best of my knowledge and belief and nothing has been concealed therefrom.
                      </span>
                    </label>

                    <div style={{ display: 'flex', gap: '28px', marginTop: '14px', fontSize: '13px' }}>
                      <div>
                        <strong>Authorized Signatory:</strong> {tp.legalName}
                      </div>
                      <div>
                        <strong>Designation:</strong> Proprietor / Authorized Representative
                      </div>
                      <div>
                        <strong>Place:</strong> {tp.district || 'Khammam'}
                      </div>
                    </div>
                  </div>

                  {/* Submit Action Buttons */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setSearchResult(null)}
                      style={{
                        background: '#FFFFFF',
                        color: '#334155',
                        border: '1px solid #64748B',
                        padding: '9px 24px',
                        fontSize: '13px',
                        fontWeight: 600,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      CANCEL
                    </button>

                    <button
                      type="submit"
                      style={{
                        background: '#1E4085',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '9px 28px',
                        fontSize: '13px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer'
                      }}
                    >
                      SUBMIT WITH DSC / EVC
                    </button>
                  </div>

                </form>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
