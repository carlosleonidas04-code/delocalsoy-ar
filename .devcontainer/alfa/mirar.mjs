/**
 * Alfa (OP-ENV, #944): pasa el registro de la API a palabras. La API ya
 * escribe cada pedido sin datos personales (método, ruta sin parámetros,
 * código y duración); acá solo se traduce, nunca se agrega nada.
 */
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';

const HECHOS = [
  ['POST', '/api/auth/register', 'Crear la cuenta'],
  ['POST', '/api/auth/login', 'Entrar'],
  ['PUT', '/api/me/residencia', 'Declarar dónde vive'],
  ['POST', '/api/reportes', 'Enviar un reporte'],
  ['GET', '/api/reportes/mios', 'Ver sus reportes'],
];
/** Lo demás es mirar páginas: alcanza con decirlo una vez por minuto. */
const MS_ENTRE_AVISOS = 60_000;

/**
 * Traductor de líneas del registro. Devuelve la frase, o null si no hay nada
 * para contar.
 */
export function crearTraductor() {
  let ultimoAviso = -Infinity;
  return (linea) => {
    let r;
    try {
      r = JSON.parse(linea);
    } catch {
      return null;
    }
    if (r?.msg !== 'http_request') return null;
    const hora = new Date(r.ts).toLocaleTimeString('es-AR', { hour12: false, timeZone: 'America/Argentina/San_Juan' });
    const hecho = HECHOS.find(([metodo, ruta]) => metodo === r.method && ruta === r.path)?.[2];
    if (r.status >= 500) return `${hora}  FALLÓ: ${hecho ?? `${r.method} ${r.path}`} (${r.status})`;
    if (hecho !== undefined) return `${hora}  ${hecho}: ${r.status < 400 ? 'listo' : `no pasó (${r.status})`}`;
    const ahora = Date.parse(r.ts);
    if (ahora - ultimoAviso < MS_ENTRE_AVISOS) return null;
    ultimoAviso = ahora;
    return `${hora}  Alguien está mirando la página`;
  };
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const traducir = crearTraductor();
  for await (const linea of createInterface({ input: process.stdin })) {
    const frase = traducir(linea);
    if (frase !== null) console.log(frase);
  }
}
