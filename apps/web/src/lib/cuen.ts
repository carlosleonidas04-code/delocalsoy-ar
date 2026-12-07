// ÁREA DE AGUA Y CUENCAS DEL TERRITORIO — CUEN-R1 (épica #854).
// Módulo M-CUEN: zonificación y ordenamiento de cuencas. Fuente única de
// verdad en esta lib; el panel es presentación pura. Complemento metodológico
// de M-CUENCA (tramos y monitorio #688): este módulo aporta el método de
// zonificación, balance, actores, conflictos y fichas de caracterización.
// REGLAS: 0 rutas nuevas (openapi intacta); trazas hídricas federadas de
// fuentes oficiales acreditadas, jamás de memoria (ADR-035); R15: null ≠ 0;
// límite de rol: la plataforma no administra agua ni es sirena.
// Decisión DH (Iteraciones 1-2): solo inspiración de diseño (patrón IICA):
// formulación propia, sin citas literales; las anclas argentinas quedan
// FUERA de la lib.

export const SIN_INGESTA_DE_SERVIDOR =
  'M-CUEN v0.1 no lee ni escribe al servidor: las estructuras son declarativas (diseño ratificado) y los datos de cuencas nacen vacíos declarados hasta ingesta acreditada.';

export const SIN_CARTOGRAFIA_PROPIA =
  'El módulo no dibuja trazas ni geometrías: los límites de cuenca y la red hídrica se federan de capas oficiales acreditadas, jamás de memoria; sin ingesta no se dibuja nada.';

export type EstadoEstructuraCuen =
  | 'referencia_teorica'
  | 'sin_ingesta'
  | 'unverified';

export interface EstructuraCuen {
  clave: string;
  nombre: string;
  descripcion: string;
  estado: EstadoEstructuraCuen;
}

// ---------- 1. Jerarquía de cuencas ----------

export interface NivelCuenca extends EstructuraCuen {
  /** La delimitación oficial se federá; sin fuente = null (jamás dibujo propio). */
  delimitacion: 'federada_a_ingestar' | 'sin_fuente_ingestada';
}

export const JERARQUIA_CUENCA: NivelCuenca[] = [
  { clave: 'cuenca', nombre: 'Cuenca', descripcion: 'Superficie donde todas las aguas drenan hacia un mismo colector: la unidad que conecta el territorio de principio a fin; lo que ocurre aguas arriba repercute aguas abajo.', estado: 'referencia_teorica', delimitacion: 'sin_fuente_ingestada' },
  { clave: 'subcuenca', nombre: 'Subcuenca', descripcion: 'Área aportante de menor orden que drena por un tributario del curso principal.', estado: 'referencia_teorica', delimitacion: 'sin_fuente_ingestada' },
  { clave: 'microcuenca', nombre: 'Microcuenca (sub-subcuenca)', descripcion: 'Unidad hidrográfica más pequeña dentro de una subcuenca; escala natural del análisis puntual de alta importancia.', estado: 'referencia_teorica', delimitacion: 'sin_fuente_ingestada' },
  { clave: 'quebrada', nombre: 'Quebrada', descripcion: 'Superficie mínima de drenaje que entrega directamente al cauce de una microcuenca; escala de los eventos locales.', estado: 'referencia_teorica', delimitacion: 'sin_fuente_ingestada' },
];

// ---------- 2. Criterios de zonificación ----------

export const CRITERIOS_ZONIFICACION: EstructuraCuen[] = [
  { clave: 'aptitud_suelo', nombre: 'Aptitud de uso de suelo', descripcion: 'Potencial productivo del suelo según su capacidad de uso; donde falta cartografía, la aproximación por pendiente y geoformas queda marcada como aproximación y jamás como medición.', estado: 'referencia_teorica' },
  { clave: 'aptitud_hidrica', nombre: 'Aptitud hídrica', descripcion: 'Función hídrica de cada sector de la cuenca: dónde se produce el agua, dónde se aprovecha, dónde se sufre el impacto y dónde se regula.', estado: 'referencia_teorica' },
  { clave: 'areas_valiosas', nombre: 'Áreas ambientalmente valiosas', descripcion: 'Sectores con valor ambiental intrínseco (protección formal y usos de alta naturalidad ligados al agua); identificarse no impide su uso consecuente con ese valor.', estado: 'referencia_teorica' },
];

