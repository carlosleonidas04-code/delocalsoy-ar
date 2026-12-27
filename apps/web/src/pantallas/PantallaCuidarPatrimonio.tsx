/**
 * Cuidar el patrimonio (WP-3.7, parte B): cambiar la protección de un lugar y
 * qué se muestra de dónde está. La ficha la lee siempre cualquiera; todo cambio
 * pide un motivo que se lee en su historial.
 */
import { useState, type FormEvent } from 'react';
import { SeccionDeLectura } from '../components/datos/SeccionDeLectura';
import { TituloDePantalla } from '../components/datos/TituloDePantalla';
import { SoloQuienModera } from '../components/gestion/SoloQuienModera';
import '../components/lugar/lugar.css';
import { LaLista } from '../components/portal/Patrimonio';
import '../components/portal/portal.css';
import { NoSeGuardo } from '../components/titulares/ConMiCuenta';
import '../components/titulares/titulares.css';
import { useLectura } from '../hooks/useLectura';
import { MINIMO_DEL_MOTIVO, largoDelMotivo } from '../lib/gestion';
import * as P from '../lib/patrimonio';
import { mandar } from '../lib/titulares';

const LISTA = '#/gestion/patrimonio';
const leerFicha = (id: string) => P.leerFichaDePatrimonio(id);

function Elegir() {
  const lectura = useLectura(P.leerPatrimonio, 'patrimonio');
  return (
    <SeccionDeLectura
      id="cuidar-lista"
      titulo="Elegí un lugar"
      lectura={lectura}
      espera="Cargando los lugares…"
      vacio="Todavía no hay lugares con ficha."
      estaVacia={(lugares) => lugares.length === 0}
      lleno={(lugares) => (
        <div className="pantalla-lugar">
          <LaLista lugares={lugares} a={P.hashDeCuidar} />
        </div>
      )}
    />
  );
}

const COMO_ESTA: Readonly<Record<P.Ubicacion, { texto: string; nota: string }>> = {
  public: { texto: 'El punto exacto', nota: 'Sale en el mapa' },
  generalized: { texto: 'Solo la zona', nota: 'El punto exacto está en reserva' },
  restricted: { texto: 'Nada', nota: 'No sale en el mapa' },
};

