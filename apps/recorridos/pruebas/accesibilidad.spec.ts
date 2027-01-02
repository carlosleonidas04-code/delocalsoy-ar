/**
 * Cada pantalla, en claro y en oscuro: sin fallas de la norma AA que una máquina
 * puede ver, sin desborde a 390 px y sin errores. No reemplaza a una persona con
 * lector de pantalla.
 *
 * `PANTALLAS` tiene una entrada por cada fila de `rutas.ts`: si se suma una ruta
 * y no se dice cómo se recorre, esto no compila.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { resolverRuta, type RutaId } from '../../web/src/rutas';
import { AVISO, BORRADOR, COMERCIO, conBorrador, ENLACE_BUENO, entrar, erroresDe, LUGAR, MENSAJE, MURAL, OFERTA, PATRIMONIO, RECLAMO, REPORTE, sinInternet, type Rol } from './entorno';

/** Una dirección y con qué cuenta se abre; sin cuenta si no dice nada. */
type Visita = readonly [hash: string, rol?: Rol];

const PANTALLAS: Record<RutaId, readonly Visita[]> = {
  inicio: [['#inicio'], ['#inicio', 'ciudadano']],
  mapa: [['#mapa']],
  comparar: [['#comparar']],
  preguntar: [['#preguntar'], ['#preguntar', 'ciudadano']],
  mas: [['#mas'], ['#mas', 'admin']],
  portal: [['#portal']],
  portalParte: ['cubre', 'tableros', 'avisos', 'patrimonio', 'obras', 'pedidos', 'practicas', 'salud', 'sismos', 'transparencia'].map((p) => [`#/portal/${p}`] as const),
  aviso: [[`#/portal/avisos/${AVISO}`]],
  reportar: [['#reportar'], ['#reportar', 'ciudadano']],
  nodo: [['#nodo/capital'], ['#nodo/iglesia']],
  subnodo: [['#nodo/iglesia/rodeo']],
  comercio: [[`#comercio/${COMERCIO}`]],
  mercado: [['#/mercado'], ['#mercado-proximidad'], ['#/mercado?rubro=food_drink&orden=precio'], ['#/mercado?q=zzzz']],
  vidriera: [['#/mercado/ofertas'], ['#/mercado/ofertas?orden=precio&hoy_hay=si'], ['#/mercado/comercios'], ['#/mercado/ofertas?q=zzzz']],
  rubros: [['#/mercado/rubros']],
  oficios: [['#/mercado/oficios']],
  esMio: [[`#/comercio/${COMERCIO}/es-mio`, 'moderador']],
  quienVende: [[`#/comercio/${COMERCIO}/quien-vende`]],
  bloquear: [[`#/comercio/${COMERCIO}/bloquear`, 'moderador']],
  bloqueados: [['#/mi/bloqueados', 'ciudadano']],
  bloquearPersona: [[`#/mi/comercio/${COMERCIO}/bloquear/${MENSAJE}`, 'ciudadano']],
  bloqueadosDe: [[`#/mi/comercio/${COMERCIO}/bloqueados`, 'ciudadano']],
  misDatos: [[`#/mi/comercio/${COMERCIO}/datos`, 'ciudadano']],
  cuentaCobro: [[`#/mi/comercio/${COMERCIO}/cobro`, 'ciudadano']],
  pasar: [[`#/mi/comercio/${COMERCIO}/pasar`, 'ciudadano']],
  resumen: [[`#/mi/comercio/${COMERCIO}`, 'ciudadano']],
  miFicha: [[`#/mi/comercio/${COMERCIO}/ficha`, 'ciudadano']],
  miVidriera: [[`#/mi/comercio/${COMERCIO}/vidriera`, 'ciudadano']],
  historial: [[`#/comercio/${COMERCIO}/historial`]],
  misOfertas: [[`#/mi/comercio/${COMERCIO}/ofertas`, 'ciudadano']],
  promociones: [[`#/mi/comercio/${COMERCIO}/promociones`, 'ciudadano']],
  nuevaPromocion: [[`#/mi/comercio/${COMERCIO}/promociones/nueva`, 'ciudadano'], [`#/mi/comercio/${COMERCIO}/promociones/nueva/${OFERTA}`, 'ciudadano']],
  nuevaOferta: ['', '/producto', '/comida', '/trabajo'].map((t) => [`#/mi/comercio/${COMERCIO}/ofertas/nueva${t}`, 'ciudadano'] as const),
  seguirOferta: [[`#/mi/comercio/${COMERCIO}/ofertas/borrador/${BORRADOR}`, 'ciudadano']],
  editarOferta: [[`#/mi/comercio/${COMERCIO}/ofertas/editar/${OFERTA}`, 'ciudadano']],
  recibir: [['#/mi/recibir-comercio', 'ciudadano']],
  lugar: [[`#lugar/${PATRIMONIO}`]],
  donde: [['#/territorio']],
  expediente: [['#/territorio/capital'], ['#/territorio/capital/hay'], ['#/territorio/capital/pasa'], ['#/territorio/capital/cuida']],
  sumarLugar: [['#/territorio/capital/sumar', 'ciudadano']],
  lugarPublico: [[`#/que-hay/${LUGAR}`], [`#/que-hay/${LUGAR}`, 'ciudadano']],
  murales: [['#/murales/capital']],
  sumarMural: [['#/murales/capital/sumar', 'ciudadano']],
  pinteUnMural: [['#/murales/capital/es-mio', 'ciudadano']],
  mural: [[`#/mural/${MURAL}`], [`#/mural/${MURAL}`, 'moderador'], [`#/mural/${MURAL}-solo`]],
  esMiMural: [[`#/mural/${MURAL}-solo/es-mio`, 'ciudadano']],
  avisarMural: [[`#/mural/${MURAL}/avisar`]],
  misMurales: [['#/mi/murales', 'ciudadano']],
  miMural: [[`#/mi/murales/${RECLAMO}`, 'ciudadano']],
  comprobarMurales: [['#/gestion/murales', 'admin']],
  reporte: [[`#/senal/${REPORTE}`], [`#/senal/${REPORTE}`, 'ciudadano'], [`#/senal/${REPORTE}`, 'moderador']],
  datos: [['#/datos']],
  sellos: [['#/datos/auditoria']],
  comprobar: [['#/comprobar/codigo'], ['#/comprobar/huella'], ['#/comprobar/registro']],
  comprobarCodigo: [['#/comprobar/codigo/no-existe']],
  gestion: [['#/gestion'], ['#/gestion', 'moderador'], ['#/gestion', 'admin']],
  cargas: [['#/gestion/fuentes', 'admin']],
  titulares: [['#/gestion/titulares', 'moderador']],
  ofertas: [['#/gestion/ofertas', 'moderador']],
  recuperarUnaCuenta: [['#/gestion/cuentas', 'admin']],
  frenarUnLugar: [['#/gestion/frenar-un-lugar', 'admin']],
  avisosDeContenido: [['#/gestion/avisos', 'moderador']],
  cuidarPatrimonio: [['#/gestion/patrimonio', 'admin']],
  cuidarUnPatrimonio: [[`#/gestion/patrimonio/${PATRIMONIO}`, 'admin']],
  publicarAviso: [['#/gestion/publicar-aviso', 'admin']],
  referentes: [['#/gestion/referentes', 'admin']],
  adopcion: [['#/gestion/adopcion', 'moderador']],
  textosPropios: [['#/gestion/textos', 'moderador']],
  confirmo: [['#/mi/confirmo', 'ciudadano']],
  avisar: [['#/avisar', 'ciudadano']],
  avisarDe: [[`#/avisar/comercio/${COMERCIO}`, 'ciudadano']],
  decisiones: [['#/mi/decisiones', 'ciudadano']],
  cuenta: [['#/mi'], ['#/mi', 'ciudadano']],
  bloqueCuenta: ['reportes', 'segundo-paso', 'corregir', 'borrar'].map((b) => [`#/mi/${b}`, 'ciudadano'] as const),
  recuperar: [['#/recuperar']],
  claveNueva: [[`#/clave-nueva/${ENLACE_BUENO}`], [`#/clave-nueva/${'x'.repeat(43)}`]],
  correo: [[`#/correo/confirmar/${'x'.repeat(43)}`], [`#/correo/cambiar/${'x'.repeat(43)}`, 'ciudadano']],
  comoSeVe: [['#/como-se-ve']],
  ayuda: [['#/ayuda']],
  bienvenida: [['#/bienvenida']],
  seccionMas: [['#mi-comercio', 'ciudadano'], ['#sumar-comercio', 'ciudadano'], ['#productos-comercio', 'ciudadano']],
  lab: [['#lab']],
  demo: [], // no abre ninguna pantalla
};

