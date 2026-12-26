/** WP-3.4a: contar cómo está, cerrar con lo que contaron y seguir un reporte. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { UnSeguido } from './components/cuenta/ReportesQueSeguis';
import { ConfirmacionesDeVecinos } from './components/gestion/ConfirmacionesDeVecinos';
import {
  anotarVisita,
  conObservado,
  contarComoEsta,
  cuantosDicenQueSeArreglo,
  esNovedad,
  estabaCerca,
  preguntarSiEstaCerca,
  respuestasPara,
  type ReporteSeguido,
} from './lib/confirmaciones';
import { CON_CUENTA } from './pantallas/DestinoActivo';
import { guardarDecision, opcionesDe, type Pendiente } from './lib/gestion';

const textoDe = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const responde = (status: number, cuerpo: object = {}) => async () => new Response(JSON.stringify(cuerpo), { status });
const PUNTO = { lat: -31.55, lng: -68.73 };
/** A unos tantos metros al norte del punto. */
const a = (metros: number, accuracy = 10) => ({ latitude: PUNTO.lat + metros / 111_195, longitude: PUNTO.lng, accuracy });
afterEach(() => vi.unstubAllGlobals());

describe('contar cómo está', () => {
  it('la pantalla del reporte sabe quién entró', () => expect(CON_CUENTA).toContain('reporte'));

  it('«Se arregló» se ofrece solo si ya está resuelto', () => {
    expect(respuestasPara('resolved').map(([r]) => r)).toEqual(['se_arreglo', 'sigue_igual', 'cambio_parcial']);
    expect(respuestasPara('in_progress').map(([r]) => r)).toEqual(['sigue_igual', 'cambio_parcial']);
  });

  it('la ubicación se compara en el teléfono; si no es precisa, no dice nada', () => {
    expect([estabaCerca(PUNTO, a(80)), estabaCerca(PUNTO, a(130)), estabaCerca(PUNTO, a(5000, 2000))]).toEqual([true, false, false]);
    expect(estabaCerca(PUNTO, a(80, 2000))).toBeNull();
  });

  it('sin permiso, o sin ubicación en el teléfono, se puede contar igual', async () => {
    vi.stubGlobal('navigator', {});
    expect(await preguntarSiEstaCerca(PUNTO)).toBeNull();
    vi.stubGlobal('navigator', { geolocation: { getCurrentPosition: (_ok: unknown, no: () => void) => no() } });
    expect(await preguntarSiEstaCerca(PUNTO)).toBeNull();
  });

  it('el pedido lleva la respuesta, si estaba cerca y la nota: nunca la ubicación', async () => {
    const escribir = vi.fn(responde(201));
    expect(await contarComoEsta('r 1', { respuesta: 'sigue_igual', estaba_cerca: true, nota: '  ' }, escribir, () => ({}))).toBe('guardada');
    const [camino, init] = escribir.mock.calls[0] as unknown as [string, RequestInit];
    expect(camino).toBe('/api/reportes/r%201/confirmaciones');
    expect(JSON.parse(String(init.body))).toEqual({ respuesta: 'sigue_igual', estaba_cerca: true });
  });

  it('cada falla se dice con su causa', async () => {
    const contar = (escribir: () => Promise<Response>) => contarComoEsta('r', { respuesta: 'sigue_igual', estaba_cerca: null, nota: 'x' }, escribir, () => ({}));
    expect(await contar(responde(409, { codigo: 'ya_respondiste' }))).toBe('ya_respondiste');
    expect(await contar(responde(400, { codigo: 'datos_personales' }))).toBe('datos_personales');
    expect(await contar(responde(401))).toEqual({ causa: 'sesionVencida' });
    expect(await contar(responde(403))).toEqual({ causa: 'visitante' });
    expect(await contar(responde(409, { codigo: 'no_admite' }))).toEqual({ causa: 'yaCambio' });
    expect(await contar(() => Promise.reject(new Error()))).toEqual({ causa: 'sinConexion' });
  });

  it('con menos de 5 no hay cifra', () => {
    expect(cuantosDicenQueSeArreglo('pocas')).toBe('Pocas confirmaciones todavía.');
    expect(cuantosDicenQueSeArreglo(5)).toBe('5 personas confirman que se arregló.');
  });
});

