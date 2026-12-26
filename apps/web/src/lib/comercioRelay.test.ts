// Slice 2b del rediseño del territorio — mensaje al comercio por la plataforma.
// Prueba con transporte falso (sin red ni DOM): el contrato real del servidor
// (202/200/400/401/404/409/429), la ausencia declarada (R15), el anti-eco (los
// errores del servidor jamás llegan a la pantalla) y el lenguaje de vecino
// (OP-R1, épica #724).

import { describe, expect, it } from 'vitest';
import {
  ErrorRelay,
  TEXTO_AYUDA_MENSAJE,
  TEXTO_BOTON_ESCRIBIR,
  TEXTO_CANAL_ASINCRONO,
  TEXTO_ACEPTADO,
  TEXTO_ENVIANDO,
  TEXTO_SIN_SESION,
  TEXTO_YA_ENVIADO,
  enviarRelay,
  mensajeErrorRelay,
  puedeEnviarRelay,
  textoContador,
  textoSinCanal,
  validarMensajeRelay,
  type CodigoErrorRelay,
  type DependenciasRelay,
  type RespuestaTransporteRelay,
} from './comercioRelay';

const MENSAJE_OK = 'Hola, ¿tienen pan integral hoy?';

interface Llamada {
  ruta: string;
  init: { method: string; headers: Record<string, string>; body: string };
}

function transporteQue(status: number, cuerpo: unknown, llamadas: Llamada[] = []): DependenciasRelay['transporte'] {
  return async (ruta, init) => {
    llamadas.push({ ruta, init });
    const res: RespuestaTransporteRelay = { ok: status >= 200 && status < 300, status, json: async () => cuerpo };
    return res;
  };
}

const conToken = (transporte: DependenciasRelay['transporte']): DependenciasRelay => ({ transporte, token: () => 'tok123' });

async function codigoDe(promesa: Promise<unknown>): Promise<CodigoErrorRelay | null> {
  try {
    await promesa;
    return null;
  } catch (e) {
    return e instanceof ErrorRelay ? e.codigo : null;
  }
}

const PROHIBIDAS = [
  'HITUB', 'PostGIS', 'SHA-256', 'Ed25519', 'CORE-0', 'Track A', 'Sincronizar núcleo',
  'ADR', 'R15', 'R5', 'MK-', 'Ley 25.326', 'relay', 'JWT', 'HTTP', 'null', '409', '401', '202', 'payload',
];

describe('Mensaje al comercio — contrato real del servidor', () => {
  it('202 es «aceptado» y envía el mensaje recortado con el token, al comercio indicado', async () => {
    const llamadas: Llamada[] = [];
    const r = await enviarRelay(conToken(transporteQue(202, { success: true, data: { relay_id: 'r1', estado: 'aceptado' } }, llamadas)), 'c/1', '  ' + MENSAJE_OK + '  ');
    expect(r).toEqual({ tipo: 'aceptado' });
    expect(llamadas[0].ruta).toBe('/api/comercios/c%2F1/relay');
    expect(llamadas[0].init.method).toBe('POST');
    expect(llamadas[0].init.headers.Authorization).toBe('Bearer tok123');
    expect(JSON.parse(llamadas[0].init.body)).toEqual({ mensaje: MENSAJE_OK });
  });

  it('200 idempotente es «ya enviado» (no se duplica)', async () => {
    const r = await enviarRelay(conToken(transporteQue(200, { success: true, idempotente: true, data: { estado: 'aceptado' } })), 'c1', MENSAJE_OK);
    expect(r).toEqual({ tipo: 'ya_enviado' });
  });

  it('cada estado del servidor se traduce a un código propio', async () => {
    const caso = (status: number, cuerpo: unknown) => codigoDe(enviarRelay(conToken(transporteQue(status, cuerpo)), 'c1', MENSAJE_OK));
    expect(await caso(401, { error: 'no autorizado' })).toBe('sin_sesion');
    expect(await caso(404, { success: false, error: 'comercio no encontrado' })).toBe('no_encontrado');
    expect(await caso(409, { success: false, error: 'el comercio no tiene titular reclamado' })).toBe('sin_titular');
    expect(await caso(429, { error: 'too many' })).toBe('demasiados');
    expect(await caso(500, { success: false, error: 'fallo al enviar el relay' })).toBe('servidor');
    expect(await caso(400, { success: false, error: 'datos inválidos', details: [] })).toBe('mensaje_invalido');
    expect(await caso(400, { success: false, codigo: 'texto', error: 'no se guardó: el mensaje tiene un enlace' })).toBe('enlace_o_cuenta');
    expect(await caso(400, { error: 'payload rechazado: contiene datos personales identificables (email) — ADR-020 cond. 1, Ley 25.326' })).toBe('datos_personales');
  });

  it('un cuerpo ilegible no rompe: el 500 sigue siendo «servidor»', async () => {
    const transporte: DependenciasRelay['transporte'] = async () => ({ ok: false, status: 500, json: async () => { throw new Error('no json'); } });
    expect(await codigoDe(enviarRelay(conToken(transporte), 'c1', MENSAJE_OK))).toBe('servidor');
  });

  it('si no hay conexión el código es «red»', async () => {
    const transporte: DependenciasRelay['transporte'] = async () => { throw new Error('fetch failed'); };
    expect(await codigoDe(enviarRelay(conToken(transporte), 'c1', MENSAJE_OK))).toBe('red');
  });
});

