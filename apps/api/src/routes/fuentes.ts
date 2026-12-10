import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { xaddEventReference } from '@delocalsoy/redis';
import { FuenteAutorizadaAltaSchema, FuenteVersionNuevaSchema, ActorSocialNodoSchema } from '@delocalsoy/contracts';
import { requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad } from '../lib/kanon.js';

/**
 * Plataforma Social León XIV — M8-S2 (#524, épica #459): fuentes_autorizadas
 * del RAG único (C7), versionadas con stale VISIBLE (ADR-080, ADR-043).
 * C6 catálogo de fuentes · C15 federación por referencia externa. Solo
 * contenido autorizado + agregados k-anónimos (Ley 25.326); el corpus
 * DLUI-IT es contenido/currículo, NUNCA actor (ECO-5).
 *
 * POST /api/fuentes               — registrar fuente con sesión (versión
 *   inicial ≥1); idempotencia 409; sello fuentes.registrada.
 * POST /api/fuentes/:id/versiones — nueva versión: debe ser MAYOR (409 si
 *   no); la versión anterior queda stale=true VISIBLE; sello fuentes.versionada.
 * GET  /api/fuentes               — público: catálogo con version_vigente
 *   computado y stale visible; sin contenido sensible, solo metadatos.
 *
 * Anti-PII (ADR-027/Ley 25.326); tablas NACEN VACÍAS (R15).
 */

const router: Router = Router();

function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

async function sellar(tipoSello: string, payloadSello: Record<string, unknown>): Promise<void> {
  const occurredAt = new Date();
  const event = await prisma.events_raw.create({
    data: {
      type: tipoSello,
      payload: payloadSello as object,
      hash: createHash('sha256').update(tipoSello + '|' + occurredAt.toISOString() + '|' + JSON.stringify(payloadSello)).digest('hex'),
      occurred_at: occurredAt,
    },
  });
  await xaddEventReference('events:raw', { event_id: event.id, type: event.type, hash: event.hash, occurred_at: event.occurred_at.toISOString() });
}

function parseO400<T>(schema: z.ZodType<T>, req: Request, res: Response): T | null {
  try {
    return schema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return null;
    }
    throw error;
  }
}

// POST /fuentes — registrar fuente autorizada con sesión (versión inicial)
router.post('/fuentes', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(FuenteAutorizadaAltaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(JSON.stringify(parsed));
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'payload rechazado: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const session = res.locals.usuario as { id: string };
    const hash = createHash('sha256').update('social.fuente|' + parsed.nodo_key + '|' + parsed.dominio + '|' + parsed.titulo).digest('hex');
    const existente = await prisma.fuentes_autorizadas.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una fuente autorizada con este título en el dominio del nodo (idempotencia)' });
      return;
    }
    const fila = await prisma.fuentes_autorizadas.create({
      data: {
        nodo_key: parsed.nodo_key,
        dominio: parsed.dominio,
        titulo: parsed.titulo,
        descripcion: parsed.descripcion,
        referencia_externa: parsed.referencia_externa ?? null,
        registrada_por_hash: seudonimo(session.id),
        hash,
      },
    });
    await prisma.fuentes_versiones.create({
      data: {
        fuente_id: fila.id,
        version: parsed.version,
        nota_cambio: 'Versión inicial de la fuente autorizada.',
        stale: false,
        registrada_por_hash: seudonimo(session.id),
        hash: createHash('sha256').update('social.fuente_version|' + fila.id + '|' + parsed.version).digest('hex'),
      },
    });
    await sellar('fuentes.registrada', { fuente_id: fila.id, nodo_key: fila.nodo_key, dominio: fila.dominio, version: parsed.version });
    res.status(201).json({ success: true, data: { fuente_id: fila.id, version_vigente: parsed.version } });
  } catch (error) {
    throw error;
  }
});

