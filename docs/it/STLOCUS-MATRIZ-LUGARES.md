# STLOCUS — Matriz de lugares para la plantilla de nodo (v0.1)

**Área:** Inteligencia Territorial (épica #757, MIT-R4, sub-issue #761) · **Estado:** documento rector interno, ratificado por la DH (05/12/2026) · **Decisión DH:** solo inspiración de diseño (patrón IICA): formulación propia, sin citas literales, sin RAG, sin alta en C6.

## 1. Para qué existe

La plantilla de nodo describe departamentos; el nivel «lugar» (subnodo, barrio, paraje, tramo) necesita una matriz propia: un lugar no es un departamento en miniatura, es un **patrón de ocupación y apropiación** en micro/meso escala. Esta matriz fija los campos con que cada nodo podrá describir sus lugares.

## 2. La matriz: 7 conceptos × variables × 3 rangos

| # | Concepto | Variables |
| --- | --- | --- |
| 1 | Territorialidades | urbana · periurbana · rural · natural |
| 2 | Vocaciones | central · residencial · recreativa · industrial · equipamiento · productiva intensiva · agropecuaria extensiva · minero-extractiva · portuaria · reserva natural · otras |
| 3 | Racionalidades | ambiental · económica · social |
| 4 | Procesos | sinérgicos · conflictivos |
| 5 | Tendencias | valorización · vulnerabilidad · accesibilidad · otras |
| 6 | Actores | públicos · privados · ciudadanos |
| 7 | Espacialidades | absoluta · relativa · relacional |

**Rangos de registro** de cada variable: `importante` · `secundaria` · `poco relevante o ausente`. La ausencia se registra, no se estima (null ≠ 0, R15).

## 3. Las 5 etapas del relevamiento de lugares

1. Territorialidades a escala meso (el marco departamental que contiene al lugar).
2. Vocaciones y pre-lugares (candidatos a lugar por patrón visible).
3. Racionalidades, procesos, tendencias y actores, con registro en los 3 rangos.
4. Mapeo definitivo del lugar (fuentes declaradas).
5. Matriz síntesis: lugares × variables.

## 4. Fuentes admitidas (jamás de memoria)

- Imagen satelital y aerofotografía (federadas, C6).
- Catastro y código de ordenamiento (ECO-5, cuando existan).
- Entrevistas a referentes con consentimiento (anti-PII, DL-13, k≥5 ADR-069).
- Relevamiento acreditado por compuerta DL-7.

## 5. Regla de la plantilla (fuente única en `lib/it.ts` → `CAMPOS_LUGAR_NODO`)

- Los 7 campos de lugar **nacen vacíos declarados**: nadie los completa desde la UI en v0.1; se llenan solo por compuerta con relevamiento acreditado (DL-7).
- Un lugar sin fuente es un lugar sin registro: no hay mapa de memoria.
- Anti-ranking: los lugares de un nodo se listan por orden de aparición, jamás por puntaje.

## 6. Trazabilidad

Conexiones: plantilla de nodo (9 campos + campo 10 de mirada), M-IT (`CONCEPTOS_STLOCUS`, `RANGOS_REGISTRO_STLOCUS`, `CAMPOS_LUGAR_NODO`), compuerta DL-7, catálogo C6, protocolo Portulano para cualquier capa derivada, doc rector del nodo (patrón CAU-001/IGL_001).
