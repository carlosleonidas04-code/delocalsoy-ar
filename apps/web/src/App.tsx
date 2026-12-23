import { type FormEvent, lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ArtefactosRoot } from './components/artefactos/ArtefactosRoot';
import { FallaEnPalabras, FallaEnPalabrasBoundary, type CausaFalla } from './components/FallaEnPalabras';
import { ReportarDestino } from './components/artefactos/ReportarDestino';
import { PreguntarDestino } from './components/artefactos/PreguntarDestino';
import { SesionProvider } from './components/artefactos/SesionProvider';
import { RelevamientoLecturaPanel } from './components/relevamiento/RelevamientoLecturaPanel';
import { ComerciosPanel } from './components/ComerciosPanel';
import { MasIndice } from './components/MasIndice';
import { FederatedCompareView } from './components/FederatedCompareView';
import { CuidadosPanel } from './components/CuidadosPanel';
import { FederatedNodeDetailModal } from './components/FederatedNodeDetailModal';
import { FederatedNodeExplorer } from './components/FederatedNodeExplorer';
import { GmpQuotaBanner } from './components/GmpQuotaBanner';
import { AtlasTerritorialPanel } from './components/AtlasTerritorialPanel';
import { MapaLecturaPanel } from './components/MapaLecturaPanel';
import { PortalPanel } from './components/PortalPanel';
import { ShowcaseRecorridoPanel } from './components/ShowcaseRecorridoPanel';
import { ServicioInformativoPanel } from './components/ServicioInformativoPanel';
import { SyntheticModeWarningBanner } from './components/SyntheticModeWarningBanner';
import { TerritoriosMap } from './components/TerritoriosMap';
import { ItinerarioNodoPanel } from './components/ItinerarioNodoPanel';
import {
  PIE_PRODUCTO,
  textoEstadoModeloFederado,
  type EstadoModeloFederado,
} from './lib/productoTexto';
import { tituloDeDestino, type DestinoIA } from './lib/navegacionIA';
import { resolverRuta, type RutaResuelta } from './rutas';
import { NavDestinos } from './components/NavDestinos';
import { InicioNodoPanel } from './components/InicioNodoPanel';
import { InicioQueEs } from './components/InicioQueEs';
import { AparienciaPanel } from './components/AparienciaPanel';
import {
  TEMA_DEFAULT,
  TEMA_STORAGE_KEY,
  leerTemaGuardado,
  temaResuelto,
} from './lib/tema';
import { TerritorialPlatformHub } from './components/TerritorialPlatformHub';
import { TopBarHeader } from './components/TopBarHeader';
import { Esperando } from './components/Esperando';
import { useFederatedMutationHandlers } from './hooks/useFederatedMutationHandlers';
import {
  DataSourceHttpError,
  resolveOperationalOriginLabel,
  resolveUiOperationalState,
  SyntheticDataSource,
  type DataSource,
  type DataSourceMode,
  type UiOperationalState,
} from './lib/dataSource';
import {
  recordCustodianSovereigntyAlertInFirestore,
  type CustodianSovereigntyAlertRecord,
} from './lib/firestoreEthicalStore';
import { runIdempotencyAndErrorProbe } from './lib/idempotencyProbe';
import {
  defaultDataSource,
  fetchTerritorios,
  type FiltroActivo,
  type HealthState,
  type ModeloFederadoPayload,
  type Territorio,
  type TerritoriosState,
} from './lib/territorioTypes';
import type {
  AccreditedCustodianRecord,
  EvidenciaRecord,
  FederalSovereigntyRecord,
  InterNodeSyncPack,
  LineageChainStep,
  MultiScaleSynthesisItem,
  OfflineFieldQueueItem,
  RawEventRecord,
  SpatialGeometryRecord,
  SpatialIntersectionResult,
  TelemetryWebhookRecord,
  TemporalQuarterSnapshot,
  TerritorialReport,
  TerritorioCategory,
  TerritorioFeature,
  TerritorioLayer,
} from './data/federatedModel';
import type { DesignLensKey } from './lab/CognitiveLensSelector';
import type { CockpitMacroView } from './lab/LensOneAtlasWorkbench';
import { TerritorialNavStrip } from './components/TerritorialNavStrip';
import {
  NODOS_NAV_ITEMS,
  getSubnodosByNode,
  type NodoCanonicoId,
} from './lib/nodosSubnodosCatalog';
// MONTAJE #962 (orden M0 expresa de la DH, 11/12): mapa canónico nodo ↔ slug de
// ruta «#nodo/:key». Solo claves ratificadas (EV-212). El parseo sigue ESTRICTO
// (R15: hash desconocido → null); la existencia del nodo se valida contra
// territorios (t.key) y la del subnodo contra el catálogo, en App.
const NODO_CANONICO_SLUG: Record<string, NodoCanonicoId> = {
  capital: 'nodo-capital-san-juan',
  caucete: 'nodo-caucete-este',
  iglesia: 'nodo-valle-de-iglesia',
  albardon: 'nodo-albardon-san-juan',
  angaco: 'nodo-angaco-san-juan',
  calingasta: 'nodo-calingasta-san-juan',
  chimbas: 'nodo-chimbas-san-juan',
  jachal: 'nodo-jachal-san-juan',
  nueve_de_julio: 'nodo-nueve_de_julio-san-juan',
  pocito: 'nodo-pocito-san-juan',
  rawson: 'nodo-rawson-san-juan',
  rivadavia: 'nodo-rivadavia-san-juan',
  san_martin: 'nodo-san_martin-san-juan',
  santa_lucia: 'nodo-santa_lucia-san-juan',
  sarmiento: 'nodo-sarmiento-san-juan',
  ullum: 'nodo-ullum-san-juan',
  veinticinco_de_mayo: 'nodo-veinticinco_de_mayo-san-juan',
  valle_fertil: 'nodo-valle_fertil-san-juan',
  zonda: 'nodo-zonda-san-juan',
};

const SLUG_DE_NODO_CANONICO: Record<NodoCanonicoId, string> = {
  'nodo-capital-san-juan': 'capital',
  'nodo-caucete-este': 'caucete',
  'nodo-valle-de-iglesia': 'iglesia',
  'nodo-albardon-san-juan': 'albardon',
  'nodo-angaco-san-juan': 'angaco',
  'nodo-calingasta-san-juan': 'calingasta',
  'nodo-chimbas-san-juan': 'chimbas',
  'nodo-jachal-san-juan': 'jachal',
  'nodo-nueve_de_julio-san-juan': 'nueve_de_julio',
  'nodo-pocito-san-juan': 'pocito',
  'nodo-rawson-san-juan': 'rawson',
  'nodo-rivadavia-san-juan': 'rivadavia',
  'nodo-san_martin-san-juan': 'san_martin',
  'nodo-santa_lucia-san-juan': 'santa_lucia',
  'nodo-sarmiento-san-juan': 'sarmiento',
  'nodo-ullum-san-juan': 'ullum',
  'nodo-veinticinco_de_mayo-san-juan': 'veinticinco_de_mayo',
  'nodo-valle_fertil-san-juan': 'valle_fertil',
  'nodo-zonda-san-juan': 'zonda',
};

// Ruta territorial con subnodo opcional: «#nodo/:key» o «#nodo/:key/:sub».
// WP-2.1 (Ola 2, D-AR-8): UN SOLO PARSEO — la forma la define la tabla de
// rutas (rutas.ts; lib/navegacionIA.ts delega en ella); el subnodo se valida
// contra el catálogo en App (R15: jamás se asume vocabulario).


/* OP-R1 (épica #724): los paneles que SOLO se montan bajo #lab pasan de
   import estático a lazy() — sus textos no viajan en el chunk inicial
   que descarga el vecino. */
const AdminSovereigntyDashboard = lazy(() =>
  import('./components/AdminSovereigntyDashboard').then((m) => ({
    default: m.AdminSovereigntyDashboard,
  })),
);
const NodoCapitalDashboard = lazy(() =>
  import('./components/NodoCapitalDashboard').then((m) => ({
    default: m.NodoCapitalDashboard,
  })),
);
const VialidadMovilidadPanel = lazy(() =>
  import('./components/VialidadMovilidadPanel').then((m) => ({
    default: m.VialidadMovilidadPanel,
  })),
);
const StageCapital215Dashboard = lazy(() =>
  import('./components/stage-capital/StageCapital215Dashboard').then((m) => ({
    default: m.StageCapital215Dashboard,
  })),
);
const NodeTransitionNavigator = lazy(() =>
  import('./components/stage-vig/NodeTransitionNavigator').then((m) => ({
    default: m.NodeTransitionNavigator,
  })),
);
const NodoValleDeIglesiaDashboard = lazy(() =>
  import('./components/stage-vig/NodoValleDeIglesiaDashboard').then((m) => ({
    default: m.NodoValleDeIglesiaDashboard,
  })),
);
const TraceabilityAndEvidenciasPanel = lazy(() =>
  import('./components/TraceabilityAndEvidenciasPanel').then((m) => ({
    default: m.TraceabilityAndEvidenciasPanel,
  })),
);
const TransparenciaPanel = lazy(() =>
  import('./components/transparencia/TransparenciaPanel').then((m) => ({
    default: m.TransparenciaPanel,
  })),
);
const LaboratorioGisPanel = lazy(() =>
  import('./components/laboratorioGis/LaboratorioGisPanel').then((m) => ({
    default: m.LaboratorioGisPanel,
  })),
);
const CicloIVPanel = lazy(() =>
  import('./components/cicloIV/CicloIVPanel').then((m) => ({
    default: m.CicloIVPanel,
  })),
);
const AnaliticaBiPanel = lazy(() =>
  import('./components/analiticaBi/AnaliticaBiPanel').then((m) => ({
    default: m.AnaliticaBiPanel,
  })),
);
const InteroperabilidadPanel = lazy(() =>
  import('./components/interoperabilidad/InteroperabilidadPanel').then((m) => ({
    default: m.InteroperabilidadPanel,
  })),
);
const ClimaPanel = lazy(() =>
  import('./components/clima/ClimaPanel').then((m) => ({
    default: m.ClimaPanel,
  })),
);
const AluvionPanel = lazy(() =>
  import('./components/aluvion/AluvionPanel').then((m) => ({
    default: m.AluvionPanel,
  })),
);
const CuencasPanel = lazy(() =>
  import('./components/cuencas/CuencasPanel').then((m) => ({
    default: m.CuencasPanel,
  })),
);
const MetroPanel = lazy(() =>
  import('./components/metro/MetroPanel').then((m) => ({
    default: m.MetroPanel,
  })),
);
const ZondaPanel = lazy(() =>
  import('./components/zonda/ZondaPanel').then((m) => ({
    default: m.ZondaPanel,
  })),
);

/* LIC-05 #735: MORF-R1 — el panel del análisis morfológico SOLO se monta
   bajo #lab: lazy() para que sus textos no viajen en el chunk inicial. */
const MorfologicoPanel = lazy(() =>
  import('./components/morfologico/MorfologicoPanel').then((m) => ({
    default: m.MorfologicoPanel,
  })),
);

/* Épica ÁREA DE INTELIGENCIA TERRITORIAL #757: MIT-R1 — el panel del
   módulo M-IT SOLO se monta bajo #lab: lazy() para que sus textos no
   viajen en el chunk inicial. */
const InteligenciaTerritorialPanel = lazy(() =>
  import('./components/it/InteligenciaTerritorialPanel').then((m) => ({
    default: m.InteligenciaTerritorialPanel,
  })),
);
/* Épica ÁREA DE ALTA CALIDAD DE VIDA SOCIAL #809: HQSL-R1 — el panel del
   módulo M-HQSL SOLO se monta bajo #lab: lazy() para que sus textos no
   viajen en el chunk inicial. */
const HqslPanel = lazy(() =>
  import('./components/hqsl/HqslPanel').then((m) => ({
    default: m.HqslPanel,
  })),
);
/* Épica ÁREA DE ALTA CALIDAD DE VIDA SOCIAL #809: DONUT-R1 — el panel del
   módulo M-DONUT SOLO se monta bajo #lab: lazy() para que sus textos no
   viajen en el chunk inicial. */
