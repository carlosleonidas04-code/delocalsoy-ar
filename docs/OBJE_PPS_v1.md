# PPS v1 — práctica profesional supervisada sobre la red de convenios (RFC-009, #579)

> Documentación R9 del slice de PPS (épica #531). Diseño ratificado por la
> DH 03/12/2026 en #579. openapi v7.57.0.

## Superficie

| Ruta | Guard | Qué hace |
|---|---|---|
| `GET /api/pps` | público | Lectura honesta: filtros `estado` y `convenio_id` (incluye `sin_instrumento`), orden DECLARADO anti-ranking (cronológico por alta, jamás score), paginación `limit`/`offset`. |
| `POST /api/pps` | admin | Alta curada con idempotencia sha256 → 409 y sello `pps.proyecto_declarado` SIN PII + rollback (R4/R15). |
| `PATCH /api/pps/{id}` | admin | Transición según la matriz DECLARADA (`propuesto → en_curso \| suspendido`; `en_curso → finalizado \| suspendido`; `suspendido → en_curso`; `finalizado` terminal) con sello `pps.estado_cambiado` + rollback. |

## Compuertas transversales

- **Institución = actor genérico** (nombre institucional + rol): jamás
  datos personales de contrapartes (Ley 25.326 / ADR-027). `detectaPII`
  antes de persistir → 400 sin eco.
- **Sin convenio = `sin_instrumento` honesto**: `convenio_id` null ≠ 0
  (R15). Con convenio: la ficha se declara sobre la red REAL (400 si no
  existe). FK con SET NULL: archivar un convenio no borra historia.
- **Anti-ranking**: sin score ni puntaje en columnas ni respuestas; la
  evaluación de PPS está FUERA de alcance v1 (diseño ratificado).
- **Corpus como contenido (ECO-5)**: perfiles de egreso y cargas 160+240 h
  del corpus DLUI entran como campos declarados de la ficha
  (`horas_declaradas`, `referencia_corpus`), jamás como lógica.
- **Nace VACÍA (R15)**: la tabla `proyectos_pps` (migración
  `20261203050000_obje_rfc009_pps`) nace sin filas ni seed.
- **Sellos**: `pps.proyecto_declarado` y `pps.estado_cambiado` — matriz
  47→49 en las 4 piezas (doc + espejo A4 + dos suites diente).

## Fuera de alcance v1 (diseño ratificado)

Postulación de estudiantes en línea (requiere flujo de identidad y decisión
DH); evaluaciones de PPS (tensiona anti-ranking).
