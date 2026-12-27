/**
 * Avisar que algo está mal (5.13, parte B): se llega desde una oferta o un
 * comercio, con o sin cuenta. Sin nada elegido muestra lo que avisó la cuenta y
 * qué se decidió.
 */
import { useState, type FormEvent } from 'react';
import type { ObjetoDeAviso, QueTiene } from '@delocalsoy/contracts';
import { QUE_TIENE } from '@delocalsoy/contracts';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { Telefono } from '../components/Telefono';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { useQuienEntra } from '../hooks/useQuienEntra';
import {
  LO_QUE_AVISE,
  leerMisAvisos,
  leerSobreQue,
  porQueNoSeAviso,
  quePasa,
  queSeDecidio,
  queTieneDe,
  sobreQueAvise,
  type MiAviso,
  type Recibido,
} from '../lib/avisosDeContenido';
import { fechaCorta } from '../lib/fechas';
import { conPermiso, largoDelMotivo, MINIMO_DEL_MOTIVO } from '../lib/gestion';
import { hashDeComercio } from '../lib/navegacionIA';
import { mandar } from '../lib/titulares';

export interface QueSeAvisa {
  tipo: ObjetoDeAviso;
  id: string;
}

function ComoSeDecide() {
  return (
    <section className="aviso-como">
      <h2>Cómo se decide</h2>
      <ul>
        <li>Lo mira una persona. Nada se saca solo por juntar avisos.</li>
        <li>Si avisás con tu cuenta que muestra datos de alguien, se puede ocultar mientras se revisa.</li>
        <li>A quien lo publicó se le dice el motivo, no quién avisó.</li>
      </ul>
    </section>
  );
}

/** `conCuenta`: la de visitante solo mira, así que avisa como quien no tiene. */
export function FormularioDeAviso({ tipo, id, conCuenta, alIngresar }: QueSeAvisa & { conCuenta: boolean; alIngresar: () => void }) {
  const [que, setQue] = useState<QueTiene | null>(null);
  const [detalle, setDetalle] = useState('');
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [mandando, setMandando] = useState(false);
  const [ingresando, setIngresando] = useState(false);
  const [recibido, setRecibido] = useState<(Recibido & { conCuenta: boolean }) | null>(null);

  if (recibido !== null) {
    const [titulo, ...resto] = quePasa(tipo, recibido, recibido.conCuenta);
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>{titulo}</TituloDePantalla>
        {resto.map((t) => (
          <p key={t}>{t}</p>
        ))}
        {recibido.conCuenta && (
          <p>
            <a className="datos-enlace" href={LO_QUE_AVISE}>
              Ir a lo que avisaste
            </a>
          </p>
        )}
      </>
    );
  }

  const enviar = async () => {
    const falta =
      que === null
        ? 'Elegí qué tiene de malo.'
        : que === 'otra' && largoDelMotivo(detalle) < MINIMO_DEL_MOTIVO
          ? `Contá qué pasa, con al menos ${MINIMO_DEL_MOTIVO} letras.`
          : null;
    if (falta !== null) {
      setFallo({ texto: falta, vencida: false });
      return;
    }
    setFallo(null);
    setMandando(true);
    const r = await mandar<Recibido>(
      'POST',
      '/api/avisos-de-contenido',
      { objeto_tipo: tipo, objeto_id: id, que_tiene: que, ...(detalle.trim() === '' ? {} : { detalle: detalle.trim() }) },
      undefined,
      conCuenta ? conPermiso : () => ({}),
    );
    setMandando(false);
    if (r.ok) setRecibido({ ...r.datos, conCuenta });
    else setFallo({ texto: porQueNoSeAviso(r, conCuenta), vencida: r.estado === 401 });
  };

  return (
    <>
      {!conCuenta &&
        (ingresando ? (
          <IngresarCuenta
            nivel={2}
            tomaElFoco
            motivo="Con tu cuenta te contamos qué se decidió."
            onListo={() => {
              setIngresando(false);
              document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
              alIngresar();
            }}
            onCancelar={() => setIngresando(false)}
          />
        ) : (
          <>
            <p>Podés avisar sin cuenta. Con tu cuenta, además, te contamos qué se decidió.</p>
            <button type="button" className="datos-boton" onClick={() => setIngresando(true)}>
              Ingresar
            </button>
          </>
        ))}
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!mandando) void enviar();
        }}
      >
        <fieldset>
          <legend>¿Qué tiene de malo?</legend>
          {queTieneDe(tipo).map(([clave, texto]) => (
            <label key={clave} className="gestion-opcion">
              <input type="radio" name="aviso-que" checked={que === clave} onChange={() => setQue(clave)} />
              {texto}
            </label>
          ))}
        </fieldset>
        <div role="status">
          {que === 'riesgo' && (
            <p>
              Si alguien está en peligro ahora, llamá al <Telefono numero="911" />. Por violencia de género, al{' '}
              <Telefono numero="144" />.
            </p>
          )}
        </div>
        <label htmlFor="aviso-detalle">Contá un poco más{que === 'otra' ? '' : ' (opcional)'}</label>
        <p id="aviso-detalle-ayuda" className="datos-nota">
          No copies el dato de la persona. Decí en qué parte está.
        </p>
        <textarea
          id="aviso-detalle"
          rows={3}
          maxLength={500}
          value={detalle}
          aria-describedby="aviso-detalle-ayuda"
          onChange={(e) => setDetalle(e.target.value)}
        />
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={mandando}>
            {mandando ? 'Enviando…' : 'Enviar el aviso'}
          </button>
        </div>
        <p className="datos-nota">No se muestra quién avisó.</p>
      </form>
      {fallo !== null && (
        <NoSeGuardo
          key={fallo.texto}
          {...fallo}
          alIngresar={() => {
            setFallo(null);
            alIngresar();
          }}
        />
      )}
    </>
  );
}

