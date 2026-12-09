import React, { useState } from 'react';
import {
  DISTRITOS_CAPITAL,
  DistritoCapital,
  INVESTIGACION_EJE_A,
  RUTAS_PROXIMIDAD_HEATMAP,
  CLUSTERES_TRANSVERSALES
} from './distritosCapitalData';
import { CroquisDistritalVectorial } from './CroquisDistritalVectorial';
import { DistritoDetailDrawer } from './DistritoDetailDrawer';
import { ClusteresTransversalesPanel } from './ClusteresTransversalesPanel';
import {
  ShieldAlert,
  Search,
  ExternalLink,
  Table,
  CheckCircle2,
  HelpCircle,
  Clock,
  Compass,
  ArrowRight,
  TrendingUp,
  FileCheck,
  AlertOctagon
} from 'lucide-react';

export const CapaDistritosCapital: React.FC = () => {
  const [distritoActivoId, setDistritoActivoId] = useState<'concepcion' | 'trinidad' | 'capital-centro' | 'desamparados'>('capital-centro');
  const [clusterActivoId, setClusterActivoId] = useState<string | null>(null);
  const [mostrarAuditoriaEjeA, setMostrarAuditoriaEjeA] = useState<boolean>(false);
  const [filtroPecMicrocentro, setFiltroPecMicrocentro] = useState<boolean>(false);

  const distritoSeleccionado = DISTRITOS_CAPITAL.find((d) => d.id === distritoActivoId) || DISTRITOS_CAPITAL[0];

  const distritosFiltrados = clusterActivoId
    ? DISTRITOS_CAPITAL.filter((d) => {
        const cluster = CLUSTERES_TRANSVERSALES.find((c) => c.id === clusterActivoId);
        return cluster ? cluster.distritosAsociados.includes(d.id) : true;
      })
    : DISTRITOS_CAPITAL;

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* B-2: BANNER PERSISTENTE DE ORDENANZA EN TRÁMITE (NO OFICIALIZADA)   */}
      {/* =================================================================== */}
      <div className="bg-amber-50 border-2 border-dashed border-amber-400 rounded-2xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-stone-900 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span className="font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                  ORDENANZA MUNICIPAL EN TRÁMITE ◐
                </span>
                <span className="text-stone-500">·</span>
                <span className="text-amber-800 font-semibold">SANCIÓN FINAL ◇ NO CONFIRMADA</span>
                <span className="text-stone-500">·</span>
                <span className="text-stone-600">LÍMITES PROVISIONALES (ADR-034)</span>
              </div>
              <h2 className="text-lg font-extrabold text-stone-900 tracking-tight">
                Capa de Distritos Históricos del Nodo Capital (Concepción · Trinidad · Centro · Desamparados)
              </h2>
              <p className="text-xs text-stone-700 leading-relaxed max-w-4xl">
                El Concejo Deliberante de la Ciudad de San Juan dio estado parlamentario en junio de 2025 al proyecto de ordenanza que oficializa los 4 distritos históricos y el isologo de 4 pétalos. <strong>Advertencia epistémica obligatoria:</strong> Los límites viales y denominaciones se presentan con carácter provisional bajo gobernanza R9/R15.
              </p>
            </div>
          </div>

          <button
            onClick={() => setMostrarAuditoriaEjeA(!mostrarAuditoriaEjeA)}
            className="px-3.5 py-2 text-xs font-bold rounded-xl border border-amber-400 bg-white hover:bg-amber-100 text-amber-900 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-2xs"
          >
            <Table className="w-3.5 h-3.5" />
            <span>{mostrarAuditoriaEjeA ? 'Ocultar Auditoría Eje A' : 'Auditoría Eje A (Fuentes)'}</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* SECCIÓN DESPLEGABLE: AUDITORÍA DE INVESTIGACIÓN DEL EJE A          */}
      {/* =================================================================== */}
      {mostrarAuditoriaEjeA && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-stone-900">
                Matriz de Investigación Exhaustiva · Eje A (Líneas A-1 a A-6)
              </h3>
              <p className="text-xs text-stone-500">
                Cada hallazgo está verificado con fuente, URL, fecha y estado honesto ADR-034. Cero derivaciones espurias.
              </p>
            </div>
            <span className="text-xs font-mono text-stone-500">6 Registros Auditados</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600 font-mono text-[11px]">
                  <th className="py-2.5 px-3">Línea</th>
                  <th className="py-2.5 px-3">Tema</th>
                  <th className="py-2.5 px-3">Hallazgo Verificado</th>
                  <th className="py-2.5 px-3">Fuente Primaria / Institucional</th>
                  <th className="py-2.5 px-3">Fecha</th>
                  <th className="py-2.5 px-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {INVESTIGACION_EJE_A.map((item, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-stone-800">{item.linea}</td>
                    <td className="py-3 px-3 font-medium text-stone-900 max-w-48">{item.tema}</td>
                    <td className="py-3 px-3 text-stone-600 max-w-md leading-relaxed">{item.hallazgo}</td>
                    <td className="py-3 px-3 text-stone-500 max-w-44 text-[11px]">
                      <span>{item.fuente}</span>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-sky-700 hover:underline block font-mono text-[10px] truncate max-w-xs mt-0.5"
                      >
                        {item.url}
                      </a>
                    </td>
                    <td className="py-3 px-3 font-mono text-stone-500 whitespace-nowrap">{item.fecha}</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono border ${
                        item.estado === 'validado'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : item.estado === 'comunitario'
                          ? 'bg-sky-50 text-sky-800 border-sky-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}>
                        {item.estado === 'validado' ? '✓ Validado' : item.estado === 'comunitario' ? '◈ Comunitario' : '◐ Pendiente'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Resumen de 10 Accionables y Desconocidos Explícitos */}
          <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 text-xs space-y-2">
            <h4 className="font-bold text-stone-900 text-sm">
              Síntesis de 10 Accionables de Gobernanza y Desconocidos Honesto (Unknowns)
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-stone-700 leading-relaxed">
              <li><strong>Sanción de Ordenanza:</strong> Se mantiene catalogada como ◐ pendiente sin asignar número de norma definitivo.</li>
              <li><strong>Subnodos Canónicos:</strong> Concepción y Trinidad ratificados en NCAP-R2; Centro y Desamparados usan etiquetas provisorias hasta la decisión formal de la DH.</li>
              <li><strong>Doble Pertenencia Basílica:</strong> Declaración expresa de la condición interdepartamental Capital / Rivadavia.</li>
              <li><strong>Exclusión Estadio CA Trinidad:</strong> «El Templo» excluido de la jurisdicción de Capital (radicado en Rawson).</li>
              <li><strong>Rechazo Error 5.432 hab:</strong> Wikidata replica el mismo valor erróneo para Concepción y Trinidad; descartado por completo.</li>
              <li><strong>Población Distrital:</strong> Asignada honestamente como «◇ unknown, sin fuente» al no existir segregación censal CPV2022.</li>
              <li><strong>Debate Fundacional 1562:</strong> Expuesto como controversia científica activa (historia tradicional vs. Instituto Gambier).</li>
              <li><strong>Join CUE y REFES:</strong> Hospital Rawson y escuelas centenarias vinculados por código numérico de registro oficial.</li>
              <li><strong>Corredores Red Tulum:</strong> Articulación troncal de Líneas 103 y 20 en la matriz de movilidad distrital.</li>
              <li><strong>Salvaguarda ADR-027:</strong> El formulario de testimonio comunitario no contiene casillas premarcadas.</li>
            </ol>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SELECTOR DE DISTRITOS (BARRA INTERACTIVA SEGMENTADA)               */}
      {/* =================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-stone-200">
        <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-stone-100 rounded-xl">
          {DISTRITOS_CAPITAL.map((dist) => (
            <button
              key={dist.id}
              onClick={() => {
                setDistritoActivoId(dist.id);
                setFiltroPecMicrocentro(false);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                distritoActivoId === dist.id && !filtroPecMicrocentro
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: dist.colorHex }}
              ></span>
              <span>{dist.nombre}</span>
              <span className="text-[10px] font-mono text-stone-400">({dist.orientacion})</span>
            </button>
          ))}
        </div>

        {/* Botón Lente Rápida Microcentro PEC */}
        <button
          onClick={() => {
            setDistritoActivoId('capital-centro');
            setFiltroPecMicrocentro(!filtroPecMicrocentro);
          }}
          className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            filtroPecMicrocentro
              ? 'bg-purple-900 text-white border-purple-950 shadow-xs'
              : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
          }`}
        >
          <span>Lente Núcleo PEC (Peatonal)</span>
          <span className="text-[10px] font-mono bg-purple-200/50 px-1.5 py-0.5 rounded">
            {filtroPecMicrocentro ? 'Activado' : 'Filtro'}
          </span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* CUADRÍCULA PRINCIPAL: CROQUIS VECTORIAL + DETALLE DEL DISTRITO     */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda (7 cols): Mapa Vectorial + Rutas de Proximidad */}
        <div className="lg:col-span-7 space-y-6">
          <CroquisDistritalVectorial
            distritoSeleccionadoId={distritoActivoId}
            onSeleccionarDistrito={(id) => {
              if (id === 'nucleo-pec') {
                setDistritoActivoId('capital-centro');
                setFiltroPecMicrocentro(true);
              } else {
                setDistritoActivoId(id as 'concepcion' | 'trinidad' | 'capital-centro' | 'desamparados');
                setFiltroPecMicrocentro(false);
              }
            }}
            clusterActivoId={clusterActivoId}
          />

          {/* Rutas de Proximidad y Conectividad (Patrón Dato → Interpretación → Sugerencia) */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-stone-900">
                  Heatmap de Rutas de Proximidad Interdistrital
                </h3>
              </div>
              <span className="text-[11px] font-mono text-stone-500">Dato → Interpretación → Sugerencia</span>
            </div>

            <div className="space-y-3">
              {RUTAS_PROXIMIDAD_HEATMAP.map((ruta) => (
                <div key={ruta.id} className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/50 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-bold text-stone-900">{ruta.nombreRuta}</span>
                    <span className="font-mono text-[11px] text-stone-500">
                      {ruta.distritoOrigen} ➔ {ruta.distritoDestino} · {ruta.flujoEstimado}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] text-stone-600">
                    <p><strong className="text-stone-800">Dato:</strong> {ruta.dato}</p>
                    <p><strong className="text-stone-800">Interpretación:</strong> {ruta.interpretacion}</p>
                    <p><strong className="text-stone-800">Sugerencia:</strong> {ruta.sugerencia}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Columna Derecha (5 cols): Drawer de Detalle Exhaustivo del Distrito */}
        <div className="lg:col-span-5">
          <DistritoDetailDrawer
            distrito={distritoSeleccionado}
            onCerrar={() => setDistritoActivoId('capital-centro')}
            onFiltrarCluster={(id) => setClusterActivoId(id)}
          />
        </div>
      </div>

      {/* =================================================================== */}
      {/* SECCIÓN INFERIOR: LOS 6 CLÚSTERES TEMÁTICOS TRANSVERSALES          */}
      {/* =================================================================== */}
      <ClusteresTransversalesPanel
        clusterActivoId={clusterActivoId}
        onSeleccionarCluster={(id) => setClusterActivoId(id)}
        onFiltrarDistrito={(distId) => {
          setDistritoActivoId(distId);
          setFiltroPecMicrocentro(false);
        }}
      />
    </div>
  );
};
