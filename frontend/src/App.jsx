import React, { useState, useEffect } from 'react';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import LoginModal from './components/common/LoginModal';
import LoginPage from './components/common/LoginPage';
import LandingPage from './components/home/LandingPage';
import WelcomeDashboard from './components/dashboard/WelcomeDashboard';
import Dashboard from './components/dashboard/Dashboard';
import MyProfilePage from './components/dashboard/MyProfilePage';
const ReturnsModule = React.lazy(() => import('./components/returns/ReturnsModule'));
const AnnualReturnModule = React.lazy(() => import('./components/returns/AnnualReturnModule'));
const ViewFiledReturns = React.lazy(() => import('./components/returns/ViewFiledReturns'));
const ImsDashboard = React.lazy(() => import('./components/returns/ImsDashboard'));
const LedgersView = React.lazy(() => import('./components/ledgers/LedgersView'));
const ElectronicCashLedger = React.lazy(() => import('./components/ledgers/ElectronicCashLedger'));
const ElectronicCreditLedger = React.lazy(() => import('./components/ledgers/ElectronicCreditLedger'));
const ElectronicLiabilityRegister = React.lazy(() => import('./components/ledgers/ElectronicLiabilityRegister'));
const PaymentsModule = React.lazy(() => import('./components/payments/PaymentsModule'));
const SearchTaxpayer = React.lazy(() => import('./components/search/SearchTaxpayer'));
const SearchHsn = React.lazy(() => import('./components/search/SearchHsn'));
const VerifyRfn = React.lazy(() => import('./components/search/VerifyRfn'));
const RegistrationWizard = React.lazy(() => import('./components/registration/RegistrationWizard'));
const MultiStateRegistration = React.lazy(() => import('./components/registration/MultiStateRegistration'));
const AmendmentCoreModule = React.lazy(() => import('./components/registration/AmendmentCoreModule'));
const AmendmentNonCoreModule = React.lazy(() => import('./components/registration/AmendmentNonCoreModule'));
const FilingClarificationsModule = React.lazy(() => import('./components/registration/FilingClarificationsModule'));
const UserServicesModule = React.lazy(() => import('./components/services/UserServicesModule'));
const EWayBillSystem = React.lazy(() => import('./components/services/EWayBillSystem'));
const GstLawPage = React.lazy(() => import('./components/law/GstLawPage'));
const DownloadsModule = React.lazy(() => import('./components/common/DownloadsModule'));
const GstStatisticsPage = React.lazy(() => import('./components/downloads/GstStatisticsPage'));
const TrackApplicationStatus = React.lazy(() => import('./components/services/TrackApplicationStatus'));
const HelpModule = React.lazy(() => import('./components/common/HelpModule'));
const EInvoicePage = React.lazy(() => import('./components/einvoice/EInvoicePage'));
const NewsAndUpdatesPage = React.lazy(() => import('./components/news/NewsAndUpdatesPage'));
const StepwayBankApp = React.lazy(() => import('./components/demo-bank/StepwayBankApp'));
const StepwayBankCallback = React.lazy(() => import('./components/demo-bank/StepwayBankCallback'));
import DottedSpinner from './components/common/DottedSpinner';
import { api } from './services/api';

