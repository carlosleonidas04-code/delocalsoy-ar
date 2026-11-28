// OBJE-RFC-005 (#576, épica OBJE-CAMPUS #531): Laboratorio GIS v0.1 — banco
// de trabajo de procedencia bajo #lab. Compone las 3 lecturas públicas
// reales (catálogo C6, ingestas publicadas, capas del modelo federado) SIN
// duplicar el catálogo (su consumidor de producto es el A4) y SIN mostrar
// geometría puntual: solo agregados con k-anonimato k = 5 (ADR-069, patrón
// Iglesia). R15: null ≠ 0. WCAG 2.2 AA: aria-live (patrón EV-122), touch
// 44 px, tokens REF-R2. El procesamiento QGIS/Python reproducible queda ◇
// por diseñar — sin superficie en main no se simula (R15).

import { useEffect, useState } from 'react';
import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import { fuenteCapas } from '../fuenteCapas';
import type { SpatialGeometryRecord } from '../../data/federatedModel';
import { estadoDesdeConteo, etiquetaEstadoHonesto } from '../../lib/estadosHonestos';
import {
  agregadoKAanon,
  componerProcedencia,
  resumenFuentes,
  FUENTE_LABORATORIO_GIS,
  K_ANON_MINIMO,
  type FuenteCatalogo,
  type IngestaPublicada,
} from '../../lib/laboratorioGis';

type EstadoCarga = 'cargando' | 'ok' | 'sinconexion';

const MENSAJES: Record<EstadoCarga, string> = {
  cargando: 'cargando el laboratorio…',
  ok: '',
  sinconexion: 'sin conexión a la plataforma en este momento',
};

async function pedirFuentes(): Promise<FuenteCatalogo[]> {
  const r = await fetch('/api/fuentes');
  if (!r.ok) throw new Error('fuentes ' + String(r.status));
  const body = (await r.json()) as { data?: unknown };
  return Array.isArray(body?.data) ? (body.data as FuenteCatalogo[]) : [];
}

async function pedirIngestas(): Promise<IngestaPublicada[]> {
  const r = await fetch('/api/ingestas');
  if (!r.ok) throw new Error('ingestas ' + String(r.status));
  const body = (await r.json()) as { data?: unknown };
  return Array.isArray(body?.data) ? (body.data as IngestaPublicada[]) : [];
}

async function pedirGeoms(): Promise<SpatialGeometryRecord[]> {
  const r = await fetch('/api/modelo-federado');
  if (!r.ok) throw new Error('modelo-federado ' + String(r.status));
  const body = (await r.json()) as { data?: { spatialGeometries?: unknown } };
  return Array.isArray(body?.data?.spatialGeometries) ? (body.data.spatialGeometries as SpatialGeometryRecord[]) : [];
}

