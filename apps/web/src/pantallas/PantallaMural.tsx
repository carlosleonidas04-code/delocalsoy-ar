/** Un mural (WP-3.10, `#/mural/:id`): quién lo pintó, y darle las gracias, un mensaje o un aporte. */
import type { ArtistaDeUnMural, FichaDeMural, MuralConmigo } from '@delocalsoy/contracts';
import { useEffect, useRef, useState } from 'react';
import { Formulario, Pares, Parrafo } from '../components/murales/Formulario';
import { FotoDeMural } from '../components/murales/FotoDeMural';
import { LeerUno, NO_ESTA_EL_MURAL } from '../components/murales/LeerUno';
import '../components/murales/murales.css';
import { ListaDeEntradas, PantallaDelPortal } from '../components/portal/Piezas';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { ConMiCuenta, NoSeGuardo } from '../components/titulares/ConMiCuenta';
import { useEnvio } from '../hooks/useEnvio';
import { useLectura } from '../hooks/useLectura';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { largoDelMotivo, MINIMO_DEL_MOTIVO } from '../lib/gestion';
import * as M from '../lib/murales';
import { mandar } from '../lib/titulares';

const leer = (id: string) => M.leerMural(id);
const leerConmigo = (clave: string) => M.leerConmigo(clave.split('|')[0]);

