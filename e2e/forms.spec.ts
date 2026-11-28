import { expect, test } from '@playwright/test';

const pageErrors: string[] = [];

test.beforeEach(({ page }) => {
  pageErrors.length = 0;
  page.on('pageerror', (error) => pageErrors.push(error.message));
});

test.afterEach(() => {
  expect(pageErrors).toEqual([]);
});

test('WiFi escapa el SSID y dibuja el QR', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'WiFi' }).check();
  await page.getByLabel('Nombre de la red (SSID)', { exact: true }).fill('Casa;Pérez');
  await page.getByLabel('Contraseña', { exact: true }).fill('clave123');
  await expect(page.getByTestId('payload')).toHaveText(
    String.raw`WIFI:T:WPA;S:Casa\;Pérez;P:clave123;H:false;;`,
  );
  await expect(page.getByTestId('qr-preview').locator('svg')).toBeVisible({ timeout: 5000 });
});

test('Sin contraseña oculta el campo de contraseña', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'WiFi' }).check();
  await page.getByLabel('Seguridad', { exact: true }).selectOption('nopass');
  await expect(page.getByLabel('Contraseña', { exact: true })).toBeHidden();
});

test('un número de WhatsApp inválido muestra el error al perder el foco', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'WhatsApp' }).check();
  const phone = page.getByLabel('Número de WhatsApp', { exact: true });
  await phone.fill('5512345678');
  const preview = page.getByTestId('qr-preview');
  await expect(preview.locator('svg')).toBeVisible({ timeout: 5000 });

  await phone.fill('123');
  await phone.blur();
  const error = page.locator('#err-whatsapp-phone');
  await expect(error).toHaveText(
    'El número debe tener entre 8 y 15 dígitos, incluida la clave de país.',
  );
  await expect(phone).toHaveAttribute('aria-invalid', 'true');
  const describedBy = (await phone.getAttribute('aria-describedby')) ?? '';
  expect(describedBy.split(' ')).toContain('err-whatsapp-phone');
  await expect(preview.locator('svg')).toHaveCount(0);
});

test.describe('geolocalización concedida', () => {
  test.use({
    permissions: ['geolocation'],
    geolocation: { latitude: 19.4326, longitude: -99.1332 },
  });

  test('Usar mi ubicación llena latitud y longitud', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('radio', { name: 'Ubicación' }).check();
    await page.getByRole('button', { name: 'Usar mi ubicación' }).click();
    await expect(page.getByLabel('Latitud', { exact: true })).toHaveValue('19.432600');
    await expect(page.getByLabel('Longitud', { exact: true })).toHaveValue('-99.133200');
    await expect(page.getByTestId('payload')).toHaveText(
      'https://www.google.com/maps/search/?api=1&query=19.432600,-99.133200',
    );
  });
});

test('un permiso denegado se anuncia en role="status"', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_success, failure) => {
      failure?.({ code: 1, PERMISSION_DENIED: 1 } as GeolocationPositionError);
    };
  });
  await page.goto('./');
  await page.getByRole('radio', { name: 'Ubicación' }).check();
  await page.getByRole('button', { name: 'Usar mi ubicación' }).click();
  await expect(
    page.getByRole('status').filter({
      hasText:
        'No diste permiso para usar tu ubicación. Escribe las coordenadas o pega un enlace de Google Maps.',
    }),
  ).toBeVisible();
});

test('un enlace corto de Maps muestra el aviso de enlaces cortos', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'Ubicación' }).check();
  await page
    .getByLabel('Enlace de Google Maps', { exact: true })
    .fill('https://maps.app.goo.gl/AbCdEf123');
  await page.getByRole('button', { name: 'Leer coordenadas' }).click();
  await expect(page.getByRole('status').filter({ hasText: /^Los enlaces cortos/ })).toBeVisible();
});

test('un enlace completo de Maps llena las coordenadas', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'Ubicación' }).check();
  await page
    .getByLabel('Enlace de Google Maps', { exact: true })
    .fill('https://maps.google.com/?q=20.6597,-103.3496');
  await page.getByRole('button', { name: 'Leer coordenadas' }).click();
  await expect(page.getByLabel('Latitud', { exact: true })).toHaveValue('20.6597');
  await expect(page.getByLabel('Longitud', { exact: true })).toHaveValue('-103.3496');
});

test('las flechas cambian de tipo y se conserva lo escrito', async ({ page }) => {
  await page.goto('./');
  const url = page.getByLabel('Dirección web', { exact: true });
  await url.fill('ejemplo.com');

  const urlRadio = page.getByRole('radio', { name: 'Enlace (URL)' });
  await urlRadio.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'WiFi' })).toBeChecked();
  await expect(page.locator('fieldset[data-type="wifi"]')).toBeVisible();
  await expect(page.locator('fieldset[data-type]:visible')).toHaveCount(1);

  await urlRadio.check();
  await expect(url).toHaveValue('ejemplo.com');
  await expect(page.getByTestId('payload')).toHaveText('https://ejemplo.com/');
});

test('un texto de 1001 caracteres avisa y sigue dibujando el QR', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'Texto' }).check();
  await page.locator('#f-texto-texto').fill('a'.repeat(1001));
  const warning = page.locator('#warn-texto-texto');
  await expect(warning).toBeVisible();
  await expect(warning).toHaveClass(/notice/);
  await expect(warning).toHaveText(
    'Textos de más de 1000 caracteres generan códigos densos y difíciles de leer.',
  );
  await expect(page.getByText('1001 / 2000')).toBeVisible();
  await expect(page.getByTestId('qr-preview').locator('svg')).toBeVisible({ timeout: 5000 });
});
