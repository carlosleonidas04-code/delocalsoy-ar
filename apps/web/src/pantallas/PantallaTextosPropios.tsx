/**
 * Textos para revisar (8.4, `#/gestion/textos`): lo que quedó escrito de quien borró su
 * cuenta y pidió que le saquen sus datos. Uno por uno y sin decir de quién es.
 */
import { useEffect, useState, type FormEvent } from 'react';
import '../components/datos/datos.css';
import { Paginador } from '../components/datos/Paginador';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import '../components/gestion/gestion.css';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import { IngresarCuenta } from '../components/IngresarCuenta';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import {
  caminoDelTexto,
  caminoDeTextos,
  COMO_QUEDO,
  comoVaAQuedar,
  dondeEsta,
  fallaDelTexto,
  hastaCuando,
  leerTextos,
  partesDe,
  QUE_HACER,
  queFaltaParaRevisar,
  type PaginaDeTextos,
  type QueHacer,
  type TextoAbierto,
} from '../lib/textosPropios';
import { mandar } from '../lib/titulares';

const LISTA = 'textos-lista';
type Falla = { texto: string; vencida: boolean };

export function RevisarUnTexto({ t, alVolver }: { t: TextoAbierto; alVolver: () => void }) {
  const [que, setQue] = useState<QueHacer | null>(null);
  const [escrito, setEscrito] = useState('');
  const [fallo, setFallo] = useState<Falla | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [quedo, setQuedo] = useState<QueHacer | null>(null);

  if (quedo !== null) {
    return (
      <>
        <TituloDePantalla key="listo" nivel={2}>Listo</TituloDePantalla>
        <p>{COMO_QUEDO[quedo]}</p>
        <p className="datos-nota">Queda registrado que se revisó un texto, sin decir cuál ni quién lo miró.</p>
        <div className="gestion-botones">
          <button type="button" className="datos-boton" onClick={alVolver}>
            Ver lo que sigue
          </button>
        </div>
      </>
    );
  }

  const mandarlo = async () => {
    const falta = queFaltaParaRevisar(que, t.texto, escrito);
    if (falta !== null || que === null) {
      setFallo({ texto: falta ?? '', vencida: false });
      return;
    }
    setFallo(null);
    setGuardando(true);
    const r = await mandar('POST', `${caminoDelTexto(t.id)}/revision`, { visto: t.visto, que, partes: que === 'parte' ? partesDe(escrito) : [] });
    setGuardando(false);
    if (r.ok) setQuedo(que);
    else setFallo({ texto: fallaDelTexto(r), vencida: r.estado === 401 });
  };
  const queda = que === 'parte' ? comoVaAQuedar(t.texto, escrito) : null;

  return (
    <>
      <button type="button" className="datos-boton" onClick={alVolver}>
        Volver a la lista
      </button>
      <TituloDePantalla nivel={2}>{dondeEsta(t.donde)}</TituloDePantalla>
      <p className="titular-motivo">{t.texto}</p>
      <p>Buscá su nombre, su teléfono, su correo, su dirección, su documento o algo que diga quién es.</p>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!guardando) void mandarlo();
        }}
      >
        <fieldset>
          <legend>¿Qué hacemos?</legend>
          {QUE_HACER.map(([clave, texto]) => (
            <label key={clave} className="gestion-opcion">
              <input type="radio" name="texto-que" checked={que === clave} onChange={() => setQue(clave)} />
              {texto}
            </label>
          ))}
        </fieldset>
        {que === 'parte' && (
          <>
            <label htmlFor="texto-partes">Qué hay que sacar</label>
            <p id="texto-partes-ayuda" className="datos-nota">
              Un dato por renglón, copiado como está escrito. Lo demás no se cambia.
            </p>
            <textarea id="texto-partes" rows={3} value={escrito} aria-describedby="texto-partes-ayuda" onChange={(e) => setEscrito(e.target.value)} />
            {queda !== null && (
              <>
                <h3>Así va a quedar</h3>
                <p className="titular-motivo">{queda}</p>
              </>
            )}
          </>
        )}
        <p className="datos-nota">No se puede deshacer.</p>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function Lista({ alIngresar }: { alIngresar: () => void }) {
  const [pagina, setPagina] = useState(1);
  const [abierto, setAbierto] = useState<TextoAbierto | null>(null);
  const [abriendo, setAbriendo] = useState<string | null>(null);
  const [fallo, setFallo] = useState<Falla | null>(null);
  const [volvio, setVolvio] = useState(false);
  const lectura = useLectura(leerTextos, caminoDeTextos(pagina));

  // Se revisó lo último de la última página: se muestra la anterior.
  useEffect(() => {
    if (lectura.datos?.data.length === 0 && pagina > 1) setPagina(pagina - 1);
  }, [lectura.datos, pagina]);
  useEffect(() => {
    if (!volvio || abierto !== null || lectura.estado === 'cargando') return;
    document.getElementById(LISTA)?.focus();
    setVolvio(false);
  }, [volvio, abierto, lectura.estado]);

  const abrir = async (id: string) => {
    if (abriendo !== null) return;
    setFallo(null);
    setAbriendo(id);
    const r = await mandar<TextoAbierto>('GET', caminoDelTexto(id));
    setAbriendo(null);
    if (r.ok) setAbierto(r.datos);
    else {
      setFallo({ texto: r.estado === 404 ? 'Ese texto ya no está o ya se revisó.' : fallaDelTexto(r), vencida: r.estado === 401 });
      if (r.estado === 404) lectura.reintentar();
    }
  };

  if (abierto !== null) {
    return (
      <RevisarUnTexto
        key={abierto.id}
        t={abierto}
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
    <>
      <SeccionDeLectura<PaginaDeTextos>
        id={LISTA}
        titulo="Esperan una revisión"
        lectura={lectura}
        espera="Cargando los textos…"
        vacio="No hay ningún texto para revisar."
        estaVacia={({ data }) => data.length === 0}
        lleno={({ data, total, por_pagina }, encabezado) => (
          <>
            <p className="datos-nota">Primero lo que vence antes. Queda anotado quién abre cada uno.</p>
            <ul>
              {data.map((t) => (
                <li key={t.id}>
                  <button type="button" className="gestion-fila" aria-disabled={abriendo !== null} onClick={() => void abrir(t.id)}>
                    <strong>{dondeEsta(t.donde)}</strong>
                    <span>{abriendo === t.id ? 'Abriendo…' : hastaCuando(t)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <Paginador
              titulo="Textos"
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
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

export default function PantallaTextosPropios() {
  return (
    <SoloQuienModera
      titulo="Textos para revisar"
      para="Alguien borró su cuenta y pidió que saquemos sus datos de lo que escribió. No se dice de quién es cada uno."
      espera="Cargando los textos…"
    >
      {(alIngresar) => <Lista alIngresar={alIngresar} />}
    </SoloQuienModera>
  );
}
