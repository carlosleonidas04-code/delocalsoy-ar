/**
 * En qué está cada comercio propio (5.7, parte C): si se comprobó al titular,
 * qué pidió corregir la moderación, qué falta para vender y cómo dejar el
 * reclamo. Va arriba de los mensajes, en «Mi comercio».
 */
import { useEffect, useRef, useState } from 'react';
import { useLectura } from '../../hooks/useLectura';
import { cuando, paraQuienVende } from '../../lib/frenosDeLugar';
import { hashDeComercio } from '../../lib/navegacionIA';
import { hashMisOfertas } from '../../lib/misOfertas';
import {
  comoEsta,
  FALTA_EN_PALABRAS,
  hashCuentaCobro,
  hashEsMio,
  hashMisDatos,
  hashPasar,
  hashQuienVende,
  leerMisComercios,
  LO_QUE_SE_DECIDIO,
  mandar,
  porQueNo,
  RECIBIR_UN_COMERCIO,
  type MiComercio,
} from '../../lib/titulares';
import { Esperando } from '../Esperando';
import { FallaEnPalabras } from '../FallaEnPalabras';
import { ComoVaElReclamo } from './ComoVaElReclamo';
import { NoSeGuardo } from './ConMiCuenta';
import './titulares.css';
import '../gestion/gestion.css';

function DejarElReclamo({ c, alDejar }: { c: MiComercio; alDejar: () => void }) {
  const [preguntando, setPreguntando] = useState(false);
  const [dejando, setDejando] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const pregunta = useRef<HTMLParagraphElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (preguntando) pregunta.current?.focus();
  }, [preguntando]);

  if (!preguntando) {
    return (
      <button type="button" ref={boton} className="vitrina-comercios__boton" onClick={() => setPreguntando(true)}>
        Dejar el reclamo<span className="sr-only"> de {c.titulo}</span>
      </button>
    );
  }
  const dejar = async () => {
    setDejando(true);
    const r = await mandar('DELETE', `/api/comercios/${encodeURIComponent(c.comercio_id)}/reclamos/mio`);
    setDejando(false);
    if (r.ok) alDejar();
    else setFallo({ texto: porQueNo(r), vencida: r.estado === 401 });
  };
  return (
    <div className="gestion-paso">
      <p ref={pregunta} tabIndex={-1}>
        ¿Dejamos el reclamo? El comercio sigue publicado y lo podés reclamar de nuevo.
      </p>
      {fallo !== null && <NoSeGuardo {...fallo} alIngresar={() => setFallo(null)} />}
      <div className="gestion-botones">
        <button type="button" className="vitrina-comercios__boton" disabled={dejando} onClick={() => void dejar()}>
          {dejando ? 'Dejándolo…' : 'Sí, dejarlo'}
        </button>
        <button type="button" className="vitrina-comercios__boton" disabled={dejando} onClick={() => setPreguntando(false)}>
          Volver
        </button>
      </div>
    </div>
  );
}

