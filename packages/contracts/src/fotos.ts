import { z } from 'zod';

/**
 * Las fotos (5.9). De cada uso salen los topes, si una persona la mira antes y
 * quién la ve. Una foto suelta todavía no está puesta en nada, y se borra sola.
 */
export interface UsoDeFoto {
  /** Es de un comercio, y la sube su titular. */
  deUnComercio: boolean;
  porDia: number;
  sueltas: number;
  /** Espera a que la mire una persona. */
  seRevisaAntes: boolean;
  /** Puesta, la ve cualquiera. */
  publica: boolean;
}
export const USOS_DE_FOTO = {
  oferta: { deUnComercio: true, porDia: 60, sueltas: 10, seRevisaAntes: false, publica: true },
  // Las sube cualquiera con cuenta (WP-3.10). La del mural se ve con el sí de su artista; las pruebas, nunca.
  mural: { deUnComercio: false, porDia: 20, sueltas: 10, seRevisaAntes: true, publica: true },
  prueba_mural: { deUnComercio: false, porDia: 20, sueltas: 10, seRevisaAntes: true, publica: false },
} as const satisfies Record<string, UsoDeFoto>;
export type UsoDeUnaFoto = keyof typeof USOS_DE_FOTO;

export type EstadoDeFoto = 'suelta' | 'en_revision' | 'puesta' | 'oculta' | 'borrada';
/** Lo más pesado que se recibe. */
export const PESO_DE_FOTO = 3 * 1024 * 1024;
export const HORAS_SUELTA = 24;

export const QueSeVeSchema = z.object({ que_se_ve: z.string().trim().min(3).max(200) }).strict();
