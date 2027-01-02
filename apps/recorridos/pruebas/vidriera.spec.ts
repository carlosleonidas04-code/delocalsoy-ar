/** Armar la vidriera y verla como la ve cualquiera (5.8, parte E). */
import { expect, test } from '@playwright/test';
import { prisma } from '@delocalsoy/db';
import { entrar, erroresDe, idDe, sinInternet } from './entorno';

test('elegir tres, el toldo y la frase, y verlo en la ficha', async ({ page, context, browserName }) => {
  const id = `recorridos-vidriera-${browserName}-${Date.now()}`;
  const titulo = `Ponchería de ${browserName}`;
  const dueño = idDe('vende');
  await prisma.activos.deleteMany({ where: { id: { startsWith: `recorridos-vidriera-${browserName}-` } } });
  await prisma.activos.create({
    data: {
      id, tipo: 'local', titulo, estado: 'aprobado', nodo_key: 'capital', created_by_hash: 'recorridos',
      comercio_ficha: { create: { rubro_id: 'local_production.crafts', atributos: {}, habilitacion: { estado: 'sin_dato' }, titularidad: { estado: 'verificada' } } },
      titulares: {
        create: {
          usuario_id: dueño, estado: 'comprobado', metodo: 'cuit', nombre_legal: 'Ponchería de prueba', cuit: '30000000023', domicilio: 'Calle de prueba 200', correo_atencion: 'poncheria@example.org',
          ok_cuit: true, ok_comercio: true, ok_persona: true, persona_como: 'visita', comprobado_en: new Date(),
        },
      },
    },
  });
  const { id: titular } = await prisma.comercio_titulares.findFirstOrThrow({ where: { activo_id: id } });
  for (const nombre of ['Bufanda', 'Chal', 'Gorro', 'Poncho']) {
    await prisma.productos.create({
      data: {
        activo_id: id, slug: `${id}-${nombre}`.toLowerCase(), nombre, temporada_meses: [], estado: 'aprobado', created_by_hash: 'recorridos', tipo: 'producto', unidad: 'unidad', condicion: 'nuevo',
        precio_centavos: 1_500_000, precio_sin_impuestos_centavos: 1_239_700, arrepentimiento: 'tiene', formas: ['en_el_local'], hoy: 'disponible', hoy_confirmado_en: new Date(), a_cargo_de: titular,
      },
    });
  }
  await sinInternet(context);
  await entrar(context, 'vende');
  const errores = erroresDe(page);

  await page.goto(`/#/mi/comercio/${id}`);
  await page.getByRole('link', { name: /^Mi vidriera/ }).click();
  await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
  for (const nombre of ['Poncho', 'Chal', 'Gorro']) await page.getByLabel(nombre, { exact: true }).check();
  // La cuarta avisa y no se marca.
  await page.getByLabel('Bufanda', { exact: true }).click();
  await expect(page.getByText('Entran tres. Sacá una para poner otra.')).toBeVisible();
  await expect(page.getByLabel('Bufanda', { exact: true })).not.toBeChecked();
  await page.getByLabel('Ladrillo').check();
  await page.getByLabel('Frase de la semana').fill('Escribime al 264 456-7890');
  await page.getByRole('button', { name: 'Guardar mi vidriera' }).click();
  await expect(page.getByText(/Parece que la frase tiene un teléfono/)).toBeVisible();
  await page.getByLabel('Frase de la semana').fill('Llegaron los ponchos');
  await page.getByRole('button', { name: 'Guardar mi vidriera' }).click();
  await expect(page.getByText('✓ Guardada. Ya la ven los vecinos.')).toBeFocused();

  await page.getByRole('link', { name: 'Ver la ficha como la ven los vecinos' }).click();
  const tarjeta = page.locator(`[id="comercio-${id}"]`);
  await expect(tarjeta.getByText('Dice el comercio: «Llegaron los ponchos»')).toBeVisible();
  await expect(tarjeta.locator('.vidriera-toldo')).toHaveAttribute('data-toldo', 'ladrillo');
  await expect(tarjeta.getByRole('list', { name: `En la vidriera de ${titulo}` }).getByRole('listitem')).toHaveText([/^Poncho · \$\s?15\.000 cada una$/, /^Chal/, /^Gorro/]);

  // Una que se retira sale sola.
  await prisma.productos.updateMany({ where: { activo_id: id, nombre: 'Chal' }, data: { estado: 'archivado', retirada_en: new Date() } });
  await page.reload();
  await expect(tarjeta.getByLabel(/^En la vidriera de/).getByRole('listitem')).toHaveCount(2);
  if (process.env.FOTOS) await tarjeta.screenshot({ path: '/tmp/v-tarjeta.png' });
  await page.goto(`/#/mi/comercio/${id}/vidriera`);
  await expect(page.getByLabel('Poncho', { exact: true })).toBeChecked();
  if (process.env.FOTOS) await page.locator('.card').first().screenshot({ path: '/tmp/v-mia.png' });
  expect(errores).toEqual([]);
});
