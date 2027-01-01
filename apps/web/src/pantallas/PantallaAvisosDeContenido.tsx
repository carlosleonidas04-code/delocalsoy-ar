/**
 * Avisos y segundas revisiones (5.13, parte B): lo que la gente dice que está
 * mal, una fila por publicación y sin decir nunca quién avisó, y lo que quien
 * vende pidió que se mire de nuevo.
 */
import { useEffect, useState, type FormEvent } from 'react';
import '../components/datos/datos.css';
import { Paginador } from '../components/datos/Paginador';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { ListaDeRevisiones } from '../components/gestion/SegundasRevisiones';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import {
  caminoDeCasos,
  comoEsta,
  comoQuedoElCaso,
  cuantosAvisos,
  fallaDelCaso,
  leerCasos,
  LO_AVISASTE,
  opcionesDelCaso,
  queDicen,
  tituloDelCaso,
  type AccionDeAviso,
  type CasoParaMirar,
  type PaginaDeCasos,
} from '../lib/avisosDeContenido';
import { nombreDepartamento } from '../lib/departamentos';
import { fechaCorta } from '../lib/fechas';
import { largoDelMotivo, MINIMO_DEL_MOTIVO } from '../lib/gestion';
import { porQueSeFreno } from '../lib/ofertasFrenadas';
import { mandar } from '../lib/titulares';

const LISTA = 'avisos-lista';

export function DecidirAviso({ c, alVolver }: { c: CasoParaMirar; alVolver: () => void }) {
  const [accion, setAccion] = useState<AccionDeAviso | null>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [quedo, setQuedo] = useState<AccionDeAviso | null>(null);

  if (quedo !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>Listo</TituloDePantalla>
        {comoQuedoElCaso(quedo, c).map((t) => (
          <p key={t}>{t}</p>
        ))}
        <p className="datos-nota">Queda registrado con fecha. No se publica quién lo decidió ni el motivo.</p>
        <div className="gestion-botones">
          <button type="button" className="datos-boton" onClick={alVolver}>
            Ver lo que sigue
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
        : largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO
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
    const r = await mandar('POST', `/api/gestion/avisos-de-contenido/${encodeURIComponent(c.id)}/decision`, {
      accion,
      visto: c.visto,
      motivo: motivo.trim(),
      sin_relacion: true,
    });
    setGuardando(false);
    if (r.ok) setQuedo(accion);
    else setFallo({ texto: fallaDelCaso(r), vencida: r.estado === 401 });
  };

  const alerta = porQueSeFreno(c.alerta);
  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla nivel={2}>{queDicen(c)}</TituloDePantalla>
      <p className="datos-nota">
        {tituloDelCaso(c)}
        {c.objeto_tipo === 'oferta' && ` · ${c.comercio}`} · {nombreDepartamento(c.nodo_key)}
      </p>
      <p>{comoEsta(c)}.</p>
      <section>
        <h3>Lo que se publicó</h3>
        {c.objeto_tipo === 'oferta' ? (
          <p>
            «{c.nombre}»{c.categoria !== null && ` · categoría «${c.categoria.replace(/_/g, ' ')}»`}
            {c.descripcion !== null && ` · «${c.descripcion}»`}
          </p>
        ) : (
          <>
            <p>{c.descripcion === null ? 'El comercio no tiene descripción a la vista.' : `«${c.descripcion}»`}</p>
            {c.frase !== null && <p>La frase de su vidriera: «{c.frase}»</p>}
          </>
        )}
        {alerta.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </section>
      {c.detalles.length > 0 && (
        <section>
          <h3>Qué contaron</h3>
          <ul className="titular-pasos">
            {c.detalles.map((d, i) => (
              <li key={i}>«{d}»</li>
            ))}
          </ul>
        </section>
      )}
      {c.pedido !== null && (
        <section>
          <h3>Lo que se le pidió corregir</h3>
          <p className="titular-motivo">{c.pedido}</p>
        </section>
      )}
      {c.le_toca_a_otra ? (
        <p>
          <strong>{LO_AVISASTE}</strong>
        </p>
      ) : (
        <>
          <form
            className="gestion-paso"
            noValidate
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (!guardando) void decidir();
            }}
          >
            <fieldset>
              <legend>¿Qué hacemos?</legend>
              {opcionesDelCaso(c).map(([clave, texto]) => (
                <label key={clave} className="gestion-opcion">
                  <input type="radio" name="aviso-accion" checked={accion === clave} onChange={() => setAccion(clave)} />
                  {texto}
                </label>
              ))}
            </fieldset>
            {c.objeto_tipo === 'comercio' && (
              <p className="datos-nota">Acá se decide sobre la descripción. Para sacar el comercio entero, andá a Gestión, «Comercios».</p>
            )}
            <label htmlFor="aviso-motivo">Motivo</label>
            <p id="aviso-motivo-ayuda" className="datos-nota">
              Mínimo {MINIMO_DEL_MOTIVO} letras. Lo leen quien lo publicó y quien avisó. No repitas el dato de la persona.
            </p>
            <textarea
              id="aviso-motivo"
              rows={3}
              maxLength={500}
              value={motivo}
              aria-describedby="aviso-motivo-ayuda"
              onChange={(e) => setMotivo(e.target.value)}
            />
            <label className="gestion-opcion">
              <input type="checkbox" checked={sinRelacion} onChange={(e) => setSinRelacion(e.target.checked)} />
              No tengo relación con ninguna de las partes ni con un comercio que compita.
            </label>
            <div className="gestion-botones">
              <button type="submit" className="datos-boton gestion-principal" aria-disabled={guardando}>
                {guardando ? 'Guardando…' : 'Decidir'}
              </button>
            </div>
          </form>
          {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
        </>
      )}
    </>
  );
}

