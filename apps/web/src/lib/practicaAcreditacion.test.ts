import { describe, expect, it } from 'vitest';
import {
  capacidadesA3,
  crearClienteA3,
  MATRIZ_PERMISOS_A3,
  type AcreditacionPractica,
} from './artefactoA3';
import type { EstadoSesion , RolPlataforma } from './sesion';

// OP-R2 (#727, épica #724): tarjeta «Acreditar práctica» en A3 (solo front,
// contrato real POST /api/practicas/acreditar). R15: los errores jamás
// ecoan el valor ingresado; el mandato NUNCA se muestra (solo su hash
// server-side, Ley 25.326/ADR-027).

const PAYLOAD: AcreditacionPractica = {
  usuario_id: 'usr_vecino_0001',
  mandato: 'resolución de la DH que acredita la práctica territorial del vecino',
  referente: { rol: 'REFERENTE_COMUNITARIO', consentimiento_confirmado: true },
};

function sesionDe(rol: RolPlataforma | 'admin'): EstadoSesion {
  return {
    tipo: 'sesion',
    usuario: { id: 'usr_admin_0001', email: 'admin@nodo.test', rol: rol as RolPlataforma, display_name: null },
  };
}

type RespuestaFalsa = { ok: boolean; status: number; json(): Promise<unknown> };

function clienteCon(respuestas: Array<{ status: number; cuerpo: unknown }>) {
  let llamada = 0;
  return crearClienteA3({
    transporte: async () => {
      const r = respuestas[Math.min(llamada, respuestas.length - 1)];
      llamada += 1;
      return {
        ok: r.status < 400,
        status: r.status,
        json: async () => r.cuerpo,
      } as RespuestaFalsa;
    },
    token: () => 'token-de-prueba',
  });
}

describe('OP-R2: acreditar práctica (épica #724, #727)', () => {
  it('matriz: administrar SOLO para admin', () => {
    const fila = MATRIZ_PERMISOS_A3.acreditar_practica;
    expect(fila.admin).toBe('administrar');
    expect(fila.moderador).toBeNull();
    expect(fila.gestor).toBeNull();
    expect(fila.custodio_territorial).toBeNull();
    expect(fila.visitante).toBeNull();
  });

  it('capacidades: puedeAcreditarPractica solo para admin con sesión', () => {
    expect(capacidadesA3(sesionDe('admin')).puedeAcreditarPractica).toBe(true);
    expect(capacidadesA3(sesionDe('moderador')).puedeAcreditarPractica).toBe(false);
    expect(capacidadesA3(sesionDe('ciudadano')).puedeAcreditarPractica).toBe(false);
    expect(capacidadesA3({ tipo: 'sin_sesion' }).puedeAcreditarPractica).toBe(false);
    expect(capacidadesA3({ tipo: 'demo_sintetico', etiqueta: 'SINTETICO' }).puedeAcreditarPractica).toBe(false);
  });

  it('la llamada POSTea /api/practicas/acreditar con el payload JSON', async () => {
    let capturada: { ruta: string; metodo: string } | null = null;
    const cliente = crearClienteA3({
      transporte: async (ruta, init) => {
        capturada = { ruta, metodo: init?.method ?? 'GET' };
        return {
          ok: true,
          status: 201,
          json: async () => ({ success: true, data: { practica_acreditada: true } }),
        };
      },
      token: () => 'token-de-prueba',
    });
    await cliente.acreditarPractica(PAYLOAD);
    const capturadaFija = capturada as { ruta: string; metodo: string } | null;
    expect(capturadaFija?.ruta).toBe('/api/practicas/acreditar');
    expect(capturadaFija?.metodo).toBe('POST');
  });

  it('201 devuelve la data de la acreditación', async () => {
    const cliente = clienteCon([
      {
        status: 201,
        cuerpo: {
          success: true,
          data: { practica_acreditada: true, practica_acreditada_en: '2026-12-02T00:00:00.000Z' },
        },
      },
    ]);
    const r = await cliente.acreditarPractica(PAYLOAD);
    expect(r.practica_acreditada).toBe(true);
  });

  it('errores tipados honestos: 400 PII/zod · 401 · 403 · 404', async () => {
    await expect(
      clienteCon([{ status: 400, cuerpo: { success: false, error: 'payload rechazado: contiene datos personales identificables (email)' } }]).acreditarPractica(PAYLOAD)
    ).rejects.toMatchObject({ codigo: 'pii' });
    await expect(
      clienteCon([{ status: 400, cuerpo: { success: false, error: 'datos inválidos' } }]).acreditarPractica(PAYLOAD)
    ).rejects.toMatchObject({ codigo: 'datos' });
    await expect(
      clienteCon([{ status: 401, cuerpo: { success: false, error: 'sin sesión' } }]).acreditarPractica(PAYLOAD)
    ).rejects.toMatchObject({ codigo: 'credenciales' });
    await expect(
      clienteCon([{ status: 403, cuerpo: { success: false, error: 'prohibido' } }]).acreditarPractica(PAYLOAD)
    ).rejects.toMatchObject({ codigo: 'permiso' });
    await expect(
      clienteCon([{ status: 404, cuerpo: { success: false, error: 'usuario no encontrado' } }]).acreditarPractica(PAYLOAD)
    ).rejects.toMatchObject({ codigo: 'no_encontrado' });
  });

  it('ningún error ecoa el valor ingresado (mandato y código de cuenta)', async () => {
    for (const status of [400, 401, 403, 404, 500]) {
      const cliente = clienteCon([{ status, cuerpo: { success: false, error: 'fallo' } }]);
      let fallo = false;
      try {
        await cliente.acreditarPractica(PAYLOAD);
      } catch (e) {
        fallo = true;
        const mensaje = e instanceof Error ? e.message : String(e);
        expect(mensaje).not.toContain(PAYLOAD.mandato);
        expect(mensaje).not.toContain(PAYLOAD.usuario_id);
      }
      expect(fallo).toBe(true);
    }
  });
});
