import { expect, test } from '@playwright/test';
import { QR_TYPES } from '../src/data/qr-types.ts';

test.describe('generador mínimo', () => {
  const pageErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    pageErrors.length = 0;
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto('./');
  });

  test.afterEach(() => {
    expect(pageErrors).toEqual([]);
  });

  test('muestra un radio por tipo con Enlace (URL) marcado', async ({ page }) => {
    const group = page.getByRole('group', { name: 'Tipo de código' });
    await expect(group.getByRole('radio')).toHaveCount(QR_TYPES.length);
    await expect(group.getByRole('radio', { name: 'Enlace (URL)' })).toBeChecked();
  });

  test('genera el SVG y el payload al escribir una URL', async ({ page }) => {
    await page.getByLabel('Dirección web', { exact: true }).fill('ejemplo.com');
    const preview = page.getByTestId('qr-preview');
    await expect(preview.locator('svg')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('payload')).toHaveText('https://ejemplo.com/');
    await expect(preview).toHaveAttribute(
      'aria-label',
      'Vista previa del código QR: https://ejemplo.com/',
    );
  });

  test('quita el SVG y muestra el estado vacío con una URL inválida', async ({ page }) => {
    const field = page.getByLabel('Dirección web', { exact: true });
    const preview = page.getByTestId('qr-preview');
    await field.fill('ejemplo.com');
    await expect(preview.locator('svg')).toBeVisible({ timeout: 5000 });

    await field.fill('ftp://x.mx');
    await expect(preview.locator('svg')).toHaveCount(0);
    await expect(preview.getByText('Completa el formulario para ver tu código QR.')).toBeVisible();
    await expect(page.getByTestId('payload')).toHaveText('');
  });
});
