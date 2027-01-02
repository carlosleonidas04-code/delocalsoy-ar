import { Router, type Request, type Response } from 'express';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { hayCorreo } from '@delocalsoy/correo';
import { prisma } from '@delocalsoy/db';
import { CuentaBorrarSchema, CuentaContrasenaSchema, CuentaCorreoSchema, CuentaNombreSchema, ResidenciaAltaSchema } from '@delocalsoy/contracts';
import { esGestion, hashPassword, requireJwt, requireRole, signToken, type Rol } from '../lib/auth.js';
import { borrarLoPropio, leerLoPropio } from '../lib/borrarCuenta.js';
import { pedirQueRevisenLosTextos } from '../lib/textosPropios.js';
import { conContrasena } from '../lib/contrasena.js';
import { anularEnlaces, esperaPara, pedirCorreo, tomarCuenta } from '../lib/correos.js';
import { leerSeguidos } from '../lib/confirmaciones.js';
import { frenosQueLeTocan, loQueSeLee } from '../lib/frenosDeLugar.js';
import { ABIERTOS, faltaParaPublicar, faltaParaRecibirPedidos, miTitularidad, segundoPasoActivo, sinDatos, soltarComercios, type TitularFila } from '../lib/titular.js';
import { resumenDe } from '../lib/resumenDeComercio.js';
import { pasoElLimite, responder429 } from '../lib/rate-limit.js';
import { abrirSesion, cerrarTodas } from '../lib/sesiones.js';
import { Rechazo, registrar } from '../nucleo/index.js';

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
    const telefonos_de_mis_comercios = await prisma.comercio_contacto.findMany({
      where: { titular: { usuario_id: session.id } },
      select: { activo_id: true, telefono: true, mostrar_whatsapp: true, cambiado_en: true },
    });
    const mis_vidrieras = await prisma.comercio_vidrieras.findMany({
      where: { titular: { usuario_id: session.id } },
      select: { activo_id: true, destacadas: true, toldo: true, frase: true, frase_hasta: true },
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
    const segundas_revisiones = await prisma.segundas_revisiones.findMany({
      where: { usuario_id: session.id },
      orderBy: { creado_en: 'asc' },
      select: { objeto_tipo: true, objeto_id: true, que_se_decidio: true, por_que: true, detalle: true, estado: true, motivo: true, creado_en: true },
    });
    const sesiones = await prisma.sesiones.findMany({
      where: { usuario_id: session.id },
      orderBy: { creada_en: 'asc' },
      select: { rol: true, creada_en: true, vence_en: true },
    });
    // Los enlaces que siguen sirviendo y los avisos por mandar; lo demás ya se borró. Lo que otra
    // cuenta pidió para este correo no se muestra; los de la contraseña, si el correo es de verdad suyo.
    const correos = await prisma.correos.findMany({
      where: { OR: [{ usuario_id: session.id }, ...(usuario.correo_confirmado_en === null ? [] : [{ para: usuario.email, clase: 'contrasena' }])] },
      orderBy: { creado_en: 'asc' },
      select: { clase: true, para: true, creado_en: true, mandado_en: true, vence_en: true },
    });
    const pedidos_sin_segundo_paso = await prisma.recuperaciones.findMany({
      where: { usuario_id: session.id },
      orderBy: { pedida_en: 'asc' },
      select: { estado: true, pedida_en: true, aviso_salio_en: true, cerrada_en: true },
    });
    const confirmaciones = await prisma.confirmaciones.findMany({
      where: { confirmante_hash: seudonimo(session.id) },
      orderBy: { creado_en: 'asc' },
      select: { objeto_tipo: true, objeto_id: true, respuesta: true, estaba_cerca: true, nota: true, creado_en: true },
    });
    const lo_que_contaste = await leerLoPropio(prisma, session.id);
    res.json({
      success: true,
      data: {
        cuenta: {
          id: usuario.id,
          email: usuario.email,
          correo_confirmado_en: usuario.correo_confirmado_en,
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
        telefonos_de_mis_comercios,
        mis_vidrieras,
        avisos,
        avisos_elegidos,
        lo_que_aviso: lo_que_aviso.map(({ caso, ...propio }) => ({ ...propio, ...caso })),
        segundas_revisiones,
        sellos,
        sesiones,
        correos,
        pedidos_sin_segundo_paso,
        confirmaciones,
        lo_que_contaste,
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
      [...porComercio.values()].map(async (f) => {
        const faltaParaRecibir = f.estado === 'comprobado' ? await faltaParaRecibirPedidos(prisma, f.activo_id) : null;
        return {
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
          falta_para_recibir_pedidos: faltaParaRecibir,
          // Por qué no entran pedidos en su lugar, como lo lee cualquiera.
          frenos_de_lugar: faltaParaRecibir?.includes('lugar_frenado') ? (await frenosQueLeTocan(prisma, f.activo.nodo_key, f.activo.subnodo_key)).map(loQueSeLee) : [],
        };
      }),
    );
    res.json({ success: true, data, count: data.length, segundo_paso_activo: await segundoPasoActivo(usuario) });
  } catch (err) {
    console.error('[me] comercios:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al obtener tus comercios' });
  }
});

// GET /api/me/comercios/:id/resumen — cuántas cosas hay en cada pestaña (5.8).
// Para quien no es su titular comprobado, el comercio no está.
router.get('/comercios/:id/resumen', requireJwt, async (req: Request, res: Response) => {
  res.set('Cache-Control', 'no-store');
  try {
    const titular = await miTitularidad(prisma, req.params.id, (res.locals.usuario as { id: string }).id);
    res.json({ success: true, data: await resumenDe(titular) });
  } catch (err) {
    if (err instanceof Rechazo) {
      res.status(err.status).json({ success: false, error: err.message });
      return;
    }
    console.error('[me] resumen:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al obtener el resumen' });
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

// ─── Corregir los datos y borrar la cuenta (8.4) ───

const datosInvalidos = (res: Response): void => {
  res.status(400).json({ success: false, error: 'datos inválidos' });
};

// PUT /api/me/nombre — lo ve solo la persona: ningún reporte ni respuesta lo muestra.
router.put('/nombre', requireJwt, async (req: Request, res: Response) => {
  const cuerpo = CuentaNombreSchema.safeParse(req.body ?? {});
  if (!cuerpo.success) return datosInvalidos(res);
  try {
    const { id } = res.locals.usuario as { id: string };
    const { count } = await prisma.usuarios.updateMany({ where: { id }, data: { display_name: cuerpo.data.display_name } });
    if (count === 0) {
      res.status(401).json({ success: false, error: 'sesión inválida: el usuario no existe' });
      return;
    }
    res.json({ success: true, data: { display_name: cuerpo.data.display_name } });
  } catch (err) {
    console.error('[me] nombre:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al guardar el nombre' });
  }
});

// PUT /api/me/contrasena — pide la de ahora. Se cierran las demás sesiones y
// esta sigue, con un pase nuevo.
router.put('/contrasena', requireJwt, async (req: Request, res: Response) => {
  const cuerpo = CuentaContrasenaSchema.safeParse(req.body ?? {});
  if (!cuerpo.success) return datosInvalidos(res);
  try {
    const usuario = await conContrasena(res, cuerpo.data.password);
    if (!usuario) return;
    const cambiada = await registrar({
      escribir: async (tx) => {
        await tomarCuenta(tx, usuario.id);
        await tx.sesiones.deleteMany({ where: { usuario_id: usuario.id } });
        await anularEnlaces(tx, usuario);
        if (usuario.correo_confirmado_en !== null && hayCorreo()) await pedirCorreo(tx, 'aviso_contrasena', usuario.email, usuario.id);
        // La misma que se comprobó: si cambió en el medio, no se pisa, y esta sesión ya se cerró.
        if ((await tx.usuarios.count({ where: { id: usuario.id, password_hash: usuario.password_hash } })) === 0) throw new Rechazo(401, 'sesión inválida: la contraseña cambió recién');
        return tx.usuarios.update({
          where: { id: usuario.id },
          data: { password_hash: hashPassword(cuerpo.data.nueva), session_epoch: { increment: 1 } },
        });
      },
      sello: () => ({ tipo: 'system.cuenta', payload: { accion: 'contrasena', rol: usuario.rol } }),
    });
    if (cambiada.estado === 'duplicado') throw new Error('sello duplicado');
    // El rol del pase y no el de la base: quien modera sin segundo paso sigue como ciudadano.
    const { rol } = res.locals.usuario as { rol: Rol };
    const epoch = cambiada.fila.session_epoch;
    await abrirSesion(req, res, { usuarioId: usuario.id, rol, epoch });
    res.set('Cache-Control', 'no-store').json({ success: true, data: { token: signToken({ id: usuario.id, rol, ses: epoch }) } });
  } catch (err) {
    if (err instanceof Rechazo) {
      res.status(err.status).json({ success: false, error: err.message });
      return;
    }
    console.error('[me] contraseña:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al cambiar la contraseña' });
  }
});

const sinCorreo = (res: Response): void => {
  res.status(503).json({ success: false, error: 'todavía no se pueden mandar correos' });
};
const CORREOS_POR_HORA = 5;

// POST /api/me/correo — pide que la cuenta use otro correo. Cambia recién cuando se
// abre el enlace que llega al nuevo; al de ahora le llega un aviso. Contesta igual si
// el nuevo ya tiene una cuenta: eso lo dice el correo, a quien lo abra.
router.post('/correo', requireJwt, async (req: Request, res: Response) => {
  const cuerpo = CuentaCorreoSchema.safeParse(req.body ?? {});
  if (!cuerpo.success) return datosInvalidos(res);
  if (!hayCorreo()) return sinCorreo(res);
  try {
    const usuario = await conContrasena(res, cuerpo.data.password);
    if (!usuario) return;
    const { email } = cuerpo.data;
    if (email === usuario.email) {
      res.status(409).json({ success: false, error: 'la cuenta ya usa ese correo' });
      return;
    }
    if (await pasoElLimite(res, 'correos-de:' + usuario.id, CORREOS_POR_HORA, 3600)) return;
    // Al de ahora también le llega uno.
    const espera = (await esperaPara(usuario.email)) || (await esperaPara(email));
    if (espera > 0) return responder429(res, espera);
    await prisma.$transaction(async (tx: Parameters<typeof pedirCorreo>[0]) => {
      await tomarCuenta(tx, usuario.id);
      // Uno por vez: si se pide otro, el de antes ya no cambia nada.
      await tx.correos.deleteMany({ where: { usuario_id: usuario.id, clase: 'cambiar' } });
      await pedirCorreo(tx, 'aviso_cambio', usuario.email, usuario.id);
      await pedirCorreo(tx, 'cambiar', email, usuario.id);
    });
    res.status(202).json({ success: true, data: { pedido: true } });
  } catch (err) {
    console.error('[me] correo:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al pedir el cambio de correo' });
  }
});

