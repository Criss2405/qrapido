# Epic 02: Generador — estilo, isla, formularios, personalización y descargas

> Al terminar existe la isla del generador completa: los siete tipos con validación en línea,
> personalización total con avisos de legibilidad, vista previa SVG en vivo y descargas PNG/SVG
> con copia al portapapeles, todo probado en un navegador real bajo `/qrapido/`.

| | |
|---|---|
| **Epic id** | `02-generador` |
| **Tasks** | `E2-T1` … `E2-T5` |
| **Depends on** | `01-cimientos` (`E2-T1` solo necesita `E1-T1`; `E2-T2` necesita `E1-T3`, `E1-T6` y `E2-T1`) |
| **Unlocks** | `03-sitio-y-lanzamiento` (`E3-T1` arranca tras `E2-T2`; `E3-T6` necesita `E2-T5`) |
| **Parallel with** | `E3-T1`…`E3-T3` pueden correr junto a `E2-T3`…`E2-T5`: no comparten archivos |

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
| E2E (one file) | `npm run e2e -- <ruta>` (construye y sirve el build en :4321/qrapido/ solo) |
| Servicios locales | ninguno |

**Gate:** `npm run lint && npm run check && npm test` pasa antes de marcar cualquier tarea como
hecha.

Las configs (`playwright.config.ts`, `vitest.config.ts`, `tsconfig.json`, `biome.json`,
`astro.config.mjs`) llegaron con el Bootstrap desde `workspace/`: no las escribes.

## Directory subtree

```
src/
  lib/
    style-options.ts         # NUEVO (E2-T1) — StyleOptions, DEFAULT_STYLE, resolveEcc, clampStyle, validateLogoFile
    style-options.test.ts    # NUEVO (E2-T1)
    scannability.ts          # NUEVO (E2-T1) — contraste WCAG, invertido, logo, capacidad
    scannability.test.ts     # NUEVO (E2-T1)
    qr-renderer.ts           # NUEVO (E2-T2) — único importador de qr-code-styling
    payloads/**              # existe (épica 01), solo lectura
    paths.ts                 # existe, solo lectura
  styles/
    tokens.test.ts           # NUEVO (E2-T1) — contraste de los tokens
    tokens.css               # existe, solo lectura
  components/generator/
    Generator.astro          # NUEVO (E2-T2), editado en E2-T3, E2-T4, E2-T5
    generator-client.ts      # NUEVO (E2-T2), editado en E2-T3, E2-T4, E2-T5
    fields.ts                # NUEVO (E2-T3)
    TypeFields.astro         # NUEVO (E2-T3)
    CustomizePanel.astro     # NUEVO (E2-T4)
    customize-client.ts      # NUEVO (E2-T4)
    export.ts                # NUEVO (E2-T5)
  pages/
    index.astro              # existe; E2-T2 inserta el Generator
  data/qr-types.ts, data/site.ts   # existen, solo lectura
e2e/
  generator.spec.ts          # NUEVO (E2-T2)
  forms.spec.ts              # NUEVO (E2-T3)
  customize.spec.ts          # NUEVO (E2-T4)
  export.spec.ts             # NUEVO (E2-T5)
  smoke.spec.ts              # existe, solo lectura
```

Todo lo que está fuera de este subárbol queda fuera de alcance. Si una tarea parece exigir editar
otro archivo, detente y repórtalo.

## Data model touched here

| Entity | Fields this epic adds or reads | Notes |
|---|---|---|
| `StyleOptions` (`src/lib/style-options.ts`) | `dotsType`, `dotsColor`, `dotsGradient`, `backgroundColor`, `transparentBackground`, `cornersSquareType`, `cornersSquareColor`, `cornersDotType`, `cornersDotColor`, `logo`, `logoSize`, `margin`, `eccOverride`, `exportSize` | Ver valores abajo |
| `Finding` (`src/lib/scannability.ts`) | `level`, `code`, `message` | `error` deshabilita descargas |
| `GeneratorStore` (`generator-client.ts`) | `{ type: QrTypeId; inputs: PayloadInputs; style: StyleOptions }` | Uno por isla, solo en memoria |
| `PayloadInputs`, `EMPTY_INPUTS` (`src/lib/payloads/encode.ts`) | lectura | De la épica 01 |

