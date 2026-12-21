/**
 * DELocalSoy.AR — Esperando (WP-0.6·1, ficha §2.1 del destrabe de pantallas,
 * ratificada por la DH 20-dic-2026).
 *
 * Estado de paso honesto: mientras una pantalla todavía no cargó, la persona
 * nunca ve un blanco y sabe que algo está pasando (H-1: el límite de espera
 * de la raíz no mostraba nada). Cuatro tramos declarados:
 *   tramo 1 (0 a 300 ms): nada — una carga rápida no parpadea; el alto queda
 *                          reservado (mínimo 320 px) y nada salta;
 *   tramo 2 (300 ms a 8 s): «Cargando…»;
 *   tramo 3 (8 s a 20 s): lo anterior y, debajo, «Está tardando más de lo
 *                          normal. Seguimos intentando.»;
 *   tramo 4 (más de 20 s): lo anterior y los botones «Reintentar» e
 *                          «Ir al inicio».
 *
 * Honestidad (R15): no inventa porcentajes ni tiempos restantes — no se sabe
 * cuánto falta. Una pantalla con texto propio lo pasa por `texto` y
 * reemplaza SOLO «Cargando…». Sin animación por defecto: la persona que pidió
 * menos movimiento no recibe movimiento. El lector de pantalla anuncia
 * «Cargando» una sola vez (región role="status": el texto se inserta una vez
 * y no vuelve a cambiar). Sin dependencias nuevas.
 */
import { useEffect, useState } from 'react';

/** Umbrales de la ficha §2.1 (ms desde que el estado de espera se monta). */
export const MS_TRAMO_2 = 300;
export const MS_TRAMO_3 = 8_000;
export const MS_TRAMO_4 = 20_000;

export type TramoEspera = 1 | 2 | 3 | 4;

/** Tramo que corresponde a `ms` de espera (función pura, probada). */
export function tramoDeEspera(ms: number): TramoEspera {
  if (ms < MS_TRAMO_2) return 1;
  if (ms < MS_TRAMO_3) return 2;
  if (ms < MS_TRAMO_4) return 3;
  return 4;
}

export const TEXTO_TRAMO_2 = 'Cargando…';
export const TEXTO_TRAMO_3 = 'Está tardando más de lo normal. Seguimos intentando.';

export interface PropsEsperando {
  /** Texto propio de la pantalla; reemplaza solo «Cargando…». */
  texto?: string;
  /** Reintentar: por defecto vuelve a cargar la página (reintenta todo). */
  onReintentar?: () => void;
  /** Ir al inicio: por defecto escribe el hash #inicio. */
  onIrAlInicio?: () => void;
}

export function Esperando({
  texto = TEXTO_TRAMO_2,
  onReintentar,
  onIrAlInicio,
}: PropsEsperando) {
  const [tramo, setTramo] = useState<TramoEspera>(1);

  useEffect(() => {
    const t2 = setTimeout(() => setTramo(2), MS_TRAMO_2);
    const t3 = setTimeout(() => setTramo(3), MS_TRAMO_3);
    const t4 = setTimeout(() => setTramo(4), MS_TRAMO_4);
    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  return (
    <div role="status" aria-live="polite" className="esperando">
      {tramo >= 2 && <p className="esperando__texto">{texto}</p>}
      {tramo >= 3 && <p className="esperando__detalle">{TEXTO_TRAMO_3}</p>}
      {tramo >= 4 && (
        <div className="esperando__acciones">
          <button
            type="button"
            className="esperando__boton"
            onClick={onReintentar ?? (() => window.location.reload())}
          >
            Reintentar
          </button>
          <button
            type="button"
            className="esperando__boton"
            onClick={onIrAlInicio ?? (() => { window.location.hash = '#inicio'; })}
          >
            Ir al inicio
          </button>
        </div>
      )}
    </div>
  );
}

export default Esperando;
