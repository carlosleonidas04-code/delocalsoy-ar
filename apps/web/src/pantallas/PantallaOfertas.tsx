/**
 * Ofertas frenadas (5.13, parte A): las que el control automático no dejó salir
 * solas, y las publicadas que se pueden pausar o sacar.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { NO_SE_VENDE } from '@delocalsoy/contracts';
import '../components/datos/datos.css';
import { Paginador } from '../components/datos/Paginador';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { FrenarComercio, ListaDeFrenados } from '../components/gestion/FrenoDeComercio';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { comoSeVeria } from '../lib/comoSeVeria';
import { MINIMO_DEL_MOTIVO, largoDelMotivo } from '../lib/gestion';
import {
  CAUSAS,
  caminoDeOfertas,
  comoQuedo,
  desdeCuando,
  fallaAlDecidir,
  leerOfertas,
  opcionesDeOferta,
  pideMotivo,
  porQueSeFreno,
  precio,
  type Accion,
  type OfertaParaMirar,
  type PaginaDeOfertas,
  type Ver,
} from '../lib/ofertasFrenadas';
import { mandar } from '../lib/titulares';

const LISTA = 'ofertas-lista';

export function DecidirOferta({ o, ver, alVolver }: { o: OfertaParaMirar; ver: Ver; alVolver: () => void }) {
  const [accion, setAccion] = useState<Accion | null>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [quedo, setQuedo] = useState<Accion | null>(null);
  const [frenando, setFrenando] = useState(false);
  const cambio = o.freno?.cambio ?? null;

  if (frenando) return <FrenarComercio comercioId={o.comercio_id} comercio={o.comercio} alVolver={() => setFrenando(false)} alFrenar={alVolver} />;
  if (quedo !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>Listo</TituloDePantalla>
        <p>{o.nombre}</p>
        {comoQuedo(quedo, o).map((t) => (
          <p key={t}>{t}</p>
        ))}
        <div className="gestion-botones">
          <button type="button" className="datos-boton" onClick={alVolver}>
            Volver a la lista
          </button>
          <a className="datos-enlace" href="#/gestion">
            Volver a Gestión
          </a>
        </div>
      </>
    );
  }

  const decidir = async () => {
    const falta =
      accion === null
        ? 'Elegí qué hacemos.'
        : pideMotivo(accion) && largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO
          ? `El motivo necesita al menos ${MINIMO_DEL_MOTIVO} letras.`
          : sinRelacion
            ? null
            : 'Marcá que no tenés relación.';
    if (falta !== null || accion === null) {
      setFallo({ texto: falta ?? '', vencida: false });
      return;
    }
    setFallo(null);
    setGuardando(true);
    const r = await mandar('POST', `/api/gestion/ofertas/${encodeURIComponent(o.id)}/decision`, {
      accion,
      visto: o.visto,
      sin_relacion: true,
      ...(pideMotivo(accion) ? { motivo: motivo.trim() } : {}),
    });
    setGuardando(false);
    if (r.ok) setQuedo(accion);
    else setFallo({ texto: fallaAlDecidir(r), vencida: r.estado === 401 });
  };

  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla nivel={2}>{o.nombre}</TituloDePantalla>
      <p className="datos-nota">
        {o.comercio} · {desdeCuando(o)}
        {o.estado === 'pausado' && ' · en pausa'}
      </p>
      {o.freno !== null && (
        <section>
          <h3>{cambio === null ? 'Por qué se frenó' : 'Por qué se frenó el cambio'}</h3>
          {porQueSeFreno(o.freno).map((t) => (
            <p key={t}>{t}</p>
          ))}
          {ver === 'publicadas' && <p>El cambio que espera se decide en «Frenadas». Acá decidís sobre la que ya se ve.</p>}
          {ver === 'frenadas' && cambio !== null && (
            <p>{o.estado === 'pausado' ? 'La oferta está en pausa.' : `Mientras tanto se sigue viendo «${o.nombre}». Precio: ${precio(o.precio_centavos)}.`}</p>
          )}
        </section>
      )}
      {ver === 'publicadas' && o.alerta && (
        <section>
          <h3>Antes de volver a mostrarla</h3>
          {porQueSeFreno(o.alerta).map((t) => (
            <p key={t}>{t}</p>
          ))}
        </section>
      )}
      <section>
        <h3>{ver === 'frenadas' ? 'Cómo se vería' : 'Cómo está'}</h3>
        <dl className="titular-datos">
          {comoSeVeria(ver === 'frenadas' ? o : { ...o, freno: null }).map(([que, valor]) => (
            <div key={que}>
              <dt>{que}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      </section>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          // Con aria-disabled el botón no pierde el foco si el servidor la rechaza.
          if (!guardando) void decidir();
        }}
      >
        <fieldset>
          <legend>¿Qué hacemos?</legend>
          {opcionesDeOferta(o, ver).map(([clave, texto]) => (
            <label key={clave} className="gestion-opcion">
              <input type="radio" name="oferta-accion" checked={accion === clave} onChange={() => setAccion(clave)} />
              {texto}
            </label>
          ))}
        </fieldset>
        {o.freno?.causa === 'no_se_vende' && ver === 'frenadas' && (
          <p className="datos-nota">No se vende: {NO_SE_VENDE.map((c) => c.nombre.toLowerCase()).join(', ')}.</p>
        )}
        {o.freno?.causa === 'otra_persona' && ver === 'frenadas' && (
          <p className="datos-nota">Aunque la publiques, no recibe pedidos hasta que haya un titular comprobado.</p>
        )}
        {accion !== null && pideMotivo(accion) && (
          <>
            <label htmlFor="oferta-motivo">Motivo</label>
            <p id="oferta-motivo-ayuda" className="datos-nota">
              {ver === 'publicadas'
                ? 'Lo leen el comercio y cualquiera que mire el registro.'
                : 'Lo lee el comercio. Decile qué puede cambiar.'}{' '}
              Sin nombres ni números. Mínimo {MINIMO_DEL_MOTIVO} letras.
            </p>
            <textarea
              id="oferta-motivo"
              rows={3}
              maxLength={500}
              value={motivo}
              aria-describedby="oferta-motivo-ayuda"
              onChange={(e) => setMotivo(e.target.value)}
            />
          </>
        )}
        <label className="gestion-opcion">
          <input type="checkbox" checked={sinRelacion} onChange={(e) => setSinRelacion(e.target.checked)} />
          No tengo relación con ninguna de las partes ni con un comercio que compita.
        </label>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={guardando}>
            {guardando ? 'Guardando…' : 'Decidir'}
          </button>
        </div>
        <p className="datos-nota">Queda registrado con fecha. No se publica quién lo hizo.</p>
      </form>
      {/* Afuera del formulario: el de ingreso no puede ir adentro de otro. */}
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
      <section>
        <h3>El comercio</h3>
        {o.comercio_frenado ? (
          <p>{o.comercio} está frenado. El freno se saca desde «Comercios frenados».</p>
        ) : (
          <>
            <p>Si el problema no es esta oferta sino el comercio, lo podés frenar entero.</p>
            <button type="button" className="datos-boton" onClick={() => setFrenando(true)}>
              Frenar {o.comercio}
            </button>
          </>
        )}
      </section>
    </>
  );
}

