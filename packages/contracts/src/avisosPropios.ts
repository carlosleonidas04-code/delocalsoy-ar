import { z } from 'zod';

/**
 * El catálogo de los avisos de adentro (5.19, §3). Una clase que no está acá no
 * se puede guardar, y cada paquete suma las suyas. Ninguna lleva un dato: la
 * frase es fija y el nombre del comercio se lee aparte, con permiso.
 */
export const GRUPOS_DE_AVISO = {
  mercado: 'Mis pedidos y mi comercio',
  avisados: 'Lo que avisé que está mal',
  murales: 'Murales',
} as const;
export type GrupoDeAviso = keyof typeof GRUPOS_DE_AVISO;

export interface DefinicionDeAviso {
  grupo: GrupoDeAviso;
  frase: string;
  /** A qué pantalla lleva. */
  pantalla: 'mi-comercio' | 'mi-ficha' | 'es-mi-comercio' | 'cuenta-para-cobrar' | 'lo-que-avise' | 'lo-que-se-decidio' | 'frenar-un-lugar' | 'mis-murales' | 'sumar-un-mural' | 'un-mural';
  /** Hay que hacer algo: «Te toca contestar». */
  te_toca: boolean;
  /** Se apaga con su grupo. Lo que hay que contestar no se apaga. */
  se_apaga: boolean;
  /** Va también al teléfono (D-MA-38). Lo manda la parte C; sumar una pide `r9-ratificado`. */
  telefono: boolean;
}

/** De qué es cada aviso: de ahí sale de dónde se lee el nombre. */
export type ObjetoDeUnAviso = 'comercio' | 'mural';

const fijo = { grupo: 'mercado', te_toca: false, se_apaga: false, telefono: false } as const;

