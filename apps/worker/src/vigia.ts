/**
 * El vigía (7.6): mira la plataforma desde afuera y avisa al teléfono cuando algo
 * falla. No usa la base ni Redis, así que corre en cualquier máquina; conviene que
 * no sea la misma que mira, porque si se apagan las dos no avisa nadie.
 */
const MINUTO = 60_000;
const HORA = 60 * MINUTO;
const ESPERA_MS = 15_000;
// Una lectura mala puede ser un reinicio; con cinco buenas seguidas ya volvió.
const MALAS = 2;
const BUENAS = 5;
const REPETIR_MS = 3 * HORA;
const SENAL_DE_VIDA_MS = 24 * HORA;

/** La respuesta de la API y de la web, en palabras. */
const EN_PALABRAS: Record<string, string> = {
  api: 'La plataforma no contesta.',
  web: 'La página no abre.',
  base: 'La base de datos no contesta. Nadie puede ver ni cargar nada.',
  redis: 'Redis no contesta. Lo nuevo se guarda, pero tarda en verse.',
  procesador: 'El procesador (worker) está parado. No salen correos y lo nuevo tarda en verse.',
  atraso: 'El procesador (worker) viene atrasado más de diez minutos.',
  errores: 'La plataforma dio varios errores en los últimos diez minutos.',
  tarea_correos: 'Hay correos que no salen.',
  tarea_fotos: 'Hay fotos sacadas que no se pueden borrar del depósito.',
  tarea_limpieza: 'No se están borrando los datos vencidos.',
};
const enPalabras = (falla: string): string => EN_PALABRAS[falla] ?? `Viene fallando una tarea del procesador: ${falla.replace(/^tarea_/, '')}.`;

export interface Aviso {
  titulo: string;
  texto: string;
  /** Lo que no apura llega sin sonar. */
  apura: boolean;
}

/** Qué falla ahora. Nunca lanza: no poder mirar también es una falla. */
export async function mirar(api: string, web: string | null): Promise<string[]> {
  const pedir = (url: string) => fetch(url, { signal: AbortSignal.timeout(ESPERA_MS), headers: { 'cache-control': 'no-cache' } });
  const deApi = async (): Promise<string[]> => {
    try {
      const { ok, fallas } = (await (await pedir(`${api}/api/health/vigilancia`)).json()) as { ok?: unknown; fallas?: unknown };
      if (ok === true) return [];
      // El nombre va en el aviso: que sea un nombre.
      return Array.isArray(fallas) && fallas.length > 0 && fallas.every((f) => typeof f === 'string' && /^[a-z_]{1,40}$/.test(f)) ? fallas : ['api'];
    } catch {
      return ['api'];
    }
  };
  const deWeb = async (): Promise<string[]> => {
    if (web === null) return [];
    try {
      const respuesta = await pedir(web);
      await respuesta.body?.cancel();
      return respuesta.ok ? [] : ['web'];
    } catch {
      return ['web'];
    }
  };
  return (await Promise.all([deApi(), deWeb()])).flat();
}

const hora = (ms: number): string => new Date(ms).toLocaleTimeString('es-AR', { timeZone: 'America/Argentina/San_Juan', hour: '2-digit', minute: '2-digit', hour12: false });
function duracion(ms: number): string {
  const minutos = Math.max(1, Math.round(ms / MINUTO));
  if (minutos < 60) return minutos === 1 ? '1 minuto' : `${minutos} minutos`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return `${horas === 1 ? '1 hora' : `${horas} horas`}${resto === 0 ? '' : ` y ${resto} min`}`;
}

/**
 * Cuándo avisar: al empezar; a la segunda lectura mala seguida, y de nuevo si se
 * suma otra falla; cada tres horas mientras siga; cuando volvió; y una vez por día
 * si no hubo nada que decir, para que el silencio no se confunda con que todo anda.
 * Si un aviso no sale, no se da por hecho y se prueba en la lectura siguiente.
 */
