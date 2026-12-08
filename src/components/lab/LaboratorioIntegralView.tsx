import React, { useEffect, useState } from 'react';
import {
  Camera,
  CloudRainWind,
  Compass,
  Layers,
  Bot,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import { StreetViewLabDashboard } from '../streetview-lab/StreetViewLabDashboard';
import { LabRiesgosYCuencasModule } from './LabRiesgosYCuencasModule';
import { LabGisYDonutModule } from './LabGisYDonutModule';
import { LabMorfologicoYTerritorioModule } from './LabMorfologicoYTerritorioModule';
import { LabComunidadYEstacionesModule } from './LabComunidadYEstacionesModule';

export type LabSubTab =
  | 'streetview'
  | 'riesgos-cuencas'
  | 'gis-donut'
  | 'morfologico-vial'
  | 'comunidad-estaciones'
  | 'rutas-repo';

export interface StreetViewLaunchPoint {
  nodoId: NodoId;
  lat: number;
  lng: number;
  nombre: string;
  direccion: string;
}

interface LaboratorioIntegralViewProps {
  activeNodeId: NodoId;
  onChangeNode: (id: NodoId) => void;
  initialSubTab?: LabSubTab;
  onSubTabChange?: (tab: LabSubTab) => void;
  streetViewLaunch?: StreetViewLaunchPoint | null;
  onNavigateHash?: (hash: string) => void;
}

const LAB_TABS: Array<{
  id: LabSubTab;
  label: string;
  shortDesc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'streetview',
    label: 'Street View & IA T0→T1',
    shortDesc: 'Inspección multimodal con SHA-256',
    icon: Camera,
  },
  {
    id: 'riesgos-cuencas',
    label: 'Riesgos & Cuencas',
    shortDesc: 'M-ALUVIÓN, M-ZONDA y M-CUENCAS',
    icon: CloudRainWind,
  },
  {
    id: 'gis-donut',
    label: 'GIS k=5, Donut & HQSL',
    shortDesc: 'ADR-069, 4 marcos y matriz 6×3',
    icon: Compass,
  },
  {
    id: 'morfologico-vial',
    label: 'Morfológico & Vial',
    shortDesc: 'Zwicky 12×66, Corredores y DPV',
    icon: Layers,
  },
  {
    id: 'comunidad-estaciones',
    label: 'Copiloto, PPS & Estaciones',
    shortDesc: 'IA Tripartita, 4D y 5 Estaciones',
    icon: Bot,
  },
  {
    id: 'rutas-repo',
    label: 'Rutas & Pantallas Repo',
    shortDesc: 'Auditoría viva del monorepo',
    icon: MapPin,
  },
];

export const LaboratorioIntegralView: React.FC<LaboratorioIntegralViewProps> = ({
  activeNodeId,
  onChangeNode,
  initialSubTab = 'riesgos-cuencas',
  onSubTabChange,
  streetViewLaunch = null,
  onNavigateHash,
}) => {
  const [activeTab, setActiveTab] = useState<LabSubTab>(
    streetViewLaunch ? 'streetview' : initialSubTab
  );

  useEffect(() => {
    setActiveTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (streetViewLaunch) {
      setActiveTab('streetview');
    }
  }, [streetViewLaunch]);

  const handleTabSelect = (tab: LabSubTab) => {
    setActiveTab(tab);
    onSubTabChange?.(tab);
  };

  return (
    <section
      className="space-y-6"
      aria-label="Laboratorio Territorial Integral DELocalSoy.AR"
    >
      {/* Cabecera Editorial del Laboratorio */}
      <header className="border-b border-[#E7E2D8] pb-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
              Superficie Transversal #lab · Epistemología R15 · Sin Ranking Entre Nodos
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight">
              Laboratorio Territorial, Riesgos & Prospectiva
            </h1>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Reúne todos los módulos experimentales y de contraste empírico del monorepo bajo
              reglas estrictas: <code className="font-mono">null ≠ 0</code>, k-anonimato{' '}
              <code className="font-mono">k ≥ 5</code>, cero PII (ADR-027) y separación tripartita
              en síntesis asistida (ADR-004).
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#F4F0E8] border border-[#E7E2D8] text-[11px] text-[#44403C] max-w-sm flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Límite operativo:</strong> la plataforma documenta, contrasta y enlaza
              fuentes oficiales; Defensa Civil, SMN y COPRE emiten las alertas públicas.
            </span>
          </div>
        </div>

        {/* Pestañas de disciplinas del Laboratorio */}
        <nav
          aria-label="Módulos del Laboratorio Integral"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
          role="tablist"
        >
          {LAB_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabSelect(tab.id)}
                className={`text-left p-3 rounded-xl border transition-colors flex flex-col justify-between gap-1 min-h-[68px] ${
                  isActive
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#FDBA74]' : 'text-[#9A3412]'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-[10px] font-mono uppercase ${
                      isActive ? 'text-white/70' : 'text-[#78716C]'
                    }`}
                  >
                    #{tab.id === 'rutas-repo' ? 'rutas' : tab.id.split('-')[0]}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-semibold leading-tight">{tab.label}</div>
                  <div
                    className={`text-[10px] mt-0.5 truncate ${
                      isActive ? 'text-white/80' : 'text-[#57534E]'
                    }`}
                  >
                    {tab.shortDesc}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Contenido de cada disciplina */}
      {activeTab === 'streetview' && (
        <StreetViewLabDashboard
          activeNodeId={activeNodeId}
          onChangeNode={onChangeNode}
          launchPoint={streetViewLaunch}
        />
      )}

      {activeTab === 'riesgos-cuencas' && <LabRiesgosYCuencasModule />}

      {activeTab === 'gis-donut' && <LabGisYDonutModule />}

      {activeTab === 'morfologico-vial' && (
        <LabMorfologicoYTerritorioModule activeNodeId={activeNodeId} />
      )}

      {activeTab === 'comunidad-estaciones' && (
        <LabComunidadYEstacionesModule
          activeNodeId={activeNodeId}
          initialSection="copiloto"
          onNavigateHash={onNavigateHash}
        />
      )}

      {activeTab === 'rutas-repo' && (
        <LabComunidadYEstacionesModule
          activeNodeId={activeNodeId}
          initialSection="rutas-repo"
          onNavigateHash={onNavigateHash}
        />
      )}
    </section>
  );
};
