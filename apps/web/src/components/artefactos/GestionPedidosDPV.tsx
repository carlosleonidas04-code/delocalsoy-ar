/**
 * DELocalSoy.AR — Gestión de pedidos a Vialidad (F4, decisión D3: dentro de
 * la app, solo administración).
 *
 * Dos acciones institucionales: registrar un pedido YA presentado (con su
 * fecha real) y registrar la respuesta del organismo. La pantalla solo se
 * muestra con sesión de administración; la compuerta real es el servidor
 * (403). El estado final «en plazo / fuera de plazo» lo calcula la
 * plataforma: acá no se elige. Reglas y textos: lib/gestionPedidosDPV.ts
 * (R15 fechas nunca futuras, R5 errores con salida, sin eco del servidor,
 * aviso anti datos personales). Montada en ArtefactosRoot: no toca App.tsx.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSesion } from './SesionProvider';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import { normalizarTablero, type PedidoPublico } from '../../lib/pedidosDPV';
import { fechaPedido } from '../../lib/pedidosDPVTexto';
import * as G from '../../lib/gestionPedidosDPV';

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null; // almacenamiento bloqueado: se trata como «sin sesión» (R15)
  }
}

const deps: G.DependenciasGestion = {
  transporte: (ruta, init) => fetch(ruta, init),
  token: leerToken,
};

type Carga = { tipo: 'cargando' } | { tipo: 'ok'; pendientes: PedidoPublico[] } | { tipo: 'error' };
type Aviso = { tipo: 'ok' | 'error'; texto: string } | null;

const FORM_PEDIDO_VACIO: G.DatosPedido = { bloque: '', tema: '', destinatario: '', fechaPresentacion: '', plazoDias: '' };

export function GestionPedidosDPV() {
  const { estado } = useSesion();
  // El servidor emite el rol 'admin' (apps/api/src/lib/auth.ts, ROLES), que el tipo
  // RolPlataforma del cliente no declara: se compara como texto. La compuerta real es el 403.
  const esAdmin = estado.tipo === 'sesion' && (estado.usuario.rol as string) === 'admin';

  const [carga, setCarga] = useState<Carga>({ tipo: 'cargando' });
  const [pedido, setPedido] = useState<G.DatosPedido>(FORM_PEDIDO_VACIO);
  const [avisoPedido, setAvisoPedido] = useState<Aviso>(null);
  const [enviandoPedido, setEnviandoPedido] = useState(false);

  const [clave, setClave] = useState('');
  const [fechaRespuesta, setFechaRespuesta] = useState('');
  const [nota, setNota] = useState('');
  const [avisoRespuesta, setAvisoRespuesta] = useState<Aviso>(null);
  const [enviandoRespuesta, setEnviandoRespuesta] = useState(false);

  const cargar = useCallback(async () => {
    setCarga({ tipo: 'cargando' });
    try {
      const res = await fetch('/api/pedidos?nodo=' + G.NODO_GESTION_PEDIDOS);
      const cuerpo: unknown = await res.json().catch(() => null);
      const tablero = res.status === 200 ? normalizarTablero(cuerpo) : null;
      setCarga(
        tablero === null
          ? { tipo: 'error' }
          : { tipo: 'ok', pendientes: tablero.pedidos.filter((p) => p.estado === 'presentado') }
      );
    } catch {
      setCarga({ tipo: 'error' });
    }
  }, []);

  useEffect(() => {
    if (esAdmin) void cargar();
  }, [esAdmin, cargar]);

  if (!esAdmin) return null;

  const hoy = G.hoyLocal();
  const elegido = carga.tipo === 'ok' ? carga.pendientes.find((p) => p.key === clave) ?? null : null;

  const presentar = async (e: FormEvent) => {
    e.preventDefault();
    setAvisoPedido(null);
    setEnviandoPedido(true);
    try {
      const r = await G.presentarPedido(deps, pedido, hoy);
      setAvisoPedido({ tipo: 'ok', texto: r === 'creado' ? G.TEXTO_PRESENTADO_OK : G.TEXTO_YA_EXISTIA_OK });
      setPedido(FORM_PEDIDO_VACIO);
      void cargar();
    } catch (err) {
      setAvisoPedido({
        tipo: 'error',
        texto: G.mensajeErrorGestion(err instanceof G.ErrorGestionPedidos ? err.codigo : 'servidor'),
      });
    } finally {
      setEnviandoPedido(false);
    }
  };

  const responder = async (e: FormEvent) => {
    e.preventDefault();
    setAvisoRespuesta(null);
    setEnviandoRespuesta(true);
    try {
      await G.responderPedido(
        deps,
        clave,
        { fechaRespuesta, nota, fechaPresentacion: elegido?.fecha_presentacion ?? '' },
        hoy
      );
      setAvisoRespuesta({ tipo: 'ok', texto: G.TEXTO_RESPONDIDO_OK });
      setClave('');
      setFechaRespuesta('');
      setNota('');
      void cargar();
    } catch (err) {
      setAvisoRespuesta({
        tipo: 'error',
        texto: G.mensajeErrorGestion(err instanceof G.ErrorGestionPedidos ? err.codigo : 'servidor'),
      });
    } finally {
      setEnviandoRespuesta(false);
    }
  };

  return (
    <section className="crear-cuenta-vecino" aria-labelledby="gestion-pedidos-titulo">
      <h3 id="gestion-pedidos-titulo">{G.TITULO_GESTION}</h3>
      <p className="crear-cuenta-vecino__nota">{G.INTRO_GESTION}</p>
      <p className="crear-cuenta-vecino__nota">{G.NOTA_ESTADO_FINAL}</p>
      <p className="crear-cuenta-vecino__nota">{G.NOTA_SIN_DATOS_PERSONALES}</p>

      <form onSubmit={(e) => void presentar(e)} aria-labelledby="gestion-presentar-titulo">
        <h4 id="gestion-presentar-titulo">{G.TITULO_PRESENTAR}</h4>
        <label htmlFor="gp-bloque">Tema general</label>
        <select
          id="gp-bloque"
          value={pedido.bloque}
          onChange={(e) => setPedido({ ...pedido, bloque: e.target.value as G.PedidoBloque | '' })}
        >
          <option value="">Elegí un tema…</option>
          {G.BLOQUES_ORDEN.map((b) => (
            <option key={b} value={b}>
              {G.ETIQUETA_BLOQUE[b]}
            </option>
          ))}
        </select>
        <label htmlFor="gp-tema">Qué se pidió</label>
        <textarea
          id="gp-tema"
          rows={3}
          maxLength={G.TEMA_MAX}
          value={pedido.tema}
          onChange={(e) => setPedido({ ...pedido, tema: e.target.value })}
          aria-describedby="gp-tema-ayuda"
        />
        <p id="gp-tema-ayuda" className="crear-cuenta-vecino__nota">
          Entre {G.TEMA_MIN} y {G.TEMA_MAX} caracteres. {G.textoContador(pedido.tema, G.TEMA_MAX)}.
        </p>
        <label htmlFor="gp-destinatario">A quién se presentó</label>
        <input
          id="gp-destinatario"
          type="text"
          maxLength={G.DESTINATARIO_MAX}
          value={pedido.destinatario}
          onChange={(e) => setPedido({ ...pedido, destinatario: e.target.value })}
        />
        <label htmlFor="gp-fecha">Fecha en que se presentó</label>
        <input
          id="gp-fecha"
          type="date"
          max={hoy}
          value={pedido.fechaPresentacion}
          onChange={(e) => setPedido({ ...pedido, fechaPresentacion: e.target.value })}
        />
        <label htmlFor="gp-plazo">Plazo para responder (en días)</label>
        <input
          id="gp-plazo"
          type="number"
          min={G.PLAZO_MIN}
          max={G.PLAZO_MAX}
          inputMode="numeric"
          value={pedido.plazoDias}
          onChange={(e) => setPedido({ ...pedido, plazoDias: e.target.value })}
        />
        {avisoPedido && (
          <p role={avisoPedido.tipo === 'error' ? 'alert' : 'status'}>{avisoPedido.texto}</p>
        )}
        <button
          type="submit"
          className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario"
          disabled={enviandoPedido}
        >
          {enviandoPedido ? 'Registrando…' : G.TEXTO_BOTON_PRESENTAR}
        </button>
      </form>

      <form onSubmit={(e) => void responder(e)} aria-labelledby="gestion-responder-titulo">
        <h4 id="gestion-responder-titulo">{G.TITULO_RESPONDER}</h4>
        {carga.tipo === 'cargando' && <p role="status">{G.MENSAJE_CARGANDO}</p>}
        {carga.tipo === 'error' && (
          <p role="alert">
            {G.MENSAJE_ERROR_CARGA}{' '}
            <button type="button" className="crear-cuenta-vecino__boton" onClick={() => void cargar()}>
              {G.TEXTO_BOTON_REINTENTAR}
            </button>
          </p>
        )}
        {carga.tipo === 'ok' && carga.pendientes.length === 0 && <p>{G.TEXTO_SIN_PENDIENTES}</p>}
        {carga.tipo === 'ok' && carga.pendientes.length > 0 && (
          <>
            <label htmlFor="gr-pedido">Pedido que respondieron</label>
            <select id="gr-pedido" value={clave} onChange={(e) => setClave(e.target.value)}>
              <option value="">Elegí un pedido…</option>
              {carga.pendientes.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.tema} (presentado el {fechaPedido(p.fecha_presentacion) ?? 'fecha sin dato'})
                </option>
              ))}
            </select>
            <label htmlFor="gr-fecha">Fecha en que respondieron</label>
            <input
              id="gr-fecha"
              type="date"
              max={hoy}
              min={elegido?.fecha_presentacion || undefined}
              value={fechaRespuesta}
              onChange={(e) => setFechaRespuesta(e.target.value)}
            />
            <label htmlFor="gr-nota">Qué respondieron (opcional)</label>
            <textarea
              id="gr-nota"
              rows={3}
              maxLength={G.NOTA_MAX}
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              aria-describedby="gr-nota-ayuda"
            />
            <p id="gr-nota-ayuda" className="crear-cuenta-vecino__nota">
              Hasta {G.NOTA_MAX} caracteres. {G.textoContador(nota, G.NOTA_MAX)}.
            </p>
            {avisoRespuesta && (
              <p role={avisoRespuesta.tipo === 'error' ? 'alert' : 'status'}>{avisoRespuesta.texto}</p>
            )}
            <button
              type="submit"
              className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario"
              disabled={enviandoRespuesta || clave === ''}
            >
              {enviandoRespuesta ? 'Registrando…' : G.TEXTO_BOTON_RESPONDER}
            </button>
          </>
        )}
        {carga.tipo !== 'ok' || carga.pendientes.length === 0 ? (
          avisoRespuesta && <p role={avisoRespuesta.tipo === 'error' ? 'alert' : 'status'}>{avisoRespuesta.texto}</p>
        ) : null}
      </form>
    </section>
  );
}

export default GestionPedidosDPV;
