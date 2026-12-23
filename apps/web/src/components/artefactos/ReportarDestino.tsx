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
 *   code) + «Otra» con texto libre; aviso anti-PII que coincide con la
 *   regla real del servidor (detectaPII: email, CUIT/CUIL, DNI, teléfono).
 * - Paso 2: «usar mi ubicación» + pin en mapa de referencia SOLO si hay
 *   clave de Google Maps (mismo mapa que TerritoriosMap; ADR-037: capa
 *   visual, jamás registro — el pin solo completa el punto del form);
 *   lat/lng pasan a «Avanzado».
 * - Paso 3: sin sesión, CTA «Crear cuenta y enviar» que abre la pantalla 4
 *   conservando el borrador en estado local (sin persistir PII) y envía
 *   solo al terminar — se quita el callejón «iniciá sesión desde Mi
 *   cuenta (destino Más)». Parecidos con «Sí, me sumo» (corroborar,
 *   ADR-039) y «No, es otro».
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
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { APIProvider, Map as MapaGoogle, Marker } from '@vis.gl/react-google-maps';
import { useSesion } from './SesionProvider';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import { CrearCuentaVecino } from './CrearCuentaVecino';
import { CategoriaVoz, EstadoReporteVoz, MisReportesPanel, ReporteEstadoVista } from './MisReportesVecino';
import { nombreCategoria } from '../../lib/categoriasReporte';
import { DEPARTAMENTOS, nombreDepartamento } from '../../lib/departamentos';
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

/** Clave de Google Maps Platform: la misma que usa TerritoriosMap (ADR-037).
 * Sin clave, el mapa de referencia se DECLARA no disponible (R15) y el
 * punto se declara con «usar mi ubicación» o a mano en «Avanzado». */
const CLAVE_MAPA = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

/** Centro de referencia (Nodo Capital, San Juan) mientras no hay punto. */
const LAT_CENTRO = -31.5375;
const LNG_CENTRO = -68.5364;

function mensajeDe(e: unknown, porDefecto: string): string {
  return e instanceof ErrorA1 ? e.message : e instanceof Error ? e.message : porDefecto;
}

/** Pin de referencia sobre el mapa del nodo (ADR-037: capa visual, jamás
 * registro): arrastrar el pin o tocar el mapa completa el punto del
 * formulario; nada se persiste desde acá. */
