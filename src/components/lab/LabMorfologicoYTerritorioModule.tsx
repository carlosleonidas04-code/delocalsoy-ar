import React, { useState } from 'react';
import {
  Briefcase,
  HeartPulse,
  Layers,
  Mountain,
  Route as RouteIcon,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import { LabCorredoresYRn150Panel } from './LabCorredoresYRn150Panel';
import { LabDpvSaludYOportunidadesPanel } from './LabDpvSaludYOportunidadesPanel';
import { LabMorfologicoZwickyPanel } from './LabMorfologicoZwickyPanel';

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
  const activeShortNode = mapNodoIdToShortKey(activeNodeId);

  return (
    <div className="space-y-6">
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

      {subTab === 'morfologico' && <LabMorfologicoZwickyPanel />}

      {(subTab === 'corredores' || subTab === 'rn150') && (
        <LabCorredoresYRn150Panel mode={subTab} activeShortNode={activeShortNode} />
      )}

      {(subTab === 'dpv-salud' || subTab === 'oportunidades-bi') && (
        <LabDpvSaludYOportunidadesPanel mode={subTab} />
      )}
    </div>
  );
};
