// REF-R10a (#670, épica REF #633): capa Relevamiento en MODO LECTURA para
// TODAS las sesiones (decisión DH 2026-11-29, opción C — separación de
// #643 en R10a lectura / R10b formulario). El formulario NO vive acá:
// exige práctica acreditada (PIZ-R7/EV-121) y se anuncia en claro sin
// bloquear la lectura (R15). Datos: GET /api/nodos/:key/accesibilidad
// (NCAP-R5 #157) con DatoConFuente/PieDeFuente (REF-R5), estados honestos
// (0 confirmado ≠ null, R15), aria-live 4.1.3 (patrón EV-122), touch
// targets 44 px (ADR-061) y lenguaje de producto sin códigos (REF-R4).
// Jamás puntajes globales: conteo con cobertura y fecha (R5/ADR-036).

import { useEffect, useState } from 'react';
import {
  cargarAccesibilidadLectura,
  ErrorRelevamiento,
  type AccesibilidadLectura,
} from '../../lib/relevamientoLectura';
import { DatoConFuente } from '../base/DatoConFuente';
import { PieDeFuente } from '../base/PieDeFuente';

type EstadoSuperficie = 'cargando' | 'ok' | 'noencontrado' | 'sinconexion';

const MENSAJES_SUPERFICIE: Record<EstadoSuperficie, string> = {
  cargando: 'cargando la capa de relevamiento…',
  ok: '',
  noencontrado: 'el nodo no fue encontrado en el dashboard de accesibilidad (HTTP 404)',
  sinconexion: 'sin conexión a la plataforma en este momento',
};

export interface RelevamientoLecturaPanelProps {
  /** Clave del nodo actual (estado de navegación de App, no sesión). */
  nodoKey: string;
}

export function RelevamientoLecturaPanel({ nodoKey }: RelevamientoLecturaPanelProps) {
  const [lectura, setLectura] = useState<AccesibilidadLectura | null>(null);
  const [estado, setEstado] = useState<EstadoSuperficie>('cargando');

  useEffect(() => {
    let vivo = true;
    setEstado('cargando');
    setLectura(null);
    cargarAccesibilidadLectura(nodoKey)
      .then((datos) => {
        if (vivo) {
          setLectura(datos);
          setEstado('ok');
        }
      })
      .catch((e: unknown) => {
        if (vivo) {
          setEstado(e instanceof ErrorRelevamiento && e.codigo === 'nodo' ? 'noencontrado' : 'sinconexion');
        }
      });
    return () => {
      vivo = false;
    };
  }, [nodoKey]);

  const tramos = lectura?.tramos_vereda ?? null;
  const cobertura =
    tramos && typeof tramos.con_relevamiento === 'number' && typeof tramos.priorizados === 'number'
      ? { con: tramos.con_relevamiento, total: tramos.priorizados }
      : null;
  const fuenteLabel =
    lectura && lectura.features_por_fuente.length > 0
      ? lectura.features_por_fuente.map((f) => f.fuente).join(', ')
      : null;
  const pieCobertura =
    tramos === null
      ? null
      : [tramos.cobertura, tramos.cautela].filter((t): t is string => typeof t === 'string' && t.length > 0).join(' · ') || null;

  return (
    <section className="relevamiento-lectura card" id="relevamiento-lectura" aria-labelledby="relevamiento-lectura-titulo">
      <h2 id="relevamiento-lectura-titulo">Relevamiento de tramos (lectura)</h2>
      <p className="relevamiento-lectura__intro">
        La capa de relevamiento de tramos se lee con cualquier sesión, con o sin práctica acreditada.
      </p>
      <p role="status" aria-live="polite" className="relevamiento-lectura__estado">
        {MENSAJES_SUPERFICIE[estado]}
      </p>
      {estado === 'ok' && tramos && (
        <>
          <DatoConFuente
            etiqueta="Tramos con relevamiento"
            valor={tramos.con_relevamiento}
            unidad={tramos.con_relevamiento === 1 ? 'tramo' : 'tramos'}
            fuenteLabel={fuenteLabel}
            fechaCorte={tramos.fecha_corte}
            cobertura={cobertura}
            pie={pieCobertura}
          />
          <DatoConFuente
            etiqueta="Tramos priorizados del anuncio municipal"
            valor={tramos.priorizados}
            unidad="tramos"
            fuenteLabel={fuenteLabel}
            fechaCorte={tramos.fecha_corte}
          />
          <a className="relevamiento-lectura__enlace" href="#mapa">
            Ver la capa en el mapa
          </a>
        </>
      )}
      <p className="relevamiento-lectura__aviso">
        El formulario de relevamiento exige práctica acreditada y llega en la etapa siguiente: la lectura de la
        capa está siempre disponible y nunca se bloquea.
      </p>
      {lectura?.regla && <PieDeFuente texto={lectura.regla} />}
    </section>
  );
}
