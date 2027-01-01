/** 5.8, parte C: lo que se revisa antes de publicar una promoción y cómo se dice. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PromocionAltaSchema } from '@delocalsoy/contracts';
import { apagarPromocion, leerPrecioDeAntes, ponerPromocion, porQueNoLaPromocion, promocionDe, promocionVacia, queEs, renglonDe, revisarPromocion, type FormularioDePromocion } from './promociones';

const HOY = '2027-01-10';
const oferta = { precio_centavos: 320_000, version: 4 };
const antes = { precio_antes_centavos: 300_000, puede_desde: null };
const f = (algo: Partial<FormularioDePromocion> = {}): FormularioDePromocion => ({ ...promocionVacia(HOY), forma: 'precio', precio: '2.800', hasta: '2027-01-20', ...algo });
const que = (algo: Partial<FormularioDePromocion>, a: Parameters<typeof revisarPromocion>[2] = antes) => revisarPromocion(f(algo), oferta, a, HOY);

describe('revisarPromocion', () => {
  it('lo que arma lo acepta el servidor', () => {
    for (const r of [que({ limite: ' hasta 20 por día ' }), que({ forma: 'llevas_pagas', lleva: '3', paga: '2', desde: '2027-02-09', hasta: '2027-03-10' })]) {
      expect('cuerpo' in r && PromocionAltaSchema.safeParse(r.cuerpo).success).toBe(true);
    }
    expect(que({})).toEqual({ cuerpo: { version: 4, forma: 'precio', precio_centavos: 280_000, limite: null, desde: HOY, hasta: '2027-01-20' } });
  });
  it.each<[Partial<FormularioDePromocion>, string, string]>([
    [{ forma: '' }, 'forma', 'Elegí'],
    [{ precio: '' }, 'precio', 'Poné el precio'],
    [{ precio: 'dos' }, 'precio', 'Revisá el precio'],
    [{ precio: '3.200' }, 'precio', 'más bajo que el precio de hoy'],
    [{ precio: '3.000' }, 'precio', 'los últimos días'],
    [{ forma: 'llevas_pagas', lleva: '1', paga: '1' }, 'lleva', 'cuántas llevan'],
    [{ forma: 'llevas_pagas', lleva: '2', paga: '2' }, 'paga', 'cuántas pagan'],
    [{ desde: '2027-01-09' }, 'desde', 'antes de hoy'],
    [{ desde: '2027-02-10', hasta: '2027-02-11' }, 'desde', '30 días antes'],
    [{ hasta: '' }, 'hasta', 'Sin fecha de fin no se publica'],
    [{ hasta: '2027-01-09' }, 'hasta', 'Termina antes'],
    [{ hasta: '2027-02-09' }, 'hasta', '30 días como mucho'],
    [{ limite: 'entrás en el sorteo' }, 'limite', 'sorteo'],
  ])('%o: marca %s', (algo, campo, texto) => {
    expect(que(algo)).toMatchObject({ campo, texto: expect.stringContaining(texto) });
  });
  it('sin precio de antes no deja el tachado, y sí «Llevás más y pagás menos»', () => {
    const sin = { precio_antes_centavos: null, puede_desde: '2027-01-15' };
    expect(que({}, sin)).toEqual({ campo: 'forma', texto: 'Podés poner un precio más bajo desde el 15/01/2027.' });
    expect('cuerpo' in que({ forma: 'llevas_pagas', lleva: '3', paga: '2' }, sin)).toBe(true);
  });
});

describe('cómo se lee', () => {
  const curso = { forma: 'precio', lleva: null, paga: null, limite: null, desde: HOY, hasta: '2027-01-20' };
  it('sin el precio de antes, o a medias, no inventa un descuento', () => {
    expect(promocionDe({ promocion: null })).toBeNull();
    expect(promocionDe({ promocion: curso })).toBeNull();
    expect(promocionDe({ promocion: { ...curso, forma: 'llevas_pagas', lleva: 3 } })).toBeNull();
    expect(promocionDe({ promocion: curso, precio_antes_centavos: 300_000 })).toMatchObject({ precio_antes_centavos: 300_000 });
  });
  it('a quien la puso le dice el precio, el de antes, las fechas y el límite', () => {
    const p = { forma: 'precio' as const, precio_centavos: 280_000, lleva: null, paga: null, limite: 'hasta 20', precio_antes_centavos: 300_000, desde: HOY, hasta: '2027-01-20' };
    expect(queEs(p)).toMatch(/2\.800/);
    expect(renglonDe(p)).toMatch(/^Antes .*3\.000 · del 10\/01\/2027 al 20\/01\/2027 · hasta 20$/);
  });
});

describe('mandarla', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('cada una a su ruta', async () => {
    const pedidos: string[] = [];
    vi.stubGlobal('window', { localStorage: { getItem: () => 't' } });
    vi.stubGlobal('fetch', async (ruta: string, { method }: RequestInit) => (pedidos.push(`${method} ${ruta}`), new Response(JSON.stringify({ data: null }))));
    expect([(await ponerPromocion('o/1', {})).ok, (await apagarPromocion('o/1')).ok]).toEqual([true, true]);
    expect(pedidos).toEqual(['POST /api/productos/o%2F1/promocion', 'DELETE /api/productos/o%2F1/promocion']);
  });
  it('el precio de antes llega suelto, no en una lista', async () => {
    vi.stubGlobal('window', { localStorage: { getItem: () => 't' } });
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ success: true, data: antes })));
    expect(await leerPrecioDeAntes('o1')).toEqual(antes);
  });
  it('ningún motivo repite lo que contestó el servidor', () => {
    const codigos = ['sorteo', 'texto', 'precio', 'sin_precio_de_antes', 'fecha', 'ya_hay_promocion', 'no_hay_promocion', 'cambio_en_revision', 'cambio_concurrente', 'sin_revisar', 'sin_precio', 'no_se_ve', 'ya_termino', 'falta_para_publicar', 'comercio_frenado', 'no_es_titular'];
    const general = porQueNoLaPromocion({ ok: false, estado: 409, error: 'CRUDO', falta: [] }, 'poner');
    for (const codigo of codigos) {
      const texto = porQueNoLaPromocion({ ok: false, estado: 409, error: 'CRUDO', falta: [], codigo }, 'poner');
      expect(texto).not.toBe(general);
      expect(texto).not.toContain('CRUDO');
    }
    expect(porQueNoLaPromocion({ ok: false, estado: 0, error: '', falta: [] }, 'poner')).toContain('no se publica dos veces');
  });
});
