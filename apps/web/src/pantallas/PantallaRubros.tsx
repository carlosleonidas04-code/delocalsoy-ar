/** Los rubros (5.10, parte B, `#/mercado/rubros`): los 11, y adentro los de todos los días. */
import { useState } from 'react';
import { AL_MERCADO, EsperaOFalla, SUMAR_COMERCIO } from '../components/mercado/Piezas';
import { PantallaDelPortal } from '../components/portal/Piezas';
import { useLectura } from '../hooks/useLectura';
import * as M from '../lib/mercado';
import type { PropsDelMercado } from './PantallaMercado';

const leer = (lugar: string) => M.leerRubros(lugar);
const cuantosHay = ({ comercios, ofertas }: { comercios: number; ofertas: number }): string =>
  comercios === 0 ? 'Sin comercios cargados' : [M.cuantos(comercios, 'comercio', 'comercios'), ofertas === 0 ? 'sin ofertas' : M.cuantos(ofertas, 'oferta', 'ofertas')].join(' · ');

export default function PantallaRubros({ elegido }: Pick<PropsDelMercado, 'elegido'>) {
  const lugar = M.lugarDe(elegido);
  const { datos, falla, reintentar } = useLectura(leer, lugar ?? '');
  const [abierto, setAbierto] = useState<string | null>(null);
  const ahi = datos?.escalones.find((x) => x.clave === datos.en);
  /** Con ofertas, a las ofertas; si no, a la guía: nunca a una lista vacía habiendo comercios. */
  const hash = (r: { id: string; comercios: number; ofertas: number }) => M.hashDe(r.comercios > 0 && r.ofertas === 0 ? 'guia' : 'vidriera', { rubro: r.id });
  return (
    <PantallaDelPortal titulo="Los rubros" vuelve={AL_MERCADO}>
      <p>11 rubros, y adentro los de todos los días. En orden alfabético.</p>
      {datos === null ? (
        <EsperaOFalla falla={falla} espera="Cargando los rubros…" alReintentar={reintentar} />
      ) : (
        <>
          {datos.data.map((r) => (
            <details key={r.id} className="mercado-rubro" open={abierto === r.id}>
              <summary
                onClick={(ev) => {
                  ev.preventDefault();
                  setAbierto(abierto === r.id ? null : r.id);
                }}
              >
                <strong>{r.nombre}</strong>
                <span>{cuantosHay(r)}</span>
              </summary>
              <ul className="lugar-lista portal-lista">
                {[...r.adentro, { ...r, nombre: 'Ver todo el rubro' }].map((s) => (
                  <li key={s.id}>
                    <a href={hash(s)}>
                      <span>
                        {s.nombre}
                        {s.id === r.id && <span className="sr-only">: {r.nombre}</span>}
                      </span>
                      <span>{cuantosHay(s)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          {ahi !== undefined && <p className="datos-nota">Las cantidades son de {M.hastaEnBoton(ahi).replace(/^T/, 't')}. Donde dice «sin comercios» es que nadie los cargó.</p>}
        </>
      )}
      <section className="datos-seccion" aria-labelledby="rubros-no">
        <h2 id="rubros-no">¿No encontrás tu rubro?</h2>
        <p>Elegí el más parecido al sumar tu comercio. La moderación lo puede corregir y te dice por qué.</p>
        <div className="lugar-acciones">
          <a className="datos-boton" href={SUMAR_COMERCIO}>
            Sumar un comercio
          </a>
        </div>
      </section>
    </PantallaDelPortal>
  );
}
