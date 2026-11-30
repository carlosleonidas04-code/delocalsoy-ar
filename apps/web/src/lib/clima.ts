// Épica EXTENSIÓN GEOGRÁFICA #685 — M-CLIMA: aterrizaje v1 (#686).
// Módulo climático del organismo bajo #lab. Esta lib es la FUENTE ÚNICA de
// verdad del módulo: el panel es presentación pura y jamás trae datos de
// servidor (sin ingesta en v0.1: la federación del boletín queda para un
// slice posterior). REGLAS: 0 rutas nuevas (openapi v7.54.0, 83 paths,
// intacta — R9 por verificación); enlazar no copiar (D3); R15: null ≠ 0 —
// los vacíos se declaran, no se simulan; límite de rol «la plataforma no es
// sirena»: el SMN y la Defensa Civil mandan, esto traduce con citas y
// caducidad, jamás alerta operativa.

export const SIN_INGESTA_DE_SERVIDOR =
  'M-CLIMA v0.1 no lee ni escribe al servidor: toda la información del módulo es estática, con fuente y fecha declaradas. La federación del boletín ICAA/SMN es un slice posterior.';

export interface FuenteClima {
  organismo: string;
  titulo: string;
  /** Fecha de publicación de la fuente (ISO). */
  fecha: string;
  /** Sin URL declarada → null (R15: la afirmación queda unverified). */
  enlace: string | null;
  estado: 'verificada' | 'unverified';
}

export type VacioDeclarado = 'sin_fuente_ingestada';

export interface DatoClima {
  titulo: string;
  /** null ≠ 0 (R15): sin dato declarado, jamás cero. */
  valor: string | number | null;
  unidad: string | null;
  fuente: FuenteClima | null;
  vacio: VacioDeclarado | null;
}

// ---------- M-CLIMA-FASE: estado ENSO, traducción honesta ----------

export const FASE_ENSO_ACTUAL = {
  fase: 'cálida (El Niño)',
  trimestre: 'N-D-E 2026/27',
  /** Formulación literal del boletín: probabilidad de PERMANENCIA en fase,
   * no «confirmación de fase al 100%» y no pronóstico provincial de lluvia. */
  probabilidad_permanencia: '100%',
  traduccion:
    'El boletín del SMN observa una fase cálida del fenómeno ENOS (El Niño) y proyecta una probabilidad de permanencia en esa fase del 100% para noviembre-diciembre-enero 2026/27. Es probabilidad de FASE, no un pronóstico de lluvia para San Juan.',
  fuente: {
    organismo: 'SMN / ICAA (Boletín El Niño N°10)',
    titulo: 'Boletín El Niño N°10 — Situación hidrometeorológica en Argentina',
    fecha: '2026-11-05',
    enlace: 'https://icaa.gov.ar/wp-content/uploads/2026/11/BOLETIN-el-Nino_05-11-2026.pdf',
    estado: 'verificada',
  } as FuenteClima,
  /** Fuente primaria citada dentro del propio boletín (D3: enlazar no copiar). */
  fuente_primaria_smn: 'https://www.smn.gob.ar/sites/default/files/elnino26_11.pdf',
  /** El dato caduca al fin del trimestre N-D-E: pasado esa fecha, sin boletín
   * más nuevo ingerido, la fase NO se repite (R15). */
  caduca_el: '2027-01-31',
  actualizacion_posterior: {
    fecha: '2026-11-19',
    enlace: 'https://icaa.gov.ar/wp-content/uploads/2026/11/BOLETIN-el-Nino_19-11-2026.pdf',
    nota: 'existe boletín posterior; federar contra el más reciente es del slice de ingesta',
  },
} as const;

// ---------- M-CLIMA-VIGILANCIA: ventana con fecha de fuente que caduca ----------

export const VENTANA_VIGILANCIA = {
  titulo: 'Ventana de vigilancia (deshielo)',
  estado: 'declarada',
  fechas_atencion: ['2026-11-29', '2026-12-01'],
  detalle:
    'El Departamento de Hidráulica señaló el 29/11 y el 01/12 como fechas que requieren especial atención por el aumento de temperatura en la alta cordillera y su efecto sobre el deshielo y los caudales. Variación reciente declarada del río San Juan: 40 → 120 → 300 → 150 m³/s.',
  fuente: {
    organismo: 'Departamento de Hidráulica (vía Radio Mil20 / Diario El Zonda)',
    titulo: 'Alerta en San Juan por el deshielo: cuáles son las dos fechas que generan preocupación',
    fecha: '2026-11-26',
    enlace: 'https://www.diarioelzondasj.com.ar/locales/alerta-en-san-juan-por-el-deshielo-cuales-son-las-dos-fechas-que-generan-preocupacion',
    estado: 'verificada',
  } as FuenteClima,
  cautela:
    'fuente secundaria (prensa que cita al funcionario): provisional hasta ingestar la fuente oficial del diseño (canvas climático M-CLIMA; copia Drive pendiente).',
  /** La ventana declarada termina el 01/12: la vigilancia se declara caduca
   * salvo fuente más nueva. */
  caduca_el: '2026-12-02',
} as const;

// ---------- M-CLIMA-BANCO: banco nivo-glaciológico, vacío honesto ----------

export const BANCO_AGUA: readonly DatoClima[] = [
  {
    titulo: 'Red de sensores nivo-glaciológica',
    valor: null,
    unidad: 'sensores',
    fuente: null,
    vacio: 'sin_fuente_ingestada',
  },
  {
    titulo: 'Nieve acumulada / deshielo de la temporada',
    valor: null,
    unidad: null,
    fuente: null,
    vacio: 'sin_fuente_ingestada',
  },
] as const;

// ---------- M-CLIMA-PROTOCOLO: COPRE y contingencias, enlazar no copiar ----------

export interface EnlaceProtocolo {
  titulo: string;
  enlace: string | null;
  fecha_consulta: string;
  estado: 'verificada' | 'unverified';
}

export const PROTOCOLOS_ENLAZADOS = {
  regla:
    'Enlazar no copiar (D3): el módulo nunca reproduce el protocolo ni emite avisos propios; el COPRE y la Defensa Civil mandan («la plataforma no es sirena»).',
  enlaces: [
    {
      titulo: 'COPRE San Juan (Coordinación Provincial de Respuesta ante Emergencias)',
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
      titulo: 'Contingencias municipales por departamento',
      enlace: null,
      fecha_consulta: '2026-11-30',
      estado: 'unverified',
    },
  ] as readonly EnlaceProtocolo[],
} as const;

// ---------- M-CLIMA-MODO-VERANO: campaña de relevamiento de drenajes ----------

export const MODO_VERANO = {
  titulo: 'Modo verano: relevamiento de drenajes (práctica acreditada)',
  estado: 'fuera_de_plataforma_temporada_2026',
  texto:
    'La campaña de relevamiento de drenajes como práctica acreditada (compuerta DL-7 vigente) corre esta temporada con un protocolo de una página FUERA de la plataforma: el relevamiento digital sigue anclado a tramos de vereda (LIC-R3) y todavía no acepta drenajes. La extensión de la compuerta está en el issue #697; cuando aterrice, las filas del protocolo migran por el mismo contrato.',
  /** Los reportes con evidencia entran por el flujo acreditado de reportes. */
  destino: '#reportar',
  no_es_sirena:
    'La plataforma no es sirena: el modo verano releva y documenta, jamás avisa; el SMN y la Defensa Civil mandan.',
  protocolo: 'protocolo-modo-verano (canvas, 30/11/2026)',
} as const;
