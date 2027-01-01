/**
 * DELocalSoy.AR — Destino Reportar (REF-R8 #641, épica REF #633; P0 del
 * recorrido vecino, épica OPERATIVA #724, especificación ratificada por la
 * DH 2026-12-08): wizard de 3 pasos con las pantallas del vecino.
 *
 * REENCUADRE, no reinvención: la lógica vive en lib/artefactoA1.ts
 * (crearReporte → AltaReporte, corroborar ADR-039, RADIO_PRE_CHEQUEO_M =
 * 100, distanciaMetrosLatLon), la sesión en useSesion (ART-R0), el alta en
 * línea en CrearCuentaVecino (pantalla 4) y el estado/mis reportes en
 * MisReportesVecino (pantallas 5 y 6). Este archivo NO toca App.tsx (App
 * ya monta este componente en #reportar; regla M0 intacta), ni
 * lib/artefactoA1.ts ni ArtefactosRoot.
 *
 * P0 — qué cambia y qué no:
 * - Paso 1: primero el departamento (WP-0.8: el sitio arranca en Capital y
 *   un reporte hecho en Caucete quedaba guardado en Capital), después los
 *   chips del vocabulario de ese departamento (cliente.categorias, valor =
 *   code), con «Otro problema» al final (WP-0.9: reemplaza a «Otra» con
 *   texto libre, que la API rechazaba siempre); aviso anti-PII que coincide
 *   con la regla real del servidor (detectaPII: email, CUIT/CUIL, DNI,
 *   teléfono).
 * - Paso 2 (ficha §8.3, WP-0.13): «usar mi ubicación», tocar el mapa
 *   (MapaPunto: Argenmap, sin clave; se carga aparte) o escribir el punto a
 *   mano. El mapa solo completa el punto del formulario (ADR-037).
 * - Paso 3: sin sesión, CTA «Crear cuenta y enviar» que abre la pantalla 4
 *   conservando el borrador en estado local (sin persistir PII) y envía
 *   solo al terminar — se quita el callejón «iniciá sesión desde Mi
 *   cuenta (destino Más)». Parecidos con «Sí, me sumo» (corroborar,
 *   ADR-039) y «No, es otro». Si el envío falla, FallaEnPalabras dice qué
 *   pasó, qué quedó guardado y qué hacer (WP-0.10, ficha §2.2).
 * - Tras enviar (pantalla 5) y enlace «Mis reportes» (pantalla 6): ver
 *   MisReportesVecino y lib/estadosReporteVecino.
 *
 * Reglas vivas: R5 (errores visibles, jamás []) · R15 (nada simulado: el
 * flag fail-open del servidor NUNCA se lee como «sin duplicados»; sin
 * sesión el CTA declara el requisito, jamás lo finge) · ADR-036/Ley
 * 25.326 (sin PII: punto público, el email jamás; los textos de vecino
 * sin siglas de ingeniería — criterio OP-R1) · WCAG 2.2 AA (touch
 * 44 px, aria-live SC 4.1.3, texto mínimo 0.875 rem — regla REF-R4).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type FormEvent } from 'react';
import { REPORTES_EN_EL_MAPA } from '@delocalsoy/contracts';
import { SelectorLugar } from '../SelectorLugar';
import { useSesion } from './SesionProvider';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import { CrearCuentaVecino } from './CrearCuentaVecino';
import { CategoriaVoz, EstadoReporteVoz, MisReportesPanel, ReporteEstadoVista } from './MisReportesVecino';
import { FallaEnPalabras, textoGuardado } from '../FallaEnPalabras';
import { fechaReporte } from '../../lib/estadosReporteVecino';
import { DESCRIPCION_MAXIMA, faltaEnPaso1, fallaDeEnvio, type FallaEnvio } from './envioReporte';
import { textosDelPunto, type OrigenPunto } from './puntoReporte';
import type { PropsMapaPunto } from './MapaPunto';
import { ordenarCategorias } from '../../lib/categoriasReporte';
import { nombreDepartamento } from '../../lib/departamentos';
import { mismoLugar, tramosDe, type LugarElegido } from '../../lib/lugarElegido';
import { enSanJuan, leerPunto } from '../../lib/puntoMapa';
import {
  crearClienteA1,
  capacidadesA1,
  ErrorA1,
  ESTADOS_ABIERTOS_REPORTE,
  RADIO_PRE_CHEQUEO_M,
  distanciaMetrosLatLon,
  type AltaReporte,
  type CapacidadesA1,
  type CategoriaNodo,
  type DuplicadoSugerido,
  type ReporteMio,
  type ReportePublico,
  type TransicionReporte,
} from '../../lib/artefactoA1';

function mensajeDe(e: unknown, porDefecto: string): string {
  return e instanceof ErrorA1 ? e.message : e instanceof Error ? e.message : porDefecto;
}

/** El mapa se pide recién en este paso: la biblioteca no viaja en la primera
 * carga. Si no llega, el paso sigue con los otros dos caminos. */
