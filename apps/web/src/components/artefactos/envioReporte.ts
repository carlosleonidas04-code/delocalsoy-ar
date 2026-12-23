/**
 * DELocalSoy.AR — Qué falta para seguir y qué pasó al enviar (WP-0.10; plan
 * de lanzamiento #1107, recorrido de la alfa con la API real, 22-dic-2026).
 *
 * El paso 1 dejaba seguir con textos que la API rechaza («Luz rota» tiene
 * ocho letras y el contrato pide diez) y el aviso llegaba al final, después
 * de crear la cuenta, como «datos inválidos». Acá viven las dos reglas:
 *
 * - faltaEnPaso1: qué falta, con el nombre que la persona ve en pantalla.
 * - fallaDeEnvio: la causa en palabras de FallaEnPalabras (ficha §2.2) y qué
 *   se sabe de lo enviado. Nunca el mensaje del servidor.
 */
import { ErrorA1 } from '../../lib/artefactoA1';
import { deducirCausa, type CausaFalla, type GuardadoFalla } from '../FallaEnPalabras';

/** Límites de la descripción en el contrato (ReporteAltaSchema). */
export const DESCRIPCION_MINIMA = 10;
export const DESCRIPCION_MAXIMA = 2000;

export interface BorradorPaso1 {
  departamento: string;
  categoria: string;
  descripcion: string;
}

/** Lo primero que falta para pasar al paso 2, o null si está completo. */
export function faltaEnPaso1({ departamento, categoria, descripcion }: BorradorPaso1): string | null {
  if (departamento === '') return 'Elegí el departamento para poder seguir.';
  if (categoria === '') return 'Elegí la categoría para poder seguir.';
  const largo = descripcion.trim().length;
  if (largo === 0) return 'Contanos qué pasó para poder seguir.';
  if (largo < DESCRIPCION_MINIMA) {
    return 'Contanos un poco más: hacen falta al menos ' + DESCRIPCION_MINIMA + ' letras.';
  }
  return null;
}

export type FallaEnvio =
  /** Lo escrito tiene un dato personal: la API no lo guarda (Ley 25.326). */
  | { causa: 'datoPersonal' }
  | { causa: CausaFalla; guardado: GuardadoFalla; campoFaltante?: string };

export function fallaDeEnvio(err: unknown): FallaEnvio {
  if (!(err instanceof ErrorA1)) return { causa: 'otra', guardado: 'seCortoAlEnviar' };
  switch (err.codigo) {
    case 'pii':
      return { causa: 'datoPersonal' };
    case 'credenciales':
      return { causa: 'sesionVencida', guardado: 'noLlego' };
    case 'categoria':
      return { causa: 'escrituraInvalida', guardado: 'noLlego', campoFaltante: 'la categoría del problema' };
    case 'datos':
      return { causa: 'escrituraInvalida', guardado: 'noLlego' };
    case 'sin_sello':
      return { causa: 'sinPermiso', guardado: 'noLlego' };
    case 'nodo':
    case 'no_encontrado':
      return { causa: 'noExiste', guardado: 'noLlego' };
    case 'no_disponible': {
      const causa = err.motivo === null ? 'otra' : deducirCausa(err.motivo);
      return { causa, guardado: causa === 'demasiadosPedidos' ? 'noLlego' : 'seCortoAlEnviar' };
    }
  }
}
