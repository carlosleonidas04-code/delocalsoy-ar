/**
 * Promociones (5.8, parte C; D-MA-2): las que están en marcha, apagarlas y poner
 * otra. El precio tachado no se escribe: lo dice el servidor.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PROMOCION } from '@delocalsoy/contracts';
import { useSesion } from '../components/artefactos/SesionProvider';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import '../components/ofertas/ofertas.css';
import { Preguntar } from '../components/ofertas/Preguntar';
import { DiaUHora, UnaDeLaLista, UnaDeVarias } from '../components/ofertas/Preguntas';
import { Campo } from '../components/titulares/CamposDeQuienVende';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { diaEnSanJuan, enCentavos, precioEnPalabras } from '../lib/cargarOferta';
import { hashMisOfertas, leerMisOfertas, type MisOfertas, type OfertaMia } from '../lib/misOfertas';
import { precio } from '../lib/ofertasFrenadas';
import {
  apagarPromocion,
  fecha,
  hashNuevaPromocion,
  hashPromociones,
  leerPrecioDeAntes,
  ponerPromocion,
  porQueNoLaPromocion,
  promocionVacia,
  puedeTenerPromocion,
  queEs,
  renglonDe,
  revisarPromocion,
  sinPrecioDeAntes,
  type FaltaEnPromocion,
  type FormularioDePromocion,
  type PrecioDeAntes,
  type PromocionPropia,
} from '../lib/promociones';
import { MI_COMERCIO, hashQuienVende, type MiComercio } from '../lib/titulares';

type ConPromocion = OfertaMia & { promocion: PromocionPropia };

function UnaPromocion({ o, alApagar }: { o: ConPromocion; alApagar: (hecho: string) => void }) {
  const [preguntando, setPreguntando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const p = o.promocion;
  const empezo = p.desde <= diaEnSanJuan();
  const vuelve = p.forma === 'precio' ? ` El precio vuelve a ${precio(o.precio_centavos)}.` : '';

  const apagar = async () => {
    setFallo(null);
    setOcupado(true);
    const r = await apagarPromocion(o.id);
    setOcupado(false);
    if (r.ok) alApagar(`✓ La promoción de «${o.nombre}» quedó apagada.`);
    else setFallo({ texto: porQueNoLaPromocion(r, 'apagar'), vencida: r.estado === 401 });
  };
  return (
    <li>
      <h3>{o.nombre}</h3>
      <p>{queEs(p)}</p>
      <p>{renglonDe(p)}</p>
      <p>
        Se apaga sola al terminar el {fecha(p.hasta)}.{vuelve}
      </p>
      {preguntando ? (
        <Preguntar
          pregunta={empezo ? `¿La apagamos ahora?${vuelve} Quien ya encargó mantiene el suyo.` : '¿La sacamos? Todavía no empezó.'}
          si={empezo ? 'Sí, apagarla' : 'Sí, sacarla'}
          ocupado={ocupado}
          alConfirmar={() => void apagar()}
          alVolver={() => {
            setPreguntando(false);
            requestAnimationFrame(() => boton.current?.focus());
          }}
        />
      ) : (
        <div className="gestion-botones">
          <button type="button" ref={boton} className="datos-boton" onClick={() => setPreguntando(true)}>
            {empezo ? 'Apagarla ahora' : 'Sacarla'}
            <span className="sr-only">: {o.nombre}</span>
          </button>
        </div>
      )}
      {fallo !== null && <NoSeGuardo {...fallo} alIngresar={() => setFallo(null)} />}
    </li>
  );
}

function LasPromociones({ c, ofertas, alHacer }: { c: MiComercio; ofertas: OfertaMia[]; alHacer: (hecho: string) => void }) {
  const hoy = diaEnSanJuan();
  const con = ofertas.filter((o): o is ConPromocion => o.promocion !== null);
  const grupos = [
    ['En marcha', con.filter((o) => o.promocion.desde <= hoy)],
    ['Para más adelante', con.filter((o) => o.promocion.desde > hoy)],
  ] as const;
  return (
    <>
      <p>La ponés vos, con tu nombre y con fecha de fin. No cambia tu lugar en ninguna lista.</p>
      {con.length === 0 && <p>No tenés ninguna promoción.</p>}
      {grupos.map(
        ([titulo, suyas]) =>
          suyas.length > 0 && (
            <section key={titulo} aria-label={titulo}>
              <h2>
                {titulo} ({suyas.length})
              </h2>
              <ul className="ofertas-mias">
                {suyas.map((o) => (
                  <UnaPromocion key={o.id} o={o} alApagar={alHacer} />
                ))}
              </ul>
            </section>
          ),
      )}
      <p>
        <a className="datos-boton datos-enlace gestion-principal" href={hashNuevaPromocion(c.comercio_id)}>
          {con.length === 0 ? 'Poner una promoción' : 'Poner otra promoción'}
        </a>
      </p>
    </>
  );
}

function Listo({ c, o, p }: { c: MiComercio; o: OfertaMia; p: PromocionPropia }) {
  const hoy = diaEnSanJuan();
  return (
    <>
      <TituloDePantalla key="listo" nivel={2}>
        {p.desde > hoy ? `✓ La promoción de «${o.nombre}» se va a ver desde el ${fecha(p.desde)}` : `✓ La promoción de «${o.nombre}» ya se ve`}
      </TituloDePantalla>
      <p>{queEs(p)}</p>
      <p>{renglonDe(p)}</p>
      <p>Se apaga sola al terminar el {fecha(p.hasta)}. Mientras dure, el precio de la oferta y cuánto trae no se cambian.</p>
      <a className="datos-boton datos-enlace" href={hashPromociones(c.comercio_id)}>
        Ir a promociones
      </a>
    </>
  );
}

function Formular({ c, ofertas, ofertaId }: { c: MiComercio; ofertas: OfertaMia[]; ofertaId: string | null }) {
  const pueden = ofertas.filter(puedeTenerPromocion);
  const pedida = ofertas.find((o) => o.id === ofertaId);
  const [cual, setCual] = useState(pueden.some((o) => o.id === ofertaId) ? ofertaId! : '');
  const [f, setF] = useState(() => promocionVacia(diaEnSanJuan()));
  const [mal, setMal] = useState<FaltaEnPromocion | { campo: 'oferta'; texto: string } | null>(null);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [mandando, setMandando] = useState(false);
  const [listo, setListo] = useState<PromocionPropia | null>(null);
  const oferta = pueden.find((o) => o.id === cual) ?? null;
  const lectura = useLectura(leerPrecioDeAntes, oferta?.id ?? null);
  const antes: PrecioDeAntes | null = lectura.estado === 'listo' ? lectura.datos : null;

  if (pueden.length === 0) {
    return (
      <>
        <p>Para poner una promoción hace falta una oferta a la vista, completa y con precio, que no tenga otra sin terminar.</p>
        <a className="datos-enlace" href={hashMisOfertas(c.comercio_id)}>
          Ir a mis ofertas
        </a>
      </>
    );
  }
  if (listo !== null && oferta !== null) return <Listo c={c} o={oferta} p={listo} />;

  const decir = (que: NonNullable<typeof mal>) => {
    setMal(que);
    requestAnimationFrame(() => document.getElementById(`promocion-${que.campo}`)?.focus());
  };
  const cambiar = (cambio: Partial<FormularioDePromocion>) => {
    setF((a) => ({ ...a, ...cambio }));
    if (mal !== null && mal.campo in cambio) setMal(null);
  };
  const de = (campo: keyof FormularioDePromocion) => ({ id: `promocion-${campo}`, mal: mal?.campo === campo, valor: f[campo], alCambiar: (v: string) => cambiar({ [campo]: v }) });

  const mandar = async (e: FormEvent) => {
    e.preventDefault();
    setFallo(null);
    if (oferta === null) return decir({ campo: 'oferta', texto: 'Elegí de qué oferta es.' });
    const r = revisarPromocion(f, oferta, antes, diaEnSanJuan());
    if ('campo' in r) return decir(r);
    setMal(null);
    setMandando(true);
    const salio = await ponerPromocion(oferta.id, r.cuerpo);
    setMandando(false);
    if (salio.ok) setListo(salio.datos);
    else setFallo({ texto: porQueNoLaPromocion(salio, 'poner'), vencida: salio.estado === 401 });
  };

  const centavos = enCentavos(f.precio);
  const cuanto = f.forma === 'llevas_pagas' ? (f.lleva === '' || f.paga === '' ? 'Falta cuántas llevan y cuántas pagan' : `Llevás ${f.lleva} y pagás ${f.paga}`) : centavos === null ? 'Falta el precio' : precio(centavos);
  return (
    <>
      {pedida !== undefined && !puedeTenerPromocion(pedida) && <p>«{pedida.nombre}» no puede tener una promoción ahora: ya tiene otra, no se ve o le falta el precio.</p>}
      <form className="gestion-paso" onSubmit={(e) => void mandar(e)} noValidate>
        <UnaDeLaLista
          id="promocion-oferta"
          titulo="¿De qué oferta?"
          sinElegir="Elegí una"
          mal={mal?.campo === 'oferta'}
          opciones={pueden.map((o) => [o.id, o.nombre] as const)}
          valor={cual}
          alElegir={(v) => {
            setCual(v);
            setMal(null);
          }}
        />
        {oferta !== null && <p>Precio de hoy: {precioEnPalabras(oferta)}</p>}
        <UnaDeVarias
          {...de('forma')}
          titulo="¿Qué promoción es?"
          opciones={[
            ['precio', 'Un precio más bajo'],
            ['llevas_pagas', 'Llevás más y pagás menos'],
          ]}
          alElegir={(v) => cambiar({ forma: v as FormularioDePromocion['forma'] })}
        />
        {f.forma === 'precio' && (
          <>
            {antes?.precio_antes_centavos === null ? (
              <p role="status">{sinPrecioDeAntes(antes)} Mientras tanto podés poner «Llevás más y pagás menos», que no tiene tachado.</p>
            ) : (
              <Campo {...de('precio')} titulo="Precio con la promoción" largo={20} teclado="decimal" />
            )}
            {lectura.estado === 'falla' && (
              <div className="gestion-falla" role="alert">
                <p>No pudimos leer el precio de antes. Igual podés publicar: si no se puede, te lo decimos.</p>
                <button type="button" className="datos-boton" onClick={lectura.reintentar}>
                  Probar de nuevo
                </button>
              </div>
            )}
            <p className="datos-nota">
              {antes?.precio_antes_centavos != null && `El tachado va a ser ${precio(antes.precio_antes_centavos)}. `}
              Sale solo: es el precio más bajo que tuvo la oferta en sus últimos 7 días a la vista sin promoción, mirando hasta 30 días atrás. El de la promoción tiene que ser más bajo que ese y que el de hoy.
            </p>
            {oferta?.cuotas != null && <p className="datos-nota">Mientras dure no se muestran las cuotas: están calculadas sobre el precio de siempre.</p>}
          </>
        )}
        {f.forma === 'llevas_pagas' && (
          <div className="oferta-dos">
            <div>
              <Campo {...de('lleva')} titulo="Cuántas lleva" largo={2} teclado="numeric" />
            </div>
            <div>
              <Campo {...de('paga')} titulo="Cuántas paga" largo={2} teclado="numeric" />
            </div>
          </div>
        )}
        <div className="oferta-dos">
          <DiaUHora {...de('desde')} titulo="Desde" tipo="date" />
          <DiaUHora {...de('hasta')} titulo="Hasta" tipo="date" />
        </div>
        <p className="datos-nota">Hace falta la fecha de fin. Ese día, al terminar, se apaga sola. Dura {PROMOCION.dura} días como mucho.</p>
        <Campo {...de('limite')} titulo="¿Hay un límite? (opcional)" ayuda="Ej.: hasta 20 docenas por día. No se puede atar un sorteo a una compra." largo={PROMOCION.limite} />
        <section className="oferta-vista" aria-labelledby="promocion-vista">
          <h3 id="promocion-vista">Así se va a ver</h3>
          <p>
            <strong>{oferta?.nombre ?? 'Tu oferta'}</strong>
          </p>
          <p>
            {cuanto}
            {f.forma === 'precio' && centavos !== null && antes?.precio_antes_centavos != null && (
              <>
                {' · antes '}
                <s>{precio(antes.precio_antes_centavos)}</s>
              </>
            )}
          </p>
          <p>
            {f.hasta === '' ? 'Falta la fecha de fin' : `Hasta el ${fecha(f.hasta)}`} · la pone {c.titulo}
          </p>
        </section>
        <p className="datos-nota">Se publica con la frase que pide la ley y un enlace: «PARA MÁS INFORMACIÓN O LIMITACIONES APLICABLES CONSULTE EN LOS DATOS DE QUIEN VENDE».</p>
        <p>
          <a className="datos-enlace" href={hashQuienVende(c.comercio_id)}>
            Qué datos tuyos se ven
          </a>
        </p>
        {mal !== null && (
          <div className="gestion-falla" role="alert">
            <p>{mal.texto}</p>
          </div>
        )}
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" disabled={mandando}>
            {mandando ? 'Publicando…' : 'Publicar la promoción'}
          </button>
          <a className="datos-enlace" href={hashPromociones(c.comercio_id)}>
            Cancelar
          </a>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

interface Props {
  comercioId: string;
  nueva: boolean;
  /** De la que se vino. */
  ofertaId: string | null;
}

