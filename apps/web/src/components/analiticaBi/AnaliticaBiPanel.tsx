// OBJE-CAMPUS RFC-028 (#595, épica #531): Cuaderno analítico del observatorio
// (BI v0.1) — presentación pura bajo #lab. Extensión del observatorio
// (LIC-R1 #457 + LIC-R2 #453), JAMÁS dominio paralelo. Solo lectura pública
// (ADR-084); anti-ranking D29/D41: nodos en orden fijo, jamás comparación;
// R15: null ≠ 0, sin histórico prometido, sin perfilado (Ley 25.326/ADR-027/
// ADR-069). WCAG 2.2 AA: aria-live 4.1.3 (patrón EV-122) + touch 44 px
// (ADR-061) + 360 px.

import { useEffect, useState } from 'react';
import { crearClienteA1, type ObservatorioNodo } from '../../lib/artefactoA1';
import {
  coberturaDesdeDetalles,
  ordenFijoDeNodos,
  resumenAnalitico,
  SIN_HISTORICO,
  SIN_PERFILADO,
} from '../../lib/analiticaBi';
import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';

/** Cliente de LECTURA PÚBLICA sin sesión (mismo patrón de InicioNodoPanel). */
const cliente = crearClienteA1({
  transporte: (ruta, init) => fetch(ruta, init as RequestInit | undefined),
  token: () => null,
});

/** Nombre humano por nodo (el código de la clave nunca se muestra — REF-R4). */
const NOMBRES_NODO: Record<string, string> = {
  capital: 'Nodo Capital',
  caucete: 'Nodo Caucete',
  iglesia: 'Nodo Iglesia',
};

type EstadoSuperficie = "cargando" | "ok" | "sinconexion";

const MENSAJES: Record<EstadoSuperficie, string> = {
  cargando: 'leyendo el observatorio de los nodos…',
  ok: '',
  sinconexion: 'sin conexión a la plataforma en este momento',
};

export function AnaliticaBiPanel() {
  const [estado, setEstado] = useState<EstadoSuperficie>('cargando');
  const [obs, setObs] = useState<ObservatorioNodo[]>([]);

  useEffect(() => {
    let viva = true;
    (async () => {
      try {
        const resultados = await Promise.all(
          ordenFijoDeNodos().map((key) => cliente.observatorio(key)),
        );
        if (!viva) return;
        setObs(resultados);
        setEstado('ok');
      } catch {
        if (viva) setEstado('sinconexion');
      }
    })();
    return () => {
      viva = false;
    };
  }, []);

  const cuaderno = resumenAnalitico(obs);

  // Fichas metodológicas deduplicadas por clave (las emite la API por nodo;
  // la fuente es la misma para toda la plataforma — se presenta una vez).
  const vistos = new Set<string>();
  const fichas = obs
    .flatMap((o) => (Array.isArray(o.fichas_metodologicas) ? o.fichas_metodologicas : []))
    .filter((f) => {
      if (!f || vistos.has(f.clave)) return false;
      vistos.add(f.clave);
      return true;
    });

  return (
    <section className="analitica-bi" aria-labelledby="analitica-bi-titulo">
      <h3 id="analitica-bi-titulo">Cuaderno analítico del observatorio</h3>
      <p role="status" aria-live="polite">
        {estado === "ok"
          ? `cuaderno leído: ${cuaderno.nodos.length} de ${ordenFijoDeNodos().length} nodos con observatorio disponible`
          : MENSAJES[estado]}
      </p>

      {estado === "ok" && (
        <>
          <h4>Corte actual por nodo</h4>
          {cuaderno.nodos.map((n) => {
            const o = obs.find((x) => x.nodo_key === n.nodo_key);
            return (
              <div className="analitica-bi__nodo" key={n.nodo_key}>
                <h5>{NOMBRES_NODO[n.nodo_key] ?? n.nodo_key}</h5>
                <div className="analitica-bi__datos">
                  <DatoConFuente
                    etiqueta="Indicadores computados en este corte"
                    valor={n.kpis_con_valor}
                    unidad="indicadores"
                    fuenteLabel="GET /api/nodos/:key/observatorio (kpi_snapshots, LIC-01/LIC-02)"
                    fechaCorte={n.fecha_corte}
                  />
                  <DatoConFuente
                    etiqueta="Indicadores sin valor en este corte"
                    valor={n.kpis_sin_valor}
                    unidad="indicadores"
                    pie="sin valor computado: ausencia declarada, no es un cero (R15)"
                  />
                </div>
                {o && Array.isArray(o.kpis.snapshots) && (
                  <ul className="analitica-bi__kpis">
                    {o.kpis.snapshots.map((s) => {
                      const ficha = fichas.find((f) => f.clave === s.kpi_key);
                      const cobertura = coberturaDesdeDetalles(s.detalles);
                      return (
                        <li key={s.kpi_key}>
                          <DatoConFuente
                            etiqueta={ficha?.nombre ?? s.kpi_key}
                            valor={s.valor === undefined ? null : s.valor}
                            fuenteLabel={ficha?.fuente ?? null}
                            fechaCorte={n.fecha_corte}
                            cobertura={cobertura}
                          />
                        </li>
                      );
                    })}
                  </ul>
                )}
                <PieDeFuente
                  texto={`familias del temario sin fuente ingestado: ${n.familias_sin_fuente} — sin fuente el indicador no se computa, jamás se estima (DL-1)`}
                />
              </div>
            );
          })}

          <h4>Fichas metodológicas</h4>
          <ul className="analitica-bi__fichas">
            {fichas.map((f) => (
              <li key={f.clave}>
                <p>
                  <strong>{f.nombre}</strong>
                </p>
                <PieDeFuente texto={`fórmula: ${f.formula} · cobertura declarada: ${f.cobertura}`} />
              </li>
            ))}
          </ul>

          <h4>Límites honestos de este cuaderno</h4>
          <ul>
            <li>{cuaderno.regla}</li>
            <li>{SIN_HISTORICO}</li>
            <li>{SIN_PERFILADO}</li>
          </ul>
        </>
      )}
    </section>
  );
}