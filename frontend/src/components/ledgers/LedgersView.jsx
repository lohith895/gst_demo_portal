import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, ArrowRight, ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import ElectronicCashLedger from './ElectronicCashLedger';
import ElectronicCreditLedger from './ElectronicCreditLedger';
import ElectronicLiabilityRegister from './ElectronicLiabilityRegister';

export default function LedgersView({ currentTaxpayer, onNavigate, initialSubTab = 'cash' }) {
  const [ledgers, setLedgers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeLedgerTab, setActiveLedgerTab] = useState(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setActiveLedgerTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (currentTaxpayer) {
      loadLedgers();
    }
  }, [currentTaxpayer]);

  const loadLedgers = async () => {
    setLoading(true);
    try {
      const data = await api.getLedgers(currentTaxpayer.gstin);
      setLedgers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!currentTaxpayer) {
    return <div className="container" style={{ padding: '40px 20px' }}>Please login or select a taxpayer persona.</div>;
  }

  // If activeLedgerTab is cash, render the dedicated ElectronicCashLedger component
  if (activeLedgerTab === 'cash') {
    return (
      <ElectronicCashLedger 
        currentTaxpayer={currentTaxpayer}
        onNavigate={onNavigate}
        onBack={() => setActiveLedgerTab('credit')}
      />
    );
  }

  // If activeLedgerTab is credit, render the dedicated ElectronicCreditLedger component matching Images 1, 2, 3, 4, 5
  if (activeLedgerTab === 'credit') {
    return (
      <ElectronicCreditLedger 
        currentTaxpayer={currentTaxpayer}
        onNavigate={onNavigate}
        onBack={() => setActiveLedgerTab('cash')}
      />
    );
  }

  // If activeLedgerTab is liability, render the dedicated ElectronicLiabilityRegister component matching Images 1, 2, 3
  if (activeLedgerTab === 'liability') {
    return (
      <ElectronicLiabilityRegister 
        currentTaxpayer={currentTaxpayer}
        onNavigate={onNavigate}
        onBack={() => setActiveLedgerTab('cash')}
      />
    );
  }

  const cash = ledgers?.cashLedger;
  const credit = ledgers?.creditLedger;
  const liability = ledgers?.liabilityRegister;

  const totalCash = (
    (cash?.igst?.tax || 0) + (cash?.igst?.interest || 0) + (cash?.igst?.penalty || 0) + (cash?.igst?.fees || 0) + (cash?.igst?.others || 0) +
    (cash?.cgst?.tax || 0) + (cash?.cgst?.interest || 0) + (cash?.cgst?.penalty || 0) + (cash?.cgst?.fees || 0) + (cash?.cgst?.others || 0) +
    (cash?.sgst?.tax || 0) + (cash?.sgst?.interest || 0) + (cash?.sgst?.penalty || 0) + (cash?.sgst?.fees || 0) + (cash?.sgst?.others || 0) +
    (cash?.cess?.tax || 0) + (cash?.cess?.interest || 0) + (cash?.cess?.penalty || 0) + (cash?.cess?.fees || 0) + (cash?.cess?.others || 0)
  );

  const totalCredit = (credit?.igst || 0) + (credit?.cgst || 0) + (credit?.sgst || 0) + (credit?.cess || 0);
  const totalLiability = (liability?.igst || 0) + (liability?.cgst || 0) + (liability?.sgst || 0) + (liability?.cess || 0);

  return (
    <div className="container" style={{ padding: '30px 20px', minHeight: '75vh' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', borderBottom: '2px solid #E2E8F0', paddingBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: '#18436B', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={24} /> Electronic Tax Ledgers & Registers
          </h2>
          <p style={{ color: '#64748B', fontSize: '0.88rem', margin: '3px 0 0 0' }}>
            {currentTaxpayer.tradeName} ({currentTaxpayer.gstin})
          </p>
        </div>

        <button onClick={loadLedgers} className="btn btn-outline btn-sm">
          <RefreshCw size={13} /> Refresh Balances
        </button>
      </div>

      {/* Ledger Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '22px', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setActiveLedgerTab('cash')}
          className={`btn ${activeLedgerTab === 'cash' ? 'btn-primary' : 'btn-outline'}`}
          style={{ fontWeight: 600 }}
        >
          Electronic Cash Ledger: ₹{totalCash.toLocaleString('en-IN')}
        </button>
        <button 
          onClick={() => setActiveLedgerTab('credit')}
          className={`btn ${activeLedgerTab === 'credit' ? 'btn-primary' : 'btn-outline'}`}
          style={{ fontWeight: 600 }}
        >
          Electronic Credit Ledger: ₹{totalCredit.toLocaleString('en-IN')}
        </button>
        <button 
          onClick={() => setActiveLedgerTab('liability')}
          className={`btn ${activeLedgerTab === 'liability' ? 'btn-primary' : 'btn-outline'}`}
          style={{ fontWeight: 600 }}
        >
          Electronic Liability Register: ₹{totalLiability.toLocaleString('en-IN')}
        </button>
      </div>

      {/* 1. CASH LEDGER */}
      {activeLedgerTab === 'cash' && (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#18436B', margin: 0, fontWeight: 700 }}>Form GST PMT-05: Electronic Cash Ledger</h3>
              <p style={{ fontSize: '0.82rem', color: '#64748B', margin: '3px 0 0 0' }}>
                Real-time cash balance available across Major Heads & Minor Heads for tax payment
              </p>
            </div>
            <button onClick={() => onNavigate('payments')} className="btn btn-success btn-sm" style={{ fontWeight: 600 }}>
              <Plus size={14} /> Add Cash via Challan
            </button>
          </div>

          <div className="table-responsive">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Major Head</th>
                  <th style={{ textAlign: 'right' }}>Tax (₹)</th>
                  <th style={{ textAlign: 'right' }}>Interest (₹)</th>
                  <th style={{ textAlign: 'right' }}>Penalty (₹)</th>
                  <th style={{ textAlign: 'right' }}>Fees (₹)</th>
                  <th style={{ textAlign: 'right' }}>Others (₹)</th>
                  <th style={{ textAlign: 'right' }}>Total (₹)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Integrated Tax (IGST)', data: cash?.igst },
                  { name: 'Central Tax (CGST)', data: cash?.cgst },
                  { name: 'State Tax (SGST)', data: cash?.sgst },
                  { name: 'GST Compensation Cess', data: cash?.cess },
                ].map((row, idx) => {
                  const rTotal = (row.data?.tax || 0) + (row.data?.interest || 0) + (row.data?.penalty || 0) + (row.data?.fees || 0) + (row.data?.others || 0);
                  return (
                    <tr key={idx}>
                      <td><strong>{row.name}</strong></td>
                      <td style={{ textAlign: 'right' }}>₹{(row.data?.tax || 0).toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right' }}>₹{(row.data?.interest || 0).toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right' }}>₹{(row.data?.penalty || 0).toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right' }}>₹{(row.data?.fees || 0).toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right' }}>₹{(row.data?.others || 0).toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right', fontWeight: 800, color: '#059669' }}>₹{rTotal.toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ background: '#F8FAFC', fontWeight: 800 }}>
                  <td>TOTAL AVAILABLE CASH</td>
                  <td style={{ textAlign: 'right' }}>₹{((cash?.igst?.tax || 0) + (cash?.cgst?.tax || 0) + (cash?.sgst?.tax || 0) + (cash?.cess?.tax || 0)).toLocaleString('en-IN')}</td>
                  <td style={{ textAlign: 'right' }}>₹{((cash?.igst?.interest || 0) + (cash?.cgst?.interest || 0) + (cash?.sgst?.interest || 0) + (cash?.cess?.interest || 0)).toLocaleString('en-IN')}</td>
                  <td style={{ textAlign: 'right' }}>₹{((cash?.igst?.penalty || 0) + (cash?.cgst?.penalty || 0) + (cash?.sgst?.penalty || 0) + (cash?.cess?.penalty || 0)).toLocaleString('en-IN')}</td>
                  <td style={{ textAlign: 'right' }}>₹{((cash?.igst?.fees || 0) + (cash?.cgst?.fees || 0) + (cash?.sgst?.fees || 0) + (cash?.cess?.fees || 0)).toLocaleString('en-IN')}</td>
                  <td style={{ textAlign: 'right' }}>₹{((cash?.igst?.others || 0) + (cash?.cgst?.others || 0) + (cash?.sgst?.others || 0) + (cash?.cess?.others || 0)).toLocaleString('en-IN')}</td>
                  <td style={{ textAlign: 'right', fontSize: '1.05rem', color: '#18436B' }}>₹{totalCash.toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* 2. CREDIT LEDGER */}
      {activeLedgerTab === 'credit' && (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '18px' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#18436B', margin: 0, fontWeight: 700 }}>Form GST PMT-02: Electronic Credit Ledger</h3>
            <p style={{ fontSize: '0.82rem', color: '#64748B', margin: '3px 0 0 0' }}>
              Input Tax Credit (ITC) accrued from inward supplies filed by suppliers in Form GSTR-2B
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{ background: '#EFF6FF', padding: '16px 20px', borderRadius: '8px', border: '1px solid #BFDBFE' }}>
              <div style={{ fontSize: '0.8rem', color: '#1E40AF', fontWeight: 600 }}>INTEGRATED TAX (IGST) ITC</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#18436B', marginTop: '4px' }}>₹{(credit?.igst || 0).toLocaleString('en-IN')}</div>
              <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Eligible for inter-state & intra-state offset</span>
            </div>
            <div style={{ background: '#EFF6FF', padding: '16px 20px', borderRadius: '8px', border: '1px solid #BFDBFE' }}>
              <div style={{ fontSize: '0.8rem', color: '#1E40AF', fontWeight: 600 }}>CENTRAL TAX (CGST) ITC</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#18436B', marginTop: '4px' }}>₹{(credit?.cgst || 0).toLocaleString('en-IN')}</div>
              <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Eligible for CGST & IGST offset</span>
            </div>
            <div style={{ background: '#EFF6FF', padding: '16px 20px', borderRadius: '8px', border: '1px solid #BFDBFE' }}>
              <div style={{ fontSize: '0.8rem', color: '#1E40AF', fontWeight: 600 }}>STATE TAX (SGST) ITC</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#18436B', marginTop: '4px' }}>₹{(credit?.sgst || 0).toLocaleString('en-IN')}</div>
              <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Eligible for SGST & IGST offset</span>
            </div>
            <div style={{ background: '#EFF6FF', padding: '16px 20px', borderRadius: '8px', border: '1px solid #BFDBFE' }}>
              <div style={{ fontSize: '0.8rem', color: '#1E40AF', fontWeight: 600 }}>GST CESS ITC</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#18436B', marginTop: '4px' }}>₹{(credit?.cess || 0).toLocaleString('en-IN')}</div>
              <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Eligible for Cess offset only</span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Tax Head</th>
                  <th style={{ textAlign: 'right' }}>Opening Balance (₹)</th>
                  <th style={{ textAlign: 'right' }}>Credit Added (GSTR-2B) (₹)</th>
                  <th style={{ textAlign: 'right' }}>ITC Utilized / Reversed (₹)</th>
                  <th style={{ textAlign: 'right' }}>Available Closing Balance (₹)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Integrated Tax (IGST)', bal: credit?.igst || 0 },
                  { name: 'Central Tax (CGST)', bal: credit?.cgst || 0 },
                  { name: 'State Tax (SGST)', bal: credit?.sgst || 0 },
                  { name: 'GST Cess', bal: credit?.cess || 0 },
                ].map((row, i) => (
                  <tr key={i}>
                    <td><strong>{row.name}</strong></td>
                    <td style={{ textAlign: 'right' }}>₹{row.bal > 0 ? (row.bal * 0.7).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : '0'}</td>
                    <td style={{ textAlign: 'right', color: '#059669', fontWeight: 600 }}>+₹{row.bal > 0 ? (row.bal * 0.3).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : '0'}</td>
                    <td style={{ textAlign: 'right', color: '#DC2626' }}>-₹0</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#18436B' }}>₹{row.bal.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#F8FAFC', fontWeight: 800 }}>
                  <td colSpan="4">TOTAL PROVISIONAL & CONFIRMED ITC</td>
                  <td style={{ textAlign: 'right', fontSize: '1.05rem', color: '#059669' }}>₹{totalCredit.toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* 3. LIABILITY REGISTER */}
      {activeLedgerTab === 'liability' && (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '18px' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#18436B', margin: 0, fontWeight: 700 }}>Form GST PMT-01: Electronic Liability Register</h3>
            <p style={{ fontSize: '0.82rem', color: '#64748B', margin: '3px 0 0 0' }}>
              Record of liabilities toward tax, interest, late fees, and penalty created from return filings and statutory demands
            </p>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <h4 style={{ fontSize: '0.95rem', color: '#18436B', marginBottom: '10px' }}>
              Part I: Return Related Liabilities
            </h4>
            <div className="table-responsive">
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Return Form</th>
                    <th>Tax Period</th>
                    <th style={{ textAlign: 'right' }}>IGST (₹)</th>
                    <th style={{ textAlign: 'right' }}>CGST (₹)</th>
                    <th style={{ textAlign: 'right' }}>SGST (₹)</th>
                    <th style={{ textAlign: 'right' }}>Cess (₹)</th>
                    <th style={{ textAlign: 'right' }}>Total (₹)</th>
                    <th style={{ textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>GSTR-3B</strong> (Monthly Return)</td>
                    <td>September 2026</td>
                    <td style={{ textAlign: 'right' }}>₹{(liability?.igst || 0).toLocaleString('en-IN')}</td>
                    <td style={{ textAlign: 'right' }}>₹{(liability?.cgst || 0).toLocaleString('en-IN')}</td>
                    <td style={{ textAlign: 'right' }}>₹{(liability?.sgst || 0).toLocaleString('en-IN')}</td>
                    <td style={{ textAlign: 'right' }}>₹{(liability?.cess || 0).toLocaleString('en-IN')}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{totalLiability.toLocaleString('en-IN')}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge ${totalLiability === 0 ? 'badge-success' : 'badge-warning'}`}>
                        {totalLiability === 0 ? 'DISCHARGED' : 'PENDING'}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '0.95rem', color: '#18436B', marginBottom: '10px' }}>
              Part II: Other Than Return Related Liabilities (Demand Orders / DRC-07)
            </h4>
            <div style={{ background: '#F8FAFC', padding: '22px', borderRadius: '8px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
              <CheckCircle2 size={34} color="#059669" style={{ margin: '0 auto 8px auto' }} />
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#065F46' }}>No Outstanding Demands Pending</div>
              <p style={{ fontSize: '0.84rem', color: '#64748B', margin: '4px 0 0 0' }}>
                All statutory demand notices, show-cause orders, and compounding fees have been settled.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
