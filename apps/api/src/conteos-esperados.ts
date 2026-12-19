// FUENTE ÚNICA de los conteos territoriales esperados de la base sembrada.
// ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md §5 («invariantes que reemplazan a los conteos fijos»,
// docs/rediseno/ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md) + ronda 3 del
// veedor (claude/REVISION_OLA0_PR1041_1042_1043.md §7 bis, 19-dic-2026): el
// conteo de Capital 148 vivía pineado en 3 suites y la del medio
// (subnodos-caucete-rutas, pin cruzado) fue la que falló en el #1049
// (lección #1014). Regla de la casa a partir de este módulo: cada tanda de
// datos actualiza SOLO este archivo; las suites importan de aquí y jamás
// pinean el número. Lo que ya es estructural no necesita números y no
// cambia: comparación API ↔ Prisma con el MISMO predicado (patrón showcase
// y vig003), invariantes I-1..I-6 de invariantes-territoriales.test.ts,
// idempotencia total == sellos.
export const CONTEOS_ESPERADOS = {
  capital: {
    // 2 distritos PEC 2025 (Centro, Desamparados) + 2 áreas funcionales del
    // lote 4 NCAP-R2 (Concepción, Trinidad — decisión DH 19-dic-2026,
    // #1049/#1050) + 8 barrios AMSJ + 136 altas barrios GSN Tanda 1
    // (mandato DH 15/12/2026).
    total: 148,
    // Centro + Desamparados (PEC 2025) + Concepción + Trinidad (lote 4).
    distritos: 4,
    // 8 barrios AMSJ + 136 altas barrios GSN Tanda 1.
    barrios: 144,
    // Un sello subnodo.creado por subnodo sembrado (hash seed-subnodo-<key>).
    sellos: 148,
  },
  iglesia: {
    // 52 lotes 1+2 (VIG-001) + 13 barrios GSN Tanda 5.
    total: 65,
  },
  caucete: {
    // 10 Georef/INDEC v0.1 + 9 altas asentamientos Tanda 1 + 57 barrios GSN
    // Tanda 5.
    total: 76,
  },
} as const;
