# Epic 03: Sitio y lanzamiento — inicio, páginas SEO, superficie SEO, accesibilidad y README

> Al terminar existe el sitio completo: el inicio con todas sus secciones, siete páginas por tipo
> y una 404, robots/llms.txt/sitemap/imágenes OG que pasan la auditoría, accesibilidad WCAG 2.2 AA
> y responsivo verificados, presupuesto de JS cumplido, y README de portafolio con licencia MIT.

| | |
|---|---|
| **Epic id** | `03-sitio-y-lanzamiento` |
| **Tasks** | `E3-T1` … `E3-T6` |
| **Depends on** | `01-cimientos`; de `02-generador`: `E2-T2` (para `E3-T1`) y `E2-T5` (para `E3-T6`) |
| **Unlocks** | nada — es la última épica; después viene la lista de lanzamiento de `blueprint.md` §20.1 |
| **Parallel with** | `E3-T3` solo depende de `E1-T2` y no comparte archivos con la épica 02 |

No necesitas ningún otro archivo para completar esta épica. Todo lo de abajo se repite aquí a
propósito.

---

## Stack

Astro 7 (salida estática) · TypeScript 6 · CSS plano con custom properties · scripts vanilla en
`<script>` de Astro · `qr-code-styling` detrás de `src/lib/qr-renderer.ts` · sin base de datos · sin
auth · GitHub Pages. Gestor de paquetes: `npm`. Runtime fijado en `.nvmrc` (24). Las versiones de
dependencias están en `package-lock.json`: léelas ahí, nunca adivines una.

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
| E2E (one file) | `npm run e2e -- <ruta>` |
| Imágenes OG / capturas | `npm run capture -- og` · `npm run capture -- screens` |
| Auditorías | `npm run audit:seo` · `npm run audit:budget` · `npm run check:readme` |
| Puerta del repo | `npm run check:repo` |
| Servicios locales | ninguno |

**Gate:** `npm run lint && npm run check && npm test` pasa antes de marcar cualquier tarea como
hecha.

`scripts/seo-audit.mjs`, `scripts/js-budget.mjs`, `scripts/check-readme.mjs` y
`scripts/check-repo.mjs` llegaron con el Bootstrap desde `workspace/` y deciden los criterios de
`E3-T5` y `E3-T6`: no los escribes ni los editas. `scripts/capture.mjs` sí lo escribes (`E3-T5`).

## Directory subtree

```
src/
  components/sections/
    Hero.astro               # NUEVO (E3-T1)
    TypesGrid.astro          # NUEVO (E3-T1)
    MarqueeRow.astro         # NUEVO (E3-T1)
    Privacy.astro            # NUEVO (E3-T2)
    Showcase.astro           # NUEVO (E3-T2)
    Faq.astro                # NUEVO (E3-T2)
  components/generator/Generator.astro   # existe, solo lectura (prop initialType)
  data/
    qr-types.ts              # existe; E3-T3 lo amplía
    qr-types.test.ts         # NUEVO (E3-T3)
  lib/
    jsonld.ts                # NUEVO (E3-T3)
    jsonld.test.ts           # NUEVO (E3-T3)
    qr-renderer.ts, style-options.ts, paths.ts   # existen, solo lectura
  layouts/BaseLayout.astro   # existe; E3-T4 agrega la prop jsonLd
  pages/
    index.astro              # existe; editado en E3-T1, E3-T2, E3-T4
    [slug].astro             # NUEVO (E3-T4)
    404.astro                # NUEVO (E3-T4)
    robots.txt.ts            # NUEVO (E3-T5)
    llms.txt.ts              # NUEVO (E3-T5)
public/og/*.png              # NUEVOS (E3-T5) — los escribe `npm run capture -- og`
scripts/capture.mjs          # NUEVO (E3-T5)
docs/screenshots/*.png       # NUEVOS (E3-T6) — los escribe `npm run capture -- screens`
e2e/
  home.spec.ts               # NUEVO (E3-T1), editado en E3-T2
  type-pages.spec.ts         # NUEVO (E3-T4)
  a11y.spec.ts               # NUEVO (E3-T6)
  responsive.spec.ts         # NUEVO (E3-T6)
README.md                    # NUEVO (E3-T6)
LICENSE                      # NUEVO (E3-T6)
```

Todo lo que está fuera de este subárbol queda fuera de alcance. Si una tarea parece exigir editar
otro archivo, detente y repórtalo.

## Data model touched here

