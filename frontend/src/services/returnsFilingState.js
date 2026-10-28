// Utility service for managing filing status across tax periods in GST Portal
// STRICT ISOLATION: All filing statuses and drafts are strictly scoped to individual taxpayer GSTIN

export const FY_MONTHS = [
  { name: 'April', code: '042026', order: 1, quarter: 'Q1' },
  { name: 'May', code: '052026', order: 2, quarter: 'Q1' },
  { name: 'June', code: '062026', order: 3, quarter: 'Q1' },
  { name: 'July', code: '072026', order: 4, quarter: 'Q2' },
  { name: 'August', code: '082026', order: 5, quarter: 'Q2' },
  { name: 'September', code: '092026', order: 6, quarter: 'Q2' },
  { name: 'October', code: '102026', order: 7, quarter: 'Q3', isCurrent: true },
  { name: 'November', code: '112026', order: 8, quarter: 'Q3' },
  { name: 'December', code: '122026', order: 9, quarter: 'Q3' },
  { name: 'January', code: '012027', order: 10, quarter: 'Q4' },
  { name: 'February', code: '022027', order: 11, quarter: 'Q4' },
  { name: 'March', code: '032027', order: 12, quarter: 'Q4' }
];

export const normalizeMonthName = (p) => {
  if (!p) return 'October';
  const monthNames = {
    '012027': 'January', '022027': 'February', '032027': 'March',
    '042026': 'April', '052026': 'May', '062026': 'June',
    '072026': 'July', '082026': 'August', '092026': 'September',
    '102026': 'October', '112026': 'November', '122026': 'December',
    '01': 'January', '02': 'February', '03': 'March', '04': 'April',
    '05': 'May', '06': 'June', '07': 'July', '08': 'August',
    '09': 'September', '10': 'October', '11': 'November', '12': 'December'
  };
  return monthNames[p] || p;
};

export const getMonthCode = (periodName) => {
  const norm = normalizeMonthName(periodName);
  const found = FY_MONTHS.find(m => m.name.toLowerCase() === norm.toLowerCase());
  return found ? found.code : '102026';
};

export const getActiveTaxpayerGstin = () => {
  try {
    if (typeof window !== 'undefined') {
      const raw = sessionStorage.getItem('gst_active_taxpayer');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.gstin) return parsed.gstin.trim().toUpperCase();
      }
      const userRaw = localStorage.getItem('currentUser');
      if (userRaw) {
        const parsed = JSON.parse(userRaw);
        if (parsed && parsed.gstin) return parsed.gstin.trim().toUpperCase();
      }
    }
  } catch (e) {}
  return '27AABCA1234F1Z8';
};

// Default filed months: All months prior to current month (October) are filed
const DEFAULT_FILED_MONTHS = ['April', 'May', 'June', 'July', 'August', 'September'];

/**
 * Self-cleaning routine: Purges all un-scoped shared keys from localStorage
 * and removes October (current month) filing data so every company starts completely clean.
 */
export const cleanLegacySharedFilingData = () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;

    // 1. Remove exact un-scoped shared keys
    const legacyKeys = [
      'gst_filed_gstr1_months',
      'gst_gstr1_arn_October',
      'gst_gstr1_arn_102026',
      'gst_gstr1_reset_October',
      'gst_gstr1_reset_102026',
      'gst_user_b2b_October',
      'gst_user_b2cl_October',
      'gst_user_exp_October',
      'gst_user_b2cs_October',
      'gst_user_cdnr_October',
      'gst_user_cdnur_October',
      'gst_user_advances_October',
      'gst_user_advance_adjustments_October',
      'gst_user_hsn_October',
      'gst_user_docs_October',
      'gst_user_nil_October',
      'gst_gstr2b_computed_October',
      'gst_gstr2b_computed_102026',
      'gst_gstr2b_data_October',
      'gst_gstr2b_data_102026'
    ];
    legacyKeys.forEach(k => localStorage.removeItem(k));

    // 2. Scan all localStorage keys
    const allKeys = Object.keys(localStorage);
    for (const key of allKeys) {
      // Remove any un-scoped draft key without GSTIN pattern
      if (/^gst_user_(b2b|b2cl|exp|b2cs|cdnr|cdnur|advances|advance_adjustments|hsn|docs|nil)_(April|May|June|July|August|September|October|November|December|January|February|March|\d{6})$/i.test(key)) {
        localStorage.removeItem(key);
      }
      // Remove un-scoped ARN keys
      if (/^gst_gstr1_arn_(April|May|June|July|August|September|October|November|December|January|February|March|\d{6})$/i.test(key)) {
        localStorage.removeItem(key);
      }
      // Remove un-scoped reset keys
      if (/^gst_gstr1_reset_(April|May|June|July|August|September|October|November|December|January|February|March|\d{6})$/i.test(key)) {
        localStorage.removeItem(key);
      }
      // Remove un-scoped GSTR-2B keys
      if (/^gst_gstr2b_(computed|data)_(April|May|June|July|August|September|October|November|December|January|February|March|\d{6})$/i.test(key)) {
        localStorage.removeItem(key);
      }
      // Clean October from all taxpayer filed months arrays: gst_filed_gstr1_months_*
      if (key.startsWith('gst_filed_gstr1_months_')) {
        try {
          const val = localStorage.getItem(key);
          if (val) {
            const arr = JSON.parse(val);
            if (Array.isArray(arr)) {
              const cleaned = arr.filter(m => {
                const s = String(m).toLowerCase().trim();
                return s !== 'october' && s !== '102026';
              });
              localStorage.setItem(key, JSON.stringify(cleaned));
            }
          }
        } catch (e) {}
      }
      // Remove any October ARN keys
      if (key.includes('arn') && (key.toLowerCase().endsWith('_october') || key.endsWith('_102026'))) {
        localStorage.removeItem(key);
      }
    }
  } catch (e) {
    console.warn('Error during legacy shared filing data cleanup:', e);
  }
};

