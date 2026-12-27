/**
 * Bloquear (5.13, parte D; D-MA-32): cortar lo nuevo con la otra parte, sin
 * avisarle. La usan quien compra, con un comercio, y un comercio, con quien le
 * escribió. La lista la ve solo quien bloqueó.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import '../components/gestion/gestion.css';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import {
  aQuien,
  caminoDeBloqueos,
  caminoDeUnBloqueo,
  conMayuscula,
  desdeCuando,
  elDia,
  leerBloqueos,
  leerMensajes,
  porQueNoSeBloqueo,
  type ComercioBloqueado,
  type PersonaBloqueada,
} from '../lib/bloqueos';
import { hashDeComercio } from '../lib/navegacionIA';
import { A_QUIENES_BLOQUEE, hashAvisar, hashBloqueadosDe, leerFicha, mandar, MI_COMERCIO } from '../lib/titulares';

type Fallo = { texto: string; vencida: boolean };

/** Bloquear y deshacer, con lo que cambia dicho antes. */
export function Preguntar({ comercioId, mensajeId, aviso }: { comercioId: string; mensajeId: string | null; aviso?: ReactNode }) {
  const [bloqueo, setBloqueo] = useState<string | null>(null);
  const [deshecho, setDeshecho] = useState(false);
  const [mandando, setMandando] = useState(false);
  const [fallo, setFallo] = useState<Fallo | null>(null);
  const deQuien = mensajeId === null ? null : comercioId;
  const lista = deQuien === null ? A_QUIENES_BLOQUEE : hashBloqueadosDe(deQuien);
  const verLista = (
    <a className="datos-enlace" href={lista}>
      Ver a quiénes bloqueé
    </a>
  );
  const hacer = async (pedido: ReturnType<typeof mandar<{ id: string }>>, alGuardar: (id: string) => void) => {
    setFallo(null);
    setMandando(true);
    const r = await pedido;
    setMandando(false);
    if (r.ok) alGuardar(r.datos.id);
    else setFallo({ texto: porQueNoSeBloqueo(r), vencida: r.estado === 401 });
  };
  const falla = fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />;

  if (bloqueo !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>✓ Quedó bloqueado</TituloDePantalla>
        <p>No le avisamos.</p>
        <div className="gestion-botones">
          <button
            type="submit"
            className="datos-boton"
            aria-disabled={mandando}
            onClick={() => {
              if (mandando) return;
              void hacer(mandar<{ id: string }>('DELETE', caminoDeUnBloqueo(deQuien, bloqueo)), () => {
                setBloqueo(null);
                setDeshecho(true);
              });
            }}
          >
            {mandando ? 'Deshaciendo…' : 'Deshacer'}
          </button>
          {verLista}
        </div>
        {falla}
      </>
    );
  }
  return (
    <>
      {deshecho && <TituloDePantalla key="deshecho" nivel={2}>✓ Desbloqueado</TituloDePantalla>}
      {aviso}
      <h2>Qué cambia</h2>
      {mensajeId === null ? (
        <ul>
          <li>No va a poder recibir pedidos tuyos ni escribirte.</li>
          <li>Tampoco vas a poder escribirle.</li>
          <li>No le avisamos que lo hiciste.</li>
        </ul>
      ) : (
        <ul>
          <li>No va a poder escribirte ni pedirte nada nuevo.</li>
          <li>Va a leer que por ahora no recibís mensajes, como si los hubieras apagado.</li>
          <li>No le avisamos que lo hiciste.</li>
        </ul>
      )}
      <h2>Qué sigue igual</h2>
      <p>Lo que ya está en marcha se termina: la entrega, la devolución o el reclamo.</p>
      <div className="gestion-botones">
        <button
          type="submit"
          className="datos-boton gestion-principal"
          aria-disabled={mandando}
          onClick={() => {
            if (mandando) return;
            void hacer(
              mandar<{ id: string }>('POST', caminoDeBloqueos(deQuien), mensajeId === null ? { comercio_id: comercioId } : { mensaje_id: mensajeId }),
              setBloqueo,
            );
          }}
        >
          {mandando ? 'Bloqueando…' : 'Bloquear'}
        </button>
        {verLista}
      </div>
      {falla}
      <p>Lo podés sacar cuando quieras.</p>
      {mensajeId === null && (
        <p>
          Si te amenazó o te estafó, además avisanos:{' '}
          <a href={hashAvisar('comercio', comercioId)}>Avisar que algo está mal</a>.
        </p>
      )}
    </>
  );
}

function AUnComercio({ comercioId }: { comercioId: string }) {
  const { estado, datos, falla, reintentar } = useLectura(leerFicha, comercioId);
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={hashDeComercio(comercioId) ?? '#mas'}>
          Al comercio
        </a>
      </p>
      <TituloDePantalla>{datos === null ? 'Bloquear' : `¿Bloqueás a ${datos.titulo}?`}</TituloDePantalla>
      {estado === 'cargando' && <Esperando texto="Buscando el comercio…" onReintentar={reintentar} />}
      {falla?.codigo === '404' && <p>No encontramos este comercio. Puede que ya no esté publicado.</p>}
      {falla !== null && falla.codigo !== '404' && <FallaEnPalabras causa={falla.causa} onReintentar={reintentar} />}
      {datos !== null && (
        <>
          <p>Vale para sus ofertas, sus mensajes y sus pedidos.</p>
          <ConMiCuenta para="Ingresá para bloquear a este comercio." volver={hashDeComercio(comercioId) ?? '#mas'}>
            <Preguntar comercioId={comercioId} mensajeId={null} />
          </ConMiCuenta>
        </>
      )}
    </div>
  );
}