| Entity | Fields this epic adds or reads | Notes |
|---|---|---|
| `QrTypeRecord` (`src/data/qr-types.ts`) | agrega `h1`, `title`, `description`, `intro`, `steps`, `faqs` | Restricciones abajo |
| `QrFaq` | `{ q: string; a: string }` | `q` termina en `?` |
| `NavItem`, `SITE_TAGLINE` (`src/data/site.ts`) | lectura | `SITE_TAGLINE = 'Gratis · sin registro · sin caducidad'` |

Forma final de `QrTypeRecord`: `{ id; slug; label; navLabel; h1: string; title: string;
description: string; intro: string; steps: string[]; faqs: QrFaq[] }`. Restricciones: `title`
único de 10–60 caracteres; `description` única de 120–160; `intro` de 2–3 oraciones; `steps` 3–5;
`faqs` 3–5. Valores fijos:

| `id` | `h1` | `title` |
|---|---|---|
| `url` | Cómo crear un código QR de una URL | Generador de QR para URL gratis \| QRápido |
| `wifi` | Cómo crear un código QR de WiFi | Generar QR de WiFi gratis \| QRápido |
| `whatsapp` | Cómo crear un código QR de WhatsApp | Generar QR de WhatsApp gratis \| QRápido |
| `texto` | Cómo crear un código QR de texto | Generar QR de texto gratis \| QRápido |
| `email` | Cómo crear un código QR de correo electrónico | Generar QR de correo electrónico gratis \| QRápido |
| `vcard` | Cómo crear un código QR de contacto (vCard) | Generar QR de contacto vCard gratis \| QRápido |
| `ubicacion` | Cómo crear un código QR de ubicación | Generar QR de ubicación de Google Maps gratis \| QRápido |

(En el código, el `|` de los títulos no lleva barra invertida; la de la tabla es solo de Markdown.)

Inicio: title `Generador de códigos QR gratis y sin registro | QRápido` y description `Crea códigos
QR gratis para URL, WiFi, WhatsApp, texto, correo, contacto y ubicación. Personaliza colores y logo,
descarga PNG o SVG. Todo en tu navegador.` (ya puestos por la épica 01).

## Contracts

**Consumed** — ya existe, no lo reconstruyas:

| From | Interface | Guarantee |
|---|---|---|
| `01-cimientos` | `src/layouts/BaseLayout.astro` | props `title`, `description`, `path`, `ogImage = 'og/inicio.png'`, `noindex = false`; canonical y `og:url` = `new URL(url(path), Astro.site).href`; CSP en producción |
| `01-cimientos` | `src/lib/paths.ts` → `url(path)` | `url('')` → `/qrapido/`; `url('qr-wifi/')` → `/qrapido/qr-wifi/` |
| `01-cimientos` | `src/data/qr-types.ts` → `QR_TYPES`, `QrTypeId` | orden url, wifi, whatsapp, texto, email, vcard, ubicacion |
| `02-generador` | `src/components/generator/Generator.astro` | prop `initialType: QrTypeId`; raíz `id="generador"` |
| `02-generador` | `src/lib/qr-renderer.ts` → `createPreview(container, { data, style, size })` | dibuja un SVG; solo desde `<script>` |
| `02-generador` | `src/lib/style-options.ts` → `DEFAULT_STYLE` | ver épica 02 |
| workspace | `scripts/seo-audit.mjs` | sale 0 solo si cada página indexable tiene título 10–60, descripción 50–160 únicas, canonical = su URL, `og:url`, `og:image` PNG 1200×630 existente, un `h1`, `lang="es-MX"`, JSON-LD válido, enlaces internos existentes; 404 con `noindex`; sitemap = canonicals; `robots.txt` → sitemap existente; `llms.txt` lista cada canonical |
| workspace | `scripts/js-budget.mjs` | sale 0 si el JS alcanzable desde `dist/index.html` suma ≤ 122880 bytes gzip |
| workspace | `scripts/check-readme.mjs` | sale 0 si el README empieza con `# QRápido`, tiene las 8 secciones `## Demo en vivo`, `## Capturas`, `## Funciones`, `## Privacidad`, `## Stack`, `## Desarrollo local`, `## Despliegue`, `## Licencia`, muestra `docs/screenshots/inicio-escritorio.png` y `docs/screenshots/inicio-movil.png` (PNG existentes), menciona `qr-code-styling` y `MIT`, y `LICENSE` empieza con `MIT License` |

**Produced:**

