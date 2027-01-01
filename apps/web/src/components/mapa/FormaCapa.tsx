/** La marca de cada capa: cambia la forma además del color (WCAG 1.4.1). La usan el mapa y «Qué ver». */
import type { MapGeometryLayerKey } from '../../lib/capasMapa';

export type FormaMarca = MapGeometryLayerKey | 'departamento';

const TRAZOS: Record<FormaMarca, string> = {
  assets: '<circle cx="12" cy="12" r="8"/>',
  problems: '<path d="M12 3 22 20H2z"/>',
  public_space: '<rect x="4" y="4" width="16" height="16" rx="1"/>',
  murales: '<path d="M12 2 15 9h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/>',
  corredores: '<path d="M2 15h20v-6H2z"/>',
  departamento: '<path d="M12 2 22 12 12 22 2 12z"/>',
};

export const svgDeMarca = (forma: FormaMarca): string =>
  `<svg class="marca marca--${forma}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${TRAZOS[forma]}</svg>`;

export function FormaCapa({ forma }: { forma: FormaMarca }) {
  return <span className="marca-caja" dangerouslySetInnerHTML={{ __html: svgDeMarca(forma) }} />;
}
