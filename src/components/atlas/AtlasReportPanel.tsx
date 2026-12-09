import React from 'react';
import type { User } from 'firebase/auth';
import { AlertTriangle, CheckCircle2, FileText, RefreshCw, Send } from 'lucide-react';
import type { NodeSummaryMeta } from '../../data/territorialCatalog';
import type {
  ReportCategory,
  ReportStatus,
  TerritorialReportDoc,
} from '../../hooks/useTerritorialReports';
import { HonestStateSignal } from '../common/HonestStateSignal';

interface AtlasReportPanelProps {
  nodeMeta: NodeSummaryMeta;
  user: User | null;
  signingIn: boolean;
  onSignIn: () => Promise<void>;
  subnodoOptions: Array<{ id: string; nombre: string }>;
  reportCategoria: ReportCategory;
  onChangeCategoria: (val: ReportCategory) => void;
  reportSubnodo: string;
  onChangeSubnodo: (val: string) => void;
  reportTitulo: string;
  onChangeTitulo: (val: string) => void;
  reportDescripcion: string;
  onChangeDescripcion: (val: string) => void;
  reportVisibility: 'public' | 'private';
  onChangeVisibility: (val: 'public' | 'private') => void;
  submittingReport: boolean;
  onSubmitReport: (e: React.FormEvent) => void;
  reportFeedback: { type: 'success' | 'error'; text: string } | null;
  reportReadError: string | null;
  combinedNodeReports: TerritorialReportDoc[];
  updatingReportId: string | null;
  onAdvanceStatus: (rep: TerritorialReportDoc, nextStatus: ReportStatus) => void;
  onRefreshReports: () => void;
}

