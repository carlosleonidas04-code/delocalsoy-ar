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

export function pantallaDiferida<C extends Componente>(
  cargar: () => Promise<{ default: C }>,
): PantallaDiferida<Parameters<C>[0]> {
  type P = Parameters<C>[0];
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

/** Espera y falla de UNA pantalla. Usar con key={destino}: al cambiar de pestaña se sale de la falla. */
export function LimitePantalla({ children }: { children: ReactNode }) {
  const intentos = useRef(0);
  useEffect(() => reiniciarFallidas, []);

  return (
    <FallaEnPalabrasBoundary
      fallback={(causa, despejar) => (
        <FallaEnPalabras
          causa={causa}
          onReintentar={() => {
            // Si ya se reintentó y hay señal, lo guardado en el celular quedó
            // viejo (se publicó otra versión): recién ahí se recarga la página.
            if (intentos.current > 0 && navigator.onLine) {
              window.location.reload();
              return;
            }
            intentos.current += 1;
            reiniciarFallidas();
            despejar();
          }}
        />
      )}
    >
      <Suspense fallback={<Esperando />}>{children}</Suspense>
    </FallaEnPalabrasBoundary>
  );
}
