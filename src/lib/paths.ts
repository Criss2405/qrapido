/**
 * Une la base del sitio con una ruta interna.
 * Normaliza `base` a `/…/` y quita la barra inicial de `path`; la barra final de `path` se respeta
 * (las páginas siempre la llevan, los archivos como `favicon.svg` nunca).
 */
export function joinBase(base: string, path: string): string {
  let normalized = base.startsWith('/') ? base : `/${base}`;
  if (!normalized.endsWith('/')) normalized = `${normalized}/`;
  return `${normalized}${path.replace(/^\/+/, '')}`;
}

/** Ruta interna con la base de Astro (`/qrapido/` en producción). */
export function url(path = ''): string {
  return joinBase(import.meta.env.BASE_URL, path);
}