/** La maqueta interna: se abre y no tiene que dar errores. No cumple la norma y en Safari se va de ancho. */
const SIN_LA_NORMA: readonly string[] = ['lab'];

/** Un código o un enlace que se busca a propósito sin que exista, y la maqueta interna, que pide rutas que nunca hubo. */
const PUEDE_FALTAR: readonly string[] = ['comprobarCodigo', 'claveNueva', 'correo', 'lab'];

/** Falta conocida: la web la pide en todas las pantallas y la API no la tiene. */
const NO_EXISTEN: readonly string[] = ['/api/modelo-federado'];

const NORMA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const [id, visitas] of Object.entries(PANTALLAS)) {
  for (const [hash, rol] of visitas) {
    test(`${hash} · ${rol ?? 'sin cuenta'}`, async ({ page, context }) => {
      expect(resolverRuta(hash)?.ruta.id, 'la dirección es de otra fila de rutas.ts').toBe(id);
      await sinInternet(context);
      await entrar(context, rol ?? null);
      if (id === 'seguirOferta') await conBorrador(context, 'ciudadano');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const errores = erroresDe(page);
      const caidas: string[] = [];
      page.on('response', (r) => {
        const ruta = new URL(r.url()).pathname;
        if (!NO_EXISTEN.includes(ruta) && r.status() >= (PUEDE_FALTAR.includes(id) ? 500 : 400)) caidas.push(`${r.status()} ${ruta}`);
      });

      await page.goto(`/${hash}`);
      await expect(page.locator('main h1, main h2').first()).toBeVisible();
      await page.waitForLoadState('networkidle');

      // Toda la página a la vista: si no, la barra de abajo tapa a medias lo que quede en el borde.
      const alto = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width: 390, height: Math.max(alto, 844) });
      expect(errores).toEqual([]);
      expect(caidas).toEqual([]);
      // Sin esto, una pantalla que no encontró su dato pasaría en verde.
      if (!PUEDE_FALTAR.includes(id)) await expect(page.locator('main')).not.toContainText(/No encontramos|No pudimos/);
      if (SIN_LA_NORMA.includes(id)) return;

      const { violations } = await new AxeBuilder({ page }).withTags(NORMA).analyze();
      expect(violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} · ${(n.failureSummary ?? '').split('\n').slice(1).join(' ').trim()}`))).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'la página se va de ancho').toBeLessThanOrEqual(0);
    });
  }
}
