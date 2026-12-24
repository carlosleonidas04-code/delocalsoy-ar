/**
 * DELocalSoy.AR — Tema de la plataforma (CARCASA-2 CA-R1, épica #799).
 *
 * Fuente única del tema elegido por la DH: el selector vive en
 * Mi cuenta › Apariencia (AparienciaPanel), el estado vive en App y aquí viven las
 * reglas puras: qué valores son válidos, cómo se guarda y cómo se resuelve
 * al tema concreto que aplica tokens.css («Automático» sigue al celular).
 *
 * Rótulos humanos con el valor crudo preservado (patrón REF-R8);
 * node-puro y testeable (tema.test.ts); jamás lanza (default 'auto').
 */

export type TemaMode = 'light' | 'dark' | 'auto';

/** Clave de persistencia del tema en localStorage. */
export const TEMA_STORAGE_KEY = 'delocalsoy.tema';

/** Tema aplicado cuando no hay elección guardada: sigue al sistema. */
export const TEMA_DEFAULT: TemaMode = 'auto';

/** Opciones del selector en lenguaje de vecino (valor crudo preservado). */
export const OPCIONES_TEMA: ReadonlyArray<{ valor: TemaMode; titulo: string; descripcion: string }> = [
  { valor: 'light', titulo: 'Claro', descripcion: 'superficies claras, tinta oscura' },
  { valor: 'dark', titulo: 'Oscuro', descripcion: 'superficies oscuras, tinta clara' },
  { valor: 'auto', titulo: 'Automático', descripcion: 'sigue la configuración de tu celular' },
] as const;

const TEMAS_VALIDOS: ReadonlyArray<TemaMode> = ['light', 'dark', 'auto'];

/**
 * Lee el tema guardado y lo valida. Cualquier valor ausente, inválido o
 * inaccesible cae en TEMA_DEFAULT sin lanzar (el tema jamás bloquea la app).
 */
export function leerTemaGuardado(get: () => string | null): TemaMode {
  let guardado: string | null = null;
  try {
    guardado = get();
  } catch {
    return TEMA_DEFAULT;
  }
  if (guardado === null || guardado === '') return TEMA_DEFAULT;
  return (TEMAS_VALIDOS as ReadonlyArray<string>).includes(guardado)
    ? (guardado as TemaMode)
    : TEMA_DEFAULT;
}

/**
 * Resuelve el tema concreto que tokens.css debe aplicar.
 * 'auto' no toca data-theme con un valor fijo: sigue al sistema
 * (prefers-color-scheme) en el momento de la consulta.
 */
export function temaResuelto(tema: TemaMode, sistemaOscuro: boolean): 'light' | 'dark' {
  if (tema === 'auto') return sistemaOscuro ? 'dark' : 'light';
  return tema;
}
