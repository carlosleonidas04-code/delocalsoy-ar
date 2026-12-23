import { describe, expect, it } from 'vitest';
import { detectaPII } from './lib/anti-pii.js';

// WP-0.11 (plan de lanzamiento #1107): el ADR-027 dice que la API rechaza los
// teléfonos, pero el patrón solo veía «+54» y el 011 de Buenos Aires. En el
// recorrido de la alfa un reporte con «264 512 3456» quedó publicado en
// GET /api/nodos/caucete/reportes. Prueba pura, sin base.

describe('detectaPII — teléfonos de San Juan (ADR-027, Ley 25.326)', () => {
  it.each([
    '264 512 3456',
    '264-512-3456',
    '264 5123456',
    '2645123456',
    '(264) 512-3456',
    '(0264) 421 1234',
    '0264 421-1234',
    '0264-4211234',
    '264 15 412 3456',
    '264 154123456',
    '54 9 264 512 3456',
    'https://wa.me/5492645123456',
    '2647 42-0123', // Jáchal
    '2648 441 234', // Calingasta
    '15 412 3456',
    '154123456',
    '15-512-3456',
    // Los que encontró la auditoría del #1121.
    '264.512.3456',
    '(0264) 421.3456',
    '264.15.412.3456',
    '264–512–3456', // guion largo del teclado del celular
    '15.412.3456',
    '155 123 456',
    '421-3456',
    '421 3456',
    '421–3456',
  ])('«%s» se rechaza', (telefono) => {
    // Siete cifras seguidas ya caían en el patrón del DNI: importa que se rechace.
    expect(detectaPII('Se cortó la luz, llamen al ' + telefono + ' cuando puedan')).not.toBeNull();
    expect(detectaPII(JSON.stringify({ descripcion: telefono }))).not.toBeNull();
  });

  it.each([
    'Bache en Ruta 150, km 264, frente al 1520',
    'La vereda está rota en Mitre 2640, entre 15 de Mayo y 9 de Julio',
    'La obra costó $ 264.123.456 según el cartel',
    'Pasó el 15 de noviembre de 2026 a las 15:45',
    'Hay 15 luces apagadas y 264 vecinos sin agua',
    'Expediente 1500-2026',
    'Ordenanza 425-2026',
    'La superficie es de 421.3456 hectáreas',
    'El presupuesto es de $ 155.123.456',
    'Entre Mitre 420 y 480, frente al 3456',
    'La luminaria 430, 1200 metros al norte',
    // Los que encontró la auditoría del #1123.
    'Es por el expediente 425-1234',
    'Expediente N° 425-1234',
    'Expte. nro. 425-1234',
    'Ruta 436 1500 metros al sur',
    'Ruta Provincial 436 1500',
    'Padrón 450-1234',
    'Resolución 480-1325',
    'Un caudal de 450-1200 litros por segundo',
    'No hay luz\nExpediente 425-1234',
    // Los que encontró la auditoría del #1125.
    'Expediente: 425-1234',
    'Padrón: 450-1234',
    'Expediente n.º 425-1234',
    'Trámite 425-1234',
    'Reclamo 425-1234',
    'Medidor 450-1234',
    'Un predio de 450-1200 m2',
  ])('«%s» no es un teléfono', (texto) => {
    expect(detectaPII(texto)).toBeNull();
    expect(detectaPII(JSON.stringify({ descripcion: texto }))).toBeNull();
  });

  it.each([
    'Expediente 425-1234, llamen al 421-3456',
    'Llamen por el expediente al 421-3456',
    'Se disfruta mucho 421-3456',
    'Expediente 425-1234, celular 264 512 3456',
    'Está a 300 metros, 421-3456',
    'Mi número: 421-3456 kiosco',
    'Llamen al 421-3456 km 5 de la ruta',
    'Por el reclamo: 421-3456',
    'Consultas por el medidor: 421-3456',
    'Por el trámite: 421-3456',
  ])('«%s» sigue siendo un teléfono', (texto) => {
    expect(detectaPII(JSON.stringify({ descripcion: texto }))).toBe('teléfono AR');
  });

  it('una coordenada o un identificador no se confunden con un teléfono', () => {
    expect(detectaPII(JSON.stringify({ lat: -31.2641234567, lng: -68.2641234567 }))).toBeNull();
    expect(detectaPII(JSON.stringify({ lat: -30.154123456, lng: -69.154512345 }))).toBeNull();
    expect(detectaPII(JSON.stringify({ hash: 'a2641234567f', id: 'cmx2641234567' }))).toBeNull();
    expect(detectaPII(JSON.stringify({ occurred_at: '2026-12-15T12:34:56.000Z', epoch: 1545123456 }))).toBeNull();
    expect(detectaPII(JSON.stringify({ superficie: 421.3456, tramo: [430, 1200], id: '3f2a9c1e-4213-4567-9c21-7d4e5f6a8b90' }))).toBeNull();
  });

  it('lo que ya se detectaba se sigue detectando', () => {
    expect(detectaPII('el documento 20.123.456 del vecino')).toBe('DNI');
    expect(detectaPII('20-12345678-4')).toBe('CUIT/CUIL');
    expect(detectaPII('test@example.com')).toBe('email');
    expect(detectaPII('+54 11 1234 5678')).toBe('teléfono AR');
  });
});
