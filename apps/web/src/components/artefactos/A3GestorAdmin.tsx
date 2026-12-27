/**
 * DELocalSoy.AR — Panel del Artefacto A3: gestor y admin de nodo
 * (ART-R2, #271, épica #268). Consume useSesion (ART-R0) y el cliente puro
 * lib/artefactoA3.ts contra las superficies REALES de gestión. Lo que espera
 * una decisión está en Gestión (WP-2.12): pantallas/PantallaGestion.tsx.
 *
 * Reglas vivas: R5 (errores visibles, jamás []) · R15 (el pipeline en
 * curso NO es listable y no se inventa una bandeja de pendientes) · Ley 25.326/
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
  ErrorA3,
  type CapacidadesA3,
  type ClienteA3,
  type FuenteEspacial,
  type KpiSnapshot,
  type AcreditacionPractica,
} from '../../lib/artefactoA3';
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
          Lo que espera una decisión se resuelve en <a href="#/gestion">Gestión</a>. También se cuida el patrimonio y se publican los avisos desde
          ahí.
        </p>
      )}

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

    </section>
  );
}

interface PropsSeccion {
  cliente: ClienteA3;
  caps: CapacidadesA3;
}

/* ------------------------------------------------------------------ */
/* Sección: fuentes y pipeline de ingestas (#200)                       */
/* ------------------------------------------------------------------ */

function FuentesEIngestas({ cliente, caps }: PropsSeccion) {
  const [fuentes, setFuentes] = useState<FuenteEspacial[] | null>(null);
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

  const cargar = async () => {
    setCargando(true);
    setError(null);
    try {
      setFuentes(await cliente.fuentes());
    } catch (e) {
      setError('fuentes: ' + mensajeError(e));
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
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section aria-label="Fuentes y pipeline de ingestas">
      <h3>Fuentes espaciales y pipeline de ingestas</h3>
      <p>
        <button type="button" onClick={() => void cargar()} disabled={cargando}>
          {cargando ? 'cargando…' : 'cargar catálogo de fuentes'}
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
      <p>
        Las cargas publicadas, y hacer avanzar una carga, están en <a href="#/gestion/fuentes">Cargas de datos</a>.
      </p>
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
        </>
      ) : (
        <p>alta de ingestas: SOLO admin (decisión DH 2026-10-15).</p>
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

export default A3GestorAdmin;
