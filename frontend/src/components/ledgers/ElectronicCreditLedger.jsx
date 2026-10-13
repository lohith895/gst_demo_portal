import React, { useState } from 'react';
import { Globe, Download } from 'lucide-react';
import GstDatePicker from '../common/GstDatePicker';

export default function ElectronicCreditLedger({ currentTaxpayer, onNavigate, onBack }) {
  // viewStep:
  // - 'overview' (Image 1: Summary with 3 clickable numbered links)
  // - 'period_select' (Image 2: Select Period with From/To & GO)
  // - 'statement' (Image 3: Statement table with Opening & Closing balance)
  // - 'provisional_credit' (Image 4: Provisional Credit Balance table)
  // - 'blocked_credit' (Image 5: Blocked Credit Balance screen)
  const [viewStep, setViewStep] = useState('overview');

  // Date states for period selection
  const [fromDate, setFromDate] = useState('01/10/2026');
  const [toDate, setToDate] = useState('09/10/2026');

  // Date states for blocked credit period selection
  const [blockedFromDate, setBlockedFromDate] = useState('01/10/2026');
  const [blockedToDate, setBlockedToDate] = useState('09/10/2026');
  const [blockedHasSearched, setBlockedHasSearched] = useState(false);
  const [recordsPerPage, setRecordsPerPage] = useState('10');

  const [toastMessage, setToastMessage] = useState('');

  // Taxpayer details
  const displayTradeName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const displayGstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';

  // Balances matching images:
  // CGST: 20,056.00, SGST: 34,542.00, Total: 54,598.00
  const itcBalance = {
    igst: 0.00,
    cgst: 20056.00,
    sgst: 34542.00,
    cess: 0.00,
    total: 54598.00
  };

  // Sample transactions between Opening and Closing balance matching Cash Ledger pattern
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
      desc: 'ITC credited from GSTR-2B / Returns',
      type: 'Credit',
      igst: '0.00',
      cgst: '20,056.00',
      sgst: '34,542.00',
      cess: '0.00',
      total: '54,598.00',
      balIgst: '0.00',
      balCgst: '20,056.00',
      balSgst: '34,542.00',
      balCess: '0.00',
      balTotal: '54,598.00',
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
      cgst: '0.00',
      sgst: '0.00',
      cess: '0.00',
      total: '0.00',
      balIgst: '0.00',
      balCgst: '20,056.00',
      balSgst: '34,542.00',
      balCess: '0.00',
      balTotal: '54,598.00'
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
      balCgst: '20,056.00',
      balSgst: '34,542.00',
      balCess: '0.00',
      balTotal: '54,598.00'
    }
  ];

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // Export to Excel / CSV
  const exportExcel = (title, type = 'credit') => {
    let csvContent = `data:text/csv;charset=utf-8,`;
    csvContent += `Goods and Services Tax - ${title}\n`;
    csvContent += `GSTIN: ${displayGstin}\n`;
    csvContent += `Taxpayer Name: ${displayTradeName}\n`;
    
    if (type === 'credit') {
      csvContent += `Statement Period: ${fromDate} to ${toDate}\n\n`;
      csvContent += `Sr. No.,Date,Time,Reporting Date,Reference No.,Tax Period,Description,Transaction Type,Amount Debited/Credited - Integrated Tax (₹),Amount Debited/Credited - Central Tax (₹),Amount Debited/Credited - State Tax (₹),Amount Debited/Credited - Cess (₹),Amount Debited/Credited - Total (₹),Balance - Integrated Tax (₹),Balance - Central Tax (₹),Balance - State Tax (₹),Balance - Cess (₹),Balance - Total (₹)\n`;
      statementRows.forEach(r => {
        csvContent += `${r.srNo},"${r.date}","${r.time}","${r.bankDate}","${r.refNo}","${r.period}","${r.desc}","${r.type}","${r.igst}","${r.cgst}","${r.sgst}","${r.cess}","${r.total}","${r.balIgst}","${r.balCgst}","${r.balSgst}","${r.balCess}","${r.balTotal}"\n`;
      });
    } else if (type === 'provisional') {
      csvContent += `Provisional Credit Balance Details\n\n`;
      csvContent += `Sr. No.,Tax Period,Integrated Tax,Central Tax,State Tax,Cess,Total\n`;
      csvContent += `1,-,0.00,0.00,0.00,0.00,0.00\n`;
    } else {
      csvContent += `Blocked Credit Balance Details\n`;
      csvContent += `Statement Period: ${blockedFromDate} to ${blockedToDate}\n\n`;
      csvContent += `Date,Reference No.,Block/Unblock,Integrated tax(₹),Central tax(₹),State/UT tax(₹),Cess(₹),Blocked / Unblocked by,Reason,Attachments\n`;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${title.replace(/\s+/g, '_')}_${displayGstin}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Excel file downloaded successfully');
  };

  // Export to PDF
  const exportPdf = (title, type = 'credit') => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow popups to view PDF.');
      return;
    }

    const contentHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${title} - ${displayGstin}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 25px; color: #1E293B; font-size: 12px; }
          .header { text-align: center; border-bottom: 2px solid #00A99D; padding-bottom: 12px; margin-bottom: 16px; }
          .title { font-size: 18px; font-weight: bold; color: #00A99D; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
          th, td { border: 1px solid #CBD5E1; padding: 6px 7px; text-align: center; }
          th { background-color: #F8FAFC; font-weight: bold; }
          .footer { margin-top: 30px; font-size: 11px; text-align: right; color: #64748B; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">Goods and Services Tax Network</div>
          <div style="font-size: 14px; font-weight: 600; margin-top: 4px;">${title}</div>
        </div>
        <div class="meta-grid">
          <div><strong>GSTIN:</strong> ${displayGstin}</div>
          <div><strong>Legal Name:</strong> ${displayTradeName}</div>
          <div><strong>Statement Period:</strong> ${type === 'blocked' ? `${blockedFromDate} to ${blockedToDate}` : `${fromDate} to ${toDate}`}</div>
          <div><strong>Date of Generation:</strong> ${new Date().toLocaleDateString('en-GB')}</div>
        </div>
        <table>
          <thead>
            <tr>
              <th rowspan="2">Sr. No.</th>
              <th rowspan="2">Date</th>
              <th rowspan="2">Time</th>
              <th rowspan="2">Reporting Date</th>
              <th rowspan="2">Reference No.</th>
              <th rowspan="2">Tax Period</th>
              <th rowspan="2">Description</th>
              <th rowspan="2">Txn Type</th>
              <th colspan="5">Credit / Debit (₹)</th>
              <th colspan="5">Balance (₹)</th>
            </tr>
            <tr>
              <th>Integrated Tax</th><th>Central Tax</th><th>State Tax</th><th>Cess</th><th>Total</th>
              <th>Integrated Tax</th><th>Central Tax</th><th>State Tax</th><th>Cess</th><th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${type === 'credit' ? statementRows.map(r => `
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
            `).join('') : `
              <tr>
                <td colspan="18" style="text-align:center; padding: 25px; color: #64748B;">No records found</td>
              </tr>
            `}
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
          onClick={() => showToast('Electronic Credit Ledger reflects Input Tax Credit (ITC) credited and utilized towards liabilities.')}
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

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 20px' }}>
        
        {/* ========================================================================= */}
        {/* VIEW STEP 1: IMAGE 1 - OVERVIEW SCREEN */}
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
                <span style={{ color: '#334155' }}>Electronic Credit Ledger</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#1E293B', fontSize: '13px' }}>
                <Globe size={15} color="#475569" />
                <span>English</span>
              </div>
            </div>

            {/* Standard Teal Header Banner */}
            {renderTealHeader('Electronic Credit Ledger')}

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 30px 45px 30px',
              minHeight: '420px',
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
                    ITC balance as on date :- 12-10-2026
                  </div>
                  <div style={{ fontSize: '14px', color: '#1E293B' }}>
                    {itcBalance.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>

              {/* Blue Bullet Navigation Links matching Screenshot */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                
                {/* Link 1: Electronic Credit Ledger */}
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
                  <span>Electronic Credit Ledger</span>
                </div>

                {/* Link 2: Provisional Credit Balance */}
                <div 
                  onClick={() => setViewStep('provisional_credit')}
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
                  <span>Provisional Credit Balance : 0.00</span>
                </div>

                {/* Link 3: Blocked Credit Balance */}
                <div 
                  onClick={() => setViewStep('blocked_credit')}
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
                  <span>Blocked Credit Balance : 0.00</span>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW STEP 2: IMAGE 2 - PERIOD SELECTION SCREEN */}
        {/* ========================================================================= */}
        {viewStep === 'period_select' && (
          <div>
            {/* Standard Teal Header Banner */}
            {renderTealHeader('Electronic Credit Ledger')}

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 30px 50px 30px',
              minHeight: '440px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                {/* Header Row */}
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

                {/* Period Select Row with From, To & GO Button */}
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
              </div>

              {/* Bottom Right: BACK Button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '40px' }}>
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

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW STEP 3: IMAGE 3 - STATEMENT TABLE SCREEN */}
        {/* ========================================================================= */}
        {viewStep === 'statement' && (
          <div>
            {/* Standard Teal Header Banner */}
            {renderTealHeader('Electronic Credit Ledger')}

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 30px 50px 30px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              {/* Header Row */}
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

              {/* Period Select Row with From, To & GO Button */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '24px',
                flexWrap: 'wrap',
                marginBottom: '24px'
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
                    onClick={() => showToast('Electronic Credit Ledger statement updated')}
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

              {/* Viewing Statement Text */}
              <div style={{
                fontSize: '13px',
                color: '#334155',
                marginBottom: '16px',
                fontWeight: 500
              }}>
                Viewing Electronic Credit ledger details from {fromDate} to {toDate}
              </div>

              {/* 18-Column Multi-header Statement Table matching Cash Ledger */}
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
                          onClick={() => row.isBlueBalance && showToast(`ITC Credit Ref: ${row.refNo} | Central Tax: ₹${row.balCgst}`)}
                          style={{ 
                            border: '1px solid #CBD5E1', 
                            padding: '10px 8px', 
                            textAlign: 'center', 
                            color: row.isBlueBalance ? '#2563EB' : '#1E293B',
                            fontWeight: row.isBlueBalance ? 600 : 'normal',
                            cursor: row.isBlueBalance ? 'pointer' : 'default'
                          }}
                          title={row.isBlueBalance ? `View details for ₹${row.balCgst}` : undefined}
                        >
                          {row.balCgst}
                        </td>
                        <td 
                          onClick={() => row.isBlueBalance && showToast(`ITC Credit Ref: ${row.refNo} | State Tax: ₹${row.balSgst}`)}
                          style={{ 
                            border: '1px solid #CBD5E1', 
                            padding: '10px 8px', 
                            textAlign: 'center', 
                            color: row.isBlueBalance ? '#2563EB' : '#1E293B',
                            fontWeight: row.isBlueBalance ? 600 : 'normal',
                            cursor: row.isBlueBalance ? 'pointer' : 'default'
                          }}
                          title={row.isBlueBalance ? `View details for ₹${row.balSgst}` : undefined}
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

              {/* Bottom Buttons Row: BACK | SAVE AS PDF | SAVE AS EXCEL */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                marginTop: '30px'
              }}>
                {/* BACK */}
                <button
                  type="button"
                  onClick={() => setViewStep('period_select')}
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

                {/* SAVE AS PDF */}
                <button
                  type="button"
                  onClick={() => exportPdf('Electronic Credit Ledger Statement', 'credit')}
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
                  onClick={() => exportExcel('Electronic Credit Ledger Statement', 'credit')}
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
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW STEP 4: IMAGE 4 - PROVISIONAL CREDIT BALANCE SCREEN */}
        {/* ========================================================================= */}
        {viewStep === 'provisional_credit' && (
          <div>
            {/* Breadcrumb matching Image 4 */}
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
                <span style={{ color: '#1E293B', fontWeight: 600 }}>Provisional Credit Balance</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#1E293B' }}>
                <Globe size={14} />
                <span>English</span>
              </div>
            </div>

            {/* Standard Teal Header Banner */}
            {renderTealHeader('Provisional Credit Balance')}

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 28px',
              minHeight: '380px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                {/* Viewing text */}
                <div style={{
                  fontSize: '13.5px',
                  color: '#1E293B',
                  marginBottom: '18px',
                  fontWeight: 500
                }}>
                  Viewing Provisional Credit Balance details
                </div>

                {/* Table matching Image 4 */}
                <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', marginBottom: '25px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#F8FAFC' }}>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 12px', fontWeight: 700, textAlign: 'center', width: '90px' }}>
                          Sr. No.
                        </th>
                        <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 16px', fontWeight: 700, textAlign: 'center', width: '220px' }}>
                          Tax Period,if any
                        </th>
                        <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '8px', fontWeight: 700, textAlign: 'center', backgroundColor: '#F1F5F9' }}>
                          Amount of provisional credit balance (₹)
                        </th>
                      </tr>
                      <tr style={{ backgroundColor: '#F8FAFC' }}>
                        <th style={{ border: '1px solid #CBD5E1', padding: '8px 10px', fontWeight: 700, textAlign: 'center' }}>Integrated tax (₹)</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '8px 10px', fontWeight: 700, textAlign: 'center' }}>Central tax</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '8px 10px', fontWeight: 700, textAlign: 'center' }}>State Tax</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '8px 10px', fontWeight: 700, textAlign: 'center' }}>Cess</th>
                        <th style={{ border: '1px solid #CBD5E1', padding: '8px 10px', fontWeight: 700, textAlign: 'center' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {/* Empty row as shown in Image 4 */}
                      <tr style={{ height: '40px', backgroundColor: '#FFFFFF' }}>
                        <td style={{ border: '1px solid #CBD5E1' }}></td>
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

              {/* Bottom Buttons: BACK | SAVE AS PDF | SAVE AS EXCEL */}
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '12px',
                marginTop: '40px'
              }}>
                {/* BACK */}
                <button
                  type="button"
                  onClick={() => setViewStep('overview')}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#204982',
                    border: '1px solid #204982',
                    padding: '7px 22px',
                    fontSize: '13px',
                    fontWeight: 600,
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                >
                  BACK
                </button>

                {/* SAVE AS PDF */}
                <button
                  type="button"
                  onClick={() => exportPdf('Provisional Credit Balance Details', 'provisional')}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '7px 22px',
                    fontSize: '13px',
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
                  onClick={() => exportExcel('Provisional Credit Balance Details', 'provisional')}
                  style={{
                    backgroundColor: '#204982',
                    color: '#FFFFFF',
                    border: 'none',
                    padding: '7px 22px',
                    fontSize: '13px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: 'pointer',
                    letterSpacing: '0.4px'
                  }}
                >
                  SAVE AS EXCEL
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW STEP 5: IMAGE 5 - BLOCKED CREDIT BALANCE SCREEN */}
        {/* ========================================================================= */}
        {viewStep === 'blocked_credit' && (
          <div>
            {/* Breadcrumb matching Image 5 */}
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
                <span style={{ color: '#1E293B', fontWeight: 600 }}>Blocked Credit Balance</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#1E293B' }}>
                <Globe size={14} />
                <span>English</span>
              </div>
            </div>

            {/* Standard Teal Header Banner */}
            {renderTealHeader('Blocked Credit Balance')}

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
                {/* Blocked Credit Balance Summary Row matching Image 5 */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '24px',
                  fontSize: '13.5px',
                  color: '#0F172A',
                  fontWeight: 700,
                  marginBottom: '24px',
                  flexWrap: 'wrap'
                }}>
                  <span>Blocked Credit Balance</span>
                  <span>IGST:₹0.00</span>
                  <span>CGST:₹0.00</span>
                  <span>SGST/UTGST:₹0.00</span>
                  <span>CESS:₹0.00</span>
                  <span>TOTAL:₹0.00</span>
                </div>

                {/* Subtitle */}
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#1E3A8A',
                  marginBottom: '18px'
                }}>
                  Select Period
                </h3>

                {/* Date Selection Row */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '24px',
                  flexWrap: 'wrap',
                  marginBottom: '26px'
                }}>
                  {/* From Date */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      backgroundColor: '#F1F5F9',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      padding: '7px 14px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#475569',
                      borderTopLeftRadius: '2px',
                      borderBottomLeftRadius: '2px'
                    }}>
                      From
                    </div>
                    <div style={{ marginLeft: '-8px' }}>
                      <GstDatePicker
                        value={blockedFromDate}
                        onChange={setBlockedFromDate}
                        width="210px"
                      />
                    </div>
                  </div>

                  {/* To Date */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      backgroundColor: '#F1F5F9',
                      border: '1px solid #CBD5E1',
                      borderRight: 'none',
                      padding: '7px 14px',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#475569',
                      borderTopLeftRadius: '2px',
                      borderBottomLeftRadius: '2px'
                    }}>
                      To
                    </div>
                    <div style={{ marginLeft: '-8px' }}>
                      <GstDatePicker
                        value={blockedToDate}
                        onChange={setBlockedToDate}
                        width="210px"
                      />
                    </div>
                  </div>

                  {/* GO Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setBlockedHasSearched(true);
                      showToast('Blocked credit details retrieved');
                    }}
                    style={{
                      backgroundColor: '#204982',
                      color: '#FFFFFF',
                      border: 'none',
                      padding: '7px 24px',
                      fontSize: '13px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: 'pointer',
                      letterSpacing: '0.4px'
                    }}
                  >
                    GO
                  </button>
                </div>

                {/* IMAGE 2: Shown when GO is clicked */}
                {blockedHasSearched && (
                  <div>
                    {/* Header bar above table: History of last records & Records Per Page */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px'
                    }}>
                      <div style={{
                        fontSize: '13.5px',
                        fontWeight: 700,
                        color: '#1E293B'
                      }}>
                        History of last records
                      </div>

                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#1E293B'
                      }}>
                        <span>Records Per Page:</span>
                        <select
                          value={recordsPerPage}
                          onChange={(e) => setRecordsPerPage(e.target.value)}
                          style={{
                            border: '1px solid #CBD5E1',
                            borderRadius: '2px',
                            padding: '3px 6px',
                            fontSize: '12px',
                            color: '#1E293B',
                            backgroundColor: '#FFFFFF',
                            outline: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="10">10</option>
                          <option value="20">20</option>
                          <option value="50">50</option>
                          <option value="100">100</option>
                        </select>
                      </div>
                    </div>

                    {/* Table matching Image 2 Exactly */}
                    <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', marginBottom: '30px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                        <thead>
                          <tr style={{ backgroundColor: '#F8FAFC' }}>
                            <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'center', width: '85px' }}>
                              Date
                            </th>
                            <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 12px', fontWeight: 700, textAlign: 'center', width: '110px' }}>
                              Reference No.
                            </th>
                            <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'center', width: '120px' }}>
                              Block/Unblock
                            </th>
                            <th colSpan={4} style={{ border: '1px solid #CBD5E1', padding: '7px', fontWeight: 700, textAlign: 'center', backgroundColor: '#F1F5F9' }}>
                              Amount of blocked/unblocked credit
                            </th>
                            <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 12px', fontWeight: 700, textAlign: 'center', width: '130px' }}>
                              Blocked / Unblocked by
                            </th>
                            <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 12px', fontWeight: 700, textAlign: 'center', width: '100px' }}>
                              Reason
                            </th>
                            <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 12px', fontWeight: 700, textAlign: 'center', width: '110px' }}>
                              Attachments
                            </th>
                          </tr>
                          <tr style={{ backgroundColor: '#F8FAFC' }}>
                            <th style={{ border: '1px solid #CBD5E1', padding: '7px 8px', fontWeight: 700, textAlign: 'center', width: '110px' }}>
                              Integrated tax(₹)
                            </th>
                            <th style={{ border: '1px solid #CBD5E1', padding: '7px 8px', fontWeight: 700, textAlign: 'center', width: '100px' }}>
                              Central tax(₹)
                            </th>
                            <th style={{ border: '1px solid #CBD5E1', padding: '7px 8px', fontWeight: 700, textAlign: 'center', width: '100px' }}>
                              State/UT tax(₹)
                            </th>
                            <th style={{ border: '1px solid #CBD5E1', padding: '7px 8px', fontWeight: 700, textAlign: 'center', width: '80px' }}>
                              Cess(₹)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Empty row matching Image 2 */}
                          <tr style={{ height: '42px', backgroundColor: '#FFFFFF' }}>
                            <td style={{ border: '1px solid #CBD5E1' }}></td>
                            <td style={{ border: '1px solid #CBD5E1' }}></td>
                            <td style={{ border: '1px solid #CBD5E1' }}></td>
                            <td style={{ border: '1px solid #CBD5E1' }}></td>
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

                    {/* Action buttons matching Image 2: BACK | DOWNLOAD(PDF) | DOWNLOAD(CSV) */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                      gap: '12px',
                      marginTop: '30px'
                    }}>
                      {/* BACK */}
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

                      {/* DOWNLOAD(PDF) */}
                      <button
                        type="button"
                        onClick={() => exportPdf('Blocked Credit Balance Details', 'blocked')}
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
                        DOWNLOAD(PDF)
                      </button>

                      {/* DOWNLOAD(CSV) */}
                      <button
                        type="button"
                        onClick={() => exportExcel('Blocked Credit Balance Details', 'blocked')}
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
                        DOWNLOAD(CSV)
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}


      </div>
    </div>
  );
}
