/**
 * Más (WP-2.15): lo que no está en la barra, ordenado por planos. Las filas con
 * pantalla propia navegan; las que todavía son un panel se despliegan debajo de
 * su fila, de a una, y se descargan recién ahí, con su espera y su falla.
 * Filas y orden: lib/masIndice.ts. Pide <SesionProvider> arriba.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { useLlegarA } from '../hooks/useLlegarA';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { planosVisibles, seccionPedida, type SeccionMas } from '../lib/masIndice';
import { defaultDataSource } from '../lib/territorioTypes';
import { LimitePantalla, pantallaDiferida } from './diferida';
import './PantallaMas.css';

const Recorrido = pantallaDiferida(() =>
  import('../components/ShowcaseRecorridoPanel').then((m) => ({ default: m.ShowcaseRecorridoPanel })),
);
const InformacionCaucete = pantallaDiferida(() =>
  import('../components/ServicioInformativoPanel').then((m) => ({ default: m.ServicioInformativoPanel })),
);
const Relevamiento = pantallaDiferida(() =>
  import('../components/relevamiento/RelevamientoLecturaPanel').then((m) => ({ default: m.RelevamientoLecturaPanel })),
);
const Herramientas = pantallaDiferida(() =>
  import('../components/artefactos/ArtefactosRoot').then((m) => ({ default: m.ArtefactosRoot })),
);
const Comercios = pantallaDiferida(() =>
  import('../components/ComerciosPanel').then((m) => ({ default: m.ComerciosPanel })),
);
const Ofertas = pantallaDiferida(() =>
  import('../components/OfertasPanel').then((m) => ({ default: m.OfertasPanel })),
);
const MiComercio = pantallaDiferida(() =>
  import('../components/MiComercioPanel').then((m) => ({ default: m.MiComercioPanel })),
);
const Productos = pantallaDiferida(() =>
  import('../components/ProductosOfrecidosPanel').then((m) => ({ default: m.ProductosOfrecidosPanel })),
);
const OfrecerProducto = pantallaDiferida(() =>
  import('../components/ProductoAltaPanel').then((m) => ({ default: m.ProductoAltaPanel })),
);
const Cuidados = pantallaDiferida(() =>
  import('../components/CuidadosPanel').then((m) => ({ default: m.CuidadosPanel })),
);

const DATOS_REALES = defaultDataSource.mode !== 'synthetic';

export interface PropsPantallaMas {
  nodoKey: string;
  comercioId: string | null;
  /** La sección que nombra la dirección («#mercado-proximidad», «#productos-comercio»). */
  ancla: string | null;
}

/** Va al lado de un panel diferido: lleva la vista hasta él cuando ya está dibujado. */
function LlevarA({ id }: { id: string }) {
  useLlegarA(id);
  return null;
}

function panelDe(seccion: SeccionMas, { nodoKey, comercioId, ancla }: PropsPantallaMas): ReactNode {
  switch (seccion) {
    case 'recorrido':
      return <Recorrido />;
    case 'informacion-caucete':
      return <InformacionCaucete dataSource={defaultDataSource} />;
    case 'relevamiento':
      return <Relevamiento nodoKey={nodoKey} />;
    case 'herramientas':
      return <Herramientas />;
    case 'comercios':
      return <Comercios dataSource={defaultDataSource} comercioId={comercioId} />;
    case 'ofertas':
      return <Ofertas />;
    case 'mi-comercio':
      return (
        <>
          {/* La bandeja lee la API: no se mezcla con los datos de ejemplo (R15). */}
          {DATOS_REALES && <MiComercio />}
          <Productos dataSource={defaultDataSource} />
          {ancla === 'productos-comercio' && <LlevarA id="productos-comercio" />}
        </>
      );
    case 'ofrecer-producto':
      return (
        <>
          <p>
            Con tu cuenta podés ofrecer lo que se hace en una huerta, un taller o un emprendimiento ya aprobado. Se
            publica después de que lo revise una persona de moderación.
          </p>
          <OfrecerProducto />
        </>
      );
    case 'cuidados':
      return <Cuidados />;
  }
}

export default function PantallaMas(props: PropsPantallaMas) {
  const { comercioId, ancla } = props;
  const pedida = seccionPedida(comercioId, ancla);
  const [abierta, setAbierta] = useState<SeccionMas | null>(pedida);
  const lista = useRef<HTMLDivElement>(null);
  // Retoma la sesión guardada al recargar. La lista no espera: «Gestión» se suma al contestar.
  const { puedeModerar } = useQuienEntra();
  const planos = planosVisibles({ puedeModerar, datosReales: DATOS_REALES });

  const filaDe = (s: SeccionMas) => lista.current?.querySelector<HTMLElement>(`#mas-fila-${s}`) ?? null;

  // Solo cuando cambia lo que pide la dirección: después, a mano, manda el toque.
  useEffect(() => {
    if (pedida === null || pedida === abierta) return;
    setAbierta(pedida);
    // El enlace que la pidió puede haber quedado en el panel que se cierra.
    filaDe(pedida)?.focus({ preventScroll: true });
  }, [pedida, comercioId]);

  // Al cerrarse el panel de arriba la fila tocada se corre: se la trae a la vista.
  useEffect(() => {
    if (abierta !== null) filaDe(abierta)?.scrollIntoView({ block: 'start' });
  }, [abierta]);

  /** A mano manda el toque: la dirección deja de pedir una sección, así volver a pedirla la abre. */
  const elegir = (s: SeccionMas | null) => {
    if (pedida !== null) window.location.replace('#mas');
    setAbierta(s);
  };
  const cerrar = (s: SeccionMas) => {
    elegir(null);
    const fila = filaDe(s);
    fila?.focus();
    fila?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <div className="pantalla-mas" ref={lista}>
      <TituloDePantalla>Más</TituloDePantalla>
      {planos.map((plano) => (
        <section key={plano.id} aria-labelledby={`mas-plano-${plano.id}`}>
          <h2 id={`mas-plano-${plano.id}`}>{plano.titulo}</h2>
          {plano.pregunta !== null && <p className="mas-pregunta">{plano.pregunta}</p>}
          <ul>
            {plano.filas.map((fila) => {
              if ('hash' in fila) {
                return (
                  <li key={fila.titulo}>
                    <a className="mas-fila" href={fila.hash}>
                      {fila.titulo}
                    </a>
                  </li>
                );
              }
              const { seccion } = fila;
              const estaAbierta = abierta === seccion;
              return (
                <li key={fila.titulo}>
                  <button
                    type="button"
                    id={`mas-fila-${seccion}`}
                    className="mas-fila"
                    aria-expanded={estaAbierta}
                    aria-controls={estaAbierta ? `mas-panel-${seccion}` : undefined}
                    onClick={() => elegir(estaAbierta ? null : seccion)}
                  >
                    {fila.titulo}
                  </button>
                  {estaAbierta && (
                    <div id={`mas-panel-${seccion}`} className="mas-panel">
                      <LimitePantalla>{panelDe(seccion, props)}</LimitePantalla>
                      <button type="button" className="mas-cerrar" onClick={() => cerrar(seccion)}>
                        Cerrar<span className="sr-only"> {fila.titulo}</span>
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
