import { type EncodeResult, fail, ok } from './result.ts';

const DEFAULT_COUNTRY_CODE = '52';

export function encodeWhatsapp(input: {
  countryCode: string;
  phone: string;
  message: string;
}): EncodeResult {
  const phone = input.phone.replace(/\D/g, '');
  if (phone === '') return fail({ phone: 'Escribe un número de WhatsApp.' });

  const countryCode = input.countryCode.replace(/\D/g, '') || DEFAULT_COUNTRY_CODE;
  // Un número nacional de 10 dígitos recibe la clave de país; si no, ya la trae.
  const digits = phone.length === 10 ? `${countryCode}${phone}` : phone;

  if (digits.length < 8 || digits.length > 15) {
    return fail({
      phone: 'El número debe tener entre 8 y 15 dígitos, incluida la clave de país.',
    });
  }

  const message = input.message.trim();
  const base = `https://wa.me/${digits}`;
  return ok(message === '' ? base : `${base}?text=${encodeURIComponent(message)}`);
}
