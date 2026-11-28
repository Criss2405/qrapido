// Contrato entre los workflows de GitHub Actions y el resto del proyecto.
// Uso: npm run check:workflows — sale 0 si todo cuadra, 1 con la lista de fallas.
// Es una verificación estructural por texto (Node no trae un parser de YAML):
// sin tabuladores, solo acciones fijadas en el blueprint §11, cada `npm run <x>` existe en
// package.json, y las variables SITE_URL/BASE_PATH llegan del paso configure-pages.
import fs from 'node:fs';

const failures = [];
const read = (file) => fs.readFileSync(file, 'utf8');

const ci = read('.github/workflows/ci.yml');
const deploy = read('.github/workflows/deploy.yml');
const pkg = JSON.parse(read('package.json'));
const nvmrc = read('.nvmrc').trim();
const astroConfig = read('astro.config.mjs');
const scripts = pkg.scripts ?? {};

const ALLOWED_ACTIONS = new Set([
  'actions/checkout@v7',
  'actions/setup-node@v7',
  'actions/configure-pages@v6',
  'withastro/action@v6',
  'actions/deploy-pages@v5',
]);

for (const [name, text] of [
  ['ci.yml', ci],
  ['deploy.yml', deploy],
]) {
  if (text.includes('\t')) {
    failures.push(`${name}: contiene tabuladores; YAML solo admite espacios`);
  }
  for (const match of text.matchAll(/^\s*(?:-\s*)?uses:\s*(\S+)\s*$/gm)) {
    if (!ALLOWED_ACTIONS.has(match[1])) {
      failures.push(`${name}: la acción ${match[1]} no está fijada en el blueprint §11`);
    }
  }
  for (const match of text.matchAll(/npm run ([\w:-]+)/g)) {
    if (!(match[1] in scripts)) {
      failures.push(`${name}: "npm run ${match[1]}" no existe en package.json`);
    }
  }
  if (/\bnpm test\b/.test(text) && !('test' in scripts)) {
    failures.push(`${name}: "npm test" no existe en package.json`);
  }
}

const deployRequired = [
  [/^\s*contents: read\s*$/m, 'permiso contents: read'],
  [/^\s*pages: write\s*$/m, 'permiso pages: write'],
  [/^\s*id-token: write\s*$/m, 'permiso id-token: write'],
  [/^\s*id: pages\s*$/m, 'paso configure-pages con id: pages'],
  [
    /SITE_URL: \$\{\{ steps\.pages\.outputs\.origin \}\}/,
    'SITE_URL desde steps.pages.outputs.origin',
  ],
  [
    /BASE_PATH: \$\{\{ steps\.pages\.outputs\.base_path \}\}/,
    'BASE_PATH desde steps.pages.outputs.base_path',
  ],
  [/^\s*PUBLIC_REPO_URL: /m, 'variable PUBLIC_REPO_URL'],
  [/^\s*PUBLIC_AUTHOR_NAME: /m, 'variable PUBLIC_AUTHOR_NAME'],
  [new RegExp(`^\\s*node-version: ${nvmrc}\\s*$`, 'm'), `node-version: ${nvmrc} (igual a .nvmrc)`],
  [/uses: actions\/deploy-pages@v5/, 'acción actions/deploy-pages@v5'],
];
for (const [pattern, label] of deployRequired) {
  if (!pattern.test(deploy)) failures.push(`deploy.yml: falta ${label}`);
}

const ciRequired = [
  [/^\s*run: npm ci\s*$/m, 'instalación con npm ci'],
  [/^\s*node-version-file: \.nvmrc\s*$/m, 'node-version-file: .nvmrc'],
  [/^\s*pull_request:\s*$/m, 'disparador pull_request'],
];
for (const [pattern, label] of ciRequired) {
  if (!pattern.test(ci)) failures.push(`ci.yml: falta ${label}`);
}

if (!/^\d+$/.test(nvmrc)) {
  failures.push(`.nvmrc debe contener solo la versión mayor; tiene "${nvmrc}"`);
}
if (!pkg.engines?.node) failures.push('package.json: falta engines.node');
for (const name of ['process.env.SITE_URL', 'process.env.BASE_PATH']) {
  if (!astroConfig.includes(name)) failures.push(`astro.config.mjs: no lee ${name}`);
}

if (fs.existsSync('src/data/site.ts')) {
  const site = read('src/data/site.ts');
  for (const name of ['PUBLIC_REPO_URL', 'PUBLIC_AUTHOR_NAME']) {
    if (!site.includes(name)) failures.push(`src/data/site.ts: no lee ${name}`);
  }
}

if (failures.length > 0) {
  console.error(`check:workflows encontró ${failures.length} problema(s):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('check:workflows OK — ci.yml y deploy.yml cumplen el contrato del blueprint.');
