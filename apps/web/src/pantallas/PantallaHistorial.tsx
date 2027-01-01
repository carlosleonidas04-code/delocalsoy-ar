/** Historial de una ficha (5.8, parte D): qué cambió y cuándo, sin cuenta y sin decir quién. */
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { fechaCorta } from '../lib/fechas';
import { TOPE_DEL_HISTORIAL, enElHistorial, leerHistorial, type HistorialDeFicha } from '../lib/historialDeFicha';
import { hashDeComercio } from '../lib/navegacionIA';

export default function PantallaHistorial({ comercioId }: { comercioId: string }) {
  const lectura = useLectura(leerHistorial, comercioId);
  const ficha = hashDeComercio(comercioId) ?? '#mas';
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={ficha}>
          {lectura.datos?.titulo ?? 'Al comercio'}
        </a>
      </p>
      <TituloDePantalla>Historial de la ficha</TituloDePantalla>
      <p>Qué cambió y cuándo. Del cambio más nuevo al más viejo.</p>
      {lectura.falla?.codigo === '404' ? (
        <p>No encontramos este comercio. Puede que ya no esté publicado.</p>
      ) : (
        <SeccionDeLectura<HistorialDeFicha>
          id="historial"
          titulo="Los cambios"
          lectura={lectura}
          espera="Cargando los cambios…"
          vacio="Todavía no hay cambios anotados."
          estaVacia={(d) => d.entradas.length === 0}
          lleno={({ entradas, recortado }) => (
            <>
              <ol className="historial-ficha">
                {entradas.map((e, i) => {
                  const { que, detalle } = enElHistorial(e);
                  return (
                    <li key={e.occurred_at + i}>
                      <span className="datos-nota">{fechaCorta(e.occurred_at) ?? 'Sin fecha'}</span>
                      <strong>{que}</strong>
                      {detalle !== null && <span>{detalle}</span>}
                    </li>
                  );
                })}
              </ol>
              {recortado && <p>Se muestran los últimos {TOPE_DEL_HISTORIAL} cambios.</p>}
            </>
          )}
        />
      )}
      <p>Los cambios no se borran. Nunca decimos quién hizo cada uno.</p>
      <p>
        <a className="datos-enlace" href="#/datos/auditoria">
          Ver el libro de sellos
        </a>
      </p>
    </div>
  );
}
