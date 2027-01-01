/**
 * Segundas revisiones (5.13, parte B): quien vende pidió que se mire de nuevo
 * algo que se decidió. La lista, lo que se decidió la primera vez y la respuesta.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { POR_QUE_DE_NUEVO } from '@delocalsoy/contracts';
import { useLectura } from '../../hooks/useLectura';
import { nombreDepartamento } from '../../lib/departamentos';
import { fechaCorta } from '../../lib/fechas';
import { largoDelMotivo, MINIMO_DEL_MOTIVO } from '../../lib/gestion';
import { porQueSeFreno } from '../../lib/ofertasFrenadas';
import {
  caminoDeRevisiones,
  comoQuedoLaRevision,
  fallaDeLaRevision,
  hastaCuando,
  leerRevisiones,
  porQueLeTocaAOtra,
  queSeDecidioEn,
  siSeCambia,
  sobreQue,
  type PaginaDeRevisiones,
  type RevisionParaMirar,
} from '../../lib/segundasRevisiones';
import { mandar } from '../../lib/titulares';
import { Paginador } from '../datos/Paginador';
import { SeccionDeLectura } from '../datos/SeccionDeLectura';
import { TituloDePantalla } from '../datos/TituloDePantalla';
import { IngresarCuenta } from '../IngresarCuenta';
import { NoSeGuardo } from '../titulares/ConMiCuenta';
import '../titulares/titulares.css';
import './gestion.css';

const LISTA = 'revisiones-lista';
type Resultado = 'cambio' | 'igual';
const queFue = (r: RevisionParaMirar) => queSeDecidioEn({ que: r.que, era_un_cambio: r.cambio !== null });

function Contestar({ r, alContestar }: { r: RevisionParaMirar; alContestar: (resultado: Resultado) => void }) {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [guardando, setGuardando] = useState(false);

  const contestar = async () => {
    const falta =
      resultado === null
        ? 'Elegí qué hacemos.'
        : largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO
          ? `El motivo necesita al menos ${MINIMO_DEL_MOTIVO} letras.`
          : sinRelacion
            ? null
            : 'Marcá que no tenés relación.';
    if (falta !== null || resultado === null) {
      setFallo({ texto: falta ?? '', vencida: false });
      return;
    }
    setFallo(null);
    setGuardando(true);
    const respuesta = await mandar('POST', `/api/gestion/segundas-revisiones/${encodeURIComponent(r.id)}/decision`, {
      resultado,
      visto: r.visto,
      motivo: motivo.trim(),
      sin_relacion: true,
    });
    setGuardando(false);
    if (respuesta.ok) alContestar(resultado);
    else setFallo({ texto: fallaDeLaRevision(respuesta), vencida: respuesta.estado === 401 });
  };

  return (
    <>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!guardando) void contestar();
        }}
      >
        <fieldset>
          <legend>¿Qué hacemos?</legend>
          {r.se_puede_cambiar && (
            <label className="gestion-opcion">
              <input type="radio" name="revision-resultado" checked={resultado === 'cambio'} onChange={() => setResultado('cambio')} />
              Cambiar la decisión
            </label>
          )}
          <label className="gestion-opcion">
            <input type="radio" name="revision-resultado" checked={resultado === 'igual'} onChange={() => setResultado('igual')} />
            Dejarla igual
          </label>
        </fieldset>
        <p className="datos-nota">
          {r.se_puede_cambiar ? `Si la cambiás, ${siSeCambia(r).charAt(0).toLowerCase()}${siSeCambia(r).slice(1)}` : 'Lo publicado cambió después de la primera decisión, así que ya no se puede dar vuelta. Contale en el motivo qué puede hacer.'}
        </p>
        <label htmlFor="revision-motivo">Motivo</label>
        <p id="revision-motivo-ayuda" className="datos-nota">
          Mínimo {MINIMO_DEL_MOTIVO} letras. Lo lee quien pidió la revisión.
        </p>
        <textarea
          id="revision-motivo"
          rows={3}
          maxLength={500}
          value={motivo}
          aria-describedby="revision-motivo-ayuda"
          onChange={(e) => setMotivo(e.target.value)}
        />
        <label className="gestion-opcion">
          <input type="checkbox" checked={sinRelacion} onChange={(e) => setSinRelacion(e.target.checked)} />
          No tengo relación con ninguna de las partes ni con un comercio que compita.
        </label>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={guardando}>
            {guardando ? 'Guardando…' : 'Contestar'}
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

export function MirarloDeNuevo({ r, alVolver }: { r: RevisionParaMirar; alVolver: () => void }) {
  const [quedo, setQuedo] = useState<Resultado | null>(null);
  if (quedo !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>Listo</TituloDePantalla>
        {comoQuedoLaRevision(quedo, r).map((t) => (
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
  const otra = porQueLeTocaAOtra(r);
  const nombre = r.cambio?.nombre ?? r.nombre;
  const categoria = r.cambio?.categoria ?? r.categoria;
  const descripcion = r.cambio?.descripcion === undefined ? r.descripcion : r.cambio.descripcion;
  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla nivel={2}>Mirarlo de nuevo</TituloDePantalla>
      <p className="datos-nota">
        {sobreQue(r)}
        {r.objeto_tipo === 'oferta' && ` · ${r.comercio}`} · {nombreDepartamento(r.nodo_key)}
      </p>
      <p>{hastaCuando(r)}.</p>
      {r.de !== 'freno' && (
        <section>
          <h3>{r.cambio === null ? 'Lo que se publicó' : 'El cambio que pidió'}</h3>
          <p>
            {r.objeto_tipo === 'comercio' ? (r.descripcion === null ? (r.frase === null ? 'Lo que decía ya no está guardado.' : 'Se sacó solo la frase.') : `«${r.descripcion}»`) : `«${nombre}»${descripcion ? ` · «${descripcion}»` : ''}`}
            {r.objeto_tipo === 'oferta' && categoria !== null && ` · categoría «${categoria.replace(/_/g, ' ')}»`}
          </p>
          {r.frase !== null && <p>La frase de su vidriera: «{r.frase}»</p>}
          {porQueSeFreno(r.alerta).map((t) => (
            <p key={t}>{t}</p>
          ))}
        </section>
      )}
      <section>
        <h3>La primera decisión</h3>
        <p>
          {queFue(r)} · {fechaCorta(r.decidida_en) ?? 'sin fecha'}
        </p>
        <p className="titular-motivo">{r.motivo_primero === null ? 'No quedó un motivo escrito.' : `Motivo: ${r.motivo_primero}`}</p>
      </section>
      <section>
        <h3>Por qué piden que se mire de nuevo</h3>
        <p>{POR_QUE_DE_NUEVO[r.por_que]}.</p>
        <p>«{r.detalle}»</p>
      </section>
      {otra !== null ? (
        <p>
          <strong>{otra}</strong>
        </p>
      ) : (
        <>
          {r.la_decidiste && <p>La primera decisión fue tuya. No hay otra persona que pueda mirarla ahora, así que la mirás vos.</p>}
          <Contestar r={r} alContestar={setQuedo} />
        </>
      )}
    </>
  );
}

export function ListaDeRevisiones({ alIngresar, alAbrir }: { alIngresar: () => void; alAbrir: (hayUna: boolean) => void }) {
  const [pagina, setPagina] = useState(1);
  const [abierta, setAbierta] = useState<RevisionParaMirar | null>(null);
  const [volvio, setVolvio] = useState(false);
  const lectura = useLectura(leerRevisiones, caminoDeRevisiones(pagina));

  useEffect(() => alAbrir(abierta !== null), [alAbrir, abierta]);
  // Se contestó lo último de la última página: se muestra la anterior.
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
      <MirarloDeNuevo
        key={abierta.id}
        r={abierta}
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
  return (
    <SeccionDeLectura<PaginaDeRevisiones>
      id={LISTA}
      titulo="Segundas revisiones"
      lectura={lectura}
      espera="Cargando las segundas revisiones…"
      vacio="Nadie pidió otra revisión."
      estaVacia={({ data }) => data.length === 0}
      lleno={({ data, total, por_pagina }, encabezado) => (
        <>
          <p className="datos-nota">Primero la que hay que contestar antes.</p>
          <ul>
            {data.map((r) => (
              <li key={r.id}>
                <button type="button" className="gestion-fila" onClick={() => setAbierta(r)}>
                  <span className="datos-nota">
                    {hastaCuando(r)}
                    {porQueLeTocaAOtra(r) !== null && ' · Le toca a otra persona'}
                  </span>
                  <strong>{sobreQue(r)}</strong>
                  <span>
                    {queFue(r)} · {nombreDepartamento(r.nodo_key)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Paginador
            titulo="Segundas revisiones"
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
