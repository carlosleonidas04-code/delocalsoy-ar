import { describe, it, expect } from 'vitest';
import {
  crearClienteMiCuenta,
  ErrorMiCuenta,
  perfilDeCuenta,
  PERFILES_CUENTA,
  NODOS,
  type TransporteMiCuenta,
  ETIQUETAS_NODO_CUENTA,} from './miCuenta';
import type { UsuarioSesion } from './sesion';
import { NODOS_NAV_ITEMS } from './nodosSubnodosCatalog';

/**
 * ARTEFACTOS-ROLES AR1 (#400, épica #399): suite node SIN jsdom con
 * dependencias inyectadas (patrón sesion.test.ts / activosApi.test.ts
 * del repo). R15: el cliente consume las superficies REALES de la API
 * (main @ 512c3686) — nada se simula del lado de los shapes.
 */

interface Programada {
  status: number;
  cuerpo: unknown;
}

function crearEntorno() {
  const llamadas: Array<{ ruta: string; init?: Record<string, unknown> }> = [];
  let cola: Programada[] = [];
  let tokenFijo: string | null = null;
  const transporte: TransporteMiCuenta = async (ruta, init) => {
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
  const token = () => tokenFijo;
  return { llamadas, transporte, programar, setToken: (t: string | null) => (tokenFijo = t), token };
}

function usuario(over: Partial<UsuarioSesion> = {}): UsuarioSesion {
  return { id: 'usr-1', email: 'a@b.test', rol: 'ciudadano', display_name: null, ...over };
}

describe('miCuenta AR1 — perfilDeCuenta (atributo, NO rol)', () => {
  it('ciudadano sin residencia declarada → perfil ciudadano', () => {
    expect(perfilDeCuenta(usuario())).toBe('ciudadano');
  });

  it('ciudadano CON residencia declarada → perfil vecino (atributo derivado, decisión DH)', () => {
    expect(perfilDeCuenta(usuario({ residencia_subnodo_key: 'sj_iglesia_barreal' }))).toBe('vecino');
  });

  it('rol visitante → perfil visitante (solo lectura v0.2), aun con tránsito declarado', () => {
    expect(perfilDeCuenta(usuario({ rol: 'visitante', transito_subnodo_key: 'sj_iglesia_barreal' }))).toBe('visitante');
  });
});

describe('miCuenta AR1 — PERFILES_CUENTA y NODOS como microcopy', () => {
  it('los 3 perfiles están documentados sin solaparse', () => {
    const perfiles = PERFILES_CUENTA.map((p) => p.perfil);
    expect(perfiles.sort()).toEqual(['ciudadano', 'vecino', 'visitante']);
    for (const p of PERFILES_CUENTA) {
      expect(p.etiqueta.length).toBeGreaterThan(0);
      expect(p.detalle.length).toBeGreaterThan(0);
    }
  });

  it('NODOS espeja el vocabulario real del repo: los 19 departamentos (expansión #1014)', () => {
    expect(NODOS).toEqual([
      'capital',
      'caucete',
      'iglesia',
      'albardon',
      'angaco',
      'calingasta',
      'chimbas',
      'jachal',
      'nueve_de_julio',
      'pocito',
      'rawson',
      'rivadavia',
      'san_martin',
      'santa_lucia',
      'sarmiento',
      'ullum',
      'veinticinco_de_mayo',
      'valle_fertil',
      'zonda',
    ]);
  });

  it('ETIQUETAS_NODO_CUENTA cubre los 19 nodos con etiqueta «Nodo …» no vacía (OP-R1)', () => {
    expect(Object.keys(ETIQUETAS_NODO_CUENTA).length).toBe(19);
    for (const n of NODOS) {
      expect(ETIQUETAS_NODO_CUENTA[n].length).toBeGreaterThan(0);
      expect(ETIQUETAS_NODO_CUENTA[n].startsWith('Nodo ')).toBe(true);
    }
  });

  it('ETIQUETAS_NODO_CUENTA se deriva del catálogo de navegación, con la excepción ratificada por la DH (hallazgo 10)', () => {
    expect(NODOS_NAV_ITEMS.length).toBe(19);
    // Excepción ratificada por la DH (18-dic-2026): la etiqueta de cuenta de
    // Calingasta NO toma el label del catálogo («Valle de Calingasta»).
    const excepciones: Partial<Record<(typeof NODOS)[number], string>> = { calingasta: 'Nodo Calingasta' };
    for (const item of NODOS_NAV_ITEMS) {
      expect(NODOS).toContain(item.slug);
      expect(ETIQUETAS_NODO_CUENTA[item.slug]).toBe(excepciones[item.slug] ?? `Nodo ${item.label}`);
    }
  });

  it('excepción DH: Calingasta mantiene «Nodo Calingasta» aunque el catálogo diga «Valle de Calingasta»', () => {
    expect(ETIQUETAS_NODO_CUENTA.calingasta).toBe('Nodo Calingasta');
  });
});

describe('miCuenta AR1 — declararResidencia (PUT /api/me/residencia)', () => {
  it('envía Bearer token y el subnodo declarado; 200 devuelve el atributo', async () => {
    const e = crearEntorno();
    e.setToken('jwt-123');
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    e.programar([
      {
        status: 200,
        cuerpo: {
          success: true,
          data: { residencia_subnodo_key: 'sj_iglesia_barreal', residencia_declarada_en: '2026-11-06T14:00:00.000Z' },
        },
      },
    ]);
    const r = await cliente.declararResidencia('sj_iglesia_barreal');
    expect(r.residencia_subnodo_key).toBe('sj_iglesia_barreal');
    expect(e.llamadas[0].ruta).toBe('/api/me/residencia');
    const init = e.llamadas[0].init as { method: string; body: string; headers: Record<string, string> };
    expect(init.method).toBe('PUT');
    expect(init.headers.Authorization).toBe('Bearer jwt-123');
    expect(JSON.parse(init.body)).toEqual({ subnodo_key: 'sj_iglesia_barreal' });
  });

  it('sin token → ErrorMiCuenta credenciales ANTES de llamar a la API', async () => {
    const e = crearEntorno();
    e.setToken(null);
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    await expect(cliente.declararResidencia('sj_iglesia_barreal')).rejects.toMatchObject({
      codigo: 'credenciales',
    });
    expect(e.llamadas.length).toBe(0);
  });

  it('400 (subnodo inexistente) → ErrorMiCuenta datos con el mensaje de la API', async () => {
    const e = crearEntorno();
    e.setToken('jwt-123');
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    e.programar([
      { status: 400, cuerpo: { success: false, error: 'el subnodo declarado no existe en el vocabulario del nodo' } },
    ]);
    await expect(cliente.declararResidencia('no_existe')).rejects.toMatchObject({ codigo: 'datos' });
  });

  it('403 (visitante) → ErrorMiCuenta rol — la API es la compuerta', async () => {
    const e = crearEntorno();
    e.setToken('jwt-visita');
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    e.programar([{ status: 403, cuerpo: { success: false, error: 'requiere rol: ciudadano|moderador|admin' } }]);
    await expect(cliente.declararResidencia('sj_iglesia_barreal')).rejects.toMatchObject({ codigo: 'rol' });
  });

  it('fallo de red → ErrorMiCuenta no_disponible', async () => {
    const roto: TransporteMiCuenta = async () => {
      throw new Error('red caida');
    };
    const e = crearEntorno();
    e.setToken('jwt-123');
    const cliente = crearClienteMiCuenta({ transporte: roto, token: e.token });
    await expect(cliente.declararResidencia('sj_iglesia_barreal')).rejects.toBeInstanceOf(ErrorMiCuenta);
  });
});

describe('miCuenta AR1 — lectura del vocabulario y tablero', () => {
  it('subnodos: GET público del nodo y mapping key/label/type', async () => {
    const e = crearEntorno();
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    e.programar([
      {
        status: 200,
        cuerpo: {
          success: true,
          count: 2,
          data: [
            { key: 'sj_iglesia_barreal', label: 'Barreal', type: 'district' },
            { key: 'sj_iglesia_p_albardón', label: 'Albardón', type: 'paraje' },
          ],
        },
      },
    ]);
    const subs = await cliente.subnodos('iglesia');
    expect(e.llamadas[0].ruta).toBe('/api/nodos/iglesia/subnodos');
    expect(subs).toEqual([
      { key: 'sj_iglesia_barreal', label: 'Barreal', type: 'district' },
      { key: 'sj_iglesia_p_albardón', label: 'Albardón', type: 'paraje' },
    ]);
  });

  it('subnodos 404 (nodo inexistente) → ErrorMiCuenta no_disponible', async () => {
    const e = crearEntorno();
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    e.programar([{ status: 404, cuerpo: { success: false, error: 'Nodo no encontrado' } }]);
    await expect(cliente.subnodos('caucete')).rejects.toMatchObject({ codigo: 'no_disponible' });
  });

  it('tableroPedidos: GET público ?nodo= y shape del tablero DPV (VIG-012)', async () => {
    const e = crearEntorno();
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    e.programar([
      {
        status: 200,
        cuerpo: {
          success: true,
          count: 0,
          data: {
            esperados_documento: 15,
            presentados: 0,
            respondidos: 0,
            respondidos_en_plazo: 0,
            respondidos_tardio: 0,
            sin_respuesta: 0,
            en_espera: 0,
            fecha_corte: '2026-11-06',
            cobertura: '0 de 15 presentados · 0 respondidos (corte 2026-11-06)',
            fuente: 'documento vecinal interno (procedencia declarada, sin firmantes — ADR-027)',
            pedidos: [],
          },
        },
      },
    ]);
    const tablero = await cliente.tableroPedidos('iglesia');
    expect(e.llamadas[0].ruta).toBe('/api/pedidos?nodo=iglesia');
    expect(tablero.esperados_documento).toBe(15);
    expect(tablero.cobertura).toContain('0 de 15');
    expect(tablero.fecha_corte).toBe('2026-11-06');
  });
});

describe('miCuenta Tableros 5/5b — exportarDatos (GET /api/me/export, Ley 25.326)', () => {
  it('sin token NO llama a la API y rechaza del lado del cliente', async () => {
    const e = crearEntorno();
    e.setToken(null);
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    await expect(cliente.exportarDatos()).rejects.toMatchObject({ codigo: 'credenciales' });
    expect(e.llamadas).toHaveLength(0);
  });

  it('envía Bearer token; 200 devuelve la cuenta y los sellos parseados', async () => {
    const e = crearEntorno();
    e.setToken('jwt-exp-1');
    e.programar([
      {
        status: 200,
        cuerpo: {
          success: true,
          data: {
            cuenta: {
              id: 'usr-1',
              email: 'a@b.test',
              rol: 'ciudadano',
              display_name: null,
              created_at: '2026-11-01T00:00:00.000Z',
              residencia_subnodo_key: null,
              residencia_declarada_en: null,
              transito_subnodo_key: null,
              practica_acreditada: true,
              practica_acreditada_en: '2026-12-02T00:00:00.000Z',
              session_epoch: 2,
            },
            sellos: [
              { type: 'residencia.declarada', payload: { subnodo_key: 'sj_caucete_centro' }, occurred_at: '2026-11-06T00:00:00.000Z' },
            ],
          },
          meta: { derecho: 'ARCO acceso (Ley 25.326)', alcance: 'datos propios — jamás terceros' },
        },
      },
    ]);
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    const datos = await cliente.exportarDatos();
    expect(e.llamadas[0].ruta).toBe('/api/me/export');
    expect((e.llamadas[0].init as Record<string, unknown>).headers).toEqual({
      Authorization: 'Bearer jwt-exp-1',
    });
    expect(datos.cuenta.id).toBe('usr-1');
    expect(datos.cuenta.practica_acreditada).toBe(true);
    expect(datos.cuenta.session_epoch).toBe(2);
    expect(datos.sellos).toHaveLength(1);
    expect(datos.sellos[0].type).toBe('residencia.declarada');
  });

  it('401 → credenciales con mensaje claro; 429 → no_disponible', async () => {
    const e = crearEntorno();
    e.setToken('jwt-viejo');
    e.programar([{ status: 401, cuerpo: { success: false, error: 'sesión inválida: el usuario no existe' } }]);
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    await expect(cliente.exportarDatos()).rejects.toMatchObject({ codigo: 'credenciales' });

    e.setToken('jwt-2');
    e.programar([{ status: 429, cuerpo: { success: false } }]);
    await expect(cliente.exportarDatos()).rejects.toMatchObject({ codigo: 'no_disponible' });
  });

  it('no-eco: ningún mensaje de error contiene el email ni el token', async () => {
    const e = crearEntorno();
    e.setToken('jwt-secreto-123');
    e.programar([{ status: 500, cuerpo: { success: false } }]);
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    try {
      await cliente.exportarDatos();
      expect.unreachable('debía rechazar');
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : '';
      expect(mensaje).not.toContain('jwt-secreto-123');
      expect(mensaje).not.toContain('@');
    }
  });
});

describe('miCuenta Tableros 5/5b — revocarSesiones (POST /api/me/logout-all, Ley 25.326)', () => {
  it('sin token NO llama a la API y rechaza del lado del cliente', async () => {
    const e = crearEntorno();
    e.setToken(null);
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    await expect(cliente.revocarSesiones()).rejects.toMatchObject({ codigo: 'credenciales' });
    expect(e.llamadas).toHaveLength(0);
  });

  it('envía POST con Bearer; 200 devuelve el epoch nuevo', async () => {
    const e = crearEntorno();
    e.setToken('jwt-vigente');
    e.programar([
      {
        status: 200,
        cuerpo: {
          success: true,
          data: { session_epoch: 3 },
          meta: { efecto: 'todo JWT emitido antes de este momento queda inválido (401)' },
        },
      },
    ]);
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    const r = await cliente.revocarSesiones();
    expect(e.llamadas[0].ruta).toBe('/api/me/logout-all');
    expect((e.llamadas[0].init as Record<string, unknown>).method).toBe('POST');
    expect(r.session_epoch).toBe(3);
  });

  it('401 (sesión ya revocada o sin epoch) → credenciales con mensaje de re-ingreso', async () => {
    const e = crearEntorno();
    e.setToken('jwt-viejo');
    e.programar([{ status: 401, cuerpo: { success: false, error: 'sesión revocada: volvé a iniciar sesión' } }]);
    const cliente = crearClienteMiCuenta({ transporte: e.transporte, token: e.token });
    await expect(cliente.revocarSesiones()).rejects.toMatchObject({ codigo: 'credenciales' });
  });
});
