/** Un segundo paso activo y su código, como los hace la API (`apps/api/src/lib/segundoPaso.ts`). */
import { createCipheriv, createHash, createHmac, randomBytes } from 'node:crypto';
import { prisma } from '@delocalsoy/db';
import { SEGUNDO_PASO_KEY, SEMILLA } from './entorno';

export async function conSegundoPaso(usuario_id: string): Promise<void> {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', createHash('sha256').update(SEGUNDO_PASO_KEY).digest(), iv).setAAD(Buffer.from(usuario_id));
  const cuerpo = Buffer.concat([c.update(SEMILLA), c.final()]);
  const data = { clave_cifrada: Buffer.concat([iv, c.getAuthTag(), cuerpo]).toString('base64'), activo_en: new Date(), ultimo_intervalo: 0 };
  await prisma.segundo_paso.upsert({ where: { usuario_id }, update: data, create: { usuario_id, ...data } });
}

export function codigoDeAhora(): string {
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const mac = createHmac('sha1', SEMILLA).update(contador).digest();
  return String((mac.readUInt32BE(mac[19] & 15) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}
