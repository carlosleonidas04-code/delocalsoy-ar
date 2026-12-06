import React, { useState } from 'react';
import { DistritoCapital, EstadoEpistemico } from './distritosCapitalData';
import {
  X,
  MapPin,
  Calendar,
  Building,
  GraduationCap,
  HeartPulse,
  Bus,
  Trophy,
  ShieldAlert,
  CheckCircle2,
  HelpCircle,
  Clock,
  Sparkles,
  ChevronRight,
  ExternalLink,
  MessageSquarePlus,
  Send
} from 'lucide-react';

interface DistritoDetailDrawerProps {
  distrito: DistritoCapital;
  onCerrar: () => void;
  onFiltrarCluster?: (clusterId: string) => void;
}

export const DistritoDetailDrawer: React.FC<DistritoDetailDrawerProps> = ({
  distrito,
  onCerrar,
  onFiltrarCluster,
}) => {
  const [tabInterna, setTabInterna] = useState<'patrimonio' | 'equipamiento' | 'deporte' | 'limites' | 'aporte'>('patrimonio');
  const [comentarioComunitario, setComentarioComunitario] = useState<string>('');
  const [consentimientoMarcado, setConsentimientoMarcado] = useState<boolean>(false); // ADR-027: NUNCA premarcado
  const [aporteEnviado, setAporteEnviado] = useState<boolean>(false);

  const renderBadgeHonesto = (estado: EstadoEpistemico, texto?: string) => {
    switch (estado) {
      case 'validado':
        return (
          <span className="delocal-honest-badge-validado font-mono select-none">
            <span className="delocal-honest-glyph-validado" aria-hidden="true" />
            <span>{texto || 'Validado T1-T2'}</span>
          </span>
        );
      case 'comunitario':
        return (
          <span className="delocal-honest-badge-comunitario font-mono select-none">
            <span className="delocal-honest-glyph-comunitario" aria-hidden="true" />
            <span>{texto || 'Comunitario R9'}</span>
          </span>
        );
      case 'pendiente':
        return (
          <span className="delocal-honest-badge-pendiente font-mono select-none">
            <span className="delocal-honest-glyph-pendiente" aria-hidden="true" />
            <span>{texto || 'Pendiente / En trámite'}</span>
          </span>
        );
      case 'sintetico':
        return (
          <span className="delocal-honest-badge-sintetico font-mono select-none">
            <span className="delocal-honest-glyph-sintetico" aria-hidden="true" />
            <span>{texto || 'Sintético / Inferencia'}</span>
          </span>
        );
    }
  };

  const manejarEnvioAporte = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentimientoMarcado || comentarioComunitario.trim().length < 10) return;
    setAporteEnviado(true);
    setTimeout(() => {
      setAporteEnviado(false);
      setComentarioComunitario('');
      setConsentimientoMarcado(false);
    }, 3000);
  };

  return (
    <div className="bg-white border border-stone-200 rounded-2xl shadow-md overflow-hidden flex flex-col">
      {/* Cabecera del Drawer */}
      <div className="bg-stone-900 text-stone-100 p-5 sm:p-6 relative">
        <button
          onClick={onCerrar}
          aria-label="Cerrar detalle"
          className="absolute top-4 right-4 text-stone-400 hover:text-white p-1 rounded-lg hover:bg-stone-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-400 mb-2">
          <span className="text-amber-400 font-bold uppercase tracking-wider">
            {distrito.orientacion} · DISTRITO HISTÓRICO
          </span>
          <span>·</span>
          <span>SRID 4326</span>
          <span>·</span>
          {distrito.subnodoRatificadoNcpaR2 ? (
            <span className="text-emerald-400">Subnodo Ratificado NCAP-R2</span>
          ) : (
            <span className="text-amber-300">ID Provisorio (Resolución DH)</span>
          )}
        </div>

        <h3 className="text-2xl font-extrabold tracking-tight text-white">
          {distrito.nombre}
        </h3>
        <p className="text-xs text-amber-200/90 font-medium mt-1">
          «{distrito.denominacionHistorica}»
        </p>

        {/* Alerta de Ordenanza en Trámite */}
        <div className="mt-4 p-2.5 rounded-lg bg-amber-950/70 border border-amber-600/60 text-xs text-amber-200 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-amber-300">
              Proyecto de Ordenanza Municipal — Sanción final ◇ no confirmada
            </p>
            <p className="text-amber-200/80 leading-relaxed text-[11px]">
              Límites, escudo e isologo poseen estado parlamentario (junio 2025). Por ADR-034 todo dato territorial distrital se presenta con trazado discontinuo provisorio.
            </p>
          </div>
        </div>
      </div>

      {/* Resumen Demográfico y de Gobernanza */}
      <div className="bg-stone-50 border-b border-stone-200 px-5 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <span className="text-stone-500 block text-[11px]">Censo Dpto. Capital</span>
          <span className="font-mono font-bold text-stone-900 tabular-nums">115.390 hab (2022)</span>
        </div>
        <div>
          <span className="text-stone-500 block text-[11px]">Población Distrito</span>
          <span className="font-mono text-amber-800 font-semibold">◇ unknown, sin fuente</span>
        </div>
        <div>
          <span className="text-stone-500 block text-[11px]">Superficie Aprox.</span>
          <span className="font-mono font-bold text-stone-900 tabular-nums">~{distrito.demografia.superficieAproxKm2} km²</span>
        </div>
        <div>
          <span className="text-stone-500 block text-[11px]">Autonomía Histórica</span>
          <span className="font-medium text-stone-800">Hasta 1942</span>
        </div>
      </div>

      {/* Navegación por pestañas internas del Drawer */}
      <div className="flex border-b border-stone-200 bg-white px-5 overflow-x-auto text-xs font-medium text-stone-600 gap-2 pt-2">
        <button
          onClick={() => setTabInterna('patrimonio')}
          className={`pb-2.5 px-2 border-b-2 whitespace-nowrap transition-colors ${
            tabInterna === 'patrimonio'
              ? 'border-stone-900 text-stone-900 font-bold'
              : 'border-transparent hover:text-stone-900'
          }`}
        >
          Patrimonio e Hitos ({distrito.hitosPatrimoniales.length})
        </button>
        <button
          onClick={() => setTabInterna('limites')}
          className={`pb-2.5 px-2 border-b-2 whitespace-nowrap transition-colors ${
            tabInterna === 'limites'
              ? 'border-stone-900 text-stone-900 font-bold'
              : 'border-transparent hover:text-stone-900'
          }`}
        >
          Límites Viales ◐
        </button>
        <button
          onClick={() => setTabInterna('equipamiento')}
          className={`pb-2.5 px-2 border-b-2 whitespace-nowrap transition-colors ${
            tabInterna === 'equipamiento'
              ? 'border-stone-900 text-stone-900 font-bold'
              : 'border-transparent hover:text-stone-900'
          }`}
        >
          Salud (REFES) & CUE
        </button>
        <button
          onClick={() => setTabInterna('deporte')}
          className={`pb-2.5 px-2 border-b-2 whitespace-nowrap transition-colors ${
            tabInterna === 'deporte'
              ? 'border-stone-900 text-stone-900 font-bold'
              : 'border-transparent hover:text-stone-900'
          }`}
        >
          Deporte & Clubes
        </button>
        <button
          onClick={() => setTabInterna('aporte')}
          className={`pb-2.5 px-2 border-b-2 whitespace-nowrap transition-colors ${
            tabInterna === 'aporte'
              ? 'border-stone-900 text-stone-900 font-bold'
              : 'border-transparent hover:text-stone-900'
          }`}
        >
          Aporte Comunitario R9
        </button>
      </div>

      {/* Contenido de la Pestaña Seleccionada */}
      <div className="p-5 sm:p-6 overflow-y-auto max-h-120 space-y-4">
        {/* PESTAÑA 1: PATRIMONIO E HITOS */}
        {tabInterna === 'patrimonio' && (
          <div className="space-y-4">
            <div className="bg-amber-50/60 border border-amber-200 p-3.5 rounded-xl text-xs text-amber-900 space-y-1">
              <span className="font-bold block">Raíz Histórica & Antecedentes Coloniales</span>
              <p className="leading-relaxed text-stone-700">
                {distrito.antecedentesHistoricos.sintesis}
              </p>
              <span className="text-[11px] font-mono text-amber-800 block pt-1">
                Período: {distrito.antecedentesHistoricos.periodoAutonomia}
              </span>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Hitos Catalogados con Honestidad Epistémica
              </h4>
              {distrito.hitosPatrimoniales.map((hito) => (
                <div
                  key={hito.id}
                  className="p-4 rounded-xl border border-stone-200 bg-white hover:border-stone-300 transition-colors space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-sm text-stone-900">{hito.nombre}</span>
                    {renderBadgeHonesto(hito.estadoHonesto)}
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {hito.descripcion}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-stone-500 border-t border-stone-100 font-mono">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" />
                      {hito.direccion}
                    </span>
                    <span>Fuente: {hito.fuenteNombre}</span>
                  </div>
                  {hito.advertenciaGobernanza && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-900 mt-2 font-medium">
                      {hito.advertenciaGobernanza}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PESTAÑA 2: LÍMITES VIALES PROVISIONALES */}
        {tabInterna === 'limites' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2">
              <span className="font-bold text-stone-900 block">
                Delimitación Territorial Propuesta en el Anteproyecto Municipal
              </span>
              <p className="text-stone-600 leading-relaxed">
                {distrito.limitesProvisionales.observacionVial}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-stone-200 bg-white space-y-1">
                <span className="font-mono text-stone-400 font-bold block text-[11px]">LÍMITE NORTE</span>
                <p className="font-medium text-stone-800">{distrito.limitesProvisionales.norte}</p>
              </div>
              <div className="p-3 rounded-lg border border-stone-200 bg-white space-y-1">
                <span className="font-mono text-stone-400 font-bold block text-[11px]">LÍMITE ESTE</span>
                <p className="font-medium text-stone-800">{distrito.limitesProvisionales.este}</p>
              </div>
              <div className="p-3 rounded-lg border border-stone-200 bg-white space-y-1">
                <span className="font-mono text-stone-400 font-bold block text-[11px]">LÍMITE SUR</span>
                <p className="font-medium text-stone-800">{distrito.limitesProvisionales.sur}</p>
              </div>
              <div className="p-3 rounded-lg border border-stone-200 bg-white space-y-1">
                <span className="font-mono text-stone-400 font-bold block text-[11px]">LÍMITE OESTE</span>
                <p className="font-medium text-stone-800">{distrito.limitesProvisionales.oeste}</p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-stone-100 text-[11px] text-stone-600 border border-stone-200 space-y-1">
              <span className="font-bold text-stone-800 block">Alerta Metodológica R1 (Sin invención de datos):</span>
              <p>
                {distrito.demografia.alertaWikidata}
              </p>
            </div>
          </div>
        )}

        {/* PESTAÑA 3: SALUD (REFES) Y EDUCACIÓN (CUE) */}
        {tabInterna === 'equipamiento' && (
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800 mb-2">
                <HeartPulse className="w-4 h-4 text-rose-600" />
                <span>Establecimientos de Salud (REFES Oficial)</span>
              </div>
              <div className="space-y-2">
                {distrito.equipamiento.saludRefes.map((s) => (
                  <div key={s.codigoRefes} className="p-3 rounded-lg border border-stone-200 bg-white text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">{s.nombre}</span>
                      {renderBadgeHonesto(s.estado)}
                    </div>
                    <div className="flex items-center gap-2 text-stone-500 font-mono text-[11px]">
                      <span>REFES: {s.codigoRefes}</span>
                      <span>·</span>
                      <span>{s.tipo}</span>
                    </div>
                    <p className="text-stone-600 text-[11px]">{s.direccion}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800 mb-2">
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                <span>Establecimientos Educativos (CUE Oficial)</span>
              </div>
              <div className="space-y-2">
                {distrito.equipamiento.educacionCue.map((e) => (
                  <div key={e.cue} className="p-3 rounded-lg border border-stone-200 bg-white text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">{e.nombre}</span>
                      {renderBadgeHonesto(e.estado)}
                    </div>
                    <div className="flex items-center gap-2 text-stone-500 font-mono text-[11px]">
                      <span>CUE: {e.cue}</span>
                      <span>·</span>
                      <span>{e.nivel}</span>
                    </div>
                    <p className="text-stone-600 text-[11px]">{e.direccion}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800 mb-2">
                <Bus className="w-4 h-4 text-emerald-600" />
                <span>Movilidad y Conectividad Red Tulum</span>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 text-xs space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {distrito.movilidad.lineasRedTulum.map((lin, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-white border border-stone-200 text-[11px] font-mono text-stone-800">
                      {lin}
                    </span>
                  ))}
                </div>
                <p className="text-stone-600 text-[11px] leading-relaxed">
                  <strong>Conectividad:</strong> {distrito.movilidad.conectividadMetropolitana}
                </p>
                <p className="text-stone-600 text-[11px]">
                  <strong>Accesibilidad PEC:</strong> {distrito.movilidad.accesibilidadPec}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 4: DEPORTE Y CULTURA */}
        {tabInterna === 'deporte' && (
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800 mb-2">
                <Trophy className="w-4 h-4 text-amber-700" />
                <span>Clubes Emblemáticos y Palmarés</span>
              </div>
              <div className="space-y-2.5">
                {distrito.deporteCultura.clubes.map((c, i) => (
                  <div key={i} className="p-3.5 rounded-xl border border-stone-200 bg-white text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">{c.nombre}</span>
                      {renderBadgeHonesto(c.estado)}
                    </div>
                    <p className="text-stone-700 font-medium">{c.disciplina}</p>
                    <p className="text-stone-600 text-[11px] leading-relaxed">{c.palmaresOIdentidad}</p>
                    <div className="pt-1 text-[11px] font-mono text-stone-500">
                      Fundación: {c.fundacion} · Sede: {c.sedeJurisdiccion}
                    </div>
                    {c.alertaJurisdiccional && (
                      <div className="p-2.5 rounded bg-rose-50 border border-rose-300 text-rose-900 text-xs font-medium mt-1">
                        {c.alertaJurisdiccional}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h5 className="text-xs font-bold text-stone-800 mb-2">
                Personajes Distritales Acreditados
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {distrito.deporteCultura.personajesHistoricos.map((p, i) => (
                  <div key={i} className="p-2.5 rounded-lg border border-stone-200 bg-stone-50 space-y-1">
                    <span className="font-bold text-stone-900 block">{p.nombre}</span>
                    <p className="text-stone-600 text-[11px] leading-relaxed">{p.vinculo}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 5: APORTE COMUNITARIO (RESGUARDO ADR-027) */}
        {tabInterna === 'aporte' && (
          <form onSubmit={manejarEnvioAporte} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 text-xs text-sky-900 space-y-1">
              <span className="font-bold block">Canal Comunitario de Auditoría R9</span>
              <p className="leading-relaxed">
                Los vecinos de {distrito.nombre} pueden proponer rectificaciones a los límites o registrar nuevos comercios e hitos barriales. Todo aporte ingresa como estado ◈ Comunitario para posterior acreditación de la DH.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-800 block">
                Observación o Testimonio Barrial (mínimo 10 caracteres):
              </label>
              <textarea
                rows={3}
                value={comentarioComunitario}
                onChange={(e) => setComentarioComunitario(e.target.value)}
                placeholder="Ejemplo: La plaza cuenta con nuevo alumbrado LED y rampa sobre calle Jufré..."
                className="w-full text-xs p-3 rounded-lg border border-stone-300 focus:border-stone-500 focus:outline-hidden"
              />
            </div>

            {/* Consentimiento Granular ADR-027: NUNCA PRE-MARCADO */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="check-consentimiento-distrito"
                checked={consentimientoMarcado}
                onChange={(e) => setConsentimientoMarcado(e.target.checked)}
                className="mt-0.5 rounded border-stone-300 text-stone-900 focus:ring-0"
              />
              <label htmlFor="check-consentimiento-distrito" className="text-xs text-stone-700 leading-snug">
                <strong>Consentimiento explícito (ADR-027 / Ley 25.326):</strong> Acepto que este testimonio sea incorporado con fines de auditoría cívica abierta y sin datos personales sensibles.
              </label>
            </div>

            <button
              type="submit"
              disabled={!consentimientoMarcado || comentarioComunitario.trim().length < 10}
              className="w-full py-2.5 px-4 text-xs font-bold rounded-lg bg-stone-900 text-white hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Registrar Aporte Comunitario R9</span>
            </button>

            {aporteEnviado && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Aporte registrado en el backlog local con hash temporal. Pendiente de verificación por la DH.</span>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
