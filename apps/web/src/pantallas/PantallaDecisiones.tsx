/**
 * Qué se decidió sobre lo tuyo (5.13, parte B): quien vende lee qué se decidió
 * sobre lo que publicó y por qué, y puede pedir una vez que lo miren de nuevo.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DIAS_PARA_CONTESTARLA, type PorQueDeNuevo } from '@delocalsoy/contracts';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { QueCambia } from '../components/gestion/FrenoDeComercio';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { fechaCorta } from '../lib/fechas';
import { largoDelMotivo, MINIMO_DEL_MOTIVO } from '../lib/gestion';
import {
  claveDeDecision,
  comoVa,
  leerMisDecisiones,
  porQueNoSePidio,
  porQueNoSeRetiro,
  queSeDecidioEn,
  RAZONES,
  sobreQue,
  type MiDecision,
} from '../lib/segundasRevisiones';
import { mandar, MI_COMERCIO } from '../lib/titulares';

const LISTA = 'mis-decisiones';
const dia = (fecha: string | null) => fechaCorta(fecha ?? '') ?? 'sin fecha';
type Falla = { texto: string; vencida: boolean };

function PedirOtraRevision({ d, alPedir }: { d: MiDecision; alPedir: (hasta: string) => void }) {
  const [porQue, setPorQue] = useState<PorQueDeNuevo | null>(null);
  const [detalle, setDetalle] = useState('');
  const [fallo, setFallo] = useState<Falla | null>(null);
  const [mandando, setMandando] = useState(false);

  const pedir = async () => {
    const falta =
      porQue === null
        ? 'Elegí por qué.'
        : largoDelMotivo(detalle) < MINIMO_DEL_MOTIVO
          ? `Contá un poco más, con al menos ${MINIMO_DEL_MOTIVO} letras.`
          : null;
    if (falta !== null) {
      setFallo({ texto: falta, vencida: false });
      return;
    }
    setFallo(null);
    setMandando(true);
    const r = await mandar<{ contestar_hasta: string }>('POST', '/api/me/segundas-revisiones', {
      de: d.de,
      decision_id: d.decision_id,
      decidida_en: d.decidida_en,
      por_que: porQue,
      detalle: detalle.trim(),
    });
    setMandando(false);
    if (r.ok) alPedir(r.datos.contestar_hasta);
    else setFallo({ texto: porQueNoSePidio(r), vencida: r.estado === 401 });
  };

  return (
    <>
      <h3>Pedir otra revisión</h3>
      <p>La mira una persona distinta de la que decidió, si hay más de una que modera.</p>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!mandando) void pedir();
        }}
      >
        <fieldset>
          <legend>¿Por qué pedís que lo miren de nuevo?</legend>
          {RAZONES.map(([clave, texto]) => (
            <label key={clave} className="gestion-opcion">
              <input type="radio" name="revision-por-que" checked={porQue === clave} onChange={() => setPorQue(clave)} />
              {texto}
            </label>
          ))}
        </fieldset>
        <label htmlFor="revision-detalle">Contá qué no se tuvo en cuenta</label>
        <p id="revision-detalle-ayuda" className="datos-nota">
          Mínimo {MINIMO_DEL_MOTIVO} letras. Sin nombres ni teléfonos.
        </p>
        <textarea
          id="revision-detalle"
          rows={4}
          maxLength={500}
          value={detalle}
          aria-describedby="revision-detalle-ayuda"
          onChange={(e) => setDetalle(e.target.value)}
        />
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={mandando}>
            {mandando ? 'Enviando…' : 'Pedir la revisión'}
          </button>
        </div>
        <p className="datos-nota">Se puede pedir una vez, hasta el {dia(d.pedir_hasta)}. Mientras tanto, la decisión sigue como está.</p>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function RetirarElPedido({ id, alRetirar }: { id: string; alRetirar: () => void }) {
  const [preguntando, setPreguntando] = useState(false);
  const [retirando, setRetirando] = useState(false);
  const [fallo, setFallo] = useState<Falla | null>(null);
  const pregunta = useRef<HTMLParagraphElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const volvio = useRef(false);
  useEffect(() => {
    if (preguntando) pregunta.current?.focus();
    else if (volvio.current) boton.current?.focus();
  }, [preguntando]);

  if (!preguntando) {
    return (
      <button type="button" ref={boton} className="datos-boton" onClick={() => setPreguntando(true)}>
        Retirar el pedido
      </button>
    );
  }
  const retirar = async () => {
    setFallo(null);
    setRetirando(true);
    const r = await mandar('DELETE', `/api/me/segundas-revisiones/${encodeURIComponent(id)}`);
    setRetirando(false);
    if (r.ok) alRetirar();
    else setFallo({ texto: porQueNoSeRetiro(r), vencida: r.estado === 401 });
  };
  return (
    <div className="gestion-paso">
      <p ref={pregunta} tabIndex={-1}>
        ¿Lo retirás? Después no se puede volver a pedir.
      </p>
      <div className="gestion-botones">
        <button type="button" className="datos-boton" aria-disabled={retirando} onClick={() => !retirando && void retirar()}>
          {retirando ? 'Retirándolo…' : 'Sí, retirar'}
        </button>
        <button
          type="button"
          className="datos-boton"
          aria-disabled={retirando}
          onClick={() => {
            if (retirando) return;
            volvio.current = true;
            setFallo(null);
            setPreguntando(false);
          }}
        >
          Volver
        </button>
      </div>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </div>
  );
}

function ComoVaLaRevision({ revision, alRetirar }: { revision: NonNullable<MiDecision['revision']>; alRetirar: () => void }) {
  const { estado, pedida_en, contestar_hasta, contestada_en, motivo, detalle } = revision;
  return (
    <>
      <h3>{estado === 'espera' ? 'En revisión' : estado === 'cambio' ? 'Cambió la decisión' : estado === 'igual' ? 'Sigue igual' : 'Retiraste el pedido'}</h3>
      <p>
        La pediste el {dia(pedida_en)}.
        {estado === 'espera' && ` Se contesta hasta el ${dia(contestar_hasta)}. Mientras tanto, la decisión sigue como está.`}
        {contestada_en !== null && ` Se contestó el ${dia(contestada_en)}.`}
      </p>
      {detalle !== null && <p>Escribiste: «{detalle}»</p>}
      {motivo !== null && <p className="titular-motivo">Motivo: {motivo}</p>}
      {estado === 'igual' && <p>Es la última revisión dentro de la plataforma.</p>}
      {estado === 'retirada' && <p>La decisión queda como estaba, y no se puede volver a pedir.</p>}
      {revision.se_puede_retirar && <RetirarElPedido id={revision.id} alRetirar={alRetirar} />}
    </>
  );
}

function ComercioFrenado({ d }: { d: MiDecision }) {
  if (d.ya_no) {
    return (
      <>
        <p>Ya no sos titular de este comercio. Acá queda lo que pediste, no cómo está hoy.</p>
        <h3>Por qué se había frenado</h3>
      </>
    );
  }
  if (d.sacado !== null) {
    return (
      <>
        <p>✓ El freno se sacó el {dia(d.sacado.en)}.</p>
        {d.sacado.motivo !== null && <p className="titular-motivo">Motivo: {d.sacado.motivo}</p>}
        <p>
          <a href={MI_COMERCIO}>Ir a Mi comercio</a>
        </p>
        <h3>Por qué se había frenado</h3>
      </>
    );
  }
  return (
    <>
      <h3>Qué cambia</h3>
      <QueCambia />
      <p>Lo saca una persona de la moderación, con un motivo. No se saca solo.</p>
      <h3>Por qué</h3>
    </>
  );
}

export function UnaDecision({ d, alVolver }: { d: MiDecision; alVolver: () => void }) {
  const [listo, setListo] = useState<string[] | null>(null);
  if (listo !== null) {
    const [titulo, ...resto] = listo;
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>{titulo}</TituloDePantalla>
        {resto.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <button type="button" className="datos-boton" onClick={alVolver}>
          Volver a la lista
        </button>
      </>
    );
  }
  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla nivel={2}>{d.de !== 'freno' ? sobreQue(d) : d.ya_no ? 'Se había frenado' : d.sacado === null ? 'Tu comercio está frenado' : 'Se sacó el freno'}</TituloDePantalla>
      {(d.objeto_tipo === 'oferta' || d.de === 'freno') && d.comercio !== null && <p className="datos-nota">{d.comercio}</p>}
      {d.de === 'freno' && <ComercioFrenado d={d} />}
      <p>
        <strong>{queSeDecidioEn(d)}</strong> · {dia(d.decidida_en)}
      </p>
      <p className="titular-motivo">{d.motivo === null ? 'No quedó un motivo escrito.' : `Motivo: ${d.motivo}`}</p>
      {d.de === 'freno' && <p className="datos-nota">Lo escribió la moderación. Lo leen solo quien es titular y quien modera: afuera no se publica.</p>}
      {d.revision !== null ? (
        <ComoVaLaRevision revision={d.revision} alRetirar={() => setListo(['Lo retiraste', 'La decisión queda como estaba.'])} />
      ) : d.sacado !== null ? null : d.pedir_hasta === null ? (
        <p>Otra revisión se podía pedir hasta 30 días después de la decisión.</p>
      ) : (
        <PedirOtraRevision
          d={d}
          alPedir={(hasta) =>
            setListo(['Pedimos otra revisión', `Se contesta hasta el ${dia(hasta)}, y te avisamos.`, 'Mientras tanto, la decisión sigue como está.'])
          }
        />
      )}
    </>
  );
}

export function MisDecisiones() {
  const [abierta, setAbierta] = useState<MiDecision | null>(null);
  const [volvio, setVolvio] = useState(false);
  const lectura = useLectura(leerMisDecisiones, 'mias');
  useEffect(() => {
    if (!volvio || abierta !== null || lectura.estado === 'cargando') return;
    document.getElementById(LISTA)?.focus();
    setVolvio(false);
  }, [volvio, abierta, lectura.estado]);

  if (abierta !== null) {
    return (
      <UnaDecision
        key={claveDeDecision(abierta)}
        d={abierta}
        alVolver={() => {
          setAbierta(null);
          setVolvio(true);
          lectura.reintentar();
        }}
      />
    );
  }
  return (
    <SeccionDeLectura<{ data: MiDecision[] }>
      id={LISTA}
      titulo="De lo más nuevo a lo más viejo"
      lectura={lectura}
      espera="Cargando lo que se decidió…"
      vacio="No hay nada frenado ni sacado en los comercios de esta cuenta."
      estaVacia={({ data }) => data.length === 0}
      lleno={({ data }) => (
        <ul>
          {data.map((d) => (
            <li key={claveDeDecision(d)}>
              <button type="button" className="gestion-fila" onClick={() => setAbierta(d)}>
                <strong>{sobreQue(d)}</strong>
                <span>
                  {queSeDecidioEn(d)} · {dia(d.decidida_en)}
                </span>
                <span className="datos-nota">{comoVa(d)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    />
  );
}

export default function PantallaDecisiones() {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href="#/mi">
          Mi cuenta
        </a>
      </p>
      <TituloDePantalla>Qué se decidió sobre lo tuyo</TituloDePantalla>
      <p>Si algo de tus comercios no se publicó, quedó en pausa o se sacó, o si un comercio está frenado, acá leés por qué. Si no estás de acuerdo, pedís que lo miren de nuevo.</p>
      <ConMiCuenta para="Ingresá con la cuenta de tu comercio para ver qué se decidió." volver="#/mi">
        <MisDecisiones />
      </ConMiCuenta>
      <p className="datos-nota">Se contesta en {DIAS_PARA_CONTESTARLA} días hábiles, de lunes a viernes. Se pide una sola vez por decisión.</p>
    </div>
  );
}
