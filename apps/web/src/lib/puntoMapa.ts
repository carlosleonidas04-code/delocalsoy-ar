/**
 * DELocalSoy.AR — Un punto en el mapa de San Juan (WP-0.13).
 *
 * Lo usan el paso «Dónde» de Reportar, que viaja en la primera carga, y el
 * mapa, que se carga aparte: por eso no está con la dirección del mapa base.
 */
export interface PuntoMapa {
  lat: number;
  lng: number;
}

/** Rectángulo que contiene a San Juan, con margen. No es el límite oficial:
 * también entra un borde de las provincias vecinas. */
export const SAN_JUAN = { sur: -32.8, oeste: -70.9, norte: -28.2, este: -66.5 } as const;

/** true si el punto cae dentro del rectángulo de San Juan. */
export function enSanJuan(punto: PuntoMapa): boolean {
  return (
    punto.lat >= SAN_JUAN.sur && punto.lat <= SAN_JUAN.norte && punto.lng >= SAN_JUAN.oeste && punto.lng <= SAN_JUAN.este
  );
}

/**
 * Lo escrito en los dos campos como punto, o null si falta algo o no es un
 * número. Acepta la coma decimal: es la que ofrece el teclado en castellano.
 */
export function leerPunto(lat: string, lng: string): PuntoMapa | null {
  const [a, b] = [lat, lng].map((v) => (v.trim() === '' ? NaN : Number(v.trim().replace(',', '.'))));
  return Number.isFinite(a) && Number.isFinite(b) ? { lat: a, lng: b } : null;
}
