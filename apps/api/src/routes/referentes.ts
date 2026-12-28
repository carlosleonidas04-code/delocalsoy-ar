import { randomInt } from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { prisma } from '@delocalsoy/db';
import {
  LETRAS_DEL_PASE,
  ReferenteAmbitoSchema,
  ReferenteCodigoSchema,
  ReferenteContestarSchema,
  ReferenteNoRatificadoSchema,
  ReferentePropuestaSchema,
  ReferenteRatificacionSchema,
  ReferenteUnirSchema,
  type LoQueConfirmo,
  type OrganizacionPorConfirmar,
  type ReferenteAmbito,
  type ReferenteDeGestion,
  type ReferenteEstado,
  type ReferenteRespuesta,
} from '@delocalsoy/contracts';
import { detectaPII } from '../lib/anti-pii.js';
import { requireJwt, requireRole } from '../lib/auth.js';
import { olvidarLoPrivado } from '../lib/borrarCuenta.js';
import { conCodigo } from '../lib/conCodigo.js';
import { responderQueCambio } from '../lib/decision.js';
import { pasoElLimite } from '../lib/rate-limit.js';
import { caminoDeClaves, leerUnidades, nodoDe, ref, type Unidad } from '../lib/territorio.js';
import { hashContenido, Rechazo, registrar, seudonimo, transicionar, turno, type Tx } from '../nucleo/index.js';

/**
 * Referentes del lugar (M0-S2 #483, ADR-044; WP-3.9). La administración propone
 * con un alias, otra persona ratifica con el acta y el código de su aplicación, y
 * la persona une su cuenta con un código de una sola vez. Un referente dice si
 * conoce algo: no da permisos ni decide.
 *
 * Afuera se ve solo el alias de quien está ratificado. Ninguna lectura dice qué
 * cuenta es, quién propuso ni quién confirmó.
 */
const router: Router = Router();

const DATOS_DE_PERSONAS = 'el texto parece tener datos personales identificables (Ley 25.326)';
const DIAS_DEL_CODIGO = 7;
const POR_CONTESTAR = 50;
const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;
const no = (res: Response, estado: number, error: string, details?: unknown): void => {
  res.status(estado).json({ success: false, error, ...(details === undefined ? {} : { details }) });
};
const atender =
  (nombre: string, hacer: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    try {
      await hacer(req, res);
    } catch (err) {
      if (err instanceof Rechazo) return no(res, err.status, err.message);
      console.error(`[referentes] ${nombre}:`, err instanceof Error ? err.message : String(err));
      no(res, 500, 'fallo con los referentes');
    }
  };

interface Fila {
  id: string;
  nodo_key: string;
  subnodo_key: string | null;
  alias: string;
  ambito: ReferenteAmbito;
  porque: string | null;
  estado: ReferenteEstado;
  motivo: string | null;
  usuario_id: string | null;
  codigo_vence_en: Date | null;
  propuesto_por_hash: string;
  hash: string;
  ratificado_en: Date | null;
  created_at: Date;
}
const claveDe = (f: { nodo_key: string; subnodo_key: string | null }): string => f.subnodo_key ?? f.nodo_key;
const lugarDe = (unidades: Map<string, Unidad>, f: { nodo_key: string; subnodo_key: string | null }) =>
  ref(unidades.get(claveDe(f)) ?? unidades.get(f.nodo_key)!);

const publica = (f: Fila) => ({
  id: f.id,
  nodo_key: f.nodo_key,
  subnodo_key: f.subnodo_key,
  alias: f.alias,
  ambito: f.ambito,
  estado: f.estado,
  ratificado_en: f.ratificado_en,
  created_at: f.created_at,
});

// GET /api/referentes?nodo=&ambito= — los ratificados, por orden de alta (R5).
router.get(
  '/',
  atender('listar', async (req, res) => {
    const nodo = typeof req.query.nodo === 'string' ? req.query.nodo : undefined;
    const ambito = ReferenteAmbitoSchema.safeParse(req.query.ambito);
    const filas = (await prisma.referentes.findMany({
      where: { estado: 'ratificado', ...(nodo ? { nodo_key: nodo } : {}), ...(ambito.success ? { ambito: ambito.data } : {}) },
      orderBy: { created_at: 'asc' },
      take: 200,
    })) as Fila[];
    res.json({ success: true, data: filas.map(publica), count: filas.length });
  }),
);

