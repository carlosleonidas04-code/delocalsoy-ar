# Portafolios v1 — DL-7, ADR-069 y anti-ranking (RFC-002/007, #573/#578)

> Documentación R9 del slice de rutas de portafolios (épica #531). Diseño
> ratificado por la DH 03/12/2026 en #578. openapi v7.56.0.

## Superficie

| Ruta | Guard | Qué hace |
|---|---|---|
| `GET /api/portafolios/mios` | `requireJwt` | El portafolio del titular con estados honestos y conteo de evidencias (`null` si aún no existe — honesto, R15). |
| `PATCH /api/portafolios/mios` | `requireJwt` + ciudadano\|moderador\|admin | Transición de estado/visibilidad SOLO con `confirmacion: true` (publicar es decisión explícita de la cuenta). Archivado es terminal sin borrado (ADR-038). |
| `POST /api/portafolios/mios/evidencias` | `requireJwt` + ciudadano\|moderador\|admin | Alta de evidencia; el portafolio nace con la primera evidencia (no existen portafolios vacíos). |
| `GET /api/portafolios/{id}` | público | Lectura pseudónima SOLO si `publicado` con ≥5 evidencias; caso contrario 404 honesto. |

## Compuertas transversales

- **DL-7 (referencia, jamás copia)**: la evidencia apunta a una superficie
  real de su dominio (`activo` R5b, `reporte` CORE-005, `ficha_valoracion`
  NODO-CAU) — la ruta verifica existencia → 400 si no existe. Para
  `externo`, procedencia ADR-035 obligatoria (fuente + fecha de corte).
- **Anti-PII (Ley 25.326/ADR-027)**: `detectaPII` antes de persistir → 400
  sin eco del valor. El titular jamás viaja en el payload (se deriva de la
  sesión); el sello lleva solo pseudónimo sha256 truncado.
- **Idempotencia sha256 → 409**: el hash único de
  `portafolio_evidencias` hace que el mismo payload del mismo titular sea
  un 409, jamás un duplicado silencioso.
- **k-anonimato (ADR-069: k≥5)**: la lectura pública exige portafolio
  `publicado` y ≥5 evidencias. No publicado o sin k → 404 honesto.
- **Anti-ranking innegociable**: jamás rúbricas que puntúen personas; la
  evaluación es transición de estados acreditada, sin score. La respuesta
  pública no contiene claves de puntaje.
- **Sello**: `portafolio.evidencia_declarada` en `events_raw` sin PII
  (`portafolio_id, tipo, ref_tipo, created_by_hash`) — matriz de sellos
  46→47 (doc + espejo A4 + dos suites diente, lección LIC-R7). Rollback de
  la fila si el sello falla (R4/R15).
- **Sin sello de transición en v1** (R15: no se especula): la transición
  PATCH queda acreditada por la columna `estado` + confirmación explícita;
  un sello de transición es decisión DH pendiente.

## Fuera de alcance v1 (diseño ratificado)

Certificación (tercera parte del RFC-007) hasta decisión DH; portafolios de
nodos/instituciones.
