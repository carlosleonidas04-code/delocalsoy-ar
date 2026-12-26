/**
 * Decidir con un motivo público (WP-2.12): nada viene elegido, primero se
 * confirma en la página y recién ahí se guarda. Lo escrito no se pierde si algo
 * falla ni si hay que volver a ingresar.
 */
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { MINIMO_DEL_MOTIVO, largoDelMotivo, type Opcion, type Resultado } from '../../lib/gestion';
import { IngresarCuenta } from '../IngresarCuenta';

export interface PropsFormularioDecision {
  /** «el reporte», «la oferta»… */
  que: string;
  opciones: readonly Opcion[];
  aviso: string;
  /** Lo que se pide antes de elegir, como el código del comercio. */
  antes?: ReactNode;
  /** Qué falta de lo de antes, o null. */
  faltaAntes?: () => string | null;
  guardar: (elegida: Opcion, motivo: string) => Promise<Resultado>;
  /** Se guardó: la lista puede volver a pedirse. */
  alGuardar: () => void;
  /** El botón que queda después de guardar. */
  despues: string;
  alTerminar: () => void;
  /** Volver a cargar lo que cambió mientras se miraba. */
  alActualizar: () => void;
  alCancelar?: () => void;
}

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

export function FormularioDecision({
  que,
  opciones,
  aviso,
  antes,
  faltaAntes,
  guardar,
  alGuardar,
  despues,
  alTerminar,
  alActualizar,
  alCancelar,
}: PropsFormularioDecision) {
  const id = useId();
  const [clave, setClave] = useState('');
  const [motivo, setMotivo] = useState('');
  const [paso, setPaso] = useState<'escribir' | 'confirmar' | 'listo'>('escribir');
  const [guardando, setGuardando] = useState(false);
  const [falla, setFalla] = useState<Extract<Resultado, { ok: false }> | null>(null);
  const [ingresando, setIngresando] = useState(false);
  const foco = useRef<HTMLParagraphElement>(null);
  const elegida = opciones.find((o) => o.clave === clave) ?? null;
  const largo = largoDelMotivo(motivo);

  // Cada paso y cada falla se lee desde el principio.
  useEffect(() => {
    if (paso !== 'escribir' || falla !== null) foco.current?.focus();
  }, [paso, falla]);

  const revisar = (e: FormEvent) => {
    e.preventDefault();
    const falta =
      faltaAntes?.() ??
      (elegida === null
        ? 'Elegí a qué estado pasa.'
        : largo < MINIMO_DEL_MOTIVO
          ? `El motivo necesita al menos ${MINIMO_DEL_MOTIVO} caracteres.`
          : null);
    setFalla(falta === null ? null : { ok: false, que: 'otra', texto: falta });
    if (falta === null) setPaso('confirmar');
  };

  const confirmar = async () => {
    if (elegida === null) return;
    setGuardando(true);
    setFalla(null);
    const resultado = await guardar(elegida, motivo);
    setGuardando(false);
    if (resultado.ok) {
      setPaso('listo');
      alGuardar();
      return;
    }
    setFalla(resultado);
    if (resultado.que !== 'sesion') setPaso('escribir');
  };

  if (paso === 'listo' && elegida !== null) {
    return (
      <div className="gestion-paso" role="status">
        <p ref={foco} tabIndex={-1}>
          ✓ Listo. {mayuscula(que)} pasó a «{elegida.queda}».
        </p>
        <p>{elegida.seLee}</p>
        <button type="button" className="datos-boton" onClick={alTerminar}>
          {despues}
        </button>
      </div>
    );
  }

  const queFallo = falla !== null && (
    <div className="gestion-falla" role="alert">
      <p ref={foco} tabIndex={-1}>
        {falla.texto}
      </p>
      {falla.que === 'cambio' && (
        <button type="button" className="datos-boton" onClick={alActualizar}>
          Actualizar
        </button>
      )}
      {falla.que === 'sesion' && !ingresando && (
        <button type="button" className="datos-boton" onClick={() => setIngresando(true)}>
          Ingresar
        </button>
      )}
    </div>
  );

  if (paso === 'confirmar' && elegida !== null) {
    return (
      <div className="gestion-paso">
        <p ref={falla === null ? foco : undefined} tabIndex={-1}>
          Vas a pasar {que} a «{elegida.queda}».
        </p>
        <p>Queda registrado y no se borra.</p>
        <p>Motivo: {motivo.trim()}</p>
        {queFallo}
        {ingresando ? (
          <IngresarCuenta
            tomaElFoco
            onListo={() => {
              setIngresando(false);
              setFalla(null);
            }}
            onCancelar={() => setIngresando(false)}
          />
        ) : (
          <div className="gestion-botones">
            <button type="button" className="datos-boton gestion-principal" disabled={guardando} onClick={() => void confirmar()}>
              {guardando ? 'Guardando…' : 'Sí, guardar'}
            </button>
            <button type="button" className="datos-boton" disabled={guardando} onClick={() => setPaso('escribir')}>
              Volver
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <form className="gestion-paso" onSubmit={revisar} noValidate>
      {antes}
      <fieldset>
        <legend>Pasar a</legend>
        {opciones.map((o) => (
          <label key={o.clave} className="gestion-opcion">
            <input type="radio" name={`${id}-estado`} value={o.clave} checked={clave === o.clave} onChange={() => setClave(o.clave)} />
            {o.texto}
          </label>
        ))}
      </fieldset>
      <label htmlFor={`${id}-motivo`}>{elegida?.soloDelComercio ? 'Motivo para el comercio' : 'Motivo público'}</label>
      <p id={`${id}-aviso`} className="datos-nota">
        {elegida?.soloDelComercio ? 'Lo lee solo el comercio. No escribas nombres, teléfonos ni direcciones.' : aviso}
      </p>
      <textarea
        id={`${id}-motivo`}
        rows={3}
        maxLength={500}
        value={motivo}
        aria-describedby={`${id}-aviso ${id}-cuenta`}
        onChange={(e) => setMotivo(e.target.value)}
      />
      <p id={`${id}-cuenta`} className="datos-nota">
        {largo} de {MINIMO_DEL_MOTIVO} caracteres como mínimo
      </p>
      {queFallo}
      <div className="gestion-botones">
        <button type="submit" className="datos-boton gestion-principal">
          Guardar decisión
        </button>
        {alCancelar !== undefined && (
          <button type="button" className="datos-boton" onClick={alCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
