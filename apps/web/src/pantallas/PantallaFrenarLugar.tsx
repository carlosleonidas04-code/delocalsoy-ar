/**
 * Frenar los pedidos de un lugar (5.13, parte C). Solo administración: elegir
 * dónde y por qué, ver cómo se va a leer, y poner o sacar el freno con el código.
 */
import { useState, type FormEvent, type ReactNode } from 'react';
import type { CuandoSeMira, PorQueSeFrenaUnLugar } from '@delocalsoy/contracts';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { PedirCodigo } from '../components/titulares/PedirCodigo';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import {
  aCuantos,
  caminoDeFrenos,
  caminoDeUnFreno,
  CAUSAS_DE_LUGAR,
  comoOpcion,
  cuando,
  CUANDOS,
  cuantoDuro,
  cuantosComercios,
  enMinuscula,
  fallaDelFrenoDeLugar,
  leerFrenos,
  nombreDe,
  paraQuienCompra,
  paraQuienVende,
  PONER_UN_FRENO,
  porQue,
  queFaltaParaFrenar,
  siguenFrenados,
  yaEntran,
  yaEsHora,
  type FrenoPuesto,
  type FrenoSacado,
  type LosFrenos,
  type OpcionDeLugar,
  type PedidoDeFreno,
} from '../lib/frenosDeLugar';
import { claveDe, type LugarElegido } from '../lib/lugarElegido';
import { mandar } from '../lib/titulares';

const LISTA = 'frenos-lista';

function Datos({ filas }: { filas: Array<[string, ReactNode]> }) {
  return (
    <dl className="titular-datos">
      {filas.map(([que, como]) => (
        <div key={que}>
          <dt>{que}</dt>
          <dd>{como}</dd>
        </div>
      ))}
    </dl>
  );
}

function Opciones<T extends string>({ nombre, titulo, opciones, elegida, alElegir }: { nombre: string; titulo: string; opciones: Array<[T, string]>; elegida: T | null; alElegir: (clave: T) => void }) {
  return (
    <fieldset>
      <legend>{titulo}</legend>
      {opciones.map(([clave, texto]) => (
        <label key={clave} className="gestion-opcion">
          <input type="radio" name={nombre} checked={elegida === clave} onChange={() => alElegir(clave)} />
          {texto}
        </label>
      ))}
    </fieldset>
  );
}

const EN_BLANCO: PedidoDeFreno = { donde: null, causa: null, motivo: '', revisar: null };

