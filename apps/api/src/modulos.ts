// WP-1.4 (Ola 1 · ADR-094): registro de módulos de la API.
//
// Tabla { prefijo, router, plano, modulo } de los 54 montajes que app.ts
// hacía uno por uno, EN EL MISMO ORDEN. app.ts monta en bucle y
// rutas-colision.test.ts compara lo montado con esta tabla y con lo
// documentado en docs/api/openapi/.
//
// `nota` conserva la historia condensada de cada montaje (issue, ADR,
// decisión DH); el detalle completo vive en los mensajes de los PR
// citados. Los montajes que en app.ts no tenían comentario propio lo
// dicen acá, sin inventar historia.
//
// `plano` asigna cada módulo al plano del producto (D-AR-7, ADR-094).
// Juicio de diseño de este PR, declarado en el cuerpo del PR:
//   territorio (qué hay), señal (qué pasa), decisión (qué se hace),
//   economía (qué circula), conocimiento (matriz DLUI, campus y
//   asistente), cuenta (identidad), social (épica #459) y sistema
//   (observabilidad y registro). La DH puede reasignar: la tabla es
//   datos, no código.
//
// Casos especiales declarados por la especificación: productos, fuentes
// y alertas montados en /api (cada router declara su subprefijo) y
// /api/health/detailed.

import type { Router } from 'express';
import activosRouter from './routes/activos.js';
import actoresSocialesRouter from './routes/actoresSociales.js';
import alertasRouter from './routes/alertas.js';
import amenazasRouter from './routes/amenazas.js';
import apoyoLaboralRouter from './routes/apoyoLaboral.js';
import asistenteRouter from './routes/asistente.js';
import atlasRouter from './routes/atlas.js';
import authRouter from './routes/auth.js';
import capacidadesRouter from './routes/capacidades.js';
import comisionRouter from './routes/comision.js';
import comerciosRouter from './routes/comercios.js';
import comunicacionRouter from './routes/comunicacion.js';
import conexionesRouter from './routes/conexiones.js';
import corredoresRouter from './routes/corredores.js';
import conveniosRouter from './routes/convenios.js';
import curricularRouter from './routes/curricular.js';
import cuidadosRouter from './routes/cuidados.js';
import destrezasRouter from './routes/destrezas.js';
import eventsRouter from './routes/events.js';
import evidenciasRouter from './routes/evidencias.js';
import fichasValoracionRouter from './routes/fichasValoracion.js';
import fuentesAutorizadasRouter from './routes/fuentesAutorizadas.js';
import fuentesRouter from './routes/fuentes.js';
import georeportRouter from './routes/georeport.js';
import gestionRouter from './routes/gestion.js';
import gestionCuentasCobroRouter from './routes/gestionCuentasCobro.js';
import gestionTitularesRouter from './routes/gestionTitulares.js';
import gestionOfertasRouter from './routes/gestionOfertas.js';
import healthDetailedRouter from './routes/healthDetailed.js';
import healthRouter from './routes/health.js';
import hogaresRouter from './routes/hogares.js';
import indiceAcogidaRouter from './routes/indiceAcogida.js';
import lecturaFacilRouter from './routes/lecturaFacil.js';
import mediadoresRouter from './routes/mediadores.js';
import lugaresRouter from './routes/lugares.js';
import muralesRouter from './routes/murales.js';
import muralesFotosRouter from './routes/muralesFotos.js';
import gestionMuralesRouter from './routes/gestionMurales.js';
import mercadoRouter from './routes/mercado.js';
import meRouter from './routes/me.js';
import modeloFederadoRouter from './routes/modeloFederado.js';
import nodosRouter from './routes/nodos.js';
import oportunidadesRouter from './routes/oportunidades.js';
import participacionRouter from './routes/participacion.js';
import patrimonioRouter from './routes/patrimonio.js';
import pedidosRouter from './routes/pedidos.js';
import portafoliosRouter from './routes/portafolios.js';
import ppsRouter from './routes/pps.js';
import practicasRouter from './routes/practicas.js';
import productosRouter from './routes/productos.js';
import reciprocidadRouter from './routes/reciprocidad.js';
import gestionCuentasRouter from './routes/gestionCuentas.js';
import recuperarRouter from './routes/recuperar.js';
import referenciasExternasRouter from './routes/referenciasExternas.js';
import referentesRouter from './routes/referentes.js';
import reportesRouter from './routes/reportes.js';
import respuestasRouter from './routes/respuestas.js';
import saludRouter from './routes/salud.js';
import scoringSocialRouter from './routes/scoringSocial.js';
import segundoPasoRouter from './routes/segundoPaso.js';
import sellosRouter from './routes/sellos.js';
import showcaseRouter from './routes/showcase.js';
import tallerTransitoRouter from './routes/tallerTransito.js';
import territorioRouter from './routes/territorio.js';
import territoriosRouter from './routes/territorios.js';
import titularesRouter from './routes/titulares.js';
import cuentaCobroRouter from './routes/cuentaCobro.js';
import miComercioRouter from './routes/miComercio.js';
import bloqueosRouter from './routes/bloqueos.js';
import fotosRouter from './routes/fotos.js';
import ofertasDelTitularRouter from './routes/ofertasDelTitular.js';
import promocionesRouter from './routes/promociones.js';
import pasesRouter from './routes/pases.js';
import avisosPropiosRouter from './routes/avisosPropios.js';
import avisosDeContenidoRouter from './routes/avisosDeContenido.js';
import gestionFrenosRouter from './routes/gestionFrenos.js';
import gestionFrenosDeLugarRouter from './routes/gestionFrenosDeLugar.js';
import gestionAdopcionRouter from './routes/gestionAdopcion.js';
import gestionTextosRouter from './routes/gestionTextos.js';
import mercadoListasRouter from './routes/mercadoListas.js';
import mercadoFrenosRouter from './routes/mercadoFrenos.js';
import segundasRevisionesRouter from './routes/segundasRevisiones.js';
import visibilizacionRouter from './routes/visibilizacion.js';
import voluntariadoRouter from './routes/voluntariado.js';

