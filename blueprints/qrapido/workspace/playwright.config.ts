import { defineConfig, devices } from '@playwright/test';

// baseURL debe coincidir con los valores por defecto de astro.config.mjs:
// SITE_URL=http://localhost:4321 y BASE_PATH=/qrapido. No exportes BASE_PATH al correr e2e.
// En las pruebas usa rutas relativas sin "/" inicial: page.goto('qr-wifi/').
export default defineConfig({
  testDir: 'e2e',
  testIgnore: ['**/blueprints/**'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4321/qrapido/',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4321',
    url: 'http://localhost:4321/qrapido/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
