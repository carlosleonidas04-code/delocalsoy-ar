import React from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  RefreshCw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import type { NodoId } from '../../../packages/contracts/src/index';

export type NodoKeyCorto = 'capital' | 'caucete' | 'iglesia';
export type RolePersona = 'hidro-cuenca' | 'mediador-seci' | 'auditor-hitub';
export type DominioFoco =
  | 'riesgos_cuencas'
  | 'gis_donut_hqsl'
  | 'morfologico_vial'
  | 'comunidad_pps';

export interface EthicalSynthesisResponse {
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

export function mapNodoIdToCorto(nodoId: NodoId): NodoKeyCorto {
  if (nodoId === 'nodo-caucete-este') return 'caucete';
  if (nodoId === 'nodo-valle-de-iglesia') return 'iglesia';
  return 'capital';
}

interface LabCopilotoTripartitoPanelProps {
  nodoKey: NodoKeyCorto;
  onChangeNodoKey: (val: NodoKeyCorto) => void;
  rolePersona: RolePersona;
  onChangeRolePersona: (val: RolePersona) => void;
  dominioFoco: DominioFoco;
  onChangeDominioFoco: (val: DominioFoco) => void;
  consulta: string;
  onChangeConsulta: (val: string) => void;
  copilotLoading: boolean;
  copilotError: string | null;
  copilotResult: EthicalSynthesisResponse | null;
  humanVerdict: 'none' | 'ratificado' | 'contestado';
  onChangeHumanVerdict: (val: 'none' | 'ratificado' | 'contestado') => void;
  disensoNota: string;
  onChangeDisensoNota: (val: string) => void;
  onRunCopilot: (e?: React.FormEvent) => void;
}

export const LabCopilotoTripartitoPanel: React.FC<LabCopilotoTripartitoPanelProps> = ({
  nodoKey,
  onChangeNodoKey,
  rolePersona,
  onChangeRolePersona,
  dominioFoco,
  onChangeDominioFoco,
  consulta,
  onChangeConsulta,
  copilotLoading,
  copilotError,
  copilotResult,
  humanVerdict,
  onChangeHumanVerdict,
  disensoNota,
  onChangeDisensoNota,
  onRunCopilot,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <form
        onSubmit={onRunCopilot}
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
              onChange={(e) => onChangeNodoKey(e.target.value as NodoKeyCorto)}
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
              onChange={(e) => onChangeRolePersona(e.target.value as RolePersona)}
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
            onChange={(e) => onChangeDominioFoco(e.target.value as DominioFoco)}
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
            onChange={(e) => onChangeConsulta(e.target.value)}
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
              onClick={() => onChangeConsulta(preset)}
              className="text-[11px] px-2.5 py-1 rounded border border-[#E7E2D8] bg-[#FBF9F5] text-[#44403C] hover:bg-[#F4F0E8] text-left"
            >
              {preset}
            </button>
          ))}
        </div>

        {copilotError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-[#FEE2E2]/70 border border-[#991B1B]/30 text-xs text-[#7F1D1D] flex items-start justify-between gap-2"
          >
            <span className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{copilotError}</span>
            </span>
            <button
              type="button"
              disabled={copilotLoading}
              onClick={() => onRunCopilot()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#991B1B]/40 bg-white text-[#7F1D1D] font-semibold hover:bg-[#FEF2F2] shrink-0"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Reintentar</span>
            </button>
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
        {copilotLoading ? (
          <div className="space-y-3 animate-pulse" aria-label="Cargando síntesis tripartita">
            <div className="h-5 w-2/3 rounded bg-[#F4F0E8]" />
            <div className="h-24 rounded-xl bg-[#F0FDF4]/80 border border-[#166534]/15" />
            <div className="h-24 rounded-xl bg-[#FBF9F5] border border-[#E7E2D8]" />
            <div className="h-24 rounded-xl bg-[#FEF3C7]/40 border border-[#D97706]/20" />
          </div>
        ) : !copilotResult ? (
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

            <div className="p-4 rounded-xl border border-[#166534]/30 bg-[#F0FDF4]/60 space-y-1">
              <p className="font-mono text-[11px] uppercase font-bold text-[#166534]">
                1. Dato Empírico Verificado
              </p>
              <p className="text-xs text-[#1C1917] leading-relaxed">
                {copilotResult.datoEmpirico}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-[#E7E2D8] bg-[#FBF9F5] space-y-1">
              <p className="font-mono text-[11px] uppercase font-bold text-[#57534E]">
                2. Interpretación Contextual
              </p>
              <p className="text-xs text-[#1C1917] leading-relaxed">
                {copilotResult.interpretacionContextual}
              </p>
            </div>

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
                <p className="font-mono text-[10px] uppercase text-[#57534E]">Fuentes citadas</p>
                <p className="font-mono text-[11px] text-[#1C1917]">
                  {copilotResult.fuentesCitadas.join(' · ')}
                </p>
              </div>
            )}

            <div className="border-t border-[#E7E2D8] pt-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeHumanVerdict('ratificado')}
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
                  onClick={() => onChangeHumanVerdict('contestado')}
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
                    onChange={(e) => onChangeDisensoNota(e.target.value)}
                    aria-label="Motivo epistémico del disenso"
                    className="w-full px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs text-[#1C1917]"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
