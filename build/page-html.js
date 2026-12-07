/* Builds each page's HTML entry from the built index.html, so every URL can be
   served as a static file with its own title and description. */

const escapeAttr = value => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escapeText = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** "https://www.example.com/" → "https://www.example.com" (no trailing slash). */
export const normalizeOrigin = origin => (origin || '').trim().replace(/\/+$/, '');

const isNotFound = page => page.path.endsWith('.html');

/**
 * index.html with the page's title and description; the hero image preload is kept only for Home.
 * With a site origin it also adds the canonical link, og:url and absolute share-image URLs
 * (crawlers and link previews need absolute URLs); the 404 page is marked noindex instead.
 */
export function pageHtml(html, page, origin = '') {
  let out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeText(page.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeAttr(page.description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeAttr(page.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escapeAttr(page.description)}$2`);
  const base = normalizeOrigin(origin);
  if (base) {
    out = out.replace(/(<meta property="og:image" content=")\/([^"]*")/, `$1${base}/$2`);
    const tags = isNotFound(page)
      ? ['<meta name="robots" content="noindex">']
      : [
          `<link rel="canonical" href="${escapeAttr(base + page.path)}">`,
          `<meta property="og:url" content="${escapeAttr(base + page.path)}">`
        ];
    tags.push('<meta name="twitter:card" content="summary_large_image">');
    out = out.replace('</head>', `  ${tags.join('\n  ')}\n</head>`);
  }
  return page.path === '/' ? out : out.replace(/\s*<link rel="preload" as="image"[^>]*>/, '');
}

/** robots.txt allowing everything and pointing at the sitemap. */
export function robotsTxt(origin) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${normalizeOrigin(origin)}/sitemap.xml\n`;
}

/** sitemap.xml listing every indexable page (the 404 page is left out). */
export function sitemapXml(origin, pages) {
  const base = normalizeOrigin(origin);
  const urls = pages
    .filter(page => !isNotFound(page))
    .map(page => `  <url><loc>${escapeText(base + page.path)}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Output file for a page path: "/" → "index.html", "/about/" → "about/index.html", "/404.html" → "404.html". */
export function pageFile(path) {
  if (path.endsWith('.html')) return path.slice(1);
  return path.slice(1) + 'index.html';
}