| Export | Signature | Used by |
|---|---|---|
| `src/lib/jsonld.ts` → `webApplicationLd`, `faqPageLd`, `breadcrumbLd`, `serializeLd` | `({ name, url, description }) => object` · `(faqs: QrFaq[]) => object` · `(items: { name: string; url: string }[]) => object` · `(value: unknown) => string` | `BaseLayout`, páginas |
| `src/components/sections/Faq.astro` | props `id`, `title`, `faqs: QrFaq[]` | inicio y páginas por tipo |
| `src/layouts/BaseLayout.astro` | nueva prop `jsonLd: object[] = []` | inicio y páginas por tipo |
| `scripts/capture.mjs` | `npm run capture -- og` · `npm run capture -- screens` | lanzamiento y la skill `agregar-tipo-qr` |

## Conventions that bite in this area

- **Todo enlace interno con `url()`** (con barra final en páginas); las tarjetas apuntan a
  `url(`${slug}/`)`. Las anclas de la misma página (`#contenido`) son la única excepción.
- **Un solo `h1` por página.** En `E3-T1` el `h1` se mueve dentro de `Hero`: quítalo de
  `index.astro`.
- **Conteos derivados:** el dato duro es `` `${QR_TYPES.length} tipos · PNG y SVG · 0 registros` ``
  y el título de la grilla `` `${QR_TYPES.length} tipos de QR` ``; las pruebas comparan con
  `QR_TYPES.length`.
- **WhatsApp:** glifo de globo de chat genérico, nunca un parecido del logotipo.
- **Sin testimonios, cifras de usuarios ni estadísticas inventadas** en ninguna copy.
- **Movimiento:** solo la entrada del hero, hovers y la marquesina (con botón de pausa); nada al
  hacer scroll; con `prefers-reduced-motion: reduce` todo estático y visible.
- **JSON-LD solo con `serializeLd`** (escapa `<`).
- **E2E:** `page.goto('qr-wifi/')` relativo; `a11y.spec.ts` lleva `test.use({ bypassCSP: true })`
  solo para inyectar axe.
- **Nada de `SITE_URL`/`BASE_PATH` exportadas** al correr build, auditorías o e2e en local.

Reglas completas: `CLAUDE.md`. Reglas por área: `.claude/rules/astro-components.md`,
`.claude/rules/styling.md`, `.claude/rules/client-scripts.md`, `.claude/rules/e2e.md`.

---

## Tasks

Mismo orden que `tasks.json`. Trabaja de arriba abajo.

### `E3-T1` — Build home hero, type cards and marquee

**Depends on:** `E2-T2` · **Priority:** p1 — metadato para recortes de alcance, no un orden

`Hero.astro`: capa "topglow" (`radial-gradient` de `--primary` al 18% de opacidad en la parte
superior, solo CSS), píldora con `SITE_TAGLINE`, `h1` "Generador de códigos QR gratis" (display de
la escala, tracking −0.045em), lead en `--fg-muted` con `max-width: 52ch`: `Crea tu código en
segundos, personalízalo y descárgalo en PNG o SVG. Todo ocurre en tu navegador.`, botón primario
"Crear mi QR" → `url('#generador')`, secundario "Ver tipos de QR" → `url('#tipos')`, la línea de
dato duro y, en un marco con `--shadow-frame` y radio 10px, `<Generator initialType="url" />`. Cada
elemento de entrada lleva `style="--i: <n>"` y una animación de `opacity` 0→1 y `translateY(12px)`→0
de 500ms con retraso `calc(var(--i) * 60ms)`; con movimiento reducido, opacidad 1 sin animación. A
1440×900 la píldora, el `h1`, el lead, los botones y el dato duro caben en los primeros 900px.
`TypesGrid.astro`: `<section id="tipos">`, `h2` con `QR_TYPES.length`, una tarjeta-enlace por fila
(radio 10px, `--surface`, hover `translateY(-2px)` + `--shadow-lift`) con glifo SVG en línea
(`aria-hidden="true"`; `GLYPHS: Record<QrTypeId, string>`: eslabón, ondas de WiFi, globo de chat
genérico, líneas de texto, sobre, tarjeta de persona, pin), `label` y una frase de `CARD_TEXT:
Record<QrTypeId, string>`. `MarqueeRow.astro`: pista "URL · WiFi · WhatsApp · Texto · Correo ·
vCard · Ubicación · PNG · SVG" duplicada (la copia con `aria-hidden="true"`), 40s lineal infinito,
`mask-image` en los bordes, pausa en `:hover` y `:focus-within`, botón visible "Pausar animación" con
`aria-pressed` que alterna `animation-play-state` y su texto ("Reanudar animación"); con movimiento
reducido `animation: none` y la fila envuelve. `index.astro`: `Hero`, `MarqueeRow`, `TypesGrid`.

