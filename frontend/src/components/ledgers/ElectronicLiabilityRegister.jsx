import React, { useState } from 'react';
import { Globe, X, Download, FileText } from 'lucide-react';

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

  // Form states matching Image 2 & 3
  const [fromYear, setFromYear] = useState('2024-25');
  const [fromMonth, setFromMonth] = useState('March');
  const [toYear, setToYear] = useState('2025-26');
  const [toMonth, setToMonth] = useState('February');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Drilldown modal state (when clicking blue link e.g. 2,970.00)
  const [drilldownRecord, setDrilldownRecord] = useState(null);

  const [toastMessage, setToastMessage] = useState('');

  const displayTradeName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'BHUKYA NAVEEN KUMAR';
  const displayGstin = currentTaxpayer?.gstin || '36CBLPB4378Q1ZY';

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Statement records matching Image 3
  const liabilityRecords = [
    {
      srNo: 1,
      date: '17/04/2025',
      refNo: 'AA360325493756P',
      ledgerUsed: '-',
      description: 'Other than reverse charge',
      txnType: 'Debit',
      amount: { igst: 2970.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 2970.00 },
      balance: { igst: 2970.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 2970.00 }
    },
    {
      srNo: 2,
      date: '17/04/2025',
      refNo: 'AA360325493756P',
      ledgerUsed: '-',
      description: 'Reverse charge and supplies made u/s 9(5)',
      txnType: 'Debit',
      amount: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 },
      balance: { igst: 2970.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 2970.00 }
    },
    {
      srNo: 3,
      date: '17/04/2025',
      refNo: 'DI3604250064774',
      ledgerUsed: 'Credit',
      description: 'Other than reverse charge',
      txnType: 'Credit',
      amount: { igst: 2970.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 2970.00 },
      balance: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 }
    },
    {
      srNo: 4,
      date: '16/05/2025',
      refNo: 'AA360425397818I',
      ledgerUsed: '-',
      description: 'Other than reverse charge',
      txnType: 'Debit',
      amount: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 },
      balance: { igst: 0.00, cgst: 0.00, sgst: 0.00, cess: 0.00, total: 0.00 }
    },
    {
      srNo: 5,
      date: '16/05/2025',
      refNo: 'AA360425397818I',
      ledgerUsed: '-',
      description: 'Reverse charge and supplies made u/s 9(5)',
      txnType: 'Debit',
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
    csvContent += `Period: ${fromMonth.substring(0, 3)}-${fromYear.slice(-2)} to ${toMonth.substring(0, 3)}-${toYear.slice(-2)}\n\n`;
    csvContent += `Sr. No.,Date,Reference No.,Ledger used for discharging liability,Description,Transaction Type,Amount Integrated tax(₹),Amount Central tax,Amount State Tax,Amount Cess,Amount Total,Balance Integrated tax(₹),Balance Central tax,Balance State Tax,Balance Cess,Balance Total\n`;
    
    liabilityRecords.forEach(r => {
      csvContent += `${r.srNo},${r.date},${r.refNo},${r.ledgerUsed},"${r.description}",${r.txnType},${r.amount.igst.toFixed(2)},${r.amount.cgst.toFixed(2)},${r.amount.sgst.toFixed(2)},${r.amount.cess.toFixed(2)},${r.amount.total.toFixed(2)},${r.balance.igst.toFixed(2)},${r.balance.cgst.toFixed(2)},${r.balance.sgst.toFixed(2)},${r.balance.cess.toFixed(2)},${r.balance.total.toFixed(2)}\n`;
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
          .header { text-align: center; border-bottom: 2px solid #00A3A6; padding-bottom: 12px; margin-bottom: 16px; }
          .title { font-size: 16px; font-weight: bold; color: #00A3A6; }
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
          <div><strong>Period:</strong> ${fromMonth.substring(0, 3)}-${fromYear.slice(-2)} to ${toMonth.substring(0, 3)}-${toYear.slice(-2)}</div>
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
                <td>${r.amount.igst.toFixed(2)}</td>
                <td>${r.amount.cgst.toFixed(2)}</td>
                <td>${r.amount.sgst.toFixed(2)}</td>
                <td>${r.amount.cess.toFixed(2)}</td>
                <td>${r.amount.total.toFixed(2)}</td>
                <td>${r.balance.igst.toFixed(2)}</td>
                <td>${r.balance.cgst.toFixed(2)}</td>
                <td>${r.balance.sgst.toFixed(2)}</td>
                <td>${r.balance.cess.toFixed(2)}</td>
                <td>${r.balance.total.toFixed(2)}</td>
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
            {/* Breadcrumb matching Image 1 */}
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
                <span style={{ color: '#1E293B', fontWeight: 600 }}>Electronic Liability Register</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#1E293B' }}>
                <Globe size={14} />
                <span>English</span>
              </div>
            </div>

            {/* Cyan Header Banner matching Image 1 */}
            <div style={{
              backgroundColor: '#00A3A6',
              color: '#FFFFFF',
              padding: '10px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontWeight: 700,
              fontSize: '14px',
              letterSpacing: '0.2px'
            }}>
              <span style={{ fontSize: '15px' }}>Electronic Liability Register</span>
              <span>{displayTradeName} {displayGstin}</span>
            </div>

            {/* White Body Container matching Image 1 */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '28px 32px',
              minHeight: '440px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              
              {/* Bullet Links */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px' }}>
                
                {/* Part -1 Return related liabilities */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px', color: '#0F172A' }}>•</span>
                  <span 
                    onClick={() => setViewStep('part1_select')}
                    style={{
                      color: '#1D4ED8',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'none'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                  >
                    Part -1 Return related liabilities
                  </span>
                </div>

                {/* Part-II: Other than return related liabilities */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px', color: '#0F172A' }}>•</span>
                  <span 
                    onClick={() => setViewStep('part2_view')}
                    style={{
                      color: '#1D4ED8',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'none'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                  >
                    Part-II: Other than return related liabilities
                  </span>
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

            {/* Cyan Header Banner matching Image 2 */}
            <div style={{
              backgroundColor: '#00A3A6',
              color: '#FFFFFF',
              padding: '10px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontWeight: 700,
              fontSize: '14px',
              letterSpacing: '0.2px'
            }}>
              <span style={{ fontSize: '15px' }}>Electronic Liability Register (Part-I)</span>
              <span>{displayTradeName} {displayGstin}</span>
            </div>

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '20px 28px',
              minHeight: '440px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              
              {/* Notice Bar matching Image 2 */}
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
                marginBottom: '18px'
              }}>
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#1E3A8A',
                  margin: 0
                }}>
                  Select Period
                </h3>
                <div style={{ fontSize: '12px', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: '#DC2626', fontSize: '14px' }}>●</span>
                  <span>Indicates Mandatory Fields</span>
                </div>
              </div>

              {/* Form Grid matching Image 2: FROM DATE & TO DATE */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '24px',
                flexWrap: 'wrap',
                marginBottom: '28px',
                paddingBottom: '20px',
                borderBottom: viewStep === 'part1_statement' ? '1px solid #E2E8F0' : 'none'
              }}>
                
                {/* FROM DATE Group */}
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginBottom: '8px', letterSpacing: '0.3px' }}>
                    FROM DATE
                  </div>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    {/* Financial Year Dropdown */}
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '4px' }}>
                        Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>●</span>
                      </label>
                      <select
                        value={fromYear}
                        onChange={(e) => setFromYear(e.target.value)}
                        style={{
                          width: '130px',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none',
                          color: '#1E293B',
                          cursor: 'pointer'
                        }}
                      >
                        {FINANCIAL_YEARS.map(fy => (
                          <option key={`from-${fy}`} value={fy}>{fy}</option>
                        ))}
                      </select>
                    </div>

                    {/* Month Dropdown */}
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '4px' }}>
                        Month<span style={{ color: '#DC2626', marginLeft: '2px' }}>●</span>
                      </label>
                      <select
                        value={fromMonth}
                        onChange={(e) => setFromMonth(e.target.value)}
                        style={{
                          width: '130px',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none',
                          color: '#1E293B',
                          cursor: 'pointer'
                        }}
                      >
                        {MONTHS.map(m => (
                          <option key={`from-m-${m}`} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* TO DATE Group */}
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', marginBottom: '8px', letterSpacing: '0.3px' }}>
                    TO DATE
                  </div>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    {/* Financial Year Dropdown */}
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '4px' }}>
                        Financial Year<span style={{ color: '#DC2626', marginLeft: '2px' }}>●</span>
                      </label>
                      <select
                        value={toYear}
                        onChange={(e) => setToYear(e.target.value)}
                        style={{
                          width: '130px',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none',
                          color: '#1E293B',
                          cursor: 'pointer'
                        }}
                      >
                        {FINANCIAL_YEARS.map(fy => (
                          <option key={`to-${fy}`} value={fy}>{fy}</option>
                        ))}
                      </select>
                    </div>

                    {/* Month Dropdown */}
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#1E293B', marginBottom: '4px' }}>
                        Month<span style={{ color: '#DC2626', marginLeft: '2px' }}>●</span>
                      </label>
                      <select
                        value={toMonth}
                        onChange={(e) => setToMonth(e.target.value)}
                        style={{
                          width: '130px',
                          padding: '7px 10px',
                          fontSize: '13px',
                          border: '1px solid #CBD5E1',
                          borderRadius: '2px',
                          backgroundColor: '#FFFFFF',
                          outline: 'none',
                          color: '#1E293B',
                          cursor: 'pointer'
                        }}
                      >
                        {MONTHS.map(m => (
                          <option key={`to-m-${m}`} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* GO Button */}
                <button
                  type="button"
                  onClick={() => {
                    setViewStep('part1_statement');
                    showToast('Retrieved liability register details');
                  }}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '8px 26px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    letterSpacing: '0.4px',
                    marginBottom: '1px'
                  }}
                >
                  GO
                </button>

              </div>

              {/* ========================================================================= */}
              {/* IMAGE 3: STATEMENT TABLE (SHOWN AFTER CLICKING GO) */}
              {/* ========================================================================= */}
              {viewStep === 'part1_statement' && (
                <div>
                  {/* Headline */}
                  <div style={{
                    fontSize: '13px',
                    color: '#1E293B',
                    fontWeight: 500,
                    marginBottom: '16px'
                  }}>
                    Viewing details of electronic liability register for the tax period - {fromMonth.substring(0, 3)}-{fromYear.slice(-2)} to {toMonth.substring(0, 3)}-{toYear.slice(-2)}
                  </div>

                  {/* Multi-Header Table matching Image 3 Exactly */}
                  <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', marginBottom: '14px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#F8FAFC' }}>
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 8px', fontWeight: 700, textAlign: 'center', width: '45px' }}>
                            Sr. No.
                          </th>
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'center', width: '85px' }}>
                            Date
                          </th>
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'center', width: '130px' }}>
                            Reference No.
                          </th>
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'center', width: '110px' }}>
                            Ledger used for discharging liability
                          </th>
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'left', minWidth: '150px' }}>
                            Description
                          </th>
                          <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 8px', fontWeight: 700, textAlign: 'center', width: '95px' }}>
                            Transaction Type (Debit/Credit)
                          </th>
                          <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '7px', fontWeight: 700, textAlign: 'center', backgroundColor: '#F1F5F9' }}>
                            Amount debited / credited (₹)
                          </th>
                          <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '7px', fontWeight: 700, textAlign: 'center', backgroundColor: '#F1F5F9' }}>
                            Balance (₹)
                          </th>
                        </tr>
                        <tr style={{ backgroundColor: '#F8FAFC' }}>
                          {/* Amount debited / credited */}
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '95px' }}>Integrated tax (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '75px' }}>Central tax</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '75px' }}>State Tax</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '55px' }}>Cess</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '75px' }}>Total</th>

                          {/* Balance */}
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '95px' }}>Integrated tax (₹)</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '75px' }}>Central tax</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '75px' }}>State Tax</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '55px' }}>Cess</th>
                          <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '75px' }}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {liabilityRecords.map((r, idx) => {
                          const isDrilldown = r.amount.igst > 0;
                          return (
                            <tr key={`row-${r.srNo}`} style={{ backgroundColor: '#FFFFFF', textAlign: 'center' }}>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>{r.srNo}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>{r.date}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>{r.refNo}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>{r.ledgerUsed}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'left' }}>{r.description}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>{r.txnType}</td>
                              
                              {/* Amount debited / credited columns */}
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>
                                {isDrilldown ? (
                                  <span 
                                    onClick={() => setDrilldownRecord(r)}
                                    style={{ color: '#2563EB', cursor: 'pointer', textDecoration: 'none', fontWeight: 600 }}
                                    onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                                    title="Click to drilldown component breakdown"
                                  >
                                    {r.amount.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                  </span>
                                ) : (
                                  '0.00'
                                )}
                              </td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>{r.amount.cgst.toFixed(2)}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>{r.amount.sgst.toFixed(2)}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>{r.amount.cess.toFixed(2)}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right', fontWeight: 500 }}>
                                {r.amount.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </td>

                              {/* Balance columns */}
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right', color: r.balance.igst > 0 ? '#1E293B' : '#64748B' }}>
                                {r.balance.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>{r.balance.cgst.toFixed(2)}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>{r.balance.sgst.toFixed(2)}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>{r.balance.cess.toFixed(2)}</td>
                              <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right', fontWeight: 500 }}>
                                {r.balance.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </td>
                            </tr>
                          );
                        })}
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

                  {/* Pagination matching Image 3: « 1 2 3 4 5 6 » */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginBottom: '24px' }}>
                    <button
                      type="button"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      style={{
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#475569',
                        padding: '4px 10px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        borderRadius: '2px'
                      }}
                    >
                      &laquo;
                    </button>
                    {[1, 2, 3, 4, 5, 6].map(pg => (
                      <button
                        key={`page-${pg}`}
                        type="button"
                        onClick={() => setCurrentPage(pg)}
                        style={{
                          border: '1px solid #CBD5E1',
                          backgroundColor: currentPage === pg ? '#1F4788' : '#FFFFFF',
                          color: currentPage === pg ? '#FFFFFF' : '#1E293B',
                          padding: '4px 11px',
                          fontSize: '12px',
                          fontWeight: currentPage === pg ? 700 : 500,
                          cursor: 'pointer',
                          borderRadius: '2px'
                        }}
                      >
                        {pg}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setCurrentPage(Math.min(6, currentPage + 1))}
                      style={{
                        border: '1px solid #CBD5E1',
                        backgroundColor: '#FFFFFF',
                        color: '#475569',
                        padding: '4px 10px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        borderRadius: '2px'
                      }}
                    >
                      &raquo;
                    </button>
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
                        padding: '7px 22px',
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
                        padding: '7px 22px',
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

            {/* Cyan Header Banner */}
            <div style={{
              backgroundColor: '#00A3A6',
              color: '#FFFFFF',
              padding: '10px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontWeight: 700,
              fontSize: '14px',
              letterSpacing: '0.2px'
            }}>
              <span style={{ fontSize: '15px' }}>Electronic Liability Register (Part-II: Other than return related liabilities)</span>
              <span>{displayTradeName} {displayGstin}</span>
            </div>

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
