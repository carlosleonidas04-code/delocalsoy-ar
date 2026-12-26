/**
 * DELocalSoy.AR — Portal público consolidador (RFC-059 #597, épica OBJE-CAMPUS #531).
 *
 * La cara institucional honesta de la plataforma en una sola vista, FUERA de
 * #lab (entrada nueva en NavDestinos vía el destino 'portal'). Frontend puro:
 * 0 rutas nuevas, openapi intacta.
 * - Qué es: reuso de InicioQueEs (texto de productoTexto, fuente única DH).
 * - Cómo funciona: estados honestos R15 — null ≠ 0, la brecha se ve.
 * - Qué cubre y qué NO: vacíos declarados por módulo (R15).
 * - Servicio informativo y avisos vigentes: reuso de ServicioInformativoPanel
 *   (LIC-R8 / NC-R5) — el aviso lleva fuente y caducidad; jamás publica opinión.
 * - Transparencia: REFERENCIA la capa de Transparencia (#lab) y
 *   docs/EVIDENCIA.md — jamás re-acredita.
 * - Reputación JAMÁS puntuable (anti-ranking R5/ADR-036): sin estrellas,
 *   calificaciones, likes ni rankings; la reputación de la plataforma ES su
 *   trazabilidad pública.
 * - Sin blog en v1 (decisión DH futura); sin formularios de contacto (PII).
 * WCAG 2.2 AA con la compuerta de #581: foco visible heredado, headings
 * jerárquicos, lista semántica, enlace real (hash nativo), sin solo-color.
 * Estilos: SOLO tokens/clases existentes (.card) — el refinamiento estético
 * va por el flujo agent-google aparte (patrón ServicioInformativoPanel).
 */
import './datos/datos.css';
import { InicioQueEs } from './InicioQueEs';
import { PedidosDPVPanel } from './PedidosDPVPanel';
import { AmenazasPanel } from './AmenazasPanel';
import { InfraestructuraMovilidadPanel } from './InfraestructuraMovilidadPanel';
import { MediadoresPanel } from './MediadoresPanel';
import { PpsPanel } from './PpsPanel';
import { SaludUrbanaPanel } from './SaludUrbanaPanel';
import { ProductoAltaPanel } from './ProductoAltaPanel';
import { CorredoresPanel } from './CorredoresPanel';
import { PatrimonioPublicoPanel } from './PatrimonioPublicoPanel';
import { ServicioInformativoPanel } from './ServicioInformativoPanel';
import { DelocalSoyBrandLockup } from '../lib/DelocalSoyBrand';
import {
  PORTAL_COMO_FUNCIONA,
  PORTAL_REPUTACION,
  PORTAL_TRANSPARENCIA,
  PORTAL_VACIOS,
} from '../lib/productoTexto';
import type { DataSource } from '../lib/dataSource';

