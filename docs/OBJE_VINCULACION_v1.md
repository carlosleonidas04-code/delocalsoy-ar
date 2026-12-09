# OBJE-CAMPUS RFC-034 — Vinculación territorial (D3) v1

**Issue:** #601 (épica OBJE-CAMPUS #531) · **Diseño v1 ratificado** (comentario HITUB en #601, 03/12/2026) · **PR:** este (EV al PR de registro, ECO-2)

## Alcance v1 (lado técnico implementable)

Enlaces D3 (federaciones semilla: INAES, RUPEPYS, Dirección ESS San Juan) sobre la red de convenios LIC-R9 (#456).

- **Regla D3 innegociable:** ENLAZAR JAMÁS COPIAR — la fila es un enlace a fuente institucional pública; sin ingesta de contenido de terceros (criterio estructural #149).
- **Contratos** (`packages/contracts/src/convenios.ts`): `EntidadReferenciaSchema` (inaes | rupepys | direccion_ess_sj | otra), `EstadoEnlaceReferenciaSchema` (verificado | no_accesible — estado del enlace verificado EN el momento del alta; jamás scraping ni promesa de vigencia futura, R15), `ConvenioReferenciaAltaSchema`, `ConvenioReferenciaSchema`.
- **Migración** `20261203060000_obje_rfc034_convenio_referencias`: tabla `convenio_referencias` NACE VACÍA (R15), FK convenios (Cascade), `url` UNIQUE, `hash` único para idempotencia.
- **Rutas** (extensión de `apps/api/src/routes/convenios.ts`):
  - `GET /api/convenios/:id/referencias` — público; 404 honesto si el convenio no existe (precedente not_found); `meta.regla` declara D3.
  - `POST /api/convenios/:id/referencias` — SOLO admin (curaduría institucional): URL https institucional, anti-PII estricto en la nota (Ley 25.326/ADR-027), fecha de verificación no futura (R15), idempotencia sha256 → 409 (hash y URL únicos), sello `convenio.referencia_enlazada` SIN PII con rollback (R4/R15).
- **Sello:** `convenio.referencia_enlazada` — matriz 49→50 en las 4 piezas (doc + espejo artefactoA4 + dientes).
- **Matriz de autorización:** `convenios.ts` 3→5 rutas (jwtRefs 2→3); diente anti-drift RFC-006 sin piso nuevo (archivo ya declarado).
- **Suite:** `apps/api/src/obje-rfc-034.test.ts` (9 casos; fixtures en CAUCETE READ-ONLY, aserciones dinámicas, rolYLoguear).
- **Openapi:** 7.57.0 → 7.58.0 (+2 operaciones en `/api/convenios/{id}/referencias`).

## Fuera de alcance v1 (declarado)

Convocatoria y firma de federaciones (solo-DH, externo), flujos de gestión de alianzas, contrapartes personales.

## Compuertas transversales

WCAG 2.2 AA (ADR-061) · k-anonimato ≥5 (ADR-069) · anti-PII (ADR-027/Ley 25.326) · R15 (`null ≠ 0`, tabla nace vacía) · R9 (openapi + docs en el mismo PR).
