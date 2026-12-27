/**
 * Frenar un comercio desde una de sus ofertas, la lista de los que están
 * frenados y sacar el freno (5.13, parte C).
 */
import { useEffect, useState, type FormEvent } from 'react';
import type { PorQueSeFrena } from '@delocalsoy/contracts';
import { useLectura } from '../../hooks/useLectura';
import { nombreDepartamento } from '../../lib/departamentos';
import { fechaCorta } from '../../lib/fechas';
import {
  caminoDeFrenados,
  caminoDelFreno,
  CAUSAS_DEL_FRENO,
  fallaDelFreno,
  leerFrenados,
  QUE_CAMBIA,
  queFaltaParaElFreno,
  type ComercioFrenado,
  type PaginaDeFrenados,
} from '../../lib/frenosDeComercios';
import { MINIMO_DEL_MOTIVO } from '../../lib/gestion';
import { mandar } from '../../lib/titulares';
import { Paginador } from '../datos/Paginador';
import { SeccionDeLectura } from '../datos/SeccionDeLectura';
import { TituloDePantalla } from '../datos/TituloDePantalla';
import { IngresarCuenta } from '../IngresarCuenta';
import { NoSeGuardo } from '../titulares/ConMiCuenta';
import '../titulares/titulares.css';
import './gestion.css';

const LISTA = 'frenados-lista';

export function QueCambia() {
  return (
    <dl className="titular-datos">
      {QUE_CAMBIA.map(([que, como]) => (
        <div key={que}>
          <dt>{que}</dt>
          <dd>{como}</dd>
        </div>
      ))}
    </dl>
  );
}

/** El motivo y el botón, para ponerlo o para sacarlo. */
function Formulario({ poner, comercioId, frenoId, alGuardar }: { poner: boolean; comercioId: string; frenoId?: string; alGuardar: () => void }) {
  const [causa, setCausa] = useState<PorQueSeFrena | null>(null);
  const [motivo, setMotivo] = useState('');
  const [sinRelacion, setSinRelacion] = useState(false);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    const falta = queFaltaParaElFreno({ ...(poner ? { causa } : {}), motivo, sinRelacion });
    if (falta !== null) {
      setFallo({ texto: falta, vencida: false });
      return;
    }
    setFallo(null);
    setGuardando(true);
    const r = await mandar(poner ? 'POST' : 'DELETE', caminoDelFreno(comercioId), {
      ...(poner ? { causa } : { freno_id: frenoId }),
      motivo: motivo.trim(),
      sin_relacion: true,
    });
    setGuardando(false);
    if (r.ok) alGuardar();
    else setFallo({ texto: fallaDelFreno(r), vencida: r.estado === 401 });
  };

  return (
    <>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!guardando) void guardar();
        }}
      >
        {poner && (
          <fieldset>
            <legend>¿Por qué?</legend>
            {CAUSAS_DEL_FRENO.map(([clave, texto]) => (
              <label key={clave} className="gestion-opcion">
                <input type="radio" name="freno-causa" checked={causa === clave} onChange={() => setCausa(clave)} />
                {texto}
              </label>
            ))}
          </fieldset>
        )}
        <label htmlFor="freno-motivo">{poner ? 'Motivo' : 'Por qué lo sacás'}</label>
        <p id="freno-motivo-ayuda" className="datos-nota">
          Lo leen el comercio y quien modera. Afuera no se publica. Sin nombres ni números. Mínimo {MINIMO_DEL_MOTIVO} letras.
        </p>
        <textarea id="freno-motivo" rows={3} maxLength={500} value={motivo} aria-describedby="freno-motivo-ayuda" onChange={(e) => setMotivo(e.target.value)} />
        <label className="gestion-opcion">
          <input type="checkbox" checked={sinRelacion} onChange={(e) => setSinRelacion(e.target.checked)} />
          No tengo relación con ninguna de las partes ni con un comercio que compita.
        </label>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={guardando}>
            {guardando ? 'Guardando…' : poner ? 'Frenar el comercio' : 'Sacar el freno'}
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function Listo({ comercio, textos, volver, alVolver }: { comercio: string; textos: string[]; volver: string; alVolver: () => void }) {
  return (
    <>
      <TituloDePantalla key="listo" nivel={2}>Listo</TituloDePantalla>
      <p>{comercio}</p>
      {textos.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <p className="datos-nota">Queda registrado con fecha. No se publica de qué comercio ni quién lo hizo.</p>
      <div className="gestion-botones">
        <button type="button" className="datos-boton" onClick={alVolver}>
          {volver}
        </button>
        <a className="datos-enlace" href="#/gestion">
          Volver a Gestión
        </a>
      </div>
    </>
  );
}

export function FrenarComercio({ comercioId, comercio, alVolver, alFrenar }: { comercioId: string; comercio: string; alVolver: () => void; alFrenar: () => void }) {
  const [listo, setListo] = useState(false);
  if (listo) {
    return (
      <Listo
        comercio={comercio}
        textos={['✓ Quedó frenado.', 'Si tiene titular comprobado, le avisamos con el motivo. Para sacarlo, buscalo en «Comercios frenados».']}
        volver="Volver a la lista"
        alVolver={alFrenar}
      />
    );
  }
  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la oferta
      </button>
      <TituloDePantalla nivel={2}>Frenar {comercio}</TituloDePantalla>
      <p>Es para el comercio entero. Si el problema es una sola oferta, pausala o sacala.</p>
      <section>
        <h3>Qué cambia</h3>
        <QueCambia />
      </section>
      <Formulario poner comercioId={comercioId} alGuardar={() => setListo(true)} />
      <p className="datos-nota">No se saca solo: lo saca una persona. El comercio puede pedir que lo miren de nuevo.</p>
    </>
  );
}

