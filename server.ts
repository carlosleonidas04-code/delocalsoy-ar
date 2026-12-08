import express from 'express';
import fs from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '12mb' }));

function getMapsApiKey(): string | undefined {
  return process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY no configurada en el entorno del servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const MetadataQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  pano: z.string().min(1).max(128).optional(),
  radius: z.coerce.number().int().min(10).max(500).default(75),
});

app.get('/api/streetview/metadata', async (req, res) => {
  const parsed = MetadataQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: 'Parámetros inválidos para consulta de metadatos Street View.' });
    return;
  }

  const mapsKey = getMapsApiKey();
  if (!mapsKey) {
    res.status(503).json({ error: 'Clave de Google Maps Platform no disponible en el servidor.' });
    return;
  }

  const { lat, lng, pano, radius } = parsed.data;
  if (!pano && (lat === undefined || lng === undefined)) {
    res.status(400).json({ error: 'Debe proporcionar coordenadas (lat, lng) o un panoId.' });
    return;
  }

  try {
    const params = new URLSearchParams();
    if (pano) {
      params.append('pano', pano);
    } else {
      params.append('location', `${lat},${lng}`);
      params.append('radius', String(radius));
    }
    params.append('key', mapsKey);
    params.append('solution_id', 'gmp_mcp_codeassist_v1_aistudio');

    const response = await fetch(
      `https://maps.googleapis.com/maps/api/streetview/metadata?${params.toString()}`,
      {
        headers: {
          'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
        },
      }
    );

    if (response.status === 429) {
      res.status(429).json({
        error: 'Se alcanzó el límite de cuota de Google Maps Platform.',
        code: 'RESOURCE_EXHAUSTED',
      });
      return;
    }

    const data = await response.json();
    res.json({
      status: data.status || 'UNKNOWN_ERROR',
      panoId: data.pano_id || null,
      date: data.date || null,
      location: data.location || null,
      copyright: data.copyright || null,
    });
  } catch (err) {
    console.error('Error consultando metadata de Street View:', err);
    res.status(502).json({ error: 'No se pudo consultar la disponibilidad de Street View.' });
  }
});

interface TransientFrameResult {
  mimeType: string;
  base64Data: string;
}

async function fetchTransientStreetViewFrame(opts: {
  lat?: number;
  lng?: number;
  panoId?: string;
  heading: number;
  pitch: number;
  fov: number;
  mapsKey: string;
}): Promise<TransientFrameResult | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/streetview');
  url.searchParams.append('size', '640x400');
  if (opts.panoId) {
    url.searchParams.append('pano', opts.panoId);
  } else if (opts.lat !== undefined && opts.lng !== undefined) {
    url.searchParams.append('location', `${opts.lat},${opts.lng}`);
  } else {
    return null;
  }
  url.searchParams.append('heading', String(Math.max(0, Math.min(360, opts.heading))));
  url.searchParams.append('pitch', String(Math.max(-90, Math.min(90, opts.pitch))));
  url.searchParams.append('fov', String(Math.max(10, Math.min(120, opts.fov))));
  url.searchParams.append('return_error_code', 'true');
  url.searchParams.append('key', opts.mapsKey);
  url.searchParams.append('solution_id', 'gmp_mcp_codeassist_v1_aistudio');

  const response = await fetch(url.toString(), {
    headers: {
      'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
    },
  });

  if (response.status === 429) {
    throw new Error('GMP_QUOTA_EXCEEDED');
  }
  if (!response.ok) {
    return null;
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';
  if (!contentType.startsWith('image/')) {
    return null;
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    mimeType: contentType,
    base64Data: buffer.toString('base64'),
  };
}

function parseDataUrlImage(dataUrl?: string): TransientFrameResult | null {
  if (!dataUrl) return null;
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  return {
    mimeType: match[1],
    base64Data: match[2],
  };
}

const EvaluateRequestSchema = z.object({
  pointName: z.string().min(2).max(160),
  nodoNombre: z.string().min(2).max(120),
  subnodoNombre: z.string().min(2).max(120),
  categoria: z.string().min(2).max(60),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  panoId: z.string().max(128).optional(),
  captureDate: z.string().max(32).optional(),
  heading: z.number().min(0).max(360).default(0),
  pitch: z.number().min(-90).max(90).default(0),
  fov: z.number().min(10).max(120).default(90),
  fieldImageDataUrl: z.string().max(8_000_000).optional(),
});

const EvaluationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    scoreFachadasYArbolado: {
      type: Type.NUMBER,
      description: 'Puntaje 0 a 100 para estado de fachadas, arbolado urbano y veredas.',
    },
    scoreDinamicaComercial: {
      type: Type.NUMBER,
      description: 'Puntaje 0 a 100 para vitalidad comercial, cartelería y frentes de locales.',
    },
    scoreUsoSueloYDensidad: {
      type: Type.NUMBER,
      description: 'Puntaje 0 a 100 para uso del suelo, consolidación edilicia y densidad urbana/rural.',
    },
    scoreAccesibilidadYMobiliario: {
      type: Type.NUMBER,
      description: 'Puntaje 0 a 100 para accesibilidad peatonal, rampas, luminarias, mobiliario y señalética.',
    },
    observacionesDimensiones: {
      type: Type.OBJECT,
      properties: {
        fachadasYArbolado: { type: Type.STRING },
        dinamicaComercial: { type: Type.STRING },
        usoSueloYDensidad: { type: Type.STRING },
        accesibilidadYMobiliario: { type: Type.STRING },
      },
      required: [
        'fachadasYArbolado',
        'dinamicaComercial',
        'usoSueloYDensidad',
        'accesibilidadYMobiliario',
      ],
    },
    aiSummary: {
      type: Type.STRING,
      description: 'Síntesis técnica objetiva en español de la valoración espacial observada.',
    },
    missionAlignmentNotes: {
      type: Type.STRING,
      description: 'Análisis de cómo este espacio contribuye a la Visión, Misión y Objetivos de DELocalSoy.AR.',
    },
    alignedPillars: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Entre 1 y 4 pilares de DELocalSoy.AR vinculados (ej. Vitalidad Económica Barrial, Infraestructura Verde y Sombra, Accesibilidad y Espacio Cívico, Patrimonio e Identidad Territorial).',
    },
  },
  required: [
    'scoreFachadasYArbolado',
    'scoreDinamicaComercial',
    'scoreUsoSueloYDensidad',
    'scoreAccesibilidadYMobiliario',
    'observacionesDimensiones',
    'aiSummary',
    'missionAlignmentNotes',
    'alignedPillars',
  ],
};

