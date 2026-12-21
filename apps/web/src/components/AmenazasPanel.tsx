/**
 * DELocalSoy.AR — Tablero A (issue #782): pantalla pública del catálogo de
 * amenaza sísmica (LIC-R4 #455). Montada en PortalPanel.
 *
 * Regla metadatos-antes-de-capa visible: sin ingesta publicada el nodo se
 * sirve con estado 'declarada' e ingesta null (R15: null ≠ 0). Anti-puntaje
 * (R5/ADR-036): sin ranking de riesgo, orden de aparición de la API. Límite
 * de rol SIEMPRE visible: la plataforma no es alerta operativa ni evalúa
 * vulnerabilidad — el sistema oficial sigue siendo el canal de siempre.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  etiquetaEstadoCapa,
  normalizarAmenazas,
  type AmenazasCatalogo,
} from '../lib/amenazas';

type Estado =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; catalogo: AmenazasCatalogo };

export function AmenazasPanel() {
  const [estado, setEstado] = useState<Estado>({ status: 'loading' });

  const cargar = useCallback(async () => {
    setEstado({ status: 'loading' });
    try {
      const res = await fetch('/api/amenazas');
      const cuerpo: unknown = await res.json().catch(() => null);
      const catalogo = normalizarAmenazas(cuerpo);
      setEstado(catalogo === null ? { status: 'error' } : { status: 'ok', catalogo });
    } catch {
      setEstado({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <div className="amenazas-panel">
      {estado.status === 'loading' && <p role="status">Cargando catálogo de amenazas…</p>}
      {estado.status === 'error' && (
        <p role="alert">No pudimos leer el catálogo de amenazas. Probá de nuevo más tarde.</p>
      )}
      {estado.status === 'ok' && (
        <>
          <p>
            <strong>{estado.catalogo.amenaza ?? 'amenaza sin dato'}</strong>
            {estado.catalogo.regla !== null && ' · ' + estado.catalogo.regla}
          </p>
          {estado.catalogo.cautela !== null && <p>{estado.catalogo.cautela}</p>}
          {estado.catalogo.nodos.length === 0 ? (
            <p role="status">Todavía no hay capas de amenaza declaradas en el vocabulario.</p>
          ) : (
            <ul>
              {estado.catalogo.nodos.map((n) => (
                <li key={n.nodo_key + '-' + n.capa_key}>
                  <strong>{n.nombre ?? n.capa_key}</strong>
                  {' — nodo ' + n.nodo_key}
                  {' · ' + etiquetaEstadoCapa(n.estado)}
                  {n.ingesta === null ? (
                    <>
                      {' · sin ingesta publicada todavía: no hay capa publicada, '}
                      <em>no es un cero</em>
                    </>
                  ) : (
                    <>
                      {' · fuente ' + (n.ingesta.fuente_key || 'sin dato')}
                      {' · corte ' + (n.ingesta.fecha_corte || 'sin dato')}
                      {' · coordenadas ' + (n.ingesta.crs_normalizado || 'sin dato')}
                      {' · escala ' + (n.ingesta.escala_precision || 'sin dato')}
                      {n.ingesta.licencia !== null && ' · licencia ' + n.ingesta.licencia}
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p>
            <em>
              La plataforma no es una alerta oficial y no evalúa vulnerabilidad por
              edificio: publica metadatos y procedencia. El sistema oficial de
              emergencias sigue siendo el canal de siempre.
            </em>
          </p>
        </>
      )}
    </div>
  );
}

export default AmenazasPanel;