**`StyleOptions`:** `dotsType` ∈ `square` (Cuadrados), `dots` (Puntos), `rounded` (Redondeados),
`classy` (Clásicos), `classy-rounded` (Clásicos redondeados), `extra-rounded` (Muy redondeados);
`dotsGradient: { type: 'linear' | 'radial'; rotation: number /* grados 0–360 */; from: string; to:
string } | null`; `cornersSquareType` ∈ `square` (Cuadrado), `dot` (Punto), `extra-rounded` (Muy
redondeado); `cornersDotType` ∈ `square`, `dot`; `logo: string | null` (data URL PNG); `logoSize`
0.15–0.4; `margin` entero 0–40; `eccOverride: 'auto' | 'L' | 'M' | 'Q' | 'H'`; `exportSize: 512 |
1024 | 2048`.
**`DEFAULT_STYLE`:** `square`, `#26251e`, sin degradado, fondo `#ffffff`, no transparente, esquinas
`square`/`#26251e` y `square`/`#26251e`, sin logo, `logoSize 0.3`, `margin 16`, `eccOverride
'auto'`, `exportSize 1024`.

**Reglas de `assessScannability(payload, style)`:** fondo = `backgroundColor`, o `#ffffff` si es
transparente. Colores de puntos = `dotsColor` (o `from` y `to` del degradado) + `cornersSquareColor`
+ `cornersDotColor`.
- Contraste WCAG entre el fondo y el color de puntos **menos** contrastante < 4.5 → `warning`
  `low-contrast`: `Contraste bajo (<ratio con toFixed(1)>:1). Usa colores más oscuros sobre fondo
  claro; se recomienda al menos 4.5:1.`
- Algún color de puntos con más luminancia que el fondo → `warning` `inverted`: `Colores
  invertidos: algunos lectores no leen QR invertidos.`
- `logo` presente, `logoSize > 0.3` y `resolveEcc(style) !== 'H'` → `warning` `logo-too-big`: `Logo
  grande sin corrección de errores H: sube la corrección a H o reduce el logo.`
- `new TextEncoder().encode(payload).length > BYTE_CAPACITY[resolveEcc(style)]` con `BYTE_CAPACITY =
  { L: 2953, M: 2331, Q: 1663, H: 1273 }` → `error` `too-long`: `El contenido es demasiado largo
  para un código QR con corrección <nivel>.`

`resolveEcc`: `auto` → `H` con logo, `M` sin logo; cualquier otro valor tal cual.
`validateLogoFile({ size, type })`: `size > 1_048_576` → `El logo pesa más de 1 MB.`; tipo fuera de
`image/png`, `image/jpeg`, `image/svg+xml` → `Usa un logo PNG, JPG o SVG.`; si no, `null`.

## Contracts

**Consumed** — ya existe, no lo reconstruyas:

| From | Interface | Guarantee |
|---|---|---|
| `01-cimientos` | `src/lib/payloads/encode.ts` → `encodePayload(type, input)`, `EMPTY_INPUTS`, `PayloadInputs` | Nunca lanza; `errors`/`warnings` con claves = `name` de campo |
| `01-cimientos` | `src/lib/payloads/maps-link.ts` → `parseMapsLink(text)` | `{ ok: true; lat; lng } \| { ok: false; error }` |
| `01-cimientos` | `src/data/qr-types.ts` → `QR_TYPES`, `QrTypeId` | Orden: url, wifi, whatsapp, texto, email, vcard, ubicacion |
| `01-cimientos` | `src/lib/paths.ts` → `url()` | Rutas bajo la base |
| `01-cimientos` | `src/layouts/BaseLayout.astro` | CSP de producción con `connect-src 'self'`, `img-src 'self' data: blob:` |

**Produced** — la épica 03 depende de estas firmas:

