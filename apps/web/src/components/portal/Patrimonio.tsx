/** Patrimonio (WP-3.7, parte B): los lugares con valor patrimonial, la ficha de cada uno y dejar un testimonio. */
import { useState, type FormEvent } from 'react';
import { useLectura } from '../../hooks/useLectura';
import * as P from '../../lib/patrimonio';
import { hashDelPortal } from '../../lib/portal';
import { mandar } from '../../lib/titulares';
import { SeccionDeLectura } from '../datos/SeccionDeLectura';
import { TituloDePantalla } from '../datos/TituloDePantalla';
import '../gestion/gestion.css';
import { NoSeGuardo } from '../titulares/ConMiCuenta';
import { A_TABLEROS, ListaDeEntradas, PantallaDelPortal } from './Piezas';

const NO_DIAGNOSTICAMOS = 'No hacemos diagnósticos: sin un informe técnico oficial no hay un estado de conservación verificado.';

export function Patrimonio() {
  const lectura = useLectura(P.leerPatrimonio, 'patrimonio');
  return (
    <PantallaDelPortal titulo="Lugares con valor patrimonial" vuelve={A_TABLEROS}>
      <p>Qué protección tiene cada uno, cómo se accede y lo que cuenta la comunidad.</p>
      <SeccionDeLectura
        id="patrimonio-lista"
        titulo="Los lugares"
        lectura={lectura}
        espera="Cargando los lugares…"
        vacio="Todavía no cargamos ningún lugar."
        estaVacia={(lugares) => lugares.length === 0}
        lleno={(lugares) => <LaLista lugares={lugares} a={P.hashDePatrimonio} />}
      />
      <p className="portal-cautela">{NO_DIAGNOSTICAMOS}</p>
    </PantallaDelPortal>
  );
}

/** También es la lista de «Cuidar el patrimonio», que lleva a otra dirección. */
export function LaLista({ lugares, a }: { lugares: readonly P.LugarConPatrimonio[]; a: (id: string) => string }) {
  return (
    <ListaDeEntradas
      entradas={lugares.map((l) => ({
        a: a(l.activo_id),
        titulo: l.titulo,
        detalle: [P.proteccionDe(l.proteccion_nivel).titulo, P.dondeQueda(l), l.demostracion ? 'Dato de demostración' : null]
          .filter((parte) => parte !== null)
          .join(' · '),
      }))}
    />
  );
}

const leerFicha = (id: string) => P.leerFichaDePatrimonio(id);
const leerTestimonios = (id: string) => P.leerTestimonios(id);

export function UnLugar({ id }: { id: string }) {
  const lectura = useLectura(leerFicha, id);
  const testimonios = useLectura(leerTestimonios, lectura.datos === null ? null : id);
  const ficha = lectura.datos;
  return (
    <PantallaDelPortal titulo="Lugares con valor patrimonial" vuelve={{ a: hashDelPortal('patrimonio'), texto: 'Todos los lugares' }}>
      <SeccionDeLectura
        id="patrimonio-ficha"
        titulo={ficha?.titulo ?? 'La ficha'}
        lectura={lectura}
        espera="Cargando la ficha…"
        vacio={P.NO_ESTA}
        estaVacia={(f) => f === null}
        lleno={(f) => <LaFicha ficha={f!} />}
      />
      {ficha !== null && (
        <>
          <SeccionDeLectura
            id="patrimonio-testimonios"
            titulo="Lo que cuenta la comunidad"
            lectura={testimonios}
            espera="Cargando los testimonios…"
            vacio="Todavía no hay testimonios sobre este lugar."
            estaVacia={(t) => t.length === 0}
            lleno={(t) => <LosTestimonios testimonios={t} />}
          />
          <DejarTestimonio key={id} id={id} />
          <LoQueCambio cambios={ficha.cambios} />
        </>
      )}
    </PantallaDelPortal>
  );
}

export function LaFicha({ ficha }: { ficha: P.FichaDePatrimonio }) {
  const detalle = P.detalleDeProteccion(ficha);
  const conservacion = P.conservacionComprobada(ficha);
  return (
    <>
      <p>{P.dondeQueda(ficha) ?? 'Su ubicación está en reserva.'}</p>
      {ficha.demostracion && <p className="datos-nota">Dato de demostración</p>}
      <h3>Qué protección tiene</h3>
      <p>
        <strong>{P.proteccionDe(ficha.proteccion_nivel).titulo}</strong>
      </p>
      {detalle !== null && <p>{detalle}</p>}
      {conservacion !== null && (
        <>
          <h3>Estado de conservación</h3>
          <p>{conservacion}</p>
          <p className="datos-nota">Según un informe técnico oficial.</p>
        </>
      )}
      <h3>Cómo se accede</h3>
      {ficha.reglas_acceso.length === 0 ? (
        <p>Sin dato. Averiguá antes de ir.</p>
      ) : (
        ficha.reglas_acceso.map(({ regla, fuente }) => (
          <p key={regla}>
            {regla.replace(/\.$/, '')}. Fuente: {fuente.replace(/\.$/, '')}.
          </p>
        ))
      )}
    </>
  );
}

