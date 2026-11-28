import { expect, test } from '@playwright/test';
import { QR_TYPES } from '../src/data/qr-types.ts';

const FACT = `${QR_TYPES.length} tipos · PNG y SVG · 0 registros`;

test.describe('primera pantalla a 1440×900', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('un solo h1 y el dato duro dentro de los primeros 900 px', async ({ page }) => {
    await page.goto('./');
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText('Generador de códigos QR gratis');

    const fact = page.getByText(FACT, { exact: true });
    await expect(fact).toBeVisible();
    // Espera a que termine la animación de entrada antes de medir.
    await expect(fact).toHaveCSS('opacity', '1');
    await expect(fact).toHaveCSS('transform', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    const box = await fact.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(900);
    }
  });
});

test('Crear mi QR lleva a #generador y Ver tipos de QR enlaza a #tipos', async ({ page }) => {
  await page.goto('./');
  const tipos = page.getByRole('link', { name: 'Ver tipos de QR' });
  expect((await tipos.getAttribute('href'))?.endsWith('#tipos')).toBe(true);

  await page.getByRole('link', { name: 'Crear mi QR' }).click();
  await expect(page).toHaveURL(/#generador$/);
  await expect(page.locator('#generador')).toBeInViewport();
});

test('una tarjeta-enlace por tipo en #tipos', async ({ page }) => {
  await page.goto('./');
  const section = page.locator('#tipos');
  await expect(section.getByRole('heading', { level: 2 })).toHaveText(
    `${QR_TYPES.length} tipos de QR`,
  );
  const cards = section.getByRole('link');
  await expect(cards).toHaveCount(QR_TYPES.length);
  for (const [index, type] of QR_TYPES.entries()) {
    const href = await cards.nth(index).getAttribute('href');
    expect(href?.endsWith(`${type.slug}/`)).toBe(true);
    await expect(cards.nth(index)).toContainText(type.label);
  }
});

test('el botón de pausa detiene la marquesina', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Pausar animación' }).click();
  const button = page.locator('[data-marquee-toggle]');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(button).toHaveText('Reanudar animación');
  await expect(page.locator('[data-marquee-track]')).toHaveCSS('animation-play-state', 'paused');

  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toHaveText('Pausar animación');
});

test.describe('movimiento reducido', () => {
  test.use({ reducedMotion: 'reduce' });

  test('sin marquesina animada y el hero visible desde el inicio', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('[data-marquee-track]')).toHaveCSS('animation-name', 'none');
    const opacities = await page
      .locator('.hero .enter')
      .evaluateAll((elements) => elements.map((el) => getComputedStyle(el).opacity));
    expect(opacities.length).toBeGreaterThan(0);
    expect(opacities.every((value) => value === '1')).toBe(true);
  });
});
