import { describe, expect, it } from 'vitest';
import { QR_TYPES } from '../data/qr-types.ts';
import { breadcrumbLd, faqPageLd, serializeLd, webApplicationLd } from './jsonld.ts';

describe('faqPageLd', () => {
  it('devuelve un Question por pregunta con su respuesta', () => {
    const faqs = QR_TYPES[1].faqs;
    const ld = faqPageLd(faqs);
    expect(ld['@type']).toBe('FAQPage');
    expect(ld.mainEntity).toHaveLength(faqs.length);
    ld.mainEntity.forEach((entity, index) => {
      expect(entity['@type']).toBe('Question');
      expect(entity.name).toBe(faqs[index].q);
      expect(entity.acceptedAnswer).toEqual({ '@type': 'Answer', text: faqs[index].a });
    });
  });
});

describe('breadcrumbLd', () => {
  it('numera desde 1 con URLs absolutas', () => {
    const ld = breadcrumbLd([
      { name: 'Inicio', url: 'http://localhost:4321/qrapido/' },
      { name: 'QR de WiFi', url: 'http://localhost:4321/qrapido/qr-wifi/' },
    ]);
    expect(ld['@type']).toBe('BreadcrumbList');
    expect(ld.itemListElement.map((item) => item.position)).toEqual([1, 2]);
    for (const item of ld.itemListElement) {
      expect(item['@type']).toBe('ListItem');
      expect(() => new URL(item.item)).not.toThrow();
      expect(item.item.startsWith('http')).toBe(true);
    }
  });
});

describe('webApplicationLd', () => {
  it('describe una aplicación gratuita en español', () => {
    const ld = webApplicationLd({
      name: 'QRápido',
      url: 'http://localhost:4321/qrapido/',
      description: 'Generador de códigos QR.',
    });
    expect(ld).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      applicationCategory: 'UtilitiesApplication',
      inLanguage: 'es-MX',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'MXN' },
    });
  });
});

describe('serializeLd', () => {
  it('no deja pasar </script>', () => {
    const json = serializeLd({ text: 'hola </script><script>alert(1)</script>' });
    expect(json).not.toContain('</script>');
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual({ text: 'hola </script><script>alert(1)</script>' });
  });
});
