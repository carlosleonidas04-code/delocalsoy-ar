// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ZONDA: aterrizaje v1 (#690).
// Módulo inter-nodo de la cuenca (aérea) del viento bajo #lab. Esta lib es la
// FUENTE ÚNICA de verdad del módulo: el panel es presentación pura y jamás
// trae datos de servidor (sin ingesta en v0.1: la federación de avisos SMN
// queda para un slice posterior). REGLAS: 0 rutas nuevas (openapi v7.54.0,
// 83 paths, intacta — R9 por verificación); anti-ranking (orden de aparición
// del diseño ratificado, sin campo orden/puntaje); R15: null ≠ 0 — los
// vacíos se declaran, no se simulan; ADR-027 PII; límite de rol «la
// plataforma no es sirena»: el SMN y la Defensa Civil mandan, esto traduce
// con citas y caducidad, jamás alerta operativa. Regla LIC-08: la
// comunicación jamás sustituye la evidencia.

export const SIN_INGESTA_DE_SERVIDOR =
  'M-ZONDA v0.1 no lee ni escribe al servidor: toda la información del módulo es estática, con fuente y fecha declaradas. La federación de avisos SMN y expedientes es un slice posterior.';

export const LIMITE_DE_ROL =
  'La plataforma no es sirena: el aviso operativo lo emite el SMN y responde la Defensa Civil. M-ZONDA educa y documenta con fuentes citadas y caducidad; jamás emite avisos propios ni estimaciones.';

export const REGLA_LIC08 =
  'Regla LIC-08: la comunicación jamás sustituye la evidencia — nada se publica como verificado sin fuente primaria con enlace o fecha declarada.';

export interface FuenteZonda {
  organismo: string;
  titulo: string;
  /** Fecha de publicación o de la observación declarada (ISO). */
  fecha: string;
  /** Sin URL declarada → null (R15: la afirmación queda unverified). */
  enlace: string | null;
  estado: 'verificada' | 'unverified';
}

export type VacioDeclarado = 'sin_fuente_ingestada' | 'unverified';

// ---------- M-ZONDA-NODOS: el fenómeno cruza fronteras departamentales ----------

export interface NodoZonda {
  key: string;
  nombre: string;
  /** 'afectado' = recibe el viento del Gran San Juan; 'generadora' = la
   * altura que lo produce. Los roles JAMÁS se mezclan ni se promedian. */
  rol: 'afectado' | 'generadora';
  /** null ≠ 0 (R15): sin ingesta de daños por nodo, sin dato. */
  danos_ingestados: null;
}

// Orden de aparición en el diseño ratificado (Iteración 7, canvas §2.10):
// anti-ranking — sin puntaje, sin campo orden.
export const NODOS_ZONDA: readonly NodoZonda[] = [
  { key: 'zonda', nombre: 'Zonda', rol: 'afectado', danos_ingestados: null },
  { key: 'ullum', nombre: 'Ullum', rol: 'afectado', danos_ingestados: null },
  { key: 'capital', nombre: 'Capital', rol: 'afectado', danos_ingestados: null },
  { key: 'rivadavia', nombre: 'Rivadavia', rol: 'afectado', danos_ingestados: null },
  { key: 'chimbas', nombre: 'Chimbas', rol: 'afectado', danos_ingestados: null },
  { key: 'rawson', nombre: 'Rawson', rol: 'afectado', danos_ingestados: null },
  { key: 'santa-lucia', nombre: 'Santa Lucía', rol: 'afectado', danos_ingestados: null },
  { key: 'pocito', nombre: 'Pocito', rol: 'afectado', danos_ingestados: null },
  { key: 'iglesia', nombre: 'Iglesia', rol: 'generadora', danos_ingestados: null },
  { key: 'calingasta', nombre: 'Calingasta', rol: 'generadora', danos_ingestados: null },
] as const;

export const FENOMENO_COMPARTIDO =
  'El viento Zonda cruza fronteras departamentales: el nombre viene del departamento, el daño llega al Gran San Juan y la causa puede ser antrópica. Un nodo afectado no compite con otro (anti-ranking): la cuenca aérea se declara compartida.';

// ---------- M-ZONDA-VIGILANCIA: eventos con fuente y caducidad ----------

export interface EventoZonda {
  titulo: string;
  fecha: string;
  detalle: string;
  fuente: FuenteZonda | null;
  /** Evento con URL de fuente primaria → verificada; sin URL → unverified
   * (R15): se declara, jamás se publica como verificado de memoria. */
  estado: 'verificada' | 'unverified';
}

