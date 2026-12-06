import React from 'react';
import { CLUSTERES_TRANSVERSALES, ClusterTransversal } from './distritosCapitalData';
import { Layers, CheckCircle, AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';

interface ClusteresTransversalesPanelProps {
  clusterActivoId: string | null;
  onSeleccionarCluster: (id: string | null) => void;
  onFiltrarDistrito: (distritoId: 'concepcion' | 'trinidad' | 'capital-centro' | 'desamparados') => void;
}

export const ClusteresTransversalesPanel: React.FC<ClusteresTransversalesPanelProps> = ({
  clusterActivoId,
  onSeleccionarCluster,
  onFiltrarDistrito,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-800" />
            <h3 className="text-lg font-bold text-stone-900 tracking-tight">
              6 Clústeres Temáticos Transversales
            </h3>
          </div>
          <p className="text-xs text-stone-600 mt-0.5">
            Tramas culturales, deportivas y sísmicas que intersecan y desbordan los límites de los 4 distritos históricos.
          </p>
        </div>

        {clusterActivoId && (
          <button
            onClick={() => onSeleccionarCluster(null)}
            className="text-xs font-mono font-medium text-amber-800 hover:text-amber-950 underline self-start sm:self-auto"
          >
            ✕ Limpiar filtro transversal
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CLUSTERES_TRANSVERSALES.map((cluster) => {
          const estaActivo = clusterActivoId === cluster.id;
          return (
            <div
              key={cluster.id}
              onClick={() => onSeleccionarCluster(estaActivo ? null : cluster.id)}
              className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-3 ${
                estaActivo
                  ? 'bg-amber-50/70 border-amber-500 shadow-sm ring-1 ring-amber-500'
                  : 'bg-white border-stone-200 hover:border-stone-300 hover:shadow-xs'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200">
                    CLÚSTER {cluster.numero}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                    cluster.estadoEpistemico === 'validado'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-amber-50 text-amber-800 border-amber-300'
                  }`}>
                    {cluster.estadoEpistemico === 'validado' ? '✓ Validado' : '◐ Debate / Pendiente'}
                  </span>
                </div>

                <h4 className="font-extrabold text-sm text-stone-900 leading-snug">
                  {cluster.titulo}
                </h4>
                <p className="text-xs text-amber-900/90 font-medium">
                  {cluster.subtitulo}
                </p>
                <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">
                  {cluster.resumenNarrativo}
                </p>
              </div>

              {/* Distritos Asociados (Badges interactivos transversales) */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Cruza:
                  </span>
                  {cluster.distritosAsociados.map((distId) => (
                    <button
                      key={distId}
                      onClick={(e) => {
                        e.stopPropagation();
                        onFiltrarDistrito(distId);
                      }}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 font-medium transition-colors"
                    >
                      {distId === 'capital-centro' ? 'Centro' : distId.charAt(0).toUpperCase() + distId.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Salvaguarda epistémica explícita */}
                <p className="text-[10px] text-stone-500 italic leading-snug">
                  {cluster.salvaguardaEpistemica}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