// ── La administración ──

// GET /api/referentes/gestion — también los propuestos. El porqué y el motivo no son públicos.
router.get(
  '/gestion',
  requireJwt,
  requireRole('admin'),
  atender('gestión', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const mio = seudonimo(yo(res));
    const [filas, unidades] = await Promise.all([
      prisma.referentes.findMany({
        // Lo que no se ratificó lo lee quien propuso.
        where: { OR: [{ estado: { not: 'no_ratificado' } }, { propuesto_por_hash: mio }] },
        orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
        take: 500,
      }) as Promise<Fila[]>,
      leerUnidades(null),
    ]);
    const ahora = new Date();
    const data: ReferenteDeGestion[] = filas.map((f) => ({
      id: f.id,
      alias: f.alias,
      ambito: f.ambito,
      lugar: lugarDe(unidades, f),
      estado: f.estado,
      propuesto_en: f.created_at.toISOString(),
      porque: f.porque,
      es_propio: f.propuesto_por_hash === mio,
      motivo: f.motivo,
      con_cuenta: f.usuario_id !== null,
      codigo_vence_en: f.codigo_vence_en !== null && f.codigo_vence_en > ahora ? f.codigo_vence_en.toISOString() : null,
    }));
    res.json({ success: true, data });
  }),
);

// POST /api/referentes — proponer. Sin sello: el acto que se anota es ratificar.
router.post(
  '/',
  requireJwt,
  requireRole('admin'),
  atender('proponer', async (req, res) => {
    const pedido = ReferentePropuestaSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues);
    const { nodo_key, subnodo_key = null, alias, ambito, porque } = pedido.data;
    if (detectaPII(JSON.stringify({ alias, porque }))) return no(res, 400, DATOS_DE_PERSONAS);
    if (subnodo_key !== null && (await nodoDe(subnodo_key)) !== nodo_key) return no(res, 400, 'ese lugar no existe o es de otro departamento');
    const autor = seudonimo(yo(res));
    const hash = hashContenido(['social.referente_propuesto', nodo_key, subnodo_key ?? '', alias, ambito, autor].join('|'));
    const fila = await prisma.$transaction(async (tx: Tx) => {
      await turno(tx, 'referentes|' + nodo_key);
      // Dos con el mismo alias en un departamento no se distinguen.
      const repetido = await tx.referentes.count({
        where: { nodo_key, alias: { equals: alias, mode: 'insensitive' }, estado: { not: 'no_ratificado' } },
      });
      if (repetido > 0) throw new Rechazo(409, 'ya hay alguien con ese alias en el departamento');
      return tx.referentes.create({ data: { nodo_key, subnodo_key, alias, ambito, porque, propuesto_por_hash: autor, hash } });
    });
    res.status(201).json({ success: true, data: publica(fila as Fila) });
  }),
);

const MATRIZ: Readonly<Record<ReferenteEstado, readonly ReferenteEstado[]>> = {
  propuesto: ['ratificado', 'no_ratificado'],
  ratificado: [],
  no_ratificado: [],
};

/** La propuesta que se va a decidir, o null si ya respondió: quien propone no la decide. */
async function paraDecidir(req: Request, res: Response): Promise<Fila | null> {
  const fila = (await prisma.referentes.findUnique({ where: { id: req.params.id } })) as Fila | null;
  if (fila === null) no(res, 404, 'referente no encontrado');
  else if (fila.estado !== 'propuesto') responderQueCambio(res);
  else if (fila.propuesto_por_hash === seudonimo(yo(res))) no(res, 403, 'la propusiste vos: la tiene que decidir otra persona');
  else return fila;
  return null;
}