**Files**
- `src/components/sections/Hero.astro` — nuevo
- `src/components/sections/TypesGrid.astro` — nuevo
- `src/components/sections/MarqueeRow.astro` — nuevo
- `src/pages/index.astro` — editar: compone las secciones; quita el `h1` y el `Generator` sueltos
- `e2e/home.spec.ts` — nuevo

**Acceptance**

Copiado del arreglo `acceptance` de esta tarea en `tasks.json` — idéntico tras la normalización de
énfasis definida en `agents/blueprint-writer.md` *Acceptance strings*.

1. **WHEN** the home page loads at 1440×900 **THE SYSTEM SHALL** render exactly one `h1` reading `Generador de códigos QR gratis` and the line `7 tipos · PNG y SVG · 0 registros` fully inside the first 900 px
2. **WHEN** `Crear mi QR` is activated **THE SYSTEM SHALL** set the URL hash to `#generador` and bring `#generador` into the viewport, and `Ver tipos de QR` SHALL link to `#tipos`
3. **WHEN** `#tipos` renders **THE SYSTEM SHALL** show one link card per `QR_TYPES` record whose `href` ends in `<slug>/`
4. **WHEN** the marquee pause button is activated **THE SYSTEM SHALL** set `aria-pressed="true"` and the track's `animation-play-state` SHALL be `paused`
5. **WHEN** `prefers-reduced-motion: reduce` is emulated **THE SYSTEM SHALL** give the marquee track `animation-name` `none` and every hero element opacity `1`

**Verify** — cada comando, en orden, desde la raíz del proyecto; todos salen con 0 cuando la tarea
es correcta.

```bash
npm run check
npm run lint
npm run build
npm run audit:budget
npm run e2e -- e2e/home.spec.ts e2e/generator.spec.ts e2e/layout.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E3-T1: Build home hero, type cards and marquee"
git tag step-12-inicio-hero
```

### `E3-T2` — Add privacy, showcase, FAQ and close-word sections

**Depends on:** `E3-T1` · **Priority:** p1

`Privacy.astro`: `<section id="privacidad">`, `h2` "Privado por diseño", `<ol>` de 3 pasos con
flechas CSS — "Escribes tus datos", "Tu navegador genera el código", "PNG / SVG" — y la nota `Sin
servidor: nada se envía ni se guarda.` junto a un nodo "Servidor" tachado decorativo
(`aria-hidden="true"`). `Showcase.astro`: `h2` "Personalízalo", 4 tarjetas
`[data-testid="showcase-qr"]` con `data-payload={new URL(url(''), Astro.site).href}` y leyenda; su
`<script>` llama `createPreview` en cada una con `DEFAULT_STYLE` más: (1) "Puntos redondeados en
azul" `{ dotsType: 'rounded', dotsColor: '#2456d6' }`; (2) "Degradado lineal" `{ dotsGradient: {
type: 'linear', rotation: 45, from: '#2456d6', to: '#26251e' } }`; (3) "Esquinas suaves" `{
dotsType: 'extra-rounded', cornersSquareType: 'extra-rounded', cornersDotType: 'dot' }`; (4)
"Clásico" `{ dotsType: 'classy' }`, todos sobre `#ffffff` (≥ 6.22:1). `Faq.astro`: props `id`,
`title`, `faqs`; un `<details>` por pregunta con `<summary>` y la respuesta en `<p>`. En
`index.astro`, después de `TypesGrid`: `Privacy`, `Showcase`, `Faq` (`id="preguntas"`, título
"Preguntas frecuentes") con estas 5 preguntas y respuestas de 2–3 oraciones sin cifras inventadas:
"¿Es gratis de verdad?", "¿Los códigos caducan?", "¿Mis datos se envían a algún servidor?",
"¿Puedo poner mi logo?", "¿Qué descargo, PNG o SVG?"; al final `<p class="close-word">QRápido</p>`
(`clamp(4rem, 18vw, 16rem)`, peso 500, tracking −0.06em). El pie oscuro ya existe.

**Files**
- `src/components/sections/Privacy.astro` — nuevo
- `src/components/sections/Showcase.astro` — nuevo
- `src/components/sections/Faq.astro` — nuevo
- `src/pages/index.astro` — editar: agrega las secciones y la palabra de cierre
- `e2e/home.spec.ts` — editar: agrega los criterios 1–4, conserva los de `E3-T1`

**Acceptance**

