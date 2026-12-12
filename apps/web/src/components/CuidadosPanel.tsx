/**
 * DELocalSoy.AR — Fase 5 (#968, épica #964): «Más · Cuidados». Lectura pública
 * de GET /api/cuidados/ofertas y del agregado de demandas (GET
 * /api/cuidados/demandas/agregado). Solo lectura: no pide apoyo, no vincula.
 *
 * Privacidad (ADR-069, Ley 25.326): ninguna fila de persona; las demandas solo
 * como total y desgloses con al menos 5 personas cada grupo; con menos, ni el
 * número. Orden cronológico declarado, sin ranking (R5/ADR-036). Lo que no hay
 * se dice (R15). Textos en lib/cuidadosVitrinaTexto.ts (OP-R1, con test); sin
 * estilos en línea. Se monta bajo Más desde ArtefactosRoot (App.tsx intacto).
 *
 * R5: cada fallo ofrece reintento. WCAG 2.2 AA: role status/alert, estado con
 * palabra además del color, objetivos de 44 px (CSS aparte).
 */
import { useCallback, useEffect, useState } from 'react';
import {
  CATEGORIAS_CUIDADO,
  consultaDemandas,
  consultaOfertas,
  FILTROS_CUIDADO_INICIALES,
  NODOS_CUIDADO,
  normalizarAgregadoDemandas,
  normalizarOfertasCuidado,
  ordenarOfertasCuidado,
  TOPE_OFERTAS_SERVIDOR,
  type AgregadoDemandas,
  type FiltrosCuidado,
  type OfertaCuidado,
} from '../lib/cuidadosVitrina';
import * as T from '../lib/cuidadosVitrinaTexto';
import { etiquetaNodoVecino } from '../lib/comerciosVitrinaTexto';

type EstadoOfertas = { tipo: 'cargando' } | { tipo: 'ok'; ofertas: OfertaCuidado[] } | { tipo: 'error' };
type EstadoDemandas = { tipo: 'cargando' } | { tipo: 'ok'; agregado: AgregadoDemandas } | { tipo: 'error' };

