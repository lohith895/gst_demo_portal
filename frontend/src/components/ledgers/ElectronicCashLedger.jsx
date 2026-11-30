import React, { useState } from 'react';
import { Globe, Calendar, CheckCircle2, HelpCircle, FileText, Download, ChevronDown, ChevronUp, Search, Eye } from 'lucide-react';
import GstDatePicker from '../common/GstDatePicker';

export default function ElectronicCashLedger({ currentTaxpayer, onNavigate, onBack }) {
  // viewStep:
  // - 'overview' (Image 1 / Image 2 from prev turn)
  // - 'period_select' (Image 3 from prev turn)
  // - 'statement' (Image 4 from prev turn)
  // - 'pmt09_same' (Image 2 of this request - PMT-09 within same GSTIN)
  // - 'pmt09_diff' (Image 3 of this request - PMT-09 to different GSTIN on same PAN)
  // - 'view_pmt09' (Image 4 & 5 of this request - View Filed GST PMT-09)
  const [viewStep, setViewStep] = useState('overview');
  
  // Date range states for Statement (DD/MM/YYYY)
  const [fromDate, setFromDate] = useState('01/10/2026');
  const [toDate, setToDate] = useState('09/10/2026');
  const [toastMessage, setToastMessage] = useState('');

  // PMT-09 State
  const [cashLedgerBalanceCollapsed, setCashLedgerBalanceCollapsed] = useState(false);
  const [transfereeGstin, setTransfereeGstin] = useState('');
  const [pmt09Status, setPmt09Status] = useState('Not Filed');

  // Add Record Form State
  const [fromMajor, setFromMajor] = useState('');
  const [fromMinor, setFromMinor] = useState('');
  const [toMajor, setToMajor] = useState('');
  const [transferAmounts, setTransferAmounts] = useState({
    tax: 0,
    interest: 0,
    penalty: 0,
    fee: 0,
    others: 0
  });

  // View Filed PMT-09 State
  const [pmt09SearchType, setPmt09SearchType] = useState('arn'); // 'arn' | 'date'
  const [searchArnQuery, setSearchArnQuery] = useState('');
  const [searchFromDate, setSearchFromDate] = useState('01/10/2026');
  const [searchToDate, setSearchToDate] = useState('09/10/2026');
  const [pmt09HasSearched, setPmt09HasSearched] = useState(false);

  const displayName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const displayGstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const tradeName = currentTaxpayer?.tradeName || currentTaxpayer?.legalName || 'GNCS PRIVATE LIMITED';

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Sample transactions between Opening and Closing balance matching Image 1 & 2
  const statementRows = [
    {
      srNo: 1,
      date: '-',
      time: '-',
      bankDate: '-',
      refNo: '-',
      period: '-',
      desc: 'Opening Balance',
      type: '-',
      igst: '-',
      cgst: '-',
      sgst: '-',
      cess: '-',
      total: '-',
      balIgst: '0.00',
      balCgst: '0.00',
      balSgst: '0.00',
      balCess: '0.00',
      balTotal: '0.00'
    },
    {
      srNo: 2,
      date: '05/10/2026',
      time: '11:42:15',
      bankDate: '05/10/2026',
      refNo: 'AA3610260012051',
      period: 'Sep 2026',
      desc: 'Tax deposited through Challan',
      type: 'Credit',
      igst: '0.00',
      cgst: '24,658.00',
      sgst: '33,153.00',
      cess: '0.00',
      total: '57,811.00',
      balIgst: '0.00',
      balCgst: '24,658.00',
      balSgst: '33,153.00',
      balCess: '0.00',
      balTotal: '57,811.00',
      isBlueBalance: true
    },
    {
      srNo: 3,
      date: '08/10/2026',
      time: '16:20:04',
      bankDate: '08/10/2026',
      refNo: 'RET3610260084912',
      period: 'Sep 2026',
      desc: 'Debit towards GSTR-3B tax liability',
      type: 'Debit',
      igst: '0.00',
      cgst: '24,658.00',
      sgst: '33,153.00',
      cess: '0.00',
      total: '57,811.00',
      balIgst: '0.00',
      balCgst: '0.00',
      balSgst: '0.00',
      balCess: '0.00',
      balTotal: '0.00'
    },
    {
      srNo: 4,
      date: '-',
      time: '-',
      bankDate: '-',
      refNo: '-',
      period: '-',
      desc: 'Closing Balance',
      type: '-',
      igst: '-',
      cgst: '-',
      sgst: '-',
      cess: '-',
      total: '-',
      balIgst: '0.00',
      balCgst: '0.00',
      balSgst: '0.00',
      balCess: '0.00',
      balTotal: '0.00'
    }
  ];

  // Seeded Filed PMT-09 Applications
  const defaultFiledPmt09 = [
    {
      arn: 'AA3610260018420',
      form: 'GST PMT-09',
      filingDate: '08/10/2026 14:35',
      transferType: 'Within Same GSTIN',
      amount: 15000,
      status: 'FILED',
      verificationMode: 'DSC'
    },
    {
      arn: 'AA3609260009121',
      form: 'GST PMT-09',
      filingDate: '15/09/2026 11:20',
      transferType: 'To Different GSTIN on same PAN',
      amount: 8500,
      status: 'FILED',
      verificationMode: 'EVC_OTP'
    }
  ];

  // Export to Excel / CSV
  const handleSaveAsExcel = () => {
    const headers = [
      'Sr.No',
      'Date of deposit/Debit',
      'Time of deposit',
      'Reporting date (by bank)',
      'Reference No.',
      'Tax Period, if applicable',
      'Description',
      'Transaction Type (Debit/Credit)',
      'Amount Debited/Credited - Integrated Tax (₹)',
      'Amount Debited/Credited - Central Tax (₹)',
      'Amount Debited/Credited - State Tax (₹)',
      'Amount Debited/Credited - Cess (₹)',
      'Amount Debited/Credited - Total (₹)',
      'Balance - Integrated Tax (₹)',
      'Balance - Central Tax (₹)',
      'Balance - State Tax (₹)',
      'Balance - Cess (₹)',
      'Balance - Total (₹)'
    ];

    const rows = statementRows.map(r => [
      r.srNo,
      `"${r.date}"`,
      `"${r.time}"`,
      `"${r.bankDate}"`,
      `"${r.refNo}"`,
      `"${r.period}"`,
      `"${r.desc}"`,
      `"${r.type}"`,
      `"${r.igst}"`,
      `"${r.cgst}"`,
      `"${r.sgst}"`,
      `"${r.cess}"`,
      `"${r.total}"`,
      `"${r.balIgst}"`,
      `"${r.balCgst}"`,
      `"${r.balSgst}"`,
      `"${r.balCess}"`,
      `"${r.balTotal}"`
    ]);

    const csvContent = [
      `GST Common Portal - Electronic Cash Ledger Statement`,
      `Taxpayer: ${displayName} (${displayGstin})`,
      `Period: ${fromDate} to ${toDate}`,
      ``,
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Electronic_Cash_Ledger_${displayGstin}_${fromDate.replace(/\//g, '')}_${toDate.replace(/\//g, '')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('Electronic Cash Ledger statement exported as Excel/CSV successfully!');
  };

  // Export to PDF
  const handleSaveAsPdf = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Popup blocker prevented PDF generation. Please allow popups.');
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Electronic Cash Ledger - ${displayGstin}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1E293B; }
            h2 { color: #00A99D; margin-bottom: 4px; }
            .header-info { margin-bottom: 20px; font-size: 13px; color: #334155; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 15px; }
            th, td { border: 1px solid #CBD5E1; padding: 6px 5px; text-align: center; }
            th { background-color: #F8FAFC; color: #0F172A; font-weight: bold; }
            .footer { margin-top: 25px; font-size: 11px; color: #64748B; text-align: center; }
          </style>
        </head>
        <body>
          <h2>Goods and Services Tax - Electronic Cash Ledger</h2>
          <div class="header-info">
            <div><strong>Taxpayer:</strong> ${displayName}</div>
            <div><strong>GSTIN:</strong> ${displayGstin}</div>
            <div><strong>Statement Period:</strong> ${fromDate} to ${toDate}</div>
            <div><strong>Generated On:</strong> ${new Date().toLocaleString('en-IN')}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th rowspan="2">Sr.No</th>
                <th rowspan="2">Date of deposit/Debit</th>
                <th rowspan="2">Time of deposit</th>
                <th rowspan="2">Reporting date (by bank)</th>
                <th rowspan="2">Reference No.</th>
                <th rowspan="2">Tax Period</th>
                <th rowspan="2">Description</th>
                <th rowspan="2">Transaction Type</th>
                <th colspan="5">Amount debited / credited (₹)</th>
                <th colspan="5">Balance (₹)</th>
              </tr>
              <tr>
                <th>Integrated Tax</th>
                <th>Central Tax</th>
                <th>State Tax</th>
                <th>Cess</th>
                <th>Total</th>
                <th>Integrated Tax</th>
                <th>Central Tax</th>
                <th>State Tax</th>
                <th>Cess</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${statementRows.map(r => `
                <tr>
                  <td>${r.srNo}</td>
                  <td>${r.date}</td>
                  <td>${r.time}</td>
                  <td>${r.bankDate}</td>
                  <td>${r.refNo}</td>
                  <td>${r.period}</td>
                  <td style="text-align: left; font-weight: 600;">${r.desc}</td>
                  <td>${r.type}</td>
                  <td>${r.igst}</td>
                  <td>${r.cgst}</td>
                  <td>${r.sgst}</td>
                  <td>${r.cess}</td>
                  <td>${r.total}</td>
                  <td>${r.balIgst}</td>
                  <td style="${r.isBlueBalance ? 'color: #2563EB; font-weight: 600;' : ''}">${r.balCgst}</td>
                  <td style="${r.isBlueBalance ? 'color: #2563EB; font-weight: 600;' : ''}">${r.balSgst}</td>
                  <td>${r.balCess}</td>
                  <td>${r.balTotal}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer">
            This is an official system generated statement from GST Common Portal. No physical signature required.
          </div>
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    showToast('Print dialog opened. Select "Save as PDF" to save statement!');
  };

  // Save handler for PMT-09
  const handleSavePmt09 = (e) => {
    if (e) e.preventDefault();
    const totalTransfer = Number(transferAmounts.tax) + Number(transferAmounts.interest) + Number(transferAmounts.penalty) + Number(transferAmounts.fee) + Number(transferAmounts.others);
    
    setPmt09Status('Draft Saved');
    showToast(`Details saved successfully in Form GST PMT-09! (Total amount: ₹${totalTransfer.toLocaleString('en-IN')})`);
  };

  return (
    <div style={{ backgroundColor: '#F1F5F9', minHeight: 'calc(100vh - 120px)', padding: '16px 24px 50px 24px', fontFamily: 'Arial, Roboto, sans-serif' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '10px 18px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          zIndex: 999999,
          fontSize: '13px',
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px',
        fontSize: '13px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span 
            onClick={() => onNavigate && onNavigate('dashboard')}
            style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
          >
            Dashboard
          </span>
          <span style={{ color: '#64748B' }}>&gt;</span>
          {(viewStep === 'pmt09_same' || viewStep === 'pmt09_diff') ? (
            <span style={{ color: '#334155', fontWeight: 500 }}>
              Cash Ledger Balance
            </span>
          ) : viewStep === 'overview' ? (
            <>
              <span 
                onClick={() => onNavigate && onNavigate('services')}
                style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                Services
              </span>
              <span style={{ color: '#64748B' }}>&gt;</span>
              <span 
                onClick={() => setViewStep('overview')}
                style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                Ledgers
              </span>
              <span style={{ color: '#64748B' }}>&gt;</span>
              <span style={{ color: '#334155' }}>Electronic Cash Ledger</span>
            </>
          ) : (
            <span 
              onClick={() => setViewStep('overview')}
              style={{ color: '#0B5CAB', cursor: 'pointer', textDecoration: 'none' }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Electronic Cash Ledger
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', fontSize: '13px' }}>
          <Globe size={15} color="#475569" />
          <span>English</span>
        </div>
      </div>

      {/* Main Container Card */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '3px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        border: '1px solid #E2E8F0',
        minHeight: '460px'
      }}>

        {/* Teal Header Banner matching Image 2 */}
        <div style={{
          backgroundColor: '#00A99D',
          color: '#FFFFFF',
          padding: '10px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ fontSize: '17px', fontWeight: 700 }}>
            Electronic Cash Ledger
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.2px' }}>
              {displayName} {displayGstin}
            </span>

            <span 
              onClick={() => showToast('Electronic Cash Ledger reflects deposits made via challans and utilized for discharge of liabilities.')}
              style={{ 
                color: '#0284C7', 
                cursor: 'pointer', 
                textDecoration: 'none', 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '4px',
                fontSize: '13px',
                fontWeight: 500
              }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              <span>Help</span>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                backgroundColor: '#0284C7',
                color: '#FFFFFF',
                fontSize: '10px',
                fontWeight: 'bold',
                lineHeight: 1
              }}>?</span>
            </span>
          </div>
        </div>

        {/* ======================================================== */}
        {/* VIEW STEP 1: OVERVIEW                                    */}
        {/* ======================================================== */}
        {viewStep === 'overview' && (
          <div style={{ padding: '24px 30px 40px 30px' }}>
            
            {/* Top Summary Metadata Section matching Screenshot */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(180px, 1.2fr) minmax(180px, 1.2fr) minmax(280px, 2fr)',
              gap: '20px',
              paddingBottom: '20px',
              borderBottom: '1px solid #E2E8F0',
              marginBottom: '24px'
            }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>
                  Financial Year
                </div>
                <div style={{ fontSize: '14px', color: '#1E293B' }}>
                  2026-2027
                </div>
              </div>

              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>
                  Month
                </div>
                <div style={{ fontSize: '14px', color: '#1E293B' }}>
                  October
                </div>
              </div>

              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>
                  Cash balance as on date :- 12-10-2026
                </div>
                <div style={{ fontSize: '14px', color: '#1E293B' }}>
                  0.00
                </div>
              </div>
            </div>

            {/* Blue Bullet Navigation Links */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              
              {/* Link 1: Electronic Cash Ledger (Opens Period Select -> Statement) */}
              <div 
                onClick={() => setViewStep('period_select')}
                style={{
                  color: '#0284C7',
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                <span style={{ fontSize: '16px', lineHeight: 1 }}>•</span>
                <span>Electronic Cash Ledger</span>
              </div>

              {/* Link 2: File GST PMT-09 (within same GSTIN) -> Opens Image 2 */}
              <div 
                onClick={() => setViewStep('pmt09_same')}
                style={{
                  color: '#0284C7',
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                <span style={{ fontSize: '16px', lineHeight: 1 }}>•</span>
                <span>File GST PMT-09 for transfer of amount(within same GSTIN).</span>
              </div>

              {/* Link 3: File GST PMT-09 (to different GSTIN on same PAN) -> Opens Image 3 */}
              <div 
                onClick={() => setViewStep('pmt09_diff')}
                style={{
                  color: '#0284C7',
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                <span style={{ fontSize: '16px', lineHeight: 1 }}>•</span>
                <span>File GST PMT-09 for transfer of amount(to different GSTIN on same PAN).</span>
              </div>

              {/* Link 4: View Filed GST PMT-09 -> Opens Image 4 & 5 */}
              <div 
                onClick={() => setViewStep('view_pmt09')}
                style={{
                  color: '#0284C7',
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
              >
                <span style={{ fontSize: '16px', lineHeight: 1 }}>•</span>
                <span>View Filed GST PMT-09</span>
              </div>

            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW STEP 2: PERIOD SELECT & STATEMENT                   */}
        {/* ======================================================== */}
        {(viewStep === 'period_select' || viewStep === 'statement') && (
          <div style={{ padding: '24px 30px 50px 30px', minHeight: '440px', position: 'relative' }}>
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#18436B', margin: 0 }}>
                Select Period
              </h3>

              <div style={{ fontSize: '12.5px', color: '#333333' }}>
                <span style={{ color: '#DC2626', marginRight: '4px', fontSize: '14px' }}>●</span>
                indicates mandatory fields
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '24px',
              flexWrap: 'wrap',
              marginBottom: '26px',
              position: 'relative',
              zIndex: 50
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  From: <span style={{ color: '#DC2626' }}>●</span>
                </label>
                <GstDatePicker
                  value={fromDate}
                  onChange={setFromDate}
                  width="230px"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                  To: <span style={{ color: '#DC2626' }}>●</span>
                </label>
                <GstDatePicker
                  value={toDate}
                  onChange={setToDate}
                  width="230px"
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setViewStep('statement')}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '8px 26px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  GO
                </button>
              </div>
            </div>

            {viewStep === 'period_select' && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '30px' }}>
                <button
                  type="button"
                  onClick={() => setViewStep('overview')}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    border: '1px solid #64748B',
                    borderRadius: '2px',
                    padding: '6px 24px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  BACK
                </button>
              </div>
            )}

            {viewStep === 'statement' && (
              <div>
                <div 
                  className="gst-table-scroller"
                  style={{ 
                    overflowX: 'auto', 
                    border: '1px solid #CBD5E1', 
                    borderRadius: '3px',
                    marginBottom: '24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                  }}
                >
                  <table style={{ 
                    width: '100%', 
                    minWidth: '2200px', 
                    borderCollapse: 'collapse', 
                    fontSize: '13px',
                    fontFamily: 'Arial, Roboto, sans-serif'
                  }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 10px', textAlign: 'center', fontWeight: 700, width: '65px', minWidth: '65px', color: '#1E293B' }}>Sr.No</th>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 10px', textAlign: 'center', fontWeight: 700, width: '150px', minWidth: '150px', color: '#1E293B' }}>Date of deposit/Debit</th>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 10px', textAlign: 'center', fontWeight: 700, width: '130px', minWidth: '130px', color: '#1E293B' }}>Time of deposit</th>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 10px', textAlign: 'center', fontWeight: 700, width: '160px', minWidth: '160px', color: '#1E293B' }}>Reporting date (by bank)</th>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 10px', textAlign: 'center', fontWeight: 700, width: '150px', minWidth: '150px', color: '#1E293B' }}>Reference No.</th>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>Tax Period</th>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 12px', textAlign: 'left', fontWeight: 700, minWidth: '190px', color: '#1E293B' }}>Description</th>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 10px', textAlign: 'center', fontWeight: 700, width: '140px', minWidth: '140px', color: '#1E293B' }}>Transaction Type</th>
                        <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Amount debited / credited (₹)</th>
                        <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>Balance (₹)</th>
                      </tr>
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>Integrated Tax</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>Central Tax</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>State Tax</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '100px', minWidth: '100px', color: '#1E293B' }}>Cess</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>Total</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>Integrated Tax</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>Central Tax</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>State Tax</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '100px', minWidth: '100px', color: '#1E293B' }}>Cess</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'center', fontWeight: 700, width: '120px', minWidth: '120px', color: '#1E293B' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statementRows.map((row) => (
                        <tr key={row.srNo} style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0', height: '44px' }}>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', fontWeight: 600 }}>{row.srNo}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.date}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.time}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.bankDate}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.refNo}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.period}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#1E293B' }}>{row.desc}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.type}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.igst}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.cgst}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.sgst}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.cess}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.total}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#1E293B' }}>{row.balIgst}</td>
                          <td 
                            onClick={() => row.isBlueBalance && showToast(`Challan Ref: ${row.refNo} | Central Tax: ₹${row.balCgst}`)}
                            style={{ 
                              border: '1px solid #CBD5E1', 
                              padding: '10px 8px', 
                              textAlign: 'center', 
                              color: row.isBlueBalance ? '#2563EB' : '#1E293B',
                              fontWeight: row.isBlueBalance ? 600 : 'normal',
                              cursor: row.isBlueBalance ? 'pointer' : 'default',
                              textDecoration: row.isBlueBalance ? 'none' : 'none'
                            }}
                            title={row.isBlueBalance ? `View details for ₹${row.balCgst}` : undefined}
                          >
                            {row.balCgst}
                          </td>
                          <td 
                            onClick={() => row.isBlueBalance && showToast(`Challan Ref: ${row.refNo} | State Tax: ₹${row.balSgst}`)}
                            style={{ 
                              border: '1px solid #CBD5E1', 
                              padding: '10px 8px', 
                              textAlign: 'center', 
                              color: row.isBlueBalance ? '#2563EB' : '#1E293B',
                              fontWeight: row.isBlueBalance ? 600 : 'normal',
                              cursor: row.isBlueBalance ? 'pointer' : 'default',
                              textDecoration: row.isBlueBalance ? 'none' : 'none'
                            }}
                            title={row.isBlueBalance ? `View details for ₹${row.balSgst}` : undefined}
                          >
                            {row.balSgst}
                          </td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#1E293B' }}>{row.balCess}</td>
                          <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#1E293B' }}>{row.balTotal}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setViewStep('period_select')}
                    style={{ backgroundColor: '#FFFFFF', color: '#0F172A', border: '1px solid #64748B', borderRadius: '2px', padding: '7px 22px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    BACK
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAsPdf}
                    style={{ backgroundColor: '#204982', color: '#FFFFFF', border: 'none', borderRadius: '2px', padding: '8px 22px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    SAVE AS PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAsExcel}
                    style={{ backgroundColor: '#204982', color: '#FFFFFF', border: 'none', borderRadius: '2px', padding: '8px 22px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    SAVE AS EXCEL
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW STEP 3: FILE GST PMT-09 (IMAGES 2 & 3)              */}
        {/* ======================================================== */}
        {(viewStep === 'pmt09_same' || viewStep === 'pmt09_diff') && (
          <div style={{ padding: '24px 30px 40px 30px' }}>
            
            {/* Header Metadata matching Image 2 */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              rowGap: '16px',
              columnGap: '28px',
              fontSize: '13.5px',
              marginBottom: '26px',
              color: '#1E293B'
            }}>
              <div>GSTIN - {displayGstin}</div>
              <div>Legal Name - {displayName}</div>
              <div>Trade Name - {tradeName}</div>
              <div>FY - 2026-2027</div>
              <div></div>
              <div>Status - {pmt09Status}</div>
            </div>

            {/* If PMT-09 to Different GSTIN (Image 2): Transferee GSTIN Dropdown */}
            {viewStep === 'pmt09_diff' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '18px',
                marginBottom: '28px',
                flexWrap: 'wrap'
              }}>
                <span style={{ fontSize: '13.5px', color: '#1E293B' }}>
                  Select transferee GSTIN <span style={{ color: '#2563EB' }}>(on same PAN)</span> <span style={{ color: '#DC2626' }}>*</span>
                </span>
                
                <select
                  value={transfereeGstin}
                  onChange={(e) => setTransfereeGstin(e.target.value)}
                  style={{
                    border: '1px solid #60A5FA',
                    borderRadius: '2px',
                    padding: '6px 12px',
                    fontSize: '13px',
                    color: '#1E293B',
                    width: '120px',
                    backgroundColor: '#FFFFFF',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="">Select</option>
                  <option value="36CBLPB4378Q2ZZ">36CBLPB4378Q2ZZ - Telangana Unit 2</option>
                  <option value="27CBLPB4378Q1Z4">27CBLPB4378Q1Z4 - Maharashtra Unit</option>
                  <option value="29CBLPB4378Q1Z2">29CBLPB4378Q1Z2 - Karnataka Unit</option>
                </select>

                <button
                  type="button"
                  onClick={() => {
                    if (!transfereeGstin) {
                      showToast('Please select a transferee GSTIN first.');
                      return;
                    }
                    showToast(`Transferee GSTIN ${transfereeGstin} locked for transfer.`);
                  }}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '2px',
                    padding: '7px 24px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    letterSpacing: '0.5px',
                    cursor: 'pointer'
                  }}
                >
                  SAVE
                </button>
              </div>
            )}

            {/* Dark Blue Bar: CASH LEDGER BALANCE (Collapsible) */}
            <div 
              onClick={() => setCashLedgerBalanceCollapsed(!cashLedgerBalanceCollapsed)}
              style={{
                backgroundColor: '#204982',
                color: '#FFFFFF',
                padding: '9px 16px',
                fontSize: '12.5px',
                fontWeight: 700,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
                borderRadius: '2px',
                marginBottom: '16px'
              }}
            >
              <span>CASH LEDGER BALANCE</span>
              {cashLedgerBalanceCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </div>

            {!cashLedgerBalanceCollapsed && (
              <>
                {/* Table 1: Cash ledger balance-available for transfer */}
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', marginBottom: '8px' }}>
                    Cash ledger balance-available for transfer
                  </div>

                  <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '8px', width: '120px', textAlign: 'left', fontWeight: 700 }}>
                            Description
                          </th>
                          <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'center', fontWeight: 700 }}>
                            Cash ledger balance
                          </th>
                        </tr>
                        <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>Integrated tax (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>Central tax (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>State/UT tax (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>Cess (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>Total (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {['Tax', 'Interest', 'Fee', 'Penalty', 'Others'].map((head) => (
                          <tr key={head} style={{ borderBottom: '1px solid #E2E8F0' }}>
                            <td style={{ border: '1px solid #CBD5E1', padding: '7px 10px', fontWeight: 600, color: '#1E293B' }}>{head}</td>
                            {[1, 2, 3, 4, 5].map((col) => (
                              <td key={col} style={{ border: '1px solid #CBD5E1', padding: '4px 6px' }}>
                                <div style={{ backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0', padding: '4px 8px', textAlign: 'right', fontSize: '12px', color: '#475569', borderRadius: '2px' }}>
                                  0.00
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Table 2: Cash ledger balance-preview of updated balance */}
                <div style={{ marginBottom: '28px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', marginBottom: '8px' }}>
                    Cash ledger balance-preview of updated balance
                  </div>

                  <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '8px', width: '120px', textAlign: 'left', fontWeight: 700 }}>
                            Description
                          </th>
                          <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'center', fontWeight: 700 }}>
                            Cash ledger balance
                          </th>
                        </tr>
                        <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>Integrated tax (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>Central tax (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>State/UT tax (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>Cess (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700 }}>Total (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {['Tax', 'Interest', 'Fee', 'Penalty', 'Others'].map((head) => (
                          <tr key={head} style={{ borderBottom: '1px solid #E2E8F0' }}>
                            <td style={{ border: '1px solid #CBD5E1', padding: '7px 10px', fontWeight: 600, color: '#1E293B' }}>{head}</td>
                            {[1, 2, 3, 4, 5].map((col) => (
                              <td key={col} style={{ border: '1px solid #CBD5E1', padding: '4px 6px' }}>
                                <div style={{ backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0', padding: '4px 8px', textAlign: 'right', fontSize: '12px', color: '#475569', borderRadius: '2px' }}>
                                  0.00
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* Section: Add record (Matching Image 2 & 3) */}
            <div style={{ marginBottom: '26px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', marginBottom: '8px' }}>
                Add record
              </div>

              <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                      <th colSpan={3} style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'center', fontWeight: 700 }}>
                        Transfer amount from
                      </th>
                      <th colSpan={3} style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'center', fontWeight: 700 }}>
                        Transfer amount to
                      </th>
                    </tr>
                    <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #CBD5E1' }}>
                      <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700, width: '16%' }}>Major head</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700, width: '16%' }}>Minor head</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700, width: '18%' }}>Amount available</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700, width: '16%' }}>Major head</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700, width: '16%' }}>Minor head</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '6px', textAlign: 'center', fontWeight: 700, width: '18%' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {/* From Major */}
                      <td style={{ border: '1px solid #CBD5E1', padding: '8px', verticalAlign: 'top' }}>
                        <select
                          value={fromMajor}
                          onChange={(e) => setFromMajor(e.target.value)}
                          style={{ width: '100%', padding: '6px 8px', border: '1px solid #CBD5E1', borderRadius: '3px', fontSize: '12px', backgroundColor: '#FFFFFF' }}
                        >
                          <option value="">Select</option>
                          <option value="IGST">Integrated Tax</option>
                          <option value="CGST">Central Tax</option>
                          <option value="SGST">State/UT Tax</option>
                          <option value="CESS">Cess</option>
                        </select>
                      </td>

                      {/* From Minor */}
                      <td style={{ border: '1px solid #CBD5E1', padding: '8px', verticalAlign: 'top' }}>
                        <select
                          value={fromMinor}
                          onChange={(e) => setFromMinor(e.target.value)}
                          style={{ width: '100%', padding: '6px 8px', border: '1px solid #CBD5E1', borderRadius: '3px', fontSize: '12px', backgroundColor: '#FFFFFF' }}
                        >
                          <option value="">Select</option>
                          <option value="tax">Tax</option>
                          <option value="interest">Interest</option>
                          <option value="penalty">Penalty</option>
                          <option value="fee">Fee</option>
                          <option value="others">Others</option>
                        </select>
                      </td>

                      {/* Amount Available */}
                      <td style={{ border: '1px solid #CBD5E1', padding: '8px', verticalAlign: 'top' }}>
                        <div style={{ backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0', padding: '6px 8px', textAlign: 'right', fontSize: '12px', color: '#475569' }}>
                          0.00
                        </div>
                      </td>

                      {/* To Major */}
                      <td style={{ border: '1px solid #CBD5E1', padding: '8px', verticalAlign: 'top' }}>
                        <select
                          value={toMajor}
                          onChange={(e) => setToMajor(e.target.value)}
                          style={{ width: '100%', padding: '6px 8px', border: '1px solid #CBD5E1', borderRadius: '3px', fontSize: '12px', backgroundColor: '#FFFFFF' }}
                        >
                          <option value="">Select</option>
                          <option value="IGST">Integrated Tax</option>
                          <option value="CGST">Central Tax</option>
                          <option value="SGST">State/UT Tax</option>
                          <option value="CESS">Cess</option>
                        </select>
                      </td>

                      {/* To Minor and Amount Multi-rows (Exact match to Image 2 & 3!) */}
                      <td colSpan={2} style={{ border: '1px solid #CBD5E1', padding: 0 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                          <tbody>
                            {[
                              { key: 'tax', label: 'Tax' },
                              { key: 'interest', label: 'Interest' },
                              { key: 'penalty', label: 'Penalty' },
                              { key: 'fee', label: 'Fee' },
                              { key: 'others', label: 'Others' }
                            ].map((item, idx) => (
                              <tr key={item.key} style={{ borderBottom: idx < 4 ? '1px solid #CBD5E1' : 'none' }}>
                                <td style={{ padding: '6px 10px', width: '47%', borderRight: '1px solid #CBD5E1', fontWeight: 500 }}>
                                  {item.label}
                                </td>
                                <td style={{ padding: '4px 6px', width: '53%' }}>
                                  <input
                                    type="number"
                                    value={transferAmounts[item.key]}
                                    onChange={(e) => setTransferAmounts({ ...transferAmounts, [item.key]: e.target.value })}
                                    style={{
                                      width: '100%',
                                      border: '1px solid #CBD5E1',
                                      borderRadius: '2px',
                                      padding: '4px 8px',
                                      textAlign: 'right',
                                      fontSize: '12px',
                                      outline: 'none',
                                      backgroundColor: '#FFFFFF',
                                      boxSizing: 'border-box'
                                    }}
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </td>

                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Buttons: BACK and SAVE */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setViewStep('overview')}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  border: '1px solid #64748B',
                  borderRadius: '2px',
                  padding: '7px 24px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                BACK
              </button>

              <button
                type="button"
                onClick={handleSavePmt09}
                style={{
                  backgroundColor: '#204982',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '2px',
                  padding: '8px 24px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#173A6B'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
              >
                SAVE
              </button>
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW STEP 4: VIEW FILED GST PMT-09 (IMAGES 4 & 5)        */}
        {/* ======================================================== */}
        {viewStep === 'view_pmt09' && (
          <div style={{ padding: '24px 30px 40px 30px' }}>
            
            {/* Title */}
            <h2 style={{
              fontSize: '20px',
              fontWeight: 600,
              color: '#2E384D',
              margin: '0 0 16px 0'
            }}>
              Search ARN
            </h2>

            {/* Radio Selection Box matching Image 4 & 5 */}
            <div style={{
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              padding: '10px 16px',
              borderRadius: '2px',
              display: 'flex',
              gap: '24px',
              alignItems: 'center',
              marginBottom: '14px'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                <input
                  type="radio"
                  name="searchType"
                  value="arn"
                  checked={pmt09SearchType === 'arn'}
                  onChange={() => {
                    setPmt09SearchType('arn');
                    setPmt09HasSearched(false);
                  }}
                  style={{ accentColor: '#16A34A', cursor: 'pointer' }}
                />
                <span>Search By ARN</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, color: '#1E293B' }}>
                <input
                  type="radio"
                  name="searchType"
                  value="date"
                  checked={pmt09SearchType === 'date'}
                  onChange={() => {
                    setPmt09SearchType('date');
                    setPmt09HasSearched(false);
                  }}
                  style={{ accentColor: '#16A34A', cursor: 'pointer' }}
                />
                <span>Search By Date</span>
              </label>
            </div>

            {/* Mandatory Legend */}
            <div style={{ textAlign: 'right', fontSize: '12px', color: '#333', marginBottom: '16px' }}>
              <span style={{ color: '#DC2626', marginRight: '4px', fontSize: '14px' }}>●</span>
              indicates mandatory fields
            </div>

            {/* Form Fields: Mode 1 - Search By ARN (Image 4) */}
            {pmt09SearchType === 'arn' && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                    ARN Number<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
                  </label>
                  <input
                    type="text"
                    value={searchArnQuery}
                    onChange={(e) => setSearchArnQuery(e.target.value)}
                    placeholder="Enter ARN"
                    style={{
                      border: '1px solid #CBD5E1',
                      borderRadius: '2px',
                      padding: '8px 12px',
                      fontSize: '13px',
                      color: '#1E293B',
                      width: '240px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setPmt09HasSearched(true)}
                    style={{
                      backgroundColor: '#204982',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '2px',
                      padding: '9px 26px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      letterSpacing: '0.4px'
                    }}
                  >
                    SEARCH
                  </button>
                </div>
              </div>
            )}

            {/* Form Fields: Mode 2 - Search By Date (Image 5) */}
            {pmt09SearchType === 'date' && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '20px', marginBottom: '30px', flexWrap: 'wrap' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                    From<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
                  </label>
                  <GstDatePicker
                    value={searchFromDate}
                    onChange={setSearchFromDate}
                    width="220px"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#1E293B', marginBottom: '6px' }}>
                    To<span style={{ color: '#DC2626', marginLeft: '3px' }}>●</span>
                  </label>
                  <GstDatePicker
                    value={searchToDate}
                    onChange={setSearchToDate}
                    width="220px"
                  />
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setPmt09HasSearched(true)}
                    style={{
                      backgroundColor: '#204982',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '2px',
                      padding: '9px 26px',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      letterSpacing: '0.4px'
                    }}
                  >
                    SEARCH
                  </button>
                </div>
              </div>
            )}

            {/* Results Table when Search is Clicked */}
            {pmt09HasSearched && (
              <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '20px', marginBottom: '30px' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#18436B', fontWeight: 700 }}>
                  Filed GST PMT-09 Transfer Applications
                </h4>

                <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '2px solid #CBD5E1' }}>
                        <th style={{ padding: '10px', textAlign: 'left' }}>ARN</th>
                        <th style={{ padding: '10px', textAlign: 'left' }}>Form</th>
                        <th style={{ padding: '10px', textAlign: 'left' }}>Date of Filing</th>
                        <th style={{ padding: '10px', textAlign: 'left' }}>Transfer Type</th>
                        <th style={{ padding: '10px', textAlign: 'right' }}>Amount (₹)</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Status</th>
                        <th style={{ padding: '10px', textAlign: 'center' }}>Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {defaultFiledPmt09.map((item) => (
                        <tr key={item.arn} style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '10px', fontFamily: 'monospace', fontWeight: 700, color: '#18436B' }}>{item.arn}</td>
                          <td style={{ padding: '10px', fontWeight: 600 }}>{item.form}</td>
                          <td style={{ padding: '10px', color: '#475569' }}>{item.filingDate}</td>
                          <td style={{ padding: '10px' }}>{item.transferType}</td>
                          <td style={{ padding: '10px', textAlign: 'right', fontWeight: 700, color: '#059669' }}>₹{item.amount.toLocaleString('en-IN')}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <span style={{ backgroundColor: '#DCFCE7', color: '#166534', padding: '3px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 }}>
                              {item.status}
                            </span>
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center' }}>
                            <button
                              type="button"
                              onClick={() => showToast(`Downloading signed acknowledgment receipt for ARN ${item.arn}...`)}
                              style={{
                                backgroundColor: '#204982',
                                color: '#FFFFFF',
                                border: 'none',
                                padding: '4px 10px',
                                borderRadius: '2px',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <Download size={12} /> Receipt
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Bottom BACK Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button
                type="button"
                onClick={() => setViewStep('overview')}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#0F172A',
                  border: '1px solid #64748B',
                  borderRadius: '2px',
                  padding: '7px 24px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                BACK
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
