// Épica EXTENSIÓN GEOGRÁFICA #685 — M-NORTE: aterrizaje v1 (#694).
// Módulo inter-nodo de la microrregión norte agrícola. Lib FUENTE ÚNICA;
// panel presentación pura; sin ingesta de servidor. REGLAS: 0 rutas nuevas
// (openapi v7.54.0, 83 paths, intacta); anti-ranking; R15 null ≠ 0; sin
// cartografía de memoria: las capas federadas IGN C6/MOP quedan declaradas;
// ADR-027 PII; «la plataforma no es sirena».

export const SIN_INGESTA_DE_SERVIDOR =
  'M-NORTE v0.1 no lee ni escribe al servidor: toda la información del módulo es estática, con fuente y fecha declaradas. La federación de capas y la ingesta de fuentes oficiales son slices posteriores.';

export const LIMITE_DE_ROL =
  'El módulo documenta cadenas, suelo, memoria sísmica y obra vial con fuente y fecha; jamás anticipa habilitaciones ni pronostica eventos. La plataforma no es sirena.';

export interface NodoNorte {
  key: string;
  nombre: string;
  datos_ingestados: null;
}

// Orden de aparición en el diseño ratificado (Iteración 7, canvas §2.3).
export const NODOS_NORTE: readonly NodoNorte[] = [
  { key: 'albardon', nombre: 'Albardón', datos_ingestados: null },
  { key: 'angaco', nombre: 'Angaco', datos_ingestados: null },
  { key: 'san-martin', nombre: 'San Martín', datos_ingestados: null },
  { key: '9-de-julio', nombre: '9 de Julio', datos_ingestados: null },
  { key: 'caucete', nombre: 'Caucete', datos_ingestados: null },
] as const;

// ---------- M-NORTE-CADENAS: la lección del ajo ----------

export const CADENAS = {
  titulo: 'Crisis de cadenas (lección del ajo)',
  leccion: 'El ajo pasó de 2.000 a 700 ha sembradas: la crisis de una cadena golpea a toda la microrregión. Fuente primaria con URL cargada (slice de ingesta): Canal 13 San Juan, 26/08/2026 — Cámara de Ajeros, con la semilla como obstáculo.',
  ha_antes: '2.000 ha (verificada)',
  ha_despues: '700 ha (verificada)',
  estado_evidencia: 'verificada',
  fuente: { organismo: 'Canal 13 San Juan', titulo: 'Ajo en San Juan: de 2.000 hectáreas a 700 y la explicación detrás de la fuerte caída', fecha: '2026-08-26', enlace: 'https://www.canal13sanjuan.com/economia/ajo-en-san-juan--de-2-000-hectareas-a-700-y-la-explicacion-detras-de-la-fuerte-caida_a6a8f5b69c15f31d9faae1c31', estado: 'verificada' },
  observatorios: null,
  vacio: 'sin_fuente_ingestada',
} as const;

// ---------- M-NORTE-SUELO-SAL: sin cartografía oficial → vacío declarado ----------

export const SUELO_SAL = {
  titulo: 'Retorno salino (deuda de toda la cuenca)',
  texto: 'El retorno salino se declara como deuda de toda la cuenca del norte; sin cartografía oficial verificada el módulo NO dibuja mapas de memoria.',
  /** Sin cartografía oficial verificada → vacío declarado (R15). */
  cartografia: 'sin_fuente_ingestada',
  fuente: null,
} as const;

// ---------- M-NORTE-SISMO: memoria compartida, registro comunitario ----------

export const SISMO = {
  titulo: 'Memoria sísmica compartida de las sierras',
  eventos: [
    { nombre: 'Terremoto de San Juan', fecha: '1944', nota: 'memoria fundacional de la provincia (sin registro ingerido → null por evento, R15)' },
    { nombre: 'Terremoto de Caucete', fecha: '1977', nota: 'blind thrust del Pie de Palo, licuefacción (sin registro ingerido → null por evento, R15)' },
  ],
  /** Registro comunitario sujeto a revisión (patrón LIC-07): sin
   * registros ingeridos → null; jamás se publica la memoria de una
   * persona sin su sello de práctica. */
  registros_comunitarios: null,
  patron: 'LIC-07',
  vacio: 'sin_fuente_ingestada',
} as const;

// ---------- M-NORTE-VIA: anclas 2026 con fuente y fecha ----------

export interface ObraVial {
  nombre: string;
  alcance: string;
  fuente: { organismo: string; titulo: string; fecha: string; enlace: string; estado: 'verificada' | 'unverified' } | null;
  /** Sin URL de fuente oficial cargada → unverified (R15). */
  estado_evidencia: 'verificada' | 'unverified';
  regla:
    | 'se declara el anuncio con fuente; jamás se anticipa habilitación'
    | 'se enlaza la fuente oficial cuando ingrese; jamás se anticipa habilitación';
}

export const VIA: readonly ObraVial[] = [
  {
    nombre: 'Autopista RN 20 San Juan–Caucete (anuncio 2026)',
    alcance: '24,5 km entre calle Gorriti y el acceso a Caucete (anunciado 06/10/2026)',
    fuente: {
      organismo: 'El Sol de San Juan',
      titulo: 'Ruta Nacional 20: el gobierno convertirá en autopista el corredor clave que une San Juan con Caucete',
      fecha: '2026-10-06',
      enlace: 'https://elsoldesanjuan.com.ar/caucete/06/10/2026/ruta-nacional-20-el-gobierno-convertira-en-autopista-el-corredor-clave-que-une-san-juan-con-caucete/',
      estado: 'verificada',
    },
    estado_evidencia: 'verificada',
    regla: 'se declara el anuncio con fuente; jamás se anticipa habilitación',
  },
  {
    nombre: 'Autopista RN 20 (fuente periodística adicional)',
    alcance: 'mismo anuncio, financiación con bono provincial',
    fuente: {
      organismo: 'Diario de Cuyo',
      titulo: 'Orrego anunció la construcción de la autopista San Juan–Caucete, se financiará con el bono que emitió la provincia',
      fecha: '2026-10-06',
      enlace: 'https://www.diariodecuyo.com.ar/politica/orrego-anuncio-la-construccion-la-autopista-san-juan-caucete-se-financiara-el-bono-que-emitio-la-provincia-n6585045',
      estado: 'verificada',
    },
    estado_evidencia: 'verificada',
    regla: 'se declara el anuncio con fuente; jamás se anticipa habilitación',
  },
  {
    nombre: 'Crédito CAF para RN 40',
    alcance: 'USD 160 M para ~50 km de RN 40 (doble calzada, dos carriles por sentido; ahorro proyectado USD 12 M/año)',
    fuente: { organismo: 'Los Andes', titulo: 'CAF aprobó un crédito de USD 160 millones para transformar la Ruta 40 de San Juan', fecha: '2026-10-02', enlace: 'https://www.losandes.com.ar/economia/caf-aprobo-un-credito-usd-160-millones-transformar-la-ruta-40-san-juan-n6008758', estado: 'verificada' },
    estado_evidencia: 'verificada',
    regla: 'se enlaza la fuente oficial cuando ingrese; jamás se anticipa habilitación',
  },
] as const;
