import { describe, expect, it } from 'vitest';
import { PedidoBloqueSchema } from '@delocalsoy/contracts';
import * as G from './gestionPedidosDPV';

const HOY = '2026-12-12';
const JERGA = /\b(jwt|token|api|http|endpoint|payload|backend|json|slug|null|undefined|admin|error \d{3})\b/i;

const PEDIDO: G.DatosPedido = {
  bloque: 'proyecto_ejecutivo',
  tema: 'Proyecto ejecutivo de la repavimentación del tramo norte',
  destinatario: 'Vialidad Provincial',
  fechaPresentacion: '2026-12-01',
  plazoDias: '30',
};

function deps(status: number, cuerpo: unknown = {}, token: string | null = 't') {
  const llamadas: Array<{ ruta: string; body: string }> = [];
  const d: G.DependenciasGestion = {
    token: () => token,
    transporte: async (ruta, init) => {
      llamadas.push({ ruta, body: init.body });
      return { ok: status < 400, status, json: async () => cuerpo };
    },
  };
  return { d, llamadas };
}

async function codigo(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return 'sin_error';
  } catch (e) {
    return e instanceof G.ErrorGestionPedidos ? e.codigo : 'otro';
  }
}

describe('bloques', () => {
  it('coinciden con el contrato (paridad)', () => {
    expect([...G.BLOQUES_ORDEN].sort()).toEqual([...PedidoBloqueSchema.options].sort());
    for (const b of PedidoBloqueSchema.options) expect(G.ETIQUETA_BLOQUE[b].length).toBeGreaterThan(3);
  });
});

describe('claveDePedido', () => {
  it('es un slug válido para el contrato (minúsculas, guiones bajos, 4–60)', () => {
    const k = G.claveDePedido('Ñandú: ¡repavimentación del tramo!', '2026-12-01');
    expect(k).toMatch(/^[a-z0-9_]+$/);
    expect(k.length).toBeGreaterThanOrEqual(4);
    expect(k.length).toBeLessThanOrEqual(60);
    expect(k.endsWith('_20261201')).toBe(true);
  });
  it('un tema sin letras usa «pedido»', () => {
    expect(G.claveDePedido('¿¿¿???', '2026-12-01')).toBe('pedido_20261201');
  });
  it('largo máximo aun con temas largos', () => {
    expect(G.claveDePedido('a'.repeat(500), '2026-12-01').length).toBeLessThanOrEqual(60);
  });
});

describe('hoyLocal', () => {
  it('usa la hora de la provincia, no UTC', () => {
    // 01:00 UTC del 13 es todavía el 12 en San Juan (UTC-3)
    expect(G.hoyLocal(new Date('2026-12-13T01:00:00Z'))).toBe('2026-12-12');
  });
});

describe('validarPedido', () => {
  it('acepta datos completos', () => expect(G.validarPedido(PEDIDO, HOY)).toBeNull());
  it('rechaza campos vacíos, cortos o fuera de rango', () => {
    expect(G.validarPedido({ ...PEDIDO, bloque: '' }, HOY)).toBe('datos_invalidos');
    expect(G.validarPedido({ ...PEDIDO, tema: 'corto' }, HOY)).toBe('datos_invalidos');
    expect(G.validarPedido({ ...PEDIDO, destinatario: 'x' }, HOY)).toBe('datos_invalidos');
    expect(G.validarPedido({ ...PEDIDO, plazoDias: '0' }, HOY)).toBe('datos_invalidos');
    expect(G.validarPedido({ ...PEDIDO, plazoDias: '366' }, HOY)).toBe('datos_invalidos');
    expect(G.validarPedido({ ...PEDIDO, plazoDias: '3.5' }, HOY)).toBe('datos_invalidos');
    expect(G.validarPedido({ ...PEDIDO, fechaPresentacion: '2026-02-31' }, HOY)).toBe('datos_invalidos');
  });
  it('una fecha futura se rechaza (preparar ≠ presentar)', () => {
    expect(G.validarPedido({ ...PEDIDO, fechaPresentacion: '2026-12-13' }, HOY)).toBe('fecha_futura');
  });
  it('hoy mismo es válido', () => {
    expect(G.validarPedido({ ...PEDIDO, fechaPresentacion: HOY }, HOY)).toBeNull();
  });
});

describe('validarRespuesta', () => {
  const R: G.DatosRespuesta = { fechaRespuesta: '2026-12-10', nota: '', fechaPresentacion: '2026-12-01' };
  it('acepta una respuesta real', () => expect(G.validarRespuesta(R, HOY)).toBeNull());
  it('rechaza futura, anterior a la presentación y nota larga', () => {
    expect(G.validarRespuesta({ ...R, fechaRespuesta: '2026-12-20' }, HOY)).toBe('fecha_futura');
    expect(G.validarRespuesta({ ...R, fechaRespuesta: '2026-11-30' }, HOY)).toBe('datos_invalidos');
    expect(G.validarRespuesta({ ...R, nota: 'x'.repeat(501) }, HOY)).toBe('datos_invalidos');
  });
});

