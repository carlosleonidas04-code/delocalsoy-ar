/**
 * Mi cuenta para cobrar (5.7, parte D): el titular comprobado carga su alias o
 * su CBU, lo cambia y lo deja de mostrar. La plata va directo a esa cuenta: la
 * plataforma no la recibe. Las 24 horas de un cambio las cuenta el servidor.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { PedirCodigo } from '../components/titulares/PedirCodigo';
import '../components/titulares/titulares.css';
import { useSesion } from '../components/artefactos/SesionProvider';
import { useLectura } from '../hooks/useLectura';
import {
  caminoDeLaCuenta,
  desdeCuando,
  enGrupos,
  enQueEsta,
  leerCobro,
  nombreDelTipo,
  porQueNoLaCuenta,
  revisarCuenta,
  type Cobro,
  type Cuenta,
  type CuentaEscrita,
  type MiCuenta,
} from '../lib/cuentaCobro';
import { fechaCorta } from '../lib/fechas';
import { MI_COMERCIO, hashEsMio, hashQuienVende, mandar, type MiComercio } from '../lib/titulares';

const TITULO = 'cuenta-cobro-comercio';
/** Al volver, el botón que se tocó ya no está: el foco va al nombre del comercio, que sigue a la vista. */
const alTitulo = () => document.getElementById(TITULO)?.focus();

const Datos = ({ filas }: { filas: [string, string][] }) => (
  <dl className="titular-datos">
    {filas.map(([que, dato]) => (
      <div key={que}>
        <dt>{que}</dt>
        <dd>{dato}</dd>
      </div>
    ))}
  </dl>
);

const filaDe = (c: Pick<Cuenta, 'tipo' | 'valor'>): [string, string] => [nombreDelTipo(c.tipo), enGrupos(c)];

/** El alias o el CBU, y que es del titular. El código se pide en el paso siguiente. */
function Cargar({ c, alGuardar, alVolver }: { c: MiComercio; alGuardar: () => void; alVolver?: () => void }) {
  const [valor, setValor] = useState('');
  const [esDelTitular, setEsDelTitular] = useState(false);
  const [falta, setFalta] = useState<{ campo: string; texto: string } | null>(null);
  const [escrita, setEscrita] = useState<CuentaEscrita | null>(null);

  if (escrita !== null) {
    return (
      <>
        <TituloDePantalla key="codigo" nivel={2}>
          Comprobemos que sos vos
        </TituloDePantalla>
        <PedirCodigo
          boton="Comprobar la cuenta"
          mandar={(codigo) => mandar('PUT', caminoDeLaCuenta(c.comercio_id), { ...escrita, codigo })}
          alGuardar={alGuardar}
          alVolver={() => {
            setEscrita(null);
            alTitulo();
          }}
        >
          <Datos filas={[filaDe(escrita)]} />
        </PedirCodigo>
      </>
    );
  }

  const seguir = (e: FormEvent) => {
    e.preventDefault();
    const r = revisarCuenta(valor, esDelTitular);
    if ('bien' in r) {
      setFalta(null);
      setEscrita(r.bien);
      return;
    }
    setFalta(r);
    document.getElementById(`cuenta-cobro-${r.campo}`)?.focus();
  };
  return (
    <form className="gestion-paso" onSubmit={seguir} noValidate>
      <p>Quien te compra te paga directo a esta cuenta. La plataforma no recibe la plata y no cobra comisión.</p>
      <Campo
        id="cuenta-cobro-valor"
        titulo="Alias o CBU"
        ayuda="De un banco o de una billetera."
        valor={valor}
        alCambiar={setValor}
        mal={falta?.campo === 'valor'}
        largo={40}
        sinCorregir
      />
      <label className="gestion-opcion">
        <input
          id="cuenta-cobro-es_del_titular"
          type="checkbox"
          checked={esDelTitular}
          aria-invalid={falta?.campo === 'es_del_titular' || undefined}
          onChange={(e) => setEsDelTitular(e.target.checked)}
        />
        La cuenta está a nombre de quien es titular del comercio.
      </label>
      {falta !== null && (
        <div className="gestion-falla" role="alert">
          <p>{falta.texto}</p>
        </div>
      )}
      <div className="gestion-botones">
        <button type="submit" className="datos-boton gestion-principal">
          Seguir
        </button>
        {alVolver === undefined ? (
          <a className="datos-enlace" href={MI_COMERCIO}>
            Ahora no
          </a>
        ) : (
          <button type="button" className="datos-boton" onClick={alVolver}>
            Volver
          </button>
        )}
      </div>
      <p className="datos-nota">Si está a nombre de otra persona, no la podemos mostrar.</p>
    </form>
  );
}

