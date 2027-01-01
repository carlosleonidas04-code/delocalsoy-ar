/**
 * Mi comercio · ficha (5.8, parte D): cómo atiende, el teléfono y el WhatsApp, y
 * dejar de ser titular. Lo de la ficha se ve al guardarlo; el teléfono, solo si
 * el comercio quiere, y ponerlo o cambiarlo pide el código.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSesion } from '../components/artefactos/SesionProvider';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import '../components/ofertas/ofertas.css';
import { TextoLargo, UnaDeVarias, Varias } from '../components/ofertas/Preguntas';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { PedirCodigo } from '../components/titulares/PedirCodigo';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import {
  DONDE_MIRAR,
  PAGOS,
  RUEDAS,
  caminoDeDejar,
  caminoDeLaFicha,
  caminoDelContacto,
  conElCambio,
  escritaDe,
  hashResumen,
  leerMiFicha,
  loQueCambio,
  porQueNoLaFicha,
  telefonoALaVista,
  type Contacto,
  type FichaEscrita,
  type FichaGuardada,
  type MiFicha,
  type Pago,
} from '../lib/comercioPropio';
import { etiquetaHabilitacionVecino } from '../lib/comerciosVitrinaTexto';
import { fechaDelDato } from '../lib/fechas';
import { hashHistorial } from '../lib/historialDeFicha';
import { hashDeComercio } from '../lib/navegacionIA';
import { MI_COMERCIO, hashCuentaCobro, hashEsMio, hashPasar, hashQuienVende, mandar } from '../lib/titulares';
import { telefonoArgentino } from '@delocalsoy/contracts';

const TITULO = 'mi-ficha-comercio';
/** Al volver, el botón que se tocó ya no está: el foco va al nombre del comercio, que sigue a la vista. */
const alTitulo = () => document.getElementById(TITULO)?.focus();

type Paso = 'telefono' | 'sacar' | 'mostrar' | 'dejar';
type Fallo = { texto: string; vencida: boolean };

function CargarTelefono({ id, tenia, alGuardar, alVolver }: { id: string; tenia: boolean; alGuardar: (c: Contacto) => void; alVolver: () => void }) {
  const [valor, setValor] = useState('');
  const [mal, setMal] = useState(false);
  const [telefono, setTelefono] = useState<string | null>(null);
  if (telefono !== null) {
    return (
      <PedirCodigo<Contacto>
        boton={tenia ? 'Cambiar el teléfono' : 'Guardar el teléfono'}
        mandar={(codigo) => mandar('PUT', caminoDelContacto(id), { telefono, codigo })}
        alGuardar={alGuardar}
        alVolver={alVolver}
        porQue={porQueNoLaFicha}
        sinCodigos="cambiar el teléfono"
      >
        <p>
          <strong>{telefonoALaVista(telefono)}</strong>
        </p>
      </PedirCodigo>
    );
  }
  const seguir = (e: FormEvent) => {
    e.preventDefault();
    const limpio = telefonoArgentino(valor);
    setMal(limpio === null);
    if (limpio === null) document.getElementById('mi-ficha-telefono')?.focus();
    else setTelefono(limpio);
  };
  return (
    <form className="gestion-paso" onSubmit={seguir} noValidate>
      <p>Va a servir para que se arreglen con vos cuando haya pedidos. No se muestra, salvo que prendas tu WhatsApp.</p>
      <Campo id="mi-ficha-telefono" titulo="Teléfono" ayuda="Con la característica. Ej.: 264 456-7890." valor={valor} alCambiar={setValor} mal={mal} largo={30} completar="tel-national" teclado="numeric" />
      {mal && (
        <div className="gestion-falla" role="alert">
          <p>Revisá el número: son 10 cifras con la característica, sin el 0 ni el 15.</p>
        </div>
      )}
      <div className="gestion-botones">
        <button type="submit" className="datos-boton gestion-principal">
          Seguir
        </button>
        <button type="button" className="datos-boton" onClick={alVolver}>
          Volver
        </button>
      </div>
    </form>
  );
}

const PASOS: Record<Paso, string> = {
  telefono: 'El teléfono del comercio',
  sacar: '¿Borramos tu teléfono?',
  mostrar: '¿Mostramos tu WhatsApp?',
  dejar: '¿Dejás de ser titular?',
};

