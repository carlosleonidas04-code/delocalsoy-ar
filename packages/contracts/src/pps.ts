// ─── OBJE-CAMPUS RFC-009 (#579, épica #531): proyectos de práctica
// profesional supervisada (PPS) sobre la red de convenios LIC-R9 ───
//
// Lado estudiante del dominio OBJE: la ficha de PPS se declara sobre la red
// de convenios existente (/api/convenios, LIC-R9 #456). Sin convenio =
// 'sin_instrumento' declarado honesto (convenio_id null ≠ 0, R15).
//
// Institución = actor GENÉRICO (nombre institucional + rol): jamás datos
// personales de contrapartes (Ley 25.326 / ADR-027). Anti-ranking: la ficha
// NO lleva score ni puntaje — la evaluación de PPS está FUERA de alcance v1
// (diseño ratificado: tensiona anti-ranking).
//
// Vinculación al corpus (ECO-5): los perfiles de egreso y las cargas 160+240
// h del corpus DLUI entran como CONTENIDO declarado de la ficha, jamás como
// lógica del sistema.
//
// Nace VACÍA (R15): declarar la estructura NO es simular datos.

import { z } from 'zod';

export const EstadoPpsSchema = z.enum(['propuesto', 'en_curso', 'finalizado', 'suspendido']);
export type EstadoPps = z.infer<typeof EstadoPpsSchema>;

export const RolInstitucionPpsSchema = z.enum(['organizadora', 'receptora', 'coorganizadora']);
export type RolInstitucionPps = z.infer<typeof RolInstitucionPpsSchema>;

// Matriz de transiciones DECLARADA (anti-ranking: estados, jamás puntajes).
// propuesto → en_curso | suspendido; en_curso → finalizado | suspendido;
// suspendido → en_curso; finalizado es terminal.
export const TRANSICIONES_PPS: Record<string, string[]> = {
  propuesto: ['en_curso', 'suspendido'],
  en_curso: ['finalizado', 'suspendido'],
  suspendido: ['en_curso'],
  finalizado: [],
};

export const InstitucionPpsSchema = z.object({
  nombre: z.string().trim().min(3, 'institucion.nombre: al menos 3 caracteres').max(160, 'institucion.nombre: a lo sumo 160 caracteres'),
  rol: RolInstitucionPpsSchema,
});
export type InstitucionPps = z.infer<typeof InstitucionPpsSchema>;

export const ProyectoPpsAltaSchema = z.object({
  titulo: z.string().trim().min(3, 'titulo: al menos 3 caracteres').max(160, 'titulo: a lo sumo 160 caracteres'),
  descripcion: z.string().trim().max(1000, 'descripcion: a lo sumo 1000 caracteres').optional(),
  // FK → convenios; ausente = 'sin_instrumento' honesto (null ≠ 0, R15).
  convenio_id: z.string().trim().min(10, 'convenio_id: id del convenio').optional(),
  institucion: InstitucionPpsSchema,
  // Contenido del corpus (160+240 h, ECO-5) — jamás lógica del sistema.
  horas_declaradas: z.number().int().min(1, 'horas_declaradas: al menos 1').max(2000, 'horas_declaradas: a lo sumo 2000').optional(),
  referencia_corpus: z.string().trim().max(240, 'referencia_corpus: a lo sumo 240 caracteres').optional(),
});
export type ProyectoPpsAlta = z.infer<typeof ProyectoPpsAltaSchema>;

export const ProyectoPpsTransicionSchema = z.object({
  estado: EstadoPpsSchema,
});
export type ProyectoPpsTransicion = z.infer<typeof ProyectoPpsTransicionSchema>;