// Execute cleanup immediately
cleanLegacySharedFilingData();

export const getFiledMonthsList = (gstinParam = null) => {
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    const saved = localStorage.getItem(`gst_filed_gstr1_months_${gstin}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading filed months:', e);
  }
  return [...DEFAULT_FILED_MONTHS];
};

/**
 * Checks if a month is filed for GSTR-1 for the specific taxpayer.
 * Rule:
 * 1. Prior months (April to September) are Filed by default.
 * 2. Current month (October) is Not Filed until explicitly filed by this specific taxpayer.
 * 3. Post months (November to March) are Not Filed.
 */
export const isMonthFiled = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (localStorage.getItem(`gst_gstr1_reset_${gstin}_${norm}`) === 'true') {
      return false;
    }
  } catch (e) {}
  const filedList = getFiledMonthsList(gstin);
  return filedList.includes(norm);
};

export const markMonthAsFiled = (periodName, arn = null, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const filedList = getFiledMonthsList(gstin);
  if (!filedList.includes(norm)) {
    filedList.push(norm);
    try {
      localStorage.setItem(`gst_filed_gstr1_months_${gstin}`, JSON.stringify(filedList));
      if (arn) {
        localStorage.setItem(`gst_gstr1_arn_${gstin}_${norm}`, arn);
      }
      window.dispatchEvent(new CustomEvent('gst_filing_status_changed', { 
        detail: { period: norm, status: 'Filed', arn, gstin } 
      }));
    } catch (e) {
      console.error('Error saving filed month:', e);
    }
  }
};

export const resetAllGstr1PeriodData = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.setItem(`gst_gstr1_reset_${gstin}_${norm}`, 'true');
    localStorage.removeItem(`gst_user_b2b_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_b2cl_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_exp_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_b2cs_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_cdnr_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_cdnur_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_advances_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_advance_adjustments_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_hsn_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_docs_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_nil_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_eco_tcs_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_sec95_r2r_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_sec95_r2u_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_sec95_u2r_${gstin}_${norm}`);
    localStorage.removeItem(`gst_user_sec95_u2u_${gstin}_${norm}`);
    localStorage.removeItem(`gst_gstr1_arn_${gstin}_${norm}`);

    let filedList = getFiledMonthsList(gstin).filter(m => m !== norm);
    localStorage.setItem(`gst_filed_gstr1_months_${gstin}`, JSON.stringify(filedList));

    window.dispatchEvent(new CustomEvent('gst_filing_status_changed', { detail: { period: norm, status: 'Not Filed', gstin } }));
    window.dispatchEvent(new CustomEvent('gst_b2b_invoices_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_b2cl_invoices_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_exp_invoices_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_b2cs_invoices_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_cdnr_notes_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_cdnur_notes_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_advances_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_advance_adjustments_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_hsn_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_eco_tcs_records_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_sec95_r2r_records_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_sec95_r2u_records_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_sec95_u2r_records_changed', { detail: { period: norm, count: 0, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_sec95_u2u_records_changed', { detail: { period: norm, count: 0, gstin } }));
  } catch (e) {
    console.error('Error resetting all GSTR-1 period data:', e);
  }
};

export const isPeriodReset = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    return localStorage.getItem(`gst_gstr1_reset_${gstin}_${norm}`) === 'true';
  } catch {
    return false;
  }
};

export const isGstr2bReset = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const code = getMonthCode(norm);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    return localStorage.getItem(`gst_gstr2b_reset_${gstin}_${norm}`) === 'true' ||
           localStorage.getItem(`gst_gstr2b_reset_${gstin}_${code}`) === 'true' ||
           localStorage.getItem(`gst_gstr2b_reset_${norm}`) === 'true' ||
           localStorage.getItem(`gst_gstr2b_reset_${code}`) === 'true';
  } catch {
    return false;
  }
};

export const isGstr3bReset = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const code = getMonthCode(norm);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    return localStorage.getItem(`gst_3b_reset_${gstin}_${norm}`) === 'true' ||
           localStorage.getItem(`gst_3b_reset_${gstin}_${code}`) === 'true' ||
           localStorage.getItem(`gst_3b_reset_${norm}`) === 'true' ||
           localStorage.getItem(`gst_3b_reset_${code}`) === 'true';
  } catch {
    return false;
  }
};

export const isGstr3bFiled = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const code = getMonthCode(norm);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  if (isGstr3bReset(norm, gstin)) return false;
  try {
    const filedList = JSON.parse(localStorage.getItem(`gst_filed_gstr3b_months_${gstin}`) || '[]');
    if (filedList.includes(norm) || (code && filedList.includes(code))) return true;
  } catch (e) {}
  try {
    if (localStorage.getItem(`gst_3b_payment_completed_${gstin}_${norm}`) === 'true' ||
        (code && localStorage.getItem(`gst_3b_payment_completed_${gstin}_${code}`) === 'true') ||
        localStorage.getItem(`gst_ims_filed_${gstin}_${norm}`) === 'true' ||
        (code && localStorage.getItem(`gst_ims_filed_${gstin}_${code}`) === 'true')) {
      return true;
    }
  } catch (e) {}
  // Default for Q1: April, May, June are filed unless reset
  if (['April', 'May', 'June'].includes(norm)) return true;
  return false;
};

export const markGstr3bFiled = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const code = getMonthCode(norm);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();

  try {
    // Clear any reset flags for this period and GSTIN
    localStorage.removeItem(`gst_3b_reset_${gstin}_${norm}`);
    if (code) localStorage.removeItem(`gst_3b_reset_${gstin}_${code}`);

    // Update filed months list
    const filedList = JSON.parse(localStorage.getItem(`gst_filed_gstr3b_months_${gstin}`) || '[]');
    if (!filedList.includes(norm)) filedList.push(norm);
    if (code && !filedList.includes(code)) filedList.push(code);
    localStorage.setItem(`gst_filed_gstr3b_months_${gstin}`, JSON.stringify(filedList));

    // Save period-specific flags (strictly scoped to gstin and period)
    localStorage.setItem(`gst_3b_payment_completed_${gstin}_${norm}`, 'true');
    localStorage.setItem(`gst_ims_filed_${gstin}_${norm}`, 'true');
    if (code) {
      localStorage.setItem(`gst_3b_payment_completed_${gstin}_${code}`, 'true');
      localStorage.setItem(`gst_ims_filed_${gstin}_${code}`, 'true');
    }

    // Dispatch events across application
    window.dispatchEvent(new CustomEvent('gst_3b_payment_completed', { detail: { gstin, period: norm } }));
    window.dispatchEvent(new CustomEvent('gst_ims_updated', { detail: { gstin, period: norm } }));
    window.dispatchEvent(new CustomEvent('gst_filing_status_changed', { detail: { period: norm, form: 'GSTR-3B', status: 'Filed', gstin } }));
  } catch (err) {
    console.error('Error in markGstr3bFiled:', err);
  }
};

export const isGstr2bLocked = (periodName, gstinParam = null) => {
  return isGstr3bFiled(periodName, gstinParam);
};


export const resetGstr1Data = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const code = getMonthCode(norm);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();

  try {
    resetAllGstr1PeriodData(norm, gstin);
    if (code) {
      resetAllGstr1PeriodData(code, gstin);
    }
    window.dispatchEvent(new CustomEvent('gst_gstr1_reset', { detail: { period: norm, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_filing_status_changed', { detail: { period: norm, status: 'Not Filed', gstin } }));
  } catch (err) {
    console.error('Error executing resetGstr1Data:', err);
  }
};

export const resetGstr2bData = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const code = getMonthCode(norm);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();

  try {
    localStorage.setItem(`gst_gstr2b_reset_${gstin}_${norm}`, 'true');
    localStorage.setItem(`gst_gstr2b_reset_${gstin}_${code}`, 'true');
    localStorage.setItem(`gst_gstr2b_reset_${norm}`, 'true');
    localStorage.setItem(`gst_gstr2b_reset_${code}`, 'true');

    resetGstr2bComputed(norm, gstin);
    if (code) {
      resetGstr2bComputed(code, gstin);
    }

    window.dispatchEvent(new CustomEvent('gst_gstr2b_reset', { detail: { period: norm, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_gstr2b_computed', { detail: { period: norm, gstin } }));
  } catch (err) {
    console.error('Error executing resetGstr2bData:', err);
  }
};

export const resetGstr3bData = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const code = getMonthCode(norm);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();

  try {
    localStorage.setItem(`gst_3b_reset_${gstin}_${norm}`, 'true');
    localStorage.setItem(`gst_3b_reset_${gstin}_${code}`, 'true');
    localStorage.setItem(`gst_3b_reset_${norm}`, 'true');
    localStorage.setItem(`gst_3b_reset_${code}`, 'true');

    const tableKeys = ['table31', 'table311', 'table32', 'table4', 'table5', 'table51'];
    tableKeys.forEach(t => {
      localStorage.removeItem(`gst_3b_${t}_computed_${gstin}_${norm}`);
      localStorage.removeItem(`gst_3b_${t}_computed_${gstin}_${code}`);
      localStorage.removeItem(`gst_3b_${t}_computed_${norm}`);
      localStorage.removeItem(`gst_3b_${t}_computed_${code}`);
    });

    localStorage.removeItem(`gst_3b_payment_completed_${gstin}_${norm}`);
    localStorage.removeItem(`gst_3b_payment_completed_${gstin}_${code}`);
    localStorage.removeItem(`gst_3b_payment_completed_${gstin}`);
    localStorage.removeItem(`gst_3b_payment_completed_${norm}`);
    localStorage.removeItem(`gst_3b_saved_${gstin}_${norm}`);
    localStorage.removeItem(`gst_3b_saved_${gstin}_${code}`);
    localStorage.removeItem(`gst_3b_saved_${gstin}`);
    localStorage.removeItem(`gst_3b_saved_${norm}`);
    localStorage.removeItem(`gst_3b_arn_${gstin}_${norm}`);
    localStorage.removeItem(`gst_3b_arn_${norm}`);

    try {
      const filed3b = JSON.parse(localStorage.getItem(`gst_filed_gstr3b_months_${gstin}`) || '[]');
      const filtered3b = filed3b.filter(m => m !== norm && m !== code);
      localStorage.setItem(`gst_filed_gstr3b_months_${gstin}`, JSON.stringify(filtered3b));
    } catch (e) {}

    localStorage.removeItem(`gst_ims_filed_${gstin}_${norm}`);
    localStorage.removeItem(`gst_ims_filed_${gstin}_${code}`);
    localStorage.removeItem(`gst_ims_filed_${gstin}`);
    localStorage.removeItem(`gst_ims_actions_${gstin}_${norm}`);
    localStorage.removeItem(`gst_ims_actions_${gstin}_${code}`);

    window.dispatchEvent(new CustomEvent('gst_3b_reset', { detail: { period: norm, gstin } }));
    window.dispatchEvent(new CustomEvent('gst_3b_payment_completed', { detail: { period: norm, gstin, status: 'Not Filed' } }));
    window.dispatchEvent(new CustomEvent('gst_filing_status_changed', { detail: { period: norm, status: 'Not Filed', gstin } }));
  } catch (err) {
    console.error('Error executing resetGstr3bData:', err);
  }
};

export const resetAllReturnsData = (periodName, gstinParam = null) => {
  resetGstr1Data(periodName, gstinParam);
  resetGstr2bData(periodName, gstinParam);
  resetGstr3bData(periodName, gstinParam);
  window.dispatchEvent(new CustomEvent('gst_ims_reset', { detail: { period: normalizeMonthName(periodName), gstin: gstinParam } }));
};

export const resetMonthFiling = (periodName, gstinParam = null) => {
  resetAllReturnsData(periodName, gstinParam);
};

export const getMonthArn = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const stateCode = (gstin && gstin.length >= 2) ? gstin.substring(0, 2) : '27';
  try {
    if (isPeriodReset(norm, gstin)) {
      return null;
    }
    return localStorage.getItem(`gst_gstr1_arn_${gstin}_${norm}`) || `AA${stateCode}10260012345`;
  } catch {
    return null;
  }
};

// =========================================================================
// TABLE 4: B2B INVOICES DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserB2bInvoices = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_b2b_${gstin}_${norm}`);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error loading b2b invoices:', e);
  }
  return [];
};

