// Capturas de QRápido. Uso:
//   npm run capture -- og        → public/og/inicio.png y public/og/<slug>.png (1200×630)
//   npm run capture -- screens   → docs/screenshots/inicio-escritorio.png e inicio-movil.png
//                                  (requiere dist/: corre npm run build antes)
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { preview } from 'astro';
import config from '../astro.config.mjs';
import { QR_TYPES } from '../src/data/qr-types.ts';

const mode = process.argv[2];
if (mode !== 'og' && mode !== 'screens') {
  console.error('Uso: npm run capture -- og | npm run capture -- screens');
  process.exit(1);
}

const TAGLINE = 'Gratis · sin registro · sin caducidad';

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** CSS de Geist con cada url() sustituida por el archivo en base64. */
function embeddedGeist() {
  const dir = path.resolve('node_modules/@fontsource-variable/geist');
  const css = fs.readFileSync(path.join(dir, 'index.css'), 'utf8');
  return css.replace(/url\(([^)]+)\)/g, (_match, ref) => {
    const file = path.join(dir, ref.replace(/["']/g, ''));
    const data = fs.readFileSync(file).toString('base64');
    return `url(data:font/woff2;base64,${data})`;
  });
}

function ogHtml(fontCss, headline) {
  return `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<style>
${fontCss}
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; }
body {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 72px 80px;
  background: #dfdedb;
  color: #26251e;
  font-family: 'Geist Variable', sans-serif;
}
.glow {
  position: absolute;
  inset: -200px 0 auto;
  height: 520px;
  background: radial-gradient(ellipse 60% 70% at 50% 0%, rgba(36, 86, 214, 0.18), transparent 70%);
}
.top { position: relative; display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 16px; font-size: 40px; font-weight: 500; letter-spacing: -0.03em; }
.pill {
  padding: 10px 22px;
  border: 1px solid #6b6a64;
  border-radius: 999px;
  background: #d3d2ce;
  font-size: 24px;
  font-weight: 500;
}
h1 {
  position: relative;
  max-width: 920px;
  font-size: 84px;
  font-weight: 500;
  line-height: 1.02;
  letter-spacing: -0.045em;
}
.bar { position: relative; width: 120px; height: 10px; border-radius: 999px; background: #2456d6; }
</style>
</head>
<body>
  <div class="glow"></div>
  <div class="top">
    <div class="brand">
      <svg width="48" height="48" viewBox="0 0 32 32" aria-hidden="true">
        <path fill="#26251e" fill-rule="evenodd" d="M2 2h11v11H2zM5 5v5h5V5z"/>
        <path fill="#26251e" fill-rule="evenodd" d="M19 2h11v11H19zM22 5v5h5V5z"/>
        <path fill="#26251e" fill-rule="evenodd" d="M2 19h11v11H2zM5 22v5h5v-5z"/>
        <rect x="19" y="19" width="11" height="11" rx="2" fill="#2456d6"/>
      </svg>
      QRápido
    </div>
    <span class="pill">${escapeHtml(TAGLINE)}</span>
  </div>
  <h1>${escapeHtml(headline)}</h1>
  <div class="bar"></div>
</body>
</html>`;
}

async function captureOg(browser) {
  const outDir = path.resolve('public/og');
  fs.mkdirSync(outDir, { recursive: true });
  const fontCss = embeddedGeist();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const targets = [
    { file: 'inicio.png', headline: 'Generador de códigos QR gratis' },
    ...QR_TYPES.map((type) => ({ file: `${type.slug}.png`, headline: type.h1 })),
  ];
  for (const target of targets) {
    await page.setContent(ogHtml(fontCss, target.headline), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(outDir, target.file);
    await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
    console.log(`OG: ${path.relative(process.cwd(), out)}`);
  }
}

async function captureScreens(browser) {
  if (!fs.existsSync(path.resolve('dist'))) {
    console.error('No existe dist/. Ejecuta npm run build primero.');
    process.exitCode = 1;
    return;
  }
  const outDir = path.resolve('docs/screenshots');
  fs.mkdirSync(outDir, { recursive: true });
  const base = `${(config.base ?? '/').replace(/\/+$/, '')}/`;
  const server = await preview({ root: process.cwd(), server: { port: 4322 }, logLevel: 'error' });
  try {
    const shots = [
      { file: 'inicio-escritorio.png', viewport: { width: 1440, height: 900 } },
      { file: 'inicio-movil.png', viewport: { width: 390, height: 844 } },
    ];
    for (const shot of shots) {
      const page = await browser.newPage({ viewport: shot.viewport, reducedMotion: 'reduce' });
      await page.goto(`http://localhost:4322${base}`);
      await page.getByLabel('Dirección web', { exact: true }).fill('ejemplo.com');
      await page.locator('[data-testid="qr-preview"] svg').waitFor({ state: 'visible' });
      await page.evaluate(() => window.scrollTo(0, 0));
      const out = path.join(outDir, shot.file);
      await page.screenshot({ path: out });
      console.log(`Captura: ${path.relative(process.cwd(), out)}`);
      await page.close();
    }
  } finally {
    await server.stop();
  }
}

const browser = await chromium.launch();
try {
  if (mode === 'og') await captureOg(browser);
  else await captureScreens(browser);
} finally {
  await browser.close();
}
