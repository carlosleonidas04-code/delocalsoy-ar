import { logJson } from './logger.js';
import { ajustes, crearVigia, mirar, porNtfy } from './vigia.js';

// 7.6: el programa que avisa. Cómo se configura: docs/RUNBOOK.md, sección 6.
const puesto = ajustes(process.env);
if (Array.isArray(puesto)) {
  logJson('error', 'vigia_sin_configurar', { source: 'vigia', problemas: puesto });
  process.exitCode = 1;
} else {
  process.on('SIGTERM', () => process.exit(0));
  process.on('SIGINT', () => process.exit(0));
  const mandar = porNtfy(puesto.tema, puesto.clave);
  const vigia = crearVigia(async (aviso) => {
    const salio = await mandar(aviso);
    logJson(salio ? 'info' : 'error', salio ? 'aviso_mandado' : 'aviso_no_salio', { source: 'vigia', titulo: aviso.titulo });
    return salio;
  });
  logJson('info', 'vigia_arrancado', { source: 'vigia', cada_ms: puesto.cadaMs });
  for (;;) {
    const fallas = await mirar(puesto.api, puesto.web);
    if (fallas.length > 0) logJson('error', 'vigia_fallas', { source: 'vigia', fallas });
    await vigia(fallas);
    await new Promise((listo) => setTimeout(listo, puesto.cadaMs));
  }
}