/** Lo que pide el código: reemplaza a la ficha mientras dura, y lo escrito en ella no se pierde. */
function ConCodigo({ paso, id, contacto, segundoPaso, alGuardar, alDejar, alVolver }: { paso: Paso; id: string; contacto: Contacto; segundoPaso: boolean; alGuardar: (c: Contacto) => void; alDejar: () => void; alVolver: () => void }) {
  const comun = { alVolver, porQue: porQueNoLaFicha };
  const camino = caminoDelContacto(id);
  return (
    <>
      <TituloDePantalla key={paso} nivel={2}>
        {PASOS[paso]}
      </TituloDePantalla>
      {!segundoPaso ? (
        <>
          <p>
            <strong>Primero activá el segundo paso.</strong> Es un código de tu teléfono: así nadie más puede cambiar el número al que te
            llaman ni sacarte el comercio.
          </p>
          <p>
            <a className="datos-enlace" href="#/mi/segundo-paso">
              Activar el segundo paso
            </a>
          </p>
          <button type="button" className="datos-boton" onClick={alVolver}>
            Volver
          </button>
        </>
      ) : paso === 'telefono' ? (
        <CargarTelefono id={id} tenia={contacto.telefono !== null} alGuardar={alGuardar} alVolver={alVolver} />
      ) : paso === 'sacar' ? (
        <PedirCodigo<Contacto> {...comun} boton="Sí, borrarlo" sinCodigos="borrar el teléfono" mandar={(codigo) => mandar('PUT', camino, { telefono: null, codigo })} alGuardar={alGuardar}>
          <p>Tu WhatsApp también deja de verse. Lo podés cargar de nuevo cuando quieras.</p>
        </PedirCodigo>
      ) : paso === 'mostrar' ? (
        <PedirCodigo<Contacto> {...comun} boton="Sí, mostrarlo" sinCodigos="mostrar tu WhatsApp" mandar={(codigo) => mandar('PUT', camino, { mostrar_whatsapp: true, codigo })} alGuardar={alGuardar}>
          <p>
            Lo ve cualquiera en «Datos de quien vende», que se abre desde tu ficha y desde tus ofertas. Lo sacás cuando quieras, sin código, y
            deja de verse en el momento.
          </p>
          {contacto.telefono !== null && (
            <p>
              <strong>{telefonoALaVista(contacto.telefono)}</strong>
            </p>
          )}
        </PedirCodigo>
      ) : (
        <PedirCodigo {...comun} boton="Sí, dejar de ser titular" sinCodigos="dejar el comercio" mandar={(codigo) => mandar('POST', caminoDeDejar(id), { codigo })} alGuardar={alDejar}>
          <p>No vas a poder leer los mensajes ni cambiar la ficha. Tu teléfono y tu cuenta para cobrar se borran, y tus ofertas dejan de verse.</p>
          <p>El comercio sigue publicado, sin titular.</p>
        </PedirCodigo>
      )}
    </>
  );
}

function Telefono({ id, contacto, alPaso, alApagar }: { id: string; contacto: Contacto; alPaso: (p: Paso) => void; alApagar: (c: Contacto) => void }) {
  const [apagando, setApagando] = useState(false);
  const [fallo, setFallo] = useState<Fallo | null>(null);
  const apagar = async () => {
    setFallo(null);
    setApagando(true);
    const r = await mandar<Contacto>('PUT', caminoDelContacto(id), { mostrar_whatsapp: false });
    setApagando(false);
    if (r.ok) alApagar(r.datos);
    else setFallo({ texto: porQueNoLaFicha(r), vencida: r.estado === 401 });
  };
  return (
    <section className="datos-seccion" aria-labelledby="mi-ficha-contacto">
      <h3 id="mi-ficha-contacto">Teléfono y WhatsApp</h3>
      {contacto.telefono === null ? (
        <p>No cargaste un teléfono. Hace falta para hacer envíos o mostrar tu WhatsApp.</p>
      ) : (
        <p>
          <strong>{telefonoALaVista(contacto.telefono)}</strong>.{' '}
          {contacto.mostrar_whatsapp ? (
            <>
              Tu WhatsApp se ve en <a href={hashQuienVende(id)}>Datos de quien vende</a>.
            </>
          ) : (
            'No lo ve nadie.'
          )}
        </p>
      )}
      <div className="gestion-botones">
        <button type="button" className="datos-boton" onClick={() => alPaso('telefono')}>
          {contacto.telefono === null ? 'Cargar un teléfono' : 'Cambiar el teléfono'}
        </button>
        {contacto.telefono !== null &&
          (contacto.mostrar_whatsapp ? (
            <button type="button" className="datos-boton" disabled={apagando} onClick={() => void apagar()}>
              Dejar de mostrar mi WhatsApp
            </button>
          ) : (
            <button type="button" className="datos-boton" onClick={() => alPaso('mostrar')}>
              Mostrar mi WhatsApp
            </button>
          ))}
        {contacto.telefono !== null && (
          <button type="button" className="datos-boton" onClick={() => alPaso('sacar')}>
            Borrar el teléfono
          </button>
        )}
      </div>
      <p className="datos-nota">Cargarlo, cambiarlo o mostrarlo pide el código de tu aplicación. Dejar de mostrarlo, no.</p>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </section>
  );
}

