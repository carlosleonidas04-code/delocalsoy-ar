/** El resumen, la ficha, el teléfono y dejar de ser titular, de punta a punta (5.8, parte D). */
import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { prisma } from '@delocalsoy/db';
import { entrar, erroresDe, idDe, sinInternet } from './entorno';

const DEMAS = { chromium: 'ABCDE', webkit: 'FGHIJ', firefox: 'KLMNO' } as const;

test('cambiar la ficha, mostrar el WhatsApp y dejar el comercio', async ({ page, context, browserName }) => {
  // Otro en cada intento: lo anotado en el historial no se borra.
  const id = `recorridos-ficha-${browserName}-${Date.now()}`;
  const titulo = `Telar de ${browserName}`;
  const dueño = idDe('vende');
  await prisma.activos.deleteMany({ where: { id: { startsWith: `recorridos-ficha-${browserName}-` } } });
  await prisma.activos.create({
    data: {
      id, tipo: 'local', titulo, estado: 'aprobado', nodo_key: 'capital', created_by_hash: 'recorridos',
      comercio_ficha: { create: { rubro_id: 'local_production.crafts', atributos: {}, habilitacion: { estado: 'sin_dato' }, titularidad: { estado: 'verificada' } } },
      titulares: {
        create: {
          usuario_id: dueño, estado: 'comprobado', metodo: 'cuit', nombre_legal: 'Telar de prueba', cuit: '30000000023', domicilio: 'Calle de prueba 200', correo_atencion: 'telar@example.org',
          ok_cuit: true, ok_comercio: true, ok_persona: true, persona_como: 'visita', comprobado_en: new Date(),
        },
      },
    },
  });
  // Códigos de repuesto: cada uno sirve una vez.
  const repuestos = ['22222', '33333', '44444'].map((n) => DEMAS[browserName] + n);
  await prisma.segundo_paso.update({
    where: { usuario_id: dueño },
    data: { repuestos: { push: repuestos.map((c) => createHash('sha256').update(`repuesto|${dueño}|${c}`).digest('hex')) } },
  });
  const ponerCodigo = async (boton: string) => {
    await page.getByRole('button', { name: 'Usar un código de repuesto' }).click();
    await page.getByLabel('Código de repuesto').fill(repuestos.shift()!);
    await page.getByRole('button', { name: boton }).click();
  };
  await sinInternet(context);
  await entrar(context, 'vende');
  const errores = erroresDe(page);

  await page.goto(`/#/mi/comercio/${id}`);
  await expect(page.getByRole('heading', { name: titulo })).toBeVisible();
  await page.getByRole('link', { name: /^Mi ficha/ }).click();

  // Hacer envíos pide un teléfono, y lo escrito no se pierde mientras se carga.
  await page.getByLabel('Horario').fill('Lunes a viernes, 9 a 13');
  await page.getByLabel('Qué hace el comercio').fill('Mantas y ponchos de lana.');
  await page.getByLabel('Hago envíos').check();
  await page.getByRole('button', { name: 'Guardar los cambios' }).click();
  await expect(page.getByText('Para hacer envíos o mostrar tu WhatsApp, cargá un teléfono.')).toBeVisible();
  await page.getByRole('button', { name: 'Cargar un teléfono' }).click();
  await page.getByLabel('Teléfono', { exact: true }).fill('456-7890');
  await page.getByRole('button', { name: 'Seguir' }).click();
  await expect(page.getByLabel('Teléfono', { exact: true })).toBeFocused();
  await page.getByLabel('Teléfono', { exact: true }).fill('0264 15 456-7890');
  await page.getByRole('button', { name: 'Seguir' }).click();
  await ponerCodigo('Guardar el teléfono');
  await expect(page.getByText('✓ Guardamos tu teléfono.')).toBeFocused();
  await expect(page.getByText('No lo ve nadie.')).toBeVisible();
  await expect(page.getByLabel('Horario')).toHaveValue('Lunes a viernes, 9 a 13');
  await page.getByRole('button', { name: 'Guardar los cambios' }).click();
  await expect(page.getByText('✓ Guardado. Ya lo ven los vecinos.')).toBeFocused();

  // El WhatsApp se ve solo cuando quiere, y deja de verse sin código.
  await page.getByRole('button', { name: 'Mostrar mi WhatsApp' }).click();
  await ponerCodigo('Sí, mostrarlo');
  await expect(page.getByText('✓ Tu WhatsApp ya se ve.')).toBeFocused();
  await page.goto(`/#/comercio/${id}/quien-vende`);
  await expect(page.getByRole('link', { name: 'Escribirle por WhatsApp' })).toHaveAttribute('href', 'https://wa.me/5492644567890');
  await page.goto(`/#/mi/comercio/${id}/ficha`);
  await page.getByRole('button', { name: 'Dejar de mostrar mi WhatsApp' }).click();
  await expect(page.getByText('✓ Tu WhatsApp ya no se ve.')).toBeFocused();
  await page.goto(`/#/comercio/${id}/quien-vende`);
  await expect(page.getByText('Calle de prueba 200')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Escribirle por WhatsApp' })).toHaveCount(0);

  // Lo que escribió, como lo lee cualquiera, y qué quedó anotado.
  await page.goto(`/#comercio/${id}`);
  const tarjeta = page.locator(`#comercio-${id}`);
  await expect(tarjeta.getByText('Mantas y ponchos de lana.')).toBeVisible();
  await expect(tarjeta.getByText('Horario: Lunes a viernes, 9 a 13')).toBeVisible();
  await expect(tarjeta.getByText('Hace envíos.')).toBeVisible();
  await tarjeta.getByRole('link', { name: /^Historial/ }).click();
  await expect(page.getByText('Cambió qué hace, el horario y si hace envíos.')).toBeVisible();

  await page.goto(`/#/mi/comercio/${id}/ficha`);
  await page.getByRole('button', { name: 'Dejar de ser titular' }).click();
  await ponerCodigo('Sí, dejar de ser titular');
  await expect(page.getByRole('heading', { name: 'Ya no sos titular de este comercio' })).toBeFocused();
  await page.goto(`/#/comercio/${id}/historial`);
  await expect(page.locator('.historial-ficha li').first()).toContainText('Quien era titular lo dejó');
  expect(await prisma.comercio_contacto.count({ where: { activo_id: id } })).toBe(0);
  expect(errores).toEqual([]);
});
