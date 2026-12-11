/**
 * DELocalSoy.AR — Catálogo jerárquico de Nodos y Subnodos de San Juan.
 *
 * Reglas territoriales:
 * - Caucete se nombra «Caucete» a secas (sin sufijo «Este»).
 * - Colola integra el distrito Rodeo (no es subnodo aislado).
 * - Los sitios bajo resguardo R15 / ADR-036 conservan lat/lng en null y
 *   declaran su motivo sin inventar pines ni coordenadas aproximadas.
 */

export type NodoCanonicoId =
  | 'nodo-capital-san-juan'
  | 'nodo-caucete-este'
  | 'nodo-valle-de-iglesia';

export interface NodoNavItem {
  id: NodoCanonicoId;
  slug: 'capital' | 'caucete' | 'iglesia';
  label: string;
  region: string;
}

export interface SubnodoNavItem {
  id: string;
  slug: string;
  nodoId: NodoCanonicoId;
  nombreCorto: string;
  tipoLabel: string;
  lat: number | null;
  lng: number | null;
  zoom: number;
  coordsProtected: boolean;
  notaR15: string;
  matchIds: string[];
  matchKeywords: string[];
}

export const NODOS_NAV_ITEMS: readonly NodoNavItem[] = [
  {
    id: 'nodo-capital-san-juan',
    slug: 'capital',
    label: 'Capital',
    region: 'Ciudad de San Juan',
  },
  {
    id: 'nodo-caucete-este',
    slug: 'caucete',
    label: 'Caucete',
    region: 'Valle del Tulum y RN 141',
  },
  {
    id: 'nodo-valle-de-iglesia',
    slug: 'iglesia',
    label: 'Valle de Iglesia',
    region: 'Cordillera y RN 150',
  },
] as const;

