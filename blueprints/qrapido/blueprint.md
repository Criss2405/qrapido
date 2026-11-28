# QRápido — Blueprint

> Generado por Ármalo el 2026-11-28
> Shape: marketing-site (variante herramienta estática, una sola isla interactiva) · `knowledge/shapes/marketing-site.md`
> Runtime track: TypeScript / Node (Astro, salida estática) · `knowledge/runtime-tracks/ts-node.md`
> Modo de emisión: bundle (17 pasos → `blueprints/qrapido/`)
> Versión del blueprint: 1
> Versiones verificadas por última vez: 2026-11-28 — ver §11 para la procedencia por paquete

**Cómo se usa este bundle.** La raíz del proyecto es, de forma fija,
`C:/Users/Christian/Desktop/paginas/qrapido/`, y este bundle vive dentro, en
`C:/Users/Christian/Desktop/paginas/qrapido/blueprints/qrapido/`. Lo primero que hace quien
construye es correr el bloque *Bootstrap* de §10 desde esa raíz: su línea 0 comprueba que la
terminal está ahí, y luego copia el **contenido** de `blueprints/qrapido/workspace/` a la raíz con
una copia que nunca sobrescribe (se puede correr dos veces). A partir de ahí se trabaja tarea por
tarea con `tasks.json` y `epics/`. Todos los comandos se corren desde
`C:/Users/Christian/Desktop/paginas/qrapido/`, en Git Bash.

---

## 1. Project Overview & Non-Goals

### Vision

QRápido es una herramienta web pública y gratuita, en español de México, que genera códigos QR
para siete tipos de contenido —enlace (URL), WiFi, WhatsApp, texto, correo, contacto (vCard) y
ubicación— con personalización visual completa (forma de los puntos, colores o degradado, fondo,
esquinas, logo, margen, corrección de errores) y descarga en PNG o SVG o copia directa al
portapapeles. Todo ocurre en el navegador: no hay backend, ni cuentas, ni analítica, y ningún
dato sale del dispositivo. El gancho de la copy es literal y verificable: *"Gratis, sin registro,
sin caducidad, nada sale de tu navegador"* — la política de seguridad de contenido del sitio
(`connect-src 'self'`) y una prueba e2e que rechaza cualquier petición a otro origen lo hacen
cumplir.

Sirve a dos públicos. Primero, a cualquier persona hispanohablante (México primero) que busca
"generar QR WiFi gratis" o "QR de WhatsApp con mensaje" y está cansada de generadores que exigen
registro o convierten el QR en un enlace dinámico que caduca al terminar la prueba gratuita: cada
tipo tiene su propia página de aterrizaje con una respuesta directa, pasos y preguntas frecuentes
con datos estructurados. Segundo, al autor: es una pieza de portafolio en GitHub, con README,
capturas, demo en vivo en GitHub Pages y licencia MIT.

### Users

| Persona | Qué viene a hacer | Frecuencia |
|---|---|---|
| Dueña de un negocio pequeño (café, consultorio, tienda) | Imprimir un QR de WiFi para clientes o un QR de WhatsApp con mensaje prellenado para el mostrador | Una vez, y vuelve cuando cambia la clave |
| Persona que organiza algo (evento, menú, volante) | Convertir un enlace largo en un QR con su color y su logo, descargarlo en SVG para la imprenta | Esporádica, por proyecto |
| Profesional independiente | Generar un QR de contacto (vCard) para su tarjeta o su firma | Una vez |
| Reclutador o colega que revisa el portafolio | Abrir la demo, probar el generador, leer el README y el código | Una vez |

### Goals — v1 scope

1. Genera códigos QR estáticos para los 7 tipos de contenido con validación en línea y mensajes
   de error en español bajo cada campo.
2. Personaliza el código por completo (6 estilos de puntos, color sólido o degradado, fondo o
   transparente, estilo y color de esquinas, logo local, margen, corrección de errores) y avisa
   cuando una combinación pone en riesgo la lectura.
3. Descarga PNG en 512/1024/2048 px y SVG con nombre `qrapido-<tipo>.<ext>`, y copia la imagen
   al portapapeles donde el navegador lo permite.
4. Publica 8 páginas estáticas indexables (inicio + una por tipo) y una 404 propia, con títulos,
   descripciones, canonical, Open Graph, JSON-LD, sitemap, robots.txt y llms.txt.
5. Cumple WCAG 2.2 AA en todas las rutas y funciona de 320 px a 1440 px sin scroll horizontal.
6. Se despliega sola en GitHub Pages desde `main` vía GitHub Actions, con README de portafolio y
   licencia MIT.

### Non-Goals — explicitly out of scope for v1

| No se construye | Por qué no ahora | Se revisa cuando |
|---|---|---|
| QR dinámicos o editables (redirección propia) | Exigen un servidor, una base de datos y un dominio; rompen la promesa "sin caducidad, nada sale del navegador" | Haya un backend propio y una razón para mantenerlo |
| Analítica de escaneos | Requiere redirigir cada escaneo por un servidor y rastrear personas | Existan QR dinámicos |
| Cuentas, login o historial guardado (incluido localStorage) | Superficie de privacidad y de pruebas que no aporta a un generador de un solo uso | Usuarios pidan explícitamente "mis QR" en issues del repo |
| Selector de ubicación sobre mapa | Un mapa embebido añade una dependencia pesada y peticiones a terceros (rompe la CSP) | Exista un mapa autoalojado sin peticiones externas |
| Inglés u otros idiomas (i18n) | Duplica copy, rutas y SEO; el público objetivo es México | El tráfico de búsqueda en inglés lo justifique en Search Console |
| Analítica web y banner de cookies | Contradice el gancho de privacidad | Haya una métrica que no se pueda obtener de Search Console |
| Dominio propio | Coste y DNS; GitHub Pages basta para el portafolio | El proyecto tenga tracción propia |
| Lectura o escaneo de QR con la cámara | Otra herramienta, con permisos de cámara y otra librería | El generador tenga uso sostenido y se pida |
| Generación por lotes / CSV | Otro flujo de UI y de descarga (ZIP) | Un usuario real lo pida con un caso concreto |
| Exportar PDF o EPS | SVG ya cubre la imprenta; PDF/EPS exigen librerías adicionales | Una imprenta rechace SVG en la práctica |
| Tipos evento/calendario, SMS y teléfono | Fuera del alcance acordado; la skill `agregar-tipo-qr` documenta cómo sumarlos | Se decida ampliar los tipos |
| PWA / instalación sin conexión | Service worker y caché añaden una superficie de fallos que no pide nadie | Usuarios lo pidan para uso en campo |
| Cualquier backend | El producto es estático por diseño | Nunca en esta línea de producto |
| Modo oscuro | No se decidió en el diseño; un solo tema reduce a la mitad las verificaciones de contraste | Se diseñe una paleta oscura con su propia verificación |

**Quien construye no implementa nada de esta tabla**, aunque parezca una adición pequeña mientras
trabaja en un paso cercano. Si un paso parece exigir un Non-Goal, es un defecto del blueprint:
detente y repórtalo en lugar de ampliar el alcance.

### Success metrics

| Métrica | Objetivo | Cómo se mide |
|---|---|---|
| Violaciones axe serias o críticas | 0 en las 9 rutas, al terminar el build | `npm run e2e -- e2e/a11y.spec.ts` |
| JavaScript de `/` comprimido | ≤ 120 KB gzip, al terminar el build | `npm run audit:budget` |
| Peticiones a otros orígenes | 0, al terminar el build | `e2e/responsive.spec.ts` (prueba de red) |
| Lighthouse Rendimiento, SEO y Accesibilidad | ≥ 95 en `/` y `/qr-wifi/` (perfil móvil), la semana del lanzamiento | Lighthouse en Chrome DevTools contra la URL de producción (manual, §20.1) |
| Páginas indexadas | Las 8 páginas indexables en Google, 4 semanas después del lanzamiento | Search Console → Páginas (no requiere cookies ni scripts en el sitio) |
| Escaneo real | El QR por defecto de cada tipo se lee con la cámara de iOS y de Android, el día del lanzamiento | Prueba manual con dos teléfonos (§20.1) |

---

## 2. Tech Stack

**Runtime track: TypeScript / Node (Astro).** Esta tabla nombra *decisiones*, no versiones. Cada
versión fijada vive en §11 y en ningún otro lugar de la prosa.

Las versiones vienen del informe de `stack-researcher` de esta sesión (verificado el 2026-11-28),
que es la autoridad. `knowledge/runtime-tracks/ts-node.md` solo se usa como respaldo para lo que
el informe no cubrió (`@types/node`), y su advertencia se conserva en §11.

| Capa | Elección | Por qué esto y no lo otro |
|---|---|---|
| Lenguaje / runtime | TypeScript 6 sobre Node 24 LTS | TypeScript 7 queda descartado: `@astrojs/check` declara peer `^5 \|\| ^6` y el track documenta que las herramientas de Astro no corren sobre el compilador Go de TS 7. Node 24 y no 26: es la versión que la acción de Astro usa por defecto y cumple el mínimo de Astro (≥ 22.23.4). |
| Framework | Astro 7, `output: 'static'` | Cero JavaScript por defecto y una sola isla donde hay interacción; es exactamente el modelo de costos de un sitio de contenido con una herramienta. Next.js obligaría a hidratar React en todas las páginas para servir un formulario. |
| Estilos | CSS plano con custom properties (`tokens.css` + `global.css`) | Son unas 15 piezas de UI; Tailwind añadiría un plugin de build y el choque conocido de Biome con las at-rules de Tailwind (stack-compatibility, fila 1) sin aportar nada a este tamaño. |
| Capa de componentes | Componentes `.astro` + TypeScript vanilla en `<script>` | Sin React: una isla de formulario no justifica ~45 KB de runtime de hidratación. Los controles son HTML nativo (`fieldset` + radios, `details`, `select`), que ya traen teclado y semántica. |
| Motor de QR | `qr-code-styling` detrás de `src/lib/qr-renderer.ts` | Es la única librería madura con estilos de puntos, esquinas, degradados y logo en SVG y PNG. Su mantenimiento es bajo (último release 2025-04-11), por eso queda aislada en un adaptador de un solo archivo (§20.2). |
| Base de datos | NOT APPLICABLE — no hay datos persistentes; todo es estado en memoria del navegador | — |
| ORM / acceso a datos | NOT APPLICABLE — sin base de datos | — |
| Auth | NOT APPLICABLE — sin cuentas (Non-Goal) | — |
| Trabajo en segundo plano | NOT APPLICABLE — no hay servidor | — |
| Pagos | NOT APPLICABLE — gratis, sin monetización | — |
| Almacenamiento de archivos | NOT APPLICABLE — el logo se lee con `FileReader` y vive solo en memoria | — |
| Email / notificaciones | NOT APPLICABLE — no se envía nada | — |
| Fuentes | Geist y Geist Mono vía `@fontsource-variable`, autoalojadas | Sin peticiones a Google Fonts (rompería la CSP y la promesa de privacidad); `font-display: swap` incluido. |
| Lint + formato | Biome | Una herramienta, un archivo de configuración; cubre TS, JS, JSON y CSS. Los `.astro` los cubre `astro check`. |
| Pruebas | Vitest (unitarias puras) + Playwright (e2e, Chromium) + `@axe-core/playwright` | Los formatos de payload se prueban con cadenas exactas en milisegundos; la isla, la base `/qrapido/`, las descargas y la accesibilidad solo se prueban en un navegador real contra el build de producción. |
| Hosting | GitHub Pages, sitio de proyecto, desplegado con GitHub Actions | Gratis, vive junto al repo del portafolio y la URL de la demo sale del mismo repositorio. Cloudflare Pages sería igual de bueno técnicamente, pero añade una cuenta más sin beneficio para un portafolio. |
| Gestor de paquetes | **npm** (desviación del default pnpm del track) | pnpm no está instalado en la máquina del usuario y corepack es frágil en Windows (el propio track documenta el `EACCES` de `corepack enable`). npm viene con Node, `package-lock.json` se commitea y CI usa `npm ci`. |

### Compatibility check

Revisado contra `knowledge/stack-compatibility.md`: **ninguna de las filas de combinaciones
conocidas como malas aplica.** En particular, la fila "linter que parsea CSS + motor de estilos
CSS-first" no aplica porque no hay Tailwind (CSS plano, sin `@theme` ni `@apply`). El stack
corresponde a la combinación probada *Content / marketing* (framework estático de islas + host
CDN), con GitHub Pages como host estático en lugar de Cloudflare Pages/Netlify.

Gotchas del track que este blueprint arrastra explícitamente:

- **TypeScript 7 rompe las herramientas de Astro** → `typescript` fijado en `~6.0.3`.
- **Astro 7 ya no perdona HTML inválido** (etiquetas sin cerrar, anidamientos inválidos) → regla
  en `.claude/rules/astro-components.md`.
- **Biome 2.5+ falla con `noSvgWithoutTitle` sobre archivos `.svg`** → `biome.json` excluye
  `**/*.svg`; el favicon igual lleva `<title>`.
- **`corepack enable` falla con EACCES** → no se usa pnpm ni corepack.

Restricciones propias de GitHub Pages que el diseño absorbe: no permite cabeceras HTTP propias
(la CSP va en `<meta http-equiv>`, §14) y en un sitio de proyecto `robots.txt` vive bajo
`/qrapido/`, donde los rastreadores no lo buscan (§12).

---

## 3. Directory Structure

```
qrapido/                                  # raíz del proyecto, fija: C:/Users/Christian/Desktop/paginas/qrapido/
├── .claude/                              # [workspace] configuración del agente constructor
│   ├── settings.json                     # [workspace] allowlist de cada comando verify (§19.3)
│   ├── rules/                            # [workspace] reglas diferidas por ruta (§19.5)
│   │   ├── payloads.md
│   │   ├── astro-components.md
│   │   ├── client-scripts.md
│   │   ├── styling.md
│   │   └── e2e.md
│   └── skills/                           # [workspace] procedimientos repetibles (§19.4)
│       ├── agregar-tipo-qr/SKILL.md
│       └── puerta-de-aceptacion/SKILL.md
├── .github/workflows/
│   ├── ci.yml                            # [workspace] lint, tipos, unitarias, build, auditorías, e2e
│   └── deploy.yml                        # [workspace] configure-pages → withastro/action → deploy-pages
├── blueprints/qrapido/                   # este bundle; se commitea; todas las herramientas lo excluyen
├── docs/screenshots/
│   ├── inicio-escritorio.png             # [paso 17] `npm run capture -- screens`, 1440×900
│   └── inicio-movil.png                  # [paso 17] `npm run capture -- screens`, 390×844
├── e2e/                                  # pruebas Playwright contra el build servido en /qrapido/
│   ├── smoke.spec.ts                     # [paso 1] la página responde bajo la base, tokens y fuentes cargan
│   ├── layout.spec.ts                    # [paso 3] title, canonical, skip link, menús
│   ├── generator.spec.ts                 # [paso 8] isla mínima: URL → SVG
│   ├── forms.spec.ts                     # [paso 9] siete formularios, validación, geolocalización
│   ├── customize.spec.ts                 # [paso 10] personalización y avisos
│   ├── export.spec.ts                    # [paso 11] PNG, SVG, copiar
│   ├── home.spec.ts                      # [pasos 12 y 13] secciones del inicio y movimiento
│   ├── type-pages.spec.ts                # [paso 15] páginas por tipo, JSON-LD, 404
│   ├── a11y.spec.ts                      # [paso 17] axe en todas las rutas, teclado, tamaño de objetivos
│   └── responsive.spec.ts                # [paso 17] sin scroll horizontal, sin peticiones externas
├── public/
│   ├── favicon.svg                       # [paso 1]
│   └── og/                               # [paso 16] `npm run capture -- og`: inicio.png + qr-<id>.png, 1200×630
├── scripts/
│   ├── check-workflows.mjs               # [workspace] contrato workflows ↔ package.json ↔ .nvmrc ↔ astro.config
│   ├── seo-audit.mjs                     # [workspace] auditoría de dist/
│   ├── js-budget.mjs                     # [workspace] presupuesto de JS de /
│   ├── check-readme.mjs                  # [workspace] contrato del README
│   ├── check-repo.mjs                    # [workspace] puerta manual post-build (§20.1)
│   └── capture.mjs                       # [paso 16] imágenes OG (modo og) y capturas del README (modo screens)
├── src/
│   ├── components/
│   │   ├── generator/                    # la única isla interactiva
│   │   │   ├── Generator.astro           # [paso 8] marcado: selector de tipo, formularios, vista previa, descargas
│   │   │   ├── generator-client.ts       # [paso 8] store + enlaces de eventos + render
│   │   │   ├── TypeFields.astro          # [paso 9] los siete fieldsets, generados desde fields.ts
│   │   │   ├── fields.ts                 # [paso 9] metadatos de campos por tipo (etiquetas, autocomplete)
│   │   │   ├── CustomizePanel.astro      # [paso 10] acordeón "Personalizar diseño"
│   │   │   ├── customize-client.ts       # [paso 10] controles de estilo y logo
│   │   │   └── export.ts                 # [paso 11] PNG, SVG, portapapeles
│   │   ├── layout/
│   │   │   ├── SiteHeader.astro          # [paso 3] marca, disclosure "Tipos", menú móvil
│   │   │   └── SiteFooter.astro          # [paso 3] pie oscuro
│   │   └── sections/
│   │       ├── Hero.astro                # [paso 12]
│   │       ├── TypesGrid.astro           # [paso 12] tarjetas enlazadas + glifos
│   │       ├── MarqueeRow.astro          # [paso 12] el único movimiento continuo, con pausa
│   │       ├── Privacy.astro             # [paso 13]
│   │       ├── Showcase.astro            # [paso 13] 4 ejemplos generados en vivo
│   │       └── Faq.astro                 # [paso 13] preguntas con <details>; lo reusan las páginas por tipo
│   ├── data/
│   │   ├── qr-types.ts                   # [paso 2, ampliado en 14] QR_TYPE_IDS, QR_TYPES — una fila por página
│   │   ├── qr-types.test.ts              # [paso 14]
│   │   ├── site.ts                       # [paso 2] SITE_NAME, REPO_URL, AUTHOR_NAME, NAV
│   │   └── site.test.ts                  # [paso 2]
│   ├── layouts/
│   │   └── BaseLayout.astro              # [paso 3, editado en 15] <head> SEO + CSP + skip link + header + footer; JSON-LD desde el 15
│   ├── lib/
│   │   ├── paths.ts                      # [paso 2] joinBase(), url()
│   │   ├── paths.test.ts                 # [paso 2]
│   │   ├── payloads/
│   │   │   ├── result.ts                 # [paso 4] EncodeResult, ok(), fail()
│   │   │   ├── url.ts                    # [paso 4]
│   │   │   ├── texto.ts                  # [paso 4]
│   │   │   ├── email.ts                  # [paso 4]
│   │   │   ├── basic.test.ts             # [paso 4]
│   │   │   ├── whatsapp.ts               # [paso 5]
│   │   │   ├── wifi.ts                   # [paso 5]
│   │   │   ├── vcard.ts                  # [paso 5]
│   │   │   ├── structured.test.ts        # [paso 5]
│   │   │   ├── ubicacion.ts              # [paso 6]
│   │   │   ├── maps-link.ts              # [paso 6]
│   │   │   ├── location.test.ts          # [paso 6]
│   │   │   ├── encode.ts                 # [paso 6] encodePayload(), EMPTY_INPUTS
│   │   │   └── encode.test.ts            # [paso 6]
│   │   ├── style-options.ts              # [paso 7] StyleOptions, DEFAULT_STYLE, resolveEcc, validateLogoFile
│   │   ├── style-options.test.ts         # [paso 7]
│   │   ├── scannability.ts               # [paso 7] contraste WCAG, invertido, logo, capacidad
│   │   ├── scannability.test.ts          # [paso 7]
│   │   ├── qr-renderer.ts                # [paso 8] único importador de qr-code-styling
│   │   ├── jsonld.ts                     # [paso 14] WebApplication, FAQPage, BreadcrumbList, serializeLd
│   │   └── jsonld.test.ts                # [paso 14]
│   ├── pages/
│   │   ├── index.astro                   # [paso 1, editado en 3, 8, 12, 13, 15]
│   │   ├── [slug].astro                  # [paso 15] una página por fila de QR_TYPES
│   │   ├── 404.astro                     # [paso 15]
│   │   ├── robots.txt.ts                 # [paso 16]
│   │   └── llms.txt.ts                   # [paso 16]
│   └── styles/
│       ├── tokens.css                    # [paso 1] todos los valores literales de §7
│       ├── global.css                    # [paso 1] reset, base, .wrap, foco, .notice, movimiento reducido
│       └── tokens.test.ts                # [paso 7] contraste de los pares de tokens
├── .env.example                          # [workspace] cuatro variables opcionales, comentadas
├── .gitattributes                        # [workspace] LF en todo, binarios marcados
├── .gitignore                            # [workspace] llega antes del primer commit
├── .nvmrc                                # [workspace] 24
├── AGENTS.md                             # [workspace] §19.2
├── CLAUDE.md                             # [workspace] §19.1
├── LICENSE                               # [paso 17] MIT
├── README.md                             # [paso 17] README de portafolio
├── astro.config.mjs                      # [workspace] site/base desde SITE_URL/BASE_PATH
├── biome.json                            # [workspace]
├── package.json                          # [workspace] manifiesto completo con todas las dependencias
├── package-lock.json                     # generado por `npm install` en §10 Bootstrap; se commitea en el paso 1
├── playwright.config.ts                  # [workspace]
├── tsconfig.json                         # [workspace]
└── vitest.config.ts                      # [workspace]
```

Salidas generadas, nunca editadas a mano ni commiteadas: `dist/` (el build: `dist/index.html`,
`dist/qr-<id>/index.html`, `dist/404.html`, `dist/robots.txt`, `dist/llms.txt`, el índice de
sitemap que escribe `@astrojs/sitemap` y los bundles con hash que Vite escribe en `dist/_astro/`),
`.astro/`, `node_modules/`, `test-results/` y `playwright-report/`.

**Origen de cada archivo.** `[workspace]` = emitido completo en `blueprints/qrapido/workspace/` y
copiado por el Bootstrap de §10 antes del paso 1. `[paso N]` = lo escribe ese paso (está en su
lista **Do** y en `files` de su tarea en `tasks.json`). No hay un tercer origen.

**Reglas de frontera**

- Solo `src/lib/qr-renderer.ts` importa `qr-code-styling`, y solo se carga desde `<script>` de
  componentes; ningún frontmatter de `.astro` lo importa.
- `src/lib/payloads/**`, `src/lib/style-options.ts`, `src/lib/scannability.ts` y
  `src/data/qr-types.ts` son puros: sin DOM, sin `import.meta.env`. `src/data/qr-types.ts` no
  importa nada en tiempo de ejecución porque Node lo carga directo desde `scripts/`.
- Todo enlace interno pasa por `url()` de `src/lib/paths.ts`.
- La convención de importación (especificadores relativos con extensión `.ts`, `import type`
  para tipos, sin alias ni barriles) es una *convención de resolución*: su forma única y la
  reconciliación contra cada cargador están en la *Resolution convention matrix* de §19.6.

---

## 4. Data Model

No hay base de datos. El modelo de datos son tipos TypeScript en memoria y un conjunto de datos
estático (`src/data/qr-types.ts`) del que cada página por tipo es una función pura.

### Entities

**QrTypeRecord** — una fila por tipo de QR; existe desde el build y alimenta navegación,
selector, tarjetas, página SEO, sitemap, llms.txt e imagen OG.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `QrTypeId` | único; uno de `'url' \| 'wifi' \| 'whatsapp' \| 'texto' \| 'email' \| 'vcard' \| 'ubicacion'` | Clave estable; aparece en el nombre de descarga `qrapido-<id>.png` |
| `slug` | `` `qr-${QrTypeId}` `` | único; `^qr-[a-z]+$` | Segmento de URL: `/qrapido/qr-wifi/` |
| `label` | `string` | no vacío | Texto del radio del selector y de la tarjeta: "Enlace (URL)", "WiFi"… |
| `navLabel` | `string` | no vacío | Texto en menús y pie: "QR de WiFi" |
| `h1` | `string` | empieza con "Cómo crear un código QR" | Encabezado de la página por tipo (paso 14) |
| `title` | `string` | único, 10–60 caracteres | `<title>` y `og:title` (paso 14) |
| `description` | `string` | única, 120–160 caracteres | Meta description y `og:description` (paso 14) |
| `intro` | `string` | 2 o 3 oraciones | Respuesta directa al inicio de la página (paso 14) |
| `steps` | `string[]` | 3–5 elementos | "Paso a paso" (paso 14) |
| `faqs` | `{ q: string; a: string }[]` | 3–5; `q` termina en `?`; `a` no vacía | Preguntas + JSON-LD FAQPage (paso 14) |

