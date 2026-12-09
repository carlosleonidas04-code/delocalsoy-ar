// ─── OBJE-CAMPUS RFC-025 (#592, épica #531): Gobernanza de Datos y Auditoría ───
//
// Slice v0.1: clasificación TRANSVERSAL de sensibilidad (ECO robustez),
// re-contrastado contra main @ d0114060 (2026-11-29).
//
// Este módulo CLASIFICA lo ya vigente: no crea políticas nuevas de datos
// personales (DP congelado por decisión de fase), no agrega rutas (R9: 0
// rutas — openapi v7.54.0/83 intacta) y no muta el libro de sellos (el
// auditor LEE, jamás muta — spec A4 §4).
//
// Anclas reales del monorepo (verificadas en el contraste, no asumidas de la
// tabla §3): ADR-027 anti-PII en ingesta (Ley 25.326) · ADR-036 restricted
// sin eco · ADR-045 sellos sin PII · ADR-051 salud = dato sensible prohibido ·
// ADR-069 k-anonimato ≥5 en lectura · ADR-084 Atlas solo lectura.
//
// R15: el registro de clasificaciones nace VACÍO — declarar la estructura NO
// es simular datos. La matriz de compuertas sí describe compuertas ya
// aterrizadas y verificadas en main.

import { z } from "zod";

// Nivel transversal cerrado (4 valores). Vocabulario propio: los dominios
// existentes (ActivoVisibilidad, PatrimonioSensibleStatus) se MAPEAN con los
// helpers de más abajo, jamás se reemplazan ni se duplican.
export const NivelSensibilidadSchema = z.enum(["publica", "generalizada", "restringida", "sensible"]);
export type NivelSensibilidad = z.infer<typeof NivelSensibilidadSchema>;

// Definiciones publicadas (R15: cada nivel declara la compuerta vigente que
// lo respalda — sin compuerta aterrizada no hay nivel). Orden fijo de
// declaración, jamás ranking (R5/ADR-036).
export const DEFINICIONES_NIVEL: ReadonlyArray<{
  nivel: NivelSensibilidad;
  definicion: string;
  compuerta: string;
}> = [
  {
    nivel: "publica",
    definicion:
      "Lectura pública directa con fuente nombrada y verificable; el dato viaja tal como la fuente lo emite.",
    compuerta: "ADR-035 (fuente pública) + ADR-084 (composición solo lectura)",
  },
  {
    nivel: "generalizada",
    definicion:
      "Precisión reducida: solo agregados con k-anonimato ≥5; el individuo no es recuperable desde la lectura.",
    compuerta: "ADR-069 (k-anonimato ≥5 como gate de publicación agregada)",
  },
  {
    nivel: "restringida",
    definicion:
      "Excluida de la lectura pública: queda bajo custodia y su estado se declara honesto, sin eco del contenido.",
    compuerta: "ADR-036 (restricted excluido sin eco) + VIG-004 (sensible_status)",
  },
  {
    nivel: "sensible",
    definicion:
      "Dato personal o de salud: JAMÁS ingresa a la plataforma (Ley 25.326). El nivel es un estado DECLARADO de la gobernanza, nunca un dato almacenado.",
    compuerta: "ADR-027 (anti-PII en ingesta) + ADR-045 (sellos sin PII) + ADR-051 (salud prohibida)",
  },
] as const;

// Clasificación declarada de un objetivo (capa, ruta, entidad, dataset).
// Gobernanza VIG-000: toda clasificación declara source y estado de revisión.
// fecha_revision null ≠ 0 (R15): sin revisión registrada se declara, no se
// inventa una fecha.
export const ClasificacionSensibilidadSchema = z.object({
  objetivo: z
    .string()
    .trim()
    .regex(/^[a-z0-9_.:-]{3,120}$/, "objetivo: slug del objetivo clasificado (capa, ruta, entidad o dataset)")
    .max(120),
  nivel: NivelSensibilidadSchema,
  justificacion: z
    .string()
    .trim()
    .min(10, "La clasificación exige justificación de al menos 10 caracteres")
    .max(400, "justificacion: a lo sumo 400 caracteres"),
  fuente: z.string().trim().min(3, "La clasificación exige fuente (VIG-000)").max(120),
  fecha_revision: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "fecha_revision: fecha ISO YYYY-MM-DD")
    .nullable(),
});
export type ClasificacionSensibilidad = z.infer<typeof ClasificacionSensibilidadSchema>;

