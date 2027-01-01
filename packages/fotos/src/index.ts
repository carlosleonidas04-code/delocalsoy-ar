import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { AwsClient } from 'aws4fetch';

/**
 * El depósito de las fotos (5.9, §3). Es privado: solo lo usan la API y el
 * worker. Habla el protocolo S3, así que cambiar de proveedor es cambiar cuatro
 * variables. Para programar y probar hay una carpeta con las mismas funciones,
 * que en producción no se acepta.
 */

/** Los anchos en los que se guarda cada foto. */
export const MEDIDAS = [400, 1200] as const;
export type Medida = (typeof MEDIDAS)[number];

const NOMBRE = /^([0-9a-f-]{36})-(400|1200)\.webp$/;
/** Sin el comercio ni la oferta adentro. */
export const nombreDe = (id: string, medida: Medida): string => `${id}-${medida}.webp`;
/** De qué foto es un archivo, o null si no lo puso la plataforma. */
export const fotoDe = (nombre: string): string | null => NOMBRE.exec(nombre)?.[1] ?? null;

export interface Archivo {
  nombre: string;
  desde: Date;
}
export interface Deposito {
  guardar(nombre: string, datos: Buffer): Promise<void>;
  /** null si no está. */
  leer(nombre: string): Promise<Buffer | null>;
  /** Borrar lo que no está no es un error. */
  borrar(nombre: string): Promise<void>;
  listar(): Promise<Archivo[]>;
}

const noEsta = (err: unknown): boolean => (err as { code?: string } | null)?.code === 'ENOENT';
const revisar = (nombre: string): string => {
  if (fotoDe(nombre) === null) throw new Error('nombre de foto inválido');
  return nombre;
};

export function carpeta(raiz: string): Deposito {
  const camino = (nombre: string): string => join(raiz, revisar(nombre));
  return {
    async guardar(nombre, datos) {
      const final = camino(nombre);
      await mkdir(raiz, { recursive: true });
      // Nunca queda una a medio escribir.
      await writeFile(final + '.tmp', datos);
      await rename(final + '.tmp', final);
    },
    leer: (nombre) =>
      readFile(camino(nombre)).catch((err: unknown) => {
        if (noEsta(err)) return null;
        throw err;
      }),
    borrar: (nombre) => rm(camino(nombre), { force: true }),
    async listar() {
      const nombres = await readdir(raiz).catch((err: unknown) => {
        if (noEsta(err)) return [];
        throw err;
      });
      return Promise.all(nombres.filter((n) => fotoDe(n) !== null).map(async (nombre) => ({ nombre, desde: (await stat(join(raiz, nombre))).mtime })));
    },
  };
}

const ESPERA_MS = 10_000;

export function s3({ endpoint, deposito, clave, secreto, region = 'auto' }: { endpoint: string; deposito: string; clave: string; secreto: string; region?: string }): Deposito {
  // Quien llama decide si prueba de nuevo.
  const cliente = new AwsClient({ accessKeyId: clave, secretAccessKey: secreto, service: 's3', region, retries: 0 });
  const base = `${endpoint.replace(/\/+$/, '')}/${encodeURIComponent(deposito)}`;
  const pedir = async (metodo: string, camino: string, cuerpo?: Buffer): Promise<Response> => {
    const res = await cliente.fetch(base + camino, {
      method: metodo,
      signal: AbortSignal.timeout(ESPERA_MS),
      ...(cuerpo === undefined ? {} : { body: new Uint8Array(cuerpo), headers: { 'Content-Type': 'image/webp' } }),
    });
    // Solo al leer un 404 puede ser «no está». Borrar lo que no está da 204: ahí un 404 es que el depósito no existe.
    if (!res.ok && !(metodo === 'GET' && res.status === 404)) {
      // El cuerpo del error puede repetir el pedido firmado: se dice solo el número.
      throw new Error(`el depósito contestó ${res.status}`);
    }
    return res;
  };
  return {
    async guardar(nombre, datos) {
      await pedir('PUT', '/' + revisar(nombre), datos);
    },
    async leer(nombre) {
      const res = await pedir('GET', '/' + revisar(nombre));
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      if ((await res.text()).includes('NoSuchBucket')) throw new Error('el depósito no existe');
      return null;
    },
    async borrar(nombre) {
      await pedir('DELETE', '/' + revisar(nombre));
    },
    async listar() {
      const archivos: Archivo[] = [];
      let sigue: string | undefined;
      do {
        const res = await pedir('GET', '?list-type=2' + (sigue === undefined ? '' : '&continuation-token=' + encodeURIComponent(sigue)));
        if (!res.ok) throw new Error('el depósito no existe');
        const xml = await res.text();
        for (const [, uno] of xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
          const nombre = /<Key>([^<]*)<\/Key>/.exec(uno)?.[1] ?? '';
          if (fotoDe(nombre) !== null) archivos.push({ nombre, desde: new Date(/<LastModified>([^<]*)<\/LastModified>/.exec(uno)?.[1] ?? 0) });
        }
        // Lo único que un nombre de continuación puede traer escapado.
        sigue = /<NextContinuationToken>([^<]*)<\/NextContinuationToken>/.exec(xml)?.[1]?.replace(/&amp;/g, '&');
      } while (sigue !== undefined);
      return archivos;
    },
  };
}

/** El depósito configurado, o null: sin él no hay fotos y todo lo demás sigue. */
export function elDeposito(env: NodeJS.ProcessEnv = process.env): Deposito | null {
  const { FOTOS_ENDPOINT: endpoint, FOTOS_DEPOSITO: deposito, FOTOS_CLAVE: clave, FOTOS_SECRETO: secreto, FOTOS_REGION: region, FOTOS_CARPETA: raiz } = env;
  if (endpoint && deposito && clave && secreto) return s3({ endpoint, deposito, clave, secreto, region: region || undefined });
  // Relativa, la API y el worker mirarían carpetas distintas.
  if (raiz && isAbsolute(raiz) && env.NODE_ENV !== 'production') return carpeta(raiz);
  return null;
}
