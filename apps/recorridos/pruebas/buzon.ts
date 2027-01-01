/** Lo que mandó el worker, y si una pantalla se lee bien después de tocar algo. */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Browser, type Page } from '@playwright/test';
import { BUZON, entrar, erroresDe, sinInternet, SITIO, type Rol } from './entorno';

interface Carta {
  para: string;
  asunto: string;
  texto: string;
}
/** Lo que llegó a esa dirección, en orden. */
export async function buzon(para: string): Promise<Carta[]> {
  const archivos = (await readdir(BUZON).catch(() => [])).filter((a) => a.endsWith('.json')).sort();
  const cartas = await Promise.all(archivos.map(async (a) => JSON.parse(await readFile(join(BUZON, a), 'utf8')) as Carta));
  return cartas.filter((c) => c.para === para);
}
/** Espera la carta número `n` con ese asunto y devuelve la dirección a la que lleva. */
export async function enlaceDe(para: string, asunto: string, n = 1): Promise<string> {
  const llegaron = async () => (await buzon(para)).filter((c) => c.asunto === asunto);
  await expect.poll(async () => (await llegaron()).length, { message: `«${asunto}» para ${para}`, timeout: 20_000 }).toBeGreaterThanOrEqual(n);
  const enlace = /http\S+/.exec((await llegaron())[n - 1].texto)![0];
  expect(enlace.startsWith(SITIO + '/#/')).toBe(true);
  return enlace.slice(SITIO.length);
}

export async function telefono(browser: Browser, errores: string[][], rol: Rol | null = null): Promise<Page> {
  const contexto = await browser.newContext();
  await sinInternet(contexto);
  await entrar(contexto, rol);
  const page = await contexto.newPage();
  errores.push(erroresDe(page));
  return page;
}

/** Los estados que solo aparecen después de tocar algo: `accesibilidad.spec.ts` no llega. */
export async function seLee(page: Page): Promise<void> {
  // Los colores cambian de a poco y cada navegador a su ritmo: sin transiciones se mide el color que queda.
  await page.evaluate(() => {
    const quieto = new CSSStyleSheet();
    quieto.replaceSync('*, *::before, *::after { transition: none !important; animation: none !important; }');
    document.adoptedStyleSheets = [quieto];
  });
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
    const { violations } = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.flatMap((v) => v.nodes.map((x) => `${colorScheme} ${v.id}: ${x.target.join(' ')}`))).toEqual([]);
  }
  await page.evaluate(() => void (document.adoptedStyleSheets = []));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'la página se va de ancho').toBeLessThanOrEqual(0);
}

export const titulo = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });
