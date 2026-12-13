

import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import { randomUUID } from 'node:crypto';
import { levelForStatus, logJson } from './logger.js';
import activosRouter from './routes/activos.js';
import amenazasRouter from './routes/amenazas.js';
import authRouter from './routes/auth.js';
import comerciosRouter from './routes/comercios.js';
import comunicacionRouter from './routes/comunicacion.js';
import conveniosRouter from './routes/convenios.js';
import curricularRouter from './routes/curricular.js';
import atlasRouter from './routes/atlas.js';
import corredoresRouter from './routes/corredores.js';
import evidenciasRouter from './routes/evidencias.js';
import eventsRouter from './routes/events.js';
import fichasValoracionRouter from './routes/fichasValoracion.js';
import fuentesRouter from './routes/fuentes.js';
import fuentesAutorizadasRouter from './routes/fuentesAutorizadas.js';
import respuestasRouter from './routes/respuestas.js';
import alertasRouter from './routes/alertas.js';
import lecturaFacilRouter from './routes/lecturaFacil.js';
import healthRouter from './routes/health.js';
import healthDetailedRouter from './routes/healthDetailed.js';
import mediadoresRouter from './routes/mediadores.js';
import meRouter from './routes/me.js';
import modeloFederadoRouter from './routes/modeloFederado.js';
import nodosRouter from './routes/nodos.js';
import oportunidadesRouter from './routes/oportunidades.js';
import patrimonioRouter from './routes/patrimonio.js';
import pedidosRouter from './routes/pedidos.js';
import portafoliosRouter from './routes/portafolios.js';
import conexionesRouter from './routes/conexiones.js';
import scoringSocialRouter from './routes/scoringSocial.js';
import actoresSocialesRouter from './routes/actoresSociales.js';
import hogaresRouter from './routes/hogares.js';
import referenciasExternasRouter from './routes/referenciasExternas.js';
import referentesRouter from './routes/referentes.js';
import cuidadosRouter from './routes/cuidados.js';
import reciprocidadRouter from './routes/reciprocidad.js';
import comisionRouter from './routes/comision.js';
import capacidadesRouter from './routes/capacidades.js';
import tallerTransitoRouter from './routes/tallerTransito.js';
import destrezasRouter from './routes/destrezas.js';
import apoyoLaboralRouter from './routes/apoyoLaboral.js';
import mercadoRouter from './routes/mercado.js';
import voluntariadoRouter from './routes/voluntariado.js';
import indiceAcogidaRouter from './routes/indiceAcogida.js';
import visibilizacionRouter from './routes/visibilizacion.js';
import participacionRouter from './routes/participacion.js';
import asistenteRouter from './routes/asistente.js';
import practicasRouter from './routes/practicas.js';
import ppsRouter from './routes/pps.js';
import productosRouter from './routes/productos.js';
import reportesRouter from './routes/reportes.js';
import saludRouter from './routes/salud.js';
import sellosRouter from './routes/sellos.js';
import showcaseRouter from './routes/showcase.js';
import territoriosRouter from './routes/territorios.js';

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  // M1 observabilidad (#288, D3 ratificado DH 2026-10-30): request_id por
  // request + logs JSON estructurados. El id vive en res.locals, se expone
  // como header X-Request-Id y el handler de errores lo REUTILIZA — AUD-06
  // generaba otro distinto y perdia la correlacion. Anti-PII (ADR-027/Ley
  // 25.326): solo metodo, path SIN query string, status y duracion.
  app.use((req: Request, res: Response, next: NextFunction) => {
    const requestId = randomUUID().slice(0, 8);
    res.locals.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    const start = process.hrtime.bigint();
    res.on('finish', () => {
      logJson(levelForStatus(res.statusCode), 'http_request', {
        request_id: requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        duration_ms: Number(process.hrtime.bigint() - start) / 1e6,
      });
    });
    next();
  });

  // Identidad por etapas (CORE-004 R3, ADR-031): registro/login/me con JWT
  // HS256 y roles. Fail-closed sin JWT_SECRET. La API key R8 subsiste para
  // operaciones de sistema (guard R8 intocado).
  app.use('/api/auth', authRouter);

  // Dominio «mi cuenta» (ARTEFACTOS-ROLES AR1, #400 — épica #399): atributo
  // de residencia auto-declarado sobre la cuenta (vecino = ATRIBUTO, NO rol
  // — decisión DH 2026-11-06) y lens del visitante (rol solo lectura v0.2).
  // PUT /api/me/residencia: ciudadano|moderador|admin autenticado; solo la
  // clave del subnodo REAL del vocabulario + timestamp — sin domicilio jamás
  // (Ley 25.326 / ADR-027); sello residencia.declarada con rollback (R4/R15).
  app.use('/api/me', meRouter);

  // A1 observabilidad (#290, hoja M1, RUNBOOK seccion 6): salud detallada por
  // componente (db, redis/streams, projection_lag, proceso) — acceso admin
  // (ADR-031): expone internals operativos. El health publico honesto (R5)
  // sigue siendo GET /api/health; este lo complementa, nunca lo reemplaza.
  app.use('/api/health/detailed', healthDetailedRouter);

  // Salud honesta del sistema: mode real|synthetic|degraded, nunca OK silencioso (R5)
  // Aterrizaje PR 1 — issue #20
  app.use('/api/health', healthRouter);

  // Dominio: territorios federados — recorte espacial bbox con PostGIS (Aterrizaje PR 2 — issue #21)
  app.use('/api/territorios', territoriosRouter);

  // Dominio: vocabulario del demo federado (CORE-003 R1, #83) — nodos, capas,
  // categorías, features y reportes en lectura pública. El backend sirve todo
  // lo que el contrato DataSource consume: fin de los "declarado vacío" (R15).
  // NODO-VIG VIG-001 (#171, épica #167): GET /api/nodos/:key/subnodos — jerarquía
  // territorial del Valle de Iglesia (distrito → paraje → subparaje + localidad
  // INDEC), con punto público BAHRA/Georef y estados honestos de asignación.
  app.use('/api/nodos', nodosRouter);

  // Dominio: activos territoriales (CORE-004 R5b, #87) — escritura ciudadana
  // verificada: POST autenticado con pseudónimo sin PII (Ley 25.326), sello
  // en events_raw, moderación PATCH /:id/estado (moderador|admin) y GET
  // público anónimo con recorte espacial bbox sobre PostGIS.
  app.use('/api/activos', activosRouter);

  // MARKET-CAP MK-1 (#243, sub-épica #152): Mercado de Proximidad — alta
  // ciudadana de comercios con moderación (nace 'propuesto'), ficha 1:1
  // comercio_ficha y lectura pública multinodo (facetas + bbox).
  app.use('/api/comercios', comerciosRouter);

  // Dominio: red de corredores v0.1 (NODO-CAPITAL NCAP-R4, #156 — épica
  // #152): corredores como red MODELADA (grafo relacional: corredor →
  // segmentos from/to tipados → hitos/subnodos vinculados), no líneas
  // dibujadas — SIN geometría en v0.1 (R15: la traza exige fuente
  // verificada; status 'candidate' = hipótesis de diseño DH, ratificado
  // 2026-11-04). Lectura pública anónima: GET /api/corredores y
  // GET /api/corredores/:key con hitos/subnodos resueltos, fuentes por
  // tramo (ADR-035) y continuidad revisada ok|ruptura derivada de la
  // cadena de segmentos. Sin escritura ciudadana en v0.1: los corredores
  // son hipótesis de diseño DH, no input ciudadano.
  app.use('/api/corredores', corredoresRouter);

  // Dominio: fichas de valoración comunitaria del espacio público
  // (NODO-CAU R4, #149) — testimonio revisable anclado a features de la capa
  // public_space: POST ciudadano con pseudónimo sin PII y sello
  // ficha_valoracion.propuesta en events_raw, GET público anónimo con estado
  // derivado validado|testimonio y recorte bbox por la geometría del espacio,
  // moderación PATCH /:id/estado (corroborada con corroboracion
  // individual|taller_comunitario | descartada, ADR-036).
  app.use('/api/fichas-valoracion', fichasValoracionRouter);

  // Dominio: oportunidades de desarrollo local (NODO-CAPITAL NCAP-R6, #158 —
  // Bloque 9 Banco de Potencialidades): registro ciudadano autenticado con
  // evidencia obligatoria, ciclo de vida por matriz de transiciones sellada
  // en events_raw, moderación moderador|admin y lectura pública anónima
  // ('discarded' nunca se publica).
  app.use('/api/oportunidades', oportunidadesRouter);

  // Dominio: patrimonio protegido (NODO-VIG VIG-004, NVIG-R6 #173 — épica
  // #167): ficha patrimonial pública (declaratoria + conservación + reglas +
  // punto de acceso — NUNCA el campo sensible, ADR-036) y custodia PATCH
  // moderador|admin con sello patrimonio.custodiado en events_raw + rollback.
  app.use('/api/patrimonio', patrimonioRouter);
  app.use('/api/pedidos', pedidosRouter);

  // Dominio: portafolios (OBJE-CAMPUS RFC-002/007, #573/#578 — épica #531):
  // evidencia ciudadana que REFERENCIA, jamás copia (DL-7), con sello
  // portafolio.evidencia_declarada y lectura pública pseudónima compuertada
  // por k-anonimato ≥5 (ADR-069). Anti-ranking innegociable: jamás rúbricas
  // que puntúen personas — la evaluación es transición de estados, sin score.
  app.use('/api/portafolios', portafoliosRouter);

  // Dominio: producción y turismo (NODO-VIG VIG-005, NVIG-R7 #174 — épica
  // #167): catálogo de productos del territorio por activo (GET público
  // propuesto|aprobado, alta ciudadana autenticada que nace 'propuesto' y
  // moderación moderador|admin en PATCH /api/productos/:id/estado) y operativa
  // del activo (GET /api/operativa/:id — horario, temporada, capacidad,
  // seguridad y habilitación honesta). ADR-036: restricted queda excluido de
  // toda lectura pública, sin excepción ratificada (traza #174).
  // Dominio: PPS (OBJE-CAMPUS RFC-009, #579 — épica #531): fichas de
  // práctica profesional supervisada sobre la red de convenios LIC-R9.
  // Lectura pública honesta con orden DECLARADO anti-ranking; alta y
  // transición SOLO admin con sellos pps.* + rollback (R4/R15). Institución
  // actor genérico, jamás datos personales (Ley 25.326). El corpus DLUI
  // (160+240 h) es CONTENIDO de la ficha, jamás lógica (ECO-5).
  app.use('/api/pps', ppsRouter);

  app.use('/api', productosRouter);

  // Dominio: catálogo de fuentes espaciales + procedencia (NODO-CAU R2,
  // #138/#147 — ADR-035): GET /api/fuentes — catálogo público y anónimo de
  // fuentes (organismo, tipo de acceso, estado honesto de disponibilidad y
  // cautela central); POST /api/ingestas — ingesta curada por admin que
  // declara procedencia completa por conjunto (fuente del catálogo, fechas
  // de acceso/corte, licencia, CRS, precisión, transformaciones — NC-EV-09);
  // PATCH /api/ingestas/:id/estado — pipeline recibido → validado_tecnicamente
  // → validado_territorialmente → publicado (solo admin, decisión DH
  // 2026-10-15); GET /api/ingestas — lectura pública SOLO de lo publicado
  // (R15); sellos ingesta.creada e ingesta.estado_cambiado en events_raw con
  // rollback si fallan.
  app.use('/api', fuentesRouter);

  // Dominio: reportes ciudadanos (CORE-005 R2, #206 — épica CORE-005):
  // alta ciudadana autenticada de reportes territoriales — POST /api/reportes
  // crea el reporte en estado 'received' (ReporteEstadoSchema R1) con
  // created_by_hash = sha256(usuario_id) truncado sin PII (Ley 25.326,
  // ADR-027), categoría validada contra el vocabulario real del nodo
  // (404 nodo inexistente, 400 categoría ajena), anti-PII antes de
  // persistir (ADR-020 cond. 1), idempotencia por hash único y sello
  // reporte.recibido en events_raw con rollback si el sello falla.
  app.use('/api/reportes', reportesRouter);

  // Dominio: práctica territorial (LIC-DLUI LIC-R3, #452 — épica #448):
  // POST /api/practicas/acreditar — acto de la DH (admin, patrón
  // decision_dh): atributo de práctica sobre la cuenta ciudadana (Opción B
  // ratificada: patrón AR1, atributo NO rol) con referente comunitario que
  // valida y no decide (D4). El mandato NUNCA persiste (solo su hash);
  // sello practica.acreditada sin PII con rollback (R4/R15). El sello
  // habilita (DL-7) el canal de relevamiento del practicante en
  // POST /api/reportes (protocolo versionado LIC-R2).
  app.use('/api/practicas', practicasRouter);

  // Dominio: capas de amenaza sísmica (LIC-DLUI LIC-R4, #455 — épica #448):
  // GET /api/amenazas — catálogo público derivado de capas declaradas ×
  // ingestas publicadas (capa_servicio = capas.key, DL-9 — patrón
  // NODO-CAU R2 #138/#147); GET /api/amenazas/cobertura — dashboard honesto
  // «X de N distritos con capa sísmica publicada» + fecha de corte (criterio
  // de cierre #455). Regla metadatos-antes-de-capa: sin ingesta publicada la
  // capa queda 'declarada' con ingesta null (R15: null ≠ 0). Sin escritura,
  // sin PII, sin ranking de riesgo (R5/ADR-036) — la plataforma no es alerta
  // operativa.
  app.use('/api/amenazas', amenazasRouter);

  // Dominio: LIC-DLUI LIC-R6 (LIC-06 #449, épica #448) — salud urbana
  // federada (DL-11): SOLO agregados oficiales (REFES/DEIS) federados VÍA
  // ingestas del pipeline de procedencia (patrón EV-049); la salud
  // individual es dato sensible PROHIBIDO (Ley 25.326) — sin campos de
  // texto libre, superficie PII cero. GET /api/salud — catálogo público
  // anónimo: indicadores declarados × nodos con estado honesto
  // `sin_fuente_ingestada` (valor null, R15: null ≠ 0) | `en_custodia`
  // (NC-EV-09: ingesta no publicada no se lee) | `publicado` (valor +
  // procedencia) y cobertura «X de Y» pares publicados — conteo CON
  // cobertura, NUNCA ranking de salud entre nodos (R5/ADR-036).
  // POST /api/salud/agregados — alta curada por admin (R15 estricta,
  // patrón ingestas): idempotencia por hash, sello `salud.agregado_ingestado`
  // con rollback.
  app.use('/api/salud', saludRouter);

  // Dominio: comunicación pública honesta (LIC-DLUI LIC-R8, LIC-08 #451 —
  // épica #448): DL-13, canon DLUI-569 como ley interna. Sin fuente no hay
  // aviso (DL-13.1); la plataforma traduce, jamás alerta (cita y enlaza la
  // fuente oficial — no sirena, R5/ADR-036); caducidad honesta (el vencido
  // se expone `caducado` COMPUTADO en lectura, jamás borrado — ADR-038);
  // anti-infodemia (certeza verificado|reportado|rumor_descartado); sin PII
  // (Ley 25.326/ADR-027). GET /api/comunicacion/avisos — lectura pública con
  // filtros validados; GET /api/comunicacion/cobertura — «X de N» honesto
  // que nace «0 de N» (DL-5); POST /api/comunicacion/avisos — alta curada
  // solo admin (R15 estricta, patrón salud): idempotencia por hash → 409,
  // sello `comunicacion.aviso_publicado` con rollback.
  app.use('/api/comunicacion', comunicacionRouter);

  // Dominio: cooperación y convenios (LIC-DLUI LIC-R9, LIC-09 #456 — épica
  // #448): DL-14. El convenio es acto institucional: alta SOLO admin
  // (ADR-031) y lectura pública con cobertura «X de N» honesta que nace
  // «0 de N» (DL-5). Contrapartes genéricas sin PII (Ley 25.326/ADR-027);
  // estados honestos — el vacío sin_instrumento_encontrado se declara, no
  // se maquilla (R15, precedente not_found); UNSJ-fuera (decisión DH).
  // Idempotencia por hash → 409, sello convenio.declarado con rollback.
  app.use('/api/convenios', conveniosRouter);

  // Dominio: matriz curricular — MVP-1 «Atlas Territorial» (RFC-020/021,
  // #532, épica OBJE-CAMPUS #531): ADR-082 — catálogo con procedencia por
  // ingesta (NC-EV-09), NO gestión académica: sin inscripción, sin notas,
  // sin persona (Ley 25.326/ADR-027); única fuente autorizada v1: corpus
  // DLUI-IT (ECO-5); nace VACÍO (R15). ADR-083 — trazabilidad bidireccional
  // curso↔competencia; tracks/perfiles/rutas son vistas declaradas, jamás
  // cálculos. GET /api/curricular (matriz pública con cobertura «X de N»,
  // DL-5) + GET /api/curricular/rutas + POST /api/curricular/cursos (solo
  // admin, R15 estricta patrón salud/convenios: ingesta existente con
  // fuente_key coincidente, track existente, anti-PII, idempotencia por
  // hash → 409, sello `curricular.curso_declarado` con rollback).
  app.use('/api/curricular', curricularRouter);

  // Dominio: Atlas Territorial por nodo — MVP-1 (RFC-021, #532, épica
  // OBJE-CAMPUS #531): ADR-084 — composición de SOLO-LECTURA de superficies
  // públicas ya acreditadas (vocabulario CORE-002, KPIs LIC-R1, amenaza
  // sísmica LIC-R4, convenios LIC-R9, matriz curricular MVP-1), con estado
  // honesto por bloque (publicado | sin_fuente_ingestada | en_custodia),
  // sin nueva escritura territorial, sin geometrías de dominios sensibles
  // (patrón Iglesia) y jamás ranking entre nodos (R5/ADR-036).
  app.use('/api/atlas', atlasRouter);

  // Dominio: AMC — registro de mediadores (NODO-VIG-3 VIG-011, #378 — épica
  // #377): boca única de reporte territorial del nodo. POST /api/mediadores
  // (admin): alias comunitario + aval (asamblea | comision_vecinal —
  // comunitario, no gubernamental), sello 'mediador.registrado' con rollback;
  // GET público de vigentes sin PII. Nace VACÍO (R15): la asamblea aún no
  // ratificó mediadores — sin registro no hay canal papel|whatsapp.
  app.use('/api/mediadores', mediadoresRouter);

  // Demo final (NODO-VIG VIG-007, NVIG-R9 #193 — épica #167): recorrido
  // federado del showcase — lectura pública del estado REAL de los tres
  // nodos (counts del dominio con exclusiones ADR-036; sin snapshots →
  // kpis 0 honesto, R15). El guion ejecutable vive en
  // docs/nodes/valle-de-iglesia/VIG-007-DEMO-FINAL.md.
  app.use('/api/showcase', showcaseRouter);

  // Compuerta Pre-C5 (handoff [agent: google] → [agent: vibe], Refs #109/#114,
  // ADR-034): validación de integridad referencial del schema Prisma REAL
  // (11 modelos, 6 aristas @relation, huérfanos contra postgres) antes de
  // habilitar el contrato C5. R4/R15: sin base no hay compuerta abierta.
  app.use('/api/contracts', modeloFederadoRouter);

  // Dominio: registro de evidencias ejecutables (EV-xxx) — unificado bajo /api (riesgo #53)
  app.use('/api/evidencias', evidenciasRouter);

  // Dominio: eventos crudos (fuente de verdad, append-only, idempotentes) — unificado bajo /api (riesgo #53)
  // H-01 (auditoría T2, corregido en R3a): la ingesta pública rechaza system.*.
  app.use('/api/events', eventsRouter);

  // Dominio: libro contable de sellos (ARTEFACTOS-ROLES AR4, #403 — épica
  // #399): GET /api/sellos — lectura pública anónima de events_raw (fuente
  // de verdad append-only, ADR-032) con filtros ?nodo= (payload->nodo_key)
  // y ?type= exacto, paginación limit/offset con total en el header
  // X-DELocalSoy-Total-Count (patrón #165); GET /api/sellos/tipos — conteo
  // por type para la cobertura contra docs/MATRIZ_SELLOS.md. Sin PII por
  // construcción (la compuerta anti-PII vive en la ingesta POST /api/events
  // — Ley 25.326/ADR-027); sin escritura: el auditor no muta.
  app.use('/api/sellos', sellosRouter);
  // Dominio: conexiones — M1-S1 (#487, épica #459): ADR-046 — C12 Bloque 9
  // + C13 Índice de Acogida (reciprocidad). Sugerencia por reglas
  // transparentes VERSIONADAS (jamás score — R5/ADR-036), aceptación SIEMPRE
  // humana y bilateral en 2 pasos (propuesta → aceptada), expiración
  // DERIVADA en lectura (propuesta sin aceptar >30 días se expone
  // 'expirada', jamás se borra — ADR-038). Persona sobre algoritmo: el
  // matching jamás automatiza la decisión. Anti-PII sin eco (Ley 25.326/
  // ADR-027); sellos social.conexion_propuesta / social.conexion_aceptada
  // SIN PII con rollback (R4/R15). La tabla NACE VACÍA (R15).
  app.use('/api/conexiones', conexionesRouter);

  // Dominio: scoring social — M1-S2 (#486, épica #459): ADR-047 — fórmula
  // PUBLICADA Y VERSIONADA (la fuente de verdad vive en contracts): sin
  // fórmula pública no hay puntaje (R15). GET /api/scoring-social/formula
  // es la publicación única y anónima del Índice de Acogida v1 (C13,
  // reciprocidad ADR-046): pesos explícitos que suman 1.0, reglas duras,
  // jamás score opaco ni ranking entre actores (R5/ADR-036). Todo cálculo
  // que la consuma DEBE exigir formula_version y gate k≥5 (ADR-069).
  app.use('/api/scoring-social', scoringSocialRouter);

  app.use('/api/actores-sociales', actoresSocialesRouter);
  app.use('/api/hogares', hogaresRouter);

  // Dominio: padrón de referentes territoriales — M0-S2 (#483, épica #459):
  // ADR-044/D4 — validan, no deciden. GET público con estados honestos
  // (propuesto | ratificado) y orden cronológico anti-ranking (R5/ADR-036);
  // POST curaduría SOLO admin (nace 'propuesto', R15) y POST /:id/ratificar
  // acto institucional de la DH (patrón ADR-031: el mandato jamás se
  // persiste, solo su hash; sello referente.ratificado SIN PII con
  // rollback R4/R15). Alias pseudónimo anti-PII (Ley 25.326/ADR-027).
  // Dominio: referencias externas federadas — M0-S3 (#484, épica #459):
  // ADR-043/047/049 — ENLAZAR, jamás copiar (DL-7): cada fila apunta a la
  // fuente externa (INAES, RUPEPYS, catálogo Dirección de Economía Social
  // SJ, IGN) sin duplicar su contenido. GET público honesto con
  // estado_lectura COMPUTADO en lectura (unverified | stale | verificada —
  // ADR-038: el desactualizado se expone, jamás se borra); POST con sesión
  // (cualquier rol autenticado — la escritura jamás es anónima) que nace
  // 'unverified' (R15), idempotencia sha256 → 409, anti-PII sin eco
  // (Ley 25.326/ADR-027) y sello social.referencia_enlazada con rollback
  // (R4/R15). Guard cor_* → 400: los corredores viven en su dominio —
  // jamás se duplican aquí (ADR-047/049). Orden cronológico anti-ranking
  // (R5/ADR-036).
  app.use('/api/referencias-externas', referenciasExternasRouter);

  app.use('/api/referentes', referentesRouter);

  // Dominio: cuidados — M4-S1 (#491, épica #459): ADR-050/D10 (dominio aparte,
  // sin FKs cross-dominio ECO-1, NO toca el enum sellado de Bloque 9) +
  // ADR-051/D11 (perfil funcional SIN diagnóstico: enum cerrado de 10 categorías
  // de apoyo; salud = dato sensible PROHIBIDO en todo el dominio — Ley 25.326).
  // POST /api/cuidados/perfil con sesión (anti-PII sin eco, idempotencia sha256
  // → 409, sello social.perfil_cuidados_declarado SIN PII con rollback R4/R15);
  // GET /api/cuidados/perfil/agregado público k-anónimo por categoría (gate ≥5
  // ADR-069 — debajo, insuficiente_datos; null ≠ 0 R15). El perfil individual
  // JAMÁS se lista. La tabla NACE VACÍA (R15).
  app.use('/api/cuidados', cuidadosRouter);

  // Dominio: reciprocidad — M3-S1 (#493, épica #459): ADR-054 (fase 1 banco de
  // tiempo puro; mutual_credit=false, fase 2 congelada) + ADR-055 (emisión
  // SOLO contra actividad verificada: enum cerrado con evidencia obligatoria
  // a nivel contrato; hoy cuidado_vinculo activo con revisión a 30 días
  // vigente). Ledger INMUTABLE append-only con hash chain (ECO-9); el
  // rechazo NO se oculta: fila con motivo visible (R15). POST
  // /api/reciprocidad/acreditaciones con sesión (anti-PII sin eco,
  // idempotencia sha256 → 409, sellos reciprocidad.acreditacion_registrada /
  // reciprocidad.acreditacion_rechazada SIN PII con rollback R4/R15); GET
  // /acreditaciones/mias (solo el titular) + GET /ledger/verificacion
  // público (integridad del eslabonado sin filas de personas). Una hora =
  // una hora. La tabla NACE VACÍA (R15).
  app.use('/api/reciprocidad', reciprocidadRouter);

  // Dominio: comision_emisora — M3-S5 (#494, épica #459): ADR-057 (extensión
  // D4) — comisión emisora comunitaria por nodo con mandato ratificado por
  // la DH: gobernanza EJECUTORA, nunca legisladora paralela (M7).
  // Resoluciones numeradas y selladas sin PII; los saldos individuales
  // JAMÁS se tocan desde aquí. El mandato nace pendiente_ratificacion (la
  // firma real es acto de la DH, ADR-031/044); sin mandato ratificado no
  // hay resolución (409 honesto). Sellos comision.* SIN PII con rollback
  // (R4/R15). La tabla NACE VACÍA (R15).
  app.use('/api/comision', comisionRouter);

  // Dominio: capacidades — M5-S1 (#499, épica #459): ADR-058 — perfiles de
  // FORTALEZAS primero (patrón Ayho/ONCE): sin campo de limitaciones ni
  // diagnóstico (el contrato .strict() los rechaza por construcción, Ley
  // 25.326); ajustes preferidos con visibilidad controlada por la persona
  // (NUNCA default público) y CUD solo como referencia externa opt-in
  // (federación D3/C15: se enlaza referencias_externas, jamás se copia el
  // documento; funciona con o sin CUD). POST /perfil con sesión (un perfil
  // por persona, anti-PII sin eco, sello capacidades.perfil_declarado con
  // rollback R4/R15), GET /perfil/mi (solo el titular), PATCH /perfil
  // (fortalezas/ajustes/visibilidad/estado, sello perfil_actualizado),
  // POST /perfil/cud-enlace (solo referencias propias, sello cud_enlazado) y
  // GET /agregado público k≥5 ADR-069 por fortaleza (insuficiente_datos,
  // null ≠ 0 — insumo C13 del Índice de Acogida). La tabla NACE VACÍA (R15).
  app.use('/api/capacidades', capacidadesRouter);

  // Dominio: taller_transito — M5-S3 (#500, épica #459): ADR-060 — ciclo
  // en_taller → en_transito → insercion_inclusiva (Ley 26.816, Res. 213/2026).
  // El taller es de una organización/institución/cooperativa (JAMÁS persona,
  // ADR-041); el plan de tránsito null es el estado honesto
  // 'sin_plan_transito' VISIBLE (R15); la crítica CRPD es regla de diseño,
  // NO exclusión. POST /talleres con sesión (anti-PII sin eco, sello
  // taller_transito.alta con rollback R4/R15), PATCH /:id/plan (solo quien
  // publicó, sello plan_declarado), POST /:id/estado (matriz cerrada, 409
  // honesto, sello estado), GET /talleres y GET /talleres/cobertura públicos
  // sin PII («X de N» honesta, k≥5 no aplica: recursos, precedente sumideros).
  // Federación C15 (ENLAZAR jamás copiar, DL-7). La tabla NACE VACÍA (R15).
  app.use('/api/talleres-transito', tallerTransitoRouter);

  // Dominio: destrezas_intercambio — M5-S4 (#501, épica #459): modelo Nazaret
  // (ADR-046/055) — TODA persona puede ser oferente con sesión (a diferencia
  // de las ofertas M4, de organizaciones — ADR-041); la destreza reusa el
  // enum CERRADO de fortalezas de M5-S1; costo_horas null = sin costo
  // declarado (R15) y la liquidación en horas entra por el ledger M3 cuando
  // ADR-055 gane el motivo (nota C14 honesta — no se inventa la emisión
  // aquí). POST /api/destrezas (anti-PII sin eco, idempotencia → 409, sello
  // destrezas.oferta_declarada con rollback R4/R15), GET público sin PII
  // (jamás titular_hash; solo activa; cronológico anti-ranking), PATCH
  // /:id/estado SOLO el titular (403, sello oferta_estado) y GET /agregado
  // k≥5 ADR-069 (agregado sobre PERSONAS, insuficiente_datos, insumo C13).
  // La tabla NACE VACÍA (R15).
  app.use('/api/destrezas', destrezasRouter);

  // Dominio: apoyo_laboral — M5-S2 (#496, épica #459): empleo con apoyo
  // (patrón Ayho/ONCE, ADR-059) — el ciclo lo declara y mueve la PROPIA
  // persona con sesión (autodeterminación); matriz CERRADA ofrecida →
  // en_prueba → acompañada → consolidada, con con_apoyos_permanentes como
  // FINAL DIGNO desde acompañada (el apoyo se sostiene, no se retira — R15).
  // El preparador laboral (extensión referentes R9/D4) se autodeclara
  // acompañante con sesión: acompaña y valida revisiones, NUNCA decide el
  // estado. Revisiones cada 30 días (espejo M4): la vencida se COMPUTA en
  // lectura y se expone (ADR-038). NO hay lectura individual ni catálogo
  // público de inserciones (Ley 25.326/ECO-1); GET /cobertura k≥5 ADR-069
  // («X de N» honesta, DL-5; insumo C13). Sellos apoyo_laboral.* SIN PII con
  // rollback (R4/R15). La tabla NACE VACÍA (R15).
  app.use('/api/apoyo-laboral', apoyoLaboralRouter);
  app.use('/api/mercado', mercadoRouter);

  // M6-S1 #513 (épica #459): voluntariado unificado al ledger M3 (ADR-070/071) —
  // convocatorias con cupo y lista de espera VISIBLE (demanda insatisfecha como
  // señal, C13/C12); toda acción acredita trabajo_comunitario validado por
  // referente (C14); sin base común versionada no hay participación (ADR-071).
  app.use('/api/voluntariado', voluntariadoRouter);
