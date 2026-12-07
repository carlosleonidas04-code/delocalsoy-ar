// ÁREA DE MARKETPLACE Y VITRINA DEL TERRITORIO — MV-R1 (épica #842).
// Fuente única de verdad del módulo M-MV: estructuras conceptuales que
// describen la vitrina (la cara visible de la oferta de un nodo) y el
// marketplace (canal documentado, jamás operado por la plataforma).
// Sin fetch, sin servidor, sin ingesta. R15: los vacíos se declaran
// (null ≠ 0). Anti-ranking estructural. Decisión DH (iteraciones 1-2,
// 2026-12-06): solo inspiración de diseño (patrón IICA): formulación
// propia, sin citas literales; la obra fuente queda fuera de RAG y del
// catálogo C6; las anclas argentinas quedan FUERA de la lib.

export type EstadoEstructuraMv =
  | 'referencia_teorica'
  | 'sin_ingesta'
  | 'unverified';

export const SIN_INGESTA_DE_SERVIDOR =
  'Módulo sin ingesta de servidor: toda lectura y todo dato de la vitrina nacen vacíos declarados y se llenarán solo con fuente acreditada por la compuerta territorial. El vacío no es un cero.';

export const PIE_FUENTE_MODULO =
  'Fuente: guía práctica de comercio electrónico para pymes de una asociación española de economía digital, usada solo como inspiración de diseño con formulación propia; su contexto es una foto histórica con cautela temporal. Esta lib jamás importa contenido de la obra.';

export interface ReglaMv {
  id: string;
  texto: string;
  estado: EstadoEstructuraMv; // REGLA_DECLARACION: toda estructura lleva estado válido (diente #848)
}

export const REGLAS_MMV: ReglaMv[] = [
  {
    id: 'REGLA_USO_FUENTE',
    estado: 'referencia_teorica',
    texto:
      'Formulación propia; la obra fuente queda fuera de RAG y del catálogo C6; jamás hay citas literales en lib ni en producto; el contexto de la fuente es una foto histórica con cautela temporal.',
  },
  {
    id: 'REGLA_SIN_TRANSACCION',
    estado: 'referencia_teorica',
    texto:
      'La lib describe canales, estructuras y estados; jamás opera venta, cobro, envío ni devolución real. La operativa del territorio vive en los tableros ya ratificados, siempre con sesión y aval.',
  },
  {
    id: 'LIMITE_DE_ROL',
    estado: 'referencia_teorica',
    texto:
      'La plataforma no es marketplace: no cobra comisión, no redistribuye, no es intermediaria comercial ni cámara de precios; el marketplace entra como tipología documentada con anti-patrón explícito.',
  },
  {
    id: 'REGLA_SIN_REPUTACION',
    estado: 'referencia_teorica',
    texto:
      'Sin ranking de comercios, productos, precios ni personas; el comparador de precios es un anti-patrón declarado; un sello o aval documentado distingue, jamás habilita: distinguido no es habilitado.',
  },
  {
    id: 'REGLA_DISPONIBILIDAD_HONESTA',
    estado: 'referencia_teorica',
    texto:
      'La disponibilidad de la oferta la declara quien produce; nace vacía por diseño y solo se llena con fuente acreditada por la compuerta territorial; el vacío no es un cero (null ≠ 0).',
  },
  {
    id: 'REGLA_ESTADOS_DERIVADOS',
    estado: 'referencia_teorica',
    texto:
      'Los estados del ciclo de pedido se derivan de sellos y acreditaciones registradas; jamás se calculan en el cliente, se estiman ni se inventan para mostrar progreso.',
  },
  {
    id: 'REGLA_DATOS',
    estado: 'referencia_teorica',
    texto:
      'Anti-PII: Ley 25.326 / ADR-027; toda comunicación requiere consentimiento expreso; el registro mínimo pide solo lo indispensable para la entrega y deja el control en manos de la persona.',
  },
  {
    id: 'REGLA_EMBUDO_SIN_PUNTAJE',
    estado: 'referencia_teorica',
    texto:
      'El embudo y las microconversiones son lecturas de diseño nacidas sin ingesta; jamás se publican como índice compuesto ni se usan para comparar nodos, comercios ni personas (anti-ranking).',
  },
  {
    id: 'REGLA_CAUTELA_TEMPORAL',
    estado: 'referencia_teorica',
    texto:
      'Todo contexto de mercado, norma o práctica de la obra fuente se declara como foto histórica con cautela temporal; los correlatos argentinos viven solo en el doc rector, fuera de la lib.',
  },
];

