import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '@delocalsoy/db';
import { ResidenciaAltaSchema } from '@delocalsoy/contracts';
import { requireJwt, requireRole, type Rol } from '../lib/auth.js';
import { leerSeguidos } from '../lib/confirmaciones.js';
import { ABIERTOS, faltaParaPublicar, faltaParaRecibirPedidos, segundoPasoActivo, sinDatos, type TitularFila } from '../lib/titular.js';
import { cerrarTodas } from '../lib/sesiones.js';

/**
 * Dominio «mi cuenta» — ARTEFACTOS-ROLES AR1 (#400, épica #399).
 *
 * PUT /api/me/residencia — auto-declaración de residencia (decisión DH
 * 2026-11-06: vecino = ATRIBUTO de residencia sobre la cuenta ciudadana,
 * NO rol nuevo). R15: auto-declaración honesta SIN verificación; sin
 * domicilio jamás (Ley 25.326, ADR-027) — solo la clave del subnodo real
 * del vocabulario (validada contra la tabla subnodos) y su timestamp.
 * La re-declaración actualiza el atributo y sella de nuevo (append-only:
 * el historial de declaraciones vive en events_raw).
 *
 * Sello 'residencia.declarada' en events_raw SIN PII (Ley 25.326): solo
 * {subnodo_key, created_by_hash} — el pseudónimo sha256(usuario_id)
 * truncado (patrón CORE-005 R2). Sin sello no hay declaración acreditada
 * (R4/R15): rollback del atributo si el sello falla.
 *
 * Visitante: SOLO LECTURA en v0.2 (decisión DH) — requireRole excluye el
 * rol visitante: la API es la compuerta (403 real), nada se simula (R15).
 */
const router: Router = Router();

// Pseudónimo del declarante: sha256(usuario_id) truncado — irreversible, sin PII.
function seudonimo(usuarioId: string): string {
  return createHash('sha256').update(usuarioId).digest('hex').slice(0, 32);
}

type UsuarioRow = {
  id: string;
  residencia_subnodo_key: string | null;
  residencia_declarada_en: Date | null;
};

// PUT /api/me/residencia — ciudadano|moderador|admin autenticado (el
// visitante NO declara residencia: su ancla es el tránsito, no la radicación).
router.put('/residencia', requireJwt, requireRole('ciudadano', 'moderador', 'admin'), async (req: Request, res: Response) => {
  let parsed: z.infer<typeof ResidenciaAltaSchema>;
  try {
    parsed = ResidenciaAltaSchema.parse(req.body ?? {});
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'datos inválidos', details: error.issues });
      return;
    }
    throw error;
  }

  try {
    const session = res.locals.usuario as { id: string; rol: Rol };
    const subnodo = await prisma.subnodos.findUnique({ where: { key: parsed.subnodo_key } });
    if (subnodo === null) {
      res.status(400).json({
        success: false,
        error: 'el subnodo declarado no existe en el vocabulario del nodo — la residencia se ancla a un subnodo real (R15)',
      });
      return;
    }

    const usuario = (await prisma.usuarios.findUnique({ where: { id: session.id } })) as UsuarioRow | null;
    if (usuario === null) {
      res.status(401).json({ success: false, error: 'sesión inválida: el usuario no existe' });
      return;
    }

    const declaradaEn = new Date();
    await prisma.usuarios.update({
      where: { id: session.id },
      data: { residencia_subnodo_key: parsed.subnodo_key, residencia_declarada_en: declaradaEn },
    });

    const autor = seudonimo(session.id);
    const hash = createHash('sha256')
      .update(
        'residencia.declarada' +
          '|' +
          declaradaEn.toISOString() +
          '|' +
          JSON.stringify({ subnodo_key: parsed.subnodo_key, created_by_hash: autor })
      )
      .digest('hex');
    try {
      await prisma.events_raw.create({
        data: {
          type: 'residencia.declarada',
          payload: { subnodo_key: parsed.subnodo_key, created_by_hash: autor } as object,
          hash,
          occurred_at: declaradaEn,
        },
      });
    } catch (err) {
      // Rollback (R4/R15): sin sello no hay declaración acreditada — el
      // atributo vuelve al estado previo (incluido null, primera vez).
      await prisma.usuarios
        .update({
          where: { id: session.id },
          data: {
            residencia_subnodo_key: usuario.residencia_subnodo_key,
            residencia_declarada_en: usuario.residencia_declarada_en,
          },
        })
        .catch(() => undefined);
      console.error('[me] sellar residencia:', err instanceof Error ? err.message : String(err));
      res.status(500).json({ success: false, error: 'no se pudo sellar la residencia declarada' });
      return;
    }

    res.json({
      success: true,
      data: { residencia_subnodo_key: parsed.subnodo_key, residencia_declarada_en: declaradaEn },
    });
  } catch (err) {
    // AUD-06 (#100): el detalle queda server-side, nunca en la respuesta.
    console.error('[me] residencia:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al declarar la residencia' });
  }
});


