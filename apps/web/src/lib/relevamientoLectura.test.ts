import { describe, expect, it } from 'vitest';
import {
  cargarAccesibilidadLectura,
  ErrorRelevamiento,
  parseAccesibilidadLectura,
} from './relevamientoLectura';

const CUERPO_OK = {
  success: true,
  data: {
    nodo_key: 'capital',
    generado_en: '2026-11-29T12:00:00.000Z',
    regla: 'Conteos con cobertura y fecha — jamás puntajes globales (R5/ADR-036)',
    features_por_capa: [{ capa: 'sidewalks', total: 18, por_estado: { declared: 18 } }],
    features_por_fuente: [{ fuente: 'repavimentacion_microcentro_2026', total: 18 }],
    tramos_vereda: {
      priorizados: 18,
      con_relevamiento: 0,
      cobertura: '0 de 18 tramos priorizados cuentan con relevamiento',
      fecha_corte: '2026-11-29T12:00:00.000Z',
      cautela: 'anuncio ≠ obra: el estado por tramo exige verificación municipal (R15)',
    },
  },
};

/** Transporte falso: respuesta HTTP mínima sin red (mismo espíritu que el cliente del A1). */
function transporteFalso(respuesta: { status: number; cuerpo?: unknown; falla?: boolean }) {
  return (async () => {
    if (respuesta.falla) throw new Error('red caída');
    return {
      ok: respuesta.status >= 200 && respuesta.status < 300,
      status: respuesta.status,
      json: async () => respuesta.cuerpo,
    } as unknown as Response;
  }) as unknown as Parameters<typeof cargarAccesibilidadLectura>[1];
}

describe('REF-R10a (#670, épica REF #633) — lectura de la capa de relevamiento', () => {
  it('parsea el dashboard y preserva la cobertura textual tal como la emite la fuente', () => {
    const lectura = parseAccesibilidadLectura(CUERPO_OK.data);
    expect(lectura.nodo_key).toBe('capital');
    expect(lectura.tramos_vereda.priorizados).toBe(18);
    expect(lectura.tramos_vereda.con_relevamiento).toBe(0);
    expect(lectura.tramos_vereda.cobertura).toBe('0 de 18 tramos priorizados cuentan con relevamiento');
    expect(lectura.features_por_fuente).toHaveLength(1);
    expect(lectura.features_por_fuente[0].fuente).toBe('repavimentacion_microcentro_2026');
  });

  it('null ≠ 0: con_relevamiento ausente es sin dato, jamás un cero (R15)', () => {
    const lectura = parseAccesibilidadLectura({ tramos_vereda: { priorizados: 18 } });
    expect(lectura.tramos_vereda.con_relevamiento).toBeNull();
    expect(lectura.tramos_vereda.priorizados).toBe(18);
    expect(lectura.tramos_vereda.cobertura).toBeNull();
  });

  it('carga el dashboard con sobre {success, data} y 200', async () => {
    const lectura = await cargarAccesibilidadLectura('capital', transporteFalso({ status: 200, cuerpo: CUERPO_OK }));
    expect(lectura.tramos_vereda.con_relevamiento).toBe(0);
    expect(lectura.regla).toContain('jamás puntajes globales');
  });

  it('404 → error tipado «nodo» (R15: el nodo inexistente es 404)', async () => {
    const promesa = cargarAccesibilidadLectura('fantasma', transporteFalso({ status: 404, cuerpo: { success: false } }));
    await expect(promesa).rejects.toBeInstanceOf(ErrorRelevamiento);
    await promesa.catch((e: ErrorRelevamiento) => {
      expect(e.codigo).toBe('nodo');
    });
  });

  it('fallo de red → error tipado «no_disponible», sin inventar datos', async () => {
    const promesa = cargarAccesibilidadLectura('capital', transporteFalso({ status: 0, falla: true }));
    await expect(promesa).rejects.toBeInstanceOf(ErrorRelevamiento);
    await promesa.catch((e: ErrorRelevamiento) => {
      expect(e.codigo).toBe('no_disponible');
    });
  });
});