export interface PilarVitrina {
  clave: string;
  nombre: string;
  descripcion: string;
  correlatoPlataforma: string;
  estado: EstadoEstructuraMv;
}

export const PILARES_VITRINA: PilarVitrina[] = [
  {
    clave: 'diseno',
    nombre: 'Diseño al servicio del contenido',
    descripcion:
      'La vitrina se muestra con los propios contenidos: la oferta destaca por encima del adorno, la navegación sigue un orden estable y el lenguaje es el de la persona, sin códigos internos.',
    correlatoPlataforma:
      'Lenguaje de producto sin códigos (REF-R4), tokens y paleta clara ratificados (REF-R2).',
    estado: 'referencia_teorica',
  },
  {
    clave: 'usabilidad',
    nombre: 'Usabilidad: encontrar, entender, decidir',
    descripcion:
      'El catálogo se entiende desde el primer momento, la navegación por categorías es clara, el acceso al pedido está siempre visible y los pasos de decisión son cortos y reversibles.',
    correlatoPlataforma:
      'Paneles con jerarquía declarada y estados en lenguaje de vecino; accesibilidad de controles del mapa (patrón EV-122).',
    estado: 'referencia_teorica',
  },
  {
    clave: 'accesibilidad',
    nombre: 'Accesibilidad como condición, no como extra',
    descripcion:
      'Toda persona puede acceder a la oferta y a los contenidos, con lectura textual equivalente, contraste suficiente y objetivos táctiles amplios.',
    correlatoPlataforma:
      'WCAG 2.2 AA (tokens REF-R2), lectura textual equivalente persistente (EV-122), objetivos táctiles de 44 px.',
    estado: 'referencia_teorica',
  },
];

export interface ElementoVitrina {
  clave: string;
  nombre: string;
  descripcion: string;
  correlato: string;
  estado: EstadoEstructuraMv;
}

export const ELEMENTOS_VITRINA: ElementoVitrina[] = [
  {
    clave: 'catalogo',
    nombre: 'Catálogo de la oferta',
    descripcion:
      'La estructura ordenada de la oferta: qué se publica, cómo se agrupa y con qué atributos se describe. Condiciona la búsqueda, la ficha y la confianza.',
    correlato: 'Las fichas de producto y activos ya aterrizados definen la oferta publicada.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'ficha',
    nombre: 'Ficha de oferta',
    descripcion:
      'La página de cada ítem: descripción completa sin ser extensa, atributos visibles, estado declarado y fuente del dato.',
    correlato: 'Fichas con comercio padre, vigencia derivada y fuente (patrón ficha de oferta del tablero de edición).',
    estado: 'referencia_teorica',
  },
  {
    clave: 'buscador',
    nombre: 'Buscador interno',
    descripcion:
      'Solo funciona si el catálogo está bien estructurado: atributos suficientes, orden de campos coherente y resultados coherentes con lo buscado. Un buscador que falla pierde una consulta en silencio.',
    correlato: 'Las búsquedas sin resultados se leen como señal honesta de brecha de oferta, jamás como falla de la persona.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'seleccion',
    nombre: 'Selección y armado del pedido',
    descripcion:
      'El paso donde la persona arma su intención: importes claros, condiciones visibles, edición fácil y sin sorpresas en el total.',
    correlato: 'La plataforma describe la estructura; la operativa de pedido es de los tableros ratificados, no de este módulo.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'disponibilidad',
    nombre: 'Disponibilidad honesta',
    descripcion:
      'Qué hay y qué no hay, declarado por quien produce, visible en el momento de mirar la ficha; la ausencia se muestra como ausencia.',
    correlato: 'Compuerta DL-7: nace sin ingesta; null ≠ 0 (R15).',
    estado: 'sin_ingesta',
  },
  {
    clave: 'registro',
    nombre: 'Registro mínimo',
    descripcion:
      'El registro completo es el principal freno de decisión: pedir solo lo indispensable para la entrega y dejar la identificación completa para el momento de concretar.',
    correlato: 'Escritura solo con sesión (patrón alta con sesión); sin pedir datos que la plataforma no necesita.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'confianza',
    nombre: 'Señales de confianza',
    descripcion:
      'Datos del responsable, condición declarada de la oferta, manejo honesto de datos, canal de reclamo y aval verificable con ficha pública.',
    correlato: 'Aval comunitario de los mediadores; ficha pública verificable; distinguido no es habilitado.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'integracion',
    nombre: 'Integración con la gestión',
    descripcion:
      'La vitrina conecta con la gestión real (pedidos, cobros, entrega) según crece el volumen; sin integración, los datos se duplican y la disponibilidad miente.',
    correlato: '0 rutas nuevas y sin ingesta de servidor en v0.1: la integración se declara, jamás se simula.',
    estado: 'sin_ingesta',
  },
];