export const saveUserB2bInvoice = (periodName, invoice, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserB2bInvoices(norm, gstin);
  const updated = [invoice, ...existing.filter(i => 
    !( (invoice.id && i.id === invoice.id) || (invoice.invoiceNo && i.invoiceNo === invoice.invoiceNo) )
  )];
  try {
    localStorage.setItem(`gst_user_b2b_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_b2b_invoices_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving b2b invoice:', e);
  }
  return updated;
};

export const deleteUserB2bInvoice = (periodName, invoiceIdentifier, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserB2bInvoices(norm, gstin);
  const updated = existing.filter(i => i.id !== invoiceIdentifier && i.invoiceNo !== invoiceIdentifier);
  try {
    localStorage.setItem(`gst_user_b2b_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_b2b_invoices_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting b2b invoice:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 5: B2CL (Large Invoices) DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserB2clInvoices = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_b2cl_${gstin}_${norm}`);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error loading b2cl invoices:', e);
  }
  return [];
};

export const saveUserB2clInvoice = (periodName, invoice, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserB2clInvoices(norm, gstin);
  const updated = [invoice, ...existing.filter(i => i.invoiceNo !== invoice.invoiceNo)];
  try {
    localStorage.setItem(`gst_user_b2cl_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_b2cl_invoices_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving b2cl invoice:', e);
  }
  return updated;
};

export const deleteUserB2clInvoice = (periodName, invoiceNo, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserB2clInvoices(norm, gstin);
  const updated = existing.filter(i => i.invoiceNo !== invoiceNo);
  try {
    localStorage.setItem(`gst_user_b2cl_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_b2cl_invoices_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting b2cl invoice:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 6A: EXPORT INVOICES DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserExportInvoices = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_exp_${gstin}_${norm}`);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error loading export invoices:', e);
  }
  return [];
};

export const saveUserExportInvoice = (periodName, invoice, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserExportInvoices(norm, gstin);
  const updated = [invoice, ...existing.filter(i => i.invoiceNo !== invoice.invoiceNo)];
  try {
    localStorage.setItem(`gst_user_exp_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_exp_invoices_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving export invoice:', e);
  }
  return updated;
};

export const deleteUserExportInvoice = (periodName, invoiceNo, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserExportInvoices(norm, gstin);
  const updated = existing.filter(i => i.invoiceNo !== invoiceNo);
  try {
    localStorage.setItem(`gst_user_exp_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_exp_invoices_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting export invoice:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 7: B2CS RECORDS DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserB2csRecords = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_b2cs_${gstin}_${norm}`);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error loading b2cs records:', e);
  }
  return [];
};

export const saveUserB2csRecord = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserB2csRecords(norm, gstin);
  const id = record.id || `B2CS-${Date.now()}`;
  const recordWithId = { ...record, id };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id)];
  try {
    localStorage.setItem(`gst_user_b2cs_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_b2cs_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving b2cs record:', e);
  }
  return updated;
};

export const deleteUserB2csRecord = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserB2csRecords(norm, gstin);
  const updated = existing.filter(r => r.id !== recordId);
  try {
    localStorage.setItem(`gst_user_b2cs_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_b2cs_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting b2cs record:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 9B: CDNR (Registered) DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserCdnrNotes = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_cdnr_${gstin}_${norm}`);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error loading cdnr notes:', e);
  }
  return [];
};

export const saveUserCdnrNote = (periodName, note, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserCdnrNotes(norm, gstin);
  const id = note.id || `CDNR-${Date.now()}`;
  const noteWithId = { ...note, id };
  const updated = [noteWithId, ...existing.filter(n => n.id !== id && n.noteNumber !== note.noteNumber)];
  try {
    localStorage.setItem(`gst_user_cdnr_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_cdnr_notes_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving cdnr note:', e);
  }
  return updated;
};

export const deleteUserCdnrNote = (periodName, noteId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserCdnrNotes(norm, gstin);
  const updated = existing.filter(n => n.id !== noteId && n.noteNumber !== noteId);
  try {
    localStorage.setItem(`gst_user_cdnr_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_cdnr_notes_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting cdnr note:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 9B: CDNUR (Unregistered) DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserCdnurNotes = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_cdnur_${gstin}_${norm}`);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error loading cdnur notes:', e);
  }
  return [];
};

export const saveUserCdnurNote = (periodName, note, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserCdnurNotes(norm, gstin);
  const id = note.id || `CDNUR-${Date.now()}`;
  const noteWithId = { ...note, id };
  const updated = [noteWithId, ...existing.filter(n => n.id !== id && n.noteNumber !== note.noteNumber)];
  try {
    localStorage.setItem(`gst_user_cdnur_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_cdnur_notes_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving cdnur note:', e);
  }
  return updated;
};

export const deleteUserCdnurNote = (periodName, noteId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserCdnurNotes(norm, gstin);
  const updated = existing.filter(n => n.id !== noteId && n.noteNumber !== noteId);
  try {
    localStorage.setItem(`gst_user_cdnur_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_cdnur_notes_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting cdnur note:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 11A: TAX LIABILITY (ADVANCES RECEIVED) DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserAdvanceTaxRecords = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_advances_${gstin}_${norm}`);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error loading advance tax records:', e);
  }
  return [];
};

export const saveUserAdvanceTaxRecord = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserAdvanceTaxRecords(norm, gstin);
  const id = record.id || `AT-${Date.now()}`;
  const recordWithId = { ...record, id };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id && r.placeOfSupply !== record.placeOfSupply)];
  try {
    localStorage.setItem(`gst_user_advances_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_advances_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving advance tax record:', e);
  }
  return updated;
};

export const deleteUserAdvanceTaxRecord = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserAdvanceTaxRecords(norm, gstin);
  const updated = existing.filter(r => r.id !== recordId && r.placeOfSupply !== recordId);
  try {
    localStorage.setItem(`gst_user_advances_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_advances_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting advance tax record:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 11B: ADJUSTMENT OF ADVANCES DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserAdvanceAdjustmentRecords = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_advance_adjustments_${gstin}_${norm}`);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error loading advance adjustment records:', e);
  }
  return [];
};

export const saveUserAdvanceAdjustmentRecord = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserAdvanceAdjustmentRecords(norm, gstin);
  const id = record.id || `ATA-${Date.now()}`;
  const recordWithId = { ...record, id };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id && r.placeOfSupply !== record.placeOfSupply)];
  try {
    localStorage.setItem(`gst_user_advance_adjustments_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_advance_adjustments_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving advance adjustment record:', e);
  }
  return updated;
};