// ---------- 3. Zonas de aptitud hídrica ----------

export const ZONAS_APTITUD_HIDRICA: EstructuraCuen[] = [
  { clave: 'produccion_agua', nombre: 'Zona de producción de agua', descripcion: 'Sectores de cabecera donde se capta y produce el agua dulce que sostiene todo lo demás; su cuidado condiciona la disponibilidad aguas abajo.', estado: 'referencia_teorica' },
  { clave: 'aprovechamiento', nombre: 'Zona de aprovechamiento o uso preferente', descripcion: 'Sectores donde el recurso se usa intensivamente; sus prácticas afectan la cantidad y calidad que llegan aguas abajo.', estado: 'referencia_teorica' },
  { clave: 'impacto_hidrico', nombre: 'Zona de impacto hídrico', descripcion: 'Riberas y sectores bajos donde se sufren crecidas, sequías y desbordes; el ancho de la franja es un parámetro a regionalizar, jamás un número aplicado sin fuente.', estado: 'referencia_teorica' },
  { clave: 'regulacion', nombre: 'Zona de regulación', descripcion: 'Cuerpos que regulan crecidas y sostienen caudal; los acuíferos se superponen a la zonificación sin fundirse con ella, preservando sus límites propios.', estado: 'referencia_teorica' },
];

// ---------- 4. Tipos de aptitud de uso de suelo ----------

export const USOS_SUELO_APTITUD: EstructuraCuen[] = [
  { clave: 'agricola', nombre: 'Suelo con potencial agrícola', descripcion: 'Sectores planos u ondulados con menores limitaciones; el mejor potencial productivo sin riesgo relevante de degradación.', estado: 'referencia_teorica' },
  { clave: 'ganadero_forestal', nombre: 'Suelo con potencial ganadero-forestal', descripcion: 'Sectores de pendiente moderada a fuerte donde la actividad requiere manejo y tecnología adecuadas.', estado: 'referencia_teorica' },
  { clave: 'vida_silvestre', nombre: 'Suelo con potencial para la vida silvestre', descripcion: 'Sectores de pendiente fuerte o frágiles donde el uso recomendable es mantener el valor natural; cambiar el uso tiene consecuencias ambientales.', estado: 'referencia_teorica' },
];

// ---------- 5. Matriz de decisión de aptitud (sin puntaje) ----------

export type CategoriaZonificacion = 'proteccion' | 'desarrollo_con_manejo' | 'desarrollo_productivo';

export interface CeldaMatrizCuen {
  suelo: string;
  zona: string;
  categoria: CategoriaZonificacion;
  nota: string;
  estado: EstadoEstructuraCuen; // REGLA_DECLARACION: toda estructura lleva estado válido (diente #860)
}