app.post('/api/spatial-analysis/evaluate', async (req, res) => {
  const parsed = EvaluateRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Datos de entrada inválidos para la valoración espacial.' });
    return;
  }

  const mapsKey = getMapsApiKey();
  if (!mapsKey) {
    res.status(503).json({ error: 'Clave de Google Maps Platform no disponible en el servidor.' });
    return;
  }

  const input = parsed.data;

  try {
    const uploadedFrame = parseDataUrlImage(input.fieldImageDataUrl);
    const svFrame = await fetchTransientStreetViewFrame({
      lat: input.lat,
      lng: input.lng,
      panoId: input.panoId || undefined,
      heading: input.heading,
      pitch: input.pitch,
      fov: input.fov,
      mapsKey,
    });

    if (!svFrame && !uploadedFrame) {
      res.status(422).json({
        error:
          'No hay cobertura de imagen Street View en este punto exacto ni se adjuntó captura de campo. Selecciona un eje vial cercano en el mapa o adjunta una foto territorial.',
      });
      return;
    }

    const ai = getGeminiClient();
    const parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> = [];

    if (svFrame) {
      parts.push({
        inlineData: {
          mimeType: svFrame.mimeType,
          data: svFrame.base64Data,
        },
      });
    }
    if (uploadedFrame) {
      parts.push({
        inlineData: {
          mimeType: uploadedFrame.mimeType,
          data: uploadedFrame.base64Data,
        },
      });
    }

    const promptText = `Eres un auditor urbano y geoespacial del laboratorio territorial DELocalSoy.AR (San Juan, Argentina · Protocolo NCAP-R2 · SRID 4326).
Analiza la imagen proporcionada del espacio territorial:
- Lugar: ${input.pointName} (${input.categoria})
- Nodo / Subnodo: ${input.nodoNombre} · ${input.subnodoNombre}
- Coordenadas WGS-84: ${input.lat.toFixed(6)}, ${input.lng.toFixed(6)}
- Rumbo (heading): ${input.heading}° · Pitch: ${input.pitch}° · FOV: ${input.fov}°
- Fecha de captura referenciada: ${input.captureDate || 'Actual / Relevo en campo'}

Contexto estratégico de DELocalSoy.AR:
- Visión: Soberanía territorial abierta y federada con evidencia empírica auditable.
- Misión: Articular comercios barriales de proximidad, espacios públicos cívicos, infraestructura verde y patrimonio local con transparencia epistémica.
- Objetivos: Valorar objetivamente la calidad del entorno construido, visibilizar brechas de accesibilidad o arbolado, potenciar circuitos comerciales de proximidad y proteger el patrimonio.

Evalúa estrictamente lo visible en la escena (sin inventar elementos ausentes) en los 4 ejes cuantitativos (0 a 100):
1. Fachadas, arbolado urbano y estado de veredas.
2. Dinámica comercial, carteles y frentes de locales.
3. Uso del suelo, densidad y transformación edilicia.
4. Accesibilidad, mobiliario urbano y señalética.`;

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        systemInstruction:
          'Responde exclusivamente en español técnico claro, conciso y basado en evidencia visual observable. Nunca inventes comercios o infraestructura que no aparezca en la imagen.',
        responseMimeType: 'application/json',
        responseSchema: EvaluationResponseSchema,
      },
    });

    const parsedJson = JSON.parse((response.text ?? '{}').trim());
    const compositeScore = Math.round(
      ((Number(parsedJson.scoreFachadasYArbolado) || 0) +
        (Number(parsedJson.scoreDinamicaComercial) || 0) +
        (Number(parsedJson.scoreUsoSueloYDensidad) || 0) +
        (Number(parsedJson.scoreAccesibilidadYMobiliario) || 0)) /
        4
    );

    res.json({
      ...parsedJson,
      compositeScore,
      sourceMode: svFrame && uploadedFrame ? 'streetview+field' : svFrame ? 'streetview' : 'field',
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'GMP_QUOTA_EXCEEDED') {
      res.status(429).json({
        error: 'Se alcanzó el límite de cuota de Google Maps Platform.',
        code: 'RESOURCE_EXHAUSTED',
      });
      return;
    }
    console.error('Error en evaluación espacial Gemini:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Error ejecutando el análisis espacial con IA.',
    });
  }
});

const CompareRequestSchema = z.object({
  pointName: z.string().min(2).max(160),
  nodoNombre: z.string().min(2).max(120),
  subnodoNombre: z.string().min(2).max(120),
  categoria: z.string().min(2).max(60),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  basePanoId: z.string().max(128).optional(),
  baseDate: z.string().max(32),
  baseHeading: z.number().min(0).max(360),
  recentPanoId: z.string().max(128).optional(),
  recentDate: z.string().max(32),
  recentHeading: z.number().min(0).max(360),
  pitch: z.number().min(-90).max(90).default(0),
  fov: z.number().min(10).max(120).default(90),
  fieldImageDataUrl: z.string().max(8_000_000).optional(),
});

const ComparisonResponseSchema = {
  type: Type.OBJECT,
  properties: {
    scoresT0: {
      type: Type.OBJECT,
      properties: {
        fachadasYArbolado: { type: Type.NUMBER },
        dinamicaComercial: { type: Type.NUMBER },
        usoSueloYDensidad: { type: Type.NUMBER },
        accesibilidadYMobiliario: { type: Type.NUMBER },
      },
      required: [
        'fachadasYArbolado',
        'dinamicaComercial',
        'usoSueloYDensidad',
        'accesibilidadYMobiliario',
      ],
    },
    scoresT1: {
      type: Type.OBJECT,
      properties: {
        fachadasYArbolado: { type: Type.NUMBER },
        dinamicaComercial: { type: Type.NUMBER },
        usoSueloYDensidad: { type: Type.NUMBER },
        accesibilidadYMobiliario: { type: Type.NUMBER },
      },
      required: [
        'fachadasYArbolado',
        'dinamicaComercial',
        'usoSueloYDensidad',
        'accesibilidadYMobiliario',
      ],
    },
    trajectoryLabel: {
      type: Type.STRING,
      description: 'Exactamente uno de: Consolidación, Mejora progresiva, Estabilidad, Alerta de deterioro',
    },
    temporalChanges: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Lista de 2 a 5 cambios concretos detectados entre T0 y T1.',
    },
    aiSummary: {
      type: Type.STRING,
      description: 'Análisis comparativo de la evolución temporal del espacio entre T0 y T1.',
    },
    missionAlignmentNotes: {
      type: Type.STRING,
      description: 'Conclusión estratégica respecto a la Visión, Misión y Objetivos de DELocalSoy.AR.',
    },
    alignedPillars: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'scoresT0',
    'scoresT1',
    'trajectoryLabel',
    'temporalChanges',
    'aiSummary',
    'missionAlignmentNotes',
    'alignedPillars',
  ],
};

