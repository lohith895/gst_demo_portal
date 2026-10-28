import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  ExternalLink,
  Search,
  Download,
  CreditCard,
  Send,
  FileText,
  Clock,
  LogOut,
  X,
  ChevronRight
} from 'lucide-react';
import { api } from '../../services/api';

function formatInr(val) {
  if (val === undefined || val === null || isNaN(val)) return '0.00';
  return Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function StepwayBankApp({ onNavigateHome }) {
  // Query / hash session ID
  const getSessionIdFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('sessionId')) return params.get('sessionId');
    const hash = window.location.hash;
    if (hash.includes('sessionId=')) {
      const match = hash.match(/sessionId=([^&]+)/);
      return match ? match[1] : null;
    }
    return null;
  };

  const [sessionId, setSessionId] = useState(getSessionIdFromUrl);
  const [sessionData, setSessionData] = useState(null);
  const [loadingSession, setLoadingSession] = useState(false);

  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [demoUser, setDemoUser] = useState(null);

  // Navigation within bank: 'dashboard' | 'transfers'
  const [bankTab, setBankTab] = useState('dashboard');
  const [transferSubTab, setTransferSubTab] = useState('within_bank');

  // Dashboard Data
  const [dashboardData, setDashboardData] = useState(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  // Transfer Form State
  const [selectedBeneficiary, setSelectedBeneficiary] = useState('gst_portal');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferPurpose, setTransferPurpose] = useState('GST Challan Tax Payment');
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [transferSuccess, setTransferSuccess] = useState(null);
  const [transferError, setTransferError] = useState(null);

  // Load session data if present
  useEffect(() => {
    if (sessionId) {
      setLoadingSession(true);
      api.getDemoBankSession(sessionId)
        .then(res => {
          setSessionData(res);
          if (res?.amount) setTransferAmount(String(res.amount));
        })
        .catch(err => {
          console.warn('Could not load session:', err);
        })
        .finally(() => setLoadingSession(false));
    }
  }, [sessionId]);

  // Load dashboard data once authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setLoadingDashboard(true);
      api.getDemoBankDashboard(sessionId)
        .then(res => {
          setDashboardData(res);
          if (res?.primaryAccount?.balance !== undefined && !transferAmount && sessionData?.amount) {
            setTransferAmount(String(sessionData.amount));
          }
        })
        .catch(err => console.error('Dashboard load error:', err))
        .finally(() => setLoadingDashboard(false));
    }
  }, [isAuthenticated, sessionId]);

  // Login Handler
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!userId.trim() || !password.trim()) {
      setLoginError('Please enter both Demo User ID and password.');
      return;
    }

    try {
      setIsLoggingIn(true);
      setLoginError(null);
      const res = await api.loginDemoBank({
        username: userId.trim(),
        password: password.trim(),
        sessionId: sessionId || ''
      });

      if (res.success) {
        setIsAuthenticated(true);
        setDemoUser(res);
        if (sessionData) {
          // If a GST payment session is active, user is guided to complete it
          setBankTab('dashboard');
        }
      }
    } catch (err) {
      console.error('Login failed:', err);
      setLoginError(err.message || 'Invalid demo user ID or password. Use configured credentials.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Quick fill helper for testing ease
  const handleQuickFill = () => {
    setUserId('demouser');
    setPassword('Demo@1234');
    setLoginError(null);
  };

  // Authorize Transfer
  const handleAuthorizeTransfer = async () => {
    if (!sessionId) {
      alert('No active payment session linked. Transfer simulated for demo.');
      return;
    }

    try {
      setIsAuthorizing(true);
      setTransferError(null);

      const res = await api.authorizeDemoBankTransfer({
        sessionId,
        accountId: dashboardData?.primaryAccount?.accountNumber || 'STB-00829',
        beneficiaryNickname: selectedBeneficiary
      });

      if (res.success) {
        setTransferSuccess(res);

        // Notify parent window (GST Portal) if opened via window.open
        if (window.opener && !window.opener.closed) {
          try {
            window.opener.postMessage({
              type: 'STEPWAY_PAYMENT_SUCCESS',
              sessionId,
              cpin: res.cpin,
              cin: res.cin,
              brn: res.brn,
              amount: res.amount,
              filingStatus: res.filingStatus
            }, window.location.origin);
          } catch (e) {
            console.warn('postMessage to opener failed:', e);
          }
        }

        // Auto-redirect to callback return page after 2.5 seconds
        setTimeout(() => {
          window.location.hash = `#/demo-bank/callback?sessionId=${sessionId}`;
        }, 2200);
      }
    } catch (err) {
      console.error('Authorize transfer error:', err);
      setTransferError(err.message || 'Transfer failed. Check balance and try again.');
    } finally {
      setIsAuthorizing(false);
    }
  };

  // Return to callback manually
  const handleReturnToPortal = () => {
    if (sessionId) {
      window.location.hash = `#/demo-bank/callback?sessionId=${sessionId}`;
    } else {
      if (onNavigateHome) onNavigateHome();
      else window.location.hash = '#/dashboard';
    }
  };

  // Logout handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    setDemoUser(null);
    setUserId('');
    setPassword('');
    setBankTab('dashboard');
  };

  // =========================================================================
  // VIEW 1: LOGIN PAGE (Exact match to Image 1)
  // =========================================================================
  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', fontFamily: 'Arial, Roboto, sans-serif' }}>
        
        {/* Top Header */}
        <header style={{ padding: '16px 36px', display: 'flex', alignItems: 'center', borderBottom: '1px solid #E5E7EB' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              backgroundColor: '#064E3B',
              borderRadius: '6px',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '17px'
            }}>
              ST
            </div>
            <div>
              <div style={{ color: '#064E3B', fontWeight: 800, fontSize: '16px', letterSpacing: '0.4px' }}>
                STEPWAY TRAININGS BANK
              </div>
              <div style={{ color: '#047857', fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.6px' }}>
                DEMO • SAMPLE DATA ONLY
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section (Deep Green Background) */}
        <div style={{
          flex: 1,
          backgroundColor: '#0B4D3C',
          padding: '48px 48px 60px 48px',
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 480px) 1fr',
          gap: '60px',
          alignItems: 'center'
        }}>

          {/* Left Column: Heading + Login Card */}
          <div>
            <div style={{ color: '#A7F3D0', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', marginBottom: '8px' }}>
              SIMPLE. SECURE. PRACTICE.
            </div>
            <h1 style={{ color: '#FFFFFF', fontSize: '36px', fontWeight: 800, lineHeight: '1.2', margin: '0 0 14px 0' }}>
              Your banking workspace,<br />for training and demos.
            </h1>
            <p style={{ color: '#D1FAE5', fontSize: '13.5px', lineHeight: '1.5', margin: '0 0 28px 0', maxWidth: '420px' }}>
              Explore sample accounts, beneficiaries and simulated transfers. No real bank connection or money movement.
            </p>

            {/* Login Card (White Card) */}
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              padding: '28px 32px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3), 0 10px 10px -5px rgba(0,0,0,0.2)',
              maxWidth: '430px'
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#064E3B', margin: '0 0 4px 0' }}>
                Welcome to Internet Banking
              </h2>
              <p style={{ fontSize: '12.5px', color: '#64748B', margin: '0 0 20px 0' }}>
                Use demo-only access to explore the prototype.
              </p>

              {sessionData && (
                <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '6px', padding: '10px 14px', marginBottom: '16px', fontSize: '12.5px' }}>
                  <div style={{ fontWeight: 700, color: '#166534' }}>Pending GST Payment Request</div>
                  <div style={{ color: '#15803D', marginTop: '2px' }}>
                    Challan CPIN: <strong>{sessionData.cpin}</strong> • Amount: <strong>₹{formatInr(sessionData.amount)}</strong>
                  </div>
                </div>
              )}

              {loginError && (
                <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: '6px', padding: '10px 14px', marginBottom: '16px', color: '#B91C1C', fontSize: '12.5px' }}>
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Demo User ID
                  </label>
                  <input
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="Enter demo user ID"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      fontSize: '13.5px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Demo password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter demo password"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      fontSize: '13.5px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {/* Red warning text matching Image 1 */}
                <div style={{ color: '#DC2626', fontSize: '11px', marginBottom: '16px', fontWeight: 500 }}>
                  Prototype only • Never enter real banking credentials.
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  style={{
                    width: '100%',
                    backgroundColor: '#047857',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '11px',
                    fontSize: '14px',
                    fontWeight: 700,
                    cursor: isLoggingIn ? 'not-allowed' : 'pointer',
                    transition: 'background-color 0.15s ease'
                  }}
                >
                  {isLoggingIn ? 'Verifying...' : 'Continue to demo dashboard'}
                </button>
              </form>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '11.5px', color: '#64748B' }}>
                <span>Demo credentials are configured by the application owner.</span>
                <button
                  type="button"
                  onClick={handleQuickFill}
                  style={{ background: 'none', border: 'none', color: '#047857', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                >
                  Auto-fill demo
                </button>
              </div>
            </div>

          </div>

          {/* Right Column: Stepway Branding Card matching Image 1 */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              backgroundColor: '#137A5B',
              borderRadius: '20px',
              padding: '36px 40px',
              width: '100%',
              maxWidth: '440px',
              color: '#FFFFFF',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)'
            }}>
              <div style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px' }}>STEPWAY</div>
              <div style={{ fontSize: '14px', color: '#D1FAE5', marginBottom: '32px' }}>
                A safe space to learn digital banking flows.
              </div>

              {/* White card inside with 00,000.00 placeholder (Image 1) */}
              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                padding: '22px 28px',
                color: '#0F172A'
              }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', letterSpacing: '0.5px' }}>
                  SAMPLE ACCOUNT BALANCE
                </div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
                  ₹ 00,000.00
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Footer matching Image 1 */}
        <footer style={{ padding: '24px 36px', borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#64748B' }}>
          <div style={{ fontWeight: 700, letterSpacing: '0.4px', color: '#475569' }}>
            FICTIONAL TRAINING DEMO — NO REAL BANKING SERVICES
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ cursor: 'pointer' }}>Help</span>
            <span>•</span>
            <span style={{ cursor: 'pointer' }}>Security tips</span>
            <span>•</span>
            <span style={{ cursor: 'pointer' }}>Accessibility</span>
          </div>
        </footer>

      </div>
    );
  }

  // =========================================================================
  // VIEW 2: AUTHENTICATED BANK DASHBOARD (Exact match to Image 2)
  // =========================================================================
  const primaryAccount = dashboardData?.primaryAccount;
  const currentBalance = primaryAccount?.balance || 1987.48;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F8FAFC', display: 'flex', flexDirection: 'column', fontFamily: 'Arial, Roboto, sans-serif' }}>
      
      {/* Top Header matching Image 2 */}
      <header style={{ backgroundColor: '#FFFFFF', padding: '14px 36px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            backgroundColor: '#064E3B',
            borderRadius: '6px',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '16px'
          }}>
            ST
          </div>
          <div>
            <div style={{ color: '#064E3B', fontWeight: 800, fontSize: '15px' }}>
              STEPWAY TRAININGS BANK
            </div>
            <div style={{ color: '#047857', fontSize: '10px', fontWeight: 700 }}>
              DEMO • SAMPLE DATA ONLY
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', fontSize: '13px' }}>
          <span style={{ color: '#064E3B', fontWeight: 700 }}>
            Welcome, Demo User
          </span>
          <span style={{ color: '#94A3B8' }}>•</span>
          <span style={{ color: '#064E3B', fontWeight: 600, cursor: 'pointer' }}>
            Search accounts and transfers
          </span>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'none',
              border: '1px solid #CBD5E1',
              borderRadius: '4px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#64748B',
              cursor: 'pointer'
            }}
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main style={{ flex: 1, padding: '32px 40px', maxWidth: '1200px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        
        {/* If user switched to transfers tab (Image 3) */}
        {bankTab === 'transfers' ? (
          <div>
            {/* Fund Transfers Header */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                  Fund transfers
                </h1>
                <button
                  onClick={() => setBankTab('dashboard')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#064E3B',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  &larr; Back to dashboard
                </button>
              </div>
              <p style={{ color: '#64748B', fontSize: '13.5px', margin: 0 }}>
                Create a simulated transfer using sample beneficiary data.
              </p>
            </div>

            {/* Top Navigation Tabs */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '6px', border: '1px solid #E2E8F0', padding: '0 20px', marginBottom: '20px', display: 'flex', gap: '32px', fontSize: '13.5px' }}>
              <div style={{ padding: '14px 0', borderBottom: '3px solid #064E3B', fontWeight: 700, color: '#064E3B', cursor: 'pointer' }}>
                Transfers
              </div>
              <div style={{ padding: '14px 0', color: '#64748B', cursor: 'pointer' }}>Quick pay</div>
              <div style={{ padding: '14px 0', color: '#64748B', cursor: 'pointer' }}>Multiple internal transfers</div>
            </div>

            {/* Sub-tabs matching Image 3 */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
              <button
                onClick={() => setTransferSubTab('own_accounts')}
                style={{
                  padding: '9px 24px',
                  borderRadius: '4px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: transferSubTab === 'own_accounts' ? '#047857' : '#FFFFFF',
                  color: transferSubTab === 'own_accounts' ? '#FFFFFF' : '#64748B',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Own accounts
              </button>

              <button
                onClick={() => setTransferSubTab('within_bank')}
                style={{
                  padding: '9px 24px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: transferSubTab === 'within_bank' ? '#064E3B' : '#FFFFFF',
                  color: transferSubTab === 'within_bank' ? '#FFFFFF' : '#64748B',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Within bank
              </button>

              <button
                onClick={() => setTransferSubTab('other_bank')}
                style={{
                  padding: '9px 24px',
                  borderRadius: '4px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: transferSubTab === 'other_bank' ? '#047857' : '#FFFFFF',
                  color: transferSubTab === 'other_bank' ? '#FFFFFF' : '#64748B',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Other bank
              </button>
            </div>

            {/* Transfer Grid (Form on left, Info card on right) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '28px' }}>
              
              {/* Left Column: Transfer Form */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '24px' }}>
                
                {/* PAYMENT FROM */}
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ backgroundColor: '#D1FAE5', color: '#064E3B', padding: '8px 14px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '12px' }}>
                    PAYMENT FROM
                  </div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                    Select source account
                  </label>
                  <div style={{ padding: '10px 14px', backgroundColor: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '4px', fontSize: '13.5px', color: '#0F172A', fontWeight: 600 }}>
                    STEPWAY TRAININGS • DEMO ACCOUNT (•• 0829) — Available: ₹ {formatInr(currentBalance)}
                  </div>
                </div>

                {/* PAYMENT TO */}
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ backgroundColor: '#D1FAE5', color: '#064E3B', padding: '8px 14px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '12px' }}>
                    PAYMENT TO
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
                      Choose recipient source
                    </div>
                    <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#1E293B' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input type="radio" name="rec_source" defaultChecked style={{ accentColor: '#064E3B' }} />
                        <span>Beneficiaries</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#64748B' }}>
                        <input type="radio" name="rec_source" disabled />
                        <span>Drafts</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: '#64748B' }}>
                        <input type="radio" name="rec_source" disabled />
                        <span>Templates</span>
                      </label>
                    </div>
                  </div>

                  {/* Beneficiary Table matching Image 3 */}
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: '4px', overflow: 'hidden', marginBottom: '20px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
                          <th style={{ padding: '10px 14px', width: '30px' }}></th>
                          <th style={{ padding: '10px 14px' }}>Beneficiary nickname</th>
                          <th style={{ padding: '10px 14px' }}>Beneficiary name</th>
                          <th style={{ padding: '10px 14px' }}>Demo account reference</th>
                          <th style={{ padding: '10px 14px' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sessionData && (
                          <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F0FDF4' }}>
                            <td style={{ padding: '10px 14px' }}>
                              <input
                                type="radio"
                                name="selected_bene"
                                value="gst_portal"
                                checked={selectedBeneficiary === 'gst_portal'}
                                onChange={() => setSelectedBeneficiary('gst_portal')}
                                style={{ accentColor: '#064E3B' }}
                              />
                            </td>
                            <td style={{ padding: '10px 14px', fontWeight: 700, color: '#064E3B' }}>GST Portal Challan</td>
                            <td style={{ padding: '10px 14px' }}>Goods and Services Tax Network</td>
                            <td style={{ padding: '10px 14px' }}>CPIN: {sessionData.cpin}</td>
                            <td style={{ padding: '10px 14px', color: '#059669', fontWeight: 700 }}>Active</td>
                          </tr>
                        )}
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '10px 14px' }}>
                            <input
                              type="radio"
                              name="selected_bene"
                              value="sample_supplier"
                              checked={selectedBeneficiary === 'sample_supplier'}
                              onChange={() => setSelectedBeneficiary('sample_supplier')}
                              style={{ accentColor: '#064E3B' }}
                            />
                          </td>
                          <td style={{ padding: '10px 14px', fontWeight: 600 }}>Sample supplier</td>
                          <td style={{ padding: '10px 14px' }}>Demo beneficiary A</td>
                          <td style={{ padding: '10px 14px' }}>•••• •••• 0599</td>
                          <td style={{ padding: '10px 14px', color: '#059669', fontWeight: 700 }}>Active</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '10px 14px' }}>
                            <input
                              type="radio"
                              name="selected_bene"
                              value="sample_customer"
                              checked={selectedBeneficiary === 'sample_customer'}
                              onChange={() => setSelectedBeneficiary('sample_customer')}
                              style={{ accentColor: '#064E3B' }}
                            />
                          </td>
                          <td style={{ padding: '10px 14px', fontWeight: 600 }}>Sample customer</td>
                          <td style={{ padding: '10px 14px' }}>Demo beneficiary B</td>
                          <td style={{ padding: '10px 14px' }}>•••• •••• 0820</td>
                          <td style={{ padding: '10px 14px', color: '#059669', fontWeight: 700 }}>Active</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Amount to transfer */}
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Transfer Amount (INR)
                    </label>
                    <input
                      type="text"
                      value={transferAmount}
                      readOnly={Boolean(sessionData)}
                      onChange={(e) => setTransferAmount(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        border: '1px solid #CBD5E1',
                        borderRadius: '4px',
                        fontSize: '15px',
                        fontWeight: 700,
                        color: '#0F172A',
                        backgroundColor: sessionData ? '#F1F5F9' : '#FFFFFF',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>

                {transferError && (
                  <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', borderRadius: '4px', padding: '10px 14px', fontSize: '12.5px', marginBottom: '16px' }}>
                    {transferError}
                  </div>
                )}

                {/* Transfer Success Alert */}
                {transferSuccess && (
                  <div style={{ backgroundColor: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534', borderRadius: '6px', padding: '16px', marginBottom: '20px' }}>
                    <div style={{ fontWeight: 800, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 size={18} />
                      Simulated Transfer Authorized Successfully!
                    </div>
                    <div style={{ fontSize: '13px', marginTop: '6px' }}>
                      BRN: <strong>{transferSuccess.brn}</strong> • CIN: <strong>{transferSuccess.cin}</strong>
                    </div>
                    <div style={{ fontSize: '12.5px', marginTop: '4px', color: '#15803D' }}>
                      Filing Status: <strong>{transferSuccess.filingStatus}</strong>. Redirecting back to GST portal...
                    </div>
                    <button
                      onClick={handleReturnToPortal}
                      style={{
                        marginTop: '12px',
                        backgroundColor: '#166534',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 18px',
                        borderRadius: '4px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontSize: '12.5px'
                      }}
                    >
                      Return to GST Portal Now
                    </button>
                  </div>
                )}

                {/* Action Buttons matching Image 3 */}
                {!transferSuccess && (
                  <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                    <button
                      type="button"
                      disabled={isAuthorizing}
                      onClick={handleAuthorizeTransfer}
                      style={{
                        backgroundColor: '#064E3B',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '10px 22px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: isAuthorizing ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {isAuthorizing ? 'Authorizing...' : 'Simulate transfer'}
                    </button>

                    <button
                      type="button"
                      style={{
                        backgroundColor: '#047857',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '10px 22px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Save as draft
                    </button>

                    <button
                      type="button"
                      onClick={() => setBankTab('dashboard')}
                      style={{
                        backgroundColor: '#047857',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '10px 22px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={() => setBankTab('dashboard')}
                      style={{
                        backgroundColor: '#064E3B',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '10px 22px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Back to dashboard
                    </button>
                  </div>
                )}

              </div>

              {/* Right Column: Demo Transfer Information Box matching Image 3 */}
              <div>
                <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '24px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#064E3B', margin: '0 0 12px 0' }}>
                    Demo transfer information
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 16px 0' }}>
                    Use this screen to test the transfer journey.
                  </p>

                  <ul style={{ paddingLeft: '18px', margin: '0 0 24px 0', fontSize: '12.5px', color: '#334155', lineHeight: '1.6' }}>
                    <li style={{ marginBottom: '8px' }}>Accounts and beneficiaries should load from your application API.</li>
                    <li style={{ marginBottom: '8px' }}>Validation and limits belong to the demo backend.</li>
                    <li style={{ marginBottom: '8px' }}>Confirmations update simulated transaction records only.</li>
                    <li>No real bank or payment network is contacted.</li>
                  </ul>

                  {/* Yellow Badge matching Image 3 */}
                  <div style={{
                    backgroundColor: '#FEF3C7',
                    border: '1px solid #FDE68A',
                    borderRadius: '6px',
                    padding: '12px 14px',
                    color: '#92400E',
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '0.5px',
                    textAlign: 'center'
                  }}>
                    DEMO ONLY — NO REAL MONEY MOVES
                  </div>
                </div>
              </div>

            </div>

          </div>
        ) : (
          /* Main Dashboard View (Image 2) */
          <div>
            
            {/* Active Payment Session Banner */}
            {sessionData && (
              <div style={{
                backgroundColor: '#ECFDF5',
                border: '1.5px solid #10B981',
                borderRadius: '8px',
                padding: '18px 24px',
                marginBottom: '26px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#047857', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
                    ACTION REQUIRED • PENDING GST NET BANKING PAYMENT
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#064E3B', marginTop: '2px' }}>
                    Payment request for Challan #{sessionData.cpin}
                  </div>
                  <div style={{ fontSize: '13px', color: '#065F46', marginTop: '2px' }}>
                    Taxpayer: <strong>{sessionData.taxpayerName || 'GNCS PRIVATE LIMITED'}</strong> • Amount: <strong>₹ {formatInr(sessionData.amount)}</strong>
                  </div>
                </div>
                <button
                  onClick={() => setBankTab('transfers')}
                  style={{
                    backgroundColor: '#064E3B',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '10px 22px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  Authorize Payment <ArrowRight size={16} />
                </button>
              </div>
            )}

            {/* Section: Your Accounts matching Image 2 */}
            <div style={{ marginBottom: '22px' }}>
              <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0' }}>
                Your accounts
              </h1>
              <p style={{ color: '#64748B', fontSize: '13.5px', margin: 0 }}>
                Overview of your demo banking profile
              </p>
            </div>

            {/* 5 Green Stat Cards matching Image 2 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '16px',
              marginBottom: '28px'
            }}>
              {/* Card 1: Current & Savings */}
              <div style={{ backgroundColor: '#0B6E4F', color: '#FFFFFF', borderRadius: '10px', padding: '18px 20px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '4px' }}>Current & Savings</div>
                <div style={{ fontSize: '11px', color: '#D1FAE5', marginBottom: '14px' }}>1 sample account</div>
                <div style={{ fontSize: '22px', fontWeight: 800 }}>₹ {formatInr(currentBalance)}</div>
              </div>

              {/* Card 2: Term Deposits */}
              <div style={{ backgroundColor: '#0B6E4F', color: '#FFFFFF', borderRadius: '10px', padding: '18px 20px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '4px' }}>Term Deposits</div>
                <div style={{ fontSize: '11px', color: '#D1FAE5', marginBottom: '14px' }}>No sample deposits</div>
                <div style={{ fontSize: '22px', fontWeight: 800 }}>—</div>
              </div>

              {/* Card 3: Retail Loans */}
              <div style={{ backgroundColor: '#0B6E4F', color: '#FFFFFF', borderRadius: '10px', padding: '18px 20px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '4px' }}>Retail Loans</div>
                <div style={{ fontSize: '11px', color: '#D1FAE5', marginBottom: '14px' }}>No sample loans</div>
                <div style={{ fontSize: '22px', fontWeight: 800 }}>—</div>
              </div>

              {/* Card 4: Recurring Deposits */}
              <div style={{ backgroundColor: '#0B6E4F', color: '#FFFFFF', borderRadius: '10px', padding: '18px 20px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '4px' }}>Recurring Deposits</div>
                <div style={{ fontSize: '11px', color: '#D1FAE5', marginBottom: '14px' }}>No sample RD accounts</div>
                <div style={{ fontSize: '22px', fontWeight: 800 }}>—</div>
              </div>

              {/* Card 5: Corporate Loans */}
              <div style={{ backgroundColor: '#0B6E4F', color: '#FFFFFF', borderRadius: '10px', padding: '18px 20px' }}>
                <div style={{ fontSize: '14.5px', fontWeight: 700, marginBottom: '4px' }}>Corporate Loans</div>
                <div style={{ fontSize: '11px', color: '#D1FAE5', marginBottom: '14px' }}>No sample loans</div>
                <div style={{ fontSize: '22px', fontWeight: 800 }}>—</div>
              </div>
            </div>

            {/* Current and Savings Table Box matching Image 2 */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '24px', marginBottom: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#064E3B', margin: 0 }}>
                  Current and Savings
                </h2>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Currency: INR ▾</span>
              </div>

              <div style={{ border: '1px solid #E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
                      <th style={{ padding: '10px 14px' }}>Account description</th>
                      <th style={{ padding: '10px 14px' }}>Product type</th>
                      <th style={{ padding: '10px 14px' }}>Current balance</th>
                      <th style={{ padding: '10px 14px' }}>Equivalent balance</th>
                      <th style={{ padding: '10px 14px' }}>Available balance</th>
                      <th style={{ padding: '10px 14px' }}>Mini statement</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ padding: '14px' }}>
                        <div style={{ fontWeight: 800, color: '#064E3B' }}>STEPWAY TRAININGS • DEMO ACCOUNT</div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Account ending •• 0829</div>
                      </td>
                      <td style={{ padding: '14px', color: '#334155' }}>CA — DEMO CURRENT</td>
                      <td style={{ padding: '14px', fontWeight: 700 }}>₹ {formatInr(currentBalance)}</td>
                      <td style={{ padding: '14px', fontWeight: 700 }}>₹ {formatInr(currentBalance)}</td>
                      <td style={{ padding: '14px', fontWeight: 700 }}>₹ {formatInr(currentBalance)}</td>
                      <td style={{ padding: '14px' }}>
                        <span style={{ color: '#047857', fontWeight: 700, cursor: 'pointer' }}>View &rarr;</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Showing 1 sample account</span>
                <button
                  type="button"
                  style={{
                    backgroundColor: '#064E3B',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Download sample statement
                </button>
              </div>
            </div>

            {/* Two Cards Grid matching Image 2 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '28px' }}>
              
              {/* Card 1: Work snapshot */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '22px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#064E3B', margin: '0 0 16px 0' }}>
                  Work snapshot
                </h3>
                <div style={{ padding: '24px 10px', textAlign: 'center' }}>
                  <div style={{ color: '#0F172A', fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
                    No demo transactions initiated
                  </div>
                  <div style={{ color: '#64748B', fontSize: '12px' }}>
                    Simulated activity will appear here.
                  </div>
                </div>
              </div>

              {/* Card 2: Recent payments */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '22px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#064E3B', margin: '0 0 16px 0' }}>
                  Recent payments
                </h3>
                <div style={{ padding: '24px 10px', textAlign: 'center' }}>
                  <div style={{ color: '#0F172A', fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
                    No simulated payments yet
                  </div>
                  <div style={{ color: '#64748B', fontSize: '12px' }}>
                    Run a demo transfer to populate this activity area.
                  </div>
                </div>
              </div>

            </div>

            {/* Quick links matching Image 2 */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '20px 24px', marginBottom: '24px' }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#064E3B', marginBottom: '18px' }}>
                Quick links
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                <div
                  onClick={() => setBankTab('transfers')}
                  style={{ textAlign: 'center', cursor: 'pointer', padding: '10px 16px', borderRadius: '6px' }}
                >
                  <Send size={22} style={{ color: '#047857', margin: '0 auto 6px auto' }} />
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E293B' }}>Fund transfer</div>
                </div>

                <div
                  onClick={() => setBankTab('transfers')}
                  style={{ textAlign: 'center', cursor: 'pointer', padding: '10px 16px', borderRadius: '6px' }}
                >
                  <Building2 size={22} style={{ color: '#047857', margin: '0 auto 6px auto' }} />
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E293B' }}>GST payments</div>
                </div>

                <div style={{ textAlign: 'center', cursor: 'pointer', padding: '10px 16px', borderRadius: '6px' }}>
                  <CreditCard size={22} style={{ color: '#047857', margin: '0 auto 6px auto' }} />
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E293B' }}>Beneficiaries</div>
                </div>

                <div style={{ textAlign: 'center', cursor: 'pointer', padding: '10px 16px', borderRadius: '6px' }}>
                  <FileText size={22} style={{ color: '#047857', margin: '0 auto 6px auto' }} />
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E293B' }}>Statements</div>
                </div>

                <div style={{ textAlign: 'center', cursor: 'pointer', padding: '10px 16px', borderRadius: '6px' }}>
                  <Clock size={22} style={{ color: '#047857', margin: '0 auto 6px auto' }} />
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E293B' }}>Pending transfers</div>
                </div>
              </div>
            </div>

            {/* Bottom note matching Image 2 */}
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '12px' }}>
              Illustrative balances and activity only. Use API-fed records in the working application.
            </div>

          </div>
        )}

      </main>

    </div>
  );
}
