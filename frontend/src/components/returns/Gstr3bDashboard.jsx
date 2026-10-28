import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { 
  RotateCw, 
  X, 
  Info,
  CheckCircle2,
  FileText
} from 'lucide-react';
import { api } from '../../services/api';
import { 
  getGstr2bComputedData, 
  normalizeMonthName, 
  getMonthCode,
  isPeriodReset,
  isGstr2bReset,
  isGstr3bReset,
  isGstr3bFiled,
  markGstr3bFiled
} from '../../services/returnsFilingState';
import Gstr3bTable31Details from './Gstr3bTable31Details';
import Gstr3bTable311Details from './Gstr3bTable311Details';
import Gstr3bTable32Details from './Gstr3bTable32Details';
import Gstr3bTable4Details from './Gstr3bTable4Details';
import Gstr3bTable5Details from './Gstr3bTable5Details';
import Gstr3bTable51Details from './Gstr3bTable51Details';

export default function Gstr3bDashboard({
  currentTaxpayer,
  period = 'September',
  financialYear = '2026-27',
  onBack,
  onNavigate,
  initialShowSummaryModal = true
}) {
  const [current3bView, setCurrent3bView] = useState('dashboard');
  const [showSummaryModal, setShowSummaryModal] = useState(initialShowSummaryModal !== undefined ? initialShowSummaryModal : true);
  const [showFacilitationModal, setShowFacilitationModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showSaveBanner, setShowSaveBanner] = useState(false);
  const [activeTileDetail, setActiveTileDetail] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [hoveredButtonTooltip, setHoveredButtonTooltip] = useState(null);

  // Dynamic taxpayer identity
  const gstin = currentTaxpayer?.gstin || '37AAICG1062F1ZT';
  const legalName = currentTaxpayer?.legalName || currentTaxpayer?.tradeName || 'GNCS PRIVATE LIMITED';

  const [isPaymentCompleted, setIsPaymentCompleted] = useState(() => {
    try {
      const g = (currentTaxpayer?.gstin || gstin || '37AAICG1062F1ZT').trim().toUpperCase();
      const p = normalizeMonthName(period || 'October');
      return isGstr3bFiled(p, g);
    } catch {
      return false;
    }
  });

  const handleCompletePayment = async () => {
    const g = (currentTaxpayer?.gstin || gstin).trim().toUpperCase();
    const p = normalizeMonthName(period || 'September');
    const liab = summaryData?.table31?.total || { igst: 0, cgst: 0, sgst: 0 };

    // 1. File GSTR-3B in backend database and update ledger
    try {
      await api.fileGstr3b({
        gstin: g,
        period: p,
        fy: financialYear || '2026-27',
        igstLiab: Number(liab.igst || 0),
        cgstLiab: Number(liab.cgst || 0),
        sgstLiab: Number(liab.sgst || 0),
        verificationMode: 'EVC_OTP'
      });
    } catch (e) {
      console.warn('Backend GSTR-3B filing notice:', e.message);
    }

    // 2. Notify backend to finalize IMS records
    try {
      await api.complete3bImsFiling(g, p);
    } catch (e) {
      console.warn('Backend complete 3B filing sync notice:', e);
    }

    // 3. Mark GSTR-3B filed via centralized service helper (strictly scoped to period & gstin)
    markGstr3bFiled(p, g);

    // 4. Update state and notify user
    setIsPaymentCompleted(true);
    setShowPaymentModal(false);
    fetchGstr3bSummary();
    alert('Payment of Tax & Liability Set-off completed successfully! GSTR-3B has been filed.');
  };

  // Dynamic GSTR-3B statutory due date (20th of the succeeding month)
  const getDueDate = (m) => {
    const dueMap = {
      'April': '20/05/2026',
      'May': '20/06/2026',
      'June': '20/07/2026',
      'July': '20/08/2026',
      'August': '20/09/2026',
      'September': '20/10/2026',
      'October': '20/11/2026',
      'November': '20/12/2026',
      'December': '20/01/2027',
      'January': '20/02/2027',
      'February': '20/03/2027',
      'March': '20/04/2027'
    };
    return dueMap[m] || '20/10/2026';
  };

  const normPeriod = normalizeMonthName(period);
  const periodCode = getMonthCode(normPeriod);

  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchGstr3bSummary = () => {
    setLoading(true);
    api.getGstr3bSummary(gstin, periodCode)
      .then(data => {
        if (data) {
          const is3bReset = isGstr3bReset(normPeriod, gstin) ||
            localStorage.getItem(`gst_3b_reset_${gstin}_${normPeriod}`) === 'true' ||
            localStorage.getItem(`gst_3b_reset_${normPeriod}`) === 'true';

          if (is3bReset) {
            data.table31 = {
              outwardTaxableSupplies: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              zeroRatedSupplies: { taxableValue: 0, igst: 0, cess: 0 },
              nilRatedExemptSupplies: { taxableValue: 0 },
              inwardSuppliesRcm: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              nonGstOutwardSupplies: { taxableValue: 0 },
              total: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 }
            };
            data.table311 = {
              ecoTaxableSuppliesU95: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              ecoSuppliesByRegistered: { taxableValue: 0 },
              total: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 }
            };
            data.table32 = {
              totalTaxableValue: 0,
              totalIgst: 0,
              suppliesToUnregistered: [],
              suppliesToComposition: [],
              suppliesToUin: []
            };
            data.table4 = {
              importGoods: { taxableValue: 0, igst: 0, cess: 0 },
              importServices: { taxableValue: 0, igst: 0, cess: 0 },
              inwardReverseCharge: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              isd: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              allOtherItc: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              totalItcAvailable: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              reversedRule38_42_43: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              reversedOthers: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              totalItcReversed: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              netItc: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              ineligibleAsPer17_5: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
              ineligibleOthers: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 }
            };
            data.table5 = {
              interStateSupplies: 0,
              intraStateSupplies: 0,
              nonGstSupplies: 0
            };
            data.table51 = {
              interestIgst: 0, interestCgst: 0, interestSgst: 0, interestCess: 0,
              lateFeeCgst: 0, lateFeeSgst: 0,
              totalInterest: 0, totalLateFee: 0
            };
            data.status = 'Not Filed';
            setIsPaymentCompleted(false);
          } else {
            if (isPeriodReset(normPeriod, gstin)) {
              data.table31 = {
                outwardTaxableSupplies: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                zeroRatedSupplies: { taxableValue: 0, igst: 0, cess: 0 },
                nilRatedExemptSupplies: { taxableValue: 0 },
                inwardSuppliesRcm: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                nonGstOutwardSupplies: { taxableValue: 0 },
                total: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 }
              };
              data.table311 = {
                ecoTaxableSuppliesU95: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                ecoSuppliesByRegistered: { taxableValue: 0 },
                total: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 }
              };
            }
            if (isGstr2bReset(normPeriod, gstin)) {
              data.table4 = {
                importGoods: { taxableValue: 0, igst: 0, cess: 0 },
                importServices: { taxableValue: 0, igst: 0, cess: 0 },
                inwardReverseCharge: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                isd: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                allOtherItc: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                totalItcAvailable: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                reversedRule38_42_43: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                reversedOthers: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                totalItcReversed: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                netItc: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                ineligibleAsPer17_5: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 },
                ineligibleOthers: { taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0 }
              };
            }
            try {
              const stored = localStorage.getItem(`gst_3b_table31_computed_${gstin}_${normPeriod}`);
              if (stored) {
                data.table31 = JSON.parse(stored);
              }
            } catch (e) {}
            try {
              const stored311 = localStorage.getItem(`gst_3b_table311_computed_${gstin}_${normPeriod}`);
              if (stored311) {
                data.table311 = JSON.parse(stored311);
              }
            } catch (e) {}
            try {
              const stored32 = localStorage.getItem(`gst_3b_table32_computed_${gstin}_${normPeriod}`);
              if (stored32) {
                data.table32 = JSON.parse(stored32);
              }
            } catch (e) {}
            try {
              const stored4 = localStorage.getItem(`gst_3b_table4_computed_${gstin}_${normPeriod}`);
              if (stored4) {
                data.table4 = JSON.parse(stored4);
              }
            } catch (e) {}
            try {
              const stored5 = localStorage.getItem(`gst_3b_table5_computed_${gstin}_${normPeriod}`);
              if (stored5) {
                data.table5 = JSON.parse(stored5);
              }
            } catch (e) {}
            try {
              const stored51 = localStorage.getItem(`gst_3b_table51_computed_${gstin}_${normPeriod}`);
              if (stored51) {
                data.table51 = JSON.parse(stored51);
              }
            } catch (e) {}
            if (data.status === 'Filed') {
              setIsPaymentCompleted(true);
            }
          }
          setSummaryData(data);
        }
      })
      .catch(err => {
        console.warn('GSTR-3B summary fetch notice:', err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchGstr3bSummary();
    setShowSummaryModal(true);

    const handleSync = () => {
      fetchGstr3bSummary();
    };

    window.addEventListener('gst_3b_payment_completed', handleSync);
    window.addEventListener('gst_3b_table32_updated', handleSync);
    window.addEventListener('gst_3b_table4_updated', handleSync);
    window.addEventListener('gst_3b_table5_updated', handleSync);
    window.addEventListener('gst_3b_table51_updated', handleSync);
    window.addEventListener('gst_ims_updated', handleSync);
    window.addEventListener('gst_gstr1_filed', handleSync);
    window.addEventListener('gst_gstr2b_computed', handleSync);
    window.addEventListener('gst_gstr1_reset', handleSync);
    window.addEventListener('gst_gstr2b_reset', handleSync);
    window.addEventListener('gst_3b_reset', handleSync);

    return () => {
      window.removeEventListener('gst_3b_payment_completed', handleSync);
      window.removeEventListener('gst_3b_table32_updated', handleSync);
      window.removeEventListener('gst_3b_table4_updated', handleSync);
      window.removeEventListener('gst_3b_table5_updated', handleSync);
      window.removeEventListener('gst_3b_table51_updated', handleSync);
      window.removeEventListener('gst_ims_updated', handleSync);
      window.removeEventListener('gst_gstr1_filed', handleSync);
      window.removeEventListener('gst_gstr2b_computed', handleSync);
      window.removeEventListener('gst_gstr1_reset', handleSync);
      window.removeEventListener('gst_gstr2b_reset', handleSync);
      window.removeEventListener('gst_3b_reset', handleSync);
    };
  }, [gstin, periodCode, normPeriod]);

  const formatAmount = (num, fallback = '0.00') => {
    if (num === undefined || num === null || isNaN(num)) return fallback;
    return Number(num).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Dynamic Tile 3.1: Tax on outward and reverse charge inward supplies
  const dynamicTile31 = {
    taxable: formatAmount(summaryData?.table31?.total?.taxableValue ?? 0),
    igst: formatAmount(summaryData?.table31?.total?.igst ?? 0),
    cgst: formatAmount(summaryData?.table31?.total?.cgst ?? 0),
    sgst: formatAmount(summaryData?.table31?.total?.sgst ?? 0),
    cess: formatAmount(summaryData?.table31?.total?.cess ?? 0)
  };

  // Dynamic Tile 3.1.1: Supplies notified under section 9(5)
  const dynamicTile311 = {
    taxable: formatAmount(summaryData?.table311?.total?.taxableValue ?? 0),
    igst: formatAmount(summaryData?.table311?.total?.igst ?? 0),
    cgst: formatAmount(summaryData?.table311?.total?.cgst ?? 0),
    sgst: formatAmount(summaryData?.table311?.total?.sgst ?? 0),
    cess: formatAmount(summaryData?.table311?.total?.cess ?? 0)
  };

  // Dynamic Tile 3.2: Inter-state supplies to unregistered, composition, UIN
  const dynamicTile32 = {
    taxable: formatAmount(summaryData?.table32?.totalTaxableValue ?? 0),
    igst: formatAmount(summaryData?.table32?.totalIgst ?? 0)
  };

  // Dynamic Tile 4: Eligible ITC (Auto-drafted from GSTR-2B / IMS)
  const dynamicTile4 = {
    taxable: formatAmount(summaryData?.table4?.allOtherItc?.taxableValue ?? 0),
    igst: formatAmount(summaryData?.table4?.netItc?.igst ?? 0),
    cgst: formatAmount(summaryData?.table4?.netItc?.cgst ?? 0),
    sgst: formatAmount(summaryData?.table4?.netItc?.sgst ?? 0),
    cess: formatAmount(summaryData?.table4?.netItc?.cess ?? 0)
  };

  // Dynamic Tile 5: Values of exempt, nil-rated and non-GST inward supplies
  const dynamicTile5 = {
    interstate: formatAmount(summaryData?.table5?.interStateSupplies ?? 0),
    intrastate: formatAmount(summaryData?.table5?.intraStateSupplies ?? 0)
  };

  // Dynamic Tile 5.1: Interest and Late fee for previous tax period
  const dynamicTile51 = {
    igst: formatAmount(summaryData?.table51?.interestIgst ?? 0),
    cgst: formatAmount((summaryData?.table51?.interestCgst ?? 0) + (summaryData?.table51?.lateFeeCgst ?? 0)),
    sgst: formatAmount((summaryData?.table51?.interestSgst ?? 0) + (summaryData?.table51?.lateFeeSgst ?? 0)),
    cess: formatAmount(summaryData?.table51?.interestCess ?? 0)
  };

  const filingStatus = isPaymentCompleted 
    ? 'Filed' 
    : (summaryData?.status || 'Not Filed');
  const isNotFiled = filingStatus === 'Not Filed';

  // File download handlers with official GST portal layout
  const downloadGstr3bPdf = (isDraft = false) => {
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
      const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
      const margin = 12;
      const contentWidth = pageWidth - (margin * 2); // 186mm
      let currentY = 12;
      let pageNumber = 1;

      const drawHeader = () => {
        // Official GST Navy Header Banner
        doc.setFillColor(30, 58, 95); // #1E3A5F
        doc.rect(0, 0, pageWidth, 20, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('FORM GSTR-3B', pageWidth / 2, 8.5, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        const sub = isDraft 
          ? '[See Rule 61(5)] - Summary Page of Form GSTR-3B for Review' 
          : '[See Rule 61(5)] - Auto-drafted System Generated Summary for Form GSTR-3B';
        doc.text(sub, pageWidth / 2, 14.5, { align: 'center' });
        doc.setTextColor(0, 0, 0);
      };

      const addFooter = (pNum, totalP) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(120, 120, 120);
        doc.setDrawColor(210, 215, 220);
        doc.line(margin, pageHeight - 9, pageWidth - margin, pageHeight - 9);
        const titleStr = isDraft ? 'FORM GSTR-3B Draft Summary' : 'FORM GSTR-3B System Generated Summary';
        doc.text(`Goods and Services Tax Portal • ${titleStr}`, margin, pageHeight - 5);
        doc.text(`Page ${pNum} of ${totalP}`, pageWidth - margin, pageHeight - 5, { align: 'right' });
      };

      const checkPageBreak = (neededHeight) => {
        if (currentY + neededHeight > pageHeight - 16) {
          doc.addPage();
          pageNumber++;
          drawHeader();
          currentY = 25;
        }
      };

      drawHeader();
      currentY = 24;

      // Generation info
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(90, 100, 110);
      const noteStr = isDraft 
        ? '(Summary draft generated for review prior to tax liability set-off & filing)'
        : '(System auto-drafted based on GSTR-1/1A, GSTR-2B, and Electronic Cash/Credit Ledgers)';
      doc.text(noteStr, pageWidth / 2, currentY, { align: 'center' });
      currentY += 4.5;

      // Taxpayer Profile Box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, currentY, contentWidth, 23, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(30, 41, 59);

      // Row 1
      doc.text('1. GSTIN:', margin + 3, currentY + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.text(gstin, margin + 22, currentY + 5.5);

      doc.setFont('helvetica', 'bold');
      doc.text('2. Legal Name:', margin + 68, currentY + 5.5);
      doc.setFont('helvetica', 'normal');
      const dispLegalName = summaryData?.legalName || legalName;
      doc.text(dispLegalName.length > 32 ? dispLegalName.substring(0, 32) + '...' : dispLegalName, margin + 92, currentY + 5.5);

      // Row 2
      doc.setFont('helvetica', 'bold');
      doc.text('3. Trade Name:', margin + 3, currentY + 12);
      doc.setFont('helvetica', 'normal');
      const dispTradeName = summaryData?.tradeName || currentTaxpayer?.tradeName || dispLegalName;
      doc.text(dispTradeName.length > 28 ? dispTradeName.substring(0, 28) + '...' : dispTradeName, margin + 25, currentY + 12);

      doc.setFont('helvetica', 'bold');
      doc.text('4. Financial Year:', margin + 68, currentY + 12);
      doc.setFont('helvetica', 'normal');
      doc.text(financialYear, margin + 95, currentY + 12);

      // Row 3
      doc.setFont('helvetica', 'bold');
      doc.text('5. Tax Period:', margin + 3, currentY + 18.5);
      doc.setFont('helvetica', 'normal');
      doc.text(`${period} (${periodCode})`, margin + 25, currentY + 18.5);

      doc.setFont('helvetica', 'bold');
      doc.text('6. Status & Due Date:', margin + 68, currentY + 18.5);
      doc.setFont('helvetica', 'normal');
      doc.text(`${filingStatus} • Due: ${summaryData?.dueDate || getDueDate(period)}`, margin + 102, currentY + 18.5);

      currentY += 27;

      // Table 1: Auto-Drafting Sources Status Table
      checkPageBreak(30);
      doc.setFillColor(30, 58, 95);
      doc.rect(margin, currentY, contentWidth, 5.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('1. System Auto-Drafting Summary Status', margin + 3, currentY + 4);
      currentY += 5.5;

      const srcW = [50, 30, 26, 26, 54];
      doc.setFillColor(235, 241, 248);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, currentY, contentWidth, 6, 'FD');
      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);

      let sx = margin;
      doc.text('GSTR-3B Table', sx + 2, currentY + 4.2);
      sx += srcW[0];
      doc.text('Source Form', sx + 2, currentY + 4.2);
      sx += srcW[1];
      doc.text('Form Status', sx + 2, currentY + 4.2);
      sx += srcW[2];
      doc.text('Summary Status', sx + 2, currentY + 4.2);
      sx += srcW[3];
      doc.text('Auto-Drafting Advisory', sx + 2, currentY + 4.2);
      currentY += 6;

      const srcRows = [
        ['3.1(a, b, c, e), 3.1.1 & 3.2 Liability', 'GSTR-1/1A', 'Filed', 'Yes', 'Generated based on GSTR-1 outward records filed'],
        ['3.1(d) Reverse Charge Inward', 'GSTR-2B', 'Generated', 'Yes', 'Auto-drafted from GSTR-2B inward RCM invoices'],
        ['4A(1, 3, 4, 5), 4D(2) Input Tax Credit', 'GSTR-2B', 'Generated', 'Yes', 'Auto-drafted from GSTR-2B reconciled ITC']
      ];

      srcRows.forEach((r, idx) => {
        const bg = idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252];
        doc.setFillColor(bg[0], bg[1], bg[2]);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, contentWidth, 5.5, 'FD');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.8);
        doc.setTextColor(30, 41, 59);

        let rx = margin;
        doc.text(r[0], rx + 2, currentY + 3.8);
        rx += srcW[0];
        doc.text(r[1], rx + 2, currentY + 3.8);
        rx += srcW[1];
        doc.text(r[2], rx + 2, currentY + 3.8);
        rx += srcW[2];
        doc.text(r[3], rx + 2, currentY + 3.8);
        rx += srcW[3];
        doc.text(r[4], rx + 2, currentY + 3.8);
        currentY += 5.5;
      });

      currentY += 4;

      // Table 3.1: Outward Supplies & Reverse Charge Inward
      checkPageBreak(50);
      doc.setFillColor(30, 58, 95);
      doc.rect(margin, currentY, contentWidth, 5.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('3.1 Details of Outward Supplies and inward supplies liable to reverse charge', margin + 3, currentY + 4);
      currentY += 5.5;

      const t31W = [76, 26, 21, 21, 21, 21];
      doc.setFillColor(235, 241, 248);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, currentY, contentWidth, 6, 'FD');
      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);

      let tx = margin;
      doc.text('Nature of Supplies', tx + 2, currentY + 4.2);
      tx += t31W[0];
      doc.text('Taxable (₹)', tx + t31W[1] - 2, currentY + 4.2, { align: 'right' });
      tx += t31W[1];
      doc.text('IGST (₹)', tx + t31W[2] - 2, currentY + 4.2, { align: 'right' });
      tx += t31W[2];
      doc.text('CGST (₹)', tx + t31W[3] - 2, currentY + 4.2, { align: 'right' });
      tx += t31W[3];
      doc.text('SGST (₹)', tx + t31W[4] - 2, currentY + 4.2, { align: 'right' });
      tx += t31W[4];
      doc.text('Cess (₹)', tx + t31W[5] - 2, currentY + 4.2, { align: 'right' });
      currentY += 6;

      const t31 = summaryData?.table31 || {};
      const t31Rows = [
        ['(a) Outward taxable supplies (other than zero, nil, exempt)', formatAmount(t31.outwardTaxable?.taxableValue), formatAmount(t31.outwardTaxable?.igst), formatAmount(t31.outwardTaxable?.cgst), formatAmount(t31.outwardTaxable?.sgst), formatAmount(t31.outwardTaxable?.cess)],
        ['(b) Outward taxable supplies (zero rated)', formatAmount(t31.zeroRated?.taxableValue), formatAmount(t31.zeroRated?.igst), formatAmount(t31.zeroRated?.cgst), formatAmount(t31.zeroRated?.sgst), formatAmount(t31.zeroRated?.cess)],
        ['(c) Other outward supplies (Nil rated, exempted)', formatAmount(t31.nilExempt?.taxableValue), '0.00', '0.00', '0.00', '0.00'],
        ['(d) Inward supplies (liable to reverse charge)', formatAmount(t31.inwardReverseCharge?.taxableValue), formatAmount(t31.inwardReverseCharge?.igst), formatAmount(t31.inwardReverseCharge?.cgst), formatAmount(t31.inwardReverseCharge?.sgst), formatAmount(t31.inwardReverseCharge?.cess)],
        ['(e) Non-GST outward supplies', formatAmount(t31.nonGst?.taxableValue), '0.00', '0.00', '0.00', '0.00'],
        ['Total Outward Tax Liability', formatAmount(t31.total?.taxableValue), formatAmount(t31.total?.igst), formatAmount(t31.total?.cgst), formatAmount(t31.total?.sgst), formatAmount(t31.total?.cess)]
      ];

      t31Rows.forEach((r, idx) => {
        const isTotal = idx === t31Rows.length - 1;
        const bg = isTotal ? [241, 245, 249] : (idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252]);
        doc.setFillColor(bg[0], bg[1], bg[2]);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, contentWidth, 5.5, 'FD');
        doc.setFont('helvetica', isTotal ? 'bold' : 'normal');
        doc.setFontSize(6.8);
        doc.setTextColor(30, 41, 59);

        let colX = margin;
        doc.text(r[0], colX + 2, currentY + 3.8);
        colX += t31W[0];
        doc.text(r[1], colX + t31W[1] - 2, currentY + 3.8, { align: 'right' });
        colX += t31W[1];
        doc.text(r[2], colX + t31W[2] - 2, currentY + 3.8, { align: 'right' });
        colX += t31W[2];
        doc.text(r[3], colX + t31W[3] - 2, currentY + 3.8, { align: 'right' });
        colX += t31W[3];
        doc.text(r[4], colX + t31W[4] - 2, currentY + 3.8, { align: 'right' });
        colX += t31W[4];
        doc.text(r[5], colX + t31W[5] - 2, currentY + 3.8, { align: 'right' });
        currentY += 5.5;
      });

      currentY += 4;

      // Table 4: Eligible Input Tax Credit (ITC)
      checkPageBreak(65);
      doc.setFillColor(30, 58, 95);
      doc.rect(margin, currentY, contentWidth, 5.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('4. Eligible Input Tax Credit (ITC)', margin + 3, currentY + 4);
      currentY += 5.5;

      const t4W = [102, 21, 21, 21, 21];
      doc.setFillColor(235, 241, 248);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, currentY, contentWidth, 6, 'FD');
      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);

      let t4x = margin;
      doc.text('Details', t4x + 2, currentY + 4.2);
      t4x += t4W[0];
      doc.text('Integrated (₹)', t4x + t4W[1] - 2, currentY + 4.2, { align: 'right' });
      t4x += t4W[1];
      doc.text('Central (₹)', t4x + t4W[2] - 2, currentY + 4.2, { align: 'right' });
      t4x += t4W[2];
      doc.text('State/UT (₹)', t4x + t4W[3] - 2, currentY + 4.2, { align: 'right' });
      t4x += t4W[3];
      doc.text('Cess (₹)', t4x + t4W[4] - 2, currentY + 4.2, { align: 'right' });
      currentY += 6;

      const t4 = summaryData?.table4 || {};
      const t4Rows = [
        ['(A) ITC Available (whether in full or part)', '', '', '', ''],
        ['  (1) Import of Goods', formatAmount(t4.importGoods?.igst), '0.00', '0.00', formatAmount(t4.importGoods?.cess)],
        ['  (2) Import of Services', formatAmount(t4.importServices?.igst), '0.00', '0.00', formatAmount(t4.importServices?.cess)],
        ['  (3) Inward supplies liable to reverse charge', formatAmount(t4.inwardReverseCharge?.igst), formatAmount(t4.inwardReverseCharge?.cgst), formatAmount(t4.inwardReverseCharge?.sgst), formatAmount(t4.inwardReverseCharge?.cess)],
        ['  (4) Inward supplies from ISD', formatAmount(t4.isd?.igst), formatAmount(t4.isd?.cgst), formatAmount(t4.isd?.sgst), formatAmount(t4.isd?.cess)],
        ['  (5) All other ITC', formatAmount(t4.allOtherItc?.igst), formatAmount(t4.allOtherItc?.cgst), formatAmount(t4.allOtherItc?.sgst), formatAmount(t4.allOtherItc?.cess)],
        ['Total ITC Available (A)', formatAmount(t4.totalItcAvailable?.igst), formatAmount(t4.totalItcAvailable?.cgst), formatAmount(t4.totalItcAvailable?.sgst), formatAmount(t4.totalItcAvailable?.cess)],
        ['(B) ITC Reversed (Rules 38, 42, 43 & Others)', formatAmount(t4.totalItcReversed?.igst), formatAmount(t4.totalItcReversed?.cgst), formatAmount(t4.totalItcReversed?.sgst), formatAmount(t4.totalItcReversed?.cess)],
        ['(C) Net ITC Available (A) - (B)', formatAmount(t4.netItc?.igst), formatAmount(t4.netItc?.cgst), formatAmount(t4.netItc?.sgst), formatAmount(t4.netItc?.cess)]
      ];

      t4Rows.forEach((r, idx) => {
        const isHeaderRow = r[0].startsWith('(A)');
        const isTotalRow = r[0].startsWith('Total ITC') || r[0].startsWith('(C) Net ITC');
        const bg = isHeaderRow ? [241, 245, 249] : (isTotalRow ? [235, 241, 248] : (idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252]));
        doc.setFillColor(bg[0], bg[1], bg[2]);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, contentWidth, 5.5, 'FD');
        doc.setFont('helvetica', (isHeaderRow || isTotalRow) ? 'bold' : 'normal');
        doc.setFontSize(6.8);
        doc.setTextColor(30, 41, 59);

        let colX = margin;
        doc.text(r[0], colX + 2, currentY + 3.8);
        colX += t4W[0];
        if (r[1]) doc.text(r[1], colX + t4W[1] - 2, currentY + 3.8, { align: 'right' });
        colX += t4W[1];
        if (r[2]) doc.text(r[2], colX + t4W[2] - 2, currentY + 3.8, { align: 'right' });
        colX += t4W[2];
        if (r[3]) doc.text(r[3], colX + t4W[3] - 2, currentY + 3.8, { align: 'right' });
        colX += t4W[3];
        if (r[4]) doc.text(r[4], colX + t4W[4] - 2, currentY + 3.8, { align: 'right' });
        currentY += 5.5;
      });

      currentY += 4;

      // Table 5.1 & Offset: Interest, Late Fee & Cash Set-off Summary
      checkPageBreak(38);
      doc.setFillColor(30, 58, 95);
      doc.rect(margin, currentY, contentWidth, 5.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('5.1 Interest & Late Fee / Payment of Tax (Offset)', margin + 3, currentY + 4);
      currentY += 5.5;

      const t51W = [102, 21, 21, 21, 21];
      doc.setFillColor(235, 241, 248);
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, currentY, contentWidth, 6, 'FD');
      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.8);

      let ptx = margin;
      doc.text('Head Description', ptx + 2, currentY + 4.2);
      ptx += t51W[0];
      doc.text('Integrated (₹)', ptx + t51W[1] - 2, currentY + 4.2, { align: 'right' });
      ptx += t51W[1];
      doc.text('Central (₹)', ptx + t51W[2] - 2, currentY + 4.2, { align: 'right' });
      ptx += t51W[2];
      doc.text('State/UT (₹)', ptx + t51W[3] - 2, currentY + 4.2, { align: 'right' });
      ptx += t51W[3];
      doc.text('Cess (₹)', ptx + t51W[4] - 2, currentY + 4.2, { align: 'right' });
      currentY += 6;

      const off = summaryData?.offsetSummary || {};
      const t51 = summaryData?.table51 || {};
      const offsetRows = [
        ['Total Tax Liability Payable', formatAmount(t31.total?.igst), formatAmount(t31.total?.cgst), formatAmount(t31.total?.sgst), formatAmount(t31.total?.cess)],
        ['Paid through ITC Set-off', formatAmount(off.paidViaItc?.igst), formatAmount(off.paidViaItc?.cgst), formatAmount(off.paidViaItc?.sgst), formatAmount(off.paidViaItc?.cess)],
        ['Tax Paid in Cash (Net Payable)', formatAmount(off.netCashPayable?.igst), formatAmount(off.netCashPayable?.cgst), formatAmount(off.netCashPayable?.sgst), formatAmount(off.netCashPayable?.cess)],
        ['Interest & Late Fee', formatAmount(t51.interestIgst), formatAmount((t51.interestCgst || 0) + (t51.lateFeeCgst || 0)), formatAmount((t51.interestSgst || 0) + (t51.lateFeeSgst || 0)), formatAmount(t51.interestCess)]
      ];

      offsetRows.forEach((r, idx) => {
        const bg = idx % 2 === 0 ? [255, 255, 255] : [248, 250, 252];
        doc.setFillColor(bg[0], bg[1], bg[2]);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, currentY, contentWidth, 5.5, 'FD');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.8);
        doc.setTextColor(30, 41, 59);

        let colX = margin;
        doc.text(r[0], colX + 2, currentY + 3.8);
        colX += t51W[0];
        doc.text(r[1], colX + t51W[1] - 2, currentY + 3.8, { align: 'right' });
        colX += t51W[1];
        doc.text(r[2], colX + t51W[2] - 2, currentY + 3.8, { align: 'right' });
        colX += t51W[2];
        doc.text(r[3], colX + t51W[3] - 2, currentY + 3.8, { align: 'right' });
        colX += t51W[3];
        doc.text(r[4], colX + t51W[4] - 2, currentY + 3.8, { align: 'right' });
        currentY += 5.5;
      });

      currentY += 6;

      // Verification Box
      checkPageBreak(18);
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(250, 250, 250);
      doc.rect(margin, currentY, contentWidth, 14, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(30, 41, 59);
      doc.text('Verification & Self-Declaration:', margin + 3, currentY + 4);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(71, 85, 105);
      doc.text('I hereby solemnly affirm and declare that the information given herein above is true and correct to the best of my knowledge and belief and nothing has been concealed there from.', margin + 3, currentY + 8);
      doc.text(`Authorized Signatory: ${dispLegalName} • Date: ${new Date().toLocaleDateString('en-GB')}`, margin + 3, currentY + 11.5);

      // Add footers with total page numbers
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        addFooter(i, totalPages);
      }

      // Download PDF file
      const fileName = isDraft 
        ? `FORM_GSTR3B_Draft_Summary_${gstin}_${periodCode}_${financialYear}.pdf`
        : `FORM_GSTR3B_System_Generated_${gstin}_${periodCode}_${financialYear}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error('Error generating GSTR-3B PDF:', err);
      alert('Generating PDF summary...');
    }
  };

  const handleDownloadDraft = () => {
    downloadGstr3bPdf(true);
  };

  const handleDownloadSystemGenerated = () => {
    downloadGstr3bPdf(false);
  };

  const handleSaveGstr3b = () => {
    try {
      localStorage.setItem(`gst_3b_saved_${gstin}_${periodCode}`, 'true');
      localStorage.setItem(`gst_3b_saved_${gstin}`, 'true');
    } catch {}
    setShowSaveBanner(true);
    alert('Save request is accepted. Please check status in sometime.');
  };

  if (current3bView === 'table3_1') {
    return (
      <Gstr3bTable31Details
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        summaryData={summaryData}
        onBack={() => setCurrent3bView('dashboard')}
        onConfirm={(updatedTable31) => {
          setSummaryData(prev => ({
            ...prev,
            table31: updatedTable31
          }));
          setShowSaveBanner(true);
          setCurrent3bView('dashboard');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  if (current3bView === 'table3_1_1') {
    return (
      <Gstr3bTable311Details
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        summaryData={summaryData}
        onBack={() => setCurrent3bView('dashboard')}
        onConfirm={(updatedTable311) => {
          setSummaryData(prev => ({
            ...prev,
            table311: updatedTable311
          }));
          setShowSaveBanner(true);
          setCurrent3bView('dashboard');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  if (current3bView === 'table3_2') {
    return (
      <Gstr3bTable32Details
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        summaryData={summaryData}
        onBack={() => setCurrent3bView('dashboard')}
        onConfirm={(updatedTable32) => {
          setSummaryData(prev => ({
            ...prev,
            table32: updatedTable32
          }));
          setShowSaveBanner(true);
          setCurrent3bView('dashboard');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  if (current3bView === 'table4') {
    return (
      <Gstr3bTable4Details
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        summaryData={summaryData}
        onBack={() => setCurrent3bView('dashboard')}
        onConfirm={(updatedTable4) => {
          setSummaryData(prev => ({
            ...prev,
            table4: updatedTable4
          }));
          setShowSaveBanner(true);
          setCurrent3bView('dashboard');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  if (current3bView === 'table5') {
    return (
      <Gstr3bTable5Details
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        summaryData={summaryData}
        onBack={() => setCurrent3bView('dashboard')}
        onConfirm={(updatedTable5) => {
          setSummaryData(prev => ({
            ...prev,
            table5: updatedTable5
          }));
          setShowSaveBanner(true);
          setCurrent3bView('dashboard');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  if (current3bView === 'table5_1') {
    return (
      <Gstr3bTable51Details
        currentTaxpayer={currentTaxpayer}
        period={period}
        financialYear={financialYear}
        summaryData={summaryData}
        onBack={() => setCurrent3bView('dashboard')}
        onConfirm={(updatedTable51) => {
          setSummaryData(prev => ({
            ...prev,
            table51: updatedTable51
          }));
          setShowSaveBanner(true);
          setCurrent3bView('dashboard');
        }}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '88vh', paddingBottom: '60px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '16px 24px' }}>
        
        {/* Title Header Row matching User Image */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px'
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: 700,
            color: '#1E293B',
            margin: 0
          }}>
            GSTR-3B - Monthly Return
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span 
              onClick={() => setShowFacilitationModal(true)}
              style={{
                fontSize: '13px',
                color: '#2563EB',
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              Facilitation in filing GSTR-3B
            </span>
            <button
              type="button"
              onClick={() => setShowFacilitationModal(true)}
              style={{
                backgroundColor: '#1E3A5F',
                border: 'none',
                borderRadius: '2px',
                padding: '5px 7px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF'
              }}
              title="Facilitation in filing GSTR-3B"
            >
              <RotateCw size={13} color="#FFFFFF" />
            </button>
          </div>
        </div>

        {/* Taxpayer Information Card matching User Image */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #CBD5E1',
          padding: '14px 20px',
          marginBottom: '16px',
          borderRadius: '2px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px 24px',
            fontSize: '12.5px',
            color: '#1E293B'
          }}>
            <div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ fontWeight: 600 }}>GSTIN - </span>
                <span>{gstin}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>FY - </span>
                <span>{financialYear}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ fontWeight: 600 }}>Legal Name - </span>
                <span>{summaryData?.legalName || legalName}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Return Period - </span>
                <span>{period}</span>
              </div>
            </div>

            <div>
              <div style={{ marginBottom: '8px' }}>
                <span style={{ fontWeight: 600 }}>Status - </span>
                <span style={{
                  color: filingStatus === 'Filed' ? '#16A34A' : '#1E293B',
                  fontWeight: filingStatus === 'Filed' ? 700 : 500
                }}>
                  {filingStatus}
                </span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Due Date - </span>
                <span>{summaryData?.dueDate || getDueDate(period)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Help Notice Card matching User Image */}
        <div style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FDE68A',
          borderRadius: '2px',
          padding: '12px 18px',
          marginBottom: '14px',
          fontSize: '12.5px',
          color: '#1E293B'
        }}>
          <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13.5px', marginBottom: '6px', color: '#1E293B' }}>
            Help
          </div>
          <p style={{ margin: 0, lineHeight: 1.55, textAlign: 'left', color: '#1E293B' }}>
            Please click on a box (tile) and enter relevant details therein. Save and click on the next box to enter relevant details. Once you have filled up the information relating to a tile, you will see gross (summary) figures on the tiles. You can view the preview by clicking on Preview button. You can click on Back button to go to previous screen anytime. Data saved by you will not be deleted.
          </p>
        </div>

        {/* Green Save Success banner matching User Image */}
        {showSaveBanner && (
          <div style={{
            backgroundColor: '#DCFCE7',
            border: '1px solid #86EFAC',
            borderRadius: '2px',
            padding: '10px 18px',
            marginBottom: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12.5px',
            color: '#15803D'
          }}>
            <span>GSTR3B details saved successfully.</span>
            <button
              type="button"
              onClick={() => setShowSaveBanner(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#15803D',
                cursor: 'pointer',
                padding: '0 4px',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Helper Links Row matching User Image */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '18px',
          fontSize: '12.5px'
        }}>
          <div>
            <span 
              onClick={() => setShowSummaryModal(true)}
              style={{
                color: '#2563EB',
                cursor: 'pointer',
                fontWeight: 600,
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Click here
            </span>
            <span style={{ color: '#1E293B', marginLeft: '4px' }}>
              for system generated summary status for GSTR-3B.
            </span>
          </div>

          <div>
            <span 
              onClick={() => setShowHelpModal(true)}
              style={{
                color: '#2563EB',
                cursor: 'pointer',
                fontWeight: 500,
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Help Manual
            </span>
          </div>
        </div>

        {/* 6 GSTR-3B Table Tiles Grid matching User Image */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
          marginBottom: '20px'
        }}>
          {/* TILE 1: Table 3.1 Tax on outward and reverse charge inward supplies */}
          <div 
            onClick={() => setCurrent3bView('table3_1')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 3.1"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              3.1 Tax on outward and reverse charge inward supplies
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile31.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile31.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile31.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile31.cess}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 2: Table 3.1.1 Supplies notified under section 9(5) of the CGST Act, 2017 */}
          <div 
            onClick={() => setCurrent3bView('table3_1_1')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 3.1.1"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              3.1.1 Supplies notified under section 9(5) of the CGST Act, 2017
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile311.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile311.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile311.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile311.cess}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 3: Table 3.2 Inter-state supplies */}
          <div 
            onClick={() => setCurrent3bView('table3_2')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 3.2"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              3.2 Inter-state supplies
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Taxable Value</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile32.taxable}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile32.igst}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 4: Table 4. Eligible ITC */}
          <div 
            onClick={() => setCurrent3bView('table4')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 4 (Eligible ITC)"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              4. Eligible ITC
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile4.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile4.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile4.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile4.cess}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 5: Table 5. Exempt, nil and Non GST inward supplies */}
          <div 
            onClick={() => setCurrent3bView('table5')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 5"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              5. Exempt, nil and Non GST inward supplies
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Inter-state supplies</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile5.interstate}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Intra-state supplies</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile5.intrastate}</div>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 6: Table 5.1 Interest and Late fee for previous tax period */}
          <div 
            onClick={() => setCurrent3bView('table5_1')}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              transition: 'box-shadow 0.15s, transform 0.15s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'none';
            }}
            title="Click to view/enter details for Table 5.1"
          >
            <div style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              padding: '10px 14px',
              fontSize: '13px',
              fontWeight: 700,
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center'
            }}>
              5.1 Interest and Late fee for previous tax period
            </div>
            <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Integrated Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile51.igst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>Central Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile51.cgst}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>State/UT Tax</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile51.sgst}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11.5px', color: '#1E293B', marginBottom: '3px' }}>CESS (₹)</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>₹{dynamicTile51.cess}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Important Message Box matching User Image */}
        <div style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #60A5FA',
          borderRadius: '2px',
          overflow: 'hidden',
          marginBottom: '26px'
        }}>
          <div style={{
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            padding: '7px 14px',
            textAlign: 'center',
            fontSize: '13px',
            fontWeight: 700
          }}>
            Important Message
          </div>
          <div style={{
            padding: '14px 20px',
            fontSize: '12px',
            lineHeight: 1.65,
            color: '#1E293B',
            backgroundColor: '#F8FAFC'
          }}>
            <p style={{ margin: '0 0 6px 0', fontWeight: 600 }}>
              Once you have filled the relevant tables, please follow the following steps for filing:-
            </p>
            <ul style={{ margin: 0, paddingLeft: '18px', listStyleType: 'disc' }}>
              <li style={{ marginBottom: '4px' }}>Please click on 'Save GSTR3B' on the summary page.</li>
              <li style={{ marginBottom: '4px' }}>You may download and preview/save the draft GSTR-3B.</li>
              <li style={{ marginBottom: '4px' }}>Click on 'Proceed to payment' to offset your liabilities.</li>
              <li style={{ marginBottom: '4px' }}>In case of insufficient cash balance to set off the liabilities, challan creation facility has been provided on the same screen.</li>
              <li>After setting off liabilities, GSTR-3B can be filed by attaching DSC/EVC.</li>
            </ul>
          </div>
        </div>

        {/* Bottom Action Buttons matching User Image */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '20px'
        }}>
          {/* BACK */}
          <button
            type="button"
            onClick={onBack}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1E293B',
              border: '1px solid #1E293B',
              padding: '8px 24px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer'
            }}
          >
            BACK
          </button>

          {/* SYSTEM GENERATED GSTR-3B */}
          <div
            style={{ position: 'relative', display: 'inline-flex' }}
            onMouseEnter={() => setHoveredButtonTooltip('system_generated')}
            onMouseLeave={() => setHoveredButtonTooltip(null)}
          >
            {hoveredButtonTooltip === 'system_generated' && (
              <div style={{
                position: 'absolute',
                bottom: 'calc(100% + 9px)',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: '#1E1E1E',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 500,
                padding: '6px 12px',
                borderRadius: '2px',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                pointerEvents: 'none',
                zIndex: 1000
              }}>
                Click here to download GSTR-3B system generated PDF
                <div style={{
                  position: 'absolute',
                  bottom: '-5px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 0,
                  height: 0,
                  borderLeft: '5px solid transparent',
                  borderRight: '5px solid transparent',
                  borderTop: '5px solid #1E1E1E'
                }} />
              </div>
            )}
            <button
              type="button"
              onClick={handleDownloadSystemGenerated}
              style={{
                backgroundColor: '#D32F2F',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#B71C1C'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#D32F2F'}
            >
              SYSTEM GENERATED GSTR-3B
            </button>
          </div>

          {/* SAVE GSTR3B */}
          <button
            type="button"
            onClick={handleSaveGstr3b}
            style={{
              backgroundColor: '#1E3A5F',
              color: '#FFFFFF',
              border: 'none',
              padding: '8px 22px',
              fontSize: '12px',
              fontWeight: 700,
              borderRadius: '2px',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#132845'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#1E3A5F'}
          >
            SAVE GSTR3B
          </button>

          {/* PREVIEW DRAFT GSTR-3B */}
          <div
            style={{ position: 'relative', display: 'inline-flex' }}
            onMouseEnter={() => setHoveredButtonTooltip('preview_draft')}
            onMouseLeave={() => setHoveredButtonTooltip(null)}
          >
            {hoveredButtonTooltip === 'preview_draft' && (
              <div style={{
                position: 'absolute',
                bottom: 'calc(100% + 9px)',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: '#1E1E1E',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 500,
                padding: '6px 12px',
                borderRadius: '2px',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                pointerEvents: 'none',
                zIndex: 1000
              }}>
                Please click here to download the Summary page of GSTR-3b for your review
                <div style={{
                  position: 'absolute',
                  bottom: '-5px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 0,
                  height: 0,
                  borderLeft: '5px solid transparent',
                  borderRight: '5px solid transparent',
                  borderTop: '5px solid #1E1E1E'
                }} />
              </div>
            )}
            <button
              type="button"
              onClick={handleDownloadDraft}
              style={{
                backgroundColor: '#1E3A5F',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#132845'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#1E3A5F'}
            >
              PREVIEW DRAFT GSTR-3B
            </button>
          </div>

          {/* PROCEED TO PAYMENT */}
          <div
            style={{ position: 'relative', display: 'inline-flex' }}
            onMouseEnter={() => setHoveredButtonTooltip('proceed_payment')}
            onMouseLeave={() => setHoveredButtonTooltip(null)}
          >
            {hoveredButtonTooltip === 'proceed_payment' && (
              <div style={{
                position: 'absolute',
                bottom: 'calc(100% + 9px)',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: '#1E1E1E',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 500,
                padding: '6px 14px',
                borderRadius: '2px',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                pointerEvents: 'none',
                zIndex: 1000
              }}>
                Payment of Tax
                <div style={{
                  position: 'absolute',
                  bottom: '-5px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 0,
                  height: 0,
                  borderLeft: '5px solid transparent',
                  borderRight: '5px solid transparent',
                  borderTop: '5px solid #1E1E1E'
                }} />
              </div>
            )}
            <button
              type="button"
              onClick={isPaymentCompleted ? undefined : () => setShowPaymentModal(true)}
              disabled={isPaymentCompleted}
              style={{
                backgroundColor: isPaymentCompleted ? '#16A34A' : '#1E3A5F',
                color: '#FFFFFF',
                border: 'none',
                padding: '8px 22px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '2px',
                cursor: isPaymentCompleted ? 'default' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseEnter={(e) => {
                if (!isPaymentCompleted) e.target.style.backgroundColor = '#132845';
              }}
              onMouseLeave={(e) => {
                if (!isPaymentCompleted) e.target.style.backgroundColor = isPaymentCompleted ? '#16A34A' : '#1E3A5F';
              }}
            >
              {isPaymentCompleted ? '✓ PAYMENT COMPLETED & FILED' : 'PROCEED TO PAYMENT'}
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* MODAL POPUP: System Generated Summary for GSTR-3B */}
      {/* ========================================================================= */}
      {showSummaryModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '920px',
            padding: '22px 24px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            <h3 style={{
              fontSize: '14.5px',
              fontWeight: 600,
              color: '#1E293B',
              margin: '0 0 14px 0'
            }}>
              System generated summary for GSTR-3B:
            </h3>

            <div style={{
              border: '1px solid #CBD5E1',
              borderRadius: '2px',
              overflow: 'hidden',
              marginBottom: '20px'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid #CBD5E1' }}>
                    <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', width: '140px', fontWeight: 700, color: '#1E293B' }}>
                      GSTR-3B Table
                    </th>
                    <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', width: '100px', fontWeight: 700, color: '#1E293B' }}>
                      Source Form
                    </th>
                    <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', width: '90px', fontWeight: 700, color: '#1E293B' }}>
                      Form status
                    </th>
                    <th style={{ padding: '10px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', width: '100px', fontWeight: 700, color: '#1E293B' }}>
                      Summary status
                    </th>
                    <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>
                      Advisory
                    </th>
                  </tr>
                </thead>

                <tbody>
                  <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                      3.1(a, b, c, e), 3.1.1 and 3.2 Liability
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                      GSTR-1/1A
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                      Filed
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                      Yes
                    </td>
                    <td 
                      rowSpan={3} 
                      style={{ 
                        padding: '16px 18px', 
                        verticalAlign: 'top', 
                        fontSize: '12px', 
                        lineHeight: 1.55, 
                        color: '#1E293B',
                        textAlign: 'left'
                      }}
                    >
                      System has generated summary of Table 3.1 (a, b, c, e), 3.1.1 and Table 3.2 of FORM GSTR-3B based on your GSTR-1/1A filed by you for the current tax period. System has auto-drafted summary of Table 3.1(d) and Table 4 of FORM GSTR-3B based on your GSTR-2B generated for the current return period. To view the system generated details, you may click on Preview Draft GSTR-3B button.
                    </td>
                  </tr>

                  <tr style={{ borderBottom: '1px solid #CBD5E1' }}>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                      3.1(d) Reverse Charge
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                      GSTR-2B
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                      Generated
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                      Yes
                    </td>
                  </tr>

                  <tr>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', lineHeight: 1.45, color: '#1E293B' }}>
                      4A(1, 3, 4, 5), 4D(2) Input Tax Credit
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', color: '#1E293B' }}>
                      GSTR-2B
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                      Generated
                    </td>
                    <td style={{ padding: '14px 12px', borderRight: '1px solid #CBD5E1', textAlign: 'center', backgroundColor: '#C8E6C9', color: '#1E293B' }}>
                      Yes
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowSummaryModal(false)}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1px solid #1E293B',
                  padding: '7px 24px',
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
      )}

      {/* ========================================================================= */}
      {/* MODAL: Tile Detail View / Editor */}
      {/* ========================================================================= */}
      {activeTileDetail && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '2px',
            width: '100%',
            maxWidth: '850px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '22px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #E2E8F0', paddingBottom: '10px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E3A5F', margin: 0 }}>
                {activeTileDetail === '3.1' && '3.1 Details of Outward Supplies and inward supplies liable to reverse charge'}
                {activeTileDetail === '3.1.1' && '3.1.1 Details of supplies notified under section 9(5) of the CGST Act, 2017'}
                {activeTileDetail === '3.2' && '3.2 Inter-state supplies made to unregistered persons, composition dealers and UIN holders'}
                {activeTileDetail === '4' && '4. Eligible Input Tax Credit (ITC)'}
                {activeTileDetail === '5' && '5. Values of exempt, nil-rated and non-GST inward supplies'}
                {activeTileDetail === '5.1' && '5.1 Interest and Late fee for previous tax period'}
              </h3>
              <button 
                type="button" 
                onClick={() => setActiveTileDetail(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Tile 4 Detail View */}
            {activeTileDetail === '4' && (
              <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1E3A5F', color: '#FFF' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Details</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Central Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Cess (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ backgroundColor: '#F8FAFC', fontWeight: 700 }}>
                      <td colSpan={5} style={{ padding: '6px 10px' }}>(A) ITC Available (whether in full or part)</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(1) Import of goods</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.importGoods?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.importGoods?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(2) Import of services</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.importServices?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.importServices?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(3) Inward supplies liable to reverse charge</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.inwardReverseCharge?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.inwardReverseCharge?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.inwardReverseCharge?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.inwardReverseCharge?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(4) Inward supplies from ISD</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.isd?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.isd?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.isd?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.isd?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F0FDF4' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px', fontWeight: 600 }}>(5) All other ITC (Auto-drafted from GSTR-2B)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{formatAmount(summaryData?.table4?.allOtherItc?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{formatAmount(summaryData?.table4?.allOtherItc?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{formatAmount(summaryData?.table4?.allOtherItc?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{formatAmount(summaryData?.table4?.allOtherItc?.cess)}</td>
                    </tr>
                    <tr style={{ backgroundColor: '#F8FAFC', fontWeight: 700 }}>
                      <td colSpan={5} style={{ padding: '6px 10px' }}>(B) ITC Reversed</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(1) As per rules 38, 42 & 43 & section 17(5)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.reversedRule38_42_43?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.reversedRule38_42_43?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.reversedRule38_42_43?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.reversedRule38_42_43?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px', paddingLeft: '20px' }}>(2) Others (IMS Rejected / Supplier Credit Notes)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.reversedOthers?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.reversedOthers?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.reversedOthers?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table4?.reversedOthers?.cess)}</td>
                    </tr>
                    <tr style={{ backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                      <td style={{ padding: '10px' }}>(C) Net ITC Available (A) - (B)</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile4.igst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile4.cgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile4.sgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile4.cess}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Tile 3.1 Detail View */}
            {activeTileDetail === '3.1' && (
              <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1E3A5F', color: '#FFF' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Nature of Supplies</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Taxable Value (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Central Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Cess (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F0FDF4' }}>
                      <td style={{ padding: '8px 10px' }}>(a) Outward taxable supplies (other than zero rated, nil rated and exempted)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(summaryData?.table31?.outwardTaxable?.taxableValue)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{formatAmount(summaryData?.table31?.outwardTaxable?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{formatAmount(summaryData?.table31?.outwardTaxable?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{formatAmount(summaryData?.table31?.outwardTaxable?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 700 }}>{formatAmount(summaryData?.table31?.outwardTaxable?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(b) Outward taxable supplies (zero rated)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.zeroRated?.taxableValue)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.zeroRated?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.zeroRated?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(c) Other outward supplies (Nil rated, exempted)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.nilExempt?.taxableValue)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(d) Inward supplies (liable to reverse charge)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.inwardReverseCharge?.taxableValue)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.inwardReverseCharge?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.inwardReverseCharge?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.inwardReverseCharge?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.inwardReverseCharge?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(e) Non-GST outward supplies</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table31?.nonGst?.taxableValue)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                    </tr>
                    <tr style={{ backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                      <td style={{ padding: '10px' }}>Total Tax Liability</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.taxable}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.igst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.cgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.sgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile31.cess}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Tile 3.1.1 Detail View */}
            {activeTileDetail === '3.1.1' && (
              <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1E3A5F', color: '#FFF' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Nature of Supplies</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Taxable Value (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Central Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Cess (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(i) Taxable supplies on which ECO pays tax u/s 9(5)</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesEcoPays?.taxableValue)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesEcoPays?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesEcoPays?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesEcoPays?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesEcoPays?.cess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(ii) Taxable supplies made by registered person through ECO</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesThroughEco?.taxableValue)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesThroughEco?.igst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesThroughEco?.cgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesThroughEco?.sgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table311?.suppliesThroughEco?.cess)}</td>
                    </tr>
                    <tr style={{ backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                      <td style={{ padding: '10px' }}>Total</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile311.taxable}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile311.igst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile311.cgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile311.sgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile311.cess}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Tile 3.2 Detail View */}
            {activeTileDetail === '3.2' && (
              <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1E3A5F', color: '#FFF' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Place of Supply (State/UT)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Total Taxable Value (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Amount of Integrated Tax (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaryData?.table32?.suppliesToUnregistered?.length > 0 ? (
                      summaryData.table32.suppliesToUnregistered.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #E2E8F0' }}>
                          <td style={{ padding: '8px 10px' }}>{item.placeOfSupply}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(item.taxableValue)}</td>
                          <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>{formatAmount(item.igst)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} style={{ padding: '14px', textAlign: 'center', color: '#64748B' }}>
                          No inter-state supplies made to unregistered persons in this period.
                        </td>
                      </tr>
                    )}
                    <tr style={{ backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                      <td style={{ padding: '10px' }}>Total Inter-state Supplies to Unregistered Persons</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile32.taxable}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile32.igst}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Tile 5 Detail View */}
            {activeTileDetail === '5' && (
              <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1E3A5F', color: '#FFF' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Nature of Supplies</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Inter-State Supplies (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Intra-State Supplies (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>From a supplier under composition scheme, Exempt and Nil rated supply</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{dynamicTile5.interstate}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{dynamicTile5.intrastate}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>Non-GST inward supplies</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>0.00</td>
                    </tr>
                    <tr style={{ backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                      <td style={{ padding: '10px' }}>Total</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile5.interstate}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile5.intrastate}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Tile 5.1 Detail View */}
            {activeTileDetail === '5.1' && (
              <div style={{ fontSize: '12px', marginBottom: '20px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1E3A5F', color: '#FFF' }}>
                      <th style={{ padding: '8px 10px', textAlign: 'left' }}>Details</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Central Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right' }}>Cess (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(A) Interest for previous tax period</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table51?.interestIgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table51?.interestCgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table51?.interestSgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table51?.interestCess)}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>(B) Late fee for previous tax period</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table51?.lateFeeCgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatAmount(summaryData?.table51?.lateFeeSgst)}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>-</td>
                    </tr>
                    <tr style={{ backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                      <td style={{ padding: '10px' }}>Total Interest and Late Fee</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile51.igst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile51.cgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile51.sgst}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>{dynamicTile51.cess}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
              <button
                type="button"
                onClick={() => setActiveTileDetail(null)}
                style={{
                  backgroundColor: '#FFFFFF',
                  color: '#1E293B',
                  border: '1px solid #1E293B',
                  padding: '7px 20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTileDetail(null);
                  setShowSaveBanner(true);
                }}
                style={{
                  backgroundColor: '#1E3A5F',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '7px 24px',
                  fontSize: '12px',
                  fontWeight: 700,
                  borderRadius: '2px',
                  cursor: 'pointer'
                }}
              >
                CONFIRM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Proceed to Payment / Offset Liabilities */}
      {/* ========================================================================= */}
      {showPaymentModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '650px',
            padding: '22px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E3A5F', margin: '0 0 12px 0' }}>
              Payment of Tax — Offset Liabilities
            </h3>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: '#475569', margin: '0 0 16px 0' }}>
              Your output tax liability will be offset against eligible ITC from Electronic Credit Ledger. Any balance remaining will be paid via Electronic Cash Ledger.
            </p>

            <div style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', padding: '12px 16px', borderRadius: '4px', marginBottom: '14px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Total Tax Liability:</span>
                <span style={{ fontWeight: 700 }}>₹{formatAmount(summaryData?.offsetSummary?.totalLiability?.totalTax ?? 0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#15803D' }}>
                <span>Paid via ITC (Credit Ledger):</span>
                <span style={{ fontWeight: 700 }}>₹{formatAmount(summaryData?.offsetSummary?.paidViaItc?.totalTax ?? 0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1E293B', fontWeight: 700, borderTop: '1px solid #E2E8F0', paddingTop: '6px' }}>
                <span>Net Cash Payable:</span>
                <span style={{ color: '#2563EB' }}>₹{formatAmount(summaryData?.offsetSummary?.netCashPayable?.totalTax ?? 0)}</span>
              </div>
            </div>

            {/* Set-off breakdown table */}
            <div style={{ marginBottom: '16px', fontSize: '11.5px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #CBD5E1' }}>
                <thead>
                  <tr style={{ backgroundColor: '#1E3A5F', color: '#FFFFFF' }}>
                    <th style={{ padding: '6px 8px', textAlign: 'left' }}>Description</th>
                    <th style={{ padding: '6px 8px', textAlign: 'right' }}>Integrated Tax (₹)</th>
                    <th style={{ padding: '6px 8px', textAlign: 'right' }}>Central Tax (₹)</th>
                    <th style={{ padding: '6px 8px', textAlign: 'right' }}>State/UT Tax (₹)</th>
                    <th style={{ padding: '6px 8px', textAlign: 'right' }}>Cess (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '6px 8px', fontWeight: 600 }}>Tax Liability</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.totalLiability?.igst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.totalLiability?.cgst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.totalLiability?.sgst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.totalLiability?.cess)}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#15803D' }}>
                    <td style={{ padding: '6px 8px', fontWeight: 600 }}>Paid through ITC</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.paidViaItc?.igst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.paidViaItc?.cgst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.paidViaItc?.sgst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.paidViaItc?.cess)}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#EFF6FF', fontWeight: 700 }}>
                    <td style={{ padding: '6px 8px' }}>Cash Payable</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.netCashPayable?.igst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.netCashPayable?.cgst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.netCashPayable?.sgst)}</td>
                    <td style={{ padding: '6px 8px', textAlign: 'right' }}>{formatAmount(summaryData?.offsetSummary?.netCashPayable?.cess)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button 
                type="button" 
                onClick={() => setShowPaymentModal(false)}
                style={{ backgroundColor: '#FFF', color: '#1E293B', border: '1px solid #1E293B', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700, fontSize: '12px' }}
              >
                CANCEL
              </button>
              <button 
                type="button" 
                onClick={handleCompletePayment}
                style={{ backgroundColor: '#1E3A5F', color: '#FFF', border: 'none', padding: '6px 24px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700, fontSize: '12px' }}
              >
                SET-OFF LIABILITIES & COMPLETE PAYMENT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Facilitation modal */}
      {showFacilitationModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '560px',
            padding: '20px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 12px 0' }}>
              Facilitation in Filing GSTR-3B
            </h3>
            <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#475569', margin: '0 0 16px 0' }}>
              Auto-population of liabilities from GSTR-1/1A and input tax credit from GSTR-2B facilitates accurate filing of GSTR-3B and prevents tax mismatch advisories under Rule 88C and Rule 88D.
            </p>
            <div style={{ textAlign: 'right' }}>
              <button 
                type="button" 
                onClick={() => setShowFacilitationModal(false)}
                style={{ backgroundColor: '#1E3A5F', color: '#FFF', border: 'none', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700 }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            width: '100%',
            maxWidth: '560px',
            padding: '20px 24px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#1E293B', margin: '0 0 12px 0' }}>
              GSTR-3B Help Manual
            </h3>
            <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#475569', margin: '0 0 16px 0' }}>
              Table 3.1 captures taxable supplies and tax payable. Table 4 reflects eligible ITC. Table 5.1 calculates statutory interest and late fees. Table 6.1 displays tax liability offset via Electronic Cash & Credit Ledgers.
            </p>
            <div style={{ textAlign: 'right' }}>
              <button 
                type="button" 
                onClick={() => setShowHelpModal(false)}
                style={{ backgroundColor: '#1E3A5F', color: '#FFF', border: 'none', padding: '6px 20px', borderRadius: '2px', cursor: 'pointer', fontWeight: 700 }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
