import { type EncodeResult, fail, ok } from './result.ts';

const ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function encodeEmail(input: { to: string; subject: string; body: string }): EncodeResult {
  const to = input.to.trim();
  if (!ADDRESS.test(to)) {
    return fail({ to: 'Escribe un correo válido, por ejemplo nombre@dominio.mx.' });
  }

  const params: string[] = [];
  const subject = input.subject.trim();
  const body = input.body.trim();
  if (subject !== '') params.push(`subject=${encodeURIComponent(subject)}`);
  if (body !== '') params.push(`body=${encodeURIComponent(body)}`);

  return ok(params.length > 0 ? `mailto:${to}?${params.join('&')}` : `mailto:${to}`);
}
