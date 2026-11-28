// Puerta manual post-build (blueprint §20.1). Uso: npm run check:repo, con todos los pasos ya
// commiteados. Comprueba: una etiqueta git por cada `checkpoint` de tasks.json, que cada archivo
// que el blueprint llama "commiteado" esté en git y no lo ignore ningún patrón, que .gitignore
// entró en el commit raíz y que el árbol de trabajo está limpio.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const TASKS_FILE = 'blueprints/qrapido/tasks.json';
const COMMITTED = [
  '.gitignore',
  '.gitattributes',
  '.env.example',
  '.nvmrc',
  'package.json',
  'package-lock.json',
  'astro.config.mjs',
  'tsconfig.json',
  'biome.json',
  'vitest.config.ts',
  'playwright.config.ts',
  '.github/workflows/ci.yml',
  '.github/workflows/deploy.yml',
  'scripts/check-workflows.mjs',
  'scripts/seo-audit.mjs',
  'scripts/js-budget.mjs',
  'scripts/check-readme.mjs',
  'scripts/check-repo.mjs',
  'scripts/capture.mjs',
  'CLAUDE.md',
  'AGENTS.md',
  '.claude/settings.json',
  'README.md',
  'LICENSE',
  'public/og/inicio.png',
  'docs/screenshots/inicio-escritorio.png',
  'docs/screenshots/inicio-movil.png',
  TASKS_FILE,
];

const failures = [];
const git = (args) => spawnSync('git', args, { encoding: 'utf8' });

for (const file of COMMITTED) {
  const tracked = git(['ls-files', '--error-unmatch', file]);
  if (tracked.status !== 0) failures.push(`${file}: no está en git (salida ${tracked.status})`);
  const ignored = git(['check-ignore', '-q', '--no-index', file]);
  if (ignored.status !== 1) {
    failures.push(`${file}: check-ignore salió ${ignored.status}; se esperaba 1`);
  }
}

if (!fs.existsSync(TASKS_FILE)) {
  failures.push(`No existe ${TASKS_FILE}; no se pueden comprobar las etiquetas`);
} else {
  const tasks = JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
  for (const task of tasks) {
    const listed = git(['tag', '-l', task.checkpoint]).stdout.trim();
    if (listed !== task.checkpoint) failures.push(`Falta la etiqueta ${task.checkpoint}`);
  }
}

const added = git(['log', '--diff-filter=A', '--format=%H', '--', '.gitignore']).stdout.trim();
const firstAdd = added.split(/\r?\n/).at(-1);
const root = git(['rev-list', '--max-parents=0', 'HEAD']).stdout.trim().split(/\r?\n/)[0];
if (!firstAdd || firstAdd !== root) {
  failures.push('.gitignore no entró en el commit raíz que crea el Bootstrap de §10');
}

const status = git(['status', '--porcelain']).stdout.trim();
if (status !== '') failures.push(`El árbol de trabajo no está limpio:\n${status}`);

if (failures.length > 0) {
  console.error(`check:repo encontró ${failures.length} problema(s):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('check:repo OK');
