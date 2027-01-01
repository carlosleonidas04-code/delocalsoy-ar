/**
 * «Entrar con código» (8.1, `ola2-codigo`): después de la contraseña, el código
 * de la aplicación o uno de repuesto. Reemplaza al formulario de ingreso: con la
 * contraseña sola no hay ninguna sesión abierta.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { validarCodigo, type ErrorDeIngreso } from '../../lib/ingresoCuenta';
import { SIN_CONEXION, type Resultado } from '../../lib/porCorreo';
import type { SegundoPasoIngreso } from '../../lib/sesion';
import './ingreso.css';

export interface PropsEntrarConCodigo {
  id: string;
  valor: SegundoPasoIngreso;
  onCambio: (valor: SegundoPasoIngreso) => void;
  onEntrar: () => void;
  /** Sin la aplicación ni los repuestos: que lo compruebe una persona del equipo. */
  pedirAyuda: () => Promise<Resultado>;
  /** Vuelve al correo y la contraseña. */
  onVolver: () => void;
  cargando: boolean;
  /** Lo que contestó el servidor. */
  error: ErrorDeIngreso | null;
  nivel?: 2 | 3;
}

type Con = 'aplicacion' | 'repuesto' | 'nada';
const NO_SE_PIDIO: Partial<Record<Resultado, string>> = {
  demasiados: 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.',
  sin_correo: 'Todavía no podemos mandar correos desde la plataforma, y sin avisarte no lo sacamos. Probá más adelante.',
  ocupado: 'Tu cuenta ya no tiene segundo paso. Volvé a la contraseña y entrá.',
};
const TITULO: Record<Con, string> = {
  aplicacion: 'Un paso más',
  repuesto: 'Código de repuesto',
  nada: 'Recuperar la cuenta',
};

function PedirAyuda({ pedir }: { pedir: () => Promise<Resultado> }) {
  const [ocupado, setOcupado] = useState(false);
  const [quedo, setQuedo] = useState<Resultado | null>(null);
  const mandar = async () => {
    if (ocupado) return;
    setQuedo(null);
    setOcupado(true);
    setQuedo(await pedir());
    setOcupado(false);
  };
  if (quedo === 'listo') {
    return (
      <div role="status">
        <p>✓ Recibimos tu pedido.</p>
        <p>Te escribe una persona del equipo al correo de tu cuenta: contestale desde ahí. Nunca te va a pedir la contraseña ni un código.</p>
        <p>Después te avisamos y esperamos 24 horas, por si no fuiste vos. Recién ahí entrás con tu contraseña y lo activás de nuevo.</p>
      </div>
    );
  }
  return (
    <>
      <p>Te avisamos al correo de tu cuenta y esperamos 24 horas, por si no fuiste vos. Después entrás y lo activás de nuevo.</p>
      {quedo !== null && <p role="alert">{NO_SE_PIDIO[quedo] ?? SIN_CONEXION}</p>}
      <button type="button" className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" aria-disabled={ocupado} onClick={() => void mandar()}>
        {ocupado ? 'Un momento…' : 'Pedir que me ayuden'}
      </button>
      <p className="crear-cuenta-vecino__nota">Mientras tanto podés mirar todo sin cuenta.</p>
    </>
  );
}

