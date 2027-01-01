/** 5.8, parte B: en qué está cada oferta, qué se dice y qué se entiende de lo que contesta el servidor. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OFERTA_VACIA } from '@delocalsoy/contracts';
import { cambiarOferta, conSuCambio, confirmada, grupoDe, porQueNoLaOferta, publicarOferta, queTiene, sePuedeRepetir, sePuedeVolver, type NoSalio, type OfertaMia } from './misOfertas';

const oferta = (algo: Partial<OfertaMia> = {}): OfertaMia => ({
  ...OFERTA_VACIA, id: 'o1', nombre: 'Pan', categoria: null, temporada_meses: [], vigencia_desde: null, vigencia_hasta: null, tipo: 'producto', estado: 'aprobado', version: 1,
  se_lee: 'Publicada', motivo: null, retirada: false, hoy_confirmado: false, hoy_confirmado_en: null, estado_vigencia: 'vigente', falta: [], pedido: null, freno: null, ...algo,
});
const freno = (algo: Partial<NonNullable<OfertaMia['freno']>> = {}): OfertaMia['freno'] => ({ causa: 'no_se_vende', palabra: 'pistola', estado: 'espera', motivo: null, cambio: null, ...algo });

describe('en qué está cada una', () => {
  it('una sola sección por oferta', () => {
    expect(grupoDe(oferta())).toBe('a_la_vista');
    expect(grupoDe(oferta({ estado: 'propuesto' }))).toBe('en_revision');
    expect(grupoDe(oferta({ freno: freno() }))).toBe('en_revision');
    expect(grupoDe(oferta({ freno: freno({ estado: 'a_corregir' }) }))).toBe('a_corregir');
    expect(grupoDe(oferta({ pedido: 'Falta la medida' }))).toBe('a_corregir');
    expect(grupoDe(oferta({ falta: [{ campo: 'formas', que: 'marcá una forma' }] }))).toBe('a_corregir');
    expect(grupoDe(oferta({ estado_vigencia: 'vencida' }))).toBe('terminadas');
    expect(grupoDe(oferta({ estado: 'pausado' }))).toBe('no_se_ven');
    expect(grupoDe(oferta({ estado: 'archivado', retirada: true }))).toBe('retiradas');
  });
  it('lo que sacó la moderación no ofrece volver', () => {
    expect(sePuedeVolver(oferta({ estado: 'archivado', retirada: false }))).toBe(false);
    const sacada = oferta({ estado: 'archivado', retirada: true, freno: freno({ estado: 'sacada' }) });
    expect([sePuedeVolver(sacada), grupoDe(sacada)]).toEqual([false, 'no_se_ven']);
  });
  it('el cambio que espera se ve encima; el que no se publicó, no', () => {
    expect(conSuCambio(oferta({ freno: freno({ cambio: { nombre: 'Pan nuevo' } }) })).nombre).toBe('Pan nuevo');
    expect(conSuCambio(oferta({ freno: freno({ estado: 'rechazada', cambio: { nombre: 'Pan nuevo' } }) })).nombre).toBe('Pan');
  });
  it('dice por qué espera y qué hacer', () => {
    expect(queTiene(oferta({ freno: freno() }))).toEqual([
      'Dice «pistola», y eso puede estar en la lista de lo que no se vende.', 'Tu cambio lo mira una persona. Mientras tanto se ve la de antes.', 'Si sacás eso, sale en el momento.',
    ]);
    expect(queTiene(oferta({ estado: 'propuesto', freno: freno({ causa: 'otra_persona', palabra: null }) }))).toEqual(['La cargó otra persona.', 'La mira una persona antes de que se vea.']);
    expect(queTiene(oferta({ pedido: 'Falta la medida' }))).toEqual(['Motivo: Falta la medida', 'Cuando la corrijas, pasa otra vez por el control.']);
    expect(queTiene(oferta())).toEqual([]);
  });
  it('repetir es solo para la comida de un día', () => {
    const comida = oferta({ tipo: 'comida', detalle: { para_el: '2027-01-01', pedir_hasta: '12:30', contiene: [] } });
    expect([sePuedeRepetir(comida), sePuedeRepetir(oferta()), sePuedeRepetir({ ...comida, detalle: { para_el: null, pedir_hasta: '12:30', contiene: [] } })]).toEqual([true, false, false]);
  });
  it('cuándo lo confirmó', () => {
    const ahora = Date.parse('2027-01-10T12:00:00.000Z');
    expect(confirmada({ hoy: null, hoy_confirmado: true, hoy_confirmado_en: '2027-01-10T11:00:00.000Z' }, ahora)).toBe('Todavía no lo dijiste.');
    expect(confirmada({ hoy: 'disponible', hoy_confirmado: false, hoy_confirmado_en: null }, ahora)).toBe('Sin confirmar.');
    expect(confirmada({ hoy: 'disponible', hoy_confirmado: true, hoy_confirmado_en: '2027-01-10T11:00:00.000Z' }, ahora)).toContain('hace menos de un día');
    expect(confirmada({ hoy: 'disponible', hoy_confirmado: false, hoy_confirmado_en: '2027-01-01T11:00:00.000Z' }, ahora)).toBe('Sin confirmar: la última vez fue hace 9 días.');
  });
});

describe('mandar', () => {
  afterEach(() => vi.unstubAllGlobals());
  const contesta = (status: number, cuerpo: unknown) => {
    const f = vi.fn(async (_ruta: string, _init?: RequestInit) => new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } }));
    vi.stubGlobal('fetch', f);
    vi.stubGlobal('window', { localStorage: { getItem: () => 't' } });
    return f;
  };
  it('por dónde salió lo dice el servidor', async () => {
    const f = contesta(201, { success: true, data: { id: 'o1', nombre: 'Pan' }, camino: 'espera', freno: { causa: 'no_se_vende', palabra: 'pistola' } });
    expect(await publicarOferta('c 1', 'clave', { nombre: 'Pan' })).toMatchObject({ ok: true, camino: 'espera', freno: { palabra: 'pistola' }, falta: [] });
    expect(f.mock.calls[0][0]).toBe('/api/activos/c%201/productos');
    expect(JSON.parse(String(f.mock.calls[0][1]!.body))).toEqual({ clave_alta: 'clave', nombre: 'Pan' });
  });
  it('separa lo que le falta al comercio de lo que le falta a la oferta', async () => {
    contesta(409, { success: false, codigo: 'falta_para_publicar', error: 'x', falta: ['descripcion'] });
    expect(await publicarOferta('c1', 'k', {})).toMatchObject({ ok: false, delComercio: ['descripcion'], deLaOferta: [] });
    contesta(400, { success: false, codigo: 'oferta_incompleta', error: 'x', falta: [{ campo: 'formas', que: 'y' }] });
    expect(await cambiarOferta('o1', 3, {})).toMatchObject({ ok: false, delComercio: [], deLaOferta: [{ campo: 'formas' }] });
  });
});

it('por qué no salió, sin repetir lo que contestó el servidor', () => {
  const r = (estado: number, codigo?: string, deLaOferta: NoSalio['deLaOferta'] = []): NoSalio => ({ ok: false, fallo: { ok: false, estado, error: 'SECRETO', falta: [], codigo }, delComercio: [], deLaOferta });
  expect(porQueNoLaOferta(r(0), 'nueva')).toContain('no se publica dos veces');
  expect(porQueNoLaOferta(r(0), 'cambio')).toContain('Fijate en «Mis ofertas»');
  expect(porQueNoLaOferta(r(400, 'oferta_incompleta', [{ campo: 'formas', que: 'x' }]), 'nueva')).toBe('Marcá al menos una forma de conseguirlo.');
  const codigos = ['oferta_incompleta', 'texto', 'falta_para_publicar', 'comercio_frenado', 'muchas_ofertas', 'ya_termino', 'cambio_concurrente', 'la_saco_moderacion', 'ya_esta', 'no_se_ve', 'no_es_titular', 'uno_nuevo'];
  for (const que of ['nueva', 'cambio', 'accion'] as const) {
    for (const c of codigos) expect(porQueNoLaOferta(r(409, c), que), c).not.toContain('SECRETO');
    for (const e of [0, 400, 401, 403, 404, 429, 500]) expect(porQueNoLaOferta(r(e), que).length, String(e)).toBeGreaterThan(20);
  }
});