export const MATRIZ_DECISION_APTITUD: CeldaMatrizCuen[] = [
  { suelo: 'agricola', zona: 'produccion_agua', categoria: 'proteccion', nota: 'Producir agua manda sobre producir cultivo en la cabecera.', estado: 'referencia_teorica' },
  { suelo: 'agricola', zona: 'aprovechamiento', categoria: 'desarrollo_productivo', nota: 'Sector menos frágil: precauciones de práctica normal.', estado: 'referencia_teorica' },
  { suelo: 'agricola', zona: 'impacto_hidrico', categoria: 'proteccion', nota: 'Riberas y sectores de crecida: usos compatibles y seguros.', estado: 'referencia_teorica' },
  { suelo: 'ganadero_forestal', zona: 'produccion_agua', categoria: 'proteccion', nota: 'Cabecera frágil: la función de reserva hídrica es preferente.', estado: 'referencia_teorica' },
  { suelo: 'ganadero_forestal', zona: 'aprovechamiento', categoria: 'desarrollo_con_manejo', nota: 'Frágil por pendiente: exige manejo y tecnologías adecuadas.', estado: 'referencia_teorica' },
  { suelo: 'ganadero_forestal', zona: 'impacto_hidrico', categoria: 'proteccion', nota: 'Riberas y zonas de crecida: protección preferente.', estado: 'referencia_teorica' },
  { suelo: 'vida_silvestre', zona: 'produccion_agua', categoria: 'proteccion', nota: 'Doble valor: naturalidad y función de cabecera.', estado: 'referencia_teorica' },
  { suelo: 'vida_silvestre', zona: 'aprovechamiento', categoria: 'desarrollo_con_manejo', nota: 'Valor ambiental intrínseco: uso solo consecuente con él.', estado: 'referencia_teorica' },
  { suelo: 'vida_silvestre', zona: 'impacto_hidrico', categoria: 'proteccion', nota: 'Riberas de alta naturalidad: protección y restauración.', estado: 'referencia_teorica' },
];

export const ETIQUETAS_CATEGORIA_ZONIFICACION: Record<CategoriaZonificacion, string> = {
  proteccion: 'Protección',
  desarrollo_con_manejo: 'Desarrollo productivo con manejo',
  desarrollo_productivo: 'Desarrollo productivo',
};

// ---------- 6. Balance hídrico honesto ----------

export interface BalanceHidrico {
  clave: string;
  concepto: string;
  detalle: string;
  /** REGLA_BALANCE_HONESTO: campos separados; la diferencia se declara con fuente, no se calcula al vuelo. */
  disponibilidad_fisica: string | null;
  disponibilidad_legal: string | null;
  diferencia_declarada: string | null;
  estado: EstadoEstructuraCuen;
}

export const BALANCE_HIDRICO: BalanceHidrico[] = [
  { clave: 'oferta_demanda', concepto: 'Oferta vs demanda por periodo', detalle: 'El balance compara lo que entra y lo que sale del sistema hídrico; es la base técnica para conocer disponibilidad real de la cuenca.', disponibilidad_fisica: null, disponibilidad_legal: null, diferencia_declarada: null, estado: 'sin_ingesta' },
  { clave: 'legal_vs_fisica', concepto: 'Disponibilidad legal ≠ disponibilidad física', detalle: 'Los derechos otorgados pueden superar el agua que realmente escurre o recarga: el sobreotorgamiento es un estado que se declara con fuente, jamás un cálculo propio.', disponibilidad_fisica: null, disponibilidad_legal: null, diferencia_declarada: null, estado: 'sin_ingesta' },
  { clave: 'superficial_subterranea', concepto: 'Agua superficial y subterránea separadas', detalle: 'Cursos y cuerpos por un lado, acuíferos por otro; recarga, restricciones y prohibiciones se declaran por sector hídrico.', disponibilidad_fisica: null, disponibilidad_legal: null, diferencia_declarada: null, estado: 'sin_ingesta' },
  { clave: 'extremos', concepto: 'Eventos extremos en el balance', detalle: 'Crecidas y sequías son estados del sistema que el balance registra; su lectura alimenta la zona de impacto hídrico y el riesgo, sin alarmismo.', disponibilidad_fisica: null, disponibilidad_legal: null, diferencia_declarada: null, estado: 'sin_ingesta' },
];

// ---------- 7. Actores de cuenca ----------

export interface ActorCuenca extends EstructuraCuen {
  rol: 'usuario' | 'gestor';
  sectores: Array<'publico' | 'academico' | 'privado' | 'sociedad_civil'>;
  /** Sin campos de identificación de personas: agregados y consentimiento. */
}

