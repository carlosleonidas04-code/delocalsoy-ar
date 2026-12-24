/**
 * DELocalSoy.AR — Banner obligatorio Paso 6 cuando opera la fuente sintética
 * (VITE_MOCK_API=1 o modo synthetic) — FE-DEUDA-02 #293 (corte 3 de
 * desmonolitización de App.tsx).
 *
 * Extraída 1:1 de App.tsx (refactor puro): mismo rol="alert", mismo
 * data-testid="synthetic-mode-warning-banner" y mismo texto de advertencia
 * (SYNTHETIC_MODE_WARNING_TEXT). El estado compartido vive en App; la
 * visibilidad (runtimeMode === 'synthetic' || useSyntheticInDemo) queda en App.
 *
 * WP-0.6·6 (ficha §3.4 del destrabe de pantallas, ratificada por la DH
 * 20-dic-2026): el aviso se dice en palabras (texto nuevo EXACTO de la
 * ficha, desde la fuente única de lib/dataSource.ts) y la línea técnica
 * (DataSource, mode, VITE_MOCK_API) pasa a atributos data-: queda para
 * quien audita en el DOM, no a la vista. Se conservan role="alert" y
 * data-testid para no romper pruebas.
 */
import { SYNTHETIC_MODE_WARNING_TEXT } from '../lib/dataSource';

export interface SyntheticModeWarningBannerProps {
  activeDataSourceName: string;
}

export function SyntheticModeWarningBanner({
  activeDataSourceName,
}: SyntheticModeWarningBannerProps) {
  return (
    <div
      role="alert"
      data-testid="synthetic-mode-warning-banner"
      data-datasource={activeDataSourceName}
      data-mode="synthetic"
      data-vite-mock-api="1"
      className="bg-amber-950/90 border-b border-amber-500/60 px-4 py-2.5 text-amber-100 text-xs flex flex-wrap items-center justify-between gap-2"
    >
      <span className="font-semibold">
        ⚠️ {SYNTHETIC_MODE_WARNING_TEXT}
      </span>
    </div>
  );
}
