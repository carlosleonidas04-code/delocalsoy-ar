import { describe, it, expect } from 'vitest';
import {
  crearSesion,
  SesionError,
  CLAVE_TOKEN_SESION,
  RATE_LIMIT_POR_ROL,
  puedeEscribir,
  puedeModerar,
  puedePublicarIngestas,
  type TransporteSesion,
  type AlmacenSesion,
} from './sesion';

/**
 * ART-R0 (#269, epica #268): suite node SIN jsdom, dependencias inyectadas
 * (patron activosApi.test.ts del repo). R15 declarado: CI en pausa — la
 * suite corre al volver Actions (pre-activacion #262).
 */

interface Programada {
  status: number;
  cuerpo: unknown;
}

function crearEntorno() {
  const almacenMap = new Map<string, string>();
  const almacen: AlmacenSesion = {
    getItem: (clave: string) => almacenMap.get(clave) ?? null,
    setItem: (clave: string, valor: string) => {
      almacenMap.set(clave, valor);
    },
    removeItem: (clave: string) => {
      almacenMap.delete(clave);
    },
  };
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
  return { almacen, almacenMap, llamadas, transporte, programar };
}

const usuarioDemo = {
  id: 'usr-1',
  email: 'vecina@ejemplo.test',
  rol: 'ciudadano',
  display_name: 'Vecina',
};

describe('sesion ART-R0 — registro', () => {
  it('regresa el usuario ciudadano en 201 y no persiste nada', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.programar([{ status: 201, cuerpo: { success: true, data: usuarioDemo } }]);
    const u = await sesion.registrar('vecina@ejemplo.test', 'clave-segura');
    expect(u.rol).toBe('ciudadano');
    expect(u.email).toBe('vecina@ejemplo.test');
    expect(e.almacenMap.size).toBe(0);
    expect(e.llamadas[0].ruta).toBe('/api/auth/register');
  });

  it('omite display_name vacio (el Zod del API rechaza null explicito)', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.programar([{ status: 201, cuerpo: { success: true, data: usuarioDemo } }]);
    await sesion.registrar('vecina@ejemplo.test', 'clave-segura', '');
    const init = e.llamadas[0].init as { body: string };
    expect(JSON.parse(init.body).display_name).toBeUndefined();
  });

  it('409 -> SesionError email_existente', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.programar([{ status: 409, cuerpo: { success: false, error: 'el email ya esta registrado' } }]);
    await expect(sesion.registrar('x@y.test', 'clave')).rejects.toMatchObject({
      codigo: 'email_existente',
    });
  });
});

describe('sesion ART-R0 — login', () => {
  it('persiste SOLO el token (anti-PII: el email jamas al almacen)', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.programar([
      {
        status: 200,
        cuerpo: { success: true, data: { token: 'jwt-123', usuario: usuarioDemo } },
      },
    ]);
    const u = await sesion.iniciar('vecina@ejemplo.test', 'clave-segura');
    expect(u.rol).toBe('ciudadano');
    expect(e.almacenMap.get(CLAVE_TOKEN_SESION)).toBe('jwt-123');
    expect(e.almacenMap.size).toBe(1);
    expect(Array.from(e.almacenMap.keys()).every((k) => k.includes('email'))).toBe(false);
  });

  it('401 -> credenciales genericas (AUD-04: no delata registros) y sin token', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.programar([{ status: 401, cuerpo: { success: false, error: 'credenciales invalidas' } }]);
    await expect(sesion.iniciar('x@y.test', 'mal')).rejects.toMatchObject({
      codigo: 'credenciales',
    });
    expect(e.almacenMap.size).toBe(0);
  });

  it('fallo de red -> SesionError sin_conexion, y quienSoy guarda el pase', async () => {
    const roto: TransporteSesion = async () => {
      throw new Error('red caida');
    };
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: roto, almacen: e.almacen });
    await expect(sesion.iniciar('x@y.test', 'mal')).rejects.toMatchObject({ codigo: 'sin_conexion' });
    e.almacen.setItem(CLAVE_TOKEN_SESION, 'pase');
    await expect(sesion.quienSoy()).rejects.toMatchObject({ codigo: 'sin_conexion' });
    expect(sesion.tokenActual()).toBe('pase');
  });
});