1. **WHEN** the home page renders **THE SYSTEM SHALL** include a `Privado por diseño` section whose diagram is an ordered list of 3 items ending in `PNG / SVG` and a note containing `Sin servidor`
2. **WHEN** the showcase section renders **THE SYSTEM SHALL** show 4 `svg` codes inside `[data-testid="showcase-qr"]`, each with `data-payload` equal to `http://localhost:4321/qrapido/`
3. **WHEN** a question summary in `#preguntas` is activated **THE SYSTEM SHALL** open its `details` element, and the section SHALL hold between 3 and 5 questions
4. **WHEN** the viewport is 1440 px wide **THE SYSTEM SHALL** render the close word `QRápido` with a computed font size of at least 96 px
5. **WHEN** `npm run e2e -- e2e/home.spec.ts e2e/generator.spec.ts` runs **THE SYSTEM SHALL** exit 0

**Verify**

```bash
npm run check
npm run lint
npm run build
npm run audit:budget
npm run e2e -- e2e/home.spec.ts e2e/generator.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E3-T2: Add privacy, showcase, FAQ and close-word sections"
git tag step-13-inicio-secciones
```

### `E3-T3` — Write per-type SEO content and JSON-LD builders

**Depends on:** `E1-T2` · **Priority:** p1

Amplía `QrTypeRecord` a la forma final y llena cada fila: `h1` y `title` exactos de la tabla;
`description` única de 120–160 caracteres; `intro` de 2–3 oraciones que responde directamente
"cómo crear un QR de <tipo>" y dice que es gratis y que todo ocurre en el navegador; `steps` de 3–5
pasos que nombran los campos reales del formulario ("Nombre de la red (SSID)", "Seguridad"…);
`faqs` de 3–5 preguntas propias del tipo — WiFi: redes ocultas y WEP; WhatsApp: número
internacional y mensaje prellenado; vCard: qué datos guarda el teléfono; ubicación: enlaces cortos
de Google Maps y formato `geo:`; URL: caducidad y edición; texto: límite de caracteres; correo:
asunto y cuerpo. Nada de estadísticas ni promesas que el producto no cumpla. El archivo sigue sin
imports en tiempo de ejecución y sin `enum`. En `qr-types.test.ts` cuenta caracteres con
`[...s].length` y oraciones con `s.split(/[.!?](?:\s|$)/).filter(Boolean).length`. `jsonld.ts`:
`webApplicationLd` devuelve `{ '@context': 'https://schema.org', '@type': 'WebApplication', name,
url, description, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Cualquiera
(navegador web)', inLanguage: 'es-MX', browserRequirements: 'Requiere JavaScript', offers: {
'@type': 'Offer', price: '0', priceCurrency: 'MXN' } }`; `faqPageLd` → `FAQPage` con `mainEntity`
de `Question`/`acceptedAnswer: { '@type': 'Answer', text }`; `breadcrumbLd` → `BreadcrumbList` con
`itemListElement` `{ '@type': 'ListItem', position, name, item }` desde 1; `serializeLd(value) =
JSON.stringify(value).replaceAll('<', '\\u003c')`.

**Files**
- `src/data/qr-types.ts` — editar: forma final y contenido
- `src/data/qr-types.test.ts` — nuevo
- `src/lib/jsonld.ts` — nuevo
- `src/lib/jsonld.test.ts` — nuevo

**Acceptance**

1. **WHEN** `src/data/qr-types.test.ts` runs **THE SYSTEM SHALL** assert every record has a unique `title` of 10–60 characters and a unique `description` of 120–160 characters
2. **WHEN** the same test runs **THE SYSTEM SHALL** assert every `intro` has 2 or 3 sentences, every `steps` array has 3–5 items and every `faqs` array has 3–5 questions ending in `?` with non-empty answers
3. **WHEN** `faqPageLd` receives a record's FAQs **THE SYSTEM SHALL** return a `FAQPage` whose `mainEntity` holds one `Question` per FAQ, each with `acceptedAnswer.text` equal to the answer
4. **WHEN** `breadcrumbLd` receives the home page and a type page **THE SYSTEM SHALL** return a `BreadcrumbList` with positions 1 and 2 and absolute `item` URLs
5. **WHEN** `serializeLd` receives a string containing `</script>` **THE SYSTEM SHALL** return JSON that does not contain the substring `</script>`
6. **WHEN** `npm test` runs **THE SYSTEM SHALL** exit 0

**Verify**

```bash
npm test -- src/data/qr-types.test.ts src/lib/jsonld.test.ts
npm test
npm run check
npm run lint
```

**Checkpoint**

```bash
git add -A && git commit -m "E3-T3: Write per-type SEO content and JSON-LD builders"
git tag step-14-contenido-tipos
```

### `E3-T4` — Generate the per-type pages and the 404 page

**Depends on:** `E3-T2`, `E3-T3` · **Priority:** p0

