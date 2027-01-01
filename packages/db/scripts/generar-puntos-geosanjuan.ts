// WP-1.6 (ADR-088, S1a; D-LR-2 y D-LR-4): pasa a la base los puntos de barrios
// y asentamientos que hasta ahora vivían solo en el catálogo de la web. Genera
// prisma/seed-subnodos-puntos-geosanjuan.sql; no se edita a mano.
//
// Uso, desde la raíz del repo:
//   pnpm --filter @delocalsoy/api exec tsx ../../packages/db/scripts/generar-puntos-geosanjuan.ts
//
// Que el SQL y el catálogo digan lo mismo lo vigila
// apps/web/src/lib/puntosGeosanjuan.test.ts.

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SUBNODOS_NAV_CATALOG } from '../../../apps/web/src/lib/nodosSubnodosCatalog';
import { BARRIOS_REPETIDOS } from '../../../apps/web/src/lib/nodosSubnodosRepetidos';

const DESTINO = fileURLToPath(new URL('../prisma/seed-subnodos-puntos-geosanjuan.sql', import.meta.url));
// La ficha citada es la procedencia: sin ficha no se carga el punto.
const RE_FICHA = /GEOSanJuan.*Ficha: «([^»]+)»/;

const texto = (s: string) => "'" + s.replace(/'/g, "''") + "'";

// Los repetidos no se muestran, pero su fila sigue en la base con su punto.
const filas = [...SUBNODOS_NAV_CATALOG, ...BARRIOS_REPETIDOS].flatMap((s) => {
  const ficha = RE_FICHA.exec(s.notaR15 ?? '')?.[1];
  if (s.lat == null || s.lng == null || ficha === undefined) return [];
  return [`  (${texto(s.id)}, ${s.lat}, ${s.lng}, ${texto(ficha)})`];
}).sort();

writeFileSync(
  DESTINO,
  `-- WP-1.6 (ADR-088, S1a): punto y ficha de ${filas.length} barrios y asentamientos
-- (GEOSanJuan) en la base. D-LR-2, ratificada por la DH el 19-dic-2026: enmienda
-- la regla de VIG-001, que reservaba lat/lng a puntos BAHRA o Georef.
-- GENERADO por packages/db/scripts/generar-puntos-geosanjuan.ts: no editar a mano.
--
--  * Es el punto medio que publica el directorio, no un centroide oficial ni un
--    límite: boundary_status sigue 'provisional'.
--  * external_id guarda el TÍTULO de la ficha citada. El catálogo no registró su
--    número, que es lo que pedía la D-LR-2.
--  * Un lugar sin ficha con coordenada sigue en NULL (R15). Tampoco se cargan los
--    seis distritos cuyo punto en el catálogo no cita fuente.
--  * Idempotente: solo toca filas sin punto y sin fuente. Sin sellos nuevos, como
--    seed-subnodos-barrios-distrito.sql.

UPDATE subnodos AS s
SET lat = v.lat, lng = v.lng, external_source = 'geosanjuan', external_id = v.ficha, updated_at = now()
FROM (VALUES
${filas.join(',\n')}
) AS v(key, lat, lng, ficha)
WHERE s.key = v.key AND s.type = 'barrio' AND s.lat IS NULL AND s.lng IS NULL AND s.external_source IS NULL;

-- D-LR-4: estas altas se cargaron con zona 'gran_san_juan' en departamentos que
-- no la integran. Quedan sin clasificar (NULL) hasta que haya una fuente.
UPDATE subnodos
SET zone = NULL, updated_at = now()
WHERE type = 'barrio' AND zone = 'gran_san_juan'
  AND nodo_key IN ('calingasta', 'caucete', 'iglesia', 'jachal', 'valle_fertil');
`,
);
console.log('puntos escritos: ' + filas.length);
