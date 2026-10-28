import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  QrCode, 
  CheckCircle2, 
  History, 
  AlertCircle, 
  Download, 
  ArrowRight, 
  ShieldCheck, 
  FileText,
  Globe,
  Check,
  Search,
  X
} from 'lucide-react';
import { api } from '../../services/api';
import ReasonForChallan from './ReasonForChallan';
import PaymentSelectionPage from './PaymentSelectionPage';

// Helper: Convert numbers to Indian Currency Words
function numberToWords(num) {
  if (!num || num === 0) return 'Zero Rupees Only';
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convert(n) {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
    if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convert(n % 100) : '');
    if (n < 100000) return convert(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + convert(n % 1000) : '');
    if (n < 10000000) return convert(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + convert(n % 100000) : '');
    return convert(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + convert(n % 10000000) : '');
  }

  return convert(Math.floor(num)).trim() + ' Rupees Only';
}

export default function PaymentsModule({ currentTaxpayer, onNavigate, autoFillAmounts, initialSubTab = 'create' }) {
  const [activeTab, setActiveTab] = useState(initialSubTab); // 'create' | 'saved' | 'history'
  const [createStep, setCreateStep] = useState(autoFillAmounts ? 'deposit_details' : 'reason'); // 'reason' | 'deposit_details'
  const [reasonData, setReasonData] = useState({
    reason: 'any_other',
    reasonLabel: 'Any other payment'
  });

  const [paymentMode, setPaymentMode] = useState('OTC'); // 'OTC' | 'NEFT_RTGS' | 'E_PAYMENT'
  const [ePaymentSubMode, setEPaymentSubMode] = useState('NET_BANKING');
  const [otcBank, setOtcBank] = useState('STATE BANK OF INDIA');
  const [otcInstrument, setOtcInstrument] = useState('Cheque'); // 'Cash' | 'Cheque' | 'Demand Draft'
  const [remittingBank, setRemittingBank] = useState('');

  // Major Heads x Minor Heads Grid
  const [grid, setGrid] = useState({
    cgst: { tax: 0, interest: 0, penalty: 0, fees: 0, others: 0 },
    igst: { tax: 0, interest: 0, penalty: 0, fees: 0, others: 0 },
    cess: { tax: 0, interest: 0, penalty: 0, fees: 0, others: 0 },
    sgst: { tax: 0, interest: 0, penalty: 0, fees: 0, others: 0 }
  });

  const [challans, setChallans] = useState([]);
  const [createdChallan, setCreatedChallan] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // History Tab Search States
  const [historySearchType, setHistorySearchType] = useState('cpin'); // 'cpin' | 'date'
  const [historyCpinQuery, setHistoryCpinQuery] = useState('');
  const [showHistoryBanner, setShowHistoryBanner] = useState(true);

  const [preloginGstin] = useState('27AABCA1234F1Z8');
  const activeGstin = currentTaxpayer ? currentTaxpayer.gstin : preloginGstin;
  const stateName = currentTaxpayer?.stateName || 'Telangana';

  // Dynamic Banks loaded from backend API (No hardcoding)
  const [dynamicBanks, setDynamicBanks] = useState([]);

  useEffect(() => {
    api.getPaymentBanks('NET_BANKING')
      .then(res => {
        if (res && res.length > 0) {
          setDynamicBanks(res);
        }
      })
      .catch(err => console.error('Failed to load banks dynamically:', err));
  }, []);

  // Seed default history matching exact user screenshot
  const [historyRecords, setHistoryRecords] = useState([
    { cpin: '24083600116390', createdOn: '20/08/2024 11:27:59', amount: 80, mode: 'E-Payment', reason: 'AOP', expiry: '04/09/2024', depositDate: '20/08/2024', status: 'PAID' },
    { cpin: '24083600116254', createdOn: '20/08/2024 11:26:14', amount: 80, mode: 'E-Payment', reason: 'AOP', expiry: '04/09/2024', depositDate: '-', status: 'FAILED' },
    { cpin: '24083600116184', createdOn: '20/08/2024 11:25:23', amount: 80, mode: 'E-Payment', reason: 'AOP', expiry: '04/09/2024', depositDate: '-', status: 'FAILED' },
    { cpin: '24083600114738', createdOn: '20/08/2024 11:05:07', amount: 80, mode: 'E-Payment', reason: 'AOP', expiry: '04/09/2024', depositDate: '-', status: 'FAILED' },
    { cpin: '24073600213673', createdOn: '24/07/2024 10:59:47', amount: 450, mode: 'E-Payment', reason: 'AOP', expiry: '08/08/2024', depositDate: '24/07/2024', status: 'PAID' },
    { cpin: '22013600139257', createdOn: '20/01/2022 17:15:47', amount: 5092, mode: 'E-Payment', reason: 'AOP', expiry: '04/02/2022', depositDate: '20/01/2022', status: 'PAID' },
    { cpin: '20083600105402', createdOn: '25/08/2020 15:48:27', amount: 3874, mode: 'E-Payment', reason: '-', expiry: '09/09/2020', depositDate: '25/08/2020', status: 'PAID' },
    { cpin: '20053600025939', createdOn: '17/05/2020 15:47:30', amount: 100, mode: 'E-Payment', reason: '-', expiry: '01/06/2020', depositDate: '17/05/2020', status: 'PAID' }
  ]);

  useEffect(() => {
    if (initialSubTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (autoFillAmounts) {
      setCreateStep('deposit_details');
      setGrid(prev => ({
        ...prev,
        igst: { ...prev.igst, tax: autoFillAmounts.igst || 0 },
        cgst: { ...prev.cgst, tax: autoFillAmounts.cgst || 0 },
        sgst: { ...prev.sgst, tax: autoFillAmounts.sgst || 0 },
      }));
    }
  }, [autoFillAmounts]);

  const handleCellChange = (major, minor, val) => {
    const num = Math.max(0, Number(val) || 0);
    setGrid(prev => ({
      ...prev,
      [major]: {
        ...prev[major],
        [minor]: num
      }
    }));
  };

  const getMajorTotal = (head) => {
    return Object.values(grid[head]).reduce((a, b) => a + b, 0);
  };

  const grandTotal = getMajorTotal('cgst') + getMajorTotal('igst') + getMajorTotal('cess') + getMajorTotal('sgst');
  const grandTotalWords = numberToWords(grandTotal);

  const handleProceedFromReason = (data) => {
    setReasonData(data);
    setCreateStep('deposit_details');
  };

  const handleSaveChallan = () => {
    if (grandTotal <= 0) return;
    setSaveSuccessMsg('Challan draft has been saved successfully in "Saved Challan" tab.');
    setTimeout(() => setSaveSuccessMsg(''), 4000);
  };

  const handleGenerateChallan = async () => {
    if (grandTotal <= 0) {
      alert('Challan amount must be greater than zero.');
      return;
    }
    if (paymentMode === 'NEFT_RTGS' && !remittingBank) {
      alert('Please select a Remitting Bank for NEFT/RTGS payment.');
      return;
    }

    try {
      // 1. Authoritative Challan creation on backend
      const challanPayload = {
        gstin: activeGstin,
        tradeName: currentTaxpayer?.tradeName || currentTaxpayer?.legalName,
        taxpayerLegalName: currentTaxpayer?.legalName,
        taxpayerEmail: currentTaxpayer?.email,
        taxpayerMobile: currentTaxpayer?.mobile,
        taxpayerAddress: currentTaxpayer?.address,
        taxpayerStateName: currentTaxpayer?.stateName,
        reasonForChallan: reasonData.reasonLabel || 'Any other payment',
        paymentMode: 'E_PAYMENT',
        cgst: grid.cgst,
        igst: grid.igst,
        sgst: grid.sgst,
        cess: grid.cess,
        totalAmount: grandTotal
      };

      const authoritativeChallan = await api.createChallan(challanPayload);
      setCreatedChallan(authoritativeChallan);

      // Add to Challan History
      const pad = (n) => String(n).padStart(2, '0');
      const now = new Date(authoritativeChallan.createdDate || Date.now());
      const createdStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      const expiryDate = new Date(authoritativeChallan.expiryDate || (Date.now() + 15 * 86400000));
      const expiryStr = `${pad(expiryDate.getDate())}/${pad(expiryDate.getMonth() + 1)}/${expiryDate.getFullYear()}`;

      const newHistoryEntry = {
        cpin: authoritativeChallan.cpin,
        createdOn: createdStr,
        amount: authoritativeChallan.totalAmount,
        mode: 'E-Payment',
        reason: reasonData.reason === 'monthly' ? 'MPQR' : 'AOP',
        expiry: expiryStr,
        depositDate: '-',
        status: 'PENDING'
      };
      setHistoryRecords(prev => [newHistoryEntry, ...prev.filter(r => r.cpin !== authoritativeChallan.cpin)]);

      // 2. Open dynamic payment selection page
      setCreateStep('payment_selection');
    } catch (e) {
      console.error('Error generating challan:', e);
      alert('Error creating challan: ' + (e.message || 'Server error'));
    }
  };

  const handleSimulatePayment = async () => {
    if (!createdChallan) return;
    setProcessingPayment(true);
    setTimeout(() => {
      const cinStr = `SBIN2610${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      const brnStr = `BRN${Math.floor(10000000 + Math.random() * 90000000)}`;
      const successObj = {
        cpin: createdChallan.cpin,
        cin: cinStr,
        brn: brnStr,
        bankName: paymentMode === 'OTC' ? otcBank : (remittingBank || 'State Bank of India'),
        totalAmount: createdChallan.totalAmount
      };
      setPaymentSuccess(successObj);
      setShowPaymentModal(false);
      setProcessingPayment(false);

      // Update history status to PAID
      setHistoryRecords(prev => prev.map(r => r.cpin === createdChallan.cpin ? { ...r, status: 'PAID', depositDate: new Date().toLocaleDateString('en-GB') } : r));
    }, 1500);
  };

  // Filtered history records
  const filteredHistory = historyRecords.filter(item => {
    if (historySearchType === 'cpin' && historyCpinQuery.trim()) {
      return item.cpin.includes(historyCpinQuery.trim());
    }
    return true;
  });

  // If in Create tab and at 'reason' step, render ReasonForChallan
  if (activeTab === 'create' && createStep === 'reason') {
    return (
      <ReasonForChallan
        currentTaxpayer={currentTaxpayer}
        onNavigate={onNavigate}
        onProceed={handleProceedFromReason}
        initialData={reasonData}
      />
    );
  }

  // If in Create tab and at 'payment_selection' step, render PaymentSelectionPage (matching Image 1)
  if (activeTab === 'create' && createStep === 'payment_selection' && createdChallan) {
    return (
      <PaymentSelectionPage
        challan={createdChallan}
        currentTaxpayer={currentTaxpayer}
        onBack={() => setCreateStep('deposit_details')}
        onPaymentSuccess={(verified) => {
          setCreatedChallan(prev => ({
            ...prev,
            status: 'PAID',
            cin: verified.cin,
            brn: verified.brn,
            paymentDate: verified.paymentDate,
            bankName: verified.bankName,
            paymentMode: verified.paymentMode
          }));
          setHistoryRecords(prev => prev.map(r => r.cpin === verified.cpin ? {
            ...r,
            status: 'PAID',
            depositDate: new Date().toLocaleDateString('en-GB')
          } : r));
        }}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div style={{ backgroundColor: '#F1F5F9', minHeight: 'calc(100vh - 120px)', padding: '16px 24px 40px 24px', fontFamily: 'Arial, Roboto, sans-serif' }}>
      
      {/* Save Success Banner */}
      {saveSuccessMsg && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '12px 20px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          zIndex: 999999,
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Breadcrumb Navigation & Language Selector */}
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
            onClick={() => onNavigate && onNavigate('payments')}
            style={{ color: '#0B5CAB', cursor: 'pointer' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Payment
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          <span style={{ color: '#334155' }}>
            {activeTab === 'create' ? 'Create Challan' : activeTab === 'saved' ? 'Saved Challan' : 'Challan History'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#334155', cursor: 'pointer' }}>
          <Globe size={15} color="#334155" />
          <span style={{ fontWeight: 500 }}>English</span>
        </div>
      </div>

      {/* Main White Card Container */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '4px',
        border: '1px solid #CBD5E1',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        minHeight: '520px'
      }}>
        
        {/* Top 3 Navigation Tabs with Teal Underline */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid #CBD5E1',
          padding: '0 20px'
        }}>
          <button
            onClick={() => {
              setActiveTab('create');
              setCreateStep('deposit_details');
            }}
            style={{
              padding: '14px 28px',
              border: 'none',
              backgroundColor: 'transparent',
              color: activeTab === 'create' ? '#0F172A' : '#64748B',
              fontWeight: activeTab === 'create' ? 700 : 500,
              fontSize: '13.5px',
              cursor: 'pointer',
              borderBottom: activeTab === 'create' ? '3px solid #17B5BB' : '3px solid transparent',
              marginBottom: '-1px'
            }}
          >
            Create Challan
          </button>

          <button
            onClick={() => setActiveTab('saved')}
            style={{
              padding: '14px 28px',
              border: 'none',
              backgroundColor: 'transparent',
              color: activeTab === 'saved' ? '#0F172A' : '#64748B',
              fontWeight: activeTab === 'saved' ? 700 : 500,
              fontSize: '13.5px',
              cursor: 'pointer',
              borderBottom: activeTab === 'saved' ? '3px solid #17B5BB' : '3px solid transparent',
              marginBottom: '-1px'
            }}
          >
            Saved Challan
          </button>

          <button
            onClick={() => setActiveTab('history')}
            style={{
              padding: '14px 28px',
              border: 'none',
              backgroundColor: 'transparent',
              color: activeTab === 'history' ? '#0F172A' : '#64748B',
              fontWeight: activeTab === 'history' ? 700 : 500,
              fontSize: '13.5px',
              cursor: 'pointer',
              borderBottom: activeTab === 'history' ? '3px solid #17B5BB' : '3px solid transparent',
              marginBottom: '-1px'
            }}
          >
            Challan History
          </button>
        </div>

        {/* ================= TAB 1: CREATE CHALLAN ================= */}
        {activeTab === 'create' && (
          <div style={{ padding: '24px 28px' }}>
            
            {/* Payment Success Banner if paid */}
            {paymentSuccess && (
              <div style={{
                backgroundColor: '#ECFDF5',
                border: '1px solid #6EE7B7',
                borderRadius: '4px',
                padding: '20px',
                marginBottom: '24px',
                textAlign: 'center'
              }}>
                <CheckCircle2 size={36} color="#059669" style={{ margin: '0 auto 8px auto' }} />
                <h3 style={{ color: '#065F46', margin: 0, fontSize: '18px' }}>Payment Successfully Completed!</h3>
                <p style={{ color: '#047857', fontSize: '13px', margin: '4px 0 14px 0' }}>
                  Your Electronic Cash Ledger has been credited with ₹{paymentSuccess.totalAmount.toLocaleString('en-IN')}.
                </p>
                <div style={{ backgroundColor: '#FFFFFF', padding: '12px 20px', borderRadius: '4px', border: '1px solid #A7F3D0', display: 'inline-block', textAlign: 'left', fontSize: '13px' }}>
                  <div><strong>CPIN:</strong> {paymentSuccess.cpin}</div>
                  <div><strong>CIN:</strong> <span style={{ color: '#1B3F73', fontWeight: 800 }}>{paymentSuccess.cin}</span></div>
                  <div><strong>BRN:</strong> {paymentSuccess.brn}</div>
                  <div><strong>Bank:</strong> {paymentSuccess.bankName}</div>
                </div>
                <div style={{ marginTop: '16px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button onClick={() => window.print()} className="btn btn-outline btn-sm">
                    <Download size={14} /> Print PMT-06 Receipt
                  </button>
                  <button onClick={() => onNavigate('returns')} className="btn btn-success btn-sm">
                    Return to GSTR-3B Filing <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Section 1: Reason For Challan Box */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px'
              }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1B3F73' }}>
                  Reason For Challan
                </h3>
                <span 
                  onClick={() => setCreateStep('reason')}
                  style={{ color: '#0B5CAB', fontSize: '13px', fontWeight: 600, cursor: 'pointer', textDecoration: 'none' }}
                  onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                >
                  Edit Reason
                </span>
              </div>

              <div style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '3px',
                padding: '12px 16px'
              }}>
                <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>
                  Reason
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
                  {reasonData.reasonLabel || 'Any other payment'}
                </div>
              </div>
            </div>

            {/* Section 2: Details of Deposit */}
            <div style={{ marginBottom: '28px' }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: 700, color: '#1B3F73' }}>
                Details of Deposit
              </h3>

              <div style={{ overflowX: 'auto' }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  border: '1px solid #CBD5E1',
                  fontSize: '13px'
                }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                      <th style={{ padding: '10px 14px', borderRight: '1px solid #CBD5E1', width: '22%' }}></th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0', width: '13%' }}>Tax ( ₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0', width: '13%' }}>Interest ( ₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0', width: '13%' }}>Penalty ( ₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0', width: '13%' }}>Fees ( ₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', borderRight: '1px solid #E2E8F0', width: '13%' }}>Other ( ₹)</th>
                      <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', width: '13%' }}>Total ( ₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Row 1: CGST */}
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                        CGST(0005)
                      </td>
                      {['tax', 'interest', 'penalty', 'fees', 'others'].map(minor => (
                        <td key={minor} style={{ padding: '6px 8px', borderRight: '1px solid #E2E8F0' }}>
                          <input
                            type="number"
                            min="0"
                            value={grid.cgst[minor] || ''}
                            onChange={(e) => handleCellChange('cgst', minor, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              textAlign: 'right',
                              fontSize: '13px',
                              outline: 'none',
                              boxSizing: 'border-box'
                            }}
                          />
                        </td>
                      ))}
                      <td style={{ padding: '6px 8px' }}>
                        <div style={{
                          backgroundColor: '#EDEDED',
                          border: '1px solid #D1D5DB',
                          padding: '6px 10px',
                          textAlign: 'right',
                          fontWeight: 500,
                          color: '#1E293B',
                          borderRadius: '2px'
                        }}>
                          {getMajorTotal('cgst')}
                        </div>
                      </td>
                    </tr>

                    {/* Row 2: IGST */}
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                        IGST(0008)
                      </td>
                      {['tax', 'interest', 'penalty', 'fees', 'others'].map(minor => (
                        <td key={minor} style={{ padding: '6px 8px', borderRight: '1px solid #E2E8F0' }}>
                          <input
                            type="number"
                            min="0"
                            value={grid.igst[minor] || ''}
                            onChange={(e) => handleCellChange('igst', minor, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              textAlign: 'right',
                              fontSize: '13px',
                              outline: 'none',
                              boxSizing: 'border-box'
                            }}
                          />
                        </td>
                      ))}
                      <td style={{ padding: '6px 8px' }}>
                        <div style={{
                          backgroundColor: '#EDEDED',
                          border: '1px solid #D1D5DB',
                          padding: '6px 10px',
                          textAlign: 'right',
                          fontWeight: 500,
                          color: '#1E293B',
                          borderRadius: '2px'
                        }}>
                          {getMajorTotal('igst')}
                        </div>
                      </td>
                    </tr>

                    {/* Row 3: CESS */}
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                        CESS(0009)
                      </td>
                      {['tax', 'interest', 'penalty', 'fees', 'others'].map(minor => (
                        <td key={minor} style={{ padding: '6px 8px', borderRight: '1px solid #E2E8F0' }}>
                          <input
                            type="number"
                            min="0"
                            value={grid.cess[minor] || ''}
                            onChange={(e) => handleCellChange('cess', minor, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              textAlign: 'right',
                              fontSize: '13px',
                              outline: 'none',
                              boxSizing: 'border-box'
                            }}
                          />
                        </td>
                      ))}
                      <td style={{ padding: '6px 8px' }}>
                        <div style={{
                          backgroundColor: '#EDEDED',
                          border: '1px solid #D1D5DB',
                          padding: '6px 10px',
                          textAlign: 'right',
                          fontWeight: 500,
                          color: '#1E293B',
                          borderRadius: '2px'
                        }}>
                          {getMajorTotal('cess')}
                        </div>
                      </td>
                    </tr>

                    {/* Row 4: SGST */}
                    <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                        {stateName} SGST(0006)
                      </td>
                      {['tax', 'interest', 'penalty', 'fees', 'others'].map(minor => (
                        <td key={minor} style={{ padding: '6px 8px', borderRight: '1px solid #E2E8F0' }}>
                          <input
                            type="number"
                            min="0"
                            value={grid.sgst[minor] || ''}
                            onChange={(e) => handleCellChange('sgst', minor, e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              border: '1px solid #CBD5E1',
                              borderRadius: '2px',
                              textAlign: 'right',
                              fontSize: '13px',
                              outline: 'none',
                              boxSizing: 'border-box'
                            }}
                          />
                        </td>
                      ))}
                      <td style={{ padding: '6px 8px' }}>
                        <div style={{
                          backgroundColor: '#EDEDED',
                          border: '1px solid #D1D5DB',
                          padding: '6px 10px',
                          textAlign: 'right',
                          fontWeight: 500,
                          color: '#1E293B',
                          borderRadius: '2px'
                        }}>
                          {getMajorTotal('sgst')}
                        </div>
                      </td>
                    </tr>

                    {/* Summary Row 1: Total Challan Amount */}
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                        Total Challan Amount:
                      </td>
                      <td colSpan={6} style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A' }}>
                        ₹{grandTotal > 0 ? ` ${grandTotal.toLocaleString('en-IN')}` : ''}
                      </td>
                    </tr>

                    {/* Summary Row 2: Total Challan Amount (In Words) */}
                    <tr>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A', borderRight: '1px solid #CBD5E1' }}>
                        Total Challan Amount (In Words):
                      </td>
                      <td colSpan={6} style={{ padding: '10px 14px', fontStyle: 'italic', color: '#334155' }}>
                        {grandTotal > 0 ? grandTotalWords : ''}
                      </td>
                    </tr>

                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 3: Payment Modes */}
            <div style={{ marginBottom: '32px' }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#1B3F73', marginBottom: '12px' }}>
                Payment Modes<span style={{ color: '#DC2626' }}>*</span>
              </div>

              <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                
                {/* Left side: Payment Mode selector box */}
                <div style={{
                  width: '240px',
                  border: '1px solid #CBD5E1',
                  borderRadius: '3px',
                  backgroundColor: '#FFFFFF',
                  overflow: 'hidden'
                }}>
                  {/* Mode 1: E-Payment */}
                  <div
                    onClick={() => setPaymentMode('E_PAYMENT')}
                    style={{
                      padding: '12px 14px',
                      borderBottom: '1px solid #E2E8F0',
                      backgroundColor: paymentMode === 'E_PAYMENT' ? '#F1F5F9' : '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontWeight: 600,
                      fontSize: '13px',
                      color: '#0F172A'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>💳</span>
                      <span>E-Payment</span>
                    </div>
                    {paymentMode === 'E_PAYMENT' && <Check size={16} color="#0F172A" strokeWidth={3} />}
                  </div>

                  {/* Mode 2: Over The Counter */}
                  <div
                    onClick={() => setPaymentMode('OTC')}
                    style={{
                      padding: '12px 14px',
                      borderBottom: '1px solid #E2E8F0',
                      backgroundColor: paymentMode === 'OTC' ? '#F1F5F9' : '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontWeight: 600,
                      fontSize: '13px',
                      color: '#0F172A'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>💵</span>
                      <span>Over The Counter</span>
                    </div>
                    {paymentMode === 'OTC' && <Check size={16} color="#0F172A" strokeWidth={3} />}
                  </div>

                  {/* Mode 3: NEFT/RTGS */}
                  <div
                    onClick={() => setPaymentMode('NEFT_RTGS')}
                    style={{
                      padding: '12px 14px',
                      backgroundColor: paymentMode === 'NEFT_RTGS' ? '#F1F5F9' : '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontWeight: 600,
                      fontSize: '13px',
                      color: '#0F172A'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>🌐</span>
                      <span>NEFT/RTGS</span>
                    </div>
                    {paymentMode === 'NEFT_RTGS' && <Check size={16} color="#0F172A" strokeWidth={3} />}
                  </div>
                </div>

                {/* Right side: Mode-specific configuration */}
                <div style={{ flex: 1, minWidth: '320px' }}>
                  
                  {/* Mode 1 Details: E-Payment */}
                  {paymentMode === 'E_PAYMENT' && (
                    <div style={{ border: '1px solid #E2E8F0', borderRadius: '3px', padding: '16px 20px', backgroundColor: '#FFFFFF' }}>
                      <div style={{ fontWeight: 600, fontSize: '13px', color: '#1E293B', marginBottom: '14px' }}>
                        Select E-Payment Channel:
                      </div>
                      
                      <div style={{ display: 'flex', gap: '20px', marginBottom: '16px', flexWrap: 'wrap' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px' }}>
                          <input type="radio" name="epay_channel" value="NET_BANKING" checked={ePaymentSubMode === 'NET_BANKING'} onChange={() => setEPaymentSubMode('NET_BANKING')} style={{ accentColor: '#16A34A' }} />
                          <span>Net Banking</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px' }}>
                          <input type="radio" name="epay_channel" value="UPI" checked={ePaymentSubMode === 'UPI'} onChange={() => setEPaymentSubMode('UPI')} style={{ accentColor: '#16A34A' }} />
                          <span>Unified Payments Interface (UPI)</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px' }}>
                          <input type="radio" name="epay_channel" value="CARDS" checked={ePaymentSubMode === 'CARDS'} onChange={() => setEPaymentSubMode('CARDS')} style={{ accentColor: '#16A34A' }} />
                          <span>Credit / Debit Card</span>
                        </label>
                      </div>

                      <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                        Payment will be authorized in real-time. CPIN will remain valid for 15 days from generation.
                      </div>
                    </div>
                  )}

                  {/* Mode 2 Details: Over The Counter (Image media_1791458600912) */}
                  {paymentMode === 'OTC' && (
                    <div style={{ backgroundColor: '#FFFFFF' }}>
                      <div style={{ fontStyle: 'italic', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '14px' }}>
                        Name of Bank (Where cash or instrument is proposed to be deposited)<span style={{ color: '#DC2626' }}>*</span>
                      </div>

                      {/* 32 Banks 2-column Grid */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                        columnGap: '28px',
                        rowGap: '10px',
                        marginBottom: '20px',
                        fontSize: '12.5px',
                        color: '#1E293B'
                      }}>
                        {dynamicBanks.map(b => {
                          const bank = b.bankName || b;
                          return (
                            <label key={bank} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                              <input
                                type="radio"
                                name="otc_bank"
                                value={bank}
                                checked={otcBank === bank}
                                onChange={() => setOtcBank(bank)}
                                style={{ accentColor: '#16A34A' }}
                              />
                              <span>{bank}</span>
                            </label>
                          );
                        })}
                      </div>

                      {/* Instrument Radios */}
                      <div style={{ display: 'flex', gap: '24px', alignItems: 'center', paddingTop: '8px', fontSize: '13px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="instrument"
                            value="Cash"
                            checked={otcInstrument === 'Cash'}
                            onChange={() => setOtcInstrument('Cash')}
                            style={{ accentColor: '#16A34A' }}
                          />
                          <span>Cash</span>
                        </label>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="instrument"
                            value="Cheque"
                            checked={otcInstrument === 'Cheque'}
                            onChange={() => setOtcInstrument('Cheque')}
                            style={{ accentColor: '#16A34A' }}
                          />
                          <span>Cheque</span>
                        </label>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                          <input
                            type="radio"
                            name="instrument"
                            value="Demand Draft"
                            checked={otcInstrument === 'Demand Draft'}
                            onChange={() => setOtcInstrument('Demand Draft')}
                            style={{ accentColor: '#16A34A' }}
                          />
                          <span>Demand Draft</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Mode 3 Details: NEFT/RTGS (Image media_1791458614312) */}
                  {paymentMode === 'NEFT_RTGS' && (
                    <div style={{ backgroundColor: '#FFFFFF' }}>
                      <div style={{ fontStyle: 'italic', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '8px' }}>
                        Remitting Bank<span style={{ color: '#DC2626' }}>*</span>
                      </div>

                      <select
                        value={remittingBank}
                        onChange={(e) => setRemittingBank(e.target.value)}
                        style={{
                          border: '1px solid #CBD5E1',
                          borderRadius: '3px',
                          padding: '8px 12px',
                          fontSize: '13px',
                          color: remittingBank ? '#1E293B' : '#94A3B8',
                          width: '100%',
                          maxWidth: '420px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="">Select Bank</option>
                        {dynamicBanks.map(b => {
                          const bank = b.bankName || b;
                          return <option key={bank} value={bank}>{bank}</option>;
                        })}
                      </select>

                      <div style={{ marginTop: '10px', fontSize: '12px', color: '#64748B' }}>
                        After challan generation, download the RBI Mandate Form to initiate NEFT/RTGS transfer from your remitting bank.
                      </div>
                    </div>
                  )}

                </div>

              </div>
            </div>

            {/* Action Buttons Row matching Screenshots */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              gap: '10px',
              borderTop: '1px solid #E2E8F0',
              paddingTop: '20px'
            }}>
              {/* EDIT REASON button */}
              <button
                onClick={() => setCreateStep('reason')}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  padding: '9px 24px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                  letterSpacing: '0.3px'
                }}
              >
                EDIT REASON
              </button>

              {/* SAVE button */}
              <button
                onClick={handleSaveChallan}
                disabled={grandTotal <= 0}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#BAC7D5',
                  border: '1px solid #BAC7D5',
                  borderRadius: '2px',
                  padding: '9px 26px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: grandTotal > 0 ? 'pointer' : 'default',
                  textTransform: 'uppercase',
                  letterSpacing: '0.3px'
                }}
              >
                SAVE
              </button>

              {/* GENERATE CHALLAN button */}
              <button
                onClick={handleGenerateChallan}
                disabled={grandTotal <= 0}
                style={{
                  backgroundColor: grandTotal > 0 ? '#204982' : '#BAC7D5',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  padding: '9px 24px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: grandTotal > 0 ? 'pointer' : 'default',
                  textTransform: 'uppercase',
                  letterSpacing: '0.3px'
                }}
              >
                GENERATE CHALLAN
              </button>
            </div>

          </div>
        )}

        {/* ================= TAB 2: SAVED CHALLAN (Image media_1791458464561) ================= */}
        {activeTab === 'saved' && (
          <div style={{ padding: '80px 20px', textAlign: 'center', color: '#1E293B', fontSize: '14px', fontWeight: 500 }}>
            No Records Found
          </div>
        )}

        {/* ================= TAB 3: CHALLAN HISTORY (Image media_1791458477773) ================= */}
        {activeTab === 'history' && (
          <div style={{ padding: '24px 28px' }}>
            
            {/* Search filter radios */}
            <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '16px', fontSize: '13.5px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 500 }}>
                <input
                  type="radio"
                  name="history_search"
                  value="cpin"
                  checked={historySearchType === 'cpin'}
                  onChange={() => setHistorySearchType('cpin')}
                  style={{ accentColor: '#16A34A' }}
                />
                <span>Search By CPIN</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 500 }}>
                <input
                  type="radio"
                  name="history_search"
                  value="date"
                  checked={historySearchType === 'date'}
                  onChange={() => setHistorySearchType('date')}
                  style={{ accentColor: '#16A34A' }}
                />
                <span>Search By Date</span>
              </label>
            </div>

            {/* Green Notification banner */}
            {showHistoryBanner && (
              <div style={{
                backgroundColor: '#DCFCE7',
                border: '1px solid #86EFAC',
                borderRadius: '3px',
                padding: '12px 16px',
                color: '#166534',
                fontSize: '13.5px',
                fontWeight: 600,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px'
              }}>
                <span>Kindly search the CPIN to retrieve its latest payment status from bank.</span>
                <button
                  onClick={() => setShowHistoryBanner(false)}
                  style={{ background: 'none', border: 'none', color: '#166534', cursor: 'pointer', padding: '2px' }}
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {/* Mandatory mark */}
            <div style={{ textAlign: 'right', fontSize: '13px', marginBottom: '10px' }}>
              <span style={{ color: '#DC2626', fontWeight: 900 }}>●</span>
              <span style={{ color: '#334155', fontStyle: 'italic' }}> indicates mandatory fields</span>
            </div>

            {/* Search Input Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '4px' }}>
                  CPIN<span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter CPIN"
                  value={historyCpinQuery}
                  onChange={(e) => setHistoryCpinQuery(e.target.value)}
                  style={{
                    border: '1px solid #CBD5E1',
                    borderRadius: '3px',
                    padding: '7px 12px',
                    fontSize: '13px',
                    width: '200px',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button
                  onClick={() => {}}
                  style={{
                    backgroundColor: '#1B3F73',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '3px',
                    padding: '8px 20px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  SEARCH
                </button>

                <button
                  onClick={() => alert('Downloading Challan History as CSV...')}
                  style={{
                    backgroundColor: '#5CB85C',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '3px',
                    padding: '8px 18px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  DOWNLOAD AS CSV
                </button>
              </div>
            </div>

            {/* History Table */}
            <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#1E293B', width: '14%' }}>CPIN ⬍</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#1E293B', width: '16%' }}>Created On</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: '#1E293B', width: '10%' }}>Amount (₹) ⬍</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', width: '10%' }}>Mode</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', width: '12%' }}>Challan Reason</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', width: '11%' }}>Expiry Date</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', width: '13%' }}>Deposit Date ⬍</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B', width: '14%' }}>Deposit Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((row) => (
                    <tr key={row.cpin} style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                      <td style={{ padding: '10px 12px' }}>
                        <span 
                          onClick={() => alert(`CPIN Details: ${row.cpin}\nAmount: ₹${row.amount}\nStatus: ${row.status}`)}
                          style={{ color: '#0B5CAB', cursor: 'pointer', fontWeight: 500 }}
                          onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                          onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                        >
                          {row.cpin}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', color: '#1E293B' }}>{row.createdOn}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right', color: '#1E293B' }}>{row.amount.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'center', color: '#1E293B' }}>{row.mode}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'center', color: '#1E293B' }}>{row.reason}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'center', color: '#1E293B' }}>{row.expiry}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'center', color: '#1E293B' }}>{row.depositDate}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                        <span style={{
                          fontWeight: 700,
                          fontSize: '12px',
                          color: row.status === 'PAID' ? '#166534' : row.status === 'FAILED' ? '#991B1B' : '#854D0E'
                        }}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Footnotes matching exact screenshot */}
            <div style={{ fontSize: '12px', color: '#1E293B', lineHeight: '1.6' }}>
              <p style={{ margin: '0 0 4px 0' }}>
                <strong>ℹ If amount is deducted from bank account and not reflected in electronic cash ledger, you may raise grievance under Services&gt;Payments&gt;Grievance against payment(GST PMT-07)</strong>
              </p>
              <p style={{ margin: '0 0 4px 0' }}>
                <strong>ℹ *Awaiting Bank Confirmation: For e-payment mode of payment, if the maker has made a transaction and checker approval is not communicated by bank to GST System.</strong>
              </p>
              <p style={{ margin: '0 0 4px 0' }}>
                <strong>ℹ *Awaiting Bank Clearance: For OTC mode of payment, if bank has acknowledged the challan but remittance confirmation is not communicated by bank to GST System.</strong>
              </p>
              <p style={{ margin: '0' }}>
                <strong>ℹ Challan Reason Abbreviations: ● MPQR (35% Challan) - Monthly payment for quarterly return (35% challan)  ● MPQR (Self assessed) - Monthly payment for quarterly return (Self assessed)  ● AOP - Any other payment.</strong>
              </p>
            </div>

          </div>
        )}

      </div>

      {/* Payment Gateway Simulation Modal */}
      {showPaymentModal && createdChallan && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 99999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '6px',
            width: '90%',
            maxWidth: '520px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#1B3F73',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Simulated GST Payment Gateway</h3>
              <button
                onClick={() => setShowPaymentModal(false)}
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>TOTAL TAX AMOUNT PAYABLE</div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: '#1B3F73', margin: '4px 0' }}>
                  ₹{createdChallan.totalAmount.toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>CPIN: {createdChallan.cpin}</div>
              </div>

              {/* UPI option if E-Payment */}
              {paymentMode === 'E_PAYMENT' && ePaymentSubMode === 'UPI' && (
                <div style={{ border: '1px solid #E2E8F0', borderRadius: '6px', padding: '16px', marginBottom: '16px', backgroundColor: '#F8FAFC', textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '10px' }}>
                    <QrCode size={20} color="#2563EB" />
                    <strong>Pay via UPI QR Code</strong>
                  </div>
                  <div style={{ display: 'inline-block', padding: '12px', background: '#FFF', borderRadius: '6px', border: '1px solid #CBD5E1' }}>
                    <div style={{ width: '130px', height: '130px', background: 'repeating-linear-gradient(45deg, #18436B, #18436B 8px, #FFF 8px, #FFF 16px)', borderRadius: '4px' }}></div>
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '6px' }}>Scan with BHIM, Google Pay, PhonePe, or Paytm</div>
                </div>
              )}

              {/* Selected Bank Information */}
              <div style={{ border: '1px solid #E2E8F0', borderRadius: '6px', padding: '12px 16px', marginBottom: '16px', backgroundColor: '#F8FAFC', fontSize: '13px' }}>
                <div><strong>Selected Mode:</strong> {paymentMode === 'E_PAYMENT' ? 'E-Payment' : paymentMode === 'OTC' ? 'Over The Counter' : 'NEFT / RTGS'}</div>
                <div><strong>Authorized Bank:</strong> {paymentMode === 'OTC' ? otcBank : (remittingBank || 'State Bank of India')}</div>
                {paymentMode === 'OTC' && <div><strong>Instrument:</strong> {otcInstrument}</div>}
              </div>

              <div style={{ backgroundColor: '#EFF6FF', padding: '10px 14px', borderRadius: '4px', fontSize: '12px', color: '#1E40AF', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={16} /> 256-Bit SSL Encrypted Government Payment Gateway Simulation
              </div>
            </div>

            <div style={{ padding: '12px 20px', backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setShowPaymentModal(false)}
                style={{ backgroundColor: '#FFF', border: '1px solid #CBD5E1', padding: '7px 16px', borderRadius: '3px', fontSize: '13px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleSimulatePayment}
                disabled={processingPayment}
                style={{
                  backgroundColor: '#059669',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 20px',
                  borderRadius: '3px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: processingPayment ? 'not-allowed' : 'pointer'
                }}
              >
                {processingPayment ? 'Processing Authorization...' : `Authorize & Pay ₹${createdChallan.totalAmount.toLocaleString('en-IN')}`}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
