const API_BASE = '/api';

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

  getGstr2bInvoices: async (gstin, period) => {
    const url = period
      ? `${API_BASE}/returns/gstr2b?gstin=${encodeURIComponent(gstin)}&period=${encodeURIComponent(period)}`
      : `${API_BASE}/returns/gstr2b?gstin=${encodeURIComponent(gstin)}`;
    const res = await fetch(url);
    return res.json();
  },

  updateImsStatus: async (invoiceId, status) => {
    const res = await fetch(`${API_BASE}/returns/ims/${invoiceId}/status?status=${encodeURIComponent(status)}`, {
      method: 'POST',
    });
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

  // Services
  searchHsn: async (q = '') => {
    const res = await fetch(`${API_BASE}/services/hsn?q=${encodeURIComponent(q)}`);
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
};