export function LaboratorioGisPanel() {
  const [fuentes, setFuentes] = useState<readonly FuenteCatalogo[] | null>(null);
  const [ingestas, setIngestas] = useState<readonly IngestaPublicada[] | null>(null);
  const [geoms, setGeoms] = useState<readonly SpatialGeometryRecord[] | null>(null);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');

  useEffect(() => {
    let vivo = true;
    setEstado('cargando');
    Promise.allSettled([pedirFuentes(), pedirIngestas(), pedirGeoms()]).then(([rf, ri, rg]) => {
      if (!vivo) return;
      setFuentes(rf.status === 'fulfilled' ? rf.value : null);
      setIngestas(ri.status === 'fulfilled' ? ri.value : null);
      setGeoms(rg.status === 'fulfilled' ? rg.value : null);
      setEstado(
        rf.status === 'fulfilled' || ri.status === 'fulfilled' || rg.status === 'fulfilled' ? 'ok' : 'sinconexion',
      );
    });
    return () => {
      vivo = false;
    };
  }, []);

  const resumen = fuentes !== null ? resumenFuentes(fuentes) : null;
  const matriz = fuentes !== null && ingestas !== null ? componerProcedencia(fuentes, ingestas) : null;
  const capas = geoms !== null ? fuenteCapas([...geoms]).capas : null;
  const filasConIngestas = matriz !== null ? matriz.filas.filter((f) => f.capas.length > 0) : [];

  return (
    <section className="laboratorio-gis" aria-labelledby="lab-gis-titulo">
      <h2 id="lab-gis-titulo">Laboratorio GIS: banco de trabajo de procedencia</h2>
      <p role="status">{MENSAJES[estado]}</p>
      <p>
        Compone catálogo de fuentes, ingestas publicadas y capas del mapa en un solo banco de
        trabajo de lectura. El catálogo completo con ficha por fuente vive en el Auditor de
        datos abiertos (A4, destino Más): acá se compone, no se duplica.
      </p>

      <section className="card" aria-labelledby="lab-gis-fuentes-titulo">
        <h3 id="lab-gis-fuentes-titulo">Fuentes y cautelas (catálogo C6)</h3>
        {resumen === null ? (
          <p role="status">catálogo no disponible en este momento</p>
        ) : (
          <>
            <p>Estado de disponibilidad por fuente, en orden de aparición (sin ranking):</p>
            <ul>
              {resumen.porEstado.map((e) => (
                <li key={e.estado}>{e.estado}: {e.count}</li>
              ))}
            </ul>
            {resumen.sinCautela.length > 0 && (
              <p>Fuentes sin cautela declarada (hallazgo honesto, no se esconde): {resumen.sinCautela.join(", ")}</p>
            )}
            <table className="laboratorio-gis-tabla">
              <thead>
                <tr>
                  <th scope="col">Organismo</th>
                  <th scope="col">Fuente</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Licencia</th>
                  <th scope="col">Cautela</th>
                </tr>
              </thead>
              <tbody>
                {fuentes !== null && fuentes.map((f) => (
                  <tr key={f.key}>
                    <td>{f.organismo}</td>
                    <td>{f.nombre}</td>
                    <td>{f.estado}</td>
                    <td>{f.licencia ?? "no declarada"}</td>
                    <td>{f.cautela && f.cautela.trim().length > 0 ? f.cautela : "sin cautela declarada"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        <PieDeFuente texto="GET /api/fuentes (catálogo C6, ADR-035) — registro de procedencia, no de datos (R15)." />
      </section>

      <section className="card" aria-labelledby="lab-gis-procedencia-titulo">
        <h3 id="lab-gis-procedencia-titulo">Pipeline de procedencia (ingestas publicadas)</h3>
        {matriz === null ? (
          <p role="status">ingestas no disponibles en este momento</p>
        ) : (
          <>
            <DatoConFuente
              etiqueta="Ingestas publicadas"
              valor={matriz.totalIngestas}
              unidad="ingestas"
              fuenteLabel="GET /api/ingestas (solo estado publicado — NC-EV-09)"
              fechaCorte={null}
              cobertura={null}
            />
            {matriz.totalIngestas === 0 && (
              <p>Cero confirmado: no hay ingestas publicadas aún. No es una ausencia de consulta (R15).</p>
            )}
            <table className="laboratorio-gis-tabla">
              <thead>
                <tr>
                  <th scope="col">Fuente</th>
                  <th scope="col">Capa / servicio</th>
                  <th scope="col">Publicadas</th>
                  <th scope="col">Corte mayor declarado</th>
                </tr>
              </thead>
              <tbody>
                {filasConIngestas.map((f) =>
                  f.capas.map((c) => (
                    <tr key={f.fuenteKey + "/" + c.capa}>
                      <td>{f.organismo} — {f.nombre}</td>
                      <td>{c.capa}</td>
                      <td>{c.publicadas}</td>
                      <td>{c.ultimoCorte ?? "sin fecha de corte declarada"}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
            {matriz.sinFilaEnCatalogo.length > 0 && (
              <p>
                Ingestas que citan una fuente sin fila en el catálogo (hallazgo honesto): {matriz.sinFilaEnCatalogo.length}
              </p>
            )}
          </>
        )}
        <PieDeFuente texto="El pipeline en curso (recibido → publicado) queda en custodia administrativa: el público solo ve lo publicado (NC-EV-09)." />
      </section>

      <section className="card" aria-labelledby="lab-gis-geo-titulo">
        <h3 id="lab-gis-geo-titulo">Geo sensible: capas con agregación k-anónima</h3>
        <p>
          Patrón Iglesia: este laboratorio jamás muestra geometría puntual sensible, solo
          agregados; los agregados con menos de {K_ANON_MINIMO} casos se retienen (ADR-069).
          Las cautelas por fuente se heredan del catálogo.
        </p>
        {capas === null ? (
          <p role="status">capas del mapa no disponibles en este momento</p>
        ) : (
          <table className="laboratorio-gis-tabla">
            <thead>
              <tr>
                <th scope="col">Capa</th>
                <th scope="col">Agregado</th>
                <th scope="col">Estado del dato</th>
                <th scope="col">Trimestre mayor</th>
              </tr>
            </thead>
            <tbody>
              {capas.map((c) => {
                const agg = agregadoKAanon(c.total);
                return (
                  <tr key={c.capa}>
                    <td>{c.capa}</td>
                    <td>{agg.valor === null ? agg.etiqueta : agg.valor}</td>
                    <td>{etiquetaEstadoHonesto(estadoDesdeConteo(c.total))}</td>
                    <td>{c.ultimoQuarter ?? "sin trimestre en los datos"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <PieDeFuente texto={FUENTE_LABORATORIO_GIS} />
      </section>
    </section>
  );
}