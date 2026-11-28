// Definición de los campos de cada tipo de QR: fuente única de TypeFields.astro.
import type { QrTypeId } from '../../data/qr-types.ts';

export type FieldKind =
  | 'text'
  | 'url'
  | 'email'
  | 'tel'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'number';

export type FieldDef = {
  name: string;
  label: string;
  kind: FieldKind;
  autocomplete?: string;
  inputmode?: 'text' | 'url' | 'email' | 'tel' | 'numeric' | 'decimal';
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
  placeholder?: string;
};

export const TEXTO_MAX = 2000;

export const FIELD_DEFS: { [K in QrTypeId]: FieldDef[] } = {
  url: [
    {
      name: 'url',
      label: 'Dirección web',
      kind: 'url',
      autocomplete: 'url',
      inputmode: 'url',
      required: true,
      placeholder: 'https://tusitio.mx',
    },
  ],
  wifi: [
    { name: 'ssid', label: 'Nombre de la red (SSID)', kind: 'text', required: true },
    {
      name: 'security',
      label: 'Seguridad',
      kind: 'select',
      options: [
        { value: 'WPA', label: 'WPA/WPA2/WPA3' },
        { value: 'WEP', label: 'WEP' },
        { value: 'nopass', label: 'Sin contraseña' },
      ],
    },
    { name: 'password', label: 'Contraseña', kind: 'text', autocomplete: 'off', required: true },
    { name: 'hidden', label: 'Red oculta', kind: 'checkbox' },
  ],
  whatsapp: [
    {
      name: 'countryCode',
      label: 'Clave de país',
      kind: 'text',
      inputmode: 'numeric',
      autocomplete: 'tel-country-code',
    },
    {
      name: 'phone',
      label: 'Número de WhatsApp',
      kind: 'tel',
      autocomplete: 'tel-national',
      inputmode: 'tel',
      required: true,
    },
    { name: 'message', label: 'Mensaje (opcional)', kind: 'textarea' },
  ],
  texto: [{ name: 'texto', label: 'Texto', kind: 'textarea', required: true }],
  email: [
    {
      name: 'to',
      label: 'Correo del destinatario',
      kind: 'email',
      autocomplete: 'email',
      inputmode: 'email',
      required: true,
    },
    { name: 'subject', label: 'Asunto (opcional)', kind: 'text' },
    { name: 'body', label: 'Cuerpo del correo (opcional)', kind: 'textarea' },
  ],
  vcard: [
    { name: 'nombre', label: 'Nombre', kind: 'text', autocomplete: 'given-name', required: true },
    { name: 'apellido', label: 'Apellidos', kind: 'text', autocomplete: 'family-name' },
    { name: 'organizacion', label: 'Empresa', kind: 'text', autocomplete: 'organization' },
    { name: 'puesto', label: 'Puesto', kind: 'text', autocomplete: 'organization-title' },
    { name: 'telefono', label: 'Teléfono', kind: 'tel', autocomplete: 'tel', inputmode: 'tel' },
    { name: 'email', label: 'Correo', kind: 'email', autocomplete: 'email', inputmode: 'email' },
    { name: 'sitio', label: 'Sitio web', kind: 'url', autocomplete: 'url', inputmode: 'url' },
    { name: 'calle', label: 'Calle y número', kind: 'text', autocomplete: 'street-address' },
    { name: 'ciudad', label: 'Ciudad', kind: 'text', autocomplete: 'address-level2' },
    { name: 'estado', label: 'Estado', kind: 'text', autocomplete: 'address-level1' },
    { name: 'cp', label: 'Código postal', kind: 'text', autocomplete: 'postal-code' },
    { name: 'pais', label: 'País', kind: 'text', autocomplete: 'country-name' },
  ],
  ubicacion: [
    { name: 'lat', label: 'Latitud', kind: 'text', inputmode: 'decimal', required: true },
    { name: 'lng', label: 'Longitud', kind: 'text', inputmode: 'decimal', required: true },
    {
      name: 'format',
      label: 'Formato',
      kind: 'select',
      options: [
        { value: 'maps', label: 'Enlace de Google Maps' },
        { value: 'geo', label: 'geo: (estándar)' },
      ],
    },
  ],
};

export const fieldId = (type: QrTypeId, name: string) => `f-${type}-${name}`;
export const errorId = (type: QrTypeId, name: string) => `err-${type}-${name}`;
export const warningId = (type: QrTypeId, name: string) => `warn-${type}-${name}`;
export const helpId = (type: QrTypeId, name: string) => `help-${type}-${name}`;
