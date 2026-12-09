import React from 'react';
import { NodoId } from '../../../packages/contracts/src/index';
import { HIDRICOS_VIG_SUMMARY, NodeSummaryMeta } from '../../data/territorialCatalog';
import { DISTRITOS_CAPITAL } from '../stage-capital/distritosCapitalData';
import {
  BADENES_CRITICOS_RN141,
  CATALOGO_CAPS_DETALLADO,
  DIMENSIONES_VALORACION_PLAZA_HOSPITAL,
  LINEAS_REDTULUM_CAUCETE,
} from '../stage-caucete/cauceteData';
import {
  CALENDARIO_AGROECOLOGICO_VIG,
  DISTRITOS_RATIFICADOS_IGLESIA,
} from '../stage-vig/valleDeIglesiaData';
import { HonestStateSignal } from '../common/HonestStateSignal';

interface AtlasNodeContextPanelProps {
  activeNodeId: NodoId;
  nodeMeta: NodeSummaryMeta;
}

export const AtlasNodeContextPanel: React.FC<AtlasNodeContextPanelProps> = ({
  activeNodeId,
  nodeMeta,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs text-[#44403C]">
        <p className="font-semibold text-[#1C1917]">{nodeMeta.censo2022Nota}</p>
      </div>

      {activeNodeId === 'nodo-capital-san-juan' && (
        <div className="space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#57534E]">
            4 Distritos Históricos (Límites Provisionales · Ordenanza en Trámite)
          </h3>
          {DISTRITOS_CAPITAL.map((dist) => (
            <div
              key={dist.id}
              className="p-3.5 rounded-lg border border-dashed border-[#A8A29E] bg-[#FBF9F5] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#1C1917]">{dist.nombre}</span>
                <HonestStateSignal state="pendiente" compact />
              </div>
              <p className="text-xs text-[#57534E]">{dist.denominacionHistorica}</p>
              <p className="text-[11px] text-[#57534E] leading-relaxed">
                {dist.antecedentesHistoricos.sintesis}
              </p>
              <p className="text-[11px] font-mono text-[#57534E]">
                RedTulum: {dist.movilidad.lineasRedTulum.join(', ')}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeNodeId === 'nodo-caucete-este' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#57534E]">
              Valoración de Accesibilidad · Plaza Área 2 (Ley 24.314)
            </h3>
            <div className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
              {DIMENSIONES_VALORACION_PLAZA_HOSPITAL.map((dim) => (
                <div key={dim.id} className="p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1C1917]">{dim.nombre}</span>
                    <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                      {dim.puntajeDemo}/5
                    </span>
                  </div>
                  <p className="text-[#57534E]">{dim.descripcion}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#57534E]">
              Red Sanitaria CAPS ({CATALOGO_CAPS_DETALLADO.length}) y Badenes Críticos RN 141
            </h3>
            {BADENES_CRITICOS_RN141.map((bad) => (
              <div
                key={bad.id}
                className="p-3 rounded-lg bg-[#FEF3C7]/40 border border-[#D97706]/30 text-xs space-y-1"
              >
                <div className="flex items-center justify-between font-semibold text-[#78350F]">
                  <span>{bad.nombre}</span>
                  <span className="font-mono tabular-nums">km {bad.kmRuta}</span>
                </div>
                <p className="text-[#57534E]">{bad.protocoloVial}</p>
              </div>
            ))}
            <p className="text-[11px] text-[#57534E]">
              Conectividad RedTulum: {LINEAS_REDTULUM_CAUCETE.map((l) => l.codigo).join(' · ')}.
            </p>
          </div>
        </div>
      )}

      {activeNodeId === 'nodo-valle-de-iglesia' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#57534E]">
              Indicadores Hídricos de Cuenca
            </h3>
            <div className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
              {HIDRICOS_VIG_SUMMARY.map((h) => (
                <div key={h.origen} className="p-3 text-xs flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#1C1917]">{h.origen}</p>
                    <p className="text-[#57534E]">{h.calidadUso}</p>
                  </div>
                  <div className="text-right font-mono tabular-nums text-[#1C1917] shrink-0">
                    <p>{h.caudalM3s} m³/s</p>
                    <p className="text-[11px] text-[#57534E]">{h.temperaturaC} °C</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#57534E]">
              Distritos Ratificados R1 y Calendario Agroecológico
            </h3>
            <p className="text-xs text-[#44403C]">
              {DISTRITOS_RATIFICADOS_IGLESIA.map((d) => d.nombre).join(' · ')}
            </p>
            <div className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
              {CALENDARIO_AGROECOLOGICO_VIG.slice(0, 4).map((cal) => (
                <div key={cal.epoca} className="p-2.5 text-xs">
                  <span className="font-semibold text-[#9A3412]">{cal.epoca}: </span>
                  <span className="text-[#44403C]">{cal.actividad}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
