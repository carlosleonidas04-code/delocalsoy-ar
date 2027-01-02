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
// Lo que falla de a ratos: lecturas malas que no llegaron a ser una falla firme.
const SUELTAS = 5;
const VENTANA_MS = 30 * MINUTO;
/** Cada cuánto repite, y cuánto espera una misma falla para volver a sonar. */
const REPETIR_MS = 3 * HORA;
const SENAL_DE_VIDA_MS = 24 * HORA;
const DE_A_RATOS = 'de_a_ratos';
// Cualquiera puede provocar errores con pedidos raros: avisa, pero nunca suena.
const SIN_SONAR = new Set(['errores']);

/** La respuesta de la API y de la web, en palabras. */
const EN_PALABRAS: Record<string, string> = {
  api: 'La plataforma no contesta.',
  web: 'La página no abre.',
  base: 'La base de datos no contesta. Nadie puede ver ni cargar nada.',
  redis: 'Redis no contesta. Lo nuevo se guarda, pero tarda en verse.',
  procesador: 'El procesador (worker) está parado. No salen correos y lo nuevo tarda en verse.',
  atraso: 'El procesador (worker) viene atrasado más de diez minutos.',
  errores: 'La plataforma dio varios errores en los últimos diez minutos.',
  tarea_correos: 'Los correos no están saliendo: fallaron los últimos intentos.',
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
 * Cuándo avisar: al empezar; a la segunda lectura mala seguida; con cinco sueltas en
 * media hora; si se suma otra falla o vuelve una que se había ido; cada tres horas
 * mientras siga; cuando volvió; y una vez por día si no hubo nada que decir, para
 * que el silencio no se confunda con que todo anda. Una misma falla suena a lo sumo
 * cada tres horas: en el medio avisa callada.
 * Si un aviso no sale, no se da por hecho y se prueba en la lectura siguiente.
 */
export function crearVigia(mandar: (aviso: Aviso) => Promise<boolean>) {
  const seguidas = new Map<string, number>();
  /** Las fallas ya avisadas, con cuántas lecturas hace que no están. */
  const avisadas = new Map<string, number>();
  const sono = new Map<string, number>();
  let sueltas: Array<{ en: number; fallas: string[] }> = [];
  let malas = 0;
  let buenas = 0;
  let volvio = 0;
  let desde: number | null = null;
  let ultimo: number | null = null;
  let avisando = false;
  let malasSinContar = 0;

  return async (fallas: string[], ahora = Date.now()): Promise<Aviso | null> => {
    for (const falla of seguidas.keys()) if (!fallas.includes(falla)) seguidas.delete(falla);
    for (const falla of fallas) seguidas.set(falla, (seguidas.get(falla) ?? 0) + 1);
    if (fallas.length > 0) {
      malas += 1;
      malasSinContar += 1;
      buenas = 0;
      desde ??= ahora;
    } else {
      if (buenas === 0) volvio = ahora;
      malas = 0;
      buenas += 1;
      if (!avisando) desde = null;
    }

    let firmes = fallas.filter((falla) => seguidas.get(falla)! >= MALAS);
    // Si cambia de nombre en cada lectura, igual no anda.
    if (firmes.length === 0 && malas >= MALAS) firmes = [...fallas];
    const nuevas = fallas.filter((falla) => !firmes.includes(falla) && !avisadas.has(falla) && !SIN_SONAR.has(falla));
    if (nuevas.length > 0) sueltas.push({ en: ahora, fallas: nuevas });
    sueltas = sueltas.filter(({ en }) => en > ahora - VENTANA_MS);
    if (sueltas.length >= SUELTAS) firmes.push(DE_A_RATOS);

    for (const [falla, ausente] of avisadas) {
      if (firmes.includes(falla)) avisadas.set(falla, 0);
      else if (ausente + 1 >= BUENAS) avisadas.delete(falla);
      else avisadas.set(falla, ausente + 1);
    }

    const sale = async (aviso: Aviso, hecho: () => void = () => {}): Promise<Aviso | null> => {
      if (!(await mandar(aviso))) return null;
      ultimo = ahora;
      malasSinContar = 0;
      hecho();
      return aviso;
    };
    const decir = (falla: string): string =>
      falla !== DE_A_RATOS ? enPalabras(falla) : ['Hay algo que falla de a ratos:', ...new Set(sueltas.flatMap((s) => s.fallas).map(enPalabras))].join(' ');

    if (firmes.some((falla) => !avisadas.has(falla)) || (avisando && firmes.length > 0 && ahora - ultimo! >= REPETIR_MS)) {
      const suenan = firmes.filter((falla) => !SIN_SONAR.has(falla) && ahora - (sono.get(falla) ?? -Infinity) >= REPETIR_MS);
      const empezo = desde ?? sueltas[0].en;
      const aviso = { titulo: avisando ? 'DELocalSoy sigue con fallas' : 'DELocalSoy tiene una falla', texto: [...firmes.map(decir), `Desde las ${hora(empezo)}.`].join('\n'), apura: suenan.length > 0 };
      return sale(aviso, () => {
        avisando = true;
        desde = empezo;
        for (const falla of firmes) avisadas.set(falla, 0);
        if (suenan.length > 0) for (const falla of firmes) sono.set(falla, ahora);
      });
    }
    if (avisando && buenas >= BUENAS && firmes.length === 0) {
      return sale({ titulo: 'DELocalSoy volvió a andar', texto: `Estuvo con fallas ${duracion(volvio - desde!)}, desde las ${hora(desde!)}.`, apura: false }, () => {
        avisando = false;
        avisadas.clear();
        desde = null;
      });
    }
    if (ultimo === null && fallas.length === 0) return sale({ titulo: 'Empecé a mirar DELocalSoy', texto: 'Ahora anda. Te aviso si algo falla y, si no pasa nada, una vez por día.', apura: false });
    if (ultimo !== null && !avisando && fallas.length === 0 && ahora - ultimo >= SENAL_DE_VIDA_MS) {
      const pie = 'Si un día no te llega este aviso, revisá el vigía.';
      return sale(
        malasSinContar === 0
          ? { titulo: 'DELocalSoy: todo anda', texto: `Sigo mirando. ${pie}`, apura: false }
          : { titulo: 'DELocalSoy: ahora anda', texto: `Desde el aviso anterior ${malasSinContar === 1 ? 'hubo una lectura mala suelta' : `hubo ${malasSinContar} lecturas malas sueltas`}. ${pie}`, apura: false },
      );
    }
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
