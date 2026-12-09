import React, { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  ShieldAlert,
  Layers,
  FileCode,
  Download,
  FileArchive,
  Package,
  CheckCircle2,
  Terminal,
  HardDriveDownload,
  Copy,
  Check,
  ExternalLink,
  GitBranch,
} from 'lucide-react';
import {
  NODOS_FEDERADOS_REGISTRO,
  VERSION_CONTRACTS,
  PROTOCOLO_ACTUAL,
  SRID_CANONICO,
  NodoId,
} from '../../../packages/contracts/src/index';
import { CanvasMaestroDiseno } from '../canvas-maestro/CanvasMaestroDiseno';
import { FUENTES_CAUCETE_ADR035 } from '../stage-caucete/cauceteData';
import { CAUTELAS_CONSOLIDADAS } from '../../data/territorialCatalog';
import { HonestStateSignal } from '../common/HonestStateSignal';
import { PR233_TAR_XZ_BASE64, BASE_CONSOLIDADA_TAR_XZ_BASE64 } from '../../data/downloadPayloads';
import { RAW_SOURCES } from '../../data/rawSources';
import { AcopleGitHubPanel } from './AcopleGitHubPanel';

export type ObservatorioTab = 'fuentes' | 'gobernanza' | 'contratos' | 'archivo' | 'acople';

interface ObservatorioViewProps {
  activeNodeId?: NodoId;
  initialTab?: ObservatorioTab;
  onTabChange?: (tab: ObservatorioTab) => void;
  onSelectNodeAndOpenAtlas: (nodoId: NodoId) => void;
  onNavigateToWorkspace?: (ws: 'atlas' | 'vidriera' | 'rutas' | 'lab') => void;
}

