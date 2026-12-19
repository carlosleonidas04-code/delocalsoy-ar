# Especificación: slice S1 «Una sola fuente del vocabulario territorial» (ADR-088)

Estado: DISEÑO. Se implementa después de ratificar el ADR-088 y con mandato DH por sub-slice. Claude diseña y audita; implementa agent-vibe en `agent-vibe/*`; la DH aplica `r9-ratificado` y el merge. Base: `main @ bb885ef`, 16-dic-2026. No ejecuté nada.

> **Verificación del 18-dic-2026 (copia para `docs/rediseno/`).** Los invariantes I-1 a I-5 de la §5 se corrieron tal como están escritos contra una base PostgreSQL 16 + PostGIS 3.4 con las 74 migraciones y las 28 semillas de `main @ 295c074` (sin cambios en `packages/db` desde `511e0c4`). Los cinco dan **0 filas**, y no por vacío: 166 de los 1.441 subnodos tienen `parent_key`. I-6: los tipos presentes en la base (`barrio`, `district`, `locality`, `paraje`, `subparaje`) están todos en `SubnodoTipoSchema` (`packages/contracts/src/index.ts:769`). Los nombres de columna que usan I-1 a I-5 coinciden con el schema vigente.

## 1. Qué resuelve

Hoy el registro de un lugar está partido por atributo: la identidad en la base, el punto y la ficha citada solo en el catálogo web estático. Cada tanda suma un seed, un módulo TypeScript y conteos fijos en tests. S1 deja un solo registro por lugar, en la base, y la web lo lee por API.

## 2. Hechos leídos

| Dónde | Qué |
|---|---|
| `apps/api/src/routes/nodos.ts` | `GET /api/nodos` y `GET /api/nodos/:key/subnodos` (filtros `type` y `parent`), ambos públicos. El segundo devuelve todas las filas, sin paginado ni bbox. Los comentarios están desactualizados (listan cuatro tipos, sin `barrio`, y tres nodos) |
| `apps/web/src/lib/nodosSubnodosCatalog.ts` y módulos `-t4-altas.ts`, `-t5.ts`, `-t6-altas.ts` | Datos estáticos por tanda integrados con spread; el comentario dice que el patrón seguirá en tandas 6+ |
| Consumidores | `App.tsx` (`NODOS_NAV_ITEMS`, `getSubnodosByNode`, `NodoCanonicoId`; archivo M0), `components/TerritorialNavStrip.tsx`, `lib/marketplaceCatalog.ts` (tipos), `lib/nodosSubnodosCatalog.expansion.test.ts` |
| Seeds (según los commits) | Identidad con `lat/lng` NULL para barrios (ADR-036); punto GEOSanJuan y ficha citada solo en el catálogo |
| Tests | Conteos fijos por nodo (T5: 76/65/35/61); tests del worker con timeout de 60 s por backlog |

## 3. Precondición: D-LR-2

Retirar el catálogo sin pasar antes los puntos a la base haría que los barrios pierdan su punto. La regla VIG-001 reserva `lat/lng` a puntos públicos BAHRA/Georef, así que mover puntos GEOSanJuan requiere decisión de la DH.

Recomendación: guardarlos en `subnodos` con `external_source = geosanjuan` y `external_id` = n.º de ficha, igual que ya se hace con `georef` y `wikipedia_es` (valores vigentes a verificar contra el contrato). Si la DH decide otra cosa, S1a cambia y S1c/S1d quedan bloqueados.

## 4. Sub-slices (en este orden)

