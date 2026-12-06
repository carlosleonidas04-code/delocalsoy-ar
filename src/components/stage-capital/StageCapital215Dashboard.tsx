import React, { useState, useEffect } from 'react';
import {
  DISTRITOS_CAPITAL,
  DistritoCapital,
  EstadoEpistemico,
  CLUSTERES_TRANSVERSALES,
  ClusterTransversal,
  RUTAS_PROXIMIDAD_HEATMAP,
  NUCLEO_PEC_DATA,
  NucleoPECData,
  HitoPatrimonialDistrito
} from './distritosCapitalData';
import {
  COMERCIOS_CAPITAL_215,
  ESPACIOS_PUBLICOS_CAPITAL,
  ComercioBarrial,
  EspacioPublicoCapital
} from './stageCapital215Data';
import { CroquisDistritalVectorial } from './CroquisDistritalVectorial';
import {
  Store,
  Trees,
  MapPin,
  Compass,
  ArrowUpRight,
  Search,
  Map,
  Layers,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Clock,
  Sparkles,
  Trophy,
  HeartPulse,
  GraduationCap,
  Bus,
  ChevronDown,
  ChevronUp,
  Building,
  ExternalLink,
  Info,
  Calendar,
  X,
  BookOpen,
  Wine,
  Maximize2,
  SlidersHorizontal,
  Send,
  Check,
  Footprints,
  ShoppingBag
} from 'lucide-react';

/* =============================================================================
   TIPOS Y MODELOS DE ESTADO TERRITORIAL CANÓNICOS
   ============================================================================= */

export type TerritorioSeleccionado =
  | 'todos'
  | 'concepcion'
  | 'trinidad'
  | 'capital-centro'
  | 'desamparados'
  | 'nucleo-pec';

export interface EstadoGestionTerritorial {
  seleccionActiva: TerritorioSeleccionado;
  pecLenteActiva: boolean;
  drawerAbierto: boolean;
  drawerElemento: DistritoCapital | NucleoPECData | null;
  vistaModo: 'distritos' | 'comercios' | 'clusteres';
  enfoqueVista: 'distrital' | 'tematica';
  clusterActivoId: string | null;
  busquedaTexto: string;
}

/* =============================================================================
   HELPERS EPISTÉMICOS CANÓNICOS — CLASES .delocal-honest-* DE styles.css
   ============================================================================= */

export const getHonestBadgeClass = (estado: EstadoEpistemico): string => {
  switch (estado) {
    case 'validado':
      return 'delocal-honest-badge-validado';
    case 'sintetico':
      return 'delocal-honest-badge-sintetico';
    case 'comunitario':
      return 'delocal-honest-badge-comunitario';
    case 'pendiente':
      return 'delocal-honest-badge-pendiente';
    default:
      return 'delocal-honest-badge-pendiente';
  }
};

export const getHonestCardClass = (estado: EstadoEpistemico): string => {
  switch (estado) {
    case 'validado':
      return 'delocal-honest-card-validado';
    case 'sintetico':
      return 'delocal-honest-card-sintetico';
    case 'comunitario':
      return 'delocal-honest-card-comunitario';
    case 'pendiente':
      return 'delocal-honest-card-pendiente';
    default:
      return 'delocal-honest-card-pendiente';
  }
};

export const getHonestBorderClass = (estado: EstadoEpistemico): string => {
  switch (estado) {
    case 'validado':
      return 'delocal-honest-border-validado';
    case 'sintetico':
      return 'delocal-honest-border-sintetico';
    case 'comunitario':
      return 'delocal-honest-border-comunitario';
    case 'pendiente':
      return 'delocal-honest-border-pendiente';
    default:
      return 'delocal-honest-border-pendiente';
  }
};

export const getHonestGlyphClass = (estado: EstadoEpistemico): string => {
  switch (estado) {
    case 'validado':
      return 'delocal-honest-glyph-validado';
    case 'sintetico':
      return 'delocal-honest-glyph-sintetico';
    case 'comunitario':
      return 'delocal-honest-glyph-comunitario';
    case 'pendiente':
      return 'delocal-honest-glyph-pendiente';
    default:
      return 'delocal-honest-glyph-pendiente';
  }
};

