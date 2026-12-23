/** DELocalSoy.AR — «Qué ver en el mapa» (WP-2.5, ficha §8.1): las cuatro capas, con cuánto hay y de dónde sale. */
import { MAP_GEOMETRY_LAYER_GROUPS, type MapGeometryLayerKey } from '../../lib/capasMapa';
import { pieDeCapa, type ItemMapa } from '../../lib/datosLugar';
import { FormaCapa } from './FormaCapa';

export interface PropsQueVer {
  items: readonly ItemMapa[];
  visibles: readonly MapGeometryLayerKey[];
  onCambiar: (capa: MapGeometryLayerKey, visible: boolean) => void;
}

export function QueVer({ items, visibles, onCambiar }: PropsQueVer) {
  return (
    <section className="que-ver" aria-labelledby="que-ver-titulo">
      <h3 id="que-ver-titulo">Qué ver en el mapa</h3>
      <ul>
        {MAP_GEOMETRY_LAYER_GROUPS.map((capa) => {
          const suyos = items.filter((i) => i.capa === capa.key);
          const pie = suyos.length === 0 ? capa.vacia : pieDeCapa(suyos);
          return (
            <li key={capa.key}>
              <label>
                <input
                  type="checkbox"
                  checked={visibles.includes(capa.key)}
                  onChange={(e) => onCambiar(capa.key, e.target.checked)}
                  aria-describedby={`capa-${capa.key}`}
                />
                <FormaCapa forma={capa.key} />
                <span className="que-ver__nombre">{capa.label}</span>
                <span className="que-ver__cuantos">{suyos.length === 0 ? 'Sin dato' : suyos.length}</span>
              </label>
              <p id={`capa-${capa.key}`} className="mapa-nota">
                {pie}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
