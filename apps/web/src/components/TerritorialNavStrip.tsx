/**
 * DELocalSoy.AR — Franja continua de navegación de Nodos y Subnodos.
 *
 * Características:
 * - Dos niveles coherentes: Nodos (Capital, Caucete, Valle de Iglesia) + despliegue animado de Subnodos del nodo activo.
 * - Ruta jerárquica animada (San Juan › Nodo › Subnodo) con vuelta rápida al nodo completo.
 * - WCAG 2.2 AA: objetivos táctiles mínimos de 44 px y cero dependencias de UI externas.
 */
import { useState, type CSSProperties } from 'react';
import {
  NODOS_NAV_ITEMS,
  getNodoNavItem,
  getSubnodosByNode,
  type NodoCanonicoId,
  type SubnodoNavItem,
} from '../lib/nodosSubnodosCatalog';
import { COLORS } from '../lib/DelocalSoyBrand';

export interface TerritorialNavStripProps {
  activeNodeId: NodoCanonicoId;
  activeSubnodoId: string | null;
  onSelectNode: (nodeId: NodoCanonicoId) => void;
  onSelectSubnodo: (subnodoId: string | null) => void;
  onNavigateHash?: (hash: string) => void;
}

const stripContainerStyle: CSSProperties = {
  backgroundColor: 'var(--color-bg-elevated, #1F1A14)',
  borderBottom: `1px solid var(--color-border-default, ${COLORS.border})`,
};

const innerStyle: CSSProperties = {
  maxWidth: '80rem',
  margin: '0 auto',
  padding: '10px 16px',
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
};

const nodeGroupStyle: CSSProperties = {
  display: 'inline-flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '4px',
  padding: '4px',
  borderRadius: '12px',
  backgroundColor: 'var(--color-bg-inset, #120F0B)',
  border: `1px solid var(--color-border-default, ${COLORS.border})`,
};

