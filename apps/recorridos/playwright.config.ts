/**
 * Recorridos automáticos (WP-7.7): la plataforma entera, como la ve una persona en
 * su celular. API, base y web de verdad; la web compilada y con sus encabezados.
 *
 * La base tiene que estar migrada y con las semillas. Cómo correrlo: LEEME.md.
 */
import { defineConfig, devices } from '@playwright/test';
import { API, BUZON, JWT_SECRET, SITIO, WEB } from './pruebas/entorno';

const enCI = process.env.CI !== undefined;
const celular = { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } };
const iphone = { ...devices['iPhone 14'], viewport: { width: 390, height: 664 } };
const raiz = '../..';
const FOTOS = { FOTOS_ENDPOINT: 'http://127.0.0.1:3302', FOTOS_DEPOSITO: 'recorridos', FOTOS_CLAVE: 'recorridos', FOTOS_SECRETO: 'recorridos' };
const CORREO = {
  CORREO_SERVIDOR: '127.0.0.1',
  CORREO_PUERTO: '3303',
  CORREO_USUARIO: 'recorridos',
  CORREO_CLAVE: 'recorridos',
  CORREO_REMITENTE: 'recorridos@example.org',
  SITIO_WEB: SITIO,
  NODE_EXTRA_CA_CERTS: `${BUZON}/certificado.pem`,
};

export default defineConfig({
  testDir: './pruebas',
  outputDir: './salida',
  globalSetup: './pruebas/preparar.ts',
  fullyParallel: true,
  workers: enCI ? 2 : undefined,
  forbidOnly: enCI,
  // Sin reintentos: si una falla a veces, hay que saberlo.
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: enCI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: WEB,
    locale: 'es-AR',
    timezoneId: 'America/Argentina/San_Juan',
    actionTimeout: 10_000,
    screenshot: 'only-on-failure',
    // El service worker guarda respuestas y pasa por al lado de lo que cada prueba intercepta.
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'claro', use: { ...celular, colorScheme: 'light' } },
    { name: 'oscuro', use: { ...celular, colorScheme: 'dark' }, testMatch: /accesibilidad/ },
    // El motor de Safari. En la máquina de cada uno puede no estar instalado.
    ...(process.env.CON_SAFARI === '1' ? [{ name: 'safari', use: { ...iphone, colorScheme: 'light' as const } }] : []),
  ],
  webServer: [
    { command: 'node pruebas/deposito.mjs 3302', wait: { stdout: /deposito_listo/ } },
    { command: `node pruebas/correo.mjs ${CORREO.CORREO_PUERTO} ${BUZON}`, wait: { stdout: /correo_listo/ } },
    {
      // Como en producción (7.1): compilados y con las claves comprobadas.
      command: 'pnpm --filter "@delocalsoy/api..." --filter "@delocalsoy/worker..." build && pnpm --filter @delocalsoy/api start',
      cwd: raiz,
      url: `${API}/api/health`,
      timeout: 180_000,
      env: { PORT: new URL(API).port, JWT_SECRET, SEGUNDO_PASO_KEY: 'recorridos-segundo-paso-32-letras-o-mas', TITULARES_KEY: 'recorridos-titulares-32-letras-o-mas-ok', ...FOTOS, ...CORREO },
      reuseExistingServer: false,
    },
    {
      command: 'pnpm --filter @delocalsoy/worker start',
      cwd: raiz,
      env: { ...FOTOS, ...CORREO },
      wait: { stdout: /worker_arrancado/ },
    },
    {
      command: `pnpm --filter @delocalsoy/web exec vite build && pnpm --filter @delocalsoy/web exec vite preview --host 127.0.0.1 --port ${new URL(WEB).port} --strictPort`,
      cwd: raiz,
      url: WEB,
      env: { VITE_REAL_API: '1', API_URL: API },
      timeout: 180_000,
      reuseExistingServer: false,
    },
  ],
});
