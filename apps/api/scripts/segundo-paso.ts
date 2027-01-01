// Segundo paso de una cuenta que modera o administra, desde el servidor. Lo
// corre quien opera, después de comprobar por otro medio que quien lo pide es
// la persona de la cuenta.
//
//   pnpm --filter @delocalsoy/api segundo-paso permiso <id de la cuenta>
//     Al dar el rol: código de un solo uso para activarlo. Vence a los 3 días.
//   pnpm --filter @delocalsoy/api segundo-paso quitar <id de la cuenta>
//     Teléfono perdido y sin repuestos: lo quita, cierra las sesiones, deja
//     sello y, si la cuenta lo necesita, da otro código.
//
// Usa DATABASE_URL y el mismo JWT_SECRET que la API.
import { anularRecuperacion, tomarCuenta } from '../src/lib/correos.js';
import { prisma } from '@delocalsoy/db';
import type { Rol } from '../src/lib/auth.js';
import { permisoParaActivar, rolExigeSegundoPaso } from '../src/lib/segundoPaso.js';
import { registrar } from '../src/nucleo/registrar.js';

const [accion, id] = process.argv.slice(2);

async function correr(): Promise<string> {
  if (!id || (accion !== 'permiso' && accion !== 'quitar')) return 'Uso: segundo-paso permiso|quitar <id de la cuenta>';
  const cuenta = await prisma.usuarios.findUnique({ where: { id }, include: { segundo_paso: true } });
  if (!cuenta) return 'No existe esa cuenta.';
  let { rol, session_epoch } = cuenta;

  if (accion === 'quitar') {
    if (!cuenta.segundo_paso) return 'Esa cuenta no tiene segundo paso.';
    const hecho = await registrar({
      escribir: async (tx) => {
        await tomarCuenta(tx, id);
        await anularRecuperacion(tx, id);
        await tx.segundo_paso.delete({ where: { usuario_id: id } });
        return tx.usuarios.update({ where: { id }, data: { session_epoch: { increment: 1 } } });
      },
      sello: (fila) => ({ tipo: 'system.segundo_paso', payload: { rol: fila.rol, accion: 'quitado_por_servidor' } }),
    });
    if (hecho.estado === 'duplicado') return 'No se pudo dejar el sello: probá de nuevo.';
    ({ rol, session_epoch } = hecho.fila);
    console.log('Listo: la cuenta quedó sin segundo paso y con las sesiones cerradas.');
  } else if (cuenta.segundo_paso?.activo_en != null) {
    return 'Esa cuenta ya lo tiene activo.';
  }

  if (!rolExigeSegundoPaso(rol as Rol)) {
    console.log('La cuenta no modera ni administra: lo activa sola desde «Mi cuenta».');
    return '';
  }
  console.log('Código para activarlo (un solo uso, vence en 3 días): ' + permisoParaActivar(id, session_epoch));
  return '';
}

const error = await correr().catch((err: unknown) => (err instanceof Error ? err.message : String(err)));
if (error) console.error(error);
await prisma.$disconnect();
process.exit(error ? 1 : 0);
