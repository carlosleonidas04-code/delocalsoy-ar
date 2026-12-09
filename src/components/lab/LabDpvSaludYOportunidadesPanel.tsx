import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileWarning,
  GraduationCap,
} from 'lucide-react';
import {
  BI_ANALITICA_REGLAS,
  CICLO_IV_EJES,
  CICLO_IV_REGLAS,
  OPORTUNIDADES_ETIQUETAS_ESTADO,
  OPORTUNIDADES_REGLAS,
  OPORTUNIDADES_SECUENCIA_CICLO,
  OPORTUNIDADES_TIPOS,
  OPORTUNIDADES_TRANSICIONES,
  PEDIDOS_DPV_IGLESIA,
  SALUD_INDICADORES_HONESTOS,
} from '../../data/labModulesCatalog';

interface LabDpvSaludYOportunidadesPanelProps {
  mode: 'dpv-salud' | 'oportunidades-bi';
}

export const LabDpvSaludYOportunidadesPanel: React.FC<
  LabDpvSaludYOportunidadesPanelProps
> = ({ mode }) => {
  const [selectedOppStage, setSelectedOppStage] = useState<string>('detected');
  const [selectedOppType, setSelectedOppType] = useState<string>('productive_capacity');
  const [oppProbeStatus, setOppProbeStatus] = useState<{
    loading: boolean;
    code: number | null;
    detail: string;
  } | null>(null);

  const handleProbeOportunidades = async () => {
    setOppProbeStatus({
      loading: true,
      code: null,
      detail: 'Consultando GET /api/oportunidades...',
    });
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
        detail:
          'Error de red consultando /api/oportunidades; sin catálogo inventado en cliente (R15).',
      });
    }
  };

  if (mode === 'dpv-salud') {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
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
            <span className="font-mono text-xs text-[#9A3412] font-semibold shrink-0 tabular-nums">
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
            <p className="font-mono text-[11px] text-[#57534E]">
              Fuente monorepo: {PEDIDOS_DPV_IGLESIA.fuente}
            </p>
          </div>
        </div>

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
                      <div className="font-mono text-[10px] text-[#57534E]">
                        {ind.organismo} · unidad: {ind.unidad}
                      </div>
                    </td>
                    {(['capital', 'caucete', 'iglesia'] as const).map((nKey) => {
                      const val = ind.valoresPorNodo[nKey];
                      return (
                        <td key={nKey} className="p-2.5 font-mono text-[11px] tabular-nums">
                          {val === null ? (
                            <span className="text-[#57534E]">null (sin ingesta)</span>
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
              Ninguna celda sin descarga oficial REFES/DEIS se disfraza con 0 ni promedio sintético.
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
            onClick={() => void handleProbeOportunidades()}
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
          <p className="text-[11px] font-mono text-[#57534E]">
            Clave de contrato seleccionada:{' '}
            <strong className="text-[#9A3412]">{selectedOppType}</strong> · scoring: null cuando no
            existe evaluación acreditada.
          </p>
        </div>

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
              <span className="font-mono text-[11px] text-[#57534E]">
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
                    className={`font-mono text-[10px] uppercase font-semibold ${
                      eje.estado === 'existe' ? 'text-[#166534]' : 'text-[#92400E]'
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
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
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
                  <span className="font-mono text-[10px] text-[#57534E]">corte kpi_snapshots</span>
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
  );
};
