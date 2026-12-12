/**
 * DELocalSoy.AR — «Mi comercio»: bandeja bidireccional del titular,
 * configuración opt-in de WhatsApp comercial y acceso directo al panel
 * independiente de productos ofrecidos.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Package, PhoneCall } from 'lucide-react';
import { CLAVE_TOKEN_SESION } from '../lib/sesion';
import { TEXTO_BOTON_INGRESAR } from '../lib/ingresoCuenta';
import { IngresarCuenta } from './IngresarCuenta';
import { MarketplaceChatThreadBox } from './MarketplaceChatThreadBox';
import {
  cargarBandejas,
  ErrorMiComercio,
  INTRO_MI_COMERCIO,
  mensajeErrorMiComercio,
  TEXTO_BOTON_REINTENTAR,
  TEXTO_CARGANDO,
  TEXTO_RECORTE,
  TEXTO_SIN_COMERCIOS,
  TEXTO_SIN_MENSAJES,
  TEXTO_SIN_SESION_BANDEJA,
  textoEstadoTitularidad,
  TITULO_MI_COMERCIO,
  type BandejaComercio,
} from '../lib/miComercio';
import {
  guardarPreferenciaWhatsApp,
  hidratarHilosDesdeBandejas,
  leerPreferenciaWhatsApp,
  listarHilosPorComercio,
  type MarketplaceThread,
} from '../lib/marketplaceChatStore';

type Estado =
  | { tipo: 'sin_sesion' }
  | { tipo: 'cargando' }
  | { tipo: 'ok'; bandejas: BandejaComercio[] }
  | { tipo: 'error'; texto: string };

function leerToken(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_TOKEN_SESION);
  } catch {
    return null;
  }
}

export function MiComercioPanel() {
  const [estado, setEstado] = useState<Estado>(() =>
    leerToken() === null ? { tipo: 'sin_sesion' } : { tipo: 'cargando' }
  );
  const [ingresando, setIngresando] = useState(false);
  const [hilos, setHilos] = useState<MarketplaceThread[]>([]);
  const [waConsentMap, setWaConsentMap] = useState<Record<string, boolean>>({});
  const [waPhoneMap, setWaPhoneMap] = useState<Record<string, string>>({});
  const [waFeedback, setWaFeedback] = useState<Record<string, string>>({});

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
      const mergedThreads = hidratarHilosDesdeBandejas(bandejas);
      setHilos(mergedThreads);

      const nextConsent: Record<string, boolean> = {};
      const nextPhone: Record<string, string> = {};
      for (const b of bandejas) {
        const pref = leerPreferenciaWhatsApp(b.comercioId);
        nextConsent[b.comercioId] = Boolean(pref?.whatsappConsentido);
        nextPhone[b.comercioId] = pref?.whatsappNumeroPublico ?? '';
      }
      setWaConsentMap(nextConsent);
      setWaPhoneMap(nextPhone);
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

  const handleSaveWhatsApp = (e: FormEvent, comercioId: string) => {
    e.preventDefault();
    const res = guardarPreferenciaWhatsApp({
      comercioId,
      whatsappConsentido: Boolean(waConsentMap[comercioId]),
      whatsappRaw: waPhoneMap[comercioId] ?? '',
    });
    setWaFeedback((prev) => ({ ...prev, [comercioId]: res.mensaje }));
    if (res.ok) {
      window.dispatchEvent(new Event('delocalsoy:marketplace-updated'));
    }
  };

  return (
    <section className="vitrina-comercios" aria-labelledby="mi-comercio-titulo">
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
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', textDecoration: 'none' }}
        >
          <Package size={15} aria-hidden="true" />
          <span>Gestionar productos ofrecidos</span>
        </a>
      </div>

      <p className="vitrina-comercios__nota">{INTRO_MI_COMERCIO}</p>
      <p className="vitrina-comercios__nota">
        Canal directo ida y vuelta: podés responder consultas de vecinos dentro de cada hilo y elegir
        si querés mostrar un botón de WhatsApp comercial.
      </p>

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

      {estado.tipo === 'ok' && estado.bandejas.length === 0 && (
        <p className="vitrina-comercios__nota">{TEXTO_SIN_COMERCIOS}</p>
      )}

      {estado.tipo === 'ok' &&
        estado.bandejas.map((b) => {
          const threadsComercio = hilos.filter((t) => t.comercioId === b.comercioId);
          const displayThreads =
            threadsComercio.length > 0 ? threadsComercio : listarHilosPorComercio(b.comercioId);
          const consentChecked = Boolean(waConsentMap[b.comercioId]);

          return (
            <article
              key={b.comercioId}
              aria-labelledby={'mi-comercio-' + b.comercioId}
              style={{
                marginTop: '1rem',
                padding: '0.875rem',
                borderRadius: '0.5rem',
                border: '1px solid var(--color-border-default)',
                background: 'var(--color-bg-surface)',
              }}
            >
              <h4 id={'mi-comercio-' + b.comercioId} style={{ margin: '0 0 0.25rem' }}>
                {b.titulo}
              </h4>
              <p className="vitrina-comercios__nota">
                {textoEstadoTitularidad(b.titularidadEstado)}
              </p>

              {/* Configuración opt-in de WhatsApp comercial */}
              <form
                onSubmit={(e) => handleSaveWhatsApp(e, b.comercioId)}
                style={{
                  margin: '0.75rem 0',
                  padding: '0.75rem',
                  borderRadius: '0.5rem',
                  border: '1px solid var(--color-border-default)',
                  background: 'var(--color-bg-inset)',
                  display: 'grid',
                  gap: '0.5rem',
                }}
              >
                <label
                  htmlFor={'wa-optin-' + b.comercioId}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}
                >
                  <input
                    id={'wa-optin-' + b.comercioId}
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) =>
                      setWaConsentMap((prev) => ({
                        ...prev,
                        [b.comercioId]: e.target.checked,
                      }))
                    }
                    style={{ width: '20px', height: '20px', flexShrink: 0 }}
                  />
                  <span>
                    Autorizo publicar un enlace directo de WhatsApp comercial en la ficha verificada
                    (además del chat interno).
                  </span>
                </label>

                {consentChecked && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                    <label
                      htmlFor={'wa-tel-' + b.comercioId}
                      className="vitrina-comercios__solo-lectores"
                    >
                      Número de WhatsApp comercial
                    </label>
                    <PhoneCall size={15} aria-hidden="true" />
                    <input
                      id={'wa-tel-' + b.comercioId}
                      type="tel"
                      value={waPhoneMap[b.comercioId] ?? ''}
                      onChange={(e) =>
                        setWaPhoneMap((prev) => ({
                          ...prev,
                          [b.comercioId]: e.target.value,
                        }))
                      }
                      placeholder="264 4123456"
                      style={{
                        minHeight: '44px',
                        padding: '0.5rem 0.75rem',
                        fontSize: '0.875rem',
                        borderRadius: '6px',
                        border: '1px solid var(--color-border-strong)',
                        background: 'var(--color-bg-surface)',
                        color: 'var(--color-text-primary)',
                      }}
                      required
                    />
                  </div>
                )}

                <div>
                  <button type="submit" className="vitrina-comercios__boton">
                    Guardar preferencia de WhatsApp
                  </button>
                </div>

                {waFeedback[b.comercioId] && (
                  <p role="status" className="vitrina-comercios__nota">
                    {waFeedback[b.comercioId]}
                  </p>
                )}
              </form>

              {displayThreads.length === 0 ? (
                <p className="vitrina-comercios__nota">{TEXTO_SIN_MENSAJES}</p>
              ) : (
                displayThreads.map((thr) => (
                  <MarketplaceChatThreadBox
                    key={thr.id}
                    thread={thr}
                    viewerRole="comercio"
                    onThreadUpdated={(updated) =>
                      setHilos((prev) => [updated, ...prev.filter((x) => x.id !== updated.id)])
                    }
                  />
                ))
              )}

              {b.recortada && <p className="vitrina-comercios__nota">{TEXTO_RECORTE}</p>}
            </article>
          );
        })}
    </section>
  );
}

export default MiComercioPanel;