| Export | Signature | Used by |
|---|---|---|
| `src/lib/style-options.ts` → `DEFAULT_STYLE`, `StyleOptions`, `resolveEcc`, `clampStyle` | ver Data model | `E3-T2` (Showcase) |
| `src/lib/scannability.ts` → `assessScannability`, `contrastRatio` | `(payload: string, style: StyleOptions) => Finding[]` · `(a: string, b: string) => number` | — |
| `src/lib/qr-renderer.ts` → `createPreview` | `(container: HTMLElement, request: RenderRequest) => { update(request: RenderRequest): void }` con `RenderRequest = { data: string; style: StyleOptions; size: number }` | `E3-T2` (Showcase) |
| `src/lib/qr-renderer.ts` → `exportBlob` | `(request: RenderRequest, extension: 'png' \| 'svg') => Promise<Blob>` | `export.ts` |
| `src/components/generator/Generator.astro` | prop `initialType: QrTypeId`; raíz `[data-generator]` con `id="generador"` | `E3-T1` (Hero), `E3-T4` (páginas por tipo) |

**Mapeo del adaptador a `qr-code-styling`:** `type: 'svg'`, `width = height = size`, `data`,
`margin`, `qrOptions.errorCorrectionLevel = resolveEcc(style)`, `dotsOptions` (`type`; `color` o
`gradient: { type, rotation: grados × π / 180, colorStops: [{ offset: 0, color: from }, { offset: 1,
color: to }] }`), `backgroundOptions.color` (`rgba(0, 0, 0, 0)` si es transparente),
`cornersSquareOptions { type, color }`, `cornersDotOptions { type, color }`, `image = logo ??
undefined`, `imageOptions = { hideBackgroundDots: true, imageSize: logoSize, margin: 4, saveAsBlob: false }`
(**`saveAsBlob: false` es obligatorio**: en 1.9.2 vale `true` por defecto y la librería vuelve a
pedir el logo con `XMLHttpRequest`, que `connect-src 'self'` bloquea para un data URL; el logo
desaparecería solo en producción). El tipo
de opciones se deriva con `ConstructorParameters<typeof QRCodeStyling>[0]`. `exportBlob` crea una
instancia nueva con `size = style.exportSize` y devuelve `getRawData(extension)`.

## Conventions that bite in this area

- **`qr-code-styling` solo en `src/lib/qr-renderer.ts`, y ese archivo solo se carga desde
  `<script>`.** Un import en el frontmatter de un `.astro` hace que el build toque `document` y falle.
- **Texto del usuario solo con `textContent`.** Nunca `innerHTML` con el payload ni con mensajes.
- **Nada sale del navegador:** sin `fetch`, sin `localStorage`, sin hash en la URL. La CSP de
  producción (`connect-src 'self'`) lo hace cumplir en e2e.
- **Errores de campo:** `<p id="err-<tipo>-<campo>" class="field-error">` en `--destructive` bajo el
  campo, `aria-invalid="true"`, el id en `aria-describedby`; aparecen tras el primer `blur`/`change`.
  Avisos (texto largo, legibilidad) en `.notice` sobre `--canvas`, nunca color de aviso sobre
  `--background`.
- **Radios nativos** para el tipo (`name="type"`): las flechas cambian de tipo solas; no
  reimplementes `role="radiogroup"`.
- **E2E:** `page.goto('./')`; `getByLabel('Correo', { exact: true })` (hay etiquetas que comparten
  prefijo); `data-testid` solo en `qr-preview`, `payload`, `scan-findings`, `ecc-effective`; nunca
  `waitForTimeout`.
- **Vista previa en móvil no fija** (WCAG 2.4.11); fija (`sticky`, `top: 24px`) solo a ≥ 1024px.

Reglas completas: `CLAUDE.md`. Reglas por área: `.claude/rules/client-scripts.md`,
`.claude/rules/payloads.md`, `.claude/rules/styling.md`, `.claude/rules/e2e.md`.

---

## Tasks

Mismo orden que `tasks.json`. Trabaja de arriba abajo.

### `E2-T1` — Add style options, scannability checks, token contrast

**Depends on:** `E1-T1` · **Priority:** p0 — metadato para recortes de alcance, no un orden

