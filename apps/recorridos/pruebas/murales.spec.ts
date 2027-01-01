/**
 * Un mural de punta a punta (WP-3.10): un vecino lo suma, la moderación lo aprueba
 * sin foto, quien lo pintó lo reclama y dice qué se ve, la moderación lo confirma,
 * y quien pasa le da las gracias y le escribe. La foto se ve recién con su sí.
 */
import { expect, test, type Browser, type Page } from '@playwright/test';
import { entrar, erroresDe, sinInternet, type Rol } from './entorno';

/** Una foto de verdad, dibujada en el navegador: el servidor la abre y la vuelve a escribir. */
async function foto(page: Page, color: string): Promise<{ name: string; mimeType: string; buffer: Buffer }> {
  const dibujo = await page.evaluate((c) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = 1200;
    lienzo.height = 800;
    const pincel = lienzo.getContext('2d')!;
    pincel.fillStyle = c;
    pincel.fillRect(0, 0, 1200, 800);
    pincel.fillStyle = '#f5c542';
    pincel.arc(600, 400, 220, 0, 7);
    pincel.fill();
    return lienzo.toDataURL('image/png').split(',')[1];
  }, color);
  return { name: `${color.slice(1)}.png`, mimeType: 'image/png', buffer: Buffer.from(dibujo, 'base64') };
}

async function como(browser: Browser, rol: Rol | null, errores: string[][]): Promise<Page> {
  const contexto = await browser.newContext();
  await sinInternet(contexto);
  await entrar(contexto, rol);
  const page = await contexto.newPage();
  errores.push(erroresDe(page));
  return page;
}

const SIN_RELACION = /No tengo relación con quien lo sumó/;

