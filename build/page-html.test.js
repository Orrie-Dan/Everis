import { describe, expect, it } from 'vitest';
import { NOT_FOUND, PAGES } from '../src/data/pages.js';
import { normalizePath } from '../src/lib/router.js';
import { pageFile, pageHtml, robotsTxt, sitemapXml } from './page-html.js';

const HTML = `<head>
  <title>Home title</title>
  <meta name="description" content="Home description">
  <meta property="og:title" content="Home title">
  <meta property="og:description" content="Home description">
  <meta property="og:image" content="/assets/share.jpg">
  <link rel="preload" as="image" href="/assets/hero.webp">
</head>`;

describe('pageHtml', () => {
  it('sets the page title and description and drops the hero preload away from Home', () => {
    const out = pageHtml(HTML, { path: '/about/', title: 'About — "Everis" & co', description: 'A <b> "quoted" description' });
    expect(out).toContain('<title>About — "Everis" &amp; co</title>');
    expect(out).toContain('<meta name="description" content="A &lt;b> &quot;quoted&quot; description">');
    expect(out).toContain('<meta property="og:title" content="About — &quot;Everis&quot; &amp; co">');
    expect(out).not.toContain('rel="preload"');
  });

  it('keeps the hero preload on Home', () => {
    expect(pageHtml(HTML, PAGES[0])).toContain('rel="preload"');
  });

  it('adds canonical, og:url and an absolute share image when given the site origin', () => {
    const out = pageHtml(HTML, PAGES[1], 'https://www.example.com/');
    expect(out).toContain('<link rel="canonical" href="https://www.example.com/about/">');
    expect(out).toContain('<meta property="og:url" content="https://www.example.com/about/">');
    expect(out).toContain('<meta property="og:image" content="https://www.example.com/assets/share.jpg">');
    expect(out).not.toContain('noindex');
  });

  it('marks the 404 page noindex and gives it no canonical', () => {
    const out = pageHtml(HTML, NOT_FOUND, 'https://www.example.com');
    expect(out).toContain('<meta name="robots" content="noindex">');
    expect(out).not.toContain('rel="canonical"');
  });

  it('adds no site-specific tags without an origin', () => {
    expect(pageHtml(HTML, PAGES[1])).not.toContain('canonical');
  });
});

describe('robots.txt and sitemap.xml', () => {
  it('points robots.txt at the sitemap', () => {
    expect(robotsTxt('https://www.example.com/')).toBe('User-agent: *\nAllow: /\n\nSitemap: https://www.example.com/sitemap.xml\n');
  });

  it('lists every indexable page and leaves out the 404 page', () => {
    const xml = sitemapXml('https://www.example.com', [...PAGES, NOT_FOUND]);
    expect(xml.match(/<loc>/g)).toHaveLength(PAGES.length);
    expect(xml).toContain('<loc>https://www.example.com/contact/</loc>');
    expect(xml).not.toContain('404');
  });
});

describe('pageFile', () => {
  it('maps every page to a static file', () => {
    expect([...PAGES, NOT_FOUND].map(p => pageFile(p.path))).toEqual([
      'index.html', 'about/index.html', 'activities/index.html', 'approach/index.html', 'contact/index.html', '404.html'
    ]);
  });
});

describe('normalizePath', () => {
  it('treats /x, /x/ and /x/index.html as one page', () => {
    expect(['/about', '/about/', '/about/index.html'].map(normalizePath)).toEqual(['/about/', '/about/', '/about/']);
    expect(['/', '/index.html'].map(normalizePath)).toEqual(['/', '/']);
  });
});
