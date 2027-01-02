import { prisma, problemaDeDatabaseUrl, proyectarSenales } from '@delocalsoy/db';
import { problemaDeRedisUrl } from '@delocalsoy/redis';
import { consumeOnce, ensureGroup } from './consume.js';
import { consumeKpisOnce, ensureKpiGroup } from './kpi.js';
import { consumeRagOnce, ensureRagGroup } from './rag.js';
import { reconcileOnce, ensureReconcileBootstrap } from './reconcile.js';
import { consumeSenalesOnce, ensureSenalesGroup } from './senales.js';
import { mandarCorreos } from './correos.js';
import { borrarFotos, compararFotos } from './fotos.js';
import { recordarFrenos } from './frenos.js';
import { crearLatido } from './latido.js';
import { limpiarVencidos } from './limpieza.js';
import { logJson } from './logger.js';

/**
 * Loop del worker — CORE-004 R4b (ADR-032, #87) + VIG-003 (NVIG-R3 #182,
 * épica #167) + VIG-006 (NVIG-R8 #188) + WP-3.3: CUATRO proyecciones por consumer
 * group sobre el MISMO stream 'events:raw' — R4b (event_projections),
 * vig003-kpi (kpi_snapshots), vig006-rag-index (rag_index) y ola3-senales
 * (senales).
 * Consume en pasadas periódicas. Ante un error real
 * de proyección NO ackea (la entrada queda pending y XAUTOCLAIM la recupera
 * en la próxima pasada); ante Redis caído reintenta tras el intervalo — el
 * transporte es fail-open en la API y tolerante a fallos aquí.
 *
 * Variables (nombres, nunca valores): WORKER_INTERVAL_MS (default 5000),
 * WORKER_STOP_AFTER_PASSES (0 = infinito; > 0 = N pasadas y salir),
 * RECONCILE_INTERVAL_MS (default 60000) y RECONCILE_WINDOW_MS (default
 * 86400000) — reconciliador de transporte AUD-08 (#103).
 */

const INTERVAL_MS = Number(process.env.WORKER_INTERVAL_MS ?? 5000);
const STOP_AFTER_PASSES = Number(process.env.WORKER_STOP_AFTER_PASSES ?? 0);

// AUD-08 (#103, D3): cadencia de la pasada periódica del reconciliador y
// ventana deslizante — la pasada de arranque es completa (ventana null).
const RECONCILE_INTERVAL_MS = Number(process.env.RECONCILE_INTERVAL_MS ?? 60000);
const RECONCILE_WINDOW_MS = Number(process.env.RECONCILE_WINDOW_MS ?? 86400000);

// Borrado de datos vencidos: al arrancar y cada hora (5.7 y 5.19, D-MA-23).
const LIMPIEZA_INTERVAL_MS = 3_600_000;

// 5.13: a la hora elegida, el freno de un lugar se vuelve a mirar.
const FRENOS_INTERVAL_MS = 60_000;

// 7.1: lo que tarda en terminar la pasada en curso. Docker corta a los 10 segundos.
const LIMITE_APAGADO_MS = 8_000;

// 5.9: una foto sacada se borra dentro de la hora; una vez por semana se compara el depósito con la base.
const FOTOS_INTERVAL_MS = 600_000;
const COMPARAR_FOTOS_INTERVAL_MS = 7 * 86_400_000;

// 7.6: qué tareas vienen fallando, para que alguien se entere.
const latido = crearLatido();

let running = true;
let despertar = (): void => {};
const esperar = (ms: number): Promise<void> =>
  new Promise((listo) => {
    const reloj = setTimeout(listo, ms);
    despertar = () => { clearTimeout(reloj); listo(); };
  });

function apagar(senal: string): void {
  if (!running) return;
  running = false;
  logJson('info', 'worker_apagando', { senal });
  // Lo que quede a medias no se dio por hecho: lo retoma el próximo arranque.
  setTimeout(() => {
    logJson('error', 'worker_apagado_forzado', { limite_ms: LIMITE_APAGADO_MS });
    process.exit(1);
  }, LIMITE_APAGADO_MS).unref();
  despertar();
}
process.on('SIGINT', apagar);
process.on('SIGTERM', apagar);

