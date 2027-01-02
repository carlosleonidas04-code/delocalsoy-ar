/** El aviso de que algo falla (7.6), con la API y el worker compilados: el worker late y la API lo ve. */
import { expect, test } from '@playwright/test';
import { API } from './entorno';

test('con todo andando, la vigilancia no dice que falte la base, Redis ni el procesador', async ({ request }) => {
  // Las demás pruebas corren a la vez y comparten la plataforma: se miran solo las tres piezas.
  await expect
    .poll(async () => {
      const { fallas } = (await (await request.get(`${API}/api/health/vigilancia`)).json()) as { fallas: string[] };
      return fallas.filter((falla) => ['base', 'redis', 'procesador'].includes(falla));
    }, { timeout: 30_000 })
    .toEqual([]);
});