// POST /fuentes/:id/versiones — nueva versión MAYOR; la anterior queda stale VISIBLE
router.post('/fuentes/:id/versiones', requireJwt, async (req: Request, res: Response) => {
  const parsed = parseO400(FuenteVersionNuevaSchema, req, res);
  if (parsed === null) return;
  const pii = detectaPII(parsed.nota_cambio);
  if (pii !== null) {
    res.status(400).json({ success: false, error: 'nota rechazada: contiene datos personales identificables (' + pii + ')' });
    return;
  }
  try {
    const { id } = req.params;
    const fuente = await prisma.fuentes_autorizadas.findUnique({ where: { id } });
    if (fuente === null) {
      res.status(404).json({ success: false, error: 'fuente no encontrada' });
      return;
    }
    const session = res.locals.usuario as { id: string };
    const maxima = await prisma.fuentes_versiones.aggregate({ where: { fuente_id: id }, _max: { version: true } });
    const versionMaxima = maxima._max.version ?? 0;
    if (parsed.version <= versionMaxima) {
      res.status(409).json({ success: false, error: 'la versión nueva debe ser MAYOR que la vigente (' + versionMaxima + '); las versiones superadas quedan stale VISIBLES, jamás se reescriben' });
      return;
    }
    const hash = createHash('sha256').update('social.fuente_version|' + id + '|' + parsed.version).digest('hex');
    const existente = await prisma.fuentes_versiones.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe esa versión de la fuente (idempotencia)' });
      return;
    }
    await prisma.fuentes_versiones.updateMany({ where: { fuente_id: id, version: { lt: parsed.version } }, data: { stale: true } });
    const fila = await prisma.fuentes_versiones.create({
      data: {
        fuente_id: id,
        version: parsed.version,
        nota_cambio: parsed.nota_cambio,
        stale: false,
        registrada_por_hash: seudonimo(session.id),
        hash,
      },
    });
    await sellar('fuentes.versionada', { fuente_id: id, version: fila.version, stale_marcadas: true });
    res.status(201).json({ success: true, data: { fuente_id: id, version_vigente: fila.version, anteriores_stale: true } });
  } catch (error) {
    throw error;
  }
});

// GET /fuentes — público: catálogo con version_vigente computado y stale VISIBLE
router.get('/fuentes', async (req: Request, res: Response) => {
  try {
    const nodo = ActorSocialNodoSchema.safeParse(req.query.nodo);
    const fuentes = await prisma.fuentes_autorizadas.findMany({
      where: nodo.success ? { nodo_key: nodo.data } : {},
      orderBy: { created_at: 'desc' }, // orden cronológico DECLARADO (R5/ADR-036)
    });
    const datos = await Promise.all(
      fuentes.map(async (f: any) => {
        const versiones = await prisma.fuentes_versiones.findMany({ where: { fuente_id: f.id }, orderBy: { version: 'desc' } });
        const vigente = versiones.find((v: any) => !v.stale) ?? null; // null = todas superadas (honesto, R15)
        return {
          fuente_id: f.id,
          nodo_key: f.nodo_key,
          dominio: f.dominio,
          titulo: f.titulo,
          descripcion: f.descripcion,
          referencia_externa: f.referencia_externa, // C15: federación referida, jamás copiada
          version_vigente: vigente?.version ?? null,
          nota_cambio_vigente: vigente?.nota_cambio ?? null,
          versiones: versiones.map((v: any) => ({ version: v.version, stale: v.stale, nota_cambio: v.nota_cambio })), // stale VISIBLE (ADR-080)
        };
      }),
    );
    const auditoria = auditarPrivacidad(datos);
    res.status(200).json({
      success: true,
      data: {
        auditoria_privacidad: auditoria,
        fuentes: datos,
        regla: 'M8-S2 #524 (ADR-080): fuentes_autorizadas del RAG único (C7) versionadas con stale VISIBLE — solo contenido autorizado + agregados k-anónimos (Ley 25.326); ni datos individuales ni sensibles. RAG único ecosistémico (ECO-8): fuentes por dominio. El corpus DLUI-IT es contenido/currículo, NUNCA actor (ECO-5).',
        cautela: 'C15: la federación es por referencia externa, jamás se copia contenido ajeno. Catálogo de metadatos, sin contenido sensible; versiones superadas marcadas stale y visibles (jamás se borran ni se reescriben). Vacío honesto sin fuentes (R15); orden cronológico anti-ranking (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

// GET /fuentes/:clave — ficha pública de la fuente del catálogo global (ADR-035).
// VIG-010 (#381): el catálogo global (tabla `fuentes`) existía con seed y test
// acreditado (vig010) pero SIN ruta que lo lea. Lectura pública pura (R15):
// 404 honesto si la clave no existe, jamás 200 maquillado. Anti-PII: solo
// metadatos institucionales (organismo, estado, cautela), sin datos de personas.
router.get('/fuentes/:clave', async (req: Request, res: Response) => {
  try {
    const fila = await prisma.fuentes.findUnique({ where: { key: String(req.params.clave ?? '') } });
    if (!fila) {
      return res.status(404).json({
        success: false,
        error: {
          codigo: 'fuente_no_encontrada',
          mensaje: 'No hay una fuente con esa clave en el catálogo. Si creés que falta, avisanos por Preguntar.',
        },
      });
    }
    return res.status(200).json({
      success: true,
      data: {
        key: fila.key,
        organismo: fila.organismo,
        nombre: fila.nombre,
        url: fila.url, // null honesto: sin URL estable verificada no se inventa (R15)
        tipo: fila.tipo,
        licencia: fila.licencia,
        estado: fila.estado,
        cautela: fila.cautela,
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
