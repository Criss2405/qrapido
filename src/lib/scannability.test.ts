import { describe, expect, it } from 'vitest';
import { assessScannability, contrastRatio } from './scannability.ts';
import { DEFAULT_STYLE } from './style-options.ts';

const LOGO = 'data:image/png;base64,AAAA';
const codes = (findings: ReturnType<typeof assessScannability>) => findings.map((f) => f.code);

describe('contrastRatio', () => {
  it('negro sobre blanco es cercano a 21', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });

  it('es simétrico y acepta hex de 3 dígitos', () => {
    expect(contrastRatio('#fff', '#000')).toBeCloseTo(contrastRatio('#000000', '#ffffff'), 10);
  });
});

describe('assessScannability', () => {
  it('no encuentra nada con el estilo por defecto', () => {
    expect(assessScannability('https://ejemplo.com/', DEFAULT_STYLE)).toEqual([]);
  });

  it('avisa contraste bajo con puntos #bbbbbb sobre blanco', () => {
    const findings = assessScannability('https://ejemplo.com/', {
      ...DEFAULT_STYLE,
      dotsColor: '#bbbbbb',
      backgroundColor: '#ffffff',
    });
    expect(codes(findings)).toEqual(['low-contrast']);
    expect(findings[0]).toEqual({
      level: 'warning',
      code: 'low-contrast',
      message:
        'Contraste bajo (1.9:1). Usa colores más oscuros sobre fondo claro; se recomienda al menos 4.5:1.',
    });
  });

  it('considera los colores del degradado', () => {
    const findings = assessScannability('x', {
      ...DEFAULT_STYLE,
      dotsGradient: { type: 'linear', rotation: 45, from: '#26251e', to: '#dddddd' },
    });
    expect(codes(findings)).toContain('low-contrast');
  });

  it('avisa colores invertidos con puntos blancos sobre fondo oscuro', () => {
    const findings = assessScannability('https://ejemplo.com/', {
      ...DEFAULT_STYLE,
      dotsColor: '#ffffff',
      cornersSquareColor: '#ffffff',
      cornersDotColor: '#ffffff',
      backgroundColor: '#26251e',
    });
    expect(codes(findings)).toEqual(['inverted']);
    expect(findings[0].message).toBe('Colores invertidos: algunos lectores no leen QR invertidos.');
  });

  it('usa blanco como fondo cuando es transparente', () => {
    const findings = assessScannability('x', {
      ...DEFAULT_STYLE,
      backgroundColor: '#000000',
      transparentBackground: true,
    });
    expect(findings).toEqual([]);
  });

  it('marca too-long a partir de 2332 bytes con M', () => {
    expect(codes(assessScannability('a'.repeat(2331), DEFAULT_STYLE))).toEqual([]);
    const findings = assessScannability('a'.repeat(2332), DEFAULT_STYLE);
    expect(findings).toEqual([
      {
        level: 'error',
        code: 'too-long',
        message: 'El contenido es demasiado largo para un código QR con corrección M.',
      },
    ]);
  });

  it('marca too-long a partir de 1274 bytes con H y cuenta bytes UTF-8', () => {
    const style = { ...DEFAULT_STYLE, eccOverride: 'H' as const };
    expect(codes(assessScannability('a'.repeat(1273), style))).toEqual([]);
    expect(codes(assessScannability('a'.repeat(1274), style))).toEqual(['too-long']);
    // 'ñ' ocupa 2 bytes: 637 × 2 = 1274.
    expect(codes(assessScannability('ñ'.repeat(637), style))).toEqual(['too-long']);
  });

  it('avisa logo grande sin corrección H', () => {
    const findings = assessScannability('x', {
      ...DEFAULT_STYLE,
      logo: LOGO,
      logoSize: 0.35,
      eccOverride: 'M',
    });
    expect(findings).toEqual([
      {
        level: 'warning',
        code: 'logo-too-big',
        message:
          'Logo grande sin corrección de errores H: sube la corrección a H o reduce el logo.',
      },
    ]);
  });

  it('no avisa el logo grande cuando auto sube a H', () => {
    const findings = assessScannability('x', { ...DEFAULT_STYLE, logo: LOGO, logoSize: 0.35 });
    expect(findings).toEqual([]);
  });
});
