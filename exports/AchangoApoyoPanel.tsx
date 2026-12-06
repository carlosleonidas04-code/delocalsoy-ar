import React, { useState } from 'react';
import {
  FICHA_PATRIMONIAL_ACHANGO,
  TIMELINE_OBSERVACIONES_ACHANGO,
  CUSTODIA_ACHANGO,
  MAPA_ACTORES_RESCATE_ACHANGO,
  PATRIMONIO_VIVO_ACHANGO,
  SHOWCASE_HONESTO_ACHANGO,
  ObservacionEstadoAchango,
  generarPayloadDossierAchango
} from './achangoData';
import { EstadoEpistemico } from './cooperativasVigData';
import {
  Landmark,
  Clock,
  Shield,
  Users,
  Compass,
  AlertTriangle,
  FileCheck2,
  Lock,
  Layers,
  MapPin,
  Flame,
  CheckCircle2,
  ExternalLink,
  Info,
  Calendar,
  AlertCircle,
  PlusCircle,
  Check,
  Key,
  ShieldAlert,
  Download,
  FileCode,
  Sparkles,
  HelpCircle,
  Copy
} from 'lucide-react';

export const AchangoApoyoPanel: React.FC = () => {
  const [subVista, setSubVista] = useState<'patrimonio' | 'anatomia' | 'timeline' | 'custodia' | 'actores' | 'nudo' | 'showcase'>('patrimonio');
  const [observacionFiltro, setObservacionFiltro] = useState<string>('todos');
  const [tinteSeleccionado, setTinteSeleccionado] = useState<number>(0);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  // Estado local para simulador cívico de nueva observación testimonial (DEMO STAGE)
  const [mostrarSimuladorObs, setMostrarSimuladorObs] = useState<boolean>(false);
  const [demoElemento, setDemoElemento] = useState<'cornisas' | 'techos_maderos' | 'muros_adobe' | 'revestimiento'>('techos_maderos');
  const [demoTexto, setDemoTexto] = useState<string>('Observación de desprendimiento de revoque exterior en fachada oeste por viento zonda.');
  const [demoChecklist, setDemoChecklist] = useState({
    grietas: true,
    cornisasArruinadas: false,
    maderosCedidos: true,
    filtracionBarro: false,
    erosionBasal: false
  });
  const [listaObservaciones, setListaObservaciones] = useState<ObservacionEstadoAchango[]>(TIMELINE_OBSERVACIONES_ACHANGO);
  const [mensajeExitoDemo, setMensajeExitoDemo] = useState<string | null>(null);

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

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleDescargarDossier = () => {
    const payload = generarPayloadDossierAchango(FICHA_PATRIMONIAL_ACHANGO, listaObservaciones);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dossier-patrimonial-achango-mhn-r9.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAgregarObservacionDemo = (e: React.FormEvent) => {
    e.preventDefault();
    const nuevaObs: ObservacionEstadoAchango = {
      id: `obs-demo-${Date.now()}`,
      fecha: new Date().toISOString().split('T')[0],
      elementoEstructural: demoElemento,
      elementoLabel: demoElemento === 'techos_maderos' ? 'Cubierta y Maderos' : demoElemento === 'cornisas' ? 'Cornisas y Aleros' : demoElemento === 'muros_adobe' ? 'Muros de Adobe' : 'Revestimiento',
      hallazgoTestimonial: demoTexto,
      fuenteTestimonio: 'Registro Cívico Testimonial [DEMO STAGE]',
      tipoRegistro: 'testimonio_comunitario',
      estadoEpistemico: 'pendiente',
      advertenciaEpistemica: 'Registro de etapa demo — testimonio ciudadano sujeto a revisión técnica de la CNM.',
      checklistPatologias: { ...demoChecklist }
    };

    setListaObservaciones([nuevaObs, ...listaObservaciones]);
    setMensajeExitoDemo('Observación testimonial agregada localmente al stage con estado Pendiente ◐. No se altera la base canónica.');
    setTimeout(() => setMensajeExitoDemo(null), 4000);
    setMostrarSimuladorObs(false);
  };

  return (
    <div className="space-y-6">
      {/* ---------------------------------------------------------------------- */}
      {/* CABECERA & MANIFIESTO DE ROL HONESTO (INNEGOCIABLE VIG-009)             */}
      {/* ---------------------------------------------------------------------- */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-6 text-stone-100 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-400">
          <span className="text-amber-400 font-bold">VIG-009 · SISTEMA DE APOYO A ACHANGO</span>
          <span>·</span>
          <span>Épica #239 / Sub-issue #241</span>
          <span>·</span>
          <span className="text-emerald-400 font-semibold">MHN Ley Nacional N° 24.790 (1997)</span>
          <span>·</span>
          <span className="text-stone-300">ADR-036 (Modo Protegido)</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Capilla de Achango — Resguardo Cívico e Información Honesta
            </h2>
            <p className="text-stone-400 text-xs font-mono mt-1">
              Paraje Achango, Distrito Las Flores, Departamento Iglesia · Punto Público Generalizado (BAHRA 70049A00): −30.2894, −69.1978 (SRID 4326)
            </p>
          </div>
          <button
            onClick={handleDescargarDossier}
            className="px-3.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 border border-stone-700 text-white font-mono text-xs flex items-center gap-2 transition-colors shrink-0"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Descargar Dossier Criptográfico R9 (.json)</span>
          </button>
        </div>

        {/* Manifiesto Institucional de Cero Recaudación */}
        <div className="p-4 rounded-xl bg-stone-950 border border-amber-500/40 space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
            <Shield className="w-4 h-4 text-amber-400" />
            <span>Definición Honesta del Rol de la Plataforma (VIG-009)</span>
          </div>
          <p className="text-xs text-stone-200 leading-relaxed font-sans">
            &ldquo;La plataforma <strong>no recauda fondos, no hace promesas de restauración y no maneja dinero</strong>. El rescate que aporta es: <strong>información honesta + visibilidad estructurada + trazabilidad</strong> — que el estado real sea público y verificable, que las necesidades y alianzas queden registradas con evidencia, y que cada gestión deje traza inmutable.&rdquo;
          </p>
          <div className="pt-2 border-t border-stone-800 flex flex-wrap items-center gap-4 text-[11px] font-mono text-stone-400">
            <span className="text-rose-400">✕ Sin botones de donación</span>
            <span>·</span>
            <span className="text-rose-400">✕ Sin metas financieras</span>
            <span>·</span>
            <span className="text-rose-400">✕ Sin intermediación de fondos</span>
            <span>·</span>
            <span className="text-emerald-400">✓ 100% Trazabilidad y Evidencia</span>
          </div>
        </div>
      </div>

      {/* Sub-navegación del Eje B */}
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-2">
        <button
          onClick={() => setSubVista('patrimonio')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subVista === 'patrimonio'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>Ficha Patrimonial MHN</span>
        </button>
        <button
          onClick={() => setSubVista('anatomia')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subVista === 'anatomia'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Compass className="w-4 h-4 text-amber-400" />
          <span>Anatomía de Tierra Cruda</span>
        </button>
        <button
          onClick={() => setSubVista('timeline')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subVista === 'timeline'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Timeline de Estado ({listaObservaciones.length})</span>
        </button>
        <button
          onClick={() => setSubVista('custodia')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subVista === 'custodia'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Custodia por Rol (Sin PII)</span>
        </button>
        <button
          onClick={() => setSubVista('actores')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subVista === 'actores'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Mapa de Actores ({MAPA_ACTORES_RESCATE_ACHANGO.length} Vías)</span>
        </button>
        <button
          onClick={() => setSubVista('nudo')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subVista === 'nudo'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Atlas Botánico del Nudo</span>
        </button>
        <button
          onClick={() => setSubVista('showcase')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            subVista === 'showcase'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Showcase Honesto</span>
        </button>
      </div>

      {/* ---------------------------------------------------------------------- */}
      {/* 1. SUB-VISTA FICHA PATRIMONIAL & ANATOMÍA DE ADOBE (VIG-004 / VIG-009)  */}
      {/* ---------------------------------------------------------------------- */}
      {subVista === 'patrimonio' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-stone-200">
                <div>
                  <span className="text-xs font-mono text-stone-500 uppercase tracking-wider block">
                    {FICHA_PATRIMONIAL_ACHANGO.categoriaLegal}
                  </span>
                  <h3 className="text-xl font-bold text-stone-900 mt-0.5">
                    {FICHA_PATRIMONIAL_ACHANGO.denominacion}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 mt-1">
                    <span className="font-semibold text-stone-800">{FICHA_PATRIMONIAL_ACHANGO.leyDeclaratoria} (1997)</span>
                    <span>·</span>
                    <span>Monumento Histórico Nacional (Capilla, Caseríos y Cementerio)</span>
                    <span>·</span>
                    <span className="text-emerald-700 font-bold font-mono">✓ Validado T1</span>
                  </div>
                </div>

                <div className="shrink-0">
                  {getEpistemicBadge(FICHA_PATRIMONIAL_ACHANGO.estadoGlobalConservacion.estado)}
                </div>
              </div>

              {/* Sistema Constructivo */}
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-stone-800 uppercase tracking-wider block">
                  Fábrica y Sistema Constructivo Tradicional
                </span>
                <p className="text-stone-700 leading-relaxed bg-stone-50 p-4 rounded-lg border border-stone-200">
                  {FICHA_PATRIMONIAL_ACHANGO.sistemaConstructivo}
                </p>
              </div>

              {/* Datación Histórica con Divergencias Documentadas */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                    Datación Histórica — Divergencias Documentadas (ADR-035)
                  </span>
                  <span className="text-[10px] font-mono text-stone-500">
                    Prohibido promediar fechas
                  </span>
                </div>
                <div className="space-y-2.5">
                  {FICHA_PATRIMONIAL_ACHANGO.fechadosDivergentes.map((fechado, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border border-stone-200 bg-white space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{fechado.origen}</span>
                        {getEpistemicBadge(fechado.estado)}
                      </div>
                      <div className="font-mono font-semibold text-amber-900 text-sm">
                        {fechado.datacion}
                      </div>
                      <div className="text-[11px] text-stone-500">
                        Fuente: {fechado.fuente}
                      </div>
                      <div className="text-[11px] text-stone-600 italic">
                        {fechado.nota}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Columna Lateral: Salvaguardas Geoespaciales y Modo Protegido */}
          <div className="space-y-4">
            <div className="p-5 rounded-xl bg-stone-900 text-stone-100 border border-stone-800 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-amber-400">
                <Lock className="w-4 h-4" />
                <span>Modo Protegido Activo (ADR-036)</span>
              </div>
              <p className="text-stone-300 leading-relaxed text-[11px]">
                {FICHA_PATRIMONIAL_ACHANGO.sensibleNota}
              </p>
              <div className="p-3 rounded bg-stone-950 border border-stone-800 font-mono text-[10px] space-y-1 text-stone-400">
                <div className="text-stone-300 font-bold">Punto Público Generalizado (BAHRA 70049A00):</div>
                <div>Latitud Paraje: {FICHA_PATRIMONIAL_ACHANGO.puntoPublicoAutorizado.lat}</div>
                <div>Longitud Paraje: {FICHA_PATRIMONIAL_ACHANGO.puntoPublicoAutorizado.lng}</div>
                <div>SRID: {FICHA_PATRIMONIAL_ACHANGO.puntoPublicoAutorizado.srid} (WGS-84)</div>
                <div className="text-emerald-400 pt-1">Sensibilidad: sin_relevamiento (Coordenadas exactas del activo omitidas)</div>
              </div>
              <div className="text-[10px] text-amber-300/80 italic">
                Regla ADR-036: Solo punto público del paraje. Cero coordenadas exactas del templo, cementerio, corrales ni caseríos.
              </div>
            </div>

            <div className="p-5 rounded-xl bg-white border border-stone-200 shadow-xs space-y-2 text-xs">
              <span className="font-bold text-stone-900 block">Diagnóstico Epistémico Global:</span>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                {FICHA_PATRIMONIAL_ACHANGO.estadoGlobalConservacion.microcopia}
              </p>
              <div className="pt-2 border-t border-stone-100 text-[10px] font-mono text-amber-800 font-bold">
                Categoría: {FICHA_PATRIMONIAL_ACHANGO.estadoGlobalConservacion.etiqueta}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-stone-900 text-stone-200 border border-stone-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-white font-bold text-xs">
                <FileCode className="w-4 h-4 text-emerald-400" />
                <span>Integridad Inmutable R9</span>
              </div>
              <div className="font-mono text-[10px] text-stone-400 break-all bg-stone-950 p-2 rounded">
                sha256:d8a5712f9b8417c8091ec1b45289de6d3a81f3b39c09d57a264a9ef4e11c8c50
              </div>
              <button
                onClick={handleDescargarDossier}
                className="w-full mt-2 py-2 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-white font-mono text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Exportar Dossier Completo (.json)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 2. SUB-VISTA ANATOMÍA DE TIERRA CRUDA & SECCIÓN ARQUITECTÓNICA         */}
      {/* ---------------------------------------------------------------------- */}
      {subVista === 'anatomia' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-6">
          <div className="pb-4 border-b border-stone-200">
            <span className="text-xs font-mono text-stone-500 uppercase tracking-wider block">
              Arquitectura de Tierra y Madera Andina
            </span>
            <h3 className="text-xl font-bold text-stone-900 mt-1">
              Anatomía Estructural de la Capilla de Achango
            </h3>
            <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
              Desglose pormenorizado de los componentes arquitectónicos de adobe, madera de algarrobo y cubierta tradicional. Cada elemento incluye dimensiones reales y prioridad de atención preventiva.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FICHA_PATRIMONIAL_ACHANGO.anatomiaElementos.map((elem) => (
              <div
                key={elem.id}
                className="p-5 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-white transition-all space-y-3 flex flex-col justify-between text-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      elem.prioridadAtencion === 'critica'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}>
                      Prioridad: {elem.prioridadAtencion}
                    </span>
                    {getEpistemicBadge(elem.estadoEpistemico)}
                  </div>
                  <h4 className="font-bold text-stone-900 text-base">{elem.elemento}</h4>
                  <div className="p-2.5 rounded bg-white border border-stone-200 font-mono text-[11px] text-stone-700 space-y-1">
                    <div><strong>Dimensiones:</strong> {elem.dimensiones}</div>
                    <div><strong>Materialidad:</strong> {elem.materialidad}</div>
                  </div>
                  <p className="text-stone-700 leading-relaxed text-[11px] pt-1">
                    {elem.diagnosticoTestimonial}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 3. SUB-VISTA LÍNEA DE TIEMPO DE OBSERVACIONES (APPEND-ONLY)             */}
      {/* ---------------------------------------------------------------------- */}
      {subVista === 'timeline' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-stone-500 uppercase tracking-wider">
                  Patrón Testimonio → Corroborado (CORE-005 / ADR-038)
                </span>
                <span className="text-xs text-stone-400">·</span>
                <span className="text-xs font-mono text-amber-700 font-bold">Línea de Tiempo Append-Only</span>
              </div>
              <h3 className="text-xl font-bold text-stone-900 mt-1">
                Línea de Tiempo de Observaciones del Estado Estructural
              </h3>
              <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
                Registro inmutable de inspecciones, testimonios y gestiones oficiales. Cada observación vincula evidencia, fecha y checklist patológico desagregado.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setMostrarSimuladorObs(!mostrarSimuladorObs)}
                className="px-3.5 py-1.5 rounded-lg bg-stone-900 text-white hover:bg-stone-800 transition-colors text-xs font-mono font-semibold flex items-center gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Registrar Observación [DEMO]</span>
              </button>

              {/* Filtro por Elemento */}
              <select
                value={observacionFiltro}
                onChange={(e) => setObservacionFiltro(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-stone-800"
              >
                <option value="todos">Todos los elementos ({listaObservaciones.length})</option>
                <option value="cornisas">Cornisas y Aleros</option>
                <option value="techos_maderos">Cubierta y Maderos</option>
                <option value="muros_adobe">Muros de Adobe</option>
                <option value="gestion_institucional">Gestión Institucional</option>
              </select>
            </div>
          </div>

          {mensajeExitoDemo && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 text-xs font-mono flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{mensajeExitoDemo}</span>
            </div>
          )}

          {/* Formulario Simulador de Observación (DEMO STAGE) */}
          {mostrarSimuladorObs && (
            <form
              onSubmit={handleAgregarObservacionDemo}
              className="p-5 rounded-xl bg-stone-100 border border-stone-300 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between border-b border-stone-300 pb-2">
                <span className="font-bold text-stone-900 font-mono uppercase text-xs">
                  Simulador de Registro Testimonial Cívico (R15 · Sin Escritura Backend)
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-mono text-[10px] font-bold border border-amber-300">
                  DEMO STAGE
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Elemento estructural:</label>
                  <select
                    value={demoElemento}
                    onChange={(e: any) => setDemoElemento(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs"
                  >
                    <option value="techos_maderos">Cubierta y Maderos</option>
                    <option value="cornisas">Cornisas y Aleros</option>
                    <option value="muros_adobe">Muros de Adobe</option>
                    <option value="revestimiento">Revestimiento de Barro</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Checklist de patologías detectadas:</label>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer font-mono text-[11px]">
                      <input
                        type="checkbox"
                        checked={demoChecklist.grietas}
                        onChange={(e) => setDemoChecklist({ ...demoChecklist, grietas: e.target.checked })}
                        className="rounded text-stone-900"
                      />
                      <span>Grietas</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-mono text-[11px]">
                      <input
                        type="checkbox"
                        checked={demoChecklist.cornisasArruinadas}
                        onChange={(e) => setDemoChecklist({ ...demoChecklist, cornisasArruinadas: e.target.checked })}
                        className="rounded text-stone-900"
                      />
                      <span>Cornisas</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-mono text-[11px]">
                      <input
                        type="checkbox"
                        checked={demoChecklist.maderosCedidos}
                        onChange={(e) => setDemoChecklist({ ...demoChecklist, maderosCedidos: e.target.checked })}
                        className="rounded text-stone-900"
                      />
                      <span>Maderos</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-mono text-[11px]">
                      <input
                        type="checkbox"
                        checked={demoChecklist.filtracionBarro}
                        onChange={(e) => setDemoChecklist({ ...demoChecklist, filtracionBarro: e.target.checked })}
                        className="rounded text-stone-900"
                      />
                      <span>Filtración</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer font-mono text-[11px]">
                      <input
                        type="checkbox"
                        checked={demoChecklist.erosionBasal}
                        onChange={(e) => setDemoChecklist({ ...demoChecklist, erosionBasal: e.target.checked })}
                        className="rounded text-stone-900"
                      />
                      <span>Erosión</span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Descripción del testimonio visual:</label>
                <textarea
                  rows={2}
                  value={demoTexto}
                  onChange={(e) => setDemoTexto(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-stone-300 bg-white text-stone-800 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMostrarSimuladorObs(false)}
                  className="px-3 py-1.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-stone-900 text-white hover:bg-stone-800 font-mono font-semibold"
                >
                  Incorporar al Timeline Local
                </button>
              </div>
            </form>
          )}

          {/* Timeline Vertical */}
          <div className="relative pl-6 sm:pl-8 border-l-2 border-stone-200 space-y-6">
            {listaObservaciones
              .filter((obs) => observacionFiltro === 'todos' || obs.elementoEstructural === observacionFiltro)
              .map((obs) => (
                <div key={obs.id} className="relative group">
                  {/* Hito en la línea */}
                  <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-stone-900 border-2 border-white ring-2 ring-stone-300" />

                  <div className="p-5 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-white transition-all space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="font-bold text-stone-900">{obs.fecha}</span>
                        <span className="text-stone-400">·</span>
                        <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 text-[10px] font-semibold">
                          {obs.elementoLabel}
                        </span>
                      </div>
                      <div>{getEpistemicBadge(obs.estadoEpistemico)}</div>
                    </div>

                    <p className="text-xs text-stone-800 font-medium leading-relaxed">
                      {obs.hallazgoTestimonial}
                    </p>

                    {/* Advertencia Epistémica Rigurosa */}
                    {obs.advertenciaEpistemica && (
                      <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Advertencia Epistémica: </span>
                          <span>{obs.advertenciaEpistemica}</span>
                        </div>
                      </div>
                    )}

                    {/* Checklist Estructurado de Patologías */}
                    <div className="pt-2 border-t border-stone-200/60">
                      <span className="text-[10px] uppercase font-mono font-bold text-stone-500 block mb-1.5">
                        Checklist Patológico Estructurado por Inspección:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[10px] font-mono">
                        <div className={`p-1.5 rounded text-center border ${obs.checklistPatologias.grietas ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
                          Grietas: {obs.checklistPatologias.grietas ? 'SÍ' : 'NO'}
                        </div>
                        <div className={`p-1.5 rounded text-center border ${obs.checklistPatologias.cornisasArruinadas ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
                          Cornisas: {obs.checklistPatologias.cornisasArruinadas ? 'SÍ' : 'NO'}
                        </div>
                        <div className={`p-1.5 rounded text-center border ${obs.checklistPatologias.maderosCedidos ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
                          Maderos: {obs.checklistPatologias.maderosCedidos ? 'SÍ' : 'NO'}
                        </div>
                        <div className={`p-1.5 rounded text-center border ${obs.checklistPatologias.filtracionBarro ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
                          Filtración: {obs.checklistPatologias.filtracionBarro ? 'SÍ' : 'NO'}
                        </div>
                        <div className={`p-1.5 rounded text-center border ${obs.checklistPatologias.erosionBasal ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold' : 'bg-stone-100 text-stone-400 border-stone-200'}`}>
                          Erosión: {obs.checklistPatologias.erosionBasal ? 'SÍ' : 'NO'}
                        </div>
                      </div>
                    </div>

                    <div className="text-[10px] text-stone-500 font-mono">
                      Fuente documentada: {obs.fuenteTestimonio}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 4. SUB-VISTA CUSTODIA & MANDAS PATRONALES (ADR-027)                     */}
      {/* ---------------------------------------------------------------------- */}
      {subVista === 'custodia' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-6">
          <div className="pb-4 border-b border-stone-200">
            <span className="text-xs font-mono text-stone-500 uppercase tracking-wider block">
              Gobernanza ADR-027 · Ley Nacional 25.326
            </span>
            <h3 className="text-xl font-bold text-stone-900 mt-1">
              Custodia Comunitaria del Sitio Patrimonial & Mandas Patronales
            </h3>
            <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
              La plataforma resguarda la identidad y privacidad de quienes cuidan el paraje. No se publican nombres propios de cuidadores, presidentes ni teleras; únicamente su <strong>rol institucional</strong> y el hecho demográfico objetivo documentado.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Ficha de Rol & Hecho Demográfico */}
            <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 space-y-4 text-xs">
              <div>
                <span className="font-mono text-[10px] text-stone-500 uppercase block">
                  Rol Comunitario Acreditado
                </span>
                <div className="text-base font-bold text-stone-900 mt-0.5">
                  {CUSTODIA_ACHANGO.rolDesignado}
                </div>
              </div>

              <div>
                <span className="font-mono text-[10px] text-stone-500 uppercase block">
                  Hecho Demográfico Público (Censo y Prensa)
                </span>
                <p className="text-stone-800 font-medium mt-0.5">
                  {CUSTODIA_ACHANGO.poblacionEstableParaje}
                </p>
              </div>

              <div>
                <span className="font-mono text-[10px] text-stone-500 uppercase block">
                  Antecedente Histórico de la Custodia
                </span>
                <p className="text-stone-600 leading-relaxed mt-0.5">
                  {CUSTODIA_ACHANGO.antecedenteCustodia}
                </p>
              </div>

              <div className="p-3 bg-white rounded-lg border border-stone-200 space-y-1">
                <span className="font-mono text-[10px] text-stone-500 uppercase block">
                  Identificador Criptográfico No Reversible (custodio_hash)
                </span>
                <div className="font-mono text-[10px] text-stone-700 break-all bg-stone-100 p-2 rounded">
                  {CUSTODIA_ACHANGO.custodioHash}
                </div>
                <span className="text-[10px] text-emerald-700 font-mono font-bold block pt-1">
                  ✓ Hash Ed25519/SHA-256 inmutable (Sin PII)
                </span>
              </div>

              {/* Mandas Patronales */}
              <div className="pt-2 border-t border-stone-200 space-y-2">
                <span className="font-bold text-stone-800 uppercase tracking-wider text-[11px] block">
                  Mandas Patronales Históricas Registradas (✓)
                </span>
                {CUSTODIA_ACHANGO.mandasPatronales.map((manda, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-lg border border-stone-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">{manda.festividad}</span>
                      <span className="font-mono text-[10px] text-amber-800 font-bold">{manda.fecha}</span>
                    </div>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      {manda.practicaComunitaria}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Descriptor de Consentimiento Granular (Toggles Inactivos) */}
            <div className="p-5 rounded-xl bg-stone-900 text-stone-200 border border-stone-800 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                  Consentimiento Granular (Descriptor de Sistema)
                </span>
                <span className="px-2 py-0.5 rounded bg-stone-800 text-amber-300 text-[10px] font-mono border border-stone-700">
                  Stage: 0 Consentimientos Reales
                </span>
              </div>

              <p className="text-[11px] text-stone-300 leading-relaxed">
                Controles de privacidad configurados en el modelo de gobernanza. Ningún consentimiento está pre-marcado; en este stage los conmutadores operan como descriptor estático sin escritura:
              </p>

              <div className="space-y-2.5 pt-1">
                {Object.entries(CUSTODIA_ACHANGO.consentimientoGranular).map(([key, item]) => (
                  <div
                    key={key}
                    className="p-3 rounded-lg bg-stone-950 border border-stone-800 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-stone-300 font-medium text-xs">{item.etiqueta}</div>
                      <div className="text-[10px] font-mono text-stone-500">
                        Estado: {item.estado}
                      </div>
                    </div>

                    {/* Toggle Desactivado */}
                    <div
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-not-allowed opacity-80 ${
                        item.valor ? 'bg-emerald-600' : 'bg-stone-700'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white transition-transform ${
                          item.valor ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-[10px] text-stone-400 font-mono pt-1">
                {CUSTODIA_ACHANGO.reglaGobernanza}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 5. SUB-VISTA MAPA DE ACTORES DEL RESCATE INSTITUCIONAL                  */}
      {/* ---------------------------------------------------------------------- */}
      {subVista === 'actores' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-5">
          <div className="pb-4 border-b border-stone-200">
            <span className="text-xs font-mono text-stone-500 uppercase tracking-wider block">
              Mapeo de Articulación sin Intermediación
            </span>
            <h3 className="text-xl font-bold text-stone-900 mt-1">
              Mapa de Actores Institucionales & Vías Verificables
            </h3>
            <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
              Catálogo de las 6 vías institucionales con competencia o precedente comprobado. <strong>Ningún actor se presenta como &ldquo;comprometido&rdquo;</strong>; solo se documentan antecedentes reales y enlaces informativos oficiales para consultas ciudadanas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MAPA_ACTORES_RESCATE_ACHANGO.map((actor) => (
              <div
                key={actor.id}
                className="p-5 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-white transition-all space-y-3 text-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 font-mono text-[10px] font-bold">
                      {actor.jurisdiccion}
                    </span>
                    {getEpistemicBadge(actor.estadoEpistemico)}
                  </div>

                  <h4 className="font-bold text-stone-900 text-sm leading-snug">
                    {actor.entidad}
                  </h4>

                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    {actor.competencia}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-200/60 space-y-2 text-[10px] font-mono">
                  <div>
                    <span className="font-bold text-stone-700 block">Precedente Comprobado:</span>
                    <span className="text-stone-600">{actor.antecedenteDocumentado}</span>
                  </div>
                  <div>
                    <span className="font-bold text-stone-700 block">Canal Oficial Informativo:</span>
                    <span className="text-amber-800 font-semibold">{actor.organismoContactoInformativo}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 6. SUB-VISTA ATLAS BOTÁNICO DEL NUDO DE ACHANGO                         */}
      {/* ---------------------------------------------------------------------- */}
      {subVista === 'nudo' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-6">
          <div className="pb-4 border-b border-stone-200">
            <span className="text-xs font-mono text-stone-500 uppercase tracking-wider block">
              Patrimonio Inmaterial & Saber Ancestral
            </span>
            <h3 className="text-xl font-bold text-stone-900 mt-1">
              {PATRIMONIO_VIVO_ACHANGO.titulo}
            </h3>
            <div className="flex items-center gap-2 text-xs text-stone-600 mt-1">
              <span className="font-mono font-bold text-amber-800">{PATRIMONIO_VIVO_ACHANGO.antiguedadAnios}</span>
              <span>·</span>
              <span className="text-emerald-700 font-bold font-mono">✓ Validado Histórico</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            {/* Técnica y Selector Interactivo de Tintes */}
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                <span className="font-bold text-stone-900 uppercase tracking-wider text-[11px] block">
                  Técnica del Nudo Andino-Cuyano
                </span>
                <p className="text-stone-700 leading-relaxed text-[11px]">
                  {PATRIMONIO_VIVO_ACHANGO.tecnicaCentral}
                </p>
              </div>

              <div className="space-y-3">
                <span className="font-bold text-stone-900 uppercase tracking-wider text-[11px] block">
                  Paleta Botánica de Tintes Nativos Tradicionales (Haga clic para auditar fórmula)
                </span>
                <div className="space-y-2">
                  {PATRIMONIO_VIVO_ACHANGO.tintesNativos.map((tinte, idx) => {
                    const isSelected = tinteSeleccionado === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => setTinteSeleccionado(idx)}
                        className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between text-[11px] ${
                          isSelected
                            ? 'bg-stone-900 text-white border-stone-900 shadow-xs'
                            : 'bg-white text-stone-800 border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-4 h-4 rounded-full border border-stone-400 shrink-0"
                            style={{ backgroundColor: tinte.hexMuestra }}
                          />
                          <div>
                            <div className="font-bold">{tinte.nombre}</div>
                            <div className={`text-[10px] font-mono ${isSelected ? 'text-stone-300' : 'text-stone-500'}`}>
                              {tinte.origen}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-medium ${isSelected ? 'text-amber-300' : 'text-amber-900'}`}>
                            {tinte.tonalidad}
                          </div>
                          <span className={`text-[10px] font-mono font-bold ${isSelected ? 'text-emerald-400' : 'text-emerald-700'}`}>
                            ✓ Validado
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Detalle del Tinte Seleccionado */}
                {(() => {
                  const tinteActual = PATRIMONIO_VIVO_ACHANGO.tintesNativos[tinteSeleccionado];
                  return (
                    <div className="p-4 rounded-lg bg-stone-100 border border-stone-300 space-y-1 text-xs">
                      <div className="flex items-center gap-2 font-bold text-stone-900">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-stone-500"
                          style={{ backgroundColor: tinteActual.hexMuestra }}
                        />
                        <span>Fórmula Botánica Tradicional: {tinteActual.nombre}</span>
                      </div>
                      <p className="text-stone-700 text-[11px] leading-relaxed pt-1">
                        {tinteActual.formulaRecoleccion}
                      </p>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Ofrenda de Jergones y Vínculo con Cooperativas */}
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-amber-50/70 border border-amber-300 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-950 text-sm">
                    {PATRIMONIO_VIVO_ACHANGO.ofrendaAnual.nombre}
                  </span>
                  <span className="text-emerald-700 font-mono text-[10px] font-bold">✓ Validado</span>
                </div>
                <p className="text-amber-900 text-[11px] leading-relaxed">
                  {PATRIMONIO_VIVO_ACHANGO.ofrendaAnual.antecedenteHistorico}
                </p>
                <div className="p-3 bg-white/80 rounded-lg border border-amber-200 text-[10px] text-amber-950 space-y-1">
                  <div className="font-bold">Hito Institucional 2022 Acreditado:</div>
                  <div>{PATRIMONIO_VIVO_ACHANGO.ofrendaAnual.proyecto2022}</div>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-stone-900 text-stone-100 border border-stone-800 space-y-2">
                <span className="font-bold text-amber-400 uppercase tracking-wider text-[11px] block">
                  Articulación con el Eje A (Cooperativas)
                </span>
                <p className="text-stone-300 text-[11px] leading-relaxed">
                  {PATRIMONIO_VIVO_ACHANGO.vinculoEjeCooperativas}
                </p>
                <div className="text-[10px] font-mono text-stone-400 pt-2 border-t border-stone-800">
                  Principio R15: La plataforma no comercializa piezas ni retiene comisiones.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------- */}
      {/* 7. SUB-VISTA SHOWCASE HONESTO (DATO → INTERPRETACIÓN → SUGERENCIA)       */}
      {/* ---------------------------------------------------------------------- */}
      {subVista === 'showcase' && (
        <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs space-y-6">
          <div className="pb-4 border-b border-stone-200">
            <span className="text-xs font-mono text-stone-500 uppercase tracking-wider block">
              Capa 6 Showcase · Disciplina Epistémica
            </span>
            <h3 className="text-xl font-bold text-stone-900 mt-1">
              Showcase Honesto: Regla Dato → Interpretación → Sugerencia
            </h3>
            <p className="text-xs text-stone-600 mt-1 max-w-3xl leading-relaxed">
              Cada tarjeta desagrega estrictamente el dato empírico con su procedencia, la interpretación prudente de los hechos y la sugerencia de canal oficial, visibilizando vacíos honestos sin simulación.
            </p>
          </div>

          <div className="space-y-4">
            {SHOWCASE_HONESTO_ACHANGO.map((item) => (
              <div
                key={item.id}
                className="border border-stone-200 rounded-xl p-5 bg-stone-50/40 hover:bg-white transition-all space-y-4"
              >
                <div className="flex items-center justify-between border-b border-stone-200/60 pb-2">
                  <span className="font-mono font-bold text-xs text-stone-900 uppercase">
                    {item.categoria}
                  </span>
                  {getEpistemicBadge(item.dato.estado)}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* 1. DATO */}
                  <div className="p-3.5 rounded-lg bg-white border border-stone-200 space-y-1.5">
                    <span className="font-bold text-stone-900 text-[11px] block uppercase font-mono text-stone-500">
                      1. Dato Empírico Verificado
                    </span>
                    <p className="text-stone-800 font-medium text-[11px]">
                      {item.dato.contenido}
                    </p>
                    <div className="text-[10px] text-stone-500 pt-1 font-mono">
                      Fuente: {item.dato.fuente} · {item.dato.fecha}
                    </div>
                  </div>

                  {/* 2. INTERPRETACIÓN */}
                  <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1.5">
                    <span className="font-bold text-stone-900 text-[11px] block uppercase font-mono text-stone-500">
                      2. Interpretación Prudente
                    </span>
                    <p className="text-stone-700 text-[11px]">
                      {item.interpretacion.contenido}
                    </p>
                    <div className="text-[10px] text-amber-800 font-medium pt-1">
                      Nota: {item.interpretacion.advertencia}
                    </div>
                  </div>

                  {/* 3. SUGERENCIA */}
                  <div className="p-3.5 rounded-lg bg-stone-900 text-stone-100 border border-stone-800 space-y-1.5">
                    <span className="font-bold text-amber-400 text-[11px] block uppercase font-mono">
                      3. Sugerencia & Canal Oficial
                    </span>
                    <p className="text-stone-300 text-[11px]">
                      {item.sugerencia.accionInformativa}
                    </p>
                    <div className="text-[10px] text-emerald-400 font-mono pt-1">
                      {item.sugerencia.enlaceOrganismo}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
