import React, { useState, useEffect } from 'react';
const AnnualReturnModule = React.lazy(() => import('./AnnualReturnModule'));
const ImsDashboard = React.lazy(() => import('./ImsDashboard'));
const ViewFiledReturns = React.lazy(() => import('./ViewFiledReturns'));
const FileReturnsDashboard = React.lazy(() => import('./FileReturnsDashboard'));
const Gstr1IffDashboard = React.lazy(() => import('./Gstr1IffDashboard'));
const Gstr1OfflineDownload = React.lazy(() => import('./Gstr1OfflineDownload'));
const Gstr2aDashboard = React.lazy(() => import('./Gstr2aDashboard'));
const Gstr2aOfflineDownload = React.lazy(() => import('./Gstr2aOfflineDownload'));
const Gstr2bDashboard = React.lazy(() => import('./Gstr2bDashboard'));
const Gstr2bOfflineDownload = React.lazy(() => import('./Gstr2bOfflineDownload'));
const Gstr3bDashboard = React.lazy(() => import('./Gstr3bDashboard'));
const Gstr3bOfflineUpload = React.lazy(() => import('./Gstr3bOfflineUpload'));

export default function ReturnsModule({ 
  currentTaxpayer, 
  onNavigate, 
  initialSubTab = 'dashboard',
  initialPeriod = null,
  initialQuarter = null 
}) {
  const [subTab, setSubTab] = useState(initialSubTab);
  const [selectedQuarter, setSelectedQuarter] = useState(initialQuarter || 'Quarter 3 (Oct - Dec)');
  const [period, setPeriod] = useState(initialPeriod === 'September' ? '092026' : '102026');
  const [returnPeriodName, setReturnPeriodName] = useState(initialPeriod || 'October');
  const [fy, setFy] = useState('2026-27');
  const [offlineTab, setOfflineTab] = useState('upload');

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
    if (initialPeriod) {
      setReturnPeriodName(initialPeriod);
      const monthMap = {
        'April': '042026', 'May': '052026', 'June': '062026',
        'July': '072026', 'August': '082026', 'September': '092026',
        'October': '102026', 'November': '112026', 'December': '122026',
        'January': '012027', 'February': '022027', 'March': '032027'
      };
      if (monthMap[initialPeriod]) setPeriod(monthMap[initialPeriod]);
    }
    if (initialQuarter) {
      setSelectedQuarter(initialQuarter);
    }
  }, [initialSubTab, initialPeriod, initialQuarter]);

  if (!currentTaxpayer) {
    return (
      <div className="container" style={{ padding: '40px 20px', textAlign: 'center', color: '#64748B' }}>
        Please login or select a taxpayer persona first.
      </div>
    );
  }

  // 1. GSTR-1 / IFF Dashboard
  if (subTab === 'gstr1') {
    return (
      <Gstr1IffDashboard 
        currentTaxpayer={currentTaxpayer}
        period={returnPeriodName}
        financialYear={fy}
        quarter={selectedQuarter}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
        onDownloadOffline={() => {
          setOfflineTab('download');
          setSubTab('gstr1_download');
        }}
      />
    );
  }

  // GSTR-1 Offline Tools (Upload / Download)
  if (subTab === 'gstr1_download' || subTab === 'gstr1_offline') {
    return (
      <Gstr1OfflineDownload 
        currentTaxpayer={currentTaxpayer}
        period={returnPeriodName}
        financialYear={fy}
        quarter={selectedQuarter}
        initialTab={offlineTab || 'upload'}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
      />
    );
  }

  if (subTab === 'gstr2a') {
    return (
      <Gstr2aDashboard 
        currentTaxpayer={currentTaxpayer}
        period={returnPeriodName}
        periodCode={period}
        financialYear={fy}
        quarter={selectedQuarter}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
        onDownloadOffline={() => setSubTab('gstr2a_download')}
      />
    );
  }

  // GSTR-2A Offline Tools
  if (subTab === 'gstr2a_download') {
    return (
      <Gstr2aOfflineDownload 
        currentTaxpayer={currentTaxpayer}
        period={returnPeriodName}
        financialYear={fy}
        quarter={selectedQuarter}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
      />
    );
  }

  // 3. GSTR-2B Dashboard
  if (subTab === 'gstr2b') {
    return (
      <Gstr2bDashboard 
        currentTaxpayer={currentTaxpayer}
        period={returnPeriodName}
        financialYear={fy}
        quarter={selectedQuarter}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
        onOpenGstr3b={() => setSubTab('gstr3b')}
        onOpenIms={() => setSubTab('ims')}
      />
    );
  }

  // GSTR-2B Offline Tools
  if (subTab === 'gstr2b_download') {
    return (
      <Gstr2bOfflineDownload 
        currentTaxpayer={currentTaxpayer}
        period={returnPeriodName}
        financialYear={fy}
        quarter={selectedQuarter}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
      />
    );
  }

  // 4. GSTR-3B Dashboard
  if (subTab === 'gstr3b') {
    return (
      <Gstr3bDashboard 
        currentTaxpayer={currentTaxpayer}
        period={returnPeriodName}
        financialYear={fy}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
        initialShowSummaryModal={true}
      />
    );
  }

  // GSTR-3B Offline Tools (Upload JSON)
  if (subTab === 'gstr3b_offline') {
    return (
      <Gstr3bOfflineUpload 
        currentTaxpayer={currentTaxpayer}
        period={returnPeriodName}
        financialYear={fy}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
      />
    );
  }

  // 5. Invoice Management System (IMS) Dashboard
  if (subTab === 'ims') {
    return (
      <ImsDashboard 
        currentTaxpayer={currentTaxpayer}
        onNavigate={onNavigate}
        initialView="inward_supplies"
        period={returnPeriodName}
        financialYear={fy}
        quarter={selectedQuarter}
        onOpenGstr2b={(targetPeriod) => {
          const p = targetPeriod || 'September';
          setReturnPeriodName(p);
          const monthMap = {
            'April': '042026', 'May': '052026', 'June': '062026',
            'July': '072026', 'August': '082026', 'September': '092026',
            'October': '102026', 'November': '112026', 'December': '122026',
            'January': '012027', 'February': '022027', 'March': '032027'
          };
          if (monthMap[p]) setPeriod(monthMap[p]);
          if (['July', 'August', 'September'].includes(p)) {
            setSelectedQuarter('Quarter 2 (Jul - Sep)');
          } else if (['October', 'November', 'December'].includes(p)) {
            setSelectedQuarter('Quarter 3 (Oct - Dec)');
          }
          setSubTab('gstr2b');
        }}
        onBack={() => setSubTab('dashboard')}
      />
    );
  }

  // 6. View Filed Returns
  if (subTab === 'filed') {
    return (
      <ViewFiledReturns 
        currentTaxpayer={currentTaxpayer} 
        onNavigate={onNavigate} 
        onBackToWorkspace={() => setSubTab('dashboard')} 
      />
    );
  }

  // 7. Annual Return (Form GSTR-9)
  if (subTab === 'annual') {
    return (
      <AnnualReturnModule 
        currentTaxpayer={currentTaxpayer} 
        onNavigate={onNavigate}
        onBack={() => setSubTab('dashboard')}
      />
    );
  }

  // Default: Official File Returns Dashboard matching official GST Portal
  return (
    <FileReturnsDashboard 
      currentTaxpayer={currentTaxpayer} 
      onNavigate={onNavigate} 
      initialQuarter={selectedQuarter}
      initialPeriod={returnPeriodName}
      initialFy={fy}
      onQuarterChange={(q, p) => {
        setSelectedQuarter(q);
        setReturnPeriodName(p);
        const monthMap = {
          'April': '042026', 'May': '052026', 'June': '062026',
          'July': '072026', 'August': '082026', 'September': '092026',
          'October': '102026', 'November': '112026', 'December': '122026',
          'January': '012027', 'February': '022027', 'March': '032027'
        };
        if (monthMap[p]) setPeriod(monthMap[p]);
      }}
      onSelectReturnTab={(tab, params) => {
        if (params?.quarter) setSelectedQuarter(params.quarter);
        if (params?.period) {
          setReturnPeriodName(params.period);
          const monthMap = {
            'April': '042026', 'May': '052026', 'June': '062026',
            'July': '072026', 'August': '082026', 'September': '092026',
            'October': '102026', 'November': '112026', 'December': '122026',
            'January': '012027', 'February': '022027', 'March': '032027'
          };
          if (monthMap[params.period]) setPeriod(monthMap[params.period]);
        }
        if (params?.financialYear) setFy(params.financialYear);
        if (params?.initialTab) setOfflineTab(params.initialTab);
        setSubTab(tab);
      }} 
    />
  );
}
