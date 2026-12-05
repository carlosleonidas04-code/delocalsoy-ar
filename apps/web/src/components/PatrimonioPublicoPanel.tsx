/**
 * DELocalSoy.AR — Tablero 9: patrimonio del nodo (issue #778, mapa de las
 * rutas P1 ratificada por la DH el 5/12/2026).
 *
 * Pantalla PÚBLICA de la ficha patrimonial y sus observaciones ciudadanas
 * (VIG-004 + VIG-009 R1). Montada en PortalPanel (patrón Tablero 8 #775);
 * el PATCH de custodia NO entra aquí: ya tiene pantalla de gestión en A3
 * (VIG-004, EV-044).
 *
 * La ficha pública NUNCA trae sensible ni sensible_nota (ADR-036) y la
 * bandeja SIEMPRE declara el estado global como no verificado (R15): la
 * observación es testimonio del EDIFICIO, jamás diagnóstico — un false del
 * checklist «no lo observó», no «está sano». El observador queda como hash
 * del servidor; la UI jamás pide ni muestra nombre (Ley 25.326, ADR-027).
 * El alta exige sesión (la API es la compuerta, 401 real): sin sesión se
 * invita a entrar, con sesión se testifica (D7: escribir es a propósito).
 *
 * WCAG 2.2 AA: role=status/alert, headings jerárquicos, targets ≥24px,
 * aria-live. Estilos: SOLO clases/tokens existentes (.card, .territory-meta).
 */
import { useCallback, useEffect, useState } from 'react';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import {
  etiquetaNivelProteccion,
  etiquetaSensibleStatus,
  etiquetaTipoEvidencia,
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

type ListaState =
  | { status: 'loading' }
  | { status: 'ok'; activos: ActivoPublico[] }
  | { status: 'error'; message: string };

type FichaState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; ficha: FichaPatrimonio; bandeja: BandejaObservaciones }
  | { status: 'sin_ficha'; message: string }
  | { status: 'error'; message: string };

const CHECKLIST_VACIO: ChecklistObservacion = {
  grietas: false,
  cornisas: false,
  techos: false,
  maderos: false,
  muros: false,
};

