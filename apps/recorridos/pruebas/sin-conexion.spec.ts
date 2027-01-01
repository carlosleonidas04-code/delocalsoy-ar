/** Entrar una sola vez alcanza para que después abra sin conexión, y no en blanco. */
import { expect, test } from '@playwright/test';
import { entrar } from './entorno';

test.use({ serviceWorkers: 'allow' });

test('con una sola visita, sin conexión abre y no queda en blanco', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright maneja el service worker solo en Chromium');
  await entrar(context, null);
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await context.setOffline(true);
  expect(await page.evaluate(() => fetch('/api/health').then(() => 'contestó', () => 'sin conexión'))).toBe('sin conexión');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Elegí tu lugar' })).toBeVisible();
});
