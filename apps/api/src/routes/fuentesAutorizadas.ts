
/**
 * M8-S2 (#524, épica #459): fuentes_autorizadas del RAG único (C7),
 * versionadas con stale VISIBLE (ADR-080, ADR-043).
 *
 * ADR-085 (DH 13/12/2026): este dominio se separó de /api/asistente/fuentes (que vuelve
 * a ser el catálogo espacial NODO-CAU R2 + ficha VIG-010). Rutas externas:
 *   GET/POST /api/asistente/fuentes · POST /api/asistente/fuentes/:id/versiones
 */
import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { FuenteAutorizadaAltaSchema, FuenteVersionNuevaSchema, ActorSocialNodoSchema } from '@delocalsoy/contracts';
import { esGestion, requireJwt } from '../lib/auth.js';
import { detectaPII } from '../lib/anti-pii.js';
import { auditarPrivacidad } from '../lib/kanon.js';
// WP-1.3 (Ola 1 — migración del núcleo, lote 7 · Conocimiento, ADR-094
// D-AR-3): seudónimo, hashes y sello salen de nucleo/. registrar() escribe la
// fila y el sello en la MISMA transacción (R4/R15). Si dos pedidos iguales
// llegan juntos, el segundo recibe el mismo 409 que si llegara después.
import { hashContenido, registrar, seudonimo } from '../nucleo/index.js';

/**
 * Plataforma Social León XIV — M8-S2 (#524, épica #459): fuentes_autorizadas
 * del RAG único (C7), versionadas con stale VISIBLE (ADR-080, ADR-043).
 * C6 catálogo de fuentes · C15 federación por referencia externa. Solo
 * contenido autorizado + agregados k-anónimos (Ley 25.326); el corpus
 * DLUI-IT es contenido/currículo, NUNCA actor (ECO-5).
 *
 * POST /api/asistente/fuentes               — registrar fuente con sesión (versión
 *   inicial ≥1); idempotencia 409; sello fuentes.registrada.
 * POST /api/asistente/fuentes/:id/versiones — nueva versión: debe ser MAYOR (409 si
 *   no); la versión anterior queda stale=true VISIBLE; sello fuentes.versionada.
 * GET  /api/asistente/fuentes               — público: catálogo con version_vigente
 *   computado y stale visible; sin contenido sensible, solo metadatos.
 *
 * Anti-PII (ADR-027/Ley 25.326); tablas NACEN VACÍAS (R15).
 */

const router: Router = Router();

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
    const hash = hashContenido('social.fuente|' + parsed.nodo_key + '|' + parsed.dominio + '|' + parsed.titulo);
    const existente = await prisma.fuentes_autorizadas.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe una fuente autorizada con este título en el dominio del nodo (idempotencia)' });
      return;
    }
    const r = await registrar({
      escribir: async (tx) => {
        const fila = await tx.fuentes_autorizadas.create({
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
        await tx.fuentes_versiones.create({
          data: {
            fuente_id: fila.id,
            version: parsed.version,
            nota_cambio: 'Versión inicial de la fuente autorizada.',
            stale: false,
            registrada_por_hash: seudonimo(session.id),
            hash: hashContenido('social.fuente_version|' + fila.id + '|' + parsed.version),
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'fuentes.registrada',
        payload: { fuente_id: fila.id, nodo_key: fila.nodo_key, dominio: fila.dominio, version: parsed.version },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'ya existe una fuente autorizada con este título en el dominio del nodo (idempotencia)' });
      return;
    }
    const fila = r.fila;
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
    const session = res.locals.usuario as { id: string; rol: string };
    if (fuente.registrada_por_hash !== seudonimo(session.id) && !esGestion(session)) {
      res.status(403).json({ success: false, error: 'solo quien registró la fuente o la moderación puede publicar una versión nueva' });
      return;
    }
    const maxima = await prisma.fuentes_versiones.aggregate({ where: { fuente_id: id }, _max: { version: true } });
    const versionMaxima = maxima._max.version ?? 0;
    if (parsed.version <= versionMaxima) {
      res.status(409).json({ success: false, error: 'la versión nueva debe ser MAYOR que la vigente (' + versionMaxima + '); las versiones superadas quedan stale VISIBLES, jamás se reescriben' });
      return;
    }
    const hash = hashContenido('social.fuente_version|' + id + '|' + parsed.version);
    const existente = await prisma.fuentes_versiones.findUnique({ where: { hash } });
    if (existente !== null) {
      res.status(409).json({ success: false, error: 'ya existe esa versión de la fuente (idempotencia)' });
      return;
    }
    const r = await registrar({
      escribir: async (tx) => {
        await tx.fuentes_versiones.updateMany({ where: { fuente_id: id, version: { lt: parsed.version } }, data: { stale: true } });
        const fila = await tx.fuentes_versiones.create({
          data: {
            fuente_id: id,
            version: parsed.version,
            nota_cambio: parsed.nota_cambio,
            stale: false,
            registrada_por_hash: seudonimo(session.id),
            hash,
          },
        });
        return fila;
      },
      sello: (fila) => ({
        tipo: 'fuentes.versionada',
        payload: { fuente_id: id, version: fila.version, stale_marcadas: true },
      }),
    });
    if (r.estado === 'duplicado') {
      res.status(409).json({ success: false, error: 'ya existe esa versión de la fuente (idempotencia)' });
      return;
    }
    const fila = r.fila;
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
        cautela: 'C15: la federación es por referencia externa, jamás se copia contenido ajeno; el corpus DLUI-IT es contenido/currículo, NUNCA actor (ECO-5). Catálogo de metadatos, sin contenido sensible; versiones superadas marcadas stale y visibles (jamás se borran ni se reescriben). Vacío honesto sin fuentes (R15); orden cronológico anti-ranking (R5/ADR-036).',
      },
    });
  } catch (error) {
    throw error;
  }
});

export default router;