const SinSegundoPaso = () => (
  <>
    <p>Quien te compra te paga directo a tu cuenta. La plataforma no recibe la plata y no cobra comisión.</p>
    <p>
      <strong>Para cargarla o cambiarla, primero activá el segundo paso.</strong> Es un código de tu teléfono: así
      nadie más puede cambiar a dónde va tu plata.
    </p>
    <p>
      <a className="datos-enlace" href="#/mi/segundo-paso">
        Activar el segundo paso
      </a>
    </p>
  </>
);

const ComoVa = ({ deNuevo = false }: { deNuevo?: boolean }) => (
  <>
    <h3>{deNuevo ? 'La estamos comprobando de nuevo' : 'La estamos comprobando'}</h3>
    {deNuevo && <p>Cambiaste tu nombre o tu CUIT: hay que mirar otra vez que la cuenta sea tuya.</p>}
    <ol className="titular-pasos">
      <li>
        <span aria-hidden="true">✓ </span>Cargaste la cuenta · Listo
      </li>
      <li aria-current="step">
        <span aria-hidden="true">● </span>Comprobamos a nombre de quién está · Ahora · tiene que coincidir con el titular
      </li>
      <li>
        <span aria-hidden="true">○ </span>Se muestra en tus pedidos · Falta
      </li>
    </ol>
    <p>Mientras tanto podés cobrar en efectivo.</p>
  </>
);

type Hecho = 'cargada' | 'quitada' | 'como_estaba' | 'frenada';

function Frenar({ c, cuenta, alHecho }: { c: MiComercio; cuenta: MiCuenta; alHecho: (h: Hecho) => void }) {
  const [frenando, setFrenando] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const esCambio = enQueEsta(cuenta) === 'cambio';
  const frenar = async (no_fui_yo: boolean) => {
    setFallo(null);
    setFrenando(true);
    const r = await mandar('POST', `${caminoDeLaCuenta(c.comercio_id)}/frenar`, { no_fui_yo });
    setFrenando(false);
    if (r.ok) alHecho(no_fui_yo ? 'frenada' : 'como_estaba');
    else setFallo({ texto: porQueNoLaCuenta(r), vencida: r.estado === 401 });
  };
  return (
    <>
      {fallo !== null && <NoSeGuardo {...fallo} alIngresar={() => setFallo(null)} />}
      <div className="gestion-botones">
        {esCambio && (
          <button type="button" className="datos-boton gestion-principal" disabled={frenando} onClick={() => void frenar(true)}>
            No fui yo: frenar el cambio
          </button>
        )}
        <button type="button" className="datos-boton" disabled={frenando} onClick={() => void frenar(false)}>
          {!esCambio ? 'Dejar todo como estaba' : cuenta.cuenta === null ? 'Me arrepentí, no mostrarla' : 'Me arrepentí, dejar la de antes'}
        </button>
      </div>
      {esCambio && <p className="datos-nota">«No fui yo» también cierra tu sesión en todos los teléfonos, este incluido.</p>}
    </>
  );
}

