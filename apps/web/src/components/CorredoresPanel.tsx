/**
 * DELocalSoy.AR — Tablero C (issue #781): pantalla pública de los corredores
 * del nodo Capital (NCAP-R4 #156). Montada en PantallaPortalParte (patrón Tablero 8/9).
 *
 * La red es RELACIONAL: corredor → segmentos from/to tipados → hitos y
 * subnodos vinculados. SIN geometría en v0.1 (R15): jamás se dibuja una
 * traza. El status 'candidate' se presenta como hipótesis de diseño DH,
 * jamás como traza oficial. Sin ranking de corredores (anti-ranking R5):
 * orden de aparición de la API.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  etiquetaContinuidad,
  etiquetaModo,
  etiquetaStatusCorredor,
  normalizarDetalleCorredor,
  normalizarListaCorredores,
  type CorredorDetalle,
  type CorredorItem,
} from '../lib/corredores';
import { enlaceWeb } from '../lib/enlaceWeb';

type ListaState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; items: CorredorItem[] };

type DetalleState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'sin_ficha' }
  | { status: 'error' }
  | { status: 'ok'; detalle: CorredorDetalle };

export function CorredoresPanel() {
  const [lista, setLista] = useState<ListaState>({ status: 'loading' });
  const [detalle, setDetalle] = useState<DetalleState>({ status: 'idle' });
  const [cargandoKey, setCargandoKey] = useState<string | null>(null);

  const cargarLista = useCallback(async () => {
    setLista({ status: 'loading' });
    try {
      const res = await fetch('/api/corredores');
      const cuerpo: unknown = await res.json().catch(() => null);
      const items = normalizarListaCorredores(cuerpo);
      setLista({ status: 'ok', items });
    } catch {
      setLista({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargarLista();
  }, [cargarLista]);

  const abrirDetalle = useCallback(async (key: string) => {
    setCargandoKey(key);
    setDetalle({ status: 'loading' });
    try {
      const res = await fetch('/api/corredores/' + encodeURIComponent(key));
      if (res.status === 404) {
        setDetalle({ status: 'sin_ficha' });
        return;
      }
      const cuerpo: unknown = await res.json().catch(() => null);
      const d = normalizarDetalleCorredor(cuerpo);
      setDetalle(d === null ? { status: 'sin_ficha' } : { status: 'ok', detalle: d });
    } catch {
      setDetalle({ status: 'error' });
    } finally {
      setCargandoKey(null);
    }
  }, []);

  return (
    <div className="corredores-panel">
      {lista.status === 'loading' && <p role="status">Cargando corredores…</p>}
      {lista.status === 'error' && (
        <p role="alert">No pudimos leer la red de corredores. Probá de nuevo más tarde.</p>
      )}
      {lista.status === 'ok' && lista.items.length === 0 && (
        <p role="status">Todavía no hay corredores publicados para el nodo Capital.</p>
      )}
      {lista.status === 'ok' && lista.items.length > 0 && (
        <ul>
          {lista.items.map((c) => (
            <li key={c.key}>
              <strong>{c.label ?? c.key}</strong>
              {' — '}
              {etiquetaStatusCorredor(c.status)}
              {' · ' + etiquetaContinuidad(c.continuidad)}
              {' · ' + (c.segmentos_count ?? 0) + ' segmentos · ' + (c.hitos_count ?? 0) + ' hitos'}
              <button
                type="button"
                style={{ minHeight: '44px' }}
                onClick={() => void abrirDetalle(c.key)}
                disabled={cargandoKey === c.key}
              >
                {cargandoKey === c.key ? 'leyendo…' : 'ver red'}
              </button>
            </li>
          ))}
        </ul>
      )}

      {detalle.status === 'loading' && <p role="status">Leyendo la red del corredor…</p>}
      {detalle.status === 'sin_ficha' && (
        <p role="status">Este corredor todavía no tiene su red publicada.</p>
      )}
      {detalle.status === 'error' && (
        <p role="alert">No pudimos leer la red del corredor. Probá de nuevo más tarde.</p>
      )}
      {detalle.status === 'ok' && (
        <div>
          <h3>{detalle.detalle.label ?? detalle.detalle.key}</h3>
          <p>{detalle.detalle.proposito ?? 'sin propósito declarado'}</p>
          <p>
            <strong>{etiquetaStatusCorredor(detalle.detalle.status)}</strong>
            {' · ' + etiquetaContinuidad(detalle.detalle.continuidad)}
            {detalle.detalle.rupturas.length > 0 && (
              <>
                {' — '}
                {detalle.detalle.rupturas.join('; ')}
              </>
            )}
          </p>

          <h4>Hitos vinculados (sin asignación distrital)</h4>
          {detalle.detalle.hitos.length === 0 ? (
            <p>Sin hitos vinculados todavía.</p>
          ) : (
            <ul>
              {detalle.detalle.hitos.map((h) => (
                <li key={h.key}>
                  <strong>{h.label ?? h.key}</strong>
                  {h.tipo !== null && ' (' + h.tipo + ')'}
                  {h.notas !== null && ' — ' + h.notas}
                </li>
              ))}
            </ul>
          )}

          <h4>Subnodos relacionados</h4>
          {detalle.detalle.subnodos.length === 0 ? (
            <p>Sin subnodos relacionados todavía.</p>
          ) : (
            <p>{detalle.detalle.subnodos.map((s) => s.label ?? s.key).join(' · ')}</p>
          )}

          <h4>Segmentos (por secuencia)</h4>
          {detalle.detalle.segmentos.length === 0 ? (
            <p>Sin segmentos declarados todavía.</p>
          ) : (
            <ul>
              {detalle.detalle.segmentos.map((s, i) => (
                <li key={(s.secuencia ?? i) + '-' + i}>
                  {(s.secuencia ?? i + 1) + '. '}
                  {(s.from?.key ?? 'origen sin dato') + ' → ' + (s.to?.key ?? 'destino sin dato')}
                  {' — ' + (s.modos.length > 0 ? s.modos.map(etiquetaModo).join(', ') : 'modos sin dato')}
                  {s.observaciones !== null && ' · ' + s.observaciones}
                  {s.fuente !== null && (
                    <>
                      {' · fuente: '}
                      <a href={enlaceWeb(s.fuente)}>{s.fuente}</a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default CorredoresPanel;
