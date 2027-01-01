import { ContactoSchema, DejarComercioSchema, VidrieraSchema } from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import { Router, type Request, type Response } from 'express';
import { requireJwt } from '../lib/auth.js';
import { avisar } from '../lib/avisar.js';
import { turnoDeLosAvisos } from '../lib/avisosDeContenido.js';
import { conCodigo } from '../lib/conCodigo.js';
import { pasoElLimite } from '../lib/rate-limit.js';
import { dejarDeSerTitular, hechoDe, miTitularidad, sinDatos, turnoDelComercio } from '../lib/titular.js';
import { NoSeGuarda } from '../lib/ofertasDelTitular.js';
import { cambiarLaVidriera, miVidriera } from '../lib/vidriera.js';
import { Rechazo, registrar } from '../nucleo/index.js';

/**
 * El teléfono del comercio, dejar de ser titular (5.8, parte D) y la vidriera (parte E). Con una sesión
 * robada no se puede poner otro teléfono: pide el código de la aplicación.
 * Apagar el WhatsApp no lo pide. El número no va al aviso, al sello ni al
 * registro del servidor.
 */
const router: Router = Router();

const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;

/** Un rechazo que la pantalla distingue por su clave. */
class ConClave extends Rechazo {
  constructor(status: number, readonly codigo: string, mensaje: string) {
    super(status, mensaje);
  }
}

const ruta =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    res.set('Cache-Control', 'no-store');
    try {
      await atender(req, res);
    } catch (err) {
      if (err instanceof NoSeGuarda) {
        res.status(err.status).json({ success: false, ...err.cuerpo });
        return;
      }
      if (err instanceof Rechazo) {
        res.status(err.status).json({ success: false, error: err.message, ...(err instanceof ConClave ? { codigo: err.codigo } : {}) });
        return;
      }
      console.error('[mi-comercio] ' + nombre + ':', sinDatos(err));
      res.status(500).json({ success: false, error: 'no se pudo guardar' });
    }
  };

/** Sin los detalles completos: ninguno repite lo que se escribió. */
const invalido = (res: Response, issues: Array<{ path: PropertyKey[]; message: string }>): void => {
  res.status(400).json({ success: false, error: 'datos inválidos', details: issues.map(({ path, message }) => ({ path, message })) });
};

interface Contacto {
  telefono: string | null;
  mostrar_whatsapp: boolean;
}
type Lector = Pick<typeof prisma, 'comercio_contacto'>;

const contactoDe = async (base: Lector, activoId: string): Promise<Contacto> => {
  const fila = await base.comercio_contacto.findUnique({ where: { activo_id: activoId }, select: { telefono: true, mostrar_whatsapp: true } });
  return fila ?? { telefono: null, mostrar_whatsapp: false };
};

// GET /api/comercios/:id/contacto — el propio. Afuera sale solo por «Datos de quien vende».
router.get(
  '/:id/contacto',
  requireJwt,
  ruta('ver', async (req, res) => {
    await miTitularidad(prisma, req.params.id, yo(res));
    res.json({ success: true, data: await contactoDe(prisma, req.params.id) });
  }),
);

/** Cómo queda y si hace falta el código. */
function loQuePide(antes: Contacto, pedido: { telefono?: string | null; mostrar_whatsapp?: boolean }): { queda: Contacto; conCodigo: boolean; cambiaElTelefono: boolean } {
  const telefono = pedido.telefono === undefined ? antes.telefono : pedido.telefono;
  if (telefono === null && pedido.mostrar_whatsapp === true) throw new ConClave(409, 'falta_telefono', 'para mostrar tu WhatsApp, cargá un teléfono');
  const queda = { telefono, mostrar_whatsapp: telefono !== null && (pedido.mostrar_whatsapp ?? antes.mostrar_whatsapp) };
  const cambiaElTelefono = queda.telefono !== antes.telefono;
  return { queda, cambiaElTelefono, conCodigo: cambiaElTelefono || (queda.mostrar_whatsapp && !antes.mostrar_whatsapp) };
}

