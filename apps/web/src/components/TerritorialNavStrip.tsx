/**
 * DELocalSoy.AR — Franja continua compacta desde San Juan con árbol vertical flotante.
 *
 * Características:
 * - Una sola fila fija (San Juan ▾ › Nodo › Subnodo) para no desplazar ni desfasar el contenido inferior.
 * - Menú flotante en árbol vertical desde San Juan: reúne Capital, Caucete y Valle de Iglesia y despliega subnodos debajo del nodo elegido.
 * - WP-2.3a: los lugares de cada departamento se descargan al abrir el menú; los
 *   departamentos están siempre, así que se puede elegir uno sin esperar.
 * - WCAG 2.2 AA: objetivos táctiles mínimos de 44 px, Escape/clic fuera y cero dependencias de UI externas.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useCatalogoLugares } from '../lib/catalogoLugares';
import {
  NODOS_NAV_ITEMS,
  getNodoNavItem,
  type NodoCanonicoId,
  type SubnodoNavItem,
} from '../lib/departamentosNav';
import { FallaLugares } from './FallaLugares';
import { COLORS } from '../lib/DelocalSoyBrand';

export interface TerritorialNavStripProps {
  /** Nodo elegido, o null: sin lugar elegido (WP-0.6·2, R15: una clave inexistente no se disfraza de otro nodo). */
  activeNodeId: NodoCanonicoId | null;
  activeSubnodoId: string | null;
  onSelectNode: (nodeId: NodoCanonicoId) => void;
  onSelectSubnodo: (lugar: SubnodoNavItem | null) => void;
  onNavigateHash?: (hash: string) => void;
}

// Tintas del menú abierto: las del tema. En oscuro valen lo mismo que la marca;
// en claro el marfil fijo no se leía sobre blanco (1,1:1).
const TINTA = `var(--color-text-primary, ${COLORS.texto})`;
const TINTA_SUAVE = `var(--color-text-secondary, ${COLORS.textoSuave})`;

const stripContainerStyle: CSSProperties = {
  position: 'relative',
  zIndex: 20,
  backgroundColor: 'var(--color-bg-elevated, #1F1A14)',
  borderBottom: `1px solid var(--color-border-default, ${COLORS.border})`,
};

const innerStyle: CSSProperties = {
  maxWidth: '80rem',
  margin: '0 auto',
  padding: '6px 16px',
  position: 'relative',
};

