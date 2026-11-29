// REF-R10b (#669, épica REF #633): suite node SIN jsdom de la lógica pura del
// formulario de relevamiento (patrón artefactoA1.test.ts: transporte
// programado). R15 declarado: la suite corre en el CI de cada PR.

import { describe, it, expect } from 'vitest';
import {
  FRASE_NO_LO_SE,
  TIPOS_EVIDENCIA_RELEVAMIENTO,
  armaPayloadRelevamiento,
  estadoFormularioSegunSesion,
  fechaFutura,
  hoyISO,
  mensajeDeEnvioRelevamiento,
  textoExitoRelevamiento,
  validarPasoFormulario,
  type DatosRelevamientoFormulario,
} from './relevamientoFormulario';
import { crearClienteA1, ErrorA1 } from './artefactoA1';
import type { EstadoSesion, TransporteSesion } from './sesion';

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
  return { llamadas, transporte, programar };
}

function datosOk(): DatosRelevamientoFormulario {
  return {
    tramoId: 'sw-capital-0001',
    tramoLat: -31.5368,
    tramoLng: -68.5271,
    fecha: '2026-11-28',
    categoria: 'vereda',
    descripcion: 'Relevamiento del tramo de la calle Avendaño',
    metodo: 'Recorrido a pie con planilla del protocolo',
    funcional: 'Vereda transitable con pendiente leve hacia el oeste',
    seguridad: 'Falta iluminación en el tramo frente al polideportivo',
    confort: 'Sin bancos ni sombra en todo el tramo relevado',
    destino: 'Conecta la escuela con la parada de colectivo',
    evidenciaTipo: 'observacion_campo',
    evidenciaDescripcion: 'Observación de campo del 28 de noviembre con planilla completa',
    evidenciaUrl: '',
  };
}

const HOY = '2026-11-29';

function reporteSimulado() {
  return {
    id: 'rep-1',
    categoria: 'vereda',
    descripcion: 'Relevamiento del tramo de la calle Avendaño',
    estado: 'received',
    lat: -31.5368,
    lng: -68.5271,
    created_at: '2026-11-29T12:00:00.000Z',
    is_synthetic: false,
  };
}

describe('REF-R10b — sesión y sello (PIZ-R7)', () => {
  it('mapea los 4 estados del formulario sin inventar datos', () => {
    const sin: EstadoSesion = { tipo: 'sin_sesion' };
    const demo: EstadoSesion = { tipo: 'demo_sintetico', etiqueta: 'SINTETICO' };
    const conSello: EstadoSesion = {
      tipo: 'sesion',
      usuario: { id: 'u1', email: 'a@b.test', rol: 'ciudadano', display_name: null, practica_acreditada: true },
    };
    const sinSello: EstadoSesion = {
      tipo: 'sesion',
      usuario: { id: 'u2', email: 'b@b.test', rol: 'ciudadano', display_name: null, practica_acreditada: false },
    };
    const sinDato: EstadoSesion = {
      tipo: 'sesion',
      usuario: { id: 'u3', email: 'c@b.test', rol: 'ciudadano', display_name: null, practica_acreditada: null },
    };
    expect(estadoFormularioSegunSesion(sin)).toBe('sin_sesion');
    expect(estadoFormularioSegunSesion(demo)).toBe('sin_sesion');
    expect(estadoFormularioSegunSesion(conSello)).toBe('con_sello');
    expect(estadoFormularioSegunSesion(sinSello)).toBe('sin_sello');
    expect(estadoFormularioSegunSesion(sinDato)).toBe('sin_dato');
  });
});