// PUT /api/comercios/:id/contacto — cargarlo, cambiarlo, sacarlo, o prender y apagar el WhatsApp.
router.put(
  '/:id/contacto',
  requireJwt,
  ruta('guardar el contacto', async (req, res) => {
    const { id } = req.params;
    const usuario = yo(res);
    const pedido = ContactoSchema.safeParse(req.body);
    if (!pedido.success) {
      invalido(res, pedido.error.issues);
      return;
    }
    const { codigo, ...cambio } = pedido.data;
    await miTitularidad(prisma, id, usuario);
    const antes = await contactoDe(prisma, id);
    const mirado = loQuePide(antes, cambio);
    if (JSON.stringify(mirado.queda) === JSON.stringify(antes)) {
      res.json({ success: true, data: antes });
      return;
    }
    let comprobado = false;
    if (mirado.conCodigo) {
      if (codigo === undefined) throw new ConClave(403, 'codigo', 'para esto hace falta el código de tu aplicación');
      if (await pasoElLimite(res, 'contacto:' + usuario, 10, 86_400)) return;
      if (!(await conCodigo(res, codigo))) return;
      comprobado = true;
    }
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        const titular = await miTitularidad(tx, id, usuario);
        // Con el turno tomado se mira de nuevo: entre medio pudo cambiar desde otro teléfono.
        const { queda, cambiaElTelefono, conCodigo: hacia_falta } = loQuePide(await contactoDe(tx, id), cambio);
        if (hacia_falta && !comprobado) throw new ConClave(409, 'cambio', 'cambió desde otro teléfono: mirá cómo quedó');
        if (queda.telefono === null) {
          const ficha = await tx.comercio_ficha.findUnique({ where: { activo_id: id }, select: { atributos: true } });
          if ((ficha?.atributos as { delivery?: boolean } | null)?.delivery === true) {
            throw new ConClave(409, 'hace_envios', 'para hacer envíos hace falta un teléfono: sacá «Hago envíos» primero');
          }
          await tx.comercio_contacto.deleteMany({ where: { activo_id: id } });
        } else {
          const datos = { titular_id: titular.id, telefono: queda.telefono, mostrar_whatsapp: queda.mostrar_whatsapp, ...(cambiaElTelefono ? { cambiado_en: new Date() } : {}) };
          await tx.comercio_contacto.upsert({ where: { activo_id: id }, create: { activo_id: id, ...datos }, update: datos });
        }
        if (cambiaElTelefono) await avisar(tx, { para: [usuario], clase: 'telefono_cambiado', objeto: { tipo: 'comercio', id }, hecho: hechoDe(titular) });
        return { queda, accion: cambiaElTelefono ? (queda.telefono === null ? 'telefono_sacado' : 'telefono') : queda.mostrar_whatsapp ? 'whatsapp_si' : 'whatsapp_no' };
      },
      // Sin el comercio: el libro cuenta cuántos hubo, no de quién.
      sello: ({ accion }) => ({ tipo: 'comercio.contacto', payload: { accion } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: r.fila.queda });
  }),
);

// POST /api/comercios/:id/dejar — el comercio sigue en la guía, sin titular.
// Con pedidos sin terminar no se puede: esa cuenta la suma el 5.11.
router.post(
  '/:id/dejar',
  requireJwt,
  ruta('dejar', async (req, res) => {
    const { id } = req.params;
    const usuario = yo(res);
    const pedido = DejarComercioSchema.safeParse(req.body);
    if (!pedido.success) {
      invalido(res, pedido.error.issues);
      return;
    }
    await miTitularidad(prisma, id, usuario);
    if (await pasoElLimite(res, 'dejar-comercio:' + usuario, 10, 86_400)) return;
    if (!(await conCodigo(res, pedido.data.codigo))) return;
    const r = await registrar({
      escribir: async (tx) => {
        await turnoDelComercio(tx, id);
        await turnoDeLosAvisos(tx, id);
        const titular = await miTitularidad(tx, id, usuario);
        await dejarDeSerTitular(tx, titular);
        await avisar(tx, { para: [usuario], clase: 'titular_terminado', objeto: { tipo: 'comercio', id }, hecho: hechoDe(titular) });
      },
      sello: () => ({ tipo: 'comercio.titular_dejado', payload: { comercio_id: id } }),
    });
    if (r.estado === 'duplicado') throw new Error('única violada');
    res.json({ success: true, data: { comercio_id: id, titular: false } });
  }),
);

// GET /api/comercios/:id/vidriera — la propia, con las ofertas que se pueden elegir.
router.get(
  '/:id/vidriera',
  requireJwt,
  ruta('ver la vidriera', async (req, res) => {
    await miTitularidad(prisma, req.params.id, yo(res));
    res.json({ success: true, data: await miVidriera(prisma, req.params.id) });
  }),
);

class SinCambios extends Error {}

// PUT /api/comercios/:id/vidriera — se ve al guardarla, sin revisión.
router.put(
  '/:id/vidriera',
  requireJwt,
  ruta('guardar la vidriera', async (req, res) => {
    const { id } = req.params;
    const usuario = yo(res);
    const pedido = VidrieraSchema.safeParse(req.body);
    if (!pedido.success) {
      invalido(res, pedido.error.issues);
      return;
    }
    await miTitularidad(prisma, id, usuario);
    if (await pasoElLimite(res, 'vidriera:' + usuario, 60, 86_400)) return;
    try {
      const r = await registrar({
        escribir: async (tx) => {
          const queda = await cambiarLaVidriera(tx, id, usuario, pedido.data);
          if (queda === null) throw new SinCambios();
          return queda;
        },
        // Que la cambió, no qué dice: la frase se borra y el sello no.
        sello: () => ({ tipo: 'comercio.vidriera', payload: { comercio_id: id } }),
      });
      if (r.estado === 'duplicado') throw new Error('única violada');
      res.json({ success: true, data: r.fila });
    } catch (err) {
      if (!(err instanceof SinCambios)) throw err;
      res.json({ success: true, data: await miVidriera(prisma, id) });
    }
  }),
);

export default router;
