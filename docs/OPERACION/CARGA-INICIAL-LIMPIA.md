# Carga inicial limpia (7.9, EV-368)

> **Qué es:** el modo de sembrar la base para que producción **arranque con lugares y fuentes, sin reportes de ejemplo** (7.9 · Puesta en producción, épica #1115).

## Cómo se siembra una base limpia

1. Migraciones: `pnpm --filter @delocalsoy/db db:deploy`.
2. Semilla limpia: `pnpm --filter @delocalsoy/db db:seed:limpia` (`node scripts/seed.mjs limpia`).
   - Corre el mismo lote serializado y atómico que `db:seed` (advisory lock 74920115), salvo `seed-ejemplos.sql`.
   - Siembra los lugares (territorios, nodos, capas, categorías, subnodos, barrios, centros, corredores, puntos de referencia, vocabulario) y las fuentes, cada una con su procedencia, más el resto de los datos de dominio.
   - **No** siembra las features ni los reportes de diseño (`is_synthetic = true`, fuente «Ilustrativa · …»).
3. Calles, si toca: `pnpm --filter @delocalsoy/db db:calles`.

## Qué no cambia

- `db:seed` (pruebas y demo) siembra exactamente lo mismo que antes: `seed-ejemplos.sql` entra al lote en el mismo lugar del orden canónico, inmediatamente después de `seed.sql`.
- Una base ya sembrada no se toca: la separación es de siembra, no borra nada.
- `scripts/carga/llenar.sql` (base «carga») y `scripts/carga/cien.mjs` siguen siendo solo de prueba.

## Cómo se comprueba

- `db:seed:limpia` termina verde y, en la base recién cargada:
  - `SELECT count(*) FROM reportes WHERE is_synthetic` → 0
  - `SELECT count(*) FROM features WHERE is_synthetic` → 0
- Los reportes reales que entren después se ven igual: nada del código distingue una base limpia de una con demo (`is_synthetic = false` en ambos casos).