function ElMensaje({ comercioId, mensajeId }: { comercioId: string; mensajeId: string }) {
  const { estado, datos, falla, reintentar } = useLectura(leerMensajes, comercioId);
  if (estado === 'cargando') return <Esperando texto="Buscando el mensaje…" onReintentar={reintentar} />;
  if (falla !== null && falla.codigo !== '403' && falla.codigo !== '404') return <FallaEnPalabras causa={falla.causa} onReintentar={reintentar} />;
  const mensaje = datos?.data.find((m) => m.id === mensajeId);
  if (mensaje === undefined) return <p>No encontramos ese mensaje entre los de tu comercio.</p>;
  return (
    <Preguntar
      comercioId={comercioId}
      mensajeId={mensajeId}
      aviso={
        <>
          <p>No ves su nombre: la reconocemos por lo que te escribió el {elDia(mensaje.created_at)}.</p>
          <blockquote className="titular-motivo">{mensaje.mensaje}</blockquote>
          {mensaje.bloqueada && <p>Ya la tenías bloqueada.</p>}
        </>
      }
    />
  );
}

function AUnaPersona(que: { comercioId: string; mensajeId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={MI_COMERCIO}>
          Mi comercio
        </a>
      </p>
      <TituloDePantalla>¿Bloqueás a quien te escribió?</TituloDePantalla>
      <ConMiCuenta para="Ingresá con la cuenta de tu comercio." volver={MI_COMERCIO}>
        <ElMensaje {...que} />
      </ConMiCuenta>
    </div>
  );
}

function UnBloqueado({ b, comercioId, alSacar }: { b: ComercioBloqueado | PersonaBloqueada; comercioId: string | null; alSacar: () => void }) {
  const [mandando, setMandando] = useState(false);
  const [fallo, setFallo] = useState<Fallo | null>(null);
  const sacar = async () => {
    setFallo(null);
    setMandando(true);
    const r = await mandar('DELETE', caminoDeUnBloqueo(comercioId, b.id));
    setMandando(false);
    // Si ya no estaba, es lo que se quería.
    if (r.ok || r.estado === 404) alSacar();
    else setFallo({ texto: porQueNoSeBloqueo(r), vencida: r.estado === 401 });
  };
  return (
    <li>
      <strong>{conMayuscula(aQuien(b))}</strong>
      <span>{desdeCuando(b)}</span>
      {'mensaje' in b && b.mensaje !== null && <p className="titular-motivo">{b.mensaje}</p>}
      <div>
        <button type="submit" className="datos-boton" aria-disabled={mandando} onClick={() => !mandando && void sacar()}>
          {mandando ? 'Desbloqueando…' : 'Desbloquear'}
          <span className="sr-only"> a {aQuien(b)}</span>
        </button>
      </div>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </li>
  );
}

export function LosBloqueados({ comercioId }: { comercioId: string | null }) {
  const lectura = useLectura(leerBloqueos, caminoDeBloqueos(comercioId));
  const [sacado, setSacado] = useState<string | null>(null);
  const aviso = useRef<HTMLParagraphElement>(null);
  // El botón que se tocó ya no está: el foco va a lo que pasó.
  useEffect(() => {
    if (sacado !== null) aviso.current?.focus();
  }, [sacado]);
  if (comercioId !== null && lectura.falla?.codigo === '404') return <p>Esta lista la ve solo quien es titular del comercio.</p>;
  return (
    <>
      <p ref={aviso} role="status" tabIndex={-1}>
        {sacado !== null && `✓ Desbloqueaste a ${sacado}.`}
      </p>
      <SeccionDeLectura<{ data: Array<ComercioBloqueado | PersonaBloqueada> }>
        id="bloqueados"
        titulo="Del más nuevo al más viejo"
        lectura={lectura}
        espera="Cargando la lista…"
        vacio={comercioId === null ? 'No tenés a nadie bloqueado. Podés bloquear desde la ficha de un comercio.' : 'No tenés a nadie bloqueado. Podés bloquear desde un mensaje que te mandaron.'}
        estaVacia={({ data }) => data.length === 0}
        lleno={({ data }) => (
          <ul>
            {data.map((b) => (
              <UnBloqueado
                key={b.id}
                b={b}
                comercioId={comercioId}
                alSacar={() => {
                  setSacado(aQuien(b));
                  lectura.reintentar();
                }}
              />
            ))}
          </ul>
        )}
      />
    </>
  );
}

function Lista({ comercioId }: { comercioId: string | null }) {
  const volver = comercioId === null ? '#/mi' : MI_COMERCIO;
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={volver}>
          {comercioId === null ? 'Mi cuenta' : 'Mi comercio'}
        </a>
      </p>
      <TituloDePantalla>A quiénes bloqueé</TituloDePantalla>
      <p>{comercioId === null ? 'No pueden recibir pedidos tuyos ni escribirte.' : 'No pueden pedirte nada nuevo ni escribirte.'}</p>
      <ConMiCuenta para="Ingresá para ver a quiénes bloqueaste." volver={volver}>
        <LosBloqueados comercioId={comercioId} />
      </ConMiCuenta>
      <p className="datos-nota">Esta lista la ves solo vos.</p>
    </div>
  );
}

export interface QueSeBloquea {
  comercioId: string | null;
  mensajeId: string | null;
  esLista: boolean;
}

export default function PantallaBloquear({ comercioId, mensajeId, esLista }: QueSeBloquea) {
  if (esLista || comercioId === null) return <Lista key={comercioId} comercioId={comercioId} />;
  if (mensajeId !== null) return <AUnaPersona key={mensajeId} comercioId={comercioId} mensajeId={mensajeId} />;
  return <AUnComercio key={comercioId} comercioId={comercioId} />;
}