export const renderHonestBadge = (estado: EstadoEpistemico, etiqueta?: string) => {
  const badgeClass = getHonestBadgeClass(estado);
  const glyphClass = getHonestGlyphClass(estado);
  const label =
    etiqueta ||
    (estado === 'validado'
      ? 'Validado T1-T2'
      : estado === 'comunitario'
      ? 'Comunitario R9'
      : estado === 'pendiente'
      ? 'Pendiente / En trámite'
      : 'Sintético / Inferencia');

  return (
    <span className={`${badgeClass} select-none`}>
      <span className={glyphClass} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

/* =============================================================================
   COMPONENTE 1: DISTRICT SELECTOR (SELECTOR DE DISTRITOS & NÚCLEO PEC)
   ============================================================================= */

export interface DistrictSelectorProps {
  distritos: DistritoCapital[];
  pecData: NucleoPECData;
  seleccionActiva: TerritorioSeleccionado;
  onSeleccionar: (id: TerritorioSeleccionado) => void;
  pecLenteActiva: boolean;
  onTogglePecLente: () => void;
  onAbrirDrawer: (item: DistritoCapital | NucleoPECData) => void;
  clusterActivoId: string | null;
}

export const DistrictSelector: React.FC<DistrictSelectorProps> = ({
  distritos,
  pecData,
  seleccionActiva,
  onSeleccionar,
  pecLenteActiva,
  onTogglePecLente,
  onAbrirDrawer,
  clusterActivoId
}) => {
  const clusterActivo = CLUSTERES_TRANSVERSALES.find((c) => c.id === clusterActivoId);

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-amber-800" />
          <span className="text-xs font-bold uppercase tracking-wider text-stone-800">
            Navegación Territorial del Nodo Capital
          </span>
          <span className="text-stone-300">|</span>
          <span className="text-[11px] font-mono text-stone-500">
            4 Distritos Históricos + Núcleo Transaccional PEC
          </span>
        </div>

        {/* Acceso Rápido: Lente Núcleo PEC & Drawer */}
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePecLente}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border ${
              pecLenteActiva
                ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs'
                : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
            }`}
            title="Activar foco en las 48 manzanas comerciales del Microcentro"
          >
            <Footprints className="w-3.5 h-3.5" />
            <span>Lente Peatonal PEC {pecLenteActiva ? '(Activa)' : ''}</span>
          </button>

          <button
            onClick={() => {
              const elemento =
                seleccionActiva === 'nucleo-pec'
                  ? pecData
                  : distritos.find((d) => d.id === seleccionActiva) || distritos[0];
              onAbrirDrawer(elemento);
            }}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors flex items-center gap-1"
          >
            <Maximize2 className="w-3.5 h-3.5 text-stone-600" />
            <span>Inspeccionar Ficha</span>
          </button>
        </div>
      </div>

      {/* Barra de Tabs y Botones con Clases Epistémicas Honestas */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Opción 0: Todos los Distritos */}
        <button
          onClick={() => onSeleccionar('todos')}
          className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
            seleccionActiva === 'todos'
              ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
              : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200'
          }`}
        >
          <span>Todos los Distritos</span>
          <span
            className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
              seleccionActiva === 'todos' ? 'bg-stone-700 text-stone-200' : 'bg-stone-200 text-stone-600'
            }`}
          >
            4
          </span>
        </button>

        {/* 4 Distritos Históricos */}
        {distritos.map((distrito) => {
          const isSelected = seleccionActiva === distrito.id;
          const estaEnCluster = !clusterActivo || clusterActivo.distritosAsociados.includes(distrito.id);

          return (
            <button
              key={distrito.id}
              onClick={() => onSeleccionar(distrito.id as TerritorioSeleccionado)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-2 border ${
                isSelected
                  ? 'bg-stone-900 text-white border-stone-900 shadow-xs font-bold'
                  : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200 hover:border-stone-300'
              } ${!estaEnCluster ? 'opacity-40' : ''}`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: distrito.colorHex }}
              />
              <span>{distrito.nombre}</span>
              <span className={`text-[10px] font-mono ${isSelected ? 'text-stone-300' : 'text-stone-400'}`}>
                ({distrito.orientacion})
              </span>
              <span
                className={`text-[10px] font-mono px-1 py-0.2 rounded ${
                  isSelected ? 'bg-amber-400 text-stone-950 font-bold' : 'delocal-honest-badge-pendiente'
                }`}
                style={isSelected ? {} : { fontSize: '9px', padding: '1px 4px' }}
              >
                ◐ 2025
              </span>
            </button>
          );
        })}

        {/* Botón Distintivo: Núcleo PEC (Polígono Comercial Central) */}
        <button
          onClick={() => onSeleccionar('nucleo-pec')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
            seleccionActiva === 'nucleo-pec'
              ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs ring-2 ring-amber-300'
              : 'bg-amber-50/80 hover:bg-amber-100 text-amber-950 border-amber-300'
          }`}
        >
          <Store className="w-3.5 h-3.5 text-amber-900" />
          <span>Núcleo PEC</span>
          <span className="delocal-honest-badge-validado text-[10px] px-1 py-0.2">
            48 Manzanas ✓
          </span>
        </button>
      </div>
    </div>
  );
};

/* =============================================================================
   COMPONENTE 2: DETAIL DRAWER (DRAWER DE INSPECCIÓN DETALLADA & CLASES HONESTAS)
   ============================================================================= */

export interface DetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  data: DistritoCapital | NucleoPECData | null;
  onFiltrarCluster?: (clusterId: string) => void;
  onSeleccionarPec?: () => void;
}

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  isOpen,
  onClose,
  data,
  onFiltrarCluster,
  onSeleccionarPec
}) => {
  const [tabActiva, setTabActiva] = useState<'historia' | 'limites' | 'hitos' | 'equipamiento' | 'comunidad'>('hitos');
  const [comentarioComunitario, setComentarioComunitario] = useState<string>('');
  const [consentimientoMarcado, setConsentimientoMarcado] = useState<boolean>(false); // ADR-027: NUNCA PRE-MARCADO
  const [aporteEnviado, setAporteEnviado] = useState<boolean>(false);

  // Listener para cerrar con tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !data) return null;

  const esPec = data.id === 'nucleo-pec';
  const pecData = esPec ? (data as NucleoPECData) : null;

  const manejarEnvioAporte = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentimientoMarcado || comentarioComunitario.trim().length < 10) return;
    setAporteEnviado(true);
    setTimeout(() => {
      setAporteEnviado(false);
      setComentarioComunitario('');
      setConsentimientoMarcado(false);
    }, 3500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      className="fixed inset-0 z-50 overflow-hidden flex justify-end bg-stone-900/60 backdrop-blur-xs transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-250"
        onClick={(e) => e.stopPropagation()}
      >
        {/* =================================================================== */}
        {/* HEADER DEL DRAWER                                                  */}
        {/* =================================================================== */}
        <div className="bg-stone-900 text-stone-100 p-6 relative border-b border-stone-800">
          <button
            onClick={onClose}
            aria-label="Cerrar Ficha de Detalle"
            className="absolute top-5 right-5 text-stone-400 hover:text-white p-1.5 rounded-xl hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-400 mb-2">
            <span className="text-amber-400 font-bold uppercase tracking-wider">
              {data.orientacion}
            </span>
            <span>·</span>
            <span>SRID 4326 POSTGIS</span>
            <span>·</span>
            {esPec ? (
              <span className="delocal-honest-badge-validado">
                Eje Comercial Central
              </span>
            ) : data.subnodoRatificadoNcpaR2 ? (
              <span className="delocal-honest-badge-validado">
                Subnodo Ratificado NCAP-R2
              </span>
            ) : (
              <span className="delocal-honest-badge-pendiente">
                ID Provisorio (Resolución DH)
              </span>
            )}
          </div>

          <h2 id="drawer-title" className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
            <span
              className="w-3.5 h-3.5 rounded-full inline-block"
              style={{ backgroundColor: data.colorHex }}
            />
            <span>{data.nombre}</span>
          </h2>
          <p className="text-xs text-amber-200/90 font-medium mt-1">
            «{data.denominacionHistorica}»
          </p>

          {/* Aviso Regulatorio Honesto en Header */}
          <div className="mt-4 p-3 rounded-xl bg-amber-950/80 border border-amber-600/70 text-xs text-amber-200 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-amber-300">
                  {esPec
                    ? 'Polígono Comercial Relevado (Stage #215)'
                    : 'Proyecto de Ordenanza Municipal — Sanción final ◇ no confirmada'}
                </span>
                <span className="delocal-honest-glyph-pendiente" />
              </div>
              <p className="text-amber-200/80 leading-relaxed text-[11px]">
                {esPec
                  ? 'Relevamiento territorial de 42 comercios y oficios tradicionales. Límites viales consolidados en torno a Plaza 25 de Mayo (km 0).'
                  : 'Estado parlamentario en Concejo Deliberante (~24-25/06/2025). Conforme a ADR-034 todo trazo territorial se representa como hipótesis provisional con línea discontinua.'}
              </p>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* RESUMEN DEMOGRÁFICO Y EPISTÉMICO (BARRA DE CIFRAS HONESTAS)          */}
        {/* =================================================================== */}
        <div className="bg-stone-50 border-b border-stone-200 px-6 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-stone-500 block text-[10px] font-mono">Dpto. Capital (Censo 2022)</span>
            <span className="font-mono font-bold text-stone-900 tabular-nums">115.390 hab</span>
          </div>
          <div>
            <span className="text-stone-500 block text-[10px] font-mono">Población Segregada</span>
            <span className="delocal-honest-badge-sintetico text-[10px] font-mono py-0.5 px-1.5 mt-0.5">
              ◇ unknown (R1)
            </span>
          </div>
          <div>
            <span className="text-stone-500 block text-[10px] font-mono">Superficie Aprox.</span>
            <span className="font-mono font-bold text-stone-900 tabular-nums">
              ~{data.demografia.superficieAproxKm2} km²
            </span>
          </div>
          <div>
            <span className="text-stone-500 block text-[10px] font-mono">Autonomía / Origen</span>
            <span className="font-medium text-stone-800 text-[11px]">
              {esPec ? 'Damero 1562 / 1944' : 'Hasta Ley 1942'}
            </span>
          </div>
        </div>

        {/* =================================================================== */}
        {/* PESTAÑAS INTERNAS DEL DRAWER                                       */}
        {/* =================================================================== */}
        <div className="flex border-b border-stone-200 bg-white px-6 overflow-x-auto text-xs font-semibold text-stone-600 gap-1 pt-2 shrink-0">
          <button
            onClick={() => setTabActiva('hitos')}
            className={`pb-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              tabActiva === 'hitos'
                ? 'border-stone-900 text-stone-900 font-bold'
                : 'border-transparent hover:text-stone-900 text-stone-500'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Hitos Patrimoniales ({data.hitosPatrimoniales.length})</span>
          </button>

          <button
            onClick={() => setTabActiva('historia')}
            className={`pb-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              tabActiva === 'historia'
                ? 'border-stone-900 text-stone-900 font-bold'
                : 'border-transparent hover:text-stone-900 text-stone-500'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Historia & Raíz</span>
          </button>

          <button
            onClick={() => setTabActiva('limites')}
            className={`pb-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              tabActiva === 'limites'
                ? 'border-stone-900 text-stone-900 font-bold'
                : 'border-transparent hover:text-stone-900 text-stone-500'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Límites Viales ◐</span>
          </button>

          <button
            onClick={() => setTabActiva('equipamiento')}
            className={`pb-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              tabActiva === 'equipamiento'
                ? 'border-stone-900 text-stone-900 font-bold'
                : 'border-transparent hover:text-stone-900 text-stone-500'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Equipamiento & Red Tulum</span>
          </button>

          <button
            onClick={() => setTabActiva('comunidad')}
            className={`pb-2.5 px-3 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              tabActiva === 'comunidad'
                ? 'border-stone-900 text-stone-900 font-bold'
                : 'border-transparent hover:text-stone-900 text-stone-500'
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Aporte Vecinal R9</span>
          </button>
        </div>

        {/* =================================================================== */}
        {/* CONTENIDO SCROLLEABLE DE LA PESTAÑA SELECCIONADA                   */}
        {/* =================================================================== */}
        <div className="flex-1 p-6 overflow-y-auto space-y-5">
          {/* 1. HITOS PATRIMONIALES (APLICANDO .delocal-honest-*) */}
          {tabActiva === 'hitos' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-500 font-mono">
                  Hitos Acreditados con Verificación Epistémica ({data.hitosPatrimoniales.length})
                </span>
                <span className="text-[11px] text-stone-400 font-mono">ADR-034 · ADR-035</span>
              </div>

              <div className="space-y-3">
                {data.hitosPatrimoniales.map((hito) => {
                  const cardClass = getHonestCardClass(hito.estadoHonesto);
                  return (
                    <div key={hito.id} className={`${cardClass} space-y-2.5 transition-shadow hover:shadow-sm`}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-stone-900">{hito.nombre}</h4>
                          <span className="text-[10px] uppercase font-mono tracking-wider text-amber-800 font-semibold block">
                            Tipo: {hito.tipo}
                          </span>
                        </div>
                        {renderHonestBadge(hito.estadoHonesto)}
                      </div>

                      <p className="text-xs text-stone-700 leading-relaxed">
                        {hito.descripcion}
                      </p>

                      <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 font-mono">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                          <span>{hito.direccion}</span>
                        </span>
                        <span>Fuente: {hito.fuenteNombre}</span>
                      </div>

                      {hito.advertenciaGobernanza && (
                        <div className="delocal-honest-card-comunitario text-xs text-amber-950 mt-2 space-y-1">
                          <span className="font-bold flex items-center gap-1 text-[11px] text-amber-900">
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-700" />
                            Salvaguarda Institucional / Territorial:
                          </span>
                          <p className="text-[11px] text-stone-700 leading-normal">
                            {hito.advertenciaGobernanza}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. HISTORIA & ANTECEDENTES AUTONÓMICOS */}
          {tabActiva === 'historia' && (
            <div className="space-y-4">
              <div className="delocal-honest-card-validado space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-800 font-mono">
                    Antecedentes Autonómicos & Génesis Territorial
                  </span>
                  {renderHonestBadge('validado', 'Archivo General SJ')}
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {data.antecedentesHistoricos.sintesis}
                </p>
                <div className="pt-2 border-t border-stone-100 text-[11px] text-stone-500 font-mono">
                  <strong>Régimen:</strong> {data.antecedentesHistoricos.periodoAutonomia}
                </div>
              </div>

              {esPec && pecData && (
                <div className="delocal-honest-card-validado space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900 font-mono block">
                    Metáfora Espacial: Del Damero de 25 Manzanas a la Peatonal
                  </span>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    Trazada originalmente por Juan Jufré el 13 de junio de 1562 en torno a la actual Plaza 25 de Mayo (km 0), la reconstrucción sísmica post-1944 orientó el perfil del microcentro hacia una arquitectura antisísmica con galerías peatonales comerciales protegidas de la radiación solar cuyana.
                  </p>
                </div>
              )}

              <div className="delocal-honest-card-comunitario space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-800 font-mono block">
                  Fuentes Primarias Verificadas (ADR-035)
                </span>
                <ul className="text-xs text-stone-600 space-y-1">
                  <li className="flex items-start gap-1.5 font-mono text-[11px]">
                    <span className="delocal-honest-glyph-validado shrink-0 mt-0.5" />
                    <span>Hito Fundacional / Régimen: {data.antecedentesHistoricos.hitoFundacionalODisolucion}</span>
                  </li>
                  {Array.from(new Set(data.hitosPatrimoniales.map((h) => h.fuenteNombre))).map((fuente, i) => (
                    <li key={i} className="flex items-start gap-1.5 font-mono text-[11px]">
                      <span className="delocal-honest-glyph-validado shrink-0 mt-0.5" />
                      <span>{fuente}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 3. LÍMITES VIALES PROVISIONALES */}
          {tabActiva === 'limites' && (
            <div className="space-y-4">
              <div className="delocal-honest-card-pendiente space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-900 font-mono">
                    Delimitación Vial del Anteproyecto Municipal ◐
                  </span>
                  {renderHonestBadge('pendiente', 'En Trámite')}
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {data.limitesProvisionales.observacionVial}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="delocal-honest-card-validado space-y-1">
                  <span className="font-mono text-stone-400 font-bold block text-[10px]">LÍMITE NORTE</span>
                  <p className="font-medium text-stone-800">{data.limitesProvisionales.norte}</p>
                </div>
                <div className="delocal-honest-card-validado space-y-1">
                  <span className="font-mono text-stone-400 font-bold block text-[10px]">LÍMITE SUR</span>
                  <p className="font-medium text-stone-800">{data.limitesProvisionales.sur}</p>
                </div>
                <div className="delocal-honest-card-validado space-y-1">
                  <span className="font-mono text-stone-400 font-bold block text-[10px]">LÍMITE ESTE</span>
                  <p className="font-medium text-stone-800">{data.limitesProvisionales.este}</p>
                </div>
                <div className="delocal-honest-card-validado space-y-1">
                  <span className="font-mono text-stone-400 font-bold block text-[10px]">LÍMITE OESTE</span>
                  <p className="font-medium text-stone-800">{data.limitesProvisionales.oeste}</p>
                </div>
              </div>

              <div className="delocal-honest-card-sintetico text-xs space-y-1">
                <span className="font-bold text-amber-900 block text-[11px] font-mono">
                  Alerta Metodológica R1 (Sin invención de datos):
                </span>
                <p className="text-[11px] text-stone-700 leading-relaxed">
                  {data.demografia.alertaWikidata}
                </p>
              </div>
            </div>
          )}

          {/* 4. EQUIPAMIENTO CUE, REFES & MOVILIDAD */}
          {tabActiva === 'equipamiento' && (
            <div className="space-y-4">
              {/* Salud REFES */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                  <HeartPulse className="w-4 h-4 text-rose-600" />
                  <span>Establecimientos de Salud (REFES Oficial)</span>
                </div>
                <div className="space-y-2">
                  {data.equipamiento.saludRefes.map((s) => (
                    <div key={s.codigoRefes} className="delocal-honest-card-validado text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{s.nombre}</span>
                        {renderHonestBadge(s.estado)}
                      </div>
                      <div className="text-[11px] text-stone-500 font-mono">
                        REFES: {s.codigoRefes} · {s.tipo}
                      </div>
                      <p className="text-[11px] text-stone-600">{s.direccion}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Educación CUE */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                  <GraduationCap className="w-4 h-4 text-indigo-600" />
                  <span>Establecimientos Educativos (CUE Oficial)</span>
                </div>
                <div className="space-y-2">
                  {data.equipamiento.educacionCue.map((e) => (
                    <div key={e.cue} className="delocal-honest-card-validado text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{e.nombre}</span>
                        {renderHonestBadge(e.estado)}
                      </div>
                      <div className="text-[11px] text-stone-500 font-mono">
                        CUE: {e.cue} · {e.nivel}
                      </div>
                      <p className="text-[11px] text-stone-600">{e.direccion}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Movilidad Red Tulum */}
              <div className="delocal-honest-card-validado text-xs space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <Bus className="w-4 h-4" />
                  <span>Conectividad de Transporte · Red Tulum</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {data.movilidad.lineasRedTulum.map((lin, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-stone-100 text-[11px] font-mono text-stone-800">
                      {lin}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-stone-600">
                  <strong>Conectividad:</strong> {data.movilidad.conectividadMetropolitana}
                </p>
                <p className="text-[11px] text-stone-600">
                  <strong>Accesibilidad PEC:</strong> {data.movilidad.accesibilidadPec}
                </p>
              </div>
            </div>
          )}

          {/* 5. APORTE COMUNITARIO VECINAL (ADR-027) */}
          {tabActiva === 'comunidad' && (
            <div className="space-y-4">
              <div className="delocal-honest-card-comunitario space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-800 font-mono">
                    Participación Territorial Comunitaria · Regla R9
                  </span>
                  {renderHonestBadge('comunitario', 'Aporte Vecinal')}
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Los vecinos y asambleas de {data.nombre} pueden proponer correcciones de límites barriales, hitos históricos orales o reclamos catastrales. Los aportes quedan sujetos a ratificación de la DH.
                </p>
              </div>

              {aporteEnviado ? (
                <div className="delocal-honest-card-validado text-center py-6 space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-bold text-stone-900">Aporte Recibido para Auditoría R9</h4>
                  <p className="text-xs text-stone-600">
                    Tu propuesta territorial ha sido indexada en el registro vecinal para cotejo con fuentes primarias.
                  </p>
                </div>
              ) : (
                <form onSubmit={manejarEnvioAporte} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Descripción del Aporte Territorial o Memoria Barrial:
                    </label>
                    <textarea
                      value={comentarioComunitario}
                      onChange={(e) => setComentarioComunitario(e.target.value)}
                      placeholder="Indicar nombre del hito, esquina exacta, año estimado o referencia comunitaria..."
                      rows={4}
                      className="w-full text-xs p-3 rounded-xl border border-stone-300 focus:border-stone-500 focus:outline-hidden"
                    />
                  </div>

                  {/* ADR-027: Consentimiento NUNCA pre-marcado */}
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                    <label className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={consentimientoMarcado}
                        onChange={(e) => setConsentimientoMarcado(e.target.checked)}
                        className="mt-0.5 rounded border-stone-400 text-stone-900 focus:ring-stone-400"
                      />
                      <span className="text-[11px] leading-snug">
                        <strong>Consentimiento ADR-027 (Ley 25.326):</strong> Autorizo el tratamiento anónimo de este testimonio vecinal para fines exclusivamente historiográficos y de cartografía sensible comunitaria.
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={!consentimientoMarcado || comentarioComunitario.trim().length < 10}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-stone-900 hover:bg-stone-800 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar Aporte Comunitario R9</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* =================================================================== */}
        {/* FOOTER DEL DRAWER                                                  */}
        {/* =================================================================== */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-stone-500 font-mono text-[11px]">
            <span>Estado:</span>
            {renderHonestBadge(esPec ? 'validado' : 'pendiente')}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 transition-colors"
          >
            Cerrar Ficha
          </button>
        </div>
      </div>
    </div>
  );
};

/* =============================================================================
   COMPONENTE PRINCIPAL: STAGE CAPITAL #215 DASHBOARD
   ============================================================================= */

export const StageCapital215Dashboard: React.FC = () => {
  // 1. Estructura de estado territorial integrada (4 Distritos + Núcleo PEC)
  const [seleccionTerritorial, setSeleccionTerritorial] = useState<TerritorioSeleccionado>('todos');
  const [pecLenteActiva, setPecLenteActiva] = useState<boolean>(false);
  const [drawerAbierto, setDrawerAbierto] = useState<boolean>(false);
  const [drawerElemento, setDrawerElemento] = useState<DistritoCapital | NucleoPECData | null>(null);

  // Estados de vistas transversales
  const [vistaModo, setVistaModo] = useState<'distritos' | 'comercios' | 'clusteres'>('distritos');
  const [enfoqueVista, setEnfoqueVista] = useState<'distrital' | 'tematica'>('distrital');
  const [clusterActivoId, setClusterActivoId] = useState<string | null>(null);
  const [busquedaTexto, setBusquedaTexto] = useState<string>('');
  const [distritoExpandidoId, setDistritoExpandidoId] = useState<string | null>('capital-centro');
  const [comercioSeleccionado, setComercioSeleccionado] = useState<ComercioBarrial | null>(null);

  // Clúster activo (si hay alguno seleccionado)
  const clusterActivo = CLUSTERES_TRANSVERSALES.find((c) => c.id === clusterActivoId);

  // Manejador para abrir el drawer con una entidad
  const handleAbrirDrawer = (item: DistritoCapital | NucleoPECData) => {
    setDrawerElemento(item);
    setDrawerAbierto(true);
  };

  // Filtrado de Distritos según selector, búsqueda y clúster transversal activo
  const distritosFiltrados = DISTRITOS_CAPITAL.filter((d) => {
    // Si seleccionTerritorial es nucleo-pec, filtramos para mostrar sólo Centro y PEC
    if (seleccionTerritorial === 'nucleo-pec') {
      return d.id === 'capital-centro';
    }
    const matchCluster = !clusterActivo || clusterActivo.distritosAsociados.includes(d.id);
    const matchId = seleccionTerritorial === 'todos' || d.id === seleccionTerritorial;
    const matchTexto =
      d.nombre.toLowerCase().includes(busquedaTexto.toLowerCase()) ||
      d.denominacionHistorica.toLowerCase().includes(busquedaTexto.toLowerCase()) ||
      d.hitosPatrimoniales.some((h) => h.nombre.toLowerCase().includes(busquedaTexto.toLowerCase()));
    return matchCluster && matchId && matchTexto;
  });

  // Filtrado de Comercios #215
  const comerciosFiltrados = COMERCIOS_CAPITAL_215.filter((c) => {
    const matchSubnodo =
      seleccionTerritorial === 'todos' ||
      seleccionTerritorial === 'nucleo-pec' ||
      (seleccionTerritorial === 'capital-centro' && c.subnodoId === 'capital-centro-historico') ||
      (seleccionTerritorial === 'desamparados' && c.subnodoId === 'capital-desamparados') ||
      (seleccionTerritorial === 'concepcion' && c.subnodoId === 'capital-concepcion') ||
      (seleccionTerritorial === 'trinidad' && c.subnodoId === 'capital-trinidad');
    const matchBusqueda =
      c.nombre.toLowerCase().includes(busquedaTexto.toLowerCase()) ||
      c.especialidad.toLowerCase().includes(busquedaTexto.toLowerCase()) ||
      c.categoria.toLowerCase().includes(busquedaTexto.toLowerCase());
    return matchSubnodo && matchBusqueda;
  });

  // Manejador para alternar clúster transversal
  const handleToggleCluster = (id: string) => {
    if (clusterActivoId === id) {
      setClusterActivoId(null);
    } else {
      setClusterActivoId(id);
      setSeleccionTerritorial('todos');
    }
  };

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* 1. ENCABEZADO Y SELECTOR DE MODO (STAGE CAPITAL #215)                */}
      {/* =================================================================== */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500">
            <span className="text-amber-800 font-bold">STAGE CAPITAL #215</span>
            <span>·</span>
            <span>SAN JUAN CAPITAL</span>
            <span>·</span>
            <span className="text-emerald-700 font-semibold">4 DISTRITOS HISTÓRICOS + NÚCLEO PEC</span>
            <span>·</span>
            <span className="text-stone-400">SRID 4326</span>
          </div>

          {/* Selector de modo principal */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl text-xs font-bold text-stone-600">
            <button
              onClick={() => {
                setVistaModo('distritos');
                setEnfoqueVista('distrital');
              }}
              className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                vistaModo === 'distritos' && enfoqueVista === 'distrital'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'hover:text-stone-900 text-stone-600'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Vista Distrital (4 Distritos + PEC)</span>
            </button>

            <button
              onClick={() => {
                setVistaModo('distritos');
                setEnfoqueVista('tematica');
              }}
              className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                vistaModo === 'distritos' && enfoqueVista === 'tematica'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'hover:text-stone-900 text-stone-600'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Vista Temática (6 Clústeres)</span>
            </button>

            <button
              onClick={() => setVistaModo('comercios')}
              className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                vistaModo === 'comercios'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'hover:text-stone-900 text-stone-600'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Comercios × Espacios #215</span>
            </button>
          </div>
        </div>

        <div className="max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            {enfoqueVista === 'tematica' && vistaModo === 'distritos'
              ? 'Clústeres Temáticos Transversales · Contenidos Cruzados del Nodo Capital'
              : vistaModo === 'distritos'
              ? 'Capa de Distritos Históricos & Núcleo PEC · Concepción, Trinidad, Centro y Desamparados'
              : 'Comercios Barriales de Proximidad × Espacios Públicos Cívicos'}
          </h1>
          <p className="text-sm text-stone-600 mt-2 leading-relaxed">
            {enfoqueVista === 'tematica' && vistaModo === 'distritos'
              ? 'Navegación transversal por los 6 grandes ejes culturales, deportivos, sísmicos y productivos que trascienden los límites distritales: hockey sobre patines, plazas fundacionales, sismo de 1944, debate Jufré-Gambier, vitivinicultura de Puyuta y memorial ARA San Juan.'
              : vistaModo === 'distritos'
              ? 'Estructura territorial fundamentada en los 4 distritos históricos de la Ciudad de San Juan más el Núcleo Comercial Peatonal PEC (48 manzanas). Incluye antecedentes de autonomía pre-1942, equipamiento CUE/REFES, límites viales en trámite y estados epistémicos honestos.'
              : 'Relevamiento sensible y matriz de articulación territorial entre la economía de proximidad (almacenes, rotiserías, oficios) y el espacio cívico (plazas, parques y paseos peatonales).'}
          </p>
        </div>

        {/* =================================================================== */}
        {/* BADGES INTERACTIVOS DE LOS 6 CLÚSTERES TEMÁTICOS TRANSVERSALES      */}
        {/* =================================================================== */}
        <div className="pt-2 border-t border-stone-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase font-bold text-stone-400 tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-800" />
              6 Clústeres Temáticos Transversales (Filtro Rápido):
            </span>
            {clusterActivoId && (
              <button
                onClick={() => setClusterActivoId(null)}
                className="text-[11px] font-mono text-amber-800 hover:text-amber-950 font-bold flex items-center gap-1 underline"
              >
                <X className="w-3 h-3" />
                <span>Quitar filtro temático</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CLUSTERES_TRANSVERSALES.map((cluster) => {
              const estaActivo = clusterActivoId === cluster.id;
              return (
                <button
                  key={cluster.id}
                  onClick={() => handleToggleCluster(cluster.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 flex items-center gap-2 border select-none ${
                    estaActivo
                      ? 'bg-purple-950 text-white border-purple-950 shadow-sm ring-2 ring-purple-400'
                      : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono px-1 py-0.2 rounded ${
                      estaActivo ? 'bg-purple-800 text-purple-200' : 'bg-stone-200/80 text-stone-600'
                    }`}
                  >
                    {cluster.numero}
                  </span>
                  <span>{cluster.titulo}</span>
                  <span className="text-[10px] opacity-75 font-mono">
                    ({cluster.distritosAsociados.length} distritos)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. SPOTLIGHT DEL CLÚSTER TEMÁTICO ACTIVO (SI ESTÁ SELECCIONADO)      */}
      {/* =================================================================== */}
      {clusterActivo && (
        <div className="bg-purple-50/90 border border-purple-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-100 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="font-bold text-purple-900 bg-purple-200/80 px-2 py-0.5 rounded">
                  CLÚSTER TRANSVERSAL {clusterActivo.numero}
                </span>
                <span className="text-purple-400">·</span>
                {renderHonestBadge(clusterActivo.estadoEpistemico)}
              </div>
              <h3 className="text-lg font-extrabold text-stone-900 tracking-tight">
                {clusterActivo.titulo}
              </h3>
              <p className="text-xs text-purple-900/90 font-medium">
                {clusterActivo.subtitulo}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-purple-200 text-xs font-medium text-stone-600 self-start sm:self-auto">
              <button
                onClick={() => setEnfoqueVista('distrital')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  enfoqueVista === 'distrital' ? 'bg-purple-900 text-white font-bold' : 'hover:text-stone-900'
                }`}
              >
                Ver Distritos Implicados
              </button>
              <button
                onClick={() => setEnfoqueVista('tematica')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  enfoqueVista === 'tematica' ? 'bg-purple-900 text-white font-bold' : 'hover:text-stone-900'
                }`}
              >
                Ficha Temática Detallada
              </button>
            </div>
          </div>

          <p className="text-xs text-stone-700 leading-relaxed">
            {clusterActivo.resumenNarrativo}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5 bg-white p-3.5 rounded-xl border border-purple-100 text-xs">
              <span className="font-bold text-stone-800 block text-[11px] uppercase tracking-wider">
                Elementos Clave Verificados:
              </span>
              <ul className="space-y-1 text-stone-600 text-[11px]">
                {clusterActivo.elementosClave.map((elem, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-purple-700 font-bold shrink-0">•</span>
                    <span>{elem}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 bg-white p-3.5 rounded-xl border border-purple-100 text-xs flex flex-col justify-between">
              <div>
                <span className="font-bold text-stone-800 block text-[11px] uppercase tracking-wider mb-1.5">
                  Distritos Articulados (Salto Rápido):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {clusterActivo.distritosAsociados.map((dId) => {
                    const distObj = DISTRITOS_CAPITAL.find((d) => d.id === dId);
                    return (
                      <button
                        key={dId}
                        onClick={() => {
                          setSeleccionTerritorial(dId as TerritorioSeleccionado);
                          setEnfoqueVista('distrital');
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1.5 bg-stone-50 hover:bg-stone-100 text-stone-800 border-stone-200"
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: distObj?.colorHex }} />
                        <span>{distObj?.nombre}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-[10px] text-stone-500 italic pt-2 border-t border-stone-100">
                <strong>Salvaguarda Epistémica:</strong> {clusterActivo.salvaguardaEpistemica}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. BANNER DE AVISO: PROYECTO DE ORDENANZA PENDIENTE (ADR-034)       */}
      {/* =================================================================== */}
      <div className="delocal-honest-card-pendiente border-2 border-dashed space-y-2">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-stone-900 shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="delocal-honest-badge-pendiente">
                  ORDENANZA MUNICIPAL EN TRÁMITE PARLAMENTARIO ◐
                </span>
                <span className="text-stone-400">·</span>
                <span className="delocal-honest-badge-sintetico">
                  SANCIÓN FINAL ◇ NO CONFIRMADA
                </span>
                <span className="text-stone-400">·</span>
                <span className="text-stone-600 font-mono text-[11px]">GEOMETRÍA PROVISIONAL</span>
              </div>
              <h3 className="text-sm font-bold text-stone-900">
                Aviso Regulatorio Institucional: Delimitación Distrital en Proceso Legislativo
              </h3>
              <p className="text-xs text-stone-700 leading-relaxed max-w-4xl">
                La Municipalidad de la Ciudad de San Juan impulsó en 2025 el <em>Proyecto de Ordenanza de Distritos</em> (estado parlamentario en Concejo Deliberante ~24-25/06/2025) que formaliza a <strong>Desamparados, Concepción, Trinidad y Capital Centro</strong> con escudo e isologo floral. Conforme al contrato de gobernanza R1/R9/R15, <strong>ningún límite se presenta como sancionado ni oficializado</strong>; se representan con trazo discontinuo como hipótesis provisional de trabajo.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. COMPONENTE IMPLEMENTADO: DISTRICT SELECTOR                       */}
      {/* =================================================================== */}
      <DistrictSelector
        distritos={DISTRITOS_CAPITAL}
        pecData={NUCLEO_PEC_DATA}
        seleccionActiva={seleccionTerritorial}
        onSeleccionar={(id) => setSeleccionTerritorial(id)}
        pecLenteActiva={pecLenteActiva}
        onTogglePecLente={() => {
          setPecLenteActiva(!pecLenteActiva);
          if (!pecLenteActiva) {
            setSeleccionTerritorial('nucleo-pec');
          }
        }}
        onAbrirDrawer={(item) => handleAbrirDrawer(item)}
        clusterActivoId={clusterActivoId}
      />

      {/* Buscador de hitos, calles y comercios */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="text-xs text-stone-600 font-medium">
          Mostrando: <strong className="text-stone-900 font-mono">
            {seleccionTerritorial === 'nucleo-pec'
              ? 'Núcleo PEC (Microcentro Peatonal)'
              : seleccionTerritorial === 'todos'
              ? '4 Distritos Históricos'
              : distritosFiltrados[0]?.nombre || seleccionTerritorial}
          </strong>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar hito, calle, club o comercio..."
            value={busquedaTexto}
            onChange={(e) => setBusquedaTexto(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-stone-300 focus:border-stone-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* =================================================================== */}
      {/* 5. VISTA DE LOS 4 DISTRITOS HISTÓRICOS & NÚCLEO PEC                 */}
      {/* =================================================================== */}
      {vistaModo === 'distritos' && (
        <div className="space-y-6">
          {/* Croquis Cartográfico Vectorial */}
          <CroquisDistritalVectorial
            distritoSeleccionadoId={
              seleccionTerritorial === 'todos'
                ? 'capital-centro'
                : seleccionTerritorial === 'nucleo-pec'
                ? 'capital-centro'
                : seleccionTerritorial
            }
            onSeleccionarDistrito={(id) => setSeleccionTerritorial(id as TerritorioSeleccionado)}
            clusterActivoId={clusterActivoId}
          />

          {/* =============================================================== */}
          {/* CARD DESTACADA: NÚCLEO PEC (SI ESTÁ SELECCIONADO O LENTE ACTIVA) */}
          {/* =============================================================== */}
          {(seleccionTerritorial === 'nucleo-pec' || pecLenteActiva) && (
            <div className="delocal-honest-card-validado border-2 border-amber-500 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="delocal-honest-badge-validado font-bold">
                      ✓ NÚCLEO PEC CANÓNICO
                    </span>
                    <span className="delocal-honest-badge-pendiente">
                      Microcentro Peatonal
                    </span>
                    <span className="text-[11px] font-mono text-stone-500">48 Manzanas</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-stone-900 tracking-tight">
                    {NUCLEO_PEC_DATA.nombre}
                  </h3>
                  <p className="text-xs text-amber-900 font-medium">
                    «{NUCLEO_PEC_DATA.denominacionHistorica}»
                  </p>
                </div>

                <button
                  onClick={() => handleAbrirDrawer(NUCLEO_PEC_DATA)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-stone-950 hover:bg-amber-600 transition-colors flex items-center gap-1.5 shadow-xs self-start sm:self-auto"
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>Inspeccionar Ficha PEC en DetailDrawer</span>
                </button>
              </div>

              <p className="text-xs text-stone-700 leading-relaxed">
                {NUCLEO_PEC_DATA.antecedentesHistoricos.sintesis}
              </p>

              {/* Métricas del Núcleo PEC */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px] font-mono">Comercios Relevados</span>
                  <span className="text-base font-extrabold text-stone-900 font-mono">
                    {NUCLEO_PEC_DATA.metricasPec.comerciosRelevados215} locales
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px] font-mono">Distancia Media Espacios</span>
                  <span className="text-base font-extrabold text-emerald-800 font-mono">
                    ~{NUCLEO_PEC_DATA.metricasPec.distanciaMediaMetrosEspacio} metros
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px] font-mono">Peatonales Exclusivas</span>
                  <span className="text-base font-extrabold text-amber-800 font-mono">
                    {NUCLEO_PEC_DATA.metricasPec.peatonalesLinealesMetros}m lineales
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <span className="text-stone-500 block text-[10px] font-mono">Hito Central</span>
                  <span className="text-xs font-bold text-stone-900 block truncate mt-1">
                    Plaza 25 · Km 0
                  </span>
                </div>
              </div>

              {/* Hitos del PEC */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 font-mono flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-stone-400" />
                  Hitos Emblemáticos del Polígono Peatonal PEC:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {NUCLEO_PEC_DATA.hitosPatrimoniales.slice(0, 4).map((hito) => (
                    <div key={hito.id} className="delocal-honest-card-validado p-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{hito.nombre}</span>
                        {renderHonestBadge(hito.estadoHonesto)}
                      </div>
                      <p className="text-[11px] text-stone-600 line-clamp-2">{hito.descripcion}</p>
                      <span className="text-[10px] text-stone-400 font-mono block">{hito.direccion}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Grilla de Tarjetas de Información por Distrito */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {distritosFiltrados.map((distrito) => {
              const estaExpandido = distritoExpandidoId === distrito.id;
              const clusteresDelDistrito = CLUSTERES_TRANSVERSALES.filter((c) =>
                c.distritosAsociados.includes(distrito.id)
              );

              return (
                <div
                  key={distrito.id}
                  className={`bg-white border rounded-2xl p-6 shadow-xs transition-all hover:border-stone-300 space-y-4 flex flex-col justify-between ${
                    clusterActivo && clusterActivo.distritosAsociados.includes(distrito.id)
                      ? 'border-purple-300 ring-1 ring-purple-300'
                      : 'border-stone-200'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Encabezado de la Tarjeta con Badges Epistémicos */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-stone-500">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: distrito.colorHex }}
                          />
                          <span className="font-bold uppercase tracking-wider">{distrito.orientacion}</span>
                          <span>·</span>
                          <span>SRID 4326</span>
                        </div>
                        <h2 className="text-xl font-extrabold text-stone-900 tracking-tight mt-0.5">
                          {distrito.nombre}
                        </h2>
                        <p className="text-xs text-amber-900 font-medium">
                          «{distrito.denominacionHistorica}»
                        </p>
                      </div>

                      {/* Estado Epistémico de la Ordenanza */}
                      <div className="flex flex-col items-end gap-1">
                        {renderHonestBadge('pendiente', 'Ordenanza en trámite ◐')}
                        {distrito.subnodoRatificadoNcpaR2 ? (
                          <span className="delocal-honest-badge-validado text-[10px] py-0 px-1.5">
                            ✓ Subnodo NCAP-R2
                          </span>
                        ) : (
                          <span className="delocal-honest-badge-sintetico text-[10px] py-0 px-1.5">
                            ◇ ID Provisorio (DH)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Resumen Histórico & Antecedentes Autonómicos */}
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {distrito.antecedentesHistoricos.sintesis}
                    </p>

                    {/* Clústeres Temáticos asociados */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 font-mono">
                        Clústeres transversales asociados:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {clusteresDelDistrito.map((c) => (
                          <button
                            key={c.id}
                            onClick={() => handleToggleCluster(c.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
                              clusterActivoId === c.id
                                ? 'bg-purple-900 text-white font-bold'
                                : 'bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200'
                            }`}
                          >
                            #{c.numero} {c.titulo}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Fila de Datos Demográficos Honestos */}
                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 grid grid-cols-3 gap-2 text-[11px]">
                      <div>
                        <span className="text-stone-500 block text-[10px] font-mono">Autonomía</span>
                        <span className="font-semibold text-stone-800">Hasta 1942</span>
                      </div>
                      <div>
                        <span className="text-stone-500 block text-[10px] font-mono">Superficie Aprox.</span>
                        <span className="font-mono font-bold text-stone-900 tabular-nums">
                          ~{distrito.demografia.superficieAproxKm2} km²
                        </span>
                      </div>
                      <div>
                        <span className="text-stone-500 block text-[10px] font-mono">Población</span>
                        <span className="delocal-honest-badge-sintetico text-[9px] py-0 px-1 truncate block">
                          ◇ unknown (R1)
                        </span>
                      </div>
                    </div>

                    {/* Límites Viales Provisionales */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1 font-mono">
                        <Compass className="w-3.5 h-3.5 text-stone-400" />
                        Límites Viales del Anteproyecto ◐
                      </span>
                      <div className="delocal-honest-card-pendiente p-2.5 space-y-1 text-[11px] text-stone-700">
                        <p><strong>Norte:</strong> {distrito.limitesProvisionales.norte}</p>
                        <p><strong>Sur:</strong> {distrito.limitesProvisionales.sur}</p>
                        <p><strong>Este / Oeste:</strong> {distrito.limitesProvisionales.este} · {distrito.limitesProvisionales.oeste}</p>
                      </div>
                    </div>

                    {/* Hitos Emblemáticos con Estados Epistémicos */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1 font-mono">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        Hitos y Patrimonio Acreditados ({distrito.hitosPatrimoniales.length})
                      </span>
                      <div className="space-y-1.5">
                        {distrito.hitosPatrimoniales.map((hito) => {
                          const cardClass = getHonestCardClass(hito.estadoHonesto);
                          return (
                            <div
                              key={hito.id}
                              className={`${cardClass} p-2.5 text-xs space-y-1`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-stone-900">{hito.nombre}</span>
                                {renderHonestBadge(hito.estadoHonesto)}
                              </div>
                              <p className="text-[11px] text-stone-600 leading-snug">{hito.descripcion}</p>
                              <span className="text-[10px] text-stone-400 block font-mono">
                                {hito.direccion} · Fuente: {hito.fuenteNombre}
                              </span>
                              {hito.advertenciaGobernanza && (
                                <div className="delocal-honest-card-comunitario p-2 text-[10px] text-amber-950 font-medium mt-1">
                                  {hito.advertenciaGobernanza}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Desplegable de Equipamiento CUE / REFES / Deporte */}
                    {estaExpandido && (
                      <div className="pt-3 border-t border-stone-200 space-y-3 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                            <span className="font-bold text-rose-800 flex items-center gap-1 text-[11px]">
                              <HeartPulse className="w-3.5 h-3.5" /> Salud (REFES)
                            </span>
                            {distrito.equipamiento.saludRefes.map((s) => (
                              <p key={s.codigoRefes} className="text-[11px] text-stone-700">
                                <strong>{s.nombre}:</strong> REFES {s.codigoRefes}
                              </p>
                            ))}
                          </div>

                          <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                            <span className="font-bold text-indigo-800 flex items-center gap-1 text-[11px]">
                              <GraduationCap className="w-3.5 h-3.5" /> Educación (CUE)
                            </span>
                            {distrito.equipamiento.educacionCue.map((e) => (
                              <p key={e.cue} className="text-[11px] text-stone-700 truncate">
                                <strong>{e.nombre}:</strong> CUE {e.cue}
                              </p>
                            ))}
                          </div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                          <span className="font-bold text-amber-800 flex items-center gap-1 text-[11px]">
                            <Trophy className="w-3.5 h-3.5" /> Cultura Deportiva & Arraigo
                          </span>
                          {distrito.deporteCultura.clubes.map((c, i) => (
                            <div key={i} className="text-[11px] text-stone-700 space-y-0.5">
                              <p><strong>{c.nombre}</strong> ({c.disciplina}): {c.palmaresOIdentidad}</p>
                              {c.alertaJurisdiccional && (
                                <p className="text-rose-700 font-medium text-[10px] bg-rose-50 p-1.5 rounded border border-rose-200">
                                  {c.alertaJurisdiccional}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>

                        <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-[11px] text-stone-700 flex items-center justify-between">
                          <span className="flex items-center gap-1 font-bold text-emerald-800">
                            <Bus className="w-3.5 h-3.5" /> Red Tulum:
                          </span>
                          <span className="font-mono">{distrito.movilidad.lineasRedTulum.join(' · ')}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Acciones de la Tarjeta */}
                  <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      onClick={() => setDistritoExpandidoId(estaExpandido ? null : distrito.id)}
                      className="text-xs font-bold text-stone-700 hover:text-stone-950 flex items-center gap-1 transition-colors"
                    >
                      <span>{estaExpandido ? 'Menos detalles técnicos' : 'Ver equipamiento CUE y REFES'}</span>
                      {estaExpandido ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAbrirDrawer(distrito)}
                        className="text-xs font-bold bg-stone-100 hover:bg-stone-200 text-stone-900 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Ficha DetailDrawer</span>
                      </button>

                      <button
                        onClick={() => {
                          setSeleccionTerritorial(distrito.id as TerritorioSeleccionado);
                          setVistaModo('comercios');
                        }}
                        className="text-xs font-mono text-amber-800 hover:text-amber-950 font-bold flex items-center gap-1"
                      >
                        <span>Comercios ({comerciosFiltrados.length})</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Heatmap de Conectividad Interdistrital (RUTAS_PROXIMIDAD_HEATMAP) */}
          <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-700" />
                Matriz de Conectividad Interdistrital · Rutas de Proximidad
              </h3>
              <span className="text-[11px] font-mono text-stone-500">Dato → Interpretación → Sugerencia</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {RUTAS_PROXIMIDAD_HEATMAP.map((r) => (
                <div key={r.id} className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/60 space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-stone-900">
                    <span>{r.nombreRuta}</span>
                    {renderHonestBadge(r.estado)}
                  </div>
                  <div className="text-[11px] text-stone-500 font-mono">
                    {r.distritoOrigen} ➔ {r.distritoDestino}
                  </div>
                  <p className="text-[11px] text-stone-700"><strong>Dato:</strong> {r.dato}</p>
                  <p className="text-[11px] text-stone-600"><strong>Interpretación:</strong> {r.interpretacion}</p>
                  <p className="text-[11px] text-stone-600"><strong>Sugerencia:</strong> {r.sugerencia}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 6. VISTA DE COMERCIOS × ESPACIOS PÚBLICOS (#215 EXISTENTE)          */}
      {/* =================================================================== */}
      {vistaModo === 'comercios' && (
        <div className="space-y-6">
          {/* Espacios Públicos Relevados */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Trees className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  Espacios Públicos Articuladores ({ESPACIOS_PUBLICOS_CAPITAL.length})
                </span>
              </div>
              <span className="text-xs text-stone-500 font-mono">SRID 4326 PostGIS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {ESPACIOS_PUBLICOS_CAPITAL.map((esp) => (
                <div key={esp.id} className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-stone-400">{esp.tipo}</span>
                    {renderHonestBadge(esp.estadoHonesto)}
                  </div>
                  <h4 className="font-bold text-stone-900">{esp.nombre}</h4>
                  <div className="text-[11px] text-stone-500 font-mono">
                    Sup: {esp.superficieM2.toLocaleString('es-AR')} m² · {esp.comerciosArticuladosCount} comercios
                  </div>
                  <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-1">
                    {esp.equipamiento.map((eq, i) => (
                      <span key={i} className="text-[10px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comercios de Proximidad & Matriz de Distancia */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-amber-700" />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  Comercios Barriales & Oficios Tradicionales ({comerciosFiltrados.length})
                </span>
              </div>
              <span className="text-xs text-stone-500">Proximidad & Abastecimiento Local</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {comerciosFiltrados.map((com) => {
                const isSelected = comercioSeleccionado?.id === com.id;
                return (
                  <div
                    key={com.id}
                    onClick={() => setComercioSeleccionado(com)}
                    className={`bg-white border rounded-xl p-5 shadow-xs transition-all cursor-pointer flex flex-col justify-between text-xs ${
                      isSelected
                        ? 'border-amber-500 ring-2 ring-amber-400'
                        : 'border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-stone-500">{com.subnodoNombre}</span>
                        {renderHonestBadge(com.estadoHonesto)}
                      </div>

                      <h3 className="font-bold text-stone-900 text-sm">{com.nombre}</h3>
                      <div className="text-[11px] text-amber-800 font-medium">{com.categoria}</div>
                      <p className="text-[11px] text-stone-600 line-clamp-2">{com.especialidad}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 space-y-1.5 text-[11px]">
                      <div className="flex items-center gap-1.5 text-stone-500">
                        <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span className="truncate">{com.direccion}</span>
                      </div>
                      <div className="flex items-center justify-between text-stone-500 font-mono">
                        <span className="truncate">Cerca de: {com.espacioPublicoCercano}</span>
                        <span className="font-bold text-stone-800 shrink-0">~{com.distanciaMetrosAEspacio}m</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 7. VISTA GENERAL DE CLÚSTERES TRANSVERSALES                         */}
      {/* =================================================================== */}
      {vistaModo === 'clusteres' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CLUSTERES_TRANSVERSALES.map((c) => (
              <div
                key={c.id}
                onClick={() => {
                  setClusterActivoId(c.id);
                  setVistaModo('distritos');
                  setEnfoqueVista('tematica');
                }}
                className="p-5 rounded-2xl border border-stone-200 bg-white hover:border-purple-300 hover:shadow-xs cursor-pointer space-y-3 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200">
                    CLÚSTER {c.numero}
                  </span>
                  {renderHonestBadge(c.estadoEpistemico)}
                </div>
                <h4 className="font-extrabold text-sm text-stone-900 leading-snug">{c.titulo}</h4>
                <p className="text-xs text-purple-900 font-medium">{c.subtitulo}</p>
                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">{c.resumenNarrativo}</p>
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500 font-mono">
                  <span>{c.distritosAsociados.length} distritos asociados</span>
                  <span className="text-purple-700 font-bold flex items-center gap-1">
                    Explorar clúster ➔
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 8. DETAIL DRAWER (RENDERIZADO CONDICIONAL EN MODAL OVERLAY)         */}
      {/* =================================================================== */}
      <DetailDrawer
        isOpen={drawerAbierto}
        onClose={() => setDrawerAbierto(false)}
        data={drawerElemento}
        onFiltrarCluster={(cId) => handleToggleCluster(cId)}
        onSeleccionarPec={() => {
          setSeleccionTerritorial('nucleo-pec');
          setDrawerElemento(NUCLEO_PEC_DATA);
        }}
      />
    </div>
  );
};
