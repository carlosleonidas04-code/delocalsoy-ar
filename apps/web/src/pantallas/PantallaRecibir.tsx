/**
 * Recibir un comercio (5.7, parte E; D-MA-32): quien lo recibe entra con su
 * propia cuenta, pone el código, ve qué recibe y manda los cuatro datos que ve
 * quien compra. Lo comprueba la moderación, igual que a cualquier titular.
 */
import { useState, type FormEvent } from 'react';
import { RecibirComercioSchema } from '@delocalsoy/contracts';
import '../components/datos/datos.css';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { Campo, CamposDeQuienVende } from '../components/titulares/CamposDeQuienVende';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { porQueNoElPase, revisarPase, type LoQueRecibis } from '../lib/pases';
import { MI_COMERCIO, escritoDe, lugarDe, mandar, queRevisar, type Escrito, type Fallo, type QueFalta } from '../lib/titulares';

interface NoSalio {
  texto: string;
  vencida: boolean;
}
const noSalio = (r: Fallo): NoSalio => ({ texto: porQueNoElPase(r), vencida: r.estado === 401 });

function PonerElCodigo({ codigo, alCambiar, alSeguir }: { codigo: string; alCambiar: (v: string) => void; alSeguir: (c: LoQueRecibis) => void }) {
  const [mal, setMal] = useState<string | null>(null);
  const [fallo, setFallo] = useState<NoSalio | null>(null);
  const [mirando, setMirando] = useState(false);
  const seguir = async (e: FormEvent) => {
    e.preventDefault();
    setFallo(null);
    const error = revisarPase(codigo);
    setMal(error);
    if (error !== null) {
      document.getElementById('recibir-codigo')?.focus();
      return;
    }
    setMirando(true);
    const r = await mandar<LoQueRecibis>('POST', '/api/comercios/reclamos/ver-codigo', { codigo });
    setMirando(false);
    if (r.ok) alSeguir(r.datos);
    else setFallo(noSalio(r));
  };
  return (
    <>
      <form className="gestion-paso" onSubmit={(e) => void seguir(e)} noValidate>
        <p>Para quien recibe un comercio que le pasan.</p>
        <Campo
          id="recibir-codigo"
          titulo="Código que te pasó quien es titular"
          ayuda="Empieza con PC. Vale 7 días y para una sola persona."
          valor={codigo}
          alCambiar={alCambiar}
          mal={mal !== null}
          largo={20}
          sinCorregir
        />
        {mal !== null && (
          <div className="gestion-falla" role="alert">
            <p>{mal}</p>
          </div>
        )}
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" disabled={mirando}>
            {mirando ? 'Un momento…' : 'Seguir'}
          </button>
        </div>
        <p className="datos-nota">Entrás con tu propia cuenta. Nadie tiene que darte su clave.</p>
      </form>
      {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function LoQueSeRecibe({
  codigo,
  comercio,
  escrito,
  alEscribir,
  alMandar,
  alVolver,
}: {
  codigo: string;
  comercio: LoQueRecibis;
  escrito: Escrito;
  alEscribir: (cambio: Partial<Escrito>) => void;
  alMandar: () => void;
  alVolver: () => void;
}) {
  const [acepta, setAcepta] = useState(false); // nunca viene marcada (ADR-027)
  const [falta, setFalta] = useState<QueFalta | null>(null);
  const [fallo, setFallo] = useState<NoSalio | null>(null);
  const [mandando, setMandando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setFallo(null);
    const { data_fiscal_url: _despues, ...datos } = escrito;
    const cuerpo = { ...datos, codigo, declaracion_consentimiento: true };
    const mal = queRevisar(RecibirComercioSchema, cuerpo) ?? (acepta ? null : { campo: 'acepta' as const, texto: 'Marcá la casilla para poder mandarlo.' });
    setFalta(mal);
    if (mal !== null) {
      document.getElementById(`recibir-${mal.campo}`)?.focus();
      return;
    }
    setMandando(true);
    const r = await mandar('POST', '/api/comercios/reclamos/con-codigo', cuerpo);
    setMandando(false);
    if (r.ok) alMandar();
    else setFallo(noSalio(r));
  };
  const conSegundoPaso = comercio.segundo_paso_activo;
  return (
    <>
      <TituloDePantalla key="recibis" nivel={2}>
        {comercio.comercio}
      </TituloDePantalla>
      <p>{lugarDe(comercio.nodo_key, comercio.lugar)}. Te lo pasa quien es titular hoy.</p>
      <h3>Qué recibís</h3>
      <ul>
        <li>La ficha, las ofertas y el historial.</li>
        <li>Los pedidos nuevos, cuando se compruebe que sos titular.</li>
      </ul>
      <h3>Qué no pasa a vos</h3>
      <ul>
        <li>La cuenta para cobrar y el equipo de antes: cargás los tuyos.</li>
        <li>Los mensajes y los pedidos de antes.</li>
        <li>«Salió como decía» empieza de cero. El historial dice desde cuándo cambió.</li>
      </ul>
      {!conSegundoPaso ? (
        <>
          <p>
            <strong>Falta activar el segundo paso para entrar.</strong> Sin eso no se puede comprobar que sos titular. Activalo en Mi
            cuenta y volvé a poner el código: sigue sirviendo.
          </p>
          <div className="gestion-botones">
            <a className="datos-enlace" href="#/mi">
              Ir a Mi cuenta
            </a>
            <button type="button" className="datos-boton" onClick={alVolver}>
              Volver
            </button>
          </div>
        </>
      ) : (
        <>
          <form className="gestion-paso" onSubmit={(e) => void enviar(e)} noValidate>
            <h3>Lo que va a ver quien compre</h3>
            <p>
              Lo pide la ley, antes de cada compra. Se muestra en «Datos de quien vende», no en los listados. Se guarda mientras
              vendas y 3 años más.
            </p>
            <CamposDeQuienVende id="recibir" escrito={escrito} alCambiar={alEscribir} mal={falta?.campo ?? null} />
            <p>
              Segundo paso: activado <span aria-hidden="true">✓</span>
            </p>
            <label className="gestion-opcion">
              <input id="recibir-acepta" type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} />
              Voy a ser titular de este comercio y acepto que lo comprueben.
            </label>
            {falta !== null && (
              <div className="gestion-falla" role="alert">
                <p>{falta.texto}</p>
              </div>
            )}
            <p>Desde que lo mandás, el comercio no recibe pedidos nuevos hasta que se compruebe.</p>
            <div className="gestion-botones">
              <button type="submit" className="datos-boton gestion-principal" disabled={mandando}>
                {mandando ? 'Mandando…' : 'Mandar para comprobar'}
              </button>
              <a className="datos-enlace" href={MI_COMERCIO}>
                No, gracias
              </a>
            </div>
          </form>
          {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
          {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
          <button type="button" className="datos-boton" disabled={mandando} onClick={alVolver}>
            Poner otro código
          </button>
        </>
      )}
    </>
  );
}

function Recibir() {
  const [codigo, setCodigo] = useState('');
  const [comercio, setComercio] = useState<LoQueRecibis | null>(null);
  // Acá y no en el paso: si el código venció, poner otro no borra lo escrito.
  const [escrito, setEscrito] = useState(() => escritoDe());
  const [mandado, setMandado] = useState(false);
  if (comercio === null) return <PonerElCodigo codigo={codigo} alCambiar={setCodigo} alSeguir={setComercio} />;
  if (!mandado) {
    return (
      <LoQueSeRecibe
        codigo={codigo}
        comercio={comercio}
        escrito={escrito}
        alEscribir={(cambio) => setEscrito((antes) => ({ ...antes, ...cambio }))}
        alMandar={() => setMandado(true)}
        alVolver={() => {
          setComercio(null);
          document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
        }}
      />
    );
  }
  return (
    <>
      <TituloDePantalla key="mandado" nivel={2}>
        Listo, lo mandaste
      </TituloDePantalla>
      <p>
        {comercio.comercio} · {lugarDe(comercio.nodo_key, comercio.lugar)}
      </p>
      <p>
        Lo comprueba una persona de la moderación, igual que a cualquier titular. No hay un plazo fijo: vas a ver la respuesta en Mi
        comercio.
      </p>
      <p>Hasta entonces la ficha se ve, sin recibir pedidos nuevos. Quien te lo pasó termina lo que estaba en marcha.</p>
      <p>
        <a className="datos-enlace" href={MI_COMERCIO}>
          Ir a Mi comercio
        </a>
      </p>
    </>
  );
}

export default function PantallaRecibir() {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={MI_COMERCIO}>
          Mi comercio
        </a>
      </p>
      <TituloDePantalla>Recibir un comercio</TituloDePantalla>
      <ConMiCuenta
        para="Para recibir un comercio necesitás ingresar con tu cuenta."
        volver={MI_COMERCIO}
        visitante="Entraste como visitante, y esa cuenta solo puede mirar. Para recibir un comercio necesitás una cuenta propia."
      >
        <Recibir />
      </ConMiCuenta>
    </div>
  );
}
