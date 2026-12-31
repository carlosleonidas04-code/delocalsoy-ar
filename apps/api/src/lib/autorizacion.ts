
/**
* Matriz de autorización — OBJE-CAMPUS RFC-006 (#577, épica #531).
 *
 * Diente anti-drift: la matriz declara, POR ARCHIVO de ruta, cuántos
 * endpoints expone, cuántas referencias al guard requireJwt contiene y qué
 * roles exige requireRole. El test obje-rfc006-autorizacion.test.ts la
 * contrasta contra el código real (conteos por regex) y contra el listado
 * del directorio routes/ — agregar una ruta, un guard o un archivo sin
 * actualizar la matriz hace fallar el test y obliga a la decisión
 * consciente. El espejo humano vive en docs/AUTORIZACION-MATRIZ.md.
 *
 * Reglas del canon que la matriz custodia:
 * - R8 fail-closed: sin JWT_SECRET (>= 16 chars) todo requireJwt responde 503.
 * - ADR-031: los roles son ciudadano | visitante | moderador | admin; el
 *   visitante es SOLO LECTURA v0.2 (la API es la compuerta, 403 real).
 * - RFC-006 (#577): requireJwt valida además el epoch de sesión (claim ses
 *   contra usuarios.session_epoch) cuando el token lo trae; POST
 *   /api/me/logout-all lo incrementa y todo JWT previo queda inválido.
 *
 * Convención del diente (honestidad del instrumento): 'jwtRefs' cuenta
 * OCURRENCIAS del token requireJwt en el archivo (import + usos + menciones
 * en comentario de diseño) y 'rutas' cuenta llamadas router.<verbo>( — es
 * un análisis de texto, no semántico. Su fuerza no es la semántica: es que
 * cualquier cambio obliga a tocar la matriz, el test y el espejo doc.
 */
export type EntradaMatriz = {
  archivo: string;
  rutas: number;
  jwtRefs: number;
  roles: string[];
};

