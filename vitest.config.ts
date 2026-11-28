import { defineConfig } from 'vitest/config';

// Pruebas unitarias puras (sin DOM): codificadores, estilos, legibilidad, datos y tokens.
// Las pruebas de navegador viven en e2e/ y las corre Playwright, nunca Vitest.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    exclude: ['e2e/**', 'blueprints/**', 'node_modules/**', 'dist/**'],
  },
});
