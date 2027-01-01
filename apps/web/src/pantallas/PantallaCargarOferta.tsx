/**
 * Qué querés ofrecer y Cargar una oferta (5.8, parte B): una nueva, un borrador
 * de este teléfono o una que ya está. Con el titular comprobado se publica en el
 * momento; por dónde salió lo dice el servidor y no esta pantalla.
 */
import { useRef, useState, type FormEvent } from 'react';
import type { FaltaParaPublicar } from '@delocalsoy/contracts';
import { useSesion } from '../components/artefactos/SesionProvider';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { CamposDeOferta } from '../components/ofertas/CamposDeOferta';
import { LoQueLeFalta } from '../components/ofertas/LoQueLeFalta';
import '../components/ofertas/ofertas.css';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { MAXIMO_DE_BORRADORES, borrarBorrador, claveNueva, guardarBorrador, leerBorradores } from '../lib/borradoresDeOfertas';
import {
  asiSeVaAVer,
  formularioDe,
  formularioVacio,
  loQueCambio,
  queFaltaSegunElServidor,
  revisarOferta,
  type Donde,
  type Formulario,
  type QueFaltaEnLaOferta,
  type TipoDeOferta,
} from '../lib/cargarOferta';
import { useArbolLugares } from '../lib/catalogoLugares';
import { nombreDepartamento } from '../lib/departamentos';
import {
  cambiarOferta,
  conSuCambio,
  hashMisOfertas,
  hashNuevaOferta,
  leerMiComercio,
  leerMisOfertas,
  porQueEspera,
  porQueNoLaOferta,
  publicarOferta,
  seArreglaCorrigiendo,
  type MisOfertas,
  type OfertaMia,
  type Salio,
} from '../lib/misOfertas';
import { hashPromociones } from '../lib/promociones';
import { MI_COMERCIO, hashEsMio, type MiComercio } from '../lib/titulares';

const TIPOS: ReadonlyArray<readonly [TipoDeOferta, string, string]> = [
  ['producto', 'Un producto', 'Algo que se vende por unidad, por kilo o por litro.'],
  ['comida', 'Comida para hoy', 'Un plato o una vianda, con hora para pedir.'],
  ['trabajo', 'Un trabajo u oficio', 'Arreglos, instalaciones, limpieza, fletes.'],
];
const TITULO_DE: Record<TipoDeOferta, string> = { producto: 'Nueva oferta', comida: 'Comida para hoy', trabajo: 'Un trabajo u oficio' };

const Renglon = ({ titulo, detalle }: { titulo: string; detalle: string }) => (
  <>
    <strong>{titulo}</strong>
    <span>{detalle}</span>
  </>
);

