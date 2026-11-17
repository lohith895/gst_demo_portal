import React, { useState, useEffect } from 'react';
import { 
  Check, 
  Download, 
  X, 
  AlertCircle, 
  ShieldCheck, 
  Building2, 
  CreditCard, 
  QrCode, 
  Laptop, 
  CheckCircle2, 
  Clock, 
  ArrowLeft,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../../services/api';
import NetBankingGateway from './NetBankingGateway';
import DottedSpinner from '../common/DottedSpinner';

// Helper to format currency
function formatInr(val) {
  if (val === undefined || val === null || isNaN(val)) return '0';
  return Number(val).toLocaleString('en-IN');
}

// Convert number to Indian words
function numberToWords(num) {
  if (!num || num === 0) return 'Rupees Zero Only';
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

  return 'Rupees ' + convert(Math.floor(num)).trim() + ' Only';
}

function maskEmail(email) {
  if (!email) return 'iXXX@XXXXXXXXXXXXom';
  const parts = email.split('@');
  if (parts.length !== 2) return 'iXXX@XXXXXXXXXXXXom';
  const name = parts[0];
  const domain = parts[1];
  const first = name.charAt(0);
  const last = domain.slice(-2);
  return `${first}XXX@XXXXXXXXXXXX${last}`;
}

function maskMobile(mobile) {
  if (!mobile) return '9XXXXX1594';
  const str = String(mobile).replace(/\D/g, '');
  if (str.length < 10) return '9XXXXX1594';
  return `${str.charAt(0)}XXXXX${str.slice(-4)}`;
}

function maskAddress(addr, stateName) {
  const state = stateName || 'Andhra Pradesh';
  return `XXXXXXXXXX ${state},521137`;
}

function formatDateDisplay(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatDateOnly(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export default function PaymentSelectionPage({
  challan,
  currentTaxpayer,
  onBack,
  onPaymentSuccess,
  onNavigate
}) {
  const [showSuccessBanner, setShowSuccessBanner] = useState(true);
  
  // Dynamic payment methods from backend (No hardcoding)
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [loadingMethods, setLoadingMethods] = useState(true);
  const [methodsError, setMethodsError] = useState(null);

  // Dynamic banks for selected method from backend (No hardcoding)
  const [banks, setBanks] = useState([]);
  const [selectedBank, setSelectedBank] = useState(null);
  const [loadingBanks, setLoadingBanks] = useState(false);
  const [banksError, setBanksError] = useState(null);

  // Terms and conditions
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Modals
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showChargesModal, setShowChargesModal] = useState(false);

  // Payment Gateway simulation & verification
  const [isInitiating, setIsInitiating] = useState(false);
  const [activeTransaction, setActiveTransaction] = useState(null);
  const [showGatewayModal, setShowGatewayModal] = useState(false);
  const [showNetBankingGateway, setShowNetBankingGateway] = useState(false);
  const [gatewayStep, setGatewayStep] = useState('auth'); // 'auth' | 'otp' | 'processing'
  const [gatewayError, setGatewayError] = useState(null);
  const [verifiedPayment, setVerifiedPayment] = useState(null);

  // Stepway Trainings Bank Demo States
  const [activeStepwaySessionId, setActiveStepwaySessionId] = useState(null);
  const [showStepwayWaitingModal, setShowStepwayWaitingModal] = useState(false);
  const [pollingStepway, setPollingStepway] = useState(false);

  // Simulated gateway inputs
  const [netBankingUserId, setNetBankingUserId] = useState('gst_payer_retail');
  const [netBankingPassword, setNetBankingPassword] = useState('••••••••');
  const [cardDetails, setCardDetails] = useState({
    number: '4123 4567 8901 2345',
    name: challan?.taxpayerLegalName || 'AUTHORIZED SIGNATORY',
    expiry: '12/28',
    cvv: '888'
  });
  const [upiVpa, setUpiVpa] = useState('taxpayer@upi');
  const [otpCode, setOtpCode] = useState('123456');

  // Load payment methods dynamically from backend
  useEffect(() => {
    let isMounted = true;
    async function loadMethods() {
      try {
        setLoadingMethods(true);
        setMethodsError(null);
        const methods = await api.getPaymentMethods();
        if (isMounted) {
          setPaymentMethods(methods || []);
          if (methods && methods.length > 0) {
            setSelectedMethod(methods[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load payment methods:', err);
        if (isMounted) setMethodsError(err.message || 'Failed to load payment methods');
      } finally {
        if (isMounted) setLoadingMethods(false);
      }
    }
    loadMethods();
    return () => { isMounted = false; };
  }, []);

  // When selected payment method changes, fetch banks dynamically from backend
  useEffect(() => {
    if (!selectedMethod) return;
    let isMounted = true;
    async function loadBanks() {
      try {
        setLoadingBanks(true);
        setBanksError(null);
        setSelectedBank(null); // Reset selected bank
        const list = await api.getPaymentBanks(selectedMethod.methodCode);
        if (isMounted) {
          const sorted = Array.isArray(list) ? [...list].sort((a, b) => {
            const aIsStepway = a.bankCode === 'STEPWAY' || a.bankName?.toUpperCase().includes('STEPWAY');
            const bIsStepway = b.bankCode === 'STEPWAY' || b.bankName?.toUpperCase().includes('STEPWAY');
            if (aIsStepway && !bIsStepway) return -1;
            if (!aIsStepway && bIsStepway) return 1;
            if (selectedMethod.methodCode === 'PREFERRED_BANKS') {
              return (a.preferredOrder ?? 999) - (b.preferredOrder ?? 999);
            }
            return (a.displayOrder ?? 999) - (b.displayOrder ?? 999);
          }) : [];
          setBanks(sorted);
        }
      } catch (err) {
        console.error(`Failed to load banks for ${selectedMethod.methodCode}:`, err);
        if (isMounted) setBanksError(err.message || 'Failed to load banks');
      } finally {
        if (isMounted) setLoadingBanks(false);
      }
    }
    loadBanks();
    return () => { isMounted = false; };
  }, [selectedMethod]);

  // Stepway Trainings Bank background listener & polling
  useEffect(() => {
    if (!showStepwayWaitingModal || !activeStepwaySessionId) return;

    let isSubscribed = true;

    // Listen for postMessage from the demo bank tab
    const handleWindowMessage = (event) => {
      if (event.data?.type === 'STEPWAY_PAYMENT_SUCCESS' && event.data?.sessionId === activeStepwaySessionId) {
        verifyStepwayPayment();
      }
    };
    window.addEventListener('message', handleWindowMessage);

    // Poll server-side verification every 2.5s
    const interval = setInterval(() => {
      if (isSubscribed) {
        verifyStepwayPayment();
      }
    }, 2500);

    const verifyStepwayPayment = async () => {
      try {
        setPollingStepway(true);
        const res = await api.verifyDemoBankSession(activeStepwaySessionId);
        if (res.verified && isSubscribed) {
          clearInterval(interval);
          setShowStepwayWaitingModal(false);
          const fullVerified = {
            ...res,
            success: true,
            status: 'SUCCESS',
            paymentStatus: res.paymentStatus || 'Successful',
            filingStatus: res.filingStatus || 'Filed Successfully'
          };
          setVerifiedPayment(fullVerified);
          if (onPaymentSuccess) onPaymentSuccess(fullVerified);
        }
      } catch (e) {
        console.warn('Polling stepway status:', e);
      } finally {
        if (isSubscribed) setPollingStepway(false);
      }
    };

    return () => {
      isSubscribed = false;
      window.removeEventListener('message', handleWindowMessage);
      clearInterval(interval);
    };
  }, [showStepwayWaitingModal, activeStepwaySessionId]);

  // Method icon renderer helper
  const renderMethodIcon = (iconCode) => {
    switch (iconCode) {
      case 'bi-building-fill':
      case 'bank':
        return <Building2 size={18} style={{ color: '#1E293B' }} />;
      case 'bi-laptop':
      case 'laptop':
        return <Laptop size={18} style={{ color: '#1E293B' }} />;
      case 'bi-credit-card-2-front-fill':
      case 'credit-card':
        return <CreditCard size={18} style={{ color: '#1E293B' }} />;
      case 'bi-qr-code-scan':
      case 'mobile':
      case 'upi':
        return <QrCode size={18} style={{ color: '#1E293B' }} />;
      default:
        return <CreditCard size={18} style={{ color: '#1E293B' }} />;
    }
  };

  // Download Challan PDF summary using jsPDF
  const handleDownloadPdf = () => {
    if (!challan) return;
    try {
      const doc = new jsPDF();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(32, 73, 130);
      doc.text('GOODS AND SERVICES TAX - CHALLAN (GST PMT-06)', 14, 20);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);
      doc.text(`CPIN: ${challan.cpin}`, 14, 28);
      doc.text(`Generated On: ${formatDateDisplay(challan.createdDate)}`, 14, 34);
      doc.text(`Expiry Date: ${formatDateOnly(challan.expiryDate)}`, 14, 40);
      doc.text(`Payment Mode: ${challan.paymentMode || 'E-Payment'}`, 14, 46);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(32, 73, 130);
      doc.text('TAXPAYER DETAILS', 14, 56);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(40, 40, 40);
      doc.text(`GSTIN: ${challan.gstin}`, 14, 62);
      doc.text(`Legal Name: ${challan.taxpayerLegalName || challan.tradeName || 'GNCS PRIVATE LIMITED'}`, 14, 68);
      doc.text(`Address: ${challan.taxpayerAddress || 'Commercial Hub, Andhra Pradesh'}`, 14, 74);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(32, 73, 130);
      doc.text('DETAILS OF DEPOSIT', 14, 86);

      let y = 96;
      doc.setFillColor(240, 243, 246);
      doc.rect(14, y - 6, 182, 8, 'F');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text('Major Head', 16, y);
      doc.text('Tax (INR)', 75, y);
      doc.text('Interest', 105, y);
      doc.text('Penalty', 130, y);
      doc.text('Fees', 155, y);
      doc.text('Total (INR)', 175, y);

      const heads = [
        { label: 'CGST(0005)', data: challan.cgst },
        { label: 'IGST(0008)', data: challan.igst },
        { label: 'CESS(0009)', data: challan.cess },
        { label: `${challan.taxpayerStateName || 'Andhra Pradesh'} SGST(0006)`, data: challan.sgst },
      ];

      heads.forEach((h) => {
        y += 8;
        doc.setFont('helvetica', 'normal');
        doc.text(h.label, 16, y);
        doc.text(String(h.data?.tax || 0), 75, y);
        doc.text(String(h.data?.interest || 0), 105, y);
        doc.text(String(h.data?.penalty || 0), 130, y);
        doc.text(String(h.data?.fees || 0), 155, y);
        doc.text(String(h.data?.total || 0), 175, y);
      });

      y += 12;
      doc.setFont('helvetica', 'bold');
      doc.text(`Total Challan Amount: INR ${formatInr(challan.totalAmount)} /-`, 14, y);
      y += 6;
      doc.setFont('helvetica', 'italic');
      doc.text(`Total Amount in Words: ${numberToWords(challan.totalAmount)}`, 14, y);

      doc.save(`GST_Challan_${challan.cpin}.pdf`);
    } catch (e) {
      console.error('Failed to generate PDF:', e);
      alert('Could not download Challan PDF.');
    }
  };

  // Step 1: Initiate Payment Session with Backend API
  const handleInitiatePayment = async () => {
    if (!selectedBank) {
      alert('Please select a bank to proceed with payment.');
      return;
    }
    if (!agreeTerms) {
      alert('Please agree to the terms and conditions before making payment.');
      return;
    }

    try {
      setIsInitiating(true);
      setGatewayError(null);

      // Check for Stepway Trainings Bank (open in new tab with secure session)
      const isStepway = selectedBank.bankCode === 'STEPWAY' || 
                        selectedBank.bankName?.toLowerCase().includes('stepway');

      if (isStepway) {
        const sessionResp = await api.createDemoBankSession({
          cpin: challan.cpin,
          gstin: challan.gstin,
          amount: challan.totalAmount,
          taxpayerName: challan.taxpayerLegalName || challan.tradeName
        });

        // Open Stepway Trainings Bank in a new browser tab
        const bankUrl = `${window.location.origin}${window.location.pathname}#/demo-bank?sessionId=${sessionResp.sessionId}`;
        window.open(bankUrl, '_blank');

        setActiveStepwaySessionId(sessionResp.sessionId);
        setShowStepwayWaitingModal(true);
        return;
      }

      // Launch full-featured Bank Net Banking Gateway interface
      if (selectedMethod?.methodCode === 'NET_BANKING' || selectedMethod?.methodCode === 'PREFERRED_BANKS') {
        setShowNetBankingGateway(true);
        return;
      }

      const idempotencyKey = `PAY-${challan.cpin}-${selectedBank.bankCode}-${Date.now()}`;
      
      const initResp = await api.initiatePayment({
        cpin: challan.cpin,
        paymentMode: selectedMethod.methodCode,
        bankCode: selectedBank.bankCode,
        idempotencyKey
      });

      setActiveTransaction(initResp);
      setGatewayStep('auth');
      setShowGatewayModal(true);
    } catch (err) {
      console.error('Payment initiation error:', err);
      alert(err.message || 'Failed to initiate payment.');
    } finally {
      setIsInitiating(false);
    }
  };

  // Step 2: Authorize Payment at simulated bank gateway & Step 3: Server-side verification
  const handleAuthorizeAndVerify = async () => {
    try {
      setGatewayStep('processing');
      setGatewayError(null);

      // Call authoritative server-side verification endpoint
      const verifyResp = await api.verifyPayment({
        transactionId: activeTransaction?.transactionId,
        cpin: challan.cpin,
        gatewayStatus: 'SUCCESS',
        bankReference: `BRN${Math.floor(10000000 + Math.random() * 90000000)}`
      });

      if (verifyResp.success) {
        setVerifiedPayment(verifyResp);
        setShowGatewayModal(false);
        if (onPaymentSuccess) {
          onPaymentSuccess(verifyResp);
        }
      } else {
        setGatewayError(verifyResp.message || 'Payment verification failed at bank server.');
        setGatewayStep('auth');
      }
    } catch (err) {
      console.error('Payment verification failed:', err);
      setGatewayError(err.message || 'Payment verification could not be completed.');
      setGatewayStep('auth');
    }
  };

  // Download PMT-06 Payment Receipt
  const handleDownloadReceipt = () => {
    if (!verifiedPayment) return;
    try {
      const doc = new jsPDF();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(32, 73, 130);
      doc.text('GOVERNMENT OF INDIA - GOODS AND SERVICES TAX', 14, 20);
      doc.setFontSize(13);
      doc.text('PAYMENT RECEIPT (FORM GST PMT-06)', 14, 28);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(50, 50, 50);
      doc.text(`CIN (Challan Identification Number): ${verifiedPayment.cin}`, 14, 38);
      doc.text(`CPIN: ${verifiedPayment.cpin}`, 14, 44);
      doc.text(`Bank Reference Number (BRN): ${verifiedPayment.brn}`, 14, 50);
      doc.text(`Payment Date: ${formatDateDisplay(verifiedPayment.paymentDate)}`, 14, 56);
      doc.text(`Bank Name: ${verifiedPayment.bankName}`, 14, 62);
      doc.text(`Payment Mode: ${verifiedPayment.paymentMode}`, 14, 68);
      doc.text(`Status: SUCCESSFUL (PAID)`, 14, 74);
      doc.text(`Total Amount Paid: INR ${formatInr(verifiedPayment.amount)} /-`, 14, 80);
      doc.text(`Amount in Words: ${numberToWords(verifiedPayment.amount)}`, 14, 86);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(22, 101, 52);
      doc.text('Note: The Electronic Cash Ledger has been updated with the credited amount.', 14, 98);

      doc.save(`GST_PMT06_Receipt_${verifiedPayment.cin}.pdf`);
    } catch (e) {
      console.error(e);
      alert('Failed to generate receipt PDF.');
    }
  };

  // If verified payment is complete, render PMT-06 Receipt View
  if (verifiedPayment) {
    return (
      <div style={{ padding: '24px 30px', maxWidth: '1100px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
        {/* Breadcrumbs */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', fontSize: '13px', color: '#64748B' }}>
          <div>
            <span style={{ color: '#204982', cursor: 'pointer' }} onClick={onBack}>Dashboard</span>
            <span style={{ margin: '0 6px' }}>&gt;</span>
            <span style={{ color: '#204982', cursor: 'pointer' }} onClick={onBack}>Payment</span>
            <span style={{ margin: '0 6px' }}>&gt;</span>
            <span style={{ fontWeight: 600, color: '#1E293B' }}>Payment Receipt (GST PMT-06)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#204982', fontWeight: 600 }}>
            <span>🌐 English</span>
          </div>
        </div>

        {/* Green Success Banner */}
        <div style={{
          backgroundColor: '#DCFCE7',
          border: '1px solid #86EFAC',
          borderRadius: '4px',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <CheckCircle2 size={24} style={{ color: '#166534', flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#166534' }}>
              Payment Successful! Challan Identification Number (CIN) Generated.
            </div>
            <div style={{ fontSize: '13px', color: '#15803D', marginTop: '2px' }}>
              Your payment of ₹{formatInr(verifiedPayment.amount)} has been credited to your Electronic Cash Ledger.
            </div>
          </div>
        </div>

        {/* Receipt Details Box */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderRadius: '4px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#204982', borderBottom: '2px solid #E2E8F0', paddingBottom: '10px', marginBottom: '20px' }}>
            GST Payment Receipt Details (PMT-06)
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', fontSize: '13.5px' }}>
            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Payment Status</div>
              <div style={{ fontWeight: 800, color: '#166534', marginTop: '4px', fontSize: '15.5px' }}>
                {verifiedPayment.paymentStatus || 'Successful'}
              </div>
            </div>

            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Filing Status</div>
              <div style={{ fontWeight: 800, color: '#166534', marginTop: '4px', fontSize: '15.5px' }}>
                {verifiedPayment.filingStatus || 'Filed Successfully'}
              </div>
            </div>

            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>CIN (Challan Identification Number)</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px', fontSize: '14.5px' }}>{verifiedPayment.cin}</div>
            </div>

            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Challan Reference Number (CPIN)</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>{verifiedPayment.cpin}</div>
            </div>

            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Demo Transaction Reference (BRN)</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>{verifiedPayment.brn}</div>
            </div>

            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Payment Date & Time</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>{formatDateDisplay(verifiedPayment.paymentDate)}</div>
            </div>

            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Bank Name</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>{verifiedPayment.bankName}</div>
            </div>

            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Payment Method</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>{verifiedPayment.paymentMode || 'Net Banking'}</div>
            </div>

            <div>
              <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Total Amount Paid</div>
              <div style={{ fontWeight: 700, color: '#166534', marginTop: '4px', fontSize: '16px' }}>₹ {formatInr(verifiedPayment.amount)} /-</div>
            </div>

            {verifiedPayment.arn && (
              <div style={{ gridColumn: 'span 2', backgroundColor: '#F8FAFC', padding: '10px 14px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                <div style={{ color: '#64748B', fontSize: '11.5px', fontWeight: 600 }}>Application Reference Number (ARN)</div>
                <div style={{ fontWeight: 800, color: '#204982', marginTop: '2px', fontSize: '14px' }}>{verifiedPayment.arn}</div>
              </div>
            )}
          </div>

          <div style={{ marginTop: '20px', padding: '14px', backgroundColor: '#F8FAFC', borderRadius: '4px', border: '1px solid #E2E8F0', fontSize: '13px' }}>
            <span style={{ fontWeight: 600, color: '#475569' }}>Amount in Words: </span>
            <span style={{ fontWeight: 700, color: '#0F172A' }}>{numberToWords(verifiedPayment.amount)}</span>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '14px', marginTop: '28px', justifyContent: 'flex-end' }}>
            <button
              onClick={handleDownloadReceipt}
              style={{
                backgroundColor: '#FFFFFF',
                color: '#204982',
                border: '1.5px solid #204982',
                borderRadius: '3px',
                padding: '9px 24px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Download size={16} />
              DOWNLOAD RECEIPT (PMT-06)
            </button>

            <button
              onClick={() => onNavigate ? onNavigate('services-ledgers') : onBack()}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '3px',
                padding: '9px 24px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              VIEW CASH LEDGER
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallbacks for display
  const taxpayerGstin = challan?.gstin || currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const taxpayerName = challan?.taxpayerLegalName || challan?.tradeName || currentTaxpayer?.legalName || 'GNCS PRIVATE LIMITED';
  const taxpayerEmail = challan?.taxpayerEmail || currentTaxpayer?.email || 'info@gncs.com';
  const taxpayerMobile = challan?.taxpayerMobile || currentTaxpayer?.mobile || '9876543210';
  const taxpayerState = challan?.taxpayerStateName || currentTaxpayer?.stateName || 'Andhra Pradesh';
  const taxpayerAddr = challan?.taxpayerAddress || currentTaxpayer?.address || `${taxpayerState}, 521137`;

  const totalAmount = challan?.totalAmount || 0;
  const isMakePaymentEnabled = selectedBank && agreeTerms && totalAmount > 0;

  return (
    <div style={{ padding: '20px 28px', maxWidth: '1150px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      {/* Top Breadcrumb Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', fontSize: '13px', color: '#64748B' }}>
        <div>
          <span style={{ color: '#204982', cursor: 'pointer' }} onClick={onBack}>Dashboard</span>
          <span style={{ margin: '0 6px' }}>&gt;</span>
          <span style={{ color: '#204982', cursor: 'pointer' }} onClick={onBack}>Payment</span>
          <span style={{ margin: '0 6px' }}>&gt;</span>
          <span style={{ fontWeight: 600, color: '#1E293B' }}>Generate Challan</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#204982', fontWeight: 600 }}>
          <span>🌐 English</span>
        </div>
      </div>

      {/* Green Success Banner (Image 1 top) */}
      {showSuccessBanner && (
        <div style={{
          backgroundColor: '#EAF7EE',
          border: '1px solid #C8E6C9',
          borderRadius: '2px',
          padding: '12px 18px',
          marginBottom: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ color: '#1B5E20', fontSize: '14px', fontWeight: 700 }}>
            Challan successfully generated.
          </span>
          <button
            onClick={() => setShowSuccessBanner(false)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: '#81C784',
              display: 'flex',
              alignItems: 'center',
              padding: '2px'
            }}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Main Container Card */}
      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '2px', padding: '20px 24px' }}>
        
        {/* Section 1: GST Challan */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#204982', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '14px' }}>
            GST Challan
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', fontSize: '13px' }}>
            <div>
              <div style={{ color: '#334155', fontWeight: 600 }}>CPIN</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px', fontSize: '14px' }}>
                {challan?.cpin || '26103700219103'}
              </div>
            </div>
            <div>
              <div style={{ color: '#334155', fontWeight: 600 }}>Challan Generation Date</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                {formatDateDisplay(challan?.createdDate) || '27/10/2026 17:13:52'}
              </div>
            </div>
            <div>
              <div style={{ color: '#334155', fontWeight: 600 }}>Challan Expiry Date</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                {formatDateOnly(challan?.expiryDate) || '11/11/2026'}
              </div>
            </div>
          </div>
          <div style={{ marginTop: '14px', fontSize: '13px', display: 'flex', gap: '8px' }}>
            <span style={{ color: '#334155', fontWeight: 600 }}>Mode of Payment :-</span>
            <span style={{ fontWeight: 700, color: '#0F172A' }}>E-Payment</span>
          </div>
        </div>

        {/* Section 2: Details Of Taxpayer */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#204982', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '14px' }}>
            Details Of Taxpayer
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', fontSize: '13px', marginBottom: '14px' }}>
            <div>
              <div style={{ color: '#334155', fontWeight: 600 }}>GSTIN/Other Id</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                {taxpayerGstin}
              </div>
            </div>
            <div>
              <div style={{ color: '#334155', fontWeight: 600 }}>Email Address</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                {maskEmail(taxpayerEmail)}
              </div>
            </div>
            <div>
              <div style={{ color: '#334155', fontWeight: 600 }}>Mobile Number</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                {maskMobile(taxpayerMobile)}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', fontSize: '13px' }}>
            <div>
              <div style={{ color: '#334155', fontWeight: 600 }}>Name</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                {taxpayerName}
              </div>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ color: '#334155', fontWeight: 600 }}>Address</div>
              <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                {maskAddress(taxpayerAddr, taxpayerState)}
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Reason For Challan */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#204982', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '12px' }}>
            Reason For Challan
          </div>
          <div style={{ fontSize: '13px' }}>
            <div style={{ color: '#334155', fontWeight: 600 }}>Reason</div>
            <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
              {challan?.reasonForChallan || 'Any other payment'}
            </div>
          </div>
        </div>

        {/* Section 4: Details of Deposit Table (Exact GST portal layout) */}
        <div style={{ marginBottom: '26px' }}>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#204982', borderBottom: '1px solid #E2E8F0', paddingBottom: '8px', marginBottom: '14px' }}>
            Details of Deposit
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', border: '1px solid #CBD5E1' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                <th style={{ padding: '8px 12px', textAlign: 'left', width: '28%', borderRight: '1px solid #CBD5E1' }}></th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Tax (₹)</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Interest (₹)</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Penalty (₹)</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Fees (₹)</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>Other (₹)</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              {/* CGST */}
              <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                <td style={{ padding: '8px 12px', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>CGST(0005)</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cgst?.tax || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cgst?.interest || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cgst?.penalty || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cgst?.fees || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cgst?.others || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>{formatInr(challan?.cgst?.total || 0)}</td>
              </tr>

              {/* IGST */}
              <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                <td style={{ padding: '8px 12px', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>IGST(0008)</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.igst?.tax || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.igst?.interest || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.igst?.penalty || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.igst?.fees || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.igst?.others || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>{formatInr(challan?.igst?.total || 0)}</td>
              </tr>

              {/* CESS */}
              <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                <td style={{ padding: '8px 12px', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>CESS(0009)</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cess?.tax || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cess?.interest || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cess?.penalty || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cess?.fees || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.cess?.others || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>{formatInr(challan?.cess?.total || 0)}</td>
              </tr>

              {/* State SGST */}
              <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                <td style={{ padding: '8px 12px', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>
                  {taxpayerState} SGST(0006)
                </td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.sgst?.tax || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.sgst?.interest || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.sgst?.penalty || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.sgst?.fees || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>{formatInr(challan?.sgst?.others || 0)}</td>
                <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>{formatInr(challan?.sgst?.total || 0)}</td>
              </tr>

              {/* Total Challan Amount */}
              <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                <td style={{ padding: '9px 12px', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>
                  Total Challan Amount:
                </td>
                <td colSpan={6} style={{ padding: '9px 12px', fontWeight: 700, color: '#0F172A' }}>
                  ₹ {formatInr(totalAmount)} /-
                </td>
              </tr>

              {/* Total Amount in Words */}
              <tr>
                <td style={{ padding: '9px 12px', fontWeight: 700, borderRight: '1px solid #CBD5E1' }}>
                  Total Challan Amount (In Words):
                </td>
                <td colSpan={6} style={{ padding: '9px 12px', fontWeight: 700, color: '#0F172A' }}>
                  {numberToWords(totalAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 5: Dynamic Payment Selection (Matches Images 1–5) */}
        <div>
          <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#1E293B', marginBottom: '12px' }}>
            Select Mode of E-Payment <span style={{ color: '#EF4444' }}>*</span>
          </div>

          <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start', borderTop: '1px solid #E2E8F0', paddingTop: '16px' }}>
            
            {/* Left Column: Dynamic Payment Methods (No hardcoding) */}
            <div style={{ width: '240px', flexShrink: 0 }}>
              {loadingMethods && (
                <div style={{ padding: '24px 10px', textAlign: 'center' }}>
                  <DottedSpinner size={24} color="#18436B" text="Loading methods..." />
                </div>
              )}

              {methodsError && (
                <div style={{ padding: '12px', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', fontSize: '12.5px', borderRadius: '4px' }}>
                  {methodsError}
                </div>
              )}

              {!loadingMethods && !methodsError && paymentMethods.map((method) => {
                const isSelected = selectedMethod?.methodCode === method.methodCode;
                return (
                  <button
                    key={method.methodCode}
                    onClick={() => setSelectedMethod(method)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: isSelected ? '#E5E7EB' : '#F1F3F5',
                      color: '#0F172A',
                      border: '1px solid #CBD5E1',
                      borderBottom: 'none',
                      padding: '12px 14px',
                      cursor: 'pointer',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      textAlign: 'left',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = '#E5E7EB';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = '#F1F3F5';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {renderMethodIcon(method.icon)}
                      <span>{method.displayName}</span>
                    </div>
                    {isSelected && (
                      <Check size={18} strokeWidth={3} style={{ color: '#000000' }} />
                    )}
                  </button>
                );
              })}
              {/* Bottom border line for last tab */}
              {!loadingMethods && paymentMethods.length > 0 && (
                <div style={{ borderBottom: '1px solid #CBD5E1' }} />
              )}
            </div>

            {/* Right Column: Dynamic Bank Options (Matches Images 2, 3, 4, 5) */}
            <div style={{ flex: 1 }}>
              
              {/* Dynamic Title (Image 2: "Preferred Bank" | Images 3,4,5: "*Please select a bank*") */}
              <div style={{ marginBottom: '16px' }}>
                {selectedMethod?.selectionTitle === 'Preferred Bank' ? (
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                    Preferred Bank
                  </div>
                ) : (
                  <div style={{ fontSize: '13.5px', fontStyle: 'italic', color: '#1E293B', fontWeight: 500 }}>
                    Please select a bank <span style={{ color: '#EF4444', fontStyle: 'normal' }}>*</span>
                  </div>
                )}
              </div>

              {/* Bank Loading State */}
              {loadingBanks && (
                <div style={{ padding: '36px 20px', textAlign: 'center' }}>
                  <DottedSpinner size={26} color="#18436B" text="Loading supported banks..." />
                </div>
              )}

              {/* Bank Error State */}
              {banksError && (
                <div style={{ padding: '14px', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', fontSize: '13px', borderRadius: '4px', marginBottom: '16px' }}>
                  {banksError}
                </div>
              )}

              {/* Empty Bank State */}
              {!loadingBanks && !banksError && banks.length === 0 && (
                <div style={{ padding: '24px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', color: '#64748B', fontSize: '13px', borderRadius: '4px' }}>
                  No active banks are currently configured for {selectedMethod?.displayName}. Please contact portal support.
                </div>
              )}

              {/* Radio List of Banks (1 col for preferred, 2 cols for others) */}
              {!loadingBanks && !banksError && banks.length > 0 && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: selectedMethod?.methodCode === 'PREFERRED_BANKS' ? '1fr' : 'repeat(2, 1fr)',
                  gap: '12px 24px',
                  marginBottom: '20px'
                }}>
                  {banks.map((bank) => {
                    const isBankSelected = selectedBank?.bankCode === bank.bankCode;
                    return (
                      <label
                        key={bank.bankCode}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          cursor: 'pointer',
                          fontSize: '12.5px',
                          fontWeight: 500,
                          color: '#1E293B',
                          userSelect: 'none'
                        }}
                      >
                        <input
                          type="radio"
                          name="selected_bank"
                          value={bank.bankCode}
                          checked={isBankSelected}
                          onChange={() => setSelectedBank(bank)}
                          style={{
                            width: '16px',
                            height: '16px',
                            accentColor: '#204982',
                            cursor: 'pointer'
                          }}
                        />
                        <span>{bank.bankName}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Terms and conditions checkbox (Matches Images 2–5) */}
              <div style={{ marginTop: '16px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px' }}>
                <input
                  type="checkbox"
                  id="agree_terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  style={{
                    width: '16px',
                    height: '16px',
                    accentColor: '#204982',
                    cursor: 'pointer'
                  }}
                />
                <label htmlFor="agree_terms" style={{ color: '#0284C7', cursor: 'pointer', fontWeight: 500 }}>
                  I agree to the terms and conditions.
                </label>
              </div>

              {/* Transaction charges link for Cards and UPI (Images 4, 5) */}
              {selectedMethod?.hasTransactionChargesLink && (
                <div style={{ marginBottom: '24px', fontSize: '13px' }}>
                  <span
                    onClick={() => setShowChargesModal(true)}
                    style={{
                      color: '#0284C7',
                      cursor: 'pointer',
                      fontWeight: 500,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span>ⓘ</span>
                    <span>Click here to check the transaction charges</span>
                  </span>
                </div>
              )}

              {/* Bottom Action Buttons (DOWNLOAD and MAKE PAYMENT) */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '14px', marginTop: '28px' }}>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#204982',
                    border: '1.5px solid #204982',
                    borderRadius: '2px',
                    padding: '8px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px'
                  }}
                >
                  DOWNLOAD
                </button>

                <button
                  type="button"
                  disabled={!isMakePaymentEnabled || isInitiating}
                  onClick={handleInitiatePayment}
                  style={{
                    backgroundColor: isMakePaymentEnabled ? '#204982' : '#BAC7D5',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '8px 26px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: isMakePaymentEnabled ? 'pointer' : 'not-allowed',
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  {isInitiating ? 'INITIATING...' : 'MAKE PAYMENT'}
                </button>
              </div>

            </div>

          </div>
        </div>

      </div>

      {/* Footer Disclaimers (Exact 4 bullets from Image 1) */}
      <div style={{ marginTop: '24px', fontSize: '12px', color: '#1E293B', lineHeight: '1.6' }}>
        <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
          <span>ⓘ</span>
          <span style={{ fontWeight: 600 }}>
            The taxpayers are advised to check the transaction charges before selecting the Credit Card, Debit Card and BHIM UPI sub-payment mode. The transaction charges if any, will be applicable over and above the tax amount in this payment option. Kindly refer to the respective Bank's site for more details.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
          <span>ⓘ</span>
          <span style={{ fontWeight: 600 }}>
            If amount is deducted from bank account and not reflected in electronic cash ledger, you may raise grievance under Services&gt;Payments&gt;Grievance against payment(GST PMT-07)
          </span>
        </div>
        <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
          <span>ⓘ</span>
          <span style={{ fontWeight: 600 }}>
            *Awaiting Bank Confirmation: For e-payment mode of payment, if the maker has made a transaction and checker approval is not communicated by bank to GST System.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span>ⓘ</span>
          <span style={{ fontWeight: 600 }}>
            *Awaiting Bank Clearance: For OTC mode of payment, if bank has acknowledged the challan but remittance confirmation is not communicated by bank to GST System.
          </span>
        </div>
      </div>

      {/* Transaction Charges Modal */}
      {showChargesModal && (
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
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '4px', width: '90%', maxWidth: '600px', padding: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px', marginBottom: '16px' }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#204982' }}>Payment Gateway Transaction Charges</div>
              <button onClick={() => setShowChargesModal(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', marginBottom: '16px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F1F5F9', borderBottom: '1px solid #CBD5E1' }}>
                  <th style={{ padding: '8px', textAlign: 'left' }}>Sub-Payment Mode</th>
                  <th style={{ padding: '8px', textAlign: 'left' }}>Card Network / Instrument</th>
                  <th style={{ padding: '8px', textAlign: 'left' }}>Applicable Charges</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px' }}>Credit Card</td>
                  <td style={{ padding: '8px' }}>Visa / Mastercard / Rupay</td>
                  <td style={{ padding: '8px' }}>0.85% + GST (as applicable)</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px' }}>Debit Card</td>
                  <td style={{ padding: '8px' }}>RuPay Debit Cards</td>
                  <td style={{ padding: '8px', color: '#166534', fontWeight: 600 }}>NIL</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '8px' }}>Debit Card</td>
                  <td style={{ padding: '8px' }}>Visa / Mastercard</td>
                  <td style={{ padding: '8px' }}>0.40% for ≤ ₹2,000 | 0.90% for &gt; ₹2,000</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px' }}>BHIM UPI</td>
                  <td style={{ padding: '8px' }}>All Participating Banks</td>
                  <td style={{ padding: '8px', color: '#166534', fontWeight: 600 }}>NIL</td>
                </tr>
              </tbody>
            </table>
            <div style={{ textAlign: 'right' }}>
              <button
                onClick={() => setShowChargesModal(false)}
                style={{ backgroundColor: '#204982', color: '#FFFFFF', border: 'none', padding: '6px 16px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Payment Gateway Modal */}
      {showGatewayModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', width: '92%', maxWidth: '520px', overflow: 'hidden', boxShadow: '0 20px 30px rgba(0,0,0,0.3)' }}>
            
            {/* Gateway Header */}
            <div style={{ backgroundColor: '#204982', color: '#FFFFFF', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 700 }}>
                  {selectedBank?.bankName || 'BANK PAYMENT GATEWAY'}
                </div>
                <div style={{ fontSize: '11px', color: '#93C5FD', marginTop: '2px' }}>
                  Secure PCI-DSS 256-bit Encrypted Checkout
                </div>
              </div>
              <button
                onClick={() => setShowGatewayModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Gateway Order Summary */}
            <div style={{ backgroundColor: '#F8FAFC', padding: '12px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
              <div>
                <span style={{ color: '#64748B' }}>CPIN: </span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{challan.cpin}</span>
              </div>
              <div>
                <span style={{ color: '#64748B' }}>Amount: </span>
                <span style={{ fontWeight: 700, color: '#166534', fontSize: '15px' }}>₹ {formatInr(totalAmount)}</span>
              </div>
            </div>

            {/* Gateway Content based on mode */}
            <div style={{ padding: '20px' }}>
              
              {gatewayError && (
                <div style={{ padding: '10px 14px', backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', borderRadius: '4px', fontSize: '12.5px', marginBottom: '14px' }}>
                  {gatewayError}
                </div>
              )}

              {gatewayStep === 'processing' ? (
                <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid #E2E8F0',
                    borderTopColor: '#204982',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    margin: '0 auto 16px auto'
                  }} />
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>Verifying Payment with GST Portal...</div>
                  <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '6px' }}>Please do not refresh or close this window.</div>
                </div>
              ) : selectedMethod?.methodCode === 'CARDS' ? (
                // Credit / Debit Card Simulator
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>Enter Card Information</div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}>Card Number</label>
                    <input
                      type="text"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '3px', marginTop: '3px', fontSize: '13px', fontWeight: 600 }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}>Expiry Date</label>
                      <input
                        type="text"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '3px', marginTop: '3px', fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}>CVV</label>
                      <input
                        type="password"
                        maxLength={3}
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '3px', marginTop: '3px', fontSize: '13px' }}
                      />
                    </div>
                  </div>
                  <div style={{ marginBottom: '18px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}>Cardholder Name</label>
                    <input
                      type="text"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      style={{ width: '100%', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '3px', marginTop: '3px', fontSize: '13px' }}
                    />
                  </div>
                </div>
              ) : selectedMethod?.methodCode === 'UPI' ? (
                // BHIM UPI Simulator
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>Pay with UPI VPA / QR</div>
                  <div style={{ textAlign: 'center', padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '4px', border: '1px solid #E2E8F0', marginBottom: '16px' }}>
                    <div style={{ display: 'inline-block', padding: '10px', backgroundColor: '#FFFFFF', borderRadius: '4px', border: '1px solid #CBD5E1' }}>
                      <QrCode size={120} style={{ color: '#1E293B' }} />
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '6px' }}>Scan with any UPI App (BHIM, PhonePe, GPay, Paytm)</div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}>Or Enter Virtual Payment Address (VPA)</label>
                    <input
                      type="text"
                      value={upiVpa}
                      onChange={(e) => setUpiVpa(e.target.value)}
                      style={{ width: '100%', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '3px', marginTop: '3px', fontSize: '13px' }}
                    />
                  </div>
                </div>
              ) : (
                // Net Banking & Preferred Banks Simulator
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '12px' }}>
                    Internet Banking Authentication
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}>Customer User ID</label>
                    <input
                      type="text"
                      value={netBankingUserId}
                      onChange={(e) => setNetBankingUserId(e.target.value)}
                      style={{ width: '100%', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '3px', marginTop: '3px', fontSize: '13px' }}
                    />
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: '#64748B' }}>Password</label>
                    <input
                      type="password"
                      value={netBankingPassword}
                      onChange={(e) => setNetBankingPassword(e.target.value)}
                      style={{ width: '100%', padding: '8px 10px', border: '1px solid #CBD5E1', borderRadius: '3px', marginTop: '3px', fontSize: '13px' }}
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {gatewayStep !== 'processing' && (
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button
                    onClick={() => setShowGatewayModal(false)}
                    style={{ flex: 1, padding: '10px', backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '4px', fontSize: '13px', fontWeight: 600, color: '#64748B', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAuthorizeAndVerify}
                    style={{ flex: 2, padding: '10px', backgroundColor: '#16A34A', border: 'none', borderRadius: '4px', fontSize: '13px', fontWeight: 700, color: '#FFFFFF', cursor: 'pointer' }}
                  >
                    Authorize & Pay ₹ {formatInr(totalAmount)}
                  </button>
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* Stepway Trainings Bank Waiting Modal */}
      {showStepwayWaitingModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999
        }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '28px', maxWidth: '520px', width: '92%', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: '#D1FAE5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: '#047857' }}>
              <Building2 size={26} />
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#064E3B', margin: '0 0 8px 0' }}>
              Stepway Trainings Bank Opened in New Tab
            </h3>

            <p style={{ fontSize: '13px', color: '#64748B', lineHeight: '1.5', margin: '0 0 20px 0' }}>
              A new tab has been launched with the simulated Net Banking interface. Please log in using the demo credentials and authorize the simulated transfer.
            </p>

            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '14px', marginBottom: '22px', textAlign: 'left', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#64748B' }}>Challan Reference (CPIN):</span>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{challan.cpin}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#64748B' }}>Payable Amount:</span>
                <span style={{ fontWeight: 800, color: '#166534', fontSize: '14px' }}>₹ {formatInr(totalAmount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748B' }}>Status:</span>
                <span style={{ color: '#0284C7', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ display: 'inline-block', width: '8px', height: '8px', backgroundColor: '#0284C7', borderRadius: '50%', animation: 'pulse 1.5s infinite' }} />
                  {pollingStepway ? 'Verifying with bank...' : 'Awaiting bank authorization...'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  const bankUrl = `${window.location.origin}${window.location.pathname}#/demo-bank?sessionId=${activeStepwaySessionId}`;
                  window.open(bankUrl, '_blank');
                }}
                style={{
                  backgroundColor: '#064E3B',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '9px 18px',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                Re-open Bank Tab
              </button>

              <button
                type="button"
                onClick={async () => {
                  if (!activeStepwaySessionId) return;
                  try {
                    const res = await api.verifyDemoBankSession(activeStepwaySessionId);
                    if (res.verified) {
                      setShowStepwayWaitingModal(false);
                      const fullVerified = {
                        ...res,
                        success: true,
                        status: 'SUCCESS',
                        paymentStatus: res.paymentStatus || 'Successful',
                        filingStatus: res.filingStatus || 'Filed Successfully'
                      };
                      setVerifiedPayment(fullVerified);
                      if (onPaymentSuccess) onPaymentSuccess(fullVerified);
                    } else {
                      alert('Bank transfer not yet confirmed. Please complete authorization in the bank tab.');
                    }
                  } catch (e) {
                    alert(e.message || 'Status check failed.');
                  }
                }}
                style={{
                  backgroundColor: '#F1F5F9',
                  color: '#334155',
                  border: '1px solid #CBD5E1',
                  borderRadius: '4px',
                  padding: '9px 18px',
                  fontWeight: 600,
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                Check Status Now
              </button>

              <button
                type="button"
                onClick={() => setShowStepwayWaitingModal(false)}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#64748B',
                  border: '1px solid #E2E8F0',
                  borderRadius: '4px',
                  padding: '9px 14px',
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Authentic Bank Net Banking Gateway Interface */}
      {showNetBankingGateway && (
        <NetBankingGateway
          challan={challan}
          bank={selectedBank}
          paymentMode={selectedMethod?.methodCode}
          currentTaxpayer={currentTaxpayer}
          onSuccess={(verified) => {
            setShowNetBankingGateway(false);
            setVerifiedPayment(verified);
            if (onPaymentSuccess) {
              onPaymentSuccess(verified);
            }
          }}
          onCancel={() => setShowNetBankingGateway(false)}
        />
      )}

      {/* Animation spinner css */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
