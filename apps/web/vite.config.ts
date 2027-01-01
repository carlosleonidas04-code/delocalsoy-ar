import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { montarLiveWs } from './dev/liveWsServer';
import { montarStaging } from './dev/stagingMiddleware';
import { CABECERAS_WEB, politicaContenido } from './politicaContenido';
import { presentacion } from './presentacion';
import { sinConexion } from './sinConexion';

export default defineConfig(({ mode }) => {
  // MONTAR-1 (#442): loadEnv lee el .env de la RAÍZ del monorepo (mismo contrato
  // que envDir "../../"). El OR con process.env mantiene válido el flujo shell
  // (set -a; source .env; set +a) de la guía del README.
  const env = loadEnv(mode, path.resolve(__dirname, '../..'), '');
  const realApi =
    env.VITE_REAL_API === '1' || process.env.VITE_REAL_API === '1';
  const apiTarget = (
    env.API_URL ||
    process.env.API_URL ||
    'http://127.0.0.1:3001'
  ).replace(/\/+$/, "");

  return {
    envDir: '../../',
    // WP-2.4 (Ola 2, D-AR-8): dos entradas — el producto (index.html, con
    // clave "index" para que el chunk de entrada se llame index-*.js, el
    // nombre que OP-R1 (épica #724) y el presupuesto de peso del WP-2.6
    // esperan) y el laboratorio aparte (lab.html). El chunk de entrada del
    // producto queda sin código de src/lab/ y #lab redirige a lab.html desde
    // App.tsx.
    build: {
      // WP-2.2: las pantallas diferidas van sin <link rel="modulepreload">.
      // El motor de Safari guarda un modulepreload fallido y lo reutiliza aun
      // después de recargar: «Reintentar» no recuperaba la pantalla
      // (auditoría del #1128). Los del HTML de entrada siguen como estaban.
      modulePreload: {
        resolveDependencies: (_archivo, dependencias, { hostType }) =>
          hostType === 'js' ? [] : dependencias,
      },
      // WP-2.8b (Ola 2, corrección 3 de la séptima ronda): las tipografías
      // (.woff/.woff2) nunca se incrustan en base64 dentro del CSS de la
      // primera carga — Vite llegó a meter 20 subconjuntos (cirílico y
      // vietnamita, que San Juan no usa) y el CSS pasó de 12,6 a 49,7 KB con
      // gzip (hallazgo 3 de la séptima ronda). false = siempre como archivo
      // aparte; undefined = umbral por defecto (4096 bytes) para lo demás.
      assetsInlineLimit(filePath) {
        if (/\.(woff|woff2)$/.test(filePath)) return false;
        return undefined;
      },
      rollupOptions: {
        input: {
          index: path.resolve(__dirname, 'index.html'),
          lab: path.resolve(__dirname, 'lab.html'),
        },
      },
    },
    plugins: [
      react(),
      politicaContenido(),
      presentacion(env.SITIO_WEB || process.env.SITIO_WEB),
      sinConexion(),
      {
        name: 'delocalsoy-api-horizon3',
        configureServer(server) {
          montarLiveWs(server);
          // MONTAR-1 (#442): con la API real declarada el staging NO se monta —
          // la UI habla SIEMPRE por /api/* y el proxy decide el destino (R15).
          if (!realApi) {
            montarStaging(server);
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@delocalsoy/contracts': path.resolve(__dirname, '../../packages/contracts/src/index.ts'),
      },
    },
    preview: { headers: CABECERAS_WEB },
    server: {
      // Riesgo #57 (ADR-028, ratificado en main): binding conservador por defecto.
      // 0.0.0.0 + allowedHosts solo si el entorno lo declara explícitamente
      // (AI Studio/Codespace: HOST=0.0.0.0 + ALLOWED_HOSTS=true en el .env del monorepo).
      host: process.env.HOST ?? 'localhost',
      port: 3000,
      // MONTAR-1 (#442): proxy hacia la API real — SOLO en modo explícito.
      proxy: realApi
        ? { '/api': { target: apiTarget, changeOrigin: false } }
        : undefined,
      allowedHosts:
        process.env.ALLOWED_HOSTS === 'true' || !!process.env.CODESPACE || process.env.HOST === '0.0.0.0'
          ? true
          : undefined,
    },
  };
});