export function PonerUnFreno({
  opciones,
  inicial = EN_BLANCO,
  pasoInicial = 'elegir',
  alAbrir,
  alPoner,
  alElegirLugar,
}: {
  opciones: OpcionDeLugar[];
  inicial?: PedidoDeFreno;
  pasoInicial?: 'elegir' | 'revisar';
  /** Mientras se revisa, la pantalla muestra solo eso. */
  alAbrir: (hayUno: boolean) => void;
  alPoner: () => void;
  alElegirLugar?: () => void;
}) {
  const [p, setP] = useState(inicial);
  const [paso, setPaso] = useState<'elegir' | 'cambiar' | 'revisar' | 'listo'>(pasoInicial);
  const [avisados, setAvisados] = useState(0);
  const [fallo, setFallo] = useState<string | null>(null);
  const { donde, causa, revisar } = p;

  if (paso === 'listo' && donde !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>Pedidos frenados</TituloDePantalla>
        <p>✓ {siguenFrenados(donde)}</p>
        <p>Avisamos a {aCuantos(avisados)}. Los pedidos aceptados hay que entregarlos igual.</p>
        <button type="button" className="datos-boton" onClick={alPoner}>
          Ver los frenos
        </button>
      </>
    );
  }
  if (paso === 'revisar' && donde !== null && causa !== null && revisar !== null) {
    const freno = { ...donde, causa, motivo: causa === 'otro' ? p.motivo.trim() : null };
    return (
      <>
        <TituloDePantalla key="revisar" nivel={2}>Revisá antes de frenar</TituloDePantalla>
        <p>Se frena apenas lo confirmes.</p>
        <h3>Vas a frenar</h3>
        <Datos
          filas={[
            ['Dónde', nombreDe(donde)],
            ['Motivo', porQue(freno)],
            ['Comercios que venden', cuantosComercios(donde.comercios)],
            ['Lo miramos', enMinuscula(CUANDOS.find(([clave]) => clave === revisar)![1])],
          ]}
        />
        <h3>Así lo van a leer</h3>
        <h4>Quien quiere comprar</h4>
        <p className="titular-motivo">{paraQuienCompra(freno)}</p>
        <h4>Quien vende</h4>
        <p className="titular-motivo">{paraQuienVende(freno)}</p>
        {donde.comercios === 0 && <p className="datos-nota">Ahí todavía no se puede comprar: por ahora no lo lee nadie.</p>}
        <h3>Código de tu aplicación</h3>
        <PedirCodigo<{ id: string; avisados: number }>
          boton="Frenar ahora"
          mandar={(codigo) =>
            mandar('POST', PONER_UN_FRENO, {
              alcance: donde.alcance,
              clave: donde.clave,
              causa,
              ...(freno.motivo === null ? {} : { motivo: freno.motivo }),
              revisar,
              codigo,
            })
          }
          alGuardar={(r) => {
            setAvisados(r.avisados);
            setPaso('listo');
          }}
          alVolver={() => {
            setPaso('cambiar');
            alAbrir(false);
          }}
          sinCodigos="frenar los pedidos"
          porQue={fallaDelFrenoDeLugar}
        />
      </>
    );
  }

  const poner = (algo: Partial<PedidoDeFreno>) => setP({ ...p, ...algo });
  return (
    <>
      {/* Al volver para cambiar algo, el foco no se pierde. */}
      {paso === 'cambiar' ? <TituloDePantalla key="cambiar" nivel={2}>Poner un freno</TituloDePantalla> : <h2>Poner un freno</h2>}
      <h3>Qué hace el freno</h3>
      <Datos filas={[['Pedidos nuevos', 'se cortan'], ['Pedidos aceptados', 'siguen'], ['Vidriera y mensajes', 'siguen']]} />
      <p>
        Es para una falla o una emergencia. Para un solo comercio, frenalo desde <a href="#/gestion/ofertas">Ofertas frenadas</a>.
      </p>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          const falta = queFaltaParaFrenar(p);
          setFallo(falta);
          if (falta !== null) return;
          setPaso('revisar');
          alAbrir(true);
        }}
      >
        <Opciones
          nombre="freno-donde"
          titulo="¿Dónde?"
          opciones={opciones.map((o) => [o.clave, comoOpcion(o)])}
          elegida={donde?.clave ?? null}
          alElegir={(clave) => poner({ donde: opciones.find((o) => o.clave === clave) ?? null })}
        />
        {alElegirLugar !== undefined && (
          <button type="button" className="datos-boton" onClick={alElegirLugar}>
            Elegir otro lugar
          </button>
        )}
        <Opciones<PorQueSeFrenaUnLugar> nombre="freno-causa" titulo="¿Por qué?" opciones={CAUSAS_DE_LUGAR} elegida={causa} alElegir={(c) => poner({ causa: c })} />
        {causa === 'otro' && (
          <>
            <label htmlFor="freno-lugar-motivo">Contalo en una frase</label>
            <p id="freno-lugar-ayuda" className="datos-nota">
              Lo leen vecinos y comercios. Sin nombres ni números.
            </p>
            <textarea id="freno-lugar-motivo" rows={3} maxLength={200} value={p.motivo} aria-describedby="freno-lugar-ayuda" onChange={(e) => poner({ motivo: e.target.value })} />
          </>
        )}
        <Opciones<CuandoSeMira> nombre="freno-cuando" titulo="¿Cuándo lo miramos de nuevo?" opciones={CUANDOS} elegida={revisar} alElegir={(c) => poner({ revisar: c })} />
        <p>No se saca solo. A esa hora te avisamos para que decidas.</p>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal">
            Seguir
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo} texto={fallo} vencida={false} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function MirarloDespues({ f, alGuardar }: { f: FrenoPuesto; alGuardar: (revisar_en: string) => void }) {
  const [revisar, setRevisar] = useState<CuandoSeMira | null>(null);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [listo, setListo] = useState(false);
  const guardar = async () => {
    setListo(false);
    if (revisar === null) {
      setFallo({ texto: 'Elegí cuándo lo miramos de nuevo.', vencida: false });
      return;
    }
    setFallo(null);
    setGuardando(true);
    const r = await mandar<{ revisar_en: string }>('PATCH', caminoDeUnFreno(f.id), { revisar });
    setGuardando(false);
    if (r.ok) {
      alGuardar(r.datos.revisar_en);
      setRevisar(null);
      setListo(true);
    } else setFallo({ texto: fallaDelFrenoDeLugar(r), vencida: r.estado === 401 });
  };
  return (
    <>
      <form
        className="gestion-paso"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!guardando) void guardar();
        }}
      >
        <Opciones<CuandoSeMira> nombre="freno-despues" titulo="¿Cuándo lo miramos de nuevo?" opciones={CUANDOS} elegida={revisar} alElegir={setRevisar} />
        <div className="gestion-botones">
          <button type="submit" className="datos-boton" aria-disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar la hora'}
          </button>
        </div>
      </form>
      <p role="status">{listo && `✓ Lo miramos el ${cuando(f.revisar_en)}.`}</p>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

