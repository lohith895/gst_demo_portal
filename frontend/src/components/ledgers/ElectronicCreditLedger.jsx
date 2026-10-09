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
  const displayTradeName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'BHUKYA NAVEEN KUMAR';
  const displayGstin = currentTaxpayer?.gstin || '36CBLPB4378Q1ZY';

  // Balances matching images:
  // CGST: 20,056.00, SGST: 34,542.00, Total: 54,598.00
  const itcBalance = {
    igst: 0.00,
    cgst: 20056.00,
    sgst: 34542.00,
    cess: 0.00,
    total: 54598.00
  };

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
      csvContent += `Sr. No.,Date,Reference No.,Tax Period,Description,Transaction Type,Credit/Debit IGST,Credit/Debit CGST,Credit/Debit SGST,Credit/Debit Cess,Credit/Debit Total,Balance IGST,Balance CGST,Balance SGST,Balance Cess,Balance Total\n`;
      csvContent += `1,-,-,-,Opening Balance,-,-,-,-,-,-,0.00,20056.00,34542.00,0.00,54598.00\n`;
      csvContent += `2,-,-,-,Closing Balance,-,-,-,-,-,-,0.00,20056.00,34542.00,0.00,54598.00\n`;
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
          .header { text-align: center; border-bottom: 2px solid #00A3A6; padding-bottom: 12px; margin-bottom: 16px; }
          .title { font-size: 18px; font-weight: bold; color: #00A3A6; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #CBD5E1; padding: 7px 9px; text-align: center; font-size: 11px; }
          th { background-color: #F1F5F9; font-weight: bold; }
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
              <th rowspan="2">Reference No.</th>
              <th rowspan="2">Tax Period</th>
              <th rowspan="2">Description</th>
              <th rowspan="2">Txn Type</th>
              <th colspan="5">Credit / Debit (₹)</th>
              <th colspan="5">Balance (₹)</th>
            </tr>
            <tr>
              <th>IGST</th><th>CGST</th><th>SGST</th><th>Cess</th><th>Total</th>
              <th>IGST</th><th>CGST</th><th>SGST</th><th>Cess</th><th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${type === 'credit' ? `
              <tr>
                <td>1</td><td>-</td><td>-</td><td>-</td><td>Opening Balance</td><td>-</td>
                <td>-</td><td>-</td><td>-</td><td>-</td><td>-</td>
                <td>0.00</td><td>20,056.00</td><td>34,542.00</td><td>0.00</td><td>54,598.00</td>
              </tr>
              <tr>
                <td>2</td><td>-</td><td>-</td><td>-</td><td>Closing Balance</td><td>-</td>
                <td>-</td><td>-</td><td>-</td><td>-</td><td>-</td>
                <td>0.00</td><td>20,056.00</td><td>34,542.00</td><td>0.00</td><td>54,598.00</td>
              </tr>
            ` : `
              <tr>
                <td colspan="10" style="text-align:center; padding: 25px; color: #64748B;">No records found</td>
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
                <span style={{ color: '#2563EB', cursor: 'pointer' }}>Services</span>
                <span style={{ color: '#94A3B8', margin: '0 5px' }}>&rsaquo;</span>
                <span style={{ color: '#2563EB', cursor: 'pointer' }}>Ledger</span>
                <span style={{ color: '#94A3B8', margin: '0 5px' }}>&rsaquo;</span>
                <span style={{ color: '#1E293B', fontWeight: 600 }}>Electronic Credit Ledger</span>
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
              <span style={{ fontSize: '15px' }}>Electronic Credit Ledger</span>
              <span>{displayTradeName} {displayGstin}</span>
            </div>

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 28px',
              minHeight: '420px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              
              {/* Summary Metadata Row: Financial Year | Month | ITC Balance */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1.2fr 1.2fr 2fr',
                gap: '20px',
                paddingBottom: '20px',
                borderBottom: '1px solid #E2E8F0',
                marginBottom: '26px'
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
                    ITC Balance As On Date : 09-10-2026
                  </div>
                  <div style={{ fontSize: '14px', color: '#1E293B', fontWeight: 500 }}>
                    54,598.00
                  </div>
                </div>
              </div>

              {/* Numbered Clickable Action Links */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '6px' }}>
                
                {/* 1. Electronic Credit Ledger */}
                <div>
                  <span 
                    onClick={() => setViewStep('period_select')}
                    style={{
                      color: '#1D4ED8',
                      fontSize: '14px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textDecoration: 'none'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                  >
                    1. Electronic Credit Ledger
                  </span>
                </div>

                {/* 2. Provisional Credit Balance : 0.00 */}
                <div>
                  <span 
                    onClick={() => setViewStep('provisional_credit')}
                    style={{
                      color: '#1D4ED8',
                      fontSize: '14px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textDecoration: 'none'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                  >
                    2. Provisional Credit Balance : 0.00
                  </span>
                </div>

                {/* 3. Blocked Credit Balance : 0.00 */}
                <div>
                  <span 
                    onClick={() => setViewStep('blocked_credit')}
                    style={{
                      color: '#1D4ED8',
                      fontSize: '14px',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textDecoration: 'none'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
                  >
                    3. Blocked Credit Balance : 0.00
                  </span>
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
              <span style={{ fontSize: '15px' }}>Electronic Credit Ledger</span>
              <span>{displayTradeName} {displayGstin}</span>
            </div>

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '30px 32px',
              minHeight: '400px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}>
              <div>
                {/* Title */}
                <h3 style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#1E3A8A',
                  marginBottom: '24px'
                }}>
                  Select Period
                </h3>

                {/* Period Select Row with From, To & GO Button */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '24px',
                  flexWrap: 'wrap',
                  marginBottom: '20px'
                }}>
                  {/* From Date Input with GstDatePicker */}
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
                        value={fromDate}
                        onChange={setFromDate}
                        width="210px"
                      />
                    </div>
                  </div>

                  {/* To Date Input with GstDatePicker */}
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
                        value={toDate}
                        onChange={setToDate}
                        width="210px"
                      />
                    </div>
                  </div>

                  {/* GO Button */}
                  <button
                    type="button"
                    onClick={() => setViewStep('statement')}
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
              </div>

              {/* Bottom Right: BACK Button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '60px' }}>
                <button
                  type="button"
                  onClick={() => setViewStep('overview')}
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: '#204982',
                    border: '1px solid #204982',
                    padding: '6px 24px',
                    fontSize: '13px',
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

        {/* ========================================================================= */}
        {/* VIEW STEP 3: IMAGE 3 - STATEMENT TABLE SCREEN */}
        {/* ========================================================================= */}
        {viewStep === 'statement' && (
          <div>
            {/* Cyan Header Banner matching Image 3 */}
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
              <span style={{ fontSize: '15px' }}>Electronic Credit Ledger</span>
              <span>{displayTradeName} {displayGstin}</span>
            </div>

            {/* White Body Container */}
            <div style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderTop: 'none',
              padding: '24px 28px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              {/* Title */}
              <h3 style={{
                fontSize: '15px',
                fontWeight: 700,
                color: '#1E3A8A',
                marginBottom: '20px'
              }}>
                Select Period
              </h3>

              {/* Period Select Row with From, To & GO Button */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '24px',
                flexWrap: 'wrap',
                marginBottom: '24px'
              }}>
                {/* From Date Input with GstDatePicker */}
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
                      value={fromDate}
                      onChange={setFromDate}
                      width="210px"
                    />
                  </div>
                </div>

                {/* To Date Input with GstDatePicker */}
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
                      value={toDate}
                      onChange={setToDate}
                      width="210px"
                    />
                  </div>
                </div>

                {/* GO Button */}
                <button
                  type="button"
                  onClick={() => showToast('Statement updated')}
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

              {/* Viewing Statement Text */}
              <div style={{
                fontSize: '13px',
                color: '#334155',
                marginBottom: '16px',
                fontWeight: 500
              }}>
                Viewing Electronic Credit ledger details from {fromDate} to {toDate}
              </div>

              {/* Multi-header Table matching Image 3 Exactly */}
              <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', marginBottom: '25px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F8FAFC' }}>
                      <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 8px', fontWeight: 700, textAlign: 'center', width: '45px' }}>
                        Sr. No.
                      </th>
                      <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'center', width: '70px' }}>
                        Date
                      </th>
                      <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'center', width: '90px' }}>
                        Reference No.
                      </th>
                      <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 8px', fontWeight: 700, textAlign: 'center', width: '85px' }}>
                        Tax Period,if any
                      </th>
                      <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 10px', fontWeight: 700, textAlign: 'left', minWidth: '120px' }}>
                        Description
                      </th>
                      <th rowSpan={2} style={{ border: '1px solid #CBD5E1', padding: '9px 8px', fontWeight: 700, textAlign: 'center', width: '95px' }}>
                        Transaction Type (Debit/Credit)
                      </th>
                      <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '7px', fontWeight: 700, textAlign: 'center', backgroundColor: '#F1F5F9' }}>
                        Credit / Debit (₹)
                      </th>
                      <th colSpan={5} style={{ border: '1px solid #CBD5E1', padding: '7px', fontWeight: 700, textAlign: 'center', backgroundColor: '#F1F5F9' }}>
                        Balance (₹)
                      </th>
                    </tr>
                    <tr style={{ backgroundColor: '#F8FAFC' }}>
                      {/* Under Credit / Debit */}
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '85px' }}>Integrated tax (₹)</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '75px' }}>Central tax</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '75px' }}>State Tax</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '60px' }}>Cess</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '70px' }}>Total</th>

                      {/* Under Balance */}
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '85px' }}>Integrated tax (₹)</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '80px' }}>Central tax</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '80px' }}>State Tax</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '60px' }}>Cess</th>
                      <th style={{ border: '1px solid #CBD5E1', padding: '7px 6px', fontWeight: 700, textAlign: 'center', width: '80px' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Row 1: Opening Balance matching Image 3 */}
                    <tr style={{ backgroundColor: '#FFFFFF', textAlign: 'center' }}>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>1</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'left' }}>
                        <div>Opening</div>
                        <div>Balance</div>
                      </td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>0.00</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>20,056.00</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>34,542.00</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>0.00</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right', fontWeight: 600 }}>54,598.00</td>
                    </tr>

                    {/* Row 2: Closing Balance matching Image 3 */}
                    <tr style={{ backgroundColor: '#FFFFFF', textAlign: 'center' }}>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>2</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 10px', textAlign: 'left' }}>
                        <div>Closing</div>
                        <div>Balance</div>
                      </td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px' }}>-</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>0.00</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>20,056.00</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>34,542.00</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right' }}>0.00</td>
                      <td style={{ border: '1px solid #CBD5E1', padding: '10px 8px', textAlign: 'right', fontWeight: 600 }}>54,598.00</td>
                    </tr>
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
                  onClick={() => exportPdf('Electronic Credit Ledger Statement', 'credit')}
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
                  onClick={() => exportExcel('Electronic Credit Ledger Statement', 'credit')}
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

            {/* Cyan Header Banner matching Image 4 */}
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
              <span style={{ fontSize: '15px' }}>Provisional Credit Balance</span>
              <span>{displayTradeName} {displayGstin}</span>
            </div>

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

            {/* Cyan Header Banner matching Image 5 */}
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
              <span style={{ fontSize: '15px' }}>Blocked Credit Balance</span>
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
