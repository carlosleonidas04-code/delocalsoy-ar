/**
 * Service worker - UX-003 (#226): PWA instalable + offline honesto.
 * Vanilla: sin Workbox ni dependencias (no se toca el lockfile).
 *
 * Honestidad (R15):
 * - /api/* NUNCA se cachea: el dato territorial no se sirve de cache.
 * - POST/PUT/DELETE jamas se interceptan.
 * - Ante fallo de red en una navegacion se cae al shell precacheado,
 *   nunca a una pantalla que simule datos.
 */
// La compilación pone acá su huella (sinConexion.ts): cada versión guarda lo suyo.
const VERSION = 'delocalsoy-__COMPILACION__';
// Los archivos del inicio y de la bienvenida, que se bajan aparte: también los pone la compilación.
const INICIO = [];
const SUELTOS = [
  '/manifest.webmanifest',
  '/icono-delocalsoy.svg',
  '/icono-delocalsoy-maskable.svg',
];

// Sin mirar Vary: hay servidores que contestan «Vary: Origin» y el archivo guardado no se encontraba.
const guardado = (req) => caches.open(VERSION).then((cache) => cache.match(req, { ignoreVary: true }));

// Hay servidores que contestan la página en lugar del archivo que falta: eso no se guarda.
const esPagina = (res) => (res.headers.get('content-type') || '').includes('text/html');

/**
 * La página se guarda junto con los archivos que nombra, o no se guarda: sola,
 * sin conexión se ve en blanco. Si algo falla no se instala, sigue sirviendo la
 * versión anterior y el navegador vuelve a probar en la próxima visita.
 */
async function guardarTodo() {
  const pagina = await fetch('/', { cache: 'reload' });
  if (!pagina.ok) throw new Error('la página contestó ' + pagina.status);
  const html = await pagina.clone().text();
  const suyos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
  const cache = await caches.open(VERSION);
  await Promise.all([...new Set([...SUELTOS, ...INICIO, ...suyos])].map(async (ruta) => {
    const res = await fetch(ruta);
    if (!res.ok || esPagina(res)) throw new Error('falta ' + ruta);
    await cache.put(ruta, res);
  }));
  await cache.put('/', pagina);
}

self.addEventListener('install', (evento) => {
  evento.waitUntil(guardarTodo());
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(claves.filter((c) => c !== VERSION).map((c) => caches.delete(c)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const req = evento.request;
  if (req.method !== 'GET') return; // POST/PUT/DELETE: nunca interceptados
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // solo same-origin
  if (url.pathname.startsWith('/api/')) return; // dato honesto: sin cache

  if (req.mode === 'navigate') {
    // Navegacion: red primero, fallback al shell precacheado.
    evento.respondWith(
      fetch(req).catch(() =>
        guardado('/').then((r) => r || Response.error())
      )
    );
    return;
  }

  // Estaticos: cache primero, luego red (y se llena la cache al acierto).
  evento.respondWith(
    guardado(req).then((enCache) => {
      if (enCache) return enCache;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic' && !esPagina(res)) {
          const copia = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copia));
        }
        return res;
      });
    })
  );
});