export const ACTORES_CUENCA: ActorCuenca[] = [
  { clave: 'usuarios_directos', nombre: 'Usuarios del agua', descripcion: 'Quienes requieren permiso para usar o consumir el recurso según la normativa de asignación; su conocimiento empírico del caudal necesario es insumo del diagnóstico.', rol: 'usuario', sectores: ['privado', 'sociedad_civil'], estado: 'referencia_teorica' },
  { clave: 'gestores_publicos', nombre: 'Gestores públicos del agua', descripcion: 'Autoridades con competencias de asignación, fiscalización y obras; la plataforma documenta sus roles y jamás sustituye sus decisiones.', rol: 'gestor', sectores: ['publico'], estado: 'referencia_teorica' },
  { clave: 'organizaciones_usuarios', nombre: 'Organizaciones de usuarios', descripcion: 'Asociaciones que administran la distribución entre quienes tienen derechos; son actores documentados, no habilitados por la plataforma («distinguido ≠ habilitado»).', rol: 'gestor', sectores: ['privado', 'sociedad_civil'], estado: 'referencia_teorica' },
  { clave: 'comunidad_academica', nombre: 'Comunidad académica y técnica', descripcion: 'Aporta medición, cartografía y método; la plataforma la cita como fuente y nunca como actora institucional.', rol: 'usuario', sectores: ['academico'], estado: 'referencia_teorica' },
  { clave: 'comunidades_locales', nombre: 'Comunidades y habitantes de la cuenca', descripcion: 'Viven las consecuencias aguas abajo; su percepción entra por el taller de percepción y queda declarada como testimonio, jamás como dato medido.', rol: 'usuario', sectores: ['sociedad_civil'], estado: 'referencia_teorica' },
];

// ---------- 8. Conflictos de cuenca ----------

export interface ConflictoCuenca extends EstructuraCuen {
  tipo: 'entre_usos' | 'uso_vs_ecosistema';
  /** Estados de evidencia honestos; jamás culpabilización de personas. */
  evidencia: 'documentado_con_fuente' | 'declarado_por_actor' | 'sin_fuente_ingestada';
}

export const CONFLICTOS_CUENCA: ConflictoCuenca[] = [
  { clave: 'sobreposicion_usos', nombre: 'Conflicto por sobreposición de usos', descripcion: 'Dos o más usos antrópicos compiten por el mismo recurso o se afectan entre sí por sus externalidades (cantidad, calidad, tiempo del agua).', tipo: 'entre_usos', evidencia: 'sin_fuente_ingestada', estado: 'referencia_teorica' },
  { clave: 'uso_vs_ecosistema', nombre: 'Conflicto entre uso y ecosistema', descripcion: 'Los requerimientos ecológicos de una sección de la cuenca frente a los usos antrópicos; conflicto de uso y conflicto ambiental son la misma cosa vista de dos lados.', tipo: 'uso_vs_ecosistema', evidencia: 'sin_fuente_ingestada', estado: 'referencia_teorica' },
  { clave: 'distribucion_derechos', nombre: 'Conflicto por distribución de derechos', descripcion: 'Disponibilidad legal frente a disponibilidad física: la tensión entre lo otorgado y lo que el cauce o el acuífero realmente tiene.', tipo: 'entre_usos', evidencia: 'sin_fuente_ingestada', estado: 'referencia_teorica' },
];

// ---------- 9. Funciones territoriales de la cuenca ----------

export const FUNCIONES_TERRITORIALES_CUENCA: EstructuraCuen[] = [
  { clave: 'ambiental', nombre: 'Función ambiental', descripcion: 'Regulación de procesos ecológicos, recarga, hábitat, retención de escorrentía y amortiguación natural de crecidas; la función que hace de la cuenca un ecosistema estratégico.', estado: 'referencia_teorica' },
  { clave: 'socio_productiva', nombre: 'Función socio-productiva', descripcion: 'Agua potable, riego, pesca, energía, industria: la producción que depende del recurso y consume el recurso a la vez.', estado: 'referencia_teorica' },
  { clave: 'cultural_recreativa', nombre: 'Función cultural, recreativa y de identidad', descripcion: 'Recreación, paisaje, valor patrimonial, conocimiento: las funciones que no se reducen a servicios medibles.', estado: 'referencia_teorica' },
];

// ---------- 10. Servicios ecosistémicos (4 grupos) ----------

