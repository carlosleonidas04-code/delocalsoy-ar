// REF-R10b (#669, épica REF #633): formulario de relevamiento de tramos bajo
// práctica acreditada (LIC-03, Opción B — la compuerta DL-7 real vive en la
// API, LIC-R3 #452: 403 sin sello). Montado DENTRO del panel de lectura
// R10a, en el destino «Más»: App.tsx queda intacto. La sesión manda
// (PIZ-R7/EV-121): con sello → wizard de 3 pasos espejo de ReportarDestino;
// sin sello o sin dato → aviso en claro, la capa de arriba sigue legible
// para todas las sesiones (R15). Las 4 dimensiones son TEXTO descriptivo del
// ESPACIO — jamás puntajes (R5/ADR-036) — y «No lo sé» es una declaración
// explícita que viaja como texto, nunca un «No» (contrato de fichas v1.2).
// aria-live 4.1.3 (patrón EV-122), touch 44 px (ADR-061), 360 px, lenguaje
// de producto sin códigos (REF-R4).

import { useEffect, useMemo, useState } from 'react';
import { useSesion } from '../artefactos/SesionProvider';
import { CLAVE_TOKEN_SESION } from '../../lib/sesion';
import {
  crearClienteA1,
  type AltaReporte,
  type CategoriaNodo,
  type FeatureNodo,
} from '../../lib/artefactoA1';
import {
  FRASE_NO_LO_SE,
  TIPOS_EVIDENCIA_RELEVAMIENTO,
  armaPayloadRelevamiento,
  estadoFormularioSegunSesion,
  hoyISO,
  mensajeDeEnvioRelevamiento,
  textoExitoRelevamiento,
  validarPasoFormulario,
  type DatosRelevamientoFormulario,
} from '../../lib/relevamientoFormulario';

export interface RelevamientoFormularioPanelProps {
  /** Clave del nodo actual (estado de navegación de App, no sesión). */
  nodoKey: string;
}

const DATOS_VACIOS: DatosRelevamientoFormulario = {
  tramoId: '',
  tramoLat: null,
  tramoLng: null,
  fecha: '',
  categoria: '',
  descripcion: '',
  metodo: '',
  funcional: '',
  seguridad: '',
  confort: '',
  destino: '',
  evidenciaTipo: '',
  evidenciaDescripcion: '',
  evidenciaUrl: '',
};

const DIMENSIONES: ReadonlyArray<{ clave: 'funcional' | 'seguridad' | 'confort' | 'destino'; etiqueta: string; ejemplo: string }> = [
  { clave: 'funcional', etiqueta: 'Funcional', ejemplo: 'ej.: vereda transitable, uso peatonal constante' },
  { clave: 'seguridad', etiqueta: 'Seguridad', ejemplo: 'ej.: falta iluminación en el tramo nocturno' },
  { clave: 'confort', etiqueta: 'Confort', ejemplo: 'ej.: sin bancos ni sombra en el tramo' },
  { clave: 'destino', etiqueta: 'Destinos', ejemplo: 'ej.: conecta la escuela con la parada de colectivo' },
];

