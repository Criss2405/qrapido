import { type EncodeResult, fail, ok } from './result.ts';

const WARN_AT = 1000;
const MAX = 2000;

export function encodeTexto(input: { texto: string }): EncodeResult {
  const { texto } = input;
  if (texto.trim() === '') return fail({ texto: 'Escribe el texto que quieres codificar.' });

  // Puntos de código, no unidades UTF-16: un emoji cuenta como un carácter.
  const length = [...texto].length;
  if (length > MAX) return fail({ texto: `El texto supera ${MAX} caracteres.` });
  if (length > WARN_AT) {
    return ok(texto, {
      texto: `Textos de más de ${WARN_AT} caracteres generan códigos densos y difíciles de leer.`,
    });
  }
  return ok(texto);
}
