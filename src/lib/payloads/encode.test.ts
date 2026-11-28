import { describe, expect, it } from 'vitest';
import { QR_TYPE_IDS } from '../../data/qr-types.ts';
import { EMPTY_INPUTS, encodePayload, type PayloadInputs } from './encode.ts';

const VALID: PayloadInputs = {
  url: { url: 'qrapido.mx' },
  wifi: { ssid: 'Casa', password: 'secreta', security: 'WPA', hidden: false },
  whatsapp: { countryCode: '52', phone: '5512345678', message: 'Hola' },
  texto: { texto: 'Hola, mundo' },
  email: { to: 'hola@qrapido.mx', subject: 'Hola', body: '' },
  vcard: { ...EMPTY_INPUTS.vcard, nombre: 'Ana' },
  ubicacion: { lat: '19.4326', lng: '-99.1332', format: 'geo' },
};

describe('encodePayload', () => {
  for (const id of QR_TYPE_IDS) {
    it(`codifica un ejemplo válido de ${id}`, () => {
      const result = encodePayload(id, VALID[id]);
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.value.length).toBeGreaterThan(0);
    });
  }

  it('falla con una URL vacía', () => {
    expect(encodePayload('url', EMPTY_INPUTS.url)).toEqual({
      ok: false,
      errors: { url: 'Escribe una dirección web.' },
    });
  });
});

describe('EMPTY_INPUTS', () => {
  it('trae una entrada por cada tipo', () => {
    expect(Object.keys(EMPTY_INPUTS)).toEqual([...QR_TYPE_IDS]);
  });

  it('arranca con 52, WPA y Maps', () => {
    expect(EMPTY_INPUTS.whatsapp.countryCode).toBe('52');
    expect(EMPTY_INPUTS.wifi.security).toBe('WPA');
    expect(EMPTY_INPUTS.wifi.hidden).toBe(false);
    expect(EMPTY_INPUTS.ubicacion.format).toBe('maps');
  });
});