export const deleteUserAdvanceAdjustmentRecord = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserAdvanceAdjustmentRecords(norm, gstin);
  const updated = existing.filter(r => r.id !== recordId && r.placeOfSupply !== recordId);
  try {
    localStorage.setItem(`gst_user_advance_adjustments_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_advance_adjustments_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting advance adjustment record:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 12: HSN WISE SUMMARY DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserHsnSummaries = (periodName, hsnType = null, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_hsn_${gstin}_${norm}`);
    if (saved) {
      const list = JSON.parse(saved);
      if (hsnType) {
        return list.filter(r => (r.hsnType || 'B2B').toUpperCase() === hsnType.toUpperCase());
      }
      return list;
    }
  } catch (e) {
    console.error('Error loading HSN summaries:', e);
  }
  return [];
};

export const saveUserHsnSummary = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  const existing = getUserHsnSummaries(norm, null, gstin);
  const id = record.id || `HSN-${Date.now()}`;
  const recordWithId = { ...record, id, hsnType: record.hsnType || 'B2B' };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id && !(r.hsnCode === record.hsnCode && r.hsnType === record.hsnType))];
  try {
    localStorage.setItem(`gst_user_hsn_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_hsn_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving HSN summary:', e);
  }
  return updated;
};

export const deleteUserHsnSummary = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserHsnSummaries(norm, null, gstin);
  const updated = existing.filter(r => r.id !== recordId);
  try {
    localStorage.setItem(`gst_user_hsn_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_hsn_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting HSN summary:', e);
  }
  return updated;
};