function LoQueFalta({ c }: { c: MiComercio }) {
  const falta = c.falta_para_recibir_pedidos ?? [];
  if (falta.length === 0) return <p>No falta nada: podés publicar y recibir pedidos.</p>;
  return (
    <>
      <p>{(c.falta_para_publicar ?? []).length === 0 ? 'Ya podés publicar. Para recibir pedidos falta:' : 'Para vender falta:'}</p>
      <ul>
        {falta.map((clave) => {
          const { texto, enlace, ir } = FALTA_EN_PALABRAS[clave] ?? { texto: 'Algo que todavía no sabemos nombrar.' };
          return (
            <li key={clave}>
              {texto}{' '}
              {enlace !== undefined && <a href={enlace(c.comercio_id)}>{ir}</a>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function UnComercio({ c, segundoPaso, alDejar }: { c: MiComercio; segundoPaso: boolean; alDejar: () => void }) {
  const enlaces: [string, string][] = c.estado === 'comprobado' ? [['Mis ofertas', hashMisOfertas(c.comercio_id)]] : [];
  if (c.estado === 'no_comprobado') enlaces.push(['Reclamar de nuevo', hashEsMio(c.comercio_id)]);
  if (c.estado === 'a_corregir' || (c.estado === 'comprobado' && c.correccion_pedida)) enlaces.push(['Corregir lo que te pidieron', hashMisDatos(c.comercio_id)]);
  else if (c.estado === 'comprobado') enlaces.push(['Mis datos de quien vende', hashMisDatos(c.comercio_id)]);
  if (c.estado === 'comprobado') {
    enlaces.push(['Mi cuenta para cobrar', hashCuentaCobro(c.comercio_id)], ['Qué se decidió, y por qué', LO_QUE_SE_DECIDIO]);
  }
  if (c.estado === 'comprobado') enlaces.push(['Ver cómo lo ve quien compra', hashQuienVende(c.comercio_id)]);
  if (c.estado === 'comprobado') enlaces.push(['Pasarlo a otra persona', hashPasar(c.comercio_id)]);
  const ficha = hashDeComercio(c.comercio_id);
  if (ficha !== null) enlaces.push(['Ver la ficha', ficha]);
  return (
    <li>
      <h4>{c.titulo}</h4>
      <p>
        <strong>
          {c.estado === 'comprobado' && !c.correccion_pedida && <span aria-hidden="true">✓ </span>}
          {comoEsta(c)}
        </strong>
      </p>
      {c.motivo !== null && (c.correccion_pedida || c.estado === 'no_comprobado') && <p className="titular-motivo">{c.motivo}</p>}
      {c.estado === 'reclamado' && (
        <>
          <ComoVaElReclamo />
          {!segundoPaso && (
            <p>
              Para que se pueda confirmar, <a href="#/mi/segundo-paso">activá el segundo paso para entrar</a>.
            </p>
          )}
          <p>Todavía no podés leer los mensajes de los vecinos ni cambiar la ficha.</p>
        </>
      )}
      {(c.frenos_de_lugar ?? []).map((f) => (
        <p key={f.alcance + f.clave} className="titular-motivo">
          {paraQuienVende(f)} Lo volvemos a mirar el {cuando(f.revisar_en)}.
        </p>
      ))}
      {c.estado === 'comprobado' && <LoQueFalta c={c} />}
      <div className="gestion-botones">
        {enlaces.map(([texto, hash]) => (
          <a key={texto} className="vitrina-comercios__boton" href={hash}>
            {texto}
            <span className="sr-only">: {c.titulo}</span>
          </a>
        ))}
        {(c.estado === 'reclamado' || c.estado === 'a_corregir') && <DejarElReclamo c={c} alDejar={alDejar} />}
      </div>
    </li>
  );
}

export function EstadoDeMisComercios({ alVencerse, alCambiar }: { alVencerse: () => void; alCambiar: () => void }) {
  const lectura = useLectura(leerMisComercios, 'mios');
  const [dejado, setDejado] = useState(false);
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (dejado) aviso.current?.focus();
  }, [dejado]);
  const { estado, datos, falla, reintentar } = lectura;
  return (
    <div className="mis-comercios">
      <p ref={aviso} role="status" tabIndex={-1}>
        {dejado && '✓ Dejaste el reclamo.'}
      </p>
      {estado === 'cargando' && <Esperando texto="Cargando tus comercios…" onReintentar={reintentar} />}
      {estado === 'falla' && (
        <FallaEnPalabras
          causa={falla.causa}
          detalle={{ camino: falla.camino, codigo: falla.codigo }}
          tomaElFoco={false}
          onReintentar={reintentar}
          onIngresar={alVencerse}
        />
      )}
      {estado === 'listo' && datos.data.length === 0 && (
        <>
          <p>Todavía no tenés un comercio acá.</p>
          <p>
            Si ya está cargado, <a href="#mercado-proximidad">buscalo en Comercios</a> y tocá «Es mi comercio».
          </p>
        </>
      )}
      {estado === 'listo' && datos.data.length > 0 && (
        <ul>
          {datos.data.map((c) => (
            <UnComercio
              key={c.comercio_id}
              c={c}
              segundoPaso={datos.segundo_paso_activo}
              alDejar={() => {
                setDejado(true);
                reintentar();
                alCambiar();
              }}
            />
          ))}
        </ul>
      )}
      {estado === 'listo' && (
        <p>
          ¿Te están pasando un comercio? <a href={RECIBIR_UN_COMERCIO}>Poné el código que te dieron</a>.
        </p>
      )}
    </div>
  );
}
