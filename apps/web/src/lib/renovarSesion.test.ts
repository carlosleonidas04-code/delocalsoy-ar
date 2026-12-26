import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLAVE_TOKEN_SESION, crearSesion } from './sesion';

// WP-8.1: el pase que vence se renueva y el pedido se repite, sin que la pantalla se entere.
type Api = (ruta: string, init?: RequestInit) => Response | Promise<Response>;
const json = (status: number, cuerpo: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(cuerpo), { status, headers });
const vencido = () => json(401, { success: false }, { 'WWW-Authenticate': 'Bearer' });
const paseDe = (init?: RequestInit) => new Headers(init?.headers).get('Authorization');
const con = (pase: string, extra: RequestInit = {}) => ({ ...extra, headers: { Authorization: 'Bearer ' + pase } });

const datos = new Map<string, string>();
const localStorage = {
  getItem: (k: string) => datos.get(k) ?? null,
  setItem: (k: string, v: string) => void datos.set(k, v),
  removeItem: (k: string) => void datos.delete(k),
  clear: () => datos.clear(),
};
/** Una sola cookie: ponerla con max-age=0 la borra. */
const document = {
  valor: '',
  get cookie() {
    return this.valor;
  },
  set cookie(c: string) {
    this.valor = c.includes('max-age=0') ? '' : c.split(';')[0];
  },
};
const window = { localStorage, fetch: undefined as unknown as typeof fetch };
let llamadas: string[] = [];
async function montar(api: Api) {
  llamadas = [];
  window.fetch = vi.fn(async (ruta, init) => {
    llamadas.push(String(ruta));
    return api(String(ruta), init);
  }) as typeof fetch;
  vi.resetModules();
  const m = await import('./renovarSesion');
  m.instalarRenovacion();
  return m;
}
/** Una API donde sirve solo el pase «nuevo». */
const apiNormal: Api = (ruta, init) =>
  ruta === '/api/auth/renovar'
    ? json(200, { success: true, data: { token: 'nuevo' } })
    : paseDe(init) === 'Bearer nuevo'
      ? json(200, { success: true, cuerpo: init?.body ?? null })
      : vencido();

