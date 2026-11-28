# Epic 01: Cimientos — toolchain, layout y codificadores puros

> Al terminar existe un sitio Astro que compila, pasa lint y tipos, se sirve bajo `/qrapido/` con
> los tokens del diseño, tiene layout con SEO y menús accesibles, y contiene los siete
> codificadores de payload probados con cadenas exactas.

| | |
|---|---|
| **Epic id** | `01-cimientos` |
| **Tasks** | `E1-T1` … `E1-T6` |
| **Depends on** | nada — empieza aquí (después del Bootstrap de `blueprint.md` §10) |
| **Unlocks** | `02-generador`, `03-sitio-y-lanzamiento` |
| **Parallel with** | `E2-T1` (estilo y legibilidad) solo depende de `E1-T1` y no comparte archivos con `E1-T2`…`E1-T6` |

No necesitas ningún otro archivo para completar esta épica. Todo lo de abajo se repite aquí a
propósito.

---

## Stack

Astro 7 (salida estática) · TypeScript 6 · CSS plano con custom properties · scripts vanilla en
`<script>` de Astro · `qr-code-styling` (solo vía `src/lib/qr-renderer.ts`, épica 02) · sin base de
datos · sin auth · GitHub Pages. Gestor de paquetes: `npm`. Runtime fijado en `.nvmrc` (24). Las
versiones de dependencias están en `package-lock.json`: léelas ahí, nunca adivines una.

Todos los comandos se corren desde la raíz del proyecto, `C:/Users/Christian/Desktop/paginas/qrapido/`
(el bundle vive en `C:/Users/Christian/Desktop/paginas/qrapido/blueprints/qrapido/`), en Git Bash,
con la herramienta Bash. En cada tarea: escribe los archivos → `npm run format` → `Verify` →
`Checkpoint`.

| Task | Command |
|---|---|
| Dev | `npm run dev` — http://localhost:4321/qrapido/ |
| Typecheck | `npm run check` |
| Lint | `npm run lint` · autocorregir: `npm run format` |
| Test (one file) | `npm test -- <ruta>` |
| E2E (one file) | `npm run e2e -- <ruta>` (construye y sirve el build en :4321/qrapido/ solo) |
| Contrato de workflows | `npm run check:workflows` |
| Servicios locales | ninguno — no hay base de datos ni servicios |

**Gate:** `npm run lint && npm run check && npm test` pasa antes de marcar cualquier tarea como
hecha. En E1-T1 todavía no hay pruebas unitarias; `npm test` aplica desde E1-T2 (el gate de
E1-T1 es su bloque `Verify`).

Antes de `E1-T1`, el Bootstrap de `blueprint.md` §10 ya comprobó la raíz (línea 0) y copió `blueprints/qrapido/workspace/` a la
raíz (con `node -e "process.getBuiltinModule('node:fs').cpSync('blueprints/qrapido/workspace', '.', { recursive: true, force: false, errorOnExist: false })"`,
que nunca sobrescribe), creó el repo y el commit raíz, corrió `npm install --no-audit --no-fund` y
`npx playwright install chromium`. Por eso `package.json`, `astro.config.mjs`, `tsconfig.json`,
`biome.json`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `.gitattributes`, `.nvmrc`,
los workflows y `scripts/*.mjs` ya existen: no los escribes, y no los reescribes.

## Directory subtree

```
src/
  styles/
    tokens.css            # NUEVO (E1-T1) — único archivo con hex y valores literales
    global.css            # NUEVO (E1-T1) — reset, base, .wrap, foco, .notice, movimiento reducido
  pages/
    index.astro           # NUEVO (E1-T1), editado en E1-T3
  layouts/
    BaseLayout.astro      # NUEVO (E1-T3)
  components/layout/
    SiteHeader.astro      # NUEVO (E1-T3)
    SiteFooter.astro      # NUEVO (E1-T3)
  lib/
    paths.ts              # NUEVO (E1-T2)
    paths.test.ts         # NUEVO (E1-T2)
    payloads/
      result.ts           # NUEVO (E1-T4)
      url.ts texto.ts email.ts basic.test.ts                 # NUEVOS (E1-T4)
      whatsapp.ts wifi.ts vcard.ts structured.test.ts        # NUEVOS (E1-T5)
      ubicacion.ts maps-link.ts location.test.ts             # NUEVOS (E1-T6)
      encode.ts encode.test.ts                               # NUEVOS (E1-T6)
  data/
    qr-types.ts           # NUEVO (E1-T2) — id, slug, label, navLabel (la épica 03 lo amplía)
    site.ts               # NUEVO (E1-T2)
    site.test.ts          # NUEVO (E1-T2)
public/
  favicon.svg             # NUEVO (E1-T1)
e2e/
  smoke.spec.ts           # NUEVO (E1-T1)
  layout.spec.ts          # NUEVO (E1-T3)
astro.config.mjs, package.json, tsconfig.json, biome.json, vitest.config.ts,
playwright.config.ts, scripts/*.mjs, .github/workflows/*.yml   # existen, solo lectura
```

