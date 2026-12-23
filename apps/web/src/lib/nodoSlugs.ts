/**
 * MONTAJE #962 (orden M0 expresa de la DH, 11/12): mapa canónico nodo ↔ slug de
 * ruta «#nodo/:key». Solo claves ratificadas (EV-212). El parseo del hash sigue
 * ESTRICTO en rutas.ts (R15: hash desconocido → null); la existencia del nodo se
 * valida contra territorios (t.key) y la del subnodo contra el catálogo.
 * WP-2.2: salió de App.tsx sin cambios; el mapa inverso se deriva de este.
 */
import type { NodoCanonicoId } from './nodosSubnodosCatalog';

export const NODO_CANONICO_SLUG: Record<string, NodoCanonicoId> = {
  capital: 'nodo-capital-san-juan',
  caucete: 'nodo-caucete-este',
  iglesia: 'nodo-valle-de-iglesia',
  albardon: 'nodo-albardon-san-juan',
  angaco: 'nodo-angaco-san-juan',
  calingasta: 'nodo-calingasta-san-juan',
  chimbas: 'nodo-chimbas-san-juan',
  jachal: 'nodo-jachal-san-juan',
  nueve_de_julio: 'nodo-nueve_de_julio-san-juan',
  pocito: 'nodo-pocito-san-juan',
  rawson: 'nodo-rawson-san-juan',
  rivadavia: 'nodo-rivadavia-san-juan',
  san_martin: 'nodo-san_martin-san-juan',
  santa_lucia: 'nodo-santa_lucia-san-juan',
  sarmiento: 'nodo-sarmiento-san-juan',
  ullum: 'nodo-ullum-san-juan',
  veinticinco_de_mayo: 'nodo-veinticinco_de_mayo-san-juan',
  valle_fertil: 'nodo-valle_fertil-san-juan',
  zonda: 'nodo-zonda-san-juan',
};

export const SLUG_DE_NODO_CANONICO = Object.fromEntries(
  Object.entries(NODO_CANONICO_SLUG).map(([slug, id]) => [id, slug]),
) as Record<NodoCanonicoId, string>;
