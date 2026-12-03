# Notificaciones personales — NO-GO v1 (honrado, RFC-061 #594)

**RFC-061 (#594, épica OBJE-CAMPUS #531) — diseño v1 ratificado (patrón NCAP-R6-ext)** · PR de registro **docs-only**: sin código, sin rutas, openapi intacta.

## Decisión

**NO-GO para notificaciones personales en v1** (push, email, suscripciones): no se implementa y **no se diseña sin decisión expresa de la DH** (el propio issue #594 lo exige).

## Razonamiento

1. **Invasivas por diseño:** la notificación personal requiere un dato de contacto o un dispositivo identificado — tensión directa con el canon anti-PII (Ley 25.326 / ADR-027: sin contactos personales en columnas ni payload).
2. **Tensión con DL-13/LIC-08:** «la comunicación jamás sustituye la evidencia» — una notificación empuja al usuario; el aviso con fuente espera a ser consultado. La plataforma traduce, jamás alerta (DL-13.2).
3. **El vacío declarable ya está cubierto:** la extensión honesta de comunicación («extensión de comunicación pública» del contraste) ya existe como **avisos por nodo con fuente + certeza + caducidad** (LIC-R8, `/api/comunicacion/avisos`), visibles en `InicioAvisosPanel` y `ServicioInformativoPanel`. La extensión honesta de v1 es **ninguna funcionalidad nueva** (R15: preparar el instrumento no es simular el uso).
4. **Anti-ranking / anti-perfilado:** toda notificación con métricas de apertura o clics implica perfilado de personas (Ley 25.326) y una métrica de vanidad — prohibidos por diseño (RFC-060 #600).

## Opciones si la DH quiere avanzar (cada una requiere su ratificación y diseño propio)

| Opción | Qué es | Condición previa |
|--------|--------|------------------|
| (a) Digest semanal PÚBLICO por nodo | contenido generado sin PII, con fuente y caducidad DL-13 | ratificación + diseño propio |
| (b) Aviso destacado por nodo | ya existe hoy (LIC-R8) — no requiere slice | ninguna |
| (c) Suscripción anónima por nodo | requiere decidir el tratamiento del dato de contacto | hoy fuera por ADR-027; decisión DH |

## Fuera de alcance v1 (honesto, declarado en el diseño)

Push, email, suscripciones, notificaciones personales, métricas de engagement.