Valores fijos de `label`, `navLabel`, `h1` y `title` (el paso 14 escribe `description`, `intro`,
`steps` y `faqs` dentro de las restricciones de la tabla):

| `id` | `label` | `navLabel` | `h1` | `title` |
|---|---|---|---|---|
| `url` | Enlace (URL) | QR de URL | Cómo crear un código QR de una URL | Generador de QR para URL gratis \| QRápido |
| `wifi` | WiFi | QR de WiFi | Cómo crear un código QR de WiFi | Generar QR de WiFi gratis \| QRápido |
| `whatsapp` | WhatsApp | QR de WhatsApp | Cómo crear un código QR de WhatsApp | Generar QR de WhatsApp gratis \| QRápido |
| `texto` | Texto | QR de texto | Cómo crear un código QR de texto | Generar QR de texto gratis \| QRápido |
| `email` | Correo | QR de correo | Cómo crear un código QR de correo electrónico | Generar QR de correo electrónico gratis \| QRápido |
| `vcard` | Contacto (vCard) | QR de contacto (vCard) | Cómo crear un código QR de contacto (vCard) | Generar QR de contacto vCard gratis \| QRápido |
| `ubicacion` | Ubicación | QR de ubicación | Cómo crear un código QR de ubicación | Generar QR de ubicación de Google Maps gratis \| QRápido |

**Entradas de payload (`PayloadInputs`)** — el estado de cada formulario; vive en el store de la
isla y se conserva al cambiar de tipo. Las claves son los atributos `name` de los campos.

| Tipo | Campos (todos `string` salvo indicación) | Valor inicial (`EMPTY_INPUTS`) |
|---|---|---|
| `url` | `url` | vacío |
| `wifi` | `ssid`, `password`, `security: 'WPA' \| 'WEP' \| 'nopass'`, `hidden: boolean` | `security: 'WPA'`, `hidden: false` |
| `whatsapp` | `countryCode`, `phone`, `message` | `countryCode: '52'` |
| `texto` | `texto` | vacío |
| `email` | `to`, `subject`, `body` | vacío |
| `vcard` | `nombre`, `apellido`, `organizacion`, `puesto`, `telefono`, `email`, `sitio`, `calle`, `ciudad`, `estado`, `cp`, `pais` | vacío |
| `ubicacion` | `lat`, `lng`, `format: 'maps' \| 'geo'` | `format: 'maps'` |

**Formatos exactos de payload** — el contrato que prueban los pasos 4–6 con cadenas exactas:

| Tipo | Regla |
|---|---|
| `url` | `trim`; si no hay esquema (`^[a-z][a-z0-9+.-]*:`) se antepone `https://`; se valida con `new URL`; solo `http:`/`https:` (si no: `Solo se permiten enlaces http o https.`); el host debe contener un punto o ser `localhost` (si no: `Esa dirección no parece válida.`); vacío: `Escribe una dirección web.`; el valor es `URL.href` |
| `wifi` | `WIFI:T:<WPA\|WEP\|nopass>;S:<ssid>;P:<password>;H:<true\|false>;;`; en `S` y `P` se antepone `\` a cada `\ ; , : "`; con `nopass` se omite `P:`; `ssid` de 1–32 caracteres; con `WPA`/`WEP` la contraseña no puede estar vacía |
| `whatsapp` | se quitan todos los no-dígitos del teléfono y de la clave; si el teléfono queda en 10 dígitos se antepone la clave (por defecto `52`); el total debe tener 8–15 dígitos; `https://wa.me/<dígitos>` + `?text=<encodeURIComponent(mensaje)>` solo si el mensaje no está vacío tras `trim` |
| `texto` | tal cual; obligatorio (no vacío tras `trim`); > 1000 caracteres → `ok` con `warnings.texto`; > 2000 → `El texto supera 2000 caracteres.` (caracteres = puntos de código) |
| `email` | `mailto:<dirección>`; parámetros `subject` y `body` con `encodeURIComponent`, solo los no vacíos, en ese orden, unidos con `&` tras `?`; dirección validada con `^[^\s@]+@[^\s@]+\.[^\s@]+$` |
| `vcard` | vCard 3.0, líneas unidas con CRLF (`\r\n`), sin CRLF final: `BEGIN:VCARD`, `VERSION:3.0`, `N:<apellido>;<nombre>;;;`, `FN:<nombre apellido>`, `ORG`, `TITLE`, `TEL;TYPE=CELL`, `EMAIL`, `URL`, `ADR;TYPE=WORK:;;<calle>;<ciudad>;<estado>;<cp>;<país>`, `END:VCARD`; se omite toda línea cuyo valor esté vacío (ADR solo si todo el domicilio está vacío); en cada valor: `\`→`\\`, `,`→`\,`, `;`→`\;`, salto de línea→`\n`; `nombre` obligatorio |
| `ubicacion` | `lat` y `lng` con `^-?\d{1,3}(\.\d{1,6})?$`, `lat` en −90..90, `lng` en −180..180; formato `maps` → `https://www.google.com/maps/search/?api=1&query=<lat>,<lng>`; `geo` → `geo:<lat>,<lng>`; se usan las cadenas tal como se escribieron |
| enlace de Maps | `parseMapsLink(texto)` busca, en este orden: `!3d<lat>!4d<lng>`, `@<lat>,<lng>`, `[?&]q=`, `[?&]query=`, `[?&]ll=` (acepta `,` o `%2C`); más de 6 decimales → `toFixed(6)`; enlaces `maps.app.goo.gl` o `goo.gl/maps` → error `Los enlaces cortos (maps.app.goo.gl) no se pueden leer sin conexión. Ábrelo en tu navegador y copia el enlace completo de la barra de direcciones.`; sin coincidencia → `No encontramos coordenadas en ese enlace.` |

**StyleOptions** — el diseño del código; un solo objeto en el store.

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `dotsType` | `'square' \| 'dots' \| 'rounded' \| 'classy' \| 'classy-rounded' \| 'extra-rounded'` | por defecto `square` | Etiquetas: Cuadrados, Puntos, Redondeados, Clásicos, Clásicos redondeados, Muy redondeados |
| `dotsColor` | hex `#rrggbb` | por defecto `#26251e` | Se usa si `dotsGradient` es `null` |
| `dotsGradient` | `{ type: 'linear' \| 'radial'; rotation: number; from: string; to: string } \| null` | `rotation` en grados 0–360 | El adaptador convierte grados a radianes |
| `backgroundColor` | hex | por defecto `#ffffff` | |
| `transparentBackground` | `boolean` | por defecto `false` | Para contraste se evalúa como `#ffffff` |
| `cornersSquareType` | `'square' \| 'dot' \| 'extra-rounded'` | por defecto `square` | Cuadrado, Punto, Muy redondeado |
| `cornersSquareColor` | hex | por defecto `#26251e` | |
| `cornersDotType` | `'square' \| 'dot'` | por defecto `square` | |
| `cornersDotColor` | hex | por defecto `#26251e` | |
| `logo` | data URL PNG `\| null` | ≤ 1 048 576 bytes de origen; PNG/JPG/SVG; reescalado a ≤ 512 px | Siempre rasterizado a PNG en `<canvas>` |
| `logoSize` | `number` | 0.15–0.4, por defecto 0.3 | Fracción del lado del QR |
| `margin` | `number` entero | 0–40, por defecto 16 | En px del lienzo |
| `eccOverride` | `'auto' \| 'L' \| 'M' \| 'Q' \| 'H'` | por defecto `auto` | `auto` → `H` con logo, `M` sin logo |
| `exportSize` | `512 \| 1024 \| 2048` | por defecto 1024 | Lado del PNG exportado |

Constantes fijas del adaptador: `hideBackgroundDots: true`; tamaño de vista previa 280 px.

**Finding** — aviso de legibilidad que calcula `assessScannability(payload, style)`.

| Field | Type | Notes |
|---|---|---|
| `level` | `'warning' \| 'error'` | `error` deshabilita las descargas |
| `code` | `'low-contrast' \| 'inverted' \| 'logo-too-big' \| 'too-long'` | |
| `message` | `string` | Español; se pinta en `[data-testid="scan-findings"]` |

Reglas: el contraste se mide con la fórmula de WCAG 2.x entre el fondo (o `#ffffff` si es
transparente) y **el color de puntos menos contrastante** del conjunto {color o los dos colores
del degradado, color del marco de esquina, color del centro de esquina}; < 4.5 → `low-contrast`
(`Contraste bajo (<ratio>:1). Usa colores más oscuros sobre fondo claro; se recomienda al menos
4.5:1.`). Algún color de puntos más luminoso que el fondo → `inverted` (`Colores invertidos:
algunos lectores no leen QR invertidos.`). Logo presente, `logoSize > 0.3` y ECC efectivo
distinto de `H` → `logo-too-big` (`Logo grande sin corrección de errores H: sube la corrección
a H o reduce el logo.`). Bytes UTF-8 del payload mayores que la capacidad en modo byte de la
versión 40 para el ECC efectivo (L 2953, M 2331, Q 1663, H 1273) → `too-long` (`El contenido es
demasiado largo para un código QR con corrección <nivel>.`).

**GeneratorStore** — `{ type: QrTypeId; inputs: PayloadInputs; style: StyleOptions }`, un objeto
por isla, en memoria; se pierde al recargar (deliberado: sin historial).

**NavItem** — `{ label: string; href: string; external?: boolean; children?: NavItem[] }`. Fuente
única de encabezado y pie.

### Relationships

- `QrTypeRecord` —(1:1)→ página estática `/<slug>/`, imagen `public/og/<slug>.png`, glifo en
  `TypesGrid`, conjunto de campos en `fields.ts`, codificador en `encode.ts`. Borrar una fila
  borra la página en el siguiente build; no hay datos de usuario que se pierdan.
- `NAV` —(1:N)→ `NavItem`; el elemento "Tipos" deriva sus hijos de `QR_TYPES` (1:1 por fila).
- `GeneratorStore` —(1:1)→ `StyleOptions`, —(1:7)→ entradas de cada tipo.
- No hay borrados en cascada: nada persiste.

### Indexes

| Table | Index | Why |
|---|---|---|
| NOT APPLICABLE | — | No hay base de datos; las búsquedas son `QR_TYPES.find()` sobre 7 elementos. |

### Schema

```ts
// src/data/qr-types.ts (forma final, tras el paso 14)
export const QR_TYPE_IDS = ['url', 'wifi', 'whatsapp', 'texto', 'email', 'vcard', 'ubicacion'] as const;
export type QrTypeId = (typeof QR_TYPE_IDS)[number];
export type QrFaq = { q: string; a: string };
export type QrTypeRecord = {
  id: QrTypeId;
  slug: `qr-${QrTypeId}`;
  label: string;
  navLabel: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  steps: string[];
  faqs: QrFaq[];
};

// src/lib/payloads/result.ts
export type FieldErrors = Record<string, string>;
export type EncodeResult =
  | { ok: true; value: string; warnings?: FieldErrors }
  | { ok: false; errors: FieldErrors };

// src/lib/payloads/encode.ts
export type UrlInput = { url: string };
export type WifiInput = { ssid: string; password: string; security: 'WPA' | 'WEP' | 'nopass'; hidden: boolean };
export type WhatsappInput = { countryCode: string; phone: string; message: string };
export type TextoInput = { texto: string };
export type EmailInput = { to: string; subject: string; body: string };
export type VcardInput = {
  nombre: string; apellido: string; organizacion: string; puesto: string; telefono: string;
  email: string; sitio: string; calle: string; ciudad: string; estado: string; cp: string; pais: string;
};
export type UbicacionInput = { lat: string; lng: string; format: 'maps' | 'geo' };
export type PayloadInputs = {
  url: UrlInput; wifi: WifiInput; whatsapp: WhatsappInput; texto: TextoInput;
  email: EmailInput; vcard: VcardInput; ubicacion: UbicacionInput;
};

// src/lib/style-options.ts
export type EccLevel = 'L' | 'M' | 'Q' | 'H';
export type Gradient = { type: 'linear' | 'radial'; rotation: number; from: string; to: string };
export type StyleOptions = {
  dotsType: 'square' | 'dots' | 'rounded' | 'classy' | 'classy-rounded' | 'extra-rounded';
  dotsColor: string;
  dotsGradient: Gradient | null;
  backgroundColor: string;
  transparentBackground: boolean;
  cornersSquareType: 'square' | 'dot' | 'extra-rounded';
  cornersSquareColor: string;
  cornersDotType: 'square' | 'dot';
  cornersDotColor: string;
  logo: string | null;
  logoSize: number;
  margin: number;
  eccOverride: 'auto' | EccLevel;
  exportSize: 512 | 1024 | 2048;
};

// src/lib/scannability.ts
export type Finding = {
  level: 'warning' | 'error';
  code: 'low-contrast' | 'inverted' | 'logo-too-big' | 'too-long';
  message: string;
};
```

### Migrations

NOT APPLICABLE — no hay base de datos. Los cambios de forma de `QrTypeRecord` se hacen en el
mismo commit que actualiza todos sus consumidores; `npm run check` lo hace cumplir.

### Seed data

NOT APPLICABLE como base de datos. El equivalente es `EMPTY_INPUTS` (`src/lib/payloads/encode.ts`)
y `DEFAULT_STYLE` (`src/lib/style-options.ts`): el estado con el que arranca cada isla.

---

## 5. API Design

No hay API HTTP propia ni servidor. Esta sección documenta los dos contratos que sí existen: las
salidas estáticas no-HTML que genera el build y las interfaces de los módulos puros que consume la
isla.

### Conventions

- Base path: `/qrapido/` (de `BASE_PATH`; ver §12). Todas las rutas terminan en `/`.
- Envelope de los módulos de codificación: `EncodeResult` (§4) — una sola forma, sin excepciones;
  ningún codificador lanza por entrada inválida.
- Códigos de error: las claves de `errors` son los `name` de los campos; los mensajes están en §4.
- Validación: a mano, dentro de cada codificador puro (sin librería de esquemas: los campos son
  cadenas simples y cada regla está en §4).
- Paginación: NOT APPLICABLE — no hay listas remotas.
- Idempotencia: NOT APPLICABLE — no hay escrituras.
- Rate limits: NOT APPLICABLE — no hay servidor; GitHub Pages aplica sus propios límites de
  ancho de banda (§16).

### Routes

| Method | Path | Description | Auth | Rate limit |
|---|---|---|---|---|
| GET | `/qrapido/robots.txt` | Texto plano generado en build por `src/pages/robots.txt.ts`: `User-agent: *`, `Allow: /`, `Sitemap: <URL absoluta del índice de sitemap>` | público | el de GitHub Pages |
| GET | `/qrapido/llms.txt` | Markdown generado por `src/pages/llms.txt.ts`: título, resumen y una línea por página indexable con su URL absoluta | público | el de GitHub Pages |
| GET | `/qrapido/sitemap-index.xml` | Índice que escribe `@astrojs/sitemap` (nombre documentado por la integración) | público | el de GitHub Pages |

### Critical endpoints — full detail

Las cinco interfaces de las que depende el producto, todas puras salvo el adaptador:

1. **`encodePayload<T extends QrTypeId>(type: T, input: PayloadInputs[T]): EncodeResult`**
   (`src/lib/payloads/encode.ts`) — despacha al codificador del tipo. Reglas y mensajes: §4.
   Efectos: ninguno.
2. **`parseMapsLink(text: string): { ok: true; lat: string; lng: string } | { ok: false; error: string }`**
   (`src/lib/payloads/maps-link.ts`) — reglas en §4. Efectos: ninguno; nunca hace peticiones.
3. **`assessScannability(payload: string, style: StyleOptions): Finding[]`**
   (`src/lib/scannability.ts`) — reglas en §4. Un `error` deshabilita las descargas.
4. **`createPreview(container: HTMLElement, request: RenderRequest): { update(request: RenderRequest): void }`**
   y **`exportBlob(request: RenderRequest, extension: 'png' | 'svg'): Promise<Blob>`**
   (`src/lib/qr-renderer.ts`), con `RenderRequest = { data: string; style: StyleOptions; size: number }`.
   Mapeo a `qr-code-styling`: `type: 'svg'`, `width = height = size`, `margin`,
   `qrOptions.errorCorrectionLevel = resolveEcc(style)`, `dotsOptions` (`type`, `color` o
   `gradient` con `colorStops` `[{ offset: 0, color: from }, { offset: 1, color: to }]` y
   `rotation` en radianes), `backgroundOptions.color` (`rgba(0, 0, 0, 0)` si es transparente),
   `cornersSquareOptions`, `cornersDotOptions`, `image = logo ?? undefined`,
   `imageOptions = { hideBackgroundDots: true, imageSize: logoSize, margin: 4, saveAsBlob: false }`.
   **`saveAsBlob: false` es obligatorio:** en 1.9.2 su valor por defecto es `true` y la librería
   vuelve a descargar la imagen con `XMLHttpRequest`, que la CSP (`connect-src 'self'`) bloquea
   para un data URL; el logo desaparecería solo en producción. El tipo de
   opciones se deriva con `ConstructorParameters<typeof QRCodeStyling>[0]`, sin depender de
   nombres de tipos internos de la librería. `exportBlob` crea una instancia nueva con
   `size = style.exportSize` y devuelve `getRawData(extension)`.
5. **Nombre de descarga:** `qrapido-<QrTypeId>.<png|svg>` (`src/components/generator/export.ts`).

---

## 6. Frontend Architecture

### Routes

| Route | Page | Data source | Auth |
|---|---|---|---|
| `/qrapido/` | Inicio: hero con el generador (tipo URL), tarjetas de tipos, marquesina, privacidad, muestras, preguntas, palabra de cierre | estático: `QR_TYPES`, `NAV`, copy en `index.astro` | público |
| `/qrapido/qr-url/` … `/qrapido/qr-ubicacion/` (7) | Página por tipo: respuesta directa, generador preseleccionado, paso a paso, preguntas, otros tipos | estático: una fila de `QR_TYPES` por página (`getStaticPaths`) | público |
| `/qrapido/404.html` | 404 propia con `noindex` | estático | público |
| `/qrapido/robots.txt`, `/qrapido/llms.txt` | endpoints de texto (§5) | estático | público |

### Rendering strategy

Todo es estático (`output: 'static'` en `astro.config.mjs`), con `trailingSlash: 'always'` y
`build.format: 'directory'` (cada página es `<slug>/index.html`, que GitHub Pages sirve en
`/<slug>/` sin reescrituras). No hay adaptador SSR ni revalidación. La interactividad son
`<script>` de componentes Astro, que Vite empaqueta como módulos ES y que se ejecutan solo en el
navegador; nada se hidrata. El HTML de cada página contiene todo su texto en la respuesta del
servidor (rastreable sin JavaScript).

### Component hierarchy

```
index.astro                                   [estático]
└─ BaseLayout.astro                           [estático] <head> SEO, CSP, fuentes, tokens
   ├─ SiteHeader.astro                        [estático + <script>: disclosure "Tipos", menú móvil]
   ├─ main#contenido
   │  ├─ Hero.astro                           [estático + CSS de entrada]
   │  │  └─ Generator.astro initialType="url" [ISLA: <script> → generator-client.ts]
   │  │     ├─ fieldset "Tipo de código"      radios nativos (flechas del teclado gratis)
   │  │     ├─ TypeFields.astro               7 fieldsets; solo el activo sin `hidden`
   │  │     ├─ CustomizePanel.astro           <details> + customize-client.ts
   │  │     ├─ vista previa                   [data-testid="qr-preview"] sobre --canvas, payload en mono
   │  │     ├─ avisos                         [data-testid="scan-findings"] aria-live="polite"
   │  │     └─ descargas                      Descargar PNG · Descargar SVG · Copiar imagen + role="status"
   │  ├─ MarqueeRow.astro                     [estático + <script>: botón de pausa]
   │  ├─ TypesGrid.astro  #tipos              [estático]
   │  ├─ Privacy.astro    #privacidad         [estático]
   │  ├─ Showcase.astro                       [<script>: 4 vistas previas con qr-renderer]
   │  ├─ Faq.astro        #preguntas          [estático, <details>]
   │  └─ p.close-word "QRápido"               [estático]
   └─ SiteFooter.astro                        [estático, oscuro]

[slug].astro                                  [estático, una por fila de QR_TYPES]
└─ BaseLayout (jsonLd: FAQPage + BreadcrumbList)
   ├─ nav "Migas de pan" → h1 → p.answer (intro)
   ├─ Generator initialType={record.id}       [ISLA]
   ├─ h2 "Paso a paso" → ol (steps)
   ├─ Faq faqs={record.faqs}
   └─ "Otros tipos de QR" (las otras 6 filas)
```

### State management

Un único objeto `store` por isla en `generator-client.ts`: `{ type, inputs, style }`. Cada evento
`input`/`change` actualiza el store, recalcula `encodePayload` + `assessScannability` y llama a
`preview.update()` (agrupado con `requestAnimationFrame`). Sin librería de estado, sin
localStorage, sin hash en la URL (decidido: Non-Goal de historial). Las entradas de cada tipo se
conservan al cambiar de tipo dentro de la misma visita.

### Loading, empty, and error states

| Superficie | Cargando | Vacío | Error |
|---|---|---|---|
| Vista previa del QR | Antes de que corra el script, la tarjeta blanca muestra el texto del estado vacío (no hay spinner: el render es síncrono tras el primer cambio) | `Completa el formulario para ver tu código QR.` | Payload inválido → sin `svg` y el estado vacío; error `too-long` → mensaje en `scan-findings` y descargas deshabilitadas |
| Campos | — | Placeholder de ejemplo (`https://tusitio.mx`) + etiqueta visible siempre | Mensaje bajo el campo tras el primer `blur` o `change`, `aria-invalid="true"`, id en `aria-describedby` |
| Geolocalización | Botón con `aria-busy="true"` y texto `Buscando tu ubicación…` | — | Permiso denegado: `No diste permiso para usar tu ubicación. Escribe las coordenadas o pega un enlace de Google Maps.` · No disponible / tiempo agotado: `No pudimos obtener tu ubicación. Intenta de nuevo o escribe las coordenadas.` · Sin soporte: el botón no se muestra |
| Logo | — | Texto de ayuda `PNG, JPG o SVG de hasta 1 MB.` | `El logo pesa más de 1 MB.` · `Usa un logo PNG, JPG o SVG.` · `No pudimos leer esa imagen.` |
| Descargas / copiar | Botón deshabilitado mientras se genera el blob | Botones deshabilitados si no hay payload válido | `No se pudo copiar la imagen. Usa Descargar PNG.` en `role="status"`; si `ClipboardItem` no existe, el botón "Copiar imagen" no se muestra |
| Muestras del inicio | La tarjeta muestra su leyenda mientras se dibuja | — | Si el script falla, la leyenda sigue visible (la sección no queda en blanco) |

---

## 7. Design System

Producido con la skill `design-taste-frontend` en la fase de diseño; todos los valores son
literales y viven en `src/styles/tokens.css`. **Tipo de proyecto:** software (oficio de
herramienta para desarrolladores). **Paleta:** "Stone and blueprint".

### Colors

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--primary` | `#2456d6` | NOT APPLICABLE — un solo tema en v1 (Non-Goal) | Botón principal, enlaces sobre fondo o lienzo, anillo de foco |
| `--primary-hover` | `#1c47b8` | — | Hover del botón principal |
| `--primary-fg` | `#ffffff` | — | Texto sobre primario |
| `--background` | `#dfdedb` | — | Página |
| `--surface` | `#d3d2ce` | — | Tarjetas, marco del generador, píldoras, botón secundario |
| `--canvas` | `#ffffff` | — | Tarjeta del QR (siempre blanca), campos, avisos `.notice` |
| `--border` | `#c4c3be` | — | Divisores decorativos (sin requisito de contraste) |
| `--border-strong` | `#6b6a64` | — | Borde de campos y controles |
| `--fg` | `#26251e` | — | Texto base, color por defecto de los puntos del QR |
| `--fg-muted` | `#57564e` | — | Lead, ayudas, leyendas |
| `--destructive` | `#b42318` | — | Errores de campo (sobre fondo o lienzo, nunca sobre superficie) |
| `--warning` | `#b54708` | — | Avisos de legibilidad (solo sobre lienzo) |
| `--success` | `#067647` | — | Confirmaciones (solo sobre lienzo) |
| `--focus` | `#2456d6` | — | Anillo de foco sobre fondos claros |
| `--focus-on-dark` | `#8fb0ff` | — | Anillo de foco en el pie oscuro |
| `--footer-bg` | `#26251e` | — | Pie |
| `--footer-fg` | `#dfdedb` | — | Texto y enlaces del pie (subrayados) |
| `--footer-muted` | `#a8a7a0` | — | Créditos del pie |

