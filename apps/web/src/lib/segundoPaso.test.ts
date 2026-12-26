import { describe, expect, it, vi } from 'vitest';
import { errorDeIngreso, esDeRepuesto, validarCodigo } from './ingresoCuenta';
import { claveLegible, crearClienteSegundoPaso, ErrorSegundoPaso, repuestosEnPalabras } from './segundoPaso';
import { CLAVE_TELEFONO_RECONOCIDO, CLAVE_TOKEN_SESION, crearSesion, SesionError } from './sesion';
import { hastaCuandoNoSePide } from './telefonoReconocido';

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

describe('lo que se dice del código al entrar', () => {
  const decir = (e: unknown, conCodigo = true) => errorDeIngreso(e, 'entrar', conCodigo);
  it('cuántos intentos quedan, y cuándo hay que esperar', async () => {
    const { sesion } = banco([{ status: 401, cuerpo: { success: false, segundo_paso: 'mal', quedan: 3 } }]);
    const mal = await sesion.iniciar('a@example.test', 'x', { codigo: '1', recordar: false }).catch((e: unknown) => e);
    expect(decir(mal)).toEqual({ texto: 'Ese código no es. Si ya lo usaste, esperá el próximo. Te quedan 3 intentos.' });
    // A uno de repuesto no se lo espera: se usa otro.
    expect(errorDeIngreso(mal, 'entrar', true, true)?.texto).toBe('Ese código no es, o ya lo usaste. Te quedan 3 intentos.');
    expect(['123 456', 'ABCDE-23456', undefined].map(esDeRepuesto)).toEqual([false, true, false]);
    expect(decir(new SesionError('codigo_malo', '', 1))?.texto).toContain('Te queda 1 intento.');
    for (const e of [new SesionError('codigo_malo', '', 0), new SesionError('demasiados_intentos', '')]) {
      expect(decir(e)).toMatchObject({ texto: expect.stringContaining('Esperá 5 minutos'), agotado: true });
    }
    expect(decir(new SesionError('demasiados_intentos', ''), false)).not.toHaveProperty('agotado');
    // La pantalla que se abre ya lo pide: no es un error.
    expect(decir(new SesionError('falta_codigo', ''), false)).toBeNull();
  });

  it('antes de mandarlo: 6 números, o 10 letras y números de repuesto', () => {
    for (const c of ['123456', '123 456']) expect(validarCodigo(c, false)).toBeNull();
    for (const c of ['', '12345', 'ABCDE-23456']) expect(validarCodigo(c, false)).toBe('Son 6 números.');
    for (const c of ['ABCDE-23456', 'abcde 23456']) expect(validarCodigo(c, true)).toBeNull();
    expect(validarCodigo('123456', true)).toMatch(/10 letras/);
  });

  it('con uno de repuesto, cuántos quedan; y si el teléfono dejó de reconocerse, se olvida', async () => {
    const { sesion, guardado } = banco([
      { status: 200, cuerpo: { success: true, data: { token: 't', usuario, repuestos_quedan: 7, dispositivo: 'd' } } },
      { status: 401, cuerpo: { success: false, segundo_paso: 'pedir' } },
    ]);
    expect(await sesion.iniciar('a@example.test', 'x')).toMatchObject({ repuestos_quedan: 7 });
    await sesion.iniciar('a@example.test', 'x').catch(() => {});
    expect(guardado.has(CLAVE_TELEFONO_RECONOCIDO)).toBe(false);
  });

  it('hasta cuándo no se pide en este teléfono', () => {
    const pase = (exp: number) => 'x.' + btoa(JSON.stringify({ exp })) + '.y';
    const con = (valor: string | null) => vi.stubGlobal('window', { localStorage: { getItem: () => valor } });
    con(pase(2000));
    expect(hastaCuandoNoSePide(1_000_000)?.getTime()).toBe(2_000_000);
    for (const v of [pase(500), 'roto', null]) {
      con(v);
      expect(hastaCuandoNoSePide(1_000_000)).toBeNull();
    }
    vi.unstubAllGlobals();
  });
});

describe('segundo paso en «Mi cuenta»', () => {
  it('cada falla dice qué hacer y no repite lo escrito', async () => {
    for (const [status, texto, corregir] of [
      [400, /ya lo usaste.*hora del teléfono/, 'codigo'],
      [401, /Ingresá de nuevo/, 'sesion'],
      [403, /no es tu contraseña/, 'contrasena'],
      [429, /unos minutos/, null],
      [500, /conexión/, null],
    ] as const) {
      const cliente = crearClienteSegundoPaso({
        token: () => 't',
        transporte: async () => ({ ok: false, status, json: async () => ({ success: false, error: 'interno' }) }),
      });
      const error = await cliente.quitar('mi-clave', '123456').catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ErrorSegundoPaso);
      expect((error as Error).message).toMatch(texto);
      // Dice a qué campo vuelve el foco.
      expect((error as ErrorSegundoPaso).corregir).toBe(corregir);
      expect((error as Error).message).not.toMatch(/mi-clave|123456|interno/);
    }
  });

  it('si la cuenta vende o modera, dice que no se puede sacar', async () => {
    const cliente = crearClienteSegundoPaso({
      token: () => 't',
      transporte: async () => ({ ok: false, status: 409, json: async () => ({ success: false, codigo: 'no_se_quita' }) }),
    });
    await expect(cliente.quitar('x', '123456')).rejects.toThrow('Si vendés, moderás o administrás, no se puede sacar.');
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

  it('cuántos repuestos quedan, y la clave para copiar a mano', () => {
    expect([0, 1, 8].map(repuestosEnPalabras)).toEqual(['No te queda ninguno. Hacé otros antes de necesitarlos.', 'Te queda 1.', 'Te quedan 8.']);
    expect(claveLegible('ABCDEFGHIJ')).toBe('ABCD EFGH IJ');
  });
});
