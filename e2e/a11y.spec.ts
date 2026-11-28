import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { QR_TYPES } from '../src/data/qr-types.ts';

// bypassCSP solo para poder inyectar axe; el resto de la suite corre con la CSP real.
test.use({ bypassCSP: true });

const PAGES = ['./', ...QR_TYPES.map((record) => `${record.slug}/`), 'no-existe/'];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const path of PAGES) {
  test(`axe: ${path} sin violaciones serias ni críticas`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const serious = results.violations
      .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
      .map((violation) => `${violation.id} (${violation.nodes.length}): ${violation.help}`);
    expect(serious, serious.join('\n')).toEqual([]);
  });
}

test('el foco de teclado es visible en "Crear mi QR"', async ({ page }) => {
  await page.goto('./');
  const target = page.getByRole('link', { name: 'Crear mi QR' });
  for (let presses = 0; presses < 30; presses += 1) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
  const outline = await target.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});

test.describe('objetivos táctiles a 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('botones, controles y tipos miden al menos 44 px de alto', async ({ page }) => {
    await page.goto('./');
    const selectors = [
      '.button',
      'button',
      'a.btn',
      'input',
      'select',
      'textarea',
      'fieldset:has(> legend) label:has(input[name="type"])',
    ];
    const short: string[] = [];
    for (const selector of selectors) {
      const elements = page.locator(selector);
      const count = await elements.count();
      for (let index = 0; index < count; index += 1) {
        const element = elements.nth(index);
        if (!(await element.isVisible())) continue;
        const box = await element.boundingBox();
        if (box && box.height < 44) {
          const label = (await element.getAttribute('name')) ?? (await element.textContent());
          short.push(`${selector} "${label?.trim()}" mide ${box.height.toFixed(1)} px`);
        }
      }
    }
    expect(short, short.join('\n')).toEqual([]);
  });
});