Todo lo que está fuera de este subárbol queda fuera de alcance. Si una tarea parece exigir editar
otro archivo, detente y repórtalo: la frontera de la épica está mal.

## Data model touched here

| Entity | Fields this epic adds or reads | Notes |
|---|---|---|
| `QrTypeRecord` (`src/data/qr-types.ts`) | `id`, `slug`, `label`, `navLabel` | `QR_TYPE_IDS = ['url', 'wifi', 'whatsapp', 'texto', 'email', 'vcard', 'ubicacion'] as const`; `slug` = `qr-<id>`; sin imports en tiempo de ejecución |
| `NavItem` (`src/data/site.ts`) | `label`, `href`, `external?`, `children?` | Fuente única de encabezado y pie |
| `EncodeResult` (`src/lib/payloads/result.ts`) | `{ ok: true; value; warnings? } \| { ok: false; errors }` | `FieldErrors = Record<string, string>`; claves = `name` de los campos |
| `PayloadInputs` (`src/lib/payloads/encode.ts`) | una entrada por tipo | Valores iniciales en `EMPTY_INPUTS` |

Valores fijos de `QR_TYPES` en esta épica:

| `id` | `slug` | `label` | `navLabel` |
|---|---|---|---|
| `url` | `qr-url` | Enlace (URL) | QR de URL |
| `wifi` | `qr-wifi` | WiFi | QR de WiFi |
| `whatsapp` | `qr-whatsapp` | WhatsApp | QR de WhatsApp |
| `texto` | `qr-texto` | Texto | QR de texto |
| `email` | `qr-email` | Correo | QR de correo |
| `vcard` | `qr-vcard` | Contacto (vCard) | QR de contacto (vCard) |
| `ubicacion` | `qr-ubicacion` | Ubicación | QR de ubicación |

Entradas por tipo (`PayloadInputs`): `url { url }` · `wifi { ssid, password, security: 'WPA' |
'WEP' | 'nopass', hidden: boolean }` · `whatsapp { countryCode, phone, message }` · `texto { texto }`
· `email { to, subject, body }` · `vcard { nombre, apellido, organizacion, puesto, telefono, email,
sitio, calle, ciudad, estado, cp, pais }` · `ubicacion { lat, lng, format: 'maps' | 'geo' }`.
`EMPTY_INPUTS`: todo vacío salvo `whatsapp.countryCode = '52'`, `wifi.security = 'WPA'`,
`wifi.hidden = false`, `ubicacion.format = 'maps'`.

**Formatos exactos** (los que prueban `E1-T4`…`E1-T6`):

- **url:** `trim`; sin esquema (`^[a-z][a-z0-9+.-]*:`) → antepone `https://`; `new URL`; solo
  `http:`/`https:` (`Solo se permiten enlaces http o https.`); host con punto o `localhost` (`Esa
  dirección no parece válida.`); vacío: `Escribe una dirección web.`; valor = `URL.href`.
- **texto:** tal cual; vacío tras `trim`: `Escribe el texto que quieres codificar.`; > 1000
  caracteres (puntos de código) → `ok` con `warnings.texto` = `Textos de más de 1000 caracteres
  generan códigos densos y difíciles de leer.`; > 2000 → `El texto supera 2000 caracteres.`
- **email:** `mailto:<dirección>` + `?subject=…&body=…` con `encodeURIComponent`, solo los no
  vacíos tras `trim`, en ese orden; dirección `^[^\s@]+@[^\s@]+\.[^\s@]+$`, si no: `Escribe un correo
  válido, por ejemplo nombre@dominio.mx.`
- **whatsapp:** quita no-dígitos de teléfono y clave (clave vacía → `52`); 10 dígitos → antepone la
  clave; total 8–15 dígitos (`El número debe tener entre 8 y 15 dígitos, incluida la clave de
  país.`; vacío: `Escribe un número de WhatsApp.`); `https://wa.me/<dígitos>` +
  `?text=<encodeURIComponent(mensaje)>` solo si el mensaje no está vacío tras `trim`.
- **wifi:** `WIFI:T:<T>;S:<ssid>;P:<password>;H:<true|false>;;`; en S y P, reemplazo único
  `/([\\;,:"])/g` → `\\$1`; `nopass` omite `P:`; SSID 1–32 caracteres (`Escribe el nombre de la red
  (SSID).` / `El nombre de la red admite hasta 32 caracteres.`); con WPA/WEP la contraseña no vacía
  (`Escribe la contraseña de la red o elige "Sin contraseña".`).
