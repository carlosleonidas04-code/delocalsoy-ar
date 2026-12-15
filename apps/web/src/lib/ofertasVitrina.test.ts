// Slice 4 del rediseño del territorio — «Ofertas». Prueba pura (sin DOM):
// normalización defensiva, orden sin ranking, ausencia dicha sin inventar
// (R15) y lenguaje de vecino (OP-R1, épica #724).

import { describe, expect, it } from 'vitest';
import { SanJuanNodeSlugSchema } from '@delocalsoy/contracts';
import { NODOS_PATRIMONIO } from './patrimonio';
import * as O from './ofertasVitrina';

const PROHIBIDAS = [
  'HITUB', 'PostGIS', 'SHA-256', 'Ed25519', 'CORE-0', 'Track A', 'Sincronizar núcleo',
  'ADR', 'R15', 'MK-', 'M-MV', 'RFC', 'HTTP', 'null', 'API', 'JSON', 'sin_vigencia', 'estado_vigencia', 'centavos',
];

function oferta(extra: Record<string, unknown> = {}) {
  return {
    id: 'p1', nombre: 'Pan integral', categoria: 'panificados', precio_centavos: 150050,
    vigencia_desde: null, vigencia_hasta: null, estado_vigencia: 'sin_vigencia',
    comercio: { id: 'c1', titulo: 'Panadería Sol', nodo_key: 'caucete', subnodo_key: 'centro_cívico', rubro: 'Panadería' },
    ...extra,
  };
}

describe('Ofertas — normalización defensiva', () => {
  it('lee una lista válida y conserva lo que viene', () => {
    const r = O.normalizarListaOfertas({ success: true, data: [oferta()], count: 1 });
    expect(r).toHaveLength(1);
    expect(r?.[0]).toMatchObject({ id: 'p1', nombre: 'Pan integral', precio_centavos: 150050, vigencia: 'sin_vigencia' });
  });

  it('una respuesta que no es lista devuelve null (el panel muestra error, no vacío)', () => {
    expect(O.normalizarListaOfertas(null)).toBeNull();
    expect(O.normalizarListaOfertas({ success: false })).toBeNull();
    expect(O.normalizarListaOfertas({ success: true, data: {} })).toBeNull();
  });

  it('descarta las filas sin identidad y no inventa datos', () => {
    const r = O.normalizarListaOfertas({ data: [oferta({ id: '' }), oferta({ nombre: null }), 7, null, oferta({ id: 'p2' })] });
    expect(r?.map((x) => x.id)).toEqual(['p2']);
  });

  it('precio inválido o ausente queda en sin dato, nunca en 0', () => {
    const r = O.normalizarListaOfertas({ data: [oferta({ precio_centavos: null }), oferta({ id: 'a', precio_centavos: 12.5 }), oferta({ id: 'b', precio_centavos: -3 }), oferta({ id: 'c', precio_centavos: 'x' })] });
    expect(r?.every((x) => x.precio_centavos === null)).toBe(true);
  });

  it('una vigencia desconocida queda «sin clasificar»', () => {
    const r = O.normalizarListaOfertas({ data: [oferta({ estado_vigencia: 'rarisima' }), oferta({ id: 'b', estado_vigencia: undefined })] });
    expect(r?.map((x) => x.vigencia)).toEqual(['sin_clasificar', 'sin_clasificar']);
  });

  it('conserva el id del comercio para poder escribirle (F7)', () => {
    const r = O.normalizarListaOfertas({ data: [oferta({})] });
    expect(r?.[0].comercio.id).toBe('c1');
  });
  it('un comercio ausente no rompe', () => {
    const r = O.normalizarListaOfertas({ data: [oferta({ comercio: null })] });
    expect(r?.[0].comercio).toEqual({ id: null, titulo: null, rubro: null, nodo_key: null, subnodo_key: null });
  });
});

describe('Ofertas — orden sin ranking', () => {
  it('ordena alfabético y no por precio ni por antigüedad', () => {
    const base = O.normalizarListaOfertas({ data: [
      oferta({ id: '1', nombre: 'Zapallo', precio_centavos: 100 }),
      oferta({ id: '2', nombre: 'Ají', precio_centavos: 999999 }),
      oferta({ id: '3', nombre: 'Miel', precio_centavos: null }),
    ] }) ?? [];
    expect(O.ordenarOfertas(base).map((x) => x.nombre)).toEqual(['Ají', 'Miel', 'Zapallo']);
  });

  it('no modifica la lista de entrada', () => {
    const base = O.normalizarListaOfertas({ data: [oferta({ id: '1', nombre: 'B' }), oferta({ id: '2', nombre: 'A' })] }) ?? [];
    O.ordenarOfertas(base);
    expect(base.map((x) => x.nombre)).toEqual(['B', 'A']);
  });
});