/** Un enlace por tipo, o un botón si se está completando una que ya está. */
function ElegirTipo({ comercioId, alElegir }: { comercioId: string; alElegir?: (tipo: TipoDeOferta) => void }) {
  return (
    <>
      <p>Cada cosa pide datos distintos.</p>
      <ul className="oferta-tipos">
        {TIPOS.map(([tipo, titulo, detalle]) => (
          <li key={tipo}>
            {alElegir === undefined ? (
              <a href={hashNuevaOferta(comercioId, tipo)}>
                <Renglon titulo={titulo} detalle={detalle} />
              </a>
            ) : (
              <button type="button" onClick={() => alElegir(tipo)}>
                <Renglon titulo={titulo} detalle={detalle} />
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className="datos-nota">Las clases, los alquileres y los turnos se suman después de abrir.</p>
    </>
  );
}

const diaCorto = (dia: string): string => dia.split('-').reverse().slice(0, 2).join('/');

/** Cómo quedó, según lo que contestó el servidor. */
function Listo({ c, salio, eraCambio, seVeia }: { c: MiComercio; salio: Salio; eraCambio: boolean; seVeia: boolean }) {
  const { oferta, camino, freno, falta } = salio;
  const hoy = new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 10);
  const mas = oferta.vigencia_desde !== null && oferta.vigencia_desde > hoy;
  const nombre = `«${oferta.nombre}»`;
  return (
    <>
      {/* Con otra clave que el del formulario: si React lo reusa, el foco no llega. */}
      <TituloDePantalla key="listo" nivel={2}>
        {camino === 'espera'
          ? seVeia
            ? 'Tu cambio espera una revisión'
            : `${nombre} espera una revisión`
          : camino === 'publicada'
            ? mas
              ? `✓ ${nombre} se va a ver desde el ${diaCorto(oferta.vigencia_desde!)}`
              : `✓ ${nombre} ya se ve`
            : '✓ Se guardó'}
      </TituloDePantalla>
      {camino === 'espera' && (
        <>
          {freno !== null && <p>{porQueEspera(freno)}</p>}
          <p>{seVeia ? 'Lo mira una persona. Mientras tanto se ve la de antes.' : 'La mira una persona antes de que se vea.'} Te avisamos.</p>
          {freno !== null && seArreglaCorrigiendo(freno) && <p>Si sacás eso, sale en el momento.</p>}
        </>
      )}
      {camino === 'publicada' && !mas && <p>La ven los vecinos desde ahora. La cambiás o la retirás cuando quieras, sin explicar por qué.</p>}
      {camino === 'guardada' &&
        (falta.length > 0 ? (
          <>
            <p>Todavía no se ve: a tu comercio le falta algo.</p>
            <LoQueLeFalta falta={falta} comercioId={c.comercio_id} />
          </>
        ) : (
          <p>{nombre} no se ve por ahora. En «Mis ofertas» ves por qué y qué podés hacer.</p>
        ))}
      <div className="gestion-botones">
        <a className="datos-boton datos-enlace" href={hashMisOfertas(c.comercio_id)}>
          Ir a mis ofertas
        </a>
        {!eraCambio && (
          <a className="datos-boton datos-enlace" href={hashNuevaOferta(c.comercio_id)}>
            Ofrecer otra cosa
          </a>
        )}
      </div>
    </>
  );
}

function Formular({
  c,
  cuenta,
  inicial,
  borradorId,
  oferta,
}: {
  c: MiComercio;
  cuenta: string;
  inicial: Formulario;
  borradorId?: string;
  /** La que se está cambiando. */
  oferta?: OfertaMia;
}) {
  const [f, setF] = useState(inicial);
  const [mal, setMal] = useState<QueFaltaEnLaOferta | null>(null);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [falta, setFalta] = useState<FaltaParaPublicar[]>([]);
  const [mandando, setMandando] = useState(false);
  const [listo, setListo] = useState<Salio | null>(null);
  const [borrador, setBorrador] = useState<string | null>(null);
  // Una sola por formulario: con la misma, el servidor no publica dos veces.
  const clave = useRef(borradorId ?? null);
  const laClave = () => (clave.current ??= claveNueva());
  const vista = asiSeVaAVer(f);

  const { catalogo } = useArbolLugares(Boolean(c.subnodo_key));
  const donde: Donde = {
    departamento: { clave: c.nodo_key, nombre: nombreDepartamento(c.nodo_key) ?? 'el departamento' },
    lugar: c.subnodo_key ? { clave: c.subnodo_key, nombre: catalogo?.buscarPorClave(c.subnodo_key)?.nombre ?? 'el lugar del comercio' } : null,
  };

  const decir = (que: QueFaltaEnLaOferta) => {
    setMal(que);
    // Lo que falta puede estar en una parte que recién aparece.
    requestAnimationFrame(() => document.getElementById(`oferta-${que.campo}`)?.focus());
  };

  const cambiar = (cambio: Partial<Formulario>) => {
    setF((antes) => ({ ...antes, ...cambio }));
    // Ya lo está corrigiendo: el cartel de antes no dice nada.
    if (mal !== null && mal.campo in cambio) setMal(null);
  };

  const guardar = (): boolean => {
    const como = guardarBorrador(cuenta, c.comercio_id, { id: laClave(), guardado: new Date().toISOString(), oferta: f });
    setBorrador(
      como === 'guardado'
        ? '✓ Borrador guardado en este teléfono. Todavía no la ve nadie más.'
        : como === 'hay_muchos'
          ? `Ya tenés ${MAXIMO_DE_BORRADORES} borradores en este teléfono. Publicá o borrá uno y probá de nuevo.`
          : 'Este navegador no nos deja guardar. Si salís de acá, lo que escribiste se pierde.',
    );
    return como === 'guardado';
  };

  const mandar = async (e: FormEvent) => {
    e.preventDefault();
    setFallo(null);
    setFalta([]);
    setBorrador(null);
    const r = revisarOferta(f);
    if ('falta' in r) {
      decir(r.falta);
      return;
    }
    setMal(null);
    setMandando(true);
    const salio =
      oferta === undefined
        ? await publicarOferta(c.comercio_id, laClave(), r.cuerpo)
        : await cambiarOferta(oferta.id, oferta.version, loQueCambio(r.cuerpo, conSuCambio(oferta)));
    setMandando(false);
    if (salio.ok) {
      if (oferta === undefined) borrarBorrador(cuenta, c.comercio_id, laClave());
      setListo(salio);
      return;
    }
    if (salio.deLaOferta.length > 0) {
      decir({ ...queFaltaSegunElServidor(salio.deLaOferta[0].campo), texto: porQueNoLaOferta(salio, oferta === undefined ? 'nueva' : 'cambio') });
      return;
    }
    setFalta(salio.delComercio);
    setFallo({ texto: porQueNoLaOferta(salio, oferta === undefined ? 'nueva' : 'cambio'), vencida: salio.fallo.estado === 401 });
    // Falta algo que se resuelve en otra pantalla: lo escrito no se pierde.
    if (oferta === undefined && salio.fallo.estado === 409) guardar();
  };

  if (listo !== null) {
    return <Listo c={c} salio={listo} eraCambio={oferta !== undefined} seVeia={listo.oferta.estado === 'aprobado'} />;
  }
  return (
    <>
      {oferta !== undefined && oferta.promocion !== null && (
        <p>
          Esta oferta tiene una promoción sin terminar: mientras dure, el precio y cuánto trae no se cambian.{' '}
          <a className="datos-enlace" href={hashPromociones(c.comercio_id)}>
            Ver o apagar la promoción
          </a>
        </p>
      )}
      <form className="gestion-paso" onSubmit={(e) => void mandar(e)} noValidate>
        {oferta !== undefined && <p>No hace falta explicar el cambio. El historial anota qué cambió y cuándo.</p>}
        <CamposDeOferta f={f} alCambiar={cambiar} mal={mal?.campo ?? null} donde={donde} esNueva={oferta === undefined} />
        <section className="oferta-vista" aria-labelledby="oferta-vista">
          <h3 id="oferta-vista">Así se va a ver</h3>
          <p>
            <strong>{vista.nombre}</strong>
          </p>
          <p>{vista.renglon}</p>
        </section>
        {mal !== null && (
          <div className="gestion-falla" role="alert">
            <p>{mal.texto}</p>
          </div>
        )}
        <p role="status">{borrador}</p>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" disabled={mandando}>
            {mandando ? 'Publicando…' : oferta === undefined ? 'Publicar' : 'Guardar y publicar'}
          </button>
          {oferta === undefined && (
            <button type="button" className="datos-boton" onClick={guardar}>
              Guardar borrador en este teléfono
            </button>
          )}
          <a className="datos-enlace" href={hashMisOfertas(c.comercio_id)}>
            Cancelar
          </a>
        </div>
      </form>
      {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
      {fallo !== null && <NoSeGuardo {...fallo} alIngresar={() => setFallo(null)} />}
      {falta.length > 0 && <LoQueLeFalta falta={falta} comercioId={c.comercio_id} />}
    </>
  );
}

interface Props {
  comercioId: string;
  /** Una nueva. Sin esto ni lo demás, se pregunta qué es. */
  tipo: TipoDeOferta | null;
  borradorId: string | null;
  ofertaId: string | null;
}

const leerParaUnaNueva = async (id: string): Promise<MisOfertas> => ({ mio: await leerMiComercio(id), ofertas: null });

function NoEsta({ texto, comercioId }: { texto: string; comercioId: string }) {
  return (
    <>
      <p>{texto}</p>
      <a className="datos-enlace" href={hashMisOfertas(comercioId)}>
        Ir a mis ofertas
      </a>
    </>
  );
}

function Cargar({ comercioId, tipo, borradorId, ofertaId }: Props) {
  const lectura = useLectura(ofertaId === null ? leerParaUnaNueva : leerMisOfertas, comercioId);
  const { estado, refrescar } = useSesion();
  const cuenta = estado.tipo === 'sesion' ? estado.usuario.id : '';
  const [queEs, setQueEs] = useState<TipoDeOferta | null>(null);
  const [borrador] = useState(() => (borradorId === null ? null : (leerBorradores(cuenta, comercioId).find((b) => b.id === borradorId) ?? null)));
  // Sin sesión, `ConMiCuenta` la pide y después se vuelve a leer.
  const ingresar = () => {
    document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
    void refrescar().catch(() => lectura.reintentar());
  };

  const formulario = (c: MiComercio, ofertas: OfertaMia[] | null) => {
    if (ofertaId !== null) {
      const oferta = ofertas?.find((o) => o.id === ofertaId);
      if (oferta === undefined) return <NoEsta texto="No encontramos esta oferta entre las tuyas." comercioId={comercioId} />;
      const de = oferta.tipo ?? queEs;
      // Las que cargó otra persona no dicen qué son.
      return de === null ? <ElegirTipo comercioId={comercioId} alElegir={setQueEs} /> : <Formular c={c} cuenta={cuenta} inicial={formularioDe(conSuCambio(oferta), de)} oferta={oferta} />;
    }
    if (borradorId !== null) {
      return borrador === null ? (
        <NoEsta texto="Este borrador no está en este teléfono, o ya se publicó." comercioId={comercioId} />
      ) : (
        <Formular c={c} cuenta={cuenta} inicial={{ ...formularioVacio(borrador.oferta.tipo), ...borrador.oferta }} borradorId={borrador.id} />
      );
    }
    return tipo === null ? <ElegirTipo comercioId={comercioId} /> : <Formular c={c} cuenta={cuenta} inicial={formularioVacio(tipo)} />;
  };

  return (
    <SeccionDeLectura<MisOfertas>
      id="cargar-oferta-comercio"
      titulo={lectura.datos?.mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      alVencerse={ingresar}
      espera="Un momento…"
      vacio="Este comercio no está entre los tuyos."
      estaVacia={(d) => d.mio === null}
      lleno={({ mio, ofertas }) =>
        mio!.estado === 'comprobado' ? (
          formulario(mio!, ofertas)
        ) : (
          <>
            <p>Primero hay que comprobar que sos titular. Después publicás en el momento.</p>
            <a className="datos-enlace" href={MI_COMERCIO}>
              Ver cómo va en Mi comercio
            </a>
          </>
        )
      }
    >
      {lectura.estado === 'listo' && lectura.datos.mio === null && (
        <p>
          <a className="datos-enlace" href={hashEsMio(comercioId)}>
            Es mi comercio
          </a>
        </p>
      )}
    </SeccionDeLectura>
  );
}

export default function PantallaCargarOferta(props: Props) {
  const { comercioId, tipo, borradorId, ofertaId } = props;
  const titulo = ofertaId !== null ? 'Editar una oferta' : borradorId !== null ? 'Seguir el borrador' : tipo === null ? '¿Qué querés ofrecer?' : TITULO_DE[tipo];
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={tipo === null ? hashMisOfertas(comercioId) : hashNuevaOferta(comercioId)}>
          {tipo === null ? 'Mis ofertas' : 'Elegir otra cosa'}
        </a>
      </p>
      <TituloDePantalla>{titulo}</TituloDePantalla>
      <ConMiCuenta para="Para cargar una oferta necesitás ingresar." volver={MI_COMERCIO}>
        <Cargar {...props} />
      </ConMiCuenta>
    </div>
  );
}
