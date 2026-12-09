import React, { useMemo, useState } from 'react';
import { Lock, ShieldAlert, Sparkles } from 'lucide-react';
import {
  evaluarConsistenciaConfiguracion,
  MORFO_CONFIGURACIONES,
  MORFO_DIMENSIONES,
  MORFO_MATRIZ_CONSISTENCIA,
  MORFO_REGLAS,
  SignoConsistencia,
} from '../../data/labModulesCatalog';

export const LabMorfologicoZwickyPanel: React.FC = () => {
  const [selectedConfigId, setSelectedConfigId] = useState<string>('C0');
  const [customStates, setCustomStates] = useState<Record<string, string>>(
    () => ({ ...MORFO_CONFIGURACIONES[0].estados })
  );
  const [signFilter, setSignFilter] = useState<'all' | SignoConsistencia>('all');
  const [dimFilter, setDimFilter] = useState<string>('all');

  const activeConfig = useMemo(
    () => MORFO_CONFIGURACIONES.find((c) => c.id === selectedConfigId) || null,
    [selectedConfigId]
  );

  const consistencySummary = useMemo(
    () => evaluarConsistenciaConfiguracion(customStates),
    [customStates]
  );

  const filteredPairs = useMemo(() => {
    return MORFO_MATRIZ_CONSISTENCIA.filter((p) => {
      if (signFilter !== 'all' && p.signo !== signFilter) return false;
      if (dimFilter !== 'all' && p.a !== dimFilter && p.b !== dimFilter) return false;
      return true;
    });
  }, [signFilter, dimFilter]);

  const handleSelectSeedConfig = (configId: string) => {
    const found = MORFO_CONFIGURACIONES.find((c) => c.id === configId);
    if (!found) return;
    setSelectedConfigId(configId);
    setCustomStates({ ...found.estados });
  };

  const handleDimensionStateChange = (dimKey: string, stateKey: string) => {
    setSelectedConfigId('custom');
    setCustomStates((prev) => ({ ...prev, [dimKey]: stateKey }));
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
              MORF-R1..R3 · Campo Zwicky 2036 · Anti-Ranking Configuracional
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
              Mesa de Trabajo Morfológica: 12 Dimensiones × 66 Pares C(12,2)
            </h2>
            <p className="text-xs text-[#44403C] leading-relaxed">{MORFO_REGLAS.campo}</p>
          </div>

          <div className="grid grid-cols-3 gap-2 shrink-0 font-mono text-center">
            <div className="px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
              <div className="text-base font-bold text-[#15803D] tabular-nums">
                +{consistencySummary.refuerzos}
              </div>
              <div className="text-[10px] uppercase text-[#57534E]">Refuerzos</div>
            </div>
            <div className="px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
              <div className="text-base font-bold text-[#9A3412] tabular-nums">
                -{consistencySummary.tensiones}
              </div>
              <div className="text-[10px] uppercase text-[#57534E]">Tensiones</div>
            </div>
            <div className="px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
              <div className="text-base font-bold text-[#57534E] tabular-nums">
                {consistencySummary.neutros}
              </div>
              <div className="text-[10px] uppercase text-[#57534E]">Neutros (0)</div>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-[#FEF3C7]/60 border border-[#D97706]/30 text-xs text-[#78350F] flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#9A3412]" aria-hidden="true" />
          <div className="space-y-1">
            <p>{MORFO_REGLAS.antiRanking}</p>
            <p className="font-mono text-[11px]">{MORFO_REGLAS.cascada1944}</p>
          </div>
        </div>
      </div>

      {/* Configuraciones semilla C0..C5 */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#57534E] font-semibold">
            Configuraciones semilla C0..C5 (o combinación personalizada)
          </h3>
          {selectedConfigId === 'custom' && (
            <span className="text-[11px] font-mono text-[#9A3412] font-semibold">
              Trayectoria personalizada activa
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MORFO_CONFIGURACIONES.map((cfg) => {
            const isSelected = selectedConfigId === cfg.id;
            const isCascada = cfg.id === 'C4';
            return (
              <button
                key={cfg.id}
                type="button"
                onClick={() => handleSelectSeedConfig(cfg.id)}
                className={`text-left p-3.5 rounded-xl border transition-colors space-y-1.5 ${
                  isSelected
                    ? 'bg-[#F4F0E8] border-[#9A3412]'
                    : 'bg-white border-[#E7E2D8] hover:border-[#A8A29E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#1C1917]">
                    {cfg.id} · {cfg.nombre}
                  </span>
                  <span
                    className={`text-[10px] font-mono uppercase font-semibold ${
                      cfg.episteme === 'evidenciado'
                        ? 'text-[#166534]'
                        : isCascada
                        ? 'text-[#991B1B]'
                        : 'text-[#57534E]'
                    }`}
                  >
                    {cfg.episteme}
                  </span>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">{cfg.descripcion}</p>
              </button>
            );
          })}
        </div>
      </div>

      {activeConfig && (
        <div className="p-3.5 rounded-xl bg-white border border-[#E7E2D8] text-xs text-[#44403C]">
          <strong className="text-[#1C1917]">
            Lectura de configuración {activeConfig.id} ({activeConfig.nombre}):
          </strong>{' '}
          {activeConfig.descripcion}
        </div>
      )}

      {/* Selector 12 dimensiones */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-mono uppercase tracking-wider text-[#57534E] font-semibold">
          Selector morfológico de 12 dimensiones (D1..D10 base + D11/D12 nutrientes)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {MORFO_DIMENSIONES.map((dim) => {
            const currentKey = customStates[dim.key];
            const isNutriente = dim.tipo === 'nutriente';
            return (
              <div
                key={dim.key}
                className={`rounded-xl border p-3.5 space-y-2.5 ${
                  isNutriente
                    ? 'bg-[#FFFDF9] border-[#9A3412]/40'
                    : 'bg-white border-[#E7E2D8]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#9A3412]">{dim.key}</span>{' '}
                    <span className="text-xs font-semibold text-[#1C1917]">{dim.nombre}</span>
                  </div>
                  {isNutriente && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#9A3412] font-semibold shrink-0">
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      <span>Nutre {dim.nutre.join(',')}</span>
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  {dim.estados.map((est) => {
                    const disabled = est.configurable === false;
                    const checked = currentKey === est.key;
                    return (
                      <button
                        key={est.key}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleDimensionStateChange(dim.key, est.key)}
                        className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs transition-colors flex items-start justify-between gap-2 ${
                          disabled
                            ? 'bg-[#F5F5F4] border-dashed border-[#D6D3D1] text-[#57534E] cursor-not-allowed'
                            : checked
                            ? 'bg-[#1C1917] text-white border-[#1C1917]'
                            : 'bg-[#FBF9F5] text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                        }`}
                      >
                        <span className="leading-snug flex items-start gap-1.5">
                          {disabled && (
                            <Lock className="w-3 h-3 mt-0.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>{est.etiqueta}</span>
                        </span>
                        <span
                          className={`text-[10px] font-mono uppercase shrink-0 ${
                            checked ? 'text-[#FDBA74]' : 'text-[#57534E]'
                          }`}
                        >
                          {est.episteme === 'vacio_declarado' ? 'vacío' : est.episteme}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 66-Pair Cross-Consistency Matrix Explorer */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#E7E2D8] pb-3.5">
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
              Matriz de Consistencia Cruzada C(12,2) = {MORFO_MATRIZ_CONSISTENCIA.length} Pares
            </h3>
            <p className="text-xs text-[#57534E]">
              Auditoría par-a-par de refuerzos (+), tensiones (-) y neutralidades (0).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'all', label: `Todos (${MORFO_MATRIZ_CONSISTENCIA.length})` },
                { key: '+', label: `Refuerzos + (${consistencySummary.refuerzos})` },
                { key: '-', label: `Tensiones - (${consistencySummary.tensiones})` },
                { key: '0', label: `Neutros 0 (${consistencySummary.neutros})` },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setSignFilter(item.key)}
                className={`px-2.5 py-1.5 rounded border text-xs font-mono transition-colors ${
                  signFilter === item.key
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-[#FBF9F5] text-[#44403C] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                }`}
              >
                {item.label}
              </button>
            ))}

            <select
              aria-label="Filtrar pares por dimensión"
              value={dimFilter}
              onChange={(e) => setDimFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded border border-[#E7E2D8] bg-white text-xs font-mono text-[#1C1917]"
            >
              <option value="all">Todas D1..D12</option>
              {MORFO_DIMENSIONES.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.key} · {d.nombre.slice(0, 26)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
          {filteredPairs.map((par) => (
            <div
              key={`${par.a}-${par.b}`}
              className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] flex items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-mono">
                  <span className="font-bold text-[#1C1917]">
                    {par.a} × {par.b}
                  </span>
                  <span
                    className={`font-semibold ${
                      par.signo === '+'
                        ? 'text-[#166534]'
                        : par.signo === '-'
                        ? 'text-[#991B1B]'
                        : 'text-[#57534E]'
                    }`}
                  >
                    {par.signo === '+' ? 'Refuerzo +' : par.signo === '-' ? 'Tensión -' : 'Neutro 0'}
                  </span>
                  <span className="text-[10px] text-[#57534E]">{par.episteme}</span>
                </div>
                <p className="text-[#44403C] leading-snug">{par.resumen}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
