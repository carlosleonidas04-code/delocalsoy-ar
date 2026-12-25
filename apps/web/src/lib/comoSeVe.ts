/**
 * DELocalSoy.AR — «Cómo se ve» (WP-2.17, FICHAS_PANTALLAS_LO_BASICO.md): la
 * letra, los colores y el movimiento que eligió la persona. Se guarda en el
 * teléfono, no en la cuenta. Los colores siguen en su clave de siempre
 * (lib/tema.ts), así nadie pierde lo que ya eligió.
 *
 * Todo se aplica con atributos en la raíz de la página: las reglas están en
 * styles/tokens.css (colores) y styles/como-se-ve.css (lo demás).
 */
import { TEMA_DEFAULT, TEMA_STORAGE_KEY, leerTemaGuardado, temaResuelto, type TemaMode } from './tema';

export type Letra = 'normal' | 'grande' | 'muy-grande';

export interface ComoSeVe {
  letra: Letra;
  tema: TemaMode;
  /** Textos más simples: la versión de lectura fácil donde la hay. */
  simples: boolean;
  /** Menos movimiento, aunque el teléfono no lo tenga pedido. */
  quieto: boolean;
  /** Subrayar todos los enlaces. */
  subrayados: boolean;
}

export const COMO_SE_VE_STORAGE_KEY = 'delocalsoy.como-se-ve';

export const COMO_VIENE: ComoSeVe = {
  letra: 'normal',
  tema: TEMA_DEFAULT,
  simples: false,
  quieto: false,
  subrayados: false,
};

export const OPCIONES_LETRA: ReadonlyArray<{ valor: Letra; titulo: string }> = [
  { valor: 'normal', titulo: 'Normal' },
  { valor: 'grande', titulo: 'Grande' },
  { valor: 'muy-grande', titulo: 'Muy grande' },
];

export const estaComoViene = (a: ComoSeVe): boolean =>
  (Object.keys(COMO_VIENE) as (keyof ComoSeVe)[]).every((k) => a[k] === COMO_VIENE[k]);

type Lector = Pick<Storage, 'getItem'>;
type Escritor = Pick<Storage, 'setItem'>;

/** Lo guardado. Lo que falta, no se entiende o no se puede leer queda como viene: jamás lanza. */
export function leerComoSeVe(deposito: () => Lector): ComoSeVe {
  const tema = leerTemaGuardado(() => deposito().getItem(TEMA_STORAGE_KEY));
  try {
    const g = JSON.parse(deposito().getItem(COMO_SE_VE_STORAGE_KEY) ?? 'null') as Partial<ComoSeVe> | null;
    return {
      letra: OPCIONES_LETRA.find((o) => o.valor === g?.letra)?.valor ?? COMO_VIENE.letra,
      tema,
      simples: g?.simples === true,
      quieto: g?.quieto === true,
      subrayados: g?.subrayados === true,
    };
  } catch {
    return { ...COMO_VIENE, tema };
  }
}

/** Guarda en el teléfono. false: no se pudo, y vale hasta cerrar la página. */
export function guardarComoSeVe({ tema, ...resto }: ComoSeVe, deposito: () => Escritor): boolean {
  try {
    deposito().setItem(TEMA_STORAGE_KEY, tema);
    deposito().setItem(COMO_SE_VE_STORAGE_KEY, JSON.stringify(resto));
    return true;
  } catch {
    return false;
  }
}

/** Los atributos de la raíz. null: el atributo no va. */
export function atributosDe(a: ComoSeVe, sistemaOscuro: boolean): Record<string, string | null> {
  return {
    'data-theme': temaResuelto(a.tema, sistemaOscuro),
    // Mucho contraste se apoya en el tema oscuro y le cambia los colores.
    'data-contraste': a.tema === 'contraste' ? 'mucho' : null,
    'data-letra': a.letra === 'normal' ? null : a.letra,
    'data-movimiento': a.quieto ? 'menos' : null,
    'data-enlaces': a.subrayados ? 'subrayados' : null,
  };
}

/** ¿Se puede animar? No, si lo pide el teléfono o si se eligió «Menos movimiento». */
export const conMovimiento = (): boolean =>
  document.documentElement.getAttribute('data-movimiento') !== 'menos' &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
