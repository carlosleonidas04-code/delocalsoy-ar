/**
 * La cuenta, desde el correo (8.2 a 8.4): crearla, confirmar el correo, perder la
 * contraseña, recuperarla y cambiar el correo. Los enlaces salen de lo que mandó el worker.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { BUZON, entrar, erroresDe, sinInternet, SITIO } from './entorno';

interface Carta {
  para: string;
  asunto: string;
  texto: string;
}
/** Lo que llegó a esa dirección, en orden. */
async function buzon(para: string): Promise<Carta[]> {
  const archivos = (await readdir(BUZON).catch(() => [])).filter((a) => a.endsWith('.json')).sort();
  const cartas = await Promise.all(archivos.map(async (a) => JSON.parse(await readFile(join(BUZON, a), 'utf8')) as Carta));
  return cartas.filter((c) => c.para === para);
}
/** Espera la carta número `n` con ese asunto y devuelve la dirección a la que lleva. */
async function enlaceDe(para: string, asunto: string, n = 1): Promise<string> {
  const llegaron = async () => (await buzon(para)).filter((c) => c.asunto === asunto);
  await expect.poll(async () => (await llegaron()).length, { message: `«${asunto}» para ${para}`, timeout: 20_000 }).toBeGreaterThanOrEqual(n);
  const enlace = /http\S+/.exec((await llegaron())[n - 1].texto)![0];
  expect(enlace.startsWith(SITIO + '/#/')).toBe(true);
  return enlace.slice(SITIO.length);
}

async function telefono(browser: Browser, errores: string[][]): Promise<Page> {
  const contexto = await browser.newContext();
  await sinInternet(contexto);
  await entrar(contexto, null);
  const page = await contexto.newPage();
  errores.push(erroresDe(page));
  return page;
}

/** Los estados que solo aparecen después de tocar algo: `accesibilidad.spec.ts` no llega. */
async function seLee(page: Page): Promise<void> {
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

const titulo = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });

