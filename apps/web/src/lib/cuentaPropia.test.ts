import { describe, expect, it, vi } from 'vitest';
import { correoTapado, crearClienteCuentaPropia, revisarBorrado, revisarContrasena, revisarCorreo, revisarNombre, tieneRol, vaciarTelefono } from './cuentaPropia';

const cliente = (status: number, data?: unknown) => {
  const transporte = vi.fn(async (_ruta: string, _init?: object) => ({ ok: status < 300, status, json: async () => ({ success: status < 300, data, error: 'interno' }) }));
  return { transporte, c: crearClienteCuentaPropia({ transporte, token: () => 'pase' }) };
};
const falla = (p: Promise<unknown>) => p.then(() => null, (e: unknown) => e as { message: string; corregir: string | null });

describe('corregir los datos y borrar la cuenta', () => {
  it('antes de mandar, dice qué falta y dónde', () => {
    expect(revisarNombre('  ab ')).toMatchObject({ corregir: 'nombre' });
    expect(revisarNombre('Ana')).toBeNull();
    expect(revisarContrasena('', 'larga-de-verdad')).toMatchObject({ corregir: 'actual' });
    expect(revisarContrasena('x', 'corta')).toMatchObject({ corregir: 'nueva' });
    expect(revisarContrasena('x', 'larga-de-verdad')).toBeNull();
    expect(revisarBorrado('', true)).toMatchObject({ corregir: 'contrasena' });
    expect(revisarBorrado('x', false)).toMatchObject({ corregir: 'entiendo' });
    expect(revisarBorrado('x', true)).toBeNull();
  });

  it('cada falla del servidor dice qué hacer, sin repetir lo escrito', async () => {
    for (const [status, texto, corregir] of [
      [401, /Ingresá de nuevo/, 'sesion'],
      [403, /no es tu contraseña/, 'contrasena'],
      [409, /cambiaron recién/, null],
      [429, /unos minutos/, null],
      [500, /conexión/, null],
    ] as const) {
      const e = await falla(cliente(status).c.borrar('mi-clave'));
      expect(e?.message).toMatch(texto);
      expect(e?.message).not.toMatch(/mi-clave|interno/);
      expect(e?.corregir).toBe(corregir);
    }
    expect(await falla(cliente(403).c.cambiarContrasena('a', 'b'))).toMatchObject({ corregir: 'actual' });
    expect(await falla(cliente(400).c.cambiarNombre('a'))).toMatchObject({ corregir: 'nombre' });
  });

  it('el correo nuevo se pide con la contraseña, y cada falla marca su campo', async () => {
    expect(revisarCorreo('ana@casa', 'x')).toMatchObject({ corregir: 'correo' });
    expect(revisarCorreo('ana@casa.ar', '')).toMatchObject({ corregir: 'correo-contrasena' });
    expect(revisarCorreo('ana@casa.ar', 'x')).toBeNull();
    for (const [status, corregir] of [[400, 'correo'], [403, 'correo-contrasena'], [409, 'correo'], [401, 'sesion'], [503, null]] as const) {
      expect(await falla(cliente(status).c.cambiarCorreo('ana@casa.ar', 'x'))).toMatchObject({ corregir });
    }
    expect((await falla(cliente(503).c.pedirConfirmar()))?.message).toMatch(/Todavía no podemos mandar correos/);
    expect(await cliente(200, { confirmado: true }).c.pedirConfirmar()).toBe(true);
  });

  it('dice cuándo no se sabe si llegó a hacerse', async () => {
    for (const [status, sinRespuesta] of [[401, false], [403, false], [500, true], [504, true]] as const) {
      expect(await falla(cliente(status).c.borrar('x'))).toMatchObject({ sinRespuesta });
    }
    const cortada = crearClienteCuentaPropia({ transporte: () => Promise.reject(new TypeError('red')), token: () => 'pase' });
    expect(await falla(cortada.borrar('x'))).toMatchObject({ corregir: null, sinRespuesta: true });
  });

  it('manda lo justo, con la sesión', async () => {
    const { transporte, c } = cliente(200, { borrada: true, textos_a_revisar: 3 });
    expect(await c.borrar('mi-clave', true)).toBe(3);
    expect(transporte).toHaveBeenCalledWith('/api/me/borrar', expect.objectContaining({ method: 'POST', body: '{"password":"mi-clave","entiendo":true,"revisar_textos":true}', headers: expect.objectContaining({ Authorization: 'Bearer pase' }) }));
  });

  it('el correo se muestra tapado', () => {
    expect(correoTapado('vecina.larga@ejemplo.com')).toBe('v•••••@ejemplo.com');
    expect(correoTapado('v@ejemplo.com')).toBe('v•••••@ejemplo.com');
  });

  it('tiene rol también quien todavía no activó el segundo paso', () => {
    expect([{ rol: 'moderador' }, { rol: 'admin' }, { rol: 'ciudadano', falta_segundo_paso: true }, { rol: 'ciudadano' }, { rol: 'visitante' }].map((u) => tieneRol(u as never))).toEqual([true, true, true, false, false]);
  });

  it('al borrar, en el teléfono queda solo cómo se ve', () => {
    const guardado = {
      'delocalsoy.tema': '1', 'delocalsoy.como-se-ve': '1', 'delocalsoy.bienvenida-vista': '1', 'de-otra-pagina': '1',
      'delocalsoy.lugar': '1', 'delocalsoy.sesion.telefono': '1', delocalsoy_merchant_products_v2_x: '1', 'delocalsoy.cola-relevamiento.v1': '1',
    } as Record<string, unknown>;
    Object.defineProperty(guardado, 'removeItem', { value: (k: string) => delete guardado[k] });
    vaciarTelefono(() => guardado as unknown as Storage);
    expect(Object.keys(guardado)).toEqual(['delocalsoy.tema', 'delocalsoy.como-se-ve', 'delocalsoy.bienvenida-vista', 'de-otra-pagina']);
    expect(() => vaciarTelefono(() => { throw new Error('bloqueado'); })).not.toThrow();
  });
});
