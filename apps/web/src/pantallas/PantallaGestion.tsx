/**
 * Gestión (WP-2.12): lo que espera una decisión, del más antiguo al más nuevo,
 * y decidirlo con un motivo público sin salir de la página. Solo para quienes
 * moderan: el permiso lo controla el servidor en cada pedido.
 */
import { useEffect, useRef, useState } from 'react';
import { Paginador } from '../components/datos/Paginador';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/datos/datos.css';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { ConfirmacionesDeVecinos } from '../components/gestion/ConfirmacionesDeVecinos';
import { FormularioDecision } from '../components/gestion/FormularioDecision';
import { FaltaSegundoPaso } from '../components/gestion/FaltaSegundoPaso';
import '../components/gestion/gestion.css';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { useLectura } from '../hooks/useLectura';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { conObservado, leerConfirmaciones } from '../lib/confirmaciones';
import {
  DE_COMERCIO_NUEVO,
  FILTROS,
  TIPOS,
  YA_SE_DECIDIO,
  caminoDeGestion,
  cuandoEntro,
  estadoEnPalabras,
  guardarDecision,
  leerGestion,
  lugarDelPendiente,
  nombreDelTipo,
  opcionesDe,
  type ClaveFiltro,
  type Pendiente,
} from '../lib/gestion';
import { FRENAR_UN_LUGAR } from '../lib/frenosDeLugar';
import { deQueHabla, queEsYDonde } from '../lib/lugares';
import { PUBLICAR_UN_AVISO } from '../lib/publicarAviso';
import { REFERENTES } from '../lib/referentes';

const AYUDA_PARA_CERRAR = 'Contá qué evidencia tenés: respuesta del organismo, inspección u otra.';
const leer = (camino: string) => leerGestion(camino);
const AVISO = 'Este motivo lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.';
const YA_NO_ESTA_PENDIENTE = 'Ese comercio ya tiene una decisión. Si está publicado, buscalo en «Comercios».';
const AVISO_POR_CODIGO = 'Lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.';

function Estado({ p }: { p: Pendiente }) {
  const { glifo, texto } = estadoEnPalabras(p.tipo, p.estado);
  return (
    <>
      {glifo !== null && <span aria-hidden="true">{glifo} · </span>}
      {texto}
    </>
  );
}

function Fila({ p, alAbrir }: { p: Pendiente; alAbrir: () => void }) {
  const publicado = p.tipo === 'comercio' && p.estado === 'aprobado';
  const donde = p.comercio ?? lugarDelPendiente(p);
  return (
    <button type="button" className="gestion-fila" onClick={alAbrir}>
      <span className="datos-nota">
        {nombreDelTipo(p)}
        {!publicado && ` · ${cuandoEntro(p)}`}
      </span>
      <strong>{p.titulo}</strong>
      {p.tipo === 'reporte' && p.texto !== null && <span className="gestion-recorte">{p.texto}</span>}
      <span>
        {donde !== null && `${donde} · `}
        <Estado p={p} />
      </span>
      {p.demostracion && <span className="datos-nota">Dato de demostración</span>}
    </button>
  );
}

/** De un lugar o de un dato de un lugar, la bandeja manda una clave: acá va dicho en palabras (WP-3.8). */
export function TambienSePublica({ p }: { p: Pendiente }) {
  if (p.tambien === null) return null;
  if (p.tipo === 'aporte') {
    const [deQue, zona] = p.tambien.split('|');
    return (
      <>
        <p>De qué habla: {deQueHabla(deQue) ?? 'sin dato'}</p>
        {zona === 'zona' && <p className="datos-nota">De este lugar se muestra solo la zona: no publiques nada que diga dónde queda.</p>}
      </>
    );
  }
  if (p.tipo !== 'recurso') return <p>También se publica: {p.tambien}</p>;
  return (
    <>
      <p>{queEsYDonde(p.tambien) ?? 'Sin dato de qué es ni dónde queda.'}</p>
      <p className="datos-nota">Fijate que no sea la casa de alguien: lo que se publica lo lee cualquiera.</p>
    </>
  );
}

