import { expect, type Page, test } from '@playwright/test';

const SVG_LOGO = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#2456d6"/></svg>',
);

const problems: string[] = [];

test.beforeEach(async ({ page }) => {
  problems.length = 0;
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) problems.push(message.text());
  });
  await page.goto('./');
  await page.getByLabel('Dirección web', { exact: true }).fill('ejemplo.com');
  await expect(page.getByTestId('qr-preview').locator('svg')).toBeVisible({ timeout: 5000 });
  await page.locator('[data-customize] > summary').click();
});

test.afterEach(() => {
  expect(problems).toEqual([]);
});

const previewSvg = (page: Page) => page.getByTestId('qr-preview').locator('svg');
const findings = (page: Page) => page.getByTestId('scan-findings');

test('un color de puntos claro avisa contraste bajo', async ({ page }) => {
  await page.getByLabel('Color de puntos', { exact: true }).fill('#bbbbbb');
  await expect(findings(page)).toContainText('Contraste bajo');
});

test('un logo SVG sube la corrección a H y aparece en la vista previa', async ({ page }) => {
  await expect(page.getByTestId('ecc-effective')).toHaveText('M');
  await page.locator('#c-logo').setInputFiles({
    name: 'logo.svg',
    mimeType: 'image/svg+xml',
    buffer: SVG_LOGO,
  });
  await expect(page.getByTestId('ecc-effective')).toHaveText('H');
  await expect(previewSvg(page).locator('image')).toHaveCount(1, { timeout: 5000 });
});

test('un logo de más de 1 MB se rechaza y no entra a la vista previa', async ({ page }) => {
  await page.locator('#c-logo').setInputFiles({
    name: 'grande.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(1_100_000),
  });
  await expect(page.locator('#err-logo')).toHaveText('El logo pesa más de 1 MB.');
  await expect(page.locator('#c-logo')).toHaveAttribute('aria-invalid', 'true');
  await expect(previewSvg(page)).toBeVisible();
  await expect(previewSvg(page).locator('image')).toHaveCount(0);
});

test('un logo grande con corrección M avisa', async ({ page }) => {
  await page.locator('#c-logo').setInputFiles({
    name: 'logo.svg',
    mimeType: 'image/svg+xml',
    buffer: SVG_LOGO,
  });
  await expect(previewSvg(page).locator('image')).toHaveCount(1, { timeout: 5000 });
  await page.getByLabel('Tamaño del logo').fill('35');
  await page.getByLabel('Corrección de errores', { exact: true }).selectOption('M');
  await expect(page.getByTestId('ecc-effective')).toHaveText('M');
  await expect(findings(page)).toContainText('Logo grande');
});

test('cambiar el estilo de puntos vuelve a dibujar el QR', async ({ page }) => {
  const before = await previewSvg(page).evaluate((svg) => svg.outerHTML);
  await page.getByLabel('Estilo de puntos', { exact: true }).selectOption({ label: 'Puntos' });
  await expect
    .poll(() => previewSvg(page).evaluate((svg) => svg.outerHTML), { timeout: 5000 })
    .not.toBe(before);
});

test('un logo PNG funciona en producción sin violar la CSP', async ({ page }) => {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = '#2456d6';
      context.fillRect(0, 0, 64, 64);
    }
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#c-logo').setInputFiles({
    name: 'logo.png',
    mimeType: 'image/png',
    buffer: Buffer.from(base64, 'base64'),
  });
  await expect(previewSvg(page).locator('image')).toHaveCount(1, { timeout: 5000 });
  await expect(
    page.locator('meta[http-equiv="Content-Security-Policy"]'),
    'la prueba debe correr contra el build de producción',
  ).toHaveCount(1);
});
