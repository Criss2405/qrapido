import { expect, test } from '@playwright/test';
import { QR_TYPES } from '../src/data/qr-types.ts';

test.describe('cabeza SEO y enlace de salto', () => {
  test('tiene un título, descripción y canonical absoluto', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('title')).toHaveCount(1);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.trim()).toBeTruthy();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'http://localhost:4321/qrapido/',
    );
  });

  test('el primer Tab enfoca "Saltar al contenido"', async ({ page }) => {
    await page.goto('./');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skip).toBeFocused();
    const href = await skip.getAttribute('href');
    expect(href?.endsWith('#contenido')).toBe(true);
  });

  test('el build de producción trae CSP y enlace a GitHub en el pie', async ({ page }) => {
    await page.goto('./');
    const policy = await page
      .locator('meta[http-equiv="Content-Security-Policy"]')
      .getAttribute('content');
    expect(policy).toContain("connect-src 'self'");
    expect(policy).toContain("object-src 'none'");
    expect(await page.locator('footer a[href^="https://github.com/"]').count()).toBeGreaterThan(0);
  });
});

test.describe('menú de escritorio', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('Tipos abre el panel y Escape lo cierra devolviendo el foco', async ({ page }) => {
    await page.goto('./');
    const button = page.getByRole('button', { name: 'Tipos' });
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    const links = page.locator('#menu-tipos').getByRole('link');
    await expect(links).toHaveCount(QR_TYPES.length);
    for (const [index, type] of QR_TYPES.entries()) {
      const href = await links.nth(index).getAttribute('href');
      expect(href?.endsWith(`${type.slug}/`)).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });
});

test.describe('menú móvil', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('Menú abre el panel con los tipos y Escape lo cierra', async ({ page }) => {
    await page.goto('./');
    const button = page.getByRole('button', { name: 'Menú' });
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    const panel = page.locator('#menu-movil');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('link', { name: 'QR de WiFi', exact: true })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
  });
});
