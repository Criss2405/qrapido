---
name: agregar-tipo-qr
description: Procedimiento para agregar un tipo de código QR nuevo a QRápido (codificador, formulario, página SEO, imagen OG). Úsalo cuando pidan "agrega un QR de …", "nuevo tipo de QR" o "soporta SMS/teléfono/evento".
---

# Agregar un tipo de QR

## Cuándo usarlo
- Alguien pide un tipo nuevo (SMS, teléfono, evento de calendario…). Antes de empezar, confirma
  que el tipo no está en los Non-Goals de v1 del blueprint; si lo está, detente y repórtalo.

## Pasos
1. Agrega el id a `QR_TYPE_IDS` y su registro completo a `QR_TYPES` en `src/data/qr-types.ts`
   (slug `qr-<id>`, label, navLabel, h1, title, description, intro, steps, faqs).
2. Crea `src/lib/payloads/<id>.ts` con la firma `(input) => EncodeResult` y su prueba con
   cadenas exactas en `src/lib/payloads/<id>.test.ts`.
3. Registra el codificador, su tipo de entrada y su `EMPTY_INPUTS` en
   `src/lib/payloads/encode.ts` (el tipo mapeado obliga a cubrir el id nuevo).
4. Agrega los campos en `src/components/generator/fields.ts` y el glifo en
   `src/components/sections/TypesGrid.astro`.
5. Regenera las imágenes OG: `npm run capture -- og`.

## Verify
```bash
npm test          # expect: exit 0 — encode.test.ts recorre QR_TYPE_IDS, incluido el nuevo
npm run check     # expect: exit 0
npm run build     # expect: exit 0
npm run audit:seo # expect: exit 0 — la página nueva tiene título, canonical, OG y sitemap
npm run e2e       # expect: exit 0 — type-pages, a11y y responsive recorren QR_TYPES
```

## No hagas
- No escribas a mano el número de tipos en ningún texto o prueba: usa `QR_TYPES.length`.
- No importes `qr-code-styling` fuera de `src/lib/qr-renderer.ts`.
