import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { pageFile, pageHtml, robotsTxt, sitemapXml } from './build/page-html.js';
import { ACTIVITY_PAGES, LEGAL_PAGES, NOT_FOUND, PAGES } from './src/data/pages.js';

/* Public site address for canonical links, share tags, robots.txt and the sitemap.
   Override with VITE_SITE_URL (e.g. in .env.production or the host's environment). */
const DEFAULT_SITE_URL = 'https://www.everisholding.com';

/* Writes dist/<page>/index.html (and 404.html) for every page and activity page in src/data/pages.js,
   so each URL loads directly from a static host with the right title and description,
   plus robots.txt and sitemap.xml. */
function pageEntries(siteUrl) {
  return {
    name: 'everis-page-entries',
    apply: 'build',
    async writeBundle({ dir }) {
      const html = await readFile(join(dir, 'index.html'), 'utf8');
      const pages = [...PAGES, ...ACTIVITY_PAGES, ...LEGAL_PAGES, NOT_FOUND];
      for (const page of pages) {
        const file = join(dir, pageFile(page.path));
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, pageHtml(html, page, siteUrl));
      }
      await writeFile(join(dir, 'robots.txt'), robotsTxt(siteUrl));
      await writeFile(join(dir, 'sitemap.xml'), sitemapXml(siteUrl, pages));
    }
  };
}

// Builds into dist/, the directory .openai/hosting.json publishes.
export default defineConfig(({ mode }) => ({
  plugins: [react(), pageEntries(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL || DEFAULT_SITE_URL)],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: false,
    testTimeout: 20000
  }
}));
