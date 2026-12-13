/**
 * DELocalSoy.AR — «Ofertas» (slice 4 del rediseño del territorio): lectura
 * pública del catálogo del Mercado de Proximidad (GET /api/productos, MK-3b).
 *
 * Se monta dentro de la vitrina de comercios (ComerciosPanel) para no tocar
 * App.tsx (regla M0). Solo lectura: v1 sin pagos ni compra, sin datos de
 * contacto. Orden alfabético fijo, sin ranking. Todos los textos viven en
 * lib/ofertasVitrina.ts y lib/marketplaceCatalog.ts (OP-R1, con su test).
 * Incluye reporte ciudadano MP-1 con umbral >= 3 (jamás oculta automáticamente).
 */

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { SanJuanNodeSlugSchema } from '@delocalsoy/contracts';
import { etiquetaNodoVecino } from '../lib/comerciosVitrinaTexto';
import * as O from '../lib/ofertasVitrina';
import { TITULARIDAD_DESCONOCIDA } from '../lib/comercioRelay';
import { ComercioRelayForm } from './ComercioRelayForm';
import { hashDeComercio } from '../lib/navegacionIA';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import {
  REPORT_THRESHOLD_MODERACION,
  REPORTE_OFERTA_MOTIVOS,
  detectarDatoPersonalTexto,
  evaluarUmbralReportes,
  type ReporteOfertaMotivo,
  type ReporteOfertaRegistro,
} from '../lib/marketplaceCatalog';
import { buildAccountScopeKey } from '../lib/merchantProductsStore';

type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'ok'; ofertas: O.OfertaItem[] }
  | { tipo: 'error' };

function leerScopeReportes(): string {
  try {
    return buildAccountScopeKey(window.localStorage.getItem(CLAVE_TOKEN_SESION));
  } catch {
    return 'anonimo';
  }
}

function readLocalReports(key: string): ReporteOfertaRegistro[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ReporteOfertaRegistro[]) : [];
  } catch {
    return [];
  }
}