**Contraste** (WCAG 2.x, luminancia relativa calculada a mano y verificada por
`src/styles/tokens.test.ts` en el paso 7):

| Par | Razón | Requisito |
|---|---|---|
| `--fg` / `--background` | 11.43:1 | 4.5 |
| `--fg` / `--surface` | 10.16:1 | 4.5 |
| `--fg` / `--canvas` | 15.38:1 | 4.5 |
| `--fg-muted` / `--background` | 5.48:1 | 4.5 |
| `--fg-muted` / `--surface` | **4.88:1** (de los más justos) | 4.5 |
| `--primary-fg` / `--primary` | 6.22:1 | 4.5 |
| `--primary-fg` / `--primary-hover` | 7.95:1 | 4.5 |
| `--primary` / `--background` | **4.62:1** (el más justo) | 4.5 |
| `--primary` / `--canvas` | 6.22:1 | 4.5 |
| `--destructive` / `--background` | **4.89:1** | 4.5 |
| `--destructive` / `--canvas` | 6.57:1 | 4.5 |
| `--warning` / `--canvas` | 5.43:1 | 4.5 |
| `--success` / `--canvas` | 5.69:1 | 4.5 |
| `--footer-fg` / `--footer-bg` | 11.43:1 | 4.5 |
| `--footer-muted` / `--footer-bg` | 6.37:1 | 4.5 |
| `--border-strong` / `--background` · `--surface` · `--canvas` | 4.03 · 3.59 · 5.43 | 3 |
| `--focus` / `--background` · `--surface` · `--canvas` | 4.62 · 4.11 · 6.22 | 3 |
| `--focus-on-dark` / `--footer-bg` | 7.19:1 | 3 |

Pares que **no** pasan y por eso están prohibidos por regla (`.claude/rules/styling.md`):
`--primary` sobre `--surface` (4.11), `--destructive` sobre `--surface` (4.35), `--warning` y
`--success` sobre `--background` (4.03 y 4.23), `--primary` sobre `--footer-bg` (2.47). Por eso
los avisos y confirmaciones viven en `.notice` con fondo `--canvas`, y los enlaces del pie usan
`--footer-fg` subrayado.

### Typography

| Role | Family | Size / line-height | Weight | Tracking |
|---|---|---|---|---|
| Display (h1 del hero) | Geist Variable | `clamp(2.25rem, 1.5rem + 3vw, 4rem)` / 1.05 | 500 | −0.045em |
| Palabra de cierre | Geist Variable | `clamp(4rem, 18vw, 16rem)` / 0.9 | 500 | −0.06em |
| Heading h2 | Geist Variable | `clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem)` / 1.15 | 500 | −0.03em |
| Heading h3 | Geist Variable | 1.25rem / 1.3 | 500 | −0.01em |
| Body | Geist Variable | 1rem / 1.6 (lead 1.125rem / 1.55, máx. 52ch) | 400 | 0 |
| Botones y etiquetas | Geist Variable | 0.9375rem / 1.2 | 500 | 0 |
| Small / ayudas | Geist Variable | 0.875rem / 1.5 | 400 | 0 |
| Mono (payload) | Geist Mono Variable | 0.875rem / 1.5 | 400 | 0 |

Mayúscula solo inicial (sentence case) en todo encabezado y botón.

**Font loading:** autoalojadas con `@fontsource-variable/geist` y `@fontsource-variable/geist-mono`,
importadas en el frontmatter de `BaseLayout.astro` (en el paso 1, en `index.astro`); los CSS del
paquete declaran `font-display: swap`. Pila de respaldo:
`'Geist Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif` y
`'Geist Mono Variable', ui-monospace, 'Cascadia Code', Consolas, monospace`.

### Spacing, radius, elevation

- Escala de espaciado (base 4 px): `--space-1` 4px · `--space-2` 8px · `--space-3` 12px ·
  `--space-4` 16px · `--space-6` 24px · `--space-8` 32px · `--space-12` 48px · `--space-16` 64px ·
  `--space-24` 96px · `--space-32` 128px.
- Radio: `--radius-card` 10px (tarjetas, marco, vista previa) · `--radius-input` 8px (campos,
  selects) · `--radius-pill` 999px (botones, píldora del hero, control segmentado).
- Sombras: `--shadow-frame: 0 1px 0 rgba(38, 37, 30, 0.06), 0 24px 64px -24px rgba(38, 37, 30, 0.28)`
  · `--shadow-lift: 0 8px 24px -12px rgba(38, 37, 30, 0.3)`.
- Ancho máximo: `.wrap { width: min(100% - 2 * var(--gutter), 1280px); margin-inline: auto }` con
  `--gutter` 24px (< 768), 40px (768–1279), 80px (≥ 1280) — bordes izquierdo y derecho iguales.
- Cortes: 768px, 1024px, 1280px, mobile-first. Funciona desde 320px.
- Objetivos táctiles: 44px de alto mínimo; a 390px los botones del hero y de descarga ocupan el
  ancho completo.

### Motion

| Interacción | Duración | Curva | Detalle |
|---|---|---|---|
| Entrada del hero (una vez al cargar) | 500ms, escalonado 60ms por elemento | `cubic-bezier(0.16, 1, 0.3, 1)` | `opacity` 0→1 y `translateY(12px)`→0 |
| Hover de tarjeta enlazada | 150ms | misma | `translateY(-2px)` + `--shadow-lift` |
| Botones | 150ms | misma | hover cambia de tono; `:active` → `scale(0.98)` |
| Subrayado de enlaces | 200ms | misma | `background-size` 0→100% |
| Cross-fade de la vista previa | 150ms | `ease-out` | `opacity` al reemplazar el SVG |
| Marquesina (único momento continuo) | 40s por vuelta, lineal, infinito | `linear` | bordes desvanecidos con `mask-image`, pausa en hover y `focus-within`, botón visible "Pausar animación"/"Reanudar animación" con `aria-pressed` |
| Luz superior del hero ("topglow") | estática | — | `radial-gradient` de `--primary` al 18% de opacidad, solo CSS |

Prohibido: aparición al hacer scroll, parallax, inclinación, carruseles, pestañas con tiempo,
WebGL. Con `prefers-reduced-motion: reduce` todo queda estático y visible: sin entrada (opacidad 1
desde el inicio), marquesina con `animation: none` (y la fila envuelve), sin cross-fade.

### Component style

