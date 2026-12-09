import React from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  Compass,
  Download,
  FileJson,
  Globe,
  Lock,
  RefreshCw,
  Shield,
  Trash2,
} from 'lucide-react';
import { HONEST_EPISTEMIC_STATES_PALETTE } from '../../../packages/contracts/src/index';
import type { AuditoriaTemporalEspacial, EstadoHonesto } from './streetViewLabData';

interface StreetViewAuditsHistoryProps {
  auditFilterScope: 'point' | 'node' | 'all';
  onChangeFilterScope: (scope: 'point' | 'node' | 'all') => void;
  loadingAudits: boolean;
  cloudError: string | null;
  displayedAudits: AuditoriaTemporalEspacial[];
  user: User | null;
  onRefresh: () => void;
  onDownloadGeoJSON: () => void;
  onLoadAuditIntoViewer: (audit: AuditoriaTemporalEspacial) => void;
  onAcknowledgeAudit: (audit: AuditoriaTemporalEspacial, nextState: EstadoHonesto) => void;
  onDeleteAudit: (audit: AuditoriaTemporalEspacial) => void;
}

export const StreetViewAuditsHistory: React.FC<StreetViewAuditsHistoryProps> = ({
  auditFilterScope,
  onChangeFilterScope,
  loadingAudits,
  cloudError,
  displayedAudits,
  user,
  onRefresh,
  onDownloadGeoJSON,
  onLoadAuditIntoViewer,
  onAcknowledgeAudit,
  onDeleteAudit,
}) => {
  return (
    <section className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#1C1917]">
            Registro Temporal en la Nube &amp; Trazabilidad SHA-256
          </h2>
          <p className="text-xs text-[#57534E]">
            Metadatos de panorama, puntajes de evolución y alineación estratégica almacenados en
            Firestore (sin caché permanente de imágenes de Street View).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#F4F0E8] rounded-lg">
            {(
              [
                { id: 'point', label: 'Este punto' },
                { id: 'node', label: 'Este nodo' },
                { id: 'all', label: 'Toda la red' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onChangeFilterScope(f.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  auditFilterScope === f.id
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E2D8] bg-white text-xs font-semibold text-[#1C1917] hover:bg-[#FBF9F5]"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Actualizar</span>
          </button>

          <button
            type="button"
            disabled={displayedAudits.length === 0}
            onClick={onDownloadGeoJSON}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7E2D8] bg-white text-xs font-semibold text-[#1C1917] hover:bg-[#FBF9F5] disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>GeoJSON SRID 4326</span>
          </button>
        </div>
      </div>

      {cloudError && (
        <div
          role="alert"
          className="p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{cloudError}</span>
        </div>
      )}

      {loadingAudits ? (
        <div className="space-y-2 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-12 bg-[#F4F0E8] rounded-lg border border-[#E7E2D8]" />
          ))}
        </div>
      ) : displayedAudits.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-[#D6D3D1] rounded-lg space-y-2">
          <FileJson className="w-6 h-6 text-[#78716C] mx-auto" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#1C1917]">
            Aún no hay auditorías espaciales guardadas para este filtro
          </p>
          <p className="text-xs text-[#57534E]">
            Ejecuta un análisis arriba y guárdalo con tu cuenta Google para iniciar la serie
            temporal.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-[#E7E2D8] rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E7E2D8] bg-[#FBF9F5] text-[#57534E] font-semibold">
                <th className="py-2.5 px-3">Espacio / Punto</th>
                <th className="py-2.5 px-3">Captura · Rumbo</th>
                <th className="py-2.5 px-3 text-right">Índice</th>
                <th className="py-2.5 px-3 text-right">Evolución</th>
                <th className="py-2.5 px-3">Estado · Firma SHA-256</th>
                <th className="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E2D8]">
              {displayedAudits.map((aud) => {
                const isOwner = Boolean(user && aud.ownerId === user.uid);
                const honest = HONEST_EPISTEMIC_STATES_PALETTE[aud.estadoHonesto];
                return (
                  <tr key={aud.id} className="hover:bg-[#FBF9F5]">
                    <td className="py-3 px-3">
                      <p className="font-semibold text-[#1C1917]">{aud.pointName}</p>
                      <p className="text-[11px] text-[#57534E] truncate max-w-xs">
                        {aud.auditorName} ·{' '}
                        {aud.visibility === 'public' ? (
                          <span className="inline-flex items-center gap-1">
                            <Globe className="w-3 h-3 inline" aria-hidden="true" /> Público
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Lock className="w-3 h-3 inline" aria-hidden="true" /> Privado
                          </span>
                        )}
                      </p>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#57534E] tabular-nums">
                      {aud.captureDate} · {aud.heading}°
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-[#1C1917] tabular-nums">
                      {aud.compositeScore} / 100
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      <span
                        className={
                          aud.deltaComposite > 0
                            ? 'text-emerald-700 font-semibold'
                            : aud.deltaComposite < 0
                            ? 'text-rose-700 font-semibold'
                            : 'text-[#57534E]'
                        }
                      >
                        {aud.deltaComposite > 0
                          ? `+${aud.deltaComposite}`
                          : aud.deltaComposite}{' '}
                        · {aud.trajectoryLabel}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span className={honest.textClass}>
                          {honest.glyph} {honest.label.split(' ')[0]}
                        </span>
                        <span className="text-[#A8A29E]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#57534E] flex items-center gap-1">
                          <Shield className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                          {aud.sha256Hash.slice(0, 10)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadAuditIntoViewer(aud)}
                          title="Cargar en visor Street View"
                          className="px-2.5 py-1 rounded border border-[#E7E2D8] bg-white text-[#1C1917] hover:bg-[#F4F0E8] font-medium inline-flex items-center gap-1"
                        >
                          <Compass className="w-3 h-3" aria-hidden="true" />
                          <span>Ver</span>
                        </button>
                        {isOwner && aud.estadoHonesto !== 'validado' && (
                          <button
                            type="button"
                            onClick={() => onAcknowledgeAudit(aud, 'validado')}
                            title="Marcar como validado en terreno"
                            className="px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-medium"
                          >
                            Acreditar
                          </button>
                        )}
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => onDeleteAudit(aud)}
                            title="Eliminar auditoría"
                            aria-label={`Eliminar auditoría de ${aud.pointName}`}
                            className="p-1.5 rounded border border-[#E7E2D8] text-[#57534E] hover:text-rose-700 hover:border-rose-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
