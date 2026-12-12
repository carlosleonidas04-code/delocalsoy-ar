import { useState, type FormEvent } from 'react';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import { TEXTO_BOTON_INGRESAR } from '../lib/ingresoCuenta';
import { IngresarCuenta } from './IngresarCuenta';
import {
  ErrorRelay,
  TEXTO_AYUDA_MENSAJE,
  TEXTO_BOTON_ESCRIBIR,
  TEXTO_CANAL_ASINCRONO,
  TEXTO_ACEPTADO,
  TEXTO_ENVIANDO,
  TEXTO_SIN_SESION,
  TEXTO_YA_ENVIADO,
  RELAY_MENSAJE_MAX,
  enviarRelay,
  mensajeErrorRelay,
  puedeEnviarRelay,
  textoContador,
  textoSinCanal,
  validarMensajeRelay,
  type ResultadoRelay,
} from '../lib/comercioRelay';

/**
 * Mensaje al comercio por la plataforma (slice 2b del rediseño del territorio;
 * MK-4a #427). Vive DENTRO de cada ficha de la vitrina: no hay chat ni datos
 * de contacto, y el envío no promete lectura (202 asíncrono honesto).
 *
 * Sesión: ComerciosPanel se monta en App.tsx FUERA de SesionProvider (regla
 * M0: App.tsx no se toca), así que acá NO se usa useSesion(): se lee el token
 * del navegador igual que ReportarDestino, y la compuerta real es el servidor
 * (401 → «tu sesión venció»). Sin token se dice, jamás se finge un envío (R15).
 *
 * Todos los textos viven en lib/comercioRelay.ts (OP-R1); los errores del
 * servidor nunca se muestran tal cual (anti-eco, Ley 25.326).
 */

type EstadoEnvio =
  | { tipo: 'reposo' }
  | { tipo: 'enviando' }
  | { tipo: 'ok'; resultado: ResultadoRelay }
  | { tipo: 'error'; texto: string };

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null; // almacenamiento bloqueado: se trata como «sin sesión» (R15)
  }
}

export interface PropsComercioRelayForm {
  comercioId: string;
  nombre: string;
  titularidadEstado: string;
}

export function ComercioRelayForm({ comercioId, nombre, titularidadEstado }: PropsComercioRelayForm) {
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState('');
  const [envio, setEnvio] = useState<EstadoEnvio>({ tipo: 'reposo' });
  const [ingresando, setIngresando] = useState(false);
  const idCampo = 'relay-' + comercioId;

  const hayCanal = puedeEnviarRelay(titularidadEstado);
  const hayToken = abierto ? leerToken() !== null : true;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const invalido = validarMensajeRelay(texto);
    if (invalido !== null) {
      setEnvio({ tipo: 'error', texto: mensajeErrorRelay(invalido) });
      return;
    }
    setEnvio({ tipo: 'enviando' });
    try {
      const resultado = await enviarRelay(
        { transporte: (ruta, init) => fetch(ruta, init), token: leerToken },
        comercioId,
        texto
      );
      setTexto('');
      setEnvio({ tipo: 'ok', resultado });
    } catch (err) {
      setEnvio({ tipo: 'error', texto: mensajeErrorRelay(err instanceof ErrorRelay ? err.codigo : 'servidor') });
    }
  };

  return (
    <div className="vitrina-comercios__relay">
      <button
        type="button"
        className="vitrina-comercios__boton"
        aria-expanded={abierto}
        aria-controls={idCampo + '-panel'}
        onClick={() => setAbierto((v) => !v)}
      >
        {TEXTO_BOTON_ESCRIBIR}
        <span className="vitrina-comercios__solo-lectores"> a {nombre}</span>
      </button>

      {abierto && (
        <div id={idCampo + '-panel'}>
          {!hayCanal && <p className="vitrina-comercios__nota">{textoSinCanal(titularidadEstado)}</p>}

          {hayCanal && !hayToken && !ingresando && (
            <>
              <p className="vitrina-comercios__nota">{TEXTO_SIN_SESION}</p>
              <button type="button" className="vitrina-comercios__boton" onClick={() => setIngresando(true)}>
                {TEXTO_BOTON_INGRESAR}
              </button>
            </>
          )}
          {hayCanal && !hayToken && ingresando && (
            <IngresarCuenta onListo={() => setIngresando(false)} onCancelar={() => setIngresando(false)} />
          )}

          {hayCanal && hayToken && (
            <form onSubmit={(e) => void enviar(e)}>
              <label htmlFor={idCampo}>Tu mensaje para {nombre}</label>
              <textarea
                id={idCampo}
                className="vitrina-comercios__mensaje"
                rows={4}
                maxLength={RELAY_MENSAJE_MAX}
                value={texto}
                onChange={(ev) => setTexto(ev.target.value)}
                aria-describedby={idCampo + '-ayuda'}
              />
              <p id={idCampo + '-ayuda'} className="vitrina-comercios__nota">
                {TEXTO_AYUDA_MENSAJE} {textoContador(texto)}.
              </p>
              <p className="vitrina-comercios__nota">{TEXTO_CANAL_ASINCRONO}</p>
              <button type="submit" className="vitrina-comercios__boton" disabled={envio.tipo === 'enviando'}>
                {envio.tipo === 'enviando' ? 'Enviando…' : 'Enviar mensaje'}
              </button>
              {envio.tipo === 'enviando' && (
                <p role="status" aria-live="polite" className="vitrina-comercios__nota">
                  {TEXTO_ENVIANDO}
                </p>
              )}
              {envio.tipo === 'ok' && (
                <p role="status" aria-live="polite" className="vitrina-comercios__nota">
                  {envio.resultado.tipo === 'ya_enviado' ? TEXTO_YA_ENVIADO : TEXTO_ACEPTADO}
                </p>
              )}
              {envio.tipo === 'error' && (
                <p role="alert" aria-live="polite" className="vitrina-comercios__nota">
                  {envio.texto}
                </p>
              )}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
