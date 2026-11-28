import { expect, test } from '@playwright/test';

test('el esqueleto se sirve bajo la base con tokens, fuente y favicon', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
  });

  const response = await page.goto('./');
  expect(response?.status()).toBe(200);

  await expect(page.locator('html')).toHaveAttribute('lang', 'es-MX');
  const h1 = page.locator('h1');
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText('Generador de códigos QR gratis');

  const background = await page
    .locator('body')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(background).toBe('rgb(223, 222, 219)');

  const fontFamily = await h1.evaluate((el) => getComputedStyle(el).fontFamily);
  expect(fontFamily).toContain('Geist Variable');

  const favicon = await page.request.get('favicon.svg');
  expect(favicon.status()).toBe(200);

  await page.waitForLoadState('networkidle');
  expect(failed).toEqual([]);
});
