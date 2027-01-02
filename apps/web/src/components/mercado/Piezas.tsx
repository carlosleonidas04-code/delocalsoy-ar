/** Lo que comparten las pantallas del mercado (5.10, parte B). */
import type { Distancia, EscalonDelMercado } from '@delocalsoy/contracts';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { promocionDe } from '../../lib/promociones';
import * as M from '../../lib/mercado';
import { dondeEstoy, type Punto } from '../../lib/murales';
import { hashDeComercio } from '../../lib/navegacionIA';
import type { FallaLectura } from '../../lib/lectura';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';
import { LaPromocion } from '../ofertas/LaPromocion';
import '../gestion/gestion.css';
import '../ofertas/vidriera.css';
import './mercado.css';

export const AL_MERCADO = { a: M.MERCADO, texto: 'Mercado' };
/** Donde hoy se suma uno, hasta que tenga su pantalla. */
export const SUMAR_COMERCIO = '#sumar-comercio';

/** Un botón que queda puesto: lleva tilde, y el lector de pantalla lo dice. */
export function Opcion({ id, puesta, alTocar, children }: { id?: string; puesta: boolean; alTocar: () => void; children: ReactNode }) {
  return (
    <button type="button" id={id} className="datos-boton mercado-opcion" aria-pressed={puesta} onClick={alTocar}>
      {puesta && <span aria-hidden="true">✓</span>}
      <span>{children}</span>
    </button>
  );
}
export function Grupo({ titulo, grandes = false, children }: { titulo: string; grandes?: boolean; children: ReactNode }) {
  return (
    <fieldset className="mercado-grupo">
      <legend>{titulo}</legend>
      <div className={grandes ? 'mercado-grandes' : 'mercado-opciones'}>{children}</div>
    </fieldset>
  );
}

export function HastaDonde<X extends EscalonDelMercado>({ escalones, en, cuantos, alElegir }: { escalones: X[]; en: string; cuantos: (x: X) => string; alElegir: (clave: string) => void }) {
  // Sin lugar elegido no hay qué elegir.
  if (escalones.length < 2) return null;
  return (
    <Grupo titulo="¿Hasta dónde?">
      {escalones.map((x) => (
        <Opcion key={x.clave} puesta={x.clave === en} alTocar={() => alElegir(x.clave)}>
          {M.hastaEnBoton(x)} · {cuantos(x)}
        </Opcion>
      ))}
    </Grupo>
  );
}

/** Lo que se escribe se busca al mandarlo, no con cada letra: cada búsqueda cuenta para el límite. */
export function Buscar({ id, titulo, ejemplo, valor, alBuscar }: { id: string; titulo: string; ejemplo?: string; valor: string; alBuscar: (q: string | undefined) => void }) {
  const [texto, setTexto] = useState(valor);
  const [aviso, setAviso] = useState('');
  useEffect(() => setTexto(valor), [valor]);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = texto.trim();
        setAviso(q.length === 1 ? 'Escribí al menos 2 letras.' : '');
        if (q.length !== 1) alBuscar(q === '' ? undefined : q);
      }}
    >
      <label htmlFor={id}>{titulo}</label>
      <div className="mercado-buscar">
        <input id={id} type="search" className="gestion-campo" maxLength={60} value={texto} placeholder={ejemplo} aria-describedby={`${id}-aviso`} onChange={(e) => setTexto(e.target.value)} />
        <button type="submit" className="datos-boton">
          Buscar
        </button>
      </div>
      <p id={`${id}-aviso`} role="status">
        {aviso}
      </p>
    </form>
  );
}

const ORDENES: Record<M.OrdenALaVista, string> = { lugar: 'Mi lugar primero', cerca: 'Más cerca', nuevo: 'Más nuevo', precio: 'Precio' };

