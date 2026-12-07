import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SITE } from '../config/site.js';
import Privacy from './Privacy.jsx';

const site = overrides => ({ ...SITE, analyticsId: '', formEndpoint: '', ...overrides, contact: { ...SITE.contact, ...overrides?.contact } });

describe('Privacy', () => {
  it('describes only what is switched on', () => {
    render(<Privacy site={site()} />);
    expect(screen.getByText('We do not use analytics tools.')).toBeInTheDocument();
    expect(screen.queryByText(/Formspree/)).toBeNull();
    expect(screen.getAllByRole('link', { name: 'enquiry form' })[0]).toHaveAttribute('href', '/contact/#contact-form');
  });

  it('covers analytics, Formspree and the contact email once configured', () => {
    render(<Privacy site={site({ analyticsId: 'G-TEST12345', formEndpoint: 'https://formspree.io/f/abc123', contact: { email: 'privacy@example.com' } })} />);
    expect(screen.getAllByText(/Google Analytics/).length).toBeGreaterThan(0);
    expect(screen.queryByText('We do not use analytics tools.')).toBeNull();
    expect(screen.getByText('Formspree')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'privacy@example.com' })[0]).toHaveAttribute('href', 'mailto:privacy@example.com');
  });
});