// ─── OBJE-CAMPUS RFC-006 (#577, épica #531) — derechos del titular (R9) ───

// GET /api/me/export — derecho de ACCESO (ARCO, Ley 25.326): la cuenta
// exporta SUS datos — perfil completo (incluido el email, que es dato del
// propio titular, jamás de terceros) + su huella en events_raw (sellos cuyo
// payload la referencia por usuario_id o por su pseudónimo created_by_hash,
// patrón CORE-005 R2). Jamás datos de terceros: el filtro es por identidad
// de la sesión, no una búsqueda libre. Cualquier rol autenticado (el
// visitante también es titular de sus datos).
router.get('/export', requireJwt, async (req: Request, res: Response) => {
  const session = res.locals.usuario as { id: string; rol: Rol };
  // AUD-08 (#102): async handler con try/catch — Express 4 no atrapa promesas.
  try {
    const usuario = await prisma.usuarios.findUnique({ where: { id: session.id } });
    if (!usuario) {
      res.status(401).json({ success: false, error: 'sesión inválida: el usuario no existe' });
      return;
    }
    const sellos = await prisma.events_raw.findMany({
      where: {
        OR: [
          { payload: { path: ['usuario_id'], equals: session.id } },
          { payload: { path: ['created_by_hash'], equals: seudonimo(session.id) } },
        ],
      },
      orderBy: { occurred_at: 'asc' },
      select: { type: true, payload: true, occurred_at: true },
    });
    // Sin la huella del expediente: no dice nada que la persona no sepa.
    const reclamos = (await prisma.comercio_titulares.findMany({
      where: { usuario_id: session.id },
      orderBy: { creado_en: 'asc' },
    })) as TitularFila[];
    const comercios_reclamados = reclamos.map(({ expediente_huella: _huella, usuario_id: _cuenta, ...propio }) => propio);
    const cuentas_para_cobrar = await prisma.comercio_cuentas_cobro.findMany({
      where: { titular: { usuario_id: session.id } },
      orderBy: { creada_en: 'asc' },
      select: { activo_id: true, tipo: true, valor: true, enlace_pago: true, estado: true, creada_en: true, comprobada_en: true, visible_desde: true },
    });
    const codigos_para_pasar = await prisma.comercio_pases.findMany({
      where: { titular: { usuario_id: session.id } },
      select: { activo_id: true, creado_en: true, vence_en: true },
    });
    const avisos = await prisma.avisos_propios.findMany({
      where: { usuario_id: session.id },
      orderBy: { creado_en: 'asc' },
      select: { clase: true, objeto_tipo: true, objeto_id: true, creado_en: true, visto_en: true },
    });
    const avisos_elegidos = await prisma.avisos_preferencias.findMany({
      where: { usuario_id: session.id },
      select: { grupo: true, prendido: true },
    });
    // Qué avisó que está mal. Lo que se decidió está en «Lo que avisaste».
    const lo_que_aviso = (await prisma.avisos_de_contenido.findMany({
      where: { usuario_id: session.id },
      orderBy: { creado_en: 'asc' },
      select: { que_tiene: true, detalle: true, creado_en: true, caso: { select: { objeto_tipo: true, objeto_id: true } } },
    })) as Array<{ caso: object }>;
    const sesiones = await prisma.sesiones.findMany({
      where: { usuario_id: session.id },
      orderBy: { creada_en: 'asc' },
      select: { rol: true, creada_en: true, vence_en: true },
    });
    const confirmaciones = await prisma.confirmaciones.findMany({
      where: { confirmante_hash: seudonimo(session.id) },
      orderBy: { creado_en: 'asc' },
      select: { objeto_tipo: true, objeto_id: true, respuesta: true, estaba_cerca: true, nota: true, creado_en: true },
    });
    res.json({
      success: true,
      data: {
        cuenta: {
          id: usuario.id,
          email: usuario.email,
          rol: usuario.rol,
          display_name: usuario.display_name,
          created_at: usuario.created_at,
          residencia_subnodo_key: usuario.residencia_subnodo_key,
          residencia_declarada_en: usuario.residencia_declarada_en,
          transito_subnodo_key: usuario.transito_subnodo_key,
          practica_acreditada: usuario.practica_acreditada,
          practica_acreditada_en: usuario.practica_acreditada_en,
          session_epoch: usuario.session_epoch,
        },
        comercios_reclamados,
        cuentas_para_cobrar,
        codigos_para_pasar,
        avisos,
        avisos_elegidos,
        lo_que_aviso: lo_que_aviso.map(({ caso, ...propio }) => ({ ...propio, ...caso })),
        sellos,
        sesiones,
        confirmaciones,
      },
      meta: { derecho: 'ARCO acceso (Ley 25.326)', alcance: 'datos propios — jamás terceros' },
    });
  } catch (error) {
    // AUD-06 (#100): el detalle queda server-side, nunca en la respuesta.
    console.error('[me] export:', error instanceof Error ? error.message : String(error));
    res.status(500).json({ success: false, error: 'fallo al exportar los datos de la cuenta' });
  }
});