function tokenSesion(): string | null {
  if (typeof window === 'undefined') return null;
  const token = window.localStorage.getItem(CLAVE_TOKEN_SESION);
  return token !== null && token !== '' ? token : null;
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

  // Formulario de observación (solo con sesión; casillas DESMARCADAS por defecto)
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
        setLista({ status: 'error', message: 'no se pudo cargar la lista de activos del nodo (HTTP ' + String(res.status) + ')' });
      }
    } catch {
      setLista({ status: 'error', message: 'no se pudo contactar la plataforma para la lista de activos' });
    }
  }, []);

  useEffect(() => {
    void cargarLista(nodo);
  }, [nodo, cargarLista]);

  const abrirFicha = useCallback(async (activoId: string) => {
    setActivoElegido(activoId);
    setFichaState({ status: 'loading' });
    setCargandoFicha(activoId);
    setMensajeForm(null);
    try {
      const resFicha = await fetch('/api/patrimonio/' + encodeURIComponent(activoId));
      const cuerpoFicha: unknown = await resFicha.json().catch(() => null);
      if (resFicha.status === 404) {
        setFichaState({ status: 'sin_ficha', message: 'este activo todavía no tiene ficha patrimonial (R15: sin eco del detalle)' });
        return;
      }
      const ficha = normalizarFichaPatrimonio(cuerpoFicha);
      if (resFicha.status !== 200 || ficha === null) {
        setFichaState({ status: 'error', message: 'no se pudo cargar la ficha patrimonial (HTTP ' + String(resFicha.status) + ')' });
        return;
      }
      const resObs = await fetch('/api/patrimonio/' + encodeURIComponent(activoId) + '/observaciones');
      const cuerpoObs: unknown = await resObs.json().catch(() => null);
      const bandeja =
        resObs.status === 200 ? normalizarObservaciones(cuerpoObs) : null;
      if (bandeja === null) {
        setFichaState({
          status: 'ok',
          ficha,
          bandeja: {
            observaciones: [],
            count: 0,
            estado_conservacion_global: null,
            estado_conservacion_nota: 'estado global no verificado: requiere informe técnico oficial (R15)',
          },
        });
        return;
      }
      setFichaState({ status: 'ok', ficha, bandeja });
    } catch {
      setFichaState({ status: 'error', message: 'no se pudo contactar la plataforma para la ficha patrimonial' });
    } finally {
      setCargandoFicha(null);
    }
  }, []);

  const enviarObservacion = useCallback(async () => {
    const ficha = fichaState.status === 'ok' ? fichaState.ficha : null;
    if (ficha === null) return;
    const token = tokenSesion();
    if (token === null) {
      setMensajeForm({ tipo: 'error', texto: 'para dejar tu testimonio iniciá sesión con tu cuenta ciudadana — la API es la compuerta (401 real)' });
      return;
    }
    if (fecha > hoyISO()) {
      setMensajeForm({ tipo: 'error', texto: 'la fecha del relevamiento no puede ser futura — sin fecha real no es relevamiento (DL-4)' });
      return;
    }
    if (descripcionEvidencia.trim().length < 3) {
      setMensajeForm({ tipo: 'error', texto: 'la evidencia requiere una descripción de al menos 3 caracteres' });
      return;
    }
    setEnviando(true);
    setMensajeForm(null);
    try {
      const cuerpo: Record<string, unknown> = {
        fecha_observacion: fecha,
        checklist: { ...checklist },
        evidencia: (() => {
          const base: Record<string, unknown> = {
            evidence_type: tipoEvidencia,
            descripcion: descripcionEvidencia.trim(),
          };
          if (urlEvidencia.trim() !== '') base.reference_url = urlEvidencia.trim();
          return base;
        })(),
      };
      if (nota.trim() !== '') cuerpo.nota = nota.trim();
      const res = await fetch('/api/patrimonio/' + encodeURIComponent(ficha.activo_id) + '/observaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(cuerpo),
      });
      const crudo: unknown = await res.json().catch(() => null);
      if (res.status === 401) {
        setMensajeForm({ tipo: 'error', texto: 'tu sesión no está vigente — volvé a entrar y contá de nuevo' });
        return;
      }
      if (res.status === 400) {
        setMensajeForm({ tipo: 'error', texto: 'la plataforma rechazó el testimonio: la observación es del edificio, nunca de personas (Ley 25.326) — revisá que no haya nombres ni contactos' });
        return;
      }
      const alta = normalizarAltaObservacion(crudo);
      if ((res.status === 200 || res.status === 201) && alta !== null) {
        if (alta.duplicada) {
          setMensajeForm({ tipo: 'ok', texto: 'ya registramos exactamente esta observación — no se creó una fila nueva' });
        } else {
          setMensajeForm({ tipo: 'ok', texto: 'testimonio registrado: aparece en la bandeja como lo dejaste, fechado y con su evidencia' });
        }
        setChecklist({ ...CHECKLIST_VACIO });
        setNota('');
        setDescripcionEvidencia('');
        setUrlEvidencia('');
        setFecha(hoyISO());
        void abrirFicha(ficha.activo_id);
        return;
      }
      setMensajeForm({ tipo: 'error', texto: 'no se pudo registrar el testimonio (HTTP ' + String(res.status) + ')' });
    } catch {
      setMensajeForm({ tipo: 'error', texto: 'no se pudo contactar la plataforma para registrar el testimonio' });
    } finally {
      setEnviando(false);
    }
  }, [fichaState, fecha, checklist, nota, tipoEvidencia, descripcionEvidencia, urlEvidencia, abrirFicha]);

  const enSesion = tokenSesion() !== null;
  const clavesChecklist = Object.keys(CHECKLIST_VACIO) as Array<keyof ChecklistObservacion>;

  return (
    <section
      className="card"
      data-state={lista.status === 'error' ? 'error' : 'ok'}
      aria-labelledby="patrimonio-titulo"
    >
      <h3 id="patrimonio-titulo">Patrimonio del nodo — ficha y testimonios</h3>
      <p className="territory-meta" style={{ fontSize: '0.78rem' }}>
        La declaratoria, las reglas de acceso y el punto público de cada activo patrimonial,
        más el testimonio fechado de la comunidad. La plataforma no diagnostica: sin informe
        técnico oficial no existe estado de conservación verificado (R15).
      </p>

      <fieldset style={{ border: 'none', margin: '0.3rem 0', padding: 0 }}>
        <legend className="territory-meta" style={{ fontSize: '0.75rem' }}>Nodo</legend>
        <div role="group" aria-label="Elegí el nodo" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {NODOS_PATRIMONIO.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={nodo === n}
              onClick={() => setNodo(n)}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>

      {lista.status === 'loading' && (
        <p role="status" className="territory-meta">Cargando los activos del nodo {nodo}…</p>
      )}
      {lista.status === 'error' && (
        <p role="alert" className="territory-meta">{lista.message}</p>
      )}
      {lista.status === 'ok' && (
        lista.activos.length === 0 ? (
          <p className="territory-meta" style={{ fontSize: '0.75rem' }}>
            Sin activos aprobados en este nodo todavía — 0 es un dato honesto, no un error (R15).
          </p>
        ) : (
          <ul aria-label={'Activos aprobados del nodo ' + nodo} style={{ paddingLeft: '1.2rem', fontSize: '0.78rem' }}>
            {lista.activos.map((a) => (
              <li key={a.id} style={{ margin: '0.25rem 0' }}>
                {a.titulo}
                <span style={{ opacity: 0.75 }}> · {a.tipo}{a.subnodo_key ? ' · ' + a.subnodo_key : ''}</span>
                <br />
                <button
                  type="button"
                  onClick={() => void abrirFicha(a.id)}
                  disabled={cargandoFicha !== null}
                >
                  {cargandoFicha === a.id ? 'cargando…' : 'ver ficha patrimonial'}
                </button>
              </li>
            ))}
          </ul>
        )
      )}

      {fichaState.status === 'loading' && (
        <p role="status" className="territory-meta">Cargando la ficha patrimonial…</p>
      )}
      {fichaState.status === 'sin_ficha' && (
        <p role="status" className="territory-meta">{fichaState.message}</p>
      )}
      {fichaState.status === 'error' && (
        <p role="alert" className="territory-meta">{fichaState.message}</p>
      )}

      {fichaState.status === 'ok' && (
        <>
          <div
            role="region"
            aria-label={'Ficha patrimonial de ' + fichaState.ficha.titulo}
            style={{ border: '1px solid var(--color-border-hairline, #444)', padding: '0.5rem', margin: '0.5rem 0', fontSize: '0.78rem' }}
          >
            <strong>{fichaState.ficha.titulo}</strong>
            <p style={{ margin: '0.2rem 0' }}>
              {etiquetaNivelProteccion(fichaState.ficha.proteccion_nivel)} — {fichaState.ficha.proteccion_norma}
            </p>
            <p style={{ margin: '0.2rem 0' }}>
              Estado de conservación declarado: {fichaState.ficha.conservacion_estado ?? 'sin dato (null honesto, R15)'}
            </p>
            <p style={{ margin: '0.2rem 0' }}>
              {etiquetaSensibleStatus(fichaState.ficha.sensible_status)}
            </p>
            {(fichaState.ficha.acceso_lat !== null && fichaState.ficha.acceso_lng !== null) && (
              <p style={{ margin: '0.2rem 0' }}>
                Punto público de acceso: {String(fichaState.ficha.acceso_lat)}, {String(fichaState.ficha.acceso_lng)}
              </p>
            )}
            <h4 style={{ margin: '0.4rem 0 0.2rem', fontSize: '0.78rem' }}>Reglas de acceso (cada una con su fuente)</h4>
            {fichaState.ficha.reglas_acceso.length === 0 ? (
              <p className="territory-meta" style={{ margin: 0 }}>
                Sin reglas de acceso declaradas — 0 es honesto (R15).
              </p>
            ) : (
              <ul style={{ margin: '0.15rem 0', paddingLeft: '1.2rem' }}>
                {fichaState.ficha.reglas_acceso.map((g, i) => (
                  <li key={'regla-' + String(i)}>
                    {g.regla} <span style={{ opacity: 0.75 }}>(fuente: {g.fuente})</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="territory-meta" style={{ margin: '0.3rem 0 0', fontSize: '0.72rem' }}>
              Consentimientos del portador: {String(fichaState.ficha.consentimientos.vigentes)} vigentes ·{' '}
              {String(fichaState.ficha.consentimientos.revocados)} revocados — {fichaState.ficha.consentimientos.nota}
            </p>
          </div>

          <div
            role="region"
            aria-label="Bandeja de observaciones ciudadanas"
            style={{ margin: '0.5rem 0', fontSize: '0.78rem' }}
          >
            <h4 style={{ margin: '0.2rem 0', fontSize: '0.78rem' }}>Testimonios de la comunidad (append-only)</h4>
            <p role="status" className="territory-meta" style={{ fontSize: '0.75rem' }}>
              {fichaState.bandeja.estado_conservacion_nota}
            </p>
            {fichaState.bandeja.observaciones.length === 0 ? (
              <p className="territory-meta" style={{ fontSize: '0.75rem' }}>
                Sin testimonios todavía — 0 es honesto (R15).
              </p>
            ) : (
              <ul style={{ paddingLeft: '1.2rem' }}>
                {fichaState.bandeja.observaciones.map((o) => (
                  <li key={o.id} style={{ margin: '0.3rem 0' }}>
                    <strong>Relevamiento del {o.fecha_observacion}</strong> — observador: hash de cuenta (sin nombre, Ley 25.326)
                    <ul style={{ paddingLeft: '1.2rem' }}>
                      {clavesChecklist.filter((c) => o.checklist[c]).length === 0 ? (
                        <li className="territory-meta">sin síntomas reportados en esta observación</li>
                      ) : (
                        clavesChecklist
                          .filter((c) => o.checklist[c])
                          .map((c) => <li key={c}>reporta: {ETIQUETAS_CHECKLIST_OBSERVACION[c]}</li>)
                      )}
                    </ul>
                    {o.nota !== null && o.nota !== '' && <p style={{ margin: '0.15rem 0' }}>Nota: {o.nota}</p>}
                    <p className="territory-meta" style={{ margin: '0.1rem 0' }}>
                      Evidencia ({etiquetaTipoEvidencia(o.evidencia.evidence_type)}): {o.evidencia.descripcion}
                      {o.evidencia.reference_url !== null && (
                        <>
                          {' '}
                          <a href={o.evidencia.reference_url}>ver referencia</a>
                        </>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div
            role="region"
            aria-label="Dejá tu testimonio sobre el estado del activo"
            style={{ border: '1px solid var(--color-border-hairline, #444)', padding: '0.5rem', margin: '0.5rem 0', fontSize: '0.78rem' }}
          >
            <h4 style={{ margin: '0.2rem 0', fontSize: '0.78rem' }}>Dejá tu testimonio</h4>
            {!enSesion && (
              <p role="status" className="territory-meta">
                Para testimoniar necesitás sesión iniciada: entrá con tu cuenta ciudadana desde
                la barra de sesión. Sin sesión podés leer todo el tablero.
              </p>
            )}
            {enSesion && (
              <>
                <p className="territory-meta" style={{ fontSize: '0.72rem' }}>
                  Tu testimonio es del EDIFICIO, nunca de personas: la plataforma rechaza nombres
                  y contactos (Ley 25.326). Marcar una casilla = «lo observo»; no marcarla NO
                  afirma que esté sano.
                </p>
                <label style={{ display: 'block', margin: '0.2rem 0' }}>
                  Fecha del relevamiento:{' '}
                  <input type="date" value={fecha} max={hoyISO()} onChange={(e) => setFecha(e.target.value)} />
                </label>
                <fieldset style={{ border: 'none', margin: '0.2rem 0', padding: 0 }}>
                  <legend className="territory-meta" style={{ fontSize: '0.72rem' }}>Qué observaste (todo desmarcado por defecto)</legend>
                  {clavesChecklist.map((c) => (
                    <label key={c} style={{ display: 'block' }}>
                      <input
                        type="checkbox"
                        checked={checklist[c]}
                        onChange={(e) => setChecklist((previo) => ({ ...previo, [c]: e.target.checked }))}
                      />{' '}
                      {ETIQUETAS_CHECKLIST_OBSERVACION[c]}
                    </label>
                  ))}
                </fieldset>
                <label style={{ display: 'block', margin: '0.2rem 0' }}>
                  Nota (opcional, máx. 2000):{' '}
                  <textarea
                    value={nota}
                    maxLength={2000}
                    rows={2}
                    onChange={(e) => setNota(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </label>
                <label style={{ display: 'block', margin: '0.2rem 0' }}>
                  Tipo de evidencia:{' '}
                  <select value={tipoEvidencia} onChange={(e) => setTipoEvidencia(e.target.value)}>
                    {Object.keys(ETIQUETAS_TIPO_EVIDENCIA).map((t) => (
                      <option key={t} value={t}>{ETIQUETAS_TIPO_EVIDENCIA[t]}</option>
                    ))}
                  </select>
                </label>
                <label style={{ display: 'block', margin: '0.2rem 0' }}>
                  Descripción de la evidencia (obligatoria):{' '}
                  <input
                    type="text"
                    value={descripcionEvidencia}
                    onChange={(e) => setDescripcionEvidencia(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </label>
                <label style={{ display: 'block', margin: '0.2rem 0' }}>
                  URL de referencia (opcional):{' '}
                  <input
                    type="url"
                    value={urlEvidencia}
                    onChange={(e) => setUrlEvidencia(e.target.value)}
                    style={{ width: '100%' }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void enviarObservacion()}
                  disabled={enviando}
                  style={{ minHeight: '44px' }}
                >
                  {enviando ? 'enviando…' : 'registrar testimonio'}
                </button>
              </>
            )}
            {mensajeForm !== null && (
              <p
                role={mensajeForm.tipo === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className="territory-meta"
                style={{ fontSize: '0.75rem' }}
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