async function copiar(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

type Paso = { que: 'gracias' | 'mensaje' | 'aporte'; a: ArtistaDeUnMural } | null;

function DarLasGracias({ id, conmigo, alDar }: { id: string; conmigo: MuralConmigo | null; alDar: () => void }) {
  const envio = useEnvio();
  if (conmigo?.ya_di_gracias) return <p role="status">✓ Le llegó tu gracias. Solo lo ve quien lo pintó.</p>;
  return (
    <Formulario
      envio={envio}
      boton="Darle las gracias"
      alMandar={async () => {
        if ((await envio.enviar(() => mandar('PUT', `${M.caminoDeUno(id)}/gracias`))) !== null) alDar();
      }}
    >
      {null}
    </Formulario>
  );
}

function DejarUnMensaje({ id, a, firma, alVolver }: { id: string; a: ArtistaDeUnMural; firma: string; alVolver: () => void }) {
  const [texto, setTexto] = useState('');
  const [mandado, setMandado] = useState(false);
  const envio = useEnvio();
  if (mandado) {
    return (
      <>
        <TituloDePantalla key="listo">Listo</TituloDePantalla>
        <p>✓ Mensaje mandado.</p>
        <p>Si te contesta, lo ves acá, en la ficha del mural.</p>
        <button type="button" className="datos-boton" onClick={alVolver}>
          Volver al mural
        </button>
      </>
    );
  }
  return (
    <>
      <TituloDePantalla key="escribir">Dejarle un mensaje</TituloDePantalla>
      <p>A {a.nombre}</p>
      <Formulario
        envio={envio}
        boton="Mandar el mensaje"
        alVolver={alVolver}
        volver="Volver al mural"
        alMandar={async () => {
          if (largoDelMotivo(texto) < MINIMO_DEL_MOTIVO) return envio.falta(`Escribí al menos ${MINIMO_DEL_MOTIVO} letras.`);
          if ((await envio.enviar(() => mandar('POST', `${M.caminoDeUno(id)}/mensajes`, { artista_id: a.id, texto: texto.trim() }))) !== null) setMandado(true);
        }}
      >
        <Parrafo id="mural-mensaje" titulo="Tu mensaje" ayuda="Lo lee solo quien lo pintó. Sin teléfonos, correos ni redes. Mínimo 10 letras." valor={texto} alCambiar={setTexto} />
        <p className="datos-nota">Le llega como «{firma}». Puede contestarte una vez y lo ves acá, en la ficha del mural.</p>
      </Formulario>
    </>
  );
}

function HacerUnAporte({ id, a, alVolver }: { id: string; a: ArtistaDeUnMural; alVolver: () => void }) {
  const [dicho, setDicho] = useState('');
  return (
    <>
      <TituloDePantalla>Hacerle un aporte</TituloDePantalla>
      <p>A {a.nombre}</p>
      <h3>Cómo llega</h3>
      <ul>
        <li>Le transferís directo desde tu banco o billetera.</li>
        <li>La plataforma no toca la plata ni cobra nada.</li>
        <li>Es un regalo: no es una compra, así que no hay factura ni devolución.</li>
        <li>Elegís vos cuánto. No hay mínimo.</li>
      </ul>
      <Pares de={[['Su alias', a.alias]]} />
      <p>Comprobamos que la cuenta está a nombre de quien lo pintó.</p>
      <button
        type="button"
        className="datos-boton"
        onClick={async () => setDicho((await copiar(a.alias!)) ? '✓ Copiado. Pegalo en tu banco o billetera.' : 'No pudimos copiarlo. Mantenelo apretado para copiarlo a mano.')}
      >
        Copiar el alias
      </button>
      <p role="status">{dicho}</p>
      <p className="datos-nota">Tu banco le muestra tu nombre a quien recibe.</p>
      <h3>Si te piden plata por otro lado</h3>
      <p>Aunque digan que es para este mural, no transfieras. El único alias comprobado es este.</p>
      <div className="lugar-acciones">
        <a className="datos-boton" href={M.hashDeAvisarMural(id)}>
          Avisar
        </a>
        <button type="button" className="datos-boton" onClick={alVolver}>
          Volver al mural
        </button>
      </div>
    </>
  );
}

/** Lo que esta cuenta le escribió, y si le contestaron. */
function LoQueLeEscribiste({ conmigo }: { conmigo: MuralConmigo }) {
  if (conmigo.mensajes.length === 0) return null;
  return (
    <section className="datos-seccion" aria-labelledby="mural-escribiste">
      <h2 id="mural-escribiste">Lo que le escribiste</h2>
      {conmigo.mensajes.map((m) => (
        <div key={m.id} className="mural-mensaje">
          <p className="datos-nota">
            A {m.para} · {M.elDia(m.en)}
          </p>
          <p>«{m.texto}»</p>
          {m.respuesta === null ? <p className="datos-nota">Todavía no te contestó.</p> : <p>Te contestó: «{m.respuesta}»</p>}
        </div>
      ))}
    </section>
  );
}

function Artista({ a, varios }: { a: ArtistaDeUnMural; varios: boolean }) {
  return (
    <>
      <Pares
        de={[
          ['Artista', a.nombre],
          ['Comprobado', `el ${M.elDia(a.comprobado_en)}, por la moderación`],
        ]}
      />
      {a.palabras !== null && <blockquote className="mural-dicho">«{a.palabras}»</blockquote>}
      {varios && !a.recibe_mensajes && !a.recibe_aportes && <p className="datos-nota">No recibe mensajes ni aportes por acá.</p>}
    </>
  );
}

export function LaFicha({ mural: m }: { mural: FichaDeMural }) {
  const { revision, sinSesion, esVisitante } = useQuienEntra();
  const conCuenta = revision !== 'pendiente' && revision !== 'falla' && !sinSesion && !esVisitante;
  const [vez, setVez] = useState(0);
  const lectura = useLectura(leerConmigo, conCuenta ? `${m.id}|${vez}` : null);
  const [sabido, setSabido] = useState<MuralConmigo | null>(null);
  useEffect(() => {
    if (lectura.datos !== null) setSabido(lectura.datos);
  }, [lectura.datos]);
  const conmigo = conCuenta ? sabido : null;
  const [paso, setPaso] = useState<Paso>(null);
  const [compartido, setCompartido] = useState('');
  const gracias = useEnvio();
  const darGracias = async () => {
    if (!conCuenta) return setPaso({ que: 'gracias', a: m.artistas[0] });
    if ((await gracias.enviar(() => mandar('PUT', `${M.caminoDeUno(m.id)}/gracias`))) !== null) setVez((v) => v + 1);
  };
  const acciones = useRef<HTMLHeadingElement>(null);
  const volvio = useRef(false);
  useEffect(() => {
    if (paso === null && volvio.current) acciones.current?.focus();
    volvio.current = true;
  }, [paso]);
  const volver = () => {
    setPaso(null);
    setVez((v) => v + 1);
  };
  const avisar = { a: M.hashDeAvisarMural(m.id), titulo: 'Avisar que algo está mal', detalle: 'Ya no está, está dañado o no es de quien dice' };
  const espera = m.artistas.length === 0 && !m.dominio_publico;
  const varios = m.artistas.length > 1;
  const aQuien = (texto: string, a: ArtistaDeUnMural) => (varios ? `${texto} a ${a.nombre}` : texto);

  if (paso !== null) {
    return (
      <div className="card pantalla-datos">
        {paso.que === 'aporte' ? (
          <HacerUnAporte id={m.id} a={paso.a} alVolver={volver} />
        ) : (
          <ConMiCuenta
            para={paso.que === 'gracias' ? 'Ingresá para darle las gracias. Nadie ve tu nombre.' : 'Ingresá para dejarle un mensaje. Nadie ve tu nombre.'}
            volver={M.hashDeMural(m.id)}
            visitante="Con la cuenta de visitante solo se puede mirar."
          >
            {paso.que === 'gracias' ? (
              <>
                <TituloDePantalla>Darle las gracias</TituloDePantalla>
                <DarLasGracias id={m.id} conmigo={conmigo} alDar={() => setVez((v) => v + 1)} />
              </>
            ) : (
              <DejarUnMensaje id={m.id} a={paso.a} firma={conmigo?.firma ?? 'alguien'} alVolver={volver} />
            )}
          </ConMiCuenta>
        )}
        {paso.que === 'gracias' && (
          <p>
            <button type="button" className="datos-boton" onClick={volver}>
              Volver al mural
            </button>
          </p>
        )}
      </div>
    );
  }

  return (
    <PantallaDelPortal titulo={M.nombreDe(m)} vuelve={{ a: M.hashDeMurales(m.lugar.clave), texto: 'Murales y arte' }}>
      <p>
        {m.donde} · {m.lugar.nombre}
      </p>
      {m.foto_id !== null ? (
        <FotoDeMural id={m.foto_id} donde={m.donde} />
      ) : (
        <>
          <p>
            <strong>Sin foto por ahora</strong>
          </p>
          <p>Se ve cuando quien lo pintó diga que sí. Mostrar una obra necesita el permiso de su autor.</p>
        </>
      )}
      <section className="datos-seccion" aria-labelledby="mural-quien">
        <h2 id="mural-quien">Quién lo pintó</h2>
        {espera && (
          <>
            <p>Todavía no lo sabemos.</p>
            <p>Si es tuyo, decilo: lo comprobamos y vos elegís qué se muestra. Hasta entonces no recibe mensajes ni aportes.</p>
            <a className="datos-boton" href={M.hashDeEsEste(m.id)}>
              Es mío
            </a>
          </>
        )}
        {m.dominio_publico && (
          <>
            <p>{m.autor ?? 'Sin dato'}</p>
            <p>Murió hace más de 70 años, así que la obra es de todos y la foto se puede mostrar.</p>
          </>
        )}
        {m.artistas.map((a) => (
          <Artista key={a.id} a={a} varios={varios} />
        ))}
        {m.artistas.length > 0 && m.foto_id !== null && !m.dominio_publico && <p className="datos-nota">Dijo que sí a que se vea la foto. La puede sacar cuando quiera.</p>}
      </section>
      <section className="datos-seccion" aria-labelledby="mural-para">
        <h2 id="mural-para" ref={acciones} tabIndex={-1}>
          {m.artistas.length > 0 ? 'Para quien lo pintó' : 'Contarle a alguien'}
        </h2>
        {m.artistas.length > 0 && <p>Valorar acá es darle las gracias o dejarle unas palabras. No hay estrellas ni puntajes.</p>}
        {conmigo?.ya_di_gracias && <p role="status">✓ Le llegó tu gracias. Solo lo ve quien lo pintó.</p>}
        {conmigo?.es_mio ? (
          <p>
            Este mural es tuyo.{' '}
            <a className="datos-enlace" href={M.MIS_MURALES}>
              Ir a mis murales
            </a>
          </p>
        ) : (
          m.artistas.length > 0 && (
            <div className="lugar-acciones">
              {!conmigo?.ya_di_gracias && (
                <button type="button" className="datos-boton" aria-disabled={gracias.enviando} onClick={() => void darGracias()}>
                  Darle las gracias
                </button>
              )}
              {m.artistas.map(
                (a) =>
                  a.recibe_mensajes && (
                    <button key={`m${a.id}`} type="button" className="datos-boton" onClick={() => setPaso({ que: 'mensaje', a })}>
                      {aQuien('Dejarle un mensaje', a)}
                    </button>
                  ),
              )}
              {m.artistas.map(
                (a) =>
                  a.alias !== null && (
                    <button key={`a${a.id}`} type="button" className="datos-boton" onClick={() => setPaso({ que: 'aporte', a })}>
                      {aQuien('Hacerle un aporte', a)}
                    </button>
                  ),
              )}
            </div>
          )
        )}
        {gracias.fallo !== null && <NoSeGuardo key={gracias.fallo.texto} {...gracias.fallo} alIngresar={gracias.limpiar} />}
        {m.artistas.length > 0 && m.artistas.every((a) => a.alias === null) && <p className="datos-nota">Quien lo pintó no recibe aportes por acá.</p>}
        <p>
          <button
            type="button"
            className="datos-boton"
            onClick={async () => setCompartido((await copiar(window.location.href)) ? '✓ Copiamos el enlace a la ficha.' : 'No pudimos copiarlo. Copiá la dirección de arriba.')}
          >
            Compartir el mural
          </button>
        </p>
        <p role="status">{compartido}</p>
      </section>
      {conmigo !== null && <LoQueLeEscribiste conmigo={conmigo} />}
      <ListaDeEntradas entradas={[avisar]} />
    </PantallaDelPortal>
  );
}

export default function PantallaMural({ id }: { id: string }) {
  return (
    <LeerUno leer={leer} clave={id} espera="Cargando el mural…" noEsta={NO_ESTA_EL_MURAL}>
      {(m) => <LaFicha key={m.id} mural={m} />}
    </LeerUno>
  );
}
