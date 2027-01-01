import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import type { Rol } from './auth.js';
import type { Tx } from '../nucleo/index.js';
import { anularRecuperacion, tomarCuenta } from './correos.js';
import { consumirIntentos, olvidarIntentos } from './rate-limit.js';
import prisma from './prisma.js';

/**
 * Segundo paso para entrar: un código de 6 cifras de una aplicación (TOTP,
 * RFC 6238). Sin dependencias: sale de node:crypto, como el resto de la
 * identidad (ADR-031).
 *
 * El pase de moderador o administrador se emite SOLO con este código. Todas las
 * rutas de gestión leen el rol del pase, así que no hace falta tocarlas.
 */

/** Los roles que no reciben su pase sin el segundo paso. */
const ROLES_CON_SEGUNDO_PASO: readonly Rol[] = ['moderador', 'admin'];

/**
 * Prendido en todos los ambientes. Las pruebas que entran a moderar con la
 * contraseña sola corren con NODE_ENV=test; la del segundo paso lo exige.
 */
export function rolExigeSegundoPaso(rol: Rol): boolean {
  const apagadoEnPruebas = process.env.NODE_ENV === 'test' && process.env.SEGUNDO_PASO_EXIGIDO !== '1';
  return !apagadoEnPruebas && ROLES_CON_SEGUNDO_PASO.includes(rol);
}

// ── Código (RFC 6238: HMAC-SHA1, 30 segundos, 6 cifras) ──

const SEGUNDOS = 30;
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function aBase32(datos: Buffer): string {
  const bits = [...datos].map((b) => b.toString(2).padStart(8, '0')).join('');
  return (bits.match(/.{1,5}/g) ?? []).map((g) => BASE32[parseInt(g.padEnd(5, '0'), 2)]).join('');
}

/** La clave en el formato que leen las aplicaciones, de vuelta a bytes. */
export function deBase32(texto: string): Buffer {
  const bits = [...texto].map((c) => BASE32.indexOf(c).toString(2).padStart(5, '0')).join('');
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
}

export const intervaloDe = (ms: number): number => Math.floor(ms / 1000 / SEGUNDOS);

