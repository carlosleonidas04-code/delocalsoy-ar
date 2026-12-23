/**
 * DELocalSoy.AR — Fase 4 (#967, épica #964): «Consultar con una persona
 * responsable». Envía la pregunta a POST /api/asistente/consultas (M8-S3,
 * ADR-079) y lista las consultas públicas con su respuesta citada, su
 * abstención honesta o su «todavía sin respuesta».
 *
 * Convive con el ask de plantillas de PreguntarDestino, que queda en pantalla
 * hasta nuevo veredicto. El flujo es ASÍNCRONO: la respuesta la acredita una
 * persona; el contrato no tiene una respuesta instantánea. Sin PII y sin
 * estilos en línea (usa las clases existentes de .preguntar-destino); los
 * textos viven en lib/consultaAsistenteTexto.ts (OP-R1, con test).
 *
 * R5: cada fallo ofrece reintento y conserva lo escrito. WCAG 2.2 AA: role
 * status/alert sin aria-live redundante, estado con palabra además de color.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import {
  CONSULTA_MAX,
  enlaceSeguro,
  enviarConsulta,
  ErrorConsulta,
  esNodoConsulta,
  normalizarCatalogo,
  normalizarConsultas,
  type CatalogoFuentes,
  type ConsultaPublica,
} from '../../lib/consultaAsistente';
import * as T from '../../lib/consultaAsistenteTexto';
import { TEXTO_BOTON_INGRESAR } from '../../lib/ingresoCuenta';
import { IngresarCuenta } from '../IngresarCuenta';

type EstadoLista = { tipo: 'cargando' } | { tipo: 'ok'; consultas: ConsultaPublica[] } | { tipo: 'error' };
type EstadoEnvio =
  | { tipo: 'reposo' }
  | { tipo: 'enviando' }
  | { tipo: 'ok' }
  | { tipo: 'error'; texto: string };

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null; // almacenamiento bloqueado: se trata como «sin sesión» (R15)
  }
}

export function ConsultaAsistente({ nodoKey }: { nodoKey: string }) {
  const [pregunta, setPregunta] = useState('');
  const [envio, setEnvio] = useState<EstadoEnvio>({ tipo: 'reposo' });
  const [ingresando, setIngresando] = useState(false);
  const [lista, setLista] = useState<EstadoLista>({ tipo: 'cargando' });
  const [catalogo, setCatalogo] = useState<CatalogoFuentes | null>(null);
  const [catalogoFallo, setCatalogoFallo] = useState(false);
  const nodoValido = esNodoConsulta(nodoKey);

  const cargar = useCallback(async () => {
    if (!esNodoConsulta(nodoKey)) return;
    setLista({ tipo: 'cargando' });
    try {
      const res = await fetch('/api/asistente/consultas?nodo=' + encodeURIComponent(nodoKey));
      const cuerpo: unknown = await res.json().catch(() => null);
      const consultas = res.status === 200 ? normalizarConsultas(cuerpo) : null;
      setLista(consultas === null ? { tipo: 'error' } : { tipo: 'ok', consultas });
    } catch {
      setLista({ tipo: 'error' });
      return;
    }
    // El catálogo resuelve el título y la versión de cada cita; si falla, se dice y se muestran las citas tal como vienen.
    try {
      const res = await fetch('/api/asistente/fuentes?nodo=' + encodeURIComponent(nodoKey));
      const cuerpo: unknown = await res.json().catch(() => null);
      const indice = res.status === 200 ? normalizarCatalogo(cuerpo) : null;
      setCatalogo(indice);
      setCatalogoFallo(indice === null);
    } catch {
      setCatalogo(null);
      setCatalogoFallo(true);
    }
  }, [nodoKey]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setEnvio({ tipo: 'enviando' });
    try {
      await enviarConsulta({ transporte: (ruta, init) => fetch(ruta, init), token: leerToken }, nodoKey, pregunta);
      setPregunta('');
      setEnvio({ tipo: 'ok' });
      void cargar();
    } catch (err) {
      setEnvio({ tipo: 'error', texto: T.mensajeErrorConsulta(err instanceof ErrorConsulta ? err.codigo : 'servidor') });
    }
  };

  const hayToken = leerToken() !== null;

  return (
    <section className="preguntar-destino" aria-labelledby="consulta-asistente-titulo">
      <h3 id="consulta-asistente-titulo">{T.TITULO_CONSULTA}</h3>
      <p className="preguntar-destino__nota">{T.INTRO_CONSULTA}</p>
      <p className="preguntar-destino__nota">{T.NOTA_HERRAMIENTA}</p>

      {!nodoValido && <p role="status" className="preguntar-destino__nota">{T.TEXTO_NODO_INVALIDO}</p>}

      {nodoValido && !hayToken && !ingresando && (
        <>
          <p role="status" className="preguntar-destino__nota">{T.TEXTO_SIN_SESION}</p>
          <button type="button" className="preguntar-destino__boton" onClick={() => setIngresando(true)}>
            {TEXTO_BOTON_INGRESAR}
          </button>
        </>
      )}
      {nodoValido && !hayToken && ingresando && (
        <IngresarCuenta onListo={() => setIngresando(false)} onCancelar={() => setIngresando(false)} />
      )}

      {nodoValido && hayToken && (
        <form onSubmit={(e) => void enviar(e)} className="preguntar-destino__form">
          <label htmlFor="consulta-pregunta">{T.ETIQUETA_PREGUNTA}</label>
          <textarea
            id="consulta-pregunta"
            rows={4}
            maxLength={CONSULTA_MAX}
            value={pregunta}
            onChange={(ev) => setPregunta(ev.target.value)}
            aria-describedby="consulta-ayuda"
          />
          <p id="consulta-ayuda" className="preguntar-destino__nota">
            {T.AVISO_PUBLICO} {T.textoContador(pregunta)}.
          </p>
          <button type="submit" className="preguntar-destino__boton" disabled={envio.tipo === 'enviando'}>
            {envio.tipo === 'enviando' ? T.TEXTO_BOTON_ENVIANDO : T.TEXTO_BOTON_ENVIAR}
          </button>
          {envio.tipo === 'ok' && <p role="status" className="preguntar-destino__nota">{T.TEXTO_REGISTRADA}</p>}
          {envio.tipo === 'error' && <p role="alert" className="preguntar-destino__nota">{envio.texto}</p>}
        </form>
      )}

      <h3>{T.TITULO_LISTA}</h3>
      <p className="preguntar-destino__nota">{T.NOTA_ORDEN}</p>

      {lista.tipo === 'cargando' && nodoValido && (
        <p role="status" className="preguntar-destino__nota">{T.MENSAJE_CARGANDO_LISTA}</p>
      )}
      {lista.tipo === 'error' && nodoValido && (
        <div role="alert">
          <p className="preguntar-destino__nota">{T.MENSAJE_ERROR_LISTA}</p>
          <button type="button" className="preguntar-destino__boton" onClick={() => void cargar()}>
            {T.TEXTO_BOTON_REINTENTAR}
          </button>
        </div>
      )}
      {lista.tipo === 'ok' && (
        <>
          <p role="status" className="preguntar-destino__nota">
            {lista.consultas.length === 0 ? T.MENSAJE_LISTA_VACIA : T.textoCantidadConsultas(lista.consultas.length)}
          </p>
          {catalogoFallo && <p className="preguntar-destino__nota">{T.MENSAJE_CATALOGO_NO_DISPONIBLE}</p>}
          {lista.consultas.length > 0 && (
            <ul className="preguntar-destino__fragmentos" aria-label="Consultas recientes y sus respuestas">
              {lista.consultas.map((c) => (
                <li key={c.id}>
                  <strong>{c.pregunta}</strong>
                  {c.salida.tipo === 'sin_salida' && <p className="preguntar-destino__nota">{T.TEXTO_SIN_RESPUESTA}</p>}
                  {c.salida.tipo === 'ilegible' && <p className="preguntar-destino__nota">{T.TEXTO_RESPUESTA_ILEGIBLE}</p>}
                  {c.salida.tipo === 'respuesta' && (
                    <div>
                      <p className="preguntar-destino__nota"><strong>{T.ROTULO_RESPUESTA}</strong></p>
                      <p className="preguntar-destino__nota">{c.salida.texto}</p>
                      <ul>
                        {c.salida.citas.map((cita, i) => {
                          const ref = catalogo === null ? null : enlaceSeguro(catalogo[cita.fuente_id]?.referencia ?? null);
                          return (
                            <li key={cita.fuente_id + '-' + String(cita.version) + '-' + String(i)} className="preguntar-destino__nota">
                              {T.textoCita(cita, catalogo)}
                              {ref !== null && (
                                <>
                                  {' '}
                                  <a href={ref} rel="noopener noreferrer">Abrir la fuente</a>
                                </>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                      <p className="preguntar-destino__nota">{T.textoResponsable(c.salida.responsable)}</p>
                    </div>
                  )}
                  {c.salida.tipo === 'abstencion' && (
                    <div>
                      <p className="preguntar-destino__nota"><strong>{T.ROTULO_ABSTENCION}</strong></p>
                      <p className="preguntar-destino__nota">{T.TEXTO_ABSTENCION_SIN_CITAS}</p>
                      <p className="preguntar-destino__nota">{c.salida.texto}</p>
                      <p className="preguntar-destino__nota">{T.textoDerivacion(c.salida.derivacion)}</p>
                      <p className="preguntar-destino__nota">{T.textoResponsable(c.salida.responsable)}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

export default ConsultaAsistente;
