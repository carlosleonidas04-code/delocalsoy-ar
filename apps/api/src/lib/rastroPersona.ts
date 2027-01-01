// Capa 1 «libro de sellos sin rastro de persona» (decisión DH 23-dic-2026,
// auditoría del PR #1125): GET /api/sellos es lectura pública anónima y
// hasta hoy publicaba el payload COMPLETO de cada sello. La compuerta
// anti-PII vive en la INGESTA (ADR-020 cond. 1, Ley 25.326) pero el lado de
// lectura no tenía ninguna: 55 tipos de sello (guarda social-m5-s5-gates,
// diente 1) llevan un seudónimo estable de la persona (titular_hash,
// moderador_hash, emisor_hash…) y el libro público permitía juntar los
// reportes de una persona con su barrio declarado y sus horarios de sesión
// (hallazgo de la auditoría del #1125, comprobado con cuenta de prueba).
//
// Esta lib SANEA SOLO LA RESPUESTA PÚBLICA (ADR-032 queda intacto:
// events_raw es append-only e inmutable, ningún sello se reescribe y ningún
// hash cambia). El sello en la base sigue completo; lo que deja de viajar al
// vecino sin sesión es el rastro de persona.
//
// Regla (defensa en profundidad, declarada):
// 1. Toda clave que termina en «_hash» sale de la respuesta: los seudónimos
//    de persona son hashes estables (titular_hash, reportante_hash…). No
//    hay campo con «_hash» que el vecino necesite para leer el libro, y esta
//    regla cubre también los sellos que la guarda no puede leer por cómo
//    arman el payload (los cuatro «tipos ciegos» de la auditoría) y los
//    anidados.
// 2. Claves exactas que identifican sin «_hash»: usuario_id (el id interno
//    sin cifrar de los sellos system.*), created_by, titular, huella (la
//    huella de urna de participación mezcla al votante, ADR-076 — quien
//    votó verifica la suya con sesión en /mi-voto), reportado_por y los
//    datos de contacto (email, cuil, cuit, dni, telefono, direccion —
//    espejo de CLAVES_PROHIBIDAS de lib/kanon.ts, M9-S4).
// 3. Todo valor con la forma de un seudónimo (seudonimo() de nucleo/: 32 cifras
//    hexadecimales), aunque el campo tenga otro nombre o esté en una lista. Los
//    hashes de contenido tienen 64 y se siguen viendo.
// 4. La respuesta declara QUÉ se ocultó: campos_ocultos lleva los NOMBRES de
//    las claves, jamás los valores (transparencia sin eco, ADR-027).
//
// Contrapartida declarada (aceptada por la DH): quien recalcule el hash de
// contenido desde afuera ya no alcanza con la respuesta pública — el hash
// cubre el payload completo (ADR-032). La verificación con el dato completo
// queda para quien tiene sesión: la propia persona o el auditor con aval.
// Los hashes de los sellos siguen calculándose IGUAL: el saneo es de lectura.
//
// Dos cierres de la auditoría del #1127: con el seudónimo afuera todavía se
// podía unir el barrio de una persona con su reporte, por el hash del sello
// (selloPublico) y por la hora (TIPOS_SOLO_CONTEO).

import { sinElReporte } from './reporteSacado.js';
import { sinUbicacion } from './ubicacionReservada.js';

const RE_CLAVE_HASH = /_hash$/;
// La excepción: la huella del texto de un mandato, prueba pública de ese acto.
const HUELLA_DE_TEXTO = 'mandato_hash';
const RE_SEUDONIMO = /^[0-9a-f]{32}$/;

const esSeudonimo = (valor: unknown): boolean => typeof valor === 'string' && RE_SEUDONIMO.test(valor);

// Identificadores que aparecen sin «_hash» en sellos reales + el espejo de
// contacto de lib/kanon.ts. Si la guarda (social-m5-s5-gates, diente 1)
// suma un nombre nuevo, esta lista tiene que volver a verlo: el diente 4
// ata ambas listas.
const CLAVES_RASTRO: ReadonlySet<string> = new Set([
  'usuario_id',
  'user_id',
  'created_by',
  'titular',
  'titular_id',
  'huella',
  'reportado_por',
  'email',
  'cuil',
  'cuit',
  'dni',
  'telefono',
  'direccion',
]);

/** ¿Esta clave es un rastro de persona para la lectura pública del libro? */
export function esRastro(clave: string): boolean {
  const k = clave.toLowerCase();
  if (k === HUELLA_DE_TEXTO) return false;
  return RE_CLAVE_HASH.test(k) || CLAVES_RASTRO.has(k);
}

