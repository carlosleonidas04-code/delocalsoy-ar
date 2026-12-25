import { describe, expect, it } from 'vitest';
import { claveLegible, crearClienteSegundoPaso, ErrorSegundoPaso, textoEstado } from './segundoPaso';
import { CLAVE_TELEFONO_RECONOCIDO, CLAVE_TOKEN_SESION, crearSesion } from './sesion';

function banco(respuestas: Array<{ status: number; cuerpo: unknown }>) {
  const guardado = new Map<string, string>();
  const enviados: Array<Record<string, unknown>> = [];
  const sesion = crearSesion({
    almacen: {
      getItem: (k) => guardado.get(k) ?? null,
      setItem: (k, v) => void guardado.set(k, v),
      removeItem: (k) => void guardado.delete(k),
    },
    transporte: async (ruta, init) => {
      if (ruta === '/api/auth/salir') return { ok: true, status: 200, json: async () => ({ success: true }) };
      enviados.push(JSON.parse(init?.body ?? '{}'));
      const r = respuestas.shift()!;
      return { ok: r.status < 300, status: r.status, json: async () => r.cuerpo };
    },
  });
  return { sesion, guardado, enviados };
}
const usuario = { id: 'u1', email: 'a@example.test', rol: 'moderador', display_name: null };

describe('entrar con el segundo paso', () => {
  it('distingue contraseña mala, código que falta y código que no sirve', async () => {
    const { sesion, guardado } = banco([
      { status: 401, cuerpo: { success: false } },
      { status: 401, cuerpo: { success: false, segundo_paso: 'pedir' } },
      { status: 401, cuerpo: { success: false, segundo_paso: 'mal' } },
    ]);
    for (const codigo of ['credenciales', 'falta_codigo', 'codigo_malo']) {
      await expect(sesion.iniciar('a@example.test', 'x')).rejects.toMatchObject({ codigo });
    }
    expect(guardado.size).toBe(0);
  });

  it('manda el código, guarda el teléfono reconocido y lo presenta la próxima vez', async () => {
    const { sesion, guardado, enviados } = banco([
      { status: 200, cuerpo: { success: true, data: { token: 't1', usuario, dispositivo: 'd1' } } },
      { status: 200, cuerpo: { success: true, data: { token: 't2', usuario } } },
    ]);
    await sesion.iniciar('a@example.test', 'x', { codigo: '123456', recordar: true });
    expect(Object.fromEntries(guardado)).toEqual({ [CLAVE_TOKEN_SESION]: 't1', [CLAVE_TELEFONO_RECONOCIDO]: 'd1' });
    sesion.cerrarSesion();
    await sesion.iniciar('a@example.test', 'x');
    expect(enviados).toEqual([
      { email: 'a@example.test', password: 'x', codigo: '123456', recordar: true },
      { email: 'a@example.test', password: 'x', dispositivo: 'd1' },
    ]);
  });

  it('avisa si modera y todavía no lo activó', async () => {
    const { sesion } = banco([
      { status: 200, cuerpo: { success: true, data: { token: 't', usuario: { ...usuario, rol: 'ciudadano', segundo_paso: 'configurar' } } } },
    ]);
    expect(await sesion.iniciar('a@example.test', 'x')).toMatchObject({ rol: 'ciudadano', falta_segundo_paso: true });
  });
});

describe('segundo paso en «Mi cuenta»', () => {
  it('cada falla dice qué hacer y no repite lo escrito', async () => {
    for (const [status, texto] of [[400, /esperá a que cambie/i], [403, /no es tu contraseña/], [429, /unos minutos/], [500, /conexión/]] as const) {
      const cliente = crearClienteSegundoPaso({
        token: () => 't',
        transporte: async () => ({ ok: false, status, json: async () => ({ success: false, error: 'interno' }) }),
      });
      const error = await cliente.quitar('mi-clave', '123456').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ErrorSegundoPaso);
      expect((error as Error).message).toMatch(texto);
      expect((error as Error).message).not.toMatch(/mi-clave|123456|interno/);
    }
  });

  it('sin el código del rol, explica a quién pedirlo', async () => {
    const enviados: string[] = [];
    const cliente = crearClienteSegundoPaso({
      token: () => 't',
      transporte: async (_ruta, init) => {
        enviados.push(init?.body ?? '');
        return { ok: false, status: 403, json: async () => ({ success: false }) };
      },
    });
    await expect(cliente.activar('123456', '')).rejects.toThrow(/quien te lo dio/);
    expect(enviados).toEqual(['{"codigo":"123456"}']);
  });

  it('textos del estado y clave para copiar a mano', () => {
    expect(textoEstado({ activo: false, repuestos: 0, obligatorio: true })).toMatch(/entrás como cualquier vecino/);
    expect(textoEstado({ activo: true, repuestos: 1, obligatorio: false })).toMatch(/Te queda 1 código de repuesto/);
    expect(textoEstado({ activo: true, repuestos: 0, obligatorio: false })).toMatch(/No te quedan/);
    expect(claveLegible('ABCDEFGHIJ')).toBe('ABCD EFGH IJ');
  });
});