// WP-3.3: compara las señales con los reportes y sus sellos, y corrige lo que falte.
async function repararSenales(pass: string | number): Promise<void> {
  try {
    const { escritas, borradas } = await proyectarSenales();
    latido.anotar('comparar_senales', true);
    if (escritas > 0 || borradas > 0) logJson('info', 'senales_reparadas', { pass, escritas, borradas });
  } catch (err) {
    latido.anotar('comparar_senales', false);
    logJson('error', 'senales_fallo', { pass, error: err instanceof Error ? err.message : String(err) });
  }
}

async function main(): Promise<void> {
  await ensureGroup();
  await ensureKpiGroup();
  await ensureRagGroup();
  await ensureSenalesGroup();
  logJson('info', 'worker_arrancado', {
    interval_ms: INTERVAL_MS,
    stop_after_passes: STOP_AFTER_PASSES,
    groups: ['core004-worker', 'vig003-kpi', 'vig006-rag-index', 'ola3-senales'],
  });

  // AUD-08 (D2/D3, #103): orden de arranque del reconciliador — bootstrap
  // de despliegue (SETID 0 UNA VEZ, checkpoint sellado) → pasada completa
  // (ventana null) → loop con pasada cada RECONCILE_INTERVAL_MS.
  try {
    const bootstrap = await ensureReconcileBootstrap();
    if (bootstrap) {
      logJson('info', 'reconciliador_bootstrap', { aplicado: true });
    }
  } catch (err) {
      logJson('error', 'reconciliador_bootstrap', { aplicado: false, error: err instanceof Error ? err.message : String(err) });
  }
  let lastReconcileAt = Date.now();
  try {
    const arranque = await reconcileOnce(null);
    if (arranque.republished > 0 || arranque.errors > 0) {
      logJson('info', 'reconciliada', { pass: 'arranque', ...arranque });
    }
  } catch (err) {
      logJson('error', 'reconciliada_fallo', { pass: 'arranque', error: err instanceof Error ? err.message : String(err) });
  }
  await repararSenales('arranque');
  let lastLimpiezaAt = -Infinity;
  let lastFrenosAt = -Infinity;
  let lastFotosAt = -Infinity;
  let lastCompararFotosAt = -Infinity;
  let passes = 0;
  while (running) {
    try {
      const result = await consumeOnce();
      latido.anotar('eventos', true);
      passes += 1;
      const total = result.processed + result.repeated + result.discarded;
      if (total > 0 || result.errors > 0) {
        logJson('info', 'pasada', { pass: passes, group: 'core004-worker', ...result });
      }
    } catch (err) {
        latido.anotar('eventos', false);
        logJson('error', 'pasada_fallo', { pass: passes + 1, group: 'core004-worker', error: err instanceof Error ? err.message : String(err) });
    }
    try {
      const kpis = await consumeKpisOnce();
      latido.anotar('cifras', true);
      const kpiTotal = kpis.processed + kpis.discarded;
      if (kpiTotal > 0 || kpis.errors > 0) {
        logJson('info', 'pasada', { pass: passes, group: 'vig003-kpi', ...kpis });
      }
    } catch (err) {
        latido.anotar('cifras', false);
        logJson('error', 'pasada_fallo', { pass: passes + 1, group: 'vig003-kpi', error: err instanceof Error ? err.message : String(err) });
    }
    try {
      const rag = await consumeRagOnce();
      latido.anotar('buscador', true);
      const ragTotal = rag.processed + rag.discarded;
      if (ragTotal > 0 || rag.errors > 0) {
        logJson('info', 'pasada', { pass: passes, group: 'vig006-rag-index', ...rag });
      }
    } catch (err) {
        latido.anotar('buscador', false);
        logJson('error', 'pasada_fallo', { pass: passes + 1, group: 'vig006-rag-index', error: err instanceof Error ? err.message : String(err) });
    }
    try {
      const senales = await consumeSenalesOnce();
      latido.anotar('senales', true);
      if (senales.processed > 0) logJson('info', 'pasada', { pass: passes, group: 'ola3-senales', ...senales });
    } catch (err) {
        latido.anotar('senales', false);
        logJson('error', 'pasada_fallo', { pass: passes + 1, group: 'ola3-senales', error: err instanceof Error ? err.message : String(err) });
    }
    // 8.2: en cada pasada, que alguien está esperando el enlace.
    try {
      const correos = await mandarCorreos();
      latido.anotar('correos', correos.pendientes === 0);
      if (correos.mandados + correos.descartados + correos.pendientes > 0) logJson(correos.pendientes > 0 ? 'error' : 'info', 'correos', { ...correos });
    } catch (err) {
      latido.anotar('correos', false);
      logJson('error', 'correos_fallo', { error: err instanceof Error ? err.name : 'error' });
    }
    if (Date.now() - lastReconcileAt >= RECONCILE_INTERVAL_MS) {
      lastReconcileAt = Date.now();
      try {
        const reconciliado = await reconcileOnce(RECONCILE_WINDOW_MS);
        latido.anotar('reenvio', reconciliado.errors === 0);
        if (reconciliado.republished > 0 || reconciliado.errors > 0) {
          logJson('info', 'reconciliada', { pass: passes, ...reconciliado });
        }
      } catch (err) {
        latido.anotar('reenvio', false);
        logJson('error', 'reconciliada_fallo', { pass: passes, error: err instanceof Error ? err.message : String(err) });
      }
      await repararSenales(passes);
    }
    if (Date.now() - lastFrenosAt >= FRENOS_INTERVAL_MS) {
      lastFrenosAt = Date.now();
      try {
        const frenos = await recordarFrenos();
        latido.anotar('frenos', true);
        if (frenos > 0) logJson('info', 'frenos_por_mirar', { frenos });
      } catch (err) {
        latido.anotar('frenos', false);
        logJson('error', 'frenos_por_mirar_fallo', { error: err instanceof Error ? err.name : 'error' });
      }
    }
    if (Date.now() - lastFotosAt >= FOTOS_INTERVAL_MS) {
      lastFotosAt = Date.now();
      try {
        const fotos = await borrarFotos();
        latido.anotar('fotos', fotos.pendientes === 0);
        if (fotos.borradas > 0 || fotos.pendientes > 0) logJson(fotos.pendientes > 0 ? 'error' : 'info', 'fotos_borradas', { ...fotos });
      } catch (err) {
        latido.anotar('fotos', false);
        logJson('error', 'fotos_borradas_fallo', { error: err instanceof Error ? err.name : 'error' });
      }
    }
    if (Date.now() - lastCompararFotosAt >= COMPARAR_FOTOS_INTERVAL_MS) {
      lastCompararFotosAt = Date.now();
      try {
        const diferencia = await compararFotos();
        if (diferencia !== null) logJson(diferencia.sobran + diferencia.faltan > 0 ? 'error' : 'info', 'fotos_comparadas', { ...diferencia });
      } catch (err) {
        logJson('error', 'fotos_comparadas_fallo', { error: err instanceof Error ? err.name : 'error' });
      }
    }
    if (Date.now() - lastLimpiezaAt >= LIMPIEZA_INTERVAL_MS) {
      lastLimpiezaAt = Date.now();
      try {
        logJson('info', 'limpieza', { ...(await limpiarVencidos()) });
        latido.anotar('limpieza', true);
      } catch (err) {
        latido.anotar('limpieza', false);
        logJson('error', 'limpieza_fallo', { error: err instanceof Error ? err.name : 'error' });
      }
    }
    try {
      await latido.latir();
    } catch (err) {
      logJson('error', 'latido_fallo', { error: err instanceof Error ? err.message : String(err) });
    }
    if (STOP_AFTER_PASSES > 0 && passes >= STOP_AFTER_PASSES) break;
    if (running) await esperar(INTERVAL_MS);
  }
  logJson('info', 'worker_detenido', { passes });
  try {
    await prisma.$disconnect();
  } catch {
    // ya desconectado
  }
}

const problemas = process.env.NODE_ENV === 'production' ? [problemaDeDatabaseUrl(), problemaDeRedisUrl()].filter((p) => p !== null) : [];
if (problemas.length > 0) {
  logJson('error', 'worker_sin_configurar', { problemas });
  process.exitCode = 1;
} else {
  void main();
}