const DonutPanel = lazy(() =>
  import('./components/donut/DonutPanel').then((m) => ({
    default: m.DonutPanel,
  })),
);
/* Épica ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO #817: PLAT-R1 — el
   panel del módulo M-PLAT SOLO se monta bajo #lab: lazy() para que sus
   textos no viajen en el chunk inicial. */
const PlataformasPanel = lazy(() =>
  import('./components/plat/PlataformasPanel').then((m) => ({
    default: m.PlataformasPanel,
  })),
);
/* Épica ÁREA DE CIUDAD INTELIGENTE #829: UCI-R1 — el panel del módulo
   M-UCI SOLO se monta bajo #lab: lazy() para que sus textos no viajen en
   el chunk inicial. */
const UciPanel = lazy(() =>
  import('./components/uci/UciPanel').then((m) => ({
    default: m.UciPanel,
  })),
);
/* Épica ÁREA DE MARKETPLACE Y VITRINA DEL TERRITORIO #842: MV-R1 — el
   panel del módulo M-MV SOLO se monta bajo #lab: lazy() para que sus
   textos no viajen en el chunk inicial. */
const MarketplaceVitrinaPanel = lazy(() =>
  import('./components/mv/MarketplaceVitrinaPanel').then((m) => ({
    default: m.MarketplaceVitrinaPanel,
  })),
);
/* Épica ÁREA DE AGUA Y CUENCAS DEL TERRITORIO #854: CUEN-R1 — el panel
   del módulo M-CUEN SOLO se monta bajo #lab: lazy() para que sus textos
   no viajen en el chunk inicial. Complemento metodológico de M-CUENCA. */
const CuenPanel = lazy(() =>
  import('./components/cuen/CuenPanel').then((m) => ({
    default: m.CuenPanel,
  })),
);
/* Épica ÁREA DE SOSTENIBILIDAD URBANA Y LOCAL DEL TERRITORIO #890: SOST-R1 —
   el panel del módulo M-SOST SOLO se monta bajo #lab: lazy() para que sus
   textos no viajen en el chunk inicial. Complemento de M-CUENCA/M-CUEN. */
const SostenibilidadPanel = lazy(() =>
  import('./components/sost/SostenibilidadPanel').then((m) => ({
    default: m.SostenibilidadPanel,
  })),
);
const Rn150Panel = lazy(() =>
  import('./components/rn150/Rn150Panel').then((m) => ({
    default: m.Rn150Panel,
  })),
);
const AndesPanel = lazy(() =>
  import('./components/andes/AndesPanel').then((m) => ({
    default: m.AndesPanel,
  })),
);
const EstePanel = lazy(() =>
  import('./components/este/EstePanel').then((m) => ({
    default: m.EstePanel,
  })),
);
const NortePanel = lazy(() =>
  import('./components/norte/NortePanel').then((m) => ({
    default: m.NortePanel,
  })),
);
const SurPanel = lazy(() =>
  import('./components/sur/SurPanel').then((m) => ({
    default: m.SurPanel,
  })),
);
const WorkspacePanel = lazy(() =>
  import('./components/WorkspacePanel').then((m) => ({
    default: m.WorkspacePanel,
  })),
);
const MontajePlataforma = lazy(() =>
  import('./components/MontajePlataforma').then((m) => ({
    default: m.MontajePlataforma,
  })),
);
const ProductosOfrecidosPanel = lazy(() =>
  import('./components/ProductosOfrecidosPanel').then((m) => ({
    default: m.ProductosOfrecidosPanel,
  })),
);

// Refactor /lab (PR-1): los 22 modulos de laboratorio cargan por demanda via
// React.lazy — el chunk inicial del ciudadano deja de arrastrar ~800 KB de lab.
const BaseConsolidadaPrototype = lazy(() =>
  import('./lab/BaseConsolidadaPrototype').then((m) => ({
    default: m.BaseConsolidadaPrototype,
  })),
);

const CognitiveLensSelector = lazy(() =>
  import('./lab/CognitiveLensSelector').then((m) => ({
    default: m.CognitiveLensSelector,
  })),
);

const DemoDataSourceAuditSection = lazy(() =>
  import('./lab/DemoDataSourceAuditSection').then((m) => ({
    default: m.DemoDataSourceAuditSection,
  })),
);

const DesignStudioHeader = lazy(() =>
  import('./lab/DesignStudioHeader').then((m) => ({
    default: m.DesignStudioHeader,
  })),
);

const EthicalAiCopilotPanel = lazy(() =>
  import('./lab/EthicalAiCopilotPanel').then((m) => ({
    default: m.EthicalAiCopilotPanel,
  })),
);

const HeuristicsAwardMatrix = lazy(() =>
  import('./lab/HeuristicsAwardMatrix').then((m) => ({
    default: m.HeuristicsAwardMatrix,
  })),
);

const HorizonOneArchitecturePanel = lazy(() =>
  import('./lab/HorizonOneArchitecturePanel').then((m) => ({
    default: m.HorizonOneArchitecturePanel,
  })),
);

const HorizonThreeObservatoryPanel = lazy(() =>
  import('./lab/HorizonThreeObservatoryPanel').then((m) => ({
    default: m.HorizonThreeObservatoryPanel,
  })),
);

const HorizonTwoSpatialFederationPanel = lazy(() =>
  import('./lab/HorizonTwoSpatialFederationPanel').then((m) => ({
    default: m.HorizonTwoSpatialFederationPanel,
  })),
);

const HorizonFourFieldAndTelemetryPanel = lazy(() =>
  import('./lab/HorizonFourFieldAndTelemetryPanel').then((m) => ({
    default: m.HorizonFourFieldAndTelemetryPanel,
  })),
);

const InspectionStationsConsole = lazy(() =>
  import('./lab/InspectionStationsConsole').then((m) => ({
    default: m.InspectionStationsConsole,
  })),
);

const LensOneAtlasWorkbench = lazy(() =>
  import('./lab/LensOneAtlasWorkbench').then((m) => ({
    default: m.LensOneAtlasWorkbench,
  })),
);

const LensTwoVerticalFlowWorkbench = lazy(() =>
  import('./lab/LensTwoVerticalFlowWorkbench').then((m) => ({
    default: m.LensTwoVerticalFlowWorkbench,
  })),
);

const LensThreeSovereigntyWorkbench = lazy(() =>
  import('./lab/LensThreeSovereigntyWorkbench').then((m) => ({
    default: m.LensThreeSovereigntyWorkbench,
  })),
);

const LensFourEpistemicContractsWorkbench = lazy(() =>
  import('./lab/LensFourEpistemicContractsWorkbench').then((m) => ({
    default: m.LensFourEpistemicContractsWorkbench,
  })),
);

const MasterRegistrySection = lazy(() =>
  import('./lab/MasterRegistrySection').then((m) => ({
    default: m.MasterRegistrySection,
  })),
);

const OperationalOriginStrip = lazy(() =>
  import('./lab/OperationalOriginStrip').then((m) => ({
    default: m.OperationalOriginStrip,
  })),
);

const QuarterlyTrendsSection = lazy(() =>
  import('./lab/QuarterlyTrendsSection').then((m) => ({
    default: m.QuarterlyTrendsSection,
  })),
);

const RecursiveDesignChainSection = lazy(() =>
  import('./lab/RecursiveDesignChainSection').then((m) => ({
    default: m.RecursiveDesignChainSection,
  })),
);

const RecursiveProspectiveContractPanel = lazy(() =>
  import('./lab/RecursiveProspectiveContractPanel').then((m) => ({
    default: m.RecursiveProspectiveContractPanel,
  })),
);

const TokenEvolutionStrip = lazy(() =>
  import('./lab/TokenEvolutionStrip').then((m) => ({
    default: m.TokenEvolutionStrip,
  })),
);

const VibeAgentExportHandoffCenter = lazy(() =>
  import('./lab/VibeAgentExportHandoffCenter').then((m) => ({
    default: m.VibeAgentExportHandoffCenter,
  })),
);


// Tipos y helpers de territorios — extraídos 1:1 a lib/territorioTypes
// (FE-DEUDA-02 #293, corte 23). App re-exporta la API pública para no alterar
// los imports existentes de los componentes ('../App').
export { fetchTerritorios } from './lib/territorioTypes';
export type {
  Territorio,
  HealthState,
  TerritoriosState,
  FiltroActivo,
} from './lib/territorioTypes';

/* WP-0.6·1 (ficha §2.1 del destrabe de pantallas, ratificada por la DH
   20-dic-2026): mientras un panel diferido (lazy) carga, la cabecera y la
   barra siguen a la vista y se pueden usar — el fallback de la raíz era
   null y la pantalla quedaba en blanco (H-1). El área de contenido muestra
   el estado de paso «Esperando» (cuatro tramos, alto reservado); cambiar
   de destino por la barra desmonta el panel en carga y sale de la espera
   sin recargar. */
function CarcasaEsperando({ destinoActivo }: { destinoActivo: DestinoIA }) {
  return (
    <>
      <TopBarHeader destinoActivo={destinoActivo} />
      <NavDestinos destinoActivo={destinoActivo} />
      <main id="top" className="container">
        <Esperando />
      </main>
    </>
  );
}

/* WP-0.6·4 (ficha §2.2 del destrabe de pantallas, ratificada por la DH
   20-dic-2026): cuando abrir o renderizar una pantalla termina mal, la
   persona ve la misma carcasa que «Esperando» (cabecera y barra usables,
   H-1) con el estado de error en palabras (H-6): el límite de la raíz
   deduce la causa y el mensaje técnico del error nunca se muestra. Las
   salidas recargan: la barrera no se despeja sola con el hash. */
function CarcasaFalla({
  destinoActivo,
  causa,
}: {
  destinoActivo: DestinoIA;
  causa: CausaFalla;
}) {
  return (
    <>
      <TopBarHeader destinoActivo={destinoActivo} />
      <NavDestinos destinoActivo={destinoActivo} />
      <main id="top" className="container">
        <FallaEnPalabras
          causa={causa}
          onReintentar={() => window.location.reload()}
          onIrAlInicio={() => {
            window.location.hash = '#inicio';
            window.location.reload();
          }}
        />
      </main>
    </>
  );
}

/**
 * Plataforma DELocalSoy.AR — Horizontes 1, 2 y 3 Consolidados + Ciclo Post-CORE-002 (main @ e3616b5).
 */