Módulos puros sin DOM. `relativeLuminance(hex)` aplica la fórmula sRGB de WCAG 2.x (canal/255;
≤ 0.04045 → /12.92, si no ((c+0.055)/1.055)^2.4; L = 0.2126 R + 0.7152 G + 0.0722 B) y
`contrastRatio(a, b) = (Lmax + 0.05) / (Lmin + 0.05)`. `clampStyle` lleva `logoSize` a 0.15–0.4,
`margin` a un entero 0–40 y cualquier valor de enumeración desconocido a su valor por defecto.
`tokens.test.ts` lee `src/styles/tokens.css` con `fs.readFileSync(new URL('./tokens.css',
import.meta.url), 'utf8')`, arma un mapa de `--nombre: valor`, resuelve `var(--x)` de forma
recursiva y afirma, con `contrastRatio`, estos pares de texto ≥ 4.5: `fg/background`,
`fg/surface`, `fg/canvas`, `fg-muted/background`, `fg-muted/surface`, `primary-fg/primary`,
`primary-fg/primary-hover`, `primary/background`, `primary/canvas`, `destructive/background`,
`destructive/canvas`, `warning/canvas`, `success/canvas`, `footer-fg/footer-bg`,
`footer-muted/footer-bg`; y estos de borde/foco ≥ 3: `border-strong` y `focus` contra
`background`, `surface` y `canvas`, y `focus-on-dark/footer-bg`.

**Files**
- `src/lib/style-options.ts` — nuevo
- `src/lib/style-options.test.ts` — nuevo (también `clampStyle`: 0.9 → 0.4, 0.05 → 0.15, 55 → 40, −3 → 0)
- `src/lib/scannability.ts` — nuevo
- `src/lib/scannability.test.ts` — nuevo (`contrastRatio('#000000', '#ffffff')` ≈ 21; `'a'.repeat(2331)` sin `too-long`, `'a'.repeat(2332)` con él para `M`)
- `src/styles/tokens.test.ts` — nuevo

**Acceptance**

Copiado del arreglo `acceptance` de esta tarea en `tasks.json` — idéntico tras la normalización de
énfasis definida en `agents/blueprint-writer.md` *Acceptance strings*.

1. **WHEN** `resolveEcc` receives `eccOverride: 'auto'` **THE SYSTEM SHALL** return `M` without a logo and `H` with a logo, and SHALL return any explicit override unchanged
2. **WHEN** `validateLogoFile` receives a 1048577-byte PNG or an `image/gif` file **THE SYSTEM SHALL** return an error message, and SHALL return `null` for a 1048576-byte PNG
3. **WHEN** `assessScannability` receives `DEFAULT_STYLE` and `https://ejemplo.com/` **THE SYSTEM SHALL** return an empty list
4. **WHEN** dots are `#bbbbbb` on background `#ffffff` **THE SYSTEM SHALL** return a `low-contrast` warning, and WHEN dots are `#ffffff` on background `#26251e` THE SYSTEM SHALL return an `inverted` warning
5. **WHEN** the payload exceeds the byte capacity of the effective level (2331 bytes for `M`, 1273 for `H`) **THE SYSTEM SHALL** return a `too-long` error, and WHEN a logo with size `0.35` is combined with override `M` THE SYSTEM SHALL return a `logo-too-big` warning
6. **WHEN** `src/styles/tokens.test.ts` parses `src/styles/tokens.css` **THE SYSTEM SHALL** find every text pair listed in the test at 4.5:1 or more and every border and focus pair at 3:1 or more

**Verify** — cada comando, en orden, desde la raíz del proyecto; todos salen con 0 cuando la tarea
es correcta.

```bash
npm test -- src/lib/style-options.test.ts src/lib/scannability.test.ts src/styles/tokens.test.ts
npm run check
npm run lint
```

**Checkpoint**

```bash
git add -A && git commit -m "E2-T1: Add style options, scannability checks, token contrast"
git tag step-07-estilo-legibilidad
```

### `E2-T2` — Add renderer adapter and minimal URL generator island

**Depends on:** `E1-T3`, `E1-T6`, `E2-T1` · **Priority:** p0

