/**
 * DELocalSoy.AR — Apariencia (CARCASA-2 CA-R1, épica #799).
 *
 * Bloque «Apariencia · Tema de la plataforma» de Mi cuenta (WP-2.9): el selector
 * de tema re-domiciliado desde la franja de ingeniería (decisión DH
 * 2026-12-06, ratificación 2/4). Presentación pura: el estado `themeMode`
 * vive en App y se acopla por props junto con su setter.
 *
 * Reglas: opciones de 44 px (patrón EV-122), rótulos de lib/tema.ts en
 * lenguaje de vecino (el valor crudo no se muestra), solo tokens REF-R2
 * (R15: sin hex crudos), cambio anunciado en región de status.
 */
import { OPCIONES_TEMA, type TemaMode } from '../lib/tema';

export interface PropsAparienciaPanel {
  temaActivo: TemaMode;
  onElegirTema: (tema: TemaMode) => void;
}

export function AparienciaPanel({ temaActivo, onElegirTema }: PropsAparienciaPanel) {
  return (
    <section className="apariencia-panel" aria-labelledby="apariencia-panel-titulo">
      <h2 id="apariencia-panel-titulo" className="apariencia-panel__titulo">
        Apariencia
      </h2>
      <p className="apariencia-panel__ayuda">Tema de la plataforma</p>
      <div
        className="apariencia-panel__opciones"
        role="radiogroup"
        aria-label="Tema de la plataforma"
      >
        {OPCIONES_TEMA.map((opcion) => (
          <button
            key={opcion.valor}
            type="button"
            role="radio"
            aria-checked={temaActivo === opcion.valor}
            className={
              temaActivo === opcion.valor
                ? 'apariencia-panel__opcion apariencia-panel__opcion--activa'
                : 'apariencia-panel__opcion'
            }
            onClick={() => onElegirTema(opcion.valor)}
          >
            {opcion.titulo}
            <span className="apariencia-panel__opcion-descripcion">{opcion.descripcion}</span>
          </button>
        ))}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        Tema activo: {OPCIONES_TEMA.find((o) => o.valor === temaActivo)?.titulo ?? temaActivo}
      </p>
    </section>
  );
}

export default AparienciaPanel;
