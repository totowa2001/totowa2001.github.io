import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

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

export default defineConfig({
  // Deploy path. GitHub Actions sets BASE_PATH automatically (e.g. '/Web_JonghyunLee/');
  // locally it stays '/'.
  base: (process.env.BASE_PATH || '/').replace(/\/+$/, '/'),
  server: { port: 5173, open: true },
  build: {
    outDir: 'dist',
    rollupOptions: { input: pages },
  },
});
