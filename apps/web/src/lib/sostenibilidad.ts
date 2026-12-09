// ÁREA DE SOSTENIBILIDAD URBANA Y LOCAL DEL TERRITORIO — SOST-R1 (épica #890).
// Módulo M-SOST transversal: vocabulario del METABOLISMO DEL NODO (flujos,
// forma y ambientes). Fuente única de verdad en esta lib; el panel es
// presentación pura. Complemento de M-CUENCA/M-CUEN (agua de cuenca: aquí se
// lee el agua URBANA del nodo), M-HQSL (funciones), M-DONUT (base/techo),
// M-ALUVIÓN (eventos) y corredores IT-R3 (matriz verde como hipótesis).
// Decisión DH (iteraciones 1-2): uso de la fuente SOLO INSPIRACIÓN DE DISEÑO
// (patrón IICA): formulación propia, sin citas literales; las anclas
// argentinas quedan FUERA de la lib. 0 rutas nuevas (openapi intacta);
// sin migraciones; sin ingesta de servidor (compuerta DL-7).

export type EstadoEstructuraSost = 'referencia_teorica' | 'sin_ingesta' | 'unverified';

export const PIE_FUENTE_MODULO =
  'Formulación propia del método de lectura del nodo: la obra de referencia se usa únicamente como inspiración de diseño y no se cita en la plataforma.';

export const SIN_INGESTA_DE_SERVIDOR =
  'Este módulo no ingesta datos de servidor: sus lecturas nacen sin_ingesta y solo se completan con fuente acreditada (un valor pendiente jamás se muestra como cero).';

export const SIN_CARTOGRAFIA_PROPIA =
  'Sin geometrías propias: la matriz verde y la interfaz del oasis son hipótesis de diseño sin trazado cartográfico, jamás delimitaciones oficiales.';

export interface EstructuraSost {
  clave: string;
  nombre: string;
  descripcion: string;
  estado: EstadoEstructuraSost;
}

export interface ReglaSost {
  id: string;
  texto: string;
}

// 1) Flujos del metabolismo del nodo: qué entra, qué circula y qué sale.
export const FLUJOS_METABOLISMO: EstructuraSost[] = [
  { clave: 'agua', nombre: 'Agua', descripcion: 'Flujo que sostiene el oasis: entra por captación y riego, circula por consumo y sale como efluente tratado. Se lee junto a los módulos de cuenca, que aportan la mirada de la cuenca; aquí se lee el agua urbana del nodo.', estado: 'referencia_teorica' },
  { clave: 'energia', nombre: 'Energía', descripcion: 'Flujo que mueve el nodo: entra como energía de red o generación cercana, circula por usos domésticos y productivos y se pierde como demanda evitable si la forma urbana no acompaña.', estado: 'referencia_teorica' },
  { clave: 'materiales', nombre: 'Materiales', descripcion: 'Flujo de insumos de construcción y consumo: su ciclo define la huella del nodo más que cualquier tecnología aislada.', estado: 'referencia_teorica' },
  { clave: 'alimentos', nombre: 'Alimentos', descripcion: 'Flujo que une oasis y ciudad: producción del valle, abastecimiento local y huertas urbanas como acortamiento de la cadena.', estado: 'referencia_teorica' },
  { clave: 'personas', nombre: 'Personas y movilidad', descripcion: 'Flujo de desplazamientos cotidianos: su longitud depende de la mezcla de usos; se lee con los módulos de proximidad y corredores.', estado: 'referencia_teorica' },
  { clave: 'residuos', nombre: 'Residuos', descripcion: 'Flujo de salida del metabolismo: la jerarquía (prevenir, reutilizar, reciclar, valorizar, disponer) ordena su lectura; la plataforma jamás opera la gestión.', estado: 'referencia_teorica' },
];

// 2) Balance del nodo: tres lecturas por flujo, nacidas sin ingesta.
export const BALANCE_NODO: EstructuraSost[] = [
  { clave: 'entrada', nombre: 'Entrada', descripcion: 'Cuánto entra del flujo al nodo por unidad de tiempo (solo con fuente acreditada).', estado: 'sin_ingesta' },
  { clave: 'uso_interno', nombre: 'Uso interno', descripcion: 'Cómo circula el flujo dentro del nodo: usos declarados por el actor correspondiente.', estado: 'sin_ingesta' },
  { clave: 'salida', nombre: 'Salida', descripcion: 'Qué devuelve el nodo al entorno: efluentes, emisiones, residuos y excedentes reutilizables.', estado: 'sin_ingesta' },
];

