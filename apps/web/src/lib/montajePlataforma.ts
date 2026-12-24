/**
 * apps/web/src/lib/montajePlataforma.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — MONTAR-2 (#445): catálogo declarativo del MONTAJE COMPLETO del
 * artefacto de la plataforma. La vista consolidadora (componente
 * MontajePlataforma, montado hoy solo bajo #lab en App.tsx) APILA todo lo
 * acreditado en main: la superficie real, los nodos federados con su montaje
 * ratificado, los artefactos A1–A4, los stages armonizados y la acreditación de
 * compilación.
 *
 * Actualización al corte main @ bb885ef (2026-12-18): el catálogo había quedado
 * en el 8-nov (hasta EV-101). Suma la franja territorial, el Atlas y la
 * expansión a los 19 departamentos; pasa la acreditación full-stack a verified
 * (EV-102, sellada sobre main @ da9a4f84) y declara PENDING la re-acreditación
 * sobre el main vigente. Los conteos que cambian con cada tanda (nodos,
 * subnodos, sellos) se LEEN del catálogo web y de la matriz reales en vez de
 * copiarse a mano (R15: un número copiado envejece; uno leído, no).
 *
 * R15 (nada se declara sin ancla): cada bloque declara su estado epistémico y
 * su FUENTE de acreditación (EV / issue / PR). Los stages quedan marcados
 * synthetic_demo (material ilustrativo de diseño, jamás acreditado) y toda
 * re-acreditación full-stack nace pending hasta la corrida real de la DH
 * (workflow manual acreditar-fullstack.yml, que publica su salida en #445).
 */

import { MATRIZ_SELLOS_V0_2 } from './artefactoA4';
import { NODOS_NAV_ITEMS, SUBNODOS_NAV_CATALOG } from './nodosSubnodosCatalog';

/** Miles con punto (es-AR), sin depender del ICU del entorno. */
export const miles = (n: number): string => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Conteos LEÍDOS del catálogo web real (no copiados a mano). */
const SUBNODOS_CON_PUNTO = SUBNODOS_NAV_CATALOG.filter((s) => s.lat != null && s.lng != null).length;
const SUBNODOS_SIN_PUNTO = SUBNODOS_NAV_CATALOG.length - SUBNODOS_CON_PUNTO;
const BARRIOS_GSN = SUBNODOS_NAV_CATALOG.filter((s) => s.tipoLabel.startsWith('Barrio o asentamiento')).length;

export type EstadoEpistemico =
  | 'verified'
  | 'community_validated'
  | 'pending'
  | 'synthetic_demo';

export type CapaMontaje =
  | 'plataforma'
  | 'nodos'
  | 'artefactos'
  | 'stages'
  | 'acreditacion';

export interface BloqueMontaje {
  id: string;
  capa: CapaMontaje;
  titulo: string;
  detalle: string;
  estado: EstadoEpistemico;
  fuente: string;
  ancla?: string;
}

/** Vocabulario ratificado del nodo Capital (PEC 2025 · #154 — seed real EV-048). */
export const SUBNODOS_CAPITAL_RATIFICADOS = [
  'sj_capital_centro',
  'sj_capital_desamparados',
] as const;

/** Distritos ratificados del Valle de Iglesia (VIG-001 · #171 — seed real EV-040/041). */
export const SUBNODOS_IGLESIA_DISTRITOS_RATIFICADOS = [
  'sj_iglesia_angualasto',
  'sj_iglesia_bella_vista',
  'sj_iglesia_las_flores',
  'sj_iglesia_rodeo',
  'sj_iglesia_tudcum',
  'sj_iglesia_villa_iglesia',
] as const;

/** Anclas REALES de App.tsx que la vista consolidadora puede enlazar (botón ir →). */
export const ANCLAS_REALES = [
  'top',
  'tendencias-trimestrales',
  'cartografia-workspace',
  'artefactos',
  'stage-capital-215',
  'stage-valle-de-iglesia',
] as const;

export interface CapaInfo {
  capa: CapaMontaje;
  titulo: string;
  descripcion: string;
}

