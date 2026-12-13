import { describe, expect, it } from 'vitest';
import type { ComercioItem } from './comercios';
import {
  MARKETPLACE_CATEGORIAS,
  MARKETPLACE_RUBROS_15,
  NODOS_MERCADO_SELECTOR,
  REPORT_THRESHOLD_MODERACION,
  REPORTE_OFERTA_MOTIVOS,
  RUBRO_TO_CATEGORIA_SLUG,
  TEXTOS_MERCADO_PROXIMIDAD,
  TEXTOS_PRODUCTOS_STUDIO,
  deriveAvailabilityFromStock,
  detectarDatoPersonalTexto,
  evaluarUmbralReportes,
  filtrarComerciosMarketplace,
  filtrarComerciosRealesMK1,
  formatCentavosArs,
  formatPriceArs,
  formatearPrecioArsCentavos,
  getEstadoPublicacionVisible,
  getSubnodosParaMercado,
  parseOptionalPriceArs,
  parsePrecioArs,
  slugificarNombreProducto,
  validateProductOfferV1,
} from './marketplaceCatalog';
import {
  buildAccountScopeKey,
  clearAccountOutbox,
  enviarOfertaAlCatalogo,
  generateIdempotencyKey,
  getOutboxStateLabel,
  readAccountOutbox,
  writeAccountOutbox,
  type StorageLike,
} from './merchantProductsStore';
import { FOTO_PAUSADA_EXIF_MSG } from './merchantProductImageUpload';

function mockComercio(overrides: Partial<ComercioItem> = {}): ComercioItem {
  return {
    id: 'c1',
    titulo: 'Panadería San Juan',
    descripcion: 'Panificado artesanal de barrio',
    nodo_key: 'capital',
    subnodo_key: 'desamparados',
    lat: null,
    lng: null,
    estado: 'aprobado',
    habilitacion_estado: 'verificada',
    titularidad_estado: 'verificada',
    estado_epistemico: 'verified',
    rubro: {
      id: 'food_drink',
      rama: 'comercio',
      label: 'Panadería y elaborados',
    },
    ...overrides,
  };
}

function makeMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}

