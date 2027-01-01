import type { MuralEnLista } from '@delocalsoy/contracts';
import { describe, expect, it } from 'vitest';
import { aCuanto, comoEstaElMio, deQuienEs, enFila, faltaEnDonde, metrosHasta, ordenar, porQueNoElMural, quePide } from './murales';
import { enRenglones } from './placaDeMural';

const mural = (mas: Partial<MuralEnLista>): MuralEnLista => ({
  id: 'm1', nombre: 'Zonda', donde: 'Mitre y Rioja', lugar: { clave: 'capital', nombre: 'Capital', escalon: 'departamento' }, punto: { lat: -31.53, lng: -68.53 }, artistas: [], foto_id: null, dominio_publico: false, autor: null, ...mas,
});

describe('murales (WP-3.10)', () => {
  const lejos = mural({ id: 'a', nombre: 'Ana', punto: { lat: -31.6, lng: -68.53 } });
  const sinPunto = mural({ id: 'b', nombre: 'Bruma', punto: null });
  const sinNombre = mural({ id: 'c', nombre: null });
  const aca = { lat: -31.53, lng: -68.53 };

  it('se ordenan por cercanía o por nombre, y sin punto van al final', () => {
    expect(ordenar([sinPunto, lejos, sinNombre], 'cerca', aca).map((m) => m.id)).toEqual(['c', 'a', 'b']);
    expect(ordenar([sinNombre, sinPunto, lejos], 'nombre', aca).map((m) => m.id)).toEqual(['a', 'b', 'c']);
    expect(metrosHasta(null, lejos)).toBeNull();
  });
  it('la distancia se redondea', () => {
    expect([10, 312, 1240].map(aCuanto)).toEqual(['acá nomás', 'a 300 m', 'a 1,2 km']);
  });
  it('dice de quién es, o que espera', () => {
    expect(deQuienEs(mural({ artistas: ['Ana', 'Beto'] }))).toBe('de Ana y Beto');
    expect(deQuienEs(mural({ dominio_publico: true, autor: 'Cami' }))).toBe('de Cami');
    expect(deQuienEs(mural({}))).toBe('Espera a su artista');
    expect(enFila(['a', 'b', 'c'])).toBe('a, b y c');
    expect(quePide({ foto: false, mensajes: false, aportes: false })).toBe('que se vea solo su nombre');
  });
  it('pide lo que falta, de a una cosa', () => {
    const d = { donde: '', nombre: '', lat: '', lng: '' };
    expect(faltaEnDonde(d, 'f')).toContain('calle o esquina');
    expect(faltaEnDonde({ ...d, donde: 'Mitre' }, null)).toContain('foto');
    expect(faltaEnDonde({ ...d, donde: 'Mitre' }, 'f')).toBeNull();
  });
  it('no repite lo que contestó el servidor si no viene en palabras', () => {
    const f = (estado: number, error = 'x_interno', codigo?: string) => porQueNoElMural({ ok: false, estado, error, falta: [], codigo });
    for (const estado of [0, 400, 401, 403, 404, 429, 500, 503]) expect(f(estado)).not.toContain('x_interno');
    expect(f(400, 'lo que escribiste tiene un teléfono: escribilo sin eso', 'texto')).toContain('teléfono');
  });
  it('cómo está el de uno', () => {
    const m = { estado: 'comprobado', mural_estado: 'publicado', se_ve_la_foto: true } as Parameters<typeof comoEstaElMio>[0];
    expect(comoEstaElMio(m)).toBe('Se ve con foto');
    expect(comoEstaElMio({ ...m, estado: 'espera' })).toBe('Lo estamos comprobando');
    expect(comoEstaElMio({ ...m, mural_estado: 'no_publicado' })).toBe('No se publica');
  });
  it('la placa parte el nombre en renglones', () => {
    expect(enRenglones('El sol de la cordillera', (r) => r.length <= 10)).toEqual(['El sol de', 'la', 'cordillera']);
  });
});
