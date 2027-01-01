import { describe, expect, it } from 'vitest';
import type { ComercioItem } from './comercios';
import {
  MARKETPLACE_CATEGORIAS,
  MARKETPLACE_RUBROS_15,
  NODOS_MERCADO_SELECTOR,
  TEXTOS_MERCADO_PROXIMIDAD,
  filtrarComerciosMarketplace,
  filtrarComerciosRealesMK1,
  getSubnodosParaMercado,
  matchComercioConSubnodo,
} from './marketplaceCatalog';
import { SUBNODOS_NAV_CATALOG } from './nodosSubnodosCatalog';

function mockComercio(overrides: Partial<ComercioItem> = {}): ComercioItem {
  return {
    id: 'com-1',
    titulo: 'Almacén La Esquina',
    descripcion: 'Almacén de barrio', horario: null, vidriera: null, atributos: { venta_directa: false, delivery: false, pagos: [], accesibilidad: 'unknown' },
    nodo_key: 'capital',
    subnodo_key: 'desamparados',
    lat: null,
    lng: null,
    rubro: {
      id: 'food_drink',
      rama: 'comercio',
      label: 'Almacén y alimentos',
    },
    estado: 'aprobado',
    habilitacion_estado: 'verificada',
    titularidad_estado: 'verificada',
    estado_epistemico: 'verified',
    ...overrides,
  };
}

describe('Vitrina MK-1 — preservación de todos los estados reales y cascada Nodo > Subnodo', () => {
  it('conserva comercios verified, community_validated y pending y separa synthetic_demo', () => {
    const items: ComercioItem[] = [
      mockComercio({ id: '1', titulo: 'Zeta Verificado', estado_epistemico: 'verified' }),
      mockComercio({ id: '2', titulo: 'Beta Pendiente', estado_epistemico: 'pending' }),
      mockComercio({
        id: '3',
        titulo: 'Alfa Validado Comunidad',
        estado_epistemico: 'community_validated',
      }),
      mockComercio({ id: '4', titulo: 'Demo Sintético', estado_epistemico: 'synthetic_demo' }),
    ];

    const reales = filtrarComerciosRealesMK1(items);
    expect(reales.map((c) => c.titulo)).toEqual([
      'Alfa Validado Comunidad',
      'Beta Pendiente',
      'Zeta Verificado',
    ]);
  });

  it('expone los 15 rubros completos de proximidad + opción Todos', () => {
    expect(MARKETPLACE_RUBROS_15).toHaveLength(15);
    expect(MARKETPLACE_CATEGORIAS[0]).toBe('Todos');
    expect(MARKETPLACE_RUBROS_15).toContain('Carnicería, fiambrería y granja');
    expect(MARKETPLACE_RUBROS_15).toContain('Ferretería, electricidad y bazar');
    expect(MARKETPLACE_RUBROS_15).toContain('Limpieza suelta e higiene');
    expect(MARKETPLACE_RUBROS_15).toContain('Indumentaria, calzado y arreglos');
    expect(MARKETPLACE_RUBROS_15).toContain('Veterinaria, forrajería y mascotas');
    expect(MARKETPLACE_RUBROS_15).toContain('Bicicletería, telefonía y reparaciones');
  });

  it('filtra en cascada por Nodo, Subnodo y categoría sin ocultar estados epistémicos reales', () => {
    expect(NODOS_MERCADO_SELECTOR.length).toBeGreaterThanOrEqual(3);
    const subnodosCapital = getSubnodosParaMercado('capital', SUBNODOS_NAV_CATALOG);
    expect(subnodosCapital.length).toBeGreaterThan(0);

    const desamparados = subnodosCapital.find((s) =>
      s.nombreCorto.toLowerCase().includes('desamparados')
    );
    expect(desamparados).toBeDefined();

    const lista: ComercioItem[] = [
      mockComercio({
        id: 'c1',
        titulo: 'Panadería del Oeste',
        nodo_key: 'capital',
        subnodo_key: 'desamparados',
        estado_epistemico: 'community_validated',
        rubro: { id: 'panaderia', rama: null, label: 'Panadería y elaborados' },
      }),
      mockComercio({
        id: 'c2',
        titulo: 'Ferretería Caucete',
        nodo_key: 'caucete',
        subnodo_key: 'caucete-villa-colon',
        estado_epistemico: 'pending',
        rubro: { id: 'ferreteria', rama: null, label: 'Ferretería, electricidad y bazar' },
      }),
    ];

    const resCapital = filtrarComerciosMarketplace(lista, {
      nodoKey: 'capital',
      subnodoId: desamparados!.id,
      lugares: SUBNODOS_NAV_CATALOG,
      categoria: 'Panadería y elaborados',
      busqueda: '',
    });
    expect(resCapital.map((c) => c.id)).toEqual(['c1']);

    // Un comercio cargado con la clave repetida sale en el barrio que quedó.
    const cargadoAntes = mockComercio({ id: 'c3', nodo_key: 'capital', subnodo_key: 'sj_capital_b_san_martin' });
    expect(matchComercioConSubnodo(cargadoAntes, 'sj_capital_b_barrio_san_martin', SUBNODOS_NAV_CATALOG)).toBe(true);
    expect(subnodosCapital.filter((s) => s.nombreCorto === 'Barrio San Martín')).toHaveLength(1);

    const resSinMatch = filtrarComerciosMarketplace(lista, {
      nodoKey: 'iglesia',
      subnodoId: 'all',
      lugares: SUBNODOS_NAV_CATALOG,
      categoria: 'Todos',
      busqueda: '',
    });
    expect(resSinMatch).toEqual([]);
  });
});

