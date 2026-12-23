// Patrones de PII argentina (ADR-027) — módulo compartido (CORE-004 R5b, #87).
// La política anti-PII es de la API, no de una ruta: la ingesta de eventos
// (events.ts) y la escritura ciudadana de activos (activos.ts) aplican los
// MISMOS patrones. Extracción literal desde routes/events.ts — sin cambio de
// comportamiento: events-anti-pii.test.ts sigue verificando la ingesta.

const PII_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: 'CUIT/CUIL', regex: /\b\d{2}-\d{8}-\d\b/ },
  { name: 'DNI', regex: /\b\d{1,2}\.?\d{3}\.?\d{3}\b/ },
  { name: 'email', regex: /[\w.+-]+@[\w-]+\.[\w.-]+/ },
  { name: 'teléfono AR', regex: /\+54[\d\s().-]{8,}|\b011[\d\s().-]{8,}/ },
  // Los de San Juan como los escribe la gente (WP-0.11): el patrón de arriba
  // solo ve «+54» y el 011 de Buenos Aires, y un «264 512 3456» quedaba
  // publicado. Los números nacionales tienen diez cifras: 264 + 7, y en Jáchal,
  // Calingasta y Valle Fértil 2647, 2648 y 2646 + 6. No mira números pegados
  // a un punto, una coma o una letra, para no confundir una coordenada
  // (-68.2641234567), un monto (264.123.456) o un identificador.
  {
    name: 'teléfono AR',
    regex: /(?<![\w.,-])(?:54[\s-]?(?:9[\s-]?)?)?0?264[\s()-]{0,3}(?:15[\s-]?)?\d(?:[\s-]?\d){6}(?!\w)/,
  },
  // Celular sin característica: «15 412 3456», «154123456».
  { name: 'teléfono AR', regex: /(?<![\w.,-])15[\s-]?[4-6]\d{2}[\s-]?\d{4}(?!\w)/ },
];

/**
 * Detecta PII argentina en un texto serializado (ADR-020 cond. 1, Ley 25.326).
 * Devuelve el nombre del patrón detectado o null. El llamador responde con un
 * mensaje genérico: nunca repite el valor sospechoso en la respuesta ni en
 * stdout — el rechazo es ANTES de persistir y sin eco del valor.
 */
export function detectaPII(serialized: string): string | null {
  for (const patron of PII_PATTERNS) {
    if (patron.regex.test(serialized)) return patron.name;
  }
  return null;
}
