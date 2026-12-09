import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, RefreshCw } from 'lucide-react';
import {
  ESTACIONES_CONSOLA,
  LENTES_COGNITIVAS,
  ONCE_ESLABONES_CADENA,
  REPO_SCREENS_MAP,
} from '../../data/labModulesCatalog';

export interface RepoRoutesAuditPayload {
  auditedAt: string;
  apiRoutesCount: number;
  apiRouteFiles: string[];
  webComponentEntriesCount: number;
  webLabEntriesCount: number;
  regla: string;
}

type InspectionVerdict = 'pendiente' | 'aprobada' | 'ajustar_token' | 'iterar_layout';

interface LabEstacionesPanelProps {
  mode: 'estaciones';
}

interface LabRepoAuditPanelProps {
  mode: 'rutas-repo';
  auditLoading: boolean;
  auditError: string | null;
  auditData: RepoRoutesAuditPayload | null;
  onRefreshAudit: () => void;
  onJumpHash: (hash: string) => void;
}

export const LabEstacionesYRepoPanel: React.FC<
  LabEstacionesPanelProps | LabRepoAuditPanelProps
> = (props) => {
  const [activeLens, setActiveLens] = useState<string>('all');
  const [activeStationIdx, setActiveStationIdx] = useState<number>(0);
  const [stationVerdicts, setStationVerdicts] = useState<Record<number, InspectionVerdict>>({
    0: 'aprobada',
    1: 'aprobada',
    2: 'pendiente',
    3: 'pendiente',
    4: 'pendiente',
  });
  const [copiedReport, setCopiedReport] = useState(false);
  const [showAllApiFiles, setShowAllApiFiles] = useState(false);

  const visibleStations = useMemo(() => {
    if (activeLens === 'all') return ESTACIONES_CONSOLA;
    return ESTACIONES_CONSOLA.filter((st) => st.lens === activeLens || st.lens === 'all');
  }, [activeLens]);

  const currentStation =
    ESTACIONES_CONSOLA.find((s) => s.index === activeStationIdx) || ESTACIONES_CONSOLA[0];

  const handleCopyStationReport = () => {
    const lines = [
      'DELocalSoy.AR · Informe de Inspección 5 Estaciones',
      `Lente activa: ${activeLens}`,
      ...ESTACIONES_CONSOLA.map(
        (st) => `${st.code} (${st.title}): ${stationVerdicts[st.index] || 'pendiente'}`
      ),
    ].join('\n');
    navigator.clipboard?.writeText(lines);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  if (props.mode === 'estaciones') {
    return (
      <div className="space-y-5">
        <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-[#E7E2D8] pb-3.5">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                Consola de Inspección Sistémica · 4 Lentes Cognitivas
              </p>
              <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                5 Estaciones de Auditoría &amp; Flujo Vertical de 11 Eslabones
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCopyStationReport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs font-semibold text-[#1C1917] hover:bg-[#F4F0E8] shrink-0"
            >
              {copiedReport ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#166534]" aria-hidden="true" />
                  <span>Informe copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                  <span>Copiar informe de inspección</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {LENTES_COGNITIVAS.map((lens) => (
              <button
                key={lens.key}
                type="button"
                onClick={() => setActiveLens(lens.key)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                  activeLens === lens.key
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-[#FBF9F5] text-[#44403C] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                }`}
              >
                {lens.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-2">
              {visibleStations.map((st) => {
                const isActive = st.index === currentStation.index;
                const verdict = stationVerdicts[st.index] || 'pendiente';
                return (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => setActiveStationIdx(st.index)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start justify-between gap-2 ${
                      isActive
                        ? 'bg-[#F4F0E8] border-[#9A3412]'
                        : 'bg-[#FBF9F5] border-[#E7E2D8] hover:bg-[#F4F0E8]/60'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-mono text-[10px] font-bold text-[#9A3412]">
                        {st.code}
                      </div>
                      <div className="text-xs font-semibold text-[#1C1917]">{st.title}</div>
                    </div>
                    <span className="font-mono text-[10px] text-[#57534E] shrink-0">
                      {verdict}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 p-4 rounded-xl border border-[#E7E2D8] bg-[#FBF9F5] space-y-4">
              <div className="space-y-1">
                <span className="font-mono text-[11px] font-bold text-[#9A3412]">
                  {currentStation.code}
                </span>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                  {currentStation.title}
                </h3>
                <p className="text-xs text-[#44403C] leading-relaxed">
                  {currentStation.whatToInspect}
                </p>
                <p className="font-mono text-[11px] text-[#57534E] pt-1">
                  Referencia modelo base: {currentStation.baseModelLink}
                </p>
              </div>

              <div className="space-y-2 border-t border-[#E7E2D8] pt-3">
                <p className="font-mono text-[10px] uppercase text-[#57534E]">
                  Veredicto de inspección actual
                </p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'aprobada', label: 'Aprobada' },
                      { id: 'ajustar_token', label: 'Ajustar token / contraste' },
                      { id: 'iterar_layout', label: 'Iterar layout' },
                      { id: 'pendiente', label: 'Pendiente' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setStationVerdicts((prev) => ({
                          ...prev,
                          [currentStation.index]: opt.id,
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                        stationVerdicts[currentStation.index] === opt.id
                          ? 'bg-[#1C1917] text-white border-[#1C1917]'
                          : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
          <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
            Cadena E2E de 11 Eslabones (Flujo Vertical sin Arreglos Silenciosos R5)
          </h3>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {ONCE_ESLABONES_CADENA.map((eslabon) => (
              <li
                key={eslabon}
                className="p-2.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-[#44403C]"
              >
                {eslabon}
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E7E2D8] pb-3.5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
              Auditoría Viva del Repositorio + Hash Router Integral
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
              Pantallas Recuperadas, Módulos Lab y Rutas del Monorepo
            </h2>
          </div>
          <button
            type="button"
            onClick={props.onRefreshAudit}
            disabled={props.auditLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs font-semibold text-[#1C1917] hover:bg-[#F4F0E8] disabled:opacity-60 shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#9A3412] ${props.auditLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Auditar árbol del repo ahora</span>
          </button>
        </div>

        {props.auditError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-[#FEE2E2]/70 border border-[#991B1B]/30 text-xs text-[#7F1D1D]"
          >
            {props.auditError}
          </div>
        )}

        {props.auditData && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-center">
              <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
                <div className="text-xl font-bold text-[#1C1917] tabular-nums">
                  {props.auditData.apiRoutesCount}
                </div>
                <div className="text-[10px] uppercase text-[#57534E]">
                  Módulos API (apps/api/src/routes)
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
                <div className="text-xl font-bold text-[#1C1917] tabular-nums">
                  {props.auditData.webComponentEntriesCount}
                </div>
                <div className="text-[10px] uppercase text-[#57534E]">
                  Superficies web (apps/web/src/components)
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
                <div className="text-xl font-bold text-[#1C1917] tabular-nums">
                  {props.auditData.webLabEntriesCount}
                </div>
                <div className="text-[10px] uppercase text-[#57534E]">
                  Módulos Lab originales (apps/web/src/lab)
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#F4F0E8]/60 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#1C1917]">{props.auditData.regla}</span>
                <button
                  type="button"
                  onClick={() => setShowAllApiFiles((v) => !v)}
                  className="font-mono text-[11px] text-[#9A3412] underline shrink-0"
                >
                  {showAllApiFiles
                    ? 'Ocultar lista de archivos API'
                    : `Ver ${props.auditData.apiRoutesCount} archivos API`}
                </button>
              </div>
              {showAllApiFiles && (
                <p className="font-mono text-[11px] text-[#1C1917] leading-relaxed pt-1">
                  {props.auditData.apiRouteFiles.join(' · ')}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="overflow-x-auto border border-[#E7E2D8] rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F4F0E8] text-[#1C1917] font-mono text-[11px] uppercase">
              <tr>
                <th className="p-3 border-b border-[#E7E2D8]">Superficie del Monorepo</th>
                <th className="p-3 border-b border-[#E7E2D8]">Rutas API / Fuente</th>
                <th className="p-3 border-b border-[#E7E2D8]">Estado</th>
                <th className="p-3 border-b border-[#E7E2D8]">Acceso directo SPA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2D8]">
              {REPO_SCREENS_MAP.map((entry) => (
                <tr key={entry.moduloRepo} className="bg-white hover:bg-[#FBF9F5]">
                  <td className="p-3 space-y-0.5">
                    <div className="font-semibold text-[#1C1917]">{entry.moduloRepo}</div>
                    <div className="font-mono text-[11px] text-[#57534E]">
                      {entry.superficieOriginal}
                    </div>
                  </td>
                  <td className="p-3 font-mono text-[11px] text-[#44403C]">
                    {entry.rutasApiMonorepo.join(' · ')}
                  </td>
                  <td className="p-3 font-mono text-[11px] text-[#1C1917]">
                    {entry.estadoRecuperacion}
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => props.onJumpHash(entry.hashDestinoSpa)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs font-semibold text-[#9A3412] hover:bg-[#FFF7ED] whitespace-nowrap"
                    >
                      <span>{entry.etiquetaDestino}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
