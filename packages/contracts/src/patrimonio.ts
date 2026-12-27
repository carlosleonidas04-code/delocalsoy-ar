// Patrimonio por pantallas (WP-3.7, parte B): la revisión de cada testimonio y
// el historial público de cada ficha. La ficha la lee siempre cualquiera, porque
// la protección es un dato público; lo que se reserva es la ubicación.
import { z } from "zod";

export const TESTIMONIO_ESTADOS = ["espera", "publicado", "no_publicado"] as const;
export type TestimonioEstado = (typeof TESTIMONIO_ESTADOS)[number];

export const TestimonioDecisionSchema = z.object({
  estado: z.enum(["publicado", "no_publicado"]),
  motivo: z.string().trim().min(10, "el motivo necesita al menos 10 caracteres").max(500),
  desde: z.string().trim().max(40).optional(),
});

/** Qué puede cambiar en una ficha. Si solo cambió la nota interna no se nombra nada, y se lee el motivo. */
export const CAMBIOS_DE_PATRIMONIO = ["proteccion", "norma", "conservacion", "acceso", "ubicacion"] as const;
export type CambioDePatrimonio = (typeof CAMBIOS_DE_PATRIMONIO)[number];
