/**
 * Mis datos de quien vende (5.7, parte C): el titular comprobado corrige lo que
 * ve quien compra, y quien reclamó corrige lo que le pidió la moderación. El
 * domicilio, el correo y la Data Fiscal cambian en el momento; con otro nombre
 * o CUIT se comprueba de nuevo y, mientras tanto, no vende.
 */
import { useState, type FormEvent } from 'react';
import { CorreccionReclamoSchema, DatosLegalesSchema } from '@delocalsoy/contracts';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { Campo, CamposDeQuienVende, type GrupoDeCampos } from '../components/titulares/CamposDeQuienVende';
import { ComoVaElReclamo } from '../components/titulares/ComoVaElReclamo';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { DatosALaVista } from '../components/titulares/DatosALaVista';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import {
  MI_COMERCIO,
  escritoDe,
  hashEsMio,
  hashQuienVende,
  leerMisComercios,
  mandar,
  porQueNo,
  queRevisar,
  type Escrito,
  type MiComercio,
  type MisComercios,
  type QueFalta,
} from '../lib/titulares';

const TITULO = 'mis-datos-comercio';

type Que = 'contacto' | 'persona' | 'corregir';

const estaCompleto = (c: MiComercio): boolean =>
  [c.nombre_legal, c.cuit, c.domicilio, c.correo_atencion].every((dato) => dato !== null && dato !== '');

const GRUPOS: Record<Que, readonly GrupoDeCampos[]> = {
  contacto: ['contacto'],
  persona: ['persona'],
  corregir: ['persona', 'contacto'],
};

/** Solo lo que se muestra en ese formulario: lo demás no se toca. */
function cuerpoDe(que: Que, e: Escrito): Record<string, unknown> {
  const { nombre_legal, cuit, domicilio, domicilio_es_para_reclamos, correo_atencion, data_fiscal_url } = e;
  return {
    ...(que === 'contacto' ? {} : { nombre_legal, cuit }),
    ...(que === 'persona'
      ? {}
      : {
          domicilio,
          domicilio_es_para_reclamos,
          correo_atencion,
          data_fiscal_url: data_fiscal_url.trim() === '' ? null : data_fiscal_url,
        }),
  };
}

