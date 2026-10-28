import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Download, 
  ArrowRight, 
  AlertCircle, 
  Building2, 
  FileText,
  Clock,
  RotateCw
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../../services/api';

function formatInr(val) {
  if (val === undefined || val === null || isNaN(val)) return '0.00';
  return Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDateDisplay(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function StepwayBankCallback({ onNavigate }) {
  const getSessionId = () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('sessionId')) return params.get('sessionId');
    const hash = window.location.hash;
    if (hash.includes('sessionId=')) {
      const match = hash.match(/sessionId=([^&]+)/);
      return match ? match[1] : null;
    }
    return null;
  };

  const [sessionId] = useState(getSessionId);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const verifyPayment = async () => {
    if (!sessionId) {
      setError('No payment session found in URL. Please start a payment from the GST portal.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await api.verifyDemoBankSession(sessionId);
      setResult(res);
    } catch (err) {
      console.error('Session verification error:', err);
      setError(err.message || 'Payment status could not be verified by the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifyPayment();
  }, [sessionId]);

  const handleDownloadReceipt = () => {
    if (!result) return;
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
      doc.text(`Payment Status: ${result.paymentStatus}`, 14, 38);
      doc.text(`Filing Status: ${result.filingStatus}`, 14, 44);
      doc.text(`Challan Reference Number (CPIN): ${result.cpin}`, 14, 50);
      doc.text(`Challan Identification Number (CIN): ${result.cin || 'N/A'}`, 14, 56);
      doc.text(`Demo Transaction Reference (BRN): ${result.brn || 'N/A'}`, 14, 62);
      doc.text(`Payment Date & Time: ${formatDateDisplay(result.paymentDate)}`, 14, 68);
      doc.text(`Payment Method: ${result.paymentMethod || 'Net Banking'}`, 14, 74);
      doc.text(`Bank: ${result.bankName || 'Stepway Trainings Bank'}`, 14, 80);
      doc.text(`Total Amount: INR ${formatInr(result.amount)} /-`, 14, 86);
      if (result.arn) {
        doc.text(`Filing ARN: ${result.arn}`, 14, 92);
      }

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(22, 101, 52);
      doc.text('Note: Simulated Net Banking payment completed. Cash ledger credited and filing processed.', 14, 104);

      doc.save(`GST_Receipt_${result.cpin}.pdf`);
    } catch (e) {
      console.error(e);
      alert('Could not generate PDF receipt.');
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>
        <div style={{
          width: '42px',
          height: '42px',
          border: '3px solid #E2E8F0',
          borderTopColor: '#204982',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto 16px auto'
        }} />
        <h2 style={{ fontSize: '18px', color: '#0F172A', fontWeight: 700 }}>
          Verifying payment with Stepway Trainings Bank...
        </h2>
        <p style={{ color: '#64748B', fontSize: '13.5px' }}>
          Validating server-side transaction confirmation and updating filing status.
        </p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !result?.verified) {
    return (
      <div style={{ maxWidth: '640px', margin: '40px auto', padding: '28px', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #CBD5E1', fontFamily: 'Arial, sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#B91C1C', marginBottom: '14px' }}>
          <AlertCircle size={28} />
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Payment Verification Pending or Failed</h2>
        </div>
        <p style={{ fontSize: '13.5px', color: '#334155', lineHeight: '1.5' }}>
          {error || result?.message || 'The transaction has not been confirmed by the demo bank server.'}
        </p>
        <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
          <button
            onClick={verifyPayment}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#204982',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '4px',
              padding: '9px 18px',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '13px'
            }}
          >
            <RotateCw size={14} /> Retry Verification
          </button>
          <button
            onClick={() => onNavigate ? onNavigate('payments') : (window.location.hash = '#/payments')}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#64748B',
              border: '1px solid #CBD5E1',
              borderRadius: '4px',
              padding: '9px 18px',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '13px'
            }}
          >
            Back to Payments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '850px', margin: '30px auto', padding: '24px 30px', backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #CBD5E1', fontFamily: 'Arial, sans-serif', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
      
      {/* Breadcrumbs */}
      <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
        <span style={{ color: '#204982', cursor: 'pointer' }} onClick={() => onNavigate && onNavigate('dashboard')}>Dashboard</span>
        <span style={{ margin: '0 6px' }}>&gt;</span>
        <span style={{ color: '#204982', cursor: 'pointer' }} onClick={() => onNavigate && onNavigate('payments')}>Payment</span>
        <span style={{ margin: '0 6px' }}>&gt;</span>
        <span style={{ fontWeight: 600, color: '#1E293B' }}>Net Banking Confirmation</span>
      </div>

      {/* Green Banner */}
      <div style={{
        backgroundColor: '#DCFCE7',
        border: '1px solid #86EFAC',
        borderRadius: '6px',
        padding: '18px 22px',
        marginBottom: '26px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px'
      }}>
        <CheckCircle2 size={30} style={{ color: '#166534', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '17px', fontWeight: 800, color: '#166534' }}>
            Payment Successful!
          </div>
          <div style={{ fontSize: '13.5px', color: '#15803D', marginTop: '2px' }}>
            Filing operation completed and marked as <strong>{result.filingStatus}</strong>.
          </div>
        </div>
      </div>

      {/* Details Box matching Section 2 Step 7 requirements */}
      <div style={{ border: '1px solid #E2E8F0', borderRadius: '6px', padding: '22px', marginBottom: '26px' }}>
        <h3 style={{ margin: '0 0 18px 0', fontSize: '15px', fontWeight: 800, color: '#204982', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px' }}>
          Transaction & Filing Confirmation Details
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px 24px', fontSize: '13.5px' }}>
          <div>
            <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Payment Status</div>
            <div style={{ fontWeight: 800, color: '#166534', marginTop: '4px', fontSize: '15px' }}>
              {result.paymentStatus}
            </div>
          </div>

          <div>
            <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Filing Status</div>
            <div style={{ fontWeight: 800, color: '#166534', marginTop: '4px', fontSize: '15px' }}>
              {result.filingStatus}
            </div>
          </div>

          <div>
            <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Challan Reference Number (CPIN)</div>
            <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
              {result.cpin}
            </div>
          </div>

          <div>
            <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Demo Transaction Reference (CIN / BRN)</div>
            <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
              {result.cin || result.brn}
            </div>
          </div>

          <div>
            <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Payment Date and Time</div>
            <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
              {formatDateDisplay(result.paymentDate)}
            </div>
          </div>

          <div>
            <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Payment Method</div>
            <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
              {result.paymentMethod || 'Net Banking'}
            </div>
          </div>

          <div>
            <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Bank</div>
            <div style={{ fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
              {result.bankName || 'Stepway Trainings Bank'}
            </div>
          </div>

          <div>
            <div style={{ color: '#64748B', fontSize: '12px', fontWeight: 600 }}>Total Amount Paid</div>
            <div style={{ fontWeight: 800, color: '#166534', marginTop: '4px', fontSize: '15.5px' }}>
              ₹ {formatInr(result.amount)} /-
            </div>
          </div>

          {result.arn && (
            <div style={{ gridColumn: 'span 2', backgroundColor: '#F8FAFC', padding: '10px 14px', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
              <div style={{ color: '#64748B', fontSize: '11.5px', fontWeight: 600 }}>Application Reference Number (ARN)</div>
              <div style={{ fontWeight: 800, color: '#204982', marginTop: '2px', fontSize: '14px' }}>
                {result.arn}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '14px' }}>
        <button
          onClick={handleDownloadReceipt}
          style={{
            backgroundColor: '#FFFFFF',
            color: '#204982',
            border: '1.5px solid #204982',
            borderRadius: '4px',
            padding: '9px 20px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Download size={16} /> DOWNLOAD RECEIPT (PMT-06)
        </button>

        <button
          onClick={() => onNavigate ? onNavigate('services-ledgers') : (window.location.hash = '#/services-ledgers')}
          style={{
            backgroundColor: '#047857',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '4px',
            padding: '9px 20px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          VIEW CASH LEDGER
        </button>

        <button
          onClick={() => onNavigate ? onNavigate('returns') : (window.location.hash = '#/returns')}
          style={{
            backgroundColor: '#204982',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '4px',
            padding: '9px 20px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          RETURNS DASHBOARD
        </button>
      </div>

    </div>
  );
}
