// ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO — PLAT-R4 (épica #817).
// Autodiagnóstico procomún de la plataforma como plataforma responsable:
// cada ítem con su evidencia real (EV/ADR) o con vacío declarado. Jamás
// auto-puntaje ni auto-calificación (anti-ranking también de la propia
// plataforma). Marco rector: docs/plat/PLAT-PROCOMUN-AUTODIAGNOSTICO.md.

export type EstadoItemProcomun = 'evidenciado' | 'vacio_declarado';

export const AUTODIAGNOSTICO_PROCOMUN = [
  {
    clave: 'datos_abiertos',
    item: 'Datos abiertos',
    compromiso: 'Los datos públicos se exportan en formatos abiertos con metadatos.',
    evidencia: 'Banco de exportación (RFC-029, EV-152): aGeoJSON RFC 7946, aCsv, aJsonLd, metadatos IDERA.',
    estado: 'evidenciado' as const,
  },
  {
    clave: 'gobernanza_participativa',
    item: 'Gobernanza participativa',
    compromiso: 'Toda decisión estructural se ratifica por la dirección y queda trazada.',
    evidencia: 'Registro de evidencia en transparencia bajo #lab (EV-114 a EV-196) y ADRs públicos con trazabilidad en issues.',
    estado: 'evidenciado' as const,
  },
  {
    clave: 'proteccion_datos',
    item: 'Protección de datos personales',
    compromiso: 'Anti-PII del lado servidor y cliente; agregación mínima de k≥5.',
    evidencia: 'Ley 25.326 + ADR-027 (sin PII, sin eco) + ADR-069 (k≥5, patrón Iglesia).',
    estado: 'evidenciado' as const,
  },
  {
    clave: 'externalidades',
    item: 'Externalidades medidas',
    compromiso: 'Beneficios ambientales o sociales solo con medición acreditada.',
    evidencia: 'Regla del efecto rebote en M-PLAT: sin medición no hay afirmación.',
    estado: 'evidenciado' as const,
  },
  {
    clave: 'recursos_comunes',
    item: 'Recursos comunes de propiedad compartida',
    compromiso: 'Los datos territoriales documentados son del territorio.',
    evidencia: 'Exposición pública de lectura + exportación abierta (ítem datos abiertos).',
    estado: 'evidenciado' as const,
  },
  {
    clave: 'financiamiento',
    item: 'Financiamiento declarado',
    compromiso: 'Declaración honesta del financiamiento de la plataforma.',
    evidencia: 'La dirección aún no declaró el financiamiento de la plataforma: el vacío se declara y no es un cero (R15).',
    estado: 'vacio_declarado' as const,
  },
  {
    clave: 'gobernanza_tecnologia',
    item: 'Gobernanza de la tecnología',
    compromiso: 'Código y decisiones legibles por cualquiera.',
    evidencia: 'Repositorio abierto + ADRs + contrato de API publicado.',
    estado: 'evidenciado' as const,
  },
] as const;

export const REGLA_AUTODIAGNOSTICO =
  'Cada ítem con evidencia o con vacío declarado; jamás auto-puntaje ni auto-calificación: el autodiagnóstico es una declaración verificable, no un marketing.';
