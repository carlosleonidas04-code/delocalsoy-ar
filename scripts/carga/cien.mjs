/**
 * Prueba de carga (7.8): muchas personas mirando a la vez, 25 segundos.
 * Cada una abre una pantalla (4 pedidos seguidos), la mira de 1 a 3 segundos y sigue.
 *
 *   node scripts/carga/cien.mjs [personas=100] [api=http://127.0.0.1:3000]
 *
 * Falla si algo no contesta bien o si 1 de cada 20 pedidos tarda más de 1 segundo.
 * Contra una API propia, en la misma máquina: nunca contra la que usa la gente.
 */
const personas = Number(process.argv[2] ?? 100);
const api = new URL(process.argv[3] ?? 'http://127.0.0.1:3000');
if (!['127.0.0.1', 'localhost'].includes(api.hostname)) throw new Error('solo contra esta misma máquina');
const SEGUNDOS = 25;
const TOPE_MS = 1000;
const LUGAR = 'capital';
const caminos = [
  '/api/health', '/api/territorio', `/api/territorio/${LUGAR}`, `/api/territorio/${LUGAR}/hijos`, `/api/territorio/${LUGAR}/reportes`,
  `/api/nodos/${LUGAR}`, `/api/nodos/${LUGAR}/subnodos`, `/api/nodos/${LUGAR}/features`, `/api/nodos/${LUGAR}/reportes`,
  '/api/activos', '/api/comercios', '/api/showcase', '/api/fuentes', '/api/sellos',
];

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const tiempos = new Map(caminos.map((c) => [c, []]));
const fallas = new Map();
const fin = Date.now() + SEGUNDOS * 1000;

await Promise.all(
  Array.from({ length: personas }, async () => {
    await esperar(Math.random() * 2000);
    while (Date.now() < fin) {
      for (let i = 0; i < 4; i++) {
        const camino = caminos[Math.floor(Math.random() * caminos.length)];
        const desde = performance.now();
        let como;
        try {
          const res = await fetch(new URL(camino, api));
          await res.arrayBuffer();
          como = res.status;
        } catch {
          como = 'no contestó';
        }
        if (como !== 200) fallas.set(`${camino} → ${como}`, (fallas.get(`${camino} → ${como}`) ?? 0) + 1);
        tiempos.get(camino).push(performance.now() - desde);
      }
      await esperar(1000 + Math.random() * 2000);
    }
  }),
);

const corte = (lista, parte) => Math.round([...lista].sort((a, b) => a - b)[Math.floor(lista.length * parte)] ?? 0);
const todos = [...tiempos.values()].flat();
console.log(`${personas} personas, ${todos.length} pedidos (${Math.round(todos.length / SEGUNDOS)} por segundo)`);
console.log(`la mitad en ${corte(todos, 0.5)} ms; 19 de 20 en ${corte(todos, 0.95)} ms`);
console.table([...tiempos].map(([camino, t]) => ({ camino, pedidos: t.length, mitad: corte(t, 0.5), '19 de 20': corte(t, 0.95) })).sort((a, b) => b['19 de 20'] - a['19 de 20']));
for (const [que, n] of fallas) console.error(`FALLA ${que}: ${n}`);
if (fallas.size > 0 || corte(todos, 0.95) > TOPE_MS) process.exitCode = 1;
