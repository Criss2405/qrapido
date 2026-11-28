// Auditoría SEO sobre dist/. Uso: npm run audit:seo (después de npm run build, en la misma
// terminal: site y base se leen de astro.config.mjs, la misma fuente que usó el build).
// Comprueba por página: lang, un solo <title> y un solo <h1>, descripción, canonical, Open Graph
// con imagen PNG de 1200×630 existente, JSON-LD válido y que cada enlace interno exista en dist/.
// Comprueba en el sitio: robots.txt → sitemap existente, sitemap = canonicals, llms.txt completo.
import fs from 'node:fs';
import path from 'node:path';
import config from '../astro.config.mjs';
import { QR_TYPES } from '../src/data/qr-types.ts';

const DIST = path.resolve('dist');
const site = new URL(config.site);
const baseSlash = `${(config.base ?? '/').replace(/\/+$/, '')}/`;
const homeUrl = new URL(baseSlash, site).href;
const failures = [];

const fail = (message) => failures.push(message);
const length = (text) => [...text].length;

function decode(value) {
  return value
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

function attributes(source) {
  const result = {};
  for (const match of source.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)) {
    result[match[1].toLowerCase()] = decode(match[2]);
  }
  return result;
}

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => attributes(m[0]));
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function pageUrlFor(rel) {
  if (rel === 'index.html') return homeUrl;
  if (rel.endsWith('/index.html')) {
    return new URL(rel.slice(0, -'index.html'.length), homeUrl).href;
  }
  return new URL(rel, homeUrl).href;
}

function distFileFor(urlString) {
  const target = new URL(urlString);
  if (target.origin !== site.origin || !target.pathname.startsWith(baseSlash)) return null;
  const rel = decodeURIComponent(target.pathname.slice(baseSlash.length));
  if (rel === '' || rel.endsWith('/')) return path.join(DIST, rel, 'index.html');
  return path.join(DIST, rel);
}

function pngSize(file) {
  const buffer = fs.readFileSync(file);
  if (buffer.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

if (!fs.existsSync(DIST)) {
  console.error('No existe dist/. Ejecuta npm run build primero.');
  process.exit(1);
}

const htmlFiles = walk(DIST)
  .filter((file) => file.endsWith('.html'))
  .map((file) => path.relative(DIST, file).split(path.sep).join('/'));

const expectedPages = ['index.html', '404.html', ...QR_TYPES.map((t) => `${t.slug}/index.html`)];
for (const rel of expectedPages) {
  if (!htmlFiles.includes(rel)) fail(`Falta la página ${rel} en dist/`);
}

const titles = new Map();
const descriptions = new Map();
const canonicals = new Set();

for (const rel of htmlFiles) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  const pageUrl = pageUrlFor(rel);
  const is404 = rel === '404.html';
  const metas = tags(html, 'meta');
  const links = tags(html, 'link');
  const meta = (key, value) => (metas.find((m) => m[key] === value)?.content ?? '').trim();

  if (!/<html\b[^>]*\blang="es-MX"/.test(html)) fail(`${rel}: falta <html lang="es-MX">`);

  const titleMatches = [...html.matchAll(/<title>([\s\S]*?)<\/title>/g)];
  if (titleMatches.length !== 1) fail(`${rel}: tiene ${titleMatches.length} <title>; debe tener 1`);
  const title = decode(titleMatches[0]?.[1] ?? '').trim();

  const h1Count = (html.match(/<h1\b/g) ?? []).length;
  if (h1Count !== 1) fail(`${rel}: tiene ${h1Count} <h1>; debe tener exactamente 1`);

  const description = meta('name', 'description');

  if (is404) {
    if (!meta('name', 'robots').includes('noindex')) fail('404.html: falta robots noindex');
  } else {
    if (length(title) < 10 || length(title) > 60) fail(`${rel}: título de ${length(title)} car.`);
    if (length(description) < 50 || length(description) > 160) {
      fail(`${rel}: descripción de ${length(description)} caracteres (debe ser 50–160)`);
    }
    if (titles.has(title)) fail(`${rel}: título duplicado con ${titles.get(title)}`);
    if (descriptions.has(description)) {
      fail(`${rel}: descripción duplicada con ${descriptions.get(description)}`);
    }
    titles.set(title, rel);
    descriptions.set(description, rel);

    const canonical = links.filter((l) => (l.rel ?? '').split(/\s+/).includes('canonical'));
    if (canonical.length !== 1) fail(`${rel}: tiene ${canonical.length} canonical; debe tener 1`);
    else if (canonical[0].href !== pageUrl) {
      fail(`${rel}: canonical ${canonical[0].href} ≠ ${pageUrl}`);
    }
    canonicals.add(pageUrl);

    for (const property of ['og:title', 'og:description']) {
      if (meta('property', property) === '') fail(`${rel}: falta ${property}`);
    }
    if (meta('property', 'og:url') !== pageUrl) fail(`${rel}: og:url ≠ ${pageUrl}`);
    const ogImage = meta('property', 'og:image');
    const ogFile = ogImage === '' ? null : distFileFor(ogImage);
    if (!ogFile || !fs.existsSync(ogFile)) {
      fail(`${rel}: og:image "${ogImage}" no existe en dist/`);
    } else {
      const size = pngSize(ogFile);
      if (!(size && size.width === 1200 && size.height === 630)) {
        fail(`${rel}: og:image debe ser un PNG de 1200×630`);
      }
    }
  }

  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (attributes(match[1]).type !== 'application/ld+json') continue;
    try {
      JSON.parse(match[2]);
    } catch {
      fail(`${rel}: un bloque JSON-LD no es JSON válido`);
    }
  }

  for (const anchor of tags(html, 'a')) {
    const href = anchor.href;
    if (!href || href.startsWith('#') || /^(mailto|tel):/i.test(href)) continue;
    const target = new URL(href, pageUrl);
    if (target.protocol !== 'http:' && target.protocol !== 'https:') {
      fail(`${rel}: enlace con esquema no permitido: ${href}`);
      continue;
    }
    if (target.origin !== site.origin) continue;
    if (!target.pathname.startsWith(baseSlash)) {
      fail(`${rel}: el enlace ${href} sale de la base ${baseSlash}`);
      continue;
    }
    const file = distFileFor(target.href);
    if (!file || !fs.existsSync(file)) fail(`${rel}: el enlace ${href} no existe en dist/`);
  }
}

