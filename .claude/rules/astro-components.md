---
description: Páginas, layouts y componentes Astro — rutas con base, SEO y HTML estricto
paths:
  - "src/pages/**"
  - "src/layouts/**"
  - "src/components/**/*.astro"
---

# Componentes y páginas Astro

- Todo enlace interno y todo asset de `public/` pasa por `url()` de `src/lib/paths.ts`:
  `url('qr-wifi/')`, `url('favicon.svg')`, `url('#generador')`. Nunca un `href="/…"` literal:
  el sitio vive bajo `/qrapido/` en GitHub Pages y el link roto solo aparece en producción.
  Única excepción: anclas de la misma página, como el enlace de salto `href="#contenido"`.
- Rutas de página siempre con `/` final (`trailingSlash: 'always'`).
- Toda página usa `BaseLayout` con `title`, `description` y `path`; una sola `<h1>` por página.
- El frontmatter nunca importa `qr-code-styling` ni `src/lib/qr-renderer.ts`: esa librería
  toca `document` al cargarse y rompe el build estático. Solo se importan dentro de `<script>`.
- Astro 7 rechaza HTML inválido: cierra toda etiqueta no vacía, no anides `<a>` ni `<button>`
  dentro de otro interactivo, no pongas `<div>` dentro de `<p>`.
- JSON-LD siempre con `serializeLd()` de `src/lib/jsonld.ts` y `set:html`.
- Sin colores ni medidas sueltas: solo `var(--token)` de `src/styles/tokens.css`.
- Íconos de tipo: SVG en línea con `aria-hidden="true"`. WhatsApp usa un globo de chat
  genérico; nunca un parecido del logotipo de WhatsApp.
- Componente ≤ 250 líneas; si crece, divide por sección.
