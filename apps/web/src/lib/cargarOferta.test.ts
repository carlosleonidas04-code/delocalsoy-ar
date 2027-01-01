/** 5.8, parte B: lo que se escribe en «Cargar una oferta» y lo que se manda. */
import { describe, expect, it } from 'vitest';
import { OfertaAltaSchema, PRECIO_MAXIMO, faltaEnLaOferta } from '@delocalsoy/contracts';
import {
  asiSeVaAVer, diaEnSanJuan, dondeSeHace, enCentavos, enNumero, formularioDe, formularioVacio, loQueCambio, precioEnPalabras, revisarOferta, seVaAMedir,
  type Cuerpo, type Formulario, type OfertaParaEditar, type TipoDeOferta,
} from './cargarOferta';

const AHORA = Date.parse('2027-01-01T15:00:00.000Z');
const COMPLETOS: Record<TipoDeOferta, Partial<Formulario>> = {
  producto: { nombre: 'Dulce de membrillo', precio: '1.500,50', sin_impuestos: '1240', unidad: 'unidad', contenido: '720', arrepentimiento: 'no_tiene', sin_arrepentimiento_por: 'se_echa_a_perder', condicion: 'se_consume', formas: ['en_el_local'] },
  comida: { nombre: 'Empanadas', precio: '12000', sin_impuestos: '9917', unidad: 'docena', para: 'hoy', pedir_hasta: '12:30', formas: ['lo_llevo'], es_publico: true },
  trabajo: { nombre: 'Enchufes', cobra: 'presupuesto', hasta_donde: 'su_departamento', formas: ['lo_llevo'] },
};
const lleno = (tipo: TipoDeOferta, algo: Partial<Formulario> = {}): Formulario => ({ ...formularioVacio(tipo), ...COMPLETOS[tipo], ...algo });
const cuerpoDe = (f: Formulario): Cuerpo => {
  const r = revisarOferta(f, AHORA);
  if ('falta' in r) throw new Error(JSON.stringify(r.falta));
  return r.cuerpo;
};
const falta = (f: Formulario) => {
  const r = revisarOferta(f, AHORA);
  return 'falta' in r ? r.falta.campo : null;
};
const plano = (t: string) => t.replace(/\s/g, ' ');

describe('los precios escritos', () => {
  it('acepta las formas de escribir un precio, y no adivina la que puede ser dos cosas', () => {
    for (const [escrito, centavos] of [['1500', 150_000], ['1.500', 150_000], ['$ 1.500,50', 150_050], ['1500.5', 150_050], ['0,5', 50], ['1.234.567', 123_456_700]] as const) {
      expect(enCentavos(escrito), escrito).toBe(centavos);
    }
    for (const mal of ['', '0', '1,500', '1.50.0', '-5', 'mil', '12 pesos', String(PRECIO_MAXIMO)]) expect(enCentavos(mal), mal).toBeNull();
  });
  it('las medidas leen los miles igual que el precio', () => {
    for (const [escrito, n] of [['720', 720], ['1.500', 1500], ['1.500,5', 1500.5], ['1,5', 1.5], ['1.5', 1.5], ['0,750', 0.75], ['0.750', 0.75], ['1500', 1500]] as const) expect(enNumero(escrito), escrito).toBe(n);
    for (const mal of ['', '1,500', '1.50.0', '-5', 'mil', '1.500.']) expect(enNumero(mal), mal).toBeNull();
    const c = cuerpoDe(lleno('producto', { contenido: '1.500' }));
    expect(c.contenido_cantidad).toBe(1500);
    expect(seVaAMedir(lleno('producto', { contenido: '1.500' }))).toBe('Se va a ver: 1.500 gramos');
    expect(seVaAMedir(lleno('producto', { contenido: '1,5', medida: 'kg' }))).toBe('Se va a ver: 1,5 kilos');
    expect(seVaAMedir(lleno('producto', { contenido: '1,500' }))).toContain('Revisá cuánto trae');
    // Lo guardado se vuelve a leer igual.
    for (const n of [1500, 1.5, 1.125, 0.125, 99_999.5]) {
      const f = formularioDe({ ...c, contenido_cantidad: n, categoria: null } as OfertaParaEditar, 'producto');
      expect(enNumero(f.contenido), String(n)).toBe(n);
    }
  });
  it('en palabras', () => {
    const o = { tipo: 'producto', precio_centavos: null, sin_cargo: false, unidad: null } as const;
    expect(precioEnPalabras(o)).toBe('Precio a consultar');
    expect(precioEnPalabras({ ...o, tipo: 'trabajo' })).toBe('A convenir');
    expect(precioEnPalabras({ ...o, sin_cargo: true })).toBe('Sin cargo');
    expect(plano(precioEnPalabras({ ...o, precio_centavos: 150_050, unidad: 'kilo' }))).toBe('$ 1.500,50 por kilo');
  });
});

