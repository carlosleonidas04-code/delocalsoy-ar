/**
 * design/BaseConsolidadaPrototype.tsx
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Prototipo de Base Consolidada y Paleta Epistémica Honesta
 * Lote 1 «Caucete Estético» & Canvas Maestro · Conforme WCAG AA
 * -----------------------------------------------------------------------------
 */

import React from 'react';

export const HONEST_EPISTEMIC_STATES_PALETTE = {
  validado: {
    id: 'validado',
    nombre: 'Acreditado / Terreno',
    colorHex: '#4ADE80',
    contrasteHex: '#14532D',
    bgRgba: 'rgba(74, 222, 128, 0.12)',
    borderStyle: 'solid',
    borderWidth: '2px',
    glyph: '✓',
    microcopy: 'Acreditado criptográficamente · R15',
    descripcion: 'Verificado mediante relevo en territorio o fuente catastral oficial T1-T2.'
  },
  sintetico: {
    id: 'sintetico',
    nombre: 'Sintético / Inferencia',
    colorHex: '#FFC72C',
    contrasteHex: '#78350F',
    bgRgba: 'rgba(255, 199, 44, 0.12)',
    borderStyle: 'dashed',
    borderWidth: '1.5px',
    glyph: '◇',
    microcopy: 'Inferencia heurística / Estimación',
    descripcion: 'Generado por modelo probabilístico, IA o estimación estadística de red.'
  },
  comunitario: {
    id: 'comunitario',
    nombre: 'Comunitario / Vecinal',
    colorHex: '#75AADB',
    contrasteHex: '#1E3A8A',
    bgRgba: 'rgba(117, 170, 219, 0.12)',
    borderStyle: 'dotted',
    borderWidth: '1.5px',
    borderRadius: '0.44rem',
    glyph: '◈',
    microcopy: 'Aporte territorial de asamblea',
    descripcion: 'Registrado por asambleas barriales, productores locales o mapeo participativo.'
  },
  pendiente: {
    id: 'pendiente',
    nombre: 'Pendiente de Auditoría',
    colorHex: '#F2A71B',
    contrasteHex: '#78350F',
    bgRgba: 'rgba(242, 167, 27, 0.12)',
    borderStyle: 'dashed',
    borderWidth: '1px',
    glyph: '◐',
    microcopy: 'Relevo en curso / Pendiente R9',
    descripcion: 'En proceso de verificación técnica o contrastación en territorio.'
  }
} as const;

export type HonestStateKey = keyof typeof HONEST_EPISTEMIC_STATES_PALETTE;

export interface BaseConsolidadaItem {
  id: string;
  titulo: string;
  subtitulo: string;
  nodo: string;
  estado: HonestStateKey;
  coordenada: { lat: number; lng: number };
  detalles: string;
}

export const BaseConsolidadaPrototype: React.FC<{ items?: BaseConsolidadaItem[] }> = ({ items = [] }) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-stone-200 pb-4">
        <h3 className="text-lg font-bold text-stone-900">Demostrador de Base Consolidada Epistémica</h3>
        <p className="text-sm text-stone-600">
          Validación en vivo de las 4 señales independientes: color, geometría de borde, glifo y microcopia.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {(Object.keys(HONEST_EPISTEMIC_STATES_PALETTE) as HonestStateKey[]).map((key) => {
          const cfg = HONEST_EPISTEMIC_STATES_PALETTE[key];
          return (
            <div
              key={key}
              style={{
                backgroundColor: cfg.bgRgba,
                borderColor: cfg.colorHex,
                borderStyle: cfg.borderStyle as any,
                borderWidth: cfg.borderWidth,
                borderRadius: 'borderRadius' in cfg ? (cfg as any).borderRadius : '0.5rem'
              }}
              className="p-4 transition-all duration-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold tracking-wider uppercase" style={{ color: cfg.contrasteHex }}>
                  {cfg.nombre}
                </span>
                <span className="text-base select-none" aria-hidden="true" style={{ color: cfg.colorHex }}>
                  {cfg.glyph}
                </span>
              </div>
              <p className="text-xs font-medium italic mb-2" style={{ color: cfg.contrasteHex }}>
                {cfg.microcopy}
              </p>
              <p className="text-xs text-stone-700 leading-relaxed">
                {cfg.descripcion}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