En `BaseLayout.astro` agrega la prop `jsonLd: object[] = []` y renderízala en `<head>` como
`{jsonLd.map((item) => <script type="application/ld+json" set:html={serializeLd(item)} />)}`.
`[slug].astro`: `getStaticPaths()` desde `QR_TYPES` (`params: { slug: record.slug }`, `props: {
record }`); `BaseLayout` con el `title` y la `description` de la fila, `path` `` `${slug}/` ``,
`ogImage` `` `og/${slug}.png` `` y `jsonLd: [faqPageLd(record.faqs), breadcrumbLd(migas)]`, donde
`migas` = Inicio (`new URL(url(''), Astro.site).href`) y la página (`new URL(url(`${slug}/`),
Astro.site).href`, nombre `record.label`). Cuerpo: `<nav aria-label="Migas de pan">` (Inicio ›
label), `h1`, `<p class="answer">` con `intro`, `<Generator initialType={record.id} />`, `h2` "Paso a
paso" + `<ol>`, `Faq` (`id="preguntas"`, título "Preguntas frecuentes") y "Otros tipos de QR" con
enlaces a las demás filas. `404.astro`: `BaseLayout` con `noindex`, title `Página no encontrada |
QRápido`, una descripción de 50–160 caracteres, `path` `'404/'`; `h1` "No encontramos esa página",
enlace "Volver al generador" → `url('')` y la lista de tipos. En `index.astro` pasa `jsonLd:
[webApplicationLd({ name: 'QRápido', url: <URL absoluta del inicio>, description: <la description
del inicio> })]`. La prueba recorre `QR_TYPES` (`page.goto(`${record.slug}/`)`), lee cada
`script[type="application/ld+json"]` con `JSON.parse` y comprueba `no-existe/` con
`response.status() === 404`.

**Files**
- `src/layouts/BaseLayout.astro` — editar: prop `jsonLd` y su render
- `src/pages/[slug].astro` — nuevo
- `src/pages/404.astro` — nuevo
- `src/pages/index.astro` — editar: JSON-LD `WebApplication`
- `e2e/type-pages.spec.ts` — nuevo

**Acceptance**

1. **WHEN** each `QR_TYPES` slug is requested at `http://localhost:4321/qrapido/<slug>/` **THE SYSTEM SHALL** return 200 with the record's `h1`, its `title` and a canonical link equal to that URL
2. **WHEN** a type page loads **THE SYSTEM SHALL** check that type's radio in the generator
3. **WHEN** a type page's JSON-LD blocks are parsed **THE SYSTEM SHALL** find a `FAQPage` with one `Question` per record FAQ and a `BreadcrumbList` with 2 items
4. **WHEN** the home page's JSON-LD is parsed **THE SYSTEM SHALL** find a `WebApplication` whose `offers.price` is `0`
5. **WHEN** `no-existe/` is requested **THE SYSTEM SHALL** return status 404 with an `h1` reading `No encontramos esa página` and `<meta name="robots" content="noindex">`

**Verify**

```bash
npm run check
npm run lint
npm run e2e -- e2e/type-pages.spec.ts e2e/layout.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E3-T4: Generate the per-type pages and the 404 page"
git tag step-15-paginas-tipo
```

### `E3-T5` — Add robots, llms.txt, OG images and pass the SEO audit

**Depends on:** `E3-T4` · **Priority:** p1

`robots.txt.ts`: `export const GET: APIRoute = ({ site }) => new Response(texto, { headers: {
'Content-Type': 'text/plain; charset=utf-8' } })` con `User-agent: *`, `Allow: /`, línea vacía y
`Sitemap: ${new URL(url('sitemap-index.xml'), site).href}`. `llms.txt.ts`: Markdown con `# QRápido`,
una cita con el resumen (generador gratis, siete tipos, PNG/SVG, nada sale del navegador), `##
Páginas`, una línea `- [Generador de códigos QR](<URL absoluta del inicio>): generador con todos
los tipos y personalización` y una línea `- [<title>](<URL absoluta>): <description>` por fila de
`QR_TYPES`. `scripts/capture.mjs` (ESM, sin dependencias nuevas): importa `chromium` de
`@playwright/test`, `QR_TYPES` de `../src/data/qr-types.ts` y `config` de `../astro.config.mjs`; lee
el modo de `process.argv[2]` y sale con 1 y un mensaje si no es `og` ni `screens`. **og:** lee
`node_modules/@fontsource-variable/geist/index.css`, reemplaza cada `url()` de CSS por el archivo
correspondiente en base64 (`data:font/woff2;base64,…`), y para el inicio y cada fila hace
`page.setContent()` de un HTML de 1200×630 (fondo `#dfdedb`, marca "QRápido", píldora `Gratis · sin
registro · sin caducidad`, titular = `h1` de la fila o "Generador de códigos QR gratis", acento
`#2456d6`, Geist incrustada) y `page.screenshot({ path })` a `public/og/inicio.png` y
`public/og/<slug>.png` con viewport 1200×630. **screens:** exige `dist/` (si no existe, sale con 1
pidiendo `npm run build`); `const server = await preview({ root: process.cwd(), server: { port: 4322
}, logLevel: 'error' })` (de `astro`), captura `http://localhost:4322` + base + `/` a 1440×900 en
`docs/screenshots/inicio-escritorio.png` y a 390×844 en `docs/screenshots/inicio-movil.png`
(espera el `svg` del generador tras escribir `ejemplo.com`), luego `await server.stop()`. Ambos
modos crean las carpetas con `fs.mkdirSync(carpeta, { recursive: true })`, cierran el navegador y salen
con 0.

