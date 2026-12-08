import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot,
  GraduationCap,
  ClipboardCheck,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  RefreshCw,
  ArrowUpRight,
  Send,
  Lock,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import { detectPIIViolation } from '../../data/territorialCatalog';
import {
  LENTES_COGNITIVAS,
  ESTACIONES_CONSOLA,
  ONCE_ESLABONES_CADENA,
  REPO_SCREENS_MAP,
} from '../../data/labModulesCatalog';

export type ComunidadSectionTab = 'copiloto' | 'comunidad' | 'estaciones' | 'rutas-repo';

interface LabComunidadYEstacionesModuleProps {
  activeNodeId: NodoId;
  initialSection?: ComunidadSectionTab;
  onNavigateHash?: (hash: string) => void;
}

type NodoKeyCorto = 'capital' | 'caucete' | 'iglesia';
type RolePersona = 'hidro-cuenca' | 'mediador-seci' | 'auditor-hitub';
type DominioFoco =
  | 'riesgos_cuencas'
  | 'gis_donut_hqsl'
  | 'morfologico_vial'
  | 'comunidad_pps';

interface EthicalSynthesisResponse {
  success: boolean;
  requiresHumanReview: boolean;
  sha256Hash: string;
  generatedAt: string;
  datoEmpirico: string;
  interpretacionContextual: string;
  sugerenciaAccionable: string;
  nivelIncertidumbre: string;
  fuentesCitadas: string[];
}

interface RepoRoutesAuditPayload {
  auditedAt: string;
  apiRoutesCount: number;
  apiRouteFiles: string[];
  webComponentEntriesCount: number;
  webLabEntriesCount: number;
  regla: string;
}

type InspectionVerdict = 'pendiente' | 'aprobada' | 'ajustar_token' | 'iterar_layout';

function mapNodoIdToCorto(nodoId: NodoId): NodoKeyCorto {
  if (nodoId === 'nodo-caucete-este') return 'caucete';
  if (nodoId === 'nodo-valle-de-iglesia') return 'iglesia';
  return 'capital';
}

const RELEVAMIENTO_DIMENSIONS = [
  {
    key: 'funcional',
    titulo: '1. Funcional (tránsito, pendientes y accesibilidad)',
    pregunta:
      '¿Qué observás en veredas, rampas, escalones o continuidad física del paso peatonal?',
    ejemplos: [
      'Vereda continua con ancho cómodo y cruce a nivel',
      'Desnivel o falta de rampa en esquina',
      'No lo sé',
    ],
  },
  {
    key: 'seguridad',
    titulo: '2. Seguridad vial e iluminación nocturna',
    pregunta:
      '¿Cómo describirías visibilidad, cruces, señalización y luminarias sin puntuar numéricamente?',
    ejemplos: [
      'Buena iluminación LED y senda peatonal visible',
      'Tramo oscuro o cruce sin resguardo de baja velocidad',
      'No lo sé',
    ],
  },
  {
    key: 'confort',
    titulo: '3. Confort climático (sombra, arbolado, bancos, acequia)',
    pregunta:
      '¿Qué condiciones de sombra vegetal, refugio o estado de acequias se registran en campo?',
    ejemplos: [
      'Arbolado frondoso con sombra y banco disponible',
      'Exposición solar directa sin resguardo ni sombra',
      'No lo sé',
    ],
  },
  {
    key: 'destinos',
    titulo: '4. Destinos cotidianos en proximidad',
    pregunta:
      '¿Qué equipamientos reales (escuela, CAPS, almacén, parada RedTulum) vincula este tramo?',
    ejemplos: [
      'Conecta plaza barrial, almacén y parada RedTulum',
      'Tramo aislado sin equipamientos de proximidad',
      'No lo sé',
    ],
  },
] as const;

export const LabComunidadYEstacionesModule: React.FC<
  LabComunidadYEstacionesModuleProps
