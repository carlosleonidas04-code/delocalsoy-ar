import { describe, expect, it } from 'vitest';
import {
  BANDEJA_TOPE_POR_COMERCIO,
  cargarBandejas,
  ErrorMiComercio,
  ETIQUETA_METODO,
  formatearFecha,
  INTRO_MI_COMERCIO,
  mensajeErrorMiComercio,
  normalizarBandejas,
  reclamarTitularidad,
  TEXTO_AYUDA_RECLAMO,
  TEXTO_BOTON_RECLAMAR,
  TEXTO_COMERCIO_NO_ESTA,
  TEXTO_CANAL_UNA_VIA,
  TEXTO_CONSENTIMIENTO_RECLAMO,
  TEXTO_RECLAMO_LISTO,
  TEXTO_RECORTE,
  TEXTO_SIN_COMERCIOS,
  TEXTO_SIN_MENSAJES,
  TEXTO_SIN_SESION_BANDEJA,
  textoEstadoTitularidad,
  textoMensajesEnEspera,
  validarReclamo,
  type CodigoErrorMiComercio,
  type DependenciasMiComercio,
} from './miComercio';

const JERGA = /\b(jwt|token|api|http|endpoint|payload|backend|hash|relay|json|null|undefined|error \d{3})\b/i;

function deps(status: number, cuerpo: unknown, token: string | null = 't'): DependenciasMiComercio & { llamadas: unknown[] } {
  const llamadas: unknown[] = [];
  return {
    llamadas,
    token: () => token,
    transporte: async (ruta, init) => {
      llamadas.push({ ruta, init });
      return { ok: status < 400, status, json: async () => cuerpo };
    },
  };
}

async function codigo(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return 'sin_error';
  } catch (e) {
    return e instanceof ErrorMiComercio ? e.codigo : 'otro';
  }
}

const FILA = {
  comercio_id: 'c1',
  titulo: ' Kiosco Sol ',
  titularidad_estado: 'reclamada',
  mensajes: [
    { id: 'm1', mensaje: 'Hola, ¿abren domingos?', creado_por_hash: 'abc123', created_at: '2026-12-01T10:00:00.000Z' },
    { id: 'm2', mensaje: 'Gracias', creado_por_hash: 'def456', created_at: 'no-es-fecha' },
  ],
  count: 2,
};

describe('normalizarBandejas', () => {
  it('descarta el hash de autor y los campos no previstos', () => {
    const r = normalizarBandejas({ data: [FILA] });
    expect(r).not.toBeNull();
    expect(JSON.stringify(r)).not.toContain('abc123');
    expect(JSON.stringify(r)).not.toContain('creado_por_hash');
    expect(r?.[0].titulo).toBe('Kiosco Sol');
  });
  it('conserva el orden del servidor y declara fecha inválida como null', () => {
    const r = normalizarBandejas({ data: [FILA] });
    expect(r?.[0].mensajes.map((m) => m.id)).toEqual(['m1', 'm2']);
    expect(r?.[0].mensajes[1].fecha).toBeNull();
  });
  it('omite filas mal formadas sin inventar', () => {
    const r = normalizarBandejas({
      data: [null, { comercio_id: '', titulo: 'x' }, { comercio_id: 'c2', titulo: '  ' }, FILA],
    });
    expect(r?.map((b) => b.comercioId)).toEqual(['c1']);
  });
  it('marca el recorte al llegar al tope', () => {
    const mensajes = Array.from({ length: BANDEJA_TOPE_POR_COMERCIO }, (_, i) => ({
      id: 'm' + i,
      mensaje: 'mensaje ' + i,
      created_at: '2026-12-01T10:00:00.000Z',
    }));
    expect(normalizarBandejas({ data: [{ ...FILA, mensajes }] })?.[0].recortada).toBe(true);
    expect(normalizarBandejas({ data: [FILA] })?.[0].recortada).toBe(false);
  });
  it('con el reclamo sin comprobar, cuenta los que esperan; verificada, no', () => {
    const espera = { ...FILA, titularidad_estado: 'reclamada', mensajes: [], count: 3 };
    expect(normalizarBandejas({ data: [espera] })?.[0]).toMatchObject({ enEspera: 3, mensajes: [] });
    expect(normalizarBandejas({ data: [{ ...espera, titularidad_estado: 'verificada' }] })?.[0].enEspera).toBe(0);
    expect(textoMensajesEnEspera(1)).toMatch(/^Tenés 1 mensaje\. Lo vas/);
    expect(textoMensajesEnEspera(3)).toMatch(/^Tenés 3 mensajes\. Los vas/);
    expect(textoMensajesEnEspera(3)).not.toMatch(JERGA);
  });
  it('devuelve null si la forma no es la esperada', () => {
    expect(normalizarBandejas(null)).toBeNull();
    expect(normalizarBandejas({ data: 'x' })).toBeNull();
  });
});

