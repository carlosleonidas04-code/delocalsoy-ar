import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Waves,
  Wind,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  Droplets,
  Info,
  CloudSun,
  CalendarClock,
  Snowflake,
} from 'lucide-react';
import {
  ALUVION_EVENTOS,
  ALUVION_LECCIONES,
  ALUVION_REGLAS,
  CLIMA_BANCO_AGUA,
  CLIMA_FASE_ENSO,
  CLIMA_MODO_VERANO,
  CLIMA_PROTOCOLOS_ENLAZADOS,
  CLIMA_REGLAS,
  CLIMA_VENTANA_VIGILANCIA,
  CUENCAS_MONITORIO,
  CUENCAS_REGLAS,
  CUENCA_JACHAL,
  CUENCA_SAN_JUAN,
  EROGACION_COEM,
  FRENTES_ALUVIONALES,
  ZONDA_EVENTOS,
  ZONDA_NODOS,
  ZONDA_REGLAS,
} from '../../data/labModulesCatalog';

type SubModuloKey = 'aluvion' | 'zonda' | 'cuencas' | 'clima';
type ZondaRolFilter = 'todos' | 'afectado' | 'generadora';

export const LabRiesgosYCuencasModule: React.FC = () => {
  const [subModulo, setSubModulo] = useState<SubModuloKey>('aluvion');
  const [zondaFilter, setZondaFilter] = useState<ZondaRolFilter>('todos');

  const nodosZondaFiltrados = useMemo(() => {
    if (zondaFilter === 'todos') return ZONDA_NODOS;
    return ZONDA_NODOS.filter((n) => n.rol === zondaFilter);
  }, [zondaFilter]);

  return (
    <div className="space-y-5">
      {/* Cabecera del Bloque Hidrometeorológico e Hídrico */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
              Extensión Geográfica #685 · #686 · M-ALUVIÓN, M-ZONDA, M-CUENCAS y M-CLIMA
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
              Riesgos Hidrometeorológicos, Viento Zonda, Cuencas y Clima (ENSO)
            </h2>
            <p className="text-xs text-[#57534E] max-w-3xl leading-relaxed">
              Módulos transversales bajo <code className="font-mono">#lab</code> con trazabilidad
              documental R15 (<code className="font-mono">null ≠ 0</code>), anti-ranking territorial y
              límite estricto de rol: la plataforma documenta y enlaza; Defensa Civil, SMN, COEM e
              Hidráulica emiten avisos operativos.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2 shrink-0"
            role="tablist"
            aria-label="Módulos de riesgos, clima y cuencas"
          >
            {[
              { id: 'aluvion' as SubModuloKey, label: 'M-ALUVIÓN (Frentes)', icon: AlertTriangle },
              { id: 'zonda' as SubModuloKey, label: 'M-ZONDA (Cuenca Aérea)', icon: Wind },
              { id: 'cuencas' as SubModuloKey, label: 'M-CUENCAS (San Juan / Jáchal)', icon: Waves },
              { id: 'clima' as SubModuloKey, label: 'M-CLIMA (#686 · ENSO)', icon: CloudSun },
            ].map((item) => {
              const Icon = item.icon;
              const active = subModulo === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSubModulo(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors min-h-[38px] ${
                    active
                      ? 'bg-[#1C1917] text-white border-[#1C1917]'
                      : 'bg-[#FBF9F5] text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#FEF3C7]/50 border border-[#D97706]/30 text-xs text-[#78350F] flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Límite de rol explícito:</strong> {ALUVION_REGLAS.noEsSirena}{' '}
            {ALUVION_REGLAS.sinGeometriaPuntual}
          </p>
        </div>
      </div>

      {/* 1. M-ALUVIÓN */}
      {subModulo === 'aluvion' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2D8] pb-3">
              <div>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                  Inventario de Eventos Históricos Verificados ({ALUVION_EVENTOS.length})
                </h3>
                <p className="text-xs text-[#57534E]">
                  Regla M-ALUV-INV: sin fuente primaria ni enlace declarado, ningún evento entra.
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#9A3412] font-semibold">
                SIN GEOMETRÍA PUNTUAL (ADR-036)
              </span>
            </div>

            <div className="space-y-3">
              {ALUVION_EVENTOS.map((ev) => (
                <article
                  key={ev.id}
                  className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E7E2D8] space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#9A3412] tabular-nums">
                      {ev.fecha} · {ev.territorio}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#15803D]">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Fuente verificada</span>
                    </span>
                  </div>
                  <h4 className="font-editorial text-base font-semibold text-[#1C1917]">
                    {ev.titulo}
                  </h4>
                  <p className="text-[#44403C] leading-relaxed">{ev.detalle}</p>
                  <div className="pt-2 border-t border-[#E7E2D8] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#57534E]">{ev.fuente.organismo}</span>
                    {ev.fuente.enlace && (
                      <a
                        href={ev.fuente.enlace}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono font-semibold text-[#9A3412] hover:underline"
                      >
                        <span>Consultar registro</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
              <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                5 Frentes Aluvionales (Anti-Ranking)
              </h3>
              <p className="text-xs text-[#57534E]">
                Orden descriptivo de aparición; sin puntaje comparativo ni coordenadas crudas.
              </p>
              <ul className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg text-xs">
                {FRENTES_ALUVIONALES.map((frente, idx) => (
                  <li key={frente} className="px-3.5 py-2.5 flex items-center gap-2 text-[#1C1917]">
                    <span className="font-mono text-[11px] text-[#9A3412] font-semibold">
                      0{idx + 1}.
                    </span>
                    <span>{frente}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F4F0E8] border border-[#E7E2D8] rounded-xl p-5 space-y-2.5 text-xs">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                Vigilancia Prestada · Brecha Declarada
              </p>
              <p className="text-[#44403C] leading-relaxed">{ALUVION_REGLAS.vigilanciaPrestada}</p>
              <p className="text-[11px] font-mono text-[#78716C] pt-2 border-t border-[#E7E2D8]">
                Cartografía conos SEGEMAR/MOP: sin_fuente_ingestada (R15)
              </p>
            </div>

            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-2.5 text-xs">
              <h4 className="font-editorial text-sm font-semibold text-[#1C1917]">
                6 Lecciones del Diseño Aluvional
              </h4>
              <ul className="space-y-1.5 text-[#44403C]">
                {ALUVION_LECCIONES.map((lec) => (
                  <li key={lec} className="leading-relaxed">
                    · {lec}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}

      {/* 2. M-ZONDA */}
      {subModulo === 'zonda' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E2D8] pb-3">
              <div>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                  Cuenca Aérea Compartida (8 Nodos Afectados · 2 Altura Generadora)
                </h3>
                <p className="text-xs text-[#57534E]">{ZONDA_REGLAS.fenomenoCompartido}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'todos' as ZondaRolFilter, label: 'Todos (10)' },
                  { id: 'afectado' as ZondaRolFilter, label: 'Afectados (8)' },
                  { id: 'generadora' as ZondaRolFilter, label: 'Generadoras (2)' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setZondaFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
                      zondaFilter === f.id
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-[#FBF9F5] text-[#44403C] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {nodosZondaFiltrados.map((n) => (
                <div
                  key={n.key}
                  className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${
                    n.rol === 'generadora'
                      ? 'bg-[#F4F0E8] border-[#9A3412]/50'
                      : 'bg-[#FBF9F5] border-[#E7E2D8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-[#1C1917]">{n.nombre}</span>
                    <span className="font-mono text-[10px] uppercase text-[#9A3412] font-semibold">
                      {n.rol}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#57534E]">
                    daños: <strong className="text-[#1C1917]">null</strong> (sin ingesta ≠ 0)
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
              <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                Vigilancia y Contraste Documental (Regla LIC-08 · R15)
              </h3>
              <p className="text-xs text-[#57534E]">{ZONDA_REGLAS.reglaLic08}</p>
              <div className="space-y-3">
                {ZONDA_EVENTOS.map((ev) => (
                  <article
                    key={ev.titulo}
                    className={`p-4 rounded-xl border space-y-2 text-xs ${
                      ev.estado === 'unverified'
                        ? 'bg-amber-50/70 border-amber-300'
                        : 'bg-[#FBF9F5] border-[#E7E2D8]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#78716C] tabular-nums">
                        {ev.fecha}
                      </span>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          ev.estado === 'verificada' ? 'text-[#15803D]' : 'text-[#B45309]'
                        }`}
                      >
                        {ev.estado === 'verificada'
                          ? 'verificada con enlace'
                          : 'unverified (sin fuente primaria · R15)'}
                      </span>
                    </div>
                    <h4 className="font-editorial text-base font-semibold text-[#1C1917]">
                      {ev.titulo}
                    </h4>
                    <p className="text-[#44403C] leading-relaxed">{ev.detalle}</p>
                    {ev.fuente?.enlace && (
                      <a
                        href={ev.fuente.enlace}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#9A3412] hover:underline"
                      >
                        <span>{ev.fuente.organismo}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-4 text-xs">
              <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-2">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                  Comunicación Educativa · DLUI-569
                </p>
                <h4 className="font-editorial text-base font-semibold text-[#1C1917]">
                  El Zonda como Escuela Provincial
                </h4>
                <p className="text-[#44403C] leading-relaxed">{ZONDA_REGLAS.escuelaDlui569}</p>
                <p className="font-mono text-[11px] text-[#78716C] pt-2 border-t border-[#E7E2D8]">
                  Documento DLUI-569: sin_fuente_ingestada (R15)
                </p>
              </div>

              <div className="bg-[#F4F0E8] border border-[#E7E2D8] rounded-xl p-5 space-y-2">
                <h4 className="font-editorial text-sm font-semibold text-[#1C1917]">
                  Causa Antrópica · Blindaje Anti-PII (ADR-027)
                </h4>
                <p className="text-[#44403C] leading-relaxed">{ZONDA_REGLAS.limiteRol}</p>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* 3. M-CUENCAS */}
      {subModulo === 'cuencas' && (
        <div className="space-y-5">
          <div className="bg-[#F4F0E8] border border-[#E7E2D8] rounded-xl p-4 text-xs text-[#1C1917] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p>
                <strong>Nexo Cordillerano Único:</strong> {CUENCAS_REGLAS.z4DosCuencas}
              </p>
              <p className="text-[#57534E]">
                {CUENCAS_REGLAS.reglaGestion} · {CUENCAS_REGLAS.sinCartografiaPropia}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Cuenca Río San Juan */}
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#E7E2D8] pb-3">
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                  <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                    Cuenca del Río San Juan (Cabezal → Cola)
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-[#78716C]">4 tramos</span>
              </div>
              <ol className="space-y-2.5 text-xs">
                {CUENCA_SAN_JUAN.map((t, idx) => (
                  <li
                    key={t.id}
                    className="p-3.5 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#9A3412] uppercase">
                        0{idx + 1}. {t.rol}
                      </span>
                      <span className="font-mono text-[11px] text-[#57534E]">
                        {t.operador ? `Operador: ${t.operador}` : 'por_diseno (sin aforo ingestado)'}
                      </span>
                    </div>
                    <p className="font-semibold text-[#1C1917]">{t.nombre}</p>
                    <p className="text-[#57534E]">{t.detalle}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Cuenca Río Jáchal + Guanacache */}
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#E7E2D8] pb-3">
                <div className="flex items-center gap-2">
                  <Waves className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                  <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                    Cuenca del Río Jáchal & Guanacache
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-[#78716C]">3 tramos</span>
              </div>
              <ol className="space-y-2.5 text-xs">
                {CUENCA_JACHAL.map((t, idx) => (
                  <li
                    key={t.id}
                    className="p-3.5 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#9A3412] uppercase">
                        0{idx + 1}. {t.rol}
                      </span>
                      <span className="font-mono text-[11px] text-[#57534E]">por_diseno</span>
                    </div>
                    <p className="font-semibold text-[#1C1917]">{t.nombre}</p>
                    <p className="text-[#57534E]">{t.detalle}</p>
                  </li>
                ))}
              </ol>

              {/* Caso docente COEM Cuesta del Viento */}
              <div className="p-4 rounded-xl bg-[#FEF3C7]/40 border border-[#D97706]/30 space-y-1.5 text-xs">
                <p className="font-mono text-[11px] font-semibold text-[#78350F]">
                  Caso Docente · {EROGACION_COEM.fecha}
                </p>
                <h4 className="font-semibold text-[#1C1917]">{EROGACION_COEM.titulo}</h4>
                <p className="text-[#44403C]">{EROGACION_COEM.detalle}</p>
                <a
                  href={EROGACION_COEM.enlace}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#9A3412] font-semibold hover:underline"
                >
                  <span>{EROGACION_COEM.organismo}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Enlaces oficiales de monitoreo */}
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
            <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
              Enlaces de Monitoreo Oficial (Traducción sin Sirena Propia)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {CUENCAS_MONITORIO.map((m) => (
                <div
                  key={m.titulo}
                  className="p-3.5 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1.5"
                >
                  <p className="font-semibold text-[#1C1917]">{m.titulo}</p>
                  <p className="font-mono text-[11px] text-[#78716C] tabular-nums">
                    Consulta ref.: {m.fecha_consulta} · {m.estado}
                  </p>
                  {m.enlace ? (
                    <a
                      href={m.enlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#9A3412] hover:underline"
                    >
                      <span>Abrir organismo</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="font-mono text-[11px] text-[#B45309]">
                      Pendiente de ingesta automática (R15)
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. M-CLIMA (#686 · ENSO, Deshielo, Banco de Agua, COPRE y Modo Verano) */}
      {subModulo === 'clima' && (
        <div className="space-y-5">
          <div className="bg-[#F4F0E8] border border-[#E7E2D8] rounded-xl p-4 text-xs text-[#1C1917] space-y-1.5">
            <p className="font-semibold flex items-center gap-1.5 text-[#9A3412]">
              <CloudSun className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>M-CLIMA v0.1 (#686) · Enlazar no copiar (Regla D3 / R15)</span>
            </p>
            <p className="text-[#44403C] leading-relaxed">{CLIMA_REGLAS.sinIngestaServidor}</p>
            <p className="font-mono text-[11px] text-[#78350F]">{CLIMA_REGLAS.noEsSirena}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Columna principal: Fase ENSO + Ventana de deshielo */}
            <div className="lg:col-span-7 space-y-5">
              {/* Tarjeta Fase ENSO */}
              <article className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3.5 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E7E2D8] pb-3">
                  <div className="space-y-1">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                      {CLIMA_FASE_ENSO.fuenteOrganismo} · Emisión {CLIMA_FASE_ENSO.fuenteFecha}
                    </p>
                    <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                      Fase ENSO Observada: {CLIMA_FASE_ENSO.fase}
                    </h3>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-sm font-bold text-[#9A3412] tabular-nums">
                      {CLIMA_FASE_ENSO.probabilidad_permanencia}
                    </div>
                    <div className="text-[10px] text-[#57534E]">
                      Permanencia {CLIMA_FASE_ENSO.trimestre}
                    </div>
                  </div>
                </div>

                <p className="text-[#44403C] leading-relaxed">{CLIMA_FASE_ENSO.traduccion}</p>

                <div className="p-3 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-[#57534E]">
                      Vigencia declarada: <strong className="text-[#1C1917]">hasta {CLIMA_FASE_ENSO.caduca_el}</strong>
                    </span>
                    <span className="text-[#15803D] font-semibold">Fuente verificada con enlace</span>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href={CLIMA_FASE_ENSO.fuenteEnlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#9A3412] hover:underline"
                    >
                      <span>Boletín ICAA N°10 (PDF)</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                    <a
                      href={CLIMA_FASE_ENSO.fuentePrimariaSmn}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#9A3412] hover:underline"
                    >
                      <span>Fuente primaria SMN</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#FEF3C7]/50 border border-[#D97706]/30 text-[11px] text-[#78350F] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Actualización {CLIMA_FASE_ENSO.actualizacionPosterior.fecha}:{' '}
                    {CLIMA_FASE_ENSO.actualizacionPosterior.nota}
                  </span>
                  <a
                    href={CLIMA_FASE_ENSO.actualizacionPosterior.enlace}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono font-semibold text-[#9A3412] hover:underline shrink-0"
                  >
                    <span>Ver boletín 19/11</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </article>

              {/* Ventana de vigilancia por deshielo */}
              <article className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2D8] pb-3">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                    <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                      {CLIMA_VENTANA_VIGILANCIA.titulo}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#F4F0E8] border border-[#E7E2D8] text-[#1C1917] tabular-nums">
                    caduca: {CLIMA_VENTANA_VIGILANCIA.caduca_el}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                  <span className="text-[#57534E]">Fechas señaladas:</span>
                  {CLIMA_VENTANA_VIGILANCIA.fechas_atencion.map((f) => (
                    <span
                      key={f}
                      className="px-2 py-0.5 rounded border border-[#9A3412]/40 bg-[#FFF7ED] text-[#9A3412] font-semibold tabular-nums"
                    >
                      {f}
                    </span>
                  ))}
                  <span className="text-[#78716C]">estado: {CLIMA_VENTANA_VIGILANCIA.estado}</span>
                </div>

                <p className="text-[#44403C] leading-relaxed">{CLIMA_VENTANA_VIGILANCIA.detalle}</p>

                <div className="p-3 rounded-lg bg-[#FEF3C7]/40 border border-[#D97706]/30 text-[11px] text-[#78350F] space-y-1.5">
                  <p>
                    <strong>Cautela R15:</strong> {CLIMA_VENTANA_VIGILANCIA.cautela}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono">
                      {CLIMA_VENTANA_VIGILANCIA.fuenteOrganismo} · {CLIMA_VENTANA_VIGILANCIA.fuenteFecha}
                    </span>
                    <a
                      href={CLIMA_VENTANA_VIGILANCIA.fuenteEnlace}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono font-semibold text-[#9A3412] hover:underline"
                    >
                      <span>Consultar nota fuente</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            </div>

            {/* Columna secundaria: Banco de Agua + Protocolos Enlazados + Modo Verano */}
            <aside className="lg:col-span-5 space-y-4 text-xs">
              <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 border-b border-[#E7E2D8] pb-2.5">
                  <Snowflake className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                  <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                    Banco de Agua Nivo-Glaciológico (null ≠ 0)
                  </h3>
                </div>
                <p className="text-[#57534E] leading-relaxed">{CLIMA_REGLAS.nullNoCero}</p>
                <div className="space-y-2">
                  {CLIMA_BANCO_AGUA.map((item) => (
                    <div
                      key={item.titulo}
                      className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] flex items-center justify-between gap-3"
                    >
                      <span className="font-medium text-[#1C1917]">{item.titulo}</span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#F4F0E8] border border-[#E7E2D8] text-[#78716C] shrink-0">
                        {item.valor === null ? 'null · sin_fuente_ingestada' : `${item.valor} ${item.unidad ?? ''}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
                <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                  Protocolos y Boletines Enlazados (D3)
                </h3>
                <div className="space-y-2.5">
                  {CLIMA_PROTOCOLOS_ENLAZADOS.map((p) => (
                    <div
                      key={p.titulo}
                      className={`p-3 rounded-lg border space-y-1 ${
                        p.estado === 'unverified'
                          ? 'bg-amber-50/70 border-amber-300'
                          : 'bg-[#FBF9F5] border-[#E7E2D8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1C1917]">{p.titulo}</span>
                        <span
                          className={`font-mono text-[10px] font-semibold shrink-0 ${
                            p.estado === 'verificada' ? 'text-[#15803D]' : 'text-[#B45309]'
                          }`}
                        >
                          {p.estado}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#78716C]">
                        <span className="tabular-nums">Consulta: {p.fecha_consulta}</span>
                        {p.enlace ? (
                          <a
                            href={p.enlace}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[#9A3412] hover:underline"
                          >
                            <span>Abrir protocolo</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="text-[#B45309]">sin enlace primario ingestado</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#F4F0E8] border border-[#E7E2D8] rounded-xl p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                    Campaña Estacional DL-7
                  </p>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-[#E7E2D8] bg-white text-[#57534E]">
                    {CLIMA_MODO_VERANO.estado}
                  </span>
                </div>
                <h4 className="font-editorial text-sm font-semibold text-[#1C1917]">
                  {CLIMA_MODO_VERANO.titulo}
                </h4>
                <p className="text-[#44403C] leading-relaxed">{CLIMA_MODO_VERANO.texto}</p>
                <p className="font-mono text-[11px] text-[#78350F] pt-1 border-t border-[#E7E2D8]">
                  {CLIMA_MODO_VERANO.no_es_sirena}
                </p>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
};
