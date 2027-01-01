#!/usr/bin/env node
// Las listas completas, en Markdown: operaciones por dominio, permisos y sellos.
// Se arman al momento con los archivos de cada uno y no se guardan en el
// repositorio. CI las deja en el resumen de cada PR.
// Uso: node scripts/listas.mjs

import { readdirSync, readFileSync } from 'node:fs';
import { armar, dominioDe, leerPartes } from './armar-openapi.mjs';

const leer = (carpeta) => {
  const dir = new URL(carpeta, import.meta.url);
  return readdirSync(dir).sort().map((f) => [f.replace('.json', ''), JSON.parse(readFileSync(new URL(f, dir), 'utf8'))]);
};
const tabla = (cabecera, filas) =>
  [cabecera, cabecera.map(() => '---'), ...filas].map((fila) => '| ' + fila.join(' | ') + ' |').join('\n');

const { info, paths } = armar(leerPartes());
const dominios = {};
for (const [camino, metodos] of Object.entries(paths)) {
  const d = (dominios[dominioDe(camino)] ??= [0, 0]);
  d[0] += 1;
  d[1] += Object.keys(metodos).length;
}
const total = (i) => Object.values(dominios).reduce((suma, d) => suma + d[i], 0);

const permisos = leer('../apps/api/src/autorizacion/').flatMap(([archivo, { operaciones }]) =>
  Object.entries(operaciones).map(([op, quien]) => ['`' + archivo + '.ts`', '`' + op + '`', quien]),
);
const sellos = leer('../packages/contracts/sellos/').flatMap(([, lista]) =>
  lista.map((s) => ['`' + s.sello + '`', s.dominio, s.origen, s.frase]),
);

// Orden alfabético, sin ranking (R5).
console.log(`## Contrato de la API ${info.version}: ${total(0)} caminos, ${total(1)} operaciones

${tabla(['Dominio', 'Caminos', 'Operaciones'], Object.entries(dominios).sort().map(([d, n]) => ['`' + d + '`', ...n]))}

## Permisos: ${permisos.length} operaciones

${tabla(['Archivo', 'Operación', 'Quién'], permisos)}

## Sellos: ${sellos.length}

${tabla(['Sello', 'Dominio', 'Origen', 'Qué pasó'], sellos)}`);