function UnaCuenta({
  c,
  cuenta,
  segundoPaso,
  alEmpezar,
  alHecho,
}: {
  c: MiComercio;
  cuenta: MiCuenta;
  segundoPaso: boolean;
  /** Lo último que se hizo deja de estar a la vista. */
  alEmpezar: () => void;
  alHecho: (h: Hecho) => void;
}) {
  const [paso, setPaso] = useState<'cargar' | 'dejar' | null>(null);
  const empezar = (cual: 'cargar' | 'dejar') => {
    alEmpezar();
    setPaso(cual);
  };
  const esta = enQueEsta(cuenta);
  const volver = () => {
    setPaso(null);
    alTitulo();
  };

  if (paso !== null && !segundoPaso) {
    return (
      <>
        <TituloDePantalla key="segundo" nivel={2}>
          Falta el segundo paso
        </TituloDePantalla>
        <SinSegundoPaso />
        <button type="button" className="datos-boton" onClick={volver}>
          Volver
        </button>
      </>
    );
  }
  if (paso === 'cargar') {
    return (
      <>
        <TituloDePantalla key="cargar" nivel={2}>
          {esta === 'cargada' || esta === 'de_nuevo' ? 'Cambiar la cuenta' : 'Cargar una cuenta'}
        </TituloDePantalla>
        <p>
          Si ya tenías una comprobada, la nueva se muestra recién a las 24 horas. Mientras tanto no se ve ninguna y podés frenar
          el cambio.
        </p>
        <Cargar c={c} alGuardar={() => alHecho('cargada')} alVolver={volver} />
      </>
    );
  }
  if (paso === 'dejar') {
    return (
      <>
        <TituloDePantalla key="dejar" nivel={2}>
          ¿Dejamos de mostrar tu cuenta?
        </TituloDePantalla>
        <PedirCodigo
          boton="Sí, dejar de mostrarla"
          mandar={(codigo) => mandar('DELETE', caminoDeLaCuenta(c.comercio_id), { codigo })}
          alGuardar={() => alHecho('quitada')}
          alVolver={volver}
        >
          <p>Los pedidos en marcha se pagan en efectivo. La borramos: para volver a cobrar por acá la cargás de nuevo.</p>
        </PedirCodigo>
      </>
    );
  }

  switch (esta) {
    case 'comprobando':
      return (
        <>
          <ComoVa />
          <Datos filas={[filaDe(cuenta.cambio!)]} />
          <Frenar c={c} cuenta={cuenta} alHecho={alHecho} />
        </>
      );
    case 'cambio':
      return (
        <>
          <h3>Cambio en espera</h3>
          <p>Si no fuiste vos, todavía estás a tiempo.</p>
          <Datos filas={[['Cuenta nueva', enGrupos(cuenta.cambio!)], ['Se muestra desde', desdeCuando(cuenta.cambio!)]]} />
          {cuenta.cambio!.estado === 'por_comprobar' && <p>Todavía falta comprobar que esté a nombre del titular.</p>}
          <p>
            Hasta entonces no se ve {cuenta.cuenta === null ? 'ninguna cuenta' : 'ninguna de las dos'}, y los pedidos se pagan en
            efectivo.
          </p>
          <Frenar c={c} cuenta={cuenta} alHecho={alHecho} />
        </>
      );
    case 'cargada':
    case 'de_nuevo':
      return (
        <>
          {cuenta.ultima === 'no_coincide' && <p>La cuenta nueva no estaba a nombre del titular. Sigue la de antes.</p>}
          {esta === 'de_nuevo' ? (
            <ComoVa deNuevo />
          ) : (
            <>
              <p>
                <strong>
                  <span aria-hidden="true">✓ </span>Comprobada el {fechaCorta(cuenta.cuenta!.comprobada_en ?? '') ?? 'sin fecha'}
                </strong>
              </p>
              <h3>Cómo la ve quien compra</h3>
            </>
          )}
          <Datos filas={[filaDe(cuenta.cuenta!), ['A nombre de', c.nombre_legal ?? 'sin cargar']]} />
          {esta === 'cargada' && (
            <p>
              Se ve solo en un pedido que aceptaste. En <a className="titular-enlace" href={hashQuienVende(c.comercio_id)}>Datos de quien vende</a> dice «Cobra
              por acá», sin {cuenta.cuenta!.tipo === 'alias' ? 'el alias' : 'el número'}.
            </p>
          )}
          <div className="gestion-botones">
            <button type="button" className="datos-boton" onClick={() => empezar('cargar')}>
              Cambiar la cuenta
            </button>
            <button type="button" className="datos-boton" onClick={() => empezar('dejar')}>
              Dejar de cobrar por acá
            </button>
          </div>
        </>
      );
    case 'no_cobra':
      return (
        <>
          <h3>No estás cobrando por acá</h3>
          <p>Tu ficha sigue publicada. Los pedidos se pagan en efectivo.</p>
          <div className="gestion-botones">
            <button type="button" className="datos-boton" onClick={() => empezar('cargar')}>
              Cargar una cuenta
            </button>
            <a className="datos-enlace" href={MI_COMERCIO}>
              Ir a Mi comercio
            </a>
          </div>
        </>
      );
    case 'no_coincide':
      return (
        <>
          <h3>No la pudimos comprobar</h3>
          <p>La cuenta está a nombre de otra persona.</p>
          <p>Tiene que ser de quien es titular del comercio. Si cambió el titular, primero hay que comprobarlo.</p>
          <button type="button" className="datos-boton" onClick={() => empezar('cargar')}>
            Cargar otra cuenta
          </button>
        </>
      );
    default:
      return segundoPaso ? <Cargar c={c} alGuardar={() => alHecho('cargada')} /> : <SinSegundoPaso />;
  }
}