app.post('/api/spatial-analysis/compare', async (req, res) => {
  const parsed = CompareRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Datos de entrada inválidos para comparación temporal.' });
    return;
  }

  const mapsKey = getMapsApiKey();
  if (!mapsKey) {
    res.status(503).json({ error: 'Clave de Google Maps Platform no disponible en el servidor.' });
    return;
  }

  const input = parsed.data;

  try {
    const frameT0 = await fetchTransientStreetViewFrame({
      lat: input.lat,
      lng: input.lng,
      panoId: input.basePanoId || undefined,
      heading: input.baseHeading,
      pitch: input.pitch,
      fov: input.fov,
      mapsKey,
    });

    const uploadedT1 = parseDataUrlImage(input.fieldImageDataUrl);
    const frameT1 =
      uploadedT1 ||
      (await fetchTransientStreetViewFrame({
        lat: input.lat,
        lng: input.lng,
        panoId: input.recentPanoId || undefined,
        heading: input.recentHeading,
        pitch: input.pitch,
        fov: input.fov,
        mapsKey,
      }));

    if (!frameT0 || !frameT1) {
      res.status(422).json({
        error:
          'No se pudieron obtener ambas escenas (T0 y T1) para comparar. Verifica la cobertura Street View o adjunta una captura reciente de campo.',
      });
      return;
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          { text: `Escena T0 (${input.baseDate}, rumbo ${input.baseHeading}°):` },
          { inlineData: { mimeType: frameT0.mimeType, data: frameT0.base64Data } },
          {
            text: `Escena T1 (${uploadedT1 ? 'Relevo en campo actual' : input.recentDate}, rumbo ${input.recentHeading}°):`,
          },
          { inlineData: { mimeType: frameT1.mimeType, data: frameT1.base64Data } },
          {
            text: `Compara la evolución espacial y valoración entre T0 y T1 para "${input.pointName}" (${input.nodoNombre} · ${input.subnodoNombre}, WGS-84 ${input.lat.toFixed(6)}, ${input.lng.toFixed(6)}).
Evalúa ambos momentos en las 4 dimensiones (0-100):
1. Fachadas, arbolado urbano y estado de veredas.
2. Dinámica comercial, carteles y frentes de locales.
3. Uso del suelo, densidad y transformación edilicia.
4. Accesibilidad, mobiliario urbano y señalética.
Vincula los cambios con la Visión (soberanía territorial basada en evidencia), Misión (articulación de comercio barrial, espacio público y patrimonio) y Objetivos de DELocalSoy.AR.`,
          },
        ],
      },
      config: {
        systemInstruction:
          'Compara objetivamente las dos imágenes entregadas sin asumir cambios no visibles. Clasifica trajectoryLabel exactamente como "Consolidación", "Mejora progresiva", "Estabilidad" o "Alerta de deterioro".',
        responseMimeType: 'application/json',
        responseSchema: ComparisonResponseSchema,
      },
    });

    const parsedJson = JSON.parse((response.text ?? '{}').trim());
    const avg = (s: Record<string, number>) =>
      Math.round(
        ((Number(s?.fachadasYArbolado) || 0) +
          (Number(s?.dinamicaComercial) || 0) +
          (Number(s?.usoSueloYDensidad) || 0) +
          (Number(s?.accesibilidadYMobiliario) || 0)) /
          4
      );
    const compositeT0 = avg(parsedJson.scoresT0);
    const compositeT1 = avg(parsedJson.scoresT1);

    res.json({
      ...parsedJson,
      compositeT0,
      compositeT1,
      deltaComposite: compositeT1 - compositeT0,
      deltas: {
        fachadasYArbolado:
          Math.round((Number(parsedJson.scoresT1?.fachadasYArbolado) || 0) - (Number(parsedJson.scoresT0?.fachadasYArbolado) || 0)),
        dinamicaComercial:
          Math.round((Number(parsedJson.scoresT1?.dinamicaComercial) || 0) - (Number(parsedJson.scoresT0?.dinamicaComercial) || 0)),
        usoSueloYDensidad:
          Math.round((Number(parsedJson.scoresT1?.usoSueloYDensidad) || 0) - (Number(parsedJson.scoresT0?.usoSueloYDensidad) || 0)),
        accesibilidadYMobiliario:
          Math.round((Number(parsedJson.scoresT1?.accesibilidadYMobiliario) || 0) - (Number(parsedJson.scoresT0?.accesibilidadYMobiliario) || 0)),
      },
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'GMP_QUOTA_EXCEEDED') {
      res.status(429).json({
        error: 'Se alcanzó el límite de cuota de Google Maps Platform.',
        code: 'RESOURCE_EXHAUSTED',
      });
      return;
    }
    console.error('Error en comparación temporal Gemini:', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Error ejecutando la comparación temporal.',
    });
  }
});

const ALLOWED_LOTE_6_EXPORTS = new Map<string, { filePath: string; contentType: string }>([
  ['lote-6-streetview-lab.bundle.json', { filePath: path.resolve(__dirname, 'exports', 'lote-6-streetview-lab.bundle.json'), contentType: 'application/json; charset=utf-8' }],
  ['lote-6-streetview-lab.manifest.json', { filePath: path.resolve(__dirname, 'exports', 'lote-6-streetview-lab.manifest.json'), contentType: 'application/json; charset=utf-8' }],
  ['lote-6-streetview-lab-checksums.sha256', { filePath: path.resolve(__dirname, 'exports', 'lote-6-streetview-lab-checksums.sha256'), contentType: 'text/plain; charset=utf-8' }],
  ['lote-6-streetview-lab-checksums.md5', { filePath: path.resolve(__dirname, 'exports', 'lote-6-streetview-lab-checksums.md5'), contentType: 'text/plain; charset=utf-8' }],
  ['aterrizar-lote-streetview-lab-sin-tar.mjs', { filePath: path.resolve(__dirname, 'scripts', 'aterrizar-lote-streetview-lab-sin-tar.mjs'), contentType: 'application/javascript; charset=utf-8' }],
]);

