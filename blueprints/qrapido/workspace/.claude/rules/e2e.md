---
description: Pruebas Playwright — base path, selectores y conteos derivados
paths:
  - "e2e/**"
  - "playwright.config.ts"
---

# Pruebas e2e

- Rutas relativas a `baseURL` y sin `/` inicial: `page.goto('./')`, `page.goto('qr-wifi/')`.
  Un `/qr-wifi/` con barra inicial se sale de `/qrapido/` y prueba la ruta equivocada.
- Conteos derivados de los datos, nunca escritos a mano: importa
  `import { QR_TYPES } from '../src/data/qr-types.ts'` y compara con `QR_TYPES.length`.
- Selectores accesibles: `getByRole`, `getByLabel(…, { exact: true })`, `getByText`. Usa
  `data-testid` solo donde no hay rol (`qr-preview`, `payload`, `scan-findings`,
  `ecc-effective`, `showcase-qr`).
- Nada de `waitForTimeout`; espera con `await expect(locator).toBeVisible()` o `toHaveText()`.
- No dejes `npm run dev` abierto en el puerto 4321 al correr e2e: `reuseExistingServer` lo
  reutilizaría en lugar del build de producción.
- Permisos del navegador por contexto: `context.grantPermissions(['geolocation'])`,
  `['clipboard-read', 'clipboard-write']`. Para simular un rechazo usa `page.addInitScript`.
- `e2e/a11y.spec.ts` usa `test.use({ bypassCSP: true })` solo para inyectar axe.
