/** Dónde corre todo y con qué cuentas. Son datos de prueba: ninguno sirve afuera. */
import { createHmac } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { BrowserContext, Page } from '@playwright/test';

export const API = process.env.RECORRIDOS_API ?? 'http://127.0.0.1:3301';
export const WEB = process.env.RECORRIDOS_WEB ?? 'http://127.0.0.1:3300';
export const JWT_SECRET = 'recorridos-secreto-solo-para-pruebas';

/** Acá deja `correo.mjs`, como archivos, los correos que manda el worker. */
export const BUZON = join(tmpdir(), 'delocalsoy-recorridos-correos');
/** La dirección pública que va en los correos: en producción tiene que ser https. */
export const SITIO = 'https://recorridos.example';

/** Lo que deja cargado `preparar.ts`. El patrimonio viene en las semillas. */
export const COMERCIO = 'recorridos-comercio';
export const COMERCIO_QUE_VENDE = 'recorridos-vende-comercio';
export const MENSAJE = 'recorridos-mensaje';
export const OFERTA = 'recorridos-oferta';
/** Hace diez días que se ven al mismo precio: pueden tener uno tachado. Una por navegador, que corren a la vez. */
export const CON_HISTORIA = ['chromium', 'webkit'].map((n) => ({ id: `recorridos-manta-${n}`, nombre: `Manta de telar ${n}` }));
export const BORRADOR = 'recorridos-borrador';
export const LUGAR = 'recorridos-lugar';
export const REPORTE = 'recorridos-reporte';
export const AVISO = 'recorridos-aviso';
export const MURAL = 'recorridos-mural';
export const RECLAMO = 'recorridos-reclamo';
/** Un enlace para la contraseña nueva que sirve: mirarlo no lo gasta. */
export const ENLACE_BUENO = 'recorridos-enlace'.padEnd(43, 'x');
export const PATRIMONIO = 'seed-activo-achango';

/** Con qué cuenta se entra. «vende» es una vecina con un comercio que ya puede publicar y «recupera», quien administra y tiene su aplicación de códigos. */
export type Rol = 'ciudadano' | 'moderador' | 'admin' | 'vende' | 'recupera';
export const permisoDe = (rol: Rol): string => (rol === 'vende' ? 'ciudadano' : rol === 'recupera' ? 'admin' : rol);
/** La clave con la que la API guarda el segundo paso, y la de la aplicación de quien lo usa en las pruebas. */
export const SEGUNDO_PASO_KEY = 'recorridos-segundo-paso-32-letras-o-mas';
export const SEMILLA = Buffer.alloc(20, 7);
export const idDe = (rol: Rol): string => `recorridos-${rol}`;

const b64 = (o: object): string => Buffer.from(JSON.stringify(o)).toString('base64url');
/** El pase de una cuenta que ya existe. Quien modera entra con segundo paso: acá se saltea ese ingreso. */
function pase(rol: Rol): string {
  const ahora = Math.floor(Date.now() / 1000);
  const cuerpo = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: idDe(rol), rol: permisoDe(rol), iat: ahora, exp: ahora + 3600 })}`;
  return `${cuerpo}.${createHmac('sha256', JWT_SECRET).update(cuerpo).digest('base64url')}`;
}

/** Entra con esa cuenta, o sin ninguna, y sin la bienvenida de la primera vez. */
export async function entrar(contexto: BrowserContext, rol: Rol | null): Promise<void> {
  await contexto.addInitScript(
    ([token]) => {
      localStorage.setItem('delocalsoy.bienvenida-vista', 'si');
      if (token !== null) localStorage.setItem('delocalsoy.sesion.token', token);
    },
    [rol === null ? null : pase(rol)] as const,
  );
}

/** Una oferta a medio cargar: los borradores viven solo en el teléfono de quien vende. */
export async function conBorrador(contexto: BrowserContext, rol: Rol): Promise<void> {
  const borrador = { id: BORRADOR, guardado: '2026-12-30T15:00:00.000Z', oferta: { tipo: 'producto', nombre: 'Tabla de algarrobo' } };
  await contexto.addInitScript(([clave, valor]) => localStorage.setItem(clave, valor), [`delocalsoy.ofertas.borradores.${idDe(rol)}.${COMERCIO}`, JSON.stringify([borrador])] as const);
}

const TESELA =
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#f2efe9"/><path d="M0 64H256M70 0V256" stroke="#fff" stroke-width="10"/></svg>';
/** Nada sale a internet: el fondo del mapa es del IGN y se reemplaza por un dibujo. */
export async function sinInternet(contexto: BrowserContext): Promise<void> {
  await contexto.route(
    (url) => url.hostname !== '127.0.0.1',
    (r) => (r.request().resourceType() === 'image' ? r.fulfill({ contentType: 'image/svg+xml', body: TESELA }) : r.abort()),
  );
}

/** Lo que la página tiró sin que nadie lo atajara. */
export function erroresDe(pagina: Page): string[] {
  const errores: string[] = [];
  pagina.on('pageerror', (e) => errores.push(e.message));
  return errores;
}
export const LOS_DE_ANGACO = ['Panadería El Álamo', 'Panadería La Cañada', 'Panadería Los Olivos', 'Panadería San Martín'] as const;
