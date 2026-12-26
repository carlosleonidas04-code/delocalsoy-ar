/**
 * «Qué pasa» de un lugar (WP-3.3, F-3): sus reportes y los de los lugares de
 * adentro, del cambio más nuevo al más viejo y nunca por corroboraciones.
 */
import { useRef, useState } from 'react';
import { useLectura } from '../../hooks/useLectura';
import { vozEstadoReporte } from '../../lib/estadosReporteVecino';
import {
  convergenciaEnPalabras,
  corroboracionesEnPalabras,
  leerReportes,
  type Expediente,
  type FiltroReportes,
  type ReportesDeLugar,
} from '../../lib/expediente';
import { fechaCorta } from '../../lib/fechas';
import { hashDeReporte } from '../../lib/lugarElegido';
import { Paginador } from '../datos/Paginador';
import { SeccionDeLectura } from '../datos/SeccionDeLectura';
import { QuePasa } from './PiezasDeLugar';

const POR_PAGINA = 20;
const MINIMO_PARA_CIFRA = 5;
const FILTROS: ReadonlyArray<[FiltroReportes, string, string]> = [
  ['abiertos', 'Abiertos', 'No hay reportes abiertos de este lugar.'],
  ['resueltos', 'Resueltos', 'Todavía no hay reportes resueltos de este lugar.'],
  ['todos', 'Todos', 'Todavía no hay reportes de este lugar.'],
];

/** Lo que se pide, en una clave: el lugar no lleva «|». */
const leer = (pedido: string) => {
  const [clave, filtro, pagina] = pedido.split('|');
  return leerReportes(clave, filtro as FiltroReportes, Number(pagina));
};

function Reporte({ reporte, de }: { reporte: ReportesDeLugar['reportes'][number]; de: string }) {
  const voz = vozEstadoReporte(reporte.estado);
  return (
    <li className="lugar-reporte">
      <a className="datos-enlace" href={hashDeReporte(reporte.id)}>
        {reporte.categoria ?? 'Sin categoría'}
      </a>
      <span className="lugar-reporte__estado">
        {voz !== null && <span aria-hidden="true">{voz.glifo} </span>}
        {voz?.texto ?? 'Estado sin clasificar'}
        {reporte.observado && ' · Observado'}
      </span>
      <span>
        {[fechaCorta(reporte.cambio_en), reporte.lugar.clave !== de && reporte.lugar.nombre].filter(Boolean).join(' · ')}
      </span>
      <span>{corroboracionesEnPalabras(reporte.corroboraciones)}</span>
    </li>
  );
}

export function QuePasaAca({ expediente: { lugar, pasa } }: { expediente: Expediente }) {
  const [filtro, setFiltro] = useState<FiltroReportes>('abiertos');
  const [pagina, setPagina] = useState(1);
  const lectura = useLectura(leer, `${lugar.clave}|${filtro}|${pagina}`);
  const arriba = useRef<HTMLDivElement>(null);
  const sinCifra = pasa.estado === 'insuficiente_datos';
  const [, , vacio] = FILTROS.find(([f]) => f === filtro)!;
  const cuantos = lectura.datos?.total;
  const pasar = (nueva: number) => {
    setPagina(nueva);
    arriba.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    arriba.current?.focus({ preventScroll: true });
  };

  return (
    <div className="lugar-pasa" ref={arriba} tabIndex={-1}>
      <SeccionDeLectura
        id="lugar-pasa"
        titulo="Qué pasa"
        lectura={lectura}
        espera="Cargando los reportes…"
        vacio={vacio}
        estaVacia={({ total }) => total === 0}
        antes={
          <>
            {sinCifra && <QuePasa pasa={pasa} />}
            <div className="lugar-acciones lugar-filtros" role="group" aria-label="Qué reportes se muestran">
              {FILTROS.map(([f, texto]) => (
                <button
                  key={f}
                  type="button"
                  className="datos-boton"
                  aria-pressed={f === filtro}
                  onClick={() => {
                    setFiltro(f);
                    setPagina(1);
                  }}
                >
                  {texto}
                </button>
              ))}
            </div>
            <p className="sr-only" role="status">
              {cuantos === undefined ? '' : cuantos === 0 ? vacio : cuantos < MINIMO_PARA_CIFRA ? 'Pocos reportes' : `${cuantos} reportes`}
            </p>
          </>
        }
        lleno={({ reportes, total, convergencia }) => (
          <>
            {convergencia !== null && filtro !== 'resueltos' && <p>{convergenciaEnPalabras(convergencia)}</p>}
            <ul>
              {reportes.map((r) => (
                <Reporte key={r.id} reporte={r} de={lugar.clave} />
              ))}
            </ul>
            {/* Con menos de 5 no se muestra ninguna cifra del lugar (I6). */}
            {total >= MINIMO_PARA_CIFRA && <Paginador titulo="Reportes" pagina={pagina} porPagina={POR_PAGINA} total={total} onPasar={pasar} />}
            <p className="datos-nota">Del cambio más reciente al más viejo. Nunca por cantidad de corroboraciones.</p>
          </>
        )}
      >
        <div className="lugar-acciones">
          <a className="datos-boton" href="#reportar">
            Reportar algo de acá
          </a>
          <a className="datos-boton" href="#mapa">
            Ver en el mapa
          </a>
        </div>
      </SeccionDeLectura>
    </div>
  );
}
