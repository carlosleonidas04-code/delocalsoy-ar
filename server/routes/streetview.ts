import { Router } from 'express';
import { z } from 'zod';
import { getMapsApiKey } from '../lib/maps.ts';

const MetadataQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  pano: z.string().min(1).max(128).optional(),
  radius: z.coerce.number().int().min(10).max(500).default(75),
});

export function createStreetviewRouter(): Router {
  const router = Router();

  router.get('/api/streetview/metadata', async (req, res) => {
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

  return router;
}
