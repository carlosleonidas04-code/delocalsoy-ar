/** Mis murales (WP-3.10, `#/mi/murales`): lo que le dejaron a quien los pintó y qué se muestra. Solo lo ve esa persona. */
import { PRUEBAS_MAXIMAS, type MensajeRecibido, type MiMural, type MiMuralEntero, type QueTieneUnMural } from '@delocalsoy/contracts';
import { useEffect, useRef, useState } from 'react';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Formulario, Marca, Pares, Parrafo } from '../components/murales/Formulario';
import { LeerUno } from '../components/murales/LeerUno';
import { SubirFoto, type Subida } from '../components/murales/SubirFoto';
import { ListaDeEntradas, PantallaDelPortal } from '../components/portal/Piezas';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { PedirCodigo } from '../components/titulares/PedirCodigo';
import { useEnvio } from '../hooks/useEnvio';
import { useLectura } from '../hooks/useLectura';
import { largoDelMotivo, MINIMO_DEL_MOTIVO } from '../lib/gestion';
import * as M from '../lib/murales';
import { dibujarPlaca, ESCANEA } from '../lib/placaDeMural';
import { mandar } from '../lib/titulares';
import { QueTiene } from './PantallaAvisarMural';
import { CamposDeLaCuenta, faltaEnLaCuenta } from './PantallaEsMiMural';

const leerTodos = () => M.leerMisMurales();
const leerUno = (id: string) => M.leerMiMural(id);
const DE_UN_MENSAJE: readonly QueTieneUnMural[] = ['insulta', 'datos_de_persona', 'estafa', 'otra'];
const sinContestar = (n: number): string => (n === 1 ? '1 mensaje sin contestar' : `${n} mensajes sin contestar`);

// ── La lista ──

const detalleDe = (m: MiMural): string =>
  [
    m.donde,
    ...(m.estado === 'comprobado' ? (m.sin_contestar > 0 ? [sinContestar(m.sin_contestar)] : []) : [`lo mandaste el ${M.elDia(m.mandado_en)}`]),
  ].join(' · ');

export function LosMios({ sacado = false }: { sacado?: boolean }) {
  const lectura = useLectura(leerTodos, 'mios');
  return (
    <>
      {sacado && (
        <div role="status">
          <p>✓ Lo sacamos.</p>
          <p>Ya no se ve en «Murales y arte» ni en el mapa.</p>
        </div>
      )}
      <SeccionDeLectura
        id="mis-murales"
        titulo="Los que pintaste"
        lectura={lectura}
        espera="Cargando tus murales…"
        vacio="Todavía no reclamaste ninguno."
        estaVacia={(d) => d.length === 0}
        lleno={(d) => <ListaDeEntradas entradas={d.map((m) => ({ a: M.hashDeMiMural(m.id), titulo: M.nombreDe(m), detalle: `${M.comoEstaElMio(m)} · ${detalleDe(m)}` }))} />}
      />
    </>
  );
}

// ── Uno ──

function UnMensaje({ m, camino, alCambiar }: { m: MensajeRecibido; camino: string; alCambiar: (dicho: string) => void }) {
  const [abierto, setAbierto] = useState<'contestar' | 'avisar' | null>(null);
  const [texto, setTexto] = useState('');
  const envio = useEnvio();
  const suyo = `${camino}/mensajes/${encodeURIComponent(m.id)}`;
  return (
    <div className="mural-mensaje">
      <p className="datos-nota">
        {M.mayuscula(m.firma)} · {M.elDia(m.en)}
      </p>
      <p>{m.texto}</p>
      {m.respuesta !== null && <p>Le contestaste: «{m.respuesta}»</p>}
      {abierto === null && (
        <div className="gestion-botones">
          {m.respuesta === null && (
            <button type="button" className="datos-boton" onClick={() => setAbierto('contestar')}>
              Contestar
            </button>
          )}
          <button type="button" className="datos-boton" onClick={() => setAbierto('avisar')}>
            Avisar
          </button>
        </div>
      )}
      {abierto === 'contestar' && (
        <Formulario
          envio={envio}
          boton="Mandar la respuesta"
          alVolver={() => setAbierto(null)}
          alMandar={async () => {
            if (texto.trim().length < 2) return envio.falta('Escribí tu respuesta.');
            if ((await envio.enviar(() => mandar('POST', `${suyo}/respuesta`, { texto: texto.trim() }))) !== null) alCambiar('✓ Le contestaste.');
          }}
        >
          <Parrafo id={`respuesta-${m.id}`} titulo="Tu respuesta" ayuda="Una sola vez. Sin teléfonos, correos ni redes." valor={texto} alCambiar={setTexto} />
        </Formulario>
      )}
      {abierto === 'avisar' && (
        <QueTiene
          cuales={DE_UN_MENSAJE}
          mandarlo={(cuerpo) => mandar('POST', `${suyo}/avisar`, cuerpo)}
          alMandar={() => alCambiar('✓ Recibimos tu aviso. Esa persona no te puede escribir más, y lo mira la moderación.')}
          alVolver={() => setAbierto(null)}
        />
      )}
    </div>
  );
}

