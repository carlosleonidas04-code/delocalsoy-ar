/**
 * DELocalSoy.AR — laboratorio (Transparencia), montado por lab.html.
 * WP-2.2: salió de App.tsx. Conserva el estado y las secciones del laboratorio;
 * las pantallas del producto, los datos y la dirección los comparte con App.
 */
import { type FormEvent, type SetStateAction, lazy, Suspense, useState } from 'react';
import { FallaEnPalabras, FallaEnPalabrasBoundary, type CausaFalla } from '../components/FallaEnPalabras';
import { FederatedNodeExplorer } from '../components/FederatedNodeExplorer';
import { Esperando } from '../components/Esperando';
import { NavDestinos } from '../components/NavDestinos';
import { PieProducto } from '../components/PieProducto';
import { SyntheticModeWarningBanner } from '../components/SyntheticModeWarningBanner';
import { TerritorialPlatformHub } from '../components/TerritorialPlatformHub';
import { TopBarHeader } from '../components/TopBarHeader';
import { sinteticoPorEntorno, useDatosTerritorio } from '../hooks/useDatosTerritorio';
import { useFederatedMutationHandlers } from '../hooks/useFederatedMutationHandlers';
import { useFocoMapa } from '../hooks/useFocoMapa';
import { useRutaProducto } from '../hooks/useRutaProducto';
import { useComoSeVe } from '../hooks/useComoSeVe';
import {
  resolveOperationalOriginLabel,
  resolveUiOperationalState,
  type UiOperationalState,
} from '../lib/dataSource';
import type { CustodianSovereigntyAlertRecord } from '../lib/firestoreEthicalStore';
import { runIdempotencyAndErrorProbe } from '../lib/idempotencyProbe';
import { tituloDeDestino, type DestinoIA } from '../lib/navegacionIA';
import { alternarSoberaniaNodo } from '../lib/soberaniaNodo';
import { defaultDataSource, type Territorio } from '../lib/territorioTypes';
import { DestinoActivo } from '../pantallas/DestinoActivo';
import { DetalleNodoDiferido } from '../pantallas/DetalleNodoDiferido';
import type { DesignLensKey } from './CognitiveLensSelector';
import type { CockpitMacroView } from './LensOneAtlasWorkbench';

/* OP-R1 (épica #724): los paneles que SOLO se montan bajo #lab pasan de
   import estático a lazy() — sus textos no viajan en el chunk inicial
   que descarga el vecino. */
const AdminSovereigntyDashboard = lazy(() =>
  import('../components/AdminSovereigntyDashboard').then((m) => ({
    default: m.AdminSovereigntyDashboard,
  })),
);
const NodoCapitalDashboard = lazy(() =>
  import('../components/NodoCapitalDashboard').then((m) => ({
    default: m.NodoCapitalDashboard,
  })),
);
const VialidadMovilidadPanel = lazy(() =>
  import('../components/VialidadMovilidadPanel').then((m) => ({
    default: m.VialidadMovilidadPanel,
  })),
);
const StageCapital215Dashboard = lazy(() =>
  import('../components/stage-capital/StageCapital215Dashboard').then((m) => ({
    default: m.StageCapital215Dashboard,
  })),
);
const NodeTransitionNavigator = lazy(() =>
  import('../components/stage-vig/NodeTransitionNavigator').then((m) => ({
    default: m.NodeTransitionNavigator,
  })),
);
const NodoValleDeIglesiaDashboard = lazy(() =>
  import('../components/stage-vig/NodoValleDeIglesiaDashboard').then((m) => ({
    default: m.NodoValleDeIglesiaDashboard,
  })),
);
const TraceabilityAndEvidenciasPanel = lazy(() =>
  import('../components/TraceabilityAndEvidenciasPanel').then((m) => ({
    default: m.TraceabilityAndEvidenciasPanel,
  })),
);
const TransparenciaPanel = lazy(() =>
  import('../components/transparencia/TransparenciaPanel').then((m) => ({
    default: m.TransparenciaPanel,
  })),
);
const LaboratorioGisPanel = lazy(() =>
  import('../components/laboratorioGis/LaboratorioGisPanel').then((m) => ({
    default: m.LaboratorioGisPanel,
  })),
);
const CicloIVPanel = lazy(() =>
  import('../components/cicloIV/CicloIVPanel').then((m) => ({
    default: m.CicloIVPanel,
  })),
);
const AnaliticaBiPanel = lazy(() =>
  import('../components/analiticaBi/AnaliticaBiPanel').then((m) => ({
    default: m.AnaliticaBiPanel,
  })),
);
const InteroperabilidadPanel = lazy(() =>
  import('../components/interoperabilidad/InteroperabilidadPanel').then((m) => ({
    default: m.InteroperabilidadPanel,
  })),
);
const ClimaPanel = lazy(() =>
  import('../components/clima/ClimaPanel').then((m) => ({
    default: m.ClimaPanel,
  })),
);
const AluvionPanel = lazy(() =>
  import('../components/aluvion/AluvionPanel').then((m) => ({
    default: m.AluvionPanel,
  })),
);
const CuencasPanel = lazy(() =>
  import('../components/cuencas/CuencasPanel').then((m) => ({
    default: m.CuencasPanel,
  })),
);
const MetroPanel = lazy(() =>
  import('../components/metro/MetroPanel').then((m) => ({
    default: m.MetroPanel,
  })),
);
const ZondaPanel = lazy(() =>
  import('../components/zonda/ZondaPanel').then((m) => ({
    default: m.ZondaPanel,
  })),
);

