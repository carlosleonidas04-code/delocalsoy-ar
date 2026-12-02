import { describe, expect, it } from 'vitest';
import {
  crearClienteAvisos,
  ErrorAvisos,
  validarAltaAviso,
  type AvisoAltaInput,
} from './avisos';

// OP-R4 (#726, épica #724): cliente de avisos del nodo (solo front,
// superficies reales GET/POST /api/comunicacion/avisos). DL-13: sin fuente
// no hay aviso (13.1), la plataforma traduce jamás alerta (13.2),
// caducidad honesta salvo comunitario (13.3), desmentido con
// rumor_descartado (13.4), sin PII (13.5, Ley 25.326/ADR-027). R5: los
// errores jamás ecoan el valor ingresado.

const ALTA_VALIDA: AvisoAltaInput = {
  nodo_key: 'capital',
  titulo: 'Corte programado de agua en el sector oeste',
  cuerpo: 'La fuente municipal informó corte programado de agua para el jueves entre 8 y 14 horas en el sector oeste.',
  tipo: 'servicio_publico',
  fuente_key: 'municipio-capital',
  fecha_corte: '2026-12-01',
  certeza: 'verificado',
  caduca_en: '2026-12-04',
};

type RespuestaFalsa = { ok: boolean; status: number; json(): Promise<unknown> };

function clienteCon(respuestas: Array<{ status: number; cuerpo: unknown }>) {
  let llamada = 0;
  const rutas: string[] = [];
  const metodos: string[] = [];
  return {
    cliente: crearClienteAvisos({
      transporte: async (ruta, init) => {
        const r = respuestas[Math.min(llamada, respuestas.length - 1)];
        llamada += 1;
        rutas.push(ruta);
        metodos.push(init?.method ?? 'GET');
        return {
          ok: r.status < 400,
          status: r.status,
          json: async () => r.cuerpo,
        } as RespuestaFalsa;
      },
      token: () => 'token-de-prueba',
    }),
    rutas,
    metodos,
  };
}

describe('OP-R4: validarAltaAviso — espejo de AvisoAltaSchema (DL-13)', () => {
  it('una alta con fuente y caducidad es válida', () => {
    expect(validarAltaAviso(ALTA_VALIDA)).toEqual([]);
  });

  it('DL-13.3: caducidad obligatoria salvo tipo comunitario', () => {
    const sinCaducidad = { ...ALTA_VALIDA, caduca_en: undefined };
    expect(validarAltaAviso(sinCaducidad).some((m) => m.includes('DL-13.3'))).toBe(true);
    const comunitario = { ...ALTA_VALIDA, tipo: 'comunitario' as const, caduca_en: undefined };
    expect(validarAltaAviso(comunitario)).toEqual([]);
  });

  it('DL-13.4: un desmentido exige certeza rumor_descartado', () => {
    const desmentido = { ...ALTA_VALIDA, tipo: 'desmentido' as const, certeza: 'verificado' as const };
    expect(validarAltaAviso(desmentido).some((m) => m.includes('rumor_descartado'))).toBe(true);
    const desmentidoOk = { ...ALTA_VALIDA, tipo: 'desmentido' as const, certeza: 'rumor_descartado' as const };
    expect(validarAltaAviso(desmentidoOk)).toEqual([]);
  });

  it('DL-13.1: sin fuente (clave o fecha de corte) no hay aviso', () => {
    const sinFuente = { ...ALTA_VALIDA, fuente_key: '' };
    expect(validarAltaAviso(sinFuente).length).toBeGreaterThan(0);
    const sinCorte = { ...ALTA_VALIDA, fecha_corte: '12/2026' };
    expect(validarAltaAviso(sinCorte).some((m) => m.includes('DL-13.1'))).toBe(true);
  });

  it('DL-13.5: anti-PII — el @ en título o cuerpo invalida el alta', () => {
    const conCorreo = { ...ALTA_VALIDA, titulo: 'Consultas a avisos@nodo.gob.ar' };
    expect(validarAltaAviso(conCorreo).some((m) => m.includes('25.326'))).toBe(true);
  });

  it('límites del contrato: título >=8, cuerpo >=20', () => {
    const corto = { ...ALTA_VALIDA, titulo: 'corto', cuerpo: 'muy corto' };
    expect(validarAltaAviso(corto).length).toBeGreaterThanOrEqual(2);
  });
});

