/**
 * DELocalSoy.AR — Tablero PPS (issue #792): pantalla pública «Proyectos de
 * práctica supervisada (PPS)» del OBJE-CAMPUS (RFC-009). Montada en
 * PortalPanel con filtro de estado declarado. Orden cronológico por alta
 * (anti-ranking R5): estados, jamás puntajes. Sin convenio = 'sin
 * instrumento' honesto (null ≠ 0, R15). El alta y la transición de estado
 * (solo admin) quedan sin pantalla por diseño.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  etiquetaConvenio,
  etiquetaEstado,
  normalizarProyectosPps,
  type PpsPagina,
} from '../lib/pps';

const ESTADOS: Array<{ valor: string; nombre: string }> = [
  { valor: '', nombre: 'Todos los estados' },
  { valor: 'propuesto', nombre: 'Propuesto' },
  { valor: 'en_curso', nombre: 'En curso' },
  { valor: 'finalizado', nombre: 'Finalizado' },
  { valor: 'suspendido', nombre: 'Suspendido' },
];

type Estado =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; pagina: PpsPagina };

export function PpsPanel() {
  const [filtroEstado, setFiltroEstado] = useState('');
  const [estado, setEstado] = useState<Estado>({ status: 'loading' });

  const cargar = useCallback(async (valorEstado: string) => {
    setEstado({ status: 'loading' });
    try {
      const query = valorEstado === '' ? '' : '?estado=' + encodeURIComponent(valorEstado);
      const res = await fetch('/api/pps' + query);
      const cuerpo: unknown = await res.json().catch(() => null);
      setEstado({ status: 'ok', pagina: normalizarProyectosPps(cuerpo) });
    } catch {
      setEstado({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargar(filtroEstado);
  }, [filtroEstado, cargar]);

  return (
    <div className="pps-panel">
      <label htmlFor="pps-estado">Estado del proyecto</label>
      <select
        id="pps-estado"
        value={filtroEstado}
        onChange={(e) => setFiltroEstado(e.target.value)}
        style={{ minHeight: '44px' }}
      >
        {ESTADOS.map((e) => (
          <option key={e.valor} value={e.valor}>{e.nombre}</option>
        ))}
      </select>

      {estado.status === 'loading' && <p role="status">Cargando proyectos de práctica…</p>}
      {estado.status === 'error' && (
        <p role="alert">No pudimos leer los proyectos de práctica. Probá de nuevo más tarde.</p>
      )}
      {estado.status === 'ok' && estado.pagina.items.length === 0 && (
        <p role="status">
          Todavía no hay proyectos declarados con este filtro: es un vacío real,
          no un error (R15).
        </p>
      )}
      {estado.status === 'ok' && estado.pagina.items.length > 0 && (
        <ul>
          {estado.pagina.items.map((p) => (
            <li key={p.id}>
              <strong>{p.titulo}</strong>
              {' — ' + etiquetaEstado(p.estado)}
              {p.descripcion !== null && <>{' · '}{p.descripcion}</>}
              {' · '}{p.institucion.nombre} ({p.institucion.rol})
              {' · '}{etiquetaConvenio(p.convenio_id)}
              {' · horas declaradas: '}
              {p.horas_declaradas !== null ? p.horas_declaradas : 'sin dato'}
              {p.referencia_corpus !== null && <>{' · corpus: '}{p.referencia_corpus}</>}
            </li>
          ))}
        </ul>
      )}
      {estado.status === 'ok' && estado.pagina.orden !== '' && (
        <p>
          <small>Orden del listado: {estado.pagina.orden}</small>
        </p>
      )}
      <p>
        <small>
          Los proyectos los declara la curaduría institucional (solo admin) y
          sus transiciones de estado siguen la matriz declarada: estados,
          jamás puntajes (R5/ADR-036). Un proyecto sin convenio se declara
          «sin instrumento», nunca como cero (R15).
        </small>
      </p>
    </div>
  );
}

export default PpsPanel;