export function App({ modoLab = false }: { modoLab?: boolean }) {
  const [isDemoNamespace, setIsDemoNamespace] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.pathname === '/demo' ||
      window.location.pathname.startsWith('/demo/') ||
      window.location.hash === '#demo'
    );
  });
  const [useSyntheticInDemo, setUseSyntheticInDemo] = useState<boolean>(() => {
    const envMock =
      typeof import.meta !== 'undefined' && (import.meta as any).env
        ? String((import.meta as any).env.VITE_MOCK_API ?? '') === '1'
        : false;
    return envMock;
  });
  const [runtimeMode, setRuntimeMode] = useState<DataSourceMode>(() =>
    defaultDataSource.mode,
  );
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'auto'>(() =>
    // CARCASA-2 CA-R1 (#799): el tema arranca en lo guardado por la DH y, si
    // no hay nada, en Automático (sigue al celular) — jamás en oscuro fijo.
    typeof window !== 'undefined'
      ? leerTemaGuardado(() => window.localStorage.getItem(TEMA_STORAGE_KEY))
      : TEMA_DEFAULT,
  );
  const [showFullPageCockpit, setShowFullPageCockpit] = useState<boolean>(true); // Decisión DH #540 (2026-11-17): el producto es visible sin hash (corrige EV-075)
  const [activeDesignLens, setActiveDesignLens] =
    useState<DesignLensKey>('lens_epistemic_contracts');
  const [selectedRecursiveLinkIdx, setSelectedRecursiveLinkIdx] =
    useState<number>(4);
  const [activeInspectionStation, setActiveInspectionStation] =
    useState<number>(4);
  const [externalCockpitMacroView, setExternalCockpitMacroView] =
    useState<CockpitMacroView>('federated_matrix');
  const [externalCustodianFilter, setExternalCustodianFilter] = useState<
    'all' | 'community' | 'institutions' | 'businesses'
  >('all');
  const [externalPlatformSection, setExternalPlatformSection] = useState<
    | 'flujo-vertical'
    | 'directorio-red'
    | 'marketplace'
    | 'participacion'
    | 'espacio-ambiente-eventos'
    | 'inteligencia-y-modulos'
  >('flujo-vertical');
  const [externalPlatformTerritoryFilter, setExternalPlatformTerritoryFilter] =
    useState<'all' | 'gran-san-juan-capital' | 'caucete' | 'iglesia'>('all');
  const [externalSovereigntyFilter, setExternalSovereigntyFilter] = useState<
    'all' | 'delegacion_revocable_activa' | 'custodia_local_estricta'
  >('all');
  const [externalNodeAuditFilter, setExternalNodeAuditFilter] =
    useState<string>('all');
  const [station04LastFcmAlert, setStation04LastFcmAlert] =
    useState<CustodianSovereigntyAlertRecord | null>(null);
  const [station04LineageResult, setStation04LineageResult] =
    useState<string | null>(null);
  const [externalRecursiveTab, setExternalRecursiveTab] = useState<
    'recursivo' | 'sinergia-ia' | 'propuesta-valor' | 'integracion' | 'prospectivo'
  >('integracion');
  const [station05PrismaFilter, setStation05PrismaFilter] =
    useState<string>('all');
  const [externalCopilotTab, setExternalCopilotTab] = useState<
    'chat' | 'search_grounding' | 'maps_grounding' | 'seci_voice'
  >('chat');
  const [externalCopilotRole, setExternalCopilotRole] = useState<
    'hidro-cuenca' | 'mediador-seci' | 'auditor-hitub'
  >('hidro-cuenca');
  const [station05C1C5Result, setStation05C1C5Result] = useState<string | null>(
    null,
  );
  const [prismaIntegrityPreC5, setPrismaIntegrityPreC5] = useState<{
    validationHash: string;
    schemaSha256: string;
    modelsVerified: number;
    referentialEdgesVerified: number;
    orphanRecordsCount: number;
    c5GateUnlocked: boolean;
    referentialEdges: Array<{
      edge: string;
      policy: string;
      status: string;
    }>;
    message: string;
  } | null>(null);
  const [station05TripartiteResult, setStation05TripartiteResult] = useState<{
    nodeKey: string;
    modelUsed: string;
    sha256Hash: string;
    datoEmpirico: string;
    interpretacionContextual: string;
    sugerenciaAccionable: string;
  } | null>(null);
  const [inspectionCertificateSignedHash, setInspectionCertificateSignedHash] =
    useState<string | null>(null);
  const [stationVerdicts, setStationVerdicts] = useState<
    Record<number, 'aprobada' | 'ajustar_token' | 'iterar_layout'>
  >({
    0: 'aprobada',
    1: 'aprobada',
    2: 'aprobada',
    3: 'aprobada',
    4: 'aprobada',
  });
  const [inspectionCopiedFeedback, setInspectionCopiedFeedback] =
    useState<boolean>(false);
  useEffect(() => {
    // CARCASA-2 CA-R1 (#799): «Automático» sigue al celular en vivo
    // (prefers-color-scheme) y el tema elegido se guarda para la próxima visita.
    if (typeof document === 'undefined') return;
    if (themeMode === 'auto') {
      const mq = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
      const aplicarSistema = () => {
        document.documentElement.setAttribute('data-theme', temaResuelto('auto', mq?.matches ?? false));
      };
      aplicarSistema();
      mq?.addEventListener?.('change', aplicarSistema);
      return () => mq?.removeEventListener?.('change', aplicarSistema);
    }
    document.documentElement.setAttribute('data-theme', temaResuelto(themeMode, false));
  }, [themeMode]);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(TEMA_STORAGE_KEY, themeMode);
    } catch {
      // sin persistencia disponible: el tema sigue funcionando solo en memoria
    }
  }, [themeMode]);
  const [modeSourceLabel, setModeSourceLabel] = useState<string>('events_raw');
  const [lastDataSourceError, setLastDataSourceError] = useState<Error | DataSourceHttpError | null>(null);
  const [idempotencyProbeResult, setIdempotencyProbeResult] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthState>({ status: 'checking' });
  const [territorios, setTerritorios] = useState<TerritoriosState>({ status: 'loading' });
  const [filtro, setFiltro] = useState<FiltroActivo>('todos');
  const [nombre, setNombre] = useState('');
  const [provincia, setProvincia] = useState('');
  const [focoNuevo, setFocoNuevo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [focusedTerritorioId, setFocusedTerritorioId] = useState<string | null>(null);
  const [focusedGeometry, setFocusedGeometry] = useState<SpatialGeometryRecord | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // MONTAR-1 (#442): nodo actual del stage de transición federada [STAGE · DEMO R15]
  // — estado local del demo de UX, NO la sesión real (la sesión vive en ArtefactosRoot).
  const [stageNodoId, setStageNodoId] = useState<string>('');

  // Estado del Modelo Territorial Federado (Horizontes 1, 2 y 3)
  const [selectedNodeKey, setSelectedNodeKey] = useState<string>('capital');
  const [inspectedNodeKey, setInspectedNodeKey] = useState<string | null>(null);
  const [layersByNode, setLayersByNode] = useState<Record<string, TerritorioLayer[]>>({});
  const [categoriesByNode, setCategoriesByNode] = useState<Record<string, TerritorioCategory[]>>({});
  const [features, setFeatures] = useState<TerritorioFeature[]>([]);
  const [reports, setReports] = useState<TerritorialReport[]>([]);
  const [eventsRaw, setEventsRaw] = useState<RawEventRecord[]>([]);
  const [evidencias, setEvidencias] = useState<EvidenciaRecord[]>([]);
  const [spatialGeometries, setSpatialGeometries] = useState<SpatialGeometryRecord[]>([]);
  const [syncPacks, setSyncPacks] = useState<InterNodeSyncPack[]>([]);
  const [temporalSnapshots, setTemporalSnapshots] = useState<TemporalQuarterSnapshot[]>([]);
  const [multiScaleSyntheses, setMultiScaleSyntheses] = useState<MultiScaleSynthesisItem[]>([]);
  const [lineageChain, setLineageChain] = useState<LineageChainStep[]>([]);
  const [federalSovereignty, setFederalSovereignty] = useState<FederalSovereigntyRecord[]>([]);
  const [spatialIntersections, setSpatialIntersections] = useState<SpatialIntersectionResult[]>([]);
  const [offlineFieldQueue, setOfflineFieldQueue] = useState<OfflineFieldQueueItem[]>([]);
  const [accreditedCustodians, setAccreditedCustodians] = useState<AccreditedCustodianRecord[]>([]);
  const [telemetryWebhooks, setTelemetryWebhooks] = useState<TelemetryWebhookRecord[]>([]);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // OP-R1 (épica #724): estado visible del modelo federado (patrón REF-R5) —
  // sin fallo silencioso: cargando/ok/sin_datos/error se anuncian en Mapa.
  const [modeloFederadoEstado, setModeloFederadoEstado] =
    useState<EstadoModeloFederado>('cargando');
  const [modeloFederadoMensaje, setModeloFederadoMensaje] =
    useState<string | null>(null);

  const cargarModeloFederado = useCallback(async () => {
    setModeloFederadoEstado('cargando');
    setModeloFederadoMensaje(null);
    try {
      const res = await fetch('/api/modelo-federado');
      if (!res.ok) {
        setModeloFederadoEstado('sin_datos');
        setModeloFederadoMensaje(
          'El modelo federado no está disponible en este servidor.',
        );
        return;
      }
      const json = (await res.json()) as { success: boolean; data?: ModeloFederadoPayload };
      if (json.success && json.data) {
        setLayersByNode(json.data.layers ?? {});
        setCategoriesByNode(json.data.categories ?? {});
        setFeatures(json.data.features ?? []);
        setReports(json.data.reports ?? []);
        setEventsRaw(json.data.eventsRaw ?? []);
        setEvidencias(json.data.evidencias ?? []);
        setSpatialGeometries(json.data.spatialGeometries ?? []);
        setSyncPacks(json.data.syncPacks ?? []);
        setTemporalSnapshots(json.data.temporalSnapshots ?? []);
        setMultiScaleSyntheses(json.data.multiScaleSyntheses ?? []);
        setLineageChain(json.data.lineageChain ?? []);
        setFederalSovereignty(json.data.federalSovereignty ?? []);
        setSpatialIntersections(json.data.spatialIntersections ?? []);
        setOfflineFieldQueue(json.data.offlineFieldQueue ?? []);
        setAccreditedCustodians(json.data.accreditedCustodians ?? []);
        setTelemetryWebhooks(json.data.telemetryWebhooks ?? []);
        setModeloFederadoEstado('ok');
      } else {
        setModeloFederadoEstado('sin_datos');
      }
    } catch {
      setModeloFederadoEstado('error');
      setModeloFederadoMensaje('No se pudo consultar el modelo federado (error de red).');
    }
  }, []);

  // Hallazgo 3 (WP-0.1, rediseño ADR-094): el SyntheticDataSource se creaba en
  // cada render; la nueva identidad cambiaba las dependencias de los
  // useCallback/useEffect que lo consumen y entraban en el bucle
  // «Maximum update depth exceeded» con VITE_MOCK_API=1. Se memoriza por
  // modo: una sola instancia mientras el modo sintético no cambie (regla M0).
  const activeDataSource: DataSource = useMemo(
    () => (useSyntheticInDemo ? new SyntheticDataSource() : defaultDataSource),
    [useSyntheticInDemo],
  );

  const cargarTerritorios = useCallback(
    async (filtroActual: FiltroActivo) => {
      setTerritorios({ status: 'loading' });
      setLastDataSourceError(null);
      try {
        const items = await fetchTerritorios(filtroActual, activeDataSource);
        setTerritorios({ status: 'ok', items });
      } catch (err) {
        const normalizedErr =
          err instanceof Error ? err : new Error(String(err));

        setLastDataSourceError(normalizedErr);
        setTerritorios({
          status: 'error',
          message: normalizedErr.message,
        });
      }
    },
    [activeDataSource],
  );

  const sincronizarTodo = useCallback(async () => {
    await Promise.all([cargarTerritorios(filtro), cargarModeloFederado()]);
  }, [cargarTerritorios, cargarModeloFederado, filtro]);

  useEffect(() => {
    activeDataSource
      .health()
      .then((h) => {
        setRuntimeMode(h.mode);
        setModeSourceLabel(h.modeSource ?? 'events_raw');
        if (h.status === 'degraded') {
          setHealth({
            status: 'error',
            message: 'Parte del servidor no respondió: algunas secciones pueden no abrirse.',
          });
        } else {
          setHealth({ status: 'ok', body: JSON.stringify(h) });
        }
      })
      .catch((err: Error) => {
        setRuntimeMode('degraded');
        setLastDataSourceError(err);
        setHealth({ status: 'error', message: err.message });
      });
  }, [activeDataSource]);

  useEffect(() => {
    void cargarTerritorios(filtro);
  }, [cargarTerritorios, filtro]);

  useEffect(() => {
    void cargarModeloFederado();
  }, [cargarModeloFederado]);

  const handleCrearTerritorio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nombre.trim() || !provincia.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/territorios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre.trim(),
          provincia: provincia.trim(),
          foco: focoNuevo.trim() || 'Relevamiento comunitario y activos locales',
          activo: true,
        }),
      });
      if (!res.ok) throw new Error(`el servidor respondió algo inesperado (código ${res.status})`);
      setNombre('');
      setProvincia('');
      setFocoNuevo('');
      await Promise.all([cargarTerritorios(filtro), cargarModeloFederado()]);
    } catch (err) {
      setTerritorios({
        status: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActivo = async (territorio: Territorio) => {
    try {
      const res = await fetch(`/api/territorios/${territorio.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: !territorio.activo }),
      });
      if (!res.ok) throw new Error(`el servidor respondió algo inesperado (código ${res.status})`);
      await Promise.all([cargarTerritorios(filtro), cargarModeloFederado()]);
    } catch (err) {
      setTerritorios({
        status: 'error',
        message: err instanceof Error ? err.message : String(err),
      });
    }
  };

  // Manejadores de mutación del modelo federado (H1–H4): extraídos 1:1 al hook
  // useFederatedMutationHandlers (FE-DEUDA-02 #293, corte 22). Mismos nombres y
  // comportamiento verbatim; App inyecta reloadModel=cargarModeloFederado y
  // eventsRaw, y recupera los 18 manejadores por desestructuración.
  const {
    handleCreateReport,
    handleAdvanceReport,
    handleRecordHumanReview,
    handleCreateGeometry,
    handleCreateSyncPack,
    handleAckSyncPack,
    handleCreateSynthesis,
    handleRatifySynthesis,
    handleAuditLineage,
    handleExecuteSpatialIntersection,
    handleEnqueueOfflineFieldItem,
    handleExecuteBatchSync,
    handleIssueEd25519Signature,
    handleIngestTelemetryWebhook,
    handleVisualValidateAsset,
    handleTestDuplicateHashIdempotency,
    handleVerifyEvidencia,
    handleWorkspaceExportVerified,
  } = useFederatedMutationHandlers({
    reloadModel: cargarModeloFederado,
    eventsRaw,
  });

  const handleToggleNodeSovereignty = async (nodeKey: string) => {
    const currentSov = federalSovereignty.find((s) => s.nodeKey === nodeKey);
    const prevMode = currentSov?.sovereigntyMode ?? 'delegacion_revocable_activa';
    const nextMode =
      prevMode === 'delegacion_revocable_activa'
        ? 'custodia_local_estricta'
        : 'delegacion_revocable_activa';

    const res = await fetch(`/api/horizonte3/soberania/${encodeURIComponent(nodeKey)}`, {
      method: 'PATCH',
    });
    if (res.ok) {
      await cargarModeloFederado();
    }

    const fcmResult = await recordCustodianSovereigntyAlertInFirestore({
      nodeKey: (nodeKey === 'caucete' || nodeKey === 'iglesia' ? nodeKey : 'capital'),
      nodeName: currentSov?.nodeName ?? nodeKey.toUpperCase(),
      previousMode: prevMode,
      nextMode,
      severity: nextMode === 'custodia_local_estricta' ? 'critical' : 'resolved',
      custodianTarget: 'Mesa Tripartita de Custodios (Comunidad · Instituciones · Comercios)',
      summary: `Cambio de régimen en ${currentSov?.nodeName ?? nodeKey}: ${prevMode} → ${nextMode}.`,
    });
    setStation04LastFcmAlert(fcmResult.record);
  };

  const handleFocusOnGoogleMap = (territorioId: string) => {
    setFocusedGeometry(null);
    setFocusedTerritorioId(territorioId);
    const mapEl = document.getElementById('cartografia-entrada');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFocusGeometryOnGoogleMap = (geom: SpatialGeometryRecord) => {
    setFocusedTerritorioId(null);
    setFocusedGeometry(geom);
    const mapEl = document.getElementById('cartografia-entrada');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const territoriosItems = territorios.status === 'ok' ? territorios.items : [];
  const evidenciasOkCount = evidencias.filter((e) => e.status === 'ok').length;

  const uiOperationalState: UiOperationalState = resolveUiOperationalState({
    loading: territorios.status === 'loading' || health.status === 'checking',
    error: lastDataSourceError,
    mode: runtimeMode,
    itemCount: territoriosItems.length,
  });

  const operationalOriginLabel = resolveOperationalOriginLabel({
    isDemoNamespace,
    mode: runtimeMode,
  });

  const handleToggleDemoNamespace = () => {
    const next = !isDemoNamespace;
    setIsDemoNamespace(next);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', next ? '/demo' : '/');
    }
  };

  // Sonda de idempotencia y error (EV-005 / R5): lógica extraída 1:1 a
  // lib/idempotencyProbe (corte 23); App solo retiene el estado del resultado.
  const handleRunIdempotencyAndErrorProbe = async () => {
    setIdempotencyProbeResult(await runIdempotencyAndErrorProbe());
  };

  // Montaje del laboratorio bajo ruta apartada #lab (refactor /lab PR-2): sin
  // el hash el laboratorio no se renderiza y la lente efectiva es 'all', de
  // modo que el ciudadano ve el producto completo; con #lab el estudio
  // gobierna la lente cognitiva activa como hasta hoy.
  const [isLabRoute] = useState<boolean>(() =>
    modoLab || (typeof window !== 'undefined' ? window.location.hash === '#lab' : false),
  );
  // WP-2.1 (Ola 2, D-AR-8, ficha §4): un solo estado de ruta resuelto contra
  // la tabla (rutas.ts). Los derivados de abajo y la única escucha del hash
  // reemplazan a los cuatro efectos que leían el hash por separado.
  const [rutaResuelta, setRutaResuelta] = useState<RutaResuelta | null>(() =>
    typeof window !== 'undefined' ? resolverRuta(window.location.hash) : null,
  );

  // INTER-TERR IT-R5 (#614, épica #607): hash «#nodo/:key» o «#nodo/:key/:sub»
  // — itinerario por nodo (navegación, no comparación, R5/ADR-036); la
  // existencia del nodo se valida contra territorios (t.key) en el render —
  // sin hash de nodo no monta nada. M0: obra sobre App declarada.
  const rutaNodoKey =
    rutaResuelta !== null && (rutaResuelta.ruta.id === 'nodo' || rutaResuelta.ruta.id === 'subnodo')
      ? rutaResuelta.parametros.nodo
      : null;
  useEffect(() => {
    if (typeof document === 'undefined' || rutaNodoKey === null) return;
    document.getElementById('itinerario-nodo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [rutaNodoKey]);
  // MONTAJE #962: estado territorial activo para TerritorialNavStrip — nodo y
  // subnodo derivados de la ruta resuelta (R15: hash desconocido → null).
  const rutaTerritorial: { nodo: string; sub: string | null } | null =
    rutaResuelta !== null && (rutaResuelta.ruta.id === 'nodo' || rutaResuelta.ruta.id === 'subnodo')
      ? {
          nodo: rutaResuelta.parametros.nodo,
          sub: rutaResuelta.ruta.id === 'subnodo' ? rutaResuelta.parametros.sub : null,
        }
      : null;
  // F5 + ficha §4 (WP-2.1): los paneles reciben el id por prop; App lo deriva
  // de la tabla de rutas (ya no hay un listener por panel).
  const comercioIdRuta =
    rutaResuelta !== null && rutaResuelta.ruta.id === 'comercio' ? rutaResuelta.parametros.id : null;
  const lugarIdRuta =
    rutaResuelta !== null && rutaResuelta.ruta.id === 'lugar' ? rutaResuelta.parametros.id : null;

  // Nodo canónico activo real (no hardcodeado): primero la ruta «#nodo/:key»,
  // luego el nodo seleccionado del explorador; fallback declarado «capital».
  const nodoCanonicoActivo: NodoCanonicoId =
    (rutaTerritorial?.nodo ? NODO_CANONICO_SLUG[rutaTerritorial.nodo] : null) ??
    NODO_CANONICO_SLUG[selectedNodeKey ?? 'capital'] ??
    'nodo-capital-san-juan';

  // WP-0.6·2 (H-2): la clave y el subnodo del hash se validan contra el
  // catálogo canónico. Si el hash pide un lugar que no existe, NINGUNO se
  // muestra como si fuera otro: la franja queda sin lugar elegido y el Mapa
  // declara «No encontramos ese lugar.» (R15: se declara, jamás se inventa).
  const canonicoDeRuta =
    rutaTerritorial === null ? null : NODO_CANONICO_SLUG[rutaTerritorial.nodo] ?? null;
  const subnodoDeRuta =
    canonicoDeRuta !== null && rutaTerritorial !== null && rutaTerritorial.sub !== null
      ? getSubnodosByNode(canonicoDeRuta).find((s) => s.slug === rutaTerritorial.sub) ?? null
      : null;
  const rutaPideSubInexistente =
    canonicoDeRuta !== null &&
    rutaTerritorial !== null &&
    rutaTerritorial.sub !== null &&
    subnodoDeRuta === null;


  // REF-R3 (#636, épica REF #633): IA de 5 destinos + 3 capas — la vista ES el
  // hash (tabla de rutas, WP-2.1). Sin hash el destino es Inicio; #lab
  // mantiene su guard (Transparencia, WP-2.4: en modoLab no se redirige); un
  // hash no reconocido NO cambia el destino (R15: jamás asume).
  const [destinoIA, setDestinoIA] = useState<DestinoIA>(() =>
    typeof window !== 'undefined' ? (resolverRuta(window.location.hash)?.ruta.destino ?? 'inicio') : 'inicio',
  );
  useEffect(() => {
    // WP-2.1 (ficha §4): la única escucha del producto vive acá. Resuelve la
    // tabla una vez y alimenta todos los derivados; el guard de #lab (WP-2.4)
    // se mantiene: en el producto redirige a lab.html, en modoLab no.
    const alCambiarHash = () => {
      const resuelta = resolverRuta(window.location.hash);
      setRutaResuelta(resuelta);
      if (resuelta !== null && resuelta.ruta.destino !== null) setDestinoIA(resuelta.ruta.destino);
      if (!modoLab && window.location.hash === '#lab') window.location.replace('lab.html');
    };
    if (!modoLab && window.location.hash === '#lab') window.location.replace('lab.html');
    window.addEventListener('hashchange', alCambiarHash);
    return () => window.removeEventListener('hashchange', alCambiarHash);
  }, [modoLab]);
  const tituloDestinoIA = tituloDeDestino(destinoIA);
  const effectiveDesignLens: DesignLensKey = isLabRoute
    ? activeDesignLens
    : 'all';

  return (
    <FallaEnPalabrasBoundary
      fallback={(causa) => <CarcasaFalla destinoActivo={destinoIA} causa={causa} />}
    >
    <Suspense fallback={<CarcasaEsperando destinoActivo={destinoIA} />}>
      {gmpQuotaExceeded && <GmpQuotaBanner />}

      {/* Banner obligatorio Paso 6 cuando opera la fuente sintética (VITE_MOCK_API=1 o modo synthetic) — extraída 1:1 a SyntheticModeWarningBanner (FE-DEUDA-02 #293, corte 3) */}
      {(runtimeMode === 'synthetic' || useSyntheticInDemo) && (
        <SyntheticModeWarningBanner activeDataSourceName={activeDataSource.name} />
      )}

      {/* CARCASA-2 CA-R2 (#801, orden M0 expresa de la DH 2026-12-06): la franja de
          ingeniería «Origen activo · Modo runtime · Estado UI» pasa a solo-#lab
          (informe «Interfaz OPERATIVA», pieza 5 — decisión «Pasan a transparencia»). */}
      {isLabRoute && (
        <OperationalOriginStrip
          operationalOriginLabel={operationalOriginLabel}
          runtimeMode={runtimeMode}
          modeSourceLabel={modeSourceLabel}
          uiOperationalState={uiOperationalState}
          isDemoNamespace={isDemoNamespace}
          onToggleDemoNamespace={handleToggleDemoNamespace}
        />
      )}

      {/* CARCASA-2 CA-R2 (#801, orden M0 expresa de la DH 2026-12-06): la franja de
          ingeniería «Contrato Visual · Estados R5-UI» (con su selector de tema
          histórico) pasa a solo-#lab. La superficie del vecino usa Más › Apariencia
          (CA-R1). Informe «Interfaz OPERATIVA», pieza 5. */}
      {isLabRoute && (
        <TokenEvolutionStrip
          themeMode={themeMode}
          onSelectThemeMode={setThemeMode}
        />
      )}

      {/* OP-R1 (épica #724): cabecera en lenguaje de vecino — marca (→ #inicio)
          + una sola acción primaria «Reportar» (→ #reportar). Sin jerga ni
          acciones de laboratorio; la navegación de 5 destinos es NavDestinos. */}
      <TopBarHeader destinoActivo={destinoIA} />

      {/* REF-R3 (#636, épica REF #633): navegación de 5 destinos + entrada a
          Transparencia (#lab, guard intacto). Links de hash reales con
          aria-current; el cambio de destino se anuncia en la región de estado
          (SC 4.1.3, patrón EV-122). */}
      <NavDestinos destinoActivo={destinoIA} />
      {/* MONTAJE #962 (orden M0 expresa de la DH, 11/12): selector compacto
          «San Juan ▾ › Nodo › Subnodo» con árbol flotante (PR #961, versión
          ratificada en EV-212). Sincroniza con el hash «#nodo/:key[/:sub]»
          (parseo estricto R15); selección escribe hash + nodo activo y aterriza
          en la vista territorial (mapa); jamás geometría puntual de persona;
          sin ranking (orden ratificado EV-212). */}
      {!isLabRoute && (
        <TerritorialNavStrip
          activeNodeId={rutaTerritorial === null ? nodoCanonicoActivo : canonicoDeRuta}
          activeSubnodoId={subnodoDeRuta?.id ?? null}
          onSelectNode={(nodeId) => {
            const slug = SLUG_DE_NODO_CANONICO[nodeId];
            if (!slug) return; // R15: jamás escribir un hash que no sepamos leer
            setSelectedNodeKey(slug);
            setDestinoIA('mapa');
            window.location.hash = `#nodo/${slug}`;
          }}
          onSelectSubnodo={(subId) => {
            if (subId === null) {
              setDestinoIA('mapa');
              window.location.hash = `#nodo/${SLUG_DE_NODO_CANONICO[nodoCanonicoActivo]}`;
              return;
            }
            const entrada = NODOS_NAV_ITEMS.find((n) =>
              getSubnodosByNode(n.id).some((s) => s.id === subId),
            );
            const sub = entrada ? getSubnodosByNode(entrada.id).find((s) => s.id === subId) : null;
            const slugNodo = entrada ? SLUG_DE_NODO_CANONICO[entrada.id] : null;
            if (!entrada || !sub || !slugNodo) return; // R15
            setSelectedNodeKey(SLUG_DE_NODO_CANONICO[entrada.id]);
            setDestinoIA('mapa');
            window.location.hash = `#nodo/${slugNodo}/${sub.slug}`;
          }}
          onNavigateHash={(hash) => {
            window.location.hash = hash; // App ya resuelve destinos con parseo estricto
          }}
        />
      )}

      <p role="status" aria-live="polite" className="sr-only">
        destino: {tituloDestinoIA}
      </p>

      {isLabRoute && (
        <>

      {/* PROTOTIPO BASE CONSOLIDADA (3 de septiembre 2026) MONTADO SOBRE EL PROTOTIPO DE LA PÁGINA */}
      <BaseConsolidadaPrototype
        selectedNodeKey={selectedNodeKey}
        onSelectCanonicalNodeKey={(canonicalKey) => {
          setSelectedNodeKey(canonicalKey);
          setExternalPlatformTerritoryFilter(
            canonicalKey === 'capital'
              ? 'gran-san-juan-capital'
              : canonicalKey === 'caucete'
                ? 'caucete'
                : 'iglesia',
          );
        }}
        showFullPageCockpit={showFullPageCockpit}
        onToggleFullPageCockpit={() => setShowFullPageCockpit((prev) => !prev)}
        onJumpToSection={(sectionId) => {
          if (!showFullPageCockpit) {
            setShowFullPageCockpit(true);
            setTimeout(() => {
              document
                .getElementById(sectionId)
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 80);
          } else {
            document
              .getElementById(sectionId)
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
      />

        </>
      )}


      <main
        id="top"
        className="container"
        style={{ display: showFullPageCockpit ? 'block' : 'none' }}
      >
        {/* REF-R6 (#639, épica REF #633): Inicio como puerta del nodo — nodo
            actual, 3 acciones equivalentes y datos del observatorio con
            DatoConFuente (REF-R5). Montaje M0: 1 import + 1 mount. */}
        {destinoIA === 'inicio' && (
        <>
          {/* OP-R1 (épica #724): bloque «qué es» con texto de productoTexto
              (fuente única editable por la DH) — sin portada de laboratorio. */}
          <InicioQueEs />
          <InicioNodoPanel
            nodoKey={selectedNodeKey}
            nodo={territoriosItems.find((t) => t.key === selectedNodeKey) ?? null}
          />
        </>
        )}

        {/* 0b. Entrada territorial mapa-primero (INTER-TERR IT-R1 #610, épica #607): el mapa es la
            puerta del producto (ADR-085 propuesta, mandato DH 2026-11-23): visible sin #lab y sin
            condición de lente; lectura real por DataSource (EV-010). Sin API key, el componente
            entrega el equivalente textual honesto (WCAG 2.2 AA 1.4.1), nada simulado (R15). Los
            focos de geolocalización hacen scroll hasta acá (#cartografia-entrada). */}
        {destinoIA === 'mapa' && (
        <div id="cartografia-entrada">
          <TerritoriosMap
            territorios={territoriosItems}
            focusedTerritorioId={focusedTerritorioId}
            spatialGeometries={spatialGeometries}
            focusedGeometry={focusedGeometry}
          />
          {/* REF-R7 (#640, épica REF #633): lectura del mapa en texto (lista
              equivalente accesible, WCAG 1.4.1 persistente) + «Fuente de esta
              capa» por capa (corte + cobertura + fuente exacta). Presentación
              pura; anti-ranking R5/ADR-036; R15 null ≠ 0. */}
          <MapaLecturaPanel
            territorios={territoriosItems}
            spatialGeometries={spatialGeometries}
          />
          {/* OP-R1 (épica #724): estado del modelo federado visible en claro
              (R5, sin fallo silencioso) — se anuncia en región de status. */}
          <p
            role="status"
            aria-live="polite"
            className="estado-modelo-federado"
            data-state={modeloFederadoEstado}
          >
            {textoEstadoModeloFederado(modeloFederadoEstado, modeloFederadoMensaje)}
            {/* CARCASA-2 CA-R4 (#803, decisión DH 2026-12-06 4/4): «Reintentar»
                solo en los 2 estados de fallo; re-corre la carga ya existente. */}
            {(modeloFederadoEstado === 'sin_datos' || modeloFederadoEstado === 'error') && (
              <button
                type="button"
                className="btn-filter estado-modelo-federado__reintentar"
                onClick={() => { void cargarModeloFederado(); }}
              >
                Reintentar
              </button>
            )}
          </p>
        </div>
        )}

        {/* WP-0.6·2 (H-2): el hash pidió un subnodo que no está en el catálogo —
            se declara «No encontramos ese lugar.», el Mapa queda sin ese lugar
            (R15: jamás muestra otro lugar en su nombre). */}
        {destinoIA === 'mapa' && rutaPideSubInexistente && (
          <p role="alert" aria-live="polite">
            No encontramos ese lugar.
          </p>
        )}

        {/* 0b-2. Itinerario por nodo (INTER-TERR IT-R5 #614, épica #607): hash «#nodo/:key» o
            «#nodo/:key/:sub» (WP-0.6·2) — mapa + observatorio + reportes + fichas de UN nodo
            (navegación, no comparación R5/ADR-036); lectura 100 % pública sin JWT; hash de
            nodo inexistente declara vacío honesto (R15); la escritura exige sesión y
            sigue en A1 (ADR-084). */}
        {rutaNodoKey !== null && destinoIA === 'mapa' && (
          <div id="itinerario-nodo">
            <ItinerarioNodoPanel
              nodoKey={rutaNodoKey}
              nodo={territoriosItems.find((t) => t.key === rutaNodoKey) ?? null}
              cargandoDirectorio={territorios.status === 'loading'}
              onEnfocarSobreMapa={handleFocusOnGoogleMap}
            />
          </div>
        )}

        {/* ESTUDIO DE DISEÑO HEURÍSTICO Y RECURSIVO FRONTEND (Nivel Premiación Internacional · ADR-034 + Modelos Base) */}
        {isLabRoute && (
          <>
        <section
          id="estudio-diseno-heuristico-frontend"
          className="card"
          data-state="ok"
        >
          {/* Header del ESTUDIO — extraido 1:1 a DesignStudioHeader (FE-DEUDA-02 #293, corte 23) */}
          <DesignStudioHeader />

          {/* 1. Selector Ejecutivo de Lentes Cognitivas (H-TER-03: Reducción de fatiga lineal) — extraída 1:1 a CognitiveLensSelector (FE-DEUDA-02 #293, corte 7) */}
          <CognitiveLensSelector
            activeDesignLens={effectiveDesignLens}
            onSelectLens={setActiveDesignLens}
          />

          {/* MESA OPERATIVA EN VIVO — LENTE I: ATLAS & COCKPIT «COCO-BABA» (DEMO BASE + CARTOGRAFÍA SRID=4326) — extraída 1:1 a LensOneAtlasWorkbench (FE-DEUDA-02 #293, corte 8) */}
          {effectiveDesignLens === 'lens_atlas_coco_baba' && (
            <LensOneAtlasWorkbench
              selectedNodeKey={selectedNodeKey}
              externalCockpitMacroView={externalCockpitMacroView}
              onSelectNodeKey={setSelectedNodeKey}
              onInspectNode={setInspectedNodeKey}
              onSelectCockpitMacroView={setExternalCockpitMacroView}
              onFilterPlatformTerritory={setExternalPlatformTerritoryFilter}
              onFocusInspectionStation={setActiveInspectionStation}
              onSelectRecursiveLink={setSelectedRecursiveLinkIdx}
              onSelectDesignLens={setActiveDesignLens}
            />
          )}

          {/* MESA OPERATIVA EN VIVO — LENTE II: FLUJO VERTICAL (13 MÓDULOS + 11 ESLABONES) Y ESTADOS R5-UI — extraída 1:1 a LensTwoVerticalFlowWorkbench (FE-DEUDA-02 #293, corte 9) */}
          {effectiveDesignLens === 'lens_vertical_r5ui' && (
            <LensTwoVerticalFlowWorkbench
              externalPlatformTerritoryFilter={externalPlatformTerritoryFilter}
              externalPlatformSection={externalPlatformSection}
              operationalOriginLabel={operationalOriginLabel}
              onFilterPlatformTerritory={setExternalPlatformTerritoryFilter}
              onSelectNodeKey={setSelectedNodeKey}
              onSelectPlatformSection={setExternalPlatformSection}
              onFocusInspectionStation={setActiveInspectionStation}
              onSelectRecursiveLink={setSelectedRecursiveLinkIdx}
              onSelectDesignLens={setActiveDesignLens}
            />
          )}

          {/* MESA OPERATIVA EN VIVO — LENTE III: SOBERANÍA DE NODOS, POSTGIS H2–H4 & ALERTAS PUSH FCM / FIRESTORE — extraída 1:1 a LensThreeSovereigntyWorkbench (FE-DEUDA-02 #293, corte 10) */}
          {effectiveDesignLens === 'lens_sovereignty_fcm' && (
            <LensThreeSovereigntyWorkbench
              federalSovereignty={federalSovereignty}
              accreditedCustodians={accreditedCustodians}
              spatialGeometries={spatialGeometries}
              spatialIntersections={spatialIntersections}
              syncPacks={syncPacks}
              multiScaleSyntheses={multiScaleSyntheses}
              offlineFieldQueue={offlineFieldQueue}
              lineageChainCount={lineageChain.length}
              telemetryWebhooksCount={telemetryWebhooks.length}
              selectedNodeKey={selectedNodeKey}
              externalNodeAuditFilter={externalNodeAuditFilter}
              station04LineageResult={station04LineageResult}
              station04LastFcmAlert={station04LastFcmAlert}
              onToggleNodeSovereignty={handleToggleNodeSovereignty}
              onAuditLineage={handleAuditLineage}
              onExecuteSpatialIntersection={handleExecuteSpatialIntersection}
              onExecuteBatchSync={handleExecuteBatchSync}
              onSelectNodeKey={setSelectedNodeKey}
              onFilterPlatformTerritory={setExternalPlatformTerritoryFilter}
              onSelectNodeAuditFilter={setExternalNodeAuditFilter}
              onFocusInspectionStation={setActiveInspectionStation}
              onSelectRecursiveLink={setSelectedRecursiveLinkIdx}
              onSelectDesignLens={setActiveDesignLens}
              onSetStation04LineageResult={setStation04LineageResult}
            />
          )}

          {/* MESA OPERATIVA EN VIVO — LENTE IV: CONTRATOS EPISTÉMICOS (C1–C5 · 19 MODELOS PRISMA), COPILOTO IA ÉTICO TRIPARTITO Y EV-001..EV-018 — extraída 1:1 a LensFourEpistemicContractsWorkbench (FE-DEUDA-02 #293, corte 11) */}
          {effectiveDesignLens === 'lens_epistemic_contracts' && (
            <LensFourEpistemicContractsWorkbench
              selectedNodeKey={selectedNodeKey}
              externalRecursiveTab={externalRecursiveTab}
              externalCopilotTab={externalCopilotTab}
              externalCopilotRole={externalCopilotRole}
              prismaIntegrityPreC5={prismaIntegrityPreC5}
              station05C1C5Result={station05C1C5Result}
              station05TripartiteResult={station05TripartiteResult}
              evidencias={evidencias}
              lineageChainCount={lineageChain.length}
              eventsRawCount={eventsRaw.length}
              onSelectDesignLens={setActiveDesignLens}
              onFocusInspectionStation={setActiveInspectionStation}
              onSelectRecursiveLink={setSelectedRecursiveLinkIdx}
              onSelectNodeKey={setSelectedNodeKey}
              onSelectRecursiveTab={setExternalRecursiveTab}
              onSelectCopilotTab={setExternalCopilotTab}
              onSetPrismaIntegrityPreC5={setPrismaIntegrityPreC5}
              onSetStation05C1C5Result={setStation05C1C5Result}
              onSetStation05TripartiteResult={setStation05TripartiteResult}
              onRunIdempotencyAndErrorProbe={handleRunIdempotencyAndErrorProbe}
              onReloadFederatedModel={cargarModeloFederado}
              onSyncAll={sincronizarTodo}
            />
          )}

          {/* CENTRO DE EXPORTACIÓN Y HANDOFF HACIA [agent: vibe] (ADR-034 · R12 · R15) — extraído 1:1 a VibeAgentExportHandoffCenter (FE-DEUDA-02 #293, corte 12) */}
          <VibeAgentExportHandoffCenter onReloadFederatedModel={cargarModeloFederado} />

          {/* 2. Cadena Recursiva de 5 Eslabones: Del Modelo Base del Monorepo al Píxel (Interactiva) — extraída 1:1 a RecursiveDesignChainSection (FE-DEUDA-02 #293, corte 19) */}
          <div className="coco-baba-triage-box" style={{ marginBottom: 0 }}>
            <RecursiveDesignChainSection
              selectedRecursiveLinkIdx={selectedRecursiveLinkIdx}
              onSelectRecursiveLink={setSelectedRecursiveLinkIdx}
            />

            {/* 3. Matriz de las 6 Heurísticas de Premiación Internacional en Innovación Territorial (H-TER-01 a H-TER-06) — extraída 1:1 a HeuristicsAwardMatrix (FE-DEUDA-02 #293, corte 13) */}
            <HeuristicsAwardMatrix onSelectDesignLens={setActiveDesignLens} />

            {/* 4. Mesa de Inspección Interactiva Guiada en 5 Estaciones (Carlos Leonidas ↔ [agent: google]) — extraída 1:1 a InspectionStationsConsole (FE-DEUDA-02 #293, corte 20) */}
            <InspectionStationsConsole
              activeInspectionStation={activeInspectionStation}
              onFocusInspectionStation={setActiveInspectionStation}
              onSelectRecursiveLink={setSelectedRecursiveLinkIdx}
              onSelectDesignLens={setActiveDesignLens}
              stationVerdicts={stationVerdicts}
              onSetStationVerdicts={setStationVerdicts}
              themeMode={themeMode}
              onSetThemeMode={setThemeMode}
              selectedNodeKey={selectedNodeKey}
              onSelectNodeKey={setSelectedNodeKey}
              onInspectNode={setInspectedNodeKey}
              onRunIdempotencyAndErrorProbe={handleRunIdempotencyAndErrorProbe}
              useSyntheticInDemo={useSyntheticInDemo}
              onSetUseSyntheticInDemo={setUseSyntheticInDemo}
              onToggleNodeSovereignty={handleToggleNodeSovereignty}
              inspectionCopiedFeedback={inspectionCopiedFeedback}
              onSetInspectionCopiedFeedback={setInspectionCopiedFeedback}
              externalCockpitMacroView={externalCockpitMacroView}
              onSelectCockpitMacroView={setExternalCockpitMacroView}
              externalCustodianFilter={externalCustodianFilter}
              onSelectCustodianFilter={setExternalCustodianFilter}
              territoriosItems={territoriosItems}
              spatialGeometries={spatialGeometries}
              layersByNode={layersByNode}
              features={features}
              reports={reports}
              onFocusOnGoogleMap={handleFocusOnGoogleMap}
              activeDataSource={activeDataSource}
              runtimeMode={runtimeMode}
              uiOperationalState={uiOperationalState}
              operationalOriginLabel={operationalOriginLabel}
              idempotencyProbeResult={idempotencyProbeResult}
              evidenciasOkCount={evidenciasOkCount}
              externalPlatformSection={externalPlatformSection}
              onSelectPlatformSection={setExternalPlatformSection}
              externalPlatformTerritoryFilter={externalPlatformTerritoryFilter}
              onSelectPlatformTerritoryFilter={setExternalPlatformTerritoryFilter}
              externalSovereigntyFilter={externalSovereigntyFilter}
              onSelectSovereigntyFilter={setExternalSovereigntyFilter}
              externalNodeAuditFilter={externalNodeAuditFilter}
              onSelectNodeAuditFilter={setExternalNodeAuditFilter}
              station04LastFcmAlert={station04LastFcmAlert}
              station04LineageResult={station04LineageResult}
              onStation04LineageResult={setStation04LineageResult}
              onAuditLineage={handleAuditLineage}
              onExecuteBatchSync={handleExecuteBatchSync}
              federalSovereignty={federalSovereignty}
              lineageChain={lineageChain}
              accreditedCustodians={accreditedCustodians}
              spatialIntersections={spatialIntersections}
              offlineFieldQueue={offlineFieldQueue}
              telemetryWebhooks={telemetryWebhooks}
              syncPacks={syncPacks}
              eventsRaw={eventsRaw}
              evidencias={evidencias}
              multiScaleSyntheses={multiScaleSyntheses}
              temporalSnapshots={temporalSnapshots}
              externalCopilotTab={externalCopilotTab}
              onSelectCopilotTab={setExternalCopilotTab}
              externalCopilotRole={externalCopilotRole}
              onSelectCopilotRole={setExternalCopilotRole}
              externalRecursiveTab={externalRecursiveTab}
              onSelectRecursiveTab={setExternalRecursiveTab}
              station05C1C5Result={station05C1C5Result}
              onSetStation05C1C5Result={setStation05C1C5Result}
              prismaIntegrityPreC5={prismaIntegrityPreC5}
              onSetPrismaIntegrityPreC5={setPrismaIntegrityPreC5}
              station05TripartiteResult={station05TripartiteResult}
              onSetStation05TripartiteResult={setStation05TripartiteResult}
              station05PrismaFilter={station05PrismaFilter}
              onSelectStation05PrismaFilter={setStation05PrismaFilter}
              inspectionCertificateSignedHash={inspectionCertificateSignedHash}
              onSetInspectionCertificateSignedHash={setInspectionCertificateSignedHash}
              onReloadFederatedModel={cargarModeloFederado}
              onSincronizarTodo={sincronizarTodo}
            />
          </div>
        </section>
          </>
        )}

        {/* PLATAFORMA TERRITORIAL REAL DELOCALSOY.AR: 13 MÓDULOS DE DOMINIO Y PRIMER FLUJO VERTICAL (ACTIVO VERIFICADO E2E) — CARCASA-2 CA-R2 (#801): hub de 13 módulos a solo-#lab (decisión DH 2/12 «Pasan a transparencia», confirmada como orden M0 el 6/12) */}
        {isLabRoute && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_vertical_r5ui') && (
          <TerritorialPlatformHub
            onFocusTerritoryOnMap={(territoryId) => {
              handleFocusOnGoogleMap(territoryId);
            }}
            onRefreshCoreEvents={async () => {
              await cargarModeloFederado();
            }}
            externalActiveSection={externalPlatformSection}
            externalTerritoryFilter={externalPlatformTerritoryFilter}
          />
        )}

        {isLabRoute && (
          <>

        {/* SECCIÓN AISLADA /demo (#16, #17, #18), CONTRATO DataSource Y AUDITORÍA EV-007 A EV-018 — extraída 1:1 a DemoDataSourceAuditSection (FE-DEUDA-02 #293, primer corte) */}
        {(effectiveDesignLens === 'all' ||
          effectiveDesignLens === 'lens_vertical_r5ui' ||
          effectiveDesignLens === 'lens_epistemic_contracts') && (
          <DemoDataSourceAuditSection
            useSyntheticInDemo={useSyntheticInDemo}
            onToggleSyntheticInDemo={() => setUseSyntheticInDemo((prev) => !prev)}
            onRunIdempotencyAndErrorProbe={handleRunIdempotencyAndErrorProbe}
            idempotencyProbeResult={idempotencyProbeResult}
            operationalOriginLabel={operationalOriginLabel}
          />
        )}
          </>
        )}


        {/* 0. Consola Administrativa Consolidada: Salud de Nodos, Soberanía Federal y Actividad de Auditoría */}
        {isLabRoute && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_sovereignty_fcm') &&
          federalSovereignty.length > 0 && (
            <AdminSovereigntyDashboard
              federalSovereignty={federalSovereignty}
              territorios={territoriosItems}
              eventsRaw={eventsRaw}
              lineageChain={lineageChain}
              evidencias={evidencias}
              accreditedCustodians={accreditedCustodians}
              telemetryWebhooks={telemetryWebhooks}
              offlineFieldQueue={offlineFieldQueue}
              temporalSnapshots={temporalSnapshots}
              apiHealthStatus={health.status}
              apiHealthSummary={
                health.status === 'ok'
                  ? 'Conectada'
                  : health.status === 'checking'
                    ? 'Verificando…'
                    : 'Degradada'
              }
              onToggleNodeSovereignty={handleToggleNodeSovereignty}
              onToggleTerritorioActivo={handleToggleActivo}
              onAuditLineage={handleAuditLineage}
              onExecuteBatchSync={handleExecuteBatchSync}
              onInspectNode={(nodeKey) => {
                setSelectedNodeKey(nodeKey);
                setInspectedNodeKey(nodeKey);
              }}
              onFocusOnGoogleMap={handleFocusOnGoogleMap}
              externalSovereigntyFilter={externalSovereigntyFilter}
              externalNodeAuditFilter={externalNodeAuditFilter}
            />
          )}

        {/* Tendencia Trimestral Recharts (2026-Q1 a 2026-Q4): Registros Territoriales y Verificación de Evidencias — CARCASA-2 CA-R2 (#801): tendencias a solo-#lab (decisión DH 2/12 «Pasan a transparencia», confirmada como orden M0 el 6/12) */}
        {isLabRoute && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_vertical_r5ui') && (
          <div id="tendencias-trimestrales">
            <QuarterlyTrendsSection
              territorios={territoriosItems}
              temporalSnapshots={temporalSnapshots}
              features={features}
              reports={reports}
              spatialGeometries={spatialGeometries}
              evidencias={evidencias}
            />
          </div>
        )}

        {isLabRoute && (
          <>

        {/* 1. Matriz del Modelo Territorial (Iterativo, Recursivo y Proyectivo) */}
        {(effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_epistemic_contracts') && (
          <HorizonOneArchitecturePanel />
        )}

        {/* 1B. Análisis Recursivo (H1–H3), Paridad Backend ↔ Frontend ↔ Prisma y Hoja de Ruta Prospectiva (Horizonte 4) */}
        {(effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_epistemic_contracts') && (
          <RecursiveProspectiveContractPanel
            onParityVerified={async () => {
              await cargarModeloFederado();
            }}
            externalActiveTab={externalRecursiveTab}
          />
        )}

        {/* 1C. Copiloto IA Ético Tripartito (ADR-004), Search & Maps Grounding, Voz en Campo y Tablero SECI en Firestore */}
        {(effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_epistemic_contracts') && (
          <EthicalAiCopilotPanel
            territorios={territoriosItems}
            selectedNodeKey={selectedNodeKey}
            onSelectNodeKey={setSelectedNodeKey}
            onFocusOnGoogleMap={handleFocusOnGoogleMap}
            onRefreshCore={sincronizarTodo}
            externalActiveTab={externalCopilotTab}
            externalRolePersona={externalCopilotRole}
          />
        )}
          </>
        )}


        {/* 2. Horizonte 1: Explorador Exhaustivo de Nodos Federados (Cockpit Integrado Demo Base + Ecosistema General) — CARCASA-2 CA-R2 (#801): explorador y comparador de nodos a solo-#lab (decisión DH 2/12 «Pasan a transparencia», confirmada como orden M0 el 6/12); el vecino lee el territorio con el Atlas + itinerario #nodo/:key */}
        {isLabRoute && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') &&
          territoriosItems.length > 0 && (
            <FederatedNodeExplorer
              territorios={territoriosItems}
              selectedNodeKey={selectedNodeKey}
              onSelectNodeKey={setSelectedNodeKey}
              layersByNode={layersByNode}
              categoriesByNode={categoriesByNode}
              features={features}
              reports={reports}
              eventsRaw={eventsRaw}
              spatialGeometries={spatialGeometries}
              federalSovereignty={federalSovereignty}
              evidencias={evidencias}
              runtimeMode={runtimeMode}
              onCreateReport={handleCreateReport}
              onAdvanceReport={handleAdvanceReport}
              onRecordHumanReview={handleRecordHumanReview}
              onToggleNodeSovereignty={handleToggleNodeSovereignty}
              onFocusOnGoogleMap={handleFocusOnGoogleMap}
              onOpenNodeDetailModal={(nodeKey) => setInspectedNodeKey(nodeKey)}
              onVisualValidateAsset={handleVisualValidateAsset}
              onExportVerified={handleWorkspaceExportVerified}
              externalCockpitMacroView={externalCockpitMacroView}
              externalCustodianFilter={externalCustodianFilter}
            />
          )}

        {isLabRoute && (
          <>

        {/* 3. Horizonte 2: Geometrías PostGIS, Custodia Cruzada Inter-Nodos y Serie Multitemporal */}
        {(effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_sovereignty_fcm') &&
          territoriosItems.length > 0 && (
            <HorizonTwoSpatialFederationPanel
              territorios={territoriosItems}
              spatialGeometries={spatialGeometries}
              syncPacks={syncPacks}
              temporalSnapshots={temporalSnapshots}
              onCreateGeometry={handleCreateGeometry}
              onCreateSyncPack={handleCreateSyncPack}
              onAckSyncPack={handleAckSyncPack}
              onFocusGeometryOnGoogleMap={handleFocusGeometryOnGoogleMap}
            />
          )}

        {/* 4. Horizonte 3: Síntesis Multi-Escala Bajo Contrato Ético, Linaje Criptográfico y Observatorio Federal */}
        {(effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_sovereignty_fcm') &&
          territoriosItems.length > 0 && (
            <HorizonThreeObservatoryPanel
              territorios={territoriosItems}
              multiScaleSyntheses={multiScaleSyntheses}
              lineageChain={lineageChain}
              federalSovereignty={federalSovereignty}
              onCreateSynthesis={handleCreateSynthesis}
              onRatifySynthesis={handleRatifySynthesis}
              onAuditLineage={handleAuditLineage}
              onToggleNodeSovereignty={handleToggleNodeSovereignty}
            />
          )}

        {/* 5. Horizonte 4: Consultas Espaciales PostGIS ST_Intersects, Cola Offline-First, Firmas Ed25519 y Webhooks Hídricos */}
        {(effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_sovereignty_fcm') &&
          territoriosItems.length > 0 && (
            <HorizonFourFieldAndTelemetryPanel
              territorios={territoriosItems}
              spatialGeometries={spatialGeometries}
              syncPacks={syncPacks}
              multiScaleSyntheses={multiScaleSyntheses}
              spatialIntersections={spatialIntersections}
              offlineFieldQueue={offlineFieldQueue}
              accreditedCustodians={accreditedCustodians}
              telemetryWebhooks={telemetryWebhooks}
              onExecuteSpatialIntersection={handleExecuteSpatialIntersection}
              onEnqueueOfflineFieldItem={handleEnqueueOfflineFieldItem}
              onExecuteBatchSync={handleExecuteBatchSync}
              onIssueEd25519Signature={handleIssueEd25519Signature}
              onIngestTelemetryWebhook={handleIngestTelemetryWebhook}
              onFocusGeometryOnGoogleMap={handleFocusGeometryOnGoogleMap}
            />
          )}
          </>
        )}


        {/* 5. Comparación Transversal Federada sin Homogeneización */}
        {destinoIA === 'mapa' && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') &&
          territoriosItems.length >= 2 && (
            <FederatedCompareView
              territorios={territoriosItems}
              layersByNode={layersByNode}
              features={features}
              spatialGeometries={spatialGeometries}
              onInspectNode={(nodeKey) => {
                setSelectedNodeKey(nodeKey);
                setInspectedNodeKey(nodeKey);
              }}
            />
          )}

        {/* 6. Trazabilidad Append-Only (events_raw) y Evidencias Ejecutables (EV-001 a EV-014) */}
        {isLabRoute && (
          <TraceabilityAndEvidenciasPanel
            eventsRaw={eventsRaw}
            evidencias={evidencias}
            onTestDuplicateHashIdempotency={handleTestDuplicateHashIdempotency}
            onVerifyEvidencia={handleVerifyEvidencia}
          />
        )}

        {/* 6. bis — REF-R5 (#638): demo de componentes base bajo #lab (los códigos
            se quedan bajo #lab según REF-R4): galería de estados honestos y
            DatoConFuente con datos de ejemplo, nada medido. */}
        {isLabRoute && (
          /* REF-R11 (#644, épica REF #633): panel organizador de Transparencia.
          M0 declarada: 1 import + 1 mount; la galería de estados de REF-R5
          (y sus demos DatoConFuente) viven dentro del panel, mismo id. */
          <TransparenciaPanel />
        )}

        {/* OBJE-RFC-005 (#576, épica OBJE-CAMPUS #531): Laboratorio GIS v0.1 —
        banco de trabajo de procedencia bajo #lab. M0 declarada: 1 import +
        1 mount; sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <LaboratorioGisPanel />
        )}
        {/* OBJE-RFC-017 (#585, épica OBJE-CAMPUS #531): Ciclo IV v0.1 — mapa de
        anclajes de resiliencia, IA, plataformas y TFC bajo #lab. M0 declarada:
        1 import + 1 mount; sin rutas nuevas (openapi intacta). FIX del PR #679:
        el mount vuelve al interior del componente (regresión del rebase de
        #675: había quedado a nivel de módulo, partiendo un comentario). */}
        {isLabRoute && (
          <CicloIVPanel />
        )}

        {/* OBJE-RFC-028 (#595, épica OBJE-CAMPUS #531): Cuaderno analítico del
        observatorio (BI v0.1) bajo #lab. M0 declarada: 1 import + 1 mount;
        sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <AnaliticaBiPanel />
        )}

        {/* OBJE-RFC-029 (#596, épica OBJE-CAMPUS #531): Banco de exportación e
        interoperabilidad v0.1 bajo #lab. M0 declarada: 1 import + 1 mount;
        sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <InteroperabilidadPanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-CLIMA v0.1 — módulo climático
        del organismo bajo #lab. M0 declarada: 1 import + 1 mount; sin rutas
        nuevas (openapi intacta). */}
        {isLabRoute && (
          <ClimaPanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-ALUVIÓN v0.1 — módulo del
        riesgo aluvional bajo #lab. M0 declarada: 1 import + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <AluvionPanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-CUENCA v0.1 — módulo cuenca
        del organismo bajo #lab. M0 declarada: 1 import + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <CuencasPanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-METRO v0.1 — módulo
        metropolitano bajo #lab. M0 declarada: 1 import + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <MetroPanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-ZONDA v0.1 — módulo cuenca
        aérea del viento bajo #lab. M0 declarada: 1 import + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <ZondaPanel />
        )}

{/* LIC-05 #735: MORF-R1 — análisis morfológico del sistema
        territorial bajo #lab. M0 declarada: 1 lazy + 1 mount; sin rutas
        nuevas (openapi intacta). */}
        {isLabRoute && (
          <MorfologicoPanel />
        )}

        {/* Épica ÁREA DE INTELIGENCIA TERRITORIAL #757: MIT-R1 — módulo
        M-IT transversal bajo #lab. M0 declarada: 1 lazy + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <InteligenciaTerritorialPanel />
        )}

        {/* Épica ÁREA DE ALTA CALIDAD DE VIDA SOCIAL #809: HQSL-R1 — módulo
        M-HQSL transversal bajo #lab. M0 declarada: 1 lazy + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <HqslPanel />
        )}

        {/* Épica ÁREA DE ALTA CALIDAD DE VIDA SOCIAL #809: DONUT-R1 — módulo
        M-DONUT transversal bajo #lab. M0 declarada: 1 lazy + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <DonutPanel />
        )}

        {/* Épica ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO #817:
        PLAT-R1 — módulo M-PLAT transversal bajo #lab. M0 declarada: 1 lazy
        + 1 mount; sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <PlataformasPanel />
        )}

        {/* Épica ÁREA DE CIUDAD INTELIGENTE #829: UCI-R1 — módulo M-UCI
        transversal bajo #lab. M0 declarada: 1 lazy + 1 mount; sin rutas
        nuevas (openapi intacta). */}
        {isLabRoute && (
          <UciPanel />
        )}

        {/* Épica ÁREA DE MARKETPLACE Y VITRINA DEL TERRITORIO #842: MV-R1 —
        módulo M-MV transversal bajo #lab. M0 declarada: 1 lazy + 1 mount;
        sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <MarketplaceVitrinaPanel />
        )}

        {/* Épica ÁREA DE AGUA Y CUENCAS DEL TERRITORIO #854: CUEN-R1 —
        módulo M-CUEN transversal bajo #lab. Complemento metodológico de
        M-CUENCA (tramos/monitorio): este módulo aporta zonificación,
        balance, actores, conflictos y fichas. M0 declarada: 1 lazy + 1
        mount; sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <CuenPanel />
        )}

        {/* Épica ÁREA DE SOSTENIBILIDAD URBANA Y LOCAL DEL TERRITORIO #890:
        SOST-R1 — módulo M-SOST transversal bajo #lab: metabolismo del nodo
        (flujos, forma, ambientes) complemento de M-CUENCA/M-CUEN. M0
        declarada: 1 lazy + 1 mount; sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <SostenibilidadPanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-RN150 v0.1 — módulo
        corredor bioceánico del norte bajo #lab. M0 declarada: 1 import +
        1 mount; sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <Rn150Panel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-ANDES v0.1 — módulo corredor
        andino bajo #lab. M0 declarada: 1 import + 1 mount; sin rutas
        nuevas (openapi intacta). */}
        {isLabRoute && (
          <AndesPanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-ESTE v0.1 — módulo red de
        servicios del este bajo #lab. M0 declarada: 1 import + 1 mount;
        sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <EstePanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-NORTE v0.1 — módulo
        microrregión norte agrícola bajo #lab. M0 declarada: 1 import +
        1 mount; sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <NortePanel />
        )}

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-SUR v0.1 — módulo
        microrregión oasis sur bajo #lab. M0 declarada: 1 import +
        1 mount; sin rutas nuevas (openapi intacta). */}
        {isLabRoute && (
          <SurPanel />
        )}

        {/* F6 (orden M0 de la DH, 2026-12-12): índice de Más — 1 import + 1 mount. */}
        {destinoIA === 'mas' && <MasIndice />}

        {/* 6b. Recorrido del Showcase (VIG-007 — Demo final): Caucete → Capital → Valle de Iglesia con estado real (R15) */}
        {destinoIA === 'mas' && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <ShowcaseRecorridoPanel />
        )}

        {/* 6b-portal. Portal público consolidador (RFC-059 #597, épica OBJE-CAMPUS #531):
            cara institucional honesta en una vista — qué es (reuso OP-R1), estados honestos,
            vacíos declarados por módulo, servicio informativo/avisos con fuente (LIC-R8/NC-R5)
            y transparencia por referencia (jamás re-acredita). Reputación jamás puntuable. */}
        {destinoIA === 'portal' && <PortalPanel dataSource={defaultDataSource} lugarId={lugarIdRuta} />}

        {/* 6c. Servicio informativo ciudadano del nodo Caucete (NC-R5 #142, NODO-CAU): capas v6,
            fuentes ADR-035 y ingestas publicadas (NC-EV-09) — acople por contrato DataSource (ADR-029) */}
        {destinoIA === 'mas' && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <ServicioInformativoPanel dataSource={defaultDataSource} />
        )}

        {/* 6d. Mercado de Proximidad (MARKET-CAP MK-1 #243, sub-épica #152): directorio de
            comercios federado con estados epistémicos honestos — acople por contrato
            DataSource (ADR-029), multinodo desde día 1 (decisión DH) */}
        {destinoIA === 'mas' && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <ComerciosPanel dataSource={defaultDataSource} comercioId={comercioIdRuta} />
        )}
        {/* F6 (orden M0 de la DH, 2026-12-12): Cuidados sale de «Herramientas por rol» y se
            muestra junto a los comercios — 1 mount (el import se suma arriba). Lectura pública. */}
        {destinoIA === 'mas' && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <CuidadosPanel />
        )}


        {/* 6d-bis. Panel independiente de gestión de productos ofrecidos para el comerciante
            (regla M0: 1 lazy import + 1 montaje bajo Más, 0 bytes en chunk inicial;
            sujeto a ratificación expresa DH y R15 explícito hasta montar ruta de servidor). */}
        {destinoIA === 'mas' && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <ProductosOfrecidosPanel dataSource={defaultDataSource} />
        )}

        {/* 6e. Vista del nodo Capital (NCAP-FE #163, cascada NODO-CAPITAL ratificada DH
            2026-11-05): Banco de Potencialidades (NCAP-R6), corredores v0.1 (NCAP-R4) y
            accesibilidad peatonal (NCAP-R5) — acople por contrato DataSource (ADR-029) */}
        {isLabRoute && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <NodoCapitalDashboard dataSource={defaultDataSource} />
        )}

        {/* 6f. Módulo de infraestructura y movilidad del nodo iglesia (VIG-014 #380,
            épica #377 — cierra NODO-VIG-3): dashboard VIG-013, mapa de capas, tablero de
            pedidos a DPV (VIG-012), formulario y seguimiento AMC (VIG-011) y planilla de
            papel — acople por contrato DataSource (ADR-029), degradación synthetic
            etiquetada (R15) */}
        {isLabRoute && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <VialidadMovilidadPanel dataSource={defaultDataSource} />
        )}

        {/* 6i. Atlas Territorial por nodo (MVP-1 RFC-021 #532, épica OBJE-CAMPUS #531):
            composición de SOLO-LECTURA de superficies ya acreditadas (ADR-084) con
            estados honestos por bloque — acople por contrato DataSource (ADR-040).
            Sin nueva escritura territorial, sin geometrías sensibles (patrón Iglesia)
            y jamás ranking entre nodos (R5/ADR-036); WCAG 2.2 AA (ADR-061). REF-R7 (#640, épica REF #633): el Atlas deja el destino «Más» y se funda en el destino Mapa — reemplaza al «Atlas» como destino suelto del PDF (decisión DH 2026-11-27). */}
        {destinoIA === 'mapa' && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <AtlasTerritorialPanel dataSource={defaultDataSource} />
        )}

        {/* 6g. STAGE Capital #215 (MONTAR-1 #442, armonizado MONTAR-2 #445): comercios de
            proximidad × espacios públicos del stage de diseño — material ILUSTRATIVO de
            stage, no acreditado (R15). Desde MONTAR-2 el stage filtra SOLO por los
            subnodos ratificados del nodo Capital (#154, PEC 2025: sj_capital_centro +
            sj_capital_desamparados) y los fixtures anclados a subnodos no ratificados
            (Concepción, Trinidad) salieron del dataset ilustrativo. Los estados
            «validado» del fixture NO son acreditación GitHub — la lectura REAL vive en
            ComerciosPanel (6d) y NodoCapitalDashboard (6e) por contrato DataSource
            (ADR-029). */}
        {isLabRoute && (
          <section className="card" data-state="ok" id="stage-capital-215">
            <h2>Stage Capital #215 — comercios × espacios públicos [STAGE · ILUSTRATIVO, R15]</h2>
            <StageCapital215Dashboard />
          </section>
        )}

        {/* 6h. STAGE Valle de Iglesia (MONTAR-1 #442, armonizado MONTAR-2 #445): dashboard
            del stage + navegador de transición federada [STAGE · DEMO R15] — la jerarquía
            territorial REAL del nodo (52 subnodos VIG-001) y la movilidad real
            (VialidadMovilidadPanel, 6f) viven por contrato DataSource (ADR-029); desde
            MONTAR-2 cada distrito del stage expone su clave sj_iglesia_* del seed VIG-001.
            El monitor de cuencas sigue siendo fixture ilustrativo sin procedencia ADR-035
            y la «transición federada» es demo local de UX, no un cambio real de sesión. */}
        {isLabRoute && (
          <section className="card" data-state="ok" id="stage-valle-de-iglesia">
            <h2>Stage Valle de Iglesia [STAGE · ILUSTRATIVO, R15]</h2>
            <NodeTransitionNavigator
              nodoActualId={stageNodoId}
              onCambiarNodo={setStageNodoId}
            />
            <NodoValleDeIglesiaDashboard />
          </section>
        )}

        {/* 7. Estado de Integración API y Registro Maestro de Nodos Territoriales — extraída 1:1 a MasterRegistrySection (FE-DEUDA-02 #293, corte 21) */}
        {isLabRoute && (effectiveDesignLens === 'all' || effectiveDesignLens === 'lens_atlas_coco_baba') && (
          <MasterRegistrySection
            health={health}
            territorios={territorios}
            filtro={filtro}
            onSetFiltro={setFiltro}
            nombre={nombre}
            onSetNombre={setNombre}
            provincia={provincia}
            onSetProvincia={setProvincia}
            focoNuevo={focoNuevo}
            onSetFocoNuevo={setFocoNuevo}
            submitting={submitting}
            onCreateTerritorio={handleCrearTerritorio}
            onToggleActivo={handleToggleActivo}
            onFocusOnGoogleMap={handleFocusOnGoogleMap}
            onSelectNodeKey={setSelectedNodeKey}
            onInspectNode={setInspectedNodeKey}
            onSincronizarTodo={sincronizarTodo}
          />
        )}

        {/* 8. Panel de exportación del workspace (WorkspacePanel): el mapa subió a la entrada del
            producto como #cartografia-entrada (INTER-TERR IT-R1 #610, épica #607) y el foco de
            geolocalización lo sigue ahí. */}
        {isLabRoute && (effectiveDesignLens === 'all' ||
          effectiveDesignLens === 'lens_atlas_coco_baba' ||
          effectiveDesignLens === 'lens_sovereignty_fcm') && (
          <div id="cartografia-workspace">
            <WorkspacePanel
              territorios={territoriosItems}
              features={features}
              reports={reports}
              spatialGeometries={spatialGeometries}
              syncPacks={syncPacks}
              temporalSnapshots={temporalSnapshots}
              multiScaleSyntheses={multiScaleSyntheses}
              lineageChain={lineageChain}
              evidencias={evidencias}
              onExportVerified={handleWorkspaceExportVerified}
            />
          </div>
        )}

        {/* 9. Artefactos A1–A4 (épica #268): sesión + paneles por rol — montaje único vía ArtefactosRoot (ART-R5 #274, regla M0).
            REF-R3 (#636): puente declarado (R15); REF-R8 (#641): el destino Reportar tiene vista
            propia (ReportarDestino); REF-R9 (#642): el destino Preguntar tiene vista propia
            (PreguntarDestino) y el A1 completo queda accesible desde Más. */}
        {/* 9-bis. REF-R8 (#641, épica REF #633): destino Reportar — wizard de 3 pasos que
            reencuadra el flujo PIZ-R6/EV-120 (misma ruta acreditada POST /api/reportes vía
            ClienteA1, 0 rutas nuevas). El A1 completo sigue accesible desde el destino Más. */}
        {/* Revisión Claude 18-dic (hallazgo 1): el proveedor de sesión sube por encima de los
            destinos — #reportar y #mas montan consumidores de useSesion (ReportarDestino,
            RelevamientoFormularioPanel) y el proveedor vivía solo dentro de ArtefactosRoot.
            Montaje único de la sesión en App.tsx: ArtefactosRoot dejó de envolver (sin
            provider duplicado que bifurque el estado). */}
        {(destinoIA === 'reportar' || destinoIA === 'preguntar' || destinoIA === 'mas') && (
          <SesionProvider>
            {destinoIA === 'reportar' && (
              <ReportarDestino nodoKey={selectedNodeKey ?? 'capital'} onElegirDepartamento={setSelectedNodeKey} />
            )}
            {destinoIA === 'preguntar' && (
              <PreguntarDestino nodoKey={selectedNodeKey ?? 'capital'} />
            )}
            {destinoIA === 'mas' && <ArtefactosRoot />}
        {/* REF-R10a (#670, épica REF #633): capa Relevamiento en modo lectura para TODAS las
            sesiones (decisión DH 2026-11-29, opción C — separación de #643 en R10a lectura /
            R10b #669 formulario). M0 declarada: 1 import + 1 mount bajo el destino Más. */}
            {destinoIA === 'mas' && (
              <RelevamientoLecturaPanel nodoKey={selectedNodeKey ?? 'capital'} />
            )}
          </SesionProvider>
        )}
        {/* CARCASA-2 CA-R1 (#799, decisión DH 2026-12-06 2/4): Más › Apariencia —
            selector de tema en lenguaje de vecino con persistencia y «Automático»
            siguiendo al celular. Presentación pura; el estado vive en App. */}
        {destinoIA === 'mas' && (
          <AparienciaPanel temaActivo={themeMode} onElegirTema={setThemeMode} />
        )}
        {/* 10. Vista consolidadora del montaje (MONTAR-2 #445): el apilado completo del
            artefacto de la plataforma — superficie real, nodos federados con su montaje
            ratificado, artefactos A1–A4, stages armonizados y acreditación de compilación,
            cada bloque con estado epistémico y fuente (R15). Regla M0: 1 import + 1 mount. */}
        {isLabRoute && <MontajePlataforma />}
        <footer>
          <p>{PIE_PRODUCTO}</p>
          {/* CARCASA-2 CA-R3 (#802, decisión DH 2026-12-06 1/4): «Transparencia»
              vive en el pie de toda la interfaz (#lab, guard intacto). */}
          <p className="pie-transparencia">
            <a href="#lab">Transparencia</a>
          </p>
        </footer>

        <FederatedNodeDetailModal
          territorio={
            inspectedNodeKey
              ? (territoriosItems.find((t) => t.key === inspectedNodeKey) ?? null)
              : null
          }
          onClose={() => setInspectedNodeKey(null)}
          layers={inspectedNodeKey ? (layersByNode[inspectedNodeKey] ?? []) : []}
          categories={
            inspectedNodeKey ? (categoriesByNode[inspectedNodeKey] ?? []) : []
          }
          features={features}
          reports={reports}
          spatialGeometries={spatialGeometries}
          sovereigntyRecord={
            inspectedNodeKey
              ? (federalSovereignty.find((s) => s.nodeKey === inspectedNodeKey) ??
                  null)
              : null
          }
          onAdvanceReport={handleAdvanceReport}
          onToggleNodeSovereignty={handleToggleNodeSovereignty}
          onNavigateToExplorer={(nodeKey) => {
            setSelectedNodeKey(nodeKey);
            const el = document.getElementById('nodos-federados');
            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          onFocusOnGoogleMap={handleFocusOnGoogleMap}
          onVisualValidateAsset={handleVisualValidateAsset}
          onExportVerified={handleWorkspaceExportVerified}
        />
      </main>
    </Suspense>
    </FallaEnPalabrasBoundary>
  );
}
