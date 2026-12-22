// db:calles — carga idempotente del callejero INDEC San Juan (C3, borrador).
//
// Carril C (D-C2-1..4 ratificadas por la DH el 21-dic-2026, opción A en las
// cuatro; docs/georef/C3_MIGRACION_BORRADOR_CALLES.md). Este script NO lo
// ejecuta el seed (seed.mjs no lo referencia) ni ninguna prueba: la carga
// real es posterior al veredicto de la auditoría (regla del carril C: sin
// sellos por alta). Mientras tanto verifica y genera.
//
// Uso:
//   node scripts/cargar-calles.mjs --archivo <recorte.ndjson> [--sha256 <esperado>] --dry
//     Lee el recorte, valida y escribe el SQL de carga completo a stdout
//     (resumen a stderr). NO toca la base.
//   node scripts/cargar-calles.mjs --archivo <recorte.ndjson> [--sha256 <esperado>]
//     Ejecuta la carga contra DATABASE_URL vía `prisma db execute` (patrón
//     scripts/seed.mjs), en lotes con transacción por lote. Upsert idempotente
//     por external_id: re-ejecutar no duplica y repara cargas interrumpidas.
//
// hash_geometria: sha256 del JSON de la geometría canónico IGUAL al C1
// (json.dumps sort_keys, separadores compactos, EMITIDO por un ETL Python:
// los tokens numéricos pasan verbatim; el parser de acá no re-formatea
// números, evitando la divergencia int/float entre JSON.parse y json.loads).
// Validado 1:1 contra el validador del C1 sobre el recorte completo
// (digest de los 7.257 hashes idéntico; ver doc C3 §verificación).

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createInterface } from 'node:readline';

// ── CLI ──────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const ARCHIVO = opt('--archivo');
const SHA256_ESPERADO = opt('--sha256');
const DRY = args.includes('--dry');
if (!ARCHIVO) {
  console.error('uso: node scripts/cargar-calles.mjs --archivo <recorte.ndjson> [--sha256 <esperado>] [--dry]');
  process.exit(2);
}

// ── sha256 del archivo (streaming) ───────────────────────────────────────
function sha256Archivo(ruta) {
  return new Promise((resolve, reject) => {
    const h = createHash('sha256');
    const s = createReadStream(ruta);
    s.on('data', (c) => h.update(c));
    s.on('end', () => resolve(h.digest('hex')));
    s.on('error', reject);
  });
}

// ── geometría cruda → JSON canónico (claves ordenadas, números verbatim) ─
function extraerGeometriaCrua(linea) {
  const marca = '"geometria":';
  const ini = linea.indexOf(marca);
  if (ini < 0) throw new Error('línea sin campo geometria');
  let i = ini + marca.length;
  // scan balanceado de llaves (la geometría no lleva llaves dentro de strings)
  let profundidad = 0, fin = -1;
  for (; i < linea.length; i++) {
    const c = linea[i];
    if (c === '{') { profundidad++; }
    else if (c === '}') { profundidad--; if (profundidad === 0) { fin = i; break; } }
  }
  if (fin < 0) throw new Error('geometria sin cerrar');
  return linea.slice(ini + marca.length, fin + 1);
}

