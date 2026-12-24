successfully downloaded text file (SHA: 4afbb61d265bd2344b608c9bfc7da96a653182c9)/**
 * DELocalSoy.AR — Los 19 departamentos: clave, nombre y región.
 *
 * WP-2.3a (Ola 2): salieron de nodosSubnodosCatalog.ts sin cambios. Pesan muy
 * poco y los usa toda la plataforma, así que van en la primera descarga; los
 * lugares de adentro (más de 1.400) se piden aparte con lib/catalogoLugares.ts.
 */
export type NodoCanonicoId =
  | 'nodo-capital-san-juan'
  | 'nodo-caucete-este'
  | 'nodo-valle-de-iglesia'
  | 'nodo-albardon-san-juan'
  | 'nodo-angaco-san-juan'
  | 'nodo-calingasta-san-juan'
  | 'nodo-chimbas-san-juan'
  | 'nodo-jachal-san-juan'
  | 'nodo-nueve_de_julio-san-juan'
  | 'nodo-pocito-san-juan'
  | 'nodo-rawson-san-juan'
  | 'nodo-rivadavia-san-juan'
  | 'nodo-san_martin-san-juan'
  | 'nodo-santa_lucia-san-juan'
  | 'nodo-sarmiento-san-juan'
  | 'nodo-ullum-san-juan'
  | 'nodo-veinticinco_de_mayo-san-juan'
  | 'nodo-valle_fertil-san-juan'
  | 'nodo-zonda-san-juan'

export interface NodoNavItem {
  id: NodoCanonicoId;
  slug: 'capital' | 'caucete' | 'iglesia' | 'albardon' | 'angaco' | 'calingasta' | 'chimbas' | 'jachal' | 'nueve_de_julio' | 'pocito' | 'rawson' | 'rivadavia' | 'san_martin' | 'santa_lucia' | 'sarmiento' | 'ullum' | 'veinticinco_de_mayo' | 'valle_fertil' | 'zonda';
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
    label: 'Iglesia',
    region: 'Cordillera y RN 150',
  },
  // --- 16 nodos nuevos (expansión 19 departamentos, mandato DH 14/12/2026, orden alfabético) ---
  {
    id: 'nodo-albardon-san-juan',
    slug: 'albardon',
    label: 'Albardón',
    region: 'Gran San Juan · corredor norte',
  },
  {
    id: 'nodo-angaco-san-juan',
    slug: 'angaco',
    label: 'Angaco',
    region: 'Valle · piedemonte este',
  },
  {
    id: 'nodo-calingasta-san-juan',
    slug: 'calingasta',
    label: 'Valle de Calingasta',
    region: 'Valle · cordillera sur',
  },
  {
    id: 'nodo-chimbas-san-juan',
    slug: 'chimbas',
    label: 'Chimbas',
    region: 'Gran San Juan · norte',
  },
  {
    id: 'nodo-jachal-san-juan',
    slug: 'jachal',
    label: 'Jáchal',
    region: 'Valle · norte andino',
  },
  {
    id: 'nodo-nueve_de_julio-san-juan',
    slug: 'nueve_de_julio',
    label: '9 de Julio',
    region: 'Gran San Juan · este',
  },
  {
    id: 'nodo-pocito-san-juan',
    slug: 'pocito',
    label: 'Pocito',
    region: 'Gran San Juan · sur',
  },
  {
    id: 'nodo-rawson-san-juan',
    slug: 'rawson',
    label: 'Rawson',
    region: 'Gran San Juan · sur-este',
  },
  {
    id: 'nodo-rivadavia-san-juan',
    slug: 'rivadavia',
    label: 'Rivadavia',
    region: 'Gran San Juan · oeste',
  },
  {
    id: 'nodo-san_martin-san-juan',
    slug: 'san_martin',
    label: 'San Martín',
    region: 'Gran San Juan · este',
  },
  {
    id: 'nodo-santa_lucia-san-juan',
    slug: 'santa_lucia',
    label: 'Santa Lucía',
    region: 'Gran San Juan · este',
  },
  {
    id: 'nodo-sarmiento-san-juan',
    slug: 'sarmiento',
    label: 'Sarmiento',
    region: 'Travesía · Guanacache',
  },
  {
    id: 'nodo-ullum-san-juan',
    slug: 'ullum',
    label: 'Ullum',
    region: 'Gran San Juan · precordillera',
  },
  {
    id: 'nodo-veinticinco_de_mayo-san-juan',
    slug: 'veinticinco_de_mayo',
    label: '25 de Mayo',
    region: 'Travesía · El Encón',
  },
  {
    id: 'nodo-valle_fertil-san-juan',
    slug: 'valle_fertil',
    label: 'Valle Fértil',
    region: 'Travesía · Sierras Pampeanas',
  },
  {
    id: 'nodo-zonda-san-juan',
    slug: 'zonda',
    label: 'Zonda',
    region: 'Gran San Juan · precordillera sur',
  },
] as const;

export function getNodoNavItem(nodoId: NodoCanonicoId | string): NodoNavItem {
  return NODOS_NAV_ITEMS.find((n) => n.id === nodoId) || NODOS_NAV_ITEMS[0];
}
