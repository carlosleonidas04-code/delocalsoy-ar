import React, { useState } from 'react';
import {
  COOPERATIVAS_RATIFICADAS_VIG,
  GRAFO_FECOAGRO,
  OPORTUNIDADES_BLOQUE_9_VIG,
  SEMILLAS_AGROECOLOGICAS_VIG,
  TALLERES_MUJERES_MONTANA,
  FichaCooperativaVIG,
  TipoOportunidad,
  EstadoCicloOportunidad,
  EstadoEpistemico,
  generarPayloadExportacionCooperativa
} from './cooperativasVigData';
import {
  Building2,
  Network,
  Lightbulb,
  Sparkles,
  ShieldCheck,
  Clock,
  HelpCircle,
  FileText,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Filter,
  Users,
  MapPin,
  Calendar,
  Layers,
  Lock,
  Compass,
  Copy,
  Check,
  Sprout,
  Activity,
  ArrowRight,
  Download,
  FileCode,
  Sliders,
  CheckSquare
} from 'lucide-react';

export const CooperativasVallePanel: React.FC = () => {
  const [subSeccion, setSubSeccion] = useState<'fichas' | 'comparador' | 'grafo' | 'bloque9' | 'trazabilidad' | 'mujeres'>('fichas');
  const [coopSeleccionada, setCoopSeleccionada] = useState<FichaCooperativaVIG>(COOPERATIVAS_RATIFICADAS_VIG[0]);
  const [filtroTipoOp, setFiltroTipoOp] = useState<string>('todos');
  const [filtroDistritoSemilla, setFiltroDistritoSemilla] = useState<string>('todos');
  const [filtroDistritoTaller, setFiltroDistritoTaller] = useState<string>('todos');
  const [nodoGrafoSeleccionado, setNodoGrafoSeleccionado] = useState<string>('coop-tudcum');
  const [copiedHash, setCopiedHash] = useState<boolean>(false);
  const [mostrarModalExportacion, setMostrarModalExportacion] = useState<boolean>(false);

  // Estados interactivos para simulación cívica de Oportunidades Bloque 9 (DEMO STAGE)
  const [simulacionEstadoCiclo, setSimulacionEstadoCiclo] = useState<Record<string, EstadoCicloOportunidad>>({
    'op-vig-001': 'detected',
    'op-vig-002': 'under_review',
    'op-vig-003': 'detected',
    'op-vig-004': 'validated'
  });

  // Paleta canon innegociable (ADR-034):
  // Validado ✓: #4ADE80
  // Comunitario ◈: #75AADB
  // Pendiente ◐: #F2A71B
  // Sintético ◇: #FFC72C fg / #B8AFA0 apoyo
  const getEpistemicBadge = (estado: EstadoEpistemico) => {
    switch (estado) {
      case 'validado':
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/50 px-2 py-0.5 rounded-sm">
            <span aria-hidden="true">✓</span> Validado
          </span>
        );
      case 'comunitario':
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-sky-400 bg-sky-950/40 border border-sky-400/50 px-2 py-0.5 rounded-sm">
            <span aria-hidden="true">◈</span> Comunitario
          </span>
        );
      case 'pendiente':
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-amber-400 bg-amber-950/40 border border-amber-500/50 px-2 py-0.5 rounded-sm">
            <span aria-hidden="true">◐</span> Pendiente
          </span>
        );
      case 'sintetico':
        return (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-yellow-300 bg-stone-900 border border-stone-400/50 px-2 py-0.5 rounded-sm">
            <span aria-hidden="true">◇</span> Sintético (Stage)
          </span>
        );
    }
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleDescargarJsonFicha = (coop: FichaCooperativaVIG) => {
    const payload = generarPayloadExportacionCooperativa(coop);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ficha-cooperativa-${coop.id}-r9.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const CICLO_ESTADOS_ORDEN: EstadoCicloOportunidad[] = [
    'detected',
    'under_review',
    'validated',
    'prioritized',
    'matching',
    'in_execution',
    'completed',
    'suspended',
    'rejected',
    'archived'
  ];

  const avanzarCicloSimulado = (opId: string) => {
    const estadoActual = simulacionEstadoCiclo[opId] || 'detected';
    const currentIndex = CICLO_ESTADOS_ORDEN.indexOf(estadoActual);
    const nextIndex = (currentIndex + 1) % CICLO_ESTADOS_ORDEN.length;
    setSimulacionEstadoCiclo((prev) => ({
      ...prev,
      [opId]: CICLO_ESTADOS_ORDEN[nextIndex]
    }));
  };

  const distritosSemillas = Array.from(new Set(SEMILLAS_AGROECOLOGICAS_VIG.map((s) => s.distritoOrigen)));
  const distritosTalleres = Array.from(new Set(TALLERES_MUJERES_MONTANA.map((t) => t.distrito)));

  return (
    <div className="space-y-6">
      {/* Cabecera del Eje VIG-008 */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-6 text-stone-100 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-400">
          <span className="text-amber-400 font-bold">VIG-008 · EJE COOPERATIVAS</span>
          <span>·</span>
          <span>Épica #239 / Sub-issue #240</span>
          <span>·</span>
          <span className="text-stone-300">ADR-027 (Anti-PII)</span>
          <span>·</span>
          <span className="text-stone-300">ADR-035 (Procedencia)</span>
          <span>·</span>
          <span className="text-emerald-400">R9 (Trazabilidad Cripto)</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Cooperativas del Valle de Iglesia
            </h2>
            <p className="text-sm text-stone-300 mt-1 max-w-3xl leading-relaxed">
              Fichas institucionales con estado epistémico por campo, topología de segundo grado en la red FECOAGRO, Banco de Potencialidades del Bloque 9, trazabilidad de semillas agroecológicas y salvaguarda comunitaria de Mujeres de Montaña.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2 bg-stone-950/80 border border-stone-700/80 p-3 rounded-lg text-xs font-mono">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-amber-300 font-bold">Gobernanza ADR-027</div>
              <div className="text-stone-400 text-[10px]">Cero nombres civiles · Solo roles</div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navegación del Eje A */}
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-2">
        <button
          onClick={() => setSubSeccion('fichas')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subSeccion === 'fichas'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Fichas Institucionales ({COOPERATIVAS_RATIFICADAS_VIG.length})</span>
        </button>
        <button
          onClick={() => setSubSeccion('comparador')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subSeccion === 'comparador'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Sliders className="w-4 h-4 text-amber-400" />
          <span>Comparador Epistémico</span>
        </button>
        <button
          onClick={() => setSubSeccion('grafo')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subSeccion === 'grafo'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Network className="w-4 h-4" />
          <span>Grafo FECOAGRO (2° Grado)</span>
        </button>
        <button
          onClick={() => setSubSeccion('bloque9')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subSeccion === 'bloque9'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          <span>Bloque 9: Banco de Potencialidades</span>
        </button>
        <button
          onClick={() => setSubSeccion('trazabilidad')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subSeccion === 'trazabilidad'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Sprout className="w-4 h-4 text-emerald-500" />
          <span>Trazabilidad de Semillas & Cuencas</span>
        </button>
        <button
          onClick={() => setSubSeccion('mujeres')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subSeccion === 'mujeres'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Mujeres de Montaña ({TALLERES_MUJERES_MONTANA.length} Talleres)</span>
        </button>
      </div>

      {/* ---------------------------------------------------------------------- */}
      {/* 1. FICHAS INSTITUCIONALES CON ESTADOS EPISTÉMICOS POR CAMPO            */}
      {/* ---------------------------------------------------------------------- */}
      {subSeccion === 'fichas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna Izquierda: Selector de Cooperativas */}
          <div className="space-y-3 lg:col-span-1">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
              Entidades Cooperativas Ratificadas
            </span>
            {COOPERATIVAS_RATIFICADAS_VIG.map((coop) => {
              const isSelected = coopSeleccionada.id === coop.id;
              return (
                <button
                  key={coop.id}
                  onClick={() => setCoopSeleccionada(coop)}
                  className={`w-full text-left p-4 rounded-xl border transition-all text-xs flex flex-col justify-between ${
                    isSelected
                      ? 'bg-stone-900 text-white border-stone-900 ring-2 ring-stone-900/20 shadow-sm'
                      : 'bg-white text-stone-800 border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div className="font-bold text-sm mb-1">{coop.razonSocial}</div>
                  <div className="flex items-center gap-2 text-[11px] mb-2 text-stone-400">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{coop.distritoSede}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono border-t border-stone-700/30 pt-2">
                    <span className={isSelected ? 'text-stone-300' : 'text-stone-500'}>
                      Mat. INAES {coop.matriculaInaes.valor}
                    </span>
                    <span className="text-emerald-400 font-bold">✓ Validado</span>
                  </div>
                </button>
              );
            })}

            {/* Aviso Epistémico Institucional */}
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 space-y-2">
              <div className="flex items-center gap-2 font-bold text-stone-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Microcopia Epistémica Clave</span>
              </div>
              <p className="text-[11px] leading-relaxed text-stone-600">
                Los datos institucionales públicos se publican con procedencia legal. Los datos enriquecidos (fotografías, catálogo de productos, canales de contacto y personas) requieren <strong>consentimiento institucional formal</strong> de la asamblea cooperativa.
              </p>
            </div>

            {/* Panel de Descarga de Ficha Canónica */}
            <div className="p-4 rounded-xl bg-stone-900 text-stone-200 border border-stone-800 space-y-3">
              <div className="flex items-center gap-2 text-white font-bold text-xs">
                <FileCode className="w-4 h-4 text-amber-400" />
                <span>Exportación Criptográfica R9</span>
              </div>
              <p className="text-[11px] text-stone-400 leading-relaxed">
                Descargue el paquete canónico JSON firmado con SHA-256 e inventario completo de procedencias.
              </p>
              <button
                onClick={() => handleDescargarJsonFicha(coopSeleccionada)}
                className="w-full py-2 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-white font-mono text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Descargar Ficha Canónica (.json)</span>
              </button>
            </div>
          </div>

          {/* Columna Derecha: Detalle Campo por Campo */}
          <div className="lg:col-span-2 space-y-5 bg-white border border-stone-200 rounded-xl p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <span className="text-xs font-mono text-stone-500 uppercase tracking-wider block">
                  {coopSeleccionada.tipoEntidad}
                </span>
                <h3 className="text-xl font-bold text-stone-900 mt-0.5">
                  {coopSeleccionada.razonSocial}
                </h3>
                <p className="text-xs text-stone-600 mt-1">
                  {coopSeleccionada.sintesisVocacional}
                </p>
              </div>

              {/* Indicador de Consentimiento Institucional */}
              <div className="shrink-0 text-left sm:text-right">
                <span className="text-[10px] uppercase font-mono text-stone-400 block">
                  Consentimiento Institucional
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-amber-700 bg-amber-50 border border-amber-300 px-2.5 py-1 rounded-sm mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>pendiente</span>
                </span>
                <span className="text-[10px] text-stone-500 block mt-1">
                  Gestión DH en curso
                </span>
              </div>
            </div>

            {/* Grilla de Atributos con Estado Epistémico Propio */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500 block">
                Atributos Institucionales con Procedencia Individual (ADR-035)
              </span>

              <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg overflow-hidden text-xs">
                {/* 1. Matrícula INAES */}
                <div className="p-3.5 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Matrícula INAES:</span>
                    <span className="ml-2 font-mono font-bold text-stone-800 tabular-nums">
                      {coopSeleccionada.matriculaInaes.valor}
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Fuente: {coopSeleccionada.matriculaInaes.fuente} · {coopSeleccionada.matriculaInaes.fecha}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.matriculaInaes.estado)}</div>
                </div>

                {/* 2. Matrícula Provincial */}
                <div className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Matrícula Provincial:</span>
                    <span className="ml-2 font-mono font-bold text-stone-800 tabular-nums">
                      {coopSeleccionada.matriculaProvincial.valor}
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Fuente: {coopSeleccionada.matriculaProvincial.fuente} · {coopSeleccionada.matriculaProvincial.fecha}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.matriculaProvincial.estado)}</div>
                </div>

                {/* 3. Fecha de Constitución */}
                <div className="p-3.5 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Fecha de Constitución:</span>
                    <span className="ml-2 font-mono text-stone-800">
                      {coopSeleccionada.fechaConstitucion.valor}
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Fuente: {coopSeleccionada.fechaConstitucion.fuente} · {coopSeleccionada.fechaConstitucion.fecha}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.fechaConstitucion.estado)}</div>
                </div>

                {/* 4. Domicilio Publicado */}
                <div className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Domicilio Legal Publicado:</span>
                    <span className="ml-2 text-stone-800">
                      {coopSeleccionada.domicilioPublicado.valor}
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Fuente: {coopSeleccionada.domicilioPublicado.fuente} · {coopSeleccionada.domicilioPublicado.nota}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.domicilioPublicado.estado)}</div>
                </div>

                {/* 5. Socios Activos */}
                <div className="p-3.5 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Padrón de Socios Activos:</span>
                    <span className="ml-2 font-mono font-bold text-stone-800 tabular-nums">
                      {coopSeleccionada.sociosActivos.valor} asociados
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Fuente: {coopSeleccionada.sociosActivos.fuente} · {coopSeleccionada.sociosActivos.fecha}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.sociosActivos.estado)}</div>
                </div>

                {/* 6. Federación FECOAGRO */}
                <div className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Federación de 2° Grado:</span>
                    <span className="ml-2 text-stone-800">
                      {coopSeleccionada.federacion.valor}
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Afiliada desde: {coopSeleccionada.fechaAfiliacionFederacion.valor} · {coopSeleccionada.federacion.fuente}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.federacion.estado)}</div>
                </div>

                {/* 7. Estado de Vigencia INAES */}
                <div className="p-3.5 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Estado de Vigencia Registral INAES:</span>
                    <span className="ml-2 font-mono text-amber-800">
                      {coopSeleccionada.estadoVigenciaInaes.valor}
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Fuente: {coopSeleccionada.estadoVigenciaInaes.fuente} · {coopSeleccionada.estadoVigenciaInaes.nota}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.estadoVigenciaInaes.estado)}</div>
                </div>

                {/* 8. Habilitación Turística Ley 2400-T */}
                <div className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Habilitación Turística Ley Provincial 2400-T:</span>
                    <span className="ml-2 font-mono text-stone-600">
                      {coopSeleccionada.habilitacionTuristica2400T.valor}
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Fuente: {coopSeleccionada.habilitacionTuristica2400T.fuente} · {coopSeleccionada.habilitacionTuristica2400T.nota}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.habilitacionTuristica2400T.estado)}</div>
                </div>

                {/* 9. Productos Publicados */}
                <div className="p-3.5 bg-stone-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-stone-900">Productos Publicados en Plataforma:</span>
                    <span className="ml-2 font-mono font-bold text-stone-800 tabular-nums">
                      {coopSeleccionada.productosPublicadosCount.valor}
                    </span>
                    <div className="text-[11px] text-stone-500">
                      Fuente: {coopSeleccionada.productosPublicadosCount.fuente} · {coopSeleccionada.productosPublicadosCount.nota}
                    </div>
                  </div>
                  <div>{getEpistemicBadge(coopSeleccionada.productosPublicadosCount.estado)}</div>
                </div>
              </div>
            </div>

            {/* Estructura de Roles (Bloqueado por Diseño ADR-027) */}
            <div className="p-4 rounded-xl bg-stone-900 text-stone-200 border border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-xs uppercase tracking-wider text-white">
                    Consejo de Administración — Estructura de Roles (ADR-027)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2 py-0.5 rounded">
                  Nombres Bloqueados por Diseño
                </span>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                Conforme a la Ley 25.326 de Protección de Datos Personales y ADR-027, la plataforma no indexa ni visualiza identidades de personas físicas, asociadas o directivos. Solo se expone la tipología formal de cargos:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 font-mono text-xs">
                {coopSeleccionada.estructuraRoles.map((rol, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded bg-stone-800 border border-stone-700 text-stone-300 flex items-center gap-1.5"
                  >
                    <span className="text-amber-400 text-[10px]">●</span>
                    <span className="truncate">{rol}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Trazabilidad Criptográfica SHA-256 (Patrón R9) */}
            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="font-bold text-stone-800 font-mono text-[10px] uppercase">
                  Digest Canónico SHA-256 de la Ficha (R9)
                </span>
                <div className="font-mono text-[10px] text-stone-600 truncate max-w-md">
                  {coopSeleccionada.sha256Hash}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleCopyHash(coopSeleccionada.sha256Hash)}
                  className="px-3 py-1.5 rounded bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 flex items-center gap-1 text-[11px] font-mono font-medium transition-colors"
                >
                  {copiedHash ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-stone-500" />
                      <span>Copiar Hash</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDescargarJsonFicha(coopSeleccionada)}
                  className="px-3 py-1.5 rounded bg-stone-900 text-white hover:bg-stone-800 flex items-center gap-1 text-[11px] font-mono font-medium transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Exportar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 2. COMPARADOR EPISTÉMICO DIRECTO LADO A LADO                           */}
      {/* ---------------------------------------------------------------------- */}
      {subSeccion === 'comparador' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-stone-500 uppercase tracking-wider">
                  Auditoría Lado a Lado
                </span>
                <span className="text-xs text-stone-400">·</span>
                <span className="text-xs font-mono text-emerald-700 font-bold">R15 Honestidad Epistémica</span>
              </div>
              <h3 className="text-xl font-bold text-stone-900 mt-1">
                Comparador Epistémico de Entidades Cooperativas
              </h3>
              <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
                Contraste directo de los 9 campos institucionales. Cada celda exhibe su valor y su correspondiente estado epistémico canónico sin generalizaciones.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-xs divide-y divide-stone-200">
              <thead className="bg-stone-100 font-mono text-[11px] text-stone-700">
                <tr>
                  <th className="p-3 font-bold w-1/4">Campo Institucional</th>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((coop) => (
                    <th key={coop.id} className="p-3 font-bold">
                      <div className="text-stone-900 font-bold">{coop.razonSocial}</div>
                      <div className="text-[10px] text-stone-500 font-normal">{coop.distritoSede}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {/* Matrícula INAES */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Matrícula INAES</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <div className="font-mono font-bold text-stone-800">{c.matriculaInaes.valor}</div>
                      <div className="mt-1">{getEpistemicBadge(c.matriculaInaes.estado)}</div>
                    </td>
                  ))}
                </tr>

                {/* Matrícula Provincial */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Matrícula Provincial</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <div className="font-mono font-bold text-stone-800">{c.matriculaProvincial.valor}</div>
                      <div className="mt-1">{getEpistemicBadge(c.matriculaProvincial.estado)}</div>
                    </td>
                  ))}
                </tr>

                {/* Fecha Constitución */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Fecha de Constitución</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <div className="font-mono text-stone-800">{c.fechaConstitucion.valor}</div>
                      <div className="mt-1">{getEpistemicBadge(c.fechaConstitucion.estado)}</div>
                    </td>
                  ))}
                </tr>

                {/* Domicilio Publicado */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Domicilio Legal Publicado</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <div className="text-stone-800">{c.domicilioPublicado.valor}</div>
                      <div className="mt-1">{getEpistemicBadge(c.domicilioPublicado.estado)}</div>
                    </td>
                  ))}
                </tr>

                {/* Socios Activos */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Socios Activos (Padrón)</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <div className="font-mono font-bold text-stone-800">{c.sociosActivos.valor} asociados</div>
                      <div className="mt-1">{getEpistemicBadge(c.sociosActivos.estado)}</div>
                    </td>
                  ))}
                </tr>

                {/* Afiliación FECOAGRO */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Afiliación FECOAGRO</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <div className="font-mono text-stone-800">{c.fechaAfiliacionFederacion.valor}</div>
                      <div className="mt-1">{getEpistemicBadge(c.federacion.estado)}</div>
                    </td>
                  ))}
                </tr>

                {/* Vigencia INAES */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Vigencia Registral INAES</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <div className="font-mono text-amber-800">{c.estadoVigenciaInaes.valor}</div>
                      <div className="mt-1">{getEpistemicBadge(c.estadoVigenciaInaes.estado)}</div>
                    </td>
                  ))}
                </tr>

                {/* Ley 2400-T */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Habilitación Ley 2400-T</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <div className="font-mono text-stone-600">{c.habilitacionTuristica2400T.valor}</div>
                      <div className="mt-1">{getEpistemicBadge(c.habilitacionTuristica2400T.estado)}</div>
                    </td>
                  ))}
                </tr>

                {/* Consentimiento Institucional */}
                <tr>
                  <td className="p-3 font-semibold text-stone-900 bg-stone-50/50">Consentimiento Institucional</td>
                  {COOPERATIVAS_RATIFICADAS_VIG.map((c) => (
                    <td key={c.id} className="p-3">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded">
                        <Clock className="w-3 h-3" />
                        <span>{c.consentimientoInstitucional}</span>
                      </span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 3. VISTA FEDERACIÓN: GRAFO FECOAGRO (2° GRADO)                         */}
      {/* ---------------------------------------------------------------------- */}
      {subSeccion === 'grafo' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-stone-500 uppercase tracking-wider">
                    Red Federada de Segundo Grado
                  </span>
                  <span className="text-xs text-stone-400">·</span>
                  <span className="text-xs font-mono text-emerald-700 font-bold">✓ Validado Institucional</span>
                </div>
                <h3 className="text-xl font-bold text-stone-900 mt-1">
                  Grafo de Articulación FECOAGRO — Nodo Valle de Iglesia
                </h3>
                <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
                  FECOAGRO (fundada el 18-12-1992 bajo el programa de arraigo rural INTA de 1983) nuclea a cooperativas en los cinco valles sanjuaninos. El diseño visualiza exclusivamente los enlaces territoriales del departamento Iglesia y preserva el conteo provincial sin inventar entidades ajenas al nodo.
                </p>
              </div>

              {/* Contador de Cooperativas Fuera del Nodo (ADR-021) */}
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg text-left sm:text-right shrink-0">
                <span className="text-[10px] font-mono text-stone-500 uppercase block">
                  Provincia de San Juan (Fuera de Iglesia)
                </span>
                <span className="font-mono text-lg font-bold text-stone-900 tabular-nums">
                  {GRAFO_FECOAGRO.nodoCentral.cooperativasFueraDelNodo} cooperativas
                </span>
                <span className="text-[10px] text-stone-500 block">
                  En valles de Tulum, Ullum-Zonda, Jáchal y Calingasta
                </span>
              </div>
            </div>

            {/* Diagrama Interactivo de Red / Grafo */}
            <div className="p-6 rounded-xl bg-stone-950 text-stone-100 border border-stone-800 space-y-6">
              <div className="text-xs font-mono text-stone-400 flex items-center justify-between border-b border-stone-800 pb-3">
                <span className="text-amber-400 font-bold">TOPOLOGÍA DE ARISTAS FECHADAS Y CONEXIONES</span>
                <span>Haga clic en un nodo para auditar procedencia y documentos</span>
              </div>

              {/* Visualización Topológica SVG / Gráfico de Red */}
              <div className="relative py-4">
                <div className="flex flex-col lg:flex-row items-center justify-center gap-8">
                  {/* Nodo Central: FECOAGRO */}
                  <div className="w-full lg:w-72 p-5 rounded-xl bg-stone-900 border-2 border-emerald-500/80 text-center shadow-lg relative z-10">
                    <div className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/50 mb-2">
                      NODO CENTRAL · FEDERACIÓN 2° GRADO
                    </div>
                    <h4 className="text-base font-bold text-white leading-tight">
                      {GRAFO_FECOAGRO.nodoCentral.nombre}
                    </h4>
                    <div className="text-[11px] text-stone-300 mt-1">
                      {GRAFO_FECOAGRO.nodoCentral.razonCompleta}
                    </div>
                    <div className="mt-3 pt-3 border-t border-stone-800 font-mono text-[10px] text-stone-400 space-y-1 text-left">
                      <div>Constitución: {GRAFO_FECOAGRO.nodoCentral.fechaConstitucion} ✓</div>
                      <div>Origen: {GRAFO_FECOAGRO.nodoCentral.origen}</div>
                      <div>Valles: {GRAFO_FECOAGRO.nodoCentral.vallesProvincialesCubiertos.join(', ')}</div>
                    </div>
                  </div>

                  {/* Conector Visual */}
                  <div className="hidden lg:flex flex-col items-center justify-center text-stone-600">
                    <div className="w-16 h-0.5 bg-stone-700" />
                    <span className="text-[10px] font-mono text-amber-400 my-1">ARISTAS FECHADAS</span>
                    <div className="w-16 h-0.5 bg-stone-700" />
                  </div>

                  {/* Nodos de Iglesia */}
                  <div className="w-full lg:flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 z-10">
                    {GRAFO_FECOAGRO.entidadesValleIglesia.map((entidad) => {
                      const isSelected = nodoGrafoSeleccionado === entidad.id;
                      const arista = GRAFO_FECOAGRO.aristas.find((a) => a.destinoId === entidad.id);
                      return (
                        <button
                          key={entidad.id}
                          onClick={() => setNodoGrafoSeleccionado(entidad.id)}
                          className={`text-left p-4 rounded-xl border transition-all ${
                            isSelected
                              ? 'bg-stone-900 border-amber-400 ring-2 ring-amber-400/30'
                              : 'bg-stone-900/60 border-stone-800 hover:border-stone-700'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-mono text-stone-400 uppercase">
                              {entidad.tipoEntidad}
                            </span>
                            {getEpistemicBadge(entidad.estadoEpistemico)}
                          </div>
                          <div className="font-bold text-sm text-white mb-1">
                            {entidad.nombre}
                          </div>
                          <div className="text-[11px] text-stone-400 line-clamp-2 mb-3">
                            {entidad.notas}
                          </div>
                          {arista && (
                            <div className="p-2 rounded bg-stone-950/70 border border-stone-800 font-mono text-[10px] space-y-0.5">
                              <div className="text-amber-300 font-bold">
                                Arista: {arista.tipoRelacion.replace('_', ' ')}
                              </div>
                              <div className="text-stone-400">
                                Afiliada desde: {arista.fecha}
                              </div>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Detalle del Nodo Seleccionado en el Grafo */}
              {(() => {
                const entidadActual = GRAFO_FECOAGRO.entidadesValleIglesia.find(
                  (e) => e.id === nodoGrafoSeleccionado
                );
                const aristaActual = GRAFO_FECOAGRO.aristas.find(
                  (a) => a.destinoId === nodoGrafoSeleccionado
                );
                if (!entidadActual) return null;
                return (
                  <div className="p-4 rounded-lg bg-stone-900 border border-stone-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{entidadActual.nombre}</span>
                        <span>·</span>
                        <span className="text-stone-400 font-mono">{entidadActual.tipoEntidad}</span>
                      </div>
                      <div>{getEpistemicBadge(entidadActual.estadoEpistemico)}</div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] pt-1">
                      <div>
                        <span className="text-stone-500 block">Procedencia Acreditada:</span>
                        <span className="text-stone-300 font-mono">{entidadActual.procedencia}</span>
                      </div>
                      <div>
                        <span className="text-stone-500 block">Instrumento de Respaldo de la Arista:</span>
                        <span className="text-stone-300 font-mono">{aristaActual?.documentoRespaldo}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 4. VISTA BLOQUE 9: BANCO DE POTENCIALIDADES (OPORTUNIDADES VIG)         */}
      {/* ---------------------------------------------------------------------- */}
      {subSeccion === 'bloque9' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-stone-500 uppercase tracking-wider">
                    Contratos Reales Bloque 9
                  </span>
                  <span className="text-xs text-stone-400">·</span>
                  <span className="text-xs font-mono text-stone-700">10 Tipos · Ciclo de 10 Estados</span>
                </div>
                <h3 className="text-xl font-bold text-stone-900 mt-1">
                  Banco de Potencialidades & Oportunidades del Valle
                </h3>
                <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
                  Sistema de registro de brechas territoriales, alianzas y oportunidades comunitarias. La plataforma presenta la demanda y la potencialidad pero <strong>nunca intermedia dinero, precios ni transacciones comerciales</strong> (R15).
                </p>
              </div>

              {/* Filtro por Tipo */}
              <div className="flex items-center gap-2 text-xs">
                <Filter className="w-4 h-4 text-stone-400" />
                <select
                  value={filtroTipoOp}
                  onChange={(e) => setFiltroTipoOp(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-stone-800"
                >
                  <option value="todos">Todos los tipos ({OPORTUNIDADES_BLOQUE_9_VIG.length})</option>
                  <option value="market_gap">Brecha de Mercado (Market Gap)</option>
                  <option value="partnership_opportunity">Alianza (Partnership)</option>
                  <option value="heritage_conservation">Patrimonio (Heritage)</option>
                  <option value="supply_chain_link">Cadena de Suministro (Supply Chain)</option>
                </select>
              </div>
            </div>

            {/* Regla Semántica Destacada */}
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300 text-xs text-amber-950 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Regla Semántica Innegociable del Bloque 9:</span>
                <p className="text-[11px] text-amber-900 leading-relaxed mt-0.5">
                  &ldquo;Registro comunitario sujeto a revisión — la validación es un estado del registro administrativo de la oportunidad, jamás del territorio ni de las personas.&rdquo;
                </p>
              </div>
            </div>

            {/* Listado de Oportunidades */}
            <div className="space-y-4">
              {OPORTUNIDADES_BLOQUE_9_VIG
                .filter((op) => filtroTipoOp === 'todos' || op.tipo === filtroTipoOp)
                .map((op) => {
                  const estadoCicloSimulado = simulacionEstadoCiclo[op.id] || op.estadoCiclo;
                  return (
                    <div
                      key={op.id}
                      className="border border-stone-200 rounded-xl p-5 bg-stone-50/40 hover:bg-white transition-all space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 font-mono font-bold text-[10px]">
                              {op.tipoLabel}
                            </span>
                            <span className="text-stone-400">·</span>
                            <span className="font-mono text-stone-600 text-[11px]">
                              Distrito: {op.distritoAfectado}
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-stone-900 leading-snug">
                            {op.titulo}
                          </h4>
                        </div>
                        <div>{getEpistemicBadge(op.estadoEpistemico)}</div>
                      </div>

                      <p className="text-xs text-stone-700 leading-relaxed">
                        {op.resumen}
                      </p>

                      {/* Simulador Cívico de Ciclo de Vida (DEMO STAGE) */}
                      <div className="p-3.5 bg-stone-100 rounded-lg border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-900 font-mono text-[10px] uppercase">
                              Ciclo de Vida Formal (10 Estados):
                            </span>
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-mono font-bold text-[10px] border border-amber-300">
                              Estado actual: {estadoCicloSimulado}
                            </span>
                          </div>
                          <div className="text-[10px] text-stone-500 font-mono">
                            detected → under_review → validated → prioritized → matching → in_execution → completed
                          </div>
                        </div>

                        <button
                          onClick={() => avanzarCicloSimulado(op.id)}
                          className="px-3 py-1.5 rounded-lg bg-stone-900 text-white hover:bg-stone-800 transition-colors flex items-center gap-1.5 text-xs font-mono font-semibold shrink-0"
                        >
                          <Activity className="w-3.5 h-3.5 text-amber-400" />
                          <span>Simular Siguiente Estado [DEMO]</span>
                        </button>
                      </div>

                      {/* Evidencia Obligatoria Visible */}
                      <div className="p-3.5 rounded-lg bg-white border border-stone-200 space-y-1 text-xs">
                        <div className="flex items-center gap-2 text-stone-500 font-mono text-[10px] uppercase">
                          <FileText className="w-3.5 h-3.5 text-stone-400" />
                          <span>Evidencia Obligatoria Verificable</span>
                          <span>·</span>
                          <span>Tipo: {op.evidenciaObligatoria.tipoEvidencia}</span>
                          <span>·</span>
                          <span>{op.evidenciaObligatoria.fecha}</span>
                        </div>
                        <div className="font-medium text-stone-800 text-[11px] italic">
                          &ldquo;{op.evidenciaObligatoria.cita}&rdquo;
                        </div>
                        <div className="text-[10px] text-stone-500">
                          Fuente documentada: {op.evidenciaObligatoria.fuente}
                        </div>
                      </div>

                      {/* Actores y Consentimientos (Sin PII) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                        <div>
                          <span className="text-[11px] font-bold text-stone-700 block mb-1">
                            Actores con Consentimiento Granular (Roles sin PII):
                          </span>
                          <div className="space-y-1 font-mono text-[11px]">
                            {op.actoresInvolucrados.map((actor, idx) => (
                              <div key={idx} className="flex items-center justify-between text-stone-600">
                                <span>• {actor.rol} ({actor.entidad})</span>
                                <span className="text-amber-700 font-semibold text-[10px]">
                                  [{actor.consentimiento}]
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-[11px] font-bold text-stone-700 block mb-1">
                            Impacto Territorial Proyectado:
                          </span>
                          <p className="text-[11px] text-stone-600 leading-relaxed">
                            {op.impactoEsperado}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 5. VISTA TRAZABILIDAD DE SEMILLAS & CUENCAS HÍDRICAS (TAREA R5 #240)    */}
      {/* ---------------------------------------------------------------------- */}
      {subSeccion === 'trazabilidad' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
            <div>
              <span className="text-xs font-mono text-stone-500 uppercase tracking-wider block">
                Soberanía en Semillas de Altura · Tarea R5
              </span>
              <h3 className="text-xl font-bold text-stone-900 mt-1">
                Matriz de Trazabilidad de Germoplasma & Turnados de Riego
              </h3>
              <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
                Vinculación directa entre el banco de multiplicación de semillas de las cooperativas de Iglesia (Tudcum y Las Flores) y los derechos ancestrales de riego de las juntas de regantes por cuenca hídrica.
              </p>
            </div>

            {/* Filtro por Distrito */}
            <div className="flex items-center gap-2 text-xs">
              <Filter className="w-4 h-4 text-stone-400" />
              <select
                value={filtroDistritoSemilla}
                onChange={(e) => setFiltroDistritoSemilla(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-stone-800"
              >
                <option value="todos">Todos los distritos ({SEMILLAS_AGROECOLOGICAS_VIG.length})</option>
                {distritosSemillas.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SEMILLAS_AGROECOLOGICAS_VIG
              .filter((s) => filtroDistritoSemilla === 'todos' || s.distritoOrigen === filtroDistritoSemilla)
              .map((semilla) => (
                <div
                  key={semilla.id}
                  className="p-5 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-white transition-all space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-bold uppercase">
                        {semilla.cultivo}
                      </span>
                      <h4 className="font-bold text-stone-900 text-sm mt-1">
                        {semilla.variedadTradicional}
                      </h4>
                    </div>
                    {getEpistemicBadge(semilla.estadoEpistemico)}
                  </div>

                  <div className="space-y-1.5 font-mono text-[11px] text-stone-700 bg-white p-3 rounded-lg border border-stone-200">
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500">Cooperativa custodia:</span>
                      <span className="font-bold text-stone-900">{semilla.cooperativaCustodia}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500">Distrito de origen:</span>
                      <span className="text-stone-800">{semilla.distritoOrigen}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500">Altitud óptima:</span>
                      <span className="text-stone-800 font-bold tabular-nums">{semilla.altitudOptimaMsnm} msnm</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500">Ciclo vegetativo:</span>
                      <span className="text-stone-800 tabular-nums">{semilla.cicloVegetativoDias} días</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500">Época de siembra:</span>
                      <span className="text-stone-800">{semilla.epocaSiembra}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-stone-500">Tolerancia a heladas:</span>
                      <span className="text-emerald-700 font-semibold">{semilla.toleranciaHeladas}</span>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px]">
                    <span className="font-bold text-stone-700 block">Turnado de Riego / Cuenca:</span>
                    <div className="text-stone-600 bg-stone-100 p-2 rounded text-[10px] font-mono">
                      {semilla.turnadoRiegoCuenca}
                    </div>
                  </div>

                  <div className="text-[10px] text-stone-500 pt-1 font-mono">
                    Procedencia: {semilla.procedenciaBanco}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 6. EXTENSIÓN PATRIMONIO VIVO: MUJERES DE MONTAÑA (SIN PII)              */}
      {/* ---------------------------------------------------------------------- */}
      {subSeccion === 'mujeres' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-stone-500 uppercase tracking-wider">
                    Patrimonio Vivo Artesanal
                  </span>
                  <span className="text-xs text-stone-400">·</span>
                  <span className="text-xs font-mono text-emerald-700 font-bold">Hecho Público Casa de San Juan (29-09-2026) ✓</span>
                </div>
                <h3 className="text-xl font-bold text-stone-900 mt-1">
                  Red Territorial de Talleres Mujeres de Montaña
                </h3>
                <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
                  Panel de 12 emprendimientos artesanales y textiles bajo la categoría <code>candidate_provider</code> / <code>unverified</code>. Conforme a la salvaguarda <strong>ADR-027</strong>, se publican exclusivamente los nombres institucionales de los talleres y sus roles colectivos; los nombres personales quedan bloqueados por diseño.
                </p>
              </div>

              {/* Filtro por Distrito */}
              <div className="flex items-center gap-2 text-xs">
                <Filter className="w-4 h-4 text-stone-400" />
                <select
                  value={filtroDistritoTaller}
                  onChange={(e) => setFiltroDistritoTaller(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-stone-800"
                >
                  <option value="todos">Todos los distritos ({TALLERES_MUJERES_MONTANA.length})</option>
                  {distritosTalleres.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Grilla de los 12 Talleres */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {TALLERES_MUJERES_MONTANA
                .filter((t) => filtroDistritoTaller === 'todos' || t.distrito === filtroDistritoTaller)
                .map((taller) => (
                  <div
                    key={taller.id}
                    className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-white transition-all space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-stone-900 text-sm">
                          {taller.nombreTaller}
                        </div>
                        <div className="flex items-center gap-1.5 text-stone-500 text-[11px] font-mono mt-0.5">
                          <MapPin className="w-3 h-3 text-stone-400" />
                          <span>Distrito: {taller.distrito}</span>
                        </div>
                      </div>
                      {getEpistemicBadge(taller.estadoPasaporteTuristico)}
                    </div>

                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {taller.especialidad}
                    </p>

                    <div className="pt-2 border-t border-stone-200/60 space-y-1.5 text-[10px] font-mono">
                      <div className="flex items-center justify-between text-stone-500">
                        <span>Categoría:</span>
                        <span className="text-stone-800 font-semibold">{taller.categoriaPrestador}</span>
                      </div>
                      <div className="flex items-center justify-between text-stone-500">
                        <span>Verificación:</span>
                        <span className="text-amber-700 font-semibold">{taller.estadoVerificacion}</span>
                      </div>
                      <div className="text-stone-500 pt-1">
                        <span className="font-bold text-stone-700">Roles colectivos: </span>
                        <span>{taller.rolesParticipantes.join(' · ')}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