/* LIC-05 #735: MORF-R1 — el panel del análisis morfológico SOLO se monta
   bajo #lab: lazy() para que sus textos no viajen en el chunk inicial. */
const MorfologicoPanel = lazy(() =>
  import('../components/morfologico/MorfologicoPanel').then((m) => ({
    default: m.MorfologicoPanel,
  })),
);

/* Épica ÁREA DE INTELIGENCIA TERRITORIAL #757: MIT-R1 — el panel del
   módulo M-IT SOLO se monta bajo #lab: lazy() para que sus textos no
   viajen en el chunk inicial. */
const InteligenciaTerritorialPanel = lazy(() =>
  import('../components/it/InteligenciaTerritorialPanel').then((m) => ({
    default: m.InteligenciaTerritorialPanel,
  })),
);
/* Épica ÁREA DE ALTA CALIDAD DE VIDA SOCIAL #809: HQSL-R1 — el panel del
   módulo M-HQSL SOLO se monta bajo #lab: lazy() para que sus textos no
   viajen en el chunk inicial. */
const HqslPanel = lazy(() =>
  import('../components/hqsl/HqslPanel').then((m) => ({
    default: m.HqslPanel,
  })),
);
/* Épica ÁREA DE ALTA CALIDAD DE VIDA SOCIAL #809: DONUT-R1 — el panel del
   módulo M-DONUT SOLO se monta bajo #lab: lazy() para que sus textos no
   viajen en el chunk inicial. */
const DonutPanel = lazy(() =>
  import('../components/donut/DonutPanel').then((m) => ({
    default: m.DonutPanel,
  })),
);
/* Épica ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO #817: PLAT-R1 — el
   panel del módulo M-PLAT SOLO se monta bajo #lab: lazy() para que sus
   textos no viajen en el chunk inicial. */
const PlataformasPanel = lazy(() =>
  import('../components/plat/PlataformasPanel').then((m) => ({
    default: m.PlataformasPanel,
  })),
);
/* Épica ÁREA DE CIUDAD INTELIGENTE #829: UCI-R1 — el panel del módulo
   M-UCI SOLO se monta bajo #lab: lazy() para que sus textos no viajen en
   el chunk inicial. */
const UciPanel = lazy(() =>
  import('../components/uci/UciPanel').then((m) => ({
    default: m.UciPanel,
  })),
);
/* Épica ÁREA DE MARKETPLACE Y VITRINA DEL TERRITORIO #842: MV-R1 — el
   panel del módulo M-MV SOLO se monta bajo #lab: lazy() para que sus
   textos no viajen en el chunk inicial. */
const MarketplaceVitrinaPanel = lazy(() =>
  import('../components/mv/MarketplaceVitrinaPanel').then((m) => ({
    default: m.MarketplaceVitrinaPanel,
  })),
);
/* Épica ÁREA DE AGUA Y CUENCAS DEL TERRITORIO #854: CUEN-R1 — el panel
   del módulo M-CUEN SOLO se monta bajo #lab: lazy() para que sus textos
   no viajen en el chunk inicial. Complemento metodológico de M-CUENCA. */
