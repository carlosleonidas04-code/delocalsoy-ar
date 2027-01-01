#!/usr/bin/env node
// Arma docs/api/openapi.json con las partes de docs/api/openapi/, un archivo por
// dominio. El armado no se guarda en el repositorio. Falla si una parte trae un
// camino de otro dominio o algo repetido.
// Uso: node scripts/armar-openapi.mjs. Las pruebas de la API lo corren solas.

import { readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PARTES = new URL('../docs/api/openapi/', import.meta.url);
const ARMADO = new URL('../docs/api/openapi.json', import.meta.url);
const BASE = '_base.json';

export const dominioDe = (camino) => camino.split('/')[2];

/** `partes`: nombre de archivo → texto. */
export function armar(partes) {
  const leida = (nombre) => {
    const datos = JSON.parse(partes[nombre]);
    // JSON.parse se queda con la última clave repetida, sin avisar: acá se nota.
    if (JSON.stringify(datos, null, 2) + '\n' !== partes[nombre]) {
      throw new Error(`docs/api/openapi/${nombre}: hay una clave repetida o no está escrito con sangría de dos espacios`);
    }
    return datos;
  };
  const paths = {};
  for (const nombre of Object.keys(partes).filter((n) => n !== BASE).sort()) {
    for (const [camino, metodos] of Object.entries(leida(nombre))) {
      if (!camino.startsWith('/api/') || dominioDe(camino) + '.json' !== nombre) {
        throw new Error(`docs/api/openapi/${nombre}: ${camino} va en ${dominioDe(camino)}.json`);
      }
      paths[camino] = metodos;
    }
  }
  return { ...leida(BASE), paths };
}

export const leerPartes = () =>
  Object.fromEntries(readdirSync(PARTES).filter((f) => f.endsWith('.json')).map((f) => [f, readFileSync(new URL(f, PARTES), 'utf8')]));

/** Escribe el armado. vitest lo llama una vez antes de las pruebas (globalSetup). */
export function setup() {
  // Con otro nombre primero: dos corridas a la vez no leen uno a medio escribir.
  const aparte = new URL(`openapi.json.${process.pid}`, ARMADO);
  writeFileSync(aparte, JSON.stringify(armar(leerPartes()), null, 2) + '\n');
  renameSync(aparte, ARMADO);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  setup();
  console.log('docs/api/openapi.json armado');
}
