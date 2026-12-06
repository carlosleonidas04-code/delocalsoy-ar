import React, { useState, useEffect } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { CanvasMaestroDiseno } from './components/canvas-maestro/CanvasMaestroDiseno';
import { NodoValleDeIglesiaDashboard } from './components/stage-vig/NodoValleDeIglesiaDashboard';
import { NodeTransitionNavigator } from './components/stage-vig/NodeTransitionNavigator';
import { StageCapital215Dashboard } from './components/stage-capital/StageCapital215Dashboard';
import { NodoCauceteStageDashboard } from './components/stage-caucete/NodoCauceteStageDashboard';
import { StreetViewLabDashboard } from './components/streetview-lab/StreetViewLabDashboard';
import { TerritorialErrorBoundary } from './components/common/FirebaseContext';
import {
  NODOS_FEDERADOS_REGISTRO,
  VERSION_CONTRACTS,
  PROTOCOLO_ACTUAL,
  SRID_CANONICO
} from '../packages/contracts/src/index';
import { PR233_TAR_XZ_BASE64, BASE_CONSOLIDADA_TAR_XZ_BASE64 } from './data/downloadPayloads';
import { RAW_SOURCES } from './data/rawSources';
import {
  Layers,
  Mountain,
  Store,
  FileCode,
  Download,
  Shield,
  CheckCircle2,
  Terminal,
  Copy,
  Check,
  Package,
  HardDriveDownload,
  FileArchive,
  FileText,
  Compass,
  Camera
} from 'lucide-react';

