/**
 * DELocalSoy.AR — Cabecera de producto (OP-R1, épica #724; carcasa #945).
 *
 * Lenguaje de vecino: marca (→ #inicio) + una sola acción primaria
 * «Reportar» (→ #reportar). Reportar no es un destino de la barra.
 * Sin jerga y sin acciones de laboratorio. La barra de 5 destinos es
 * NavDestinos.
 *
 * WCAG 2.2 AA: CTA con target táctil de 44 px (tokens REF-R2).
 */
import { DelocalSoyBrandLockup } from '../lib/DelocalSoyBrand';
import { ACCION_PRIMARIA } from '../lib/navegacionIA';
import type { DestinoIA } from '../lib/navegacionIA';
import { CTA_REPORTAR } from '../lib/productoTexto';

export function TopBarHeader({ destinoActivo }: { destinoActivo?: DestinoIA }) {
  return (
    <header className="top-bar">
      <a href="#inicio" className="brand-wordmark" aria-label="DELocalSoy.AR — Ir a Inicio">
        <DelocalSoyBrandLockup variant="compact-header" />
      </a>

      <div className="top-actions">
        <a
          href={ACCION_PRIMARIA.hash}
          className="btn-confirm whitespace-nowrap top-cta"
          aria-current={destinoActivo === 'reportar' ? 'page' : undefined}
        >
          {CTA_REPORTAR}
        </a>
      </div>
    </header>
  );
}
