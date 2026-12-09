#!/usr/bin/env node
/**
 * scripts/exportar-lote-streetview-lab-sin-tar.mjs
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Lote 6: Laboratorio Street View & Evolución Espacial Temporal
 * -----------------------------------------------------------------------------
 * Exportador Determinístico SIN TAR (Protocolo NCAP-R2-SIN-TAR-V1).
 * Excluye secretos (.env, claves API), node_modules, dist y cachés temporales.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const EXPORTS_DIR = path.join(ROOT_DIR, 'exports');

const MAX_FILE_SIZE_BYTES = 1024 * 1024; // 1.024.000 B

const LOTE_6_SPEC = {
  loteId: 'lote-6-streetview-lab',
  nodo: 'federado-3-nodos',
  version: '0.7.0-svlab.r1',
  descripcion:
    'Laboratorio Street View de evolución espacial temporal (Google Maps + Street View + Gemini Multimodal + Firestore + Auth + GeoJSON SRID 4326)',
  archivos: [
    { relPath: 'package.json', description: 'Dependencias y scripts dev/start/build/lint actualizados' },
    { relPath: '.env.example', description: 'Plantilla de variables de entorno sin secretos' },
    { relPath: 'metadata.json', description: 'Metadatos de aplicación DELocalSoy.AR' },
    { relPath: 'index.html', description: 'HTML raíz sincronizado con metadatos' },
    { relPath: 'server.ts', description: 'Servidor Express + proxy Street View Metadata/Static + evaluación/comparación Gemini' },
    { relPath: 'firebase-blueprint.json', description: 'Esquema canónico Firestore de puntos y auditorías espaciales' },
    { relPath: 'firestore.rules', description: 'Reglas de seguridad Firestore endurecidas (8 Pilares)' },
    { relPath: 'eslint.config.mjs', description: 'Configuración ESLint para validación de reglas Firestore' },
    { relPath: 'security_spec.md', description: 'Especificación de seguridad y privacidad territorial' },
    { relPath: 'src/vite-env.d.ts', description: 'Declaraciones de tipos Vite para import.meta.env' },
    { relPath: 'src/main.tsx', description: 'Punto de entrada React con FirebaseProvider y defensa de cuota Maps' },
    { relPath: 'src/App.tsx', description: 'Navegación principal con pestaña Laboratorio Street View y centro SIN TAR' },
    { relPath: 'src/lib/firebase.ts', description: 'Inicialización Firebase Auth & Firestore y manejo de errores' },
    { relPath: 'src/components/common/FirebaseContext.tsx', description: 'Contexto Firebase Auth y TerritorialErrorBoundary' },
    { relPath: 'src/components/streetview-lab/streetViewLabData.ts', description: 'Alineación Visión/Misión/Objetivos, puntos semilla, SHA-256 y GeoJSON' },
    { relPath: 'src/components/streetview-lab/StreetViewMapAndPano.tsx', description: 'Mapa interactivo, StreetViewPanorama histórico y buscador Places' },
    { relPath: 'src/components/streetview-lab/StreetViewLabDashboard.tsx', description: 'Tablero principal del Laboratorio Street View y registro en nube' },
    { relPath: 'scripts/aterrizar-lote-streetview-lab-sin-tar.mjs', description: 'Script aterrizador idempotente con verificación SHA-256' },
  ],
};

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function calculateChecksums(buffer) {
  return {
    sha256: crypto.createHash('sha256').update(buffer).digest('hex'),
    md5: crypto.createHash('md5').update(buffer).digest('hex'),
    sizeBytes: buffer.length,
  };
}

export function exportarLote6SinTar() {
  console.log('================================================================');
  console.log(' DELocalSoy.AR — Exportador Lote 6 Laboratorio Street View (SIN TAR)');
  console.log('================================================================');
  ensureDir(EXPORTS_DIR);

  const manifest = {
    loteId: LOTE_6_SPEC.loteId,
    nodo: LOTE_6_SPEC.nodo,
    version: LOTE_6_SPEC.version,
    descripcion: LOTE_6_SPEC.descripcion,
    generatedAt: new Date().toISOString(),
    protocolo: 'NCAP-R2-SIN-TAR-V1',
    maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
    archivos: [],
    resumen: {
      totalArchivos: 0,
      totalBytes: 0,
      todosBajoLimite1MB: true,
    },
  };

  const bundlePayload = {};
  const sha256Lines = [];
  const md5Lines = [];

  for (const item of LOTE_6_SPEC.archivos) {
    const fullSourcePath = path.join(ROOT_DIR, item.relPath);
    if (!fs.existsSync(fullSourcePath)) {
      throw new Error(`[ERROR] Falta archivo requerido para exportar: ${item.relPath}`);
    }

    const contentStr = fs.readFileSync(fullSourcePath, 'utf8');
    const buf = Buffer.from(contentStr, 'utf8');
    const chk = calculateChecksums(buf);

    if (chk.sizeBytes > MAX_FILE_SIZE_BYTES) {
      manifest.resumen.todosBajoLimite1MB = false;
      throw new Error(`[ERROR] Archivo ${item.relPath} excede 1.024.000 B (${chk.sizeBytes} B)`);
    }

    manifest.archivos.push({
      relPath: item.relPath,
      exportedFileName: path.basename(item.relPath),
      description: item.description,
      sizeBytes: chk.sizeBytes,
      sha256: chk.sha256,
      md5: chk.md5,
    });

    bundlePayload[item.relPath] = {
      contentUtf8: contentStr,
      contentBase64: buf.toString('base64'),
      sizeBytes: chk.sizeBytes,
      sha256: chk.sha256,
      md5: chk.md5,
    };

    sha256Lines.push(`${chk.sha256}  ${item.relPath}`);
    md5Lines.push(`${chk.md5}  ${item.relPath}`);

    manifest.resumen.totalArchivos++;
    manifest.resumen.totalBytes += chk.sizeBytes;
    console.log(`  [OK] ${item.relPath} -> ${chk.sizeBytes} B (SHA256: ${chk.sha256.slice(0, 12)}...)`);
  }

  const manifestPath = path.join(EXPORTS_DIR, 'lote-6-streetview-lab.manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  const bundlePath = path.join(EXPORTS_DIR, 'lote-6-streetview-lab.bundle.json');
  fs.writeFileSync(
    bundlePath,
    JSON.stringify({ manifest, payload: bundlePayload }, null, 2),
    'utf8'
  );
  const bundleSize = fs.statSync(bundlePath).size;
  if (bundleSize > MAX_FILE_SIZE_BYTES) {
    throw new Error(`[ERROR] El bundle JSON excede 1.024.000 B (${bundleSize} B)`);
  }

  const sha256Path = path.join(EXPORTS_DIR, 'lote-6-streetview-lab-checksums.sha256');
  fs.writeFileSync(sha256Path, sha256Lines.join('\n') + '\n', 'utf8');

  const md5Path = path.join(EXPORTS_DIR, 'lote-6-streetview-lab-checksums.md5');
  fs.writeFileSync(md5Path, md5Lines.join('\n') + '\n', 'utf8');

  console.log(`  [OK] Bundle: exports/lote-6-streetview-lab.bundle.json (${bundleSize} B < 1.024.000 B)`);
  console.log(`  [OK] Total: ${manifest.resumen.totalBytes} B en ${manifest.resumen.totalArchivos} archivos.`);
  return { manifest, bundlePath };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  exportarLote6SinTar();
}
