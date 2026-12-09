import React, { useMemo, useState } from 'react';
import {
  Layers,
  ShieldCheck,
  Compass,
  Clock,
  ExternalLink,
  CheckCircle2,
  CircleDot,
} from 'lucide-react';
import { FUENTES_CAUCETE_ADR035 } from '../stage-caucete/cauceteData';
import {
  DONUT_CONCEPTOS,
  DONUT_MARCOS,
  DONUT_REGLAS,
  DONUT_RETRATO_CAMPOS,
  HQSL_FUNCIONES,
  HQSL_NIVELES,
  HQSL_OBJETIVOS,
  HQSL_PALANCAS,
  HQSL_REGLAS,
  K_ANON_MINIMO,
  agregadoKAanon,
} from '../../data/labModulesCatalog';

type GisDonutSubTab = 'gis' | 'donut' | 'hqsl';

export const LabGisYDonutModule: React.FC = () => {
  const [subTab, setSubTab] = useState<GisDonutSubTab>('gis');

  // Simulador ADR-069 K-Anonimato (k=5)
  const [simK, setSimK] = useState<number>(K_ANON_MINIMO);
  const [simNInput, setSimNInput] = useState<string>('3');
  const simResult = useMemo(() => {
    const parsedN = simNInput.trim() === '' ? null : Number(simNInput);
    return agregadoKAanon(Number.isNaN(parsedN) ? null : parsedN, simK);
  }, [simNInput, simK]);

  // Explorer M-DONUT
  const [activeMarcoKey, setActiveMarcoKey] = useState<string>(DONUT_MARCOS[0].clave);

  // Explorer M-HQSL Matriz 6×3
  const [selectedFuncionKey, setSelectedFuncionKey] = useState<string>(HQSL_FUNCIONES[0].clave);
  const [selectedObjetivoKey, setSelectedObjetivoKey] = useState<string>(HQSL_OBJETIVOS[0].clave);

  const selectedFuncion = useMemo(
    () => HQSL_FUNCIONES.find((f) => f.clave === selectedFuncionKey) || HQSL_FUNCIONES[0],
    [selectedFuncionKey]
  );
  const selectedObjetivo = useMemo(
    () => HQSL_OBJETIVOS.find((o) => o.clave === selectedObjetivoKey) || HQSL_OBJETIVOS[0],
    [selectedObjetivoKey]
  );

  const muestrasKAanon = useMemo(
    () => [
      { etiqueta: 'Paraje rural Iglesia (3 reportes)', n: 3 },
      { etiqueta: 'Subnodo Caucete Vallecito (4 reportes)', n: 4 },
      { etiqueta: 'Corredor Centro–Desamparados (7 reportes)', n: 7 },
      { etiqueta: 'Subparaje Bermejo (sin ingesta aún)', n: null },
    ],
    []
  );

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
            OBJE-RFC-005 & Épica #809 · Catálogo C6, K-Anonimato, Donut y Proximidad 15&apos;/30&apos;
          </p>
          <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
            Laboratorio GIS (k=5), Marco Donut y Alta Calidad de Vida Social (HQSL)
          </h2>
          <p className="text-xs text-[#57534E] max-w-3xl leading-relaxed">
            Integra las herramientas de anonimato geoespacial (ADR-069), el catálogo de procedencia C6
            (ADR-035) y los marcos conceptuales de prosperidad y proximidad territorial sin rankings ni
            puntajes sintéticos.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-2 shrink-0"
          role="tablist"
          aria-label="Módulos GIS, Donut y HQSL"
        >
          {[
            { id: 'gis' as GisDonutSubTab, label: 'Lab GIS C6 & K-Anonimato', icon: Layers },
            { id: 'donut' as GisDonutSubTab, label: 'M-DONUT (Base / Techo)', icon: CircleDot },
            { id: 'hqsl' as GisDonutSubTab, label: 'M-HQSL (6×3 Proximidad)', icon: Clock },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[38px] ${
                  active
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-[#FBF9F5] text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. LAB GIS C6 & SIMULADOR K-ANONIMATO (ADR-069) */}
      {subTab === 'gis' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Simulador interactivo k-anonimato */}
            <div className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
              <div className="space-y-1 border-b border-[#E7E2D8] pb-3">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                  Simulador Pure Helper · ADR-069
                </p>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                  Calculadora de K-Anonimato Geoespacial (k = {simK})
                </h3>
                <p className="text-xs text-[#57534E]">
                  Si un territorio o celda tiene menos de <code className="font-mono">k</code> casos,
                  el agregado se retiene como <code className="font-mono">null</code> para impedir
                  re-identificación (jamás se publica como 0).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label htmlFor="sim-n-input" className="block font-medium text-[#57534E] mb-1">
                    Casos observados (n)
                  </label>
                  <input
                    id="sim-n-input"
                    type="number"
                    min={0}
                    max={500}
                    value={simNInput}
                    onChange={(e) => setSimNInput(e.target.value)}
                    placeholder="Vacío = null"
                    className="w-full font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
                  />
                </div>
                <div>
                  <label htmlFor="sim-k-input" className="block font-medium text-[#57534E] mb-1">
                    Umbral mínimo k
                  </label>
                  <input
                    id="sim-k-input"
                    type="number"
                    min={2}
                    max={25}
                    value={simK}
                    onChange={(e) => setSimK(Math.max(2, Math.min(25, Number(e.target.value) || 5)))}
                    className="w-full font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                {[
                  { label: 'n=3 (retenido)', val: '3' },
                  { label: 'n=5 (umbral)', val: '5' },
                  { label: 'n=14 (publicable)', val: '14' },
                  { label: 'null (sin dato)', val: '' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSimNInput(preset.val)}
                    className="px-2.5 py-1 rounded border border-[#E7E2D8] bg-[#FBF9F5] hover:bg-[#F4F0E8] text-[#1C1917]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div
                className={`p-4 rounded-xl border space-y-1 text-xs ${
                  simResult.valor !== null
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : 'bg-[#F4F0E8] border-[#D97706]/40 text-[#1C1917]'
                }`}
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412] font-semibold">
                  Salida de agregadoKAanon(n, {simK})
                </p>
                <p className="text-lg font-mono font-bold tabular-nums">
                  {simResult.valor !== null ? `${simResult.valor} casos` : 'null (sin número público)'}
                </p>
                <p className="text-[#44403C]">{simResult.etiqueta}</p>
              </div>

              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
                  Casos territoriales con k = {simK}
                </p>
                <ul className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg text-xs">
                  {muestrasKAanon.map((m) => {
                    const out = agregadoKAanon(m.n, simK);
                    return (
                      <li
                        key={m.etiqueta}
                        className="px-3 py-2 flex items-center justify-between gap-2 bg-[#FBF9F5]"
                      >
                        <span className="text-[#1C1917]">{m.etiqueta}</span>
                        <span className="font-mono text-[11px] text-[#9A3412] shrink-0 tabular-nums">
                          {out.valor !== null ? `${out.valor} (OK)` : 'retenido (null)'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Tabla C6 de Procedencia ADR-035 */}
            <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
              <div className="p-5 border-b border-[#E7E2D8] space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                  Catálogo C6 (ADR-035) · Trazabilidad de Ingesta (Sin Simulación)
                </p>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                  Fuentes Geoespaciales & Cautelas ({FUENTES_CAUCETE_ADR035.length} fuentes)
                </h3>
                <p className="text-xs text-[#57534E]">
                  Auditoría honesta de capas IGN/INDEC/INA/INA-CRAS: 0 ingestas automáticas cerradas se
                  declaran explícitamente como pendientes, jamás como cifras inventadas.
                </p>
              </div>
              <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F4F0E8] border-b border-[#E7E2D8] text-[10px] font-mono uppercase text-[#57534E]">
                      <th className="py-2.5 px-4">Organismo</th>
                      <th className="py-2.5 px-4">Capa / Rol Epistémico</th>
                      <th className="py-2.5 px-4 text-right">Ingestas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E2D8]">
                    {FUENTES_CAUCETE_ADR035.map((f) => (
                      <tr key={f.id} className="hover:bg-[#FBF9F5]">
                        <td className="py-2.5 px-4 align-top">
                          <p className="font-semibold text-[#1C1917]">{f.organismo}</p>
                          <p className="text-[11px] font-mono text-[#57534E]">{f.referencia}</p>
                        </td>
                        <td className="py-2.5 px-4 align-top space-y-1">
                          <p className="font-medium text-[#1C1917]">{f.titulo}</p>
                          <p className="text-[#57534E]">{f.rolEpistemico}</p>
                          <a
                            href={f.urlReferencia}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] text-[#9A3412] hover:underline"
                          >
                            <span>Enlace fuente</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </td>
                        <td className="py-2.5 px-4 align-top text-right font-mono tabular-nums text-[#57534E]">
                          {f.ingestasMaterializadas}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. M-DONUT */}
      {subTab === 'donut' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center bg-white border border-[#E7E2D8] rounded-xl p-5">
            {/* Diagrama Conceptual SVG (No métrica ni puntaje) */}
            <div className="lg:col-span-5 flex flex-col items-center space-y-2">
              <svg
                viewBox="0 0 280 280"
                className="w-64 h-64"
                role="img"
                aria-label="Esquema conceptual del espacio seguro y justo entre la base social y el techo ecológico"
              >
                <circle cx="140" cy="140" r="126" fill="#F4F0E8" stroke="#9A3412" strokeWidth="2.5" strokeDasharray="6 4" />
                <circle cx="140" cy="140" r="88" fill="#ECFDF5" stroke="#15803D" strokeWidth="2" />
                <circle cx="140" cy="140" r="48" fill="#FFFFFF" stroke="#57534E" strokeWidth="1.5" />
                <text x="140" y="26" textAnchor="middle" fill="#9A3412" fontSize="10" fontWeight="700">
                  TECHO ECOLÓGICO (OASIS / PLANETA)
                </text>
                <text x="140" y="66" textAnchor="middle" fill="#15803D" fontSize="10" fontWeight="700">
                  ESPACIO SEGURO Y JUSTO
                </text>
                <text x="140" y="136" textAnchor="middle" fill="#1C1917" fontSize="10" fontWeight="700">
                  BASE SOCIAL
                </text>
                <text x="140" y="152" textAnchor="middle" fill="#57534E" fontSize="9">
                  (sin puntaje · R15)
                </text>
              </svg>
              <p className="text-[11px] font-mono text-[#57534E] text-center">
                Diagrama conceptual (referencia_teorica). Prohibido comparar nodos con colores o scores.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-3 text-xs">
              <p className="text-[#44403C] leading-relaxed bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg p-3.5">
                {DONUT_REGLAS.limiteRol}
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {DONUT_CONCEPTOS.map((c) => (
                  <div
                    key={c.clave}
                    className="p-3.5 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-editorial text-sm font-semibold text-[#1C1917]">
                        {c.rotulo}
                      </h3>
                      <span className="font-mono text-[10px] text-[#9A3412]">{c.estado}</span>
                    </div>
                    <p className="text-[#57534E] leading-relaxed">{c.fundamento}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4 Cuadrantes y Retrato sin_ingesta */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
              <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                Los 4 Marcos del Retrato Territorial (2 Dimensiones × 2 Escalas)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {DONUT_MARCOS.map((m) => {
                  const active = activeMarcoKey === m.clave;
                  return (
                    <button
                      key={m.clave}
                      type="button"
                      onClick={() => setActiveMarcoKey(m.clave)}
                      className={`text-left p-4 rounded-xl border transition-colors space-y-1.5 ${
                        active
                          ? 'bg-[#F4F0E8] border-[#9A3412]'
                          : 'bg-[#FBF9F5] border-[#E7E2D8] hover:border-[#A8A29E]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1C1917]">{m.rotulo}</span>
                        <span className="font-mono text-[10px] text-[#57534E]">{m.estado}</span>
                      </div>
                      <p className="text-[#1C1917] font-medium leading-snug">{m.pregunta}</p>
                      <p className="text-[#57534E] leading-relaxed">{m.fundamento}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
              <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                Estructura del Retrato de Nodo (sin_ingesta · R15)
              </h3>
              <p className="text-xs text-[#57534E]">{DONUT_REGLAS.retratoVacio}</p>
              <ul className="space-y-2 text-xs">
                {DONUT_RETRATO_CAMPOS.map((campo) => (
                  <li
                    key={campo.clave}
                    className={`p-3 rounded-lg border space-y-1 ${
                      campo.marco === activeMarcoKey
                        ? 'bg-[#F4F0E8] border-[#9A3412]/50'
                        : 'bg-[#FBF9F5] border-[#E7E2D8]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="font-semibold text-[#1C1917]">{campo.clave}</span>
                      <span className="text-[#B45309] font-semibold">{campo.estado}</span>
                    </div>
                    <p className="text-[#57534E]">{campo.descripcion}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 3. M-HQSL */}
      {subTab === 'hqsl' && (
        <div className="space-y-5">
          <div className="bg-[#F4F0E8] border border-[#E7E2D8] rounded-xl p-4 text-xs text-[#1C1917] space-y-1">
            <p>
              <strong>Hipótesis de Proximidad Real:</strong> {HQSL_REGLAS.isocronas}
            </p>
            <p className="text-[#57534E]">{HQSL_REGLAS.sinPuntajes}</p>
          </div>

          {/* Matriz Interactiva 6 Funciones × 3 Objetivos */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3 overflow-x-auto">
              <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                Matriz Exploratoria 6 Funciones Sociales × 3 Objetivos
              </h3>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E7E2D8] bg-[#F4F0E8]/70 text-[11px] font-mono text-[#57534E]">
                    <th className="py-2.5 px-3">Función Social</th>
                    {HQSL_OBJETIVOS.map((obj) => (
                      <th key={obj.clave} className="py-2.5 px-3 text-center">
                        {obj.rotulo}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E2D8]">
                  {HQSL_FUNCIONES.map((fn) => (
                    <tr key={fn.clave} className="hover:bg-[#FBF9F5]">
                      <td className="py-2.5 px-3 font-semibold text-[#1C1917]">{fn.rotulo}</td>
                      {HQSL_OBJETIVOS.map((obj) => {
                        const isCellActive =
                          selectedFuncionKey === fn.clave && selectedObjetivoKey === obj.clave;
                        return (
                          <td key={obj.clave} className="py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedFuncionKey(fn.clave);
                                setSelectedObjetivoKey(obj.clave);
                              }}
                              className={`w-full px-2.5 py-1.5 rounded border font-mono text-[11px] transition-colors ${
                                isCellActive
                                  ? 'bg-[#9A3412] text-white border-[#9A3412] font-semibold'
                                  : 'bg-[#FBF9F5] text-[#44403C] border-[#E7E2D8] hover:border-[#9A3412]'
                              }`}
                            >
                              {isCellActive ? 'En foco' : 'Explorar'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <aside className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-[#E7E2D8] pb-2.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#9A3412] font-semibold">
                  Cruce activo: {selectedFuncion.rotulo} × {selectedObjetivo.rotulo}
                </span>
                <span className="font-mono text-[10px] text-[#57534E]">referencia_teorica</span>
              </div>
              <p className="text-[#1C1917] font-medium leading-relaxed">{selectedFuncion.fundamento}</p>
              <p className="text-[#44403C] bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg p-3 leading-relaxed">
                <strong>Pregunta de cruce ({selectedObjetivo.rotulo}):</strong>{' '}
                {selectedObjetivo.pregunta}
              </p>
              <div className="space-y-1.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
                  Subcategorías territoriales de {selectedFuncion.rotulo}
                </p>
                <ul className="space-y-1 text-[#44403C]">
                  {selectedFuncion.subcategorias.map((sub) => (
                    <li key={sub} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
                      <span>{sub}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* 3 Niveles de Servicio & 3 Palancas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3 text-xs">
              <h3 className="font-editorial text-base font-semibold text-[#1C1917] flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                <span>3 Niveles de Cobertura (15&apos; / 30&apos; Baja Densidad)</span>
              </h3>
              <div className="space-y-2.5">
                {HQSL_NIVELES.map((niv) => (
                  <div
                    key={niv.clave}
                    className="p-3.5 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1"
                  >
                    <p className="font-semibold text-[#1C1917]">{niv.rotulo}</p>
                    <p className="text-[#44403C]">{niv.umbral}</p>
                    <p className="font-mono text-[11px] text-[#57534E]">
                      Correlato: {niv.correlato} · sin_ingesta
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3 text-xs">
              <h3 className="font-editorial text-base font-semibold text-[#1C1917] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                <span>3 Palancas de Ampliación de Acceso Sin Obra Pesada</span>
              </h3>
              <div className="space-y-2.5">
                {HQSL_PALANCAS.map((pal) => (
                  <div
                    key={pal.clave}
                    className="p-3.5 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1"
                  >
                    <p className="font-semibold text-[#1C1917]">{pal.rotulo}</p>
                    <p className="text-[#44403C]">{pal.fundamento}</p>
                    <p className="font-mono text-[11px] text-[#9A3412]">{pal.correlato}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