- **vcard:** líneas `BEGIN:VCARD`, `VERSION:3.0`, `N:<apellido>;<nombre>;;;`, `FN:<nombre
  apellido>`, `ORG:`, `TITLE:`, `TEL;TYPE=CELL:`, `EMAIL:`, `URL:`,
  `ADR;TYPE=WORK:;;<calle>;<ciudad>;<estado>;<cp>;<país>`, `END:VCARD`, unidas con `\r\n`, sin CRLF
  final; se omite toda línea con valor vacío (ADR solo si todo el domicilio está vacío); en cada
  valor `\`→`\\`, `,`→`\,`, `;`→`\;`, salto de línea→`\n`; `nombre` vacío: `Escribe al menos el
  nombre.`
- **ubicacion:** `lat`/`lng` con `^-?\d{1,3}(\.\d{1,6})?$`, rangos −90..90 y −180..180 (`La
  latitud debe estar entre -90 y 90, con hasta 6 decimales.` / `La longitud debe estar entre -180 y
  180, con hasta 6 decimales.`); `maps` → `https://www.google.com/maps/search/?api=1&query=<lat>,<lng>`;
  `geo` → `geo:<lat>,<lng>`; usa las cadenas tal como se escribieron.
- **parseMapsLink:** en orden `!3d<lat>!4d<lng>`, `@<lat>,<lng>`, `[?&]q=`, `[?&]query=`, `[?&]ll=`
  (acepta `,` o `%2C`); más de 6 decimales → `toFixed(6)`; `maps.app.goo.gl` o `goo.gl/maps` →
  `Los enlaces cortos (maps.app.goo.gl) no se pueden leer sin conexión. Ábrelo en tu navegador y
  copia el enlace completo de la barra de direcciones.`; sin coincidencia o fuera de rango → `No
  encontramos coordenadas en ese enlace.`

## Contracts

**Consumed** — ya existe, no lo reconstruyas:

| From | Interface | Guarantee |
|---|---|---|
| Bootstrap (workspace) | `astro.config.mjs` | `site` = `SITE_URL` o `http://localhost:4321`; `base` = `BASE_PATH` o `/qrapido`; `trailingSlash: 'always'` |
| Bootstrap (workspace) | `playwright.config.ts` | `baseURL` `http://localhost:4321/qrapido/`; levanta `npm run build && npm run preview -- --port 4321` |
| Bootstrap (workspace) | `scripts/check-workflows.mjs` | Sale 0 si los workflows cuadran con `package.json`, `.nvmrc`, `astro.config.mjs` y, si existe, `src/data/site.ts` |

**Produced** — las épicas siguientes dependen de estas firmas exactas:

| Export | Signature | Used by |
|---|---|---|
| `src/lib/paths.ts` → `joinBase` | `(base: string, path: string) => string` | `url()` |
| `src/lib/paths.ts` → `url` | `(path?: string) => string` | todo componente (02, 03) |
| `src/data/qr-types.ts` → `QR_TYPE_IDS`, `QrTypeId`, `QR_TYPES`, `QrTypeRecord` | constantes y tipos de arriba | 02, 03, `scripts/seo-audit.mjs`, e2e |
| `src/data/site.ts` → `SITE_NAME`, `SITE_TAGLINE`, `REPO_URL`, `AUTHOR_NAME`, `NAV` | ver E1-T2 | 03 |
| `src/layouts/BaseLayout.astro` | props `title`, `description`, `path`, `ogImage = 'og/inicio.png'`, `noindex = false` | 02, 03 (la 03 agrega `jsonLd`) |
| `src/lib/payloads/result.ts` → `EncodeResult`, `FieldErrors`, `ok`, `fail` | ver Data model | 02 |
| `src/lib/payloads/encode.ts` → `encodePayload`, `EMPTY_INPUTS`, `PayloadInputs` y los tipos de entrada | `<T extends QrTypeId>(type: T, input: PayloadInputs[T]) => EncodeResult` | 02 |
| `src/lib/payloads/maps-link.ts` → `parseMapsLink` | `(text: string) => { ok: true; lat: string; lng: string } \| { ok: false; error: string }` | 02 |

## Conventions that bite in this area

- **Importaciones con `.ts`:** `import { ok } from './result.ts'`, `import type { QrTypeId } from
  '../../data/qr-types.ts'`. Sin alias `@/`, sin barriles. `tsconfig.json` ya trae
  `allowImportingTsExtensions`, `verbatimModuleSyntax` y `erasableSyntaxOnly`.
- **`src/data/qr-types.ts` no importa nada en tiempo de ejecución** y no usa `enum`: Node lo carga
  directo desde `scripts/seo-audit.mjs`.
- **Módulos puros:** nada de DOM ni `import.meta.env` en `src/lib/payloads/**`.
- **Todo enlace interno con `url()`**, salvo anclas de la misma página (`href="#contenido"`).
- **E2E con rutas relativas sin `/` inicial:** `page.goto('./')`. Un `goto('/')` sale de la base.
- **Conteos desde los datos:** usa `QR_TYPES.length` en pruebas; nunca escribas 7 a mano.
- **Barras invertidas en pruebas:** `String.raw` para los esperados de WiFi y vCard.
- **Biome prohíbe `.skip` y `.only`** (`noSkippedTests`, `noFocusedTests` en error).

Reglas completas: `CLAUDE.md`. Reglas por área: `.claude/rules/payloads.md`,
`.claude/rules/astro-components.md`, `.claude/rules/styling.md`, `.claude/rules/e2e.md`. Todas
están en la raíz del proyecto desde el Bootstrap.

---

## Tasks

Mismo orden que `tasks.json`. Ese orden es el orden de construcción: trabaja de arriba abajo.