export const SERVICIOS_ECOSISTEMICOS: EstructuraCuen[] = [
  { clave: 'provision', nombre: 'Servicios de provisión', descripcion: 'Agua dulce para consumo humano, producción y ecosistemas; la función hídrica que distingue a la cuenca.', estado: 'referencia_teorica' },
  { clave: 'regulacion', nombre: 'Servicios de regulación', descripcion: 'Regulación de caudales, depuración natural, control de erosión y amortiguación de extremos.', estado: 'referencia_teorica' },
  { clave: 'soporte', nombre: 'Servicios de soporte', descripcion: 'Formación de suelos, ciclos de nutrientes y hábitat de la biodiversidad ligada al agua.', estado: 'referencia_teorica' },
  { clave: 'cultural', nombre: 'Servicios culturales', descripcion: 'Recreación, identidad, valor espiritual y educativo del agua y sus paisajes.', estado: 'referencia_teorica' },
];

// ---------- 11. Ficha de caracterización (campos nacidos vacíos) ----------

export interface CampoFichaCuenca {
  campo: string;
  descripcion: string;
  /** R15: null ≠ 0. Sin fuente ingerida el campo vale null. */
  valor: string | number | null;
  estado: EstadoEstructuraCuen;
}

export const FICHAS_CARACTERIZACION_CUENCA: CampoFichaCuenca[] = [
  { campo: 'denominacion', descripcion: 'Nombre de la cuenca o subcuenca y su ubicación administrativa', valor: null, estado: 'sin_ingesta' },
  { campo: 'comunas_compartidas', descripcion: 'Jurisdicciones que comparten la cuenca', valor: null, estado: 'sin_ingesta' },
  { campo: 'subcuencas', descripcion: 'Subdivisiones internas y sus superficies', valor: null, estado: 'sin_ingesta' },
  { campo: 'cursos_y_cuerpos', descripcion: 'Cursos principales, tributarios y cuerpos naturales o construidos', valor: null, estado: 'sin_ingesta' },
  { campo: 'estaciones', descripcion: 'Estaciones de medición de caudal y calidad dentro de la cuenca', valor: null, estado: 'sin_ingesta' },
  { campo: 'usos_por_categoria', descripcion: 'Superficie, empleo, producto y demanda por categoría de uso', valor: null, estado: 'sin_ingesta' },
  { campo: 'potencialidades', descripcion: 'Vocación y potencialidades territoriales declaradas', valor: null, estado: 'sin_ingesta' },
  { campo: 'conflictos', descripcion: 'Conflictos documentados con su estado de evidencia', valor: null, estado: 'sin_ingesta' },
  { campo: 'actores', descripcion: 'Actores relevantes por rol y sector (agregados, sin PII)', valor: null, estado: 'sin_ingesta' },
];

// ---------- 12. Fases del método y objetivos zonificados ----------

export const FASES_METODO_CUENCAS: EstructuraCuen[] = [
  { clave: 'preparacion', nombre: 'Fase de preparación', descripcion: 'Inducción y sensibilización; recopilación de información georreferenciada (los objetivos son el borde del rompecabezas); identificación de actores; taller de percepción inicial con línea de tiempo de hitos.', estado: 'referencia_teorica' },
  { clave: 'diagnostico', nombre: 'Fase de diagnóstico', descripcion: 'Caracterización general, línea base por temas, balance hídrico, usos y funciones, modelo actual de ocupación con conflictos, y ficha de caracterización de la cuenca.', estado: 'referencia_teorica' },
  { clave: 'zonificacion', nombre: 'Fase de zonificación', descripcion: 'Criterios de aptitud, matriz de decisión, superposición de áreas valiosas y formulación de objetivos zonificados de ordenamiento territorial.', estado: 'referencia_teorica' },
];

export interface ObjetivoZonificado extends EstructuraCuen {
  /** REGLA_ZONIFICACION_NO_ORDENA: el objetivo orienta; jamás habilita. */
  habilita: false;
}

