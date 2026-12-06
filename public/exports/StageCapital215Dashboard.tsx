import React, { useState } from 'react';
import {
  DISTRITOS_CAPITAL,
  DistritoCapital,
  EstadoEpistemico,
  CLUSTERES_TRANSVERSALES,
  ClusterTransversal,
  RUTAS_PROXIMIDAD_HEATMAP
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
  Wine
} from 'lucide-react';

export const StageCapital215Dashboard: React.FC = () => {
  // Estado de navegación principal del Dashboard
  const [vistaModo, setVistaModo] = useState<'distritos' | 'comercios' | 'clusteres'>('distritos');
  const [distritoSeleccionadoId, setDistritoSeleccionadoId] = useState<string>('todos');
  const [clusterActivoId, setClusterActivoId] = useState<string | null>(null);
  const [enfoqueVista, setEnfoqueVista] = useState<'distrital' | 'tematica'>('distrital');
  const [busquedaTexto, setBusquedaTexto] = useState<string>('');
  const [distritoExpandidoId, setDistritoExpandidoId] = useState<string | null>('capital-centro');
  const [comercioSeleccionado, setComercioSeleccionado] = useState<ComercioBarrial | null>(null);

  // Clúster activo (si hay alguno seleccionado)
  const clusterActivo = CLUSTERES_TRANSVERSALES.find((c) => c.id === clusterActivoId);

  // Filtrado de Distritos según selector, búsqueda y clúster transversal activo
  const distritosFiltrados = DISTRITOS_CAPITAL.filter((d) => {
    // Si hay clúster activo, filtramos o priorizamos los distritos asociados
    const matchCluster = !clusterActivo || clusterActivo.distritosAsociados.includes(d.id);
    const matchId = distritoSeleccionadoId === 'todos' || d.id === distritoSeleccionadoId;
    const matchTexto =
      d.nombre.toLowerCase().includes(busquedaTexto.toLowerCase()) ||
      d.denominacionHistorica.toLowerCase().includes(busquedaTexto.toLowerCase()) ||
      d.hitosPatrimoniales.some((h) => h.nombre.toLowerCase().includes(busquedaTexto.toLowerCase()));
    return matchCluster && matchId && matchTexto;
  });

  // Filtrado de Comercios #215
  const comerciosFiltrados = COMERCIOS_CAPITAL_215.filter((c) => {
    const matchSubnodo =
      distritoSeleccionadoId === 'todos' ||
      (distritoSeleccionadoId === 'capital-centro' && c.subnodoId === 'capital-centro-historico') ||
      (distritoSeleccionadoId === 'desamparados' && c.subnodoId === 'capital-desamparados') ||
      (distritoSeleccionadoId === 'concepcion' && c.subnodoId === 'capital-concepcion') ||
      (distritoSeleccionadoId === 'trinidad' && c.subnodoId === 'capital-trinidad');
    const matchBusqueda =
      c.nombre.toLowerCase().includes(busquedaTexto.toLowerCase()) ||
      c.especialidad.toLowerCase().includes(busquedaTexto.toLowerCase()) ||
      c.categoria.toLowerCase().includes(busquedaTexto.toLowerCase());
    return matchSubnodo && matchBusqueda;
  });

  // Renderizador canónico de estados honestos ADR-034
  const renderBadgeHonesto = (estado: EstadoEpistemico, etiqueta?: string) => {
    switch (estado) {
      case 'validado':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-300">
            <span className="font-bold">✓</span> {etiqueta || 'Validado T1-T2'}
          </span>
        );
      case 'comunitario':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-300">
            <span className="font-bold">◈</span> {etiqueta || 'Comunitario R9'}
          </span>
        );
      case 'pendiente':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300">
            <span className="font-bold">◐</span> {etiqueta || 'Pendiente / En trámite'}
          </span>
        );
      case 'sintetico':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-stone-100 text-stone-700 border border-amber-400">
            <span className="font-bold">◇</span> {etiqueta || 'Sintético / Inferencia'}
          </span>
        );
    }
  };

  // Manejador para activar un clúster transversal
  const handleToggleCluster = (id: string) => {
    if (clusterActivoId === id) {
      setClusterActivoId(null);
    } else {
      setClusterActivoId(id);
      setDistritoSeleccionadoId('todos');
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
            <span className="text-emerald-700 font-semibold">4 DISTRITOS HISTÓRICOS</span>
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
              <span>Vista Distrital (4 Distritos)</span>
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
              ? 'Capa de Distritos Históricos · Concepción, Trinidad, Centro y Desamparados'
              : 'Comercios Barriales de Proximidad × Espacios Públicos Cívicos'}
          </h1>
          <p className="text-sm text-stone-600 mt-2 leading-relaxed">
            {enfoqueVista === 'tematica' && vistaModo === 'distritos'
              ? 'Navegación transversal por los 6 grandes ejes culturales, deportivos, sísmicos y productivos que trascienden los límites distritales: hockey sobre patines, plazas fundacionales, sismo de 1944, debate Jufré-Gambier, vitivinicultura de Puyuta y memorial ARA San Juan.'
              : vistaModo === 'distritos'
              ? 'Estructura territorial fundamentada en los 4 distritos históricos de la Ciudad de San Juan con sus límites viales provisorios, antecedentes de autonomía pre-1942, equipamiento CUE/REFES y estados honestos.'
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
                  <span className={`text-[10px] font-mono px-1 py-0.2 rounded ${
                    estaActivo ? 'bg-purple-800 text-purple-200' : 'bg-stone-200/80 text-stone-600'
                  }`}>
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
                {renderBadgeHonesto(clusterActivo.estadoEpistemico)}
              </div>
              <h3 className="text-lg font-extrabold text-stone-900 tracking-tight">
                {clusterActivo.titulo}
              </h3>
              <p className="text-xs text-purple-900/90 font-medium">
                {clusterActivo.subtitulo}
              </p>
            </div>

            {/* Alternador de enfoque distrital / temático para este clúster */}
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
                          setDistritoSeleccionadoId(dId);
                          setEnfoqueVista('distrital');
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1.5 bg-stone-50 hover:bg-stone-100 text-stone-800 border-stone-200"
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: distObj?.colorHex }}></span>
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
      <div className="bg-amber-50/90 border-2 border-dashed border-amber-400 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-stone-900 shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="font-bold text-amber-950 bg-amber-200/80 px-2 py-0.5 rounded border border-amber-400">
                  ORDENANZA MUNICIPAL EN TRÁMITE PARLAMENTARIO ◐
                </span>
                <span className="text-stone-400">·</span>
                <span className="text-amber-800 font-semibold">SANCIÓN FINAL ◇ NO CONFIRMADA</span>
                <span className="text-stone-400">·</span>
                <span className="text-stone-600">GEOMETRÍA PROVISIONAL</span>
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
      {/* 4. BARRA DE HERRAMIENTAS: SELECTOR DE DISTRITOS Y BÚSQUEDA          */}
      {/* =================================================================== */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Selector de Distritos (Tabs segmentados) */}
        <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-xl overflow-x-auto text-xs font-medium text-stone-600">
          <button
            onClick={() => setDistritoSeleccionadoId('todos')}
            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              distritoSeleccionadoId === 'todos'
                ? 'bg-white text-stone-900 font-bold shadow-xs'
                : 'hover:text-stone-900'
            }`}
          >
            Todos los Distritos ({distritosFiltrados.length})
          </button>
          {DISTRITOS_CAPITAL.map((d) => {
            const estaEnCluster = !clusterActivo || clusterActivo.distritosAsociados.includes(d.id);
            return (
              <button
                key={d.id}
                onClick={() => setDistritoSeleccionadoId(d.id)}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  distritoSeleccionadoId === d.id
                    ? 'bg-white text-stone-900 font-bold shadow-xs'
                    : 'hover:text-stone-900'
                } ${!estaEnCluster ? 'opacity-40' : ''}`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.colorHex }}></span>
                <span>{d.nombre}</span>
                <span className="text-[10px] font-mono text-stone-400">({d.orientacion})</span>
              </button>
            );
          })}
        </div>

        {/* Buscador de hitos, comercios y calles */}
        <div className="relative w-full md:w-72">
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
      {/* 5. VISTA DE LOS 4 DISTRITOS HISTÓRICOS (TARJETAS DE INFORMACIÓN)    */}
      {/* =================================================================== */}
      {vistaModo === 'distritos' && (
        <div className="space-y-6">
          {/* Croquis Cartográfico Vectorial (Sincronizado con clúster activo) */}
          <CroquisDistritalVectorial
            distritoSeleccionadoId={distritoSeleccionadoId === 'todos' ? 'capital-centro' : distritoSeleccionadoId}
            onSeleccionarDistrito={(id) => setDistritoSeleccionadoId(id)}
            clusterActivoId={clusterActivoId}
          />

          {/* Grilla de Tarjetas de Información por Distrito */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {distritosFiltrados.map((distrito) => {
              const estaExpandido = distritoExpandidoId === distrito.id;
              const clústeresDelDistrito = CLUSTERES_TRANSVERSALES.filter((c) =>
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
                          ></span>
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
                        {renderBadgeHonesto('pendiente', 'Ordenanza en trámite ◐')}
                        {distrito.subnodoRatificadoNcpaR2 ? (
                          <span className="text-[10px] font-mono text-emerald-700 font-semibold">
                            ✓ Subnodo Ratificado NCAP-R2
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-amber-800">
                            ◇ ID Provisorio (DH)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Resumen Histórico & Antecedentes Autonómicos */}
                    <p className="text-xs text-stone-600 leading-relaxed">
                      {distrito.antecedentesHistoricos.sintesis}
                    </p>

                    {/* Clústeres Temáticos en los que participa este distrito */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        Clústeres transversales asociados:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {clústeresDelDistrito.map((c) => (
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

                    {/* Fila de Datos Demográficos y Catastrales Honestos */}
                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 grid grid-cols-3 gap-2 text-[11px]">
                      <div>
                        <span className="text-stone-500 block text-[10px]">Autonomía</span>
                        <span className="font-semibold text-stone-800">Hasta 1942</span>
                      </div>
                      <div>
                        <span className="text-stone-500 block text-[10px]">Superficie Aprox.</span>
                        <span className="font-mono font-bold text-stone-900 tabular-nums">
                          ~{distrito.demografia.superficieAproxKm2} km²
                        </span>
                      </div>
                      <div>
                        <span className="text-stone-500 block text-[10px]">Población</span>
                        <span className="font-mono text-amber-800 font-medium truncate block">
                          ◇ unknown (R1)
                        </span>
                      </div>
                    </div>

                    {/* Límites Viales Provisionales */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5 text-stone-400" />
                        Límites Viales del Anteproyecto ◐
                      </span>
                      <div className="text-[11px] text-stone-600 bg-stone-50/70 p-2.5 rounded-lg border border-stone-200/80 space-y-1">
                        <p><strong>Norte:</strong> {distrito.limitesProvisionales.norte}</p>
                        <p><strong>Sur:</strong> {distrito.limitesProvisionales.sur}</p>
                        <p><strong>Este / Oeste:</strong> {distrito.limitesProvisionales.este} · {distrito.limitesProvisionales.oeste}</p>
                      </div>
                    </div>

                    {/* Hitos Emblemáticos con Estados Epistémicos */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        Hitos y Patrimonio Acreditados ({distrito.hitosPatrimoniales.length})
                      </span>
                      <div className="space-y-1.5">
                        {distrito.hitosPatrimoniales.map((hito) => (
                          <div
                            key={hito.id}
                            className="p-2.5 rounded-lg border border-stone-200 bg-stone-50/40 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-stone-900">{hito.nombre}</span>
                              {renderBadgeHonesto(hito.estadoHonesto)}
                            </div>
                            <p className="text-[11px] text-stone-600 leading-snug">{hito.descripcion}</p>
                            <span className="text-[10px] text-stone-400 block font-mono">
                              {hito.direccion} · Fuente: {hito.fuenteNombre}
                            </span>
                            {hito.advertenciaGobernanza && (
                              <div className="p-2 rounded bg-amber-50 text-[10px] text-amber-900 border border-amber-300 font-medium mt-1">
                                {hito.advertenciaGobernanza}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sección Desplegable de Equipamiento CUE / REFES / Deporte */}
                    {estaExpandido && (
                      <div className="pt-3 border-t border-stone-200 space-y-3 text-xs animate-fadeIn">
                        {/* Salud y Educación */}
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

                        {/* Deporte y Clubes */}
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

                        {/* Movilidad Red Tulum */}
                        <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-[11px] text-stone-700 flex items-center justify-between">
                          <span className="flex items-center gap-1 font-bold text-emerald-800">
                            <Bus className="w-3.5 h-3.5" /> Red Tulum:
                          </span>
                          <span className="font-mono">{distrito.movilidad.lineasRedTulum.join(' · ')}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Botón de Expansión / Contracción */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <button
                      onClick={() => setDistritoExpandidoId(estaExpandido ? null : distrito.id)}
                      className="text-xs font-bold text-stone-800 hover:text-stone-950 flex items-center gap-1 transition-colors"
                    >
                      <span>{estaExpandido ? 'Menos detalles técnicos' : 'Ver equipamiento CUE, REFES y clubes'}</span>
                      {estaExpandido ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={() => {
                        setDistritoSeleccionadoId(distrito.id);
                        setVistaModo('comercios');
                      }}
                      className="text-xs font-mono text-amber-800 hover:text-amber-950 font-bold flex items-center gap-1"
                    >
                      <span>Comercios ({comerciosFiltrados.length})</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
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
                    <span className="text-emerald-700 font-bold font-mono text-[11px]">
                      {esp.estadoHonesto === 'validado' ? '✓ Validado' : '◐ Pendiente'}
                    </span>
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
                        <span className={com.estadoHonesto === 'validado' ? 'text-emerald-700 font-bold' : 'text-orange-700 font-bold'}>
                          {com.estadoHonesto === 'validado' ? '✓ Validado' : '◈ Comunitario'}
                        </span>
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
                  {renderBadgeHonesto(c.estadoEpistemico)}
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
    </div>
  );
};
