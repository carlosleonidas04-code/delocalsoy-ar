// Quién modera y quién administra, desde el servidor. Lo corre quien opera,
// después de comprobar por otro medio que el correo es el de la persona.
//
//   pnpm --filter @delocalsoy/api equipo dar <correo> moderador|admin
//     Da el rol, cierra las sesiones de esa cuenta, deja sello y muestra el
//     código para activar el segundo paso. Sin activarlo no se puede moderar.
//   pnpm --filter @delocalsoy/api equipo sacar <correo>
//     Vuelve a ser una cuenta común. Lo que ya decidió no cambia.
//
// Usa DATABASE_URL y el mismo JWT_SECRET que la API.
import { prisma } from '@delocalsoy/db';
import { darRol, ROLES_DEL_EQUIPO, sacarRol, type RolDelEquipo } from '../src/lib/equipo.js';

const USO = 'Uso: equipo dar <correo> moderador|admin [--confirmado]\n     equipo sacar <correo>';
const confirmado = process.argv.includes('--confirmado');
const [accion, correo, rol, ...sobra] = process.argv.slice(2).filter((a) => a !== '--confirmado');

async function correr(): Promise<void> {
  if (correo === undefined || sobra.length > 0) throw new Error(USO);
  if (accion === 'sacar' && rol === undefined) {
    const { antes } = await sacarRol(correo);
    console.log(`Listo: dejó de tener el rol ${antes} y sus sesiones quedaron cerradas.`);
    return;
  }
  if (accion !== 'dar' || !(ROLES_DEL_EQUIPO as readonly string[]).includes(rol ?? '')) throw new Error(USO);
  const { ahora, permiso } = await darRol(correo, rol as RolDelEquipo, confirmado);
  console.log(`Listo: ahora tiene el rol ${ahora}. Tiene que volver a entrar.`);
  if (permiso === null) console.log('Ya tiene el segundo paso activo.');
  else console.log(`Código para activar el segundo paso (un solo uso, vence en 3 días): ${permiso}\nPasáselo por un medio que no sea su correo.`);
}

const error = await correr().then(() => null, (err: unknown) => (err instanceof Error ? err.message : String(err)));
if (error !== null) console.error(error);
await prisma.$disconnect();
process.exit(error === null ? 0 : 1);