export function TerritorialNavStrip({
  activeNodeId,
  activeSubnodoId,
  onSelectNode,
  onSelectSubnodo,
  onNavigateHash,
}: TerritorialNavStripProps) {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const activeNodo = getNodoNavItem(activeNodeId);
  const subnodos = getSubnodosByNode(activeNodeId);
  const activeSubnodo: SubnodoNavItem | null =
    subnodos.find((s) => s.id === activeSubnodoId) || null;

  const handleNodeClick = (nodeId: NodoCanonicoId) => {
    if (nodeId === activeNodeId) {
      setDrawerOpen((prev) => !prev);
      return;
    }
    onSelectNode(nodeId);
    setDrawerOpen(true);
  };

  return (
    <section
      aria-label="Navegación continua de nodos y subnodos"
      className="dl-territorial-nav-strip"
      style={stripContainerStyle}
    >
      <div style={innerStyle}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div role="group" aria-label="Nodos territoriales (orden alfabético, sin ranking)" style={nodeGroupStyle}>
            {NODOS_NAV_ITEMS.map((nodo) => {
              const selected = activeNodeId === nodo.id;
              const expanded = selected && drawerOpen;
              return (
                <button
                  key={nodo.id}
                  type="button"
                  aria-pressed={selected}
                  aria-expanded={expanded}
                  onClick={() => handleNodeClick(nodo.id)}
                  style={{
                    minHeight: '44px',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: selected ? `var(--color-accent-primary, ${COLORS.dorado})` : 'transparent',
                    color: selected ? '#0D0B08' : `var(--color-text-secondary, ${COLORS.textoSuave})`,
                  }}
                >
                  <span>{nodo.label}</span>
                  <span aria-hidden="true" style={{ fontSize: '11px', opacity: expanded ? 1 : 0.7 }}>
                    {expanded ? '▲' : '▼'}
                  </span>
                </button>
              );
            })}
          </div>

          {onNavigateHash && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <button
                type="button"
                onClick={() =>
                  onNavigateHash(
                    activeSubnodo
                      ? `#nodo/${activeNodo.slug}/${activeSubnodo.slug}`
                      : `#nodo/${activeNodo.slug}`,
                  )
                }
                style={{
                  minHeight: '44px',
                  padding: '0 10px',
                  border: 'none',
                  background: 'transparent',
                  color: `var(--color-accent-primary, ${COLORS.dorado})`,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Expediente
              </button>
              <button
                type="button"
                onClick={() => onNavigateHash('#comparar')}
                style={{
                  minHeight: '44px',
                  padding: '0 10px',
                  border: 'none',
                  background: 'transparent',
                  color: `var(--color-accent-secondary, ${COLORS.celeste})`,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Comparar
              </button>
            </div>
          )}
        </div>

        <div
          style={{
            paddingTop: '8px',
            borderTop: '1px solid var(--color-border-hairline, #262018)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <nav
            key={`${activeNodeId}:${activeSubnodo?.id ?? 'all'}`}
            aria-label="Ruta territorial"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '6px',
              fontSize: '14px',
              color: `var(--color-text-secondary, ${COLORS.textoSuave})`,
            }}
          >
            <span>San Juan</span>
            <span aria-hidden="true">›</span>
            <button
              type="button"
              onClick={() => onSelectSubnodo(null)}
              aria-current={!activeSubnodo ? 'location' : undefined}
              style={{
                minHeight: '44px',
                padding: '0 8px',
                border: 'none',
                borderRadius: '8px',
                background: 'transparent',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: activeSubnodo ? 500 : 600,
                color: activeSubnodo
                  ? `var(--color-accent-secondary, ${COLORS.celeste})`
                  : `var(--color-text-primary, ${COLORS.texto})`,
              }}
            >
              {activeNodo.label}
            </button>
            {activeSubnodo && (
              <>
                <span aria-hidden="true">›</span>
                <span
                  aria-current="location"
                  style={{
                    fontWeight: 600,
                    color: `var(--color-accent-primary, ${COLORS.dorado})`,
                  }}
                >
                  {activeSubnodo.nombreCorto}
                </span>
              </>
            )}
          </nav>

          <button
            type="button"
            aria-expanded={drawerOpen}
            aria-controls="apps-web-subnodos-drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
            style={{
              minHeight: '44px',
              padding: '6px 12px',
              borderRadius: '10px',
              border: `1px solid ${COLORS.border}`,
              backgroundColor: COLORS.bgCard,
              color: COLORS.texto,
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {drawerOpen ? 'Ocultar subnodos' : `Ver subnodos (${subnodos.length})`}
          </button>
        </div>

        {drawerOpen && (
          <div
            id="apps-web-subnodos-drawer"
            key={activeNodeId}
            role="group"
            aria-label={`Subnodos de ${activeNodo.label}`}
            className="dl-drawer-enter"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              padding: '10px',
              borderRadius: '12px',
              backgroundColor: 'var(--color-bg-inset, #120F0B)',
              border: `1px solid var(--color-border-default, ${COLORS.border})`,
            }}
          >
            <button
              type="button"
              aria-pressed={activeSubnodoId === null}
              onClick={() => onSelectSubnodo(null)}
              style={{
                minHeight: '44px',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                border: `1px solid ${
                  activeSubnodoId === null ? COLORS.dorado : COLORS.border
                }`,
                backgroundColor:
                  activeSubnodoId === null ? COLORS.bgCard : '#120F0B',
                color:
                  activeSubnodoId === null ? COLORS.dorado : COLORS.textoSuave,
              }}
            >
              Todo {activeNodo.label}
            </button>
            {subnodos.map((sub) => {
              const selected = activeSubnodoId === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectSubnodo(selected ? null : sub.id)}
                  style={{
                    minHeight: '44px',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: selected ? 600 : 500,
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    border: `1px solid ${selected ? COLORS.dorado : COLORS.border}`,
                    backgroundColor: selected ? COLORS.dorado : COLORS.bgCard,
                    color: selected ? '#0D0B08' : COLORS.texto,
                  }}
                >
                  {sub.coordsProtected ? `${sub.nombreCorto} (resguardo)` : sub.nombreCorto}
                </button>
              );
            })}
          </div>
        )}

        {activeSubnodo?.coordsProtected && (
          <p style={{ margin: 0, fontSize: '14px', color: COLORS.ambar }}>
            {activeSubnodo.notaR15}
          </p>
        )}
      </div>
    </section>
  );
}

export default TerritorialNavStrip;
