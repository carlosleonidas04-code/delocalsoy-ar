/**
 * Avanzar una carga por su código (WP-2.13), solo para la administración: se
 * confirma en la página antes de guardar. Si algo falla, lo escrito sigue ahí.
 */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { PASOS, avanzarCarga, type ResultadoDeAvance } from '../../lib/cargas';
import { IngresarCuenta } from '../IngresarCuenta';

export function AvanzarCarga({ alPublicar }: { alPublicar: () => void }) {
  const [codigo, setCodigo] = useState('');
  const [estado, setEstado] = useState<string>(PASOS[0].estado);
  const [motivo, setMotivo] = useState('');
  const [momento, setMomento] = useState<'escribir' | 'confirmar' | 'listo'>('escribir');
  const [guardando, setGuardando] = useState(false);
  const [falla, setFalla] = useState<Extract<ResultadoDeAvance, { ok: false }> | null>(null);
  const [ingresando, setIngresando] = useState(false);
  const foco = useRef<HTMLParagraphElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const paso = PASOS.find((p) => p.estado === estado) ?? PASOS[0];

  // Cada momento y cada falla se lee desde el principio.
  useEffect(() => {
    if (momento !== 'escribir' || falla !== null) foco.current?.focus();
  }, [momento, falla]);

  const revisar = (e: FormEvent) => {
    e.preventDefault();
    const falta = codigo.trim() === '';
    setFalla(falta ? { ok: false, sesion: false, texto: 'Escribí el código de la carga.' } : null);
    if (!falta) setMomento('confirmar');
  };

  const confirmar = async () => {
    setGuardando(true);
    setFalla(null);
    const resultado = await avanzarCarga(codigo.trim(), paso, motivo);
    setGuardando(false);
    if (resultado.ok) {
      setMomento('listo');
      if (paso.estado === 'publicado') alPublicar();
      return;
    }
    setFalla(resultado);
    if (!resultado.sesion) setMomento('escribir');
  };

  const otra = () => {
    setCodigo('');
    setEstado(PASOS[0].estado);
    setMotivo('');
    setMomento('escribir');
    window.setTimeout(() => campo.current?.focus(), 0);
  };

  if (momento === 'listo') {
    return (
      <div className="gestion-paso" role="status">
        <p ref={foco} tabIndex={-1}>
          ✓ Listo. La carga pasó a «{paso.nombre}».
        </p>
        <button type="button" className="datos-boton" onClick={otra}>
          Avanzar otra
        </button>
      </div>
    );
  }

  const queFallo = falla !== null && (
    <div className="gestion-falla" role="alert">
      <p ref={foco} tabIndex={-1}>
        {falla.texto}
      </p>
      {falla.sesion && !ingresando && (
        <button type="button" className="datos-boton" onClick={() => setIngresando(true)}>
          Ingresar
        </button>
      )}
    </div>
  );

  if (momento === 'confirmar') {
    return (
      <div className="gestion-paso">
        <p ref={falla === null ? foco : undefined} tabIndex={-1}>
          Vas a pasar la carga a «{paso.nombre}». Una carga solo avanza: no vuelve al paso anterior.
        </p>
        <p>Código: {codigo.trim()}</p>
        <p>{motivo.trim() === '' ? 'Sin motivo escrito.' : `Motivo, que puede leer cualquiera: ${motivo.trim()}`}</p>
        {paso.estado === 'publicado' && <p>Desde ese momento la puede ver cualquiera.</p>}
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
            <button
              type="button"
              className="datos-boton gestion-principal"
              disabled={guardando}
              onClick={() => void confirmar()}
            >
              {guardando ? 'Guardando…' : 'Sí, avanzar'}
            </button>
            <button type="button" className="datos-boton" disabled={guardando} onClick={() => setMomento('escribir')}>
              Volver
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <form className="gestion-paso" onSubmit={revisar} noValidate>
      <p>Una carga que todavía no se publicó no se puede listar. Necesitás su código.</p>
      <label htmlFor="carga-codigo">Código de la carga</label>
      <input
        id="carga-codigo"
        ref={campo}
        className="gestion-campo"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
      />
      <label htmlFor="carga-paso">Pasar a</label>
      <select id="carga-paso" value={estado} onChange={(e) => setEstado(e.target.value)}>
        {PASOS.map((p) => (
          <option key={p.estado} value={p.estado}>
            {p.nombre}
          </option>
        ))}
      </select>
      <label htmlFor="carga-motivo">Motivo (opcional)</label>
      <p id="carga-aviso" className="datos-nota">
        Este motivo lo puede leer cualquiera, también si la carga no se publicó. Hasta 500 caracteres. No escribas
        datos de personas.
      </p>
      <textarea
        id="carga-motivo"
        rows={3}
        maxLength={500}
        value={motivo}
        aria-describedby="carga-aviso"
        onChange={(e) => setMotivo(e.target.value)}
      />
      {queFallo}
      <div className="gestion-botones">
        <button type="submit" className="datos-boton gestion-principal">
          Avanzar
        </button>
      </div>
    </form>
  );
}