export function TerritorialNavStrip({
  activeNodeId,
  activeSubnodoId,
  onSelectNode,
  onSelectSubnodo,
  onNavigateHash,
}: TerritorialNavStripProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedNodeId, setExpandedNodeId] = useState<NodoCanonicoId | null>(activeNodeId);
  const containerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // WP-0.6·2 (R15): activeNodeId null = sin lugar elegido (la clave del hash
  // no existe); la franja no muestra ningún nodo, jamás «Capital» sin avisar.
  const activeNodo = activeNodeId === null ? null : getNodoNavItem(activeNodeId);
  const { estado: estadoLugares, catalogo, reintentar } = useCatalogoLugares(menuOpen);
  const subnodos = activeNodeId === null ? [] : catalogo?.getSubnodosByNode(activeNodeId) ?? [];
  const activeSubnodo: SubnodoNavItem | null =
    subnodos.find((s) => s.id === activeSubnodoId) || null;

  useEffect(() => {
    setExpandedNodeId(activeNodeId);
  }, [activeNodeId]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleToggleMenu = () => {
    setMenuOpen((prev) => {
      const next = !prev;
      if (next) setExpandedNodeId(activeNodeId);
      return next;
    });
  };

  const handleTreeNodeClick = (nodoId: NodoCanonicoId) => {
    if (nodoId !== activeNodeId) {
      onSelectNode(nodoId);
      setExpandedNodeId(nodoId);
      return;
    }
    setExpandedNodeId((prev) => (prev === nodoId ? null : nodoId));
  };

  return (
    <section
      ref={containerRef}
      aria-label="Navegación territorial desde San Juan"
      className="dl-territorial-nav-strip"
      style={stripContainerStyle}
    >
      <div style={innerStyle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            overflowX: 'auto',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={menuOpen}
              aria-haspopup="tree"
              aria-controls="apps-web-san-juan-tree"
              onClick={handleToggleMenu}
              style={{
                minHeight: '44px',
                padding: '6px 12px',
                borderRadius: '10px',
                border: `1px solid ${menuOpen ? COLORS.dorado : COLORS.border}`,
                backgroundColor: menuOpen ? COLORS.dorado : '#120F0B',
                color: menuOpen ? '#0D0B08' : COLORS.texto,
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>San Juan</span>
              <span aria-hidden="true" style={{ fontSize: '11px' }}>
                {menuOpen ? '▲' : '▼'}
              </span>
            </button>

            {activeNodo !== null && (
              <nav
                key={`${activeNodeId}:${activeSubnodo?.id ?? 'all'}`}
                aria-label="Ruta territorial"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '14px',
                  whiteSpace: 'nowrap',
                }}
              >
                <span aria-hidden="true" style={{ color: COLORS.textoTenue }}>
                  ›
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (activeSubnodo) onSelectSubnodo(null);
                    else handleToggleMenu();
                  }}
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
                    // WP-0.1b (rediseño, cabecera clara): la miga llevaba los
                    // colores fijos del tema oscuro (marfil #F5F1E8 sobre el
                    // panel claro #e6f0fa = 1,02:1). Tokens del tema: en claro
                    // tinta #0e1b2a (15,06:1) o azul #2b6cb0 (4,70:1); en
                    // oscuro los tokens valen exactamente los colores de la
                    // marca (marfil / celeste), así que no cambia nada.
                    color: activeSubnodo
                      ? `var(--color-accent-secondary, ${COLORS.celeste})`
                      : `var(--color-text-primary, ${COLORS.texto})`,
                  }}
                >
                  {activeNodo.label}
                </button>
                {activeSubnodo && (
                  <>
                    <span aria-hidden="true" style={{ color: COLORS.textoTenue }}>
                      ›
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleMenu}
                      aria-current="location"
                      style={{
                        minHeight: '44px',
                        padding: '0 8px',
                        border: 'none',
                        borderRadius: '8px',
                        background: 'transparent',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: 600,
                        // WP-0.1b: dorado fijo = 1,35:1 sobre el panel claro.
                        // En claro el acento primario es el azul #1a5490
                        // (6,71:1); en oscuro --color-accent-primary vale
                        // exactamente el dorado de la marca.
                        color: `var(--color-accent-primary, ${COLORS.dorado})`,
                      }}
                    >
                      {activeSubnodo.nombreCorto}
                    </button>
                  </>
                )}
              </nav>
            )}
          </div>

          {onNavigateHash && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', flexShrink: 0 }}>
              {activeNodo !== null && (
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
                    whiteSpace: 'nowrap',
                  }}
                >
                  Expediente
                </button>
              )}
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
                  whiteSpace: 'nowrap',
                }}
              >
                Comparar
              </button>
            </div>
          )}
        </div>

        {menuOpen && (
          <div
            id="apps-web-san-juan-tree"
            role="tree"
            aria-label="Territorios y subnodos de San Juan"
            style={{
              position: 'absolute',
              left: '16px',
              right: '16px',
              maxWidth: '400px',
              top: '100%',
              marginTop: '6px',
              zIndex: 40,
              borderRadius: '14px',
              backgroundColor: 'var(--color-bg-surface, #181410)',
              border: `1px solid ${COLORS.border}`,
              boxShadow: '0 18px 40px rgba(0, 0, 0, 0.55)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '10px 14px',
                borderBottom: `1px solid ${COLORS.border}`,
                backgroundColor: 'var(--color-bg-elevated, #1F1A14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: TINTA }}>
                  San Juan · Red territorial
                </div>
                <div style={{ fontSize: '13px', color: TINTA_SUAVE }}>
                  Elegí un nodo y desplegá sus subnodos
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar menú territorial"
                onClick={() => setMenuOpen(false)}
                style={{
                  minWidth: '44px',
                  minHeight: '44px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'transparent',
                  color: TINTA_SUAVE,
                  fontSize: '16px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ maxHeight: '60vh', overflowY: 'auto', padding: '8px' }}>
              {NODOS_NAV_ITEMS.map((nodo) => {
                const isActiveNode = activeNodeId === nodo.id;
                const isExpanded = expandedNodeId === nodo.id;
                const nodoSubs = catalogo?.getSubnodosByNode(nodo.id) ?? null;
                return (
                  <div
                    key={nodo.id}
                    role="treeitem"
                    aria-expanded={isExpanded}
                    aria-selected={isActiveNode}
                    style={{ marginBottom: '4px' }}
                  >
                    <button
                      type="button"
                      onClick={() => handleTreeNodeClick(nodo.id)}
                      style={{
                        minHeight: '44px',
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        textAlign: 'left',
                        backgroundColor: isActiveNode ? '#262018' : 'transparent',
                        color: isActiveNode ? COLORS.texto : TINTA,
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span aria-hidden="true" style={{ fontSize: '12px', color: isActiveNode ? COLORS.textoSuave : TINTA_SUAVE }}>
                          {isExpanded ? '▾' : '▸'}
                        </span>
                        <span>
                          <span style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
                            {nodo.label}
                          </span>
                          <span style={{ display: 'block', fontSize: '13px', color: isActiveNode ? COLORS.textoSuave : TINTA_SUAVE }}>
                            {nodo.region}
                          </span>
                        </span>
                      </span>
                      <span style={{ fontSize: '13px', color: isActiveNode ? COLORS.textoSuave : TINTA_SUAVE }}>
                        {nodoSubs !== null && `${nodoSubs.length} zonas`}
                      </span>
                    </button>

                    {isExpanded && (
                      <div
                        role="group"
                        aria-label={`Subnodos de ${nodo.label}`}
                        style={{
                          marginLeft: '18px',
                          paddingLeft: '12px',
                          marginTop: '4px',
                          marginBottom: '6px',
                          borderLeft: `1px solid ${COLORS.border}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (nodo.id !== activeNodeId) onSelectNode(nodo.id);
                            onSelectSubnodo(null);
                            setMenuOpen(false);
                          }}
                          style={{
                            minHeight: '44px',
                            width: '100%',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            fontSize: '14px',
                            fontWeight: 600,
                            backgroundColor:
                              isActiveNode && activeSubnodoId === null
                                ? COLORS.dorado
                                : 'transparent',
                            color:
                              isActiveNode && activeSubnodoId === null
                                ? '#0D0B08'
                                : `var(--color-accent-secondary, ${COLORS.celeste})`,
                          }}
                        >
                          Todo {nodo.label}
                        </button>

                        {estadoLugares === 'cargando' && (
                          <p role="status" style={{ margin: 0, padding: '12px', fontSize: '14px', color: TINTA }}>
                            Cargando los lugares…
                          </p>
                        )}
                        {estadoLugares === 'falla' && <FallaLugares onReintentar={reintentar} />}

                        {(nodoSubs ?? []).map((sub) => {
                          const selected = isActiveNode && activeSubnodoId === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                if (nodo.id !== activeNodeId) onSelectNode(nodo.id);
                                onSelectSubnodo(sub);
                                setMenuOpen(false);
                              }}
                              style={{
                                minHeight: '44px',
                                width: '100%',
                                padding: '8px 12px',
                                borderRadius: '8px',
                                border: 'none',
                                cursor: 'pointer',
                                textAlign: 'left',
                                fontSize: '14px',
                                fontWeight: selected ? 600 : 500,
                                backgroundColor: selected ? COLORS.dorado : 'transparent',
                                color: selected ? '#0D0B08' : TINTA,
                              }}
                            >
                              {sub.coordsProtected ? `${sub.nombreCorto} (resguardo)` : sub.nombreCorto}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default TerritorialNavStrip;