describe('revisar antes de mandar', () => {
  it('lo completo de cada tipo sale como lo pide el servidor', () => {
    for (const tipo of ['producto', 'comida', 'trabajo'] as const) {
      const cuerpo = cuerpoDe(lleno(tipo));
      expect(OfertaAltaSchema.safeParse({ ...cuerpo, clave_alta: crypto.randomUUID() }).success, tipo).toBe(true);
      expect(faltaEnLaOferta(cuerpo), tipo).toEqual([]);
    }
    expect(cuerpoDe(lleno('producto'))).toMatchObject({ precio_centavos: 150_050, contenido_cantidad: 720, contenido_medida: 'g' });
    expect(cuerpoDe(lleno('comida'))).toMatchObject({ categoria: 'food_drink', condicion: 'se_consume', arrepentimiento: 'no_tiene', detalle: { para_el: '2027-01-01', pedir_hasta: '12:30' } });
  });
  it('dice una cosa por vez, la de más arriba', () => {
    expect(falta(formularioVacio('producto'))).toBe('nombre');
    expect(falta(lleno('producto', { sin_impuestos: '', condicion: '', formas: [] }))).toBe('sin_impuestos');
    expect(falta(lleno('producto', { precio: '1,500' }))).toBe('precio');
    expect(falta(lleno('producto', { sin_impuestos: '2000' }))).toBe('sin_impuestos');
    expect(falta(lleno('producto', { unidad: '' }))).toBe('unidad');
    expect(falta(lleno('producto', { contenido: 'mucho' }))).toBe('contenido');
    expect(falta(lleno('producto', { arrepentimiento: 'no_tiene', sin_arrepentimiento_por: '' }))).toBe('sin_arrepentimiento_por');
    expect(falta(lleno('producto', { formas: ['por_encargo'] }))).toBe('anticipacion');
    expect(falta(lleno('producto', { en_cuotas: true, cuotas: '40' }))).toBe('cuotas');
    expect(falta(lleno('producto', { desde: '2027-02-01', hasta: '2027-01-15' }))).toBe('hasta');
    expect(falta(lleno('comida', { para: '' }))).toBe('para');
    expect(falta(lleno('comida', { es_publico: false }))).toBe('es_publico');
    expect(falta(lleno('trabajo', { cobra: '' }))).toBe('cobra');
  });
  it('no manda lo que la pantalla ya no muestra', () => {
    const c = cuerpoDe(lleno('producto', { sin_cargo: true, en_cuotas: true, cuotas: '3', cuota: '500', cft: '0' }));
    expect(c).toMatchObject({ sin_cargo: true, precio_centavos: null, precio_sin_impuestos_centavos: null, unidad: null, contenido_cantidad: null, cuotas: null });
    expect(cuerpoDe(lleno('producto', { unidad: 'kilo' })).contenido_cantidad).toBeNull();
    expect(cuerpoDe(lleno('producto', { anticipacion: '2' })).anticipacion_dias).toBeNull();
    expect(cuerpoDe(lleno('trabajo', { precio: '5000', se_hace_en: 'fuera' }))).toMatchObject({ precio_centavos: null, se_hace_en: null });
  });
  it('el día es el de San Juan, también a la noche', () => {
    expect(diaEnSanJuan(0, Date.parse('2027-01-02T01:30:00.000Z'))).toBe('2027-01-01');
    expect(diaEnSanJuan(1, AHORA)).toBe('2027-01-02');
  });
});

describe('editar una que ya está', () => {
  const guardada = (f: Formulario): OfertaParaEditar => ({ categoria: null, ...cuerpoDe(f) });
  it('ida y vuelta no cambia nada: va solo el nombre', () => {
    for (const tipo of ['producto', 'comida', 'trabajo'] as const) {
      const antes = guardada(lleno(tipo, { meses: tipo === 'producto' ? [1, 12] : [] }));
      expect(loQueCambio(cuerpoDe(formularioDe(antes, tipo, AHORA)), antes), tipo).toEqual({ nombre: antes.nombre });
    }
  });
  it('manda solo lo que cambió, y conserva cómo está hoy', () => {
    const antes = { ...guardada(lleno('comida')), hoy: 'no_hay' as const };
    const f = { ...formularioDe(antes, 'comida', AHORA), pedir_hasta: '13:00' };
    expect(loQueCambio(cuerpoDe(f), antes)).toEqual({ detalle: { para_el: '2027-01-01', pedir_hasta: '13:00', contiene: [] } });
  });
  it('una comida de otro día pide de nuevo para cuándo es', () => {
    const antes = guardada(lleno('comida'));
    expect(falta(formularioDe(antes, 'comida', AHORA + 3 * 86_400_000))).toBe('para');
  });
});

it('«Así se va a ver» acompaña lo que se escribe', () => {
  expect(plano(asiSeVaAVer(lleno('producto')).renglon)).toBe('$ 1.500,50 cada una · Sin dato de disponibilidad');
  expect(plano(asiSeVaAVer(lleno('comida')).renglon)).toBe('$ 12.000 la docena · Hoy, se pide hasta las 12:30');
  expect(asiSeVaAVer(lleno('trabajo')).renglon).toBe('Pasa presupuesto');
  expect(asiSeVaAVer(formularioVacio('comida')).nombre).toBe('Tu oferta');
});

it('dónde se hace ofrece solo lo que acepta el servidor', () => {
  const donde = { departamento: { clave: 'jachal', nombre: 'Jáchal' }, lugar: { clave: 'jachal_huaco', nombre: 'Huaco' } };
  expect(dondeSeHace(donde).map(([v]) => v)).toEqual(['jachal_huaco', 'jachal', 'san_juan', 'fuera', '']);
  expect(dondeSeHace({ ...donde, lugar: null }).map(([v]) => v)).toEqual(['jachal', 'san_juan', 'fuera', '']);
});
