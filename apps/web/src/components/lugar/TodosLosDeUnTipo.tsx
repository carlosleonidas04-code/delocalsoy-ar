/** Los lugares de un tipo (WP-3.8): los primeros que trae la ficha y, al pedirlos, todos, de a 20. */
import { LUGARES_POR_PAGINA } from '@delocalsoy/contracts';
import { useEffect, useRef, useState } from 'react';
import { useLectura } from '../../hooks/useLectura';
import type { QueHay } from '@delocalsoy/contracts';
import { PROTEGIDO, caminoDeLista, direccionDe, leerPagina } from '../../lib/lugares';
import { Paginador } from '../datos/Paginador';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';

type Tipo = QueHay['por_tipo'][number];
const leer = (camino: string) => leerPagina(camino);

export function UnosLugares({ lugares }: { lugares: Tipo['ejemplos'] }) {
  return (
    <ul>
      {lugares.map((e, i) => {
        const a = direccionDe(e);
        return (
          <li key={e.id ?? i}>
            {a === null ? (
              <strong>{e.nombre}</strong>
            ) : (
              <a className="datos-enlace" href={a}>
                {e.nombre}
              </a>
            )}
            <span>{e.lugar.nombre}</span>
            {e.protegido && <span>{PROTEGIDO}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function TodosLosDeUnTipo({ clave, tipo }: { clave: string; tipo: Tipo }) {
  const [pagina, setPagina] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const { estado, datos, falla, reintentar } = useLectura(leer, pagina === 0 ? null : caminoDeLista(clave, tipo.tipo, pagina));
  const abierta = pagina > 0;
  // El botón que se tocó ya no está: el foco va a la lista.
  useEffect(() => {
    if (abierta) caja.current?.focus();
  }, [abierta, pagina]);
  if (!abierta) {
    return (
      <>
        <UnosLugares lugares={tipo.ejemplos} />
        {tipo.cantidad > tipo.ejemplos.length && (
          <>
            <p className="datos-nota">
              Van los primeros {tipo.ejemplos.length} de {tipo.cantidad}, en orden alfabético.
            </p>
            <button type="button" className="datos-boton" onClick={() => setPagina(1)}>
              Ver los {tipo.cantidad}
            </button>
          </>
        )}
      </>
    );
  }
  return (
    <div ref={caja} tabIndex={-1} role="group" aria-label={`${tipo.nombre}, todos`} className="lugar-todos">
      {estado === 'cargando' && <Esperando texto="Cargando los lugares…" onReintentar={reintentar} />}
      {estado === 'falla' && (
        <FallaEnPalabras causa={falla.causa} detalle={{ camino: falla.camino, codigo: falla.codigo }} onReintentar={reintentar} />
      )}
      {estado === 'listo' &&
        (datos === null || datos.total === 0 ? (
          <p>Estos lugares ya no están publicados.</p>
        ) : (
          <>
            <UnosLugares lugares={datos.lugares} />
            <Paginador titulo={tipo.nombre} pagina={datos.pagina} porPagina={LUGARES_POR_PAGINA} total={datos.total} onPasar={setPagina} />
          </>
        ))}
    </div>
  );
}