export function EntrarConCodigo({ id, valor, onCambio, onEntrar, pedirAyuda, onVolver, cargando, error, nivel = 3 }: PropsEntrarConCodigo) {
  const [con, setCon] = useState<Con>('aplicacion');
  const [falta, setFalta] = useState<string | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const Titulo = nivel === 2 ? 'h2' : 'h3';
  const Subtitulo = nivel === 2 ? 'h3' : 'h4';

  useEffect(() => {
    (con === 'nada' ? titulo : campo).current?.focus();
  }, [con]);
  // El código equivocado se borra: el foco vuelve al campo para escribir otro.
  useEffect(() => {
    if (error !== null) campo.current?.focus();
  }, [error]);

  const pasarA = (otro: Con) => {
    setCon(otro);
    setFalta(null);
    onCambio({ ...valor, codigo: '' });
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const invalido = validarCodigo(valor.codigo, con === 'repuesto');
    setFalta(invalido);
    if (invalido === null) onEntrar();
    else campo.current?.focus();
  };
  const boton = (texto: string, alTocar: () => void) => (
    <button type="button" className="crear-cuenta-vecino__boton" onClick={alTocar} disabled={cargando}>
      {texto}
    </button>
  );
  const aviso = falta ?? error?.texto ?? null;

  return (
    <div className="crear-cuenta-vecino" role="group" aria-labelledby={`${id}-titulo`}>
      <Titulo id={`${id}-titulo`} ref={titulo} tabIndex={-1}>
        {TITULO[con]}
      </Titulo>
      <p>Tu contraseña está bien. Falta el código.</p>
      {con === 'nada' ? (
        <>
          <Subtitulo>Hay que comprobar que sos vos</Subtitulo>
          <p>
            Sin el teléfono y sin los códigos, no podemos abrir la cuenta desde acá. Lo tiene que comprobar una persona
            del equipo, con los datos que ya estaban en tu cuenta.
          </p>
          <PedirAyuda pedir={pedirAyuda} />
          {boton('Encontré un código de repuesto', () => pasarA('repuesto'))}
        </>
      ) : (
        <>
          <form onSubmit={enviar} noValidate>
            <label htmlFor={id}>{con === 'aplicacion' ? 'Código de tu aplicación' : 'Código de repuesto'}</label>
            <input
              key={con}
              ref={campo}
              id={id}
              type="text"
              inputMode={con === 'aplicacion' ? 'numeric' : 'text'}
              autoComplete={con === 'aplicacion' ? 'one-time-code' : 'off'}
              autoCapitalize={con === 'repuesto' ? 'characters' : 'none'}
              spellCheck={false}
              maxLength={20}
              aria-describedby={`${id}-nota${aviso ? ` ${id}-aviso` : ''}`}
              aria-invalid={aviso !== null}
              value={valor.codigo}
              onChange={(e) => onCambio({ ...valor, codigo: e.target.value })}
            />
            <p id={`${id}-nota`} className="crear-cuenta-vecino__nota">
              {con === 'aplicacion'
                ? 'Son 6 números. Cambia cada 30 segundos.'
                : 'Uno de los 8 que guardaste. Cada uno sirve una sola vez.'}
            </p>
            {con === 'aplicacion' && (
              <>
                <label className="crear-cuenta-vecino__consentimiento" htmlFor={`${id}-recordar`}>
                  <input
                    id={`${id}-recordar`}
                    type="checkbox"
                    checked={valor.recordar}
                    aria-describedby={`${id}-recordar-nota`}
                    onChange={(e) => onCambio({ ...valor, recordar: e.target.checked })}
                  />
                  No pedirlo por 12 horas en este teléfono
                </label>
                <p id={`${id}-recordar-nota`} className="crear-cuenta-vecino__nota">
                  No lo marques en un teléfono prestado.
                </p>
              </>
            )}
            {aviso && (
              <p role="alert" id={`${id}-aviso`}>
                {aviso}
              </p>
            )}
            <button type="submit" className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" disabled={cargando}>
              {cargando ? 'Un momento…' : con === 'aplicacion' ? 'Entrar' : 'Entrar con este código'}
            </button>
          </form>
          {error?.agotado && (
            <>
              <Subtitulo>Si no fuiste vos</Subtitulo>
              <p>Alguien tiene tu contraseña, pero no pudo entrar.</p>
            </>
          )}
          {con === 'aplicacion' ? (
            boton('No tengo la aplicación acá', () => pasarA('repuesto'))
          ) : (
            <>
              {boton('Volver al código de la aplicación', () => pasarA('aplicacion'))}
              {boton('Tampoco tengo los de repuesto', () => pasarA('nada'))}
            </>
          )}
          <p className="crear-cuenta-vecino__nota">
            Nadie de la plataforma te lo va a pedir, ni por teléfono ni por mensaje.
          </p>
        </>
      )}
      {boton('Volver a la contraseña', onVolver)}
    </div>
  );
}

/** Entró con uno de repuesto: cuántos le quedan, antes de seguir. */
export function EntroConRepuesto({ quedan, onSeguir, nivel = 3 }: { quedan: number; onSeguir: () => void; nivel?: 2 | 3 }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current?.focus(), []);
  const Titulo = nivel === 2 ? 'h2' : 'h3';
  return (
    <div className="crear-cuenta-vecino" role="group" aria-labelledby="entro-con-repuesto">
      <Titulo id="entro-con-repuesto" ref={titulo} tabIndex={-1}>
        Listo
      </Titulo>
      <p>✓ Entraste.</p>
      <p>
        {quedan === 0
          ? 'No te quedan códigos de repuesto.'
          : quedan === 1
            ? 'Te queda 1 código de repuesto.'
            : `Te quedan ${quedan} códigos de repuesto.`}{' '}
        Los nuevos se hacen en Mi cuenta, en «Segundo paso para entrar».
      </p>
      <button type="button" className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario" onClick={onSeguir}>
        Seguir
      </button>
    </div>
  );
}
