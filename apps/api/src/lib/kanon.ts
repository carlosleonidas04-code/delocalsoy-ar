
// Plataforma Social León XIV — M9-S4 (#511, épica #459): gate transversal
// de publicación agregada (ADR-069, conexión C11 compuertas CI · C13 Índice
// de Acogida). Un único lugar para las DOS reglas de toda publicación
// agregada pública:
//
// 1. k-anonimato ≥ 5 (ADR-069): base < 5 personas distintas → valor null +
//    insuficiente_datos, JAMÁS 0 fabricado (R15). El 0 fabricado miente
//    sobre la red; el null declara honestamente que no se puede publicar.
// 2. auditoria_privacidad (M9-S4): escaneo anti-reidentificación del
//    payload AGREGADO antes de publicarlo (compuerta server-side,
//    ADR-027/Ley 25.326): claves identificadoras de persona (hashes de
//    titular/productor/respondedor, usuario_id, email, teléfono,
//    dirección), patrones PII argentina (anti-pii.ts) y valores de hash
//    (sha256/sha32) → publicación BLOQUEADA → insuficiente_datos.
//    La publicación bloqueada JAMÁS degrade a 0: se degrada a null +
//    insuficiente_datos con el motivo de la auditoría.
//
// DP diferida (R15): la protección de datos formales (DPA/registro) queda
// diferida hasta que la escala lo amerite; este gate es el diente técnico
// que ya existe hoy. El gate NO reemplaza los validadores por ruta
// (detectaPII en escritura, ANTI_MONETIZACION en informes): los suma.

import { detectaPII } from './anti-pii.js';

export const K_ANON_MINIMO = 5;

export type EstadoPublicacion = 'publicada' | 'insuficiente_datos';

export interface ResolucionPublicacion {
  estado: EstadoPublicacion;
  valor: number | null;
  motivo: string;
}

export interface AuditoriaPrivacidad {
  bloqueada: boolean;
  motivo: string | null;
}

// Claves que identifican a una persona en un agregado público: JAMÁS
// deben aparecer en una publicación (el pseudónimo sha32 es un
// identificador estable por persona — precedente compuerta M5-S5).
const CLAVES_PROHIBIDAS: ReadonlySet<string> = new Set([
  'titular_hash',
  'persona_hash',
  'productor_hash',
  'respondedor_hash',
  'created_by_hash',
  'computed_by_hash',
  'publicado_por_hash',
  'usuario_id',
  'email',
  'cuil',
  'cuit',
  'dni',
  'telefono',
  'direccion',
]);

const HASH_RE = /\b[0-9a-f]{32,64}\b/;

function buscaClaveProhibida(payload: unknown): string | null {
  if (Array.isArray(payload)) {
    for (const item of payload) {
      const r = buscaClaveProhibida(item);
      if (r !== null) return r;
    }
    return null;
  }
  if (payload !== null && typeof payload === 'object') {
    for (const [clave, valor] of Object.entries(payload as Record<string, unknown>)) {
      if (CLAVES_PROHIBIDAS.has(clave.toLowerCase())) return clave;
      const r = buscaClaveProhibida(valor);
      if (r !== null) return r;
    }
  }
  return null;
}

/**
 * Auditoría anti-reidentificación de un payload agregado ANTES de
 * publicarlo (M9-S4). Devuelve el motivo genérico: nunca repite el valor
 * sospechoso en la respuesta ni en stdout (sin eco, ADR-027).
 */
export function auditarPrivacidad(payload: unknown): AuditoriaPrivacidad {
  const clave = buscaClaveProhibida(payload);
  if (clave !== null) {
    return { bloqueada: true, motivo: 'clave identificadora de persona en el agregado (' + clave + ')' };
  }
  const serializado = JSON.stringify(payload ?? null) ?? '';
  const pii = detectaPII(serializado);
  if (pii !== null) {
    return { bloqueada: true, motivo: 'patrón de datos personales en el agregado (' + pii + ')' };
  }
  if (HASH_RE.test(serializado)) {
    return { bloqueada: true, motivo: 'valor de hash (seudónimo estable) en el agregado' };
  }
  return { bloqueada: false, motivo: null };
}

/**
 * Gate k-anonimato (ADR-069): conteo ≥ 5 → publicada; < 5 → null honesto +
 * insuficiente_datos, JAMÁS 0 fabricado (R15).
 */
export function aplicarKAnonimato(conteo: number, nota?: string): ResolucionPublicacion {
  if (!Number.isInteger(conteo) || conteo < 0) {
    return { estado: 'insuficiente_datos', valor: null, motivo: 'conteo inválido: no se publica' };
  }
  if (conteo >= K_ANON_MINIMO) {
    return { estado: 'publicada', valor: conteo, motivo: nota ?? 'k-anonimato ≥ ' + K_ANON_MINIMO + ' cumplido (ADR-069)' };
  }
  return { estado: 'insuficiente_datos', valor: null, motivo: 'base < ' + K_ANON_MINIMO + ' personas distintas (ADR-069): null honesto, jamás un valor fabricado (R15)' };
}

/**
 * Resolución completa de una publicación agregada (M9-S4): primero la
 * auditoría anti-reidentificación; una publicación BLOQUEADA se degrada a
 * insuficiente_datos (nunca a 0, R15); si pasa, decide el gate k≥5.
 */
export function resolverPublicacion(
  conteo: number,
  payload: unknown,
  nota?: string,
): ResolucionPublicacion & { auditoria_privacidad: AuditoriaPrivacidad } {
  const auditoria_privacidad = auditarPrivacidad(payload);
  if (auditoria_privacidad.bloqueada) {
    return {
      estado: 'insuficiente_datos',
      valor: null,
      motivo: 'publicación BLOQUEADA por auditoría anti-reidentificación (M9-S4): ' + (auditoria_privacidad.motivo ?? 'sin motivo'),
      auditoria_privacidad,
    };
  }
  return { ...aplicarKAnonimato(conteo, nota), auditoria_privacidad };
}