export interface ReglaCatalogo {
  n: number;
  regla: string;
  estado: EstadoEstructuraMv;
}

export const REGLAS_CATALOGO: ReglaCatalogo[] = [
  { n: 1, regla: 'La imagen de la oferta es parte del dato: transmite propiedades y seriedad; se publica con descripción accesible.', estado: 'referencia_teorica' },
  { n: 2, regla: 'No todo lo que existe se publica: la logística y la gestión de cada nodo deciden qué entra a la vitrina.', estado: 'referencia_teorica' },
  { n: 3, regla: 'Primero atributos y categorías, después búsqueda: sin estructura no hay buscador que funcione.', estado: 'referencia_teorica' },
  { n: 4, regla: 'Descripción completa no es descripción extensa: la información que la persona necesita, en el lugar más visible.', estado: 'referencia_teorica' },
  { n: 5, regla: 'La profundidad del catálogo se declara, jamás se estima ni se promete.', estado: 'referencia_teorica' },
];

export interface TipoCanalVenta {
  clave: string;
  canal: string;
  descripcion: string;
  ocupacionTerritorial: null;
  estado: EstadoEstructuraMv;
}

export const TIPOS_CANAL_VENTA: TipoCanalVenta[] = [
  { clave: 'local', canal: 'Comercio local físico', descripcion: 'La oferta se vende en el lugar; la vitrina digital la hace visible y contribuye a la decisión.', ocupacionTerritorial: null, estado: 'sin_ingesta' },
  { clave: 'distancia', canal: 'Venta a distancia con catálogo', descripcion: 'La oferta llega por catálogo o pedido; la entrega y la confianza son el vínculo.', ocupacionTerritorial: null, estado: 'sin_ingesta' },
  { clave: 'anfitrion', canal: 'Plataforma anfitriona (marketplace)', descripcion: 'Un tercero concentra demanda y cobra comisión por el encuentro; el vendedor gana alcance y cede control.', ocupacionTerritorial: null, estado: 'sin_ingesta' },
  { clave: 'propia', canal: 'Tienda digital propia', descripcion: 'El vendedor controla catálogo, marca y datos, con el costo de conseguir su propia demanda.', ocupacionTerritorial: null, estado: 'sin_ingesta' },
  { clave: 'multicanal', canal: 'Multicanal', descripcion: 'La persona elige canal y momento; el desafío es coherencia de datos y de condición de la oferta entre canales.', ocupacionTerritorial: null, estado: 'sin_ingesta' },
];

export interface TipoMarketplace {
  clave: string;
  rol: string;
  descripcion: string;
  ventajas: string[];
  limite: string;
  estado: EstadoEstructuraMv;
}

