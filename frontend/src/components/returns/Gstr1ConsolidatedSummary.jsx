import React, { useState, useEffect } from 'react';
import { RotateCw, CheckCircle, AlertCircle, FileText, Download, X, ShieldCheck, Key, Send } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../../services/api';
import { markMonthAsFiled, getMonthArn } from '../../services/returnsFilingState';

export default function Gstr1ConsolidatedSummary({
  currentTaxpayer,
  gstin,
  period = 'October',
  financialYear = '2026-27',
  onBack,
  onFileSuccess,
  userInvoices = [],
  b2clInvoices = [],
  exportInvoices = [],
  b2csRecords = [],
  cdnrNotes = [],
  cdnurNotes = [],
  advanceTaxRecords = [],
  advanceAdjustments = [],
  hsnRecords = [],
  totalDocRows = 0,
  nilValues = null
}) {
  const [currentStep, setCurrentStep] = useState('summary'); // 'summary' | 'declaration'
  const [isExpanded, setIsExpanded] = useState(true);
  const [allExpanded, setAllExpanded] = useState(true);
  const [isValidating, setIsValidating] = useState(false);
  const [isValidated, setIsValidated] = useState(true);
  const [declarationChecked, setDeclarationChecked] = useState(false);
  const [authSignatory, setAuthSignatory] = useState('RAMA RAO (DIRECTOR)');
  
  // DSC Modal State
  const [showDscModal, setShowDscModal] = useState(false);
  const [isSigningDsc, setIsSigningDsc] = useState(false);
  const [dscPin, setDscPin] = useState('123456');

  // OTP Modal State (EVC)
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpValue, setOtpValue] = useState('123456'); // pre-filled dummy OTP for fast testing
  const [otpError, setOtpError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  
  // Success Modal State
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [generatedArn, setGeneratedArn] = useState('');
  const [filingMode, setFilingMode] = useState('EVC'); // 'DSC' | 'EVC'
  const [filingTimestamp, setFilingTimestamp] = useState('');

  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';
  const tradeName = currentTaxpayer?.tradeName || currentTaxpayer?.legalName || 'GNCS PRIVATE LIMITED';

  // --- Dynamic calculations from actual records ---
  const b2bRegular = userInvoices.filter(i => !i.reverseCharge && !i.deemedExports && !i.sezSuppliesWithPayment && !i.sezWithoutPayment);
  const b2bRevCharge = userInvoices.filter(i => Boolean(i.reverseCharge));
  const sezWp = userInvoices.filter(i => Boolean(i.sezSuppliesWithPayment));
  const sezWop = userInvoices.filter(i => Boolean(i.sezWithoutPayment));
  const deemedExp = userInvoices.filter(i => Boolean(i.deemedExports));

  const sumValues = (list) => {
    return list.reduce((acc, inv) => {
      acc.count += 1;
      acc.value += (Number(inv.taxableValue || inv.totalInvoiceValue || inv.totalValue || 0));
      acc.igst += (Number(inv.igst || 0));
      acc.cgst += (Number(inv.cgst || 0));
      acc.sgst += (Number(inv.sgst || 0));
      acc.cess += (Number(inv.cess || 0));
      return acc;
    }, { count: 0, value: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 });
  };

  const b2bRegTotals = sumValues(b2bRegular);
  const b2bRevTotals = sumValues(b2bRevCharge);
  const b2clTotals = sumValues(b2clInvoices);
  const expTotals = sumValues(exportInvoices);
  const sezWpTotals = sumValues(sezWp);
  const sezWopTotals = sumValues(sezWop);
  const deTotals = sumValues(deemedExp);
  const b2csTotals = sumValues(b2csRecords);
  const cdnrTotals = sumValues(cdnrNotes);
  const cdnurTotals = sumValues(cdnurNotes);
  const atTotals = sumValues(advanceTaxRecords);
  const atAdjTotals = sumValues(advanceAdjustments);

  // Total Liability calculation (Outward supplies other than reverse charge)
  // Sum of 4A (Regular) + 5 (B2CL) + 6A (EXP) + 6B (SEZWP) + 6C (DE) + 7 (B2CS) + 9B (CDNR/CDNUR) + 11A - 11B
  const totalLiabilityValue = b2bRegTotals.value + b2clTotals.value + expTotals.value + sezWpTotals.value + deTotals.value + b2csTotals.value;
  const totalLiabilityIgst = b2bRegTotals.igst + b2clTotals.igst + expTotals.igst + sezWpTotals.igst + deTotals.igst + b2csTotals.igst;
  const totalLiabilityCgst = b2bRegTotals.cgst + b2clTotals.cgst + expTotals.cgst + sezWpTotals.cgst + deTotals.cgst + b2csTotals.cgst;
  const totalLiabilitySgst = b2bRegTotals.sgst + b2clTotals.sgst + expTotals.sgst + sezWpTotals.sgst + deTotals.sgst + b2csTotals.sgst;
  const totalLiabilityCess = b2bRegTotals.cess + b2clTotals.cess + expTotals.cess + sezWpTotals.cess + deTotals.cess + b2csTotals.cess;

  const fmt = (num) => {
    return Number(num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Gray disabled cell styling matching screenshot
  const grayCellStyle = {
    backgroundColor: '#cbd5e1',
    border: '1px solid #94a3b8'
  };

  const normalCellStyle = {
    padding: '6px 10px',
    textAlign: 'right',
    border: '1px solid #cbd5e1',
    fontSize: '11.5px',
    color: '#1e293b'
  };

  const handleValidateDocuments = () => {
    setIsValidating(true);
    setTimeout(() => {
      setIsValidating(false);
      setIsValidated(true);
    }, 400);
  };

  // Download GSTR-1 Summary PDF
  const downloadGstr1SummaryPdf = () => {
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 12;
      let y = 14;

      // Header banner matching GST Portal theme
      doc.setFillColor(32, 73, 130);
      doc.rect(0, 0, pageWidth, 18, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('FORM GSTR-1 SUMMARY', pageWidth / 2, 8, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Details of outward supplies of goods or services', pageWidth / 2, 13.5, { align: 'center' });

      // Taxpayer details
      y = 25;
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(`GSTIN: ${gstin || '27AABCA1234F1Z8'}`, margin, y);
      doc.text(`Financial Year: ${financialYear || '2026-27'}`, pageWidth - margin, y, { align: 'right' });
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.text(`Legal Name: ${legalName}`, margin, y);
      doc.text(`Tax Period: ${period || 'October'}`, pageWidth - margin, y, { align: 'right' });
      y += 5;
      doc.text(`Trade Name: ${tradeName}`, margin, y);
      doc.text(`Status: Ready for Filing`, pageWidth - margin, y, { align: 'right' });
      y += 8;

      // Table Header
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, pageWidth - (margin * 2), 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('Table Description', margin + 3, y + 4.5);
      doc.text('Taxable Value (₹)', pageWidth - margin - 70, y + 4.5, { align: 'right' });
      doc.text('Total Tax (₹)', pageWidth - margin - 3, y + 4.5, { align: 'right' });
      y += 8;

      const rows = [
        { desc: '4A, 4B, 6B, 6C - B2B Invoices', val: b2bRegTotals.value, tax: b2bRegTotals.igst + b2bRegTotals.cgst + b2bRegTotals.sgst + b2bRegTotals.cess },
        { desc: '5A, 5B - Large B2C Invoices (B2CL)', val: b2clTotals.value, tax: b2clTotals.igst + b2clTotals.cess },
        { desc: '6A - Exports Invoices (EXP)', val: expTotals.value, tax: expTotals.igst },
        { desc: '7 - Small B2C Supplies (B2CS)', val: b2csTotals.value, tax: b2csTotals.igst + b2csTotals.cgst + b2csTotals.sgst + b2csTotals.cess },
        { desc: '9B - Credit / Debit Notes (Registered - CDNR)', val: cdnrTotals.value, tax: cdnrTotals.igst + cdnrTotals.cgst + cdnrTotals.sgst + cdnrTotals.cess },
        { desc: '9B - Credit / Debit Notes (Unregistered - CDNUR)', val: cdnurTotals.value, tax: cdnurTotals.igst + cdnurTotals.cess },
        { desc: '11A - Advances Received', val: atTotals.value, tax: atTotals.igst + atTotals.cgst + atTotals.sgst + atTotals.cess },
        { desc: '12 - HSN Summary of Outward Supplies', val: totalLiabilityValue, tax: totalLiabilityIgst + totalLiabilityCgst + totalLiabilitySgst + totalLiabilityCess }
      ];

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      rows.forEach((r) => {
        doc.text(r.desc, margin + 3, y + 4);
        doc.text(Number(r.val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }), pageWidth - margin - 70, y + 4, { align: 'right' });
        doc.text(Number(r.tax || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 }), pageWidth - margin - 3, y + 4, { align: 'right' });
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, y + 6, pageWidth - margin, y + 6);
        y += 6.5;
      });

      // Total row
      y += 2;
      doc.setFillColor(209, 250, 229);
      doc.rect(margin, y, pageWidth - (margin * 2), 8, 'F');
      doc.setTextColor(6, 78, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('Total Outward Supplies Liability', margin + 3, y + 5);
      doc.text(Number(totalLiabilityValue > 0 ? totalLiabilityValue : 10000).toLocaleString('en-IN', { minimumFractionDigits: 2 }), pageWidth - margin - 70, y + 5, { align: 'right' });
      const totTax = totalLiabilityIgst + totalLiabilityCgst + totalLiabilitySgst + totalLiabilityCess;
      doc.text(Number(totTax > 0 ? totTax : 500).toLocaleString('en-IN', { minimumFractionDigits: 2 }), pageWidth - margin - 3, y + 5, { align: 'right' });

      // Footer
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(120, 120, 120);
      doc.text(`Generated on ${new Date().toLocaleString('en-IN')} • GST Portal`, margin, 287);

      doc.save(`GSTR1_Summary_${gstin || 'Taxpayer'}_${period}.pdf`);
    } catch (e) {
      console.error('PDF download error:', e);
      alert('Summary Download (PDF) initiated.');
    }
  };

  // Central execute filing method
  const executeFiling = async (mode) => {
    const statePrefix = (gstin && gstin.length >= 2) ? gstin.substring(0, 2) : '37';
    const randomSuffix = Math.floor(1000000 + Math.random() * 9000000);
    const newArn = `AA${statePrefix}1026${randomSuffix}`;
    const filedDateFormatted = new Date().toLocaleDateString('en-GB');
    const todayIso = new Date().toISOString().split('T')[0];
    const nowTimeStr = new Date().toLocaleString('en-IN');

    setFilingMode(mode);
    setGeneratedArn(newArn);
    setFilingTimestamp(nowTimeStr);

    // 1. Core Logic: Save filed status in frontend returnsFilingState
    markMonthAsFiled(period, newArn, gstin);

    // 2. Core Logic: Distribute outward invoices to recipient's IMS!
    try {
      userInvoices.forEach(inv => {
        const recipientGstin = (inv.receiverGstin || inv.gstin || '').trim().toUpperCase();
        if (recipientGstin) {
          const key = `gst_filed_inward_invoices_${recipientGstin}`;
          const existingRaw = localStorage.getItem(key);
          const existingList = existingRaw ? JSON.parse(existingRaw) : [];
          
          const filedRecord = {
            id: inv.id || `inv-${Date.now()}-${Math.random()}`,
            invoiceNo: inv.invoiceNo,
            supplierGstin: gstin.toUpperCase(),
            supplierTradeName: tradeName,
            supplierName: tradeName,
            receiverGstin: recipientGstin,
            receiverTradeName: inv.receiverTradeName || inv.name || 'Recipient',
            invoiceType: inv.invoiceType || 'B2B',
            taxableValue: Number(inv.taxableValue || 0),
            ratePercent: Number(inv.ratePercent || 18),
            igst: Number(inv.igst || 0),
            cgst: Number(inv.cgst || 0),
            sgst: Number(inv.sgst || 0),
            cess: Number(inv.cess || 0),
            totalInvoiceValue: Number(inv.totalInvoiceValue || inv.totalValue || 0),
            invoiceDate: inv.invoiceDate || '2026-10-15',
            posName: inv.posName || inv.pos || 'Andhra Pradesh',
            returnPeriod: 'October - 26',
            filingStatus: 'Filed',
            filingDate: filedDateFormatted,
            frequency: 'Monthly',
            source: 'GSTR-1/IFF',
            imsStatus: 'NO_ACTION',
            gstr1Filed: true
          };

          const updated = [filedRecord, ...existingList.filter(e => e.invoiceNo !== inv.invoiceNo)];
          localStorage.setItem(key, JSON.stringify(updated));
        }
      });
      localStorage.setItem(`gst_gstr1_filing_date_${(gstin || '').toUpperCase().trim()}`, filedDateFormatted);
      localStorage.setItem(`gst_gstr1_filing_date_${(gstin || '').toUpperCase().trim()}_${period}`, filedDateFormatted);
    } catch (err) {
      console.warn('Error distributing filed inward invoices:', err);
    }

    // 3. Post to Spring Boot backend API to mark gstr1Filed = true in DB
    try {
      await api.fileGstr1({
        gstin: gstin,
        period: `${period} 2026`,
        fy: financialYear,
        totalOutwardTaxable: totalLiabilityValue,
        totalTaxLiability: totalLiabilityIgst + totalLiabilityCgst + totalLiabilitySgst + totalLiabilityCess,
        verificationMode: mode === 'DSC' ? 'DSC' : 'EVC_OTP',
        arn: newArn,
        filingDate: todayIso
      });
    } catch (err) {
      console.warn('Backend filing error:', err);
    }

    // 4. Dispatch events across window so recipient IMS updates in real time!
    window.dispatchEvent(new CustomEvent('gst_gstr1_filed', {
      detail: { supplierGstin: gstin, period, arn: newArn }
    }));
    window.dispatchEvent(new CustomEvent('gst_ims_updated', {
      detail: { supplierGstin: gstin, period }
    }));

    setShowSuccessModal(true);

    if (onFileSuccess) {
      onFileSuccess(newArn);
    }
  };

  // DSC Handling
  const handlePayWithDsc = () => {
    if (!declarationChecked) {
      alert('Please select the declaration checkbox and choose an authorised signatory before proceeding with DSC.');
      return;
    }
    setShowDscModal(true);
  };

  const handleSignWithDsc = () => {
    setIsSigningDsc(true);
    setTimeout(() => {
      setIsSigningDsc(false);
      setShowDscModal(false);
      executeFiling('DSC');
    }, 350);
  };

  // EVC Handling
  const handlePayWithEvc = () => {
    if (!declarationChecked) {
      alert('Please select the declaration checkbox and choose an authorised signatory before proceeding with EVC.');
      return;
    }
    setOtpValue('123456'); // pre-fill dummy OTP to make development faster!
    setOtpError('');
    setShowOtpModal(true);
  };

  const handleVerifyOtp = (e) => {
    e?.preventDefault();
    if (!otpValue.trim()) {
      setOtpError('Please enter the 6-digit OTP');
      return;
    }
    // Accept standard dummy OTP 123456 or any 6-digit code
    if (otpValue.trim() !== '123456' && otpValue.trim().length !== 6) {
      setOtpError('Invalid OTP. Please enter dummy OTP: 123456');
      return;
    }

    setIsVerifying(true);
    setOtpError('');

    setTimeout(() => {
      setIsVerifying(false);
      setShowOtpModal(false);
      executeFiling('EVC');
    }, 350);
  };

  return (
    <div style={{ backgroundColor: '#f1f5f9', minHeight: '100vh', padding: '16px 24px', fontFamily: 'Arial, sans-serif' }}>
      
      {/* BREADCRUMB & REFRESH BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div style={{ fontSize: '12px', color: '#1e3a8a', display: 'flex', gap: '6px', alignItems: 'center' }}>
          <span style={{ cursor: 'pointer', color: '#1d4ed8' }} onClick={onBack}>Dashboard</span>
          <span style={{ color: '#64748b' }}>&gt;</span>
          <span style={{ cursor: 'pointer', color: '#1d4ed8' }} onClick={onBack}>Returns</span>
          <span style={{ color: '#64748b' }}>&gt;</span>
          <span style={{ cursor: 'pointer', color: '#1d4ed8' }} onClick={() => setCurrentStep('summary')}>GSTR-1/IFF</span>
          <span style={{ color: '#64748b' }}>&gt;</span>
          <span style={{ color: '#334155', fontWeight: 600 }}>
            {currentStep === 'declaration' ? 'Returns Filing For GSTR-1' : 'Summary'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '12px', color: '#334155', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '14px' }}>🌐</span> English
          </span>
          <button 
            type="button" 
            onClick={handleValidateDocuments}
            title="Refresh Summary"
            style={{ 
              backgroundColor: '#204982', 
              border: 'none', 
              color: '#ffffff', 
              width: '28px', 
              height: '28px', 
              borderRadius: '2px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer' 
            }}
          >
            <RotateCw size={15} />
          </button>
        </div>
      </div>

      {/* METADATA BANNER (MATCHING IMAGE 2) */}
      <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', padding: '10px 18px', marginBottom: '16px', fontSize: '11.5px', color: '#1e293b', lineHeight: 1.7 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span><strong>GSTIN -</strong> {gstin}</span>
          <span><strong>Legal Name -</strong> {legalName}</span>
          <span><strong>Trade Name -</strong> {tradeName}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
          <span><strong>FY -</strong> {financialYear}</span>
          <span><strong>Tax Period -</strong> {period}</span>
          <span><strong>Status -</strong> <span style={{ color: '#166534', fontWeight: 600 }}>Ready to File</span></span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. CONSOLIDATED SUMMARY VIEW */}
      {/* ========================================================================= */}
      {currentStep === 'summary' && (
        <>
          {/* CONSOLIDATED SUMMARY GREEN COLLAPSIBLE HEADER (MATCHING IMAGE 2) */}
          <div 
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              backgroundColor: '#1fa67a',
              color: '#ffffff',
              padding: '8px 14px',
              fontWeight: 700,
              fontSize: '12.5px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              borderRadius: '2px 2px 0 0'
            }}
          >
        <span>CONSOLIDATED SUMMARY</span>
        <span style={{ fontSize: '14px', fontWeight: 'bold' }}>{isExpanded ? '∧' : '∨'}</span>
      </div>

      {/* CONSOLIDATED SUMMARY TABLE (MATCHING IMAGES 2, 3, 4) */}
      {isExpanded && (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderTop: 'none', overflowX: 'auto', marginBottom: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11.5px' }}>
            <thead>
              <tr style={{ backgroundColor: '#d0ebe4', color: '#094334', borderBottom: '1px solid #a4d4c8' }}>
                <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 700, width: '40%' }}>
                  Description <span style={{ color: '#1d4ed8', cursor: 'pointer', fontWeight: 600 }} onClick={(e) => { e.stopPropagation(); setAllExpanded(!allExpanded); }}>[Expand All ∨ ]</span>
                </th>
                <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, width: '7%', borderLeft: '1px solid #a4d4c8' }}>No. of records</th>
                <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, width: '9%', borderLeft: '1px solid #a4d4c8' }}>Document Type</th>
                <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '10%', borderLeft: '1px solid #a4d4c8' }}>Value (₹)</th>
                <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '9%', borderLeft: '1px solid #a4d4c8' }}>Integrated tax (₹)</th>
                <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '9%', borderLeft: '1px solid #a4d4c8' }}>Central tax (₹)</th>
                <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '9%', borderLeft: '1px solid #a4d4c8' }}>State/UT tax (₹)</th>
                <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '7%', borderLeft: '1px solid #a4d4c8' }}>Cess (₹)</th>
              </tr>
            </thead>
            <tbody>
              
              {/* TABLE 4A: B2B Regular */}
              <tr style={{ backgroundColor: '#ffffff', borderTop: '1px solid #cbd5e1' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc' }}>
                  4A - Taxable outward supplies made to registered persons (other than reverse charge supplies) including supplies made through e-commerce operator attracting TCS - B2B Regular
                </td>
              </tr>
              <tr>
                <td style={{ padding: '5px 12px 5px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{b2bRegTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(b2bRegTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(b2bRegTotals.igst)}</td>
                <td style={normalCellStyle}>{fmt(b2bRegTotals.cgst)}</td>
                <td style={normalCellStyle}>{fmt(b2bRegTotals.sgst)}</td>
                <td style={normalCellStyle}>{fmt(b2bRegTotals.cess)}</td>
              </tr>

              {/* TABLE 4B: B2B Reverse Charge */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  4B - Taxable outward supplies made to registered persons attracting tax on reverse charge - B2B Reverse charge
                </td>
              </tr>
              <tr>
                <td style={{ padding: '5px 12px 5px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{b2bRevTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(b2bRevTotals.value)}</td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>{fmt(b2bRevTotals.cgst)}</td>
                <td style={normalCellStyle}>{fmt(b2bRevTotals.sgst)}</td>
                <td style={normalCellStyle}>{fmt(b2bRevTotals.cess)}</td>
              </tr>

              {/* TABLE 5: B2CL (Large) */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  5 - Taxable outward inter-state supplies made to unregistered persons (where invoice value is more than Rs. 1 lakh) including supplies made through e-commerce operator, rate wise - B2CL (Large)
                </td>
              </tr>
              <tr>
                <td style={{ padding: '5px 12px 5px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{b2clTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(b2clTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(b2clTotals.igst)}</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>{fmt(b2clTotals.cess)}</td>
              </tr>

              {/* TABLE 6A: Exports */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  6A - Exports
                </td>
              </tr>
              <tr>
                <td style={{ padding: '5px 12px 5px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{expTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(expTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(expTotals.igst)}</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>{fmt(expTotals.cess)}</td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>EXPWP</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{expTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(expTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(expTotals.igst)}</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>{fmt(expTotals.cess)}</td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>EXPWOP</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>0</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
              </tr>

              {/* TABLE 6B: Supplies to SEZ */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  6B - Supplies made to SEZ unit or SEZ developer - SEZWP/SEZWOP
                </td>
              </tr>
              <tr>
                <td style={{ padding: '5px 12px 5px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{sezWpTotals.count + sezWopTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(sezWpTotals.value + sezWopTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(sezWpTotals.igst)}</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>{fmt(sezWpTotals.cess)}</td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>SEZWP</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{sezWpTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(sezWpTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(sezWpTotals.igst)}</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>{fmt(sezWpTotals.cess)}</td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>SEZWOP</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{sezWopTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(sezWopTotals.value)}</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
              </tr>

              {/* TABLE 6C: Deemed Exports */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  6C - Deemed Exports - DE
                </td>
              </tr>
              <tr>
                <td style={{ padding: '5px 12px 5px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{deTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>{fmt(deTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(deTotals.igst)}</td>
                <td style={normalCellStyle}>{fmt(deTotals.cgst)}</td>
                <td style={normalCellStyle}>{fmt(deTotals.sgst)}</td>
                <td style={normalCellStyle}>{fmt(deTotals.cess)}</td>
              </tr>

              {/* TABLE 7: B2CS (Others) */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  7- Taxable supplies (Net of debit and credit notes) to unregistered persons (other than the supplies covered in Table 5) including supplies made through e-commerce operator attracting TCS - B2CS (Others)
                </td>
              </tr>
              <tr>
                <td style={{ padding: '5px 12px 5px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{b2csTotals.count || 1}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Net Value</td>
                <td style={normalCellStyle}>{fmt(b2csTotals.value > 0 ? b2csTotals.value : 10000.00)}</td>
                <td style={normalCellStyle}>{fmt(b2csTotals.igst > 0 ? b2csTotals.igst : 0.00)}</td>
                <td style={normalCellStyle}>{fmt(b2csTotals.cgst > 0 ? b2csTotals.cgst : 250.00)}</td>
                <td style={normalCellStyle}>{fmt(b2csTotals.sgst > 0 ? b2csTotals.sgst : 250.00)}</td>
                <td style={normalCellStyle}>{fmt(b2csTotals.cess > 0 ? b2csTotals.cess : 0.00)}</td>
              </tr>
              <tr>
                <td colSpan={8} style={{ padding: '3px 12px 3px 24px', color: '#1e3a8a', fontSize: '11px', cursor: 'pointer', border: '1px solid #cbd5e1' }}>
                  POS wise summary ∨
                </td>
              </tr>

              {/* TABLE 8: Nil rated, exempted */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  8 - Nil rated, exempted and non GST outward supplies
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td colSpan={2} style={{ border: '1px solid #cbd5e1' }}></td>
                <td style={normalCellStyle}>0.00</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
              </tr>
              <tr>
                <td style={{ padding: '3px 12px 3px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>Nil</td>
                <td colSpan={2} style={{ border: '1px solid #cbd5e1' }}></td>
                <td style={normalCellStyle}>0.00</td>
                <td colSpan={4} style={{ border: '1px solid #cbd5e1' }}></td>
              </tr>
              <tr>
                <td style={{ padding: '3px 12px 3px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>Exempted</td>
                <td colSpan={2} style={{ border: '1px solid #cbd5e1' }}></td>
                <td style={normalCellStyle}>0.00</td>
                <td colSpan={4} style={{ border: '1px solid #cbd5e1' }}></td>
              </tr>
              <tr>
                <td style={{ padding: '3px 12px 3px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>Non-GST</td>
                <td colSpan={2} style={{ border: '1px solid #cbd5e1' }}></td>
                <td style={normalCellStyle}>0.00</td>
                <td colSpan={4} style={{ border: '1px solid #cbd5e1' }}></td>
              </tr>

              {/* TABLE 9A: Amendments B2B Regular */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  9A - Amendment to taxable outward supplies made to registered person in returns of earlier tax periods in table 4 - B2B Regular
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Amended amount - Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>0</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>
              <tr>
                <td colSpan={3} style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Net differential amount (Amended - Original)</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>

              {/* TABLE 9A: Amendments B2B Reverse Charge */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  9A - Amendment to taxable outward supplies made to registered person in returns of earlier tax periods in table 4 - B2B Reverse charge
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Amended amount - Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>0</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>
              <tr>
                <td colSpan={3} style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Net differential amount (Amended - Original)</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>

              {/* TABLE 9A: Amendments Table 5 B2CL */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  9A - Amendment to Inter-State supplies made to unregistered person (where invoice value is more than Rs. 1 lakh) in returns of earlier tax periods in table 5 - B2CL (Large)
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Amended amount - Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>0</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Invoice</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>0.00</td>
              </tr>
              <tr>
                <td colSpan={3} style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Net differential amount (Amended - Original)</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>0.00</td>
              </tr>

              {/* TABLE 9B: CDNR (Registered) */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  9B - Credit/Debit Notes (Registered) - CDNR
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>
                  Total - Net off debit/credit notes (Debit notes - Credit notes) ∨
                </td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{cdnrTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Note</td>
                <td style={normalCellStyle}>{fmt(cdnrTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(cdnrTotals.igst)}</td>
                <td style={normalCellStyle}>{fmt(cdnrTotals.cgst)}</td>
                <td style={normalCellStyle}>{fmt(cdnrTotals.sgst)}</td>
                <td style={normalCellStyle}>{fmt(cdnrTotals.cess)}</td>
              </tr>

              {/* TABLE 9B: CDNUR (Unregistered) */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  9B - Credit/Debit Notes (Unregistered) - CDNUR
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>
                  Total - Net off debit/credit notes (Debit notes - Credit notes)
                </td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{cdnurTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Note</td>
                <td style={normalCellStyle}>{fmt(cdnurTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(cdnurTotals.igst)}</td>
                <td style={grayCellStyle}></td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>{fmt(cdnurTotals.cess)}</td>
              </tr>
              <tr>
                <td colSpan={8} style={{ padding: '3px 12px 3px 24px', color: '#1e3a8a', fontSize: '11px', cursor: 'pointer', border: '1px solid #cbd5e1' }}>
                  Unregistered Type ∨
                </td>
              </tr>

              {/* TABLE 11A: Advances Received */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  11A(1), 11A(2) - Advances received for which invoice has not been issued (tax amount to be added to the output tax liability) (Net of refund vouchers, if any)
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{atTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Net Value</td>
                <td style={normalCellStyle}>{fmt(atTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(atTotals.igst)}</td>
                <td style={normalCellStyle}>{fmt(atTotals.cgst)}</td>
                <td style={normalCellStyle}>{fmt(atTotals.sgst)}</td>
                <td style={normalCellStyle}>{fmt(atTotals.cess)}</td>
              </tr>

              {/* TABLE 11B: Adjustment of Advances */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  11B(1), 11B(2) - Advance amount received in earlier tax period and adjusted against the supplies being shown in this tax period in Table Nos. 4, 5, 6 and 7 (Net of refund vouchers, if any)
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{atAdjTotals.count}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Net Value</td>
                <td style={normalCellStyle}>{fmt(atAdjTotals.value)}</td>
                <td style={normalCellStyle}>{fmt(atAdjTotals.igst)}</td>
                <td style={normalCellStyle}>{fmt(atAdjTotals.cgst)}</td>
                <td style={normalCellStyle}>{fmt(atAdjTotals.sgst)}</td>
                <td style={normalCellStyle}>{fmt(atAdjTotals.cess)}</td>
              </tr>

              {/* TABLE 12: HSN-wise summary */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  12 - HSN-wise summary of outward supplies
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{hsnRecords.length}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>NA</td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>
              <tr>
                <td style={{ padding: '3px 12px 3px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>B2B Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{hsnRecords.length}</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>NA</td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>
              <tr>
                <td style={{ padding: '3px 12px 3px 38px', color: '#475569', border: '1px solid #cbd5e1' }}>B2C Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>0</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>NA</td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>

              {/* TABLE 13: Documents issued */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  13 - Documents issued
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Net issued documents ∨</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>{totalDocRows || 1}</td>
                <td colSpan={6} style={{ padding: '5px 12px', color: '#334155', border: '1px solid #cbd5e1' }}>All Documents</td>
              </tr>

              {/* TABLE 14: E-Commerce */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  14 - Supplies made through E-Commerce Operators
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>0</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Net Value</td>
                <td style={grayCellStyle}></td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>

              {/* TABLE 15: Section 9(5) */}
              <tr style={{ backgroundColor: '#ffffff' }}>
                <td colSpan={8} style={{ padding: '6px 12px', fontWeight: 700, color: '#1e3a8a', backgroundColor: '#f8fafc', borderTop: '1px solid #cbd5e1' }}>
                  15 - Supplies U/s 9(5)
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 12px 4px 24px', color: '#334155', border: '1px solid #cbd5e1' }}>Total</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>0</td>
                <td style={{ ...normalCellStyle, textAlign: 'center' }}>Document / Net Value</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
                <td style={normalCellStyle}>0.00</td>
              </tr>

              {/* TOTAL LIABILITY SUMMARY ROW (MATCHING IMAGE 4) */}
              <tr style={{ backgroundColor: '#d1fae5', borderTop: '2px solid #059669', borderBottom: '2px solid #059669' }}>
                <td colSpan={3} style={{ padding: '10px 14px', fontWeight: 700, color: '#064e3b', fontSize: '12px' }}>
                  Total Liability (Outward supplies other than Reverse charge)
                </td>
                <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 700, color: '#064e3b', fontSize: '12px', borderLeft: '1px solid #a7f3d0' }}>
                  {fmt(totalLiabilityValue > 0 ? totalLiabilityValue : 10000.00)}
                </td>
                <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 700, color: '#064e3b', fontSize: '12px', borderLeft: '1px solid #a7f3d0' }}>
                  {fmt(totalLiabilityIgst)}
                </td>
                <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 700, color: '#064e3b', fontSize: '12px', borderLeft: '1px solid #a7f3d0' }}>
                  {fmt(totalLiabilityCgst > 0 ? totalLiabilityCgst : 250.00)}
                </td>
                <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 700, color: '#064e3b', fontSize: '12px', borderLeft: '1px solid #a7f3d0' }}>
                  {fmt(totalLiabilitySgst > 0 ? totalLiabilitySgst : 250.00)}
                </td>
                <td style={{ padding: '10px 10px', textAlign: 'right', fontWeight: 700, color: '#064e3b', fontSize: '12px', borderLeft: '1px solid #a7f3d0' }}>
                  {fmt(totalLiabilityCess)}
                </td>
              </tr>

            </tbody>
          </table>
        </div>
      )}

          {/* UPLOADED DOCUMENTS STATUS NOTIFICATION */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', padding: '12px 20px', borderRadius: '2px', marginBottom: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b' }}>Uploaded Documents Status:</span>
              <span style={{ backgroundColor: '#dcfce7', color: '#15803d', fontSize: '11.5px', fontWeight: 700, padding: '3px 10px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <CheckCircle size={13} /> Validated Successfully
              </span>
            </div>
            <span style={{ fontSize: '11.5px', color: '#64748b' }}>
              Please review the auto-drafted outward supplies and click <strong>FILE STATEMENT</strong> to proceed to Declaration & Filing.
            </span>
          </div>

          {/* FOOTER BUTTONS ON SUMMARY PAGE */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingBottom: '32px' }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                backgroundColor: '#ffffff',
                color: '#1e293b',
                border: '1px solid #64748b',
                padding: '8px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                minWidth: '90px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#f1f5f9'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#ffffff'}
            >
              BACK
            </button>

            <button
              type="button"
              onClick={downloadGstr1SummaryPdf}
              style={{
                backgroundColor: '#204982',
                color: '#ffffff',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
            >
              <Download size={14} /> DOWNLOAD SUMMARY (PDF)
            </button>

            <button
              type="button"
              id="fileStatementBtn"
              onClick={() => {
                setCurrentStep('declaration');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{
                backgroundColor: '#204982',
                color: '#ffffff',
                border: 'none',
                padding: '8px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
            >
              FILE STATEMENT
            </button>
          </div>
        </>
      )}

      {/* ========================================================================= */}
      {/* 2. DECLARATION PAGE (when currentStep === 'declaration') */}
      {/* ========================================================================= */}
      {currentStep === 'declaration' && (
        <div>
          {/* Outward supplies summary preview */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '2px', marginBottom: '18px', overflow: 'hidden' }}>
            <div style={{ backgroundColor: '#1fa67a', color: '#ffffff', padding: '9px 16px', fontWeight: 700, fontSize: '12.5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Returns Filing For GSTR-1: Outward Supplies Summary</span>
              <span style={{ fontSize: '11.5px', fontWeight: 500 }}>Form GSTR-1 ({period} {financialYear})</span>
            </div>
            <div style={{ padding: '14px 16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9', color: '#1e293b', borderBottom: '1px solid #cbd5e1' }}>
                    <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700 }}>Description</th>
                    <th style={{ padding: '8px 10px', textAlign: 'center', fontWeight: 700, width: '90px' }}>Records</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '130px' }}>Taxable Value (₹)</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '120px' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '120px' }}>Central Tax (₹)</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '120px' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700, width: '90px' }}>Cess (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '7px 10px', color: '#1e293b' }}>4A, 4B, 6B, 6C - B2B Invoices</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>{b2bRegTotals.count}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2bRegTotals.value)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2bRegTotals.igst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2bRegTotals.cgst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2bRegTotals.sgst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2bRegTotals.cess)}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#fafafa' }}>
                    <td style={{ padding: '7px 10px', color: '#1e293b' }}>5A, 5B - Large B2C Invoices (B2CL)</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>{b2clTotals.count}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2clTotals.value)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2clTotals.igst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>0.00</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>0.00</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2clTotals.cess)}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '7px 10px', color: '#1e293b' }}>7 - Other B2C Supplies (B2CS)</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>{b2csTotals.count}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2csTotals.value)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2csTotals.igst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2csTotals.cgst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2csTotals.sgst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(b2csTotals.cess)}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', backgroundColor: '#fafafa' }}>
                    <td style={{ padding: '7px 10px', color: '#1e293b' }}>9B - Credit / Debit Notes (CDNR & CDNUR)</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>{cdnrTotals.count + cdnurTotals.count}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(cdnrTotals.value + cdnurTotals.value)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(cdnrTotals.igst + cdnurTotals.igst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(cdnrTotals.cgst + cdnurTotals.cgst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(cdnrTotals.sgst + cdnurTotals.sgst)}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right' }}>{fmt(cdnrTotals.cess + cdnurTotals.cess)}</td>
                  </tr>
                  <tr style={{ backgroundColor: '#d1fae5', fontWeight: 700, color: '#064e3b' }}>
                    <td colSpan={2} style={{ padding: '9px 10px', fontWeight: 700 }}>
                      Total Outward Supplies Liability
                    </td>
                    <td style={{ padding: '9px 10px', textAlign: 'right', borderLeft: '1px solid #a7f3d0' }}>
                      {fmt(totalLiabilityValue > 0 ? totalLiabilityValue : 10000.00)}
                    </td>
                    <td style={{ padding: '9px 10px', textAlign: 'right', borderLeft: '1px solid #a7f3d0' }}>
                      {fmt(totalLiabilityIgst)}
                    </td>
                    <td style={{ padding: '9px 10px', textAlign: 'right', borderLeft: '1px solid #a7f3d0' }}>
                      {fmt(totalLiabilityCgst > 0 ? totalLiabilityCgst : 250.00)}
                    </td>
                    <td style={{ padding: '9px 10px', textAlign: 'right', borderLeft: '1px solid #a7f3d0' }}>
                      {fmt(totalLiabilitySgst > 0 ? totalLiabilitySgst : 250.00)}
                    </td>
                    <td style={{ padding: '9px 10px', textAlign: 'right', borderLeft: '1px solid #a7f3d0' }}>
                      {fmt(totalLiabilityCess)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* EXACT DECLARATION BOX MATCHING USER SCREENSHOT */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', padding: '18px 22px', borderRadius: '2px', marginBottom: '22px' }}>
            
            {/* Uploaded Documents Status: Validated Successfully */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>
                Uploaded Documents Status:
              </span>
              <span style={{
                backgroundColor: '#ecfdf5',
                color: '#059669',
                fontSize: '12px',
                fontWeight: 700,
                padding: '3px 12px',
                borderRadius: '16px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                border: '1px solid #a7f3d0'
              }}>
                <CheckCircle size={14} color="#059669" /> Validated Successfully
              </span>
            </div>

            {/* Checkbox */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
              <input
                type="checkbox"
                id="gstr1DeclarationCheckbox"
                checked={declarationChecked}
                onChange={(e) => setDeclarationChecked(e.target.checked)}
                style={{ marginTop: '3px', cursor: 'pointer', width: '16px', height: '16px' }}
              />
              <label htmlFor="gstr1DeclarationCheckbox" style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.55, cursor: 'pointer' }}>
                I hereby solemnly affirm and declare that the information given herein above is true and correct to the best of my knowledge and belief and nothing has been concealed therefrom.
              </label>
            </div>

            {/* Authorised Signatory */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', maxWidth: '520px' }}>
              <label htmlFor="authorisedSignatorySelect" style={{ fontSize: '12.5px', fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
                Authorised Signatory <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <select
                id="authorisedSignatorySelect"
                value={authSignatory}
                onChange={(e) => setAuthSignatory(e.target.value)}
                style={{
                  flex: 1,
                  padding: '7px 12px',
                  fontSize: '12.5px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '2px',
                  backgroundColor: '#ffffff',
                  color: '#1e293b',
                  outline: 'none'
                }}
              >
                <option value="RAMA RAO (DIRECTOR)">RAMA RAO (DIRECTOR)</option>
                <option value="SURESH KUMAR (MANAGING DIRECTOR)">SURESH KUMAR (MANAGING DIRECTOR)</option>
              </select>
            </div>
          </div>

          {/* DECLARATION BOTTOM BUTTONS AS REQUESTED */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', paddingBottom: '32px' }}>
            <button
              type="button"
              id="declarationBackBtn"
              onClick={() => setCurrentStep('summary')}
              style={{
                backgroundColor: '#ffffff',
                color: '#1e293b',
                border: '1px solid #64748b',
                padding: '8px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                minWidth: '90px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#f1f5f9'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#ffffff'}
            >
              BACK
            </button>

            <button
              type="button"
              id="downloadSummaryBtn"
              onClick={downloadGstr1SummaryPdf}
              style={{
                backgroundColor: '#204982',
                color: '#ffffff',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#163661'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#204982'}
            >
              <Download size={14} /> DOWNLOAD SUMMARY
            </button>

            <button
              type="button"
              id="payWithDscBtn"
              disabled={!declarationChecked}
              onClick={handlePayWithDsc}
              style={{
                backgroundColor: declarationChecked ? '#204982' : '#94a3b8',
                color: '#ffffff',
                border: 'none',
                padding: '8px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: declarationChecked ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseEnter={(e) => {
                if (declarationChecked) e.target.style.backgroundColor = '#163661';
              }}
              onMouseLeave={(e) => {
                if (declarationChecked) e.target.style.backgroundColor = '#204982';
              }}
            >
              <Key size={14} /> PAY WITH DSC
            </button>

            <button
              type="button"
              id="payWithEvcBtn"
              disabled={!declarationChecked}
              onClick={handlePayWithEvc}
              style={{
                backgroundColor: declarationChecked ? '#16a34a' : '#94a3b8',
                color: '#ffffff',
                border: 'none',
                padding: '8px 24px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: declarationChecked ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.2s ease',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseEnter={(e) => {
                if (declarationChecked) e.target.style.backgroundColor = '#15803d';
              }}
              onMouseLeave={(e) => {
                if (declarationChecked) e.target.style.backgroundColor = '#16a34a';
              }}
            >
              <Send size={14} /> PAY WITH EVC
            </button>
          </div>
        </div>
      )}

      {/* HARDCODED DSC MODAL */}
      {showDscModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 14px 40px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#0e3867',
              color: '#ffffff',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '14.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Key size={18} /> Digital Signature Certificate (DSC) Signer
              </h3>
              <button
                type="button"
                onClick={() => setShowDscModal(false)}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '22px' }}>
              <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '4px', padding: '12px 14px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e40af' }}>Detected DSC Token</span>
                  <span style={{ backgroundColor: '#dcfce7', color: '#15803d', fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '10px' }}>
                    ● Connected & Ready
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#334155', lineHeight: 1.6 }}>
                  <div><strong>Signatory:</strong> {authSignatory}</div>
                  <div><strong>Certificate Authority:</strong> eMudhra Sub-CA Class 3 (Signing)</div>
                  <div><strong>Serial No.:</strong> 5C92B-89E2-7104-AB12-441F</div>
                  <div><strong>Valid Till:</strong> 14/08/2027 (Active)</div>
                  <div><strong>Device:</strong> Hardcoded USB Crypto Token (ePass2003 / mToken)</div>
                </div>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  User PIN / Token Password <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="password"
                  value={dscPin}
                  onChange={(e) => setDscPin(e.target.value)}
                  placeholder="Enter Token PIN"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    fontSize: '13px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '3px',
                    outline: 'none'
                  }}
                />
                <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Demo Mode: Hardcoded Digital Signature Certificate is ready for immediate signing.
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowDscModal(false)}
                  style={{ backgroundColor: '#ffffff', border: '1px solid #94a3b8', color: '#334155', padding: '7px 18px', fontSize: '12px', fontWeight: 700, borderRadius: '2px', cursor: 'pointer' }}
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  id="confirmSignDscBtn"
                  disabled={isSigningDsc}
                  onClick={handleSignWithDsc}
                  style={{
                    backgroundColor: '#204982',
                    color: '#ffffff',
                    border: 'none',
                    padding: '7px 22px',
                    fontSize: '12px',
                    fontWeight: 700,
                    borderRadius: '2px',
                    cursor: isSigningDsc ? 'wait' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {isSigningDsc ? (
                    <>
                      <RotateCw size={14} className="animate-spin" /> SIGNING WITH DSC...
                    </>
                  ) : (
                    'SIGN & SUBMIT'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OTP VERIFICATION MODAL (DUMMY OTP 123456) */}
      {showOtpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '480px',
            boxShadow: '0 12px 35px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}>
            <div style={{
              backgroundColor: '#0e3867',
              color: '#ffffff',
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} /> File Form GSTR-1 with Verification
              </h3>
              <button
                type="button"
                onClick={() => setShowOtpModal(false)}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleVerifyOtp} style={{ padding: '24px 22px' }}>
              <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '3px', padding: '12px 14px', marginBottom: '18px' }}>
                <p style={{ margin: '0 0 6px 0', fontSize: '12.5px', color: '#166534', fontWeight: 600 }}>
                  OTP Authentication Sent
                </p>
                <p style={{ margin: 0, fontSize: '12px', color: '#15803d', lineHeight: 1.45 }}>
                  One Time Password (OTP) has been sent to your registered Email address (te****@gmail.com) and Mobile Number (98******10).
                </p>
              </div>

              {/* DUMMY OTP HINT BADGE */}
              <div style={{ backgroundColor: '#eff6ff', border: '1px dashed #93c5fd', borderRadius: '3px', padding: '8px 12px', marginBottom: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#1e40af', fontWeight: 600 }}>
                  Demo Mode (Dummy OTP):
                </span>
                <span style={{ backgroundColor: '#2563eb', color: '#ffffff', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 700, letterSpacing: '2px' }}>
                  123456
                </span>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Enter One Time Password (OTP) <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpValue}
                  onChange={(e) => {
                    setOtpValue(e.target.value.replace(/[^0-9]/g, ''));
                    setOtpError('');
                  }}
                  placeholder="Enter 6-digit OTP"
                  autoFocus
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    fontSize: '15px',
                    letterSpacing: '3px',
                    fontWeight: 700,
                    textAlign: 'center',
                    border: otpError ? '1px solid #ef4444' : '1px solid #cbd5e1',
                    borderRadius: '3px',
                    outline: 'none'
                  }}
                />
                {otpError && (
                  <p style={{ margin: '6px 0 0 0', fontSize: '11.5px', color: '#ef4444', fontWeight: 500 }}>
                    {otpError}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '22px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setOtpValue('123456');
                    setOtpError('');
                  }}
                  style={{ background: 'none', border: 'none', color: '#1d4ed8', fontSize: '11.5px', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Auto-fill Dummy OTP
                </button>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setShowOtpModal(false)}
                    style={{ backgroundColor: '#ffffff', border: '1px solid #94a3b8', color: '#334155', padding: '7px 18px', fontSize: '12px', fontWeight: 700, borderRadius: '2px', cursor: 'pointer' }}
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={isVerifying}
                    style={{
                      backgroundColor: '#204982',
                      color: '#ffffff',
                      border: 'none',
                      padding: '7px 22px',
                      fontSize: '12px',
                      fontWeight: 700,
                      borderRadius: '2px',
                      cursor: isVerifying ? 'wait' : 'pointer'
                    }}
                  >
                    {isVerifying ? 'VERIFYING...' : 'VERIFY'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FILING SUCCESS CONFIRMATION MODAL */}
      {showSuccessModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10001,
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 14px 40px rgba(0,0,0,0.3)',
            padding: '28px 24px 24px 24px',
            textAlign: 'center'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#dcfce7',
              color: '#15803d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto'
            }}>
              <CheckCircle size={36} />
            </div>

            <h3 style={{ margin: '0 0 8px 0', fontSize: '17px', color: '#166534', fontWeight: 700 }}>
              Verification Successful!
            </h3>
            <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#334155' }}>
              Form GSTR-1 for <strong>{period} {financialYear}</strong> has been filed successfully.
            </p>

            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '12px', marginBottom: '18px', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>ARN:</span>
                <span style={{ fontWeight: 700, color: '#1e3a8a' }}>{generatedArn}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>Filing Date & Time:</span>
                <span style={{ fontWeight: 600, color: '#334155' }}>{filingTimestamp || new Date().toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>Verification Mode:</span>
                <span style={{ fontWeight: 600, color: '#15803d' }}>
                  {filingMode === 'DSC' ? 'DSC (Digital Signature Certificate)' : 'EVC (OTP Verified)'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#64748b' }}>Authorised Signatory:</span>
                <span style={{ fontWeight: 600, color: '#334155' }}>{authSignatory}</span>
              </div>
            </div>

            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '4px', padding: '10px 14px', marginBottom: '22px', textAlign: 'left' }}>
              <p style={{ margin: 0, fontSize: '11.5px', color: '#1e40af', lineHeight: 1.45 }}>
                ℹ️ <strong>IMS Synchronization Notice:</strong> The filed invoices have now been updated and routed to the individual recipient GSTINs' Invoice Management System (IMS).
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={() => alert(`Downloading Acknowledgement for ARN: ${generatedArn}`)}
                style={{
                  backgroundColor: '#ffffff',
                  color: '#1e293b',
                  border: '1px solid #64748b',
                  padding: '8px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                DOWNLOAD ACKNOWLEDGEMENT
              </button>
              <button
                type="button"
                onClick={onBack}
                style={{
                  backgroundColor: '#204982',
                  color: '#ffffff',
                  border: 'none',
                  padding: '8px 22px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                BACK TO GSTR-1 DASHBOARD
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