it('cumple OP-R1: ningún texto de interfaz expone siglas de ingeniería', () => {
  const prohibidas = [
    'HITUB',
    'PostGIS',
    'SHA-256',
    'Ed25519',
    'CORE-0',
    'Track A',
    'Sincronizar núcleo',
  ];
  const textos = Object.values(TEXTOS_MERCADO_PROXIMIDAD);
  for (const t of textos) {
    for (const sig of prohibidas) {
      expect(t.includes(sig)).toBe(false);
    }
  }
});

describe('Conciliación catálogo ↔ base (#1044, #1051): el filtro por lugar del mercado consume matchIds', () => {
  // Cuarta ronda del veedor (§7 ter): matchComercioConSubnodo sí se usa en runtime
  // (filtrarComerciosMarketplace, línea 174 -> ComerciosPanel.tsx:275). El #1051 sumó las
  // claves reales de la base a matchIds: hasta entonces, un comercio guardado con la clave real
  // de Bella Vista, Las Flores o Villa Iglesia desaparecía al filtrar por su lugar (sus
  // matchKeywords llevan espacios; las claves de la base usan guion bajo).
  it.each([
    ['Bella Vista', 'sj_iglesia_bella_vista', 'vig-distrito-bella-vista'],
    ['Las Flores', 'sj_iglesia_las_flores', 'vig-distrito-las-flores'],
    ['Villa Iglesia', 'sj_iglesia_villa_iglesia', 'vig-distrito-villa-iglesia'],
  ])('un comercio guardado con la clave real de %s aparece al filtrar por su lugar', (_nombre, claveReal, filtroId) => {
    const entrada = getSubnodosParaMercado('iglesia', SUBNODOS_NAV_CATALOG).find((s) => s.id === filtroId);
    expect(entrada).toBeDefined();
    expect(entrada!.matchIds).toContain(claveReal);

    const comercio = mockComercio({ nodo_key: 'iglesia', subnodo_key: claveReal });
    expect(matchComercioConSubnodo(comercio, filtroId, SUBNODOS_NAV_CATALOG)).toBe(true);

    const res = filtrarComerciosMarketplace([comercio], {
      nodoKey: 'iglesia',
      subnodoId: filtroId,
      lugares: SUBNODOS_NAV_CATALOG,
      categoria: 'Todos',
      busqueda: '',
    });
    expect(res.map((c) => c.id)).toEqual(['com-1']);
  });

  it('sigue siendo preciso: un comercio de Las Flores no aparece al filtrar por Tudcum', () => {
    const comercio = mockComercio({ nodo_key: 'iglesia', subnodo_key: 'sj_iglesia_las_flores' });
    const res = filtrarComerciosMarketplace([comercio], {
      nodoKey: 'iglesia',
      subnodoId: 'vig-distrito-tudcum',
      lugares: SUBNODOS_NAV_CATALOG,
      categoria: 'Todos',
      busqueda: '',
    });
    expect(res).toEqual([]);
  });
});
