/**
 * DELocalSoy.AR — Tablero IM (issue #790): pantalla pública «Infraestructura
 * y movilidad del nodo» (VIG-013) + accesibilidad peatonal (NCAP-R5).
 * Montada en PortalPanel con selector de nodo (D6).
 *
 * Conteos CON cobertura y fecha, jamás puntajes globales (R5/ADR-036).
 * El dashboard cuenta, no dibuja: sin geometría de puntos críticos
 * (ADR-036). Anuncio ≠ obra y corroborar ≠ verificar, siempre visible.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  normalizarAccesibilidad,
  normalizarInfraestructura,
  type Accesibilidad,
  type ConteoEtiqueta,
  type ConteoFuente,
  type Infraestructura,
} from '../lib/infraestructuraMovilidad';

type NodoClave = 'capital' | 'caucete' | 'iglesia';
const NODOS: Array<{ key: NodoClave; nombre: string }> = [
  { key: 'capital', nombre: 'Capital' },
  { key: 'caucete', nombre: 'Caucete' },
  { key: 'iglesia', nombre: 'Valle de Iglesia' },
];

type Estado<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; data: T };

function ListaConteos({ titulo, items }: { titulo: string; items: ConteoEtiqueta[] | ConteoFuente[] }) {
  if (items.length === 0) return null;
  const esFuente = items.some((i) => 'fuente' in i);
  return (
    <div>
      <h4>{titulo}</h4>
      <ul>
        {items.map((c) => (
          <li key={'etiqueta' in c ? c.etiqueta : c.fuente}>
            {(esFuente ? (c as ConteoFuente).fuente : (c as ConteoEtiqueta).etiqueta) + ': ' + c.total}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function InfraestructuraMovilidadPanel() {
  const [nodo, setNodo] = useState<NodoClave>('iglesia');
  const [infra, setInfra] = useState<Estado<Infraestructura>>({ status: 'loading' });
  const [acces, setAcces] = useState<Estado<Accesibilidad>>({ status: 'loading' });

  const cargar = useCallback(async (nodoKey: NodoClave) => {
    setInfra({ status: 'loading' });
    setAcces({ status: 'loading' });
    const leer = async <T,>(url: string, norm: (p: unknown) => T | null): Promise<Estado<T>> => {
      try {
        const res = await fetch(url);
        if (res.status === 404) return { status: 'error' };
        const cuerpo: unknown = await res.json().catch(() => null);
        const data = norm(cuerpo);
        return data === null ? { status: 'error' } : { status: 'ok', data };
      } catch {
        return { status: 'error' };
      }
    };
    const [i, a] = await Promise.all([
      leer('/api/nodos/' + nodoKey + '/infraestructura-movilidad', normalizarInfraestructura),
      leer('/api/nodos/' + nodoKey + '/accesibilidad', normalizarAccesibilidad),
    ]);
    setInfra(i);
    setAcces(a);
  }, []);

  useEffect(() => {
    void cargar(nodo);
  }, [nodo, cargar]);

  return (
    <div className="infra-mov-panel">
      <label htmlFor="infra-nodo">Nodo</label>
      <select
        id="infra-nodo"
        value={nodo}
        onChange={(e) => setNodo(e.target.value as NodoClave)}
        style={{ minHeight: '44px' }}
      >
        {NODOS.map((n) => (
          <option key={n.key} value={n.key}>{n.nombre}</option>
        ))}
      </select>

      <h3>Infraestructura y movilidad</h3>
      {infra.status === 'loading' && <p role="status">Cargando infraestructura y movilidad…</p>}
      {infra.status === 'error' && (
        <p role="alert">No pudimos leer el dashboard de este nodo. Probá de nuevo más tarde.</p>
      )}
      {infra.status === 'ok' && (
        <>
          {infra.data.regla !== null && <p><small>{infra.data.regla}</small></p>}
          {infra.data.obras !== null && (
            <div>
              <h4>Obras viales (anuncio ≠ obra)</h4>
              <p>
                total: {infra.data.obras.total ?? 0}
                {infra.data.obras.fecha_corte !== null && ' · corte: ' + infra.data.obras.fecha_corte}
              </p>
              <ListaConteos titulo="Por estado del ciclo" items={infra.data.obras.por_estado} />
              <ListaConteos titulo="Por fuente" items={infra.data.obras.por_fuente} />
              {infra.data.obras.km_nota !== null && <p><small>{infra.data.obras.km_nota}</small></p>}
              {infra.data.obras.cautela !== null && <p><small>{infra.data.obras.cautela}</small></p>}
            </div>
          )}
          {infra.data.puntos_criticos !== null && (
            <div>
              <h4>Puntos críticos del AMC (la comunidad corrobora, no verifica)</h4>
              <p>total: {infra.data.puntos_criticos.total ?? 0}</p>
              <ListaConteos titulo="Por estado de revisión" items={infra.data.puntos_criticos.por_estado} />
              <p><small>El dashboard cuenta, no dibuja: sin coordenadas publicadas (ADR-036).</small></p>
              {infra.data.puntos_criticos.cautela !== null && <p><small>{infra.data.puntos_criticos.cautela}</small></p>}
            </div>
          )}
          {infra.data.paradas_transporte !== null && (
            <div>
              <h4>Paradas de transporte</h4>
              <p>{infra.data.paradas_transporte.cobertura ?? 'sin dato'}</p>
              {infra.data.paradas_transporte.cautela !== null && <p><small>{infra.data.paradas_transporte.cautela}</small></p>}
            </div>
          )}
          {infra.data.cobertura_sos !== null && (
            <div>
              <h4>Cobertura SOS</h4>
              <ListaConteos titulo="Red por estado" items={infra.data.cobertura_sos.red_por_estado} />
              {infra.data.cobertura_sos.cautela !== null && <p><small>{infra.data.cobertura_sos.cautela}</small></p>}
            </div>
          )}
          {infra.data.pedidos_dpv !== null && infra.data.pedidos_dpv.cobertura !== null && (
            <div>
              <h4>Pedidos al DPV (resumen)</h4>
              <p>{infra.data.pedidos_dpv.cobertura}</p>
            </div>
          )}
          {infra.data.kpis !== null && (
            <div>
              <h4>Indicadores del nodo (VIG-013)</h4>
              {infra.data.kpis.snapshots.length === 0 ? (
                <p>Sin indicadores materializados todavía (0 honesto, R15).</p>
              ) : (
                <ul>
                  {infra.data.kpis.snapshots.map((k) => (
                    <li key={k.kpi_key}>
                      {k.kpi_key + ': ' + (k.valor === null ? 'sin dato (null ≠ 0)' : k.valor)}
                    </li>
                  ))}
                </ul>
              )}
              {infra.data.kpis.nota !== null && <p><small>{infra.data.kpis.nota}</small></p>}
            </div>
          )}
        </>
      )}

      <h3>Accesibilidad peatonal</h3>
      {acces.status === 'loading' && <p role="status">Cargando accesibilidad…</p>}
      {acces.status === 'error' && (
        <p role="alert">No pudimos leer la accesibilidad de este nodo. Probá de nuevo más tarde.</p>
      )}
      {acces.status === 'ok' && (
        <>
          {acces.data.regla !== null && <p><small>{acces.data.regla}</small></p>}
          <ListaConteos titulo="Features por capa" items={acces.data.features_por_capa} />
          <ListaConteos titulo="Features por fuente" items={acces.data.features_por_fuente} />
          <ListaConteos titulo="Reportes por categoría" items={acces.data.reportes_por_categoria} />
          {acces.data.tramos_vereda !== null && (
            <div>
              <h4>Tramos de vereda</h4>
              <p>{acces.data.tramos_vereda.cobertura ?? 'sin dato'}</p>
              {acces.data.tramos_vereda.cautela !== null && <p><small>{acces.data.tramos_vereda.cautela}</small></p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default InfraestructuraMovilidadPanel;
