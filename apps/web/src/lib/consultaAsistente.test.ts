import { readFileSync } from 'node:fs';
// Fase 4 (#967) — consultas al asistente con persona responsable (M8-S3,
// ADR-079). Prueba pura con transporte falso (sin red ni DOM): contrato real
// del servidor, normalización defensiva (respuesta sin cita NO se muestra como
// respuesta), abstención visible y responsable, anti-eco y lenguaje de vecino.

import { describe, expect, it } from 'vitest';
import {
  ErrorConsulta,
  enlaceSeguro,
  enviarConsulta,
  normalizarCatalogo,
  normalizarConsultas,
  validarPregunta,
  type CodigoErrorConsulta,
  type DependenciasConsulta,
} from './consultaAsistente';
import * as T from './consultaAsistenteTexto';

const PREGUNTA = '¿Hasta cuándo se pueden sacar turnos en el CIC?';

interface Llamada {
  ruta: string;
  init: { method?: string; headers?: Record<string, string>; body?: string } | undefined;
}

function deps(status: number, cuerpo: unknown, llamadas: Llamada[] = [], token: string | null = 'tok'): DependenciasConsulta {
  return {
    token: () => token,
    transporte: async (ruta, init) => {
      llamadas.push({ ruta, init });
      return { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
    },
  };
}

async function codigo(p: Promise<unknown>): Promise<CodigoErrorConsulta | null> {
  try {
    await p;
    return null;
  } catch (e) {
    return e instanceof ErrorConsulta ? e.codigo : null;
  }
}

describe('Consultas — envío (POST /api/asistente/consultas)', () => {
  it('201 registra la consulta con nodo y pregunta recortada, con el token', async () => {
    const llamadas: Llamada[] = [];
    const r = await enviarConsulta(deps(201, { success: true, data: { consulta_id: 'c1', estado: 'sin_salida' } }, llamadas), 'iglesia', '  ' + PREGUNTA + '  ');
    expect(r).toEqual({ consultaId: 'c1' });
    expect(llamadas[0].ruta).toBe('/api/asistente/consultas');
    expect(llamadas[0].init?.method).toBe('POST');
    expect(llamadas[0].init?.headers?.Authorization).toBe('Bearer tok');
    expect(JSON.parse(llamadas[0].init?.body ?? '{}')).toEqual({ nodo_key: 'iglesia', pregunta: PREGUNTA });
  });

  it('cada estado del servidor se traduce a un código propio', async () => {
    const caso = (s: number, c: unknown) => codigo(enviarConsulta(deps(s, c), 'capital', PREGUNTA));
    expect(await caso(401, {})).toBe('sin_sesion');
    expect(await caso(409, { error: 'consulta ya registrada (idempotencia)' })).toBe('repetida');
    expect(await caso(429, {})).toBe('demasiados');
    expect(await caso(500, { error: 'x' })).toBe('servidor');
    expect(await caso(400, { error: 'datos inválidos' })).toBe('pregunta_invalida');
    expect(await caso(400, { error: 'consulta rechazada: contiene datos personales identificables (dni) — sin PII almacenada (ADR-027/Ley 25.326)' })).toBe('datos_personales');
  });

  it('sin token, nodo desconocido o pregunta fuera de 10–500: no se llama a la red', async () => {
    const llamadas: Llamada[] = [];
    expect(await codigo(enviarConsulta(deps(201, {}, llamadas, null), 'capital', PREGUNTA))).toBe('sin_sesion');
    expect(await codigo(enviarConsulta(deps(201, {}, llamadas), 'marte', PREGUNTA))).toBe('nodo_invalido');
    expect(await codigo(enviarConsulta(deps(201, {}, llamadas), 'capital', 'corta'))).toBe('pregunta_invalida');
    expect(await codigo(enviarConsulta(deps(201, {}, llamadas), 'capital', 'x'.repeat(501)))).toBe('pregunta_invalida');
    expect(llamadas).toHaveLength(0);
    expect(validarPregunta('x'.repeat(10))).toBeNull();
    expect(validarPregunta('x'.repeat(500))).toBeNull();
  });

  it('sin conexión el código es «red»', async () => {
    const d: DependenciasConsulta = { token: () => 'tok', transporte: async () => { throw new Error('caído'); } };
    expect(await codigo(enviarConsulta(d, 'capital', PREGUNTA))).toBe('red');
  });

  it('el error nunca repite lo que dijo el servidor ni lo que escribió el vecino', async () => {
    const d = deps(400, { error: 'consulta rechazada: contiene datos personales identificables (telefono 2644123456)' });
    try {
      await enviarConsulta(d, 'capital', 'Llamame al 2644123456 para contarme algo');
      throw new Error('debía fallar');
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorConsulta);
      expect((e as Error).message).not.toContain('2644123456');
      expect(T.mensajeErrorConsulta((e as ErrorConsulta).codigo)).not.toContain('2644123456');
    }
  });
});

