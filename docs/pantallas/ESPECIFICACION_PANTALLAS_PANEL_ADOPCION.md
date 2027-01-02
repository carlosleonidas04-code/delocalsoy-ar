# Especificación de pantallas: Panel de adopción (9.4, solo diseño)

Estado: diseño, espera ratificación de la DH. Base: main @ `91fd36b7`. Paquete **9.4 · Panel de adopción** (Ola 9, épica #1117: «Las cinco medidas se ven sin datos personales»). Docs-first DL-10: primero el diseño ratificado, la implementación después.

## Problema

La beta por invitación (9.5: 30 a 50 vecinos, 8 semanas) necesita una manera de mirar cómo se está usando la plataforma. Hoy no hay ninguna pantalla de actividad agregada: la adopción se seguiría contando a mano. Y lo obvio sería peligroso: un tablero por persona o por barrio sería un ranking (R5/ADR-036) y una exposición de datos personales (ADR-027).

## Qué es

Una pantalla sola en Gestión, **«Panel de adopción»** (`#/gestion/adopcion`), solo para quien modera. Cinco medidas del piloto, cada una con su número y su serie por semana. Nada más.

## Las cinco medidas (propuesta: sin definición previa en el repo, las propone esta especificación)

1. **Personas con cuenta.** Total de cuentas activas. Un número: ni quiénes, ni cuántos por lugar.
2. **Reportes hechos.** Total de reportes reales del piloto; los de ejemplo (`is_synthetic`) no cuentan.
3. **Vecinos que corroboraron.** Cuántas personas distintas respondieron al menos una vez «¿Pasaste por ahí?».
4. **Reportes que avanzaron.** Reportes que pasaron de «Recibido» a evaluación, gestión o resuelto: alguien los está mirando.
5. **Reportes resueltos.** Los que llegaron a «Resuelto».

## Reglas que se respetan

- **R15** (sin dato no es cero): antes de que existan datos se ve «sin dato»; la serie muestra solo las semanas que pasaron.
- **R5/ADR-036** (anti-ranking): ningún cuadro por persona, por nodo ni comparativas entre lugares; el panel muestra el total del piloto.
- **ADR-027** (anti-PII): ninguna identificación de personas; los números son conteos agregados y ninguno permite reconstruir quién hizo qué.
- **Solo lectura**: no deja sello, no cambia nada, y la ve solo quien modera.

## Diseño de la pantalla

- Se llega desde Gestión; título «Panel de adopción» y una línea que dice para qué sirve: «Las cinco medidas del piloto, sin datos de personas».
- Cada medida: nombre en llano, número de hoy, total desde el inicio, y la serie por semana (semana 1, 2, 3…).
- Todo en llano, sin siglas de ingeniería; claro y oscuro; contraste y foco AA (ADR-061); entra al control automático de recorridos y axe.

## Servidor (para la implementación)

- Una ruta nueva de lectura: `GET /api/gestion/adopcion` (solo moderación), que responde los cinco totales y las series semanales calculados con conteos SQL. Sin tabla nueva, sin migración, sin sello.
- Sin cambios en las rutas públicas: nada del panel se ve sin moderación.

## Brechas y decisiones que faltan

1. **El inicio de la serie:** ¿el arranque de la beta (9.5) o el primer día con un reporte real? Propuesta: el primer día con un reporte real; antes de eso, «sin dato».
2. Si la DH prefiere otra medida (p. ej. «corroboraciones totales» en vez de «vecinos que corroboraron»), se cambia acá antes de programar.

## Sigue

Épica #1117 (Ola 9). Implementación sobre esta especificación una vez ratificada.