describe('presentarPedido', () => {
  it('envía el cuerpo del contrato y el nodo piloto fijo', async () => {
    const { d, llamadas } = deps(201);
    expect(await G.presentarPedido(d, PEDIDO, HOY)).toBe('creado');
    const cuerpo = JSON.parse(llamadas[0].body) as Record<string, unknown>;
    expect(llamadas[0].ruta).toBe('/api/pedidos');
    expect(cuerpo['nodo_key']).toBe('iglesia');
    expect(cuerpo['plazo_dias']).toBe(30);
    expect(cuerpo['fecha_presentacion']).toBe('2026-12-01');
    expect(cuerpo).not.toHaveProperty('estado');
  });
  it('200 es «ya existía» (idempotente)', async () => {
    expect(await G.presentarPedido(deps(200).d, PEDIDO, HOY)).toBe('ya_existia');
  });
  it('datos inválidos no llaman a la red', async () => {
    const { d, llamadas } = deps(201);
    expect(await codigo(G.presentarPedido(d, { ...PEDIDO, tema: 'corto' }, HOY))).toBe('datos_invalidos');
    expect(llamadas.length).toBe(0);
  });
  it('sin token no llama a la red', async () => {
    const { d, llamadas } = deps(201, {}, null);
    expect(await codigo(G.presentarPedido(d, PEDIDO, HOY))).toBe('sin_sesion');
    expect(llamadas.length).toBe(0);
  });
  it('traduce cada estado del servidor', async () => {
    expect(await codigo(G.presentarPedido(deps(401).d, PEDIDO, HOY))).toBe('sin_sesion');
    expect(await codigo(G.presentarPedido(deps(403).d, PEDIDO, HOY))).toBe('sin_permiso');
    expect(await codigo(G.presentarPedido(deps(404).d, PEDIDO, HOY))).toBe('no_encontrado');
    expect(await codigo(G.presentarPedido(deps(409).d, PEDIDO, HOY))).toBe('ya_existe');
    expect(await codigo(G.presentarPedido(deps(400, { error: 'payload rechazado: contiene datos personales identificables' }).d, PEDIDO, HOY))).toBe('datos_personales');
    expect(await codigo(G.presentarPedido(deps(400, { error: 'fecha de presentación futura: x' }).d, PEDIDO, HOY))).toBe('fecha_futura');
    expect(await codigo(G.presentarPedido(deps(400, { error: 'otra cosa' }).d, PEDIDO, HOY))).toBe('datos_invalidos');
    expect(await codigo(G.presentarPedido(deps(500, { error: 'detalle interno' }).d, PEDIDO, HOY))).toBe('servidor');
  });
  it('una caída de red es «red»', async () => {
    const d: G.DependenciasGestion = { token: () => 't', transporte: async () => { throw new Error('x'); } };
    expect(await codigo(G.presentarPedido(d, PEDIDO, HOY))).toBe('red');
  });
});

describe('responderPedido', () => {
  const R: G.DatosRespuesta = { fechaRespuesta: '2026-12-10', nota: ' Respondieron por nota ', fechaPresentacion: '2026-12-01' };
  it('envía fecha y nota recortada, sin estado', async () => {
    const { d, llamadas } = deps(201);
    await G.responderPedido(d, 'mi pedido', R, HOY);
    expect(llamadas[0].ruta).toBe('/api/pedidos/mi%20pedido/respuesta');
    const cuerpo = JSON.parse(llamadas[0].body) as Record<string, unknown>;
    expect(cuerpo).toEqual({ fecha_respuesta: '2026-12-10', nota: 'Respondieron por nota' });
  });
  it('sin nota no manda el campo', async () => {
    const { d, llamadas } = deps(201);
    await G.responderPedido(d, 'k', { ...R, nota: '  ' }, HOY);
    expect(JSON.parse(llamadas[0].body)).toEqual({ fecha_respuesta: '2026-12-10' });
  });
  it('409 es «ya respondido»', async () => {
    expect(await codigo(G.responderPedido(deps(409).d, 'k', R, HOY))).toBe('ya_respondido');
  });
});

describe('textos visibles', () => {
  const CODIGOS: G.CodigoErrorGestion[] = [
    'sin_sesion', 'sin_permiso', 'datos_invalidos', 'fecha_futura', 'datos_personales',
    'no_encontrado', 'ya_existe', 'ya_respondido', 'servidor', 'red',
  ];
  it('cada código tiene texto llano, sin jerga', () => {
    for (const c of CODIGOS) {
      const t = G.mensajeErrorGestion(c);
      expect(t.length).toBeGreaterThan(15);
      expect(t).not.toMatch(JERGA);
    }
  });
  it('los textos fijos no usan jerga', () => {
    for (const t of [
      G.TITULO_GESTION, G.INTRO_GESTION, G.NOTA_ESTADO_FINAL, G.NOTA_SIN_DATOS_PERSONALES, G.TITULO_PRESENTAR,
      G.TITULO_RESPONDER, G.TEXTO_BOTON_PRESENTAR, G.TEXTO_BOTON_RESPONDER, G.TEXTO_PRESENTADO_OK,
      G.TEXTO_RESPONDIDO_OK, G.TEXTO_YA_EXISTIA_OK, G.TEXTO_SIN_PENDIENTES, G.MENSAJE_CARGANDO,
      G.MENSAJE_ERROR_CARGA, ...Object.values(G.ETIQUETA_BLOQUE),
    ]) {
      expect(t).not.toMatch(JERGA);
    }
  });
  it('el contador cuenta el texto recortado', () => {
    expect(G.textoContador('  hola  ', 500)).toBe('4 de 500 caracteres');
  });
});
