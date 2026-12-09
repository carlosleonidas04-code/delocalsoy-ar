import React, { useMemo, useState } from 'react';
import { AlertTriangle, ExternalLink, ShieldAlert } from 'lucide-react';
import {
  CORREDORES_RELACIONALES,
  RN150_AGUA_NEGRA,
  RN150_MINERIA,
  RN150_NODOS,
  RN150_REGLAS,
  RN150_TRAZA,
  RN150_TURISMO,
} from '../../data/labModulesCatalog';

interface LabCorredoresYRn150PanelProps {
  mode: 'corredores' | 'rn150';
  activeShortNode: 'capital' | 'caucete' | 'iglesia';
}

export const LabCorredoresYRn150Panel: React.FC<LabCorredoresYRn150PanelProps> = ({
  mode,
  activeShortNode,
}) => {
  const [corredorFilter, setCorredorFilter] = useState<
    'all' | 'capital' | 'caucete' | 'iglesia'
  >('all');

  const filteredCorredores = useMemo(() => {
    if (corredorFilter === 'all') return CORREDORES_RELACIONALES;
    return CORREDORES_RELACIONALES.filter((c) => c.nodoKey === corredorFilter);
  }, [corredorFilter]);

  if (mode === 'corredores') {
    return (
      <div className="space-y-4">
        <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
              NCAP-R4 · Grafo Relacional sin Trazas Vectoriales Inventadas
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
              Corredores Territoriales, Continuidad Modal y Rupturas Declaradas
            </h2>
            <p className="text-xs text-[#44403C] leading-relaxed">
              Cada corredor documenta secuencia de tramos, modos admisibles (walk/bike/bus/car) y
              rupturas físicas explícitas sin fabricar polilíneas GPS donde no existe cartografía
              vial auditada.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'capital', label: 'Capital' },
                { id: 'caucete', label: 'Caucete' },
                { id: 'iglesia', label: 'Iglesia' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCorredorFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  corredorFilter === f.id
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-[#FBF9F5] text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                }`}
              >
                {f.label}
                {f.id === activeShortNode ? ' · activo' : ''}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {filteredCorredores.map((cor) => (
            <article
              key={cor.key}
              className="bg-white border border-[#E7E2D8] rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase font-bold text-[#9A3412]">
                    Nodo {cor.nodoKey}
                  </span>
                  <span className="font-mono text-[11px] text-[#57534E]">
                    status: {cor.status} ·{' '}
                    <strong
                      className={cor.continuidad === 'ok' ? 'text-[#166534]' : 'text-[#991B1B]'}
                    >
                      continuidad: {cor.continuidad}
                    </strong>
                  </span>
                </div>

                <h3 className="font-editorial text-base font-semibold text-[#1C1917] leading-snug">
                  {cor.label}
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">{cor.proposito}</p>

                <div className="text-xs space-y-1">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    Hitos encadenados
                  </p>
                  <p className="font-medium text-[#1C1917]">{cor.hitos.join(' → ')}</p>
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                    Segmentos secuenciales ({cor.segmentos.length})
                  </p>
                  <ol className="space-y-2">
                    {cor.segmentos.map((seg) => (
                      <li
                        key={seg.secuencia}
                        className="p-2.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#1C1917]">
                            0{seg.secuencia}. {seg.desde} → {seg.hasta}
                          </span>
                          <span className="font-mono text-[10px] text-[#9A3412]">
                            {seg.modos.join(' / ')}
                          </span>
                        </div>
                        <p className="text-[#57534E]">{seg.nota}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {cor.rupturas.length > 0 && (
                <div className="p-3 rounded-lg bg-[#FEF3C7]/60 border border-[#D97706]/30 text-xs text-[#78350F] space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                    <span>Rupturas territoriales declaradas</span>
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {cor.rupturas.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
        <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
          Extensión Geográfica #691 · M-RN150 v0.1 · Separación Fase Oficial vs Evidencia
        </p>
        <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
          Corredor Norte RN 150 y Túnel de Agua Negra (Valle Fértil · Jáchal · Iglesia)
        </h2>
        <p className="text-xs text-[#44403C] leading-relaxed">{RN150_REGLAS.sinIngesta}</p>
        <div className="p-3 rounded-lg bg-[#FEF3C7]/60 border border-[#D97706]/30 text-xs text-[#78350F] flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#9A3412]" aria-hidden="true" />
          <span>{RN150_REGLAS.limiteRol}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {RN150_NODOS.map((nodo, i) => (
          <div
            key={nodo.key}
            className="bg-white border border-[#E7E2D8] rounded-xl p-4 flex items-center justify-between gap-2 text-xs"
          >
            <div>
              <span className="font-mono text-[10px] text-[#9A3412] font-semibold">
                0{i + 1}. Orden fijo
              </span>
              <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                {nodo.nombre}
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[#57534E]">
              {nodo.datos_ingestados === null ? 'null (sin ingesta)' : String(nodo.datos_ingestados)}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3.5 text-xs">
          <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
            Traza Declarada RN 150 (Sin IGN C6/MOP aún)
          </h3>
          <div className="p-3 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1">
            <p className="font-mono text-[11px] text-[#9A3412] font-semibold">
              San Juan: {RN150_TRAZA.km_san_juan}
            </p>
            <p className="text-[#44403C]">
              Traza total referida: {RN150_TRAZA.traza_total_descripcion}
            </p>
          </div>
          <ul className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
            {RN150_TRAZA.km_parciales.map((p) => (
              <li key={p.referencia} className="px-3 py-2 flex items-center justify-between gap-2">
                <span className="font-medium text-[#1C1917]">{p.referencia}</span>
                <span className="font-mono text-[11px] text-[#B45309] tabular-nums">km {p.km}</span>
              </li>
            ))}
          </ul>
          <p className="text-[#44403C] leading-relaxed">{RN150_TRAZA.ischigualasto_borde}</p>
          <a
            href={RN150_TRAZA.fuente_secundaria_enlace}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#9A3412] hover:underline"
          >
            <span>{RN150_TRAZA.fuente_secundaria_titulo}</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4 text-xs">
          <div className="border-b border-[#E7E2D8] pb-3 space-y-1">
            <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
              {RN150_AGUA_NEGRA.titulo}
            </h3>
            <p className="text-[#57534E]">{RN150_AGUA_NEGRA.cautela}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E7E2D8] space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#57534E] font-semibold">
                Campo 1 · Fase Oficial Declarada
              </span>
              <div className="font-editorial text-lg font-semibold text-[#1C1917]">
                {RN150_AGUA_NEGRA.fase_oficial}
              </div>
              <p className="font-mono text-[11px] text-[#9A3412]">
                {RN150_AGUA_NEGRA.condicionalidad}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300 space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#B45309] font-semibold">
                Campo 2 · Estado de Evidencia (Separado)
              </span>
              <div className="font-mono text-sm font-bold text-[#9A3412]">
                {RN150_AGUA_NEGRA.estado_evidencia}
              </div>
              <p className="text-[#78350F]">
                Última confirmación no construida:{' '}
                <strong>{RN150_AGUA_NEGRA.last_confirmed_not_built}</strong>
              </p>
            </div>
          </div>

          <blockquote className="p-3.5 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] space-y-1.5">
            <p className="italic text-[#1C1917]">{RN150_AGUA_NEGRA.formulacion_literal}</p>
            <a
              href={RN150_AGUA_NEGRA.fuente_enlace}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#9A3412] hover:underline"
            >
              <span>{RN150_AGUA_NEGRA.fuente_organismo}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </blockquote>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#1C1917]">{RN150_TURISMO.titulo}</span>
                <span className="font-mono text-[10px] text-[#57534E]">
                  capacidad: {RN150_TURISMO.capacidad}
                </span>
              </div>
              <p className="text-[#57534E]">{RN150_TURISMO.regla_capacidad}</p>
              <a
                href={RN150_TURISMO.enlace_unesco}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#9A3412] hover:underline"
              >
                <span>{RN150_TURISMO.sitio}</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>

            <div className="p-3.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] space-y-1.5">
              <span className="font-semibold text-[#1C1917]">{RN150_MINERIA.titulo}</span>
              <p className="font-mono text-[11px] text-[#57534E]">
                transito:{' '}
                {RN150_MINERIA.transito_ingestado === null
                  ? 'null'
                  : RN150_MINERIA.transito_ingestado}{' '}
                · estados_obra:{' '}
                {RN150_MINERIA.estados_obra === null ? 'null' : RN150_MINERIA.estados_obra}
              </p>
              <p className="text-[#57534E]">{RN150_MINERIA.regla}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
