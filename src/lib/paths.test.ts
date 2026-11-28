import { describe, expect, it } from 'vitest';
import { joinBase } from './paths.ts';

describe('joinBase', () => {
  it('une la base con una página quitando la barra inicial', () => {
    expect(joinBase('/qrapido', '/qr-wifi/')).toBe('/qrapido/qr-wifi/');
  });

  it('devuelve la base con barra final cuando la ruta está vacía', () => {
    expect(joinBase('/qrapido/', '')).toBe('/qrapido/');
  });

  it('une la base con un ancla', () => {
    expect(joinBase('/qrapido', '#generador')).toBe('/qrapido/#generador');
  });

  it('no agrega barra final a un archivo con base raíz', () => {
    expect(joinBase('/', 'favicon.svg')).toBe('/favicon.svg');
  });
});
