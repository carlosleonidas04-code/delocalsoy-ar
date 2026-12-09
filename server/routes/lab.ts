import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Type } from '@google/genai';
import { z } from 'zod';
import { GEMINI_MODEL, getGeminiClient, safeParseGeminiJson } from '../lib/gemini.ts';
import { ROOT_DIR } from '../lib/paths.ts';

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

export function createLabRouter(): Router {
  const router = Router();

  router.get('/api/lab/repo-routes-audit', (_req, res) => {
    try {
      const apiRoutesDir = path.resolve(ROOT_DIR, 'apps', 'api', 'src', 'routes');
      const webCompsDir = path.resolve(ROOT_DIR, 'apps', 'web', 'src', 'components');
      const webLabDir = path.resolve(ROOT_DIR, 'apps', 'web', 'src', 'lab');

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

  router.post('/api/lab/ethical-synthesis', async (req, res) => {
    const parsed = EthicalSynthesisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Consulta inválida para síntesis ética del Laboratorio.' });
      return;
    }

    try {
      const ai = getGeminiClient();
      const { nodoKey, rolePersona, dominioFoco, consulta } = parsed.data;
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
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

      const parsedJson = safeParseGeminiJson<Record<string, unknown>>(response.text);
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

  return router;
}