function Decidir({ p, alGuardar, alVolver, alActualizar }: { p: Pendiente; alGuardar: () => void; alVolver: () => void; alActualizar: () => void }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const [guardado, setGuardado] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, []);
  const donde = p.comercio ?? lugarDelPendiente(p);
  // Solo desde que se puede contar cómo está.
  const conVecinos = p.tipo === 'reporte' && p.estado !== 'received' && !p.demostracion;
  const vecinos = useLectura(leerConfirmaciones, conVecinos ? p.id : null);
  const observado = vecinos.datos?.observado_desde ?? null;
  return (
    <section className="datos-seccion" aria-labelledby="gestion-decidir">
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <h2 id="gestion-decidir" ref={titulo} tabIndex={-1}>
        Decidir
      </h2>
      <p className="datos-nota">
        {nombreDelTipo(p)}
        {donde !== null && ` · ${donde}`}
      </p>
      <h3>{p.titulo}</h3>
      {p.texto !== null && p.texto !== '' && <p>«{p.texto}»</p>}
      {p.prueba !== null && p.prueba !== '' && <p>En qué se apoya: «{p.prueba}»</p>}
      {p.prueba_enlace !== null && (
        <p>
          Enlace de la prueba:{' '}
          <a className="datos-enlace" href={p.prueba_enlace} target="_blank" rel="noopener noreferrer nofollow">
            {p.prueba_enlace}
          </a>
        </p>
      )}
      {p.nombra !== null && <p>Nombra a: {p.nombra}</p>}
      <TambienSePublica p={p} />
      {p.demostracion && <p className="datos-nota">Dato de demostración</p>}
      {p.comercio_frenado && !guardado && (
        <p>
          <strong>Este comercio está frenado.</strong> Si la publicás, se ve igual. El motivo está en <a href="#/gestion/ofertas">Ofertas frenadas</a>, «Comercios frenados».
        </p>
      )}
      {!guardado && (
        <p>
          Estado ahora:{' '}
          <strong>
            <Estado p={p} />
          </strong>
        </p>
      )}
      {conVecinos && !guardado && <ConfirmacionesDeVecinos lectura={vecinos} />}
      <FormularioDecision
        que={TIPOS[p.tipo].conArticulo}
        opciones={conObservado(opcionesDe(p), observado)}
        aviso={p.tipo === 'reporte' && p.estado === 'in_progress' && observado === null ? `${AYUDA_PARA_CERRAR} ${AVISO}` : AVISO}
        guardar={(elegida, motivo) => guardarDecision(elegida, p.id, motivo, p)}
        alGuardar={() => {
          setGuardado(true);
          alGuardar();
        }}
        despues="Volver a la lista"
        alTerminar={alVolver}
        alActualizar={alActualizar}
        alCancelar={alVolver}
      />
    </section>
  );
}

function ComercioPorCodigo({ alGuardar }: { alGuardar: () => void }) {
  const [codigo, setCodigo] = useState('');
  const [vuelta, setVuelta] = useState(0);
  const titulo = useRef<HTMLHeadingElement>(null);
  const deNuevo = () => {
    setCodigo('');
    setVuelta(vuelta + 1);
    titulo.current?.focus();
  };
  return (
    <section className="datos-seccion" aria-labelledby="gestion-por-codigo">
      <h2 id="gestion-por-codigo" ref={titulo} tabIndex={-1}>
        Un comercio por código
      </h2>
      <p>Si tenés el código de un comercio, podés ir directo y decidir acá.</p>
      <FormularioDecision
        key={vuelta}
        que={TIPOS.comercio.conArticulo}
        opciones={DE_COMERCIO_NUEVO}
        aviso={AVISO_POR_CODIGO}
        antes={
          <>
            <label htmlFor="gestion-codigo">Código del comercio</label>
            <input
              id="gestion-codigo"
              className="gestion-campo"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
            />
          </>
        }
        faltaAntes={() => (codigo.trim() === '' ? 'Escribí el código del comercio.' : null)}
        guardar={async (elegida, motivo) => {
          const r = await guardarDecision(elegida, codigo.trim(), motivo, { estado: 'propuesto' });
          return !r.ok && r.texto === YA_SE_DECIDIO ? { ...r, que: 'otra', texto: YA_NO_ESTA_PENDIENTE } : r;
        }}
        alGuardar={alGuardar}
        despues="Decidir otro"
        alTerminar={deNuevo}
        alActualizar={deNuevo}
      />
    </section>
  );
}

