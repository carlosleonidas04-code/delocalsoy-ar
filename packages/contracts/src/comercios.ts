/**
 * packages/contracts/src/comercios.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Contratos del Mercado de Proximidad (MARKET-CAP MK-1)
 * Issue #243 (sub-epica #152) - Diseno MK-0 ratificado 5/5 decisiones (2026-10-17)
 * -----------------------------------------------------------------------------
 * Fuente unica de validacion del dominio comercial: alta de comercios,
 * habilitacion comercial (municipal / Ley 104-A / silencio positivo ley
 * 02-07-2026), titularidad verificada y ficha publica. La ficha 1:1 vive en la
 * tabla comercio_ficha (MK-1, Prisma) y SOLO contiene dominio especifico:
 * estado, visibilidad, consentimiento, procedencia y pseudonimo viven en
 * `activos` (no se duplican -leccion #161). SIN PII de contacto en v1 (decision
 * DH: relay por plataforma - MK-4 evaluara bandejas). Frontera de dominio: la
 * habilitacion COMERCIAL vive aqui; la del prestador turistico (Ley 2400-T)
 * vive en activos_operativa.habilitacion (VIG-005).
 *
 * Vocabulario de nodos (ADR-088 S2 · WP-1.5): ComercioNodoKeySchema es alias
 * del vocabulario único en el archivo hoja vocabularioNodos.ts; la nota de
 * circularidad queda resuelta: index.ts re-exporta este modulo y el archivo
 * hoja rompe el ciclo sin tocar el índice-cáscara (deuda documentada cerrada).
 */

import { z } from 'zod';
import { enlaceWeb } from './enlace.js';
import { SanJuanNodeSlugSchema as ComercioNodoKeySchema } from './vocabularioNodos.js';

// Vocabulario único de nodos (ADR-088 S2 · WP-1.5): alias del MISMO objeto que
// SanJuanNodeSlugSchema, sin copia local. Multinodo desde dia 1 (decision DH
// ratificada 2026-10-17, traza #243); hoy los 19 departamentos (expansion #1014).
export { ComercioNodoKeySchema };

// ─── Habilitacion comercial (epistemica - ADR-035) ───

// Estados honestos de la habilitacion: 'verificada' SOLO con evidencia primaria
// completa (refine abajo); 'silencio_positivo' es estado legal verificable con
// fuente normativa (ley 02-07-2026, 30 dias habiles); 'sin_dato' != clandestino
// (microcopia honesta con camino al Registro Unico Municipal de Artesanos, R15).
export const ComercioHabilitacionEstadoSchema = z.enum([
  'verificada', 'en_tramite', 'silencio_positivo', 'unknown', 'sin_dato'
]);

export const ComercioHabilitacionSchema = z.object({
  estado: ComercioHabilitacionEstadoSchema,
  tipo: z.enum(['municipal', 'provincial_104a']).optional(),
  numero: z.string().max(60).optional(), // expediente/numero de habilitacion
  fuente_key: z.string().regex(/^[a-z0-9_]+$/).optional(), // -> fuentes.key
  url: enlaceWeb().optional(),
  fecha_verificacion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  fecha_presentacion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), // silencio positivo
}).superRefine((h, ctx) => {
  if (h.estado === 'verificada') {
    // ADR-035: verificada SOLO con evidencia primaria completa
    for (const campo of ['tipo', 'numero', 'fuente_key', 'url', 'fecha_verificacion'] as const) {
      if (!h[campo]) ctx.addIssue({ code: 'custom', message: 'ADR-035: habilitacion verificada exige evidencia primaria completa', path: [campo] });
    }
  }
  if (h.estado === 'silencio_positivo' && !h.fecha_presentacion) {
    ctx.addIssue({ code: 'custom', message: 'silencio_positivo exige fecha_presentacion (ley 02-07-2026)', path: ['fecha_presentacion'] });
  }
});
export type ComercioHabilitacion = z.infer<typeof ComercioHabilitacionSchema>;

// ─── Atributos del comercio ───

