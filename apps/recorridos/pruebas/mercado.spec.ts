/** La portada del mercado, los rubros, la vidriera y la ficha de un comercio (5.10, parte B). */
import { expect, test, type BrowserContext } from '@playwright/test';
import { LOS_DE_ANGACO, entrar, erroresDe, sinInternet } from './entorno';

const enAngaco = (c: BrowserContext) =>
  c.addInitScript(() => localStorage.setItem('delocalsoy.lugar', JSON.stringify({ v: 1, departamento: 'angaco', lugar: null })));

test('de la portada al comercio, y por los rubros a la vidriera', async ({ page, context }) => {
  await sinInternet(context);
  await entrar(context, null);
  await enAngaco(context);
  const errores = erroresDe(page);
  await page.goto('/#mas');
  await page.getByRole('link', { name: 'Mercado', exact: true }).click();
  await expect(page.getByText('Las compras en Angaco todavía no abrieron.')).toBeVisible();

  // Con menos de 5 locales arranca en todo San Juan, y dice por qué. Primero lo de Angaco.
  await expect(page.getByText(/porque en Angaco hay menos de 5 locales/)).toBeVisible();
  const locales = page.locator('.mercado-local h3');
  await expect(locales).toHaveCount(3);
  for (const nombre of await locales.allTextContents()) expect(LOS_DE_ANGACO).toContain(nombre);

  // De a tres: los que siguen ocupan el lugar de los anteriores, y se puede volver.
  await page.getByRole('button', { name: /^Angaco/ }).click();
  await expect(page.getByRole('button', { name: /^Angaco/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: '4 locales · 4 cosas para ver' })).toBeVisible();
  await page.getByRole('button', { name: 'Ver el local que sigue' }).click();
  await expect(locales).toHaveCount(1);
  await expect(page.getByRole('heading', { name: '4 locales · 4 cosas para ver' })).toBeFocused();
  await page.getByRole('button', { name: 'Volver a los primeros' }).click();
  await expect(locales).toHaveCount(3);

  // Lo elegido queda en la dirección: «atrás» lo deshace y recargar lo conserva.
  await page.getByRole('button', { name: 'Comida' }).click();
  await expect(page).toHaveURL(/rubro=food_drink/);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Comida' })).toHaveAttribute('aria-pressed', 'true');
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Ver todo' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: /^Entrar al local/ }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: /^Panadería / })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pan casero' })).toBeVisible();

  await page.goto('/#/mercado/rubros');
  await page.locator('summary', { hasText: 'Alimentación y bebidas' }).click();
  await page.getByRole('link', { name: /^Panadería/ }).click();
  await expect(page).toHaveURL(/rubro=food_drink\.bakery/);
  await page.getByRole('button', { name: 'Precio' }).click();
  await expect(page.getByText('Por kilo', { exact: true })).toBeVisible();
  await expect(page.locator('.mercado-precio').first()).toContainText('2.000');
  // El rubro se conserva al pasar a los comercios.
  await page.getByRole('link', { name: 'Comercios', exact: true }).click();
  await expect(page.getByRole('link', { name: LOS_DE_ANGACO[0] })).toBeVisible();
  expect(errores).toEqual([]);
});

test('«Más cerca» pregunta antes, y la ubicación no queda en ningún lado', async ({ page, context }) => {
  await sinInternet(context);
  await entrar(context, null);
  await enAngaco(context);
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -31.53754321, longitude: -68.52539876 });
  const pedidos: Array<{ ruta: string; cuerpo: string | null }> = [];
  page.on('request', (r) => r.url().includes('/api/') && pedidos.push({ ruta: r.url(), cuerpo: r.postData() }));
  await page.goto('/#/mercado/ofertas');
  await page.getByRole('button', { name: 'Más cerca' }).click();
  await expect(page.getByText('usamos tu ubicación una sola vez')).toBeVisible();
  expect(pedidos.some((p) => p.ruta.includes('/cerca'))).toBe(false);
  await page.getByRole('button', { name: 'Usar mi ubicación' }).click();
  await expect(page.getByRole('button', { name: 'Más cerca' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Primero lo que te queda más cerca.')).toBeVisible();
  await expect(page.locator('.mercado-lista > li').first()).toBeVisible();
  const cerca = pedidos.filter((p) => p.ruta.includes('/cerca'));
  expect(cerca).toHaveLength(1);
  expect(cerca[0].cuerpo).toContain('-31.538');
  for (const p of pedidos) expect(p.ruta + (p.cuerpo ?? '')).not.toContain('31.5375');
  expect(page.url()).not.toMatch(/31\.5|68\.5/);
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toMatch(/31\.5|68\.5/);
});

test('sin permiso de ubicación queda el orden de antes', async ({ page, context }) => {
  await sinInternet(context);
  await entrar(context, null);
  await enAngaco(context);
  await page.goto('/#/mercado/comercios');
  await page.getByRole('button', { name: 'Más cerca' }).click();
  await page.getByRole('button', { name: 'Usar mi ubicación' }).click();
  await expect(page.getByText('No pudimos saber dónde estás.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mi lugar primero' })).toHaveAttribute('aria-pressed', 'true');
});

test('buscar algo que no está lo dice, y una sola letra no se busca', async ({ page, context }) => {
  await sinInternet(context);
  await entrar(context, null);
  await page.goto('/#/mercado');
  const campo = page.getByRole('searchbox');
  await campo.fill('p');
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.getByText('Escribí al menos 2 letras.')).toBeVisible();
  await campo.fill('zzqqxx');
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.getByText('No hay nada con esas opciones, ni en el resto de San Juan.')).toBeVisible();
  await page.getByRole('link', { name: 'Empezar de nuevo' }).click();
  await expect(page.locator('.mercado-local').first()).toBeVisible();
});

test('lo que se toca mientras busca la ubicación anula el pedido, y el foco no se pierde', async ({ page, context }) => {
  await sinInternet(context);
  await entrar(context, null);
  await enAngaco(context);
  // El teléfono contesta recién cuando la prueba lo dice.
  await context.addInitScript(() => {
    const w = window as unknown as { contestar: () => void };
    navigator.geolocation.getCurrentPosition = (bien) => {
      w.contestar = () => bien({ coords: { latitude: -31.5, longitude: -68.5 } } as GeolocationPosition);
    };
  });
  const contestar = () => page.evaluate(() => (window as unknown as { contestar: () => void }).contestar());
  let cerca = 0;
  page.on('request', (r) => r.url().includes('/api/mercado/cerca') && cerca++);
  await page.goto('/#/mercado/ofertas');
  const masCerca = page.getByRole('button', { name: 'Más cerca' });
  const usar = page.getByRole('button', { name: 'Usar mi ubicación' });

  await masCerca.click();
  await usar.click();
  await page.getByRole('button', { name: 'No, gracias' }).click();
  await expect(masCerca).toBeFocused();
  await contestar();
  await expect(page.getByText('Buscando dónde estás…')).toHaveCount(0);
  await expect(masCerca).toHaveAttribute('aria-pressed', 'false');

  await masCerca.click();
  await usar.click();
  await page.getByRole('button', { name: 'Precio' }).click();
  await contestar();
  await expect(page.getByRole('button', { name: 'Precio' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Por kilo', { exact: true })).toBeVisible();
  await expect(masCerca).toHaveAttribute('aria-pressed', 'false');
  expect(cerca).toBe(0);

  await masCerca.click();
  await usar.click();
  await contestar();
  await expect(masCerca).toHaveAttribute('aria-pressed', 'true');
  await expect(masCerca).toBeFocused();
  await expect.poll(() => cerca).toBe(1);
});
