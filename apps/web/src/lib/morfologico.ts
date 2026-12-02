// LIC-05 LABORATORIO DE FUTUROS — MORF-R1: análisis morfológico del sistema
// territorial (#735). Método de Zwicky (GBN, Godet/Ritchey) aplicado al
// organismo provincial: 12 dimensiones (10 base + 2 transversales
// nutrientes) con estados MECE y etiqueta epistémica. Esta lib es la FUENTE
// ÚNICA de verdad del módulo: el panel es presentación pura y jamás trae
// datos de servidor. REGLAS: 0 rutas nuevas (openapi v7.54.0, 83 paths,
// intacta — R9 por verificación); anti-ranking configuracional (los
// escenarios jamás se ordenan por deseabilidad); R15: los vacíos se
// declaran, null ≠ 0; horizonte 2036 ratificado por la DH (02/12/2026).

export const SIN_INGESTA_DE_SERVIDOR =
  'MORF-R1 v0.1 no lee ni escribe al servidor: el campo morfológico es estático, con etiqueta epistémica y fuente declaradas por estado. La federación de datos es un slice posterior.';

export const LIMITE_DE_ROL =
  'Anti-ranking configuracional: las configuraciones y dimensiones jamás se ordenan por deseabilidad ni puntaje. Cada una responde qué parte del sistema es y a qué flujo sirve. El Laboratorio de Futuros explora futuros posibles, no predice ni prescribe.';

export const REGLA_EPISTEMICA =
  'Todo estado lleva etiqueta epistémica: evidenciado (fuente con fecha), hipótesis (con razonamiento declarado) o vacío declarado (sin dato aún, que no es un cero). Los estados no configurables no participan de escenarios.';

export type Episteme = 'evidenciado' | 'hipotesis' | 'vacio_declarado';

export type TipoDimension = 'base' | 'nutriente';

export interface EstadoDimension {
  key: string;
  etiqueta: string;
  episteme: Episteme;
  /** false = no participa de configuraciones (solo vacíos declarados). */
  configurable?: boolean;
}

export interface Dimension {
  /** Clave corta de la dimensión (D1..D12). */
  key: string;
  nombre: string;
  tipo: TipoDimension;
  /** Solo nutrientes: claves de las dimensiones que fortalece. Base = []. */
  nutre: readonly string[];
  estados: readonly EstadoDimension[];
}

