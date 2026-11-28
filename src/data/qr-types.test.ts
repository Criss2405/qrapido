import { describe, expect, it } from 'vitest';
import { QR_TYPES } from './qr-types.ts';

const length = (s: string) => [...s].length;
const sentences = (s: string) => s.split(/[.!?](?:\s|$)/).filter(Boolean).length;

describe('contenido SEO de QR_TYPES', () => {
  it('cada título es único y mide 10–60 caracteres', () => {
    const titles = QR_TYPES.map((type) => type.title);
    expect(new Set(titles).size).toBe(QR_TYPES.length);
    for (const title of titles) {
      expect(length(title), title).toBeGreaterThanOrEqual(10);
      expect(length(title), title).toBeLessThanOrEqual(60);
    }
  });

  it('cada descripción es única y mide 120–160 caracteres', () => {
    const descriptions = QR_TYPES.map((type) => type.description);
    expect(new Set(descriptions).size).toBe(QR_TYPES.length);
    for (const description of descriptions) {
      expect(length(description), description).toBeGreaterThanOrEqual(120);
      expect(length(description), description).toBeLessThanOrEqual(160);
    }
  });

  for (const type of QR_TYPES) {
    describe(type.id, () => {
      it('tiene un intro de 2 o 3 oraciones', () => {
        const count = sentences(type.intro);
        expect(count, type.intro).toBeGreaterThanOrEqual(2);
        expect(count, type.intro).toBeLessThanOrEqual(3);
      });

      it('tiene de 3 a 5 pasos no vacíos', () => {
        expect(type.steps.length).toBeGreaterThanOrEqual(3);
        expect(type.steps.length).toBeLessThanOrEqual(5);
        for (const step of type.steps) expect(step.trim()).not.toBe('');
      });

      it('tiene de 3 a 5 preguntas que terminan en ? con respuesta', () => {
        expect(type.faqs.length).toBeGreaterThanOrEqual(3);
        expect(type.faqs.length).toBeLessThanOrEqual(5);
        for (const faq of type.faqs) {
          expect(faq.q.endsWith('?'), faq.q).toBe(true);
          expect(faq.a.trim()).not.toBe('');
        }
      });

      it('el h1 empieza con "Cómo crear un código QR"', () => {
        expect(type.h1.startsWith('Cómo crear un código QR')).toBe(true);
      });
    });
  }
});
