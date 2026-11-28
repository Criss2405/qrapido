// Extrae coordenadas de un enlace de Google Maps sin hacer ninguna petición.

export type MapsLinkResult = { ok: true; lat: string; lng: string } | { ok: false; error: string };

const NUM = String.raw`(-?\d+(?:\.\d+)?)`;
const SEP = '(?:,|%2C)';

// En orden: el pin (!3d…!4d…) es más preciso que el encuadre (@…).
const PATTERNS: RegExp[] = [
  new RegExp(`!3d${NUM}!4d${NUM}`),
  new RegExp(`@${NUM},${NUM}`),
  new RegExp(`[?&]q=${NUM}${SEP}${NUM}`, 'i'),
  new RegExp(`[?&]query=${NUM}${SEP}${NUM}`, 'i'),
  new RegExp(`[?&]ll=${NUM}${SEP}${NUM}`, 'i'),
];

const SHORT_LINK = /maps\.app\.goo\.gl|goo\.gl\/maps/i;
const SHORT_LINK_ERROR =
  'Los enlaces cortos (maps.app.goo.gl) no se pueden leer sin conexión. Ábrelo en tu navegador y copia el enlace completo de la barra de direcciones.';
const NOT_FOUND = 'No encontramos coordenadas en ese enlace.';

function normalize(value: string): string {
  const decimals = value.split('.')[1] ?? '';
  return decimals.length > 6 ? Number(value).toFixed(6) : value;
}

export function parseMapsLink(text: string): MapsLinkResult {
  const trimmed = text.trim();
  if (SHORT_LINK.test(trimmed)) return { ok: false, error: SHORT_LINK_ERROR };

  for (const pattern of PATTERNS) {
    const match = pattern.exec(trimmed);
    if (!match) continue;
    const lat = normalize(match[1]);
    const lng = normalize(match[2]);
    const latN = Number(lat);
    const lngN = Number(lng);
    if (latN < -90 || latN > 90 || lngN < -180 || lngN > 180) {
      return { ok: false, error: NOT_FOUND };
    }
    return { ok: true, lat, lng };
  }

  return { ok: false, error: NOT_FOUND };
}
