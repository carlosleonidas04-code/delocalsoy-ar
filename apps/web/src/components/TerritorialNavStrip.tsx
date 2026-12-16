/**
 * DELocalSoy.AR — Franja continua compacta desde San Juan con árbol vertical flotante.
 *
 * Características:
 * - Una sola fila fija (San Juan ▾ › Nodo › Subnodo) para no desplazar ni desfasar el contenido inferior.
 * - Menú flotante: distritos, localidades y parajes. Los barrios no se listan
 *   (abrumarían el nodo); se encuentran por nombre y la ficha no se borra.
 * - WCAG 2.2 AA: objetivos táctiles mínimos de 44 px, Escape/clic fuera y cero dependencias de UI externas.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  NODOS_NAV_ITEMS,
  getNodoNavItem,
  getSubnodosByNode,
  subnodosEnArbol,
  tipoDeSubnodo,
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
  const [consulta, setConsulta] = useState('');
  const containerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const activeNodo = getNodoNavItem(activeNodeId);
  const subnodos = getSubnodosByNode(activeNodeId);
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
                  color: activeSubnodo ? COLORS.celeste : COLORS.texto,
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
                      color: COLORS.dorado,
                    }}
                  >
                    {activeSubnodo.nombreCorto}
                  </button>
                </>
              )}
            </nav>
          </div>

          {onNavigateHash && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', flexShrink: 0 }}>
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
                <div style={{ fontSize: '14px', fontWeight: 600, color: COLORS.texto }}>
                  San Juan · Red territorial
                </div>
                <div style={{ fontSize: '13px', color: COLORS.textoSuave }}>
                  Distritos, localidades y parajes. Los barrios, por nombre.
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
                  color: COLORS.textoSuave,
                  fontSize: '16px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '8px 14px 0' }}>
              <label htmlFor="apps-web-buscar-lugar" style={{ display: 'block', fontSize: '13px', color: COLORS.textoSuave, marginBottom: '4px' }}>
                Buscar barrio, paraje o distrito
              </label>
              <input
                id="apps-web-buscar-lugar"
                type="search"
                value={consulta}
                onChange={(event) => setConsulta(event.target.value)}
                autoComplete="off"
                style={{
                  width: '100%',
                  minHeight: '44px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: `1px solid ${COLORS.border}`,
                  backgroundColor: '#120F0B',
                  color: COLORS.texto,
                  fontSize: '16px',
                }}
              />
            </div>

            <div style={{ maxHeight: '60vh', overflowY: 'auto', padding: '8px' }}>
              {consulta.trim() && NODOS_NAV_ITEMS.every((nodo) => subnodosEnArbol(nodo.id, consulta).length === 0) && (
                <p style={{ margin: '8px 12px', fontSize: '14px', color: COLORS.texto }}>
                  Ningún lugar con ese nombre.
                </p>
              )}
              {NODOS_NAV_ITEMS.map((nodo) => {
                const isActiveNode = activeNodeId === nodo.id;
                const isExpanded = expandedNodeId === nodo.id;
                const consultaActiva = consulta.trim().length > 0;
                const nodoSubs = getSubnodosByNode(nodo.id);
                const lugares = nodoSubs.filter((s) => tipoDeSubnodo(s) !== 'barrio');
                const hayBarrios = lugares.length !== nodoSubs.length;
                let enArbol = subnodosEnArbol(nodo.id, consultaActiva ? consulta : '');
                if (
                  !consultaActiva &&
                  isExpanded &&
                  isActiveNode &&
                  activeSubnodo &&
                  tipoDeSubnodo(activeSubnodo) === 'barrio' &&
                  !enArbol.some((s) => s.id === activeSubnodo.id)
                ) {
                  enArbol = [activeSubnodo, ...enArbol];
                }
                const abierto = consultaActiva ? enArbol.length > 0 : isExpanded;
                return (
                  <div
                    key={nodo.id}
                    role="treeitem"
                    aria-expanded={abierto}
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
                        color: COLORS.texto,
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span aria-hidden="true" style={{ fontSize: '12px', color: COLORS.textoSuave }}>
                          {abierto ? '▾' : '▸'}
                        </span>
                        <span>
                          <span style={{ display: 'block', fontSize: '14px', fontWeight: 600 }}>
                            {nodo.label}
                          </span>
                          <span style={{ display: 'block', fontSize: '13px', color: COLORS.textoSuave }}>
                            {nodo.region}
                          </span>
                        </span>
                      </span>
                      <span style={{ fontSize: '13px', color: COLORS.textoSuave }}>
                        {lugares.length} lugares
                      </span>
                    </button>

                    {abierto && (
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
                                : COLORS.celeste,
                          }}
                        >
                          Todo {nodo.label}
                        </button>
                        {hayBarrios && !consultaActiva && (
                          <p style={{ margin: '0 12px', fontSize: '13px', color: COLORS.textoSuave }}>
                            Los barrios no se listan acá. Buscalos por nombre: la ficha sigue en el catálogo.
                          </p>
                        )}

                        {enArbol.map((sub) => {
                          const selected = isActiveNode && activeSubnodoId === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                if (nodo.id !== activeNodeId) onSelectNode(nodo.id);
                                onSelectSubnodo(sub.id);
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
                                color: selected ? '#0D0B08' : COLORS.texto,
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