export const AVISOS = {
  titular_comprobado: { ...fijo, frase: 'Se comprobó que sos titular de un comercio', pantalla: 'mi-comercio' },
  titular_a_corregir: { ...fijo, frase: 'Hay que corregir algo de tus datos como titular', pantalla: 'es-mi-comercio', te_toca: true },
  titular_no_comprobado: { ...fijo, frase: 'No se comprobó que sos titular de un comercio', pantalla: 'mi-comercio' },
  titular_terminado: { ...fijo, frase: 'Dejaste de ser titular de un comercio', pantalla: 'mi-comercio' },
  pase_usado: { ...fijo, frase: 'Usaron tu código para recibir un comercio. No recibe pedidos hasta que se decida', pantalla: 'mi-comercio' },
  pase_sin_terminar: { ...fijo, frase: 'No se hizo el cambio de titular: el comercio sigue siendo tuyo', pantalla: 'mi-comercio' },
  oferta_se_ve: { ...fijo, frase: 'Miramos una oferta de tu comercio: ya se ve', pantalla: 'mi-comercio' },
  oferta_a_corregir: { ...fijo, frase: 'Hay que cambiar algo de una oferta de tu comercio', pantalla: 'lo-que-se-decidio', te_toca: true },
  oferta_no_se_publica: { ...fijo, frase: 'Una oferta de tu comercio no se publica', pantalla: 'lo-que-se-decidio' },
  oferta_fuera: { ...fijo, frase: 'Una oferta de tu comercio dejó de verse', pantalla: 'lo-que-se-decidio' },
  oferta_oculta: { ...fijo, frase: 'Avisaron algo de una oferta de tu comercio. No se ve mientras la miramos', pantalla: 'mi-comercio' },
  descripcion_oculta: { ...fijo, frase: 'Avisaron algo de la descripción de tu comercio. No se ve mientras la miramos', pantalla: 'mi-comercio' },
  descripcion_se_ve: { ...fijo, frase: 'Miramos la descripción de tu comercio: ya se ve', pantalla: 'mi-comercio' },
  descripcion_fuera: { ...fijo, frase: 'La descripción de tu comercio dejó de verse', pantalla: 'lo-que-se-decidio' },
  comercio_frenado: { ...fijo, frase: 'Tu comercio está frenado: no puede publicar ni recibir pedidos', pantalla: 'lo-que-se-decidio' },
  comercio_sin_freno: { ...fijo, frase: 'Se sacó el freno de tu comercio', pantalla: 'lo-que-se-decidio' },
  lugar_frenado: { ...fijo, frase: 'Cortamos los pedidos nuevos en tu lugar. No es por tu comercio', pantalla: 'mi-comercio' },
  lugar_sin_freno: { ...fijo, frase: 'Ya se puede volver a pedir en tu lugar', pantalla: 'mi-comercio' },
  freno_por_mirar: { ...fijo, frase: 'Toca mirar de nuevo el freno de un lugar', pantalla: 'frenar-un-lugar', te_toca: true },
  revision_contestada: { ...fijo, frase: 'Contestaron tu segunda revisión', pantalla: 'lo-que-se-decidio' },
  aviso_contestado: { ...fijo, grupo: 'avisados', frase: 'Se decidió sobre algo que avisaste', pantalla: 'lo-que-avise', se_apaga: true },
  telefono_cambiado: { ...fijo, frase: 'Cambió el teléfono de tu comercio. Si no fuiste vos, entrá ahora', pantalla: 'mi-ficha' },
  cuenta_cambiada: { ...fijo, frase: 'Cambió tu cuenta para cobrar. Si no fuiste vos, entrá ahora', pantalla: 'cuenta-para-cobrar', telefono: true },
  cuenta_coincide: { ...fijo, frase: 'Comprobamos tu cuenta para cobrar', pantalla: 'cuenta-para-cobrar' },
  cuenta_no_coincide: { ...fijo, frase: 'Tu cuenta para cobrar no está a nombre del titular', pantalla: 'cuenta-para-cobrar', te_toca: true },
  // Murales (3.10)
  mural_se_ve: { ...fijo, grupo: 'murales', frase: 'El mural que sumaste ya está en la lista', pantalla: 'un-mural', se_apaga: true },
  mural_otra_foto: { ...fijo, grupo: 'murales', frase: 'Hace falta otra foto del mural que sumaste', pantalla: 'sumar-un-mural', te_toca: true },
  mural_no_se_publica: { ...fijo, grupo: 'murales', frase: 'El mural que sumaste no se publica', pantalla: 'sumar-un-mural' },
  mural_es_tuyo: { ...fijo, grupo: 'murales', frase: 'Comprobamos que pintaste un mural', pantalla: 'mis-murales' },
  mural_mas_pruebas: { ...fijo, grupo: 'murales', frase: 'Hacen falta más pruebas de que pintaste un mural', pantalla: 'mis-murales', te_toca: true },
  mural_no_comprobado: { ...fijo, grupo: 'murales', frase: 'No comprobamos que hayas pintado un mural', pantalla: 'mis-murales' },
  mural_fuera: { ...fijo, grupo: 'murales', frase: 'Un mural tuyo dejó de verse', pantalla: 'mis-murales' },
  mural_otra_revision: { ...fijo, grupo: 'murales', frase: 'Miramos de nuevo un mural tuyo', pantalla: 'mis-murales' },
  mural_cuenta_coincide: { ...fijo, grupo: 'murales', frase: 'Comprobamos tu alias para recibir aportes', pantalla: 'mis-murales' },
  mural_cuenta_no_coincide: { ...fijo, grupo: 'murales', frase: 'El alias para tus aportes no está a tu nombre', pantalla: 'mis-murales', te_toca: true },
  mural_cuenta_cambiada: { ...fijo, grupo: 'murales', frase: 'Cambió el alias de un mural tuyo. Si no fuiste vos, entrá ahora', pantalla: 'mis-murales' },
  mural_mensaje: { ...fijo, grupo: 'murales', frase: 'Te dejaron un mensaje en un mural tuyo', pantalla: 'mis-murales', se_apaga: true },
  mural_respuesta: { ...fijo, grupo: 'murales', frase: 'Te contestó quien pintó un mural', pantalla: 'un-mural', se_apaga: true },
} as const satisfies Record<string, DefinicionDeAviso>;
export type ClaseDeAviso = keyof typeof AVISOS;

const grupo = z.enum(Object.keys(GRUPOS_DE_AVISO) as [GrupoDeAviso, ...GrupoDeAviso[]]);

export const AvisosQuerySchema = z.object({
  grupo: grupo.optional(),
  /** El código del último que ya se ve: trae los anteriores. */
  antes: z.string().min(1).max(64).optional(),
});
/** `hasta`: la fecha del más nuevo que se ve. Uno que entra mientras se toca el botón no queda visto. */
export const AvisosVistosSchema = z.object({ hasta: z.string().datetime(), grupo: grupo.optional() }).strict();
export const AvisosPreferenciaSchema = z.object({ grupo, prendido: z.boolean() }).strict();
