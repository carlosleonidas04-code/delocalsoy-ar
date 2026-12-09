/**
 * DELocalSoy.AR — Tablero MED (issue #791): pantalla pública «Mediadores
 * comunitarios» del AMC (VIG-011). Montada en PortalPanel con selector de
 * nodo (D6). Sin PII: alias slug + aval comunitario visible; jamás nombre
 * ni contacto. El registro nace VACÍO (R15) y así se declara.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  etiquetaAval,
  normalizarMediadores,
  type Mediador,
} from '../lib/mediadores';

type NodoClave = 'capital' | 'caucete' | 'iglesia';
const NODOS: Array<{ key: NodoClave; nombre: string }> = [
  { key: 'capital', nombre: 'Capital' },
  { key: 'caucete', nombre: 'Caucete' },
  { key: 'iglesia', nombre: 'Valle de Iglesia' },
];

type Estado =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; items: Mediador[] };

export function MediadoresPanel() {
  const [nodo, setNodo] = useState<NodoClave>('iglesia');
  const [estado, setEstado] = useState<Estado>({ status: 'loading' });

  const cargar = useCallback(async (nodoKey: NodoClave) => {
    setEstado({ status: 'loading' });
    try {
      const res = await fetch('/api/mediadores?nodo=' + nodoKey);
      const cuerpo: unknown = await res.json().catch(() => null);
      setEstado({ status: 'ok', items: normalizarMediadores(cuerpo) });
    } catch {
      setEstado({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargar(nodo);
  }, [nodo, cargar]);

  return (
    <div className="mediadores-panel">
      <label htmlFor="mediadores-nodo">Nodo</label>
      <select
        id="mediadores-nodo"
        value={nodo}
        onChange={(e) => setNodo(e.target.value as NodoClave)}
        style={{ minHeight: '44px' }}
      >
        {NODOS.map((n) => (
          <option key={n.key} value={n.key}>{n.nombre}</option>
        ))}
      </select>

      {estado.status === 'loading' && <p role="status">Cargando mediadores…</p>}
      {estado.status === 'error' && (
        <p role="alert">No pudimos leer el registro de mediadores. Probá de nuevo más tarde.</p>
      )}
      {estado.status === 'ok' && estado.items.length === 0 && (
        <p role="status">
          Todavía no hay mediadores vigentes en este nodo: la asamblea aún no los
          ratificó. Es un vacío real, no un error (R15).
        </p>
      )}
      {estado.status === 'ok' && estado.items.length > 0 && (
        <ul>
          {estado.items.map((m) => (
            <li key={m.key}>
              <strong>{m.label ?? m.key}</strong>
              {' — ' + etiquetaAval(m.aval)}
              {m.nodo_key !== null && ' · nodo ' + m.nodo_key}
            </li>
          ))}
        </ul>
      )}
      <p>
        <small>
          Sin nombres ni contactos: la devolución al vecino va por el canal de
          origen con el mediador (Ley 25.326, ADR-027). El registro lo realiza
          la asamblea (solo admin).
        </small>
      </p>
    </div>
  );
}

export default MediadoresPanel;
