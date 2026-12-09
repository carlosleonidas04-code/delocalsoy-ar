import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ROOT_DIR } from '../lib/paths.ts';

const ALLOWED_LOTE_6_EXPORTS = new Map<string, { filePath: string; contentType: string }>([
  ['lote-6-streetview-lab.bundle.json', { filePath: path.resolve(ROOT_DIR, 'exports', 'lote-6-streetview-lab.bundle.json'), contentType: 'application/json; charset=utf-8' }],
  ['lote-6-streetview-lab.manifest.json', { filePath: path.resolve(ROOT_DIR, 'exports', 'lote-6-streetview-lab.manifest.json'), contentType: 'application/json; charset=utf-8' }],
  ['lote-6-streetview-lab-checksums.sha256', { filePath: path.resolve(ROOT_DIR, 'exports', 'lote-6-streetview-lab-checksums.sha256'), contentType: 'text/plain; charset=utf-8' }],
  ['lote-6-streetview-lab-checksums.md5', { filePath: path.resolve(ROOT_DIR, 'exports', 'lote-6-streetview-lab-checksums.md5'), contentType: 'text/plain; charset=utf-8' }],
  ['aterrizar-lote-streetview-lab-sin-tar.mjs', { filePath: path.resolve(ROOT_DIR, 'scripts', 'aterrizar-lote-streetview-lab-sin-tar.mjs'), contentType: 'application/javascript; charset=utf-8' }],
]);

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function computeCrc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const EXCLUDED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.gmp_cache',
  '.aistudio',
  '.next',
  '.cache',
]);

const EXCLUDED_FILES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  '.env.development',
  '.DS_Store',
]);

function collectProjectFiles(
  dir: string,
  baseDir: string,
  out: Array<{ relPath: string; fullPath: string }>
): void {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      collectProjectFiles(path.join(dir, entry.name), baseDir, out);
    } else if (entry.isFile()) {
      if (EXCLUDED_FILES.has(entry.name)) continue;
      if (entry.name.endsWith('.pem') || entry.name.endsWith('.key')) continue;
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(baseDir, fullPath).split(path.sep).join('/');
      out.push({ relPath, fullPath });
    }
  }
}

function buildZipBuffer(files: Array<{ relPath: string; fullPath: string }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  for (const file of files) {
    const raw = fs.readFileSync(file.fullPath);
    const compressed = zlib.deflateRawSync(raw);
    const useDeflate = compressed.length < raw.length;
    const payload = useDeflate ? compressed : raw;
    const method = useDeflate ? 8 : 0;
    const crc = computeCrc32(raw);
    const nameBuf = Buffer.from(file.relPath, 'utf8');

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    localParts.push(localHeader, nameBuf, payload);
    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralDirBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirBuf, eocd]);
}

export const LOTE_7_MAX_FILE_BYTES = 1024 * 1024;

