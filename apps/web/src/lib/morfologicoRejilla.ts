// LIC-05 LABORATORIO DE FUTUROS — MORF-R4: rejilla viva (#735).
// Paso M7 del método (Zwicky/GBN, Godet/Ritchey): interpretar de vuelta al
// sistema. El campo del Laboratorio no es una plancha: se revisa contra
// eventos territoriales programados (boletín ICAA, ventana de deshielo) y
// cada actualización de estado se registra con FUENTE Y FECHA. Esta lib es
// la FUENTE ÚNICA de verdad de la rejilla: el panel es presentación pura y
// jamás trae datos de servidor.
//
// REGLAS heredadas de MORF-R1/R2/R3: anti-ranking; R15 (el vacío se
// declara, null ≠ 0); sin ingesta de servidor en v0.x (el registro vive en
// la fuente única y se versiona por PR — la federación de datos es un
// slice posterior). NINGUNA actualización se registra sin fuente con fecha.

import { DIMENSIONES, type Episteme } from './morfologico';

export const REGLA_REJILLA =
  'El campo morfológico se revisa contra eventos territoriales reales: cuando un evento contrasta un estado, la actualización se registra con fuente y fecha, y la etiqueta epistémica puede pasar de hipótesis a evidenciado, corregirse o declararse vacía. Sin fuente con fecha no hay actualización: el campo no se mueve por impresiones.';

export interface EventoRevision {
  /** Clave del evento. */
  id: string;
  nombre: string;
  descripcion: string;
  /** Ventana temporal declarada (meses o fecha de corte). */
  ventana: string;
  /** Dimensiones cuyo estado se contrasta con este evento. */
  contrasta: readonly string[];
  /** Ancla: módulo, boletín o decisión que porta el dato. */
  ancla: string;
}

export const EVENTOS_REVISION: readonly EventoRevision[] = [
  {
    id: 'icaa-diciembre',
    nombre: 'Boletín hídrico ICAA de diciembre',
    descripcion:
      'El boletín del Instituto Interjurisdiccional de las Cuencas cierra el año hídrico: define si el banco de agua cordillerano confirma la aridización, la oscilación o el exceso, y mueve el estado del agua que todo el campo lee.',
    ventana: 'diciembre (anual)',
    contrasta: ['D1', 'D2'],
    ancla: 'Boletín ICAA — ventana de contraste diciembre 2026/27 ratificada por la DH (02/12/2026)',
  },
  {
    id: 'deshielo-primaveral',
    nombre: 'Ventana de deshielo',
    descripcion:
      'La ventana de deshielo es el test empírico del riesgo: si el frente de alta montaña se comporta como el diseño hipotetiza, los estados de vigilancia y aluvión se contrastan con lo observado en los cauces.',
    ventana: 'primavera-verano (octubre a enero)',
    contrasta: ['D1', 'D3'],
    ancla: 'M-ALUVIÓN — cascada de referencia 1944 y monitoreo vigente',
  },
  {
    id: 'cierre-pasos-invernal',
    nombre: 'Cierre invernal de pasos',
    descripcion:
      'Los cierres de Agua Negra y los cruces cordilleranos confirman o corrigen el estado de los corredores: el régimen seasonal del paso es el dato que distingue corredores parciales de corredores abiertos.',
    ventana: 'invierno (junio a septiembre)',
    contrasta: ['D2', 'D6'],
    ancla: 'M-RN150 / Agua Negra en fase conditional (fuente oficial con fecha)',
  },
];

export interface ActualizacionCampo {
  /** Fecha ISO de la actualización (AAAA-MM-DD). */
  fecha: string;
  /** Dimensión actualizada, o 'campo' para actos sobre el conjunto. */
  dimension: string;
  /** Estado alcanzado o revisado (opcional en actos de conjunto). */
  estado?: string;
  /** Qué cambió en la etiqueta epistémica o en el contenido del estado. */
  cambio: string;
  /** Fuente con fecha: sin fuente no hay actualización (R4/R15). */
  fuente: string;
}

