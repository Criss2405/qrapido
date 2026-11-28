// Opciones de estilo del QR: tipos, valores por defecto y saneado. Módulo puro, sin DOM.

export const DOT_TYPES = [
  'square',
  'dots',
  'rounded',
  'classy',
  'classy-rounded',
  'extra-rounded',
] as const;
export const CORNER_SQUARE_TYPES = ['square', 'dot', 'extra-rounded'] as const;
export const CORNER_DOT_TYPES = ['square', 'dot'] as const;
export const ECC_LEVELS = ['L', 'M', 'Q', 'H'] as const;
export const ECC_OVERRIDES = ['auto', ...ECC_LEVELS] as const;
export const EXPORT_SIZES = [512, 1024, 2048] as const;
export const GRADIENT_TYPES = ['linear', 'radial'] as const;

export type EccLevel = (typeof ECC_LEVELS)[number];
export type Gradient = {
  type: (typeof GRADIENT_TYPES)[number];
  rotation: number;
  from: string;
  to: string;
};
export type StyleOptions = {
  dotsType: (typeof DOT_TYPES)[number];
  dotsColor: string;
  dotsGradient: Gradient | null;
  backgroundColor: string;
  transparentBackground: boolean;
  cornersSquareType: (typeof CORNER_SQUARE_TYPES)[number];
  cornersSquareColor: string;
  cornersDotType: (typeof CORNER_DOT_TYPES)[number];
  cornersDotColor: string;
  logo: string | null;
  logoSize: number;
  margin: number;
  eccOverride: 'auto' | EccLevel;
  exportSize: (typeof EXPORT_SIZES)[number];
};

export const DEFAULT_STYLE: StyleOptions = {
  dotsType: 'square',
  dotsColor: '#26251e',
  dotsGradient: null,
  backgroundColor: '#ffffff',
  transparentBackground: false,
  cornersSquareType: 'square',
  cornersSquareColor: '#26251e',
  cornersDotType: 'square',
  cornersDotColor: '#26251e',
  logo: null,
  logoSize: 0.3,
  margin: 16,
  eccOverride: 'auto',
  exportSize: 1024,
};

export const LOGO_MIN_SIZE = 0.15;
export const LOGO_MAX_SIZE = 0.4;
export const MARGIN_MAX = 40;
export const LOGO_MAX_BYTES = 1_048_576;
export const LOGO_MAX_PX = 512;
const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml'];

/** Nivel de corrección efectivo: `auto` sube a H cuando hay logo. */
export function resolveEcc(style: Pick<StyleOptions, 'eccOverride' | 'logo'>): EccLevel {
  if (style.eccOverride !== 'auto') return style.eccOverride;
  return style.logo ? 'H' : 'M';
}

function oneOf<T>(options: readonly T[], value: unknown, fallback: T): T {
  return options.includes(value as T) ? (value as T) : fallback;
}

function clamp(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** Lleva cada opción a su rango válido; enumeraciones desconocidas vuelven al valor por defecto. */
export function clampStyle(style: StyleOptions): StyleOptions {
  const d = DEFAULT_STYLE;
  const gradient = style.dotsGradient
    ? {
        ...style.dotsGradient,
        type: oneOf(GRADIENT_TYPES, style.dotsGradient.type, 'linear'),
        rotation: clamp(style.dotsGradient.rotation, 0, 360, 0),
      }
    : null;

  return {
    ...style,
    dotsType: oneOf(DOT_TYPES, style.dotsType, d.dotsType),
    dotsGradient: gradient,
    cornersSquareType: oneOf(CORNER_SQUARE_TYPES, style.cornersSquareType, d.cornersSquareType),
    cornersDotType: oneOf(CORNER_DOT_TYPES, style.cornersDotType, d.cornersDotType),
    logoSize: clamp(style.logoSize, LOGO_MIN_SIZE, LOGO_MAX_SIZE, d.logoSize),
    margin: Math.round(clamp(style.margin, 0, MARGIN_MAX, d.margin)),
    eccOverride: oneOf(ECC_OVERRIDES, style.eccOverride, d.eccOverride),
    exportSize: oneOf(EXPORT_SIZES, style.exportSize, d.exportSize),
  };
}

/** Valida un logo antes de leerlo: devuelve el mensaje de error o `null`. */
export function validateLogoFile(file: { size: number; type: string }): string | null {
  if (file.size > LOGO_MAX_BYTES) return 'El logo pesa más de 1 MB.';
  if (!LOGO_TYPES.includes(file.type)) return 'Usa un logo PNG, JPG o SVG.';
  return null;
}