export const TIPOS_MARKETPLACE: TipoMarketplace[] = [
  {
    clave: 'anfitrion_horizontal',
    rol: 'Anfitrión horizontal',
    descripcion: 'Concentra demanda masiva de rubros variados; el vendedor se aprovecha del tráfico.',
    ventajas: ['alcance amplio', 'visibilidad a bajo costo de entrada', 'contenido de catálogo completo'],
    limite: 'La competencia es directa y el ordenamiento de la vitrina es del anfitrión, no del vendedor.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'anfitrion_vertical',
    rol: 'Anfitrión vertical',
    descripcion: 'Se especializa en un rubro; la audiencia es más afín y la eficiencia de encuentro mayor.',
    ventajas: ['audiencia afín', 'eficiencia de encuentro'],
    limite: 'Alcance menor y dependencia del nicho.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'anfitrionado',
    rol: 'Vendedor anfitrionado',
    descripcion: 'Publica su oferta en la vitrina ajena; gana alcance y evita gestionar el cobro de la transacción.',
    ventajas: ['alcance', 'menos carga de gestión del encuentro'],
    limite: 'Cede visibilidad, condición de la oferta y datos; la reputación queda en manos del anfitrión.',
    estado: 'referencia_teorica',
  },
  {
    clave: 'no_es_marketplace',
    rol: 'Anti-patrón: plataforma pública como marketplace',
    descripcion: 'Un marketplace de la plataforma cobraría comisión, redistribuiría demanda y rankearía comercios.',
    ventajas: [],
    limite: 'Rechazado por diseño: la plataforma documenta el canal, jamás lo opera (LIMITE_DE_ROL; no cobra comisión, sin ranking, sin reputación).',
    estado: 'referencia_teorica',
  },
];

export interface NivelIntegracionSurtido {
  nivel: number;
  nombre: string;
  descripcion: string;
  estado: EstadoEstructuraMv;
}

export const NIVELES_INTEGRACION_SURTIDO: NivelIntegracionSurtido[] = [
  { nivel: 1, nombre: 'Información básica', descripcion: 'Quien provee comunica disponibilidad y condición; la vitrina la publica y el resto del proceso es manual.', estado: 'referencia_teorica' },
  { nivel: 2, nombre: 'Pedido de compra automático', descripcion: 'La vitrina genera el pedido de reposición al proveedor cuando hay pedido de persona; recepción y entrega siguen manuales.', estado: 'referencia_teorica' },
  { nivel: 3, nombre: 'Despacho por tercero', descripcion: 'Quien provee entrega directamente a la persona final en nombre del vendedor; amplía surtido sin inmovilizar stock.', estado: 'referencia_teorica' },
];

export interface EstadoCicloPedido {
  clave: string;
  nombre: string;
  selloOrigen: string;
  estado: EstadoEstructuraMv;
}

export const CICLO_PEDIDO: EstadoCicloPedido[] = [
  { clave: 'recibido', nombre: 'Recibido', selloOrigen: 'sello de recepción del pedido', estado: 'sin_ingesta' },
  { clave: 'validado', nombre: 'Validado', selloOrigen: 'sello de comprobación de datos', estado: 'sin_ingesta' },
  { clave: 'cobrado', nombre: 'Cobrado', selloOrigen: 'sello de cobro acreditado', estado: 'sin_ingesta' },
  { clave: 'en_preparacion', nombre: 'En preparación', selloOrigen: 'sello de preparación de la entrega', estado: 'sin_ingesta' },
  { clave: 'despachado', nombre: 'Despachado', selloOrigen: 'sello de despacho al canal de entrega', estado: 'sin_ingesta' },
  { clave: 'entregado', nombre: 'Entregado', selloOrigen: 'sello de entrega acreditada', estado: 'sin_ingesta' },
  { clave: 'devuelto', nombre: 'Devuelto', selloOrigen: 'sello de reversa registrada', estado: 'sin_ingesta' },
];

export interface FormaPago {
  clave: string;
  forma: string;
  descripcion: string;
  riesgo: string;
  estado: EstadoEstructuraMv;
}

