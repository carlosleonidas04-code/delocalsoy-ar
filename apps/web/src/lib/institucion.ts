/**
 * DELocalSoy.AR — INSTITUCION-1 (#628): contenido declarado del panel de
 * institución. Regla R15: todo lo que este módulo expone es declaración
 * (fuente: repo + docs/EVIDENCIA.md), jamás cálculo ni dato inventado.
 * Acta docs/ACTA_INSTITUCION_PLATAFORMA.md + ADR-087 + registro EV-153:
 * el acto documental se acreditó en GitHub (ciclo de cierre 1/12); desde
 * entonces ESTADO_ACTO declara la plataforma instituida.
 *
 * WP-0.6·3 (prueba de siglas, H-5): los textos visibles van en lenguaje de
 * vecino (la idea, no el número de la decisión). Las referencias técnicas
 * viven en ANCLAS_INSTITUCION y en los campos registro/traza, que el panel
 * renderiza SOLO dentro del plegable cerrado «Detalle para quien audita»
 * (§2.3 del rediseño; la prueba de siglas no cuenta su contenido).
 */

export const ESTADO_ACTO =
  'La plataforma está instituida como plataforma de desarrollo territorial íntegro, con fecha 1 de diciembre de 2026. La institución quedó declarada, ratificada por la Dirección Humana y acreditada en el repositorio público: el acta y su cadena de aprobación se pueden ver enteras.';

/** Traza técnica del acto (plegable «Detalle para quien audita», §2.3). */
export const ANCLAS_INSTITUCION: readonly string[] = [
  'Acto institucional: acta docs/ACTA_INSTITUCION_PLATAFORMA.md + decisión ADR-087 + registro EV-153 en docs/EVIDENCIA.md, acreditados en GitHub (R9: GitHub acredita, la Dirección Humana ratifica).',
  'El acto documental se ratificó y acreditó el 2026-11-29, con ratificación previa de la Dirección Humana en cada pieza (R15: este panel declaró el estado en curso hasta que el acta se fusionara, sin adelantar resultados).',
  'Reglas: acreditación pública (R9) · nada se simula (R15) · anti-ranking (R5/ADR-036) · Ley 25.326 (ADR-027) · geometría sensible (LIC-07).',
];

export const DECLARACION =
  'DELocalSoy.AR se instituye como plataforma de desarrollo territorial íntegro: un organismo territorial federado de nodos, con cartografía ciudadana, escritura verificada, servicios informativos honestos y gobernanza documentada y verificable por cualquiera. La plataforma declara lo que hay, con estados honestos, y jamás simula un dato o un resultado que no exista: cuando no hay dato, lo decimos.';

export interface EpicaAcreditada {
  epica: number;
  titulo: string;
  /** Traza técnica (plegable «Detalle para quien audita», §2.3). */
  registro: string;
  enlace: string;
}

export const FUNDAMENTO_EPICAS: EpicaAcreditada[] = [
  { epica: 399, titulo: 'Roles de la plataforma: residencia, visitante, bandeja del gestor y libro contable de sellos', registro: 'ARTEFACTOS-ROLES: EV-089 a EV-092 (PRs #404, #407, #408, #410)', enlace: 'https://github.com/carlosleonidas04-code/delocalsoy-ar/issues/399' },
  { epica: 543, titulo: 'Pase de la pizarra de interfaz: observatorio, activos, asistente, fichas, banco paginado, reportes sin duplicados, sesión, accesibilidad y monograma de Iglesia', registro: 'EV-115 a EV-123 (PIZ-R1 a R9)', enlace: 'https://github.com/carlosleonidas04-code/delocalsoy-ar/issues/543' },
  { epica: 607, titulo: 'Interfaz territorial primaria: mapa como entrada, ancla del Atlas, corredores, conteos honestos, itinerario por nodo y accesibilidad del mapa', registro: 'EV-128 a EV-133 (IT-R1 a R6)', enlace: 'https://github.com/carlosleonidas04-code/delocalsoy-ar/issues/607' },
  { epica: 459, titulo: 'Fase 0 social: fundamentos de la Plataforma Social y tablero de 46 tramos de trabajo', registro: 'Fase 0 completa (EV-112); los slices quedan en compuerta', enlace: 'https://github.com/carlosleonidas04-code/delocalsoy-ar/issues/459' },
  { epica: 448, titulo: 'Módulos derivados de la Licenciatura en Desarrollo Local Urbano Inclusivo', registro: 'LIC-DLUI: EV-103 a EV-111 (LIC-R1 a R9)', enlace: 'https://github.com/carlosleonidas04-code/delocalsoy-ar/issues/448' },
  { epica: 531, titulo: 'Atlas Territorial y contraste de objetivos del campus universitario', registro: 'OBJE-CAMPUS: EV-113, EV-124 a EV-126 (RFC-021 completa); ciclo de cierre acreditado: EV-146 (RFC-005), EV-149 (RFC-017), EV-150 (RFC-025), EV-151 (RFC-028), EV-152 (RFC-029), EV-153 (acto)', enlace: 'https://github.com/carlosleonidas04-code/delocalsoy-ar/issues/531' },
];

