/**
 * DELocalSoy.AR — Panel del Artefacto A3: gestor y admin de nodo
 * (ART-R2, #271, épica #268 · AR3 cola unificada #402, épica #399). Consume
 * useSesion (ART-R0) y el cliente puro
 * lib/artefactoA3.ts contra las superficies REALES de moderación y gestión.
 *
 * Reglas vivas: R5 (errores visibles, jamás []) · R15 (sin simulación: la
 * moderación ES la validación comunitaria; el pipeline en curso NO es
 * listable y no se inventa una bandeja de pendientes) · ADR-038
 * (justificación pública >=10 por transición de reporte) · ADR-036
 * (sensible_nota se escribe pero JAMÁS vuelve por GET) · Ley 25.326/
 * ADR-027 (el gestor opera sobre hashes, nunca identidades) · techo por
 * rol real (carga perezosa por sección: moderador 100 req/min, visitante
 * 10 — no quemarlos al montar es diseño honesto).
 *
 * Montaje único en ART-R5 (ArtefactosRoot): este archivo NO toca App.tsx
 * ni main.tsx (regla M0).
 */
import { useMemo, useState, type FormEvent } from 'react';
import { useSesion } from './SesionProvider';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import {
  COMPONENTES_A3,
  capacidadesA3,
  permisoVisibleA3,
  crearClienteA3,
  validarJustificacion,
  validarMotivo,
  validarTransicionReporte,
  validarTransicionOportunidad,
  validarTransicionIngesta,
  validarCambioFicha,
  REPORTE_TRANSICIONES_A3,
  COMERCIO_TRANSICIONES_A3,
  SELLOS_ESPERADOS_A3,
  ESTADOS_PENDIENTES_A3,
  OPORTUNIDAD_TRANSICIONES_A3,
  INGESTA_TRANSICIONES_A3,
  ErrorA3,
  type CapacidadesA3,
  type ClienteA3,
  type EstadoReporte,
  type EstadoOportunidad,
  type EstadoIngesta,
  type CambioCustodia,
  type CorroboracionFicha,
  type FichaPatrimonio,
  type FuenteEspacial,
  type Ingesta,
  type KpiSnapshot,
  type FichaPublica,
  type Oportunidad,
  type ProductoCatalogo,
  type ProteccionNivel,
  type SensibleStatus,
  type ReportePublico,
  type TransicionReporte,
  type VisibilidadActivo,
  type EstadoComercio,
  type ActivoResumen,
  type AcreditacionPractica,
} from '../../lib/artefactoA3';
import {
  crearClienteAvisos,
  ErrorAvisos,
  TIPOS_AVISO,
  CERTEZAS_AVISO,
  validarAltaAviso,
  type AvisoAltaInput,
  type ClienteAvisos,
  TIPOS_DE_RIESGO,
  TEXTO_NO_ALERTA,
  type CertezaAviso,
  type TipoAviso,
} from '../../lib/avisos';

const NODOS = ['capital', 'caucete', 'iglesia'] as const;

const ETIQUETA_ESTADO_REPORTE: Record<string, string> = {
  received: 'recibido',
  evaluating: 'en evaluación',
  in_progress: 'en progreso',
  resolved: 'resuelto',
  descartado: 'descartado',
};

const ETIQUETA_ESTADO_OPORTUNIDAD: Record<string, string> = {
  detected: 'detectado',
  under_review: 'en revisión',
  validated: 'validado',
  prioritized: 'priorizado',
  in_development: 'en desarrollo',
  active: 'activo',
  implemented: 'implementado',
  paused: 'en pausa',
  discarded: 'descartado',
  archived: 'archivado',
};

function mensajeError(e: unknown): string {
  if (e instanceof ErrorA3) {
    return e.message;
  }
  return 'error inesperado';
}

