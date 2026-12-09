import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  GitBranch,
  GitPullRequest,
  ShieldCheck,
  RefreshCw,
  Download,
  Copy,
  Check,
  Terminal,
  FileCode,
  FileText,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Send,
  Layers,
  Lock,
  Sparkles,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import {
  db,
  diagnoseFirestoreError,
  OperationType,
} from '../../lib/firebase';
import { useFirebaseAuth } from '../common/FirebaseContext';
import { HonestStateSignal } from '../common/HonestStateSignal';
import { detectPIIViolation, NODOS_ATLAS_META } from '../../data/territorialCatalog';

type SessionKey =
  | 'sesion-1-atlas'
  | 'sesion-2-vidriera'
  | 'sesion-3-rutas-lab'
  | 'sesion-4-observatorio-github';

type AcreditacionEstado =
  | 'staging_propuesto'
  | 'verificado_sha256'
  | 'pr_abierto_pendiente_ci'
  | 'ratificado_r9';

interface SessionCheckpointDoc {
  id: string;
  sesionKey: SessionKey;
  nodoId: NodoId;
  targetRepo: string;
  protocolRefRepo: string;
  branchName: string;
  loteSha256: string;
  resumen: string;
  estadoAcreditacion: AcreditacionEstado;
  prUrl?: string;
  visibility: 'public' | 'private';
  ownerId: string;
  auditorAlias: string;
  createdAtMs: number;
  createdAtIso?: string;
}

interface Lote7FileEntry {
  relPath: string;
  exportedFileName: string;
  scope: string;
  description: string;
  sizeBytes: number;
  sha256: string;
  md5: string;
}

interface Lote7Manifest {
  loteId: string;
  nodo: string;
  version: string;
  descripcion: string;
  generatedAt: string;
  protocolo: string;
  maxFileSizeBytes: number;
  archivos: Lote7FileEntry[];
  compuertas: {
    requiereLabelR9: boolean;
    rutasCodeownersTocadas: string[];
    requiereMixtoR9: boolean;
  };
  resumen: {
    totalArchivos: number;
    totalBytes: number;
    todosBajoLimite1MB: boolean;
    loteDigestSha256: string;
  };
}

interface GitHubStatusResponse {
  owner: string;
  repo: string;
  refRepo: string;
  hasServerToken: boolean;
  tokenDiagnostics?: {
    hasToken: boolean;
    envKeyUsed: string | null;
    tokenValid: boolean;
    authenticatedLogin: string | null;
    rateLimitLimit: number | null;
    rateLimitRemaining: number | null;
    targetPermissions: {
      pull: boolean;
      triage: boolean;
      push: boolean;
      maintain: boolean;
      admin: boolean;
    } | null;
    refPermissions: { pull: boolean; push: boolean } | null;
    canCreateBranchAndPr: boolean;
    canReadPrivateProtocolRef: boolean;
    requiredFineGrainedScopes: string[];
    summary: string;
  };
  target: {
    status: 'conectado' | 'privado_o_no_accesible' | 'rate_limited';
    isPrivate: boolean;
    defaultBranch: string;
    mainSha: string | null;
    hasCodeowners: boolean;
    workflowFiles: string[];
    openPrs: Array<{
      number: number;
      title: string;
      state: string;
      draft: boolean;
      branch: string;
      url: string;
      labels: string[];
    }>;
    workflowRuns: Array<{
      id: number;
      name: string;
      status: string;
      conclusion: string | null;
      branch: string;
      url: string;
      updatedAt: string;
    }>;
  };
  protocolReference: {
    fullName: string;
    status: 'conectado' | 'privado_o_no_accesible';
    defaultBranch: string | null;
    workflowFiles: string[];
  };
  checkedAt: string;
}

interface VibePreflightReport {
  okToDispatch: boolean;
  branchValidPrefix: boolean;
  branchTriggersScopeGuardFail: boolean;
  recommendedBranch: string;
  requiresMixtoR9: boolean;
  requiresLabelR9: boolean;
  rutasCodeownersTocadas: string[];
  githubTokenReady: boolean;
  geminiReady: boolean;
  bundleIntegrityOk: boolean;
  checks: Array<{
    id: string;
    label: string;
    ok: boolean;
    detail: string;
  }>;
}

interface AcoplePrepareResponse {
  manifest: Lote7Manifest;
  hasServerToken: boolean;
  vibePreflight?: VibePreflightReport;
  handoffMarkdown: string;
  vibePrompt: string;
  landingScript: string;
}

type WorkspaceNavTarget = 'atlas' | 'vidriera' | 'rutas' | 'lab';

interface AcopleGitHubPanelProps {
  activeNodeId?: NodoId;
  onNavigateToWorkspace?: (ws: WorkspaceNavTarget) => void;
}

const SESSION_CARDS: Array<{
  key: SessionKey;
  title: string;
  workspaceTarget?: WorkspaceNavTarget;
  summary: string;
  invariants: string[];
}> = [
  {
    key: 'sesion-1-atlas',
    title: 'Sesión 1 · Atlas Vivo Unificado',
    workspaceTarget: 'atlas',
    summary:
      'Cartografía WGS-84 de Capital, Caucete Este y Valle de Iglesia con bitácora Firestore, Places Search y exportación GeoJSON Anti-PII.',
    invariants: ['SRID 4326', 'ADR-036 sin pin público', 'Firestore territorial_reports'],
  },
  {
    key: 'sesion-2-vidriera',
    title: 'Sesión 2 · Vidriera Local & Relay',
    workspaceTarget: 'vidriera',
    summary:
      'Comercios, FECOAGRO, Mujeres de Montaña y semillas con Matriz de Confianza, canal Relay sin PII y catálogo JSON verificable.',
    invariants: ['ADR-027 Anti-PII', 'Ley 25.326', 'Firestore relay_inquiries'],
  },
  {
    key: 'sesion-3-rutas-lab',
    title: 'Sesión 3 · Rutas & Laboratorio Integral',
    workspaceTarget: 'lab',
    summary:
      'Circuitos viales Routes API, Achango MHN, Street View IA y 10 módulos del Laboratorio (M-ALUVIÓN, M-ZONDA, M-CUENCAS, GIS, Donut, HQSL, Zwicky, Estaciones).',
    invariants: ['R15 null ≠ 0', 'ADR-069 k=5', 'Copiloto Tripartito ADR-004'],
  },
  {
    key: 'sesion-4-observatorio-github',
    title: 'Sesión 4 · Observatorio, R9 & Acople GitHub',
    summary:
      'Empaquetado SIN TAR < 1 MB, compuertas CODEOWNERS/ADR-034, bitácora session_checkpoints y handoff verificable hacia agent-vibe.',
    invariants: ['ADR-033 pull-only', 'R9 + R15', 'Protocolo Vibe / renovsbles1'],
  },
];

