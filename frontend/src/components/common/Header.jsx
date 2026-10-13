import React, { useState } from 'react';
import { 
  Building2, 
  LogOut, 
  ChevronDown, 
  FileText, 
  CreditCard, 
  Search, 
  HelpCircle, 
  Download, 
  Layers,
  ArrowRightLeft,
  ChevronRight,
  X,
  ExternalLink,
  Calendar,
  ShieldCheck,
  RefreshCw,
  User,
  Bell,
  ChevronUp,
  Lock,
  CheckSquare,
  AlertCircle
} from 'lucide-react';

export default function Header({ 
  currentTaxpayer, 
  taxpayers, 
  onSelectTaxpayer, 
  activeTab, 
  setActiveTab,
  onOpenLogin,
  accessibility,
  setAccessibility
}) {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [activeServiceSubTab, setActiveServiceSubTab] = useState('registration');
  const [downloadsOpen, setDownloadsOpen] = useState(false);
  const [activeDownloadSubTab, setActiveDownloadSubTab] = useState('offline-tools');
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [infoModal, setInfoModal] = useState(null);
  const [trackQuery, setTrackQuery] = useState('');
  const [trackResult, setTrackResult] = useState(null);

  const toggleContrast = () => {
    setAccessibility(prev => {
      const next = !prev.highContrast;
      if (next) {
        document.body.classList.add('high-contrast');
      } else {
        document.body.classList.remove('high-contrast');
      }
      return { ...prev, highContrast: next };
    });
  };

  const setFontSize = (size) => {
    document.body.classList.remove('font-large', 'font-small');
    if (size === 'large') document.body.classList.add('font-large');
    if (size === 'small') document.body.classList.add('font-small');
    setAccessibility(prev => ({ ...prev, fontSize: size }));
  };

  const navLinkStyle = {
    color: '#0B2E59',
    fontSize: '13.5px',
    fontWeight: 500,
    cursor: 'pointer',
    textDecoration: 'none',
    padding: '4px 0',
    display: 'inline-block',
    transition: 'color 0.15s ease'
  };

  return (
    <header className="main-header" style={{ position: 'sticky', top: 0, zIndex: 99999, width: '100%', background: '#0B2E59' }}>
      
      {/* Top Accessibility & Persona Bar */}
      <div style={{ background: '#082140', color: '#CBD5E1', padding: '4px 0', fontSize: '11px', borderBottom: '1px solid #0F2C47' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '16px' }}>
          
          <a 
            href="#main-content" 
            style={{ color: '#FFFFFF', textDecoration: 'none', cursor: 'pointer', fontSize: '11px' }}
          >
            Skip to Main Content
          </a>

          {/* Contrast and Font Resizing Controls matching GST Portal */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span 
              onClick={toggleContrast} 
              title="Toggle High Contrast" 
              style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', color: '#FFF' }}
            >
              {/* Half-filled circle icon representation */}
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1" fill="none" />
                <path d="M8 1 A7 7 0 0 0 8 15 Z" fill="currentColor" />
              </svg>
            </span>

            <span 
              onClick={() => setFontSize('large')} 
              style={{ cursor: 'pointer', color: '#FFF', fontWeight: 'bold', fontSize: '11px' }}
              title="Increase Font Size"
            >
              A<sup>+</sup>
            </span>

            <span 
              onClick={() => setFontSize('small')} 
              style={{ cursor: 'pointer', color: '#FFF', fontWeight: 'bold', fontSize: '11px' }}
              title="Decrease Font Size"
            >
              A<sup>-</sup>
            </span>
          </div>

          {/* Discreet Demo Persona Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '12px', borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: '12px' }}>
            <span style={{ color: '#FCD34D', fontSize: '11px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px' }}>
              <ArrowRightLeft size={11} /> Educational Persona:
            </span>
            <select 
              value={currentTaxpayer ? currentTaxpayer.gstin : ''} 
              onChange={(e) => {
                const selected = taxpayers.find(t => t.gstin === e.target.value);
                onSelectTaxpayer(selected || null);
              }}
              style={{
                background: '#102A45',
                color: '#FFFFFF',
                border: '1px solid #3B82F6',
                borderRadius: '3px',
                padding: '1px 6px',
                fontSize: '11px',
                cursor: 'pointer'
              }}
            >
              <option value="">Public Visitor (Logged Out)</option>
              {taxpayers.map(t => (
                <option key={t.gstin} value={t.gstin}>
                  {t.tradeName} ({t.taxpayerType})
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Main Branding Bar */}
      <div style={{ background: '#0B2E59', color: '#FFFFFF', padding: '10px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px' }}>
          
          {/* Portal Site Title */}
          <div 
            onClick={() => setActiveTab(currentTaxpayer ? 'dashboard' : 'home')}
            style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', textDecoration: 'none' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#FFFFFF', margin: 0, lineHeight: 1.25, fontFamily: 'Helvetica, Arial, sans-serif' }}>
                  Goods and Service Tax
                </h1>
                <span style={{ fontSize: '11px', fontWeight: 400, color: '#CBD5E1' }}>
                  (Subjected and Completely it is under <strong style={{ fontWeight: 800, color: '#FFFFFF' }}>EDUCATIONAL</strong> purpose only)
                </span>
              </div>
              <p style={{ fontSize: '13px', color: '#E2E8F0', margin: '4px 0 0 0', fontWeight: 400, fontFamily: 'Helvetica, Arial, sans-serif' }}>
                Government of India, States and Union Territories
              </p>
            </div>
          </div>

          {/* Action Buttons matching GST Official Screenshot */}
          <div>
            {currentTaxpayer ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
                
                {/* Profile Trigger matching Screenshot (Image 2) */}
                <div style={{ position: 'relative', zIndex: 99999 }}>
                  <div 
                    onClick={() => setProfileOpen(!profileOpen)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.3px',
                      userSelect: 'none'
                    }}
                  >
                    <User size={15} color="#FFFFFF" />
                    <span>{currentTaxpayer.legalName || currentTaxpayer.tradeName}</span>
                    {profileOpen ? (
                      <ChevronUp size={14} color="#FFFFFF" />
                    ) : (
                      <ChevronDown size={14} color="#FFFFFF" />
                    )}
                  </div>

                  {profileOpen && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '8px',
                      width: '235px',
                      background: '#FFFFFF',
                      borderRadius: '5px',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
                      border: '1px solid #E2E8F0',
                      color: '#0F172A',
                      zIndex: 99999,
                      padding: '16px 18px',
                      fontFamily: 'Helvetica, Arial, sans-serif'
                    }}>
                      <div style={{ fontSize: '13px', color: '#1E293B', marginBottom: '2px', fontWeight: 400 }}>
                        Last Logged In at
                      </div>
                      <div style={{ fontSize: '14.5px', fontWeight: 800, color: '#000000', marginBottom: '16px', letterSpacing: '0.2px' }}>
                        {currentTaxpayer.lastLogin ? (currentTaxpayer.lastLogin.includes('IST') ? currentTaxpayer.lastLogin : `${currentTaxpayer.lastLogin} IST`) : '07/10/2026 17:19 IST'}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <div 
                          onClick={() => {
                            setProfileOpen(false);
                            setActiveTab('profile');
                          }}
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px', 
                            fontSize: '14.5px', 
                            fontWeight: 600, 
                            color: '#000000', 
                            cursor: 'pointer',
                            userSelect: 'none',
                            padding: '2px 0',
                            transition: 'color 0.15s ease'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = '#1E427B'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = '#000000'; }}
                        >
                          <User size={18} color="#000000" strokeWidth={2.4} />
                          <span>My Profile</span>
                        </div>

                        <div 
                          onClick={() => {
                            setProfileOpen(false);
                            setInfoModal({
                              title: 'Change Password',
                              type: 'change_password'
                            });
                          }}
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px', 
                            fontSize: '14.5px', 
                            fontWeight: 600, 
                            color: '#000000', 
                            cursor: 'pointer',
                            userSelect: 'none',
                            padding: '2px 0',
                            transition: 'color 0.15s ease'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = '#1E427B'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = '#000000'; }}
                        >
                          <Lock size={18} color="#000000" strokeWidth={2.4} />
                          <span>Change Password</span>
                        </div>

                        <div 
                          onClick={() => {
                            setProfileOpen(false);
                            setInfoModal({
                              title: 'Register / Update DSC',
                              type: 'register_update_dsc'
                            });
                          }}
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px', 
                            fontSize: '14.5px', 
                            fontWeight: 600, 
                            color: '#000000', 
                            cursor: 'pointer',
                            userSelect: 'none',
                            padding: '2px 0',
                            transition: 'color 0.15s ease'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = '#1E427B'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = '#000000'; }}
                        >
                          <CheckSquare size={18} color="#000000" strokeWidth={2.4} />
                          <span>Register / Update DSC</span>
                        </div>

                        <div 
                          onClick={() => {
                            onSelectTaxpayer(null);
                            setProfileOpen(false);
                            setActiveTab('home');
                          }}
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '12px', 
                            fontSize: '14.5px', 
                            fontWeight: 600, 
                            color: '#000000', 
                            cursor: 'pointer',
                            userSelect: 'none',
                            padding: '2px 0',
                            transition: 'color 0.15s ease'
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = '#DC2626'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = '#000000'; }}
                        >
                          <LogOut size={18} color="#000000" strokeWidth={2.4} />
                          <span>Logout</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Notification Bell with Badge 0 matching Screenshot */}
                <div 
                  onClick={() => alert('No new notifications or circulars pending.')}
                  title="Notifications"
                  style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                >
                  <Bell size={18} color="#FFFFFF" />
                  <span style={{
                    background: '#00A88F',
                    color: '#FFFFFF',
                    borderRadius: '50%',
                    width: '17px',
                    height: '17px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'absolute',
                    top: '-8px',
                    right: '-10px'
                  }}>
                    0
                  </span>
                </div>

              </div>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button 
                  onClick={() => setActiveTab('registration')} 
                  style={{
                    background: '#FFFFFF',
                    color: '#0B2E59',
                    border: activeTab === 'registration' ? '2px solid #2563EB' : 'none',
                    borderRadius: '4px',
                    padding: '8px 18px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  REGISTER
                </button>
                <button 
                  onClick={() => setActiveTab('multi-state-registration')} 
                  style={{
                    background: '#FFFFFF',
                    color: '#0B2E59',
                    border: activeTab === 'multi-state-registration' ? '2px solid #2563EB' : 'none',
                    borderRadius: '4px',
                    padding: '8px 18px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  MULTI-STATE REGISTRATION
                </button>
                <button 
                  onClick={() => setActiveTab('login')} 
                  style={{
                    background: '#FFFFFF',
                    color: '#0B2E59',
                    border: activeTab === 'login' ? '2px solid #2563EB' : 'none',
                    borderRadius: '4px',
                    padding: '8px 22px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  LOGIN
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav 
        style={{ background: '#1E427B', color: '#FFFFFF', borderTop: '1px solid rgba(255,255,255,0.15)', position: 'relative' }}
        onMouseLeave={() => { setServicesOpen(false); setDownloadsOpen(false); setSearchOpen(false); }}
      >
        <div className="container" style={{ position: 'relative' }}>
          
          <div style={{ display: 'flex', alignItems: 'stretch', justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            
            {/* Home Tab - Bright Teal Accent (#17B5BB) */}
            <button 
              onMouseEnter={() => setServicesOpen(false)}
              onClick={() => setActiveTab(currentTaxpayer ? 'dashboard' : 'home')}
              style={{
                background: (activeTab === 'home' || activeTab === 'dashboard' || activeTab === 'track-status') ? '#17B5BB' : 'transparent',
                color: '#FFFFFF',
                border: 'none',
                padding: '12px 24px',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                textTransform: 'none',
                transition: 'background 0.2s',
                fontFamily: 'Helvetica, Arial, sans-serif'
              }}
            >
              {currentTaxpayer ? 'Dashboard' : 'Home'}
            </button>

            {/* Services Dropdown Trigger matching Screenshot 1 */}
            <button 
              onMouseEnter={() => {
                setServicesOpen(true);
                if (!['registration', 'ledgers', 'returns', 'payments', 'user-services', 'refunds'].includes(activeServiceSubTab)) {
                  setActiveServiceSubTab('registration');
                }
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              onClick={() => setServicesOpen(!servicesOpen)}
              style={{
                background: servicesOpen 
                  ? '#EDF2F7' 
                  : (['returns', 'ledgers', 'payments', 'registration', 'multi-state-registration', 'login', 'user-services', 'ewaybill-system'].includes(activeTab) ? '#17B5BB' : 'transparent'),
                color: servicesOpen ? '#0B2E59' : '#FFFFFF',
                border: 'none',
                padding: '12px 20px',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background 0.15s ease'
              }}
            >
              <span>Services</span>
              <ChevronDown size={13} color={servicesOpen ? '#0B2E59' : '#FFFFFF'} />
            </button>

            {/* GST Law */}
            <button 
              onMouseEnter={() => {
                setServicesOpen(false);
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              onClick={() => {
                setActiveTab('gst-law');
                setServicesOpen(false);
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              style={{
                background: activeTab === 'gst-law' ? '#17B5BB' : 'transparent',
                color: '#FFFFFF',
                border: 'none',
                padding: '12px 20px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background 0.15s ease'
              }}
            >
              GST Law
            </button>

            {/* Downloads Dropdown Trigger */}
            <button 
              onMouseEnter={() => {
                setDownloadsOpen(true);
                setActiveDownloadSubTab('offline-tools');
                setServicesOpen(false);
                setSearchOpen(false);
              }}
              onClick={() => {
                setActiveTab('downloads');
                setDownloadsOpen(false);
                setServicesOpen(false);
                setSearchOpen(false);
              }}
              style={{
                background: (downloadsOpen || ['downloads', 'gst-statistics'].includes(activeTab))
                  ? (downloadsOpen ? '#FFFFFF' : '#17B5BB') 
                  : 'transparent',
                color: downloadsOpen ? '#0B2E59' : '#FFFFFF',
                border: 'none',
                padding: '12px 20px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background 0.15s ease'
              }}
            >
              <span>Downloads</span>
              <ChevronDown size={13} color={downloadsOpen ? '#0B2E59' : '#FFFFFF'} />
            </button>

            {/* Search Taxpayer Tab Button */}
            <button 
              onMouseEnter={() => {
                setSearchOpen(true);
                setServicesOpen(false);
                setDownloadsOpen(false);
              }}
              onClick={() => {
                setActiveTab('search-taxpayer');
                setSearchOpen(false);
                setServicesOpen(false);
                setDownloadsOpen(false);
              }}
              style={{
                background: (searchOpen || ['search-taxpayer', 'search-gstin', 'search-pan', 'search-temp-id', 'search-composition'].includes(activeTab))
                  ? (searchOpen ? '#EDF2F7' : '#17B5BB') 
                  : 'transparent',
                color: searchOpen ? '#0B2E59' : '#FFFFFF',
                border: 'none',
                padding: '12px 20px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background 0.15s ease'
              }}
            >
              <span>Search Taxpayer</span>
              <ChevronDown size={13} color={searchOpen ? '#0B2E59' : '#FFFFFF'} />
            </button>

            {/* Help and Taxpayer Facilities */}
            <button 
              onMouseEnter={() => {
                setServicesOpen(false);
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              onClick={() => {
                setActiveTab('help');
                setServicesOpen(false);
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              style={{
                background: activeTab === 'help' ? '#17B5BB' : 'transparent',
                color: '#FFFFFF',
                border: 'none',
                padding: '12px 20px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background 0.15s ease'
              }}
            >
              Help and Taxpayer Facilities
            </button>

            {/* e-Invoice - Hardcoded in-portal display without external navigation */}
            <button 
              onMouseEnter={() => {
                setServicesOpen(false);
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              onClick={() => {
                setActiveTab('e-invoice');
                setServicesOpen(false);
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              style={{
                background: activeTab === 'e-invoice' ? '#17B5BB' : 'transparent',
                color: '#FFFFFF',
                border: 'none',
                padding: '12px 20px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background 0.15s ease'
              }}
            >
              e-Invoice
            </button>

            {/* News and Updates - Hardcoded in-portal display */}
            <button 
              onMouseEnter={() => {
                setServicesOpen(false);
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              onClick={() => {
                setActiveTab('news-and-updates');
                setServicesOpen(false);
                setDownloadsOpen(false);
                setSearchOpen(false);
              }}
              style={{
                background: activeTab === 'news-and-updates' ? '#17B5BB' : 'transparent',
                color: '#FFFFFF',
                border: 'none',
                padding: '12px 20px',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                fontFamily: 'Helvetica, Arial, sans-serif',
                transition: 'background 0.15s ease'
              }}
            >
              News and Updates
            </button>

          </div>

        {/* Services Mega Menu Drilldown / Persistent Post-login Navigation Bar matching Images 1 & 2 */}
        {(servicesOpen || currentTaxpayer) && (
          <div 
            onMouseEnter={() => {}}
            style={currentTaxpayer ? {
              background: '#EDF2F7',
              borderTop: '1px solid #CBD5E1',
              borderBottom: '1px solid #CBD5E1',
              position: 'relative',
              zIndex: 600,
              fontFamily: 'Helvetica, Arial, sans-serif'
            } : {
              position: 'absolute',
              top: '100%',
              left: '20px',
              right: '20px',
              zIndex: 600,
              boxShadow: '0 12px 28px rgba(0,0,0,0.22)',
              fontFamily: 'Helvetica, Arial, sans-serif'
            }}
          >
            {/* Secondary Tab Strip matching Screenshot */}
            <div style={{
              background: '#EDF2F7',
              borderBottom: currentTaxpayer ? 'none' : '1px solid #CBD5E1',
              display: 'flex',
              alignItems: 'stretch',
              overflowX: 'auto'
            }}>
              {(currentTaxpayer ? [
                { id: 'registration', label: 'Registration' },
                { id: 'ledgers', label: 'Ledgers' },
                { id: 'returns', label: 'Returns' },
                { id: 'payments', label: 'Payments' },
                { id: 'user-services', label: 'User Services' },
                { id: 'refunds', label: 'Refunds' },
                { id: 'eway', label: 'e-Way Bill System' },
                { id: 'track', label: 'Track Application Status' },
              ] : [
                { id: 'registration', label: 'Registration' },
                { id: 'payments', label: 'Payments' },
                { id: 'user-services', label: 'User Services' },
                { id: 'refunds', label: 'Refunds' },
                { id: 'eway', label: 'e-Way Bill System' },
                { id: 'track', label: 'Track Application Status' },
              ]).map(tab => {
                const hasDropdown = ['registration', 'ledgers', 'returns', 'payments', 'user-services', 'refunds'].includes(tab.id);
                const isActive = (servicesOpen && activeServiceSubTab === tab.id);
                return (
                  <button
                    key={tab.id}
                    onMouseEnter={() => {
                      if (hasDropdown) {
                        setActiveServiceSubTab(tab.id);
                        setServicesOpen(true);
                      } else {
                        setServicesOpen(false);
                      }
                    }}
                    onClick={() => {
                      if (tab.id === 'eway') {
                        setActiveTab('ewaybill-system');
                        setServicesOpen(false);
                      } else if (tab.id === 'track') {
                        setActiveTab('track-status');
                        setServicesOpen(false);
                      } else if (tab.id === 'ledgers') {
                        setActiveTab('ledgers');
                        setServicesOpen(false);
                      } else if (tab.id === 'returns') {
                        setActiveTab('returns');
                        setServicesOpen(false);
                      } else if (tab.id === 'payments') {
                        setActiveTab('payments');
                        setServicesOpen(false);
                      } else if (tab.id === 'user-services') {
                        setActiveTab('user-services');
                        setServicesOpen(false);
                      } else {
                        setActiveServiceSubTab(tab.id);
                        setServicesOpen(true);
                      }
                    }}
                    style={{
                      background: isActive ? '#FFFFFF' : 'transparent',
                      color: '#0B2E59',
                      border: 'none',
                      borderBottom: isActive ? '3px solid #0B2E59' : '3px solid transparent',
                      padding: '10px 18px',
                      fontSize: '13.5px',
                      fontWeight: isActive ? 600 : 500,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      fontFamily: 'Helvetica, Arial, sans-serif',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* White Mega Content Panel matching Screenshots */}
            {servicesOpen && ['registration', 'ledgers', 'returns', 'payments', 'user-services', 'refunds'].includes(activeServiceSubTab) && (
              <div 
                onMouseEnter={() => setServicesOpen(true)}
                onMouseLeave={() => setServicesOpen(false)}
                style={currentTaxpayer ? {
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  zIndex: 700,
                  background: '#FFFFFF',
                  padding: '18px 28px 24px 28px',
                  border: '1px solid #CBD5E1',
                  borderTop: 'none',
                  display: 'grid',
                  gridTemplateColumns: 'minmax(320px, 1fr) minmax(320px, 1fr)',
                  gap: '40px',
                  minHeight: '120px',
                  alignItems: 'start',
                  boxShadow: '0 12px 28px rgba(0,0,0,0.22)'
                } : {
                  background: '#FFFFFF',
                  padding: '18px 28px 24px 28px',
                  border: '1px solid #CBD5E1',
                  borderTop: 'none',
                  display: 'grid',
                  gridTemplateColumns: 'minmax(320px, 1fr) minmax(320px, 1fr)',
                  gap: '40px',
                  minHeight: '120px',
                  alignItems: 'start'
                }}
              >
              {/* Registration Sub-menu (Post-login matching user screenshot vs Pre-login) */}
              {activeServiceSubTab === 'registration' && (
                currentTaxpayer ? (
                  <>
                    {/* Left Column matching Post-login Screenshot */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                      <span 
                        onClick={() => { setActiveTab('registration'); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        New Registration
                      </span>
                      <span 
                        onClick={() => {
                          setActiveTab('filing-clarifications');
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application for Filing Clarifications
                      </span>
                      <span 
                        onClick={() => {
                          setActiveTab('amendment-core');
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Amendment of Registration Core Fields
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Application to Opt for composition Levy (Form GST CMP-02)',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application to Opt for composition Levy
                      </span>
                      <span 
                        onClick={() => {
                          setActiveTab('track-status', { module: 'Registration' });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Track Application Status
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Declaration for Specified Premises (Form GST REG-31)',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Declaration for Specified Premises
                      </span>
                    </div>

                    {/* Right Column matching Post-login Screenshot */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                      <span 
                        onClick={() => { setActiveTab('multi-state-registration'); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Multi-State Registration
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Geocoding Business Addresses',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Geocoding Business Addresses
                      </span>
                      <span 
                        onClick={() => {
                          setActiveTab('amendment-non-core');
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Amendment of Registration Non - Core Fields
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Application for Withdrawal from Composition Levy (Form GST CMP-04)',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application for Withdrawal from Composition Levy
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Application for Cancellation of Registration (Form GST REG-16)',
                            type: 'cancellation'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application for Cancellation of Registration
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Pre-login Registration Columns matching Screenshot */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                      <span 
                        onClick={() => { setActiveTab('registration'); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        New Registration
                      </span>
                      <span 
                        onClick={() => {
                          if (!currentTaxpayer && taxpayers && taxpayers.length > 0) {
                            onSelectTaxpayer && onSelectTaxpayer(taxpayers.find(t => t.gstin === '36CBLPB4378Q1ZY') || taxpayers[0]);
                          }
                          setActiveTab('filing-clarifications');
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application for Filing Clarifications
                      </span>
                      <span 
                        onClick={() => {
                          if (!currentTaxpayer && taxpayers && taxpayers.length > 0) {
                            onSelectTaxpayer && onSelectTaxpayer(taxpayers.find(t => t.gstin === '36CBLPB4378Q1ZY') || taxpayers[0]);
                          }
                          setActiveTab('amendment-core');
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Amendment of Registration Core Fields
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Application to Opt for composition Levy (Form GST CMP-02)',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application to Opt for composition Levy
                      </span>
                      <span 
                        onClick={() => {
                          setActiveTab('track-status', { module: 'Registration' });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Track Application Status
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Declaration for Specified Premises (Form GST REG-31)',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Declaration for Specified Premises
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                      <span 
                        onClick={() => { setActiveTab('multi-state-registration'); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Multi-State Registration
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Geocoding Business Addresses',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Geocoding Business Addresses
                      </span>
                      <span 
                        onClick={() => {
                          if (!currentTaxpayer && taxpayers && taxpayers.length > 0) {
                            onSelectTaxpayer && onSelectTaxpayer(taxpayers.find(t => t.gstin === '36CBLPB4378Q1ZY') || taxpayers[0]);
                          }
                          setActiveTab('amendment-non-core');
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Amendment of Registration Non - Core Fields
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Application for Withdrawal from Composition Levy (Form GST CMP-04)',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application for Withdrawal from Composition Levy
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Application for Cancellation of Registration (Form GST REG-16)',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application for Cancellation of Registration
                      </span>
                    </div>
                  </>
                )
              )}

              {/* Ledgers Sub-menu matching Screenshot */}
              {activeServiceSubTab === 'ledgers' && (
                <>
                  {/* Left Column matching Screenshot */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                    <span 
                      onClick={() => { setActiveTab('ledgers', { subTab: 'cash' }); setServicesOpen(false); }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Electronic Cash Ledger
                    </span>
                    <span 
                      onClick={() => { setActiveTab('ledgers', { subTab: 'liability' }); setServicesOpen(false); }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Electronic Liability Register
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Negative liability statement - Composition Taxpayers
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Electronic Credit Reversal and Re-claimed Statement
                    </span>
                  </div>

                  {/* Right Column matching Screenshot */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                    <span 
                      onClick={() => { setActiveTab('ledgers', { subTab: 'credit' }); setServicesOpen(false); }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Electronic Credit Ledger
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Payment towards Demand
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Negative liability statement - Regular Taxpayers
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      RCM Liability/ITC Statement
                    </span>
                  </div>
                </>
              )}

              {/* Returns Sub-menu (Post-login matching user screenshot) */}
              {activeServiceSubTab === 'returns' && (
                <>
                  {/* Left Column matching Screenshot */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                    <span 
                      onClick={() => { setActiveTab('returns', { subTab: 'dashboard' }); setServicesOpen(false); }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Returns Dashboard
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Track Return Status
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      ITC Forms
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      TDS and TCS credit received
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Opt-in for Quarterly Return
                    </span>
                    <span 
                      onClick={() => { setActiveTab('returns', { subTab: 'ims' }); setServicesOpen(false); }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Invoice Management System (IMS) Dashboard
                    </span>
                  </div>

                  {/* Right Column matching Screenshot */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                    <span 
                      onClick={() => { setActiveTab('returns', { subTab: 'filed' }); setServicesOpen(false); }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      View Filed Returns
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Transition Forms
                    </span>
                    <span 
                      onClick={() => { setActiveTab('returns', { subTab: 'annual' }); setServicesOpen(false); }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Annual Return
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Tax liabilities and ITC comparison
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Return Compliance
                    </span>
                    <span 
                      onClick={() => {
                        setInfoModal({
                          title: 'Information',
                          type: 'no_action_required',
                          message: 'No actions are required for this'
                        });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Application for Unbarring Returns
                    </span>
                  </div>
                </>
              )}

              {/* Payments Sub-menu (Post-login matching user screenshot vs Pre-login) */}
              {activeServiceSubTab === 'payments' && (
                currentTaxpayer ? (
                  <>
                    {/* Left Column matching Post-login Screenshot */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                      <span 
                        onClick={() => { setActiveTab('payments', { subTab: 'create' }); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Create Challan
                      </span>
                      <span 
                        onClick={() => { setActiveTab('payments', { subTab: 'saved' }); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Saved Challans
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Instalment Calendar
                      </span>
                    </div>

                    {/* Right Column matching Post-login Screenshot */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                      <span 
                        onClick={() => { setActiveTab('payments', { subTab: 'history' }); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Challan History
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Application for Deferred Payment/Payment in Instalments
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Grievance against Payment(GST PMT-07)
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Track Payment Status
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Pre-login Payments matching Image 1 with points 1, 2, 3 working */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <span 
                        onClick={() => { setActiveTab('payments', { subTab: 'create' }); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Create Challan
                      </span>
                      <span 
                        onClick={() => { setActiveTab('payments', { subTab: 'saved' }); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Saved Challan
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Grievance against Payment(GST PMT-07)
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <span 
                        onClick={() => { setActiveTab('payments', { subTab: 'history' }); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Challan History
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Track Payment Status
                      </span>
                    </div>
                  </>
                )
              )}

              {/* User Services Sub-menu (Post-login matching user screenshot) */}
              {activeServiceSubTab === 'user-services' && (
                currentTaxpayer ? (
                  <>
                    {/* Left Column matching Post-login Screenshot */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        My Saved Applications
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Notices / Intimations Issued
                      </span>
                      <span 
                        onClick={() => { setActiveTab('user-services', { subTab: 'certificate' }); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        View/Download Certificates
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        View My Submissions
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Holiday List
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Furnish Letter of Undertaking (LUT)
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Locate GST Practitioner (GSTP)
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        ITC02-Pending for action
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Cause List
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        My Masters
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Search Advance Ruling
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        GTA (Goods Transport Agencies)
                      </span>
                    </div>

                    {/* Right Column matching Post-login Screenshot */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        DRC-03 Register
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        My Applications
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        View Notices and Orders
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Search HSN Code
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Feedback
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        View My Submitted LUTs
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Engage / Disengage GST Practitioner (GSTP)
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        View Additional Notices/Orders
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Communication Between Taxpayers
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Search BoE
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        View PMT-03A
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Information',
                            type: 'no_action_required',
                            message: 'No actions are required for this'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Verify RFN
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <span 
                        onClick={() => { setActiveTab('search-hsn'); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Search HSN Code
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Generate User ID for Unregistered Applicant',
                            type: 'unregistered_userid'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Generate User ID for Unregistered Applicant
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Cause List of GST Proceedings',
                            type: 'causelist'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Cause List
                      </span>
                      <span 
                        onClick={() => { setActiveTab('verify-rfn'); setServicesOpen(false); }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Verify RFN
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Official GST Holiday List 2026',
                            type: 'holidays'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Holiday List
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Locate GST Practitioner (GSTP)',
                            type: 'gstp'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Locate GST Practitioner (GSTP)
                      </span>
                      <span 
                        onClick={() => {
                          setInfoModal({
                            title: 'Search Advance Ruling (AAR)',
                            type: 'advance_ruling'
                          });
                          setServicesOpen(false);
                        }}
                        style={navLinkStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                      >
                        Search Advance Ruling
                      </span>
                    </div>
                  </>
                )
              )}

              {/* Image 5: Refunds Sub-menu */}
              {activeServiceSubTab === 'refunds' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <span 
                      onClick={() => {
                        setActiveTab('track-status', { module: 'Refunds' });
                        setServicesOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      Track Application Status
                    </span>
                  </div>
                  <div />
                </>
              )}
            </div>
          )}
        </div>
      )}
        {/* Downloads Mega Menu Drilldown matching Screenshot 1 */}
        {downloadsOpen && (
          <div 
            onMouseEnter={() => setDownloadsOpen(true)}
            style={{
              position: 'absolute',
              top: '100%',
              left: '20px',
              right: '20px',
              zIndex: 600,
              boxShadow: '0 12px 28px rgba(0,0,0,0.22)',
              fontFamily: 'Helvetica, Arial, sans-serif'
            }}
          >
            {/* Secondary Tab Strip matching Screenshot 1 */}
            <div style={{
              background: '#EDF2F7',
              borderBottom: '1px solid #CBD5E1',
              display: 'flex',
              alignItems: 'stretch',
              overflowX: 'auto'
            }}>
              <button
                onMouseEnter={() => setActiveDownloadSubTab('offline-tools')}
                onClick={() => {
                  setActiveDownloadSubTab('offline-tools');
                  setActiveTab('downloads');
                  setDownloadsOpen(false);
                }}
                style={{
                  background: activeDownloadSubTab === 'offline-tools' ? '#FFFFFF' : 'transparent',
                  color: '#0B2E59',
                  border: 'none',
                  borderBottom: activeDownloadSubTab === 'offline-tools' ? '3px solid #0B2E59' : '3px solid transparent',
                  padding: '10px 20px',
                  fontSize: '13.5px',
                  fontWeight: activeDownloadSubTab === 'offline-tools' ? 600 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  fontFamily: 'Helvetica, Arial, sans-serif',
                  transition: 'all 0.15s ease'
                }}
              >
                Offline Tools
              </button>

              <button
                onMouseEnter={(e) => {
                  setActiveDownloadSubTab(null);
                  e.currentTarget.style.background = '#E2E8F0';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
                onClick={() => {
                  setActiveTab('gst-statistics');
                  setDownloadsOpen(false);
                }}
                style={{
                  background: 'transparent',
                  color: '#0B2E59',
                  border: 'none',
                  borderBottom: '3px solid transparent',
                  padding: '10px 20px',
                  fontSize: '13.5px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  fontFamily: 'Helvetica, Arial, sans-serif',
                  transition: 'all 0.15s ease'
                }}
              >
                GST Statistics
              </button>
            </div>

            {/* White Mega Content Panel matching Screenshot 1 */}
            {activeDownloadSubTab === 'offline-tools' && (
              <div style={{
                background: '#FFFFFF',
                padding: '18px 28px 24px 28px',
                border: '1px solid #CBD5E1',
                borderTop: 'none',
                display: 'grid',
                gridTemplateColumns: 'minmax(320px, 1fr) minmax(320px, 1fr)',
                gap: '40px',
                minHeight: '120px',
                alignItems: 'start'
              }}>
                {/* Column 1: 12 Tools */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    'Returns Offline Tool',
                    'Tran-1 Offline Tools',
                    'GSTR3B Offline Utility',
                    'ITC03 Offline Tool',
                    'GST ARA 01 - Application for Advance Ruling',
                    'GSTR 6 Offline Tool With Amendments',
                    'GSTR7 Offline Utility',
                    'SRM-I Offline Tool',
                    'GSTR10 Offline Tool',
                    'GSTR-9A Offline Tool',
                    'GSTR-4 Offline Tool (Annual)',
                    'IMS Offline Tool'
                  ].map((toolName) => (
                    <span 
                      key={toolName}
                      onClick={() => {
                        setInfoModal({
                          title: toolName,
                          type: 'offline_tool',
                          toolName: toolName
                        });
                        setDownloadsOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      {toolName}
                    </span>
                  ))}
                </div>

                {/* Column 2: 12 Tools */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    'Matching Offline Tool',
                    'Tran-2 Offline Tools',
                    'ITC01 Offline Tool',
                    'ITC04 Offline Tool',
                    'GSTR-4 Offline Tool (Quarterly filing)',
                    'GSTR 11 Offline Tool',
                    'GSTR8 Offline Tool',
                    'SRM-II Offline Tool',
                    'GSTR-9 Offline Tool',
                    'GSTR-9C Offline Tool',
                    'GST DRC-22A - Application for Objection to Provisional Attachment Order',
                    'TDS & TCS Credit Received Offline Tool'
                  ].map((toolName) => (
                    <span 
                      key={toolName}
                      onClick={() => {
                        setInfoModal({
                          title: toolName,
                          type: 'offline_tool',
                          toolName: toolName
                        });
                        setDownloadsOpen(false);
                      }}
                      style={navLinkStyle}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
                    >
                      {toolName}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Search Taxpayer Mega Bar matching Screenshot 1 */}
        {searchOpen && (
          <div 
            onMouseEnter={() => setSearchOpen(true)}
            style={{
              position: 'absolute',
              top: '100%',
              left: '20px',
              right: '20px',
              zIndex: 600,
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderTop: 'none',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              padding: '12px 28px',
              fontFamily: 'Helvetica, Arial, sans-serif'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '36px', overflowX: 'auto' }}>
              <span 
                onClick={() => { setActiveTab('search-gstin'); setSearchOpen(false); }}
                style={navLinkStyle}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
              >
                Search by GSTIN/UIN
              </span>
              <span 
                onClick={() => { setActiveTab('search-pan'); setSearchOpen(false); }}
                style={navLinkStyle}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
              >
                Search by PAN
              </span>
              <span 
                onClick={() => { setActiveTab('search-temp-id'); setSearchOpen(false); }}
                style={navLinkStyle}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
              >
                Search Temporary ID
              </span>
              <span 
                onClick={() => { setActiveTab('search-composition'); setSearchOpen(false); }}
                style={navLinkStyle}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#2563EB'; e.currentTarget.style.textDecoration = 'underline'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#0B2E59'; e.currentTarget.style.textDecoration = 'none'; }}
              >
                Search Composition Taxpayer
              </span>
            </div>
          </div>
        )}

        </div>

      </nav>

      {/* Interactive Government Modal for Mega Menu Drilldown Links */}
      {infoModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '6px',
            maxWidth: ['neg_liability_comp', 'credit_reversal_reclaim', 'payment_demand', 'neg_liability_reg', 'rcm_statement', 'track_return_status', 'itc_forms', 'tds_tcs_credit', 'qrmp_scheme', 'view_filed_returns', 'transition_forms', 'annual_return_gstr9', 'tax_liab_itc_comparison', 'return_compliance', 'unbarring_returns', 'instalment_calendar', 'saved_challans', 'deferred_payment', 'my_saved_applications', 'my_submissions', 'furnish_lut', 'itc02_pending', 'causelist', 'my_masters', 'advance_ruling', 'gta_declaration', 'drc03_register', 'my_applications', 'feedback', 'submitted_luts', 'engage_gstp', 'additional_notices', 'taxpayer_communication', 'search_boe', 'pmt03a', 'gstp'].includes(infoModal.type) ? '880px' : (infoModal.type === 'no_action_required' ? '520px' : '620px'),
            width: '100%',
            maxHeight: '92vh',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            <div style={{
              background: '#0B2E59',
              color: '#FFFFFF',
              padding: '14px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0
            }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#FFFFFF' }}>
                {infoModal.title}
              </h3>
              <button 
                onClick={() => { setInfoModal(null); setTrackResult(null); }}
                style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px 24px', overflowY: 'auto' }}>
              {infoModal.type === 'no_action_required' && (
                <div>
                  <div style={{
                    background: '#FEF3C7',
                    border: '1px solid #FCD34D',
                    borderRadius: '4px',
                    padding: '16px 18px',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <AlertCircle size={22} style={{ color: '#D97706', flexShrink: 0 }} />
                    <span style={{ fontSize: '14px', color: '#92400E', fontWeight: 600 }}>
                      {infoModal.message || 'No actions are required for this'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button
                      onClick={() => setInfoModal(null)}
                      style={{
                        background: '#0B2E59',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 24px',
                        borderRadius: '3px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      OK
                    </button>
                  </div>
                </div>
              )}

              {(infoModal.type === 'track_arn' || infoModal.type === 'track_refund') && (
                <div>
                  <p style={{ fontSize: '13px', color: '#475569', marginTop: 0 }}>
                    Enter Application Reference Number (ARN) to track current processing status:
                  </p>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
                    <input 
                      type="text" 
                      placeholder="e.g. AA270924018934M"
                      value={trackQuery}
                      onChange={(e) => setTrackQuery(e.target.value)}
                      style={{ flex: 1, padding: '9px 12px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '4px' }}
                    />
                    <button 
                      onClick={() => {
                        setTrackResult({
                          arn: trackQuery || 'AA270924018934M',
                          status: 'Approved',
                          date: '28-Sep-2024',
                          jurisdiction: 'Ward 104, Range 12, Division Central, Maharashtra'
                        });
                      }}
                      style={{ background: '#2C4E86', color: '#FFF', border: 'none', padding: '9px 20px', fontWeight: 700, borderRadius: '4px', cursor: 'pointer' }}
                    >
                      SEARCH
                    </button>
                  </div>

                  {trackResult && (
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '14px', borderRadius: '4px', fontSize: '13px' }}>
                      <div style={{ fontWeight: 700, color: '#166534', marginBottom: '6px' }}>Status: {trackResult.status} (Processed)</div>
                      <div><strong>ARN:</strong> {trackResult.arn}</div>
                      <div><strong>Application Date:</strong> {trackResult.date}</div>
                      <div><strong>Assigned Jurisdiction:</strong> {trackResult.jurisdiction}</div>
                    </div>
                  )}
                </div>
              )}

              {infoModal.type === 'holidays' && (
                <div>
                  <p style={{ fontSize: '13px', color: '#475569', marginTop: 0 }}>
                    Official Schedule of Gazetted Holidays for the Calendar Year 2026:
                  </p>
                  <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1' }}>
                        <th style={{ padding: '8px' }}>Date</th>
                        <th style={{ padding: '8px' }}>Occasion</th>
                        <th style={{ padding: '8px' }}>Day</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}><td style={{ padding: '8px' }}>26-Jan-2026</td><td style={{ padding: '8px' }}>Republic Day</td><td style={{ padding: '8px' }}>Monday</td></tr>
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}><td style={{ padding: '8px' }}>25-Mar-2026</td><td style={{ padding: '8px' }}>Holi</td><td style={{ padding: '8px' }}>Wednesday</td></tr>
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}><td style={{ padding: '8px' }}>03-Apr-2026</td><td style={{ padding: '8px' }}>Good Friday</td><td style={{ padding: '8px' }}>Friday</td></tr>
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}><td style={{ padding: '8px' }}>15-Aug-2026</td><td style={{ padding: '8px' }}>Independence Day</td><td style={{ padding: '8px' }}>Saturday</td></tr>
                      <tr style={{ borderBottom: '1px solid #E2E8F0' }}><td style={{ padding: '8px' }}>02-Oct-2026</td><td style={{ padding: '8px' }}>Mahatma Gandhi Jayanti</td><td style={{ padding: '8px' }}>Friday</td></tr>
                      <tr><td style={{ padding: '8px' }}>08-Nov-2026</td><td style={{ padding: '8px' }}>Diwali (Deepavali)</td><td style={{ padding: '8px' }}>Sunday</td></tr>
                    </tbody>
                  </table>
                </div>
              )}

              {infoModal.type === 'pmt07' && (
                <div>
                  <p style={{ fontSize: '13px', color: '#475569', marginTop: 0 }}>
                    File application in Form GST PMT-07 for payment made but not updated in Cash Ledger:
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600 }}>CPIN (14 Digits)</label>
                      <input type="text" placeholder="e.g. 24092700192842" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '4px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600 }}>Challan Date</label>
                      <input type="date" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '4px' }} />
                    </div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 600 }}>Grievance Description</label>
                    <textarea rows="3" placeholder="Describe bank debit details and transaction UTR..." style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '4px' }} />
                  </div>
                  <button onClick={() => { alert('Grievance ticket created with ID: PMT7-2026-9812'); setInfoModal(null); }} style={{ background: '#2C4E86', color: '#FFF', border: 'none', padding: '8px 18px', fontWeight: 700, borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                    SUBMIT GRIEVANCE
                  </button>
                </div>
              )}

              {infoModal.type === 'offline_tool' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '16px', borderRadius: '4px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#1E40AF', marginBottom: '6px' }}>
                      {infoModal.toolName} (Release v3.1.8)
                    </div>
                    <p style={{ margin: 0, fontSize: '12.5px', color: '#1E3A8A', lineHeight: 1.5 }}>
                      This official offline utility allows taxpayers to prepare, validate, and verify returns and application data in an offline environment before uploading the finalized JSON/Excel payload to the GST Common Portal.
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '20px' }}>
                    <div style={{ background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '4px' }}>
                      <span style={{ color: '#64748B', display: 'block', fontSize: '11.5px', marginBottom: '3px' }}>Supported Operating Systems:</span>
                      <div style={{ fontWeight: 600, color: '#1E293B' }}>Windows 7 / 8 / 10 / 11, macOS</div>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '4px' }}>
                      <span style={{ color: '#64748B', display: 'block', fontSize: '11.5px', marginBottom: '3px' }}>File Type & Size:</span>
                      <div style={{ fontWeight: 600, color: '#1E293B' }}>ZIP Archive (~24.6 MB)</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => {
                        const filename = `${infoModal.toolName.replace(/[^a-zA-Z0-9]/g, '_')}_v3.1.8.zip`;
                        const blob = new Blob(['Simulated GST Offline Tool Package - Government of India'], { type: 'application/zip' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.setAttribute('download', filename);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        setInfoModal(null);
                      }}
                      style={{
                        background: '#2B74B9',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '10px 20px',
                        fontWeight: 700,
                        fontSize: '13px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <Download size={15} /> Download Tool (ZIP)
                    </button>
                    <button 
                      onClick={() => setInfoModal(null)} 
                      style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '10px 18px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {infoModal.type === 'amendment_core' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Amendment of Core Fields (Legal Name, Principal Place of Business, Additional Places, Addition/Deletion of Partners/Directors) requires mandatory verification and approval by Jurisdictional Tax Officer within 15 working days under Rule 19 of CGST Rules, 2017.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Select Core Field to Amend:</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>Principal Place of Business (Address & Contact)</option>
                      <option>Additional Place(s) of Business (Warehouse / Branch Office)</option>
                      <option>Addition / Deletion / Retirement of Partners / Directors</option>
                      <option>Legal Name of Business (PAN-based identity)</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Reason for Amendment:</label>
                    <textarea rows="2" placeholder="State business rationale and effective amendment date..." style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} defaultValue="Relocation of principal office premises to expanded commercial premises." />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Application for Amendment in Core Fields submitted successfully. ARN generated: AA3610260098412'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SUBMIT APPLICATION</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'amendment_non_core' && (
                <div>
                  <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#166534', lineHeight: 1.45 }}>
                    Amendment of Non-Core Fields (Bank Accounts, Authorized Signatories, Contact Details, HSN/SAC Commodities) is auto-approved instantly on the GST Portal without tax officer verification.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Select Non-Core Section to Amend:</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>Bank Accounts (Addition / Removal of Primary Bank Account)</option>
                      <option>Authorized Signatory (Add / Update Authorized Person)</option>
                      <option>Goods & Services (HSN / SAC Classification Code Updates)</option>
                      <option>State Specific Information (Professional Tax / Electricity Connection)</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Primary Bank Account Number:</label>
                    <input type="text" defaultValue="50200084920194" style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Non-core amendment updated successfully with immediate effect.'); setInfoModal(null); }} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SAVE &amp; UPDATE</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'opt_composition' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Intimation to opt for Composition Levy scheme under Section 10 of the CGST Act for the Financial Year 2026-27.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Financial Year:</strong> 2026-2027</div>
                    <div><strong>Eligibility Limit:</strong> Annual Turnover up to ₹1.50 Crore</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Category of Registered Taxpayer:</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>Eligible Traders / Suppliers (Tax Rate: 1% of turnover)</option>
                      <option>Manufacturers of eligible goods (Tax Rate: 1% of turnover)</option>
                      <option>Restaurant / Food Catering Services (Tax Rate: 5% of turnover)</option>
                    </select>
                  </div>
                  <div style={{ fontSize: '12px', color: '#475569', marginBottom: '14px', lineHeight: 1.4 }}>
                    <input type="checkbox" defaultChecked id="cmp_agree" style={{ marginRight: '6px' }} />
                    <label htmlFor="cmp_agree">I hereby solemnly declare that I do not engage in interstate outward supplies of goods and comply with all statutory conditions under Rule 3 &amp; 5 of CGST Rules.</label>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Intimation in Form GST CMP-02 successfully filed. Composition scheme active for FY 2026-27.'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>OPT FOR COMPOSITION</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'withdraw_composition' && (
                <div>
                  <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#92400E', lineHeight: 1.45 }}>
                    Intimation / Application for Withdrawal from Composition Levy scheme under Section 10(3) and Rule 6 of the CGST Rules, 2017.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Reason for Withdrawal:</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>Voluntary withdrawal to regular taxpayer category</option>
                      <option>Turnover exceeded threshold limit of ₹1.50 Crore</option>
                      <option>Commenced interstate outward supply of goods / services</option>
                      <option>Supplying through Electronic Commerce Operator (ECO)</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Effective Date of Withdrawal:</label>
                    <input type="date" defaultValue="2026-10-07" style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Withdrawal intimation in Form GST CMP-04 accepted. Taxpayer migrated to Regular Category.'); setInfoModal(null); }} style={{ background: '#DC2626', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>CONFIRM WITHDRAWAL</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'cancellation' && (
                <div>
                  <div style={{ background: '#FEE2E2', border: '1px solid #FCA5A5', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#991B1B', lineHeight: 1.45 }}>
                    Application for Cancellation of GST Registration under Section 29 of the CGST Act and Rule 20 of the CGST Rules, 2017.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Reason for Cancellation:</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>Discontinuation or closure of business</option>
                      <option>Ceased to be liable to pay tax under the Act</option>
                      <option>Transfer of business on account of amalgamation / sale</option>
                      <option>Change in the constitution of business leading to new PAN</option>
                      <option>Death of sole proprietor</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Desired Date of Cancellation:</label>
                    <input type="date" defaultValue="2026-10-31" style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Application for Cancellation in Form GST REG-16 submitted. Acknowledgement ARN: AA3610260018490'); setInfoModal(null); }} style={{ background: '#DC2626', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SUBMIT CANCELLATION</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'specified_premises' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Declaration for Specified Premises under Section 25 &amp; Rule 10B of CGST Rules, 2017 for SEZ units, bonded warehouses, and distinct person premises.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Type of Specified Premises:</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>Special Economic Zone (SEZ Unit / SEZ Developer)</option>
                      <option>Customs Bonded Warehouse (Section 58 of Customs Act)</option>
                      <option>Shared Supply / Storage Hub for Distinct Persons</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Address of Specified Premises:</label>
                    <textarea rows="2" defaultValue="SEZ Block 4, Phoenix Infocity, Gachibowli, Hyderabad, Telangana - 500032" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Declaration in Form GST REG-31 verified and recorded.'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SUBMIT DECLARATION</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'geocoding' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Facility to Geocode principal and additional business addresses on GSTN GIS spatial registry grid. Existing addresses on the Registration Certificate remain unaffected.
                  </div>
                  <div style={{ marginBottom: '14px', background: '#F8FAFC', padding: '12px 14px', border: '1px solid #E2E8F0', borderRadius: '3px', fontSize: '12.5px' }}>
                    <div><strong>Registered Address:</strong> {currentTaxpayer?.address || 'Plot No. 44, Hi-Tech City Road, Madhapur, Hyderabad, Telangana - 500081'}</div>
                    <div style={{ marginTop: '6px' }}><strong>Geocoded Coordinates:</strong> 17.4485° N, 78.3748° E (Accuracy: High 98%)</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Address coordinates synchronized with GST GIS mapping.'); setInfoModal(null); }} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>CONFIRM GEOCODE</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'clarifications' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Application for Filing Clarifications (Form GST REG-04) in response to queries / Show Cause Notices issued by the proper tax officer.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Reference Number of Notice:</label>
                      <input type="text" defaultValue="ZA361026001928" style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Notice Date:</label>
                      <input type="date" defaultValue="2026-09-28" style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Clarification Response Details:</label>
                    <textarea rows="3" placeholder="Provide point-wise explanation to the officer queries..." style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} defaultValue="All requested rental agreements and electricity bills for premises verified and uploaded." />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Clarification in Form GST REG-04 submitted successfully.'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SUBMIT CLARIFICATION</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'neg_liability_comp' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Negative liability statement records credit adjustments (credit notes, debit notes, or rate revisions) in Form CMP-08 / GSTR-4. Any negative balance is auto-adjusted against future tax period outward liabilities under Rule 62 of CGST Rules, 2017.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Taxpayer Type:</strong> Composition Taxpayer (Section 10)</div>
                    <div><strong>Status:</strong> <span style={{ color: '#059669', fontWeight: 600 }}>Active</span></div>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Financial Year:</label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>2026-2027</option>
                        <option>2025-2026</option>
                        <option>2024-2025</option>
                      </select>
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Statement Category:</label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>CMP-08 Quarterly Statements</option>
                        <option>GSTR-4 Annual Return</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>S.No</th>
                          <th style={{ padding: '8px' }}>Return Period</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>CGST (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>SGST (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>IGST (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Total (₹)</th>
                          <th style={{ padding: '8px' }}>Adjusted In</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Unadjusted Balance (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>1</td>
                          <td style={{ padding: '8px' }}>Q1 (Apr - Jun 2026)</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', color: '#64748B' }}>-</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>2</td>
                          <td style={{ padding: '8px' }}>Q4 (Jan - Mar 2026)</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>1,450.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>1,450.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#DC2626', fontWeight: 600 }}>2,900.00</td>
                          <td style={{ padding: '8px', color: '#059669', fontWeight: 600 }}>Q1 (Apr - Jun 2026)</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>3</td>
                          <td style={{ padding: '8px' }}>Q3 (Oct - Dec 2025)</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', color: '#64748B' }}>-</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                        </tr>
                        <tr style={{ background: '#EFF6FF', fontWeight: 700 }}>
                          <td style={{ padding: '8px' }} colSpan="2">Closing Balance</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>₹0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>₹0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>₹0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>₹2,900.00</td>
                          <td style={{ padding: '8px', color: '#059669' }}>Fully Settled</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#059669' }}>₹0.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('Negative Liability Statement downloaded successfully.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Download (Excel)</button>
                    <button onClick={() => alert('Statement PDF exported.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Download (PDF)</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'credit_reversal_reclaim' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Electronic Credit Reversal and Re-claimed Statement tracks temporary Input Tax Credit (ITC) reversed under Table 4(B)(2) of Form GSTR-3B and subsequent re-claims under Table 4(D)(1) pursuant to Circular No. 170/02/2022-GST.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Opening Reclaim Balance</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>₹14,500.00</div>
                    </div>
                    <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#991B1B', fontWeight: 600 }}>ITC Reversed [4(B)(2)]</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#DC2626', marginTop: '4px' }}>₹42,800.00</div>
                    </div>
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600 }}>ITC Reclaimed [4(D)(1)]</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#059669', marginTop: '4px' }}>₹38,200.00</div>
                    </div>
                    <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#1E40AF', fontWeight: 600 }}>Closing Balance Eligible</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1D4ED8', marginTop: '4px' }}>₹19,100.00</div>
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Date</th>
                          <th style={{ padding: '8px' }}>Return Period</th>
                          <th style={{ padding: '8px' }}>Reference ARN</th>
                          <th style={{ padding: '8px' }}>Action Type</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>IGST (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>CGST (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>SGST (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Total (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>20-Jul-2026</td>
                          <td style={{ padding: '8px' }}>Jun 2026</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>AA360626001924</td>
                          <td style={{ padding: '8px', color: '#DC2626', fontWeight: 600 }}>Reversal [4(B)(2)]</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>18,200.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>8,400.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>8,400.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>+35,000.00</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>20-Aug-2026</td>
                          <td style={{ padding: '8px' }}>Jul 2026</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>AA360726004812</td>
                          <td style={{ padding: '8px', color: '#059669', fontWeight: 600 }}>Reclaim [4(D)(1)]</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>10,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>4,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>4,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>-19,000.00</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>20-Sep-2026</td>
                          <td style={{ padding: '8px' }}>Aug 2026</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>AA360826003719</td>
                          <td style={{ padding: '8px', color: '#DC2626', fontWeight: 600 }}>Reversal [4(B)(2)]</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>7,800.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>+7,800.00</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>20-Oct-2026</td>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>AA360926009183</td>
                          <td style={{ padding: '8px', color: '#059669', fontWeight: 600 }}>Reclaim [4(D)(1)]</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>3,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>850.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>850.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>-4,700.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('ITC Statement exported to Excel.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Export Statement (Excel)</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'payment_demand' && (
                <div>
                  <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#92400E', lineHeight: 1.45 }}>
                    Payment towards Demand: Discharge tax liability, interest, and penalty outstanding against Adjudication / Demand Orders (Form GST DRC-07 / DRC-08) or Voluntary Intimations (Form GST DRC-03) under Sections 73, 74, 129, and 130 of the CGST Act.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Electronic Cash Ledger Available:</strong> ₹24,500.00</div>
                    <div><strong>Pending Demand Orders:</strong> <span style={{ color: '#DC2626', fontWeight: 700 }}>2 Orders Active</span></div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Demand Order No.</th>
                          <th style={{ padding: '8px' }}>Order Date</th>
                          <th style={{ padding: '8px' }}>Section</th>
                          <th style={{ padding: '8px' }}>Period</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Tax (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Interest (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Penalty (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Balance Due (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontWeight: 600, color: '#0B2E59' }}>ORD/TG/2026/004921</td>
                          <td style={{ padding: '8px' }}>14-Aug-2026</td>
                          <td style={{ padding: '8px' }}>Sec 73(9)</td>
                          <td style={{ padding: '8px' }}>FY 2024-25</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>12,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>1,450.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>1,250.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 700, color: '#DC2626' }}>15,200.00</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => alert('Demand ₹15,200.00 selected for payment via Electronic Cash Ledger.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>PAY NOW</button>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px', fontWeight: 600, color: '#0B2E59' }}>ORD/TG/2026/008129</td>
                          <td style={{ padding: '8px' }}>02-Sep-2026</td>
                          <td style={{ padding: '8px' }}>Sec 125</td>
                          <td style={{ padding: '8px' }}>FY 2025-26</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>5,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 700, color: '#DC2626' }}>5,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => alert('Demand ₹5,000.00 selected for payment via Electronic Cash Ledger.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>PAY NOW</button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('Form DRC-03 Voluntary payment module opened.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Voluntary Payment (DRC-03)</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'neg_liability_reg' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Negative Liability Statement for Regular Taxpayers (GSTR-3B). Records negative values arising from credit notes, debit note revisions, or upward amendments that exceed the gross tax liability for the tax period. Any balance is carried forward and auto-adjusted against future tax liability.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Return Type:</strong> Form GSTR-3B</div>
                    <div><strong>Financial Year:</strong> 2026-27</div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>S.No</th>
                          <th style={{ padding: '8px' }}>Tax Period</th>
                          <th style={{ padding: '8px' }}>Major Head</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Negative Liability Created (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Adjusted in Subsequent Periods (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Balance to Carry Forward (₹)</th>
                          <th style={{ padding: '8px' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>1</td>
                          <td style={{ padding: '8px' }}>May 2026</td>
                          <td style={{ padding: '8px' }}>Integrated Tax (IGST)</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#DC2626', fontWeight: 600 }}>4,200.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>4,200.00 (in Jun 2026)</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                          <td style={{ padding: '8px', color: '#059669', fontWeight: 600 }}>Fully Adjusted</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>2</td>
                          <td style={{ padding: '8px' }}>Jul 2026</td>
                          <td style={{ padding: '8px' }}>Central Tax (CGST)</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#DC2626', fontWeight: 600 }}>2,150.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>2,150.00 (in Aug 2026)</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                          <td style={{ padding: '8px', color: '#059669', fontWeight: 600 }}>Fully Adjusted</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>3</td>
                          <td style={{ padding: '8px' }}>Jul 2026</td>
                          <td style={{ padding: '8px' }}>State Tax (SGST)</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#DC2626', fontWeight: 600 }}>2,150.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>2,150.00 (in Aug 2026)</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                          <td style={{ padding: '8px', color: '#059669', fontWeight: 600 }}>Fully Adjusted</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>4</td>
                          <td style={{ padding: '8px' }}>Aug 2026</td>
                          <td style={{ padding: '8px' }}>GST Cess</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                          <td style={{ padding: '8px', color: '#64748B' }}>Nil Liability</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('Statement downloaded.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Download (Excel)</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'rcm_statement' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Reverse Charge Mechanism (RCM) Liability and ITC Statement provides detailed reconciliation between inward supplies attracting reverse charge declared in Table 3.1(d) of Form GSTR-3B, tax discharged in cash via Table 6.1, and ITC availed under Table 4(A)(2) &amp; 4(A)(3).
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>RCM Tax Payable</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>₹45,600.00</div>
                    </div>
                    <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#1D4ED8', fontWeight: 600 }}>Cash Discharged</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1D4ED8', marginTop: '4px' }}>₹45,600.00</div>
                    </div>
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600 }}>ITC Availed</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#059669', marginTop: '4px' }}>₹45,600.00</div>
                    </div>
                    <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#047857', fontWeight: 600 }}>Variance / Discrepancy</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#047857', marginTop: '4px' }}>₹0.00 (Matched)</div>
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Month</th>
                          <th style={{ padding: '8px' }}>Nature of RCM Supply</th>
                          <th style={{ padding: '8px' }}>Statutory Section</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Tax Payable (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Tax Paid in Cash (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>ITC Availed (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Reconciliation</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>Apr 2026</td>
                          <td style={{ padding: '8px' }}>Goods Transport Agency (GTA Services)</td>
                          <td style={{ padding: '8px' }}>Sec 9(3)</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>12,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>12,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>12,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>✓ Matched</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>May 2026</td>
                          <td style={{ padding: '8px' }}>Legal Services by Advocate / Firm</td>
                          <td style={{ padding: '8px' }}>Sec 9(3)</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>8,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>8,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>8,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>✓ Matched</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>Jun 2026</td>
                          <td style={{ padding: '8px' }}>Director Remuneration &amp; Sitting Fees</td>
                          <td style={{ padding: '8px' }}>Sec 9(3)</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>15,100.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>15,100.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>15,100.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>✓ Matched</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>Jul 2026</td>
                          <td style={{ padding: '8px' }}>Import of Services (Overseas SaaS / Cloud)</td>
                          <td style={{ padding: '8px' }}>Sec 5(3) IGST</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>10,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>10,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>10,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>✓ Matched</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('RCM Statement exported to Excel.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Export Statement (Excel)</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'track_return_status' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Track Return Status allows taxpayers to monitor the processing and filing stage of GST returns (GSTR-1, GSTR-3B, CMP-08, GSTR-9). Returns filed with EVC / DSC are reflected immediately on the GST Common Portal.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Financial Year:</strong> 2026-27</div>
                    <div><strong>Return Filing Frequency:</strong> Monthly</div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>ARN</th>
                          <th style={{ padding: '8px' }}>Return Type</th>
                          <th style={{ padding: '8px' }}>Tax Period</th>
                          <th style={{ padding: '8px' }}>Date of Filing</th>
                          <th style={{ padding: '8px' }}>Status</th>
                          <th style={{ padding: '8px' }}>Mode</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Receipt</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 600, color: '#0B2E59' }}>AA360926001849</td>
                          <td style={{ padding: '8px', fontWeight: 600 }}>GSTR-3B</td>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px' }}>20-Oct-2026</td>
                          <td style={{ padding: '8px' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>Filed - Valid</span></td>
                          <td style={{ padding: '8px' }}>EVC (OTP)</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}><button onClick={() => alert('Acknowledgement Receipt downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>View</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 600, color: '#0B2E59' }}>AA360926001205</td>
                          <td style={{ padding: '8px', fontWeight: 600 }}>GSTR-1</td>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px' }}>11-Oct-2026</td>
                          <td style={{ padding: '8px' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>Filed - Valid</span></td>
                          <td style={{ padding: '8px' }}>DSC</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}><button onClick={() => alert('Acknowledgement Receipt downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>View</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 600, color: '#0B2E59' }}>AA360826007412</td>
                          <td style={{ padding: '8px', fontWeight: 600 }}>GSTR-3B</td>
                          <td style={{ padding: '8px' }}>Aug 2026</td>
                          <td style={{ padding: '8px' }}>20-Sep-2026</td>
                          <td style={{ padding: '8px' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>Filed - Valid</span></td>
                          <td style={{ padding: '8px' }}>EVC (OTP)</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}><button onClick={() => alert('Acknowledgement Receipt downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>View</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'itc_forms' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Statutory Input Tax Credit declarations and statements under Chapter V of CGST Rules, 2017. Declarations cover input credit claim on fresh registration (ITC-01), business transfer/merger (ITC-02), reversal on opting for composition (ITC-03), and Job Work declaration (ITC-04).
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Form</th>
                          <th style={{ padding: '8px' }}>Description</th>
                          <th style={{ padding: '8px' }}>Rule</th>
                          <th style={{ padding: '8px' }}>Frequency / Period</th>
                          <th style={{ padding: '8px' }}>Status</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontWeight: 700, color: '#0B2E59' }}>GST ITC-01</td>
                          <td style={{ padding: '8px' }}>Declaration for claim of ITC under Section 18(1)</td>
                          <td style={{ padding: '8px' }}>Rule 40</td>
                          <td style={{ padding: '8px' }}>One-time (within 30 days)</td>
                          <td style={{ padding: '8px', color: '#64748B' }}>Eligible</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => alert('ITC-01 online declaration form opened.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>PREPARE ONLINE</button>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px', fontWeight: 700, color: '#0B2E59' }}>GST ITC-02</td>
                          <td style={{ padding: '8px' }}>Transfer of unutilized ITC on sale, merger, demerger or business transfer</td>
                          <td style={{ padding: '8px' }}>Rule 41</td>
                          <td style={{ padding: '8px' }}>On Event</td>
                          <td style={{ padding: '8px', color: '#64748B' }}>Active</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => alert('ITC-02 transfer module opened.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>PREPARE ONLINE</button>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontWeight: 700, color: '#0B2E59' }}>GST ITC-03</td>
                          <td style={{ padding: '8px' }}>Declaration for reversal of ITC on opting for Composition or exempt supply</td>
                          <td style={{ padding: '8px' }}>Rule 44</td>
                          <td style={{ padding: '8px' }}>On Opt-in</td>
                          <td style={{ padding: '8px', color: '#64748B' }}>Ready</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => alert('ITC-03 reversal module opened.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>PREPARE ONLINE</button>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px', fontWeight: 700, color: '#0B2E59' }}>GST ITC-04</td>
                          <td style={{ padding: '8px' }}>Details of goods dispatched to / received from job worker</td>
                          <td style={{ padding: '8px' }}>Rule 45</td>
                          <td style={{ padding: '8px' }}>FY 2026-27 (Half-Yearly)</td>
                          <td style={{ padding: '8px', color: '#D97706', fontWeight: 600 }}>Due: 25-Oct-2026</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => alert('ITC-04 job worker statement opened.')} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>PREPARE ONLINE</button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'tds_tcs_credit' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Auto-populated statement of Tax Deducted at Source (TDS under Section 51 / Form GSTR-7) and Tax Collected at Source (TCS under Section 52 / Form GSTR-8). Accepted credits are transferred directly into the Electronic Cash Ledger.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>TDS Credit Available</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>₹8,450.00</div>
                    </div>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>TCS Credit Available</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>₹1,200.00</div>
                    </div>
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600 }}>Ready to Credit Cash Ledger</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#059669', marginTop: '4px' }}>₹9,650.00</div>
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Deductor / Collector GSTIN</th>
                          <th style={{ padding: '8px' }}>Entity Trade Name</th>
                          <th style={{ padding: '8px' }}>Month</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Gross Amount (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Central Tax (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>State Tax (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Status</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 600 }}>36AAACG1234F1Z8</td>
                          <td style={{ padding: '8px' }}>Telangana State RTC (TDS Sec 51)</td>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>4,22,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>4,225.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>4,225.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#D97706', fontWeight: 600 }}>Pending</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => alert('TDS Credit accepted.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>ACCEPT</button>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px', fontFamily: 'monospace', fontWeight: 600 }}>36AABCO9988H1ZU</td>
                          <td style={{ padding: '8px' }}>Amazon Seller Services (TCS Sec 52)</td>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>1,20,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>600.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>600.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#D97706', fontWeight: 600 }}>Pending</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}>
                            <button onClick={() => alert('TCS Credit accepted.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}>ACCEPT</button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => { alert('All ₹9,650.00 TDS/TCS credits successfully pushed into Electronic Cash Ledger.'); setInfoModal(null); }} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '8px 20px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>ACCEPT ALL &amp; PUSH TO CASH LEDGER</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'qrmp_scheme' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Quarterly Return Monthly Payment (QRMP) Scheme under Section 39(1) of CGST Act. Eligible taxpayers with aggregate annual turnover up to ₹5.00 Crore can opt to file returns quarterly (GSTR-1 &amp; GSTR-3B) with monthly tax payments via Form GST PMT-06 challans.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Aggregate Turnover:</strong> ₹1.42 Crore (Eligible)</div>
                    <div><strong>Current Filing Scheme:</strong> Monthly Returns</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Select Filing Frequency for FY 2026-27 (Q3 &amp; Q4):</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>Monthly (File GSTR-1 &amp; GSTR-3B every month)</option>
                      <option>Quarterly (QRMP Scheme - Quarterly Returns with Monthly PMT-06 challan)</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '16px', fontSize: '12px', color: '#475569' }}>
                    <strong>Note:</strong> Under QRMP, taxpayers can upload B2B invoices using the Invoice Furnishing Facility (IFF) for the first two months of the quarter up to ₹50 Lakhs per month.
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Filing preference saved successfully.'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SAVE PREFERENCE</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'view_filed_returns' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Consolidated repository of all statutory returns filed with the GST System across financial years. Download digitally signed PDF copies and filing receipts.
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Return Type</th>
                          <th style={{ padding: '8px' }}>FY</th>
                          <th style={{ padding: '8px' }}>Period</th>
                          <th style={{ padding: '8px' }}>Filing Date</th>
                          <th style={{ padding: '8px' }}>ARN</th>
                          <th style={{ padding: '8px' }}>Verification</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Download</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontWeight: 700 }}>GSTR-3B</td>
                          <td style={{ padding: '8px' }}>2026-27</td>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px' }}>20-Oct-2026</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>AA360926001849</td>
                          <td style={{ padding: '8px' }}>EVC (Aadhaar)</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}><button onClick={() => alert('Downloading GSTR-3B Signed PDF.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>PDF</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px', fontWeight: 700 }}>GSTR-1</td>
                          <td style={{ padding: '8px' }}>2026-27</td>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px' }}>11-Oct-2026</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>AA360926001205</td>
                          <td style={{ padding: '8px' }}>DSC</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}><button onClick={() => alert('Downloading GSTR-1 Signed PDF.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>PDF</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontWeight: 700 }}>GSTR-3B</td>
                          <td style={{ padding: '8px' }}>2026-27</td>
                          <td style={{ padding: '8px' }}>Aug 2026</td>
                          <td style={{ padding: '8px' }}>20-Sep-2026</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>AA360826007412</td>
                          <td style={{ padding: '8px' }}>EVC (Aadhaar)</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}><button onClick={() => alert('Downloading GSTR-3B Signed PDF.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>PDF</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px', fontWeight: 700 }}>GSTR-9</td>
                          <td style={{ padding: '8px' }}>2024-25</td>
                          <td style={{ padding: '8px' }}>Annual</td>
                          <td style={{ padding: '8px' }}>28-Dec-2025</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>AA361225008912</td>
                          <td style={{ padding: '8px' }}>DSC</td>
                          <td style={{ padding: '8px', textAlign: 'center' }}><button onClick={() => alert('Downloading GSTR-9 Annual Return PDF.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}>PDF</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('Filing register exported.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Export Register (Excel)</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'transition_forms' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Transitional credit declarations under Sections 140, 141, and 142 of the CGST Act, 2017. Verifies credit migrated from legacy Central Excise, Service Tax, and State VAT regimes.
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Form</th>
                          <th style={{ padding: '8px' }}>Statutory Section</th>
                          <th style={{ padding: '8px' }}>Filing Status</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Credit Declared (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Credit Approved (₹)</th>
                          <th style={{ padding: '8px' }}>Order Reference</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px', fontWeight: 700, color: '#0B2E59' }}>TRAN-1</td>
                          <td style={{ padding: '8px' }}>Sec 140(1) &amp; (3)</td>
                          <td style={{ padding: '8px', color: '#059669', fontWeight: 600 }}>Adjudicated &amp; Credited</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>1,48,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', fontWeight: 700, color: '#059669' }}>1,48,500.00</td>
                          <td style={{ padding: '8px', fontFamily: 'monospace' }}>ORD/TRANS/2018/001</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px', fontWeight: 700, color: '#0B2E59' }}>TRAN-2</td>
                          <td style={{ padding: '8px' }}>Sec 140(3) Proviso</td>
                          <td style={{ padding: '8px', color: '#64748B' }}>Closed</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px' }}>-</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'annual_return_gstr9' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Form GSTR-9 is the annual return under Section 44 of the CGST Act for registered regular taxpayers. GSTR-9C is the reconciliation statement self-certified for aggregate turnover exceeding ₹5.00 Crore.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Aggregate Turnover:</strong> ₹1.42 Crore</div>
                    <div><strong>GSTR-9C Audit Requirement:</strong> Exempt (Turnover &lt; ₹5.00 Cr)</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                    <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', padding: '14px', background: '#FFFFFF' }}>
                      <div style={{ fontWeight: 700, color: '#0B2E59', fontSize: '13.5px' }}>Form GSTR-9: FY 2025-26</div>
                      <div style={{ fontSize: '12px', color: '#64748B', margin: '4px 0 10px 0' }}>Due Date: 31-Dec-2026 | Auto-population: Complete</div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => alert('GSTR-9 online workspace initiated.')} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '6px 14px', borderRadius: '3px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>PREPARE ONLINE</button>
                        <button onClick={() => alert('Draft GSTR-9 PDF downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '6px 12px', borderRadius: '3px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Download Draft</button>
                      </div>
                    </div>
                    <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', padding: '14px', background: '#F8FAFC' }}>
                      <div style={{ fontWeight: 700, color: '#0B2E59', fontSize: '13.5px' }}>Form GSTR-9: FY 2024-25</div>
                      <div style={{ fontSize: '12px', color: '#059669', margin: '4px 0 10px 0', fontWeight: 600 }}>Filed on 28-Dec-2025 | ARN: AA361225008912</div>
                      <button onClick={() => alert('Filed GSTR-9 Return PDF downloaded.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '6px 14px', borderRadius: '3px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>VIEW FILED RETURN</button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'tax_liab_itc_comparison' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Tax liabilities and ITC comparison report compares Tax Liability declared in Form GSTR-1 vs Form GSTR-3B, and Input Tax Credit (ITC) claimed in Form GSTR-3B vs auto-drafted in Form GSTR-2B pursuant to Circular 170/2022-GST.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>GSTR-1 Liability</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>₹3,53,900.00</div>
                    </div>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>GSTR-3B Paid</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>₹3,53,900.00</div>
                    </div>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>GSTR-2B Eligible ITC</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>₹2,62,700.00</div>
                    </div>
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600 }}>Net Discrepancy</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#059669', marginTop: '4px' }}>₹0.00 (Matched)</div>
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Period</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>GSTR-1 Liability (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>GSTR-3B Paid (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Variance (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>GSTR-2B ITC (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>GSTR-3B Claimed (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>May 2026</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>72,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>72,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#059669', fontWeight: 600 }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>54,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>54,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>✓ Matched</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>Jun 2026</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>95,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>95,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#059669', fontWeight: 600 }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>68,200.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>68,200.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>✓ Matched</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>Jul 2026</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>84,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>84,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#059669', fontWeight: 600 }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>61,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>61,500.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>✓ Matched</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>Aug 2026</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>1,02,400.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>1,02,400.00</td>
                          <td style={{ padding: '8px', textAlign: 'right', color: '#059669', fontWeight: 600 }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>79,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>79,000.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>✓ Matched</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('Comparison report exported.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Download Report (Excel)</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'return_compliance' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Compliance Track Record &amp; Rating under Section 149 of CGST Act. Tracks timely return filing performance, late fee status, and compliance standing with tax authorities.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '16px' }}>
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#166534', fontWeight: 600 }}>Compliance Score</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#059669', marginTop: '4px' }}>100% (High)</div>
                    </div>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Returns Due</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>12 / 12</div>
                    </div>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Filed On Time</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', marginTop: '4px' }}>12 (100%)</div>
                    </div>
                    <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '10px', borderRadius: '4px', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Late Fees Due</div>
                      <div style={{ fontSize: '15px', fontWeight: 700, color: '#059669', marginTop: '4px' }}>₹0.00</div>
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto', marginBottom: '16px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                    <table style={{ width: '100%', fontSize: '12px', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ background: '#F1F5F9', borderBottom: '2px solid #CBD5E1', color: '#1E293B' }}>
                          <th style={{ padding: '8px' }}>Period</th>
                          <th style={{ padding: '8px' }}>Return Type</th>
                          <th style={{ padding: '8px' }}>Due Date</th>
                          <th style={{ padding: '8px' }}>Filing Date</th>
                          <th style={{ padding: '8px' }}>Delay</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Late Fee (₹)</th>
                          <th style={{ padding: '8px', textAlign: 'center' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px', fontWeight: 600 }}>GSTR-1</td>
                          <td style={{ padding: '8px' }}>11-Oct-2026</td>
                          <td style={{ padding: '8px' }}>11-Oct-2026</td>
                          <td style={{ padding: '8px' }}>0 Days</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>On Time</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>Sep 2026</td>
                          <td style={{ padding: '8px', fontWeight: 600 }}>GSTR-3B</td>
                          <td style={{ padding: '8px' }}>20-Oct-2026</td>
                          <td style={{ padding: '8px' }}>20-Oct-2026</td>
                          <td style={{ padding: '8px' }}>0 Days</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>On Time</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px' }}>Aug 2026</td>
                          <td style={{ padding: '8px', fontWeight: 600 }}>GSTR-1</td>
                          <td style={{ padding: '8px' }}>11-Sep-2026</td>
                          <td style={{ padding: '8px' }}>11-Sep-2026</td>
                          <td style={{ padding: '8px' }}>0 Days</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>On Time</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px' }}>Aug 2026</td>
                          <td style={{ padding: '8px', fontWeight: 600 }}>GSTR-3B</td>
                          <td style={{ padding: '8px' }}>20-Sep-2026</td>
                          <td style={{ padding: '8px' }}>20-Sep-2026</td>
                          <td style={{ padding: '8px' }}>0 Days</td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px', textAlign: 'center', color: '#059669', fontWeight: 600 }}>On Time</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('Compliance Certificate generated.')} style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}>Download Compliance Certificate</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'unbarring_returns' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.45 }}>
                    Application for Unbarring Returns under Rule 21A or Rule 138E of the CGST Rules, 2017. Taxpayers whose return filing facility has been restricted or blocked can apply for unlocking upon compliance fulfillment.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Filing Status:</strong> <span style={{ color: '#059669', fontWeight: 700 }}>Active / Unrestricted</span></div>
                    <div><strong>Pending Defaults:</strong> Nil</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Reason for Requesting Unbarring:</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>All pending returns filed and liabilities discharged</option>
                      <option>Revocation order issued by Appellate Authority</option>
                      <option>Technical anomaly / inadvertent system blocking</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Brief Submission:</label>
                    <textarea rows="2" defaultValue="All statutory returns are up-to-date with complete tax offset." style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Application for Unbarring submitted. Acknowledgement ARN: AA361026002910.'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SUBMIT APPLICATION</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'instalment_calendar' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Instalment Calendar under Section 80 of the CGST Act, 2017:</strong> Recovery and demand payment schedules sanctioned by the Jurisdictional Commissioner (Form GST DRC-21). Monthly instalments must be discharged on or before the due date along with interest @ 18% p.a.
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px', marginBottom: '16px', background: '#F8FAFC', padding: '12px 14px', border: '1px solid #E2E8F0', borderRadius: '4px' }}>
                    <div>
                      <span style={{ color: '#64748B', display: 'block' }}>Taxpayer Name</span>
                      <strong style={{ color: '#0F172A', fontSize: '12.5px' }}>{currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748B', display: 'block' }}>GSTIN</span>
                      <strong style={{ color: '#0F172A', fontSize: '12.5px' }}>{currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748B', display: 'block' }}>Sanction Order No.</span>
                      <strong style={{ color: '#0F172A', fontSize: '12.5px' }}>ORD-DRC21/2026/049182</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748B', display: 'block' }}>Sanctioned Total / Term</span>
                      <strong style={{ color: '#0F172A', fontSize: '12.5px' }}>₹2,40,000 / 12 Months</strong>
                    </div>
                  </div>

                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Inst #</th>
                          <th style={{ padding: '8px 10px' }}>Due Date</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Principal (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Interest (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Total (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Status</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action / Ref</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>01</td>
                          <td style={{ padding: '8px 10px' }}>10/02/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>20,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>3,600.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>23,600.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>PAID</span>
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', color: '#2563EB', fontSize: '11px' }}>
                            CPIN: 26023600192831
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>02</td>
                          <td style={{ padding: '8px 10px' }}>10/03/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>20,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>3,300.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>23,300.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>PAID</span>
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', color: '#2563EB', fontSize: '11px' }}>
                            CPIN: 26033600218402
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>03</td>
                          <td style={{ padding: '8px 10px' }}>10/04/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>20,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>3,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>23,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>PAID</span>
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', color: '#2563EB', fontSize: '11px' }}>
                            CPIN: 26043600329184
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FEF3C7' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#92400E' }}>04</td>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#92400E' }}>10/05/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>20,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>2,700.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, color: '#92400E' }}>22,700.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <span style={{ background: '#FDE68A', color: '#92400E', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>DUE / PENDING</span>
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <button 
                              onClick={() => {
                                setInfoModal(null);
                                setActiveTab('payments', { subTab: 'create' });
                              }}
                              style={{ background: '#2563EB', color: '#FFF', border: 'none', padding: '3px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Pay Now (PMT-06)
                            </button>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600, color: '#64748B' }}>05</td>
                          <td style={{ padding: '8px 10px', color: '#64748B' }}>10/06/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', color: '#64748B' }}>20,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', color: '#64748B' }}>2,400.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', color: '#64748B' }}>22,400.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <span style={{ background: '#F1F5F9', color: '#64748B', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600 }}>UPCOMING</span>
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', color: '#94A3B8', fontSize: '11px' }}>
                            Scheduled
                          </td>
                        </tr>
                        <tr style={{ background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600, color: '#64748B' }}>06 - 12</td>
                          <td style={{ padding: '8px 10px', color: '#64748B' }}>10th of respective month</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', color: '#64748B' }}>1,40,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', color: '#64748B' }}>10,500.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', color: '#64748B' }}>1,50,500.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <span style={{ background: '#F1F5F9', color: '#64748B', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600 }}>UPCOMING</span>
                          </td>
                          <td style={{ padding: '8px 10px', textAlign: 'center', color: '#94A3B8', fontSize: '11px' }}>
                            Scheduled
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button 
                      onClick={() => alert('Instalment Schedule & DRC-21 Order statement exported.')} 
                      style={{ background: '#F1F5F9', color: '#1E293B', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      Download Schedule (PDF)
                    </button>
                    <button 
                      onClick={() => setInfoModal(null)} 
                      style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {infoModal.type === 'saved_challans' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Saved Draft Challans (Form GST PMT-06):</strong> Taxpayers can create and save challans temporarily. Saved draft challans are retained for a maximum of 7 days from creation before expiring.
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', fontSize: '12.5px' }}>
                    <div>
                      <strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'} | <strong>Legal Name:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}
                    </div>
                    <span style={{ background: '#E0F2FE', color: '#0369A1', padding: '3px 10px', borderRadius: '12px', fontWeight: 600, fontSize: '12px' }}>
                      2 Draft Challans Found
                    </span>
                  </div>

                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Draft CPIN / Ref</th>
                          <th style={{ padding: '8px 10px' }}>Saved Date</th>
                          <th style={{ padding: '8px 10px' }}>Expiry Date</th>
                          <th style={{ padding: '8px 10px' }}>Reason / Head</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Amount (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '10px 10px', fontWeight: 700, color: '#1E40AF' }}>CPIN-DRAFT-2610-0918</td>
                          <td style={{ padding: '10px 10px' }}>05/10/2026 14:22</td>
                          <td style={{ padding: '10px 10px', color: '#DC2626', fontWeight: 600 }}>12/10/2026</td>
                          <td style={{ padding: '10px 10px' }}>Monthly Payment (Oct 2026)<br/><span style={{ fontSize: '11px', color: '#64748B' }}>CGST: 12,500 | SGST: 12,500 | IGST: 25,000</span></td>
                          <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 700, fontSize: '13px' }}>50,000.00</td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                              <button 
                                onClick={() => {
                                  setInfoModal(null);
                                  setActiveTab('payments', { subTab: 'create' });
                                }}
                                style={{ background: '#2563EB', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Edit & Pay
                              </button>
                              <button 
                                onClick={() => alert('Draft challan deleted successfully.')}
                                style={{ background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5', padding: '4px 8px', borderRadius: '3px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '10px 10px', fontWeight: 700, color: '#1E40AF' }}>CPIN-DRAFT-2610-0442</td>
                          <td style={{ padding: '10px 10px' }}>06/10/2026 18:40</td>
                          <td style={{ padding: '10px 10px', color: '#DC2626', fontWeight: 600 }}>13/10/2026</td>
                          <td style={{ padding: '10px 10px' }}>Demand Settlement (DRC-07)<br/><span style={{ fontSize: '11px', color: '#64748B' }}>CGST: 5,000 | SGST: 5,000</span></td>
                          <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 700, fontSize: '13px' }}>10,000.00</td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                              <button 
                                onClick={() => {
                                  setInfoModal(null);
                                  setActiveTab('payments', { subTab: 'create' });
                                }}
                                style={{ background: '#2563EB', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Edit & Pay
                              </button>
                              <button 
                                onClick={() => alert('Draft challan deleted successfully.')}
                                style={{ background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5', padding: '4px 8px', borderRadius: '3px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button 
                      onClick={() => {
                        setInfoModal(null);
                        setActiveTab('payments', { subTab: 'create' });
                      }}
                      style={{ background: '#059669', color: '#FFF', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      + Create New Challan
                    </button>
                    <button 
                      onClick={() => setInfoModal(null)} 
                      style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {infoModal.type === 'deferred_payment' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Form GST DRC-20:</strong> Application for Deferred Payment / Payment in Instalments under Section 80 of the CGST Act, 2017 read with Rule 158 of the CGST Rules, 2017. Taxpayer can request permission to discharge confirmed demands in up to 24 monthly instalments.
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer Legal Name:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Jurisdiction:</strong> Ward-12, Range-II, Hyderabad Division</div>
                    <div><strong>Tax Period:</strong> FY 2024-25</div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Demand Order Reference (Form GST DRC-07):
                      </label>
                      <input 
                        type="text" 
                        defaultValue="ZA361025008912M" 
                        style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px', background: '#FFF' }} 
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Total Demand Amount (₹):
                      </label>
                      <input 
                        type="text" 
                        defaultValue="2,12,400.00" 
                        style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px', background: '#F1F5F9', fontWeight: 700 }} 
                        readOnly 
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Number of Monthly Instalments Sought (Max 24):
                      </label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>12 Monthly Instalments</option>
                        <option>6 Monthly Instalments</option>
                        <option>18 Monthly Instalments</option>
                        <option>24 Monthly Instalments</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Grounds / Justification:
                      </label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12.5px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>Temporary Working Capital & Liquidity Distress</option>
                        <option>Unforeseen Business Disruption / Natural Calamity</option>
                        <option>Pending Customer Receivables Recovery</option>
                        <option>Other Statutory Financial Hardship</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                      Detailed Financial Statement & Brief Submissions:
                    </label>
                    <textarea 
                      rows="2" 
                      defaultValue="The applicant business has experienced temporary liquidity constraints. We undertake to discharge the monthly instalment liability along with applicable interest under Section 50 without delay." 
                      style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} 
                    />
                  </div>

                  <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', padding: '10px 12px', borderRadius: '3px', marginBottom: '16px', fontSize: '11.5px', color: '#92400E' }}>
                    <label style={{ display: 'flex', gap: '8px', cursor: 'pointer', alignItems: 'flex-start' }}>
                      <input type="checkbox" defaultChecked style={{ marginTop: '2px' }} />
                      <span>
                        <strong>Statutory Undertaking:</strong> I declare that I shall pay the prescribed monthly instalments along with applicable interest @ 18% p.a. under Section 50 of the CGST Act. In case of default in any single instalment, the entire unpaid amount shall become recoverable forthwith under Section 79.
                      </span>
                    </label>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button 
                      onClick={() => setInfoModal(null)} 
                      style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Close
                    </button>
                    <button 
                      onClick={() => {
                        alert('Application for Deferred Payment submitted successfully! Acknowledgment ARN: AA361026004918.');
                        setInfoModal(null);
                      }} 
                      style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      SUBMIT APPLICATION (DRC-20)
                    </button>
                  </div>
                </div>
              )}

              {infoModal.type === 'my_saved_applications' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>My Saved Applications:</strong> Draft applications saved during session are retained for 15 days before automatic purging. You can edit, resume, or delete drafts.
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '12.5px' }}>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'} | <strong>Legal Name:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <span style={{ background: '#E0F2FE', color: '#0369A1', padding: '3px 10px', borderRadius: '12px', fontWeight: 600, fontSize: '12px' }}>3 Drafts Available</span>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Form #</th>
                          <th style={{ padding: '8px 10px' }}>Description</th>
                          <th style={{ padding: '8px 10px' }}>Draft Ref</th>
                          <th style={{ padding: '8px 10px' }}>Saved Date</th>
                          <th style={{ padding: '8px 10px' }}>Expiry Date</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700 }}>GST REG-14</td>
                          <td style={{ padding: '8px 10px' }}>Amendment of Registration (Core Fields)</td>
                          <td style={{ padding: '8px 10px', color: '#1E40AF' }}>DRAFT-REG14-2610-0012</td>
                          <td style={{ padding: '8px 10px' }}>02/10/2026</td>
                          <td style={{ padding: '8px 10px', color: '#DC2626', fontWeight: 600 }}>17/10/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <button onClick={() => { setInfoModal({ title: 'Amendment of Registration Core Fields (Form GST REG-14)', type: 'amendment_core' }); }} style={{ background: '#2563EB', color: '#FFF', border: 'none', padding: '3px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', marginRight: '6px' }}>Resume</button>
                            <button onClick={() => alert('Draft application discarded.')} style={{ background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Delete</button>
                          </td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700 }}>GST RFD-11</td>
                          <td style={{ padding: '8px 10px' }}>Letter of Undertaking (LUT) for Export</td>
                          <td style={{ padding: '8px 10px', color: '#1E40AF' }}>DRAFT-RFD11-2610-0084</td>
                          <td style={{ padding: '8px 10px' }}>05/10/2026</td>
                          <td style={{ padding: '8px 10px', color: '#DC2626', fontWeight: 600 }}>20/10/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <button onClick={() => { setInfoModal({ title: 'Furnish Letter of Undertaking (LUT) - Form GST RFD-11', type: 'furnish_lut' }); }} style={{ background: '#2563EB', color: '#FFF', border: 'none', padding: '3px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', marginRight: '6px' }}>Resume</button>
                            <button onClick={() => alert('Draft application discarded.')} style={{ background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Delete</button>
                          </td>
                        </tr>
                        <tr style={{ background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700 }}>GST DRC-03</td>
                          <td style={{ padding: '8px 10px' }}>Voluntary Intimation of Tax Payment</td>
                          <td style={{ padding: '8px 10px', color: '#1E40AF' }}>DRAFT-DRC03-2610-0033</td>
                          <td style={{ padding: '8px 10px' }}>06/10/2026</td>
                          <td style={{ padding: '8px 10px', color: '#DC2626', fontWeight: 600 }}>21/10/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <button onClick={() => { setInfoModal({ title: 'Payment towards Demand (Form GST DRC-03 / DRC-07)', type: 'payment_demand' }); }} style={{ background: '#2563EB', color: '#FFF', border: 'none', padding: '3px 10px', borderRadius: '3px', fontSize: '11px', fontWeight: 700, cursor: 'pointer', marginRight: '6px' }}>Resume</button>
                            <button onClick={() => alert('Draft application discarded.')} style={{ background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Delete</button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'my_submissions' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>View My Submissions:</strong> Official log of returns, statutory forms, and applications submitted by the taxpayer with valid Digital Signature Certificate (DSC) or Electronic Verification Code (EVC).
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '12.5px' }}>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'} | <strong>Legal Name:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>ARN</th>
                          <th style={{ padding: '8px 10px' }}>Form & Description</th>
                          <th style={{ padding: '8px 10px' }}>Filing Date</th>
                          <th style={{ padding: '8px 10px' }}>Mode</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Status</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>AA360924009182M</td>
                          <td style={{ padding: '8px 10px' }}>Form GSTR-3B (Aug 2026)</td>
                          <td style={{ padding: '8px 10px' }}>20/09/2026</td>
                          <td style={{ padding: '8px 10px' }}>DSC</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>FILED</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Acknowledgement PDF downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Download</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>AA360924001928K</td>
                          <td style={{ padding: '8px 10px' }}>Form GSTR-1 (Aug 2026)</td>
                          <td style={{ padding: '8px 10px' }}>11/09/2026</td>
                          <td style={{ padding: '8px 10px' }}>EVC</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>FILED</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Acknowledgement PDF downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Download</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>ZA360824004918P</td>
                          <td style={{ padding: '8px 10px' }}>Form GST REG-14 (Core Field Amendment)</td>
                          <td style={{ padding: '8px 10px' }}>18/08/2026</td>
                          <td style={{ padding: '8px 10px' }}>DSC</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>APPROVED</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Order REG-15 downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Download</button></td>
                        </tr>
                        <tr style={{ background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>AA360424008129L</td>
                          <td style={{ padding: '8px 10px' }}>Form GST RFD-11 (Letter of Undertaking)</td>
                          <td style={{ padding: '8px 10px' }}>04/04/2026</td>
                          <td style={{ padding: '8px 10px' }}>DSC</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>ACTIVE</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('LUT Certificate downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Download</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'furnish_lut' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Form GST RFD-11 [See Rule 96A]:</strong> Furnishing Letter of Undertaking for Export of Goods and Services without payment of Integrated Tax (IGST).
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer Legal Name:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Financial Year for LUT:</strong> <span style={{ color: '#0B2E59', fontWeight: 700 }}>FY 2026-27</span></div>
                    <div><strong>Status of Previous LUT:</strong> <span style={{ color: '#059669', fontWeight: 700 }}>Active (ARN: AA360424008129L)</span></div>
                  </div>
                  <div style={{ marginBottom: '14px', background: '#FFFBEB', border: '1px solid #FDE68A', padding: '10px 12px', borderRadius: '3px', fontSize: '11.5px', color: '#92400E' }}>
                    <div style={{ fontWeight: 700, marginBottom: '6px' }}>Mandatory Statutory Undertakings:</div>
                    <label style={{ display: 'flex', gap: '8px', marginBottom: '4px', cursor: 'pointer' }}>
                      <input type="checkbox" defaultChecked />
                      <span>Export of goods or services shall be completed within 3 months / 1 year as prescribed under Rule 96A(1).</span>
                    </label>
                    <label style={{ display: 'flex', gap: '8px', marginBottom: '4px', cursor: 'pointer' }}>
                      <input type="checkbox" defaultChecked />
                      <span>Foreign exchange export proceeds shall be realized within the time limit prescribed under FEMA, 1999.</span>
                    </label>
                    <label style={{ display: 'flex', gap: '8px', cursor: 'pointer' }}>
                      <input type="checkbox" defaultChecked />
                      <span>In event of failure to export or realize proceeds, I undertake to pay integrated tax along with 18% p.a. interest.</span>
                    </label>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Witness 1 (Name & Address):</label>
                      <input type="text" defaultValue="R. Srinivas, Jubilee Hills, Hyderabad" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Witness 2 (Name & Address):</label>
                      <input type="text" defaultValue="P. Venkat, Banjara Hills, Hyderabad" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Letter of Undertaking (LUT) submitted successfully. ARN: AA361026009988X.'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SUBMIT WITH DSC / EVC</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'itc02_pending' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Form GST ITC-02 [See Section 18(3) and Rule 41]:</strong> Declaration for transfer of unutilized Input Tax Credit on sale, merger, demerger, amalgamation, lease or transfer of a business.
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Transferor GSTIN</th>
                          <th style={{ padding: '8px 10px' }}>Trade Name</th>
                          <th style={{ padding: '8px 10px' }}>CA Certificate UDIN</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>CGST (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>SGST (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>IGST (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Total ITC (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ background: '#FFFFFF' }}>
                          <td style={{ padding: '10px 10px', fontWeight: 700 }}>36AAACB1234D1Z2</td>
                          <td style={{ padding: '10px 10px' }}>Apex Global Industries</td>
                          <td style={{ padding: '10px 10px', color: '#1E40AF' }}>263618491028UDIN</td>
                          <td style={{ padding: '10px 10px', textAlign: 'right' }}>45,000.00</td>
                          <td style={{ padding: '10px 10px', textAlign: 'right' }}>45,000.00</td>
                          <td style={{ padding: '10px 10px', textAlign: 'right' }}>90,000.00</td>
                          <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 700, color: '#047857' }}>1,80,000.00</td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                              <button onClick={() => { alert('ITC Transfer of ₹1,80,000 accepted and credited to Electronic Credit Ledger!'); setInfoModal(null); }} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '4px 10px', borderRadius: '3px', fontWeight: 700, fontSize: '11px', cursor: 'pointer' }}>Accept</button>
                              <button onClick={() => alert('ITC Transfer rejected.')} style={{ background: '#DC2626', color: '#FFF', border: 'none', padding: '4px 8px', borderRadius: '3px', fontWeight: 700, fontSize: '11px', cursor: 'pointer' }}>Reject</button>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'causelist' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Cause List of Quasi-Judicial Proceedings:</strong> Public cause list of hearings before Adjudicating and Appellate Authorities under the CGST/SGST Act.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Authority / Bench:</label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>Commissioner (Appeals), Hyderabad</option>
                        <option>Joint Commissioner (Adjudication)</option>
                        <option>Assistant Commissioner, Division-III</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Hearing Date:</label>
                      <input type="date" defaultValue="2026-10-12" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                      <button style={{ width: '100%', background: '#0B2E59', color: '#FFF', border: 'none', padding: '8px', borderRadius: '3px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>SEARCH CAUSE LIST</button>
                    </div>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Item #</th>
                          <th style={{ padding: '8px 10px' }}>Notice / Case Ref</th>
                          <th style={{ padding: '8px 10px' }}>Taxpayer Name</th>
                          <th style={{ padding: '8px 10px' }}>GSTIN</th>
                          <th style={{ padding: '8px 10px' }}>Time</th>
                          <th style={{ padding: '8px 10px' }}>Mode</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700 }}>01</td>
                          <td style={{ padding: '8px 10px', color: '#1E40AF' }}>SCN-HYD-2610-0012</td>
                          <td style={{ padding: '8px 10px' }}>{currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</td>
                          <td style={{ padding: '8px 10px' }}>{currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</td>
                          <td style={{ padding: '8px 10px' }}>11:30 AM</td>
                          <td style={{ padding: '8px 10px' }}><span style={{ background: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600 }}>Virtual (Webex)</span></td>
                        </tr>
                        <tr style={{ background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700 }}>02</td>
                          <td style={{ padding: '8px 10px', color: '#1E40AF' }}>APL-TEL-2609-0044</td>
                          <td style={{ padding: '8px 10px' }}>Sri Sai Enterprises</td>
                          <td style={{ padding: '8px 10px' }}>36AAACS8819Q1ZP</td>
                          <td style={{ padding: '8px 10px' }}>12:15 PM</td>
                          <td style={{ padding: '8px 10px' }}><span style={{ background: '#F1F5F9', color: '#334155', padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600 }}>Physical Chamber</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'my_masters' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>My Masters Management:</strong> Maintain master registries for fast invoicing, e-Way bills, and GST filings across Product Master, Customer Master, and Dispatch Place Master.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
                    <div style={{ background: '#F8FAFC', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '4px' }}>
                      <span style={{ fontSize: '11px', color: '#64748B' }}>Product Master</span>
                      <strong style={{ display: 'block', fontSize: '16px', color: '#0B2E59' }}>18 Items</strong>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '4px' }}>
                      <span style={{ fontSize: '11px', color: '#64748B' }}>Customer / Supplier Master</span>
                      <strong style={{ display: 'block', fontSize: '16px', color: '#0B2E59' }}>42 Parties</strong>
                    </div>
                    <div style={{ background: '#F8FAFC', padding: '10px', border: '1px solid #CBD5E1', borderRadius: '4px' }}>
                      <span style={{ fontSize: '11px', color: '#64748B' }}>Delivery Places</span>
                      <strong style={{ display: 'block', fontSize: '16px', color: '#0B2E59' }}>6 Warehouses</strong>
                    </div>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>HSN / SAC</th>
                          <th style={{ padding: '8px 10px' }}>Product / Service Name</th>
                          <th style={{ padding: '8px 10px' }}>UQC</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>GST Rate</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>84713010</td>
                          <td style={{ padding: '8px 10px' }}>Personal Computer / Laptop</td>
                          <td style={{ padding: '8px 10px' }}>NOS</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>18%</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Master item edited.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Edit</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>998313</td>
                          <td style={{ padding: '8px 10px' }}>Information Technology Software Consulting</td>
                          <td style={{ padding: '8px 10px' }}>OTH</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>18%</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Master item edited.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Edit</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <button onClick={() => alert('New master entry form opened.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>+ Add Master Entry</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'advance_ruling' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Search Advance Rulings (AAR / AAAR):</strong> Repository of binding statutory rulings issued under Section 98 and Section 101 of the CGST Act.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Keyword / Subject:</label>
                      <input type="text" placeholder="e.g. classification of cloud services, ITC eligibility" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>State / Jurisdiction:</label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>All States</option>
                        <option>Telangana</option>
                        <option>Maharashtra</option>
                        <option>Karnataka</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                      <button style={{ width: '100%', background: '#0B2E59', color: '#FFF', border: 'none', padding: '8px', borderRadius: '3px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>SEARCH RULINGS</button>
                    </div>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Ruling Order No.</th>
                          <th style={{ padding: '8px 10px' }}>Applicant</th>
                          <th style={{ padding: '8px 10px' }}>Issue Classification</th>
                          <th style={{ padding: '8px 10px' }}>Ruling Summary</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>TSAAR/2026/04</td>
                          <td style={{ padding: '8px 10px' }}>TechMatrix Global Pvt Ltd</td>
                          <td style={{ padding: '8px 10px' }}>Export of Software Services</td>
                          <td style={{ padding: '8px 10px' }}>Qualifies as zero-rated supply under Section 16 of IGST Act.</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('AAR Order downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>PDF</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'gta_declaration' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Goods Transport Agencies (GTA) Declaration:</strong> Declaration under Notification No. 11/2017-Central Tax (Rate) as amended by Notification No. 05/2023-Central Tax (Rate) to opt for Forward Charge or Reverse Charge mechanism.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12.5px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px' }}>
                    <div><strong>Taxpayer Name:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    <div><strong>Financial Year:</strong> FY 2026-27</div>
                    <div><strong>Current Mechanism:</strong> Forward Charge @ 12% (with ITC)</div>
                  </div>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Select Statutory Declaration Option:</label>
                    <div style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', padding: '12px', borderRadius: '4px', fontSize: '12px' }}>
                      <label style={{ display: 'flex', gap: '8px', marginBottom: '8px', cursor: 'pointer' }}>
                        <input type="radio" name="gtaOption" defaultChecked />
                        <span><strong>Annexure V:</strong> Opt to pay GST on the services of GTA under forward charge (@ 5% without ITC or @ 12% with ITC) for the financial year.</span>
                      </label>
                      <label style={{ display: 'flex', gap: '8px', cursor: 'pointer' }}>
                        <input type="radio" name="gtaOption" />
                        <span><strong>Annexure VI:</strong> Opt out of paying GST under forward charge mechanism and revert to reverse charge mechanism (RCM).</span>
                      </label>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('GTA Declaration filed successfully for FY 2026-27! Acknowledgment ARN: AA361026007781Q.'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SUBMIT GTA DECLARATION</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'drc03_register' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Form GST DRC-03 Register:</strong> Comprehensive record of voluntary and demand payments made under Section 73, 74, 129, 130, or towards differential liability intimated in DRC-01A / DRC-01C.
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '12.5px' }}>
                    <div><strong>GSTIN:</strong> {currentTaxpayer?.gstin || '27AABCA1234F1Z8'} | <strong>Legal Name:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    <span style={{ background: '#DCFCE7', color: '#166534', padding: '3px 10px', borderRadius: '12px', fontWeight: 700, fontSize: '11px' }}>All Payments Reconciled</span>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>PRN</th>
                          <th style={{ padding: '8px 10px' }}>ARN</th>
                          <th style={{ padding: '8px 10px' }}>Cause of Payment</th>
                          <th style={{ padding: '8px 10px' }}>Date</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>CGST (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>SGST (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>IGST (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Total (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>PRN-2610-0918</td>
                          <td style={{ padding: '8px 10px' }}>AA361026002918</td>
                          <td style={{ padding: '8px 10px' }}>Voluntary (ITC Reconciliation)</td>
                          <td style={{ padding: '8px 10px' }}>01/10/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>10,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>10,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>20,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>40,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Form DRC-04 Acknowledgment downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>DRC-04</button></td>
                        </tr>
                        <tr style={{ background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>PRN-2608-0412</td>
                          <td style={{ padding: '8px 10px' }}>AA360826008122</td>
                          <td style={{ padding: '8px 10px' }}>DRC-01A Settlement</td>
                          <td style={{ padding: '8px 10px' }}>14/08/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>5,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>5,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>10,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Form DRC-04 Acknowledgment downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>DRC-04</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'my_applications' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>My Applications:</strong> Tracks status of all statutory applications submitted across Registration, Amendment, Appeals, Unbarring, and Instalments.
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>ARN</th>
                          <th style={{ padding: '8px 10px' }}>Application Type</th>
                          <th style={{ padding: '8px 10px' }}>Date</th>
                          <th style={{ padding: '8px 10px' }}>Jurisdiction</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Status</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>AA361026004918</td>
                          <td style={{ padding: '8px 10px' }}>Application for Deferred Payment (DRC-20)</td>
                          <td style={{ padding: '8px 10px' }}>07/10/2026</td>
                          <td style={{ padding: '8px 10px' }}>Hyderabad Division</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#FEF3C7', color: '#92400E', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>UNDER REVIEW</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Application details opened.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>View</button></td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>AA361026002910</td>
                          <td style={{ padding: '8px 10px' }}>Application for Unbarring Returns</td>
                          <td style={{ padding: '8px 10px' }}>06/10/2026</td>
                          <td style={{ padding: '8px 10px' }}>Hyderabad Division</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>APPROVED</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Approval order opened.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>View</button></td>
                        </tr>
                        <tr style={{ background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>ZA360826004918</td>
                          <td style={{ padding: '8px 10px' }}>Amendment of Registration Core Fields</td>
                          <td style={{ padding: '8px 10px' }}>18/08/2026</td>
                          <td style={{ padding: '8px 10px' }}>Hyderabad Division</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>APPROVED</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Amendment order opened.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>View</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'feedback' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>GST Portal Feedback & Experience Survey:</strong> Help us improve taxpayer experience on the Goods and Services Tax Portal.
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Feedback Module / Category:</label>
                    <select style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                      <option>Return Filing Experience (GSTR-1 / 3B / IMS)</option>
                      <option>Payment & Challan Facility</option>
                      <option>Registration & Profile Management</option>
                      <option>User Services & Communication</option>
                      <option>Overall Portal Performance & Speed</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Rating:</label>
                    <div style={{ display: 'flex', gap: '8px', fontSize: '18px', color: '#F59E0B', cursor: 'pointer' }}>
                      <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
                      <span style={{ fontSize: '12px', color: '#475569', marginLeft: '8px', alignSelf: 'center' }}>(5/5 - Excellent)</span>
                    </div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Comments / Suggestions for Improvement:</label>
                    <textarea rows="3" placeholder="Enter your constructive feedback here..." style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Thank you! Your feedback has been recorded.'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SUBMIT FEEDBACK</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'submitted_luts' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>View My Submitted LUTs:</strong> History of Letters of Undertaking (Form GST RFD-11) furnished for export of goods/services without payment of integrated tax.
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Financial Year</th>
                          <th style={{ padding: '8px 10px' }}>ARN</th>
                          <th style={{ padding: '8px 10px' }}>Date of Filing</th>
                          <th style={{ padding: '8px 10px' }}>Validity Period</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Status</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '10px 10px', fontWeight: 700 }}>FY 2026-27</td>
                          <td style={{ padding: '10px 10px', color: '#1E40AF' }}>AA360426008129L</td>
                          <td style={{ padding: '10px 10px' }}>04/04/2026</td>
                          <td style={{ padding: '10px 10px' }}>01/04/2026 to 31/03/2027</td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>ACTIVE</span></td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}><button onClick={() => alert('LUT Certificate downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Download PDF</button></td>
                        </tr>
                        <tr style={{ background: '#F8FAFC' }}>
                          <td style={{ padding: '10px 10px', fontWeight: 700 }}>FY 2025-26</td>
                          <td style={{ padding: '10px 10px', color: '#1E40AF' }}>AA360425007412K</td>
                          <td style={{ padding: '10px 10px' }}>03/04/2025</td>
                          <td style={{ padding: '10px 10px' }}>01/04/2025 to 31/03/2026</td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}><span style={{ background: '#F1F5F9', color: '#64748B', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>EXPIRED</span></td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}><button onClick={() => alert('LUT Certificate downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Download PDF</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'engage_gstp' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Engage / Disengage GST Practitioner (Form GST PCT-05):</strong> Authorize or revoke authorization of GST Practitioner under Section 48 read with Rule 83.
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>GSTP ID</th>
                          <th style={{ padding: '8px 10px' }}>Name / Firm</th>
                          <th style={{ padding: '8px 10px' }}>Authorized Activities</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Status</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ background: '#FFFFFF' }}>
                          <td style={{ padding: '10px 10px', fontWeight: 700, color: '#1E40AF' }}>GSTP36001928</td>
                          <td style={{ padding: '10px 10px' }}>S. RAMESH & ASSOCIATES</td>
                          <td style={{ padding: '10px 10px' }}>File Returns (GSTR-1, 3B), Prepare Challans, View Notices</td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>AUTHORIZED</span></td>
                          <td style={{ padding: '10px 10px', textAlign: 'center' }}><button onClick={() => alert('Authorization revoked (Form GST PCT-05).')} style={{ background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Disengage</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <button onClick={() => alert('Engage GSTP search form opened.')} style={{ background: '#059669', color: '#FFF', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>+ Engage New GSTP</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'additional_notices' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>View Additional Notices and Orders:</strong> Notices and orders issued by Appellate Authorities, Audit Departments, or Enforcement Wings.
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Order / Notice Ref</th>
                          <th style={{ padding: '8px 10px' }}>Issuing Authority</th>
                          <th style={{ padding: '8px 10px' }}>Section / Subject</th>
                          <th style={{ padding: '8px 10px' }}>Date</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Outcome</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>ORD-ADT02/2026/0019</td>
                          <td style={{ padding: '8px 10px' }}>Audit Circle-4, Hyderabad</td>
                          <td style={{ padding: '8px 10px' }}>Section 65 (Audit Finding Report)</td>
                          <td style={{ padding: '8px 10px' }}>14/07/2026</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>CLOSED</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Order downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Download</button></td>
                        </tr>
                        <tr style={{ background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>ORD-APL02/2025/0082</td>
                          <td style={{ padding: '8px 10px' }}>Appellate Authority, Telangana</td>
                          <td style={{ padding: '8px 10px' }}>Section 107 (Appellate Order)</td>
                          <td style={{ padding: '8px 10px' }}>22/11/2025</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>ALLOWED</span></td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Order downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>Download</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'taxpayer_communication' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Communication Between Taxpayers:</strong> Statutory portal messaging facility under Rule 59 / Section 38 to notify recipients/suppliers regarding missing invoices, discrepancy in tax amount, or filing reminders.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Counterparty GSTIN:</label>
                      <input type="text" placeholder="e.g. 36AAACB1234D1Z2" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Notification Subject:</label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>Invoice Missing in GSTR-2B</option>
                        <option>Tax Value Discrepancy</option>
                        <option>Request to File GSTR-1 for ITC Claim</option>
                        <option>Payment Confirmation against Invoice</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Communication Message:</label>
                    <textarea rows="3" defaultValue="Kindly ensure invoice INV/2026/0491 dated 15/09/2026 is reported in GSTR-1 before the due date to enable ITC availment." style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#E2E8F0', color: '#334155', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, cursor: 'pointer' }}>Close</button>
                    <button onClick={() => { alert('Communication sent to counterparty taxpayer!'); setInfoModal(null); }} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, cursor: 'pointer' }}>SEND COMMUNICATION</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'search_boe' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Search Bill of Entry (BoE) Details (ICEGATE Customs):</strong> Track import declarations and SEZ inward supplies integrated from Indian Customs ICEGATE into Form GSTR-2B.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>Port Code:</label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>INNSA1 - Nhava Sheva Sea</option>
                        <option>INHYD4 - Hyderabad Air Cargo</option>
                        <option>INMAA1 - Chennai Sea</option>
                        <option>INDEL4 - Delhi Air Cargo</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>BoE Number:</label>
                      <input type="text" defaultValue="6189342" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>BoE Date:</label>
                      <input type="date" defaultValue="2026-09-24" style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }} />
                    </div>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>BoE Reference</th>
                          <th style={{ padding: '8px 10px' }}>Port</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Assessable Value (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>IGST Paid (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Cess (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>GSTR-2B Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>6189342 / 24-Sep-2026</td>
                          <td style={{ padding: '8px 10px' }}>INHYD4</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>4,25,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, color: '#047857' }}>76,500.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '11px' }}>AUTO-POPULATED</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'pmt03a' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Form GST PMT-03A [See Rule 86(4B)]:</strong> Order for re-credit of rejected refund amount to Electronic Credit Ledger.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px', background: '#F8FAFC', padding: '10px 14px', border: '1px solid #E2E8F0', borderRadius: '3px', fontSize: '12px' }}>
                    <div><strong>Order No:</strong> ORD-PMT03A/2026/0039</div>
                    <div><strong>Order Date:</strong> 12/06/2026</div>
                    <div><strong>Original Refund ARN:</strong> AA360526001892</div>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>Tax Head</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Tax (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Interest (₹)</th>
                          <th style={{ padding: '8px 10px', textAlign: 'right' }}>Total Re-credit (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>Integrated Tax (IGST)</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>35,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>35,000.00</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>Central Tax (CGST)</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>15,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>15,000.00</td>
                        </tr>
                        <tr style={{ background: '#FFFFFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>State Tax (SGST)</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>15,000.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>15,000.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => alert('Order PMT-03A downloaded.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}>Download Order</button>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'gstp' && (
                <div>
                  <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '12px 14px', borderRadius: '4px', marginBottom: '16px', fontSize: '12.5px', color: '#1E40AF', lineHeight: 1.5 }}>
                    <strong>Locate GST Practitioner (GSTP):</strong> Search certified GST Practitioners authorized to prepare and submit statutory declarations under Section 48.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>State:</label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>Telangana (36)</option>
                        <option>Maharashtra (27)</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>District / City:</label>
                      <select style={{ width: '100%', padding: '7px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '3px' }}>
                        <option>Hyderabad</option>
                        <option>Ranga Reddy</option>
                        <option>Medchal</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                      <button style={{ width: '100%', background: '#0B2E59', color: '#FFF', border: 'none', padding: '8px', borderRadius: '3px', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}>SEARCH PRACTITIONERS</button>
                    </div>
                  </div>
                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '16px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', textAlign: 'left' }}>
                      <thead style={{ background: '#0B2E59', color: '#FFFFFF' }}>
                        <tr>
                          <th style={{ padding: '8px 10px' }}>GSTP ID</th>
                          <th style={{ padding: '8px 10px' }}>Practitioner Name</th>
                          <th style={{ padding: '8px 10px' }}>Location</th>
                          <th style={{ padding: '8px 10px' }}>Email / Contact</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>GSTP36001928</td>
                          <td style={{ padding: '8px 10px' }}>S. Ramesh, FCA</td>
                          <td style={{ padding: '8px 10px' }}>Abids, Hyderabad</td>
                          <td style={{ padding: '8px 10px' }}>ramesh.ca@gstpractitioner.in</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Practitioner details viewed.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>View Profile</button></td>
                        </tr>
                        <tr style={{ background: '#F8FAFC' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 700, color: '#1E40AF' }}>GSTP36004412</td>
                          <td style={{ padding: '8px 10px' }}>K. Anitha, Advocate</td>
                          <td style={{ padding: '8px 10px' }}>Banjara Hills, Hyderabad</td>
                          <td style={{ padding: '8px 10px' }}>anitha.tax@lawchambers.in</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}><button onClick={() => alert('Practitioner details viewed.')} style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '3px 8px', borderRadius: '3px', fontSize: '11px', cursor: 'pointer' }}>View Profile</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={() => setInfoModal(null)} style={{ background: '#204982', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>Close</button>
                  </div>
                </div>
              )}

              {infoModal.type === 'my_profile' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#F8FAFC', padding: '16px', borderRadius: '4px', border: '1px solid #E2E8F0', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Legal Name of Business</div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B', marginTop: '2px' }}>{currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Trade Name</div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1E293B', marginTop: '2px' }}>{currentTaxpayer?.tradeName || currentTaxpayer?.legalName || 'Apex Global Tech'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>GSTIN</div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#1E427B', fontFamily: 'monospace', marginTop: '2px' }}>{currentTaxpayer?.gstin || '27AABCA1234F1Z8'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Permanent Account Number (PAN)</div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', fontFamily: 'monospace', marginTop: '2px' }}>{currentTaxpayer?.pan || 'AABCA1234F'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Constitution of Business</div>
                      <div style={{ fontSize: '13px', color: '#1E293B', marginTop: '2px' }}>{currentTaxpayer?.constitution || 'Private Limited Company'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Registration Status & Type</div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '2px' }}>
                        <span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '3px', fontSize: '11.5px', fontWeight: 700 }}>{currentTaxpayer?.status || 'Active'}</span>
                        <span style={{ fontSize: '13px', color: '#1E293B' }}>{currentTaxpayer?.taxpayerType || 'Regular'} Taxpayer</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ border: '1px solid #E2E8F0', borderRadius: '4px', padding: '14px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E427B', marginBottom: '8px' }}>Principal Place of Business & Jurisdictions</div>
                    <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.6 }}>
                      <div><strong>Address:</strong> {currentTaxpayer?.address || 'Floor 14, Tower B, Peninsula Business Park, Lower Parel, Mumbai - 400013'}</div>
                      <div><strong>State / Code:</strong> {currentTaxpayer?.stateName || 'Maharashtra'} ({currentTaxpayer?.stateCode || '27'})</div>
                      <div><strong>Center Jurisdiction:</strong> {currentTaxpayer?.centerJurisdiction || 'Commissionerate Mumbai South, Division V, Range II'}</div>
                      <div><strong>State Jurisdiction:</strong> {currentTaxpayer?.stateJurisdiction || 'Large Taxpayer Unit, LTU-1, Maharashtra'}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button 
                      onClick={() => {
                        setInfoModal(null);
                        setActiveTab('dashboard');
                      }} 
                      style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 20px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      View Dashboard
                    </button>
                    <button 
                      onClick={() => setInfoModal(null)} 
                      style={{ background: '#E2E8F0', color: '#1E293B', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {infoModal.type === 'change_password' && (
                <div>
                  <div style={{ maxWidth: '480px', margin: '0 auto' }}>
                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Username
                      </label>
                      <input 
                        type="text" 
                        disabled 
                        value={currentTaxpayer?.gstin || '27AABCA1234F1Z8'}
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '3px', background: '#F1F5F9', color: '#64748B' }}
                      />
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Old Password <span style={{ color: '#E02020' }}>*</span>
                      </label>
                      <input 
                        type="password" 
                        placeholder="Enter Old Password"
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '3px' }}
                      />
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        New Password <span style={{ color: '#E02020' }}>*</span>
                      </label>
                      <input 
                        type="password" 
                        placeholder="Enter New Password"
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '3px' }}
                      />
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#334155', marginBottom: '4px' }}>
                        Re-confirm New Password <span style={{ color: '#E02020' }}>*</span>
                      </label>
                      <input 
                        type="password" 
                        placeholder="Re-enter New Password"
                        style={{ width: '100%', padding: '7px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '3px' }}
                      />
                    </div>

                    <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '10px 14px', borderRadius: '4px', fontSize: '12px', color: '#1E40AF', marginBottom: '18px', lineHeight: 1.5 }}>
                      <strong>Password Policy:</strong> Minimum 8 and maximum 15 characters, at least 1 uppercase letter, 1 lowercase letter, 1 numeric digit, and 1 special symbol.
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                      <button 
                        onClick={() => {
                          alert('Password updated successfully. Please log in with your new password on next session.');
                          setInfoModal(null);
                        }}
                        style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 22px', borderRadius: '3px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
                      >
                        Change Password
                      </button>
                      <button 
                        onClick={() => setInfoModal(null)}
                        style={{ background: '#E2E8F0', color: '#1E293B', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {infoModal.type === 'register_update_dsc' && (
                <div>
                  <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', padding: '14px', borderRadius: '4px', marginBottom: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px', color: '#1E293B' }}>
                      <div><strong>PAN of Authorized Signatory:</strong> <span style={{ fontFamily: 'monospace' }}>{currentTaxpayer?.pan || 'AABCA1234F'}</span></div>
                      <div><strong>Taxpayer Legal Name:</strong> {currentTaxpayer?.legalName || 'Apex Global Tech Solutions Private Limited'}</div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                      Select Digital Signature Certificate (DSC) Provider / Token:
                    </label>
                    <select style={{ width: '100%', padding: '8px 10px', fontSize: '13px', border: '1px solid #CBD5E1', borderRadius: '3px', background: '#FFF' }}>
                      <option>e-Pass 2003 USB PKI Token</option>
                      <option>Watchdata PROXKey Token</option>
                      <option>TrustKey PKI USB Dongle</option>
                      <option>mToken CryptoID</option>
                    </select>
                  </div>

                  <div style={{ border: '1px solid #CBD5E1', borderRadius: '4px', overflow: 'hidden', marginBottom: '18px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                      <thead>
                        <tr style={{ background: '#1E427B', color: '#FFF' }}>
                          <th style={{ padding: '8px 10px', textAlign: 'left' }}>Certificate Subject</th>
                          <th style={{ padding: '8px 10px', textAlign: 'left' }}>Certifying Authority</th>
                          <th style={{ padding: '8px 10px', textAlign: 'left' }}>Validity</th>
                          <th style={{ padding: '8px 10px', textAlign: 'center' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#FFF' }}>
                          <td style={{ padding: '8px 10px', fontWeight: 600 }}>CN={currentTaxpayer?.legalName || 'Apex Global Tech'}, O=Company, C=IN</td>
                          <td style={{ padding: '8px 10px' }}>(CCA) eMudhra CA Class 3</td>
                          <td style={{ padding: '8px 10px' }}>24/11/2025 to 24/11/2028</td>
                          <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                            <span style={{ background: '#DCFCE7', color: '#166534', padding: '2px 8px', borderRadius: '3px', fontSize: '11px', fontWeight: 700 }}>Registered</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button 
                      onClick={() => {
                        alert('DSC Token verified and registered successfully with emSigner service.');
                        setInfoModal(null);
                      }}
                      style={{ background: '#1E427B', color: '#FFF', border: 'none', padding: '8px 20px', borderRadius: '3px', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      Register / Update DSC
                    </button>
                    <button 
                      onClick={() => setInfoModal(null)}
                      style={{ background: '#E2E8F0', color: '#1E293B', border: 'none', padding: '8px 18px', borderRadius: '3px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {!['track_arn', 'track_refund', 'holidays', 'pmt07', 'offline_tool', 'amendment_core', 'amendment_non_core', 'opt_composition', 'withdraw_composition', 'cancellation', 'specified_premises', 'geocoding', 'clarifications', 'neg_liability_comp', 'credit_reversal_reclaim', 'payment_demand', 'neg_liability_reg', 'rcm_statement', 'track_return_status', 'itc_forms', 'tds_tcs_credit', 'qrmp_scheme', 'view_filed_returns', 'transition_forms', 'annual_return_gstr9', 'tax_liab_itc_comparison', 'return_compliance', 'unbarring_returns', 'instalment_calendar', 'saved_challans', 'deferred_payment', 'my_saved_applications', 'my_submissions', 'furnish_lut', 'itc02_pending', 'causelist', 'my_masters', 'advance_ruling', 'gta_declaration', 'drc03_register', 'my_applications', 'feedback', 'submitted_luts', 'engage_gstp', 'additional_notices', 'taxpayer_communication', 'search_boe', 'pmt03a', 'gstp', 'my_profile', 'change_password', 'register_update_dsc'].includes(infoModal.type) && (
                <div>
                  <p style={{ fontSize: '13.5px', color: '#334155', lineHeight: 1.6 }}>
                    This service is active in the GST System. You can initiate requests, view records, and verify public registries under Section 25 & 148 of the CGST Act.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                    <button 
                      onClick={() => setInfoModal(null)} 
                      style={{ background: '#2C4E86', color: '#FFF', border: 'none', padding: '8px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </header>
  );
}