describe('Ofertas — filtros', () => {
  it('arma la consulta solo con filtros válidos', () => {
    expect(O.construirConsultaOfertas(O.FILTROS_OFERTAS_INICIALES)).toBe('');
    expect(O.construirConsultaOfertas({ nodo: 'iglesia', busqueda: ' miel ', soloVigentes: true })).toBe('?nodo=iglesia&q=miel&vigente=true');
    expect(O.construirConsultaOfertas({ nodo: '', busqueda: 'a', soloVigentes: false })).toBe('');
    expect(O.construirConsultaOfertas({ nodo: '', busqueda: 'x'.repeat(61), soloVigentes: false })).toBe('');
  });

  it('codifica la búsqueda y dice si hay filtros', () => {
    expect(O.construirConsultaOfertas({ nodo: '', busqueda: 'pan & miel', soloVigentes: false })).toBe('?q=pan%20%26%20miel');
    expect(O.hayFiltros(O.FILTROS_OFERTAS_INICIALES)).toBe(false);
    expect(O.hayFiltros({ nodo: '', busqueda: '', soloVigentes: true })).toBe(true);
  });
});

describe('Ofertas — textos de vecino (R15, OP-R1)', () => {
  it('el precio sale de centavos enteros con formato argentino y sin dato se dice', () => {
    expect(O.textoPrecio(null)).toBe('Sin precio cargado');
    expect(O.textoPrecio(150050)).toBe('$ 1.500,50');
    expect(O.textoPrecio(1234500)).toBe('$ 12.345');
    expect(O.textoPrecio(5)).toBe('$ 0,05');
    expect(O.textoPrecio(100000000)).toBe('$ 1.000.000');
  });

  it('la vigencia lleva palabra y fecha legible', () => {
    expect(O.textoVigencia({ vigencia: 'vigente', vigencia_desde: null, vigencia_hasta: '2026-12-31' })).toBe('Vigente hasta el 31/12/2026');
    expect(O.textoVigencia({ vigencia: 'programada', vigencia_desde: '2027-01-05', vigencia_hasta: null })).toBe('Empieza el 05/01/2027');
    expect(O.textoVigencia({ vigencia: 'vencida', vigencia_desde: null, vigencia_hasta: '2026-11-01' })).toContain('Venció el 01/11/2026');
    expect(O.textoVigencia({ vigencia: 'sin_vigencia', vigencia_desde: null, vigencia_hasta: null })).toBe('Sin fechas de vigencia declaradas');
    expect(O.textoVigencia({ vigencia: 'sin_clasificar', vigencia_desde: null, vigencia_hasta: null })).toBe('Vigencia sin clasificar');
  });

  it('categoría y comercio dicen lo que falta', () => {
    expect(O.textoCategoria('frutas_secas')).toBe('Frutas secas');
    expect(O.textoCategoria(null)).toBe('Categoría sin dato');
    expect(O.textoComercioDeOferta({ id: null, titulo: null, rubro: null, nodo_key: null, subnodo_key: null })).toBe('Comercio sin nombre · rubro sin dato');
    expect(O.textoComercioDeOferta({ id: null, titulo: 'Sol', rubro: 'Panadería', nodo_key: 'caucete', subnodo_key: 'centro' })).toBe('Sol · Panadería · Zona Centro · Nodo Caucete');
  });

  it('la cantidad concuerda y el límite del servidor se avisa', () => {
    expect(O.textoCantidadOfertas(1)).toBe('1 oferta');
    expect(O.textoCantidadOfertas(0)).toBe('0 ofertas');
    expect(O.AVISO_LIMITE_OFERTAS).toContain('100');
  });

  it('declara que no se compra ni se paga y que no hay ranking', () => {
    expect(O.INTRO_OFERTAS).toContain('no se compra ni se paga');
    expect(O.NOTA_ORDEN_OFERTAS).toContain('sin ranking');
  });

  it('ningún texto visible contiene jerga de ingeniería', () => {
    const fijos = Object.values(O).filter((v): v is string => typeof v === 'string');
    const dinamicos = [
      O.textoPrecio(null), O.textoPrecio(150050), O.textoCategoria(null), O.textoCantidadOfertas(2),
      ...(['sin_vigencia', 'programada', 'vigente', 'vencida', 'sin_clasificar'] as const).map((vigencia) => O.textoVigencia({ vigencia, vigencia_desde: '2026-01-01', vigencia_hasta: '2026-02-01' })),
      O.textoComercioDeOferta({ id: null, titulo: null, rubro: null, nodo_key: 'iglesia', subnodo_key: null }),
    ];
    for (const t of [...fijos, ...dinamicos]) {
      for (const p of PROHIBIDAS) expect(t.includes(p), 'jerga "' + p + '" en: ' + t).toBe(false);
    }
  });
});

describe('Ofertas — lista de nodos', () => {
  it('el filtro usa la lista canónica del contrato (19 nodos); patrimonio conserva sus 3 pantallas publicadas', () => {
    expect(SanJuanNodeSlugSchema.options).toHaveLength(19); // expansión 19 nodos (mandato DH)
    // Los nodos con pantalla de patrimonio son un subconjunto del contrato.
    for (const n of NODOS_PATRIMONIO) {
      expect((SanJuanNodeSlugSchema.options as readonly string[]).includes(n), 'falta ' + n).toBe(true);
    }
  });
});
