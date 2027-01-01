/** Lee algo antes de mostrar la pantalla, con su espera, su falla y lo que se dice si no está (WP-3.10). */
import type { ReactNode } from 'react';
import { useLectura } from '../../hooks/useLectura';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';
import { IngresarCuenta } from '../IngresarCuenta';
import { PantallaDelPortal } from '../portal/Piezas';

export function LeerUno<T>({
  leer,
  clave,
  espera,
  noEsta,
  adentro = false,
  children,
}: {
  leer: (clave: string) => Promise<T | null>;
  clave: string;
  espera: string;
  noEsta: { titulo: string; texto: string; vuelve: { a: string; texto: string } };
  /** Ya hay una pantalla alrededor: sin la suya. */
  adentro?: boolean;
  children: (datos: T, reintentar: () => void) => ReactNode;
}) {
  const { estado, datos, falla, reintentar } = useLectura(leer, clave);
  if (estado === 'cargando') return <Esperando texto={espera} onReintentar={reintentar} />;
  if (estado === 'falla') {
    return (
      <div className={adentro ? undefined : 'card pantalla-datos'}>
        {falla.causa === 'sesionVencida' ? (
          <IngresarCuenta motivo="Tu sesión se venció. Ingresá de nuevo para seguir." tomaElFoco onListo={reintentar} onCancelar={() => (window.location.hash = noEsta.vuelve.a)} />
        ) : (
          <FallaEnPalabras causa={falla.causa} detalle={{ camino: falla.camino, codigo: falla.codigo }} onReintentar={reintentar} />
        )}
      </div>
    );
  }
  if (datos === null) {
    if (adentro) return <p>{noEsta.texto}</p>;
    return (
      <PantallaDelPortal titulo={noEsta.titulo} vuelve={noEsta.vuelve}>
        <p>{noEsta.texto}</p>
      </PantallaDelPortal>
    );
  }
  return <>{children(datos, reintentar)}</>;
}

export const NO_ESTA_EL_LUGAR = {
  titulo: 'No encontramos ese lugar.',
  texto: 'Puede que el enlace esté incompleto.',
  vuelve: { a: '#/territorio', texto: 'Dónde está la plataforma' },
};
export const NO_ESTA_EL_MURAL = {
  titulo: 'Este mural no está.',
  texto: 'Puede que su artista lo haya sacado, que todavía lo esté mirando la moderación o que el enlace esté incompleto.',
  vuelve: { a: '#inicio', texto: 'Inicio' },
};
