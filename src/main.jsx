import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { SITE } from './config/site.js';
import { initAnalytics } from './lib/analytics.js';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

initAnalytics({ measurementId: SITE.analyticsId, privacyHref: SITE.privacyUrl || undefined });
