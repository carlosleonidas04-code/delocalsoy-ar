import React, { useCallback, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  Compass,
  Store,
  Route as RouteIcon,
  FlaskConical,
  BookOpen,
  LogIn,
  LogOut,
  Eye,
} from 'lucide-react';
import {
  NodoId,
  PROTOCOLO_ACTUAL,
  SRID_CANONICO,
} from '../packages/contracts/src/index';
import {
  TerritorialErrorBoundary,
  useFirebaseAuth,
} from './components/common/FirebaseContext';
import { AtlasVivoView } from './components/atlas/AtlasVivoView';
import { VidrieraLocalView } from './components/vidriera/VidrieraLocalView';
import { RutasYLabView } from './components/rutas-lab/RutasYLabView';
import {
  LaboratorioIntegralView,
  LabSubTab,
  StreetViewLaunchPoint,
} from './components/lab/LaboratorioIntegralView';
import {
  ObservatorioView,
  ObservatorioTab,
} from './components/observatorio/ObservatorioView';
import {
  NODOS_ATLAS_META,
  UNIFIED_ATLAS_ENTITIES,
} from './data/territorialCatalog';

type WorkspaceKey = 'atlas' | 'vidriera' | 'rutas' | 'lab' | 'observatorio';

interface ParsedAppRoute {
  workspace: WorkspaceKey;
  labTab: LabSubTab;
  observatorioTab: ObservatorioTab;
  nodoId?: NodoId;
}

const VALID_OBSERVATORIO_TABS: readonly ObservatorioTab[] = [
  'fuentes',
  'gobernanza',
  'contratos',
  'archivo',
  'acople',
];

function parseAppHash(rawHash: string): ParsedAppRoute {
  const clean = rawHash.replace(/^#/, '').trim().toLowerCase();
  const [segment = '', sub = ''] = clean.split('/');

  let workspace: WorkspaceKey = 'atlas';
  let labTab: LabSubTab = 'riesgos-cuencas';
  let observatorioTab: ObservatorioTab = 'fuentes';
  let nodoId: NodoId | undefined;

  if (segment === 'nodo') {
    workspace = 'atlas';
    if (sub === 'caucete' || sub === 'caucete-este') nodoId = 'nodo-caucete-este';
    else if (sub === 'iglesia' || sub === 'valle-de-iglesia' || sub === 'vig') {
      nodoId = 'nodo-valle-de-iglesia';
    } else if (sub === 'capital') {
      nodoId = 'nodo-capital-san-juan';
    }
  } else if (segment === 'vidriera') {
    workspace = 'vidriera';
  } else if (segment === 'rutas' || segment === 'achango') {
    workspace = 'rutas';
  } else if (segment === 'lab') {
    workspace = 'lab';
    if (sub === 'streetview' || sub === 'street-view') labTab = 'streetview';
    else if (
      sub === 'riesgos-cuencas' ||
      sub === 'aluvion' ||
      sub === 'zonda' ||
      sub === 'cuencas'
    ) {
      labTab = 'riesgos-cuencas';
    } else if (sub === 'gis-donut' || sub === 'gis' || sub === 'donut' || sub === 'hqsl') {
      labTab = 'gis-donut';
    } else if (
      sub === 'morfologico-vial' ||
      sub === 'morfologico' ||
      sub === 'corredores' ||
      sub === 'dpv' ||
      sub === 'salud'
    ) {
      labTab = 'morfologico-vial';
    } else if (
      sub === 'comunidad-estaciones' ||
      sub === 'pps' ||
      sub === 'mediadores' ||
      sub === 'copiloto' ||
      sub === 'estaciones'
    ) {
      labTab = 'comunidad-estaciones';
    } else if (sub === 'rutas-repo') {
      labTab = 'rutas-repo';
    }
  } else if (segment === 'observatorio' || segment === 'portal') {
    workspace = 'observatorio';
    if (VALID_OBSERVATORIO_TABS.includes(sub as ObservatorioTab)) {
      observatorioTab = sub as ObservatorioTab;
    }
  } else {
    workspace = 'atlas';
  }

  return { workspace, labTab, observatorioTab, nodoId };
}

const NAV_ITEMS: Array<{
  id: WorkspaceKey;
  label: string;
  hash: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'atlas', label: 'Atlas Vivo', hash: '#atlas', icon: Compass },
  { id: 'vidriera', label: 'Vidriera Local', hash: '#vidriera', icon: Store },
  { id: 'rutas', label: 'Rutas y Achango', hash: '#rutas', icon: RouteIcon },
  { id: 'lab', label: 'Laboratorio', hash: '#lab', icon: FlaskConical },
  { id: 'observatorio', label: 'Observatorio', hash: '#observatorio', icon: BookOpen },
];