export function RelevamientoFormularioPanel({ nodoKey }: RelevamientoFormularioPanelProps) {
  const { estado, refrescar } = useSesion();
  const cliente = useMemo(
    () =>
      crearClienteA1({
        transporte: (ruta, init) => fetch(ruta, init),
        token: () => window.localStorage.getItem(CLAVE_TOKEN_SESION),
      }),
    []
  );

  const modoSesion = estadoFormularioSegunSesion(estado);
  const [tramos, setTramos] = useState<FeatureNodo[] | null>(null);
  const [estadoTramos, setEstadoTramos] = useState<'cargando' | 'ok' | 'error'>('cargando');
  const [categorias, setCategorias] = useState<CategoriaNodo[] | null>(null);
  const [estadoCategorias, setEstadoCategorias] = useState<'cargando' | 'ok' | 'error'>('cargando');
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [datos, setDatos] = useState<DatosRelevamientoFormulario>(DATOS_VACIOS);
  const [erroresPaso, setErroresPaso] = useState<string[]>([]);
  const [mensajeVivo, setMensajeVivo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [alta, setAlta] = useState<AltaReporte | null>(null);

  useEffect(() => {
    if (modoSesion !== 'con_sello') {
      return;
    }
    let vivo = true;
    setEstadoTramos('cargando');
    cliente
      .features(nodoKey)
      .then((lista) => {
        if (vivo) {
          setTramos(lista.filter((f) => f.layer === 'sidewalks' || f.layer === 'hydrology'));
          setEstadoTramos('ok');
        }
      })
      .catch(() => {
        if (vivo) setEstadoTramos('error');
      });
    setEstadoCategorias('cargando');
    cliente
      .categorias(nodoKey)
      .then((lista) => {
        if (vivo) {
          setCategorias(lista);
          setEstadoCategorias('ok');
        }
      })
      .catch(() => {
        if (vivo) setEstadoCategorias('error');
      });
    return () => {
      vivo = false;
    };
  }, [cliente, modoSesion, nodoKey]);

  const hoy = hoyISO();
  const tramo = (tramos ?? []).find((t) => t.id === datos.tramoId) ?? null;

  const actualizar = (cambios: Partial<DatosRelevamientoFormulario>) => {
    setDatos((previos) => ({ ...previos, ...cambios }));
  };

  const elegirTramo = (id: string) => {
    const elegido = (tramos ?? []).find((t) => t.id === id) ?? null;
    setDatos((previos) => ({
      ...previos,
      tramoId: id,
      tramoLat: elegido && elegido.lat !== null ? elegido.lat : null,
      tramoLng: elegido && elegido.lng !== null ? elegido.lng : null,
    }));
  };

  const avanzar = () => {
    const errores = validarPasoFormulario(paso, datos, hoy);
    if (errores.length > 0) {
      setErroresPaso(errores);
      setMensajeVivo('faltan datos para avanzar al paso siguiente');
      return;
    }
    setErroresPaso([]);
    const siguiente = (paso === 1 ? 2 : 3) as 1 | 2 | 3;
    setPaso(siguiente);
    setMensajeVivo('paso ' + siguiente + ' de 3');
  };

  const volver = () => {
    setErroresPaso([]);
    const anterior = (paso === 3 ? 2 : 1) as 1 | 2 | 3;
    setPaso(anterior);
    setMensajeVivo('paso ' + anterior + ' de 3');
  };

  const publicar = () => {
    const errores = [
      ...validarPasoFormulario(1, datos, hoy),
      ...validarPasoFormulario(2, datos, hoy),
      ...validarPasoFormulario(3, datos, hoy),
    ];
    if (errores.length > 0) {
      setErroresPaso(errores);
      setMensajeVivo('faltan datos antes de publicar');
      return;
    }
    setErroresPaso([]);
    setEnviando(true);
    setErrorEnvio(null);
    setAlta(null);
    cliente
      .crearReporte(armaPayloadRelevamiento(nodoKey, datos))
      .then((respuesta) => {
        setAlta(respuesta);
        setMensajeVivo(textoExitoRelevamiento(respuesta.idempotente));
      })
      .catch((e: unknown) => {
        setErrorEnvio(mensajeDeEnvioRelevamiento(e));
        setMensajeVivo('el envío fue rechazado');
      })
      .finally(() => {
        setEnviando(false);
      });
  };

  if (modoSesion !== 'con_sello') {
    const aviso =
      modoSesion === 'sin_sesion'
        ? 'El relevamiento de tramos exige una sesión iniciada con práctica acreditada (LIC-03). Iniciá sesión y volvé acá: la capa de arriba se lee con cualquier sesión, con o sin la acreditación.'
        : modoSesion === 'sin_sello'
          ? 'Tu sesión no tiene la práctica acreditada (LIC-03, Opción B: el sello vive en la cuenta). El relevamiento de tramos lo ejecuta un practicante acreditado; la lectura de la capa sigue disponible arriba.'
          : 'La plataforma no registra todavía si tu cuenta tiene la práctica acreditada. Actualizá tu sesión para traer el dato real: hasta entonces el formulario no se muestra, para no enviarte a un rechazo evitable.';
    return (
      <div className="relevamiento-formulario" id="relevamiento-formulario" aria-labelledby="relevamiento-formulario-titulo">
        <h3 id="relevamiento-formulario-titulo" className="relevamiento-formulario__titulo">
          Relevar un tramo
        </h3>
        <p className="relevamiento-formulario__aviso">{aviso}</p>
        {modoSesion === 'sin_dato' && (
          <div className="relevamiento-formulario__acciones">
            <button type="button" className="relevamiento-formulario__boton" onClick={() => { setMensajeVivo(''); refrescar().catch(() => setMensajeVivo('No pudimos actualizar tu sesión. Probá de nuevo en un momento.')); }}>
              Actualizar mi sesión
            </button>
            <p role="status">{mensajeVivo}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relevamiento-formulario" id="relevamiento-formulario" aria-labelledby="relevamiento-formulario-titulo">
      <h3 id="relevamiento-formulario-titulo" className="relevamiento-formulario__titulo">
        Relevar un tramo
      </h3>
      <p role="status" aria-live="polite" className="relevamiento-formulario__estado">
        {mensajeVivo === '' ? 'paso ' + paso + ' de 3' : mensajeVivo}
      </p>

      {paso === 1 && (
        <>
          <div className="relevamiento-formulario__campo">
            <label className="relevamiento-formulario__etiqueta" htmlFor="relevamiento-formulario-tramo">
              Tramo relevado (capa sidewalks o hydrology)
            </label>
            {estadoTramos === 'cargando' && (
              <p className="relevamiento-formulario__aviso">cargando los tramos del nodo…</p>
            )}
            {estadoTramos === 'error' && (
              <p className="relevamiento-formulario__error">
                No se pudo leer la capa de tramos en este momento. Volvé a intentar más tarde.
              </p>
            )}
            {estadoTramos === 'ok' && (
              <select
                id="relevamiento-formulario-tramo"
                className="relevamiento-formulario__entrada"
                value={datos.tramoId}
                onChange={(e) => elegirTramo(e.target.value)}
              >
                <option value="">Elegí el tramo que relevaste…</option>
                {(tramos ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {(t.titulo !== '' ? t.titulo : t.id) + ' [' + t.layer + '] — ' + t.estado}
                  </option>
                ))}
              </select>
            )}
          </div>
          {tramo !== null && (
            <p className="relevamiento-formulario__tramo">
              {'Estado: ' + tramo.estado + ' · Fuente: ' + tramo.fuente_label + (tramo.lat !== null && tramo.lng !== null ? ' · Punto: sí' : ' · Punto: sin coordenadas en la capa')}
            </p>
          )}
          {tramo !== null && (tramo.lat === null || tramo.lng === null) && (
            <p className="relevamiento-formulario__error">
              El tramo elegido no tiene punto asociado en la capa: el relevamiento exige coordenadas reales y no
              se simulan. Elegí otro tramo.
            </p>
          )}
          <div className="relevamiento-formulario__campo">
            <label className="relevamiento-formulario__etiqueta" htmlFor="relevamiento-formulario-fecha">
              Fecha del relevamiento
            </label>
            <input
              id="relevamiento-formulario-fecha"
              className="relevamiento-formulario__entrada"
              type="date"
              max={hoy}
              value={datos.fecha}
              onChange={(e) => actualizar({ fecha: e.target.value })}
            />
          </div>
          {erroresPaso.length > 0 && (
            <ul className="relevamiento-formulario__error">
              {erroresPaso.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          <div className="relevamiento-formulario__acciones">
            <button type="button" className="relevamiento-formulario__boton" onClick={avanzar}>
              Siguiente
            </button>
          </div>
        </>
      )}

      {paso === 2 && (
        <>
          <div className="relevamiento-formulario__campo">
            <label className="relevamiento-formulario__etiqueta" htmlFor="relevamiento-formulario-categoria">
              Categoría (vocabulario del nodo)
            </label>
            {estadoCategorias === 'cargando' && (
              <p className="relevamiento-formulario__aviso">cargando el vocabulario del nodo…</p>
            )}
            {estadoCategorias === 'error' && (
              <p className="relevamiento-formulario__error">
                No se pudo leer el vocabulario del nodo en este momento.
              </p>
            )}
            {estadoCategorias === 'ok' && (
              <select
                id="relevamiento-formulario-categoria"
                className="relevamiento-formulario__entrada"
                value={datos.categoria}
                onChange={(e) => actualizar({ categoria: e.target.value })}
              >
                <option value="">Elegí la categoría…</option>
                {(categorias ?? []).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label + ' (' + c.code + ')'}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="relevamiento-formulario__campo">
            <label className="relevamiento-formulario__etiqueta" htmlFor="relevamiento-formulario-descripcion">
              Descripción del relevamiento
            </label>
            <input
              id="relevamiento-formulario-descripcion"
              className="relevamiento-formulario__entrada"
              type="text"
              maxLength={2000}
              value={datos.descripcion}
              onChange={(e) => actualizar({ descripcion: e.target.value })}
              placeholder="Título que resume el relevamiento del tramo"
            />
          </div>
          <div className="relevamiento-formulario__campo">
            <label className="relevamiento-formulario__etiqueta" htmlFor="relevamiento-formulario-metodo">
              Método del relevamiento
            </label>
            <input
              id="relevamiento-formulario-metodo"
              className="relevamiento-formulario__entrada"
              type="text"
              maxLength={200}
              value={datos.metodo}
              onChange={(e) => actualizar({ metodo: e.target.value })}
              placeholder="¿Cómo relevaste? ej.: recorrido a pie con planilla"
            />
          </div>
          {DIMENSIONES.map((d) => (
            <div key={d.clave} className="relevamiento-formulario__campo">
              <label className="relevamiento-formulario__etiqueta" htmlFor={"relevamiento-formulario-" + d.clave}>
                {"Dimensión: " + d.etiqueta}
              </label>
              <textarea
                id={"relevamiento-formulario-" + d.clave}
                className="relevamiento-formulario__area"
                maxLength={1000}
                value={datos[d.clave]}
                onChange={(e) => actualizar({ [d.clave]: e.target.value } as Partial<DatosRelevamientoFormulario>)}
                placeholder={d.ejemplo}
              />
              <div className="relevamiento-formulario__acciones">
                <button
                  type="button"
                  className="relevamiento-formulario__noLoSe"
                  onClick={() => actualizar({ [d.clave]: FRASE_NO_LO_SE } as Partial<DatosRelevamientoFormulario>)}
                >
                  No lo sé
                </button>
              </div>
            </div>
          ))}
          <p className="relevamiento-formulario__aviso">
            Las cuatro dimensiones describen el ESPACIO público, con texto: nunca puntajes de accesibilidad ni de
            personas.
          </p>
          {erroresPaso.length > 0 && (
            <ul className="relevamiento-formulario__error">
              {erroresPaso.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          <div className="relevamiento-formulario__acciones">
            <button type="button" className="relevamiento-formulario__boton" onClick={volver}>
              Volver
            </button>
            <button type="button" className="relevamiento-formulario__boton" onClick={avanzar}>
              Siguiente
            </button>
          </div>
        </>
      )}

      {paso === 3 && (
        <>
          <div className="relevamiento-formulario__campo">
            <label className="relevamiento-formulario__etiqueta" htmlFor="relevamiento-formulario-evidencia-tipo">
              Evidencia (obligatoria)
            </label>
            <select
              id="relevamiento-formulario-evidencia-tipo"
              className="relevamiento-formulario__entrada"
              value={datos.evidenciaTipo}
              onChange={(e) => actualizar({ evidenciaTipo: e.target.value })}
            >
              <option value="">Elegí el tipo de evidencia…</option>
              {TIPOS_EVIDENCIA_RELEVAMIENTO.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.etiqueta}
                </option>
              ))}
            </select>
          </div>
          <div className="relevamiento-formulario__campo">
            <label className="relevamiento-formulario__etiqueta" htmlFor="relevamiento-formulario-evidencia-desc">
              Descripción de la evidencia
            </label>
            <textarea
              id="relevamiento-formulario-evidencia-desc"
              className="relevamiento-formulario__area"
              maxLength={1000}
              value={datos.evidenciaDescripcion}
              onChange={(e) => actualizar({ evidenciaDescripcion: e.target.value })}
              placeholder="¿Qué documenta la evidencia?"
            />
          </div>
          <div className="relevamiento-formulario__campo">
            <label className="relevamiento-formulario__etiqueta" htmlFor="relevamiento-formulario-evidencia-url">
              Enlace de la evidencia (opcional)
            </label>
            <input
              id="relevamiento-formulario-evidencia-url"
              className="relevamiento-formulario__entrada"
              type="url"
              value={datos.evidenciaUrl}
              onChange={(e) => actualizar({ evidenciaUrl: e.target.value })}
              placeholder="https://…"
            />
          </div>
          <div>
            <p className="relevamiento-formulario__resumen">
              <strong>Tramo:</strong> {tramo !== null && tramo.titulo !== '' ? tramo.titulo : datos.tramoId}
            </p>
            <p className="relevamiento-formulario__resumen">
              <strong>Fecha:</strong> {datos.fecha}
            </p>
            <p className="relevamiento-formulario__resumen">
              <strong>Categoría:</strong> {datos.categoria}
            </p>
            <p className="relevamiento-formulario__resumen">
              <strong>Funcional:</strong> {datos.funcional}
            </p>
            <p className="relevamiento-formulario__resumen">
              <strong>Seguridad:</strong> {datos.seguridad}
            </p>
            <p className="relevamiento-formulario__resumen">
              <strong>Confort:</strong> {datos.confort}
            </p>
            <p className="relevamiento-formulario__resumen">
              <strong>Destinos:</strong> {datos.destino}
            </p>
            <p className="relevamiento-formulario__resumen">
              <strong>Evidencia:</strong> {datos.evidenciaTipo + ' — ' + datos.evidenciaDescripcion}
            </p>
          </div>
          <p className="relevamiento-formulario__aviso">
            Al publicar, el relevamiento nace «received» y la moderación es la validación: relevar un tramo no lo
            declara reparado ni mejorado.
          </p>
          {erroresPaso.length > 0 && (
            <ul className="relevamiento-formulario__error">
              {erroresPaso.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          {errorEnvio !== null && (
            <p className="relevamiento-formulario__error" role="alert">
              {errorEnvio}
            </p>
          )}
          {alta !== null && (
            <p className="relevamiento-formulario__exito">{textoExitoRelevamiento(alta.idempotente)}</p>
          )}
          <div className="relevamiento-formulario__acciones">
            <button type="button" className="relevamiento-formulario__boton" onClick={volver} disabled={enviando}>
              Volver
            </button>
            <button type="button" className="relevamiento-formulario__boton" onClick={publicar} disabled={enviando}>
              {enviando ? 'publicando…' : 'Publicar relevamiento'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}