const LOTE_7_FILES: Array<{
  relPath: string;
  scope: 'config' | 'design' | 'logic' | 'contracts' | 'governance';
  description: string;
}> = [
  { relPath: 'package.json', scope: 'config', description: 'Dependencias y scripts del applet' },
  { relPath: '.env.example', scope: 'config', description: 'Variables de entorno servidor sin secretos (Maps, Gemini, GitHub)' },
  { relPath: 'metadata.json', scope: 'config', description: 'Metadatos canónicos DELocalSoy.AR' },
  { relPath: 'tsconfig.json', scope: 'config', description: 'Configuración TypeScript frontend y contratos' },
  { relPath: 'index.html', scope: 'design', description: 'HTML raíz con tipografía editorial Fraunces + Plus Jakarta Sans + JetBrains Mono' },
  { relPath: 'src/index.css', scope: 'design', description: 'Tokens Atlas Editorial claro, WCAG AAA alto contraste y focus-visible' },
  { relPath: 'server.ts', scope: 'logic', description: 'Entrada Express modular y montaje de routers y Vite' },
  { relPath: 'server/lib/paths.ts', scope: 'logic', description: 'Resolución canónica de ruta raíz para módulos servidor' },
  { relPath: 'server/lib/gemini.ts', scope: 'logic', description: 'Cliente Gemini servidor y parseo estructurado seguro' },
  { relPath: 'server/lib/maps.ts', scope: 'logic', description: 'Helper Maps API Key y fetch Street View transitorio' },
  { relPath: 'server/routes/streetview.ts', scope: 'logic', description: 'Router metadatos Street View' },
  { relPath: 'server/routes/spatialAnalysis.ts', scope: 'logic', description: 'Router evaluación espacial y comparación temporal Gemini' },
  { relPath: 'server/routes/exports.ts', scope: 'logic', description: 'Router exportación ZIP, Lote 6 y Lote 7 SIN TAR' },
  { relPath: 'server/routes/githubAcople.ts', scope: 'logic', description: 'Router proxy REST GitHub y despacho Acople Vibe' },
  { relPath: 'server/routes/lab.ts', scope: 'logic', description: 'Router auditoría de rutas monorepo y síntesis ética Gemini' },
  { relPath: 'firebase-blueprint.json', scope: 'governance', description: 'Esquema Firestore incluyendo TerritorialReport, RelayInquiry y SessionCheckpoint' },
  { relPath: 'firestore.rules', scope: 'governance', description: 'Reglas Firestore endurecidas (8 Pilares + SessionCheckpoint)' },
  { relPath: 'security_spec.md', scope: 'governance', description: 'Invariantes de seguridad y matriz adversaria' },
  { relPath: 'packages/contracts/src/index.ts', scope: 'contracts', description: 'Contratos NCAP-R2, nodos federados y tipo NodoId' },
  { relPath: 'src/App.tsx', scope: 'logic', description: 'Shell 3 zonas, router hash bidireccional y navegación de 5 espacios' },
  { relPath: 'src/data/territorialCatalog.ts', scope: 'logic', description: 'Catálogo unificado Capital, Caucete, VIG, rutas y detector Anti-PII' },
  { relPath: 'src/data/labModulesCatalog.ts', scope: 'logic', description: 'Catálogo completo Lab: Aluvión, Zonda, Cuencas, Donut, HQSL, Morfológico 12D/66 pares y Mapa de Rutas' },
  { relPath: 'src/components/common/HonestStateSignal.tsx', scope: 'design', description: 'Señal epistémica de 4 canales independientes (ADR-034)' },
  { relPath: 'src/components/common/PlacesSearchInput.tsx', scope: 'logic', description: 'Buscador Places API (New) con token de sesión y navegación por teclado' },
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
];

export function computeLote7Package() {
  const archivos: Array<{
    relPath: string;
    exportedFileName: string;
    scope: string;
    description: string;
    sizeBytes: number;
    sha256: string;
    md5: string;
  }> = [];
  const payload: Record<
    string,
    { contentUtf8: string; sizeBytes: number; sha256: string; md5: string }
  > = {};
  const sha256Lines: string[] = [];
  const md5Lines: string[] = [];
  const rutasCodeownersTocadas: string[] = [];
  let hasDesign = false;
  let hasLogic = false;
  let totalBytes = 0;

  for (const item of LOTE_7_FILES) {
    const targetPath = path.resolve(ROOT_DIR, item.relPath);
    if (!targetPath.startsWith(ROOT_DIR + path.sep) || !fs.existsSync(targetPath)) {
      continue;
    }
    const contentUtf8 = fs.readFileSync(targetPath, 'utf8');
    const buf = Buffer.from(contentUtf8, 'utf8');
    if (buf.length > LOTE_7_MAX_FILE_BYTES) {
      continue;
    }
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const md5 = crypto.createHash('md5').update(buf).digest('hex');

    if (item.scope === 'design') hasDesign = true;
    if (item.scope === 'logic' || item.scope === 'contracts') hasLogic = true;
    if (
      item.relPath === 'firestore.rules' ||
      item.relPath.startsWith('.github/') ||
      item.relPath.startsWith('scripts/')
    ) {
      rutasCodeownersTocadas.push(item.relPath);
    }

    archivos.push({
      relPath: item.relPath,
      exportedFileName: path.basename(item.relPath),
      scope: item.scope,
      description: item.description,
      sizeBytes: buf.length,
      sha256,
      md5,
    });
    payload[item.relPath] = {
      contentUtf8,
      sizeBytes: buf.length,
      sha256,
      md5,
    };
    sha256Lines.push(`${sha256}  ${item.relPath}`);
    md5Lines.push(`${md5}  ${item.relPath}`);
    totalBytes += buf.length;
  }

  const loteDigestSha256 = crypto
    .createHash('sha256')
    .update(sha256Lines.join('\n'))
    .digest('hex');

  const manifest = {
    loteId: 'lote-7-reformulacion-integral',
    nodo: 'federado-3-nodos',
    version: '0.8.0-atlas.vibe.r1',
    descripcion:
      'Reformulación integral DELocalSoy.AR (Atlas Vivo, Vidriera Local, Rutas y Lab IA, Observatorio y Acople Real GitHub/Vibe · SRID 4326)',
    generatedAt: new Date().toISOString(),
    protocolo: 'NCAP-R2-SIN-TAR-V1',
    maxFileSizeBytes: LOTE_7_MAX_FILE_BYTES,
    archivos,
    compuertas: {
      requiereLabelR9: rutasCodeownersTocadas.length > 0,
      rutasCodeownersTocadas,
      requiereMixtoR9: hasDesign && hasLogic,
    },
    resumen: {
      totalArchivos: archivos.length,
      totalBytes,
      todosBajoLimite1MB: true,
      loteDigestSha256,
    },
  };

  return {
    manifest,
    payload,
    sha256Text: sha256Lines.join('\n') + '\n',
    md5Text: md5Lines.join('\n') + '\n',
  };
}

