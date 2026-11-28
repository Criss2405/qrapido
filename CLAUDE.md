# QRápido

Generador web gratuito de códigos QR (URL, WiFi, WhatsApp, texto, correo, vCard, ubicación) que
corre 100% en el navegador y se publica como sitio estático en GitHub Pages bajo `/qrapido/`.

## Comandos

Ejecútalos desde la raíz del proyecto, `C:/Users/Christian/Desktop/paginas/qrapido/`, con la
herramienta Bash (Git Bash en Windows).

| Tarea | Comando |
|---|---|
| Instalar | `npm install --no-audit --no-fund` · en CI: `npm ci` |
| Navegador de pruebas | `npx playwright install chromium` |
| Servidor de desarrollo | `npm run dev` — http://localhost:4321/qrapido/ |
| Build | `npm run build` → `dist/` |
| Vista previa del build | `npm run preview` — http://localhost:4321/qrapido/ |
| Tipos (Astro + TS) | `npm run check` |
| Lint + formato (verificar) | `npm run lint` |
| Formatear y autocorregir | `npm run format` |
| Pruebas unitarias | `npm test` · un archivo: `npm test -- src/lib/payloads/basic.test.ts` |
| E2E (build + preview automáticos) | `npm run e2e` · un archivo: `npm run e2e -- e2e/forms.spec.ts` |
| Imágenes OG / capturas README | `npm run capture -- og` · `npm run capture -- screens` |
| Auditoría SEO sobre `dist/` | `npm run audit:seo` |
| Presupuesto de JS de `/` | `npm run audit:budget` |
| Contrato de workflows | `npm run check:workflows` |
| Contrato del README | `npm run check:readme` |
| Puerta post-build del repo | `npm run check:repo` |
| Todo lo de CI en local | `npm run ci` |

**Flujo de cada tarea:** escribe los archivos → `npm run format` → los comandos `verify` de la
tarea en `tasks.json` → commit y etiqueta. El formato va siempre antes del lint.

**Gate:** `npm run lint && npm run check && npm test` pasa antes de marcar cualquier tarea como
hecha. En E1-T1 todavía no hay pruebas unitarias; `npm test` aplica desde E1-T2.

Runtime fijado en `.nvmrc` (Node 24). Las versiones de dependencias viven en `package-lock.json`:
léelas ahí, nunca las adivines. El orden de construcción está en
`blueprints/qrapido/tasks.json` y `blueprints/qrapido/epics/`.

## Stack

Astro 7 (salida estática) · TypeScript 6 · CSS plano con custom properties · scripts vanilla
en `<script>` de Astro · `qr-code-styling` detrás de un adaptador · Biome · Vitest · Playwright
+ axe · fuentes Geist autoalojadas · GitHub Pages vía GitHub Actions · npm.

## Arquitectura

**Recorrido de una interacción.** El navegador carga el HTML estático de `dist/` →
`src/components/generator/Generator.astro` (marcado del formulario, renderizado en build) → su
`<script>` arranca `generator-client.ts` → cada cambio de campo pasa por
`src/lib/payloads/encode.ts` (`encodePayload`) → `src/lib/scannability.ts` evalúa avisos →
`src/lib/qr-renderer.ts` dibuja el SVG con `qr-code-styling` → `export.ts` produce PNG/SVG con
`getRawData` y un enlace `blob:`. Nada se envía a ningún servidor.

**Fronteras.**

| Capa | Puede importar de | Nunca |
|---|---|---|
| `src/pages/**`, `src/layouts/**` | `components`, `data`, `lib` (puro) | `qr-code-styling`, `qr-renderer.ts` en frontmatter |
| `src/components/**/*.astro` | `data`, `lib` (puro) | `qr-code-styling` fuera de `<script>` |
| `src/components/generator/*.ts` | `lib/**`, `data/**` | `fetch`, `localStorage`, `innerHTML` con texto del usuario |
| `src/lib/qr-renderer.ts` | `qr-code-styling`, `lib/style-options.ts` | nada de `components/` |
| `src/lib/payloads/**`, `scannability.ts`, `style-options.ts` | otros módulos puros de `lib/`, `data/qr-types.ts` | DOM, `import.meta.env` |
| `src/data/qr-types.ts` | nada | cualquier import en tiempo de ejecución (lo carga Node directo) |

**Dónde vive cada cosa.**

| Tema | Fuente única |
|---|---|
| Tipos de QR y textos SEO | `src/data/qr-types.ts` (`QR_TYPE_IDS`, `QR_TYPES`) |
| Navegación y datos del sitio | `src/data/site.ts` (`NAV`, `SITE_NAME`, `REPO_URL`, `AUTHOR_NAME`) |
| Rutas con base | `src/lib/paths.ts` (`url()`, `joinBase()`) |
| Formatos de payload | `src/lib/payloads/*.ts` |
| Estilo por defecto y ECC | `src/lib/style-options.ts` (`DEFAULT_STYLE`, `resolveEcc`) |
| Tokens de diseño | `src/styles/tokens.css` |
| `site` y `base` | `astro.config.mjs` (lee `SITE_URL` y `BASE_PATH`) |

## Reglas de código

1. Un componente por archivo, máximo 250 líneas.
2. Importaciones relativas con extensión `.ts` y `import type` para tipos; sin alias `@/`, sin
   archivos barril. (Matriz de resolución: blueprint §19.6.)
