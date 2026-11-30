const API_BASE = '/api';
const STEPWAY_API_BASE = import.meta.env.VITE_STEPWAY_API_BASE || 'http://localhost:8081/api';

export const api = {
  // Taxpayer
  getTaxpayers: async () => {
    const res = await fetch(`${API_BASE}/taxpayers`);
    return res.json();
  },

  getTaxpayer: async (gstin) => {
    const res = await fetch(`${API_BASE}/taxpayers/${encodeURIComponent(gstin)}`);
    if (!res.ok) throw new Error('Taxpayer not found');
    return res.json();
  },

  getTaxpayerProfile: async (gstin) => {
    const res = await fetch(`${API_BASE}/taxpayers/${encodeURIComponent(gstin)}/profile`);
    if (!res.ok) throw new Error('Profile fetch failed');
    return res.json();
  },

  searchTaxpayer: async (query) => {
    const res = await fetch(`${API_BASE}/taxpayers/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Search failed');
    return res.json();
  },

  getTaxpayerByTrn: async (trn) => {
    const res = await fetch(`${API_BASE}/taxpayers/trn/${encodeURIComponent(trn)}`);
    if (!res.ok) return null;
    return res.json();
  },

  getTaxpayerByArn: async (arn) => {
    const res = await fetch(`${API_BASE}/taxpayers/arn/${encodeURIComponent(arn)}`);
    if (!res.ok) return null;
    return res.json();
  },

  registerTaxpayer: async (data) => {
    const res = await fetch(`${API_BASE}/taxpayers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Ledgers
  getLedgers: async (gstin) => {
    const res = await fetch(`${API_BASE}/ledgers/${encodeURIComponent(gstin)}`);
    return res.json();
  },

  // Returns
  getGstr1Invoices: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  addGstr1Invoice: async (invoice, supplierState = '27') => {
    const res = await fetch(`${API_BASE}/returns/gstr1/invoices?supplierState=${encodeURIComponent(supplierState)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoice),
    });
    return res.json();
  },

  deleteGstr1Invoice: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/invoices/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  resetGstr1: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/reset?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/reset?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url, { method: 'POST' });
    return res.ok;
  },

  // Table 5: B2C (Large)
  getGstr1B2cl: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/b2cl?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/b2cl?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  saveGstr1B2cl: async (invoice, supplierState = '27') => {
    const res = await fetch(`${API_BASE}/returns/gstr1/b2cl?supplierState=${encodeURIComponent(supplierState)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoice),
    });
    return res.json();
  },

  deleteGstr1B2cl: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/b2cl/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  // Table 6A: Exports
  getGstr1Exp: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/exp?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/exp?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  saveGstr1Exp: async (invoice, supplierState = '27') => {
    const res = await fetch(`${API_BASE}/returns/gstr1/exp?supplierState=${encodeURIComponent(supplierState)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoice),
    });
    return res.json();
  },

  deleteGstr1Exp: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/exp/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  // Table 7: B2C (Others)
  getGstr1B2cs: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/b2cs?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/b2cs?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  saveGstr1B2cs: async (record, supplierState = '27') => {
    const res = await fetch(`${API_BASE}/returns/gstr1/b2cs?supplierState=${encodeURIComponent(supplierState)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    return res.json();
  },

  deleteGstr1B2cs: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/b2cs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  // Table 8: Nil Rated Supplies
  getGstr1Nil: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/nil?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/nil?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  saveGstr1Nil: async (summary) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/nil`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(summary),
    });
    return res.json();
  },

  // Table 9B: Credit / Debit Notes (Registered)
  getGstr1Cdnr: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/cdnr?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/cdnr?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  saveGstr1Cdnr: async (note, supplierState = '27') => {
    const res = await fetch(`${API_BASE}/returns/gstr1/cdnr?supplierState=${encodeURIComponent(supplierState)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note),
    });
    return res.json();
  },

  deleteGstr1Cdnr: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/cdnr/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  getCdnurNotes: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/cdnur?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/cdnur?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  addCdnurNote: async (note, supplierState = '27') => {
    const res = await fetch(`${API_BASE}/returns/gstr1/cdnur?supplierState=${encodeURIComponent(supplierState)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(note),
    });
    return res.json();
  },

  deleteCdnurNote: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/cdnur/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  getAdvanceTaxRecords: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/advances?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/advances?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  addAdvanceTaxRecord: async (record, supplierState = '37') => {
    const res = await fetch(`${API_BASE}/returns/gstr1/advances?supplierState=${encodeURIComponent(supplierState)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    return res.json();
  },

  deleteAdvanceTaxRecord: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/advances/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  getAdvanceAdjustmentRecords: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/advance-adjustments?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/advance-adjustments?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  addAdvanceAdjustmentRecord: async (record, supplierState = '37') => {
    const res = await fetch(`${API_BASE}/returns/gstr1/advance-adjustments?supplierState=${encodeURIComponent(supplierState)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    return res.json();
  },

  deleteAdvanceAdjustmentRecord: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/advance-adjustments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  getHsnSummaries: async (gstin, period, hsnType) => {
    let url = `${API_BASE}/returns/gstr1/hsn?gstin=${encodeURIComponent(gstin)}`;
    if (period) url += `&period=${encodeURIComponent(period)}`;
    if (hsnType) url += `&hsnType=${encodeURIComponent(hsnType)}`;
    const res = await fetch(url);
    return res.json();
  },

  saveHsnSummary: async (summary) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/hsn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(summary),
    });
    return res.json();
  },

  deleteHsnSummary: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/hsn/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  getDocumentsIssued: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr1/docs?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr1/docs?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  saveDocumentsIssued: async (gstin, period, documents) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/docs?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(documents),
    });
    return res.json();
  },

  deleteDocumentIssued: async (id) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/docs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return res.ok;
  },

  searchHsn: async (q = '', type = '') => {
    let url = `${API_BASE}/services/hsn?q=${encodeURIComponent(q)}`;
    if (type) url += `&type=${encodeURIComponent(type)}`;
    const res = await fetch(url);
    return res.json();
  },

  getGstr2bInvoices: async (gstin, period, table) => {
    let url = `${API_BASE}/returns/gstr2b?gstin=${encodeURIComponent(gstin)}`;
    if (period) url += `&period=${encodeURIComponent(period)}`;
    if (table) url += `&table=${encodeURIComponent(table)}`;
    const res = await fetch(url);
    return res.json();
  },

  getGstr2aJson: async (gstin, period) => {
    let url = `${API_BASE}/returns/gstr2a/json?gstin=${encodeURIComponent(gstin)}`;
    if (period) url += `&period=${encodeURIComponent(period)}`;
    const res = await fetch(url);
    return res.json();
  },

  updateImsStatus: async (invoiceId, status) => {
    const res = await fetch(`${API_BASE}/returns/ims/${invoiceId}/status?status=${encodeURIComponent(status)}`, {
      method: 'POST',
    });
    return res.json();
  },

  getGstr3bSummary: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr3b/summary?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr3b/summary?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch GSTR-3B summary');
    return res.json();
  },

  previewGstr3bOffset: async (payload) => {
    const res = await fetch(`${API_BASE}/returns/gstr3b/preview-offset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  },

  fileGstr3b: async (payload) => {
    const res = await fetch(`${API_BASE}/returns/gstr3b/file`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || 'Failed to file GSTR-3B');
    }
    return res.json();
  },

  resetGstr3b: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr3b/reset?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr3b/reset?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url, { method: 'POST' });
    return res.ok;
  },

  fileGstr1: async (payload) => {
    const res = await fetch(`${API_BASE}/returns/gstr1/file`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || 'Failed to file GSTR-1');
    }
    return res.json();
  },

  seedEducationalGstr1: async () => {
    const res = await fetch(`${API_BASE}/returns/gstr1/seed-educational`, {
      method: 'POST',
    });
    return res.json();
  },

  getFilingsHistory: async (gstin) => {
    const res = await fetch(`${API_BASE}/returns/filings?gstin=${encodeURIComponent(gstin)}`);
    return res.json();
  },

  // Payments & Challans
  createChallan: async (challan) => {
    const res = await fetch(`${API_BASE}/payments/challan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(challan),
    });
    return res.json();
  },

  payChallan: async (cpin, bankName, paymentMode) => {
    const res = await fetch(`${API_BASE}/payments/pay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cpin, bankName, paymentMode }),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || 'Payment failed');
    }
    return res.json();
  },

  getChallans: async (gstin) => {
    const res = await fetch(`${API_BASE}/payments/challans/${encodeURIComponent(gstin)}`);
    return res.json();
  },

  getChallan: async (cpin) => {
    const res = await fetch(`${API_BASE}/payments/challan/${encodeURIComponent(cpin)}`);
    if (!res.ok) throw new Error('Challan not found');
    return res.json();
  },

  // Dynamic Payment Gateway Integration APIs (Data-driven, No Hardcoding)
  getPaymentMethods: async () => {
    const res = await fetch(`${API_BASE}/payments/config/methods`);
    if (!res.ok) throw new Error('Failed to load payment methods');
    return res.json();
  },

  getPaymentBanks: async (mode) => {
    const url = mode ? `${API_BASE}/payments/config/banks?mode=${encodeURIComponent(mode)}` : `${API_BASE}/payments/config/banks`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to load payment banks');
    return res.json();
  },

  initiatePayment: async (data) => {
    const res = await fetch(`${API_BASE}/payments/initiate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to initiate payment');
    }
    return res.json();
  },

  verifyPayment: async (data) => {
    const res = await fetch(`${API_BASE}/payments/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Payment verification failed');
    }
    return res.json();
  },

  getPaymentTransactions: async (cpin) => {
    const res = await fetch(`${API_BASE}/payments/transactions/${encodeURIComponent(cpin)}`);
    return res.json();
  },

  getPaymentAuditLogs: async (cpin) => {
    const res = await fetch(`${API_BASE}/payments/logs/${encodeURIComponent(cpin)}`);
    return res.json();
  },

  // Payment Gateway Configuration & SHA Keys
  getGatewayConfig: async () => {
    const res = await fetch(`${API_BASE}/payments/gateway/config`);
    if (!res.ok) return null;
    return res.json();
  },

  updateGatewayConfig: async (config) => {
    const res = await fetch(`${API_BASE}/payments/gateway/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update gateway config');
    }
    return res.json();
  },

  prepareGatewayPayload: async (data) => {
    const res = await fetch(`${API_BASE}/payments/gateway/prepare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to prepare gateway payload');
    }
    return res.json();
  },

  // Stepway Trainings Bank Demo Integration APIs
  createDemoBankSession: async (data) => {
    const res = await fetch(`${API_BASE}/demo-bank/session/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create demo bank session');
    }
    return res.json();
  },

  getDemoBankSession: async (sessionId) => {
    const res = await fetch(`${API_BASE}/demo-bank/session/${encodeURIComponent(sessionId)}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Session not found or expired');
    }
    return res.json();
  },

  loginDemoBank: async (data) => {
    const res = await fetch(`${API_BASE}/demo-bank/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Authentication failed');
    }
    return res.json();
  },

  getDemoBankDashboard: async (sessionId) => {
    const url = sessionId
      ? `${API_BASE}/demo-bank/dashboard?sessionId=${encodeURIComponent(sessionId)}`
      : `${API_BASE}/demo-bank/dashboard`;
    const res = await fetch(url);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to load demo bank dashboard');
    }
    return res.json();
  },

  getDemoBankStatement: async (params = {}) => {
    const q = new URLSearchParams();
    if (params.accountNumber) q.append('accountNumber', params.accountNumber);
    if (params.fromDate) q.append('fromDate', params.fromDate);
    if (params.toDate) q.append('toDate', params.toDate);
    if (params.type) q.append('type', params.type);

    const queryStr = q.toString() ? `?${q.toString()}` : '';
    const res = await fetch(`${API_BASE}/demo-bank/statement${queryStr}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to load account statement');
    }
    return res.json();
  },

  authorizeDemoBankTransfer: async (data) => {
    const res = await fetch(`${API_BASE}/demo-bank/transfers/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to authorize demo transfer');
    }
    return res.json();
  },

  verifyDemoBankSession: async (sessionId) => {
    const res = await fetch(`${API_BASE}/demo-bank/verify-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to verify demo bank session');
    }
    return res.json();
  },

  // Services
  searchHsn: async (q = '', type = '') => {
    let url = `${API_BASE}/services/hsn?q=${encodeURIComponent(q)}`;
    if (type) url += `&type=${encodeURIComponent(type)}`;
    const res = await fetch(url);
    return res.json();
  },

  // States & Districts
  getStates: async () => {
    const res = await fetch(`${API_BASE}/services/states`);
    if (!res.ok) throw new Error('Failed to load states');
    return res.json();
  },

  getRegistrationUserTypes: async () => {
    const res = await fetch(`${API_BASE}/services/registration/user-types`);
    if (!res.ok) throw new Error('Failed to load user types');
    return res.json();
  },

  getStateDistricts: async (stateOrCode) => {
    const res = await fetch(`${API_BASE}/services/states/${encodeURIComponent(stateOrCode)}/districts`);
    if (!res.ok) throw new Error('Failed to load districts');
    return res.json();
  },

  verifyRfn: async (rfn) => {
    const res = await fetch(`${API_BASE}/services/rfn/verify/${encodeURIComponent(rfn)}`);
    return res.json();
  },

  getNotices: async (gstin) => {
    const res = await fetch(`${API_BASE}/services/notices?gstin=${encodeURIComponent(gstin)}`);
    return res.json();
  },

  replyNotice: async (id, replyText) => {
    const res = await fetch(`${API_BASE}/services/notices/${id}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ replyText }),
    });
    return res.json();
  },

  generateTrn: async (data) => {
    const res = await fetch(`${API_BASE}/services/registration/trn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  sendEmailOtp: async (email, purpose = 'REGISTRATION_PART_A') => {
    const res = await fetch(`${API_BASE}/otp/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, purpose }),
    });
    return res.json();
  },

  verifyEmailOtp: async (email, otp) => {
    const res = await fetch(`${API_BASE}/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    return res.json();
  },

  searchClarificationNotice: async ({ referenceNo, arn, gstin }) => {
    const params = new URLSearchParams();
    if (referenceNo) params.append('referenceNo', referenceNo);
    if (arn) params.append('arn', arn);
    if (gstin) params.append('gstin', gstin);
    const res = await fetch(`${API_BASE}/services/registration/clarifications?${params.toString()}`);
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error('Notice search failed');
    }
    return res.json();
  },

  trackApplication: async ({ arn, srn, gstin, fromDate, toDate }) => {
    const params = new URLSearchParams();
    if (arn) params.append('arn', arn);
    if (srn) params.append('srn', srn);
    if (gstin) params.append('gstin', gstin);
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);
    const res = await fetch(`${API_BASE}/services/applications/track?${params.toString()}`);
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error('Tracking search failed');
    }
    return res.json();
  },

  getPendingApplications: async (gstin) => {
    const params = new URLSearchParams();
    if (gstin) params.append('gstin', gstin);
    const res = await fetch(`${API_BASE}/services/applications/pending?${params.toString()}`);
    if (!res.ok) return [];
    return res.json();
  },

  amendCoreFields: async (gstin, data) => {
    const res = await fetch(`${API_BASE}/taxpayers/${encodeURIComponent(gstin)}/amend-core`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to save amendment to database');
    return res.json();
  },

  submitCoreAmendment: async (payload) => {
    const res = await fetch(`${API_BASE}/services/applications/submit-core-amendment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to submit application to database');
    return res.json();
  },

  getStats: async () => {
    const res = await fetch(`${API_BASE}/services/stats`);
    return res.json();
  },

  // IMS (Invoice Management System) - Strict Recipient GSTIN Routing & Scope Enforced
  getImsInvoices: async (buyerGstin, period, docType, imsStatus) => {
    const params = new URLSearchParams();
    if (buyerGstin) params.append('buyerGstin', buyerGstin);
    if (period) params.append('period', period);
    if (docType) params.append('type', docType);
    if (imsStatus) params.append('status', imsStatus);
    const res = await fetch(`${API_BASE}/ims/invoices?${params.toString()}`);
    if (!res.ok) {
      if (res.status === 403) throw new Error('403 Forbidden: Recipient GSTIN scope unauthorized');
      throw new Error('Failed to fetch IMS invoices');
    }
    return res.json();
  },

  getImsInvoiceById: async (id, buyerGstin) => {
    const res = await fetch(`${API_BASE}/ims/invoices/${encodeURIComponent(id)}?buyerGstin=${encodeURIComponent(buyerGstin)}`);
    if (!res.ok) {
      if (res.status === 403) throw new Error('403 Forbidden: Insecure Direct Object Access denied');
      throw new Error('Invoice not found or access denied');
    }
    return res.json();
  },

  performImsAction: async (buyerGstin, invoiceId, action, remarks = '') => {
    const res = await fetch(`${API_BASE}/ims/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ buyerGstin, invoiceId, action, remarks })
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || 'Failed to update IMS action');
    }
    return res.json();
  },

  performBulkImsAction: async (buyerGstin, invoiceIds, action, remarks = '') => {
    const res = await fetch(`${API_BASE}/ims/bulk-action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ buyerGstin, invoiceIds, action, remarks })
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || 'Failed to perform bulk IMS action');
    }
    return res.json();
  },

  getImsSummary: async (buyerGstin, period) => {
    const params = new URLSearchParams();
    if (buyerGstin) params.append('buyerGstin', buyerGstin);
    if (period) params.append('period', period);
    const res = await fetch(`${API_BASE}/ims/summary?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch IMS summary');
    return res.json();
  },

  getImsGstr2bReconciliation: async (buyerGstin, period) => {
    const params = new URLSearchParams();
    if (buyerGstin) params.append('buyerGstin', buyerGstin);
    if (period) params.append('period', period);
    const res = await fetch(`${API_BASE}/ims/gstr2b-reconciliation?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch GSTR-2B reconciliation');
    return res.json();
  },

  getImsAuditLogs: async (buyerGstin) => {
    const res = await fetch(`${API_BASE}/ims/audit-logs?buyerGstin=${encodeURIComponent(buyerGstin)}`);
    if (!res.ok) throw new Error('Failed to fetch IMS audit logs');
    return res.json();
  },

  complete3bImsFiling: async (buyerGstin, period) => {
    const params = new URLSearchParams();
    if (buyerGstin) params.append('buyerGstin', buyerGstin);
    if (period) params.append('period', period);
    const res = await fetch(`${API_BASE}/ims/complete-3b-filing?${params.toString()}`, {
      method: 'POST'
    });
    return res.json();
  },

  // Forward GST registration submissions directly to Stepway Trainings Admin Verification Queue (port 8081)
  submitToStepwayVerification: async (data) => {
    const res = await fetch(`${STEPWAY_API_BASE}/admin/applications/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || err.message || 'Failed to sync registration to Stepway Admin');
    }
    return res.json();
  },

};

export default api;
