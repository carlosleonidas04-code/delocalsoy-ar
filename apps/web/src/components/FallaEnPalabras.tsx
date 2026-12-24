/**
 * DELocalSoy.AR — FallaEnPalabras (WP-0.6·4, ficha §2.2 del destrabe de
 * pantallas, ratificada por la DH 20-dic-2026).
 *
 * Estado de error en palabras: quien intentó algo (abrir una pantalla,
 * enviar un reporte, preguntar) y no salió entiende qué pasó, qué quedó
 * guardado y qué puede hacer. Hoy leería el mensaje técnico tal cual, por
 * ejemplo «Respuesta malformada de …» (H-6); aquí eso nunca se muestra.
 *
 * La tabla de causas es la de la ficha, textual: doce causas, tres líneas
 * y un botón. La línea 2 (qué quedó guardado) solo aparece si la acción era
 * una escritura, y dice la verdad: no se guardó, quedó guardado o no se
 * sabe. El detalle técnico, si hace falta, vive en el plegable «Detalle
 * para quien audita» (§2.3): camino pedido y código de respuesta, nunca
 * datos de la persona ni el mensaje del servidor.
 *
 * Honestidad (R15): ninguna falla repite lo que la persona escribió; el
 * rótulo del campo faltante lo pasa quien invoca, con el nombre que la
 * persona ve. La falla se anuncia con role="alert" y el foco va a su
 * primera línea. Toda falla tiene una salida con objetivo táctil de 44 px
 * (ADR-061): «Ir al inicio» está siempre disponible. Sin dependencias
 * nuevas.
 */
