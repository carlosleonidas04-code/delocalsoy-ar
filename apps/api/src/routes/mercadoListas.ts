import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import {
  LARGO_MAXIMO_CLAVE_DE_LUGAR,
  MERCADO,
  PedidoDeCercaSchema,
  PedidoDeComerciosSchema,
  PedidoDeOfertasSchema,
  PedidoDeRubrosSchema,
  TAXONOMIA_DIRECTORIO_CANONICA,
  type FiltrosDeOfertas,
  type LocalEnPortada,
  type RubroConCantidades,
} from '@delocalsoy/contracts';
import { escaleraDe, type Escalera } from '../lib/escalera.js';
import {
  despuesDe,
  dondeEmpieza,
  esEscalon,
  fotoDe,
  hastaDonde,
  hoyEnSanJuan,
  lasDeCerca,
  lasOfertas,
  losComercios,
  losDeCerca,
  mirarFoto,
  type ComercioOrdenado,
  type EnLista,
  type OfertaOrdenada,
} from '../lib/listasDelMercado.js';
import { comprasAbiertas } from '../lib/mercadoApertura.js';
import { escribirMarca, idDeMarca, leerMarca } from '../lib/marca.js';
import { pasoElLimitePorIp } from '../lib/rate-limit.js';
import { rubroDeArriba } from '../lib/rubros.js';
import { tarjetasDeComercios, tarjetasDeOfertas } from '../lib/tarjetasDelMercado.js';

/**
 * La portada, las ofertas, la guía de comercios y los rubros (5.10, parte A). Las lee
 * cualquiera, sin cuenta. Lo que se busca y desde dónde se mira no se guarda ni se anota.
 */
const router: Router = Router();

