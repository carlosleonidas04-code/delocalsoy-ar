import { useState, type FormEvent } from 'react';
import { Lock, MessageSquare, Send } from 'lucide-react';
import { MARKETPLACE_MOTIVO_LABELS } from '../lib/marketplaceCatalog';
import {
  cerrarHiloDirecto,
  enviarRespuestaHilo,
  type MarketplaceThread,
} from '../lib/marketplaceChatStore';

interface MarketplaceChatThreadBoxProps {
  thread: MarketplaceThread;
  viewerRole: 'vecino' | 'comercio';
  onThreadUpdated: (updated: MarketplaceThread) => void;
}

export function MarketplaceChatThreadBox({
  thread,
  viewerRole,
  onThreadUpdated,
}: MarketplaceChatThreadBoxProps) {
  const [replyText, setReplyText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleReplySubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = enviarRespuestaHilo({
      threadId: thread.id,
      senderRole: viewerRole,
      body: replyText,
    });
    if (res.ok && res.thread) {
      setReplyText('');
      onThreadUpdated(res.thread);
    } else {
      setFeedback(res.mensaje);
    }
  };

  const handleClose = () => {
    const nextList = cerrarHiloDirecto(thread.id);
    const updated = nextList.find((t) => t.id === thread.id);
    if (updated) onThreadUpdated(updated);
  };

  const estadoLabel =
    thread.estado === 'respondido'
      ? 'Respondido'
      : thread.estado === 'cerrado'
        ? 'Cerrado'
        : 'Abierto';

  return (
    <div
      style={{
        marginTop: '0.75rem',
        padding: '0.875rem',
        borderRadius: '0.5rem',
        border: '1px solid var(--color-border-default)',
        background: 'var(--color-bg-inset)',
        display: 'grid',
        gap: '0.75rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          borderBottom: '1px solid var(--color-border-default)',
          paddingBottom: '0.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9375rem', fontWeight: 700 }}>
          <MessageSquare size={16} aria-hidden="true" />
          <span>
            {viewerRole === 'vecino' ? thread.comercioNombre : 'Conversación con vecino/a'} ·{' '}
            {MARKETPLACE_MOTIVO_LABELS[thread.motivo]}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="vitrina-comercios__etiqueta">{estadoLabel}</span>
          {thread.estado !== 'cerrado' && (
            <button
              type="button"
              className="vitrina-comercios__boton"
              onClick={handleClose}
            >
              Cerrar charla
            </button>
          )}
        </div>
      </div>

      <div
        aria-live="polite"
        aria-label="Historial de mensajes directos"
        style={{
          display: 'grid',
          gap: '0.5rem',
          maxHeight: '16rem',
          overflowY: 'auto',
        }}
      >
        {thread.messages.map((msg) => {
          const isOwn = msg.senderRole === viewerRole;
          return (
            <div
              key={msg.id}
              style={{
                justifySelf: isOwn ? 'end' : 'start',
                maxWidth: '90%',
                padding: '0.625rem 0.75rem',
                borderRadius: '0.5rem',
                border: isOwn
                  ? '1px solid var(--color-border-accent)'
                  : '1px solid var(--color-border-default)',
                background: isOwn ? 'var(--color-accent-subtle)' : 'var(--color-bg-surface)',
              }}
            >
              <p
                style={{
                  margin: '0 0 0.25rem',
                  fontSize: '0.875rem',
                  color: 'var(--color-text-secondary)',
                }}
              >
                {msg.senderAlias} · <span className="tabular-nums">{msg.createdAtLabel}</span>
              </p>
              <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--color-text-primary)' }}>
                {msg.body}
              </p>
            </div>
          );
        })}
      </div>

      {thread.estado === 'cerrado' ? (
        <p className="vitrina-comercios__nota">
          Esta conversación está cerrada. Podés iniciar una nueva consulta cuando necesites.
        </p>
      ) : (
        <form onSubmit={handleReplySubmit} style={{ display: 'grid', gap: '0.5rem' }}>
          <p
            className="vitrina-comercios__nota"
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}
          >
            <Lock size={14} aria-hidden="true" />
            <span>Sin teléfonos ni documentos dentro del chat interno.</span>
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <label htmlFor={'reply-' + thread.id} className="vitrina-comercios__solo-lectores">
              Responder mensaje
            </label>
            <input
              id={'reply-' + thread.id}
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              maxLength={500}
              placeholder={
                viewerRole === 'comercio'
                  ? 'Respondé horarios, disponibilidad o retiro…'
                  : 'Escribí tu respuesta al comercio…'
              }
              style={{
                flex: '1 1 220px',
                minHeight: '44px',
                padding: '0.5rem 0.75rem',
                fontSize: '0.9375rem',
                borderRadius: '6px',
                border: '1px solid var(--color-border-strong)',
                background: 'var(--color-bg-surface)',
                color: 'var(--color-text-primary)',
              }}
            />
            <button
              type="submit"
              className="vitrina-comercios__boton"
              disabled={replyText.trim().length < 2}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
            >
              <Send size={15} aria-hidden="true" />
              <span>Responder</span>
            </button>
          </div>
          {feedback !== null && (
            <p role="alert" className="vitrina-comercios__nota" style={{ color: 'var(--state-rechazado-fg)' }}>
              {feedback}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
