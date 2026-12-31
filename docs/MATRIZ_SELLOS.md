# Matriz de sellos — sello → efecto

Propósito (mejora C5 de la hoja de mantenimiento): hacer explícito el contrato de qué sello emite cada dominio y qué consumidor lo procesa. Estado v0.2 (revisión M0 2026-11-06: estados post-cascada + sellos de las cascadas NODO-CAPITAL y NODO-VIG-3; las filas tardías marcan deuda de la regla 5 saldada). La validación automática contra el código está implementada: apps/api/src/matriz-sellos.test.ts (C5, #412) verifica en CI que el doc, el espejo del cliente web y los sellos emitidos por la API no diverguen — la regla 5 con diente.

## Consumidores

| Consumer group | Efecto |
| --- | --- |
| `core004-worker` | Proyección exactly-once de cada evento en `event_projections`. |
| `vig003-kpi` | Recompute idempotente de KPIs del nodo (parsea `nodo_key` del payload del sello — deuda ADR-030). |
| `vig006-rag-index` | Recompute idempotente del índice RAG (subnodos + activos aprobados no `restricted` + fichas + KPIs; nunca sensible/PII, ADR-036). |

## Matriz

| Sello | Dominio | Origen acreditado | Estado |
| --- | --- | --- | --- |
| `subnodo.creado` | subnodos | VIG-001 (#175), Fase C (#198) | main |
| `activo.propuesto` | activos | CORE-004 R6 (#204, EV-035) | main |
| `activo.ingestado` | activos (seed VIG-002) | #179 | main |
| `activo.estado_cambiado` | activos (PATCH moderación) | CORE-004 R5b (#111, EV-034) | main — fila tardía (deuda regla 5 saldada por C5 #412) |
| `patrimonio.ingestado` | patrimonio (seed VIG-004) | #186 | main |
| `patrimonio.custodiado` | patrimonio (PATCH custodia) | #186 | main |
| `patrimonio.observado` | patrimonio_observaciones | VIG-009 (#253 → #301, EV-072) | main |
| `patrimonio.testimonio_revisado` | patrimonio_observaciones (3.7) | EV-343 | main |
| `lugar.contado` | lugar_aportes (3.8) | EV-346 | main |
| `lugar.aporte_revisado` | lugar_aportes (3.8) | EV-346 | main |
| `operativa.ingestado` | activos_operativa (seed VIG-005) | #189 | main |
| `producto.propuesto` | productos | #189 | main |
| `producto.estado_cambiado` | productos | #189 | main |
| `producto.atributos_editados` | productos (MK-3b, PATCH de oferta) | #426 (EV-095) | main |
| `oportunidad.propuesta` | oportunidades (Bloque 9) | #160 (EV-039) | main |
| `oportunidad.estado_cambiado` | oportunidades | #160 | main |
| `oportunidad.conexion_creada` | oportunidades (vínculos actores) | NCAP-R6-ext (#165) | main — fila tardía (deuda regla 5 saldada por C5 #412) |
| `oportunidad.evidencia_validada` | oportunidades (gate de evidencia) | NCAP-R6-ext (#165, ADR-035) | main — fila tardía (deuda regla 5 saldada por C5 #412) |
| `oportunidad.scoring_declarado` | oportunidades (niveles cualitativos) | NCAP-R6-ext (#165, ADR-035) | main — fila tardía (deuda regla 5 saldada por C5 #412) |
| `ficha_valoracion.propuesta` | fichas_valoracion | #196 (EV-038) | main |
| `ficha_valoracion.estado_cambiado` | fichas_valoracion | #196 (EV-038) | main — fila tardía (deuda regla 5 saldada en esta revisión) |
| `reporte.recibido` | reportes | CORE-005 R2 (#209, EV-052) | main |
| `reporte.corroborado` | reportes | CORE-005 R4 (#219, EV-055) | main — fila tardía (deuda regla 5 saldada en esta revisión) |
| `reporte.confirmado` | confirmaciones (POST de quien pasó por el lugar) | WP-3.4a | main |
| `reporte.estado_cambiado` | reportes | CORE-005 R3 (#211, EV-053) | main |
| `fuente.registrada` | fuentes (seed) | #200 (EV-049) | main |
| `ingesta.creada` | ingestas | #200 | main |
| `ingesta.estado_cambiado` | ingestas | #200 | main |
| `comercio.ingestado` | comercios (MK-1) | #248 → #300 (EV-070) | main |
| `comercio.estado_cambiado` | comercios | #248 → #300 | main |
| `comercio.titularidad_reclamada` | comercios | #248 → #300 | main |
| `comercio.titularidad_verificada` | comercios | #248 → #300 | main |
| `comercio.titularidad_rechazada` | comercios (M-A) | #1037 | main |
| `comercio.atributos_editados` | comercios | #248 → #300 | main |
| `comercio.habilitacion_actualizada` | comercios (MK-2) | #254 → #302 (EV-073) | main |
| `comercio.titularidad_desistida` | comercios (MK-2) | #254 → #302 | main |
| `comercio.titular_cambiado` | comercios (5.7) | EV-326 | main |
| `comercio.titular_datos` | comercios (5.7) | EV-326 | main |
| `comercio.cuenta_cobro` | comercios (5.7) | EV-330 | main |
| `comercio.pase` | comercios (5.7) | EV-335 | main |
| `producto.frenado` | productos (5.13) | EV-337 | main |
| `system.cuenta` | cuenta (8.4) | EV-338 | main |
| `contenido.avisado` | mercado (5.13) | EV-339 | main |
| `contenido.segunda_revision` | mercado (5.13) | EV-342 | main |
| `comercio.freno` | comercios (5.13) | EV-345 | main |
| `mercado.freno_lugar` | mercado (5.13) | EV-347 | main |
| `mercado.bloqueo` | mercado (5.13) | EV-349 | main |
| `capa.registrada` | capas (seed de vocabulario) | NCAP-R1 #369 (EV-079) · VIG-010 #383 (EV-083) | main |
| `corredor.creado` | corredores | NCAP-R4 #365 (EV-077) | main |
| `mediador.registrado` | mediadores (AMC) | VIG-011 #385 (EV-084) | main |
| `pedido.presentado` | pedidos | VIG-012 #387 (EV-085) | main |
| `pedido.respondido` | pedidos | VIG-012 #387 (EV-085) | main |
| `cluster.creado` | features (clusters AMC) | VIG-011 #378 (EV-084) | main — fila tardía (deuda regla 5 saldada por ARTEFACTOS-ROLES AR4 #403) |
| `residencia.declarada` | usuarios (AR1) | ARTEFACTOS-ROLES #400 (épica #399) | main |
| `visitante.registrado` | usuarios (AR1) | ARTEFACTOS-ROLES #400 (épica #399) | main |
| `comercio.relay_recibido` | comercios (MK-4 relay) | #427 (EV-098) | main |
| `practica.acreditada` | usuarios (AR5 / LIC-03) | LIC-DLUI LIC-R3 (#452, épica #448) | main |
| `patrimonio.consentido` | patrimonio_consentimientos | LIC-DLUI LIC-R7 (#450, épica #448 — DL-12) | main |
| `salud.agregado_ingestado` | salud_agregados | LIC-DLUI LIC-R6 (#449, épica #448 — DL-11) | main |
| `comunicacion.aviso_publicado` | avisos | LIC-DLUI LIC-R8 (#451, épica #448 — DL-13) | main |
| `convenio.declarado` | convenios | LIC-DLUI LIC-R9 (#456, épica #448 — DL-14) | main |
| `curricular.curso_declarado` | courses | MVP-1 «Atlas Territorial» S1/S2 (#532, épica #531 — RFC-020/021, ADR-082) | main |
| `portafolio.evidencia_declarada` | portafolio_evidencias | OBJE-CAMPUS RFC-002/007 (#573/#578, épica #531 — DL-7/ADR-069) | main |
| `pps.proyecto_declarado` | proyectos_pps | OBJE-CAMPUS RFC-009 (#579, épica #531 — lado estudiante sobre convenios LIC-R9) | main |
| `pps.estado_cambiado` | proyectos_pps | OBJE-CAMPUS RFC-009 (#579, épica #531 — matriz de transiciones declarada) | main |
| `convenio.referencia_enlazada` | convenio_referencias | OBJE-CAMPUS RFC-034 (#601, épica #531 — enlaces D3 enlazar-jamás-copiar) | main |
| `social.actor_declarado` | actores_sociales | M0-S1 (#482, épica #459 Plataforma Social León XIV — ADR-041) | main |
| `social.hogar_declarado` | hogares | M0-S1 (#482, épica #459 Plataforma Social León XIV — ADR-042) | main |
| `referente.ratificado` | referentes | M0-S2 (#483, épica #459 Plataforma Social León XIV — ADR-044) | main |
| `referente.no_ratificado` | referentes (3.9) | EV-348 | main |
| `referente.cuenta` | referentes (3.9) | EV-348 | main |
| `social.actor_confirmado` | referente_respuestas (3.9) | EV-348 | main |
| `social.referencia_enlazada` | referencias_externas | M0-S3 (#484, épica #459 Plataforma Social León XIV — ADR-043) | main |
| `social.conexion_propuesta` | conexiones | M1-S1 (#487, épica #459 Plataforma Social León XIV — ADR-046) | main |
| `social.conexion_aceptada` | conexiones | M1-S1 (#487, épica #459 Plataforma Social León XIV — ADR-046) | main |
| `social.perfil_cuidados_declarado` | cuidado_perfiles | M4-S1 (#491, épica #459 Plataforma Social León XIV — ADR-050/051) | main |
| `social.cuidado_oferta_publicada` | cuidado_ofertas | M4-S2 (#489, épica #459 Plataforma Social León XIV — ADR-052/D12) | main |
| `social.cuidado_oferta_estado` | cuidado_ofertas | M4-S2 (#489, épica #459 Plataforma Social León XIV — ADR-052/D12) | main |
| `social.cuidado_demanda_declarada` | cuidado_demandas | M4-S3 (#490, épica #459 Plataforma Social León XIV — ADR-051/CDPD art.12) | main |
| `social.vinculo_propuesto` | cuidado_vinculos | M4-S4 (#488, épica #459 Plataforma Social León XIV — ADR-053) | main |
| `social.vinculo_aceptado` | cuidado_vinculos | M4-S4 (#488, épica #459 Plataforma Social León XIV — ADR-053) | main |
| `social.vinculo_evaluado` | cuidado_vinculos | M4-S4 (#488, épica #459 Plataforma Social León XIV — ADR-053) | main |
| `reciprocidad.acreditacion_registrada` | tiempo_acreditaciones | M3-S1 (#493, épica #459 Plataforma Social León XIV — ADR-054/055) | main |
| `reciprocidad.acreditacion_rechazada` | tiempo_acreditaciones | M3-S1 (#493, épica #459 Plataforma Social León XIV — ADR-054/055) | main |
| `reciprocidad.gasto_propuesto` | tiempo_gastos | M3-S2 (#498, épica #459 Plataforma Social León XIV — ADR-056) | main |
| `reciprocidad.gasto_aceptado` | tiempo_gastos | M3-S2 (#498, épica #459 Plataforma Social León XIV — ADR-056) | main |
| `reciprocidad.gasto_rechazado` | tiempo_gastos | M3-S2 (#498, épica #459 Plataforma Social León XIV — ADR-056) | main |
| `reciprocidad.sumidero_publicado` | tiempo_sumideros | M3-S4 (#495, épica #459 Plataforma Social León XIV — ADR-054/C13) | main |
| `reciprocidad.sumidero_estado` | tiempo_sumideros | M3-S4 (#495, épica #459 Plataforma Social León XIV — ADR-054/C13) | main |
| `comision.mandato_registrado` | comision_emisoras | M3-S5 (#494, épica #459 Plataforma Social León XIV — ADR-057) | main |
| `comision.mandato_ratificado` | comision_emisoras | M3-S5 (#494, épica #459 Plataforma Social León XIV — ADR-057) | main |
| `comision.resolucion_registrada` | comision_emisoras | M3-S5 (#494, épica #459 Plataforma Social León XIV — ADR-057) | main |
| `comision.resolucion_derogada` | comision_emisoras | M3-S5 (#494, épica #459 Plataforma Social León XIV — ADR-057) | main |
| `capacidades.perfil_declarado` | capacidad_perfiles | M5-S1 (#499, épica #459 Plataforma Social León XIV — ADR-058) | main |
| `capacidades.perfil_actualizado` | capacidad_perfiles | M5-S1 (#499, épica #459 Plataforma Social León XIV — ADR-058) | main |
| `capacidades.cud_enlazado` | capacidad_perfiles | M5-S1 (#499, épica #459 Plataforma Social León XIV — ADR-058/C15) | main |
| `taller_transito.alta` | taller_transitos | M5-S3 (#500, épica #459 Plataforma Social León XIV — ADR-060) | main |
| `taller_transito.plan_declarado` | taller_transitos | M5-S3 (#500, épica #459 Plataforma Social León XIV — ADR-060) | main |
| `taller_transito.estado` | taller_transitos | M5-S3 (#500, épica #459 Plataforma Social León XIV — ADR-060) | main |
| `destrezas.oferta_declarada` | destrezas_intercambio | M5-S4 (#501, épica #459 Plataforma Social León XIV — ADR-046/055) | main |
| `destrezas.oferta_estado` | destrezas_intercambio | M5-S4 (#501, épica #459 Plataforma Social León XIV — ADR-046/055) | main |
| `apoyo_laboral.ofrecida` | apoyo_laborales | M5-S2 (#496, épica #459 Plataforma Social León XIV — ADR-059) | main |
| `apoyo_laboral.estado` | apoyo_laborales | M5-S2 (#496, épica #459 Plataforma Social León XIV — ADR-059) | main |
| `apoyo_laboral.preparador` | apoyo_laborales | M5-S2 (#496, épica #459 Plataforma Social León XIV — ADR-059) | main |
| `apoyo_laboral.revision` | apoyo_laborales | M5-S2 (#496, épica #459 Plataforma Social León XIV — ADR-059) | main |

| `mercado.ciclo_declarado` | ciclos_pedidos | M2-S1 (#503, épica #459 Plataforma Social León XIV — ADR-062) | main |
| `mercado.ciclo_estado` | ciclos_pedidos | M2-S1 (#503, épica #459 Plataforma Social León XIV — ADR-062) | main |
| `mercado.pedido_declarado` | mercado_pedidos | M2-S2 (#504, épica #459 Plataforma Social León XIV — ADR-062/064) | main |
| `mercado.pedido_estado` | mercado_pedidos | M2-S2 (#504, épica #459 Plataforma Social León XIV — ADR-062/064) | main |
| `mercado.ancla_publicada` | mercado_anclas | M2-S3 (#505, épica #459 Plataforma Social León XIV — ADR-063) | main |
| `mercado.ancla_respuesta` | mercado_anclas_respuestas | M2-S3 (#505, épica #459 Plataforma Social León XIV — ADR-063) | main |
| `mercado.ancla_estado` | mercado_anclas | M2-S3 (#505, épica #459 Plataforma Social León XIV — ADR-063) | main |
| `mercado.sello_ess_solicitado` | sellos_ess | M2-S5 (#507, épica #459 Plataforma Social León XIV — ADR-065) | main |
| `mercado.sello_ess_estado` | sellos_ess | M2-S5 (#507, épica #459 Plataforma Social León XIV — ADR-065) | main |
| `voluntariado.convocatoria_publicada` | voluntariado_convocatorias | M6-S1 (#513, épica #459 Plataforma Social León XIV — ADR-070/071) | main |
| `voluntariado.postulacion_recibida` | voluntariado_postulaciones | M6-S1 (#513, épica #459 Plataforma Social León XIV — ADR-070/071) | main |
| `voluntariado.postulacion_estado` | voluntariado_postulaciones | M6-S1 (#513, épica #459 Plataforma Social León XIV — ADR-070/071) | main |
| `voluntariado.trabajo_acreditado` | voluntariado_postulaciones | M6-S1 (#513, épica #459 Plataforma Social León XIV — ADR-070/071) | main |
| `voluntariado.abc_aceptado` | voluntariado_aceptaciones_abc | M6-S2 (#514, épica #459 Plataforma Social León XIV — ADR-071) | main |
| `voluntariado.sosten_revision` | voluntariado_revisiones_sosten | M6-S3 (#515, épica #459 Plataforma Social León XIV — ADR-072) | main |
| `voluntariado.participacion_activa` | voluntariado_participaciones | M6-S4 (#516, épica #459 Plataforma Social León XIV — ADR-046/071) | main |
| `voluntariado.participacion_evaluada` | voluntariado_participaciones | M6-S4 (#516, épica #459 Plataforma Social León XIV — ADR-046/071) | main |
| `voluntariado.fondo_donacion` | voluntariado_fondo_movimientos | M6-S5 (#517, épica #459 Plataforma Social León XIV — ADR-073) | main |
| `voluntariado.fondo_asignacion` | voluntariado_fondo_movimientos | M6-S5 (#517, épica #459 Plataforma Social León XIV — ADR-073) | main |
| `indice_acogida.version_registrada` | indice_acogida_versiones | M9-S1 (#508, épica #459 Plataforma Social León XIV — ADR-053/066) | main |
| `visibilizacion.informe_publicado` | informes_visibilizacion | M9-S2 (#509, épica #459 Plataforma Social León XIV — ADR-067) | main |
| `asamblea.sesion_abierta` | asamblea_metrica_sesiones | M9-S3 (#510, épica #459 Plataforma Social León XIV — ADR-068) | main |
| `asamblea.sesion_estado` | asamblea_metrica_sesiones | M9-S3 (#510, épica #459 Plataforma Social León XIV — ADR-068) | main |
| `participacion.proceso_abierto` | procesos_participacion / participacion_afirmaciones / participacion_votos | M7-S1 (#518, épica #459 Plataforma Social León XIV — ADR-074/076) | main |
| `participacion.afirmacion_agregada` | procesos_participacion / participacion_afirmaciones / participacion_votos | M7-S1 (#518, épica #459 Plataforma Social León XIV — ADR-074/076) | main |
| `participacion.voto_emitido` | procesos_participacion / participacion_afirmaciones / participacion_votos | M7-S1 (#518, épica #459 Plataforma Social León XIV — ADR-074/076) | main |
| `participacion.proceso_estado` | procesos_participacion / participacion_afirmaciones / participacion_votos | M7-S1 (#518, épica #459 Plataforma Social León XIV — ADR-074/076) | main |
| `participacion.aporte_agregado` | participacion_aportes | M7-S2 (#519, épica #459 Plataforma Social León XIV — ADR-074) | main |
| `participacion.mesa_abierta` | mesas_redactoras / mesa_postulaciones | M7-S3 (#520, épica #459 Plataforma Social León XIV — ADR-075) | main |
| `participacion.mesa_postulacion` | mesas_redactoras / mesa_postulaciones | M7-S3 (#520, épica #459 Plataforma Social León XIV — ADR-075) | main |
| `participacion.mesa_sorteada` | mesas_redactoras / mesa_postulaciones | M7-S3 (#520, épica #459 Plataforma Social León XIV — ADR-075) | main |
| `participacion.decision_abierta` | decisiones_ratif / decisiones_ratif_votos | M7-S4 (#521, épica #459 Plataforma Social León XIV — ADR-076) | main |
| `participacion.voto_urna` | decisiones_ratif / decisiones_ratif_votos | M7-S4 (#521, épica #459 Plataforma Social León XIV — ADR-076) | main |
| `asistente.capacidad_registrada` | capacidades_asistente | M8-S1 (#523, épica #459 Plataforma Social León XIV — ADR-081) | main |
| `asistente.capacidad_estado` | capacidades_asistente | M8-S1 (#523, épica #459 Plataforma Social León XIV — ADR-081) | main |
| `asistente.evaluacion_registrada` | evaluaciones_capacidad | M8-S1 (#523, épica #459 Plataforma Social León XIV — ADR-081) | main |
| `fuentes.registrada` | fuentes_autorizadas / fuentes_versiones | M8-S2 (#524, épica #459 Plataforma Social León XIV — ADR-080) | main |
| `fuentes.versionada` | fuentes_autorizadas / fuentes_versiones | M8-S2 (#524, épica #459 Plataforma Social León XIV — ADR-080) | main |
| `respuestas.consulta_registrada` | consultas_asistente | M8-S3 (#525, épica #459 Plataforma Social León XIV — ADR-079) | main |
| `respuestas.respuesta_acreditada` | respuestas_asistente | M8-S3 (#525, épica #459 Plataforma Social León XIV — ADR-079) | main |
| `respuestas.abstencion_declarada` | respuestas_asistente | M8-S3 (#525, épica #459 Plataforma Social León XIV — ADR-079) | main |
| `alertas.registrada` | alertas_red | M8-S4 (#526, épica #459 Plataforma Social León XIV — ADR-078) | main |
| `alertas.estado` | alertas_red | M8-S4 (#526, épica #459 Plataforma Social León XIV — ADR-078) | main |
| `lectura_facil.adaptacion_publicada` | adaptaciones_lectura_facil | M8-S5 (#527, épica #459 Plataforma Social León XIV — ADR-078/081) | main |
| `lectura_facil.evaluacion_antiadversarial` | evaluaciones_antiadversariales | M8-S5 (#527, épica #459 Plataforma Social León XIV — ADR-078/081) | main |

## Regla

Todo PR que agrega un sello nuevo agrega su fila aquí **en el mismo PR** (regla 5 de `docs/MANTENIMIENTO.md`). El estado "en cola" se actualiza al merge. La columna de origen se mantiene anclada a PR/EV reales (R15: nada sin acreditación).