class NoSePuede extends Error {
  constructor(
    readonly status: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}
const OTRA_PAGINA = 'esa página no existe: empezá de nuevo';

const atender = (que: string, hacer: (req: Request, res: Response) => Promise<object | null>) => async (req: Request, res: Response) => {
  // Ni el navegador se queda con lo que se buscó.
  res.set('Cache-Control', 'no-store');
  try {
    const cuerpo = await hacer(req, res);
    if (cuerpo !== null) res.json({ success: true, ...cuerpo });
  } catch (err) {
    if (err instanceof NoSePuede) {
      res.status(err.status).json({ success: false, error: err.message });
      return;
    }
    // Solo la clase del error: el texto de uno de la base puede traer lo que se buscó.
    console.error(`[mercado] ${que}:`, err instanceof Error ? err.name : 'error');
    res.status(500).json({ success: false, error: 'no pudimos traer el mercado' });
  }
};
function leer<T extends z.ZodType>(forma: T, de: unknown): z.infer<T> {
  const leido = forma.safeParse(de);
  // Sin eco: puede traer la ubicación o lo que se buscó.
  if (!leido.success) throw new NoSePuede(400, 'no entendimos el pedido: ' + [...new Set(leido.error.issues.map((i) => i.path.join('.') || 'hay algo de más'))].join(', '));
  return leido.data;
}
async function laEscalera(p: { lugar?: string; hasta?: string; se_hace?: string }): Promise<Escalera> {
  const escalera = await escaleraDe(p.lugar);
  if (escalera === null) throw new NoSePuede(404, 'lugar no encontrado');
  if (p.hasta !== undefined && !esEscalon(escalera, p.hasta)) throw new NoSePuede(400, 'ese escalón no es de este lugar');
  if (p.se_hace === 'departamento' && escalera.departamento === null) throw new NoSePuede(400, 'para ver lo que se hace en el departamento, elegí un lugar');
  return escalera;
}
/**
 * 60 búsquedas por minuto y por IP (5.10, §5). Las páginas que siguen se cuentan aparte y
 * con más margen: la marca no va firmada, y con una inventada se buscaba sin límite.
 */
const demasiadas = async (req: Request, res: Response, p: { q?: string; seguir?: string }): Promise<boolean> =>
  p.q !== undefined && (p.seguir === undefined ? pasoElLimitePorIp(req, res, 'buscar-en-el-mercado', 60, 60) : pasoElLimitePorIp(req, res, 'seguir-buscando', 180, 60));

// ── La página siguiente ──

const escalon = z.string().min(1).max(LARGO_MAXIMO_CLAVE_DE_LUGAR);
const MARCA = z.object({ v: idDeMarca, d: z.iso.date(), o: idDeMarca, e: escalon, n: z.number().int().min(1).max(1_000_000), f: z.string().regex(/^[0-9a-f]{32}$/).nullable() }).strict();
const MARCA_DE_CERCA = z.object({ v: idDeMarca, d: z.iso.date(), e: escalon, m: z.number(), s: idDeMarca, i: idDeMarca }).strict();

function laMarca<T extends typeof MARCA | typeof MARCA_DE_CERCA>(forma: T, seguir: string | undefined, ver: string, e: Escalera): z.infer<T> | null {
  if (seguir === undefined) return null;
  const marca = leerMarca(seguir, forma) as z.infer<T> | null;
  // La de otra lista, la de otro lugar o la de hace días no sirven.
  if (marca === null || marca.v !== ver || !esEscalon(e, marca.e) || ![hoyEnSanJuan(), hoyEnSanJuan(Date.now() - 86_400_000)].includes(marca.d)) {
    throw new NoSePuede(400, OTRA_PAGINA);
  }
  return marca;
}

/** Junta una página entera aunque en el medio algunas se hayan retirado. */
async function juntar<I, T>(ids: I[], desde: number, cuantos: number, traer: (ids: I[]) => Promise<Array<{ de: I; tarjeta: T }>>): Promise<{ data: T[]; sigue: number | null }> {
  const data: T[] = [];
  let n = desde;
  while (data.length < cuantos && n < ids.length) {
    const tanda = ids.slice(n, n + cuantos);
    for (const { de, tarjeta } of await traer(tanda)) {
      data.push(tarjeta);
      if (data.length === cuantos) {
        n += tanda.indexOf(de) + 1;
        return { data, sigue: n < ids.length ? n : null };
      }
    }
    n += tanda.length;
  }
  return { data, sigue: null };
}
const conSuId = async <T extends { id: string }>(tarjetas: Promise<T[]>) => (await tarjetas).map((tarjeta) => ({ de: tarjeta.id, tarjeta }));

interface ComoSeMuestra<F extends EnLista, T> {
  ver: string;
  cuantos: number;
  orden: string;
  /** De las filas ordenadas, qué se guarda de cada cosa que se muestra. */
  ids: (filas: F[]) => string[];
  traer: (ids: string[]) => Promise<Array<{ de: string; tarjeta: T }>>;
}

async function primeraPagina<F extends EnLista, T>(como: ComoSeMuestra<F, T>, lista: { filas: F[] }, n: number, en: string, dia: string) {
  const ids = como.ids(lista.filas.filter((f) => f.n <= n));
  const { data, sigue } = await juntar(ids, 0, como.cuantos, como.traer);
  const siguiente = sigue === null ? null : escribirMarca({ v: como.ver, d: dia, o: como.orden, e: en, n: sigue, f: await fotoDe(lista, como.ver, en, () => ids) });
  return { data, siguiente };
}
async function otraPagina<F extends EnLista, T>(como: ComoSeMuestra<F, T>, marca: z.infer<typeof MARCA>, e: Escalera, armar: (dia: string) => Promise<{ filas: F[] }>) {
  if (marca.o !== como.orden) throw new NoSePuede(400, OTRA_PAGINA);
  const n = e.escalones.findIndex((x) => x.clave === marca.e);
  const ids = (marca.f === null ? null : await mirarFoto(como.ver, marca.f)) ?? como.ids((await armar(marca.d)).filas.filter((f) => f.n <= n));
  const { data, sigue } = await juntar(ids, marca.n, como.cuantos, como.traer);
  return { data, en: marca.e, siguiente: sigue === null ? null : escribirMarca({ ...marca, n: sigue }) };
}

// ── Las cantidades ──

function cantidadesDeOfertas(e: Escalera, filas: OfertaOrdenada[]) {
  return e.escalones.map((x, n) => {
    const suyas = filas.filter((f) => f.n <= n);
    return { ...x, con_ofertas: new Set(suyas.map((f) => f.comercio)).size, ofertas: suyas.length, hechas_aca: suyas.filter((f) => f.aca).length };
  });
}
const cantidadesDeComercios = (e: Escalera, filas: ComercioOrdenado[]) => e.escalones.map((x, n) => ({ ...x, comercios: filas.filter((f) => f.n <= n).length }));
const elLugar = (e: Escalera) => (e.lugar === null ? null : e.escalones[0]);
/** De qué se habla y si ahí ya se compra (D-BN-5). */
const deQuienSeHabla = (e: Escalera) => ({ lugar: elLugar(e), compras_abiertas: comprasAbiertas(e.departamento) });

// ── Las rutas ──

const soloFiltros = ({ lugar: _l, hasta: _h, orden: _o, seguir: _s, ...filtros }: z.infer<typeof PedidoDeOfertasSchema>): FiltrosDeOfertas => filtros;

const OFERTAS = { ver: 'ofertas', cuantos: MERCADO.ofertas, ids: (filas: OfertaOrdenada[]) => filas.map((f) => f.id), traer: (ids: string[]) => conSuId(tarjetasDeOfertas(ids)) };
const COMERCIOS = { ver: 'comercios', cuantos: MERCADO.comercios, ids: (filas: ComercioOrdenado[]) => filas.map((f) => f.id), traer: (ids: string[]) => conSuId(tarjetasDeComercios(ids)) };

// GET /api/mercado/ofertas — la lista, con filtros y orden. De a 20.
router.get('/ofertas', atender('ofertas', async (req, res) => {
  const p = leer(PedidoDeOfertasSchema, req.query);
  if (await demasiadas(req, res, p)) return null;
  const e = await laEscalera(p);
  const como = { ...OFERTAS, orden: p.orden };
  const armar = (dia: string) => lasOfertas(e, soloFiltros(p), p.orden, dia);
  const marca = laMarca(MARCA, p.seguir, como.ver, e);
  if (marca !== null) return otraPagina(como, marca, e, armar);
  const dia = hoyEnSanJuan();
  const [lista, guia] = await Promise.all([armar(dia), losComercios(e, {}, 'lugar', dia)]);
  const empieza = dondeEmpieza(e, guia.filas);
  const { en, n, se_amplio } = hastaDonde(e, p.hasta ?? empieza.en, lista.filas);
  return { ...(await primeraPagina(como, lista, n, en, dia)), ...deQuienSeHabla(e), empieza, en, se_amplio, parecidas: lista.parecidas, escalones: cantidadesDeOfertas(e, lista.filas) };
}));

// GET /api/mercado/comercios — la guía: también los que no tienen ofertas. De a 20.
router.get('/comercios', atender('comercios', async (req, res) => {
  const p = leer(PedidoDeComerciosSchema, req.query);
  if (await demasiadas(req, res, p)) return null;
  const e = await laEscalera(p);
  const como = { ...COMERCIOS, orden: p.orden };
  const armar = (dia: string) => losComercios(e, { rubro: p.rubro, q: p.q }, p.orden, dia);
  const marca = laMarca(MARCA, p.seguir, como.ver, e);
  if (marca !== null) return otraPagina(como, marca, e, armar);
  const dia = hoyEnSanJuan();
  const [lista, guia] = await Promise.all([armar(dia), losComercios(e, {}, 'lugar', dia)]);
  const empieza = dondeEmpieza(e, guia.filas);
  const { en, n, se_amplio } = hastaDonde(e, p.hasta ?? empieza.en, lista.filas);
  return { ...(await primeraPagina(como, lista, n, en, dia)), ...deQuienSeHabla(e), empieza, en, se_amplio, parecidas: lista.parecidas, escalones: cantidadesDeComercios(e, lista.filas) };
}));

/** Cada comercio, en el orden en que aparece en la lista de ofertas, con cuántas tiene y sus primeras 3. */
function porLocal(filas: OfertaOrdenada[]): string[] {
  const locales = new Map<string, string[]>();
  for (const f of filas) locales.get(f.comercio)?.push(f.id) ?? locales.set(f.comercio, [f.id]);
  return [...locales].map(([comercio, suyas]) => `${comercio}:${suyas.length}:${suyas.slice(0, MERCADO.ofertas_por_local).join(',')}`);
}
/** En qué escalón está: para decir «En Centro» o «En el resto de Capital». */
const escalonDelComercio = (e: Escalera, c: { nodo_key: string; subnodo_key: string | null }): string => {
  const i = c.subnodo_key === null ? -1 : e.lugares.indexOf(c.subnodo_key);
  const ultimo = e.escalones.length - 1;
  return e.escalones[i !== -1 ? e.en[i] : c.nodo_key === e.departamento ? ultimo - 1 : ultimo].clave;
};
async function losLocales(claves: string[], e: Escalera): Promise<Array<{ de: string; tarjeta: LocalEnPortada }>> {
  const partes = claves.map((de) => {
    const [comercio, cuantas, suyas] = de.split(':');
    return { de, comercio, encontradas: Number(cuantas), suyas: suyas.split(',') };
  });
  const [comercios, ofertas] = await Promise.all([tarjetasDeComercios(partes.map((p) => p.comercio)), tarjetasDeOfertas(partes.flatMap((p) => p.suyas))]);
  return partes.flatMap(({ de, comercio, encontradas, suyas }) => {
    const c = comercios.find((x) => x.id === comercio);
    const primeras = ofertas.filter((o) => suyas.includes(o.id));
    return c === undefined || primeras.length === 0 ? [] : [{ de, tarjeta: { ...c, escalon: escalonDelComercio(e, c), encontradas, primeras } }];
  });
}

// GET /api/mercado/portada — los locales que tienen lo que se busca, de a 3, con 3 ofertas cada uno.
router.get('/portada', atender('portada', async (req, res) => {
  const p = leer(PedidoDeOfertasSchema, req.query);
  if (await demasiadas(req, res, p)) return null;
  const e = await laEscalera(p);
  const como = { ver: 'portada', cuantos: MERCADO.locales, orden: p.orden, ids: porLocal, traer: (claves: string[]) => losLocales(claves, e) };
  const armar = (dia: string) => lasOfertas(e, soloFiltros(p), p.orden, dia);
  const marca = laMarca(MARCA, p.seguir, como.ver, e);
  if (marca !== null) return otraPagina(como, marca, e, armar);
  const dia = hoyEnSanJuan();
  const [lista, guia] = await Promise.all([armar(dia), losComercios(e, {}, 'lugar', dia)]);
  const empieza = dondeEmpieza(e, guia.filas);
  const { en, n, se_amplio } = hastaDonde(e, p.hasta ?? empieza.en, lista.filas);
  // En un lugar sin nada se cuenta cuántos hay en su departamento, también sin ofertas.
  const enLaGuia = cantidadesDeComercios(e, guia.filas);
  const escalones = cantidadesDeOfertas(e, lista.filas).map((x, i) => ({ ...x, en_la_guia: enLaGuia[i].comercios }));
  return { ...(await primeraPagina(como, lista, n, en, dia)), ...deQuienSeHabla(e), empieza, en, se_amplio, parecidas: lista.parecidas, escalones };
}));

// POST /api/mercado/cerca — lo mismo, por cercanía. La ubicación va en el cuerpo, se usa y se descarta.
router.post('/cerca', atender('cerca', async (req, res) => {
  const p = leer(PedidoDeCercaSchema, req.body);
  if (await demasiadas(req, res, p)) return null;
  const e = await laEscalera(p);
  const ver = 'cerca-' + p.ver;
  const marca = laMarca(MARCA_DE_CERCA, p.seguir, ver, e);
  const dia = marca?.d ?? hoyEnSanJuan();
  // El teléfono ya la manda redondeada a unos 100 metros. Por las dudas, acá también.
  const desde = { lat: Math.round(p.lat * 1000) / 1000, lng: Math.round(p.lng * 1000) / 1000 };
  const { lat: _a, lng: _b, ver: _v, lugar: _l, hasta: _h, seguir: _s, ...filtros } = p;
  const [lista, guia] = await Promise.all([p.ver === 'ofertas' ? lasDeCerca(e, filtros, desde, dia) : losDeCerca(e, filtros, desde, dia), losComercios(e, {}, 'lugar', hoyEnSanJuan())]);
  const empieza = dondeEmpieza(e, guia.filas);
  const filas: Array<OfertaOrdenada | ComercioOrdenado> = lista.filas;
  // Sin decir hasta dónde, todo: lo de la vuelta puede ser de otro departamento.
  const { en, n, se_amplio } = hastaDonde(e, marca?.e ?? p.hasta ?? e.escalones[e.escalones.length - 1].clave, filas);
  const suyas = filas.filter((f) => f.n <= n);
  const traer = (ids: string[]): Promise<Array<{ de: string; tarjeta: object }>> => (p.ver === 'ofertas' ? conSuId(tarjetasDeOfertas(ids, desde)) : conSuId(tarjetasDeComercios(ids, desde)));
  const { data, sigue } = await juntar(suyas.map((f) => f.id), marca === null ? 0 : despuesDe(suyas, { metros: marca.m, sorteo: marca.s, id: marca.i }), MERCADO[p.ver], traer);
  const ultima = sigue === null ? null : suyas[sigue - 1];
  const siguiente = ultima === null ? null : escribirMarca({ v: ver, d: dia, e: en, m: ultima.metros, s: ultima.sorteo, i: ultima.id });
  if (marca !== null) return { data, en, siguiente };
  const escalones = p.ver === 'ofertas' ? cantidadesDeOfertas(e, filas as OfertaOrdenada[]) : cantidadesDeComercios(e, filas as ComercioOrdenado[]);
  return { data, siguiente, ...deQuienSeHabla(e), empieza, en, se_amplio, parecidas: lista.parecidas, escalones };
}));

// GET /api/mercado/rubros — los 11, con los de adentro y cuántos hay en cada uno. En orden alfabético.
router.get('/rubros', atender('rubros', async (req) => {
  const p = leer(PedidoDeRubrosSchema, req.query);
  const e = await laEscalera(p);
  const { filas } = await losComercios(e, {}, 'lugar', hoyEnSanJuan());
  const empieza = dondeEmpieza(e, filas);
  const en = p.hasta ?? empieza.en;
  const n = e.escalones.findIndex((x) => x.clave === en);
  const suyos = filas.filter((f) => f.n <= n);
  const contar = (id: string, nombre: string, es: (f: ComercioOrdenado) => boolean): RubroConCantidades => {
    const estos = suyos.filter(es);
    return { id, nombre, comercios: estos.length, con_ofertas: estos.filter((f) => f.ofertas > 0).length, ofertas: estos.reduce((t, f) => t + f.ofertas, 0) };
  };
  const porNombre = (a: RubroConCantidades, b: RubroConCantidades) => a.nombre.localeCompare(b.nombre, 'es');
  const data = TAXONOMIA_DIRECTORIO_CANONICA.map((r) => ({
    ...contar(r.code, r.name, (f) => rubroDeArriba(f.rubro_id) === r.code),
    adentro: r.subcategories.map((s) => contar(s.code, s.name, (f) => f.rubro_id === s.code)).sort(porNombre),
  })).sort(porNombre);
  return { data, ...deQuienSeHabla(e), empieza, en, escalones: cantidadesDeComercios(e, filas) };
}));

export default router;
