
import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    // Mismos mapeos que apps/api/tsconfig.json (paths): la suite resuelve
    // los paquetes del workspace por su fuente TS, sin build previo.
    alias: {
      '@delocalsoy/db': r('../../packages/db/src/index.ts'),
      '@delocalsoy/correo': r('../../packages/correo/src/index.ts'),
      '@delocalsoy/fotos': r('../../packages/fotos/src/index.ts'),
      '@delocalsoy/redis': r('../../packages/redis/src/index.ts'),
      '@delocalsoy/contracts': r('../../packages/contracts/src/index.ts'),
    },
  },
  test: {
    // docs/api/openapi.json se arma con sus partes y no está en el repositorio.
    globalSetup: r('../../scripts/armar-openapi.mjs'),
    // Aislamiento por archivo: cada suite setea su propio DATABASE_URL
    // ANTES de importar la app (registro de módulos separado por archivo).
    isolate: true,
    // PR A #949: corrida SERIAL — determinismo antes que velocidad.
    // Con paralelismo, las suites E2E comparten la MISMA Postgres del job y
    // se contaminan entre sí (duplicados activos_hash_key, eventos
    // voluntariado.abc_aceptado de otras convocatorias mezclados, conteos de
    // sellos que varían por corrida — auto-reports de #1008, 13/12). En serie,
    // cada suite parte del mismo estado y un fallo es reproducible.
    fileParallelism: false,
  },
});