export function UnFrenoPuesto({ freno, alVolver }: { freno: FrenoPuesto; alVolver: () => void }) {
  const [f, setF] = useState(freno);
  const [probado, setProbado] = useState(false);
  const [paso, setPaso] = useState<'ver' | 'volver' | 'codigo'>('ver');
  const [fallo, setFallo] = useState<string | null>(null);
  const [sacado, setSacado] = useState<{ desde: string; hasta: string; avisados: number } | null>(null);

  if (sacado !== null) {
    return (
      <>
        <TituloDePantalla key="sacado" nivel={2}>Listo</TituloDePantalla>
        <p>El freno se sacó.</p>
        {/* Con otro freno puesto en el mismo lugar, a los comercios no les cambia nada. */}
        <p>{sacado.avisados > 0 ? `✓ ${yaEntran(f)}` : f.comercios === 0 ? 'Ahí todavía no se puede comprar.' : 'Todavía no entran pedidos: hay otro freno puesto que alcanza a este lugar.'}</p>
        <Datos filas={[['Estuvo frenado', cuantoDuro(sacado.desde, sacado.hasta)], ['Avisamos a', aCuantos(sacado.avisados)]]} />
        <p className="datos-nota">Queda en el registro el lugar, el motivo y las horas.</p>
        <div className="gestion-botones">
          <button type="button" className="datos-boton" onClick={alVolver}>
            Volver a los frenos
          </button>
          <a className="datos-enlace" href="#/gestion">
            Volver a Gestión
          </a>
        </div>
      </>
    );
  }
  if (paso === 'codigo') {
    return (
      <>
        <TituloDePantalla key="codigo" nivel={2}>Comprobemos que sos vos</TituloDePantalla>
        <p>Vas a sacar el freno de {f.alcance === 'todo' ? 'todos los lugares' : nombreDe(f)}.</p>
        <PedirCodigo<{ desde: string; hasta: string; avisados: number }>
          boton="Volver a recibir pedidos"
          mandar={(codigo) => mandar('DELETE', caminoDeUnFreno(f.id), { probado: true, codigo })}
          alGuardar={setSacado}
          alVolver={() => setPaso('volver')}
          sinCodigos="sacar el freno"
          porQue={fallaDelFrenoDeLugar}
        />
      </>
    );
  }
  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a los frenos
      </button>
      <TituloDePantalla key={paso} nivel={2}>Pedidos frenados</TituloDePantalla>
      <p className="datos-nota">Desde el {cuando(f.desde)}.</p>
      <p>{siguenFrenados(f)}</p>
      {yaEsHora(f) && (
        <p>
          <strong>Ya es la hora de mirarlo.</strong> Si se arregló, sacá el freno. Si no, elegí otra hora.
        </p>
      )}
      <h3>Cómo viene</h3>
      <Datos
        filas={[
          ['Dónde', nombreDe(f)],
          ['Motivo', porQue(f)],
          ['Comercios que venden', cuantosComercios(f.comercios)],
          ['Lo miramos', cuando(f.revisar_en)],
        ]}
      />
      <p>Los aceptados hay que entregarlos igual.</p>
      <MirarloDespues f={f} alGuardar={(revisar_en) => setF({ ...f, revisar_en })} />
      <h3>Sacar el freno</h3>
      <p>Antes hacé un pedido de prueba y fijate que llegue.</p>
      <form
        className="gestion-paso"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          setFallo(probado ? null : 'Primero probá que ande y marcalo.');
          if (probado) setPaso('codigo');
        }}
      >
        <label className="gestion-opcion">
          <input type="checkbox" checked={probado} onChange={(e) => setProbado(e.target.checked)} />
          Lo probé y anda
        </label>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal">
            Volver a recibir pedidos
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo} texto={fallo} vencida={false} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function Sacados({ sacados }: { sacados: FrenoSacado[] }) {
  if (sacados.length === 0) return null;
  return (
    <section>
      <h2>Los de los últimos 90 días</h2>
      <ul>
        {sacados.map((f) => (
          <li key={f.id}>
            <strong>{nombreDe(f)}</strong> · {porQue(f)}. Desde el {cuando(f.desde)}, {cuantoDuro(f.desde, f.hasta)}.
          </li>
        ))}
      </ul>
    </section>
  );
}