function MapaDiferido(props: PropsMapaPunto) {
  const [Mapa, setMapa] = useState<ComponentType<PropsMapaPunto> | null>(null);
  const alCaer = useRef(props.alCaer);
  useEffect(() => {
    let vivo = true;
    import('./MapaPunto').then(
      (modulo) => vivo && setMapa(() => modulo.MapaPunto),
      () => vivo && alCaer.current()
    );
    return () => {
      vivo = false;
    };
  }, []);
  return Mapa === null ? (
    <p className="reportar-destino__espera-mapa" role="status">Cargando el mapa…</p>
  ) : (
    <Mapa {...props} />
  );
}

const QUE_HACER_DATO_PERSONAL =
  'Lo que escribiste parece tener un dato personal: un correo, un teléfono, un DNI o un CUIT. Sacalo y envialo de nuevo.';

/** La API no guarda un reporte con datos personales (Ley 25.326). Lo dice en
 * palabras, sin repetir lo escrito, y vuelve al paso donde se corrige. */
function AvisoDatoPersonal({ onVolverAEscribir }: { onVolverAEscribir: () => void }) {
  const primera = useRef<HTMLParagraphElement | null>(null);
  useEffect(() => {
    primera.current?.focus();
  }, []);
  return (
    <div role="alert" className="falla">
      <p className="falla__linea" tabIndex={-1} ref={primera}>Tu reporte no se envió.</p>
      <p className="falla__que-hacer">{QUE_HACER_DATO_PERSONAL}</p>
      <div className="falla__acciones">
        <button type="button" className="falla__boton" onClick={onVolverAEscribir}>
          Volver a escribir
        </button>
      </div>
    </div>
  );
}

/** Se cambió de lugar antes de leer que el envío falló: se dice en el paso 1,
 * donde queda la persona, para que no crea que el reporte salió. */
export function AvisoEnvioFallido({ falla }: { falla: FallaEnvio }) {
  const seCorto = falla.causa !== 'datoPersonal' && falla.guardado === 'seCortoAlEnviar';
  return (
    <div role="alert" className="falla">
      <p className="falla__linea">{seCorto ? 'Se cortó el envío de tu reporte.' : 'Tu reporte no se envió.'}</p>
      {seCorto && <p className="falla__guardado">{textoGuardado('seCortoAlEnviar', 'reporte')}</p>}
      {falla.causa === 'datoPersonal' && <p className="falla__que-hacer">{QUE_HACER_DATO_PERSONAL}</p>}
    </div>
  );
}

/** Pre-chequeo local de duplicados (PIZ-R6/EV-120, MK-3c): candidatos
 * abiertos, no sintéticos y con punto, a menos de RADIO_PRE_CHEQUEO_M,
 * ordenados por distancia y con tope 5. Es ayuda para decidir, no
 * autoridad: la sugerencia real llega en la respuesta del alta. */
export function sugeridosDeBandeja(
  bandeja: ReportePublico[] | null,
  lat: number,
  lng: number
): Array<DuplicadoSugerido & { distancia_m: number }> {
  if (bandeja === null) return [];
  return bandeja
    .filter((r) => !r.is_synthetic && ESTADOS_ABIERTOS_REPORTE.includes(r.estado) && r.lat !== null && r.lng !== null)
    .map((r) => ({
      id: r.id,
      categoria: r.categoria,
      estado: r.estado,
      lat: r.lat as number,
      lng: r.lng as number,
      distancia_m: distanciaMetrosLatLon(lat, lng, r.lat as number, r.lng as number),
      created_at: r.created_at,
    }))
    .filter((s) => s.distancia_m <= RADIO_PRE_CHEQUEO_M)
    .sort((a, b) => a.distancia_m - b.distancia_m)
    .slice(0, 5);
}

/** Qué decir cuando no aparece ninguno: si la lista vino cortada, no se afirma que no haya. */
export function sinParecidosTexto(bandeja: ReportePublico[] | null): string {
  if (bandeja === null) return 'sin bandeja cargada: el pre-chequeo local se declara no disponible';
  return bandeja.length >= REPORTES_EN_EL_MAPA
    ? `entre los ${REPORTES_EN_EL_MAPA} reportes más nuevos no hay uno abierto parecido a menos de 100 m; al enviar se busca en todos`
    : 'sin reportes abiertos parecidos a menos de 100 m en la bandeja del nodo';
}

/** REF-R8: los 3 estados honestos de duplicados_verificados (R15).
 * true = búsqueda corrida · false = fail-open del servidor (NUNCA «sin
 * duplicados») · null = la búsqueda no se ejecutó (sin dato ≠ 0). */
