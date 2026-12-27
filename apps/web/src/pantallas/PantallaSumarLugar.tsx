/** Sumar un lugar que falta (WP-3.8, `#/territorio/:clave/sumar`): solo lugares abiertos a la comunidad. */
import { useEffect, useState, type FormEvent } from 'react';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { Esperando } from '../components/Esperando';
import { FallaEnPalabras } from '../components/FallaEnPalabras';
import '../components/gestion/gestion.css';
import { PantallaDelPortal } from '../components/portal/Piezas';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { useQuienEntra } from '../hooks/useQuienEntra';
import { leerExpediente } from '../lib/expediente';
import * as L from '../lib/lugares';
import { hashDeExpediente } from '../lib/lugarElegido';
import { mandar } from '../lib/titulares';

const leer = (clave: string) => leerExpediente(clave);
const leerMios = () => L.leerMios();

export default function PantallaSumarLugar({ clave }: { clave: string }) {
  const { estado, datos, falla, reintentar } = useLectura(leer, clave);
  const [mandados, setMandados] = useState(0);
  if (estado === 'cargando') return <Esperando texto="Cargando el lugar…" onReintentar={reintentar} />;
  if (estado === 'falla') {
    return (
      <div className="card">
        <FallaEnPalabras causa={falla.causa} detalle={{ camino: falla.camino, codigo: falla.codigo }} onReintentar={reintentar} />
      </div>
    );
  }
  if (datos === null) {
    return (
      <PantallaDelPortal titulo="No encontramos ese lugar." vuelve={{ a: '#/territorio', texto: 'Dónde está la plataforma' }}>
        <p>Puede que el enlace esté incompleto.</p>
      </PantallaDelPortal>
    );
  }
  const { nombre } = datos.lugar;
  return (
    <PantallaDelPortal titulo="Sumar un lugar que falta" vuelve={{ a: hashDeExpediente(clave, 'hay'), texto: `Qué hay en ${nombre}` }}>
      <Formulario clave={clave} nombreDelLugar={nombre} alMandar={() => setMandados((n) => n + 1)} />
      <LoQuePropuse vuelta={mandados} />
    </PantallaDelPortal>
  );
}

