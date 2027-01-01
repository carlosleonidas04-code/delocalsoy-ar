/**
 * DELocalSoy.AR — Ingreso transversal (F1 de la especificación de pantallas
 * faltantes). Un solo formulario «Entrar / Crear cuenta / Entrar como
 * visitante» que se abre desde cualquier aviso «necesitás ingresar» y vuelve
 * a la pantalla de origen sin perder lo escrito (el componente de origen
 * conserva su estado).
 *
 * Sesión: se monta FUERA de SesionProvider (como ComercioRelayForm y
 * ConsultaAsistente), por eso NO usa useSesion(): crea su propia sesión sobre
 * lib/sesion (el token queda en CLAVE_TOKEN_SESION y el origen lo lee).
 * Reglas: ver lib/ingresoCuenta.ts (ADR-027, OP-R2, R5, OP-R1).
 * No toca App.tsx ni el alta con residencia de Reportar (CrearCuentaVecino).
 *
 * Modo visitante (S3/D4 ratificado por la DH 14/12: el visitante SÍ puede
 * escribir al comercio y dejar consultas): cuenta ligera AR1 con alias
 * público y subnodo de tránsito DECLARADO contra el vocabulario de 19 nodos
 * (GET /api/nodos/:key/subnodos, mostrado POR NOMBRE, jamás por clave) y
 * consentimiento granular exigido ANTES de llamar a la API (ADR-027).
 */
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { crearSesion, SesionError, type SegundoPasoIngreso } from '../lib/sesion';
import {
  AVISO_SUBNODOS,
  ETIQUETA_ALIAS,
  ETIQUETA_NODO_TRANSITO,
  ETIQUETA_SUBNODO_TRANSITO,
  errorDeIngreso,
  esDeRepuesto,
  pideCodigo,
  TEXTO_BOTON_VOLVER,
  TEXTO_CONSENTIMIENTO,
  TEXTO_CONSENTIMIENTO_VISITANTE,
  TEXTO_NOTA_ALIAS,
  TEXTO_NOTA_CLAVE,
  TEXTO_NOTA_CORREO,
  TEXTO_NOTA_TRANSITO,
  TEXTO_NOTA_VISITANTE,
  TITULO_INGRESO,
  validarIngreso,
  type ErrorDeIngreso,
  type ModoIngreso,
} from '../lib/ingresoCuenta';
import { NODOS_NAV_ITEMS } from '../lib/departamentosNav';
import { CampoClave } from './ingreso/CampoClave';
import { EntrarConCodigo, EntroConRepuesto } from './ingreso/EntrarConCodigo';
import { clientePorCorreo } from '../lib/porCorreo';
import { OlvideMiClave } from './ingreso/OlvideMiClave';
import { QueGuardamos } from './ingreso/QueGuardamos';

const almacenNavegador = {
  getItem: (clave: string) => window.localStorage.getItem(clave),
  setItem: (clave: string, valor: string) => {
    window.localStorage.setItem(clave, valor);
  },
  removeItem: (clave: string) => {
    window.localStorage.removeItem(clave);
  },
};

export interface PropsIngresarCuenta {
  /** Sesión iniciada: el origen vuelve a leer el token. */
  onListo: () => void;
  /** Volver sin ingresar. */
  onCancelar: () => void;
  /** Para qué se pide ingresar, en palabras de vecino (opcional). */
  motivo?: string;
  /** Se abrió al tocar algo que ya no está: el foco pasa al título. */
  tomaElFoco?: boolean;
  /** Nivel del título: 2 si va directo debajo del de la pantalla. */
  nivel?: 2 | 3;
  /** Se abre solo para entrar como visitante: las otras dos puertas las atiende quien la abrió. */
  onOtraPuerta?: (modo: 'entrar' | 'crear') => void;
}

/** Lugar público del vocabulario (por nombre, jamás por clave — OP-R1). */
interface SubnodoOpcion {
  key: string;
  label: string;
  type: string;
}

