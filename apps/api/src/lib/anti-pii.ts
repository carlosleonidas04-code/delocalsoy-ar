// Patrones de PII argentina (ADR-027) — módulo compartido (CORE-004 R5b, #87).
// La política anti-PII es de la API, no de una ruta: la ingesta de eventos
// (events.ts) y la escritura ciudadana de activos (activos.ts) aplican los
// MISMOS patrones. Extracción literal desde routes/events.ts — sin cambio de
// comportamiento: events-anti-pii.test.ts sigue verificando la ingesta.

// Lo que la gente pone entre las cifras de un teléfono: espacio o guion, también
// los largos que escribe solo el teclado del celular.
const SEP = '[\\s\\u2010-\\u2015-]';
// Con punto solo cuando los grupos son de teléfono (3-3-4): «264.123.456» es un monto.
const SEP_PUNTO = '[\\s.\\u2010-\\u2015-]';
// Un número pegado a una letra, un punto, una coma o un guion es parte de otra cosa.
const INICIO = '(?<![\\w.,\\u2010-\\u2015-])';
const FIN = '(?!\\w)';
// Lo que vuelve seguro que «425-1234» no es un fijo: el nombre de un trámite, un
// lote o una ruta justo antes, o una medida justo después. El texto llega como
// JSON, así que un renglón nuevo se ve como «\n» pegado a la palabra.
// Después de «nota:», «reclamo:», «trámite:» o «medidor:» puede venir un
// teléfono: esas cuatro, sin dos puntos.
const NO_ES_FIJO_ANTES =
  '(?<!(?:(?<![\\wáéíóúüñ])|(?<=\\\\[nrt]))' +
  '(?:(?:expedientes?|exptes?|exp|padr[oó]n(?:es)?|resoluci[oó]n(?:es)?|ordenanzas?|decretos?|ley|manzana|lotes?|parcelas?|(?:ruta|rn|rp)(?:\\s+(?:nacional|provincial))?|km|kil[oó]metro)[.:]?|(?:nota|reclamos?|tr[aá]mites?|medidor(?:es)?)\\.?)' +
  '\\s*(?:(?:n\\.?[°º]|n(?:ro|[uú]mero)?|#)\\.?\\s*)?)';
const NO_ES_FIJO_DESPUES =
  '(?!\\s*(?:metros?|mts?|m[2²]?|msnm|kil[oó]metros?|km|hect[aá]reas?|litros?|kilos?|kg|pesos)(?![\\wáéíóúüñ]|\\.?\\s*\\d))';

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
    regex: new RegExp(INICIO + '(?:54' + SEP + '?(?:9' + SEP + '?)?)?0?264[\\s()\\u2010-\\u2015-]{0,3}(?:15' + SEP + '?)?\\d(?:' + SEP + '?\\d){6}' + FIN),
  },
  // Con puntos: «264.512.3456», «(0264) 421.3456», «264.15.412.3456».
  {
    name: 'teléfono AR',
    regex: new RegExp(INICIO + '(?:54' + SEP_PUNTO + '?(?:9' + SEP_PUNTO + '?)?)?0?264[\\s.()\\u2010-\\u2015-]{0,3}(?:15' + SEP_PUNTO + '?)?\\d{3}' + SEP_PUNTO + '\\d{4}' + FIN),
  },
  // Celular sin característica: «15 412 3456», «155 123 456», «15.412.3456».
  { name: 'teléfono AR', regex: new RegExp(INICIO + '15' + SEP + '?[4-6](?:' + SEP + '?\\d){6}' + FIN) },
  { name: 'teléfono AR', regex: new RegExp(INICIO + '15' + SEP_PUNTO + '?[4-6]\\d{2}' + SEP_PUNTO + '\\d{4}' + FIN) },
  // Fijo sin característica: «421-3456». Si las cuatro cifras del final son un
  // año se deja pasar («Ordenanza 425-2026»): no hay forma de distinguirlos.
  // Tampoco se mira si el texto dice qué es: «expediente 425-1234», «436 1500 metros».
  {
    name: 'teléfono AR',
    regex: new RegExp(
      INICIO + NO_ES_FIJO_ANTES + '4[2-9]\\d' + SEP + '(?!(?:19|20)\\d{2}' + FIN + ')\\d{4}' + FIN + NO_ES_FIJO_DESPUES,
      'i',
    ),
  },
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
