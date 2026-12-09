/**
 * DELocalSoy.AR — Tablero SAL (issue #793): pantalla pública «Salud urbana y
 * coberturas institucionales». Catálogo LIC-R6 (indicadores oficiales × nodos
 * con estado honesto) + coberturas «X de N» de convenios LIC-R9 y avisos
 * LIC-R8. Sin valor publicado no hay número: la brecha se ve (R15, null ≠ 0).
 * Cobertura con conteo, jamás ranking de salud entre nodos (R5/ADR-036).
 * Las altas curadas (solo admin) quedan sin pantalla por diseño.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  etiquetaEstadoPar,
  normalizarCatalogoSalud,
  normalizarCobertura,
  type CatalogoSalud,
  type Cobertura,
} from '../lib/saludUrbana';

type EstadoGlobal =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; catalogo: CatalogoSalud | null; convenios: Cobertura | null; avisos: Cobertura | null };

export function SaludUrbanaPanel() {
  const [estado, setEstado] = useState<EstadoGlobal>({ status: 'loading' });

  const cargar = useCallback(async () => {
    setEstado({ status: 'loading' });
    try {
      const [rSalud, rConv, rAvisos] = await Promise.all([
        fetch('/api/salud'),
        fetch('/api/convenios/cobertura'),
        fetch('/api/comunicacion/cobertura'),
      ]);
      const cSalud = normalizarCatalogoSalud(await rSalud.json().catch(() => null));
      const cConv = normalizarCobertura(await rConv.json().catch(() => null), 'convenios_declarados');
      const cAvisos = normalizarCobertura(await rAvisos.json().catch(() => null), 'avisos_publicados');
      if (cSalud === null && cConv === null && cAvisos === null) {
        setEstado({ status: 'error' });
        return;
      }
      setEstado({ status: 'ok', catalogo: cSalud, convenios: cConv, avisos: cAvisos });
    } catch {
      setEstado({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <div className="salud-urbana-panel">
      {estado.status === 'loading' && <p role="status">Cargando salud urbana y coberturas…</p>}
      {estado.status === 'error' && (
        <p role="alert">No pudimos leer el catálogo de salud ni las coberturas. Probá de nuevo más tarde.</p>
      )}
      {estado.status === 'ok' && (
        <>
          <h3>Indicadores oficiales de salud por nodo (LIC-R6)</h3>
          {estado.catalogo === null ? (
            <p role="status">Catálogo de salud no disponible en este momento.</p>
          ) : (
            <>
              {estado.catalogo.nodos.map((n) => (
                <div key={n.nodo_key}>
                  <h4>Nodo {n.nodo_key}</h4>
                  <ul>
                    {n.pares.map((p, i) => (
                      <li key={n.nodo_key + '-' + p.indicador + '-' + i}>
                        <strong>{p.nombre}</strong> ({p.organismo}
                        {p.unidad !== 'unidad sin dato' ? ', ' + p.unidad : ''})
                        {' — '}
                        {p.estado === 'publicado' && p.valor !== null && p.periodo !== null
                          ? p.valor + ' (' + p.periodo + ')'
                          : 'sin dato'}
                        {' · ' + etiquetaEstadoPar(p.estado)}
                        {p.procedencia !== null &&
                          ' · fuente ' + p.procedencia.fuente_key + ', corte ' + p.procedencia.fecha_corte}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <p>
                <small>
                  Cobertura de pares publicados: {estado.catalogo.cobertura}. {estado.catalogo.cautela}
                </small>
              </p>
            </>
          )}

          <h3>Cobertura de convenios por nodo (LIC-R9)</h3>
          {estado.convenios === null ? (
            <p role="status">Cobertura de convenios no disponible en este momento.</p>
          ) : (
            <>
              <p>{estado.convenios.cobertura} nodos con convenios declarados.</p>
              <ul>
                {estado.convenios.detalle.map((d) => (
                  <li key={d.nodo_key}>
                    Nodo {d.nodo_key}: {d.convenios_declarados ?? 'sin dato'} convenio(s) declarado(s)
                  </li>
                ))}
              </ul>
              <p>
                <small>{estado.convenios.cautela}</small>
              </p>
            </>
          )}

          <h3>Cobertura de avisos públicos por nodo (LIC-R8)</h3>
          {estado.avisos === null ? (
            <p role="status">Cobertura de avisos no disponible en este momento.</p>
          ) : (
            <>
              <p>{estado.avisos.cobertura} nodos con avisos publicados.</p>
              <ul>
                {estado.avisos.detalle.map((d) => (
                  <li key={d.nodo_key}>
                    Nodo {d.nodo_key}: {d.avisos_publicados ?? 'sin dato'} aviso(s) publicado(s)
                  </li>
                ))}
              </ul>
              <p>
                <small>{estado.avisos.cautela}</small>
              </p>
            </>
          )}
        </>
      )}
      <p>
        <small>
          La salud individual es dato sensible prohibido (Ley 25.326): esta
          superficie solo publica agregados oficiales federados por ingesta.
          Sin valor publicado no hay número (null ≠ 0, R15) y la cobertura es
          conteo, jamás ranking entre nodos (R5/ADR-036). Las altas curadas
          son solo admin.
        </small>
      </p>
    </div>
  );
}

export default SaludUrbanaPanel;