### `E1-T1` — Serve the token skeleton under /qrapido/

**Depends on:** nothing · **Priority:** p0 — metadato para recortes de alcance, no un orden

Orden: escribe los cinco archivos, **después** corre `npm run format` una vez (reconcilia con
`biome.json` —2 espacios, comillas simples, LF— tanto lo nuevo como lo copiado de `workspace/`) y
solo entonces el `Verify`. El `!important` del bloque de movimiento reducido de `global.css` está
permitido: `biome.json` apaga `complexity.noImportantStyles` solo para ese archivo, así que el lint
queda sin advertencias. Escribe `tokens.css` con **todos** los tokens:
colores `--primary #2456d6`, `--primary-hover #1c47b8`, `--primary-fg #ffffff`, `--background
#dfdedb`, `--surface #d3d2ce`, `--canvas #ffffff`, `--border #c4c3be`, `--border-strong #6b6a64`,
`--fg #26251e`, `--fg-muted #57564e`, `--destructive #b42318`, `--warning #b54708`, `--success
#067647`, `--focus #2456d6`, `--focus-on-dark #8fb0ff`, `--footer-bg #26251e`, `--footer-fg
#dfdedb`, `--footer-muted #a8a7a0`; `--font-sans: 'Geist Variable', ui-sans-serif, system-ui,
-apple-system, 'Segoe UI', sans-serif`; `--font-mono: 'Geist Mono Variable', ui-monospace, 'Cascadia
Code', Consolas, monospace`; espaciado `--space-1` 4px … `--space-32` 128px (4, 8, 12, 16, 24, 32,
48, 64, 96, 128); `--radius-card 10px`, `--radius-input 8px`, `--radius-pill 999px`;
`--shadow-frame: 0 1px 0 rgba(38, 37, 30, 0.06), 0 24px 64px -24px rgba(38, 37, 30, 0.28)`,
`--shadow-lift: 0 8px 24px -12px rgba(38, 37, 30, 0.3)`; `--gutter` 24px / 40px (≥768) / 80px
(≥1280); `--dur-fast 150ms`, `--dur-base 200ms`, `--dur-enter 500ms`, `--stagger 60ms`, `--ease-out
cubic-bezier(0.16, 1, 0.3, 1)`. `global.css` usa solo `var(--…)`: `body` con fondo `--background`,
color `--fg`, fuente `--font-sans`; `.wrap { width: min(100% - 2 * var(--gutter), 1280px);
margin-inline: auto }`; `:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px }`;
`.sr-only`; `.notice` (fondo `--canvas`, borde izquierdo 4px); bloque `@media
(prefers-reduced-motion: reduce)` que anula animaciones y transiciones. `index.astro` provisional:
`<html lang="es-MX">`, `<title>QRápido</title>`, importa `@fontsource-variable/geist`,
`@fontsource-variable/geist-mono`, `../styles/tokens.css`, `../styles/global.css` en el
frontmatter, favicon con `` `${import.meta.env.BASE_URL.replace(/\/$/, '')}/favicon.svg` `` y
`<main id="contenido"><h1>Generador de códigos QR gratis</h1></main>`. Favicon 32×32 propio: tres
marcos de esquina en `#26251e` y un cuadro en `#2456d6`, con `<title>QRápido</title>`. La prueba
smoke recoge `page.on('response')` y falla con cualquier estado ≥ 400.

**Files**
- `src/styles/tokens.css` — nuevo
- `src/styles/global.css` — nuevo
- `src/pages/index.astro` — nuevo
- `public/favicon.svg` — nuevo
- `e2e/smoke.spec.ts` — nuevo

**Acceptance**

Copiado del arreglo `acceptance` de esta tarea en `tasks.json` — idéntico tras la normalización de
énfasis definida en `agents/blueprint-writer.md` *Acceptance strings*. Cada uno lo decide un
comando de abajo, en esta máquina, durante el build.

1. **WHEN** `npm run lint` runs from the project root **THE SYSTEM SHALL** exit 0 over every file copied from `workspace/` while skipping `blueprints/`
2. **WHEN** `npm run check` runs **THE SYSTEM SHALL** exit 0 with 0 errors
3. **WHEN** `npm run check:workflows` runs **THE SYSTEM SHALL** exit 0, confirming both workflows use only the pinned actions and call only scripts defined in `package.json`
4. **WHEN** `e2e/smoke.spec.ts` opens `http://localhost:4321/qrapido/` **THE SYSTEM SHALL** receive status 200, `lang="es-MX"`, one `h1` reading `Generador de códigos QR gratis` and no response with status 400 or higher
5. **WHEN** the smoke spec reads computed styles **THE SYSTEM SHALL** find the body background `rgb(223, 222, 219)` and an `h1` font family containing `Geist Variable`
6. **WHEN** the smoke spec requests `favicon.svg` relative to the base URL **THE SYSTEM SHALL** receive status 200

**Verify** — cada comando, en orden, desde la raíz del proyecto. Cada uno sale con 0 cuando la tarea
es correcta; que salga 0 el último es lo que la da por hecha.

