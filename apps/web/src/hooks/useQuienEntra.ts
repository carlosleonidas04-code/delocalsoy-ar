/** Quién mira una pantalla a la que se puede llegar directo por la dirección: pregunta al abrir (WP-2.12 y WP-2.13). */
import { useCallback, useEffect, useState } from 'react';
import { useSesion } from '../components/artefactos/SesionProvider';
import { capacidadesA3 } from '../lib/artefactoA3';

export function useQuienEntra() {
  const { estado, refrescar } = useSesion();
  const [revision, setRevision] = useState<'pendiente' | 'lista' | 'falla'>('pendiente');
  const revisar = useCallback(() => {
    setRevision('pendiente');
    refrescar().then(
      () => setRevision('lista'),
      () => setRevision('falla'),
    );
  }, [refrescar]);
  useEffect(revisar, [revisar]);
  const { puedeModerar, puedeAdministrarIngestas } = capacidadesA3(estado);
  return {
    revision,
    revisar,
    refrescar,
    sinSesion: estado.tipo === 'sin_sesion',
    /** Tiene el rol, pero todavía entra como cualquier vecino. */
    faltaSegundoPaso: estado.tipo === 'sesion' && estado.usuario.falta_segundo_paso === true,
    puedeModerar,
    puedeAdministrarIngestas,
  };
}