export function LosTestimonios({ testimonios }: { testimonios: readonly P.Testimonio[] }) {
  return (
    <>
      <ul>
        {testimonios.map((t) => (
          <li key={t.id}>
            {t.nota !== null && t.nota !== '' && <p className="portal-aviso-texto">«{t.nota}»</p>}
            <p className="datos-nota">{P.queVio(t)}</p>
          </li>
        ))}
      </ul>
      <p>Son testimonios, no un diagnóstico. No mostramos nombres.</p>
    </>
  );
}

export function LoQueCambio({ cambios }: { cambios: P.FichaDePatrimonio['cambios'] }) {
  if (cambios.length === 0) return null;
  return (
    <section className="datos-seccion" aria-labelledby="patrimonio-cambios">
      <h2 id="patrimonio-cambios">Qué cambió en esta ficha</h2>
      <ul>
        {cambios.map((c) => (
          <li key={c.creado_en}>
            <p>
              <strong>{P.queCambio(c.que)}</strong> · {P.cuandoCambio(c.creado_en)}
            </p>
            <p>{c.motivo}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DejarTestimonio({ id }: { id: string }) {
  const [vistas, setVistas] = useState<readonly P.LoQueSeVe[]>([]);
  const [fecha, setFecha] = useState('');
  const [nota, setNota] = useState('');
  const [fallo, setFallo] = useState<{ texto: string; vencida: boolean } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);

  if (listo) {
    return (
      <section className="datos-seccion" role="status">
        <TituloDePantalla key="listo" nivel={2}>✓ Tu testimonio quedó registrado.</TituloDePantalla>
        <p>Con su fecha. Pasa por revisión antes de verse.</p>
      </section>
    );
  }

  const enviar = async () => {
    const falta = P.faltaEnTestimonio(fecha, nota);
    setFallo(falta === null ? null : { texto: falta, vencida: false });
    if (falta !== null) return;
    setEnviando(true);
    const r = await mandar('POST', P.rutaDeTestimonios(id), {
      fecha_observacion: fecha,
      nota: nota.trim(),
      checklist: P.casillas(vistas),
    });
    setEnviando(false);
    if (r.ok) setListo(true);
    else setFallo({ texto: P.porQueNoSeGuardo(r, 'testimonio'), vencida: r.estado === 401 });
  };

  return (
    <section className="datos-seccion" aria-labelledby="patrimonio-contar">
      <h2 id="patrimonio-contar">Dejá tu testimonio</h2>
      <p>Contá lo que viste del edificio, nunca de personas. Hace falta tu cuenta; tu nombre no se muestra.</p>
      <form
        className="gestion-paso"
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (!enviando) void enviar();
        }}
      >
        <fieldset aria-describedby="patrimonio-marcar">
          <legend>¿Qué observaste?</legend>
          {P.LO_QUE_SE_VE.map(([clave, texto]) => (
            <label key={clave} className="gestion-opcion">
              <input
                type="checkbox"
                checked={vistas.includes(clave)}
                onChange={(e) => setVistas(e.target.checked ? [...vistas, clave] : vistas.filter((v) => v !== clave))}
              />
              {texto}
            </label>
          ))}
        </fieldset>
        <p id="patrimonio-marcar" className="datos-nota">
          Marcar una casilla es decir «lo vi». No marcarla no afirma que esté sano.
        </p>
        <label htmlFor="patrimonio-dia">¿Qué día lo viste?</label>
        <input
          id="patrimonio-dia"
          type="date"
          className="gestion-campo"
          max={P.hoyEnSanJuan()}
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
        />
        <label htmlFor="patrimonio-nota">Contalo con tus palabras</label>
        <textarea id="patrimonio-nota" rows={4} maxLength={2000} value={nota} onChange={(e) => setNota(e.target.value)} />
        <div className="gestion-botones">
          <button type="submit" className="datos-boton gestion-principal" aria-disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar testimonio'}
          </button>
        </div>
      </form>
      {fallo !== null && <NoSeGuardo key={fallo.texto} {...fallo} alIngresar={() => setFallo(null)} />}
    </section>
  );
}
