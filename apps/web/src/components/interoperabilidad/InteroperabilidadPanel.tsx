// OBJE-CAMPUS RFC-029 (#596, épica OBJE-CAMPUS #531): banco de exportación e
// interoperabilidad v0.1 bajo #lab. Serializa CLIENT-SIDE lo ya leído de la
// API pública (0 rutas nuevas — openapi intacta, R9 por verificación):
// GeoJSON de geometrías con realCoords, CSV/JSON-LD de features públicas y
// metadatos IDERA v2.0 del catálogo C6 (enlazar no copiar, D3; stale
// visible). R15: null ≠ 0 — sin geografía inventada (el par x/y de features
// es presentación, ADR-030). WCAG 2.2 AA: aria-live (patrón EV-122), touch
// 44 px, tokens REF-R2 (sin hex crudos).

import { useEffect, useState } from 'react';
import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import type { SpatialGeometryRecord, TerritorioFeature } from '../../data/federatedModel';
import {
  aCsv,
  aGeoJSON,
  aJsonLd,
  metadatosIdera,
  REGLA_FEDERACION,
  resumenExport,
  SIN_EXPORTACION_EN_SERVIDOR,
  SIN_REINTERPRETACION_DE_COORDENADAS,
  type FuenteMetadatoCatalogo,
} from '../../lib/interoperabilidad';
import type { FuenteCatalogo } from '../../lib/laboratorioGis';

type EstadoCarga = 'cargando' | 'ok' | 'sinconexion';

const MENSAJES: Record<EstadoCarga, string> = {
  cargando: 'cargando el banco de exportación…',
  ok: '',
  sinconexion: 'sin conexión a la plataforma en este momento',
};

interface ModeloFederadoParcial {
  features?: unknown;
  spatialGeometries?: unknown;
}

async function pedirFuentes(): Promise<FuenteCatalogo[]> {
  const r = await fetch('/api/fuentes');
  if (!r.ok) throw new Error('fuentes ' + String(r.status));
  const body = (await r.json()) as { data?: unknown };
  return Array.isArray(body?.data) ? (body.data as FuenteCatalogo[]) : [];
}

async function pedirModeloFederado(): Promise<{ features: TerritorioFeature[]; geoms: SpatialGeometryRecord[] } | null> {
  const r = await fetch('/api/modelo-federado');
  if (!r.ok) throw new Error('modelo-federado ' + String(r.status));
  const body = (await r.json()) as { data?: ModeloFederadoParcial };
  return {
    features: Array.isArray(body?.data?.features) ? (body.data.features as TerritorioFeature[]) : [],
    geoms: Array.isArray(body?.data?.spatialGeometries) ? (body.data.spatialGeometries as SpatialGeometryRecord[]) : [],
  };
}