function Promociones({ comercioId, nueva, ofertaId }: Props) {
  const lectura = useLectura(leerMisOfertas, comercioId);
  const { refrescar } = useSesion();
  const [hecho, setHecho] = useState('');
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (hecho !== '' && lectura.estado === 'cargando') aviso.current?.focus();
  }, [hecho, lectura.estado]);
  return (
    <SeccionDeLectura<MisOfertas>
      id="promociones-comercio"
      titulo={lectura.datos?.mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      alVencerse={() => {
        document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
        void refrescar().catch(() => lectura.reintentar());
      }}
      espera="Cargando tus promociones…"
      vacio="Este comercio no está entre los tuyos."
      estaVacia={(d) => d.mio === null}
      antes={
        <p ref={aviso} role="status" tabIndex={-1}>
          {hecho}
        </p>
      }
      lleno={({ mio, ofertas }) =>
        ofertas === null ? (
          <>
            <p>Primero hay que comprobar que sos titular. Después podés publicar y poner promociones.</p>
            <a className="datos-enlace" href={MI_COMERCIO}>
              Ver cómo va en Mi comercio
            </a>
          </>
        ) : nueva ? (
          <Formular c={mio!} ofertas={ofertas} ofertaId={ofertaId} />
        ) : (
          <LasPromociones
            c={mio!}
            ofertas={ofertas}
            alHacer={(que) => {
              setHecho(que);
              lectura.reintentar();
            }}
          />
        )
      }
    />
  );
}

export default function PantallaPromociones(props: Props) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={props.nueva ? hashPromociones(props.comercioId) : hashMisOfertas(props.comercioId)}>
          {props.nueva ? 'Promociones' : 'Mis ofertas'}
        </a>
      </p>
      <TituloDePantalla>{props.nueva ? 'Poner una promoción' : 'Promociones'}</TituloDePantalla>
      <ConMiCuenta para="Para ver tus promociones necesitás ingresar." volver={MI_COMERCIO}>
        <Promociones key={String(props.nueva)} {...props} />
      </ConMiCuenta>
    </div>
  );
}