**Files**
- `src/pages/robots.txt.ts` — nuevo
- `src/pages/llms.txt.ts` — nuevo
- `scripts/capture.mjs` — nuevo
- `public/og/*.png` — nuevos, producidos por `npm run capture -- og` (nunca a mano)

**Acceptance**

1. **WHEN** `npm run capture -- og` runs **THE SYSTEM SHALL** write `public/og/inicio.png` and one `public/og/<slug>.png` per `QR_TYPES` record, each a 1200×630 PNG
2. **WHEN** `npm run build` runs **THE SYSTEM SHALL** emit `robots.txt` with a `Sitemap:` line pointing to the absolute `sitemap-index.xml` URL and `llms.txt` listing the home page and every type page with absolute URLs
3. **WHEN** `npm run audit:seo` runs over `dist/` **THE SYSTEM SHALL** exit 0, having found unique titles and descriptions, one canonical per indexable page, an existing 1200×630 `og:image` per page, valid JSON-LD and every internal link resolving to a built file under the base path
4. **WHEN** the same audit compares the sitemap with the canonical URLs **THE SYSTEM SHALL** find both sets equal and the 404 page absent from the sitemap

**Verify**

```bash
npm run capture -- og
npm run build
npm run audit:seo
npm run check
npm run lint
```

**Checkpoint**

```bash
git add -A && git commit -m "E3-T5: Add robots, llms.txt, OG images and pass the SEO audit"
git tag step-16-superficie-seo
git ls-files --error-unmatch public/og/inicio.png
```

La tercera línea comprueba, ya commiteado, que la imagen OG entró en git (sale 0).

### `E3-T6` — Pass accessibility, responsive, budget; add README

**Depends on:** `E2-T5`, `E3-T5` · **Priority:** p1

`a11y.spec.ts`: `test.use({ bypassCSP: true })`; para `./`, cada `` `${record.slug}/` `` y
`no-existe/`, `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa',
'wcag22aa']).analyze()` y filtra `impact` `serious` o `critical` → lista vacía (imprime los ids si
falla). Teclado: Tab hasta "Crear mi QR" y lee `getComputedStyle(el).outlineStyle !== 'none'`. A
390×844: cada `.button`, cada `input`/`select`/`textarea` visible y cada etiqueta del selector de
tipo con `boundingBox().height >= 44`. `responsive.spec.ts`: a 320, 390, 768 y 1440 de ancho, para
`./` y cada `` `${record.slug}/` ``, `document.documentElement.scrollWidth <=
document.documentElement.clientWidth`; prueba de red en `./`: registra `page.on('request')`,
escribe `ejemplo.com` en "Dirección web", espera el `svg` y afirma que cada URL empieza con
`http://localhost:4321/` o es `data:`/`blob:`. Si axe o el desborde fallan, arregla el componente o
`global.css`, nunca la prueba. `README.md` en español, primera línea `# QRápido — generador de
códigos QR gratis`, una frase y las secciones `## Demo en vivo` (enlace relativo
`../../deployments/github-pages`, que GitHub resuelve al despliegue del repo sin conocer la cuenta),
`## Capturas` (`![Inicio en escritorio](docs/screenshots/inicio-escritorio.png)` y `![Inicio en
móvil](docs/screenshots/inicio-movil.png)`), `## Funciones`, `## Privacidad`, `## Stack` (Astro,
TypeScript, `qr-code-styling`, Biome, Vitest, Playwright), `## Desarrollo local` (los comandos de
`CLAUDE.md`), `## Despliegue` (Settings → Pages → Source: GitHub Actions) y `## Licencia` (MIT).
`LICENSE`: texto MIT estándar, primera línea `MIT License`, `Copyright (c) 2026 Los autores de
QRápido`.

