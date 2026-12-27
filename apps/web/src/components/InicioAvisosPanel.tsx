/** Los avisos vigentes del departamento, en Inicio: cada uno lleva a leerlo entero (WP-3.7). */
import { useLectura } from '../hooks/useLectura';
import { TEXTO_NO_ALERTA, type AvisoPublico } from '../lib/avisos';
import { fuenteDelAviso, grupoDe, hashDeAviso, hashDelPortal, hastaCuando, leerAvisosDe, tipoDeAviso } from '../lib/portal';
import './datos/datos.css';
import { SeccionDeLectura } from './datos/SeccionDeLectura';

/** Los vencidos y los desmentidos se leen en «Avisos»: acá va solo lo que vale hoy. */
const leer = async (departamento: string): Promise<AvisoPublico[]> =>
  (await leerAvisosDe(departamento)).filter((a) => grupoDe(a) === 'vigentes');

export function InicioAvisosPanel({ nodoKey, departamento }: { nodoKey: string; departamento: string }) {
  const lectura = useLectura(leer, nodoKey);
  return (
    <div className="inicio-avisos">
      <SeccionDeLectura
        id="inicio-avisos"
        titulo={`Avisos de ${departamento}`}
        lectura={lectura}
        espera="Cargando los avisos…"
        vacio="No hay avisos vigentes. No quiere decir que no pase nada: seguí siempre la fuente oficial."
        estaVacia={(avisos) => avisos.length === 0}
        lleno={(avisos) => <LosVigentes avisos={avisos} />}
      />
      <p>
        <a className="datos-enlace" href={hashDelPortal('avisos')}>
          Todos los avisos
        </a>
      </p>
    </div>
  );
}

export function LosVigentes({ avisos }: { avisos: readonly AvisoPublico[] }) {
  return (
    <>
      <ul>
        {avisos.map((a) => (
          <li key={a.id}>
            <a className="datos-enlace" href={hashDeAviso(a.id)}>
              {a.titulo}
            </a>
            <p className="datos-nota">
              {tipoDeAviso(a.tipo)} · Fuente: {fuenteDelAviso(a)} · {hastaCuando(a)}
            </p>
          </li>
        ))}
      </ul>
      <p>{TEXTO_NO_ALERTA}</p>
    </>
  );
}
