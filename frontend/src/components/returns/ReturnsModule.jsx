import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Layers, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Plus, 
  ArrowRight, 
  Calculator, 
  ShieldCheck, 
  Download, 
  AlertTriangle,
  RefreshCw,
  Archive,
  Calendar
} from 'lucide-react';
import { api } from '../../services/api';
import AnnualReturnModule from './AnnualReturnModule';
import ImsDashboard from './ImsDashboard';
import ViewFiledReturns from './ViewFiledReturns';
import FileReturnsDashboard from './FileReturnsDashboard';
import Gstr1IffDashboard from './Gstr1IffDashboard';
import Gstr1OfflineDownload from './Gstr1OfflineDownload';
import Gstr2aDashboard from './Gstr2aDashboard';
import Gstr2aOfflineDownload from './Gstr2aOfflineDownload';
import Gstr2bDashboard from './Gstr2bDashboard';
import Gstr2bOfflineDownload from './Gstr2bOfflineDownload';
import Gstr3bDashboard from './Gstr3bDashboard';
import Gstr3bOfflineUpload from './Gstr3bOfflineUpload';

export default function ReturnsModule({ currentTaxpayer, onNavigate, initialSubTab = 'dashboard' }) {
  const [subTab, setSubTab] = useState(initialSubTab);
  const [imsViewMode, setImsViewMode] = useState('dashboard');
  const [selectedQuarter, setSelectedQuarter] = useState('Quarter 2 (Jul - Sep)');
  const [period, setPeriod] = useState('092026');
  const [returnPeriodName, setReturnPeriodName] = useState('September');
  const [fy, setFy] = useState('2026-27');
  const [offlineTab, setOfflineTab] = useState('upload');

  // GSTR-1 state
  const [outwardInvoices, setOutwardInvoices] = useState([]);
  const [showAddInvoice, setShowAddInvoice] = useState(false);
  const [newInv, setNewInv] = useState({
    invoiceNo: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    receiverGstin: '07ABCDE5678G1Z2',
    receiverTradeName: 'Bharat Retail',
    placeOfSupply: '07',
    taxableValue: 100000,
    ratePercent: 18,
    hsnCode: '998313',
    itemDescription: 'IT Consulting Services'
  });

  // IMS state
  const [inwardInvoices, setInwardInvoices] = useState([]);

  // GSTR-3B offset & filing state
  const [offsetResult, setOffsetResult] = useState(null);
  const [computingOffset, setComputingOffset] = useState(false);
  const [filingReturn, setFilingReturn] = useState(false);
  const [filedRecord, setFiledRecord] = useState(null);
  const [filingError, setFilingError] = useState('');

  // View Filed Returns state
  const [filedReturns, setFiledReturns] = useState([]);
  const [loadingFiled, setLoadingFiled] = useState(false);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (currentTaxpayer) {
      loadInvoices();
      loadFiledReturns();
    }
  }, [currentTaxpayer, period]);

  const loadFiledReturns = async () => {
    if (!currentTaxpayer?.gstin) return;
    setLoadingFiled(true);
    try {
      const data = await api.getFilingsHistory(currentTaxpayer.gstin);
      setFiledReturns(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingFiled(false);
    }
  };

  const loadInvoices = async () => {
    try {
      const [outward, inward] = await Promise.all([
        api.getGstr1Invoices(currentTaxpayer.gstin, period),
        api.getGstr2bInvoices(currentTaxpayer.gstin, period)
      ]);
      setOutwardInvoices(outward);
      setInwardInvoices(inward);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddInvoice = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newInv,
        supplierGstin: currentTaxpayer.gstin,
        supplierTradeName: currentTaxpayer.tradeName,
        returnPeriod: period,
        financialYear: fy,
        invoiceType: 'B2B',
        taxableValue: Number(newInv.taxableValue),
        ratePercent: Number(newInv.ratePercent)
      };
      await api.addGstr1Invoice(payload, currentTaxpayer.stateCode);
      setShowAddInvoice(false);
      setNewInv({
        invoiceNo: `INV-2026-${Math.floor(100 + Math.random() * 900)}`,
        invoiceDate: new Date().toISOString().split('T')[0],
        receiverGstin: '07ABCDE5678G1Z2',
        receiverTradeName: 'Bharat Retail',
        placeOfSupply: '07',
        taxableValue: 150000,
        ratePercent: 18,
        hsnCode: '8471',
        itemDescription: 'Hardware equipment'
      });
      loadInvoices();
    } catch (e) {
      alert('Error adding invoice: ' + e.message);
    }
  };

  const handleImsAction = async (invoiceId, status) => {
    try {
      await api.updateImsStatus(invoiceId, status);
      loadInvoices();
    } catch (e) {
      alert('Failed to update IMS status: ' + e.message);
    }
  };

  // Computations for GSTR-3B auto-population
  const totalOutwardLiab = outwardInvoices.reduce((acc, inv) => {
    acc.igst += (inv.igst || 0);
    acc.cgst += (inv.cgst || 0);
    acc.sgst += (inv.sgst || 0);
    acc.taxable += (inv.taxableValue || 0);
    return acc;
  }, { igst: 0, cgst: 0, sgst: 0, taxable: 0 });

  // Only ACCEPTED or PENDING invoices give ITC in GSTR-2B
  const eligibleItc = inwardInvoices
    .filter(inv => inv.imsStatus !== 'REJECTED')
    .reduce((acc, inv) => {
      acc.igst += (inv.igst || 0);
      acc.cgst += (inv.cgst || 0);
      acc.sgst += (inv.sgst || 0);
      return acc;
    }, { igst: 0, cgst: 0, sgst: 0 });

  const handleComputeOffset = async () => {
    setComputingOffset(true);
    setFilingError('');
    try {
      const res = await api.previewGstr3bOffset({
        gstin: currentTaxpayer.gstin,
        igstLiab: totalOutwardLiab.igst,
        cgstLiab: totalOutwardLiab.cgst,
        sgstLiab: totalOutwardLiab.sgst
      });
      setOffsetResult(res);
    } catch (e) {
      setFilingError('Error calculating offset: ' + e.message);
    } finally {
      setComputingOffset(false);
    }
  };

  const handleFileGstr3b = async () => {
    setFilingReturn(true);
    setFilingError('');
    try {
      const res = await api.fileGstr3b({
        gstin: currentTaxpayer.gstin,
        period: 'May 2026',
        fy: '2026-27',
        igstLiab: totalOutwardLiab.igst,
        cgstLiab: totalOutwardLiab.cgst,
        sgstLiab: totalOutwardLiab.sgst,
        verificationMode: 'EVC_OTP'
      });
      setFiledRecord(res);
      setOffsetResult(null);
    } catch (e) {
      setFilingError(e.message);
    } finally {
      setFilingReturn(false);
    }
  };

  if (!currentTaxpayer) {
    return <div className="container" style={{ padding: '40px 20px' }}>Please login or select a taxpayer persona first.</div>;
  }

  if (subTab === 'dashboard') {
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
        financialYear={fy}
        quarter={selectedQuarter}
        onBack={() => setSubTab('dashboard')}
        onNavigate={onNavigate}
        onDownloadOffline={() => setSubTab('gstr2a_download')}
      />
    );
  }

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

  if (subTab === 'filed') {
    return (
      <ViewFiledReturns 
        currentTaxpayer={currentTaxpayer} 
        onNavigate={onNavigate} 
        onBackToWorkspace={() => setSubTab('dashboard')} 
      />
    );
  }

  return (
    <div className="container" style={{ padding: '30px 20px', minHeight: '75vh' }}>
      
      {/* Return Workspace Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px', flexWrap: 'wrap', gap: '14px', borderBottom: '2px solid #E2E8F0', paddingBottom: '14px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: '#18436B', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={24} /> Returns Compliance Workspace
          </h2>
          <p style={{ color: '#64748B', fontSize: '0.88rem', margin: '3px 0 0 0' }}>
            {currentTaxpayer.tradeName} ({currentTaxpayer.gstin}) &bull; State: {currentTaxpayer.stateName}
          </p>
        </div>

        {/* Period Selector */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', display: 'block' }}>Financial Year</label>
            <select value={fy} onChange={(e) => setFy(e.target.value)} className="form-select" style={{ padding: '6px 10px', fontSize: '0.85rem' }}>
              <option value="2026-27">FY 2026-27</option>
              <option value="2025-26">FY 2025-26</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748B', display: 'block' }}>Return Period</label>
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="form-select" style={{ padding: '6px 10px', fontSize: '0.85rem' }}>
              <option value="052026">May 2026</option>
              <option value="042026">April 2026</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '2px solid #D6E4F0', marginBottom: '25px', overflowX: 'auto' }}>
        <button 
          onClick={() => setSubTab('dashboard')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: '#F1F5F9',
            color: '#1E3A8A',
            fontWeight: 700,
            fontSize: '0.88rem',
            borderRadius: '6px 6px 0 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          &laquo; File Returns
        </button>

        <button 
          onClick={() => setSubTab('gstr1')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: subTab === 'gstr1' ? '#18436B' : 'transparent',
            color: subTab === 'gstr1' ? '#FFF' : '#334155',
            fontWeight: 600,
            fontSize: '0.88rem',
            borderRadius: '6px 6px 0 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <FileText size={15} /> 1. GSTR-1 (Outward Supplies)
        </button>

        <button 
          onClick={() => setSubTab('ims')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: subTab === 'ims' ? '#7C3AED' : 'transparent',
            color: subTab === 'ims' ? '#FFF' : '#334155',
            fontWeight: 600,
            fontSize: '0.88rem',
            borderRadius: '6px 6px 0 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Clock size={15} /> 2. IMS (Invoice Management)
        </button>

        <button 
          onClick={() => setSubTab('gstr2b')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: subTab === 'gstr2b' ? '#2563EB' : 'transparent',
            color: subTab === 'gstr2b' ? '#FFF' : '#334155',
            fontWeight: 600,
            fontSize: '0.88rem',
            borderRadius: '6px 6px 0 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <CheckCircle2 size={15} /> 3. GSTR-2B (Auto-Drafted ITC)
        </button>

        <button 
          onClick={() => setSubTab('gstr3b')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: subTab === 'gstr3b' ? '#059669' : 'transparent',
            color: subTab === 'gstr3b' ? '#FFF' : '#334155',
            fontWeight: 600,
            fontSize: '0.88rem',
            borderRadius: '6px 6px 0 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            whiteSpace: 'nowrap'
          }}
        >
          <Calculator size={15} /> 4. GSTR-3B (Tax Payment & Offset)
        </button>

        <button 
          onClick={() => setSubTab('filed')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: subTab === 'filed' ? '#0891B2' : 'transparent',
            color: subTab === 'filed' ? '#FFF' : '#334155',
            fontWeight: 600,
            fontSize: '0.88rem',
            borderRadius: '6px 6px 0 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            whiteSpace: 'nowrap'
          }}
        >
          <Archive size={15} /> 5. View Filed Returns
        </button>

        <button 
          onClick={() => setSubTab('annual')}
          style={{
            padding: '10px 18px',
            border: 'none',
            background: subTab === 'annual' ? '#D97706' : 'transparent',
            color: subTab === 'annual' ? '#FFF' : '#334155',
            fontWeight: 600,
            fontSize: '0.88rem',
            borderRadius: '6px 6px 0 0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            whiteSpace: 'nowrap'
          }}
        >
          <Calendar size={15} /> 6. Annual Return (GSTR-9)
        </button>
      </div>

      {/* SUB-TAB 1: GSTR-1 */}
      {subTab === 'gstr1' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: '#18436B', margin: 0 }}>GSTR-1: Outward Supplies of Goods / Services</h3>
              <p style={{ fontSize: '0.82rem', color: '#64748B', margin: '2px 0 0 0' }}>Table 4A, 4B, 6B - B2B Invoices uploaded for May 2026</p>
            </div>
            <button onClick={() => setShowAddInvoice(true)} className="btn btn-primary btn-sm">
              <Plus size={15} /> Add B2B Invoice
            </button>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '20px' }}>
            <div className="table-responsive">
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Invoice No</th>
                    <th>Invoice Date</th>
                    <th>Receiver GSTIN & Trade Name</th>
                    <th>Place of Supply</th>
                    <th>Taxable Value</th>
                    <th>Rate</th>
                    <th>IGST</th>
                    <th>CGST</th>
                    <th>SGST</th>
                    <th>Total Value</th>
                    <th>IMS Status</th>
                  </tr>
                </thead>
                <tbody>
                  {outwardInvoices.length > 0 ? (
                    outwardInvoices.map((inv) => (
                      <tr key={inv.id || inv.invoiceNo}>
                        <td><strong>{inv.invoiceNo}</strong></td>
                        <td>{inv.invoiceDate}</td>
                        <td>
                          <div><strong>{inv.receiverTradeName}</strong></div>
                          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{inv.receiverGstin}</div>
                        </td>
                        <td>State {inv.placeOfSupply}</td>
                        <td>₹{(inv.taxableValue || 0).toLocaleString('en-IN')}</td>
                        <td>{inv.ratePercent}%</td>
                        <td style={{ color: (inv.igst > 0 ? '#18436B' : '#94A3B8') }}>₹{(inv.igst || 0).toLocaleString('en-IN')}</td>
                        <td style={{ color: (inv.cgst > 0 ? '#18436B' : '#94A3B8') }}>₹{(inv.cgst || 0).toLocaleString('en-IN')}</td>
                        <td style={{ color: (inv.sgst > 0 ? '#18436B' : '#94A3B8') }}>₹{(inv.sgst || 0).toLocaleString('en-IN')}</td>
                        <td><strong>₹{(inv.totalInvoiceValue || 0).toLocaleString('en-IN')}</strong></td>
                        <td>
                          <span className={`badge ${
                            inv.imsStatus === 'ACCEPTED' ? 'badge-success' :
                            inv.imsStatus === 'REJECTED' ? 'badge-danger' : 'badge-warning'
                          }`}>
                            {inv.imsStatus || 'PENDING'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="11" style={{ textAlign: 'center', padding: '30px', color: '#64748B' }}>
                        No outward invoices uploaded for this period yet. Click "Add B2B Invoice" above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* GSTR-1 Summary Tile */}
          <div className="card" style={{ background: '#F8FAFD', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: '#64748B' }}>TOTAL OUTWARD TAXABLE SUPPLIES:</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#18436B' }}>
                ₹{totalOutwardLiab.taxable.toLocaleString('en-IN')}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '20px', fontSize: '0.88rem' }}>
              <div>Total IGST: <strong>₹{totalOutwardLiab.igst.toLocaleString('en-IN')}</strong></div>
              <div>Total CGST: <strong>₹{totalOutwardLiab.cgst.toLocaleString('en-IN')}</strong></div>
              <div>Total SGST: <strong>₹{totalOutwardLiab.sgst.toLocaleString('en-IN')}</strong></div>
            </div>
            <button onClick={() => setSubTab('ims')} className="btn btn-outline btn-sm">
              Next: Review IMS <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: IMS (Invoice Management System) */}
      {subTab === 'ims' && (
        imsViewMode === 'dashboard' ? (
          <ImsDashboard 
            currentTaxpayer={currentTaxpayer} 
            onNavigate={onNavigate} 
            onOpenInwardOnline={() => setImsViewMode('table')} 
          />
        ) : (
          <div>
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="badge badge-warning" style={{ marginBottom: '6px' }}>LATEST STATUTORY FEATURE</span>
                <h3 style={{ fontSize: '1.2rem', color: '#18436B', margin: 0 }}>Invoice Management System (IMS) - Inward Supplies (Online)</h3>
                <p style={{ fontSize: '0.84rem', color: '#64748B', margin: '3px 0 0 0' }}>
                  Review supplier-uploaded invoices before they flow into your GSTR-2B. Accepted invoices directly feed your Eligible Input Tax Credit.
                </p>
              </div>
              <button 
                onClick={() => setImsViewMode('dashboard')}
                className="btn btn-outline btn-sm"
                style={{ fontWeight: 600 }}
              >
                ← Back to IMS Dashboard
              </button>
            </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '20px' }}>
            <div className="table-responsive">
              <table className="gov-table">
                <thead>
                  <tr>
                    <th>Invoice No</th>
                    <th>Date</th>
                    <th>Supplier GSTIN & Name</th>
                    <th>Description</th>
                    <th>Taxable Value</th>
                    <th>IGST</th>
                    <th>CGST</th>
                    <th>SGST</th>
                    <th>Current IMS Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inwardInvoices.length > 0 ? (
                    inwardInvoices.map((inv) => (
                      <tr key={inv.id || inv.invoiceNo}>
                        <td><strong>{inv.invoiceNo}</strong></td>
                        <td>{inv.invoiceDate}</td>
                        <td>
                          <div><strong>{inv.supplierTradeName}</strong></div>
                          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{inv.supplierGstin}</div>
                        </td>
                        <td>{inv.itemDescription || 'Inward Goods/Services'}</td>
                        <td>₹{(inv.taxableValue || 0).toLocaleString('en-IN')}</td>
                        <td>₹{(inv.igst || 0).toLocaleString('en-IN')}</td>
                        <td>₹{(inv.cgst || 0).toLocaleString('en-IN')}</td>
                        <td>₹{(inv.sgst || 0).toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`badge ${
                            inv.imsStatus === 'ACCEPTED' ? 'badge-success' :
                            inv.imsStatus === 'REJECTED' ? 'badge-danger' : 'badge-warning'
                          }`}>
                            {inv.imsStatus || 'PENDING'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button 
                              onClick={() => handleImsAction(inv.id, 'ACCEPTED')} 
                              className="btn btn-sm"
                              style={{ background: '#059669', color: '#FFF', padding: '3px 8px', fontSize: '0.72rem' }}
                              title="Accept Invoice for ITC"
                            >
                              Accept
                            </button>
                            <button 
                              onClick={() => handleImsAction(inv.id, 'REJECTED')} 
                              className="btn btn-sm"
                              style={{ background: '#DC2626', color: '#FFF', padding: '3px 8px', fontSize: '0.72rem' }}
                              title="Reject Invoice"
                            >
                              Reject
                            </button>
                            <button 
                              onClick={() => handleImsAction(inv.id, 'PENDING')} 
                              className="btn btn-outline btn-sm"
                              style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                              title="Keep Pending for next month"
                            >
                              Pending
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" style={{ textAlign: 'center', padding: '30px', color: '#64748B' }}>
                        No inward invoices pending in IMS for period May 2026.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <button onClick={() => setSubTab('gstr2b')} className="btn btn-primary btn-sm">
              View Generated GSTR-2B Statement <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )
    )}

      {/* SUB-TAB 3: GSTR-2B */}
      {subTab === 'gstr2b' && (
        <div>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#18436B', margin: 0 }}>GSTR-2B: Auto-Drafted Input Tax Credit Statement</h3>
            <p style={{ fontSize: '0.84rem', color: '#64748B', margin: '3px 0 0 0' }}>
              Static monthly statement generated on 14th of the subsequent month based on suppliers' filed GSTR-1 and your IMS actions.
            </p>
          </div>

          {/* ITC Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '22px' }}>
            <div className="card" style={{ borderLeft: '4px solid #059669', padding: '16px' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>PART A: ELIGIBLE ITC (AVAILABLE)</div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#059669', margin: '4px 0' }}>
                ₹{(eligibleItc.igst + eligibleItc.cgst + eligibleItc.sgst).toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                IGST: ₹{eligibleItc.igst.toLocaleString('en-IN')} &bull; CGST: ₹{eligibleItc.cgst.toLocaleString('en-IN')} &bull; SGST: ₹{eligibleItc.sgst.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="card" style={{ borderLeft: '4px solid #DC2626', padding: '16px' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>PART B: INELIGIBLE ITC (REJECTED/BLOCKED)</div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#DC2626', margin: '4px 0' }}>
                ₹0
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                Ineligible under Section 17(5) or rejected via IMS
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <button onClick={() => setSubTab('gstr3b')} className="btn btn-success btn-sm">
              Proceed to GSTR-3B Tax Offset & Filing <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: GSTR-3B (Offset & Payment) */}
      {subTab === 'gstr3b' && (
        <div>
          <div style={{ marginBottom: '18px' }}>
            <h3 style={{ fontSize: '1.25rem', color: '#18436B', margin: 0 }}>Form GSTR-3B: Monthly Summary Return & Tax Payment</h3>
            <p style={{ fontSize: '0.84rem', color: '#64748B', margin: '3px 0 0 0' }}>
              Tax liabilities are auto-computed from GSTR-1, and ITC is populated from GSTR-2B.
            </p>
          </div>

          {/* Filing Success Box if just filed */}
          {filedRecord && (
            <div className="card" style={{ background: '#ECFDF5', border: '1px solid #6EE7B7', padding: '24px', marginBottom: '25px', textAlign: 'center' }}>
              <CheckCircle2 size={42} color="#059669" style={{ margin: '0 auto 10px auto' }} />
              <h3 style={{ color: '#065F46', margin: 0, fontSize: '1.4rem' }}>Form GSTR-3B Successfully Filed!</h3>
              <p style={{ color: '#047857', fontSize: '0.95rem', margin: '6px 0 16px 0' }}>
                Your return for <strong>{filedRecord.returnPeriod}</strong> has been officially received and acknowledged.
              </p>
              
              <div style={{ background: '#FFFFFF', display: 'inline-block', padding: '12px 24px', borderRadius: '8px', border: '1px solid #A7F3D0', textAlign: 'left', fontSize: '0.88rem' }}>
                <div><strong>Application Reference Number (ARN):</strong> <span style={{ color: '#18436B', fontFamily: 'monospace', fontWeight: 800, fontSize: '1rem' }}>{filedRecord.arn}</span></div>
                <div><strong>Filing Timestamp:</strong> {new Date(filedRecord.filedDate).toLocaleString('en-IN')}</div>
                <div><strong>Verification Mode:</strong> Electronic Verification Code (EVC OTP)</div>
                <div><strong>Tax Paid via Cash:</strong> ₹{(filedRecord.taxPaidCash || 0).toLocaleString('en-IN')}</div>
                <div><strong>Tax Paid via ITC:</strong> ₹{(filedRecord.taxPaidItc || 0).toLocaleString('en-IN')}</div>
              </div>

              <div style={{ marginTop: '18px' }}>
                <button onClick={() => window.print()} className="btn btn-primary btn-sm">
                  <Download size={14} /> Download Filing Acknowledgment Receipt
                </button>
              </div>
            </div>
          )}

          {/* Section 3.1 & Section 4 Comparison Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '22px' }}>
            
            {/* Outward Liabilities */}
            <div className="card" style={{ padding: '18px' }}>
              <h4 style={{ fontSize: '0.96rem', color: '#18436B', marginBottom: '12px', borderBottom: '1px solid #E2E8F0', paddingBottom: '6px' }}>
                3.1 Tax on Outward Supplies (from GSTR-1)
              </h4>
              <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>IGST Liability:</span>
                  <strong style={{ color: '#18436B' }}>₹{totalOutwardLiab.igst.toLocaleString('en-IN')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>CGST Liability:</span>
                  <strong style={{ color: '#18436B' }}>₹{totalOutwardLiab.cgst.toLocaleString('en-IN')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>SGST Liability:</span>
                  <strong style={{ color: '#18436B' }}>₹{totalOutwardLiab.sgst.toLocaleString('en-IN')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '8px', fontWeight: 700 }}>
                  <span>Total Tax Due:</span>
                  <strong style={{ color: '#DC2626', fontSize: '1rem' }}>
                    ₹{(totalOutwardLiab.igst + totalOutwardLiab.cgst + totalOutwardLiab.sgst).toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>

            {/* Input Tax Credit (ITC) Available */}
            <div className="card" style={{ padding: '18px' }}>
              <h4 style={{ fontSize: '0.96rem', color: '#18436B', marginBottom: '12px', borderBottom: '1px solid #E2E8F0', paddingBottom: '6px' }}>
                4. Eligible Input Tax Credit (ITC)
              </h4>
              <div style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Available IGST Credit:</span>
                  <strong style={{ color: '#059669' }}>₹{(eligibleItc.igst || 0).toLocaleString('en-IN')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Available CGST Credit:</span>
                  <strong style={{ color: '#059669' }}>₹{(eligibleItc.cgst || 0).toLocaleString('en-IN')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Available SGST Credit:</span>
                  <strong style={{ color: '#059669' }}>₹{(eligibleItc.sgst || 0).toLocaleString('en-IN')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '8px', fontWeight: 700 }}>
                  <span>Total Available ITC:</span>
                  <strong style={{ color: '#059669', fontSize: '1rem' }}>
                    ₹{(eligibleItc.igst + eligibleItc.cgst + eligibleItc.sgst).toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>

          </div>

          {/* Section 6.1: Offset Button & Offset Engine Matrix */}
          <div className="card" style={{ padding: '22px', border: '1px solid #BFDBFE' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h4 style={{ fontSize: '1.05rem', color: '#18436B', margin: 0 }}>
                  6.1 Payment of Tax (Statutory Set-off Engine)
                </h4>
                <p style={{ fontSize: '0.8rem', color: '#64748B', margin: '2px 0 0 0' }}>
                  Discharges liability strictly following Section 49 / 49A / 49B rules.
                </p>
              </div>
              <button 
                onClick={handleComputeOffset} 
                className="btn btn-primary"
                disabled={computingOffset}
                style={{ fontWeight: 700 }}
              >
                <Calculator size={16} /> {computingOffset ? 'Calculating Offset...' : 'Compute Statutory Set-off'}
              </button>
            </div>

            {filingError && (
              <div style={{ padding: '12px', background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: '6px', color: '#DC2626', marginBottom: '16px', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} /> {filingError}
              </div>
            )}

            {offsetResult && (
              <div style={{ marginTop: '16px' }}>
                <div className="table-responsive">
                  <table className="gov-table" style={{ fontSize: '0.84rem' }}>
                    <thead>
                      <tr>
                        <th>Tax Head</th>
                        <th>Original Liability</th>
                        <th>Paid by IGST Credit</th>
                        <th>Paid by CGST Credit</th>
                        <th>Paid by SGST Credit</th>
                        <th>Remaining Cash Required</th>
                        <th>Cash Shortfall</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Integrated Tax (IGST)</strong></td>
                        <td>₹{offsetResult.originalIgstLiab.toLocaleString('en-IN')}</td>
                        <td style={{ color: '#059669' }}>₹{offsetResult.igstPaidByIgstItc.toLocaleString('en-IN')}</td>
                        <td style={{ color: '#059669' }}>₹{offsetResult.igstPaidByCgstItc.toLocaleString('en-IN')}</td>
                        <td style={{ color: '#059669' }}>₹{offsetResult.igstPaidBySgstItc.toLocaleString('en-IN')}</td>
                        <td><strong>₹{offsetResult.igstCashRequired.toLocaleString('en-IN')}</strong></td>
                        <td style={{ color: offsetResult.igstCashShortfall > 0 ? '#DC2626' : '#059669', fontWeight: 700 }}>
                          ₹{offsetResult.igstCashShortfall.toLocaleString('en-IN')}
                        </td>
                      </tr>
                      <tr>
                        <td><strong>Central Tax (CGST)</strong></td>
                        <td>₹{offsetResult.originalCgstLiab.toLocaleString('en-IN')}</td>
                        <td style={{ color: '#059669' }}>₹{offsetResult.cgstPaidByIgstItc.toLocaleString('en-IN')}</td>
                        <td style={{ color: '#059669' }}>₹{offsetResult.cgstPaidByCgstItc.toLocaleString('en-IN')}</td>
                        <td style={{ color: '#94A3B8' }}>Not Allowed</td>
                        <td><strong>₹{offsetResult.cgstCashRequired.toLocaleString('en-IN')}</strong></td>
                        <td style={{ color: offsetResult.cgstCashShortfall > 0 ? '#DC2626' : '#059669', fontWeight: 700 }}>
                          ₹{offsetResult.cgstCashShortfall.toLocaleString('en-IN')}
                        </td>
                      </tr>
                      <tr>
                        <td><strong>State Tax (SGST)</strong></td>
                        <td>₹{offsetResult.originalSgstLiab.toLocaleString('en-IN')}</td>
                        <td style={{ color: '#059669' }}>₹{offsetResult.sgstPaidByIgstItc.toLocaleString('en-IN')}</td>
                        <td style={{ color: '#94A3B8' }}>Not Allowed</td>
                        <td style={{ color: '#059669' }}>₹{offsetResult.sgstPaidBySgstItc.toLocaleString('en-IN')}</td>
                        <td><strong>₹{offsetResult.sgstCashRequired.toLocaleString('en-IN')}</strong></td>
                        <td style={{ color: offsetResult.sgstCashShortfall > 0 ? '#DC2626' : '#059669', fontWeight: 700 }}>
                          ₹{offsetResult.sgstCashShortfall.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Final Action Bar */}
                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFD', padding: '16px', borderRadius: '8px', border: '1px solid #D6E4F0' }}>
                  <div>
                    {offsetResult.canFileWithoutChallan ? (
                      <div style={{ color: '#059669', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle2 size={18} /> Electronic Cash Ledger balance is sufficient! Ready to file.
                      </div>
                    ) : (
                      <div style={{ color: '#DC2626', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <AlertTriangle size={18} /> Insufficient Cash Ledger Balance: Shortfall of ₹{offsetResult.totalShortfall.toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>

                  <div>
                    {offsetResult.canFileWithoutChallan ? (
                      <button 
                        onClick={handleFileGstr3b}
                        disabled={filingReturn}
                        className="btn btn-success"
                        style={{ padding: '10px 24px', fontWeight: 700 }}
                      >
                        {filingReturn ? 'Signing & Filing...' : 'Proceed to File with EVC OTP'}
                      </button>
                    ) : (
                      <button 
                        onClick={() => onNavigate('payments', {
                          autoFill: {
                            igst: offsetResult.igstCashShortfall,
                            cgst: offsetResult.cgstCashShortfall,
                            sgst: offsetResult.sgstCashShortfall
                          }
                        })}
                        className="btn btn-primary"
                        style={{ padding: '10px 22px', background: '#D97706', borderColor: '#B45309' }}
                      >
                        Create Top-Up Challan (PMT-06)
                      </button>
                    )}
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: VIEW FILED RETURNS */}
      {subTab === 'filed' && (
        <ViewFiledReturns 
          currentTaxpayer={currentTaxpayer} 
          onNavigate={onNavigate} 
          onBackToWorkspace={() => setSubTab('gstr1')} 
        />
      )}

      {/* SUB-TAB 6: ANNUAL RETURN (GSTR-9) */}
      {subTab === 'annual' && (
        <AnnualReturnModule 
          currentTaxpayer={currentTaxpayer} 
          onNavigate={onNavigate} 
        />
      )}

      {/* Modal: Add B2B Invoice */}
      {showAddInvoice && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add B2B Invoice (GSTR-1)</h3>
              <button onClick={() => setShowAddInvoice(false)} style={{ background: 'none', border: 'none', color: '#FFF', fontSize: '1.2rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <form onSubmit={handleAddInvoice}>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group">
                    <label className="form-label">Invoice Number</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      value={newInv.invoiceNo} 
                      onChange={(e) => setNewInv({ ...newInv, invoiceNo: e.target.value })} 
                      placeholder="e.g. INV-2026-003"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Invoice Date</label>
                    <input 
                      type="date" 
                      required 
                      className="form-input" 
                      value={newInv.invoiceDate} 
                      onChange={(e) => setNewInv({ ...newInv, invoiceDate: e.target.value })} 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Receiver GSTIN</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      value={newInv.receiverGstin} 
                      onChange={(e) => setNewInv({ ...newInv, receiverGstin: e.target.value.toUpperCase() })} 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Receiver Trade Name</label>
                    <input 
                      type="text" 
                      required 
                      className="form-input" 
                      value={newInv.receiverTradeName} 
                      onChange={(e) => setNewInv({ ...newInv, receiverTradeName: e.target.value })} 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Place of Supply (POS State)</label>
                    <select 
                      className="form-select" 
                      value={newInv.placeOfSupply} 
                      onChange={(e) => setNewInv({ ...newInv, placeOfSupply: e.target.value })}
                    >
                      <option value="27">27 - Maharashtra (Intrastate)</option>
                      <option value="07">07 - Delhi (Interstate)</option>
                      <option value="29">29 - Karnataka (Interstate)</option>
                      <option value="33">33 - Tamil Nadu (Interstate)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Taxable Value (₹)</label>
                    <input 
                      type="number" 
                      required 
                      className="form-input" 
                      value={newInv.taxableValue} 
                      onChange={(e) => setNewInv({ ...newInv, taxableValue: e.target.value })} 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">GST Rate Slab</label>
                    <select 
                      className="form-select" 
                      value={newInv.ratePercent} 
                      onChange={(e) => setNewInv({ ...newInv, ratePercent: e.target.value })}
                    >
                      <option value="5">5% Concessional</option>
                      <option value="12">12% Standard</option>
                      <option value="18">18% Standard (Services/Tech)</option>
                      <option value="28">28% High Rate</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">HSN / SAC Code</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newInv.hsnCode} 
                      onChange={(e) => setNewInv({ ...newInv, hsnCode: e.target.value })} 
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowAddInvoice(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" className="btn btn-primary">Save Invoice to GSTR-1</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
