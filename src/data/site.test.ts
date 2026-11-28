import { describe, expect, it } from 'vitest';
import { QR_TYPE_IDS, QR_TYPES } from './qr-types.ts';
import { NAV } from './site.ts';

describe('QR_TYPES', () => {
  it('tiene exactamente un registro por id, en el mismo orden', () => {
    expect(QR_TYPES.map((type) => type.id)).toEqual([...QR_TYPE_IDS]);
  });

  it('tiene slugs únicos con forma qr-<id>', () => {
    const slugs = QR_TYPES.map((type) => type.slug);
    expect(new Set(slugs).size).toBe(QR_TYPES.length);
    for (const slug of slugs) expect(slug).toMatch(/^qr-[a-z]+$/);
  });
});

describe('NAV', () => {
  it('lista Tipos con un hijo por tipo, luego Preguntas y GitHub externo', () => {
    expect(NAV.map((item) => item.label)).toEqual(['Tipos', 'Preguntas', 'GitHub']);

    const [tipos, , github] = NAV;
    const children = tipos.children ?? [];
    expect(children).toHaveLength(QR_TYPES.length);
    children.forEach((child, index) => {
      const type = QR_TYPES[index];
      expect(child.label).toBe(type.navLabel);
      expect(child.href.endsWith(`${type.slug}/`)).toBe(true);
    });

    expect(github.external).toBe(true);
  });
});
