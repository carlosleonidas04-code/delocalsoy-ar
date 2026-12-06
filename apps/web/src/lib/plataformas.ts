// ÁREA DE ECONOMÍA DE PLATAFORMAS DEL TERRITORIO — PLAT-R1 (épica #817).
// Fuente única de verdad del módulo M-PLAT: estructuras conceptuales que
// describen el fenómeno de la economía de plataformas en el territorio y
// su lectura para una plataforma pública territorial. Sin fetch, sin
// servidor, sin rutas nuevas (openapi intacta).
// Decisión DH (Iteración 1, 2026-12-06): SOLO INSPIRACIÓN DE DISEÑO
// (patrón IICA) del manual "Ciudad Digital" (CIPPEC, 2018): formulación
// propia, sin citas literales, el libro queda fuera de RAG y del catálogo
// C6. R15: los vacíos se declaran (null ≠ 0). Anti-ranking estructural:
// sin orden, puntaje ni comparación en ningún campo.

export type EstadoEstructuraPlat = 'referencia_teorica' | 'sin_ingesta';

export const SIN_INGESTA_DE_SERVIDOR =
  'Módulo conceptual sin ingesta de servidor: describe y documenta, no opera el fenómeno que describe.';

export const REGLA_USO_FUENTE =
  'Uso de la fuente: solo inspiración de diseño; formulación propia del equipo, sin citas literales en producto.';

export const REGLA_DECLARACION =
  'Toda estructura nace con estado explícito: referencia teórica o sin ingesta. El vacío se declara y no es un cero (null ≠ 0, R15).';

export const REGLA_DIRECTORIO =
  'El directorio de plataformas del territorio documenta el ecosistema local: jamás lo opera, lo avala, lo califica comercialmente ni lo fiscaliza. Distinguido no es habilitado.';

export const REGLA_SIN_REPUTACION =
  'La confianza entre personas no se construye con valoraciones cruzadas ni puntajes (anti-ranking): se construye con procedencia de fuentes, trazabilidad de evidencia y acreditaciones institucionales.';

export const REGLA_TRANSACCIONES =
  'La plataforma describe el fenómeno transaccional del territorio; jamás intermedia transacciones, cobra comisiones, emite moneda ni gestiona financiamiento.';

export const REGLA_CAUTELA_TEMPORAL =
  'Todo ancla tomada de un catálogo fechado viaja siempre con su cautela temporal: la foto de un año no es la realidad de hoy.';

export const REGLA_EFECTO_REBOTE =
  'Beneficios ambientales o sociales de la economía de plataformas solo se declaran con medición acreditada; jamás se estiman.';

export const LIMITE_DE_ROL =
  'La plataforma no regula, no fiscaliza, no asesora regulatoriamente, no representa al municipio, no es marketplace y no emite moneda.';

export const PIE_FUENTE_MODULO =
  'Módulo M-PLAT v0.1 (épica #817): formulación propia del equipo con inspiración de diseño externa declarada; sin ingesta de servidor en v0.1.';

// 1. ¿De qué hablamos? Definiciones del fenómeno (formulación propia; la
// jerga misma se declara como primer reto del fenómeno).
export const DEFINICIONES = [
  {
    clave: 'colaborativa',
    rotulo: 'Economía colaborativa',
    definicion:
      'Modelos de producción, consumo o financiación que intermedian entre pares, o entre particular y profesional, a través de plataformas que no prestan el servicio subyacente, para aprovechar recursos existentes pero infrautilizados. La contraprestación monetaria es opcional.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'bajo_demanda',
    rotulo: 'Economía bajo demanda',
    definicion:
      'Modelos de consumo y provisión de servicios intermediados por plataformas que no prestan el servicio subyacente: la prestación nace de la demanda y se adapta a sus preferencias. Entre los usuarios existe relación comercial.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'acceso',
    rotulo: 'Economía de acceso',
    definicion:
      'Modelos en los que una empresa pone bienes a disposición de usuarios para su uso temporal, prestando el servicio de manera centralizada: los usuarios normalmente no transaccionan entre sí.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'responsable',
    rotulo: 'Plataformas responsables y procomún',
    definicion:
      'Plataformas que integran en su diseño los intereses de todos sus participantes, incluidos los impactados por sus externalidades: tecnología y datos abiertos, gobernanza participativa, externalidades medidas y recursos comunes de propiedad compartida.',
    estado: 'referencia_teorica' as const,
  },
] as const;

export const TERMINO_PARAGUAS =
  'Economía de plataformas: el término que abarca los modelos anteriores, adoptado por organismos internacionales para nombrar el fenómeno completo.';

