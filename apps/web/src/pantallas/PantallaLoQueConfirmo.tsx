/**
 * Lo que confirma un referente (WP-3.9, `#/mi/confirmo`): une su cuenta con un
 * código y dice si conoce a cada organización de su lugar. Que no la conoce no se publica.
 */
import { useState, type FormEvent } from 'react';
import '../components/datos/datos.css';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import '../components/gestion/gestion.css';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { hashDeExpediente } from '../lib/lugarElegido';
import * as R from '../lib/referentes';
import { mandar } from '../lib/titulares';

const leer = () => R.leerLoMio();
type NoSalio = { texto: string; vencida: boolean } | null;
const alTitulo = () => document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();

export function UnirMiCuenta({ alUnir }: { alUnir: () => void }) {
  const [codigo, setCodigo] = useState('');
  const [fallo, setFallo] = useState<NoSalio>(null);
  const [mandando, setMandando] = useState(false);
  const unir = async (e: FormEvent) => {
    e.preventDefault();
    const falta = R.faltaEnCodigo(codigo);
    setFallo(falta === null ? null : { texto: falta, vencida: false });
    if (falta !== null || mandando) return;
    setMandando(true);
    const r = await mandar('POST', R.RUTA_DE_UNIR, { codigo });
    setMandando(false);
    if (r.ok) alUnir();
    else setFallo({ texto: R.porQueNo(r, 'unir'), vencida: r.estado === 401 });
  };
  return (
    <>
      <form className="gestion-paso" noValidate onSubmit={(e) => void unir(e)}>
        <p>Tu cuenta todavía no es de un referente. Si te ratificaron, la administración te pasa un código.</p>
        <Campo id="unir-codigo" titulo="Código que te pasaron" ayuda="Empieza con RF. Sirve una sola vez." valor={codigo} alCambiar={setCodigo} mal={false} largo={30} sinCorregir />
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={mandando}>
            {mandando ? 'Un momento…' : 'Unir mi cuenta'}
          </button>
        </div>
        <p className="datos-nota">Afuera se ve tu alias. Nunca tu nombre ni tu cuenta.</p>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function Contestar({ id, nombre, alGuardar }: { id: string; nombre: string; alGuardar: () => void }) {
  const [porQue, setPorQue] = useState(false);
  const [volvio, setVolvio] = useState(false);
  const [mandando, setMandando] = useState(false);
  const [fallo, setFallo] = useState<NoSalio>(null);
  const contestar = async (respuesta: R.ReferenteRespuesta) => {
    if (mandando) return;
    setFallo(null);
    setMandando(true);
    const r = await mandar('PUT', R.rutaDeRespuesta(id), { respuesta });
    setMandando(false);
    if (r.ok) alGuardar();
    else setFallo({ texto: R.porQueNo(r, 'contestar'), vencida: r.estado === 401 });
  };
  return (
    <>
      <div className="gestion-botones" role="group" aria-label={porQue ? `Por qué no podés confirmar ${nombre}` : `Tu respuesta sobre ${nombre}`}>
        {porQue ? (
          <>
            {R.POR_QUE_NO.map(([clave, texto], i) => (
              <button key={clave} type="button" className="datos-boton" autoFocus={i === 0} aria-disabled={mandando} onClick={() => void contestar(clave)}>
                {texto}
              </button>
            ))}
            <button
              type="button"
              className="datos-boton"
              onClick={() => {
                setVolvio(true);
                setPorQue(false);
              }}
            >
              Volver
            </button>
          </>
        ) : (
          <>
            <button type="button" className="datos-boton gestion-principal" aria-disabled={mandando} onClick={() => void contestar('confirma')}>
              {mandando ? 'Un momento…' : 'Sí, lo confirmo'}
            </button>
            <button type="button" className="datos-boton" autoFocus={volvio} onClick={() => setPorQue(true)}>
              No puedo confirmarlo
            </button>
          </>
        )}
      </div>
      {porQue && <p className="datos-nota">No se le muestra a nadie. La puede contestar otro referente.</p>}
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function Corregir({ id, nombre, alGuardar }: { id: string; nombre: string; alGuardar: () => void }) {
  const [mandando, setMandando] = useState(false);
  const [fallo, setFallo] = useState<NoSalio>(null);
  const corregir = async () => {
    if (mandando) return;
    setFallo(null);
    setMandando(true);
    const r = await mandar('DELETE', R.rutaDeRespuesta(id));
    setMandando(false);
    if (r.ok) alGuardar();
    else setFallo({ texto: R.porQueNo(r, 'contestar'), vencida: r.estado === 401 });
  };
  return (
    <>
      <button type="button" className="datos-boton" aria-label={`Corregir lo de ${nombre}`} aria-disabled={mandando} onClick={() => void corregir()}>
        {mandando ? 'Un momento…' : 'Corregir'}
      </button>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

export function LoQueMeToca({ datos, ver, alGuardar }: { datos: R.LoQueConfirmo; ver: 'faltan' | 'contestadas'; alGuardar: (aviso: string) => void }) {
  if (ver === 'faltan') {
    if (datos.por_contestar.length === 0) return <p>No hay nada acá.</p>;
    return (
      <>
        <ul>
          {datos.por_contestar.map((o) => (
            <li key={o.id}>
              <p className="datos-nota">Falta contestar</p>
              <h3>¿Conocés a esta organización?</h3>
              <p>
                <strong>{o.nombre}</strong> · {o.lugar.nombre}
              </p>
              <p>{R.quienEs(o)}</p>
              <Contestar id={o.id} nombre={o.nombre} alGuardar={() => alGuardar(`✓ Listo. Tu respuesta sobre ${o.nombre} está en «Contestados».`)} />
            </li>
          ))}
        </ul>
        {datos.esperan > datos.por_contestar.length && (
          <p>Hay {datos.esperan} en total. Las demás aparecen a medida que contestás.</p>
        )}
      </>
    );
  }
  if (datos.contestadas.length === 0) return <p>No hay nada acá.</p>;
  return (
    <ul>
      {datos.contestadas.map((o) => (
        <li key={o.id}>
          <p className="datos-nota">
            {R.CONTESTASTE[o.respuesta]} · {R.cuando(o.en)}
          </p>
          <p>
            <strong>{o.nombre}</strong> · {o.lugar.nombre}
          </p>
          <p>{R.quienEs(o)}</p>
          {o.respuesta === 'confirma' && <p>Queda en el registro con la fecha, sin tu alias. Si sos el único referente del lugar, se puede suponer que fuiste vos.</p>}
          <Corregir id={o.id} nombre={o.nombre} alGuardar={() => alGuardar(`Lo de ${o.nombre} volvió a «Por contestar».`)} />
        </li>
      ))}
    </ul>
  );
}

function Confirmo() {
  const [vuelta, setVuelta] = useState(0);
  const [ver, setVer] = useState<'faltan' | 'contestadas'>('faltan');
  const [aviso, setAviso] = useState('');
  const lectura = useLectura(leer, `mio-${vuelta}`);
  const deNuevo = (texto: string) => {
    setAviso(texto);
    setVuelta((n) => n + 1);
    alTitulo();
  };
  if (lectura.estado === 'cargando') return <Esperando texto="Un momento…" onReintentar={lectura.reintentar} />;
  if (lectura.estado === 'falla') return <FallaEnPalabras causa={lectura.falla.causa} onReintentar={lectura.reintentar} />;
  const { datos } = lectura;
  if (datos === null) return <UnirMiCuenta alUnir={() => deNuevo('✓ Listo. Tu cuenta quedó unida.')} />;
  return (
    <>
      <p>{R.comoSePresenta(datos.referente)}</p>
      <p>Tu alias: {datos.referente.alias}</p>
      <p role="status">{aviso}</p>
      <div className="gestion-filtros" role="group" aria-label="Qué mostrar">
        <button type="button" className="datos-boton" aria-pressed={ver === 'faltan'} onClick={() => setVer('faltan')}>
          Por contestar
        </button>
        <button type="button" className="datos-boton" aria-pressed={ver === 'contestadas'} onClick={() => setVer('contestadas')}>
          Contestados
        </button>
      </div>
      <section className="datos-seccion" aria-labelledby="confirmo-lista">
        <h2 id="confirmo-lista">{ver === 'faltan' ? 'Por contestar' : 'Contestados'}</h2>
        <LoQueMeToca datos={datos} ver={ver} alGuardar={deNuevo} />
      </section>
      <h2>Qué hace un referente</h2>
      <ul>
        <li>Dice si conoce algo o a alguien. No da permisos.</li>
        <li>No confirma lo que le toca de cerca: que lo mire otro referente.</li>
        <li>Si no sabés, decí que no sabés. No le resta nada a nadie.</li>
      </ul>
      <p>
        <a className="datos-enlace" href={hashDeExpediente(datos.referente.lugar.clave, 'cuida')}>
          Quiénes son referentes
        </a>
      </p>
    </>
  );
}

export default function PantallaLoQueConfirmo() {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href="#/mi">
          Mi cuenta
        </a>
      </p>
      <TituloDePantalla>Lo que confirmo</TituloDePantalla>
      <ConMiCuenta
        para="Para esto necesitás ingresar con tu cuenta."
        volver="#/mi"
        visitante="Entraste como visitante, y esa cuenta solo puede mirar. Para ser referente necesitás una cuenta propia."
      >
        <Confirmo />
      </ConMiCuenta>
    </div>
  );
}