describe('Vitrina MK-1 y cascada Nodo › Subnodo', () => {
  it('conserva todos los estados reales (verified, community_validated, pending) y excluye únicamente sintéticos', () => {
    const lista: ComercioItem[] = [
      mockComercio({ id: 'c-pend', titulo: 'Zeta Despensa', estado_epistemico: 'pending' }),
      mockComercio({
        id: 'c-comm',
        titulo: 'Almacén Barrio',
        estado_epistemico: 'community_validated',
      }),
      mockComercio({ id: 'c-ver', titulo: 'Carnicería Norte', estado_epistemico: 'verified' }),
      mockComercio({ id: 'c-demo', titulo: 'Demo Sintético', estado_epistemico: 'synthetic_demo' }),
    ];

    const reales = filtrarComerciosRealesMK1(lista);
    expect(reales.map((c) => c.id)).toEqual(['c-comm', 'c-ver', 'c-pend']);
  });

  it('ofrece los 15 rubros completos de proximidad y cascada Nodo › Subnodo consistente', () => {
    expect(MARKETPLACE_RUBROS_15).toHaveLength(15);
    expect(MARKETPLACE_CATEGORIAS).toHaveLength(16);
    expect(NODOS_MERCADO_SELECTOR.map((n) => n.slug)).toEqual(['capital', 'caucete', 'iglesia']);
    expect(getSubnodosParaMercado('capital').length).toBeGreaterThanOrEqual(4);
    expect(getSubnodosParaMercado('iglesia').length).toBeGreaterThanOrEqual(4);
  });

  it('filtra por Nodo, Subnodo y rubro manteniendo el orden alfabético A–Z sin ranking', () => {
    const desamparados = getSubnodosParaMercado('capital').find((s) =>
      s.nombreCorto.includes('Desamparados')
    );
    expect(desamparados).toBeDefined();

    const lista: ComercioItem[] = [
      mockComercio({
        id: 'c1',
        titulo: 'Panadería del Oeste',
        nodo_key: 'capital',
        subnodo_key: 'Desamparados',
        rubro: { id: 'food', rama: null, label: 'Panadería y elaborados' },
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
      categoria: 'Panadería y elaborados',
      busqueda: '',
    });
    expect(resCapital.map((c) => c.id)).toEqual(['c1']);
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

  it('deriva disponibilidad heredada sin error', () => {
    expect(deriveAvailabilityFromStock(0, 3, 'disponible')).toBe('sin_stock');
    expect(deriveAvailabilityFromStock(0, 3, 'a_pedido')).toBe('a_pedido');
    expect(deriveAvailabilityFromStock(2, 3, 'disponible')).toBe('bajo_stock');
    expect(deriveAvailabilityFromStock(10, 3, 'disponible')).toBe('disponible');
  });
});

describe('MP-3: Precio tolerante en ARS (parsePrecioArs)', () => {
  it.each([
    ['1500', 150000, '$ 1.500'],
    ['1.500', 150000, '$ 1.500'],
    ['1.500,50', 150050, '$ 1.500,50'],
    ['1500,5', 150050, '$ 1.500,50'],
    ['1500.50', 150050, '$ 1.500,50'],
    ['$ 1.500', 150000, '$ 1.500'],
    ['  2.800  ', 280000, '$ 2.800'],
    ['1.234.567', 123456700, '$ 1.234.567'],
  ])('«%s» se interpreta como %i centavos', (entrada, centavos, texto) => {
    const r = parsePrecioArs(entrada);
    expect(r.estado).toBe('ok');
    expect(r.centavos).toBe(centavos);
    expect(r.mensaje).toBe(`Se mostrará: ${texto}`);
  });

  it('rechaza entradas ambiguas o inválidas sin adivinar', () => {
    for (const entrada of ['1,500', '-5', 'abc', '1.500.50', '1,5,0', '12a']) {
      const r = parsePrecioArs(entrada);
      expect(r.estado).toBe('error');
      expect(r.mensaje).toBe('Escribilo así: 1500 o 1.500,50');
    }
  });

  it('vacío -> «Sin precio cargado», 0 -> pide «Sin cargo», monto enorme -> pide confirmar', () => {
    expect(parsePrecioArs('').estado).toBe('vacio');
    expect(parsePrecioArs('0').estado).toBe('cero');
    expect(parsePrecioArs('100.000.001').estado).toBe('confirmar');
    expect(formatearPrecioArsCentavos(null)).toBe('Sin precio cargado');
    expect(formatearPrecioArsCentavos(0, true)).toBe('Sin cargo');
    expect(formatPriceArs(null)).toBe('Sin precio cargado');
  });

  it('corrige H6 en parseOptionalPriceArs y cumple round-trip exacto', () => {
    expect(parseOptionalPriceArs('1.500')).toEqual({ valid: true, value: 1500 });
    expect(parseOptionalPriceArs('1,500')).toEqual({ valid: false, value: null });
    for (const c of [100, 150, 99, 150000, 150050, 12345678]) {
      const texto = formatCentavosArs(c).replace('$ ', '');
      expect(parsePrecioArs(texto).centavos).toBe(c);
    }
  });
});

describe('MP-6 + Contratos v1: validación accesible y mapeo de categoría/slug', () => {
  it('genera slugs y categorías válidas para el servidor en todos los 15 rubros', () => {
    expect(slugificarNombreProducto('Pan Casero · Desamparados 500 g')).toMatch(
      /^[a-z0-9]+(-[a-z0-9]+)*$/
    );
    for (const r of MARKETPLACE_RUBROS_15) {
      expect(RUBRO_TO_CATEGORIA_SLUG[r]).toMatch(/^[a-z0-9_]{2,40}$/);
    }
  });

  it('devuelve lista estructurada de errores por campo para el resumen superior accesible', () => {
    const res = validateProductOfferV1({
      comercioNombre: 'AB',
      nodoKey: '',
      nombre: 'Ok',
      precioTexto: '1,500',
      vigenciaDesde: '2026-12-10',
      vigenciaHasta: '2026-12-01',
      descripcion: 'Escribir al 264 512-3456',
    });
    expect(res.valid).toBe(false);
    expect(res.errors.map((e) => e.fieldId)).toEqual([
      'prod-draft-comercio-nombre',
      'prod-draft-nodo',
      'prod-nombre',
      'prod-precio',
      'prod-vigencia-hasta',
      'prod-desc',
    ]);
  });
});

describe('MP-4: Bandeja local idempotente, aislamiento por cuenta y cuota llena', () => {
  it('aísla borradores por cuenta sin exponer identificadores ni mezclar cuentas', () => {
    const storage = makeMemoryStorage();
    const tokenA = 'hdr.eyJzdWIiOiJ1c2VyLWEifQ.sig';
    const tokenB = 'hdr.eyJzdWIiOiJ1c2VyLWIifQ.sig';

    expect(buildAccountScopeKey(tokenA)).not.toBe(buildAccountScopeKey(tokenB));
    expect(buildAccountScopeKey(tokenA)).not.toContain('user-a');

    const baseItem = {
      id: 'p1',
      accountKey: buildAccountScopeKey(tokenA),
      idempotencyKey: generateIdempotencyKey(),
      baseVersionStamp: 1000,
      outboxState: 'local_draft' as const,
      syncMode: 'local_device' as const,
      comercioId: 'c1',
      comercioNombre: 'Almacén Sol',
      nodoKey: 'capital',
      nombre: 'Miel pura 500 g',
      categoria: MARKETPLACE_RUBROS_15[0],
      descripcion: '',
      precioCentavos: 250000,
      sinCargo: false,
      temporadaMeses: [],
      createdAtMs: 1000,
      updatedAtMs: 1000,
    };

    expect(writeAccountOutbox(tokenA, [baseItem], storage).ok).toBe(true);
    expect(readAccountOutbox(tokenA, storage)).toHaveLength(1);
    expect(readAccountOutbox(tokenB, storage)).toHaveLength(0);

    clearAccountOutbox(tokenA, storage);
    expect(readAccountOutbox(tokenA, storage)).toHaveLength(0);
  });

  it('reporta QuotaExceededError sin romper ni simular guardado exitoso (H9)', () => {
    const fullStorage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        const err = new Error('Quota');
        err.name = 'QuotaExceededError';
        throw err;
      },
      removeItem: () => undefined,
    };
    const res = writeAccountOutbox('tok', [], fullStorage);
    expect(res.ok).toBe(false);
    expect(res.error).toBe('quota_exceeded');
  });

  it('envía por POST /api/activos/:id/productos con Idempotency-Key y maneja 201, 409 y error de red', async () => {
    const item = {
      id: 'p1',
      accountKey: 'cta_1',
      idempotencyKey: 'idem-123',
      baseVersionStamp: 1000,
      outboxState: 'local_draft' as const,
      syncMode: 'local_device' as const,
      comercioId: 'c1',
      comercioNombre: 'Almacén Sol',
      nodoKey: 'capital',
      nombre: 'Miel pura 500 g',
      categoria: MARKETPLACE_RUBROS_15[0],
      descripcion: '',
      precioCentavos: 250000,
      sinCargo: false,
      temporadaMeses: [1, 2],
      createdAtMs: 1000,
      updatedAtMs: 1000,
    };

    let calledUrl = '';
    let calledIdem = '';
    const okRes = await enviarOfertaAlCatalogo({
      item,
      activoId: 'act-1',
      token: 'jwt-1',
      transporte: async (ruta, init) => {
        calledUrl = ruta;
        calledIdem = init.headers['Idempotency-Key'] ?? '';
        return { ok: true, status: 201, json: async () => ({ success: true, data: { id: 'srv-9' } }) };
      },
    });
    expect(calledUrl).toBe('/api/activos/act-1/productos');
    expect(calledIdem).toBe('idem-123');
    expect(okRes.item.outboxState).toBe('sent');
    expect(okRes.item.syncMode).toBe('api');

    const conflictRes = await enviarOfertaAlCatalogo({
      item,
      activoId: 'act-1',
      token: 'jwt-1',
      transporte: async () => ({
        ok: false,
        status: 409,
        json: async () => ({ error: 'Duplicado' }),
      }),
    });
    expect(conflictRes.item.outboxState).toBe('conflict');
    expect(conflictRes.item.syncMode).toBe('local_device');

    const netErrRes = await enviarOfertaAlCatalogo({
      item,
      activoId: 'act-1',
      token: 'jwt-1',
      transporte: async () => {
        throw new Error('offline');
      },
    });
    expect(netErrRes.item.outboxState).toBe('retry_error');
    expect(netErrRes.item.syncMode).toBe('local_device');
  });
});

describe('MP-1: Umbral explícito de reportes (>= 3) sin auto-ocultamiento', () => {
  it('requiere al menos 3 cuentas distintas para cola priorizada y jamás auto-oculta', () => {
    expect(REPORT_THRESHOLD_MODERACION).toBe(3);
    const base = [
      { objetivoId: 'of-1', tipo: 'oferta' as const, reporterKey: 'u1', motivo: 'precio_enganoso' as const, createdAtIso: '2026-12-13' },
      { objetivoId: 'of-1', tipo: 'oferta' as const, reporterKey: 'u1', motivo: 'precio_enganoso' as const, createdAtIso: '2026-12-13' },
      { objetivoId: 'of-1', tipo: 'oferta' as const, reporterKey: 'u2', motivo: 'datos_personales' as const, createdAtIso: '2026-12-13' },
    ];
    const r2 = evaluarUmbralReportes(base, 'of-1', 'u1');
    expect(r2.totalReportes).toBe(2);
    expect(r2.entraColaPriorizada).toBe(false);
    expect(r2.ocultaAutomaticamente).toBe(false);
    expect(r2.yaReportadoPorCuenta).toBe(true);

    const r3 = evaluarUmbralReportes(
      [...base, { objetivoId: 'of-1', tipo: 'oferta', reporterKey: 'u3', motivo: 'producto_prohibido', createdAtIso: '2026-12-13' }],
      'of-1',
      'u3'
    );
    expect(r3.totalReportes).toBe(3);
    expect(r3.entraColaPriorizada).toBe(true);
    expect(r3.ocultaAutomaticamente).toBe(false);
  });
});

describe('OP-R1: cero jerga de ingeniería en textos visibles del mercado y ofertas', () => {
  it('ninguna cadena visible expone siglas prohibidas', () => {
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
      ...REPORTE_OFERTA_MOTIVOS.map((m) => m.label),
      FOTO_PAUSADA_EXIF_MSG,
      getOutboxStateLabel('local_draft'),
      getOutboxStateLabel('sending'),
      getOutboxStateLabel('sent'),
      getOutboxStateLabel('retry_error'),
      getOutboxStateLabel('conflict'),
    ];
    for (const t of textos) {
      for (const sig of prohibidas) {
        expect(t.includes(sig)).toBe(false);
      }
    }
  });
});