export const AtlasReportPanel: React.FC<AtlasReportPanelProps> = ({
  nodeMeta,
  user,
  signingIn,
  onSignIn,
  subnodoOptions,
  reportCategoria,
  onChangeCategoria,
  reportSubnodo,
  onChangeSubnodo,
  reportTitulo,
  onChangeTitulo,
  reportDescripcion,
  onChangeDescripcion,
  reportVisibility,
  onChangeVisibility,
  submittingReport,
  onSubmitReport,
  reportFeedback,
  reportReadError,
  combinedNodeReports,
  updatingReportId,
  onAdvanceStatus,
  onRefreshReports,
}) => {
  return (
    <div className="space-y-5">
      <form
        onSubmit={onSubmitReport}
        className="p-4 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
            <span>Nuevo Reporte Territorial ({nodeMeta.nombreCorto})</span>
          </h3>
          {!user && (
            <button
              type="button"
              onClick={() => void onSignIn()}
              disabled={signingIn}
              className="text-[11px] font-semibold text-[#9A3412] underline hover:text-[#7C2D12]"
            >
              {signingIn ? 'Conectando...' : 'Iniciar sesión Google'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="atlas-report-categoria"
              className="block text-[11px] font-medium text-[#57534E] mb-1"
            >
              Categoría
            </label>
            <select
              id="atlas-report-categoria"
              value={reportCategoria}
              onChange={(e) => onChangeCategoria(e.target.value as ReportCategory)}
              className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
            >
              <option value="Espacio Público">Espacio Público</option>
              <option value="Accesibilidad">Accesibilidad</option>
              <option value="Alumbrado">Alumbrado</option>
              <option value="Vialidad">Vialidad</option>
              <option value="Hídrico / Pluvial">Hídrico / Pluvial</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="atlas-report-subnodo"
              className="block text-[11px] font-medium text-[#57534E] mb-1"
            >
              Subnodo
            </label>
            <select
              id="atlas-report-subnodo"
              value={reportSubnodo}
              onChange={(e) => onChangeSubnodo(e.target.value)}
              className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
            >
              {subnodoOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="atlas-report-titulo"
            className="block text-[11px] font-medium text-[#57534E] mb-1"
          >
            Título del hallazgo (sin datos personales)
          </label>
          <input
            id="atlas-report-titulo"
            type="text"
            value={reportTitulo}
            onChange={(e) => onChangeTitulo(e.target.value)}
            maxLength={160}
            placeholder="Ej.: Rampa obstruida en esquina oeste de la plaza"
            className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
          />
        </div>

        <div>
          <label
            htmlFor="atlas-report-descripcion"
            className="block text-[11px] font-medium text-[#57534E] mb-1"
          >
            Descripción territorial objetiva
          </label>
          <textarea
            id="atlas-report-descripcion"
            rows={3}
            value={reportDescripcion}
            onChange={(e) => onChangeDescripcion(e.target.value)}
            maxLength={1000}
            placeholder="Describe el estado físico del espacio, acceso o servicio sin incluir nombres ni teléfonos..."
            className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <select
            value={reportVisibility}
            onChange={(e) => onChangeVisibility(e.target.value as 'public' | 'private')}
            aria-label="Visibilidad del reporte"
            className="text-[11px] bg-white border border-[#E7E2D8] rounded-md px-2 py-1.5 text-[#57534E]"
          >
            <option value="public">Visibilidad: Pública</option>
            <option value="private">Visibilidad: Privada</option>
          </select>

          <button
            type="submit"
            disabled={submittingReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] disabled:opacity-60 min-h-[38px]"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{submittingReport ? 'Guardando...' : 'Registrar reporte'}</span>
          </button>
        </div>

        {reportFeedback && (
          <p
            role="status"
            className={`text-xs flex items-start gap-1.5 ${
              reportFeedback.type === 'success' ? 'text-[#15803D]' : 'text-[#9A3412]'
            }`}
          >
            {reportFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{reportFeedback.text}</span>
          </p>
        )}
      </form>

      {/* Lista de Reportes Territoriales */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
            Bitácora de reportes en {nodeMeta.nombreCorto}
          </h3>
          <button
            type="button"
            onClick={onRefreshReports}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#57534E] hover:text-[#1C1917]"
          >
            <RefreshCw className="w-3 h-3" aria-hidden="true" />
            <span>Sincronizar</span>
          </button>
        </div>

        {reportReadError && (
          <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded p-2">
            {reportReadError}
          </p>
        )}

        {combinedNodeReports.length === 0 ? (
          <p className="text-xs text-[#57534E] italic">
            Sin reportes registrados en este nodo todavía.
          </p>
        ) : (
          combinedNodeReports.map((rep) => {
            const isOwner = Boolean(user && rep.ownerId === user.uid);
            return (
              <article
                key={rep.id}
                className="p-3.5 rounded-lg border border-[#E7E2D8] bg-white space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#57534E]">
                    {rep.categoria} · {rep.subnodoNombre}
                  </span>
                  <HonestStateSignal state={rep.estadoHonesto} compact />
                </div>
                <h4 className="text-sm font-semibold text-[#1C1917] leading-snug">{rep.titulo}</h4>
                <p className="text-xs text-[#44403C] leading-relaxed">{rep.descripcion}</p>
                <div className="pt-2 border-t border-[#F4F0E8] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57534E]">
                  <span className="font-mono tabular-nums">
                    Estado: <strong className="text-[#1C1917]">{rep.estado}</strong>
                    {rep.createdAtIso ? ` · ${rep.createdAtIso}` : ''}
                  </span>
                  {isOwner && rep.estado === 'recibido' && (
                    <button
                      type="button"
                      disabled={updatingReportId === rep.id}
                      onClick={() => onAdvanceStatus(rep, 'en_revision')}
                      className="text-[#9A3412] font-semibold hover:underline"
                    >
                      Pasar a revisión
                    </button>
                  )}
                  {isOwner && rep.estado === 'en_revision' && (
                    <button
                      type="button"
                      disabled={updatingReportId === rep.id}
                      onClick={() => onAdvanceStatus(rep, 'resuelto')}
                      className="text-[#15803D] font-semibold hover:underline"
                    >
                      Marcar resuelto
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