export const SUBNODOS_NAV_CATALOG: readonly SubnodoNavItem[] = [
  // --- CAPITAL (4 distritos históricos, límites provisionales) ---
  {
    id: 'capital-centro',
    slug: 'centro',
    nodoId: 'nodo-capital-san-juan',
    nombreCorto: 'Centro',
    tipoLabel: 'Distrito (límite provisional)',
    lat: -31.5375,
    lng: -68.5252,
    zoom: 15,
    coordsProtected: false,
    notaR15: 'Límite distrital provisional (ordenanza en trámite parlamentario).',
    matchIds: ['capital-centro-historico', 'sj_capital_centro_provisional'],
    matchKeywords: ['centro', 'centro historico', 'eje civico'],
  },
  {
    id: 'capital-concepcion',
    slug: 'concepcion',
    nodoId: 'nodo-capital-san-juan',
    nombreCorto: 'Concepción',
    tipoLabel: 'Distrito (límite provisional)',
    lat: -31.5228,
    lng: -68.5236,
    zoom: 15,
    coordsProtected: false,
    notaR15: 'Límite distrital provisional (ordenanza en trámite parlamentario).',
    matchIds: ['capital-concepcion', 'sj_capital_concepcion'],
    matchKeywords: ['concepcion', 'pueblo viejo'],
  },
  {
    id: 'capital-desamparados',
    slug: 'desamparados',
    nodoId: 'nodo-capital-san-juan',
    nombreCorto: 'Desamparados',
    tipoLabel: 'Distrito (límite provisional)',
    lat: -31.5318,
    lng: -68.5508,
    zoom: 14,
    coordsProtected: false,
    notaR15: 'Incluye doble pertenencia simbólica Capital/Rivadavia en Basílica de Desamparados.',
    matchIds: ['capital-desamparados', 'sj_capital_desamparados_provisional'],
    matchKeywords: ['desamparados', 'parque de mayo', 'cantoni'],
  },
  {
    id: 'capital-trinidad',
    slug: 'trinidad',
    nodoId: 'nodo-capital-san-juan',
    nombreCorto: 'Trinidad',
    tipoLabel: 'Distrito (límite provisional)',
    lat: -31.5478,
    lng: -68.5245,
    zoom: 15,
    coordsProtected: false,
    notaR15: 'Límite provisional. Cautela: estadio «El Templo» de CA Trinidad pertenece a Rawson.',
    matchIds: ['capital-trinidad', 'sj_capital_trinidad'],
    matchKeywords: ['trinidad'],
  },

  // --- CAUCETE (Subnodos Georef/INDEC, orden alfabético) ---
  {
    id: 'sj_caucete_bermejo',
    slug: 'bermejo',
    nodoId: 'nodo-caucete-este',
    nombreCorto: 'Bermejo',
    tipoLabel: 'Localidad · INDEC 70035010',
    lat: -31.59,
    lng: -67.65,
    zoom: 13,
    coordsProtected: false,
    notaR15: 'Portal oriental sobre RN 141 con perímetro provisional.',
    matchIds: ['sj_caucete_bermejo'],
    matchKeywords: ['bermejo'],
  },
  {
    id: 'sj_caucete_ciudad',
    slug: 'ciudad',
    nodoId: 'nodo-caucete-este',
    nombreCorto: 'Caucete Ciudad',
    tipoLabel: 'Cabecera · INDEC 70035020',
    lat: -31.651,
    lng: -68.282,
    zoom: 14,
    coordsProtected: false,
    notaR15: 'Centroide verificado en (-31.651, -68.282); incluye Hospital Dr. César Aguilar y terminal.',
    matchIds: ['sj_caucete_ciudad'],
    matchKeywords: ['caucete ciudad', 'villa cabecera', 'area 2'],
  },
  {
    id: 'sj_caucete_el_rincon',
    slug: 'el-rincon',
    nodoId: 'nodo-caucete-este',
    nombreCorto: 'El Rincón',
    tipoLabel: 'Localidad · INDEC 70035030',
    lat: -31.615,
    lng: -68.32,
    zoom: 14,
    coordsProtected: false,
    notaR15: 'Sector hortícola norte de Caucete con límite provisional.',
    matchIds: ['sj_caucete_el_rincon'],
    matchKeywords: ['el rincon', 'rincon'],
  },
  {
    id: 'sj_caucete_las_talas_los_medanos',
    slug: 'las-talas',
    nodoId: 'nodo-caucete-este',
    nombreCorto: 'Las Talas – Los Médanos',
    tipoLabel: 'Localidad · INDEC 70035040',
    lat: -31.685,
    lng: -68.24,
    zoom: 13,
    coordsProtected: false,
    notaR15: 'Agrupa la localidad censal y sus fracciones norte y sur.',
    matchIds: [
      'sj_caucete_las_talas_los_medanos',
      'sj_caucete_las_talas_subparaje_01',
      'sj_caucete_los_medanos_subparaje_02',
    ],
    matchKeywords: ['las talas', 'los medanos'],
  },
  {
    id: 'sj_caucete_marayes',
    slug: 'marayes',
    nodoId: 'nodo-caucete-este',
    nombreCorto: 'Marayes',
    tipoLabel: 'Localidad · INDEC 70035050',
    lat: -31.46,
    lng: -67.36,
    zoom: 13,
    coordsProtected: false,
    notaR15: 'Extremo oriental de Caucete sobre RN 141 y ramal ferroviario.',
    matchIds: ['sj_caucete_marayes'],
    matchKeywords: ['marayes'],
  },
  {
    id: 'sj_caucete_pie_de_palo',
    slug: 'pie-de-palo',
    nodoId: 'nodo-caucete-este',
    nombreCorto: 'Pie de Palo',
    tipoLabel: 'Localidad · INDEC 70035060',
    lat: -31.62,
    lng: -68.23,
    zoom: 13,
    coordsProtected: false,
    notaR15: 'Centroide de localidad público; los petroglifos serranos resguardan su ubicación (Ley 6.801 / ADR-036).',
    matchIds: ['sj_caucete_pie_de_palo'],
    matchKeywords: ['pie de palo'],
  },
  {
    id: 'sj_caucete_vallecito',
    slug: 'vallecito',
    nodoId: 'nodo-caucete-este',
    nombreCorto: 'Vallecito',
    tipoLabel: 'Localidad · INDEC 70035070',
    lat: -31.74,
    lng: -67.98,
    zoom: 14,
    coordsProtected: false,
    notaR15: 'Santuario Difunta Correa sobre RN 141 km 64.',
    matchIds: ['sj_caucete_vallecito'],
    matchKeywords: ['vallecito', 'difunta correa'],
  },
  {
    id: 'sj_caucete_villa_independencia',
    slug: 'villa-independencia',
    nodoId: 'nodo-caucete-este',
    nombreCorto: 'Villa Independencia',
    tipoLabel: 'Localidad · INDEC 70035080',
    lat: -31.638,
    lng: -68.295,
    zoom: 14,
    coordsProtected: false,
    notaR15: 'Asiento histórico fundacional de Caucete con límite provisional.',
    matchIds: ['sj_caucete_villa_independencia'],
    matchKeywords: ['villa independencia'],
  },

  // --- VALLE DE IGLESIA (Distritos ratificados + Pismanta, orden alfabético) ---
  {
    id: 'vig-distrito-angualasto',
    slug: 'angualasto',
    nodoId: 'nodo-valle-de-iglesia',
    nombreCorto: 'Angualasto',
    tipoLabel: 'Distrito patrimonial protegido',
    lat: null,
    lng: null,
    zoom: 11,
    coordsProtected: true,
    notaR15: 'Sitio arqueológico Pucará de Angualasto y Qhapaq Ñan resguardados (ADR-036 / Ley 25.743). Sin pin puntual público.',
    matchIds: ['vig-distrito-angualasto'],
    matchKeywords: ['angualasto', 'pucara'],
  },
  {
    id: 'vig-distrito-bella-vista',
    slug: 'bella-vista',
    nodoId: 'nodo-valle-de-iglesia',
    nombreCorto: 'Bella Vista',
    tipoLabel: 'Distrito ratificado',
    lat: null,
    lng: null,
    zoom: 11,
    coordsProtected: true,
    notaR15: 'Conforme R15, este distrito mantiene georreferencia puntual en NULL hasta carga oficial verificada.',
    matchIds: ['vig-distrito-bella-vista'],
    matchKeywords: ['bella vista'],
  },
  {
    id: 'vig-distrito-las-flores',
    slug: 'las-flores',
    nodoId: 'nodo-valle-de-iglesia',
    nombreCorto: 'Las Flores',
    tipoLabel: 'Distrito ratificado',
    lat: -30.3189,
    lng: -69.2194,
    zoom: 12,
    coordsProtected: false,
    notaR15: 'Foco sobre eje público RN 150. La Capilla de Achango mantiene su coordenada exacta resguardada (Ley 24.790).',
    matchIds: ['vig-distrito-las-flores'],
    matchKeywords: ['las flores', 'achango', 'rn 150', 'jarillal'],
  },
  {
    id: 'vig-localidad-pismanta',
    slug: 'pismanta',
    nodoId: 'nodo-valle-de-iglesia',
    nombreCorto: 'Pismanta',
    tipoLabel: 'Localidad termal',
    lat: null,
    lng: null,
    zoom: 11,
    coordsProtected: true,
    notaR15: 'Localidad termal dependiente de Iglesia; sin polígono oficial cargado todavía (R15).',
    matchIds: ['vig-localidad-pismanta'],
    matchKeywords: ['pismanta'],
  },
  {
    id: 'vig-distrito-rodeo',
    slug: 'rodeo',
    nodoId: 'nodo-valle-de-iglesia',
    nombreCorto: 'Rodeo (incl. Colola)',
    tipoLabel: 'Cabecera · Incluye Colola',
    lat: -30.2144,
    lng: -69.1394,
    zoom: 12,
    coordsProtected: false,
    notaR15: 'Foco sobre el eje público perilago Cuesta del Viento. Colola integra este distrito (no es subnodo aislado).',
    matchIds: ['vig-distrito-rodeo'],
    matchKeywords: ['rodeo', 'colola', 'cuesta del viento'],
  },
  {
    id: 'vig-distrito-tudcum',
    slug: 'tudcum',
    nodoId: 'nodo-valle-de-iglesia',
    nombreCorto: 'Tudcum',
    tipoLabel: 'Distrito ratificado',
    lat: null,
    lng: null,
    zoom: 11,
    coordsProtected: true,
    notaR15: 'Conforme R15, este distrito mantiene georreferencia puntual en NULL hasta carga oficial verificada.',
    matchIds: ['vig-distrito-tudcum'],
    matchKeywords: ['tudcum'],
  },
  {
    id: 'vig-distrito-villa-iglesia',
    slug: 'villa-iglesia',
    nodoId: 'nodo-valle-de-iglesia',
    nombreCorto: 'Villa Iglesia',
    tipoLabel: 'Cabecera histórica',
    lat: null,
    lng: null,
    zoom: 11,
    coordsProtected: true,
    notaR15: 'Cabecera histórica con registro distrital sin pin puntual cargado todavía (R15).',
    matchIds: ['vig-distrito-villa-iglesia'],
    matchKeywords: ['villa iglesia'],
  },
] as const;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getNodoNavItem(nodoId: NodoCanonicoId): NodoNavItem {
  return NODOS_NAV_ITEMS.find((n) => n.id === nodoId) || NODOS_NAV_ITEMS[0];
}

export function getSubnodosByNode(nodoId: NodoCanonicoId): SubnodoNavItem[] {
  return SUBNODOS_NAV_CATALOG.filter((s) => s.nodoId === nodoId);
}

export function findSubnodoById(id: string | null | undefined): SubnodoNavItem | null {
  if (!id) return null;
  return SUBNODOS_NAV_CATALOG.find((s) => s.id === id || s.matchIds.includes(id)) || null;
}

export function findSubnodoBySlug(
  nodoId: NodoCanonicoId,
  slug: string | null | undefined,
): SubnodoNavItem | null {
  if (!slug) return null;
  const clean = normalizeText(slug);
  return (
    SUBNODOS_NAV_CATALOG.find(
      (s) =>
        s.nodoId === nodoId &&
        (s.slug === clean || normalizeText(s.nombreCorto) === clean || s.id === clean),
    ) || null
  );
}
