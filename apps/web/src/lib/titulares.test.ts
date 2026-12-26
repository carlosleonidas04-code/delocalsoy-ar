/** 5.7, parte C: qué se manda, qué se dice cuando falla y qué falta completar. */
import { describe, expect, it } from 'vitest';
import { DatosLegalesSchema, ReclamoTitularSchema } from '@delocalsoy/contracts';
import { FALTA_EN_PALABRAS, comoEsta, cuitConGuiones, escritoDe, lugarDe, mandar, porQueNo, queRevisar, type MiComercio } from './titulares';

const DATOS = {
  nombre_legal: 'Ana Pérez',
  cuit: '27-28123456-6',
  domicilio: 'Los Tamarindos 123',
  domicilio_es_para_reclamos: false,
  correo_atencion: 'ventas@example.org',
};
const RECLAMO = { ...DATOS, metodo: 'cuit', declaracion_consentimiento: true };

describe('qué falta completar', () => {
  it('con todo bien no falta nada', () => {
    expect(queRevisar(ReclamoTitularSchema, RECLAMO)).toBeNull();
    expect(queRevisar(DatosLegalesSchema, { domicilio: DATOS.domicilio, correo_atencion: DATOS.correo_atencion, data_fiscal_url: null })).toBeNull();
  });
  it('sin uno de los cuatro datos lo dice, y a qué campo ir', () => {
    for (const campo of ['nombre_legal', 'cuit', 'domicilio', 'correo_atencion']) {
      expect(queRevisar(ReclamoTitularSchema, { ...RECLAMO, [campo]: ' ' })).toEqual({ campo, texto: 'Completá los cuatro datos que ve quien compra.' });
    }
  });
  it('un CUIT que no existe, un correo mal escrito y un enlace que no es de ARCA', () => {
    expect(queRevisar(ReclamoTitularSchema, { ...RECLAMO, cuit: '27-28123456-7' })?.texto).toBe('Ese CUIT no existe. Revisá los 11 números.');
    expect(queRevisar(ReclamoTitularSchema, { ...RECLAMO, correo_atencion: 'ventas@' })?.campo).toBe('correo_atencion');
    for (const enlace of ['https://arca.example.org/qr', 'http://www.arca.gob.ar/qr']) {
      expect(queRevisar(DatosLegalesSchema, { data_fiscal_url: enlace })?.campo, enlace).toBe('data_fiscal_url');
    }
  });
});

describe('mandar', () => {
  const con = (status: number, cuerpo: unknown) => {
    const pedidos: { camino: string; init: RequestInit }[] = [];
    const escribir = async (camino: string, init: RequestInit) => {
      pedidos.push({ camino, init });
      return new Response(JSON.stringify(cuerpo), { status });
    };
    return { pedidos, ir: (cuerpoDelPedido?: object) => mandar('PATCH', '/x', cuerpoDelPedido, escribir, () => ({ Authorization: 'Bearer t' })) };
  };
  it('devuelve lo que contestó', async () => {
    const { ir, pedidos } = con(200, { data: { por_revisar: true } });
    expect(await ir({ a: 1 })).toEqual({ ok: true, datos: { por_revisar: true } });
    expect(pedidos[0]).toMatchObject({ camino: '/x', init: { method: 'PATCH', body: '{"a":1}', headers: { Authorization: 'Bearer t' } } });
  });
  it('lo que falta para confirmar llega como lista', async () => {
    expect(await con(409, { codigo: 'falta', error: 'x', falta: ['segundo_paso'] }).ir()).toEqual({ ok: false, codigo: 'falta', estado: 409, error: 'x', falta: ['segundo_paso'] });
  });
  it('sin conexión no dice que no se guardó: no se sabe', async () => {
    const r = await mandar('DELETE', '/x', undefined, async () => { throw new TypeError('x'); }, () => ({}));
    expect(r).toMatchObject({ ok: false, estado: 0 });
    if (!r.ok) expect(porQueNo(r)).toContain('no sabemos si llegó');
  });
  it('cada falla en palabras, sin repetir lo que contestó el servidor ni decir quién más reclamó', () => {
    for (const estado of [0, 400, 401, 403, 404, 409, 429, 500, 503]) {
      const texto = porQueNo({ ok: false, estado, error: '27281234566 de otra persona', falta: [] });
      expect(texto.length).toBeGreaterThan(20);
      expect(texto).not.toMatch(/2728|otra persona|jwt|servidor/i);
    }
  });
});

describe('en palabras', () => {
  const mio = (algo: Partial<MiComercio>): MiComercio => ({ estado: 'comprobado', en_revision: false, correccion_pedida: false, ...algo }) as MiComercio;
  it('un titular comprobado con algo por corregir no dice que está todo bien', () => {
    expect(comoEsta(mio({}))).toBe('Titular comprobado');
    expect(comoEsta(mio({ correccion_pedida: true }))).toBe('Hay algo para corregir');
    expect(comoEsta(mio({ en_revision: true }))).toContain('en revisión');
    expect(comoEsta(mio({ estado: 'reclamado', en_revision: true }))).toBe('Reclamado · en revisión');
  });
  it('lo que falta y no se resuelve acá no lleva enlace', () => {
    expect(FALTA_EN_PALABRAS.lugar_sin_abrir.enlace).toBeUndefined();
    expect(FALTA_EN_PALABRAS.datos_legales.enlace?.('c1')).toBe('#/mi/comercio/c1/datos');
  });
  it('el CUIT con guiones y el lugar sin repetirse', () => {
    expect(cuitConGuiones('27281234566')).toBe('27-28123456-6');
    expect(escritoDe({ ...DATOS, cuit: '27281234566', data_fiscal_url: null }).cuit).toBe('27-28123456-6');
    expect(lugarDe('capital', 'Centro')).toBe('Centro, Capital');
    expect(lugarDe('capital', 'Capital')).toBe('Capital');
    expect(lugarDe('capital')).toBe('Capital');
  });
});