export function estadoDuplicadosTexto(flag: boolean | null, n: number): string {
  if (flag === true) {
    return n === 0
      ? 'la plataforma buscó reportes parecidos a menos de 100 m y no encontró ninguno'
      : 'la plataforma buscó reportes parecidos a menos de 100 m: ' + n + ' sugeridos — revisalos y corroborá si corresponde';
  }
  if (flag === false) {
    return 'el servidor no pudo correr la búsqueda de parecidos en este alta — no significa que no haya duplicados';
  }
  return 'sin dato: la búsqueda de parecidos no se ejecutó';
}

export interface PropsReportarDestino {
  /** El lugar que ya eligió la persona, acá o en la franja de arriba. Sin
   * elegir es null y el paso 1 lo pregunta: no se supone Capital (WP-0.8). */
  elegido?: LugarElegido | null;
  /** Avisa el lugar elegido, para que la franja de arriba diga lo mismo. */
  onElegirLugar?: (elegido: LugarElegido) => void;
}

/** Barrio o paraje y departamento: «Barrio Agros, Capital». */
const nombreDelLugar = (elegido: LugarElegido | null): string => {
  const nombres = tramosDe(elegido).map((t) => t.nombre);
  return nombres.length > 1 ? `${nombres.at(-1)}, ${nombres[0]}` : nombres[0] ?? '';
};