Una herramienta seria y tranquila: superficies de piedra, tinta casi negra, un solo azul de plano
para la acción principal y el foco, y el QR siempre sobre una tarjeta blanca porque es lo único
que importa en pantalla. Botones píldora (uno primario azul con texto blanco, uno secundario en
`--surface` con borde `--border-strong`), un solo estilo de tarjeta (`--surface`, radio 10px, sin
sombra hasta el hover), titulares con nombres ("7 tipos de QR", "Privado por diseño") y botones
con verbo + objeto ("Descargar PNG", "Copiar imagen"). Hero centrado al estilo x.ai: píldora con
"Gratis · sin registro · sin caducidad", h1 de ≤ 36 caracteres en ≤ 2 líneas ("Generador de
códigos QR gratis"), lead gris, dos botones ("Crear mi QR" ancla a `#generador`, "Ver tipos de
QR" a `#tipos`), la línea de dato duro `7 tipos · PNG y SVG · 0 registros` en la primera pantalla
y, debajo, la ventana del generador (marco iluminado con `--shadow-frame`) que llena el resto de
la primera pantalla. Cada sección mide una o dos pantallas a 1440×900. Si un componente nuevo
necesita un color que no está en la tabla de arriba, no pertenece a este sistema. Sin testimonios
ni cifras de usuarios inventadas.

**Generador en móvil (< 1024px):** una columna en este orden — selector de tipo, vista previa
(tarjeta blanca de 240px, **no** fija, para no tapar el campo enfocado, WCAG 2.4.11), formulario,
acordeón de personalización, botones de descarga a ancho completo. **≥ 1024px:** dos columnas —
izquierda selector + formulario + personalización, derecha vista previa `position: sticky; top:
24px` con las descargas debajo.

---

## 8. Authentication & Authorization

NOT APPLICABLE — QRápido no tiene cuentas, sesiones ni datos privados: todo ocurre en el
navegador de quien lo usa y nada se guarda (cuentas e historial son Non-Goals de §1).

---

## 9. BUILD ORDER

**Esta es la sección para la que existe el blueprint.** Quien construye sigue los pasos en orden,
y un paso termina solo cuando todos sus comandos `Verify` salen con código 0 **y** los de los
pasos anteriores siguen pasando.

### The rules of a step

1. **Una sesión por paso:** máximo 5 archivos y entre 2 y 6 criterios de aceptación por paso.
2. **Cuatro campos siempre:** `Do`, `Done when`, `Verify`, `Checkpoint`, en ese orden de
   ejecución. El `Checkpoint` va al final a propósito: la etiqueta apunta a un estado ya verificado.
3. **"Done when" es observable** y está en forma EARS: **WHEN** `<disparador>` **THE SYSTEM
   SHALL** `<respuesta observable>`. Cada criterio lo decide un comando del `Verify`.
4. **"Se ve bien" está prohibido.** Lo visual que un comando no puede decidir va a §20.1.
5. **`Verify` es shell literal y multiplataforma:** solo scripts de npm (`npm run …`, `npm test`)
   y `node`/`npx`, que corren igual en Git Bash y en PowerShell. Ningún `Verify` de este blueprint
   espera un código distinto de 0: los caminos de error se prueban *dentro* de las pruebas
   (Vitest/Playwright), que salen con 0 cuando el error esperado ocurre.
6. **Un paso no está hecho hasta que sus `Verify` pasan y los anteriores también.** En cada paso,
   después de escribir los archivos y antes de correr el `Verify`, se corre `npm run format` una
   vez (formatea y aplica las correcciones seguras de Biome); así `npm run lint` nunca falla por
   estilo de comillas, sangría u orden de imports.
7. **Checkpoint en cada paso:** `git add -A && git commit -m "<id de tarea>: <título de la tarea>"`
   (por ejemplo `E1-T1: Serve the token skeleton under /qrapido/`, el mismo `id` y `title` de
   `tasks.json` y de la épica) y `git tag step-NN-<slug>`. Si un paso sale mal: `git reset --hard <etiqueta del paso anterior>`
   (por ejemplo `step-07-estilo-legibilidad`) y se reintenta; nunca se depura hacia adelante.
8. **No adelantarse.** Si el paso 9 se bloquea, se detiene y se reporta.
9. **Ningún paso rompe la puerta de uno anterior.** No hay validación de variables de entorno
   (las cuatro son opcionales con valor por defecto, §10). Las reglas de lint y de tipos están
   completas desde el paso 1 (`biome.json` y `tsconfig.json` llegan en el Bootstrap), así que
   ningún paso endurece la configuración después.
10. **Números derivados:** los conteos de tipos salen de `QR_TYPES.length` en el código y en las
    pruebas; el único número fijo que se repite, 7 tipos, es el alcance del producto (§1) y es
    igual a la longitud de `QR_TYPE_IDS` en §4.
11. **Cada `Verify` sale con 0 cuando el paso es correcto** (regla 5).
12. **Cada verificación es posible en su medio:** las cadenas exactas se prueban en Vitest
    (Node), lo visible en Playwright (Chromium), los tipos con `astro check`, las salidas del
    build con scripts de Node sobre `dist/`.
13. **El primer paso que produce algo servido lo ejecuta:** el paso 1 sirve el build bajo
    `/qrapido/` y lo abre con Playwright; cada contrato entre dos artefactos emitidos se prueba en
    el primer paso donde existen ambos lados (§19.6, tabla de reconciliación).
14. **Ningún `Verify` depende de su propio `Checkpoint`:** nada en un `Verify` mira el estado de
    git. Las aserciones sobre archivos commiteados están en el bloque `Checkpoint`, después del
    commit, o en §20.1 (`npm run check:repo`).
15. **Literales esperados escritos antes que su productor:** cada cadena exacta de las pruebas de
    los pasos 4–6 sale de una regla de §4 y de funciones definidas por especificación
    (`encodeURIComponent`, `URL.href`, `Number.prototype.toFixed`); ver *Byte-exact artifact
    reconciliation* en §19.6.
16. **Una puerta falla por la razón que dice:** como ninguna puerta espera un código distinto de
    0, ningún error de uso puede pasar por "falla esperada".

### One step, one unit — the counting rule

> **Un paso de §9 = una tarea de `tasks.json` = un bloque de tarea en un archivo de épica.**

Este build tiene **17 pasos**, 17 tareas y 17 bloques. Con 17 pasos la regla admite 2 o 3 épicas
(mínimo `ceil(17 ÷ 9) = 2`, máximo `floor(17 ÷ 5) = 3`); se usan **3**, cortadas en las fronteras
de capa:

| Épica | Pasos | Tareas |
|---|---|---|
| `01-cimientos` — toolchain, layout y codificadores puros | 1–6 | `E1-T1` … `E1-T6` |
| `02-generador` — motor de estilo, isla, formularios, personalización, descargas | 7–11 | `E2-T1` … `E2-T5` |
| `03-sitio-y-lanzamiento` — inicio, páginas SEO, superficie SEO, accesibilidad, README | 12–17 | `E3-T1` … `E3-T6` |

### Step map

| # | Step | Depends on | Touches | Gate |
|---|---|---|---|---|
| 1 | Esqueleto servido bajo `/qrapido/` con tokens | — | `src/styles/tokens.css`, `src/styles/global.css`, `src/pages/index.astro`, `public/favicon.svg`, `e2e/smoke.spec.ts` | `npm run e2e -- e2e/smoke.spec.ts` |
| 2 | Rutas con base y datos del sitio | 1 | `src/lib/paths.ts`, `src/lib/paths.test.ts`, `src/data/qr-types.ts`, `src/data/site.ts`, `src/data/site.test.ts` | `npm test -- src/lib/paths.test.ts src/data/site.test.ts` |
| 3 | Layout base con SEO, CSP, encabezado y pie | 2 | `src/layouts/BaseLayout.astro`, `src/components/layout/SiteHeader.astro`, `src/components/layout/SiteFooter.astro`, `src/pages/index.astro`, `e2e/layout.spec.ts` | `npm run e2e -- e2e/smoke.spec.ts e2e/layout.spec.ts` |
| 4 | Codificadores URL, texto y correo | 1 | `src/lib/payloads/result.ts`, `src/lib/payloads/url.ts`, `src/lib/payloads/texto.ts`, `src/lib/payloads/email.ts`, `src/lib/payloads/basic.test.ts` | `npm test -- src/lib/payloads/basic.test.ts` |
| 5 | Codificadores WhatsApp, WiFi y vCard con escapes | 4 | `src/lib/payloads/whatsapp.ts`, `src/lib/payloads/wifi.ts`, `src/lib/payloads/vcard.ts`, `src/lib/payloads/structured.test.ts` | `npm test -- src/lib/payloads/structured.test.ts` |
| 6 | Ubicación, enlace de Maps y despachador | 2, 5 | `src/lib/payloads/ubicacion.ts`, `src/lib/payloads/maps-link.ts`, `src/lib/payloads/location.test.ts`, `src/lib/payloads/encode.ts`, `src/lib/payloads/encode.test.ts` | `npm test -- src/lib/payloads/location.test.ts src/lib/payloads/encode.test.ts` |
| 7 | Opciones de estilo, legibilidad y contraste de tokens | 1 | `src/lib/style-options.ts`, `src/lib/style-options.test.ts`, `src/lib/scannability.ts`, `src/lib/scannability.test.ts`, `src/styles/tokens.test.ts` | `npm test -- src/lib/style-options.test.ts src/lib/scannability.test.ts src/styles/tokens.test.ts` |
| 8 | Adaptador de render e isla mínima (URL → SVG) | 3, 6, 7 | `src/lib/qr-renderer.ts`, `src/components/generator/Generator.astro`, `src/components/generator/generator-client.ts`, `src/pages/index.astro`, `e2e/generator.spec.ts` | `npm run e2e -- e2e/generator.spec.ts e2e/smoke.spec.ts` |
| 9 | Los siete formularios con validación y geolocalización | 8 | `src/components/generator/fields.ts`, `src/components/generator/TypeFields.astro`, `src/components/generator/Generator.astro`, `src/components/generator/generator-client.ts`, `e2e/forms.spec.ts` | `npm run e2e -- e2e/forms.spec.ts e2e/generator.spec.ts` |
| 10 | Panel de personalización y avisos de legibilidad | 9 | `src/components/generator/CustomizePanel.astro`, `src/components/generator/customize-client.ts`, `src/components/generator/Generator.astro`, `src/components/generator/generator-client.ts`, `e2e/customize.spec.ts` | `npm run e2e -- e2e/customize.spec.ts e2e/forms.spec.ts` |
| 11 | Descargas PNG/SVG y copiar imagen | 10 | `src/components/generator/export.ts`, `src/components/generator/Generator.astro`, `src/components/generator/generator-client.ts`, `e2e/export.spec.ts` | `npm run e2e -- e2e/export.spec.ts e2e/customize.spec.ts` |
| 12 | Inicio: hero, tarjetas de tipos y marquesina | 8 | `src/components/sections/Hero.astro`, `src/components/sections/TypesGrid.astro`, `src/components/sections/MarqueeRow.astro`, `src/pages/index.astro`, `e2e/home.spec.ts` | `npm run e2e -- e2e/home.spec.ts e2e/generator.spec.ts e2e/layout.spec.ts` |
| 13 | Inicio: privacidad, muestras, preguntas y cierre | 12 | `src/components/sections/Privacy.astro`, `src/components/sections/Showcase.astro`, `src/components/sections/Faq.astro`, `src/pages/index.astro`, `e2e/home.spec.ts` | `npm run e2e -- e2e/home.spec.ts e2e/generator.spec.ts` |
| 14 | Contenido SEO por tipo y JSON-LD | 2 | `src/data/qr-types.ts`, `src/data/qr-types.test.ts`, `src/lib/jsonld.ts`, `src/lib/jsonld.test.ts` | `npm test -- src/data/qr-types.test.ts src/lib/jsonld.test.ts` |
| 15 | Páginas por tipo y 404 | 13, 14 | `src/layouts/BaseLayout.astro`, `src/pages/[slug].astro`, `src/pages/404.astro`, `src/pages/index.astro`, `e2e/type-pages.spec.ts` | `npm run e2e -- e2e/type-pages.spec.ts e2e/layout.spec.ts` |
| 16 | Superficie SEO: robots, llms.txt, OG y auditoría | 15 | `src/pages/robots.txt.ts`, `src/pages/llms.txt.ts`, `scripts/capture.mjs`, `public/og/*.png` | `npm run audit:seo` |
| 17 | Accesibilidad, responsivo, presupuesto, README y licencia | 11, 16 | `e2e/a11y.spec.ts`, `e2e/responsive.spec.ts`, `README.md`, `LICENSE`, `docs/screenshots/*.png` | `npm run e2e` + `npm run check:readme` |

Orden: el paso 1 sirve el sitio bajo la base real en su propia puerta (el contrato
`astro.config.mjs` ↔ `playwright.config.ts` se prueba desde el primer minuto); los módulos puros
(4–7) no dependen de la UI y podrían correr en paralelo con el paso 3; la rebanada vertical
completa (8 → 11) va antes de pulir el inicio; el SEO y la accesibilidad cierran sobre todas las
páginas ya construidas.

---

#### Step 1 — Esqueleto servido bajo `/qrapido/` con tokens

**Do**

El Bootstrap de §10 ya copió `workspace/` (configs, workflows, scripts) e instaló dependencias.
Crea los archivos de abajo; **después** corre `npm run format` una vez (reconcilia con `biome.json`
tanto los archivos nuevos como los copiados) y solo entonces el `Verify`. El bloque
`prefers-reduced-motion` de `global.css` usa `!important` a propósito: `biome.json` apaga
`complexity.noImportantStyles` solo para ese archivo, así que `npm run lint` queda sin advertencias.
Crea:

- `src/styles/tokens.css` — todos los tokens de §7 como custom properties en `:root`: colores
  (tabla de §7, con los nombres exactos), `--font-sans`, `--font-mono`, escala de espaciado,
  radios, sombras, `--gutter` por corte, `--dur-fast: 150ms`, `--dur-base: 200ms`,
  `--dur-enter: 500ms`, `--stagger: 60ms`, `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`. Es el único
  archivo con hex literales.
- `src/styles/global.css` — reset mínimo, `body { background: var(--background); color:
  var(--fg); font-family: var(--font-sans) }`, tipografía base de §7, `.wrap`, `.sr-only`,
  `.notice` (fondo `--canvas`, borde izquierdo de 4px del color del aviso), estilo de foco
  `:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px }` y el bloque
  `@media (prefers-reduced-motion: reduce)` que anula animaciones y transiciones.
- `src/pages/index.astro` — provisional: `<html lang="es-MX">`, `<title>QRápido</title>`, importa
  `@fontsource-variable/geist`, `@fontsource-variable/geist-mono`, `../styles/tokens.css` y
  `../styles/global.css` en el frontmatter, enlaza el favicon con
  `` `${import.meta.env.BASE_URL.replace(/\/$/, '')}/favicon.svg` `` y renderiza
  `<main id="contenido"><h1>Generador de códigos QR gratis</h1></main>`.
- `public/favicon.svg` — glifo propio de 32×32: tres marcos de esquina estilo QR en `#26251e` y un
  cuadro central en `#2456d6`, con `<title>QRápido</title>`.
- `e2e/smoke.spec.ts` — abre `./` y comprueba los criterios 4–6.

**Done when**
- [ ] WHEN `npm run lint` runs from the project root THE SYSTEM SHALL exit 0 over every file copied from `workspace/` while skipping `blueprints/`
- [ ] WHEN `npm run check` runs THE SYSTEM SHALL exit 0 with 0 errors
- [ ] WHEN `npm run check:workflows` runs THE SYSTEM SHALL exit 0, confirming both workflows use only the pinned actions and call only scripts defined in `package.json`
- [ ] WHEN `e2e/smoke.spec.ts` opens `http://localhost:4321/qrapido/` THE SYSTEM SHALL receive status 200, `lang="es-MX"`, one `h1` reading `Generador de códigos QR gratis` and no response with status 400 or higher
- [ ] WHEN the smoke spec reads computed styles THE SYSTEM SHALL find the body background `rgb(223, 222, 219)` and an `h1` font family containing `Geist Variable`
- [ ] WHEN the smoke spec requests `favicon.svg` relative to the base URL THE SYSTEM SHALL receive status 200

**Verify**
```bash
npm run lint                        # expect: exit 0 — incluye los archivos copiados; blueprints/ excluido
npm run check                       # expect: exit 0, 0 errores
npm run build                       # expect: exit 0
npm run check:workflows             # expect: exit 0
npm run e2e -- e2e/smoke.spec.ts    # expect: exit 0 — build + preview en :4321/qrapido/ y prueba real
```

**Checkpoint**
```bash
git add -A && git commit -m "E1-T1: Serve the token skeleton under /qrapido/"
git tag step-01-esqueleto
git ls-files --error-unmatch package-lock.json   # expect: exit 0 — el lockfile quedó commiteado
```

---

#### Step 2 — Rutas con base y datos del sitio

**Do**

- `src/lib/paths.ts` — `joinBase(base: string, path: string): string` (asegura `/` al inicio y al
  final de `base`, quita el `/` inicial de `path`, concatena; no agrega ni quita la barra final de
  `path`) y `url(path = '')` que llama a `joinBase(import.meta.env.BASE_URL, path)`.
- `src/lib/paths.test.ts` — casos: `joinBase('/qrapido', '/qr-wifi/')` → `/qrapido/qr-wifi/`,
  `joinBase('/qrapido/', '')` → `/qrapido/`, `joinBase('/qrapido', '#generador')` →
  `/qrapido/#generador`, `joinBase('/', 'favicon.svg')` → `/favicon.svg`.
- `src/data/qr-types.ts` — `QR_TYPE_IDS`, `QrTypeId`, por ahora
  `type QrTypeRecord = { id: QrTypeId; slug: `qr-${QrTypeId}`; label: string; navLabel: string }`
  y `export const QR_TYPES: QrTypeRecord[]` con una fila por id, en el orden de `QR_TYPE_IDS`
  (valores de la tabla de §4). Sin imports en tiempo de ejecución.
- `src/data/site.ts` — exporta
  `type NavItem = { label: string; href: string; external?: boolean; children?: NavItem[] }`,
  `SITE_NAME = 'QRápido'`, `SITE_TAGLINE = 'Gratis · sin registro · sin
  caducidad'`, `REPO_URL = import.meta.env.PUBLIC_REPO_URL || 'https://github.com/'`,
  `AUTHOR_NAME = import.meta.env.PUBLIC_AUTHOR_NAME || 'QRápido'` y `NAV: NavItem[]`: "Tipos" →
  `url('#tipos')` con un hijo por fila de `QR_TYPES` (`navLabel`, `url(`${slug}/`)`),
  "Preguntas" → `url('#preguntas')`, "GitHub" → `REPO_URL` con `external: true`.
- `src/data/site.test.ts` — criterios 2 y 3.

**Done when**
- [ ] WHEN `src/lib/paths.test.ts` runs THE SYSTEM SHALL assert `joinBase('/qrapido', '/qr-wifi/')` is `/qrapido/qr-wifi/`, `joinBase('/qrapido/', '')` is `/qrapido/` and `joinBase('/qrapido', '#generador')` is `/qrapido/#generador`
- [ ] WHEN `src/data/site.test.ts` runs THE SYSTEM SHALL assert `QR_TYPES` holds exactly one record per id of `QR_TYPE_IDS`, in the same order, with unique slugs matching `^qr-[a-z]+$`
- [ ] WHEN the same test reads `NAV` THE SYSTEM SHALL find a `Tipos` item whose children list every `QR_TYPES` record in order with an `href` ending in `<slug>/`, followed by `Preguntas` and an external `GitHub` item
- [ ] WHEN `npm run check` and `npm run check:workflows` run THE SYSTEM SHALL exit 0, the latter confirming `src/data/site.ts` reads `PUBLIC_REPO_URL` and `PUBLIC_AUTHOR_NAME`

**Verify**
```bash
npm test -- src/lib/paths.test.ts src/data/site.test.ts   # expect: exit 0
npm run check                                             # expect: exit 0
npm run check:workflows                                   # expect: exit 0 — ahora también revisa site.ts
npm run lint                                              # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E1-T2: Add base-path helper and single site data source"
git tag step-02-rutas-datos
```

---

#### Step 3 — Layout base con SEO, CSP, encabezado y pie

**Do**

- `src/layouts/BaseLayout.astro` — props `title`, `description`, `path` (`''` para inicio,
  `'qr-wifi/'` para una página por tipo), `ogImage = 'og/inicio.png'`, `noindex = false`.
  Renderiza `<html lang="es-MX">`, `meta charset`, `viewport`, la CSP de §14 en
  `<meta http-equiv="Content-Security-Policy">` **solo si `import.meta.env.PROD`** (en desarrollo
  rompería el HMR), `<title>`, meta description, `<link rel="canonical" href={new URL(url(path),
  Astro.site).href}>` (se omite si `noindex`), `og:title`, `og:description`, `og:url`,
  `og:image` (absoluta), `og:type=website`, `og:locale=es_MX`,
  `twitter:card=summary_large_image`, `theme-color #dfdedb`, favicon con `url('favicon.svg')`,
  `<meta name="robots" content="noindex">` si `noindex`, los imports de fuentes y CSS que en el
  paso 1 estaban en `index.astro`, el enlace "Saltar al contenido" (`href="#contenido"`: ancla de
  la misma página, la única excepción a `url()`; primer elemento enfocable), `SiteHeader`, `<main id="contenido" tabindex="-1"><slot /></main>`,
  `SiteFooter`. La prop `jsonLd` y su render llegan en el paso 15.
- `src/components/layout/SiteHeader.astro` — marca "QRápido" enlazada a `url('')`; a ≥ 768px: botón
  "Tipos" con `aria-expanded`/`aria-controls` que abre un panel con un enlace por hijo de
  `NAV[0]` (se cierra con Escape devolviendo el foco al botón y al hacer clic fuera), enlace
  "Preguntas", enlace "GitHub" (`rel="noopener"`). A < 768px: botón "Menú" con `aria-expanded`
  que abre un panel de pantalla completa con todos los enlaces y un botón "Cerrar"; Escape lo
  cierra. No es fijo (no tapa el foco). Script en `<script>` del componente.
- `src/components/layout/SiteFooter.astro` — fondo `--footer-bg`; enlaces a los tipos, a
  "Preguntas" y a `REPO_URL`; créditos: `Hecho por <AUTHOR_NAME> · Código abierto con licencia
  MIT`, `Motor de QR: qr-code-styling (MIT)`, `Nada sale de tu navegador.`; foco con
  `--focus-on-dark`.
- `src/pages/index.astro` (editar) — usa `BaseLayout` con title `Generador de códigos QR gratis y
  sin registro | QRápido`, description `Crea códigos QR gratis para URL, WiFi, WhatsApp, texto,
  correo, contacto y ubicación. Personaliza colores y logo, descarga PNG o SVG. Todo en tu
  navegador.` y `path=''`; conserva el `h1`.
- `e2e/layout.spec.ts` — criterios 1–5.

**Done when**
- [ ] WHEN `e2e/layout.spec.ts` loads the home page THE SYSTEM SHALL find exactly one `<title>`, a non-empty meta description and `<link rel="canonical" href="http://localhost:4321/qrapido/">`
- [ ] WHEN Tab is pressed once on the home page THE SYSTEM SHALL focus a link reading `Saltar al contenido` whose `href` ends in `#contenido`
- [ ] WHEN the `Tipos` button is activated at 1280×800 THE SYSTEM SHALL set `aria-expanded="true"` and show one link per `QR_TYPES` record ending in `<slug>/`, and WHEN Escape is pressed THE SYSTEM SHALL set `aria-expanded="false"` and return focus to that button
- [ ] WHEN the viewport is 390×844 and the `Menú` button is activated THE SYSTEM SHALL set `aria-expanded="true"` and show a panel containing the `QR de WiFi` link, and Escape SHALL close it
- [ ] WHEN the production build is served THE SYSTEM SHALL include a `Content-Security-Policy` meta tag whose policy contains `connect-src 'self'` and `object-src 'none'`, and the footer SHALL contain a link whose `href` starts with `https://github.com/`

**Verify**
```bash
npm run check                                           # expect: exit 0
npm run lint                                            # expect: exit 0
npm run e2e -- e2e/smoke.spec.ts e2e/layout.spec.ts     # expect: exit 0 — el smoke del paso 1 sigue verde
```

**Checkpoint**
```bash
git add -A && git commit -m "E1-T3: Build base layout with SEO head, CSP, header, footer"
git tag step-03-layout
```

---

#### Step 4 — Codificadores URL, texto y correo

**Do**

- `src/lib/payloads/result.ts` — `FieldErrors`, `EncodeResult` (§4) y los ayudantes
  `ok(value, warnings?)` y `fail(errors)`.
- `src/lib/payloads/url.ts` — `encodeUrl({ url })` con las reglas y mensajes de §4.
- `src/lib/payloads/texto.ts` — `encodeTexto({ texto })`; vacío: `Escribe el texto que quieres
  codificar.`; aviso > 1000: `Textos de más de 1000 caracteres generan códigos densos y difíciles
  de leer.`; error > 2000: `El texto supera 2000 caracteres.`
- `src/lib/payloads/email.ts` — `encodeEmail({ to, subject, body })`; dirección inválida o vacía:
  `Escribe un correo válido, por ejemplo nombre@dominio.mx.`
- `src/lib/payloads/basic.test.ts` — un `describe` por codificador con los casos de los criterios,
  con `toBe`/`toEqual` exactos.

**Done when**
- [ ] WHEN `encodeUrl` receives `  ejemplo.com ` THE SYSTEM SHALL return `{ ok: true, value: 'https://ejemplo.com/' }`
- [ ] WHEN `encodeUrl` receives `ftp://a.mx` or `javascript:alert(1)` THE SYSTEM SHALL return `ok: false` with `errors.url` equal to `Solo se permiten enlaces http o https.`
- [ ] WHEN `encodeUrl` receives `https://hola` THE SYSTEM SHALL return `ok: false` with `errors.url` equal to `Esa dirección no parece válida.`
- [ ] WHEN `encodeTexto` receives 1001 characters THE SYSTEM SHALL return `ok: true` with a `warnings.texto` message, and WHEN it receives 2001 characters THE SYSTEM SHALL return `ok: false` with `errors.texto` equal to `El texto supera 2000 caracteres.`
- [ ] WHEN `encodeEmail` receives to `hola@qrapido.mx`, subject `Cotización` and body `Hola, ¿qué tal?` THE SYSTEM SHALL return exactly `mailto:hola@qrapido.mx?subject=Cotizaci%C3%B3n&body=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F`
- [ ] WHEN `encodeEmail` receives to `hola` THE SYSTEM SHALL return `ok: false` with an `errors.to` message, and WHEN subject and body are empty it SHALL return exactly `mailto:hola@qrapido.mx`

**Verify**
```bash
npm test -- src/lib/payloads/basic.test.ts   # expect: exit 0 — las aserciones exactas viven en la prueba
npm run check                                # expect: exit 0
npm run lint                                 # expect: exit 0 — Biome rechaza .skip/.only
```

**Checkpoint**
```bash
git add -A && git commit -m "E1-T4: Add URL, texto and email payload encoders"
git tag step-04-codificadores-basicos
```

---

#### Step 5 — Codificadores WhatsApp, WiFi y vCard con escapes

**Do**

- `src/lib/payloads/whatsapp.ts` — `encodeWhatsapp({ countryCode, phone, message })` (§4); vacío:
  `Escribe un número de WhatsApp.`; fuera de rango: `El número debe tener entre 8 y 15 dígitos,
  incluida la clave de país.`
- `src/lib/payloads/wifi.ts` — `encodeWifi({ ssid, password, security, hidden })` (§4); escape con
  un solo reemplazo `/([\\;,:"])/g` → `\\$1`; mensajes: `Escribe el nombre de la red (SSID).`,
  `El nombre de la red admite hasta 32 caracteres.`, `Escribe la contraseña de la red o elige
  "Sin contraseña".`
- `src/lib/payloads/vcard.ts` — `encodeVcard(input)` (§4); `nombre` vacío: `Escribe al menos el
  nombre.`
- `src/lib/payloads/structured.test.ts` — casos exactos con `String.raw` para las barras
  invertidas. Contacto de prueba completo: nombre `José`, apellido `Pérez, Jr.`, organizacion
  `Taller; Hnos.`, puesto vacío, telefono `+52 55 1234 5678`, email `jose@ejemplo.mx`, sitio vacío,
  calle `Av. Juárez 10`, ciudad `CDMX`, estado vacío, cp `06000`, pais `México`; esperado, línea por
  línea: `BEGIN:VCARD`, `VERSION:3.0`, `N:Pérez\, Jr.;José;;;`, `FN:José Pérez\, Jr.`,
  `ORG:Taller\; Hnos.`, `TEL;TYPE=CELL:+52 55 1234 5678`, `EMAIL:jose@ejemplo.mx`,
  `ADR;TYPE=WORK:;;Av. Juárez 10;CDMX;;06000;México`, `END:VCARD`, unidas con `\r\n`. La prueba
  compara `value.split('\r\n')` con ese arreglo y comprueba que no hay `\n` sin `\r` delante.

**Done when**
- [ ] WHEN `encodeWhatsapp` receives phone `(55) 1234-5678`, country code `52` and message `Hola, quiero información` THE SYSTEM SHALL return exactly `https://wa.me/525512345678?text=Hola%2C%20quiero%20informaci%C3%B3n`
- [ ] WHEN `encodeWhatsapp` receives phone `+34 612 345 678` and an empty message THE SYSTEM SHALL return exactly `https://wa.me/34612345678`, and WHEN it receives phone `123` it SHALL return `ok: false` with an `errors.phone` message
- [ ] WHEN `encodeWifi` receives security `WPA`, SSID `Casa;Pérez`, password `a:b,c"d\e` and hidden `false` THE SYSTEM SHALL return exactly `WIFI:T:WPA;S:Casa\;Pérez;P:a\:b\,c\"d\\e;H:false;;`
- [ ] WHEN `encodeWifi` receives security `nopass`, SSID `Invitados` and hidden `true` THE SYSTEM SHALL return exactly `WIFI:T:nopass;S:Invitados;H:true;;`, and WHEN the SSID is empty or longer than 32 characters it SHALL return `ok: false` with an `errors.ssid` message
- [ ] WHEN `encodeVcard` receives nombre `José`, apellido `Pérez, Jr.` and organizacion `Taller; Hnos.` THE SYSTEM SHALL return lines joined by CRLF that start with `BEGIN:VCARD` and `VERSION:3.0`, include `N:Pérez\, Jr.;José;;;` and `ORG:Taller\; Hnos.`, end with `END:VCARD` and contain no line for an empty field
- [ ] WHEN `encodeVcard` receives an organizacion containing a newline THE SYSTEM SHALL emit it as the two characters `\n`, and WHEN nombre is empty it SHALL return `ok: false` with an `errors.nombre` message

**Verify**
```bash
npm test -- src/lib/payloads/structured.test.ts   # expect: exit 0
npm run check                                     # expect: exit 0
npm run lint                                      # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E1-T5: Add WhatsApp, WiFi and vCard encoders with escaping"
git tag step-05-codificadores-estructurados
```

---

#### Step 6 — Ubicación, enlace de Maps y despachador

**Do**

- `src/lib/payloads/ubicacion.ts` — `encodeUbicacion({ lat, lng, format })` (§4); mensajes
  `La latitud debe estar entre -90 y 90, con hasta 6 decimales.` y `La longitud debe estar entre
  -180 y 180, con hasta 6 decimales.`
- `src/lib/payloads/maps-link.ts` — `parseMapsLink(text)` (§4, orden de patrones incluido).
- `src/lib/payloads/location.test.ts` — casos: `!3d19.4326018!4d-99.1331782` → `19.432602`,
  `-99.133178`; `https://www.google.com/maps/@19.4326077,-99.133208,15z` → `19.432608`,
  `-99.133208`; `https://maps.google.com/?q=20.6597,-103.3496`;
  `https://www.google.com/maps/search/?api=1&query=21.1619%2C-86.8515`;
  `https://maps.google.com/?ll=25.6866,-100.3161&z=12`; `https://maps.app.goo.gl/AbCdEf123`
  (error de enlace corto); `hola` (sin coordenadas).
- `src/lib/payloads/encode.ts` — tipos de entrada de §4, `encodePayload(type, input)` con un mapa
  `{ [K in QrTypeId]: (input: PayloadInputs[K]) => EncodeResult }` (el tipo mapeado obliga a cubrir
  los 7 ids) y `EMPTY_INPUTS: PayloadInputs` con los valores iniciales de §4.
- `src/lib/payloads/encode.test.ts` — un ejemplo válido por id, recorriendo `QR_TYPE_IDS`.

**Done when**
- [ ] WHEN `encodeUbicacion` receives lat `19.432608`, lng `-99.133209` and format `maps` THE SYSTEM SHALL return exactly `https://www.google.com/maps/search/?api=1&query=19.432608,-99.133209`, and with format `geo` exactly `geo:19.432608,-99.133209`
- [ ] WHEN `encodeUbicacion` receives lat `91` or lat `19.1234567` THE SYSTEM SHALL return `ok: false` with an `errors.lat` message
- [ ] WHEN `parseMapsLink` receives a link containing `!3d19.4326018!4d-99.1331782` THE SYSTEM SHALL return lat `19.432602` and lng `-99.133178`, and links using `@lat,lng`, `q=`, `query=` (including `%2C`) and `ll=` SHALL each yield their coordinates
- [ ] WHEN `parseMapsLink` receives `https://maps.app.goo.gl/AbCdEf123` THE SYSTEM SHALL return `ok: false` with an `error` that starts with `Los enlaces cortos`
- [ ] WHEN `src/lib/payloads/encode.test.ts` iterates `QR_TYPE_IDS` THE SYSTEM SHALL get `ok: true` from `encodePayload` for a valid sample of every type and `ok: false` for an empty URL
- [ ] WHEN `EMPTY_INPUTS` is read THE SYSTEM SHALL provide country code `52` for WhatsApp, security `WPA` for WiFi and format `maps` for ubicación

**Verify**
```bash
npm test -- src/lib/payloads/location.test.ts src/lib/payloads/encode.test.ts   # expect: exit 0
npm test                                                                        # expect: exit 0 — toda la suite unitaria
npm run check                                                                   # expect: exit 0
npm run lint                                                                    # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E1-T6: Add location encoder, Maps link parser and dispatcher"
git tag step-06-ubicacion
```

---

#### Step 7 — Opciones de estilo, legibilidad y contraste de tokens

**Do**

- `src/lib/style-options.ts` — `DOT_TYPES`, `CORNER_SQUARE_TYPES`, `CORNER_DOT_TYPES`,
  `EXPORT_SIZES` (`as const`), los tipos de §4, `DEFAULT_STYLE` (valores por defecto de §4),
  `resolveEcc(style)`, `clampStyle(style)` (logoSize a 0.15–0.4, margen entero a 0–40, valores de
  enumeración desconocidos → por defecto), `LOGO_MAX_BYTES = 1_048_576`, `LOGO_MAX_PX = 512` y
  `validateLogoFile({ size, type })` → `string | null` (`El logo pesa más de 1 MB.` ·
  `Usa un logo PNG, JPG o SVG.`; tipos aceptados `image/png`, `image/jpeg`, `image/svg+xml`).
- `src/lib/style-options.test.ts` — `resolveEcc`, `clampStyle` (0.9 → 0.4, 0.05 → 0.15, 55 → 40,
  −3 → 0) y `validateLogoFile` en el límite exacto.
- `src/lib/scannability.ts` — `relativeLuminance(hex)`, `contrastRatio(a, b)`, `BYTE_CAPACITY`
  (`{ L: 2953, M: 2331, Q: 1663, H: 1273 }`) y `assessScannability(payload, style)` con las reglas y
  mensajes de §4 (el byte count con `new TextEncoder().encode(payload).length`).
- `src/lib/scannability.test.ts` — `contrastRatio('#000000', '#ffffff')` cercano a 21; los casos
  de los criterios 3–5; `'a'.repeat(2331)` sin `too-long` y `'a'.repeat(2332)` con él para `M`.
- `src/styles/tokens.test.ts` — lee `src/styles/tokens.css` con
  `fs.readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')`, resuelve `var(--x)`
  recursivamente y afirma con `contrastRatio` los pares de texto (≥ 4.5) y de borde/foco (≥ 3)
  de la tabla de contraste de §7, escritos como lista en la prueba.

**Done when**
- [ ] WHEN `resolveEcc` receives `eccOverride: 'auto'` THE SYSTEM SHALL return `M` without a logo and `H` with a logo, and SHALL return any explicit override unchanged
- [ ] WHEN `validateLogoFile` receives a 1048577-byte PNG or an `image/gif` file THE SYSTEM SHALL return an error message, and SHALL return `null` for a 1048576-byte PNG
- [ ] WHEN `assessScannability` receives `DEFAULT_STYLE` and `https://ejemplo.com/` THE SYSTEM SHALL return an empty list
- [ ] WHEN dots are `#bbbbbb` on background `#ffffff` THE SYSTEM SHALL return a `low-contrast` warning, and WHEN dots are `#ffffff` on background `#26251e` THE SYSTEM SHALL return an `inverted` warning
- [ ] WHEN the payload exceeds the byte capacity of the effective level (2331 bytes for `M`, 1273 for `H`) THE SYSTEM SHALL return a `too-long` error, and WHEN a logo with size `0.35` is combined with override `M` THE SYSTEM SHALL return a `logo-too-big` warning
- [ ] WHEN `src/styles/tokens.test.ts` parses `src/styles/tokens.css` THE SYSTEM SHALL find every text pair listed in the test at 4.5:1 or more and every border and focus pair at 3:1 or more

**Verify**
```bash
npm test -- src/lib/style-options.test.ts src/lib/scannability.test.ts src/styles/tokens.test.ts   # expect: exit 0
npm run check                                                                                      # expect: exit 0
npm run lint                                                                                       # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E2-T1: Add style options, scannability checks, token contrast"
git tag step-07-estilo-legibilidad
```

---

#### Step 8 — Adaptador de render e isla mínima (URL → SVG)

**Do**

- `src/lib/qr-renderer.ts` — único importador de `qr-code-styling`
  (`import QRCodeStyling from 'qr-code-styling'`); `toLibraryOptions(request)`,
  `createPreview(container, request)` y `exportBlob(request, extension)` con el mapeo de §5.
- `src/components/generator/Generator.astro` — prop `initialType: QrTypeId`.
  `<section id="generador" data-generator aria-labelledby="generador-titulo">` con `h2` "Crea tu
  código QR" (`id="generador-titulo"`);
  `<fieldset>` con `<legend>Tipo de código</legend>` y un `<input type="radio" name="type">` por
  fila de `QR_TYPES` (etiqueta `label`), marcado el de `initialType`; por ahora solo el fieldset de
  URL con el campo "Dirección web" (`name="url"`, `type="url"`, `inputmode="url"`,
  `autocomplete="url"`, placeholder `https://tusitio.mx`); la tarjeta de vista previa
  `[data-testid="qr-preview"]` sobre `--canvas` con `role="img"` y `aria-label` actualizado, el
  estado vacío `Completa el formulario para ver tu código QR.` y `<output data-testid="payload">`
  en mono. El frontmatter **no** importa el adaptador; el `<script>` importa
  `./generator-client.ts` y llama `initGenerator` sobre cada `[data-generator]`.
- `src/components/generator/generator-client.ts` — `initGenerator(root)`: store
  `{ type, inputs: structuredClone(EMPTY_INPUTS), style: DEFAULT_STYLE }`, escucha `input`/`change`,
  llama a `encodePayload`; con `ok` actualiza la vista previa (280px) y el payload con
  `textContent`; sin `ok` quita el SVG y muestra el estado vacío.
- `src/pages/index.astro` (editar) — inserta `<Generator initialType="url" />` dentro de `main`,
  después del `h1`.
- `e2e/generator.spec.ts` — criterios 1–4 (escucha `page.on('pageerror')`).

**Done when**
- [ ] WHEN the home page loads THE SYSTEM SHALL show a `fieldset` with legend `Tipo de código` containing one radio per `QR_TYPES` record, with `Enlace (URL)` checked
- [ ] WHEN `ejemplo.com` is typed into the `Dirección web` field THE SYSTEM SHALL render an `svg` inside `[data-testid="qr-preview"]` within 5 seconds and show `https://ejemplo.com/` in `[data-testid="payload"]`
- [ ] WHEN the field holds `ftp://x.mx` THE SYSTEM SHALL remove the `svg` from the preview and show the text `Completa el formulario para ver tu código QR.`
- [ ] WHEN the generator runs on the page THE SYSTEM SHALL raise no `pageerror` event
- [ ] WHEN `npm run check` and `npm run lint` run THE SYSTEM SHALL exit 0

**Verify**
```bash
npm run check                                             # expect: exit 0
npm run lint                                              # expect: exit 0
npm test                                                  # expect: exit 0
npm run build                                             # expect: exit 0
npm run audit:budget                                      # expect: exit 0 — JS de / ≤ 120 KB gz desde que entra qr-code-styling
npm run e2e -- e2e/generator.spec.ts e2e/smoke.spec.ts    # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E2-T2: Add renderer adapter and minimal URL generator island"
git tag step-08-isla-generador
```

---

#### Step 9 — Los siete formularios con validación y geolocalización

**Do**

- `src/components/generator/fields.ts` — `FIELD_DEFS: { [K in QrTypeId]: FieldDef[] }` con `name`,
  `label`, `kind` (`text | url | email | tel | textarea | select | checkbox | number`),
  `autocomplete`, `inputmode`, `required`, `options` y `help`. Etiquetas exactas: url "Dirección
  web"; wifi "Nombre de la red (SSID)", "Seguridad" (opciones "WPA/WPA2/WPA3" = `WPA`, "WEP" =
  `WEP`, "Sin contraseña" = `nopass`), "Contraseña", "Red oculta"; whatsapp "Clave de país",
  "Número de WhatsApp" (`autocomplete="tel-national"`), "Mensaje (opcional)"; texto "Texto" (con
  contador `n / 2000`); email "Correo del destinatario" (`autocomplete="email"`), "Asunto
  (opcional)", "Cuerpo del correo (opcional)"; vcard "Nombre" (`given-name`), "Apellidos"
  (`family-name`), "Empresa" (`organization`), "Puesto" (`organization-title`), "Teléfono"
  (`tel`), "Correo" (`email`), "Sitio web" (`url`), "Calle y número" (`street-address`), "Ciudad"
  (`address-level2`), "Estado" (`address-level1`), "Código postal" (`postal-code`), "País"
  (`country-name`); ubicacion "Latitud", "Longitud", "Formato" (opciones "Enlace de Google Maps" =
  `maps`, "geo: (estándar)" = `geo`).