describe('cargarBandejas', () => {
  it('lee la bandeja con el token', async () => {
    const d = deps(200, { data: [FILA] });
    expect((await cargarBandejas(d)).length).toBe(1);
    expect(JSON.stringify(d.llamadas[0])).toContain('/api/comercios/relay/mios');
  });
  it('sin token no llama a la red', async () => {
    const d = deps(200, { data: [] }, null);
    expect(await codigo(cargarBandejas(d))).toBe('sin_sesion');
    expect(d.llamadas.length).toBe(0);
  });
  it('traduce cada estado a un código sin eco', async () => {
    expect(await codigo(cargarBandejas(deps(401, {})))).toBe('sin_sesion');
    expect(await codigo(cargarBandejas(deps(429, {})))).toBe('demasiados');
    expect(await codigo(cargarBandejas(deps(500, { error: 'detalle interno' })))).toBe('servidor');
    expect(await codigo(cargarBandejas(deps(200, { raro: true })))).toBe('servidor');
  });
  it('una caída de red es «red»', async () => {
    const d: DependenciasMiComercio = { token: () => 't', transporte: async () => { throw new Error('x'); } };
    expect(await codigo(cargarBandejas(d))).toBe('red');
  });
});

describe('reclamarTitularidad', () => {
  const OK = { metodo: 'cuit' as const, identificador: '20123456789', consentimiento: true };
  it('envía método, identificador y consentimiento', async () => {
    const d = deps(201, {});
    await reclamarTitularidad(d, 'c 1', OK);
    const llamada = JSON.stringify(d.llamadas[0]);
    expect(llamada).toContain('/api/comercios/c%201/titular');
    expect(llamada).toContain('declaracion_consentimiento');
  });
  it('sin consentimiento o identificador corto no llama a la red', async () => {
    const d = deps(201, {});
    expect(await codigo(reclamarTitularidad(d, 'c1', { ...OK, consentimiento: false }))).toBe('datos_invalidos');
    expect(await codigo(reclamarTitularidad(d, 'c1', { ...OK, identificador: 'abc' }))).toBe('datos_invalidos');
    expect(d.llamadas.length).toBe(0);
  });
  it('traduce 401, 404, 409, 429 y otros', async () => {
    expect(await codigo(reclamarTitularidad(deps(401, {}), 'c1', OK))).toBe('sin_sesion');
    expect(await codigo(reclamarTitularidad(deps(404, {}), 'c1', OK))).toBe('no_encontrado');
    expect(await codigo(reclamarTitularidad(deps(409, {}), 'c1', OK))).toBe('ya_reclamado');
    expect(await codigo(reclamarTitularidad(deps(429, {}), 'c1', OK))).toBe('demasiados');
    expect(await codigo(reclamarTitularidad(deps(500, {}), 'c1', OK))).toBe('servidor');
  });
  it('ningún mensaje de error repite el identificador', async () => {
    try {
      await reclamarTitularidad(deps(409, { error: '20123456789' }), 'c1', OK);
    } catch (e) {
      expect(String((e as Error).message)).not.toContain('20123456789');
    }
  });
});

describe('validarReclamo', () => {
  it('exige largo y consentimiento', () => {
    expect(validarReclamo({ metodo: 'cuit', identificador: '1234', consentimiento: true })).toBeNull();
    expect(validarReclamo({ metodo: 'cuit', identificador: '123', consentimiento: true })).not.toBeNull();
    expect(validarReclamo({ metodo: 'cuit', identificador: 'x'.repeat(61), consentimiento: true })).not.toBeNull();
    expect(validarReclamo({ metodo: 'cuit', identificador: '1234', consentimiento: false })).not.toBeNull();
  });
});

describe('formatearFecha / estado', () => {
  it('declara «sin fecha» y formatea fechas válidas', () => {
    expect(formatearFecha(null)).toBe('sin fecha');
    expect(formatearFecha('basura')).toBe('sin fecha');
    expect(formatearFecha('2026-12-01T10:00:00.000Z')).toMatch(/2026/);
  });
  it('estados de titularidad en palabras', () => {
    expect(textoEstadoTitularidad('verificada')).toMatch(/verificada/i);
    expect(textoEstadoTitularidad('reclamada')).toMatch(/sin verificar/);
    expect(textoEstadoTitularidad('rechazada')).toMatch(/rechazada por moderación/i);
    expect(textoEstadoTitularidad('')).toMatch(/sin definir/);
  });
});

describe('textos visibles', () => {
  const CODIGOS: CodigoErrorMiComercio[] = ['sin_sesion', 'datos_invalidos', 'no_encontrado', 'ya_reclamado', 'demasiados', 'servidor', 'red'];
  it('todos los códigos tienen texto de vecino sin jerga', () => {
    for (const c of CODIGOS) {
      const t = mensajeErrorMiComercio(c);
      expect(t.length).toBeGreaterThan(10);
      expect(t).not.toMatch(JERGA);
    }
  });
  it('los textos fijos no usan jerga', () => {
    for (const t of [
      INTRO_MI_COMERCIO, TEXTO_CANAL_UNA_VIA, TEXTO_SIN_SESION_BANDEJA, TEXTO_SIN_COMERCIOS, TEXTO_SIN_MENSAJES,
      TEXTO_RECORTE, TEXTO_COMERCIO_NO_ESTA, TEXTO_BOTON_RECLAMAR, TEXTO_AYUDA_RECLAMO, TEXTO_CONSENTIMIENTO_RECLAMO, TEXTO_RECLAMO_LISTO,
      ...Object.values(ETIQUETA_METODO),
    ]) {
      expect(t).not.toMatch(JERGA);
    }
  });
  it('declara el canal de una sola vía (R15)', () => {
    expect(TEXTO_CANAL_UNA_VIA).toMatch(/una sola vía/);
  });
});
