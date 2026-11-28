---
description: Tokens de diseño, contraste y movimiento — CSS plano con custom properties
paths:
  - "src/styles/**"
  - "src/components/**/*.astro"
  - "src/layouts/**"
---

# Estilos

- Los valores literales (hex, px de escala, sombras, duraciones) viven solo en
  `src/styles/tokens.css`. Componentes y `global.css` usan `var(--…)`.
- `src/styles/tokens.test.ts` comprueba el contraste de los pares de texto (≥ 4.5:1) y de
  bordes/foco (≥ 3:1). Si cambias un color, corre `npm test -- src/styles/tokens.test.ts`.
- Reglas de contraste que el test no ve: `--destructive` como texto solo sobre `--background`
  o `--canvas`, nunca sobre `--surface`; `--warning` y `--success` como texto solo sobre
  `--canvas`; `--primary` como texto solo sobre `--background` o `--canvas`.
- En el pie oscuro el anillo de foco es `--focus-on-dark`; los enlaces van en `--footer-fg`
  subrayados.
- Nunca `outline: none` sin reemplazo. Foco: `outline: 2px solid var(--focus); outline-offset: 2px`.
- Mobile-first: estilos base para 320–767 px, luego `@media (min-width: 768px)`, `1024px`,
  `1280px`. Objetivos táctiles de 44 px de alto mínimo.
- Movimiento: duraciones de `--dur-*`, curva `--ease-out`; dentro de
  `@media (prefers-reduced-motion: reduce)` todo queda estático y visible.
- Sin parallax, sin aparición al hacer scroll, sin carruseles: la única animación continua es
  la marquesina, con botón de pausa.