function canonico(raw) {
  let p = 0;
  const skipWs = () => { while (p < raw.length && /\s/.test(raw[p])) p++; };
  const parseValor = () => {
    skipWs();
    const c = raw[p];
    if (c === '{') return parseObj();
    if (c === '[') return parseArr();
    if (c === '"') return { tipo: 'str', v: parseStr() };
    const m = /^-?\d[^,\]}]*/.exec(raw.slice(p));
    if (!m) throw new Error('token inesperado en la geometría: ' + raw.slice(p, p + 20));
    p += m[0].length;
    return { tipo: 'num', v: m[0] }; // token EXACTO (repr de Python)
  };
  const parseStr = () => {
    p++; // comilla inicial
    let out = '';
    while (raw[p] !== '"') {
      if (raw[p] === '\\') { out += raw[p] + raw[p + 1]; p += 2; }
      else { out += raw[p]; p++; }
    }
    p++; // comilla final
    return out;
  };
  const parseArr = () => {
    p++; // [
    const items = [];
    skipWs();
    if (raw[p] === ']') { p++; return { tipo: 'arr', items }; }
    for (;;) {
      items.push(parseValor());
      skipWs();
      if (raw[p] === ',') { p++; continue; }
      if (raw[p] === ']') { p++; return { tipo: 'arr', items }; }
      throw new Error('array mal formado');
    }
  };
  const parseObj = () => {
    p++; // {
    const entradas = [];
    skipWs();
    if (raw[p] === '}') { p++; return { tipo: 'obj', entradas }; }
    for (;;) {
      skipWs();
      const k = parseStr();
      skipWs();
      if (raw[p] !== ':') throw new Error('objeto sin :');
      p++;
      entradas.push([k, parseValor()]);
      skipWs();
      if (raw[p] === ',') { p++; continue; }
      if (raw[p] === '}') { p++; return { tipo: 'obj', entradas }; }
      throw new Error('objeto mal formado');
    }
  };
  const serial = (nodo) => {
    if (nodo.tipo === 'num') return nodo.v;
    if (nodo.tipo === 'str') return JSON.stringify(nodo.v);
    if (nodo.tipo === 'arr') return '[' + nodo.items.map(serial).join(',') + ']';
    const ordenadas = nodo.entradas.slice().sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    return '{' + ordenadas.map(([k, v]) => JSON.stringify(k) + ':' + serial(v)).join(',') + '}';
  };
  const raiz = parseValor();
  skipWs();
  if (p !== raw.length) throw new Error('basura tras la geometría');
  return serial(raiz);
}

const sha256 = (t) => createHash('sha256').update(t, 'utf8').digest('hex');

