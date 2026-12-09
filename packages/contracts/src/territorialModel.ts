/**
 * packages/contracts/src/territorialModel.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Modelo Territorial Canónico y Geometrías
 * Serie Contracts NCAP-R2 · SRID=4326 · ADR-034
 * -----------------------------------------------------------------------------
 */

import { z } from 'zod';
import { EstadoHonestoNCAPSchema, CoordenadaWGS84Schema } from './nodoCapital.js';

export const CapaCartograficaTipoSchema = z.enum([
  'LIMITES_POLITICOS',
  'SUB_NODOS_BARRIALES',
  'CUENCAS_HIDROGRAFICAS',
  'ESPACIOS_VERDES_Y_PUBLICOS',
  'CORREDORES_COMERCIALES',
  'RUTAS_PRODUCTIVAS'
]);
export type CapaCartograficaTipo = z.infer<typeof CapaCartograficaTipoSchema>;

export const CapaCartograficaSchema = z.object({
  idCapa: z.string(),
  nombre: z.string(),
  tipo: CapaCartograficaTipoSchema,
  visiblePorDefecto: z.boolean().default(true),
  srid: z.literal(4326),
  nivelAcceso: z.enum(['PUBLICO', 'COMUNITARIO_PROTEGIDO', 'RESERVADO_SENSIBLE']),
  cantidadFeatures: z.number().int().nonnegative(),
  ultimaActualizacion: z.string().datetime(),
});
export type CapaCartografica = z.infer<typeof CapaCartograficaSchema>;

export const ElementoTerritorialBaseSchema = z.object({
  id: z.string(),
  nodoId: z.string(),
  nombre: z.string(),
  coordenada: CoordenadaWGS84Schema,
  estadoHonesto: EstadoHonestoNCAPSchema,
  metadatos: z.record(z.string(), z.unknown()).default({}),
});
export type ElementoTerritorialBase = z.infer<typeof ElementoTerritorialBaseSchema>;