export function IngresarCuenta({ onListo, onCancelar, motivo, tomaElFoco = false, onOtraPuerta, nivel = 3 }: PropsIngresarCuenta) {
  const sesion = useMemo(
    () =>
      crearSesion({
        transporte: (ruta, init) => fetch(ruta, init),
        almacen: almacenNavegador,
        modo: import.meta.env.VITE_MOCK_API === '1' ? 'synthetic' : 'jwt',
      }),
    []
  );
  const Titulo = nivel === 2 ? 'h2' : 'h3';
  const [modo, setModo] = useState<ModoIngreso>(onOtraPuerta ? 'visitante' : 'entrar');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [consentimiento, setConsentimiento] = useState(false); // ADR-027: jamás pre-marcado
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<ErrorDeIngreso | null>(null);
  const [repuestosQuedan, setRepuestosQuedan] = useState<number | null>(null);
  const [segundoPaso, setSegundoPaso] = useState<SegundoPasoIngreso | null>(null);
  // Modo visitante (AR1): alias público + tránsito DECLARADO (no geolocalizado).
  const [alias, setAlias] = useState('');
  const [nodoTransito, setNodoTransito] = useState('');
  const [subnodos, setSubnodos] = useState<SubnodoOpcion[] | null>(null);
  const [cargandoSubnodos, setCargandoSubnodos] = useState(false);
  const [subnodoTransito, setSubnodoTransito] = useState('');

  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (tomaElFoco) titulo.current?.focus();
  }, [tomaElFoco]);

  const cambiarModo = (m: ModoIngreso) => {
    if (onOtraPuerta && m !== 'visitante') {
      onOtraPuerta(m);
      return;
    }
    setModo(m);
    setError(null);
    setSegundoPaso(null);
  };

  // Vocabulario de 19 nodos: los lugares de tránsito se eligen POR NOMBRE
  // desde la API pública; el visitante lo DECLARA (Ley 25.326 / ADR-027).
  useEffect(() => {
    if (modo !== 'visitante' || nodoTransito === '') {
      setSubnodos(null);
      setSubnodoTransito('');
      return;
    }
    let vigente = true;
    setCargandoSubnodos(true);
    fetch('/api/nodos/' + encodeURIComponent(nodoTransito) + '/subnodos')
      .then((res) => res.json())
      .then((cuerpo: unknown) => {
        if (!vigente) return;
        const data = (cuerpo as { success?: boolean; data?: unknown }).data;
        setSubnodos(Array.isArray(data) ? (data as SubnodoOpcion[]) : []);
        setSubnodoTransito('');
      })
      .catch(() => {
        if (vigente) setSubnodos([]);
      })
      .finally(() => {
        if (vigente) setCargandoSubnodos(false);
      });
    return () => {
      vigente = false;
    };
  }, [modo, nodoTransito]);

  const enviar = async () => {
    const invalido = validarIngreso({ modo, correo, clave, consentimiento, alias, subnodoTransito });
    if (invalido !== null) {
      setError({ texto: invalido });
      return;
    }
    setError(null);
    setCargando(true);
    try {
      if (modo === 'visitante') {
        // AR1: alta de la cuenta ligera y sesión inmediata con lo escrito.
        await sesion.registrarVisitante(correo.trim(), clave, alias.trim(), subnodoTransito, consentimiento);
        await sesion.iniciar(correo.trim(), clave);
      } else {
        if (modo === 'crear') await sesion.registrar(correo.trim(), clave);
        const { repuestos_quedan } = await sesion.iniciar(correo.trim(), clave, segundoPaso ?? undefined);
        if (repuestos_quedan !== undefined) {
          setRepuestosQuedan(repuestos_quedan);
          return;
        }
      }
      onListo();
    } catch (err) {
      setError(errorDeIngreso(err, modo, segundoPaso !== null, esDeRepuesto(segundoPaso?.codigo)));
      if (err instanceof SesionError && err.codigo === 'email_existente') setModo('entrar');
      if (err instanceof SesionError && pideCodigo(err.codigo)) {
        setSegundoPaso({ codigo: '', recordar: segundoPaso?.recordar ?? false });
      }
    } finally {
      setCargando(false);
    }
  };

  if (repuestosQuedan !== null) return <EntroConRepuesto quedan={repuestosQuedan} onSeguir={onListo} nivel={nivel} />;
  if (segundoPaso !== null) {
    return (
      <EntrarConCodigo
        id="ingreso-codigo"
        valor={segundoPaso}
        onCambio={setSegundoPaso}
        onEntrar={() => void enviar()}
        pedirAyuda={() => clientePorCorreo.sinSegundoPaso(correo, clave)}
        onVolver={() => cambiarModo('entrar')}
        cargando={cargando}
        error={error}
        nivel={nivel}
      />
    );
  }

  return (
    <div className="crear-cuenta-vecino" role="group" aria-labelledby="ingreso-titulo">
      <Titulo id="ingreso-titulo" ref={titulo} tabIndex={-1}>{TITULO_INGRESO[modo]}</Titulo>
      {motivo && <p className="crear-cuenta-vecino__nota">{motivo}</p>}
      <div className="crear-cuenta-vecino__modos">
        <button type="button" aria-pressed={modo === 'entrar'} onClick={() => cambiarModo('entrar')}>
          Ya tengo cuenta
        </button>
        <button type="button" aria-pressed={modo === 'crear'} onClick={() => cambiarModo('crear')}>
          Quiero crearla
        </button>
        <button type="button" aria-pressed={modo === 'visitante'} onClick={() => cambiarModo('visitante')}>
          Entrar como visitante
        </button>
      </div>
      <form
        noValidate
        onSubmit={(ev: FormEvent) => {
          ev.preventDefault();
          void enviar();
        }}
      >
        {modo === 'visitante' && (
          <>
            <label htmlFor="ingreso-alias">{ETIQUETA_ALIAS}</label>
            <input
              id="ingreso-alias"
              type="text"
              autoComplete="nickname"
              aria-describedby="ingreso-alias-nota"
              value={alias}
              onChange={(ev) => setAlias(ev.target.value)}
            />
            <p id="ingreso-alias-nota" className="crear-cuenta-vecino__nota">{TEXTO_NOTA_ALIAS}</p>
          </>
        )}
        <label htmlFor="ingreso-correo">Tu correo</label>
        <input
          id="ingreso-correo"
          type="email"
          autoComplete="email"
          value={correo}
          onChange={(ev) => setCorreo(ev.target.value)}
        />
        <CampoClave
          id="ingreso-clave"
          etiqueta={modo === 'entrar' ? 'Tu contraseña' : 'Elegí una contraseña'}
          valor={clave}
          onCambio={setClave}
          nueva={modo !== 'entrar'}
          nota={modo === 'entrar' ? undefined : TEXTO_NOTA_CLAVE}
        />
        {modo === 'entrar' && <OlvideMiClave aparte />}
        {modo === 'visitante' && (
          <>
            <label htmlFor="ingreso-nodo-transito">{ETIQUETA_NODO_TRANSITO}</label>
            <select
              id="ingreso-nodo-transito"
              value={nodoTransito}
              onChange={(ev) => setNodoTransito(ev.target.value)}
            >
              <option value="">Elegí un departamento</option>
              {NODOS_NAV_ITEMS.map((n) => (
                <option key={n.id} value={n.slug}>
                  {n.label}
                </option>
              ))}
            </select>
            <label htmlFor="ingreso-subnodo-transito">{ETIQUETA_SUBNODO_TRANSITO}</label>
            <select
              id="ingreso-subnodo-transito"
              value={subnodoTransito}
              onChange={(ev) => setSubnodoTransito(ev.target.value)}
              disabled={nodoTransito === '' || cargandoSubnodos}
              aria-describedby="ingreso-transito-nota"
            >
              <option value="">
                {cargandoSubnodos
                  ? 'Un momento…'
                  : subnodos === null
                    ? AVISO_SUBNODOS
                    : subnodos.length === 0
                      ? 'No pudimos cargar los lugares: elegí el departamento otra vez'
                      : 'Elegí un lugar'}
              </option>
              {(subnodos ?? []).map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
            <p id="ingreso-transito-nota" className="crear-cuenta-vecino__nota">{TEXTO_NOTA_TRANSITO}</p>
          </>
        )}
        {modo !== 'entrar' && <QueGuardamos visitante={modo === 'visitante'} />}
        {(modo === 'crear' || modo === 'visitante') && (
          <label className="crear-cuenta-vecino__consentimiento" htmlFor="ingreso-consentimiento">
            <input
              id="ingreso-consentimiento"
              type="checkbox"
              checked={consentimiento}
              onChange={(ev) => setConsentimiento(ev.target.checked)}
            />
            {modo === 'visitante' ? TEXTO_CONSENTIMIENTO_VISITANTE : TEXTO_CONSENTIMIENTO}
          </label>
        )}
        {error && <p role="alert">{error.texto}</p>}
        <button
          type="submit"
          className="crear-cuenta-vecino__boton crear-cuenta-vecino__boton--primario"
          disabled={cargando}
        >
          {cargando
            ? 'Un momento…'
            : modo === 'crear'
              ? 'Crear cuenta y continuar'
              : modo === 'visitante'
                ? 'Entrar como visitante y continuar'
                : 'Entrar y continuar'}
        </button>
      </form>
      <p className="crear-cuenta-vecino__nota">
        {modo === 'visitante' ? TEXTO_NOTA_VISITANTE : TEXTO_NOTA_CORREO}
      </p>
      <button type="button" className="crear-cuenta-vecino__boton" onClick={onCancelar} disabled={cargando}>
        {TEXTO_BOTON_VOLVER}
      </button>
    </div>
  );
}

export default IngresarCuenta;
