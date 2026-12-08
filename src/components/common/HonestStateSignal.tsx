import React from 'react';
import { Check, Users, Clock, Sparkles } from 'lucide-react';

export type CanonicalHonestState = 'validado' | 'comunitario' | 'pendiente' | 'sintetico';
export type LegacyHonestState = 'verified' | 'community_validated' | 'pending' | 'synthetic_demo';

export function normalizeHonestState(
  raw: CanonicalHonestState | LegacyHonestState
): CanonicalHonestState {
  switch (raw) {
    case 'verified':
    case 'validado':
      return 'validado';
    case 'community_validated':
    case 'comunitario':
      return 'comunitario';
    case 'pending':
    case 'pendiente':
      return 'pendiente';
    case 'synthetic_demo':
    case 'sintetico':
      return 'sintetico';
  }
}

export const HONEST_STATE_SPECS: Record<
  CanonicalHonestState,
  {
    glyph: string;
    shortLabel: string;
    fullLabel: string;
    microcopy: string;
    strokeClass: string;
    textClass: string;
    ruleStyle: string;
  }
> = {
  validado: {
    glyph: '✓',
    shortLabel: 'Validado T1',
    fullLabel: 'Acreditado Oficial (T1)',
    microcopy: 'Fuente primaria contrastada o trazabilidad verificada.',
    strokeClass: 'border-b-2 border-solid border-[#15803D]',
    textClass: 'text-[#166534]',
    ruleStyle: 'border-solid border-[#15803D]',
  },
  comunitario: {
    glyph: '◈',
    shortLabel: 'Comunitario T3',
    fullLabel: 'Validación Comunitaria (T3)',
    microcopy: 'Aporte vecinal, asamblea o crónica institucional verificable.',
    strokeClass: 'border-b-2 border-dotted border-[#9A3412]',
    textClass: 'text-[#9A3412]',
    ruleStyle: 'border-dotted border-[#9A3412]',
  },
  pendiente: {
    glyph: '◐',
    shortLabel: 'Pendiente R9',
    fullLabel: 'Relevo Pendiente (T4 / R9)',
    microcopy: 'Fuente secundaria o expediente en trámite sin validación presencial.',
    strokeClass: 'border-b-2 border-dashed border-[#57534E]',
    textClass: 'text-[#44403C]',
    ruleStyle: 'border-dashed border-[#78716C]',
  },
  sintetico: {
    glyph: '◇',
    shortLabel: '[SINTÉTICO]',
    fullLabel: 'Inferencia o Demo [SINTÉTICO]',
    microcopy: 'Estimación heurística o escenario ilustrativo debidamente rotulado.',
    strokeClass: 'border-b-2 border-dashed border-[#B45309]',
    textClass: 'text-[#92400E]',
    ruleStyle: 'border-dashed border-[#B45309]',
  },
};

interface HonestStateSignalProps {
  state: CanonicalHonestState | LegacyHonestState;
  compact?: boolean;
  showMicrocopy?: boolean;
}

/**
 * Señal epistémica de 4 canales (Glifo + Trazo tipográfico + Color + Microcopia)
 * conforme ADR-034, sin pills estáticos ni indicadores pulsantes.
 */
export const HonestStateSignal: React.FC<HonestStateSignalProps> = ({
  state,
  compact = false,
  showMicrocopy = false,
}) => {
  const normalized = normalizeHonestState(state);
  const spec = HONEST_STATE_SPECS[normalized];

  const Icon =
    normalized === 'validado'
      ? Check
      : normalized === 'comunitario'
        ? Users
        : normalized === 'pendiente'
          ? Clock
          : Sparkles;

  return (
    <span
      className="inline-flex flex-col gap-0.5 align-middle"
      title={`${spec.fullLabel} — ${spec.microcopy}`}
    >
      <span
        className={`inline-flex items-center gap-1.5 pb-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap ${spec.textClass} ${spec.strokeClass}`}
      >
        <span aria-hidden="true" className="font-mono text-xs leading-none">
          {spec.glyph}
        </span>
        <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>{compact ? spec.shortLabel : spec.fullLabel}</span>
      </span>
      {showMicrocopy && (
        <span className="text-[11px] text-[#57534E] leading-snug">{spec.microcopy}</span>
      )}
    </span>
  );
};
