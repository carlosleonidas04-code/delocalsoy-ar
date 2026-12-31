/**
 * Proponer y ratificar referentes (WP-3.9, `#/gestion/referentes`), solo quien
 * administra. Quien propone no ratifica. El código para unir la cuenta se ve una sola vez.
 */
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { SelectorLugar } from '../components/SelectorLugar';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { nombreDepartamento } from '../lib/departamentos';
import * as R from '../lib/referentes';
import { mandar, type Fallo } from '../lib/titulares';

type NoSalio = { texto: string; vencida: boolean } | null;
const leer = () => R.leerReferentes();
const falta = (texto: string | null): NoSalio => (texto === null ? null : { texto, vencida: false });
const noSalio = (r: Fallo, que: Parameters<typeof R.porQueNo>[1]): NoSalio => ({ texto: R.porQueNo(r, que), vencida: r.estado === 401 });

/** Un formulario con su falla afuera: el de ingreso no puede ir adentro de otro. */
function Paso({ alMandar, fallo, alIngresar, children }: { alMandar: () => void; fallo: NoSalio; alIngresar: () => void; children: ReactNode }) {
  return (
    <>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          alMandar();
        }}
      >
        {children}
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={alIngresar} />}
    </>
  );
}

function CodigoDeLaAplicacion({ valor, alCambiar }: { valor: string; alCambiar: (v: string) => void }) {
  return (
    <Campo id="referente-codigo" titulo="Código de tu aplicación" ayuda="Son 6 números." valor={valor} alCambiar={alCambiar} mal={false} largo={20} completar="one-time-code" teclado="numeric" />
  );
}

function Botones({ mandando, texto, alVolver, volver = 'Volver' }: { mandando: boolean; texto: string; alVolver: () => void; volver?: string }) {
  return (
    <div className="gestion-botones">
      <button type="submit" className="datos-boton gestion-principal" aria-disabled={mandando}>
        {mandando ? 'Un momento…' : texto}
      </button>
      <button type="button" className="datos-boton" onClick={alVolver}>
        {volver}
      </button>
    </div>
  );
}

function Hecho({ titulo, children, alVolver }: { titulo: string; children: ReactNode; alVolver: () => void }) {
  return (
    <>
      <TituloDePantalla key={titulo} nivel={2}>
        {titulo}
      </TituloDePantalla>
      {children}
      <div className="gestion-botones">
        <button type="button" className="datos-boton" onClick={alVolver}>
          Volver a la lista
        </button>
      </div>
    </>
  );
}

