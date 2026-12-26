/**
 * DELocalSoy.AR — Contexto de sesion de plataforma para los artefactos A1–A4
 * (ART-R0, #269, epica #268). Adaptador delgado sobre lib/sesion.ts: los
 * paneles R1+ consumen useSesion(). Montaje: App.tsx, por encima de los destinos
 * #reportar/#preguntar/#mas (revisión 18-dic-2026, hallazgo 1) — antes vivía
 * dentro de ArtefactosRoot (ART-R5). Este archivo NO se toca desde main.tsx.
 *
 * Decision DH 2026-10-29: login JWT real + degradacion honesta a synthetic.
 * ADR-040 (FE-DEUDA-01, #292): selector canonico unico VITE_MOCK_API ('1'
 * activa synthetic; default JWT).
 */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  crearSesion,
  SesionError,
  type EstadoSesion,
  type ModoSesion,
  type Sesion,
  type SegundoPasoIngreso,
  type UsuarioSesion,
} from '../../lib/sesion';
import { SALIO_DE_LA_CUENTA } from '../../lib/lugarGuardado';
import { recuperarSesion } from '../../lib/renovarSesion';
import { pideCodigo } from '../../lib/ingresoCuenta';

const transporteNavegador = (
  ruta: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string }
) => fetch(ruta, init);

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
  // ADR-040 (FE-DEUDA-01, #292): selector canonico unico — VITE_MOCK_API === '1'
  // activa la degradacion honesta a synthetic; por defecto, login JWT real.
  // Mantiene la semantica de lib/dataSource.ts (createDataSource): un solo
  // selector para toda la app.
  const mockApi: unknown = import.meta.env.VITE_MOCK_API;
  return mockApi === '1' ? 'synthetic' : 'jwt';
}

export interface ValorSesion {
  modo: ModoSesion;
  estado: EstadoSesion;
  cargando: boolean;
  error: string | null;
  aviso: string | null;
  /** La contraseña está bien y falta el código del segundo paso. */
  faltaCodigo: boolean;
  iniciar(email: string, password: string, segundoPaso?: SegundoPasoIngreso): Promise<void>;
  registrar(email: string, password: string, displayName?: string): Promise<void>;
  /** El ingreso ya salió bien: la sesión queda abierta aunque después falle `refrescar`. */
  abrir(usuario: UsuarioSesion): void;
  cerrar(): void;
  refrescar(): Promise<void>;
}

const SesionContexto = createContext<ValorSesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  const sesion = useMemo<Sesion>(
    () =>
      crearSesion({
        transporte: transporteNavegador,
        almacen: almacenNavegador,
        modo: modoDesdeOrigen(),
      }),
    []
  );

  const [estado, setEstado] = useState<EstadoSesion>({ tipo: 'sin_sesion' });
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [faltaCodigo, setFaltaCodigo] = useState(false);

  const refrescar = useCallback(async () => {
    setCargando(true);
    try {
      await recuperarSesion();
      setEstado(await sesion.quienSoy());
    } finally {
      setCargando(false);
    }
  }, [sesion]);

  const iniciar = useCallback(
    async (email: string, password: string, segundoPaso?: SegundoPasoIngreso) => {
      setCargando(true);
      setError(null);
      setAviso(null);
      try {
        const usuario: UsuarioSesion = await sesion.iniciar(email, password, segundoPaso);
        setEstado({ tipo: 'sesion', usuario });
        setFaltaCodigo(false);
      } catch (e) {
        const mensaje: string =
          e instanceof SesionError ? e.message : 'fallo al iniciar sesion';
        setFaltaCodigo(e instanceof SesionError && pideCodigo(e.codigo));
        setError(mensaje);
        setEstado({ tipo: 'sin_sesion' });
      } finally {
        setCargando(false);
      }
    },
    [sesion]
  );

  const registrar = useCallback(
    async (email: string, password: string, displayName?: string) => {
      setCargando(true);
      setError(null);
      setAviso(null);
      try {
        // El register del API no devuelve token (CORE-004 R3): tras crear
        // la cuenta hay que iniciar sesion — aviso honesto, sin sesion falsa.
        await sesion.registrar(email, password, displayName);
        setEstado({ tipo: 'sin_sesion' });
        setAviso('cuenta creada; inicia sesion para escribir como ciudadano');
      } catch (e) {
        const mensaje: string =
          e instanceof SesionError ? e.message : 'fallo al registrar';
        setError(mensaje);
      } finally {
        setCargando(false);
      }
    },
    [sesion]
  );

  const abrir = useCallback((usuario: UsuarioSesion) => setEstado({ tipo: 'sesion', usuario }), []);

  const cerrar = useCallback(() => {
    sesion.cerrarSesion();
    const zona = estado.tipo === 'sesion' ? (estado.usuario.residencia_subnodo_key ?? null) : null;
    window.dispatchEvent(new CustomEvent(SALIO_DE_LA_CUENTA, { detail: zona }));
    setEstado({ tipo: 'sin_sesion' });
    setAviso(null);
    setError(null);
  }, [sesion, estado]);

  const valor = useMemo<ValorSesion>(
    () => ({ modo: sesion.modo, estado, cargando, error, aviso, faltaCodigo, iniciar, registrar, abrir, cerrar, refrescar }),
    [sesion, estado, cargando, error, aviso, faltaCodigo, iniciar, registrar, abrir, cerrar, refrescar]
  );

  return <SesionContexto.Provider value={valor}>{children}</SesionContexto.Provider>;
}

export function useSesion(): ValorSesion {
  const valor = useContext(SesionContexto);
  if (valor === null) {
    throw new Error('useSesion requiere <SesionProvider> (montaje en App.tsx sobre los destinos)');
  }
  return valor;
}
