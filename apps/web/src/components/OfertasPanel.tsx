/**
 * DELocalSoy.AR — «Ofertas» (slice 4 del rediseño del territorio): lectura
 * pública del catálogo del Mercado de Proximidad (GET /api/productos, MK-3b).
 *
 * Se abre desde su fila de Más (WP-2.15). Solo lectura: v1 sin pagos ni compra, sin datos de
 * contacto. Orden alfabético fijo, sin ranking. Todos los textos viven en
 * lib/ofertasVitrina.ts (OP-R1, con su test).
 *
 * R5: cada fallo ofrece reintento. R15: «sin precio cargado» no es 0; una
 * respuesta ilegible es un error, no una lista vacía. WCAG 2.2 AA: role=status
 * y alert, objetivos de 44 px, la vigencia lleva palabra además del color.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { SanJuanNodeSlugSchema } from '@delocalsoy/contracts';
import { etiquetaNodoVecino } from '../lib/comerciosVitrinaTexto';
import * as O from '../lib/ofertasVitrina';
import { hashAvisar, hashQuienVende } from '../lib/titulares';
import { TITULARIDAD_DESCONOCIDA } from '../lib/comercioRelay';
import { LaPromocion } from './ofertas/LaPromocion';
import { ComercioRelayForm } from './ComercioRelayForm';
import { hashDeComercio } from '../lib/navegacionIA';

type Estado =
  | { tipo: 'cargando' }
  | { tipo: 'ok'; ofertas: O.OfertaItem[] }
  | { tipo: 'error' };

export function OfertasPanel() {
  const [filtros, setFiltros] = useState<O.FiltrosOfertas>(O.FILTROS_OFERTAS_INICIALES);
  const [aplicados, setAplicados] = useState<O.FiltrosOfertas>(O.FILTROS_OFERTAS_INICIALES);
  const [estado, setEstado] = useState<Estado>({ tipo: 'cargando' });

  const cargar = useCallback(async (f: O.FiltrosOfertas) => {
    setEstado({ tipo: 'cargando' });
    try {
      const res = await fetch('/api/productos' + O.construirConsultaOfertas(f));
      const cuerpo: unknown = await res.json().catch(() => null);
      const ofertas = res.status === 200 ? O.normalizarListaOfertas(cuerpo) : null;
      setEstado(ofertas === null ? { tipo: 'error' } : { tipo: 'ok', ofertas: O.ordenarOfertas(ofertas) });
    } catch {
      setEstado({ tipo: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargar(aplicados);
  }, [aplicados, cargar]);

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    setAplicados({ ...filtros });
  };

  const limpiar = () => {
    setFiltros(O.FILTROS_OFERTAS_INICIALES);
    setAplicados(O.FILTROS_OFERTAS_INICIALES);
  };

  const busquedaCorta = filtros.busqueda.trim() !== '' && !O.busquedaValida(filtros.busqueda);

  return (
    <section className="card ofertas" aria-labelledby="ofertas-titulo">
      <h3 id="ofertas-titulo">{O.TITULO_OFERTAS}</h3>
      <p className="ofertas__texto">{O.INTRO_OFERTAS}</p>
      <p className="ofertas__texto">{O.NOTA_ORDEN_OFERTAS}</p>

      <form className="ofertas__filtros" onSubmit={buscar} role="search" aria-label="Buscar ofertas">
        <label className="ofertas__campo">
          Buscar por nombre
          <input
            type="search"
            value={filtros.busqueda}
            maxLength={60}
            onChange={(e) => setFiltros({ ...filtros, busqueda: e.target.value })}
            aria-describedby={busquedaCorta ? 'ofertas-aviso-corta' : undefined}
          />
        </label>
        {busquedaCorta && (
          <p id="ofertas-aviso-corta" className="ofertas__texto">{O.AVISO_BUSQUEDA_CORTA}</p>
        )}
        <label className="ofertas__campo">
          Nodo
          <select value={filtros.nodo} onChange={(e) => setFiltros({ ...filtros, nodo: e.target.value })}>
            <option value="">{O.ETIQUETA_TODOS_LOS_NODOS}</option>
            {/* Lista canónica de nodos del contrato (SanJuanNodeSlugSchema), la misma que valida el filtro ?nodo del servidor. */}
            {SanJuanNodeSlugSchema.options.map((n) => (
              <option key={n} value={n}>{etiquetaNodoVecino(n)}</option>
            ))}
          </select>
        </label>
        <label className="ofertas__casilla">
          <input
            type="checkbox"
            checked={filtros.soloVigentes}
            onChange={(e) => setFiltros({ ...filtros, soloVigentes: e.target.checked })}
          />
          {O.ETIQUETA_SOLO_VIGENTES}
        </label>
        <div className="ofertas__acciones">
          <button type="submit" className="ofertas__boton">{O.TEXTO_BOTON_BUSCAR}</button>
          {(O.hayFiltros(filtros) || O.hayFiltros(aplicados)) && (
            <button type="button" className="ofertas__boton" onClick={limpiar}>{O.TEXTO_BOTON_LIMPIAR}</button>
          )}
        </div>
      </form>

      {estado.tipo === 'cargando' && (
        <p role="status" aria-live="polite" className="ofertas__texto">{O.MENSAJE_CARGANDO_OFERTAS}</p>
      )}

      {estado.tipo === 'error' && (
        <div role="alert">
          <p className="ofertas__texto">{O.MENSAJE_ERROR_OFERTAS}</p>
          <button type="button" className="ofertas__boton" onClick={() => void cargar(aplicados)}>
            {O.TEXTO_BOTON_REINTENTAR_OFERTAS}
          </button>
        </div>
      )}

      {estado.tipo === 'ok' && (
        <>
          <p role="status" aria-live="polite" className="ofertas__texto">
            {estado.ofertas.length === 0
              ? O.hayFiltros(aplicados)
                ? O.MENSAJE_OFERTAS_SIN_RESULTADOS
                : O.MENSAJE_OFERTAS_VACIAS
              : O.textoCantidadOfertas(estado.ofertas.length)}
          </p>
          {estado.ofertas.length > 0 && (
            <ul className="ofertas__lista" aria-label="Ofertas de los comercios">
              {estado.ofertas.map((o) => (
                <li key={o.id} className="ofertas__tarjeta">
                  <strong className="ofertas__nombre">{o.nombre}</strong>
                  <span className="ofertas__precio">{O.textoPrecio(o.precio_centavos)}</span>
                  {o.promocion !== null && <LaPromocion p={o.promocion} comercio={o.comercio} />}
                  <span className="ofertas__texto">{O.textoCategoria(o.categoria)}</span>
                  <span className="ofertas__etiqueta" data-vigencia={o.vigencia}>{O.textoVigencia(o)}</span>
                  <span className="ofertas__texto">{O.textoComercioDeOferta(o.comercio)}</span>
                  {o.comercio.id !== null && hashDeComercio(o.comercio.id) !== null && (
                    <a className="ofertas__boton" href={hashDeComercio(o.comercio.id) ?? undefined}>
                      {O.TEXTO_VER_COMERCIO}
                    </a>
                  )}
                  {o.comercio.id !== null && (
                    <a className="ofertas__boton" href={hashQuienVende(o.comercio.id)}>
                      Datos de quien vende
                    </a>
                  )}
                  <a className="ofertas__boton" href={hashAvisar('oferta', o.id)}>
                    Avisar que algo está mal<span className="sr-only">: {o.nombre}</span>
                  </a>
                  {o.comercio.id !== null && (
                    <ComercioRelayForm
                      comercioId={o.comercio.id}
                      nombre={o.comercio.titulo ?? 'el comercio'}
                      titularidadEstado={TITULARIDAD_DESCONOCIDA}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
          {estado.ofertas.length >= O.LIMITE_OFERTAS_SERVIDOR && (
            <p className="ofertas__texto">{O.AVISO_LIMITE_OFERTAS}</p>
          )}
        </>
      )}
    </section>
  );
}

export default OfertasPanel;