export default function App() {
  const [activeMainSection, setActiveMainSection] = useState<'streetview' | 'caucete' | 'canvas' | 'vig' | 'capital' | 'contracts' | 'exports'>('streetview');
  const [activeNodeId, setActiveNodeId] = useState<string>('nodo-capital-san-juan');
  const [archivoSinTarSeleccionado, setArchivoSinTarSeleccionado] = useState<string>('docs/CAU_001_RECTOR_NODO_CAUCETE.md');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [lote6Sources, setLote6Sources] = useState<Record<string, string>>({});
  const [lote6Meta, setLote6Meta] = useState<{ totalArchivos: number; totalBytes: number; version: string } | null>(null);
  const [downloadingArtifact, setDownloadingArtifact] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    if (activeMainSection !== 'exports' || Object.keys(lote6Sources).length > 0) return;
    let cancelled = false;
    fetch('/api/export/lote-6/lote-6-streetview-lab.bundle.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.payload) return;
        const map: Record<string, string> = {};
        for (const [relPath, entry] of Object.entries(data.payload as Record<string, { contentUtf8?: string }>)) {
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
        setArchivoSinTarSeleccionado((prev) =>
          map['src/components/streetview-lab/StreetViewLabDashboard.tsx']
            ? 'src/components/streetview-lab/StreetViewLabDashboard.tsx'
            : prev
        );
      })
      .catch(() => {
        // Fallback silencioso a RAW_SOURCES previos
      });
    return () => {
      cancelled = true;
    };
  }, [activeMainSection, lote6Sources]);

  const mainSections = [
    { id: 'streetview', label: 'Laboratorio Street View', icon: Camera, badge: 'Evolución IA' },
    { id: 'caucete', label: 'Stage Caucete #137', icon: Compass, badge: '8 Vistas K1-K8' },
    { id: 'capital', label: 'Stage Capital #215', icon: Store, badge: 'Comercios × Espacios' },
    { id: 'vig', label: 'Stage VIG Temático', icon: Mountain, badge: 'Vocabulario R1' },
    { id: 'canvas', label: 'Canvas Maestro de Diseño', icon: Layers, badge: '5 Pestañas' },
    { id: 'contracts', label: 'Contracts NCAP-R2', icon: FileCode, badge: '13 Archivos' },
    { id: 'exports', label: 'Archivos SIN TAR & Descargas', icon: Download, badge: 'Lote 6 + Lotes' },
  ] as const;

  const combinedSinTarSources: Record<string, string> = {
    ...lote6Sources,
    ...RAW_SOURCES,
    ...lote6Sources,
  };
  const listaArchivosSinTar = Object.keys(combinedSinTarSources);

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

  const triggerDownloadB64 = (b64: string, filename: string, mimeType: string = 'application/x-xz') => {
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
      setExportError(`No se pudo descargar ${filename}. Puedes abrir la pestaña "Archivos SIN TAR & Descargas" y copiar el código fuente directamente.`);
    } finally {
      setDownloadingArtifact(null);
    }
  };

  const contenidoActual = combinedSinTarSources[archivoSinTarSeleccionado] || '';

  return (
    <div className="min-h-screen bg-stone-100/70 text-stone-900 flex flex-col">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {/* Barra de Encabezado Superior */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center font-black text-sm shadow-xs">
              DL
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base text-stone-900 tracking-tight">
                  DELocalSoy.AR
                </span>
                <span className="text-[11px] font-mono text-stone-600 bg-stone-100 px-1.5 py-0.5 rounded border border-stone-200">
                  {PROTOCOLO_ACTUAL}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-stone-500 hidden sm:block">
                Plataforma Territorial Federada · 3 Nodos Soberanos (ADR-021)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-stone-600 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-lg">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>SHA-256 / Ed25519</span>
              <span className="text-stone-300">|</span>
              <span className="text-amber-700 font-semibold">ADR-021 (3 Nodos)</span>
            </div>

            <button
              type="button"
              onClick={() => downloadUrlAsBlob('/api/export/proyecto-completo.zip', 'delocalsoy-ar-streetview-lab.zip')}
              disabled={downloadingArtifact === 'delocalsoy-ar-streetview-lab.zip'}
              className="inline-flex items-center gap-1.5 text-xs bg-stone-900 text-white hover:bg-stone-800 px-3 py-1.5 rounded-lg font-bold shadow-xs transition-colors disabled:opacity-60"
              title="Descargar el proyecto completo en un archivo .ZIP listo para GitHub"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {downloadingArtifact === 'delocalsoy-ar-streetview-lab.zip' ? 'Generando ZIP...' : 'Exportar .ZIP'}
              </span>
            </button>

            <div className="flex items-center gap-1.5 text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="hidden sm:inline">Nodo:</span>
              <span className="font-semibold">
                {NODOS_FEDERADOS_REGISTRO.find(n => n.id === activeNodeId)?.nombre.replace('Nodo ', '') || 'Capital'}
              </span>
            </div>
          </div>
        </div>

        {/* Barra de Navegación */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-stone-100">
          <nav className="flex flex-wrap items-center gap-1.5 py-2">
            {mainSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeMainSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveMainSection(sec.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{sec.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                      isActive ? 'bg-stone-800 text-amber-300' : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {sec.badge}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Contenedor Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Navegador de Transición Federada */}
        <NodeTransitionNavigator
          nodoActualId={activeNodeId}
          onCambiarNodo={(nodoId) => {
            setActiveNodeId(nodoId);
            if (activeMainSection !== 'streetview') {
              if (nodoId === 'nodo-valle-de-iglesia') {
                setActiveMainSection('vig');
              } else if (nodoId === 'nodo-capital-san-juan') {
                setActiveMainSection('capital');
              } else if (nodoId === 'nodo-caucete-este') {
                setActiveMainSection('caucete');
              }
            }
          }}
        />

        {/* SECCIÓN 0: LABORATORIO STREET VIEW */}
        {activeMainSection === 'streetview' && (
          <TerritorialErrorBoundary>
            <APIProvider
              apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}
              language="es"
              region="AR"
            >
              <StreetViewLabDashboard
                activeNodeId={activeNodeId}
                onChangeNode={(nodoId) => setActiveNodeId(nodoId)}
              />
            </APIProvider>
          </TerritorialErrorBoundary>
        )}

        {/* SECCIÓN 1: ARCHIVOS SIN TAR & DESCARGAS DIRECTAS */}
        {activeMainSection === 'exports' && (
          <div className="space-y-6">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500">
                <span className="text-emerald-700 font-bold">PROTOCOLO SIN TAR V1</span>
                <span>·</span>
                <span>COPIADO Y DESCARGA DIRECTA ARCHIVO POR ARCHIVO</span>
                <span>·</span>
                <span className="text-amber-800 font-semibold">100% LIBRE DE COMPRESIÓN</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                Lotes Entregados SIN TAR (Verbatim & Descargas)
              </h1>
              <p className="text-sm text-stone-600 leading-relaxed max-w-3xl">
                Copia o descarga directamente el código fuente y especificaciones de cualquiera de los {listaArchivosSinTar.length} archivos (incluyendo el nuevo Lote 6 Laboratorio Street View y los lotes históricos).
              </p>

              {/* Descarga directa ZIP completo del proyecto */}
              <div className="p-4 sm:p-5 rounded-xl bg-stone-900 text-white space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                      <FileArchive className="w-4 h-4" />
                      <span>Descarga Directa: Proyecto Completo (.ZIP)</span>
                    </div>
                    <p className="text-xs text-stone-300 mt-1">
                      Incluye todo el repositorio actualizado (Laboratorio Street View, servidor Express, reglas Firestore y contratos), sin claves privadas ni node_modules.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadUrlAsBlob('/api/export/proyecto-completo.zip', 'delocalsoy-ar-streetview-lab.zip')}
                    disabled={downloadingArtifact === 'delocalsoy-ar-streetview-lab.zip'}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 text-stone-950 text-xs font-extrabold hover:bg-amber-300 shadow-xs shrink-0 disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {downloadingArtifact === 'delocalsoy-ar-streetview-lab.zip'
                        ? 'Empaquetando .ZIP...'
                        : 'Descargar delocalsoy-ar-streetview-lab.zip'}
                    </span>
                  </button>
                </div>

                <div className="pt-2 border-t border-stone-800 text-[11px] text-stone-300 space-y-1">
                  <p className="font-semibold text-stone-100">Cómo subirlo a carlosleonidas04-code/delocalsoy-ar:</p>
                  <p>1. Haz clic en &quot;Descargar delocalsoy-ar-streetview-lab.zip&quot; (o usa el botón &quot;Exportar .ZIP&quot; en la barra superior).</p>
                  <p>2. Descomprime el archivo en tu computadora y copia/reemplaza los archivos en tu carpeta local del repositorio.</p>
                  <p>3. Ejecuta git add, git commit y git push hacia GitHub, o sube los archivos desde &quot;Add file → Upload files&quot; en GitHub.</p>
                </div>
              </div>

              {exportError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {exportError}
                </div>
              )}

              {/* Paquete Lote 6: Laboratorio Street View (SIN TAR) */}
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
                      <Package className="w-4 h-4 text-emerald-700" />
                      <span>Lote 6 — Laboratorio Street View & Evolución Espacial (SIN TAR)</span>
                    </div>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      {lote6Meta
                        ? `${lote6Meta.totalArchivos} archivos verificados (${Math.round(lote6Meta.totalBytes / 1024)} KB) · Versión ${lote6Meta.version} · Sin secretos`
                        : 'Bundle determinístico listo para aterrizar en carlosleonidas04-code/delocalsoy-ar'}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono bg-white text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                    NCAP-R2-SIN-TAR-V1
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadUrlAsBlob('/api/export/lote-6/lote-6-streetview-lab.bundle.json?download=1', 'lote-6-streetview-lab.bundle.json')}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold hover:bg-emerald-900 shadow-xs"
                  >
                    <Download className="w-4 h-4 text-emerald-200" />
                    <span>Descargar lote-6-streetview-lab.bundle.json</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadUrlAsBlob('/api/export/lote-6/lote-6-streetview-lab.manifest.json?download=1', 'lote-6-streetview-lab.manifest.json')}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white text-emerald-900 border border-emerald-300 text-xs font-bold hover:bg-emerald-100/60"
                  >
                    <FileText className="w-4 h-4 text-emerald-700" />
                    <span>Manifiesto JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadUrlAsBlob('/api/export/lote-6/lote-6-streetview-lab-checksums.sha256?download=1', 'lote-6-streetview-lab-checksums.sha256')}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white text-emerald-900 border border-emerald-300 text-xs font-bold hover:bg-emerald-100/60"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Checksums SHA-256</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadUrlAsBlob('/api/export/lote-6/aterrizar-lote-streetview-lab-sin-tar.mjs?download=1', 'aterrizar-lote-streetview-lab-sin-tar.mjs')}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800"
                  >
                    <Terminal className="w-4 h-4 text-amber-400" />
                    <span>Script Aterrizador (.mjs)</span>
                  </button>
                </div>
              </div>

              {/* Botones de descarga rápida de paquetes históricos */}
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => triggerDownloadB64(PR233_TAR_XZ_BASE64, 'lote-contracts-pr233.tar.xz')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 shadow-xs"
                >
                  <HardDriveDownload className="w-4 h-4 text-amber-400" />
                  <span>Descargar lote-contracts-pr233.tar.xz (7 KB)</span>
                </button>
                <button
                  onClick={() => triggerDownloadB64(BASE_CONSOLIDADA_TAR_XZ_BASE64, 'lote-base-consolidada.tar.xz')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-700 text-white text-xs font-bold hover:bg-stone-800 shadow-xs"
                >
                  <HardDriveDownload className="w-4 h-4 text-amber-300" />
                  <span>Descargar lote-base-consolidada.tar.xz (34 KB)</span>
                </button>
              </div>
            </div>

            {/* Visor y Copiador Directo de Archivos Sin Tar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Lista de Archivos */}
              <div className="space-y-1.5 md:col-span-1 max-h-[600px] overflow-y-auto pr-1">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2">
                  Seleccionar Archivo ({listaArchivosSinTar.length})
                </span>
                {listaArchivosSinTar.map((filePath) => {
                  const isSelected = archivoSinTarSeleccionado === filePath;
                  const filename = filePath.split('/').pop() || filePath;
                  const isLote6 = Boolean(lote6Sources[filePath]);
                  const isContract = filePath.includes('packages/contracts');
                  const isDoc = filePath.includes('docs/');

                  return (
                    <button
                      key={filePath}
                      onClick={() => setArchivoSinTarSeleccionado(filePath)}
                      className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between ${
                        isSelected
                          ? 'bg-amber-50/90 border-amber-400 text-amber-950 font-semibold shadow-2xs'
                          : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        {isDoc ? <FileText className="w-3.5 h-3.5 text-stone-500 shrink-0" /> : <FileCode className="w-3.5 h-3.5 text-amber-700 shrink-0" />}
                        <span className="truncate font-mono text-[11px]">{filename}</span>
                      </div>
                      <span className={`text-[10px] font-mono shrink-0 ml-1 ${isLote6 ? 'text-emerald-700 font-bold' : 'text-stone-400'}`}>
                        {isLote6 ? 'lote-6' : isContract ? 'contract' : isDoc ? 'doc' : 'code'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Visor de Código con Copiado Directo */}
              <div className="md:col-span-2 bg-stone-900 text-stone-100 rounded-xl p-5 shadow-xs font-mono text-xs flex flex-col justify-between border border-stone-800 space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-800">
                    <div className="flex items-center gap-2 truncate">
                      <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-stone-200 font-bold truncate text-[11px]">{archivoSinTarSeleccionado}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => copyText(contenidoActual, archivoSinTarSeleccionado)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-stone-800 text-stone-200 hover:bg-stone-700 text-xs font-sans font-semibold border border-stone-700"
                      >
                        {copiedFile === archivoSinTarSeleccionado ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedFile === archivoSinTarSeleccionado ? 'Copiado!' : 'Copiar Código'}</span>
                      </button>

                      <button
                        onClick={() => triggerDownloadText(contenidoActual, archivoSinTarSeleccionado.split('/').pop() || 'file.txt')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-amber-500 text-stone-950 hover:bg-amber-400 text-xs font-sans font-bold"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Descargar</span>
                      </button>
                    </div>
                  </div>

                  <pre className="max-h-[460px] overflow-auto p-4 rounded-lg bg-stone-950 text-stone-300 text-[11px] leading-relaxed border border-stone-800/80 font-mono">
                    {contenidoActual}
                  </pre>
                </div>

                <div className="pt-3 border-t border-stone-800 flex items-center justify-between text-stone-400 text-[11px]">
                  <span>{contenidoActual.split('\n').length} líneas · {new Blob([contenidoActual]).size} bytes</span>
                  <span className="text-emerald-400 font-bold">100% SIN TAR · Listo para aterrizar</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECCIÓN 2: CONTRACTS NCAP-R2 EXPLORADOR */}
        {activeMainSection === 'contracts' && (
          <div className="space-y-6">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500">
                <span className="text-emerald-700 font-bold">13 ARCHIVOS EN PACKAGES/CONTRACTS/SRC/</span>
                <span>·</span>
                <span>ADR-021 RATIFICADO (3 NODOS)</span>
                <span>·</span>
                <span className="text-amber-800 font-semibold">ESM & CJS COMPATIBLE</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">
                Explorador de Contracts NCAP-R2 & Validadores Zod
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed max-w-3xl">
                Los 7 módulos complementarios han sido verificados sin romper ninguna importación de <code>main</code>.
              </p>
            </div>
          </div>
        )}

        {/* SECCIÓN 3: CANVAS MAESTRO DE DISEÑO */}
        {activeMainSection === 'canvas' && (
          <CanvasMaestroDiseno
            onNavigateToNode={(nodoId) => {
              setActiveNodeId(nodoId);
              if (nodoId === 'nodo-valle-de-iglesia') setActiveMainSection('vig');
            }}
          />
        )}

        {/* SECCIÓN 4: STAGE VIG TEMÁTICO */}
        {activeMainSection === 'vig' && (
          <NodoValleDeIglesiaDashboard
            onNavigateToCapital={() => {
              setActiveNodeId('nodo-capital-san-juan');
              setActiveMainSection('capital');
            }}
          />
        )}

        {/* SECCIÓN 5: STAGE CAPITAL #215 */}
        {activeMainSection === 'capital' && <StageCapital215Dashboard />}

        {/* SECCIÓN 6: STAGE CAUCETE #137 */}
        {activeMainSection === 'caucete' && (
          <NodoCauceteStageDashboard
            onCambiarNodo={(nodoId) => {
              setActiveNodeId(nodoId);
              if (nodoId === 'nodo-valle-de-iglesia') setActiveMainSection('vig');
              else if (nodoId === 'nodo-capital-san-juan') setActiveMainSection('capital');
            }}
          />
        )}
      </main>

      {/* Pie de Página */}
      <footer className="bg-white border-t border-stone-200 mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-stone-800">DELocalSoy.AR</span>
            <span>·</span>
            <span>3 Nodos Federados Soberanos (ADR-021)</span>
            <span>·</span>
            <span>San Juan, Argentina</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>SRID=4326</span>
            <span>·</span>
            <span className="text-emerald-700 font-bold">WCAG 2.1 AA</span>
            <span>·</span>
            <span>Scope-Guard #134 OK</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
