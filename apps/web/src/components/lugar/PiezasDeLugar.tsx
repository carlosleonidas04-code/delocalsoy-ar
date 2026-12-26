/**
 * DELocalSoy.AR — Las piezas que comparten Mi lugar y la ficha de cada lugar
 * (WP-3.2, §5 de docs/rediseno/ESPECIFICACION_OLA3_EXPEDIENTE.md).
 */
import type { EstadoActivacion, LugarRef } from '@delocalsoy/contracts';
import type { ReactNode } from 'react';
import {
  ambitoEnPalabras,
  cuantoHay,
  datosDeEstado,
  deCuantasFuentes,
  departamentoDe,
  fuenteEnPalabras,
  lugaresYServicios,
  quienesCuidan,
  reportesEnPalabras,
  ultimoDato,
  type Expediente,
} from '../../lib/expediente';
import { hashDeExpediente } from '../../lib/lugarElegido';
import '../SelectorLugar.css';
import '../datos/datos.css';
import './lugar.css';

/** El estado con su palabra: el dibujo (○ ◐ ◑ ●) solo acompaña, y va en CSS porque no todas las letras lo traen. */
export function EstadoDeLugar({ estado }: { estado: EstadoActivacion }) {
  return (
    <span className={`lugar-estado lugar-estado--${estado}`}>
      {datosDeEstado(estado).texto}
    </span>
  );
}

/** «San Juan › Capital › Centro». Fuera de la ficha del lugar, el último también es un enlace. */
export function CaminoDelLugar({ lugar, enSuFicha = true }: { lugar: LugarRef & { migas: LugarRef[] }; enSuFicha?: boolean }) {
  return (
    <nav aria-label="Camino del lugar">
      <ol className="migas">
        <li>
          <a href="#/territorio">San Juan</a>
        </li>
        {lugar.migas.map((m) => (
          <li key={m.clave}>
            <a href={hashDeExpediente(m.clave)}>{m.nombre}</a>
          </li>
        ))}
        <li>
          {enSuFicha ? <strong aria-current="page">{lugar.nombre}</strong> : <a href={hashDeExpediente(lugar.clave)}>{lugar.nombre}</a>}
        </li>
      </ol>
    </nav>
  );
}

/** El dato del lugar que lo contiene, aparte y con su nombre: nunca como si fuera de acá (I6). */
export function DatoDeArriba({ nombre, children, nota }: { nombre: string; children: ReactNode; nota: string }) {
  return (
    <div className="lugar-arriba">
      <p>
        <strong>Dato de {nombre}</strong>
      </p>
      <p>{children}</p>
      <p className="datos-nota">{nota}</p>
    </div>
  );
}

export function QuePasa({ pasa }: Pick<Expediente, 'pasa'>) {
  if (pasa.estado === 'con_dato') return <p>{reportesEnPalabras(pasa)}</p>;
  // La API no manda «sin_dato» acá: no tener ningún reporte es un dato.
  if (pasa.estado === 'sin_dato') return <p>Sin dato todavía.</p>;
  return (
    <>
      <p>Pocos reportes todavía.</p>
      {pasa.nivel_superior !== null && (
        <DatoDeArriba
          nombre={pasa.nivel_superior.lugar.nombre}
          nota="Este lugar todavía tiene pocos datos para mostrar una cifra propia."
        >
          {reportesEnPalabras(pasa.nivel_superior)}
        </DatoDeArriba>
      )}
    </>
  );
}

function Tarjeta({ titulo, href, children }: { titulo: string; href?: string; children: ReactNode }) {
  return (
    <section className={href === undefined ? 'lugar-tarjeta' : 'lugar-tarjeta lugar-tarjeta--abre'}>
      <h2>{href === undefined ? titulo : <a href={href}>{titulo}</a>}</h2>
      {children}
    </section>
  );
}

/** Las tres preguntas del lugar. */
export function TarjetasDeLugar({ expediente, reportar = false }: { expediente: Expediente; reportar?: boolean }) {
  const { lugar, hay, pasa, cuida } = expediente;
  const unico = cuida.estado === 'con_dato' && cuida.dato.referentes.length === 1 ? cuida.dato.referentes[0] : null;
  const ambito = unico === null ? null : ambitoEnPalabras(unico.ambito);
  const ultimo = hay.estado === 'con_dato' ? ultimoDato(hay.fuentes) : null;
  return (
    <div className="lugar-tarjetas">
      <Tarjeta titulo="Qué hay" href={hashDeExpediente(lugar.clave, 'hay')}>
        {hay.estado === 'con_dato' ? (
          <>
            <p>{[lugaresYServicios(cuantoHay(hay)), deCuantasFuentes(hay.fuentes)].filter(Boolean).join(' · ')}</p>
            {hay.fuentes.length === 1 ? (
              <p className="datos-nota">Fuente: {fuenteEnPalabras(hay.fuentes[0])}</p>
            ) : (
              ultimo !== null && <p className="datos-nota">Último dato: {ultimo}</p>
            )}
          </>
        ) : (
          <>
            <p>Sin dato todavía.</p>
            <p className="datos-nota">Nadie publicó datos de este lugar todavía.</p>
          </>
        )}
      </Tarjeta>
      <Tarjeta titulo="Qué pasa" href={hashDeExpediente(lugar.clave, 'pasa')}>
        <QuePasa pasa={pasa} />
        {reportar && (
          <p>
            <a className="datos-enlace" href="#reportar">
              Reportar algo de acá
            </a>
          </p>
        )}
      </Tarjeta>
      <Tarjeta titulo="Quién lo cuida" href={hashDeExpediente(lugar.clave, 'cuida')}>
        {cuida.estado === 'con_dato' ? (
          <p>{[quienesCuidan(cuida), ambito?.toLowerCase()].filter(Boolean).join(' · ')}</p>
        ) : (
          <p>Todavía no hay referentes ni mediadores en este lugar.</p>
        )}
        <p className="datos-nota">Los reportes los revisa la moderación de {departamentoDe(expediente).nombre}.</p>
      </Tarjeta>
    </div>
  );
}