export function PortalPanel({ dataSource, lugarId }: { dataSource: DataSource; lugarId: string | null }) {
  return (
    <div className="portal" aria-label="Portal institucional de la plataforma">
      <section className="card" data-state="ok" aria-label="Identidad DELocalSoy.AR">
        <DelocalSoyBrandLockup variant="portal-hero" />
      </section>

      <InicioQueEs />

      <section className="card" data-state="ok">
        <h2>Dónde está la plataforma</h2>
        <p>
          <a className="datos-enlace" href="#/territorio">
            Ver los 19 departamentos y en qué estado está cada uno
          </a>
        </p>
      </section>

      <section className="card" data-state="ok">
        <h2>Cómo funciona</h2>
        <p>{PORTAL_COMO_FUNCIONA}</p>
      </section>

      <section className="card" data-state="ok">
        <h2>Qué cubre y qué NO</h2>
        <p>Cada módulo declara su vacío: lo que falta se ve, no se estima.</p>
        <ul>
          {PORTAL_VACIOS.map((v) => (
            <li key={v.modulo}>
              <strong>{v.modulo}</strong> — cubre: {v.cubre}. No cubre: {v.noCubre}.
            </li>
          ))}
        </ul>
      </section>

      <section className="card" data-state="ok">
        <h2>Servicio informativo y avisos vigentes</h2>
        <p>
          Los avisos llegan con su fuente y su fecha: la plataforma traduce, jamás
          alerta — el sistema oficial de emergencias sigue siendo el canal de siempre.
        </p>
        <ServicioInformativoPanel dataSource={dataSource} />
      </section>

      <section className="card" data-state="ok">
        <h2>Pedidos al DPV del nodo Iglesia</h2>
        <p>
          Qué le pide la comunidad al organismo vial y qué respondió: tablero público
          con el estado efectivo de cada pedido y su seguimiento. Piloto en el nodo
          Iglesia (decisión de la Dirección Humana del 5 de diciembre de 2026).
        </p>
        <PedidosDPVPanel />
      </section>

      <section className="card" data-state="ok">
        <h2>Patrimonio del nodo</h2>
        <p>
          La declaratoria y las reglas de acceso de cada activo patrimonial, más el
          testimonio fechado de la comunidad sobre su estado. La plataforma no
          diagnostica: sin informe técnico oficial no hay estado verificado.
        </p>
        <PatrimonioPublicoPanel lugarId={lugarId} />
      </section>

      <section className="card" data-state="ok">
        <h2>Corredores del nodo Capital (hipótesis v0.1)</h2>
        <p>
          La red de movilidad modelada como hipótesis de diseño: corredores,
          hitos y segmentos con sus fuentes. Sin traza dibujada: la red es
          relacional y el status declara qué es hipótesis y qué es oficial.
        </p>
        <CorredoresPanel />
      </section>

      <section className="card" data-state="ok">
        <h2>Amenaza sísmica (referencia INPRES)</h2>
        <p>
          Capas declaradas en el vocabulario y su procedencia cuando hay ingesta
          publicada. Metadatos, jamás evaluación de vulnerabilidad: sin fuente
          ingestada no hay capa publicada, y eso se ve.
        </p>
        <AmenazasPanel />
      </section>

      <section className="card" data-state="ok">
        <h2>Ofrecé un producto de un activo</h2>
        <p>
          Con tu cuenta vecina podés ofrecer un producto vinculado a un activo
          aprobado (una huerta, un taller, un emprendimiento). La oferta nace
          en revisión y la publica la moderación: jamás es pública de inmediato.
        </p>
        <ProductoAltaPanel />
      </section>

      <section className="card" data-state="ok">
        <h2>Infraestructura y movilidad del nodo</h2>
        <p>
          Obras viales por estado del ciclo, puntos críticos corroborados por la
          comunidad, paradas y brechas SOS, más la accesibilidad peatonal. Conteos
          con cobertura y fecha: jamás puntajes globales (el anuncio no es obra).
        </p>
        <InfraestructuraMovilidadPanel />
      </section>

      <section className="card" data-state="ok">
        <h2>Mediadores comunitarios</h2>
        <p>
          Quiénes median los reportes territoriales de cada nodo: alias comunitario
          con aval de asamblea o comisión vecinal. Sin nombres ni contactos; el
          registro nace vacío hasta que la asamblea ratifique.
        </p>
        <MediadoresPanel />
      </section>

      <section className="card" data-state="ok">
        <h2>Proyectos de práctica supervisada (PPS)</h2>
        <p>
          Proyectos de práctica del campus universitario declarados por la curaduría
          institucional sobre la red de convenios real, con su estado y su corpus
          de referencia. Orden cronológico por fecha de alta: estados, jamás
          puntajes (anti-ranking).
        </p>
        <PpsPanel />
      </section>

      <section className="card" data-state="ok">
        <h2>Salud urbana y coberturas institucionales</h2>
        <p>
          Indicadores oficiales de salud por nodo (solo agregados federados, sin
          datos de personas), más la cobertura de convenios institucionales y de
          avisos públicos. Sin valor publicado no hay número y la cobertura es
          conteo, jamás ranking.
        </p>
        <SaludUrbanaPanel />
      </section>

      <section className="card" data-state="ok">
        <h2>Transparencia</h2>
        <p>{PORTAL_TRANSPARENCIA}</p>
        <p>
          <a href="#lab">Ir a la capa de Transparencia</a>
        </p>
        <p>
          <a href="#/comprobar">Comprobar un registro</a>
        </p>
      </section>

      <section className="card" data-state="ok">
        <h2>Nuestra reputación no se puntúa</h2>
        <p>{PORTAL_REPUTACION}</p>
      </section>
    </div>
  );
}

export default PortalPanel;