export function crearVigia(mandar: (aviso: Aviso) => Promise<boolean>) {
  const seguidas = new Map<string, number>();
  let desde: number | null = null;
  let avisadas: Set<string> | null = null;
  let ultimo: number | null = null;
  let buenas = 0;
  let volvio = 0;

  return async (fallas: string[], ahora = Date.now()): Promise<Aviso | null> => {
    for (const falla of seguidas.keys()) if (!fallas.includes(falla)) seguidas.delete(falla);
    for (const falla of fallas) seguidas.set(falla, (seguidas.get(falla) ?? 0) + 1);
    if (fallas.length > 0) {
      buenas = 0;
      desde ??= ahora;
    } else {
      if (buenas === 0) volvio = ahora;
      buenas += 1;
      if (avisadas === null) desde = null;
    }
    const firmes = fallas.filter((falla) => seguidas.get(falla)! >= MALAS);
    const sale = async (aviso: Aviso, hecho: () => void = () => {}): Promise<Aviso | null> => {
      if (!(await mandar(aviso))) return null;
      ultimo = ahora;
      hecho();
      return aviso;
    };

    if (firmes.some((falla) => !avisadas?.has(falla)) || (avisadas !== null && firmes.length > 0 && ahora - ultimo! >= REPETIR_MS)) {
      const sigue = avisadas !== null;
      return sale({ titulo: sigue ? 'DELocalSoy sigue con fallas' : 'DELocalSoy tiene una falla', texto: [...firmes.map(enPalabras), `Desde las ${hora(desde!)}.`].join('\n'), apura: true }, () => {
        avisadas = new Set([...(avisadas ?? []), ...firmes]);
      });
    }
    if (avisadas !== null && buenas >= BUENAS) {
      return sale({ titulo: 'DELocalSoy volvió a andar', texto: `Estuvo con fallas ${duracion(volvio - desde!)}, desde las ${hora(desde!)}.`, apura: false }, () => {
        avisadas = null;
        desde = null;
      });
    }
    if (ultimo === null && fallas.length === 0) return sale({ titulo: 'Empecé a mirar DELocalSoy', texto: 'Todo anda. Te aviso si algo falla y, si no pasa nada, una vez por día.', apura: false });
    if (ultimo !== null && avisadas === null && fallas.length === 0 && ahora - ultimo >= SENAL_DE_VIDA_MS) return sale({ titulo: 'DELocalSoy: todo anda', texto: 'Sigo mirando. Si un día no te llega este aviso, revisá el vigía.', apura: false });
    return null;
  };
}

/** Manda el aviso a un tema de ntfy, el de ntfy.sh o uno propio. Dice si salió. */
export function porNtfy(tema: string, clave: string | null) {
  return async ({ titulo, texto, apura }: Aviso): Promise<boolean> => {
    try {
      const respuesta = await fetch(tema, {
        method: 'POST',
        // La dirección del tema es un secreto: que no termine en otro servidor.
        redirect: 'error',
        signal: AbortSignal.timeout(ESPERA_MS),
        // Un encabezado no admite acentos tal cual.
        headers: { Title: `=?UTF-8?B?${Buffer.from(titulo).toString('base64')}?=`, Priority: apura ? '5' : '2', ...(clave === null ? {} : { Authorization: `Bearer ${clave}` }) },
        body: texto,
      });
      await respuesta.body?.cancel();
      return respuesta.ok;
    } catch {
      return false;
    }
  };
}

export interface Ajustes {
  api: string;
  web: string | null;
  tema: string;
  clave: string | null;
  cadaMs: number;
}

/** Lo configurado, o qué falta. Nombra las variables, nunca su valor. */
export function ajustes(env: NodeJS.ProcessEnv): Ajustes | string[] {
  const problemas: string[] = [];
  const direccion = (nombre: string, privada: boolean): string => {
    const valor = env[nombre] ?? '';
    if (valor === '') problemas.push(`falta ${nombre}`);
    else if (!URL.canParse(valor) || !/^https?:$/.test(new URL(valor).protocol)) problemas.push(`${nombre} no es una dirección`);
    else if (privada && new URL(valor).protocol !== 'https:' && !['127.0.0.1', 'localhost'].includes(new URL(valor).hostname)) problemas.push(`${nombre} tiene que empezar con https://`);
    return valor.replace(/\/+$/, '');
  };
  const api = direccion('VIGIA_API', false);
  const tema = direccion('VIGIA_AVISOS', true);
  const web = env.SITIO_WEB ? direccion('SITIO_WEB', false) : null;
  const cadaMs = Number(env.VIGIA_INTERVAL_MS || MINUTO);
  if (!Number.isInteger(cadaMs) || cadaMs < 100) problemas.push('VIGIA_INTERVAL_MS no es un número de milisegundos');
  return problemas.length > 0 ? problemas : { api, web, tema, clave: env.VIGIA_AVISOS_CLAVE || null, cadaMs };
}