import { Component, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

/** Las doce causas de la tabla de la ficha §2.2. */
export type CausaFalla =
  | 'sinConexion'
  | 'servidor'
  | 'ilegible'
  | 'demasiadosPedidos'
  | 'sesionVencida'
  | 'sinPermiso'
  | 'visitante'
  | 'noExiste'
  | 'yaCambio'
  | 'escrituraInvalida'
  | 'noSeAbrio'
  | 'otra';

export interface TextosFalla {
  /** Línea 1: qué pasó («Lo escrito no sirve» tiene dos líneas). */
  linea1: string[];
  /** Línea 3: qué podés hacer; la ficha la omite en «Lo escrito no sirve». */
  linea3: string | null;
  /** Botón primario según la causa. */
  boton: string;
}

/** Tabla de la ficha §2.2, textual. «{campo}» se reemplaza por el rótulo. */
export const CAUSAS_FALLA: Record<CausaFalla, TextosFalla> = {
  sinConexion: {
    linea1: ['Sin conexión.'],
    linea3: 'Probá de nuevo cuando tengas señal.',
    boton: 'Reintentar',
  },
  servidor: {
    linea1: ['No pudimos traer la información.'],
    linea3: 'El problema es nuestro, no tuyo. Probá de nuevo en unos minutos.',
    boton: 'Reintentar',
  },
  ilegible: {
    linea1: ['Recibimos una respuesta que no pudimos leer.'],
    linea3: 'Probá de nuevo. Si sigue igual, probá más tarde.',
    boton: 'Reintentar',
  },
  demasiadosPedidos: {
    linea1: ['Hiciste muchos pedidos seguidos.'],
    linea3: 'Esperá un minuto y probá de nuevo.',
    boton: 'Reintentar',
  },
  sesionVencida: {
    linea1: ['Tu sesión se venció.'],
    linea3: 'Ingresá de nuevo para seguir.',
    boton: 'Ingresar',
  },
  sinPermiso: {
    linea1: ['Tu cuenta no tiene permiso para esto.'],
    linea3: 'Podés volver al inicio.',
    boton: 'Ir al inicio',
  },
  visitante: {
    linea1: ['Tu cuenta de visitante solo puede mirar.'],
    linea3: 'Para reportar o publicar necesitás una cuenta de vecino o de ciudadano.',
    boton: 'Ir al inicio',
  },
  noExiste: {
    linea1: ['No encontramos lo que buscabas.'],
    linea3: 'Puede que ya no exista o que el enlace esté incompleto.',
    boton: 'Ir al inicio',
  },
  yaCambio: {
    linea1: ['Esto ya cambió mientras lo mirabas.'],
    linea3: 'Actualizá la pantalla para ver cómo está ahora.',
    boton: 'Actualizar',
  },
  escrituraInvalida: {
    linea1: ['Revisá lo que escribiste.', 'Falta completar: {campo}.'],
    linea3: null,
    boton: 'Volver a escribir',
  },
  noSeAbrio: {
    linea1: ['No pudimos abrir esta pantalla.'],
    linea3: 'Suele pasar con señal débil. Probá de nuevo.',
    boton: 'Reintentar',
  },
  otra: {
    linea1: ['Algo salió mal de nuestro lado.'],
    linea3: 'Probá de nuevo. Si sigue igual, probá más tarde.',
    boton: 'Reintentar',
  },
};

/** Qué quedó guardado (línea 2 de la ficha), solo si la acción era una escritura. */
export type GuardadoFalla = 'noLlego' | 'llegoYFalloDespues' | 'seCortoAlEnviar';

/** Los tres textos de la ficha: no llegó, llegó y falló después, se cortó al enviar. */
export function textoGuardado(
  guardado: GuardadoFalla,
  nombre: 'reporte' | 'cambio' = 'cambio',
): string {
  if (guardado === 'noLlego') return 'No se guardó nada.';
  if (guardado === 'llegoYFalloDespues') return 'Tu ' + nombre + ' quedó guardado.';
  return 'No sabemos si se guardó. Mirá en «Tus reportes» antes de enviarlo de nuevo.';
}

/** Lo que el cliente deduce del resultado (ficha §2.2, «Datos»). */
export type EntradaDeduccion =
  | 'sinConexion'
  | 'tiempoAgotado'
  | 'respuestaIlegible'
  | { estado: number };

/**
 * Deduce la causa desde el resultado de un pedido de lectura (función pura,
 * probada): sin conexión, tiempo agotado, respuesta ilegible o un código de
 * respuesta. «Lo escrito no sirve» no se deduce del código: quien invoca la
 * usa cuando su formulario ya sabe qué campo falta y pasa el rótulo.
 */
export function deducirCausa(entrada: EntradaDeduccion): CausaFalla {
  if (entrada === 'sinConexion') return 'sinConexion';
  if (entrada === 'tiempoAgotado') return 'servidor';
  if (entrada === 'respuestaIlegible') return 'ilegible';
  const estado = entrada.estado;
  if (estado === 401) return 'sesionVencida';
  if (estado === 403) return 'sinPermiso';
  if (estado === 404) return 'noExiste';
  if (estado === 409) return 'yaCambio';
  if (estado === 429) return 'demasiadosPedidos';
  if (estado >= 500) return 'servidor';
  return 'otra';
}

export interface PropsFallaEnPalabras {
  causa: CausaFalla;
  /** Solo si la acción era una escritura: qué quedó guardado (línea 2). */
  guardado?: GuardadoFalla;
  /** Nombre legible de lo que se escribía: «Tu {reporte o cambio} quedó guardado.». */
  nombreEscritura?: 'reporte' | 'cambio';
  /** Rótulo del campo faltante tal como la persona lo ve (solo «Lo escrito no sirve»). */
  campoFaltante?: string;
  /** Detalle para quien audita (§2.3): camino pedido y código; nunca datos de la persona. */
  detalle?: { camino: string; codigo?: string };
  /** false si la falla no responde a algo que la persona hizo: se anuncia sin mover el foco. */
  tomaElFoco?: boolean;
  /** Acciones; las que no llegan usan la salida por defecto de la ficha. */
  onReintentar?: () => void;
  onActualizar?: () => void;
  onIngresar?: () => void;
  onVolverAEscribir?: () => void;
  onIrAlInicio?: () => void;
}

export function FallaEnPalabras({
  causa,
  guardado,
  nombreEscritura = 'cambio',
  campoFaltante,
  detalle,
  tomaElFoco = true,
  onReintentar,
  onActualizar,
  onIngresar,
  onVolverAEscribir,
  onIrAlInicio,
}: PropsFallaEnPalabras) {
  const textos = CAUSAS_FALLA[causa];
  const primera = useRef<HTMLParagraphElement | null>(null);

  // La falla se anuncia (role="alert") y el foco va a su primera línea.
  useEffect(() => {
    if (tomaElFoco) primera.current?.focus();
  }, [tomaElFoco]);

  const irAlInicio = onIrAlInicio ?? (() => {
    window.location.hash = '#inicio';
  });

  /** Botón primario de la causa; «Ir al inicio» siempre está como salida. */
  let primaria: { etiqueta: string; al: () => void } | null = null;
  if (textos.boton === 'Reintentar') {
    primaria = { etiqueta: textos.boton, al: onReintentar ?? (() => { window.location.reload(); }) };
  } else if (textos.boton === 'Actualizar') {
    primaria = { etiqueta: textos.boton, al: onActualizar ?? (() => { window.location.reload(); }) };
  } else if (textos.boton === 'Ingresar') {
    // «Ingresar» depende de la pantalla: sin destino honesto, queda solo «Ir al inicio».
    primaria = onIngresar ? { etiqueta: textos.boton, al: onIngresar } : null;
  } else if (textos.boton === 'Volver a escribir') {
    primaria = onVolverAEscribir ? { etiqueta: textos.boton, al: onVolverAEscribir } : null;
  }

  const linea1 = textos.linea1.map((l) => l.replace('{campo}', campoFaltante ?? 'un dato'));

  return (
    <div role="alert" className="falla">
      {linea1.map((l, i) => (
        <p
          key={i}
          className="falla__linea"
          tabIndex={i === 0 ? -1 : undefined}
          ref={i === 0 ? primera : undefined}
        >
          {l}
        </p>
      ))}
      {guardado && (
        <p className="falla__guardado">{textoGuardado(guardado, nombreEscritura)}</p>
      )}
      {textos.linea3 && <p className="falla__que-hacer">{textos.linea3}</p>}
      <div className="falla__acciones">
        {primaria && (
          <button type="button" className="falla__boton" onClick={primaria.al}>
            {primaria.etiqueta}
          </button>
        )}
        <button type="button" className="falla__boton" onClick={irAlInicio}>
          Ir al inicio
        </button>
      </div>
      {detalle && (
        <details className="falla__detalle-audita">
          <summary>Detalle para quien audita</summary>
          <p>
            Camino pedido: {detalle.camino}. Código de respuesta: {detalle.codigo ?? 'sin dato'}.
          </p>
        </details>
      )}
    </div>
  );
}

/** Props del límite de la raíz: la barrera decide la causa y delega la carcasa. */
interface PropsLimite {
  children: ReactNode;
  /** `despejar` vuelve a mostrar el contenido (WP-2.2: reintentar sin recargar). */
  fallback: (causa: CausaFalla, despejar: () => void) => ReactNode;
}

/**
 * Límite de errores de la raíz (WP-0.6·4): una pantalla que no se pudo
 * abrir (módulo diferido que no llegó, señal débil) o que falló al
 * renderizar cae aquí. Deduce la causa del resultado; el mensaje técnico
 * del error capturado NUNCA se muestra (H-6).
 */
export class FallaEnPalabrasBoundary extends Component<
  PropsLimite,
  { causa: CausaFalla | null }
> {
  state = { causa: null as CausaFalla | null };

  static getDerivedStateFromError() {
    return { causa: 'otra' as CausaFalla };
  }

  componentDidCatch(error: unknown) {
    const mensaje = error instanceof Error ? error.message : String(error);
    if (/dynamically imported module|module script failed/i.test(mensaje)) {
      this.setState({ causa: 'noSeAbrio' });
    }
  }

  despejar = () => this.setState({ causa: null });

  render() {
    if (this.state.causa) return this.props.fallback(this.state.causa, this.despejar);
    return this.props.children;
  }
}

export default FallaEnPalabras;
