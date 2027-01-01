/** Entrar una sola vez alcanza para que después abra sin conexión, y no en blanco. */
import { expect, test } from '@playwright/test';
import { entrar } from './entorno';

test.use({ serviceWorkers: 'allow' });
test.skip(({ browserName }) => browserName !== 'chromium', 'Playwright maneja el service worker solo en Chromium');

// La primera visita muestra la bienvenida, y quien se va antes de terminarla la vuelve a encontrar.
for (const [quien, terminada, titulo] of [
  ['sin terminar la bienvenida', false, /Parte 1 de 3/],
  ['con la bienvenida terminada', true, /Elegí tu lugar/],
] as const) {
  test(`con una sola visita, ${quien}, sin conexión abre`, async ({ page, context }) => {
    if (terminada) await entrar(context, null);
    await page.goto('/');
    await expect(page.getByText(titulo).first()).toBeVisible();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
    await context.setOffline(true);
    expect(await page.evaluate(() => fetch('/api/health').then(() => 'contestó', () => 'sin conexión'))).toBe('sin conexión');
    await page.reload();
    await expect(page.getByText(titulo).first()).toBeVisible();
  });
}