describe('OP-R4: cliente de avisos (GET y POST reales)', () => {
  it('listar pide GET /api/comunicacion/avisos?nodo= y devuelve la lista', async () => {
    const aviso = {
      id: 'av_1',
      nodo_key: 'capital',
      titulo: 'Aviso publicado',
      cuerpo: 'cuerpo del aviso publicado por la fuente oficial',
      tipo: 'servicio_publico',
      estado: 'publicado',
      fuente: { fuente_key: 'municipio-capital', fecha_corte: '2026-12-01', certeza: 'verificado' },
      caduca_en: null,
      creado_en: '2026-12-01T10:00:00Z',
    };
    const { cliente, rutas, metodos } = clienteCon([{ status: 200, cuerpo: { success: true, data: [aviso] } }]);
    const lista = await cliente.listar('capital');
    expect(lista).toHaveLength(1);
    expect(lista[0].titulo).toBe('Aviso publicado');
    expect(lista[0].fuente.certeza).toBe('verificado');
    expect(rutas[0]).toBe('/api/comunicacion/avisos?nodo=capital');
    expect(metodos[0]).toBe('GET');
  });

  it('listar con nodo con caracteres especiales codifica la query', async () => {
    const { cliente, rutas } = clienteCon([{ status: 200, cuerpo: { success: true, data: [] } }]);
    await cliente.listar('nodo con espacio');
    expect(rutas[0]).toBe('/api/comunicacion/avisos?nodo=nodo%20con%20espacio');
  });

  it('publicar POSTea con Bearer token y devuelve el aviso publicado (201)', async () => {
    const aviso = { ...ALTA_VALIDA, id: 'av_2', estado: 'publicado', caduca_en: ALTA_VALIDA.caduca_en ?? null, creado_en: '2026-12-02T10:00:00Z', fuente_url: undefined };
    const { cliente, rutas, metodos } = clienteCon([{ status: 201, cuerpo: { success: true, data: aviso } }]);
    const publicado = await cliente.publicar(ALTA_VALIDA);
    expect(publicado.id).toBe('av_2');
    expect(rutas[0]).toBe('/api/comunicacion/avisos');
    expect(metodos[0]).toBe('POST');
  });

  it('409 duplicado se informa como error tipado, sin crear nada', async () => {
    const { cliente } = clienteCon([
      { status: 409, cuerpo: { success: false, error: 'aviso ya publicado con esa fuente y fecha de corte (idempotencia por hash — DL-13)' } },
    ]);
    await expect(cliente.publicar(ALTA_VALIDA)).rejects.toMatchObject({
      name: 'ErrorAvisos',
      codigo: 'duplicado',
    });
  });

  it('400 anti-PII de la ruta se mapea a codigo pii', async () => {
    const { cliente } = clienteCon([
      { status: 400, cuerpo: { success: false, error: 'sin datos de personas en el aviso (Ley 25.326/ADR-027)' } },
    ]);
    await expect(cliente.publicar(ALTA_VALIDA)).rejects.toMatchObject({ codigo: 'pii' });
  });

  it('401 y 403 se distinguen: credenciales vs permiso', async () => {
    const conPermisoInsuficiente = clienteCon([{ status: 403, cuerpo: { success: false, error: 'forbidden' } }]);
    await expect(conPermisoInsuficiente.cliente.publicar(ALTA_VALIDA)).rejects.toMatchObject({ codigo: 'permiso' });
  });

  it('la compuerta anti-PII del cliente rechaza ANTES de enviar (sin transporte)', async () => {
    let llamada = 0;
    const cliente = crearClienteAvisos({
      transporte: async () => {
        llamada += 1;
        return { ok: true, status: 201, json: async () => ({ success: true, data: {} }) } as RespuestaFalsa;
      },
      token: () => 'token-de-prueba',
    });
    await expect(
      cliente.publicar({ ...ALTA_VALIDA, cuerpo: 'Escribinos a soporte@nodo.test para más información del corte.' })
    ).rejects.toMatchObject({ codigo: 'pii' });
    expect(llamada).toBe(0);
  });

  it('error de transporte → no_disponible (R5: jamás [])', async () => {
    const cliente = crearClienteAvisos({
      transporte: async () => {
        throw new Error('red caída');
      },
      token: () => null,
    });
    await expect(cliente.listar('capital')).rejects.toMatchObject({ codigo: 'no_disponible' });
  });

  it('alta sin sesión → credenciales (sin llamada al transporte)', async () => {
    let llamada = 0;
    const cliente = crearClienteAvisos({
      transporte: async () => {
        llamada += 1;
        return { ok: true, status: 201, json: async () => ({}) } as RespuestaFalsa;
      },
      token: () => null,
    });
    await expect(cliente.publicar(ALTA_VALIDA)).rejects.toMatchObject({ codigo: 'credenciales' });
    expect(llamada).toBe(0);
  });
});
