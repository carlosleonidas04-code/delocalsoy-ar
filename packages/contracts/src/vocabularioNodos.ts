/**
 * packages/contracts/src/vocabularioNodos.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Vocabulario único de nodos (ADR-088, slice S2 · WP-1.5)
 * -----------------------------------------------------------------------------
 * Archivo HOJA: no importa nada de este paquete, así que rompe el ciclo
 * index.ts ↔ comercios/social/curricular que obligaba a los espejos locales
 * de tres claves (ADR-088 §2). Desde acá importa TODO contrato que valida
 * nodo_key; los nombres históricos (ComercioNodoKeySchema,
 * ActorSocialNodoSchema, NodoKeyAtlasSchema) son alias del MISMO objeto y las
 * copias locales quedan retiradas.
 *
 * Los 19 departamentos de San Juan (expansión #1014, mandato DH 14/12/2026;
 * ADR-021 enmendado por el ADR-088). Grafías key: nueve_de_julio /
 * veinticinco_de_mayo (regex ^[a-z0-9_]+$ prohíbe dígito inicial — lección
 * e2b9f8a).
 *
 * Distinto de NodoIdCanónicoSchema (plataformaTerritorial.ts): los ids
 * `nodo-…` del protocolo NCAP-R2 son un namespace propio y quedan como
 * están (decisión S2, declarada en el PR del WP-1.5).
 */

import { z } from "zod";

export const SanJuanNodeSlugSchema = z.enum(["capital", "caucete", "iglesia", "albardon", "angaco", "calingasta", "chimbas", "nueve_de_julio", "san_martin", "veinticinco_de_mayo", "sarmiento", "valle_fertil", "jachal", "zonda", "rivadavia", "rawson", "santa_lucia", "ullum", "pocito"]);
export type SanJuanNodeSlug = z.infer<typeof SanJuanNodeSlugSchema>;