// 2. Cinco propósitos organizacionales con correlato de plataforma y de
// Bloque 9 (actores del territorio con consentimiento).
export const TIPOS_PROPOSITO_PLATAFORMA = [
  {
    clave: 'lucro',
    proposito: 'Ánimo de lucro',
    correlato:
      'Empresas de plataformas que operan en el territorio. La plataforma los documenta; jamás opera, evalúa ni avala comercialmente.',
    correlato_bloque9: 'activo_economico',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'empresa_social',
    proposito: 'Empresa social, cooperativa o empresa B',
    correlato:
      'Organizaciones con motivaciones sociales y ambientales priorizadas sobre el lucro; propiedad compartida en las cooperativas (Ley 20.337). Las anclas cooperativas ya verificadas viven en LIC-09 por cruce de clave.',
    correlato_bloque9: 'cooperativa',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'sin_animo_lucro',
    proposito: 'Sin ánimo de lucro',
    correlato:
      'Entidades con finalidad social, altruista, humanitaria, artística o comunitaria, a menudo sostenidas por donaciones.',
    correlato_bloque9: 'organizacion_civil',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'comunidad',
    proposito: 'Comunidad',
    correlato:
      'Actores de escala local o barrial, mayoritariamente no monetizados, con énfasis en el contacto y las relaciones humanas y foco explícito en sostenibilidad local.',
    correlato_bloque9: 'comunidad',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'sector_publico',
    proposito: 'Sector público',
    correlato:
      'Estado sujeto a estándares de responsabilidad, transparencia y legitimidad: responde a todos los vecinos, también a los que no participan.',
    correlato_bloque9: 'estado',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 3. Relaciones entre participantes y uso amateur o profesional.
export const TIPOS_RELACION = [
  {
    clave: 'p2p',
    relacion: 'Entre pares',
    ejemplo: 'Un vecino comparte un trayecto con otro vecino.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'p2b',
    relacion: 'Particular a negocio',
    ejemplo: 'Un vecino contrata a un profesional del nodo.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'b2c',
    relacion: 'Negocio a particular',
    ejemplo: 'Un negocio alquila un bien de un particular.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'b2b',
    relacion: 'Entre negocios',
    ejemplo: 'Dos comercios intercambian equipamiento.',
    estado: 'referencia_teorica' as const,
  },
] as const;

export const USO_AMATEUR_O_PROFESIONAL = [
  {
    clave: 'amateur',
    uso: 'Uso amateur',
    implicancia:
      'Sin licencia profesional ni régimen fiscal de comercio. La distinción la declara el actor con su fuente; la plataforma jamás la presume ni la calcula.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'profesional',
    uso: 'Uso profesional',
    implicancia:
      'Puede requerir licencia, régimen fiscal propio y derechos de consumidor distintos. La distinción la declara el actor con su fuente; la plataforma jamás la presume ni la calcula.',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 4. Tipos de transacción (la plataforma los describe, jamás los opera).
export const TIPOS_TRANSACCION = [
  {
    clave: 'venta',
    transaccion: 'Venta',
    definicion: 'Transferencia de propiedad de un bien a cambio de un pago.',
    lucrativa: true,
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'alquiler',
    transaccion: 'Alquiler',
    definicion: 'Derecho de uso temporal de un bien a cambio de un pago.',
    lucrativa: true,
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'contratacion',
    transaccion: 'Contratación',
    definicion: 'Provisión de un servicio a cambio de un pago, con ánimo de lucro.',
    lucrativa: true,
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'compartir_gastos',
    transaccion: 'Compartir gastos',
    definicion:
      'Pago para dividir un costo entre quienes lo comparten. No es actividad comercial y no implica ánimo de lucro.',
    lucrativa: false,
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'intercambio',
    transaccion: 'Intercambio',
    definicion:
      'Trueque directo o triangulado con puntos o monedas alternativas; la unidad de medida no es el dinero.',
    lucrativa: false,
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'donacion',
    transaccion: 'Donación o regalo',
    definicion: 'Transferencia de un bien o servicio sin contraprestación.',
    lucrativa: false,
    estado: 'referencia_teorica' as const,
  },
] as const;

// 5. Modelos de ingresos de plataformas (descriptivos; la plataforma no
// adopta ninguno: los documenta).
export const MODELOS_INGRESOS = [
  {
    clave: 'comision',
    modelo: 'Comisión por transacción',
    descripcion: 'La plataforma retiene un porcentaje del encuentro entre oferta y demanda.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'freemium',
    modelo: 'Servicio básico gratuito con funciones pagas',
    descripcion: 'Un uso básico gratuito; las funciones adicionales se pagan.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'on_sale',
    modelo: 'Compra y reventa',
    descripcion: 'La plataforma compra, acondiciona y revende bienes usados.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'suscripcion',
    modelo: 'Suscripción o membresía',
    descripcion: 'Cuota fija independiente del uso que se haga de la plataforma.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'suscripcion_uso',
    modelo: 'Suscripción más cobro por uso',
    descripcion: 'Cuota de membresía más un costo por el uso efectivo.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'niveles',
    modelo: 'Planes por niveles',
    descripcion: 'Planes a distintos precios según frecuencia o cantidad deseada.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'marca_blanca',
    modelo: 'Marca blanca o software como servicio',
    descripcion: 'Sistema de plataforma configurable que se licencia a terceros.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'donativos',
    modelo: 'Donativos o subvenciones',
    descripcion: 'Servicio gratuito sostenido por donaciones, subsidios o aportes sugeridos.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'venta_datos',
    modelo: 'Monetización de datos o publicidad',
    descripcion: 'Servicio gratuito a cambio de usar datos de usuarios para generar valor para terceros.',
    advertencia:
      'Modelo incompatible con una plataforma pública territorial: los datos personales están protegidos por ley (Ley 25.326) y jamás se monetizan.',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 6. Factores de éxito reformulados para una plataforma pública: la
// confianza se construye con procedencia y honestidad, no con reputación.
export const FACTORES_EXITO_PLATAFORMA_PUBLICA = [
  {
    clave: 'masa_critica',
    factor: 'Masa crítica',
    reformulacion:
      'Para un nodo: suficiente oferta documentada y demanda vecinal real. La plataforma la mide con conteos honestos por nodo; jamás la fabrica con incentivos artificiales.',
    correlato: 'Activación graduada de nodos del territorio.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'liquidez',
    factor: 'Liquidez',
    reformulacion:
      'Proporción de necesidades documentadas que encuentran respuesta en el nodo dentro de un período. Se computa solo con datos acreditados; sin fuente queda declarada, no estimada.',
    correlato: 'Indicadores del observatorio (LIC-01) con null ≠ 0.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'confianza_idea',
    factor: 'Confianza en la idea',
    reformulacion:
      'Aceptación social del propósito de la plataforma; se construye con comunicación pública honesta y trazabilidad de evidencia.',
    correlato: 'Comunicación pública honesta (LIC-08) + registro de evidencia.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'confianza_plataforma',
    factor: 'Confianza en la plataforma',
    reformulacion:
      'La confianza no se pide: se demuestra con procedencia de fuentes, estados honestos y autodiagnóstico procomún publicado.',
    correlato: 'Transparencia bajo #lab + banco de exportación de datos abiertos.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'confianza_usuarios',
    factor: 'Confianza entre usuarios',
    reformulacion:
      'Jamás mediante valoraciones cruzadas ni puntajes de personas (anti-ranking). Solo credenciales acreditadas por el acto institucional correspondiente.',
    correlato: 'Práctica territorial acreditada (LIC-03) + aval comunitario de mediadores.',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 7. Los cuatro roles de la administración local, con correlato de
// plataforma y límite explícito de cada rol.
export const ROLES_ADMINISTRACION_LOCAL = [
  {
    clave: 'reguladora',
    rol: 'Reguladora',
    correlato:
      'La plataforma da al territorio información documentada con procedencia para sus propias decisiones.',
    correlato_estructuras: 'Observatorio, capas territoriales y reportes con evidencia.',
    limite: 'No regula, no fiscaliza y no representa al municipio.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'facilitadora',
    rol: 'Facilitadora',
    correlato:
      'La plataforma facilita el encuentro documentado entre necesidad vecinal y oferta territorial.',
    correlato_estructuras: 'Reportes con evidencia + directorio de plataformas del territorio (PLAT-R2).',
    limite: 'Facilitar el encuentro documental no es intermediar transacciones.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'usuaria',
    rol: 'Usuaria',
    correlato:
      'El Estado puede usar la plataforma como cualquier vecino o institución: reportar, consultar, documentar activos.',
    correlato_estructuras: 'Cuentas y acreditaciones institucionales existentes.',
    limite: 'Sin privilegios de rol: los estados y límites son los mismos para todos.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'generadora',
    rol: 'Generadora de oferta',
    correlato:
      'El Estado puede documentar bienes y espacios públicos infrautilizados con su fuente; la plataforma los publica, no los administra.',
    correlato_estructuras: 'Patrimonio público y superficies ya documentadas.',
    limite: 'Publicar no es habilitar: la gestión del espacio público sigue en su canal institucional.',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 8. Cuatro ámbitos de práctica, con correlato de plataforma y límites.
export const AMBITOS_PRACTICA = [
  {
    clave: 'consumo_colaborativo',
    ambito: 'Consumo colaborativo',
    definicion:
      'Acceso frente a propiedad: intercambio, compra-venta, trueque, alquiler y recirculación de bienes; también bancos de tiempo donde la unidad de medida es el tiempo.',
    correlato_plataforma:
      'Fichas de mercado y ofertas de los nodos, registro de actores con consentimiento, trueque como canon del ecosistema local.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'finanzas_participativas',
    ambito: 'Finanzas participativas',
    definicion:
      'Financiamiento colectivo, préstamos entre pares, monedas complementarias y herramientas de inclusión financiera.',
    correlato_plataforma:
      'Cooperativas acreditadas, proyectos de financiamiento territorial y presupuesto participativo; la plataforma documenta el fenómeno.',
    limite: 'La plataforma jamás emite, gestiona ni promueve monedas, criptomonedas ni campañas de financiamiento.',
    estado: 'referencia_teorica' as const,
  },
  {
    clave: 'produccion_colaborativa',
    ambito: 'Producción colaborativa',
    definicion:
      'Terceros lugares: espacios de trabajo compartido, fabricación abierta y reparación comunitaria; teletrabajo cerca de la vivienda.',
    correlato_plataforma:
      'Estructura TERCEROS_LUGARES nacida vacía: se llena solo con relevamiento acreditado.',
    estado: 'sin_ingesta' as const,
  },
  {
    clave: 'gobierno_compartido',
    ambito: 'Gobierno compartido',
    definicion:
      'Gobierno abierto: transparencia, intercambio de datos, participación en la definición de políticas y detección temprana de necesidades por los vecinos.',
    correlato_plataforma:
      'Ya construido en el núcleo: reportes ciudadanos con evidencia, transparencia pública, presupuesto participativo y participación con evidencia.',
    estado: 'referencia_teorica' as const,
  },
] as const;

// 9. Terceros lugares: estructura nacida vacía (compuerta futura DL-7).
export const TERCEROS_LUGARES = {
  tipos: ['espacio_trabajo_compartido', 'fabricacion_abierta', 'reparacion_comunitaria'] as const,
  registro: [] as readonly never[],
  regla:
    'Sin relevamiento acreditado no hay registro: el vacío se declara y no es un cero (R15).',
  compuerta: 'Entrada futura solo con práctica territorial acreditada y consentimiento del actor.',
  estado: 'sin_ingesta' as const,
} as const;

// 10. Matriz sector del fenómeno → módulo de la plataforma.
export const MATRIZ_SECTOR_MODULO = [
  {
    sector: 'Alojamiento y turismo',
    modulo: 'Patrimonio vivo e interculturalidad (LIC-07)',
    estado_sector: 'existente' as const,
    nota: 'Capacidad jamás estimada; geografía sensible; distinguido no es habilitado.',
  },
  {
    sector: 'Movilidad y transporte',
    modulo: 'Infraestructura y movilidad + corredores',
    estado_sector: 'existente' as const,
    nota: 'El anuncio no es obra; las trazas se federan, jamás se dibujan de memoria.',
  },
  {
    sector: 'Finanzas',
    modulo: 'Cooperativas, financiamiento territorial y presupuesto participativo (LIC-09)',
    estado_sector: 'existente' as const,
    nota: 'Documenta; jamás emite ni gestiona.',
  },
  {
    sector: 'Compra-venta',
    modulo: 'Fichas de mercado y ofertas de los nodos',
    estado_sector: 'existente' as const,
    nota: 'Los precios los declara quien produce; la plataforma no es cámara de precios.',
  },
  {
    sector: 'Tareas y trabajo',
    modulo: 'Sin módulo dedicado',
    estado_sector: 'vacio_declarado' as const,
    nota: 'Los derechos laborales exceden el rol de la plataforma: se documenta el fenómeno y el reclamo sigue por los canales laborales.',
  },
  {
    sector: 'Conocimiento y educación',
    modulo: 'Campus educativo y estanterías de fuentes',
    estado_sector: 'existente' as const,
    nota: 'Conocimiento co-creado con licencias y procedencia declarada.',
  },
  {
    sector: 'Alimentación y gastronomía',
    modulo: 'Desarrollo rural (alimentación) + salud urbana',
    estado_sector: 'existente' as const,
    nota: 'Sector de mayor potencial para ciudades intermedias y clave de resiliencia; la cadena se documenta con fuente.',
  },
  {
    sector: 'Salud',
    modulo: 'Salud urbana (LIC-06)',
    estado_sector: 'existente' as const,
    nota: 'Solo agregados oficiales: la salud individual es dato sensible prohibido; jamás reseñas de profesionales.',
  },
] as const;

// 11. Directorio de plataformas del territorio: nace VACÍO por diseño
// (patrón drenajes / RURAL-INNOVACION); entrada futura por compuerta DL-7.
export const DIRECTORIO_PLATAFORMAS_TERRITORIO = {
  campos_futuros: [
    'nombre',
    'proposito (TIPOS_PROPOSITO_PLATAFORMA)',
    'ambito (AMBITOS_PRACTICA)',
    'relacion (TIPOS_RELACION)',
    'transacciones (TIPOS_TRANSACCION)',
    'modelo_de_ingresos (MODELOS_INGRESOS)',
    'fuente_declarada',
    'estado',
  ] as const,
  registro: [] as readonly never[],
  compuerta: 'Entrada futura solo con práctica territorial acreditada y consentimiento del actor.',
  regla: 'Distinguido no es habilitado: incluir una plataforma jamás es aval, licencia ni recomendación comercial.',
  estado: 'sin_ingesta' as const,
} as const;

// 12. PLAT-R2: esquema del directorio — cada campo futuro con su regla de
// carga, y las cláusulas operativas de la regla del directorio.
export const CAMPOS_DIRECTORIO_PLATAFORMA = [
  {
    campo: 'nombre',
    regla: 'Nombre público de la plataforma, declarado por el actor con su fuente; sin calificaciones ni evaluaciones.',
    estado: 'sin_ingesta' as const,
  },
  {
    campo: 'proposito',
    regla: 'Una clave de TIPOS_PROPOSITO_PLATAFORMA, declarada por el actor.',
    estado: 'sin_ingesta' as const,
  },
  {
    campo: 'ambito',
    regla: 'Una clave de AMBITOS_PRACTICA, declarada por el actor.',
    estado: 'sin_ingesta' as const,
  },
  {
    campo: 'relacion',
    regla: 'Claves de TIPOS_RELACION declaradas por el actor.',
    estado: 'sin_ingesta' as const,
  },
  {
    campo: 'transacciones',
    regla: 'Claves de TIPOS_TRANSACCION declaradas por el actor; el carácter lucrativo viaja con la clave.',
    estado: 'sin_ingesta' as const,
  },
  {
    campo: 'modelo_de_ingresos',
    regla: 'Clave de MODELOS_INGRESOS declarada por el actor; la monetización de datos solo se registra como fenómeno, jamás como práctica habilitada.',
    estado: 'sin_ingesta' as const,
  },
  {
    campo: 'fuente_declarada',
    regla: 'Fuente del registro con fecha; toda ancla de catálogo fechado viaja con cautela temporal.',
    estado: 'sin_ingesta' as const,
  },
  {
    campo: 'estado',
    regla: 'Estado honesto del registro; el vacío se declara y no es un cero (R15).',
    estado: 'sin_ingesta' as const,
  },
] as const;

export const CLAUSULAS_REGLA_DIRECTORIO = [
  'Entrada futura solo con práctica territorial acreditada (compuerta DL-7) y consentimiento del actor.',
  'Distinguido no es habilitado: incluir una plataforma jamás es aval, licencia ni recomendación comercial.',
  'Sin datos personales identificatorios ni geografía sensible.',
  'Toda ancla de catálogo fechado viaja con su cautela temporal.',
  'La plataforma documenta el ecosistema; jamás lo opera, lo califica comercialmente ni lo fiscaliza.',
] as const;

export const REGLAS_PLAT = [
  'REGLA_USO_FUENTE: solo inspiración de diseño; formulación propia, sin citas literales en producto.',
  'REGLA_DECLARACION: todo nace con estado explícito; el vacío se declara y no es un cero (R15).',
  'REGLA_DIRECTORIO: la plataforma documenta el ecosistema de plataformas; jamás lo opera, lo avala ni lo califica comercialmente.',
  'REGLA_SIN_REPUTACION: anti-ranking de personas, plataformas y comercios.',
  'REGLA_TRANSACCIONES: describe el fenómeno transaccional; jamás lo opera.',
  'REGLA_CAUTELA_TEMPORAL: toda ancla de catálogo fechado viaja con su cautela.',
  'REGLA_EFECTO_REBOTE: beneficios ambientales o sociales solo con medición acreditada.',
  'LIMITE_DE_ROL: no regula, no fiscaliza, no asesora, no representa, no es marketplace, no emite moneda.',
  'ANTI-PII: protección de datos personales en toda estructura que toque actores.',
] as const;
