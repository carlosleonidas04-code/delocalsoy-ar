/**
 * DELocalSoy.AR — «Elegí un lugar» (WP-2.16, ficha §7 y pantalla 9 del lienzo):
 * departamento › distrito o localidad › barrio o paraje, un nivel por vez, y un
 * buscador. Se puede parar en cualquier nivel.
 *
 * Los departamentos viajan con la página. Si la lista de lugares todavía no
 * bajó o no se pudo bajar, se dice acá mismo y se puede elegir el departamento
 * entero: nadie queda sin poder reportar por eso.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useArbolLugares, type ArbolLugares } from '../lib/catalogoLugares';
import { DEPARTAMENTOS, nombreDepartamento } from '../lib/departamentos';
import { mismoLugar, type Lugar, type LugarElegido } from '../lib/lugarElegido';
import './SelectorLugar.css';

/** Los barrios y parajes que no tienen distrito cargado. */
const SIN_DISTRITO = 'sin_distrito';
type Zona = Lugar | typeof SIN_DISTRITO;

export interface Nivel {
  departamento: string | null;
  zona: Zona | null;
}

/** Al abrir, el nivel donde está el lugar elegido. */
export function nivelInicial(elegido: LugarElegido | null): Nivel {
  if (elegido === null) return { departamento: null, zona: null };
  const { departamento, lugar } = elegido;
  const adentro = lugar !== null && (lugar.tipo === 'barrio' || lugar.tipo === 'paraje');
  return { departamento, zona: adentro ? lugar.zona ?? SIN_DISTRITO : null };
}

function Fila(props: { nombre: string; detalle?: string; elegido?: boolean; entra?: boolean; onClick: () => void }) {
  return (
    <button type="button" className="selector-lugar__fila" aria-current={props.elegido ? 'true' : undefined} onClick={props.onClick}>
      <span className="selector-lugar__nombre">
        <span>{props.nombre}</span>
        {props.detalle !== undefined && <span className="selector-lugar__detalle">{props.detalle}</span>}
      </span>
      {props.elegido && <span className="selector-lugar__elegido">✓ Elegido</span>}
      {props.entra && <span aria-hidden="true" className="selector-lugar__flecha">›</span>}
    </button>
  );
}

function NivelHecho(props: { nivel: string; nombre: string; onClick: () => void }) {
  return (
    <button type="button" className="selector-lugar__hecho" onClick={props.onClick}>
      <span className="selector-lugar__nombre">
        <span className="selector-lugar__detalle">{props.nivel}</span>
        <span>{props.nombre}</span>
      </span>
      <span className="selector-lugar__cambiar">Cambiar</span>
    </button>
  );
}

export function EstadoLista({ estado, haySenal, onReintentar }: { estado: string; haySenal: boolean; onReintentar: () => void }) {
  if (estado === 'listo') return null;
  if (estado !== 'falla') return <p role="status" className="selector-lugar__aviso">Cargando los lugares…</p>;
  return (
    <div role="alert" className="selector-lugar__aviso">
      <p>{haySenal ? 'No pudimos cargar los lugares.' : 'Sin conexión. Probá de nuevo cuando tengas señal.'}</p>
      <button type="button" className="selector-lugar__boton" onClick={onReintentar}>
        Reintentar
      </button>
    </div>
  );
}

interface PropsNiveles {
  nivel: Nivel;
  arbol: ArbolLugares | null;
  elegido: LugarElegido | null;
  /** «Cargando los lugares…» o la falla: va donde faltan los lugares. */
  aviso: ReactNode;
  soloZona?: boolean;
  onNivel: (nivel: Nivel) => void;
  onElegir: (elegido: LugarElegido) => void;
}

