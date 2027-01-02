/**
 * La ficha de un comercio (`#comercio/:id`). Hasta la parte 5.10 estaba adentro de
 * «Comercios», en Más, con las de todos los demás. La página completa es la parte D.
 */
import { AL_MERCADO } from '../components/mercado/Piezas';
import { ComercioRelayForm } from '../components/ComercioRelayForm';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { LaPromocion } from '../components/ofertas/LaPromocion';
import { ElToldo, LaFrase, LasDestacadas } from '../components/ofertas/Vidriera';
import { PantallaDelPortal } from '../components/portal/Piezas';
import { useLectura } from '../hooks/useLectura';
import { precioEnPalabras, type ConPrecio } from '../lib/cargarOferta';
import { esOrigenSintetico, type ComercioItem } from '../lib/comercios';
import { comoAtiende, etiquetaEstadoFichaVecino, etiquetaHabilitacionVecino, etiquetaOrigenVecino, etiquetaRubroVecino, etiquetaTitularVecino, etiquetaZonaVecino } from '../lib/comerciosVitrinaTexto';
import { DataSourceHttpError } from '../lib/dataSource';
import { nombreDepartamento } from '../lib/departamentos';
import { hashHistorial } from '../lib/historialDeFicha';
import { FallaLectura, leerCuerpo } from '../lib/lectura';
import { cuantos, siSeConsigue } from '../lib/mercado';
import { promocionDe } from '../lib/promociones';
import { hashAvisar, hashBloquear, hashEsMio, hashQuienVende } from '../lib/titulares';
import { defaultDataSource } from '../lib/territorioTypes';
import '../components/titulares/titulares.css';

type Oferta = ConPrecio & Parameters<typeof siSeConsigue>[0] & { id: string; nombre: string } & Record<string, unknown>;
interface Leido {
  /** Null: no está publicado, o no está aprobado. */
  ficha: ComercioItem | null;
  ofertas: Oferta[];
}

async function leer(id: string): Promise<Leido> {
  try {
    const { ficha } = await defaultDataSource.getComercio!(id);
    if (esOrigenSintetico(ficha)) return { ficha, ofertas: [] };
    const { data } = await leerCuerpo<{ data: Oferta[] }>(`/api/activos/${encodeURIComponent(id)}/productos`, ['data']);
    return { ficha, ofertas: data };
  } catch (e) {
    if (e instanceof DataSourceHttpError) {
      if (e.status === 404) return { ficha: null, ofertas: [] };
      throw new FallaLectura('servidor', '/api/comercios', String(e.status));
    }
    throw e;
  }
}

/** Lo que escribió el comercio, o quien lo sumó. Nadie lo comprueba, y se dice. */
function LoQueCuenta({ c }: { c: ComercioItem }) {
  const como = comoAtiende(c.atributos);
  if (c.descripcion === null && c.horario === null && como === null) return null;
  return (
    <div>
      {c.descripcion !== null && <p>{c.descripcion}</p>}
      {c.horario !== null && <p>Horario: {c.horario}</p>}
      {como !== null && <p>{como}</p>}
      <p className="datos-nota">{c.titularidad_estado === 'verificada' ? 'Lo cuenta el comercio. No está comprobado.' : 'Lo contaron quienes cargaron la ficha. No está comprobado.'}</p>
    </div>
  );
}

function LoQueOfrece({ c, ofertas }: { c: ComercioItem; ofertas: Oferta[] }) {
  return (
    <section className="datos-seccion" aria-labelledby="comercio-ofrece">
      <h2 id="comercio-ofrece">Lo que ofrece</h2>
      <p>{ofertas.length === 0 ? 'Todavía no cargó ninguna oferta.' : cuantos(ofertas.length, 'oferta', 'ofertas')}</p>
      <ul className="mercado-lista">
        {ofertas.map((o) => {
          const p = promocionDe(o);
          return (
            <li key={o.id}>
              <h3>{o.nombre}</h3>
              <span className="mercado-precio">{precioEnPalabras(o)}</span>
              {p !== null && <LaPromocion p={p} comercio={c} />}
              <span>{siSeConsigue(o)}</span>
              <a className="datos-enlace" href={hashAvisar('oferta', o.id)}>
                Avisar que algo está mal<span className="sr-only">: {o.nombre}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function FichaDeComercio({ ficha: c, ofertas }: { ficha: ComercioItem; ofertas: Oferta[] }) {
  const ejemplo = esOrigenSintetico(c);
  const acciones: Array<[string, string]> = [
    [hashQuienVende(c.id), 'Datos de quien vende'],
    [hashHistorial(c.id), 'Historial'],
    [hashEsMio(c.id), 'Es mi comercio'],
    [hashAvisar('comercio', c.id), 'Avisar que algo está mal'],
    [hashBloquear(c.id), 'Bloquear'],
  ];
  return (
    <div id={`comercio-${c.id}`}>
      {c.vidriera !== null && (
        <>
          <ElToldo color={c.vidriera.toldo}>
            <p>{c.titulo}</p>
          </ElToldo>
          {c.vidriera.frase !== null && <LaFrase frase={c.vidriera.frase} />}
        </>
      )}
      <p>{[etiquetaRubroVecino(c), etiquetaZonaVecino(c.subnodo_key), nombreDepartamento(c.nodo_key)].filter((x) => x !== null).join(' · ')}</p>
      <p>
        {[etiquetaEstadoFichaVecino(c.estado_epistemico), etiquetaHabilitacionVecino(c.habilitacion_estado), etiquetaTitularVecino(c.titularidad_estado), ...(ejemplo ? [etiquetaOrigenVecino(true)] : [])].join(' · ')}
      </p>
      {c.vidriera !== null && <LasDestacadas destacadas={c.vidriera.destacadas} comercio={c} />}
      <LoQueCuenta c={c} />
      {!ejemplo && (
        <>
          <ComercioRelayForm comercioId={c.id} nombre={c.titulo} titularidadEstado={c.titularidad_estado} />
          <LoQueOfrece c={c} ofertas={ofertas} />
          <section className="datos-seccion" aria-labelledby="comercio-mas">
            <h2 id="comercio-mas">Más de este comercio</h2>
            <ul className="lugar-lista">
              {acciones.map(([a, texto]) => (
                <li key={a}>
                  <a href={a}>
                    <span>{texto}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

export default function PantallaComercio({ id }: { id: string }) {
  const { estado, datos, falla, reintentar } = useLectura(leer, id);
  return (
    <PantallaDelPortal titulo={datos?.ficha?.titulo ?? 'Un comercio'} vuelve={AL_MERCADO}>
      {estado === 'cargando' && <Esperando texto="Cargando el comercio…" onReintentar={reintentar} />}
      {falla !== null && <FallaEnPalabras causa={falla.causa} detalle={{ camino: falla.camino, codigo: falla.codigo }} tomaElFoco={false} onReintentar={reintentar} />}
      {datos !== null && (datos.ficha === null ? <p role="status">Este comercio no está publicado. Puede que ya no esté o que todavía no lo hayan revisado.</p> : <FichaDeComercio ficha={datos.ficha} ofertas={datos.ofertas} />)}
    </PantallaDelPortal>
  );
}