export const CAPAS_MONTAJE: CapaInfo[] = [
  {
    capa: 'plataforma',
    titulo: 'Capa 1 · Superficie real de la plataforma',
    descripcion: 'Los bloques de App.tsx que leen por contrato DataSource (ADR-029) o exponen el modelo federado.',
  },
  {
    capa: 'nodos',
    titulo: 'Capa 2 · Nodos federados con su montaje ratificado',
    descripcion: 'Capital, Caucete y Valle de Iglesia en profundidad, más la expansión a los 19 departamentos: los bloques que cada nodo ensambló, con su acreditación (H1–H4: el montaje cambia de nodo, las reglas no).',
  },
  {
    capa: 'artefactos',
    titulo: 'Capa 3 · Artefactos por rol (A1–A4)',
    descripcion: 'Sesión JWT real y los cuatro artefactos de la sección 9 (ArtefactosRoot, regla M0).',
  },
  {
    capa: 'stages',
    titulo: 'Capa 4 · Stages armonizados [STAGE · ILUSTRATIVO R15]',
    descripcion: 'Material de diseño de los stages 6g/6h, armonizado al vocabulario ratificado (MONTAR-2): ilustrativo, jamás acreditado.',
  },
  {
    capa: 'acreditacion',
    titulo: 'Capa 5 · Acreditación y compilación',
    descripcion: 'La cadena de acreditación de la plataforma: CI, evidencia, matriz de sellos, contrato vivo y el montaje full-stack compilado.',
  },
];