// 3) Complejidad del nodo: mezcla de usos como forma, sin puntaje.
export const COMPLEJIDAD_NODO: EstructuraSost[] = [
  { clave: 'habitar', nombre: 'Habitar', descripcion: 'Presencia declarada de vivienda en el área leída del nodo.', estado: 'sin_ingesta' },
  { clave: 'producir', nombre: 'Producir', descripcion: 'Presencia declarada de actividades productivas y de servicios.', estado: 'sin_ingesta' },
  { clave: 'abastecer', nombre: 'Abastecer', descripcion: 'Presencia declarada de comercio y equipamiento de abastecimiento cotidiano.', estado: 'sin_ingesta' },
  { clave: 'encontrarse', nombre: 'Encontrarse', descripcion: 'Presencia declarada de espacios de encuentro, cultura y vida comunitaria.', estado: 'sin_ingesta' },
];

// 4) Matriz verde: corredores como hipótesis de diseño, sin geometría.
export const MATRIZ_VERDE: EstructuraSost[] = [
  { clave: 'arbolado_calle', nombre: 'Arbolado de calle', descripcion: 'Corredor lineal de sombra y permeabilidad sobre la trama viaria; su continuidad se lee por tramos declarados.', estado: 'referencia_teorica' },
  { clave: 'corredor_canal', nombre: 'Corredor de canal', descripcion: 'Franja asociada a la red de canales del oasis: el corredor vegetado acompaña al agua de riego sin sustituirla.', estado: 'referencia_teorica' },
  { clave: 'borde_perimetro', nombre: 'Borde perimetral', descripcion: 'Cinturón de transición entre el nodo y su entorno inmediato: filtra el efecto barrera del borde construido.', estado: 'referencia_teorica' },
  { clave: 'pulmón_interno', nombre: 'Pulmón interno', descripcion: 'Espacio vegetado interior que descongestiona y da acceso a la naturaleza dentro del tejido compacto.', estado: 'referencia_teorica' },
];

// Etiquetas de conectividad de la matriz verde (palabras, no puntajes).
export const ETIQUETAS_CONECTIVIDAD_VERDE: EstructuraSost[] = [
  { clave: 'continua', nombre: 'Continua', descripcion: 'El corredor se puede recorrer de extremo a extremo sin rupturas declaradas.', estado: 'referencia_teorica' },
  { clave: 'discontinua', nombre: 'Discontinua', descripcion: 'Hay tramos con ruptura declarada: el corredor existe pero pierde continuidad.', estado: 'referencia_teorica' },
  { clave: 'aislada', nombre: 'Aislada', descripcion: 'El espacio verde existe pero no conecta con otros: efecto isla.', estado: 'referencia_teorica' },
  { clave: 'sin_dato', nombre: 'Sin dato', descripcion: 'No hay lectura declarada del tramo: ausencia de dato, jamás un cero.', estado: 'referencia_teorica' },
];

// 5) Modos de movilidad del nodo: lectura declarada, sin reparto calculado.
export const MODOS_MOVILIDAD: EstructuraSost[] = [
  { clave: 'a_pie', nombre: 'A pie', descripcion: 'Desplazamiento peatonal: la proximidad es la infraestructura real de este modo.', estado: 'sin_ingesta' },
  { clave: 'bici', nombre: 'Bicicleta', descripcion: 'Desplazamiento en bici: lectura de presencia de red declarada y continuidad.', estado: 'sin_ingesta' },
  { clave: 'colectivo', nombre: 'Transporte colectivo', descripcion: 'Modo colectivo: se lee su presencia y cercanía declarada, jamás se administra el servicio.', estado: 'sin_ingesta' },
  { clave: 'auto', nombre: 'Automóvil', descripcion: 'Modo motorizado privado: su peso relativo se declara con fuente; no se calcula ni se promueve.', estado: 'sin_ingesta' },
  { clave: 'moto', nombre: 'Motocicleta', descripcion: 'Modo motorizado liviano: lectura declarada de presencia en el nodo.', estado: 'sin_ingesta' },
];

// 6) Patrimonio del nodo: stock construido como recurso, no como flujo.
export const PATRIMONIO_NODO: EstructuraSost[] = [
  { clave: 'en_uso', nombre: 'En uso', descripcion: 'Stock construido con uso declarado: el suelo del nodo es patrimonio, no producción.', estado: 'sin_ingesta' },
  { clave: 'vacante', nombre: 'Vacante', descripcion: 'Stock construido sin uso declarado: recurso social latente antes que suelo nuevo.', estado: 'sin_ingesta' },
  { clave: 'en_rehabilitacion', nombre: 'En rehabilitación', descripcion: 'Stock en proceso declarado de rehabilitación o reconversión de uso.', estado: 'sin_ingesta' },
];