> = ({ activeNodeId, initialSection = 'copiloto', onNavigateHash }) => {
  const [section, setSection] = useState<ComunidadSectionTab>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // --- Copiloto IA Ético Tripartito state ---
  const [nodoKey, setNodoKey] = useState<NodoKeyCorto>(() => mapNodoIdToCorto(activeNodeId));
  const [rolePersona, setRolePersona] = useState<RolePersona>('auditor-hitub');
  const [dominioFoco, setDominioFoco] = useState<DominioFoco>('riesgos_cuencas');
  const [consulta, setConsulta] = useState<string>(
    'Contrastá la vigilancia prestada en alta montaña (M-ALUVIÓN) con las brechas declaradas de la cuenca.'
  );
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState<string | null>(null);
  const [copilotResult, setCopilotResult] = useState<EthicalSynthesisResponse | null>(null);
  const [humanVerdict, setHumanVerdict] = useState<'none' | 'ratificado' | 'contestado'>('none');
  const [disensoNota, setDisensoNota] = useState('');

  useEffect(() => {
    setNodoKey(mapNodoIdToCorto(activeNodeId));
  }, [activeNodeId]);

  // --- Relevamiento 4D ("No lo sé") state ---
  const [relevStep, setRelevStep] = useState<number>(0);
  const [relevAnswers, setRelevAnswers] = useState<Record<string, string>>({
    funcional: '',
    seguridad: '',
    confort: '',
    destinos: '',
  });
  const [relevNote, setRelevNote] = useState('');
  const [relevPreviewFeedback, setRelevPreviewFeedback] = useState<string | null>(null);

  // --- Consola de 5 Estaciones state ---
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

  // --- Auditoría en vivo de rutas del monorepo ---
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditData, setAuditData] = useState<RepoRoutesAuditPayload | null>(null);
  const [showAllApiFiles, setShowAllApiFiles] = useState(false);

  const loadRepoAudit = useCallback(async () => {
    setAuditLoading(true);
    setAuditError(null);
    try {
      const res = await fetch('/api/lab/repo-routes-audit');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      setAuditData(data);
    } catch (err) {
      setAuditError(
        err instanceof Error
          ? err.message
          : 'No se pudo consultar la auditoría de rutas del servidor.'
      );
    } finally {
      setAuditLoading(false);
    }
  }, []);

  useEffect(() => {
    if (section === 'rutas-repo' && !auditData && !auditLoading) {
      loadRepoAudit();
    }
  }, [section, auditData, auditLoading, loadRepoAudit]);

  const handleRunCopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    setCopilotError(null);
    setHumanVerdict('none');
    setDisensoNota('');

    const trimmed = consulta.trim();
    if (trimmed.length < 5) {
      setCopilotError('Ingresá al menos 5 caracteres para consultar al Copiloto Tripartito.');
      return;
    }

    const piiMsg = detectPIIViolation(trimmed);
    if (piiMsg) {
      setCopilotError(piiMsg);
      return;
    }

    setCopilotLoading(true);
    try {
      const res = await fetch('/api/lab/ethical-synthesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodoKey,
          rolePersona,
          dominioFoco,
          consulta: trimmed,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        if (payload?.code === 'GEMINI_KEY_MISSING') {
          setCopilotError(
            'Síntesis IA en pausa honesta (R15): falta GEMINI_API_KEY en los secretos del servidor. Ningún resultado sintético se fabrica sin el modelo real.'
          );
          return;
        }
        throw new Error(payload?.error || `Error HTTP ${res.status}`);
      }
      setCopilotResult(payload);
    } catch (err) {
      setCopilotError(
        err instanceof Error ? err.message : 'Error al ejecutar síntesis ética tripartita.'
      );
    } finally {
      setCopilotLoading(false);
    }
  };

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

  const handleJumpHash = (hash: string) => {
    if (onNavigateHash) {
      onNavigateHash(hash);
    } else {
      window.location.hash = hash;
    }
  };

  const handleValidateRelevPreview = () => {
    const combined = `${Object.values(relevAnswers).join(' ')} ${relevNote}`;
    const pii = detectPIIViolation(combined);
    if (pii) {
      setRelevPreviewFeedback(`Bloqueado por guardia Anti-PII (ADR-027): ${pii}`);
      return;
    }
    const answeredCount = Object.values(relevAnswers).filter((v) => v.trim().length > 0).length;
    setRelevPreviewFeedback(
      `Previsualización válida (sin envío directo público): ${answeredCount}/4 dimensiones completadas en texto plano sin puntajes ni ranking (R15 / Anti-PII).`
    );
  };

  return (
    <div className="space-y-6">
      {/* Navegación interna */}
      <div
        className="flex flex-wrap items-center gap-2 border-b border-[#E7E2D8] pb-4"
        role="tablist"
        aria-label="Submódulos de comunidad, copiloto ético, estaciones y rutas del repositorio"
      >
        {[
          {
            id: 'copiloto' as ComunidadSectionTab,
            label: 'Copiloto IA Ético Tripartito (ADR-004)',
            icon: Bot,
          },
          {
            id: 'comunidad' as ComunidadSectionTab,
            label: 'PPS, Mediadores & Relevamiento 4D',
            icon: GraduationCap,
          },
          {
            id: 'estaciones' as ComunidadSectionTab,
            label: 'Consola 5 Estaciones & 11 Eslabones',
            icon: ClipboardCheck,
          },
          {
            id: 'rutas-repo' as ComunidadSectionTab,
            label: 'Auditoría & Mapa de Rutas del Repo',
            icon: MapPin,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(tab.id)}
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

      {/* 1. COPILOTO IA ÉTICO TRIPARTITO */}
      {section === 'copiloto' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleRunCopilot}
            className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4"
          >
            <div className="space-y-1 border-b border-[#E7E2D8] pb-3.5">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                ADR-004 · Separación Epistémica Obligatoria
              </p>
              <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                Copiloto Territorial Tripartito
              </h2>
              <p className="text-xs text-[#57534E] leading-relaxed">
                Cada síntesis separa por contrato <strong>1) Dato Empírico</strong>,{' '}
                <strong>2) Interpretación Contextual</strong> y{' '}
                <strong>3) Sugerencia Sujeta a Revisión Humana</strong> (con sello SHA-256).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 block">
                <span className="font-mono text-[11px] text-[#57534E] uppercase">Nodo</span>
                <select
                  value={nodoKey}
                  onChange={(e) => setNodoKey(e.target.value as NodoKeyCorto)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-[#1C1917]"
                >
                  <option value="capital">Capital</option>
                  <option value="caucete">Caucete Este</option>
                  <option value="iglesia">Valle de Iglesia</option>
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="font-mono text-[11px] text-[#57534E] uppercase">Persona ética</span>
                <select
                  value={rolePersona}
                  onChange={(e) => setRolePersona(e.target.value as RolePersona)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-[#1C1917]"
                >
                  <option value="auditor-hitub">Auditor HITUB</option>
                  <option value="hidro-cuenca">Especialista Hidro-Cuenca</option>
                  <option value="mediador-seci">Mediador Comunitario SECI</option>
                </select>
              </label>
            </div>

            <label className="space-y-1 block text-xs">
              <span className="font-mono text-[11px] text-[#57534E] uppercase">
                Dominio de contraste
              </span>
              <select
                value={dominioFoco}
                onChange={(e) => setDominioFoco(e.target.value as DominioFoco)}
                className="w-full px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-[#1C1917]"
              >
                <option value="riesgos_cuencas">Riesgos Aluvión, Zonda y Cuencas</option>
                <option value="gis_donut_hqsl">GIS k=5, M-DONUT y Proximidad HQSL</option>
                <option value="morfologico_vial">Morfológico Zwicky, Corredores y DPV</option>
                <option value="comunidad_pps">PPS Curricular, Mediadores y Resguardo</option>
              </select>
            </label>

            <label className="space-y-1 block text-xs">
              <span className="font-mono text-[11px] text-[#57534E] uppercase">
                Consulta territorial (sin PII · máx. 800 caracteres)
              </span>
              <textarea
                rows={4}
                maxLength={800}
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs text-[#1C1917] leading-relaxed"
              />
            </label>

            <div className="flex flex-wrap gap-1.5">
              {[
                '¿Qué implica Z4 como zona única que alimenta las cuencas San Juan y Jáchal?',
                '¿Por qué D11 Educación y D12 Energía actúan como nutrientes en el Zwicky?',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setConsulta(preset)}
                  className="text-[11px] px-2.5 py-1 rounded border border-[#E7E2D8] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F4F0E8] text-left"
                >
                  {preset}
                </button>
              ))}
            </div>

            {copilotError && (
              <div className="p-3 rounded-lg bg-[#FEE2E2]/70 border border-[#991B1B]/30 text-xs text-[#7F1D1D] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{copilotError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={copilotLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524] disabled:opacity-60 min-h-[42px]"
            >
              <Send className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
              <span>
                {copilotLoading
                  ? 'Generando síntesis tripartita...'
                  : 'Ejecutar Síntesis Tripartita IA'}
              </span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            {!copilotResult ? (
              <div className="py-12 text-center space-y-2">
                <Bot className="w-8 h-8 text-[#9A3412] mx-auto" aria-hidden="true" />
                <p className="font-editorial text-base font-semibold text-[#1C1917]">
                  Esperando consulta de síntesis ética
                </p>
                <p className="text-xs text-[#57534E] max-w-md mx-auto leading-relaxed">
                  El endpoint <code className="font-mono">/api/lab/ethical-synthesis</code> nunca
                  sobrescribe hechos verificados ni emite alertas operativas de emergencia.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2D8] pb-3">
                  <span className="text-[11px] font-mono uppercase font-bold text-[#9A3412]">
                    Revisión humana requerida: {copilotResult.requiresHumanReview ? 'SÍ (R8)' : 'NO'}
                  </span>
                  <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
                    SHA-256: {copilotResult.sha256Hash.slice(0, 16)}… ·{' '}
                    {copilotResult.nivelIncertidumbre}
                  </span>
                </div>

                {/* Bloque 1 */}
                <div className="p-4 rounded-xl border border-[#166534]/30 bg-[#F0FDF4]/60 space-y-1">
                  <p className="font-mono text-[11px] uppercase font-bold text-[#166534]">
                    1. Dato Empírico Verificado
                  </p>
                  <p className="text-xs text-[#1C1917] leading-relaxed">
                    {copilotResult.datoEmpirico}
                  </p>
                </div>

                {/* Bloque 2 */}
                <div className="p-4 rounded-xl border border-[#E7E2D8] bg-[#FBF9F5] space-y-1">
                  <p className="font-mono text-[11px] uppercase font-bold text-[#57534E]">
                    2. Interpretación Contextual
                  </p>
                  <p className="text-xs text-[#1C1917] leading-relaxed">
                    {copilotResult.interpretacionContextual}
                  </p>
                </div>

                {/* Bloque 3 */}
                <div className="p-4 rounded-xl border border-[#D97706]/40 bg-[#FEF3C7]/40 space-y-1">
                  <p className="font-mono text-[11px] uppercase font-bold text-[#9A3412]">
                    3. Sugerencia Sujeta a Revisión Humana (no automatizada)
                  </p>
                  <p className="text-xs text-[#1C1917] leading-relaxed">
                    {copilotResult.sugerenciaAccionable}
                  </p>
                </div>

                {copilotResult.fuentesCitadas.length > 0 && (
                  <div className="text-xs space-y-1">
                    <p className="font-mono text-[10px] uppercase text-[#78716C]">
                      Fuentes citadas
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {copilotResult.fuentesCitadas.map((f) => (
                        <span
                          key={f}
                          className="font-mono text-[11px] px-2 py-0.5 rounded border border-[#E7E2D8] bg-[#F4F0E8] text-[#1C1917]"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ratificar / Contestar ADR-018 */}
                <div className="border-t border-[#E7E2D8] pt-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHumanVerdict('ratificado')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                        humanVerdict === 'ratificado'
                          ? 'bg-[#166534] text-white border-[#166534]'
                          : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F0FDF4]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ratificar síntesis en sesión (R8/R9)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHumanVerdict('contestado')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                        humanVerdict === 'contestado'
                          ? 'bg-[#9A3412] text-white border-[#9A3412]'
                          : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#FFF7ED]'
                      }`}
                    >
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Contestar / Abrir disenso (ADR-018)</span>
                    </button>
                  </div>

                  {humanVerdict === 'ratificado' && (
                    <p className="text-xs text-[#166534] font-medium">
                      Ratificación local de sesión registrada. El dictamen oficial se firma desde el
                      Observatorio tras auditoría de pares.
                    </p>
                  )}

                  {humanVerdict === 'contestado' && (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        placeholder="Anotá el motivo epistémico del disenso (ADR-018)..."
                        value={disensoNota}
                        onChange={(e) => setDisensoNota(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs text-[#1C1917]"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. PPS CURRICULAR, MEDIADORES SIN PII Y RELEVAMIENTO 4D */}
      {section === 'comunidad' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* PPS Curricular */}
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                  MVP1-S2 · Prácticas Profesionales Supervisadas (PPS)
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded border border-[#E7E2D8] bg-[#F4F0E8] text-[#57534E]">
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>Escrituras admin-only</span>
                </span>
              </div>
              <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                Articulación Curricular y Contratos PPS sin PII
              </h2>
              <p className="text-xs text-[#44403C] leading-relaxed">
                Cada práctica universitaria acreditada vincula nodo territorial, asignatura o
                competencia LIC-R3 y entregable verificable sin exponer legajos ni datos personales
                de estudiantes.
              </p>
              <div className="p-3 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-xs space-y-1 font-mono text-[#57534E]">
                <div>Rutas API: GET /api/pps · GET /api/curricular</div>
                <div>Estado R15: 0 prácticas publicadas = vacío declarado honesto (sin relleno)</div>
              </div>
            </div>

            {/* Mediadores sin PII */}
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                  ADR-027 · Red de Mediadores Comunitarios
                </p>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-[#9A3412]/40 bg-[#FFF7ED] text-[#9A3412]">
                  0 vigentes (R15)
                </span>
              </div>
              <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                Mediadores Territoriales sin PII ni Promesas de Obra
              </h2>
              <p className="text-xs text-[#44403C] leading-relaxed">
                Los mediadores figuran por rol territorial y subnodo público jamás por nombre
                civil, teléfono ni domicilio privado. Si{' '}
                <code className="font-mono">convenio_id</code> es <code className="font-mono">null</code>,
                el registro se rotula explícitamente «sin instrumento firmado».
              </p>
              <div className="p-3 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-xs space-y-1 font-mono text-[#57534E]">
                <div>Ruta API: GET /api/mediadores (alta protegida por rol admin)</div>
                <div>Política: Ley 25.326 · 0 mediadores vigentes = vacío honesto R15</div>
              </div>
            </div>
          </div>

          {/* Relevamiento 4 Dimensiones ("No lo sé") */}
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#E7E2D8] pb-3.5">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                  Relevamiento 4 Dimensiones · Anti-Ranking & Botón «No lo sé»
                </p>
                <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
                  Instrumento de Campo en Texto Libre (Sin Escalas Numéricas ni Ranking de Calles)
                </h3>
              </div>
              <span className="font-mono text-xs text-[#57534E]">
                Dimensión {relevStep + 1} de {RELEVAMIENTO_DIMENSIONS.length}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RELEVAMIENTO_DIMENSIONS.map((dim, idx) => {
                const answered = relevAnswers[dim.key]?.trim().length > 0;
                return (
                  <button
                    key={dim.key}
                    type="button"
                    onClick={() => setRelevStep(idx)}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                      relevStep === idx
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-[#FBF9F5] text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                    }`}
                  >
                    <div className="font-semibold truncate">{dim.titulo}</div>
                    <div
                      className={`font-mono text-[10px] mt-0.5 ${
                        relevStep === idx
                          ? 'text-[#FDBA74]'
                          : answered
                          ? 'text-[#166534]'
                          : 'text-[#78716C]'
                      }`}
                    >
                      {answered ? 'Completada' : 'Sin completar'}
                    </div>
                  </button>
                );
              })}
            </div>

            {(() => {
              const currentDim = RELEVAMIENTO_DIMENSIONS[relevStep];
              return (
                <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E7E2D8] space-y-3">
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-[#1C1917]">{currentDim.titulo}</h4>
                    <p className="text-xs text-[#57534E]">{currentDim.pregunta}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {currentDim.ejemplos.map((ej) => (
                      <button
                        key={ej}
                        type="button"
                        onClick={() =>
                          setRelevAnswers((prev) => ({ ...prev, [currentDim.key]: ej }))
                        }
                        className={`px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                          ej === 'No lo sé'
                            ? 'bg-[#FEF3C7]/70 border-[#D97706]/40 text-[#78350F] font-semibold'
                            : 'bg-white border-[#E7E2D8] text-[#1C1917] hover:bg-[#F4F0E8]'
                        }`}
                      >
                        {ej === 'No lo sé' ? 'Marcar «No lo sé» (R15 válido)' : ej}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={2}
                    value={relevAnswers[currentDim.key]}
                    onChange={(e) =>
                      setRelevAnswers((prev) => ({
                        ...prev,
                        [currentDim.key]: e.target.value,
                      }))
                    }
                    placeholder="Observación descriptiva en texto plano (sin nombres propios ni teléfonos)..."
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E2D8] bg-white text-xs text-[#1C1917]"
                  />
                </div>
              );
            })()}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <input
                type="text"
                value={relevNote}
                onChange={(e) => setRelevNote(e.target.value)}
                placeholder="Contexto territorial adicional (ej. esquina pública o parada RedTulum)..."
                className="flex-1 px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs text-[#1C1917]"
              />
              <button
                type="button"
                onClick={handleValidateRelevPreview}
                className="px-4 py-2 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] shrink-0 min-h-[38px]"
              >
                Validar ficha sin PII (vista previa)
              </button>
            </div>

            {relevPreviewFeedback && (
              <div className="p-3 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs text-[#1C1917]">
                {relevPreviewFeedback}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. CONSOLA DE 5 ESTACIONES × 4 LENTES & 11 ESLABONES */}
      {section === 'estaciones' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-[#E7E2D8] pb-3.5">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                  Consola de Inspección Sistémica · 4 Lentes Cognitivas
                </p>
                <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
                  5 Estaciones de Auditoría & Flujo Vertical de 11 Eslabones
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
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-[#E7E2D8] bg-white text-[#57534E] shrink-0">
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
                  <p className="font-mono text-[11px] text-[#78716C] pt-1">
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

          {/* 11 Eslabones del flujo vertical E2E */}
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
      )}

      {/* 4. AUDITORÍA & MAPA DE RUTAS DEL MONOREPO */}
      {section === 'rutas-repo' && (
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
                onClick={loadRepoAudit}
                disabled={auditLoading}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs font-semibold text-[#1C1917] hover:bg-[#F4F0E8] disabled:opacity-60 shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#9A3412] ${auditLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Auditar árbol del repo ahora</span>
              </button>
            </div>

            {auditError && (
              <div className="p-3 rounded-lg bg-[#FEE2E2]/70 border border-[#991B1B]/30 text-xs text-[#7F1D1D]">
                {auditError}
              </div>
            )}

            {auditData && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-center">
                  <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
                    <div className="text-xl font-bold text-[#1C1917] tabular-nums">
                      {auditData.apiRoutesCount}
                    </div>
                    <div className="text-[10px] uppercase text-[#57534E]">
                      Módulos API (apps/api/src/routes)
                    </div>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
                    <div className="text-xl font-bold text-[#1C1917] tabular-nums">
                      {auditData.webComponentEntriesCount}
                    </div>
                    <div className="text-[10px] uppercase text-[#57534E]">
                      Superficies web (apps/web/src/components)
                    </div>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5]">
                    <div className="text-xl font-bold text-[#1C1917] tabular-nums">
                      {auditData.webLabEntriesCount}
                    </div>
                    <div className="text-[10px] uppercase text-[#57534E]">
                      Módulos Lab originales (apps/web/src/lab)
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg border border-[#E7E2D8] bg-[#F4F0E8]/60 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1C1917]">{auditData.regla}</span>
                    <button
                      type="button"
                      onClick={() => setShowAllApiFiles((v) => !v)}
                      className="font-mono text-[11px] text-[#9A3412] underline shrink-0"
                    >
                      {showAllApiFiles
                        ? 'Ocultar lista de archivos API'
                        : `Ver ${auditData.apiRoutesCount} archivos API`}
                    </button>
                  </div>
                  {showAllApiFiles && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {auditData.apiRouteFiles.map((file) => (
                        <span
                          key={file}
                          className="font-mono text-[11px] px-2 py-0.5 rounded bg-white border border-[#E7E2D8] text-[#1C1917]"
                        >
                          {file}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tabla completa de mapeo de pantallas */}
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
                        <div className="font-mono text-[11px] text-[#78716C]">
                          {entry.superficieOriginal}
                        </div>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-[#44403C]">
                        {entry.rutasApiMonorepo.join(' · ')}
                      </td>
                      <td className="p-3 font-mono text-[10px]">
                        <span
                          className={`px-2 py-0.5 rounded border whitespace-nowrap ${
                            entry.estadoRecuperacion === 'integrado_vivo'
                              ? 'bg-[#DCFCE7] text-[#166534] border-[#166534]/30'
                              : entry.estadoRecuperacion === 'integrado_lab'
                              ? 'bg-[#FFF7ED] text-[#9A3412] border-[#9A3412]/30'
                              : 'bg-[#F4F0E8] text-[#57534E] border-[#E7E2D8]'
                          }`}
                        >
                          {entry.estadoRecuperacion}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleJumpHash(entry.hashDestinoSpa)}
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
      )}
    </div>
  );
};
