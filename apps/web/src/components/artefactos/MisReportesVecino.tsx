/**
 * DELocalSoy.AR — Pantallas 5 y 6 del recorrido vecino (P0, épica OPERATIVA
 * #724; especificación ratificada por la DH 2026-12-08):
 *
 * - EstadoReporteVoz: texto + glifo + color; el color NUNCA es la única
 *   señal (el glifo es decorativo, aria-hidden).
 * - CategoriaVoz: el nombre de la categoría en el vocabulario del nodo; el
 *   código interno nunca se muestra (WP-0.7).
 * - ReporteEstadoVista (pantalla 5): el estado de un reporte en lenguaje de
 *   vecino, con línea de tiempo de las transiciones selladas. Jamás muestra
 *   moderador_hash (identidad del moderador — Ley 25.326).
 * - MisReportesPanel (pantalla 6): tarjetas con estado y última justificación
 *   entre comillas; carga al entrar, con reintento honesto (patrón EV-118).
 *
 * Lógica existente, no reinventada: cliente.mios() y cliente.historial() ya
 * están en lib/artefactoA1.ts — 0 rutas nuevas, 0 dependencias nuevas.
 * Vocabulario: lib/estadosReporteVecino.ts (estado desconocido = null, se
 * declara «sin clasificar», jamás se asume — R15).
 */
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  ErrorA1,
  type CategoriaNodo,
  type ClienteA1,
  type ReporteMio,
  type TransicionReporte,
} from '../../lib/artefactoA1';
import { nombreCategoria, vocabulariosPorNodo } from '../../lib/categoriasReporte';
import { nombreDepartamento } from '../../lib/departamentos';
import { fechaReporte, ultimaJustificacion, vozEstadoReporte } from '../../lib/estadosReporteVecino';

function mensajeDe(e: unknown, porDefecto: string): string {
  return e instanceof Error ? e.message : porDefecto;
}

/** Estado en lenguaje de vecino: el texto lleva el significado, el glifo es
 * decorativo (aria-hidden) y el color acompaña (nunca única señal, 1.4.1). */
export function EstadoReporteVoz({ estado }: { estado: string }) {
  const voz = vozEstadoReporte(estado);
  if (voz === null) {
    return <span className="mis-reportes__estado">estado sin clasificar</span>;
  }
  return (
    <span className={'mis-reportes__estado mis-reportes__estado--' + voz.tokenColor}>
      <span aria-hidden="true" className="mis-reportes__glifo">
        {voz.glifo}
      </span>{' '}
      {voz.texto}
    </span>
  );
}

/** Categoría con el nombre que lee el vecino. Sin nombre se dice por qué:
 * todavía carga (undefined), no se pudo cargar (null) o el vocabulario del
 * nodo no la tiene (R15). */
export function CategoriaVoz({
  codigo,
  vocabulario,
}: {
  codigo: string;
  vocabulario: CategoriaNodo[] | null | undefined;
}) {
  if (vocabulario === undefined) return <>cargando la categoría…</>;
  if (vocabulario === null) return <>no se pudo cargar la categoría</>;
  return <>{nombreCategoria(codigo, vocabulario) ?? 'categoría sin nombre'}</>;
}

/** « · Caucete», o nada si el reporte no declara un departamento conocido. */
function lugarDe(nodoKey: string | null | undefined): string {
  const nombre = nombreDepartamento(nodoKey);
  return nombre === null ? '' : ' · ' + nombre;
}

export interface ReporteVistaBase {
  id: string;
  categoria: string;
  descripcion: string;
  estado: string;
  created_at: string;
  nodo_key?: string | null;
}

export interface PropsReporteEstadoVista {
  reporte: ReporteVistaBase;
  /** Transiciones selladas (de ReporteMio o de historial); null = sin dato. */
  transiciones: TransicionReporte[] | null;
  cargando?: boolean;
  error?: string | null;
  onReintentar?: () => void;
  notaIdempotente?: boolean;
  /** Sección extra bajo la línea de tiempo (p. ej. parecidos del alta). */
  children?: ReactNode;
  onVolver?: () => void;
}