function Atiende({ id, guardada, escrita, alEscribir, alGuardar }: { id: string; guardada: FichaGuardada; escrita: FichaEscrita; alEscribir: (c: Partial<FichaEscrita>) => void; alGuardar: (f: FichaGuardada) => void }) {
  const [guardando, setGuardando] = useState(false);
  const [fallo, setFallo] = useState<(Fallo & { campo?: string }) | null>(null);
  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    const cambio = loQueCambio(guardada, escrita);
    if (cambio === null) {
      setFallo({ texto: 'No cambiaste nada todavía.', vencida: false });
      return;
    }
    setFallo(null);
    setGuardando(true);
    const r = await mandar('PATCH', caminoDeLaFicha(id), cambio);
    setGuardando(false);
    if (r.ok) {
      alGuardar(conElCambio(guardada, cambio));
      return;
    }
    const campo = r.codigo === undefined ? undefined : DONDE_MIRAR[r.codigo];
    setFallo({ texto: porQueNoLaFicha(r), vencida: r.estado === 401, campo });
  };
  const venta = [...(escrita.venta_directa ? ['venta_directa'] : []), ...(escrita.delivery ? ['delivery'] : [])];
  return (
    <section className="datos-seccion" aria-labelledby="mi-ficha-atiende">
      <h3 id="mi-ficha-atiende">Cómo atiende</h3>
      <p>Los vecinos lo leen como algo que cuenta el comercio.</p>
      <form className="gestion-paso" onSubmit={(e) => void guardar(e)} noValidate>
        <TextoLargo
          id="mi-ficha-descripcion"
          titulo="Qué hace el comercio"
          ayuda="No escribas nombres, teléfonos ni direcciones."
          mal={fallo?.campo === 'descripcion'}
          valor={escrita.descripcion}
          alCambiar={(descripcion) => alEscribir({ descripcion })}
          largo={2000}
        />
        <Campo id="mi-ficha-horario" titulo="Horario" ayuda="Ej.: lunes a sábado, 8 a 13 y 17 a 21." valor={escrita.horario} alCambiar={(horario) => alEscribir({ horario })} mal={fallo?.campo === 'horario'} largo={200} />
        <Varias
          id="mi-ficha-delivery"
          titulo="Venta"
          mal={fallo?.campo === 'delivery'}
          opciones={[['venta_directa', 'Vendo en el local'], ['delivery', 'Hago envíos']]}
          valores={venta}
          alCambiar={(v) => alEscribir({ venta_directa: v.includes('venta_directa'), delivery: v.includes('delivery') })}
        />
        <Varias id="mi-ficha-pagos" titulo="Formas de pago" mal={false} opciones={PAGOS} valores={escrita.pagos} alCambiar={(pagos) => alEscribir({ pagos: pagos as Pago[] })} />
        <UnaDeVarias id="mi-ficha-ruedas" titulo="¿Puede entrar una silla de ruedas?" mal={false} opciones={RUEDAS} valor={escrita.ruedas} alElegir={(v) => alEscribir({ ruedas: v as FichaEscrita['ruedas'] })} />
        <UnaDeVarias
          id="mi-ficha-local"
          titulo="¿Tenés local a la calle?"
          ayuda="Si decís que sí, el mapa muestra el punto de tu local. Si no, se ve solo tu lugar: así no se sabe dónde vivís."
          mal={false}
          opciones={[['si', 'Sí, tengo local a la calle'], ['no', 'No, vendo desde mi casa o sin local']]}
          valor={escrita.local}
          alElegir={(v) => alEscribir({ local: v as FichaEscrita['local'] })}
        />
        <p className="datos-nota">No hace falta explicar el cambio. El historial anota qué cambió y cuándo.</p>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar los cambios'}
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} texto={fallo.texto} vencida={fallo.vencida} alIngresar={() => setFallo(null)} />}
    </section>
  );
}