test('la cuenta: confirmar el correo, recuperar la contraseña y cambiar de correo', async ({ browser, browserName }) => {
  test.setTimeout(150_000);
  const errores: string[][] = [];
  const marca = `${browserName}.${Date.now()}`;
  const correo = `correo.${marca}@example.org`;
  const otro = `otro.${marca}@example.org`;
  const [primera, segunda] = ['La-primera-2027', 'La-segunda-2027'];

  const uno = await telefono(browser, errores);
  await uno.goto('/#/mi');
  await uno.getByRole('button', { name: 'Quiero crearla' }).click();
  await uno.locator('#crear-cuenta-correo').fill(correo);
  await uno.locator('#crear-cuenta-clave').fill(primera);
  await uno.locator('#crear-cuenta-consentimiento').check();
  await uno.locator('.crear-cuenta-vecino button[type=submit]').click();
  await expect(titulo(uno, 'Falta un paso: confirmá tu correo')).toBeVisible();
  await seLee(uno);

  // El enlace se puede abrir en otro teléfono, sin haber entrado.
  const dos = await telefono(browser, errores);
  const confirmar = await enlaceDe(correo, 'Confirmá tu correo');
  await dos.goto(confirmar);
  await expect(titulo(dos, 'Confirmá tu correo')).toBeFocused();
  await seLee(dos);
  await dos.getByRole('button', { name: 'Confirmar mi correo' }).click();
  await expect(dos.getByText('✓ Tu correo quedó confirmado.')).toBeVisible();
  await seLee(dos);
  await dos.reload();
  await dos.getByRole('button', { name: 'Confirmar mi correo' }).click();
  await expect(titulo(dos, 'Este enlace ya no sirve')).toBeVisible();
  await seLee(dos);

  // Perdió la contraseña.
  await dos.goto('/#/mi');
  await dos.getByRole('link', { name: 'Olvidé mi contraseña' }).click();
  await expect(titulo(dos, 'Recuperar la contraseña')).toBeFocused();
  await dos.getByLabel('Tu correo').fill('sin-arroba');
  await dos.getByRole('button', { name: 'Mandarme el enlace' }).click();
  await expect(dos.getByRole('alert')).toContainText('Revisá el correo');
  await expect(dos.getByLabel('Tu correo')).toBeFocused();
  await seLee(dos);
  await dos.getByLabel('Tu correo').fill(correo);
  await dos.getByRole('button', { name: 'Mandarme el enlace' }).click();
  await expect(titulo(dos, 'Revisá tu correo')).toBeVisible();
  await seLee(dos);
  const viejo = await enlaceDe(correo, 'Elegí una contraseña nueva');
  // Al pedir otro, el anterior deja de servir.
  await dos.getByRole('button', { name: 'Mandarlo de nuevo' }).click();
  const bueno = await enlaceDe(correo, 'Elegí una contraseña nueva', 2);
  await dos.goto(viejo);
  await expect(titulo(dos, 'Este enlace ya no sirve')).toBeVisible();
  await seLee(dos);
  await dos.goto(bueno);
  await dos.getByLabel('Contraseña nueva').fill('corta');
  await dos.getByRole('button', { name: 'Guardar la contraseña' }).click();
  await expect(dos.getByRole('alert')).toContainText('más larga');
  await dos.getByLabel('Contraseña nueva').fill(segunda);
  await dos.getByRole('button', { name: 'Guardar la contraseña' }).click();
  await expect(titulo(dos, 'Tu contraseña cambió')).toBeVisible();
  await seLee(dos);
  await enlaceDe(correo, 'Tu contraseña cambió');

  // En el primer teléfono la sesión se cerró.
  // Sigue en «Mi cuenta». Ir de nuevo antes de recargar cortaba un pedido a la mitad, y Safari lo anota como error.
  await uno.reload();
  await expect(uno).toHaveURL(/#\/mi$/);
  await expect(uno.getByRole('button', { name: 'Quiero crearla' })).toBeVisible();

  // Entra con la nueva y cambia de correo.
  await dos.getByRole('link', { name: 'Ingresar' }).click();
  await dos.locator('#crear-cuenta-correo').fill(correo);
  await dos.locator('#crear-cuenta-clave').fill(segunda);
  await dos.locator('.crear-cuenta-vecino button[type=submit]').click();
  await dos.getByRole('button', { name: /Declarar después/ }).click();
  await expect(dos.getByRole('button', { name: 'Cerrar sesión' }).first()).toBeVisible();
  await expect(titulo(dos, 'Falta un paso: confirmá tu correo')).toHaveCount(0);
  await dos.goto('/#/mi/corregir');
  await dos.getByLabel('Correo nuevo').fill(otro);
  await dos.getByLabel('Tu contraseña').fill(segunda);
  await dos.getByRole('button', { name: 'Cambiar el correo' }).click();
  await expect(dos.getByRole('status').filter({ hasText: 'Te mandamos un enlace al correo nuevo' })).toBeVisible();
  await seLee(dos);
  const cambiar = await enlaceDe(otro, 'Confirmá tu correo nuevo');
  await enlaceDe(correo, 'Pidieron cambiar el correo de tu cuenta');
  await dos.goto(cambiar);
  await dos.getByRole('button', { name: 'Usar este correo' }).click();
  await expect(dos.getByText('✓ Tu correo cambió. Desde ahora entrás con el nuevo.')).toBeVisible();

  // Con el de antes ya no se entra; con el nuevo, sí.
  const entrarCon = async (con: string) => {
    await uno.locator('#crear-cuenta-correo').fill(con);
    await uno.locator('#crear-cuenta-clave').fill(segunda);
    await uno.locator('.crear-cuenta-vecino button[type=submit]').click();
  };
  await uno.getByRole('button', { name: 'Ya tengo cuenta' }).click();
  await entrarCon(correo);
  await expect(uno.getByRole('alert')).toBeVisible();
  await entrarCon(otro);
  await uno.getByRole('button', { name: /Declarar después/ }).click();
  await expect(uno.getByRole('button', { name: 'Cerrar sesión' }).first()).toBeVisible();

  expect(errores.flat()).toEqual([]);
});

test('a quien no tiene cuenta se le contesta lo mismo, y no le llega nada', async ({ browser, browserName }) => {
  const errores: string[][] = [];
  const nadie = `nadie.${browserName}.${Date.now()}@example.org`;
  const page = await telefono(browser, errores);
  await page.goto('/#/recuperar');
  await page.getByLabel('Tu correo').fill(nadie);
  await page.getByRole('button', { name: 'Mandarme el enlace' }).click();
  await expect(titulo(page, 'Revisá tu correo')).toBeVisible();
  await expect(page.getByText('Si hay una cuenta con ese correo')).toBeVisible();
  await page.waitForTimeout(4_000); // el worker pasa cada segundo
  expect(await buzon(nadie)).toEqual([]);
  expect(errores.flat()).toEqual([]);
});
