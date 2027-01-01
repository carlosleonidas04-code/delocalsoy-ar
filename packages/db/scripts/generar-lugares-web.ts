// WP-2.16 (Ola 2, ADR-094): escribe la lista liviana de lugares que usa el
// selector de la web, a partir de la base con su semilla. La lista dice de qué
// tipo es cada lugar y qué distrito o localidad lo contiene, dos datos que el
// catálogo de la web no tiene. No se edita a mano.
//
// Uso, desde la raíz del repo y con la base sembrada (db:deploy y db:seed):
//   DATABASE_URL=… pnpm --filter @delocalsoy/api exec tsx ../../packages/db/scripts/generar-lugares-web.ts
//
// Que la lista y la base digan lo mismo lo vigila
// apps/api/src/invariantes-territoriales.test.ts.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { SUBNODOS_NAV_CATALOG } from '../../../apps/web/src/lib/nodosSubnodosCatalog';
import { BARRIOS_REPETIDOS } from '../../../apps/web/src/lib/nodosSubnodosRepetidos';

const DESTINO = fileURLToPath(new URL('../../../apps/web/src/lib/lugaresDatos.ts', import.meta.url));
const REPETIDOS = fileURLToPath(
  new URL('../../../docs/AI_STUDIO_AUDITORIA_BARRIOS_DUPLICADOS_Y_CASCADA.md', import.meta.url),
);
const TIPOS: Record<string, string> = { district: 'd', locality: 'l', barrio: 'b', paraje: 'p', subparaje: 'p' };

// Tabla de repetidos: | Departamento | `alias` | `canónico` |
const canonicoDe = new Map(
  [...readFileSync(REPETIDOS, 'utf8').matchAll(/^\|[^|]+\| `(sj_\w+)` \| `(sj_\w+)` \|$/gm)].map((m) => [m[1], m[2]]),
);
// Los repetidos van al final: su clave también está en matchIds del que queda, y
// acá hace falta su propia dirección y su propio nombre.
const enCatalogo = new Map(
  [...SUBNODOS_NAV_CATALOG, ...BARRIOS_REPETIDOS].flatMap((s) => [s.id, ...s.matchIds].map((clave) => [clave, s] as const)),
);

const prisma = new PrismaClient();
const filas = await prisma.subnodos.findMany({ orderBy: { key: 'asc' } });
const cola = (departamento: string, clave: string) => clave.slice(`sj_${departamento}_`.length);
const porDefecto = (c: string) => c.replace(/^[bp]_/, '').replaceAll('_', '-');

const slugs = new Map<string, Set<string>>();
for (const f of filas) {
  const s = enCatalogo.get(f.key);
  if (s) slugs.set(f.nodo_key, (slugs.get(f.nodo_key) ?? new Set()).add(s.slug));
}

const departamentos = new Map<string, string[]>();
for (const f of filas) {
  const web = enCatalogo.get(f.key);
  const propia = cola(f.nodo_key, f.key);
  const usados = slugs.get(f.nodo_key)!;
  // Las direcciones que ya existen no cambian; un lugar nuevo no pisa ninguna.
  let slug = web?.slug ?? porDefecto(propia);
  if (!web) {
    if (usados.has(slug)) slug += f.type === 'locality' ? '-localidad' : '-paraje';
    if (usados.has(slug)) throw new Error(`dirección repetida: ${f.nodo_key}/${slug}`);
    usados.add(slug);
  }
  const canonico = canonicoDe.get(f.key);
  const padre = canonico ?? f.parent_key;
  const punto = f.lat === null || f.lng === null ? '' : `${+f.lat.toFixed(5)},${+f.lng.toFixed(5)}`;
  const nombre = web?.nombreCorto ?? f.label;
  if (/[|`\\$\n]/.test(nombre)) throw new Error(`nombre con un signo reservado: ${f.key}`);
  const fila = [
    propia,
    slug === porDefecto(propia) ? '' : slug,
    canonico ? '=' : TIPOS[f.type],
    padre ? cola(f.nodo_key, padre) : '',
    punto,
    nombre,
  ].join('|');
  departamentos.set(f.nodo_key, [...(departamentos.get(f.nodo_key) ?? []), fila]);
}

writeFileSync(
  DESTINO,
  `// GENERADO por packages/db/scripts/generar-lugares-web.ts: no editar a mano.
// ${filas.length} lugares de la base, uno por renglón:
//   clave sin «sj_{departamento}_» | dirección, si no sale de la clave | tipo |
//   lugar que lo contiene | punto | nombre
// Tipo: d distrito, l localidad, b barrio, p paraje, = repetido (el cuarto dato es el que vale).
export const LUGARES: Readonly<Record<string, string>> = {
${[...departamentos].map(([d, f]) => `  ${d}: \`\n${f.join('\n')}\n\`,`).join('\n')}
};
`,
);
console.log('lugares escritos: ' + filas.length);
await prisma.$disconnect();