const CuenPanel = lazy(() =>
  import('../components/cuen/CuenPanel').then((m) => ({
    default: m.CuenPanel,
  })),
);
/* Épica ÁREA DE SOSTENIBILIDAD URBANA Y LOCAL DEL TERRITORIO #890: SOST-R1 —
   el panel del módulo M-SOST SOLO se monta bajo #lab: lazy() para que sus
   textos no viajen en el chunk inicial. Complemento de M-CUENCA/M-CUEN. */
const SostenibilidadPanel = lazy(() =>
  import('../components/sost/SostenibilidadPanel').then((m) => ({
    default: m.SostenibilidadPanel,
  })),
);
const Rn150Panel = lazy(() =>
  import('../components/rn150/Rn150Panel').then((m) => ({
    default: m.Rn150Panel,
  })),
);
const AndesPanel = lazy(() =>
  import('../components/andes/AndesPanel').then((m) => ({
    default: m.AndesPanel,
  })),
);
const EstePanel = lazy(() =>
  import('../components/este/EstePanel').then((m) => ({
    default: m.EstePanel,
  })),
);
const NortePanel = lazy(() =>
  import('../components/norte/NortePanel').then((m) => ({
    default: m.NortePanel,
  })),
);
const SurPanel = lazy(() =>
  import('../components/sur/SurPanel').then((m) => ({
    default: m.SurPanel,
  })),
);
const WorkspacePanel = lazy(() =>
  import('../components/WorkspacePanel').then((m) => ({
    default: m.WorkspacePanel,
  })),
);
const MontajePlataforma = lazy(() =>
  import('../components/MontajePlataforma').then((m) => ({
    default: m.MontajePlataforma,
  })),
);
// Refactor /lab (PR-1): los 22 modulos de laboratorio cargan por demanda via
// React.lazy — el chunk inicial del ciudadano deja de arrastrar ~800 KB de lab.
const BaseConsolidadaPrototype = lazy(() =>
  import('./BaseConsolidadaPrototype').then((m) => ({
    default: m.BaseConsolidadaPrototype,
  })),
);

const CognitiveLensSelector = lazy(() =>
  import('./CognitiveLensSelector').then((m) => ({
    default: m.CognitiveLensSelector,
  })),
);

const DemoDataSourceAuditSection = lazy(() =>
  import('./DemoDataSourceAuditSection').then((m) => ({
    default: m.DemoDataSourceAuditSection,
  })),
);

const DesignStudioHeader = lazy(() =>
  import('./DesignStudioHeader').then((m) => ({
    default: m.DesignStudioHeader,
  })),
);

const EthicalAiCopilotPanel = lazy(() =>
  import('./EthicalAiCopilotPanel').then((m) => ({
    default: m.EthicalAiCopilotPanel,
  })),
);

const HeuristicsAwardMatrix = lazy(() =>
  import('./HeuristicsAwardMatrix').then((m) => ({
    default: m.HeuristicsAwardMatrix,
  })),
);

const HorizonOneArchitecturePanel = lazy(() =>
  import('./HorizonOneArchitecturePanel').then((m) => ({
    default: m.HorizonOneArchitecturePanel,
  })),
);

const HorizonThreeObservatoryPanel = lazy(() =>
  import('./HorizonThreeObservatoryPanel').then((m) => ({
    default: m.HorizonThreeObservatoryPanel,
  })),
);

const HorizonTwoSpatialFederationPanel = lazy(() =>
  import('./HorizonTwoSpatialFederationPanel').then((m) => ({
    default: m.HorizonTwoSpatialFederationPanel,
  })),
);

const HorizonFourFieldAndTelemetryPanel = lazy(() =>
  import('./HorizonFourFieldAndTelemetryPanel').then((m) => ({
    default: m.HorizonFourFieldAndTelemetryPanel,
  })),
);

const InspectionStationsConsole = lazy(() =>
  import('./InspectionStationsConsole').then((m) => ({
    default: m.InspectionStationsConsole,
  })),
);

const LensOneAtlasWorkbench = lazy(() =>
  import('./LensOneAtlasWorkbench').then((m) => ({
    default: m.LensOneAtlasWorkbench,
  })),
);

const LensTwoVerticalFlowWorkbench = lazy(() =>
  import('./LensTwoVerticalFlowWorkbench').then((m) => ({
    default: m.LensTwoVerticalFlowWorkbench,
  })),
);

