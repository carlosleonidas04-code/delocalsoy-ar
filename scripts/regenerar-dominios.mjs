#!/usr/bin/env node
// S2 del índice vivo por dominio (#910): deriva los totales de paths/operaciones
// por dominio de docs/api/openapi.json y los vuelca en docs/DOMINIOS.md entre los
// marcadores <!-- dominios:ci:inicio --> y <!-- dominios:ci:fin -->.
// Uso: node scripts/regenerar-dominios.mjs [--check]
//   sin --check: reescribe el bloque en docs/DOMINIOS.md.
//   con --check: sale 1 si el bloque deriva distinto de la openapi real (drift).
// Determinista: sin fecha ni reloj, la misma openapi produce la misma tabla.

import { readFileSync, writeFileSync } from 'node:fs';

const OPENAPI = 'docs/api/openapi.json';
const DOC = 'docs/DOMINIOS.md';
const INI = '<!-- dominios:ci:inicio -->';
const FIN = '<!-- dominios:ci:fin -->';

const check = process.argv.includes('--check');
const oa = JSON.parse(readFileSync(OPENAPI, 'utf8'));
const version = oa.info?.version ?? 'desconocida';

const porDominio = new Map();
for (const [p, item] of Object.entries(oa.paths ?? {})) {
  const seg = p.split('/').filter(Boolean);
  const dominio = seg[0] === 'api' ? (seg[1] ?? 'raiz') : (seg[0] ?? 'raiz');
  const ops = Object.keys(item).filter(k =>
    ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(k)
  ).length;
  const acc = porDominio.get(dominio) ?? { paths: 0, ops: 0 };
  acc.paths += 1;
  acc.ops += ops;
  porDominio.set(dominio, acc);
}

const totalPaths = [...porDominio.values()].reduce((a, b) => a + b.paths, 0);
const totalOps = [...porDominio.values()].reduce((a, b) => a + b.ops, 0);

const filas = [...porDominio.entries()]
  .sort(([a], [b]) => a.localeCompare(b, 'es')) // orden alfabético, sin ranking (R5)
  .map(([d, v]) => '| `' + d + '` | ' + v.paths + ' | ' + v.ops + ' |');

const bloque = [
  INI,
  '### Totales de contrato por dominio (regenerado por CI)',
  '',
  'Fuente: `docs/api/openapi.json` ' + version + ' — ' + totalPaths + ' paths / ' + totalOps + ' operaciones. Dominio = primer segmento después de `/api/`. Orden alfabético, sin ranking (R5). Generado por `scripts/regenerar-dominios.mjs`; el workflow `dominios-regeneracion.yml` falla si esta tabla deriva distinto de la openapi real.',
  '',
  '| Dominio | Paths | Operaciones |',
  '|---|---|---|',
  ...filas,
  '| **TOTAL** | **' + totalPaths + '** | **' + totalOps + '** |',
  FIN,
].join('\n');

const doc = readFileSync(DOC, 'utf8');
const i = doc.indexOf(INI);
const j = doc.indexOf(FIN);
if (i === -1 || j === -1 || j < i) {
  console.error('ERROR: faltan los marcadores ' + INI + ' / ' + FIN + ' en ' + DOC);
  process.exit(2);
}
const actual = doc.slice(i, j + FIN.length);
if (check) {
  if (actual === bloque) {
    console.log('OK: la tabla de dominios deriva exacta de openapi ' + version + ' (' + totalPaths + ' paths / ' + totalOps + ' ops).');
  } else {
    console.error('::error::Drift: la tabla entre los marcadores no deriva de docs/api/openapi.json ' + version + '. Corré `node scripts/regenerar-dominios.mjs` y commiteá el resultado.');
    process.exit(1);
  }
} else {
  writeFileSync(DOC, doc.slice(0, i) + bloque + doc.slice(j + FIN.length));
  console.log('OK: tabla regenerada desde openapi ' + version + ' (' + totalPaths + ' paths / ' + totalOps + ' ops).');
}