function Formulario({
  c,
  que,
  alGuardar,
  alVolver,
}: {
  c: MiComercio;
  que: Que;
  alGuardar: (r: { por_revisar: boolean; mismoCorreo: boolean }) => void;
  alVolver?: () => void;
}) {
  const [escrito, setEscrito] = useState(() => escritoDe(c));
  const [expediente, setExpediente] = useState('');
  const [falta, setFalta] = useState<QueFalta | null>(null);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const esReclamo = c.estado === 'a_corregir';

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    setFallo(null);
    const cuerpo = {
      ...cuerpoDe(que, escrito),
      ...(esReclamo && expediente.trim() !== '' ? { expediente } : {}),
    };
    const mal = queRevisar(esReclamo ? CorreccionReclamoSchema : DatosLegalesSchema, cuerpo);
    setFalta(mal);
    if (mal !== null) {
      document.getElementById(`mis-datos-${mal.campo}`)?.focus();
      return;
    }
    setGuardando(true);
    const r = await mandar<{ por_revisar?: boolean; correo_igual_al_de_la_cuenta: boolean }>(
      'PATCH',
      `/api/comercios/${encodeURIComponent(c.comercio_id)}/${esReclamo ? 'reclamos/mio' : 'datos-legales'}`,
      cuerpo,
    );
    setGuardando(false);
    if (r.ok) alGuardar({ por_revisar: esReclamo || r.datos.por_revisar === true, mismoCorreo: r.datos.correo_igual_al_de_la_cuenta });
    else setFallo({ texto: porQueNo(r), vencida: r.estado === 401 });
  };

  return (
    <>
      <form className="gestion-paso" onSubmit={(e) => void guardar(e)} noValidate>
        <CamposDeQuienVende
          id="mis-datos"
          escrito={escrito}
          alCambiar={(cambio) => setEscrito((antes) => ({ ...antes, ...cambio }))}
          mal={falta?.campo ?? null}
          grupos={GRUPOS[que]}
          conDataFiscal={que !== 'persona'}
        />
        {esReclamo && (
          <Campo
            id="mis-datos-expediente"
            titulo="Número de expediente de la habilitación (opcional)"
            ayuda="Escribilo si te lo pidieron o si el que mandaste estaba mal. No lo ve nadie: guardamos solo una huella."
            valor={expediente}
            alCambiar={setExpediente}
            mal={falta?.campo === 'expediente'}
            largo={60}
            sinCorregir
          />
        )}
        {que === 'contacto' && (
          <p className="datos-nota">Cambia en el momento. La copia de un pedido ya confirmado guarda los datos de ese día.</p>
        )}
        {falta !== null && (
          <div className="gestion-falla" role="alert">
            <p>{falta.texto}</p>
          </div>
        )}
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" disabled={guardando}>
            {guardando ? 'Guardando…' : que === 'contacto' ? 'Guardar' : 'Mandar a comprobar'}
          </button>
          {alVolver !== undefined && (
            <button type="button" className="datos-boton" onClick={alVolver}>
              Volver
            </button>
          )}
        </div>
      </form>
      {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
      {fallo !== null && <NoSeGuardo {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

const Guardan = () => (
  <p className="datos-nota">Se guardan mientras vendas y 3 años más, por si alguien reclama. Después se borran solos.</p>
);

/** Al volver, el botón que se tocó ya no está: el foco va al nombre del comercio, que sigue a la vista. */
const alTitulo = () => document.getElementById(TITULO)?.focus();

function UnComercio({ c, alCambiar }: { c: MiComercio; alCambiar: () => void }) {
  const [que, setQue] = useState<'contacto' | 'persona' | null>(null);
  const [listo, setListo] = useState<{ por_revisar: boolean; mismoCorreo: boolean } | null>(null);

  if (listo !== null) {
    return (
      <>
        {/* Con otra clave que el del formulario: si React lo reusa, el foco no llega. */}
        <TituloDePantalla key="listo" nivel={2}>Listo</TituloDePantalla>
        <p>{c.titulo}</p>
        {listo.por_revisar ? (
          <>
            <p>✓ Lo mandaste a comprobar.</p>
            <p>Hasta que se compruebe no publicás ni recibís pedidos nuevos. La respuesta queda en Mi comercio.</p>
          </>
        ) : (
          <p>✓ Guardado. Ya se ve así.</p>
        )}
        {listo.mismoCorreo && (
          <p className="datos-nota">El correo de atención es el mismo con el que entrás. Lo ve quien compra.</p>
        )}
        <div className="gestion-botones">
          <button
            type="button"
            className="datos-boton"
            onClick={() => {
              setListo(null);
              setQue(null);
              alTitulo();
              alCambiar();
            }}
          >
            Ver mis datos
          </button>
          <a className="datos-enlace" href={MI_COMERCIO}>
            Ir a Mi comercio
          </a>
        </div>
      </>
    );
  }

  if (c.estado === 'no_comprobado') {
    return (
      <>
        <p>El reclamo de este comercio no se pudo confirmar.</p>
        <p>
          <a className="datos-enlace" href={hashEsMio(c.comercio_id)}>
            Reclamar de nuevo
          </a>
        </p>
      </>
    );
  }
  if (c.estado === 'reclamado') {
    return (
      <>
        <p>La moderación está revisando estos datos. Mientras tanto no se cambian: si algo está mal, te lo va a pedir.</p>
        <ComoVaElReclamo />
        <DatosALaVista datos={c} />
      </>
    );
  }

  const completo = estaCompleto(c);
  if (c.correccion_pedida || !completo) {
    return (
      <>
        <h3>{c.correccion_pedida ? 'Qué tenés que corregir' : 'Faltan datos'}</h3>
        {c.motivo !== null && <p className="titular-motivo">{c.motivo}</p>}
        <p>Al mandarlos se comprueban de nuevo. Hasta entonces no publicás ni recibís pedidos.</p>
        <Formulario c={c} que="corregir" alGuardar={setListo} />
        <Guardan />
      </>
    );
  }
  if (que !== null) {
    return (
      <>
        <TituloDePantalla key={que} nivel={2}>{que === 'contacto' ? 'Corregir mis datos' : 'Cambiar el nombre o el CUIT'}</TituloDePantalla>
        <p>{c.titulo}</p>
        {que === 'persona' && (
          <>
            <p>Lo comprobamos de nuevo, igual que la primera vez.</p>
            <p>Mientras tanto no publicás ni recibís pedidos nuevos, y tu cuenta para cobrar también se comprueba de nuevo.</p>
          </>
        )}
        <Formulario
          c={c}
          que={que}
          alGuardar={setListo}
          alVolver={() => {
            setQue(null);
            alTitulo();
          }}
        />
      </>
    );
  }
  return (
    <>
      {c.en_revision && <p>Tus datos nuevos están en revisión. Hasta que se comprueben no publicás ni recibís pedidos nuevos.</p>}
      <h3>Lo que ve quien compra</h3>
      <DatosALaVista datos={c} />
      <dl className="titular-datos">
        <div>
          <dt>Data Fiscal</dt>
          <dd>{c.data_fiscal_url ?? 'sin cargar'}</dd>
        </div>
      </dl>
      <p>Lo ve antes de confirmar, en «Datos de quien vende». No sale en los listados ni en los buscadores.</p>
      <p>
        <a className="datos-enlace" href={hashQuienVende(c.comercio_id)}>
          Ver cómo lo ve quien compra
        </a>
      </p>
      <h3>Cambiar</h3>
      <div className="gestion-botones">
        <button type="button" className="datos-boton" onClick={() => setQue('contacto')}>
          Corregir el domicilio, el correo o la Data Fiscal
        </button>
        <button type="button" className="datos-boton" onClick={() => setQue('persona')}>
          Cambiar el nombre o el CUIT
        </button>
      </div>
      <p>Si el comercio pasa a otra persona, no lo cambies acá: esa persona tiene que reclamarlo con su cuenta.</p>
      <Guardan />
    </>
  );
}

function MisDatos({ comercioId }: { comercioId: string }) {
  const lectura = useLectura(leerMisComercios, comercioId);
  const mio = lectura.datos?.data.find((c) => c.comercio_id === comercioId);
  return (
    <SeccionDeLectura<MisComercios>
      id={TITULO}
      titulo={mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      espera="Cargando tus datos…"
      vacio="Este comercio no está entre los tuyos."
      estaVacia={() => mio === undefined}
      lleno={() => <UnComercio key={mio!.estado} c={mio!} alCambiar={lectura.reintentar} />}
    >
      {lectura.estado === 'listo' && mio === undefined && (
        <p>
          <a className="datos-enlace" href={hashEsMio(comercioId)}>
            Es mi comercio
          </a>
        </p>
      )}
    </SeccionDeLectura>
  );
}

export default function PantallaMisDatos({ comercioId }: { comercioId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={MI_COMERCIO}>
          Mi comercio
        </a>
      </p>
      <TituloDePantalla>Mis datos de quien vende</TituloDePantalla>
      <ConMiCuenta para="Para ver tus datos necesitás ingresar con tu cuenta." volver={MI_COMERCIO}>
        <MisDatos comercioId={comercioId} />
      </ConMiCuenta>
    </div>
  );
}
