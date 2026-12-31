/**
 * DELocalSoy.AR — «Mi comercio»: bandeja del titular (F2 de
 * docs/pantallas/ESPECIFICACION_PANTALLAS_FALTANTES.md).
 *
 * Lee GET /api/comercios/relay/mios y muestra, por comercio con titular comprobado, los
 * mensajes de los vecinos en orden cronológico (sin ranking). Nunca muestra
 * quién escribió: el normalizador descarta el identificador del autor.
 * Sesión: fuera de SesionProvider (como ComercioRelayForm) → lee el token
 * de CLAVE_TOKEN_SESION; sin token ofrece el ingreso transversal (F1).
 * Reglas: R5 (error con reintento), R15 (vacío y recorte declarados),
 * canal de una sola vía declarado en pantalla (MK-4a; mensajería bidireccional
 * y WhatsApp opt-in quedan sujetos a decisión DH / ADR-027 antes de implementarse).
 */
import { useCallback, useEffect, useState } from 'react';
import { hashBloqueadosDe, hashBloquearPersona } from '../lib/titulares';
import { RecibirMensajes } from './titulares/RecibirMensajes';
import { Package } from 'lucide-react';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import { TEXTO_BOTON_INGRESAR } from '../lib/ingresoCuenta';
import { IngresarCuenta } from './IngresarCuenta';
import { EstadoDeMisComercios } from './titulares/EstadoDeMisComercios';
import {
  cargarBandejas,
  ErrorMiComercio,
  formatearFecha,
  INTRO_MI_COMERCIO,
  mensajeErrorMiComercio,
  TEXTO_BOTON_REINTENTAR,
  TEXTO_CANAL_UNA_VIA,
  TEXTO_CARGANDO,
  TEXTO_RECORTE,
  TEXTO_SIN_MENSAJES,
  TEXTO_SIN_SESION_BANDEJA,
  textoMensajesEnEspera,
  TITULO_MENSAJES,
  TITULO_MI_COMERCIO,
  type BandejaComercio,
} from '../lib/miComercio';

type Estado =
  | { tipo: 'sin_sesion' }
  | { tipo: 'cargando' }
  | { tipo: 'ok'; bandejas: BandejaComercio[] }
  | { tipo: 'error'; texto: string };

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null; // almacenamiento bloqueado: se trata como «sin sesión» (R15)
  }
}

export function MiComercioPanel() {
  const [estado, setEstado] = useState<Estado>(() =>
    leerToken() === null ? { tipo: 'sin_sesion' } : { tipo: 'cargando' }
  );
  const [ingresando, setIngresando] = useState(false);

  const cargar = useCallback(async () => {
    if (leerToken() === null) {
      setEstado({ tipo: 'sin_sesion' });
      return;
    }
    setEstado({ tipo: 'cargando' });
    try {
      const bandejas = await cargarBandejas({
        transporte: (ruta, init) => fetch(ruta, init),
        token: leerToken,
      });
      setEstado({ tipo: 'ok', bandejas });
    } catch (err) {
      const codigo = err instanceof ErrorMiComercio ? err.codigo : 'servidor';
      setEstado(
        codigo === 'sin_sesion'
          ? { tipo: 'sin_sesion' }
          : { tipo: 'error', texto: mensajeErrorMiComercio(codigo) }
      );
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <section className="card vitrina-comercios" aria-labelledby="mi-comercio-titulo">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
        }}
      >
        <h3 id="mi-comercio-titulo" style={{ margin: 0 }}>
          {TITULO_MI_COMERCIO}
        </h3>
        <a
          href="#productos-comercio"
          className="vitrina-comercios__boton"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.375rem',
            textDecoration: 'none',
          }}
        >
          <Package size={15} aria-hidden="true" />
          <span>Preparar productos (borrador local)</span>
        </a>
      </div>
      {estado.tipo !== 'sin_sesion' && (
        <EstadoDeMisComercios alVencerse={() => setEstado({ tipo: 'sin_sesion' })} alCambiar={() => void cargar()} />
      )}
      <h4 id="mi-comercio-mensajes">{TITULO_MENSAJES}</h4>
      <p className="vitrina-comercios__nota">{INTRO_MI_COMERCIO}</p>
      <p className="vitrina-comercios__nota">{TEXTO_CANAL_UNA_VIA}</p>
      {estado.tipo === 'sin_sesion' && !ingresando && (
        <>
          <p role="status" className="vitrina-comercios__nota">
            {TEXTO_SIN_SESION_BANDEJA}
          </p>
          <button
            type="button"
            className="vitrina-comercios__boton"
            onClick={() => setIngresando(true)}
          >
            {TEXTO_BOTON_INGRESAR}
          </button>
        </>
      )}
      {estado.tipo === 'sin_sesion' && ingresando && (
        <IngresarCuenta
          onListo={() => {
            setIngresando(false);
            void cargar();
          }}
          onCancelar={() => setIngresando(false)}
        />
      )}
      {estado.tipo === 'cargando' && (
        <p role="status" className="vitrina-comercios__nota">
          {TEXTO_CARGANDO}
        </p>
      )}
      {estado.tipo === 'error' && (
        <p role="alert" className="vitrina-comercios__nota">
          {estado.texto}{' '}
          <button
            type="button"
            className="vitrina-comercios__boton"
            onClick={() => void cargar()}
          >
            {TEXTO_BOTON_REINTENTAR}
          </button>
        </p>
      )}
      {estado.tipo === 'ok' &&
        estado.bandejas.filter((b) => b.titularidadEstado !== 'rechazada' || b.mensajes.length > 0).map((b) => (
          <article key={b.comercioId} aria-labelledby={'mi-comercio-' + b.comercioId}>
            <h5 id={'mi-comercio-' + b.comercioId}>{b.titulo}</h5>
            {b.mensajes.length === 0 ? (
              <p className="vitrina-comercios__nota">
                {b.enEspera > 0 ? textoMensajesEnEspera(b.enEspera) : TEXTO_SIN_MENSAJES}
              </p>
            ) : (
              <ul>
                {b.mensajes.map((m) => (
                  <li key={m.id}>
                    <p>{m.texto}</p>
                    <p className="vitrina-comercios__nota">
                      Recibido: {formatearFecha(m.fecha)}
                    </p>
                    <p className="vitrina-comercios__nota">
                      {m.bloqueada ? (
                        'Bloqueaste a quien lo escribió.'
                      ) : (
                        <a href={hashBloquearPersona(b.comercioId, m.id)}>
                          Bloquear a quien lo escribió<span className="sr-only">, el {formatearFecha(m.fecha)}</span>
                        </a>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {b.recortada && <p className="vitrina-comercios__nota">{TEXTO_RECORTE}</p>}
            {b.recibeMensajes !== null && (
              <>
                <RecibirMensajes comercioId={b.comercioId} titulo={b.titulo} recibia={b.recibeMensajes} />
                <p>
                  <a href={hashBloqueadosDe(b.comercioId)}>
                    A quiénes bloqueé<span className="sr-only"> en {b.titulo}</span>
                  </a>
                </p>
              </>
            )}
          </article>
        ))}
    </section>
  );
}

export default MiComercioPanel;