describe('sesion ART-R0 — identidad y logout', () => {
  it('quienSoy envia Bearer y devuelve sesion con usuario', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.almacenMap.set(CLAVE_TOKEN_SESION, 'jwt-123');
    e.programar([{ status: 200, cuerpo: { success: true, data: usuarioDemo } }]);
    const estado = await sesion.quienSoy();
    expect(estado.tipo).toBe('sesion');
    const init = e.llamadas[0].init as { headers: Record<string, string> };
    expect(init.headers.Authorization).toBe('Bearer jwt-123');
  });

  it('401 en /me limpia el token vencido y queda sin_sesion', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.almacenMap.set(CLAVE_TOKEN_SESION, 'jwt-vencido');
    e.programar([{ status: 401, cuerpo: { success: false, error: 'sesion invalida' } }]);
    const estado = await sesion.quienSoy();
    expect(estado.tipo).toBe('sin_sesion');
    expect(e.almacenMap.has(CLAVE_TOKEN_SESION)).toBe(false);
  });

  it.each([429, 500, 503])('un %i en /me no cierra la sesión: avisa y guarda el pase', async (status) => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.almacenMap.set(CLAVE_TOKEN_SESION, 'jwt-123');
    e.programar([
      { status, cuerpo: { success: false, error: 'x' } },
      { status: 200, cuerpo: { success: true, data: usuarioDemo } },
    ]);
    await expect(sesion.quienSoy()).rejects.toBeInstanceOf(SesionError);
    expect(sesion.tokenActual()).toBe('jwt-123');
    expect((await sesion.quienSoy()).tipo).toBe('sesion');
  });

  it.each([200, 401, 500, 'red'] as const)('si se cerró la sesión mientras /me contestaba (%s), no vuelve a abrirse', async (como) => {
    const e = crearEntorno();
    e.almacenMap.set(CLAVE_TOKEN_SESION, 'jwt-viejo');
    const transporte: TransporteSesion = async (ruta) => {
      if (ruta.endsWith('/me')) sesion.cerrarSesion();
      if (como === 'red') throw new Error('red caida');
      return { ok: como === 200, status: como, json: async () => ({ success: como === 200, data: usuarioDemo }) };
    };
    const sesion = crearSesion({ transporte, almacen: e.almacen });
    expect(await sesion.quienSoy()).toEqual({ tipo: 'sin_sesion' });
  });

  it('si entró otra cuenta mientras /me contestaba, el 401 del pase viejo no borra el nuevo', async () => {
    const e = crearEntorno();
    e.almacenMap.set(CLAVE_TOKEN_SESION, 'jwt-viejo');
    const pases: string[] = [];
    const transporte: TransporteSesion = async (_ruta, init) => {
      pases.push(init!.headers!.Authorization);
      if (pases.length > 1) return { ok: true, status: 200, json: async () => ({ success: true, data: usuarioDemo }) };
      e.almacenMap.set(CLAVE_TOKEN_SESION, 'jwt-nuevo');
      return { ok: false, status: 401, json: async () => ({ success: false }) };
    };
    const sesion = crearSesion({ transporte, almacen: e.almacen });
    expect((await sesion.quienSoy()).tipo).toBe('sesion');
    expect(pases).toEqual(['Bearer jwt-viejo', 'Bearer jwt-nuevo']);
    expect(sesion.tokenActual()).toBe('jwt-nuevo');
  });

  it('cerrarSesion borra el token', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.almacenMap.set(CLAVE_TOKEN_SESION, 'jwt-123');
    sesion.cerrarSesion();
    expect(e.almacenMap.size).toBe(0);
  });
});

describe('sesion ART-R0 — degradacion honesta a synthetic', () => {
  it('modo synthetic: estado demo_sintetico, sin transporte y sin token', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen, modo: 'synthetic' });
    const estado = await sesion.quienSoy();
    expect(estado).toEqual({ tipo: 'demo_sintetico', etiqueta: 'SINTETICO' });
    expect(e.llamadas.length).toBe(0);
    expect(sesion.tokenActual()).toBeNull();
  });
});

describe('sesion ART-R0 — gates de competencias (docs/artefactos/ v0.1)', () => {
  it('puedeEscribir exige sesion real; synthetic es demo', () => {
    expect(puedeEscribir({ tipo: 'sesion', usuario: { id: '1', email: 'a@b.test', rol: 'ciudadano', display_name: null } })).toBe(true);
    expect(puedeEscribir({ tipo: 'sin_sesion' })).toBe(false);
    expect(puedeEscribir({ tipo: 'demo_sintetico', etiqueta: 'SINTETICO' })).toBe(false);
  });

  it('puedeModerar y puedePublicarIngestas siguen la matriz A3', () => {
    expect(puedeModerar('moderador')).toBe(true);
    expect(puedeModerar('admin_nodo')).toBe(true);
    expect(puedeModerar('ciudadano')).toBe(false);
    expect(puedePublicarIngestas('admin_nodo')).toBe(true);
    expect(puedePublicarIngestas('moderador')).toBe(false);
  });

  it('tabla RBAC real como microcopy (10/100/500)', () => {
    expect(RATE_LIMIT_POR_ROL.ciudadano).toBe(10);
    expect(RATE_LIMIT_POR_ROL.moderador).toBe(100);
    expect(RATE_LIMIT_POR_ROL.auditor).toBe(500);
  });
});