export function UnComercioFrenado({ c, alVolver }: { c: ComercioFrenado; alVolver: () => void }) {
  const [listo, setListo] = useState(false);
  if (listo) {
    return (
      <Listo
        comercio={c.comercio}
        textos={['✓ Se sacó el freno.', c.pidio_revision ? 'Le avisamos. La revisión que había pedido queda contestada.' : 'Si tiene titular comprobado, le avisamos con el motivo.']}
        volver="Volver a la lista"
        alVolver={alVolver}
      />
    );
  }
  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla nivel={2}>{c.comercio}</TituloDePantalla>
      <p className="datos-nota">
        {nombreDepartamento(c.nodo_key)} · frenado desde el {fechaCorta(c.desde) ?? 'sin fecha'}
      </p>
      <section>
        <h3>Por qué</h3>
        <p>{CAUSAS_DEL_FRENO.find(([clave]) => clave === c.causa)?.[1]}.</p>
        <p className="titular-motivo">Motivo: {c.motivo}</p>
      </section>
      {c.pidio_revision && (
        <p>
          El comercio pidió que lo miren de nuevo. Lo que escribió está en <a href="#/gestion/avisos">Avisos y segundas revisiones</a>.
        </p>
      )}
      {c.es_tuyo ? (
        <p>
          <strong>Es tu comercio: lo tiene que mirar otra persona del equipo.</strong>
        </p>
      ) : (
        <section>
          <h3>Sacar el freno</h3>
          <Formulario poner={false} comercioId={c.comercio_id} frenoId={c.id} alGuardar={() => setListo(true)} />
        </section>
      )}
    </>
  );
}

export function ListaDeFrenados({ alIngresar, alAbrir }: { alIngresar: () => void; alAbrir: (hayUno: boolean) => void }) {
  const [pagina, setPagina] = useState(1);
  const [abierto, setAbierto] = useState<ComercioFrenado | null>(null);
  const [volvio, setVolvio] = useState(false);
  const lectura = useLectura(leerFrenados, caminoDeFrenados(pagina));

  useEffect(() => alAbrir(abierto !== null), [alAbrir, abierto]);
  // Se sacó el último de la última página: se muestra la anterior.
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
      <UnComercioFrenado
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
    <SeccionDeLectura<PaginaDeFrenados>
      id={LISTA}
      titulo="Comercios frenados · del más viejo al más nuevo"
      lectura={lectura}
      espera="Cargando los comercios…"
      vacio="No hay ningún comercio frenado."
      estaVacia={({ data }) => data.length === 0}
      lleno={({ data, total, por_pagina }, encabezado) => (
        <>
          <ul>
            {data.map((c) => (
              <li key={c.id}>
                <button type="button" className="gestion-fila" onClick={() => setAbierto(c)}>
                  {c.pidio_revision && <span className="datos-nota">Pidió otra revisión</span>}
                  <strong>{c.comercio}</strong>
                  <span>
                    {nombreDepartamento(c.nodo_key)} · desde el {fechaCorta(c.desde) ?? 'sin fecha'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Paginador
            titulo="Comercios frenados"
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