```bash
npm run lint
npm run check
npm run build
npm run check:workflows
npm run e2e -- e2e/smoke.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E1-T1: Serve the token skeleton under /qrapido/"
git tag step-01-esqueleto
git ls-files --error-unmatch package-lock.json
```

Corre esto después de que el último `Verify` salga con 0 y antes de empezar la siguiente tarea. La
tercera línea comprueba, ya commiteado, que el lockfile entró en git (sale 0).

### `E1-T2` — Add base-path helper and single site data source

**Depends on:** `E1-T1` · **Priority:** p0

`joinBase` normaliza `base` a `/…/` (agrega la barra inicial y final si faltan) y quita la barra
inicial de `path`; no toca la barra final de `path`, porque las páginas siempre la llevan y los
archivos (`favicon.svg`) nunca. `url(path = '')` es `joinBase(import.meta.env.BASE_URL, path)`: en
Vitest `BASE_URL` es `/`, por eso las pruebas ejercen `joinBase`, no `url`. En `qr-types.ts`: `QR_TYPE_IDS`, `QrTypeId`,
`type QrTypeRecord = { id: QrTypeId; slug: `qr-${QrTypeId}`; label: string; navLabel: string }` y
`export const QR_TYPES: QrTypeRecord[]` (una fila por id, en orden). En `site.ts`: exporta
`type NavItem = { label: string; href: string; external?: boolean; children?: NavItem[] }`,
`SITE_NAME = 'QRápido'`, `SITE_TAGLINE = 'Gratis · sin registro · sin caducidad'`, `REPO_URL =
import.meta.env.PUBLIC_REPO_URL || 'https://github.com/'`, `AUTHOR_NAME =
import.meta.env.PUBLIC_AUTHOR_NAME || 'QRápido'`, y `NAV: NavItem[]` = "Tipos" (`url('#tipos')`, un hijo por
fila con `navLabel` y `url(`${slug}/`)`), "Preguntas" (`url('#preguntas')`), "GitHub" (`REPO_URL`,
`external: true`). Usa `||` y no `??`: un `.env` con la clave vacía no debe dejar un enlace vacío.

**Files**
- `src/lib/paths.ts` — nuevo
- `src/lib/paths.test.ts` — nuevo (también prueba `joinBase('/', 'favicon.svg')` → `/favicon.svg`)
- `src/data/qr-types.ts` — nuevo
- `src/data/site.ts` — nuevo
- `src/data/site.test.ts` — nuevo

**Acceptance**

1. **WHEN** `src/lib/paths.test.ts` runs **THE SYSTEM SHALL** assert `joinBase('/qrapido', '/qr-wifi/')` is `/qrapido/qr-wifi/`, `joinBase('/qrapido/', '')` is `/qrapido/` and `joinBase('/qrapido', '#generador')` is `/qrapido/#generador`
2. **WHEN** `src/data/site.test.ts` runs **THE SYSTEM SHALL** assert `QR_TYPES` holds exactly one record per id of `QR_TYPE_IDS`, in the same order, with unique slugs matching `^qr-[a-z]+$`
3. **WHEN** the same test reads `NAV` **THE SYSTEM SHALL** find a `Tipos` item whose children list every `QR_TYPES` record in order with an `href` ending in `<slug>/`, followed by `Preguntas` and an external `GitHub` item
4. **WHEN** `npm run check` and `npm run check:workflows` run **THE SYSTEM SHALL** exit 0, the latter confirming `src/data/site.ts` reads `PUBLIC_REPO_URL` and `PUBLIC_AUTHOR_NAME`

**Verify**

```bash
npm test -- src/lib/paths.test.ts src/data/site.test.ts
npm run check
npm run check:workflows
npm run lint
```

**Checkpoint**

```bash
git add -A && git commit -m "E1-T2: Add base-path helper and single site data source"
git tag step-02-rutas-datos
```

### `E1-T3` — Build base layout with SEO head, CSP, header, footer

**Depends on:** `E1-T2` · **Priority:** p0

