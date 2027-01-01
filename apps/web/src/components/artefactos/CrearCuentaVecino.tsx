/**
 * DELocalSoy.AR — Pantalla «Crear cuenta» del recorrido vecino (P0, épica
 * OPERATIVA #724; especificación ratificada por la DH 2026-12-08).
 *
 * UNA pantalla que encadena las tres llamadas del alta: registrar →
 * iniciar sesión → declarar residencia. Reemplaza el alta repartida entre
 * la barra de sesión de Más y el panel de la cuenta, con subnodos por clave técnica.
 *
 * Reglas vivas que NO se tocan:
 * - ADR-027 / Ley 25.326: el consentimiento se exige ANTES de llamar a la
 *   API (patrón registrarVisitante), con checkbox JAMÁS pre-marcado
 *   (decisión DH 2026-12-08: el alta ciudadana ahora lo pide).
 * - Errores sin eco del valor ingresado (patrón OP-R2): los mensajes son
 *   genéricos y jamás repiten el correo ni la contraseña. Son los mismos de
 *   «Ingresar» (lib/ingresoCuenta.ts, WP-0.10): una sola redacción.
 * - 409 (email_existente) → «Ya tengo cuenta»: cambia a iniciar sesión
 *   conservando lo ya escrito.
 * - Los subnodos se cargan al elegir nodo y se muestran POR NOMBRE
 *   (label), jamás por clave.
 * - R5/R15: nada simulado; cada error visible con su reintento.
 *
 * Este archivo NO toca App.tsx (lo montan ReportarDestino y Mi cuenta), lib/sesion.ts ni lib/miCuenta.ts: solo los compone.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSesion } from './SesionProvider';
import {
  crearSesion,
  SesionError,
  CLAVE_TOKEN_SESION,
  type ModoSesion,
  type SegundoPasoIngreso,
} from '../../lib/sesion';
import {
  crearClienteMiCuenta,
  ETIQUETAS_NODO_CUENTA as ETIQUETAS_NODO,
  faltaDecirDondeVive,
  NODOS,
  type NodoCuenta,
  type SubnodoPublico,
} from '../../lib/miCuenta';
import {
  errorDeIngreso,
  esDeRepuesto,
  pideCodigo,
  TEXTO_NOTA_CLAVE,
  TEXTO_NOTA_CORREO,
  validarIngreso,
  type ErrorDeIngreso,
} from '../../lib/ingresoCuenta';
import { ConfirmarCorreo, faltaConfirmar } from '../cuenta/ConfirmarCorreo';
import { CampoClave } from '../ingreso/CampoClave';
import { EntrarConCodigo, EntroConRepuesto } from '../ingreso/EntrarConCodigo';
import { clientePorCorreo } from '../../lib/porCorreo';
import { OlvideMiClave } from '../ingreso/OlvideMiClave';
import { QueGuardamos } from '../ingreso/QueGuardamos';

const almacenNavegador = {
  getItem: (clave: string) => window.localStorage.getItem(clave),
  setItem: (clave: string, valor: string) => {
    window.localStorage.setItem(clave, valor);
  },
  removeItem: (clave: string) => {
    window.localStorage.removeItem(clave);
  },
};

function modoDesdeOrigen(): ModoSesion {
  // ADR-040: selector canónico único — VITE_MOCK_API === '1' activa la
  // degradación honesta a synthetic; por defecto, JWT real.
  const mockApi: unknown = import.meta.env.VITE_MOCK_API;
  return mockApi === '1' ? 'synthetic' : 'jwt';
}

function mensajeDe(e: unknown, porDefecto: string): string {
  return e instanceof Error ? e.message : porDefecto;
}

export interface PropsCrearCuentaVecino {
  /** «Quiero crearla» por defecto; «Ya tengo cuenta» si la sesión venció. */
  modoInicial?: Modo;
  /** Departamento que se ofrece primero en «¿Dónde vivís?»: el del reporte. */
  nodoInicial?: string;
  /** La cuenta quedó lista (sesión iniciada; residencia opcional). */
  onCuentaLista: () => void;
  /** Volver al reporte sin perder el borrador; sin esto (en Mi cuenta) no hay a dónde volver. */
  onCancelar?: () => void;
  /** Ofrece la tercera puerta, «Entrar como visitante» (Mi cuenta). */
  onVisitante?: () => void;
  /** Nivel del título: 2 si va directo debajo del de la pantalla. */
  nivel?: 2 | 3;
}