/** Los niveles ya elegidos arriba, y abajo la lista del que toca. */
export function NivelesLugar({ nivel, arbol, elegido, aviso, soloZona = false, onNivel, onElegir }: PropsNiveles) {
  const { departamento, zona } = nivel;
  const nombreDep = nombreDepartamento(departamento);
  const es = (lugar: Lugar | null) => mismoLugar(elegido, { departamento: departamento!, lugar });
  const elegir = (lugar: Lugar | null) => () => onElegir({ departamento: departamento!, lugar });
  const contenido = departamento === null || arbol === null ? null : arbol.contenidoDe(departamento);
  const titulo = departamento === null ? 'Departamento' : zona === null ? 'Distrito o localidad' : 'Barrio o paraje';
  const paso = departamento === null ? 1 : zona === null ? 2 : 3;

  return (
    <>
      {departamento !== null && (
        <NivelHecho nivel="Departamento" nombre={nombreDep ?? ''} onClick={() => onNivel({ departamento: null, zona: null })} />
      )}
      {zona !== null && (
        <NivelHecho
          nivel="Distrito o localidad"
          nombre={zona === SIN_DISTRITO ? 'Sin distrito' : zona.nombre}
          onClick={() => onNivel({ departamento, zona: null })}
        />
      )}
      <div className="selector-lugar__nivel">
        <h3 tabIndex={-1} data-nivel>{titulo}</h3>
        <span>{paso} de 3</span>
      </div>

      {departamento === null && (
        <>
          {DEPARTAMENTOS.map((d) => (
            <Fila
              key={d.clave}
              nombre={d.nombre}
              elegido={elegido?.departamento === d.clave}
              entra
              onClick={() => onNivel({ departamento: d.clave, zona: null })}
            />
          ))}
        </>
      )}

      {departamento !== null && zona === null && (
        <>
          {!soloZona && <Fila nombre={`Todo ${nombreDep}`} elegido={es(null)} onClick={elegir(null)} />}
          {aviso}
          {contenido?.zonas.map((z) => {
            const entra = arbol!.lugaresDeZona(z).length > 0;
            return (
              <Fila
                key={z.clave}
                nombre={z.nombre}
                detalle={arbol!.NOMBRE_TIPO[z.tipo]}
                elegido={es(z) || elegido?.lugar?.zona?.clave === z.clave}
                entra={entra}
                onClick={entra ? () => onNivel({ departamento, zona: z }) : elegir(z)}
              />
            );
          })}
          {contenido !== null && contenido.sueltos.length > 0 && (
            <>
              <h4>Sin distrito</h4>
              <Fila
                nombre={arbol!.tituloSueltos(contenido.sueltos, nombreDep!)}
                detalle="No tienen un distrito cargado"
                entra
                onClick={() => onNivel({ departamento, zona: SIN_DISTRITO })}
              />
            </>
          )}
        </>
      )}

      {zona !== null && (
        <>
          {zona !== SIN_DISTRITO && (
            <>
              <p className="selector-lugar__nota">Agrupados por cercanía. Falta confirmar el distrito.</p>
              <Fila nombre={`Todo ${zona.nombre}`} elegido={es(zona)} onClick={elegir(zona)} />
            </>
          )}
          {aviso}
          {arbol !== null &&
            arbol.agrupar(zona === SIN_DISTRITO ? contenido!.sueltos : arbol.lugaresDeZona(zona)).map((g) => (
              <div key={g.titulo} role="group" aria-label={g.titulo}>
                <h4>{g.titulo}</h4>
                {g.lugares.map((l) => (
                  <Fila key={l.clave} nombre={l.nombre} elegido={es(l)} onClick={elegir(l)} />
                ))}
              </div>
            ))}
        </>
      )}
    </>
  );
}

export function ResultadosLugar({
  pedido,
  arbol,
  elegido,
  soloZona = false,
  onElegir,
}: {
  pedido: string;
  arbol: ArbolLugares;
  elegido: LugarElegido | null;
  soloZona?: boolean;
  onElegir: (elegido: LugarElegido) => void;
}) {
  const { resultados, hayMas } = arbol.buscar(pedido, soloZona);
  return (
    <>
      {resultados.map((r) => (
        <Fila
          key={r.elegido.lugar?.clave ?? r.elegido.departamento}
          nombre={r.nombre}
          detalle={r.detalle}
          elegido={mismoLugar(elegido, r.elegido)}
          onClick={() => onElegir(r.elegido)}
        />
      ))}
      <p role="status" className="selector-lugar__aviso">
        {resultados.length === 0
          ? 'No encontramos ese lugar. Probá con otra parte del nombre.'
          : hayMas && 'Hay más resultados. Escribí más del nombre para encontrarlo.'}
      </p>
    </>
  );
}

