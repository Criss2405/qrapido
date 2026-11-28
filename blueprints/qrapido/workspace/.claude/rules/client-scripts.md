---
description: Isla del generador y scripts de cliente — adaptador QR, accesibilidad y privacidad
paths:
  - "src/components/generator/**"
  - "src/components/sections/Showcase.astro"
  - "src/components/sections/MarqueeRow.astro"
  - "src/components/layout/SiteHeader.astro"
  - "src/lib/qr-renderer.ts"
---

# Scripts de cliente

- `src/lib/qr-renderer.ts` es el único archivo que importa `qr-code-styling`. Si hay que
  cambiar de librería, solo cambia ese archivo.
- `imageOptions` siempre lleva `saveAsBlob: false`: en 1.9.2 el valor por defecto es `true` y la
  librería vuelve a pedir el logo con `XMLHttpRequest`, que `connect-src 'self'` bloquea para un
  data URL (el logo desaparecería solo en producción).
- El estado vive en un único objeto `store` dentro de `generator-client.ts`
  (`{ type, inputs, style }`). Sin localStorage, sin URL hash, sin `fetch`: nada sale del
  navegador. La CSP (`connect-src 'self'`) lo hace cumplir en producción.
- Texto del usuario siempre con `textContent`, nunca `innerHTML`.
- Errores de campo: `<p id="err-<tipo>-<campo>">` bajo el campo, `aria-invalid="true"` y el id
  en `aria-describedby`. Avisos y confirmaciones van en `.notice` (fondo `--canvas`).
- Mensajes asíncronos (geolocalización, copiar, descargas) en un elemento `role="status"`.
- Animaciones solo con `transform`/`opacity`; todo respeta `prefers-reduced-motion: reduce`.
- Logos: rechaza > 1 048 576 bytes o tipos distintos de PNG/JPG/SVG antes de leerlos; reescala
  en `<canvas>` a 512 px máx. y entrega un data URL PNG.
- Nombre de descarga exacto: `qrapido-<QrTypeId>.png` / `.svg`.