// =========================================================================
// TABLE 13: DOCUMENTS ISSUED DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getUserDocumentsIssued = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return [];
    const saved = localStorage.getItem(`gst_user_docs_${gstin}_${norm}`);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Error loading documents issued:', e);
  }
  return [];
};

export const saveUserDocumentsIssued = (periodName, docsArray, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  try {
    localStorage.setItem(`gst_user_docs_${gstin}_${norm}`, JSON.stringify(docsArray || []));
    const totalNet = (docsArray || []).reduce((sum, d) => sum + (parseInt(d.netIssued || d.net || 0) || 0), 0);
    window.dispatchEvent(new CustomEvent('gst_docs_changed', { detail: { period: norm, count: totalNet, records: docsArray, gstin } }));
  } catch (e) {
    console.error('Error saving documents issued:', e);
  }
  return docsArray || [];
};

// =========================================================================
// TABLE 8: NIL RATED SUPPLIES DRAFTS (Scoped by GSTIN)
// =========================================================================
export const getNilValues = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    if (isPeriodReset(norm, gstin)) return null;
    const saved = localStorage.getItem(`gst_user_nil_${gstin}_${norm}`);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Error loading Nil Rated values:', e);
  }
  return null;
};

export const saveNilValues = (periodName, values, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr1_reset_${gstin}_${norm}`);
  } catch (e) {}
  try {
    localStorage.setItem(`gst_user_nil_${gstin}_${norm}`, JSON.stringify(values));
    window.dispatchEvent(new CustomEvent('gst_nil_changed', { detail: { period: norm, values, gstin } }));
  } catch (e) {
    console.error('Error saving Nil Rated values:', e);
  }
  return values;
};

// =========================================================================
// GSTR-2B COMPUTATION STATE & DATA (from IMS) (Scoped by GSTIN)
// =========================================================================

export const isGstr2bComputed = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  if (isGstr2bReset(norm, gstin)) return false;
  try {
    if (localStorage.getItem(`gst_gstr2b_computed_${gstin}_${norm}`) === 'true') return true;
    const code = getMonthCode(norm);
    if (code && localStorage.getItem(`gst_gstr2b_computed_${gstin}_${code}`) === 'true') {
      return true;
    }
  } catch (e) {
    console.error('Error checking GSTR-2B computed state:', e);
  }
  return false;
};

export const markGstr2bComputed = (periodName, gstinParam = null, computationData = null) => {
  const norm = normalizeMonthName(periodName);
  const code = getMonthCode(norm);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr2b_reset_${gstin}_${norm}`);
    localStorage.removeItem(`gst_gstr2b_reset_${gstin}_${code}`);
    localStorage.removeItem(`gst_gstr2b_reset_${norm}`);
    localStorage.removeItem(`gst_gstr2b_reset_${code}`);

    localStorage.setItem(`gst_gstr2b_computed_${gstin}_${norm}`, 'true');
    if (code) {
      localStorage.setItem(`gst_gstr2b_computed_${gstin}_${code}`, 'true');
    }
    if (computationData) {
      localStorage.setItem(`gst_gstr2b_data_${gstin}_${norm}`, JSON.stringify(computationData));
      if (code) {
        localStorage.setItem(`gst_gstr2b_data_${gstin}_${code}`, JSON.stringify(computationData));
      }
    }
    window.dispatchEvent(new CustomEvent('gst_gstr2b_computed', {
      detail: { period: norm, gstin, computationData }
    }));
  } catch (e) {
    console.error('Error marking GSTR-2B computed:', e);
  }
};

