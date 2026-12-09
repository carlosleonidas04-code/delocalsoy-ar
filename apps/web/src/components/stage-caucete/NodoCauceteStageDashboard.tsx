import React, { useState } from 'react';
import {
  SUBNODOS_CAUCETE_R6,
  FUENTES_CAUCETE_ADR035,
  DIMENSIONES_VALORACION_PLAZA_HOSPITAL,
  REPORTES_CIUDADANOS_INICIALES,
  DATOS_DIFUNTA_CORREA,
  DATOS_PIE_DE_PALO_PROTEGIDO,
  DATOS_SALUD_CAUCETE,
  CAUTELAS_TERRITORIALES_CAUCETE,
  COLA_PRS_CANONICA,
  LOTE_0_CAUCETE_MANIFEST,
  HONEST_STATES_CANONICAL,
  HonestStateKey,
  SubnodoCaucete,
  ReporteCiudadanoCaucete,
  LINEAS_REDTULUM_CAUCETE,
  CATALOGO_CAPS_DETALLADO,
  CATALOGO_EDUCATIVO_CAUCETE,
  MATRIZ_PRODUCTIVA_CAUCETE,
  BADENES_CRITICOS_RN141,
  MEDIOS_LOCALES_CAUCETE
} from './cauceteData';
import {
  MapPin,
  Layers,
  Database,
  FileCheck2,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  Compass,
  Bus,
  Stethoscope,
  GraduationCap,
  Sparkles,
  Radio,
  Truck,
  HeartPulse,
  Search,
  ExternalLink,
  ChevronRight,
  Filter,
  Info,
  Calendar,
  CheckCircle,
  HelpCircle,
  Plus,
  Send,
  Eye,
  Lock,
  GitBranch,
  Download,
  Activity,
  Droplets,
  Building2,
  Wheat,
  Share2,
  Award
} from 'lucide-react';

interface Props {
  onCambiarNodo?: (nodoId: string) => void;
}

type TabKey = 'k1' | 'k2' | 'k3' | 'k4' | 'k5' | 'k6' | 'k7' | 'k8';

