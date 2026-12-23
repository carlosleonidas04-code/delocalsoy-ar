import { describe, expect, it } from 'vitest';

// Capa 1 (decisión DH 23-dic-2026, auditoría del #1125): el saneo de la
// lectura pública del libro de sellos. Pruebas PURAS: sin base, sin
// servidor — el extremo a extremo con Postgres real lo acredita
// sellos-rutas.test.ts (capa 1: sin rastro en la lectura pública).
import { esRastro, selloPublico, sinRastroDePersona } from './rastroPersona.js';
import { hashContenido, seudonimo } from '../nucleo/index.js';

describe('lib/rastroPersona — capa 1: sin rastro de persona en el libro público', () => {
  it('quita toda clave *_hash, en cualquier nivel de anidación y dentro de arreglos', () => {
    const { limpio, omitidos } = sinRastroDePersona({
      nodo_key: 'capital',
      creado_por: {
        titular_hash: 'x1',
        anidado: { emisor_hash: 'x2', par_hash: 'x3' },
        lista: [{ moderador_hash: 'x4' }, { custodio_hash: 'x5' }],
      },
      estado: 'publica',
    });
    expect(limpio).toEqual({
      nodo_key: 'capital',
      creado_por: { anidado: {}, lista: [{}, {}] },
      estado: 'publica',
    });
    expect(omitidos).toEqual(['custodio_hash', 'emisor_hash', 'moderador_hash', 'par_hash', 'titular_hash']);
  });

  it('quita las claves exactas que identifican sin «_hash» (usuario_id, created_by, titular, huella, contacto)', () => {
    const { limpio, omitidos } = sinRastroDePersona({
      usuario_id: 'cuid-1',
      created_by: 'cuid-2',
      titular: 'x',
      huella: 'huella-urna',
      reportado_por: 'x2',
      email: 'a@ejemplo.com',
      cuil: '20-12345678-9',
      telefono: '2641234567',
      rol: 'vecino',
    });
    expect(limpio).toEqual({ rol: 'vecino' });
    expect(omitidos).toEqual([
      'created_by',
      'cuil',
      'email',
      'huella',
      'reportado_por',
      'telefono',
      'titular',
      'usuario_id',
    ]);
  });

  it('los cuatro tipos ciegos de la guarda quedan publicables: viaja solo lo territorial y el rol', () => {
    // residencia.declarada: {subnodo_key, created_by_hash}
    const residencia = sinRastroDePersona({ subnodo_key: 'capital-centro', created_by_hash: 'p1' });
    expect(residencia.limpio).toEqual({ subnodo_key: 'capital-centro' });
    expect(residencia.omitidos).toEqual(['created_by_hash']);
    // visitante.registrado: {subnodo_transito_key, created_by_hash}
    const visitante = sinRastroDePersona({ subnodo_transito_key: 'caucete-pueblo', created_by_hash: 'p2' });
    expect(visitante.limpio).toEqual({ subnodo_transito_key: 'caucete-pueblo' });
    // system.user_registered / system.user_session: {usuario_id, rol}
    const sesion = sinRastroDePersona({ usuario_id: 'cuid-3', rol: 'visitante' });
    expect(sesion.limpio).toEqual({ rol: 'visitante' });
    expect(sesion.omitidos).toEqual(['usuario_id']);
  });

  it('lo que no es rastro se publica idéntico (referente_declarado es un booleano, no un seudónimo)', () => {
    const { limpio, omitidos } = sinRastroDePersona({
      movimiento_id: 'm1',
      nodo_key: 'rawson',
      subnodo_key: 'rawson-centro',
      horas: 3,
      reglas_version: 'v1',
      referente_declarado: true,
    });
    expect(limpio).toEqual({
      movimiento_id: 'm1',
      nodo_key: 'rawson',
      subnodo_key: 'rawson-centro',
      horas: 3,
      reglas_version: 'v1',
      referente_declarado: true,
    });
    expect(omitidos).toEqual([]);
  });

  it('esRastro: termina en «_hash» o está en la lista exacta, sin importar mayúsculas', () => {
    expect(esRastro('titular_hash')).toBe(true);
    expect(esRastro('RECLAMADO_POR_HASH')).toBe(true);
    expect(esRastro('usuario_id')).toBe(true);
    expect(esRastro('nodo_key')).toBe(false);
    expect(esRastro('subnodo_transito_key')).toBe(false);
    expect(esRastro('reglas_version')).toBe(false);
  });

  it('payload null o primitivo pasa igual (el libro no rompe con sellos mínimos)', () => {
    expect(sinRastroDePersona(null).limpio).toBe(null);
    expect(sinRastroDePersona('texto').limpio).toBe('texto');
    expect(sinRastroDePersona(undefined).limpio).toBe(undefined);
  });

  it('quita el seudónimo aunque el campo tenga otro nombre, esté en una lista o sea la clave', () => {
    const P = seudonimo('usuario-de-prueba');
    const { limpio, omitidos } = sinRastroDePersona({ firmantes: [P, 'mesa'], por: P, votos: { [P]: 1 }, contenido: hashContenido('algo') });
    expect(limpio).toEqual({ firmantes: ['mesa'], votos: {}, contenido: hashContenido('algo') });
    expect(omitidos).toEqual(['firmantes', 'por', 'votos']);
  });

  it('deja mandato_hash, que es la huella de un texto y no una persona', () => {
    const mandato_hash = 'c'.repeat(32);
    expect(sinRastroDePersona({ mandato_hash, admin_hash: 'x' })).toEqual({ limpio: { mandato_hash }, omitidos: ['admin_hash'] });
  });

  it('un sello con algo oculto no publica su hash; uno limpio sí', () => {
    const hash = hashContenido('un sello');
    expect(selloPublico({ hash, payload: { created_by_hash: 'x' } }).hash).toBeNull();
    expect(selloPublico({ hash, payload: { nodo_key: 'capital' } })).toEqual({ hash, payload: { nodo_key: 'capital' }, campos_ocultos: [] });
  });
});
