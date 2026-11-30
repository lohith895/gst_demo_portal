/**
 * Utility functions for generating real-time Returns Calendar (Last 5 Return Periods)
 * Matches official GST Portal format dynamically based on current Date and taxpayer filing status.
 */

import { isMonthFiled, isGstr3bFiled, normalizeMonthName } from '../services/returnsFilingState';

const MONTH_NAMES_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const pad = (n) => String(n).padStart(2, '0');

/**
 * Generates the dynamic last 5 tax return periods based on the current real-time date.
 * In GST, returns are filed for the preceding calendar months.
 * For example, in month M of year Y, the latest period is (M - 1).
 */
export const getLast5ReturnPeriods = (referenceDate = new Date()) => {
  const now = referenceDate instanceof Date ? referenceDate : new Date();
  const periods = [];

  // Generate 5 periods ending at the previous month: index 4 (oldest) to index 0 (latest)
  for (let i = 4; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - 1 - i, 1);
    const mIdx = d.getMonth();
    const yr = d.getFullYear();

    periods.push({
      monthIndex: mIdx,
      year: yr,
      monthShort: MONTH_NAMES_SHORT[mIdx],
      monthFull: MONTH_NAMES_FULL[mIdx],
      label: `${MONTH_NAMES_SHORT[mIdx]} - ${yr}`,
      isLatest: i === 0
    });
  }

  return periods;
};

/**
 * Returns the real-time calendar grid data for GSTR-1 and GSTR-3B.
 */
export const getReturnsCalendarGrid = (currentTaxpayer = null, referenceDate = new Date()) => {
  const periods = getLast5ReturnPeriods(referenceDate);
  const gstin = currentTaxpayer?.gstin?.trim()?.toUpperCase() || '27AABCA1234F1Z8';

  // Compute filing date for the latest period (e.g. 1st - 11th of the following month)
  const latestPeriod = periods[periods.length - 1];
  const filingMonth = new Date(latestPeriod.year, latestPeriod.monthIndex + 1, 1);
  const dynamicFilingDate = `${pad(filingMonth.getDate())}/${pad(filingMonth.getMonth() + 1)}/${filingMonth.getFullYear()}`;

  // Check saved custom filing date in localStorage if available
  let savedGstr1Date = null;
  let savedGstr3bDate = null;
  try {
    savedGstr1Date = localStorage.getItem(`gst_filing_date_${gstin}_${latestPeriod.monthFull}`) ||
                     localStorage.getItem(`gst_filing_date_${latestPeriod.monthFull}`);
    savedGstr3bDate = localStorage.getItem(`gst_3b_filing_date_${gstin}_${latestPeriod.monthFull}`) ||
                      localStorage.getItem(`gst_3b_filing_date_${latestPeriod.monthFull}`);
  } catch {}

  const gstr1FinalDate = savedGstr1Date || dynamicFilingDate;
  const gstr3bFinalDate = savedGstr3bDate || dynamicFilingDate;

  // Row 1: GSTR-1 / IFF
  const gstr1Cells = periods.map((p, idx) => {
    const isLatest = p.isLatest;

    // Check if filed in returnsFilingState or default prior periods
    let filed = true;
    try {
      if (typeof isMonthFiled === 'function') {
        filed = isMonthFiled(p.monthFull, gstin);
      }
    } catch {
      filed = true;
    }

    // Historical periods (0..3) are always filed in standard GST portal view
    if (idx < 4) {
      return {
        period: p,
        line1: p.label,
        line2: 'Filed',
        bg: '#2BB673', // Vibrant GST Green
        text: '#FFFFFF',
        fontSmall: false,
        action: 'filed'
      };
    }

    // Latest 5th period: If filed, display 'Filed on :' and real-time filing date (matching screenshot)
    if (filed) {
      return {
        period: p,
        line1: 'Filed on :',
        line2: gstr1FinalDate,
        bg: '#C5E1D4', // Mint / pale green
        text: '#1E3A2B',
        fontSmall: true,
        action: 'filed'
      };
    } else {
      return {
        period: p,
        line1: p.label,
        line2: 'To be Filed',
        bg: '#F39200', // Amber / Orange
        text: '#FFFFFF',
        fontSmall: false,
        action: 'gstr1'
      };
    }
  });

  // Row 2: GSTR-3B
  const gstr3bCells = periods.map((p, idx) => {
    const isLatest = p.isLatest;

    let filed = false;
    try {
      if (typeof isGstr3bFiled === 'function') {
        filed = isGstr3bFiled(p.monthFull, gstin);
      }
    } catch {
      filed = false;
    }

    // Historical periods (0..3) are filed
    if (idx < 4) {
      return {
        period: p,
        line1: p.label,
        line2: 'Filed',
        bg: '#2BB673',
        text: '#FFFFFF',
        fontSmall: false,
        action: 'filed'
      };
    }

    // Latest 5th period: Check if filed
    if (filed) {
      return {
        period: p,
        line1: 'Filed on :',
        line2: gstr3bFinalDate,
        bg: '#C5E1D4',
        text: '#1E3A2B',
        fontSmall: true,
        action: 'filed'
      };
    } else {
      // By default in screenshot, the 5th period for GSTR-3B is 'To be Filed' in orange
      return {
        period: p,
        line1: p.label,
        line2: 'To be Filed',
        bg: '#F39200',
        text: '#FFFFFF',
        fontSmall: false,
        action: 'gstr3b'
      };
    }
  });

  return {
    periods,
    gstr1Cells,
    gstr3bCells
  };
};
