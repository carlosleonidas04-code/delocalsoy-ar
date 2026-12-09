import { Router } from 'express';
import { Type } from '@google/genai';
import { z } from 'zod';
import { GEMINI_MODEL, getGeminiClient, safeParseGeminiJson } from '../lib/gemini.ts';
import {
  fetchTransientStreetViewFrame,
  getMapsApiKey,
  parseDataUrlImage,
} from '../lib/maps.ts';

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

export function createSpatialAnalysisRouter(): Router {
  const router = Router();

  router.post('/api/spatial-analysis/evaluate', async (req, res) => {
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
        model: GEMINI_MODEL,
        contents: { parts },
        config: {
          systemInstruction:
            'Responde exclusivamente en español técnico claro, conciso y basado en evidencia visual observable. Nunca inventes comercios o infraestructura que no aparezca en la imagen.',
          responseMimeType: 'application/json',
          responseSchema: EvaluationResponseSchema,
        },
      });

      const parsedJson = safeParseGeminiJson<Record<string, unknown>>(response.text);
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

  router.post('/api/spatial-analysis/compare', async (req, res) => {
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
        model: GEMINI_MODEL,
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

      const parsedJson = safeParseGeminiJson<Record<string, unknown>>(response.text);
      const scoresT0 = (parsedJson.scoresT0 || {}) as Record<string, number>;
      const scoresT1 = (parsedJson.scoresT1 || {}) as Record<string, number>;
      const avg = (s: Record<string, number>) =>
        Math.round(
          ((Number(s?.fachadasYArbolado) || 0) +
            (Number(s?.dinamicaComercial) || 0) +
            (Number(s?.usoSueloYDensidad) || 0) +
            (Number(s?.accesibilidadYMobiliario) || 0)) /
            4
        );
      const compositeT0 = avg(scoresT0);
      const compositeT1 = avg(scoresT1);

      res.json({
        ...parsedJson,
        compositeT0,
        compositeT1,
        deltaComposite: compositeT1 - compositeT0,
        deltas: {
          fachadasYArbolado: Math.round((Number(scoresT1.fachadasYArbolado) || 0) - (Number(scoresT0.fachadasYArbolado) || 0)),
          dinamicaComercial: Math.round((Number(scoresT1.dinamicaComercial) || 0) - (Number(scoresT0.dinamicaComercial) || 0)),
          usoSueloYDensidad: Math.round((Number(scoresT1.usoSueloYDensidad) || 0) - (Number(scoresT0.usoSueloYDensidad) || 0)),
          accesibilidadYMobiliario: Math.round(
            (Number(scoresT1.accesibilidadYMobiliario) || 0) - (Number(scoresT0.accesibilidadYMobiliario) || 0)
          ),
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

  return router;
}
