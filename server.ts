import express from 'express';
import fs from 'node:fs';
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