export function ReporteEstadoVista({
  reporte,
  transiciones,
  cargando = false,
  error = null,
  onReintentar,
  notaIdempotente = false,
  children,
  onVolver,
}: PropsReporteEstadoVista) {
  return (
    <div className="reporte-estado" aria-labelledby="reporte-estado-titulo">
      <h4 id="reporte-estado-titulo">Estado de tu reporte</h4>
      <p className="reporte-estado__cabecera">
        <EstadoReporteVoz estado={reporte.estado} />
        {' · reportado el ' + fechaReporte(reporte.created_at)}
        {lugarDe(reporte.nodo_key)}
        {notaIdempotente ? ' · envío repetido sin duplicar' : ''}
      </p>
      <p className="reporte-estado__descripcion">{reporte.descripcion}</p>

      {cargando && <p role="status" aria-live="polite">cargando el recorrido del reporte…</p>}
      {error && (
        <p role="alert" aria-live="polite">
          {error}{' '}
          {onReintentar && (
            <button type="button" className="reporte-estado__boton" onClick={onReintentar}>
              Reintentar
            </button>
          )}
        </p>
      )}

      {transiciones !== null && transiciones.length === 0 && (
        <p className="reporte-estado__nota">
          tu reporte todavía no tiene movimientos: cuando el nodo lo revise, acá vas a ver cada paso y su justificación
        </p>
      )}

      {transiciones !== null && transiciones.length > 0 && (
        <ol className="reporte-estado__linea">
          {transiciones.map((t, i) => (
            <li key={i}>
              <span className="reporte-estado__cambio">
                <EstadoReporteVoz estado={t.estado_nuevo} />
                {' · ' + fechaReporte(t.occurred_at)}
              </span>
              {t.justificacion.trim() === '' ? (
                <p className="reporte-estado__justificacion reporte-estado__justificacion--vacia">
                  sin justificación declarada
                </p>
              ) : (
                <p className="reporte-estado__justificacion">“{t.justificacion}”</p>
              )}
            </li>
          ))}
        </ol>
      )}

      {children}
      {onVolver && (
        <button type="button" className="reporte-estado__boton" onClick={onVolver}>
          Volver
        </button>
      )}
    </div>
  );
}

export interface PropsMisReportesPanel {
  cliente: ClienteA1;
  onCrearCuenta: () => void;
  onVerDetalle: (reporte: ReporteMio) => void;
  onVolver: () => void;
}

/** Pantalla 6: lista de reportes propios con estado y última justificación.
 * Carga al entrar (1 intento + reintento con botón). Sin sesión declara el
 * requisito y ofrece crear cuenta acá mismo: sin callejón hacia Más. */
export function MisReportesPanel({ cliente, onCrearCuenta, onVerDetalle, onVolver }: PropsMisReportesPanel) {
  const [reportes, setReportes] = useState<ReporteMio[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sinSesion, setSinSesion] = useState(false);
  const [vocabularios, setVocabularios] = useState<Record<string, CategoriaNodo[] | null> | null>(null);

  const cargar = useCallback(() => {
    setCargando(true);
    setError(null);
    setSinSesion(false);
    void (async () => {
      try {
        setReportes(await cliente.mios());
      } catch (err) {
        setReportes(null);
        if (err instanceof ErrorA1 && err.codigo === 'credenciales') {
          setSinSesion(true);
        } else {
          setError(mensajeDe(err, 'no se pudieron cargar tus reportes'));
        }
      } finally {
        setCargando(false);
      }
    })();
  }, [cliente]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  /* Los reportes propios pueden ser de varios nodos y cada nodo tiene su
     vocabulario. La lista no espera: el nombre llega después. */
  useEffect(() => {
    if (reportes === null) return;
    let vigente = true;
    void vocabulariosPorNodo(cliente.categorias, reportes.map((r) => r.nodo_key)).then((v) => {
      if (vigente) setVocabularios(v);
    });
    return () => {
      vigente = false;
    };
  }, [cliente, reportes]);

  return (
    <div className="mis-reportes" aria-labelledby="mis-reportes-titulo">
      <h3 id="mis-reportes-titulo">Tus reportes</h3>
      {sinSesion && (
        <div>
          <p role="alert" aria-live="polite">para ver tus reportes necesitás entrar con tu cuenta</p>
          <button
            type="button"
            className="mis-reportes__boton mis-reportes__boton--primario"
            onClick={onCrearCuenta}
          >
            Crear cuenta o iniciar sesión
          </button>
        </div>
      )}
      {cargando && <p role="status" aria-live="polite">cargando tus reportes…</p>}
      {error && (
        <p role="alert" aria-live="polite">
          {error}{' '}
          <button type="button" className="mis-reportes__boton" onClick={cargar} disabled={cargando}>
            Reintentar
          </button>
        </p>
      )}
      {reportes !== null && reportes.length === 0 && (
        <p className="mis-reportes__nota">
          todavía no reportaste nada: cuando lo hagas, cada reporte aparece acá con su estado
        </p>
      )}
      {reportes !== null && reportes.length > 0 && (
        <ul className="mis-reportes__lista">
          {reportes.map((r) => {
            const justificacion = ultimaJustificacion(r.transiciones);
            return (
              <li key={r.id} className="mis-reportes__tarjeta">
                <p className="mis-reportes__tarjeta-cabecera">
                  <strong>
                    <CategoriaVoz
                      codigo={r.categoria}
                      vocabulario={vocabularios === null ? undefined : (vocabularios[r.nodo_key ?? ''] ?? null)}
                    />
                  </strong>{' '}
                  · <EstadoReporteVoz estado={r.estado} />
                </p>
                <p className="mis-reportes__fecha">
                  reportado el {fechaReporte(r.created_at)}
                  {lugarDe(r.nodo_key)}
                </p>
                {justificacion !== null && (
                  <p className="mis-reportes__justificacion">“{justificacion}”</p>
                )}
                <button type="button" className="mis-reportes__boton" onClick={() => onVerDetalle(r)}>
                  Ver el recorrido
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <button type="button" className="mis-reportes__boton" onClick={onVolver}>
        Volver a reportar
      </button>
    </div>
  );
}