app.use('/api/indice-acogida', indiceAcogidaRouter);
app.use('/api/visibilizacion', visibilizacionRouter);
app.use('/api/participacion', participacionRouter);
app.use('/api/asistente', asistenteRouter);
app.use('/api/asistente', fuentesAutorizadasRouter); // M8-S2: catálogo RAG (ADR-080) — antes pisaba /api/fuentes; separación ADR-085 (DH 13/12)
app.use('/api/asistente', respuestasRouter); // M8-S3: /consultas y /consultas/:id/respuestas (ADR-079)
app.use('/api', alertasRouter); // M8-S4: el router ya declara /alertas… — el doble prefijo dejaba las rutas en /api/alertas/alertas (404). Patrón del arreglo de fuentes (#1000).
app.use('/api/lectura-facil', lecturaFacilRouter);

  // Riesgo #57 (ADR-028): la ruta legada /health fue retirada — sin consumidores
  // legítimos tras #53/#61. Único health: /api/health (honesto, R5).
  // Verificación ejecutable en health.test.ts: GET /health → 404.

  // FIX (barrido OpenAPI R5, CI #1008): Express 4 NO captura promesas
  // rechazadas de handlers async — un handler con `catch (error) { throw
  // error; }` (convención de toda la era Plataforma Social) dejaba el
  // request COLGADO sin respuesta ante cualquier fallo interno (defecto
  // real expuesto por el barrido de contrato: 22 paths sin respuesta en
  // 5s, confirmado en serie). Envolver cada handler async de los routers
  // montados para desviar el rechazo a next() → error handler central
  // (500 con request_id, AUD-06). R4: jamás un request sin respuesta.
  const envolverPaso = (paso: any): void => {
    const original = paso.handle;
    if (typeof original !== 'function' || original.length >= 4 || paso.__asyncSeguro) return;
    const envuelto = function (this: unknown, ...args: any[]) {
      const next = args[args.length - 1];
      try {
        const resultado = original.apply(this, args);
        if (resultado && typeof (resultado as Promise<unknown>).catch === 'function') {
          (resultado as Promise<unknown>).catch((e: unknown) => next(e));
        }
        return resultado;
      } catch (e) {
        next(e);
      }
    };
    (envuelto as any).__asyncSeguro = true;
    paso.handle = envuelto;
  };
  const envolverRouters = (stack: any[]): void => {
    for (const capa of stack ?? []) {
      if (capa.route) {
        for (const paso of capa.route.stack ?? []) envolverPaso(paso);
      } else if (capa.handle && typeof capa.handle.use === 'function') {
        envolverRouters(capa.handle.stack); // sub-router montado con app.use
      }
    }
  };
  const raiz = (app as any)._router;
  if (raiz?.stack) envolverRouters(raiz.stack);

  // Manejo de errores centralizado
  // AUD-06 (#100): los mensajes internos (Prisma/driver) nunca salen al
  // cliente — quedan server-side con un request_id correlacionable.
  // M1 (#288, D3): reutiliza el request_id del middleware (mismo id en el
  // log de error y en la respuesta) — corrige la correlacion rota de AUD-06.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const requestId = (res.locals?.requestId as string | undefined) ?? randomUUID().slice(0, 8);
    logJson('error', 'http_error', {
      request_id: requestId,
      error_message: err.message,
    });
    res.status(500).json({ error: 'error interno', request_id: requestId });
  });

  return app;
}


