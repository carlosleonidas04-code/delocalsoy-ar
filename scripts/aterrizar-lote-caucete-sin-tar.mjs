#!/usr/bin/env node
/**
 * scripts/aterrizar-lote-caucete-sin-tar.mjs
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Aterrizador / Extractor Determinístico SIN TAR
 * Protocolo: NCAP-R2-SIN-TAR-V1 · Nodo Caucete Este (70035)
 * -----------------------------------------------------------------------------
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const EXPORTS_DIR = path.join(ROOT_DIR, "exports");

const bundlePath = process.argv[2] 
  ? path.resolve(process.cwd(), process.argv[2]) 
  : path.join(EXPORTS_DIR, "lote-5-stage-caucete.bundle.json");

if (!fs.existsSync(bundlePath)) {
  console.error("No se encontró el bundle:", bundlePath);
  process.exit(1);
}

const bundle = JSON.parse(fs.readFileSync(bundlePath, "utf8"));
console.log("=== DESEMPAQUETANDO LOTE SIN TAR: " + bundle.manifest.loteId + " ===");
console.log("Base SHA:", bundle.manifest.baseSha);
console.log("Total Miembros:", bundle.manifest.totalMiembros);

let ok = 0;
for (const [relPath, item] of Object.entries(bundle.payload)) {
  const target = path.join(ROOT_DIR, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const content = Buffer.from(item.contentBase64, "base64");
  
  const hashSha = crypto.createHash("sha256").update(content).digest("hex");
  if (hashSha !== item.sha256) {
    console.error("ERROR SHA256 en " + relPath);
    process.exit(1);
  }
  fs.writeFileSync(target, content);
  console.log("✓ " + relPath + " (" + item.sizeBytes + " B) [SHA: " + hashSha.slice(0, 12) + "...]");
  ok++;
}

console.log("=== ATERRIZAJE EXITOSO: " + ok + " archivos verificados byte-exactos ===");