function descargar(nombre: string, contenido: string, mime: string): void {
  const blob = new Blob([contenido], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function InteroperabilidadPanel() {
  const [fuentes, setFuentes] = useState<readonly FuenteCatalogo[] | null>(null);
  const [features, setFeatures] = useState<readonly TerritorioFeature[] | null>(null);
  const [geoms, setGeoms] = useState<readonly SpatialGeometryRecord[] | null>(null);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');

  useEffect(() => {
    let vivo = true;
    setEstado('cargando');
    Promise.allSettled([pedirFuentes(), pedirModeloFederado()]).then(([rf, rm]) => {
      if (!vivo) return;
      setFuentes(rf.status === 'fulfilled' ? rf.value : null);
      const mf = rm.status === 'fulfilled' ? rm.value : null;
      setFeatures(mf?.features ?? null);
      setGeoms(mf?.geoms ?? null);
      setEstado(rf.status === 'fulfilled' || rm.status === 'fulfilled' ? 'ok' : 'sinconexion');
    });
    return () => {
      vivo = false;
    };
  }, []);

  const resumen = resumenExport(geoms);
  const metas = metadatosIdera(fuentes);

  return (
    <section id="interoperabilidad" className="card interoperabilidad" data-state={estado === 'ok' ? 'ok' : 'loading'}>
      <h2>Banco de exportación e interoperabilidad (v0.1)</h2>
      <p className="interoperabilidad__aviso" role="status" aria-live="polite">
        {MENSAJES[estado] || 'Serializa en el navegador lo ya leído de la API pública. Sin rutas nuevas; jamás datos nuevos.'}
      </p>

      <div className="interoperabilidad__seccion">
        <h3>Exportación de capas públicas</h3>
        <DatoConFuente
          etiqueta="Geometrías públicas del modelo federado"
          valor={geoms === null ? null : resumen.total}
          unidad="geometrías"
          fuenteLabel="GET /api/modelo-federado (lectura pública, ADR-040)"
          pie={geoms === null ? 'sin datos aún (no es un cero)' : `convertidas: ${resumen.convertidas} · polígono sin conversión v0.1: ${resumen.sin_conversion} · sin coordenada real declarada: ${resumen.sin_coordenada_real}`}
        />
        <div className="interoperabilidad__acciones">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={geoms === null || geoms.length === 0}
            onClick={() => descargar('capas-publicas.geojson', JSON.stringify(aGeoJSON(geoms), null, 2), 'application/geo+json')}
          >
            ↓ Descargar .GeoJSON (geometrías con coordenadas reales)
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={features === null || features.length === 0}
            onClick={() => descargar('capas-publicas.csv', aCsv(features), 'text/csv;charset=utf-8')}
          >
            ↓ Descargar .CSV (features públicas, coordenadas de presentación)
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={features === null || features.length === 0}
            onClick={() => descargar('capas-publicas.jsonld', JSON.stringify(aJsonLd(features), null, 2), 'application/ld+json')}
          >
            ↓ Descargar .JSON-LD (features públicas)
          </button>
        </div>
        {features !== null && features.length === 0 && (
          <p className="interoperabilidad__vacio">sin features públicas todavía: la exportación nace vacía, no simula datos (R15)</p>
        )}
      </div>

      <div className="interoperabilidad__seccion">
        <h3>Metadatos del catálogo (IDERA v2.0, enlazar no copiar)</h3>
        <DatoConFuente
          etiqueta="Fuentes del catálogo C6"
          valor={fuentes === null ? null : fuentes.length}
          unidad="fuentes"
          fuenteLabel="GET /api/fuentes (catálogo C6, ADR-035)"
          pie="registro de procedencia, no de datos (R15)"
        />
        <ul className="interoperabilidad__metadatos">
          {metas.map((m) => (
            <li key={m.clave}>
              <strong>{m.titulo}</strong> · organismo: {m.organismo_responsable} · estado de vigencia: {m.estado_vigencia} · licencia: {m.licencia ?? 'sin dato aún (no es un cero)'}
              {m.enlace ? (
                <>
                  {' · '}
                  <a href={m.enlace} target="_blank" rel="noreferrer">fuente declarada (enlace, no copia)</a>
                </>
              ) : (
                <span> · sin enlace declarado (null ≠ 0)</span>
              )}
              {m.cautela && <span> · cautela: {m.cautela}</span>}
            </li>
          ))}
          {fuentes !== null && fuentes.length === 0 && (
            <li>sin fuentes en el catálogo todavía (R15: ausencia declarada)</li>
          )}
        </ul>
        <PieDeFuente texto="GET /api/fuentes (catálogo C6, ADR-035) — el metadato enlaza a la fuente, jamás copia su contenido (D3); el estado de vigencia viaja visible." />
      </div>

      <div className="interoperabilidad__seccion">
        <h3>Límites honestos</h3>
        <ul className="interoperabilidad__limites">
          <li>{SIN_EXPORTACION_EN_SERVIDOR}</li>
          <li>{SIN_REINTERPRETACION_DE_COORDENADAS}</li>
          <li>{REGLA_FEDERACION}</li>
        </ul>
      </div>
    </section>
  );
}
