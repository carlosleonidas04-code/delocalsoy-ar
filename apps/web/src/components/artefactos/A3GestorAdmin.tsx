/**
 * DELocalSoy.AR — Panel del Artefacto A3: gestor y admin de nodo
 * (ART-R2, #271, épica #268). Consume useSesion (ART-R0) y el cliente puro
 * lib/artefactoA3.ts contra las superficies REALES de gestión. Lo que espera
 * una decisión está en Gestión (WP-2.12): pantallas/PantallaGestion.tsx.
 *
 * Reglas vivas: R5 (errores visibles, jamás []) · R15 (el pipeline en
 * curso NO es listable y no se inventa una bandeja de pendientes) · ADR-036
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
  validarTransicionIngesta,
  INGESTA_TRANSICIONES_A3,
  ErrorA3,
  type CapacidadesA3,
  type ClienteA3,
  type EstadoIngesta,
  type CambioCustodia,
  type FichaPatrimonio,
  type FuenteEspacial,
  type Ingesta,
  type KpiSnapshot,
  type ProteccionNivel,
  type SensibleStatus,
  type VisibilidadActivo,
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

      {caps.puedeModerar && (
        <p>
          Lo que espera una decisión se resuelve en <a href="#/gestion">Gestión</a>.
        </p>
      )}

      <CustodiaPatrimonial cliente={cliente} caps={caps} />
      <FuentesEIngestas cliente={cliente} caps={caps} />
      <AcreditarPractica cliente={cliente} caps={caps} />
      <KpisNodo cliente={cliente} />

      <h3>Sin conectar aún</h3>
      <ul>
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

interface PropsSeccion {
  cliente: ClienteA3;
  caps: CapacidadesA3;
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