`qr-renderer.ts` hace `import QRCodeStyling from 'qr-code-styling'` y exporta `toLibraryOptions`,
`createPreview` y `exportBlob` con el mapeo de "Contracts". `createPreview` crea una instancia,
la monta con `append(container)` y en `update` llama `instance.update(opciones)`, envolviendo el
cambio en una transición de opacidad de 150ms (sin ella con movimiento reducido).
`Generator.astro` (prop `initialType`) renderiza `<section id="generador" data-generator
aria-labelledby="generador-titulo">`, `h2` "Crea tu código QR", un `<fieldset>` con `<legend>Tipo de
código</legend>` y un radio `name="type"` por fila de `QR_TYPES` (texto = `label`), marcado el de
`initialType`; por ahora solo el campo "Dirección web" (`name="url"`, `type="url"`,
`inputmode="url"`, `autocomplete="url"`, placeholder `https://tusitio.mx`); la tarjeta
`[data-testid="qr-preview"]` sobre `--canvas` con `role="img"` y `aria-label` (`Vista previa del
código QR: <payload>`), el texto vacío `Completa el formulario para ver tu código QR.` y `<output
data-testid="payload">` en `--font-mono`. Su `<script>` importa `initGenerator` de
`./generator-client.ts` y lo llama en cada `[data-generator]`. El cliente arma el store con
`structuredClone(EMPTY_INPUTS)` y `DEFAULT_STYLE`, agrupa los cambios con `requestAnimationFrame`,
llama a `encodePayload` y con `ok` actualiza la vista previa (280px) o, sin `ok`, quita el SVG y
muestra el estado vacío. En `index.astro` inserta `<Generator initialType="url" />` tras el `h1`.

**Files**
- `src/lib/qr-renderer.ts` — nuevo
- `src/components/generator/Generator.astro` — nuevo
- `src/components/generator/generator-client.ts` — nuevo
- `src/pages/index.astro` — editar: inserta el generador
- `e2e/generator.spec.ts` — nuevo (registra `page.on('pageerror')` y falla si hay alguno)

**Acceptance**

1. **WHEN** the home page loads **THE SYSTEM SHALL** show a `fieldset` with legend `Tipo de código` containing one radio per `QR_TYPES` record, with `Enlace (URL)` checked
2. **WHEN** `ejemplo.com` is typed into the `Dirección web` field **THE SYSTEM SHALL** render an `svg` inside `[data-testid="qr-preview"]` within 5 seconds and show `https://ejemplo.com/` in `[data-testid="payload"]`
3. **WHEN** the field holds `ftp://x.mx` **THE SYSTEM SHALL** remove the `svg` from the preview and show the text `Completa el formulario para ver tu código QR.`
4. **WHEN** the generator runs on the page **THE SYSTEM SHALL** raise no `pageerror` event
5. **WHEN** `npm run check` and `npm run lint` run **THE SYSTEM SHALL** exit 0

**Verify**

```bash
npm run check
npm run lint
npm test
npm run build
npm run audit:budget
npm run e2e -- e2e/generator.spec.ts e2e/smoke.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E2-T2: Add renderer adapter and minimal URL generator island"
git tag step-08-isla-generador
```

### `E2-T3` — Wire all seven forms with inline validation

**Depends on:** `E2-T2` · **Priority:** p0

`fields.ts` exporta `FIELD_DEFS: { [K in QrTypeId]: FieldDef[] }` (`name`, `label`, `kind`,
`autocomplete`, `inputmode`, `required`, `options`, `help`). Etiquetas exactas: url "Dirección
web"; wifi "Nombre de la red (SSID)", "Seguridad" ("WPA/WPA2/WPA3" = `WPA`, "WEP" = `WEP`, "Sin
contraseña" = `nopass`), "Contraseña", "Red oculta" (casilla); whatsapp "Clave de país"
(`inputmode="numeric"`), "Número de WhatsApp" (`type="tel"`, `autocomplete="tel-national"`),
"Mensaje (opcional)"; texto "Texto" (área con contador `n / 2000`); email "Correo del
destinatario" (`autocomplete="email"`), "Asunto (opcional)", "Cuerpo del correo (opcional)"; vcard
"Nombre" (`given-name`), "Apellidos" (`family-name`), "Empresa" (`organization`), "Puesto"
(`organization-title`), "Teléfono" (`tel`), "Correo" (`email`), "Sitio web" (`url`), "Calle y
número" (`street-address`), "Ciudad" (`address-level2`), "Estado" (`address-level1`), "Código
postal" (`postal-code`), "País" (`country-name`); ubicacion "Latitud", "Longitud", "Formato"
("Enlace de Google Maps" = `maps`, "geo: (estándar)" = `geo`). `TypeFields.astro` pinta un
`<fieldset data-type="<id>">` por tipo con ids `f-<tipo>-<campo>`; solo el activo sin `hidden`. En
ubicación agrega el botón "Usar mi ubicación", el campo "Enlace de Google Maps" con el botón "Leer
coordenadas" y un `<p role="status">`. El cliente: al cambiar el radio, muestra solo ese fieldset y
conserva lo escrito; oculta la contraseña de WiFi con `nopass`; geolocalización con
`navigator.geolocation.getCurrentPosition` → llena `lat`/`lng` con `toFixed(6)`; errores: permiso
denegado → `No diste permiso para usar tu ubicación. Escribe las coordenadas o pega un enlace de
Google Maps.`, no disponible o tiempo agotado → `No pudimos obtener tu ubicación. Intenta de nuevo o
escribe las coordenadas.`; sin `navigator.geolocation` el botón no se muestra; durante la búsqueda
`aria-busy="true"` y `Buscando tu ubicación…`. En la prueba, el rechazo se simula con
`page.addInitScript` reemplazando `getCurrentPosition` por una llamada al callback de error con
`{ code: 1, PERMISSION_DENIED: 1 }`.

