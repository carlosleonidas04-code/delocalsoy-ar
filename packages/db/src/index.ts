import { PrismaClient } from '@prisma/client';

// Fix #949 (cont. de #976): el cliente se arma al importar con la
// DATABASE_URL del momento y el worker de vitest lo reutiliza entre
// archivos de test. Si el env cambió respecto del cliente vivo (p. ej. una
// suite "sin base" fijó localhost:9 y lo restauró en afterAll), el acceso
// siguiente reconstruye el cliente en vez de quedarse con uno apuntando a
// una base muerta. Fuera de tests DATABASE_URL no cambia tras el arranque,
// así que el guard no reconstruye nada.
let prisma: any;
let urlCliente: string | undefined;

function construirCliente(): any {
  try {
    const cliente = new PrismaClient();
    urlCliente = process.env.DATABASE_URL;
    return cliente;
  } catch (err) {
    // R5: el mock existe SOLO en pruebas (NODE_ENV=test). Fuera de pruebas,
    // sin base de datos se falla ruidosamente (Aterrizaje PR 1 — issue #20).
    if (process.env.NODE_ENV === 'test') {
      console.warn('[test] Database not connected — using mock');
      const noOp = {
        findMany: async () => [],
        findFirst: async () => null,
        findUnique: async () => null,
        count: async () => 0,
        create: async (d: any) => d?.data ?? {},
        update: async (d: any) => d?.data ?? {},
        delete: async () => ({}),
        $queryRaw: async () => [],
      };
      return new Proxy({}, { get: () => noOp });
    }
    throw err;
  }
}

prisma = construirCliente();

function clienteActualizado(): any {
  const url = process.env.DATABASE_URL;
  if (url !== urlCliente) {
    const previo = prisma;
    prisma = construirCliente();
    // Best-effort: no quedarse con conexiones del cliente viejo.
    if (typeof previo?.$disconnect === 'function') {
      void Promise.resolve()
        .then(() => previo.$disconnect())
        .catch(() => {});
    }
  }
  return prisma;
}

// Los métodos se bindean al cliente real: PrismaClient usa campos privados,
// así que `this` no puede ser el proxy.
const prismaVivo: any = new Proxy(
  {},
  {
    get(_target, prop) {
      const cliente = clienteActualizado();
      const value = cliente[prop];
      return typeof value === 'function' ? value.bind(cliente) : value;
    },
    has(_target, prop) {
      return prop in clienteActualizado();
    },
    getPrototypeOf() {
      return Object.getPrototypeOf(clienteActualizado());
    },
  },
);

/** Qué tiene de malo DATABASE_URL para arrancar en producción, sin mostrar su valor. */
export function problemaDeDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL ?? '';
  if (url === '') return 'falta DATABASE_URL';
  return /^postgres(ql)?:\/\/./.test(url) ? null : 'DATABASE_URL no es una dirección de Postgres';
}

export { prismaVivo as prisma };
export * from '@prisma/client';
export * from './kpi.js';
export * from './rag.js';
export * from './senales.js';