function Editar({ id, leida, alDejar }: { id: string; leida: { ficha: FichaGuardada | null; contacto: Contacto; segundoPaso: boolean }; alDejar: () => void }) {
  const [guardada, setGuardada] = useState(leida.ficha);
  const [escrita, setEscrita] = useState(() => (leida.ficha === null ? null : escritaDe(leida.ficha)));
  const [contacto, setContacto] = useState(leida.contacto);
  const [paso, setPaso] = useState<Paso | null>(null);
  const [hecho, setHecho] = useState('');
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (hecho !== '') aviso.current?.focus();
  }, [hecho]);
  const alPaso = (p: Paso) => {
    setHecho('');
    setPaso(p);
  };

  if (paso !== null) {
    return (
      <ConCodigo
        paso={paso}
        id={id}
        contacto={contacto}
        segundoPaso={leida.segundoPaso}
        alDejar={alDejar}
        alVolver={() => {
          setPaso(null);
          alTitulo();
        }}
        alGuardar={(c) => {
          setContacto(c);
          setPaso(null);
          setHecho(paso === 'sacar' ? '✓ Borramos tu teléfono.' : paso === 'mostrar' ? '✓ Tu WhatsApp ya se ve.' : '✓ Guardamos tu teléfono.');
        }}
      />
    );
  }
  const habilitacion = guardada?.habilitacion;
  const verFicha = hashDeComercio(id);
  return (
    <>
      <p ref={aviso} role="status" tabIndex={-1}>
        {hecho}
      </p>
      {guardada === null || escrita === null ? (
        <p>La ficha todavía no se ve: la está revisando la moderación. Cuando se publique la vas a poder cambiar.</p>
      ) : (
        <Atiende
          id={id}
          guardada={guardada}
          escrita={escrita}
          alEscribir={(c) => {
            setHecho('');
            setEscrita({ ...escrita, ...c });
          }}
          alGuardar={(f) => {
            setGuardada(f);
            setEscrita(escritaDe(f));
            setHecho('✓ Guardado. Ya lo ven los vecinos.');
          }}
        />
      )}
      <Telefono
        id={id}
        contacto={contacto}
        alPaso={alPaso}
        alApagar={(c) => {
          setContacto(c);
          setHecho('✓ Tu WhatsApp ya no se ve.');
        }}
      />
      {habilitacion !== undefined && (
        <section className="datos-seccion" aria-labelledby="mi-ficha-habilitacion">
          <h3 id="mi-ficha-habilitacion">Habilitación</h3>
          <p>
            {etiquetaHabilitacionVecino(habilitacion.estado ?? 'sin_dato')}
            {habilitacion.fecha_verificacion !== undefined && ` · al ${fechaDelDato(habilitacion.fecha_verificacion.slice(0, 10)) ?? 'día que figura en la fuente'}`}. La comprueba la
            moderación.
          </p>
        </section>
      )}
      <section className="datos-seccion" aria-labelledby="mi-ficha-mas">
        <h3 id="mi-ficha-mas">Más de tu ficha</h3>
        <p>
          <a className="datos-enlace" href={hashCuentaCobro(id)}>
            Mi cuenta para cobrar
          </a>
        </p>
        <p>
          <a className="datos-enlace" href={hashHistorial(id)}>
            Historial de la ficha
          </a>
        </p>
        {verFicha !== null && guardada !== null && (
          <p>
            <a className="datos-enlace" href={verFicha}>
              Ver la ficha como la ven los vecinos
            </a>
          </p>
        )}
        <p>
          <a className="datos-enlace" href={hashPasar(id)}>
            Pasarlo a otra persona
          </a>
        </p>
        <button type="button" className="datos-boton" onClick={() => alPaso('dejar')}>
          Dejar de ser titular
        </button>
      </section>
    </>
  );
}

const Dejado = () => (
  <>
    <TituloDePantalla nivel={2}>Ya no sos titular de este comercio</TituloDePantalla>
    <p>Borramos tu teléfono y tu cuenta para cobrar, y tus ofertas dejaron de verse. El comercio sigue publicado.</p>
    <p>
      <a className="datos-enlace" href="#mercado-proximidad">
        Ver los comercios
      </a>
    </p>
  </>
);

function Ficha({ comercioId }: { comercioId: string }) {
  const lectura = useLectura(leerMiFicha, comercioId);
  const { refrescar } = useSesion();
  const [dejado, setDejado] = useState(false);
  if (dejado) return <Dejado />;
  const mio = lectura.datos?.mio ?? null;
  return (
    <SeccionDeLectura<MiFicha>
      id={TITULO}
      titulo={mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      alVencerse={() => void refrescar().catch(() => lectura.reintentar())}
      espera="Cargando tu ficha…"
      vacio="Este comercio no está entre los tuyos."
      estaVacia={(d) => d.mio === null}
      lleno={({ ficha, contacto, segundoPaso }) =>
        contacto === null ? (
          <>
            <p>Primero hay que comprobar que sos titular. Después cambiás la ficha desde acá.</p>
            <p>
              <a className="datos-enlace" href={MI_COMERCIO}>
                Ver cómo va en Mi comercio
              </a>
            </p>
          </>
        ) : (
          <Editar id={comercioId} leida={{ ficha, contacto, segundoPaso }} alDejar={() => setDejado(true)} />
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

export default function PantallaMiFicha({ comercioId }: { comercioId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={hashResumen(comercioId)}>
          Mi comercio
        </a>
      </p>
      <TituloDePantalla>Mi ficha</TituloDePantalla>
      <ConMiCuenta para="Para cambiar tu ficha necesitás ingresar." volver={MI_COMERCIO}>
        <Ficha comercioId={comercioId} />
      </ConMiCuenta>
    </div>
  );
}
