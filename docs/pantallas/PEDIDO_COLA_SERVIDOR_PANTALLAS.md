# Pedido a la cola de servidor — lo que las pantallas no pueden resolver solas

> Documento de trabajo para Vibe y la DH. Solo `docs/**`: no cambia código, contratos ni openapi.
> Origen: relevamiento de pantallas faltantes (`ESPECIFICACION_PANTALLAS_FALTANTES.md`) y construcción de F1–F7.
> Base: `main` @ `6a26fa7`. Cada punto dice qué se vio, dónde, qué pantalla queda frenada y qué se pide.
> Lo que no pude confirmar contra el servidor en vivo está marcado.

## Resumen

| # | Pedido | Frena | Gravedad |
|---|---|---|---|
| S1 | Exigir un rol para acreditar respuestas a consultas | Pantalla «Responder consultas» (F3) | Alta: hueco de gobernanza hoy |
| S2 | Alinear los nombres de rol entre servidor y cliente | Permisos del cliente (`puedeModerar`, `puedePublicarIngestas`) | Alta: puede dar falso con cuentas reales |
| S3 | Definir qué puede hacer una cuenta «visitante» | Escribir al comercio, dejar consultas | Media |
| S4 | Canal de respuesta del comercio al vecino | «Mi comercio» de dos vías | Media |
| S5 | Dato «N reportes de M vecinos» en los pedidos | Enlace Reportar → Pedido | Media (ya aprobado por la DH) |
| S6 | Mínimo de 5 por grupo, del lado del servidor, en cuidados | Cuidados (privacidad) | Media |
| S7 | Reclamo de titularidad: política de apertura del canal | «Mi comercio» | A decidir |
| S8 | Huecos del servidor para las pantallas Sociales | Sociales (F8) | Ya listados en `ESPECIFICACION_PANTALLAS_M3_M4_M5.md` |

## S1 — Acreditar respuestas: falta una compuerta de rol

- **Qué se vio:** `POST /api/asistente/consultas/:id/respuestas` (`apps/api/src/routes/respuestas.ts`, línea 96) solo pide sesión (`requireJwt`). No exige rol. La «persona responsable» que firma la respuesta es un texto libre.
- **Consecuencia:** hoy cualquier persona con cuenta podría acreditar una respuesta o una abstención del asistente. Eso contradice ADR-079 (respuesta con fuente versionada citada o abstención visible con persona responsable).
- **Pedido:**
  1. Definir quién puede acreditar (rol o mandato; la DH decide) y exigirlo en la ruta (`requireRole(...)`), con 403 sin eco del motivo.
  2. Que la persona responsable salga de la cuenta autenticada, no de un texto libre, o que quede sellada junto con el rol.
- **Desbloquea:** la pantalla «Responder consultas» (F3), que **no se construye** hasta que esto esté.

## S2 — Nombres de rol: servidor y cliente no coinciden

- **Qué se vio:** el servidor declara `ROLES = ['ciudadano', 'visitante', 'moderador', 'admin']` (`apps/api/src/lib/auth.ts`, línea 27). El cliente declara `RolPlataforma` con `admin_nodo` y `admin_hitub`, y no tiene `admin` (`apps/web/src/lib/sesion.ts`). El rol llega del servidor tal cual.
- **Consecuencia:** con una cuenta `admin` real, `puedeModerar` y `puedePublicarIngestas` dan falso. La pantalla de gestión de pedidos (F4) lo esquiva comparando el rol como texto, pero el desajuste de fondo sigue.
- **Pedido:** unificar el vocabulario (que el servidor emita los nombres que el cliente espera, o que el cliente adopte los del servidor). Es decisión de arquitectura: puede requerir migración y contrato.
- **No confirmado:** si existe una capa que traduzca el rol antes de llegar al cliente en otro camino.

## S3 — Cuenta «visitante»: ¿puede escribir?

