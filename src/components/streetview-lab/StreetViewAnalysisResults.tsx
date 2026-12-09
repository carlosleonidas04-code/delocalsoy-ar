import React from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Save,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type {
  AuditoriaTemporalEspacial,
  EstadoHonesto,
  ResultadoComparacionTemporal,
  ResultadoEvaluacionIA,
} from './streetViewLabData';

export interface SpatialDimensionRow {
  key: string;
  label: string;
  score: number;
  delta: number | null;
  note: string;
}

interface StreetViewAnalysisResultsProps {
  evalResult: ResultadoEvaluacionIA | null;
  compareResult: ResultadoComparacionTemporal | null;
  previousAuditForPoint: AuditoriaTemporalEspacial | null;
  baseEpochDate: string;
  captureDate: string;
  hasFieldImage: boolean;
  activeDimensions: SpatialDimensionRow[];
  draftMissionNotes: string;
  onChangeMissionNotes: (val: string) => void;
  draftHonestState: EstadoHonesto;
  onChangeHonestState: (val: EstadoHonesto) => void;
  draftVisibility: 'public' | 'private';
  onChangeVisibility: (val: 'public' | 'private') => void;
  savingCloud: boolean;
  onSaveToCloud: () => void;
  user: User | null;
  saveFeedback: { type: 'ok' | 'err'; msg: string } | null;
}

