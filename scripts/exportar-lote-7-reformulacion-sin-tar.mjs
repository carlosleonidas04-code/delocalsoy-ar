#!/usr/bin/env node
/**
 * scripts/exportar-lote-7-reformulacion-sin-tar.mjs
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Lote 7: Reformulación Integral & Acople GitHub/Vibe
 * -----------------------------------------------------------------------------
 * Exportador Determinístico SIN TAR (Protocolo NCAP-R2-SIN-TAR-V1 / ADR-033).
 * Excluye secretos (.env, claves), node_modules y dist; verifica < 1 MB por archivo.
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

export const LOTE_7_SPEC = {
  loteId: 'lote-7-reformulacion-integral',
  nodo: 'federado-3-nodos',
  version: '0.8.0-atlas.vibe.r1',
  descripcion:
    'Reformulación integral DELocalSoy.AR (Atlas Vivo, Vidriera Local, Rutas y Lab IA, Observatorio y Acople Real GitHub/Vibe · SRID 4326)',
  archivos: [
    { relPath: 'package.json', scope: 'config', description: 'Dependencias y scripts del applet' },
    { relPath: '.env.example', scope: 'config', description: 'Variables de entorno servidor sin secretos (Maps, Gemini, GitHub)' },
    { relPath: 'metadata.json', scope: 'config', description: 'Metadatos canónicos DELocalSoy.AR' },
    { relPath: 'tsconfig.json', scope: 'config', description: 'Configuración TypeScript frontend y contratos' },
    { relPath: 'index.html', scope: 'design', description: 'HTML raíz con tipografía editorial Fraunces + Plus Jakarta Sans + JetBrains Mono' },
    { relPath: 'src/index.css', scope: 'design', description: 'Tokens Atlas Editorial claro, WCAG AAA alto contraste y focus-visible' },
    { relPath: 'server.ts', scope: 'logic', description: 'Servidor Express: Street View + Gemini + Exportación SIN TAR + Proxy GitHub REST' },
    { relPath: 'firebase-blueprint.json', scope: 'governance', description: 'Esquema Firestore incluyendo TerritorialReport, RelayInquiry y SessionCheckpoint' },
    { relPath: 'firestore.rules', scope: 'governance', description: 'Reglas Firestore endurecidas (8 Pilares + SessionCheckpoint)' },
    { relPath: 'security_spec.md', scope: 'governance', description: 'Invariantes de seguridad y matriz adversaria' },
    { relPath: 'packages/contracts/src/index.ts', scope: 'contracts', description: 'Contratos NCAP-R2, nodos federados y tipo NodoId' },
    { relPath: 'src/App.tsx', scope: 'logic', description: 'Shell 3 zonas con navegación de 5 espacios y enrutamiento hash bidireccional' },
    { relPath: 'src/data/territorialCatalog.ts', scope: 'logic', description: 'Catálogo unificado Capital, Caucete, VIG, rutas y detector Anti-PII' },
    { relPath: 'src/data/labModulesCatalog.ts', scope: 'logic', description: 'Catálogo verificado M-ALUVIÓN, M-ZONDA, M-CUENCAS, Donut, HQSL, Zwicky 12×66, DPV, Salud y Mapa de Rutas' },
    { relPath: 'src/components/common/HonestStateSignal.tsx', scope: 'design', description: 'Señal epistémica de 4 canales independientes (ADR-034)' },
    { relPath: 'src/components/common/PlacesSearchInput.tsx', scope: 'logic', description: 'Buscador Places API (New) con token de sesión' },
    { relPath: 'src/components/atlas/AtlasVivoView.tsx', scope: 'logic', description: 'Espacio Atlas Vivo unificado y bitácora Firestore' },
    { relPath: 'src/components/vidriera/VidrieraLocalView.tsx', scope: 'logic', description: 'Vidriera Local, Matriz de Confianza y Relay Firestore' },
    { relPath: 'src/components/rutas-lab/RutasYLabView.tsx', scope: 'logic', description: 'Circuitos patrimoniales Routes API y estación Achango MHN' },
    { relPath: 'src/components/lab/LaboratorioIntegralView.tsx', scope: 'logic', description: 'Hub unificado del Laboratorio Integral con hash sub-routing (#lab/*)' },
    { relPath: 'src/components/lab/LabRiesgosYCuencasModule.tsx', scope: 'logic', description: 'Módulos M-ALUVIÓN, M-ZONDA (null≠0) y M-CUENCAS' },
    { relPath: 'src/components/lab/LabGisYDonutModule.tsx', scope: 'logic', description: 'Laboratorio GIS C6 + Simulador ADR-069 K-Anonimato (k=5) + M-DONUT y M-HQSL' },
    { relPath: 'src/components/lab/LabMorfologicoYTerritorioModule.tsx', scope: 'logic', description: 'Matriz Morfológica Zwicky 12×66 pares C(12,2), Corredores, DPV y Salud Urbana' },
    { relPath: 'src/components/lab/LabComunidadYEstacionesModule.tsx', scope: 'logic', description: 'PPS, Mediadores, Copiloto IA Ético Tripartito, 5 Estaciones y Auditoría de Rutas' },
    { relPath: 'src/components/observatorio/ObservatorioView.tsx', scope: 'logic', description: 'Observatorio epistémico, contratos, archivo portable y acople GitHub' },
    { relPath: 'src/components/observatorio/AcopleGitHubPanel.tsx', scope: 'logic', description: 'Panel de fortalecimiento de sesiones y acople real GitHub/Vibe con diagnóstico Fine-Grained PAT' },
    { relPath: 'scripts/exportar-lote-7-reformulacion-sin-tar.mjs', scope: 'governance', description: 'Exportador SIN TAR Lote 7' },
    { relPath: 'scripts/aterrizar-lote-7-reformulacion-sin-tar.mjs', scope: 'governance', description: 'Aterrizador verificador SHA-256 Lote 7' },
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

export function exportarLote7SinTar() {
  console.log('================================================================');
  console.log(' DELocalSoy.AR — Exportador Lote 7 Reformulación + Acople Vibe');
  console.log('================================================================');
  ensureDir(EXPORTS_DIR);

  const manifest = {
    loteId: LOTE_7_SPEC.loteId,
    nodo: LOTE_7_SPEC.nodo,
    version: LOTE_7_SPEC.version,
    descripcion: LOTE_7_SPEC.descripcion,
    generatedAt: new Date().toISOString(),
    protocolo: 'NCAP-R2-SIN-TAR-V1',
    maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
    archivos: [],
    compuertas: {
      requiereLabelR9: false,
      rutasCodeownersTocadas: [],
      requiereMixtoR9: false,
    },
    resumen: {
      totalArchivos: 0,
      totalBytes: 0,
      todosBajoLimite1MB: true,
    },
  };

  const bundlePayload = {};
  const sha256Lines = [];
  const md5Lines = [];
  let hasDesign = false;
  let hasLogic = false;

  for (const item of LOTE_7_SPEC.archivos) {
    const fullSourcePath = path.join(ROOT_DIR, item.relPath);
    if (!fs.existsSync(fullSourcePath)) {
      throw new Error(`[ERROR] Falta archivo requerido para Lote 7: ${item.relPath}`);
    }

    const contentStr = fs.readFileSync(fullSourcePath, 'utf8');
    const buf = Buffer.from(contentStr, 'utf8');
    const chk = calculateChecksums(buf);

    if (chk.sizeBytes > MAX_FILE_SIZE_BYTES) {
      manifest.resumen.todosBajoLimite1MB = false;
      throw new Error(`[ERROR] Archivo ${item.relPath} excede 1.024.000 B (${chk.sizeBytes} B)`);
    }

    if (item.scope === 'design') hasDesign = true;
    if (item.scope === 'logic' || item.scope === 'contracts') hasLogic = true;
    if (
      item.relPath === 'firestore.rules' ||
      item.relPath.startsWith('.github/') ||
      item.relPath.startsWith('scripts/')
    ) {
      manifest.compuertas.requiereLabelR9 = true;
      manifest.compuertas.rutasCodeownersTocadas.push(item.relPath);
    }

    manifest.archivos.push({
      relPath: item.relPath,
      exportedFileName: path.basename(item.relPath),
      scope: item.scope,
      description: item.description,
      sizeBytes: chk.sizeBytes,
      sha256: chk.sha256,
      md5: chk.md5,
    });

    bundlePayload[item.relPath] = {
      contentUtf8: contentStr,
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

  manifest.compuertas.requiereMixtoR9 = hasDesign && hasLogic;

  const manifestSha = crypto
    .createHash('sha256')
    .update(sha256Lines.join('\n'))
    .digest('hex');
  manifest.resumen.loteDigestSha256 = manifestSha;

  const manifestPath = path.join(EXPORTS_DIR, 'lote-7-reformulacion.manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');

  const bundlePath = path.join(EXPORTS_DIR, 'lote-7-reformulacion.bundle.json');
  fs.writeFileSync(
    bundlePath,
    JSON.stringify({ manifest, payload: bundlePayload }, null, 2),
    'utf8'
  );

  const bundleSize = fs.statSync(bundlePath).size;
  if (bundleSize > MAX_FILE_SIZE_BYTES) {
    throw new Error(`[ERROR] Bundle Lote 7 excede 1.024.000 B (${bundleSize} B)`);
  }

  fs.writeFileSync(
    path.join(EXPORTS_DIR, 'lote-7-reformulacion-checksums.sha256'),
    sha256Lines.join('\n') + '\n',
    'utf8'
  );
  fs.writeFileSync(
    path.join(EXPORTS_DIR, 'lote-7-reformulacion-checksums.md5'),
    md5Lines.join('\n') + '\n',
    'utf8'
  );

  console.log(`  [OK] Digest Lote 7: ${manifestSha}`);
  console.log(`  [OK] Bundle: exports/lote-7-reformulacion.bundle.json (${bundleSize} B)`);
  return { manifest, bundlePath };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  exportarLote7SinTar();
}