export const REGISTRO_ACTUALIZACIONES: readonly ActualizacionCampo[] = [
  {
    fecha: '2026-12-02',
    dimension: 'campo',
    cambio: 'Campo morfológico v0.2 ratificado por la DH: 12 dimensiones (10 base + 2 transversales nutrientes), espacio bruto 885.735, lote MORF-R1..R4 aprobado para aterrizaje.',
    fuente: 'Mandato DH 02/12/2026 — issue #735 (diseño-first) y PRs #738/#739/#740',
  },
  {
    fecha: '2026-12-02',
    dimension: 'D1',
    estado: 'agua-exceso',
    cambio: 'Evidenciado: el régimen de exceso transitorio queda acreditado como estado actual del agua contra la infraestructura de sequía.',
    fuente: 'Ventana de deshielo 2026 — módulo M-ALUVIÓN (ancla del campo)',
  },
  {
    fecha: '2026-12-02',
    dimension: 'D3',
    estado: 'riesgo-vigilancia-prestada',
    cambio: 'Evidenciado: la vigilancia del riesgo depende de informes mineros (aviso medido en minutos), con la tensión documentada en la matriz de consistencia.',
    fuente: 'M-ALUVIÓN — vigilancia prestada (módulo aterrizado, épica #685)',
  },
  {
    fecha: '2026-12-02',
    dimension: 'D4',
    estado: 'demo-dispersion-este',
    cambio: 'Evidenciado: dispersión con desiertos de servicios en el este provincial, línea base censal del campo.',
    fuente: 'Censo 2022 (INDEC) — ancla del diseño #735',
  },
  {
    fecha: '2026-12-02',
    dimension: 'D6',
    estado: 'con-parciales',
    cambio: 'Evidenciado: RN 20 en ejecución; RN 150 y Agua Negra en fase oficial conditional o pre-ejecución.',
    fuente: 'Fuente oficial de cartera vial — ancla M-RN150 / Agua Negra conditional',
  },
  {
    fecha: '2026-12-02',
    dimension: 'D8',
    estado: 'part-piloto',
    cambio: 'Evidenciado: la práctica de acreditación y relevamiento comunitario está vigente en los nodos activos de la plataforma.',
    fuente: 'Plataforma DELocalSoy.AR — nodos activos con práctica piloto (OP-R2 #727, LIC-R3 #452)',
  },
  {
    fecha: '2026-12-02',
    dimension: 'D11',
    estado: 'edu-piloto',
    cambio: 'Evidenciado: licenciatura en diseño, campus parcial, práctica dependiente de pocos operadores (hereda del cruce #448).',
    fuente: 'Cruce licenciatura ↔ plataforma (épica #448, catálogo LIC-01..09)',
  },
  {
    fecha: '2026-12-02',
    dimension: 'D12',
    estado: 'ener-hidro-urbana',
    cambio: 'Evidenciado: la energía se piensa como tema del agua (hidro de embalses), con solar y biogás marginales.',
    fuente: 'Anclas energéticas del diseño: Parque Solar Ullum (ficha v0), biogás Chimbas (corpus DLUI-532)',
  },
];

export const PROXIMA_REVISION =
  'Primera revisión programada: diciembre 2026/27 con el boletín ICAA. Los cruces de agua, clima y riesgo del campo se contrastan con el dato real y las hipótesis se validan, corrigen o declaran vacías (null ≠ 0).';

/** Dimensiones que al menos un evento contrasta (verificación de cobertura). */
export function dimensionesSinEvento(): string[] {
  const cubiertas = new Set<string>(EVENTOS_REVISION.flatMap((e) => e.contrasta));
  return DIMENSIONES.filter((d) => !cubiertas.has(d.key)).map((d) => d.key);
}

/** Actualizaciones de una dimensión, en orden del registro. */
export function actualizacionesDe(dimension: string): ActualizacionCampo[] {
  return REGISTRO_ACTUALIZACIONES.filter((a) => a.dimension === dimension || a.estado === dimension);
}

export type { Episteme };
