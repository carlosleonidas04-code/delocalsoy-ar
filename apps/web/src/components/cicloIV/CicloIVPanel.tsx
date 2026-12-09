// OBJE-RFC-017 (#585, épica OBJE-CAMPUS #531): Ciclo IV v0.1 — mapa de
// anclajes de resiliencia, IA, plataformas y TFC bajo #lab. Compone la
// lectura pública real de amenazas (DL-9) con el mapa de ejes declarado en
// lib/cicloIV.ts. R15: null ≠ 0 — sin conexión o sin ingesta se declara;
// jamás geometría puntual ni ranking entre nodos (R5/ADR-036). WCAG 2.2 AA:
// aria-live (patrón EV-122), tokens REF-R2, mínimo 0.875rem.

import { useEffect, useState } from 'react';
import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';
import {
  CAUTELA_ECO_5,
  coberturaDesdeAmenazas,
  ETIQUETA_ESTADO_EJE,
  EJES_CICLO_IV,
  FUENTE_CICLO_IV,
  type AmenazaNodo,
  type CoberturaResiliencia,
} from '../../lib/cicloIV';

type EstadoCarga = 'cargando' | 'ok' | 'sinconexion';

const MENSAJES: Record<EstadoCarga, string> = {
  cargando: 'cargando el mapa de anclajes…',
  ok: '',
  sinconexion: 'sin conexión a la plataforma en este momento',
};

async function pedirCobertura(): Promise<CoberturaResiliencia> {
  const r = await fetch('/api/amenazas/cobertura');
  if (!r.ok) throw new Error('cobertura ' + String(r.status));
  return coberturaDesdeAmenazas(await r.json());
}

async function pedirAmenazas(): Promise<AmenazaNodo[]> {
  const r = await fetch('/api/amenazas');
  if (!r.ok) throw new Error('amenazas ' + String(r.status));
  const body = (await r.json()) as { data?: { nodos?: unknown } };
  return Array.isArray(body?.data?.nodos) ? (body.data.nodos as AmenazaNodo[]) : [];
}

export function CicloIVPanel() {
  const [cobertura, setCobertura] = useState<CoberturaResiliencia | null>(null);
  const [nodos, setNodos] = useState<readonly AmenazaNodo[] | null>(null);
  const [estado, setEstado] = useState<EstadoCarga>('cargando');

  useEffect(() => {
    let vivo = true;
    setEstado('cargando');
    Promise.allSettled([pedirCobertura(), pedirAmenazas()]).then(([rc, rn]) => {
      if (!vivo) return;
      setCobertura(rc.status === 'fulfilled' ? rc.value : null);
      setNodos(rn.status === 'fulfilled' ? rn.value : null);
      setEstado(rc.status === 'fulfilled' || rn.status === 'fulfilled' ? 'ok' : 'sinconexion');
    });
    return () => {
      vivo = false;
    };
  }, []);

  return (
    <section className="ciclo-iv" aria-labelledby="ciclo-iv-titulo">
      <h2 id="ciclo-iv-titulo">Ciclo IV: mapa de anclajes (resiliencia, IA, plataformas y trabajo final)</h2>
      <p role="status">{MENSAJES[estado]}</p>
      <p>
        Delimita qué parte del ciclo IV del campus ya vive en la plataforma y qué falta,
        con la capa de resiliencia existente como ancla. El contenido docente del ciclo
        entra con la ingesta del corpus del campus (ECO-5): hasta entonces, lo que falta
        se declara, no se inventa.
      </p>

      {EJES_CICLO_IV.map((eje) => (
        <section className="card" key={eje.key} aria-labelledby={'ciclo-iv-' + eje.key}>
          <h3 id={'ciclo-iv-' + eje.key}>{eje.titulo}</h3>
          <p className="ciclo-iv-estado">Estado: {ETIQUETA_ESTADO_EJE[eje.estado]}</p>

          {eje.key === 'resiliencia' && (
            <DatoConFuente
              etiqueta="Cobertura de la capa sísmica"
              valor={cobertura?.texto ?? null}
              fuenteLabel="GET /api/amenazas/cobertura (DL-9: solo ingestas publicadas)"
              fechaCorte={cobertura?.fechaCorte ?? null}
              cobertura={null}
            />
          )}
          {eje.key === 'resiliencia' && nodos !== null && nodos.length > 0 && (
            <table className="ciclo-iv-tabla">
              <thead>
                <tr>
                  <th scope="col">Nodo</th>
                  <th scope="col">Estado de la capa</th>
                  <th scope="col">Corte</th>
                </tr>
              </thead>
              <tbody>
                {nodos.map((n, i) => (
                  <tr key={n.nodo_key + '-' + String(i)}>
                    <td>{n.nodo_key}</td>
                    <td>{n.estado}</td>
                    <td>{n.ingesta?.fecha_corte ?? 'sin ingesta publicada (no es un cero)'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {eje.key === 'resiliencia' && nodos !== null && nodos.length === 0 && (
            <p role="status">El catálogo de capas está vacío en este momento: ausencia declarada, no un cero con cobertura.</p>
          )}

          <h4>Anclas reales</h4>
          <ul className="ciclo-iv-lista">
            {eje.anclas.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>

          <h4>Lo que falta (declarado)</h4>
          <ul className="ciclo-iv-lista">
            {eje.vacios.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        </section>
      ))}

      <PieDeFuente texto={FUENTE_CICLO_IV} />
      <PieDeFuente texto={CAUTELA_ECO_5} />
    </section>
  );
}