function LaPlaca({ m, alVolver }: { m: MiMuralEntero; alVolver: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const [bajada, setBajada] = useState(false);
  const titulo = M.nombreDe(m);
  const de = `de ${m.nombre_artistico}`;
  useEffect(() => {
    let vivo = true;
    let hecha: string | null = null;
    const enlace = `${window.location.origin}${window.location.pathname}${M.hashDeMural(m.mural_id)}`;
    void dibujarPlaca({ titulo, de, enlace }).then((placa) => {
      if (!vivo || placa === null) return;
      hecha = URL.createObjectURL(placa);
      setUrl(hecha);
    });
    return () => {
      vivo = false;
      if (hecha !== null) URL.revokeObjectURL(hecha);
    };
  }, [m.mural_id, titulo, de]);
  return (
    <>
      <TituloDePantalla nivel={2}>Una placa para el muro</TituloDePantalla>
      {url === null ? (
        <p role="status">Armando la placa…</p>
      ) : (
        <>
          <img className="mural-placa" src={url} alt={`La placa: DELocalSoy.AR, Murales y arte. ${titulo}, ${de}. Un código QR. ${ESCANEA}`} />
          <a className="datos-boton gestion-principal" href={url} download="placa-del-mural.png" onClick={() => setBajada(true)}>
            Bajar para imprimir
          </a>
        </>
      )}
      <p role="status">{bajada && '✓ Lista para imprimir, en tamaño A5.'}</p>
      <p>El código lleva a la ficha del mural. Si sacás el mural de la plataforma, el código deja de andar.</p>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver
      </button>
    </>
  );
}

function CambiarAlias({ m, camino, alGuardar, alVolver }: { m: MiMuralEntero; camino: string; alGuardar: () => void; alVolver: () => void }) {
  const [nombre, setNombre] = useState('');
  const [alias, setAlias] = useState('');
  const [conCodigo, setConCodigo] = useState(false);
  const envio = useEnvio();
  const falta = faltaEnLaCuenta(nombre, alias);
  const titulo = m.alias === null ? 'Cargar tu alias' : 'Cambiar el alias';
  if (conCodigo) {
    return (
      <>
        <TituloDePantalla key="codigo" nivel={2}>Primero, comprobemos que sos vos</TituloDePantalla>
        <PedirCodigo
          boton="Mandar para comprobar"
          mandar={(codigo) => mandar('PUT', `${camino}/alias`, { nombre_completo: nombre.trim(), alias: alias.trim(), codigo })}
          alGuardar={alGuardar}
          alVolver={() => setConCodigo(false)}
          sinCodigos="cambiar el alias"
          porQue={M.porQueNoElMural}
        />
      </>
    );
  }
  return (
    <>
      <TituloDePantalla key="datos" nivel={2}>{titulo}</TituloDePantalla>
      {!m.segundo_paso && (
        <p>
          Hace falta el segundo paso para entrar.{' '}
          <a className="datos-enlace" href="#/mi/segundo-paso">
            Activarlo
          </a>
        </p>
      )}
      <Formulario
        envio={envio}
        boton="Seguir"
        alVolver={alVolver}
        alMandar={() => {
          if (falta !== null) return envio.falta(falta.texto);
          if (!m.segundo_paso) return envio.falta('Primero activá el segundo paso.');
          setConCodigo(true);
        }}
      >
        <CamposDeLaCuenta nombre={nombre} alias={alias} alNombre={setNombre} alAlias={setAlias} mal={envio.fallo === null ? null : (falta?.que ?? null)} />
        <p className="datos-nota">
          Mientras comprobamos el nuevo, no se muestra ningún alias.
          {m.alias !== null && ' Si reemplaza a uno ya comprobado, además esperamos 24 horas antes de mostrarlo.'}
        </p>
      </Formulario>
    </>
  );
}

function MasPruebas({ camino, alMandar }: { camino: string; alMandar: () => void }) {
  const [fotos, setFotos] = useState<Subida[]>([]);
  const [aclaracion, setAclaracion] = useState('');
  const envio = useEnvio();
  return (
    <Formulario
      envio={envio}
      boton="Mandar las pruebas"
      alMandar={async () => {
        if (fotos.length === 0) return envio.falta('Sumá al menos un archivo.');
        if ((await envio.enviar(() => mandar('POST', `${camino}/pruebas`, { fotos: fotos.map((f) => f.id), aclaracion: aclaracion.trim() }))) !== null) alMandar();
      }}
    >
      <h3>Sumar pruebas</h3>
      <SubirFoto para="prueba_mural" boton="Sumar los archivos" subidas={fotos} alCambiar={setFotos} hasta={PRUEBAS_MAXIMAS} />
      <Parrafo id="mural-aclaracion" titulo="¿Querés aclarar algo? (opcional)" ayuda="Lo lee solo la moderación. Sin teléfonos ni correos." valor={aclaracion} alCambiar={setAclaracion} largo={300} />
    </Formulario>
  );
}

function OtraFotoDelMio({ muralId, alMandar }: { muralId: string; alMandar: () => void }) {
  const [foto, setFoto] = useState<Subida[]>([]);
  const envio = useEnvio();
  return (
    <Formulario
      envio={envio}
      boton="Mandar esta foto"
      alMandar={async () => {
        if (foto.length === 0) return envio.falta('Sumá una foto del mural.');
        if ((await envio.enviar(() => mandar('POST', `${M.caminoDeUno(muralId)}/foto`, { foto_id: foto[0].id }))) !== null) alMandar();
      }}
    >
      <SubirFoto para="mural" boton="Sumar otra foto" subidas={foto} alCambiar={setFoto} />
    </Formulario>
  );
}

function OtraRevision({ camino, alMandar }: { camino: string; alMandar: () => void }) {
  const [porQue, setPorQue] = useState('');
  const envio = useEnvio();
  return (
    <Formulario
      envio={envio}
      boton="Pedir que lo mire otra persona"
      alMandar={async () => {
        if (largoDelMotivo(porQue) < MINIMO_DEL_MOTIVO) return envio.falta(`Contá por qué, con al menos ${MINIMO_DEL_MOTIVO} letras.`);
        if ((await envio.enviar(() => mandar('POST', `${camino}/otra-revision`, { por_que: porQue.trim() }))) !== null) alMandar();
      }}
    >
      <h3>¿No estás de acuerdo?</h3>
      <Parrafo id="mural-por-que" titulo="Contá por qué" ayuda="Se puede pedir una sola vez. Sin teléfonos ni correos." valor={porQue} alCambiar={setPorQue} />
    </Formulario>
  );
}

function Sacarlo({ m, camino, alSacar, alVolver }: { m: MiMuralEntero; camino: string; alSacar: () => void; alVolver: () => void }) {
  const envio = useEnvio();
  const suyo = m.estado === 'comprobado';
  return (
    <>
      <TituloDePantalla nivel={2}>{suyo ? 'Si lo sacás' : 'Si dejás de reclamarlo'}</TituloDePantalla>
      {suyo ? (
        <ul>
          <li>El mural sigue en la pared. Acá se borran la ficha y la foto.</li>
          <li>Se borran los mensajes que te mandaron.</li>
          <li>Nadie puede volver a sumarlo sin tu permiso.</li>
          <li>Si lo pintaste con otra persona que también está comprobada, se borra lo tuyo y queda lo de ella, sin foto.</li>
        </ul>
      ) : (
        <ul>
          <li>Se borran las pruebas que mandaste.</li>
          <li>El mural queda como estaba, esperando a su artista.</li>
        </ul>
      )}
      <Formulario
        envio={envio}
        boton={suyo ? 'Sacarlo' : 'Dejar de reclamarlo'}
        alVolver={alVolver}
        alMandar={async () => {
          if ((await envio.enviar(() => mandar('DELETE', camino))) !== null) alSacar();
        }}
      >
        {null}
      </Formulario>
    </>
  );
}

const COSAS = [
  ['foto', 'Que se vea la foto'],
  ['mensajes', 'Recibir mensajes'],
  ['aportes', 'Recibir aportes'],
] as const;

/** `dicho` vive afuera: al guardar se vuelve a leer todo, y lo que pasó tiene que seguir a la vista. */
export function ElMio({ m, dicho, setDicho, releer, alSacar }: { m: MiMuralEntero; dicho: string; setDicho: (t: string) => void; releer: () => void; alSacar: () => void }) {
  const camino = M.caminoDelMio(m.id);
  const [ver, setVer] = useState<'todo' | 'placa' | 'alias' | 'sacar'>('todo');
  const [muestra, setMuestra] = useState(m.muestra);
  const envio = useEnvio();
  const titulo = useRef<HTMLDivElement>(null);
  const volver = () => {
    setVer('todo');
    requestAnimationFrame(() => titulo.current?.focus());
  };
  const cambio = (texto: string) => {
    setDicho(texto);
    setVer('todo');
    releer();
  };
  const cambiar = async (cual: 'foto' | 'mensajes' | 'aportes', valor: boolean) => {
    setDicho('');
    // Sin alias no hay adónde mandarlos: primero se carga.
    if (cual === 'aportes' && valor && m.alias?.valor == null) return setVer('alias');
    const antes = muestra;
    setMuestra({ ...antes, [cual]: valor });
    const r = await envio.enviar(() => mandar<MiMural['muestra']>('PATCH', `${camino}/muestra`, { [cual]: valor }));
    setMuestra(r ?? antes);
    if (r === null) return;
    setDicho('✓ Guardado.');
    // Apagarlos con la cuenta sin comprobar borra el nombre y el alias: se vuelve a leer.
    if (cual === 'aportes' && !valor) releer();
  };
  if (ver === 'placa') return <LaPlaca m={m} alVolver={volver} />;
  if (ver === 'alias') return <CambiarAlias m={m} camino={camino} alVolver={volver} alGuardar={() => cambio('✓ Lo mandaste. Lo comprobamos y te lo mostramos acá.')} />;
  if (ver === 'sacar') return <Sacarlo m={m} camino={camino} alSacar={alSacar} alVolver={volver} />;

  const estado = M.comoEstaElMio(m);
  return (
    <div ref={titulo} tabIndex={-1}>
      <h2>{M.nombreDe(m)}</h2>
      <p>
        {m.donde} · {m.lugar.nombre}
      </p>
      <p>
        <strong>{estado}</strong>
      </p>
      <p role="status">{dicho}</p>
      {m.motivo !== null && <p className="titular-motivo">Motivo: {m.motivo}</p>}
      {m.sin_palabras && <p>Las palabras que escribiste no se muestran: la moderación vio que insultan, piden plata, traen un alias o nombran a otra persona.</p>}
      {m.estado !== 'comprobado' && (
        <>
          <Pares
            de={[
              ['Mandaste', `${m.pruebas === 1 ? '1 prueba' : `${m.pruebas} pruebas`}, el ${M.elDia(m.mandado_en)}`],
              ['Pediste', M.quePide(m.muestra)],
            ]}
          />
          {m.estado === 'espera' && <p>Mientras tanto sigue sin foto. Cuando haya una respuesta, la ves acá.</p>}
        </>
      )}
      {m.mural_estado === 'otra_foto' && <OtraFotoDelMio muralId={m.mural_id} alMandar={() => cambio('✓ La recibimos. La mira una persona de la moderación.')} />}
      {m.estado === 'pide_mas' && <MasPruebas camino={camino} alMandar={() => cambio('✓ Las recibimos. Las mira una persona de la moderación.')} />}
      {m.puede_pedir_otra_revision && <OtraRevision camino={camino} alMandar={() => cambio('✓ Lo va a mirar otra persona.')} />}
      {m.estado === 'comprobado' && m.mural_estado === 'publicado' && (
        <>
          <section className="datos-seccion" aria-labelledby="mio-dejaron">
            <h2 id="mio-dejaron">Lo que te dejaron</h2>
            <Pares
              de={[
                ['Gracias', m.gracias === 1 ? '1 persona' : `${m.gracias} personas`],
                ['Sin contestar', String(m.sin_contestar)],
              ]}
            />
            <p className="datos-nota">Solo lo ves vos. No se publica ni se compara con otros murales.</p>
            <h3>Mensajes</h3>
            {m.mensajes.length === 0 ? (
              <p>Todavía no te escribieron.</p>
            ) : (
              m.mensajes.map((x) => <UnMensaje key={x.id} m={x} camino={camino} alCambiar={cambio} />)
            )}
            {m.mensajes.length > 0 && <p className="datos-nota">Si alguien te molesta, tocá «Avisar» en su mensaje: no te puede escribir más y lo mira la moderación.</p>}
          </section>
          <section className="datos-seccion" aria-labelledby="mio-muestra">
            <h2 id="mio-muestra">Qué se muestra</h2>
            <div className="gestion-paso">
              {COSAS.map(([cual, texto]) => (
                <Marca key={cual} valor={muestra[cual]} alCambiar={(v) => void cambiar(cual, v)}>
                  {texto}
                </Marca>
              ))}
            </div>
            <p className="datos-nota">Si sacás la foto, se deja de ver en el momento. Si lo pintaste con otra persona, se ve cuando las dos dicen que sí.</p>
            {envio.fallo !== null && <NoSeGuardo key={envio.fallo.texto} {...envio.fallo} alIngresar={envio.limpiar} />}
          </section>
          <section className="datos-seccion" aria-labelledby="mio-placa">
            <h2 id="mio-placa">Una placa para el muro</h2>
            <p>Un código para que quien pasa llegue a esta ficha y te deje algo.</p>
            <p>Pedí permiso a quien es dueño de la pared antes de ponerla.</p>
            <button type="button" className="datos-boton" onClick={() => setVer('placa')}>
              Ver la placa
            </button>{' '}
            <a className="datos-enlace" href={M.hashDeMural(m.mural_id)}>
              Ver la ficha
            </a>
          </section>
        </>
      )}
      {m.estado === 'comprobado' && (
        <section className="datos-seccion" aria-labelledby="mio-alias">
          <h2 id="mio-alias">Tu alias</h2>
          {m.alias === null ? (
            <p>No cargaste ninguno. Hace falta para recibir aportes.</p>
          ) : (
            <>
              <Pares
                de={[
                  ['Alias', m.alias.valor ?? 'sin dato'],
                  [
                    'Comprobado',
                    m.alias.estado === 'comprobado' && m.alias.comprobado_en !== null
                      ? `el ${M.elDia(m.alias.comprobado_en)}`
                      : m.alias.estado === 'no_coincide'
                        ? 'no: la cuenta no está a tu nombre. Cargá otro'
                        : 'todavía no, lo estamos mirando',
                  ],
                ]}
              />
              {m.alias.visible_desde !== null && new Date(m.alias.visible_desde) > new Date() && <p className="datos-nota">Por seguridad, se muestra recién 24 horas después del cambio.</p>}
            </>
          )}
          <button type="button" className="datos-boton" onClick={() => setVer('alias')}>
            {m.alias === null ? 'Cargar mi alias' : 'Cambiar el alias'}
          </button>
          {m.alias !== null && <p className="datos-nota">Mientras comprobamos el nuevo, no se muestra ningún alias.</p>}
        </section>
      )}
      <p>
        <button type="button" className="datos-boton mural-peligro" onClick={() => setVer('sacar')}>
          {m.estado === 'comprobado' ? 'Sacarlo de DELocalSoy.AR' : 'Dejar de reclamarlo'}
        </button>
      </p>
    </div>
  );
}

export default function PantallaMisMurales({ id }: { id: string | null }) {
  const [dicho, setDicho] = useState('');
  const [sacado, setSacado] = useState(false);
  useEffect(() => {
    setDicho('');
    if (id !== null) setSacado(false);
  }, [id]);
  return (
    <PantallaDelPortal key={id ?? 'todos'} titulo="Mis murales" vuelve={id === null ? { a: '#mas', texto: 'Más' } : { a: M.MIS_MURALES, texto: 'Todos mis murales' }}>
      <ConMiCuenta para="Ingresá para ver tus murales." volver="#mas" visitante="Con la cuenta de visitante solo se puede mirar.">
        {id === null ? (
          <LosMios sacado={sacado} />
        ) : (
          <LeerUno adentro leer={leerUno} clave={id} espera="Cargando tu mural…" noEsta={{ titulo: '', texto: 'Ese mural no está. Puede que ya lo hayas sacado.', vuelve: { a: M.MIS_MURALES, texto: 'Mis murales' } }}>
            {(m, releer) => (
              <ElMio
                m={m}
                dicho={dicho}
                setDicho={setDicho}
                releer={releer}
                alSacar={() => {
                  setSacado(true);
                  window.location.hash = M.MIS_MURALES;
                }}
              />
            )}
          </LeerUno>
        )}
      </ConMiCuenta>
    </PantallaDelPortal>
  );
}