export function Proponer({ alVolver }: { alVolver: () => void }) {
  const [p, setP] = useState(R.PROPUESTA_VACIA);
  const [fallo, setFallo] = useState<NoSalio>(null);
  const [mandando, setMandando] = useState(false);
  const [listo, setListo] = useState(false);
  const [eligiendo, setEligiendo] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const cambiar = (cambio: Partial<R.Propuesta>) => {
    setP((antes) => ({ ...antes, ...cambio }));
    setFallo((antes) => (antes?.vencida === true ? antes : null));
  };
  if (listo) {
    return (
      <Hecho titulo="✓ Quedó propuesto." alVolver={alVolver}>
        <p>
          <strong>{p.alias.trim()}</strong>
        </p>
        <p>Todavía no puede confirmar nada. Lo mira la Dirección Humana.</p>
      </Hecho>
    );
  }
  const mandarla = async () => {
    const queFalta = falta(R.faltaEnPropuesta(p));
    setFallo(queFalta);
    if (queFalta !== null || mandando) return;
    setMandando(true);
    const r = await mandar('POST', R.RUTA_DE_REFERENTES, R.cuerpoDe(p));
    setMandando(false);
    if (r.ok) setListo(true);
    else setFallo(noSalio(r, 'proponer'));
  };
  return (
    <>
      <TituloDePantalla key="proponer" nivel={2}>Proponer a alguien</TituloDePantalla>
      <p>La propone administración.</p>
      <Paso alMandar={() => void mandarla()} fallo={fallo} alIngresar={() => setFallo(null)}>
        <Campo id="referente-alias" titulo="Alias" ayuda="Nunca el nombre y apellido." valor={p.alias} alCambiar={(alias) => cambiar({ alias })} mal={false} largo={60} sinCorregir />
        <fieldset>
          <legend>¿En qué tema?</legend>
          {R.TEMAS.map(([clave, texto]) => (
            <label key={clave} className="gestion-opcion">
              <input type="radio" name="referente-tema" checked={p.ambito === clave} onChange={() => cambiar({ ambito: clave })} />
              {texto}
            </label>
          ))}
        </fieldset>
        <h3 id="referente-lugar">¿En qué lugar?</h3>
        {p.lugar !== null && <p>{[p.lugar.lugar?.nombre, nombreDepartamento(p.lugar.departamento)].filter(Boolean).join(' · ')}</p>}
        <button ref={boton} type="button" className="datos-boton" aria-describedby="referente-lugar" onClick={() => setEligiendo(true)}>
          {p.lugar === null ? 'Elegir el lugar' : 'Cambiar el lugar'}
        </button>
        <label htmlFor="referente-porque">¿Por qué esta persona?</label>
        <p id="referente-porque-nota" className="datos-nota">Lo lee solo quien ratifica. Mínimo 10 letras.</p>
        <textarea id="referente-porque" rows={3} maxLength={500} aria-describedby="referente-porque-nota" value={p.porque} onChange={(e) => cambiar({ porque: e.target.value })} />
        <label className="gestion-opcion">
          <input type="checkbox" checked={p.deAcuerdo} onChange={(e) => cambiar({ deAcuerdo: e.target.checked })} />
          Le pregunté y está de acuerdo.
        </label>
        <label className="gestion-opcion">
          <input type="checkbox" checked={p.noEsFamilia} onChange={(e) => cambiar({ noEsFamilia: e.target.checked })} />
          No es alguien de mi familia.
        </label>
        <Botones mandando={mandando} texto="Proponer" alVolver={alVolver} />
      </Paso>
      {eligiendo && (
        <SelectorLugar
          elegido={p.lugar}
          onElegir={(lugar) => cambiar({ lugar })}
          onCerrar={() => {
            setEligiendo(false);
            boton.current?.focus();
          }}
        />
      )}
    </>
  );
}

type Decidido = 'ratificado' | 'no';

function Decidir({ r, alDecidir }: { r: R.ReferenteDeGestion; alDecidir: (que: Decidido) => void }) {
  const [acta, setActa] = useState('');
  const [codigo, setCodigo] = useState('');
  const [motivo, setMotivo] = useState<string | null>(null);
  const [fallo, setFallo] = useState<NoSalio>(null);
  const [mandando, setMandando] = useState(false);
  const decidir = async (queFalta: string | null, que: 'ratificar' | 'no-ratificar', cuerpo: object) => {
    setFallo(falta(queFalta));
    if (queFalta !== null || mandando) return;
    setMandando(true);
    const res = await mandar('POST', R.rutaDe(r.id, que), cuerpo);
    setMandando(false);
    if (res.ok) alDecidir(que === 'ratificar' ? 'ratificado' : 'no');
    else setFallo(noSalio(res, 'decidir'));
  };
  const cambiarDe = (m: string | null) => {
    setFallo(null);
    setMotivo(m);
  };
  if (motivo !== null) {
    return (
      <>
        <TituloDePantalla key="motivo" nivel={3}>No ratificar</TituloDePantalla>
        <Paso alMandar={() => void decidir(R.faltaEnMotivo(motivo), 'no-ratificar', { motivo: motivo.trim() })} fallo={fallo} alIngresar={() => setFallo(null)}>
          <label htmlFor="referente-motivo">Motivo</label>
          <p id="referente-motivo-nota" className="datos-nota">Lo lee quien propuso. Mínimo 10 letras.</p>
          <textarea id="referente-motivo" rows={3} maxLength={500} aria-describedby="referente-motivo-nota" value={motivo} onChange={(e) => cambiarDe(e.target.value)} />
          <Botones mandando={mandando} texto="Mandar el motivo" alVolver={() => cambiarDe(null)} />
        </Paso>
      </>
    );
  }
  return (
    <>
      <h3>Ratificar</h3>
      <p>Lo hace la Dirección Humana.</p>
      <Paso alMandar={() => void decidir(R.faltaParaRatificar(acta, codigo), 'ratificar', { acta: acta.trim(), codigo })} fallo={fallo} alIngresar={() => setFallo(null)}>
        <Campo id="referente-acta" titulo="Número de acta" ayuda="El texto del acta no se guarda acá. Queda solo su huella." valor={acta} alCambiar={setActa} mal={false} largo={200} />
        <CodigoDeLaAplicacion valor={codigo} alCambiar={setCodigo} />
        <Botones mandando={mandando} texto="Ratificar" volver="No ratificar" alVolver={() => cambiarDe('')} />
      </Paso>
    </>
  );
}

