/**
 * DELocalSoy.AR — Tablero O2 (issue #784): ficha pública de la oferta y su
 * edición por el titular, montada dentro de A2Comerciante (MK-3b #426).
 *
 * GET /api/productos/{id} → ficha inline con comercio padre y estado de
 * vigencia derivado. PATCH → edición parcial espejo del contrato, con
 * justificación pública obligatoria (ADR-038) y 403 real sin eco del
 * motivo. Frontera declarada (R15): productos de activos sin ficha de
 * mercado no tienen titular — solo moderación.
 */
import { useState } from 'react';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import {
  ETIQUETAS_ESTADO_VIGENCIA,
  derivarEstadoVigencia,
  mensajeErrorEdicion,
  normalizarOferta,
  validarEdicionOferta,
  type OfertaFicha,
} from '../../lib/ofertas';

interface ProductoLista {
  id: string;
  nombre: string | null;
  estado: string;
}

function tokenSesion(): string | null {
  if (typeof window === 'undefined') return null;
  const token = window.localStorage.getItem(CLAVE_TOKEN_SESION);
  return token !== null && token !== '' ? token : null;
}

export function OfertaFicha({ producto }: { producto: ProductoLista }) {
  const [ficha, setFicha] = useState<OfertaFicha | null>(null);
  const [estadoLectura, setEstadoLectura] = useState<'idle' | 'loading' | 'no_disponible' | 'error' | 'ok'>('idle');
  const [editando, setEditando] = useState(false);
  const [precio, setPrecio] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [justificacion, setJustificacion] = useState('');
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  const verFicha = async () => {
    setEstadoLectura('loading');
    setMensaje(null);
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

  const editar = async () => {
    if (ficha === null) return;
    setMensaje(null);
    const edicion: Record<string, unknown> = { justificacion: justificacion.trim() };
    if (precio.trim() !== '') {
      const n = Number(precio.trim());
      edicion.precio_centavos = Number.isInteger(n) ? n : n; // el validador rechaza floats
    }
    if (desde.trim() !== '') edicion.vigencia_desde = desde.trim();
    if (hasta.trim() !== '') edicion.vigencia_hasta = hasta.trim();
    const v = validarEdicionOferta(edicion);
    if (!v.ok) {
      setMensaje({ tipo: 'error', texto: v.errores[0] ?? 'datos inválidos' });
      return;
    }
    setEnviando(true);
    try {
      const token = tokenSesion();
      const res = await fetch('/api/productos/' + encodeURIComponent(ficha.id), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token !== null ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: JSON.stringify(edicion),
      });
      const texto = mensajeErrorEdicion(res.status);
      setMensaje({ tipo: res.status === 200 ? 'ok' : 'error', texto });
      if (res.status === 200) {
        setEditando(false);
        setPrecio('');
        setDesde('');
        setHasta('');
        setJustificacion('');
        await verFicha();
      }
    } catch {
      setMensaje({ tipo: 'error', texto: 'la edición no se pudo registrar ahora: probá de nuevo más tarde' });
    } finally {
      setEnviando(false);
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
          <p>
            oferta de:{' '}
            {ficha.comercio === null
              ? 'activo sin ficha de mercado (no hay titular: solo moderación — frontera R15)'
              : (ficha.comercio.titulo ?? ficha.comercio.id) +
                (ficha.comercio.nodo_key !== null ? ' · ' + ficha.comercio.nodo_key : '') +
                (ficha.comercio.rubro !== null ? ' · rubro: ' + ficha.comercio.rubro : '')}
          </p>

          {!editando && (
            <button type="button" onClick={() => setEditando(true)} style={{ minHeight: '44px' }}>
              editar oferta
            </button>
          )}

          {editando && (
            <div>
              <label htmlFor={'oferta-precio-' + ficha.id}>Nuevo precio en centavos AR (entero, opcional)</label>
              <input
                id={'oferta-precio-' + ficha.id}
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                placeholder="ej.: 480000"
                style={{ minHeight: '44px' }}
              />
              <label htmlFor={'oferta-desde-' + ficha.id}>Vigencia desde (opcional — AAAA-MM-DD)</label>
              <input id={'oferta-desde-' + ficha.id} value={desde} onChange={(e) => setDesde(e.target.value)} style={{ minHeight: '44px' }} />
              <label htmlFor={'oferta-hasta-' + ficha.id}>Vigencia hasta (opcional — AAAA-MM-DD)</label>
              <input id={'oferta-hasta-' + ficha.id} value={hasta} onChange={(e) => setHasta(e.target.value)} style={{ minHeight: '44px' }} />
              <label htmlFor={'oferta-just-' + ficha.id}>Justificación pública del cambio (mínimo 10 caracteres)</label>
              <textarea
                id={'oferta-just-' + ficha.id}
                value={justificacion}
                onChange={(e) => setJustificacion(e.target.value)}
                style={{ minHeight: '44px' }}
              />
              <button type="button" onClick={() => void editar()} disabled={enviando || justificacion.trim().length < 10} style={{ minHeight: '44px' }}>
                {enviando ? 'guardando…' : 'guardar cambios'}
              </button>
            </div>
          )}

          {mensaje !== null && <p role={mensaje.tipo === 'ok' ? 'status' : 'alert'}>{mensaje.texto}</p>}
        </div>
      )}
    </div>
  );
}

export default OfertaFicha;
