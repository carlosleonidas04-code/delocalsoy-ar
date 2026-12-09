// restore-test.mjs — OBJE-RFC-003 (#574, épica OBJE-CAMPUS #531): prueba de
// restauración REAL (ECO-9): pg_restore del dump en una base TEMPORAL del
// mismo contenedor + verificación 1:1 contra el manifiesto del backup.
//
// R15 (sin simular): la prueba cuenta filas reales de la base restaurada con
// la MISMA consulta que el backup, verifica PostGIS (extensión + validez de
// muestra) y falla con exit 1 ante CUALQUIER diferencia. La base temporal y
// el dump copiado al contenedor se eliminan al final (no dejan estado).
//
// Uso: node packages/db/scripts/restore-test.mjs <manifest.json> <backup.dump>

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function leerEnv() {
  const raw = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  const env = {};
  for (const line of raw.split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}

const env = leerEnv();
const PGUSER = env.POSTGRES_USER;
if (!PGUSER) { console.error('Falta POSTGRES_USER en .env'); process.exit(1); }

const manifestPath = process.argv[2];
const dumpPath = process.argv[3];
if (!manifestPath || !dumpPath) {
  console.error('Uso: node restore-test.mjs <manifest.json> <backup.dump>');
  process.exit(1);
}
const man = JSON.parse(readFileSync(manifestPath, 'utf8'));
const TMP = 'restore_test_tmp';
const DUMP_EN_CONTENEDOR = '/tmp/restore-test.dump';

function psql(db, sql) {
  return execFileSync('docker', ['exec', 'delocalsoy-db', 'psql', '-U', PGUSER, '-d', db, '-tAc', sql], { encoding: 'utf8' }).trim();
}
function docker(args, capture) {
  return execFileSync('docker', args, { encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit' });
}

let fallos = 0;
try {
  psql('postgres', 'DROP DATABASE IF EXISTS "' + TMP + '"');

  // 1) copiar el dump al contenedor y restaurar en base temporal
  docker(['cp', resolve(dumpPath), 'delocalsoy-db:' + DUMP_EN_CONTENEDOR]);
  psql('postgres', 'CREATE DATABASE "' + TMP + '"');
  console.log('pg_restore → base temporal', TMP);
  docker(['exec', 'delocalsoy-db', 'pg_restore', '-U', PGUSER, '-d', TMP, '--no-owner', DUMP_EN_CONTENEDOR], true);

  // 2) conteo 1:1 por tabla (la MISMA consulta que el backup)
  for (const [tabla, esperado] of Object.entries(man.conteos_por_tabla)) {
    const n = Number(psql(TMP, 'SELECT count(*) FROM "' + tabla + '"'));
    if (n !== esperado) {
      console.error('MISMATCH ' + tabla + ': backup=' + esperado + ' restaurado=' + n);
      fallos++;
    } else {
      console.log('ok ' + tabla + ': ' + n);
    }
  }

  // 3) PostGIS: extensión presente + validez de muestra en la primera tabla
  // con columna geometry (jamás asumir cuál es)
  const tienePostgis = psql(TMP, "SELECT count(*) FROM pg_extension WHERE extname='postgis'") === '1';
  if (!tienePostgis) { console.error('MISMATCH: extensión postgis ausente en la base restaurada'); fallos++; }
  else {
    const geomTable = psql(TMP, 'SELECT f_table_name FROM geometry_columns LIMIT 1');
    if (geomTable) {
      const invalidas = Number(psql(TMP, 'SELECT count(*) FROM "' + geomTable + '" WHERE geom IS NOT NULL AND NOT ST_IsValid(geom)'));
      if (invalidas !== 0) { console.error('MISMATCH postgis: ' + invalidas + ' geometrías inválidas en ' + geomTable); fallos++; }
      else console.log('ok postgis: geometrías de muestra válidas en ' + geomTable);
    } else {
      console.log('ok postgis: sin tablas de geometría en la base (nada que validar)');
    }
  }

  if (man.formato !== 'pg_dump -Fc') { console.error('MISMATCH: formato de manifiesto inesperado'); fallos++; }
} finally {
  // 4) no dejar estado: base temporal + dump dentro del contenedor
  try { psql('postgres', 'DROP DATABASE IF EXISTS "' + TMP + '"'); } catch { /* best effort */ }
  try { docker(['exec', 'delocalsoy-db', 'rm', '-f', DUMP_EN_CONTENEDOR]); } catch { /* best effort */ }
}

if (fallos > 0) {
  console.error('RESTORE-TEST FALLÓ: ' + fallos + ' diferencia(s)');
  process.exit(1);
}
console.log('RESTORE-TEST OK: la restauración es 1:1 con el manifiesto del backup');