export function CuidadosPanel() {
  const [filtros, setFiltros] = useState<FiltrosCuidado>(FILTROS_CUIDADO_INICIALES);
  const [ofertas, setOfertas] = useState<EstadoOfertas>({ tipo: 'cargando' });
  const [demandas, setDemandas] = useState<EstadoDemandas>({ tipo: 'cargando' });

  const cargarOfertas = useCallback(async (f: FiltrosCuidado) => {
    setOfertas({ tipo: 'cargando' });
    try {
      const res = await fetch('/api/cuidados/ofertas' + consultaOfertas(f));
      const cuerpo: unknown = await res.json().catch(() => null);
      const lista = res.status === 200 ? normalizarOfertasCuidado(cuerpo) : null;
      setOfertas(lista === null ? { tipo: 'error' } : { tipo: 'ok', ofertas: ordenarOfertasCuidado(lista) });
    } catch {
      setOfertas({ tipo: 'error' });
    }
  }, []);

  const cargarDemandas = useCallback(async (f: FiltrosCuidado) => {
    setDemandas({ tipo: 'cargando' });
    try {
      const res = await fetch('/api/cuidados/demandas/agregado' + consultaDemandas(f));
      const cuerpo: unknown = await res.json().catch(() => null);
      const agregado = res.status === 200 ? normalizarAgregadoDemandas(cuerpo) : null;
      setDemandas(agregado === null ? { tipo: 'error' } : { tipo: 'ok', agregado });
    } catch {
      setDemandas({ tipo: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargarOfertas(filtros);
  }, [filtros, cargarOfertas]);

  useEffect(() => {
    void cargarDemandas(filtros);
  }, [filtros.nodo, cargarDemandas]); // eslint-disable-line react-hooks/exhaustive-deps -- las demandas solo dependen del nodo

  const hayFiltros = filtros.nodo !== '' || filtros.categoria !== '';

  return (
    <section className="card cuidados" aria-labelledby="cuidados-titulo">
      <h3 id="cuidados-titulo">{T.TITULO_CUIDADOS}</h3>
      <p className="territory-meta cuidados__texto">{T.INTRO_CUIDADOS}</p>
      <p className="territory-meta cuidados__texto">{T.NOTA_ORDEN_CUIDADOS}</p>

      <div className="cuidados__filtros" role="group" aria-label="Filtrar las ofertas">
        <label className="cuidados__campo">
          Nodo
          <select value={filtros.nodo} onChange={(e) => setFiltros({ ...filtros, nodo: e.target.value })}>
            <option value="">{T.ETIQUETA_TODOS_NODOS}</option>
            {NODOS_CUIDADO.map((n) => (
              <option key={n} value={n}>{etiquetaNodoVecino(n)}</option>
            ))}
          </select>
        </label>
        <label className="cuidados__campo">
          Tipo de apoyo
          <select value={filtros.categoria} onChange={(e) => setFiltros({ ...filtros, categoria: e.target.value })}>
            <option value="">{T.ETIQUETA_TODAS_CATEGORIAS}</option>
            {CATEGORIAS_CUIDADO.map((c) => (
              <option key={c} value={c}>{T.etiquetaCategoriaCuidado(c)}</option>
            ))}
          </select>
        </label>
        {hayFiltros && (
          <button type="button" className="cuidados__boton" onClick={() => setFiltros(FILTROS_CUIDADO_INICIALES)}>
            {T.TEXTO_BOTON_LIMPIAR}
          </button>
        )}
      </div>

      {ofertas.tipo === 'cargando' && <p role="status" className="cuidados__texto">{T.MENSAJE_CARGANDO_OFERTAS}</p>}
      {ofertas.tipo === 'error' && (
        <div role="alert">
          <p className="cuidados__texto">{T.MENSAJE_ERROR_OFERTAS}</p>
          <button type="button" className="cuidados__boton" onClick={() => void cargarOfertas(filtros)}>
            {T.TEXTO_BOTON_REINTENTAR}
          </button>
        </div>
      )}
      {ofertas.tipo === 'ok' && (
        <>
          <p role="status" className="cuidados__texto">
            {ofertas.ofertas.length === 0
              ? hayFiltros ? T.MENSAJE_OFERTAS_SIN_RESULTADOS : T.MENSAJE_OFERTAS_VACIAS
              : T.textoCantidadOfertasCuidado(ofertas.ofertas.length)}
          </p>
          {ofertas.ofertas.length > 0 && <p className="territory-meta cuidados__texto">{T.NOTA_ESTADOS}</p>}
          {ofertas.ofertas.length > 0 && (
            <ul className="cuidados__lista" aria-label="Ofertas de cuidado">
              {ofertas.ofertas.map((o) => (
                <li key={o.id} className="cuidados__tarjeta">
                  <strong>{T.etiquetaCategoriaCuidado(o.categoria)}</strong>
                  <span className="cuidados__estado" data-estado={o.estado}>{T.etiquetaEstadoOferta(o.estado)}</span>
                  <span className="cuidados__texto">{T.etiquetaModalidad(o.modalidad)}</span>
                  <span className="cuidados__texto">{T.textoDondeCuidados(o)}</span>
                  <span className="cuidados__texto">{T.textoCupo(o.cupo)}</span>
                  <span className="cuidados__texto">{T.textoFormacion(o.formacion_acreditada, o.formacion_fuente)}</span>
                  {o.descripcion !== null && <span className="cuidados__texto">{o.descripcion}</span>}
                  {o.tiene_registro_oficial && <span className="cuidados__texto">{T.TEXTO_REGISTRO_OFICIAL}</span>}
                  <span className="cuidados__texto">{T.TEXTO_PUBLICADA_POR} {T.textoPublicada(o.publicada)}</span>
                </li>
              ))}
            </ul>
          )}
          {ofertas.ofertas.length >= TOPE_OFERTAS_SERVIDOR && <p className="cuidados__texto">{T.AVISO_TOPE_OFERTAS}</p>}
        </>
      )}

      <h4>{T.TITULO_DEMANDAS}</h4>
      <p className="territory-meta cuidados__texto">{T.INTRO_DEMANDAS}</p>
      {demandas.tipo === 'cargando' && <p role="status" className="cuidados__texto">{T.MENSAJE_CARGANDO_DEMANDAS}</p>}
      {demandas.tipo === 'error' && (
        <div role="alert">
          <p className="cuidados__texto">{T.MENSAJE_ERROR_DEMANDAS}</p>
          <button type="button" className="cuidados__boton" onClick={() => void cargarDemandas(filtros)}>
            {T.TEXTO_BOTON_REINTENTAR}
          </button>
        </div>
      )}
      {demandas.tipo === 'ok' && !demandas.agregado.suficiente && (
        <p role="status" className="cuidados__texto">{T.MENSAJE_DEMANDAS_INSUFICIENTES}</p>
      )}
      {demandas.tipo === 'ok' && demandas.agregado.suficiente && (
        <>
          <p role="status" className="cuidados__cifra">{T.textoTotalDemandas(demandas.agregado.total)}</p>
          {demandas.agregado.porCategoria === null && demandas.agregado.porNodo === null && (
            <p className="territory-meta cuidados__texto">{T.NOTA_DESGLOSE_OCULTO}</p>
          )}
          {demandas.agregado.porCategoria !== null && (
            <ul className="cuidados__resumen" aria-label="Pedidos de apoyo por tipo">
              {demandas.agregado.porCategoria.map((g) => (
                <li key={g.clave}>{T.textoGrupoDemandas(T.etiquetaCategoriaCuidado(g.clave), g.total)}</li>
              ))}
            </ul>
          )}
          {demandas.agregado.porNodo !== null && (
            <ul className="cuidados__resumen" aria-label="Pedidos de apoyo por nodo">
              {demandas.agregado.porNodo.map((g) => (
                <li key={g.clave}>{T.textoGrupoDemandas(etiquetaNodoVecino(g.clave), g.total)}</li>
              ))}
            </ul>
          )}
          {(demandas.agregado.porCategoria === null) !== (demandas.agregado.porNodo === null) && (
            <p className="territory-meta cuidados__texto">{T.NOTA_DESGLOSE_OCULTO}</p>
          )}
        </>
      )}
    </section>
  );
}

export default CuidadosPanel;