describe('REF-R10b — fecha y validación por paso', () => {
  it('la fecha futura se bloquea; la pasada y la de hoy pasan', () => {
    expect(fechaFutura('2026-11-28', HOY)).toBe(false);
    expect(fechaFutura(HOY, HOY)).toBe(false);
    expect(fechaFutura('2026-11-30', HOY)).toBe(true);
    expect(fechaFutura('', HOY)).toBe(false);
    expect(hoyISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('paso 1: tramo y fecha obligatorios, tramo sin punto se bloquea honesto', () => {
    const sinTramo = { ...datosOk(), tramoId: '' };
    expect(validarPasoFormulario(1, sinTramo, HOY).join(' ')).toContain('Elegí el tramo');
    const sinPunto = { ...datosOk(), tramoLat: null, tramoLng: null };
    expect(validarPasoFormulario(1, sinPunto, HOY).join(' ')).toContain('no se simulan');
    const futura = { ...datosOk(), fecha: '2026-12-01' };
    expect(validarPasoFormulario(1, futura, HOY).join(' ')).toContain('no puede ser futura');
    expect(validarPasoFormulario(1, datosOk(), HOY)).toEqual([]);
  });

  it('paso 2: las 4 dimensiones son texto; «No lo sé» es declaración válida', () => {
    const corto = { ...datosOk(), funcional: 'corto' };
    expect(validarPasoFormulario(2, corto, HOY).join(' ')).toContain('Funcional');
    const noLoSe = { ...datosOk(), seguridad: FRASE_NO_LO_SE };
    expect(validarPasoFormulario(2, noLoSe, HOY)).toEqual([]);
    const vacio = { ...datosOk(), destino: '' };
    expect(validarPasoFormulario(2, vacio, HOY).join(' ')).toContain('Destinos');
  });

  it('paso 3: evidencia obligatoria y URL http(s) si viene', () => {
    const sinTipo = { ...datosOk(), evidenciaTipo: '' };
    expect(validarPasoFormulario(3, sinTipo, HOY).join(' ')).toContain('tipo de evidencia');
    const urlMala = { ...datosOk(), evidenciaUrl: 'ftp://ejemplo.ar/foto' };
    expect(validarPasoFormulario(3, urlMala, HOY).join(' ')).toContain('http:// o https://');
    const conUrl = { ...datosOk(), evidenciaUrl: 'https://ejemplo.ar/foto.jpg' };
    expect(validarPasoFormulario(3, conUrl, HOY)).toEqual([]);
  });
});

describe('REF-R10b — payload exacto del canal acreditado', () => {
  it('arma el frame relevamiento (version v1.0, 4 dimensiones, evidencia)', () => {
    const payload = armaPayloadRelevamiento('capital', datosOk());
    expect(payload.nodo_key).toBe('capital');
    expect(payload.relevamiento.version).toBe('v1.0');
    expect(payload.relevamiento.feature_id).toBe('sw-capital-0001');
    expect(payload.relevamiento.fecha_relevamiento).toBe('2026-11-28');
    expect(Object.keys(payload.relevamiento.dimensiones).sort()).toEqual(['confort', 'destino', 'funcional', 'seguridad']);
    expect(payload.relevamiento.evidencia.evidence_type).toBe('observacion_campo');
    expect(payload.relevamiento.evidencia.reference_url).toBeUndefined();
    const conUrl = armaPayloadRelevamiento('capital', { ...datosOk(), evidenciaUrl: 'https://ejemplo.ar/foto.jpg' });
    expect(conUrl.relevamiento.evidencia.reference_url).toBe('https://ejemplo.ar/foto.jpg');
  });

  it('«No lo sé» viaja como texto explícito, nunca como «No»', () => {
    const payload = armaPayloadRelevamiento('capital', { ...datosOk(), confort: FRASE_NO_LO_SE });
    expect(payload.relevamiento.dimensiones.confort).toBe(FRASE_NO_LO_SE);
    expect(payload.relevamiento.dimensiones.confort.startsWith('No lo sé')).toBe(true);
    expect(payload.relevamiento.dimensiones.confort).not.toBe('No');
  });

  it('los 3 tipos de evidencia del contrato están en el selector', () => {
    expect(TIPOS_EVIDENCIA_RELEVAMIENTO.map((t) => t.valor)).toEqual(['fotografia_tramo', 'observacion_campo', 'documento_publico']);
  });
});

describe('REF-R10b — envío por el cliente real (compuerta DL-7)', () => {
  it('el POST viaja con la clave relevamiento y el frame exacto (201)', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA1({ transporte: t.transporte, token: () => 'token-falso' });
    t.programar([{ status: 201, cuerpo: { success: true, data: reporteSimulado() } }]);
    const alta = await cliente.crearReporte(armaPayloadRelevamiento('capital', datosOk()));
    expect(alta.idempotente).toBe(false);
    expect(t.llamadas[0]?.ruta).toContain('/api/reportes');
    const cuerpo = JSON.parse(String(t.llamadas[0]?.init?.body)) as Record<string, unknown>;
    const frame = cuerpo.relevamiento as Record<string, unknown>;
    expect(frame.version).toBe('v1.0');
    expect(frame.feature_id).toBe('sw-capital-0001');
    const dimensiones = frame.dimensiones as Record<string, unknown>;
    expect(Object.keys(dimensiones).sort()).toEqual(['confort', 'destino', 'funcional', 'seguridad']);
    const evidencia = frame.evidencia as Record<string, unknown>;
    expect(evidencia.evidence_type).toBe('observacion_campo');
    expect(evidencia.reference_url).toBeUndefined();
  });

  it('403 sin sello → error honesto con SU código y SU mensaje', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA1({ transporte: t.transporte, token: () => 'token-falso' });
    t.programar([{
      status: 403,
      cuerpo: {
        success: false,
        error: 'el relevamiento de tramos lo ejecuta un practicante acreditado (LIC-03, Opción B — sello practica.acreditada)',
      },
    }]);
    let atrapado: unknown = null;
    try {
      await cliente.crearReporte(armaPayloadRelevamiento('capital', datosOk()));
    } catch (e) {
      atrapado = e;
    }
    expect(atrapado).toBeInstanceOf(ErrorA1);
    expect((atrapado as ErrorA1).codigo).toBe('sin_sello');
    expect(mensajeDeEnvioRelevamiento(atrapado)).toContain('práctica acreditada');
  });

  it('200 idempotente → mensaje honesto de duplicado (tramo + fecha)', async () => {
    const t = crearTransporte();
    const cliente = crearClienteA1({ transporte: t.transporte, token: () => 'token-falso' });
    t.programar([{ status: 200, cuerpo: { success: true, idempotente: true, data: reporteSimulado() } }]);
    const alta = await cliente.crearReporte(armaPayloadRelevamiento('capital', datosOk()));
    expect(alta.idempotente).toBe(true);
    expect(textoExitoRelevamiento(true)).toContain('ya estaba registrado');
    expect(textoExitoRelevamiento(false)).toContain('received');
  });
});