function Bandeja({ puedeAdministrar, alIngresar }: { puedeAdministrar: boolean; alIngresar: () => void }) {
  const [filtro, setFiltro] = useState<ClaveFiltro>('todo');
  const [pagina, setPagina] = useState(1);
  const [escrito, setEscrito] = useState('');
  const [nombre, setNombre] = useState('');
  const [abierto, setAbierto] = useState<{ p: Pendiente; lugar: number } | null>(null);
  // Al volver, el foco va a la fila que quedó en ese lugar: la siguiente, si se decidió.
  const [volverA, setVolverA] = useState<number | null>(null);
  const lista = useRef<HTMLUListElement>(null);
  const lectura = useLectura(leer, caminoDeGestion(filtro, pagina, nombre));
  const { estado, datos, falla, reintentar } = lectura;

  useEffect(() => {
    if (escrito === nombre) return;
    const espera = window.setTimeout(() => {
      setNombre(escrito);
      setPagina(1);
    }, 400);
    return () => window.clearTimeout(espera);
  }, [escrito, nombre]);

  // Se decidió lo último de la última página: se muestra la anterior.
  useEffect(() => {
    if (datos !== null && datos.data.length === 0 && pagina > 1) setPagina(pagina - 1);
  }, [datos, pagina]);

  useEffect(() => {
    if (abierto !== null || volverA === null || estado === 'cargando') return;
    if (datos !== null && datos.data.length === 0 && pagina > 1) return;
    const filas = lista.current?.querySelectorAll('button') ?? [];
    const destino = filas[Math.min(volverA, filas.length - 1)] ?? document.getElementById('gestion-lista');
    (destino as HTMLElement | null)?.focus();
    setVolverA(null);
  }, [abierto, volverA, estado, datos, pagina]);

  const cerrar = () => {
    setVolverA(abierto?.lugar ?? null);
    setAbierto(null);
  };

  if (abierto !== null) {
    return (
      <Decidir
        key={abierto.p.tipo + abierto.p.id}
        p={abierto.p}
        alGuardar={reintentar}
        alVolver={cerrar}
        alActualizar={() => {
          reintentar();
          cerrar();
        }}
      />
    );
  }

  if (falla?.causa === 'sesionVencida') {
    return (
      <IngresarCuenta
        motivo="Tu sesión se venció. Ingresá de nuevo para seguir."
        tomaElFoco
        onListo={() => {
          reintentar();
          alIngresar();
        }}
        onCancelar={() => {
          window.location.hash = '#mas';
        }}
      />
    );
  }

  const deComercios = filtro === 'comercios';
  return (
    <>
      <p>
        <a className="datos-enlace" href="#/gestion/fuentes">
          Cargas de datos
        </a>
      </p>
      <p>
        <a className="datos-enlace" href="#/gestion/titulares">
          Comprobar titulares
        </a>
      </p>
      <p>
        <a className="datos-enlace" href="#/gestion/ofertas">
          Ofertas frenadas
        </a>
      </p>
      <p>
        <a className="datos-enlace" href="#/gestion/avisos">
          Avisos y segundas revisiones
        </a>
      </p>
      <p>
        <a className="datos-enlace" href="#/gestion/textos">
          Textos para revisar
        </a>
      </p>
      <p>
        <a className="datos-enlace" href="#/gestion/patrimonio">
          Cuidar el patrimonio
        </a>
      </p>
      <p>
        <a className="datos-enlace" href="#/gestion/murales">
          Comprobar murales y artistas
        </a>
      </p>
      <p>
        <a className="datos-enlace" href="#/gestion/adopcion">
          Panel de adopción
        </a>
      </p>
      {puedeAdministrar && (
        <p>
          <a className="datos-enlace" href="#/gestion/cuentas">
            Recuperar una cuenta
          </a>
        </p>
      )}
      {puedeAdministrar && (
        <p>
          <a className="datos-enlace" href={FRENAR_UN_LUGAR}>
            Frenar los pedidos de un lugar
          </a>
        </p>
      )}
      {puedeAdministrar && (
        <p>
          <a className="datos-enlace" href={PUBLICAR_UN_AVISO}>
            Publicar un aviso
          </a>
        </p>
      )}
      {puedeAdministrar && (
        <p>
          <a className="datos-enlace" href={REFERENTES}>
            Proponer y ratificar referentes
          </a>
        </p>
      )}
      <div className="gestion-filtros" role="group" aria-label="Qué mostrar">
        {FILTROS.map((f) => (
          <button
            key={f.clave}
            type="button"
            className="datos-boton"
            aria-pressed={filtro === f.clave}
            onClick={() => {
              setFiltro(f.clave);
              setPagina(1);
            }}
          >
            {f.texto}
          </button>
        ))}
      </div>
      <SeccionDeLectura
        id="gestion-lista"
        titulo={deComercios ? 'Comercios publicados · en orden alfabético' : 'Pendientes · del más antiguo al más nuevo'}
        lectura={lectura}
        espera={deComercios ? 'Cargando los comercios…' : 'Cargando los pendientes…'}
        vacio={
          !deComercios
            ? filtro === 'todo'
              ? 'No hay pendientes. Todo lo que llegó ya tiene decisión.'
              : 'No hay pendientes de este tipo.'
            : nombre.trim() === ''
              ? 'Todavía no hay comercios publicados.'
              : 'No hay comercios publicados con ese nombre.'
        }
        estaVacia={({ data }) => data.length === 0}
        antes={
          deComercios && (
            <>
              <label htmlFor="gestion-nombre">Buscá un comercio por nombre</label>
              <input
                id="gestion-nombre"
                type="search"
                className="gestion-campo"
                maxLength={80}
                value={escrito}
                onChange={(e) => setEscrito(e.target.value)}
              />
            </>
          )
        }
        lleno={({ data, total, por_pagina }, encabezado) => (
          <>
            <ul ref={lista}>
              {data.map((p, lugar) => (
                <li key={p.tipo + p.id}>
                  <Fila p={p} alAbrir={() => setAbierto({ p, lugar })} />
                </li>
              ))}
            </ul>
            <Paginador
              titulo={deComercios ? 'Comercios publicados' : 'Pendientes'}
              pagina={pagina}
              porPagina={por_pagina}
              total={total}
              onPasar={(nueva) => {
                encabezado.current?.focus();
                setPagina(nueva);
              }}
            />
          </>
        )}
      />
      <ComercioPorCodigo alGuardar={reintentar} />
    </>
  );
}

