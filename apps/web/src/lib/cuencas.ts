// Épica EXTENSIÓN GEOGRÁFICA #685 — M-CUENCA: aterrizaje v1 (#688).
// Módulo cuenca del organismo bajo #lab (prioridad 2): la matriz agua del
// organismo. Fuente única de verdad en esta lib; el panel es presentación
// pura. REGLAS: 0 rutas nuevas (openapi v7.54.0, 83 paths, intacta — R9 por
// verificación); capas federadas IGN C6/MOP jamás de memoria (ADR-035) —
// en v0.1 sin ingesta, el módulo NO dibuja nada; R15: null ≠ 0; límite de
// rol «la plataforma no es sirena»: el operador de dique, Hidráulica y las
// autoridades de cuenca mandan.

export const SIN_INGESTA_DE_SERVIDOR =
  'M-CUENCA v0.1 no lee ni escribe al servidor: la estructura de cuencas es declarativa (diseño ratificado) y las capacidades/aforos quedan vacíos declarados hasta ingesta.';

export const SIN_CARTOGRAFIA_PROPIA =
  'El módulo no dibuja trazas ni geometrías: la cartografía de cuencas es de las capas federadas IGN C6/MOP (ADR-035), jamás de memoria; en v0.1 sin ingesta no se dibuja nada.';

export interface FuenteCuenca {
  organismo: string;
  titulo: string;
  fecha: string;
  enlace: string | null;
  estado: 'verificada' | 'unverified';
}

export interface TramoCuenca {
  id: string;
  nombre: string;
  rol: 'cabezal' | 'embalse' | 'distribucion' | 'cola';
  detalle: string;
  /** por_diseno: estructura del diseño ratificado (sin fuente externa ingerida). */
  estado: 'por_diseno' | 'verificada' | 'sin_fuente_ingestada';
  operador: string | null;
  fuente: FuenteCuenca | null;
}

export const CUENCA_SAN_JUAN: readonly TramoCuenca[] = [
  {
    id: 'sj-cabezal-calingasta',
    nombre: 'Cabezal Calingasta: ríos de los Patos + Castaño (Tambolar en construcción)',
    rol: 'cabezal',
    detalle: 'La alta cuenca nace en Calingasta; Tambolar figura en construcción en el diseño ratificado (estado por diseño, sin fuente ingerida).',
    estado: 'por_diseno',
    operador: null,
    fuente: null,
  },
  {
    id: 'sj-embalses',
    nombre: 'Embalses Caracoles · Punta Negra · Ullum',
    rol: 'embalse',
    detalle: 'Cascada de embalses del río San Juan; capacidad y cota sin fuente ingerida (null ≠ 0).',
    estado: 'por_diseno',
    operador: 'EPSE',
    fuente: null,
  },
  {
    id: 'sj-distribucion',
    nombre: 'Diques Roza y San Emiliano · canales del Tulum',
    rol: 'distribucion',
    detalle: 'Distribución del agua al oasis del Tulum.',
    estado: 'por_diseno',
    operador: null,
    fuente: null,
  },
  {
    id: 'sj-cola',
    nombre: 'Cola: Caucete → salinas de Bermejo → Desaguadero',
    rol: 'cola',
    detalle: 'El agua sale del oasis hacia la llanura y muere en el Desaguadero.',
    estado: 'por_diseno',
    operador: null,
    fuente: null,
  },
] as const;

export const CUENCA_JACHAL: readonly TramoCuenca[] = [
  {
    id: 'ja-cabezal-iglesia',
    nombre: 'Cabezal Iglesia: río Blanco + río Iglesia · dique Cuesta del Viento (Rodeo)',
    rol: 'cabezal',
    detalle: 'La cuenca del Jáchal nace en el Valle de Iglesia; el Cuesta del Viento regula el río aguas abajo.',
    estado: 'por_diseno',
    operador: null,
    fuente: null,
  },
  {
    id: 'ja-valle',
    nombre: 'Valle de Jáchal',
    rol: 'distribucion',
    detalle: 'El valle agrícola que organiza la cuenca media.',
    estado: 'por_diseno',
    operador: null,
    fuente: null,
  },
  {
    id: 'ja-guanacache',
    nombre: 'Cola: Guanacache, el espejo de la deuda',
    rol: 'cola',
    detalle: 'Bañados desecados y vida huarpe: la deuda ecosistémica-cultural de la cuenca, declarada (no medida) en v0.1.',
    estado: 'por_diseno',
    operador: null,
    fuente: null,
  },
] as const;

// ---------- Caso docente verificado: erogación del Cuesta del Viento ----------

export const EROGACION_COEM = {
  titulo: 'Erogación del Cuesta del Viento con aviso COEM (16/11/2026)',
  fecha: '2026-11-16',
  detalle:
    'El dique Cuesta del Viento incrementó las erogaciones y creció el caudal del río Jáchal, con aviso del COEM y pedido de no acercarse a las márgenes.',
  fuente: {
    organismo: 'Minería & Desarrollo (prensa que cita al operador)',
    titulo: 'El dique Cuesta del Viento incrementa las erogaciones y crece el caudal del río Jáchal',
    fecha: '2026-11-16',
    enlace: 'https://www.mineriaydesarrollo.com/noticias/2026/11/16/27906-el-dique-cuesta-del-viento-incrementa-las-erogaciones-y-crece-el-caudal-del-rio-jachal',
    estado: 'verificada',
  } as FuenteCuenca,
  cautela: 'fuente secundaria (prensa): provisional hasta ingestar la fuente oficial del COEM o del operador.',
} as const;

// ---------- Reglas del diseño ratificado ----------

export const REGLA_GESTION =
  '«La gestión finaliza en los diques, y eso es un riesgo»: regla del diseño ratificado (Iteración 7) — el agua queda gestionada hasta el dique; aguas abajo, la vulnerabilidad no desaparece.';

export const Z4_ALIMENTA_DOS_CUENCAS =
  'Z4 (Valles Andinos: Iglesia / Jáchal / Calingasta) es la única zona que alimenta las dos cuencas de 1.er orden (San Juan y Jáchal) — del diseño ratificado (Iteración 7).';

// ---------- M-CUENCA-MONITORIO: avisos con fuente y hora, la plataforma traduce ----------

export interface EnlaceMonitorio {
  titulo: string;
  enlace: string | null;
  fecha_consulta: string;
  estado: 'verificada' | 'unverified';
}

export const MONITORIO = {
  regla:
    'Caudales y avisos con fuente y hora: COEM, Hidráulica y SMN mandan; la plataforma traduce con citas y caducidad, jamás emite avisos propios («no es sirena»).',
  enlaces: [
    {
      titulo: 'COPRE San Juan (emergencias provinciales)',
      enlace: 'https://sisanjuan.gob.ar/copre',
      fecha_consulta: '2026-11-30',
      estado: 'verificada',
    },
    {
      titulo: 'Boletín ENSO vigente (SMN / ICAA)',
      enlace: 'https://icaa.gov.ar/wp-content/uploads/2026/11/BOLETIN-el-Nino_05-11-2026.pdf',
      fecha_consulta: '2026-11-30',
      estado: 'verificada',
    },
    {
      titulo: 'Avisos del operador EPSE / COEM en línea',
      enlace: null,
      fecha_consulta: '2026-11-30',
      estado: 'unverified',
    },
  ] as readonly EnlaceMonitorio[],
} as const;
