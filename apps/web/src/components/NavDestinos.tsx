/**
 * DELocalSoy.AR — Navegación de destinos (REF-R3 #636, épica REF #633)
 * IA de 5 destinos + 3 capas: barra inferior fija en móvil, barra horizontal
 * en escritorio (styles.css). Links REALES de hash (navegación nativa del
 * navegador, 0 JS de routing) con aria-current (patrón PROT-A1 R3: NO
 * role=tab, decisión REF-R1). Touch 44 px (patrón EV-122). Estilos SOLO con
 * tokens (el anillo de foco de 3 px de REF-R2 cubre los links).
 * Regla M0: App monta UNA instancia; este archivo NO toca App.tsx ni main.tsx.
 */
import { DESTINOS_IA } from '../lib/navegacionIA';
import type { DestinoIA } from '../lib/navegacionIA';

export interface PropsNavDestinos {
  destinoActivo: DestinoIA;
}

export function NavDestinos({ destinoActivo }: PropsNavDestinos) {
  return (
    <nav className="nav-destinos" aria-label="Destinos de la plataforma">
      <ul>
        {DESTINOS_IA.map((d) => (
          <li key={d.id}>
            <a
              href={d.hash === '' ? '#' : d.hash}
              aria-current={destinoActivo === d.id ? 'page' : undefined}
              title={d.descripcion}
            >
              {d.titulo}
            </a>
          </li>
        ))}
        {/* CARCASA-2 CA-R3 (#802, decisión DH 2026-12-06 1/4): «Transparencia»
            sale de la barra (6 destinos con «Portal») y pasa al pie de página;
            #lab sigue alcanzable por hash directo y desde el pie. */}
      </ul>
    </nav>
  );
}

export default NavDestinos;
