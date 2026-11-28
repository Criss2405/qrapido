import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// SITE_URL y BASE_PATH los fija .github/workflows/deploy.yml con las salidas de
// actions/configure-pages. Localmente se usan estos valores por defecto, y de ellos
// dependen playwright.config.ts (baseURL), scripts/seo-audit.mjs y scripts/js-budget.mjs.
const site = process.env.SITE_URL ?? 'http://localhost:4321';
const base = process.env.BASE_PATH ?? '/qrapido';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  server: {
    port: 4321,
  },
  devToolbar: {
    enabled: false,
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(page) && !page.endsWith('.txt'),
    }),
  ],
});