export interface PropsSelectorLugar {
  elegido: LugarElegido | null;
  /** Para decir dónde vive alguien: un departamento entero no alcanza (ficha §9). */
  soloZona?: boolean;
  onElegir: (elegido: LugarElegido) => void;
  /** Cierra la hoja; quien la abrió devuelve el foco a su botón. */
  onCerrar: () => void;
}

export function SelectorLugar({ elegido, soloZona = false, onElegir, onCerrar }: PropsSelectorLugar) {
  const { estado, catalogo: arbol, reintentar } = useArbolLugares(true);
  const [nivel, setNivel] = useState<Nivel>(() => nivelInicial(elegido));
  const [pedido, setPedido] = useState('');
  const hoja = useRef<HTMLDialogElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const buscador = useRef<HTMLInputElement>(null);
  const buscando = pedido.trim() !== '';

  useEffect(() => {
    // showModal deja el resto de la página fuera de alcance: el foco no sale de la hoja.
    hoja.current?.showModal();
    buscador.current?.focus();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    // Si se cambia de pantalla con «Atrás», la hoja no queda abierta sobre la otra.
    const cerrarAlSalir = () => hoja.current?.close();
    window.addEventListener('hashchange', cerrarAlSalir);
    return () => {
      window.removeEventListener('hashchange', cerrarAlSalir);
      document.documentElement.style.overflow = overflow;
    };
  }, []);

  const irANivel = (siguiente: Nivel) => {
    setNivel(siguiente);
    // El botón que se tocó ya no está: el foco pasa al título del nivel nuevo.
    requestAnimationFrame(() => {
      lista.current?.scrollTo(0, 0);
      lista.current?.querySelector<HTMLElement>('[data-nivel]')?.focus({ preventScroll: true });
    });
  };
  // Cierra primero la hoja: mientras está abierta, el resto no puede recibir el foco.
  const cerrar = () => hoja.current?.close();
  const elegir = (nuevo: LugarElegido) => {
    onElegir(nuevo);
    cerrar();
  };
  const aviso = <EstadoLista estado={estado} haySenal={typeof navigator === 'undefined' || navigator.onLine} onReintentar={reintentar} />;

  return (
    <dialog
      ref={hoja}
      className="selector-lugar"
      aria-labelledby="selector-lugar-titulo"
      // Escape se atiende acá: en un campo de búsqueda el navegador se lo queda.
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        cerrar();
      }}
      onClose={onCerrar}
      onClick={(e) => {
        if (e.target === e.currentTarget) cerrar();
      }}
    >
      <div className="selector-lugar__hoja">
        <div className="selector-lugar__cabecera">
          <h2 id="selector-lugar-titulo">Elegí un lugar</h2>
          <button type="button" className="selector-lugar__boton" onClick={cerrar}>
            Cerrar
          </button>
        </div>
        <label className="selector-lugar__buscador">
          <span>{soloZona ? 'Buscá tu barrio, paraje o localidad' : 'Buscá tu barrio, paraje o departamento'}</span>
          <input
            ref={buscador}
            type="search"
            value={pedido}
            autoComplete="off"
            onChange={(e) => {
              setPedido(e.target.value);
              lista.current?.scrollTo(0, 0);
            }}
          />
        </label>
        <div ref={lista} className="selector-lugar__lista">
          {!buscando && (
            <NivelesLugar nivel={nivel} arbol={arbol} elegido={elegido} aviso={aviso} soloZona={soloZona} onNivel={irANivel} onElegir={elegir} />
          )}
          {buscando && arbol === null && aviso}
          {buscando && arbol !== null && (
            <ResultadosLugar pedido={pedido} arbol={arbol} elegido={elegido} soloZona={soloZona} onElegir={elegir} />
          )}
        </div>
      </div>
    </dialog>
  );
}