export interface VacioHonesto {
  tema: string;
  estado: 'sin_fuente_ingestada' | 'en_compuerta' | 'pendiente_verificacion';
  detalle: string;
  /** Traza técnica (plegable «Detalle para quien audita», §2.3). */
  traza: string;
}

/** Etiqueta de vecino para el estado de cada vacío (el identificador crudo no se muestra). */
export const ETIQUETAS_ESTADO_VACIO: Record<VacioHonesto['estado'], string> = {
  sin_fuente_ingestada: 'todavía sin fuente de datos',
  en_compuerta: 'guardado hasta su hora',
  pendiente_verificacion: 'pendiente de verificación',
};

export const VACIOS_HONESTOS: VacioHonesto[] = [
  { tema: 'Catálogo curricular', estado: 'sin_fuente_ingestada', detalle: 'El catálogo arranca en cero honesto hasta que la Dirección Humana cargue el corpus de la Licenciatura: cero no es un dato, es ausencia declarada.', traza: 'Ingesta del corpus DLUI-IT (ECO-5, pendiente de la Dirección Humana).' },
  { tema: 'Fase 1 de la Plataforma Social', estado: 'en_compuerta', detalle: 'Los 46 tramos de trabajo esperan la convocatoria de federaciones semilla (INAES, RUPEPYS, Dirección de Economía Social SJ).', traza: 'Slices #482 a #527, pendiente solo-DH.' },
  { tema: 'Acreditación de punta a punta', estado: 'pendiente_verificacion', detalle: 'La corrida completa quedó relanzada por la Dirección Humana y espera su verificación.', traza: 'MONTAR-2 (acreditación full-stack): corrida EV-102 pendiente de verificación en el issue #445.' },
];

export const REGLAS_INNEGOCIABLES: string[] = [
  'Los cambios quedan acreditados en el repositorio público y ratificados por la Dirección Humana.',
  'Nada se simula: todo cambio pasa por trabajo visible, revisión y registro público que cualquiera puede leer.',
  'No hacemos rankings de lugares ni de comercios, ni de personas ni de territorios.',
  'No es sirena ni policía: la plataforma informa y enlaza; las alertas las emiten los organismos del Estado.',
  'Nunca guardamos tu domicilio ni datos personales: los actores se identifican por consentimiento y pseudónimos (Ley 25.326).',
  'Los sitios vulnerables publican solo el punto de acceso, jamás su geometría completa.',
  'Estados honestos: publicado, sin fuente de datos o en custodia; un vacío se declara, nunca se disimula.',
];

export interface FaseSiguiente {
  fase: string;
  detalle: string;
  /** Traza técnica (plegable «Detalle para quien audita», §2.3). */
  traza: string;
}

export const FASES_SIGUIENTES: FaseSiguiente[] = [
  { fase: 'Backlog del campus', detalle: 'Lista viva de propuestas parciales y futuras del campus universitario.', traza: 'OBJE-CAMPUS #531: RFCs (parciales y futuros) bajo la épica #531.' },
  { fase: 'Fase 1 de la Plataforma Social', detalle: '46 tramos de trabajo guardados hasta la convocatoria de federaciones semilla.', traza: 'Fase 0 social #459: slices #482 a #527 en compuerta (solo-DH).' },
  { fase: 'Pendientes de la Dirección Humana', detalle: 'Carga del corpus de la licenciatura, corrida de punta a punta, copia de respaldo del corpus y convocatoria de federaciones semilla.', traza: 'Ingesta DLUI-IT (ECO-5) · MONTAR-2 EV-102 · copia Drive del corpus.' },
];

export function resumenInstitucion() {
  return {
    epicas: FUNDAMENTO_EPICAS.length,
    vacios: VACIOS_HONESTOS.length,
    reglas: REGLAS_INNEGOCIABLES.length,
    fases: FASES_SIGUIENTES.length,
  };
}
