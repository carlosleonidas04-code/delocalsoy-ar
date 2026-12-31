# Backup y prueba de restauración (ECO-9) — OBJE-RFC-003 (#574, épica #531)

> **Estado:** v1.0 implementado. La PRIMERA acreditación queda `pending` hasta el primer run verde del workflow (R15: sin run no hay acreditación, patrón EV-102).

## Qué existe (verificado)

- `packages/db/scripts/backup.mjs`: `pg_dump -Fc` vía docker exec + manifiesto JSON (fecha, GITHUB_SHA, sha256, tamaño, **conteo exacto de filas por tabla**).
- `packages/db/scripts/restore-test.mjs`: crea base temporal en el MISMO contenedor, `pg_restore` del dump (vía docker cp), compara conteos 1:1 contra el manifiesto con la misma consulta, verifica PostGIS (extensión + ST_IsValid de muestra) y limpia todo estado temporal.
- `.github/workflows/backup-restauracion.yml` (workflow_dispatch, disparo manual de la DH sobre main): infra real (PostGIS 16) → migrate + seed → backup → restore-test → **el artefacto se descarta SIEMPRE** (contiene datos: Ley 25.326 — jamás se publica ni sube).

## Runbook: acreditación trimestral (ECO-9)

1. La DH dispara **Actions → «Backup y prueba de restauración» → Run workflow** sobre main.
2. Run verde → avisar el run ID: la acreditación se registra como EV (un archivo en docs/evidencia/) y esta página pasa de `pending` a acreditada con fecha.
3. Run rojo → pegar la sección «Failed Tests»/log del paso fallido (no el stderr suelto) para diagnóstico.

## Límites honestos (R15)

- **No es PITR ni replicación continua**: es backup puntual + prueba de restauración. Requiere infra gestionada, fuera de v1.
- **Redis no se backupea** (declarado): reconstruible de `events_raw`.
- Retención multi-región: no existe; el artefacto v1 es efímero por diseño de privacidad.