**Files**
- `src/components/generator/fields.ts` — nuevo
- `src/components/generator/TypeFields.astro` — nuevo
- `src/components/generator/Generator.astro` — editar: reemplaza el campo URL suelto por `TypeFields`
- `src/components/generator/generator-client.ts` — editar: cambio de tipo, errores, avisos, geolocalización, enlace de Maps
- `e2e/forms.spec.ts` — nuevo

**Acceptance**

1. **WHEN** the `WiFi` radio is chosen and SSID `Casa;Pérez` with password `clave123` is entered **THE SYSTEM SHALL** show `WIFI:T:WPA;S:Casa\;Pérez;P:clave123;H:false;;` in `[data-testid="payload"]` and an `svg` in the preview
2. **WHEN** the WhatsApp phone `123` loses focus **THE SYSTEM SHALL** show an error text under the field, set `aria-invalid="true"`, list the error's id in `aria-describedby` and remove the `svg` from the preview
3. **WHEN** geolocation is granted at 19.4326, -99.1332 and `Usar mi ubicación` is activated **THE SYSTEM SHALL** fill latitude `19.432600` and longitude `-99.133200`, and WHEN geolocation fails with permission denied THE SYSTEM SHALL write a message into a `role="status"` element
4. **WHEN** `https://maps.app.goo.gl/AbCdEf123` is pasted and `Leer coordenadas` is activated **THE SYSTEM SHALL** show an error that starts with `Los enlaces cortos`
5. **WHEN** the checked type radio has focus and ArrowRight is pressed **THE SYSTEM SHALL** check `WiFi` and show only its fieldset, and WHEN the user returns to `Enlace (URL)` THE SYSTEM SHALL keep the previously typed value
6. **WHEN** the texto field holds 1001 characters **THE SYSTEM SHALL** show a warning notice and still render the `svg`

**Verify**

```bash
npm run check
npm run lint
npm test
npm run build
npm run audit:budget
npm run e2e -- e2e/forms.spec.ts e2e/generator.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E2-T3: Wire all seven forms with inline validation"
git tag step-09-formularios
```

### `E2-T4` — Add customization panel and scannability warnings

**Depends on:** `E2-T3` · **Priority:** p0