describe('sesion AR1 — registro visitante (#400, épica #399)', () => {
  const visitanteDemo = {
    id: 'usr-vis-1',
    email: 'visitante@ejemplo.test',
    rol: 'visitante',
    display_name: 'Turista Valle',
    transito_subnodo_key: 'sj_iglesia_barreal',
  };

  it('POST /register-visitante con consentimiento: 201 devuelve el rol visitante real', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.programar([{ status: 201, cuerpo: { success: true, data: visitanteDemo } }]);
    const u = await sesion.registrarVisitante(
      'visitante@ejemplo.test',
      'clave-segura',
      'Turista Valle',
      'sj_iglesia_barreal',
      true
    );
    expect(u.rol).toBe('visitante');
    expect(u.transito_subnodo_key).toBe('sj_iglesia_barreal');
    expect(e.llamadas[0].ruta).toBe('/api/auth/register-visitante');
    const init = e.llamadas[0].init as { body: string };
    const cuerpo = JSON.parse(init.body) as Record<string, unknown>;
    expect(cuerpo.consentimiento).toEqual({ contacto_email: true });
    expect(cuerpo.subnodo_transito_key).toBe('sj_iglesia_barreal');
    // el registro no persiste token: hay que iniciar sesión (honesto).
    expect(e.almacenMap.size).toBe(0);
  });

  it('SIN consentimiento → SesionError datos ANTES de llamar a la API (ADR-027)', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    await expect(
      sesion.registrarVisitante('visitante@ejemplo.test', 'clave-segura', 'Turista', 'sj_iglesia_barreal', false)
    ).rejects.toMatchObject({ codigo: 'datos' });
    expect(e.llamadas.length).toBe(0);
  });

  it('409 → SesionError email_existente', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.programar([{ status: 409, cuerpo: { success: false, error: 'el email ya está registrado' } }]);
    await expect(
      sesion.registrarVisitante('x@y.test', 'clave-segura', 'Turista', 'sj_iglesia_barreal', true)
    ).rejects.toMatchObject({ codigo: 'email_existente' });
  });

  it('techo de la cuenta ligera: RATE_LIMIT_POR_ROL.visitante = 10 (AR1)', () => {
    expect(RATE_LIMIT_POR_ROL.visitante).toBe(10);
  });
});

describe('sesion PIZ-R7 — practica_acreditada (#550, épica #543)', () => {
  it('quienSoy mapea practica_acreditada y su timestamp desde /me (LIC-R3, EV-105)', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.almacenMap.set(CLAVE_TOKEN_SESION, "jwt-123");
    e.programar([{ status: 200, cuerpo: { success: true, data: { ...usuarioDemo, practica_acreditada: true, practica_acreditada_en: "2026-11-11T12:00:00.000Z" } } }]);
    const estado = await sesion.quienSoy();
    expect(estado.tipo).toBe('sesion');
    if (estado.tipo !== 'sesion') return;
    expect(estado.usuario.practica_acreditada).toBe(true);
    expect(estado.usuario.practica_acreditada_en).toBe("2026-11-11T12:00:00.000Z");
  });

  it('el login no expone practica_acreditada: el mapeo queda «sin dato» (null), jamás false simulada (R15)', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.programar([{ status: 200, cuerpo: { success: true, data: { token: "jwt-9", usuario: usuarioDemo } } }]);
    const u = await sesion.iniciar('vecina@ejemplo.test', 'clave-segura');
    expect(u.practica_acreditada).toBeNull();
    expect(u.practica_acreditada_en).toBeNull();
  });

  it('practica_acreditada: false llega real desde /me y se mapea sin fondo (atributo declarado, R15)', async () => {
    const e = crearEntorno();
    const sesion = crearSesion({ transporte: e.transporte, almacen: e.almacen });
    e.almacenMap.set(CLAVE_TOKEN_SESION, "jwt-123");
    e.programar([{ status: 200, cuerpo: { success: true, data: { ...usuarioDemo, practica_acreditada: false } } }]);
    const estado = await sesion.quienSoy();
    if (estado.tipo !== 'sesion') throw new Error('estado inesperado');
    expect(estado.usuario.practica_acreditada).toBe(false);
  });
});
