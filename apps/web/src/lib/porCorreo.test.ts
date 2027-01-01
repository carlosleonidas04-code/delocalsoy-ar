import { describe, expect, it, vi } from 'vitest';
import { correoIncompleto, crearClientePorCorreo, fallaAlPedir } from './porCorreo';

const cliente = (status: number) => {
  const transporte = vi.fn(async (_ruta: string, _init?: object) => ({ ok: status < 300, status, json: async () => ({}) }));
  return { transporte, c: crearClientePorCorreo(transporte) };
};

describe('lo que se hace desde un correo', () => {
  it('cada respuesta del servidor tiene su resultado', async () => {
    for (const [status, resultado] of [[200, 'listo'], [202, 'listo'], [400, 'datos'], [409, 'ocupado'], [410, 'no_sirve'], [429, 'demasiados'], [503, 'sin_correo'], [500, 'sin_conexion']] as const) {
      expect(await cliente(status).c.comprobar('x')).toBe(resultado);
    }
    expect(await crearClientePorCorreo(() => Promise.reject(new TypeError('red'))).pedirEnlace('a@b.ar')).toBe('sin_conexion');
  });

  it('el enlace va en el cuerpo y nunca en la dirección, que queda en los registros', async () => {
    const { transporte, c } = cliente(200);
    await c.pedirEnlace(' a@b.ar ');
    await c.comprobar('secreto');
    await c.ponerClave('secreto', 'nueva-larga');
    await c.abrir('confirmar', 'secreto');
    await c.abrir('cambiar', 'secreto');
    expect(transporte.mock.calls.map(([ruta]) => ruta)).toEqual(['/recuperar', '/recuperar/comprobar', '/recuperar/cambiar', '/correo/confirmar', '/correo/cambiar'].map((r) => '/api/auth' + r));
    expect(transporte).toHaveBeenNthCalledWith(1, expect.anything(), expect.objectContaining({ body: '{"email":"a@b.ar"}' }));
    expect(transporte).toHaveBeenNthCalledWith(3, expect.anything(), expect.objectContaining({ body: '{"enlace":"secreto","nueva":"nueva-larga"}' }));
  });

  it('«No fui yo» distingue si llegó a tiempo', async () => {
    const con = (a_tiempo: boolean) => crearClientePorCorreo(async () => ({ ok: true, status: 200, json: async () => ({ data: { a_tiempo } }) })).abrir('no-fui-yo', 'x');
    expect([await con(true), await con(false)]).toEqual(['listo', 'tarde']);
  });

  it('antes de pedirlo mira que el correo esté entero, y dice por qué no se pudo', () => {
    expect(['', 'ana', 'ana@casa', 'ana @casa.ar'].every(correoIncompleto)).toBe(true);
    expect(correoIncompleto(' ana@casa.ar ')).toBe(false);
    expect(fallaAlPedir('demasiados')).toMatch(/unos minutos/);
    expect(fallaAlPedir('sin_correo')).toMatch(/Todavía no podemos/);
    expect(fallaAlPedir('no_sirve')).toMatch(/conexión/);
  });
});
