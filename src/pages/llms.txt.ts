import type { APIRoute } from 'astro';
import { QR_TYPES } from '../data/qr-types.ts';
import { url } from '../lib/paths.ts';

export const GET: APIRoute = ({ site }) => {
  const absolute = (path: string) => new URL(url(path), site).href;
  const lines = [
    '# QRápido',
    '',
    `> Generador de códigos QR gratis y sin registro con ${QR_TYPES.length} tipos (URL, WiFi, WhatsApp, texto, correo, contacto vCard y ubicación). Personaliza colores, esquinas y logo, y descarga en PNG o SVG. Todo se genera en el navegador: nada se envía ni se guarda.`,
    '',
    '## Páginas',
    '',
    `- [Generador de códigos QR](${absolute('')}): generador con todos los tipos y personalización`,
    ...QR_TYPES.map(
      (type) => `- [${type.title}](${absolute(`${type.slug}/`)}): ${type.description}`,
    ),
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