export const VIGILANCIA_ZONDA: readonly EventoZonda[] = [
  {
    titulo: 'Alerta amarilla SMN por Zonda',
    fecha: '2026-11-03',
    detalle:
      'Alerta amarilla del Servicio Meteorológico Nacional por viento Zonda, vigente el 03/11/2026 de 09:00 a 20:59 con ráfagas superiores a 70 km/h; el SI San Juan acompañó con la Alerta N° 56/26 (sisanjuan.gob.ar, sin enlace: el sitio bloquea la lectura automatizada). La federación del aviso sigue siendo del slice de ingesta.',
    fuente: { organismo: 'SMN (vía TN)', titulo: 'Hay alerta amarilla por viento Zonda para este martes 3 de noviembre en San Juan: las zonas afectadas', fecha: '2026-11-03', enlace: 'https://tn.com.ar/clima/alertas/2026/11/03/hay-alerta-amarilla-por-viento-zonda-para-este-martes-3-de-noviembre-en-san-juan-las-zonas-afectadas/', estado: 'verificada' } as FuenteZonda,
    estado: 'verificada',
  },
  {
    titulo: 'Autódromo El Zonda anegado',
    fecha: '2025-08-31',
    detalle:
      'Anegamiento del Autódromo El Zonda durante el temporal de Santa Rosa del 31/08/2025: acumulación de agua cerca del circuito y caída de sedimentos en Ullum y Rivadavia.',
    fuente: { organismo: 'Diario Huarpe', titulo: 'Derrumbes y rutas inundadas: el reporte en Ullum y Rivadavia', fecha: '2025-08-31', enlace: 'https://www.diariohuarpe.com/nota/derrumbes-y-rutas-inundadas-el-reporte-en-ullum-y-rivadavia-202583114330', estado: 'verificada' } as FuenteZonda,
    estado: 'verificada',
  },
  {
    titulo: 'Crecidas 2026 en RP 12 con causa antrópica en revisión judicial',
    fecha: '2026-02-02',
    detalle:
      'Crecidas de 2026 sobre la RP 12 con causa judicial por construcción denunciada (nota del 02/02/2026). El módulo cita el hecho como caso docente y JAMÁS señala personas; sin número de expediente ingerido.',
    fuente: { organismo: 'El País Diario (San Juan)', titulo: 'Crecidas de Zonda 2026: causa antrópica declarada (nota del 02/02/2026)', fecha: '2026-02-02', enlace: 'https://www.elpaisdiario.com.ar/una-construccion-en-tierras-de-la-familia-eskenazi-habria-provocado-las-inundaciones-en-zonda-153893/', estado: 'verificada' } as FuenteZonda,
    estado: 'verificada',
  },
  {
    titulo: 'Incendios de pastizales en Angaco',
    fecha: '2026-01-01',
    detalle:
      'Incendios de pastizales en Angaco como antecedente de causa antrópica compartida en la cuenca. Re-contraste declarado: la fuente verificada del período de incendios (El Monterizo, 27/08/2026: 45 intervenciones en un día, zona crítica Médano de Oro/Pocito) NO menciona Angaco → sin fuente específica, unverified (R15).',
    fuente: null,
    estado: 'unverified',
  },
] as const;

// ---------- M-ZONDA-CAUSA: caso docente de causa antrópica ----------

export const CAUSA_ANTROPICA = {
  titulo: 'Caso docente: causa antrópica en la cuenca',
  regla_personas: 'El caso docente cita expedientes y hechos publicados; jamás señala personas ni responsables individuales (ADR-027 PII, R5).',
  expediente: null,
  vacio: 'sin_fuente_ingestada',
} as const;

// ---------- M-ZONDA-ESCUELA: comunicación de riesgo (DLUI-569) ----------

export const ESCUELA_ZONDA = {
  titulo: 'El Zonda como escuela provincial (DLUI-569)',
  texto:
    'DLUI-569 propone tratar el Zonda como escuela provincial de comunicación de riesgo: qué es el fenómeno, qué hace la comunidad antes del aviso y qué hace después. La plataforma educa y documenta; el aviso lo emite el SMN.',
  /** Sin documento DLUI-569 ingerido → fuente null (R15). */
  fuente: null,
  vacio: 'sin_fuente_ingestada',
} as const;