describe('cerrar un reporte con lo que contaron', () => {
  const p = { tipo: 'reporte', id: 'r1', estado: 'in_progress' } as Pendiente;
  const DESDE = '2026-12-20T15:00:00.123Z';

  it('observado, no se puede marcar como resuelto: el paso es contar qué se comprobó', async () => {
    expect(conObservado(opcionesDe(p), null).map((o) => o.clave)).toEqual(['resolved', 'descartado']);
    const opciones = conObservado(opcionesDe(p), DESDE);
    expect(opciones.map((o) => o.clave)).toEqual(['observacion-revisada', 'descartado']);
    const escribir = vi.fn(responde(201));
    expect(await guardarDecision(opciones[0], 'r1', 'Fuimos y ya anda bien.', { estado: 'in_progress', entro: '' }, escribir, () => ({}))).toEqual({ ok: true });
    const [camino, init] = escribir.mock.calls[0] as unknown as [string, RequestInit];
    expect([init.method, camino]).toEqual(['POST', '/api/reportes/r1/observacion/revision']);
    // El servidor no acepta campos de más.
    expect(JSON.parse(String(init.body))).toEqual({ observado_desde: DESDE, justificacion: 'Fuimos y ya anda bien.' });
    // Uno ya resuelto solo se puede revisar.
    expect(conObservado(opcionesDe({ ...p, estado: 'resolved' }), DESDE).map((o) => o.clave)).toEqual(['observacion-revisada']);
  });

  it('si alguien contó algo mientras tanto, lo dice', async () => {
    const intentar = (error: string) =>
      guardarDecision(opcionesDe(p)[0], 'r1', 'x'.repeat(10), { estado: 'in_progress', entro: '' }, responde(409, { error }), () => ({}));
    expect(await intentar('No se puede marcar como resuelto: alguien que pasó dijo que sigue igual.')).toMatchObject({ que: 'cambio', texto: expect.stringContaining('sigue igual') });
    expect(await intentar('Llegó otra respuesta mientras lo revisabas.')).toMatchObject({ que: 'cambio', texto: expect.stringContaining('otra respuesta') });
  });

  it('muestra cuántos, cuándo, si estaban cerca y las notas', () => {
    const c = (respuesta: 'sigue_igual' | 'cambio_parcial', estaba_cerca: boolean | null, nota: string | null) => ({ respuesta, en: DESDE, estaba_cerca, nota, es_autor: false });
    const dibujar = (confirmaciones: ReturnType<typeof c>[], observado_desde: string | null, cerrado = false) =>
      textoDe(
        renderToStaticMarkup(
          createElement(ConfirmacionesDeVecinos, {
            cerrado,
            lectura: { estado: 'listo', datos: { confirmaciones, observado_desde }, falla: null, reintentar: () => {} },
          }),
        ),
      );
    const texto = dibujar([c('sigue_igual', true, 'Sigue el pozo.'), c('sigue_igual', false, null), c('cambio_parcial', null, null)], DESDE);
    for (const t of ['Sigue igual: 2 (20 dic 2026)', 'Cambió, pero no del todo: 1', '«Estaba cerca»: sí, 1 de 2.', 'Dato del teléfono, no es prueba.', '«Sigue el pozo.»', 'No se puede marcar como resuelto: alguien dijo que sigue igual el 20 dic 2026.']) {
      expect(texto).toContain(t);
    }
    expect(texto).not.toContain('Se arregló:');
    expect(dibujar([], null)).toContain('Todavía nadie contó cómo está.');
    expect(dibujar([c('sigue_igual', null, null)], DESDE, true)).toContain('después de que se marcó como resuelto');
  });
});

describe('los reportes que seguís', () => {
  const seguido = (en: string | null, algo: Partial<ReporteSeguido> = {}): ReporteSeguido => ({
    id: 'r1', categoria: 'Luminaria', estado: 'resolved', observado: false, lugar: { clave: 'zonda', nombre: 'Zonda', escalon: 'departamento' },
    ultimo_cambio: en === null ? null : { a: 'resolved', en, justificacion: 'Se cambió la lámpara.' }, relacion: ['reporte', 'confirmacion'], ...algo,
  });

  it('es novedad lo que cambió desde la última visita de esa cuenta en ese teléfono', () => {
    const guardado = new Map<string, string>();
    vi.stubGlobal('window', { localStorage: { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => guardado.set(k, v) } });
    expect(anotarVisita('yo', [seguido(null)])).toBeNull();
    const ahora = seguido('2026-12-20T10:00:00.000Z');
    const visto = anotarVisita('yo', [ahora]);
    expect(esNovedad(ahora, visto)).toBe(true);
    expect(esNovedad(ahora, anotarVisita('yo', [ahora]))).toBe(false);
    expect(anotarVisita('otra', [ahora])).toBeNull();
  });

  it('dice cómo está, el último cambio con su explicación y qué hizo la persona', () => {
    const dibujar = (r: ReporteSeguido, visto: string | null) => renderToStaticMarkup(createElement(UnSeguido, { reporte: r, visto }));
    const html = dibujar(seguido('2026-12-20T10:00:00.000Z', { observado: true }), '');
    for (const t of ['Novedad', 'Zonda', 'Observado', 'Último cambio, 20 dic 2026: Se cambió la lámpara.', 'Lo reportaste · Contaste cómo estaba']) expect(textoDe(html)).toContain(t);
    expect(html).toContain('#/senal/r1');
    const descartado = dibujar(seguido(null, { estado: 'descartado' }), null);
    expect(descartado).not.toContain('href');
    expect(textoDe(descartado)).toContain('Todavía no tuvo cambios.');
  });
});