export const MATRIZ_AUTORIZACION: EntradaMatriz[] = [
  { archivo: 'activos.ts', rutas: 3, jwtRefs: 4, roles: ['admin', 'moderador'] },
  { archivo: 'actoresSociales.ts', rutas: 3, jwtRefs: 2, roles: [] }, // M0-S1 #482: alta con sesión, lectura pública honesta (ADR-041)
  { archivo: 'amenazas.ts', rutas: 2, jwtRefs: 0, roles: [] },
  { archivo: 'apoyoLaboral.ts', rutas: 5, jwtRefs: 5, roles: [] }, // M5-S2 #496: apoyo_laboral (ADR-059) — alta/estado con sesión (SOLO la persona titular decide su ciclo; preparador R9/D4 acompaña y valida revisiones, jamás decide), preparador/revision con sesión, cobertura pública k≥5 ADR-069 (agregado sobre personas; sin lectura individual de inserciones, Ley 25.326)
  { archivo: 'asistente.ts', rutas: 4, jwtRefs: 4, roles: [] }, // M8-S1 #523: capacidades_asistente (ADR-081) — alta/estado/evaluaciones con sesión, catálogo público de lectura pura
  { archivo: 'avisosDeContenido.ts', rutas: 4, jwtRefs: 5, roles: ['admin', 'moderador'] }, // 5.13: avisar se puede sin cuenta; quién avisó no sale en ninguna respuesta; 403 a quien es titular del comercio
  { archivo: 'avisosPropios.ts', rutas: 6, jwtRefs: 7, roles: [] }, // 5.19: cada cuenta sus avisos (404 si no es suyo)
  { archivo: 'bloqueos.ts', rutas: 7, jwtRefs: 8, roles: [] }, // 5.13, parte D: cada cuenta ve y saca solo los que puso; los de un comercio, su titular comprobado (404 para los demás). Nunca dice a quién ni quién
  { archivo: 'cuentaCobro.ts', rutas: 4, jwtRefs: 5, roles: [] }, // 5.7: solo el titular comprobado (404 para los demás); cargar y quitar piden además el código de la aplicación
  { archivo: 'fotos.ts', rutas: 4, jwtRefs: 5, roles: [] }, // 5.9, parte A: subir, contar y sacar, solo el titular comprobado (404 para los demás); ver, sin cuenta y solo si está puesta
  { archivo: 'fuentesAutorizadas.ts', rutas: 3, jwtRefs: 3, roles: ['admin', 'moderador'] }, // M8-S2 #524 (ADR-080): fuentes_autorizadas versionadas con stale visible — alta/versiones con sesión, catálogo público. Archivo separado de fuentes.ts por #1000 (ADR-085): el catálogo espacial + pipeline de ingesta queda en fuentes.ts
  { archivo: 'gestionCuentasCobro.ts', rutas: 3, jwtRefs: 4, roles: ['admin', 'moderador'] }, // 5.7: comprobar la cuenta para cobrar; ver los datos queda anotado en accesos_a_datos
  { archivo: 'respuestas.ts', rutas: 3, jwtRefs: 3, roles: ['admin', 'moderador'] }, // M8-S3 #525: respuestas_asistente (ADR-079) — consultas/salidas con sesión, registro público con citas abribles y abstención explícita
  { archivo: 'alertas.ts', rutas: 3, jwtRefs: 3, roles: [] }, // M8-S4 #526: alertas_red (ADR-078) — señales de vacíos de la red con cierre CON ACTA; la IA NUNCA decide sobre personas
  { archivo: 'lecturaFacil.ts', rutas: 3, jwtRefs: 3, roles: [] }, // M8-S5 #527: lectura fácil + evaluación anti-adversarial semestral (ADR-078/081, ECO-10); alto riesgo EU AI Act evitado por construcción
  { archivo: 'atlas.ts', rutas: 1, jwtRefs: 0, roles: [] },
  { archivo: 'auth.ts', rutas: 6, jwtRefs: 3, roles: [] },
  { archivo: 'capacidades.ts', rutas: 5, jwtRefs: 5, roles: [] }, // M5-S1 #499: perfiles de fortalezas (ADR-058) — alta/patch/enlace-CUD con sesión (un perfil por persona, anti-PII sin eco, CUD solo como referencia externa opt-in de la propia persona — federación D3/C15), mi-perfil del titular y agregado público k≥5 (ADR-069) por fortaleza; jamás limitaciones ni diagnóstico (Ley 25.326), NUNCA default público
  { archivo: 'comercios.ts', rutas: 11, jwtRefs: 11, roles: ['admin', 'moderador'] },
  { archivo: 'comision.ts', rutas: 6, jwtRefs: 5, roles: ['admin'] }, // M3-S5 #494: comision_emisora (ADR-057, extensión D4) — gobernanza ejecutora, nunca legisladora paralela (M7): mandato nace pendiente_ratificacion (la firma real es acto de la DH, ADR-031/044); sin mandato ratificado no hay resolución; resoluciones numeradas selladas sin PII; los saldos individuales jamás se tocan
  { archivo: 'conexiones.ts', rutas: 4, jwtRefs: 3, roles: [] }, // M1-S1 #487: sugerencia transparente + aceptación humana bilateral (ADR-046)
  { archivo: 'comunicacion.ts', rutas: 3, jwtRefs: 2, roles: ['admin'] },
  { archivo: 'convenios.ts', rutas: 5, jwtRefs: 3, roles: ['admin'] },
  { archivo: 'cuidados.ts', rutas: 13, jwtRefs: 9, roles: [] }, // M4-S1 #491 (perfil funcional, ADR-050/051) + M4-S2 #489 (ofertas federadas, ADR-052) + M4-S3 #490 (demandas, ADR-051/CDPD art.12) + M4-S4 #488 (vínculos, ADR-053: doble aceptación bilateral real) + M4-S5 #492 (Índice de Acogida v0: recompute con sesión idempotente, lectura pública con fórmula publicada ADR-047 y gate k≥5 ADR-069): escrituras con sesión (anti-PII sin eco, idempotencia → 409), lecturas públicas honestas (agregado k≥5 ADR-069, cronológico anti-ranking)
  { archivo: 'corredores.ts', rutas: 2, jwtRefs: 0, roles: [] },
  { archivo: 'curricular.ts', rutas: 3, jwtRefs: 2, roles: ['admin'] },
  { archivo: 'destrezas.ts', rutas: 4, jwtRefs: 3, roles: [] }, // M5-S4 #501: destrezas_intercambio (Nazaret, ADR-046/055) — alta y estado con sesión (SOLO el titular decide), catálogo público sin PII (jamás titular_hash) y agregado k≥5 ADR-069 (agregado sobre personas, precedente capacidades M5-S1)
  { archivo: 'events.ts', rutas: 1, jwtRefs: 0, roles: [] },
  { archivo: 'evidencias.ts', rutas: 1, jwtRefs: 0, roles: [] },
  { archivo: 'fichasValoracion.ts', rutas: 3, jwtRefs: 4, roles: ['admin', 'moderador'] },
  { archivo: 'fuentes.ts', rutas: 6, jwtRefs: 3, roles: ['admin'] },
  { archivo: 'georeport.ts', rutas: 3, jwtRefs: 0, roles: [] }, // WP-3.6: reportes públicos de la Capital en formato abierto, sin escrituras
  { archivo: 'gestion.ts', rutas: 3, jwtRefs: 4, roles: ['admin', 'moderador'] }, // WP-2.12: bandeja de gestión, solo lectura
  { archivo: 'gestionOfertas.ts', rutas: 2, jwtRefs: 3, roles: ['admin', 'moderador'] }, // 5.13: decidir ofertas frenadas; 403 a quien es titular del comercio
  { archivo: 'gestionFrenos.ts', rutas: 3, jwtRefs: 4, roles: ['admin', 'moderador'] }, // 5.13: frenar un comercio y sacar el freno; 403 a quien es su titular
  { archivo: 'gestionFrenosDeLugar.ts', rutas: 4, jwtRefs: 5, roles: ['admin'] }, // 5.13: frenar los pedidos de un lugar, con el código de la aplicación
  { archivo: 'gestionTitulares.ts', rutas: 4, jwtRefs: 5, roles: ['admin', 'moderador'] }, // 5.7: comprobar titulares; ver los datos queda anotado en accesos_a_datos
  { archivo: 'health.ts', rutas: 2, jwtRefs: 0, roles: [] },
  { archivo: 'healthDetailed.ts', rutas: 1, jwtRefs: 2, roles: ['admin'] },
  { archivo: 'hogares.ts', rutas: 2, jwtRefs: 2, roles: [] }, // M0-S1 #482: alta con sesión, agregado k-anónimo público (ADR-042/069)
  { archivo: 'indiceAcogida.ts', rutas: 3, jwtRefs: 2, roles: [] }, // M9-S1 #508: Índice de Acogida v1 (ADR-053/066) — POST /versiones con sesión (cómputo que AGREGA una versión: historia NUNCA sobrescrita; recompute idempotente mismo día+contenido → 409), GET / y GET /nodos/:nodo públicos (núcleo de 5 con fórmula publicada en contracts 20% c/u + panel P1..P3 SIN pesos — llegan en asamblea; k≥5 por subindicador ADR-069: base < 5 → null + insuficiente_datos, JAMÁS 0; sin hashes)
  { archivo: 'lugares.ts', rutas: 7, jwtRefs: 5, roles: ['admin', 'moderador'] }, // WP-3.8: proponer un lugar y contar lo que uno sabe, con sesión; revisar un aporte, moderación, y 403 a quien lo contó
  { archivo: 'me.ts', rutas: 9, jwtRefs: 12, roles: ['admin', 'ciudadano', 'moderador'] },
    { archivo: 'mercado.ts', rutas: 14, jwtRefs: 10, roles: ['admin', 'moderador'] }, // M2-S1 #503: ciclos_pedido (ADR-062/D22) — alta y estado con sesión (actor organizacional JAMÁS persona ADR-041; matriz cerrada; SOLO quien declaró decide; cancelado exige motivo D23), catálogo público honesto sin hashes (recursos, no personas: 0 honesto DL-5; sin pagos ADR-064) + M2-S2 #504: pedidos del ciclo monetaria|mixta (solo ciclos abiertos 409; precio declarado JAMÁS comparado R5/ADR-036; mixta liquida horas M3 C14 sin conversión ADR-054; entregado exige evidencia de liquidación externa ADR-064; catálogo público sin hashes y sin orden por precio) + M2-S3 #505: demanda_ancla institucional (institución ancla con sesión ADR-041; respuestas de emprendimientos federados; adjudicación humana bilateral SOLO quien publicó; deuda sin_ofertas/sin_respuesta COMPUTADA visible R15/DL-5) + M2-S4 #506: GET /consumo lectura pura (agregado bien común k≥5 ADR-069, sin filas por persona ni emprendimiento, insuficiente_datos honesto) + M2-S5 #507: sello_ess por principios (organización declara con sesión ADR-041; verificación humana JAMÁS auto 409; revalidación anual; retiro con resolución citada; validador anti-ranking A NIVEL CONTRATO ADR-065)
  { archivo: 'mediadores.ts', rutas: 2, jwtRefs: 2, roles: ['admin'] },
  { archivo: 'mercadoFrenos.ts', rutas: 1, jwtRefs: 0, roles: [] }, // 5.13, parte C: qué freno hay en un lugar. Lo lee cualquiera; no dice quién lo puso
  { archivo: 'modeloFederado.ts', rutas: 1, jwtRefs: 0, roles: [] },
  { archivo: 'nodos.ts', rutas: 12, jwtRefs: 0, roles: [] },
  { archivo: 'oportunidades.ts', rutas: 9, jwtRefs: 7, roles: ['admin', 'moderador'] },
  { archivo: 'pases.ts', rutas: 5, jwtRefs: 6, roles: [] }, // 5.7: pasar un comercio. Crear, ver y anular el código, solo el titular comprobado (404 para los demás; crearlo pide además el código de la aplicación); recibirlo, la cuenta que tenga el código
  { archivo: 'patrimonio.ts', rutas: 9, jwtRefs: 6, roles: ['admin', 'moderador'] },
  { archivo: 'participacion.ts', rutas: 17, jwtRefs: 13, roles: [] }, // M7-S1..S5 (#518..#522): procesos híbridos (ADR-074/076) — POST /procesos con sesión (alta con asamblea presencial OBLIGATORIA: la digital jamás reemplaza el cuerpo presente; idempotencia 409; sello `participacion.proceso_abierto`), POST /procesos/:id/afirmaciones con sesión (solo en deliberacion_digital; se votan afirmaciones, no personas; sello `participacion.afirmacion_agregada`), POST /procesos/:id/votos con sesión (un voto por miembro y afirmación, sin delegación transitiva en v1 — ADR-076; sello `participacion.voto_emitido`), PATCH /procesos/:id/estado con sesión (SOLO quien abrió; matriz cerrada deliberacion_digital → en_asamblea → resuelto; resuelto EXIGE asamblea ya realizada + resolución del cuerpo presente; sello `participacion.proceso_estado`) y GET /procesos público (mapeo de consensos COMPUTADO k≥5, baja_participacion honesto, gate M9-S4, orden cronológico anti-ranking); M7-S2 #519 (ADR-074): POST /procesos/:id/aportes con sesión (argumentos y preguntas; argumentos minoritarios NUNCA se borran, sin ruta de borrado; sello `participacion.aporte_agregado`) y GET /procesos/:id/aportes público (SIN métricas de autor — jamás likes ni hashes; consensos transversales COMPUTADOS: acuerdo ≥ 60% con base k≥5); M7-S3 #520 (ADR-075): POST /mesas con sesión (cupos por estrato PÚBLICOS y semilla PÚBLICA desde el alta, auditable), POST /mesas/:id/postulaciones con sesión (una por miembro, autodeclaración de estrato sin KYC invasivo, sin métricas de actividad), POST /mesas/:id/sorteo con sesión (SOLO quien abrió, SORTEO-v1 una sola vez, sillas JAMÁS expuestas como identidad), GET /mesas público (semilla + algoritmo versionado + cobertura honesta, gate M9-S4) y GET /mesas/:id/mi-postulacion con sesión (cada postulante verifica su PROPIO estado); M7-S4 #521 (ADR-076): POST /decisiones con sesión (opciones y tiempos PÚBLICOS e INMUTABLES en curso, REGLAS-URNA-v1), POST /decisiones/:id/votos con sesión (urna auditable: un voto por miembro avalado por referente SIN KYC invasivo, huella verificable, SIN delegación transitiva — no existe ruta de delegación), GET /decisiones público (resultados COMPUTADOS k≥5, quórum HONESTO: sin_quorum visible, jamás aprobada en silencio) y GET /decisiones/:id/mi-voto con sesión (huella PROPIA); M7-S5 #522 (ADR-077): GET /alcance público (lectura pura: catálogo ALCANCE_GOBERNANZA_V1 con cobertura honesta COMPUTADA, comisión emisora EJECUTORA jamás legisladora paralela, federación PP Capital DIFERIDA vía C15, gate M9-S4).
  { archivo: 'pedidos.ts', rutas: 4, jwtRefs: 3, roles: ['admin'] },
  { archivo: 'portafolios.ts', rutas: 4, jwtRefs: 4, roles: ['admin', 'ciudadano', 'moderador'] },
  { archivo: 'pps.ts', rutas: 3, jwtRefs: 3, roles: ['admin'] },
  { archivo: 'practicas.ts', rutas: 1, jwtRefs: 2, roles: ['admin'] },
  { archivo: 'productos.ts', rutas: 7, jwtRefs: 5, roles: ['admin', 'moderador'] },
  { archivo: 'reciprocidad.ts', rutas: 14, jwtRefs: 10, roles: [] }, // M3-S1 #493 + M3-S2 #498 + M3-S3 #497 + M3-S4 #495: banco de tiempo fase 1 (ADR-054/055) — emisión con sesión SOLO contra actividad verificada (evidencia obligatoria a nivel contrato), ledger propio del titular y verificación pública de la cadena hash (ECO-9); M3-S2 agrega tiempo_gastos (ADR-056): propuesta con sesión, aceptar/rechazar SOLO la contraparte (doble aceptación bilateral), mias del titular y verificación pública de la cadena de gastos; M3-S3 agrega saldos derivados del ledger (nunca escritura directa): mi-saldo con sesión (solo el titular) y resumen público por nodo con compuerta k≥5 (ADR-069) — jamás saldos por persona; M3-S4 agrega tiempo_sumideros (ADR-054/C13): alta y cambio de estado con sesión, catálogo y cobertura públicos (regla honesta: subnodo sin ≥2 sumideros activos no se activa — anti-rezago IJCCR)
  { archivo: 'referenciasExternas.ts', rutas: 2, jwtRefs: 2, roles: [] }, // M0-S3 #484: enlazar, jamás copiar (DL-7/ADR-043) — lectura pública, alta con sesión
  { archivo: 'referentes.ts', rutas: 10, jwtRefs: 10, roles: ['admin'] }, // M0-S2 #483 y WP-3.9: proponer y ratificar, admin (quien propone no ratifica); unir la cuenta y confirmar, con sesión
  { archivo: 'reportes.ts', rutas: 7, jwtRefs: 7, roles: ['admin', 'moderador'] },
  { archivo: 'scoringSocial.ts', rutas: 1, jwtRefs: 0, roles: [] }, // M1-S2 #486: publicación pública de la fórmula versionada (ADR-047) — solo lectura
  { archivo: 'salud.ts', rutas: 2, jwtRefs: 2, roles: ['admin'] },
  { archivo: 'segundasRevisiones.ts', rutas: 5, jwtRefs: 6, roles: ['admin', 'moderador'] }, // 5.13: lo pide quien es titular; 403 a quien decidió primero si hay otra persona que modere
  { archivo: 'segundoPaso.ts', rutas: 7, jwtRefs: 8, roles: [] }, // segundo paso para entrar (TOTP): cada cuenta el suyo; lo que cambia algo pide la contraseña otra vez, y con él activo también un código
  { archivo: 'sellos.ts', rutas: 5, jwtRefs: 0, roles: [] },
  { archivo: 'showcase.ts', rutas: 1, jwtRefs: 0, roles: [] },
  { archivo: 'tallerTransito.ts', rutas: 5, jwtRefs: 4, roles: [] }, // M5-S3 #500: taller_transito (ADR-060) — alta/plan/estado con sesión (organización jamás persona ADR-041; matriz de transición cerrada; solo quien publicó decide), catálogo y cobertura públicos sin PII (plan_estado COMPUTADO: sin_plan_transito VISIBLE, R15; k≥5 no aplica: recursos, precedente sumideros)
  { archivo: 'territorio.ts', rutas: 5, jwtRefs: 0, roles: [] }, // WP-3.1: lectura pública de un lugar, sin escrituras
  { archivo: 'territorios.ts', rutas: 5, jwtRefs: 0, roles: [] },
  { archivo: 'titulares.ts', rutas: 5, jwtRefs: 5, roles: [] }, // 5.7: cada cuenta su reclamo (404 si no es suyo); «quién vende» es pública, de a uno y con límite por IP
  { archivo: 'visibilizacion.ts', rutas: 6, jwtRefs: 4, roles: ['admin', 'moderador'] }, // M9-S2 #509 + M9-S3 #510 + M9-S5 #512: informes de visibilización SOLO en horas (ADR-067) — POST /informes con sesión (versionado, jamás sobrescribe; teoría del cambio EXIGIDA; validador ANTI-MONETIZACIÓN a nivel contrato: SROI/ratios/equivalentes → 400 incluso en informes internos; agregados de horas del ledger M3, 0 honesto DL-5), GET /informes público (sin hashes)
  { archivo: 'voluntariado.ts', rutas: 13, jwtRefs: 10, roles: ['admin', 'moderador'] }, // M6-S1..S5 (#513..#517): voluntariado unificado al ledger M3 (ADR-070/071) — convocatoria con sesión (organización actor social ADR-041), postulación con sesión (ADR-071: sin base común versionada NO hay participación), resolución SOLO quien publicó (403; cupo tope duro 409 con lista de espera visible C13/C12), catálogo público honesto con en_espera computado; M6-S2 #514 (ADR-071): GET /abc público versionado (C19, patrón DL-12) y POST /convocatorias/:id/abc con sesión (aceptación granular registrada, idempotencia 409) — la POSTULACIÓN exige aceptación registrada: sin ella NO hay participación (409); M6-S3 #515 (ADR-072): PATCH /convocatorias/:id/postulaciones/:pid/sosten con sesión (revisión de sosten cada 30 días, patrón M4; continua | pausa_activa SIN penalización | finaliza con motivo; SOLO quien publicó) + tope de convocatorias activas por persona (default 2, 409) + reconocimiento no competitivo sin récords; M6-S4 #516 (ADR-046/071): POST /convocatorias/:id/postulaciones/:pid/confirmacion con sesión (doble aceptación: SOLO quien se postuló confirma, solo aceptadas), PATCH /participaciones/:id/evaluacion con sesión (evaluación bilateral una por rol, sin ranking público) y GET /participaciones público (agregado k≥5 ADR-069, sin filas por persona); M6-S5 #517 (ADR-073): POST /fondo/horas con sesión (donación de horas excedentes, C14), POST /fondo/asignaciones con sesión (asignación a hogares con referente jamás algorítmica, reglas versionadas ADR-057, saldo tope duro → agotado honesto) y GET /fondo público (estado por subnodo + reglas vigentes, sin hashes)
];