const LensThreeSovereigntyWorkbench = lazy(() =>
  import('./LensThreeSovereigntyWorkbench').then((m) => ({
    default: m.LensThreeSovereigntyWorkbench,
  })),
);

const LensFourEpistemicContractsWorkbench = lazy(() =>
  import('./LensFourEpistemicContractsWorkbench').then((m) => ({
    default: m.LensFourEpistemicContractsWorkbench,
  })),
);

const MasterRegistrySection = lazy(() =>
  import('./MasterRegistrySection').then((m) => ({
    default: m.MasterRegistrySection,
  })),
);

const OperationalOriginStrip = lazy(() =>
  import('./OperationalOriginStrip').then((m) => ({
    default: m.OperationalOriginStrip,
  })),
);

const QuarterlyTrendsSection = lazy(() =>
  import('./QuarterlyTrendsSection').then((m) => ({
    default: m.QuarterlyTrendsSection,
  })),
);

const RecursiveDesignChainSection = lazy(() =>
  import('./RecursiveDesignChainSection').then((m) => ({
    default: m.RecursiveDesignChainSection,
  })),
);

const RecursiveProspectiveContractPanel = lazy(() =>
  import('./RecursiveProspectiveContractPanel').then((m) => ({
    default: m.RecursiveProspectiveContractPanel,
  })),
);

const TokenEvolutionStrip = lazy(() =>
  import('./TokenEvolutionStrip').then((m) => ({
    default: m.TokenEvolutionStrip,
  })),
);

const VibeAgentExportHandoffCenter = lazy(() =>
  import('./VibeAgentExportHandoffCenter').then((m) => ({
    default: m.VibeAgentExportHandoffCenter,
  })),
);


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

