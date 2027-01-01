/**
 * Mi comercio · resumen (5.8, parte D): qué hay que atender y por dónde se entra
 * a cada cosa. Las cantidades son las de cada pantalla, sin el nombre de nadie.
 */
import { useSesion } from '../components/artefactos/SesionProvider';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { LoQueLeFalta } from '../components/ofertas/LoQueLeFalta';
import { ComoVaElReclamo } from '../components/titulares/ComoVaElReclamo';
import { ConMiCuenta } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { hashMiFicha, leerResumen, loQueHay, paraRevisar, type MiResumen } from '../lib/comercioPropio';
import { nombreDepartamento } from '../lib/departamentos';
import { hashHistorial } from '../lib/historialDeFicha';
import { hashDeComercio } from '../lib/navegacionIA';
import { LO_QUE_SE_DECIDIO, MI_COMERCIO, comoEsta, hashEsMio, hashMisDatos, hashPasar, hashQuienVende, type MiComercio } from '../lib/titulares';

const Fila = ({ hash, titulo, dato }: { hash: string; titulo: string; dato: string }) => (
  <li>
    <a className="gestion-fila" href={hash}>
      <strong>{titulo}</strong>
      <span>{dato}</span>
    </a>
  </li>
);

function SinComprobar({ c }: { c: MiComercio }) {
  return (
    <>
      <p>
        <strong>{comoEsta(c)}</strong>
      </p>
      {c.motivo !== null && <p className="titular-motivo">{c.motivo}</p>}
      {c.estado === 'reclamado' && <ComoVaElReclamo />}
      <p>Cuando se compruebe que es tuyo vas a poder leer los mensajes, publicar y cambiar la ficha.</p>
      <p>
        <a className="datos-enlace" href={c.estado === 'a_corregir' ? hashMisDatos(c.comercio_id) : c.estado === 'no_comprobado' ? hashEsMio(c.comercio_id) : MI_COMERCIO}>
          {c.estado === 'a_corregir' ? 'Corregir lo que te pidieron' : c.estado === 'no_comprobado' ? 'Reclamar de nuevo' : 'Ir a Mi comercio'}
        </a>
      </p>
    </>
  );
}

function Comprobado({ c, resumen: r }: { c: MiComercio; resumen: NonNullable<MiResumen['resumen']> }) {
  const id = c.comercio_id;
  const revisar = paraRevisar(r);
  const falta = c.falta_para_recibir_pedidos ?? [];
  const ficha = hashDeComercio(id);
  return (
    <>
      <p>
        {c.correccion_pedida || c.en_revision ? null : <span aria-hidden="true">✓ </span>}
        {comoEsta(c)}
        {r.cuenta_cobro === 'comprobada' && (
          <>
            {' · '}
            <span aria-hidden="true">✓ </span>Cobra por acá
          </>
        )}
      </p>
      {c.correccion_pedida && (
        <>
          {c.motivo !== null && <p className="titular-motivo">{c.motivo}</p>}
          <p>
            <a className="datos-enlace" href={hashMisDatos(id)}>
              Corregir lo que te pidieron
            </a>
          </p>
        </>
      )}
      {revisar.length > 0 && (
        <>
          <h3>Para revisar</h3>
          <ul>
            {revisar.map((f) => (
              <Fila key={f.titulo} {...f} />
            ))}
          </ul>
        </>
      )}
      <h3>Tu comercio</h3>
      <ul>
        {loQueHay(r).map((f) => (
          <Fila key={f.titulo} {...f} />
        ))}
      </ul>
      {falta.length > 0 && (
        <>
          <h3>{(c.falta_para_publicar ?? []).length === 0 ? 'Ya podés publicar. Para recibir pedidos falta' : 'Para vender falta'}</h3>
          <LoQueLeFalta falta={falta} comercioId={id} />
        </>
      )}
      <h3>Los datos y los permisos</h3>
      <ul>
        <Fila hash={hashMisDatos(id)} titulo="Mis datos de quien vende" dato="Nombre, CUIT, domicilio y correo" />
        <Fila hash={hashQuienVende(id)} titulo="Cómo lo ve quien compra" dato="Datos de quien vende" />
        <Fila hash={LO_QUE_SE_DECIDIO} titulo="Qué se decidió, y por qué" dato="Lo que miró la moderación" />
        <Fila hash={hashHistorial(id)} titulo="Historial de la ficha" dato="Qué cambió y cuándo" />
        <Fila hash={hashPasar(id)} titulo="Pasarlo a otra persona" dato="Cambia quién es titular" />
        <Fila hash={hashMiFicha(id)} titulo="Dejar de ser titular" dato="Está al final de la ficha" />
      </ul>
      {ficha !== null && (
        <p>
          <a className="datos-enlace" href={ficha}>
            Ver la ficha como la ven los vecinos
          </a>
        </p>
      )}
    </>
  );
}

function Resumen({ comercioId }: { comercioId: string }) {
  const lectura = useLectura(leerResumen, comercioId);
  const { refrescar } = useSesion();
  const mio = lectura.datos?.mio ?? null;
  return (
    <SeccionDeLectura<MiResumen>
      id="resumen-comercio"
      titulo={mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      alVencerse={() => void refrescar().catch(() => lectura.reintentar())}
      espera="Cargando tu comercio…"
      vacio="Este comercio no está entre los tuyos."
      estaVacia={(d) => d.mio === null}
      antes={mio === null ? undefined : <p className="datos-nota">{nombreDepartamento(mio.nodo_key) ?? mio.nodo_key}</p>}
      lleno={({ mio: c, resumen }) => (resumen === null ? <SinComprobar c={c!} /> : <Comprobado c={c!} resumen={resumen} />)}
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

export default function PantallaResumen({ comercioId }: { comercioId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={MI_COMERCIO}>
          Mis comercios
        </a>
      </p>
      <TituloDePantalla>Mi comercio</TituloDePantalla>
      <ConMiCuenta para="Para ver tu comercio necesitás ingresar." volver={MI_COMERCIO}>
        <Resumen comercioId={comercioId} />
      </ConMiCuenta>
    </div>
  );
}