export const getGstr2bComputedData = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    const raw = localStorage.getItem(`gst_gstr2b_data_${gstin}_${norm}`);
    if (raw) return JSON.parse(raw);
    const code = getMonthCode(norm);
    if (code) {
      const rawCode = localStorage.getItem(`gst_gstr2b_data_${gstin}_${code}`);
      if (rawCode) return JSON.parse(rawCode);
    }
  } catch (e) {
    console.error('Error reading GSTR-2B computed data:', e);
  }
  return null;
};

export const resetGstr2bComputed = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    localStorage.removeItem(`gst_gstr2b_computed_${gstin}_${norm}`);
    localStorage.removeItem(`gst_gstr2b_data_${gstin}_${norm}`);
    const code = getMonthCode(norm);
    if (code) {
      localStorage.removeItem(`gst_gstr2b_computed_${gstin}_${code}`);
      localStorage.removeItem(`gst_gstr2b_data_${gstin}_${code}`);
    }
    window.dispatchEvent(new CustomEvent('gst_gstr2b_reset', { detail: { period: norm, gstin } }));
  } catch (e) {
    console.error('Error resetting GSTR-2B computed:', e);
  }
};

// TABLE 14: SUPPLIES THROUGH ECO (u/s 52 TCS) (Scoped by GSTIN)
export const getUserEcoTcsRecords = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    const raw = localStorage.getItem(`gst_user_eco_tcs_${gstin}_${norm}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error loading eco tcs records:', e);
    return [];
  }
};

export const saveUserEcoTcsRecord = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserEcoTcsRecords(norm, gstin);
  const id = record.id || `ECO-${Date.now()}`;
  const recordWithId = { ...record, id };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id && r.ecoGstin !== record.ecoGstin)];
  try {
    localStorage.setItem(`gst_user_eco_tcs_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_eco_tcs_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving eco tcs record:', e);
  }
  return updated;
};