const ESTADO_LABELS: Record<AcreditacionEstado, string> = {
  staging_propuesto: 'Staging propuesto (pendiente CI)',
  verificado_sha256: 'Verificado SHA-256 local',
  pr_abierto_pendiente_ci: 'PR abierto · esperando CI/Vibe',
  ratificado_r9: 'Ratificado R9 (Dirección Humana)',
};

export const AcopleGitHubPanel: React.FC<AcopleGitHubPanelProps> = ({
  activeNodeId = 'nodo-capital-san-juan',
  onNavigateToWorkspace,
}) => {
  const { user, authReady, signInWithGoogle, signingIn } = useFirebaseAuth();

  // Configuración pública de repositorios (sin secretos en cliente)
  const [owner, setOwner] = useState('carlosleonidas04-code');
  const [repo, setRepo] = useState('delocalsoy-ar');
  const [refRepo, setRefRepo] = useState('renovsbles1');

  // Estado Lote 7 SIN TAR
  const [manifest, setManifest] = useState<Lote7Manifest | null>(null);
  const [loadingManifest, setLoadingManifest] = useState(false);
  const [manifestError, setManifestError] = useState<string | null>(null);
  const [showFileTable, setShowFileTable] = useState(false);

  // Estado Inspector GitHub en vivo
  const [githubStatus, setGithubStatus] = useState<GitHubStatusResponse | null>(null);
  const [loadingGithub, setLoadingGithub] = useState(false);
  const [githubError, setGithubError] = useState<string | null>(null);

  // Estado Generador Handoff Vibe & Despacho (Contrato Ratificado ai-studio/*)
  const [sliceMode, setSliceMode] = useState<'prueba_acople_docs' | 'monorepo_web_lote7'>(
    'prueba_acople_docs'
  );
  const [branchName, setBranchName] = useState('ai-studio/prueba-acople');
  const [sesionActiva, setSesionActiva] = useState<SessionKey>('sesion-4-observatorio-github');
  const [resumenCambios, setResumenCambios] = useState(
    'Prueba mínima de acople en docs/prueba-acople-ai-studio.md para validar circuito ai-studio/* → CI → auditoría Vibe → veredicto DH (sin tocar raíz, contracts, firestore.rules ni scripts).'
  );
  const [notasR9, setNotasR9] = useState(
    'Nace sin labels (sin r9-ratificado); pendiente auditoría 5/5 por Vibe y veredicto DH.'
  );
  const [prepared, setPrepared] = useState<AcoplePrepareResponse | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [prepareError, setPrepareError] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<'prompt' | 'markdown' | 'script'>('prompt');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [dispatchingMode, setDispatchingMode] = useState<'branch_and_pr' | 'handoff_issue' | null>(null);
  const [dispatchFeedback, setDispatchFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
    url?: string;
  } | null>(null);

  // Estado Bitácora de Sesiones en Firestore (session_checkpoints)
  const [ownCheckpoints, setOwnCheckpoints] = useState<SessionCheckpointDoc[]>([]);
  const [publicCheckpoints, setPublicCheckpoints] = useState<SessionCheckpointDoc[]>([]);
  const [checkpointReadError, setCheckpointReadError] = useState<string | null>(null);
  const [checkpointNodo, setCheckpointNodo] = useState<NodoId>(activeNodeId);
  const [checkpointPrUrl, setCheckpointPrUrl] = useState('');
  const [checkpointVisibility, setCheckpointVisibility] = useState<'public' | 'private'>('public');
  const [checkpointEstado, setCheckpointEstado] = useState<AcreditacionEstado>(
    'verificado_sha256'
  );
  const [savingCheckpoint, setSavingCheckpoint] = useState(false);
  const [updatingCheckpointId, setUpdatingCheckpointId] = useState<string | null>(null);
  const [checkpointFeedback, setCheckpointFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [fatalPermissionError, setFatalPermissionError] = useState<Error | null>(null);

  if (fatalPermissionError) {
    throw fatalPermissionError;
  }

  useEffect(() => {
    setCheckpointNodo(activeNodeId);
  }, [activeNodeId]);

  const loadManifest = useCallback(async () => {
    setLoadingManifest(true);
    setManifestError(null);
    try {
      const res = await fetch('/api/export/lote-7/lote-7-reformulacion.manifest.json');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as Lote7Manifest;
      setManifest(data);
    } catch {
      setManifestError('No se pudo cargar el manifiesto Lote 7 SIN TAR desde el servidor.');
    } finally {
      setLoadingManifest(false);
    }
  }, []);

  const loadGithubStatus = useCallback(async () => {
    setLoadingGithub(true);
    setGithubError(null);
    try {
      const params = new URLSearchParams({
        owner: owner.trim(),
        repo: repo.trim(),
        refRepo: refRepo.trim(),
      });
      const res = await fetch(`/api/github/status?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      setGithubStatus(data as GitHubStatusResponse);
    } catch (err: unknown) {
      setGithubError(
        err instanceof Error ? err.message : 'No se pudo consultar la API pública de GitHub.'
      );
    } finally {
      setLoadingGithub(false);
    }
  }, [owner, repo, refRepo]);

  useEffect(() => {
    void loadManifest();
    void loadGithubStatus();
  }, [loadManifest, loadGithubStatus]);

  // Suscripción Firestore a checkpoints propios y públicos (sin orderBy compuesto para evitar fallos de índice)
  useEffect(() => {
    if (!authReady) return;
    setCheckpointReadError(null);

    const mapSnap = (docSnap: { id: string; data: () => Record<string, unknown> }): SessionCheckpointDoc => {
      const d = docSnap.data();
      const rawTs = d.createdAt as { toDate?: () => Date; toMillis?: () => number } | undefined;
      return {
        id: String(d.id || docSnap.id),
        sesionKey: (d.sesionKey as SessionKey) || 'sesion-4-observatorio-github',
        nodoId: (d.nodoId as NodoId) || 'nodo-capital-san-juan',
        targetRepo: String(d.targetRepo || ''),
        protocolRefRepo: String(d.protocolRefRepo || 'renovsbles1'),
        branchName: String(d.branchName || ''),
        loteSha256: String(d.loteSha256 || ''),
        resumen: String(d.resumen || ''),
        estadoAcreditacion: (d.estadoAcreditacion as AcreditacionEstado) || 'staging_propuesto',
        prUrl: typeof d.prUrl === 'string' ? d.prUrl : undefined,
        visibility: d.visibility === 'private' ? 'private' : 'public',
        ownerId: String(d.ownerId || ''),
        auditorAlias: String(d.auditorAlias || 'Auditor'),
        createdAtMs: rawTs?.toMillis ? rawTs.toMillis() : 0,
        createdAtIso: rawTs?.toDate ? rawTs.toDate().toISOString().slice(0, 10) : undefined,
      };
    };

    const unsubPublic = onSnapshot(
      query(
        collection(db, 'session_checkpoints'),
        where('visibility', '==', 'public'),
        limit(20)
      ),
      (snap) => {
        const list: SessionCheckpointDoc[] = [];
        snap.forEach((docSnap) => list.push(mapSnap(docSnap)));
        setPublicCheckpoints(list);
      },
      (err) => {
        setCheckpointReadError(
          err instanceof Error ? err.message : 'Error leyendo bitácora pública de sesiones.'
        );
      }
    );

    let unsubOwn: (() => void) | null = null;
    if (user) {
      unsubOwn = onSnapshot(
        query(
          collection(db, 'session_checkpoints'),
          where('ownerId', '==', user.uid),
          limit(20)
        ),
        (snap) => {
          const list: SessionCheckpointDoc[] = [];
          snap.forEach((docSnap) => list.push(mapSnap(docSnap)));
          setOwnCheckpoints(list);
        },
        (err) => {
          setCheckpointReadError(
            err instanceof Error ? err.message : 'Error leyendo tus checkpoints privados.'
          );
        }
      );
    } else {
      setOwnCheckpoints([]);
    }

    return () => {
      unsubPublic();
      if (unsubOwn) unsubOwn();
    };
  }, [authReady, user]);

  const combinedCheckpoints = useMemo(() => {
    const byId: Record<string, SessionCheckpointDoc> = {};
    for (const item of [...publicCheckpoints, ...ownCheckpoints]) {
      byId[item.id] = item;
    }
    return Object.values(byId).sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [publicCheckpoints, ownCheckpoints]);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const downloadTextFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrepareHandoff = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPreparing(true);
    setPrepareError(null);
    setDispatchFeedback(null);

    try {
      const res = await fetch('/api/github/acople/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner: owner.trim(),
          repo: repo.trim(),
          protocolRefRepo: refRepo.trim(),
          sliceMode,
          branchName: branchName.trim(),
          baseSha: githubStatus?.target.mainSha ?? null,
          sesionActiva,
          resumenCambios: resumenCambios.trim(),
          notasR9: notasR9.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      setPrepared(data as AcoplePrepareResponse);
      setManifest((data as AcoplePrepareResponse).manifest);
    } catch (err: unknown) {
      setPrepareError(
        err instanceof Error ? err.message : 'No se pudo generar el handoff para Vibe.'
      );
    } finally {
      setPreparing(false);
    }
  };

  const handleDispatchGitHub = async (mode: 'branch_and_pr' | 'handoff_issue') => {
    setDispatchingMode(mode);
    setDispatchFeedback(null);
    try {
      const res = await fetch('/api/github/acople/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          owner: owner.trim(),
          repo: repo.trim(),
          protocolRefRepo: refRepo.trim(),
          sliceMode,
          branchName: branchName.trim(),
          baseSha: githubStatus?.target.mainSha ?? null,
          sesionActiva,
          resumenCambios: resumenCambios.trim(),
          notasR9: notasR9.trim(),
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      const url = data.prUrl || data.issueUrl;
      if (url && /^https:\/\/github\.com\//.test(url)) {
        setCheckpointPrUrl(url);
      }
      if (mode === 'branch_and_pr') {
        setCheckpointEstado('pr_abierto_pendiente_ci');
      }
      const prov = data.githubProvenance as
        | {
            verifiedBranchInRemote?: boolean;
            verifiedSamplePath?: string | null;
            verifiedSampleSha?: string | null;
          }
        | undefined;
      const provNote = prov
        ? ` Procedencia GitHub verificada: rama remota=${prov.verifiedBranchInRemote ? 'sí' : 'no'}${prov.verifiedSamplePath ? `, archivo ${prov.verifiedSamplePath} (${String(prov.verifiedSampleSha || '').slice(0, 8)})` : ''}.`
        : '';
      const pendingHumanNote =
        Array.isArray(data.pendingHumanLabels) && data.pendingHumanLabels.length > 0
          ? ` PR creado sin labels. Pendiente: ${data.pendingHumanLabels.join(', ')}.`
          : '';
      setDispatchFeedback({
        type: 'success',
        text:
          mode === 'branch_and_pr'
            ? `Rama ${data.branchName} creada y PR #${data.prNumber} abierto en GitHub.${pendingHumanNote}${provNote}`
            : `Issue de handoff #${data.issueNumber} abierto en GitHub para agent-vibe.`,
        url,
      });
      void loadGithubStatus();
    } catch (err: unknown) {
      setDispatchFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'No se pudo despachar el acople hacia GitHub.',
      });
    } finally {
      setDispatchingMode(null);
    }
  };

  const handleSaveCheckpoint = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckpointFeedback(null);

    if (!user || !user.emailVerified) {
      setCheckpointFeedback({
        type: 'error',
        text: 'Inicia sesión con Google verificada (Acceso Auditor) para sellar checkpoints persistentes.',
      });
      return;
    }

    const digest = manifest?.resumen.loteDigestSha256 || '';
    if (!/^[a-f0-9]{64}$/.test(digest)) {
      setCheckpointFeedback({
        type: 'error',
        text: 'Aún no se cargó el digest SHA-256 de 64 hex del Lote 7.',
      });
      return;
    }

    const cleanResumen = resumenCambios.trim().slice(0, 800);
    if (cleanResumen.length < 5) {
      setCheckpointFeedback({
        type: 'error',
        text: 'Escribe una síntesis de al menos 5 caracteres para el checkpoint.',
      });
      return;
    }

    const piiErr = detectPIIViolation(`${cleanResumen} ${notasR9}`);
    if (piiErr) {
      setCheckpointFeedback({ type: 'error', text: piiErr });
      return;
    }

    const targetRepoSlug = `${owner.trim()}/${repo.trim()}`;
    if (!/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(targetRepoSlug)) {
      setCheckpointFeedback({
        type: 'error',
        text: 'El identificador owner/repo no tiene formato válido de GitHub.',
      });
      return;
    }

    const cleanPrUrl = checkpointPrUrl.trim();
    if (cleanPrUrl && !/^https:\/\/github\.com\/[a-zA-Z0-9._\-/]+$/.test(cleanPrUrl)) {
      setCheckpointFeedback({
        type: 'error',
        text: 'La URL de PR/Issue opcional debe comenzar con https://github.com/.',
      });
      return;
    }

    const checkpointId = `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const auditorAlias = (user.displayName || 'Auditor DELocalSoy')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, 'Auditor')
      .slice(0, 80);

    const payload: Record<string, unknown> = {
      id: checkpointId,
      sesionKey: sesionActiva,
      nodoId: checkpointNodo,
      targetRepo: targetRepoSlug,
      protocolRefRepo: refRepo.trim().slice(0, 100),
      branchName: branchName.trim().slice(0, 140),
      loteSha256: digest,
      resumen: cleanResumen,
      estadoAcreditacion: checkpointEstado,
      visibility: checkpointVisibility,
      ownerId: user.uid,
      auditorAlias,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (cleanPrUrl) {
      payload.prUrl = cleanPrUrl;
    }

    setSavingCheckpoint(true);
    try {
      await setDoc(doc(db, 'session_checkpoints', checkpointId), payload);
      setCheckpointFeedback({
        type: 'success',
        text: `Checkpoint ${checkpointId} sellado en Firestore con SHA-256 ${digest.slice(0, 12)}…`,
      });
    } catch (err) {
      const diag = diagnoseFirestoreError(
        err,
        OperationType.CREATE,
        `session_checkpoints/${checkpointId}`
      );
      if (diag.isPermissionDenied) {
        setFatalPermissionError(new Error(diag.serialized));
      }
      setCheckpointFeedback({ type: 'error', text: diag.userMessage });
    } finally {
      setSavingCheckpoint(false);
    }
  };

  const handleAdvanceCheckpoint = async (
    chk: SessionCheckpointDoc,
    nextEstado: AcreditacionEstado
  ) => {
    if (!user || chk.ownerId !== user.uid || chk.estadoAcreditacion === 'ratificado_r9') return;
    setUpdatingCheckpointId(chk.id);
    try {
      await updateDoc(doc(db, 'session_checkpoints', chk.id), {
        estadoAcreditacion: nextEstado,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      const diag = diagnoseFirestoreError(
        err,
        OperationType.UPDATE,
        `session_checkpoints/${chk.id}`
      );
      if (diag.isPermissionDenied) {
        setFatalPermissionError(new Error(diag.serialized));
      }
      setCheckpointFeedback({ type: 'error', text: diag.userMessage });
    } finally {
      setUpdatingCheckpointId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Fortalecimiento por Sesión */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
              Arquitectura Coherente · 4 Sesiones Endurecidas
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
              Continuidad Operativa entre Sesiones y Protocolo Vibe
            </h2>
          </div>
          <HonestStateSignal state="validado" compact />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {SESSION_CARDS.map((card) => {
            const isSelected = sesionActiva === card.key;
            return (
              <div
                key={card.key}
                className={`p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#F4F0E8] border-[#9A3412]'
                    : 'bg-[#FBF9F5] border-[#E7E2D8]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A3412] font-semibold">
                      {card.key}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSesionActiva(card.key)}
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        isSelected
                          ? 'bg-[#1C1917] text-white border-[#1C1917]'
                          : 'bg-white text-[#57534E] border-[#E7E2D8] hover:text-[#1C1917]'
                      }`}
                    >
                      {isSelected ? 'En foco' : 'Seleccionar'}
                    </button>
                  </div>
                  <h3 className="font-editorial text-sm font-semibold text-[#1C1917]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed">{card.summary}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E7E2D8]">
                  <ul className="space-y-1 text-[11px] font-mono text-[#44403C]">
                    {card.invariants.map((inv) => (
                      <li key={inv} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-[#15803D] shrink-0" aria-hidden="true" />
                        <span className="truncate">{inv}</span>
                      </li>
                    ))}
                  </ul>
                  {card.workspaceTarget && onNavigateToWorkspace && (
                    <button
                      type="button"
                      onClick={() => onNavigateToWorkspace(card.workspaceTarget!)}
                      className="text-xs font-semibold text-[#9A3412] hover:underline"
                    >
                      Abrir espacio de trabajo →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Inspector Real de GitHub & Referencia de Protocolo (renovsbles1) */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#E7E2D8] pb-4">
          <div className="space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
              Sondeo en Vivo REST API GitHub · Sin Falsos Verdes (R15)
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
              Acople Real GitHub & Protocolo de Referencia ({refRepo})
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            {githubStatus?.hasServerToken ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>GITHUB_TOKEN activo en servidor</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-[#57534E]">
                <Lock className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                <span>Modo lectura pública (token servidor opcional)</span>
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              Propietario GitHub (owner)
            </label>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="w-full text-xs font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              Repositorio destino
            </label>
            <input
              type="text"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              className="w-full text-xs font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              Referencia protocolo Vibe
            </label>
            <input
              type="text"
              value={refRepo}
              onChange={(e) => setRefRepo(e.target.value)}
              className="w-full text-xs font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
            />
          </div>
          <button
            type="button"
            onClick={() => void loadGithubStatus()}
            disabled={loadingGithub}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524] disabled:opacity-60 min-h-[38px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingGithub ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{loadingGithub ? 'Consultando...' : 'Consultar GitHub en vivo'}</span>
          </button>
        </div>

        {githubError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{githubError}</span>
          </div>
        )}

        {githubStatus && (
          <div className="space-y-4">
            {/* Diagnóstico en vivo de Fine-Grained Token (GITHUB_TOKEN en Settings > Secrets) */}
            {githubStatus.tokenDiagnostics && (
              <div
                className={`p-4 rounded-xl border space-y-3 text-xs ${
                  githubStatus.tokenDiagnostics.canCreateBranchAndPr
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : githubStatus.tokenDiagnostics.hasToken
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-[#FBF9F5] border-[#E7E2D8]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                      Diagnóstico Fine-Grained PAT (Settings &gt; Secrets → Servidor Express)
                    </p>
                    <p className="font-semibold text-[#1C1917]">
                      {githubStatus.tokenDiagnostics.summary}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-white border border-[#E7E2D8] text-[#1C1917] tabular-nums">
                    {githubStatus.tokenDiagnostics.rateLimitRemaining ?? '—'} /{' '}
                    {githubStatus.tokenDiagnostics.rateLimitLimit ?? '—'} req/h
                  </span>
                </div>

                <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#E7E2D8]/80 font-mono text-[11px]">
                  <div>
                    <dt className="text-[#78716C]">Secret en Node.js</dt>
                    <dd className="font-semibold text-[#1C1917] mt-0.5">
                      {githubStatus.tokenDiagnostics.hasToken
                        ? `Detectado (${githubStatus.tokenDiagnostics.envKeyUsed})`
                        : 'No inyectado aún (false)'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#78716C]">Cuenta / Validez</dt>
                    <dd className="font-semibold text-[#1C1917] mt-0.5">
                      {githubStatus.tokenDiagnostics.authenticatedLogin
                        ? `@${githubStatus.tokenDiagnostics.authenticatedLogin}`
                        : githubStatus.tokenDiagnostics.tokenValid
                          ? 'PAT acotado válido'
                          : 'Modo público anónimo'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#78716C]">Push rama + Draft PR ({repo})</dt>
                    <dd className="font-semibold text-[#1C1917] mt-0.5">
                      {githubStatus.tokenDiagnostics.canCreateBranchAndPr
                        ? 'Habilitado (push: true)'
                        : 'No habilitado (sin push)'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#78716C]">Lectura espejo ({refRepo})</dt>
                    <dd className="font-semibold text-[#1C1917] mt-0.5">
                      {githubStatus.tokenDiagnostics.canReadPrivateProtocolRef
                        ? 'Accesible en vivo'
                        : 'Privado / no accesible'}
                    </dd>
                  </div>
                </dl>

                {!githubStatus.tokenDiagnostics.canCreateBranchAndPr && (
                  <div className="pt-2 border-t border-[#E7E2D8]/80 space-y-1">
                    <p className="font-semibold text-[#1C1917] text-[11px]">
                      Permisos mínimos del Fine-Grained Token requeridos en{' '}
                      <code className="font-mono">GITHUB_TOKEN</code> (AI Studio Settings &gt; Secrets):
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-[#44403C] font-mono">
                      {githubStatus.tokenDiagnostics.requiredFineGrainedScopes.map((scope) => (
                        <li key={scope}>· {scope}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Tarjeta Repo Destino */}
              <div className="lg:col-span-7 p-4 rounded-xl bg-[#FBF9F5] border border-[#E7E2D8] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                    <h3 className="font-mono text-sm font-semibold text-[#1C1917]">
                      {githubStatus.owner}/{githubStatus.repo}
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold ${
                      githubStatus.target.status === 'conectado'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {githubStatus.target.status}
                  </span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs border-t border-[#E7E2D8] pt-3">
                  <div>
                    <dt className="text-[11px] font-mono text-[#78716C]">Ancla {githubStatus.target.defaultBranch}</dt>
                    <dd className="font-mono font-semibold text-[#1C1917] mt-0.5 truncate">
                      {githubStatus.target.mainSha ? githubStatus.target.mainSha.slice(0, 12) : 'No disponible'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-mono text-[#78716C]">CODEOWNERS</dt>
                    <dd className="font-semibold text-[#1C1917] mt-0.5">
                      {githubStatus.target.hasCodeowners ? 'Detectado (.github/)' : 'No verificado'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-mono text-[#78716C]">Workflows CI</dt>
                    <dd className="font-mono font-semibold text-[#1C1917] mt-0.5">
                      {githubStatus.target.workflowFiles.length} archivos
                    </dd>
                  </div>
                </dl>

                {githubStatus.target.workflowFiles.length > 0 && (
                  <div className="text-[11px] font-mono text-[#57534E] bg-white border border-[#E7E2D8] rounded-lg p-2.5">
                    <span className="font-semibold text-[#1C1917]">Workflows remotos: </span>
                    {githubStatus.target.workflowFiles.join(' · ')}
                  </div>
                )}

                {githubStatus.target.openPrs.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                      Pull Requests abiertos ({githubStatus.target.openPrs.length})
                    </p>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {githubStatus.target.openPrs.map((pr) => (
                        <a
                          key={pr.number}
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white border border-[#E7E2D8] hover:border-[#9A3412] text-xs"
                        >
                          <span className="truncate font-medium text-[#1C1917]">
                            #{pr.number} · {pr.title}
                          </span>
                          <span className="font-mono text-[10px] text-[#9A3412] shrink-0">
                            {pr.draft ? 'DRAFT' : 'OPEN'}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Tarjeta Protocolo de Referencia (renovsbles1) */}
              <div className="lg:col-span-5 p-4 rounded-xl bg-[#F4F0E8]/70 border border-[#E7E2D8] space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                      Espejo de Protocolo Vibe
                    </span>
                    <span className="font-mono text-[11px] text-[#57534E]">
                      {githubStatus.protocolReference.status}
                    </span>
                  </div>
                  <h3 className="font-mono text-sm font-semibold text-[#1C1917]">
                    {githubStatus.protocolReference.fullName}
                  </h3>
                  {githubStatus.protocolReference.status === 'conectado' ? (
                    <p className="text-xs text-[#44403C] leading-relaxed">
                      Repositorio accesible en rama{' '}
                      <span className="font-mono font-semibold">
                        {githubStatus.protocolReference.defaultBranch}
                      </span>
                      . Workflows detectados:{' '}
                      <span className="font-mono">
                        {githubStatus.protocolReference.workflowFiles.join(', ') || 'sin workflows públicos'}
                      </span>
                      .
                    </p>
                  ) : (
                    <p className="text-xs text-[#57534E] leading-relaxed">
                      El repositorio de referencia es privado o no accesible sin credenciales (regla
                      R15: no inventamos su contenido remoto). Se aplica el protocolo homologado{' '}
                      <span className="font-mono font-semibold text-[#1C1917]">
                        agent-google → agent-vibe (ADR-033 pull-only + SIN TAR SHA-256 + Compuerta R9)
                      </span>
                      . Al inyectar <span className="font-mono">GITHUB_TOKEN</span> en el servidor, se
                      inspecciona automáticamente en vivo.
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#E7E2D8] text-[11px] text-[#57534E] flex items-center justify-between">
                  <span>Último sondeo:</span>
                  <span className="font-mono tabular-nums">
                    {new Date(githubStatus.checkedAt).toLocaleTimeString('es-AR')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Paquete Determinístico Lote 7 (SIN TAR) & Compuertas R9 / ADR-034 */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
              Protocolo NCAP-R2-SIN-TAR-V1 · Paridad Byte-Exacta &lt; 1 MB por Archivo
            </p>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
              Paquete Lote 7 — Reformulación Integral & Acople Vibe
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/export/lote-7/lote-7-reformulacion.bundle.json?download=1"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bundle JSON</span>
            </a>
            <a
              href="/api/export/lote-7/lote-7-reformulacion.manifest.json?download=1"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8]"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Manifiesto</span>
            </a>
            <a
              href="/api/export/lote-7/lote-7-reformulacion-checksums.sha256?download=1"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
              <span>SHA-256</span>
            </a>
            <a
              href="/api/export/lote-7/aterrizar-lote-7-reformulacion-sin-tar.mjs?download=1"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8]"
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Aterrizador (.mjs)</span>
            </a>
          </div>
        </div>

        {loadingManifest && (
          <p className="text-xs text-[#57534E] font-mono">Calculando checksums SHA-256 en vivo...</p>
        )}
        {manifestError && (
          <p className="text-xs text-rose-700">{manifestError}</p>
        )}

        {manifest && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-1">
                <p className="text-[11px] font-mono text-[#78716C]">Digest Global Lote 7 (SHA-256)</p>
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-[11px] font-semibold text-[#1C1917] truncate">
                    {manifest.resumen.loteDigestSha256}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText(manifest.resumen.loteDigestSha256, 'digest')}
                    className="text-[#9A3412] shrink-0"
                    aria-label="Copiar digest SHA-256"
                  >
                    {copiedKey === 'digest' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-[#57534E] tabular-nums">
                  {manifest.resumen.totalArchivos} archivos ·{' '}
                  {Math.round(manifest.resumen.totalBytes / 1024)} KB (todos &lt; 1 MB)
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#FEF3C7]/40 border border-[#D97706]/30 space-y-1">
                <p className="text-[11px] font-mono text-[#78350F] font-semibold">
                  Compuerta CODEOWNERS (compuerta-r9.yml)
                </p>
                <p className="text-xs text-[#44403C]">
                  {manifest.compuertas.requiereLabelR9
                    ? `Requiere etiqueta humana r9-ratificado (${manifest.compuertas.rutasCodeownersTocadas.join(', ')}).`
                    : 'Sin rutas de CODEOWNERS modificadas.'}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] space-y-1">
                <p className="text-[11px] font-mono text-[#1C1917] font-semibold">
                  Guard de Alcance (ADR-034 §4.5)
                </p>
                <p className="text-xs text-[#44403C]">
                  {manifest.compuertas.requiereMixtoR9
                    ? 'Combina diseño y lógica: requiere etiqueta mixto-r9 o separación de PR.'
                    : 'Alcance homogéneo sin mezcla diseño/lógica.'}
                </p>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowFileTable((v) => !v)}
                className="text-xs font-semibold text-[#9A3412] hover:underline flex items-center gap-1.5"
              >
                <FileCode className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {showFileTable
                    ? 'Ocultar inventario SHA-256 de archivos'
                    : `Ver inventario completo (${manifest.archivos.length} archivos verificados)`}
                </span>
              </button>

              {showFileTable && (
                <div className="mt-3 border border-[#E7E2D8] rounded-lg overflow-x-auto max-h-64 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F4F0E8] border-b border-[#E7E2D8] text-[10px] font-mono uppercase text-[#57534E]">
                        <th className="py-2 px-3">Archivo</th>
                        <th className="py-2 px-3">Alcance</th>
                        <th className="py-2 px-3 text-right">Bytes</th>
                        <th className="py-2 px-3">SHA-256</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7E2D8]">
                      {manifest.archivos.map((f) => (
                        <tr key={f.relPath} className="hover:bg-[#FBF9F5]">
                          <td className="py-2 px-3 font-mono text-[11px] text-[#1C1917]">
                            {f.relPath}
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px] text-[#9A3412]">
                            {f.scope}
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px] text-right tabular-nums text-[#57534E]">
                            {f.sizeBytes.toLocaleString('es-AR')}
                          </td>
                          <td className="py-2 px-3 font-mono text-[11px] text-[#57534E]">
                            {f.sha256.slice(0, 16)}…
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Generador de Handoff [agent: google] -> [agent: vibe] & Despacho Real */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handlePrepareHandoff}
          className="lg:col-span-6 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4"
        >
          <div className="space-y-1">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
              Flujo Bidireccional ADR-033 (Pull-Only · Sin Force-Push)
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
              Generador de Handoff & Despacho a GitHub
            </h2>
          </div>

          <div className="p-3 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] space-y-2 text-xs">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
              Slice Ratificado para Push GitHub (0 archivos en raíz · 0 contracts)
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSliceMode('prueba_acople_docs');
                  setBranchName('ai-studio/prueba-acople');
                  setResumenCambios(
                    'Prueba mínima de acople en docs/prueba-acople-ai-studio.md para validar circuito ai-studio/* → CI → auditoría Vibe → veredicto DH (sin tocar raíz, contracts, firestore.rules ni scripts).'
                  );
                }}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  sliceMode === 'prueba_acople_docs'
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#FBF9F5]'
                }`}
              >
                Prueba Acople (solo docs/)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSliceMode('monorepo_web_lote7');
                  setBranchName('ai-studio/lote-7-reformulacion');
                  setResumenCambios(
                    'Porte incremental al monorepo en apps/web/src/ únicamente (sin tocar raíz, packages/contracts, firestore.rules ni scripts).'
                  );
                }}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  sliceMode === 'monorepo_web_lote7'
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#FBF9F5]'
                }`}
              >
                Slice Monorepo apps/web/src/*
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-[11px] font-medium text-[#57534E]">
                  Rama destino (ai-studio/* · desde main)
                </label>
                <button
                  type="button"
                  onClick={() => setBranchName('ai-studio/prueba-acople')}
                  className="text-[10px] font-mono text-[#9A3412] hover:underline"
                >
                  Usar ai-studio/prueba-acople
                </button>
              </div>
              <input
                type="text"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                className="w-full text-xs font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
              />
              {!branchName.trim().startsWith('ai-studio/') && (
                <p className="mt-1 text-[11px] text-[#9A3412]">
                  Contrato ratificado: usá siempre <code className="font-mono">ai-studio/*</code>{' '}
                  (jamás <code className="font-mono">feat/*</code> ni{' '}
                  <code className="font-mono">agent-google/*</code>).
                </p>
              )}
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                Sesión fortalecida
              </label>
              <select
                value={sesionActiva}
                onChange={(e) => setSesionActiva(e.target.value as SessionKey)}
                className="w-full text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
              >
                {SESSION_CARDS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              Síntesis técnica del lote (sin datos personales)
            </label>
            <textarea
              rows={3}
              value={resumenCambios}
              onChange={(e) => setResumenCambios(e.target.value)}
              maxLength={1500}
              className="w-full text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              Notas de compuerta R9 / ADR-034
            </label>
            <input
              type="text"
              value={notasR9}
              onChange={(e) => setNotasR9(e.target.value)}
              maxLength={600}
              className="w-full text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2 text-[#1C1917]"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="submit"
              disabled={preparing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] disabled:opacity-60 min-h-[38px]"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{preparing ? 'Generando...' : 'Preparar Handoff Vibe (R9/R15)'}</span>
            </button>

            <button
              type="button"
              disabled={dispatchingMode !== null}
              onClick={() => void handleDispatchGitHub('branch_and_pr')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524] disabled:opacity-60 min-h-[38px]"
            >
              <GitPullRequest className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
              <span>
                {dispatchingMode === 'branch_and_pr'
                  ? 'Creando Rama y PR...'
                  : 'Crear Rama ai-studio/* + PR (sin labels)'}
              </span>
            </button>

            <button
              type="button"
              disabled={dispatchingMode !== null}
              onClick={() => void handleDispatchGitHub('handoff_issue')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8] disabled:opacity-60 min-h-[38px]"
            >
              <Send className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
              <span>
                {dispatchingMode === 'handoff_issue'
                  ? 'Abriendo Issue...'
                  : 'Abrir Issue Handoff'}
              </span>
            </button>
          </div>

          {prepareError && (
            <p className="text-xs text-rose-700 flex items-start gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{prepareError}</span>
            </p>
          )}

          {dispatchFeedback && (
            <div
              className={`p-3 rounded-lg border text-xs space-y-1 ${
                dispatchFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <p>{dispatchFeedback.text}</p>
              {dispatchFeedback.url && (
                <a
                  href={dispatchFeedback.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold underline"
                >
                  <span>Abrir en GitHub</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </form>

        {/* Vista previa de Handoff Vibe */}
        <div className="lg:col-span-6 bg-[#1C1917] text-[#FBF9F5] rounded-xl p-5 border border-[#292524] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#292524]">
            <div className="flex items-center gap-1.5">
              {[
                { id: 'prompt' as const, label: 'Prompt agent-vibe' },
                { id: 'markdown' as const, label: 'Handoff .md' },
                { id: 'script' as const, label: 'Script SIN TAR' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPreviewTab(t.id)}
                  className={`px-2.5 py-1.5 rounded text-xs font-semibold transition-colors ${
                    previewTab === t.id
                      ? 'bg-[#9A3412] text-white'
                      : 'bg-[#292524] text-[#D6D3D1] hover:bg-[#44403C]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {prepared && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const txt =
                      previewTab === 'prompt'
                        ? prepared.vibePrompt
                        : previewTab === 'markdown'
                          ? prepared.handoffMarkdown
                          : prepared.landingScript;
                    copyText(txt, `preview-${previewTab}`);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#292524] text-xs font-semibold hover:bg-[#44403C]"
                >
                  {copiedKey === `preview-${previewTab}` ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedKey === `preview-${previewTab}` ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const txt =
                      previewTab === 'prompt'
                        ? prepared.vibePrompt
                        : previewTab === 'markdown'
                          ? prepared.handoffMarkdown
                          : prepared.landingScript;
                    const fname =
                      previewTab === 'prompt'
                        ? 'PROMPT_AGENT_VIBE_LOTE_7.md'
                        : previewTab === 'markdown'
                          ? 'HANDOFF_REFORMULACION_LOTE_7_VIBE.md'
                          : 'aterrizar-lote-7-vibe.sh';
                    downloadTextFile(txt, fname);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Descargar</span>
                </button>
              </div>
            )}
          </div>

          {!prepared ? (
            <div className="py-12 px-4 text-center space-y-2 text-xs text-[#A8A29E]">
              <Layers className="w-6 h-6 mx-auto text-[#F59E0B]" aria-hidden="true" />
              <p>
                Pulsa <strong className="text-white">“Preparar Handoff Vibe (R9/R15)”</strong> para
                ejecutar el preflight CI completo, generar el prompt exacto, el documento Markdown
                auditado y el script bash SIN TAR listos para{' '}
                <span className="font-mono text-[#F59E0B]">agent-vibe</span>.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {prepared.vibePreflight && (
                <div className="p-3 rounded-lg bg-[#292524] border border-[#44403C] space-y-2 text-[11px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono uppercase tracking-wider text-[#FDBA74] font-semibold">
                      Preflight Compuertas CI &amp; Vibe
                    </span>
                    <span
                      className={`font-mono px-2 py-0.5 rounded ${
                        prepared.vibePreflight.okToDispatch
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                          : 'bg-amber-950 text-amber-300 border border-amber-700'
                      }`}
                    >
                      {prepared.vibePreflight.okToDispatch
                        ? 'Apto para Draft PR'
                        : 'Ajustar antes de dispatch'}
                    </span>
                  </div>
                  <ul className="space-y-1">
                    {prepared.vibePreflight.checks.map((chk) => (
                      <li key={chk.id} className="flex items-start gap-2 text-[#E7E2D8]">
                        <span
                          className={`font-mono font-bold shrink-0 ${
                            chk.ok ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {chk.ok ? '[OK]' : '[!]'}
                        </span>
                        <span>
                          <strong className="text-white">{chk.label}:</strong> {chk.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <pre className="max-h-[300px] overflow-auto p-3.5 rounded-lg bg-black/40 text-[#E7E2D8] font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                {previewTab === 'prompt'
                  ? prepared.vibePrompt
                  : previewTab === 'markdown'
                    ? prepared.handoffMarkdown
                    : prepared.landingScript}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* 5. Bitácora Persistente de Checkpoints por Sesión (Firestore session_checkpoints) */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E7E2D8] pb-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
              Persistencia Firestore · Colección session_checkpoints
            </p>
            <h2 className="font-editorial text-lg font-semibold text-[#1C1917]">
              Bitácora Trazable de Sesiones y Ratificaciones R9 ({combinedCheckpoints.length})
            </h2>
          </div>
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={signingIn}
              className="text-xs font-semibold text-[#9A3412] underline hover:text-[#7C2D12]"
            >
              {signingIn ? 'Conectando...' : 'Iniciar sesión Google para sellar checkpoint'}
            </button>
          )}
        </div>

        <form
          onSubmit={handleSaveCheckpoint}
          className="p-4 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-3">
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              Nodo territorial foco
            </label>
            <select
              value={checkpointNodo}
              onChange={(e) => setCheckpointNodo(e.target.value as NodoId)}
              className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
            >
              {(Object.keys(NODOS_ATLAS_META) as NodoId[]).map((nId) => (
                <option key={nId} value={nId}>
                  {NODOS_ATLAS_META[nId].nombreCorto}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              Estado inicial R15
            </label>
            <select
              value={checkpointEstado}
              onChange={(e) =>
                setCheckpointEstado(e.target.value as AcreditacionEstado)
              }
              className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
            >
              <option value="verificado_sha256">Verificado SHA-256 local</option>
              <option value="staging_propuesto">Staging propuesto</option>
              <option value="pr_abierto_pendiente_ci">PR abierto · esperando CI/Vibe</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <label className="block text-[11px] font-medium text-[#57534E] mb-1">
              URL de PR / Issue en GitHub (opcional)
            </label>
            <input
              type="url"
              value={checkpointPrUrl}
              onChange={(e) => setCheckpointPrUrl(e.target.value)}
              placeholder="https://github.com/carlosleonidas04-code/delocalsoy-ar/pull/..."
              className="w-full text-xs font-mono bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={checkpointVisibility}
              onChange={(e) => setCheckpointVisibility(e.target.value as 'public' | 'private')}
              aria-label="Visibilidad del checkpoint"
              className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#57534E]"
            >
              <option value="public">Público</option>
              <option value="private">Privado</option>
            </select>
          </div>

          <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-mono text-[#57534E]">
              Sella sesión <strong className="text-[#1C1917]">{sesionActiva}</strong> · rama{' '}
              <strong className="text-[#1C1917]">{branchName}</strong> · digest{' '}
              <strong className="text-[#1C1917]">
                {manifest?.resumen.loteDigestSha256.slice(0, 12) || 'cargando…'}
              </strong>
            </span>
            <button
              type="submit"
              disabled={savingCheckpoint || !manifest}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] disabled:opacity-60 min-h-[38px]"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{savingCheckpoint ? 'Sellando...' : 'Sellar Checkpoint en Firestore'}</span>
            </button>
          </div>

          {checkpointFeedback && (
            <p
              className={`md:col-span-12 text-xs flex items-start gap-1.5 ${
                checkpointFeedback.type === 'success' ? 'text-[#15803D]' : 'text-[#9A3412]'
              }`}
            >
              {checkpointFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{checkpointFeedback.text}</span>
            </p>
          )}
        </form>

        {checkpointReadError && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
            {checkpointReadError}
          </p>
        )}

        {combinedCheckpoints.length === 0 ? (
          <p className="text-xs text-[#78716C] italic">
            Aún no hay checkpoints sellados en esta bitácora. Prepara o despacha el Lote 7 y sella el
            primer registro trazable.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {combinedCheckpoints.map((chk) => {
              const isOwner = Boolean(user && chk.ownerId === user.uid);
              return (
                <article
                  key={chk.id}
                  className="p-3.5 rounded-lg border border-[#E7E2D8] bg-white space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#9A3412]">
                      {chk.sesionKey} · {NODOS_ATLAS_META[chk.nodoId]?.nombreCorto || chk.nodoId}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#F4F0E8] font-mono text-[10px] text-[#1C1917]">
                      {ESTADO_LABELS[chk.estadoAcreditacion] || chk.estadoAcreditacion}
                    </span>
                  </div>
                  <p className="text-[#1C1917] leading-relaxed">{chk.resumen}</p>
                  <div className="text-[11px] font-mono text-[#57534E] space-y-0.5">
                    <p className="truncate">
                      Repo: {chk.targetRepo} (ref {chk.protocolRefRepo}) · Rama: {chk.branchName}
                    </p>
                    <p className="truncate">SHA-256: {chk.loteSha256}</p>
                  </div>
                  <div className="pt-2 border-t border-[#F4F0E8] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#78716C]">
                      {chk.auditorAlias}
                      {chk.createdAtIso ? ` · ${chk.createdAtIso}` : ''}
                    </span>
                    <div className="flex items-center gap-3">
                      {chk.prUrl && (
                        <a
                          href={chk.prUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#9A3412] hover:underline"
                        >
                          <span>PR/Issue</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                      {isOwner && chk.estadoAcreditacion === 'staging_propuesto' && (
                        <button
                          type="button"
                          disabled={updatingCheckpointId === chk.id}
                          onClick={() => handleAdvanceCheckpoint(chk, 'verificado_sha256')}
                          className="font-semibold text-[#9A3412] hover:underline"
                        >
                          Confirmar SHA-256
                        </button>
                      )}
                      {isOwner && chk.estadoAcreditacion === 'verificado_sha256' && (
                        <button
                          type="button"
                          disabled={updatingCheckpointId === chk.id}
                          onClick={() => handleAdvanceCheckpoint(chk, 'pr_abierto_pendiente_ci')}
                          className="font-semibold text-[#9A3412] hover:underline"
                        >
                          Marcar PR abierto
                        </button>
                      )}
                      {isOwner && chk.estadoAcreditacion === 'pr_abierto_pendiente_ci' && (
                        <button
                          type="button"
                          disabled={updatingCheckpointId === chk.id}
                          onClick={() => handleAdvanceCheckpoint(chk, 'ratificado_r9')}
                          className="font-semibold text-[#15803D] hover:underline"
                        >
                          Ratificar R9
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