/** La ubicación se pide recién cuando alguien toca «Más cerca», y vive solo mientras la pantalla está abierta. */
export function Ordenar({ ordenes, orden, que, conLugar, alElegir, alUbicar }: { ordenes: readonly M.OrdenALaVista[]; orden: M.OrdenALaVista; que: M.QueSeVe; conLugar: boolean; alElegir: (o: M.Orden) => void; alUbicar?: (yo: Punto) => void }) {
  const [pregunta, setPregunta] = useState(false);
  const [dicho, setDicho] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  // Cada toque sube la cuenta: una ubicación que llega después de otro toque, o de cerrar, no se usa.
  const turno = useRef(0);
  useEffect(
    () => () => {
      turno.current++;
    },
    [],
  );
  /** El foco vuelve a «Más cerca» si estaba en lo que se cierra. */
  const cerrarPregunta = () => {
    if (panel.current?.contains(document.activeElement)) document.getElementById('mercado-mas-cerca')?.focus();
    setPregunta(false);
  };
  return (
    <>
      <Grupo titulo="Ordenar por">
        {ordenes.map((o) => (
          <Opcion
            key={o}
            id={o === 'cerca' ? 'mercado-mas-cerca' : undefined}
            puesta={orden === o}
            alTocar={() => {
              turno.current++;
              setDicho('');
              setPregunta(o === 'cerca' && orden !== 'cerca');
              if (o !== 'cerca') alElegir(o);
            }}
          >
            {o === 'lugar' && !conLugar ? 'Mezclado' : ORDENES[o]}
          </Opcion>
        ))}
      </Grupo>
      {pregunta && (
        <div className="mercado-aviso" ref={panel}>
          <p>Para saber qué queda cerca, usamos tu ubicación una sola vez. No la guardamos.</p>
          <div className="gestion-botones">
            <button
              type="button"
              className="datos-boton"
              onClick={async () => {
                const este = ++turno.current;
                setDicho('Buscando dónde estás…');
                const yo = await dondeEstoy();
                if (turno.current !== este) return;
                cerrarPregunta();
                setDicho(yo === null ? 'No pudimos saber dónde estás. Mientras tanto, queda el orden de antes.' : '');
                if (yo !== null) alUbicar?.(yo);
              }}
            >
              Usar mi ubicación
            </button>
            <button
              type="button"
              className="datos-boton"
              onClick={() => {
                turno.current++;
                setDicho('');
                cerrarPregunta();
              }}
            >
              No, gracias
            </button>
          </div>
        </div>
      )}
      <p role="status">{dicho}</p>
      <p className="datos-nota">{M.reglaDelOrden(orden, que, conLugar)}</p>
    </>
  );
}

const Separados = ({ de }: { de: ReadonlyArray<string | null> }) => <>{de.filter((x) => x !== null && x !== '').join(' · ')}</>;

/** Una oferta. Hasta que tenga su pantalla (parte C), lleva a su comercio. */
export function Oferta({ o, nivel = 3, deSuLocal = false }: { o: M.OfertaEnLista; nivel?: 3 | 4; /** Ya se está mirando su local. */ deSuLocal?: boolean }) {
  const Titulo = `h${nivel}` as const;
  const p = promocionDe(o as unknown as Record<string, unknown>);
  const hash = hashDeComercio(o.comercio.id);
  return (
    <li>
      <Titulo>{o.nombre}</Titulo>
      <span className="mercado-precio">{M.cuantoSale(o)}</span>
      {p !== null && <LaPromocion p={p} comercio={o.comercio} />}
      <span>
        <Separados de={deSuLocal ? [M.comoEstaHoy(o)] : [o.comercio.titulo, M.dondeQueda(o.comercio), M.aCuanto(o.distancia as Distancia | null | undefined), M.comoEstaHoy(o)]} />
      </span>
      {!deSuLocal && hash !== null && (
        <a className="datos-enlace" href={hash}>
          Ver el comercio<span className="sr-only"> que ofrece {o.nombre}</span>
        </a>
      )}
    </li>
  );
}
export function Comercio({ c }: { c: M.ComercioEnLista }) {
  const hash = hashDeComercio(c.id);
  return (
    <li>
      <h3>{hash === null ? c.titulo : <a className="datos-enlace" href={hash}>{c.titulo}</a>}</h3>
      <span>
        <Separados de={[c.rubro.label ?? 'Rubro sin dato', M.dondeQueda(c), M.aCuanto(c.distancia), c.ofertas === 0 ? 'Sin ofertas cargadas' : M.cuantos(c.ofertas, 'oferta', 'ofertas'), M.habilitacionEnPalabras(c.habilitacion)]} />
      </span>
      {!c.comprobado && <span>Nadie comprobó todavía quién lo atiende.</span>}
    </li>
  );
}

/** En un lugar sin abrir se mira todo, y se dice arriba que todavía no se puede pedir (D-BN-5). */
export const ComprasCerradas = ({ abiertas, lugar }: { abiertas: boolean; lugar: EscalonDelMercado | null }) =>
  abiertas ? null : (
    <div className="mercado-aviso">
      <p>{M.comprasCerradas(lugar)}</p>
    </div>
  );

export function EsperaOFalla({ falla, espera, alReintentar }: { falla: FallaLectura | null; espera: string; alReintentar: () => void }) {
  return falla === null ? <Esperando texto={espera} onReintentar={alReintentar} /> : <FallaEnPalabras causa={falla.causa} detalle={{ camino: falla.camino.split('?')[0], codigo: falla.codigo }} tomaElFoco={false} onReintentar={alReintentar} />;
}

/** El renglón de cuántos hay: toma el foco al pasar de página, así se sigue leyendo desde ahí. */
export function useFocoAlSeguir<E extends HTMLElement = HTMLHeadingElement>() {
  const ref = useRef<E>(null);
  return { ref, enfocar: () => requestAnimationFrame(() => ref.current?.focus()) };
}
