# QRápido — generador de códigos QR gratis

Crea códigos QR de URL, WiFi, WhatsApp, texto, correo, contacto y ubicación, personalízalos y descárgalos en PNG o SVG, sin registro y sin que nada salga de tu navegador.

## Demo en vivo

[criss2405.github.io/qrapido](https://criss2405.github.io/qrapido/)

## Capturas

![Inicio en escritorio](docs/screenshots/inicio-escritorio.png)

![Inicio en móvil](docs/screenshots/inicio-movil.png)

## Funciones

- **7 tipos de código:** enlace (URL), WiFi (WPA, WEP, sin contraseña y redes ocultas), WhatsApp con mensaje prellenado, texto libre, correo con asunto y cuerpo, contacto vCard 3.0 y ubicación (Google Maps o `geo:`).
- **Validación en línea:** cada campo explica qué falta o qué está mal, con mensajes accesibles para lectores de pantalla.
- **Ubicación sin escribir coordenadas:** usa tu ubicación actual o pega un enlace completo de Google Maps.
- **Personalización completa:** estilo y color de los puntos, degradados, color de fondo o fondo transparente, esquinas, margen, logo propio (PNG, JPG o SVG de hasta 1 MB) y nivel de corrección de errores.
- **Avisos de legibilidad:** contraste bajo, colores invertidos, logo demasiado grande y contenido que no cabe.
- **Descargas:** PNG a 512, 1024 o 2048 px, SVG vectorial y copia de la imagen al portapapeles.
- **Una página por tipo** con guía paso a paso y preguntas frecuentes.

## Privacidad

QRápido es un sitio estático y no tiene servidor propio. El código se genera en tu navegador: lo que escribes, tu logo y tu ubicación no se envían ni se guardan, ni siquiera en el almacenamiento local. La política de seguridad de contenido (`connect-src 'self'`) impide que la página haga peticiones a otros sitios, y las pruebas end-to-end lo verifican.

## Stack

- [Astro](https://astro.build) con salida estática
- TypeScript
- [`qr-code-styling`](https://github.com/kozakdenys/qr-code-styling) para dibujar los códigos
- CSS plano con custom properties y la fuente Geist autoalojada
- [Biome](https://biomejs.dev) para lint y formato
- [Vitest](https://vitest.dev) para pruebas unitarias
- [Playwright](https://playwright.dev) y axe para pruebas end-to-end y de accesibilidad
- GitHub Actions y GitHub Pages para CI y despliegue

## Desarrollo local

Requiere Node 24 (ver `.nvmrc`) y npm.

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
| Pruebas unitarias | `npm test` |
| Pruebas end-to-end | `npm run e2e` |
| Imágenes OG / capturas del README | `npm run capture -- og` · `npm run capture -- screens` |
| Auditoría SEO sobre `dist/` | `npm run audit:seo` |
| Presupuesto de JS de `/` | `npm run audit:budget` |
| Todo lo de CI en local | `npm run ci` |

## Despliegue

El workflow `.github/workflows/deploy.yml` publica el sitio en GitHub Pages en cada push a `main`. Para activarlo, en el repositorio ve a **Settings → Pages → Source: GitHub Actions**. El workflow toma la URL y la ruta base del propio GitHub Pages, así que no hay que configurar variables.

## Licencia

[MIT](LICENSE). El motor de QR, `qr-code-styling`, también se distribuye con licencia MIT.