// GET /api/me/comercios — los comercios que reclamó esta cuenta: en qué quedó
// cada uno, sus propios datos y, si es titular, qué le falta para vender (5.7).
router.get('/comercios', requireJwt, async (_req: Request, res: Response) => {
  const usuario = (res.locals.usuario as { id: string }).id;
  try {
    const filas = (await prisma.comercio_titulares.findMany({
      where: { usuario_id: usuario, estado: { in: ['comprobado', ...ABIERTOS, 'no_comprobado'] } },
      include: { activo: { select: { titulo: true, nodo_key: true, subnodo_key: true } } },
      orderBy: [{ creado_en: 'desc' }, { id: 'asc' }],
      take: 100,
    })) as Array<TitularFila & { activo: { titulo: string; nodo_key: string; subnodo_key: string | null } }>;
    // Un comercio, una fila: el titular comprobado, o el reclamo más nuevo.
    const porComercio = new Map<string, (typeof filas)[number]>();
    for (const f of filas) if (!porComercio.has(f.activo_id) || f.estado === 'comprobado') porComercio.set(f.activo_id, f);
    const data = await Promise.all(
      [...porComercio.values()].map(async (f) => ({
        comercio_id: f.activo_id,
        ...f.activo,
        estado: f.estado,
        en_revision: f.por_revisar_desde !== null,
        metodo: f.metodo,
        correccion_pedida: f.estado === 'a_corregir' || f.correccion_pedida,
        motivo: f.motivo,
        nombre_legal: f.nombre_legal,
        cuit: f.cuit,
        domicilio: f.domicilio,
        domicilio_es_para_reclamos: f.domicilio_es_para_reclamos,
        correo_atencion: f.correo_atencion,
        data_fiscal_url: f.data_fiscal_url,
        falta_para_publicar: f.estado === 'comprobado' ? await faltaParaPublicar(f.activo_id) : null,
        falta_para_recibir_pedidos: f.estado === 'comprobado' ? await faltaParaRecibirPedidos(prisma, f.activo_id) : null,
      })),
    );
    res.json({ success: true, data, count: data.length, segundo_paso_activo: await segundoPasoActivo(usuario) });
  } catch (err) {
    console.error('[me] comercios:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al obtener tus comercios' });
  }
});

