---
name: puerta-de-aceptacion
description: Corre la puerta global de aceptación de QRápido (lint, tipos, unitarias, build, auditorías SEO y de JS, e2e). Úsalo antes de declarar terminado el build, antes de un push a main o cuando pidan "verifica todo" o "¿está listo para publicar?".
---

# Puerta de aceptación

## Cuándo usarlo
- Al terminar el último paso de `tasks.json`, antes de hacer push a `main` o antes de un release.

## Pasos
1. Cierra cualquier `npm run dev` que ocupe el puerto 4321.
2. Corre los comandos de abajo en orden, en la misma terminal y sin exportar `SITE_URL` ni
   `BASE_PATH` (la auditoría y el e2e usan los valores por defecto de `astro.config.mjs`).
3. Si algo falla, arregla la causa; nunca edites un comando de verificación para que pase.

## Verify
```bash
npm ci                  # expect: exit 0, sin cambios en package-lock.json
npm run lint            # expect: exit 0
npm run check           # expect: exit 0, 0 errores
npm run check:workflows # expect: exit 0
npm test                # expect: exit 0, 0 fallidas
npm run build           # expect: exit 0
npm run audit:seo       # expect: exit 0
npm run audit:budget    # expect: exit 0, JS de / ≤ 120 KB gz
npm run e2e             # expect: exit 0 — incluye axe, responsivo y red solo del mismo origen
npm run check:readme    # expect: exit 0
```

## No hagas
- No marques nada como listo con un comando en rojo ni con una advertencia ignorada.
