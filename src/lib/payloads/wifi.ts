import { type EncodeResult, type FieldErrors, fail, ok } from './result.ts';

const MAX_SSID = 32;

// Un solo reemplazo en una pasada: nunca escapa dos veces.
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

export function encodeWifi(input: {
  ssid: string;
  password: string;
  security: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}): EncodeResult {
  const { ssid, password, security, hidden } = input;
  const errors: FieldErrors = {};

  if (ssid.trim() === '') errors.ssid = 'Escribe el nombre de la red (SSID).';
  else if ([...ssid].length > MAX_SSID) {
    errors.ssid = `El nombre de la red admite hasta ${MAX_SSID} caracteres.`;
  }

  if (security !== 'nopass' && password === '') {
    errors.password = 'Escribe la contraseña de la red o elige "Sin contraseña".';
  }

  if (Object.keys(errors).length > 0) return fail(errors);

  const parts = [`T:${security}`, `S:${escapeWifi(ssid)}`];
  if (security !== 'nopass') parts.push(`P:${escapeWifi(password)}`);
  parts.push(`H:${hidden ? 'true' : 'false'}`);

  return ok(`WIFI:${parts.join(';')};;`);
}
