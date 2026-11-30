import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Stepway login page the GST portal hands users back to.
// Set at build time, e.g. VITE_STEPWAY_LOGIN_URL=https://<stepway-host>/login
const STEPWAY_LOGIN_URL = import.meta.env.VITE_STEPWAY_LOGIN_URL;

const SESSION_KEYS = ['gst_active_taxpayer', 'gst_last_login_time', 'gst_last_activity_time'];

const getNavigationType = () => {
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav) return nav.type; // 'navigate' | 'reload' | 'back_forward' | 'prerender'
    return window.performance?.navigation?.type === 1 ? 'reload' : 'navigate';
  } catch {
    return 'navigate';
  }
};

const getRoute = () => window.location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');

const hasActiveSession = () => {
  try {
    return !!sessionStorage.getItem('gst_active_taxpayer');
  } catch {
    return false;
  }
};

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

const cameFromStepway = () => {
  const stepwayHost = hostOf(STEPWAY_LOGIN_URL);
  return !!stepwayHost && hostOf(document.referrer) === stepwayHost;
};

// Decides whether this page load should send the user back to Stepway /login.
// This must live in the GST portal: a load of this origin only runs this app's code.
const shouldRedirectToStepway = () => {
  if (!STEPWAY_LOGIN_URL) return false;

  const route = getRoute();
  if (route === 'demo-bank' || route.startsWith('demo-bank/') || route === 'demo-bank-callback') {
    return false;
  }
  const isHome = route === '' || route === 'home';
  const loggedIn = hasActiveSession();

  // Refresh: end the session if someone is logged in, or if they are on #home.
  if (getNavigationType() === 'reload') {
    return loggedIn || isHome;
  }

  // Direct open of #home (new tab, typed URL, bookmark) without coming from Stepway
  // and without an active portal session.
  return isHome && !loggedIn && !cameFromStepway();
};

if (shouldRedirectToStepway()) {
  try {
    SESSION_KEYS.forEach((k) => sessionStorage.removeItem(k));
  } catch {}
  // replace() so the Back button doesn't return to the logged-out portal page
  window.location.replace(STEPWAY_LOGIN_URL);
} else {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