export default function PantallaGestion() {
  const { revision, causa, revisar, refrescar, sinSesion, faltaSegundoPaso, puedeModerar, puedeAdministrarIngestas } = useQuienEntra();
  const [ingresando, setIngresando] = useState(false);

  const alTitulo = () => document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
  return (
    <div className="card pantalla-datos">
      <TituloDePantalla>Gestión</TituloDePantalla>
      {puedeModerar ? (
        <Bandeja
          puedeAdministrar={puedeAdministrarIngestas}
          alIngresar={() => {
            alTitulo();
            void refrescar().catch(() => undefined);
          }}
        />
      ) : revision === 'pendiente' ? (
        <Esperando texto="Cargando los pendientes…" onReintentar={revisar} />
      ) : revision === 'falla' ? (
        <FallaEnPalabras causa={causa} onReintentar={revisar} />
      ) : (
        <>
          <p>Esta parte es solo para quienes moderan.</p>
          {faltaSegundoPaso && <FaltaSegundoPaso />}
          {ingresando ? (
            <IngresarCuenta
              tomaElFoco
              onListo={() => {
                alTitulo();
                setIngresando(false);
                revisar();
              }}
              onCancelar={() => setIngresando(false)}
            />
          ) : (
            <div className="gestion-botones">
              {sinSesion && (
                <button type="button" className="datos-boton" onClick={() => setIngresando(true)}>
                  Ingresar
                </button>
              )}
              <a className="datos-enlace" href="#mas">
                Volver a Más
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
}