// POST /api/me/correo/confirmar — manda de nuevo el enlace para confirmar el correo.
router.post('/correo/confirmar', requireJwt, async (_req: Request, res: Response) => {
  if (!hayCorreo()) return sinCorreo(res);
  try {
    const { id } = res.locals.usuario as { id: string };
    const usuario = await prisma.usuarios.findUnique({ where: { id }, select: { email: true, correo_confirmado_en: true } });
    if (usuario === null) {
      res.status(401).json({ success: false, error: 'sesión inválida: el usuario no existe' });
      return;
    }
    if (usuario.correo_confirmado_en === null) {
      if (await pasoElLimite(res, 'correos-de:' + id, CORREOS_POR_HORA, 3600)) return;
      const espera = await esperaPara(usuario.email);
      if (espera > 0) return responder429(res, espera);
      await pedirCorreo(prisma, 'confirmar', usuario.email, id);
    }
    res.status(202).json({ success: true, data: { confirmado: usuario.correo_confirmado_en !== null } });
  } catch (err) {
    console.error('[me] confirmar correo:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al pedir el enlace' });
  }
});

// POST /api/me/borrar — derecho de supresión (Ley 25.326): en el momento y sin
// vuelta. Lo publicado queda sin nombre ni correo; el seudónimo sigue en cada cosa y
// en los sellos de ingreso, así que se puede ver que es de una misma persona. El
// sello de esta ruta dice que se borró una cuenta, no cuál. Con revisar_textos, lo que
// quedó escrito va a la lista de quien modera, sin decir de quién es.
router.post('/borrar', requireJwt, async (req: Request, res: Response) => {
  const cuerpo = CuentaBorrarSchema.safeParse(req.body ?? {});
  if (!cuerpo.success) return datosInvalidos(res);
  try {
    const usuario = await conContrasena(res, cuerpo.data.password);
    if (!usuario) return;
    const conRol = () => new Rechazo(409, 'la cuenta modera o administra: primero hay que quitarle esa tarea');
    if (esGestion({ rol: usuario.rol as Rol })) throw conRol();
    const borrada = await registrar({
      escribir: async (tx) => {
        await soltarComercios(tx, usuario.id);
        await borrarLoPropio(tx, usuario.id);
        const textos = cuerpo.data.revisar_textos ? await pedirQueRevisenLosTextos(tx, usuario.id) : 0;
        // Con el rol que se miró: si se lo dieron en el medio, no se borra.
        const { count } = await tx.usuarios.deleteMany({ where: { id: usuario.id, rol: usuario.rol } });
        if (count !== 1) throw conRol();
        return textos;
      },
      sello: () => ({ tipo: 'system.cuenta', payload: { accion: 'borrada', rol: usuario.rol } }),
    });
    if (borrada.estado === 'duplicado') throw new Error('sello duplicado');
    await cerrarTodas(res, usuario.id).catch(() => undefined);
    res.json({ success: true, data: { borrada: true, textos_a_revisar: borrada.fila } });
  } catch (err) {
    if (err instanceof Rechazo) {
      res.status(err.status).json({ success: false, error: err.message });
      return;
    }
    console.error('[me] borrar:', sinDatos(err));
    res.status(500).json({ success: false, error: 'fallo al borrar la cuenta' });
  }
});

export default router;