export const NodoCauceteStageDashboard: React.FC<Props> = ({ onCambiarNodo }) => {
  const [activeTab, setActiveTab] = useState<TabKey>('k1');
  const [selectedSubnodo, setSelectedSubnodo] = useState<SubnodoCaucete>(SUBNODOS_CAUCETE_R6[0]);
  
  // Capas v6 en K-1
  const [activeLayer, setActiveLayer] = useState<'hydrology' | 'seismic_context' | 'public_space' | 'accessibility' | 'sustainability'>('hydrology');

  // Filtro en K-2 Fuentes
  const [searchFuente, setSearchFuente] = useState('');
  const [filtroEstadoFuente, setFiltroEstadoFuente] = useState<string>('todos');

  // K-3 Ficha de Valoración interactiva
  const [dimensiones, setDimensiones] = useState(DIMENSIONES_VALORACION_PLAZA_HOSPITAL);
  const [cicloEstado, setCicloEstado] = useState<'testimonio' | 'corroborada' | 'descartada'>('testimonio');
  const [nuevoComentario, setNuevoComentario] = useState('');

  // K-4 Reportes Ciudadanos
  const [reportes, setReportes] = useState<ReporteCiudadanoCaucete[]>(REPORTES_CIUDADANOS_INICIALES);
  const [mostrarModalReporte, setMostrarModalReporte] = useState(false);
  const [nuevoReporteTitulo, setNuevoReporteTitulo] = useState('');
  const [nuevoReporteDesc, setNuevoReporteDesc] = useState('');
  const [nuevoReporteSubnodo, setNuevoReporteSubnodo] = useState(SUBNODOS_CAUCETE_R6[0].id);
  const [nuevoReporteCategoria, setNuevoReporteCategoria] = useState<ReporteCiudadanoCaucete['categoria']>('Vialidad');
  const [nuevoReporteJustif, setNuevoReporteJustif] = useState('');
  const [errorJustificacion, setErrorJustificacion] = useState('');

  // K-7 Simulador de Ingesta & Navegación
  const [simulandoIngesta, setSimulandoIngesta] = useState(false);
  const [mensajeIngesta, setMensajeIngesta] = useState<string | null>(null);
  const [subVistaK7, setSubVistaK7] = useState<'caps' | 'escuelas'>('caps');
  const [filtroNivelEducativo, setFiltroNivelEducativo] = useState<string>('todos');

  // Sub-vistas enriquecidas de K-1
  const [subVistaK1, setSubVistaK1] = useState<'subnodos' | 'redtulum' | 'matriz_productiva' | 'medios' | 'badenes'>('subnodos');

  // K-8 Manifiesto Lote 0
  const [copiadoManifest, setCopiadoManifest] = useState(false);

  // Helper para renderizar insignia de estado honesto ADR-034
  const renderHonestBadge = (key: HonestStateKey) => {
    const meta = HONEST_STATES_CANONICAL[key];
    return (
      <span
        style={{
          borderColor: meta.borderHex,
          color: meta.textHex,
          backgroundColor: meta.bgHex
        }}
        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-md border font-mono tracking-tight"
        title={meta.description}
      >
        <span aria-hidden="true">{meta.glyph}</span>
        <span>{meta.badgeLabel}</span>
      </span>
    );
  };

  // Manejar nuevo reporte ciudadano con validación obligatoria ADR-038 (justificación >= 10 chars)
  const handleCrearReporte = (e: React.FormEvent) => {
    e.preventDefault();
    if (nuevoReporteJustif.trim().length < 10) {
      setErrorJustificacion('La justificación pública es obligatoria y debe tener al menos 10 caracteres (ADR-038).');
      return;
    }
    setErrorJustificacion('');

    const subnodoObj = SUBNODOS_CAUCETE_R6.find(s => s.id === nuevoReporteSubnodo) || SUBNODOS_CAUCETE_R6[0];
    const nuevo: ReporteCiudadanoCaucete = {
      id: `REP-CAU-00${reportes.length + 1}`,
      titulo: nuevoReporteTitulo,
      subnodoId: subnodoObj.id,
      subnodoNombre: subnodoObj.nombre,
      categoria: nuevoReporteCategoria,
      descripcion: nuevoReporteDesc,
      fechaIso: new Date().toISOString(),
      estado: 'recibido',
      justificacionPublica: nuevoReporteJustif,
      estadoHonesto: 'community_validated'
    };

    setReportes([nuevo, ...reportes]);
    setMostrarModalReporte(false);
    setNuevoReporteTitulo('');
    setNuevoReporteDesc('');
    setNuevoReporteJustif('');
  };

  const fuentesFiltradas = FUENTES_CAUCETE_ADR035.filter(f => {
    const coincideTexto = f.titulo.toLowerCase().includes(searchFuente.toLowerCase()) ||
                          f.organismo.toLowerCase().includes(searchFuente.toLowerCase()) ||
                          f.referencia.toLowerCase().includes(searchFuente.toLowerCase());
    const coincideEstado = filtroEstadoFuente === 'todos' || f.estadoHonesto === filtroEstadoFuente;
    return coincideTexto && coincideEstado;
  });

  const promedioPuntaje = (dimensiones.reduce((acc, d) => acc + d.puntajeDemo, 0) / dimensiones.length).toFixed(1);

  return (
    <div className="space-y-6">
      {/* =========================================================================
          ENCABEZADO INSTITUCIONAL DEL NODO CAUCETE ESTE (70035)
          ========================================================================= */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-xs text-stone-500 font-mono">
              <span className="font-bold text-amber-800 uppercase tracking-wider">Nodo 3 de 3 (ADR-021)</span>
              <span>·</span>
              <span>Depto. INDEC 70035</span>
              <span>·</span>
              <span>Valle de Tulum Este</span>
              <span>·</span>
              <span className="text-emerald-700 font-semibold">44.047 hab (Censo 2022)</span>
            </div>
            <h1 className="text-2xl font-bold text-stone-900 tracking-tight flex items-center gap-3">
              Nodo Caucete Este — Gobernanza & Cartografía Territorial
            </h1>
            <p className="text-sm text-stone-600 mt-1 max-w-4xl">
              Portal del este sanjuanino, corredor bioceánico RN 141 y RN 20, vitivinicultura en Pie de Palo,
              oasis irrigado del Canal del Norte y Santuario de la Difunta Correa. Centro corregido en{' '}
              <span className="font-mono font-semibold text-stone-800">−31.651, −68.282</span>.
            </p>
          </div>

          {/* Resumen de Estados Epistémicos ADR-034 */}
          <div className="flex flex-wrap lg:flex-col items-end gap-1.5 shrink-0 bg-stone-50 border border-stone-200 p-3 rounded-xl text-xs font-mono">
            <div className="text-[11px] font-bold text-stone-500 uppercase">Paleta Canónica ADR-034</div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4ADE80]" /> ✓ Verificado
              </span>
              <span className="inline-flex items-center gap-1 text-blue-700 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-[#75AADB]" /> ◈ Comunitario
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F2A71B]" /> ◐ Pendiente
              </span>
              <span className="inline-flex items-center gap-1 text-amber-900 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFC72C]" /> ◇ Sintético
              </span>
            </div>
          </div>
        </div>

        {/* Cautelas de Gobernanza (§3 & §8) */}
        <div className="mt-4 pt-3 flex flex-wrap items-center gap-3 text-xs text-stone-600">
          <div className="flex items-center gap-1.5 font-semibold text-amber-900 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Cautelas Obligatorias:</span>
          </div>
          <span>Sarmiento ≠ Caucete (Olivum y Parque Solar son de Sarmiento)</span>
          <span>·</span>
          <span>Marca «CAUCETE» pertenece a La Rioja</span>
          <span>·</span>
          <span>Fiesta Nacional de la Uva y el Vino: 26ª edición suspendida en 2026</span>
          <span>·</span>
          <span>Petroglifos protegidos sin coordenadas (Ley 6.801)</span>
        </div>
      </div>

      {/* =========================================================================
          BARRA DE NAVEGACIÓN ENTRE VISTAS K-1 A K-8
          ========================================================================= */}
      <div className="bg-white border border-stone-200 rounded-xl p-2 shadow-xs">
        <div className="flex items-center gap-1 overflow-x-auto text-xs font-medium scrollbar-thin">
          {[
            { id: 'k1', label: 'K-1 · Mapa & 10 Subnodos', icon: MapPin },
            { id: 'k2', label: 'K-2 · 15 Fuentes & Pipeline', icon: Database },
            { id: 'k3', label: 'K-3 · Ficha Valoración 7D', icon: FileCheck2 },
            { id: 'k4', label: 'K-4 · Reportes Ciudadanos', icon: Send },
            { id: 'k5', label: 'K-5 · Difunta Correa', icon: Compass },
            { id: 'k6', label: 'K-6 · Petroglifos Pie de Palo', icon: Lock },
            { id: 'k7', label: 'K-7 · Salud REFES & Educación', icon: Stethoscope },
            { id: 'k8', label: 'K-8 · Gobernanza & Cola PRs', icon: GitBranch },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabKey)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg whitespace-nowrap transition-colors shrink-0 font-semibold ${
                  isSelected
                    ? 'bg-amber-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          VISTA K-1 · VISTA DEL NODO, 10 SUBNODOS PROVISORIOS & CAPAS V6
          ========================================================================= */}
      {activeTab === 'k1' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Mapa Vectorial Interactivo & Selector de Capas */}
            <div className="lg:col-span-8 bg-white border border-stone-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
                <div>
                  <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-700" />
                    Cartografía de los 10 Subnodos Georef / INDEC (R6 / PR #255)
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Todos los subnodos poseen asignación <span className="font-mono font-semibold">boundary_status: provisional</span> por directiva de la DH.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-lg text-xs font-mono">
                  <span className="text-stone-500">Centroide Corregido:</span>
                  <span className="font-bold text-stone-800">−31.651, −68.282</span>
                </div>
              </div>

              {/* Selector de Capas v6 */}
              <div className="flex items-center gap-2 overflow-x-auto text-xs pb-1">
                <span className="text-stone-400 font-mono uppercase text-[10px] shrink-0">Capas v6:</span>
                {[
                  { id: 'hydrology', label: 'Hidrología (Canal del Norte)', icon: Droplets },
                  { id: 'seismic_context', label: 'Contexto Sísmico 1977', icon: Activity },
                  { id: 'public_space', label: 'Espacio Público', icon: Building2 },
                  { id: 'accessibility', label: 'Accesibilidad (Ley 24.314)', icon: FileCheck2 },
                  { id: 'sustainability', label: 'Sustentabilidad & Agro', icon: Wheat },
                ].map(layer => {
                  const Icon = layer.icon;
                  const isActive = activeLayer === layer.id;
                  return (
                    <button
                      key={layer.id}
                      onClick={() => setActiveLayer(layer.id as any)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors shrink-0 whitespace-nowrap ${
                        isActive
                          ? 'bg-amber-100 text-amber-950 border border-amber-300'
                          : 'bg-stone-50 text-stone-600 border border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{layer.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Canvas Vectorial SVG del Territorio de Caucete */}
              <div className="relative bg-stone-900 rounded-xl p-4 overflow-hidden border border-stone-800">
                <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-xs border border-stone-700 rounded px-2.5 py-1 text-[11px] font-mono text-stone-300 z-10 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#4ADE80]" />
                  <span>SRID=4326 · Coordenadas WGS-84 · Proyección Este</span>
                </div>

                <svg viewBox="0 0 800 450" className="w-full h-80 select-none">
                  <defs>
                    <linearGradient id="cauceteOasis" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1E293B" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#0F172A" stopOpacity="0.9" />
                    </linearGradient>
                    <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeWidth="0.5" strokeOpacity="0.3" />
                    </pattern>
                  </defs>

                  {/* Grilla cartográfica de fondo */}
                  <rect width="800" height="450" fill="url(#gridPattern)" />

                  {/* Silueta aproximada del Departamento Caucete (polígono este de San Juan) */}
                  <path
                    d="M 60,80 L 220,40 L 420,30 L 760,110 L 780,260 L 680,390 L 380,410 L 140,380 L 50,240 Z"
                    fill="url(#cauceteOasis)"
                    stroke="#475569"
                    strokeWidth="1.5"
                    strokeDasharray="4,4"
                  />

                  {/* Cordón Sierra de Pie de Palo */}
                  <path
                    d="M 180,60 Q 240,140 230,220 T 260,320"
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="4"
                    strokeOpacity="0.4"
                    strokeLinecap="round"
                  />
                  <text x="245" y="100" fill="#F59E0B" fontSize="11" fontFamily="monospace" opacity="0.8">
                    Sierra de Pie de Palo
                  </text>

                  {/* Corredores Viales Estratégicos: RN 20 y RN 141 */}
                  {/* RN 20: Viene desde San Juan Capital por el oeste hacia Ciudad de Caucete */}
                  <path d="M 40,240 L 160,250 L 250,290" fill="none" stroke="#94A3B8" strokeWidth="2.5" />
                  <text x="60" y="232" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
                    RN 20 (Hacia Capital)
                  </text>

                  {/* RN 141: Sale de Caucete hacia Vallecito, Bermejo y La Rioja */}
                  <path d="M 160,250 L 320,230 L 520,210 L 720,180" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="6,3" />
                  <text x="330" y="220" fill="#FBBF24" fontSize="10" fontFamily="monospace">
                    RN 141 (Corredor Bioceánico hacia Chepes / La Rioja)
                  </text>

                  {/* Capa de Hidrología: Red Canal del Norte */}
                  {activeLayer === 'hydrology' && (
                    <g>
                      <path d="M 50,140 Q 120,180 160,250 T 210,340" fill="none" stroke="#38BDF8" strokeWidth="3" />
                      <text x="70" y="160" fill="#38BDF8" fontSize="11" fontFamily="monospace">
                        Canal del Norte (Río San Juan)
                      </text>
                      <circle cx="160" cy="250" r="14" fill="#38BDF8" fillOpacity="0.2" />
                    </g>
                  )}

                  {/* Capa de Contexto Sísmico: Memoria 1977 */}
                  {activeLayer === 'seismic_context' && (
                    <g>
                      <circle cx="160" cy="250" r="45" fill="#EF4444" fillOpacity="0.15" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3,3" />
                      <circle cx="160" cy="250" r="80" fill="#EF4444" fillOpacity="0.08" stroke="#EF4444" strokeWidth="1" strokeDasharray="5,5" />
                      <text x="175" y="225" fill="#F87171" fontSize="10" fontFamily="monospace">
                        Epicentro Histórico 23/11/1977 (Mw 7,4)
                      </text>
                    </g>
                  )}

                  {/* Render de los 10 Subnodos Provisorios Georef/INDEC */}
                  {SUBNODOS_CAUCETE_R6.map((subnodo) => {
                    // Mapeo proporcional de lat/lng a coordenadas SVG
                    // Lat: -31.46 (norte, y=80) a -31.74 (sur, y=360)
                    // Lng: -68.32 (oeste, x=100) a -67.36 (este, x=720)
                    const x = 100 + ((subnodo.lng - (-68.32)) / ((-67.36) - (-68.32))) * 620;
                    const y = 80 + ((subnodo.lat - (-31.46)) / ((-31.74) - (-31.46))) * 280;
                    const isSelected = selectedSubnodo.id === subnodo.id;

                    return (
                      <g
                        key={subnodo.id}
                        onClick={() => setSelectedSubnodo(subnodo)}
                        className="cursor-pointer group"
                      >
                        {isSelected && (
                          <circle cx={x} cy={y} r="18" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="2,2" />
                        )}
                        <circle
                          cx={x}
                          cy={y}
                          r={subnodo.tipo === 'district' ? 8 : subnodo.tipo === 'locality' ? 6 : 4.5}
                          fill={
                            subnodo.estadoHonesto === 'verified'
                              ? '#4ADE80'
                              : subnodo.estadoHonesto === 'community_validated'
                              ? '#75AADB'
                              : '#F2A71B'
                          }
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                          className="transition-transform group-hover:scale-125"
                        />
                        <text
                          x={x + 10}
                          y={y + 4}
                          fill={isSelected ? '#FBBF24' : '#E2E8F0'}
                          fontSize={subnodo.tipo === 'district' ? '12' : '10'}
                          fontWeight={isSelected || subnodo.tipo === 'district' ? 'bold' : 'normal'}
                          fontFamily="sans-serif"
                        >
                          {subnodo.nombre.split(' (')[0]}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="mt-2 flex items-center justify-between text-xs text-stone-400 font-mono">
                  <span>Presione un subnodo en el mapa para examinar su ficha de procedencia R6</span>
                  <span>Escala Departamental 1:150.000</span>
                </div>
              </div>

              {/* Patrón Dato → Interpretación → Sugerencia para la capa activa */}
              <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 text-xs space-y-2">
                <div className="font-bold text-stone-800 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                  <Info className="w-3.5 h-3.5 text-amber-700" />
                  <span>Patrón Canónico: Dato → Interpretación → Sugerencia ({activeLayer})</span>
                </div>
                {activeLayer === 'hydrology' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Dato Acreditado:</span>
                      Canal del Norte deriva del río San Juan y riega 14.000+ hectáreas en Caucete y 25 de Mayo.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Interpretación Técnica:</span>
                      Columna vertebral productiva amenazada por infiltración en tramos de tierra y crisis hídrica provincial.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Sugerencia Operativa:</span>
                      Priorizar impermeabilización en ramal El Rincón y tecnificación por goteo en viñedos.
                    </div>
                  </div>
                )}
                {activeLayer === 'seismic_context' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Dato Acreditado:</span>
                      Terremoto del 23/11/1977 (06:26, Mw 7,4, profundidad 17 km) en falla activa de Pie de Palo.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Interpretación Técnica (ADR-036):</span>
                      Memoria histórica de resiliencia estructural. Villa Cabecera reconstruida íntegramente bajo código antisísmico.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Sugerencia Operativa:</span>
                      Actualizar plan de contingencia comunitaria en escuelas y centros de salud sin estigmatizar el territorio.
                    </div>
                  </div>
                )}
                {activeLayer === 'public_space' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Dato Acreditado:</span>
                      Plaza Departamental Belgrano renovada en 2022; Plaza Barrio Área 2 con solados deteriorados frente al hospital.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Interpretación Técnica:</span>
                      Desbalance espacial entre el microcentro cívico y las plazas de barrios populares de la periferia este.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Sugerencia Operativa:</span>
                      Vincular la refuncionalización de la Plaza Área 2 con el circuito de acceso al Hospital Dr. César Aguilar.
                    </div>
                  </div>
                )}
                {activeLayer === 'accessibility' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Dato Acreditado:</span>
                      Ausencia de vados normalizados en esquinas del Barrio Área 2 e ingreso a paradas de Línea 340.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Interpretación Técnica:</span>
                      Incumplimiento de la Ley 24.314 en circuitos peatonales de derivación hospitalaria.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Sugerencia Operativa:</span>
                      Ejecución de plan barrial de rampas con pendiente reglamentaria menor al 6% y bandas táctiles.
                    </div>
                  </div>
                )}
                {activeLayer === 'sustainability' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Dato Acreditado:</span>
                      AER INTA Caucete certifica expansión de olivos y ~6.500 ha de pistacho en la provincia.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Interpretación Técnica:</span>
                      Reconversión hacia cultivos de bajo consumo relativo y alta tolerancia a la salinidad de suelos del este.
                    </div>
                    <div className="p-2.5 bg-white rounded border border-stone-200">
                      <span className="font-bold text-stone-700 block mb-1">Sugerencia Operativa:</span>
                      Apoyar a pequeños productores en la transición agroecológica y manejo integrado de plagas.
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Inspector Lateral del Subnodo Seleccionado */}
            <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <span className="text-[10px] font-mono uppercase text-stone-400">Ficha Nodal R6</span>
                  {renderHonestBadge(selectedSubnodo.estadoHonesto)}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-stone-900 leading-snug">{selectedSubnodo.nombre}</h3>
                  <div className="text-xs text-stone-500 font-mono mt-0.5">
                    ID: {selectedSubnodo.id} · Cód. INDEC: {selectedSubnodo.codigoIndec}
                  </div>
                </div>

                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Jerarquía Censal:</span>
                    <span className="font-mono font-bold text-stone-800 uppercase">{selectedSubnodo.tipo}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Población Aprox.:</span>
                    <span className="font-mono font-bold text-stone-800">{selectedSubnodo.poblacionEstimada.toLocaleString()} hab.</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Estado de Límite:</span>
                    <span className="font-mono text-amber-800 font-semibold">{selectedSubnodo.boundaryStatus} (DH)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Coordenadas:</span>
                    <span className="font-mono text-stone-700">{selectedSubnodo.lat.toFixed(4)}, {selectedSubnodo.lng.toFixed(4)}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-stone-800 block mb-0.5">Vocación Territorial:</span>
                    <p className="text-stone-600 leading-relaxed bg-stone-50 p-2.5 rounded-lg border border-stone-200">
                      {selectedSubnodo.vocacion}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-stone-800 block mb-0.5">Conectividad & Accesos:</span>
                    <p className="text-stone-600 bg-stone-50 p-2.5 rounded-lg border border-stone-200">
                      {selectedSubnodo.conectividad}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 text-[11px] text-stone-500 space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-stone-600">
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Procedencia: {selectedSubnodo.fuenteProcedencia}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Selector de Sub-Vistas Enriquecidas de K-1 */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
              <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
                {[
                  { id: 'subnodos', label: '10 Subnodos Censales INDEC', icon: MapPin },
                  { id: 'redtulum', label: 'RedTulum (8 Líneas & Conectividad)', icon: Bus },
                  { id: 'matriz_productiva', label: 'Matriz Productiva & Proximidad', icon: Wheat },
                  { id: 'medios', label: 'Medios Locales de Difusión', icon: Radio },
                  { id: 'badenes', label: 'Badenes Críticos RN 141', icon: Truck },
                ].map((v) => {
                  const Icon = v.icon;
                  const isAct = subVistaK1 === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setSubVistaK1(v.id as any)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors shrink-0 whitespace-nowrap text-xs ${
                        isAct
                          ? 'bg-amber-900 text-white shadow-2xs'
                          : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] font-mono text-stone-400">Nutrición Exhaustiva NODO-CAU</span>
            </div>

            {/* Sub-vista A: 10 Subnodos INDEC */}
            {subVistaK1 === 'subnodos' && (
              <div className="space-y-3">
                <div className="text-xs text-stone-500 flex items-center justify-between">
                  <span>Seleccione un subnodo para cargar su ficha territorial:</span>
                  <span className="font-mono text-[11px] text-amber-800 font-bold">10 Subnodos Georef/INDEC</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
                  {SUBNODOS_CAUCETE_R6.map((s) => {
                    const isSelected = selectedSubnodo.id === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => setSelectedSubnodo(s)}
                        className={`p-2.5 rounded-lg border text-left transition-all ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 shadow-xs ring-1 ring-amber-400'
                            : 'bg-stone-50/50 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10px] text-stone-400">{s.codigoIndec}</span>
                          {renderHonestBadge(s.estadoHonesto)}
                        </div>
                        <div className="font-bold text-stone-900 truncate">{s.nombre}</div>
                        <div className="text-[11px] text-stone-500 truncate mt-0.5">{s.tipo}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sub-vista B: RedTulum (R-C6) */}
            {subVistaK1 === 'redtulum' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-stone-600">
                  <span className="font-bold">Mapeo Operativo de RedTulum en Caucete (Línea 3 Troncal + Ramales 340-346)</span>
                  <span className="font-mono text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Pendiente de Entrega de Especificación GTFS Oficial
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {LINEAS_REDTULUM_CAUCETE.map((linea) => (
                    <div key={linea.codigo} className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs bg-amber-900 text-white px-2 py-0.5 rounded">
                            {linea.codigo}
                          </span>
                          <span className="font-bold text-stone-900">{linea.nombre}</span>
                        </div>
                        {renderHonestBadge(linea.estadoHonesto)}
                      </div>
                      <div className="text-[11px] text-stone-500 font-mono">
                        {linea.cabeceras} · {linea.longitudKm} km · Frecuencia: ~{linea.frecuenciaMediaMin} min
                      </div>
                      <p className="text-stone-600 text-[11px] leading-relaxed">
                        {linea.rolTerritorial}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {linea.paradasClave.map((p, idx) => (
                          <span key={idx} className="font-mono text-[10px] bg-white border border-stone-200 px-1.5 py-0.5 rounded text-stone-600">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-vista C: Matriz Agroindustrial & Cautelas (R-C4) */}
            {subVistaK1 === 'matriz_productiva' && (
              <div className="space-y-3">
                <div className="text-xs text-stone-600 flex items-center justify-between">
                  <span className="font-bold">Activos Agroindustriales, Vitivinícolas y Comercio Popular</span>
                  <span className="font-mono text-[11px] text-emerald-700 font-semibold">Fuente: AER INTA Caucete & Municipio</span>
                </div>
                <div className="space-y-2.5 text-xs">
                  {MATRIZ_PRODUCTIVA_CAUCETE.map((act, idx) => (
                    <div key={idx} className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] uppercase font-bold text-amber-800 bg-amber-100/60 px-2 py-0.5 rounded">
                            {act.rubro}
                          </span>
                          <span className="font-bold text-stone-900 text-sm">{act.denominacion}</span>
                        </div>
                        {renderHonestBadge(act.estadoHonesto)}
                      </div>
                      <div className="text-[11px] text-stone-500 font-mono">Ubicación: {act.ubicacion}</div>
                      <p className="text-stone-700 text-xs leading-relaxed">{act.datosAcreditados}</p>
                      {act.cautelaGobernanza && (
                        <div className="p-2 bg-amber-50 rounded border border-amber-200 text-amber-950 font-mono text-[11px] flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>{act.cautelaGobernanza}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-vista D: Medios Locales de Difusión (R-C7) */}
            {subVistaK1 === 'medios' && (
              <div className="space-y-3">
                <div className="text-xs text-stone-600 flex items-center justify-between">
                  <span className="font-bold">Canales Comunitarios de Información & Radiodifusión</span>
                  <span className="font-mono text-[11px] text-stone-500">Resguardo Anti-PII (ADR-027)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {MEDIOS_LOCALES_CAUCETE.map((med, idx) => (
                    <div key={idx} className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-amber-800 text-xs bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {med.frecuencia}
                        </span>
                        <span className="text-[10px] font-mono text-stone-400">{med.subnodo}</span>
                      </div>
                      <div className="font-bold text-stone-900 text-sm">{med.denominacion}</div>
                      <div className="text-[11px] text-stone-500 font-medium">{med.perfil}</div>
                      <p className="text-stone-600 text-[11px] leading-relaxed bg-white p-2.5 rounded border border-stone-200">
                        {med.rolSocial}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-vista E: Badenes Críticos de la RN 141 (R-C8) */}
            {subVistaK1 === 'badenes' && (
              <div className="space-y-3">
                <div className="text-xs text-stone-600 flex items-center justify-between">
                  <span className="font-bold">Relevo Vial de Badenes Aluvionales en RN 141 (Caucete ↔ Vallecito ↔ Bermejo)</span>
                  <span className="font-mono text-[11px] text-amber-800 font-bold">Vialidad Nacional & Defensa Civil</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {BADENES_CRITICOS_RN141.map((bad) => (
                    <div key={bad.id} className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900 text-sm">{bad.nombre}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                          bad.nivelRiesgoEstival === 'Extremo'
                            ? 'bg-red-100 text-red-800 border border-red-300'
                            : bad.nivelRiesgoEstival === 'Alto'
                            ? 'bg-orange-100 text-orange-800 border border-orange-300'
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}>
                          Riesgo: {bad.nivelRiesgoEstival}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-500 font-mono">
                        km {bad.kmRuta} · Cuenca: {bad.cuencaBajada}
                      </div>
                      <div className="p-2.5 bg-white rounded border border-stone-200 text-stone-700 leading-relaxed text-[11px]">
                        <span className="font-bold text-stone-900 block mb-0.5">Protocolo Operativo:</span>
                        {bad.protocoloVial}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          VISTA K-2 · SERVICIO INFORMATIVO & CATÁLOGO DE 15 FUENTES ADR-035
          ========================================================================= */}
      {activeTab === 'k2' && (
        <div className="space-y-6">
          {/* Visualizador del Pipeline de Ingestas (Estado Honesto: 0 Ingestas Materializadas) */}
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Database className="w-4 h-4 text-amber-700" />
                  Pipeline Canónico de Ingestas Territoriales (R5 / ADR-035)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Trazabilidad de cuatro fases obligatorias: ninguna ingesta llega a la UI pública sin pasar por la validación territorial.
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg text-xs font-mono text-amber-900 font-semibold">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Estado Real: 0 ingestas materializadas</span>
              </div>
            </div>

            {/* Fases del Pipeline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                { paso: 'Fase 1', nombre: 'Recibido', count: 0, desc: 'Payload crudo ingresado vía API o formulario cívico', estado: 'pending' },
                { paso: 'Fase 2', nombre: 'Validado Técnicamente', count: 0, desc: 'Esquema Zod verificado y sanitización anti-XSS/PII', estado: 'pending' },
                { paso: 'Fase 3', nombre: 'Validado Territorialmente', count: 0, desc: 'Ratificación por asamblea barrial o equipo local', estado: 'pending' },
                { paso: 'Fase 4', nombre: 'Publicado Oficial', count: 0, desc: 'Materializado en capas vectoriales de la plataforma', estado: 'verified' },
              ].map((p, idx) => (
                <div key={idx} className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-stone-400 uppercase">{p.paso}</span>
                    <span className="font-bold px-2 py-0.5 bg-white border border-stone-200 rounded text-stone-700">
                      {p.count} registros
                    </span>
                  </div>
                  <div className="font-bold text-stone-900 text-sm">{p.nombre}</div>
                  <p className="text-stone-500 text-[11px] leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>

            {/* Aviso Epistémico de Vacío Honesto */}
            <div className="p-4 bg-amber-50/70 rounded-xl border border-amber-200 text-xs text-amber-950 flex items-start gap-3">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Principio Epistémico R1 («unknown, sin fuente» es la respuesta correcta):</span>
                <p className="mt-0.5 text-stone-700">
                  Actualmente el nodo cuenta con 15 fuentes documentadas y homologadas pero con <strong>0 ingestas materializadas</strong> en base de datos.
                  El vacío honesto ES el diseño correcto: la plataforma rehúsa generar registros ficticios para simular actividad.
                </p>
              </div>
            </div>
          </div>

          {/* Catálogo de 15 Fuentes de Caucete */}
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-stone-900">Catálogo de 15 Fuentes Publicadas (ADR-035)</h3>
                <p className="text-xs text-stone-500">Cada fuente declara procedencia estricta: organismo emisor, referencia oficial y rol epistémico.</p>
              </div>

              {/* Filtros */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-stone-400" />
                  <input
                    type="text"
                    value={searchFuente}
                    onChange={(e) => setSearchFuente(e.target.value)}
                    placeholder="Buscar organismo o tema..."
                    className="pl-8 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <select
                  value={filtroEstadoFuente}
                  onChange={(e) => setFiltroEstadoFuente(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg text-stone-800 font-medium"
                >
                  <option value="todos">Todos los Estados</option>
                  <option value="verified">✓ Verificado</option>
                  <option value="community_validated">◈ Comunitario</option>
                  <option value="pending">◐ Pendiente</option>
                </select>
              </div>
            </div>

            {/* Tabla de Fuentes */}
            <div className="overflow-x-auto border border-stone-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 font-mono text-[11px] text-stone-500 uppercase">
                  <tr>
                    <th className="p-3">ID / Título</th>
                    <th className="p-3">Organismo & Referencia</th>
                    <th className="p-3">Alcance Territorial</th>
                    <th className="p-3">Estado Honesto</th>
                    <th className="p-3 text-right">Ingestas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {fuentesFiltradas.map((f) => (
                    <tr key={f.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="p-3 font-semibold text-stone-900 max-w-xs">
                        <div className="truncate">{f.titulo}</div>
                        <div className="text-[10px] text-stone-400 font-mono">{f.id}</div>
                      </td>
                      <td className="p-3 text-stone-600">
                        <div className="font-medium text-stone-800">{f.organismo}</div>
                        <div className="text-[11px] text-stone-500 truncate max-w-xs">{f.referencia}</div>
                      </td>
                      <td className="p-3 text-stone-600 max-w-xs leading-relaxed">
                        {f.alcance}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        {renderHonestBadge(f.estadoHonesto)}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-stone-600">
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

      {/* =========================================================================
          VISTA K-3 · FICHA DE VALORACIÓN BARRIAL DE 7 DIMENSIONES
          ========================================================================= */}
      {activeTab === 'k3' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-stone-100 text-stone-700 rounded">
                    Ficha Semilla: seed-f-cau-204
                  </span>
                  {renderHonestBadge('community_validated')}
                </div>
                <h2 className="text-xl font-bold text-stone-900 tracking-tight">
                  Ficha de Valoración Barrial: Plaza Barrio Área 2 (frente al Hospital Dr. César Aguilar)
                </h2>
                <p className="text-xs text-stone-500 mt-1 max-w-3xl">
                  Evaluación multicriterio en 7 dimensiones espaciales conforme al estándar de accesibilidad de la Ley Nacional 24.314.
                  Caso testigo con proyecto municipal de refuncionalización anunciado en 2026.
                </p>
              </div>

              {/* Ciclo de Vida: testimonio -> corroborada | descartada */}
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs font-mono space-y-1.5 shrink-0">
                <span className="text-[10px] uppercase text-stone-400 font-bold block">Ciclo de Vida de la Ficha</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCicloEstado('testimonio')}
                    className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                      cicloEstado === 'testimonio'
                        ? 'bg-amber-600 text-white'
                        : 'bg-white border border-stone-300 text-stone-600'
                    }`}
                  >
                    Testimonio Vecinal
                  </button>
                  <span>→</span>
                  <button
                    onClick={() => setCicloEstado('corroborada')}
                    className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                      cicloEstado === 'corroborada'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-stone-300 text-stone-600'
                    }`}
                  >
                    Corroborada
                  </button>
                  <span>|</span>
                  <button
                    onClick={() => setCicloEstado('descartada')}
                    className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                      cicloEstado === 'descartada'
                        ? 'bg-red-600 text-white'
                        : 'bg-white border border-stone-300 text-stone-600'
                    }`}
                  >
                    Descartada
                  </button>
                </div>
              </div>
            </div>

            {/* Scoreboard Epistémico Promedio */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs">
              <div className="p-3 bg-white rounded-lg border border-stone-200">
                <span className="text-stone-400 font-mono uppercase text-[10px] block mb-1">Índice Promedio 7D</span>
                <div className="text-2xl font-bold font-mono text-stone-900">{promedioPuntaje} / 5.0</div>
                <span className="text-[11px] text-amber-700 font-medium">Condición Crítica / Reparación</span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-stone-200">
                <span className="text-stone-400 font-mono uppercase text-[10px] block mb-1">Dimensión Más Vulnerable</span>
                <div className="text-sm font-bold text-red-700">Veredas & Rampas (1/5)</div>
                <span className="text-[11px] text-stone-500">Inaccesible sillas de ruedas</span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-stone-200">
                <span className="text-stone-400 font-mono uppercase text-[10px] block mb-1">Dimensión Fuerte</span>
                <div className="text-sm font-bold text-emerald-700">Arbolado & Sombra (3/5)</div>
                <span className="text-[11px] text-stone-500">Plátanos añosos sanos</span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-stone-200">
                <span className="text-stone-400 font-mono uppercase text-[10px] block mb-1">Impacto Sanitario</span>
                <div className="text-sm font-bold text-stone-900">Hospital Dr. César Aguilar</div>
                <span className="text-[11px] text-stone-500">Frente a la guardia médica</span>
              </div>
            </div>

            {/* Detalle de las 7 Dimensiones */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-stone-900 font-mono uppercase tracking-wide">
                Evaluación Desglosada por Dimensión
              </h3>
              <div className="space-y-3">
                {dimensiones.map((dim) => (
                  <div key={dim.id} className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-2 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm text-stone-900">{dim.nombre}</span>
                        <span className="text-stone-500 ml-2 font-mono text-[11px]">({dim.criterioLey})</span>
                      </div>
                      <div className="flex items-center gap-1 font-mono">
                        <span className="text-stone-500">Puntaje:</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => {
                              const updated = dimensiones.map(d => d.id === dim.id ? { ...d, puntajeDemo: star } : d);
                              setDimensiones(updated);
                            }}
                            className={`w-6 h-6 rounded flex items-center justify-center font-bold text-xs transition-colors ${
                              dim.puntajeDemo >= star
                                ? 'bg-amber-800 text-white'
                                : 'bg-stone-200 text-stone-500 hover:bg-stone-300'
                            }`}
                          >
                            {star}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-stone-600">
                      <div>
                        <span className="font-semibold text-stone-800 block">Diagnóstico de Campo:</span>
                        {dim.descripcion}
                      </div>
                      <div className="bg-white p-2.5 rounded border border-stone-200">
                        <span className="font-semibold text-amber-900 block">Recomendación Prioritaria:</span>
                        {dim.recomendacion}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Aporte Comunitario / Testimonial */}
            <div className="p-4 bg-stone-100 rounded-xl border border-stone-200 space-y-3 text-xs">
              <span className="font-bold text-stone-900 block">Agregar Testimonio Comunitario sobre la Plaza</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={nuevoComentario}
                  onChange={(e) => setNuevoComentario(e.target.value)}
                  placeholder="Escriba un testimonio u observación sobre el estado de la plaza..."
                  className="flex-1 bg-white border border-stone-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                />
                <button
                  onClick={() => {
                    if (nuevoComentario.trim()) {
                      alert(`Testimonio registrado bajo estado honesto ◈ comunitario: "${nuevoComentario}"`);
                      setNuevoComentario('');
                    }
                  }}
                  className="px-4 py-2 bg-stone-900 text-white rounded-lg font-semibold hover:bg-stone-800 transition-colors"
                >
                  Registrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VISTA K-4 · REPORTES CIUDADANOS (CORE-005 / ADR-038 / ADR-039)
          ========================================================================= */}
      {activeTab === 'k4' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Send className="w-4 h-4 text-amber-700" />
                  Módulo de Reportes Ciudadanos (CORE-005)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Historial público con justificación obligatoria (ADR-038) y detección de duplicados como sugerencia asistiva (ADR-039).
                </p>
              </div>

              <button
                onClick={() => setMostrarModalReporte(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-900 text-white rounded-lg text-xs font-semibold hover:bg-amber-800 transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo Reporte Ciudadano</span>
              </button>
            </div>

            {/* Aviso ADR-039: Duplicados como Sugerencia Visual */}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Regla ADR-039 (Anti-Bloqueo Algorítmico):</span>
                <span>
                  {' '}Los reportes con coincidencias geográficas o temáticas NO son rechazados automáticamente; se asocian visualmente
                  como sugerencias asistivas en el historial de moderación para preservar la voz vecinal.
                </span>
              </div>
            </div>

            {/* Listado de Reportes */}
            <div className="space-y-3">
              {reportes.map((rep) => (
                <div key={rep.id} className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-2 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-stone-800 text-[11px] px-2 py-0.5 bg-white border border-stone-200 rounded">
                        {rep.id}
                      </span>
                      <span className="font-bold text-stone-900 text-sm">{rep.titulo}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {rep.estado === 'sugerencia_duplicada' && (
                        <span className="font-mono text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold">
                          ADR-039: Sugerencia Duplicada
                        </span>
                      )}
                      {renderHonestBadge(rep.estadoHonesto)}
                    </div>
                  </div>

                  <p className="text-stone-600 leading-relaxed">{rep.descripcion}</p>

                  <div className="p-2.5 bg-white rounded-lg border border-stone-200 text-stone-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-stone-900 font-mono text-[11px]">Justificación Pública (ADR-038):</span>
                      <span className="ml-1 text-stone-600">{rep.justificacionPublica}</span>
                    </div>
                    <div className="text-[11px] text-stone-400 font-mono shrink-0">
                      {new Date(rep.fechaIso).toLocaleDateString()} · Subnodo: {rep.subnodoNombre}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Modal / Formulario de Nuevo Reporte */}
          {mostrarModalReporte && (
            <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white border border-stone-200 rounded-2xl p-6 max-w-xl w-full shadow-xl space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <h3 className="font-bold text-stone-900 text-sm">Nuevo Reporte Territorial (CORE-005)</h3>
                  <button onClick={() => setMostrarModalReporte(false)} className="text-stone-400 hover:text-stone-700 font-mono">
                    ✕
                  </button>
                </div>

                <form onSubmit={handleCrearReporte} className="space-y-3">
                  <div>
                    <label className="font-semibold text-stone-800 block mb-1">Título de la Incidencia</label>
                    <input
                      type="text"
                      required
                      value={nuevoReporteTitulo}
                      onChange={(e) => setNuevoReporteTitulo(e.target.value)}
                      placeholder="Ej: Bache en acceso a Villa Colón..."
                      className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2 text-stone-800 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-stone-800 block mb-1">Subnodo Afectado</label>
                      <select
                        value={nuevoReporteSubnodo}
                        onChange={(e) => setNuevoReporteSubnodo(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2 text-stone-800"
                      >
                        {SUBNODOS_CAUCETE_R6.map(s => (
                          <option key={s.id} value={s.id}>{s.nombre}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold text-stone-800 block mb-1">Categoría</label>
                      <select
                        value={nuevoReporteCategoria}
                        onChange={(e) => setNuevoReporteCategoria(e.target.value as any)}
                        className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2 text-stone-800"
                      >
                        <option value="Vialidad">Vialidad</option>
                        <option value="Alumbrado">Alumbrado</option>
                        <option value="Accesibilidad">Accesibilidad</option>
                        <option value="Hídrico / Pluvial">Hídrico / Pluvial</option>
                        <option value="Espacio Público">Espacio Público</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-stone-800 block mb-1">Descripción Fáctica</label>
                    <textarea
                      required
                      rows={3}
                      value={nuevoReporteDesc}
                      onChange={(e) => setNuevoReporteDesc(e.target.value)}
                      placeholder="Describa el hecho sin consignar datos personales particulares (anti-PII ADR-027)..."
                      className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2 text-stone-800 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-stone-800 block mb-1">
                      Justificación Pública Obligatoria (ADR-038 · Mínimo 10 caracteres)
                    </label>
                    <input
                      type="text"
                      required
                      value={nuevoReporteJustif}
                      onChange={(e) => setNuevoReporteJustif(e.target.value)}
                      placeholder="Motivo de interés comunitario y verificación territorial..."
                      className="w-full bg-stone-50 border border-stone-300 rounded-lg p-2 text-stone-800 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                    />
                    {errorJustificacion && (
                      <p className="text-red-600 mt-1 font-mono text-[11px]">{errorJustificacion}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setMostrarModalReporte(false)}
                      className="px-4 py-2 border border-stone-300 rounded-lg font-medium text-stone-700 hover:bg-stone-100"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-amber-900 text-white rounded-lg font-semibold hover:bg-amber-800 transition-colors"
                    >
                      Enviar Reporte
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          VISTA K-5 · SANTUARIO DIFUNTA CORREA / VALLECITO
          ========================================================================= */}
      {activeTab === 'k5' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-stone-100 text-stone-700 rounded">
                    Paraje Vallecito · RN 141 (km 64)
                  </span>
                  {renderHonestBadge('verified')}
                </div>
                <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
                  {DATOS_DIFUNTA_CORREA.santuario}
                </h2>
                <p className="text-sm text-stone-600 mt-1 max-w-3xl">
                  Epicentro de fe popular y turismo religioso nacional (+1.000.000 a 1.500.000 peregrinos/año).
                  Puesta en valor mediante el Master Plan provincial inaugurado el 21/03/2026.
                </p>
              </div>

              <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-xs font-mono space-y-1 shrink-0">
                <span className="text-[10px] text-stone-400 uppercase font-bold block">Afluencia Documentada</span>
                <div className="text-lg font-bold text-amber-900">
                  {DATOS_DIFUNTA_CORREA.peregrinosEstimadosAnualMin.toLocaleString()} a {DATOS_DIFUNTA_CORREA.peregrinosEstimadosAnualMax.toLocaleString()}
                </div>
                <div className="text-[11px] text-stone-500">Peregrinos anuales (Fuentes Min. Turismo SJ)</div>
              </div>
            </div>

            {/* Obras del Master Plan Etapa 1 */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-stone-900 font-mono uppercase tracking-wide flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Obras Ejecutadas — Master Plan Etapa 1 (Inaugurada 21/03/2026)</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {DATOS_DIFUNTA_CORREA.obrasEjecutadas.map((obra, idx) => (
                  <div key={idx} className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-[11px]">
                      {idx + 1}
                    </span>
                    <span className="text-stone-700 leading-relaxed font-medium">{obra}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Servicios e Infraestructura al Peregrino */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-stone-900 font-mono uppercase tracking-wide">
                Servicios Operativos Permanentes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {DATOS_DIFUNTA_CORREA.serviciosAlPeregrino.map((serv, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-xl border border-stone-200 shadow-2xs space-y-1">
                    <div className="w-2 h-2 rounded-full bg-[#4ADE80]" />
                    <span className="text-stone-800 font-medium leading-snug block">{serv}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Calendario de Picos de Peregrinación & Fe Popular */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-stone-900 font-mono uppercase tracking-wide flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-700" />
                <span>Calendario de Picos Anuales de Peregrinación (R-C3)</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
                  <span className="font-mono text-[10px] uppercase font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                    Marzo / Abril
                  </span>
                  <div className="font-bold text-stone-900 text-sm">Semana Santa en Vallecito</div>
                  <div className="text-stone-500 font-mono text-[11px]">~250.000 a 300.000 personas en 4 días</div>
                  <p className="text-stone-600 leading-relaxed text-[11px] pt-1">
                    Mayor concentración anual con caminatas multitudinarias desde Caucete y San Juan Capital a lo largo de la banquina de RN 141.
                  </p>
                </div>

                <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
                  <span className="font-mono text-[10px] uppercase font-bold text-blue-800 bg-blue-100/70 px-2 py-0.5 rounded">
                    Mes de Abril
                  </span>
                  <div className="font-bold text-stone-900 text-sm">Cabalgata de la Fe a la Difunta Correa</div>
                  <div className="text-stone-500 font-mono text-[11px]">~5.000 jinetes y 40.000 asistentes</div>
                  <p className="text-stone-600 leading-relaxed text-[11px] pt-1">
                    Organizada por la Federación Gaucha Sanjuanina y el Gobierno de San Juan. Noche de vigilia tradicional en Caucete Cabecera.
                  </p>
                </div>

                <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
                  <span className="font-mono text-[10px] uppercase font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
                    Mes de Noviembre
                  </span>
                  <div className="font-bold text-stone-900 text-sm">Fiesta Nacional del Camionero</div>
                  <div className="text-stone-500 font-mono text-[11px]">Caravanas de transporte federal</div>
                  <p className="text-stone-600 leading-relaxed text-[11px] pt-1">
                    Bautismo de unidades de transporte de carga y homenaje de choferes de todo el Cono Sur a su patrona informal de las rutas.
                  </p>
                </div>
              </div>
            </div>

            {/* Badenes y Alerta de Resiliencia Hídrica en RN 141 (ADR-036) */}
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900">Alerta de Seguridad Hídrica Vial (RN 141):</span>
                  <p className="mt-1 leading-relaxed text-stone-700">{DATOS_DIFUNTA_CORREA.alertaHidrica}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {BADENES_CRITICOS_RN141.slice(0, 2).map((bad) => (
                  <div key={bad.id} className="p-2.5 bg-white rounded border border-amber-200 text-[11px] space-y-0.5">
                    <div className="font-bold text-stone-900 flex items-center justify-between">
                      <span>{bad.nombre}</span>
                      <span className="font-mono text-amber-800 font-semibold">km {bad.kmRuta}</span>
                    </div>
                    <p className="text-stone-600">{bad.protocoloVial}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VISTA K-6 · PETROGLIFOS DEL PIE DE PALO (MODO PROTEGIDO / LEY 6.801)
          ========================================================================= */}
      {activeTab === 'k6' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-red-600" />
                    <span>Modo Protegido sin Geometría (ADR-036)</span>
                  </span>
                  {renderHonestBadge('verified')}
                </div>
                <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
                  {DATOS_PIE_DE_PALO_PROTEGIDO.denominacion}
                </h2>
                <p className="text-sm text-stone-600 mt-1 max-w-3xl">
                  Sitios arqueológicos Baño del Indio y El Quemado en los faldeos de la Sierra de Pie de Palo.
                  Protegidos contra el expolio y daño patrimonial por la legislación provincial y nacional.
                </p>
              </div>

              <div className="p-3.5 bg-red-50/70 border border-red-200 rounded-xl text-xs font-mono space-y-1 shrink-0 text-red-950">
                <span className="font-bold uppercase text-[10px] text-red-700 block">Nivel de Sensibilidad</span>
                <div className="font-bold text-sm">{DATOS_PIE_DE_PALO_PROTEGIDO.estadoSensibilidad}</div>
                <div className="text-[11px] text-red-800">Coordenadas WGS-84 Ocultas</div>
              </div>
            </div>

            {/* Fundamentación del Resguardo */}
            <div className="p-4 bg-stone-900 text-stone-200 rounded-xl space-y-2 text-xs font-mono border border-stone-800">
              <div className="text-amber-400 font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>Protocolo Ético de Cartografía Sensible (ADR-036 / Ley Provincial 6.801)</span>
              </div>
              <p className="leading-relaxed text-stone-300">
                {DATOS_PIE_DE_PALO_PROTEGIDO.motivoResguardoGeometria}
              </p>
            </div>

            {/* Sitios Documentados y Marco Normativo */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <span className="font-bold text-stone-900 font-mono uppercase text-[11px] block">
                  Sitios Arqueológicos Documentados
                </span>
                <ul className="space-y-2 text-stone-700">
                  {DATOS_PIE_DE_PALO_PROTEGIDO.sitiosPrincipales.map((sitio, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded border border-stone-200">
                      <span className="w-4 h-4 rounded-full bg-stone-200 text-stone-700 font-mono text-[10px] flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{sitio}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-3">
                <span className="font-bold text-stone-900 font-mono uppercase text-[11px] block">
                  Marco Jurídico de Custodia
                </span>
                <ul className="space-y-2 text-stone-700">
                  {DATOS_PIE_DE_PALO_PROTEGIDO.marcoLegal.map((ley, idx) => (
                    <li key={idx} className="bg-white p-2.5 rounded border border-stone-200 font-mono text-[11px]">
                      {ley}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Entidades Custodias */}
            <div className="pt-2">
              <span className="text-xs font-bold text-stone-900 font-mono uppercase block mb-2">
                Instituciones Científicas Custodias Acreditadas
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {DATOS_PIE_DE_PALO_PROTEGIDO.entidadesCustodias.map((ent, idx) => (
                  <div key={idx} className="p-3 bg-stone-50 rounded-lg border border-stone-200 font-medium text-stone-700">
                    {ent}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VISTA K-7 · NUTRICIÓN REFES (SALUD) & CUE (EDUCACIÓN)
          ========================================================================= */}
      {activeTab === 'k7' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-amber-50 text-amber-900 border border-amber-200 rounded">
                    Pipeline en Espera de Ingesta Oficial 2026
                  </span>
                  {renderHonestBadge('pending')}
                </div>
                <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
                  Nutrición de Salud (REFES) y Educación (CUE)
                </h2>
                <p className="text-sm text-stone-600 mt-1 max-w-3xl">
                  Relevo honesto de infraestructura sanitaria y escolar. Se exhiben códigos candidatos pendientes de contraste empírico
                  con la base REFES 2026 y padrón Mapa Educativo.
                </p>
              </div>

              <button
                onClick={() => {
                  setSimulandoIngesta(true);
                  setTimeout(() => {
                    setSimulandoIngesta(false);
                    setMensajeIngesta('Simulación completada: Esquema Zod REFES validado. La base oficial REFES 2026 continúa pendiente de descarga institucional.');
                  }, 600);
                }}
                disabled={simulandoIngesta}
                className="px-4 py-2 bg-stone-900 text-white rounded-lg text-xs font-semibold hover:bg-stone-800 transition-colors shrink-0 flex items-center gap-2"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>{simulandoIngesta ? 'Validando esquema Zod...' : 'Simular Proceso de Ingesta'}</span>
              </button>
            </div>

            {mensajeIngesta && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-mono flex items-center justify-between">
                <span>{mensajeIngesta}</span>
                <button onClick={() => setMensajeIngesta(null)} className="text-amber-700 font-bold ml-2">✕</button>
              </div>
            )}

            {/* Ficha Sanitaria: Hospital César Aguilar */}
            <div className="p-5 bg-stone-50 rounded-xl border border-stone-200 space-y-4 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-3">
                <div>
                  <span className="text-[10px] font-mono uppercase text-stone-400">Hospital Central Departamental</span>
                  <h3 className="text-base font-bold text-stone-900">{DATOS_SALUD_CAUCETE.nombre}</h3>
                  <div className="text-stone-500 font-mono mt-0.5">{DATOS_SALUD_CAUCETE.zonaSanitaria}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-stone-500">REFES Candidato:</div>
                  <div className="font-mono font-bold text-amber-800">{DATOS_SALUD_CAUCETE.codigoRefesCandidato}</div>
                </div>
              </div>

              {/* Cronología de Obras 2026 */}
              <div className="space-y-2">
                <span className="font-bold text-stone-800 font-mono uppercase text-[11px] block">
                  Cronología de Obras e Hitos Verificados 2026
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3 bg-white rounded-lg border border-stone-200">
                    <span className="font-bold text-emerald-800 font-mono block mb-1">Guardia de Urgencias</span>
                    <span className="text-stone-500 font-mono block text-[11px] mb-1">{DATOS_SALUD_CAUCETE.hitoGuardia}</span>
                    <p className="text-stone-600">Puesta en servicio operativo para atención 24 hs.</p>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-stone-200">
                    <span className="font-bold text-blue-800 font-mono block mb-1">Ampliación 7 CAPS</span>
                    <span className="text-stone-500 font-mono block text-[11px] mb-1">{DATOS_SALUD_CAUCETE.anuncioAmpliacion}</span>
                    <p className="text-stone-600">~38.000 beneficiarios directos en la red periférica.</p>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-stone-200">
                    <span className="font-bold text-purple-800 font-mono block mb-1">Ampliación de Plantel</span>
                    <span className="text-stone-500 font-mono block text-[11px] mb-1">{DATOS_SALUD_CAUCETE.incorporacionPersonal}</span>
                    <p className="text-stone-600">Incorporación de pediatras y personal de enfermería.</p>
                  </div>
                </div>
              </div>

              {/* Selector de Sub-pestaña K-7: Red de CAPS vs Directorio Educativo */}
              <div className="pt-2 border-t border-stone-200">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      onClick={() => setSubVistaK7('caps')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                        subVistaK7 === 'caps'
                          ? 'bg-amber-900 text-white shadow-2xs'
                          : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200'
                      }`}
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>Red de 7 CAPS Periféricos (REFES Candidatos)</span>
                    </button>
                    <button
                      onClick={() => setSubVistaK7('escuelas')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                        subVistaK7 === 'escuelas'
                          ? 'bg-amber-900 text-white shadow-2xs'
                          : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Directorio Educativo Caucete (CUE Candidatos)</span>
                    </button>
                  </div>

                  <span className="text-[11px] font-mono text-stone-400">
                    {subVistaK7 === 'caps' ? '7 Centros de Atención' : '6 Escuelas Relevadas'}
                  </span>
                </div>

                {/* Sub-vista 1: 7 CAPS Detallados */}
                {subVistaK7 === 'caps' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {CATALOGO_CAPS_DETALLADO.map((caps) => (
                      <div key={caps.id} className="p-3.5 bg-white rounded-xl border border-stone-200 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-stone-900">{caps.nombre}</span>
                          {renderHonestBadge(caps.estadoHonesto)}
                        </div>
                        <div className="font-mono text-[11px] text-amber-800 font-semibold">{caps.codigoRefesCandidato}</div>
                        <div className="text-[11px] text-stone-500">
                          {caps.subnodoNombre} · {caps.direccion}
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {caps.serviciosBasicos.map((s, idx) => (
                            <span key={idx} className="font-mono text-[10px] bg-stone-100 px-1.5 py-0.5 rounded text-stone-700">
                              {s}
                            </span>
                          ))}
                        </div>
                        <p className="text-[11px] text-stone-600 pt-1 leading-relaxed border-t border-stone-100">
                          {caps.notasRelevo} (~{caps.beneficiariosDirectos.toLocaleString()} beneficiarios)
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Sub-vista 2: Directorio Educativo con Filtro */}
                {subVistaK7 === 'escuelas' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-stone-600 text-xs">Padrón Mapa Educativo Enero 2025 (RA 2023):</span>
                      <div className="flex items-center gap-1.5 text-xs">
                        <Filter className="w-3.5 h-3.5 text-stone-400" />
                        <select
                          value={filtroNivelEducativo}
                          onChange={(e) => setFiltroNivelEducativo(e.target.value)}
                          className="bg-white border border-stone-300 rounded px-2 py-1 text-xs text-stone-800"
                        >
                          <option value="todos">Todos los Niveles</option>
                          <option value="Primario">Primario</option>
                          <option value="Secundario">Secundario</option>
                          <option value="Agrotécnico">Agrotécnico</option>
                          <option value="Adultos">Adultos</option>
                          <option value="Educación Especial">Educación Especial</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {CATALOGO_EDUCATIVO_CAUCETE
                        .filter(e => filtroNivelEducativo === 'todos' || e.nivel === filtroNivelEducativo)
                        .map((esc) => (
                          <div key={esc.id} className="p-3.5 bg-white rounded-xl border border-stone-200 space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-stone-900">{esc.nombre}</span>
                              {renderHonestBadge(esc.estadoHonesto)}
                            </div>
                            <div className="font-mono text-[11px] text-amber-800 font-semibold">{esc.cueCandidato}</div>
                            <div className="text-[11px] text-stone-500">
                              {esc.subnodoNombre} · {esc.direccion}
                            </div>
                            <div className="p-2 bg-stone-50 rounded border border-stone-100 text-[11px] text-stone-600 space-y-0.5">
                              <div><span className="font-semibold text-stone-800">Nivel:</span> {esc.nivel}</div>
                              <div><span className="font-semibold text-stone-800">Jornada:</span> {esc.jornada}</div>
                              <div><span className="font-semibold text-stone-800">Matrícula Estimada:</span> ~{esc.matriculaEstimada} estudiantes</div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VISTA K-8 · GOBERNANZA, ÉPICA #137 & COLA DE PRS
          ========================================================================= */}
      {activeTab === 'k8' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-stone-100 text-stone-700 rounded">
                    Trazabilidad de Integración & Auditoría
                  </span>
                  {renderHonestBadge('verified')}
                </div>
                <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
                  Gobernanza Institucional & Cola de Merge (Épica #137)
                </h2>
                <p className="text-sm text-stone-600 mt-1 max-w-3xl">
                  Transparencia del proceso de integración entre agent-google y agent-vibe.
                  Estado de la cola de PRs retenidos por el límite mensual de CI de GitHub Actions (~01-11-2026).
                </p>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(LOTE_0_CAUCETE_MANIFEST, null, 2));
                  setCopiadoManifest(true);
                  setTimeout(() => setCopiadoManifest(false), 2000);
                }}
                className="px-4 py-2 bg-stone-900 text-white rounded-lg text-xs font-semibold hover:bg-stone-800 transition-colors shrink-0 flex items-center gap-2 font-mono"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{copiadoManifest ? '¡Manifiesto Copiado!' : 'Copiar Manifiesto Lote 0'}</span>
              </button>
            </div>

            {/* Monitor Institucional Municipal */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                <span className="font-mono text-[10px] uppercase text-stone-400 block">Poder Ejecutivo Municipal</span>
                <div className="font-bold text-sm text-stone-900">Intendencia de Caucete</div>
                <p className="text-stone-600">
                  Romina Rosas (gestión 2019-2023, reelecta 2023-2027). Registrada con estricta función institucional sin sesgos partidarios (ADR-027).
                </p>
              </div>

              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                <span className="font-mono text-[10px] uppercase text-stone-400 block">Poder Legislativo Local</span>
                <div className="font-bold text-sm text-stone-900">Concejo Deliberante</div>
                <p className="text-stone-600">
                  Mayoría opositora constituida desde febrero de 2026. Requiere consensos transversales para asignaciones presupuestarias y tarifarias.
                </p>
              </div>

              <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
                <span className="font-mono text-[10px] uppercase text-stone-400 block">Marco de Planificación</span>
                <div className="font-bold text-sm text-stone-900">Plan Estratégico San Juan 2030</div>
                <p className="text-stone-600">
                  Planificación departamental aprobada por CoPESJ el 27/01/2020 como base de perímetros operativos y proyectos estructurantes.
                </p>
              </div>
            </div>

            {/* Tabla de PRs en Cola de Merge */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-stone-900 font-mono uppercase tracking-wide flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-amber-700" />
                  <span>Cola de Pull Requests del Nodo Caucete (CI Retenido hasta ~01-11-2026)</span>
                </h3>
                <span className="text-xs font-mono text-stone-500">29+ PRs en espera global de monorepo</span>
              </div>

              <div className="overflow-x-auto border border-stone-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 font-mono text-[11px] text-stone-500 uppercase">
                    <tr>
                      <th className="p-3">PR #</th>
                      <th className="p-3">Título & Alcance</th>
                      <th className="p-3">Rama Origen</th>
                      <th className="p-3">Estado de Integración</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {COLA_PRS_CANONICA.map((pr) => (
                      <tr key={pr.numero} className="hover:bg-stone-50/60 transition-colors">
                        <td className="p-3 font-mono font-bold text-amber-900">
                          #{pr.numero}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-stone-900">{pr.titulo}</div>
                          <div className="text-[11px] text-stone-500 mt-0.5">{pr.descripcion}</div>
                        </td>
                        <td className="p-3 font-mono text-stone-600">
                          {pr.rama}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {pr.estadoCI === 'ratificado_dh' ? (
                            <span className="font-mono text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-300 font-semibold">
                              ✓ Ratificado DH (main)
                            </span>
                          ) : (
                            <span className="font-mono text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded border border-amber-300 font-semibold">
                              ◐ En Cola (CI Freeze)
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Manifiesto Lote 0 de Entrega */}
            <div className="p-4 bg-stone-900 text-stone-200 rounded-xl space-y-3 text-xs font-mono border border-stone-800">
              <div className="flex items-center justify-between text-amber-400 font-bold border-b border-stone-800 pb-2">
                <span>Manifiesto Canónico Lote 0 — {LOTE_0_CAUCETE_MANIFEST.loteId}</span>
                <span>Base SHA: {LOTE_0_CAUCETE_MANIFEST.baseSha}</span>
              </div>
              <p className="text-stone-400 text-[11px]">
                Paquete plano ustar canónico conforme a las especificaciones de entrega de la Dirección Habilitante.
              </p>
              <div className="space-y-1.5 pt-1 text-[11px]">
                {LOTE_0_CAUCETE_MANIFEST.archivos.map((arc, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2 bg-stone-800/60 rounded border border-stone-700/60">
                    <span className="text-stone-300 font-bold truncate">{arc.relPath}</span>
                    <div className="flex items-center gap-3 text-stone-400 shrink-0">
                      <span>{arc.sizeBytes.toLocaleString()} B</span>
                      <span className="text-amber-300/80">SHA: {arc.sha256.substring(0, 16)}…</span>
                      <span className="text-stone-500">MD5: {arc.md5.substring(0, 8)}…</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          PIE DE PÁGINA CON DIÁLOGO DE TRANSICIÓN FEDERADA
          ========================================================================= */}
      <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 text-xs text-stone-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>
            Red Provincial de 3 Nodos Federados: <strong>San Juan Capital</strong> (Valle Central), <strong>Valle de Iglesia</strong> (Cordillera) y <strong>Caucete</strong> (Valle Este).
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="text-stone-400">SRID=4326</span>
          <span>·</span>
          <span className="text-stone-400">Protocolo NCAP-R2</span>
          <span>·</span>
          <span className="text-stone-400">ADR-021</span>
        </div>
      </div>
    </div>
  );
};
