/**
 * La lista de lugares no se pudo descargar (WP-2.3a, texto de la ficha §6 de
 * FICHAS_PANTALLAS_OLA2_DESTRABADAS.md). Se dice en una línea y se puede
 * volver a pedir; el resto de la pantalla sigue andando.
 */
export function FallaLugares({ onReintentar }: { onReintentar: () => void }) {
  return (
    <p role="alert" style={{ margin: 0, padding: '8px 12px', fontSize: '0.875rem', color: 'var(--color-text-primary)' }}>
      No pudimos cargar los lugares.{' '}
      <button type="button" className="btn-filter" style={{ minHeight: '44px' }} onClick={onReintentar}>
        Reintentar
      </button>
    </p>
  );
}
