// Despachador único: un codificador por tipo de QR.
import type { QrTypeId } from '../../data/qr-types.ts';
import { encodeEmail } from './email.ts';
import type { EncodeResult } from './result.ts';
import { encodeTexto } from './texto.ts';
import { encodeUbicacion } from './ubicacion.ts';
import { encodeUrl } from './url.ts';
import { encodeVcard } from './vcard.ts';
import { encodeWhatsapp } from './whatsapp.ts';
import { encodeWifi } from './wifi.ts';

export type UrlInput = { url: string };
export type WifiInput = {
  ssid: string;
  password: string;
  security: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
};
export type WhatsappInput = { countryCode: string; phone: string; message: string };
export type TextoInput = { texto: string };
export type EmailInput = { to: string; subject: string; body: string };
export type VcardInput = {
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
export type UbicacionInput = { lat: string; lng: string; format: 'maps' | 'geo' };

export type PayloadInputs = {
  url: UrlInput;
  wifi: WifiInput;
  whatsapp: WhatsappInput;
  texto: TextoInput;
  email: EmailInput;
  vcard: VcardInput;
  ubicacion: UbicacionInput;
};

// El tipo mapeado obliga a cubrir cada id de QrTypeId: `npm run check` falla si falta uno.
const ENCODERS: { [K in QrTypeId]: (input: PayloadInputs[K]) => EncodeResult } = {
  url: encodeUrl,
  wifi: encodeWifi,
  whatsapp: encodeWhatsapp,
  texto: encodeTexto,
  email: encodeEmail,
  vcard: encodeVcard,
  ubicacion: encodeUbicacion,
};

export function encodePayload<T extends QrTypeId>(type: T, input: PayloadInputs[T]): EncodeResult {
  const encoder: (input: PayloadInputs[T]) => EncodeResult = ENCODERS[type];
  return encoder(input);
}

export const EMPTY_INPUTS: PayloadInputs = {
  url: { url: '' },
  wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
  whatsapp: { countryCode: '52', phone: '', message: '' },
  texto: { texto: '' },
  email: { to: '', subject: '', body: '' },
  vcard: {
    nombre: '',
    apellido: '',
    organizacion: '',
    puesto: '',
    telefono: '',
    email: '',
    sitio: '',
    calle: '',
    ciudad: '',
    estado: '',
    cp: '',
    pais: '',
  },
  ubicacion: { lat: '', lng: '', format: 'maps' },
};