// Registro transversal de clasificaciones: nace VACÍO (R15) — las
// clasificaciones por objetivo se declararán vía ingesta/decisión futura;
// este módulo NO simula ninguna.
export const RegistroSensibilidadSchema = z.object({
  regla: z.string().min(3).max(300),
  clasificaciones: z.array(ClasificacionSensibilidadSchema).max(500),
});
export type RegistroSensibilidad = z.infer<typeof RegistroSensibilidadSchema>;

export const REGISTRO_SENSIBILIDAD_VACIO: RegistroSensibilidad = {
  regla:
    "Registro transversal de clasificaciones de sensibilidad (RFC-025 #592): nace vacío — declarar la estructura NO es simular datos (R15).",
  clasificaciones: [],
};

// Matriz de compuertas VIGENTES que respaldan cada nivel (verificadas en
// main @ d0114060). Orden fijo de declaración, jamás ranking (R5/ADR-036):
// sin campo de orden ni puntaje — el contrato declara, no jerarquiza.
export const COMPUERTAS_VIGENTES: ReadonlyArray<{
  regla: string;
  resguarda: NivelSensibilidad;
  ancla: string;
  alcance: string;
}> = [
  {
    regla: "anti_pii_ingesta",
    resguarda: "sensible",
    ancla: "ADR-027",
    alcance: "toda ingesta: DNI/CUIT/CUIL, email y teléfono se rechazan antes de persistir, sin eco del valor",
  },
  {
    regla: "restricted_sin_eco",
    resguarda: "restringida",
    ancla: "ADR-036",
    alcance: "visibilidad de activos y patrimonio: restricted/sensible queda bajo custodia y fuera de la lectura pública",
  },
  {
    regla: "sellos_sin_pii",
    resguarda: "sensible",
    ancla: "ADR-045 + guard system.* (H-01)",
    alcance: "libro de sellos (events_raw): la trazabilidad jamás registra datos personales; el auditor lee, no muta (spec A4 §4)",
  },
  {
    regla: "k_anonimato_lectura",
    resguarda: "generalizada",
    ancla: "ADR-069",
    alcance: "toda publicación agregada: n < 5 → insuficiente_datos honesto; privacidad diferencial diferida (no prometida)",
  },
  {
    regla: "salud_prohibida",
    resguarda: "sensible",
    ancla: "ADR-051 + LIC-R6 #449",
    alcance: "salud individual jamás ingresa; solo agregados oficiales federados con procedencia (DL-11/NC-EV-09)",
  },
  {
    regla: "atlas_solo_lectura",
    resguarda: "publica",
    ancla: "ADR-084",
    alcance: "el frontend compone superficies públicas ya acreditadas; la escritura vive compuertada en A1",
  },
] as const;

// Mapeos PUROS de los vocabularios de dominio existentes al nivel transversal.
// Sin duplicar los enums del dominio: los parámetros son los literales vigentes;
// los tests validan contra ActivoVisibilidadSchema y PatrimonioSensibleStatusSchema
// REALES importados del paquete (no se toca ningún dominio).
export type VisibilidadActivoVigente = "public" | "generalized" | "restricted";

export function nivelDesdeVisibilidadActivo(v: VisibilidadActivoVigente): NivelSensibilidad {
  return v === "public" ? "publica" : v === "generalized" ? "generalizada" : "restringida";
}

export type EstadoPatrimonioVigente = "sin_relevamiento" | "relevado_restringido";

export function nivelDesdeEstadoPatrimonio(s: EstadoPatrimonioVigente): NivelSensibilidad {
  // sin relevamiento: solo existe el estado público honesto del activo;
  // con relevamiento: el contenido queda bajo custodia (VIG-004).
  return s === "sin_relevamiento" ? "publica" : "restringida";
}