import { describe, it, expect } from 'vitest';
import {
  COMPONENTES_A3,
  MATRIZ_PERMISOS_A3,
  capacidadesA3,
  permisoVisibleA3,
  crearClienteA3,
  validarTransicionIngesta,
  INGESTA_TRANSICIONES_A3,
  ErrorA3,
  type NuevaIngesta,
} from './artefactoA3';
import type { EstadoSesion, TransporteSesion } from './sesion';
import { RATE_LIMIT_VISITANTE } from './sesion';

/**
 * ART-R2 — Artefacto A3 moderación y gestión (#271, épica #268): suite node
 * SIN jsdom, transporte programado (patrón sesion.test.ts / artefactoA1.test.ts).
 * R15 declarado: CI en pausa (pre-activación #262) — la suite corre al volver
 * Actions.
 */

interface Programada {
  status: number;
  cuerpo: unknown;
}

function crearTransporte() {
  const llamadas: Array<{ ruta: string; init?: Record<string, unknown> }> = [];
  let cola: Programada[] = [];
  const transporte: TransporteSesion = async (ruta, init) => {
    llamadas.push({ ruta, init: init as Record<string, unknown> });
    const sig = cola.shift() ?? { status: 500, cuerpo: { success: false } };
    return {
      ok: sig.status >= 200 && sig.status < 300,
      status: sig.status,
      json: async () => sig.cuerpo,
    };
  };
  const programar = (respuestas: Programada[]) => {
    cola = respuestas.slice();
  };
  return { transporte, llamadas, programar };
}

function sesion(rol: string): EstadoSesion {
  return {
    tipo: 'sesion',
    usuario: { id: 'u1', email: 'gestor@ejemplo.ar', rol: rol as never, display_name: null },
  };
}

const SIN_SESION: EstadoSesion = { tipo: 'sin_sesion' };
const DEMO: EstadoSesion = { tipo: 'demo_sintetico', etiqueta: 'SINTETICO' };

const FICHA_PATRIMONIO = {
  activo_id: 'seed-patrimonio-capilla-achango',
  titulo: 'Capilla de Achango',
  tipo: 'patrimonio',
  proteccion_nivel: 'nacional_ley',
  proteccion_norma: 'Ley 24.790',
  conservacion_estado: 'regular',
  acceso_lat: -30.2894,
  acceso_lng: -69.1978,
  reglas_acceso: [{ regla: 'visitas guiadas', fuente: 'Municipio de Iglesia' }],
  sensible_status: 'sin_relevamiento',
  visibilidad: 'public',
};

const FUENTE = {
  key: 'ign_bahra',
  organismo: 'IGN',
  nombre: 'BAHRA parajes',
  url: 'https://www.ign.gob.ar',
  tipo: 'wfs',
  licencia: 'abierto',
  estado: 'disponible',
  cautela: 'geometría provisional',
};

const INGESTA = {
  id: 'i1',
  source_id: 'bahra-parajes-2026',
  fuente_key: 'ign_bahra',
  nodo_key: 'iglesia',
  capa_servicio: 'ign:bahra_paraje',
  fecha_acceso: '2026-10-30',
  fecha_corte: '2026',
  licencia: 'abierto',
  crs_origen: 'EPSG:4326',
  crs_normalizado: 'EPSG:4326',
  escala_precision: '1:250.000',
  external_id: null,
  transformaciones: null,
  estado: 'recibido',
};

const NUEVA_INGESTA: NuevaIngesta = {
  source_id: 'bahra-parajes-2026',
  fuente_key: 'ign_bahra',
  nodo_key: 'iglesia',
  capa_servicio: 'ign:bahra_paraje',
  fecha_acceso: '2026-10-30',
  fecha_corte: '2026',
  crs_origen: 'EPSG:4326',
  crs_normalizado: 'EPSG:4326',
  escala_precision: '1:250.000',
};

/* ---------------------------------------------------------------- */