- `src/components/generator/TypeFields.astro` — un `<fieldset data-type>` por tipo desde
  `FIELD_DEFS`, ids `f-<tipo>-<campo>`, contenedor de error `err-<tipo>-<campo>`; solo el activo sin
  `hidden`. En ubicación añade el botón "Usar mi ubicación", el campo "Enlace de Google Maps" con
  el botón "Leer coordenadas" y un `<p role="status">`.
- `src/components/generator/Generator.astro` (editar) — reemplaza el fieldset de URL por
  `TypeFields`.
- `src/components/generator/generator-client.ts` (editar) — cambio de tipo muestra solo su
  fieldset y conserva las entradas; errores bajo el campo tras el primer `blur`/`change` con
  `aria-invalid` y `aria-describedby`; avisos en `.notice`; la contraseña de WiFi se oculta con
  `nopass`; geolocalización con `getCurrentPosition` (llena con `toFixed(6)`, mensajes de §6, el
  botón no aparece si no hay `navigator.geolocation`); "Leer coordenadas" usa `parseMapsLink`.
- `e2e/forms.spec.ts` — criterios 1–6. Geolocalización concedida con
  `context.grantPermissions(['geolocation'])` + `context.setGeolocation({ latitude: 19.4326,
  longitude: -99.1332 })`; rechazo simulado con `page.addInitScript` que reemplaza
  `navigator.geolocation.getCurrentPosition` por una llamada al callback de error con `code: 1`.

**Done when**
- [ ] WHEN the `WiFi` radio is chosen and SSID `Casa;Pérez` with password `clave123` is entered THE SYSTEM SHALL show `WIFI:T:WPA;S:Casa\;Pérez;P:clave123;H:false;;` in `[data-testid="payload"]` and an `svg` in the preview
- [ ] WHEN the WhatsApp phone `123` loses focus THE SYSTEM SHALL show an error text under the field, set `aria-invalid="true"`, list the error's id in `aria-describedby` and remove the `svg` from the preview
- [ ] WHEN geolocation is granted at 19.4326, -99.1332 and `Usar mi ubicación` is activated THE SYSTEM SHALL fill latitude `19.432600` and longitude `-99.133200`, and WHEN geolocation fails with permission denied THE SYSTEM SHALL write a message into a `role="status"` element
- [ ] WHEN `https://maps.app.goo.gl/AbCdEf123` is pasted and `Leer coordenadas` is activated THE SYSTEM SHALL show an error that starts with `Los enlaces cortos`
- [ ] WHEN the checked type radio has focus and ArrowRight is pressed THE SYSTEM SHALL check `WiFi` and show only its fieldset, and WHEN the user returns to `Enlace (URL)` THE SYSTEM SHALL keep the previously typed value
- [ ] WHEN the texto field holds 1001 characters THE SYSTEM SHALL show a warning notice and still render the `svg`

**Verify**
```bash
npm run check                                             # expect: exit 0
npm run lint                                              # expect: exit 0
npm test                                                  # expect: exit 0
npm run build                                             # expect: exit 0
npm run audit:budget                                      # expect: exit 0
npm run e2e -- e2e/forms.spec.ts e2e/generator.spec.ts    # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E2-T3: Wire all seven forms with inline validation"
git tag step-09-formularios
```

---

#### Step 10 — Panel de personalización y avisos de legibilidad

**Do**

- `src/components/generator/CustomizePanel.astro` — `<details>` con `<summary>Personalizar
  diseño</summary>` y grupos con `fieldset`/`legend`: **Puntos** (select "Estilo de puntos":
  Cuadrados, Puntos, Redondeados, Clásicos, Clásicos redondeados, Muy redondeados; radios "Color
  sólido"/"Degradado"; `input type="color"` "Color de puntos"; con degradado: select "Tipo de
  degradado" Lineal/Radial, rango "Rotación" 0–360 paso 15, colores "Color inicial" y "Color
  final"); **Fondo** ("Color de fondo", casilla "Fondo transparente"); **Esquinas** ("Estilo del
  marco": Cuadrado, Punto, Muy redondeado; "Color del marco"; "Estilo del centro": Cuadrado,
  Punto; "Color del centro"); **Logo** (`input type="file"` "Logo" con
  `accept="image/png,image/jpeg,image/svg+xml"`, ayuda `PNG, JPG o SVG de hasta 1 MB.`, rango
  "Tamaño del logo" 15–40 (%), botón "Quitar logo"); **Margen** (rango 0–40); **Corrección de
  errores** (select: "Automática", "L (7 %)", "M (15 %)", "Q (25 %)", "H (30 %)" y
  `<output data-testid="ecc-effective">` con el nivel en uso); **Tamaño de exportación** (select
  512, 1024, 2048 px; lo consume el paso 11). Debajo de la vista previa, en `Generator.astro`:
  `<ul data-testid="scan-findings" aria-live="polite">`.
- `src/components/generator/customize-client.ts` — lee los controles a `store.style` vía
  `clampStyle`; logo: `validateLogoFile` antes de leer (error bajo el campo), luego `FileReader` →
  `Image` → `<canvas>` con lado máximo `LOGO_MAX_PX` (si el SVG no trae tamaño, 512×512) →
  `toDataURL('image/png')`; `No pudimos leer esa imagen.` si falla la decodificación.
- `src/components/generator/Generator.astro` (editar) — incluye `CustomizePanel` y la lista de
  avisos.
- `src/components/generator/generator-client.ts` (editar) — tras cada cambio de estilo o contenido
  llama `assessScannability` y pinta cada `Finding` como `<li class="notice">` con `textContent`;
  actualiza `ecc-effective` con `resolveEcc`.
- `e2e/customize.spec.ts` — criterios 1–6. Logo SVG de prueba como búfer:
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64"
  fill="#2456d6"/></svg>`; logo PNG: se genera en la propia prueba con `page.evaluate` (un
  `<canvas>` de 64×64 relleno de `#2456d6`, `toDataURL('image/png')`) y se convierte con
  `Buffer.from(base64, 'base64')`; archivo grande: `Buffer.alloc(1_100_000)` con nombre
  `grande.png` y tipo `image/png`. La prueba escucha `page.on('console')` y falla si algún mensaje
  contiene `Content Security Policy`. El adaptador lleva `saveAsBlob: false` (§5): sin eso
  `qr-code-styling` 1.9.2 vuelve a pedir el data URL con `XMLHttpRequest` y la CSP lo bloquea.

**Done when**
- [ ] WHEN `Personalizar diseño` is opened and the dots color is set to `#bbbbbb` THE SYSTEM SHALL list a finding containing `Contraste bajo` in `[data-testid="scan-findings"]`
- [ ] WHEN an SVG logo under 1 MB is uploaded THE SYSTEM SHALL show `H` in `[data-testid="ecc-effective"]` and add an `image` element to the preview `svg`
- [ ] WHEN a 1100000-byte file is uploaded as the logo THE SYSTEM SHALL show `El logo pesa más de 1 MB.` and leave the preview `svg` without an `image` element
- [ ] WHEN a logo is present, its size is set to 35 % and error correction is set to `M` THE SYSTEM SHALL list a finding containing `Logo grande`
- [ ] WHEN the dots style changes from `Cuadrados` to `Puntos` THE SYSTEM SHALL re-render the preview so its `svg` markup differs from the previous render
- [ ] WHEN a PNG logo under 1 MB is uploaded in the production build that `npm run e2e` serves THE SYSTEM SHALL add an `image` element to the preview `svg` and log no `Content Security Policy` message to the console

**Verify**
```bash
npm run check                                               # expect: exit 0
npm run lint                                                # expect: exit 0
npm test                                                    # expect: exit 0
npm run build                                               # expect: exit 0
npm run audit:budget                                        # expect: exit 0
npm run e2e -- e2e/customize.spec.ts e2e/forms.spec.ts      # expect: exit 0 — build de producción, con la CSP activa
```

**Checkpoint**
```bash
git add -A && git commit -m "E2-T4: Add customization panel and scannability warnings"
git tag step-10-personalizacion
```

---

#### Step 11 — Descargas PNG/SVG y copiar imagen

**Do**

- `src/components/generator/export.ts` — `downloadQr(store, extension)`: `exportBlob` con
  `style.exportSize` → `URL.createObjectURL` → `<a download="qrapido-<type>.<ext>">` → `click()` →
  `revokeObjectURL`; `copyQr(store)`: `navigator.clipboard.write([new ClipboardItem({ 'image/png':
  blob })])`; `canCopy()` = `typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write`.
- `src/components/generator/Generator.astro` (editar) — bajo la vista previa: "Descargar PNG"
  (primario), "Descargar SVG" y "Copiar imagen" (secundarios, el último `hidden` si `!canCopy()`) y
  un `<p role="status">` para `Descarga lista: qrapido-<tipo>.<ext>`, `Imagen copiada al
  portapapeles.` y `No se pudo copiar la imagen. Usa Descargar PNG.`
- `src/components/generator/generator-client.ts` (editar) — habilita los tres botones solo con
  payload válido y sin `Finding` de nivel `error`; conecta los clics.
- `e2e/export.spec.ts` — criterios 1–5; los PNG se guardan con `download.saveAs(testInfo.outputPath(…))`
  y se leen con `fs` (firma en los bytes 0–7, ancho con `readUInt32BE(16)`); para copiar,
  `context.grantPermissions(['clipboard-read', 'clipboard-write'])`.

**Done when**
- [ ] WHEN `Descargar PNG` is activated with a valid URL THE SYSTEM SHALL start a download named `qrapido-url.png` whose bytes begin with the PNG signature and whose IHDR width equals the selected export size (1024 by default, 512 when 512 is chosen)
- [ ] WHEN `Descargar SVG` is activated THE SYSTEM SHALL start a download named `qrapido-url.svg` whose text contains `<svg`
- [ ] WHEN the active type is WiFi THE SYSTEM SHALL name the PNG download `qrapido-wifi.png`
- [ ] WHEN clipboard permissions are granted and `Copiar imagen` is activated THE SYSTEM SHALL announce `Imagen copiada al portapapeles.` in a `role="status"` element
- [ ] WHEN the payload is invalid THE SYSTEM SHALL disable `Descargar PNG`, `Descargar SVG` and `Copiar imagen`

**Verify**
```bash
npm run check                                               # expect: exit 0
npm run lint                                                # expect: exit 0
npm run build                                               # expect: exit 0
npm run audit:budget                                        # expect: exit 0
npm run e2e -- e2e/export.spec.ts e2e/customize.spec.ts     # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E2-T5: Add PNG/SVG downloads and copy-image"
git tag step-11-descargas
```

---

#### Step 12 — Inicio: hero, tarjetas de tipos y marquesina

**Do**

- `src/components/sections/Hero.astro` — capa "topglow" (CSS `radial-gradient`), píldora
  `SITE_TAGLINE`, `h1` "Generador de códigos QR gratis", lead (máx. 52ch, `--fg-muted`) `Crea tu
  código en segundos, personalízalo y descárgalo en PNG o SVG. Todo ocurre en tu navegador.`, botón
  primario "Crear mi QR" → `url('#generador')`, secundario "Ver tipos de QR" → `url('#tipos')`,
  línea de dato duro `` `${QR_TYPES.length} tipos · PNG y SVG · 0 registros` `` y, en un marco con
  `--shadow-frame`, `<Generator initialType="url" />`. Entrada: cada elemento con
  `style="--i: n"` y animación `opacity`/`translateY(12px)` de `--dur-enter` con retraso
  `calc(var(--i) * var(--stagger))`; con movimiento reducido, opacidad 1 sin animación.
- `src/components/sections/TypesGrid.astro` — `<section id="tipos">`, `h2`
  `` `${QR_TYPES.length} tipos de QR` ``, una tarjeta-enlace por fila a `url(`${slug}/`)` con
  glifo SVG en línea (`aria-hidden="true"`; `GLYPHS: Record<QrTypeId, string>`: eslabón, ondas de
  WiFi, globo de chat genérico para WhatsApp —nunca el logotipo—, líneas de texto, sobre, tarjeta
  de persona, pin), `label` y una frase de `CARD_TEXT: Record<QrTypeId, string>`; hover levanta
  2px.
- `src/components/sections/MarqueeRow.astro` — pista con "URL · WiFi · WhatsApp · Texto · Correo ·
  vCard · Ubicación · PNG · SVG" duplicada (la copia con `aria-hidden="true"`), 40s lineal infinito,
  `mask-image` en los bordes, pausa en `:hover` y `:focus-within`, botón visible "Pausar animación"
  con `aria-pressed` que alterna `animation-play-state` y su texto a "Reanudar animación".
- `src/pages/index.astro` (editar) — orden: `Hero` (que ahora contiene el `h1` y el generador),
  `MarqueeRow`, `TypesGrid`; quita el `h1` y el `Generator` sueltos de los pasos 1 y 8.
- `e2e/home.spec.ts` — criterios 1–5 (el texto del dato duro y el número de tarjetas se derivan de
  `QR_TYPES.length`).

**Done when**
- [ ] WHEN the home page loads at 1440×900 THE SYSTEM SHALL render exactly one `h1` reading `Generador de códigos QR gratis` and the line `7 tipos · PNG y SVG · 0 registros` fully inside the first 900 px
- [ ] WHEN `Crear mi QR` is activated THE SYSTEM SHALL set the URL hash to `#generador` and bring `#generador` into the viewport, and `Ver tipos de QR` SHALL link to `#tipos`
- [ ] WHEN `#tipos` renders THE SYSTEM SHALL show one link card per `QR_TYPES` record whose `href` ends in `<slug>/`
- [ ] WHEN the marquee pause button is activated THE SYSTEM SHALL set `aria-pressed="true"` and the track's `animation-play-state` SHALL be `paused`
- [ ] WHEN `prefers-reduced-motion: reduce` is emulated THE SYSTEM SHALL give the marquee track `animation-name` `none` and every hero element opacity `1`

**Verify**
```bash
npm run check                                                               # expect: exit 0
npm run lint                                                                # expect: exit 0
npm run build                                                               # expect: exit 0
npm run audit:budget                                                        # expect: exit 0
npm run e2e -- e2e/home.spec.ts e2e/generator.spec.ts e2e/layout.spec.ts    # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E3-T1: Build home hero, type cards and marquee"
git tag step-12-inicio-hero
```

---

#### Step 13 — Inicio: privacidad, muestras, preguntas y cierre

**Do**

- `src/components/sections/Privacy.astro` — `<section id="privacidad">`, `h2` "Privado por diseño",
  diagrama como `<ol>` de 3 pasos con flechas CSS: "Escribes tus datos" → "Tu navegador genera el
  código" → "PNG / SVG", y una nota `Sin servidor: nada se envía ni se guarda.` con un nodo
  "Servidor" tachado (decorativo, `aria-hidden="true"`).
- `src/components/sections/Showcase.astro` — `h2` "Personalízalo"; 4 tarjetas
  `[data-testid="showcase-qr"]` con `data-payload` = URL absoluta del inicio
  (`new URL(url(''), Astro.site).href`) y leyenda; el `<script>` importa `createPreview` y dibuja
  cada una con `DEFAULT_STYLE` más: (1) "Puntos redondeados en azul": `dotsType: 'rounded'`,
  `dotsColor: '#2456d6'`; (2) "Degradado lineal": `dotsGradient: { type: 'linear', rotation: 45,
  from: '#2456d6', to: '#26251e' }`; (3) "Esquinas suaves": `dotsType: 'extra-rounded'`,
  `cornersSquareType: 'extra-rounded'`, `cornersDotType: 'dot'`; (4) "Clásico": `dotsType:
  'classy'`. Todos sobre `#ffffff` (contraste ≥ 6.22:1, §7).
- `src/components/sections/Faq.astro` — props `id`, `title`, `faqs: QrFaq[]`; un `<details>` por
  pregunta con `<summary>` y respuesta en `<p>`. Lo reutiliza el paso 15.
- `src/pages/index.astro` (editar) — tras `TypesGrid`: `Privacy`, `Showcase`, `Faq` con
  `id="preguntas"`, título "Preguntas frecuentes" y 5 preguntas: "¿Es gratis de verdad?", "¿Los
  códigos caducan?", "¿Mis datos se envían a algún servidor?", "¿Puedo poner mi logo?", "¿Qué
  descargo, PNG o SVG?" (respuestas de 2–3 oraciones, sin cifras inventadas); al final
  `<p class="close-word">QRápido</p>` con la tipografía de cierre de §7.
- `e2e/home.spec.ts` (editar) — agrega los criterios 1–4; conserva las pruebas del paso 12.

**Done when**
- [ ] WHEN the home page renders THE SYSTEM SHALL include a `Privado por diseño` section whose diagram is an ordered list of 3 items ending in `PNG / SVG` and a note containing `Sin servidor`
- [ ] WHEN the showcase section renders THE SYSTEM SHALL show 4 `svg` codes inside `[data-testid="showcase-qr"]`, each with `data-payload` equal to `http://localhost:4321/qrapido/`
- [ ] WHEN a question summary in `#preguntas` is activated THE SYSTEM SHALL open its `details` element, and the section SHALL hold between 3 and 5 questions
- [ ] WHEN the viewport is 1440 px wide THE SYSTEM SHALL render the close word `QRápido` with a computed font size of at least 96 px
- [ ] WHEN `npm run e2e -- e2e/home.spec.ts e2e/generator.spec.ts` runs THE SYSTEM SHALL exit 0

**Verify**
```bash
npm run check                                             # expect: exit 0
npm run lint                                              # expect: exit 0
npm run build                                             # expect: exit 0
npm run audit:budget                                      # expect: exit 0 — Showcase agrega JS a /
npm run e2e -- e2e/home.spec.ts e2e/generator.spec.ts     # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E3-T2: Add privacy, showcase, FAQ and close-word sections"
git tag step-13-inicio-secciones
```

---

#### Step 14 — Contenido SEO por tipo y JSON-LD

**Do**

- `src/data/qr-types.ts` (editar) — amplía `QrTypeRecord` a la forma final de §4 y llena cada fila:
  `h1` y `title` exactos de la tabla de §4; `description` única de 120–160 caracteres; `intro` de 2–3
  oraciones que responde directamente "cómo crear un QR de <tipo>" y menciona que es gratis y que
  todo ocurre en el navegador; `steps` de 3–5 pasos que nombran los campos reales del formulario
  del paso 9; `faqs` de 3–5 preguntas propias del tipo (WiFi: redes ocultas y WEP; WhatsApp:
  número internacional y mensaje prellenado; vCard: qué datos guarda el teléfono; ubicación:
  enlaces cortos de Google Maps y formato `geo:`; URL: caducidad y edición; texto: límite de
  caracteres; correo: asunto y cuerpo). Sin estadísticas ni afirmaciones que el producto no cumpla.
  Sigue sin imports en tiempo de ejecución.
- `src/data/qr-types.test.ts` — criterios 1 y 2 (longitudes contadas con `[...s].length`;
  oraciones contadas con `s.split(/[.!?](?:\s|$)/).filter(Boolean).length`).
- `src/lib/jsonld.ts` — `webApplicationLd({ name, url, description })` (`@type: WebApplication`,
  `applicationCategory: 'UtilitiesApplication'`, `operatingSystem: 'Cualquiera (navegador web)'`,
  `inLanguage: 'es-MX'`, `browserRequirements: 'Requiere JavaScript'`, `offers: { '@type': 'Offer',
  price: '0', priceCurrency: 'MXN' }`), `faqPageLd(faqs)`, `breadcrumbLd(items: { name, url }[])` y
  `serializeLd(value)` = `JSON.stringify(value).replaceAll('<', '\\u003c')`.
- `src/lib/jsonld.test.ts` — criterios 3–5.

**Done when**
- [ ] WHEN `src/data/qr-types.test.ts` runs THE SYSTEM SHALL assert every record has a unique `title` of 10–60 characters and a unique `description` of 120–160 characters
- [ ] WHEN the same test runs THE SYSTEM SHALL assert every `intro` has 2 or 3 sentences, every `steps` array has 3–5 items and every `faqs` array has 3–5 questions ending in `?` with non-empty answers
- [ ] WHEN `faqPageLd` receives a record's FAQs THE SYSTEM SHALL return a `FAQPage` whose `mainEntity` holds one `Question` per FAQ, each with `acceptedAnswer.text` equal to the answer
- [ ] WHEN `breadcrumbLd` receives the home page and a type page THE SYSTEM SHALL return a `BreadcrumbList` with positions 1 and 2 and absolute `item` URLs
- [ ] WHEN `serializeLd` receives a string containing `</script>` THE SYSTEM SHALL return JSON that does not contain the substring `</script>`
- [ ] WHEN `npm test` runs THE SYSTEM SHALL exit 0

**Verify**
```bash
npm test -- src/data/qr-types.test.ts src/lib/jsonld.test.ts   # expect: exit 0
npm test                                                       # expect: exit 0 — site.test.ts sigue verde con el tipo ampliado
npm run check                                                  # expect: exit 0
npm run lint                                                   # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E3-T3: Write per-type SEO content and JSON-LD builders"
git tag step-14-contenido-tipos
```

---

#### Step 15 — Páginas por tipo y 404

**Do**

- `src/layouts/BaseLayout.astro` (editar) — agrega la prop `jsonLd: object[] = []` y la
  renderiza en `<head>` como `{jsonLd.map((item) => <script type="application/ld+json"
  set:html={serializeLd(item)} />)}`, con `serializeLd` de `src/lib/jsonld.ts` (paso 14).
- `src/pages/[slug].astro` — `getStaticPaths()` desde `QR_TYPES` (`params: { slug }`,
  `props: { record }`); `BaseLayout` con `title`, `description`, `path: `${slug}/``,
  `ogImage: `og/${slug}.png`` y `jsonLd: [faqPageLd(record.faqs), breadcrumbLd(migas)]`, donde
  `migas` = `[{ name: 'Inicio', url: <URL absoluta del inicio> }, { name: record.label, url: <URL
  absoluta de la página> }]` (URLs con `new URL(url(path), Astro.site).href`); cuerpo:
  `<nav aria-label="Migas de pan">` (Inicio › label), `h1`, `<p class="answer">` con `intro`,
  `<Generator initialType={record.id} />`, `h2` "Paso a paso" + `<ol>`, `Faq` con
  `id="preguntas"`, y "Otros tipos de QR" con las otras filas.
- `src/pages/404.astro` — `BaseLayout` con `noindex`, title `Página no encontrada | QRápido`, una
  descripción de 50–160 caracteres, `path: '404/'`; `h1` "No encontramos esa página", enlace "Volver al generador" → `url('')` y la
  lista de tipos.
- `src/pages/index.astro` (editar) — pasa `jsonLd: [webApplicationLd({ name: 'QRápido', url:
  <URL absoluta del inicio>, description: <la description de inicio> })]` a `BaseLayout`.
- `e2e/type-pages.spec.ts` — recorre `QR_TYPES` para los criterios 1–3; criterios 4–5 sobre `./` y
  `no-existe/`.

**Done when**
- [ ] WHEN each `QR_TYPES` slug is requested at `http://localhost:4321/qrapido/<slug>/` THE SYSTEM SHALL return 200 with the record's `h1`, its `title` and a canonical link equal to that URL
- [ ] WHEN a type page loads THE SYSTEM SHALL check that type's radio in the generator
- [ ] WHEN a type page's JSON-LD blocks are parsed THE SYSTEM SHALL find a `FAQPage` with one `Question` per record FAQ and a `BreadcrumbList` with 2 items
- [ ] WHEN the home page's JSON-LD is parsed THE SYSTEM SHALL find a `WebApplication` whose `offers.price` is `0`
- [ ] WHEN `no-existe/` is requested THE SYSTEM SHALL return status 404 with an `h1` reading `No encontramos esa página` and `<meta name="robots" content="noindex">`

**Verify**
```bash
npm run check                                               # expect: exit 0
npm run lint                                                # expect: exit 0
npm run e2e -- e2e/type-pages.spec.ts e2e/layout.spec.ts    # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E3-T4: Generate the per-type pages and the 404 page"
git tag step-15-paginas-tipo
```