`BaseLayout.astro` recibe `title`, `description`, `path` (`''` inicio, `'qr-wifi/'` página por
tipo), `ogImage = 'og/inicio.png'`, `noindex = false` (la prop `jsonLd` llega en la épica 03). Pone
`<html lang="es-MX">`, `meta charset`, `viewport`, la CSP en `<meta http-equiv="Content-Security-Policy"
content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri
'self'; form-action 'none'">` **solo si `import.meta.env.PROD`** (en dev rompe el HMR), `<title>`,
description, canonical `new URL(url(path), Astro.site).href` (omitido con `noindex`), `og:title`,
`og:description`, `og:url` (= canonical), `og:image` absoluta (`new URL(url(ogImage),
Astro.site).href`), `og:type website`, `og:locale es_MX`, `twitter:card summary_large_image`,
`theme-color #dfdedb`, favicon `url('favicon.svg')`, `robots noindex` si aplica; mueve aquí los
imports de fuentes y CSS. Primer enfocable: `<a class="skip-link" href="#contenido">Saltar al
contenido</a>`; luego `SiteHeader`, `<main id="contenido" tabindex="-1"><slot /></main>`,
`SiteFooter`. `SiteHeader`: marca "QRápido" → `url('')`; ≥ 768px botón "Tipos" (`aria-expanded`,
`aria-controls`) con panel de enlaces de `NAV[0].children`, cierra con Escape (foco vuelve al botón)
y clic fuera; < 768px botón "Menú" que abre panel de pantalla completa con todos los enlaces y un
botón "Cerrar", Escape cierra. No fijo. `SiteFooter`: fondo `--footer-bg`, enlaces subrayados en
`--footer-fg`, foco `--focus-on-dark`, créditos `Hecho por <AUTHOR_NAME> · Código abierto con
licencia MIT`, `Motor de QR: qr-code-styling (MIT)`, `Nada sale de tu navegador.` En `index.astro`
usa title `Generador de códigos QR gratis y sin registro | QRápido`, description `Crea códigos QR
gratis para URL, WiFi, WhatsApp, texto, correo, contacto y ubicación. Personaliza colores y logo,
descarga PNG o SVG. Todo en tu navegador.` y conserva el `h1`. HTML válido: Astro 7 rechaza
etiquetas sin cerrar.

**Files**
- `src/layouts/BaseLayout.astro` — nuevo
- `src/components/layout/SiteHeader.astro` — nuevo
- `src/components/layout/SiteFooter.astro` — nuevo
- `src/pages/index.astro` — editar: usa `BaseLayout`
- `e2e/layout.spec.ts` — nuevo

**Acceptance**

1. **WHEN** `e2e/layout.spec.ts` loads the home page **THE SYSTEM SHALL** find exactly one `<title>`, a non-empty meta description and `<link rel="canonical" href="http://localhost:4321/qrapido/">`
2. **WHEN** Tab is pressed once on the home page **THE SYSTEM SHALL** focus a link reading `Saltar al contenido` whose `href` ends in `#contenido`
3. **WHEN** the `Tipos` button is activated at 1280×800 **THE SYSTEM SHALL** set `aria-expanded="true"` and show one link per `QR_TYPES` record ending in `<slug>/`, and WHEN Escape is pressed THE SYSTEM SHALL set `aria-expanded="false"` and return focus to that button
4. **WHEN** the viewport is 390×844 and the `Menú` button is activated **THE SYSTEM SHALL** set `aria-expanded="true"` and show a panel containing the `QR de WiFi` link, and Escape SHALL close it
5. **WHEN** the production build is served **THE SYSTEM SHALL** include a `Content-Security-Policy` meta tag whose policy contains `connect-src 'self'` and `object-src 'none'`, and the footer SHALL contain a link whose `href` starts with `https://github.com/`

**Verify**

```bash
npm run check
npm run lint
npm run e2e -- e2e/smoke.spec.ts e2e/layout.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E1-T3: Build base layout with SEO head, CSP, header, footer"
git tag step-03-layout
```

### `E1-T4` — Add URL, texto and email payload encoders

**Depends on:** `E1-T1` · **Priority:** p0

Tres funciones puras sobre `result.ts` (`ok(value, warnings?)`, `fail(errors)`). Implementa
exactamente los formatos de "Data model" arriba; ningún codificador lanza. Para `texto` cuenta
caracteres con `[...texto].length` (puntos de código), no con `.length`. En `basic.test.ts` usa
`toEqual`/`toBe` exactos: `encodeUrl({ url: '  ejemplo.com ' })` → `{ ok: true, value:
'https://ejemplo.com/' }`; `http://a.mx/ruta?x=1` → igual a la entrada; vacío → `Escribe una
dirección web.`

**Files**
- `src/lib/payloads/result.ts` — nuevo
- `src/lib/payloads/url.ts` — nuevo
- `src/lib/payloads/texto.ts` — nuevo
- `src/lib/payloads/email.ts` — nuevo
- `src/lib/payloads/basic.test.ts` — nuevo

**Acceptance**

1. **WHEN** `encodeUrl` receives `  ejemplo.com ` **THE SYSTEM SHALL** return `{ ok: true, value: 'https://ejemplo.com/' }`
2. **WHEN** `encodeUrl` receives `ftp://a.mx` or `javascript:alert(1)` **THE SYSTEM SHALL** return `ok: false` with `errors.url` equal to `Solo se permiten enlaces http o https.`
3. **WHEN** `encodeUrl` receives `https://hola` **THE SYSTEM SHALL** return `ok: false` with `errors.url` equal to `Esa dirección no parece válida.`
4. **WHEN** `encodeTexto` receives 1001 characters **THE SYSTEM SHALL** return `ok: true` with a `warnings.texto` message, and WHEN it receives 2001 characters THE SYSTEM SHALL return `ok: false` with `errors.texto` equal to `El texto supera 2000 caracteres.`
5. **WHEN** `encodeEmail` receives to `hola@qrapido.mx`, subject `Cotización` and body `Hola, ¿qué tal?` **THE SYSTEM SHALL** return exactly `mailto:hola@qrapido.mx?subject=Cotizaci%C3%B3n&body=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F`
6. **WHEN** `encodeEmail` receives to `hola` **THE SYSTEM SHALL** return `ok: false` with an `errors.to` message, and WHEN subject and body are empty it SHALL return exactly `mailto:hola@qrapido.mx`