`CustomizePanel.astro` es un `<details>` con `<summary>Personalizar diseño</summary>` y grupos
`fieldset`/`legend`: Puntos (select "Estilo de puntos" con las 6 etiquetas; radios "Color
sólido"/"Degradado"; color "Color de puntos"; con degradado: select "Tipo de degradado"
Lineal/Radial, rango "Rotación" 0–360 paso 15, colores "Color inicial" y "Color final"); Fondo
("Color de fondo", casilla "Fondo transparente"); Esquinas ("Estilo del marco": Cuadrado, Punto, Muy
redondeado; "Color del marco"; "Estilo del centro": Cuadrado, Punto; "Color del centro"); Logo
(archivo "Logo" con `accept="image/png,image/jpeg,image/svg+xml"`, ayuda `PNG, JPG o SVG de hasta 1
MB.`, rango "Tamaño del logo" 15–40 en %, botón "Quitar logo"); "Margen" (rango 0–40); "Corrección
de errores" (Automática, `L (7 %)`, `M (15 %)`, `Q (25 %)`, `H (30 %)`) con `<output
data-testid="ecc-effective">`; "Tamaño de exportación" (512, 1024, 2048 px). `customize-client.ts`
vuelca los controles a `store.style` vía `clampStyle`; el logo pasa por `validateLogoFile` **antes**
de leerse (error bajo el campo), luego `FileReader.readAsDataURL` → `Image` → `<canvas>` con lado
máximo 512 (un SVG sin tamaño se dibuja a 512×512) → `toDataURL('image/png')`; si la imagen no
decodifica: `No pudimos leer esa imagen.` En `Generator.astro` agrega el panel y, bajo la vista
previa, `<ul data-testid="scan-findings" aria-live="polite">`; el cliente pinta cada `Finding` como
`<li class="notice">` con `textContent` y actualiza `ecc-effective` con `resolveEcc`. En la prueba,
logo SVG: búfer de `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64"
height="64" fill="#2456d6"/></svg>` con tipo `image/svg+xml`; logo PNG: generado en la prueba con
`page.evaluate` (un `<canvas>` de 64×64 relleno de `#2456d6`, `toDataURL('image/png')`) y
`Buffer.from(base64, 'base64')`; archivo grande: `Buffer.alloc(1_100_000)` como `grande.png`,
`image/png`. La prueba escucha `page.on('console')` y falla si algún mensaje contiene `Content
Security Policy`; corre contra el build de producción, donde la CSP está activa. Verifica que el
adaptador de `E2-T2` lleve `saveAsBlob: false`.

**Files**
- `src/components/generator/CustomizePanel.astro` — nuevo
- `src/components/generator/customize-client.ts` — nuevo
- `src/components/generator/Generator.astro` — editar: panel + lista de avisos
- `src/components/generator/generator-client.ts` — editar: avisos y ECC efectivo
- `e2e/customize.spec.ts` — nuevo

**Acceptance**

1. **WHEN** `Personalizar diseño` is opened and the dots color is set to `#bbbbbb` **THE SYSTEM SHALL** list a finding containing `Contraste bajo` in `[data-testid="scan-findings"]`
2. **WHEN** an SVG logo under 1 MB is uploaded **THE SYSTEM SHALL** show `H` in `[data-testid="ecc-effective"]` and add an `image` element to the preview `svg`
3. **WHEN** a 1100000-byte file is uploaded as the logo **THE SYSTEM SHALL** show `El logo pesa más de 1 MB.` and leave the preview `svg` without an `image` element
4. **WHEN** a logo is present, its size is set to 35 % and error correction is set to `M` **THE SYSTEM SHALL** list a finding containing `Logo grande`
5. **WHEN** the dots style changes from `Cuadrados` to `Puntos` **THE SYSTEM SHALL** re-render the preview so its `svg` markup differs from the previous render
6. **WHEN** a PNG logo under 1 MB is uploaded in the production build that `npm run e2e` serves **THE SYSTEM SHALL** add an `image` element to the preview `svg` and log no `Content Security Policy` message to the console

**Verify**

```bash
npm run check
npm run lint
npm test
npm run build
npm run audit:budget
npm run e2e -- e2e/customize.spec.ts e2e/forms.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E2-T4: Add customization panel and scannability warnings"
git tag step-10-personalizacion
```

### `E2-T5` — Add PNG/SVG downloads and copy-image

**Depends on:** `E2-T4` · **Priority:** p0

`export.ts`: `downloadQr(store, extension)` = `exportBlob({ data, style, size: style.exportSize },
extension)` → `URL.createObjectURL` → `<a download="qrapido-<type>.<ext>">` → `click()` →
`URL.revokeObjectURL`; `copyQr(store)` = `navigator.clipboard.write([new ClipboardItem({
'image/png': blob })])`; `canCopy()` = `typeof ClipboardItem !== 'undefined' &&
!!navigator.clipboard?.write`. En `Generator.astro`, bajo la vista previa: "Descargar PNG"
(primario), "Descargar SVG" y "Copiar imagen" (secundarios; el último `hidden` si `!canCopy()`), y un
`<p role="status">` para `Descarga lista: qrapido-<tipo>.<ext>`, `Imagen copiada al portapapeles.` y
`No se pudo copiar la imagen. Usa Descargar PNG.` El cliente habilita los tres solo con payload
válido y sin ningún `Finding` de nivel `error`; a 390px son de ancho completo. En la prueba guarda
cada descarga con `download.saveAs(testInfo.outputPath(download.suggestedFilename()))`, lee los
bytes con `fs`, compara los 8 primeros con `89 50 4E 47 0D 0A 1A 0A` y el ancho con
`buffer.readUInt32BE(16)`; para copiar usa `context.grantPermissions(['clipboard-read',
'clipboard-write'])`.

