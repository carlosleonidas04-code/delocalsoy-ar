/**
 * DELocalSoy.AR — Tablero O1 (issue #783): pantalla pública «Ofrecé un
 * producto de un activo» (POST /api/activos/{id}/productos, VIG-005).
 * Montada en PortalPanel (patrón Tablero 9 «Dejá tu testimonio»).
 *
 * Sin sesión → invitación a entrar, sin formulario (la API exige cuenta y
 * así se declara). Con sesión → selector de activo aprobado + formulario
 * espejo del contrato. El producto nace 'propuesto': la pantalla lo dice
 * honesto (R15) — moderación primero, jamás publicación inmediata.
 */
import { useCallback, useEffect, useState } from 'react';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import {
  AYUDA_SLUG,
  normalizarResultadoAlta,
  validarAltaProducto,
} from '../lib/productosActivo';

interface ActivoElegible {
  id: string;
  titulo: string | null;
  nodo_key: string | null;
}

type ListaActivos =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; items: ActivoElegible[] };

const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function tokenSesion(): string | null {
  if (typeof window === 'undefined') return null;
  const token = window.localStorage.getItem(CLAVE_TOKEN_SESION);
  return token !== null && token !== '' ? token : null;
}

export function ProductoAltaPanel() {
  const [token, setToken] = useState<string | null>(() => tokenSesion());
  const [activos, setActivos] = useState<ListaActivos>({ status: 'loading' });
  const [activoId, setActivoId] = useState<string>('');
  const [slug, setSlug] = useState('');
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('');
  const [meses, setMeses] = useState<boolean[]>(() => MESES.map(() => false));
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const cargarActivos = useCallback(async () => {
    setActivos({ status: 'loading' });
    try {
      const res = await fetch('/api/activos?estado=aprobado');
      const cuerpo: unknown = await res.json().catch(() => null);
      const data = (cuerpo as { data?: unknown } | null)?.data;
      if (!Array.isArray(data)) {
        setActivos({ status: 'error' });
        return;
      }
      const items = data
        .filter((a): a is Record<string, unknown> => a !== null && typeof a === 'object')
        .map((a) => ({
          id: typeof a.id === 'string' ? a.id : '',
          titulo: typeof a.titulo === 'string' && a.titulo.trim() !== '' ? a.titulo : null,
          nodo_key: typeof a.nodo_key === 'string' ? a.nodo_key : null,
        }))
        .filter((a) => a.id !== '');
      setActivos({ status: 'ok', items });
    } catch {
      setActivos({ status: 'error' });
    }
  }, []);

  useEffect(() => {
    void cargarActivos();
  }, [cargarActivos]);

  if (token === null) {
    return (
      <p>
        Para ofrecer un producto de un activo necesitás una cuenta vecina con
        sesión iniciada. Entrá desde «Mi cuenta» y volvé: la oferta nace en
        revisión y la publica la moderación.
      </p>
    );
  }

  const puedeEnviar = activoId !== '' && slug.trim() !== '' && nombre.trim() !== '' && !enviando;

  const enviar = async () => {
    setMensaje(null);
    const temporada = meses
      .map((v, i) => (v ? i + 1 : 0))
      .filter((m) => m > 0);
    const alta: Record<string, unknown> = { slug: slug.trim(), nombre: nombre.trim() };
    if (categoria.trim() !== '') alta.categoria = categoria.trim();
    if (temporada.length > 0) alta.temporada_meses = temporada;
    const v = validarAltaProducto(alta);
    if (!v.ok) {
      setMensaje({ tipo: 'error', texto: v.errores[0] ?? 'datos inválidos' });
      return;
    }
    setEnviando(true);
    try {
      const res = await fetch('/api/activos/' + encodeURIComponent(activoId) + '/productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(alta),
      });
      const crudo: unknown = await res.json().catch(() => null);
      const r = normalizarResultadoAlta(res.status, crudo);
      setMensaje({ tipo: r.ok ? 'ok' : 'error', texto: r.mensaje });
      if (r.ok) {
        setSlug('');
        setNombre('');
        setCategoria('');
        setMeses(MESES.map(() => false));
      }
    } catch {
      setMensaje({ tipo: 'error', texto: 'no pudimos registrar la oferta ahora: probá de nuevo más tarde' });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="producto-alta-panel">
      {activos.status === 'loading' && <p role="status">Cargando activos aprobados…</p>}
      {activos.status === 'error' && (
        <p role="alert">No pudimos leer los activos aprobados. Probá de nuevo más tarde.</p>
      )}
      {activos.status === 'ok' && activos.items.length === 0 && (
        <p role="status">Todavía no hay activos aprobados que acepten ofertas.</p>
      )}
      {activos.status === 'ok' && activos.items.length > 0 && (
        <>
          <label htmlFor="producto-alta-activo">Activo al que pertenece la oferta</label>
          <select
            id="producto-alta-activo"
            value={activoId}
            onChange={(e) => setActivoId(e.target.value)}
            style={{ minHeight: '44px' }}
          >
            <option value="">Elegí un activo…</option>
            {activos.items.map((a) => (
              <option key={a.id} value={a.id}>
                {(a.titulo ?? a.id) + (a.nodo_key !== null ? ' · ' + a.nodo_key : '')}
              </option>
            ))}
          </select>

          <label htmlFor="producto-alta-nombre">Nombre de la oferta</label>
          <input
            id="producto-alta-nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            style={{ minHeight: '44px' }}
          />

          <label htmlFor="producto-alta-slug">Identificador (slug)</label>
          <input
            id="producto-alta-slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            aria-describedby="producto-alta-slug-ayuda"
            style={{ minHeight: '44px' }}
          />
          <p id="producto-alta-slug-ayuda">{AYUDA_SLUG}</p>

          <label htmlFor="producto-alta-categoria">Categoría (opcional)</label>
          <input
            id="producto-alta-categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            placeholder="ej.: alimentos"
            style={{ minHeight: '44px' }}
          />

          <fieldset>
            <legend>Meses de temporada (opcional — solo lo que marqués)</legend>
            {MESES.map((m, i) => (
              <label key={m} style={{ display: 'inline-block', marginRight: '0.75rem' }}>
                <input
                  type="checkbox"
                  checked={meses[i]}
                  onChange={(e) => setMeses(meses.map((v, j) => (j === i ? e.target.checked : v)))}
                />
                {' ' + m}
              </label>
            ))}
          </fieldset>

          <button type="button" onClick={() => void enviar()} disabled={!puedeEnviar} style={{ minHeight: '44px' }}>
            {enviando ? 'registrando…' : 'ofrecer producto'}
          </button>

          {mensaje !== null && (
            <p role={mensaje.tipo === 'ok' ? 'status' : 'alert'}>{mensaje.texto}</p>
          )}
          <p>
            <em>
              La oferta nace en revisión: la publica la moderación cuando la
              apruebe. Todavía no es pública.
            </em>
          </p>
        </>
      )}
    </div>
  );
}

export default ProductoAltaPanel;