function A3GestorAdmin() {
  const { estado } = useSesion();
  const caps = useMemo<CapacidadesA3>(() => capacidadesA3(estado), [estado]);

  const cliente = useMemo(
    () =>
      crearClienteA3({
        transporte: (ruta, init) => fetch(ruta, init),
        token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
      }),
    []
  );

  // OP-R4 (#726, épica #724): cliente de avisos del nodo (POST solo admin).
  const clienteAvisos = useMemo(
    () =>
      crearClienteAvisos({
        transporte: (ruta, init) => fetch(ruta, init),
        token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
      }),
    []
  );

  return (
    <section aria-label="Artefacto A3 — gestor y admin de nodo">
      <h2>Artefacto A3 — Gestor y admin de nodo</h2>

      <header>
        <p>
          Sesión:{' '}
          {caps.esVisitante
            ? caps.esDemo
              ? 'modo demo: los cambios no se acreditan'
              : 'sin sesión (lectura pública)'
            : 'rol ' + caps.rol}{' '}
          · techo {caps.techoReqsMin} req/min
          {caps.puedeModerar ? ' · moderación habilitada' : ' · sin moderación'}
          {caps.puedeAdministrarIngestas ? ' · publicador de ingestas' : ''}
        </p>
        <p>
          <strong>Qué jamás ve:</strong> identidades en claro (todo hash, Ley 25.326), PII de
          escritores, moderación sin sello (técnicamente imposible), ingestas sin pasar el pipeline.
        </p>
      </header>

      <ul>
        {COMPONENTES_A3.map((c) => {
          const permiso = permisoVisibleA3(c.id, caps);
          return (
            <li key={c.id}>
              <strong>{c.titulo}</strong> — {c.resumen} (
              {c.estado === 'en_main' ? '🟢' : c.estado === 'en_rama' ? '🟡' : '◇'} {c.traza};
              permiso: {permiso ?? '—'})
            </li>
          );
        })}
      </ul>

      <ColaPendientes cliente={cliente} caps={caps} />
      <BandejaReportes cliente={cliente} caps={caps} />
      <ModeracionProductos cliente={cliente} caps={caps} />
      <CorroboracionFichas cliente={cliente} caps={caps} />
      <ModeracionOportunidades cliente={cliente} caps={caps} />
      <CustodiaPatrimonial cliente={cliente} caps={caps} />
      <FuentesEIngestas cliente={cliente} caps={caps} />
      <AcreditarPractica cliente={cliente} caps={caps} />
      <KpisNodo cliente={cliente} />

      <h3>Sin conectar aún</h3>
      <ul>
        <li>
          comercios propuestos — no listables (el directorio público solo publica aprobados): la cola
          se administran por identificador, como las ingestas
        </li>
        <li>
          alcance por nodo restringido — decisión de diseño pendiente de ratificación por la DH
        </li>
        <li>
          roles granulares (gestor y custodio territorial) — aún no existen en la plataforma real:
          solo hay ciudadano, moderador y administrador; la normalización del rol administrador
          (corrección propuesta, a decisión de la DH)
        </li>
        <li>
          bandeja del pipeline de ingestas en curso — no existe superficie de lectura (solo lectura pública de lo publicado
          ); el panel administra por el identificador devuelto, sin simular
          pendientes
        </li>
      </ul>

      {/* OP-R4 (#726, épica #724): alta curada de avisos del nodo (SOLO admin,
      compuerta real DL-13). */}
      {caps.puedeAdministrarIngestas ? (
        <TarjetaPublicarAviso cliente={clienteAvisos} />
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: cola unificada de pendientes (ARTEFACTOS-ROLES AR3, #402)  */
/* ------------------------------------------------------------------ */

function ColaPendientes({ cliente, caps }: PropsSeccion) {
  const [nodo, setNodo] = useState<string>('capital');
  const [cargando, setCargando] = useState(false);
  const [errores, setErrores] = useState<string[]>([]);
  const [reportes, setReportes] = useState<ReportePublico[] | null>(null);
  const [fichas, setFichas] = useState<FichaPublica[] | null>(null);
  const [oportunidades, setOportunidades] = useState<Oportunidad[] | null>(null);
  const [activos, setActivos] = useState<ActivoResumen[] | null>(null);

  // Moderación inline del activo propuesto: el sello esperado se muestra
  // ANTES de confirmar (AR3) — la API es la compuerta (403/409/400 reales).
  const [activoSeleccionado, setActivoSeleccionado] = useState<ActivoResumen | null>(null);
  const [destinoActivo, setDestinoActivo] = useState<'aprobado' | 'rechazado' | 'archivado' | ''>('');
  const [motivoActivo, setMotivoActivo] = useState('');
  const [exito, setExito] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [trabajando, setTrabajando] = useState(false);

  // Comercios (MK-2 en main): los propuestos NO son listables — se administran
  // por id, patrón ingestas (R15). La matriz se muestra completa.
  const [comercioId, setComercioId] = useState('');
  const [destinoComercio, setDestinoComercio] = useState<EstadoComercio | ''>('');
  const [justificacionComercio, setJustificacionComercio] = useState('');

  const cargar = async () => {
    setCargando(true);
    setErrores([]);
    setExito(null);
    const [rep, fic, oDet, oRev, act] = await Promise.allSettled([
      cliente.reportesDeNodo(nodo),
      cliente.fichas({ estado: 'testimonio', nodo }),
      cliente.oportunidades({ estado: 'detected', nodo }),
      cliente.oportunidades({ estado: 'under_review', nodo }),
      cliente.activosPropuestos({ nodo }),
    ]);
    const errs: string[] = [];
    if (rep.status === 'fulfilled') {
      setReportes(rep.value.filter((x) => (ESTADOS_PENDIENTES_A3.reportes as readonly string[]).includes(x.estado)));
    } else {
      errs.push('reportes: ' + mensajeError(rep.reason));
    }
    if (fic.status === 'fulfilled') {
      setFichas(fic.value);
    } else {
      errs.push('fichas: ' + mensajeError(fic.reason));
    }
    if (oDet.status === 'fulfilled' && oRev.status === 'fulfilled') {
      setOportunidades([...oDet.value, ...oRev.value]);
    } else if (oDet.status === 'rejected') {
      errs.push('oportunidades: ' + mensajeError(oDet.reason));
    } else if (oRev.status === 'rejected') {
      errs.push('oportunidades: ' + mensajeError(oRev.reason));
    }
    if (act.status === 'fulfilled') {
      setActivos(act.value);
    } else {
      errs.push('activos propuestos: ' + mensajeError(act.reason));
    }
    setErrores(errs);
    setCargando(false);
  };

  const moderarActivoSeleccionado = async () => {
    setErrorAccion(null);
    setExito(null);
    if (activoSeleccionado === null || destinoActivo === '') {
      setErrorAccion('elegí el activo pendiente y el estado destino');
      return;
    }
    if (!caps.puedeModerar) {
      setErrorAccion('la moderación exige rol moderador o admin con sesión iniciada');
      return;
    }
    const motivoError = validarMotivo(motivoActivo);
    if (motivoError !== null) {
      setErrorAccion(motivoError);
      return;
    }
    setTrabajando(true);
    try {
      const actualizado =
        motivoActivo.trim() === ''
          ? await cliente.moderarActivo(activoSeleccionado.id, destinoActivo)
          : await cliente.moderarActivo(activoSeleccionado.id, destinoActivo, motivoActivo.trim());
      setExito(
        'activo ' + actualizado.id + ' → ' + actualizado.estado + ' (sello ' +
          SELLOS_ESPERADOS_A3.activos + ' en events_raw — la API es la compuerta)'
      );
      setActivoSeleccionado(null);
      setDestinoActivo('');
      setMotivoActivo('');
    } catch (e) {
      setErrorAccion(mensajeError(e));
    } finally {
      setTrabajando(false);
    }
  };

  const moderarComercioPorId = async () => {
    setErrorAccion(null);
    setExito(null);
    if (comercioId.trim() === '' || destinoComercio === '') {
      setErrorAccion('indicá el id del comercio y el estado destino');
      return;
    }
    if (!caps.puedeModerar) {
      setErrorAccion('la moderación de comercios exige rol moderador o admin');
      return;
    }
    const justificacionError = validarJustificacion(justificacionComercio);
    if (justificacionError !== null) {
      setErrorAccion(justificacionError);
      return;
    }
    setTrabajando(true);
    try {
      const c2 = await cliente.moderarComercio(comercioId.trim(), destinoComercio, justificacionComercio.trim());
      setExito('comercio ' + c2.id + ' → ' + c2.estado + ' (sello ' + SELLOS_ESPERADOS_A3.comercios + ')');
      setComercioId('');
      setDestinoComercio('');
      setJustificacionComercio('');
    } catch (e) {
      setErrorAccion(mensajeError(e));
    } finally {
      setTrabajando(false);
    }
  };

  return (
    <section aria-label="Cola unificada de pendientes">
      <h3>Cola unificada de pendientes</h3>
      <p>
        <select value={nodo} onChange={(e) => setNodo(e.target.value)} aria-label="nodo de la cola">
          {NODOS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>{' '}
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'cargar pendientes'}
        </button>
      </p>

      <details>
        <summary>matriz de transiciones y sello esperado por dominio</summary>
        <ul>
          <li>
            <strong>reportes</strong> (sello <code>{SELLOS_ESPERADOS_A3.reportes}</code>): received →
            evaluating · evaluating → in_progress · in_progress → resolved · cualquier abierto → descartado
          </li>
          <li>
            <strong>activos</strong> (sello <code>{SELLOS_ESPERADOS_A3.activos}</code>): sin matriz — la API
            rechaza el mismo estado (409)
          </li>
          <li>
            <strong>productos</strong> (sello <code>{SELLOS_ESPERADOS_A3.productos}</code>): sin matriz — 409
            por mismo estado
          </li>
          <li>
            <strong>fichas de valoración</strong> (sello <code>{SELLOS_ESPERADOS_A3.fichas}</code>):
            testimonio → corroborada (exige instancia) | descartada
          </li>
          <li>
            <strong>oportunidades</strong> (sello <code>{SELLOS_ESPERADOS_A3.oportunidades}</code>): matriz
            Bloque 9 — detected → under_review → validated → prioritized → in_development → active →
            implemented; laterales paused/discarded
          </li>
          <li>
            <strong>comercios</strong> (sello <code>{SELLOS_ESPERADOS_A3.comercios}</code>): propuesto →
            aprobado|rechazado · aprobado → rechazado|archivado · rechazado|archivado → propuesto
          </li>
          <li>
            <strong>patrimonio</strong> (sello <code>{SELLOS_ESPERADOS_A3.patrimonio}</code>): upsert de
            custodia con visibilidad
          </li>
          <li>
            <strong>ingestas</strong> (sello <code>{SELLOS_ESPERADOS_A3.ingestas}</code>): forward-only
            recibido → validado_tecnicamente → validado_territorialmente → publicado
          </li>
        </ul>
      </details>

      {errores.length > 0 && (
        <ul role="alert" aria-live="polite">
          {errores.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ul>
      )}

      {reportes !== null && (
        <div>
          <h4>reportes abiertos ({reportes.length})</h4>
          {reportes.length === 0 ? (
            <p>sin reportes received/evaluating en {nodo} (count 0 honesto).</p>
          ) : (
            <ul>
              {reportes.map((x) => (
                <li key={x.id}>
                  <strong>{x.id}</strong> — {x.categoria} · {ETIQUETA_ESTADO_REPORTE[x.estado] ?? x.estado}{' '}
                  <small>({x.created_at})</small> — la transición se hace en la bandeja de reportes (abajo).
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {fichas !== null && (
        <div>
          <h4>fichas testimonio ({fichas.length})</h4>
          {fichas.length === 0 ? (
            <p>sin fichas testimonio en {nodo}.</p>
          ) : (
            <ul>
              {fichas.map((f) => (
                <li key={f.id}>
                  <strong>{f.id}</strong> — {f.feature_titulo ?? f.feature_id} — corroboración en la sección
                  de fichas (abajo).
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {oportunidades !== null && (
        <div>
          <h4>oportunidades detected/under_review ({oportunidades.length})</h4>
          {oportunidades.length === 0 ? (
            <p>sin oportunidades detectadas o en revisión en {nodo}.</p>
          ) : (
            <ul>
              {oportunidades.map((o) => (
                <li key={o.id}>
                  <strong>{o.id}</strong> — {o.titulo} · {ETIQUETA_ESTADO_OPORTUNIDAD[o.estado] ?? o.estado} —
                  transición en la sección de oportunidades (abajo).
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activos !== null && (
        <div>
          <h4>activos propuestos ({activos.length})</h4>
          {activos.length === 0 ? (
            <p>sin activos propuestos en {nodo}.</p>
          ) : (
            <ul>
              {activos.map((a) => (
                <li key={a.id}>
                  <strong>{a.id}</strong> — {a.titulo} · {a.tipo}
                  {a.is_synthetic ? ' · SINTÉTICO' : ''}{' '}
                  <button type="button" onClick={() => setActivoSeleccionado(a)}>
                    moderar
                  </button>
                </li>
              ))}
            </ul>
          )}
          {activoSeleccionado !== null && caps.puedeModerar && (
            <form
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                void moderarActivoSeleccionado();
              }}
            >
              <p>
                <strong>{activoSeleccionado.id}</strong> — {activoSeleccionado.titulo} · estado destino{' '}
                <select
                  value={destinoActivo}
                  onChange={(e) => setDestinoActivo(e.target.value as 'aprobado' | 'rechazado' | 'archivado' | '')}
                  aria-label="estado destino del activo"
                >
                  <option value="">destino…</option>
                  <option value="aprobado">aprobado</option>
                  <option value="rechazado">rechazado</option>
                  <option value="archivado">archivado</option>
                </select>{' '}
                <input
                  value={motivoActivo}
                  onChange={(e) => setMotivoActivo(e.target.value)}
                  placeholder="motivo (opcional, <=500)"
                  aria-label="motivo del cambio de estado del activo"
                />
              </p>
              <p>
                sello esperado al confirmar: <code>{SELLOS_ESPERADOS_A3.activos}</code>
              </p>
              <button type="submit" disabled={trabajando}>
                {trabajando ? 'sellando…' : 'confirmar transición'}
              </button>{' '}
              <button type="button" onClick={() => setActivoSeleccionado(null)}>
                cancelar
              </button>
            </form>
          )}
        </div>
      )}

      <div>
        <h4>comercios: moderación por identificador</h4>
        <p>
          los comercios propuestos no son listables (el directorio público solo publica aprobados) — se
          administra por identificador, como las ingestas.
        </p>
        {caps.puedeModerar ? (
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              void moderarComercioPorId();
            }}
          >
            <p>
              <input
                value={comercioId}
                onChange={(e) => setComercioId(e.target.value)}
                placeholder="id del comercio"
                aria-label="id del comercio"
              />{' '}
              <select
                value={destinoComercio}
                onChange={(e) => setDestinoComercio(e.target.value as EstadoComercio | '')}
                aria-label="estado destino del comercio"
              >
                <option value="">destino…</option>
                {(Object.keys(COMERCIO_TRANSICIONES_A3) as EstadoComercio[]).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>{' '}
              <input
                value={justificacionComercio}
                onChange={(e) => setJustificacionComercio(e.target.value)}
                placeholder="justificación pública (al menos 10 caracteres)"
                aria-label="justificación para el comercio"
              />
            </p>
            <p>
              sello esperado al confirmar: <code>{SELLOS_ESPERADOS_A3.comercios}</code>
            </p>
            <button type="submit" disabled={trabajando}>
              {trabajando ? 'sellando…' : 'transicionar comercio'}
            </button>
          </form>
        ) : (
          <p>la moderación de comercios exige sesión de moderador/admin.</p>
        )}
      </div>

      <p>
        <strong>No listables:</strong> productos propuestos (solo por activo — sección de
        productos), comercios propuestos (por id arriba), ingestas en curso (solo lectura pública expone lo publicado).
      </p>
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {errorAccion !== null && <p role="alert" aria-live="polite">{errorAccion}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: bandeja de moderación de reportes (ADR-038)                */
/* ------------------------------------------------------------------ */

interface PropsSeccion {
  cliente: ClienteA3;
  caps: CapacidadesA3;
}

function FilaReporte({
  reporte,
  cliente,
  puedeModerar,
}: {
  reporte: ReportePublico;
  cliente: ClienteA3;
  puedeModerar: boolean;
}) {
  const [destino, setDestino] = useState<EstadoReporte | ''>('');
  const [justificacion, setJustificacion] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [historial, setHistorial] = useState<TransicionReporte[] | null>(null);
  const [trabajando, setTrabajando] = useState(false);

  const siguientes = REPORTE_TRANSICIONES_A3[reporte.estado as EstadoReporte] ?? [];

  const transicionar = async () => {
    setError(null);
    setExito(null);
    if (!puedeModerar) {
      setError('la moderación exige rol moderador o admin con sesión iniciada');
      return;
    }
    if (destino === '') {
      setError('elegí el estado destino');
      return;
    }
    const justificacionError = validarJustificacion(justificacion);
    if (justificacionError !== null) {
      setError(justificacionError);
      return;
    }
    const saltoError = validarTransicionReporte(reporte.estado as EstadoReporte, destino);
    if (saltoError !== null) {
      setError(saltoError);
      return;
    }
    setTrabajando(true);
    try {
      const actualizado = await cliente.moderarReporte(reporte.id, destino, justificacion.trim());
      setExito('transición sellada → ' + (ETIQUETA_ESTADO_REPORTE[actualizado.estado] ?? actualizado.estado));
      setDestino('');
      setJustificacion('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setTrabajando(false);
    }
  };

  const verHistorial = async () => {
    setError(null);
    try {
      setHistorial(await cliente.historialReporte(reporte.id));
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <li>
      <strong>{reporte.id}</strong> — {reporte.categoria} ·{' '}
      {ETIQUETA_ESTADO_REPORTE[reporte.estado] ?? reporte.estado}
      {reporte.is_synthetic ? ' · SINTÉTICO' : ''} <small>({reporte.created_at})</small>
      <p>{reporte.descripcion}</p>
      {!puedeModerar && <p>lectura pública — la moderación exige sesión de moderador/admin.</p>}
      {puedeModerar && (
        siguientes.length === 0 ? (
          <p>estado terminal: sin transiciones permitidas desde acá.</p>
        ) : (
          <p>
            <select value={destino} onChange={(e) => setDestino(e.target.value as EstadoReporte | '')}>
              <option value="">destino…</option>
              {siguientes.map((s) => (
                <option key={s} value={s}>
                  {ETIQUETA_ESTADO_REPORTE[s] ?? s}
                </option>
              ))}
            </select>{' '}
            <input
              value={justificacion}
              onChange={(e) => setJustificacion(e.target.value)}
              placeholder="justificación pública (al menos 10 caracteres)"
              aria-label={'justificación para ' + reporte.id}
            />{' '}
            <button type="button" onClick={() => void transicionar()} disabled={trabajando}>
              {trabajando ? 'sellando…' : 'transicionar'}
            </button>{' '}
            <button type="button" onClick={() => void verHistorial()}>
              historial
            </button>
          </p>
        )
      )}
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
      {historial !== null && (
        <details>
          <summary>historial ({historial.length} transición(es))</summary>
          <ul>
            {historial.map((t, i) => (
              <li key={i}>
                {ETIQUETA_ESTADO_REPORTE[t.estado_anterior] ?? t.estado_anterior} →{' '}
                {ETIQUETA_ESTADO_REPORTE[t.estado_nuevo] ?? t.estado_nuevo} · {t.justificacion} ·
                moderador {t.moderador_hash} <small>({t.occurred_at})</small>
              </li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}

function BandejaReportes({ cliente, caps }: PropsSeccion) {
  const [nodo, setNodo] = useState<string>('capital');
  const [reportes, setReportes] = useState<ReportePublico[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true);
    setError(null);
    try {
      // Lectura pública SIN Authorization (la bandeja no gasta cuota de
      // moderador) y SIN 'descartado' — hallazgo 4: lo descartado no existe
      // para la lectura pública.
      setReportes(await cliente.reportesDeNodo(nodo));
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  return (
    <section aria-label="Bandeja de moderación de reportes">
      <h3>Bandeja de moderación de reportes</h3>
      <p>
        <select value={nodo} onChange={(e) => setNodo(e.target.value)} aria-label="nodo">
          {NODOS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>{' '}
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'cargar bandeja'}
        </button>
      </p>
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
      {reportes !== null &&
        (reportes.length === 0 ? (
          <p>sin reportes visibles en {nodo} (count 0 honesto — y los descartados no se listan).</p>
        ) : (
          <ul>
            {reportes.map((r) => (
              <FilaReporte key={r.id} reporte={r} cliente={cliente} puedeModerar={caps.puedeModerar} />
            ))}
          </ul>
        ))}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: moderación de productos (VIG-005)                           */
/* ------------------------------------------------------------------ */

function ModeracionProductos({ cliente, caps }: PropsSeccion) {
  const [activoId, setActivoId] = useState('');
  const [productos, setProductos] = useState<ProductoCatalogo[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const cargar = async () => {
    if (activoId.trim() === '') {
      setError('indicá el id del activo productivo');
      return;
    }
    setCargando(true);
    setError(null);
    setExito(null);
    try {
      // El restricted NO existe para la lectura (404 sin eco, ADR-036).
      setProductos(await cliente.productosDeActivo(activoId.trim()));
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  const transitar = async (productoId: string, estado: 'aprobado' | 'rechazado' | 'archivado', motivo: string) => {
    setError(null);
    setExito(null);
    if (!caps.puedeModerar) {
      setError('la moderación de productos exige rol moderador o admin');
      return;
    }
    const motivoError = validarMotivo(motivo);
    if (motivoError !== null) {
      setError(motivoError);
      return;
    }
    try {
      // Sin matriz: el motivo es opcional (<=500); la clave 'motivo' solo
      // viaja si el moderador escribió algo.
      const actualizado =
        motivo.trim() === ''
          ? await cliente.moderarProducto(productoId, estado)
          : await cliente.moderarProducto(productoId, estado, motivo.trim());
      setExito('producto ' + productoId + ' → ' + estado + ' (ahora ' + actualizado.estado + ')');
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <section aria-label="Moderación de productos">
      <h3>Moderación de productos</h3>
      <p>
        <input
          value={activoId}
          onChange={(e) => setActivoId(e.target.value)}
          placeholder="id del activo productivo"
          aria-label="id del activo"
        />{' '}
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'ver productos propuestos'}
        </button>
      </p>
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
      {productos !== null &&
        (productos.length === 0 ? (
          <p>sin productos visibles para ese activo (propuesto|aprobado; restricted → 404 sin eco).</p>
        ) : (
          <ul>
            {productos.map((p) => (
              <li key={p.id}>
                <strong>{p.id}</strong> — {p.nombre} · estado {p.estado}
                {caps.puedeModerar && p.estado !== 'aprobado' && p.estado !== 'archivado' && (
                  <span>
                    {' '}
                    <button type="button" onClick={() => void transitar(p.id, 'aprobado', '')}>
                      aprobar
                    </button>{' '}
                    <button type="button" onClick={() => void transitar(p.id, 'rechazado', '')}>
                      rechazar
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: corroboración de fichas de valoración (#149)                */
/* ------------------------------------------------------------------ */

function CorroboracionFichas({ cliente, caps }: PropsSeccion) {
  const [nodo, setNodo] = useState<string>('');
  const [estado, setEstado] = useState<'testimonio' | 'corroborada' | ''>('');
  const [fichas, setFichas] = useState<FichaPublica[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true);
    setError(null);
    setExito(null);
    try {
      // 'descartada' JAMÁS se lista: la lectura pública la excluye por diseño.
      setFichas(
        await cliente.fichas({
          nodo: nodo === '' ? undefined : nodo,
          estado: estado === '' ? undefined : estado,
        })
      );
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  const aplicar = async (fichaId: string, accion: 'corroborar' | 'descartar', corroboracion: CorroboracionFicha) => {
    setError(null);
    setExito(null);
    if (!caps.puedeModerar) {
      setError('la corroboración exige rol moderador o admin');
      return;
    }
    const validacion = validarCambioFicha(accion === 'corroborar' ? 'corroborada' : 'descartada', corroboracion);
    if (validacion !== null) {
      setError(validacion);
      return;
    }
    try {
      const actualizada =
        accion === 'corroborar'
          ? await cliente.moderarFicha(fichaId, 'corroborada', corroboracion)
          : await cliente.moderarFicha(fichaId, 'descartada');
      setExito('ficha ' + fichaId + ' → ' + actualizada.estado_publico);
      void cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <section aria-label="Corroboración de fichas de valoración">
      <h3>Corroboración de fichas de valoración</h3>
      <p>
        <select value={nodo} onChange={(e) => setNodo(e.target.value)} aria-label="nodo de las fichas">
          <option value="">todos los nodos</option>
          {NODOS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>{' '}
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value as 'testimonio' | 'corroborada' | '')}
          aria-label="estado de las fichas"
        >
          <option value="">cualquier estado visible</option>
          <option value="testimonio">testimonio (pendiente de corroborar)</option>
          <option value="corroborada">corroborada</option>
        </select>{' '}
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'cargar fichas'}
        </button>
      </p>
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
      {fichas !== null &&
        (fichas.length === 0 ? (
          <p>sin fichas visibles con esos filtros (las descartadas no se listan).</p>
        ) : (
          <ul>
            {fichas.map((f) => (
              <li key={f.id}>
                <strong>{f.id}</strong> — {f.feature_titulo ?? f.feature_id} · {f.estado_publico}
                {f.feature_is_synthetic === true ? ' · SINTÉTICO' : ''}
                {caps.puedeModerar && f.estado_publico === 'testimonio' && (
                  <span>
                    {' '}
                    <button type="button" onClick={() => void aplicar(f.id, 'corroborar', 'individual')}>
                      corroborar (individual)
                    </button>{' '}
                    <button
                      type="button"
                      onClick={() => void aplicar(f.id, 'corroborar', 'taller_comunitario')}
                    >
                      corroborar (taller comunitario)
                    </button>{' '}
                    <button type="button" onClick={() => void aplicar(f.id, 'descartar', 'individual')}>
                      descartar
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: moderación de oportunidades (Bloque 9)                      */
/* ------------------------------------------------------------------ */

function FilaOportunidad({
  oportunidad,
  cliente,
  puedeModerar,
}: {
  oportunidad: Oportunidad;
  cliente: ClienteA3;
  puedeModerar: boolean;
}) {
  const [destino, setDestino] = useState<EstadoOportunidad | ''>('');
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [trabajando, setTrabajando] = useState(false);

  const estado = oportunidad.estado as EstadoOportunidad;
  const siguientes = OPORTUNIDAD_TRANSICIONES_A3[estado] ?? [];

  const transicionar = async () => {
    setError(null);
    setExito(null);
    if (!puedeModerar) {
      setError('la moderación de oportunidades exige rol moderador o admin');
      return;
    }
    if (destino === '') {
      setError('elegí el estado destino');
      return;
    }
    const motivoError = validarMotivo(motivo);
    if (motivoError !== null) {
      setError(motivoError);
      return;
    }
    const saltoError = validarTransicionOportunidad(estado, destino);
    if (saltoError !== null) {
      setError(saltoError);
      return;
    }
    setTrabajando(true);
    try {
      const actualizada =
        motivo.trim() === ''
          ? await cliente.moderarOportunidad(oportunidad.id, destino)
          : await cliente.moderarOportunidad(oportunidad.id, destino, motivo.trim());
      setExito(
        'oportunidad ' + oportunidad.id + ' → ' + (ETIQUETA_ESTADO_OPORTUNIDAD[actualizada.estado] ?? actualizada.estado)
      );
      setDestino('');
      setMotivo('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setTrabajando(false);
    }
  };

  return (
    <li>
      <strong>{oportunidad.id}</strong> — {oportunidad.titulo} · {oportunidad.tipo} ·{' '}
      {ETIQUETA_ESTADO_OPORTUNIDAD[oportunidad.estado] ?? oportunidad.estado}
      {!puedeModerar && <p>lectura pública (sin 'discarded') — la moderación exige sesión.</p>}
      {puedeModerar && (
        siguientes.length === 0 ? (
          <p>estado terminal (archived).</p>
        ) : (
          <p>
            <select value={destino} onChange={(e) => setDestino(e.target.value as EstadoOportunidad | '')}>
              <option value="">destino…</option>
              {siguientes.map((s) => (
                <option key={s} value={s}>
                  {ETIQUETA_ESTADO_OPORTUNIDAD[s] ?? s}
                </option>
              ))}
            </select>{' '}
            <input
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="motivo (opcional, <=500)"
              aria-label={'motivo para ' + oportunidad.id}
            />{' '}
            <button type="button" onClick={() => void transicionar()} disabled={trabajando}>
              {trabajando ? 'aplicando…' : 'transicionar'}
            </button>
          </p>
        )
      )}
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
    </li>
  );
}

function ModeracionOportunidades({ cliente, caps }: PropsSeccion) {
  const [nodo, setNodo] = useState<string>('');
  const [oportunidades, setOportunidades] = useState<Oportunidad[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true);
    setError(null);
    try {
      // 'discarded' nunca vuelve del listado público.
      setOportunidades(await cliente.oportunidades({ nodo: nodo === '' ? undefined : nodo }));
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  return (
    <section aria-label="Moderación de oportunidades">
      <h3>Moderación de oportunidades (Banco de Potencialidades)</h3>
      <p>
        <select value={nodo} onChange={(e) => setNodo(e.target.value)} aria-label="nodo de las oportunidades">
          <option value="">todos los nodos</option>
          {NODOS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>{' '}
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'cargar oportunidades'}
        </button>
      </p>
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
      {oportunidades !== null &&
        (oportunidades.length === 0 ? (
          <p>sin oportunidades visibles (las discarded no se listan).</p>
        ) : (
          <ul>
            {oportunidades.map((o) => (
              <FilaOportunidad key={o.id} oportunidad={o} cliente={cliente} puedeModerar={caps.puedeModerar} />
            ))}
          </ul>
        ))}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: custodia patrimonial (ADR-036, ADR-027)                     */
/* ------------------------------------------------------------------ */

const NIVELES_PROTECCION: ReadonlyArray<{ valor: ProteccionNivel; etiqueta: string }> = [
  { valor: 'nacional_decreto', etiqueta: 'nacional (decreto)' },
  { valor: 'nacional_ley', etiqueta: 'nacional (ley)' },
  { valor: 'provincial_ley', etiqueta: 'provincial (ley)' },
  { valor: 'municipal', etiqueta: 'municipal' },
  { valor: 'sin_declaratoria', etiqueta: 'sin declaratoria' },
];

const VISIBILIDADES: ReadonlyArray<VisibilidadActivo> = ['public', 'generalized', 'restricted'];

const SENSIBLE_STATUS: ReadonlyArray<SensibleStatus> = ['sin_relevamiento', 'relevado_restringido'];

function CustodiaPatrimonial({ cliente, caps }: PropsSeccion) {
  const [activoId, setActivoId] = useState('');
  const [ficha, setFicha] = useState<FichaPatrimonio | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  // Formulario de cambio (TODO opcional: solo las claves llenas viajan).
  const [proteccionNivel, setProteccionNivel] = useState('');
  const [proteccionNorma, setProteccionNorma] = useState('');
  const [conservacionEstado, setConservacionEstado] = useState('');
  const [visibilidad, setVisibilidad] = useState('');
  const [sensibleStatus, setSensibleStatus] = useState('');
  const [sensibleNota, setSensibleNota] = useState('');
  const [trabajando, setTrabajando] = useState(false);

  const cargar = async () => {
    if (activoId.trim() === '') {
      setError('indicá el id del activo patrimonial');
      return;
    }
    setCargando(true);
    setError(null);
    setExito(null);
    try {
      // Lectura PÚBLICA: sin sensible/sensible_nota por diseño (ADR-036).
      setFicha(await cliente.patrimonioFicha(activoId.trim()));
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  const custodiar = async () => {
    setError(null);
    setExito(null);
    if (!caps.puedeModerar) {
      setError('la custodia patrimonial exige rol moderador o admin');
      return;
    }
    if (activoId.trim() === '') {
      setError('indicá el id del activo patrimonial');
      return;
    }
    // Solo las claves con valor viajan: el PATCH es upsert de lo declarado.
    const cambio: CambioCustodia = {};
    if (proteccionNivel !== '') cambio.proteccion_nivel = proteccionNivel as ProteccionNivel;
    if (proteccionNorma.trim() !== '') cambio.proteccion_norma = proteccionNorma.trim();
    if (conservacionEstado.trim() !== '') cambio.conservacion_estado = conservacionEstado.trim();
    if (visibilidad !== '') cambio.visibilidad = visibilidad as VisibilidadActivo;
    if (sensibleStatus !== '') cambio.sensible_status = sensibleStatus as SensibleStatus;
    if (sensibleNota.trim() !== '') cambio.sensible_nota = sensibleNota.trim();
    if (Object.keys(cambio).length === 0) {
      setError('completá al menos un campo del cambio de custodia');
      return;
    }
    setTrabajando(true);
    try {
      const actualizada = await cliente.custodiarPatrimonio(activoId.trim(), cambio);
      setExito('custodia sellada (patrimonio.custodiado) — visibilidad ' + actualizada.visibilidad);
      setSensibleNota('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setTrabajando(false);
    }
  };

  return (
    <section aria-label="Custodia patrimonial">
      <h3>Custodia patrimonial</h3>
      <p>
        <input
          value={activoId}
          onChange={(e) => setActivoId(e.target.value)}
          placeholder="id del activo patrimonial"
          aria-label="id del activo patrimonial"
        />{' '}
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'ver ficha pública'}
        </button>
      </p>
      {ficha !== null && (
        <p>
          <strong>{ficha.titulo}</strong> — visibilidad {ficha.visibilidad}
          {ficha.proteccion_nivel !== '' ? ' · protección ' + ficha.proteccion_nivel : ''}
          {ficha.conservacion_estado !== null && ficha.conservacion_estado !== '' ? ' · conservación ' + ficha.conservacion_estado : ''}
          . La ficha pública nunca incluye las notas sensibles.
        </p>
      )}
      {caps.puedeModerar ? (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            void custodiar();
          }}
        >
          <p>
            <select
              value={proteccionNivel}
              onChange={(e) => setProteccionNivel(e.target.value)}
              aria-label="nivel de protección"
            >
              <option value="">protección: sin cambio</option>
              {NIVELES_PROTECCION.map((n) => (
                <option key={n.valor} value={n.valor}>
                  {n.etiqueta}
                </option>
              ))}
            </select>{' '}
            <input
              value={proteccionNorma}
              onChange={(e) => setProteccionNorma(e.target.value)}
              placeholder="norma (opcional)"
              aria-label="norma de protección"
            />{' '}
            <input
              value={conservacionEstado}
              onChange={(e) => setConservacionEstado(e.target.value)}
              placeholder="estado de conservación (opcional)"
              aria-label="estado de conservación"
            />
          </p>
          <p>
            <select value={visibilidad} onChange={(e) => setVisibilidad(e.target.value)} aria-label="visibilidad">
              <option value="">visibilidad: sin cambio</option>
              {VISIBILIDADES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>{' '}
            <select
              value={sensibleStatus}
              onChange={(e) => setSensibleStatus(e.target.value)}
              aria-label="estado del relevamiento sensible"
            >
              <option value="">sensible: sin cambio</option>
              {SENSIBLE_STATUS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </p>
          <p>
            <textarea
              value={sensibleNota}
              onChange={(e) => setSensibleNota(e.target.value)}
              placeholder="nota sensible (solo gestión interna: se escribe, nunca vuelve por lectura)"
              aria-label="nota sensible"
              rows={2}
            />
          </p>
          <button type="submit" disabled={trabajando}>
            {trabajando ? 'sellando custodia…' : 'aplicar cambio de custodia'}
          </button>
        </form>
      ) : (
        <p>la escritura de custodia exige sesión de moderador/admin (la lectura es pública).</p>
      )}
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: fuentes y pipeline de ingestas (#200)                       */
/* ------------------------------------------------------------------ */

function FuentesEIngestas({ cliente, caps }: PropsSeccion) {
  const [fuentes, setFuentes] = useState<FuenteEspacial[] | null>(null);
  const [ingestas, setIngestas] = useState<Ingesta[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  // Alta de ingesta (SOLO admin).
  const [sourceId, setSourceId] = useState('');
  const [fuenteKey, setFuenteKey] = useState('');
  const [nodoKey, setNodoKey] = useState('capital');
  const [capaServicio, setCapaServicio] = useState('');
  const [fechaAcceso, setFechaAcceso] = useState('');
  const [fechaCorte, setFechaCorte] = useState('');
  const [crsOrigen, setCrsOrigen] = useState('');
  const [crsNormalizado, setCrsNormalizado] = useState('EPSG:4326');
  const [escalaPrecision, setEscalaPrecision] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Avance del pipeline por id (el pipeline en curso NO es listable).
  const [ingestaId, setIngestaId] = useState('');
  const [estadoActual, setEstadoActual] = useState<EstadoIngesta>('recibido');
  const [destino, setDestino] = useState<EstadoIngesta | ''>('');
  const [avanzando, setAvanzando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setError(null);
    try {
      const [fs, ins] = await Promise.allSettled([cliente.fuentes(), cliente.ingestasPublicadas()]);
      if (fs.status === 'fulfilled') setFuentes(fs.value);
      else setError('fuentes: ' + mensajeError(fs.reason));
      if (ins.status === 'fulfilled') setIngestas(ins.value);
      else setError('ingestas: ' + mensajeError(ins.reason));
    } finally {
      setCargando(false);
    }
  };

  const crear = async () => {
    setError(null);
    setExito(null);
    if (!caps.puedeAdministrarIngestas) {
      setError('el pipeline de ingestas es decisión del admin de plataforma (DH 2026-10-15)');
      return;
    }
    if (
      sourceId.trim().length < 3 ||
      fuenteKey.trim() === '' ||
      capaServicio.trim().length < 3 ||
      fechaAcceso === '' ||
      fechaCorte === '' ||
      crsOrigen.trim().length < 4 ||
      crsNormalizado.trim().length < 4 ||
      escalaPrecision.trim().length < 3
    ) {
      setError('faltan campos obligatorios de la ingesta (source_id, fuente, capa, fechas, CRS, escala)');
      return;
    }
    setEnviando(true);
    try {
      const { ingesta, idempotente } = await cliente.crearIngesta({
        source_id: sourceId.trim(),
        fuente_key: fuenteKey.trim(),
        nodo_key: nodoKey,
        capa_servicio: capaServicio.trim(),
        fecha_acceso: fechaAcceso,
        fecha_corte: fechaCorte,
        crs_origen: crsOrigen.trim(),
        crs_normalizado: crsNormalizado.trim(),
        escala_precision: escalaPrecision.trim(),
      });
      setExito(
        'ingesta ' + ingesta.id + ' creada en estado ' + ingesta.estado + (idempotente ? ' (idempotente: ya existía)' : '')
      );
      setIngestaId(ingesta.id);
      setEstadoActual(ingesta.estado);
      setDestino('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setEnviando(false);
    }
  };

  const avanzar = async () => {
    setError(null);
    setExito(null);
    if (!caps.puedeAdministrarIngestas) {
      setError('el avance del pipeline es decisión del admin de plataforma');
      return;
    }
    if (ingestaId.trim() === '' || destino === '') {
      setError('indicá el id de la ingesta y el estado destino');
      return;
    }
    const saltoError = validarTransicionIngesta(estadoActual, destino);
    if (saltoError !== null) {
      setError(saltoError);
      return;
    }
    setAvanzando(true);
    try {
      const actualizada = await cliente.avanzarIngesta(ingestaId.trim(), destino);
      setExito('ingesta ' + actualizada.id + ' → ' + actualizada.estado);
      setEstadoActual(actualizada.estado);
      setDestino('');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setAvanzando(false);
    }
  };

  const siguientesIngesta = INGESTA_TRANSICIONES_A3[estadoActual] ?? [];

  return (
    <section aria-label="Fuentes y pipeline de ingestas">
      <h3>Fuentes espaciales y pipeline de ingestas</h3>
      <p>
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'cargar catálogo e ingestas publicadas'}
        </button>
      </p>
      {fuentes !== null &&
        (fuentes.length === 0 ? (
          <p>catálogo vacío (honesto).</p>
        ) : (
          <details>
            <summary>catálogo de fuentes ({fuentes.length})</summary>
            <ul>
              {fuentes.map((f) => (
                <li key={f.key}>
                  <strong>{f.key}</strong> — {f.organismo} · {f.nombre} · estado {f.estado} · cautela {f.cautela}
                </li>
              ))}
            </ul>
          </details>
        ))}
      {ingestas !== null && (
        <p>
          ingestas <strong>publicadas</strong>: {ingestas.length}. El pipeline en curso NO es
          listable (solo lectura pública expone lo publicado): se administra por identificador, sin simular
          pendientes.
        </p>
      )}
      {caps.puedeAdministrarIngestas ? (
        <>
          <h4>Nueva ingesta (SOLO admin)</h4>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              void crear();
            }}
          >
            <p>
              <input value={sourceId} onChange={(e) => setSourceId(e.target.value)} placeholder="source_id (>=3)" aria-label="source id" />{' '}
              <input
                value={fuenteKey}
                onChange={(e) => setFuenteKey(e.target.value)}
                placeholder="fuente_key (del catálogo)"
                aria-label="clave de la fuente"
                list="fuentes-clave"
              />{' '}
              <select value={nodoKey} onChange={(e) => setNodoKey(e.target.value)} aria-label="nodo de la ingesta">
                {NODOS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </p>
            {fuentes !== null && (
              <datalist id="fuentes-clave">
                {fuentes.map((f) => (
                  <option key={f.key} value={f.key} />
                ))}
              </datalist>
            )}
            <p>
              <input value={capaServicio} onChange={(e) => setCapaServicio(e.target.value)} placeholder="capa/servicio (>=3)" aria-label="capa o servicio" />{' '}
              <input type="date" value={fechaAcceso} onChange={(e) => setFechaAcceso(e.target.value)} aria-label="fecha de acceso" />{' '}
              <input
                value={fechaCorte}
                onChange={(e) => setFechaCorte(e.target.value)}
                placeholder="fecha de corte (YYYY o YYYY-MM-DD)"
                aria-label="fecha de corte"
              />
            </p>
            <p>
              <input value={crsOrigen} onChange={(e) => setCrsOrigen(e.target.value)} placeholder="CRS origen (>=4)" aria-label="crs origen" />{' '}
              <input value={crsNormalizado} onChange={(e) => setCrsNormalizado(e.target.value)} aria-label="crs normalizado" />{' '}
              <input
                value={escalaPrecision}
                onChange={(e) => setEscalaPrecision(e.target.value)}
                placeholder="escala/precisión (>=3)"
                aria-label="escala y precisión"
              />
            </p>
            <button type="submit" disabled={enviando}>
              {enviando ? 'registrando…' : 'registrar ingesta (nace recibido)'}
            </button>
          </form>
          <h4>Avanzar pipeline (forward-only)</h4>
          <p>
            <input
              value={ingestaId}
              onChange={(e) => setIngestaId(e.target.value)}
              placeholder="id de ingesta"
              aria-label="id de la ingesta"
            />{' '}
            <select
              value={estadoActual}
              onChange={(e) => {
                setEstadoActual(e.target.value as EstadoIngesta);
                setDestino('');
              }}
              aria-label="estado actual declarado"
            >
              {(Object.keys(INGESTA_TRANSICIONES_A3) as EstadoIngesta[]).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>{' '}
            <select value={destino} onChange={(e) => setDestino(e.target.value as EstadoIngesta | '')} aria-label="estado destino">
              <option value="">destino…</option>
              {siguientesIngesta.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>{' '}
            <button type="button" onClick={() => void avanzar()} disabled={avanzando}>
              {avanzando ? 'avanzando…' : 'avanzar'}
            </button>
          </p>
        </>
      ) : (
        <p>alta y avance del pipeline de ingestas: SOLO admin (decisión DH 2026-10-15).</p>
      )}
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: KPIs del nodo (VIG-003)                                     */
/* ------------------------------------------------------------------ */

function KpisNodo({ cliente }: { cliente: ClienteA3 }) {
  const [nodo, setNodo] = useState<string>('capital');
  const [kpis, setKpis] = useState<KpiSnapshot[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true);
    setError(null);
    try {
      setKpis(await cliente.kpis(nodo));
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  };

  return (
    <section aria-label="KPIs del nodo">
      <h3>KPIs del nodo</h3>
      <p>
        <select value={nodo} onChange={(e) => setNodo(e.target.value)} aria-label="nodo de los KPIs">
          {NODOS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>{' '}
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'cargar KPIs'}
        </button>
      </p>
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
      {kpis !== null &&
        (kpis.length === 0 ? (
          <p>sin KPIs para {nodo} (honesto).</p>
        ) : (
          <ul>
            {kpis.map((k) => (
              <li key={k.kpi_key}>
                <strong>{k.kpi_key}</strong>:{' '}
                {k.valor === null
                  ? 'sin datos (no es un cero)'
                  : k.valor + ' ' + JSON.stringify(k.detalles)}{' '}
                <small>(calculado {k.computed_at})</small>
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sección: acreditar práctica territorial (OP-R2, #727, épica #724)   */
/* ------------------------------------------------------------------ */

function AcreditarPractica({ cliente, caps }: PropsSeccion) {
  const [codigoCuenta, setCodigoCuenta] = useState('');
  const [mandato, setMandato] = useState('');
  const [referenteNombre, setReferenteNombre] = useState('');
  const [consentimiento, setConsentimiento] = useState(false);
  const [referenciaExterna, setReferenciaExterna] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setError(null);
    setExito(null);
    if (!caps.puedeAcreditarPractica) {
      setError('la acreditación de práctica es un acto del admin de plataforma (patrón decision_dh)');
      return;
    }
    // Validación front con mensajes genéricos: sin eco del valor ingresado.
    if (codigoCuenta.trim().length < 10) {
      setError('indicá el código de cuenta del vecino (mínimo 10 caracteres)');
      return;
    }
    const mandatoLimpio = mandato.trim();
    if (mandatoLimpio.length < 10 || mandatoLimpio.length > 300) {
      setError('el mandato (resolución de la DH) requiere entre 10 y 300 caracteres');
      return;
    }
    const nombreLimpio = referenteNombre.trim();
    if (nombreLimpio !== '' && (nombreLimpio.length < 3 || nombreLimpio.length > 120)) {
      setError('el nombre del referente comunitario requiere entre 3 y 120 caracteres');
      return;
    }
    if (nombreLimpio !== '' && !consentimiento) {
      setError('nombrar al referente comunitario exige su consentimiento confirmado (ADR-027)');
      return;
    }
    const referenciaLimpia = referenciaExterna.trim();
    if (referenciaLimpia !== '' && (referenciaLimpia.length < 3 || referenciaLimpia.length > 160)) {
      setError('la referencia externa requiere entre 3 y 160 caracteres, o dejarla vacía');
      return;
    }
    const payload: AcreditacionPractica = {
      usuario_id: codigoCuenta.trim(),
      mandato: mandatoLimpio,
      referente: {
        rol: 'REFERENTE_COMUNITARIO',
        ...(nombreLimpio !== '' ? { nombre: nombreLimpio } : {}),
        consentimiento_confirmado: consentimiento,
      },
      ...(referenciaLimpia !== '' ? { referencia_externa: referenciaLimpia } : {}),
    };
    setEnviando(true);
    try {
      const r = await cliente.acreditarPractica(payload);
      setExito(
        'práctica acreditada — sello practica.acreditada emitido' +
          (typeof r.practica_acreditada_en === 'string'
            ? ' (' + r.practica_acreditada_en + ')'
            : '')
      );
      // El mandato NUNCA se muestra ni se conserva: se limpia al terminar.
      setMandato('');
      setCodigoCuenta('');
      setReferenteNombre('');
      setConsentimiento(false);
      setReferenciaExterna('');
    } catch (err) {
      setError(mensajeError(err));
      // Sin eco del valor: el mandato se limpia también en error.
      setMandato('');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section aria-label="Acreditar práctica territorial">
      <h3>Acreditar práctica territorial (SOLO admin)</h3>
      <p>
        Sello <code>practica.acreditada</code> sobre la cuenta ciudadana (patrón AR1, no es un
        rol): habilita el canal de relevamientos con evidencia obligatoria (compuerta DL-7).
        El mandato NUNCA se muestra ni se guarda: la plataforma solo conserva su huella.
      </p>
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
      {caps.puedeAcreditarPractica ? (
        <form onSubmit={(evento: FormEvent) => void enviar(evento)}>
          <p>
            <label htmlFor="acred-codigo">Código de cuenta del vecino (se lo pasa desde Mi cuenta)</label>{' '}
            <input
              id="acred-codigo"
              value={codigoCuenta}
              onChange={(e) => setCodigoCuenta(e.target.value)}
              autoComplete="off"
              required
            />
          </p>
          <p>
            <label htmlFor="acred-mandato">Mandato — resolución de la DH (10 a 300 caracteres, nunca se muestra)</label>
            <br />
            <textarea
              id="acred-mandato"
              value={mandato}
              onChange={(e) => setMandato(e.target.value)}
              autoComplete="off"
              rows={4}
              required
            />
          </p>
          <p>
            <label htmlFor="acred-consent">El referente comunitario confirma su consentimiento</label>{' '}
            <input
              id="acred-consent"
              type="checkbox"
              checked={consentimiento}
              onChange={(e) => setConsentimiento(e.target.checked)}
            />
          </p>
          <p>
            <label htmlFor="acred-referente">Nombre del referente comunitario (opcional, SOLO con consentimiento)</label>{' '}
            <input
              id="acred-referente"
              value={referenteNombre}
              onChange={(e) => setReferenteNombre(e.target.value)}
              autoComplete="off"
            />
          </p>
          <p>
            <label htmlFor="acred-referencia">Referencia externa (opcional)</label>{' '}
            <input
              id="acred-referencia"
              value={referenciaExterna}
              onChange={(e) => setReferenciaExterna(e.target.value)}
              autoComplete="off"
            />
          </p>
          <button type="submit" disabled={enviando}>
            {enviando ? 'acreditando…' : 'acreditar práctica'}
          </button>
        </form>
      ) : (
        <p>
          La acreditación de práctica exige sesión de admin de plataforma — la API es la
          compuerta (403 real, nada simulado).
        </p>
      )}
    </section>
  );
}

// OP-R4 (#726, épica #724): tarjeta de alta curada de avisos del nodo.
// SOLO admin (compuerta real: 403 sin sello de admin). Sin eco del valor:
// los mensajes vienen de las reglas DL-13 o de la API, jamás de lo ingresado.
function TarjetaPublicarAviso({ cliente }: { cliente: ClienteAvisos }) {
  const [titulo, setTitulo] = useState('');
  const [cuerpo, setCuerpo] = useState('');
  const [tipo, setTipo] = useState<TipoAviso>('riesgo_climatico');
  const [nodoKey, setNodoKey] = useState<string>('capital');
  const [fuenteKey, setFuenteKey] = useState('');
  const [fuenteUrl, setFuenteUrl] = useState('');
  const [fechaCorte, setFechaCorte] = useState('');
  const [certeza, setCerteza] = useState<CertezaAviso>('verificado');
  const [caducaEn, setCaducaEn] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setEnviando(true);
    setError(null);
    setExito(null);
    const input: AvisoAltaInput = {
      nodo_key: nodoKey,
      titulo: titulo.trim(),
      cuerpo: cuerpo.trim(),
      tipo: tipo,
      fuente_key: fuenteKey.trim(),
      fecha_corte: fechaCorte,
      certeza: certeza,
      caduca_en: caducaEn.trim() === '' ? undefined : caducaEn.trim(),
    };
    if (fuenteUrl.trim() !== '') {
      input.fuente_url = fuenteUrl.trim();
    }
    const problemas = validarAltaAviso(input);
    if (tipo === 'desmentido' && certeza !== 'rumor_descartado') {
      problemas.unshift('el desmentido exige certeza rumor_descartado (DL-13.4)');
    }
    if (problemas.length > 0) {
      setError(problemas[0]);
      setEnviando(false);
      return;
    }
    try {
      const aviso = await cliente.publicar(input);
      setExito('aviso publicado en el nodo (estado ' + aviso.estado + ')');
      setTitulo('');
      setCuerpo('');
      setFuenteKey('');
      setFuenteUrl('');
      setFechaCorte('');
      setCaducaEn('');
    } catch (e) {
      if (e instanceof ErrorAvisos) {
        setError(e.message);
      } else {
        setError('error inesperado');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section aria-label="Publicar aviso del nodo (SOLO admin)">
      <h3>Publicar aviso del nodo (SOLO admin)</h3>
      <p>
        Alta curada bajo DL-13: sin fuente no hay aviso (DL-13.1), la plataforma traduce
        jamás alerta (DL-13.2), caducidad obligatoria salvo comunitario (DL-13.3) y
        desmentido con certeza rumor_descartado (DL-13.4). La compuerta real es la API.
      </p>
      {exito !== null && <p role="status" aria-live="polite">{exito}</p>}
      {error !== null && <p role="alert" aria-live="polite">{error}</p>}
      <form onSubmit={(evento: FormEvent) => void enviar(evento)}>
        <p>
          <label htmlFor="aviso-titulo">Título (8 a 180 caracteres)</label>{' '}
          <input
            id="aviso-titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            autoComplete="off"
            required
          />
        </p>
        <p>
          <label htmlFor="aviso-cuerpo">Cuerpo (20 a 4000 caracteres)</label>
          <br />
          <textarea
            id="aviso-cuerpo"
            value={cuerpo}
            onChange={(e) => setCuerpo(e.target.value)}
            rows={4}
            required
          />
        </p>
        <p>
          <label htmlFor="aviso-tipo">Tipo de aviso</label>{' '}
          <select id="aviso-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoAviso)}>
            {TIPOS_AVISO.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </p>
        {TIPOS_DE_RIESGO.includes(tipo) && <p role="note">{TEXTO_NO_ALERTA}</p>}
        <p>
          <label htmlFor="aviso-nodo">Nodo de origen</label>{' '}
          <select id="aviso-nodo" value={nodoKey} onChange={(e) => setNodoKey(e.target.value)}>
            {NODOS.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="aviso-fuente">Clave de la fuente oficial (p.ej. smn, hidraulica-sj)</label>{' '}
          <input
            id="aviso-fuente"
            value={fuenteKey}
            onChange={(e) => setFuenteKey(e.target.value)}
            autoComplete="off"
            required
          />
        </p>
        <p>
          <label htmlFor="aviso-fuente-url">URL de la fuente (opcional)</label>{' '}
          <input
            id="aviso-fuente-url"
            value={fuenteUrl}
            onChange={(e) => setFuenteUrl(e.target.value)}
            type="url"
            autoComplete="off"
          />
        </p>
        <p>
          <label htmlFor="aviso-fecha">Fecha de corte de la fuente</label>{' '}
          <input
            id="aviso-fecha"
            value={fechaCorte}
            onChange={(e) => setFechaCorte(e.target.value)}
            type="date"
            required
          />
        </p>
        <p>
          <label htmlFor="aviso-certeza">Certeza de la fuente</label>{' '}
          <select id="aviso-certeza" value={certeza} onChange={(e) => setCerteza(e.target.value as CertezaAviso)}>
            {CERTEZAS_AVISO.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="aviso-caduca">Caducidad {tipo === 'comunitario' ? '(opcional para aviso comunitario)' : '(obligatoria, DL-13.3)'}</label>{' '}
          <input
            id="aviso-caduca"
            value={caducaEn}
            onChange={(e) => setCaducaEn(e.target.value)}
            type="date"
            required={tipo !== 'comunitario'}
          />
        </p>
        <button type="submit" disabled={enviando}>
          {enviando ? 'publicando…' : 'publicar aviso'}
        </button>
      </form>
    </section>
  );
}

export default A3GestorAdmin;