// 7) Agua urbana del nodo: usos declarados; la cuenca queda en su módulo.
export const AGUA_NODO: EstructuraSost[] = [
  { clave: 'consumo_domiciliario', nombre: 'Consumo domiciliario', descripcion: 'Uso residencial declarado del agua del nodo; lectura con fuente, sin administración del servicio.', estado: 'sin_ingesta' },
  { clave: 'espacios_comunes', nombre: 'Espacios comunes', descripcion: 'Uso declarado en espacios públicos y equipamientos: riego y limpieza.', estado: 'sin_ingesta' },
  { clave: 'reuso', nombre: 'Reúso', descripcion: 'Reutilización declarada de efluentes tratados para usos compatibles.', estado: 'sin_ingesta' },
  { clave: 'huertas', nombre: 'Huertas y riego productivo urbano', descripcion: 'Uso productivo urbano declarado: huertas y riego que acortan la cadena alimentaria del oasis.', estado: 'sin_ingesta' },
];

// 8) Energía del nodo: fuentes declaradas y cercanía generación-consumo.
export const ENERGIA_NODO: EstructuraSost[] = [
  { clave: 'red', nombre: 'Red general', descripcion: 'Energía de red: lectura declarada de dependencia del nodo.', estado: 'sin_ingesta' },
  { clave: 'solar_distribuida', nombre: 'Solar distribuida', descripcion: 'Generación cercana al consumo declarada en el nodo: la forma urbana acompaña a la autosuficiencia.', estado: 'sin_ingesta' },
  { clave: 'biomasa', nombre: 'Biomasa', descripcion: 'Aprovechamiento declarado de residuos orgánicos y poda como fuente local.', estado: 'sin_ingesta' },
  { clave: 'eficiencia', nombre: 'Eficiencia de uso', descripcion: 'Lectura declarada de demanda evitable por forma urbana, bioclimática y equipamiento.', estado: 'sin_ingesta' },
];

// 9) Materiales del nodo: jerarquía de residuos como lectura (no operación).
export const MATERIALES_NODO: EstructuraSost[] = [
  { clave: 'prevencion', nombre: 'Prevención', descripcion: 'No generar: la lectura más alta de la jerarquía, declarada por el actor del nodo.', estado: 'referencia_teorica' },
  { clave: 'reutilizacion', nombre: 'Reutilización', descripcion: 'Dar segundo uso: lectura declarada de prácticas de reutilización.', estado: 'referencia_teorica' },
  { clave: 'reciclaje', nombre: 'Reciclaje', descripcion: 'Separación y reciclado declarados en origen y su calidad.', estado: 'referencia_teorica' },
  { clave: 'valorizacion', nombre: 'Valorización', descripcion: 'Aprovechamiento declarado de lo no reciclable (compostaje, energía).', estado: 'referencia_teorica' },
  { clave: 'disposicion', nombre: 'Disposición final', descripcion: 'Último recurso de la jerarquía: su peso relativo se declara, nunca se administra.', estado: 'referencia_teorica' },
];

// 10) Ambientes del nodo: aire y sonido como estados declarados.
export const AMBIENTES_NODO: EstructuraSost[] = [
  { clave: 'aire', nombre: 'Aire', descripcion: 'Estado declarado del aire del nodo con su fuente; la plataforma no mide ni pronostica.', estado: 'sin_ingesta' },
  { clave: 'sonido_exterior', nombre: 'Sonido del espacio público', descripcion: 'Lectura declarada de idoneidad del escenario sonoro exterior: el sonido que sirve a la actividad del lugar.', estado: 'sin_ingesta' },
  { clave: 'sonido_descanso', nombre: 'Sonido del descanso', descripcion: 'Lectura declarada de ambientes interiores destinados al descanso.', estado: 'sin_ingesta' },
  { clave: 'sonido_trabajo', nombre: 'Sonido del trabajo', descripcion: 'Lectura declarada de ambientes interiores destinados al trabajo.', estado: 'sin_ingesta' },
];

