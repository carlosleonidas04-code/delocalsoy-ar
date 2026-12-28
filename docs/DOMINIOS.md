# Índice vivo por dominio

> **Vigencia de esta tabla:** hasta el próximo push a main. main @ `6b3d45d2` (openapi 7.103.0).

Una fila por dominio, cinco columnas verificables. La regla de gobierno: **ningún dominio pasa a «producto» (navegación de 5 destinos) sin sus columnas cerradas**. Los paneles bajo `#lab` son lentes metodológicas de lectura, jamás producto.

## Cómo se lee

| Columna | Significa |
|---|---|
| Contrato + API | Rutas declaradas en `openapi.json` y montadas en `apps/api` |
| Test | Suite que ejerce el dominio y pasa en CI |
| UI vecino | Pantalla montada en la navegación de 5 destinos, NO bajo `#lab` |
| Dato real | Datos verificados en el piloto, no semillas ni fixtures. `null` ≠ 0 |

## Matriz (v0.2, estado por PR + totales de contrato regenerados por CI)

| Dominio | Contrato + API | Test | UI vecino | Dato real |
|---|---|---|---|---|
| Reportar y ver estado | Sí | Sí | P0 aterrizada (PR #905, main @ `cc0f6f5f`) | Casi vacío (0 reportes reales) |
| Mapa / subnodos / fuentes | Sí | Sí | Atlas bajo `#mapa` (IT-R1..R6) | Vocabulario; pocos features verificados |
| Comercios y ofertas (MK-1..4) | Sí | Sí | Panel A2 | Semilla 0 |
| Social M0–M5 (actores, hogares, referentes, conexiones, cuidados, banco de tiempo, capacidades, empleo con apoyo) | Sí (M5 completo en main, PR #889) | Sí | No (solo libro del auditor `artefactoA4`) | Tablas nacen vacías |
| Mercado social M2 (ciclos, pedidos monetaria-mixta, demanda ancla institucional, consumo bien común, sello ESS) | Sí (`/api/mercado`, openapi 7.83.0; M2-S1..S5) | Sí (E2E) | No | Tablas nacen vacías |
| M6 Voluntariado | Sí (`/api/voluntariado`, openapi 7.88.0; M6-S1..S5 #513–#517: convocatorias + acreditación, ABC granular, anti-burnout, participaciones doble aceptación, fondo_horas — ADR-070/071/072/046/073) | Sí (E2E) | No | Tablas nacen vacías |
| M9 Visibilización | Sí (`/api/indice-acogida` + `/api/visibilizacion` + gate transversal `lib/kanon.ts`, openapi 7.93.0; S1 #508 Índice de Acogida v1 — ADR-053/066, S2 #509 informes solo en horas — ADR-067, S3 #510 asamblea_metrica gobernanza asamblearia — ADR-068, S4 #511 gate k-anonimato + auditoria_privacidad — ADR-069, S5 #512 federación de contexto — ADR-043: módulo COMPLETO) | Sí (E2E) | No | Tablas nacen vacías |
| M7 Deliberación | Sí (`/api/participacion`, openapi 7.98.0; S1 #518 procesos híbridos — ADR-074/076, S2 #519 aportes_deliberacion — ADR-074, S3 #520 mesas_redactoras sorteo cívico — ADR-075, S4 #521 urna auditable — ADR-076, S5 #522 alcance gobernanza interna + PP diferido — ADR-077: módulo COMPLETO) | Sí (E2E) | No | Tablas nacen vacías |
| M8 Asistente con fuentes autorizadas | Sí (`/api/asistente`, `/api/fuentes`, `/api/alertas`, `/api/lectura-facil`, openapi 7.103.0; S1 #523 capacidades_asistente activación asamblearia + evaluación semestral — ADR-081, S2 #524 fuentes_autorizadas versionadas con stale visible — ADR-080, S3 #525 respuestas_asistente grounding con citas + abstención explícita + responsable visible — ADR-079, S4 #526 alertas_red señales a referentes con acta — ADR-078, S5 #527 lectura fácil + evaluación anti-adversarial semestral — ADR-078/081: módulo COMPLETO) | Sí (E2E) | No | Tablas nacen vacías |
| Territorio: patrimonio, corredores, accesibilidad, pedidos formales | Sí | Sí | Parcial (fichas, corredores v0.1) | Anclas verificadas en Iglesia; geometría sensible |
| Lentes metodológicas (SOST, CUEN, CUENCA, UCI, HQSL, DONUT, MORF, MV, PLAT, clima, zonda, andes, rn150, metro y áreas temáticas) | Doc rector + panel `#lab` | Variable | No debe ser producto | Lectura, no dominio |

<!-- dominios:ci:inicio -->
### Totales de contrato por dominio (regenerado por CI)

Fuente: `docs/api/openapi.json` 7.104.0 — 288 paths / 345 operaciones. Dominio = primer segmento después de `/api/`. Orden alfabético, sin ranking (R5). Generado por `scripts/regenerar-dominios.mjs`; el workflow `dominios-regeneracion.yml` falla si esta tabla deriva distinto de la openapi real.
Fuente: `docs/api/openapi.json` 7.104.0 — 282 paths / 338 operaciones. Dominio = primer segmento después de `/api/`. Orden alfabético, sin ranking (R5). Generado por `scripts/regenerar-dominios.mjs`; el workflow `dominios-regeneracion.yml` falla si esta tabla deriva distinto de la openapi real.

| Dominio | Paths | Operaciones |
|---|---|---|
| `activos` | 3 | 5 |
| `actores-sociales` | 2 | 3 |
| `alertas` | 2 | 3 |
| `amenazas` | 2 | 2 |
| `apoyo-laboral` | 5 | 5 |
| `asistente` | 7 | 10 |
| `atlas` | 1 | 1 |
| `auth` | 12 | 13 |
| `avisos-de-contenido` | 1 | 1 |
| `capacidades` | 4 | 5 |
| `comercios` | 16 | 24 |
| `comercios` | 9 | 10 |
| `comision` | 6 | 6 |
| `comunicacion` | 2 | 3 |
| `conexiones` | 3 | 4 |
| `convenios` | 3 | 5 |
| `corredores` | 2 | 2 |
| `cuidados` | 12 | 13 |
| `curricular` | 3 | 3 |
| `destrezas` | 3 | 4 |
| `events` | 1 | 1 |
| `evidencias` | 1 | 1 |
| `fichas-valoracion` | 2 | 3 |
| `fuentes` | 2 | 2 |
| `georeport` | 3 | 3 |
| `gestion` | 20 | 23 |
| `health` | 3 | 3 |
| `hogares` | 2 | 2 |
| `indice-acogida` | 3 | 3 |
| `ingestas` | 3 | 4 |
| `lectura-facil` | 3 | 3 |
| `lugares` | 6 | 7 |
| `me` | 18 | 19 |
| `me` | 3 | 5 |
| `mediadores` | 1 | 2 |
| `mercado` | 11 | 15 |
| `nodos` | 12 | 12 |
| `operativa` | 1 | 1 |
| `oportunidades` | 7 | 9 |
| `participacion` | 13 | 17 |
| `patrimonio` | 6 | 9 |
| `pedidos` | 3 | 4 |
| `portafolios` | 3 | 4 |
| `pps` | 2 | 3 |
| `practicas` | 1 | 1 |
| `productos` | 3 | 4 |
| `reciprocidad` | 13 | 14 |
| `referencias-externas` | 1 | 2 |
| `referentes` | 8 | 10 |
| `reportes` | 7 | 7 |
| `salud` | 2 | 2 |
| `scoring-social` | 1 | 1 |
| `sellos` | 5 | 5 |
| `showcase` | 1 | 1 |
| `talleres-transito` | 4 | 5 |
| `territorio` | 5 | 5 |
| `territorios` | 1 | 1 |
| `visibilizacion` | 4 | 5 |
| `voluntariado` | 12 | 13 |
| **TOTAL** | **288** | **345** |
| **TOTAL** | **282** | **338** |
<!-- dominios:ci:fin -->

## Reglas de la matriz

1. La matriz es un índice, no un roadmap: registra estado, no promesas.
2. Estados honestos de la casa: `null` ≠ 0; «casi vacío» se declara, no se maquilla.
3. Un dominio nuevo entra a la navegación de 5 destinos solo con sus columnas cerradas; mientras tanto queda bajo `#lab` o fuera del producto.
4. Los totales de contrato del bloque regenerado por CI derivan de `openapi.json` (script `scripts/regenerar-dominios.mjs`, workflow `dominios-regeneracion.yml`); editarlos a mano rompe CI — la fuente de verdad es la openapi.
5. Este archivo reemplaza a las secciones de «estado» dispersas en README y `ARCHITECTURE_STATE`: esos dos pasan a ser portada de una página + changelog.

## Procedencia

- Mandato DH 2026-12-09 (móvil): índice vivo por dominio como issue + doc en repo, regenerado por CI.
- Decisiones DH de la misma sesión: seguir el orden ratificado M2→M6→M9→M7→M8 (sin congelamiento de lote social); el subnodo de densidad de enero se decide después del go/no-go del 30/12 (épica #724).
- Snapshot v0.1 construido y verificado en vivo contra main @ `0e3ee529bb1e7f0ecbb84bd2552aff336dca9adc` (openapi 7.79.0).