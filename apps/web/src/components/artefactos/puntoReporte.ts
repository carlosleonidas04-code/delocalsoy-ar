/**
 * DELocalSoy.AR — Qué se le dice a la persona al elegir el punto de su
 * reporte (WP-0.13; ficha §8.3 del destrabe de pantallas, ratificada por la
 * DH el 20-dic-2026). Los textos son los de esa tabla, sin siglas y sin
 * coordenadas sueltas. Función pura, probada.
 *
 * Dos situaciones no están en la tabla y su texto espera la firma de la DH:
 * cuando fallan a la vez el mapa y la ubicación, y cuando el punto cae fuera
 * de San Juan.
 */

/** De dónde salió el punto elegido. */
export type OrigenPunto = 'ubicacion' | 'mapa' | 'mano';

export interface SituacionPunto {
  /** Hay un punto y se puede leer. */
  hayPunto: boolean;
  enSanJuan: boolean;
  origen: OrigenPunto | null;
  /** El teléfono no dio la ubicación (permiso o señal). */
  sinUbicacion: boolean;
  /** El mapa no se pudo mostrar. */
  sinMapa: boolean;
}

export interface TextosPunto {
  /** Qué no anduvo y por dónde seguir. */
  falla: string | null;
  /** Cómo quedó el punto. */
  estado: string | null;
  /** Qué punto conviene elegir y qué no se guarda. */
  consejo: string | null;
}

function fallaDelPunto(s: SituacionPunto): string | null {
  if (s.sinMapa && s.sinUbicacion) return 'No pudimos mostrar el mapa ni leer tu ubicación. Podés escribir el punto a mano.';
  if (s.sinMapa) return 'No pudimos mostrar el mapa. Podés usar tu ubicación o escribir el punto a mano.';
  if (s.sinUbicacion) return 'No pudimos leer tu ubicación. Podés tocar el mapa o escribir el punto a mano.';
  return null;
}

export function textosDelPunto(s: SituacionPunto): TextosPunto {
  const deUbicacion = s.hayPunto && s.enSanJuan && s.origen === 'ubicacion';
  return {
    falla: fallaDelPunto(s),
    estado: !s.hayPunto
      ? null
      : !s.enSanJuan
        ? 'Ese punto queda fuera de San Juan. Elegí uno dentro de la provincia.'
        : deUbicacion
          ? 'Ya elegiste un punto con tu ubicación. Si estás en tu casa, movelo a un punto público cerca: una esquina, una plaza o el frente del lugar. La plataforma nunca guarda tu domicilio.'
          : 'Ya elegiste un punto.',
    // El aviso de la ubicación ya dice lo mismo: no se repite.
    consejo: deUbicacion
      ? null
      : 'Elegí un punto público de referencia: una esquina, una plaza o el frente del lugar. La plataforma nunca guarda tu domicilio.',
  };
}
