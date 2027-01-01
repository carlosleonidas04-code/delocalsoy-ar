# Matriz de sellos — sello → efecto

Qué sello emite cada dominio y quién lo procesa (mejora C5 de la hoja de mantenimiento, #412).

## Consumidores

| Consumer group | Efecto |
| --- | --- |
| `core004-worker` | Proyección exactly-once de cada evento en `event_projections`. |
| `vig003-kpi` | Recompute idempotente de KPIs del nodo (parsea `nodo_key` del payload del sello — deuda ADR-030). |
| `vig006-rag-index` | Recompute idempotente del índice RAG (subnodos + activos aprobados no `restricted` + fichas + KPIs; nunca sensible/PII, ADR-036). |

## Dónde están los sellos

Cada familia tiene su archivo en [`packages/contracts/sellos/`](../packages/contracts/sellos/). La familia es lo que va antes del primer punto: `comercio.freno` está en `comercio.json`. Cada sello trae su dominio, su origen (PR o EV) y la frase que lee la gente.

La API y la web leen esos archivos: no hay tabla ni copia que mantener. La lista completa se ve con `node scripts/listas.mjs` y en el resumen del workflow `dominios-regeneracion` de cada PR.

## Regla

Todo PR que emite un sello nuevo lo suma al archivo de su familia **en el mismo PR** (regla 5 de `docs/MANTENIMIENTO.md`), por orden alfabético. `apps/api/src/matriz-sellos.test.ts` falla si la API emite uno que no está, si hay uno repetido o si falta la frase. El origen se ancla a un PR o EV real (R15: nada sin acreditación).
