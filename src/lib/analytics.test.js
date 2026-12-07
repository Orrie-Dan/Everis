import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ID = 'G-TEST12345';

async function freshModule() {
  vi.resetModules();
  return import('./analytics.js');
}

const banner = () => document.getElementById('analytics-consent');
const gtagScript = () => document.querySelector('script[src*="googletagmanager.com/gtag/js"]');
const clickButton = name => [...banner().querySelectorAll('button')].find(b => b.textContent === name).click();

describe('consent-gated analytics', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    delete window.gtag;
    delete window.dataLayer;
  });
  afterEach(() => { delete navigator.globalPrivacyControl; });

  it('does nothing without a valid measurement ID', async () => {
    const { initAnalytics } = await freshModule();
    initAnalytics({ measurementId: '' });
    initAnalytics({ measurementId: 'UA-1-1' });
    expect(banner()).toBeNull();
    expect(gtagScript()).toBeNull();
  });

  it('shows the banner and loads nothing before a choice', async () => {
    const { initAnalytics } = await freshModule();
    initAnalytics({ measurementId: ID, privacyHref: '/privacy/' });
    expect(banner()).not.toBeNull();
    expect(banner().querySelector('a').getAttribute('href')).toBe('/privacy/');
    expect(gtagScript()).toBeNull();
    expect(window.gtag).toBeUndefined();
  });

  it('remembers Decline and never loads the tag', async () => {
    let mod = await freshModule();
    mod.initAnalytics({ measurementId: ID });
    clickButton('Decline');
    expect(localStorage.getItem('analytics-consent')).toBe('denied');
    mod = await freshModule();
    mod.initAnalytics({ measurementId: ID });
    expect(banner()).toBeNull();
    expect(gtagScript()).toBeNull();
  });

  it('treats Global Privacy Control as a decline', async () => {
    navigator.globalPrivacyControl = true;
    const { initAnalytics } = await freshModule();
    initAnalytics({ measurementId: ID });
    expect(banner()).toBeNull();
    expect(gtagScript()).toBeNull();
  });

  // The only test that accepts: listeners bound by an accepted module instance outlive vi.resetModules().
  it('loads the tag only after Accept, tracks contact clicks, and stops sending after withdrawal', async () => {
    const { initAnalytics, openConsentSettings } = await freshModule();
    initAnalytics({ measurementId: ID });
    clickButton('Accept');
    expect(banner()).toBeNull();
    expect(localStorage.getItem('analytics-consent')).toBe('granted');
    expect(gtagScript().src).toContain(ID);
    const consent = window.dataLayer.map(a => [...a]).find(a => a[0] === 'consent');
    expect(consent[2]).toMatchObject({ ad_storage: 'denied', ad_user_data: 'denied', analytics_storage: 'granted' });

    document.addEventListener('click', e => e.preventDefault()); // jsdom cannot navigate to mailto:
    document.body.insertAdjacentHTML('beforeend', '<a href="mailto:a@b.co"><span id="inner">mail</span></a>');
    document.getElementById('inner').click();
    const events = () => window.dataLayer.map(a => [...a]).filter(a => a[0] === 'event');
    expect(events()).toContainEqual(['event', 'contact_click', expect.objectContaining({ method: 'email' })]);

    openConsentSettings();
    clickButton('Decline');
    expect(window[`ga-disable-${ID}`]).toBe(true);
    const before = events().length;
    document.getElementById('inner').click();
    expect(events().length).toBe(before);
    expect(document.querySelectorAll('script[src*="googletagmanager"]').length).toBe(1);
  });
});
