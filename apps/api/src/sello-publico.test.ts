import { describe, expect, it } from 'vitest';
import { selloPublico } from './lib/sello-publico.js';
import { hashContenido, seudonimo } from './nucleo/index.js';

// El libro público de sellos no dice de quién es cada sello (ADR-027).
// Prueba pura; la de la ruta, con base real, está en sellos-rutas.test.ts.
const P = seudonimo('usuario-de-prueba');

const H = hashContenido('un sello');
const payloadPublico = (payload: unknown) => selloPublico({ payload, hash: H });

describe('selloPublico', () => {
  it('quita el seudónimo con cualquier nombre de campo y dice cuáles quitó', () => {
    const r = payloadPublico({ reporte_id: 'r1', nodo_key: 'caucete', created_by_hash: P, nombre_nuevo: P });
    expect(r.payload).toEqual({ reporte_id: 'r1', nodo_key: 'caucete' });
    expect(r.campos_ocultos).toEqual(['created_by_hash', 'nombre_nuevo']);
  });

  it('quita el id interno de la cuenta', () => {
    const r = payloadPublico({ usuario_id: 'cmx0abc', rol: 'ciudadano' });
    expect(r.payload).toEqual({ rol: 'ciudadano' });
    expect(r.campos_ocultos).toEqual(['usuario_id']);
  });

  it('busca también adentro de objetos y listas', () => {
    const r = payloadPublico({ acta: { firmantes: [P, 'mesa'], por: P }, votos: { [P]: 1 }, filas: [{ titular_hash: P, horas: 2 }] });
    expect(JSON.stringify(r.payload)).not.toContain(P);
    expect(r.payload).toEqual({ acta: { firmantes: ['mesa'] }, votos: {}, filas: [{ horas: 2 }] });
    expect(r.campos_ocultos).toEqual(['acta.firmantes', 'acta.por', 'votos', 'filas.titular_hash']);
  });

  it('deja los hashes de contenido, los textos y los vacíos', () => {
    const original = { hash_contenido: hashContenido('algo'), motivo: 'obra terminada', horas: 0, nota: null, lista: [] };
    const r = payloadPublico(original);
    expect(r.payload).toEqual(original);
    expect(r.campos_ocultos).toEqual([]);
  });

  it('no publica el hash de un sello al que le quitó algo', () => {
    expect(payloadPublico({ created_by_hash: P }).hash).toBeNull();
    expect(payloadPublico({ nodo_key: 'caucete' }).hash).toBe(H);
  });

  it('deja la huella del texto de un mandato, que no es de una persona', () => {
    const r = payloadPublico({ mandato_hash: P, admin_hash: P });
    expect(r.payload).toEqual({ mandato_hash: P });
    expect(r.campos_ocultos).toEqual(['admin_hash']);
  });
});