function Lista({ ver, alIngresar, alAbrir }: { ver: Ver; alIngresar: () => void; alAbrir: (hayUna: boolean) => void }) {
  const [pagina, setPagina] = useState(1);
  const [nombre, setNombre] = useState('');
  const [buscado, setBuscado] = useState('');
  const [abierta, setAbierta] = useState<OfertaParaMirar | null>(null);
  const [volvio, setVolvio] = useState(false);
  const lectura = useLectura(leerOfertas, caminoDeOfertas(ver, pagina, ver === 'publicadas' ? buscado : ''));

  useEffect(() => alAbrir(abierta !== null), [alAbrir, abierta]);
  // Se decidió lo último de la última página: se muestra la anterior.
  useEffect(() => {
    if (lectura.datos?.data.length === 0 && pagina > 1) setPagina(pagina - 1);
  }, [lectura.datos, pagina]);
  useEffect(() => {
    if (!volvio || abierta !== null || lectura.estado === 'cargando') return;
    document.getElementById(LISTA)?.focus();
    setVolvio(false);
  }, [volvio, abierta, lectura.estado]);

  if (abierta !== null) {
    return (
      <DecidirOferta
        key={abierta.id}
        o={abierta}
        ver={ver}
        alVolver={() => {
          setAbierta(null);
          setVolvio(true);
          lectura.reintentar();
        }}
      />
    );
  }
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
  const frenadas = ver === 'frenadas';
  return (
    <>
      {!frenadas && (
        <form
          className="gestion-paso"
          role="search"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            setBuscado(nombre);
            setPagina(1);
          }}
        >
          <label htmlFor="ofertas-nombre">Buscar por nombre</label>
          <input id="ofertas-nombre" className="gestion-campo" maxLength={60} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          <p>
            <button type="submit" className="datos-boton">
              Buscar
            </button>
          </p>
        </form>
      )}
      <SeccionDeLectura<PaginaDeOfertas>
        id={LISTA}
        titulo={frenadas ? 'Frenadas · de la más vieja a la más nueva' : 'Ya publicadas · por orden alfabético'}
        lectura={lectura}
        espera="Cargando las ofertas…"
        vacio={frenadas ? 'No hay ninguna esperando.' : buscado === '' ? 'Todavía no hay ofertas publicadas.' : 'No hay ninguna con ese nombre.'}
        estaVacia={({ data }) => data.length === 0}
        lleno={({ data, total, por_pagina }, encabezado) => (
          <>
            <ul>
              {data.map((o) => (
                <li key={o.id}>
                  <button type="button" className="gestion-fila" onClick={() => setAbierta(o)}>
                    {frenadas && o.freno !== null && <span className="datos-nota">{CAUSAS[o.freno.causa]}</span>}
                    {!frenadas && o.estado === 'pausado' && <span className="datos-nota">En pausa</span>}
                    <strong>{frenadas ? (o.freno?.cambio?.nombre ?? o.nombre) : o.nombre}</strong>
                    <span>
                      {o.comercio} · {desdeCuando(frenadas ? o : { ...o, freno: null })}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Paginador
              titulo={frenadas ? 'Frenadas' : 'Ya publicadas'}
              pagina={pagina}
              porPagina={por_pagina}
              total={total}
              onPasar={(nueva) => {
                encabezado.current?.focus();
                setPagina(nueva);
              }}
            />
          </>
        )}
      />
      {frenadas && (
        <p className="datos-nota">
          Por ahora, las que carga el titular y no frena el control esperan en Gestión. Una con un teléfono, un enlace o una
          cuenta en el texto no se guarda: el comercio lo saca y la manda de nuevo.
        </p>
      )}
    </>
  );
}

function LasListas({ alIngresar }: { alIngresar: () => void }) {
  const [ver, setVer] = useState<Ver | 'comercios'>('frenadas');
  const [hayUna, setHayUna] = useState(false);
  return (
    <>
      {/* Con una abierta no están: cambiar de lista borraría lo escrito. */}
      {!hayUna && (
        <div className="gestion-filtros" role="group" aria-label="Qué mostrar">
          {(
            [
              ['frenadas', 'Frenadas'],
              ['publicadas', 'Ya publicadas'],
              ['comercios', 'Comercios frenados'],
            ] as const
          ).map(([clave, texto]) => (
            <button key={clave} type="button" className="datos-boton" aria-pressed={ver === clave} onClick={() => setVer(clave)}>
              {texto}
            </button>
          ))}
        </div>
      )}
      {ver === 'comercios' ? <ListaDeFrenados alIngresar={alIngresar} alAbrir={setHayUna} /> : <Lista key={ver} ver={ver} alIngresar={alIngresar} alAbrir={setHayUna} />}
    </>
  );
}

export default function PantallaOfertas() {
  return (
    <SoloQuienModera titulo="Ofertas frenadas" para="Las que el control automático no dejó salir solas, y los comercios frenados." espera="Cargando las ofertas…">
      {(alIngresar) => <LasListas alIngresar={alIngresar} />}
    </SoloQuienModera>
  );
}