export function AppLaboratorio() {
  const [isDemoNamespace, setIsDemoNamespace] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.pathname === '/demo' ||
      window.location.pathname.startsWith('/demo/') ||
      window.location.hash === '#demo'
    );
  });
  const [useSyntheticInDemo, setUseSyntheticInDemo] = useState<boolean>(sinteticoPorEntorno);
  const comoSeVe = useComoSeVe();
  // Las consolas del laboratorio conocen tres temas: «Mucho contraste» se apoya en el oscuro.
  const themeMode = comoSeVe.ajustes.tema === 'contraste' ? 'dark' : comoSeVe.ajustes.tema;
  const setThemeMode = (tema: SetStateAction<typeof themeMode>) =>
    comoSeVe.cambiar({ tema: typeof tema === 'function' ? tema(themeMode) : tema });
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
  const [idempotencyProbeResult, setIdempotencyProbeResult] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [provincia, setProvincia] = useState('');
  const [focoNuevo, setFocoNuevo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // MONTAR-1 (#442): nodo actual del stage de transición federada [STAGE · DEMO R15]
  // — estado local del demo de UX, NO la sesión real (la sesión vive en ArtefactosRoot).
  const [stageNodoId, setStageNodoId] = useState<string>('');

  const [selectedNodeKey, setSelectedNodeKey] = useState<string>('capital');
  const datos = useDatosTerritorio(useSyntheticInDemo);
  const {
    activeDataSource,
    runtimeMode,
    modeSourceLabel,
    lastDataSourceError,
    health,
    territorios,
    setTerritorios,
    territoriosItems,
    filtro,
    setFiltro,
    cargarTerritorios,
    cargarModeloFederado,
    sincronizarTodo,
    layersByNode,
    categoriesByNode,
    features,
    reports,
    eventsRaw,
    evidencias,
    spatialGeometries,
    syncPacks,
    temporalSnapshots,
    multiScaleSyntheses,
    lineageChain,
    federalSovereignty,
    spatialIntersections,
    offlineFieldQueue,
    accreditedCustodians,
    telemetryWebhooks,
  } = datos;
  const foco = useFocoMapa();
  const { setInspectedNodeKey } = foco;
  const handleFocusOnGoogleMap = foco.enfocarTerritorio;
  const handleFocusGeometryOnGoogleMap = foco.enfocarGeometria;
  const ruta = useRutaProducto(selectedNodeKey, true);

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
    setStation04LastFcmAlert(await alternarSoberaniaNodo(nodeKey, federalSovereignty, cargarModeloFederado));
  };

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

  return (
    <FallaEnPalabrasBoundary
      fallback={(causa) => <CarcasaFalla destinoActivo={ruta.destino} causa={causa} />}
    >
    <Suspense fallback={<CarcasaEsperando destinoActivo={ruta.destino} />}>
      {/* Banner obligatorio Paso 6 cuando opera la fuente sintética (VITE_MOCK_API=1 o modo synthetic) — extraída 1:1 a SyntheticModeWarningBanner (FE-DEUDA-02 #293, corte 3) */}
      {(runtimeMode === 'synthetic' || useSyntheticInDemo) && (
        <SyntheticModeWarningBanner activeDataSourceName={activeDataSource.name} />
      )}

      {/* CARCASA-2 CA-R2 (#801, orden M0 expresa de la DH 2026-12-06): la franja de
          ingeniería «Origen activo · Modo runtime · Estado UI» pasa a solo-#lab
          (informe «Interfaz OPERATIVA», pieza 5 — decisión «Pasan a transparencia»). */}
      <OperationalOriginStrip
        operationalOriginLabel={operationalOriginLabel}
        runtimeMode={runtimeMode}
        modeSourceLabel={modeSourceLabel}
        uiOperationalState={uiOperationalState}
        isDemoNamespace={isDemoNamespace}
        onToggleDemoNamespace={handleToggleDemoNamespace}
      />

      {/* CARCASA-2 CA-R2 (#801, orden M0 expresa de la DH 2026-12-06): la franja de
          ingeniería «Contrato Visual · Estados R5-UI» (con su selector de tema
          histórico) pasa a solo-#lab. La superficie del vecino usa «Cómo se ve»
          (CA-R1). Informe «Interfaz OPERATIVA», pieza 5. */}
      <TokenEvolutionStrip
        themeMode={themeMode}
        onSelectThemeMode={setThemeMode}
      />

      {/* OP-R1 (épica #724): cabecera en lenguaje de vecino — marca (→ #inicio)
          + una sola acción primaria «Reportar» (→ #reportar). Sin jerga ni
          acciones de laboratorio; la navegación de 5 destinos es NavDestinos. */}
      <TopBarHeader destinoActivo={ruta.destino} />

      {/* REF-R3 (#636, épica REF #633): navegación de 5 destinos + entrada a
          Transparencia (#lab, guard intacto). Links de hash reales con
          aria-current; el cambio de destino se anuncia en la región de estado
          (SC 4.1.3, patrón EV-122). */}
      <NavDestinos destinoActivo={ruta.destino} />
      <p role="status" aria-live="polite" className="sr-only">
        destino: {tituloDeDestino(ruta.destino)}
      </p>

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


      <main
        id="top"
        className="container"
        style={{ display: showFullPageCockpit ? 'block' : 'none' }}
      >
        {/* La pantalla del producto, si la dirección abre una. */}
        <DestinoActivo
          ruta={ruta}
          datos={datos}
          foco={foco}
          nodoKey={selectedNodeKey}
          onElegirNodo={setSelectedNodeKey}
          comoSeVe={comoSeVe}
        />

        {/* ESTUDIO DE DISEÑO HEURÍSTICO Y RECURSIVO FRONTEND (Nivel Premiación Internacional · ADR-034 + Modelos Base) */}
                <section
          id="estudio-diseno-heuristico-frontend"
          className="card"
          data-state="ok"
        >
          {/* Header del ESTUDIO — extraido 1:1 a DesignStudioHeader (FE-DEUDA-02 #293, corte 23) */}
          <DesignStudioHeader />

          {/* 1. Selector Ejecutivo de Lentes Cognitivas (H-TER-03: Reducción de fatiga lineal) — extraída 1:1 a CognitiveLensSelector (FE-DEUDA-02 #293, corte 7) */}
          <CognitiveLensSelector
            activeDesignLens={activeDesignLens}
            onSelectLens={setActiveDesignLens}
          />

          {/* MESA OPERATIVA EN VIVO — LENTE I: ATLAS & COCKPIT «COCO-BABA» (DEMO BASE + CARTOGRAFÍA SRID=4326) — extraída 1:1 a LensOneAtlasWorkbench (FE-DEUDA-02 #293, corte 8) */}
          {activeDesignLens === 'lens_atlas_coco_baba' && (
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
          {activeDesignLens === 'lens_vertical_r5ui' && (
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
          {activeDesignLens === 'lens_sovereignty_fcm' && (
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
          {activeDesignLens === 'lens_epistemic_contracts' && (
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

        {/* PLATAFORMA TERRITORIAL REAL DELOCALSOY.AR: 13 MÓDULOS DE DOMINIO Y PRIMER FLUJO VERTICAL (ACTIVO VERIFICADO E2E) — CARCASA-2 CA-R2 (#801): hub de 13 módulos a solo-#lab (decisión DH 2/12 «Pasan a transparencia», confirmada como orden M0 el 6/12) */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_vertical_r5ui') && (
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

                {/* SECCIÓN AISLADA /demo (#16, #17, #18), CONTRATO DataSource Y AUDITORÍA EV-007 A EV-018 — extraída 1:1 a DemoDataSourceAuditSection (FE-DEUDA-02 #293, primer corte) */}
        {(activeDesignLens === 'all' ||
          activeDesignLens === 'lens_vertical_r5ui' ||
          activeDesignLens === 'lens_epistemic_contracts') && (
          <DemoDataSourceAuditSection
            useSyntheticInDemo={useSyntheticInDemo}
            onToggleSyntheticInDemo={() => setUseSyntheticInDemo((prev) => !prev)}
            onRunIdempotencyAndErrorProbe={handleRunIdempotencyAndErrorProbe}
            idempotencyProbeResult={idempotencyProbeResult}
            operationalOriginLabel={operationalOriginLabel}
          />
        )}


        {/* 0. Consola Administrativa Consolidada: Salud de Nodos, Soberanía Federal y Actividad de Auditoría */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_sovereignty_fcm') &&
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
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_vertical_r5ui') && (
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

                {/* 1. Matriz del Modelo Territorial (Iterativo, Recursivo y Proyectivo) */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_epistemic_contracts') && (
          <HorizonOneArchitecturePanel />
        )}

        {/* 1B. Análisis Recursivo (H1–H3), Paridad Backend ↔ Frontend ↔ Prisma y Hoja de Ruta Prospectiva (Horizonte 4) */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_epistemic_contracts') && (
          <RecursiveProspectiveContractPanel
            onParityVerified={async () => {
              await cargarModeloFederado();
            }}
            externalActiveTab={externalRecursiveTab}
          />
        )}

        {/* 1C. Copiloto IA Ético Tripartito (ADR-004), Search & Maps Grounding, Voz en Campo y Tablero SECI en Firestore */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_epistemic_contracts') && (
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


        {/* 2. Horizonte 1: Explorador Exhaustivo de Nodos Federados (Cockpit Integrado Demo Base + Ecosistema General) — CARCASA-2 CA-R2 (#801): explorador y comparador de nodos a solo-#lab (decisión DH 2/12 «Pasan a transparencia», confirmada como orden M0 el 6/12); el vecino lee el territorio con el Atlas + itinerario #nodo/:key */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_atlas_coco_baba') &&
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

                {/* 3. Horizonte 2: Geometrías PostGIS, Custodia Cruzada Inter-Nodos y Serie Multitemporal */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_sovereignty_fcm') &&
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
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_sovereignty_fcm') &&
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
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_sovereignty_fcm') &&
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


        {/* 6. Trazabilidad Append-Only (events_raw) y Evidencias Ejecutables (EV-001 a EV-014) */}
        <TraceabilityAndEvidenciasPanel
          eventsRaw={eventsRaw}
          evidencias={evidencias}
          onTestDuplicateHashIdempotency={handleTestDuplicateHashIdempotency}
          onVerifyEvidencia={handleVerifyEvidencia}
        />

        {/* 6. bis — REF-R5 (#638): demo de componentes base bajo #lab (los códigos
            se quedan bajo #lab según REF-R4): galería de estados honestos y
            DatoConFuente con datos de ejemplo, nada medido. */}
        <TransparenciaPanel />

        {/* OBJE-RFC-005 (#576, épica OBJE-CAMPUS #531): Laboratorio GIS v0.1 —
        banco de trabajo de procedencia bajo #lab. M0 declarada: 1 import +
        1 mount; sin rutas nuevas (openapi intacta). */}
        <LaboratorioGisPanel />
        {/* OBJE-RFC-017 (#585, épica OBJE-CAMPUS #531): Ciclo IV v0.1 — mapa de
        anclajes de resiliencia, IA, plataformas y TFC bajo #lab. M0 declarada:
        1 import + 1 mount; sin rutas nuevas (openapi intacta). FIX del PR #679:
        el mount vuelve al interior del componente (regresión del rebase de
        #675: había quedado a nivel de módulo, partiendo un comentario). */}
        <CicloIVPanel />

        {/* OBJE-RFC-028 (#595, épica OBJE-CAMPUS #531): Cuaderno analítico del
        observatorio (BI v0.1) bajo #lab. M0 declarada: 1 import + 1 mount;
        sin rutas nuevas (openapi intacta). */}
        <AnaliticaBiPanel />

        {/* OBJE-RFC-029 (#596, épica OBJE-CAMPUS #531): Banco de exportación e
        interoperabilidad v0.1 bajo #lab. M0 declarada: 1 import + 1 mount;
        sin rutas nuevas (openapi intacta). */}
        <InteroperabilidadPanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-CLIMA v0.1 — módulo climático
        del organismo bajo #lab. M0 declarada: 1 import + 1 mount; sin rutas
        nuevas (openapi intacta). */}
        <ClimaPanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-ALUVIÓN v0.1 — módulo del
        riesgo aluvional bajo #lab. M0 declarada: 1 import + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        <AluvionPanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-CUENCA v0.1 — módulo cuenca
        del organismo bajo #lab. M0 declarada: 1 import + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        <CuencasPanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-METRO v0.1 — módulo
        metropolitano bajo #lab. M0 declarada: 1 import + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        <MetroPanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-ZONDA v0.1 — módulo cuenca
        aérea del viento bajo #lab. M0 declarada: 1 import + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        <ZondaPanel />

{/* LIC-05 #735: MORF-R1 — análisis morfológico del sistema
        territorial bajo #lab. M0 declarada: 1 lazy + 1 mount; sin rutas
        nuevas (openapi intacta). */}
        <MorfologicoPanel />

        {/* Épica ÁREA DE INTELIGENCIA TERRITORIAL #757: MIT-R1 — módulo
        M-IT transversal bajo #lab. M0 declarada: 1 lazy + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        <InteligenciaTerritorialPanel />

        {/* Épica ÁREA DE ALTA CALIDAD DE VIDA SOCIAL #809: HQSL-R1 — módulo
        M-HQSL transversal bajo #lab. M0 declarada: 1 lazy + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        <HqslPanel />

        {/* Épica ÁREA DE ALTA CALIDAD DE VIDA SOCIAL #809: DONUT-R1 — módulo
        M-DONUT transversal bajo #lab. M0 declarada: 1 lazy + 1 mount; sin
        rutas nuevas (openapi intacta). */}
        <DonutPanel />

        {/* Épica ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO #817:
        PLAT-R1 — módulo M-PLAT transversal bajo #lab. M0 declarada: 1 lazy
        + 1 mount; sin rutas nuevas (openapi intacta). */}
        <PlataformasPanel />

        {/* Épica ÁREA DE CIUDAD INTELIGENTE #829: UCI-R1 — módulo M-UCI
        transversal bajo #lab. M0 declarada: 1 lazy + 1 mount; sin rutas
        nuevas (openapi intacta). */}
        <UciPanel />

        {/* Épica ÁREA DE MARKETPLACE Y VITRINA DEL TERRITORIO #842: MV-R1 —
        módulo M-MV transversal bajo #lab. M0 declarada: 1 lazy + 1 mount;
        sin rutas nuevas (openapi intacta). */}
        <MarketplaceVitrinaPanel />

        {/* Épica ÁREA DE AGUA Y CUENCAS DEL TERRITORIO #854: CUEN-R1 —
        módulo M-CUEN transversal bajo #lab. Complemento metodológico de
        M-CUENCA (tramos/monitorio): este módulo aporta zonificación,
        balance, actores, conflictos y fichas. M0 declarada: 1 lazy + 1
        mount; sin rutas nuevas (openapi intacta). */}
        <CuenPanel />

        {/* Épica ÁREA DE SOSTENIBILIDAD URBANA Y LOCAL DEL TERRITORIO #890:
        SOST-R1 — módulo M-SOST transversal bajo #lab: metabolismo del nodo
        (flujos, forma, ambientes) complemento de M-CUENCA/M-CUEN. M0
        declarada: 1 lazy + 1 mount; sin rutas nuevas (openapi intacta). */}
        <SostenibilidadPanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-RN150 v0.1 — módulo
        corredor bioceánico del norte bajo #lab. M0 declarada: 1 import +
        1 mount; sin rutas nuevas (openapi intacta). */}
        <Rn150Panel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-ANDES v0.1 — módulo corredor
        andino bajo #lab. M0 declarada: 1 import + 1 mount; sin rutas
        nuevas (openapi intacta). */}
        <AndesPanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-ESTE v0.1 — módulo red de
        servicios del este bajo #lab. M0 declarada: 1 import + 1 mount;
        sin rutas nuevas (openapi intacta). */}
        <EstePanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-NORTE v0.1 — módulo
        microrregión norte agrícola bajo #lab. M0 declarada: 1 import +
        1 mount; sin rutas nuevas (openapi intacta). */}
        <NortePanel />

        {/* Épica EXTENSIÓN GEOGRÁFICA #685: M-SUR v0.1 — módulo
        microrregión oasis sur bajo #lab. M0 declarada: 1 import +
        1 mount; sin rutas nuevas (openapi intacta). */}
        <SurPanel />

        {/* 6e. Vista del nodo Capital (NCAP-FE #163, cascada NODO-CAPITAL ratificada DH
            2026-11-05): Banco de Potencialidades (NCAP-R6), corredores v0.1 (NCAP-R4) y
            accesibilidad peatonal (NCAP-R5) — acople por contrato DataSource (ADR-029) */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_atlas_coco_baba') && (
          <NodoCapitalDashboard dataSource={defaultDataSource} />
        )}

        {/* 6f. Módulo de infraestructura y movilidad del nodo iglesia (VIG-014 #380,
            épica #377 — cierra NODO-VIG-3): dashboard VIG-013, mapa de capas, tablero de
            pedidos a DPV (VIG-012), formulario y seguimiento AMC (VIG-011) y planilla de
            papel — acople por contrato DataSource (ADR-029), degradación synthetic
            etiquetada (R15) */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_atlas_coco_baba') && (
          <VialidadMovilidadPanel dataSource={defaultDataSource} />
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
        <section className="card" data-state="ok" id="stage-capital-215">
          <h2>Stage Capital #215 — comercios × espacios públicos [STAGE · ILUSTRATIVO, R15]</h2>
          <StageCapital215Dashboard />
        </section>

        {/* 6h. STAGE Valle de Iglesia (MONTAR-1 #442, armonizado MONTAR-2 #445): dashboard
            del stage + navegador de transición federada [STAGE · DEMO R15] — la jerarquía
            territorial REAL del nodo (52 subnodos VIG-001) y la movilidad real
            (VialidadMovilidadPanel, 6f) viven por contrato DataSource (ADR-029); desde
            MONTAR-2 cada distrito del stage expone su clave sj_iglesia_* del seed VIG-001.
            El monitor de cuencas sigue siendo fixture ilustrativo sin procedencia ADR-035
            y la «transición federada» es demo local de UX, no un cambio real de sesión. */}
        <section className="card" data-state="ok" id="stage-valle-de-iglesia">
          <h2>Stage Valle de Iglesia [STAGE · ILUSTRATIVO, R15]</h2>
          <NodeTransitionNavigator
            nodoActualId={stageNodoId}
            onCambiarNodo={setStageNodoId}
          />
          <NodoValleDeIglesiaDashboard />
        </section>

        {/* 7. Estado de Integración API y Registro Maestro de Nodos Territoriales — extraída 1:1 a MasterRegistrySection (FE-DEUDA-02 #293, corte 21) */}
        {(activeDesignLens === 'all' || activeDesignLens === 'lens_atlas_coco_baba') && (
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
        {(activeDesignLens === 'all' ||
          activeDesignLens === 'lens_atlas_coco_baba' ||
          activeDesignLens === 'lens_sovereignty_fcm') && (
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

        {/* 10. Vista consolidadora del montaje (MONTAR-2 #445): el apilado completo del
            artefacto de la plataforma — superficie real, nodos federados con su montaje
            ratificado, artefactos A1–A4, stages armonizados y acreditación de compilación,
            cada bloque con estado epistémico y fuente (R15). Regla M0: 1 import + 1 mount. */}
        <MontajePlataforma />
        <PieProducto />
        <DetalleNodoDiferido
          datos={datos}
          foco={foco}
          onElegirNodo={setSelectedNodeKey}
          onToggleNodeSovereignty={handleToggleNodeSovereignty}
          onVerEnMapa={foco.enfocarTerritorio}
        />
      </main>
    </Suspense>
    </FallaEnPalabrasBoundary>
  );
}