/** De alguien ya ratificado: si unió su cuenta, y el código para que lo haga. */
function SuCuenta({ r }: { r: R.ReferenteDeGestion }) {
  const [abierto, setAbierto] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  // El botón que se tocó desaparece: el foco va al título.
  const abrir = (si: boolean) => {
    setAbierto(si);
    titulo.current?.focus();
  };
  const [codigo, setCodigo] = useState('');
  const [fallo, setFallo] = useState<NoSalio>(null);
  const [mandando, setMandando] = useState(false);
  const [nuevo, setNuevo] = useState<{ codigo: string; vence_en: string } | null>(null);
  const crear = async () => {
    const queFalta = falta(R.faltaElCodigo(codigo));
    setFallo(queFalta);
    if (queFalta !== null || mandando) return;
    setMandando(true);
    const res = await mandar<{ codigo: string; vence_en: string }>('POST', R.rutaDe(r.id, 'codigo'), { codigo });
    setMandando(false);
    if (res.ok) setNuevo(res.datos);
    else setFallo(noSalio(res, 'decidir'));
  };
  if (nuevo !== null) {
    return (
      <>
        <TituloDePantalla key="codigo" nivel={3}>Pasale este código</TituloDePantalla>
        <p>
          <strong>{nuevo.codigo}</strong>
        </p>
        <p>Lo pone en Mi cuenta, en «Soy referente de un lugar». Sirve una sola vez, hasta el {R.cuando(nuevo.vence_en)}.</p>
        <p>Anotalo ahora: no se vuelve a mostrar.</p>
      </>
    );
  }
  return (
    <>
      <h3 ref={titulo} tabIndex={-1}>
        Su cuenta
      </h3>
      <p>{R.cuentaEnPalabras(r)}</p>
      {!abierto ? (
        <button type="button" className="datos-boton" onClick={() => abrir(true)}>
          {r.con_cuenta || r.codigo_vence_en !== null ? 'Crear otro código' : 'Crear un código'}
        </button>
      ) : (
        <>
          {r.con_cuenta && <p>Al crear otro, la cuenta de antes deja de confirmar en el momento. Lo que ya confirmó sigue publicado, y la cuenta nueva lo puede corregir.</p>}
          {!r.con_cuenta && r.codigo_vence_en !== null && <p>Al crear otro, el de antes deja de servir.</p>}
          <Paso alMandar={() => void crear()} fallo={fallo} alIngresar={() => setFallo(null)}>
            <CodigoDeLaAplicacion valor={codigo} alCambiar={setCodigo} />
            <Botones mandando={mandando} texto="Crear el código" alVolver={() => abrir(false)} />
          </Paso>
        </>
      )}
    </>
  );
}