export const DIMENSIONES: readonly Dimension[] = [
  {
    key: 'D1',
    nombre: 'Agua (flujo fundacional)',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'agua-regulada', etiqueta: 'Abundancia regulada: ciclo favorable y gestión efectiva en los diques', episteme: 'hipotesis' },
      { key: 'agua-escasez-gestionada', etiqueta: 'Escasez estructural gestionada: redistribución dura del riego entre oasis', episteme: 'hipotesis' },
      { key: 'agua-escasez-conflicto', etiqueta: 'Escasez en conflicto inter-uso: minería, agro y ciudad en tensión', episteme: 'hipotesis' },
      { key: 'agua-exceso', etiqueta: 'Régimen de exceso transitorio: el exceso golpea infraestructura pensada para la sequía', episteme: 'evidenciado' },
      { key: 'agua-sin-dato', etiqueta: 'Sin dato: hipótesis suspendida hasta fuente', episteme: 'vacio_declarado', configurable: false },
    ],
  },
  {
    key: 'D2',
    nombre: 'Clima y energía convectiva',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'clima-oscilacion', etiqueta: 'La oscilación sequía/exceso como régimen permanente', episteme: 'hipotesis' },
      { key: 'clima-aridizacion', etiqueta: 'Aridización acentuada: retroceso estructural del banco de agua cordillerano', episteme: 'hipotesis' },
      { key: 'clima-extremos', etiqueta: 'Extremos convectivos intensificados: tormentas severas, Zonda y granizo', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D3',
    nombre: 'Riesgo aluvional y sísmico',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'riesgo-vigilancia-propia', etiqueta: 'Vigilancia propia: red pública de sensores montada en alta montaña', episteme: 'hipotesis' },
      { key: 'riesgo-vigilancia-prestada', etiqueta: 'Vigilancia prestada: monitoreo apoyado en informes mineros, aviso medido en minutos', episteme: 'evidenciado' },
      { key: 'riesgo-reactiva', etiqueta: 'Respuesta reactiva: sin red ni protocolos consolidados, se documenta el daño', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D4',
    nombre: 'Demografía y asentamiento',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'demo-metropolitana', etiqueta: 'Concentración metropolitana: el oasis central sigue densificando', episteme: 'hipotesis' },
      { key: 'demo-dispersion-este', etiqueta: 'Dispersión con desiertos de servicios en el este provincial', episteme: 'evidenciado' },
      { key: 'demo-corredores', etiqueta: 'Reconfiguración por corredores: nuevas centralidades en RN 40, RN 150 y el este', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D5',
    nombre: 'Economía productiva',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'eco-minera', etiqueta: 'Deriva minera: los megaproyectos condicionan presupuesto y política del territorio', episteme: 'hipotesis' },
      { key: 'eco-agro-diversificada', etiqueta: 'Agro diversificado: cadenas olivícola, vinícola, ajo y melón con indicación geográfica revalorizadas', episteme: 'hipotesis' },
      { key: 'eco-dual', etiqueta: 'Dual territorial: enclave minero coexistiendo con agro en contracción', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D6',
    nombre: 'Conectividad y corredores',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'con-abiertos', etiqueta: 'Corredores abiertos: RN 20, RN 40 y RN 150 con Agua Negra operativos', episteme: 'hipotesis' },
      { key: 'con-parciales', etiqueta: 'Corredores parciales: RN 20 en ejecución; RN 150 y Agua Negra en fase oficial conditional o pre-ejecución', episteme: 'evidenciado' },
      { key: 'con-parados', etiqueta: 'Corredores parados: cartera vial sin ejecución, aislamiento estructural del oeste y el este', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D7',
    nombre: 'Gobernanza y datos',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'gob-federada', etiqueta: 'Gobernanza federada: datos oficiales y comunitarios como fuentes legítimas con estados honestos', episteme: 'hipotesis' },
      { key: 'gob-comunitaria', etiqueta: 'Gobernanza comunitaria de reserva: la plataforma es la única fuente territorial confiable en varios nodos', episteme: 'hipotesis' },
      { key: 'gob-cerrada', etiqueta: 'Gobernanza oficial cerrada: datos privados o intermitentes, la plataforma compensa con relevamiento acreditado', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D8',
    nombre: 'Participación y práctica territorial',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'part-internalizada', etiqueta: 'Práctica internalizada: acreditación y relevamiento comunitario como rutina institucionalizada', episteme: 'hipotesis' },
      { key: 'part-piloto', etiqueta: 'Práctica piloto: vigente en los nodos activos; el resto espera', episteme: 'evidenciado' },
      { key: 'part-latente', etiqueta: 'Práctica latente: plataforma operativa con participación mínima', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D9',
    nombre: 'Salud y bienestar urbano',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'sal-determinantes', etiqueta: 'Determinantes en agenda: salud urbana como política explícita (calor, agua segura, entorno alimentario)', episteme: 'hipotesis' },
      { key: 'sal-asistencial', etiqueta: 'Modelo asistencial prevalente: se responde al efecto, no al determinante', episteme: 'hipotesis' },
      { key: 'sal-crisis', etiqueta: 'Crisis sanitaria climática: evento con impacto sanitario masivo en asentamientos', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D10',
    nombre: 'Patrimonio e identidad',
    tipo: 'base',
    nutre: [],
    estados: [
      { key: 'pat-motor', etiqueta: 'Patrimonio motor: identidad como base de desarrollo y turismo con capacidad gestionada', episteme: 'hipotesis' },
      { key: 'pat-estatico', etiqueta: 'Patrimonio protegido estático: registro y protección sin proyecto de desarrollo', episteme: 'hipotesis' },
      { key: 'pat-erosionado', etiqueta: 'Patrimonio erosionado: expansión sin institucionalidad sobre paisaje y memoria', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D11',
    nombre: 'Educación y formación territorial (nutriente)',
    tipo: 'nutriente',
    nutre: ['D7', 'D8', 'D9', 'D10'],
    estados: [
      { key: 'edu-ecosistema-formado', etiqueta: 'Ecosistema formado: licenciatura operativa con práctica acreditada internalizada por nodo', episteme: 'hipotesis' },
      { key: 'edu-piloto', etiqueta: 'Piloto educativo: licenciatura en diseño, campus parcial, práctica dependiente de pocos operadores', episteme: 'evidenciado' },
      { key: 'edu-brecha', etiqueta: 'Brecha formativa: el talento territorial se forma fuera o migra; sin relevadores suficientes', episteme: 'hipotesis' },
    ],
  },
  {
    key: 'D12',
    nombre: 'Energía (nutriente)',
    tipo: 'nutriente',
    nutre: ['D1', 'D2', 'D5', 'D6', 'D9'],
    estados: [
      { key: 'ener-transicion', etiqueta: 'Transición diversificada: solar, biogás e hidro integrados con plan; demanda minera compensada', episteme: 'hipotesis' },
      { key: 'ener-hidro-urbana', etiqueta: 'Hidro-urbana prevalente: solar y biogás marginales, la energía se piensa como tema del agua', episteme: 'evidenciado' },
      { key: 'ener-extractiva', etiqueta: 'Demanda extractiva: la agenda energética la dicta el consumo extractivo con costo territorial interno', episteme: 'hipotesis' },
    ],
  },
];

export const REGLA_NUTRICION =
  'Las dimensiones nutrientes no describen una capa del territorio: fortalecen a las demás. La educación (D11) sustenta participación, gobernanza de datos, salud y patrimonio; la energía (D12) condiciona economía, agua, clima, corredores y salud.';

/** Espacio bruto de combinaciones: producto de los estados por dimensión
 * (los no configurables cuentan en el campo, no en los escenarios). */
export const ESPACIO_BRUTO: number = DIMENSIONES.reduce(
  (total, d) => total * d.estados.length,
  1,
);

export function dimensionPorClave(key: string): Dimension | null {
  return DIMENSIONES.find((d) => d.key === key) ?? null;
}