**Verify**

```bash
npm test -- src/lib/payloads/basic.test.ts
npm run check
npm run lint
```

**Checkpoint**

```bash
git add -A && git commit -m "E1-T4: Add URL, texto and email payload encoders"
git tag step-04-codificadores-basicos
```

### `E1-T5` — Add WhatsApp, WiFi and vCard encoders with escaping

**Depends on:** `E1-T4` · **Priority:** p0

El escape de WiFi es un solo `replace(/([\\;,:"])/g, '\\$1')`: un reemplazo en una pasada nunca
escapa dos veces. El de vCard es otra función (`\`, `,`, `;` y `\r\n|\n|\r` → `\n`) aplicada a cada
valor. En `structured.test.ts` escribe los esperados con `String.raw` y prueba el contacto
completo: nombre `José`, apellido `Pérez, Jr.`, organizacion `Taller; Hnos.`, puesto vacío,
telefono `+52 55 1234 5678`, email `jose@ejemplo.mx`, sitio vacío, calle `Av. Juárez 10`, ciudad
`CDMX`, estado vacío, cp `06000`, pais `México` → `value.split('\r\n')` igual a `['BEGIN:VCARD',
'VERSION:3.0', 'N:Pérez\, Jr.;José;;;', 'FN:José Pérez\, Jr.', 'ORG:Taller\; Hnos.',
'TEL;TYPE=CELL:+52 55 1234 5678', 'EMAIL:jose@ejemplo.mx', 'ADR;TYPE=WORK:;;Av. Juárez
10;CDMX;;06000;México', 'END:VCARD']` (cada barra invertida mostrada es un carácter: usa
`String.raw`), y que no hay `\n` sin `\r` antes.

**Files**
- `src/lib/payloads/whatsapp.ts` — nuevo
- `src/lib/payloads/wifi.ts` — nuevo
- `src/lib/payloads/vcard.ts` — nuevo
- `src/lib/payloads/structured.test.ts` — nuevo

**Acceptance**

1. **WHEN** `encodeWhatsapp` receives phone `(55) 1234-5678`, country code `52` and message `Hola, quiero información` **THE SYSTEM SHALL** return exactly `https://wa.me/525512345678?text=Hola%2C%20quiero%20informaci%C3%B3n`
2. **WHEN** `encodeWhatsapp` receives phone `+34 612 345 678` and an empty message **THE SYSTEM SHALL** return exactly `https://wa.me/34612345678`, and WHEN it receives phone `123` it SHALL return `ok: false` with an `errors.phone` message
3. **WHEN** `encodeWifi` receives security `WPA`, SSID `Casa;Pérez`, password `a:b,c"d\e` and hidden `false` **THE SYSTEM SHALL** return exactly `WIFI:T:WPA;S:Casa\;Pérez;P:a\:b\,c\"d\\e;H:false;;`
4. **WHEN** `encodeWifi` receives security `nopass`, SSID `Invitados` and hidden `true` **THE SYSTEM SHALL** return exactly `WIFI:T:nopass;S:Invitados;H:true;;`, and WHEN the SSID is empty or longer than 32 characters it SHALL return `ok: false` with an `errors.ssid` message
5. **WHEN** `encodeVcard` receives nombre `José`, apellido `Pérez, Jr.` and organizacion `Taller; Hnos.` **THE SYSTEM SHALL** return lines joined by CRLF that start with `BEGIN:VCARD` and `VERSION:3.0`, include `N:Pérez\, Jr.;José;;;` and `ORG:Taller\; Hnos.`, end with `END:VCARD` and contain no line for an empty field
6. **WHEN** `encodeVcard` receives an organizacion containing a newline **THE SYSTEM SHALL** emit it as the two characters `\n`, and WHEN nombre is empty it SHALL return `ok: false` with an `errors.nombre` message

**Verify**

```bash
npm test -- src/lib/payloads/structured.test.ts
npm run check
npm run lint
```

**Checkpoint**

```bash
git add -A && git commit -m "E1-T5: Add WhatsApp, WiFi and vCard encoders with escaping"
git tag step-05-codificadores-estructurados
```

### `E1-T6` — Add location encoder, Maps link parser and dispatcher

**Depends on:** `E1-T2`, `E1-T5` · **Priority:** p0

`parseMapsLink` prueba los patrones en el orden del "Data model" (el pin `!3d…!4d…` es más preciso
que el `@…` del encuadre) y redondea con `toFixed(6)` solo si hay más de 6 decimales. Nunca hace
peticiones: los enlaces cortos se rechazan con el mensaje fijo. `encode.ts` define los tipos de
entrada, `EMPTY_INPUTS` y un mapa tipado `{ [K in QrTypeId]: (input: PayloadInputs[K]) =>
EncodeResult }`, de modo que `npm run check` falla si falta un id. Casos de `location.test.ts`:
`!3d19.4326018!4d-99.1331782` → `19.432602`/`-99.133178`;
`https://www.google.com/maps/@19.4326077,-99.133208,15z` → `19.432608`/`-99.133208`;
`https://maps.google.com/?q=20.6597,-103.3496`;
`https://www.google.com/maps/search/?api=1&query=21.1619%2C-86.8515`;
`https://maps.google.com/?ll=25.6866,-100.3161&z=12`; `https://maps.app.goo.gl/AbCdEf123`; `hola`.

**Files**
- `src/lib/payloads/ubicacion.ts` — nuevo
- `src/lib/payloads/maps-link.ts` — nuevo
- `src/lib/payloads/location.test.ts` — nuevo
- `src/lib/payloads/encode.ts` — nuevo
- `src/lib/payloads/encode.test.ts` — nuevo

**Acceptance**

1. **WHEN** `encodeUbicacion` receives lat `19.432608`, lng `-99.133209` and format `maps` **THE SYSTEM SHALL** return exactly `https://www.google.com/maps/search/?api=1&query=19.432608,-99.133209`, and with format `geo` exactly `geo:19.432608,-99.133209`
2. **WHEN** `encodeUbicacion` receives lat `91` or lat `19.1234567` **THE SYSTEM SHALL** return `ok: false` with an `errors.lat` message
3. **WHEN** `parseMapsLink` receives a link containing `!3d19.4326018!4d-99.1331782` **THE SYSTEM SHALL** return lat `19.432602` and lng `-99.133178`, and links using `@lat,lng`, `q=`, `query=` (including `%2C`) and `ll=` SHALL each yield their coordinates
4. **WHEN** `parseMapsLink` receives `https://maps.app.goo.gl/AbCdEf123` **THE SYSTEM SHALL** return `ok: false` with an `error` that starts with `Los enlaces cortos`
5. **WHEN** `src/lib/payloads/encode.test.ts` iterates `QR_TYPE_IDS` **THE SYSTEM SHALL** get `ok: true` from `encodePayload` for a valid sample of every type and `ok: false` for an empty URL
6. **WHEN** `EMPTY_INPUTS` is read **THE SYSTEM SHALL** provide country code `52` for WhatsApp, security `WPA` for WiFi and format `maps` for ubicación

**Verify**

```bash
npm test -- src/lib/payloads/location.test.ts src/lib/payloads/encode.test.ts
npm test
npm run check
npm run lint
```

**Checkpoint**

```bash
git add -A && git commit -m "E1-T6: Add location encoder, Maps link parser and dispatcher"
git tag step-06-ubicacion
```

---

## Epic acceptance

La épica está hecha cuando cada tarea está `done` **y**:

1. **WHEN** the full unit suite and the layout e2e run **THE SYSTEM SHALL** exit 0 with every encoder of the seven types covered by `encode.test.ts`.
2. **WHEN** the site is served under `/qrapido/` **THE SYSTEM SHALL** load its CSS, fonts and favicon with no response of status 400 or higher.

```bash
npm run lint && npm run check && npm test
npm run e2e -- e2e/smoke.spec.ts e2e/layout.spec.ts
```

## Pitfalls

- **`npm run lint` falla por formato** (comillas, sangría, orden de imports) → corre
  `npm run format` después de escribir los archivos y antes del `Verify`, en cada tarea. Si falla por una regla (no de formato), arregla el archivo
  señalado; nunca excluyas `src/` ni desactives la regla.
- **Biome encuentra dos `biome.json`** → el de `blueprints/qrapido/workspace/` está excluido con
  `!!**/blueprints`; no borres esa línea.
- **`npm run e2e` reutiliza un `npm run dev` abierto** en el 4321 → ciérralo; las pruebas deben
  correr contra el build de producción (la CSP solo existe ahí).
- **`BASE_URL` puede llegar como `/qrapido` o `/qrapido/`** según la configuración → por eso todo
  pasa por `joinBase`, que normaliza.
- **Un `enum` en `qr-types.ts`** rompe `scripts/seo-audit.mjs` (Node no borra enums) → usa
  `as const`; `erasableSyntaxOnly` lo marca en `npm run check`.
- **Escribir `"\\"` a mano en las pruebas** produce esperados con barras de más → `String.raw`.

## Before moving on

- [ ] Every task in this epic is `done` in `tasks.json` — no task left `in_progress`.
- [ ] Every `verify` command of every task in this epic passed, not just the first one.
- [ ] No `verify` command was edited, and none was skipped because a file it names did not exist.
- [ ] **Every task in this epic has its `checkpoint` tag in version control** — `git tag -l 'step-*'` lists `step-01-esqueleto` … `step-06-ubicacion`.
- [ ] Gate command passes clean, run from the project root.
- [ ] Every "Produced" contract above exists with the stated signature.
- [ ] No file outside the subtree was modified.
- [ ] `.env.example` sin cambios: esta épica no agrega variables (las cuatro ya están documentadas).
- [ ] One commit per task, each prefixed with its task id, each followed by its checkpoint tag.