export const FORMAS_PAGO: FormaPago[] = [
  { clave: 'contra_entrega', forma: 'Pago contra entrega', descripcion: 'La persona paga al recibir; máxima confianza para quien compra, costo y demora para quien vende.', riesgo: 'Reversas por cambio de decisión al recibir.', estado: 'referencia_teorica' },
  { clave: 'abono_previo', forma: 'Abono previo (transferencia)', descripcion: 'La persona abona antes de recibir; bajo costo, pero exige confianza plena en quien vende.', riesgo: 'Demora del pedido hasta acreditarse el abono.', estado: 'referencia_teorica' },
  { clave: 'tarjeta_tercero', forma: 'Tarjeta vía tercero', descripcion: 'El cobro lo procesa una entidad externa: los datos del medio de pago jamás pasan por la vitrina.', riesgo: 'El repudio del cobro lo carga quien vende; la autenticación fuerte protege pero frena la decisión.', estado: 'referencia_teorica' },
  { clave: 'monedero', forma: 'Monedero alternativo', descripcion: 'Cuentas de pago de terceros que median entre las partes y ofrecen resolución de disputas.', riesgo: 'Comisiones del intermediario y dependencia del proveedor del monedero.', estado: 'referencia_teorica' },
];

export interface FormaEntrega {
  clave: string;
  forma: string;
  descripcion: string;
  correlato: string;
  estado: EstadoEstructuraMv;
}

export const FORMAS_ENTREGA: FormaEntrega[] = [
  { clave: 'propia', forma: 'Entrega por quien vende', descripcion: 'Control total del momento de la verdad; escala mal sin integración.', correlato: 'Los compromisos de entrega los declara quien entrega; jamás los estima la plataforma.', estado: 'referencia_teorica' },
  { clave: 'tercerizada', forma: 'Entrega tercerizada', descripcion: 'Un operador externo ejecuta la entrega; la responsabilidad ante la persona sigue siendo de quien vende.', correlato: 'La calidad de la entrega se acredita con sellos, no con promesas.', estado: 'referencia_teorica' },
  { clave: 'punto_recogida', forma: 'Punto de recogida', descripcion: 'La persona retira en un lugar acordado; combina canal digital y comercio local.', correlato: 'Lectura de proximidad: abastecerse como función social del nodo (M-HQSL).', estado: 'referencia_teorica' },
  { clave: 'franja', forma: 'Entrega en franja garantizada', descripcion: 'Franja horaria comprometida; el incumplimiento es el motivo de desconfianza más frecuente.', correlato: 'Los plazos y franjas se declaran; su cumplimiento se acredita por sellos.', estado: 'referencia_teorica' },
  { clave: 'inversa', forma: 'Logística inversa (devolución)', descripcion: 'El retorno del ítem: el proceso más complejo y el que más define la repetición de la decisión.', correlato: 'La reversa es un estado del ciclo con su propio sello, jamás una excepción silenciosa.', estado: 'referencia_teorica' },
];

export interface PasoEmbudo {
  n: number;
  paso: string;
  lectura: string;
  estado: EstadoEstructuraMv;
}

export const EMBUDO_VITRINA: PasoEmbudo[] = [
  { n: 1, paso: 'Llegada a la vitrina', lectura: 'De dónde llega la persona y con qué intención; la coherencia entre lo prometido y lo encontrado decide si sigue.', estado: 'sin_ingesta' },
  { n: 2, paso: 'Ficha de oferta', lectura: 'Si la persona llega a una ficha, la descripción y la disponibilidad declarada sostienen la decisión.', estado: 'sin_ingesta' },
  { n: 3, paso: 'Armado del pedido', lectura: 'Importes, condiciones y edición clara; aquí se pierde la decisión si aparece una sorpresa.', estado: 'sin_ingesta' },
  { n: 4, paso: 'Concreción y entrega', lectura: 'La entrega cierra el ciclo, no el cobro: el compromiso cumplido es lo que se recuerda.', estado: 'sin_ingesta' },
];