export interface Saneo {
  /** El payload tal como se publica: sin las claves de rastro. */
  limpio: unknown;
  /** Los NOMBRES de las claves ocultas (jamás los valores), ordenados. */
  omitidos: string[];
}

function limpiar(valor: unknown, omitidos: Set<string>, nombre = 'payload'): unknown {
  if (Array.isArray(valor)) {
    if (valor.some(esSeudonimo)) omitidos.add(nombre);
    return valor.filter((item) => !esSeudonimo(item)).map((item) => limpiar(item, omitidos, nombre));
  }
  if (valor !== null && typeof valor === 'object') {
    const salida: Record<string, unknown> = {};
    for (const [clave, contenido] of Object.entries(valor as Record<string, unknown>)) {
      // Una clave que es un seudónimo se declara con el nombre del objeto: sin eco.
      if (esSeudonimo(clave)) {
        omitidos.add(nombre);
        continue;
      }
      if (esRastro(clave) || (clave !== HUELLA_DE_TEXTO && esSeudonimo(contenido))) {
        omitidos.add(clave);
        continue;
      }
      salida[clave] = limpiar(contenido, omitidos, clave);
    }
    return salida;
  }
  return valor;
}

/**
 * Sanea el payload de un sello para la lectura pública del libro contable
 * (capa 1, DH 23-dic-2026). Recursivo: objetos anidados y arreglos
 * también. Devuelve el payload limpio y los NOMBRES de las claves
 * ocultas, sin los valores (sin eco, ADR-027).
 */
export function sinRastroDePersona(payload: unknown): Saneo {
  const omitidos = new Set<string>();
  const limpio = limpiar(payload, omitidos);
  return { limpio, omitidos: [...omitidos].sort() };
}

/**
 * Sellos que no se listan: son un acto de la cuenta y salen a milésimos de
 * segundo de lo que esa persona hace después, así que la hora alcanzaba para
 * unir el barrio declarado con el reporte. Se publica solo su cantidad
 * (GET /api/sellos/tipos).
 */
export const TIPOS_SOLO_CONTEO = [
  'residencia.declarada',
  'visitante.registrado',
  'system.user_registered',
  'system.user_session',
  'system.segundo_paso',
  // Que alguien borró su cuenta o cambió la contraseña, y cuándo.
  'system.cuenta',
  // Que alguien entró al equipo o lo dejó, y cuándo.
  'system.rol',
  // Que a un comercio le estén corrigiendo los datos le sirve a un estafador.
  'comercio.titular_datos',
  // Que un comercio esté cambiando de cuenta, también.
  'comercio.cuenta_cobro',
  // Cuándo cambió el teléfono o prendió el WhatsApp.
  'comercio.contacto',
  // Y que lo estén pasando a otra persona.
  'comercio.pase',
  // Decir que a un comercio le frenaron algo, antes de mirarlo, le hace daño.
  'producto.frenado',
  // A qué hora una persona anotó cómo está su oferta: cada toque diría cuándo atiende.
  'producto.hoy',
  // Que alguien avisó de una publicación, o qué se decidió de ese aviso, también.
  'contenido.avisado',
  'contenido.segunda_revision',
  // Decir de qué comercio se sospecha, antes de comprobarlo, le hace un daño que no se arregla.
  'comercio.freno',
  // Que alguien bloqueó, y cuándo: la otra parte lo podría unir con un mensaje que no pudo mandar.
  'mercado.bloqueo',
  // Quien está bloqueado lee que el comercio no recibe mensajes: que recibió otro después lo delataría.
  'comercio.relay_recibido',
];

/**
 * Lo que el libro publica de un sello. Si se ocultó algo, el hash sale null: se
 * calcula con el seudónimo adentro, y quien lo tuviera podía recalcularlo y
 * confirmar de quién es. Lo mismo con dónde queda un lugar en reserva: son 19
 * departamentos, y se podría probar uno por uno. Y con un reporte que se sacó de
 * la vista: se tapan cuál es y los motivos de sus cambios.
 */
export function selloPublico(
  sello: { payload: unknown; hash: string },
  enReserva: ReadonlySet<string> = new Set(),
  sacados: ReadonlySet<string> = new Set(),
): {
  hash: string | null;
  payload: unknown;
  campos_ocultos: string[];
} {
  const donde = sinUbicacion(sello.payload, enReserva);
  const { payload, tapados } = sinElReporte(donde.payload, sacados);
  const { limpio, omitidos: dePersona } = sinRastroDePersona(payload);
  const omitidos = [...dePersona, ...donde.tapados, ...tapados].sort();
  return { hash: omitidos.length > 0 ? null : sello.hash, payload: limpio, campos_ocultos: omitidos };
}