---

#### Step 16 — Superficie SEO: robots, llms.txt, OG y auditoría

**Do**

- `src/pages/robots.txt.ts` — `export const GET: APIRoute = ({ site }) => new Response(texto, { headers })` con
  `User-agent: *`, `Allow: /`, línea vacía y `Sitemap: ${new URL(url('sitemap-index.xml'),
  site).href}`; `Content-Type: text/plain; charset=utf-8`.
- `src/pages/llms.txt.ts` — Markdown: `# QRápido`, una cita con el resumen (generador gratis, 7
  tipos, PNG/SVG, nada sale del navegador), `## Páginas` con `- [Generador de códigos QR](<URL
  absoluta del inicio>): generador con todos los tipos y personalización` y una línea `- [<title>](<URL absoluta>): <description>` por fila de
  `QR_TYPES`.
- `scripts/capture.mjs` — dos modos por argumento (`npm run capture -- og` y `npm run capture --
  screens`); importa `chromium` de `@playwright/test`, `QR_TYPES` de `../src/data/qr-types.ts` y
  `config` de `../astro.config.mjs`. **og:** para el inicio y cada fila, `page.setContent()` de un
  HTML de 1200×630 (fondo `#dfdedb`, marca "QRápido", píldora `Gratis · sin registro · sin
  caducidad`, titular = `h1` de la fila o "Generador de códigos QR gratis", acento `#2456d6`) con
  Geist embebida como data URL (lee
  `node_modules/@fontsource-variable/geist/index.css`, sustituye cada `url()` de CSS por el archivo
  leído en base64) y `page.screenshot` a `public/og/inicio.png` y `public/og/<slug>.png`.
  **screens:** exige `dist/`; arranca `preview({ root: process.cwd(), server: { port: 4322 },
  logLevel: 'error' })` de `astro`, captura `http://localhost:4322<base>/` a 1440×900 en
  `docs/screenshots/inicio-escritorio.png` y a 390×844 en `docs/screenshots/inicio-movil.png`, y
  llama `server.stop()`. Ambos modos cierran el navegador y salen con 0.
- `public/og/*.png` — producidos por `npm run capture -- og` (no se dibujan a mano).

**Done when**
- [ ] WHEN `npm run capture -- og` runs THE SYSTEM SHALL write `public/og/inicio.png` and one `public/og/<slug>.png` per `QR_TYPES` record, each a 1200×630 PNG
- [ ] WHEN `npm run build` runs THE SYSTEM SHALL emit `robots.txt` with a `Sitemap:` line pointing to the absolute `sitemap-index.xml` URL and `llms.txt` listing the home page and every type page with absolute URLs
- [ ] WHEN `npm run audit:seo` runs over `dist/` THE SYSTEM SHALL exit 0, having found unique titles and descriptions, one canonical per indexable page, an existing 1200×630 `og:image` per page, valid JSON-LD and every internal link resolving to a built file under the base path
- [ ] WHEN the same audit compares the sitemap with the canonical URLs THE SYSTEM SHALL find both sets equal and the 404 page absent from the sitemap

**Verify**
```bash
npm run capture -- og   # expect: exit 0 — escribe public/og/inicio.png y public/og/qr-<id>.png
npm run build           # expect: exit 0
npm run audit:seo       # expect: exit 0 — scripts/seo-audit.mjs (emitido en workspace/) decide los criterios 2–4
npm run check           # expect: exit 0
npm run lint            # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E3-T5: Add robots, llms.txt, OG images and pass the SEO audit"
git tag step-16-superficie-seo
git ls-files --error-unmatch public/og/inicio.png   # expect: exit 0 — la imagen OG quedó commiteada
```

---

#### Step 17 — Accesibilidad, responsivo, presupuesto, README y licencia

**Do**

- `e2e/a11y.spec.ts` — `test.use({ bypassCSP: true })`; para `./`, cada `${slug}/` de `QR_TYPES` y
  `no-existe/`: `new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa',
  'wcag22aa']).analyze()` y filtra `impact` `serious`/`critical` → lista vacía. Teclado: Tab hasta
  "Crear mi QR" y comprueba `outline-style` distinto de `none`. A 390×844: cada `.button`, cada
  `input`/`select`/`textarea` visible y cada etiqueta del selector de tipo mide ≥ 44px de alto.
- `e2e/responsive.spec.ts` — a 320, 390, 768 y 1440 px de ancho, para `./` y cada `${slug}/`:
  `document.documentElement.scrollWidth <= document.documentElement.clientWidth`. Red: en `./`,
  registra cada `request` mientras escribe `ejemplo.com` en "Dirección web" y espera el `svg`; toda
  URL debe empezar con `http://localhost:4321/` o ser `data:`/`blob:`.
- `README.md` — en español: `# QRápido — generador de códigos QR gratis` (primera línea), una frase,
  y las secciones `## Demo en vivo` (enlace relativo `../../deployments/github-pages`, que GitHub
  resuelve al despliegue del repo sin conocer el usuario), `## Capturas` (las dos imágenes de
  `docs/screenshots/`), `## Funciones`, `## Privacidad`, `## Stack` (incluye `qr-code-styling`),
  `## Desarrollo local` (comandos de §19.1), `## Despliegue` (Settings → Pages → Source: GitHub
  Actions) y `## Licencia` (MIT).
- `LICENSE` — texto MIT estándar, primera línea `MIT License`, `Copyright (c) 2026 Los autores de
  QRápido`.
- `docs/screenshots/*.png` — producidos por `npm run capture -- screens`.

**Done when**
- [ ] WHEN `e2e/a11y.spec.ts` runs axe with the WCAG 2.2 AA tags on the home page, every type page and the 404 page THE SYSTEM SHALL report zero `serious` or `critical` violations
- [ ] WHEN the home page is traversed with Tab THE SYSTEM SHALL show an outline style other than `none` on the focused `Crear mi QR` link, and at 390 px every `.button`, form control and type-selector label SHALL be at least 44 px tall
- [ ] WHEN `e2e/responsive.spec.ts` loads the home page and every type page at 320, 390, 768 and 1440 px wide THE SYSTEM SHALL report a `scrollWidth` no greater than the `clientWidth`
- [ ] WHEN the home page loads and generates a code THE SYSTEM SHALL issue no request outside `http://localhost:4321/` other than `data:` and `blob:` URLs
- [ ] WHEN `npm run audit:budget` runs THE SYSTEM SHALL measure the gzip size of all JavaScript reachable from `dist/index.html` at 122880 bytes or less and exit 0
- [ ] WHEN `npm run check:readme` runs THE SYSTEM SHALL exit 0, having found every required README section, both screenshots as existing PNG files and a LICENSE starting with `MIT License`

**Verify**
```bash
npm run build                 # expect: exit 0
npm run audit:budget          # expect: exit 0 — JS de / ≤ 120 KB gz
npm run e2e                   # expect: exit 0 — toda la suite, incluidas a11y y responsive
npm run capture -- screens    # expect: exit 0 — escribe docs/screenshots/inicio-escritorio.png e inicio-movil.png
npm run check:readme          # expect: exit 0
npm test                      # expect: exit 0
npm run check                 # expect: exit 0
npm run lint                  # expect: exit 0
```

**Checkpoint**
```bash
git add -A && git commit -m "E3-T6: Pass accessibility, responsive, budget; add README"
git tag step-17-accesibilidad-readme
npm run check:repo            # expect: exit 0 — las 17 etiquetas, archivos commiteados, .gitignore en el commit raíz, árbol limpio
```

---

### 9.1 Parity and cutover

NOT APPLICABLE — greenfield build, no system is being replaced.

---

## 10. Environment Setup

### Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | 24.x LTS ("Krypton"; última 24.22.3 al 2026-11-28; §11) | `node -v` → `v24.` |
| npm | ≥ 10 (viene con Node; el usuario tiene 11.19) | `npm -v` |
| Git | ≥ 2.28 (por `git init -b`), con `user.name` y `user.email` configurados | `git --version` · `git config user.email` |
| Git Bash | el que instala Git for Windows | se ejecuta el Bootstrap en Git Bash |
| Conexión a internet | solo para `npm install` y `npx playwright install chromium` | — |

### Accounts to create first

