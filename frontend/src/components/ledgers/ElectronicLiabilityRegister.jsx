import React, { useState } from 'react';
import { Globe, X, Download, FileText } from 'lucide-react';
import GstDatePicker from '../common/GstDatePicker';

const FINANCIAL_YEARS = [
  '2026-27',
  '2025-26',
  '2024-25',
  '2023-24',
  '2022-23',
  '2021-22',
  '2020-21',
  '2019-20',
  '2018-19',
  '2017-18'
];

const MONTHS = [
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  'January',
  'February',
  'March'
];

export default function ElectronicLiabilityRegister({ currentTaxpayer, onNavigate, onBack }) {
  // viewStep:
  // - 'overview' (Image 1: Part-1 & Part-II links + Instructions)
  // - 'part1_select' (Image 2: Part-I Select Period)
  // - 'part1_statement' (Image 3: Part-I Statement Table)
  // - 'part2_view' (Part-II: Other than return related liabilities)
  const [viewStep, setViewStep] = useState('overview');

  // Date range states for Statement (DD/MM/YYYY)
  const [fromDate, setFromDate] = useState('01/10/2026');
  const [toDate, setToDate] = useState('09/10/2026');

  // Form states for financial year and month
  const [fromYear, setFromYear] = useState('2026-27');
  const [fromMonth, setFromMonth] = useState('September');
  const [toYear, setToYear] = useState('2026-27');
  const [toMonth, setToMonth] = useState('October');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Drilldown modal state (when clicking blue link e.g. 24,658.00 / 33,153.00)
  const [drilldownRecord, setDrilldownRecord] = useState(null);

  const [toastMessage, setToastMessage] = useState('');

  const displayTradeName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const displayGstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Statement records matching 4-row statement structure with 18 columns
  const liabilityRecords = [
    {
      srNo: 1,
      date: '-',
      time: '-',
      bankDate: '-',
      refNo: '-',
      period: '-',
      ledgerUsed: '-',
      description: 'Opening Balance',
      txnType: '-',
      igst: '-',
      cgst: '-',
      sgst: '-',
      cess: '-',
      total: '-',
      balIgst: '0.00',
      balCgst: '0.00',
      balSgst: '0.00',
      balCess: '0.00',
      balTotal: '0.00',
      amount: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 },
      balance: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 }
    },
    {
      srNo: 2,
      date: '08/10/2026',
      time: '16:20:04',
      bankDate: '08/10/2026',
      refNo: 'RET3610260084912',
      period: 'Sep 2026',
      ledgerUsed: '-',
      description: 'Return liability towards GSTR-3B',
      txnType: 'Debit',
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
      isBlueBalance: true,
      amount: { igst: 0.00, cgst: 24658.00, sgst: 33153.00, cess: 0.00, total: 57811.00 },
      balance: { igst: 0.00, cgst: 24658.00, sgst: 33153.00, cess: 0.00, total: 57811.00 }
    },
    {
      srNo: 3,
      date: '08/10/2026',
      time: '16:22:18',
      bankDate: '08/10/2026',
      refNo: 'DI3610260064774',
      period: 'Sep 2026',
      ledgerUsed: 'Cash & Credit',
      description: 'Discharge of liability via Cash & Credit ledger',
      txnType: 'Credit',
      igst: '0.00',
      cgst: '24,658.00',
      sgst: '33,153.00',
      cess: '0.00',
      total: '57,811.00',
      balIgst: '0.00',
      balCgst: '0.00',
      balSgst: '0.00',
      balCess: '0.00',
      balTotal: '0.00',
      amount: { igst: 0.00, cgst: 24658.00, sgst: 33153.00, cess: 0.00, total: 57811.00 },
      balance: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 }
    },
    {
      srNo: 4,
      date: '-',
      time: '-',
      bankDate: '-',
      refNo: '-',
      period: '-',
      ledgerUsed: '-',
      description: 'Closing Balance',
      txnType: '-',
      igst: '-',
      cgst: '-',
      sgst: '-',
      cess: '-',
      total: '-',
      balIgst: '0.00',
      balCgst: '0.00',
      balSgst: '0.00',
      balCess: '0.00',
      balTotal: '0.00',
      amount: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 },
      balance: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 }
    }
  ];

  // Export to Excel / CSV
  const exportExcel = () => {
    let csvContent = `data:text/csv;charset=utf-8,`;
    csvContent += `Goods and Services Tax - Electronic Liability Register (Part-I)\n`;
    csvContent += `GSTIN: ${displayGstin}\n`;
    csvContent += `Taxpayer Name: ${displayTradeName}\n`;
    csvContent += `Period: ${fromDate} to ${toDate}\n\n`;
    csvContent += `Sr. No.,Date of deposit/Debit,Time of deposit,Reporting date (by bank),Reference No.,Tax Period,Ledger used for discharging liability,Description,Transaction Type,Amount Debited/Credited - Integrated Tax (₹),Amount Debited/Credited - Central Tax (₹),Amount Debited/Credited - State Tax (₹),Amount Debited/Credited - Cess (₹),Amount Debited/Credited - Total (₹),Balance - Integrated Tax (₹),Balance - Central Tax (₹),Balance - State Tax (₹),Balance - Cess (₹),Balance - Total (₹)\n`;
    
    liabilityRecords.forEach(r => {
      csvContent += `${r.srNo},"${r.date}","${r.time}","${r.bankDate}","${r.refNo}","${r.period}","${r.ledgerUsed}","${r.description}","${r.txnType}","${r.igst}","${r.cgst}","${r.sgst}","${r.cess}","${r.total}","${r.balIgst}","${r.balCgst}","${r.balSgst}","${r.balCess}","${r.balTotal}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Electronic_Liability_Register_Part1_${displayGstin}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Excel file downloaded successfully');
  };

  // Export to PDF
  const exportPdf = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow popups to view PDF.');
      return;
    }

    const contentHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Electronic Liability Register (Part-I) - ${displayGstin}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 25px; color: #1E293B; font-size: 11px; }
          .header { text-align: center; border-bottom: 2px solid #00A99D; padding-bottom: 12px; margin-bottom: 16px; }
          .title { font-size: 16px; font-weight: bold; color: #00A99D; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 18px; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10.5px; }
          th, td { border: 1px solid #CBD5E1; padding: 6px 8px; text-align: center; }
          th { background-color: #F8FAFC; font-weight: bold; }
          .footer { margin-top: 25px; font-size: 10.5px; text-align: right; color: #64748B; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">Goods and Services Tax Network</div>
          <div style="font-size: 13px; font-weight: 600; margin-top: 4px;">Electronic Liability Register (Part-I) - Return related liabilities</div>
        </div>
        <div class="meta-grid">
          <div><strong>GSTIN:</strong> ${displayGstin}</div>
          <div><strong>Legal Name:</strong> ${displayTradeName}</div>
          <div><strong>Period:</strong> ${fromDate} to ${toDate}</div>
          <div><strong>Generated on:</strong> ${new Date().toLocaleDateString('en-GB')}</div>
        </div>
        <table>
          <thead>
            <tr>
              <th rowspan="2">Sr. No.</th>
              <th rowspan="2">Date</th>
              <th rowspan="2">Reference No.</th>
              <th rowspan="2">Ledger used</th>
              <th rowspan="2">Description</th>
              <th rowspan="2">Txn Type</th>
              <th colspan="5">Amount debited / credited (₹)</th>
              <th colspan="5">Balance (₹)</th>
            </tr>
            <tr>
              <th>IGST</th><th>CGST</th><th>SGST</th><th>Cess</th><th>Total</th>
              <th>IGST</th><th>CGST</th><th>SGST</th><th>Cess</th><th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${liabilityRecords.map(r => `
              <tr>
                <td>${r.srNo}</td>
                <td>${r.date}</td>
                <td>${r.refNo}</td>
                <td>${r.ledgerUsed}</td>
                <td style="text-align: left;">${r.description}</td>
                <td>${r.txnType}</td>
                <td>${r.igst}</td>
                <td>${r.cgst}</td>
                <td>${r.sgst}</td>
                <td>${r.cess}</td>
                <td>${r.total}</td>
                <td>${r.balIgst}</td>
                <td>${r.balCgst}</td>
                <td>${r.balSgst}</td>
                <td>${r.balCess}</td>
                <td>${r.balTotal}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="footer">
          Generated from GST Common Portal System
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;
    printWindow.document.write(contentHtml);
    printWindow.document.close();
    showToast('PDF print preview opened');
  };

  const renderTealHeader = (title) => (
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
        {title}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
        <span style={{ fontSize: '14px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.2px' }}>
          {displayTradeName} {displayGstin}
        </span>

        <span 
          onClick={() => showToast('Electronic Liability Register records liabilities towards tax, interest, penalty, fee and other amounts.')}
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
  );

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '85vh', paddingBottom: '40px' }}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          backgroundColor: '#059669',
          color: '#FFFFFF',
          padding: '12px 24px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 999999,
          fontSize: '13px',
          fontWeight: 600
        }}>
          {toastMessage}
        </div>
      )}

      {/* Drilldown Modal when clicking link e.g. 2,970.00 */}
      {drilldownRecord && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999999
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '600px',
            maxWidth: '92vw',
            overflow: 'hidden',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{
              backgroundColor: '#00A3A6',
              color: '#FFFFFF',
              padding: '12px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontWeight: 700,
              fontSize: '14px'
            }}>
              <span>Tax Breakdown Drilldown</span>
              <X size={18} style={{ cursor: 'pointer' }} onClick={() => setDrilldownRecord(null)} />
            </div>

            <div style={{ padding: '20px 24px' }}>
              <div style={{ marginBottom: '16px', fontSize: '13px', color: '#1E293B', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div><strong>Reference No:</strong> {drilldownRecord.refNo}</div>
                <div><strong>Date:</strong> {drilldownRecord.date}</div>
                <div><strong>Transaction Type:</strong> {drilldownRecord.txnType}</div>
                <div><strong>Description:</strong> {drilldownRecord.description}</div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', border: '1px solid #CBD5E1' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F8FAFC' }}>
                    <th style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'left' }}>Component</th>
                    <th style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                    <th style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>Central Tax (₹)</th>
                    <th style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>State Tax (₹)</th>
                    <th style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>Total (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px' }}>Tax</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>{drilldownRecord.amount.igst.toFixed(2)}</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right', fontWeight: 600 }}>{drilldownRecord.amount.total.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px' }}>Interest</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px' }}>Penalty</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px' }}>Fees / Others</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right' }}>0.00</td>
                    <td style={{ border: '1px solid #CBD5E1', padding: '8px', textAlign: 'right', fontWeight: 600 }}>0.00</td>
                  </tr>
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setDrilldownRecord(null)}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '6px 20px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  CLOSE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 20px' }}>
        
        {/* ========================================================================= */}
        {/* VIEW STEP 1: IMAGE 1 - MAIN ELECTRONIC LIABILITY REGISTER OVERVIEW SCREEN */}
        {/* ========================================================================= */}
        {viewStep === 'overview' && (
          <div>
            {/* Breadcrumb matching Screenshot */}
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
                <span style={{ color: '#334155' }}>Electronic Liability Register</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', fontSize: '13px' }}>
                <Globe size={15} color="#475569" />
                <span>English</span>
              </div>
            </div>

            {/* Standard Teal Header Banner */}
            {renderTealHeader('Electronic Liability Register')}

            {/* White Body Container matching Screenshot */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 30px 45px 30px',
              minHeight: '440px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              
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
                    Liability balance as on date :- 12-10-2026
                  </div>
                  <div style={{ fontSize: '14px', color: '#1E293B' }}>
                    0.00
                  </div>
                </div>
              </div>

              {/* Blue Bullet Navigation Links matching Screenshot */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' }}>
                
                {/* Part -1 Return related liabilities */}
                <div 
                  onClick={() => setViewStep('part1_select')}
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
                  <span>Part -1 Return related liabilities</span>
                </div>

                {/* Part-II: Other than return related liabilities */}
                <div 
                  onClick={() => setViewStep('part2_view')}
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
                  <span>Part-II: Other than return related liabilities</span>
                </div>

              </div>

              {/* Instructions Section matching Image 1 Exactly */}
              <div style={{ marginTop: '20px' }}>
                <h4 style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: '#1E293B',
                  marginBottom: '16px'
                }}>
                  Instructions for Part-II: Other than return related liabilities
                </h4>

                <ol style={{
                  paddingLeft: '20px',
                  margin: 0,
                  fontSize: '13px',
                  color: '#334155',
                  lineHeight: '1.7',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <li>All liabilities accruing, other than return related liabilities, will be recorded in this ledger. Complete description of the transaction to be recorded accordingly.</li>
                  <li>All payments made out of cash or credit ledger against the liabilities would be recorded accordingly.</li>
                  <li>Reduction or enhancement in the amount payable due to decision of appeal, rectification, revision, review etc. will be reflected here.</li>
                  <li>Negative balance can occur for a single Demand ID also if appeal is allowed/partly allowed. Overall closing balance may still be positive.</li>
                  <li>Refund of pre-deposit can be claimed for a particular demand ID if appeal is allowed even though the overall balance may still be positive subject to the adjustment of the refund against any liability by the proper officer.</li>
                  <li>The closing balance in this part shall not have any effect on filing of return.</li>
                  <li>Reduction in amount of penalty would be automatic, based on payment made after show cause notice or within the time specified in the Act or the rules.</li>
                  <li>Payment made against the show cause notice or any other payment made voluntarily shall be shown in the register at the time of making payment through credit or cash ledger. Debit and credit entry will be created simultaneously.</li>
                </ol>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW STEP 2: IMAGE 2 - ELECTRONIC LIABILITY REGISTER (PART-I) SELECT PERIOD */}
        {/* ========================================================================= */}
        {(viewStep === 'part1_select' || viewStep === 'part1_statement') && (
          <div>
            {/* Breadcrumb matching Image 2 */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '12.5px',
              color: '#3B82F6',
              marginBottom: '10px'
            }}>
              <div>
                <span 
                  onClick={() => onNavigate ? onNavigate('dashboard') : null} 
                  style={{ cursor: 'pointer', color: '#2563EB' }}
                >
                  Dashboard
                </span>
                <span style={{ color: '#94A3B8', margin: '0 5px' }}>&rsaquo;</span>
                <span 
                  onClick={() => setViewStep('overview')}
                  style={{ cursor: 'pointer', color: '#2563EB' }}
                >
                  Electronic Liability Register
                </span>
                <span style={{ color: '#94A3B8', margin: '0 5px' }}>&rsaquo;</span>
                <span style={{ color: '#1E293B', fontWeight: 600 }}>Part-I</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#1E293B' }}>
                <Globe size={14} />
                <span>English</span>
              </div>
            </div>

            {/* Standard Teal Header Banner */}
            {renderTealHeader('Electronic Liability Register (Part-I)')}

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 30px 50px 30px',
              minHeight: '440px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              
              {/* Notice Bar */}
              <div style={{
                backgroundColor: '#FEF9C3',
                border: '1px solid #FEF08A',
                padding: '9px 16px',
                textAlign: 'center',
                fontSize: '12.5px',
                color: '#1E293B',
                marginBottom: '20px',
                borderRadius: '2px'
              }}>
                To view the liability entries for applicable quarterly return-periods as shown in Returns Dashboard; please select the last month of the quarter.
              </div>

              {/* Title Header with Mandatory Notice */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px'
              }}>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: 700,
                  color: '#18436B',
                  margin: 0
                }}>
                  Select Period
                </h3>
                <div style={{ fontSize: '12.5px', color: '#333333', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: '#DC2626', fontSize: '14px' }}>●</span>
                  <span>indicates mandatory fields</span>
                </div>
              </div>

              {/* Period Select Row with From Date, To Date with GstDatePicker */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '24px',
                flexWrap: 'wrap',
                marginBottom: '26px'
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
                    onClick={() => {
                      setViewStep('part1_statement');
                      showToast('Electronic Liability Register statement updated');
                    }}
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

              {/* ========================================================================= */}
              {/* IMAGE 3: STATEMENT TABLE (SHOWN AFTER CLICKING GO) */}
              {/* ========================================================================= */}
              {viewStep === 'part1_statement' && (
                <div>
                  {/* Headline */}
                  <div style={{
                    fontSize: '13px',
                    color: '#334155',
                    fontWeight: 500,
                    marginBottom: '16px'
                  }}>
                    Viewing details of electronic liability register for the tax period - {fromDate} to {toDate}
                  </div>

                  {/* 18-Column Multi-Header Table matching Cash Ledger & Credit Ledger */}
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
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '12px 10px', textAlign: 'center', fontWeight: 700, width: '140px', minWidth: '140px', color: '#1E293B' }}>Ledger used</th>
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
                        {liabilityRecords.map((row) => (
                          <tr key={`row-${row.srNo}`} style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #E2E8F0', height: '44px' }}>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', fontWeight: 600 }}>{row.srNo}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.date}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.time}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.bankDate}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.refNo}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.period}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.ledgerUsed}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#1E293B' }}>{row.description}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.txnType}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.igst}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.cgst}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.sgst}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.cess}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#64748B' }}>{row.total}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#1E293B' }}>{row.balIgst}</td>
                            <td 
                              onClick={() => {
                                if (row.isBlueBalance) {
                                  setDrilldownRecord(row);
                                  showToast(`Breakdown: Central Tax ₹${row.balCgst}`);
                                }
                              }}
                              style={{ 
                                border: '1px solid #CBD5E1', 
                                padding: '10px 8px', 
                                textAlign: 'center', 
                                color: row.isBlueBalance ? '#2563EB' : '#1E293B',
                                fontWeight: row.isBlueBalance ? 600 : 'normal',
                                cursor: row.isBlueBalance ? 'pointer' : 'default'
                              }}
                              title={row.isBlueBalance ? `Click to view breakdown for ₹${row.balCgst}` : undefined}
                            >
                              {row.balCgst}
                            </td>
                            <td 
                              onClick={() => {
                                if (row.isBlueBalance) {
                                  setDrilldownRecord(row);
                                  showToast(`Breakdown: State Tax ₹${row.balSgst}`);
                                }
                              }}
                              style={{ 
                                border: '1px solid #CBD5E1', 
                                padding: '10px 8px', 
                                textAlign: 'center', 
                                color: row.isBlueBalance ? '#2563EB' : '#1E293B',
                                fontWeight: row.isBlueBalance ? 600 : 'normal',
                                cursor: row.isBlueBalance ? 'pointer' : 'default'
                              }}
                              title={row.isBlueBalance ? `Click to view breakdown for ₹${row.balSgst}` : undefined}
                            >
                              {row.balSgst}
                            </td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#1E293B' }}>{row.balCess}</td>
                            <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'center', color: '#1E293B', fontWeight: 600 }}>{row.balTotal}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Red Note line matching Image 3 Exactly */}
                  <div style={{
                    fontSize: '11.5px',
                    color: '#DC2626',
                    marginBottom: '18px',
                    fontWeight: 600,
                    lineHeight: 1.5
                  }}>
                    Note : &diams;Interest liability posted in the Electronic liability register represents interest payable on tax liabilities on supplies attracting reverse charge as well as other than reverse charge...
                  </div>
                </div>
              )}

              {/* Bottom Buttons: BACK | SAVE AS PDF | SAVE AS EXCEL */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                marginTop: '25px'
              }}>
                {/* BACK */}
                <button
                  type="button"
                  onClick={() => {
                    if (viewStep === 'part1_statement') {
                      setViewStep('part1_select');
                    } else {
                      setViewStep('overview');
                    }
                  }}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#0F172A',
                    border: '1px solid #64748B',
                    borderRadius: '2px',
                    padding: '7px 22px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  BACK
                </button>

                {viewStep === 'part1_statement' && (
                  <>
                    {/* SAVE AS PDF */}
                    <button
                      type="button"
                      onClick={exportPdf}
                      style={{
                        backgroundColor: '#204982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer',
                        letterSpacing: '0.4px'
                      }}
                    >
                      SAVE AS PDF
                    </button>

                    {/* SAVE AS EXCEL */}
                    <button
                      type="button"
                      onClick={exportExcel}
                      style={{
                        backgroundColor: '#204982',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '8px 22px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        borderRadius: '2px',
                        cursor: 'pointer',
                        letterSpacing: '0.4px'
                      }}
                    >
                      SAVE AS EXCEL
                    </button>
                  </>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW STEP 4: PART-II VIEW (OTHER THAN RETURN RELATED LIABILITIES) */}
        {/* ========================================================================= */}
        {viewStep === 'part2_view' && (
          <div>
            {/* Breadcrumb */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '12.5px',
              color: '#3B82F6',
              marginBottom: '10px'
            }}>
              <div>
                <span 
                  onClick={() => onNavigate ? onNavigate('dashboard') : null} 
                  style={{ cursor: 'pointer', color: '#2563EB' }}
                >
                  Dashboard
                </span>
                <span style={{ color: '#94A3B8', margin: '0 5px' }}>&rsaquo;</span>
                <span 
                  onClick={() => setViewStep('overview')}
                  style={{ cursor: 'pointer', color: '#2563EB' }}
                >
                  Electronic Liability Register
                </span>
                <span style={{ color: '#94A3B8', margin: '0 5px' }}>&rsaquo;</span>
                <span style={{ color: '#1E293B', fontWeight: 600 }}>Part-II</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#1E293B' }}>
                <Globe size={14} />
                <span>English</span>
              </div>
            </div>

            {/* Standard Teal Header Banner */}
            {renderTealHeader('Electronic Liability Register (Part-II: Other than return related liabilities)')}

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 28px',
              minHeight: '400px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
                  No outstanding demand liabilities or appeal proceedings recorded against this GSTIN.
                </div>

                <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', marginBottom: '20px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F8FAFC' }}>
                        <th style={{ border: '1px solid #CBD5E1', padding: '9px 10px', textAlign: 'center' }}>Sr. No.</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '9px 10px', textAlign: 'center' }}>Demand ID</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '9px 10px', textAlign: 'center' }}>Date of Order</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '9px 10px', textAlign: 'left' }}>Description</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '9px 10px', textAlign: 'center' }}>Status</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '9px 10px', textAlign: 'right' }}>Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ height: '40px', backgroundColor: '#FFFFFF' }}>
                        <td style={{ border: '1px solid #CBD5E1' }}></td>
                        <td style={{ border: '1px solid #CBD5E1' }}></td>
                        <td style={{ border: '1px solid #CBD5E1' }}></td>
                        <td style={{ border: '1px solid #CBD5E1' }}></td>
                        <td style={{ border: '1px solid #CBD5E1' }}></td>
                        <td style={{ border: '1px solid #CBD5E1' }}></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '30px' }}>
                <button
                  type="button"
                  onClick={() => setViewStep('overview')}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#1E293B',
                    border: '1px solid #1E293B',
                    padding: '7px 24px',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  BACK
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