export default function App() {
  const { user, authReady, authError, signingIn, signInWithGoogle, signOutUser } =
    useFirebaseAuth();

  const initialRoute = parseAppHash(
    typeof window !== 'undefined' ? window.location.hash : '#atlas'
  );

  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceKey>(
    initialRoute.workspace
  );
  const [activeNodeId, setActiveNodeId] = useState<NodoId>(
    initialRoute.nodoId || 'nodo-capital-san-juan'
  );
  const [labTab, setLabTab] = useState<LabSubTab>(initialRoute.labTab);
  const [observatorioTab, setObservatorioTab] = useState<ObservatorioTab>(
    initialRoute.observatorioTab
  );
  const [highContrast, setHighContrast] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [dismissedAuthError, setDismissedAuthError] = useState<string | null>(null);

  const [vidrieraTargetId, setVidrieraTargetId] = useState<string | null>(null);
  const [atlasTargetEntityId, setAtlasTargetEntityId] = useState<string | null>(null);
  const [streetViewLaunch, setStreetViewLaunch] =
    useState<StreetViewLaunchPoint | null>(null);

  const navigateHash = useCallback((rawTargetHash: string) => {
    const normalized = rawTargetHash.startsWith('#') ? rawTargetHash : `#${rawTargetHash}`;
    const parsed = parseAppHash(normalized);
    setActiveWorkspace(parsed.workspace);
    if (parsed.workspace === 'lab') setLabTab(parsed.labTab);
    if (parsed.workspace === 'observatorio') setObservatorioTab(parsed.observatorioTab);
    if (parsed.nodoId) setActiveNodeId(parsed.nodoId);
    if (typeof window !== 'undefined' && window.location.hash !== normalized) {
      window.location.hash = normalized;
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseAppHash(window.location.hash);
      setActiveWorkspace(parsed.workspace);
      if (parsed.workspace === 'lab') setLabTab(parsed.labTab);
      if (parsed.workspace === 'observatorio') setObservatorioTab(parsed.observatorioTab);
      if (parsed.nodoId) setActiveNodeId(parsed.nodoId);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const nodeMeta = NODOS_ATLAS_META[activeNodeId];
  const visibleAuthError = authError && authError !== dismissedAuthError ? authError : null;

  return (
    <div
      className={`min-h-screen bg-[#FBF9F5] text-[#1C1917] flex flex-col ${
        highContrast ? 'a11y-high-contrast' : ''
      }`}
    >
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#1C1917] focus:text-white focus:rounded-lg focus:text-xs focus:font-semibold"
      >
        Saltar al contenido principal
      </a>

      {gmpQuotaExceeded && (
        <div
          role="status"
          className="bg-[#FEF3C7] border-b border-[#D97706]/40 text-[#78350F] px-4 py-2 text-xs text-center sticky top-0 z-50"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-[#1C1917]"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Barra Superior de 3 Zonas */}
      <header className="bg-white/95 backdrop-blur-xs border-b border-[#E7E2D8] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zona 1: Marca Editorial */}
          <button
            type="button"
            onClick={() => navigateHash('#atlas')}
            className="flex items-center gap-2.5 text-left shrink-0 focus:outline-none"
          >
            <span className="w-8 h-8 rounded-lg bg-[#9A3412] text-[#FBF9F5] flex items-center justify-center font-editorial font-bold text-sm">
              DL
            </span>
            <span className="font-editorial font-bold text-base sm:text-lg text-[#1C1917] tracking-tight whitespace-nowrap">
              DELocalSoy.AR
            </span>
          </button>

          {/* Zona 2: Navegación Principal (5 espacios unificados con Hash Routing) */}
          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeWorkspace === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'lab') {
                      navigateHash(`#lab/${labTab}`);
                    } else if (item.id === 'observatorio') {
                      navigateHash(`#observatorio/${observatorioTab}`);
                    } else {
                      navigateHash(item.hash);
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    isActive
                      ? 'border-[#9A3412] text-[#1C1917]'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-[#9A3412]' : 'text-[#57534E]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zona 3: Acción Primaria de Cuenta */}
          <div className="shrink-0">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs font-medium text-[#1C1917] truncate max-w-[140px]">
                  {user.displayName || 'Auditor'}
                </span>
                <button
                  type="button"
                  onClick={signOutUser}
                  aria-label="Cerrar sesión"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-xs font-semibold text-[#1C1917] hover:bg-[#F4F0E8] whitespace-nowrap min-h-[38px]"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!authReady || signingIn}
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold hover:bg-[#292524] disabled:opacity-60 whitespace-nowrap min-h-[38px]"
              >
                <LogIn className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>{signingIn ? 'Conectando...' : 'Acceso Auditor'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Franja Contextual Sutil de Territorio y Accesibilidad */}
      <div className="bg-[#F4F0E8] border-b border-[#E7E2D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57534E]">
          <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
            <span className="font-semibold text-[#1C1917]">
              Nodo activo: {nodeMeta.nombreCorto}
            </span>
            <span aria-hidden="true">·</span>
            <span>SRID={SRID_CANONICO}</span>
            <span aria-hidden="true">·</span>
            <span>{PROTOCOLO_ACTUAL}</span>
          </div>

          <button
            type="button"
            aria-pressed={highContrast}
            onClick={() => setHighContrast((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              highContrast
                ? 'bg-[#1C1917] text-white border-[#1C1917]'
                : 'bg-white text-[#44403C] border-[#E7E2D8] hover:bg-[#FBF9F5]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{highContrast ? 'Alto contraste activo' : 'Alto contraste'}</span>
          </button>
        </div>
      </div>

      {/* Área de Trabajo Unificada */}
      <main
        id="contenido-principal"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5"
      >
        {visibleAuthError && (
          <div
            role="alert"
            className="rounded-xl border border-[#9A3412]/30 bg-[#FEF3C7]/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#78350F]"
          >
            <span>
              <strong>Acceso Google:</strong> {visibleAuthError}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-2.5 py-1 rounded border border-[#9A3412]/40 bg-white text-[#9A3412] font-semibold hover:bg-[#FBF9F5]"
              >
                Reintentar
              </button>
              <button
                type="button"
                onClick={() => setDismissedAuthError(visibleAuthError)}
                className="px-2.5 py-1 rounded text-[#57534E] hover:text-[#1C1917] font-medium"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}

        <TerritorialErrorBoundary>
          <APIProvider
            apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}
            language="es"
            region="AR"
          >
            {activeWorkspace === 'atlas' && (
              <AtlasVivoView
                activeNodeId={activeNodeId}
                targetEntityId={atlasTargetEntityId}
                onChangeNode={(nId) => {
                  setAtlasTargetEntityId(null);
                  setActiveNodeId(nId);
                }}
                onInspectInStreetView={(payload) => {
                  setActiveNodeId(payload.nodoId);
                  setStreetViewLaunch(payload);
                  navigateHash('#lab/streetview');
                }}
                onOpenInVidriera={(vidrieraId, nodoId) => {
                  setActiveNodeId(nodoId);
                  setVidrieraTargetId(vidrieraId);
                  navigateHash('#vidriera');
                }}
              />
            )}

            {activeWorkspace === 'vidriera' && (
              <VidrieraLocalView
                initialNodeFilter="all"
                initialSelectedId={vidrieraTargetId}
                onLocateInAtlas={(nodoId, vidrieraId) => {
                  const matchedAtlas = vidrieraId
                    ? UNIFIED_ATLAS_ENTITIES.find(
                        (e) => e.linkedVidrieraId === vidrieraId || e.id === vidrieraId
                      )
                    : undefined;
                  setAtlasTargetEntityId(matchedAtlas?.id || null);
                  setActiveNodeId(nodoId);
                  navigateHash('#atlas');
                }}
              />
            )}

            {activeWorkspace === 'rutas' && (
              <RutasYLabView
                activeNodeId={activeNodeId}
                onChangeNode={(nId) => setActiveNodeId(nId)}
                onOpenStreetViewLab={(payload) => {
                  setActiveNodeId(payload.nodoId);
                  setStreetViewLaunch(payload);
                  navigateHash('#lab/streetview');
                }}
              />
            )}

            {activeWorkspace === 'lab' && (
              <LaboratorioIntegralView
                activeNodeId={activeNodeId}
                onChangeNode={(nId) => setActiveNodeId(nId)}
                initialSubTab={labTab}
                onSubTabChange={(nextTab) => {
                  setLabTab(nextTab);
                  navigateHash(`#lab/${nextTab}`);
                }}
                streetViewLaunch={streetViewLaunch}
                onNavigateHash={navigateHash}
              />
            )}

            {activeWorkspace === 'observatorio' && (
              <ObservatorioView
                activeNodeId={activeNodeId}
                initialTab={observatorioTab}
                onTabChange={(nextObsTab) => {
                  setObservatorioTab(nextObsTab);
                  navigateHash(`#observatorio/${nextObsTab}`);
                }}
                onSelectNodeAndOpenAtlas={(nodoId) => {
                  setAtlasTargetEntityId(null);
                  setActiveNodeId(nodoId);
                  navigateHash('#atlas');
                }}
                onNavigateToWorkspace={(ws) => {
                  if (ws === 'lab') navigateHash(`#lab/${labTab}`);
                  else navigateHash(`#${ws}`);
                }}
              />
            )}
          </APIProvider>
        </TerritorialErrorBoundary>
      </main>

      {/* Pie Editorial Limpio */}
      <footer className="bg-white border-t border-[#E7E2D8] mt-auto py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#57534E]">
          <p>
            <strong className="font-editorial text-[#1C1917]">DELocalSoy.AR</strong> · Red
            Territorial de San Juan (Capital, Caucete Este y Valle de Iglesia)
          </p>
          <p className="font-mono text-[11px] tabular-nums">
            ADR-021 · ADR-027 Anti-PII · ADR-034 · ADR-036 · WCAG AA
          </p>
        </div>
      </footer>
    </div>
  );
}
