/**
 * «Recuperar una cuenta» (8.1): una persona perdió el teléfono y los códigos, lo pide desde
 * Ingresar, quien administra lo comprueba, sale el aviso, pasan 24 horas y se saca. Y el
 * mismo pedido cuando no era la persona de la cuenta.
 */
import { prisma } from '@delocalsoy/db';
import { expect, test, type Page } from '@playwright/test';
import { buzon, enlaceDe, seLee, telefono, titulo } from './buzon';
import { API, idDe } from './entorno';
import { codigoDeAhora, conSegundoPaso } from './segundo-paso';

const CLAVE = 'La-de-siempre-2027';

/** Una cuenta con segundo paso, hecha por donde se hacen todas. */
async function cuenta(nombre: string): Promise<{ id: string; email: string }> {
  const email = `${nombre}.${Date.now()}@example.org`;
  const r = await fetch(`${API}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: CLAVE, display_name: nombre }) });
  const { data } = (await r.json()) as { data: { id: string } };
  await conSegundoPaso(data.id);
  return { id: data.id, email };
}
const ingresar = async (page: Page, email: string) => {
  await page.goto('/#/mi');
  await page.locator('#crear-cuenta-correo').fill(email);
  await page.locator('#crear-cuenta-clave').fill(CLAVE);
  await page.locator('.crear-cuenta-vecino button[type=submit]').click();
};
/** Lo pide desde Ingresar: sin la aplicación y sin los de repuesto. */
async function pedir(page: Page, email: string): Promise<void> {
  await page.goto('/#/mi');
  await page.getByRole('button', { name: 'Ya tengo cuenta' }).click();
  await ingresar(page, email);
  await page.getByRole('button', { name: 'No tengo la aplicación acá' }).click();
  await page.getByRole('button', { name: 'Tampoco tengo los de repuesto' }).click();
  await seLee(page);
  await page.getByRole('button', { name: 'Pedir que me ayuden' }).click();
  await expect(page.getByText('✓ Recibimos tu pedido.')).toBeVisible();
  await seLee(page);
}
async function abrir(page: Page, nombre: string): Promise<void> {
  await page.goto('/#inicio');
  await expect(page.locator('main h1, main h2').first()).toBeVisible();
  await page.goto('/#/gestion/cuentas');
  await page.getByRole('button').filter({ hasText: nombre }).click();
}
async function comprobarYAvisar(page: Page, nombre: string): Promise<void> {
  await abrir(page, nombre);
  await expect(page.getByText('Correo de la cuenta', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Avisar y esperar 24 horas' }).click();
  await expect(page.getByRole('alert')).toContainText('Todavía no alcanza para comprobarlo.');
  await page.getByLabel('Sí', { exact: true }).check();
  await page.getByLabel(/No es alguien de mi familia/).check();
  await seLee(page);
  await page.getByRole('button', { name: 'Avisar y esperar 24 horas' }).click();
  await expect(titulo(page, 'Pedido en espera')).toBeFocused();
  await seLee(page);
}

test('perdió el segundo paso: lo pide, se comprueba, pasan 24 horas y entra', async ({ browser, browserName }) => {
  test.setTimeout(150_000);
  const errores: string[][] = [];
  const nombre = `rio-${browserName}-${Date.now()}`;
  const c = await cuenta(nombre);
  await conSegundoPaso(idDe('recupera'));
  const persona = await telefono(browser, errores);
  const equipo = await telefono(browser, errores, 'recupera');

  await pedir(persona, c.email);
  await comprobarYAvisar(equipo, nombre);
  await enlaceDe(c.email, 'Pidieron sacar el segundo paso de tu cuenta');

  // Todavía no pasaron: la pantalla no ofrece sacarlo.
  await abrir(equipo, nombre);
  await expect(equipo.getByText('Se puede sacar')).toBeVisible();
  await expect(equipo.getByRole('button', { name: 'Sacar el segundo paso' })).toHaveCount(0);
  await seLee(equipo);

  // Un día después.
  await prisma.recuperaciones.updateMany({ where: { usuario_id: c.id }, data: { aviso_salio_en: new Date(Date.now() - 86_400_000) } });
  await abrir(equipo, nombre);
  await seLee(equipo);
  await equipo.locator('#cuenta-cobro-codigo').fill(codigoDeAhora());
  await equipo.getByRole('button', { name: 'Sacar el segundo paso' }).click();
  await expect(equipo.getByText('✓ Listo. Ya puede entrar con su contraseña.')).toBeVisible();
  await seLee(equipo);

  await persona.reload();
  await persona.getByRole('button', { name: 'Ya tengo cuenta' }).click();
  await ingresar(persona, c.email);
  await expect(persona.getByText('Listo: ya ingresaste con tu cuenta.')).toBeVisible();
  expect(errores.flat()).toEqual([]);
});

test('no era quien decía: «No fui yo» lo cancela y quien administra lo ve', async ({ browser, browserName }) => {
  test.setTimeout(120_000);
  const errores: string[][] = [];
  const nombre = `ajena-${browserName}-${Date.now()}`;
  const c = await cuenta(nombre);
  const otro = await telefono(browser, errores);
  const duenia = await telefono(browser, errores);
  const equipo = await telefono(browser, errores, 'recupera');

  await pedir(otro, c.email);
  await comprobarYAvisar(equipo, nombre);
  await duenia.goto(await enlaceDe(c.email, 'Pidieron sacar el segundo paso de tu cuenta'));
  await seLee(duenia);
  await duenia.getByRole('button', { name: 'No fui yo' }).click();
  await expect(duenia.getByText('✓ Lo cancelamos.')).toBeVisible();
  await seLee(duenia);

  await abrir(equipo, nombre);
  await expect(equipo.getByText('La persona dueña de la cuenta contestó «No fui yo».')).toBeVisible();
  await expect(equipo.getByRole('button', { name: 'Sacar el segundo paso' })).toHaveCount(0);
  await seLee(equipo);
  expect(await prisma.segundo_paso.count({ where: { usuario_id: c.id } })).toBe(1);
  expect(errores.flat()).toEqual([]);
});

test('el aviso se perdió: se puede mandar de nuevo o cerrar el pedido', async ({ browser, browserName }) => {
  test.setTimeout(120_000);
  const errores: string[][] = [];
  const nombre = `perdido-${browserName}-${Date.now()}`;
  const c = await cuenta(nombre);
  const persona = await telefono(browser, errores);
  const equipo = await telefono(browser, errores, 'recupera');

  await pedir(persona, c.email);
  await comprobarYAvisar(equipo, nombre);
  await enlaceDe(c.email, 'Pidieron sacar el segundo paso de tu cuenta');
  // Como si el correo no hubiera salido en todo el día.
  await prisma.correos.deleteMany({ where: { usuario_id: c.id } });
  await prisma.recuperaciones.updateMany({ where: { usuario_id: c.id }, data: { aviso_salio_en: null } });
  await abrir(equipo, nombre);
  await expect(equipo.getByText('El aviso no salió')).toBeVisible();
  await comprobarYAvisar(equipo, nombre);
  await abrir(equipo, nombre);
  await equipo.getByLabel('¿Qué no coincide?').fill('Dejó de contestar desde su correo');
  await equipo.getByRole('button', { name: 'Cerrar sin cambiar nada' }).click();
  await expect(titulo(equipo, 'Pedido cerrado')).toBeFocused();
  await seLee(equipo);
  await expect.poll(async () => (await buzon(c.email)).map((x) => x.asunto), { timeout: 20_000 }).toContain('No pudimos comprobar que la cuenta es tuya');
  expect(await prisma.segundo_paso.count({ where: { usuario_id: c.id } })).toBe(1);
  expect(errores.flat()).toEqual([]);
});