function Lista({ alIngresar, alAbrir }: { alIngresar: () => void; alAbrir: (hayUno: boolean) => void }) {
  const [pagina, setPagina] = useState(1);
  const [abierto, setAbierto] = useState<CasoParaMirar | null>(null);
  const [volvio, setVolvio] = useState(false);
  const lectura = useLectura(leerCasos, caminoDeCasos(pagina));

  useEffect(() => alAbrir(abierto !== null), [alAbrir, abierto]);
  // Se decidió lo último de la última página: se muestra la anterior.
  useEffect(() => {
    if (lectura.datos?.data.length === 0 && pagina > 1) setPagina(pagina - 1);
  }, [lectura.datos, pagina]);
  useEffect(() => {
    if (!volvio || abierto !== null || lectura.estado === 'cargando') return;
    document.getElementById(LISTA)?.focus();
    setVolvio(false);
  }, [volvio, abierto, lectura.estado]);

  if (abierto !== null) {
    return (
      <DecidirAviso
        key={abierto.id}
        c={abierto}
        alVolver={() => {
          setAbierto(null);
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
  return (
    <SeccionDeLectura<PaginaDeCasos>
      id={LISTA}
      titulo="Avisos"
      lectura={lectura}
      espera="Cargando los avisos…"
      vacio="No hay ningún aviso para mirar."
      estaVacia={({ data }) => data.length === 0}
      lleno={({ data, total, por_pagina }, encabezado) => (
        <>
          <p className="datos-nota">Primero lo que puede hacer daño. Lo demás, del más viejo al más nuevo. Al final, lo que espera que lo corrijan.</p>
          <ul>
            {data.map((c) => (
              <li key={c.id}>
                <button type="button" className="gestion-fila" onClick={() => setAbierto(c)}>
                  <span className="datos-nota">
                    {comoEsta(c)}
                    {c.le_toca_a_otra && ' · Le toca a otra persona'}
                  </span>
                  <strong>{queDicen(c)}</strong>
                  <span>
                    {tituloDelCaso(c)} · {nombreDepartamento(c.nodo_key)} · Entró el {fechaCorta(c.desde) ?? 'sin fecha'} · {cuantosAvisos(c.avisos)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Paginador
            titulo="Avisos"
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
  );
}

function LasDosListas({ alIngresar }: { alIngresar: () => void }) {
  const [ver, setVer] = useState<'avisos' | 'revisiones'>('avisos');
  const [hayUno, setHayUno] = useState(false);
  const Cual = ver === 'avisos' ? Lista : ListaDeRevisiones;
  return (
    <>
      {/* Con uno abierto no están: cambiar de lista borraría lo escrito. */}
      {!hayUno && (
        <div className="gestion-filtros" role="group" aria-label="Qué mostrar">
          {(
            [
              ['avisos', 'Avisos'],
              ['revisiones', 'Segundas revisiones'],
            ] as const
          ).map(([clave, texto]) => (
            <button key={clave} type="button" className="datos-boton" aria-pressed={ver === clave} onClick={() => setVer(clave)}>
              {texto}
            </button>
          ))}
        </div>
      )}
      <Cual alIngresar={alIngresar} alAbrir={setHayUno} />
    </>
  );
}

export default function PantallaAvisosDeContenido() {
  return (
    <SoloQuienModera
      titulo="Avisos y segundas revisiones"
      para="Lo que la gente dice que está mal, y lo que un comercio pidió que se mire de nuevo."
      espera="Cargando los avisos…"
    >
      {(alIngresar) => <LasDosListas alIngresar={alIngresar} />}
    </SoloQuienModera>
  );
}
