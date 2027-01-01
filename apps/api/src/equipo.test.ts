import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// Dar y sacar el rol de moderación desde el servidor (EV-363).
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-equipo-con-mas-de-32-caracteres';
process.env.SEGUNDO_PASO_KEY = 'test-clave-del-segundo-paso-con-mas-de-32';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');
const { darRol, sacarRol } = await import('./lib/equipo.js');
const { permisoValido } = await import('./lib/segundoPaso.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `equipo-${Date.now()}`;
const correo = `${marca}@example.test`;
let server: Server;
let base = '';

const laCuenta = () => prisma.usuarios.findUniqueOrThrow({ where: { email: correo } });
const sellos = () => prisma.events_raw.count({ where: { type: 'system.rol' } });
const entra = async (token: string, ruta = '/api/me/reportes-seguidos') => (await fetch(base + ruta, { headers: { Authorization: `Bearer ${token}` } })).status;

describe.skipIf(!dbUp)('dar y sacar el rol de moderación', () => {
  beforeAll(async () => {
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  beforeEach(async () => {
    await prisma.usuarios.deleteMany({ where: { email: { startsWith: marca } } });
    await prisma.usuarios.create({ data: { email: correo, password_hash: 'x', rol: 'ciudadano' } });
  });
  afterAll(async () => {
    await prisma.usuarios.deleteMany({ where: { email: { startsWith: marca } } });
    server.close();
  });

  it('da el rol, cierra la sesión abierta y devuelve el código para el segundo paso', async () => {
    const antes = await laCuenta();
    const abierta = signToken({ id: antes.id, rol: 'ciudadano', ses: antes.session_epoch });
    expect(await entra(abierta)).toBe(200);
    const r = await darRol(` ${correo} `, 'moderador');
    const ahora = await laCuenta();
    expect(ahora.rol).toBe('moderador');
    expect(permisoValido(r.permiso!, ahora.id, ahora.session_epoch)).toBe(true);
    expect(await entra(abierta)).toBe(401);
  });

  it('el sello dice qué cambió y nunca de quién', async () => {
    const { id } = await laCuenta();
    await darRol(correo, 'moderador');
    const sello = await prisma.events_raw.findFirstOrThrow({ where: { type: 'system.rol' }, orderBy: { occurred_at: 'desc' } });
    expect(sello.payload).toEqual({ antes: 'ciudadano', ahora: 'moderador' });
    expect(JSON.stringify(sello)).not.toContain(id);
    // Afuera se cuenta, no se lista.
    const lista = await (await fetch(`${base}/api/sellos?tipo=system.rol`)).json() as { data?: unknown };
    expect(JSON.stringify(lista)).not.toContain(sello.hash);
  });

  it('al sacarlo, quien tenía la sesión abierta deja de moderar en el momento', async () => {
    await darRol(correo, 'moderador');
    const c = await laCuenta();
    const abierta = signToken({ id: c.id, rol: 'moderador', ses: c.session_epoch });
    const moderar = () => entra(abierta, '/api/gestion/pendientes');
    expect(await moderar()).toBe(200);
    await sacarRol(correo);
    expect((await laCuenta()).rol).toBe('ciudadano');
    expect(await moderar()).toBe(401);
    await expect(sacarRol(correo)).rejects.toThrow('no modera ni administra');
  });

  it('con un segundo paso que ya estaba activo, pide confirmarlo con la persona', async () => {
    const { id } = await laCuenta();
    await prisma.segundo_paso.create({ data: { usuario_id: id, clave_cifrada: 'x', activo_en: new Date() } });
    const cuantos = await sellos();
    await expect(darRol(correo, 'moderador')).rejects.toThrow('--confirmado');
    expect((await laCuenta()).rol).toBe('ciudadano');
    expect(await sellos()).toBe(cuantos);
    expect((await darRol(correo, 'moderador', true)).permiso).toBeNull();
  });

  it('no deja a la plataforma sin nadie que administre, ni con dos pedidos a la vez', async () => {
    const otras = await prisma.usuarios.findMany({ where: { rol: 'admin' }, select: { id: true } });
    const ids = otras.map((o: { id: string }) => o.id);
    const segunda = `${marca}-b@example.test`;
    await prisma.usuarios.create({ data: { email: segunda, password_hash: 'x', rol: 'ciudadano' } });
    try {
      await prisma.usuarios.updateMany({ where: { id: { in: ids } }, data: { rol: 'ciudadano' } });
      await darRol(correo, 'admin');
      await expect(sacarRol(correo)).rejects.toThrow('única cuenta que administra');
      await expect(darRol(correo, 'moderador')).rejects.toThrow('única cuenta que administra');
      await darRol(segunda, 'admin');
      const r = await Promise.allSettled([sacarRol(correo), sacarRol(segunda)]);
      expect(r.map((x) => x.status).sort()).toEqual(['fulfilled', 'rejected']);
    } finally {
      await prisma.usuarios.updateMany({ where: { id: { in: ids } }, data: { rol: 'admin' } });
    }
  });

  it('un correo que no existe no cambia nada', async () => {
    await expect(darRol(`${marca}-nadie@example.test`, 'moderador')).rejects.toThrow('No hay una cuenta');
  });
});
