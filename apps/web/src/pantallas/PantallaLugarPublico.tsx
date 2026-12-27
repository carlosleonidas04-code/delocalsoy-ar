/** Un lugar público (WP-3.8, `#/que-hay/:id`): lo que se sabe de él y contar lo que uno sabe. */
import type { AporteDeQue } from '@delocalsoy/contracts';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import '../components/gestion/gestion.css';
import { CaminoDelLugar } from '../components/lugar/PiezasDeLugar';
import { PantallaDelPortal } from '../components/portal/Piezas';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import { useLectura } from '../hooks/useLectura';
import { fuenteEnPalabras } from '../lib/expediente';
import * as L from '../lib/lugares';
import { hashDeExpediente } from '../lib/lugarElegido';
import { mandar } from '../lib/titulares';

const leer = (id: string) => L.leerFicha(id);

export default function PantallaLugarPublico({ id }: { id: string }) {
  const { estado, datos, falla, reintentar } = useLectura(leer, id);
  if (estado === 'cargando') return <Esperando texto="Cargando la ficha…" onReintentar={reintentar} />;
  if (estado === 'falla') {
    return (
      <div className="card">
        <FallaEnPalabras causa={falla.causa} detalle={{ camino: falla.camino, codigo: falla.codigo }} onReintentar={reintentar} />
      </div>
    );
  }
  if (datos === null) {
    return (
      <PantallaDelPortal titulo="No encontramos este lugar." vuelve={{ a: '#/territorio', texto: 'Dónde está la plataforma' }}>
        <p>Puede que ya no esté publicado o que el enlace esté incompleto.</p>
      </PantallaDelPortal>
    );
  }
  return <LaFicha key={id} ficha={datos} />;
}

export function LaFicha({ ficha }: { ficha: L.FichaDeLugar }) {
  const { lugar, aportes } = ficha;
  const datos = L.paraIr(aportes);
  const otros = L.loDemas(aportes);
  return (
    <PantallaDelPortal titulo={ficha.nombre} vuelve={{ a: hashDeExpediente(lugar.clave, 'hay'), texto: `Qué hay en ${lugar.nombre}` }}>
      <CaminoDelLugar lugar={lugar} enSuFicha={false} />
      <p>{ficha.tipo}</p>
      {ficha.donde !== null && <p>Dónde queda: {ficha.donde}</p>}
      {ficha.protegido && <p>{L.PROTEGIDO}</p>}
      {ficha.detalle !== null && <p>{ficha.detalle}</p>}
      <section className="datos-seccion" aria-labelledby="lugar-para-ir">
        <h2 id="lugar-para-ir">Para ir</h2>
        <dl className="lugar-pares">
          {datos.map(({ deQue, nombre, dato }) => (
            <div key={deQue}>
              <dt>{nombre}</dt>
              <dd>
                {dato === null ? 'Sin dato' : dato.texto}
                {dato !== null && <span className="datos-nota"> {L.contadoEl(dato)}</span>}
              </dd>
            </div>
          ))}
        </dl>
        {datos.every(({ dato }) => dato === null) && (
          <p className="datos-nota">Nadie cargó estos datos todavía. No quiere decir que no tenga.</p>
        )}
      </section>
      {otros.length > 0 && (
        <section className="datos-seccion" aria-labelledby="lugar-contaron">
          <h2 id="lugar-contaron">Lo que contaron los vecinos</h2>
          <ul>
            {otros.map((a) => (
              <li key={`${a.en}${a.texto}`}>
                {a.de_que === 'ya_no_esta' && <strong>Ya no está o se mudó.</strong>}
                <p className="portal-aviso-texto">«{a.texto}»</p>
                <p className="datos-nota">{L.contadoEl(a)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ContarAlgo id={ficha.id} />
      <div className="lugar-acciones">
        <a className="datos-boton" href="#reportar">
          Reportar algo de acá
        </a>
        <a className="datos-boton" href={hashDeExpediente(lugar.clave, 'pasa')}>
          Qué pasa en {lugar.nombre}
        </a>
      </div>
      <p className="datos-nota">Fuente: {ficha.fuente === null ? 'sin dato' : fuenteEnPalabras(ficha.fuente)}</p>
      <details className="lugar-tipo">
        <summary>Historial de esta ficha</summary>
        <ul>
          {L.historialDe(ficha).map((linea, i) => (
            <li key={i}>{linea}</li>
          ))}
        </ul>
      </details>
    </PantallaDelPortal>
  );
}

export function ContarAlgo({ id }: { id: string }) {
  const [abierto, setAbierto] = useState(false);
  const [deQue, setDeQue] = useState<AporteDeQue | null>(null);
  const [texto, setTexto] = useState('');
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const seAbrio = useRef(false);
  // Al abrir, el foco va a la pregunta; al cerrar o mandar, vuelve al botón.
  useEffect(() => {
    if (abierto) titulo.current?.focus();
    else if (seAbrio.current) boton.current?.focus();
    seAbrio.current = abierto;
  }, [abierto]);

  const enviar = async () => {
    const falta = L.faltaEnAporte(deQue, texto);
    setFallo(falta === null ? null : { texto: falta, vencida: false });
    if (falta !== null) return;
    setEnviando(true);
    const r = await mandar('POST', L.rutaDeAportes(id), { de_que: deQue, texto: texto.trim() });
    setEnviando(false);
    if (!r.ok) return setFallo({ texto: L.porQueNoLlego(r), vencida: r.estado === 401 });
    setListo(true);
    setAbierto(false);
    setDeQue(null);
    setTexto('');
  };

  if (!abierto) {
    return (
      <section className="datos-seccion">
        <button
          ref={boton}
          type="button"
          className="datos-boton"
          onClick={() => {
            setListo(false);
            setAbierto(true);
          }}
        >
          Contar algo que sé
        </button>
        <p role="status">{listo && '✓ Gracias. Alguien lo revisa antes de mostrarlo.'}</p>
      </section>
    );
  }
  return (
    <section className="datos-seccion" aria-labelledby="lugar-contar">
      <h2 id="lugar-contar" ref={titulo} tabIndex={-1}>
        ¿Qué sabés?
      </h2>
      <p>Hace falta tu cuenta; tu nombre no se muestra.</p>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!enviando) void enviar();
        }}
      >
        <fieldset>
          <legend>¿De qué se trata?</legend>
          {L.QUE_SABES.map(([clave, nombre]) => (
            <label key={clave} className="gestion-opcion">
              <input type="radio" name="lugar-de-que" checked={deQue === clave} onChange={() => setDeQue(clave)} />
              {nombre}
            </label>
          ))}
        </fieldset>
        <label htmlFor="lugar-texto">Contalo</label>
        <p id="lugar-texto-ayuda" className="datos-nota">
          No escribas nombres de personas, teléfonos, correos ni documentos.
        </p>
        <textarea
          id="lugar-texto"
          rows={3}
          maxLength={500}
          aria-describedby="lugar-texto-ayuda"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar'}
          </button>
          <button type="button" className="datos-boton" onClick={() => setAbierto(false)}>
            Cerrar
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </section>
  );
}
