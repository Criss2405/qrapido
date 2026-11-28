import { type EncodeResult, type FieldErrors, fail, ok } from './result.ts';

const COORDINATE = /^-?\d{1,3}(\.\d{1,6})?$/;

function inRange(value: string, limit: number): boolean {
  if (!COORDINATE.test(value)) return false;
  const n = Number(value);
  return n >= -limit && n <= limit;
}

export function encodeUbicacion(input: {
  lat: string;
  lng: string;
  format: 'maps' | 'geo';
}): EncodeResult {
  const lat = input.lat.trim();
  const lng = input.lng.trim();
  const errors: FieldErrors = {};

  if (!inRange(lat, 90)) {
    errors.lat = 'La latitud debe estar entre -90 y 90, con hasta 6 decimales.';
  }
  if (!inRange(lng, 180)) {
    errors.lng = 'La longitud debe estar entre -180 y 180, con hasta 6 decimales.';
  }
  if (Object.keys(errors).length > 0) return fail(errors);

  // Se usan las cadenas tal como se escribieron, sin reformatear los números.
  return ok(
    input.format === 'geo'
      ? `geo:${lat},${lng}`
      : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
  );
}