export const MONTAJE_PLATAFORMA: BloqueMontaje[] = [
  // ── Capa 1 · Superficie real de la plataforma ──────────────────────────────
  {
    id: 'plataforma-hub',
    capa: 'plataforma',
    titulo: 'Plataforma territorial real — 13 módulos de dominio',
    detalle: 'TerritorialPlatformHub: primer flujo vertical acreditado de punta a punta (CORE-004 6/6).',
    estado: 'verified',
    fuente: 'EV-031..EV-035 (#87)',
    ancla: 'top',
  },
  {
    id: 'plataforma-trazabilidad',
    capa: 'plataforma',
    titulo: 'Trazabilidad append-only (events_raw)',
    detalle: 'El libro contable del monorepo: events_raw es la única fuente de verdad (ADR-032).',
    estado: 'verified',
    fuente: 'ADR-032 · EV-001..EV-018',
  },
  {
    id: 'plataforma-explorador',
    capa: 'plataforma',
    titulo: 'Explorador federado + comparación transversal',
    detalle: 'Nodos federados sin homogeneización (H1–H4: el montaje cambia de nodo, las reglas no).',
    estado: 'verified',
    fuente: 'ADR-021 (modelo federado)',
  },
  {
    id: 'plataforma-showcase',
    capa: 'plataforma',
    titulo: 'Recorrido del showcase (6b) — demo final VIG-007',
    detalle: 'Caucete → Capital → Valle de Iglesia leyendo el estado REAL de la API: 0 honesto (R15).',
    estado: 'verified',
    fuente: 'EV-047 (#193)',
  },
  {
    id: 'plataforma-servicio',
    capa: 'plataforma',
    titulo: 'Servicio informativo ciudadano (6c) — Caucete',
    detalle: 'Capas v6 + catálogo de fuentes (ADR-035) + ingestas publicadas (NC-EV-09).',
    estado: 'verified',
    fuente: 'EV-050 (#142)',
  },
  {
    id: 'plataforma-mercado',
    capa: 'plataforma',
    titulo: 'Mercado de Proximidad (6d)',
    detalle: 'Directorio de comercios federado (MK-1/MK-2), ofertas (MK-3) y relay (MK-4a).',
    estado: 'verified',
    fuente: 'MK-1 #243 · MK-2 #254 · EV-094..EV-096 · EV-098',
  },
  {
    id: 'plataforma-capital-dashboard',
    capa: 'plataforma',
    titulo: 'Vista del nodo Capital (6e)',
    detalle: 'Banco de Potencialidades + corredores v0.1 + accesibilidad peatonal.',
    estado: 'verified',
    fuente: 'NCAP-FE #163 · EV-077..EV-081',
  },
  {
    id: 'plataforma-vialidad',
    capa: 'plataforma',
    titulo: 'Vialidad y movilidad del nodo Iglesia (6f)',
    detalle: 'Módulo NODO-VIG-3: dashboard VIG-013, tablero DPV, AMC y planilla papel.',
    estado: 'verified',
    fuente: 'VIG-010..VIG-014 (#377)',
  },
  {
    id: 'plataforma-cartografia',
    capa: 'plataforma',
    titulo: 'Cartografía real + workspace (7/8)',
    detalle: 'Registro maestro y cartografía con exportación verificada.',
    estado: 'verified',
    fuente: 'main (R15: las capas declaran su origen)',
    ancla: 'cartografia-workspace',
  },
  {
    id: 'plataforma-tendencias',
    capa: 'plataforma',
    titulo: 'Tendencias trimestrales',
    detalle: 'Serie multitemporal del modelo federado.',
    estado: 'verified',
    fuente: 'main',
    ancla: 'tendencias-trimestrales',
  },
  {
    id: 'plataforma-franja-territorial',
    capa: 'plataforma',
    titulo: 'Franja territorial «San Juan ▾ › Nodo › Subnodo»',
    detalle:
      'Selector compacto con árbol flotante (PR #961) montado en App.tsx por orden M0 de la DH (#962, PR #977): fuera de #lab, con el nodo activo real y sincronizado con el hash #nodo/:key[/:sub] (parseo estricto, hash desconocido → null, R15). Sin ranking ni geometría puntual de personas.',
    estado: 'verified',
    fuente: 'EV-214 (#961 → a6e19c22) · EV-218 (#977 → e2529b2a)',
    ancla: 'top',
  },
  {
    id: 'plataforma-atlas',
    capa: 'plataforma',
    titulo: 'Atlas Territorial por nodo (MVP-1 #532)',
    detalle:
      'GET /api/atlas/:nodo compone en SOLO LECTURA superficies públicas ya acreditadas (ADR-084, ratificada por la DH el 15-nov) y AtlasTerritorialPanel (sección 6i) lo muestra con estados honestos textuales (R15) y WCAG 2.2 AA (ADR-061).',
    estado: 'verified',
    fuente: 'EV-113 (#532 → PR #538, fa6c7df7)',
  },

  // ── Capa 2 · Nodos federados con su montaje ratificado ──────────────────────
  {
    id: 'capital-subnodos',
    capa: 'nodos',
    titulo: 'Capital — subnodos provisionales (PEC 2025)',
    detalle: 'sj_capital_centro + sj_capital_desamparados, boundary provisional; lat/lng null (R15).',
    estado: 'verified',
    fuente: 'EV-048 (#198) · #154',
  },
  {
    id: 'capital-bloque9',
    capa: 'nodos',
    titulo: 'Capital — Bloque 9: Banco de Potencialidades',
    detalle: 'Dominio de oportunidades con evidencia obligatoria y ciclo sellado.',
    estado: 'verified',
    fuente: 'EV-039 (#160) · ext #165',
  },
  {
    id: 'capital-corredores',
    capa: 'nodos',
    titulo: 'Capital — corredores v0.1',
    detalle: 'Red MODELADA sin geometría; status candidate = hipótesis de diseño, no traza oficial.',
    estado: 'pending',
    fuente: '#156 (EV-077)',
  },
  {
    id: 'caucete-capas',
    capa: 'nodos',
    titulo: 'Caucete — capas v6 ratificadas',
    detalle: 'hydrology, seismic_risk, public_space, accessibility, sustainability (ADR-035).',
    estado: 'verified',
    fuente: 'EV-037 (#143)',
  },
  {
    id: 'caucete-fichas',
    capa: 'nodos',
    titulo: 'Caucete — ficha de valoración del espacio público',
    detalle: 'Instrumento de 7 dimensiones; fase «Valorar» del Ciclo de Cuidado.',
    estado: 'community_validated',
    fuente: 'EV-038 (#149)',
  },
  {
    id: 'caucete-fuentes',
    capa: 'nodos',
    titulo: 'Caucete — catálogo de fuentes y procedencia',
    detalle: 'ADR-035 aterrizado: fuentes + ingestas con pipeline de administración.',
    estado: 'verified',
    fuente: 'EV-049 (#200)',
  },
  {
    id: 'caucete-subnodos',
    capa: 'nodos',
    titulo: 'Caucete — activación territorial',
    detalle: '10 subnodos Georef/INDEC provisionales del departamento al aterrizar NC-R6 (20-oct): cifra del aterrizaje, no del vigente (ver «Catálogo web vigente»).',
    estado: 'verified',
    fuente: 'NC-R6 #145 (2026-10-20)',
  },
  {
    id: 'iglesia-subnodos',
    capa: 'nodos',
    titulo: 'Iglesia — subnodos territoriales (52 al aterrizar EV-040/041)',
    detalle: 'Al aterrizar: 6 distritos + localidad + parajes/pasos con punto público BAHRA/Georef; lat/lng null (R15). Cifra del aterrizaje, no del vigente (ver «Catálogo web vigente»).',
    estado: 'verified',
    fuente: 'EV-040 (#171) · EV-041 (#177)',
  },
  {
    id: 'iglesia-activos',
    capa: 'nodos',
    titulo: 'Iglesia — activos multimodales (VIG-002)',
    detalle: 'Tipos local | prestador | experiencia | observacion con visibilidad (ADR-036).',
    estado: 'verified',
    fuente: 'EV-042 (#169)',
  },
  {
    id: 'iglesia-patrimonio',
    capa: 'nodos',
    titulo: 'Iglesia — patrimonio protegido (VIG-004)',
    detalle: 'Angualasto, Achango y molinos; geometría sensible JAMÁS publicada (VIG-009).',
    estado: 'verified',
    fuente: 'EV-044 (#173) · #241',
  },
  {
    id: 'iglesia-kpis',
    capa: 'nodos',
    titulo: 'Iglesia — KPIs + RAG territorial ético',
    detalle: 'kpi_snapshots + rag_index re-derivados del dominio; consulta SIN LLM.',
    estado: 'verified',
    fuente: 'EV-043 (#182) · EV-046 (#188)',
  },
  {
    id: 'iglesia-produccion',
    capa: 'nodos',
    titulo: 'Iglesia — producción, turismo y vialidad',
    detalle: 'VIG-005 productos/operativa, VIG-008 cooperativas y módulo vial VIG-010..014.',
    estado: 'verified',
    fuente: 'EV-045 (#174) · #240 · #377',
  },
  {
    id: 'nodos-expansion-19',
    capa: 'nodos',
    titulo: `Expansión territorial — ${NODOS_NAV_ITEMS.length} nodos canónicos`,
    detalle:
      'Contratos de 3 a 19 nodos, seed idempotente de 238 entidades (77 distritos + 129 parajes + 32 barrios AMSJ) y centroides del lote 1: 64 distritos con punto oficial Georef, 5 con Wikipedia y 8 sin punto (R15: nada se inventa).',
    estado: 'verified',
    fuente: 'EV-219 (#1014 → 4fc2768f) · EV-220 (#1016) · EV-221 (#1017) · EV-222 (#1018)',
  },
  {
    id: 'nodos-catalogo-vigente',
    capa: 'nodos',
    titulo: `Catálogo web vigente — ${NODOS_NAV_ITEMS.length} nodos · ${miles(SUBNODOS_NAV_CATALOG.length)} subnodos`,
    detalle: `Conteo leído del catálogo del selector, no copiado: ${miles(SUBNODOS_CON_PUNTO)} subnodos con punto público y ${miles(SUBNODOS_SIN_PUNTO)} sin coordenada (lat/lng null, R15). ${miles(BARRIOS_GSN)} son barrios con el punto medio del directorio GEOSanJuan (fuente alternativa ratificada por la DH el 15/12/2026; provisional, ADR-036), llegados con las tandas 1–6 (PRs #1019–#1028). Están en main con la procedencia de cada punto declarada en la entrada (nota R15), pero sin fila en docs/EVIDENCIA.md (el último registro es EV-222): pending hasta que la DH las registre.`,
    estado: 'pending',
    fuente: 'PRs #1019–#1028 (sin fila EV) · fuente ratificada por la DH 15/12/2026',
  },

  // ── Capa 3 · Artefactos por rol (A1–A4) ────────────────────────────────────
  {
    id: 'artefacto-sesion',
    capa: 'artefactos',
    titulo: 'Sesión JWT real + degradación honesta (ART-R0)',
    detalle: 'El gate por rol: sin sesión nadie asume el rol que la API exige.',
    estado: 'verified',
    fuente: '#269 (ADR-031) · PR #267',
    ancla: 'artefactos',
  },
  {
    id: 'artefacto-micuenta',
    capa: 'artefactos',
    titulo: 'Mi cuenta — residencia y visitante (AR1)',
    detalle: 'Vecino = atributo con sello residencia.declarada; visitante = rol real de solo lectura (v0.2).',
    estado: 'verified',
    fuente: 'EV-089 (#400)',
    ancla: 'artefactos',
  },
  {
    id: 'artefacto-a1',
    capa: 'artefactos',
    titulo: 'A1 Vecino/Ciudadano — 9 vistas + 3 detalles',
    detalle: 'Escritura ciudadana y lectura pública; mini-router interno (PROT-A1 R3).',
    estado: 'verified',
    fuente: 'EV-099 (#270 · #420)',
    ancla: 'artefactos',
  },
  {
    id: 'artefacto-a2',
    capa: 'artefactos',
    titulo: 'A2 Comerciante — 7 vistas + ficha',
    detalle: 'Mercado de Proximidad: alta, titularidad solo-hash, habilitación SIIC, historial F-3.',
    estado: 'verified',
    fuente: 'EV-090 (#273) · EV-100 (#401 · #425)',
    ancla: 'artefactos',
  },
  {
    id: 'artefacto-a3',
    capa: 'artefactos',
    titulo: 'A3 Gestor — bandeja unificada de pendientes',
    detalle: 'Reportes, fichas, oportunidades y activos con sello esperado ANTES de confirmar (ADR-038).',
    estado: 'verified',
    fuente: 'EV-091 (#402)',
    ancla: 'artefactos',
  },
  {
    id: 'artefacto-a4',
    capa: 'artefactos',
    titulo: 'A4 Auditor — libro contable de sellos',
    detalle: `GET /api/sellos con cobertura contra la matriz (regla 5): ${MATRIZ_SELLOS_V0_2.length} filas hoy, 40 al aterrizar EV-092.`,
    estado: 'verified',
    fuente: 'EV-092 (#403)',
    ancla: 'artefactos',
  },

  // ── Capa 4 · Stages armonizados [STAGE · ILUSTRATIVO R15] ───────────────────
  {
    id: 'stage-capital-215',
    capa: 'stages',
    titulo: 'Stage Capital #215 (6g) — armonizado',
    detalle: 'Filtro y fixtures SOLO sobre sj_capital_centro + sj_capital_desamparados (#154); dataset ilustrativo.',
    estado: 'synthetic_demo',
    fuente: 'MONTAR-1 #442 · MONTAR-2 #445',
    ancla: 'stage-capital-215',
  },
  {
    id: 'stage-valle-de-iglesia',
    capa: 'stages',
    titulo: 'Stage Valle de Iglesia (6h) — armonizado',
    detalle: 'Distritos exponen su clave sj_iglesia_* del seed VIG-001; el monitor de cuencas es fixture sin procedencia.',
    estado: 'synthetic_demo',
    fuente: 'MONTAR-1 #442 · MONTAR-2 #445',
    ancla: 'stage-valle-de-iglesia',
  },

  // ── Capa 5 · Acreditación y compilación ─────────────────────────────────────
  {
    id: 'acreditacion-ci',
    capa: 'acreditacion',
    titulo: 'CI del monorepo',
    detalle: 'build + test (PostGIS/Redis reales) + vertical + scope + compuerta r9 en cada PR.',
    estado: 'verified',
    fuente: 'ci.yml v19 (auto-report)',
  },
  {
    id: 'acreditacion-evidencia',
    capa: 'acreditacion',
    titulo: 'Matriz de evidencia',
    detalle: 'docs/EVIDENCIA.md: registro hasta EV-222 al corte main @ bb885ef (18-dic-2026). Las tandas de barrios GSN (#1019–#1028) aún no tienen fila.',
    estado: 'verified',
    fuente: 'R4/R15 · patrón C5',
  },
  {
    id: 'acreditacion-sellos',
    capa: 'acreditacion',
    titulo: `Matriz de sellos (${MATRIZ_SELLOS_V0_2.length} filas)`,
    detalle: 'docs/MATRIZ_SELLOS.md con diente en CI (regla 5, C5 #412). El conteo se lee de la matriz espejada en el front (artefactoA4), no se copia: eran 40 filas al aterrizar C5 y 46 en EV-102.',
    estado: 'verified',
    fuente: 'C5 #412 · AR4 #403',
  },
  {
    id: 'acreditacion-openapi',
    capa: 'acreditacion',
    titulo: 'Contrato vivo OpenAPI (v7.104.0 · 203 paths al corte)',
    detalle: 'docs/api/openapi.json valida 1:1 contra las rutas montadas. Cifra del corte main @ bb885ef (eran v7.43.0 / 67 paths al aterrizar este bloque y v7.54.0 / 83 en EV-102): el contrato crece con cada PR de API, por eso ningún test la fija.',
    estado: 'verified',
    fuente: 'regla documental R9',
  },
  {
    id: 'acreditacion-fullstack',
    capa: 'acreditacion',
    titulo: 'Montaje full-stack compilado — acreditado en EV-102',
    detalle: 'Workflow manual acreditar-fullstack.yml (workflow_dispatch, lo dispara la DH): docker compose con PostGIS 16 + Redis 7, seed de 18 SQL en 1 lote con advisory lock, api :3001, worker (3 consumer groups) y web VITE_REAL_API=1. Run #7 (23-nov, main @ 3672da5) y runs #8/#9 (30-nov, main @ da9a4f84): SUCCESS. Vale para esos SHA; no se hereda al main vigente.',
    estado: 'verified',
    fuente: 'EV-102 (runs #8/#9 · main @ da9a4f84) · MONTAR-2 #445',
  },
  {
    id: 'acreditacion-fullstack-vigente',
    capa: 'acreditacion',
    titulo: 'Re-acreditación full-stack sobre el main vigente',
    detalle: `EV-102 selló main @ da9a4f84 (30-nov), con OpenAPI v7.54.0 / 83 paths y 46 sellos. El main vigente trae ${NODOS_NAV_ITEMS.length} nodos federados, ${MATRIZ_SELLOS_V0_2.length} sellos y un contrato mayor: la acreditación no se hereda de un SHA a otro (R15). Falta una corrida nueva del workflow manual «Acreditación full-stack (MONTAR-2 #445)», que dispara la DH desde la pestaña Actions; su salida queda en #445 y el registro EV lo hace la DH.`,
    estado: 'pending',
    fuente: 'MONTAR-2 #445 · workflow acreditar-fullstack.yml (workflow_dispatch)',
  },
];

export interface CapaAgrupada extends CapaInfo {
  bloques: BloqueMontaje[];
}

/** Agrupa el catálogo en las 5 capas del apilado, en el orden declarado. */
export function agruparPorCapa(bloques: BloqueMontaje[]): CapaAgrupada[] {
  return CAPAS_MONTAJE.map((c) => ({
    ...c,
    bloques: bloques.filter((b) => b.capa === c.capa),
  }));
}

export const ETIQUETA_ESTADO: Record<EstadoEpistemico, string> = {
  verified: '● verified — acreditado con procedencia',
  community_validated: '● community_validated — respaldo comunitario',
  pending: '◐ pending — sin materializar aún (R15)',
  synthetic_demo: '◈ synthetic_demo — ilustrativo, no acreditado (R15)',
};
