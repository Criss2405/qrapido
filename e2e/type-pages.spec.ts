import { expect, type Page, test } from '@playwright/test';
import { QR_TYPES } from '../src/data/qr-types.ts';

type Ld = Record<string, unknown> & { '@type': string };

async function readJsonLd(page: Page): Promise<Ld[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((text) => JSON.parse(text) as Ld);
}

for (const record of QR_TYPES) {
  test(`${record.slug}/ tiene su h1, título, canonical, tipo marcado y JSON-LD`, async ({
    page,
  }) => {
    const response = await page.goto(`${record.slug}/`);
    expect(response?.status()).toBe(200);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(record.h1);
    await expect(page).toHaveTitle(record.title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `http://localhost:4321/qrapido/${record.slug}/`,
    );

    await expect(
      page.getByRole('group', { name: 'Tipo de código' }).getByRole('radio', {
        name: record.label,
        exact: true,
      }),
    ).toBeChecked();
    await expect(page.locator(`fieldset[data-type="${record.id}"]`)).toBeVisible();

    const ld = await readJsonLd(page);
    const faqPage = ld.find((item) => item['@type'] === 'FAQPage');
    const breadcrumbs = ld.find((item) => item['@type'] === 'BreadcrumbList');
    expect(faqPage).toBeDefined();
    expect(breadcrumbs).toBeDefined();

    const questions = (faqPage?.mainEntity ?? []) as { '@type': string; name: string }[];
    expect(questions).toHaveLength(record.faqs.length);
    for (const [index, question] of questions.entries()) {
      expect(question['@type']).toBe('Question');
      expect(question.name).toBe(record.faqs[index].q);
    }

    const items = (breadcrumbs?.itemListElement ?? []) as { position: number; item: string }[];
    expect(items).toHaveLength(2);
    expect(items.map((item) => item.position)).toEqual([1, 2]);
    expect(items[1].item).toBe(`http://localhost:4321/qrapido/${record.slug}/`);
  });
}

test('el inicio declara una WebApplication gratuita', async ({ page }) => {
  await page.goto('./');
  const ld = await readJsonLd(page);
  const app = ld.find((item) => item['@type'] === 'WebApplication');
  expect(app).toBeDefined();
  const offers = (app?.offers ?? {}) as { price?: string };
  expect(offers.price).toBe('0');
});

test('una ruta inexistente devuelve la 404 con noindex', async ({ page }) => {
  const response = await page.goto('no-existe/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('No encontramos esa página');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Volver al generador' })).toHaveAttribute(
    'href',
    '/qrapido/',
  );
});
