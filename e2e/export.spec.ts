import fs from 'node:fs';
import { expect, type Page, type TestInfo, test } from '@playwright/test';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const pageErrors: string[] = [];

test.beforeEach(({ page }) => {
  pageErrors.length = 0;
  page.on('pageerror', (error) => pageErrors.push(error.message));
});

test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

async function fillUrl(page: Page) {
  await page.goto('./');
  await page.getByLabel('Dirección web', { exact: true }).fill('ejemplo.com');
  await expect(page.getByTestId('qr-preview').locator('svg')).toBeVisible({ timeout: 5000 });
}

async function download(page: Page, testInfo: TestInfo, button: string) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: button }).click(),
  ]);
  const target = testInfo.outputPath(file.suggestedFilename());
  await file.saveAs(target);
  return { name: file.suggestedFilename(), bytes: fs.readFileSync(target) };
}

test('Descargar PNG guarda qrapido-url.png de 1024 px', async ({ page }, testInfo) => {
  await fillUrl(page);
  const { name, bytes } = await download(page, testInfo, 'Descargar PNG');
  expect(name).toBe('qrapido-url.png');
  expect(bytes.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
  expect(bytes.readUInt32BE(16)).toBe(1024);
  await expect(
    page.getByRole('status').filter({ hasText: 'Descarga lista: qrapido-url.png' }),
  ).toBeVisible();
});

test('el PNG respeta el tamaño de exportación elegido', async ({ page }, testInfo) => {
  await fillUrl(page);
  await page.locator('[data-customize] > summary').click();
  await page.getByLabel('Tamaño de exportación', { exact: true }).selectOption('512');
  const { bytes } = await download(page, testInfo, 'Descargar PNG');
  expect(bytes.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
  expect(bytes.readUInt32BE(16)).toBe(512);
});

test('Descargar SVG guarda qrapido-url.svg', async ({ page }, testInfo) => {
  await fillUrl(page);
  const { name, bytes } = await download(page, testInfo, 'Descargar SVG');
  expect(name).toBe('qrapido-url.svg');
  expect(bytes.toString('utf8')).toContain('<svg');
});

test('con WiFi el PNG se llama qrapido-wifi.png', async ({ page }, testInfo) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'WiFi' }).check();
  await page.getByLabel('Nombre de la red (SSID)', { exact: true }).fill('Casa;Pérez');
  await page.getByLabel('Contraseña', { exact: true }).fill('clave123');
  await expect(page.getByTestId('payload')).toHaveText(
    String.raw`WIFI:T:WPA;S:Casa\;Pérez;P:clave123;H:false;;`,
  );
  const { name, bytes } = await download(page, testInfo, 'Descargar PNG');
  expect(name).toBe('qrapido-wifi.png');
  expect(bytes.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
});

test.describe('portapapeles', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('Copiar imagen anuncia la copia', async ({ page }) => {
    await fillUrl(page);
    await page.getByRole('button', { name: 'Copiar imagen' }).click();
    await expect(
      page.getByRole('status').filter({ hasText: 'Imagen copiada al portapapeles.' }),
    ).toBeVisible();
  });
});

test('con un payload inválido los tres botones quedan deshabilitados', async ({ page }) => {
  await fillUrl(page);
  const buttons = ['Descargar PNG', 'Descargar SVG', 'Copiar imagen'];
  for (const name of buttons) {
    await expect(page.getByRole('button', { name })).toBeEnabled();
  }
  await page.getByLabel('Dirección web', { exact: true }).fill('ftp://x.mx');
  await expect(page.getByTestId('qr-preview').locator('svg')).toHaveCount(0);
  for (const name of buttons) {
    await expect(page.getByRole('button', { name })).toBeDisabled();
  }
});

test('un texto demasiado largo deshabilita las descargas y explica por qué', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'Texto' }).check();
  await page.locator('[data-customize] > summary').click();
  await page.getByLabel('Corrección de errores', { exact: true }).selectOption('H');
  await page.locator('#f-texto-texto').fill('a'.repeat(1300));
  await expect(page.getByTestId('scan-findings')).toContainText(
    'El contenido es demasiado largo para un código QR con corrección H.',
  );
  await expect(page.getByTestId('qr-preview').locator('svg')).toHaveCount(0);
  for (const name of ['Descargar PNG', 'Descargar SVG', 'Copiar imagen']) {
    await expect(page.getByRole('button', { name })).toBeDisabled();
  }
});
