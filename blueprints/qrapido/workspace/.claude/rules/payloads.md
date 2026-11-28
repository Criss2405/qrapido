---
description: Codificadores de payload, opciones de estilo y avisos de legibilidad — módulos puros
paths:
  - "src/lib/payloads/**"
  - "src/lib/style-options.ts"
  - "src/lib/scannability.ts"
  - "src/data/qr-types.ts"
---

# Módulos puros: codificadores, estilo, legibilidad, datos

- Cero DOM, cero `window`, cero `import.meta.env`, cero `qr-code-styling`. Estos archivos los
  cargan Vitest (entorno `node`) y, en el caso de `src/data/qr-types.ts`, también Node directo
  desde `scripts/seo-audit.mjs` y `scripts/capture.mjs`.
- Solo sintaxis TypeScript borrable (`erasableSyntaxOnly`): nada de `enum`, `namespace` ni
  propiedades de parámetro. Usa uniones de literales y `as const`.
- Importa con especificador relativo y extensión `.ts` (`./result.ts`); tipos con `import type`.
  Sin alias, sin archivos barril.
- Todo codificador tiene la firma `(input) => EncodeResult`, donde
  `EncodeResult = { ok: true; value: string; warnings?: FieldErrors } | { ok: false; errors: FieldErrors }`
  y `FieldErrors = Record<string, string>`. Nunca lanzan excepciones por entrada inválida.
- Las claves de `errors` y `warnings` son exactamente los `name` de los campos del formulario
  (`url`, `ssid`, `phone`, `lat`…), porque la UI pinta cada mensaje bajo el campo con esa clave.
- Mensajes en español de México, frase completa con punto final.
- Cada formato se prueba con cadenas exactas (`toBe`), incluidos `; , : \ "`, acentos y `ñ`.
  Usa `String.raw` para escribir esperados con barras invertidas.
- vCard: líneas unidas con `\r\n`, sin CRLF final; WiFi: escapa `\ ; , : "` con `\`.
- `.skip` y `.only` están prohibidos (Biome `noSkippedTests`/`noFocusedTests` en error).