export const StreetViewAnalysisResults: React.FC<StreetViewAnalysisResultsProps> = ({
  evalResult,
  compareResult,
  previousAuditForPoint,
  baseEpochDate,
  captureDate,
  hasFieldImage,
  activeDimensions,
  draftMissionNotes,
  onChangeMissionNotes,
  draftHonestState,
  onChangeHonestState,
  draftVisibility,
  onChangeVisibility,
  savingCloud,
  onSaveToCloud,
  user,
  saveFeedback,
}) => {
  if (!evalResult && !compareResult) return null;

  const compositeScore = evalResult ? evalResult.compositeScore : compareResult!.compositeT1;
  const alignedPillars = evalResult ? evalResult.alignedPillars : compareResult!.alignedPillars;
  const aiSummary = evalResult ? evalResult.aiSummary : compareResult!.aiSummary;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 border border-[#E7E2D8] rounded-lg p-5 space-y-2 bg-[#FBF9F5]">
          <span className="text-xs font-mono text-[#57534E]">
            Índice de Valoración Espacial
          </span>
          <div className="flex items-baseline gap-3 tabular-nums">
            <span className="text-4xl font-extrabold text-[#1C1917]">{compositeScore}</span>
            <span className="text-sm font-mono text-[#57534E]">/ 100</span>
            {compareResult && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-mono font-bold ${
                  compareResult.deltaComposite > 0
                    ? 'text-emerald-700'
                    : compareResult.deltaComposite < 0
                    ? 'text-rose-700'
                    : 'text-[#57534E]'
                }`}
              >
                {compareResult.deltaComposite > 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : compareResult.deltaComposite < 0 ? (
                  <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {compareResult.deltaComposite > 0
                  ? `+${compareResult.deltaComposite}`
                  : compareResult.deltaComposite}{' '}
                pts
              </span>
            )}
          </div>
          <p className="text-xs font-semibold text-[#1C1917]">
            {compareResult
              ? `Trayectoria: ${compareResult.trajectoryLabel}`
              : previousAuditForPoint
              ? `Referencia anterior guardada: ${previousAuditForPoint.compositeScore}/100`
              : 'Línea base inicial del punto'}
          </p>
        </div>

        <div className="lg:col-span-8 space-y-3">
          <div>
            <h3 className="text-xs font-mono text-[#57534E]">Diagnóstico Visual Observable</h3>
            <p className="text-sm text-[#1C1917] leading-relaxed mt-1">{aiSummary}</p>
          </div>

          {compareResult && compareResult.temporalChanges.length > 0 && (
            <div className="pt-2 border-t border-[#E7E2D8]">
              <h4 className="text-xs font-mono text-[#57534E] mb-1.5">
                Cambios detectados entre {baseEpochDate || 'T0'} y{' '}
                {hasFieldImage ? 'Campo actual' : captureDate || 'T1'}
              </h4>
              <ul className="space-y-1 text-xs text-[#44403C] list-disc pl-4">
                {compareResult.temporalChanges.map((chg, i) => (
                  <li key={i}>{chg}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* 4 Dimensiones Espaciales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {activeDimensions.map((dim) => (
          <div
            key={dim.key}
            className="border border-[#E7E2D8] rounded-lg p-4 space-y-2.5 bg-white"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-semibold text-[#1C1917] leading-snug">{dim.label}</p>
              <span className="text-sm font-mono font-bold text-[#1C1917] tabular-nums shrink-0">
                {Math.round(dim.score)}
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#F4F0E8] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1C1917] rounded-full"
                style={{ width: `${Math.max(0, Math.min(100, dim.score))}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-[#57534E] tabular-nums">
              <span>
                {dim.delta !== null
                  ? `Δ ${dim.delta >= 0 ? '+' : ''}${dim.delta} pts`
                  : 'Escala 0–100'}
              </span>
            </div>
            <p className="text-xs text-[#57534E] leading-relaxed">{dim.note}</p>
          </div>
        ))}
      </div>

      {/* Revisión del Auditor, Alineación Visión/Misión/Objetivos y Guardado en Nube */}
      <div className="border-t border-[#E7E2D8] pt-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 space-y-1.5">
            <label
              htmlFor="sv-mission-notes"
              className="text-xs font-semibold text-[#1C1917] block"
            >
              Vinculación con Visión, Misión y Objetivos de DELocalSoy.AR
            </label>
            <textarea
              id="sv-mission-notes"
              rows={3}
              maxLength={990}
              value={draftMissionNotes}
              onChange={(e) => onChangeMissionNotes(e.target.value)}
              className="w-full text-xs text-[#1C1917] border border-[#E7E2D8] rounded-lg p-3 focus:outline-none focus:border-[#1C1917]"
            />
            <p className="text-[11px] font-mono text-[#57534E]">
              Pilares vinculados: {alignedPillars.join(' · ')}
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
            <div className="space-y-1.5">
              <label
                htmlFor="sv-honest-state"
                className="text-xs font-semibold text-[#1C1917] block"
              >
                Estado Epistémico (ADR-034)
              </label>
              <select
                id="sv-honest-state"
                value={draftHonestState}
                onChange={(e) => onChangeHonestState(e.target.value as EstadoHonesto)}
                className="w-full text-xs bg-white border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
              >
                <option value="validado">✓ Acreditado / Terreno</option>
                <option value="comunitario">◈ Comunitario / Vecinal</option>
                <option value="sintetico">◇ Sintético / Inferencia IA</option>
                <option value="pendiente">◐ Pendiente de verificación</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="sv-visibility"
                className="text-xs font-semibold text-[#1C1917] block"
              >
                Visibilidad en Repositorio Federado
              </label>
              <select
                id="sv-visibility"
                value={draftVisibility}
                onChange={(e) => onChangeVisibility(e.target.value as 'public' | 'private')}
                className="w-full text-xs bg-white border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
              >
                <option value="public">Público (Red DELocalSoy.AR)</option>
                <option value="private">Privado (Solo mi cuenta)</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={savingCloud}
                onClick={onSaveToCloud}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-60 whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {savingCloud
                    ? 'Firmando y guardando...'
                    : 'Firmar SHA-256 y guardar en la nube'}
                </span>
              </button>
              {!user && (
                <span className="text-[11px] text-[#57534E]">
                  Requiere iniciar sesión con Google arriba.
                </span>
              )}
            </div>
          </div>
        </div>

        {saveFeedback && (
          <div
            role="status"
            className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
              saveFeedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {saveFeedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            )}
            <span>{saveFeedback.msg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
