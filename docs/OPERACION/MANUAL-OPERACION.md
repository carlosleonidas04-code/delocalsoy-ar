# Manual de operación, soporte y mantenimiento (OBJE-RFC-032 #599, épica OBJE-CAMPUS #531)

> **Estado:** v1.0 (docs-first DL-10). Re-contrastado contra main @ `4b6a2547` (03/12/2026): openapi v7.54.0 (83 paths), matriz de sellos 46, CI de 8 checks. **Regla de este manual:** referencia las fuentes únicas, jamás las duplica; lo que no existe se declara vacío (R15), jamás se promete.

## 1. Arranque local (verificado por MONTAR-2, runs #7/#8/#9)

1. Infra: Postgres 16 + PostGIS + Redis 7 (docker compose del repo); healthy antes de continuar.
2. Seed: `db:seed` corre los 18 SQL en UN lote con advisory lock (74920115) — patrón EV-094: serializado y atómico, jamás seeds concurrentes. **7.9 carga limpia:** para producción, `db:seed:limpia` corre el mismo lote salvo `seed-ejemplos.sql` (features y reportes de ejemplo, `is_synthetic`): la base arranca con lugares y fuentes, sin reportes de ejemplo — ver `docs/OPERACION/CARGA-INICIAL-LIMPIA.md` (causa raíz del P2002 histórico).
3. API en :3001 (`/api/health` → `mode:real`, `dataSource:postgres`), worker con Redis Streams, web Vite con `HOST=127.0.0.1` (lección MONTAR-2: vite bindea ::1 si no se fuerza — el chequeo va contra 127.0.0.1).

## 2. CI: los 8 checks y qué hace cada uno

| Job | Qué verifica |
|---|---|
| build | build del monorepo (pnpm, frozen lockfile) |
| test | suites de apps/api + apps/web (vitest, sharding) |
| vertical | pruebas verticales E2E del recorrido real |
| scope | guard de alcance del lote (scope-guard) |
| compuerta | R9: label `r9-ratificado` obligatoria en rutas de CODEOWNERS — **corre 2 veces en PRs docs: run `opened` rojo (sin label) + run `labeled` verde** (patrón #176/#178); carrera de label diagnosticada en #742 |
| CodeQL / Analyze | análisis de seguridad |
| report | comentario del run en el PR (no confiar solo en él: leer anotaciones del run sin `/job/N`) |

**Label `r9-ratificado`:** la aplica solo la DH (R9). Patrón de trabajo: crear PR → aplicar label de inmediato → CI.

## 3. Flakies conocidos e inmunización

- **auth-rutas.test.ts** (re-sharding inter-suite, registro idempotente): a la 3.ª caída del mismo flaky, inmunizar con aserción dinámica sobre filas del propio seed (precedente #467), jamás seguir re-disparando.
- **Postgres readiness** (health.test «Can't reach database server»): re-disparo con commit chore.
- **Carrera label/compuerta** (falso negativo en PRs docs): re-disparo con push mínimo, patrón #742.
- **Rate limit de identidad R5a** (#101): login ÚNICO por email reutilizando el JWT de 15 min — los contadores viven en Redis COMPARTIDO entre suites paralelas (lección LIC-R7).

## 4. Migraciones

- Convención: `YYYYMMDDHHMMSS_<dominio>_<tema>` en `packages/db/prisma/migrations`.
- **Las tablas de dominio NACEN VACÍAS (R15): declarar estructura no es simular datos.** Backfill solo con decisión ratificada.
- Sin backfill de PII jamás (Ley 25.326/ADR-027).

## 5. Sellos (fuente única: `docs/MATRIZ_SELLOS.md` — hoy 46 filas)

- Regla 5 con dientes en CI: todo sello emitido en apps/api tiene fila en el doc; espejo 1:1 en `apps/web/src/lib/artefactoA4.ts`.
- **Al agregar un sello, barrer las TRES piezas:** doc + espejo + las DOS suites (matriz-sellos.test y artefactoA4.test — lección LIC-R7).

## 6. Evidencia (EV)

- Registro único en `docs/EVIDENCIA.md`; la EV se asigna al PR de registro, **jamás se reserva** (ECO-2).
- Patrón vigente: los slices de un lote aterrizan y UN PR de registro final agrega las filas EV del lote + actualiza la línea de vigencia (precedente EV-168..172).

## 7. Workflows manuales

- **Acreditación full-stack (MONTAR-2, `acreditar-fullstack.yml`):** disparo manual de la DH sobre main; infra real + seed + health en modo real; run verde → acreditación. Guía de disparo en la épica #445 (cerrada completed, EV-102).
- **Backup y prueba de restauración (ECO-9):** runbook en `docs/OPERACION/BACKUP-RESTAURACION.md` (slice RFC-003 #574, a acreditarse con run verde).

## 8. Estados honestos (invariante transversal)

- `null ≠ 0`: sin dato NO es cero (R15); `sin_fuente_ingestada` / `a_verificar` / `a_federar` son estados válidos de entrega.
- Anti-ranking: jamás puntajes ni comparativas entre personas o nodos (R5/ADR-036).
- Anti-PII: jamás nombre civil, contacto ni documento en columnas ni sellos (Ley 25.326/ADR-027); pseudónimo sha256 truncado (CORE-005 R2).

## 9. Vacíos de operación declarados (R15, no son deuda oculta)

- Soporte de usuarios finales: sin canal formal (v1).
- Observabilidad de runtime (métricas/tracing): no existe; CI y MONTAR-2 son la verificación actual.
- Backup continuo/PITR: requiere infra gestionada (ver slice #574).