// ── SQL ─────────────────────────────────────────────────────────────────
const sqlLit = (s) => "'" + String(s).replace(/'/g, "''") + "'";

function filaSQL(e, metaLinea) {
  const geoCrua = extraerGeometriaCrua(e.__linea);
  const canon = canonico(geoCrua);
  const hash = sha256(canon);
  const alt = (k, v) => {
    const x = (e.altura?.[k] ?? {})[v];
    return Number.isFinite(x) ? x : 0;
  };
  const lc = e.localidad_censal ?? {};
  if (!lc.id || !lc.nombre) throw new Error('entidad sin localidad censal: ' + e.id);
  const cols = 'gen_random_uuid()::text, '
    + sqlLit(e.id) + ', ' + sqlLit(e.nombre) + ', ' + sqlLit(e.categoria) + ', '
    + sqlLit(e.departamento.id) + ', ' + sqlLit(e.departamento.nombre) + ', '
    + sqlLit(lc.id) + ', ' + sqlLit(lc.nombre) + ', '
    + alt('inicio', 'derecha') + ', ' + alt('fin', 'derecha') + ', '
    + alt('inicio', 'izquierda') + ', ' + alt('fin', 'izquierda') + ', '
    + 'ST_GeomFromGeoJSON(' + sqlLit(geoCrua) + ')::geometry(MultiLineString,4326), '
    + sqlLit(hash) + ', ' + sqlLit(e.fuente) + ', ' + sqlLit(metaLinea) + ', '
    + 'CURRENT_TIMESTAMP';
  return { hash, fila: '(' + cols + ')' };
}

const COLUMNAS = '("id","external_id","nombre","categoria","departamento_id","departamento_nombre",'
  + '"localidad_censal_id","localidad_censal_nombre","altura_inicio_derecha","altura_fin_derecha",'
  + '"altura_inicio_izquierda","altura_fin_izquierda","geometria","hash_geometria","fuente","etl_version","fecha_carga")';
const UPDATE = ' ON CONFLICT ("external_id") DO UPDATE SET '
  + '"nombre"=EXCLUDED."nombre","categoria"=EXCLUDED."categoria",'
  + '"departamento_id"=EXCLUDED."departamento_id","departamento_nombre"=EXCLUDED."departamento_nombre",'
  + '"localidad_censal_id"=EXCLUDED."localidad_censal_id","localidad_censal_nombre"=EXCLUDED."localidad_censal_nombre",'
  + '"altura_inicio_derecha"=EXCLUDED."altura_inicio_derecha","altura_fin_derecha"=EXCLUDED."altura_fin_derecha",'
  + '"altura_inicio_izquierda"=EXCLUDED."altura_inicio_izquierda","altura_fin_izquierda"=EXCLUDED."altura_fin_izquierda",'
  + '"geometria"=EXCLUDED."geometria","hash_geometria"=EXCLUDED."hash_geometria",'
  + '"fuente"=EXCLUDED."fuente","etl_version"=EXCLUDED."etl_version","fecha_carga"=EXCLUDED."fecha_carga";';

// ── lectura del recorte ──────────────────────────────────────────────────
const digesteSha = await sha256Archivo(ARCHIVO);
if (SHA256_ESPERADO && SHA256_ESPERADO !== digesteSha) {
  console.error('sha256 del recorte NO coincide: ' + digesteSha + ' ≠ ' + SHA256_ESPERADO);
  process.exit(1);
}

const hashes = [];
const filas = [];
let entidades = 0, sn = 0, metaLinea = null, primera = true;
const rl = createInterface({ crlfDelay: Infinity, input: createReadStream(ARCHIVO, 'utf8') });
for await (const linea of rl) {
  const t = linea.trim();
  if (!t) continue;
  const e = JSON.parse(t);
  if (primera) { // línea 1: metadata nacional del recorte (C0)
    metaLinea = e.version;
    primera = false;
    continue;
  }
  e.__linea = t;
  const { hash, fila } = filaSQL(e, metaLinea);
  hashes.push(hash);
  filas.push(fila);
  if (e.nombre === 'CALLE S N') sn++;
  entidades++;
}

const unicos = new Set(hashes);
const digest = sha256([...unicos].sort().join('\n'));
const resumen = {
  archivo: path.basename(ARCHIVO),
  sha256: digesteSha,
  entidades,
  hashes_unicos: unicos.size,
  pares_replicados: entidades - unicos.size,
  calle_s_n: sn,
  etl: metaLinea,
  digest_hashes: digest,
  lotes: Math.ceil(filas.length / 200),
};
console.error('resumen: ' + JSON.stringify(resumen, null, 2));

const LOTE = 200;
if (DRY) {
  for (let i = 0; i < filas.length; i += LOTE) {
    const lote = filas.slice(i, i + LOTE);
    process.stdout.write('BEGIN;\n');
    process.stdout.write('INSERT INTO "calles" ' + COLUMNAS + ' VALUES\n' + lote.join(',\n') + UPDATE + '\n');
    process.stdout.write('COMMIT;\n');
  }
  process.stdout.write('-- verificación post-carga (ejecutar aparte):\n'
    + '-- SELECT count(*) AS filas, count(DISTINCT hash_geometria) AS vias FROM calles;  -- 7257 / 7218\n'
    + "-- SELECT count(*) FROM calles WHERE nombre = 'CALLE S N';  -- 3655\n");
  process.exit(0);
}

// ── carga real (post-ratificación) ────────────────────────────────────────
const pkgDir = fileURLToPath(new URL('..', import.meta.url));
const schema = path.join(pkgDir, 'prisma', 'schema.prisma');
function ejecutar(sql) {
  const candidatos = ['prisma', path.join(pkgDir, 'node_modules', '.bin', 'prisma')];
  for (const bin of candidatos) {
    const res = spawnSync(bin, ['db', 'execute', '--stdin', '--schema', schema], {
      cwd: pkgDir, input: sql, encoding: 'utf8', stdio: ['pipe', 'inherit', 'inherit'],
    });
    if (res.error && res.error.code === 'ENOENT') continue;
    return res;
  }
  throw new Error('no se encontró el binario de prisma');
}
let hechas = 0;
for (let i = 0; i < filas.length; i += LOTE) {
  const lote = filas.slice(i, i + LOTE);
  const sql = 'BEGIN;\n' + 'INSERT INTO "calles" ' + COLUMNAS + ' VALUES\n' + lote.join(',\n') + UPDATE + '\nCOMMIT;\n';
  const res = ejecutar(sql);
  if (res.status !== 0) {
    console.error('lote ' + (Math.floor(i / LOTE) + 1) + ' falló (filas ya cargadas quedan: ' + hechas + '; re-ejecutar el script repara: upsert idempotente)');
    process.exit(res.status ?? 1);
  }
  hechas += lote.length;
}
console.error('carga completa: ' + hechas + ' filas upsertadas. Verificación: '
  + "SELECT count(*), count(DISTINCT hash_geometria) FROM calles; -- 7257 / 7218");