export const OBJETIVOS_OT_CUENCA: ObjetivoZonificado[] = [
  { clave: 'produccion_agua', nombre: 'Área relevante para la producción natural de agua', descripcion: 'Proteger la función de aprovisionamiento para consumo humano y producción; incluye la protección de acuíferos como reserva hidrogeológica.', estado: 'referencia_teorica', habilita: false },
  { clave: 'conservacion_naturalidad', nombre: 'Área relevante por naturalidad o singularidad hídrica', descripcion: 'Conservar cursos y cuerpos cercanos a su estado natural, con reservas de caudal documentadas cuando existan y se declaren con fuente.', estado: 'referencia_teorica', habilita: false },
  { clave: 'habitat_refugio', nombre: 'Área hábitat o refugio de ecosistemas dependientes del agua', descripcion: 'Preservar humedales, vegas y formaciones ligadas al nivel freático como soporte de biodiversidad.', estado: 'referencia_teorica', habilita: false },
  { clave: 'retencion_crecidas', nombre: 'Área de retención natural de crecidas e inundaciones', descripcion: 'Mantener la vegetación de ribera y las zonas que amortiguan caudales extremos; la mitigación natural es parte del ordenamiento, no un afterthought.', estado: 'referencia_teorica', habilita: false },
];

// ---------- Reglas del módulo ----------

export interface ReglaCuen {
  id: string;
  texto: string;
}

export const REGLAS_MCUEN: ReglaCuen[] = [
  { id: 'REGLA_USO_FUENTE', texto: 'Formulación propia inspirada en métodos públicos de planificación hidrológica: sin citas literales en producto ni lib; la obra de referencia queda fuera del catálogo de fuentes y del corpus recuperable.' },
  { id: 'REGLA_JERARQUIA_FEDERADA', texto: 'Los límites de cuenca, subcuenca y red hídrica se federan de capas oficiales acreditadas; jamás se dibujan de memoria; sin fuente = null, jamás una geometría aproximada.' },
  { id: 'REGLA_ZONIFICACION_NO_ORDENA', texto: 'La zonificación describe aptitud intrínseca: jamás asigna usos concretos, habilita actividades ni reemplaza instrumentos legales o autoridades competentes.' },
  { id: 'REGLA_MATRIZ_DECISION', texto: 'Las categorías (protección / desarrollo con manejo / desarrollo productivo) tienen frontera de palabra: sin puntaje compuesto, sin ranking de zonas ni de cuencas.' },
  { id: 'REGLA_BALANCE_HONESTO', texto: 'Disponibilidad legal y física son campos separados; la diferencia se declara con fuente, no se calcula al vuelo; sin ingesta = sin_fuente_ingestada (null ≠ 0).' },
  { id: 'REGLA_DOS_CARAS', texto: 'Toda cuenca se narra con su seguridad hídrica y con su deuda aguas abajo (ecosistémica y cultural); la regulación de las partes altas y el impacto en las partes bajas viajan juntas.' },
  { id: 'REGLA_ACTORES_Y_CONFLICTOS', texto: 'Actores documentados por rol y sector, jamás rankeados; conflictos con estado de evidencia declarado; jamás culpabilización de personas; datos personales protegidos y agregados por defecto.' },
  { id: 'LIMITE_DE_ROL', texto: 'La plataforma no administra derechos de agua, no otorga, no fiscaliza, no es autoridad hídrica y no es sirena: describe, documenta y comunica; los operadores y autoridades mandan.' },
  { id: 'REGLA_CAUTELA_TEMPORAL', texto: 'El método de referencia es una guía de otro país: toda regla contextual (franjas, clases, umbrales) queda como parámetro declarado a regionalizar, jamás como número aplicable a estos nodos.' },
];

export const PIE_FUENTE_MODULO =
  'M-CUEN v0.1 (CUEN-R1, épica #854): diseño propio de la plataforma con formulación propia inspirada en métodos públicos de planificación hidrológica y de zonificación por cuencas; sin citas literales; las anclas territoriales viven solo en el doc rector, con estado unverified; vacíos declarados (null ≠ 0).';
