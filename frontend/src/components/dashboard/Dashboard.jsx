import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  CreditCard, 
  Layers, 
  TrendingUp, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Plus, 
  ArrowRight,
  ShieldCheck,
  Calendar,
  Clock
} from 'lucide-react';
import { api } from '../../services/api';
import WelcomeDashboard from './WelcomeDashboard';

export default function Dashboard({ currentTaxpayer, onNavigate }) {
  const [viewMode, setViewMode] = useState('welcome');
  const [ledgers, setLedgers] = useState(null);
  const [filings, setFilings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentTaxpayer) {
      loadDashboardData();
    }
  }, [currentTaxpayer]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [ledgersData, filingsData] = await Promise.all([
        api.getLedgers(currentTaxpayer.gstin),
        api.getFilingsHistory(currentTaxpayer.gstin)
      ]);
      setLedgers(ledgersData);
      setFilings(filingsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!currentTaxpayer) {
    return (
      <WelcomeDashboard 
        currentTaxpayer={null} 
        onNavigate={onNavigate} 
        onContinueToDashboard={() => setViewMode('analytics')} 
      />
    );
  }

  if (viewMode === 'welcome') {
    return (
      <WelcomeDashboard 
        currentTaxpayer={currentTaxpayer}
        onNavigate={onNavigate}
        onContinueToDashboard={() => setViewMode('analytics')}
      />
    );
  }

  const cashTotal = ledgers?.cashLedger ? (
    (ledgers.cashLedger.igst?.tax || 0) +
    (ledgers.cashLedger.cgst?.tax || 0) +
    (ledgers.cashLedger.sgst?.tax || 0) +
    (ledgers.cashLedger.cess?.tax || 0)
  ) : 0;

  const creditTotal = ledgers?.creditLedger ? (
    (ledgers.creditLedger.igst || 0) +
    (ledgers.creditLedger.cgst || 0) +
    (ledgers.creditLedger.sgst || 0) +
    (ledgers.creditLedger.cess || 0)
  ) : 0;

  const liabilityTotal = ledgers?.liabilityRegister ? (
    (ledgers.liabilityRegister.igst || 0) +
    (ledgers.liabilityRegister.cgst || 0) +
    (ledgers.liabilityRegister.sgst || 0) +
    (ledgers.liabilityRegister.cess || 0)
  ) : 0;

  return (
    <div className="container" style={{ padding: '30px 20px' }}>
      
      {/* Return to Welcome Dashboard banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <button 
          onClick={() => setViewMode('welcome')}
          style={{
            background: '#204982',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '2px',
            padding: '7px 16px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          &laquo; Back to Welcome Dashboard
        </button>
        <span style={{ fontSize: '12.5px', color: '#64748B' }}>
          Detailed Ledgers &amp; Compliance Analytics
        </span>
      </div>

      {/* Executive Taxpayer Card */}
      <div className="card" style={{ marginBottom: '25px', background: 'linear-gradient(135deg, #18436B 0%, #204C78 100%)', color: '#FFFFFF', border: 'none', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: '#FCD34D', marginBottom: '8px' }}>
              <ShieldCheck size={12} /> {currentTaxpayer.taxpayerType.toUpperCase()} TAXPAYER
            </span>
            <h2 style={{ fontSize: '1.5rem', color: '#FFFFFF', margin: '4px 0' }}>{currentTaxpayer.legalName}</h2>
            <div style={{ fontSize: '0.9rem', color: '#E2E8F0' }}>
              Trade Name: <strong>{currentTaxpayer.tradeName}</strong> &bull; GSTIN: <strong style={{ color: '#FCD34D', letterSpacing: '0.5px' }}>{currentTaxpayer.gstin}</strong>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#CBD5E1', marginTop: '6px' }}>
              Jurisdiction: {currentTaxpayer.centerJurisdiction} | State: {currentTaxpayer.stateName} ({currentTaxpayer.stateCode})
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={() => onNavigate('returns')}
              className="btn"
              style={{ background: '#22C55E', color: '#FFF', fontWeight: 700 }}
            >
              <FileText size={16} /> File Returns
            </button>
            <button 
              onClick={() => onNavigate('payments')}
              className="btn btn-outline-white"
            >
              <CreditCard size={16} /> Pay Tax
            </button>
          </div>
        </div>
      </div>

      {/* Live Electronic Ledgers Row */}
      <div style={{ marginBottom: '25px' }}>
        <h3 style={{ fontSize: '1.15rem', color: '#18436B', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CreditCard size={20} /> Electronic Ledgers Overview
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          
          {/* Card 1: Electronic Cash Ledger */}
          <div className="card" style={{ borderLeft: '4px solid #059669', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Electronic Cash Ledger</span>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
                  ₹{cashTotal.toLocaleString('en-IN')}
                </div>
              </div>
              <span className="badge badge-success">PMT-05</span>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#475569', borderTop: '1px solid #E2E8F0', paddingTop: '10px', marginTop: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
              <div>IGST: <strong>₹{((ledgers?.cashLedger?.igst?.tax || 0)).toLocaleString('en-IN')}</strong></div>
              <div>CGST: <strong>₹{((ledgers?.cashLedger?.cgst?.tax || 0)).toLocaleString('en-IN')}</strong></div>
              <div>SGST: <strong>₹{((ledgers?.cashLedger?.sgst?.tax || 0)).toLocaleString('en-IN')}</strong></div>
              <div>Cess: <strong>₹0</strong></div>
            </div>

            <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => onNavigate('ledgers')} 
                className="btn btn-outline btn-sm" 
                style={{ flex: 1, fontSize: '0.78rem' }}
              >
                View Ledger
              </button>
              <button 
                onClick={() => onNavigate('payments')} 
                className="btn btn-primary btn-sm" 
                style={{ flex: 1, fontSize: '0.78rem' }}
              >
                <Plus size={13} /> Add Cash
              </button>
            </div>
          </div>

          {/* Card 2: Electronic Credit Ledger */}
          <div className="card" style={{ borderLeft: '4px solid #2563EB', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Electronic Credit Ledger (ITC)</span>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#2563EB', marginTop: '4px' }}>
                  ₹{creditTotal.toLocaleString('en-IN')}
                </div>
              </div>
              <span className="badge badge-info">PMT-02</span>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#475569', borderTop: '1px solid #E2E8F0', paddingTop: '10px', marginTop: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
              <div>IGST: <strong>₹{((ledgers?.creditLedger?.igst || 0)).toLocaleString('en-IN')}</strong></div>
              <div>CGST: <strong>₹{((ledgers?.creditLedger?.cgst || 0)).toLocaleString('en-IN')}</strong></div>
              <div>SGST: <strong>₹{((ledgers?.creditLedger?.sgst || 0)).toLocaleString('en-IN')}</strong></div>
              <div>Cess: <strong>₹0</strong></div>
            </div>

            <div style={{ marginTop: '12px' }}>
              <button 
                onClick={() => onNavigate('ledgers', { subTab: 'credit' })} 
                className="btn btn-outline btn-sm" 
                style={{ width: '100%', fontSize: '0.78rem' }}
              >
                View ITC Credit Statement
              </button>
            </div>
          </div>

          {/* Card 3: Electronic Liability Register */}
          <div className="card" style={{ borderLeft: '4px solid #D97706', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Electronic Liability Register</span>
                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: liabilityTotal > 0 ? '#DC2626' : '#059669', marginTop: '4px' }}>
                  ₹{liabilityTotal.toLocaleString('en-IN')}
                </div>
              </div>
              <span className="badge badge-warning">PMT-01</span>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#475569', borderTop: '1px solid #E2E8F0', paddingTop: '10px', marginTop: 'auto' }}>
              {liabilityTotal === 0 ? (
                <div style={{ color: '#059669', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <CheckCircle size={14} /> No outstanding demands pending
                </div>
              ) : (
                <div style={{ color: '#DC2626' }}>Discharge dues via GSTR-3B offset</div>
              )}
            </div>

            <div style={{ marginTop: '12px' }}>
              <button 
                onClick={() => onNavigate('returns')} 
                className="btn btn-outline btn-sm" 
                style={{ width: '100%', fontSize: '0.78rem' }}
              >
                Go to Returns Workspace
              </button>
            </div>
          </div>

          {/* Card 4: Aggregate Turnover (AATO) */}
          <div className="card" style={{ borderLeft: '4px solid #7C3AED', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Annual Aggregate Turnover</span>
                <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#7C3AED', marginTop: '4px' }}>
                  ₹{((currentTaxpayer.annualAggregateTurnover || 0) / 10000000).toFixed(2)} Cr
                </div>
              </div>
              <span className="badge badge-navy">AATO</span>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#64748B', borderTop: '1px solid #E2E8F0', paddingTop: '10px', marginTop: 'auto' }}>
              Computed based on reported outward supplies in GSTR-1 for FY 2025-26 & 2026-27.
            </div>

            <div style={{ marginTop: '12px' }}>
              <button 
                onClick={() => alert("Turnover verified and synced with Central e-Invoice & GSTR-1 registry.")}
                className="btn btn-outline btn-sm" 
                style={{ width: '100%', fontSize: '0.78rem' }}
              >
                Verify Turnover Metrics
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Return Filing Track Grid for Current Period */}
      <div className="card" style={{ padding: '22px', marginBottom: '25px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.15rem', color: '#18436B', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={19} /> Return Filing Status - May 2026 (FY 2026-27)
          </h3>
          <button onClick={() => onNavigate('returns')} className="btn btn-outline btn-sm">
            View All Returns <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          
          {/* GSTR-1 Status */}
          <div style={{ border: '1px solid #D6E4F0', borderRadius: '8px', padding: '16px', background: '#F8FAFD' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <strong>Form GSTR-1</strong>
              <span className="badge badge-info">MONTHLY</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 10px 0' }}>Details of outward supplies of goods or services</p>
            <div style={{ fontSize: '0.84rem', marginBottom: '12px' }}>
              Due Date: <strong style={{ color: '#D97706' }}>11/06/2026</strong>
            </div>
            <button 
              onClick={() => onNavigate('returns', { subTab: 'gstr1' })}
              className="btn btn-primary btn-sm" 
              style={{ width: '100%' }}
            >
              Prepare GSTR-1 Online
            </button>
          </div>

          {/* GSTR-2B Status */}
          <div style={{ border: '1px solid #D6E4F0', borderRadius: '8px', padding: '16px', background: '#F8FAFD' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <strong>Form GSTR-2B</strong>
              <span className="badge badge-success">AUTO-DRAFTED</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 10px 0' }}>Auto-drafted static Input Tax Credit (ITC) statement</p>
            <div style={{ fontSize: '0.84rem', marginBottom: '12px' }}>
              Generated On: <strong>14/06/2026</strong>
            </div>
            <button 
              onClick={() => onNavigate('returns', { subTab: 'gstr2b' })}
              className="btn btn-outline btn-sm" 
              style={{ width: '100%' }}
            >
              View GSTR-2B Statement
            </button>
          </div>

          {/* IMS Status */}
          <div style={{ border: '1px solid #D6E4F0', borderRadius: '8px', padding: '16px', background: '#F8FAFD' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <strong>Invoice Management (IMS)</strong>
              <span className="badge badge-warning">ACTION PENDING</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 10px 0' }}>Accept or reject outward invoices uploaded by suppliers</p>
            <div style={{ fontSize: '0.84rem', marginBottom: '12px' }}>
              Invoices Pending: <strong style={{ color: '#2563EB' }}>1 Pending Action</strong>
            </div>
            <button 
              onClick={() => onNavigate('returns', { subTab: 'ims' })}
              className="btn btn-primary btn-sm" 
              style={{ width: '100%', background: '#7C3AED', borderColor: '#6D28D9' }}
            >
              Manage IMS Invoices
            </button>
          </div>

          {/* GSTR-3B Status */}
          <div style={{ border: '1px solid #D6E4F0', borderRadius: '8px', padding: '16px', background: '#F8FAFD' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <strong>Form GSTR-3B</strong>
              <span className="badge badge-danger">PENDING FILING</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 10px 0' }}>Monthly summary return and statutory payment of tax</p>
            <div style={{ fontSize: '0.84rem', marginBottom: '12px' }}>
              Due Date: <strong style={{ color: '#DC2626' }}>20/06/2026</strong>
            </div>
            <button 
              onClick={() => onNavigate('returns', { subTab: 'gstr3b' })}
              className="btn btn-success btn-sm" 
              style={{ width: '100%' }}
            >
              Offset & File GSTR-3B
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
