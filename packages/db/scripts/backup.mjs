// backup.mjs — OBJE-RFC-003 (#574, épica OBJE-CAMPUS #531): backup físico
// consistente con pg_dump -Fc + manifiesto con sha256.
//
// ECO-9 llevado a implementación verificable: el ARTEFACTO NUNCA se publica
// ni se sube (contiene datos — Ley 25.326/ADR-027): se escribe en el runner,
// se verifica con restore-test.mjs y se descarta. Sin PII en logs (R15): el
// manifiesto porta fechas, sha256 y tamaños, jamás contenido.
//
// Uso: node packages/db/scripts/backup.mjs [dir_salida]
// Requiere: contenedor delocalsoy-db healthy (docker compose) y .env con
// POSTGRES_USER/POSTGRES_DB (patrón del workflow de acreditación).

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, mkdirSync, openSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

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
const PGDB = env.POSTGRES_DB;
if (!PGUSER || !PGDB) {
  console.error('Faltan POSTGRES_USER/POSTGRES_DB en .env (fail-closed R8)');
  process.exit(1);
}
const outDir = resolve(process.argv[2] ?? 'artifacts/backup');
mkdirSync(outDir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const dumpPath = join(outDir, 'backup-' + stamp + '.dump');

function sh(cmd, args, capture) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit' });
}

// 1) dump físico consistente (-Fc custom format)
console.log('pg_dump (docker exec delocalsoy-db) →', dumpPath);
// Directo al archivo: leerlo como texto lo rompe (es binario, auditoría del #1173).
const salida = openSync(dumpPath, 'w');
execFileSync('docker', ['exec', 'delocalsoy-db', 'pg_dump', '-U', PGUSER, '-d', PGDB, '-Fc'], {
  stdio: ['ignore', salida, 'inherit'],
});
closeSync(salida);

// 2) sha256 + tamaño
const sha = createHash('sha256').update(readFileSync(dumpPath)).digest('hex');
const bytes = statSync(dumpPath).size;

// 3) manifiesto: fecha, sha, tamaño, conteo EXACTO de filas por tabla (ambos
// lados usarán la MISMA consulta: backup vs restaurado se comparan 1:1)
const tablas = sh('docker', ['exec', 'delocalsoy-db', 'psql', '-U', PGUSER, '-d', PGDB, '-tAc',
  "SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename"], true)
  .split('\n').map((s) => s.trim()).filter(Boolean);
const conteos = {};
for (const t of tablas) {
  const n = sh('docker', ['exec', 'delocalsoy-db', 'psql', '-U', PGUSER, '-d', PGDB, '-tAc',
    'SELECT count(*) FROM "' + t + '"'], true).trim();
  conteos[t] = Number(n);
}

const manifiesto = {
  fecha: new Date().toISOString(),
  github_sha: process.env.GITHUB_SHA ?? 'local',
  db: PGDB,
  formato: 'pg_dump -Fc',
  sha256: sha,
  bytes,
  conteos_por_tabla: conteos,
  aviso: 'Artefacto con datos: NUNCA publicar ni subir (Ley 25.326). Verificar con restore-test.mjs y descartar.',
};
const manPath = join(outDir, 'manifest-' + stamp + '.json');
writeFileSync(manPath, JSON.stringify(manifiesto, null, 2) + '\n');
console.log('OK backup: tablas=' + tablas.length + ' filas=' + Object.values(conteos).reduce((a, b) => a + b, 0) + ' sha256=' + sha.slice(0, 12));
console.log('Manifiesto:', manPath);
