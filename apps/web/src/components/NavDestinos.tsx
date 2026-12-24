/**
 * DELocalSoy.AR — Navegación de destinos (REF-R3 #636 + carcasa #945)
 * Barra de 5 destinos equivalentes. Reportar NO está: es la acción
 * primaria de TopBarHeader. Links REALES de hash (0 JS de routing) con
 * aria-current (NO role=tab, decisión REF-R1). Touch 44 px. Estilos SOLO
 * con tokens. Regla M0: App monta UNA instancia.
 */
import { DESTINOS_IA, destinoEnBarra } from '../lib/navegacionIA';
import type { DestinoIA } from '../lib/navegacionIA';

export interface PropsNavDestinos {
  destinoActivo: DestinoIA;
}

export function NavDestinos({ destinoActivo }: PropsNavDestinos) {
  const marcado = destinoEnBarra(destinoActivo);
  return (
    <nav className="nav-destinos" aria-label="Destinos de la plataforma">
      <ul>
        {DESTINOS_IA.map((d) => (
          <li key={d.id}>
            <a
              href={d.hash === '' ? '#' : d.hash}
              aria-current={marcado === d.id ? 'page' : undefined}
              title={d.descripcion}
            >
              {d.titulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default NavDestinos;