describe('Mensaje al comercio — ausencia declarada y validación (R15, R5)', () => {
  it('sin token no se llama a la red: se declara «sin sesión»', async () => {
    const llamadas: Llamada[] = [];
    const deps: DependenciasRelay = { transporte: transporteQue(202, {}, llamadas), token: () => null };
    expect(await codigoDe(enviarRelay(deps, 'c1', MENSAJE_OK))).toBe('sin_sesion');
    expect(llamadas).toHaveLength(0);
  });

  it('un mensaje fuera de 10–500 caracteres se rechaza antes de llamar a la red', async () => {
    const llamadas: Llamada[] = [];
    const deps = conToken(transporteQue(202, {}, llamadas));
    expect(await codigoDe(enviarRelay(deps, 'c1', 'corto'))).toBe('mensaje_invalido');
    expect(await codigoDe(enviarRelay(deps, 'c1', 'x'.repeat(501)))).toBe('mensaje_invalido');
    expect(await codigoDe(enviarRelay(deps, 'c1', '          corto    '))).toBe('mensaje_invalido');
    expect(llamadas).toHaveLength(0);
    expect(validarMensajeRelay('x'.repeat(10))).toBeNull();
    expect(validarMensajeRelay('x'.repeat(500))).toBeNull();
  });

  it('solo la titularidad reclamada o verificada abre el canal', () => {
    expect(puedeEnviarRelay('reclamada')).toBe(true);
    expect(puedeEnviarRelay('verificada')).toBe(true);
    expect(puedeEnviarRelay('desconocida')).toBe(true); // oferta: lo confirma el servidor (409)
    expect(puedeEnviarRelay('sin_reclamo')).toBe(false);
    expect(puedeEnviarRelay('desistida')).toBe(false);
    expect(puedeEnviarRelay('algo_nuevo')).toBe(false);
  });

  it('el contador cuenta el texto recortado, como el servidor', () => {
    expect(textoContador('  hola  ')).toBe('4 de 500 caracteres');
  });

  it('sin canal dice por qué, según el caso', () => {
    expect(textoSinCanal('sin_reclamo')).toContain('todavía no tiene un titular');
    expect(textoSinCanal('desistida')).toContain('retiró el reclamo');
  });
});

describe('Mensaje al comercio — anti-eco y lenguaje de vecino (Ley 25.326, OP-R1)', () => {
  const CODIGOS: CodigoErrorRelay[] = ['sin_sesion', 'mensaje_invalido', 'datos_personales', 'enlace_o_cuenta', 'no_encontrado', 'sin_titular', 'demasiados', 'servidor', 'red'];

  it('el error nunca contiene el texto que devolvió el servidor ni el mensaje enviado', async () => {
    const secreto = 'ADR-020 cond. 1 contacto 2644123456';
    const transporte = transporteQue(400, { error: 'payload rechazado: contiene datos personales identificables (' + secreto + ')' });
    try {
      await enviarRelay(conToken(transporte), 'c1', 'Llamame al 2644123456 por favor');
      throw new Error('debía fallar');
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorRelay);
      expect(String((e as Error).message)).not.toContain('2644123456');
      expect(mensajeErrorRelay((e as ErrorRelay).codigo)).not.toContain('2644123456');
    }
  });

  it('ningún texto visible contiene jerga de ingeniería', () => {
    const textos = [
      TEXTO_AYUDA_MENSAJE, TEXTO_BOTON_ESCRIBIR, TEXTO_CANAL_ASINCRONO, TEXTO_ACEPTADO, TEXTO_ENVIANDO,
      TEXTO_SIN_SESION, TEXTO_YA_ENVIADO, textoSinCanal('sin_reclamo'), textoSinCanal('desistida'),
      ...CODIGOS.map(mensajeErrorRelay),
    ];
    for (const texto of textos) {
      for (const prohibida of PROHIBIDAS) {
        expect(texto.includes(prohibida), 'jerga "' + prohibida + '" en: ' + texto).toBe(false);
      }
    }
  });

  it('un envío aceptado no promete lectura ni respuesta', () => {
    expect(TEXTO_ACEPTADO).toContain('No podemos asegurar');
    expect(TEXTO_CANAL_ASINCRONO).toContain('No podemos asegurar');
  });

  it('cada error ofrece salida: dice qué hacer o que el mensaje sigue ahí', () => {
    for (const c of CODIGOS) expect(mensajeErrorRelay(c).length).toBeGreaterThan(20);
    expect(mensajeErrorRelay('red')).toContain('sigue acá');
    expect(mensajeErrorRelay('servidor')).toContain('sigue acá');
  });
});
