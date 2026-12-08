import React, { useMemo, useState } from 'react';
import {
  GitBranch,
  Layers,
  Route as RouteIcon,
  FileWarning,
  HeartPulse,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Lock,
  Mountain,
  Briefcase,
  GraduationCap,
  BarChart3,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import {
  BI_ANALITICA_REGLAS,
  CICLO_IV_EJES,
  CICLO_IV_REGLAS,
  MORFO_REGLAS,
  MORFO_DIMENSIONES,
  MORFO_MATRIZ_CONSISTENCIA,
  MORFO_CONFIGURACIONES,
  OPORTUNIDADES_ETIQUETAS_ESTADO,
  OPORTUNIDADES_REGLAS,
  OPORTUNIDADES_SECUENCIA_CICLO,
  OPORTUNIDADES_TIPOS,
  OPORTUNIDADES_TRANSICIONES,
  RN150_AGUA_NEGRA,
  RN150_MINERIA,
  RN150_NODOS,
  RN150_REGLAS,
  RN150_TRAZA,
  RN150_TURISMO,
  evaluarConsistenciaConfiguracion,
  CORREDORES_RELACIONALES,
  PEDIDOS_DPV_IGLESIA,
  SALUD_INDICADORES_HONESTOS,
  SignoConsistencia,
} from '../../data/labModulesCatalog';

type MorfoTabKey = 'morfologico' | 'corredores' | 'rn150' | 'dpv-salud' | 'oportunidades-bi';

interface LabMorfologicoYTerritorioModuleProps {
  activeNodeId: NodoId;
}

function mapNodoIdToShortKey(nodoId: NodoId): 'capital' | 'caucete' | 'iglesia' {
  if (nodoId === 'nodo-caucete-este') return 'caucete';
  if (nodoId === 'nodo-valle-de-iglesia') return 'iglesia';
  return 'capital';
}

export const LabMorfologicoYTerritorioModule: React.FC<
  LabMorfologicoYTerritorioModuleProps
> = ({ activeNodeId }) => {
  const [subTab, setSubTab] = useState<MorfoTabKey>('morfologico');
  const [selectedConfigId, setSelectedConfigId] = useState<string>('C0');
  const [customStates, setCustomStates] = useState<Record<string, string>>(
    () => ({ ...MORFO_CONFIGURACIONES[0].estados })
  );
  const [signFilter, setSignFilter] = useState<'all' | SignoConsistencia>('all');
  const [dimFilter, setDimFilter] = useState<string>('all');
  const [corredorFilter, setCorredorFilter] = useState<'all' | 'capital' | 'caucete' | 'iglesia'>(
    'all'
  );
  const [selectedOppStage, setSelectedOppStage] = useState<string>('detected');
  const [selectedOppType, setSelectedOppType] = useState<string>('productive_capacity');
  const [oppProbeStatus, setOppProbeStatus] = useState<{
    loading: boolean;
    code: number | null;
    detail: string;
  } | null>(null);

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

  const activeShortNode = mapNodoIdToShortKey(activeNodeId);

  const filteredCorredores = useMemo(() => {
    if (corredorFilter === 'all') return CORREDORES_RELACIONALES;
    return CORREDORES_RELACIONALES.filter((c) => c.nodoKey === corredorFilter);
  }, [corredorFilter]);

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

  const handleProbeOportunidades = async () => {
    setOppProbeStatus({ loading: true, code: null, detail: 'Consultando GET /api/oportunidades...' });
    try {
      const res = await fetch('/api/oportunidades', {
        headers: { Accept: 'application/json' },
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setOppProbeStatus({
          loading: false,
          code: res.status,
          detail:
            'El proxy local no expone JSON en /api/oportunidades (SPA fallback HTML); se muestra únicamente la matriz canónica NCAP-R6 verificada sin datos simulados.',
        });
        return;
      }
      const data = await res.json();
      const count = Array.isArray(data?.items)
        ? data.items.length
        : Array.isArray(data)
        ? data.length
        : 0;
      setOppProbeStatus({
        loading: false,
        code: res.status,
        detail: res.ok
          ? `HTTP ${res.status}: ${count} oportunidad(es) reales recibidas desde API.`
          : `HTTP ${res.status}: servicio no disponible (${data?.error || 'error de API'}). Sin arreglo silencioso (R5).`,
      });
    } catch {
      setOppProbeStatus({
        loading: false,
        code: 0,
        detail: 'Error de red consultando /api/oportunidades; sin catálogo inventado en cliente (R15).',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-selector de disciplina */}
      <div
        className="flex flex-wrap items-center gap-2 border-b border-[#E7E2D8] pb-4"
        role="tablist"
        aria-label="Módulos morfológicos, corredores viales y tablero DPV/Salud"
      >
        {[
          {
            id: 'morfologico' as MorfoTabKey,
            label: 'Matriz Morfológica Zwicky (12 × 66 pares)',
            icon: Layers,
          },
          {
            id: 'corredores' as MorfoTabKey,
            label: 'Corredores Relacionales (NCAP-R4)',
            icon: RouteIcon,
          },
          {
            id: 'rn150' as MorfoTabKey,
            label: 'Corredor Norte RN 150 (#691)',
            icon: Mountain,
          },
          {
            id: 'dpv-salud' as MorfoTabKey,
            label: 'Pedidos DPV (Iglesia 0/15) & Salud REFES',
            icon: HeartPulse,
          },
          {
            id: 'oportunidades-bi' as MorfoTabKey,
            label: 'Banco Oportunidades, Ciclo IV & BI',
            icon: Briefcase,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[38px] ${
                active
                  ? 'bg-[#1C1917] text-white border-[#1C1917]'
                  : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. ZWICKY MORPHOLOGICAL MATRIX */}
      {subTab === 'morfologico' && (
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

          {/* Seed Future Selector C0..C5 */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#57534E] font-semibold">
                Configuraciones semilla C0..C5 (o combinación personalizada)
              </h3>
              {selectedConfigId === 'custom' && (
                <span className="text-[11px] font-mono px-2 py-0.5 border border-[#9A3412] text-[#9A3412] bg-[#FFF7ED] rounded">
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
                        className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border ${
                          cfg.episteme === 'evidenciado'
                            ? 'bg-[#DCFCE7] text-[#166534] border-[#166534]/30'
                            : isCascada
                            ? 'bg-[#FEE2E2] text-[#991B1B] border-[#991B1B]/30'
                            : 'bg-[#F4F0E8] text-[#57534E] border-[#E7E2D8]'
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

          {/* 12 Dimension Configurator Grid */}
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
                        <span className="font-mono text-xs font-bold text-[#9A3412]">
                          {dim.key}
                        </span>{' '}
                        <span className="text-xs font-semibold text-[#1C1917]">{dim.nombre}</span>
                      </div>
                      {isNutriente && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F4F0E8] border border-[#9A3412]/30 text-[#9A3412] shrink-0">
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
                                ? 'bg-[#F5F5F4] border-dashed border-[#D6D3D1] text-[#78716C] cursor-not-allowed'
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
                              className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded shrink-0 ${
                                checked
                                  ? 'bg-white/15 text-white'
                                  : est.episteme === 'evidenciado'
                                  ? 'bg-[#DCFCE7] text-[#166534]'
                                  : est.episteme === 'vacio_declarado'
                                  ? 'bg-[#E7E5E4] text-[#57534E]'
                                  : 'bg-white border border-[#E7E2D8] text-[#57534E]'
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
                        className={`px-1.5 py-0.5 rounded text-[10px] border ${
                          par.signo === '+'
                            ? 'bg-[#DCFCE7] text-[#166534] border-[#166534]/30'
                            : par.signo === '-'
                            ? 'bg-[#FEE2E2] text-[#991B1B] border-[#991B1B]/30'
                            : 'bg-white text-[#57534E] border-[#E7E2D8]'
                        }`}
                      >
                        {par.signo === '+' ? 'Refuerzo +' : par.signo === '-' ? 'Tensión -' : 'Neutro 0'}
                      </span>
                      <span className="text-[10px] text-[#78716C]">{par.episteme}</span>
                    </div>
                    <p className="text-[#44403C] leading-snug">{par.resumen}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. CORREDORES RELACIONALES NCAP-R4 */}
      {subTab === 'corredores' && (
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
                Cada corredor documenta secuencia de tramos, modos admisibles (walk/bike/bus/car)
                y rupturas físicas explícitas sin fabricar polilíneas GPS donde no existe cartografía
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
                    <div className="flex items-center gap-1.5 font-mono text-[10px]">
                      <span className="px-2 py-0.5 rounded border border-[#E7E2D8] bg-[#F4F0E8] text-[#1C1917]">
                        status: {cor.status}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border ${
                          cor.continuidad === 'ok'
                            ? 'bg-[#DCFCE7] text-[#166534] border-[#166534]/30'
                            : 'bg-[#FEE2E2] text-[#991B1B] border-[#991B1B]/30'
                        }`}
                      >
                        continuidad: {cor.continuidad}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-editorial text-base font-semibold text-[#1C1917] leading-snug">
                    {cor.label}
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed">{cor.proposito}</p>

                  <div className="text-xs space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
                      Hitos encadenados
                    </p>
                    <p className="font-medium text-[#1C1917]">{cor.hitos.join(' → ')}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#78716C]">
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
      )}

      {/* 3. PEDIDOS DPV IGLESIA (0 DE 15) & SALUD URBANA REFES/DEIS */}
      {subTab === 'dpv-salud' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
          {/* Pedidos DPV VIG-012 */}
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E7E2D8] pb-3.5">
              <div className="space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                  VIG-012 · Honradez R15 en Gestión Vial
                </p>
                <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                  {PEDIDOS_DPV_IGLESIA.titulo}
                </h2>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 rounded border border-[#9A3412]/40 bg-[#FFF7ED] text-[#9A3412] font-semibold shrink-0 tabular-nums">
                {PEDIDOS_DPV_IGLESIA.cobertura}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-center">
              {[
                { label: 'Esperados doc.', val: PEDIDOS_DPV_IGLESIA.esperadosDocumento },
                { label: 'Presentados', val: PEDIDOS_DPV_IGLESIA.presentados },
                { label: 'Resp. en plazo', val: PEDIDOS_DPV_IGLESIA.respondidosEnPlazo },
                { label: 'Sin respuesta', val: PEDIDOS_DPV_IGLESIA.sinRespuesta },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]"
                >
                  <div className="text-lg font-bold text-[#1C1917] tabular-nums">{stat.val}</div>
                  <div className="text-[10px] uppercase text-[#57534E]">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs text-[#44403C] space-y-1.5">
              <p className="font-semibold text-[#1C1917] flex items-center gap-1.5">
                <FileWarning className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                <span>Regla de honestidad documental (R15)</span>
              </p>
              <p className="leading-relaxed">{PEDIDOS_DPV_IGLESIA.reglaR15}</p>
              <p className="font-mono text-[11px] text-[#78716C]">
                Fuente monorepo: {PEDIDOS_DPV_IGLESIA.fuente}
              </p>
            </div>
          </div>

          {/* Salud Urbana REFES / DEIS */}
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            <div className="space-y-1 border-b border-[#E7E2D8] pb-3.5">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                LIC-R6 / R8 / R9 · Determinantes Sanitarios sin PII
              </p>
              <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                Salud Urbana REFES / DEIS y Cobertura de Convenios (null ≠ 0)
              </h2>
              <p className="text-xs text-[#57534E] leading-relaxed">
                {SALUD_INDICADORES_HONESTOS.regla}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] flex items-center justify-between gap-2">
                <span className="font-medium text-[#1C1917]">Comunicación LIC-R8</span>
                <span className="font-mono text-[#9A3412] font-semibold">
                  {SALUD_INDICADORES_HONESTOS.coberturaComunicacion}
                </span>
              </div>
              <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] flex items-center justify-between gap-2">
                <span className="font-medium text-[#1C1917]">Convenios LIC-R9</span>
                <span className="font-mono text-[#9A3412] font-semibold">
                  {SALUD_INDICADORES_HONESTOS.coberturaConvenios}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#E7E2D8] rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#F4F0E8] text-[#1C1917] font-mono text-[11px] uppercase">
                  <tr>
                    <th className="p-2.5 border-b border-[#E7E2D8]">Indicador · Organismo</th>
                    <th className="p-2.5 border-b border-[#E7E2D8]">Capital</th>
                    <th className="p-2.5 border-b border-[#E7E2D8]">Caucete</th>
                    <th className="p-2.5 border-b border-[#E7E2D8]">Iglesia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E2D8]">
                  {SALUD_INDICADORES_HONESTOS.indicadores.map((ind) => (
                    <tr key={ind.key} className="bg-white">
                      <td className="p-2.5 space-y-0.5">
                        <div className="font-semibold text-[#1C1917]">{ind.nombre}</div>
                        <div className="font-mono text-[10px] text-[#78716C]">
                          {ind.organismo} · unidad: {ind.unidad}
                        </div>
                      </td>
                      {(['capital', 'caucete', 'iglesia'] as const).map((nKey) => {
                        const val = ind.valoresPorNodo[nKey];
                        return (
                          <td key={nKey} className="p-2.5 font-mono text-[11px] tabular-nums">
                            {val === null ? (
                              <span className="px-2 py-0.5 rounded bg-[#F4F0E8] border border-[#E7E2D8] text-[#78716C]">
                                null (sin ingesta)
                              </span>
                            ) : (
                              <span className="font-bold text-[#15803D]">{val}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] font-mono text-[#57534E] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
              <span>
                Ninguna celda sin descarga oficial REFES/DEIS se disfraza con 0 ni promedio
                sintético.
              </span>
            </p>
          </div>
        </div>
      )}

      {/* 4. CORREDOR BIOCEÁNICO NORTE RN 150 (#691) */}
      {subTab === 'rn150' && (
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

          {/* Tira de 3 nodos en orden fijo anti-ranking */}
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
                <span className="font-mono text-[11px] px-2 py-1 rounded bg-[#F4F0E8] border border-[#E7E2D8] text-[#78716C]">
                  {nodo.datos_ingestados === null ? 'null (sin ingesta)' : String(nodo.datos_ingestados)}
                </span>
              </div>
            ))}
          </div>

          {/* Traza RN 150 + Separación estricta Agua Negra */}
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
                    <span className="font-mono text-[11px] text-[#B45309] tabular-nums">
                      km {p.km}
                    </span>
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
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#E7E2D8] text-[#78716C]">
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
                  <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white border border-[#E7E2D8] text-[#78716C]">
                      transito: {RN150_MINERIA.transito_ingestado === null ? 'null' : RN150_MINERIA.transito_ingestado}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#E7E2D8] text-[#78716C]">
                      estados_obra: {RN150_MINERIA.estados_obra === null ? 'null' : RN150_MINERIA.estados_obra}
                    </span>
                  </div>
                  <p className="text-[#57534E]">{RN150_MINERIA.regla}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. BANCO DE OPORTUNIDADES (NCAP-R6), CICLO IV (#585) Y CUADERNO ANALÍTICO BI (#595) */}
      {subTab === 'oportunidades-bi' && (
        <div className="space-y-6">
          {/* Banco de Potencialidades & Oportunidades */}
          <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 border-b border-[#E7E2D8] pb-3.5">
              <div className="space-y-1 max-w-3xl">
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                  NCAP-R6 #158 / #165 · Solo Lectura Pública · Transiciones Moderadas (R8)
                </p>
                <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
                  Banco de Potencialidades y Oportunidades Territoriales
                </h2>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  {OPORTUNIDADES_REGLAS.soloLectura} {OPORTUNIDADES_REGLAS.antiRanking}
                </p>
              </div>
              <button
                type="button"
                onClick={handleProbeOportunidades}
                disabled={oppProbeStatus?.loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] hover:bg-[#F4F0E8] text-xs font-mono font-semibold text-[#1C1917] shrink-0"
              >
                <span>Sondear GET /api/oportunidades</span>
              </button>
            </div>

            {oppProbeStatus && (
              <div className="p-3 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs font-mono text-[#44403C]">
                {oppProbeStatus.detail}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#57534E] font-semibold">
                10 Tipos Canónicos de Oportunidad / Activo
              </p>
              <div className="flex flex-wrap gap-2">
                {OPORTUNIDADES_TIPOS.map((t) => {
                  const active = selectedOppType === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setSelectedOppType(t.key)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#1C1917] text-white border-[#1C1917]'
                          : 'bg-[#FBF9F5] text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] font-mono text-[#78716C]">
                Clave de contrato seleccionada: <strong className="text-[#9A3412]">{selectedOppType}</strong> · scoring: null cuando no existe evaluación acreditada.
              </p>
            </div>

            {/* Máquina de estados 7 etapas + laterales */}
            <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E7E2D8] space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412] font-semibold">
                  Ciclo de Vida Auditado (7 etapas principales + 3 estados laterales)
                </p>
                <span className="font-mono text-[11px] text-[#57534E]">
                  Estado inspeccionado: {OPORTUNIDADES_ETIQUETAS_ESTADO[selectedOppStage]}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {OPORTUNIDADES_SECUENCIA_CICLO.map((st, idx) => (
                  <React.Fragment key={st}>
                    <button
                      type="button"
                      onClick={() => setSelectedOppStage(st)}
                      className={`px-2.5 py-1.5 rounded border font-mono text-[11px] transition-colors ${
                        selectedOppStage === st
                          ? 'bg-[#9A3412] text-white border-[#9A3412]'
                          : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                      }`}
                    >
                      0{idx + 1}. {OPORTUNIDADES_ETIQUETAS_ESTADO[st]}
                    </button>
                    {idx < OPORTUNIDADES_SECUENCIA_CICLO.length - 1 && (
                      <ArrowRight className="w-3.5 h-3.5 text-[#A8A29E]" aria-hidden="true" />
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-mono text-[11px] text-[#57534E]">Estados laterales:</span>
                {(['paused', 'discarded', 'archived'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedOppStage(st)}
                    className={`px-2.5 py-1 rounded border font-mono text-[11px] transition-colors ${
                      selectedOppStage === st
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-white text-[#57534E] border-dashed border-[#A8A29E] hover:bg-[#F4F0E8]'
                    }`}
                  >
                    {OPORTUNIDADES_ETIQUETAS_ESTADO[st]}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[#E7E2D8] flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] text-[#57534E]">
                  Transiciones permitidas desde «{OPORTUNIDADES_ETIQUETAS_ESTADO[selectedOppStage]}»:
                </span>
                {(OPORTUNIDADES_TRANSICIONES[selectedOppStage] || []).length === 0 ? (
                  <span className="font-mono text-[11px] text-[#78716C]">
                    Estado terminal (sin transiciones salientes)
                  </span>
                ) : (
                  (OPORTUNIDADES_TRANSICIONES[selectedOppStage] || []).map((next) => (
                    <button
                      key={next}
                      type="button"
                      onClick={() => setSelectedOppStage(next)}
                      className="px-2 py-0.5 rounded bg-white border border-[#9A3412]/40 text-[#9A3412] font-mono text-[11px] hover:bg-[#FFF7ED]"
                    >
                      → {OPORTUNIDADES_ETIQUETAS_ESTADO[next]}
                    </button>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Ciclo IV (#585) + Cuaderno Analítico BI (#595) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <section className="xl:col-span-8 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
              <div className="flex items-start gap-2.5 border-b border-[#E7E2D8] pb-3.5">
                <GraduationCap className="w-5 h-5 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                    Ciclo IV (#585) · Anclas Reales vs Vacíos ECO-5 Declarados
                  </p>
                  <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                    4 Ejes Formativos y Tecnológicos (DLUI-IT / Práctica DL-7)
                  </h3>
                  <p className="text-xs text-[#57534E]">{CICLO_IV_REGLAS.cautelaEco5}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                {CICLO_IV_EJES.map((eje) => (
                  <article
                    key={eje.key}
                    className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E7E2D8] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-editorial text-base font-semibold text-[#1C1917]">
                        {eje.titulo}
                      </h4>
                      <span
                        className={`font-mono text-[10px] uppercase px-2 py-0.5 rounded border ${
                          eje.estado === 'existe'
                            ? 'bg-[#DCFCE7] text-[#166534] border-[#166534]/30'
                            : 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]/30'
                        }`}
                      >
                        {eje.estado}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="font-mono text-[10px] uppercase text-[#15803D] font-semibold">
                        Anclas verificadas en plataforma
                      </p>
                      <ul className="space-y-1 text-[#44403C]">
                        {eje.anclas.map((a) => (
                          <li key={a} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-[#E7E2D8]">
                      <p className="font-mono text-[10px] uppercase text-[#9A3412] font-semibold">
                        Vacíos declarados (sin inventar temario)
                      </p>
                      <ul className="space-y-1 text-[#57534E]">
                        {eje.vacios.map((v) => (
                          <li key={v}>· {v}</li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Cuaderno Analítico BI (#595) */}
            <aside className="xl:col-span-4 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4 text-xs">
              <div className="flex items-start gap-2.5 border-b border-[#E7E2D8] pb-3.5">
                <BarChart3 className="w-5 h-5 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                    Observatorio BI v0.1 (#595)
                  </p>
                  <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                    Cuaderno Analítico Sin Ranking
                  </h3>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E] font-semibold">
                  Orden fijo de nodos (prohibido podio o ranking)
                </p>
                <ol className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
                  {BI_ANALITICA_REGLAS.ordenFijoNodos.map((n, idx) => (
                    <li
                      key={n}
                      className="px-3 py-2 bg-[#FBF9F5] flex items-center justify-between gap-2"
                    >
                      <span className="font-semibold text-[#1C1917]">
                        0{idx + 1}. {n}
                      </span>
                      <span className="font-mono text-[10px] text-[#78716C]">corte kpi_snapshots</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="p-3.5 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] space-y-2 text-[#44403C]">
                <p className="leading-relaxed">{BI_ANALITICA_REGLAS.reglaBi}</p>
                <p className="leading-relaxed">{BI_ANALITICA_REGLAS.sinHistorico}</p>
                <p className="font-mono text-[11px] text-[#78350F] pt-1.5 border-t border-[#E7E2D8]">
                  {BI_ANALITICA_REGLAS.sinPerfilado}
                </p>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
};