export function ReportarDestino({ elegido = null, onElegirLugar }: PropsReportarDestino) {
  const { estado } = useSesion();
  const caps: CapacidadesA1 = useMemo(() => capacidadesA1(estado), [estado]);

  const cliente = useMemo(
    () =>
      crearClienteA1({
        transporte: (ruta, init) => fetch(ruta, init),
        token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
      }),
    []
  );

  /* Vistas del destino Reportar (P0): wizard · crear cuenta (pantalla 4,
     conservando el borrador) · mis reportes (pantalla 6) · detalle (5). */
  const [vista, setVista] = useState<'wizard' | 'cuenta' | 'mis-reportes' | 'detalle'>('wizard');
  /** La cuenta abre en «Quiero crearla», o en «Ya tengo cuenta» si la sesión venció. */
  const [modoCuenta, setModoCuenta] = useState<'alta' | 'entrar'>('alta');
  const [detalle, setDetalle] = useState<ReporteMio | null>(null);

  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  /* La API guarda el departamento; el barrio o el paraje dice dónde abrir el mapa. */
  const [lugar, setLugar] = useState<LugarElegido | null>(elegido);
  const departamento = lugar?.departamento ?? '';
  const [eligiendoLugar, setEligiendoLugar] = useState(false);
  const botonLugar = useRef<HTMLButtonElement>(null);
  const [categoria, setCategoria] = useState('');
  const [categoriasNodo, setCategoriasNodo] = useState<CategoriaNodo[] | null>(null);
  const [cargandoCategorias, setCargandoCategorias] = useState(false);
  const [errorCategorias, setErrorCategorias] = useState<string | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [origenPunto, setOrigenPunto] = useState<OrigenPunto | null>(null);
  const [ubicando, setUbicando] = useState(false);
  const [sinUbicacion, setSinUbicacion] = useState(false);
  const [sinMapa, setSinMapa] = useState(false);

  const [bandeja, setBandeja] = useState<ReportePublico[] | null>(null);
  const [cargandoBandeja, setCargandoBandeja] = useState(false);
  const [errorBandeja, setErrorBandeja] = useState<string | null>(null);

  const [enviando, setEnviando] = useState(false);
  const [falla, setFalla] = useState<FallaEnvio | null>(null);
  /** La falla del envío anterior, si se cambió de lugar antes de resolverla. */
  const [fallaAnterior, setFallaAnterior] = useState<FallaEnvio | null>(null);
  const [alta, setAlta] = useState<AltaReporte | null>(null);
  const [transicionesAlta, setTransicionesAlta] = useState<TransicionReporte[] | null>(null);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [errorHistorial, setErrorHistorial] = useState<string | null>(null);
  const [parecidosOcultos, setParecidosOcultos] = useState<string[]>([]);
  const [envioPendiente, setEnvioPendiente] = useState(false);

  const [corroborando, setCorroborando] = useState<string | null>(null);
  const [exitoCorroborar, setExitoCorroborar] = useState<string | null>(null);
  const [errorCorroborar, setErrorCorroborar] = useState<string | null>(null);

  /* Si se cambia de departamento con una lectura en curso, la respuesta
     vieja llega tarde y no pisa a la nueva: solo vale el último pedido. */
  const pedidoBandeja = useRef(0);
  const pedidoCategorias = useRef(0);
  const pedidoUbicacion = useRef(0);
  /** El paso de ahora, para lo que contesta después de haber cambiado de paso. */
  const pasoActual = useRef(paso);
  pasoActual.current = paso;

  /* Bandeja de lectura pública del departamento: 1 intento al elegirlo +
     botón reintentar (patrón EV-118). Sin bandeja el pre-chequeo local se
     DECLARA no disponible — el servidor vuelve a buscar en el alta (R15). */
  const cargarBandeja = useCallback(() => {
    if (departamento === '') return;
    const pedido = ++pedidoBandeja.current;
    setCargandoBandeja(true);
    setErrorBandeja(null);
    void (async () => {
      try {
        const lista = await cliente.reportesPublicos(departamento);
        if (pedido === pedidoBandeja.current) setBandeja(lista);
      } catch (err) {
        if (pedido !== pedidoBandeja.current) return;
        setErrorBandeja(mensajeDe(err, 'no se pudo cargar la bandeja de reportes del nodo'));
        setBandeja(null);
      } finally {
        if (pedido === pedidoBandeja.current) setCargandoBandeja(false);
      }
    })();
  }, [cliente, departamento]);

  /* Vocabulario del departamento para los chips (pantalla 1): labels
     humanos, valor = code (lo que el alta espera). Si falla, se dice y se
     puede reintentar (R5): una categoría escrita a mano no se podría enviar. */
  const cargarCategorias = useCallback(() => {
    if (departamento === '') return;
    const pedido = ++pedidoCategorias.current;
    setCargandoCategorias(true);
    setErrorCategorias(null);
    void (async () => {
      try {
        const lista = await cliente.categorias(departamento);
        if (pedido === pedidoCategorias.current) setCategoriasNodo(ordenarCategorias(lista));
      } catch {
        if (pedido !== pedidoCategorias.current) return;
        setCategoriasNodo(null);
        setErrorCategorias('No pudimos cargar las categorías.');
      } finally {
        if (pedido === pedidoCategorias.current) setCargandoCategorias(false);
      }
    })();
  }, [cliente, departamento]);

  useEffect(() => {
    cargarBandeja();
    cargarCategorias();
  }, [cargarBandeja, cargarCategorias]);

  const elegirPunto = useCallback((origen: OrigenPunto, nuevoLat: string, nuevoLng: string) => {
    setLat(nuevoLat);
    setLng(nuevoLng);
    setOrigenPunto(origen);
    setSinUbicacion(false);
  }, []);

  /* Con tope de espera: sin señal, el teléfono puede no contestar nunca. */
  const usarMiUbicacion = useCallback(() => {
    setSinUbicacion(false);
    if (!navigator.geolocation) {
      setSinUbicacion(true);
      return;
    }
    setUbicando(true);
    // Si mientras tanto se cambia de departamento, la respuesta ya no vale.
    const pedido = ++pedidoUbicacion.current;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (pedido !== pedidoUbicacion.current) return;
        setUbicando(false);
        elegirPunto('ubicacion', pos.coords.latitude.toFixed(6), pos.coords.longitude.toFixed(6));
      },
      () => {
        if (pedido !== pedidoUbicacion.current) return;
        setUbicando(false);
        setSinUbicacion(true);
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 }
    );
  }, [elegirPunto]);

  const punto = useMemo(() => leerPunto(lat, lng), [lat, lng]);
  const puntoValido = punto !== null && enSanJuan(punto);
  const textosPunto = textosDelPunto({
    hayPunto: punto !== null,
    enSanJuan: puntoValido,
    origen: origenPunto,
    sinUbicacion,
    sinMapa,
  });
  const sugeridos = useMemo(
    () => (punto === null ? [] : sugeridosDeBandeja(bandeja, punto.lat, punto.lng)),
    [bandeja, punto]
  );

  const faltaPaso1 = faltaEnPaso1({ departamento, categoria, descripcion });
  /* Hay departamentos con más de cincuenta categorías: al elegir una queda
     solo esa, y lo que sigue («Contanos qué pasó») vuelve a estar a la vista. */
  const opciones = categoria === '' ? categoriasNodo : (categoriasNodo?.filter((c) => c.code === categoria) ?? null);

  /* El paso 3 solo se alcanza con los pasos 1 y 2 completos, y sin sesión
     el botón es «Crear cuenta y enviar»: acá no se vuelve a preguntar. */
  const enviarReporte = useCallback(async () => {
    if (punto === null) return;
    setFalla(null);
    setFallaAnterior(null);
    setEnviando(true);
    try {
      const respuesta = await cliente.crearReporte({
        nodo_key: departamento,
        categoria,
        descripcion: descripcion.trim(),
        ...punto,
      });
      setAlta(respuesta);
    } catch (err) {
      setFalla(fallaDeEnvio(err));
    } finally {
      setEnviando(false);
    }
  }, [categoria, cliente, departamento, descripcion, punto]);

  /* Borrador conservado (pantalla 4): la cuenta se crea sin desmontar el
     wizard (el estado vive acá); al volver con sesión, el reporte pendiente
     sale solo (sin persistir PII en ningún lado). Si mientras la cuenta se
     guardaba se cambió de departamento, ya no está en el paso 3 y no sale. */
  const alCrearCuenta = useCallback(() => {
    setVista('wizard');
    if (pasoActual.current === 3) setEnvioPendiente(true);
  }, []);

  useEffect(() => {
    if (envioPendiente && caps.puedeEscribir && vista === 'wizard' && paso === 3) {
      setEnvioPendiente(false);
      void enviarReporte();
    }
  }, [envioPendiente, caps.puedeEscribir, vista, paso, enviarReporte]);

  const abrirCuenta = useCallback((modo: 'alta' | 'entrar') => {
    setFalla(null);
    setModoCuenta(modo);
    setVista('cuenta');
  }, []);

  /* Al corregir lo escrito, la falla del envío anterior deja de valer; y al
     volver a «Dónde», el mapa que no se pudo mostrar se pide otra vez. */
  const irAlPaso = useCallback((destino: 1 | 2 | 3) => {
    setFalla(null);
    setFallaAnterior(null);
    setSinMapa(false);
    setPaso(destino);
  }, []);

  /* Pantalla 5: línea de tiempo del reporte recién enviado (historial
     público; para un alta nueva puede venir vacío — se declara). */
  const cargarHistorialAlta = useCallback(() => {
    if (!alta) return;
    setCargandoHistorial(true);
    setErrorHistorial(null);
    void (async () => {
      try {
        setTransicionesAlta(await cliente.historial(alta.reporte.id));
      } catch (err) {
        setTransicionesAlta(null);
        setErrorHistorial(mensajeDe(err, 'no se pudo cargar el recorrido del reporte'));
      } finally {
        setCargandoHistorial(false);
      }
    })();
  }, [alta, cliente]);

  useEffect(() => {
    if (alta) cargarHistorialAlta();
  }, [alta, cargarHistorialAlta]);

  /* Al quedar enviado, el foco va al estado: se ve y se anuncia sin buscarlo. */
  const enviado = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (alta) enviado.current?.focus();
  }, [alta]);

  const corroborar = useCallback(
    (id: string) => {
      setErrorCorroborar(null);
      setExitoCorroborar(null);
      setCorroborando(id);
      void (async () => {
        try {
          await cliente.corroborar(id);
          setExitoCorroborar('sumaste tu respaldo: el reporte existente gana peso de la comunidad — mejor que abrir otro');
        } catch (err) {
          setErrorCorroborar(mensajeDe(err, 'no se pudo sumar tu respaldo'));
        } finally {
          setCorroborando(null);
        }
      })();
    },
    [cliente]
  );

  const descartarParecido = useCallback((id: string) => {
    setParecidosOcultos((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  /* Cada departamento tiene su vocabulario y sus reportes: al cambiarlo se
     vuelve a elegir la categoría y el punto, que era de otro lugar (sin esto
     salía un reporte de Iglesia con el punto en Caucete). La descripción se
     conserva. */
  const cambiarLugar = useCallback(
    (nuevo: LugarElegido) => {
      if (mismoLugar(lugar, nuevo)) return;
      setLugar(nuevo);
      onElegirLugar?.(nuevo);
      if (nuevo.departamento === lugar?.departamento) return;
      pedidoBandeja.current += 1;
      pedidoCategorias.current += 1;
      pedidoUbicacion.current += 1;
      setUbicando(false);
      setEnvioPendiente(false);
      setCategoria('');
      setLat('');
      setLng('');
      setOrigenPunto(null);
      setSinUbicacion(false);
      setCategoriasNodo(null);
      setCargandoCategorias(false);
      setErrorCategorias(null);
      setBandeja(null);
      setCargandoBandeja(false);
      setErrorBandeja(null);
      if (falla !== null) setFallaAnterior(falla);
      setFalla(null);
      setPaso(1);
    },
    [falla, lugar, onElegirLugar]
  );
  /* También se cambia desde la franja de arriba: los dos dicen siempre lo mismo.
     Mientras se envía y ya enviado, no: lo que se lee es el que se mandó. */
  useEffect(() => {
    if (elegido !== null && alta === null && !enviando) cambiarLugar(elegido);
    // Solo cuando cambia afuera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elegido, alta, enviando]);

  const reiniciar = useCallback(() => {
    setCategoria('');
    setDescripcion('');
    setLat('');
    setLng('');
    setOrigenPunto(null);
    setSinUbicacion(false);
    setAlta(null);
    setTransicionesAlta(null);
    setErrorHistorial(null);
    setParecidosOcultos([]);
    setEnvioPendiente(false);
    setFalla(null);
    setFallaAnterior(null);
    setExitoCorroborar(null);
    setErrorCorroborar(null);
    setPaso(1);
    setVista('wizard');
  }, []);

  return (
    <section className="reportar-destino" aria-labelledby="reportar-destino-titulo">
      <h2 id="reportar-destino-titulo">Reportar un problema</h2>

      {(vista === 'wizard' || vista === 'mis-reportes') && (
        <div className="reportar-destino__enlaces">
          <button
            type="button"
            className="reportar-destino__enlace"
            aria-pressed={vista === 'mis-reportes'}
            onClick={() => setVista(vista === 'wizard' ? 'mis-reportes' : 'wizard')}
          >
            {vista === 'wizard' ? 'Mis reportes' : 'Volver a reportar'}
          </button>
        </div>
      )}

      {vista === 'cuenta' && (
        <CrearCuentaVecino
          modoInicial={modoCuenta}
          nodoInicial={departamento}
          onCuentaLista={alCrearCuenta}
          onCancelar={() => setVista('wizard')}
        />
      )}

      {vista === 'mis-reportes' && (
        <MisReportesPanel
          cliente={cliente}
          onCrearCuenta={() => abrirCuenta('alta')}
          onVerDetalle={(r) => {
            setDetalle(r);
            setVista('detalle');
          }}
          onVolver={() => setVista('wizard')}
        />
      )}

      {vista === 'detalle' && detalle && (
        <ReporteEstadoVista
          reporte={detalle}
          transiciones={detalle.transiciones}
          onVolver={() => setVista('mis-reportes')}
        />
      )}

      {vista === 'wizard' && (
        <>
          <ol className="reportar-destino__pasos">
            <li aria-current={paso === 1 ? 'step' : undefined}>1 · Qué pasó</li>
            <li aria-current={paso === 2 ? 'step' : undefined}>2 · Dónde</li>
            <li aria-current={paso === 3 ? 'step' : undefined}>3 · Revisar</li>
          </ol>

          {paso === 1 && (
            <div className="reportar-destino__cuerpo">
              {fallaAnterior !== null && <AvisoEnvioFallido falla={fallaAnterior} />}
              <p id="reportar-departamento-titulo" className="reportar-destino__pregunta">
                ¿En qué departamento está el problema?
              </p>
              <button
                type="button"
                id="reportar-departamento"
                ref={botonLugar}
                className="elegir-lugar"
                aria-haspopup="dialog"
                aria-labelledby="reportar-departamento-titulo reportar-departamento"
                onClick={() => setEligiendoLugar(true)}
              >
                <span>{lugar === null ? 'Elegí un departamento' : nombreDelLugar(lugar)}</span>
                {lugar !== null && <span className="selector-lugar__cambiar">Cambiar</span>}
              </button>
              {eligiendoLugar && (
                <SelectorLugar
                  elegido={lugar}
                  onElegir={cambiarLugar}
                  onCerrar={() => {
                    setEligiendoLugar(false);
                    botonLugar.current?.focus();
                  }}
                />
              )}
              <p id="reportar-categorias-titulo" className="reportar-destino__chips-titulo">
                Elegí la categoría del problema
              </p>
              {departamento === '' && (
                <p className="reportar-destino__nota">Cuando elijas el departamento, acá aparecen sus categorías.</p>
              )}
              {cargandoCategorias && <p role="status" aria-live="polite">Cargando las categorías…</p>}
              {errorCategorias && (
                <div>
                  <p role="alert" aria-live="polite">{errorCategorias}</p>
                  <button type="button" className="reportar-destino__boton" onClick={cargarCategorias}>
                    Reintentar
                  </button>
                </div>
              )}
              {categoriasNodo !== null && categoriasNodo.length === 0 && (
                <p className="reportar-destino__nota">Este departamento todavía no tiene categorías para reportar.</p>
              )}
              {opciones !== null && opciones.length > 0 && (
                <div className="reportar-destino__chips" role="group" aria-labelledby="reportar-categorias-titulo">
                  {opciones.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="reportar-destino__chip"
                      aria-pressed={categoria === c.code}
                      onClick={() => setCategoria(c.code)}
                    >
                      {c.label}
                    </button>
                  ))}
                  {categoria !== '' && (
                    <button type="button" className="reportar-destino__enlace" onClick={() => setCategoria('')}>
                      Cambiar
                    </button>
                  )}
                </div>
              )}
              <label htmlFor="reportar-descripcion">Contanos qué pasó</label>
              <textarea
                id="reportar-descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows={4}
                maxLength={DESCRIPCION_MAXIMA}
                placeholder="describí el problema con detalles que ayuden a verificarlo"
              />
              <p className="reportar-destino__nota">
                no escribas datos personales (correo, teléfono, DNI o CUIT): la plataforma rechaza los reportes con datos personales y no se van a enviar
              </p>
              <div className="reportar-destino__acciones">
                <button type="button" className="reportar-destino__boton" disabled={faltaPaso1 !== null}
                  onClick={() => irAlPaso(2)}>Continuar al paso 2</button>
                {faltaPaso1 !== null && (
                  <p className="reportar-destino__nota" role="status" aria-live="polite">{faltaPaso1}</p>
                )}
              </div>
            </div>
          )}

          {paso === 2 && (
            <div className="reportar-destino__cuerpo">
              <p className="reportar-destino__nota">Lugar: {nombreDelLugar(lugar)}</p>
              <button type="button" className="reportar-destino__boton" onClick={usarMiUbicacion} disabled={ubicando}>
                {ubicando ? "leyendo tu ubicación…" : "usar mi ubicación"}
              </button>
              {!sinMapa && (
                <MapaDiferido
                  key={lugar?.lugar?.clave ?? departamento}
                  departamento={departamento}
                  centro={lugar?.lugar?.punto ?? lugar?.lugar?.zona?.punto ?? null}
                  lat={lat}
                  lng={lng}
                  alMover={(nuevoLat, nuevoLng) => elegirPunto('mapa', nuevoLat, nuevoLng)}
                  alCaer={() => setSinMapa(true)}
                />
              )}
              <div className="reportar-destino__aviso" role="status" aria-live="polite">
                {textosPunto.falla !== null && <p>{textosPunto.falla}</p>}
                {textosPunto.estado !== null && <p>{textosPunto.estado}</p>}
              </div>
              <details className="reportar-destino__avanzado">
                <summary>Escribir el punto a mano</summary>
                {/* Teclado completo: el numérico del iPhone no tiene el signo menos. */}
                <label htmlFor="reportar-lat">Latitud</label>
                <input id="reportar-lat" type="text" value={lat} autoComplete="off"
                  onChange={(e) => elegirPunto('mano', e.target.value, lng)} />
                <label htmlFor="reportar-lng">Longitud</label>
                <input id="reportar-lng" type="text" value={lng} autoComplete="off"
                  onChange={(e) => elegirPunto('mano', lat, e.target.value)} />
              </details>
              {textosPunto.consejo !== null && <p className="reportar-destino__nota">{textosPunto.consejo}</p>}
              <div className="reportar-destino__acciones">
                <button type="button" className="reportar-destino__boton" onClick={() => irAlPaso(1)}>Volver</button>
                <button type="button" className="reportar-destino__boton" disabled={!puntoValido}
                  onClick={() => irAlPaso(3)}>Continuar al paso 3</button>
                {!puntoValido && <p className="reportar-destino__nota">Elegí un punto para poder seguir.</p>}
              </div>
            </div>
          )}

          {paso === 3 && alta === null && (
            <div className="reportar-destino__cuerpo">
              <h3>Revisar antes de enviar</h3>
              <ul className="reportar-destino__resumen">
                <li>lugar: {nombreDepartamento(departamento)} · punto público elegido</li>
                <li>categoría: <CategoriaVoz codigo={categoria} vocabulario={categoriasNodo} /></li>
                <li>descripción: {descripcion}</li>
              </ul>

              {cargandoBandeja && <p role="status" aria-live="polite">cargando reportes del nodo…</p>}
              {errorBandeja && (
                <div>
                  <p role="alert" aria-live="polite">
                    {errorBandeja} — el pre-chequeo local no está disponible; el servidor volverá a buscar parecidos al enviar.
                  </p>
                  <button type="button" className="reportar-destino__boton" onClick={cargarBandeja} disabled={cargandoBandeja}>
                    Reintentar bandeja del nodo
                  </button>
                </div>
              )}

              {sugeridos.length > 0 ? (
                <div>
                  <h4>Reportes parecidos ya abiertos (menos de 100 m)</h4>
                  <ul className="reportar-destino__sugeridos">
                    {sugeridos
                      .filter((s) => !parecidosOcultos.includes(s.id))
                      .map((s) => (
                        <li key={s.id}>
                          <CategoriaVoz codigo={s.categoria} vocabulario={cargandoCategorias ? undefined : categoriasNodo} />
                          {' · '}<EstadoReporteVoz estado={s.estado} /> · a {Math.round(s.distancia_m)} m (creado el {fechaReporte(s.created_at)})
                          {caps.puedeEscribir && (
                            <span className="reportar-destino__parecidos-acciones">
                              <button type="button" className="reportar-destino__boton"
                                onClick={() => corroborar(s.id)} disabled={corroborando === s.id}>
                                {corroborando === s.id ? "sumando…" : "Sí, me sumo"}
                              </button>
                              <button type="button" className="reportar-destino__boton"
                                onClick={() => descartarParecido(s.id)}>
                                No, es otro
                              </button>
                            </span>
                          )}
                        </li>
                      ))}
                  </ul>
                  <p className="reportar-destino__nota">si tu problema es el mismo, sumar tu respaldo ayuda más que abrir otro reporte</p>
                </div>
              ) : (
                <p className="reportar-destino__nota">
                  {sinParecidosTexto(bandeja)}
                </p>
              )}
              {exitoCorroborar && <p role="status" aria-live="polite">{exitoCorroborar}</p>}
              {errorCorroborar && <p role="alert" aria-live="polite">{errorCorroborar}</p>}

              {falla !== null ? (
                falla.causa === 'datoPersonal' ? (
                  <AvisoDatoPersonal onVolverAEscribir={() => irAlPaso(1)} />
                ) : (
                  <FallaEnPalabras
                    causa={falla.causa}
                    guardado={falla.guardado}
                    nombreEscritura="reporte"
                    campoFaltante={falla.campoFaltante}
                    onReintentar={() => void enviarReporte()}
                    onActualizar={() => void enviarReporte()}
                    onIngresar={() => abrirCuenta('entrar')}
                    onVolverAEscribir={() => irAlPaso(1)}
                  />
                )
              ) : caps.puedeEscribir ? (
                <form onSubmit={(e: FormEvent) => { e.preventDefault(); void enviarReporte(); }}>
                  <button type="submit" className="reportar-destino__boton" disabled={enviando}>
                    {enviando ? "enviando…" : "enviar reporte"}
                  </button>
                </form>
              ) : (
                <div className="reportar-destino__alta">
                  <button
                    type="button"
                    className="reportar-destino__boton reportar-destino__boton--primario"
                    onClick={() => abrirCuenta('alta')}
                    disabled={enviando}
                  >
                    Crear cuenta y enviar
                  </button>
                  <p className="reportar-destino__nota">
                    lo que escribiste no se pierde: creás la cuenta (o entrás con la tuya) y el reporte se envía solo al terminar
                  </p>
                </div>
              )}
              <div className="reportar-destino__acciones">
                <button type="button" className="reportar-destino__boton" onClick={() => irAlPaso(2)} disabled={enviando}>Volver</button>
              </div>
            </div>
          )}

          {/* Pantalla 5: enviado, solo queda el estado del reporte. */}
          {paso === 3 && alta !== null && (
            <div className="reportar-destino__exito" ref={enviado} tabIndex={-1}>
              <ReporteEstadoVista
                reporte={{
                  id: alta.reporte.id,
                  categoria: alta.reporte.categoria,
                  descripcion: alta.reporte.descripcion,
                  estado: alta.reporte.estado,
                  created_at: alta.reporte.created_at,
                  nodo_key: departamento,
                }}
                transiciones={transicionesAlta}
                cargando={cargandoHistorial}
                error={errorHistorial}
                onReintentar={cargarHistorialAlta}
                notaIdempotente={alta.idempotente}
              >
                <p className="reportar-destino__nota">tu reporte ya quedó recibido: ahora lo revisa la moderación del nodo</p>
                {alta.duplicados_sugeridos.length > 0 && (
                  <div className="reportar-destino__parecidos">
                    <h4>Reportes parecidos ya abiertos</h4>
                    <p>{estadoDuplicadosTexto(alta.duplicados_verificados ? true : false, alta.duplicados_sugeridos.length)}</p>
                    <ul>
                      {alta.duplicados_sugeridos
                        .filter((d) => !parecidosOcultos.includes(d.id))
                        .map((d) => (
                          <li key={d.id}>
                            <CategoriaVoz codigo={d.categoria} vocabulario={cargandoCategorias ? undefined : categoriasNodo} />
                            {' · '}<EstadoReporteVoz estado={d.estado} />
                            {d.distancia_m !== null ? ' · a ' + Math.round(d.distancia_m) + ' m' : ''}
                            {caps.puedeEscribir && (
                              <span className="reportar-destino__parecidos-acciones">
                                <button type="button" className="reportar-destino__boton"
                                  onClick={() => corroborar(d.id)} disabled={corroborando === d.id}>
                                  {corroborando === d.id ? "sumando…" : "Sí, me sumo"}
                                </button>
                                <button type="button" className="reportar-destino__boton"
                                  onClick={() => descartarParecido(d.id)}>
                                  No, es otro
                                </button>
                              </span>
                            )}
                          </li>
                        ))}
                    </ul>
                    <p className="reportar-destino__nota">si tu problema es el mismo, sumar tu respaldo ayuda más que abrir otro reporte</p>
                  </div>
                )}
                {exitoCorroborar && <p role="status" aria-live="polite">{exitoCorroborar}</p>}
                {errorCorroborar && <p role="alert" aria-live="polite">{errorCorroborar}</p>}
                <button type="button" className="reportar-destino__boton" onClick={reiniciar}>Reportar otro problema</button>
              </ReporteEstadoVista>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default ReportarDestino;