// 11) Riesgos climáticos del nodo: DOS CARAS (mitigar y adaptar), jamás predicción.
export interface RiesgoClimaticoSost extends EstructuraSost {
  mitigacion: string;
  adaptacion: string;
}
export const RIESGOS_CLIMATICOS: RiesgoClimaticoSost[] = [
  { clave: 'viento_calido_oeste', nombre: 'Viento cálido del oeste', descripcion: 'Viento descendente cálido y seco que golpea al oasis: se lee como evento declarado con los módulos de eventos existentes.', estado: 'sin_ingesta', mitigacion: 'La forma urbana y el verde reducen la demanda que el evento agrava.', adaptacion: 'Sombra, cerramiento y protocolos de cuidado declarados para los días de evento.' },
  { clave: 'sequia', nombre: 'Sequía', descripcion: 'Menor disponibilidad hídrica declarada: lectura cruzada con el balance del nodo y la cuenca.', estado: 'sin_ingesta', mitigacion: 'Gestión de demanda y reúso reducen la presión sobre la fuente.', adaptacion: 'Prioridades de uso declaradas y protocolos de escasez.' },
  { clave: 'calor_extremo', nombre: 'Calor extremo', descripcion: 'Olas de calor declaradas: el confort térmico del espacio público se lee como parte del hábitat.', estado: 'sin_ingesta', mitigacion: 'Matriz verde y sombra reducen el calentamiento local.', adaptacion: 'Refugios climáticos y horarios de cuidado declarados.' },
  { clave: 'escorrentia', nombre: 'Escorrentía torrencial', descripcion: 'Escurrimiento brusco de pedemonte tras lluvias intensas: se lee junto a los módulos de amenazas y eventos.', estado: 'sin_ingesta', mitigacion: 'Suelo permeable y verde que frenan la escorrentía en origen.', adaptacion: 'Lectura de zonas de paso de agua y cuidado del borde del oasis.' },
];

// 12) Interfaz del oasis: tipos de borde del nodo, sin límites trazados.
export const INTERFAZ_OASIS: EstructuraSost[] = [
  { clave: 'frutihorticola', nombre: 'Borde frutihortícola', descripcion: 'Transición con producción intensiva del valle: intercambio de alimentos y trabajo con la ciudad.', estado: 'referencia_teorica' },
  { clave: 'pedemonte', nombre: 'Borde de pedemonte', descripcion: 'Transición con la montaña: riesgo de escurrimiento por un lado, valor paisajístico y biológico por el otro.', estado: 'referencia_teorica' },
  { clave: 'llanura_arida', nombre: 'Borde de llanura árida', descripcion: 'Transición con el secano: el límite entre oasis y llanura se mantiene nítido para no perder complejidad de ninguno de los dos.', estado: 'referencia_teorica' },
  { clave: 'corredor_fluvial', nombre: 'Borde de corredor fluvial', descripcion: 'Transición con el río: conexión ecológica y recreativa con cautela de crecidas.', estado: 'referencia_teorica' },
];

// Reglas del módulo (9): espejo del contrato de la casa.
export const REGLAS_MSOST: ReglaSost[] = [
  { id: 'REGLA_USO_FUENTE', texto: 'Formulación propia: la obra de referencia solo inspira el diseño y jamás se cita, con nombres ni cifras, dentro de la plataforma.' },
  { id: 'REGLA_METABOLISMO_LEIDO', texto: 'El metabolismo del nodo se LEE y se DECLARA: la plataforma jamás opera redes, recolección, tránsito ni administra recursos.' },
  { id: 'REGLA_COMPLEJIDAD_POR_CATEGORIAS', texto: 'La complejidad y la mixticidad se leen con categorías y estados: jamás valores agregados, escalas numéricas de síntesis ni listados de nodos por mérito.' },
  { id: 'REGLA_MATRIZ_ETIQUETAS', texto: 'Las matrices de lectura usan etiquetas de palabra con frontera, nunca valores numéricos de síntesis; el orden de presentación es el del diseño ratificado.' },
  { id: 'REGLA_DATOS', texto: 'null ≠ 0: sin ingesta acreditada toda lectura es sin_ingesta; anti-PII (datos personales jamás en el metabolismo del nodo).' },
  { id: 'LIMITE_DE_ROL', texto: 'El módulo documenta sostenibilidad: no regula, no fiscaliza, no certifica ni avala gestiones de terceros.' },
  { id: 'REGLA_DOS_CARAS', texto: 'Todo riesgo climático se lee con sus dos caras (mitigar y adaptar), nunca con una sola.' },
  { id: 'REGLA_CAUTELA_TEMPORAL', texto: 'Toda referencia de contexto lleva cautela de época y de jurisdicción: la lectura es una hipótesis de trabajo, no un diagnóstico oficial.' },
  { id: 'REGLA_ANTI_PII', texto: 'Ninguna lectura del nodo identifica personas: agregados con k-anonimato cuando la escala lo amerite.' },
];

export const ESTRUCTURAS_MSOST = {
  flujos: FLUJOS_METABOLISMO,
  balance: BALANCE_NODO,
  complejidad: COMPLEJIDAD_NODO,
  matrizVerde: MATRIZ_VERDE,
  conectividadVerde: ETIQUETAS_CONECTIVIDAD_VERDE,
  modos: MODOS_MOVILIDAD,
  patrimonio: PATRIMONIO_NODO,
  agua: AGUA_NODO,
  energia: ENERGIA_NODO,
  materiales: MATERIALES_NODO,
  ambientes: AMBIENTES_NODO,
  riesgos: RIESGOS_CLIMATICOS,
  interfaz: INTERFAZ_OASIS,
} as const;