describe('renovar la sesión', () => {
  beforeEach(() => {
    vi.stubGlobal('window', window);
    vi.stubGlobal('document', document);
    localStorage.setItem(CLAVE_TOKEN_SESION, 'viejo');
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.valor = '';
  });

  it('con el pase vencido pide otro y repite el mismo pedido, con lo escrito', async () => {
    await montar(apiNormal);
    const res = await window.fetch('/api/reportes', con('viejo', { method: 'POST', body: 'lo que escribí' }));
    expect(await res.json()).toEqual({ success: true, cuerpo: 'lo que escribí' });
    expect(llamadas).toEqual(['/api/reportes', '/api/auth/renovar', '/api/reportes']);
    expect(localStorage.getItem(CLAVE_TOKEN_SESION)).toBe('nuevo');
  });

  it('varios pedidos a la vez renuevan una sola vez', async () => {
    await montar(apiNormal);
    const todos = await Promise.all(['a', 'b', 'c'].map((r) => window.fetch('/api/' + r, con('viejo'))));
    expect(todos.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(llamadas.filter((r) => r === '/api/auth/renovar')).toHaveLength(1);
  });

  it('si la sesión larga también venció, llega el 401 y no insiste', async () => {
    await montar(() => vencido());
    expect((await window.fetch('/api/auth/me', con('viejo'))).status).toBe(401);
    expect(llamadas).toEqual(['/api/auth/me', '/api/auth/renovar']);
  });

  it('si no se pudo renovar por una falla, no parece que la sesión se cerró', async () => {
    await montar((ruta) => (ruta === '/api/auth/renovar' ? json(503, { success: false }) : vencido()));
    expect((await window.fetch('/api/auth/me', con('viejo'))).status).toBe(503);
    await montar((ruta) => {
      if (ruta === '/api/auth/renovar') throw new TypeError('sin red');
      return vencido();
    });
    await expect(window.fetch('/api/auth/me', con('viejo'))).rejects.toThrow('sin red');
    expect(localStorage.getItem(CLAVE_TOKEN_SESION)).toBe('viejo');
  });

  it('si renovar falla con varios pedidos a la vez, cada uno puede leer la respuesta', async () => {
    await montar((ruta) => (ruta === '/api/auth/renovar' ? json(503, { error: 'no se pudo' }) : vencido()));
    const todos = await Promise.all(['a', 'b', 'c'].map((r) => window.fetch('/api/' + r, con('viejo'))));
    expect(await Promise.all(todos.map((r) => r.json()))).toEqual(Array(3).fill({ error: 'no se pudo' }));
  });

  it('con lo guardado bloqueado por el navegador, los pedidos públicos salen igual', async () => {
    const bloqueado = () => {
      throw new DOMException('bloqueado', 'SecurityError');
    };
    vi.stubGlobal('window', { ...window, get localStorage() { return bloqueado(); } });
    const w = globalThis.window;
    llamadas = [];
    w.fetch = vi.fn(async (ruta) => {
      llamadas.push(String(ruta));
      return json(200, { success: true });
    }) as typeof fetch;
    vi.resetModules();
    document.cookie = 'dls_hay_sesion=1; path=/';
    const m = await import('./renovarSesion');
    m.instalarRenovacion();
    await expect(m.recuperarSesion()).resolves.toBeUndefined();
    expect((await w.fetch('/api/comercios')).status).toBe(200);
    expect(llamadas).toContain('/api/comercios');
  });

  it('no toca otros 401, otras claves ni otros sitios', async () => {
    await montar(() => json(401, { success: false }));
    await window.fetch('/api/x', con('viejo'));
    expect(llamadas).toEqual(['/api/x']);
    await montar(() => vencido());
    await window.fetch('/api/x', con('otra-clave'));
    await window.fetch('https://otro.example/api/x', con('viejo'));
    await window.fetch('/api/x');
    expect(llamadas).toEqual(['/api/x', 'https://otro.example/api/x', '/api/x']);
  });

  it('si se sale mientras se renueva, el pase nuevo no se guarda', async () => {
    await montar((ruta) => {
      if (ruta !== '/api/auth/renovar') return vencido();
      localStorage.removeItem(CLAVE_TOKEN_SESION);
      return json(200, { success: true, data: { token: 'nuevo' } });
    });
    expect((await window.fetch('/api/x', con('viejo'))).status).toBe(401);
    expect(localStorage.getItem(CLAVE_TOKEN_SESION)).toBeNull();
  });

  it('si el navegador borró el pase pero quedó la señal, lo recupera al abrir; sin señal no pregunta', async () => {
    localStorage.clear();
    let m = await montar(apiNormal);
    await m.recuperarSesion();
    expect(llamadas).toEqual([]);
    document.cookie = 'dls_hay_sesion=1; path=/';
    m = await montar(apiNormal);
    await m.recuperarSesion();
    expect(llamadas).toEqual(['/api/auth/renovar']);
    expect(localStorage.getItem(CLAVE_TOKEN_SESION)).toBe('nuevo');
  });

  it('al salir avisa al servidor y borra la señal: no se vuelve a entrar solo, ni sin conexión', async () => {
    document.cookie = 'dls_hay_sesion=1; path=/';
    const rutas: string[] = [];
    const sesion = crearSesion({
      transporte: async (ruta) => {
        rutas.push(ruta);
        throw new TypeError('sin red');
      },
      almacen: localStorage,
    });
    sesion.cerrarSesion();
    expect(rutas).toEqual(['/api/auth/salir']);
    expect(localStorage.getItem(CLAVE_TOKEN_SESION)).toBeNull();
    expect(document.cookie).not.toContain('dls_hay_sesion');
  });
});
