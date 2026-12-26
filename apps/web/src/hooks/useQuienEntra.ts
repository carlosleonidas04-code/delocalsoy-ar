/** Quién mira una pantalla a la que se puede llegar directo por la dirección: pregunta al abrir (WP-2.12 y WP-2.13). */
import { useCallback, useEffect, useState } from 'react';
import { useSesion } from '../components/artefactos/SesionProvider';
import type { CausaFalla } from '../components/FallaEnPalabras';
import { capacidadesA3 } from '../lib/artefactoA3';
import { SesionError } from '../lib/sesion';

export function causaDe(e: unknown): CausaFalla {
  const codigo = e instanceof SesionError ? e.codigo : null;
  if (codigo === 'demasiados_intentos') return 'demasiadosPedidos';
  return codigo === 'sin_conexion' ? 'sinConexion' : 'servidor';
}

export function useQuienEntra() {
  const { estado, refrescar } = useSesion();
  const [revision, setRevision] = useState<'pendiente' | 'lista' | 'falla'>('pendiente');
  const [causa, setCausa] = useState<CausaFalla>('servidor');
  const revisar = useCallback(() => {
    setRevision('pendiente');
    refrescar().then(
      () => setRevision('lista'),
      (e: unknown) => {
        setCausa(causaDe(e));
        setRevision('falla');
      },
    );
  }, [refrescar]);
  useEffect(revisar, [revisar]);
  const { puedeModerar, puedeAdministrarIngestas } = capacidadesA3(estado);
  return {
    revision,
    /** Por qué no se pudo preguntar, si `revision` es 'falla'. */
    causa,
    revisar,
    refrescar,
    sinSesion: estado.tipo === 'sin_sesion',
    /** Entró con una cuenta que solo mira. */
    esVisitante: estado.tipo === 'sesion' && estado.usuario.rol === 'visitante',
    /** Tiene el rol, pero todavía entra como cualquier vecino. */
    faltaSegundoPaso: estado.tipo === 'sesion' && estado.usuario.falta_segundo_paso === true,
    puedeModerar,
    puedeAdministrarIngestas,
  };
}