describe('ART-R2 — matriz de componentes A3 (serie docs v0.1)', () => {
  it('6 componentes: lo que espera una decisión está en Gestión (WP-2.12)', () => {
    expect(COMPONENTES_A3.length).toBe(6);
    const practica = COMPONENTES_A3.find((c) => c.id === 'acreditar_practica');
    expect(practica?.estado).toBe('en_main'); // OP-R2 (#727, LIC-R3 #452): acreditar práctica SOLO admin
    const aviso = COMPONENTES_A3.find((c) => c.id === 'publicar_aviso');
    expect(aviso?.estado).toBe('en_main'); // OP-R4 (#728, DL-13): aviso del nodo SOLO admin
    const alcance = COMPONENTES_A3.find((c) => c.id === 'alcance_por_nodo');
    expect(alcance?.estado).toBe('propuesto'); // ◇ diseño lote-2 / #136
    const enMain = COMPONENTES_A3.filter((c) => c.estado === 'en_main').length;
    expect(enMain).toBe(5);
  });

  it('la matriz declarada cubre los 6 componentes × 5 columnas', () => {
    expect(Object.keys(MATRIZ_PERMISOS_A3).length).toBe(6);
    expect(MATRIZ_PERMISOS_A3.acreditar_practica.admin).toBe('administrar');
    expect(MATRIZ_PERMISOS_A3.acreditar_practica.visitante).toBeNull();
    expect(MATRIZ_PERMISOS_A3.publicar_aviso.admin).toBe('administrar');
    expect(MATRIZ_PERMISOS_A3.publicar_aviso.visitante).toBeNull();
    expect(MATRIZ_PERMISOS_A3.fuentes_ingestas.admin).toBe('administrar');
    expect(MATRIZ_PERMISOS_A3.fuentes_ingestas.moderador).toBe('leer');
    expect(MATRIZ_PERMISOS_A3.custodia_patrimonial.custodio_territorial).toBe('moderar');
  });
});

describe('ART-R2 — capacidades por sesión (gates efectivos)', () => {
  it('moderador: modera, NO publica ingestas, techo 100', () => {
    const caps = capacidadesA3(sesion('moderador'));
    expect(caps.puedeModerar).toBe(true);
    expect(caps.puedeAdministrarIngestas).toBe(false);
    expect(caps.techoReqsMin).toBe(100);
  });

  it("hallazgo 1: rol API 'admin' (no está en RolPlataforma) se normaliza a gestión plena", () => {
    const caps = capacidadesA3(sesion('admin'));
    expect(caps.puedeModerar).toBe(true);
    expect(caps.puedeAdministrarIngestas).toBe(true);
    expect(caps.techoReqsMin).toBe(500);
  });

  it('admin_nodo/admin_hitub de la tabla RBAC también gestionan', () => {
    expect(capacidadesA3(sesion('admin_nodo')).puedeAdministrarIngestas).toBe(true);
    expect(capacidadesA3(sesion('admin_hitub')).puedeModerar).toBe(true);
  });

  it('ciudadano: sin moderación (la API daría 403 real)', () => {
    const caps = capacidadesA3(sesion('ciudadano'));
    expect(caps.puedeModerar).toBe(false);
    expect(caps.puedeAdministrarIngestas).toBe(false);
  });

  it('synthetic y sin sesión: sin gestión — demo declarada (R15)', () => {
    expect(capacidadesA3(DEMO).esDemo).toBe(true);
    expect(capacidadesA3(DEMO).puedeModerar).toBe(false);
    expect(capacidadesA3(SIN_SESION).esVisitante).toBe(true);
    expect(capacidadesA3(SIN_SESION).techoReqsMin).toBe(RATE_LIMIT_VISITANTE);
  });

  it('permisoVisibleA3: moderador lee su columna; ciudadano cae a la de visitante', () => {
    const capsMod = capacidadesA3(sesion('moderador'));
    expect(permisoVisibleA3('custodia_patrimonial', capsMod)).toBe('moderar');
    const capsCiu = capacidadesA3(sesion('ciudadano'));
    expect(permisoVisibleA3('custodia_patrimonial', capsCiu)).toBe('leer');
    expect(permisoVisibleA3('fuentes_ingestas', capacidadesA3(sesion('admin')))).toBe('administrar');
  });
});

