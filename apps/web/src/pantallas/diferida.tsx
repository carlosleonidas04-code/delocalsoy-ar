/**
 * WP-2.2 (Ola 2, ficha §5 de FICHAS_PANTALLAS_OLA2_DESTRABADAS.md): cada
 * pantalla se descarga cuando se abre. La espera y la falla viven DENTRO del
 * área de contenido: la cabecera y la barra quedan siempre a la vista (H-1).
 *
 * React guarda para siempre el rechazo de un lazy(): sin esto, «Reintentar»
 * volvería a mostrar la misma falla sin pedir nada. reiniciarFallidas() cambia
 * las que fallaron por un pedido nuevo; las que ya cargaron no se tocan.
 */
import { lazy, Suspense, useEffect, useRef } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras, FallaEnPalabrasBoundary } from '../components/FallaEnPalabras';

type Componente = (props: any) => ReactNode;

const reinicios = new Set<() => void>();

/** Las pantallas cuya descarga falló se vuelven a pedir la próxima vez que se muestren. */
export function reiniciarFallidas(): void {
  for (const reiniciar of [...reinicios]) reiniciar();
}

export type PantallaDiferida<P> = ComponentType<P> & { precargar: () => void };

/** Lo que recibe la pantalla; nada, si no recibe nada. */
type Props<C extends Componente> = Parameters<C> extends [] ? object : Parameters<C>[0];

export function pantallaDiferida<C extends Componente>(
  cargar: () => Promise<{ default: C }>,
): PantallaDiferida<Props<C>> {
  type P = Props<C>;
  const reiniciar = () => {
    reinicios.delete(reiniciar);
    Actual = nueva();
  };
  const nueva = () =>
    lazy(() =>
      cargar().catch((error: unknown) => {
        reinicios.add(reiniciar);
        throw error;
      }),
    ) as unknown as ComponentType<P>;
  let Actual = nueva();

  const Pantalla = (props: P) => <Actual {...props} />;
  // Adelanta el pedido; si falla, lo cuenta quien la muestre.
  return Object.assign(Pantalla, { precargar: () => void cargar().catch(() => undefined) });
}

export interface PropsLimitePantalla {
  children: ReactNode;
  /** Ya se está en Inicio: «Ir al inicio» no cambia de pantalla, así que vuelve a pedirla. */
  enInicio?: boolean;
  /** Dónde se dibujan la espera y la falla; por defecto, en el lugar de la pantalla. */
  marco?: (contenido: ReactNode) => ReactNode;
  /** Además de ir a Inicio (por ejemplo, cerrar lo que se había abierto). */
  alIrAlInicio?: () => void;
}

/** Espera y falla de UNA pantalla. Usar con key={destino}: al cambiar de pestaña se sale de la falla. */
export function LimitePantalla({
  children,
  enInicio = false,
  marco = (contenido) => contenido,
  alIrAlInicio,
}: PropsLimitePantalla) {
  const intentos = useRef(0);
  useEffect(() => reiniciarFallidas, []);
  const irAlInicio = () => {
    window.location.hash = '#inicio';
    alIrAlInicio?.();
  };

  return (
    <FallaEnPalabrasBoundary
      fallback={(causa, despejar) => {
        const reintentar = () => {
          // Si ya se reintentó y hay señal, recargar: puede haberse publicado
          // otra versión, y Safari recuerda la falla hasta que se recarga.
          if (intentos.current > 0 && navigator.onLine) {
            window.location.reload();
            return;
          }
          intentos.current += 1;
          reiniciarFallidas();
          despejar();
        };
        return marco(
          <FallaEnPalabras
            causa={causa}
            onReintentar={reintentar}
            onIrAlInicio={enInicio ? reintentar : irAlInicio}
          />,
        );
      }}
    >
      <Suspense
        fallback={marco(
          <Esperando onIrAlInicio={enInicio ? () => window.location.reload() : irAlInicio} />,
        )}
      >
        {children}
      </Suspense>
    </FallaEnPalabrasBoundary>
  );
}
