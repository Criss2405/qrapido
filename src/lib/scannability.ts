// Avisos de legibilidad: contraste WCAG, colores invertidos, logo y capacidad. Módulo puro.
import { type EccLevel, resolveEcc, type StyleOptions } from './style-options.ts';

export type Finding = {
  level: 'warning' | 'error';
  code: 'low-contrast' | 'inverted' | 'logo-too-big' | 'too-long';
  message: string;
};

/** Capacidad en bytes (modo byte, versión 40) por nivel de corrección. */
export const BYTE_CAPACITY: Record<EccLevel, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 };

const MIN_CONTRAST = 4.5;
const LOGO_SIZE_LIMIT = 0.3;
const FALLBACK_BACKGROUND = '#ffffff';

function channels(hex: string): [number, number, number] {
  let h = hex.trim().replace(/^#/, '');
  if (h.length === 3)
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  const n = Number.parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Luminancia relativa sRGB según WCAG 2.x. */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razón de contraste WCAG entre dos colores hex (1 a 21). */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function assessScannability(payload: string, style: StyleOptions): Finding[] {
  const findings: Finding[] = [];
  const background = style.transparentBackground ? FALLBACK_BACKGROUND : style.backgroundColor;
  const dotColors = [
    ...(style.dotsGradient ? [style.dotsGradient.from, style.dotsGradient.to] : [style.dotsColor]),
    style.cornersSquareColor,
    style.cornersDotColor,
  ];

  const worst = Math.min(...dotColors.map((color) => contrastRatio(color, background)));
  if (worst < MIN_CONTRAST) {
    findings.push({
      level: 'warning',
      code: 'low-contrast',
      message: `Contraste bajo (${worst.toFixed(1)}:1). Usa colores más oscuros sobre fondo claro; se recomienda al menos 4.5:1.`,
    });
  }

  const backgroundLuminance = relativeLuminance(background);
  if (dotColors.some((color) => relativeLuminance(color) > backgroundLuminance)) {
    findings.push({
      level: 'warning',
      code: 'inverted',
      message: 'Colores invertidos: algunos lectores no leen QR invertidos.',
    });
  }

  const ecc = resolveEcc(style);
  if (style.logo && style.logoSize > LOGO_SIZE_LIMIT && ecc !== 'H') {
    findings.push({
      level: 'warning',
      code: 'logo-too-big',
      message: 'Logo grande sin corrección de errores H: sube la corrección a H o reduce el logo.',
    });
  }

  if (new TextEncoder().encode(payload).length > BYTE_CAPACITY[ecc]) {
    findings.push({
      level: 'error',
      code: 'too-long',
      message: `El contenido es demasiado largo para un código QR con corrección ${ecc}.`,
    });
  }

  return findings;
}
