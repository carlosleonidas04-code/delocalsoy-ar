/** «Reportes que seguís» de Mi cuenta (WP-3.4a, F-7): qué pasó con lo que la persona reportó, corroboró o contó. */
import { useEffect, useState } from 'react';
import { useLectura } from '../../hooks/useLectura';
import { OBSERVADO, anotarVisita, esNovedad, leerSeguidos, queHiciste, type ReporteSeguido } from '../../lib/confirmaciones';
import { fechaCorta } from '../../lib/fechas';
import { hashDeReporte } from '../../lib/lugarElegido';
import { EstadoReporteVoz } from '../artefactos/MisReportesVecino';
import { SeccionDeADiez } from '../datos/SeccionDeADiez';

export function UnSeguido({ reporte, visto }: { reporte: ReporteSeguido; visto: string | null }) {
  const { ultimo_cambio: ultimo } = reporte;
  const titulo = reporte.categoria ?? 'Sin categoría';
  return (
    <div className="cuenta-seguido">
      {/* Un reporte descartado no es público: no tiene página. */}
      {reporte.estado === 'descartado' ? (
        <strong>{titulo}</strong>
      ) : (
        <a className="datos-enlace" href={hashDeReporte(reporte.id)}>
          {titulo}
        </a>
      )}
      {esNovedad(reporte, visto) && <strong>Novedad</strong>}
      <span>
        <EstadoReporteVoz estado={reporte.estado} />
        {` · ${reporte.lugar.nombre}`}
      </span>
      {reporte.observado && <span>{OBSERVADO}</span>}
      <span>
        {ultimo === null
          ? 'Todavía no tuvo cambios.'
          : `Último cambio, ${fechaCorta(ultimo.en) ?? 'sin fecha'}: ${ultimo.justificacion.trim() === '' ? 'sin explicación.' : ultimo.justificacion}`}
      </span>
      <span className="datos-nota">{queHiciste(reporte.relacion)}</span>
    </div>
  );
}

export function ReportesQueSeguis({ cuenta, alVencerse }: { cuenta: string; alVencerse: () => void }) {
  const lectura = useLectura(leerSeguidos, cuenta);
  const [visto, setVisto] = useState<string | null>(null);
  const seguidos = lectura.datos;
  useEffect(() => {
    if (seguidos !== null) setVisto(anotarVisita(cuenta, seguidos));
  }, [cuenta, seguidos]);
  return (
    <SeccionDeADiez<ReporteSeguido>
      id="cuenta-seguidos"
      titulo="Reportes que seguís"
      lectura={lectura}
      alVencerse={alVencerse}
      espera="Cargando los reportes que seguís…"
      vacio="Todavía no seguís ningún reporte. Cuando reportes, corrobores o cuentes cómo está uno, lo vas a ver acá."
      fila={(r) => ({ clave: r.id, contenido: <UnSeguido reporte={r} visto={visto} /> })}
    />
  );
}
