import React, { useState } from 'react';
import { CanvasMaestroDiseno } from './components/canvas-maestro/CanvasMaestroDiseno';
import { NodoValleDeIglesiaDashboard } from './components/stage-vig/NodoValleDeIglesiaDashboard';
import { NodeTransitionNavigator } from './components/stage-vig/NodeTransitionNavigator';
import { StageCapital215Dashboard } from './components/stage-capital/StageCapital215Dashboard';
import { NodoCauceteStageDashboard } from './components/stage-caucete/NodoCauceteStageDashboard';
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
  Compass
} from 'lucide-react';

export default function App() {
  const [activeMainSection, setActiveMainSection] = useState<'caucete' | 'canvas' | 'vig' | 'capital' | 'contracts' | 'exports'>('caucete');
  const [activeNodeId, setActiveNodeId] = useState<string>('nodo-caucete-este');
  const [archivoSinTarSeleccionado, setArchivoSinTarSeleccionado] = useState<string>('docs/CAU_001_RECTOR_NODO_CAUCETE.md');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const mainSections = [
    { id: 'caucete', label: 'Stage Caucete #137', icon: Compass, badge: '8 Vistas K1-K8' },
    { id: 'capital', label: 'Stage Capital #215', icon: Store, badge: 'Comercios × Espacios' },
    { id: 'vig', label: 'Stage VIG Temático', icon: Mountain, badge: 'Vocabulario R1' },
    { id: 'canvas', label: 'Canvas Maestro de Diseño', icon: Layers, badge: '5 Pestañas' },
    { id: 'contracts', label: 'Contracts NCAP-R2', icon: FileCode, badge: '13 Archivos' },
    { id: 'exports', label: 'Archivos SIN TAR & Descargas', icon: Download, badge: 'Lote 0 + Lotes' },
  ] as const;

  const listaArchivosSinTar = Object.keys(RAW_SOURCES);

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

  const contenidoActual = RAW_SOURCES[archivoSinTarSeleccionado] || '';

  return (
    <div className="min-h-screen bg-stone-100/70 text-stone-900 flex flex-col">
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
          <nav className="flex items-center gap-1 overflow-x-auto py-2">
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
            if (nodoId === 'nodo-valle-de-iglesia') {
              setActiveMainSection('vig');
            } else if (nodoId === 'nodo-capital-san-juan') {
              setActiveMainSection('capital');
            } else if (nodoId === 'nodo-caucete-este') {
              setActiveMainSection('caucete');
            }
          }}
        />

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
                Copia o descarga directamente el código fuente y especificaciones de cualquiera de los {listaArchivosSinTar.length} archivos de los 4 lotes.
              </p>

              {/* Botones de descarga rápida de paquetes comprimidos */}
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => triggerDownloadB64(PR233_TAR_XZ_BASE64, 'lote-contracts-pr233.tar.xz')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 shadow-xs"
                >
                  <HardDriveDownload className="w-4 h-4 text-amber-400" />
                  <span>Descargar lote-contracts-pr233.tar.xz (7 KB)</span>
                </button>
                <button
                  onClick={() => triggerDownloadB64(BASE_CONSOLIDADA_TAR_XZ_BASE64, 'lote-base-consolidada.tar.xz')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold hover:bg-emerald-900 shadow-xs"
                >
                  <HardDriveDownload className="w-4 h-4 text-emerald-200" />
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
                      <span className="text-[10px] font-mono text-stone-400 shrink-0 ml-1">
                        {isContract ? 'contract' : isDoc ? 'doc' : 'code'}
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
