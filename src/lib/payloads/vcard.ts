import { type EncodeResult, fail, ok } from './result.ts';

type VcardFields = {
  nombre: string;
  apellido: string;
  organizacion: string;
  puesto: string;
  telefono: string;
  email: string;
  sitio: string;
  calle: string;
  ciudad: string;
  estado: string;
  cp: string;
  pais: string;
};

// Escape de valores vCard 3.0: \ , ; y saltos de línea (como los dos caracteres \n).
function escapeVcard(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\r\n|\n|\r/g, '\\n');
}

export function encodeVcard(input: VcardFields): EncodeResult {
  const f = Object.fromEntries(
    Object.entries(input).map(([key, value]) => [key, value.trim()]),
  ) as VcardFields;

  if (f.nombre === '') return fail({ nombre: 'Escribe al menos el nombre.' });

  const e = escapeVcard;
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${e(f.apellido)};${e(f.nombre)};;;`];
  lines.push(`FN:${e([f.nombre, f.apellido].filter(Boolean).join(' '))}`);

  const optional: [string, string][] = [
    ['ORG', f.organizacion],
    ['TITLE', f.puesto],
    ['TEL;TYPE=CELL', f.telefono],
    ['EMAIL', f.email],
    ['URL', f.sitio],
  ];
  for (const [name, value] of optional) {
    if (value !== '') lines.push(`${name}:${e(value)}`);
  }

  const address = [f.calle, f.ciudad, f.estado, f.cp, f.pais];
  if (address.some((part) => part !== '')) {
    lines.push(`ADR;TYPE=WORK:;;${address.map(e).join(';')}`);
  }

  lines.push('END:VCARD');
  return ok(lines.join('\r\n'));
}
