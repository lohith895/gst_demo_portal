/**
 * Utility functions for real-time date and time handling in the GST Portal
 */

export const getRealtimeISTTimestamp = (includeIST = true) => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const day = pad(d.getDate());
  const month = pad(d.getMonth() + 1);
  const year = d.getFullYear();
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  return `${day}/${month}/${year} ${hours}:${minutes}${includeIST ? ' IST' : ''}`;
};

export const getSessionLoginTimestamp = (customTimestamp = null, includeIST = true) => {
  const isStale = (ts) => !ts || typeof ts !== 'string' || ts.includes('07/10/2026') || ts.includes('09/10/2026');

  if (customTimestamp && !isStale(customTimestamp)) {
    const hasIST = customTimestamp.includes('IST');
    if (includeIST && !hasIST) return `${customTimestamp} IST`;
    if (!includeIST && hasIST) return customTimestamp.replace(' IST', '').trim();
    return customTimestamp;
  }

  try {
    const saved = sessionStorage.getItem('gst_last_login_time');
    if (saved && !isStale(saved)) {
      const hasIST = saved.includes('IST');
      if (includeIST && !hasIST) return `${saved} IST`;
      if (!includeIST && hasIST) return saved.replace(' IST', '').trim();
      return saved;
    }
  } catch {}

  // Generate fresh real-time timestamp
  const fresh = getRealtimeISTTimestamp(includeIST);
  try {
    sessionStorage.setItem('gst_last_login_time', fresh);
  } catch {}
  return fresh;
};