export function codigoDe(clave: Buffer, intervalo: number): string {
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(BigInt(intervalo));
  const mac = createHmac('sha1', clave).update(contador).digest();
  const desde = mac[mac.length - 1] & 0x0f;
  return String((mac.readUInt32BE(desde) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

/** El intervalo del código, con uno de tolerancia a cada lado; null si no es. */
export function intervaloQueCoincide(clave: Buffer, codigo: string, ahora = Date.now()): number | null {
  const actual = intervaloDe(ahora);
  for (const intervalo of [actual, actual - 1, actual + 1]) {
    if (timingSafeEqual(Buffer.from(codigoDe(clave, intervalo)), Buffer.from(codigo))) return intervalo;
  }
  return null;
}

// ── La clave, cifrada (AES-256-GCM) y atada a su cuenta ──

/** null si falta SEGUNDO_PASO_KEY (32 caracteres o más): sin ella nadie activa ni usa el código. */
function llave(): Buffer | null {
  const s = process.env.SEGUNDO_PASO_KEY;
  return s && s.length >= 32 ? createHash('sha256').update(s).digest() : null;
}

export const segundoPasoDisponible = (): boolean => llave() !== null;

export function cifrar(clave: Buffer, usuarioId: string): string {
  const k = llave();
  if (!k) throw new Error('SEGUNDO_PASO_KEY no configurada (32 caracteres o más)');
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', k, iv).setAAD(Buffer.from(usuarioId));
  const cuerpo = Buffer.concat([c.update(clave), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), cuerpo]).toString('base64');
}

export function descifrar(cifrada: string, usuarioId: string): Buffer {
  const k = llave();
  if (!k) throw new Error('SEGUNDO_PASO_KEY no configurada (32 caracteres o más)');
  const datos = Buffer.from(cifrada, 'base64');
  const d = createDecipheriv('aes-256-gcm', k, datos.subarray(0, 12)).setAAD(Buffer.from(usuarioId));
  d.setAuthTag(datos.subarray(12, 28));
  return Buffer.concat([d.update(datos.subarray(28)), d.final()]);
}

// ── Códigos de repuesto: 50 bits al azar, se guarda solo el hash ──

const CUANTOS_REPUESTOS = 8;

const sinSeparadores = (codigo: string): string => codigo.replace(/[\s-]/g, '').toUpperCase();

export const hashRepuesto = (usuarioId: string, codigo: string): string =>
  createHash('sha256').update('repuesto|' + usuarioId + '|' + sinSeparadores(codigo)).digest('hex');

export function nuevosRepuestos(): string[] {
  return Array.from({ length: CUANTOS_REPUESTOS }, () => {
    const c = aBase32(randomBytes(7)).slice(0, 10);
    return c.slice(0, 5) + '-' + c.slice(5);
  });
}

// ── Permiso para activarlo, en las cuentas que moderan o administran ──

/**
 * Sin esto, quien robara la contraseña de una moderadora que todavía no lo
 * activó podía activarlo en su lugar. Lo da el servidor (scripts/segundo-paso.ts)
 * al dar el rol. No se guarda: sale de la cuenta, su session_epoch y el día.
 * Activar sube session_epoch, así que sirve una sola vez.
 */
const DIAS_PERMISO = 3;
const diaDe = (ms: number): number => Math.floor(ms / 86_400_000);

export function permisoParaActivar(usuarioId: string, epoch: number, dia = diaDe(Date.now())): string {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 16) throw new Error('JWT_SECRET no configurada (>= 16 chars)');
  const mac = createHmac('sha256', s).update(['permiso-segundo-paso', usuarioId, epoch, dia].join('|')).digest();
  return (aBase32(mac.subarray(0, 10)).match(/.{4}/g) ?? []).join('-');
}

export function permisoValido(permiso: string, usuarioId: string, epoch: number, ahora = Date.now()): boolean {
  const dado = createHash('sha256').update(sinSeparadores(permiso)).digest();
  return Array.from({ length: DIAS_PERMISO + 1 }, (_, i) => permisoParaActivar(usuarioId, epoch, diaDe(ahora) - i)).some(
    (p) => timingSafeEqual(createHash('sha256').update(sinSeparadores(p)).digest(), dado),
  );
}

// ── Comprobar un código contra la base ──

export type Comprobacion = { bien: true; repuestosQuedan?: number } | { bien: false; quedan: number } | { esperar: number };

/** El freno es uno solo por cuenta, para entrar y para cambiar algo. Acertar lo vuelve a cero. */
const claveDeIntentos = (usuarioId: string): string => 'segundo-paso:' + usuarioId;

/**
 * Usó un código de su aplicación o uno de repuesto: no los perdió, así que el pedido
 * de sacarle el segundo paso se anula (8.1). Puede ser la única señal de que lo pidió
 * otra persona. Primero la fila de la cuenta, como todo lo que toca ese pedido.
 */
const siEntraNoLoPerdio = <T>(usuarioId: string, gastar: (tx: Tx) => Promise<T>): Promise<T> =>
  prisma.$transaction(async (tx: Tx) => {
    await tomarCuenta(tx, usuarioId);
    const gastado = await gastar(tx);
    if (gastado) await anularRecuperacion(tx, usuarioId);
    return gastado;
  });

/**
 * Cada código sirve una vez: el intervalo aceptado solo puede avanzar y el
 * repuesto usado se borra, las dos cosas en una sola escritura condicionada,
 * así que dos pedidos a la vez con el mismo código no entran los dos.
 */
export async function comprobarCodigo(
  fila: { usuario_id: string; clave_cifrada: string },
  codigo: string,
): Promise<Comprobacion> {
  const usuarioId = fila.usuario_id;
  const intentos = await consumirIntentos(claveDeIntentos(usuarioId));
  if (!intentos.permitido) return { esperar: intentos.reintentoSeg };
  const mal = { bien: false, quedan: intentos.quedan } as const;

  const limpio = sinSeparadores(codigo);
  if (/^\d{6}$/.test(limpio)) {
    const intervalo = intervaloQueCoincide(descifrar(fila.clave_cifrada, usuarioId), limpio);
    if (intervalo === null) return mal;
    const count = await siEntraNoLoPerdio(usuarioId, async (tx) =>
      (await tx.segundo_paso.updateMany({ where: { usuario_id: usuarioId, ultimo_intervalo: { lt: intervalo } }, data: { ultimo_intervalo: intervalo } })).count,
    );
    if (count !== 1) return mal;
    await olvidarIntentos(claveDeIntentos(usuarioId));
    return { bien: true };
  }

  const hash = hashRepuesto(usuarioId, limpio);
  const usado = await siEntraNoLoPerdio(usuarioId, async (tx) => {
    const [fila] = (await tx.$queryRaw`
      UPDATE "segundo_paso" SET "repuestos" = array_remove("repuestos", ${hash})
      WHERE "usuario_id" = ${usuarioId} AND ${hash} = ANY("repuestos")
      RETURNING cardinality("repuestos") AS quedan`) as { quedan: number }[];
    return fila;
  });
  if (!usado) return mal;
  await olvidarIntentos(claveDeIntentos(usuarioId));
  return { bien: true, repuestosQuedan: usado.quedan };
}

/**
 * Un código de la clave que todavía no vale (la del teléfono nuevo): devuelve su
 * intervalo. No mira `ultimo_intervalo`, que es de la otra: recién se usó para
 * llegar hasta acá y puede ser el mismo.
 */
export async function comprobarClaveNueva(
  usuarioId: string,
  cifrada: string,
  codigo: string,
): Promise<{ intervalo: number } | { quedan: number } | { esperar: number }> {
  const intentos = await consumirIntentos(claveDeIntentos(usuarioId));
  if (!intentos.permitido) return { esperar: intentos.reintentoSeg };
  const intervalo = intervaloQueCoincide(descifrar(cifrada, usuarioId), sinSeparadores(codigo));
  if (intervalo === null) return { quedan: intentos.quedan };
  await olvidarIntentos(claveDeIntentos(usuarioId));
  return { intervalo };
}
