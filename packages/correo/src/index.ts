import { randomUUID } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { createTransport } from 'nodemailer';

/**
 * El correo saliente (8.2). Lo manda solo el worker. Habla SMTP, así que cambiar
 * de proveedor es cambiar las variables. Para programar y probar hay un buzón en
 * una carpeta, que en producción no se acepta.
 */
export interface Carta {
  para: string;
  asunto: string;
  /** Texto solo: sin imágenes ni nada que avise que se abrió. */
  texto: string;
}
export interface Correo {
  mandar(carta: Carta): Promise<void>;
}

/** El servidor de quien recibe dijo que esa dirección no existe: no sirve insistir. */
export class NoExiste extends Error {}

const ESPERA_MS = 7_000;

export interface Servidor {
  servidor: string;
  puerto: number;
  usuario: string;
  clave: string;
  remitente: string;
}

/** `sinCifrar` es para las pruebas: si no, sin cifrado no se manda nada. */
export function smtp({ servidor, puerto, usuario, clave, remitente }: Servidor, sinCifrar = false): Correo {
  const transporte = createTransport({
    host: servidor,
    port: puerto,
    secure: puerto === 465,
    requireTLS: !sinCifrar,
    auth: { user: usuario, pass: clave },
    connectionTimeout: ESPERA_MS,
    greetingTimeout: ESPERA_MS,
    socketTimeout: ESPERA_MS,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return {
    async mandar({ para, asunto, texto }) {
      try {
        await transporte.sendMail({ from: remitente, to: { name: '', address: para }, subject: asunto, text: texto, headers: { 'Auto-Submitted': 'auto-generated' } });
      } catch (err) {
        const { code, command, responseCode } = err as { code?: string; command?: string; responseCode?: number };
        if (command === 'RCPT TO' && responseCode !== undefined && responseCode >= 550 && responseCode <= 553) throw new NoExiste('la dirección no existe');
        // El mensaje original puede repetir la dirección: se dice solo el código.
        throw new Error(`el correo no salió: ${responseCode ?? code ?? 'sin respuesta'}`);
      }
    },
  };
}

/** Cada carta es un archivo `.json` con para, asunto y texto. */
export function buzonDePrueba(raiz: string): Correo {
  return {
    async mandar(carta) {
      await mkdir(raiz, { recursive: true });
      const final = join(raiz, `${Date.now()}-${randomUUID()}.json`);
      // Nunca queda una a medio escribir. La carta lleva un enlace que abre la cuenta.
      await writeFile(final + '.tmp', JSON.stringify(carta, null, 2), { mode: 0o600 });
      await rename(final + '.tmp', final);
    },
  };
}

type Entorno = NodeJS.ProcessEnv;
const carpetaDe = ({ CORREO_CARPETA: raiz, NODE_ENV }: Entorno): string | null =>
  // Relativa, la API y el worker mirarían carpetas distintas.
  raiz && isAbsolute(raiz) && NODE_ENV !== 'production' ? raiz : null;

function servidorDe(env: Entorno): Servidor | null {
  const { CORREO_SERVIDOR: servidor, CORREO_USUARIO: usuario, CORREO_CLAVE: clave, CORREO_REMITENTE: remitente } = env;
  const puerto = Number(env.CORREO_PUERTO || 587);
  return servidor && usuario && clave && remitente && Number.isInteger(puerto) && puerto > 0 ? { servidor, puerto, usuario, clave, remitente } : null;
}

/** La dirección pública de la web, sin barra al final. Con el buzón de prueba alcanza con la de esta máquina. */
export function elSitio(env: Entorno = process.env): string | null {
  const sitio = env.SITIO_WEB || (carpetaDe(env) === null ? '' : 'http://localhost:3000');
  if (!URL.canParse(sitio)) return null;
  const { protocol, origin, pathname } = new URL(sitio);
  // Por ahí viajan los enlaces que abren una cuenta.
  return protocol === 'https:' || carpetaDe(env) !== null ? (origin + pathname).replace(/\/+$/, '') : null;
}

/** Si se pueden mandar correos: hace falta por dónde, y a qué dirección llevan los enlaces. */
export const hayCorreo = (env: Entorno = process.env): boolean => (servidorDe(env) !== null || carpetaDe(env) !== null) && elSitio(env) !== null;

/** El correo configurado, o null: sin él no salen correos y todo lo demás sigue. */
export function elCorreo(env: Entorno = process.env): Correo | null {
  if (!hayCorreo(env)) return null;
  const servidor = servidorDe(env);
  return servidor !== null ? smtp(servidor) : buzonDePrueba(carpetaDe(env)!);
}