app.get('/api/export/lote-6/:artifact', (req, res) => {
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

function collectProjectFiles(dir: string, baseDir: string, out: Array<{ relPath: string; fullPath: string }>): void {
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

app.get('/api/export/proyecto-completo.zip', (_req, res) => {
  try {
    const files: Array<{ relPath: string; fullPath: string }> = [];
    collectProjectFiles(__dirname, __dirname, files);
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

// ============================================================================
// LOTE 7 (SIN TAR) + ACOPLE REAL CON GITHUB & PROTOCOLO VIBE (R9 / R15)
// ============================================================================

const LOTE_7_MAX_FILE_BYTES = 1024 * 1024;

const LOTE_7_FILES: Array<{ relPath: string; scope: 'config' | 'design' | 'logic' | 'contracts' | 'governance'; description: string }> = [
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
  { relPath: 'src/App.tsx', scope: 'logic', description: 'Shell 3 zonas, router hash bidireccional y navegación de 5 espacios' },
  { relPath: 'src/data/territorialCatalog.ts', scope: 'logic', description: 'Catálogo unificado Capital, Caucete, VIG, rutas y detector Anti-PII' },
  { relPath: 'src/data/labModulesCatalog.ts', scope: 'logic', description: 'Catálogo completo Lab: Aluvión, Zonda, Cuencas, Donut, HQSL, Morfológico 12D/66 pares y Mapa de Rutas' },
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
];

function computeLote7Package() {
  const rootDir = path.resolve(__dirname);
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
    const targetPath = path.resolve(rootDir, item.relPath);
    if (!targetPath.startsWith(rootDir + path.sep) || !fs.existsSync(targetPath)) {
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

app.get('/api/export/lote-7/:artifact', (req, res) => {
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
      const scriptPath = path.resolve(__dirname, 'scripts', 'aterrizar-lote-7-reformulacion-sin-tar.mjs');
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

const GitHubSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9._-]+$/);

const GitHubBranchSchema = z
  .string()
  .trim()
  .min(3)
  .max(120)
  .regex(/^[a-zA-Z0-9._/-]+$/)
  .refine((val) => !val.includes('..') && val !== 'main' && val !== 'master', {
    message: 'La rama debe seguir agent-google/* o feat/* y nunca apuntar directo a main/master (ADR-033).',
  });

function resolveServerGitHubToken(): { token: string | null; envKeyUsed: string | null } {
  for (const key of ['GITHUB_TOKEN', 'GH_TOKEN', 'GITHUB_FINE_GRAINED_TOKEN']) {
    const val = process.env[key]?.trim();
    if (val) {
      return { token: val, envKeyUsed: key };
    }
  }
  return { token: null, envKeyUsed: null };
}

function getGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'DELocalSoy-AR-Server/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const { token } = resolveServerGitHubToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGitHubJson(
  apiPath: string
): Promise<{
  ok: boolean;
  status: number;
  data: unknown;
  rateLimitLimit: number | null;
  rateLimitRemaining: number | null;
}> {
  const response = await fetch(`https://api.github.com${apiPath}`, {
    headers: getGitHubHeaders(),
  });
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  const limitRaw = response.headers.get('x-ratelimit-limit');
  const remRaw = response.headers.get('x-ratelimit-remaining');
  return {
    ok: response.ok,
    status: response.status,
    data,
    rateLimitLimit: limitRaw ? Number(limitRaw) : null,
    rateLimitRemaining: remRaw ? Number(remRaw) : null,
  };
}

function buildVibeHandoffArtifacts(params: {
  owner: string;
  repo: string;
  protocolRefRepo: string;
  branchName: string;
  baseSha: string | null;
  sesionActiva: string;
  resumenCambios: string;
  notasR9: string;
  loteData: ReturnType<typeof computeLote7Package>;
}) {
  const {
    owner,
    repo,
    protocolRefRepo,
    branchName,
    baseSha,
    sesionActiva,
    resumenCambios,
    notasR9,
    loteData,
  } = params;
  const { manifest } = loteData;
  const shaDisplay = baseSha || 'PENDIENTE_ANCLA_REMOTA_MAIN';

  const tableRows = manifest.archivos
    .map(
      (a) =>
        `| \`${a.relPath}\` | \`${a.scope}\` | ${a.sizeBytes.toLocaleString('en-US')} B | \`${a.sha256.slice(0, 16)}…\` |`
    )
    .join('\n');

  const compuertasNotas = [
    manifest.compuertas.requiereLabelR9
      ? `- **Compuerta \`compuerta-r9.yml\`:** Toca rutas protegidas en \`.github/CODEOWNERS\` (${manifest.compuertas.rutasCodeownersTocadas.map((r) => `\`${r}\``).join(', ')}). Requiere label humano \`r9-ratificado\`.`
      : '- **Compuerta `compuerta-r9.yml`:** Sin rutas de CODEOWNERS afectadas.',
    manifest.compuertas.requiereMixtoR9
      ? '- **Guard estético (`scope-guard-lote-estetico.yml` · ADR-034 §4.5):** El lote combina diseño y lógica; requiere rama `feat/*` + label `mixto-r9` (las ramas `agent-google/*` solo admiten `apps/web/src/design/*`).'
      : '- **Guard estético:** Alcance homogéneo.',
  ].join('\n');

  const handoffMarkdown = `# Paquete de Acople Real GitHub & Handoff \`[agent: google]\` → \`[agent: vibe]\`

- **Repositorio destino:** \`https://github.com/${owner}/${repo}\`
- **Referencia de protocolo adoptada:** \`${owner}/${protocolRefRepo}\` (lógica \`agent-vibe\` + \`R9/R15\` + entrega determinística SIN TAR)
- **Ancla remota \`main\`:** \`${shaDisplay}\`
- **Rama propuesta (\`ADR-033\` pull-only, cero force-push):** \`${branchName}\`
- **Sesión fortalecida:** \`${sesionActiva}\`
- **Digest global Lote 7 (\`SHA-256\`):** \`${manifest.resumen.loteDigestSha256}\`
- **Estado epistémico (\`R15\`):** \`staging_proposed_pending_ci\` (*Staging propone, GitHub acredita, la Dirección Humana decide*)

## 1. Síntesis de Cambios Propuestos
${resumenCambios}

## 2. Verificación de Compuertas CI (\`R9\` / \`ADR-034\`)
${compuertasNotas}
${notasR9 ? `\n**Notas adicionales de Dirección Humana / Auditoría:** ${notasR9}\n` : ''}

## 3. Inventario Determinístico Lote 7 (\`${manifest.resumen.totalArchivos}\` archivos · \`${manifest.resumen.totalBytes}\` bytes · SIN TAR)

| Archivo | Alcance | Bytes | SHA-256 (prefijo) |
|---|---|---:|---|
${tableRows}

## 4. Aterrizaje Verificable en Codespace / Local
\`\`\`bash
git fetch origin main
git checkout -b ${branchName} origin/main
node scripts/aterrizar-lote-7-reformulacion-sin-tar.mjs exports/lote-7-reformulacion.bundle.json
npm run lint && npm run build
\`\`\`

Co-authored-by: Carlos Leonidas <carlosleonidas04@gmail.com>
`;

  const vibePrompt = `### Handoff Oficial [agent: google] -> [agent: vibe] (R9/R15 · Protocolo ${protocolRefRepo})

Hola \`agent-vibe\`, en \`${owner}/${repo}\` (bajo la lógica de coordinación usada en \`${protocolRefRepo}\`) preparamos el **Lote 7 — Reformulación Integral & Fortalecimiento de Sesiones** en estado \`staging_proposed_pending_ci\`.

- **Sesión foco:** ${sesionActiva}
- **Rama de aterrizaje (\`ADR-033\`):** \`${branchName}\` (base \`main @ ${shaDisplay}\`)
- **Digest SHA-256 del lote:** \`${manifest.resumen.loteDigestSha256}\` (${manifest.resumen.totalArchivos} archivos, ${manifest.resumen.totalBytes} B, todos < 1 MB SIN TAR)
- **Resumen:** ${resumenCambios}

**Compuertas a verificar en tu auditoría R12:**
${compuertasNotas}

Por favor:
1. Aterriza el bundle SIN TAR con \`node scripts/aterrizar-lote-7-reformulacion-sin-tar.mjs\` y confirma paridad byte-exacta SHA-256.
2. Verifica \`tsc --noEmit\`, \`npm run build\` y \`npx eslint firestore.rules\`.
3. No declares EV acreditado hasta tener CI verde en PR y ratificación R9 de la Dirección Humana.

Co-authored-by: Carlos Leonidas <carlosleonidas04@gmail.com>`;

  const landingScript = `#!/usr/bin/env bash
set -euo pipefail

REPO_URL="https://github.com/${owner}/${repo}.git"
BRANCH="${branchName}"

echo "=== Aterrizando Lote 7 SIN TAR (Protocolo Vibe / ${protocolRefRepo}) ==="
git fetch origin main
git checkout -b "$BRANCH" origin/main

curl -fsSL "http://localhost:3000/api/export/lote-7/lote-7-reformulacion.bundle.json" -o lote-7-reformulacion.bundle.json
curl -fsSL "http://localhost:3000/api/export/lote-7/aterrizar-lote-7-reformulacion-sin-tar.mjs" -o aterrizar-lote-7.mjs
node aterrizar-lote-7.mjs lote-7-reformulacion.bundle.json
rm -f lote-7-reformulacion.bundle.json aterrizar-lote-7.mjs

npm run lint
npm run build
npx eslint firestore.rules

git status -s
echo "Listo para commit y Draft PR (sin tocar main directo):"
echo "  git add -A && git commit -m 'feat(atlas): lote 7 reformulacion integral y acople vibe' -m 'Co-authored-by: Carlos Leonidas <carlosleonidas04@gmail.com>'"
echo "  git push -u origin $BRANCH"
`;

  return { handoffMarkdown, vibePrompt, landingScript };
}

app.get('/api/github/status', async (req, res) => {
  const ownerRes = GitHubSlugSchema.safeParse(
    req.query.owner || process.env.GITHUB_OWNER || 'carlosleonidas04-code'
  );
  const repoRes = GitHubSlugSchema.safeParse(
    req.query.repo || process.env.GITHUB_REPO || 'delocalsoy-ar'
  );
  const refRepoRes = GitHubSlugSchema.safeParse(
    req.query.refRepo || process.env.GITHUB_PROTOCOL_REF_REPO || 'renovsbles1'
  );

  if (!ownerRes.success || !repoRes.success || !refRepoRes.success) {
    res.status(400).json({ error: 'Identificadores de propietario o repositorio inválidos.' });
    return;
  }

  const owner = ownerRes.data;
  const repo = repoRes.data;
  const refRepo = refRepoRes.data;
  const { token: resolvedToken, envKeyUsed } = resolveServerGitHubToken();
  const hasServerToken = Boolean(resolvedToken);

  try {
    const repoResp = await fetchGitHubJson(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
    );

    let targetStatus: 'conectado' | 'privado_o_no_accesible' | 'rate_limited' = 'privado_o_no_accesible';
    let defaultBranch = 'main';
    let mainSha: string | null = null;
    let isPrivate = false;
    let targetPermissions: {
      pull: boolean;
      triage: boolean;
      push: boolean;
      maintain: boolean;
      admin: boolean;
    } | null = null;
    let openPrs: Array<{ number: number; title: string; state: string; draft: boolean; branch: string; url: string; labels: string[] }> = [];
    let workflowRuns: Array<{ id: number; name: string; status: string; conclusion: string | null; branch: string; url: string; updatedAt: string }> = [];
    let workflowFiles: string[] = [];
    let hasCodeowners = false;

    if (repoResp.status === 429 || repoResp.status === 403) {
      targetStatus = hasServerToken ? 'privado_o_no_accesible' : 'rate_limited';
    } else if (repoResp.ok && repoResp.data && typeof repoResp.data === 'object') {
      targetStatus = 'conectado';
      const rd = repoResp.data as {
        default_branch?: string;
        private?: boolean;
        permissions?: Record<string, unknown>;
      };
      defaultBranch = rd.default_branch || 'main';
      isPrivate = Boolean(rd.private);
      if (rd.permissions && typeof rd.permissions === 'object') {
        targetPermissions = {
          pull: Boolean(rd.permissions.pull),
          triage: Boolean(rd.permissions.triage),
          push: Boolean(rd.permissions.push),
          maintain: Boolean(rd.permissions.maintain),
          admin: Boolean(rd.permissions.admin),
        };
      }

      const [refResp, pullsResp, runsResp, wfResp, coResp] = await Promise.all([
        fetchGitHubJson(
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/ref/heads/${encodeURIComponent(defaultBranch)}`
        ),
        fetchGitHubJson(
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls?state=open&per_page=8`
        ),
        fetchGitHubJson(
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/runs?per_page=5`
        ),
        fetchGitHubJson(
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/.github/workflows`
        ),
        fetchGitHubJson(
          `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/.github/CODEOWNERS`
        ),
      ]);

      if (refResp.ok && refResp.data && typeof refResp.data === 'object') {
        const refData = refResp.data as { object?: { sha?: string } };
        mainSha = refData.object?.sha || null;
      }

      if (pullsResp.ok && Array.isArray(pullsResp.data)) {
        openPrs = pullsResp.data.map((p: Record<string, unknown>) => ({
          number: Number(p.number) || 0,
          title: String(p.title || ''),
          state: String(p.state || 'open'),
          draft: Boolean(p.draft),
          branch: String((p.head as { ref?: string } | undefined)?.ref || ''),
          url: String(p.html_url || ''),
          labels: Array.isArray(p.labels)
            ? p.labels.map((l) => String((l as { name?: string }).name || '')).filter(Boolean)
            : [],
        }));
      }

      if (runsResp.ok && runsResp.data && typeof runsResp.data === 'object') {
        const runsArr = (runsResp.data as { workflow_runs?: Array<Record<string, unknown>> }).workflow_runs;
        if (Array.isArray(runsArr)) {
          workflowRuns = runsArr.map((r) => ({
            id: Number(r.id) || 0,
            name: String(r.name || 'workflow'),
            status: String(r.status || ''),
            conclusion: r.conclusion ? String(r.conclusion) : null,
            branch: String(r.head_branch || ''),
            url: String(r.html_url || ''),
            updatedAt: String(r.updated_at || ''),
          }));
        }
      }

      if (wfResp.ok && Array.isArray(wfResp.data)) {
        workflowFiles = wfResp.data
          .map((item) => String((item as { name?: string }).name || ''))
          .filter(Boolean);
      }

      hasCodeowners = coResp.ok;
    }

    // Sondeo honesto al repositorio de protocolo de referencia (p.ej. renovsbles1)
    const refRepoResp = await fetchGitHubJson(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(refRepo)}`
    );
    let refProtocolStatus: 'conectado' | 'privado_o_no_accesible' = 'privado_o_no_accesible';
    let refProtocolBranch: string | null = null;
    let refProtocolWorkflows: string[] = [];
    let refPermissions: { pull: boolean; push: boolean } | null = null;

    if (refRepoResp.ok && refRepoResp.data && typeof refRepoResp.data === 'object') {
      refProtocolStatus = 'conectado';
      const rrd = refRepoResp.data as { default_branch?: string; permissions?: Record<string, unknown> };
      refProtocolBranch = rrd.default_branch || 'main';
      if (rrd.permissions && typeof rrd.permissions === 'object') {
        refPermissions = {
          pull: Boolean(rrd.permissions.pull),
          push: Boolean(rrd.permissions.push),
        };
      }
      const refWf = await fetchGitHubJson(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(refRepo)}/contents/.github/workflows`
      );
      if (refWf.ok && Array.isArray(refWf.data)) {
        refProtocolWorkflows = refWf.data
          .map((item) => String((item as { name?: string }).name || ''))
          .filter(Boolean);
      }
    }

    // Diagnóstico honesto de Fine-Grained Token (sin exponer jamás el secreto)
    let authenticatedLogin: string | null = null;
    let userEndpointStatus: number | null = null;
    let tokenValid = false;
    if (hasServerToken) {
      const userResp = await fetchGitHubJson('/user');
      userEndpointStatus = userResp.status;
      if (userResp.ok && userResp.data && typeof userResp.data === 'object') {
        authenticatedLogin = String((userResp.data as { login?: string }).login || '') || null;
        tokenValid = true;
      } else if (userResp.status !== 401 && repoResp.rateLimitLimit && repoResp.rateLimitLimit >= 5000) {
        // Fine-grained PAT con acceso a repositorio pero sin permiso explícito de User profile
        tokenValid = true;
      }
    }

    const canCreateBranchAndPr = Boolean(hasServerToken && tokenValid && targetPermissions?.push);
    const canReadPrivateProtocolRef = Boolean(hasServerToken && tokenValid && refProtocolStatus === 'conectado');
    const summary = !hasServerToken
      ? 'No hay variable GITHUB_TOKEN detectada en el entorno activo del servidor Node (modo lectura pública 60 req/h). Si lo cargaste en AI Studio Settings > Secrets, verifica que el nombre exacto sea GITHUB_TOKEN y reinicia el servidor/preview.'
      : !tokenValid
        ? `Se detectó ${envKeyUsed}, pero GitHub devolvió rechazo de autenticación (HTTP ${userEndpointStatus ?? repoResp.status}). Verifica expiración o validez del Fine-Grained Token.`
        : canCreateBranchAndPr
          ? `Fine-Grained Token (${envKeyUsed}) operativo${authenticatedLogin ? ` para @${authenticatedLogin}` : ''}: push habilitado en ${owner}/${repo} y listo para ramas/PRs cuando finalice la alineación con Vibe.`
          : `Token (${envKeyUsed}) autenticado en lectura (${repoResp.rateLimitRemaining ?? '?'} / ${repoResp.rateLimitLimit ?? 5000} req/h), pero sin permiso push confirmado en ${owner}/${repo}: otorga Contents (Read & Write), Pull requests (Read & Write) e Issues (Read & Write) en los repositorios seleccionados.`;

    res.json({
      owner,
      repo,
      refRepo,
      hasServerToken,
      tokenDiagnostics: {
        hasToken: hasServerToken,
        envKeyUsed,
        tokenValid,
        authenticatedLogin,
        rateLimitLimit: repoResp.rateLimitLimit,
        rateLimitRemaining: repoResp.rateLimitRemaining,
        targetPermissions,
        refPermissions,
        canCreateBranchAndPr,
        canReadPrivateProtocolRef,
        requiredFineGrainedScopes: [
          'Repository access: Only select repositories (delocalsoy-ar + renovsbles1)',
          'Metadata: Read-only',
          'Contents: Read and write (crear blobs, tree, commit y rama agent-google/*)',
          'Pull requests: Read and write (abrir Draft PR hacia Vibe)',
          'Issues: Read and write (abrir Issue de handoff R9/R15)',
        ],
        summary,
      },
      target: {
        status: targetStatus,
        isPrivate,
        defaultBranch,
        mainSha,
        hasCodeowners,
        workflowFiles,
        openPrs,
        workflowRuns,
      },
      protocolReference: {
        fullName: `${owner}/${refRepo}`,
        status: refProtocolStatus,
        defaultBranch: refProtocolBranch,
        workflowFiles: refProtocolWorkflows,
      },
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Error consultando GitHub API:', err);
    res.status(502).json({ error: 'No se pudo consultar la API de GitHub en este momento.' });
  }
});

function evaluateVibePreflight(params: {
  branchName: string;
  loteData: ReturnType<typeof computeLote7Package>;
  hasGitHubToken: boolean;
  hasGeminiKey: boolean;
}) {
  const { branchName, loteData, hasGitHubToken, hasGeminiKey } = params;
  const touchesNonDesignFiles = loteData.manifest.archivos.some(
    (a) => !/^(apps\/web\/src\/design\/|apps\/web\/src\/styles\.css$|apps\/web\/index\.html$)/.test(a.relPath)
  );
  const branchTriggersScopeGuardFail =
    branchName.startsWith('agent-google/') && touchesNonDesignFiles;
  const branchValidPrefix = /^(feat|fix|chore|docs|agent-google)\//.test(branchName);
  const bundleIntegrityOk =
    loteData.manifest.resumen.todosBajoLimite1MB &&
    loteData.manifest.resumen.totalArchivos === LOTE_7_FILES.length;

  const checks = [
    {
      id: 'scope-guard-ci',
      label: 'scope-guard-lote-estetico.yml (ADR-034 §4.5)',
      ok: !branchTriggersScopeGuardFail && branchValidPrefix,
      detail: branchTriggersScopeGuardFail
        ? 'Rama agent-google/* falla en CI si incluye archivos fuera de apps/web/src/design/*: usa feat/* con etiqueta mixto-r9.'
        : 'Prefijo compatible con lote mixto full-stack (requiere etiqueta mixto-r9 en el PR).',
    },
    {
      id: 'compuerta-r9',
      label: 'compuerta-r9.yml (.github/CODEOWNERS)',
      ok: true,
      detail: loteData.manifest.compuertas.requiereLabelR9
        ? `Toca ${loteData.manifest.compuertas.rutasCodeownersTocadas.join(', ')}: la Dirección Humana debe aplicar r9-ratificado en el PR.`
        : 'Sin rutas de CODEOWNERS afectadas.',
    },
    {
      id: 'sin-tar-integrity',
      label: 'Integridad SIN TAR (< 1 MB y paridad SHA-256)',
      ok: bundleIntegrityOk,
      detail: `${loteData.manifest.resumen.totalArchivos} de ${LOTE_7_FILES.length} archivos verificados (${loteData.manifest.resumen.totalBytes} B).`,
    },
    {
      id: 'github-secret',
      label: 'Credencial GITHUB_TOKEN servidor',
      ok: hasGitHubToken,
      detail: hasGitHubToken
        ? 'Token Fine-Grained activo en servidor Node.js para rama y Draft PR.'
        : 'Falta GITHUB_TOKEN en el servidor (solo disponible exportación local SIN TAR).',
    },
  ];

  return {
    okToDispatch: !branchTriggersScopeGuardFail && branchValidPrefix && bundleIntegrityOk,
    branchValidPrefix,
    branchTriggersScopeGuardFail,
    recommendedBranch: branchTriggersScopeGuardFail
      ? 'feat/lote-7-reformulacion-vibe'
      : branchName,
    requiresMixtoR9: loteData.manifest.compuertas.requiereMixtoR9,
    requiresLabelR9: loteData.manifest.compuertas.requiereLabelR9,
    rutasCodeownersTocadas: loteData.manifest.compuertas.rutasCodeownersTocadas,
    githubTokenReady: hasGitHubToken,
    geminiReady: hasGeminiKey,
    bundleIntegrityOk,
    checks,
  };
}

const AcoplePrepareSchema = z.object({
  owner: GitHubSlugSchema.default('carlosleonidas04-code'),
  repo: GitHubSlugSchema.default('delocalsoy-ar'),
  protocolRefRepo: GitHubSlugSchema.default('renovsbles1'),
  branchName: GitHubBranchSchema.default('feat/lote-7-reformulacion-vibe'),
  baseSha: z.string().max(64).nullable().optional(),
  sesionActiva: z.string().min(2).max(120).default('sesion-4-observatorio-github'),
  resumenCambios: z.string().min(5).max(1500),
  notasR9: z.string().max(600).default(''),
});

app.post('/api/github/acople/prepare', (req, res) => {
  const parsed = AcoplePrepareSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Parámetros inválidos para preparar el paquete Vibe.',
    });
    return;
  }

  try {
    const loteData = computeLote7Package();
    const hasServerToken = Boolean(resolveServerGitHubToken().token);
    const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
    const vibePreflight = evaluateVibePreflight({
      branchName: parsed.data.branchName,
      loteData,
      hasGitHubToken: hasServerToken,
      hasGeminiKey,
    });

    const artifacts = buildVibeHandoffArtifacts({
      owner: parsed.data.owner,
      repo: parsed.data.repo,
      protocolRefRepo: parsed.data.protocolRefRepo,
      branchName: parsed.data.branchName,
      baseSha: parsed.data.baseSha ?? null,
      sesionActiva: parsed.data.sesionActiva,
      resumenCambios: parsed.data.resumenCambios,
      notasR9: parsed.data.notasR9,
      loteData,
    });

    res.json({
      manifest: loteData.manifest,
      hasServerToken,
      vibePreflight,
      ...artifacts,
    });
  } catch (err) {
    console.error('Error preparando acople GitHub/Vibe:', err);
    res.status(500).json({ error: 'No se pudo generar el paquete de acople GitHub/Vibe.' });
  }
});

const AcopleDispatchSchema = AcoplePrepareSchema.extend({
  mode: z.enum(['branch_and_pr', 'handoff_issue']),
});

app.post('/api/github/acople/dispatch', async (req, res) => {
  const parsed = AcopleDispatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Parámetros inválidos para despacho a GitHub.',
    });
    return;
  }

  const { token } = resolveServerGitHubToken();
  if (!token) {
    res.status(503).json({
      code: 'GITHUB_TOKEN_MISSING',
      error:
        'GITHUB_TOKEN no está configurado en el entorno del servidor. Configura GITHUB_TOKEN en AI Studio Settings > Secrets y reinicia el servidor, o utiliza la descarga SIN TAR + script git.',
    });
    return;
  }

  const { owner, repo, protocolRefRepo, branchName, sesionActiva, resumenCambios, notasR9, mode } =
    parsed.data;

  try {
    const loteData = computeLote7Package();
    const preflight = evaluateVibePreflight({
      branchName,
      loteData,
      hasGitHubToken: Boolean(token),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
    if (mode === 'branch_and_pr' && preflight.branchTriggersScopeGuardFail) {
      res.status(409).json({
        code: 'CI_SCOPE_GUARD_CONFLICT',
        error:
          'La rama agent-google/* fallaría en scope-guard-lote-estetico.yml porque Lote 7 incluye archivos full-stack. Cambia la rama a feat/lote-7-reformulacion-vibe antes de abrir el Draft PR.',
        recommendedBranch: preflight.recommendedBranch,
      });
      return;
    }

    const repoResp = await fetchGitHubJson(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
    );
    if (!repoResp.ok || !repoResp.data || typeof repoResp.data !== 'object') {
      res.status(404).json({
        error: `No se pudo acceder a ${owner}/${repo} con el GITHUB_TOKEN actual (HTTP ${repoResp.status}).`,
      });
      return;
    }

    const defaultBranch = (repoResp.data as { default_branch?: string }).default_branch || 'main';
    const refResp = await fetchGitHubJson(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/ref/heads/${encodeURIComponent(defaultBranch)}`
    );
    const baseSha =
      refResp.ok && refResp.data && typeof refResp.data === 'object'
        ? (refResp.data as { object?: { sha?: string } }).object?.sha || null
        : null;

    const artifacts = buildVibeHandoffArtifacts({
      owner,
      repo,
      protocolRefRepo,
      branchName,
      baseSha,
      sesionActiva,
      resumenCambios,
      notasR9,
      loteData,
    });

    if (mode === 'handoff_issue') {
      const issueRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues`,
        {
          method: 'POST',
          headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: `[agent: google -> vibe] Lote 7 · ${sesionActiva} (${loteData.manifest.resumen.loteDigestSha256.slice(0, 10)})`,
            body: artifacts.handoffMarkdown,
          }),
        }
      );
      const issueJson = (await issueRes.json()) as { html_url?: string; number?: number; message?: string };
      if (!issueRes.ok) {
        res.status(issueRes.status).json({
          error: issueJson.message || 'GitHub rechazó la creación del issue de handoff.',
        });
        return;
      }
      res.json({
        ok: true,
        mode,
        issueUrl: issueJson.html_url,
        issueNumber: issueJson.number,
        baseSha,
      });
      return;
    }

    if (!baseSha) {
      res.status(409).json({
        error: `No se pudo resolver el SHA de la rama base ${defaultBranch} en ${owner}/${repo}.`,
      });
      return;
    }

    const commitResp = await fetchGitHubJson(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/commits/${encodeURIComponent(baseSha)}`
    );
    const baseTreeSha =
      commitResp.ok && commitResp.data && typeof commitResp.data === 'object'
        ? (commitResp.data as { tree?: { sha?: string } }).tree?.sha
        : undefined;
    if (!baseTreeSha) {
      res.status(502).json({ error: 'No se pudo obtener el tree base de GitHub.' });
      return;
    }

    const treeItems: Array<{ path: string; mode: '100644'; type: 'blob'; sha: string }> = [];
    const filesToPush: Array<{ relPath: string; content: string }> = [
      ...Object.entries(loteData.payload).map(([relPath, item]) => ({
        relPath,
        content: item.contentUtf8,
      })),
      {
        relPath: 'docs/HANDOFF_REFORMULACION_LOTE_7_VIBE.md',
        content: artifacts.handoffMarkdown,
      },
    ];

    for (const f of filesToPush) {
      const blobRes = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/blobs`,
        {
          method: 'POST',
          headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: f.content,
            encoding: 'utf-8',
          }),
        }
      );
      const blobJson = (await blobRes.json()) as { sha?: string; message?: string };
      if (!blobRes.ok || !blobJson.sha) {
        res.status(blobRes.status).json({
          error: blobJson.message || `No se pudo crear blob en GitHub para ${f.relPath}.`,
        });
        return;
      }
      treeItems.push({ path: f.relPath, mode: '100644', type: 'blob', sha: blobJson.sha });
    }

    const treeRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees`,
      {
        method: 'POST',
        headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ base_tree: baseTreeSha, tree: treeItems }),
      }
    );
    const treeJson = (await treeRes.json()) as { sha?: string; message?: string };
    if (!treeRes.ok || !treeJson.sha) {
      res.status(treeRes.status).json({ error: treeJson.message || 'No se pudo crear git tree.' });
      return;
    }

    const newCommitRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/commits`,
      {
        method: 'POST',
        headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `feat(atlas): lote 7 reformulacion integral (${sesionActiva})\n\nCo-authored-by: Carlos Leonidas <carlosleonidas04@gmail.com>`,
          tree: treeJson.sha,
          parents: [baseSha],
        }),
      }
    );
    const newCommitJson = (await newCommitRes.json()) as { sha?: string; message?: string };
    if (!newCommitRes.ok || !newCommitJson.sha) {
      res.status(newCommitRes.status).json({
        error: newCommitJson.message || 'No se pudo crear commit en GitHub.',
      });
      return;
    }

    const createRefRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/refs`,
      {
        method: 'POST',
        headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ref: `refs/heads/${branchName}`,
          sha: newCommitJson.sha,
        }),
      }
    );
    const createRefJson = (await createRefRes.json()) as { message?: string };
    if (!createRefRes.ok) {
      res.status(createRefRes.status).json({
        error:
          createRefJson.message ||
          `No se pudo crear la rama ${branchName} (ADR-033 prohíbe sobrescribir ramas existentes sin autorización).`,
      });
      return;
    }

    const prRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls`,
      {
        method: 'POST',
        headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `[agent: google -> vibe] Lote 7 · Reformulación Integral (${sesionActiva})`,
          head: branchName,
          base: defaultBranch,
          body: artifacts.handoffMarkdown,
          draft: true,
        }),
      }
    );
    const prJson = (await prRes.json()) as { html_url?: string; number?: number; message?: string };
    if (!prRes.ok) {
      res.status(prRes.status).json({
        error: prJson.message || 'Se creó la rama, pero GitHub rechazó la apertura del Draft PR.',
      });
      return;
    }

    // Solo aplica mixto-r9 (guard estético ADR-034); r9-ratificado queda reservado exclusivamente a la Dirección Humana.
    const appliedLabels: string[] = [];
    if (loteData.manifest.compuertas.requiereMixtoR9 && prJson.number) {
      try {
        const lblRes = await fetch(
          `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues/${prJson.number}/labels`,
          {
            method: 'POST',
            headers: { ...getGitHubHeaders(), 'Content-Type': 'application/json' },
            body: JSON.stringify({ labels: ['mixto-r9'] }),
          }
        );
        if (lblRes.ok) appliedLabels.push('mixto-r9');
      } catch {
        // Mejor esfuerzo: si el token no incluye Issues write o falta etiqueta, el PR igual quedó abierto.
      }
    }

    res.json({
      ok: true,
      mode,
      branchName,
      baseSha,
      commitSha: newCommitJson.sha,
      prUrl: prJson.html_url,
      prNumber: prJson.number,
      loteDigestSha256: loteData.manifest.resumen.loteDigestSha256,
      appliedLabels,
      pendingHumanLabels: loteData.manifest.compuertas.requiereLabelR9 ? ['r9-ratificado'] : [],
    });
  } catch (err) {
    console.error('Error despachando acople real a GitHub:', err);
    res.status(502).json({ error: 'Error de comunicación con GitHub API durante el despacho.' });
  }
});

