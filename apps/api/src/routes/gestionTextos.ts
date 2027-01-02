import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { RevisarTextoSchema, sacarDelTexto } from '@delocalsoy/contracts';
import { requireJwt, requireRole } from '../lib/auth.js';
import { responderQueCambio } from '../lib/decision.js';
import { cambiarTexto, hoyEnSanJuan, rehacerElIndice, textoDe, vistoDelTexto, type PedidoFila } from '../lib/textosPropios.js';
import { Rechazo, registrar, turno } from '../nucleo/index.js';

/**
 * Textos para revisar (8.4): lo que quedó de quien borró su cuenta y pidió que le saquen
 * sus datos. Va texto por texto, sin decir de quién es ni cuáles son de la misma persona.
 */
const router: Router = Router();
const POR_PAGINA = 10;
const modera = [requireJwt, requireRole('moderador', 'admin')];
const noEsta = () => new Rechazo(404, 'ese texto ya no espera una revisión');

const fallo = (res: Response, donde: string, err: unknown): void => {
  if (err instanceof Rechazo) {
    res.status(err.status).json({ success: false, error: err.message });
    return;
  }
  // Sin el mensaje: el de la base puede traer el texto.
  console.error('[gestion-textos] ' + donde + ':', err instanceof Error ? err.name : 'error');
  res.status(500).json({ success: false, error: 'fallo con los textos para revisar' });
};

// GET /api/gestion/textos?pagina= — primero lo que vence antes. El texto no va: se abre de a uno.
router.get('/textos', ...modera, async (req: Request, res: Response) => {
  const pagina = Number(req.query.pagina ?? 1);
  if (!Number.isInteger(pagina) || pagina < 1 || pagina > 10_000) {
    res.status(400).json({ success: false, error: 'consulta inválida' });
    return;
  }
  try {
    const [filas, total] = (await Promise.all([
      prisma.textos_a_revisar.findMany({
        orderBy: [{ vence_el: 'asc' }, { id: 'asc' }],
        take: POR_PAGINA,
        skip: (pagina - 1) * POR_PAGINA,
        select: { id: true, donde: true, vence_el: true },
      }),
      prisma.textos_a_revisar.count(),
    ])) as [Array<{ id: string; donde: string; vence_el: string }>, number];
    const hoy = hoyEnSanJuan();
    res.json({ success: true, data: filas.map((f) => ({ ...f, vencido: f.vence_el < hoy })), total, pagina, por_pagina: POR_PAGINA });
  } catch (err) {
    fallo(res, 'lista', err);
  }
});

// GET /api/gestion/textos/:id — abrirlo queda anotado en accesos_a_datos.
router.get('/textos/:id', ...modera, async (req: Request, res: Response) => {
  try {
    const p = (await prisma.textos_a_revisar.findUnique({ where: { id: req.params.id } })) as PedidoFila | null;
    if (p === null) throw noEsta();
    const texto = await textoDe(prisma, p);
    if (texto === null) {
      // Lo que se publicó ya no está: no queda nada que revisar.
      await prisma.textos_a_revisar.deleteMany({ where: { id: p.id } });
      throw noEsta();
    }
    const quien = (res.locals.usuario as { id: string }).id;
    await prisma.accesos_a_datos.create({ data: { usuario_id: quien, objeto_tipo: 'texto_propio', objeto_id: p.id, campos: [p.donde] } });
    res.json({ success: true, data: { id: p.id, donde: p.donde, texto, visto: vistoDelTexto(texto) } });
  } catch (err) {
    fallo(res, 'abrir', err);
  }
});

class Cambio extends Error {}

// POST /api/gestion/textos/:id/revision — dejarlo, sacar una parte o sacarlo entero. No se puede deshacer.
router.post('/textos/:id/revision', ...modera, async (req: Request, res: Response) => {
  const pedido = RevisarTextoSchema.safeParse(req.body);
  if (!pedido.success) {
    res.status(400).json({ success: false, error: 'datos inválidos', details: pedido.error.issues.map(({ path, message }) => ({ path, message })) });
    return;
  }
  const { visto, que, partes } = pedido.data;
  try {
    const r = await registrar({
      escribir: async (tx) => {
        await turno(tx, 'texto_propio|' + req.params.id);
        const p = (await tx.textos_a_revisar.findUnique({ where: { id: req.params.id } })) as PedidoFila | null;
        if (p === null) throw noEsta();
        const texto = await textoDe(tx, p);
        if (texto === null || vistoDelTexto(texto) !== visto) throw new Cambio();
        if (que !== 'nada') {
          const sin = que === 'todo' ? null : sacarDelTexto(texto, partes);
          if (sin !== null && sin.noEstan.length > 0) throw new Rechazo(400, 'hay algo que no está escrito así en el texto');
          if (!(await cambiarTexto(tx, p, texto, sin?.texto ?? null))) throw new Cambio();
        }
        await tx.textos_a_revisar.delete({ where: { id: p.id } });
        return p;
      },
      // Ni de qué era ni quién lo miró: con la fecha alcanzaría para encontrarlo.
      sello: () => ({ tipo: 'contenido.texto_propio_revisado', payload: { accion: que } }),
    });
    if (r.estado === 'duplicado') throw new Error('sello duplicado');
    if (que !== 'nada') await rehacerElIndice(prisma, r.fila).catch((err: unknown) => console.error('[gestion-textos] índice:', err instanceof Error ? err.name : 'error'));
    res.json({ success: true, data: { id: req.params.id, que } });
  } catch (err) {
    if (err instanceof Cambio) responderQueCambio(res);
    else fallo(res, 'revisar', err);
  }
});

export default router;
