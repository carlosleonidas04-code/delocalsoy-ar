/** «Mis reportes» de Mi cuenta (WP-2.9): de a 10, y al tocar uno, todo lo que pasó con él. */
import { useEffect, useState } from 'react';
import { crearClienteA1, type CategoriaNodo, type ReporteMio } from '../../lib/artefactoA1';
import { vocabulariosPorNodo } from '../../lib/categoriasReporte';
import { leerMisReportes } from '../../lib/cuentaEnPalabras';
import { nombreDepartamento } from '../../lib/departamentos';
import { ultimaJustificacion } from '../../lib/estadosReporteVecino';
import { fechaCorta } from '../../lib/fechas';
import { hashDeReporte } from '../../lib/lugarElegido';
import { useLectura } from '../../hooks/useLectura';
import { CategoriaVoz, EstadoReporteVoz } from '../artefactos/MisReportesVecino';
import { SeccionDeADiez } from '../datos/SeccionDeADiez';

type Vocabularios = Record<string, CategoriaNodo[] | null>;

const clientePublico = crearClienteA1({ transporte: (ruta, init) => fetch(ruta, init), token: () => null });

function UnReporte({ reporte, vocabularios }: { reporte: ReporteMio; vocabularios: Vocabularios | null }) {
  const ultima = ultimaJustificacion(reporte.transiciones);
  const lugar = nombreDepartamento(reporte.nodo_key);
  return (
    <details className="datos-sello">
      <summary>
        <strong>
          <CategoriaVoz
            codigo={reporte.categoria}
            vocabulario={vocabularios === null ? undefined : (vocabularios[reporte.nodo_key ?? ''] ?? null)}
          />
        </strong>
        <span>
          {fechaCorta(reporte.created_at) ?? 'sin fecha'}
          {lugar !== null && ` · ${lugar}`}
        </span>
        <EstadoReporteVoz estado={reporte.estado} />
        {ultima !== null && <span className="cuenta-ultimo">Último cambio: {ultima}</span>}
      </summary>
      <p>{reporte.descripcion}</p>
      {reporte.transiciones.length === 0 ? (
        <p className="datos-nota">Todavía no tuvo cambios.</p>
      ) : (
        <ol className="cuenta-historial">
          {reporte.transiciones.map((t, i) => (
            <li key={i}>
              <span>
                {fechaCorta(t.occurred_at) ?? 'sin fecha'} · Pasó a <EstadoReporteVoz estado={t.estado_nuevo} />
                {': '}
                {t.justificacion.trim() === '' ? 'sin explicación.' : t.justificacion}
              </span>
            </li>
          ))}
        </ol>
      )}
      {/* Un reporte descartado no es público: su historia no se puede seguir por el código. */}
      {reporte.estado !== 'descartado' && (
        <>
          <p className="datos-nota">Código: {reporte.id}</p>
          <p>
            <a className="datos-enlace" href={hashDeReporte(reporte.id)}>
              Ver cómo lo ven los demás
            </a>
          </p>
          <p>
            <a className="datos-enlace" href={`#/comprobar/codigo/${encodeURIComponent(reporte.id)}`}>
              Ver sus sellos
            </a>
          </p>
        </>
      )}
    </details>
  );
}

export function MisReportes({ cuenta, alVencerse }: { cuenta: string; alVencerse: () => void }) {
  const lectura = useLectura(leerMisReportes, cuenta);
  const [vocabularios, setVocabularios] = useState<Vocabularios | null>(null);
  const reportes = lectura.datos;

  // Cada departamento tiene sus categorías. La lista no espera: el nombre llega después.
  useEffect(() => {
    if (reportes === null || reportes.length === 0) return;
    let vivo = true;
    void vocabulariosPorNodo(clientePublico.categorias, reportes.map((r) => r.nodo_key)).then((v) => {
      if (vivo) setVocabularios(v);
    });
    return () => {
      vivo = false;
    };
  }, [reportes]);

  return (
    <SeccionDeADiez<ReporteMio>
      id="cuenta-reportes"
      titulo="Mis reportes"
      lectura={lectura}
      alVencerse={alVencerse}
      espera="Cargando tus reportes…"
      vacio="Todavía no reportaste nada."
      fila={(r) => ({ clave: r.id, contenido: <UnReporte reporte={r} vocabularios={vocabularios} /> })}
    >
      {reportes?.length === 0 && (
        <p>
          <a className="datos-enlace" href="#reportar">
            Reportar algo
          </a>
        </p>
      )}
    </SeccionDeADiez>
  );
}
