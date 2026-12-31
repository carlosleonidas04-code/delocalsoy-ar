import { readdirSync, readFileSync } from 'node:fs';
import { Router, type RequestHandler } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { DIRECTORIO_DE_PERMISOS, leerPermisos } from './lib/autorizacion.js';

// OBJE-CAMPUS RFC-006 (#577, épica #531): cada operación tiene declarado quién
// puede usarla, y lo declarado coincide con las guardas del router ya armado.
// Va operación por operación: sacar la guarda de una ruta y ponerla en otra del
// mismo archivo también falla. Que no haya nada montado por fuera de routes/ lo
// mira rutas-colision.test.ts. No usa base: corre siempre.

// requireRole y exigirClave devuelven una función nueva cada vez: se las
// envuelve para saber qué se les pidió.
const { rolesDe, deClave } = vi.hoisted(() => ({ rolesDe: new WeakMap<object, string>(), deClave: new WeakSet<object>() }));
vi.mock('./lib/auth.js', async (original) => {
  const real = await original<typeof import('./lib/auth.js')>();
  const requireRole: typeof real.requireRole = (...roles) => {
    const guarda = real.requireRole(...roles);
    rolesDe.set(guarda, [...roles].sort().join(', '));
    return guarda;
  };
  return { ...real, requireRole };
});
vi.mock('./lib/claveDeOperacion.js', async (original) => {
  const real = await original<typeof import('./lib/claveDeOperacion.js')>();
  const exigirClave: typeof real.exigirClave = (variable) => {
    const guarda = real.exigirClave(variable);
    deClave.add(guarda);
    return guarda;
  };
  return { ...real, exigirClave };
});
const { requireJwt, requireRole } = await import('./lib/auth.js');
const { exigirClave } = await import('./lib/claveDeOperacion.js');
const { MODULOS } = await import('./modulos.js');

/** Las guardas van primero y en orden: lo que haya antes podría contestar sin mirarlas. */
function permisoDe(guardas: readonly object[]): string {
  const jwt = guardas.indexOf(requireJwt);
  const rol = guardas.findIndex((g) => rolesDe.has(g));
  const clave = guardas.findIndex((g) => deClave.has(g));
  if (rol !== -1) return jwt === 0 && rol === 1 ? rolesDe.get(guardas[rol])! : 'el rol no va segundo, después de la sesión';
  if (jwt !== -1) return jwt === 0 ? 'sesion' : 'la sesión no va primero';
  if (clave !== -1) return clave === 0 ? 'clave' : 'la clave no va primero';
  return 'publica';
}

type Capa = { route?: { path: string; stack: Array<{ method?: string; handle: object }> } };

function permisosDe(router: Router): Record<string, string> {
  const permisos: Record<string, string> = {};
  for (const { route } of (router as unknown as { stack: Capa[] }).stack) {
    // Una guarda puesta con router.use no se ve en la operación: no se adivina.
    if (!route) throw new Error('router.use dentro de un archivo de routes/: poné la guarda en cada operación');
    const porMetodo = new Map<string, object[]>();
    for (const { method = 'all', handle } of route.stack) porMetodo.set(method, [...(porMetodo.get(method) ?? []), handle]);
    for (const [metodo, pasos] of porMetodo) permisos[metodo.toUpperCase() + ' ' + route.path] = permisoDe(pasos.slice(0, -1));
  }
  return permisos;
}

const enDisco = readdirSync(new URL('./routes/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort();
const declarados = leerPermisos();

describe('permisos de cada operación (RFC-006, #577)', () => {
  it('cada archivo de routes/ tiene el suyo en autorizacion/, y no sobra ninguno', () => {
    expect(enDisco.length).toBeGreaterThan(50);
    expect(declarados.map((d) => d.archivo)).toEqual(enDisco);
  });

  it.each(declarados)('$archivo: lo declarado es lo que hace el router, y está montado', async ({ archivo, operaciones }) => {
    const { default: router } = (await import(`./routes/${archivo.replace(/\.ts$/, '')}.ts`)) as { default: Router };
    expect(permisosDe(router)).toEqual(operaciones);
    expect(MODULOS.some((m) => m.router === router), 'falta en modulos.ts').toBe(true);
  });

  it('una escritura sin cuenta ni clave dice por qué', () => {
    for (const { archivo, operaciones, publicas_que_escriben: porQue = {} } of declarados) {
      const abiertas = Object.keys(operaciones).filter((op) => operaciones[op] === 'publica' && !op.startsWith('GET '));
      expect(Object.keys(porQue).sort(), archivo).toEqual(abiertas.sort());
      for (const motivo of Object.values(porQue)) expect(motivo.length, archivo).toBeGreaterThan(15);
    }
  });

  it('ningún archivo repite una operación', () => {
    // JSON.parse se queda con la última repetida, sin avisar.
    for (const f of readdirSync(DIRECTORIO_DE_PERMISOS)) {
      const texto = readFileSync(new URL(f, DIRECTORIO_DE_PERMISOS), 'utf8');
      expect(JSON.stringify(JSON.parse(texto), null, 2) + '\n', f).toBe(texto);
    }
  });

  it('la lectura del router ve lo que falta (casos armados)', () => {
    const responde: RequestHandler = (_req, res) => void res.end();
    const r = Router();
    r.post('/sin-nada', responde);
    r.post('/con-sesion', requireJwt, responde);
    r.post('/con-rol', requireJwt, requireRole('moderador', 'admin'), responde);
    r.post('/rol-sin-sesion', requireRole('admin'), responde);
    r.post('/con-clave', exigirClave('X'), responde);
    r.post('/tarde', responde, requireJwt);
    r.post('/en-el-medio', responde, requireJwt, responde);
    r.post('/rol-tarde', requireJwt, responde, requireRole('admin'), responde);
    expect(permisosDe(r)).toEqual({
      'POST /sin-nada': 'publica',
      'POST /con-sesion': 'sesion',
      'POST /con-rol': 'admin, moderador',
      'POST /rol-sin-sesion': 'el rol no va segundo, después de la sesión',
      'POST /con-clave': 'clave',
      'POST /tarde': 'publica',
      'POST /en-el-medio': 'la sesión no va primero',
      'POST /rol-tarde': 'el rol no va segundo, después de la sesión',
    });
    r.use(requireJwt);
    expect(() => permisosDe(r)).toThrow('router.use');
  });
});
