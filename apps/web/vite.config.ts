import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { montarLiveWs } from './dev/liveWsServer';
import { montarStaging } from './dev/stagingMiddleware';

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
      rollupOptions: {
        input: {
          index: path.resolve(__dirname, 'index.html'),
          lab: path.resolve(__dirname, 'lab.html'),
        },
      },
    },
    plugins: [
      react(),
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
        '@delocalsoy/domain': path.resolve(__dirname, '../../packages/domain/src/index.ts'),
        '@delocalsoy/events': path.resolve(__dirname, '../../packages/events/src/index.ts'),
      },
    },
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
