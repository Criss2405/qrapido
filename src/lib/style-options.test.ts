import { describe, expect, it } from 'vitest';
import {
  clampStyle,
  DEFAULT_STYLE,
  LOGO_MAX_BYTES,
  resolveEcc,
  type StyleOptions,
  validateLogoFile,
} from './style-options.ts';

describe('resolveEcc', () => {
  it('auto da M sin logo y H con logo', () => {
    expect(resolveEcc({ eccOverride: 'auto', logo: null })).toBe('M');
    expect(resolveEcc({ eccOverride: 'auto', logo: 'data:image/png;base64,AAAA' })).toBe('H');
  });

  it('respeta cualquier nivel explícito', () => {
    for (const level of ['L', 'M', 'Q', 'H'] as const) {
      expect(resolveEcc({ eccOverride: level, logo: null })).toBe(level);
      expect(resolveEcc({ eccOverride: level, logo: 'data:image/png;base64,AAAA' })).toBe(level);
    }
  });
});

describe('clampStyle', () => {
  it('lleva logoSize a 0.15–0.4', () => {
    expect(clampStyle({ ...DEFAULT_STYLE, logoSize: 0.9 }).logoSize).toBe(0.4);
    expect(clampStyle({ ...DEFAULT_STYLE, logoSize: 0.05 }).logoSize).toBe(0.15);
  });

  it('lleva margin a un entero 0–40', () => {
    expect(clampStyle({ ...DEFAULT_STYLE, margin: 55 }).margin).toBe(40);
    expect(clampStyle({ ...DEFAULT_STYLE, margin: -3 }).margin).toBe(0);
    expect(clampStyle({ ...DEFAULT_STYLE, margin: 12.6 }).margin).toBe(13);
  });

  it('devuelve las enumeraciones desconocidas a su valor por defecto', () => {
    const broken = {
      ...DEFAULT_STYLE,
      dotsType: 'estrella',
      cornersSquareType: 'hexagono',
      cornersDotType: 'triangulo',
      eccOverride: 'X',
      exportSize: 999,
    } as unknown as StyleOptions;
    expect(clampStyle(broken)).toEqual(DEFAULT_STYLE);
  });

  it('deja intacto el estilo por defecto', () => {
    expect(clampStyle(DEFAULT_STYLE)).toEqual(DEFAULT_STYLE);
  });
});

describe('validateLogoFile', () => {
  it('acepta un PNG de exactamente 1 MB', () => {
    expect(validateLogoFile({ size: LOGO_MAX_BYTES, type: 'image/png' })).toBeNull();
    expect(validateLogoFile({ size: 1_048_576, type: 'image/png' })).toBeNull();
  });

  it('rechaza un byte de más', () => {
    expect(validateLogoFile({ size: 1_048_577, type: 'image/png' })).toBe(
      'El logo pesa más de 1 MB.',
    );
  });

  it('rechaza tipos que no son PNG, JPG o SVG', () => {
    expect(validateLogoFile({ size: 100, type: 'image/gif' })).toBe('Usa un logo PNG, JPG o SVG.');
  });

  it('acepta JPG y SVG', () => {
    expect(validateLogoFile({ size: 100, type: 'image/jpeg' })).toBeNull();
    expect(validateLogoFile({ size: 100, type: 'image/svg+xml' })).toBeNull();
  });
});
