import { z } from 'zod';

/** Bloquear (5.13, parte D; D-MA-32): corta lo nuevo entre una cuenta y un comercio, y no avisa. */
const id = z.string().min(1).max(64);

export const BloquearComercioSchema = z.object({ comercio_id: id }).strict();
/** El comercio no ve quién le escribió: lo señala por un mensaje. */
export const BloquearPersonaSchema = z.object({ mensaje_id: id }).strict();
export const RecibeMensajesSchema = z.object({ recibe: z.boolean() }).strict();
