/**
 * DELocalSoy.AR — Tablero 9: lugares con valor patrimonial (issue #778, mapa
 * de las rutas P1 ratificada por la DH el 5/12/2026). Rediseño de la slice 3b
 * del territorio: lenguaje de vecino, reintento ante cada fallo y estilos por
 * clase (sin estilos en línea).
 *
 * Pantalla PÚBLICA de la ficha patrimonial y sus testimonios (VIG-004 +
 * VIG-009 R1). Montada en PortalPanel (patrón Tablero 8 #775); el PATCH de
 * custodia NO entra aquí: ya tiene pantalla de gestión en A3 (VIG-004, EV-044).
 *
 * La ficha pública NUNCA trae sensible ni sensible_nota (ADR-036) y los
 * testimonios SIEMPRE declaran que no son diagnóstico (R15): un false del
 * checklist «no lo observó», no «está sano». El observador queda como hash del
 * servidor y NO se muestra; la UI jamás pide ni muestra nombre (Ley 25.326,
 * ADR-027). El alta exige sesión (la API es la compuerta, 401 real).
 *
 * Todos los textos viven en lib/patrimonioTexto.ts (OP-R1, con su test).
 * WCAG 2.2 AA: role=status/alert, headings jerárquicos, objetivos de 44 px.
 */
import { lugarIdDesdeHash } from '../lib/navegacionIA';
import { useCallback, useEffect, useState } from 'react';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import { etiquetaNodoVecino, etiquetaZonaVecino } from '../lib/comerciosVitrinaTexto';
import {
  ETIQUETAS_CHECKLIST_OBSERVACION,
  ETIQUETAS_TIPO_EVIDENCIA,
  normalizarAltaObservacion,
  normalizarFichaPatrimonio,
  normalizarListaActivos,
  normalizarObservaciones,
  NODOS_PATRIMONIO,
  type ActivoPublico,
  type BandejaObservaciones,
  type ChecklistObservacion,
  type FichaPatrimonio,
  type NodoPatrimonio,
} from '../lib/patrimonio';
import * as T from '../lib/patrimonioTexto';

type ListaState =
  | { status: 'loading' }
  | { status: 'ok'; activos: ActivoPublico[] }
  | { status: 'error' };

type FichaState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; ficha: FichaPatrimonio; bandeja: BandejaObservaciones }
  | { status: 'sin_ficha' }
  | { status: 'error' };

const CHECKLIST_VACIO: ChecklistObservacion = {
  grietas: false,
  cornisas: false,
  techos: false,
  maderos: false,
  muros: false,
};