export function OfertasPanel() {
  const [filtros, setFiltros] = useState<O.FiltrosOfertas>(O.FILTROS_OFERTAS_INICIALES);
  const [aplicados, setAplicados] = useState<O.FiltrosOfertas>(O.FILTROS_OFERTAS_INICIALES);
  const [estado, setEstado] = useState<Estado>({ tipo: 'cargando' });

  const reporterScope = useMemo(() => leerScopeReportes(), []);
  const storageKey = `delocalsoy_reportes_ofertas_v1::${reporterScope}`;
  const [reportes, setReportes] = useState<ReporteOfertaRegistro[]>(() => readLocalReports(storageKey));
  const [reporteAbiertoId, setReporteAbiertoId] = useState<string | null>(null);
  const [reporteMotivo, setReporteMotivo] = useState<ReporteOfertaMotivo>('precio_enganoso');
  const [reporteDetalle, setReporteDetalle] = useState('');
  const [reporteFeedbackById, setReporteFeedbackById] = useState<
    Record<string, { tipo: 'ok' | 'error'; texto: string }>
  >({});

  const cargar = useCallback(async (f: O.FiltrosOfertas) => {
    setEstado({ tipo: 'cargando' });
    try {
      const res = await fetch('/api/productos' + O.construirConsultaOfertas(f));
      const cuerpo: unknown = await res.json().catch(() => null);
      const ofertas = res.status === 200 ? O.normalizarListaOfertas(cuerpo) : null;
      setEstado(ofertas === null ? { tipo: 'error' } : { tipo: 'ok', ofertas: O.ordenarOfertas(ofertas) });
    } catch {
      setEstado({ tipo: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargar(aplicados);
  }, [aplicados, cargar]);

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    setAplicados({ ...filtros });
  };

  const limpiar = () => {
    setFiltros(O.FILTROS_OFERTAS_INICIALES);
    setAplicados(O.FILTROS_OFERTAS_INICIALES);
  };

  const guardarReporteOferta = (e: FormEvent, ofertaId: string) => {
    e.preventDefault();
    const detalleLimpio = reporteDetalle.trim();
    if (detalleLimpio) {
      const pii = detectarDatoPersonalTexto(detalleLimpio);
      if (pii) {
        setReporteFeedbackById((prev) => ({
          ...prev,
          [ofertaId]: { tipo: 'error', texto: pii },
        }));
        return;
      }
    }
    const nuevo: ReporteOfertaRegistro = {
      objetivoId: ofertaId,
      tipo: 'oferta',
      reporterKey: reporterScope,
      motivo: reporteMotivo,
      detalle: detalleLimpio || undefined,
      createdAtIso: new Date().toISOString().slice(0, 10),
    };
    const next = [
      ...reportes.filter((r) => !(r.objetivoId === ofertaId && r.reporterKey === reporterScope)),
      nuevo,
    ];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setReportes(next);
      setReporteDetalle('');
      setReporteAbiertoId(null);
      const resumen = evaluarUmbralReportes(next, ofertaId, reporterScope);
      setReporteFeedbackById((prev) => ({
        ...prev,
        [ofertaId]: {
          tipo: 'ok',
          texto: `Reporte guardado en este dispositivo (${resumen.totalReportes}/${REPORT_THRESHOLD_MODERACION} para revisión prioritaria). Ninguna oferta se oculta automáticamente por un solo reporte.`,
        },
      }));
    } catch {
      setReporteFeedbackById((prev) => ({
        ...prev,
        [ofertaId]: {
          tipo: 'error',
          texto: 'No se pudo guardar el reporte porque el almacenamiento del navegador está lleno.',
        },
      }));
    }
  };

  const busquedaCorta = filtros.busqueda.trim() !== '' && !O.busquedaValida(filtros.busqueda);

  return (
    <section className="ofertas" aria-labelledby="ofertas-titulo">
      <h3 id="ofertas-titulo">{O.TITULO_OFERTAS}</h3>
      <p className="ofertas__texto">{O.INTRO_OFERTAS}</p>
      <p className="ofertas__texto">{O.NOTA_ORDEN_OFERTAS}</p>

      <form className="ofertas__filtros" onSubmit={buscar} role="search" aria-label="Buscar ofertas">
        <label className="ofertas__campo">
          Buscar por nombre
          <input
            type="search"
            value={filtros.busqueda}
            maxLength={60}
            onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
            aria-describedby={busquedaCorta ? 'ofertas-aviso-corta' : undefined}
          />
        </label>
        {busquedaCorta && (
          <p id="ofertas-aviso-corta" className="ofertas__texto">{O.AVISO_BUSQUEDA_CORTA}</p>
        )}
        <label className="ofertas__campo">
          Nodo
          <select value={filtros.nodo} onChange={(e) => setFiltros({ ...filtros, nodo: e.target.value })}>
            <option value="">{O.ETIQUETA_TODOS_LOS_NODOS}</option>
            {SanJuanNodeSlugSchema.options.map((n) => (
              <option key={n} value={n}>{etiquetaNodoVecino(n)}</option>
            ))}
          </select>
        </label>
        <label className="ofertas__casilla">
          <input
            type="checkbox"
            checked={filtros.soloVigentes}
            onChange={(e) => setFiltros({ ...filtros, soloVigentes: e.target.checked })}
          />
          {O.ETIQUETA_SOLO_VIGENTES}
        </label>
        <div className="ofertas__acciones">
          <button type="submit" className="ofertas__boton">{O.TEXTO_BOTON_BUSCAR}</button>
          {(O.hayFiltros(filtros) || O.hayFiltros(aplicados)) && (
            <button type="button" className="ofertas__boton" onClick={limpiar}>{O.TEXTO_BOTON_LIMPIAR}</button>
          )}
        </div>
      </form>

      {estado.tipo === 'cargando' && (
        <p role="status" aria-live="polite" className="ofertas__texto">{O.MENSAJE_CARGANDO_OFERTAS}</p>
      )}
      {estado.tipo === 'error' && (
        <div role="alert">
          <p className="ofertas__texto">{O.MENSAJE_ERROR_OFERTAS}</p>
          <button type="button" className="ofertas__boton" onClick={() => void cargar(aplicados)}>
            {O.TEXTO_BOTON_REINTENTAR_OFERTAS}
          </button>
        </div>
      )}
      {estado.tipo === 'ok' && (
        <>
          <p role="status" aria-live="polite" className="ofertas__texto">
            {estado.ofertas.length === 0
              ? O.hayFiltros(aplicados)
                ? O.MENSAJE_OFERTAS_SIN_RESULTADOS
                : O.MENSAJE_OFERTAS_VACIAS
              : O.textoCantidadOfertas(estado.ofertas.length)}
          </p>
          {estado.ofertas.length > 0 && (
            <ul className="ofertas__lista" aria-label="Ofertas de los comercios">
              {estado.ofertas.map((o) => {
                const resumenReporte = evaluarUmbralReportes(reportes, o.id, reporterScope);
                const feedback = reporteFeedbackById[o.id];
                const abierto = reporteAbiertoId === o.id;
                return (
                  <li key={o.id} className="ofertas__tarjeta">
                    <strong className="ofertas__nombre">{o.nombre}</strong>
                    <span className="ofertas__precio">{O.textoPrecio(o.precio_centavos)}</span>
                    <span className="ofertas__texto">{O.textoCategoria(o.categoria)}</span>
                    <span className="ofertas__etiqueta" data-vigencia={o.vigencia}>{O.textoVigencia(o)}</span>
                    <span className="ofertas__texto">{O.textoComercioDeOferta(o.comercio)}</span>
                    {o.comercio.id !== null && hashDeComercio(o.comercio.id) !== null && (
                      <a className="ofertas__boton" href={hashDeComercio(o.comercio.id) ?? undefined}>
                        {O.TEXTO_VER_COMERCIO}
                      </a>
                    )}
                    {o.comercio.id !== null && (
                      <ComercioRelayForm
                        comercioId={o.comercio.id}
                        nombre={o.comercio.titulo ?? 'el comercio'}
                        titularidadEstado={TITULARIDAD_DESCONOCIDA}
                      />
                    )}
                    <button
                      type="button"
                      className="ofertas__boton"
                      aria-expanded={abierto}
                      onClick={() => setReporteAbiertoId(abierto ? null : o.id)}
                    >
                      {resumenReporte.yaReportadoPorCuenta
                        ? 'Actualizar mi reporte'
                        : 'Reportar oferta'}
                    </button>
                    {feedback && (
                      <p
                        role={feedback.tipo === 'ok' ? 'status' : 'alert'}
                        aria-live="polite"
                        className="ofertas__texto"
                      >
                        {feedback.texto}
                      </p>
                    )}
                    {abierto && (
                      <form
                        onSubmit={(e) => guardarReporteOferta(e, o.id)}
                        style={{ display: 'grid', gap: '0.5rem', marginTop: '0.5rem' }}
                      >
                        <p className="ofertas__texto" style={{ margin: 0 }}>
                          Ninguna oferta se oculta automáticamente por un solo reporte. Recién con{' '}
                          {REPORT_THRESHOLD_MODERACION} reportes independientes ingresa a revisión
                          prioritaria (guardado en este dispositivo hasta conectar el buzón de
                          moderación en servidor).
                        </p>
                        <label className="ofertas__campo">
                          Motivo
                          <select
                            value={reporteMotivo}
                            onChange={(e) => setReporteMotivo(e.target.value as ReporteOfertaMotivo)}
                          >
                            {REPORTE_OFERTA_MOTIVOS.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="ofertas__campo">
                          Detalle sin datos personales (opcional)
                          <input
                            type="text"
                            maxLength={160}
                            value={reporteDetalle}
                            onChange={(e) => setReporteDetalle(e.target.value)}
                            placeholder="Ej. Precio desactualizado"
                          />
                        </label>
                        <div className="ofertas__acciones">
                          <button type="submit" className="ofertas__boton">
                            Guardar reporte local
                          </button>
                          <button
                            type="button"
                            className="ofertas__boton"
                            onClick={() => setReporteAbiertoId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {estado.ofertas.length >= O.LIMITE_OFERTAS_SERVIDOR && (
            <p className="ofertas__texto">{O.AVISO_LIMITE_OFERTAS}</p>
          )}
        </>
      )}
    </section>
  );
}

export default OfertasPanel;
