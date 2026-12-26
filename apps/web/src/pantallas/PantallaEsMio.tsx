/**
 * Es mi comercio (5.7, parte C): reclamar un comercio con los cuatro datos que
 * ve quien compra. Que otra persona ya lo haya reclamado no lo impide ni se
 * dice: lo decide la moderación.
 */
import { useState, type FormEvent } from 'react';
import { ReclamoTitularSchema } from '@delocalsoy/contracts';
import '../components/datos/datos.css';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import '../components/gestion/gestion.css';
import { Campo, CamposDeQuienVende } from '../components/titulares/CamposDeQuienVende';
import { ComoVaElReclamo } from '../components/titulares/ComoVaElReclamo';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { DatosALaVista } from '../components/titulares/DatosALaVista';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { hashDeComercio } from '../lib/navegacionIA';
import {
  MI_COMERCIO,
  comoEsta,
  escritoDe,
  hashMisDatos,
  leerFicha,
  leerMisComercios,
  mandar,
  porQueNo,
  queRevisar,
  type FichaCorta,
  type MiComercio,
  type QueFalta,
} from '../lib/titulares';

type Metodo = 'expediente' | 'cuit';

function Formulario({ ficha, alEnviar }: { ficha: FichaCorta; alEnviar: (mismoCorreo: boolean) => void }) {
  const [metodo, setMetodo] = useState<Metodo | null>(null);
  const [expediente, setExpediente] = useState('');
  const [escrito, setEscrito] = useState(() => escritoDe());
  const [acepta, setAcepta] = useState(false); // nunca viene marcada (ADR-027)
  const [viendo, setViendo] = useState(false);
  const [falta, setFalta] = useState<QueFalta | null>(null);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [enviando, setEnviando] = useState(false);

  const revisar = (): { cuerpo: object } | QueFalta => {
    if (metodo === null) return { campo: 'metodo', texto: 'Elegí con qué lo comprobamos.' };
    if (metodo === 'expediente' && expediente.trim().length < 4) return { campo: 'expediente', texto: 'Escribí el número completo.' };
    const { data_fiscal_url: _despues, ...datos } = escrito;
    const cuerpo = {
      ...datos,
      metodo,
      ...(metodo === 'expediente' ? { expediente } : {}),
      declaracion_consentimiento: true,
    };
    const mal = queRevisar(ReclamoTitularSchema, cuerpo);
    if (mal !== null) return mal;
    return acepta ? { cuerpo } : { campo: 'acepta', texto: 'Marcá la casilla para poder enviarlo.' };
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setFallo(null);
    const r = revisar();
    if ('campo' in r) {
      setFalta(r);
      document.getElementById(`reclamo-${r.campo}`)?.focus();
      return;
    }
    setFalta(null);
    setEnviando(true);
    const respuesta = await mandar<{ correo_igual_al_de_la_cuenta: boolean }>(
      'POST',
      `/api/comercios/${encodeURIComponent(ficha.id)}/reclamos`,
      r.cuerpo,
    );
    setEnviando(false);
    if (respuesta.ok) alEnviar(respuesta.datos.correo_igual_al_de_la_cuenta);
    else setFallo({ texto: porQueNo(respuesta), vencida: respuesta.estado === 401 });
  };

  return (
    <>
      <form className="gestion-paso" onSubmit={(e) => void enviar(e)} noValidate>
        <p>
          Con el titular comprobado, este comercio pasa a ser tuyo acá: leés los mensajes de los vecinos, cuidás su ficha y
          podés preparar tu cuenta para cobrar. Las ofertas al instante y los pedidos llegan cuando se abra el mercado.
        </p>
        <fieldset aria-invalid={falta?.campo === 'metodo' || undefined}>
          <legend>¿Con qué lo comprobamos?</legend>
          {(
            [
              ['expediente', 'Número de expediente de la habilitación'],
              ['cuit', 'CUIT del comercio'],
            ] as const
          ).map(([clave, texto], i) => (
            <label key={clave} className="gestion-opcion">
              <input
                id={i === 0 ? 'reclamo-metodo' : undefined}
                type="radio"
                name="reclamo-metodo"
                checked={metodo === clave}
                onChange={() => setMetodo(clave)}
              />
              {texto}
            </label>
          ))}
        </fieldset>
        {metodo === 'expediente' && (
          <Campo
            id="reclamo-expediente"
            titulo="Número de expediente"
            ayuda="Sirve para comprobar que sos titular. El expediente no lo ve nadie: guardamos solo una huella."
            valor={expediente}
            alCambiar={setExpediente}
            mal={falta?.campo === 'expediente'}
            largo={60}
            sinCorregir
          />
        )}
        <h2>Lo que va a ver quien compre</h2>
        <p>
          Lo pide la ley, antes de cada compra. Se muestra en «Datos de quien vende», no en los listados. Se guarda mientras
          vendas y 3 años más.
        </p>
        <CamposDeQuienVende
          id="reclamo"
          escrito={escrito}
          alCambiar={(cambio) => setEscrito((antes) => ({ ...antes, ...cambio }))}
          mal={falta?.campo ?? null}
        />
        <p>
          <button type="button" className="datos-boton" aria-expanded={viendo} onClick={() => setViendo(!viendo)}>
            {viendo ? 'Ocultar cómo queda' : 'Ver cómo queda'}
          </button>
        </p>
        {viendo && (
          <DatosALaVista
            comercio={ficha.titulo}
            datos={{
              ...escrito,
              nombre_legal: escrito.nombre_legal || null,
              cuit: escrito.cuit || null,
              domicilio: escrito.domicilio || null,
              correo_atencion: escrito.correo_atencion || null,
            }}
          />
        )}
        <label className="gestion-opcion">
          <input id="reclamo-acepta" type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} />
          Soy titular de este comercio y acepto que comprueben estos datos.
        </label>
        {falta !== null && (
          <div className="gestion-falla" role="alert">
            <p>{falta.texto}</p>
          </div>
        )}
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar el reclamo'}
          </button>
          <a className="datos-enlace" href={hashDeComercio(ficha.id) ?? '#mas'}>
            Cancelar
          </a>
        </div>
        <p className="datos-nota">Si alguien más ya lo reclamó, lo va a decidir la moderación.</p>
      </form>
      {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
      {fallo !== null && <NoSeGuardo {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

const IrAMiComercio = () => (
  <p>
    <a className="datos-enlace" href={MI_COMERCIO}>
      Ir a Mi comercio
    </a>
  </p>
);

/** Sin el segundo paso activo la moderación no puede confirmar: conviene saberlo ahora. */
const FaltaElSegundoPaso = () => (
  <p>
    <strong>Mientras tanto, <a href="#/mi/segundo-paso">activá el segundo paso para entrar</a>.</strong> Sin eso no se puede
    confirmar al titular.
  </p>
);

function YaReclamado({ mio, segundoPaso }: { mio: MiComercio; segundoPaso: boolean }) {
  return (
    <>
      <p>
        <strong>{comoEsta(mio)}</strong>
      </p>
      {mio.estado === 'reclamado' && (
        <>
          <ComoVaElReclamo />
          {!segundoPaso && <FaltaElSegundoPaso />}
        </>
      )}
      {(mio.estado === 'comprobado' || mio.estado === 'a_corregir') && (
        <p>
          <a className="datos-enlace" href={hashMisDatos(mio.comercio_id)}>
            {mio.correccion_pedida ? 'Corregir lo que te pidieron' : 'Ver mis datos de quien vende'}
          </a>
        </p>
      )}
      <IrAMiComercio />
    </>
  );
}

function Reclamo({ comercioId }: { comercioId: string }) {
  const ficha = useLectura(leerFicha, comercioId);
  const mios = useLectura(leerMisComercios, comercioId);
  const [enviado, setEnviado] = useState<{ mismoCorreo: boolean } | null>(null);
  const cual = [ficha, mios].find((l) => l.estado === 'falla');
  if (cual?.falla) {
    return cual.falla.codigo === '404' ? (
      <p>No encontramos este comercio. Puede que ya no esté publicado.</p>
    ) : (
      <FallaEnPalabras
        causa={cual.falla.causa}
        detalle={{ camino: cual.falla.camino, codigo: cual.falla.codigo }}
        onReintentar={() => {
          ficha.reintentar();
          mios.reintentar();
        }}
      />
    );
  }
  if (ficha.datos === null || mios.datos === null) {
    return (
      <Esperando
        texto="Cargando el comercio…"
        onReintentar={() => {
          ficha.reintentar();
          mios.reintentar();
        }}
      />
    );
  }
  const segundoPaso = mios.datos.segundo_paso_activo;
  if (enviado !== null) {
    return (
      <>
        <TituloDePantalla nivel={2}>Reclamo enviado</TituloDePantalla>
        <p>{ficha.datos.titulo}</p>
        <ComoVaElReclamo enviado={new Date().toISOString()} />
        <p>No hay un plazo fijo. Vas a ver la respuesta, con el motivo, en Mi comercio.</p>
        {!segundoPaso && <FaltaElSegundoPaso />}
        {enviado.mismoCorreo && (
          <p className="datos-nota">
            El correo de atención es el mismo con el que entrás. Lo va a ver quien compre: si preferís otro, lo podés
            cambiar cuando se compruebe al titular.
          </p>
        )}
        <IrAMiComercio />
      </>
    );
  }
  const mio = mios.datos.data.find((c) => c.comercio_id === comercioId);
  return (
    <>
      <p>{ficha.datos.titulo}</p>
      {mio !== undefined && mio.estado !== 'no_comprobado' ? (
        <YaReclamado mio={mio} segundoPaso={segundoPaso} />
      ) : (
        <Formulario ficha={ficha.datos} alEnviar={(mismoCorreo) => setEnviado({ mismoCorreo })} />
      )}
    </>
  );
}

export default function PantallaEsMio({ comercioId }: { comercioId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={hashDeComercio(comercioId) ?? '#mas'}>
          Al comercio
        </a>
      </p>
      <TituloDePantalla>Es mi comercio</TituloDePantalla>
      <ConMiCuenta
        para="Para reclamar un comercio necesitás ingresar con tu cuenta."
        volver={hashDeComercio(comercioId) ?? '#mas'}
        visitante="Entraste como visitante, y esa cuenta solo puede mirar. Para reclamar un comercio necesitás una cuenta propia."
      >
        <Reclamo comercioId={comercioId} />
      </ConMiCuenta>
    </div>
  );
}
