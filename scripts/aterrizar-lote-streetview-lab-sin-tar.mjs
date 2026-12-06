#!/usr/bin/env node
/**
 * scripts/aterrizar-lote-streetview-lab-sin-tar.mjs
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Aterrizador Determinístico SIN TAR (Lote 6: Laboratorio Street View)
 * Protocolo: NCAP-R2-SIN-TAR-V1
 * -----------------------------------------------------------------------------
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const EXPORTS_DIR = path.join(ROOT_DIR, 'exports');

const bundlePath = process.argv[2]
  ? path.resolve(process.cwd(), process.argv[2])
  : path.join(EXPORTS_DIR, 'lote-6-streetview-lab.bundle.json');

if (!fs.existsSync(bundlePath)) {
  console.error('No se encontró el bundle:', bundlePath);
  process.exit(1);
}

const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
console.log('=== DESEMPAQUETANDO LOTE SIN TAR: ' + bundle.manifest.loteId + ' ===');
console.log('Versión:', bundle.manifest.version);
console.log('Total Archivos:', bundle.manifest.resumen.totalArchivos);

let ok = 0;
for (const [relPath, item] of Object.entries(bundle.payload)) {
  const target = path.join(ROOT_DIR, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const content = Buffer.from(item.contentBase64, 'base64');

  const hashSha = crypto.createHash('sha256').update(content).digest('hex');
  if (hashSha !== item.sha256) {
    console.error('ERROR SHA-256 en ' + relPath);
    process.exit(1);
  }
  fs.writeFileSync(target, content);
  console.log('✓ ' + relPath + ' (' + item.sizeBytes + ' B) [SHA: ' + hashSha.slice(0, 12) + '...]');
  ok++;
}

console.log('=== ATERRIZAJE EXITOSO: ' + ok + ' archivos verificados byte-exactos ===');
console.log('Siguientes pasos recomendados:');
console.log('  1. npm install');
console.log('  2. Configura .env con VITE_GOOGLE_MAPS_API_KEY y GEMINI_API_KEY');
console.log('  3. npm run build && npm run start');