export function createExportsRouter(): Router {
  const router = Router();

  router.get('/api/export/lote-6/:artifact', (req, res) => {
    const entry = ALLOWED_LOTE_6_EXPORTS.get(req.params.artifact);
    if (!entry || !fs.existsSync(entry.filePath)) {
      res.status(404).json({ error: 'Artefacto de exportación Lote 6 no encontrado.' });
      return;
    }
    const downloadMode = req.query.download === '1';
    res.setHeader('Content-Type', entry.contentType);
    if (downloadMode) {
      res.setHeader('Content-Disposition', `attachment; filename="${req.params.artifact}"`);
    }
    res.sendFile(entry.filePath);
  });

  router.get('/api/export/proyecto-completo.zip', (_req, res) => {
    try {
      const files: Array<{ relPath: string; fullPath: string }> = [];
      collectProjectFiles(ROOT_DIR, ROOT_DIR, files);
      const zipBuffer = buildZipBuffer(files);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="delocalsoy-ar-streetview-lab.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      res.send(zipBuffer);
    } catch (err) {
      console.error('Error generando ZIP del proyecto:', err);
      res.status(500).json({ error: 'No se pudo empaquetar el archivo ZIP del proyecto.' });
    }
  });

  router.get('/api/export/lote-7/:artifact', (req, res) => {
    try {
      const artifact = req.params.artifact;
      const downloadMode = req.query.download === '1';
      const data = computeLote7Package();

      if (artifact === 'lote-7-reformulacion.manifest.json') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (downloadMode) {
          res.setHeader('Content-Disposition', 'attachment; filename="lote-7-reformulacion.manifest.json"');
        }
        res.send(JSON.stringify(data.manifest, null, 2));
        return;
      }
      if (artifact === 'lote-7-reformulacion.bundle.json') {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (downloadMode) {
          res.setHeader('Content-Disposition', 'attachment; filename="lote-7-reformulacion.bundle.json"');
        }
        res.send(JSON.stringify({ manifest: data.manifest, payload: data.payload }, null, 2));
        return;
      }
      if (artifact === 'lote-7-reformulacion-checksums.sha256') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        if (downloadMode) {
          res.setHeader('Content-Disposition', 'attachment; filename="lote-7-reformulacion-checksums.sha256"');
        }
        res.send(data.sha256Text);
        return;
      }
      if (artifact === 'lote-7-reformulacion-checksums.md5') {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        if (downloadMode) {
          res.setHeader('Content-Disposition', 'attachment; filename="lote-7-reformulacion-checksums.md5"');
        }
        res.send(data.md5Text);
        return;
      }
      if (artifact === 'aterrizar-lote-7-reformulacion-sin-tar.mjs') {
        const scriptPath = path.resolve(ROOT_DIR, 'scripts', 'aterrizar-lote-7-reformulacion-sin-tar.mjs');
        if (!fs.existsSync(scriptPath)) {
          res.status(404).json({ error: 'Aterrizador Lote 7 no encontrado.' });
          return;
        }
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        if (downloadMode) {
          res.setHeader('Content-Disposition', 'attachment; filename="aterrizar-lote-7-reformulacion-sin-tar.mjs"');
        }
        res.sendFile(scriptPath);
        return;
      }
      res.status(404).json({ error: 'Artefacto Lote 7 no reconocido.' });
    } catch (err) {
      console.error('Error generando artefacto Lote 7:', err);
      res.status(500).json({ error: 'No se pudo generar el artefacto SIN TAR Lote 7.' });
    }
  });

  return router;
}
