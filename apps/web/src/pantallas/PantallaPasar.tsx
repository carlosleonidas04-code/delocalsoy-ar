/**
 * Pasarlo a otra persona (5.7, parte E; D-MA-32): quien es titular crea un
 * código, lo anula, o corta el cambio antes de que se decida. El código se ve
 * una sola vez: el servidor guarda su huella.
 */
import { useEffect, useRef, useState } from 'react';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { PedirCodigo } from '../components/titulares/PedirCodigo';
import '../components/titulares/titulares.css';
import { useSesion } from '../components/artefactos/SesionProvider';
import { useLectura } from '../hooks/useLectura';
import { fechaCorta, fechaYHora } from '../lib/fechas';
import { caminoDelPase, leerPasar, porQueNoElPase, type CodigoNuevo, type EstadoDelPase, type Pasar } from '../lib/pases';
import { MI_COMERCIO, hashEsMio, mandar } from '../lib/titulares';

const TITULO = 'pasar-comercio';
/** Al volver, el botón que se tocó ya no está: el foco va al nombre del comercio, que sigue a la vista. */
const alTitulo = () => document.getElementById(TITULO)?.focus();

const cuandoVence = (vence_en: string): string => fechaYHora(vence_en) ?? 'en 7 días';

const QuePasa = () => (
  <>
    <h3>Qué pasa cuando cambia el titular</h3>
    <ul>
      <li>Comprobamos quién es, igual que a vos.</li>
      <li>Desde que usa el código y hasta que se compruebe, la ficha se ve, sin recibir pedidos.</li>
      <li>Tu cuenta para cobrar y tu equipo se borran.</li>
      <li>«Salió como decía» empieza de cero.</li>
      <li>El historial dice desde qué día cambió.</li>
    </ul>
  </>
);