// ============================================================================
// AUDITORÍA DE RUTAS DEL MONOREPO + COPILOTO ÉTICO TRIPARTITO DEL LAB
// ============================================================================

app.get('/api/lab/repo-routes-audit', (_req, res) => {
  try {
    const apiRoutesDir = path.resolve(__dirname, 'apps', 'api', 'src', 'routes');
    const webCompsDir = path.resolve(__dirname, 'apps', 'web', 'src', 'components');
    const webLabDir = path.resolve(__dirname, 'apps', 'web', 'src', 'lab');

    const apiRouteFiles = fs.existsSync(apiRoutesDir)
      ? fs
          .readdirSync(apiRoutesDir)
          .filter((f) => f.endsWith('.ts'))
          .sort()
      : [];

    const webComponentEntries = fs.existsSync(webCompsDir)
      ? fs.readdirSync(webCompsDir).sort()
      : [];

    const webLabEntries = fs.existsSync(webLabDir)
      ? fs.readdirSync(webLabDir).sort()
      : [];

    res.json({
      auditedAt: new Date().toISOString(),
      apiRoutesCount: apiRouteFiles.length,
      apiRouteFiles,
      webComponentEntriesCount: webComponentEntries.length,
      webLabEntriesCount: webLabEntries.length,
      regla:
        'Auditoría en vivo del árbol apps/api/src/routes y apps/web/src para mapear pantallas y endpoints del monorepo al enrutamiento hash (#*) de la SPA reformulada (R15: sin rutas fantasma).',
    });
  } catch (err) {
    console.error('Error auditando rutas del monorepo:', err);
    res.status(500).json({ error: 'No se pudo auditar el árbol del monorepo.' });
  }
});