// GET /api/me/oportunidades — lo que anotó esta cuenta en el Banco de
// Potencialidades, en cualquier estado: la lista pública lo muestra recién
// cuando alguien lo revisó.
router.get('/oportunidades', requireJwt, async (_req: Request, res: Response) => {
  try {
    const data = await prisma.oportunidades.findMany({
      where: { created_by_hash: seudonimo((res.locals.usuario as { id: string }).id) },
      select: { id: true, tipo: true, titulo: true, descripcion: true, estado: true, nodo_key: true, subnodo_key: true, created_at: true },
      orderBy: [{ created_at: 'desc' }, { id: 'asc' }],
      take: 100,
    });
    res.json({ success: true, data, count: data.length });
  } catch (err) {
    console.error('[me] oportunidades:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener lo que anotaste' });
  }
});

// GET /api/me/reportes-seguidos (WP-3.4a, P-5): lo que esta cuenta reportó,
// corroboró o contó cómo está, y qué pasó con cada uno.
router.get('/reportes-seguidos', requireJwt, async (_req: Request, res: Response) => {
  try {
    const data = await leerSeguidos(seudonimo((res.locals.usuario as { id: string }).id));
    res.json({ success: true, data, count: data.length });
  } catch (err) {
    console.error('[me] reportes seguidos:', err instanceof Error ? err.message : String(err));
    res.status(500).json({ success: false, error: 'fallo al obtener los reportes que seguís' });
  }
});

// POST /api/me/logout-all — derecho de revocación (Ley 25.326 / RFC-006):
// incrementa usuarios.session_epoch → todo JWT emitido antes queda inválido
// (401 en requireJwt) aunque no haya expirado. Sin mirar una tabla
// (la columna es un contador). También caen las sesiones largas (WP-8.1). Solo
// la sesión VIGENTE puede revocar: un token viejo ya quedó afuera por
// requireJwt; un token sin claim ses (pruebas locales) no acredita estar al
// día → fail-closed (R8). Cualquier rol autenticado revoca sus sesiones.
router.post('/logout-all', requireJwt, async (req: Request, res: Response) => {
  const session = res.locals.usuario as { id: string; rol: Rol; ses?: number };
  try {
    if (typeof session.ses !== 'number') {
      res.status(401).json({ success: false, error: 'sesión sin epoch: volvé a iniciar sesión para revocar' });
      return;
    }
    const usuario = await prisma.usuarios.findUnique({
      where: { id: session.id },
      select: { session_epoch: true },
    });
    if (!usuario) {
      res.status(401).json({ success: false, error: 'sesión inválida: el usuario no existe' });
      return;
    }
    if (usuario.session_epoch !== session.ses) {
      res.status(401).json({ success: false, error: 'sesión revocada: volvé a iniciar sesión' });
      return;
    }
    const actualizado = await prisma.usuarios.update({
      where: { id: session.id },
      data: { session_epoch: { increment: 1 } },
      select: { session_epoch: true },
    });
    await cerrarTodas(res, session.id).catch((err: unknown) =>
      console.error('[me] borrar sesiones:', err instanceof Error ? err.message : String(err)),
    );
    res.json({
      success: true,
      data: { session_epoch: actualizado.session_epoch },
      meta: { efecto: 'todo JWT emitido antes de este momento queda inválido (401), y ninguna sesión se renueva' },
    });
  } catch (error) {
    console.error('[me] logout-all:', error instanceof Error ? error.message : String(error));
    res.status(500).json({ success: false, error: 'fallo al revocar las sesiones' });
  }
});

export default router;
