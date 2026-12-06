import React from 'react';
import { DISTRITOS_CAPITAL, CLUSTERES_TRANSVERSALES } from './distritosCapitalData';
import { Compass, AlertCircle, Info, Layers } from 'lucide-react';

interface CroquisDistritalVectorialProps {
  distritoSeleccionadoId: string;
  onSeleccionarDistrito: (id: 'concepcion' | 'trinidad' | 'capital-centro' | 'desamparados' | 'nucleo-pec' | string) => void;
  clusterActivoId: string | null;
}

export const CroquisDistritalVectorial: React.FC<CroquisDistritalVectorialProps> = ({
  distritoSeleccionadoId,
  onSeleccionarDistrito,
  clusterActivoId,
}) => {
  const clusterActivo = CLUSTERES_TRANSVERSALES.find((c) => c.id === clusterActivoId);

  const perteneceAlCluster = (id: string) => {
    if (!clusterActivo) return true;
    if (id === 'nucleo-pec') return clusterActivo.distritosAsociados.includes('capital-centro');
    return clusterActivo.distritosAsociados.includes(id as any);
  };

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs space-y-4">
      {/* Encabezado del visor cartográfico */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-amber-800" />
          <h2 className="text-base font-bold text-stone-900 tracking-tight">
            Croquis Territorial Vectorial · 4 Distritos Históricos
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-mono">
          {clusterActivo && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-purple-900 border border-purple-300 font-semibold">
              <Layers className="w-3 h-3 text-purple-700" />
              Filtro Clúster: {clusterActivo.titulo}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            Límites Provisionales (Ordenanza en Trámite ◐)
          </span>
          <span className="hidden sm:inline">· SRID 4326</span>
        </div>
      </div>

      {/* SVG Paramétrico Interactivo */}
      <div className="relative w-full aspect-16/10 bg-stone-50/80 rounded-xl border border-stone-200 overflow-hidden flex items-center justify-center">
        <svg
          viewBox="0 0 800 500"
          className="w-full h-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Fondo cuadriculado sutil de referencia catastral */}
          <defs>
            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E7E5E4" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="800" height="500" fill="url(#grid-pattern)" />

          {/* Ejes viales estructurantes principales (guías grises continuas) */}
          <line x1="40" y1="240" x2="760" y2="240" stroke="#CBD5E1" strokeWidth="3" />
          <text x="700" y="234" fill="#94A3B8" fontSize="10" fontFamily="monospace">Av. Libertador</text>

          <line x1="160" y1="310" x2="760" y2="310" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="5,3" />
          <text x="690" y="304" fill="#64748B" fontSize="10" fontFamily="monospace">Av. 9 de Julio</text>

          <line x1="280" y1="160" x2="760" y2="160" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="5,3" />
          <text x="690" y="154" fill="#64748B" fontSize="10" fontFamily="monospace">25 de Mayo</text>

          <line x1="290" y1="40" x2="290" y2="460" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="5,3" />
          <text x="296" y="70" fill="#64748B" fontSize="10" fontFamily="monospace" transform="rotate(90,296,70)">Av. España</text>

          {/* Eje Avenida de Circunvalación A014 (Anillo) */}
          <ellipse
            cx="440"
            cy="260"
            rx="320"
            ry="190"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="4"
            strokeDasharray="8,4"
          />
          <text x="710" y="275" fill="#94A3B8" fontSize="10" fontFamily="monospace">A014 Circunvalación</text>

          {/* =============================================================== */}
          {/* POLÍGONOS DE DISTRITOS CON TRAZO DISCONTINUO (PROVISIONALES) */}
          {/* =============================================================== */}

          {/* 1. DISTRITO CONCEPCIÓN (Norte) */}
          <g
            onClick={() => onSeleccionarDistrito('concepcion')}
            className="cursor-pointer transition-opacity duration-200"
            opacity={
              !perteneceAlCluster('concepcion')
                ? 0.35
                : distritoSeleccionadoId === 'concepcion'
                ? 1
                : 0.85
            }
          >
            <polygon
              points="290,40 680,40 680,160 290,160"
              fill={distritoSeleccionadoId === 'concepcion' ? '#DBEAFE' : '#EFF6FF'}
              stroke={perteneceAlCluster('concepcion') && clusterActivo ? '#1D4ED8' : '#3B82F6'}
              strokeWidth={distritoSeleccionadoId === 'concepcion' || (clusterActivo && perteneceAlCluster('concepcion')) ? '3.5' : '2'}
              strokeDasharray="7,4"
            />
            <text x="460" y="90" textAnchor="middle" fill="#1E40AF" fontSize="14" fontWeight="bold">
              CONCEPCIÓN (Pueblo Viejo)
            </text>
            <text x="460" y="110" textAnchor="middle" fill="#3B82F6" fontSize="11" fontFamily="monospace">
              [Límites Provisionales ◐ · 1562]
            </text>
          </g>

          {/* 2. DISTRITO CENTRO (Núcleo) */}
          <g
            onClick={() => onSeleccionarDistrito('capital-centro')}
            className="cursor-pointer transition-opacity duration-200"
            opacity={
              !perteneceAlCluster('capital-centro')
                ? 0.35
                : distritoSeleccionadoId === 'capital-centro'
                ? 1
                : 0.85
            }
          >
            <polygon
              points="290,160 680,160 680,310 290,310"
              fill={distritoSeleccionadoId === 'capital-centro' ? '#EDE9FE' : '#F5F3FF'}
              stroke={perteneceAlCluster('capital-centro') && clusterActivo ? '#6D28D9' : '#8B5CF6'}
              strokeWidth={distritoSeleccionadoId === 'capital-centro' || distritoSeleccionadoId === 'nucleo-pec' || (clusterActivo && perteneceAlCluster('capital-centro')) ? '3.5' : '2'}
              strokeDasharray="7,4"
            />
            {/* Núcleo PEC Microcentro destacado */}
            <g
              onClick={(e) => {
                e.stopPropagation();
                onSeleccionarDistrito('nucleo-pec');
              }}
              className="cursor-pointer"
            >
              <rect
                x="420"
                y="200"
                width="140"
                height="80"
                fill={distritoSeleccionadoId === 'nucleo-pec' ? '#FEF3C7' : '#DDD6FE'}
                stroke={distritoSeleccionadoId === 'nucleo-pec' ? '#D97706' : '#7C3AED'}
                strokeWidth={distritoSeleccionadoId === 'nucleo-pec' ? '3' : '1.5'}
                strokeDasharray={distritoSeleccionadoId === 'nucleo-pec' ? 'none' : '3,2'}
                rx="6"
              />
              <text
                x="490"
                y="235"
                textAnchor="middle"
                fill={distritoSeleccionadoId === 'nucleo-pec' ? '#92400E' : '#6D28D9'}
                fontSize="11"
                fontWeight="bold"
              >
                PEC MICROCENTRO
              </text>
              <text
                x="490"
                y="252"
                textAnchor="middle"
                fill={distritoSeleccionadoId === 'nucleo-pec' ? '#B45309' : '#7C3AED'}
                fontSize="9"
                fontFamily="monospace"
              >
                Plaza 25 · Peatonal · Km 0
              </text>
            </g>
            <text x="360" y="185" fill="#5B21B6" fontSize="13" fontWeight="bold">
              DISTRITO CENTRO
            </text>
          </g>

          {/* 3. DISTRITO TRINIDAD (Sur) */}
          <g
            onClick={() => onSeleccionarDistrito('trinidad')}
            className="cursor-pointer transition-opacity duration-200"
            opacity={
              !perteneceAlCluster('trinidad')
                ? 0.35
                : distritoSeleccionadoId === 'trinidad'
                ? 1
                : 0.85
            }
          >
            <polygon
              points="290,310 680,310 680,450 290,450"
              fill={distritoSeleccionadoId === 'trinidad' ? '#D1FAE5' : '#ECFDF5'}
              stroke={perteneceAlCluster('trinidad') && clusterActivo ? '#047857' : '#10B981'}
              strokeWidth={distritoSeleccionadoId === 'trinidad' || (clusterActivo && perteneceAlCluster('trinidad')) ? '3.5' : '2'}
              strokeDasharray="7,4"
            />
            <text x="470" y="370" textAnchor="middle" fill="#065F46" fontSize="14" fontWeight="bold">
              TRINIDAD (Eje Sur)
            </text>
            <text x="470" y="390" textAnchor="middle" fill="#059669" fontSize="11" fontFamily="monospace">
              [Límites Provisionales ◐ · Ferrocarril / Salud]
            </text>
          </g>

          {/* 4. DISTRITO DESAMPARADOS (Oeste) */}
          <g
            onClick={() => onSeleccionarDistrito('desamparados')}
            className="cursor-pointer transition-opacity duration-200"
            opacity={
              !perteneceAlCluster('desamparados')
                ? 0.35
                : distritoSeleccionadoId === 'desamparados'
                ? 1
                : 0.85
            }
          >
            <polygon
              points="50,40 290,40 290,450 50,450"
              fill={distritoSeleccionadoId === 'desamparados' ? '#FEF3C7' : '#FFFBEB'}
              stroke={perteneceAlCluster('desamparados') && clusterActivo ? '#B45309' : '#F59E0B'}
              strokeWidth={distritoSeleccionadoId === 'desamparados' || (clusterActivo && perteneceAlCluster('desamparados')) ? '3.5' : '2'}
              strokeDasharray="7,4"
            />
            <text x="170" y="130" textAnchor="middle" fill="#92400E" fontSize="14" fontWeight="bold">
              DESAMPARADOS
            </text>
            <text x="170" y="150" textAnchor="middle" fill="#B45309" fontSize="11" fontFamily="monospace">
              [Puyuta · Cuna Vitivinícola ◐]
            </text>
          </g>

          {/* =============================================================== */}
          {/* HITOS EMBLEMÁTICOS Y MATICES TERRITORIALES */}
          {/* =============================================================== */}

          {/* Plaza Juan Jufré (Concepción) */}
          <circle
            cx="480"
            cy="110"
            r={clusterActivoId === 'plazas-historicas' || clusterActivoId === 'debate-fundacion' ? 9 : 6}
            fill="#2563EB"
            stroke="#FFFFFF"
            strokeWidth={clusterActivoId === 'plazas-historicas' || clusterActivoId === 'debate-fundacion' ? 3 : 2}
          />
          <text x="495" y="114" fill="#1E3A8A" fontSize="10" fontWeight="bold">Plaza Juan Jufré (1562)</text>

          {/* Concepción Patín Club */}
          <rect
            x="520"
            y="65"
            width={clusterActivoId === 'hockey-patin' ? 12 : 8}
            height={clusterActivoId === 'hockey-patin' ? 12 : 8}
            fill="#1D4ED8"
            rx="2"
          />
          <text x="535" y="73" fill="#1E40AF" fontSize="9">Concepción Patín Club (1942)</text>

          {/* Plaza 25 de Mayo (Centro) */}
          <circle
            cx="490"
            cy="210"
            r={clusterActivoId === 'plazas-historicas' ? 10 : 7}
            fill="#7C3AED"
            stroke="#FFFFFF"
            strokeWidth={clusterActivoId === 'plazas-historicas' ? 3 : 2}
          />
          <text x="490" y="196" textAnchor="middle" fill="#4C1D95" fontSize="10" fontWeight="bold">Plaza 25 de Mayo (Km 0)</text>

          {/* Casa Natal de Sarmiento */}
          <circle cx="440" cy="180" r="5" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="1.5" />
          <text x="448" y="184" fill="#5B21B6" fontSize="9">Casa Natal Sarmiento</text>

          {/* Centro Cívico (Borde Centro / Desamparados) */}
          <rect
            x="295"
            y="215"
            width={clusterActivoId === 'terremoto-reconstruccion' ? 14 : 10}
            height={clusterActivoId === 'terremoto-reconstruccion' ? 14 : 10}
            fill="#6366F1"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            rx="2"
          />
          <text x="312" y="224" fill="#3730A3" fontSize="9" fontWeight="bold">Centro Cívico SJ</text>

          {/* Plaza Almirante Brown (Trinidad) */}
          <circle
            cx="480"
            cy="350"
            r={clusterActivoId === 'plazas-historicas' || clusterActivoId === 'ara-san-juan' ? 10 : 6}
            fill="#059669"
            stroke="#FFFFFF"
            strokeWidth={clusterActivoId === 'plazas-historicas' || clusterActivoId === 'ara-san-juan' ? 3 : 2}
          />
          <text x="495" y="354" fill="#064E3B" fontSize="10" fontWeight="bold">Plaza Brown · ARA San Juan</text>

          {/* Hospital Rawson (Trinidad) */}
          <rect x="580" y="330" width="10" height="10" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" rx="2" />
          <text x="595" y="338" fill="#065F46" fontSize="9">Hospital Dr. G. Rawson</text>

          {/* Olimpia Patín Club (Trinidad) */}
          <rect
            x="420"
            y="380"
            width={clusterActivoId === 'hockey-patin' ? 12 : 8}
            height={clusterActivoId === 'hockey-patin' ? 12 : 8}
            fill="#047857"
            rx="2"
          />
          <text x="435" y="387" fill="#065F46" fontSize="9">Olimpia Patín Club (1940)</text>

          {/* Parque de Mayo y Estadio Aldo Cantoni (Desamparados) */}
          <circle
            cx="240"
            cy="180"
            r={clusterActivoId === 'hockey-patin' || clusterActivoId === 'terremoto-reconstruccion' ? 10 : 7}
            fill="#D97706"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <text x="140" y="184" fill="#78350F" fontSize="9" fontWeight="bold">Aldo Cantoni & P. de Mayo</text>

          {/* Sportivo Desamparados (El Serpentario) */}
          <rect x="180" y="220" width="8" height="8" fill="#B45309" rx="1" />
          <text x="90" y="227" fill="#78350F" fontSize="9">Sportivo Desamparados (1919)</text>

          {/* MATIZ TERRITORIAL 1: BASÍLICA DE DESAMPARADOS (EN EL LÍMITE CAPITAL/RIVADAVIA) */}
          <g>
            <circle cx="55" cy="240" r="8" fill="#F59E0B" stroke="#92400E" strokeWidth="2" strokeDasharray="3,1" />
            <rect x="68" y="228" width="150" height="24" rx="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1" />
            <text x="73" y="240" fill="#92400E" fontSize="9" fontWeight="bold">
              Basílica de Desamparados ⚠
            </text>
            <text x="73" y="249" fill="#B45309" fontSize="7.5" fontFamily="monospace">
              Doble pertenencia: Capital / Rivadavia
            </text>
          </g>

          {/* MATIZ TERRITORIAL 2: ESTADIO EL TEMPLO (CA TRINIDAD) EN RAWSON, FUERA DE CAPITAL */}
          <g>
            <circle cx="560" cy="475" r="6" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" strokeDasharray="2,2" />
            <rect x="572" y="465" width="210" height="24" rx="4" fill="#FEE2E2" stroke="#EF4444" strokeWidth="1" />
            <text x="576" y="476" fill="#991B1B" fontSize="8.5" fontWeight="bold">
              Estadio «El Templo» (CA Trinidad) ⚠
            </text>
            <text x="576" y="485" fill="#B91C1C" fontSize="7" fontFamily="monospace">
              JURISDICCIÓN RAWSON (Excluido de Capital)
            </text>
          </g>
        </svg>

        {/* Indicador de Norte */}
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs border border-stone-200 px-2 py-1 rounded-md text-xs font-mono font-bold text-stone-700 shadow-2xs flex items-center gap-1">
          <span className="text-amber-800">▲</span> N
        </div>
      </div>

      {/* Referencias y Cautelas de Gobernanza Cartográfica */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-stone-600 bg-stone-50 p-3 rounded-xl border border-stone-200">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong className="text-stone-800">Límites Provisionales (ADR-034):</strong> El proyecto de ordenanza municipal permanece con trámite parlamentario pendiente (sanción final no oficializada). Los límites viales se grafican con trazo discontinuo como hipótesis de trabajo territorial.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
          <p>
            <strong className="text-stone-800">Salvaguardas de Jurisdicción (ADR-035):</strong> La Basílica Menor de Desamparados se reconoce con pertenencia simbólica compartida entre Capital y Rivadavia. El estadio del CA Trinidad está radicado formalmente en Rawson.
          </p>
        </div>
      </div>
    </div>
  );
};
