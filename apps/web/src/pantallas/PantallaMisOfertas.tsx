/**
 * Mi comercio · ofertas (5.8, parte B): lo que se ve, lo que espera y lo que hay
 * que corregir, con los borradores de este teléfono. Se dice cómo está hoy y se
 * retira con un toque; el historial queda.
 */
import { useEffect, useRef, useState } from 'react';
import { useSesion } from '../components/artefactos/SesionProvider';
import '../components/datos/datos.css';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { LoQueLeFalta } from '../components/ofertas/LoQueLeFalta';
import '../components/ofertas/ofertas.css';
import { Preguntar } from '../components/ofertas/Preguntar';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { borrarBorrador, leerBorradores, type Borrador } from '../lib/borradoresDeOfertas';
import { COMO_ESTA_HOY, HOY_EN_PALABRAS, asiSeVaAVer, diaEnSanJuan, precioEnPalabras } from '../lib/cargarOferta';
import { fechaYHora } from '../lib/fechas';
import {
  GRUPOS,
  cambiarOferta,
  confirmada,
  conSuCambio,
  decirComoEsta,
  grupoDe,
  hashBorrador,
  hashEditarOferta,
  hashNuevaOferta,
  leerMisOfertas,
  porQueNoLaOferta,
  queTiene,
  retirarOferta,
  sePuedeRepetir,
  sePuedeRetirar,
  sePuedeVolver,
  volverAPublicar,
  type MisOfertas,
  type NoSalio,
  type OfertaMia,
  type Salio,
} from '../lib/misOfertas';
import { fecha, hashNuevaPromocion, hashPromociones, puedeTenerPromocion } from '../lib/promociones';
import { LO_QUE_SE_DECIDIO, MI_COMERCIO, hashEsMio, type MiComercio } from '../lib/titulares';
import { hashMiVidriera } from '../lib/vidriera';

const TITULO = 'mis-ofertas-comercio';
type Accion = () => Promise<Salio | NoSalio>;

