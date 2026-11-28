// Presupuesto de JavaScript de la página de inicio.
// Uso: npm run audit:budget (después de npm run build). Sale 1 si el JS alcanzable desde
// dist/index.html, comprimido con gzip, supera 120 KB, o si no encuentra JS alguno.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import config from '../astro.config.mjs';

const BUDGET_BYTES = 120 * 1024;
const DIST = path.resolve('dist');
const baseSlash = `${(config.base ?? '/').replace(/\/+$/, '')}/`;
const indexFile = path.join(DIST, 'index.html');

if (!fs.existsSync(indexFile)) {
  console.error('No existe dist/index.html. Ejecuta npm run build primero.');
  process.exit(1);
}

const html = fs.readFileSync(indexFile, 'utf8');

function fileForSpecifier(specifier, fromFile) {
  const clean = specifier.split(/[?#]/)[0];
  if (/^[a-z][a-z0-9+.-]*:/i.test(clean) || clean.startsWith('//')) return null;
  if (clean.startsWith(baseSlash)) return path.join(DIST, clean.slice(baseSlash.length));
  if (clean.startsWith('/')) return path.join(DIST, clean.slice(1));
  return path.resolve(path.dirname(fromFile), clean);
}

const queue = [];
for (const match of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) {
  queue.push(fileForSpecifier(match[1], indexFile));
}
for (const match of html.matchAll(/<link\b[^>]*\brel="modulepreload"[^>]*\bhref="([^"]+)"/g)) {
  queue.push(fileForSpecifier(match[1], indexFile));
}

let inlineBytes = 0;
for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
  const attributes = match[1];
  if (/\bsrc=/.test(attributes) || /application\/ld\+json/.test(attributes)) continue;
  if (match[2].trim() === '') continue;
  inlineBytes += zlib.gzipSync(match[2]).length;
}

const sizes = new Map();
while (queue.length > 0) {
  const file = queue.shift();
  if (!file || sizes.has(file)) continue;
  if (!fs.existsSync(file)) {
    console.error(`Script referenciado que no existe en dist/: ${file}`);
    process.exit(1);
  }
  const code = fs.readFileSync(file, 'utf8');
  sizes.set(file, zlib.gzipSync(code).length);
  for (const match of code.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*["']([^"']+?\.js)["']/g)) {
    queue.push(fileForSpecifier(match[1], file));
  }
}

if (sizes.size === 0 && inlineBytes === 0) {
  console.error('No se encontró JavaScript en dist/index.html; el generador lo necesita.');
  process.exit(1);
}

let total = inlineBytes;
for (const [file, bytes] of sizes) {
  total += bytes;
  console.log(`${(bytes / 1024).toFixed(1).padStart(8)} KB gz  ${path.relative(DIST, file)}`);
}
if (inlineBytes > 0) console.log(`${(inlineBytes / 1024).toFixed(1).padStart(8)} KB gz  (inline)`);
console.log(`Total: ${(total / 1024).toFixed(1)} KB gz (límite ${BUDGET_BYTES / 1024} KB gz)`);

if (total > BUDGET_BYTES) {
  console.error('audit:budget FALLÓ — el JavaScript de / supera el presupuesto.');
  process.exit(1);
}
console.log('audit:budget OK');
