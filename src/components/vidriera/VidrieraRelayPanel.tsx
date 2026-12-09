import React from 'react';
import type { User } from 'firebase/auth';
import { AlertTriangle, CheckCircle2, Send } from 'lucide-react';
import type { RelayInquiryDoc, RelayMotivo } from '../../hooks/useRelayInquiries';

const MOTIVO_LABELS: Record<RelayMotivo, string> = {
  consulta_disponibilidad: 'Consulta de disponibilidad productiva',
  articulacion_institucional: 'Articulación institucional / técnica',
  visita_territorial: 'Coordinación de visita territorial',
  pedido_presupuesto_cooperativo: 'Pedido de presupuesto cooperativo',
};

interface VidrieraRelayPanelProps {
  entityName: string;
  user: User | null;
  signingIn: boolean;
  onSignIn: () => Promise<void>;
  motivo: RelayMotivo;
  onChangeMotivo: (val: RelayMotivo) => void;
  mensaje: string;
  onChangeMensaje: (val: string) => void;
  sendingRelay: boolean;
  onSubmitRelay: (e: React.FormEvent) => void;
  relayFeedback: { type: 'success' | 'error'; text: string } | null;
  relayReadError: string | null;
  myInquiries: RelayInquiryDoc[];
  onMarkResponded: (inq: RelayInquiryDoc) => void;
}

export const VidrieraRelayPanel: React.FC<VidrieraRelayPanelProps> = ({
  entityName,
  user,
  signingIn,
  onSignIn,
  motivo,
  onChangeMotivo,
  mensaje,
  onChangeMensaje,
  sendingRelay,
  onSubmitRelay,
  relayFeedback,
  relayReadError,
  myInquiries,
  onMarkResponded,
}) => {
  return (
    <div className="space-y-4">
      <form
        onSubmit={onSubmitRelay}
        className="p-4 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[#1C1917]">
            Consulta por Relay Institucional (Sin PII)
          </h3>
          {!user && (
            <button
              type="button"
              onClick={() => void onSignIn()}
              disabled={signingIn}
              className="text-[11px] font-semibold text-[#9A3412] underline"
            >
              {signingIn ? 'Conectando...' : 'Acceso Google'}
            </button>
          )}
        </div>

        <div>
          <label htmlFor="relay-motivo-select" className="block text-[11px] text-[#57534E] mb-1">
            Motivo de articulación
          </label>
          <select
            id="relay-motivo-select"
            value={motivo}
            onChange={(e) => onChangeMotivo(e.target.value as RelayMotivo)}
            className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
          >
            {(Object.keys(MOTIVO_LABELS) as RelayMotivo[]).map((key) => (
              <option key={key} value={key}>
                {MOTIVO_LABELS[key]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="relay-mensaje-input" className="block text-[11px] text-[#57534E] mb-1">
            Mensaje trazable (sin teléfonos, emails ni DNI)
          </label>
          <textarea
            id="relay-mensaje-input"
            rows={3}
            value={mensaje}
            onChange={(e) => onChangeMensaje(e.target.value)}
            maxLength={800}
            placeholder={`Ej.: Consulta institucional sobre disponibilidad de ${entityName} para feria o nodo de proximidad...`}
            className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
          />
        </div>

        <button
          type="submit"
          disabled={sendingRelay}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] disabled:opacity-60 min-h-[40px]"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{sendingRelay ? 'Canalizando...' : 'Enviar consulta por Relay'}</span>
        </button>

        {relayFeedback && (
          <p
            role="status"
            className={`text-xs flex items-start gap-1.5 ${
              relayFeedback.type === 'success' ? 'text-[#15803D]' : 'text-[#9A3412]'
            }`}
          >
            {relayFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{relayFeedback.text}</span>
          </p>
        )}
      </form>

      {relayReadError && (
        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded p-2">
          {relayReadError}
        </p>
      )}

      {user && myInquiries.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[#E7E2D8]">
          <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
            Tus consultas Relay enviadas ({myInquiries.length})
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {myInquiries.map((inq) => (
              <div
                key={inq.id}
                className="p-2.5 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#1C1917] truncate">
                    {inq.targetEntityName}
                  </span>
                  <span className="font-mono text-[11px] text-[#9A3412] shrink-0">
                    {inq.estado}
                  </span>
                </div>
                <p className="text-[11px] text-[#57534E] line-clamp-2">{inq.mensaje}</p>
                {inq.estado !== 'respondido' && (
                  <button
                    type="button"
                    onClick={() => onMarkResponded(inq)}
                    className="text-[11px] font-semibold text-[#15803D] hover:underline"
                  >
                    Confirmar recepción / cierre
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
