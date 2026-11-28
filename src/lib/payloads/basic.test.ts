import { describe, expect, it } from 'vitest';
import { encodeEmail } from './email.ts';
import { encodeTexto } from './texto.ts';
import { encodeUrl } from './url.ts';

describe('encodeUrl', () => {
  it('recorta y antepone https:// cuando falta el esquema', () => {
    expect(encodeUrl({ url: '  ejemplo.com ' })).toEqual({
      ok: true,
      value: 'https://ejemplo.com/',
    });
  });

  it('deja intacta una URL http completa', () => {
    expect(encodeUrl({ url: 'http://a.mx/ruta?x=1' })).toEqual({
      ok: true,
      value: 'http://a.mx/ruta?x=1',
    });
  });

  it('pide una dirección si está vacía', () => {
    expect(encodeUrl({ url: '   ' })).toEqual({
      ok: false,
      errors: { url: 'Escribe una dirección web.' },
    });
  });

  it('rechaza esquemas que no son http o https', () => {
    for (const url of ['ftp://a.mx', 'javascript:alert(1)']) {
      expect(encodeUrl({ url })).toEqual({
        ok: false,
        errors: { url: 'Solo se permiten enlaces http o https.' },
      });
    }
  });

  it('rechaza un host sin punto', () => {
    expect(encodeUrl({ url: 'https://hola' })).toEqual({
      ok: false,
      errors: { url: 'Esa dirección no parece válida.' },
    });
  });

  it('acepta localhost', () => {
    expect(encodeUrl({ url: 'http://localhost/' })).toEqual({
      ok: true,
      value: 'http://localhost/',
    });
  });
});

describe('encodeTexto', () => {
  it('devuelve el texto tal cual', () => {
    expect(encodeTexto({ texto: ' Hola, ¿qué tal? ñ ' })).toEqual({
      ok: true,
      value: ' Hola, ¿qué tal? ñ ',
    });
  });

  it('pide texto si está vacío', () => {
    expect(encodeTexto({ texto: '  \n ' })).toEqual({
      ok: false,
      errors: { texto: 'Escribe el texto que quieres codificar.' },
    });
  });

  it('avisa con más de 1000 caracteres', () => {
    const texto = 'a'.repeat(1001);
    expect(encodeTexto({ texto })).toEqual({
      ok: true,
      value: texto,
      warnings: {
        texto: 'Textos de más de 1000 caracteres generan códigos densos y difíciles de leer.',
      },
    });
  });

  it('no avisa con exactamente 1000 caracteres', () => {
    const texto = 'a'.repeat(1000);
    expect(encodeTexto({ texto })).toEqual({ ok: true, value: texto });
  });

  it('rechaza más de 2000 caracteres', () => {
    expect(encodeTexto({ texto: 'a'.repeat(2001) })).toEqual({
      ok: false,
      errors: { texto: 'El texto supera 2000 caracteres.' },
    });
  });

  it('cuenta puntos de código y no unidades UTF-16', () => {
    const result = encodeTexto({ texto: '😀'.repeat(1000) });
    expect(result).toEqual({ ok: true, value: '😀'.repeat(1000) });
  });
});

describe('encodeEmail', () => {
  it('codifica asunto y cuerpo con encodeURIComponent', () => {
    expect(
      encodeEmail({ to: 'hola@qrapido.mx', subject: 'Cotización', body: 'Hola, ¿qué tal?' }),
    ).toEqual({
      ok: true,
      value:
        'mailto:hola@qrapido.mx?subject=Cotizaci%C3%B3n&body=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F',
    });
  });

  it('omite asunto y cuerpo vacíos', () => {
    expect(encodeEmail({ to: ' hola@qrapido.mx ', subject: '  ', body: '' })).toEqual({
      ok: true,
      value: 'mailto:hola@qrapido.mx',
    });
  });

  it('incluye solo el cuerpo cuando no hay asunto', () => {
    expect(encodeEmail({ to: 'hola@qrapido.mx', subject: '', body: 'Hola' })).toEqual({
      ok: true,
      value: 'mailto:hola@qrapido.mx?body=Hola',
    });
  });

  it('rechaza una dirección inválida', () => {
    expect(encodeEmail({ to: 'hola', subject: '', body: '' })).toEqual({
      ok: false,
      errors: { to: 'Escribe un correo válido, por ejemplo nombre@dominio.mx.' },
    });
  });
});