// POST /api/referentes/:id/ratificar — con el acta, que no se guarda, y el código de la aplicación.
router.post(
  '/:id/ratificar',
  requireJwt,
  requireRole('admin'),
  atender('ratificar', async (req, res) => {
    const pedido = ReferenteRatificacionSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues.map(({ path, message }) => ({ path, message })));
    const { acta, codigo } = pedido.data;
    const fila = await paraDecidir(req, res);
    if (fila === null || !(await conCodigo(res, codigo))) return;
    const mandato_hash = seudonimo(acta);
    const t = await transicionar({
      matriz: MATRIZ,
      desde: fila.estado,
      hacia: 'ratificado',
      actualizar: async (tx) => {
        const { count } = await tx.referentes.updateMany({
          where: { id: fila.id, estado: 'propuesto' },
          data: { estado: 'ratificado', mandato_hash, ratificado_en: new Date() },
        });
        return count === 0 ? null : (tx.referentes.findUniqueOrThrow({ where: { id: fila.id } }) as Promise<Fila>);
      },
      sello: (r) => ({
        tipo: 'referente.ratificado',
        payload: {
          referente_id: r.id,
          nodo_key: r.nodo_key,
          ambito: r.ambito,
          estado: r.estado,
          mandato_hash,
          ratificado_por_hash: seudonimo(yo(res)),
        },
      }),
    });
    if (t.estado !== 'hecho') {
      responderQueCambio(res);
      return;
    }
    res.json({ success: true, data: publica(t.fila) });
  }),
);

// POST /api/referentes/:id/no-ratificar — el motivo lo lee quien propuso.
router.post(
  '/:id/no-ratificar',
  requireJwt,
  requireRole('admin'),
  atender('no ratificar', async (req, res) => {
    const pedido = ReferenteNoRatificadoSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues);
    const { motivo } = pedido.data;
    if (detectaPII(motivo)) return no(res, 400, DATOS_DE_PERSONAS);
    const fila = await paraDecidir(req, res);
    if (fila === null) return;
    const t = await transicionar({
      matriz: MATRIZ,
      desde: fila.estado,
      hacia: 'no_ratificado',
      actualizar: async (tx) => {
        const { count } = await tx.referentes.updateMany({
          where: { id: fila.id, estado: 'propuesto' },
          // La huella se libera: se puede volver a proponer.
          data: { estado: 'no_ratificado', motivo, hash: `${fila.hash}:${fila.id}` },
        });
        return count === 0 ? null : fila;
      },
      sello: (r) => ({ tipo: 'referente.no_ratificado', payload: { referente_id: r.id, nodo_key: r.nodo_key, ambito: r.ambito } }),
    });
    if (t.estado !== 'hecho') {
      responderQueCambio(res);
      return;
    }
    res.json({ success: true, data: { id: fila.id, estado: 'no_ratificado' } });
  }),
);

