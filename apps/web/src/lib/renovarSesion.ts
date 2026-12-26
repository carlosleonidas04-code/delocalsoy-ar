/**
 * WP-8.1 (ADR-097): nadie queda afuera a los 15 minutos. Cuando la API dice que
 * el pase venció, se pide otro con la sesión larga y se repite el pedido. Va en
 * `fetch`, y no en cada cliente, para que valga en todas las pantallas. No mira
 * la hora del teléfono: puede estar mal puesta.
 */
import { CLAVE_TOKEN_SESION, SENAL_DE_SESION } from './sesion';

type Pedir = typeof fetch;
/** El pase nuevo, o lo que contestó la API si no lo dio. */
type Renovado = { pase: string } | { respuesta: Response };

const RUTA = '/api/auth/renovar';
/** Todo pedido pasa por acá: si el navegador no deja leer lo guardado, es como no tener sesión. */
function guardado(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null;
  }
}

let pedirDirecto: Pedir | null = null;
let enCurso: Promise<Renovado> | null = null;

async function pedirOtro(pedir: Pedir): Promise<Renovado> {
  const antes = guardado();
  const respuesta = await pedir(RUTA, { method: 'POST' });
  if (!respuesta.ok) return { respuesta };
  const { data } = (await respuesta.json()) as { data: { token: string } };
  // Si mientras tanto se salió o entró otra cuenta, manda lo que hay guardado.
  const ahora = guardado();
  if (ahora !== antes) return ahora === null ? { respuesta: new Response(null, { status: 401 }) } : { pase: ahora };
  window.localStorage.setItem(CLAVE_TOKEN_SESION, data.token);
  return { pase: data.token };
}

/** Un solo pedido aunque varias partes de la pantalla lo necesiten a la vez. */
function renovar(pedir: Pedir): Promise<Renovado> {
  enCurso ??= pedirOtro(pedir).finally(() => {
    enCurso = null;
  });
  return enCurso;
}

/** Puede haber una sesión: conviene esperar a saberlo antes de mostrar otra cosa. */
export function puedeHaberSesion(): boolean {
  try {
    return guardado() !== null || document.cookie.includes(SENAL_DE_SESION + '=1');
  } catch {
    return false;
  }
}

/**
 * Safari borra lo que guarda una página si no se la visita por 7 días, pero no
 * la cookie: con la señal se sabe que hay sesión y se pide el pase de nuevo.
 */
export async function recuperarSesion(): Promise<void> {
  try {
    if (pedirDirecto === null || guardado() !== null || !document.cookie.includes(SENAL_DE_SESION + '=1')) return;
    await renovar(pedirDirecto);
  } catch {
    // Sin red, o sin permiso para guardar: se sigue sin sesión.
  }
}

export function instalarRenovacion(): void {
  if (pedirDirecto !== null) return;
  const pedir: Pedir = window.fetch.bind(window);
  pedirDirecto = pedir;
  window.fetch = async (que, init) => {
    const pase = guardado();
    const esNuestro =
      pase !== null &&
      typeof que === 'string' &&
      que.startsWith('/api/') &&
      new Headers(init?.headers).get('Authorization') === 'Bearer ' + pase;
    const res = await pedir(que, init);
    if (!esNuestro || res.status !== 401 || res.headers.get('WWW-Authenticate') !== 'Bearer') return res;

    const ahora = guardado();
    if (ahora === null) return res;
    const nuevo: Renovado = ahora !== pase ? { pase: ahora } : await renovar(pedir);
    if ('respuesta' in nuevo) {
      // Que no se haya podido renovar no quiere decir que la sesión se cerró.
      // La respuesta es una sola para todos los que esperaban: cada uno lee su copia.
      return nuevo.respuesta.status === 401 ? res : nuevo.respuesta.clone();
    }
    const headers = new Headers(init?.headers);
    headers.set('Authorization', 'Bearer ' + nuevo.pase);
    return pedir(que, { ...init, headers });
  };
  void recuperarSesion();
}
