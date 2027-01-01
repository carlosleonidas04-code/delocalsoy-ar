/** Una promoción de punta a punta (5.8, parte C): ponerla, cómo la lee cualquiera y apagarla. */
import { expect, test } from '@playwright/test';
import { prisma } from '@delocalsoy/db';
import { COMERCIO_QUE_VENDE, CON_HISTORIA, entrar, erroresDe, sinInternet } from './entorno';

const enUnosDias = (dias: number) => new Date(Date.now() + (dias * 24 - 3) * 3_600_000).toISOString().slice(0, 10);

test('un precio más bajo: el tachado sale solo, se ve en Ofertas y se apaga', async ({ page, context, browserName }) => {
  const { id, nombre } = CON_HISTORIA.find((o) => o.id.endsWith(browserName))!;
  // Si un intento anterior se cortó, la suya quedó puesta.
  await prisma.promociones.deleteMany({ where: { producto_id: id } });
  await sinInternet(context);
  await entrar(context, 'vende');
  const errores = erroresDe(page);
  const promociones = `/#/mi/comercio/${COMERCIO_QUE_VENDE}/promociones`;
  await page.goto(`/#/mi/comercio/${COMERCIO_QUE_VENDE}/ofertas`);
  await page.getByRole('link', { name: new RegExp(`Ponerle una promoción.*${nombre}`) }).click();
  await expect(page.getByLabel('¿De qué oferta?')).toHaveValue(id);
  const publicar = page.getByRole('button', { name: 'Publicar la promoción' });
  await page.getByLabel('Un precio más bajo').check();
  await expect(page.getByText(/El tachado va a ser \$\s*12\.000/)).toBeVisible();
  await page.getByLabel('Precio con la promoción').fill('12.000');
  await publicar.click();
  await expect(page.getByText('Tiene que ser más bajo que el precio de hoy.')).toBeVisible();
  await expect(page.getByLabel('Precio con la promoción')).toBeFocused();
  await page.getByLabel('Precio con la promoción').fill('9.500');
  await publicar.click();
  await expect(page.getByText('Sin fecha de fin no se publica.')).toBeVisible();
  await page.getByLabel('Hasta', { exact: true }).fill(enUnosDias(9));
  await page.getByLabel(/¿Hay un límite/).fill('hasta 5 por día');
  await publicar.click();
  await expect(page.getByText(`La promoción de «${nombre}» ya se ve`)).toBeFocused();

  await page.goto('/#mas');
  await page.getByRole('button', { name: /^Ofertas/ }).click();
  const tarjeta = page.locator('.ofertas__tarjeta', { hasText: nombre });
  await expect(tarjeta.getByText(/^\$\s*9\.500$/)).toBeVisible();
  await expect(tarjeta.locator('s')).toHaveText(/12\.000/);
  await expect(tarjeta.getByText('hasta 5 por día')).toBeVisible();
  await tarjeta.getByRole('link', { name: 'LOS DATOS DE QUIEN VENDE' }).click();
  await expect(page.getByText('Calle de prueba 100')).toBeVisible();

  await page.goto(promociones);
  await page.getByRole('button', { name: new RegExp(`Apagarla ahora.*${nombre}`) }).click();
  await page.getByRole('button', { name: 'Sí, apagarla' }).click();
  await expect(page.getByText(`La promoción de «${nombre}» quedó apagada.`)).toBeFocused();
  await expect(page.getByRole('heading', { name: nombre })).toHaveCount(0);
  expect(errores).toEqual([]);
});