test('un mural: sumarlo, aprobarlo, reclamarlo, confirmarlo y dejarle algo', async ({ browser, browserName }) => {
  test.setTimeout(120_000);
  const errores: string[][] = [];
  const donde = `Mitre y Rioja ${browserName} ${Date.now()}`;
  // Cada quien con su cuenta: quien lo suma, quien modera y quien lo pintó no pueden ser la misma.
  const vecino = await como(browser, 'admin', errores);
  const modera = await como(browser, 'moderador', errores);
  const artista = await como(browser, 'ciudadano', errores);
  const deAfuera = await como(browser, null, errores);

  // Lo suma un vecino. En Rawson: la otra prueba abre la lista de Capital al mismo tiempo.
  await vecino.goto('/#/murales/rawson/sumar');
  await vecino.getByRole('button', { name: 'No, lo vi en el barrio' }).click();
  await vecino.getByRole('button', { name: 'Mandar' }).click();
  await expect(vecino.getByRole('alert')).toContainText('Contá en qué calle o esquina está.');
  await vecino.getByLabel('¿En qué calle o esquina?').fill(donde);
  await vecino.getByLabel('Sumar una foto').setInputFiles(await foto(vecino, '#2d6a8c'));
  await expect(vecino.getByText('✓ 2d6a8c.png')).toBeVisible({ timeout: 20_000 });
  await vecino.getByLabel('Se ve desde la calle o desde un lugar público').check();
  await vecino.getByRole('button', { name: 'Mandar' }).click();
  await expect(vecino.getByRole('heading', { name: '✓ Lo recibimos.' })).toBeVisible();

  // La moderación lo publica sin foto.
  const abrirCaso = async () => {
    await modera.goto('/#inicio');
    await expect(modera.locator('main h1, main h2').first()).toBeVisible();
    await modera.goto('/#/gestion/murales');
    await modera.getByRole('button').filter({ hasText: donde }).click();
  };
  await abrirCaso();
  await expect(modera.getByAltText('la foto que mandaron del mural')).toBeVisible();
  for (const si of await modera.getByLabel('Sí', { exact: true }).all()) await si.check();
  await modera.getByLabel('Publicarlo sin foto').check();
  await modera.getByLabel(SIN_RELACION).check();
  await modera.getByRole('button', { name: 'Decidir' }).click();
  await expect(modera.getByRole('heading', { name: '✓ Publicado sin foto.' })).toBeVisible();

  // Se ve sin foto, y su artista lo reclama.
  await artista.goto('/#/murales/rawson');
  const fila = artista.getByRole('link').filter({ hasText: donde });
  await expect(fila).toContainText('Espera a su artista');
  await fila.click();
  await expect(artista.getByText('Sin foto por ahora')).toBeVisible();
  const ficha = new URL(artista.url()).hash;
  await artista.getByRole('link', { name: 'Es mío' }).click();
  await artista.getByLabel('Fotos de cuando lo pintabas').check();
  await artista.getByLabel('Sumar los archivos').setInputFiles([await foto(artista, '#8c2d4a'), await foto(artista, '#4a8c2d')]);
  await expect(artista.getByText('✓ 4a8c2d.png')).toBeVisible({ timeout: 20_000 });
  await artista.getByLabel('Nombre artístico').fill('Mano de prueba');
  await artista.getByRole('button', { name: 'Seguir' }).click();
  await artista.getByLabel('Que se vea la foto del mural').check();
  await artista.getByLabel('Recibir mensajes de quienes lo ven').check();
  await artista.getByLabel('Lo pinté yo, o con las personas que nombré').check();
  await artista.getByRole('button', { name: 'Mandar para comprobar' }).click();
  await expect(artista.getByRole('heading', { name: 'Lo estamos comprobando' })).toBeVisible();

  // La moderación compara las pruebas y lo confirma.
  await abrirCaso();
  await modera.getByRole('button', { name: 'Ver las pruebas' }).click();
  await expect(modera.getByAltText('la prueba 2')).toBeVisible();
  await modera.getByLabel('Coincide', { exact: true }).first().check();
  await modera.getByLabel('No firma ni lo publicó').check();
  await modera.getByLabel(SIN_RELACION).check();
  await modera.getByRole('button', { name: 'Confirmar al artista' }).click();
  await expect(modera.getByRole('heading', { name: '✓ Artista confirmado.' })).toBeVisible();

  // Sin cuenta ya se ve la foto; con cuenta, le dan las gracias y le escriben.
  await deAfuera.goto(`/${ficha}`);
  await expect(deAfuera.getByText('Mano de prueba')).toBeVisible();
  const imagen = deAfuera.getByAltText(`El mural de ${donde}`);
  await expect.poll(() => imagen.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await vecino.goto(`/${ficha}`);
  await vecino.getByRole('button', { name: 'Darle las gracias' }).click();
  await expect(vecino.getByText('✓ Le llegó tu gracias.')).toBeVisible();
  await vecino.getByRole('button', { name: 'Dejarle un mensaje' }).click();
  await vecino.getByLabel('Tu mensaje').fill('Escribime al 264 4123456');
  await vecino.getByRole('button', { name: 'Mandar el mensaje' }).click();
  await expect(vecino.getByRole('alert')).toContainText('teléfono');
  await vecino.getByLabel('Tu mensaje').fill('Me alegra la mañana cada vez que paso.');
  await vecino.getByRole('button', { name: 'Mandar el mensaje' }).click();
  await expect(vecino.getByText('✓ Mensaje mandado.')).toBeVisible();

  // Solo su artista ve lo que le dejaron. Contesta, arma la placa y saca la foto.
  await artista.getByRole('link', { name: 'Ir a mis murales' }).click();
  await artista.getByRole('link').filter({ hasText: donde }).click();
  await expect(artista.getByText('1 persona')).toBeVisible();
  await artista.getByRole('button', { name: 'Contestar' }).click();
  await artista.getByLabel('Tu respuesta').fill('¡Gracias! Vamos a pintar otro.');
  await artista.getByRole('button', { name: 'Mandar la respuesta' }).click();
  await expect(artista.getByText('✓ Le contestaste.')).toBeVisible();
  await artista.getByRole('button', { name: 'Ver la placa' }).click();
  const bajada = artista.waitForEvent('download');
  await artista.getByRole('link', { name: 'Bajar para imprimir' }).click();
  expect((await bajada).suggestedFilename()).toBe('placa-del-mural.png');
  await artista.getByRole('button', { name: 'Volver' }).click();
  await artista.getByLabel('Que se vea la foto').uncheck();
  await expect(artista.getByText('✓ Guardado.')).toBeVisible();
  await deAfuera.reload();
  await expect(deAfuera.getByText('Sin foto por ahora')).toBeVisible();
  await vecino.reload();
  await expect(vecino.getByText('¡Gracias! Vamos a pintar otro.')).toBeVisible();

  expect(errores.flat()).toEqual([]);
  for (const page of [vecino, modera, artista, deAfuera]) await page.context().close();
});
