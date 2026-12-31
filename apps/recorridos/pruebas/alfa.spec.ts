/**
 * Las tres tareas de la alfa (docs/operativa/OP-R3-protocolo-alfa.md), por el camino
 * que hace alguien que llega por primera vez: toca «Reportar», crea la cuenta en el
 * momento, dice dónde vive y mira en qué estado quedó.
 */
import { expect, test } from '@playwright/test';
import { erroresDe, sinInternet } from './entorno';

const PERSONAS = [
  { quien: 'P1, de Iglesia', lugar: 'achango', punto: { latitude: -30.2196, longitude: -69.2437 }, problema: 'Camino rural dañado', texto: 'El camino a la escuela está roto', tocaElMapa: false },
  { quien: 'P2, de Caucete', lugar: 'barrio las moritas', punto: { latitude: -31.6519, longitude: -68.2811 }, problema: 'Calle urbana deteriorada (baches, fisuras)', texto: 'Un bache grande frente a la plaza', tocaElMapa: true },
  { quien: 'P3, de Capital', lugar: 'capital', punto: { latitude: -31.5375, longitude: -68.5364 }, problema: 'Otro problema', texto: 'Un cartel caído tapa la vereda', tocaElMapa: false },
];

for (const p of PERSONAS) {
  test(`${p.quien}: reporta, crea su cuenta y ve el estado`, async ({ page, context, browserName }) => {
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation(p.punto);
    await sinInternet(context);
    const errores = erroresDe(page);

    await page.goto('/');
    await page.getByRole('link', { name: 'Reportar' }).first().click();

    // Qué pasó.
    await page.getByLabel('¿En qué departamento está el problema?').click();
    await page.locator('dialog input[type=search]').fill(p.lugar);
    await page.locator('.selector-lugar__fila').first().click();
    await page.getByRole('button', { name: p.problema, exact: true }).click();
    await page.locator('#reportar-descripcion').fill(p.texto);
    await page.getByRole('button', { name: /Continuar al paso 2/ }).click();

    // Dónde.
    await expect(page.locator('.marco-mapa__cargando')).toHaveCount(0);
    if (p.tocaElMapa) await page.locator('.marco-mapa__lienzo').tap({ position: { x: 150, y: 120 } });
    else await page.getByRole('button', { name: 'usar mi ubicación' }).click();
    await page.getByRole('button', { name: /Continuar al paso 3/ }).click();

    // Revisar, y crear la cuenta sin perder lo escrito.
    await expect(page.locator('.reportar-destino__resumen')).toContainText(p.texto);
    await page.getByRole('button', { name: /Crear cuenta y enviar/ }).click();
    await page.locator('#crear-cuenta-correo').fill(`alfa.${browserName}.${p.lugar.replace(/ /g, '-')}.${Date.now()}@example.org`);
    await page.locator('#crear-cuenta-clave').fill('Prueba-alfa-2026');
    await page.locator('#crear-cuenta-consentimiento').check();
    await page.locator('.crear-cuenta-vecino button[type=submit]').click();
    await page.locator('#crear-cuenta-subnodo').selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Terminar' }).click();

    // En qué quedó.
    await expect(page.getByText('tu reporte ya quedó recibido')).toBeVisible();
    await page.getByRole('button', { name: 'Mis reportes' }).click();
    await expect(page.locator('.mis-reportes__tarjeta').first()).toContainText(/recibido/i);
    expect(errores).toEqual([]);
  });
}