/** El que ya está y se llama casi igual. Se busca cuando se deja de escribir. */
function useParecido(clave: string, nombre: string): L.LugarPublicado | null {
  const [hallado, setHallado] = useState<{ para: string; lugar: L.LugarPublicado | null } | null>(null);
  const buscado = nombre.trim();
  useEffect(() => {
    if (buscado.length < 3) return;
    let vivo = true;
    const espera = setTimeout(() => {
      void L.buscarParecido(clave, buscado).then((lugar) => vivo && setHallado({ para: buscado, lugar }));
    }, 500);
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, [clave, buscado]);
  return hallado !== null && hallado.para === buscado ? hallado.lugar : null;
}

export function YaHayUno({ lugar }: { lugar: L.LugarPublicado }) {
  const a = L.direccionDe(lugar);
  return (
    <>
      <p>
        Ya hay uno parecido: {lugar.nombre}, en {lugar.lugar.nombre}.
      </p>
      {a !== null && (
        <p>
          <a className="datos-enlace" href={a}>
            Es ese, ver su ficha
          </a>
        </p>
      )}
      <p>Si es otro, seguí.</p>
    </>
  );
}

export function Formulario({ clave, nombreDelLugar, alMandar }: { clave: string; nombreDelLugar: string; alMandar: () => void }) {
  const [p, setP] = useState(L.PROPUESTA_VACIA);
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState<string | null>(null);
  const [otra, setOtra] = useState(false);
  const parecido = useParecido(clave, listo === null ? p.nombre : '');
  const cambiar = (cambio: Partial<L.Propuesta>) => {
    setP((antes) => ({ ...antes, ...cambio }));
    // Lo que faltaba puede ser justo lo que se está escribiendo.
    setFallo((antes) => (antes?.vencida === true ? antes : null));
  };

  if (listo !== null) {
    return (
      <section className="datos-seccion">
        <TituloDePantalla key="listo" nivel={2}>✓ Quedó en revisión.</TituloDePantalla>
        <p>
          <strong>{listo}</strong>
        </p>
        <p>Cuando se apruebe, aparece en «Qué hay». Si no, te contamos el motivo acá abajo.</p>
        <div className="lugar-acciones">
          <a className="datos-boton" href={hashDeExpediente(clave, 'hay')}>
            Volver a Qué hay
          </a>
          <button
            type="button"
            className="datos-boton"
            onClick={() => {
              setListo(null);
              setOtra(true);
            }}
          >
            Sumar otro
          </button>
        </div>
      </section>
    );
  }

  const enviar = async () => {
    const falta = L.faltaEnPropuesta(p);
    setFallo(falta === null ? null : { texto: falta, vencida: false });
    if (falta !== null) return;
    setEnviando(true);
    const r = await mandar('POST', L.RUTA_DE_LUGARES, L.cuerpoDe(clave, p));
    setEnviando(false);
    if (!r.ok) return setFallo({ texto: L.porQueNoLlego(r), vencida: r.estado === 401 });
    setListo(p.nombre.trim());
    setP(L.PROPUESTA_VACIA);
    alMandar();
  };

  return (
    <>
      <p>Una canchita, una biblioteca, un centro vecinal. Cualquiera puede sumarlo, con su cuenta.</p>
      <p>
        Va a quedar en <strong>{nombreDelLugar}</strong>.
      </p>
      <p>
        <a className="datos-enlace" href="#/territorio">
          Es de otro lugar
        </a>
      </p>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!enviando) void enviar();
        }}
      >
        <label htmlFor="sumar-nombre">¿Cómo se llama?</label>
        <input
          id="sumar-nombre"
          className="gestion-campo"
          autoFocus={otra}
          autoComplete="off"
          maxLength={120}
          value={p.nombre}
          onChange={(e) => cambiar({ nombre: e.target.value })}
        />
        <div role="status">{parecido !== null && <YaHayUno lugar={parecido} />}</div>
        <label htmlFor="sumar-que-es">¿Qué es?</label>
        <select
          id="sumar-que-es"
          className="gestion-campo"
          value={p.que_es}
          onChange={(e) => cambiar({ que_es: e.target.value as L.Propuesta['que_es'] })}
        >
          <option value="">Elegí</option>
          {L.QUE_ES.map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
        <label htmlFor="sumar-donde">¿Dónde queda?</label>
        <p id="sumar-donde-ayuda" className="datos-nota">
          Una esquina o una referencia. Nunca tu casa.
        </p>
        <input
          id="sumar-donde"
          className="gestion-campo"
          autoComplete="off"
          maxLength={200}
          aria-describedby="sumar-donde-ayuda"
          value={p.donde}
          onChange={(e) => cambiar({ donde: e.target.value })}
        />
        <label htmlFor="sumar-detalle">Contá algo (opcional)</label>
        <p id="sumar-detalle-ayuda" className="datos-nota">
          No escribas nombres de personas, teléfonos, correos ni documentos.
        </p>
        <textarea
          id="sumar-detalle"
          rows={3}
          maxLength={1000}
          aria-describedby="sumar-detalle-ayuda"
          value={p.detalle}
          onChange={(e) => cambiar({ detalle: e.target.value })}
        />
        <label className="gestion-opcion">
          <input type="checkbox" checked={p.abierto} onChange={(e) => cambiar({ abierto: e.target.checked })} />
          Es un lugar público o abierto a la comunidad.
        </label>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={enviando}>
            {enviando ? 'Enviando…' : 'Mandar a revisión'}
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

/** Lo que propuso la cuenta, con el motivo de cada decisión. Sin sesión no se muestra. */
function LoQuePropuse({ vuelta }: { vuelta: number }) {
  const { revision, sinSesion } = useQuienEntra();
  const lectura = useLectura(leerMios, revision === 'pendiente' || revision === 'falla' || sinSesion ? null : `mios-${vuelta}`);
  if (sinSesion || revision === 'pendiente' || revision === 'falla') return null;
  return (
    <SeccionDeLectura
      id="sumar-mios"
      titulo="Lo que propusiste"
      lectura={lectura}
      vacio="Todavía no propusiste ningún lugar."
      estaVacia={(lugares) => lugares.length === 0}
      lleno={(lugares) => <MisPropuestas lugares={lugares} />}
    />
  );
}

export function MisPropuestas({ lugares }: { lugares: readonly L.LugarPropuesto[] }) {
  return (
    <ul>
      {lugares.map((l) => (
        <li key={l.id}>
          <p>
            {l.estado === 'aprobado' ? (
              <a className="datos-enlace" href={L.hashDeLugarPublico(l.id)}>
                {l.nombre}
              </a>
            ) : (
              <strong>{l.nombre}</strong>
            )}{' '}
            · {l.lugar.nombre} · {L.estadoDePropuesta(l)}
          </p>
          {l.motivo !== null && l.estado !== 'propuesto' && <p>Motivo: {l.motivo}</p>}
        </li>
      ))}
    </ul>
  );
}