**Files**
- `src/components/generator/export.ts` — nuevo
- `src/components/generator/Generator.astro` — editar: botones y región de estado
- `src/components/generator/generator-client.ts` — editar: habilitar y conectar
- `e2e/export.spec.ts` — nuevo

**Acceptance**

1. **WHEN** `Descargar PNG` is activated with a valid URL **THE SYSTEM SHALL** start a download named `qrapido-url.png` whose bytes begin with the PNG signature and whose IHDR width equals the selected export size (1024 by default, 512 when 512 is chosen)
2. **WHEN** `Descargar SVG` is activated **THE SYSTEM SHALL** start a download named `qrapido-url.svg` whose text contains `<svg`
3. **WHEN** the active type is WiFi **THE SYSTEM SHALL** name the PNG download `qrapido-wifi.png`
4. **WHEN** clipboard permissions are granted and `Copiar imagen` is activated **THE SYSTEM SHALL** announce `Imagen copiada al portapapeles.` in a `role="status"` element
5. **WHEN** the payload is invalid **THE SYSTEM SHALL** disable `Descargar PNG`, `Descargar SVG` and `Copiar imagen`

**Verify**

```bash
npm run check
npm run lint
npm run build
npm run audit:budget
npm run e2e -- e2e/export.spec.ts e2e/customize.spec.ts
```

**Checkpoint**

```bash
git add -A && git commit -m "E2-T5: Add PNG/SVG downloads and copy-image"
git tag step-11-descargas
```

---

## Epic acceptance

La épica está hecha cuando cada tarea está `done` **y**:

1. **WHEN** a user picks WiFi, enters an SSID with `;`, customizes the colors and downloads a PNG **THE SYSTEM SHALL** save `qrapido-wifi.png` with the escaped payload shown in `[data-testid="payload"]`.
2. **WHEN** the payload is invalid or too long **THE SYSTEM SHALL** show no `svg`, keep the three export buttons disabled and explain why in text.

```bash
npm run lint && npm run check && npm test
npm run e2e -- e2e/generator.spec.ts e2e/forms.spec.ts e2e/customize.spec.ts e2e/export.spec.ts
```

## Pitfalls

- **`document is not defined` en `npm run build`** → algún `.astro` importó `qr-renderer.ts` o
  `qr-code-styling` en el frontmatter. Muévelo al `<script>`.
- **La vista previa no aparece en e2e pero sí en dev** → la CSP de producción bloqueó algo; mira la
  consola en el trace de Playwright. `img-src` ya admite `data:` y `blob:`.
- **El ancho del PNG no coincide con el tamaño elegido** → `exportBlob` debe crear una instancia
  nueva con `width = height = style.exportSize`, no reutilizar la de la vista previa (280px).
- **`getByLabel('Correo')` encuentra dos campos** → usa `{ exact: true }`; las etiquetas son
  únicas solo en forma exacta.
- **El portapapeles falla en headless** → concede `clipboard-read` y `clipboard-write` al contexto
  antes de abrir la página.
- **El rango de rotación en grados** → `qr-code-styling` espera radianes: convierte en el
  adaptador, nunca en la UI.

## Before moving on

- [ ] Every task in this epic is `done` in `tasks.json` — no task left `in_progress`.
- [ ] Every `verify` command of every task in this epic passed, not just the first one.
- [ ] No `verify` command was edited, and none was skipped because a file it names did not exist.
- [ ] **Every task in this epic has its `checkpoint` tag in version control** — `git tag -l 'step-*'` lists `step-07-estilo-legibilidad` … `step-11-descargas`.
- [ ] Gate command passes clean, run from the project root.
- [ ] Every "Produced" contract above exists with the stated signature.
- [ ] No file outside the subtree was modified.
- [ ] `.env.example` sin cambios: esta épica no agrega variables.
- [ ] One commit per task, each prefixed with its task id, each followed by its checkpoint tag.
