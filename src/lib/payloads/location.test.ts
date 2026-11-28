import { describe, expect, it } from 'vitest';
import { parseMapsLink } from './maps-link.ts';
import { encodeUbicacion } from './ubicacion.ts';

describe('encodeUbicacion', () => {
  it('genera el enlace de Google Maps', () => {
    expect(encodeUbicacion({ lat: '19.432608', lng: '-99.133209', format: 'maps' })).toEqual({
      ok: true,
      value: 'https://www.google.com/maps/search/?api=1&query=19.432608,-99.133209',
    });
  });

  it('genera geo:', () => {
    expect(encodeUbicacion({ lat: '19.432608', lng: '-99.133209', format: 'geo' })).toEqual({
      ok: true,
      value: 'geo:19.432608,-99.133209',
    });
  });

  it('rechaza una latitud fuera de rango o con más de 6 decimales', () => {
    for (const lat of ['91', '19.1234567']) {
      expect(encodeUbicacion({ lat, lng: '-99.1', format: 'maps' })).toEqual({
        ok: false,
        errors: { lat: 'La latitud debe estar entre -90 y 90, con hasta 6 decimales.' },
      });
    }
  });

  it('rechaza una longitud fuera de rango', () => {
    expect(encodeUbicacion({ lat: '19', lng: '-181', format: 'geo' })).toEqual({
      ok: false,
      errors: { lng: 'La longitud debe estar entre -180 y 180, con hasta 6 decimales.' },
    });
  });

  it('acepta los extremos', () => {
    expect(encodeUbicacion({ lat: '-90', lng: '180', format: 'geo' })).toEqual({
      ok: true,
      value: 'geo:-90,180',
    });
  });
});

describe('parseMapsLink', () => {
  it('prefiere el pin !3d…!4d… y redondea a 6 decimales', () => {
    const link =
      'https://www.google.com/maps/place/Z%C3%B3calo/@19.4326077,-99.133208,17z/data=!3m1!4b1!4m6!3m5!8m2!3d19.4326018!4d-99.1331782';
    expect(parseMapsLink(link)).toEqual({ ok: true, lat: '19.432602', lng: '-99.133178' });
  });

  it('lee el encuadre @lat,lng', () => {
    expect(parseMapsLink('https://www.google.com/maps/@19.4326077,-99.133208,15z')).toEqual({
      ok: true,
      lat: '19.432608',
      lng: '-99.133208',
    });
  });

  it('lee q=', () => {
    expect(parseMapsLink('https://maps.google.com/?q=20.6597,-103.3496')).toEqual({
      ok: true,
      lat: '20.6597',
      lng: '-103.3496',
    });
  });

  it('lee query= con %2C', () => {
    expect(
      parseMapsLink('https://www.google.com/maps/search/?api=1&query=21.1619%2C-86.8515'),
    ).toEqual({ ok: true, lat: '21.1619', lng: '-86.8515' });
  });

  it('lee ll=', () => {
    expect(parseMapsLink('https://maps.google.com/?ll=25.6866,-100.3161&z=12')).toEqual({
      ok: true,
      lat: '25.6866',
      lng: '-100.3161',
    });
  });

  it('rechaza los enlaces cortos sin pedir nada a la red', () => {
    const result = parseMapsLink('https://maps.app.goo.gl/AbCdEf123');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.startsWith('Los enlaces cortos')).toBe(true);
  });

  it('avisa cuando no hay coordenadas', () => {
    expect(parseMapsLink('hola')).toEqual({
      ok: false,
      error: 'No encontramos coordenadas en ese enlace.',
    });
  });

  it('avisa cuando las coordenadas están fuera de rango', () => {
    expect(parseMapsLink('https://maps.google.com/?q=95,10')).toEqual({
      ok: false,
      error: 'No encontramos coordenadas en ese enlace.',
    });
  });
});
