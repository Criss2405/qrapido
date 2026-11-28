import { describe, expect, it } from 'vitest';
import type { EncodeResult } from './result.ts';
import { encodeVcard } from './vcard.ts';
import { encodeWhatsapp } from './whatsapp.ts';
import { encodeWifi } from './wifi.ts';

function encodedValue(result: EncodeResult): string {
  if (!result.ok) throw new Error(`Se esperaba ok: ${JSON.stringify(result.errors)}`);
  return result.value;
}

describe('encodeWhatsapp', () => {
  it('antepone la clave a un número de 10 dígitos y codifica el mensaje', () => {
    expect(
      encodeWhatsapp({
        countryCode: '52',
        phone: '(55) 1234-5678',
        message: 'Hola, quiero información',
      }),
    ).toEqual({
      ok: true,
      value: 'https://wa.me/525512345678?text=Hola%2C%20quiero%20informaci%C3%B3n',
    });
  });

  it('respeta un número internacional y omite el mensaje vacío', () => {
    expect(encodeWhatsapp({ countryCode: '52', phone: '+34 612 345 678', message: '  ' })).toEqual({
      ok: true,
      value: 'https://wa.me/34612345678',
    });
  });

  it('usa 52 cuando la clave está vacía', () => {
    expect(encodeWhatsapp({ countryCode: '', phone: '5512345678', message: '' })).toEqual({
      ok: true,
      value: 'https://wa.me/525512345678',
    });
  });

  it('rechaza un número demasiado corto', () => {
    expect(encodeWhatsapp({ countryCode: '52', phone: '123', message: '' })).toEqual({
      ok: false,
      errors: { phone: 'El número debe tener entre 8 y 15 dígitos, incluida la clave de país.' },
    });
  });

  it('pide un número si está vacío', () => {
    expect(encodeWhatsapp({ countryCode: '52', phone: ' - ', message: '' })).toEqual({
      ok: false,
      errors: { phone: 'Escribe un número de WhatsApp.' },
    });
  });
});

describe('encodeWifi', () => {
  it('escapa \\ ; , : " en SSID y contraseña', () => {
    expect(
      encodeWifi({
        security: 'WPA',
        ssid: 'Casa;Pérez',
        password: String.raw`a:b,c"d\e`,
        hidden: false,
      }),
    ).toEqual({ ok: true, value: String.raw`WIFI:T:WPA;S:Casa\;Pérez;P:a\:b\,c\"d\\e;H:false;;` });
  });

  it('omite P: sin contraseña', () => {
    expect(
      encodeWifi({ security: 'nopass', ssid: 'Invitados', password: 'ignorada', hidden: true }),
    ).toEqual({ ok: true, value: 'WIFI:T:nopass;S:Invitados;H:true;;' });
  });

  it('pide el SSID si está vacío', () => {
    expect(encodeWifi({ security: 'nopass', ssid: '  ', password: '', hidden: false })).toEqual({
      ok: false,
      errors: { ssid: 'Escribe el nombre de la red (SSID).' },
    });
  });

  it('rechaza un SSID de más de 32 caracteres', () => {
    expect(
      encodeWifi({ security: 'nopass', ssid: 'a'.repeat(33), password: '', hidden: false }),
    ).toEqual({ ok: false, errors: { ssid: 'El nombre de la red admite hasta 32 caracteres.' } });
  });

  it('pide contraseña con WPA o WEP', () => {
    expect(encodeWifi({ security: 'WEP', ssid: 'Casa', password: '', hidden: false })).toEqual({
      ok: false,
      errors: { password: 'Escribe la contraseña de la red o elige "Sin contraseña".' },
    });
  });
});

const EMPTY_CONTACT = {
  nombre: '',
  apellido: '',
  organizacion: '',
  puesto: '',
  telefono: '',
  email: '',
  sitio: '',
  calle: '',
  ciudad: '',
  estado: '',
  cp: '',
  pais: '',
};

describe('encodeVcard', () => {
  it('codifica el contacto completo con escapes y sin líneas vacías', () => {
    const value = encodedValue(
      encodeVcard({
        nombre: 'José',
        apellido: 'Pérez, Jr.',
        organizacion: 'Taller; Hnos.',
        puesto: '',
        telefono: '+52 55 1234 5678',
        email: 'jose@ejemplo.mx',
        sitio: '',
        calle: 'Av. Juárez 10',
        ciudad: 'CDMX',
        estado: '',
        cp: '06000',
        pais: 'México',
      }),
    );
    expect(value.split('\r\n')).toEqual([
      'BEGIN:VCARD',
      'VERSION:3.0',
      String.raw`N:Pérez\, Jr.;José;;;`,
      String.raw`FN:José Pérez\, Jr.`,
      String.raw`ORG:Taller\; Hnos.`,
      'TEL;TYPE=CELL:+52 55 1234 5678',
      'EMAIL:jose@ejemplo.mx',
      'ADR;TYPE=WORK:;;Av. Juárez 10;CDMX;;06000;México',
      'END:VCARD',
    ]);
    expect(value).not.toMatch(/(?<!\r)\n/);
    expect(value.endsWith('\r\n')).toBe(false);
  });

  it('omite ADR cuando todo el domicilio está vacío', () => {
    const value = encodedValue(encodeVcard({ ...EMPTY_CONTACT, nombre: 'Ana' }));
    expect(value).toBe(
      ['BEGIN:VCARD', 'VERSION:3.0', 'N:;Ana;;;', 'FN:Ana', 'END:VCARD'].join('\r\n'),
    );
  });

  it('escribe un salto de línea como los dos caracteres \\n', () => {
    const value = encodedValue(
      encodeVcard({ ...EMPTY_CONTACT, nombre: 'Ana', organizacion: 'Línea 1\nLínea 2' }),
    );
    expect(value.split('\r\n')).toContain(String.raw`ORG:Línea 1\nLínea 2`);
  });

  it('escapa barras invertidas', () => {
    const value = encodedValue(encodeVcard({ ...EMPTY_CONTACT, nombre: String.raw`A\B` }));
    expect(value.split('\r\n')).toContain(String.raw`FN:A\\B`);
  });

  it('pide al menos el nombre', () => {
    expect(encodeVcard({ ...EMPTY_CONTACT, apellido: 'Pérez' })).toEqual({
      ok: false,
      errors: { nombre: 'Escribe al menos el nombre.' },
    });
  });
});