export function CuidarUno({ ficha, alGuardar }: { ficha: P.FichaDePatrimonio; alGuardar: () => void }) {
  const [antes] = useState(() => P.escritoDe(ficha));
  const [escrito, setEscrito] = useState(antes);
  const [motivo, setMotivo] = useState('');
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [listo, setListo] = useState(false);
  const poner = (algo: Partial<P.CambioEscrito>) => setEscrito({ ...escrito, ...algo });

  if (listo) {
    return (
      <div role="status">
        <TituloDePantalla key="listo" nivel={2}>✓ Cambio guardado.</TituloDePantalla>
        <p>El motivo ya se puede leer en el historial de la ficha.</p>
        <div className="gestion-botones">
          <button type="button" className="datos-boton" onClick={alGuardar}>
            Hacer otro cambio
          </button>
          <a className="datos-enlace" href={P.hashDePatrimonio(ficha.activo_id)}>
            Ver la ficha pública
          </a>
          <a className="datos-enlace" href="#/gestion">
            Volver a Gestión
          </a>
        </div>
      </div>
    );
  }

  const guardar = async () => {
    const cambios = P.cambiosDe(antes, escrito);
    const falta =
      Object.keys(cambios).length === 0
        ? 'No cambiaste nada de la ficha.'
        : largoDelMotivo(motivo) < MINIMO_DEL_MOTIVO
          ? 'El motivo es muy corto.'
          : null;
    setFallo(falta === null ? null : { texto: falta, vencida: false });
    if (falta !== null) return;
    setGuardando(true);
    const r = await mandar('PATCH', P.rutaDeLaFicha(ficha.activo_id), { ...cambios, motivo: motivo.trim() });
    setGuardando(false);
    if (r.ok) setListo(true);
    else setFallo({ texto: P.porQueNoSeGuardo(r, 'cambio'), vencida: r.estado === 401 });
  };

  const { titulo, via } = P.proteccionDe(ficha.proteccion_nivel);
  const ubicacion = COMO_ESTA[ficha.visibilidad];
  return (
    <>
      <dl className="titular-datos">
        <div>
          <dt>Protección</dt>
          <dd>{titulo}</dd>
          {via !== null && <dd className="datos-nota">{via}</dd>}
        </div>
        <div>
          <dt>La ficha</dt>
          <dd>La lee cualquiera</dd>
          <dd className="datos-nota">La protección es un dato público</dd>
        </div>
        <div>
          <dt>Ubicación</dt>
          <dd>{ubicacion.texto}</dd>
          <dd className="datos-nota">{ubicacion.nota}</dd>
        </div>
      </dl>
      <p>
        <a className="datos-enlace" href={P.hashDePatrimonio(ficha.activo_id)}>
          Ver la ficha pública
        </a>
      </p>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!guardando) void guardar();
        }}
      >
        <label htmlFor="cuidar-proteccion">Qué protección tiene</label>
        <select
          id="cuidar-proteccion"
          className="gestion-campo"
          value={escrito.proteccion_nivel}
          onChange={(e) => poner({ proteccion_nivel: e.target.value as P.Proteccion })}
        >
          {P.OPCIONES_DE_PROTECCION.map(([clave, texto]) => (
            <option key={clave} value={clave}>
              {texto}
            </option>
          ))}
        </select>
        <label htmlFor="cuidar-norma">Norma (opcional)</label>
        <textarea id="cuidar-norma" rows={2} maxLength={240} value={escrito.proteccion_norma} onChange={(e) => poner({ proteccion_norma: e.target.value })} />
        <label htmlFor="cuidar-conservacion">Estado de conservación (opcional)</label>
        <p id="cuidar-conservacion-nota" className="datos-nota">
          Solo si hay un informe técnico oficial.
        </p>
        <textarea
          id="cuidar-conservacion"
          aria-describedby="cuidar-conservacion-nota"
          rows={2}
          maxLength={400}
          value={escrito.conservacion_estado}
          onChange={(e) => poner({ conservacion_estado: e.target.value })}
        />
        <fieldset>
          <legend>¿Qué se muestra de la ubicación?</legend>
          {P.OPCIONES_DE_UBICACION.map(([clave, texto]) => (
            <label key={clave} className="gestion-opcion">
              <input type="radio" name="cuidar-ubicacion" checked={escrito.visibilidad === clave} onChange={() => poner({ visibilidad: clave })} />
              {texto}
            </label>
          ))}
        </fieldset>
        <label htmlFor="cuidar-interna">Nota interna (opcional)</label>
        <p id="cuidar-interna-nota" className="datos-nota">
          Se guarda y no se vuelve a mostrar en ninguna pantalla. Si ya había una, esta la reemplaza.
        </p>
        <textarea
          id="cuidar-interna"
          aria-describedby="cuidar-interna-nota"
          rows={2}
          maxLength={400}
          value={escrito.sensible_nota}
          onChange={(e) => poner({ sensible_nota: e.target.value })}
        />
        <label htmlFor="cuidar-motivo">Motivo público</label>
        <p id="cuidar-motivo-nota" className="datos-nota">
          Lo puede leer cualquiera. No escribas nombres de personas, teléfonos, correos ni documentos.
        </p>
        <textarea id="cuidar-motivo" aria-describedby="cuidar-motivo-nota cuidar-motivo-cuenta" rows={3} maxLength={500} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        <p id="cuidar-motivo-cuenta" className="datos-nota">
          {largoDelMotivo(motivo)} de 500 letras. Mínimo {MINIMO_DEL_MOTIVO}.
        </p>
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar el cambio'}
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </>
  );
}

function UnaFicha({ id }: { id: string }) {
  const lectura = useLectura(leerFicha, id);
  return (
    <>
      <p>
        <a className="datos-enlace" href={LISTA}>
          Todos los lugares
        </a>
      </p>
      <SeccionDeLectura
        id="cuidar-ficha"
        titulo={lectura.datos?.titulo ?? 'La ficha'}
        lectura={lectura}
        espera="Cargando la ficha…"
        vacio={P.NO_ESTA}
        estaVacia={(ficha) => ficha === null}
        lleno={(ficha, encabezado) => (
          <CuidarUno
            ficha={ficha!}
            alGuardar={() => {
              encabezado.current?.focus();
              lectura.reintentar();
            }}
          />
        )}
      />
    </>
  );
}

export default function PantallaCuidarPatrimonio({ lugarId }: { lugarId: string | null }) {
  return (
    <SoloQuienModera
      titulo="Cuidar el patrimonio"
      para="Qué protección tiene cada lugar y qué se muestra de dónde está."
      espera="Cargando los lugares…"
    >
      {() => (lugarId === null ? <Elegir /> : <UnaFicha key={lugarId} id={lugarId} />)}
    </SoloQuienModera>
  );
}
