/**
 * DELocalSoy.AR — Reclamar la titularidad de un comercio (F2 de
 * docs/pantallas/ESPECIFICACION_PANTALLAS_FALTANTES.md).
 *
 * POST /api/comercios/:id/titular. El número (expediente o CUIT) es dato
 * personal por diseño: viaja una sola vez, se vacía del formulario al
 * terminar y ningún mensaje lo repite (Ley 25.326, ADR-036). Consentimiento
 * explícito, jamás pre-marcado (ADR-027). Fuera de SesionProvider: lee el
 * token directo y ofrece el ingreso transversal (F1) si falta.
 */
import { useState, type FormEvent } from 'react';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import { TEXTO_BOTON_INGRESAR } from '../lib/ingresoCuenta';
import { IngresarCuenta } from './IngresarCuenta';
import {
  ErrorMiComercio,
  ETIQUETA_METODO,
  mensajeErrorMiComercio,
  reclamarTitularidad,
  TEXTO_AYUDA_RECLAMO,
  TEXTO_BOTON_RECLAMAR,
  TEXTO_CONSENTIMIENTO_RECLAMO,
  TEXTO_RECLAMO_LISTO,
  TEXTO_SIN_SESION_BANDEJA,
  TITULO_RECLAMO,
  validarReclamo,
  type MetodoReclamo,
} from '../lib/miComercio';

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null; // almacenamiento bloqueado: se trata como «sin sesión» (R15)
  }
}

export interface PropsReclamarTitularidad {
  comercioId: string;
  nombre: string;
  /** Avisa que el reclamo quedó registrado (para refrescar la lista). */
  onReclamado?: () => void;
}

export function ReclamarTitularidad({ comercioId, nombre, onReclamado }: PropsReclamarTitularidad) {
  const [abierto, setAbierto] = useState(false);
  const [metodo, setMetodo] = useState<MetodoReclamo>('cuit');
  const [identificador, setIdentificador] = useState('');
  const [consentimiento, setConsentimiento] = useState(false); // ADR-027: jamás pre-marcado
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listo, setListo] = useState(false);
  const [ingresando, setIngresando] = useState(false);
  const idBase = 'reclamo-' + comercioId;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const invalido = validarReclamo({ metodo, identificador, consentimiento });
    if (invalido !== null) {
      setError(mensajeErrorMiComercio(invalido));
      return;
    }
    setError(null);
    setEnviando(true);
    try {
      await reclamarTitularidad({ transporte: (ruta, init) => fetch(ruta, init), token: leerToken }, comercioId, {
        metodo,
        identificador,
        consentimiento,
      });
      setIdentificador('');
      setConsentimiento(false);
      setListo(true);
      onReclamado?.();
    } catch (err) {
      setError(mensajeErrorMiComercio(err instanceof ErrorMiComercio ? err.codigo : 'servidor'));
    } finally {
      setEnviando(false);
    }
  };

  const hayToken = abierto ? leerToken() !== null : true;

  return (
    <div className="vitrina-comercios__relay">
      <button
        type="button"
        className="vitrina-comercios__boton"
        aria-expanded={abierto}
        aria-controls={idBase + '-panel'}
        onClick={() => setAbierto((v) => !v)}
      >
        {TEXTO_BOTON_RECLAMAR}
        <span className="vitrina-comercios__solo-lectores"> {nombre}</span>
      </button>

      {abierto && (
        <div id={idBase + '-panel'}>
          {listo && <p role="status" className="vitrina-comercios__nota">{TEXTO_RECLAMO_LISTO}</p>}

          {!listo && !hayToken && !ingresando && (
            <>
              <p className="vitrina-comercios__nota">{TEXTO_SIN_SESION_BANDEJA}</p>
              <button type="button" className="vitrina-comercios__boton" onClick={() => setIngresando(true)}>
                {TEXTO_BOTON_INGRESAR}
              </button>
            </>
          )}
          {!listo && !hayToken && ingresando && (
            <IngresarCuenta onListo={() => setIngresando(false)} onCancelar={() => setIngresando(false)} />
          )}

          {!listo && hayToken && (
            <form onSubmit={(ev) => void enviar(ev)}>
              <h4>{TITULO_RECLAMO}</h4>
              <p className="vitrina-comercios__nota">{TEXTO_AYUDA_RECLAMO}</p>
              <label htmlFor={idBase + '-metodo'}>¿Con qué dato lo demostrás?</label>
              <select
                id={idBase + '-metodo'}
                value={metodo}
                onChange={(ev) => setMetodo(ev.target.value as MetodoReclamo)}
              >
                {(Object.keys(ETIQUETA_METODO) as MetodoReclamo[]).map((m) => (
                  <option key={m} value={m}>
                    {ETIQUETA_METODO[m]}
                  </option>
                ))}
              </select>
              <label htmlFor={idBase + '-dato'}>{ETIQUETA_METODO[metodo]}</label>
              <input
                id={idBase + '-dato'}
                type="text"
                autoComplete="off"
                value={identificador}
                onChange={(ev) => setIdentificador(ev.target.value)}
              />
              <label htmlFor={idBase + '-consentimiento'}>
                <input
                  id={idBase + '-consentimiento'}
                  type="checkbox"
                  checked={consentimiento}
                  onChange={(ev) => setConsentimiento(ev.target.checked)}
                />
                {TEXTO_CONSENTIMIENTO_RECLAMO}
              </label>
              {error && <p role="alert" className="vitrina-comercios__nota">{error}</p>}
              <button type="submit" className="vitrina-comercios__boton" disabled={enviando}>
                {enviando ? 'Enviando…' : 'Enviar reclamo'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export default ReclamarTitularidad;