type Etapa = 'datos' | 'residencia';
type Modo = 'alta' | 'entrar';

export function CrearCuentaVecino({ modoInicial = 'alta', nodoInicial, onCuentaLista, onCancelar, onVisitante, nivel = 3 }: PropsCrearCuentaVecino) {
  const { estado, abrir, refrescar } = useSesion();
  const Titulo = nivel === 2 ? 'h2' : 'h3';

  const sesion = useMemo(
    () =>
      crearSesion({
        transporte: (ruta, init) => fetch(ruta, init),
        almacen: almacenNavegador,
        modo: modoDesdeOrigen(),
      }),
    []
  );
  const cliente = useMemo(
    () =>
      crearClienteMiCuenta({
        transporte: (ruta, init) => fetch(ruta, init),
        token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
      }),
    []
  );

  const [modo, setModo] = useState<Modo>(modoInicial);
  const [etapa, setEtapa] = useState<Etapa>('datos');
  const [recienCreada, setRecienCreada] = useState(false);
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [nombreParaMostrar, setNombreParaMostrar] = useState('');
  const [nodoKey, setNodoKey] = useState<NodoCuenta>(
    () => NODOS.find((n) => n === nodoInicial) ?? 'capital'
  );
  const [consentimiento, setConsentimiento] = useState(false); // ADR-027: jamás pre-marcado
  const [subnodos, setSubnodos] = useState<SubnodoPublico[] | null>(null);
  const [subnodoKey, setSubnodoKey] = useState('');
  const [cargando, setCargando] = useState(false);
  const [cargandoSubnodos, setCargandoSubnodos] = useState(false);
  const [error, setError] = useState<ErrorDeIngreso | null>(null);
  const [entroConRepuesto, setEntroConRepuesto] = useState<{ quedan: number; seguir: () => void } | null>(null);
  const [segundoPaso, setSegundoPaso] = useState<SegundoPasoIngreso | null>(null);
  const [errorSubnodos, setErrorSubnodos] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  const cargarSubnodos = useCallback(
    async (nodo: NodoCuenta) => {
      setCargandoSubnodos(true);
      setErrorSubnodos(null);
      try {
        const lista = await cliente.subnodos(nodo);
        setSubnodos(lista);
        setSubnodoKey('');
      } catch (err) {
        setSubnodos(null);
        setErrorSubnodos(mensajeDe(err, 'No pudimos cargar las zonas del departamento.'));
      } finally {
        setCargandoSubnodos(false);
      }
    },
    [cliente]
  );

  useEffect(() => {
    if (etapa === 'residencia') titulo.current?.focus();
  }, [etapa]);
  useEffect(() => {
    if (etapa === 'residencia') void cargarSubnodos(nodoKey);
  }, [etapa, nodoKey, cargarSubnodos]);

  const crearCuenta = useCallback(async () => {
    setAviso(null);
    const invalido = validarIngreso({ modo: 'crear', correo, clave, consentimiento });
    setError(invalido === null ? null : { texto: invalido });
    if (invalido !== null) return;
    setCargando(true);
    try {
      try {
        await sesion.registrar(
          correo.trim(),
          clave,
          nombreParaMostrar.trim() === '' ? undefined : nombreParaMostrar.trim()
        );
      } catch (e) {
        if (e instanceof SesionError && e.codigo === 'email_existente') {
          setModo('entrar');
          setAviso('Ya existe una cuenta con ese correo. Si es tuya, entrá con tu contraseña.');
          return;
        }
        throw e;
      }
      abrir(await sesion.iniciar(correo.trim(), clave));
      // La cuenta ya está creada: si falla el repaso de la sesión, no se dice lo contrario.
      await refrescar().catch(() => undefined);
      setRecienCreada(true);
      setEtapa('residencia');
      setAviso('Listo: tu cuenta está creada.');
    } catch (e) {
      setError(errorDeIngreso(e, 'crear', false));
    } finally {
      setCargando(false);
    }
  }, [consentimiento, correo, clave, nombreParaMostrar, sesion, abrir, refrescar]);

  const entrar = useCallback(async () => {
    setAviso(null);
    const invalido = validarIngreso({ modo: 'entrar', correo, clave, consentimiento: false });
    setError(invalido === null ? null : { texto: invalido });
    if (invalido !== null) return;
    setCargando(true);
    try {
      const entro = await sesion.iniciar(correo.trim(), clave, segundoPaso ?? undefined);
      abrir(entro);
      // Ya entró: una falla desde acá no es del ingreso, y sin saber si dijo dónde vive no se le pregunta.
      const quien = await sesion.quienSoy().catch(() => null);
      await refrescar().catch(() => undefined);
      const yaEsta = quien === null || (quien.tipo === 'sesion' && !faltaDecirDondeVive(quien.usuario));
      const seguir = () => {
        setSegundoPaso(null);
        setEntroConRepuesto(null);
        if (yaEsta) {
          onCuentaLista();
          return;
        }
        setEtapa('residencia');
        setAviso('Listo: ya ingresaste con tu cuenta.');
      };
      if (entro.repuestos_quedan !== undefined) setEntroConRepuesto({ quedan: entro.repuestos_quedan, seguir });
      else seguir();
    } catch (e) {
      setError(errorDeIngreso(e, 'entrar', segundoPaso !== null, esDeRepuesto(segundoPaso?.codigo)));
      if (e instanceof SesionError && pideCodigo(e.codigo)) {
        setSegundoPaso((antes) => ({ codigo: '', recordar: antes?.recordar ?? false }));
      }
    } finally {
      setCargando(false);
    }
  }, [correo, clave, segundoPaso, sesion, abrir, refrescar, onCuentaLista]);

  const declarar = useCallback(async () => {
    setError(null);
    if (subnodoKey === '') {
      setError({ texto: 'Elegí la zona donde vivís para terminar.' });
      return;
    }
    setCargando(true);
    try {
      await cliente.declararResidencia(subnodoKey);
      await refrescar().catch(() => undefined);
      onCuentaLista();
    } catch (e) {
      setError({ texto: mensajeDe(e, 'No pudimos guardar tu zona. Probá de nuevo.') });
    } finally {
      setCargando(false);
    }
  }, [cliente, subnodoKey, refrescar, onCuentaLista]);

  if (entroConRepuesto !== null) {
    return <EntroConRepuesto quedan={entroConRepuesto.quedan} onSeguir={entroConRepuesto.seguir} nivel={nivel} />;
  }
  if (segundoPaso !== null) {
    return (
      <EntrarConCodigo
        id="crear-cuenta-codigo"
        valor={segundoPaso}
        onCambio={setSegundoPaso}
        onEntrar={() => void entrar()}
        pedirAyuda={() => clientePorCorreo.sinSegundoPaso(correo, clave)}
        onVolver={() => {
          setSegundoPaso(null);
          setError(null);
        }}
        cargando={cargando}
        error={error}
        nivel={nivel}
      />
    );
  }

  if (etapa === 'residencia') {
    return (
      <div className="crear-cuenta-vecino" role="group" aria-labelledby="crear-cuenta-titulo">
        <Titulo id="crear-cuenta-titulo" ref={titulo} tabIndex={-1}>
          ¿Dónde vivís?
        </Titulo>
        <p className="crear-cuenta-vecino__nota">
          Si declarás tu zona, te mostramos lo que pasa cerca. Nunca pedimos tu domicilio.
        </p>
        {aviso && (
          <p role="status" aria-live="polite" className="crear-cuenta-vecino__aviso">
            {aviso}
          </p>
        )}
        <label htmlFor="crear-cuenta-nodo">Tu departamento</label>
        <select
          id="crear-cuenta-nodo"
          value={nodoKey}
          onChange={(e) => setNodoKey(e.target.value as NodoCuenta)}
        >
          {NODOS.map((n) => (
            <option key={n} value={n}>
              {ETIQUETAS_NODO[n].replace(/^Nodo /, '')}
            </option>
          ))}
        </select>
        <label htmlFor="crear-cuenta-subnodo">Tu zona</label>
        {cargandoSubnodos && <p role="status" aria-live="polite">Cargando las zonas…</p>}
        {errorSubnodos && (
          <p role="alert" aria-live="polite">
            {errorSubnodos}{' '}
            <button
              type="button"
              className="crear-cuenta-vecino__boton"
              onClick={() => void cargarSubnodos(nodoKey)}
              disabled={cargandoSubnodos}
            >
              Reintentar
            </button>
          </p>
        )}
        {subnodos !== null && subnodos.length === 0 && (
          <p className="crear-cuenta-vecino__nota">Este departamento todavía no tiene zonas cargadas.</p>
        )}
        {subnodos !== null && subnodos.length > 0 && (
          <select id="crear-cuenta-subnodo" value={subnodoKey} onChange={(e) => setSubnodoKey(e.target.value)}>
            <option value="">Elegí tu zona</option>
            {subnodos.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        )}
        {error && <p role="alert">{error.texto}</p>}
        <button
          type="button"
          className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario"
          onClick={() => void declarar()}
          disabled={cargando || subnodoKey === ''}
        >
          {cargando ? 'Un momento…' : 'Terminar'}
        </button>
        <button type="button" className="crear-cuenta-vecino__boton" onClick={onCuentaLista} disabled={cargando}>
          Declarar después (podés hacerlo desde Mi cuenta)
        </button>
        {recienCreada && estado.tipo === 'sesion' && faltaConfirmar(estado.usuario) && <ConfirmarCorreo reciente nivel={nivel === 2 ? 3 : 4} />}
      </div>
    );
  }

  return (
    <div className="crear-cuenta-vecino" role="group" aria-labelledby="crear-cuenta-titulo">
      <Titulo id="crear-cuenta-titulo">{modo === 'alta' ? 'Crear tu cuenta' : 'Entrar con tu cuenta'}</Titulo>
      <div className="crear-cuenta-vecino__modos">
        <button
          type="button"
          aria-pressed={modo === 'alta'}
          onClick={() => {
            setModo('alta');
            setSegundoPaso(null);
            setError(null);
            setAviso(null);
          }}
        >
          Quiero crearla
        </button>
        <button
          type="button"
          aria-pressed={modo === 'entrar'}
          onClick={() => {
            setModo('entrar');
            setError(null);
            setAviso(null);
          }}
        >
          Ya tengo cuenta
        </button>
        {onVisitante && (
          <button type="button" onClick={onVisitante}>
            Entrar como visitante
          </button>
        )}
      </div>
      {aviso && (
        <p role="status" aria-live="polite" className="crear-cuenta-vecino__aviso">
          {aviso}
        </p>
      )}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void (modo === 'alta' ? crearCuenta() : entrar());
        }}
      >
        <label htmlFor="crear-cuenta-correo">Tu correo</label>
        <input
          id="crear-cuenta-correo"
          type="email"
          autoComplete="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
        <CampoClave
          id="crear-cuenta-clave"
          etiqueta={modo === 'alta' ? 'Elegí una contraseña' : 'Tu contraseña'}
          valor={clave}
          onCambio={setClave}
          nueva={modo === 'alta'}
          nota={modo === 'alta' ? TEXTO_NOTA_CLAVE : undefined}
        />
        {modo === 'entrar' && <OlvideMiClave aparte={onCancelar !== undefined} />}
        {modo === 'alta' && (
          <>
            <label htmlFor="crear-cuenta-nombre">Un nombre para mostrarte (opcional)</label>
            <input
              id="crear-cuenta-nombre"
              type="text"
              value={nombreParaMostrar}
              onChange={(e) => setNombreParaMostrar(e.target.value)}
            />
            <QueGuardamos />
            <label className="crear-cuenta-vecino__consentimiento" htmlFor="crear-cuenta-consentimiento">
              <input
                id="crear-cuenta-consentimiento"
                type="checkbox"
                checked={consentimiento}
                onChange={(e) => setConsentimiento(e.target.checked)}
              />
              Acepto que la plataforma guarde y use mi correo para gestionar mi cuenta y avisarme por mis reportes (ley de datos personales 25.326).
            </label>
          </>
        )}
        {error && <p role="alert">{error.texto}</p>}
        <button
          type="submit"
          className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario"
          disabled={cargando}
        >
          {cargando ? 'Un momento…' : modo === 'alta' ? 'Crear cuenta y continuar' : 'Entrar y continuar'}
        </button>
      </form>
      <p className="crear-cuenta-vecino__nota">
        {TEXTO_NOTA_CORREO}
      </p>
      {onCancelar && (
        <button type="button" className="crear-cuenta-vecino__boton" onClick={onCancelar} disabled={cargando}>
          Volver al reporte (no se pierde lo que escribiste)
        </button>
      )}
    </div>
  );
}

export default CrearCuentaVecino;