describe('ART-R2 — matrices de transiciones (espejo EXACTO de la API)', () => {
  it('ingestas: pipeline forward-only, publicado terminal', () => {
    expect(INGESTA_TRANSICIONES_A3.recibido).toEqual(['validado_tecnicamente']);
    expect(INGESTA_TRANSICIONES_A3.publicado).toEqual([]);
  });

});

describe('ART-R2 — validadores de pre-check (la API es la compuerta real)', () => {
  it('saltos válidos contra las matrices espejo', () => {
    expect(validarTransicionIngesta('recibido', 'validado_tecnicamente')).toBeNull();
    expect(validarTransicionIngesta('recibido', 'publicado')).not.toBeNull();
  });

});

describe('ART-R2 — custodia patrimonial (ADR-036)', () => {
  it('ficha pública SIN sensible/sensible_nota — jamás expuestos', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA3({ transporte: t.transporte, token: () => null });
    t.programar([{ status: 200, cuerpo: { success: true, data: FICHA_PATRIMONIO } }]);
    const ficha = await cliente.patrimonioFicha('seed-patrimonio-capilla-achango');
    expect(ficha.sensible_status).toBe('sin_relevamiento');
    expect(ficha.reglas_acceso[0].fuente).toBe('Municipio de Iglesia');
    // ADR-036: el tipo FichaPatrimonio NO tiene campos sensible/sensible_nota
    // — el parser los descarta por construcción.
    expect(Object.keys(ficha).includes('sensible_nota')).toBe(false);
    expect(Object.keys(ficha).includes('sensible')).toBe(false);
  });

  it('custodia: PATCH envía SOLO las claves presentes (Zod rechaza null explícito)', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA3({ transporte: t.transporte, token: () => 'jwt-mod' });
    t.programar([{ status: 200, cuerpo: { success: true, data: FICHA_PATRIMONIO } }]);
    await cliente.custodiarPatrimonio('seed-patrimonio-capilla-achango', {
      visibilidad: 'generalized',
      sensible_status: 'relevado_restringido',
      sensible_nota: 'relevamiento interno bajo custodia',
    });
    expect(t.llamadas[0].ruta).toBe('/api/patrimonio/seed-patrimonio-capilla-achango');
    expect(t.llamadas[0].init?.method).toBe('PATCH');
    expect(JSON.parse(t.llamadas[0].init?.body as string)).toEqual({
      visibilidad: 'generalized',
      sensible_status: 'relevado_restringido',
      sensible_nota: 'relevamiento interno bajo custodia',
    });
  });

  it('custodia de activo inexistente → no_encontrado (404 sin eco)', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA3({ transporte: t.transporte, token: () => 'jwt-mod' });
    t.programar([{ status: 404, cuerpo: { success: false, error: 'activo no encontrado' } }]);
    await expect(
      cliente.custodiarPatrimonio('a-inexistente', { visibilidad: 'restricted' })
    ).rejects.toMatchObject({ codigo: 'no_encontrado' });
  });
});