function Avisar({ tipo, id }: QueSeAvisa) {
  const sobre = useLectura(leerSobreQue, `${tipo}/${id}`);
  const { revision, sinSesion, esVisitante, refrescar } = useQuienEntra();
  const comercioId = sobre.datos?.comercio_id ?? null;
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={(comercioId !== null && hashDeComercio(comercioId)) || '#mercado-proximidad'}>
          {comercioId === null ? 'Al mercado' : 'Al comercio'}
        </a>
      </p>
      <TituloDePantalla>Avisar que algo está mal</TituloDePantalla>
      <p>Para algo que ya está publicado.</p>
      {sobre.falla?.codigo === '404' ? (
        <p>Eso ya no está a la vista, así que no hace falta avisar.</p>
      ) : (
        <>
          <SeccionDeLectura
            id="aviso-sobre"
            titulo="Sobre qué avisás"
            lectura={sobre}
            espera="Buscando la publicación…"
            vacio=""
            estaVacia={() => false}
            lleno={(d) => (
              <p>
                <strong>{d.nombre}</strong>
                {d.comercio !== null && ` · ${d.comercio}`}
              </p>
            )}
          />
          {/* Mientras no se sabe quién entró, se manda con la cuenta: si no hay, va sin nada. */}
          {sobre.datos !== null && revision !== 'pendiente' && (
            <FormularioDeAviso tipo={tipo} id={id} conCuenta={!sinSesion && !esVisitante} alIngresar={() => void refrescar().catch(() => undefined)} />
          )}
        </>
      )}
      <ComoSeDecide />
    </div>
  );
}

export function MisAvisos() {
  const lectura = useLectura(leerMisAvisos, 'mios');
  return (
    <SeccionDeLectura<{ data: MiAviso[] }>
      id="mis-avisos"
      titulo="De lo más nuevo a lo más viejo"
      lectura={lectura}
      espera="Cargando lo que avisaste…"
      vacio="Con esta cuenta no avisaste nada."
      estaVacia={({ data }) => data.length === 0}
      lleno={({ data }) => (
        <ul>
          {data.map((a) => (
            <li key={a.id}>
              <strong>{sobreQueAvise(a)}</strong>
              <span>
                {QUE_TIENE[a.que_tiene]} · lo avisaste el {fechaCorta(a.creado_en) ?? 'sin fecha'}
              </span>
              <span>{queSeDecidio(a)}</span>
              {a.motivo !== null && <p className="titular-motivo">Motivo: {a.motivo}</p>}
            </li>
          ))}
        </ul>
      )}
    />
  );
}

function LoQueAvisaste() {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href="#/mi">
          Mi cuenta
        </a>
      </p>
      <TituloDePantalla>Lo que avisaste</TituloDePantalla>
      <p>Qué se decidió y por qué. Para avisar de algo, tocá «Avisar que algo está mal» en la oferta o en el comercio.</p>
      <ConMiCuenta para="Ingresá para ver lo que avisaste con tu cuenta." volver="#/mi">
        <MisAvisos />
      </ConMiCuenta>
      <p className="datos-nota">A los 90 días de la decisión borramos que avisaste vos, y deja de estar en esta lista.</p>
    </div>
  );
}

export default function PantallaAvisar({ sobre }: { sobre: QueSeAvisa | null }) {
  return sobre === null ? <LoQueAvisaste /> : <Avisar key={sobre.tipo + sobre.id} {...sobre} />;
}