function UnaOferta({ c, o, alHacer }: { c: MiComercio; o: OfertaMia; alHacer: (hecho: string) => void }) {
  // Cómo está hoy cambia acá mismo: releer toda la lista haría perder el lugar.
  const [hoy, setHoy] = useState<Pick<OfertaMia, 'hoy' | 'hoy_confirmado' | 'hoy_confirmado_en'>>(o);
  const [dicho, setDicho] = useState('');
  const [preguntando, setPreguntando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [falta, setFalta] = useState<NoSalio['delComercio']>([]);
  const botonRetirar = useRef<HTMLButtonElement>(null);
  const grupo = grupoDe(o);
  const vista = conSuCambio(o);

  const hacer = async (accion: Accion, alSalir: (s: Salio) => void) => {
    setFallo(null);
    setFalta([]);
    setDicho('');
    setOcupado(true);
    const r = await accion();
    setOcupado(false);
    if (r.ok) alSalir(r);
    else {
      setFallo({ texto: porQueNoLaOferta(r, 'accion'), vencida: r.fallo.estado === 401 });
      setFalta(r.delComercio);
    }
  };
  const seVe = (s: Salio) =>
    alHacer(s.camino === 'espera' ? `«${o.nombre}» espera una revisión.` : s.camino === 'publicada' ? `✓ «${o.nombre}» ya se ve.` : `«${o.nombre}» se guardó, pero todavía no se ve.`);
  const para = (dias: number) => hacer(() => cambiarOferta(o.id, o.version, { detalle: { ...o.detalle, para_el: diaEnSanJuan(dias) } }), seVe);

  return (
    <li>
      <h3>{vista.nombre}</h3>
      <p>
        {precioEnPalabras(vista)}
        {' · '}
        {o.se_lee}
      </p>
      {queTiene(o).map((renglon) => (
        <p key={renglon}>{renglon}</p>
      ))}
      {o.promocion !== null && (
        <p>
          {o.promocion.desde > diaEnSanJuan() ? `Promoción desde el ${fecha(o.promocion.desde)}` : 'Promoción'} hasta el {fecha(o.promocion.hasta)}
        </p>
      )}
      {grupo === 'no_se_ven' && (
        <p>
          <a className="datos-enlace" href={LO_QUE_SE_DECIDIO}>
            Ver qué se decidió, o pedir que lo miren de nuevo<span className="sr-only">: {vista.nombre}</span>
          </a>
        </p>
      )}
      {o.estado === 'aprobado' && grupo !== 'terminadas' && (
        <fieldset>
          <legend>
            ¿Cómo está hoy?<span className="sr-only"> {vista.nombre}</span>
          </legend>
          <div className="ofertas-hoy">
            {COMO_ESTA_HOY.map(([valor, texto]) => (
              <button
                key={valor}
                type="button"
                className="datos-boton"
                aria-pressed={hoy.hoy === valor}
                aria-disabled={ocupado}
                onClick={() => {
                  if (ocupado) return;
                  void hacer(
                    () => decirComoEsta(o.id, valor),
                    ({ oferta }) => {
                      setHoy({ hoy: oferta.hoy, hoy_confirmado: true, hoy_confirmado_en: oferta.hoy_confirmado_en });
                      setDicho(`✓ ${HOY_EN_PALABRAS[valor]} · confirmado hoy`);
                    },
                  );
                }}
              >
                {texto}
              </button>
            ))}
          </div>
          <p className="datos-nota" role="status">
            {dicho || confirmada(hoy)}
          </p>
        </fieldset>
      )}
      {preguntando ? (
        <Preguntar
          pregunta={o.estado === 'aprobado' ? '¿La retiramos? Los vecinos dejan de verla. El historial no se borra.' : '¿La sacamos de la revisión?'}
          si="Sí, retirar"
          ocupado={ocupado}
          alConfirmar={() =>
            void hacer(
              () => retirarOferta(o.id),
              () => alHacer(o.estado === 'aprobado' ? `✓ «${o.nombre}» quedó retirada.` : `✓ «${o.nombre}» salió de la revisión.`),
            )
          }
          alVolver={() => {
            setPreguntando(false);
            requestAnimationFrame(() => botonRetirar.current?.focus());
          }}
        />
      ) : (
        <div className="gestion-botones">
          {grupo === 'terminadas' && sePuedeRepetir(o) && (
            <>
              <button type="button" className="datos-boton" disabled={ocupado} onClick={() => void para(0)}>
                Publicarla para hoy<span className="sr-only">: {vista.nombre}</span>
              </button>
              <button type="button" className="datos-boton" disabled={ocupado} onClick={() => void para(1)}>
                Para mañana<span className="sr-only">: {vista.nombre}</span>
              </button>
            </>
          )}
          {sePuedeVolver(o) && (
            <button type="button" className="datos-boton" disabled={ocupado} onClick={() => void hacer(() => volverAPublicar(o.id), seVe)}>
              Volver a publicarla<span className="sr-only">: {vista.nombre}</span>
            </button>
          )}
          {grupo !== 'no_se_ven' && (
            <a className="datos-boton datos-enlace" href={hashEditarOferta(c.comercio_id, o.id)}>
              {grupo === 'a_corregir' ? 'Corregir y publicar' : 'Editar'}
              <span className="sr-only">: {vista.nombre}</span>
            </a>
          )}
          {o.promocion !== null ? (
            <a className="datos-boton datos-enlace" href={hashPromociones(c.comercio_id)}>
              Ver o apagar la promoción<span className="sr-only">: {vista.nombre}</span>
            </a>
          ) : (
            puedeTenerPromocion(o) && (
              <a className="datos-boton datos-enlace" href={hashNuevaPromocion(c.comercio_id, o.id)}>
                Ponerle una promoción<span className="sr-only">: {vista.nombre}</span>
              </a>
            )
          )}
          {sePuedeRetirar(o) && (
            <button type="button" ref={botonRetirar} className="datos-boton" disabled={ocupado} onClick={() => setPreguntando(true)}>
              Retirar<span className="sr-only">: {vista.nombre}</span>
            </button>
          )}
        </div>
      )}
      {fallo !== null && <NoSeGuardo {...fallo} alIngresar={() => setFallo(null)} />}
      {falta.length > 0 && <LoQueLeFalta falta={falta} comercioId={c.comercio_id} />}
    </li>
  );
}

function UnBorrador({ c, b, alBorrar }: { c: MiComercio; b: Borrador; alBorrar: () => void }) {
  const [preguntando, setPreguntando] = useState(false);
  const { nombre, renglon } = asiSeVaAVer(b.oferta);
  return (
    <li>
      <h3>{b.oferta.nombre.trim() === '' ? 'Sin nombre todavía' : nombre}</h3>
      <p>{renglon}</p>
      <p className="datos-nota">Guardado el {fechaYHora(b.guardado) ?? 'día que lo empezaste'}.</p>
      {preguntando ? (
        <Preguntar pregunta="¿Lo borramos? No se puede recuperar." si="Sí, borrar el borrador" ocupado={false} alConfirmar={alBorrar} alVolver={() => setPreguntando(false)} />
      ) : (
        <div className="gestion-botones">
          <a className="datos-boton datos-enlace" href={hashBorrador(c.comercio_id, b.id)}>
            Seguir<span className="sr-only">: {nombre}</span>
          </a>
          <button type="button" className="datos-boton" onClick={() => setPreguntando(true)}>
            Borrar el borrador<span className="sr-only">: {nombre}</span>
          </button>
        </div>
      )}
    </li>
  );
}

function LasOfertas({ c, ofertas, cuenta, alHacer }: { c: MiComercio; ofertas: OfertaMia[]; cuenta: string; alHacer: (hecho: string) => void }) {
  const [borradores, setBorradores] = useState(() => leerBorradores(cuenta, c.comercio_id));
  const [borrado, setBorrado] = useState('');
  const tituloDeBorradores = useRef<HTMLParagraphElement>(null);
  const falta = c.falta_para_publicar ?? [];
  const enMarcha = ofertas.filter((o) => o.promocion !== null && o.promocion.desde <= diaEnSanJuan()).length;
  const grupos = GRUPOS.map(([grupo, titulo]) => [titulo, ofertas.filter((o) => grupoDe(o) === grupo)] as const).filter(([, suyas]) => suyas.length > 0);
  return (
    <>
      <p>
        <a className="datos-boton datos-enlace gestion-principal" href={hashNuevaOferta(c.comercio_id)}>
          Nueva oferta
        </a>
      </p>
      {ofertas.length > 0 && (
        <p>
          <a className="datos-enlace" href={hashPromociones(c.comercio_id)}>
            Promociones · {enMarcha} en marcha
          </a>
          <br />
          <a className="datos-enlace" href={hashMiVidriera(c.comercio_id)}>
            Armar mi vidriera
          </a>
        </p>
      )}
      {falta.length === 0 ? (
        <p>Lo que publicás se ve en el momento. Un control automático frena lo que no se puede vender o lo que nadie comprobó.</p>
      ) : (
        <>
          <p>Para publicar falta:</p>
          <LoQueLeFalta falta={falta} comercioId={c.comercio_id} />
          <p>Mientras tanto podés dejar borradores en este teléfono.</p>
        </>
      )}
      {grupos.length === 0 && borradores.length === 0 && <p>Todavía no cargaste ninguna oferta.</p>}
      {grupos.map(([titulo, suyas]) => (
        <section key={titulo} aria-label={titulo}>
          <h2>
            {titulo} ({suyas.length})
          </h2>
          <ul className="ofertas-mias">
            {suyas.map((o) => (
              <UnaOferta key={`${o.id}-${o.version}`} c={c} o={o} alHacer={alHacer} />
            ))}
          </ul>
        </section>
      ))}
      <p role="status" ref={tituloDeBorradores} tabIndex={-1}>
        {borrado}
      </p>
      {borradores.length > 0 && (
        <section aria-label="Borradores en este teléfono">
          <h2>Borradores en este teléfono ({borradores.length})</h2>
          <p>No están publicados. Si cambiás de teléfono, no los vas a ver.</p>
          <ul className="ofertas-mias">
            {borradores.map((b) => (
              <UnBorrador
                key={b.id}
                c={c}
                b={b}
                alBorrar={() => {
                  const salio = borrarBorrador(cuenta, c.comercio_id, b.id);
                  setBorradores(leerBorradores(cuenta, c.comercio_id));
                  setBorrado(salio ? '✓ El borrador se borró.' : 'Este navegador no nos deja borrarlo.');
                  requestAnimationFrame(() => tituloDeBorradores.current?.focus());
                }}
              />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Ofertas({ comercioId }: { comercioId: string }) {
  const lectura = useLectura(leerMisOfertas, comercioId);
  const { estado, refrescar } = useSesion();
  const [hecho, setHecho] = useState('');
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (hecho !== '' && lectura.estado === 'cargando') aviso.current?.focus();
  }, [hecho, lectura.estado]);
  const ingresar = () => {
    document.querySelector<HTMLElement>('.pantalla-datos h1')?.focus();
    void refrescar().catch(() => lectura.reintentar());
  };
  return (
    <SeccionDeLectura<MisOfertas>
      id={TITULO}
      titulo={lectura.datos?.mio?.titulo ?? 'Tu comercio'}
      lectura={lectura}
      alVencerse={ingresar}
      espera="Cargando tus ofertas…"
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
            <p>Primero hay que comprobar que sos titular. Después publicás en el momento.</p>
            <a className="datos-enlace" href={MI_COMERCIO}>
              Ver cómo va en Mi comercio
            </a>
          </>
        ) : (
          <LasOfertas
            c={mio!}
            ofertas={ofertas}
            cuenta={estado.tipo === 'sesion' ? estado.usuario.id : ''}
            alHacer={(que) => {
              setHecho(que);
              lectura.reintentar();
            }}
          />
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

export default function PantallaMisOfertas({ comercioId }: { comercioId: string }) {
  return (
    <div className="card pantalla-datos">
      <p>
        <a className="datos-enlace" href={MI_COMERCIO}>
          Mi comercio
        </a>
      </p>
      <TituloDePantalla>Mis ofertas</TituloDePantalla>
      <ConMiCuenta para="Para ver tus ofertas necesitás ingresar." volver={MI_COMERCIO}>
        <Ofertas comercioId={comercioId} />
      </ConMiCuenta>
    </div>
  );
}