const robotsFile = path.join(DIST, 'robots.txt');
if (!fs.existsSync(robotsFile)) {
  fail('Falta robots.txt en dist/');
} else {
  const sitemapLine = fs.readFileSync(robotsFile, 'utf8').match(/^Sitemap:\s*(\S+)\s*$/m);
  if (!sitemapLine) {
    fail('robots.txt no declara una línea Sitemap:');
  } else {
    const file = distFileFor(sitemapLine[1]);
    if (!file || !fs.existsSync(file)) fail(`robots.txt apunta a ${sitemapLine[1]}, que no existe`);
  }
}

const sitemapFiles = fs.readdirSync(DIST).filter((name) => /^sitemap.*\.xml$/.test(name));
if (sitemapFiles.length === 0) fail('No hay archivos sitemap*.xml en dist/');
const locations = new Set();
for (const name of sitemapFiles) {
  const xml = fs.readFileSync(path.join(DIST, name), 'utf8');
  if (/<sitemapindex\b/.test(xml)) continue;
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    locations.add(decode(match[1].trim()));
  }
}
for (const url of canonicals) {
  if (!locations.has(url)) fail(`El sitemap no incluye ${url}`);
}
for (const url of locations) {
  if (!canonicals.has(url)) fail(`El sitemap incluye ${url}, que no es una página indexable`);
}

const llmsFile = path.join(DIST, 'llms.txt');
if (!fs.existsSync(llmsFile)) {
  fail('Falta llms.txt en dist/');
} else {
  const text = fs.readFileSync(llmsFile, 'utf8');
  const urls = new Set([...text.matchAll(/https?:\/\/[^\s)<>]+/g)].map((m) => m[0]));
  for (const url of canonicals) {
    if (!urls.has(url)) fail(`llms.txt no menciona ${url}`);
  }
  for (const url of urls) {
    if (new URL(url).origin !== site.origin) continue;
    const file = distFileFor(url);
    if (!file || !fs.existsSync(file)) fail(`llms.txt enlaza ${url}, que no existe en dist/`);
  }
}

if (failures.length > 0) {
  console.error(`audit:seo encontró ${failures.length} problema(s):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`audit:seo OK — ${htmlFiles.length} páginas HTML auditadas bajo ${homeUrl}`);