const CITA = { fuente_id: 'fuente-abc', version: 2, fragmento_ref: 'art. 5' };

function lista(consultas: unknown[]) {
  return { success: true, data: { consultas } };
}

describe('Consultas — lectura pública (GET /api/asistente/consultas)', () => {
  it('lee respuesta con cita, abstención con derivación y sin salida, en el orden del servidor', () => {
    const r = normalizarConsultas(lista([
      { consulta_id: 'a', pregunta: 'P1', salida: { tipo: 'respuesta', texto: 'Texto', citas: [CITA], responsable_humano: 'Ana Referente', derivacion_referente: null } },
      { consulta_id: 'b', pregunta: 'P2', salida: { tipo: 'abstencion', texto: 'No hay fuente', citas: null, responsable_humano: 'Luis R', derivacion_referente: 'Oficina del CIC' } },
      { consulta_id: 'c', pregunta: 'P3', salida: { estado: 'sin_salida' } },
    ]));
    expect(r?.map((x) => x.id)).toEqual(['a', 'b', 'c']);
    expect(r?.map((x) => x.salida.tipo)).toEqual(['respuesta', 'abstencion', 'sin_salida']);
  });

  it('una «respuesta» sin cita legible NO se muestra como respuesta (ADR-079)', () => {
    const r = normalizarConsultas(lista([
      { consulta_id: 'a', pregunta: 'P', salida: { tipo: 'respuesta', texto: 'T', citas: [], responsable_humano: 'Ana' } },
      { consulta_id: 'b', pregunta: 'P', salida: { tipo: 'respuesta', texto: 'T', citas: [{ fuente_id: 'x', version: 0, fragmento_ref: 'r' }], responsable_humano: 'Ana' } },
    ]));
    expect(r?.map((x) => x.salida.tipo)).toEqual(['ilegible', 'ilegible']);
  });

  it('sin responsable visible o sin derivación, la salida es ilegible', () => {
    const r = normalizarConsultas(lista([
      { consulta_id: 'a', pregunta: 'P', salida: { tipo: 'respuesta', texto: 'T', citas: [CITA], responsable_humano: '' } },
      { consulta_id: 'b', pregunta: 'P', salida: { tipo: 'abstencion', texto: 'T', responsable_humano: 'Ana', derivacion_referente: null } },
      { consulta_id: 'c', pregunta: 'P', salida: { tipo: 'rara', texto: 'T', responsable_humano: 'Ana' } },
      { consulta_id: 'd', pregunta: 'P', salida: null },
    ]));
    expect(r?.map((x) => x.salida.tipo)).toEqual(['ilegible', 'ilegible', 'ilegible', 'ilegible']);
  });

  it('descarta filas sin identidad y una respuesta que no es lista devuelve null', () => {
    expect(normalizarConsultas(lista([{ consulta_id: '', pregunta: 'P' }, { consulta_id: 'a' }, 3, null]))).toEqual([]);
    expect(normalizarConsultas(null)).toBeNull();
    expect(normalizarConsultas({ success: false })).toBeNull();
    expect(normalizarConsultas({ success: true, data: {} })).toBeNull();
  });

  it('no deja pasar campos de persona: solo id, pregunta y salida', () => {
    const r = normalizarConsultas(lista([{ consulta_id: 'a', pregunta: 'P', consultada_por_hash: 'abc', salida: { estado: 'sin_salida' } }]));
    expect(Object.keys(r?.[0] ?? {}).sort()).toEqual(['id', 'pregunta', 'salida']);
  });
});