/** Anular el código o cortar el cambio. Lo segundo se pregunta: del otro lado ya hay alguien. */
function Anular({ id, enCurso, alHecho }: { id: string; enCurso: boolean; alHecho: () => void }) {
  const [preguntando, setPreguntando] = useState(false);
  const [mandando, setMandando] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const pregunta = useRef<HTMLParagraphElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const yaPregunto = useRef(false);
  useEffect(() => {
    if (preguntando) pregunta.current?.focus();
    else if (yaPregunto.current) boton.current?.focus();
    yaPregunto.current = preguntando;
  }, [preguntando]);

  const anular = async () => {
    setFallo(null);
    setMandando(true);
    const r = await mandar('DELETE', caminoDelPase(id));
    setMandando(false);
    if (r.ok) alHecho();
    else setFallo({ texto: porQueNoElPase(r), vencida: r.estado === 401 });
  };
  return (
    <>
      {preguntando && (
        <p ref={pregunta} tabIndex={-1}>
          ¿Cortamos el cambio? Seguís siendo titular, el comercio vuelve a recibir pedidos y el código ya no sirve. A la otra
          persona le avisamos.
        </p>
      )}
      <div className="gestion-botones">
        {enCurso && !preguntando ? (
          <button type="button" ref={boton} className="datos-boton" onClick={() => setPreguntando(true)}>
            No pasarlo
          </button>
        ) : (
          <button type="button" className="datos-boton" disabled={mandando} onClick={() => void anular()}>
            {mandando ? 'Un momento…' : enCurso ? 'Sí, cortar el cambio' : 'Anularlo'}
          </button>
        )}
        {preguntando && (
          <button type="button" className="datos-boton" disabled={mandando} onClick={() => setPreguntando(false)}>
            Volver
          </button>
        )}
      </div>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

const COPIADO = {
  nada: '',
  si: '✓ Código copiado.',
  no: 'No se pudo copiar. Seleccioná el código y copialo a mano.',
} as const;

function Creado({ id, nuevo, alAnular }: { id: string; nuevo: CodigoNuevo; alAnular: () => void }) {
  const [aviso, setAviso] = useState<keyof typeof COPIADO>('nada');
  const copiar = async () => {
    setAviso('nada');
    try {
      await navigator.clipboard.writeText(nuevo.pase);
      setAviso('si');
    } catch {
      setAviso('no');
    }
  };
  return (
    <>
      <TituloDePantalla key="creado" nivel={2}>
        Pasale este código
      </TituloDePantalla>
      <p className="titular-codigo">{nuevo.pase}</p>
      <button type="button" className="datos-boton gestion-principal" onClick={() => void copiar()}>
        Copiar
      </button>
      <p role="status">{COPIADO[aviso]}</p>
      <p>Vale 7 días y para una sola persona. Entra con su propia cuenta, en Mi comercio, «Poné el código que te dieron».</p>
      <p>
        <strong>Anotalo ahora: al salir de esta pantalla no lo volvemos a mostrar.</strong> Dáselo solo a quien va a ser titular.
      </p>
      <p className="datos-nota">Vence el {cuandoVence(nuevo.vence_en)}.</p>
      <Anular id={id} enCurso={false} alHecho={alAnular} />
    </>
  );
}

function EnMarcha({ id, desde, aCorregir, alCortar }: { id: string; desde: string; aCorregir: boolean; alCortar: () => void }) {
  return (
    <>
      <h3>El cambio está en marcha</h3>
      <ol className="titular-pasos">
        <li>
          <span aria-hidden="true">✓ </span>Usaron tu código · {fechaCorta(desde) ?? 'Listo'}
        </li>
        <li aria-current="step">
          <span aria-hidden="true">● </span>Comprobamos quién es · Ahora ·{' '}
          {aCorregir ? 'la moderación le pidió corregir algo' : 'lo hace la moderación'}
        </li>
        <li>
          <span aria-hidden="true">○ </span>Pasa a ser titular · Falta
        </li>
      </ol>
      <p>Hasta entonces la ficha se ve, sin recibir pedidos nuevos. Terminá lo que ya estaba en marcha.</p>
      <p>Si no esperabas esto, cortá el cambio.</p>
      <Anular id={id} enCurso alHecho={alCortar} />
    </>
  );
}

function Codigo({
  id,
  pase,
  segundoPaso,
  alEmpezar,
  alCrear,
  alAnular,
}: {
  id: string;
  pase: EstadoDelPase;
  segundoPaso: boolean;
  alEmpezar: () => void;
  alCrear: (nuevo: CodigoNuevo) => void;
  alAnular: () => void;
}) {
  const [pidiendo, setPidiendo] = useState(false);
  if (pidiendo && segundoPaso) {
    return (
      <>
        <TituloDePantalla key="codigo" nivel={2}>
          Comprobemos que sos vos
        </TituloDePantalla>
        <PedirCodigo<CodigoNuevo>
          boton="Crear el código"
          mandar={(codigo) => mandar<CodigoNuevo>('POST', caminoDelPase(id), { codigo })}
          alGuardar={alCrear}
          alVolver={() => {
            setPidiendo(false);
            alTitulo();
          }}
          sinCodigos="pasar el comercio"
          porQue={porQueNoElPase}
        >
          {pase.codigo !== null && <p>El código de antes deja de servir.</p>}
        </PedirCodigo>
      </>
    );
  }
  const crear = (texto: string) => (
    <button
      type="button"
      className="datos-boton gestion-principal"
      onClick={() => {
        alEmpezar();
        setPidiendo(true);
      }}
    >
      {texto}
    </button>
  );
  if (!segundoPaso) {
    return (
      <>
        <QuePasa />
        <p>
          <strong>Para pasarlo, primero activá el segundo paso para entrar.</strong> Es un código de tu teléfono: así nadie más
          puede pasar tu comercio.
        </p>
        <p>
          <a className="datos-enlace" href="#/mi/segundo-paso">
            Activarlo
          </a>
        </p>
      </>
    );
  }
  if (pase.codigo !== null) {
    return (
      <>
        <h3>Hay un código sin usar</h3>
        <p>
          Vence el {cuandoVence(pase.codigo.vence_en)}. No lo podemos mostrar de nuevo: si lo perdiste, creá otro.
        </p>
        <p>Mientras nadie lo use, tu comercio sigue igual.</p>
        {crear('Crear otro')}
        <Anular id={id} enCurso={false} alHecho={alAnular} />
      </>
    );
  }
  return (
    <>
      <QuePasa />
      <div className="gestion-botones">
        {crear('Crear el código para el nuevo titular')}
        <a className="datos-enlace" href={MI_COMERCIO}>
          Volver
        </a>
      </div>
    </>
  );
}

const HECHO = {
  anulado: '✓ Anulaste el código.',
  cortado: '✓ Cortaste el cambio. Seguís siendo titular.',
} as const;

function PasarElComercio({ comercioId }: { comercioId: string }) {
  const lectura = useLectura(leerPasar, comercioId);
  const { refrescar } = useSesion();
  const [hecho, setHecho] = useState<keyof typeof HECHO | null>(null);
  const [nuevo, setNuevo] = useState<CodigoNuevo | null>(null);
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (hecho !== null && lectura.estado === 'cargando') aviso.current?.focus();
  }, [hecho, lectura.estado]);
  const listo = (cual: keyof typeof HECHO) => {
    setNuevo(null);
    setHecho(cual);
    lectura.reintentar();
  };
  const mio = lectura.datos?.mio ?? null;
  if (nuevo !== null) {
    return (
      <>
        <p>{mio?.titulo}</p>
        <Creado id={comercioId} nuevo={nuevo} alAnular={() => listo('anulado')} />
      </>
    );
  }
  return (
    <SeccionDeLectura<Pasar>
      id={TITULO}
      titulo={mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      // Sin sesión, `ConMiCuenta` la pide y después se vuelve a leer.
      alVencerse={() => {
        document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
        void refrescar().catch(() => lectura.reintentar());
      }}
      espera="Cargando tu comercio…"
      vacio="Este comercio no está entre los tuyos."
      estaVacia={(d) => d.mio === null}
      antes={
        <p ref={aviso} role="status" tabIndex={-1}>
          {hecho !== null && HECHO[hecho]}
        </p>
      }
      lleno={({ pase, segundoPaso }) => {
        if (pase === null) {
          return (
            <>
              <p>Lo puede pasar quien ya se comprobó como titular.</p>
              <p>
                <a className="datos-enlace" href={MI_COMERCIO}>
                  Ver cómo va en Mi comercio
                </a>
              </p>
            </>
          );
        }
        return pase.en_curso !== null ? (
          <EnMarcha id={comercioId} desde={pase.en_curso.desde} aCorregir={pase.en_curso.a_corregir} alCortar={() => listo('cortado')} />
        ) : (
          <Codigo
            id={comercioId}
            pase={pase}
            segundoPaso={segundoPaso}
            alEmpezar={() => setHecho(null)}
            alCrear={setNuevo}
            alAnular={() => listo('anulado')}
          />
        );
      }}
    >
      {lectura.estado === 'listo' && mio === null && (
        <p>
          <a className="datos-enlace" href={hashEsMio(comercioId)}>
            Es mi comercio
          </a>
        </p>
      )}
    </SeccionDeLectura>
  );
}

export default function PantallaPasar({ comercioId }: { comercioId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={MI_COMERCIO}>
          Mi comercio
        </a>
      </p>
      <TituloDePantalla>Pasarlo a otra persona</TituloDePantalla>
      <ConMiCuenta para="Para pasar tu comercio necesitás ingresar." volver={MI_COMERCIO}>
        <PasarElComercio comercioId={comercioId} />
      </ConMiCuenta>
    </div>
  );
}