export default function App() {
  const [taxpayers, setTaxpayers] = useState([]);
  const [currentTaxpayer, setCurrentTaxpayer] = useState(() => {
    try {
      const saved = sessionStorage.getItem('gst_active_taxpayer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const getInitialTab = () => {
    const rawHash = window.location.hash.replace(/^#\/?/, '');
    const cleanTab = rawHash.split('?')[0].replace(/\/$/, '');
    if (cleanTab === 'demo-bank/callback' || cleanTab === 'demo-bank-callback') {
      return 'demo-bank-callback';
    }
    if (cleanTab === 'admin' || cleanTab === 'admin-portal') {
      return 'home';
    }
    return cleanTab || 'home';
  };

  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [navigationParams, setNavigationParams] = useState({});
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [accessibility, setAccessibility] = useState({ highContrast: false, fontSize: 'normal' });
  const [isPageLoading, setIsPageLoading] = useState(false);

  useEffect(() => {
    loadTaxpayers();
    const handleHash = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '');
      const cleanTab = rawHash.split('?')[0].replace(/\/$/, '');
      if (cleanTab === 'demo-bank/callback' || cleanTab === 'demo-bank-callback') {
        setActiveTab('demo-bank-callback');
      } else if (cleanTab && cleanTab !== activeTab) {
        setIsPageLoading(true);
        setActiveTab(cleanTab === 'admin' || cleanTab === 'admin-portal' ? 'home' : cleanTab);
        setTimeout(() => setIsPageLoading(false), 240);
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const GNCS_TAXPAYER = {
    id: 'gncs-pvt-ltd',
    gstin: '37AAICG1062F1ZT',
    pan: 'AAICG1062F',
    legalName: 'GNCS PRIVATE LIMITED',
    tradeName: 'GNCS PRIVATE LIMITED',
    constitution: 'Private Limited Company',
    regDate: '2017-07-01',
    status: 'Active',
    taxpayerType: 'Regular',
    stateCode: '37',
    stateName: 'Andhra Pradesh',
    centerJurisdiction: 'Visakhapatnam Commissionerate, Division II',
    stateJurisdiction: 'Circle 1, Andhra Pradesh',
    address: 'D.No. 48-14-112, Rama Talkies Road, Dwaraka Nagar, Visakhapatnam - 530016',
    pincode: '530016',
    email: 'compliance@gncspvt.com',
    mobile: '9848011223',
    annualAggregateTurnover: 42500000.0,
    natureOfBusiness: 'Software Development & IT Consultancy Services',
    lastLogin: '09/10/2026 14:01',
    loginIp: '49.205.100.8'
  };

  const loadTaxpayers = async () => {
    try {
      const data = await api.getTaxpayers();
      const list = Array.isArray(data) && data.length > 0 ? data : [];
      // Ensure GNCS PRIVATE LIMITED is at the top of the taxpayer list
      const hasGncs = list.some(t => t.gstin === GNCS_TAXPAYER.gstin);
      const combined = hasGncs ? list : [GNCS_TAXPAYER, ...list];
      setTaxpayers(combined);
      
      // If no session taxpayer is currently selected, restore from sessionStorage if available
      setCurrentTaxpayer(prev => {
        if (prev) return prev;
        try {
          const saved = sessionStorage.getItem('gst_active_taxpayer');
          if (saved) return JSON.parse(saved);
        } catch {}
        return null;
      });
    } catch (e) {
      console.error('Failed to load taxpayers from backend:', e);
      setTaxpayers([GNCS_TAXPAYER]);
    }
  };

  const handleNavigate = (tab, params = {}) => {
    if (tab !== activeTab) {
      setIsPageLoading(true);
      setActiveTab(tab);
      setNavigationParams(params);
      window.location.hash = tab;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => {
        setIsPageLoading(false);
      }, 240);
    } else {
      setNavigationParams(params);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectTaxpayer = (tp) => {
    if (tp) {
      const sessionTp = {
        ...tp,
        lastLogin: tp.lastLogin || '09/10/2026 14:01',
        loginIp: tp.loginIp || '49.205.100.8'
      };
      try {
        sessionStorage.setItem('gst_active_taxpayer', JSON.stringify(sessionTp));
      } catch {}
      setCurrentTaxpayer(sessionTp);
      setActiveTab('welcome');
    } else {
      try {
        sessionStorage.removeItem('gst_active_taxpayer');
      } catch {}
      setCurrentTaxpayer(null);
      setActiveTab('home');
    }
  };

  const handleRegistrationComplete = (newTp) => {
    setTaxpayers(prev => [...prev, newTp]);
    setCurrentTaxpayer(newTp);
    setActiveTab('welcome');
  };

  // Standalone Stepway Trainings Bank Demo Interface (Images 1-3)
  if (activeTab === 'demo-bank') {
    return <StepwayBankApp onNavigateHome={() => handleNavigate('home')} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* Header & Accessibility Bar */}
      <Header 
        currentTaxpayer={currentTaxpayer}
        taxpayers={taxpayers}
        onSelectTaxpayer={handleSelectTaxpayer}
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        onOpenLogin={() => handleNavigate('login')}
        accessibility={accessibility}
        setAccessibility={setAccessibility}
      />



      {/* Main Routed Content Area */}
      <main style={{ flex: 1, minHeight: '65vh', position: 'relative' }}>
        {isPageLoading && (
          <div
            style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              zIndex: 50,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              paddingTop: '22vh',
              background: 'var(--gov-ice-bg, #F8FAFE)'
            }}
          >
            <DottedSpinner size={34} color="#18436B" text="Loading..." />
          </div>
        )}
        <React.Suspense fallback={<DottedSpinner size={34} color="#18436B" text="Loading..." />}>
        {activeTab === 'home' && (
          <LandingPage 
            onNavigate={handleNavigate} 
            onOpenLogin={() => handleNavigate('login')} 
          />
        )}

        {activeTab === 'login' && (
          <LoginPage 
            taxpayers={taxpayers}
            onLoginSuccess={(tp) => {
              setCurrentTaxpayer(tp);
              setActiveTab('welcome');
            }}
            onNavigateHome={() => handleNavigate('home')}
            onNavigateRegister={() => handleNavigate('registration')}
          />
        )}

        {activeTab === 'welcome' && (
          <WelcomeDashboard 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
          />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
          />
        )}

        {activeTab === 'profile' && (
          <MyProfilePage 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
            initialTab={navigationParams?.subTab || 'profile'}
          />
        )}

        {activeTab === 'returns' && (
          <ReturnsModule 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
            initialSubTab={navigationParams?.subTab || 'dashboard'} 
            initialPeriod={navigationParams?.period || null}
            initialQuarter={navigationParams?.quarter || null}
          />
        )}

        {activeTab === 'annual-return' && (
          <AnnualReturnModule 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
          />
        )}

        {activeTab === 'view-filed-returns' && (
          <ViewFiledReturns 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
            onBackToWorkspace={() => handleNavigate('returns', { subTab: 'gstr1' })}
          />
        )}

        {activeTab === 'ims' && (
          <ImsDashboard 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
            initialView={navigationParams?.initialView || 'inward_supplies'}
            period={navigationParams?.period || 'September'}
            onOpenInwardOnline={() => handleNavigate('returns', { subTab: 'ims' })}
            onOpenGstr2b={(p) => handleNavigate('returns', { subTab: 'gstr2b', period: p || 'September', quarter: 'Quarter 2 (Jul - Sep)' })}
          />
        )}

        {activeTab === 'ledgers' && (
          <LedgersView 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
            initialSubTab={navigationParams?.subTab || 'cash'}
          />
        )}

        {activeTab === 'cash-ledger' && (
          <ElectronicCashLedger 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
          />
        )}

        {activeTab === 'credit-ledger' && (
          <ElectronicCreditLedger 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
          />
        )}

        {activeTab === 'liability-ledger' && (
          <ElectronicLiabilityRegister 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
          />
        )}

        {activeTab === 'payments' && (
          <PaymentsModule 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={handleNavigate} 
            autoFillAmounts={navigationParams.autoFill} 
            initialSubTab={navigationParams?.subTab || 'create'}
          />
        )}

        {['search-taxpayer', 'search-gstin'].includes(activeTab) && (
          <SearchTaxpayer 
            mode="gstin"
            initialQuery={navigationParams.query} 
            onNavigateHome={() => handleNavigate('home')}
            onNavigateSearch={(target) => handleNavigate(target)}
          />
        )}

        {activeTab === 'search-pan' && (
          <SearchTaxpayer 
            mode="pan"
            onNavigateHome={() => handleNavigate('home')}
            onNavigateSearch={(target) => handleNavigate(target)}
          />
        )}

        {activeTab === 'search-temp-id' && (
          <SearchTaxpayer 
            mode="temp-id"
            onNavigateHome={() => handleNavigate('home')}
            onNavigateSearch={(target) => handleNavigate(target)}
          />
        )}

        {activeTab === 'search-composition' && (
          <SearchTaxpayer 
            mode="composition"
            onNavigateHome={() => handleNavigate('home')}
            onNavigateSearch={(target) => handleNavigate(target)}
          />
        )}

        {activeTab === 'search-hsn' && (
          <SearchHsn />
        )}

        {activeTab === 'verify-rfn' && (
          <VerifyRfn />
        )}

        {activeTab === 'registration' && (
          <RegistrationWizard 
            onRegistrationComplete={handleRegistrationComplete} 
            onNavigateHome={() => handleNavigate('home')}
          />
        )}

        {activeTab === 'multi-state-registration' && (
          <MultiStateRegistration 
            onRegistrationComplete={handleRegistrationComplete} 
            onNavigateHome={() => handleNavigate('home')}
          />
        )}

        {activeTab === 'amendment-core' && (
          <AmendmentCoreModule 
            currentTaxpayer={currentTaxpayer}
            taxpayers={taxpayers}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'amendment-non-core' && (
          <AmendmentNonCoreModule 
            currentTaxpayer={currentTaxpayer}
            taxpayers={taxpayers}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'filing-clarifications' && (
          <FilingClarificationsModule 
            currentTaxpayer={currentTaxpayer}
            taxpayers={taxpayers}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'user-services' && (
          <UserServicesModule 
            currentTaxpayer={currentTaxpayer} 
            taxpayers={taxpayers}
            initialSubTab={navigationParams?.subTab || 'certificate'}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'ewaybill-system' && (
          <EWayBillSystem 
            onNavigateHome={() => handleNavigate('home')} 
          />
        )}

        {activeTab === 'gst-law' && (
          <GstLawPage 
            onNavigateHome={() => handleNavigate('home')} 
          />
        )}

        {activeTab === 'downloads' && (
          <DownloadsModule 
            onNavigateHome={() => handleNavigate('home')}
            onNavigateStatistics={() => handleNavigate('gst-statistics')}
          />
        )}

        {activeTab === 'gst-statistics' && (
          <GstStatisticsPage 
            onNavigateHome={() => handleNavigate('home')} 
            onNavigateDownloads={() => handleNavigate('downloads')}
          />
        )}

        {activeTab === 'track-status' && (
          <TrackApplicationStatus 
            currentTaxpayer={currentTaxpayer}
            taxpayers={taxpayers}
            initialModule={navigationParams?.module || ''}
            onNavigate={handleNavigate}
            onNavigateHome={() => handleNavigate('home')} 
            onNavigateServices={() => handleNavigate('services')}
          />
        )}

        {activeTab === 'help' && (
          <HelpModule 
            onNavigateHome={() => handleNavigate('home')} 
          />
        )}

        {activeTab === 'e-invoice' && (
          <EInvoicePage 
            onNavigateHome={() => handleNavigate('home')} 
          />
        )}

        {activeTab === 'news-and-updates' && (
          <NewsAndUpdatesPage 
            onNavigateHome={() => handleNavigate('home')} 
          />
        )}

        {activeTab === 'demo-bank-callback' && (
          <StepwayBankCallback 
            onNavigate={handleNavigate}
          />
        )}
        </React.Suspense>
      </main>

      {/* Official Government Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Login Modal */}
      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onLoginSuccess={(tp) => {
          setCurrentTaxpayer(tp);
          setActiveTab('dashboard');
        }}
        taxpayers={taxpayers}
      />

    </div>
  );
}
