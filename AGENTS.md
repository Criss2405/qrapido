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