describe('Consultas — catálogo de fuentes y citas', () => {
  const catalogo = normalizarCatalogo({ success: true, data: { fuentes: [
    { fuente_id: 'fuente-abc', titulo: 'Ordenanza de turnos', referencia_externa: 'https://ejemplo.gob.ar/o', versiones: [{ version: 2, stale: false }, { version: 1, stale: true }] },
    { fuente_id: 'fuente-sin', titulo: 'Sin enlace', referencia_externa: null, versiones: [] },
  ] } });

  it('indexa por fuente y marca la versión superada', () => {
    expect(catalogo?.['fuente-abc'].titulo).toBe('Ordenanza de turnos');
    expect(catalogo?.['fuente-abc'].versiones[1].superada).toBe(true);
    expect(catalogo?.['fuente-abc'].versiones[2].superada).toBe(false);
    expect(normalizarCatalogo({ data: {} })).toBeNull();
  });

  it('la cita muestra título, versión y fragmento; superada y desconocida se dicen', () => {
    expect(T.textoCita(CITA, catalogo)).toBe('Fuente: Ordenanza de turnos · versión 2 · fragmento: art. 5');
    expect(T.textoCita({ ...CITA, version: 1 }, catalogo)).toContain('versión superada');
    expect(T.textoCita({ ...CITA, fuente_id: 'otra' }, catalogo)).toContain('que no encontramos en el catálogo');
    expect(T.textoCita(CITA, null)).toContain('Fuente sin título cargado');
  });

  it('solo las referencias https se vuelven enlace', () => {
    expect(enlaceSeguro('https://ejemplo.gob.ar/o')).toBe('https://ejemplo.gob.ar/o');
    expect(enlaceSeguro('http://x.ar')).toBeNull();
    expect(enlaceSeguro('javascript:alert(1)')).toBeNull();
    expect(enlaceSeguro(null)).toBeNull();
  });
});

describe('Consultas — lenguaje de vecino (OP-R1, R15, ADR-079)', () => {
  const PROHIBIDAS = ['ADR', 'R15', 'R5', 'M8-', 'RAG', 'HITUB', 'null', 'HTTP', 'JWT', 'API', 'hash', 'PII', 'k≥', 'stale', 'sin_salida', '401', '409'];

  it('ningún texto visible contiene jerga de ingeniería', () => {
    const fijos = Object.values(T).filter((v): v is string => typeof v === 'string');
    const codigos: CodigoErrorConsulta[] = ['sin_sesion', 'pregunta_invalida', 'datos_personales', 'repetida', 'nodo_invalido', 'demasiados', 'servidor', 'red'];
    const dinamicos = [
      ...codigos.map(T.mensajeErrorConsulta), T.textoContador(''), T.textoCantidadConsultas(2),
      T.textoCita(CITA, null), T.textoResponsable('Ana'), T.textoDerivacion('Oficina'),
    ];
    for (const t of [...fijos, ...dinamicos]) for (const p of PROHIBIDAS) expect(t.includes(p), 'jerga "' + p + '" en: ' + t).toBe(false);
  });

  it('avisa antes de enviar que la consulta es pública y sin datos personales', () => {
    expect(T.AVISO_PUBLICO).toContain('se publica');
    expect(T.AVISO_PUBLICO).toContain('datos personales');
  });

  it('declara que no es automático y que es una herramienta, no una persona', () => {
    expect(T.INTRO_CONSULTA).toContain('No es una respuesta automática');
    expect(T.NOTA_HERRAMIENTA).toContain('herramienta, no una persona');
  });

  it('la abstención es visible y responsable: dice que no hay fuente y a quién consultar', () => {
    expect(T.TEXTO_ABSTENCION_SIN_CITAS).toContain('No hay una fuente');
    expect(T.textoDerivacion('Oficina del CIC')).toBe('Te sugerimos consultar a: Oficina del CIC');
    expect(T.textoResponsable('Ana')).toBe('Acreditó la respuesta: Ana');
  });

  it('cada error de envío conserva lo escrito o dice qué hacer', () => {
    for (const c of ['sin_sesion', 'pregunta_invalida', 'datos_personales', 'demasiados', 'red', 'servidor'] as const) {
      expect(T.mensajeErrorConsulta(c)).toContain('sigue acá');
    }
  });

  it('sin respuesta todavía se dice y el orden se declara sin ranking', () => {
    expect(T.TEXTO_SIN_RESPUESTA).toBe('Todavía sin respuesta.');
    expect(T.NOTA_ORDEN).toContain('sin ranking');
    expect(T.MENSAJE_LISTA_VACIA).toContain('Todavía no hay');
  });
});

describe('de dónde salen las fuentes de las citas', () => {
  // /api/fuentes es otro catálogo (fuentes espaciales, ADR-035): con esa ruta
  // ninguna cita mostraba su título ni su enlace (ADR-085 separó las dos).
  it('la pantalla lee el catálogo del asistente', () => {
    const pantalla = readFileSync(new URL('../components/artefactos/ConsultaAsistente.tsx', import.meta.url), 'utf8');
    expect(pantalla).toContain("'/api/asistente/fuentes?nodo='");
    expect(pantalla).not.toContain("'/api/fuentes");
  });
});
