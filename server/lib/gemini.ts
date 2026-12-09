import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-4-hydrogen';

export function getGeminiClient(): GoogleGenAI {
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

export function safeParseGeminiJson<T extends Record<string, unknown>>(rawText?: string): T {
  const cleaned = (rawText ?? '{}').trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error('La respuesta estructurada del modelo Gemini no pudo interpretarse como JSON válido.');
  }
}
