import { describe, expect, it } from 'vitest';
import type { ComercioItem } from './comercios';
import {
  MARKETPLACE_CATEGORIAS,
  MARKETPLACE_RUBROS_15,
  NODOS_MERCADO_SELECTOR,
  TEXTOS_MERCADO_PROXIMIDAD,
  TEXTOS_PRODUCTOS_STUDIO,
  deriveAvailabilityFromStock,
  detectarDatoPersonalTexto,
  filtrarComerciosMarketplace,
  filtrarComerciosRealesMK1,
  formatPriceArs,
  getEstadoPublicacionVisible,
  getSubnodosParaMercado,
  matchComercioConSubnodo,
  formatCentavosArs,
  parseOptionalPriceArs,
  parsePrecioArs,
  precioOpcionalDesdeTexto,
  validateMerchantProductInput,
} from './marketplaceCatalog';
import { SUBNODOS_NAV_CATALOG } from './nodosSubnodosCatalog';

function mockComercio(overrides: Partial<ComercioItem> = {}): ComercioItem {
  return {
    id: 'com-1',
    titulo: 'Almacén La Esquina',
    descripcion: 'Almacén de barrio',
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

describe('Honestidad R15 y cuidado de datos personales (Ley 25.326)', () => {
  it('nunca muestra como publicado un producto guardado únicamente en el dispositivo', () => {
    expect(
      getEstadoPublicacionVisible({
        estadoPublicacion: 'publicado',
        syncMode: 'local_device',
      })
    ).toBe('En este dispositivo, no publicado');

    expect(
      getEstadoPublicacionVisible({
        estadoPublicacion: 'publicado',
        syncMode: 'api',
      })
    ).toBe('Publicado en servidor');
  });

  it('detecta CUIT, correo electrónico o teléfono en descripciones públicas', () => {
    expect(detectarDatoPersonalTexto('Elaborado el mismo día con harina orgánica')).toBeNull();
    expect(detectarDatoPersonalTexto('Contacto vecino@ejemplo.com')).not.toBeNull();
    expect(detectarDatoPersonalTexto('Llamar al 264 412-3456')).not.toBeNull();
    expect(detectarDatoPersonalTexto('CUIT 20-12345678-9')).not.toBeNull();
  });
});

describe('Productos ofrecidos del comerciante — precios opcionales, stock y validación', () => {
  it('acepta precios opcionales sin exigir comparador y formatea ARS', () => {
    expect(parseOptionalPriceArs('')).toEqual({ valid: true, value: null });
    expect(parseOptionalPriceArs('2450.5')).toEqual({ valid: true, value: 2450.5 });
    expect(parseOptionalPriceArs('-10')).toEqual({ valid: false, value: null });
    expect(formatPriceArs(null)).toBe('Precio a consultar');
  });

  it('deriva disponibilidad según cantidad en stock y umbral bajo', () => {
    expect(deriveAvailabilityFromStock(0, 3, 'disponible')).toBe('sin_stock');
    expect(deriveAvailabilityFromStock(0, 3, 'a_pedido')).toBe('a_pedido');
    expect(deriveAvailabilityFromStock(2, 3, 'disponible')).toBe('bajo_stock');
    expect(deriveAvailabilityFromStock(10, 3, 'disponible')).toBe('disponible');
  });

  it('exige al menos una modalidad de entrega y promo menor al precio base', () => {
    expect(
      validateMerchantProductInput({
        nombre: 'Dulce de membrillo',
        precioOpcionalArs: 3000,
        precioPromocionalArs: 3500,
        retiroEnLocal: true,
        envioBarrial: false,
      })
    ).toContain('menor');

    expect(
      validateMerchantProductInput({
        nombre: 'Dulce de membrillo',
        precioOpcionalArs: 3000,
        precioPromocionalArs: 2500,
        retiroEnLocal: false,
        envioBarrial: false,
      })
    ).toContain('entrega');

    expect(
      validateMerchantProductInput({
        nombre: 'Dulce de membrillo',
        precioOpcionalArs: null,
        precioPromocionalArs: null,
        retiroEnLocal: true,
        envioBarrial: true,
      })
    ).toBeNull();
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
    const textos = [
      ...Object.values(TEXTOS_MERCADO_PROXIMIDAD),
      ...Object.values(TEXTOS_PRODUCTOS_STUDIO),
    ];
    for (const t of textos) {
      for (const sig of prohibidas) {
        expect(t.includes(sig)).toBe(false);
      }
    }
  });
});

describe('Precio tolerante (diseño §4.6) — entrada como la escribe un vecino, centavos exactos', () => {
  it.each([
    ['1500', 150000, '$ 1.500'],
    ['1.500', 150000, '$ 1.500'],
    ['1.500,50', 150050, '$ 1.500,50'],
    ['1500,5', 150050, '$ 1.500,50'],
    ['1500.50', 150050, '$ 1.500,50'],
    ['$ 1.500', 150000, '$ 1.500'],
    ['  2.800  ', 280000, '$ 2.800'],
    ['1.234.567', 123456700, '$ 1.234.567'],
  ])('«%s» se entiende como %i centavos', (entrada, centavos, texto) => {
    const r = parsePrecioArs(entrada);
    expect(r.estado).toBe('ok');
    expect(r.centavos).toBe(centavos);
    expect(r.mensaje).toBe(`Se mostrará: ${texto}`);
  });

  it('no adivina lo ambiguo ni acepta basura', () => {
    for (const entrada of ['1,500', '-5', 'abc', '1.500.50', '1,5,0', '12a']) {
      const r = parsePrecioArs(entrada);
      expect(r.estado).toBe('error');
      expect(r.mensaje).toBe('Escribilo así: 1500 o 1.500,50');
    }
  });

  it('vacío es «precio a consultar», cero pide «Sin cargo» y lo enorme pide confirmar', () => {
    expect(parsePrecioArs('').estado).toBe('vacio');
    expect(parsePrecioArs('   ').estado).toBe('vacio');
    expect(parsePrecioArs('0').estado).toBe('cero');
    expect(parsePrecioArs('0,00').estado).toBe('cero');
    expect(parsePrecioArs('100.000.001').estado).toBe('confirmar');
    expect(parsePrecioArs('100.000.000').estado).toBe('ok');
  });

  it('corrige el error H6: «1.500» ya no se guarda como $ 1,5', () => {
    expect(parseOptionalPriceArs('1.500')).toEqual({ valid: true, value: 1500 });
    expect(parseOptionalPriceArs('1.500,00')).toEqual({ valid: true, value: 1500 });
    expect(parseOptionalPriceArs('$ 1500')).toEqual({ valid: true, value: 1500 });
    expect(parseOptionalPriceArs('1,500')).toEqual({ valid: false, value: null });
  });


  it('no guarda cero ni un monto enorme sin la confirmación de la persona', () => {
    expect(precioOpcionalDesdeTexto('1.500')).toEqual({
      valid: true,
      value: 1500,
      mensaje: 'Se mostrará: $ 1.500',
    });
    expect(precioOpcionalDesdeTexto('')).toEqual({ valid: true, value: null, mensaje: '' });
    const ambiguo = precioOpcionalDesdeTexto('1,500');
    expect(ambiguo.valid).toBe(false);
    expect(ambiguo.mensaje).toBe('Escribilo así: 1500 o 1.500,50');
    expect(precioOpcionalDesdeTexto('0').valid).toBe(false);
    expect(precioOpcionalDesdeTexto('0', { sinCargo: true })).toEqual({
      valid: true,
      value: 0,
      mensaje: '¿Es gratis? Marcá «Sin cargo».',
    });
    expect(precioOpcionalDesdeTexto('100.000.001').valid).toBe(false);
    expect(precioOpcionalDesdeTexto('100.000.001', { montoConfirmado: true }).valid).toBe(true);
  });
  it('round-trip centavos → texto → centavos', () => {
    for (const c of [100, 150, 99, 150000, 150050, 12345678]) {
      const texto = formatCentavosArs(c).replace('$ ', '');
      expect(parsePrecioArs(texto).centavos).toBe(c);
    }
  });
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