export const ComercioAtributosSchema = z.object({
  venta_directa: z.boolean().default(false),
  delivery: z.boolean().default(false),
  pagos: z.array(z.enum(['efectivo', 'qr', 'debito', 'credito'])).default([]),
  accesibilidad: z.enum(['verificada', 'declarada', 'unknown']).default('unknown'),
  feria_espacio_publico: z.string().regex(/^[a-z0-9_]+$/).optional(), // -> feature public_space
}).strict();
export type ComercioAtributos = z.infer<typeof ComercioAtributosSchema>;

/** Lo que edita el titular comprobado. Sin «sí, tengo local a la calle» el punto exacto no se publica. */
export const ComercioEdicionSchema = z
  .object({ atributos: ComercioAtributosSchema.optional(), local_a_la_calle: z.boolean().optional() })
  .refine((e) => e.atributos !== undefined || e.local_a_la_calle !== undefined, {
    message: 'falta qué editar: atributos o local_a_la_calle',
  });

// ─── Titularidad (reclamo verificado - sin PII en claro) ───

// sin_reclamo -> reclamada -> verificada (+ desistida, + rechazada M-A:
// la moderación rechaza el reclamo con motivo público y el ciudadano puede
// volver a reclamar). El identificador (expediente/cuit) se persiste SOLO
// como hash en el sello (Ley 25.326). Solo titularidad 'verificada' habilita
// la edicion por el titular. Desde el 5.7 este JSON es un reflejo público de
// comercio_titulares: quién es el titular lo contesta apps/api/src/lib/titular.ts.
export const ComercioTitularidadSchema = z.object({
  estado: z.enum(['sin_reclamo', 'reclamada', 'verificada', 'desistida', 'rechazada']).default('sin_reclamo'),
  metodo: z.enum(['expediente', 'cuit']).optional(),
  verificado_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
export type ComercioTitularidad = z.infer<typeof ComercioTitularidadSchema>;

// ─── Alta: activo (local|prestador) + ficha en transaccion atomica ───

// Alta: crea activo (tipo local|prestador) + ficha en una transaccion atomica.
// El consentimiento granular viaja en activos.consentimiento (VIG-002) - NO se
// duplica. Los campos de texto pasan el anti-PII de la API ANTES de persistir
// (ADR-020 cond. 1 - el contrato valida forma; la politica de PII es de la API).
// rubro_id: join por codigo, nunca por nombre - acepta el canon de 11 rubros
// (TAXONOMIA_DIRECTORIO_CANONICA: food_drink, retail, ...) y los codigos legados
// cat-* (TAXONOMIA_CANONICA_DELOCALSOY). Hallazgo del contraste: el regex
// verbatim del MK-0 (solo cat-*) excluia el canon ratificado el mismo dia -
// ampliacion documentada en la traza del PR y en #243.
export const ComercioAltaSchema = z.object({
  nodo_key: ComercioNodoKeySchema, // multinodo desde dia 1 (principio 5)
  subnodo_key: z.string().regex(/^[a-z0-9_]+$/).optional(),
  titulo: z.string().min(3).max(120),
  descripcion: z.string().max(2000).optional(), // anti-PII en la ruta antes de persistir
  rubro_id: z.string().regex(/^[a-z][a-z0-9_-]*(\.[a-z0-9_-]+)?$/, 'rubro_id: codigo del canon (food_drink) o legado (cat-*)'),
  tipo: z.enum(['local', 'prestador']),
  lat: z.number().min(-90).max(90).optional(), // R15: punto propio solo con fuente
  lng: z.number().min(-180).max(180).optional(),
  atributos: ComercioAtributosSchema.default({ venta_directa: false, delivery: false, pagos: [], accesibilidad: 'unknown' }),
  habilitacion: ComercioHabilitacionSchema.default({ estado: 'sin_dato' }),
});
export type ComercioAlta = z.infer<typeof ComercioAltaSchema>;

// ─── Moderacion y ciclo de vida (matriz sellada - patron CORE-005 R1) ───

// La ficha reutiliza los estados de activos (no crea enum nuevo):
// propuesto -> aprobado | rechazado (+ archivado; rechazado nunca publico).
export const COMERCIO_TRANSICIONES: Record<string, string[]> = {
  propuesto: ['aprobado', 'rechazado'],
  aprobado: ['rechazado', 'archivado'],
  rechazado: ['propuesto'],
  archivado: ['propuesto'],
};

export const ComercioEstadoCambioSchema = z.object({
  /** El estado que tenía a la vista quien decide: si ya es otro, 409 y no se pisa (WP-2.12). */
  desde: z.string().trim().max(40).optional(),
  estado: z.enum(['propuesto', 'aprobado', 'rechazado', 'archivado']),
  justificacion: z.string().min(10, 'ADR-038: justificacion publica obligatoria'), // anti-PII en la ruta
});
export type ComercioEstadoCambio = z.infer<typeof ComercioEstadoCambioSchema>;

// ─── Reclamo de titularidad (ciudadano -> verificacion moderador|admin) ───

export const ComercioReclamoTitularSchema = z.object({
  metodo: z.enum(['expediente', 'cuit']),
  identificador: z.string().min(4).max(60), // se persiste SOLO como hash (Ley 25.326)
  declaracion_consentimiento: z.literal(true), // nunca pre-marcado (ADR-027)
});
export type ComercioReclamoTitular = z.infer<typeof ComercioReclamoTitularSchema>;

// ─── Ficha publica (lectura GET /api/comercios/:id) ───

// estado_epistemico mapea la ficha a los 4 estados honestos de UI:
// habilitacion 'verificada' => verified; titularidad 'verificada' sin
// habilitacion primaria => community_validated; 'propuesto' => pending;
// is_synthetic => synthetic_demo (R15, tokens --honest-*, ADR-034).
export const ComercioFichaPublicaSchema = z.object({
  id: z.string(),
  titulo: z.string(),
  rubro: z.object({ id: z.string(), rama: z.string().nullable(), label: z.string().nullable() }),
  estado: z.string(),
  habilitacion: ComercioHabilitacionSchema,
  titularidad: ComercioTitularidadSchema,
  atributos: ComercioAtributosSchema,
  subnodo_key: z.string().nullable(),
  /** Lo dijo el titular comprobado. Con false, lat y lng van en null. */
  local_a_la_calle: z.boolean(),
  // fuente epistemica del sello visible (4 estados honestos - UI F-3)
  estado_epistemico: z.enum(['verified', 'community_validated', 'pending', 'synthetic_demo']),
});
export type ComercioFichaPublica = z.infer<typeof ComercioFichaPublicaSchema>;

// MK-2: cambio de habilitación (justificación pública ADR-038)
export const ComercioHabilitacionCambioSchema = z.object({
  habilitacion: ComercioHabilitacionSchema, // refine ADR-035 ya vivo (#246)
  justificacion: z.string().min(10, 'ADR-038: justificación pública obligatoria'),
}).strict();
export type ComercioHabilitacionCambio = z.infer<typeof ComercioHabilitacionCambioSchema>;

// MK-2: desistimiento del reclamo (ratificado §7.5)
export const ComercioTitularidadDesistimientoSchema = z.object({
  accion: z.literal('desistir'),
  declaracion_consentimiento: z.literal(true), // nunca pre-marcado (ADR-027)
}).strict();
export type ComercioTitularidadDesistimiento = z.infer<typeof ComercioTitularidadDesistimientoSchema>;

/** La fecha del reclamo que se miraba, como la da la bandeja: si ahora hay otro, no se decide (WP-2.12). */
const EntroSchema = z.string().datetime().optional();

// M-A (Hilo B): rechazo de moderación del reclamo de titularidad (ADR-038) —
// motivo público obligatorio (mínimo 10), anti-PII en la ruta (ADR-020 cond. 1).
// El reclamo queda 'rechazada': el ciudadano puede volver a reclamar con otro
// método (el guard del reclamo solo bloquea reclamada|verificada).
export const ComercioTitularidadRechazoSchema = z.object({
  accion: z.literal('rechazar'),
  motivo: z.string().min(10, 'ADR-038: motivo público obligatorio (mínimo 10)'),
  entro: EntroSchema,
}).strict();
export type ComercioTitularidadRechazo = z.infer<typeof ComercioTitularidadRechazoSchema>;

/** Verificar con motivo público (WP-2.12). Sin cuerpo también verifica, como antes. */
export const ComercioTitularidadVerificacionSchema = z.object({
  accion: z.literal('verificar'),
  motivo: z.string().trim().min(10, 'ADR-038: motivo público obligatorio (mínimo 10)').max(500),
  entro: EntroSchema,
}).strict();

// MK-2: titularidad pública (sin hash del reclamante, DH §7.2)
export const ComercioTitularidadPublicaSchema = z.object({
  estado: ComercioTitularidadSchema.shape.estado,
}).strict();
export type ComercioTitularidadPublica = z.infer<typeof ComercioTitularidadPublicaSchema>;

// MK-2: historial público F-3 (derivado de sellos, nunca tabla mutable)
export const COMERCIO_SELLOS_HISTORIAL = [
  'comercio.ingestado',
  'comercio.estado_cambiado',
  'comercio.titularidad_reclamada',
  'comercio.titularidad_verificada',
  'comercio.titularidad_rechazada',
  'comercio.titularidad_desistida',
  'comercio.titular_cambiado',
  'comercio.habilitacion_actualizada',
  'comercio.atributos_editados',
] as const;

export const ComercioHistorialEntradaSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('comercio.ingestado'), occurred_at: z.string() }).strict(),
  z.object({
    type: z.literal('comercio.estado_cambiado'),
    estado_anterior: z.string(),
    estado_nuevo: z.string(),
    justificacion: z.string(),
    moderador_hash: z.string(),
    occurred_at: z.string(),
  }).strict(),
  z.object({
    type: z.literal('comercio.titularidad_reclamada'),
    metodo: z.string(),
    occurred_at: z.string(), // SIN identificador_hash y SIN reclamado_por_hash (DH §7.2)
  }).strict(),
  z.object({
    type: z.literal('comercio.titularidad_verificada'),
    metodo: z.string(),
    motivo: z.string().optional(), // desde el WP-2.12
    verificado_por_hash: z.string(),
    occurred_at: z.string(),
  }).strict(),
  z.object({
    type: z.literal('comercio.titularidad_rechazada'),
    metodo: z.string().nullable(),
    motivo: z.string(),
    rechazado_por_hash: z.string(),
    occurred_at: z.string(),
  }).strict(),
  z.object({
    type: z.literal('comercio.titularidad_desistida'),
    metodo: z.string().nullable(),
    occurred_at: z.string(), // SIN desistido_por_hash en la salida pública
  }).strict(),
  z.object({
    type: z.literal('comercio.titular_cambiado'), // 5.7: desde cuándo es otra persona
    occurred_at: z.string(),
  }).strict(),
  z.object({
    type: z.literal('comercio.habilitacion_actualizada'),
    estado_anterior: z.string(),
    estado_nuevo: z.string(),
    fuente_key: z.string().nullable(),
    justificacion: z.string(),
    actualizado_por_hash: z.string(),
    occurred_at: z.string(),
  }).strict(),
  z.object({
    type: z.literal('comercio.atributos_editados'),
    occurred_at: z.string(),
  }).strict(),
]);

export const ComercioHistorialSchema = z.array(ComercioHistorialEntradaSchema);
export type ComercioHistorialEntrada = z.infer<typeof ComercioHistorialEntradaSchema>;
export type ComercioHistorial = z.infer<typeof ComercioHistorialSchema>;

// ─── MK-4 (#427): relay por plataforma — canal único sin PII de contacto ───

// Mensaje de relay (MK-4a, decisiones DH 2026-11-07): texto anti-PII de punta
// a punta — la compuerta (ADR-020 cond. 1) corre en la ruta ANTES de persistir;
// el contrato valida la forma. Sin asunto ni adjuntos v1 (minimización, Ley
// 25.326). 202 Accepted = asíncrono honesto: el envío no promete lectura.
// Compuerta de canal: cursa con titularidad reclamada O verificada (el canal
// abre con el reclamo; la verificación acredita la edición, no el contacto).
export const RelayMensajeSchema = z.object({
  mensaje: z.string().trim().min(10, 'mensaje: al menos 10 caracteres').max(500, 'mensaje: a lo sumo 500 caracteres'),
}).strict();
export type RelayMensaje = z.infer<typeof RelayMensajeSchema>;