const EthicalSynthesisRequestSchema = z.object({
  nodoKey: z.enum(['capital', 'caucete', 'iglesia']).default('capital'),
  rolePersona: z
    .enum(['hidro-cuenca', 'mediador-seci', 'auditor-hitub'])
    .default('hidro-cuenca'),
  dominioFoco: z
    .enum(['riesgos_cuencas', 'gis_donut_hqsl', 'morfologico_vial', 'comunidad_pps'])
    .default('riesgos_cuencas'),
  consulta: z.string().trim().min(5).max(800),
});

const EthicalSynthesisSchema = {
  type: Type.OBJECT,
  properties: {
    datoEmpirico: {
      type: Type.STRING,
      description:
        'Hechos estrictamente observables, fuentes declaradas o vacíos explícitos (R15 null != 0). Nunca inventar mediciones.',
    },
    interpretacionContextual: {
      type: Type.STRING,
      description:
        'Lectura relacional del fenómeno territorial y sus cruces entre dimensiones sin presentar hipótesis como hecho acreditado.',
    },
    sugerenciaAccionable: {
      type: Type.STRING,
      description:
        'Pasos concretos de relevamiento, verificación o articulación institucional sujetos obligatoriamente a decisión humana.',
    },
    nivelIncertidumbre: {
      type: Type.STRING,
      description: 'Exactamente uno de: bajo, moderado, alto',
    },
    fuentesCitadas: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'datoEmpirico',
    'interpretacionContextual',
    'sugerenciaAccionable',
    'nivelIncertidumbre',
    'fuentesCitadas',
  ],
};

