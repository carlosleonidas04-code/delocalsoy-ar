import type { Response } from 'express';
import { prisma } from '@delocalsoy/db';
import { responder429 } from './rate-limit.js';
import { comprobarCodigo, segundoPasoDisponible } from './segundoPaso.js';

/**
 * El código de la aplicación, en el mismo pedido que cambia algo que importa
 * (5.7): `true` si es bueno; si no, ya respondió.
 */
export async function conCodigo(res: Response, codigo: string): Promise<boolean> {
  if (!segundoPasoDisponible()) {
    res.status(503).json({ success: false, error: 'segundo paso no disponible: falta SEGUNDO_PASO_KEY' });
    return false;
  }
  const paso = await prisma.segundo_paso.findUnique({ where: { usuario_id: (res.locals.usuario as { id: string }).id } });
  if (!paso?.activo_en) {
    res.status(409).json({ success: false, codigo: 'segundo_paso', error: 'primero activá el segundo paso' });
    return false;
  }
  const comprobado = await comprobarCodigo(paso, codigo);
  if ('esperar' in comprobado) responder429(res, comprobado.esperar);
  else if (!comprobado.bien) res.status(403).json({ success: false, codigo: 'codigo', error: 'ese código no es: probá con el que ves ahora' });
  else return true;
  return false;
}
