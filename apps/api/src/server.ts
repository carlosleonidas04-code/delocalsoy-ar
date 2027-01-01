import { prisma as prismaCompartido } from '@delocalsoy/db';
import { createApp } from './app.js';
import { problemasDeArranque } from './arranque.js';
import prisma from './lib/prisma.js';
import { logJson } from './logger.js';

// Riesgo #57 (ADR-028): binding conservador por defecto. HOST desde env —
// 0.0.0.0 SOLO explícito (p.ej. Codespace/sandbox: HOST=0.0.0.0). Sin HOST,
// el servidor no escucha en interfaces externas (criterio del issue).
const HOST = process.env.HOST ?? '127.0.0.1';
const PORT = Number(process.env.PORT ?? 3000);

// 7.1: lo que tarda en terminar los pedidos en curso. Docker corta a los 10 segundos.
const LIMITE_APAGADO_MS = 8_000;

function arrancar(): void {
  const server = createApp().listen(PORT, HOST, () => {
    logJson('info', 'api_escuchando', { host: HOST, port: PORT });
  });

  let apagando = false;
  const apagar = async (senal: string): Promise<void> => {
    if (apagando) return;
    apagando = true;
    logJson('info', 'api_apagando', { senal });
    setTimeout(() => {
      logJson('error', 'api_apagado_forzado', { limite_ms: LIMITE_APAGADO_MS });
      process.exit(1);
    }, LIMITE_APAGADO_MS).unref();
    // No entran pedidos nuevos y terminan los que están; después se suelta la base.
    // Una conexión que ya contestó queda abierta varios segundos: se cierra acá.
    const ociosas = setInterval(() => server.closeIdleConnections(), 100);
    await new Promise((listo) => server.close(listo));
    clearInterval(ociosas);
    await Promise.allSettled([prisma.$disconnect(), prismaCompartido.$disconnect()]);
    logJson('info', 'api_detenida');
  };
  process.on('SIGTERM', (senal) => void apagar(senal));
  process.on('SIGINT', (senal) => void apagar(senal));
}

const problemas = process.env.NODE_ENV === 'production' ? problemasDeArranque() : [];
if (problemas.length > 0) {
  logJson('error', 'api_sin_configurar', { problemas });
  process.exitCode = 1;
} else {
  if (process.env.NODE_ENV === 'production' && process.env.TRUST_PROXY === undefined) {
    logJson('warn', 'api_sin_trust_proxy', { detalle: 'sin TRUST_PROXY, detrás de un proxy no hay límites por IP; sin proxy, poner 0' });
  }
  arrancar();
}