app.post('/api/lab/ethical-synthesis', async (req, res) => {
  const parsed = EthicalSynthesisRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Consulta inválida para síntesis ética del Laboratorio.' });
    return;
  }

  try {
    const ai = getGeminiClient();
    const { nodoKey, rolePersona, dominioFoco, consulta } = parsed.data;
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Rol ético activo: ${rolePersona} · Nodo San Juan: ${nodoKey} · Dominio Lab: ${dominioFoco}.
Reglas obligatorias de DELocalSoy.AR:
- R15: null ≠ 0. Si falta ingesta de sensores o expedientes, decláralo como vacío explícito; jamás inventes cifras.
- Anti-ranking: nunca ordenes departamentos ni compares nodos como mejores/peores.
- ADR-027 / Ley 25.326: prohibido nombrar personas o datos personales.
- Límite de rol: la plataforma no es sirena (SMN, Defensa Civil, Hidráulica y COPRE mandan).

Consulta del operador/investigador:
"${consulta}"`,
      config: {
        systemInstruction:
          'Eres el Copiloto Territorial Ético Tripartito de DELocalSoy.AR (ADR-004). Responde exclusivamente en JSON separando 1) datoEmpirico, 2) interpretacionContextual y 3) sugerenciaAccionable en español preciso.',
        responseMimeType: 'application/json',
        responseSchema: EthicalSynthesisSchema,
      },
    });

    const parsedJson = JSON.parse((response.text ?? '{}').trim());
    const sha256Hash = crypto
      .createHash('sha256')
      .update(`${nodoKey}:${rolePersona}:${dominioFoco}:${consulta}:${JSON.stringify(parsedJson)}`)
      .digest('hex');

    res.json({
      success: true,
      requiresHumanReview: true,
      sha256Hash,
      generatedAt: new Date().toISOString(),
      ...parsedJson,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error generando síntesis ética.';
    const isMissingKey = message.includes('GEMINI_API_KEY');
    res.status(isMissingKey ? 503 : 500).json({
      code: isMissingKey ? 'GEMINI_KEY_MISSING' : 'SYNTHESIS_ERROR',
      error: isMissingKey
        ? 'GEMINI_API_KEY no configurada en el entorno del servidor (R15: sin fallback sintético oculto).'
        : message,
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DELocalSoy.AR server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
