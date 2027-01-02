/** 8.4: alguien borra su cuenta y pide que revisen lo que escribió; quien modera saca el dato. */
import { prisma } from '@delocalsoy/db';
import { expect, test } from '@playwright/test';
import { seLee, titulo } from './buzon';
import { API, COMERCIO, entrar, sinInternet } from './entorno';

const CLAVE = 'La-de-siempre-2027';

test('borra su cuenta con la casilla, y una persona saca su nombre del texto', async ({ browser, browserName }) => {
  test.setTimeout(90_000);
  const marca = `${browserName}-${Date.now()}`;
  const email = `textos.${marca}@example.org`;
  const publicar = (ruta: string, cuerpo: object) => fetch(API + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  await publicar('/api/auth/register', { email, password: CLAVE, display_name: 'Ana' });
  const { token } = ((await (await publicar('/api/auth/login', { email, password: CLAVE })).json()) as { data: { token: string } }).data;
  const aviso = await fetch(`${API}/api/avisos-de-contenido`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ objeto_tipo: 'comercio', objeto_id: COMERCIO, que_tiene: 'falso', detalle: `Ahí vive Ana Quiroga ${marca}` }),
  });
  expect(aviso.status).toBe(201);

  const suyo = await browser.newContext();
  await sinInternet(suyo);
  await suyo.addInitScript((t) => {
    localStorage.setItem('delocalsoy.bienvenida-vista', 'si');
    if (sessionStorage.getItem('puesto') === null) localStorage.setItem('delocalsoy.sesion.token', t);
    sessionStorage.setItem('puesto', 'si');
  }, token);
  const pagina = await suyo.newPage();
  await pagina.goto('/#/mi/borrar');
  await pagina.getByLabel(/Pido que una persona lo revise/).check();
  await pagina.getByLabel('Tu contraseña', { exact: true }).fill(CLAVE);
  await pagina.getByLabel('Entiendo que no se puede deshacer.').check();
  await seLee(pagina);
  await pagina.getByRole('button', { name: 'Borrar mi cuenta para siempre' }).click();
  await expect(pagina.getByText(/Una persona revisora va a mirar tus textos/)).toBeVisible();
  await seLee(pagina);
  await suyo.close();

  const { id: fila } = await prisma.avisos_de_contenido.findFirstOrThrow({ where: { detalle: { contains: marca } } });
  // El otro navegador corre a la vez: se deja solo este primero en la lista.
  await prisma.textos_a_revisar.updateMany({ where: { fila_id: fila }, data: { vence_el: browserName === 'webkit' ? '2026-12-29' : '2026-12-30' } });
  const deQuienModera = await browser.newContext();
  await sinInternet(deQuienModera);
  await entrar(deQuienModera, 'moderador');
  const modera = await deQuienModera.newPage();
  await modera.goto('/#/gestion');
  await modera.getByRole('link', { name: 'Textos para revisar' }).click();
  const dia = browserName === 'webkit' ? '29 de diciembre' : '30 de diciembre';
  await seLee(modera);
  await modera.getByRole('button').filter({ hasText: dia }).first().click();
  await expect(titulo(modera, 'Un aviso de que algo estaba mal')).toBeFocused();
  await modera.getByLabel('Sacar una parte').check();
  await modera.getByLabel('Qué hay que sacar').fill('Beto');
  await modera.getByRole('button', { name: 'Guardar' }).click();
  await expect(modera.getByRole('alert')).toContainText('«Beto» no está escrito así');
  await modera.getByLabel('Qué hay que sacar').fill('ana quiroga');
  await expect(modera.getByText(`Ahí vive [dato sacado] ${marca}`)).toBeVisible();
  await seLee(modera);
  await modera.getByRole('button', { name: 'Guardar' }).click();
  await expect(titulo(modera, 'Listo')).toBeFocused();
  await modera.getByRole('button', { name: 'Ver lo que sigue' }).click();
  await expect(titulo(modera, 'Esperan una revisión')).toBeFocused();
  await deQuienModera.close();

  expect((await prisma.avisos_de_contenido.findUniqueOrThrow({ where: { id: fila } })).detalle).toBe(`Ahí vive [dato sacado] ${marca}`);
  expect(await prisma.textos_a_revisar.count({ where: { fila_id: fila } })).toBe(0);
});
