/**
 * DELocalSoy.AR — Cabecera de producto (OP-R1, épica #724).
 *
 * Lenguaje de vecino: marca (→ #inicio) + una sola acción primaria
 * «Reportar» (→ #reportar). Sin jerga, sin acciones de laboratorio
 * («Sincronizar» vive solo bajo #lab) y sin links a anclas que no existen
 * en el destino activo. La navegación real de 5 destinos es NavDestinos,
 * justo debajo de esta cabecera (REF-R3).
 *
 * WCAG 2.2 AA: CTA con target táctil de 44 px (tokens REF-R2).
 */
import { DelocalSoyNetworkLogoSvg, DelocalSoyWordmark } from '../lib/DelocalSoyBrand';
import { CTA_REPORTAR } from '../lib/productoTexto';

export function TopBarHeader() {
  return (
    <header className="top-bar">
      <a href="#inicio" className="brand-wordmark">
        <DelocalSoyNetworkLogoSvg size={28} />
        <DelocalSoyWordmark fontSize="1.22rem" />
      </a>

      <div className="top-actions">
        <a href="#reportar" className="btn-confirm whitespace-nowrap top-cta">
          {CTA_REPORTAR}
        </a>
      </div>
    </header>
  );
}