export const deleteUserEcoTcsRecord = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserEcoTcsRecords(norm, gstin);
  const updated = existing.filter(r => r.id !== recordId && r.ecoGstin !== recordId);
  try {
    localStorage.setItem(`gst_user_eco_tcs_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_eco_tcs_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting eco tcs record:', e);
  }
  return updated;
};

// TABLE 15: SUPPLIES U/S 9(5) - REGISTERED TO REGISTERED (B2B) (Scoped by GSTIN)
export const getUserSec95R2rRecords = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    const raw = localStorage.getItem(`gst_user_sec95_r2r_${gstin}_${norm}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error loading sec95 r2r records:', e);
    return [];
  }
};

export const saveUserSec95R2rRecord = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserSec95R2rRecords(norm, gstin);
  const id = record.id || `SEC95-${Date.now()}`;
  const recordWithId = { ...record, id };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id && r.docNumber !== record.docNumber)];
  try {
    localStorage.setItem(`gst_user_sec95_r2r_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_sec95_r2r_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving sec95 r2r record:', e);
  }
  return updated;
};

export const deleteUserSec95R2rRecord = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserSec95R2rRecords(norm, gstin);
  const updated = existing.filter(r => r.id !== recordId && r.docNumber !== recordId);
  try {
    localStorage.setItem(`gst_user_sec95_r2r_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_sec95_r2r_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting sec95 r2r record:', e);
  }
  return updated;
};

