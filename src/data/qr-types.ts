// Fuente única de los tipos de QR. Sin imports en tiempo de ejecución ni `enum`:
// scripts/seo-audit.mjs carga este archivo directo con Node.

export const QR_TYPE_IDS = [
  'url',
  'wifi',
  'whatsapp',
  'texto',
  'email',
  'vcard',
  'ubicacion',
] as const;

export type QrTypeId = (typeof QR_TYPE_IDS)[number];

export type QrTypeRecord = {
  id: QrTypeId;
  slug: `qr-${QrTypeId}`;
  label: string;
  navLabel: string;
};

export const QR_TYPES: QrTypeRecord[] = [
  { id: 'url', slug: 'qr-url', label: 'Enlace (URL)', navLabel: 'QR de URL' },
  { id: 'wifi', slug: 'qr-wifi', label: 'WiFi', navLabel: 'QR de WiFi' },
  { id: 'whatsapp', slug: 'qr-whatsapp', label: 'WhatsApp', navLabel: 'QR de WhatsApp' },
  { id: 'texto', slug: 'qr-texto', label: 'Texto', navLabel: 'QR de texto' },
  { id: 'email', slug: 'qr-email', label: 'Correo', navLabel: 'QR de correo' },
  { id: 'vcard', slug: 'qr-vcard', label: 'Contacto (vCard)', navLabel: 'QR de contacto (vCard)' },
  { id: 'ubicacion', slug: 'qr-ubicacion', label: 'Ubicación', navLabel: 'QR de ubicación' },
];
