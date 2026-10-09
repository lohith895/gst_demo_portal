import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Search, AlertCircle, FileText } from 'lucide-react';
import { api } from '../../services/api';

export default function VerifyRfn() {
  const [rfn, setRfn] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!rfn.trim()) {
      setError('Please enter a Document Reference Number (RFN)');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const data = await api.verifyRfn(rfn.trim());
      setResult(data);
    } catch (e) {
      setError('Verification service unavailable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '30px 20px', minHeight: '65vh' }}>
      <div style={{ marginBottom: '25px', borderBottom: '2px solid #E2E8F0', paddingBottom: '12px' }}>
        <h2 style={{ fontSize: '1.6rem', color: '#18436B', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={24} color="#059669" /> Verify Document Reference Number (RFN)
        </h2>
        <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
          Verify the authenticity of notices, orders, or letters issued by State/Central GST authorities containing an RFN or DIN.
        </p>
      </div>

      <div className="card" style={{ maxWidth: '650px', marginBottom: '25px', padding: '22px' }}>
        <form onSubmit={handleVerify}>
          <label className="form-label">Reference Number (RFN) / DIN</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text"
              placeholder="e.g. ZA2705260001928"
              value={rfn}
              onChange={(e) => setRfn(e.target.value.toUpperCase())}
              className="form-input"
              style={{ fontWeight: 600, letterSpacing: '0.5px' }}
            />
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0 22px' }}>
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </div>
          <div style={{ marginTop: '8px', fontSize: '0.78rem', color: '#64748B' }}>
            Sample Reference Number: <button type="button" onClick={() => setRfn('ZA2705260001928')} style={{ background: 'none', border: 'none', color: '#2563EB', cursor: 'pointer', textDecoration: 'underline' }}>ZA2705260001928</button>
          </div>
        </form>

        {error && (
          <div style={{ marginTop: '14px', color: '#DC2626', fontSize: '0.86rem' }}>
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="card" style={{ maxWidth: '650px', border: result.valid ? '1px solid #86EFAC' : '1px solid #FECACA', padding: '24px' }}>
          {result.valid ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#059669', marginBottom: '14px' }}>
                <CheckCircle2 size={26} />
                <div>
                  <h3 style={{ fontSize: '1.2rem', color: '#059669', margin: 0 }}>Valid Official Document</h3>
                  <p style={{ fontSize: '0.8rem', color: '#64748B', margin: 0 }}>Verified against GSTN Central Registry</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', fontSize: '0.88rem', background: '#F8FAFC', padding: '16px', borderRadius: '8px' }}>
                <div>
                  <span style={{ color: '#64748B', fontSize: '0.75rem', display: 'block' }}>Reference Number</span>
                  <strong>{result.referenceNo}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', fontSize: '0.75rem', display: 'block' }}>Document Identification (DIN)</span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{result.din}</span>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ color: '#64748B', fontSize: '0.75rem', display: 'block' }}>Document Subject / Type</span>
                  <strong>{result.documentType}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B', fontSize: '0.75rem', display: 'block' }}>Issuance Date</span>
                  <span>{result.issueDate}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B', fontSize: '0.75rem', display: 'block' }}>Target GSTIN</span>
                  <strong>{result.gstin}</strong>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ color: '#64748B', fontSize: '0.75rem', display: 'block' }}>Issuing Authority</span>
                  <span>{result.issuingAuthority}</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#DC2626' }}>
              <XCircle size={28} />
              <div>
                <h4 style={{ margin: 0, color: '#DC2626' }}>Document Reference Not Found</h4>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: '#64748B' }}>{result.message}</p>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
