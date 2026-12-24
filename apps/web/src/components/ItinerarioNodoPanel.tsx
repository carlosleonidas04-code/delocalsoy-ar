import { useLectura, type Lectura } from '../hooks/useLectura';
import { crearClienteA1, type ObservatorioNodo } from '../lib/artefactoA1';

/** Cliente de lectura pública, sin sesión. */
const cliente = crearClienteA1({
  transporte: (ruta, init) => fetch(ruta, init as RequestInit | undefined),
  token: () => null,
});

const leerObservatorio = (clave: string) => cliente.observatorio(clave);
const contarReportes = (clave: string) => cliente.reportesPublicos(clave).then((r) => ({
    todos: r.length,
    ejemplos: r.filter((x) => x.is_synthetic).length,
  }));
const contarFichas = (clave: string) => cliente.fichas({ nodo: clave }).then((f) => ({ todos: f.length, ejemplos: 0 }));

interface Conteo {
  todos: number;
  ejemplos: number;
}
const cuantos = (l: Lectura<Conteo>): string => {
  if (l.estado === 'cargando') return 'Cargando…';
  if (l.estado === 'falla') return 'No pudimos traer la información.';
  const { todos, ejemplos } = l.datos;
  if (todos === 0) return 'Sin dato';
  return ejemplos === 0 ? String(todos) : `${todos} (${ejemplos} de demostración)`;
};

function Indicadores({ lectura }: { lectura: Lectura<ObservatorioNodo> }) {
  if (lectura.estado === 'cargando') return <p>Cargando…</p>;
  if (lectura.estado === 'falla') return <p>No pudimos traer la información.</p>;
  const { snapshots, nota, fecha_corte } = lectura.datos.kpis;
  if (snapshots.length === 0) return <p>Sin dato todavía.</p>;
  return (
    <>
      <p>{nota}</p>
      <ul>
        {snapshots.map((s) => (
          <li key={s.kpi_key}>
            <code>{s.kpi_key}</code>: {s.valor ?? 'sin dato'} · {s.computed_at || 'sin fecha'}
            {Object.keys(s.detalles).length > 0 && <> · {JSON.stringify(s.detalles)}</>}
          </li>
        ))}
      </ul>
      <p>
        Fecha de corte: {fecha_corte ?? 'sin dato'}. Regla: {lectura.datos.regla}. Familias sin fuente cargada:{' '}
        {lectura.datos.familias_sin_fuente_ingestada.length}.
      </p>
    </>
  );
}

/**
 * «Recorrido del lugar» (IT-R5 #614; ficha §7, hasta que exista el expediente
 * de la Ola 3): cuántos reportes y fichas hay en el departamento. Los
 * indicadores, con sus claves del contrato, van en «Detalle para quien audita».
 */
export function ItinerarioNodoPanel({ nodoKey, nombre }: { nodoKey: string; nombre: string }) {
  const observatorio = useLectura(leerObservatorio, nodoKey);
  const reportes = useLectura(contarReportes, nodoKey);
  const fichas = useLectura(contarFichas, nodoKey);

  return (
    <section id="itinerario-nodo" className="card">
      <h2>Recorrido del lugar</h2>
      <p className="mapa-nota">Lo que se publicó de {nombre}. Leerlo no pide cuenta.</p>
      <ul>
        <li>Reportes de la comunidad: {cuantos(reportes)}</li>
        <li>Fichas de valoración: {cuantos(fichas)}</li>
      </ul>
      <details className="mapa-audita">
        <summary>Detalle para quien audita</summary>
        <Indicadores lectura={observatorio} />
      </details>
    </section>
  );
}