export const ObservatorioView: React.FC<ObservatorioViewProps> = ({
  activeNodeId = 'nodo-capital-san-juan',
  initialTab = 'fuentes',
  onTabChange,
  onSelectNodeAndOpenAtlas,
  onNavigateToWorkspace,
}) => {
  const [activeTab, setActiveTab] = useState<ObservatorioTab>(initialTab);
  const [lote6Sources, setLote6Sources] = useState<Record<string, string>>({});

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const changeTab = (tab: ObservatorioTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };
  const [lote6Meta, setLote6Meta] = useState<{
    totalArchivos: number;
    totalBytes: number;
    version: string;
  } | null>(null);
  const [selectedFile, setSelectedFile] = useState<string>('docs/CAU_001_RECTOR_NODO_CAUCETE.md');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [downloadingArtifact, setDownloadingArtifact] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== 'archivo' || Object.keys(lote6Sources).length > 0) return;
    let cancelled = false;
    fetch('/api/export/lote-6/lote-6-streetview-lab.bundle.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.payload) return;
        const map: Record<string, string> = {};
        for (const [relPath, entry] of Object.entries(
          data.payload as Record<string, { contentUtf8?: string }>
        )) {
          if (typeof entry?.contentUtf8 === 'string') {
            map[relPath] = entry.contentUtf8;
          }
        }
        setLote6Sources(map);
        if (data.manifest?.resumen) {
          setLote6Meta({
            totalArchivos: data.manifest.resumen.totalArchivos,
            totalBytes: data.manifest.resumen.totalBytes,
            version: data.manifest.version,
          });
        }
        if (map['src/components/streetview-lab/StreetViewLabDashboard.tsx']) {
          setSelectedFile('src/components/streetview-lab/StreetViewLabDashboard.tsx');
        }
      })
      .catch(() => {
        // Fallback silencioso a RAW_SOURCES
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, lote6Sources]);

  const combinedSources = useMemo<Record<string, string>>(
    () => ({
      ...RAW_SOURCES,
      ...lote6Sources,
    }),
    [lote6Sources]
  );

  const fileList = useMemo(() => Object.keys(combinedSources), [combinedSources]);
  const contractFiles = useMemo(
    () => fileList.filter((f) => f.includes('packages/contracts')),
    [fileList]
  );
  const currentCode = combinedSources[selectedFile] || '';

  const triggerDownloadText = (content: string, filename: string) => {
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

  const triggerDownloadB64 = (
    b64: string,
    filename: string,
    mimeType: string = 'application/x-xz'
  ) => {
    const link = document.createElement('a');
    link.href = `data:${mimeType};base64,${b64}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFile(id);
    setTimeout(() => setCopiedFile(null), 1800);
  };

  const downloadUrlAsBlob = async (url: string, filename: string) => {
    setDownloadingArtifact(filename);
    setExportError(null);
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}`);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    } catch {
      setExportError(
        `No se pudo descargar ${filename}. Puedes copiar el código fuente directamente desde el visor SIN TAR.`
      );
    } finally {
      setDownloadingArtifact(null);
    }
  };

  return (
    <section className="space-y-6" aria-label="Observatorio Epistémico, Contratos y Archivo Portable">
      {/* Cabecera Editorial */}
      <div className="border-b border-[#E7E2D8] pb-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
            Procedencia ADR-035 · Contratos {VERSION_CONTRACTS} · Exportación SIN TAR
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight">
            Observatorio Epistémico & Archivo Técnico
          </h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            Auditoría pública de fuentes territoriales, cautelas jurídicas y límites provisionales,
            sistema de diseño accesible, contratos compartidos y descarga portable del repositorio.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2 shrink-0"
          role="tablist"
          aria-label="Secciones del Observatorio"
        >
          {[
            { id: 'fuentes' as ObservatorioTab, label: 'Fuentes y Cautelas', icon: ShieldAlert },
            { id: 'gobernanza' as ObservatorioTab, label: 'Canvas y Gobernanza', icon: Layers },
            { id: 'contratos' as ObservatorioTab, label: 'Contratos NCAP-R2', icon: FileCode },
            { id: 'archivo' as ObservatorioTab, label: 'Archivo Portable', icon: Download },
            { id: 'acople' as ObservatorioTab, label: 'Acople GitHub & Vibe', icon: GitBranch },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => changeTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] border ${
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
      </div>

      {/* Tab 1: Fuentes ADR-035 y Cautelas Territoriales */}
      {activeTab === 'fuentes' && (
        <div className="space-y-6">
          {/* Bloque de Cautelas Territoriales Consolidadas */}
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412]">
                Reglas de No-Falseamiento Territorial
              </p>
              <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
                Cautelas Jurisdiccionales y Patrimoniales Activas ({CAUTELAS_CONSOLIDADAS.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CAUTELAS_CONSOLIDADAS.map((cau) => (
                <article
                  key={cau.id}
                  className="p-4 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#9A3412] font-semibold">
                      {cau.nodoLabel}
                    </span>
                    <HonestStateSignal state="validado" compact />
                  </div>
                  <h3 className="font-semibold text-sm text-[#1C1917]">{cau.tema}</h3>
                  <p className="text-[#57534E]">
                    <strong>Error frecuente:</strong> {cau.hechoErroneoComun}
                  </p>
                  <p className="text-[#1C1917]">
                    <strong>Realidad acreditada:</strong> {cau.realidadAcreditada}
                  </p>
                  <p className="text-[11px] font-mono text-[#78716C] pt-1 border-t border-[#E7E2D8]">
                    {cau.reglaGobernanza}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Catálogo de 15 Fuentes ADR-035 */}
          <div className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
            <div className="p-5 border-b border-[#E7E2D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
                  Registro de Fuentes Territoriales ADR-035 ({FUENTES_CAUCETE_ADR035.length})
                </h2>
                <p className="text-xs text-[#57534E]">
                  Transparencia de ingesta: las fuentes declaradas con{' '}
                  <span className="font-mono font-semibold text-[#1C1917]">
                    0 ingestas materializadas
                  </span>{' '}
                  reflejan con honestidad el estado actual del pipeline de datos.
                </p>
              </div>
              <HonestStateSignal state="pendiente" compact />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E7E2D8] bg-[#F4F0E8]/60 text-[11px] font-mono uppercase text-[#57534E]">
                    <th className="py-3 px-4">Organismo / Referencia</th>
                    <th className="py-3 px-4">Título y Alcance</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Ingestas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E2D8]">
                  {FUENTES_CAUCETE_ADR035.map((f) => (
                    <tr key={f.id} className="hover:bg-[#FBF9F5]">
                      <td className="py-3 px-4 align-top">
                        <p className="font-semibold text-[#1C1917]">{f.organismo}</p>
                        <p className="text-[11px] text-[#78716C]">{f.referencia}</p>
                      </td>
                      <td className="py-3 px-4 align-top space-y-1">
                        <p className="font-medium text-[#1C1917]">{f.titulo}</p>
                        <p className="text-[#57534E]">{f.rolEpistemico}</p>
                        <a
                          href={f.urlReferencia}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-mono text-[#9A3412] hover:underline"
                        >
                          <span>Fuente oficial</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <HonestStateSignal state={f.estadoHonesto} compact />
                      </td>
                      <td className="py-3 px-4 align-top text-right font-mono tabular-nums text-[#57534E]">
                        {f.ingestasMaterializadas}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Canvas Maestro de Diseño y Gobernanza */}
      {activeTab === 'gobernanza' && (
        <CanvasMaestroDiseno
          onNavigateToNode={(nodoId) => {
            onSelectNodeAndOpenAtlas(nodoId as NodoId);
          }}
        />
      )}

      {/* Tab 3: Contratos NCAP-R2 */}
      {activeTab === 'contratos' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#57534E]">
              <span className="text-[#15803D] font-bold">
                {contractFiles.length} MÓDULOS EN PACKAGES/CONTRACTS/SRC/
              </span>
              <span>·</span>
              <span>PROTOCOLO {PROTOCOLO_ACTUAL}</span>
              <span>·</span>
              <span>SRID {SRID_CANONICO}</span>
            </div>
            <h2 className="font-editorial text-xl font-semibold text-[#1C1917]">
              Registro Federado de 3 Nodos Soberanos (ADR-021) y Validadores Zod
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {NODOS_FEDERADOS_REGISTRO.map((nodo) => (
                <div
                  key={nodo.id}
                  className="p-4 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-2 text-xs"
                >
                  <p className="font-mono text-[11px] text-[#9A3412] font-semibold">{nodo.id}</p>
                  <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                    {nodo.nombre}
                  </h3>
                  <p className="text-[#57534E]">{nodo.region}</p>
                  <button
                    type="button"
                    onClick={() => onSelectNodeAndOpenAtlas(nodo.id)}
                    className="text-xs font-semibold text-[#9A3412] hover:underline pt-1"
                  >
                    Explorar nodo en Atlas Vivo →
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#E7E2D8] space-y-2">
              <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                Archivos de contratos tipados disponibles en el visor SIN TAR
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {contractFiles.map((filePath) => (
                  <button
                    key={filePath}
                    type="button"
                    onClick={() => {
                      setSelectedFile(filePath);
                      changeTab('archivo');
                    }}
                    className="text-left p-2.5 rounded-lg border border-[#E7E2D8] bg-white hover:bg-[#F4F0E8] text-xs font-mono text-[#1C1917] flex items-center gap-2"
                  >
                    <FileCode className="w-3.5 h-3.5 text-[#9A3412] shrink-0" aria-hidden="true" />
                    <span className="truncate">{filePath.replace('packages/contracts/src/', '')}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Archivo Portable (.ZIP, Lote 6 y Visor SIN TAR) */}
      {activeTab === 'archivo' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#1C1917] text-[#FBF9F5] p-5 rounded-xl">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F59E0B]">
                  <FileArchive className="w-4 h-4" aria-hidden="true" />
                  <span>Descarga Directa: Repositorio Completo (.ZIP)</span>
                </div>
                <p className="text-xs text-[#D6D3D1] max-w-2xl">
                  Empaqueta la plataforma reformulada, servidor Express, reglas Firestore y contratos
                  sin secretos ni node_modules.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadUrlAsBlob(
                    '/api/export/proyecto-completo.zip',
                    'delocalsoy-ar-plataforma.zip'
                  )
                }
                disabled={downloadingArtifact === 'delocalsoy-ar-plataforma.zip'}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] shrink-0 disabled:opacity-60 min-h-[40px]"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>
                  {downloadingArtifact === 'delocalsoy-ar-plataforma.zip'
                    ? 'Empaquetando .ZIP...'
                    : 'Descargar .ZIP Completo'}
                </span>
              </button>
            </div>

            {exportError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {exportError}
              </div>
            )}

            {/* Lote 6 & Artefactos Históricos */}
            <div className="p-4 rounded-xl bg-[#F4F0E8] border border-[#E7E2D8] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
                  <Package className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                  <span>
                    Lote 6 — Street View Lab (SIN TAR)
                    {lote6Meta
                      ? ` · ${lote6Meta.totalArchivos} archivos (${Math.round(lote6Meta.totalBytes / 1024)} KB)`
                      : ''}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#57534E]">NCAP-R2-SIN-TAR-V1</span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadUrlAsBlob(
                      '/api/export/lote-6/lote-6-streetview-lab.bundle.json?download=1',
                      'lote-6-streetview-lab.bundle.json'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bundle JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadUrlAsBlob(
                      '/api/export/lote-6/lote-6-streetview-lab.manifest.json?download=1',
                      'lote-6-streetview-lab.manifest.json'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#FBF9F5]"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Manifiesto</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadUrlAsBlob(
                      '/api/export/lote-6/lote-6-streetview-lab-checksums.sha256?download=1',
                      'lote-6-streetview-lab-checksums.sha256'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#FBF9F5]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                  <span>SHA-256</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadUrlAsBlob(
                      '/api/export/lote-6/aterrizar-lote-streetview-lab-sin-tar.mjs?download=1',
                      'aterrizar-lote-streetview-lab-sin-tar.mjs'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#FBF9F5]"
                >
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Aterrizador (.mjs)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownloadB64(PR233_TAR_XZ_BASE64, 'lote-contracts-pr233.tar.xz')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#FBF9F5]"
                >
                  <HardDriveDownload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PR #233 (.tar.xz)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownloadB64(
                      BASE_CONSOLIDADA_TAR_XZ_BASE64,
                      'lote-base-consolidada.tar.xz'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#FBF9F5]"
                >
                  <HardDriveDownload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Base Consolidada (.tar.xz)</span>
                </button>
              </div>
            </div>

            {/* Lote 7 — Reformulación Integral & Acople GitHub */}
            <div className="p-4 rounded-xl bg-[#FBF9F5] border border-[#9A3412]/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
                  <GitBranch className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                  <span>Lote 7 — Reformulación Integral & Acople GitHub/Vibe (SIN TAR)</span>
                </div>
                <button
                  type="button"
                  onClick={() => changeTab('acople')}
                  className="text-xs font-semibold text-[#9A3412] hover:underline"
                >
                  Abrir Acople GitHub & Vibe →
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadUrlAsBlob(
                      '/api/export/lote-7/lote-7-reformulacion.bundle.json?download=1',
                      'lote-7-reformulacion.bundle.json'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bundle Lote 7 JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadUrlAsBlob(
                      '/api/export/lote-7/lote-7-reformulacion.manifest.json?download=1',
                      'lote-7-reformulacion.manifest.json'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8]"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Manifiesto Lote 7</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadUrlAsBlob(
                      '/api/export/lote-7/lote-7-reformulacion-checksums.sha256?download=1',
                      'lote-7-reformulacion-checksums.sha256'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                  <span>SHA-256 Lote 7</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadUrlAsBlob(
                      '/api/export/lote-7/aterrizar-lote-7-reformulacion-sin-tar.mjs?download=1',
                      'aterrizar-lote-7-reformulacion-sin-tar.mjs'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E7E2D8] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8]"
                >
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Aterrizador Lote 7 (.mjs)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Visor de Código SIN TAR */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-1 space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#78716C] mb-2">
                Archivos Verbatim ({fileList.length})
              </p>
              {fileList.map((filePath) => {
                const isSelected = selectedFile === filePath;
                const filename = filePath.split('/').pop() || filePath;
                return (
                  <button
                    key={filePath}
                    type="button"
                    onClick={() => setSelectedFile(filePath)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#F4F0E8] border-[#9A3412] text-[#1C1917] font-semibold'
                        : 'bg-white border-[#E7E2D8] text-[#44403C] hover:bg-[#FBF9F5]'
                    }`}
                  >
                    <span className="truncate font-mono text-[11px]">{filename}</span>
                    <span className="text-[10px] font-mono text-[#78716C] shrink-0 ml-2">
                      {lote6Sources[filePath] ? 'lote-6' : 'base'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="md:col-span-2 bg-[#1C1917] text-[#FBF9F5] rounded-xl p-5 font-mono text-xs flex flex-col justify-between border border-[#292524] space-y-4">
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#292524]">
                  <span className="text-[#E7E2D8] font-semibold truncate text-[11px]">
                    {selectedFile}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(currentCode, selectedFile)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#292524] text-[#FBF9F5] hover:bg-[#44403C] text-xs font-sans font-semibold"
                    >
                      {copiedFile === selectedFile ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedFile === selectedFile ? 'Copiado' : 'Copiar'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        triggerDownloadText(currentCode, selectedFile.split('/').pop() || 'file.txt')
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#9A3412] text-white hover:bg-[#7C2D12] text-xs font-sans font-semibold"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Descargar</span>
                    </button>
                  </div>
                </div>
                <pre className="max-h-[420px] overflow-auto p-4 rounded-lg bg-black/40 text-[#E7E2D8] text-[11px] leading-relaxed">
                  {currentCode}
                </pre>
              </div>
              <div className="pt-2 border-t border-[#292524] flex items-center justify-between text-[#A8A29E] text-[11px] tabular-nums">
                <span>
                  {currentCode.split('\n').length} líneas · {new Blob([currentCode]).size} bytes
                </span>
                <span>Protocolo SIN TAR</span>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Tab 5: Acople Real GitHub & Protocolo Vibe */}
      {activeTab === 'acople' && (
        <AcopleGitHubPanel
          activeNodeId={activeNodeId}
          onNavigateToWorkspace={onNavigateToWorkspace}
        />
      )}
    </section>
  );
};
