import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';

/**
 * Public site settings live in site.config.json and reach the code as import.meta.env.VITE_*
 * and the HTML as %VITE_*% (an environment variable of the same name still wins).
 */
const site = JSON.parse(readFileSync(resolve(__dirname, 'site.config.json'), 'utf8'));
const envOf = { VITE_SITE_URL: site.siteUrl, VITE_GOATCOUNTER: site.goatcounter, VITE_REPO: site.repo, VITE_ADMIN_API: site.adminApi };
for (const [k, v] of Object.entries(envOf)) process.env[k] ??= v ?? '';

/**
 * Multi-page setup.
 * Every *.html file in the project root becomes its own page automatically,
 * so adding a page = add `about.html` + `src/pages/about.js` (see README).
 */
const root = __dirname;
const pages = Object.fromEntries(
  readdirSync(root)
    .filter((f) => f.endsWith('.html'))
    .map((f) => [f.replace(/\.html$/, ''), resolve(root, f)]),
);
// Admin (owner-only, not linked from the site) → /admin/
pages.admin = resolve(root, 'admin/index.html');

/**
 * Keep the page script render-blocking in the build, so a page's first frame already
 * contains its content (needed for the cross-document page transitions in
 * src/styles/transitions.css). Vite rewrites the entry <script> tag, so re-add it.
 */
const renderBlockingEntry = () => ({
  name: 'render-blocking-entry',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html.replace(/<script type="module"(?![^>]*blocking=)/g, '<script type="module" blocking="render"'),
  },
});

export default defineConfig({
  plugins: [renderBlockingEntry()],
  // Deploy path. GitHub Actions sets BASE_PATH automatically (e.g. '/Web_JonghyunLee/');
  // locally it stays '/'.
  base: (process.env.BASE_PATH || '/').replace(/\/+$/, '/'),
  server: { port: 5173, open: true },
  build: {
    outDir: 'dist',
    rollupOptions: { input: pages },
  },
});