3. Todo enlace interno y asset de `public/` pasa por `url()`; nunca `href="/…"` literal.
4. Codificadores puros con firma `(input) => EncodeResult`; nunca lanzan por entrada inválida.
5. `qr-code-styling` se importa solo en `src/lib/qr-renderer.ts`.
6. Texto del usuario en el DOM solo con `textContent`.
7. Toda regla de contraste y movimiento de `.claude/rules/styling.md` se cumple.
8. Ninguna dependencia nueva sin justificarla en el mensaje del commit.

## Sistema de diseño

Tokens definidos una vez en `src/styles/tokens.css`; los componentes solo usan `var(--…)`.

| Rol | Token | Valor | Uso |
|---|---|---|---|
| Fondo | `--background` | `#dfdedb` | Página |
| Superficie | `--surface` | `#d3d2ce` | Tarjetas, marco del generador, píldoras |
| Lienzo | `--canvas` | `#ffffff` | Tarjeta del QR, avisos, campos |
| Texto | `--fg` | `#26251e` | Texto base (11.43:1 sobre fondo) |
| Texto atenuado | `--fg-muted` | `#57564e` | Lead, ayudas (5.48:1 fondo · 4.88:1 superficie) |
| Primario | `--primary` | `#2456d6` | Botón principal, enlaces sobre fondo, foco |
| Primario hover | `--primary-hover` | `#1c47b8` | Hover del botón principal |
| Texto sobre primario | `--primary-fg` | `#ffffff` | 6.22:1 |
| Borde decorativo | `--border` | `#c4c3be` | Divisores |
| Borde de control | `--border-strong` | `#6b6a64` | Campos y controles (≥ 3:1) |
| Error | `--destructive` | `#b42318` | Solo sobre fondo o lienzo |
| Advertencia | `--warning` | `#b54708` | Solo sobre lienzo |
| Éxito | `--success` | `#067647` | Solo sobre lienzo |
| Pie oscuro | `--footer-bg` / `--footer-fg` / `--footer-muted` | `#26251e` / `#dfdedb` / `#a8a7a0` | Pie |
| Foco en oscuro | `--focus-on-dark` | `#8fb0ff` | Anillo de foco en el pie |

- **Tipo:** Geist Variable (display 500 con tracking −0.045em, texto 400, botones y etiquetas
  500) y Geist Mono Variable para el payload; mayúscula solo inicial.
- **Escala:** 12 / 14 / 16 / 20 / 24 / 32 / 40 px; display `clamp(2.25rem, 1.5rem + 3vw, 4rem)`.
- **Espaciado:** base 4 px — 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- **Radio:** 10 px tarjetas, 8 px campos, 999 px botones píldora.
- **Elevación:** `--shadow-frame` en el marco del generador, `--shadow-lift` al levantar tarjeta.
- **Movimiento:** 150 ms hover y cross-fade del QR, 500 ms entrada del hero (escalonado 60 ms),
  `cubic-bezier(0.16, 1, 0.3, 1)`; solo `transform`/`opacity`; `prefers-reduced-motion` lo apaga.
- **Layout:** `.wrap` máx. 1280 px con márgenes 24 / 40 / 80 px; mobile-first; cortes 768,
  1024, 1280 px; objetivos táctiles ≥ 44 px.

## Entorno

| Variable | Requerida | La usa | Origen |
|---|---|---|---|
| `SITE_URL` | no (por defecto `http://localhost:4321`) | `astro.config.mjs` | `deploy.yml` ← `steps.pages.outputs.origin` |
| `BASE_PATH` | no (por defecto `/qrapido`) | `astro.config.mjs` | `deploy.yml` ← `steps.pages.outputs.base_path` |
| `PUBLIC_REPO_URL` | no (por defecto `https://github.com/`) | `src/data/site.ts` | `deploy.yml` ← `github.server_url/github.repository` |
| `PUBLIC_AUTHOR_NAME` | no (por defecto `QRápido`) | `src/data/site.ts` | `deploy.yml` ← `github.repository_owner` |

`.env.example` está commiteado y documenta las cuatro. Ningún `.env` con valores se commitea.

## Reglas por área

Lee el archivo correspondiente antes de editar esa zona:

| Archivo | Aplica a |
|---|---|
| `.claude/rules/payloads.md` | `src/lib/payloads/**`, `style-options.ts`, `scannability.ts`, `qr-types.ts` |
| `.claude/rules/astro-components.md` | `src/pages/**`, `src/layouts/**`, `src/components/**/*.astro` |
| `.claude/rules/client-scripts.md` | `src/components/generator/**`, `qr-renderer.ts`, scripts de cliente |
| `.claude/rules/styling.md` | `src/styles/**`, componentes y layouts |
| `.claude/rules/e2e.md` | `e2e/**`, `playwright.config.ts` |

## No negociable

1. Nada sale del navegador: sin `fetch`, sin analítica, sin cookies, sin almacenamiento.
2. Ningún Non-Goal del blueprint §1 se construye, aunque parezca pequeño.
3. Nunca escribas a mano el número de tipos de QR; deriva de `QR_TYPES.length`.
4. Nunca commitees secretos, `.env`, `dist/` ni `node_modules/`.
5. Nunca edites un comando `verify` ni marques una tarea hecha con un comando en rojo.
6. Cada tarea termina con su commit y su etiqueta `checkpoint` exacta de `tasks.json`.
