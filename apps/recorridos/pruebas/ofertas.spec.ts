/**
 * Una oferta de punta a punta (5.8): quien vende la deja en borrador, la publica,
 * la cambia, pide un cambio que espera revisión y la retira.
 */
import { expect, test } from '@playwright/test';
import { COMERCIO_QUE_VENDE, conBorrador, entrar, erroresDe, sinInternet } from './entorno';

test('una oferta: borrador, publicarla, cambiarla y retirarla', async ({ page, context, browserName }) => {
  test.setTimeout(120_000);
  await sinInternet(context);
  await entrar(context, 'vende');
  const errores = erroresDe(page);
  const nombre = `Mate de calabaza ${browserName} ${Date.now()}`;
  const ofertas = `/#/mi/comercio/${COMERCIO_QUE_VENDE}/ofertas`;
  const dice = (texto: string | RegExp) => expect(page.getByText(texto).first()).toBeVisible();
  const volver = () => page.getByRole('link', { name: 'Ir a mis ofertas' }).click();
  const guardar = () => page.getByRole('button', { name: 'Guardar y publicar' }).click();
  const editar = () => page.getByRole('link', { name: new RegExp(`Editar.*${nombre}`) }).click();

  await page.goto(ofertas);
  await page.getByRole('link', { name: 'Nueva oferta' }).click();
  await page.getByRole('link', { name: /Un producto/ }).click();
  await page.getByLabel('Nombre de la oferta').fill(nombre);
  await page.getByRole('button', { name: /Guardar borrador/ }).click();
  await dice('Borrador guardado');

  await page.goto('/#inicio');
  await page.goto(ofertas);
  await dice('Borradores en este teléfono (1)');
  await page.getByRole('link', { name: /Seguir/ }).click();
  await expect(page.getByLabel('Nombre de la oferta')).toHaveValue(nombre);
  await page.getByLabel('Tiene 10 días').check();
  await page.getByLabel('Nuevo', { exact: true }).check();
  await page.getByLabel('En el local').check();
  await page.getByRole('button', { name: 'Publicar' }).click();
  await dice(`«${nombre}» ya se ve`);

  await volver();
  await expect(page.getByText('Borradores en este')).toHaveCount(0);
  await editar();
  await page.getByLabel('Qué es (opcional)').fill('Curado, con virola de alpaca.');
  await guardar();
  await dice(`«${nombre}» ya se ve`);

  // Lo que dice ser sin gluten lo mira una persona: mientras tanto se ve la de antes.
  await volver();
  await editar();
  await page.getByLabel('Qué es (opcional)').fill('Curado, sin TACC.');
  await guardar();
  await dice('Tu cambio espera una revisión');
  await volver();
  await dice(/En revisión \(/);

  await page.getByRole('button', { name: new RegExp(`Retirar.*${nombre}`) }).click();
  await page.getByRole('button', { name: 'Sí, retirar' }).click();
  await dice('quedó retirada');
  expect(errores).toEqual([]);
});

test('se corta la conexión, cambia el precio y toca de nuevo: sale lo último que escribió', async ({ page, context, browserName }) => {
  await sinInternet(context);
  await entrar(context, 'vende');
  const nombre = `Cuchillo ${browserName} ${Date.now()}`;
  // El pedido llega, y lo que contesta no vuelve.
  await page.route('**/api/activos/*/productos', async (r) => {
    if (r.request().method() !== 'POST') return r.fallback();
    await r.fetch();
    await r.abort();
  }, { times: 1 });

  await page.goto(`/#/mi/comercio/${COMERCIO_QUE_VENDE}/ofertas/nueva/producto`);
  await page.getByLabel('Nombre de la oferta').fill(nombre);
  await page.getByLabel('Precio (opcional)').fill('1.500');
  await page.getByLabel('Precio sin impuestos nacionales').fill('1000');
  await page.getByLabel('¿Precio de qué?').selectOption('unidad');
  await page.getByLabel(/Cuánto trae/).fill('1.500');
  await expect(page.getByText('Se va a ver: 1.500 gramos')).toBeVisible();
  await page.getByLabel('Tiene 10 días').check();
  await page.getByLabel('Nuevo', { exact: true }).check();
  await page.getByLabel('En el local').check();
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByText('Se cortó la conexión')).toBeVisible();

  await page.getByLabel('Precio (opcional)').fill('1.900');
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByText(`«${nombre}» ya se ve`)).toBeVisible();
  await page.getByRole('link', { name: 'Ir a mis ofertas' }).click();
  await page.getByRole('link', { name: new RegExp(`Editar.*${nombre}`) }).click();
  await expect(page.getByLabel('Precio (opcional)')).toHaveValue('1900');
  await expect(page.getByLabel(/Cuánto trae/)).toHaveValue('1500');
});

test('al cerrar la sesión pregunta por los borradores', async ({ page, context }) => {
  await sinInternet(context);
  await entrar(context, 'vende');
  await conBorrador(context, 'vende');
  const quedan = () => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('delocalsoy.ofertas.borradores.')).length);
  const cerrar = page.getByRole('button', { name: 'Cerrar sesión', exact: true });
  await page.goto('/#/mi');
  await cerrar.click();
  await expect(page.getByText('¿Cerramos tu sesión en este teléfono?')).toBeFocused();
  await page.getByRole('button', { name: 'Volver' }).click();
  await expect(cerrar).toBeFocused();
  expect(await quedan()).toBe(1);
  await cerrar.click();
  await page.getByLabel('Borrar también mi borrador de oferta de este teléfono').check();
  await page.getByRole('button', { name: 'Sí, cerrar sesión' }).click();
  await expect(page.getByText('Cerraste tu sesión.')).toBeVisible();
  expect(await quedan()).toBe(0);
});