function MapaPunto(props: { lat: string; lng: string; alMover: (lat: string, lng: string) => void }) {
  const centro = {
    lat: Number(props.lat) || LAT_CENTRO,
    lng: Number(props.lng) || LNG_CENTRO,
  };
  const leerPunto = (e: unknown) => {
    const latLng = (e as { latLng?: { lat: () => number; lng: () => number } | null })?.latLng;
    if (latLng && typeof latLng.lat === 'function' && typeof latLng.lng === 'function') {
      props.alMover(latLng.lat().toFixed(6), latLng.lng().toFixed(6));
    }
  };
  return (
    <div className="reportar-destino__mapa">
      <APIProvider apiKey={CLAVE_MAPA}>
        <MapaGoogle
          style={{ width: '100%', height: '220px' }}
          center={centro}
          zoom={15}
          disableDefaultUI
          onClick={leerPunto}
        >
          <Marker position={centro} draggable onDragEnd={leerPunto} title="el punto de tu reporte" />
        </MapaGoogle>
      </APIProvider>
      <p className="reportar-destino__nota">
        el mapa sirve solo para ubicar el punto: movés el pin o tocás el mapa y el punto se completa — la plataforma registra el punto que declarás, jamás tu domicilio
      </p>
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
  /** Nodo del territorio (viene del directorio vivo de App; default capital). */
  nodoKey?: string;
  /** Avisa el departamento elegido, para que la franja de arriba diga lo mismo. */
  onElegirDepartamento?: (clave: string) => void;
}

/** Departamento con el que abre el paso 1. App arranca en Capital sin que
 * nadie lo haya elegido: ese valor no se toma como respuesta y se pregunta. */
export function departamentoInicial(nodoKey: string): string {
  return nodoKey !== 'capital' && nombreDepartamento(nodoKey) !== null ? nodoKey : '';
}

export function ReportarDestino({ nodoKey = 'capital', onElegirDepartamento }: PropsReportarDestino) {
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
  const [detalle, setDetalle] = useState<ReporteMio | null>(null);

  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [departamento, setDepartamento] = useState(() => departamentoInicial(nodoKey));
  const [categoria, setCategoria] = useState('');
  const [otraCategoria, setOtraCategoria] = useState(false);
  const [categoriasNodo, setCategoriasNodo] = useState<CategoriaNodo[] | null>(null);
  const [cargandoCategorias, setCargandoCategorias] = useState(false);
  const [errorCategorias, setErrorCategorias] = useState<string | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [ubicando, setUbicando] = useState(false);
  const [avisoUbicacion, setAvisoUbicacion] = useState<string | null>(null);

  const [bandeja, setBandeja] = useState<ReportePublico[] | null>(null);
  const [cargandoBandeja, setCargandoBandeja] = useState(false);
  const [errorBandeja, setErrorBandeja] = useState<string | null>(null);

  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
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
     humanos, valor = code (lo que el alta espera). Si falla, el texto libre
     sigue disponible (R5: error visible, nunca bloqueo mudo). */
  const cargarCategorias = useCallback(() => {
    if (departamento === '') return;
    const pedido = ++pedidoCategorias.current;
    setCargandoCategorias(true);
    setErrorCategorias(null);
    void (async () => {
      try {
        const lista = await cliente.categorias(departamento);
        if (pedido === pedidoCategorias.current) setCategoriasNodo(lista);
      } catch (err) {
        if (pedido !== pedidoCategorias.current) return;
        setCategoriasNodo(null);
        setErrorCategorias(mensajeDe(err, 'no se pudieron cargar las categorías del nodo'));
      } finally {
        if (pedido === pedidoCategorias.current) setCargandoCategorias(false);
      }
    })();
  }, [cliente, departamento]);

  useEffect(() => {
    cargarBandeja();
    cargarCategorias();
  }, [cargarBandeja, cargarCategorias]);

  const usarMiUbicacion = useCallback(() => {
    setAvisoUbicacion(null);
    if (!navigator.geolocation) {
      setAvisoUbicacion('tu navegador no ofrece geolocalización — declará el punto a mano en «Avanzado»');
      return;
    }
    setUbicando(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setUbicando(false);
        setAvisoUbicacion('punto cargado desde tu ubicación: usá un punto PÚBLICO de referencia — la plataforma jamás registra tu domicilio');
      },
      () => {
        setUbicando(false);
        setAvisoUbicacion('no se pudo leer tu ubicación (permiso o señal) — declará el punto a mano en «Avanzado»');
      }
    );
  }, []);

  const sugeridos = useMemo(
    () => (lat.trim() === '' || lng.trim() === '' ? [] : sugeridosDeBandeja(bandeja, Number(lat), Number(lng))),
    [bandeja, lat, lng]
  );

  const paso1Valido = departamento !== '' && categoria.trim() !== '' && descripcion.trim() !== '';
  const puntoValido = lat.trim() !== '' && lng.trim() !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng));

  const enviarReporte = useCallback(async () => {
    setErrorEnvio(null);
    if (!caps.puedeEscribir) {
      setErrorEnvio('para enviar el reporte hace falta una cuenta: creala acá mismo');
      return;
    }
    if (!paso1Valido || !puntoValido) {
      setErrorEnvio('categoría, descripción y punto son obligatorios — un reporte sin punto no es cartografiable');
      return;
    }
    setEnviando(true);
    try {
      const respuesta = await cliente.crearReporte({
        nodo_key: departamento,
        categoria: categoria.trim(),
        descripcion: descripcion.trim(),
        lat: Number(lat),
        lng: Number(lng),
      });
      setAlta(respuesta);
    } catch (err) {
      setErrorEnvio(mensajeDe(err, 'no se pudo enviar el reporte'));
    } finally {
      setEnviando(false);
    }
  }, [caps.puedeEscribir, categoria, cliente, departamento, descripcion, lat, lng, paso1Valido, puntoValido]);

  /* Borrador conservado (pantalla 4): la cuenta se crea sin desmontar el
     wizard (el estado vive acá); al volver con sesión, el reporte pendiente
     sale solo (sin persistir PII en ningún lado). */
  const alCrearCuenta = useCallback(() => {
    setVista('wizard');
    if (paso === 3) setEnvioPendiente(true);
  }, [paso]);

  useEffect(() => {
    if (envioPendiente && caps.puedeEscribir && vista === 'wizard' && paso === 3 && paso1Valido && puntoValido) {
      setEnvioPendiente(false);
      void enviarReporte();
    }
  }, [envioPendiente, caps.puedeEscribir, vista, paso, paso1Valido, puntoValido, enviarReporte]);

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
     vuelve a elegir la categoría; la descripción y el punto se conservan. */
  const elegirDepartamento = useCallback(
    (clave: string) => {
      pedidoBandeja.current += 1;
      pedidoCategorias.current += 1;
      setDepartamento(clave);
      setCategoria('');
      setOtraCategoria(false);
      setCategoriasNodo(null);
      setCargandoCategorias(false);
      setErrorCategorias(null);
      setBandeja(null);
      setCargandoBandeja(false);
      setErrorBandeja(null);
      if (clave !== '') onElegirDepartamento?.(clave);
    },
    [onElegirDepartamento]
  );

  const elegirCategoria = useCallback((code: string) => {
    setOtraCategoria(false);
    setCategoria(code);
  }, []);

  const reiniciar = useCallback(() => {
    setCategoria('');
    setOtraCategoria(false);
    setDescripcion('');
    setLat('');
    setLng('');
    setAvisoUbicacion(null);
    setAlta(null);
    setTransicionesAlta(null);
    setErrorHistorial(null);
    setParecidosOcultos([]);
    setEnvioPendiente(false);
    setErrorEnvio(null);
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
          nodoInicial={departamento}
          onCuentaLista={alCrearCuenta}
          onCancelar={() => setVista('wizard')}
        />
      )}

      {vista === 'mis-reportes' && (
        <MisReportesPanel
          cliente={cliente}
          onCrearCuenta={() => setVista('cuenta')}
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
              <label htmlFor="reportar-departamento">¿En qué departamento está el problema?</label>
              <select
                id="reportar-departamento"
                value={departamento}
                onChange={(e) => elegirDepartamento(e.target.value)}
              >
                <option value="">Elegí un departamento</option>
                {DEPARTAMENTOS.map((d) => (
                  <option key={d.clave} value={d.clave}>
                    {d.nombre}
                  </option>
                ))}
              </select>
              <p id="reportar-categorias-titulo" className="reportar-destino__chips-titulo">
                Elegí la categoría del problema
              </p>
              {departamento === '' && (
                <p className="reportar-destino__nota">Cuando elijas el departamento, acá aparecen sus categorías.</p>
              )}
              {cargandoCategorias && <p role="status" aria-live="polite">cargando las categorías del nodo…</p>}
              {errorCategorias && (
                <p role="alert" aria-live="polite">{errorCategorias} — podés escribir la categoría a mano</p>
              )}
              {categoriasNodo !== null && categoriasNodo.length > 0 && (
                <div className="reportar-destino__chips" role="group" aria-labelledby="reportar-categorias-titulo">
                  {categoriasNodo.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="reportar-destino__chip"
                      aria-pressed={!otraCategoria && categoria === c.code}
                      onClick={() => elegirCategoria(c.code)}
                    >
                      {c.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="reportar-destino__chip"
                    aria-pressed={otraCategoria}
                    onClick={() => {
                      setOtraCategoria(true);
                      setCategoria('');
                    }}
                  >
                    Otra
                  </button>
                </div>
              )}
              {departamento !== '' && !cargandoCategorias && (otraCategoria || categoriasNodo === null) && (
                <>
                  <label htmlFor="reportar-categoria">Categoría del problema</label>
                  <input
                    id="reportar-categoria"
                    type="text"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    placeholder="ej.: vereda rota, luminaria apagada, basural"
                  />
                </>
              )}
              <label htmlFor="reportar-descripcion">Contanos qué pasó</label>
              <textarea
                id="reportar-descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows={4}
                placeholder="describí el problema con detalles que ayuden a verificarlo"
              />
              <p className="reportar-destino__nota">
                no escribas datos personales (correo, teléfono, DNI o CUIT): la plataforma rechaza los reportes con datos personales y no se van a enviar
              </p>
              <div className="reportar-destino__acciones">
                <button type="button" className="reportar-destino__boton" disabled={!paso1Valido}
                  onClick={() => setPaso(2)}>Continuar al paso 2</button>
                {!paso1Valido && (
                  <p className="reportar-destino__nota">elegí el departamento y la categoría, y contanos qué pasó para continuar</p>
                )}
              </div>
            </div>
          )}

          {paso === 2 && (
            <div className="reportar-destino__cuerpo">
              <p className="reportar-destino__nota">Lugar: {nombreDepartamento(departamento)}</p>
              <button type="button" className="reportar-destino__boton" onClick={usarMiUbicacion} disabled={ubicando}>
                {ubicando ? "leyendo tu ubicación…" : "usar mi ubicación"}
              </button>
              {lat.trim() !== '' && lng.trim() !== '' && (
                <p role="status" aria-live="polite">punto cargado: {lat}, {lng}</p>
              )}
              {CLAVE_MAPA !== '' ? (
                <MapaPunto
                  lat={lat}
                  lng={lng}
                  alMover={(nuevoLat, nuevoLng) => {
                    setLat(nuevoLat);
                    setLng(nuevoLng);
                  }}
                />
              ) : (
                <p className="reportar-destino__nota">
                  el mapa de referencia no está disponible en este dispositivo: usá «usar mi ubicación» o declará el punto a mano en «Avanzado»
                </p>
              )}
              <details className="reportar-destino__avanzado">
                <summary>Avanzado: declarar el punto a mano</summary>
                <label htmlFor="reportar-lat">Latitud</label>
                <input id="reportar-lat" type="text" inputMode="decimal" value={lat}
                  onChange={(e) => setLat(e.target.value)} />
                <label htmlFor="reportar-lng">Longitud</label>
                <input id="reportar-lng" type="text" inputMode="decimal" value={lng}
                  onChange={(e) => setLng(e.target.value)} />
              </details>
              <p role="status" aria-live="polite" className="reportar-destino__aviso">
                {avisoUbicacion ??
                  "usá un punto PÚBLICO de referencia (esquina, plaza, frente del lugar): la plataforma jamás registra tu domicilio"}
              </p>
              <div className="reportar-destino__acciones">
                <button type="button" className="reportar-destino__boton" onClick={() => setPaso(1)}>Volver</button>
                <button type="button" className="reportar-destino__boton" disabled={!puntoValido}
                  onClick={() => setPaso(3)}>Continuar al paso 3</button>
                {!puntoValido && <p className="reportar-destino__nota">un reporte sin punto no es cartografiable</p>}
              </div>
            </div>
          )}

          {paso === 3 && (
            <div className="reportar-destino__cuerpo">
              <h3>Revisar antes de enviar</h3>
              <ul className="reportar-destino__resumen">
                {/* chip: el nombre del vocabulario · «Otra»: lo que se escribió */}
                <li>lugar: {nombreDepartamento(departamento)}</li>
                <li>categoría: {nombreCategoria(categoria, categoriasNodo) ?? categoria}</li>
                <li>descripción: {descripcion}</li>
                <li>punto: {lat}, {lng}</li>
              </ul>

              {cargandoBandeja && <p role="status" aria-live="polite">cargando reportes del nodo…</p>}
              {errorBandeja && (
                <p role="alert" aria-live="polite">
                  {errorBandeja} — el pre-chequeo local no está disponible; el servidor volverá a buscar parecidos al enviar.
                </p>
              )}
              <button type="button" className="reportar-destino__boton" onClick={cargarBandeja} disabled={cargandoBandeja}>
                Reintentar bandeja del nodo
              </button>

              {sugeridos.length > 0 ? (
                <div>
                  <h4>Reportes parecidos ya abiertos (menos de 100 m)</h4>
                  <ul className="reportar-destino__sugeridos">
                    {sugeridos
                      .filter((s) => !parecidosOcultos.includes(s.id))
                      .map((s) => (
                        <li key={s.id}>
                          <CategoriaVoz codigo={s.categoria} vocabulario={cargandoCategorias ? undefined : categoriasNodo} />
                          {' · '}<EstadoReporteVoz estado={s.estado} /> · a {Math.round(s.distancia_m)} m (creado {s.created_at.slice(0, 10)})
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
                  {bandeja === null ? "sin bandeja cargada: el pre-chequeo local se declara no disponible" : "sin reportes abiertos parecidos a menos de 100 m en la bandeja del nodo"}
                </p>
              )}
              {exitoCorroborar && <p role="status" aria-live="polite">{exitoCorroborar}</p>}
              {errorCorroborar && <p role="alert" aria-live="polite">{errorCorroborar}</p>}

              {!caps.puedeEscribir ? (
                <div className="reportar-destino__alta">
                  <button
                    type="button"
                    className="reportar-destino__boton reportar-destino__boton--primario"
                    onClick={() => setVista('cuenta')}
                    disabled={enviando}
                  >
                    Crear cuenta y enviar
                  </button>
                  <p className="reportar-destino__nota">
                    lo que escribiste no se pierde: creás la cuenta (o entrás con la tuya) y el reporte se envía solo al terminar
                  </p>
                </div>
              ) : (
                <form onSubmit={(e: FormEvent) => { e.preventDefault(); void enviarReporte(); }}>
                  <button type="submit" className="reportar-destino__boton" disabled={enviando}>
                    {enviando ? "enviando…" : "enviar reporte"}
                  </button>
                </form>
              )}
              {errorEnvio && <p role="alert" aria-live="polite">{errorEnvio}</p>}
              <div className="reportar-destino__acciones">
                <button type="button" className="reportar-destino__boton" onClick={() => setPaso(2)} disabled={enviando}>Volver</button>
              </div>

              {alta && (
                <div className="reportar-destino__exito">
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
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default ReportarDestino;