export interface Microconversion {
  clave: string;
  lectura: string;
  senal: string;
  estado: EstadoEstructuraMv;
}

export const MICROCONVERSIONES_VITRINA: Microconversion[] = [
  { clave: 'rebote', lectura: 'Salida inmediata en la entrada', senal: 'La entrada prometió algo que la vitrina no muestra; revisar coherencia antes que publicidad.', estado: 'sin_ingesta' },
  { clave: 'demanda_no_atendida', lectura: 'Consultas sin resultados', senal: 'La gente busca algo que la vitrina no tiene: señal honesta de brecha de oferta del nodo, jamás falla de la persona.', estado: 'sin_ingesta' },
  { clave: 'abandono_pago', lectura: 'Abandono en el paso de concreción', senal: 'Fracción de paso, datos pedidos de más o falta de medios de confianza; se corrige simplificando.', estado: 'sin_ingesta' },
  { clave: 'repeticion', lectura: 'Consulta repetida de lo mismo', senal: 'La persona vuelve sin decidir: falta información o confianza en la ficha.', estado: 'sin_ingesta' },
];

export interface SenalConfianza {
  clave: string;
  senal: string;
  correlato: string;
  estado: EstadoEstructuraMv;
}

export const SENALES_CONFIANZA: SenalConfianza[] = [
  { clave: 'responsable', senal: 'Datos del responsable visibles', correlato: 'Quien publica cada dato queda a la vista; la plataforma declara fuente en todo dato.', estado: 'referencia_teorica' },
  { clave: 'condicion', senal: 'Condición declarada de la oferta', correlato: 'Estados y vigencias derivados de sellos; sin estimaciones ni promesas.', estado: 'referencia_teorica' },
  { clave: 'datos', senal: 'Manejo honesto de datos personales', correlato: 'Anti-PII: mínimos datos, consentimiento expreso y derechos ejercibles desde la cuenta.', estado: 'referencia_teorica' },
  { clave: 'reclamo', senal: 'Canal de reclamo conocido', correlato: 'Vía pública de reclamo y trazabilidad por sellos; la queja se responde, jamás se oculta.', estado: 'referencia_teorica' },
  { clave: 'aval', senal: 'Sello o aval verificable con ficha pública', correlato: 'Aval comunitario de los mediadores; distinguido no es habilitado y la ficha del aval es pública.', estado: 'referencia_teorica' },
];

export interface MotivoDesconfianza {
  clave: string;
  motivo: string;
  correlatoPlataforma: string;
  estado: EstadoEstructuraMv;
}

export const MOTIVOS_DESCONFIANZA: MotivoDesconfianza[] = [
  { clave: 'contratacion', motivo: 'Legalidad y claridad de la contratación', correlatoPlataforma: 'Condiciones visibles antes de decidir y acuse de la aceptación registrada.', estado: 'referencia_teorica' },
  { clave: 'plazos', motivo: 'Plazos de entrega incumplidos', correlatoPlataforma: 'Plazos declarados por quien entrega y acreditados por sellos; el incumplimiento se muestra.', estado: 'referencia_teorica' },
  { clave: 'facturacion', motivo: 'Facturación con errores', correlatoPlataforma: 'Importes y comprobantes acreditados; jamás recalculados en el cliente.', estado: 'referencia_teorica' },
  { clave: 'desistimiento', motivo: 'Reversas y falta de existencias', correlatoPlataforma: 'Disponibilidad declarada (null ≠ 0) y reversa como estado con sello.', estado: 'referencia_teorica' },
  { clave: 'errores_datos', motivo: 'Errores de datos al cargar', correlatoPlataforma: 'Formularios que piden lo mínimo y validan antes de aceptar; corrección accesible.', estado: 'referencia_teorica' },
];

// Fuera de la lib (decisión DH, patrón M-PLAT / UCI-R5): las anclas
// argentinas del comercio electrónico viven solo en el doc rector
// docs/mv/MV-ANCLAS-AR.md, con estado unverified y cautela temporal.
