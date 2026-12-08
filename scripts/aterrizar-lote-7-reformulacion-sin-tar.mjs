#!/usr/bin/env node
/**
 * scripts/aterrizar-lote-7-reformulacion-sin-tar.mjs
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Aterrizador Determinístico SIN TAR (Lote 7: Reformulación & Vibe)
 * Protocolo: NCAP-R2-SIN-TAR-V1 · ADR-033 · R9/R15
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
  : path.join(EXPORTS_DIR, 'lote-7-reformulacion.bundle.json');

if (!fs.existsSync(bundlePath)) {
  console.error('No se encontró el bundle Lote 7:', bundlePath);
  process.exit(1);
}

const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
console.log('=== ATERRIZANDO LOTE 7 SIN TAR: ' + bundle.manifest.loteId + ' ===');
console.log('Versión:', bundle.manifest.version);
console.log('Digest:', bundle.manifest.resumen?.loteDigestSha256 || 'n/a');
console.log('Total Archivos:', bundle.manifest.resumen.totalArchivos);

let ok = 0;
for (const [relPath, item] of Object.entries(bundle.payload)) {
  if (relPath.includes('..') || path.isAbsolute(relPath)) {
    console.error('ERROR ruta insegura omitida:', relPath);
    process.exit(1);
  }
  const target = path.resolve(ROOT_DIR, relPath);
  if (!target.startsWith(ROOT_DIR + path.sep)) {
    console.error('ERROR ruta fuera del repositorio:', relPath);
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const content = item.contentBase64
    ? Buffer.from(item.contentBase64, 'base64')
    : Buffer.from(item.contentUtf8 || '', 'utf8');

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
if (bundle.manifest.compuertas?.requiereLabelR9) {
  console.log('NOTA R9: Este lote toca rutas protegidas por CODEOWNERS:', bundle.manifest.compuertas.rutasCodeownersTocadas.join(', '));
  console.log('         Solicitar a la Dirección Humana el label `r9-ratificado` en el PR.');
}
if (bundle.manifest.compuertas?.requiereMixtoR9) {
  console.log('NOTA ADR-034 §4.5: Mezcla diseño y lógica -> aplicar label `mixto-r9` o separar en PR solo-estética.');
}