function LosFrenosDelLugar({ lugar, alIngresar, alElegirLugar }: { lugar: string; alIngresar: () => void; alElegirLugar?: () => void }) {
  const lectura = useLectura(leerFrenos, caminoDeFrenos(lugar));
  const [abierto, setAbierto] = useState<FrenoPuesto | null>(null);
  const [poniendo, setPoniendo] = useState(false);
  const volver = () => {
    setAbierto(null);
    setPoniendo(false);
    lectura.reintentar();
    document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
  };

  if (abierto !== null) return <UnFrenoPuesto key={abierto.id} freno={abierto} alVolver={volver} />;
  if (lectura.falla?.causa === 'sesionVencida') {
    return (
      <IngresarCuenta
        motivo="Tu sesión se venció. Ingresá de nuevo para seguir."
        tomaElFoco
        onListo={() => {
          lectura.reintentar();
          alIngresar();
        }}
        onCancelar={() => {
          window.location.hash = '#mas';
        }}
      />
    );
  }
  return (
    <>
      {!poniendo && (
        <SeccionDeLectura<{ data: LosFrenos }>
          id={LISTA}
          titulo="Frenos puestos"
          lectura={lectura}
          espera="Cargando los frenos…"
          vacio="No hay ningún lugar frenado."
          estaVacia={({ data }) => data.puestos.length === 0}
          lleno={({ data }) => (
            <ul>
              {data.puestos.map((f) => (
                <li key={f.id}>
                  <button type="button" className="gestion-fila" onClick={() => setAbierto(f)}>
                    {yaEsHora(f) && <span className="datos-nota">Ya es la hora de mirarlo</span>}
                    <strong>{nombreDe(f)}</strong>
                    <span>
                      {porQue(f)} · desde el {cuando(f.desde)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        />
      )}
      {lectura.datos !== null && <PonerUnFreno opciones={lectura.datos.data.donde} alAbrir={setPoniendo} alPoner={volver} alElegirLugar={alElegirLugar} />}
      {lectura.datos !== null && !poniendo && <Sacados sacados={lectura.datos.data.sacados} />}
    </>
  );
}

export default function PantallaFrenarLugar({ elegido, onElegirLugar }: { elegido: LugarElegido | null; onElegirLugar?: () => void }) {
  // Sin lugar elegido se muestra Capital, como en el resto; no queda marcado.
  const lugar = elegido === null ? 'capital' : claveDe(elegido);
  return (
    <SoloQuienModera titulo="Frenar los pedidos de un lugar" para="Corta los pedidos nuevos sin apagar la vidriera." espera="Cargando los frenos…" soloAdministra>
      {(alIngresar) => <LosFrenosDelLugar key={lugar} lugar={lugar} alIngresar={alIngresar} alElegirLugar={onElegirLugar} />}
    </SoloQuienModera>
  );
}
