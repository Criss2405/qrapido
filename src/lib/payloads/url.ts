import { type EncodeResult, fail, ok } from './result.ts';

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const INVALID = 'Esa dirección no parece válida.';

export function encodeUrl(input: { url: string }): EncodeResult {
  const raw = input.url.trim();
  if (raw === '') return fail({ url: 'Escribe una dirección web.' });

  const candidate = SCHEME.test(raw) ? raw : `https://${raw}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return fail({ url: INVALID });
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return fail({ url: 'Solo se permiten enlaces http o https.' });
  }

  if (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost') {
    return fail({ url: INVALID });
  }

  return ok(parsed.href);
}
