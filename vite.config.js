import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Every generated page is a Vite entry (see scripts/build-pages.mjs).
const pages = JSON.parse(readFileSync(resolve(import.meta.dirname, 'pages.json'), 'utf-8'));

export default defineConfig({
  appType: 'mpa',
  server: { port: 5174 },
  preview: { port: 4174 },
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p.replace(/\/?index\.html$|\.html$/, '') || 'index', resolve(import.meta.dirname, p)])),
    },
  },
});