// POST /api/referentes/:id/codigo — el código para unir la cuenta. Se ve una sola
// vez. Si ya había una cuenta unida, deja de confirmar en el momento.
router.post(
  '/:id/codigo',
  requireJwt,
  requireRole('admin'),
  atender('código', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const pedido = ReferenteCodigoSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues.map(({ path, message }) => ({ path, message })));
    const id = req.params.id;
    if ((await prisma.referentes.count({ where: { id, estado: 'ratificado' } })) === 0) return no(res, 404, 'no hay un referente ratificado con ese código');
    if (!(await conCodigo(res, pedido.data.codigo))) return;
    const secreto = Array.from({ length: 10 }, () => LETRAS_DEL_PASE[randomInt(LETRAS_DEL_PASE.length)]).join('');
    const vence_en = new Date(Date.now() + DIAS_DEL_CODIGO * 86_400_000);
    const r = await registrar({
      escribir: async (tx) => {
        await olvidarLoPrivado(tx, id);
        return tx.referentes.update({ where: { id }, data: { codigo_huella: huellaDe(secreto), codigo_vence_en: vence_en, usuario_id: null } });
      },
      sello: () => ({ tipo: 'referente.cuenta', payload: { referente_id: id, accion: 'codigo' } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.status(201).json({ success: true, data: { codigo: `RF-${secreto.slice(0, 5)}-${secreto.slice(5)}`, vence_en } });
  }),
);

/** 10 letras al azar entre 32: no se adivinan probando, tampoco con la huella a la vista. */
const huellaDe = (secreto: string): string => hashContenido('referente|' + secreto);

// ── La persona referente ──

// POST /api/referentes/unir — usa el código con la propia cuenta.
router.post(
  '/unir',
  requireJwt,
  atender('unir', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const pedido = ReferenteUnirSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues.map(({ path, message }) => ({ path, message })));
    const usuario = yo(res);
    if ((res.locals.usuario as { rol: string }).rol === 'visitante') return no(res, 403, 'una cuenta de visitante solo puede mirar');
    if (await pasoElLimite(res, 'referente:' + usuario, 20, 3600)) return;
    const codigo_huella = huellaDe(pedido.data.codigo);
    const r = await registrar({
      escribir: async (tx) => {
        await turno(tx, 'referente-cuenta|' + usuario);
        // Si la está borrando, espera a que termine y ya no la encuentra.
        const sigue = (await tx.$queryRaw`SELECT 1 FROM usuarios WHERE id = ${usuario} FOR KEY SHARE`) as unknown[];
        if (sigue.length === 0) throw new Rechazo(401, 'esa cuenta ya no existe');
        const fila = (await tx.referentes.findUnique({ where: { codigo_huella } })) as Fila | null;
        if (fila === null || fila.estado !== 'ratificado' || fila.codigo_vence_en === null || fila.codigo_vence_en <= new Date()) {
          throw new Rechazo(404, 'ese código no sirve: venció, ya se usó o está mal escrito');
        }
        if (fila.propuesto_por_hash === seudonimo(usuario)) throw new Rechazo(403, 'quien propone a alguien no puede ser esa persona');
        if ((await tx.referentes.count({ where: { usuario_id: usuario } })) > 0) throw new Rechazo(409, 'tu cuenta ya es de un referente');
        const { count } = await tx.referentes.updateMany({
          where: { id: fila.id, codigo_huella },
          data: { usuario_id: usuario, codigo_huella: null, codigo_vence_en: null },
        });
        if (count === 0) throw new Rechazo(404, 'ese código no sirve: venció, ya se usó o está mal escrito');
        return fila.id;
      },
      sello: (referente_id) => ({ tipo: 'referente.cuenta', payload: { referente_id, accion: 'unida' } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { unida: true } });
  }),
);

const ORGANIZACIONES = ['organizacion', 'institucion', 'cooperativa'];
interface Actor {
  id: string;
  nombre_publico: string | null;
  nodo_key: string;
  subnodo_key: string | null;
  descripcion: string | null;
  created_by_hash: string;
  created_at: Date;
}
/** Le toca si uno de los dos lugares contiene al otro: de «Capital» puede saber alguien de cualquier barrio. */
function leToca(unidades: Map<string, Unidad>, referente: Fila, actor: Actor): boolean {
  if (referente.nodo_key !== actor.nodo_key) return false;
  const [a, b] = [claveDe(referente), claveDe(actor)];
  return caminoDeClaves(unidades, a).includes(b) || caminoDeClaves(unidades, b).includes(a);
}
const miReferente = (base: Pick<Tx, 'referentes'>, usuario: string): Promise<Fila | null> =>
  base.referentes.findFirst({ where: { usuario_id: usuario, estado: 'ratificado' } }) as Promise<Fila | null>;

// GET /api/referentes/mio — lo que me toca contestar, o null si la cuenta no es de un referente.
router.get(
  '/mio',
  requireJwt,
  atender('mío', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    const yoSoy = await miReferente(prisma, yo(res));
    if (yoSoy === null) {
      res.json({ success: true, data: null });
      return;
    }
    const [unidades, actores, respuestas] = await Promise.all([
      leerUnidades(yoSoy.nodo_key),
      prisma.actores_sociales.findMany({
        where: {
          nodo_key: yoSoy.nodo_key,
          tipo: { in: ORGANIZACIONES },
          verificacion: 'declarado',
          // Lo que cargó uno mismo le toca de cerca.
          created_by_hash: { not: seudonimo(yo(res)) },
          respuestas: { none: { referente_id: yoSoy.id } },
        },
        orderBy: [{ created_at: 'asc' }, { id: 'asc' }],
      }) as Promise<Actor[]>,
      prisma.referente_respuestas.findMany({
        where: { referente_id: yoSoy.id },
        include: { actor: true },
        orderBy: [{ creado_en: 'desc' }, { actor_id: 'desc' }],
        take: POR_CONTESTAR,
      }) as Promise<{ actor: Actor; respuesta: ReferenteRespuesta; creado_en: Date }[]>,
    ]);
    const enPalabras = (a: Actor): OrganizacionPorConfirmar => ({
      id: a.id,
      nombre: a.nombre_publico ?? '',
      lugar: lugarDe(unidades, a),
      dice: a.descripcion,
      cargada_en: a.created_at.toISOString(),
    });
    const meTocan = actores.filter((a) => leToca(unidades, yoSoy, a));
    const data: LoQueConfirmo = {
      referente: { alias: yoSoy.alias, ambito: yoSoy.ambito, lugar: lugarDe(unidades, yoSoy) },
      por_contestar: meTocan.slice(0, POR_CONTESTAR).map(enPalabras),
      esperan: meTocan.length,
      contestadas: respuestas.map((r) => ({ ...enPalabras(r.actor), respuesta: r.respuesta, en: r.creado_en.toISOString() })),
    };
    res.json({ success: true, data });
  }),
);

/**
 * Guarda o saca la respuesta y deja la organización como corresponde. Se sella
 * confirmar y dejar de confirmar. Que alguien no la conoce no se anota: el
 * registro es público.
 */
async function contestar(req: Request, res: Response, respuesta: ReferenteRespuesta | null): Promise<void> {
  const usuario = yo(res);
  const actor_id = req.params.actorId;
  const yoSoy = await miReferente(prisma, usuario);
  if (yoSoy === null) return no(res, 403, 'esto lo contesta un referente del lugar');
  const actor = (await prisma.actores_sociales.findFirst({ where: { id: actor_id, tipo: { in: ORGANIZACIONES } } })) as Actor | null;
  if (actor === null || !leToca(await leerUnidades(yoSoy.nodo_key), yoSoy, actor)) return no(res, 404, 'organización no encontrada');
  if (actor.created_by_hash === seudonimo(usuario)) return no(res, 403, 'la cargaste vos: la tiene que confirmar otro referente');

  const llave = { referente_id: yoSoy.id, actor_id };
  const confirmaba = async (base: Pick<Tx, 'referente_respuestas'>): Promise<boolean> =>
    (await base.referente_respuestas.count({ where: { ...llave, respuesta: 'confirma' } })) > 0;
  const antes = await confirmaba(prisma);
  const guardar = async (tx: Tx): Promise<boolean> => {
    await turno(tx, 'actor|' + actor_id);
    await turno(tx, 'referente|' + yoSoy.id);
    // Mientras tanto le pudieron sacar la cuenta, o contestó desde otro teléfono.
    if ((await miReferente(tx, usuario))?.id !== yoSoy.id) throw new Rechazo(403, 'esto lo contesta un referente del lugar');
    if ((await confirmaba(tx)) !== antes) throw new Rechazo(409, 'tu respuesta cambió mientras tanto');
    if (respuesta === null) await tx.referente_respuestas.deleteMany({ where: llave });
    else {
      await tx.referente_respuestas.upsert({
        where: { referente_id_actor_id: llave },
        create: { ...llave, respuesta },
        update: { respuesta, creado_en: new Date() },
      });
    }
    const confirmada = (await tx.referente_respuestas.count({ where: { actor_id, respuesta: 'confirma' } })) > 0;
    await tx.actores_sociales.update({ where: { id: actor_id }, data: { verificacion: confirmada ? 'validado_por_referente' : 'declarado' } });
    return confirmada;
  };
  const confirma = respuesta === 'confirma';
  if (confirma === antes) await prisma.$transaction(guardar);
  else {
    const r = await registrar({
      escribir: guardar,
      sello: (confirmada) => ({
        tipo: 'social.actor_confirmado',
        // Sin el tema: con el lugar de la organización alcanzaría para saber quién fue.
        payload: { actor_id, accion: confirma ? 'confirma' : 'deja_de_confirmar', confirmada },
      }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
  }
  res.json({ success: true, data: { id: actor_id, respuesta } });
}

// PUT /api/referentes/mio/organizaciones/:actorId — decir si uno la conoce.
router.put(
  '/mio/organizaciones/:actorId',
  requireJwt,
  atender('contestar', async (req, res) => {
    const pedido = ReferenteContestarSchema.safeParse(req.body);
    if (!pedido.success) return no(res, 400, 'datos inválidos', pedido.error.issues);
    await contestar(req, res, pedido.data.respuesta);
  }),
);

// DELETE /api/referentes/mio/organizaciones/:actorId — corregir: vuelve a esperar respuesta.
router.delete('/mio/organizaciones/:actorId', requireJwt, atender('corregir', (req, res) => contestar(req, res, null)));

export default router;