| | Qué cambia | Archivos probables | Mandato | Aceptación |
|---|---|---|---|---|
| **S1a** Datos a la base | Ampliar `external_source` con `geosanjuan`; seed o migración generados por script desde el catálogo (no a mano), idempotentes; sin punto sigue NULL (R15) | `packages/contracts`, `packages/db/prisma`, seed, script | Contrato + migración + seed | `count(lat)` en `subnodos` = `conPunto` del catálogo; invariantes I-1 a I-6 en 0 filas; muestreo de al menos 20 filas contra su ficha |
| **S1b** Medir | Sin cambios de código. Medir bytes y tiempo de `GET /api/nodos/rawson/subnodos` (ronda las 220 filas) y el peso del chunk web con y sin catálogo | — | Ninguno | Medición registrada como EV. Paginar o agregar `bbox` solo si el nodo mayor supera el umbral que fije la DH (propuesta: 150 KB sin comprimir o p95 > 300 ms en OP-ENV). Si no, cerrar sin tocar la API |
| **S1c** La web lee la API | Hook `useSubnodos(nodoKey)` con caché en memoria; error visible con «Reintentar» (R5/R15, nada simulado); `NODOS_NAV_ITEMS` desde `GET /api/nodos`, o una constante mínima verificada contra la API por test; reemplazar `getSubnodosByNode` | `App.tsx`, `TerritorialNavStrip.tsx`, `marketplaceCatalog.ts`, nuevo hook | **M0 sobre `App.tsx`** | Flujos de la alfa sin cambios (cuenta con residencia, reportar con ubicación, ver estado); ningún dato territorial sale de módulos estáticos |
| **S1d** Retirar el catálogo | Borrar módulos de datos (base, t4, t5, t6); dejar solo los tipos en `territorioTipos.ts`; reescribir tests de conteo como invariantes | `apps/web/src/lib/` | Frontend puro | `grep -R "ALTAS_GSN_TANDA" apps/web/src` vacío; build verde; EV con tamaño del bundle antes y después |

Orden: S1a, S1b, y después de la ronda alfa OP-R3 (fechas a confirmar por la DH) S1c y S1d. Desde la ratificación no se agregan tandas nuevas por módulo TypeScript.

## 5. Invariantes que reemplazan a los conteos fijos

Nombres de columna a verificar contra el schema vigente. Cada consulta debe devolver 0 filas.

```sql
-- I-1 padre inexistente
SELECT s.key FROM subnodos s
LEFT JOIN subnodos p ON p.key = s.parent_key
WHERE s.parent_key IS NOT NULL AND p.key IS NULL;

-- I-2 padre en otro nodo
SELECT s.key FROM subnodos s JOIN subnodos p ON p.key = s.parent_key
WHERE p.nodo_key <> s.nodo_key;

-- I-3 ciclos
WITH RECURSIVE up(origen, actual, path, ciclo) AS (
  SELECT key, parent_key, ARRAY[key], false FROM subnodos WHERE parent_key IS NOT NULL
  UNION ALL
  SELECT up.origen, s.parent_key, up.path || s.key, s.key = ANY(up.path)
  FROM up JOIN subnodos s ON s.key = up.actual
  WHERE s.parent_key IS NOT NULL AND NOT up.ciclo
)
SELECT DISTINCT origen FROM up WHERE ciclo;

-- I-4 punto incompleto
SELECT key FROM subnodos WHERE (lat IS NULL) <> (lng IS NULL);

-- I-5 punto sin procedencia
SELECT key FROM subnodos WHERE lat IS NOT NULL AND external_source IS NULL;

-- I-6 tipo fuera del vocabulario: test de contrato (SubnodoTipoSchema), no SQL
```

Cobertura informativa (no es aserción; se muestra como «N de M», sin ranking):

```sql
SELECT nodo_key, count(*) AS lugares, count(lat) AS con_punto
FROM subnodos GROUP BY 1 ORDER BY 1;
```

En la web, los tests comprueban lo mismo sobre la respuesta de la API (con mock solo bajo `NODE_ENV=test`, R5) y que los 19 nodos del nav coincidan con `GET /api/nodos`.

## 6. Qué no hace S1

No agrega paginado salvo que lo pida S1b; no crea la vista de árbol (S3); no cambia sellos (S4); no cambia ADR-036 salvo D-LR-2; no agrega rutas nuevas.

## 7. Riesgos a verificar (no verificados por mí)

- Nombres de columna y valores vigentes de `external_source`, `zone` y `assignment_status` en las tandas 4 a 6.
- La etiqueta `gran_san_juan` en tandas de departamentos que no son del Gran San Juan (D-LR-4).
- Si se retira el catálogo sin S1a, los barrios pierden el punto.
- Mientras dure la transición, catálogo y base pueden divergir: la fecha de congelación la fija la DH.
- Los lugares con punto NULL honesto (27 al cierre de la T3) siguen NULL; no se completan por estimación.

## 8. Protocolo

Un PR por sub-slice, con EV (R7) y registro R4 (comando y salida). Si hay cambio de rutas o de arquitectura, el mismo PR actualiza `docs/api/openapi.json`, `docs/ARCHITECTURE_STATE_v7.1.md` y `README.md` (regla documental R9, #87). Claude no empuja al repo: entrega este texto para que Vibe lo aterrice.