describe('ART-R2 — fuentes y pipeline de ingestas (#147/#200)', () => {
  it('catálogo público de fuentes con cautela', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA3({ transporte: t.transporte, token: () => null });
    t.programar([{ status: 200, cuerpo: { success: true, data: [FUENTE], count: 1 } }]);
    const fuentes = await cliente.fuentes();
    expect(fuentes[0].key).toBe('ign_bahra');
    expect(fuentes[0].cautela).toBe('geometría provisional');
    expect(t.llamadas[0].ruta).toBe('/api/fuentes');
  });

  it('hallazgo 2: la lectura SOLO publica ingestas publicadas (pipeline en curso no listable)', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA3({ transporte: t.transporte, token: () => 'jwt-admin' });
    t.programar([{ status: 200, cuerpo: { success: true, data: [{ ...INGESTA, estado: 'publicado' }], count: 1 } }]);
    const ingestas = await cliente.ingestasPublicadas('iglesia');
    expect(ingestas[0].estado).toBe('publicado');
    expect(t.llamadas[0].ruta).toBe('/api/ingestas?nodo=iglesia');
    // No existe superficie para listar recibido/validado_*: el panel nunca
    // simula una bandeja de pendientes (R15) — administra por id del POST.
  });

  it('crearIngesta (admin): 201 nace recibido · 200 idempotente · 404 fuente · 403 moderador', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA3({ transporte: t.transporte, token: () => 'jwt-admin' });
    t.programar([{ status: 201, cuerpo: { success: true, data: INGESTA } }]);
    const { ingesta, idempotente } = await cliente.crearIngesta(NUEVA_INGESTA);
    expect(ingesta.estado).toBe('recibido');
    expect(idempotente).toBe(false);
    expect(t.llamadas[0].ruta).toBe('/api/ingestas');
    expect(JSON.parse(t.llamadas[0].init?.body as string)).toEqual(NUEVA_INGESTA);

    t.programar([{ status: 200, cuerpo: { success: true, data: INGESTA, idempotente: true } }]);
    const re = await cliente.crearIngesta(NUEVA_INGESTA);
    expect(re.idempotente).toBe(true);

    t.programar([{ status: 404, cuerpo: { success: false, error: 'fuente no encontrada en el catálogo de procedencia' } }]);
    await expect(cliente.crearIngesta(NUEVA_INGESTA)).rejects.toMatchObject({ codigo: 'no_encontrado' });

    t.programar([{ status: 403, cuerpo: { success: false, error: 'rol insuficiente' } }]);
    await expect(cliente.crearIngesta(NUEVA_INGESTA)).rejects.toMatchObject({ codigo: 'permiso' });
  });

  it('avanzarIngesta (admin): pipeline forward-only con 403 real para moderador', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA3({ transporte: t.transporte, token: () => 'jwt-admin' });
    t.programar([
      { status: 200, cuerpo: { success: true, data: { ...INGESTA, estado: 'validado_tecnicamente' } } },
    ]);
    const ingesta = await cliente.avanzarIngesta('i1', 'validado_tecnicamente', 'WFS responde 200');
    expect(ingesta.estado).toBe('validado_tecnicamente');
    expect(t.llamadas[0].ruta).toBe('/api/ingestas/i1/estado');

    t.programar([
      { status: 400, cuerpo: { success: false, error: "transición inválida: 'recibido' → 'publicado' (pipeline de procedencia #147)" } },
    ]);
    await expect(cliente.avanzarIngesta('i1', 'publicado')).rejects.toMatchObject({ codigo: 'transicion' });

    t.programar([{ status: 403, cuerpo: { success: false, error: 'rol insuficiente' } }]);
    await expect(cliente.avanzarIngesta('i1', 'publicado')).rejects.toMatchObject({ codigo: 'permiso' });
  });
});

describe('ART-R2 — KPIs del nodo', () => {
  it('valor null != 0 (cobertura_geometrica honesta, R15)', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA3({ transporte: t.transporte, token: () => null });
    t.programar([
      {
        status: 200,
        cuerpo: {
          success: true,
          data: [
            { nodo_key: 'iglesia', kpi_key: 'cobertura_geometrica', valor: null, detalles: {}, computed_at: '2026-10-30T12:00:00.000Z' },
            { nodo_key: 'iglesia', kpi_key: 'subnodos_total', valor: 52, detalles: {}, computed_at: '2026-10-30T12:00:00.000Z' },
          ],
        },
      },
    ]);
    const kpis = await cliente.kpis('iglesia');
    expect(kpis[0].valor).toBeNull(); // null ≠ 0: sin métrica computada
    expect(kpis[1].valor).toBe(52);
    expect(t.llamadas[0].ruta).toBe('/api/nodos/iglesia/kpis');
  });
});

describe('ART-R2 — red caída (R5: jamás [])', () => {
  it('fallo de red → ErrorA3 no_disponible en cualquier superficie', async () => {
    const roto: TransporteSesion = async () => {
      throw new Error('red caída');
    };
    const cliente = crearClienteA3({ transporte: roto, token: () => 'jwt-mod' });
    await expect(cliente.fuentes()).rejects.toBeInstanceOf(ErrorA3);
    await expect(cliente.fuentes()).rejects.toMatchObject({ codigo: 'no_disponible' });
    await expect(cliente.crearIngesta(NUEVA_INGESTA)).rejects.toMatchObject({ codigo: 'no_disponible' });
    await expect(cliente.kpis('capital')).rejects.toMatchObject({ codigo: 'no_disponible' });
  });
});