export function UnReferente({ r, alVolver }: { r: R.ReferenteDeGestion; alVolver: () => void }) {
  const [decidido, setDecidido] = useState<Decidido | null>(null);
  if (decidido !== null) {
    return (
      <Hecho titulo={decidido === 'ratificado' ? '✓ Ratificado.' : '✓ No se ratificó.'} alVolver={alVolver}>
        <p>
          <strong>{r.alias}</strong>
        </p>
        <p>
          {decidido === 'ratificado'
            ? 'Para que pueda confirmar en su lugar y su tema, falta unir su cuenta. Abrila en «Ratificados» y creá un código.'
            : 'Quien propuso lee el motivo.'}
        </p>
      </Hecho>
    );
  }
  return (
    <>
      <TituloDePantalla key={r.id} nivel={2}>{r.alias}</TituloDePantalla>
      <p>{R.estadoEnPalabras(r)}</p>
      <p>{R.temaYLugar(r)}</p>
      <p>Se propuso el {R.cuando(r.propuesto_en)}.</p>
      {r.porque !== null && <p>{r.porque}</p>}
      {r.motivo !== null && <p>Motivo: {r.motivo}</p>}
      {r.estado === 'propuesto' && (r.es_propio ? <p>Espera a la Dirección Humana. Quien propone no ratifica.</p> : <Decidir r={r} alDecidir={setDecidido} />)}
      {r.estado === 'ratificado' && <SuCuenta r={r} />}
      <p>
        <button type="button" className="datos-boton" onClick={alVolver}>
          Volver a la lista
        </button>
      </p>
    </>
  );
}

export function Lista({ filas, alAbrir }: { filas: readonly R.ReferenteDeGestion[]; alAbrir: (r: R.ReferenteDeGestion) => void }) {
  return (
    <ul>
      {filas.map((r) => (
        <li key={r.id}>
          <button type="button" className="gestion-fila" onClick={() => alAbrir(r)}>
            <strong>{r.alias}</strong>
            <span>{R.temaYLugar(r)}</span>
            <span className="datos-nota">
              {r.estado === 'ratificado' ? (r.con_cuenta ? 'Con su cuenta unida' : 'Falta unir su cuenta') : `${R.estadoEnPalabras(r)} · ${R.cuando(r.propuesto_en)}`}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Referentes({ alIngresar }: { alIngresar: () => void }) {
  const [ver, setVer] = useState<'propuestos' | 'ratificados'>('propuestos');
  const [vuelta, setVuelta] = useState(0);
  const [abierto, setAbierto] = useState<R.ReferenteDeGestion | 'proponer' | null>(null);
  const lectura = useLectura(leer, `referentes-${vuelta}`);
  const deLosQueVe = (filas: readonly R.ReferenteDeGestion[]) => filas.filter((r) => (r.estado === 'ratificado') === (ver === 'ratificados'));
  const volver = () => {
    setAbierto(null);
    setVuelta((n) => n + 1);
    document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
  };
  if (abierto === 'proponer') return <Proponer alVolver={volver} />;
  if (abierto !== null) return <UnReferente r={abierto} alVolver={volver} />;
  return (
    <>
      <div className="gestion-filtros" role="group" aria-label="Qué mostrar">
        {(['propuestos', 'ratificados'] as const).map((v) => (
          <button key={v} type="button" className="datos-boton" aria-pressed={ver === v} onClick={() => setVer(v)}>
            {v === 'propuestos' ? 'Propuestos' : 'Ratificados'}
          </button>
        ))}
      </div>
      <SeccionDeLectura
        id="referentes-lista"
        titulo={ver === 'propuestos' ? 'Propuestos' : 'Ratificados'}
        lectura={lectura}
        alVencerse={alIngresar}
        vacio="No hay nada acá."
        estaVacia={(filas) => deLosQueVe(filas).length === 0}
        lleno={(filas) => <Lista filas={deLosQueVe(filas)} alAbrir={setAbierto} />}
      />
      {ver === 'ratificados' && <p>Con alias. Así también se ven en «Quién lo cuida».</p>}
      <p>
        <button type="button" className="datos-boton gestion-principal" onClick={() => setAbierto('proponer')}>
          Proponer a alguien
        </button>
      </p>
      <h2>Qué es un referente</h2>
      <ul>
        <li>Conoce el lugar y dice si algo o alguien es de ahí.</li>
        <li>Confirma. No decide por otros ni da permisos.</li>
        <li>No cobra y no representa al municipio.</li>
      </ul>
    </>
  );
}

export default function PantallaReferentes() {
  return (
    <SoloQuienModera titulo="Referentes" para="Sumar a quien conoce el lugar, con dos decisiones distintas." espera="Un momento…" soloAdministra>
      {(alIngresar) => <Referentes alIngresar={alIngresar} />}
    </SoloQuienModera>
  );
}