Ningún paso de §9 necesita una cuenta: todo se construye y se prueba en local. Solo el
lanzamiento (post-build, §20.1) necesita una cuenta de GitHub (https://github.com/signup) con un
repositorio público llamado `qrapido` y GitHub Pages configurado con *Source: GitHub Actions*.

### Environment variables

| Variable | Purpose | Where to get it | Required by step | Secret? |
|---|---|---|---|---|
| `SITE_URL` | Origen absoluto para canonical, Open Graph, sitemap, robots y llms.txt | En CI: `deploy.yml` la toma de `steps.pages.outputs.origin`; en local no se define (por defecto `http://localhost:4321` en `astro.config.mjs`) | ninguno — opcional en todos los pasos | no |
| `BASE_PATH` | Base de todas las rutas (`base` de Astro) | En CI: `steps.pages.outputs.base_path` (`/qrapido` para un sitio de proyecto); en local por defecto `/qrapido` | ninguno — opcional en todos los pasos | no |
| `PUBLIC_REPO_URL` | Enlace "GitHub" del menú y del pie | En CI: `${{ github.server_url }}/${{ github.repository }}`; en local por defecto `https://github.com/` | ninguno — opcional desde el paso 2, que la lee | no |
| `PUBLIC_AUTHOR_NAME` | Línea "Hecho por" del pie | En CI: `${{ github.repository_owner }}`; en local por defecto `QRápido` | ninguno — opcional desde el paso 2 | no |
| `CI` | Activa `forbidOnly`, un reintento y el reporte HTML en `playwright.config.ts` | GitHub Actions la define sola; en local no se define | ninguno | no |

No hay variables requeridas ni secretos, así que no hay validación de entorno en el arranque y
ningún paso puede romper la puerta de otro por una variable faltante. **Cómo se cargan:**
`astro.config.mjs` lee `process.env` (la terminal o el `env:` del paso de CI), **no** archivos
`.env`; `scripts/seo-audit.mjs` y `scripts/js-budget.mjs` importan `astro.config.mjs`, así que ven
exactamente los mismos valores si se corren en la misma terminal que el build; las `PUBLIC_*` las
lee Vite desde `process.env` o desde un `.env` local. Las pruebas e2e y las auditorías locales se
corren **sin** exportar `SITE_URL`/`BASE_PATH`.

### Files that must be committed

| File | Why it is committed | Ignore-file exception line |
|---|---|---|
| `.env.example` | Documenta las cuatro variables opcionales | `!.env.example` después de `.env.*` (ya está en el `.gitignore` emitido) |
| `package-lock.json` | `npm ci` en CI lo exige | — no lo cubre ningún patrón |
| `.gitignore`, `.gitattributes`, `.nvmrc` | Gobiernan git, finales de línea y runtime | — no los cubre ningún patrón |
| `package.json`, `astro.config.mjs`, `tsconfig.json`, `biome.json`, `vitest.config.ts`, `playwright.config.ts` | Configs de las que dependen todas las puertas (§19.6) | — no los cubre ningún patrón |
| `.github/workflows/ci.yml`, `.github/workflows/deploy.yml` | CI y despliegue | — no los cubre ningún patrón |
| `scripts/*.mjs` | Puertas y capturas | — no los cubre ningún patrón |
| `CLAUDE.md`, `AGENTS.md`, `.claude/settings.json`, `.claude/rules/*.md`, `.claude/skills/*/SKILL.md` | Configuración del agente | — no los cubre ningún patrón |
| `public/og/*.png`, `docs/screenshots/*.png` | Imágenes OG servidas y capturas del README | — no los cubre ningún patrón (`.gitattributes` las marca `binary`) |
| `README.md`, `LICENSE` | Portafolio | — no los cubre ningún patrón |
| `blueprints/qrapido/**` | El bundle (con `tasks.json` y su estado) viaja con el proyecto | — no lo cubre ningún patrón |

El `.gitignore` llega con la copia de `workspace/` **antes** del primer commit (ver el orden en el
bloque de abajo), y su excepción `!.env.example` está escrita en el propio archivo.
`npm run check:repo` (§20.1) comprueba cada uno de estos archivos con `git ls-files
--error-unmatch` y `git check-ignore -q --no-index`, uno por invocación.

### Bootstrap

Se ejecuta **en Git Bash**, desde la raíz fija del proyecto,
`C:/Users/Christian/Desktop/paginas/qrapido/` (la carpeta que contiene
`blueprints/qrapido/blueprint.md`; en Git Bash: `cd /c/Users/Christian/Desktop/paginas/qrapido`), y
es seguro correrlo dos veces: cada línea sale con 0 en la segunda corrida y no revierte nada. La
línea 0 detiene todo con código 1 si la terminal no está en esa raíz (una carpeta llamada
`qrapido` que contenga el bundle), para que la copia nunca caiga en otra carpeta. Si la raíz ya tenía un `CLAUDE.md` distinto antes de la copia, la copia lo
respeta (no sobrescribe): reemplázalo a mano por `blueprints/qrapido/workspace/CLAUDE.md`.

```bash
# El orden importa: copia de workspace/ (trae .gitignore con sus excepciones, .gitattributes y
# todas las configs) → repo git → primer commit → npm install → navegador de Playwright → contrato.

# 0. Comprueba que estás en la raíz del proyecto: sale 0 en la raíz legítima (en ambas corridas) y
#    1 con un mensaje en español en cualquier otra carpeta. Sin "!" para evitar la expansión de
#    historial de bash.
node -e "const p = process.getBuiltinModule('node:path'); const f = process.getBuiltinModule('node:fs'); if (p.basename(process.cwd()) === 'qrapido' && f.existsSync('blueprints/qrapido/blueprint.md')) process.exit(0); console.error('Bootstrap detenido: ejecútalo desde C:/Users/Christian/Desktop/paginas/qrapido/, la carpeta que contiene blueprints/qrapido/blueprint.md.'); process.exit(1)"

# 1. Copia el contenido de workspace/ a la raíz SIN sobrescribir nada que ya exista
#    (force:false + errorOnExist:false: los archivos presentes se saltan y la orden sale con 0).
#    Nunca se sobrescriben package.json, package-lock.json ni ningún archivo que un paso editó.
node -e "process.getBuiltinModule('node:fs').cpSync('blueprints/qrapido/workspace', '.', { recursive: true, force: false, errorOnExist: false })"

# 2. Repositorio: solo se crea si no existe (no-op en la segunda corrida).
git rev-parse --git-dir >/dev/null 2>&1 || git init -b main

# 3. Primer commit, solo si el repo aún no tiene ninguno: las etiquetas de §9 necesitan un commit
#    raíz, y .gitignore ya está en disco, así que dist/ y node_modules/ nunca entran.
git rev-parse --verify --quiet HEAD >/dev/null || { git add -A && git commit -m "chore: bootstrap desde blueprint"; }

# 4. Dependencias: instala todo lo que declara el package.json emitido y escribe package-lock.json
#    (en la segunda corrida respeta el lockfile existente).
npm install --no-audit --no-fund

# 5. Binario de Chromium para Playwright (idempotente).
npx playwright install chromium

# 6. Contrato workflows ↔ package.json ↔ .nvmrc ↔ astro.config.mjs.
npm run check:workflows
```

No hay servicios locales que levantar, migraciones ni semillas (no hay base de datos). El
lockfile se commitea en el paso 1 (su `Checkpoint` lo comprueba).

---

## 11. Dependencies

Fuente de cada versión: el informe de `stack-researcher` de esta sesión, verificado en vivo el
**2026-11-28** (URL por fila). La única excepción es `@types/node`, que el informe no cubrió:
viene de `knowledge/runtime-tracks/ts-node.md` (verificado 2026-10-17) y conserva su advertencia.
Estos valores también están escritos en los archivos ejecutables emitidos (`package.json`,
`.nvmrc`, los workflows); esta tabla es su procedencia.

### Runtime

| Package | Version | Source (registry URL or track file) | Checked | Installed by | Purpose |
|---|---|---|---|---|---|
| Node.js | 24 LTS "Krypton" (`.nvmrc` = `24`; última 24.22.3; Astro exige ≥ 22.23.4). Node 26.13.1 es el LTS más nuevo, pero se elige 24 porque es el valor por defecto de la acción de Astro | https://nodejs.org/dist/index.json | 2026-11-28 | Prerrequisito de §10 (lo instala quien construye) | Runtime de build, pruebas y scripts |
| npm | `engines` `>=10` (el usuario tiene 11.19; última 12.2.3) | https://registry.npmjs.org/-/package/npm/dist-tags | 2026-11-28 | Prerrequisito de §10 (viene con Node) | Gestor de paquetes |
| `astro` | `7.4.13` exacto (engines node ≥ 22.23.4; trae vite ^8.3.8) | https://registry.npmjs.org/-/package/astro/dist-tags | 2026-11-28 | §10 Bootstrap — `npm install --no-audit --no-fund` (lee `package.json` emitido) | Framework estático |
| `@astrojs/sitemap` | `^3.7.6` | https://registry.npmjs.org/-/package/@astrojs%2fsitemap/dist-tags | 2026-11-28 | §10 Bootstrap — `npm install` | Sitemap en build |
| `qr-code-styling` | `1.9.2` exacto (último publish 2025-04-11, poco mantenimiento → §20.2; trae tipos; export por defecto UMD) | https://registry.npmjs.org/qr-code-styling | 2026-11-28 | §10 Bootstrap — `npm install` | Motor de render QR, solo vía `src/lib/qr-renderer.ts` |
| `@fontsource-variable/geist` | `^5.3.0` | npm dist-tags (https://registry.npmjs.org/-/package/@fontsource-variable%2fgeist/dist-tags) | 2026-11-28 | §10 Bootstrap — `npm install` | Fuente de texto autoalojada |
| `@fontsource-variable/geist-mono` | `^5.3.0` | npm dist-tags (https://registry.npmjs.org/-/package/@fontsource-variable%2fgeist-mono/dist-tags) | 2026-11-28 | §10 Bootstrap — `npm install` | Fuente mono del payload |

### Development

| Package | Version | Source (registry URL or track file) | Checked | Installed by | Purpose |
|---|---|---|---|---|---|
| `typescript` | `~6.0.3` (no 7.x: `@astrojs/check` tiene peer `^5 \|\| ^6`) | https://unpkg.com/typescript@6.0/package.json | 2026-11-28 | §10 Bootstrap — `npm install` | Tipos para `astro check` |
| `@astrojs/check` | `^0.9.12` | https://registry.npmjs.org/-/package/@astrojs%2fcheck/dist-tags | 2026-11-28 | §10 Bootstrap — `npm install` | `npm run check` |
| `@biomejs/biome` | `2.6.9` exacto (el `$schema` de `biome.json` apunta a 2.6.9) | https://registry.npmjs.org/-/package/@biomejs%2fbiome/dist-tags | 2026-11-28 | §10 Bootstrap — `npm install` | Lint y formato |
| `vitest` | `^4.1.12` (peer vite `^6 \|\| ^7 \|\| ^8`, satisfecho por el vite de Astro) | https://registry.npmjs.org/-/package/vitest/dist-tags | 2026-11-28 | §10 Bootstrap — `npm install` | Pruebas unitarias |
| `@playwright/test` | `^1.65.1` | https://registry.npmjs.org/-/package/@playwright%2ftest/dist-tags | 2026-11-28 | §10 Bootstrap — `npm install`; el binario de Chromium con `npx playwright install chromium` | E2E y `scripts/capture.mjs` |
| `@axe-core/playwright` | `^4.14.1` — **peers no leídos por el investigador: verify before install** (si `npm install` reporta ERESOLVE con `@playwright/test`, ese es el conflicto) | https://registry.npmjs.org/-/package/@axe-core%2fplaywright/dist-tags | 2026-11-28 | §10 Bootstrap — `npm install` | Auditoría axe en `e2e/a11y.spec.ts` |
| `@types/node` | `^24` — **solo la mayor; no investigado en esta sesión** (el track lo instala como `@types/node@24` en su bloque Setup) | `knowledge/runtime-tracks/ts-node.md` | 2026-10-17 | §10 Bootstrap — `npm install` | Tipos de `process`, `fs`, `Buffer` en `playwright.config.ts`, pruebas e2e y `astro check` |

### GitHub Actions (fijadas en los workflows emitidos)

| Package | Version | Source (registry URL or track file) | Checked | Installed by | Purpose |
|---|---|---|---|---|---|
| `actions/checkout` | `@v7` | GitHub releases API (https://api.github.com/repos/actions/checkout/releases/latest) | 2026-11-28 | `.github/workflows/ci.yml` y `deploy.yml` (emitidos) | Clonar el repo en CI |
| `actions/setup-node` | `@v7` | GitHub releases API (https://api.github.com/repos/actions/setup-node/releases/latest) | 2026-11-28 | `.github/workflows/ci.yml` (emitido) | Node desde `.nvmrc` + caché npm |
| `actions/configure-pages` | `@v6` (v6.0.0, 2026-03-25) | https://api.github.com/repos/actions/configure-pages/releases/latest | 2026-11-28 | `.github/workflows/deploy.yml` (emitido) | Salidas `origin` y `base_path` |
| `withastro/action` | `@v6` (v6.1.4, 2026-10-23); sube el artefacto de Pages por sí misma | GitHub releases API (https://api.github.com/repos/withastro/action/releases/latest) | 2026-11-28 | `.github/workflows/deploy.yml` (emitido) | Build de Astro + artefacto |
| `actions/deploy-pages` | `@v5` | GitHub releases API (https://api.github.com/repos/actions/deploy-pages/releases/latest) | 2026-11-28 | `.github/workflows/deploy.yml` (emitido) | Publicar en Pages |

`actions/upload-pages-artifact` no se usa (no fue investigado y `withastro/action` lo cubre).

### Deliberately not used

| Rejected | Instead | Why |
|---|---|---|
| `pnpm` / corepack | npm | No instalado en la máquina; corepack frágil en Windows (§2) |
| `tailwindcss` | CSS plano + custom properties | Tamaño del proyecto; evita el choque Biome ↔ at-rules (§2) |
| `react`, `@astrojs/react` | `<script>` vanilla en componentes Astro | Una isla no justifica el runtime de hidratación |
| `typescript@7` | `typescript@~6.0.3` | Rompe las herramientas de Astro |
| `zod` u otra librería de esquemas | Validación a mano en cada codificador puro | Campos de texto simples; cada regla está en §4 |
| `qrcode`, `qr-code-generator` sueltos | `qr-code-styling` | No traen estilos de puntos, esquinas, degradado ni logo |
| `satori`, `sharp` para OG | Captura con Playwright (`scripts/capture.mjs`) | Ya está instalado; cero dependencias nuevas |
| `@astrojs/partytown`, analítica, Google Fonts | nada | Rompen la promesa de privacidad y la CSP |
| `actions/upload-pages-artifact` | `withastro/action@v6` | No investigado; la acción de Astro ya sube el artefacto |
| Un parser de YAML (`yaml`) | Verificación estructural por texto en `scripts/check-workflows.mjs` | Una dependencia más para dos archivos; el contrato que importa es textual |

---

## 12. Deployment Strategy

### Hosting

**GitHub Pages, sitio de proyecto**, en la URL que forman `https://`, el nombre de la cuenta de
GitHub del usuario y `.github.io/qrapido/` (la cuenta se resuelve en CI con `configure-pages`:
nada en el código la escribe). Plan gratuito. Build:
`withastro/action@v6` corre `npm run build` (detecta npm por `package-lock.json`) con Node 24 y
sube `dist/` como artefacto de Pages; `actions/deploy-pages@v5` lo publica. `SITE_URL` y
`BASE_PATH` llegan como `env:` del paso de build desde `actions/configure-pages@v6` (`origin` y
`base_path`), así que el mismo código sirve para `localhost:4321/qrapido/` y para producción.

### Environments

| Environment | Branch | URL | Database | Third-party mode |
|---|---|---|---|---|
| Local | cualquiera | http://localhost:4321/qrapido/ (`npm run dev` o `npm run preview`) | NOT APPLICABLE — sin base de datos | NOT APPLICABLE — sin terceros |
| Preview | PR | NOT APPLICABLE — GitHub Pages no publica vistas previas por PR; CI corre la suite completa sobre el PR | — | — |
| Production | `main` | `https://` + cuenta de GitHub + `.github.io/qrapido/` (salida `page_url` del job `deploy`) | — | — |

### CI/CD

Tier 0+ de `knowledge/capabilities/deployment.md`:

1. **`ci.yml`** (en cada `pull_request` y `push` a `main`): `npm ci` → `npx playwright install
   --with-deps chromium` → `npm run lint` → `npm run check` → `npm run check:workflows` → `npm test`
   → `npm run build` → `npm run audit:seo` → `npm run audit:budget` → `npm run e2e`. Es la misma
   puerta que §20.1.
2. **`deploy.yml`** (en `push` a `main` y manual): build con la base de Pages y despliegue.

`npm run check:workflows` (paso 1 y en CI) garantiza que cada `npm run <x>` de los workflows existe
en `package.json` y que las acciones son las fijadas en §11. **No se hace push a GitHub hasta
terminar el paso 17**: antes, `audit:seo` falla por diseño (aún no existen las páginas que audita).

### Release and rollback

Cada push a `main` es un release. Rollback: `git revert <commit>` y push (redeploy en ~2–3 minutos,
lo que tarda el workflow), o *Re-run* del último despliegue verde en la pestaña Actions. No hay
migraciones. Se ensaya una vez tras el lanzamiento (§20.1).

### Domain, DNS, TLS

Sin dominio propio (Non-Goal). TLS lo da GitHub Pages en `*.github.io` (activa *Enforce HTTPS*).
Limitaciones aceptadas: no hay cabeceras HTTP propias (la CSP va en `<meta>`, §14) y
`/qrapido/robots.txt` no es el `robots.txt` que leen los rastreadores (ese vive en la raíz del
dominio del usuario); el sitemap se envía a Search Console a mano en el lanzamiento.

---

## 13. Testing Strategy

| Layer | Framework | What it covers | Where | Runs |
|---|---|---|---|---|
| Static | `astro check` (TypeScript 6) + Biome | Tipos de `.astro` y `.ts`; lint y formato de TS/JS/JSON/CSS; `.skip`/`.only` prohibidos | todo el árbol menos `blueprints/`, `dist/`, `.astro/` | cada paso y CI |
| Unit | Vitest (entorno `node`) | Formatos exactos de los 7 codificadores y del lector de enlaces de Maps, despachador, estilo y ECC, legibilidad y capacidad, contraste de tokens, `joinBase`, datos de `QR_TYPES` y `NAV`, JSON-LD | `src/**/*.test.ts` | cada paso y CI |
| Integration | NOT APPLICABLE como capa separada — no hay servicios; la integración real (formulario → codificador → render → descarga) la prueban las e2e en un navegador | — | — |
| Build audits | Node (`scripts/*.mjs`) | SEO de `dist/`, presupuesto de JS, contrato de workflows y README | `scripts/` | pasos 1, 8–13, 16, 17 y CI |
| E2E | Playwright (Chromium) contra `astro build` + `astro preview` en `/qrapido/` | Base path, layout y menús, isla, 7 formularios, personalización, descargas, inicio, páginas por tipo, 404, axe, responsivo, red del mismo origen | `e2e/*.spec.ts` | pasos 1, 3, 8–13, 15, 17 y CI |

### Critical flows to cover E2E

1. Elegir WiFi, escribir SSID con caracteres especiales y descargar un PNG con el nombre y el
   tamaño correctos (lo que la gente imprime y pega en la pared).
2. Abrir una página por tipo bajo `/qrapido/`, que llegue con el tipo preseleccionado y que todos
   sus enlaces internos existan (el riesgo de la base de GitHub Pages).
3. Personalizar con logo y colores y recibir el aviso cuando la combinación arriesga la lectura.

### Test data

No hay base de datos. Los datos de prueba son literales dentro de cada prueba (contactos,
SSIDs, enlaces de Maps de §9), un logo SVG de 64×64 y un búfer de 1 100 000 bytes creados en la
prueba. Cada prueba de Playwright corre en su propio contexto (estado aislado, sin orden). Ningún
servicio que provisionar.

### What is deliberately not tested

- **Que el QR se escanee de verdad.** Decodificar en la prueba requiere otra librería; se acepta
  el riesgo para extremos de personalización y se mitiga con valores por defecto seguros, avisos
  probados en unitarias y un escaneo manual con dos teléfonos en §20.1.
- **La apariencia pixel a pixel** (sin regresión visual): la verificación de diseño es el contraste
  de tokens, el tamaño de objetivos, el desborde horizontal y las capturas del README.
- **Firefox y WebKit:** solo Chromium en v1, para mantener la suite corta en Windows.
- **La internals de `qr-code-styling`:** se prueba el adaptador a través de su salida (SVG con o
  sin `<image>`, ancho del PNG), no la librería.

---

## 14. Security & Secrets

| Concern | Control | Implemented in |
|---|---|---|
| Secret storage | No hay secretos. CI usa el `GITHUB_TOKEN` implícito con permisos mínimos (`contents: read`, `pages: write`, `id-token: write`) | `.github/workflows/*.yml` |
| Secret rotation | NOT APPLICABLE — no hay secretos que rotar | — |
| Input validation | Cada codificador puro valida su entrada (§4); nada se envía a ningún lado | `src/lib/payloads/*.ts` |
| Output encoding / XSS | Texto del usuario solo con `textContent`; JSON-LD con `serializeLd` (escapa `<`); Astro escapa expresiones en plantillas | `generator-client.ts`, `src/lib/jsonld.ts` |
| SQL injection | NOT APPLICABLE — sin base de datos | — |
| AuthN / AuthZ | NOT APPLICABLE — sin cuentas (§8) | — |
| CSRF | NOT APPLICABLE — no hay formularios que envíen a un servidor (`form-action 'none'`) | CSP |
| Rate limiting / abuse | NOT APPLICABLE — sin servidor; GitHub Pages aplica sus límites | — |
| Webhook verification | NOT APPLICABLE — sin webhooks | — |
| Dependency audit | `npm audit --omit=dev` manual antes de cada release; Dependabot opcional en el repo | §20.1 |
| Security headers | Sin cabeceras propias en Pages: CSP en `<meta http-equiv="Content-Security-Policy">`, solo en el build de producción: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'`. `'unsafe-inline'` cubre los scripts y estilos pequeños que Astro incrusta y los atributos `style` del SVG; el valor de la política está en `connect-src 'self'`, que impide que cualquier script envíe datos a otro origen | `src/layouts/BaseLayout.astro` |
| PII handling | Lo que se escribe (contraseña WiFi, contacto, ubicación) vive solo en memoria de la pestaña; nada se guarda ni se transmite; el logo se lee con `FileReader` local | `generator-client.ts` |
| Logging hygiene | No hay logs de servidor; el cliente no escribe en consola datos del usuario | `src/components/generator/*.ts` |

**Hard rules**
- No secret is ever committed, printed in a log, sent to an error tracker, or embedded in a
  client bundle. Anything reaching the browser is public — treat it that way.
- No hay `fetch`, `XMLHttpRequest`, `sendBeacon` ni `WebSocket` en el código del sitio.
- Las meta CSP de `<meta>` no admiten `frame-ancestors`; el riesgo de clickjacking se acepta (no hay
  acciones sensibles que secuestrar).

No se manejan datos regulados: no se almacena nada, no hay cuentas y no hay transmisión de datos
personales; por eso no aplica LFPDPPP (México) ni GDPR más allá de un aviso de privacidad, que el
sitio cubre con la sección "Privado por diseño".

---

## 15. Accessibility

**Target: WCAG 2.2 Level AA.**

### Baseline requirements

| Requirement | Rule |
|---|---|
| Semantic HTML | `header`/`nav`/`main`/`footer`, un `h1` por página (lo audita `audit:seo`), encabezados en orden, listas para listas, `fieldset`/`legend` en el selector de tipo y en cada grupo del panel |
| Keyboard | Todo operable con teclado; radios nativos (flechas cambian de tipo); `details` nativo; disclosure "Tipos" con Escape; menú móvil con Escape; enlace "Saltar al contenido" primero |
| Focus visible | `outline: 2px solid var(--focus)` (≥ 3:1 en los tres fondos claros) y `--focus-on-dark` en el pie (7.19:1) |
| Contrast | Tabla de §7, verificada por `src/styles/tokens.test.ts` |
| Forms | Etiqueta visible en cada campo; errores en texto bajo el campo con `aria-invalid` y `aria-describedby`; `autocomplete` en los datos personales de vCard, correo y WhatsApp (1.3.5) |
| Images | Glifos decorativos con `aria-hidden="true"`; la vista previa del QR es `role="img"` con `aria-label` que incluye el contenido codificado |
| Motion | `prefers-reduced-motion: reduce` apaga la entrada, la marquesina y el cross-fade; la marquesina tiene botón de pausa (2.2.2) |
| Zoom / reflow | Sin scroll horizontal de 320 a 1440 px (lo prueba `e2e/responsive.spec.ts`) |
| Live regions | Avisos de legibilidad en `aria-live="polite"`; geolocalización, copia y descarga en `role="status"` |

### WCAG 2.2 additions — the ones most often missed

| SC | Requirement |
|---|---|
| 2.4.11 Focus Not Obscured (Min) | Encabezado no fijo; la vista previa no es fija en móvil (§7), así que nada tapa el campo enfocado |
| 2.5.7 Dragging Movements | Los rangos (rotación, tamaño de logo, margen) son `input type="range"` nativos, operables con flechas; no hay arrastre obligatorio |
| 2.5.8 Target Size (Min) | ≥ 44 px de alto en botones, campos y etiquetas del selector a 390 px (lo prueba `e2e/a11y.spec.ts`) |
| 3.3.7 Redundant Entry | Las entradas de cada tipo se conservan al cambiar de tipo y volver |
| 3.3.8 Accessible Authentication (Min) | NOT APPLICABLE — no hay autenticación; nunca se bloquea pegar en ningún campo |

### Verification

```bash
npm run e2e -- e2e/a11y.spec.ts   # expect: exit 0 — 0 violaciones serious/critical en las 9 rutas
```

Pasadas manuales antes del lanzamiento (§20.1): recorrido solo con teclado del flujo "crear y
descargar un QR de WiFi", una pasada con NVDA + Firefox sobre el mismo flujo y una pasada a 200% de
zoom a 320 px.

---

## 16. Observability & Cost

### Instrumentation

| Signal | Tool | What it captures | Who looks at it |
|---|---|---|---|
| Errors | NOT APPLICABLE — sin rastreador de errores (enviaría datos a un tercero y rompe la CSP); los errores se reportan como issues del repo | — | el autor |
| Logs | GitHub Actions | Logs de CI y despliegue | el autor, cuando un workflow falla |
| Metrics | Google Search Console | Impresiones, clics y páginas indexadas, sin scripts en el sitio | el autor, semanal |
| Uptime | GitHub Pages status (https://www.githubstatus.com) | Disponibilidad de la plataforma | el autor, si alguien reporta caída |

### The metrics that matter for this project

| Metric | Target | Alert at |
|---|---|---|
| Páginas indexadas (Search Console) | 8 de 8 a las 4 semanas | < 8 a las 6 semanas → revisar sitemap y canonical |
| Impresiones por página de tipo | crecimiento mes a mes | 0 en una página tras 8 semanas → revisar su intro y su título |
| JS de `/` gzip | ≤ 120 KB | cualquier CI rojo en `audit:budget` |
| Workflow `Deploy` | verde en cada push a `main` | un fallo |

### Health check

NOT APPLICABLE como endpoint — es un sitio estático. El equivalente es el workflow de despliegue
verde y la prueba manual de §20.1 contra la URL de producción.

### Cost model

| Service | Free tier | Cost at v1 scale | Cost at 10× | Cliff to watch |
|---|---|---|---|---|
| GitHub Pages | Repos públicos; límite blando de 100 GB/mes de ancho de banda | $0 | $0 | ~100 GB/mes: cada visita pesa unos cientos de KB; harían falta cientos de miles de visitas al mes |
| GitHub Actions | Minutos ilimitados en repos públicos | $0 | $0 | Ninguno mientras el repo sea público |
| Search Console | gratis | $0 | $0 | — |

**Costo mensual estimado al lanzar: $0.** La única línea con techo es el ancho de banda de Pages;
si se acercara, la palanca es mover el mismo `dist/` a Cloudflare Pages sin cambiar código.

---

## 17. Model Routing

NOT APPLICABLE — this project does not call an LLM at runtime.

---

## 18. Skills to Use During Build

Ningún comando `Verify` depende de que una skill esté instalada: si falta, se sigue con las reglas
de este blueprint (§7 para diseño, §6 para estados, §15 para accesibilidad) y se anota el respaldo
en una línea en el mensaje del commit.

| Skill | Build steps | Why | Install |
|---|---|---|---|
| `emil-design-eng` (se activa sola) | 12 | Afinar la entrada del hero, el hover y la marquesina con las duraciones de §7 (hazle una pregunta concreta) | `npx skills@latest add emilkowalski/skills` |
| `/humanizalo` | 13, 14 | Pulir la copy del inicio, las intros y las preguntas por tipo en español natural | `git clone https://github.com/Hainrixz/humanizalo.git ~/.claude/skills/humanizalo` (el registro la marca con último push 2026-03-22: revisa el repo antes) |
| `playwright-cli` (se activa sola) | 8–13, 15, 17 | Escribir y depurar las pruebas e2e | `npm install -g @playwright/cli@latest` y luego `playwright-cli install --skills` |
| `/claude-seo-ai:audit` (y `:geo`, `:score`) | después del 16 | Auditoría SEO clásica y de motores de respuesta sobre el build | `/plugin marketplace add Hainrixz/claude-seo-ai`, `/plugin install claude-seo-ai@claude-seo-ai`, `/reload-plugins` |

---

## 19. Agent Workspace

Modo bundle: cada artefacto de esta sección es un archivo real en
`blueprints/qrapido/workspace/`, en la misma ruta que ocupará en el proyecto. El builder copia
**el contenido de ese directorio** a la raíz del proyecto con una sola orden, la línea 1 del
Bootstrap de §10:

```bash
node -e "process.getBuiltinModule('node:fs').cpSync('blueprints/qrapido/workspace', '.', { recursive: true, force: false, errorOnExist: false })"   # copia solo lo que falta; nunca sobrescribe; sale 0 también en la segunda corrida
```

**Por qué esta forma y no `cp -Rn` ni `rsync`:** corre igual en Git Bash y en PowerShell (Node ya
es prerrequisito), `force: false` nunca pisa un archivo existente y `errorOnExist: false` hace que
saltarlo no sea un error — el código de salida es 0 en la primera y en la segunda corrida (`cp -Rn`
sale con 1 en BSD/macOS cuando salta; `rsync` no viene en Windows). **Archivos que nunca se
sobrescriben** una vez presentes: `package.json`, `package-lock.json` y todo archivo que un paso
editó. Si alguna vez hace falta restaurar un archivo emitido, se borra ese archivo y se vuelve a
correr la línea.

Todos los archivos emitidos cumplen las puertas del propio blueprint: JSON y TS/JS con 2 espacios,
comillas simples en JS/TS, punto y coma, comas finales, ancho 100 y LF, que es exactamente lo que
fija el `biome.json` emitido (no hay scaffold que genere otra config). Markdown, YAML, SVG y
`.astro` están excluidos de Biome en `biome.json` (`!**/*.md`, `!**/*.yml`, `!**/*.svg`,
`!**/*.astro`). Cada paso corre `npm run format` después de escribir sus archivos y antes de
`npm run lint`, lo que absorbe cualquier diferencia mínima de formato. Los scripts emitidos no
producen advertencias de Biome; el `!important` del bloque de movimiento reducido de
`src/styles/global.css` está permitido con un `overrides` de `biome.json`
(`complexity.noImportantStyles: "off"` solo para ese archivo).

`.claude/commands/` no existe en este bundle ni se crea nunca.

### 19.1 `CLAUDE.md`

Archivo: `workspace/CLAUDE.md` (154 líneas). Contenido completo:

```markdown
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
```

### 19.2 `AGENTS.md`

Archivo: `workspace/AGENTS.md`. Contenido completo:

```markdown
# QRápido — instrucciones para agentes

Generador web gratuito de códigos QR que corre 100% en el navegador; sitio estático Astro
publicado en GitHub Pages bajo `/qrapido/`.

## Comandos

| Tarea | Comando |
|---|---|
| Instalar | `npm install --no-audit --no-fund` · CI: `npm ci` |
| Navegador de pruebas | `npx playwright install chromium` |
| Desarrollo | `npm run dev` — http://localhost:4321/qrapido/ |
| Build | `npm run build` |
| Tipos | `npm run check` |
| Lint + formato | `npm run lint` · corregir: `npm run format` |
| Unitarias | `npm test` · un archivo: `npm test -- <ruta>` |
| E2E | `npm run e2e` · un archivo: `npm run e2e -- <ruta>` |
| Auditorías | `npm run audit:seo` · `npm run audit:budget` |
| Contratos | `npm run check:workflows` · `npm run check:readme` · `npm run check:repo` |

Raíz del proyecto: `C:/Users/Christian/Desktop/paginas/qrapido/`. En cada tarea: escribe los
archivos, `npm run format`, luego sus comandos `verify`.

**Gate:** `npm run lint && npm run check && npm test` antes de dar por hecha cualquier tarea.
En E1-T1 todavía no hay pruebas unitarias; `npm test` aplica desde E1-T2.

## No negociable

1. Nada sale del navegador: sin `fetch`, sin analítica, sin cookies, sin almacenamiento.
2. Ningún Non-Goal del blueprint §1 se construye, aunque parezca pequeño.
3. Nunca escribas a mano el número de tipos de QR; deriva de `QR_TYPES.length`.
4. Nunca commitees secretos, `.env`, `dist/` ni `node_modules/`.
5. Nunca edites un comando `verify` ni marques una tarea hecha con un comando en rojo.
6. Cada tarea termina con su commit y su etiqueta `checkpoint` exacta de `tasks.json`.

Arquitectura completa, fronteras y tokens de diseño: `CLAUDE.md` en este directorio. Orden de
construcción: `blueprints/qrapido/tasks.json` y `blueprints/qrapido/epics/`.
```

### 19.3 `.claude/settings.json`

Archivo: `workspace/.claude/settings.json`. Cada comando de cada bloque `Verify` de §9, de cada
`Checkpoint`, del Bootstrap de §10 y de §20.1 tiene su entrada exacta; las líneas con `&&` se
separaron en subcomandos (`git add -A` · `git commit -m …`). Ningún intérprete suelto, ningún
`npx:*` ni `sh -c`: los únicos `node -e` permitidos son las líneas 0 y 1 exactas del Bootstrap. Ningún `Verify`
usa `test`, así que no hay entrada `Bash(test:*)`.

```json
{
  "permissions": {
    "allow": [
      "Bash(node -e \"const p = process.getBuiltinModule('node:path'); const f = process.getBuiltinModule('node:fs'); if (p.basename(process.cwd()) === 'qrapido' && f.existsSync('blueprints/qrapido/blueprint.md')) process.exit(0); console.error('Bootstrap detenido: ejecútalo desde C:/Users/Christian/Desktop/paginas/qrapido/, la carpeta que contiene blueprints/qrapido/blueprint.md.'); process.exit(1)\")",
      "Bash(node -e \"process.getBuiltinModule('node:fs').cpSync('blueprints/qrapido/workspace', '.', { recursive: true, force: false, errorOnExist: false })\")",
      "Bash(npm install --no-audit --no-fund)",
      "Bash(npm ci)",
      "Bash(npm audit --omit=dev)",
      "Bash(npx playwright install chromium)",
      "Bash(npm run format)",
      "Bash(npm run lint)",
      "Bash(npm run check)",
      "Bash(npm run build)",
      "Bash(npm run preview:*)",
      "Bash(npm test)",
      "Bash(npm test:*)",
      "Bash(npm run e2e)",
      "Bash(npm run e2e:*)",
      "Bash(npm run capture:*)",
      "Bash(npm run audit:seo)",
      "Bash(npm run audit:budget)",
      "Bash(npm run check:workflows)",
      "Bash(npm run check:readme)",
      "Bash(npm run check:repo)",
      "Bash(npm run ci)",
      "Bash(git rev-parse:*)",
      "Bash(git init -b main)",
      "Bash(git add -A)",
      "Bash(git commit -m:*)",
      "Bash(git tag:*)",
      "Bash(git status:*)",
      "Bash(git diff:*)",
      "Bash(git log:*)",
      "Bash(git ls-files:*)",
      "Bash(git check-ignore:*)",
      "Bash(git rev-list:*)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*.local)",
      "Bash(git push:*)",
      "Bash(git clean:*)",
      "Bash(npm publish:*)"
    ]
  }
}
```

Las reglas `deny` desalientan pero no aíslan: un script que abra `.env` por su cuenta no lo
detienen. En este proyecto no hay secretos, así que no hace falta más que eso (§14).

### 19.4 Project skills — `.claude/skills/<name>/SKILL.md`

| Skill | Triggers on | What it automates |
|---|---|---|
| `agregar-tipo-qr` (`workspace/.claude/skills/agregar-tipo-qr/SKILL.md`) | "agrega un QR de …", "nuevo tipo de QR", "soporta SMS/teléfono/evento" | Los 5 puntos de contacto de un tipo nuevo (`qr-types.ts`, codificador + prueba, `encode.ts`, `fields.ts` + glifo, `capture -- og`) y su verificación con `npm test`, `check`, `build`, `audit:seo`, `e2e` |
| `puerta-de-aceptacion` (`workspace/.claude/skills/puerta-de-aceptacion/SKILL.md`) | "verifica todo", "¿está listo para publicar?", antes de push a `main` | La puerta global de §20.1 en orden, con las condiciones de entorno correctas |

Cada `SKILL.md` lleva frontmatter `name` y `description` (cuándo usarla), pasos, bloque `Verify` y
"No hagas". El contenido completo vive en los archivos emitidos.

### 19.5 `.claude/rules/*.md`

| File | `paths` globs | Covers |
|---|---|---|
| `.claude/rules/payloads.md` | `src/lib/payloads/**`, `src/lib/style-options.ts`, `src/lib/scannability.ts`, `src/data/qr-types.ts` | Pureza (sin DOM ni `import.meta.env`), sintaxis borrable, especificadores `.ts`, firma `EncodeResult`, claves de error = `name` de campo, pruebas con cadenas exactas y `String.raw` |
| `.claude/rules/astro-components.md` | `src/pages/**`, `src/layouts/**`, `src/components/**/*.astro` | `url()` para todo enlace, barra final, `BaseLayout`, un `h1`, `qr-code-styling` fuera del frontmatter, HTML estricto de Astro 7, `serializeLd`, glifo genérico para WhatsApp |
| `.claude/rules/client-scripts.md` | `src/components/generator/**`, `Showcase.astro`, `MarqueeRow.astro`, `SiteHeader.astro`, `src/lib/qr-renderer.ts` | Adaptador único, store único sin almacenamiento ni `fetch`, `textContent`, errores accesibles, regiones `role="status"`, logo ≤ 1 MB reescalado, nombre de descarga |
| `.claude/rules/styling.md` | `src/styles/**`, `src/components/**/*.astro`, `src/layouts/**` | Literales solo en `tokens.css`, pares de contraste prohibidos, foco, mobile-first, objetivos de 44 px, movimiento y su apagado |
| `.claude/rules/e2e.md` | `e2e/**`, `playwright.config.ts` | `goto` relativo sin `/` inicial, conteos desde `QR_TYPES`, selectores accesibles con `exact`, sin `waitForTimeout`, no reusar `npm run dev`, permisos por contexto, `bypassCSP` solo en a11y |

Cada archivo lleva frontmatter `description` y `paths`, y menos de 60 líneas.

### 19.6 Verify-critical config and local infrastructure

Todos los archivos que algún `Verify` necesita para poder correr están emitidos completos bajo
`workspace/`, en su ruta del proyecto. Ningún `Verify` necesita un servicio (no hay base de datos,
cola ni caché), así que no hay archivo de servicios locales.

| File | Path in the project | Which `Verify` commands need it | Resolution/env handling it carries | Bundle-path exclusion |
|---|---|---|---|---|
| Manifiesto | `package.json` | todos (cada `npm run …`, `npm test`) | `"type": "module"`; todas las dependencias de §11 declaradas, así que el Bootstrap las instala de una vez; `engines` | n/a — npm no recorre subcarpetas sin `workspaces` (no se declara ninguno) |
| Config de Astro | `astro.config.mjs` | 1, 3, 8–13, 15–17 (`build`, `check`, `e2e`, `audit:*`) | Lee `process.env.SITE_URL`/`BASE_PATH` con valores por defecto (sin cargador de `.env`: no lo necesita, ver §10); `trailingSlash: 'always'`; `devToolbar` apagado para que no contamine e2e ni axe | n/a — Astro solo lee `src/` y `public/` |
| TypeScript | `tsconfig.json` | todos los `npm run check` | Extiende `astro/tsconfigs/strict`; `allowImportingTsExtensions`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noEmit` | `"exclude": ["dist", "node_modules", "blueprints", "playwright-report", "test-results"]` |
| Biome | `biome.json` | todos los `npm run lint` | `noFocusedTests`/`noSkippedTests` en error; `overrides` apaga `complexity.noImportantStyles` solo en `src/styles/global.css`; ordena imports; no resuelve módulos | `"!!**/blueprints"` en `files.includes` (exclusión forzada: el escáner ni entra, así que nunca ve el `biome.json` del bundle como segunda raíz) |
| Vitest | `vitest.config.ts` | 2, 4–7, 14 y cada `npm test` | Entorno `node`; `include: ['src/**/*.test.ts']`; los módulos probados son puros y resuelven por Vite sin alias; nada lee variables de entorno salvo `site.ts` (Vite expone `import.meta.env` en Vitest) | `exclude: ['e2e/**', 'blueprints/**', 'node_modules/**', 'dist/**']` |
| Playwright | `playwright.config.ts` | 1, 3, 8–13, 15, 17 (`npm run e2e`) | `baseURL` `http://localhost:4321/qrapido/`; `webServer` `npm run build && npm run preview -- --port 4321`; lee `CI` (la define GitHub Actions) | `testIgnore: ['**/blueprints/**']` (y `testDir: 'e2e'`) |
| Ignore de git | `.gitignore` | Checkpoints y `npm run check:repo` | `!.env.example` después de `.env.*` | n/a — `blueprints/` se commitea a propósito |
| Atributos de git | `.gitattributes` | `npm run lint` tras un clon nuevo en Windows | `* text=auto eol=lf`: sin esto, `core.autocrlf` dejaría CRLF y Biome (`lineEnding: lf`) fallaría | n/a |
| Runtime | `.nvmrc` | `npm run check:workflows` | `24` | n/a |
| Contrato de workflows | `scripts/check-workflows.mjs` | 1, 2 y Bootstrap | Lee `package.json`, `.nvmrc`, `astro.config.mjs`, `src/data/site.ts` como texto; no importa módulos ni lee entorno | n/a — lee rutas fijas |
| Auditoría SEO | `scripts/seo-audit.mjs` | 16 | Importa `../astro.config.mjs` (mismo `site`/`base` que el build, misma terminal) y `../src/data/qr-types.ts` (tipos borrados por Node 24) | n/a — solo recorre `dist/` |
| Presupuesto de JS | `scripts/js-budget.mjs` | 8–13, 17 | Importa `../astro.config.mjs` para la base | n/a — solo lee `dist/` |
| Contrato del README | `scripts/check-readme.mjs` | 17 | Ninguno | n/a — rutas fijas |
| Puerta del repo | `scripts/check-repo.mjs` | Checkpoint del 17 y §20.1 | Lee `blueprints/qrapido/tasks.json` a propósito (las etiquetas salen de ahí) | n/a — lee rutas fijas |
| Workflows | `.github/workflows/ci.yml`, `.github/workflows/deploy.yml` | `npm run check:workflows` (1, 2) | `env:` de `SITE_URL`, `BASE_PATH`, `PUBLIC_REPO_URL`, `PUBLIC_AUTHOR_NAME` en el paso de build | n/a — no recorren el árbol |
| Variables documentadas | `.env.example` | ninguno (documentación) | — | n/a |

**No se emite ningún archivo que un paso deba escribir.** `scripts/capture.mjs`, las pruebas, los
componentes y `README.md` los escribe su paso (§3).

#### Resolution convention matrix

**La convención, escrita una vez:** especificadores relativos con extensión explícita **`.ts`**
(`import { ok } from './result.ts'`), `import type` para todo lo que sea solo tipo, sin alias
(`@/`) y sin archivos barril. Las únicas importaciones de paquetes son nombres planos
(`qr-code-styling`, `astro/config`, `@playwright/test`, `vitest`).

| Context | Command that exercises it | Convention as it appears there | Config + literal setting that makes it work |
|---|---|---|---|
| Código de la app (Astro/Vite) | `npm run build` | `import { url } from '../lib/paths.ts'` en `.astro` y `.ts` | Vite resuelve `.ts` explícito sin configuración; `astro.config.mjs` no declara alias |
| Chequeo de tipos | `npm run check` | mismo | `tsconfig.json` — `"allowImportingTsExtensions": true` + `"noEmit": true` (la primera exige la segunda) y `"verbatimModuleSyntax": true` |
| Pruebas unitarias | `npm test` | mismo en `src/**/*.test.ts` | `vitest.config.ts` — sin `resolve.alias`; Vite resuelve `.ts` explícito |
| Pruebas e2e | `npm run e2e` | `import { QR_TYPES } from '../src/data/qr-types.ts'` en `e2e/*.spec.ts` | Playwright transforma TS y resuelve la extensión explícita; `qr-types.ts` no importa nada en tiempo de ejecución, así que no arrastra módulos que necesiten Vite |
| Scripts sueltos de Node | `npm run audit:seo`, `npm run capture -- og` | `import { QR_TYPES } from '../src/data/qr-types.ts'` desde `.mjs` | Node 24 quita tipos de forma nativa y resuelve el especificador **literalmente** (por eso `.ts` y no `.js`); `tsconfig.json` — `"erasableSyntaxOnly": true` garantiza que `qr-types.ts` no use `enum`/`namespace`, que Node no puede borrar; la regla de `.claude/rules/payloads.md` prohíbe imports de ejecución en ese archivo |
| Build emitido | `npm run build` | Vite reescribe todo a chunks `.js` con hash en `dist/_astro/` | Ningún ajuste: `noEmit` significa que `tsc` nunca emite; el único emisor es Vite |
| Biome | `npm run lint` | no resuelve módulos | — (solo ordena imports) |

#### Cross-artifact value reconciliation

| Shared value | Single source — the file that decides it | Literal value | Every other place it appears | Compared |
|---|---|---|---|---|
| Base path | `astro.config.mjs` — `base` (por defecto) | `/qrapido` | `playwright.config.ts` `use.baseURL` y `webServer.url` (`http://localhost:4321/qrapido/`) · `scripts/seo-audit.mjs` y `js-budget.mjs` (importan `config.base`) · `scripts/capture.mjs` (importa `config`) · URLs de los criterios de los pasos 1, 3, 13, 15 · §10 · en CI: `steps.pages.outputs.base_path` | yes |
| Origen local | `astro.config.mjs` — `site` (por defecto) | `http://localhost:4321` | `playwright.config.ts` `baseURL` · canonical esperado en el paso 3 · `data-payload` del paso 13 · prueba de red del paso 17 · §10 | yes |
| Puerto | `astro.config.mjs` — `server.port` | `4321` | `playwright.config.ts` `webServer.command` (`--port 4321`) y `url` · §19.1 · e2e (el modo `screens` usa `4322` a propósito, para no chocar) | yes |
| Versión mayor de Node | `.nvmrc` | `24` | `deploy.yml` `node-version: 24` · `ci.yml` `node-version-file: .nvmrc` · `check-workflows.mjs` compara las dos · §10 · §11 | yes |
| Nombres de scripts | `package.json` — `scripts` | `lint`, `check`, `check:workflows`, `test`, `build`, `audit:seo`, `audit:budget`, `e2e` (los que usa CI) | `ci.yml` `run:` · `check-workflows.mjs` verifica cada `npm run <x>` · §9 `Verify` · §19.1 · §19.3 · §20.1 | yes |
| Variables de entorno | `astro.config.mjs` (`SITE_URL`, `BASE_PATH`) y `src/data/site.ts` (`PUBLIC_REPO_URL`, `PUBLIC_AUTHOR_NAME`) | esos cuatro nombres | `deploy.yml` `env:` · `.env.example` · §10 · §19.1 · `check-workflows.mjs` verifica ambos lados | yes |
| Directorio de salida | Astro (por defecto) | `dist` | `.gitignore` `dist/` · `biome.json` `!!**/dist` · `tsconfig.json` `exclude` · `vitest.config.ts` `exclude` · `seo-audit.mjs`, `js-budget.mjs`, `capture.mjs` · `withastro/action` (sube `dist/`) | yes |
| Ruta del bundle | estructura del proyecto | `blueprints` / `blueprints/qrapido` | `biome.json` `!!**/blueprints` · `tsconfig.json` `exclude` · `vitest.config.ts` `exclude` · `playwright.config.ts` `testIgnore` · Bootstrap (`blueprints/qrapido/workspace`) · `check-repo.mjs` (`blueprints/qrapido/tasks.json`) | yes |
| Raíces de pruebas | `vitest.config.ts` `include` / `playwright.config.ts` `testDir` | `src/**/*.test.ts` / `e2e` | §3 · `vitest.config.ts` excluye `e2e/**` | yes |
| Imágenes OG | `src/layouts/BaseLayout.astro` (`ogImage` por defecto) y `src/pages/[slug].astro` | `og/inicio.png`, `og/<slug>.png` | `scripts/capture.mjs` (modo og, paso 16) · `seo-audit.mjs` lo comprueba leyendo el HTML · §3 · `check-repo.mjs` (`public/og/inicio.png`) | yes |
| Capturas del README | `scripts/capture.mjs` (modo screens, paso 16) | `docs/screenshots/inicio-escritorio.png`, `docs/screenshots/inicio-movil.png` | `README.md` · `check-readme.mjs` `REQUIRED_IMAGES` · `check-repo.mjs` `COMMITTED` · §3 | yes |
| Índice de sitemap | `@astrojs/sitemap` (nombre documentado) | `sitemap-index.xml` | `src/pages/robots.txt.ts` · `seo-audit.mjs` (sigue la línea `Sitemap:` y verifica que el archivo exista) | yes |
| Nombres de fuente | `@fontsource-variable/*` | `Geist Variable`, `Geist Mono Variable` | `tokens.css` `--font-sans`/`--font-mono` · `e2e/smoke.spec.ts` · §7 | yes |
| Nombre de descarga | `src/components/generator/export.ts` | `qrapido-<QrTypeId>.<png\|svg>` | `e2e/export.spec.ts` · §5 · `.claude/rules/client-scripts.md` | yes |
| Acciones fijadas | §11 | `actions/checkout@v7`, `actions/setup-node@v7`, `actions/configure-pages@v6`, `withastro/action@v6`, `actions/deploy-pages@v5` | `ci.yml` · `deploy.yml` · `check-workflows.mjs` `ALLOWED_ACTIONS` | yes |

Primer paso donde existen ambos lados de cada contrato y su `Verify` lo ejerce: base, origen,
puerto, fuentes → **paso 1** (`npm run e2e -- e2e/smoke.spec.ts` sirve el build real bajo
`/qrapido/`); Node, scripts, acciones, `SITE_URL`/`BASE_PATH` → **paso 1** y Bootstrap
(`npm run check:workflows`); `PUBLIC_*` → **paso 2** (`check:workflows` lee `site.ts`); imágenes OG
y sitemap → **paso 16** (`audit:seo`); capturas → **paso 17** (`check:readme`); nombre de
descarga → **paso 11**; presupuesto de JS → **paso 8** (`audit:budget`).

#### Byte-exact artifact reconciliation

Este blueprint no emite archivos dorados ni snapshots. Los únicos literales que se comparan
carácter por carácter son las cadenas esperadas de las pruebas unitarias de los pasos 4–6 y 9, que
el paso escribe antes que su productor. Cada una se reconcilió contra §4 y contra el comportamiento
que fija la especificación del lenguaje (no la versión del motor):

| Byte-exact artifact | Authored by | First diffed at | Blueprint rules that constrain it | Runtime call that produces it, on the §11 pin | Both confirmed |
|---|---|---|---|---|---|
| `https://ejemplo.com/` | paso 4 (`basic.test.ts`) | paso 4 | §4 url: `trim`, prefijo `https://`, valor = `URL.href` | `new URL('https://ejemplo.com').href` → `https://ejemplo.com/` (serializador WHATWG URL: barra final en ruta vacía) | yes |
| `mailto:hola@qrapido.mx?subject=Cotizaci%C3%B3n&body=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F` | paso 4 | paso 4 | §4 email: orden `subject` luego `body`, `encodeURIComponent`, unidos con `&` | `encodeURIComponent('Cotización')` → `Cotizaci%C3%B3n`; `encodeURIComponent('Hola, ¿qué tal?')` → `Hola%2C%20%C2%BFqu%C3%A9%20tal%3F` (ECMA-262: UTF-8 en mayúsculas; `,` `?` `¿` y espacio se escapan) | yes |
| `https://wa.me/525512345678?text=Hola%2C%20quiero%20informaci%C3%B3n` | paso 5 | paso 5 | §4 whatsapp: solo dígitos, clave `52` antepuesta a 10 dígitos | `encodeURIComponent('Hola, quiero información')` → `Hola%2C%20quiero%20informaci%C3%B3n` | yes |
| `WIFI:T:WPA;S:Casa\;Pérez;P:a\:b\,c\"d\\e;H:false;;` y `WIFI:T:nopass;S:Invitados;H:true;;` | paso 5 | paso 5 | §4 wifi: orden T/S/P/H, escape de `\ ; , : "`, sin `P:` con `nopass` | concatenación de cadenas; ninguna llamada del motor interviene | yes |
| Líneas vCard (`N:Pérez\, Jr.;José;;;` y las demás del paso 5) | paso 5 | paso 5 | §4 vcard: orden de líneas, CRLF sin final, omisión de vacíos, escapes | concatenación de cadenas | yes |
| `19.432602` / `-99.133178` / `19.432608` | paso 6 (`location.test.ts`) | paso 6 | §4 enlace de Maps: más de 6 decimales → `toFixed(6)` | `(19.4326018).toFixed(6)` → `19.432602`; `(-99.1331782).toFixed(6)` → `-99.133178`; `(19.4326077).toFixed(6)` → `19.432608` (ninguno está en un empate de redondeo) | yes |
| `19.432600` / `-99.133200` | paso 9 (`forms.spec.ts`) | paso 9 | §6 geolocalización: llenar con `toFixed(6)` | `(19.4326).toFixed(6)` → `19.432600`; `(-99.1332).toFixed(6)` → `-99.133200` | yes |
| `WIFI:T:WPA;S:Casa\;Pérez;P:clave123;H:false;;` | paso 9 | paso 9 | mismo que la fila de WiFi | concatenación | yes |

Los textos de error que comparan las pruebas (por ejemplo `Solo se permiten enlaces http o
https.`) son literales de §4/§9 que el propio código devuelve, no mensajes del motor; ninguna prueba compara un
mensaje de excepción de JavaScript.

---

## 20. Acceptance Gate, Risks & Decision Log

### 20.1 Global acceptance gate

El proyecto está **terminado** cuando cada comando de abajo sale con 0 en un clon limpio, desde la
raíz, sin `npm run dev` abierto y sin `SITE_URL`/`BASE_PATH` exportadas. Es lo mismo que corre CI.

```bash
npm ci                    # expect: exit 0, sin cambios en package-lock.json
npm run lint              # expect: exit 0, 0 errores
npm run check             # expect: exit 0, 0 errores
npm run check:workflows   # expect: exit 0
npm test                  # expect: exit 0, 0 fallidas
npm run build             # expect: exit 0
npm run audit:seo         # expect: exit 0 — títulos, canonical, OG, JSON-LD, enlaces, sitemap, llms.txt
npm run audit:budget      # expect: exit 0 — JS de / ≤ 120 KB gz
npm run e2e               # expect: exit 0 — sirve el build en /qrapido/ y lo ejerce: formularios, descargas, axe, responsivo, red
npm run check:readme      # expect: exit 0
```

Cada expectativa es una propiedad, no un conteo; cada línea sale con 0 cuando el proyecto es
correcto y ninguna acepta "sale distinto de 0" como éxito.

Más estas puertas manuales — la lista de lanzamiento post-build — una vez antes de lanzar:

- [ ] `npm run check:repo` sale con 0: hay una etiqueta por cada `checkpoint` de `tasks.json`, cada
      archivo de la tabla *Files that must be committed* de §10 está en git y no lo ignora ningún
      patrón (`git ls-files --error-unmatch` y `git check-ignore -q --no-index`, un archivo por
      invocación, con el código exacto), `.gitignore` entró en el commit raíz del Bootstrap y el
      árbol está limpio.
- [ ] El Bootstrap de §10 se corrió una segunda vez sobre el árbol ya construido, **salió con 0** y
      `npm run lint && npm test` siguen pasando: `package.json` conserva sus dependencias.
- [ ] Cada fila de la tabla *Byte-exact artifact reconciliation* de §19.6 dice `yes` y cada fila de
      *Cross-artifact value reconciliation* dice `Compared: yes`; la puerta de arriba se corrió con
      el bundle presente en `blueprints/qrapido/`.
- [ ] Repositorio público `qrapido` creado en GitHub, código empujado a `main`, *Settings → Pages →
      Source: GitHub Actions*, y los workflows `CI` y `Deploy` en verde.
- [ ] La URL de producción (`https://` + la cuenta de GitHub + `.github.io/qrapido/`) responde 200
      en `/`, `/qr-wifi/` y `/robots.txt`, y un enlace roto a propósito muestra la 404 propia.
- [ ] Escaneo real: el QR por defecto de cada uno de los 7 tipos, y uno con logo y degradado, se lee
      con la cámara de un iPhone y de un Android.
- [ ] Recorrido solo con teclado de "crear y descargar un QR de WiFi", una pasada con NVDA + Firefox
      y una a 200 % de zoom a 320 px (§15).
- [ ] Lighthouse móvil en `/` y `/qr-wifi/` de producción: Rendimiento, Accesibilidad y SEO ≥ 95.
- [ ] `npm audit --omit=dev` sin vulnerabilidades altas o críticas.
- [ ] Sitemap enviado a Google Search Console.
- [ ] Un rollback ensayado una vez: `git revert` de un commit inocuo, push, despliegue verde (§12).
- [ ] Ningún Non-Goal de §1 se construyó.

**Ninguna advertencia se ignora.**

### 20.2 Risk register

| Risk | Likelihood | Impact | Early signal | Mitigation |
|---|---|---|---|---|
| QR ilegible por contraste bajo, logo grande o colores invertidos | M | H | Un usuario reporta que su cámara no lo lee | ECC `H` automático con logo, `logoSize` ≤ 0.4, avisos de `assessScannability` probados en unitarias, valores por defecto seguros (tinta sobre blanco). Riesgo aceptado para combinaciones extremas que el usuario elige pese al aviso; escaneo manual en §20.1. Dueño: el autor |
| Caracteres especiales en WiFi/vCard rompen el código | M | H | Un QR de WiFi que conecta a la red equivocada o no conecta | Pruebas de cadena exacta por codificador con `; , : \ "`, acentos y `ñ` (pasos 5 y 9) |
| `qr-code-styling` sin mantenimiento (último release 2025-04) | M | M | Bug de render en un navegador nuevo, o `npm audit` lo marca | Versión exacta `1.9.2`; todo pasa por `src/lib/qr-renderer.ts`, así que cambiar de librería es un archivo; las e2e del paso 10–11 detectan una regresión del adaptador |
| Mercado saturado de generadores gratuitos (con trampas de prueba y caducidad) | H | L | Search Console sin impresiones a las 8 semanas | Posicionamiento "sin caducidad, sin registro, privado" y una página SEO por tipo con respuesta directa y FAQ; riesgo de mercado aceptado — el valor de portafolio no depende del tráfico |
| La base `/qrapido/` de GitHub Pages rompe enlaces o assets | M | H | 404 en producción en CSS, fuentes o páginas | `BASE_PATH` desde `configure-pages`, todo enlace por `url()`, e2e contra `astro preview` con base `/qrapido/` desde el paso 1, y `audit:seo` verifica cada enlace interno contra `dist/` |
| Logos enormes cuelgan la pestaña | L | M | La vista previa tarda segundos tras subir una imagen | Rechazo > 1 MB antes de leer, reescalado a 512 px en `<canvas>` (paso 10) |
| `@axe-core/playwright` con peers incompatibles | L | M | `npm install` del Bootstrap falla con ERESOLVE | Versión marcada "verify before install" en §11; si falla, se ajusta al rango que pida su peer y se reporta |
| La CSP en `<meta>` bloquea algo que Astro incrusta | L | M | Consola con violaciones de CSP en e2e (fallan por `pageerror` o por elementos sin render) | `'unsafe-inline'` en scripts y estilos, `data:`/`blob:` en imágenes y fuentes; la CSP solo en producción, que es justo lo que ejerce e2e desde el paso 3 |

### 20.3 Decision log

| # | Decision | Rejected alternative | Why | Would reverse if |
|---|---|---|---|---|
| 1 | Astro 7 estático + TypeScript 6 | Next.js con React | Cero JS por defecto, una sola isla, despliegue estático trivial a Pages | El sitio necesitara SSR o compartir componentes React con otra app |
| 2 | npm | pnpm (default del track) | pnpm no está instalado y corepack falla en Windows | El usuario instala pnpm y quiere workspaces |
| 3 | CSS plano con custom properties | Tailwind 4 | ~15 componentes; evita el plugin y el choque con Biome | El número de componentes se multiplicara o entrara otra persona acostumbrada a utilidades |
| 4 | Scripts vanilla en la isla | React o Preact | Formulario + render; sin necesidad de reconciliación de UI | El panel creciera a estados anidados difíciles de mantener a mano |
| 5 | GitHub Pages | Cloudflare Pages | Vive junto al repo del portafolio; cero cuentas extra | Se necesitaran cabeceras HTTP propias o vistas previas por PR |
| 6 | `qr-code-styling` detrás de un adaptador | `qrcode` + estilos propios | Única opción madura con puntos, esquinas, degradado y logo | La librería deje de funcionar en un navegador mayor o aparezca una alternativa mantenida |
| 7 | TypeScript `~6.0.3` | TypeScript 7 | `@astrojs/check` exige `^5 \|\| ^6` | `@astrojs/check` publique soporte para 7 |
| 8 | Sin analítica ni cookies | Analítica sin cookies | La promesa de privacidad es el producto; Search Console basta | Haga falta una métrica de uso que Search Console no da |
| 9 | Radios nativos para el selector de tipo | `role="radiogroup"` con ARIA a mano | Flechas, foco y semántica gratis | Un diseño exigiera un control que los radios no pueden estilizar |
| 10 | Imágenes OG capturadas con Playwright | `satori` + `sharp` en build | Cero dependencias nuevas; Playwright ya está | Las OG necesitaran regenerarse en cada build de CI |
| 11 | `trailingSlash: 'always'` + formato `directory` | Sin barra final | GitHub Pages sirve `carpeta/index.html` en `/carpeta/` sin reescrituras | Cambiar a un host con reescrituras configurables |
| 12 | CSP en `<meta>` solo en producción | Sin CSP | Hace cumplir "nada sale del navegador" (`connect-src 'self'`) donde no hay cabeceras | Se moviera a un host con cabeceras (entonces va en cabecera) |
| 13 | Contraste contra el color de puntos **menos** contrastante (incluye degradado y esquinas) | Solo el color más oscuro | Un degradado con un extremo claro es justo el caso que vuelve ilegible un QR | Pruebas reales mostraran que las esquinas claras no afectan la lectura |
| 14 | Logos siempre rasterizados a PNG ≤ 512 px | Insertar el SVG original | Evita SVG dentro de SVG y logos de varios MB en la exportación | Se pidiera exportar el logo vectorial intacto en el SVG |
| 15 | Un solo tema claro | Claro + oscuro | No se diseñó paleta oscura; la mitad de verificaciones de contraste | Se diseñe la paleta oscura con su prueba de tokens |
| 16 | Node 24 | Node 26 (LTS más nuevo) | Default de `withastro/action`; cumple el mínimo de Astro | La acción de Astro cambie su default o Node 24 salga de soporte |

### 20.4 What to build next

1. **Tipos SMS, teléfono y evento de calendario** — con la skill `agregar-tipo-qr`; se revisa
   cuando se decida ampliar los tipos (Non-Goal de §1).
2. **Inglés** — cuando Search Console muestre tráfico en inglés que lo justifique.
3. **Generación por lotes desde CSV** — cuando un usuario real lo pida con un caso concreto.
4. **Lectura de QR con la cámara** — cuando el generador tenga uso sostenido.
5. **Modo oscuro** — cuando se diseñe y se verifique una paleta oscura.

---

*End of blueprint. Build order is §9. Stop when §20.1 is green.*
