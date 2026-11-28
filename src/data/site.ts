// Fuente única de los datos del sitio: encabezado y pie leen de aquí.
import { url } from '../lib/paths.ts';
import { QR_TYPES } from './qr-types.ts';

export type NavItem = {
  label: string;
  href: string;
  external?: boolean;
  children?: NavItem[];
};

export const SITE_NAME = 'QRápido';
export const SITE_TAGLINE = 'Gratis · sin registro · sin caducidad';

// `||` y no `??`: un .env con la clave vacía no debe dejar un enlace vacío.
export const REPO_URL: string = import.meta.env.PUBLIC_REPO_URL || 'https://github.com/';
export const AUTHOR_NAME: string = import.meta.env.PUBLIC_AUTHOR_NAME || 'QRápido';

export const NAV: NavItem[] = [
  {
    label: 'Tipos',
    href: url('#tipos'),
    children: QR_TYPES.map((type) => ({ label: type.navLabel, href: url(`${type.slug}/`) })),
  },
  { label: 'Preguntas', href: url('#preguntas') },
  { label: 'GitHub', href: REPO_URL, external: true },
];