export type Plano =
  | 'territorio'
  | 'senal'
  | 'decision'
  | 'economia'
  | 'conocimiento'
  | 'cuenta'
  | 'social'
  | 'sistema';

export interface Modulo {
  /** Prefijo de montaje en app.ts; los montados en /api declaran su subprefijo dentro del router. */
  prefijo: string;
  /** Router singleton; la identidad se verifica en rutas-colision.test.ts. */
  router: Router;
  /** Plano del producto (D-AR-7); juicio de diseño declarado en el PR. */
  plano: Plano;
  /** Nombre público del módulo. */
  modulo: string;
  /** Historia condensada del montaje (issue, ADR, decisión DH). */
  nota: string;
}

export const MODULOS: Modulo[] = [
  {
    prefijo: '/api/auth',
    router: authRouter,
    plano: 'cuenta',
    modulo: 'auth',
    nota: 'CORE-004 R3 (ADR-031): registro/login/me con JWT HS256 y roles. Fail-closed sin JWT_SECRET. La API key R8 subsiste para operaciones de sistema.',
  },
  {
    prefijo: '/api/auth',
    router: recuperarRouter,
    plano: 'cuenta',
    modulo: 'recuperar',
    nota: '8.2 a 8.4: lo que se hace desde un correo, con un enlace de un solo uso: contraseña nueva, confirmar el correo y cambiarlo. No abre sesión ni dice si una cuenta existe. Sin correo saliente configurado no se piden enlaces.',
  },
  {
    prefijo: '/api/auth/segundo-paso',
    router: segundoPasoRouter,
    plano: 'cuenta',
    modulo: 'segundo-paso',
    nota: 'Código de una aplicación para entrar (TOTP, RFC 6238). Obligatorio para moderar y administrar: sin él, el pase sale de ciudadano. Cerrado sin SEGUNDO_PASO_KEY.',
  },
  {
    prefijo: '/api/gestion',
    router: gestionRouter,
    plano: 'decision',
    modulo: 'gestion',
    nota: 'WP-2.12: lo que espera una decisión, del más antiguo al más nuevo, y los comercios publicados. Solo lectura, para moderador y admin; cada decisión sigue en la ruta de lo que se decide.',
  },
  {
    prefijo: '/api/gestion/cuentas',
    router: gestionCuentasRouter,
    plano: 'decision',
    modulo: 'gestion-cuentas',
    nota: '8.1: sacar el segundo paso a quien lo perdió. Solo administración, con aviso al correo, 24 horas de espera y, si la cuenta modera, otra persona. Ver el correo queda anotado en accesos_a_datos.',
  },
  {
    prefijo: '/api/gestion',
    router: gestionTitularesRouter,
    plano: 'decision',
    modulo: 'gestion-titulares',
    nota: '5.7, parte A (ADR-095): comprobar quién es titular de un comercio. Abrir los datos queda anotado en accesos_a_datos; sin las tres comprobaciones y el segundo paso no se confirma.',
  },
  {
    prefijo: '/api/gestion',
    router: gestionOfertasRouter,
    plano: 'decision',
    modulo: 'gestion-ofertas',
    nota: '5.13, parte A (ADR-095, D-MA-31): las ofertas que frenó el control y las publicadas que se pueden pausar o sacar. Quien es titular del comercio no decide sobre él.',
  },
  {
    prefijo: '/api',
    router: avisosDeContenidoRouter,
    plano: 'decision',
    modulo: 'avisos-de-contenido',
    nota: '5.13, parte B (ADR-095, D-MA-31 y D-MA-33): avisar que algo publicado está mal, con o sin cuenta, y decidir. Declara /avisos-de-contenido, /me/avisos-de-contenido y /gestion/avisos-de-contenido. Quién avisó no sale nunca.',
  },
  {
    prefijo: '/api',
    router: segundasRevisionesRouter,
    plano: 'decision',
    modulo: 'segundas-revisiones',
    nota: '5.13, parte B (ADR-095, D-MA-33): qué se decidió sobre lo de cada comercio y pedir que lo mire otra persona. Declara /me/decisiones, /me/segundas-revisiones y /gestion/segundas-revisiones.',
  },
  {
    prefijo: '/api/gestion',
    router: gestionFrenosRouter,
    plano: 'decision',
    modulo: 'gestion-frenos',
    nota: '5.13, parte C (ADR-095, D-MA-32): frenar un comercio y sacar el freno. Quien es titular no decide, y el motivo no se publica.',
  },
  {
    prefijo: '/api/gestion/frenos',
    router: gestionFrenosDeLugarRouter,
    plano: 'decision',
    modulo: 'gestion-frenos-de-lugar',
    nota: '5.13, parte C (ADR-095, D-MA-32): frenar los pedidos de un lugar. Solo administración, con el código de la aplicación. No se saca solo.',
  },
  {
    prefijo: '/api/mercado',
    router: mercadoListasRouter,
    plano: 'economia',
    modulo: 'mercado-listas',
    nota: '5.10, parte A (ADR-095, D-MA-5 y D-MA-9): la portada, las ofertas, la guía de comercios, los rubros y «Más cerca», en orden de cercanía al lugar elegido. Solo lectura, sin cuenta. No se anota qué se buscó ni desde dónde.',
  },
  {
    prefijo: '/api/mercado/frenos',
    router: mercadoFrenosRouter,
    plano: 'territorio',
    modulo: 'mercado-frenos',
    nota: '5.13, parte C: si en un lugar están frenados los pedidos y por qué. Público, sin quién lo puso.',
  },
  {
    prefijo: '/api/gestion',
    router: gestionCuentasCobroRouter,
    plano: 'decision',
    modulo: 'gestion-cuentas-cobro',
    nota: '5.7, parte B (D-MA-3): comprobar que la cuenta para cobrar está a nombre del titular. Abrir los datos queda anotado en accesos_a_datos.',
  },
  {
    prefijo: '/api/me',
    router: meRouter,
    plano: 'cuenta',
    modulo: 'me',
    nota: 'ARTEFACTOS-ROLES AR1 (#400, épica #399): residencia auto-declarada sobre la cuenta (vecino = ATRIBUTO, no rol — DH 2026-11-06) y lens del visitante. PUT /residencia: clave REAL del vocabulario, sin domicilio jamás (Ley 25.326/ADR-027), sello residencia.declarada con rollback (R4/R15).',
  },
  {
    prefijo: '/api/me',
    router: avisosPropiosRouter,
    plano: 'cuenta',
    modulo: 'avisos-propios',
    nota: '5.19, parte A (D-MA-38): lo que cambió en lo de cada persona y si lo vio. Frases fijas del catálogo; el nombre del comercio se lee con el permiso del momento. Dura 90 días.',
  },
  {
    prefijo: '/api/health/detailed',
    router: healthDetailedRouter,
    plano: 'sistema',
    modulo: 'health-detailed',
    nota: 'A1 observabilidad (#290, hoja M1): salud detallada por componente, acceso admin (ADR-031). Complementa, nunca reemplaza, al health público honesto (R5).',
  },
  {
    prefijo: '/api/health',
    router: healthRouter,
    plano: 'sistema',
    modulo: 'health',
    nota: 'Salud honesta del sistema: mode real|synthetic|degraded, nunca OK silencioso (R5). Aterrizaje PR 1 — issue #20.',
  },
  {
    prefijo: '/api/territorios',
    router: territoriosRouter,
    plano: 'territorio',
    modulo: 'territorios',
    nota: 'Territorios federados — recorte espacial bbox con PostGIS (Aterrizaje PR 2, issue #21). Auditoría del WP-1.9: la web valida la existencia de nodo contra este directorio; reemplazo futuro, la vista del WP-1.7 (ADR-088 I2).',
  },
  {
    prefijo: '/api/nodos',
    router: nodosRouter,
    plano: 'territorio',
    modulo: 'nodos',
    nota: 'CORE-003 R1 (#83): vocabulario del demo federado — nodos, capas, categorías, features y reportes en lectura pública (fin de los «declarado vacío», R15). VIG-001 (#171, épica #167): GET /:key/subnodos con punto público BAHRA/Georef y estados honestos de asignación.',
  },
  {
    prefijo: '/api/activos',
    router: activosRouter,
    plano: 'territorio',
    modulo: 'activos',
    nota: 'CORE-004 R5b (#87): escritura ciudadana verificada — POST autenticado con seudónimo sin PII, sello en events_raw, moderación PATCH /:id/estado y GET público con recorte bbox sobre PostGIS.',
  },
  {
    prefijo: '/api/comercios',
    router: comerciosRouter,
    plano: 'economia',
    modulo: 'comercios',
    nota: 'MARKET-CAP MK-1 (#243, sub-épica #152): alta ciudadana con moderación (nace «propuesto»), ficha 1:1 comercio_ficha y lectura pública multinodo (facetas + bbox).',
  },
  {
    prefijo: '/api/comercios',
    router: titularesRouter,
    plano: 'economia',
    modulo: 'titulares',
    nota: '5.7, parte A (ADR-095, D-MA-15): reclamar un comercio con los cuatro datos, corregirlos, desistir, y «quién vende» para quien compra. Los datos personales van en comercio_titulares, fuera de los sellos.',
  },
  {
    prefijo: '/api/comercios',
    router: cuentaCobroRouter,
    plano: 'economia',
    modulo: 'cuenta-cobro',
    nota: '5.7, parte B (D-MA-3): dónde le pagan al comercio. Solo el titular, con el código de la aplicación; un cambio se muestra a las 24 horas y se puede frenar. La plataforma no recibe la plata.',
  },
  {
    prefijo: '/api/comercios',
    router: miComercioRouter,
    plano: 'economia',
    modulo: 'mi-comercio',
    nota: '5.8, parte D (D-MA-26): el teléfono del comercio y dejar de ser titular, los dos con el código de la aplicación. El número sale solo por «Datos de quien vende», si el titular lo quiso.',
  },
  {
    prefijo: '/api/comercios',
    router: pasesRouter,
    plano: 'economia',
    modulo: 'pases',
    nota: '5.7, parte E (D-MA-32): pasar un comercio a otra persona. Quien es titular crea un código que vale 7 días y una vez; quien lo recibe manda sus cuatro datos y lo comprueba moderación. Mientras tanto, el comercio no vende.',
  },
  {
    prefijo: '/api',
    router: bloqueosRouter,
    plano: 'economia',
    modulo: 'bloqueos',
    nota: '5.13, parte D (ADR-095, D-MA-32): bloquear a un comercio o a quien le escribió, y apagar los mensajes. No avisa, y cada parte ve solo su lista. Declara /me/bloqueos, /comercios/:id/bloqueos y /comercios/:id/recibe-mensajes.',
  },
  {
    prefijo: '/api',
    router: fotosRouter,
    plano: 'economia',
    modulo: 'fotos',
    nota: '5.9, parte A, y 7.10 (ADR-095, D-MA-33): guardar, mostrar y borrar fotos. La que llega se rearma sin datos adentro y queda suelta 24 horas; cada una sale por acá. Declara /comercios/:id/fotos y /fotos/:id.',
  },
  {
    prefijo: '/api/corredores',
    router: corredoresRouter,
    plano: 'territorio',
    modulo: 'corredores',
    nota: 'NCAP-R4 (#156, épica #152): red MODELADA (grafo relacional), sin geometría en v0.1 (R15; «candidate» = hipótesis de diseño DH 2026-11-04). Lectura pública con fuentes por tramo (ADR-035); sin escritura ciudadana.',
  },
  {
    prefijo: '/api/fichas-valoracion',
    router: fichasValoracionRouter,
    plano: 'territorio',
    modulo: 'fichas-valoracion',
    nota: 'NODO-CAU R4 (#149): testimonio revisable anclado a features de public_space; POST ciudadano con seudónimo, GET público con estado derivado validado|testimonio y moderación (ADR-036).',
  },
  {
    prefijo: '/api/oportunidades',
    router: oportunidadesRouter,
    plano: 'economia',
    modulo: 'oportunidades',
    nota: 'NCAP-R6 (#158, Bloque 9 Banco de Potencialidades): registro con evidencia obligatoria, ciclo por matriz de transiciones sellada; «discarded» nunca se publica.',
  },
  {
    prefijo: '/api/lugares',
    router: lugaresRouter,
    plano: 'territorio',
    modulo: 'lugares',
    nota: 'WP-3.8 (ola 3): la ficha de un lugar público, contar lo que uno sabe y proponer uno que falta. Nada se ve hasta que lo revisa otra persona; ninguna lectura dice quién.',
  },
  {
    prefijo: '/api/patrimonio',
    router: patrimonioRouter,
    plano: 'territorio',
    modulo: 'patrimonio',
    nota: 'VIG-004/NVIG-R6 (#173, épica #167): ficha patrimonial pública (NUNCA el campo sensible, ADR-036) y custodia PATCH moderador|admin con sello patrimonio.custodiado + rollback.',
  },
  {
    prefijo: '/api/pedidos',
    router: pedidosRouter,
    plano: 'decision',
    modulo: 'pedidos',
    nota: 'Pedidos a organismos: plazos, respuestas y silencio visible. Base de la elevación por partes de la Ola 4 (D-PI). En app.ts se montaba sin comentario propio.',
  },
  {
    prefijo: '/api/portafolios',
    router: portafoliosRouter,
    plano: 'conocimiento',
    modulo: 'portafolios',
    nota: 'OBJE-CAMPUS RFC-002/007 (#573/#578, épica #531): evidencia ciudadana que REFERENCIA, jamás copia (DL-7), con sello y lectura pública pseudónima compuertada por k-anonimato ≥5 (ADR-069). Anti-ranking: jamás rúbricas que puntúen personas.',
  },
  {
    prefijo: '/api/pps',
    router: ppsRouter,
    plano: 'conocimiento',
    modulo: 'pps',
    nota: 'OBJE-CAMPUS RFC-009 (#579, épica #531): fichas de práctica profesional supervisada sobre la red de convenios LIC-R9. Alta y transición SOLO admin con sellos pps.* + rollback; institución actor genérico, jamás personas (Ley 25.326). Corpus DLUI = contenido, jamás lógica (ECO-5).',
  },
  {
    prefijo: '/api',
    router: productosRouter,
    plano: 'economia',
    modulo: 'productos',
    nota: 'VIG-005/NVIG-R7 (#174, épica #167): catálogo de productos del territorio por activo; alta ciudadana que nace «propuesto» y moderación PATCH /productos/:id/estado. ADR-036: restricted excluido de toda lectura pública. Montado en /api: el router declara el subprefijo /productos.',
  },
  {
    prefijo: '/api',
    router: ofertasDelTitularRouter,
    plano: 'economia',
    modulo: 'ofertas-del-titular',
    nota: '5.8, parte A (D-MA-1): decir cómo está hoy una oferta, retirarla y volver a publicarla. Solo su titular comprobado. Montado en /api: el router declara /productos.',
  },
  {
    prefijo: '/api',
    router: promocionesRouter,
    plano: 'economia',
    modulo: 'promociones',
    nota: '5.8, parte C (D-MA-2 y D-MA-4): poner y apagar la promoción de una oferta, y el precio tachado que saldría hoy. Solo su titular comprobado. Montado en /api: el router declara /productos.',
  },
  {
    prefijo: '/api',
    router: fuentesRouter,
    plano: 'territorio',
    modulo: 'fuentes',
    nota: 'NODO-CAU R2 (#138/#147, ADR-035): catálogo público de fuentes + ingestas con procedencia completa por conjunto (NC-EV-09); lectura pública SOLO de lo publicado (R15); sellos ingesta.* con rollback. Montado en /api: el router declara /fuentes y /ingestas.',
  },
  {
    prefijo: '/api/reportes',
    router: reportesRouter,
    plano: 'senal',
    modulo: 'reportes',
    nota: 'CORE-005 R2 (#206): alta ciudadana de reportes en «received» con created_by_hash sin PII (Ley 25.326, ADR-027), categoría validada contra el vocabulario real del nodo, idempotencia por hash y sello reporte.recibido con rollback. En pantalla la palabra es «reporte» (D-AR-4); «señal» es el modelo interno.',
  },
  {
    prefijo: '/api/practicas',
    router: practicasRouter,
    plano: 'conocimiento',
    modulo: 'practicas',
    nota: 'LIC-DLUI LIC-R3 (#452, épica #448): POST /acreditar — acto de la DH (admin) que atribuye práctica sobre la cuenta (Opción B, patrón AR1) con referente que valida y no decide (D4). El mandato NUNCA persiste (solo su hash); habilita el canal de relevamiento del practicante (LIC-R2).',
  },
  {
    prefijo: '/api/amenazas',
    router: amenazasRouter,
    plano: 'territorio',
    modulo: 'amenazas',
    nota: 'LIC-DLUI LIC-R4 (#455, épica #448): capas de amenaza sísmica × ingestas publicadas (DL-9, patrón #138/#147). Regla metadatos-antes-de-capa: sin ingesta publicada queda «declarada» con ingesta null (R15: null ≠ 0). Sin escritura, sin PII, sin ranking de riesgo (R5/ADR-036).',
  },
  {
    prefijo: '/api/salud',
    router: saludRouter,
    plano: 'territorio',
    modulo: 'salud',
    nota: 'LIC-DLUI LIC-R6 (LIC-06 #449, épica #448): SOLO agregados oficiales federados vía ingestas (REFES/DEIS); salud individual PROHIBIDA (Ley 25.326). Catálogo con estado honesto sin_fuente_ingestada|en_custodia|publicado y cobertura «X de Y», NUNCA ranking de salud entre nodos (R5/ADR-036).',
  },
  {
    prefijo: '/api/comunicacion',
    router: comunicacionRouter,
    plano: 'senal',
    modulo: 'comunicacion',
    nota: 'LIC-DLUI LIC-R8 (LIC-08 #451, épica #448): DL-13, canon DLUI-569. Sin fuente no hay aviso (DL-13.1); la plataforma traduce, jamás alerta (cita la fuente oficial, R5/ADR-036); caducidad COMPUTADA en lectura, jamás borrado (ADR-038); anti-infodemia; alta curada solo admin con sello + rollback.',
  },
  {
    prefijo: '/api/convenios',
    router: conveniosRouter,
    plano: 'conocimiento',
    modulo: 'convenios',
    nota: 'LIC-DLUI LIC-R9 (LIC-09 #456, épica #448): el convenio es acto institucional — alta SOLO admin (ADR-031) y lectura con cobertura «X de N» honesta (DL-5). Contrapartes genéricas sin PII; estados honestos; UNSJ-fuera (decisión DH). Idempotencia → 409, sello con rollback.',
  },
  {
    prefijo: '/api/curricular',
    router: curricularRouter,
    plano: 'conocimiento',
    modulo: 'curricular',
    nota: 'MVP-1 Atlas Territorial (RFC-020/021, #532, épica #531): ADR-082/083 — catálogo con procedencia por ingesta (NC-EV-09), NO gestión académica: sin inscripción, sin notas, sin persona (Ley 25.326); única fuente v1: corpus DLUI-IT (ECO-5); nace VACÍO (R15); tracks y perfiles como vistas declaradas.',
  },
  {
    prefijo: '/api/atlas',
    router: atlasRouter,
    plano: 'territorio',
    modulo: 'atlas',
    nota: 'MVP-1 (RFC-021, #532): ADR-084 — composición de SOLO-LECTURA de superficies públicas ya acreditadas, estado honesto por bloque, sin nueva escritura territorial y jamás ranking entre nodos (R5/ADR-036). La Ola 3 lo evoluciona (WP-3.1) mientras la web lo use.',
  },
  {
    prefijo: '/api/territorio',
    router: territorioRouter,
    plano: 'territorio',
    modulo: 'territorio',
    nota: 'WP-1.7 y WP-3.1 (ola 3): lectura pública de un lugar en cualquier escalón: su estado, qué hay, qué pasa y quién lo cuida. El estado se calcula al leer y nunca se guarda (I4). Sin escrituras y sin ranking entre lugares (R5/ADR-036).',
  },
  {
    prefijo: '/api/georeport/v2',
    router: georeportRouter,
    plano: 'senal',
    modulo: 'georeport',
    nota: 'WP-3.6 (ola 3, D-AR-11): los reportes públicos de la Capital en el formato abierto Open311 GeoReport v2, para que un organismo los reciba sin usar la plataforma. Solo lectura, sin datos de personas ni reportes de muestra o descartados.',
  },
  {
    prefijo: '/api/mediadores',
    router: mediadoresRouter,
    plano: 'territorio',
    modulo: 'mediadores',
    nota: 'NODO-VIG-3 VIG-011 (#378, épica #377): boca única de reporte territorial del nodo. POST admin: alias comunitario + aval (asamblea|comision_vecinal), sello mediador.registrado con rollback; GET público de vigentes sin PII. Nace VACÍO (R15). Alimenta «quién lo cuida» del expediente.',
  },
  {
    prefijo: '/api/showcase',
    router: showcaseRouter,
    plano: 'territorio',
    modulo: 'showcase',
    nota: 'VIG-007/NVIG-R9 (#193, épica #167): recorrido federado del showcase — lectura pública del estado REAL (exclusiones ADR-036; sin snapshots → kpis 0 honesto, R15). Guion ejecutable: docs/nodes/valle-de-iglesia/VIG-007-DEMO-FINAL.md.',
  },
  {
    prefijo: '/api/contracts',
    router: modeloFederadoRouter,
    plano: 'sistema',
    modulo: 'contracts',
    nota: 'Compuerta Pre-C5 (handoff google→vibe, Refs #109/#114, ADR-034): validación de integridad referencial del schema Prisma REAL antes de habilitar el contrato C5. R4/R15: sin base no hay compuerta abierta.',
  },
  {
    prefijo: '/api/evidencias',
    router: evidenciasRouter,
    plano: 'sistema',
    modulo: 'evidencias',
    nota: 'Registro de evidencias ejecutables (EV-xxx) — unificado bajo /api (riesgo #53).',
  },
  {
    prefijo: '/api/events',
    router: eventsRouter,
    plano: 'sistema',
    modulo: 'events',
    nota: 'Eventos crudos (fuente de verdad, append-only, idempotentes) — unificado bajo /api (riesgo #53). H-01 (auditoría T2, corregido en R3a): la ingesta pública rechaza system.*.',
  },
  {
    prefijo: '/api/sellos',
    router: sellosRouter,
    plano: 'sistema',
    modulo: 'sellos',
    nota: 'ARTEFACTOS-ROLES AR4 (#403, épica #399): libro contable — GET público de events_raw con filtros ?nodo=/?type=, paginación con X-DELocalSoy-Total-Count (patrón #165) y GET /tipos contra docs/MATRIZ_SELLOS.md. Sin PII por construcción; el auditor no muta.',
  },
  {
    prefijo: '/api/conexiones',
    router: conexionesRouter,
    plano: 'social',
    modulo: 'conexiones',
    nota: 'M1-S1 (#487, épica #459): ADR-046 — C12/C13. Sugerencia por reglas transparentes VERSIONADAS (jamás score, R5), aceptación SIEMPRE humana y bilateral en 2 pasos, expiración DERIVADA en lectura (ADR-038). Anti-PII sin eco; sellos social.* con rollback. Nace VACÍA (R15).',
  },
  {
    prefijo: '/api/scoring-social',
    router: scoringSocialRouter,
    plano: 'social',
    modulo: 'scoring-social',
    nota: 'M1-S2 (#486, épica #459): ADR-047 — fórmula PUBLICADA Y VERSIONADA (fuente de verdad en contracts); sin fórmula pública no hay puntaje (R15). Jamás score opaco ni ranking (R5/ADR-036); todo cálculo exige formula_version y gate k≥5 (ADR-069).',
  },
  {
    prefijo: '/api/actores-sociales',
    router: actoresSocialesRouter,
    plano: 'social',
    modulo: 'actores-sociales',
    nota: 'Montado en app.ts sin comentario propio; la historia vive en los PR del módulo.',
  },
  {
    prefijo: '/api/hogares',
    router: hogaresRouter,
    plano: 'social',
    modulo: 'hogares',
    nota: 'Montado en app.ts sin comentario propio; la historia vive en los PR del módulo.',
  },
  {
    prefijo: '/api/referencias-externas',
    router: referenciasExternasRouter,
    plano: 'social',
    modulo: 'referencias-externas',
    nota: 'M0-S3 (#484, épica #459): ADR-043/047/049 — ENLAZAR, jamás copiar (DL-7). Estado_lectura COMPUTADO en lectura (ADR-038); POST con sesión que nace «unverified» (R15), idempotencia sha256 → 409, guard cor_* → 400; orden cronológico anti-ranking (R5).',
  },
  {
    prefijo: '/api/referentes',
    router: referentesRouter,
    plano: 'social',
    modulo: 'referentes',
    nota: 'M0-S2 (#483, épica #459): ADR-044/D4 — validan, no deciden. GET público solo de los ratificados, con orden cronológico anti-ranking; Proponer y ratificar, solo admin y con dos personas (3.9): del acta queda la huella (ADR-031). La cuenta se une con un código. Alias pseudónimo. Alimenta «quién lo cuida».',
  },
  {
    prefijo: '/api/cuidados',
    router: cuidadosRouter,
    plano: 'social',
    modulo: 'cuidados',
    nota: 'M4-S1 (#491, épica #459): ADR-050 (dominio aparte, sin FKs cross-dominio ECO-1) + ADR-051/D11 (perfil funcional SIN diagnóstico; salud PROHIBIDA). POST con sesión (anti-PII sin eco, idempotencia, sello con rollback); GET agregado k-anónimo ≥5 (ADR-069). Nace VACÍA (R15).',
  },
  {
    prefijo: '/api/reciprocidad',
    router: reciprocidadRouter,
    plano: 'social',
    modulo: 'reciprocidad',
    nota: 'M3-S1 (#493, épica #459): ADR-054/055 — banco de tiempo puro; emisión SOLO contra actividad verificada. Ledger INMUTABLE append-only con hash chain (ECO-9); el rechazo NO se oculta (R15). Sellos reciprocidad.* con rollback. Una hora = una hora. Nace VACÍA (R15).',
  },
  {
    prefijo: '/api/comision',
    router: comisionRouter,
    plano: 'social',
    modulo: 'comision',
    nota: 'M3-S5 (#494, épica #459): ADR-057 (extensión D4) — comisión emisora comunitaria con mandato ratificado por la DH: gobernanza EJECUTORA, nunca legisladora (M7). Sin mandato ratificado no hay resolución (409 honesto). Nace VACÍA (R15).',
  },
  {
    prefijo: '/api/capacidades',
    router: capacidadesRouter,
    plano: 'social',
    modulo: 'capacidades',
    nota: 'M5-S1 (#499, épica #459): ADR-058 — perfiles de FORTALEZAS primero (sin limitaciones ni diagnóstico: el contrato .strict() lo rechaza por construcción); ajustes con visibilidad controlada por la persona; CUD opt-in como referencia externa (D3/C15). GET /agregado k≥5 (ADR-069). Nace VACÍA (R15).',
  },
  {
    prefijo: '/api/talleres-transito',
    router: tallerTransitoRouter,
    plano: 'social',
    modulo: 'talleres-transito',
    nota: 'M5-S3 (#500, épica #459): ADR-060 — ciclo en_taller → en_transito → insercion_inclusiva (Ley 26.816). El taller es de organización, JAMÁS persona (ADR-041); plan null = «sin_plan_transito» VISIBLE (R15). Cobertura «X de N» sin k≥5 (recursos, precedente sumideros).',
  },
  {
    prefijo: '/api/destrezas',
    router: destrezasRouter,
    plano: 'social',
    modulo: 'destrezas',
    nota: 'M5-S4 (#501, épica #459): modelo Nazaret (ADR-046/055) — TODA persona puede ser oferente con sesión; reusa el enum CERRADO de fortalezas; costo null = sin costo declarado (R15). PATCH solo el titular; GET /agregado k≥5 (ADR-069). Nace VACÍA (R15).',
  },
  {
    prefijo: '/api/apoyo-laboral',
    router: apoyoLaboralRouter,
    plano: 'social',
    modulo: 'apoyo-laboral',
    nota: 'M5-S2 (#496, épica #459): ADR-059 — el ciclo lo declara y mueve la PROPIA persona con sesión (autodeterminación); matriz CERRADA con con_apoyos_permanentes como FINAL DIGNO; revisiones cada 30 días COMPUTADAS (ADR-038); GET /cobertura k≥5 (ADR-069). Nace VACÍA (R15).',
  },
  {
    prefijo: '/api/mercado',
    router: mercadoRouter,
    plano: 'economia',
    modulo: 'mercado',
    nota: 'Mercado de proximidad (épica #152): vitrina por lugar y ciclos de pedido. La Ola 5 (WP-5.3) hará que el filtro use la clave y la jerarquía de la unidad territorial, no palabras sueltas.',
  },
  {
    prefijo: '/api/voluntariado',
    router: voluntariadoRouter,
    plano: 'social',
    modulo: 'voluntariado',
    nota: 'M6-S1 (#513, épica #459): ADR-070/071 — convocatorias con cupo y lista de espera VISIBLE (demanda insatisfecha como señal, C13/C12); toda acción acredita trabajo_comunitario validado por referente (C14); sin base común versionada no hay participación.',
  },
  {
    prefijo: '/api/indice-acogida',
    router: indiceAcogidaRouter,
    plano: 'social',
    modulo: 'indice-acogida',
    nota: 'C13 Índice de Acogida (reciprocidad ADR-046): lectura del índice sobre las superficies publicadas.',
  },
  {
    prefijo: '/api/visibilizacion',
    router: visibilizacionRouter,
    plano: 'social',
    modulo: 'visibilizacion',
    nota: 'Montado en app.ts sin comentario propio; la historia vive en los PR del módulo.',
  },
  {
    prefijo: '/api/participacion',
    router: participacionRouter,
    plano: 'decision',
    modulo: 'participacion',
    nota: 'Procesos participativos: insumo de «qué se hace» (mapa de rutas §3.1) y de la Ola 4 (D-PI).',
  },
  {
    prefijo: '/api/asistente',
    router: asistenteRouter,
    plano: 'conocimiento',
    modulo: 'asistente',
    nota: 'M8: asistente con cita o abstención; consultas con sesión, solo dentro de la app (#594).',
  },
  {
    prefijo: '/api/asistente',
    router: fuentesAutorizadasRouter,
    plano: 'conocimiento',
    modulo: 'asistente-fuentes-autorizadas',
    nota: 'M8-S2: catálogo RAG (ADR-080) — antes pisaba /api/fuentes; separación ADR-085 (DH 13/12).',
  },
  {
    prefijo: '/api/asistente',
    router: respuestasRouter,
    plano: 'conocimiento',
    modulo: 'asistente-respuestas',
    nota: 'M8-S3: /consultas y /consultas/:id/respuestas (ADR-079).',
  },
  {
    prefijo: '/api',
    router: alertasRouter,
    plano: 'senal',
    modulo: 'alertas',
    nota: 'M8-S4: el router ya declara /alertas… — el doble prefijo dejaba las rutas en /api/alertas/alertas (404). Patrón del arreglo de fuentes (#1000). Montado en /api.',
  },
  {
    prefijo: '/api/lectura-facil',
    router: lecturaFacilRouter,
    plano: 'conocimiento',
    modulo: 'lectura-facil',
    nota: 'Contenido en lectura fácil: accesibilidad de la información.',
  },
  {
    prefijo: '/api/murales',
    router: muralesFotosRouter,
    plano: 'territorio',
    modulo: 'murales-fotos',
    nota: '3.10: subir la foto de un mural o una prueba de que es de uno. Queda suelta hasta que se usa, y a las 24 horas se borra.',
  },
  {
    prefijo: '/api/murales',
    router: muralesRouter,
    plano: 'territorio',
    modulo: 'murales',
    nota: '3.10: murales y arte del lugar. Sin un artista comprobado que diga que sí no hay foto, mensajes ni aportes; la plataforma no toca la plata, muestra un alias comprobado.',
  },
  {
    prefijo: '/api/gestion',
    router: gestionMuralesRouter,
    plano: 'decision',
    modulo: 'gestion-murales',
    nota: '3.10: comprobar que un mural se puede mostrar, que es de quien dice y que su alias está a su nombre. Abrir las pruebas o la cuenta queda anotado en accesos_a_datos.',
  },
  {
    prefijo: '/api/gestion',
    router: gestionAdopcionRouter,
    plano: 'decision',
    modulo: 'gestion-adopcion',
    nota: '9.4 (Ola 9, épica #1117): el panel de adopción. Declara /gestion/adopcion: las cinco medidas del piloto, solo lectura, solo moderación, sin sello y sin datos de personas.',
  },
  {
    prefijo: '/api/gestion',
    router: gestionTextosRouter,
    plano: 'decision',
    modulo: 'gestion-textos',
    nota: '8.4: los textos que pidió revisar quien borró su cuenta. Declara /gestion/textos. No dice de quién son; abrir uno queda anotado en accesos_a_datos.',
  }
];