/** «No fui yo» cerró todas las sesiones: para seguir hay que ingresar de nuevo. */
function Frenado({ comercio, habiaOtra, alIngresar }: { comercio: string; habiaOtra: boolean; alIngresar: () => void }) {
  return (
    <>
      <TituloDePantalla nivel={2}>Frenamos el cambio</TituloDePantalla>
      <p>{comercio}</p>
      <p>
        {habiaOtra ? 'Tu cuenta de antes sigue siendo la que vale. ' : ''}La nueva no se mostró a nadie.
      </p>
      <p>
        <strong>Alguien pudo entrar a tu cuenta.</strong> Por eso cerramos todas tus sesiones, también esta.
      </p>
      <p>
        Al ingresar, cambiá tu contraseña en <a className="titular-enlace" href="#/mi/corregir">Corregir mis datos</a>. Después andá a{' '}
        <a className="titular-enlace" href="#/mi/segundo-paso">Segundo paso</a>, tocá «Cambié de teléfono» y sumá la cuenta de nuevo, aunque
        sea en el mismo teléfono: así dejan de servir la clave y los códigos de antes.
      </p>
      <button type="button" className="datos-boton gestion-principal" onClick={alIngresar}>
        Ingresar de nuevo
      </button>
    </>
  );
}

const HECHO: Record<Exclude<Hecho, 'frenada'>, string> = {
  cargada: '✓ Cargaste la cuenta.',
  quitada: '✓ Dejamos de mostrar tu cuenta.',
  como_estaba: '✓ Quedó todo como estaba.',
};

function Cobrar({ comercioId }: { comercioId: string }) {
  const lectura = useLectura(leerCobro, comercioId);
  const { refrescar } = useSesion();
  const [hecho, setHecho] = useState<Exclude<Hecho, 'frenada'> | null>(null);
  const [frenado, setFrenado] = useState<{ comercio: string; habiaOtra: boolean } | null>(null);
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (hecho !== null && lectura.estado === 'cargando') aviso.current?.focus();
  }, [hecho, lectura.estado]);

  // Sin sesión, `ConMiCuenta` la pide y después se vuelve a leer.
  const ingresar = () => {
    document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
    void refrescar().catch(() => lectura.reintentar());
  };
  if (frenado !== null) return <Frenado {...frenado} alIngresar={ingresar} />;

  const mio = lectura.datos?.mio ?? null;
  return (
    <SeccionDeLectura<Cobro>
      id={TITULO}
      titulo={mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      alVencerse={ingresar}
      espera="Cargando tu cuenta…"
      vacio="Este comercio no está entre los tuyos."
      estaVacia={(d) => d.mio === null}
      antes={
        <p ref={aviso} role="status" tabIndex={-1}>
          {hecho !== null && HECHO[hecho]}
        </p>
      }
      lleno={({ mio: c, cuenta, segundoPaso }) =>
        cuenta === null ? (
          <>
            <p>Primero hay que comprobar que sos titular. Después cargás tu cuenta para cobrar.</p>
            <p>
              <a className="datos-enlace" href={MI_COMERCIO}>
                Ver cómo va en Mi comercio
              </a>
            </p>
          </>
        ) : (
          <>
            {(c!.en_revision || c!.correccion_pedida) && (
              <p>Tus datos de quien vende están por comprobarse. La cuenta se mira después de eso.</p>
            )}
            <UnaCuenta
              c={c!}
              cuenta={cuenta}
              segundoPaso={segundoPaso}
              alEmpezar={() => setHecho(null)}
              alHecho={(h) => {
                if (h === 'frenada') setFrenado({ comercio: c!.titulo, habiaOtra: cuenta.cuenta !== null });
                else {
                  setHecho(h);
                  lectura.reintentar();
                }
              }}
            />
          </>
        )
      }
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

export default function PantallaCuentaCobro({ comercioId }: { comercioId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={MI_COMERCIO}>
          Mi comercio
        </a>
      </p>
      <TituloDePantalla>Mi cuenta para cobrar</TituloDePantalla>
      <ConMiCuenta para="Para ver tu cuenta para cobrar necesitás ingresar." volver={MI_COMERCIO}>
        <Cobrar comercioId={comercioId} />
      </ConMiCuenta>
    </div>
  );
}