function tokenSesion(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const token = window.localStorage.getItem(CLAVE_TOKEN_SESION);
    return token !== null && token !== '' ? token : null;
  } catch {
    return null; // almacenamiento bloqueado: se trata como «sin sesión» (R15)
  }
}

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function PatrimonioPublicoPanel() {
  const [nodo, setNodo] = useState<NodoPatrimonio>('iglesia');
  const [lista, setLista] = useState<ListaState>({ status: 'loading' });
  const [fichaState, setFichaState] = useState<FichaState>({ status: 'idle' });
  const [activoElegido, setActivoElegido] = useState<string | null>(null);
  const [cargandoFicha, setCargandoFicha] = useState<string | null>(null);

  // Formulario de testimonio (solo con sesión; casillas DESMARCADAS por defecto)
  const [fecha, setFecha] = useState(hoyISO());
  const [checklist, setChecklist] = useState<ChecklistObservacion>({ ...CHECKLIST_VACIO });
  const [nota, setNota] = useState('');
  const [tipoEvidencia, setTipoEvidencia] = useState('field_observation');
  const [descripcionEvidencia, setDescripcionEvidencia] = useState('');
  const [urlEvidencia, setUrlEvidencia] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensajeForm, setMensajeForm] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const cargarLista = useCallback(async (nodoKey: NodoPatrimonio) => {
    setLista({ status: 'loading' });
    setFichaState({ status: 'idle' });
    setActivoElegido(null);
    try {
      const res = await fetch('/api/activos?estado=aprobado&nodo=' + nodoKey);
      const cuerpo: unknown = await res.json().catch(() => null);
      const activos = normalizarListaActivos(cuerpo);
      if (res.status === 200 && activos !== null) {
        setLista({ status: 'ok', activos });
      } else if (res.status === 404) {
        setLista({ status: 'ok', activos: [] });
      } else {
        setLista({ status: 'error' });
      }
    } catch {
      setLista({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargarLista(nodo);
  }, [nodo, cargarLista]);

  /** `refresco` vuelve a leer la ficha tras un testimonio sin desmontar el
   * formulario ni borrar el aviso de «listo». */
  const abrirFicha = useCallback(async (activoId: string, refresco = false) => {
    setActivoElegido(activoId);
    if (!refresco) {
      setFichaState({ status: 'loading' });
      setCargandoFicha(activoId);
      setMensajeForm(null);
    }
    try {
      const resFicha = await fetch('/api/patrimonio/' + encodeURIComponent(activoId));
      const cuerpoFicha: unknown = await resFicha.json().catch(() => null);
      if (resFicha.status === 404) {
        setFichaState({ status: 'sin_ficha' });
        return;
      }
      const ficha = normalizarFichaPatrimonio(cuerpoFicha);
      if (resFicha.status !== 200 || ficha === null) {
        if (!refresco) setFichaState({ status: 'error' });
        return;
      }
      const resObs = await fetch('/api/patrimonio/' + encodeURIComponent(activoId) + '/observaciones');
      const cuerpoObs: unknown = await resObs.json().catch(() => null);
      const bandeja = resObs.status === 200 ? normalizarObservaciones(cuerpoObs) : null;
      setFichaState({
        status: 'ok',
        ficha,
        bandeja:
          bandeja ?? {
            observaciones: [],
            count: 0,
            estado_conservacion_global: null,
            estado_conservacion_nota: T.TEXTO_NOTA_TESTIMONIOS,
          },
      });
    } catch {
      if (!refresco) setFichaState({ status: 'error' });
    } finally {
      if (!refresco) setCargandoFicha(null);
    }
  }, []);

  // F5: enlace «#lugar/:id». Abre la ficha de ese lugar; si no existe, la propia
  // ficha lo dice («sin ficha», R15). Se vuelve a leer al cambiar el hash.
  useEffect(() => {
    const abrirDesdeHash = () => {
      const id = lugarIdDesdeHash(window.location.hash);
      if (id !== null) void abrirFicha(id);
    };
    abrirDesdeHash();
    window.addEventListener('hashchange', abrirDesdeHash);
    return () => window.removeEventListener('hashchange', abrirDesdeHash);
  }, [abrirFicha]);

  const enviarObservacion = useCallback(async () => {
    const ficha = fichaState.status === 'ok' ? fichaState.ficha : null;
    if (ficha === null) return;
    const token = tokenSesion();
    if (token === null) {
      setMensajeForm({ tipo: 'error', texto: T.ERROR_SIN_SESION });
      return;
    }
    if (fecha > hoyISO()) {
      setMensajeForm({ tipo: 'error', texto: T.ERROR_FECHA_FUTURA });
      return;
    }
    if (descripcionEvidencia.trim().length < 3) {
      setMensajeForm({ tipo: 'error', texto: T.ERROR_EVIDENCIA_CORTA });
      return;
    }
    setEnviando(true);
    setMensajeForm(null);
    try {
      const evidencia: Record<string, unknown> = {
        evidence_type: tipoEvidencia,
        descripcion: descripcionEvidencia.trim(),
      };
      if (urlEvidencia.trim() !== '') evidencia.reference_url = urlEvidencia.trim();
      const cuerpo: Record<string, unknown> = {
        fecha_observacion: fecha,
        checklist: { ...checklist },
        evidencia,
      };
      if (nota.trim() !== '') cuerpo.nota = nota.trim();
      const res = await fetch('/api/patrimonio/' + encodeURIComponent(ficha.activo_id) + '/observaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(cuerpo),
      });
      const crudo: unknown = await res.json().catch(() => null);
      if (res.status === 401) {
        setMensajeForm({ tipo: 'error', texto: T.ERROR_SESION_VENCIDA });
        return;
      }
      if (res.status === 400) {
        setMensajeForm({ tipo: 'error', texto: T.ERROR_DATOS_PERSONALES });
        return;
      }
      const alta = normalizarAltaObservacion(crudo);
      if ((res.status === 200 || res.status === 201) && alta !== null) {
        setMensajeForm({ tipo: 'ok', texto: alta.duplicada ? T.OK_TESTIMONIO_REPETIDO : T.OK_TESTIMONIO });
        setChecklist({ ...CHECKLIST_VACIO });
        setNota('');
        setDescripcionEvidencia('');
        setUrlEvidencia('');
        setFecha(hoyISO());
        void abrirFicha(ficha.activo_id, true);
        return;
      }
      setMensajeForm({ tipo: 'error', texto: T.ERROR_ENVIO });
    } catch {
      setMensajeForm({ tipo: 'error', texto: T.ERROR_ENVIO_RED });
    } finally {
      setEnviando(false);
    }
  }, [fichaState, fecha, checklist, nota, tipoEvidencia, descripcionEvidencia, urlEvidencia, abrirFicha]);

  const enSesion = tokenSesion() !== null;
  const clavesChecklist = Object.keys(CHECKLIST_VACIO) as Array<keyof ChecklistObservacion>;

  return (
    <section
      className="card lugares"
      data-state={lista.status === 'error' ? 'error' : 'ok'}
      aria-labelledby="patrimonio-titulo"
    >
      <h3 id="patrimonio-titulo">{T.TITULO_LUGARES}</h3>
      <p className="territory-meta lugares__texto">{T.INTRO_LUGARES}</p>

      <div role="group" aria-label="Elegí el nodo" className="lugares__nodos">
        {NODOS_PATRIMONIO.map((n) => (
          <button
            key={n}
            type="button"
            className="lugares__boton"
            aria-pressed={nodo === n}
            onClick={() => setNodo(n)}
          >
            {etiquetaNodoVecino(n)}
          </button>
        ))}
      </div>

      {lista.status === 'loading' && (
        <p role="status" className="territory-meta lugares__texto">{T.MENSAJE_CARGANDO_LUGARES}</p>
      )}
      {lista.status === 'error' && (
        <div role="alert">
          <p className="territory-meta lugares__texto">{T.MENSAJE_ERROR_LUGARES}</p>
          <button type="button" className="lugares__boton" onClick={() => void cargarLista(nodo)}>
            {T.TEXTO_BOTON_REINTENTAR}
          </button>
        </div>
      )}
      {lista.status === 'ok' && (
        <>
          <p className="territory-meta lugares__texto">{T.textoLugaresDelNodo(lista.activos.length)}</p>
          {lista.activos.length > 0 && (
            <ul aria-label={'Lugares aprobados: ' + etiquetaNodoVecino(nodo)} className="lugares__lista">
              {lista.activos.map((a) => (
                <li key={a.id} className="lugares__item">
                  <strong>{a.titulo}</strong>
                  <span className="lugares__texto">
                    {T.etiquetaTipoLugar(a.tipo)}
                    {etiquetaZonaVecino(a.subnodo_key) !== null ? ' · ' + (etiquetaZonaVecino(a.subnodo_key) ?? '') : ''}
                  </span>
                  <button
                    type="button"
                    className="lugares__boton"
                    aria-current={activoElegido === a.id ? 'true' : undefined}
                    onClick={() => void abrirFicha(a.id)}
                    disabled={cargandoFicha !== null}
                  >
                    {cargandoFicha === a.id ? T.TEXTO_BOTON_CARGANDO : T.TEXTO_BOTON_VER_FICHA}
                    <span className="lugares__solo-lectores"> de {a.titulo}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {fichaState.status === 'loading' && (
        <p role="status" className="territory-meta lugares__texto">{T.MENSAJE_CARGANDO_FICHA}</p>
      )}
      {fichaState.status === 'sin_ficha' && (
        <p role="status" className="territory-meta lugares__texto">{T.MENSAJE_SIN_FICHA}</p>
      )}
      {fichaState.status === 'error' && (
        <div role="alert">
          <p className="territory-meta lugares__texto">{T.MENSAJE_ERROR_FICHA}</p>
          {activoElegido !== null && (
            <button type="button" className="lugares__boton" onClick={() => void abrirFicha(activoElegido)}>
              {T.TEXTO_BOTON_REINTENTAR}
            </button>
          )}
        </div>
      )}

      {fichaState.status === 'ok' && (
        <>
          <div role="region" aria-label={T.tituloFichaLugar(fichaState.ficha.titulo)} className="lugares__ficha">
            <h4>{fichaState.ficha.titulo}</h4>
            <p>
              {T.etiquetaProteccion(fichaState.ficha.proteccion_nivel)}
              {fichaState.ficha.proteccion_norma.trim() !== '' ? ' — ' + fichaState.ficha.proteccion_norma : ''}
            </p>
            <p>{T.textoConservacion(fichaState.ficha.conservacion_estado)}</p>
            <p>{T.etiquetaRelevamiento(fichaState.ficha.sensible_status)}</p>
            {T.textoPuntoAcceso(fichaState.ficha.acceso_lat, fichaState.ficha.acceso_lng) !== null && (
              <p>{T.textoPuntoAcceso(fichaState.ficha.acceso_lat, fichaState.ficha.acceso_lng)}</p>
            )}
            <h5>{T.TITULO_REGLAS_ACCESO}</h5>
            {fichaState.ficha.reglas_acceso.length === 0 ? (
              <p className="territory-meta">{T.TEXTO_SIN_REGLAS}</p>
            ) : (
              <ul className="lugares__lista">
                {fichaState.ficha.reglas_acceso.map((g, i) => (
                  <li key={'regla-' + String(i)}>
                    {g.regla} <span className="lugares__texto">(fuente: {g.fuente})</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="territory-meta lugares__texto">
              {T.textoAutorizaciones(fichaState.ficha.consentimientos.vigentes, fichaState.ficha.consentimientos.revocados)}
            </p>
          </div>

          <div role="region" aria-label={T.TITULO_TESTIMONIOS} className="lugares__ficha">
            <h4>{T.TITULO_TESTIMONIOS}</h4>
            <p className="territory-meta lugares__texto">{T.TEXTO_NOTA_TESTIMONIOS}</p>
            {fichaState.bandeja.observaciones.length === 0 ? (
              <p className="territory-meta lugares__texto">{T.TEXTO_SIN_TESTIMONIOS}</p>
            ) : (
              <ul className="lugares__lista">
                {fichaState.bandeja.observaciones.map((o) => (
                  <li key={o.id} className="lugares__item">
                    <strong>{T.textoRelevamientoDel(o.fecha_observacion)}</strong>
                    <span className="lugares__texto">{T.TEXTO_AUTOR_TESTIMONIO}</span>
                    <span>
                      {T.textoMarcados(clavesChecklist.filter((c) => o.checklist[c]).map((c) => ETIQUETAS_CHECKLIST_OBSERVACION[c]))}
                    </span>
                    {o.nota !== null && o.nota !== '' && <span>Nota: {o.nota}</span>}
                    <span className="lugares__texto">
                      {T.etiquetaEvidencia(o.evidencia.evidence_type)}: {o.evidencia.descripcion}
                      {o.evidencia.reference_url !== null && (
                        <>
                          {' '}
                          <a href={o.evidencia.reference_url}>Ver referencia</a>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div role="region" aria-label={T.TITULO_FORMULARIO} className="lugares__ficha">
            <h4>{T.TITULO_FORMULARIO}</h4>
            {!enSesion && (
              <p role="status" className="territory-meta lugares__texto">{T.TEXTO_SIN_SESION_TESTIMONIO}</p>
            )}
            {enSesion && (
              <>
                <p className="territory-meta lugares__texto">{T.TEXTO_AYUDA_TESTIMONIO}</p>
                <label className="lugares__campo">
                  Fecha del relevamiento
                  <input type="date" value={fecha} max={hoyISO()} onChange={(e) => setFecha(e.target.value)} />
                </label>
                <fieldset className="lugares__grupo">
                  <legend>Qué observaste (todo empieza sin marcar)</legend>
                  {clavesChecklist.map((c) => (
                    <label key={c} className="lugares__casilla">
                      <input
                        type="checkbox"
                        checked={checklist[c]}
                        onChange={(e) => setChecklist((previo) => ({ ...previo, [c]: e.target.checked }))}
                      />{' '}
                      {ETIQUETAS_CHECKLIST_OBSERVACION[c]}
                    </label>
                  ))}
                </fieldset>
                <label className="lugares__campo">
                  Nota (opcional, hasta 2000 caracteres)
                  <textarea value={nota} maxLength={2000} rows={3} onChange={(e) => setNota(e.target.value)} />
                </label>
                <label className="lugares__campo">
                  Tipo de evidencia
                  <select value={tipoEvidencia} onChange={(e) => setTipoEvidencia(e.target.value)}>
                    {Object.keys(ETIQUETAS_TIPO_EVIDENCIA).map((t) => (
                      <option key={t} value={t}>{ETIQUETAS_TIPO_EVIDENCIA[t]}</option>
                    ))}
                  </select>
                </label>
                <label className="lugares__campo">
                  Descripción de la evidencia (obligatoria)
                  <input type="text" value={descripcionEvidencia} onChange={(e) => setDescripcionEvidencia(e.target.value)} />
                </label>
                <label className="lugares__campo">
                  Enlace de referencia (opcional)
                  <input type="url" value={urlEvidencia} onChange={(e) => setUrlEvidencia(e.target.value)} />
                </label>
                <button type="button" className="lugares__boton" onClick={() => void enviarObservacion()} disabled={enviando}>
                  {enviando ? T.TEXTO_BOTON_ENVIANDO : T.TEXTO_BOTON_ENVIAR_TESTIMONIO}
                </button>
              </>
            )}
            {mensajeForm !== null && (
              <p
                role={mensajeForm.tipo === 'error' ? 'alert' : 'status'}
                className="territory-meta lugares__texto"
              >
                {mensajeForm.texto}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default PatrimonioPublicoPanel;