- **Qué se vio:** el alta de visitante declara «solo lectura» (`auth.ts`, comentario de `/register-visitante`). Pero `POST /api/comercios/:id/relay` y `POST /api/asistente/consultas` solo piden sesión, no rol.
- **Consecuencia:** un visitante podría escribir al comercio o dejar consultas, contra lo que dice su propia definición.
- **Pedido:** decidir si el visitante puede o no, y hacer que el servidor lo exija. Las pantallas se ajustan a lo que se decida.
- **No confirmado:** qué rol queda efectivamente en el token del visitante.

## S4 — Canal del comercio: una sola vía

- **Qué se vio:** el comercio puede leer los mensajes (`GET /api/comercios/relay/mios`) pero no existe forma de responder. Los mensajes no traen contacto (decisión DH: sin datos personales, Ley 25.326).
- **Consecuencia:** el vecino manda un mensaje y nunca ve respuesta. Hoy la pantalla lo dice («canal de una sola vía»), pero la experiencia queda a medias.
- **Opciones para la DH:** (a) dejarlo así y seguir diciéndolo; (b) respuesta pública visible en la ficha del comercio; (c) un endpoint de respuesta privada al autor del mensaje, sin exponer su identidad al comercio.
- **Si se elige (b) o (c):** requiere ruta nueva, contrato y sello (R4).

## S5 — «N reportes de M vecinos» en los pedidos

- **Aprobado por la DH** para la cola de servidor.
- **Pedido:** que `GET /api/pedidos` y `GET /api/pedidos/:key` devuelvan, por pedido, la cantidad de reportes y de vecinos distintos detrás de la evidencia, con el mismo mínimo de 5 (ADR-069) cuando corresponda, sin identificar a nadie.
- **Desbloquea:** enlace Reportar → Pedido y el dato en el tablero público.

## S6 — Mínimo de 5 por grupo, también del lado del servidor

- **Qué se vio:** `GET /api/cuidados/perfil/agregado` aplica el mínimo de 5 por categoría (ADR-069). La pantalla de Cuidados (Fase 5) agrega una protección propia: si algún grupo de un desglose queda por debajo de 5, omite todo el desglose.
- **Riesgo:** esa protección vive solo en el cliente. Cualquier otro consumidor de la API recibiría los grupos chicos.
- **Pedido:** llevar la regla al servidor (el desglose completo se omite si algún grupo no llega a 5), para que no dependa de quién lo consuma.
- **No confirmado:** si el servidor ya lo hace para todos los desgloses de `demandas/agregado`.

## S7 — Reclamo de titularidad: el canal se abre sin verificación

- **Qué se vio:** `POST /api/comercios/:id/titular` deja a cualquier cuenta reclamar un comercio sin titular. El estado pasa a «reclamada» y el canal de mensajes queda abierto de inmediato. La verificación por moderación es posterior y opcional.
- **Riesgo:** alguien podría reclamar un comercio ajeno y leer los mensajes que le escriban.
- **Pedido (decisión de la DH):** ¿el canal abre recién con titularidad verificada? ¿O se acepta el riesgo y se declara? Hoy la pantalla avisa que el reclamo abre el canal «de inmediato».
- **Relacionado:** existen dos pantallas de reclamo que conviven (Más › Herramientas por rol, y la ficha del comercio).

## S8 — Sociales

Los huecos de servidor de las pantallas Sociales (demandas sin consulta individual, vínculos que piden ambos ids, gastos que piden contraparte, acreditaciones solo con cuidado activo) ya están en `ESPECIFICACION_PANTALLAS_M3_M4_M5.md`. No se repiten acá.

## Orden sugerido

1. **S1 y S2** (gobernanza y permisos): son los que hoy pueden fallar en silencio.
2. **S3 y S7** (decisiones de la DH, sin código nuevo si se decide dejarlo declarado).
3. **S6** (privacidad: una regla ya existente que se mueve de lugar).
4. **S5** (ya aprobado) y **S4** (según la opción).
5. **S8** cuando se retomen las Sociales.

## Qué no cubre este documento
- No propone código de servidor ni migraciones: solo describe el hueco y lo que se pide.
- No lo contrasté con el servidor en funcionamiento: leí rutas y esquemas del repositorio.
- Las decisiones marcadas «de la DH» no están tomadas.
