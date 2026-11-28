// Forma única de salida de todo codificador: nunca lanzan por entrada inválida.
// Las claves de `errors` y `warnings` son los `name` de los campos del formulario.

export type FieldErrors = Record<string, string>;

export type EncodeResult =
  | { ok: true; value: string; warnings?: FieldErrors }
  | { ok: false; errors: FieldErrors };

export function ok(value: string, warnings?: FieldErrors): EncodeResult {
  return warnings ? { ok: true, value, warnings } : { ok: true, value };
}

export function fail(errors: FieldErrors): EncodeResult {
  return { ok: false, errors };
}
