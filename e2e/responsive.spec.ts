import { expect, test } from '@playwright/test';
import { QR_TYPES } from '../src/data/qr-types.ts';

const WIDTHS = [320, 390, 768, 1440];
const PAGES = ['./', ...QR_TYPES.map((record) => `${record.slug}/`)];

for (const width of WIDTHS) {
  test.describe(`${width} px de ancho`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const path of PAGES) {
      test(`${path} no tiene scroll horizontal`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }));
        expect(
          overflow.scroll,
          `scrollWidth ${overflow.scroll} > ${overflow.client}`,
        ).toBeLessThanOrEqual(overflow.client);
      });
    }
  });
}

test('generar un código no hace peticiones fuera del sitio', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    const target = request.url();
    if (
      !target.startsWith('http://localhost:4321/') &&
      !target.startsWith('data:') &&
      !target.startsWith('blob:')
    ) {
      outside.push(target);
    }
  });
  await page.goto('./');
  await page.getByLabel('Dirección web', { exact: true }).fill('ejemplo.com');
  await expect(page.getByTestId('qr-preview').locator('svg')).toBeVisible({ timeout: 5000 });
  expect(outside).toEqual([]);
});
