/** Lo que contaron los vecinos de un reporte, para quien lo tiene que cerrar (WP-3.4a, F-6). Nunca dice quién. */
import type { Lectura } from '../../hooks/useLectura';
import { RESPUESTA_EN_PALABRAS, noSePuedeCerrar, type ConfirmacionesDeReporte, type RespuestaConfirmacion } from '../../lib/confirmaciones';
import { fechaCorta } from '../../lib/fechas';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';

const ORDEN: readonly RespuestaConfirmacion[] = ['se_arreglo', 'sigue_igual', 'cambio_parcial'];

export function ConfirmacionesDeVecinos({
  lectura,
  cerrado,
}: {
  lectura: Lectura<ConfirmacionesDeReporte> & { reintentar: () => void };
  /** Ya está resuelto: no hay nada que cerrar. */
  cerrado: boolean;
}) {
  const { estado, datos, falla, reintentar } = lectura;
  if (estado === 'cargando') return <Esperando texto="Cargando lo que contaron los vecinos…" onReintentar={reintentar} />;
  if (estado === 'falla') return <FallaEnPalabras causa={falla.causa} tomaElFoco={false} onReintentar={reintentar} />;
  const { confirmaciones, observado_desde } = datos;
  const conUbicacion = confirmaciones.filter((c) => c.estaba_cerca !== null);
  const notas = confirmaciones.filter((c) => c.nota !== null);
  return (
    <section aria-labelledby="gestion-confirmaciones">
      <h3 id="gestion-confirmaciones">Confirmaciones de vecinos</h3>
      {confirmaciones.length === 0 ? (
        <p>Todavía nadie contó cómo está.</p>
      ) : (
        <>
          <ul>
            {ORDEN.map((r) => {
              const fechas = confirmaciones.filter((c) => c.respuesta === r).map((c) => fechaCorta(c.en) ?? 'sin fecha');
              return (
                fechas.length > 0 && (
                  <li key={r}>
                    {RESPUESTA_EN_PALABRAS[r]}: {fechas.length} ({[...new Set(fechas)].join(', ')})
                  </li>
                )
              );
            })}
          </ul>
          {conUbicacion.length > 0 && (
            <p>
              «Estaba cerca»: sí, {conUbicacion.filter((c) => c.estaba_cerca).length} de {conUbicacion.length}.{' '}
              <span className="datos-nota">Dato del teléfono, no es prueba.</span>
            </p>
          )}
          {notas.map((c, i) => (
            <p key={i}>
              {fechaCorta(c.en)} · {RESPUESTA_EN_PALABRAS[c.respuesta]}: «{c.nota}»
            </p>
          ))}
        </>
      )}
      {observado_desde !== null && (
        <p>
          {cerrado
            ? `Alguien dijo que sigue igual el ${fechaCorta(observado_desde) ?? 'día que pasó'}, después de que se marcó como resuelto. Contá qué comprobaste.`
            : noSePuedeCerrar(observado_desde)}
        </p>
      )}
    </section>
  );
}
