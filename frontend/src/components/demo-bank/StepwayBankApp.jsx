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
  ChevronRight,
  RotateCw,
  Printer,
  ArrowDownLeft,
  ArrowUpRight,
  FileSpreadsheet
} from 'lucide-react';
import { api } from '../../services/api';

function formatInr(val) {
  if (val === undefined || val === null || isNaN(val)) return '0.00';
  return Number(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function generateRandomCaptcha() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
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

  // Authentication state - demo credentials pre-filled with dynamic autofilled captcha
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState('demouser');
  const [password, setPassword] = useState('Demo@1234');
  const [initialCaptcha] = useState(() => generateRandomCaptcha());
  const [captchaCode, setCaptchaCode] = useState(initialCaptcha);
  const [captchaInput, setCaptchaInput] = useState(initialCaptcha);
  const [loginError, setLoginError] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [demoUser, setDemoUser] = useState(null);

  // Generate new dynamic captcha and autofill it
  const refreshCaptcha = () => {
    const code = generateRandomCaptcha();
    setCaptchaCode(code);
    setCaptchaInput(code); // autofills new captcha every time
  };

  // Generate a fresh captcha whenever the component loads
  useEffect(() => {
    refreshCaptcha();
  }, []);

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

  // Statement State
  const [statementData, setStatementData] = useState(null);
  const [loadingStatement, setLoadingStatement] = useState(false);
  const [statementTypeFilter, setStatementTypeFilter] = useState('ALL');
  const [statementSearch, setStatementSearch] = useState('');
  const [showMiniStatementModal, setShowMiniStatementModal] = useState(false);

  // Load statement data
  const loadStatement = async () => {
    try {
      setLoadingStatement(true);
      const res = await api.getDemoBankStatement({
        accountNumber: dashboardData?.primaryAccount?.accountNumber || 'STB-00829',
        type: statementTypeFilter !== 'ALL' ? statementTypeFilter : undefined
      });
      setStatementData(res);
    } catch (err) {
      console.error('Failed to load statement:', err);
    } finally {
      setLoadingStatement(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && (bankTab === 'statement' || showMiniStatementModal || bankTab === 'dashboard')) {
      loadStatement();
    }
  }, [isAuthenticated, bankTab, showMiniStatementModal, statementTypeFilter]);

  // CSV Statement Export
  const downloadStatementCsv = () => {
    const txns = statementData?.transactions || dashboardData?.recentTransactions || [];
    if (!txns.length) {
      alert('No transactions available to export.');
      return;
    }
    const headers = ['Txn Date', 'Value Date', 'Description', 'Ref / UTR No', 'Type', 'Debit (INR)', 'Credit (INR)', 'Balance (INR)', 'Status'];
    const rows = txns.map(t => [
      `"${t.transactionDate ? new Date(t.transactionDate).toLocaleString('en-IN') : ''}"`,
      `"${t.valueDate ? new Date(t.valueDate).toLocaleDateString('en-IN') : ''}"`,
      `"${(t.narration || '').replace(/"/g, '""')}"`,
      `"${t.referenceNumber || ''}"`,
      `"${t.type || ''}"`,
      t.type === 'DEBIT' ? (t.amount || 0) : '',
      t.type === 'CREDIT' ? (t.amount || 0) : '',
      t.runningBalance !== undefined ? t.runningBalance : '',
      `"${t.status || 'SUCCESS'}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `stepway_statement_STB-00829_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Print Statement Helper
  const printStatement = () => {
    window.print();
  };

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

    // Validate Captcha
    if (!captchaInput.trim() || captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setLoginError('Invalid captcha. Please enter the characters shown.');
      refreshCaptcha();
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
      refreshCaptcha(); // refresh captcha on failed attempt
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Quick fill helper for testing ease - updates credentials and refreshes autofilled captcha
  const handleQuickFill = () => {
    setUserId('demouser');
    setPassword('Demo@1234');
    refreshCaptcha();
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
    setUserId('demouser');
    setPassword('Demo@1234');
    refreshCaptcha();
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
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: '#1E293B', marginBottom: '8px' }}>
                    Demo User ID
                  </label>
                  <input
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="Enter demo user ID"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '15px',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: '#0F172A',
                      backgroundColor: '#FFFFFF',
                      transition: 'border-color 0.15s ease'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 700, color: '#1E293B', marginBottom: '8px' }}>
                    Demo password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter demo password"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '15px',
                      outline: 'none',
                      boxSizing: 'border-box',
                      color: '#0F172A',
                      backgroundColor: '#FFFFFF',
                      transition: 'border-color 0.15s ease'
                    }}
                  />
                </div>

                {/* Dynamic Captcha Section with Autofill */}
                <div style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B' }}>
                      Captcha
                    </label>
                    <span style={{ fontSize: '11.5px', color: '#047857', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle2 size={12} /> Auto-filled
                    </span>
                  </div>

                  {/* Captcha Image / Display Box + Refresh Button */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div style={{
                      flex: 1,
                      backgroundColor: '#F1F5F9',
                      backgroundImage: 'repeating-linear-gradient(45deg, rgba(15,23,42,0.04) 0px, rgba(15,23,42,0.04) 2px, transparent 2px, transparent 6px)',
                      borderRadius: '8px',
                      padding: '10px 16px',
                      textAlign: 'center',
                      fontFamily: '"Courier New", Courier, monospace',
                      fontSize: '22px',
                      fontWeight: 800,
                      letterSpacing: '6px',
                      color: '#064E3B',
                      userSelect: 'none',
                      border: '1px solid #CBD5E1',
                      boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px'
                    }}>
                      {captchaCode.split('').map((char, idx) => (
                        <span
                          key={idx}
                          style={{
                            display: 'inline-block',
                            transform: `rotate(${((idx % 3) - 1) * 3}deg) translateY(${idx % 2 === 0 ? '-1px' : '1px'})`
                          }}
                        >
                          {char}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      title="Change captcha"
                      style={{
                        padding: '10px 14px',
                        backgroundColor: '#F8FAFC',
                        border: '1px solid #CBD5E1',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        color: '#047857',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        fontSize: '12px',
                        fontWeight: 600,
                        transition: 'background-color 0.15s ease'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#EDF2F7'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
                    >
                      <RotateCw size={15} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {/* Autofilled Captcha Input */}
                  <input
                    type="text"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Enter captcha"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '15px',
                      outline: 'none',
                      boxSizing: 'border-box',
                      letterSpacing: '2px',
                      fontWeight: 600,
                      backgroundColor: '#FFFFFF',
                      color: '#0F172A',
                      transition: 'border-color 0.15s ease'
                    }}
                  />
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '5px' }}>
                    Captcha changes every time and is pre-filled automatically for seamless testing.
                  </div>
                </div>

                {/* Red warning text matching user screenshot */}
                <div style={{ color: '#DC2626', fontSize: '12px', marginBottom: '18px', fontWeight: 500 }}>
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
                    borderRadius: '8px',
                    padding: '13px 16px',
                    fontSize: '15px',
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
  const currentBalance = primaryAccount?.balance ?? 1000000.00;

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

      {/* Primary Bank Navigation Bar */}
      <nav style={{ backgroundColor: '#064E3B', padding: '0 36px', display: 'flex', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <button
          type="button"
          onClick={() => setBankTab('dashboard')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: bankTab === 'dashboard' ? '3px solid #34D399' : '3px solid transparent',
            color: bankTab === 'dashboard' ? '#FFFFFF' : '#A7F3D0',
            fontWeight: 700,
            fontSize: '13.5px',
            padding: '12px 18px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          Accounts & Dashboard
        </button>
        <button
          type="button"
          onClick={() => setBankTab('transfers')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: bankTab === 'transfers' ? '3px solid #34D399' : '3px solid transparent',
            color: bankTab === 'transfers' ? '#FFFFFF' : '#A7F3D0',
            fontWeight: 700,
            fontSize: '13.5px',
            padding: '12px 18px',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
        >
          Fund Transfers & GST Payments
        </button>
        <button
          type="button"
          onClick={() => setBankTab('statement')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: bankTab === 'statement' ? '3px solid #34D399' : '3px solid transparent',
            color: bankTab === 'statement' ? '#FFFFFF' : '#A7F3D0',
            fontWeight: 700,
            fontSize: '13.5px',
            padding: '12px 18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.15s ease'
          }}
        >
          <FileText size={15} />
          Account Statement
        </button>
      </nav>

      {/* Main Body */}
      <main style={{ flex: 1, padding: '32px 40px', maxWidth: '1200px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
        
        {/* If user switched to transfers tab (Image 3) */}
        {bankTab === 'transfers' && (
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
        )}

        {/* VIEW B: ACCOUNT STATEMENT TAB */}
        {bankTab === 'statement' && (
          <div>
            {/* Header & Navigation */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', margin: '0 0 6px 0' }}>
                  Account Statement
                </h1>
                <p style={{ color: '#64748B', fontSize: '13.5px', margin: 0 }}>
                  Simulated transaction ledger and payment debits for Account STB-00829.
                </p>
              </div>
              <button
                type="button"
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

            {/* Account Details Letterhead Card */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '24px 28px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div style={{ backgroundColor: '#064E3B', color: '#FFFFFF', fontWeight: 800, fontSize: '15px', width: '32px', height: '32px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      ST
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, color: '#064E3B', fontSize: '16px', letterSpacing: '0.3px' }}>STEPWAY TRAININGS BANK</div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>Cyber City Corporate Branch, Hyderabad • IFSC: STBW0000829 • MICR: 500082001</div>
                    </div>
                  </div>
                  <div style={{ marginTop: '14px', fontSize: '13px', color: '#334155', lineHeight: '1.7' }}>
                    <div><strong>Account Name:</strong> {statementData?.accountName || 'STEPWAY TRAININGS • DEMO ACCOUNT'}</div>
                    <div><strong>Account Number:</strong> {statementData?.accountNumber || 'STB-00829'} <span style={{ color: '#64748B', fontSize: '12px' }}>(Product: CA — DEMO CURRENT)</span></div>
                    <div><strong>Customer ID:</strong> STB-CUST-88192 • <strong>Branch Code:</strong> 00829 • <strong>Currency:</strong> INR (₹)</div>
                  </div>
                </div>

                {/* Available Balance Box */}
                <div style={{ backgroundColor: '#F0FDF4', border: '1.5px solid #BBF7D0', borderRadius: '8px', padding: '18px 24px', textAlign: 'right', minWidth: '220px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#166534', letterSpacing: '0.6px' }}>AVAILABLE BALANCE</div>
                  <div style={{ fontSize: '26px', fontWeight: 800, color: '#064E3B', marginTop: '4px' }}>
                    ₹ {formatInr(statementData?.closingBalance ?? currentBalance)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#047857', marginTop: '4px', fontWeight: 600 }}>
                    Status: Active • Verified
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Overview Metrics (4 Cards) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px 20px' }}>
                <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600 }}>Opening Balance</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A', marginTop: '4px' }}>
                  ₹ {formatInr(statementData?.openingBalance ?? 800000.00)}
                </div>
                <div style={{ fontSize: '10.5px', color: '#94A3B8', marginTop: '2px' }}>Period start balance</div>
              </div>
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px 20px' }}>
                <div style={{ fontSize: '11.5px', color: '#047857', fontWeight: 600 }}>Total Inward (Credits)</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#047857', marginTop: '4px' }}>
                  + ₹ {formatInr(statementData?.totalCredits ?? 354500.00)}
                </div>
                <div style={{ fontSize: '10.5px', color: '#047857', marginTop: '2px' }}>Deposits & client receipts</div>
              </div>
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px 20px' }}>
                <div style={{ fontSize: '11.5px', color: '#DC2626', fontWeight: 600 }}>Total Outward (Debits)</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#DC2626', marginTop: '4px' }}>
                  - ₹ {formatInr(statementData?.totalDebits ?? 154500.00)}
                </div>
                <div style={{ fontSize: '10.5px', color: '#DC2626', marginTop: '2px' }}>GST payments & vendor bills</div>
              </div>
              <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px 20px' }}>
                <div style={{ fontSize: '11.5px', color: '#064E3B', fontWeight: 600 }}>Closing / Available Balance</div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#064E3B', marginTop: '4px' }}>
                  ₹ {formatInr(statementData?.closingBalance ?? currentBalance)}
                </div>
                <div style={{ fontSize: '10.5px', color: '#047857', marginTop: '2px' }}>Current effective balance</div>
              </div>
            </div>

            {/* Filter and Export Actions Bar */}
            <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '16px 20px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              
              {/* Type Filter Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>Filter:</span>
                {[
                  { id: 'ALL', label: 'All Transactions' },
                  { id: 'CREDIT', label: 'Credits Only (+)' },
                  { id: 'DEBIT', label: 'Debits Only (-)' }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatementTypeFilter(item.id)}
                    style={{
                      padding: '7px 14px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      borderRadius: '6px',
                      border: statementTypeFilter === item.id ? '1px solid #064E3B' : '1px solid #CBD5E1',
                      backgroundColor: statementTypeFilter === item.id ? '#064E3B' : '#F8FAFC',
                      color: statementTypeFilter === item.id ? '#FFFFFF' : '#334155',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Search Filter Box */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1', maxWidth: '320px' }}>
                <div style={{ position: 'relative', width: '100%' }}>
                  <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: '#94A3B8' }} />
                  <input
                    type="text"
                    placeholder="Search narration, ref, or CPIN..."
                    value={statementSearch}
                    onChange={(e) => setStatementSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px 8px 32px',
                      fontSize: '12.5px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons: Export CSV & Print PDF */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={downloadStatementCsv}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #CBD5E1',
                    borderRadius: '6px',
                    padding: '8px 14px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#064E3B',
                    cursor: 'pointer'
                  }}
                  title="Download comma-separated values file"
                >
                  <FileSpreadsheet size={15} />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={printStatement}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#064E3B',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 18px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    cursor: 'pointer'
                  }}
                  title="Print or save as PDF via browser print"
                >
                  <Printer size={15} />
                  Print / Save PDF
                </button>
              </div>

            </div>

            {/* Statement Transactions Table */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', overflow: 'hidden', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left', fontWeight: 700 }}>
                    <th style={{ padding: '12px 16px' }}>Date & Time</th>
                    <th style={{ padding: '12px 16px' }}>Value Date</th>
                    <th style={{ padding: '12px 16px' }}>Narration / Particulars</th>
                    <th style={{ padding: '12px 16px' }}>Ref / UTR / BRN</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Debit (₹)</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Credit (₹)</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Running Balance (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingStatement ? (
                    <tr>
                      <td colSpan="7" style={{ padding: '36px', textAlign: 'center', color: '#64748B' }}>
                        Loading account statement records...
                      </td>
                    </tr>
                  ) : (
                    (statementData?.transactions || dashboardData?.recentTransactions || [])
                      .filter(t => {
                        if (!statementSearch.trim()) return true;
                        const q = statementSearch.toLowerCase();
                        return (
                          (t.narration && t.narration.toLowerCase().includes(q)) ||
                          (t.referenceNumber && t.referenceNumber.toLowerCase().includes(q)) ||
                          (t.category && t.category.toLowerCase().includes(q))
                        );
                      })
                      .map((t, idx) => {
                        const isCredit = t.type === 'CREDIT';
                        return (
                          <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9', backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA' }}>
                            <td style={{ padding: '12px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                              {t.transactionDate ? new Date(t.transactionDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                            </td>
                            <td style={{ padding: '12px 16px', color: '#64748B', whiteSpace: 'nowrap' }}>
                              {t.valueDate ? new Date(t.valueDate).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '—'}
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ fontWeight: 700, color: '#0F172A' }}>
                                {t.narration}
                              </div>
                              {t.category === 'GST_PAYMENT' && (
                                <span style={{ display: 'inline-block', marginTop: '3px', fontSize: '10.5px', fontWeight: 700, color: '#7C3AED', backgroundColor: '#F3E8FF', padding: '1px 6px', borderRadius: '4px' }}>
                                  GST Tax Payment
                                </span>
                              )}
                              {t.category === 'INWARD_REMITTANCE' && (
                                <span style={{ display: 'inline-block', marginTop: '3px', fontSize: '10.5px', fontWeight: 700, color: '#047857', backgroundColor: '#ECFDF5', padding: '1px 6px', borderRadius: '4px' }}>
                                  Inward Remittance
                                </span>
                              )}
                              {t.category === 'EXPENSE' && (
                                <span style={{ display: 'inline-block', marginTop: '3px', fontSize: '10.5px', fontWeight: 700, color: '#B45309', backgroundColor: '#FEF3C7', padding: '1px 6px', borderRadius: '4px' }}>
                                  Infrastructure
                                </span>
                              )}
                              {t.category === 'INTEREST' && (
                                <span style={{ display: 'inline-block', marginTop: '3px', fontSize: '10.5px', fontWeight: 700, color: '#0284C7', backgroundColor: '#E0F2FE', padding: '1px 6px', borderRadius: '4px' }}>
                                  Interest Credit
                                </span>
                              )}
                              {t.category === 'OPENING_BALANCE' && (
                                <span style={{ display: 'inline-block', marginTop: '3px', fontSize: '10.5px', fontWeight: 700, color: '#475569', backgroundColor: '#F1F5F9', padding: '1px 6px', borderRadius: '4px' }}>
                                  Opening Balance
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: '12px', color: '#475569' }}>
                              {t.referenceNumber || '—'}
                            </td>
                            <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, color: '#DC2626' }}>
                              {!isCredit ? `- ₹ ${formatInr(t.amount)}` : '—'}
                            </td>
                            <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, color: '#047857' }}>
                              {isCredit ? `+ ₹ ${formatInr(t.amount)}` : '—'}
                            </td>
                            <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 800, color: '#0F172A' }}>
                              ₹ {formatInr(t.runningBalance)}
                            </td>
                          </tr>
                        );
                      })
                  )}
                  {(!loadingStatement && (statementData?.transactions || dashboardData?.recentTransactions || []).length === 0) && (
                    <tr>
                      <td colSpan="7" style={{ padding: '36px', textAlign: 'center', color: '#64748B' }}>
                        No transactions found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Statement Footer Note */}
              <div style={{ padding: '14px 20px', backgroundColor: '#F8FAFC', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', color: '#64748B' }}>
                <span>Total records: {(statementData?.transactions || dashboardData?.recentTransactions || []).length} • End of simulated statement</span>
                <span style={{ fontWeight: 600, color: '#064E3B' }}>Generated by Stepway Trainings Bank Engine</span>
              </div>
            </div>

            {/* Disclaimer */}
            <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '12px', lineHeight: '1.5' }}>
              * This is a simulated demo bank account statement generated solely for GST demonstration, filing, and learning workflows. No real monetary transactions or banking liability exist.
            </div>

          </div>
        )}

        {/* VIEW C: DASHBOARD TAB */}
        {bankTab === 'dashboard' && (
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
                        <span 
                          onClick={() => setShowMiniStatementModal(true)} 
                          style={{ color: '#047857', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}
                          title="Click to view mini statement"
                        >
                          View &rarr;
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Showing 1 sample account</span>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setBankTab('statement')}
                    style={{
                      backgroundColor: '#064E3B',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '8px 18px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <FileText size={14} />
                    View & Download Statement
                  </button>
                </div>
              </div>
            </div>

            {/* Two Cards Grid matching Image 2 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '28px' }}>
              
              {/* Card 1: Work snapshot with live statement summary */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#064E3B', margin: 0 }}>
                    Work snapshot
                  </h3>
                  <span style={{ fontSize: '11px', color: '#047857', fontWeight: 700, backgroundColor: '#ECFDF5', padding: '2px 8px', borderRadius: '10px' }}>
                    Active Account
                  </span>
                </div>
                
                <div style={{ fontSize: '13px', color: '#334155', lineHeight: '1.8' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', paddingBottom: '6px' }}>
                    <span style={{ color: '#64748B' }}>Opening Balance:</span>
                    <span style={{ fontWeight: 700 }}>₹ {formatInr(statementData?.openingBalance ?? 800000.00)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', padding: '6px 0' }}>
                    <span style={{ color: '#64748B' }}>Total Inflow (Credits):</span>
                    <span style={{ fontWeight: 700, color: '#047857' }}>+ ₹ {formatInr(statementData?.totalCredits ?? 354500.00)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #F1F5F9', padding: '6px 0' }}>
                    <span style={{ color: '#64748B' }}>Total Outflow (Debits):</span>
                    <span style={{ fontWeight: 700, color: '#DC2626' }}>- ₹ {formatInr(statementData?.totalDebits ?? 154500.00)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '6px' }}>
                    <span style={{ color: '#064E3B', fontWeight: 700 }}>Closing Balance:</span>
                    <span style={{ fontWeight: 800, color: '#064E3B' }}>₹ {formatInr(currentBalance)}</span>
                  </div>
                </div>

                <div 
                  onClick={() => setBankTab('statement')} 
                  style={{ color: '#047857', fontWeight: 700, fontSize: '12.5px', marginTop: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  View full statement details &rarr;
                </div>
              </div>

              {/* Card 2: Recent payments populated from real transactions */}
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0', padding: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#064E3B', margin: 0 }}>
                    Recent activity & payments
                  </h3>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>
                    Last 3 entries
                  </span>
                </div>

                {((statementData?.transactions || dashboardData?.recentTransactions || []).slice(0, 3)).length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {(statementData?.transactions || dashboardData?.recentTransactions || []).slice(0, 3).map((txn, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', backgroundColor: '#F8FAFC', borderRadius: '6px', fontSize: '12.5px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ 
                            width: '26px', 
                            height: '26px', 
                            borderRadius: '50%', 
                            backgroundColor: txn.type === 'CREDIT' ? '#DCFCE7' : '#FEE2E2',
                            color: txn.type === 'CREDIT' ? '#15803D' : '#B91C1C',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            {txn.type === 'CREDIT' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: '#1E293B', maxWidth: '240px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {txn.narration}
                            </div>
                            <div style={{ fontSize: '10.5px', color: '#64748B' }}>
                              {txn.transactionDate ? new Date(txn.transactionDate).toLocaleDateString('en-IN') : 'Recent'} • {txn.referenceNumber}
                            </div>
                          </div>
                        </div>
                        <div style={{ fontWeight: 800, color: txn.type === 'CREDIT' ? '#047857' : '#DC2626' }}>
                          {txn.type === 'CREDIT' ? '+' : '-'} ₹ {formatInr(txn.amount)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '24px 10px', textAlign: 'center' }}>
                    <div style={{ color: '#0F172A', fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
                      No simulated payments yet
                    </div>
                    <div style={{ color: '#64748B', fontSize: '12px' }}>
                      Run a demo transfer to populate this activity area.
                    </div>
                  </div>
                )}

                <div 
                  onClick={() => setBankTab('statement')} 
                  style={{ color: '#047857', fontWeight: 700, fontSize: '12.5px', marginTop: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  View all transactions in statement &rarr;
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

                <div 
                  onClick={() => setBankTab('statement')}
                  style={{ textAlign: 'center', cursor: 'pointer', padding: '10px 16px', borderRadius: '6px', backgroundColor: '#ECFDF5' }}
                >
                  <FileText size={22} style={{ color: '#047857', margin: '0 auto 6px auto' }} />
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#064E3B' }}>Statements</div>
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

        {/* MINI STATEMENT MODAL */}
        {showMiniStatementModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}>
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              maxWidth: '680px',
              width: '100%',
              padding: '24px 28px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileText size={18} style={{ color: '#064E3B' }} />
                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#064E3B', margin: 0 }}>
                    Mini Statement — Account •• 0829
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMiniStatementModal(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: '4px' }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ marginBottom: '14px', fontSize: '12.5px', color: '#64748B', display: 'flex', justifyContent: 'space-between' }}>
                <span>Showing last 5 transactions</span>
                <span style={{ fontWeight: 700, color: '#064E3B' }}>Balance: ₹ {formatInr(currentBalance)}</span>
              </div>

              <div style={{ border: '1px solid #E2E8F0', borderRadius: '6px', overflow: 'hidden', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', textAlign: 'left' }}>
                      <th style={{ padding: '8px 12px' }}>Date</th>
                      <th style={{ padding: '8px 12px' }}>Narration</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Amount (₹)</th>
                      <th style={{ padding: '8px 12px', textAlign: 'right' }}>Balance (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(statementData?.transactions || dashboardData?.recentTransactions || []).slice(0, 5).map((t, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '10px 12px', whiteSpace: 'nowrap', color: '#475569' }}>
                          {t.transactionDate ? new Date(t.transactionDate).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ fontWeight: 600, color: '#1E293B' }}>{t.narration}</div>
                          <div style={{ fontSize: '10px', color: '#94A3B8' }}>{t.referenceNumber}</div>
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: t.type === 'CREDIT' ? '#047857' : '#DC2626' }}>
                          {t.type === 'CREDIT' ? '+' : '-'} ₹ {formatInr(t.amount)}
                        </td>
                        <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>
                          ₹ {formatInr(t.runningBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowMiniStatementModal(false)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    borderRadius: '6px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#475569',
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMiniStatementModal(false);
                    setBankTab('statement');
                  }}
                  style={{
                    padding: '8px 18px',
                    backgroundColor: '#064E3B',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <FileText size={14} />
                  View Full Statement
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