// TABLE 15: SUPPLIES U/S 9(5) - REGISTERED TO UNREGISTERED (B2C) (Scoped by GSTIN)
export const getUserSec95R2uRecords = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    const raw = localStorage.getItem(`gst_user_sec95_r2u_${gstin}_${norm}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error loading sec95 r2u records:', e);
    return [];
  }
};

export const saveUserSec95R2uRecord = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserSec95R2uRecords(norm, gstin);
  const id = record.id || `SEC95-B2C-${Date.now()}`;
  const recordWithId = { ...record, id };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id)];
  try {
    localStorage.setItem(`gst_user_sec95_r2u_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_sec95_r2u_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving sec95 r2u record:', e);
  }
  return updated;
};

export const deleteUserSec95R2uRecord = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserSec95R2uRecords(norm, gstin);
  const updated = existing.filter(r => r.id !== recordId);
  try {
    localStorage.setItem(`gst_user_sec95_r2u_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_sec95_r2u_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting sec95 r2u record:', e);
  }
  return updated;
};

// TABLE 15: SUPPLIES U/S 9(5) - UNREGISTERED TO REGISTERED (URP2B) (Scoped by GSTIN)
export const getUserSec95U2rRecords = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    const raw = localStorage.getItem(`gst_user_sec95_u2r_${gstin}_${norm}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error loading sec95 u2r records:', e);
    return [];
  }
};

export const saveUserSec95U2rRecord = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserSec95U2rRecords(norm, gstin);
  const id = record.id || `SEC95-URP2B-${Date.now()}`;
  const recordWithId = { ...record, id };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id && r.docNumber !== record.docNumber)];
  try {
    localStorage.setItem(`gst_user_sec95_u2r_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_sec95_u2r_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving sec95 u2r record:', e);
  }
  return updated;
};

export const deleteUserSec95U2rRecord = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserSec95U2rRecords(norm, gstin);
  const updated = existing.filter(r => r.id !== recordId && r.docNumber !== recordId);
  try {
    localStorage.setItem(`gst_user_sec95_u2r_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_sec95_u2r_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting sec95 u2r record:', e);
  }
  return updated;
};

// TABLE 15: SUPPLIES U/S 9(5) - UNREGISTERED TO UNREGISTERED (URP2C) (Scoped by GSTIN)
export const getUserSec95U2uRecords = (periodName, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  try {
    const raw = localStorage.getItem(`gst_user_sec95_u2u_${gstin}_${norm}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error loading sec95 u2u records:', e);
    return [];
  }
};

export const saveUserSec95U2uRecord = (periodName, record, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserSec95U2uRecords(norm, gstin);
  const id = record.id || `SEC95-URP2C-${Date.now()}`;
  const recordWithId = { ...record, id };
  const updated = [recordWithId, ...existing.filter(r => r.id !== id && (!record.docNumber || r.docNumber !== record.docNumber))];
  try {
    localStorage.setItem(`gst_user_sec95_u2u_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_sec95_u2u_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error saving sec95 u2u record:', e);
  }
  return updated;
};

export const deleteUserSec95U2uRecord = (periodName, recordId, gstinParam = null) => {
  const norm = normalizeMonthName(periodName);
  const gstin = (gstinParam || getActiveTaxpayerGstin()).trim().toUpperCase();
  const existing = getUserSec95U2uRecords(norm, gstin);
  const updated = existing.filter(r => r.id !== recordId && r.docNumber !== recordId);
  try {
    localStorage.setItem(`gst_user_sec95_u2u_${gstin}_${norm}`, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gst_sec95_u2u_records_changed', { detail: { period: norm, count: updated.length, gstin } }));
  } catch (e) {
    console.error('Error deleting sec95 u2u record:', e);
  }
  return updated;
};





