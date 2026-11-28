// Contrato del README de portafolio. Uso: npm run check:readme — sale 0 si el README tiene
// todas las secciones, cada imagen relativa existe y es PNG, y LICENSE es la licencia MIT.
import fs from 'node:fs';
import path from 'node:path';

const failures = [];
const REQUIRED_HEADINGS = [
  '## Demo en vivo',
  '## Capturas',
  '## Funciones',
  '## Privacidad',
  '## Stack',
  '## Desarrollo local',
  '## Despliegue',
  '## Licencia',
];
const REQUIRED_IMAGES = [
  'docs/screenshots/inicio-escritorio.png',
  'docs/screenshots/inicio-movil.png',
];

if (!fs.existsSync('README.md')) {
  console.error('Falta README.md en la raíz del proyecto.');
  process.exit(1);
}
const readme = fs.readFileSync('README.md', 'utf8');
const lines = readme.split(/\r?\n/).map((line) => line.trim());

if (!lines[0]?.startsWith('# QRápido')) failures.push('La primera línea debe ser "# QRápido…"');
for (const heading of REQUIRED_HEADINGS) {
  if (!lines.includes(heading)) failures.push(`Falta la sección "${heading}"`);
}

const images = [...readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1]);
for (const required of REQUIRED_IMAGES) {
  if (!images.includes(required)) failures.push(`El README no muestra ${required}`);
}
for (const image of images) {
  if (/^[a-z]+:/i.test(image)) continue;
  const file = path.resolve(image);
  if (!fs.existsSync(file)) {
    failures.push(`La imagen ${image} no existe`);
    continue;
  }
  const signature = fs.readFileSync(file).subarray(0, 8).toString('hex');
  if (signature !== '89504e470d0a1a0a') failures.push(`La imagen ${image} no es un PNG`);
}

for (const term of ['qr-code-styling', 'MIT']) {
  if (!readme.includes(term)) failures.push(`El README no menciona "${term}"`);
}

if (!fs.existsSync('LICENSE')) {
  failures.push('Falta el archivo LICENSE');
} else if (fs.readFileSync('LICENSE', 'utf8').split(/\r?\n/)[0].trim() !== 'MIT License') {
  failures.push('LICENSE debe empezar con la línea "MIT License"');
}

if (failures.length > 0) {
  console.error(`check:readme encontró ${failures.length} problema(s):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('check:readme OK');
