/**
 * DELocalSoy.AR — Tablero O2 (issue #784): ficha pública de la oferta, montada
 * dentro de A2Comerciante (MK-3b #426). Se cambia desde «Mis ofertas» (5.8).
 *
 * GET /api/productos/{id} → ficha inline con comercio padre y estado de
 * vigencia derivado. Productos de activos sin ficha de mercado no tienen
 * titular: solo moderación (R15).
 */
import { useState } from 'react';
import { hashMisOfertas } from '../../lib/misOfertas';
import { LaPromocion } from '../ofertas/LaPromocion';
import {
  ETIQUETAS_ESTADO_VIGENCIA,
  derivarEstadoVigencia,
  normalizarOferta,
  type OfertaFicha,
} from '../../lib/ofertas';

interface ProductoLista {
  id: string;
  nombre: string | null;
  estado: string;
}

export function OfertaFicha({ producto }: { producto: ProductoLista }) {
  const [ficha, setFicha] = useState<OfertaFicha | null>(null);
  const [estadoLectura, setEstadoLectura] = useState<'idle' | 'loading' | 'no_disponible' | 'error' | 'ok'>('idle');

  const verFicha = async () => {
    setEstadoLectura('loading');
    try {
      const res = await fetch('/api/productos/' + encodeURIComponent(producto.id));
      if (res.status === 404) {
        setEstadoLectura('no_disponible');
        return;
      }
      const cuerpo: unknown = await res.json().catch(() => null);
      const f = normalizarOferta(cuerpo);
      if (f === null) {
        setEstadoLectura('no_disponible');
        return;
      }
      setFicha(f);
      setEstadoLectura('ok');
    } catch {
      setEstadoLectura('error');
    }
  };

  return (
    <div className="oferta-ficha">
      <button type="button" onClick={() => void verFicha()} disabled={estadoLectura === 'loading'} style={{ minHeight: '44px' }}>
        {estadoLectura === 'loading' ? 'leyendo…' : 'ver ficha'}
      </button>

      {estadoLectura === 'no_disponible' && (
        <p role="status">Esta oferta ya no está disponible (sin ficha pública).</p>
      )}
      {estadoLectura === 'error' && (
        <p role="alert">No pudimos leer la ficha de la oferta. Probá de nuevo más tarde.</p>
      )}

      {estadoLectura === 'ok' && ficha !== null && (
        <div>
          <h5>{ficha.nombre ?? ficha.id}</h5>
          <p>
            estado: {ficha.estado ?? 'sin dato'}
            {' · vigencia: '}
            {ETIQUETAS_ESTADO_VIGENCIA[derivarEstadoVigencia(ficha.vigencia_desde, ficha.vigencia_hasta, new Date().toISOString().slice(0, 10))]}
            {ficha.vigencia_desde !== null && ' (desde ' + ficha.vigencia_desde + ')'}
            {ficha.vigencia_hasta !== null && ' (hasta ' + ficha.vigencia_hasta + ')'}
          </p>
          <p>
            precio:{' '}
            {ficha.precio_centavos === null
              ? 'sin precio declarado (lo declara quien produce)'
              : '$ ' + (ficha.precio_centavos / 100).toFixed(2) + ' AR (' + ficha.precio_centavos + ' centavos)'}
            {ficha.categoria !== null && ' · categoría: ' + ficha.categoria}
          </p>
          {ficha.promocion !== null && <LaPromocion p={ficha.promocion} comercio={ficha.comercio ?? { id: null, titulo: null }} base="/" />}
          <p>
            oferta de:{' '}
            {ficha.comercio === null
              ? 'activo sin ficha de mercado (no hay titular: solo moderación — frontera R15)'
              : (ficha.comercio.titulo ?? ficha.comercio.id) +
                (ficha.comercio.nodo_key !== null ? ' · ' + ficha.comercio.nodo_key : '') +
                (ficha.comercio.rubro !== null ? ' · rubro: ' + ficha.comercio.rubro : '')}
          </p>

          {ficha.comercio?.id != null && (
            <p>
              <a href={'/' + hashMisOfertas(ficha.comercio.id)}>si es tuya, cambiala en Mis ofertas</a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default OfertaFicha;
