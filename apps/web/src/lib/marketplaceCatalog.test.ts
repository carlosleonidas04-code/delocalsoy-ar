import { describe, expect, it } from 'vitest';
import type { ComercioItem } from './comercios';
import {
  MARKETPLACE_CATEGORIAS,
  MARKETPLACE_RUBROS_15,
  NODOS_MERCADO_SELECTOR,
  TEXTOS_MERCADO_PROXIMIDAD,
  TEXTOS_PRODUCTOS_STUDIO,
  buildSafeWhatsAppUrl,
  deriveAvailabilityFromStock,
  detectarDatoPersonalTexto,
  filtrarComerciosMarketplace,
  filtrarComerciosVerificados,
  formatPriceArs,
  getSubnodosParaMercado,
  isValidWhatsAppDigits,
  normalizeWhatsAppDigits,
  parseOptionalPriceArs,
  validateMerchantProductInput,
} from './marketplaceCatalog';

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

describe('Mercado de Proximidad — verificación estricta y cascada Nodo > Subnodo', () => {
  it('excluye comercios pending, community_validated o synthetic_demo del listado público', () => {
    const items: ComercioItem[] = [
      mockComercio({ id: '1', titulo: 'Zeta Verificado', estado_epistemico: 'verified' }),
      mockComercio({ id: '2', titulo: 'Beta Pendiente', estado_epistemico: 'pending' }),
      mockComercio({
        id: '3',
        titulo: 'Alfa Validado Comunidad',
        estado_epistemico: 'community_validated',
      }),
      mockComercio({ id: '4', titulo: 'Demo Sintético', estado_epistemico: 'synthetic_demo' }),
      mockComercio({ id: '5', titulo: 'Alfa Verificado', estado_epistemico: 'verified' }),
    ];

    const filtrados = filtrarComerciosVerificados(items);
    expect(filtrados.map((c) => c.titulo)).toEqual(['Alfa Verificado', 'Zeta Verificado']);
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

  it('filtra en cascada por Nodo, Subnodo y categoría sobre comercios verificados', () => {
    expect(NODOS_MERCADO_SELECTOR.length).toBeGreaterThanOrEqual(3);
    const subnodosCapital = getSubnodosParaMercado('capital');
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
        rubro: { id: 'panaderia', rama: null, label: 'Panadería y elaborados' },
      }),
      mockComercio({
        id: 'c2',
        titulo: 'Ferretería Caucete',
        nodo_key: 'caucete',
        subnodo_key: 'caucete-villa-colon',
        rubro: { id: 'ferreteria', rama: null, label: 'Ferretería, electricidad y bazar' },
      }),
    ];

    const resCapital = filtrarComerciosMarketplace(lista, {
      nodoKey: 'capital',
      subnodoId: desamparados!.id,
      categoria: 'Panadería y elaborados',
      busqueda: '',
    });
    expect(resCapital.map((c) => c.id)).toEqual(['c1']);

    const resSinMatch = filtrarComerciosMarketplace(lista, {
      nodoKey: 'iglesia',
      subnodoId: 'all',
      categoria: 'Todos',
      busqueda: '',
    });
    expect(resSinMatch).toEqual([]);
  });
});

describe('Canal directo — WhatsApp opt-in y cuidado de datos personales en chat interno', () => {
  it('normaliza dígitos argentinos y construye enlaces wa.me seguros solo si es válido', () => {
    const digits = normalizeWhatsAppDigits('0264 412-3456');
    expect(digits).toBe('5492644123456');
    expect(isValidWhatsAppDigits(digits)).toBe(true);

    const url = buildSafeWhatsAppUrl(digits, 'Verdulería Sol', 'Desamparados');
    expect(url).toContain('https://wa.me/5492644123456?text=');
    expect(buildSafeWhatsAppUrl('123', 'Test')).toBeNull();
  });

  it('detecta CUIT, correo electrónico o teléfono dentro del chat interno', () => {
    expect(detectarDatoPersonalTexto('Hola, consulto si tienen stock hoy a la tarde')).toBeNull();
    expect(detectarDatoPersonalTexto('Mi correo es vecino@ejemplo.com')).not.toBeNull();
    expect(detectarDatoPersonalTexto('Llamame al 264 412-3456')).not.toBeNull();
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
