/**
 * DELocalSoy.AR — Bloque «qué es» del destino Inicio (OP-R1, épica #724).
 *
 * Presentación pura: el texto vive en lib/productoTexto.ts (fuente única
 * editable por la DH) y este componente solo lo muestra.
 */
import { QUE_ES_PLATAFORMA } from '../lib/productoTexto';

export function InicioQueEs() {
  return (
    <section className="card inicio-que-es" data-state="ok">
      <h2>¿Qué es DELocalSoy.AR?</h2>
      <p>{QUE_ES_PLATAFORMA}</p>
    </section>
  );
}