**Files**
- `e2e/a11y.spec.ts` — nuevo
- `e2e/responsive.spec.ts` — nuevo
- `README.md` — nuevo
- `LICENSE` — nuevo
- `docs/screenshots/*.png` — nuevos, producidos por `npm run capture -- screens`

**Acceptance**

1. **WHEN** `e2e/a11y.spec.ts` runs axe with the WCAG 2.2 AA tags on the home page, every type page and the 404 page **THE SYSTEM SHALL** report zero `serious` or `critical` violations
2. **WHEN** the home page is traversed with Tab **THE SYSTEM SHALL** show an outline style other than `none` on the focused `Crear mi QR` link, and at 390 px every `.button`, form control and type-selector label SHALL be at least 44 px tall
3. **WHEN** `e2e/responsive.spec.ts` loads the home page and every type page at 320, 390, 768 and 1440 px wide **THE SYSTEM SHALL** report a `scrollWidth` no greater than the `clientWidth`
4. **WHEN** the home page loads and generates a code **THE SYSTEM SHALL** issue no request outside `http://localhost:4321/` other than `data:` and `blob:` URLs
5. **WHEN** `npm run audit:budget` runs **THE SYSTEM SHALL** measure the gzip size of all JavaScript reachable from `dist/index.html` at 122880 bytes or less and exit 0
6. **WHEN** `npm run check:readme` runs **THE SYSTEM SHALL** exit 0, having found every required README section, both screenshots as existing PNG files and a LICENSE starting with `MIT License`

**Verify**

```bash
npm run build
npm run audit:budget
npm run e2e
npm run capture -- screens
npm run check:readme
npm test
npm run check
npm run lint
```

**Checkpoint**

```bash
git add -A && git commit -m "E3-T6: Pass accessibility, responsive, budget; add README"
git tag step-17-accesibilidad-readme
npm run check:repo
```

`npm run check:repo` corre después del commit (ahí es decidible): las 17 etiquetas de
`tasks.json`, cada archivo commiteado de `blueprint.md` §10, `.gitignore` en el commit raíz y árbol
limpio. Antes de este commit, escribe `"status": "done"` en `E3-T6` dentro de `tasks.json` para que
el árbol quede limpio.

---

## Epic acceptance

La épica está hecha cuando cada tarea está `done` **y**:

1. **WHEN** the complete gate runs on the finished tree **THE SYSTEM SHALL** exit 0 on lint, types, unit tests, build, SEO audit, JS budget, every e2e spec and the README contract.
2. **WHEN** any page under `/qrapido/` is requested **THE SYSTEM SHALL** serve it with zero serious or critical axe violations and no horizontal scroll from 320 px.

```bash
npm run lint && npm run check && npm test
npm run build && npm run audit:seo && npm run audit:budget && npm run e2e && npm run check:readme
```

## Pitfalls

- **`audit:seo` dice que el canonical no coincide** → corriste el build con `SITE_URL` o
  `BASE_PATH` exportadas y la auditoría en otra terminal; córrelos juntos y sin exportarlas.
- **El sitemap incluye la 404 o un `.txt`** → el filtro de `astro.config.mjs` ya los excluye; si
  aparece otra URL, la causa es una página nueva sin canonical, no el filtro.
- **Dos `h1` en el inicio** → el `h1` del paso 1 quedó en `index.astro` además del de `Hero`.
- **axe no se inyecta** → falta `test.use({ bypassCSP: true })` en `a11y.spec.ts`.
- **`capture -- screens` se queda colgado** → no llamaste `server.stop()` o no cerraste el
  navegador; ambos van en un `finally`.
- **`check:repo` falla por árbol sucio** → escribiste `tasks.json` después del commit; el estado
  `done` va antes del commit.
- **El enlace "Demo en vivo" apunta a una URL inventada** → usa el enlace relativo
  `../../deployments/github-pages`; la URL directa se agrega a mano tras el primer despliegue.

## Before moving on

- [ ] Every task in this epic is `done` in `tasks.json` — no task left `in_progress`.
- [ ] Every `verify` command of every task in this epic passed, not just the first one.
- [ ] No `verify` command was edited, and none was skipped because a file it names did not exist.
- [ ] **Every task in this epic has its `checkpoint` tag in version control** — `git tag -l 'step-*'` lists `step-12-inicio-hero` … `step-17-accesibilidad-readme`.
- [ ] Gate command passes clean, run from the project root.
- [ ] Every "Produced" contract above exists with the stated signature.
- [ ] No file outside the subtree was modified.
- [ ] `.env.example` sin cambios: esta épica no agrega variables.
- [ ] One commit per task, each prefixed with its task id, each followed by its checkpoint tag.
