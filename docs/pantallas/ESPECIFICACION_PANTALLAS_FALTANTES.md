# Pantallas que faltan y callejones sin salida

> Relevamiento y especificación — documento de trabajo para Vibe y la DH.
> Base: `main` @ `6a26fa7` + los parches de las fases 4 y 5 (ya mergeada la 4; la 5 entregada).
> Alcance: solo `docs/**`. No cambia código, contratos, openapi ni migraciones.
> Cómo se hizo: lectura de `apps/web/src` (qué se monta y desde dónde se llega) y de las rutas de `apps/api/src/routes/*` y `packages/contracts/src/*` (qué endpoints existen y con qué guarda). Lo que no pude confirmar está marcado.

**Actualización, 23-dic-2026:** la DH aprobó las pantallas de F1, F2, F4, F6, F7 y F8. Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_CUENTA_Y_GESTION.md` (F1), `FICHAS_PANTALLAS_MI_COMERCIO.md` (F2 y F7), `FICHAS_PANTALLAS_ROLES.md` (F4), `FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md` (F6, «Más») y `FICHAS_PANTALLAS_CUIDADOS_Y_HORAS.md` (F8); donde difieren, valen esas fichas.

## 1. Qué encontramos

El patrón: casi todo lo construido es de **lectura** o de **envío**. Falta la otra mitad del circuito — quién recibe, quién responde, cómo se llega.

### A. Callejones sin salida (el vecino hace algo y no pasa nada después)

| # | Dónde | Qué pasa | Gravedad |
|---|---|---|---|
| A1 | Consultas de «Preguntar» | La respuesta la acredita una persona con `POST /api/asistente/consultas/:id/respuestas`. No hay pantalla para esa persona: toda consulta queda «Todavía sin respuesta». **Además la ruta solo pide sesión** (ver D2). | Alta |
| A2 | «Escribirle al comercio» | El comerciante tiene API de bandeja (`GET /api/comercios/relay/mios`) pero no pantalla. Y el canal es de **una sola vía**: el mensaje no trae contacto y no existe endpoint para responder. | Alta |
| A3 | «Ingresá con tu cuenta» | Aparece en Preguntar, en la ficha de comercio y en el testimonio de la ficha de lugar. Crear cuenta e ingresar solo existe en Reportar (`CrearCuentaVecino`) y en Más › Artefactos (`MiCuenta`). Desde las otras pantallas no hay botón. | Alta |
| A4 | Pedidos a Vialidad | El vecino solo ve el tablero. Presentar y responder son actos de admin (`requireRole('admin')`) sin pantalla: hoy queda en «0 de 15» salvo carga por API. | Media (decide la DH) |
| A5 | Cuidados (fase 5) | Solo lectura; dice que todavía no se puede pedir apoyo. | Media |

### B. Pantallas que existen pero no se llegan desde donde se las espera

| # | Qué | Observación |
|---|---|---|
| B1 | Ficha de lugar | Solo en Portal. Desde el Mapa no hay enlace a la ficha. |
| B2 | Vitrina, Ofertas, Cuidados | Están en Más, apiladas. Cuidados quedó dentro de «Artefactos por rol (A1–A4)», un título de ingeniería. Ofertas está dentro de la vitrina, sin entrada propia. |
| B3 | Oferta → comercio | Una oferta no enlaza a la ficha de su comercio: no hay camino de «me interesa» a «escribirle». |
| B4 | Reportar → Pedido | El dato «N reportes de M vecinos» está aprobado para la cola de servidor; mientras tanto no se puede navegar de un reporte propio al pedido que lo recoge. |
| B5 | `TerritorialNavStrip` | Ningún archivo lo usa (sumado por #960). Hay que decidir si se monta o se retira. |

### C. Corrección al primer relevamiento
La bandeja del titular **sí tiene API** (`GET /api/comercios/relay/mios` y `GET /api/comercios/:id/relay`), así que esa pantalla se puede construir ya. Lo que falta es la vía de **respuesta**.

### D. Verificado y sin problema
Fuera de `#lab` la lente es `all`: la vitrina y los paneles de Más **sí** los ve un vecino. Funcionan de punta a punta: Reportar → Mis reportes, Inicio → Reportar/Mapa/Preguntar, mapa en texto → nodo, Portal con Pedidos y Patrimonio.

## 2. Pantallas a diseñar

Convención de cada ficha: **para quién · endpoints · estados · reglas · entradas y salidas · decisiones abiertas**. Reglas comunes a todas: lenguaje de vecino sin siglas (OP-R1), «sin dato»/«todavía no hay» en lugar de ceros (R15), cada error con salida y sin eco del servidor (R5), nada de hashes ni datos de personas (ADR-036/Ley 25.326), texto ≥14 px, objetivos ≥44 px, estado con palabra y no solo color, tokens de `styles/tokens.css`, una pantalla por PR y CSS en parche aparte.

### F1. Ingresar o crear cuenta (transversal)
- **Para quién:** cualquier persona que llega a una acción que pide sesión.
- **Endpoints:** `POST /api/auth/login` ({email, password}), `POST /api/auth/register`, `POST /api/auth/register-visitante` (alias público, sin datos personales), `GET /api/auth/me`. Con límite de intentos (el servidor puede responder 429).
- **Hoy:** `CrearCuentaVecino` (dentro de Reportar) y `MiCuenta`/`BarraSesion` (Más › Artefactos).
- **Propuesta:** un componente único «Ingresar o crear cuenta» que se abre desde cualquier mensaje «necesitás ingresar» (Preguntar, ficha de comercio, testimonio, Reportar), y **vuelve a la pantalla de origen con lo escrito conservado**. Los textos «ingresá con tu cuenta» pasan a llevar un botón.
- **Estados:** ingresando · error de credenciales (sin decir si el correo existe) · demasiados intentos («esperá un rato») · sin conexión (reintentar) · sesión vencida.
- **Reglas:** errores sin eco; el token queda donde ya está (`CLAVE_TOKEN_SESION`); no mostrar correo ni identificador en pantallas públicas.
- **Decisión abierta (D4):** ¿la cuenta «visitante» (solo alias) puede escribir al comercio y dejar consultas? Hoy ambas rutas piden solo sesión; no confirmé qué rol emite `register-visitante`.

### F2. Mi comercio · bandeja
- **Para quién:** quien reclamó la titularidad de un comercio (reclamada o verificada).
- **Endpoints:** `GET /api/comercios/relay/mios` (bandeja unificada, hasta 100 mensajes por comercio, orden cronológico), `GET /api/comercios/:id/relay`, `POST /api/comercios/:id/titular` (reclamar), `PATCH /api/comercios/:id` (editar, titular verificado).
- **Contenido:** lista de «mis comercios» con su estado de titularidad y los mensajes recibidos, del más antiguo al más nuevo, sin ranking. De cada mensaje: texto y fecha. **Nunca** el campo `creado_por_hash`.
- **Estados:** sin comercios reclamados (cómo reclamar) · bandeja vacía («todavía no recibiste mensajes») · error con reintento · 403 («esta bandeja es solo del titular», sin decir de quién).
- **Reglas:** el mensaje no trae contacto (v1 sin datos de contacto); no se prometen respuestas.
- **Hallazgo / decisión abierta (D1):** el canal es de una sola vía. El titular lee, pero no puede responder desde la app y el vecino no tiene dónde leer una respuesta. Opciones para la DH: (a) dejarlo así y decirlo en ambas pantallas; (b) respuesta pública visible en la ficha del comercio; (c) un endpoint de respuesta (cola de servidor).

### F3. Responder consultas (acreditar una salida)
- **Estado: bloqueada hasta la decisión D2.**
- **Endpoints:** `GET /api/asistente/consultas` (las «sin salida»), `GET /api/fuentes` (citas), `POST /api/asistente/consultas/:id/respuestas`.
- **Contenido:** consultas sin salida del nodo; formulario con dos salidas posibles. **Respuesta:** texto + al menos una cita a una fuente versionada con su fragmento + persona responsable visible. **Abstención:** texto + derivación a un referente + persona responsable. Una salida por consulta (409 si ya existe).
- **Reglas (ADR-079):** sin cita no hay respuesta; la abstención es explícita; el servidor rechaza datos personales.
- **Hallazgo grave (D2):** la ruta solo exige sesión (`requireJwt`); no hay rol, y el responsable es un texto libre. Hoy **cualquier persona con cuenta podría acreditar una respuesta**. No conviene darle pantalla hasta que la DH defina quién acredita (rol, mandato) y el servidor lo exija.

### F4. Gestión de Pedidos a Vialidad (admin)
- **Para quién:** admin, con la DH ratificando (ADR-031).
- **Endpoints:** `POST /api/pedidos` (nodo, clave, grupo A–E, tema ≥10 caracteres, destinatario, fecha real de presentación — no futura, plazo), `POST /api/pedidos/:key/respuesta` (fecha real de respuesta, nota ≤500).
- **Contenido:** formulario de presentar y de registrar respuesta, dentro del panel de gestión (A3). El estado final («en plazo» o «tardío») lo deriva el servidor: la pantalla no lo calcula.
- **Decisión abierta (D3):** ¿se gestiona dentro de la app o se mantiene por API? Si se hace, la fecha futura se rechaza en pantalla y en servidor.

### F5. Enlaces cruzados
- **Qué:** Mapa → Ficha de lugar y Ficha de comercio; Ficha de lugar → Mapa; Oferta → Ficha de comercio (el listado de ofertas ya trae el comercio); Mis reportes → Pedido (cuando exista el dato aprobado «N reportes de M vecinos»).
- **Cómo:** rutas por hash como `#nodo/:key` — por ejemplo `#lugar/:id` y `#comercio/:id`.
- **Requiere orden M0:** tocar `App.tsx` para leer esas rutas (D7).
- **Reglas:** si el destino ya no existe, se dice («este lugar ya no está disponible») y se ofrece volver.

### F6. Ordenar «Más» (y decidir `TerritorialNavStrip`)
- **Qué:** una pantalla Más agrupada en lenguaje llano — Comercios y ofertas · Cuidados · Mi cuenta · Apariencia · Transparencia — y los paneles por rol (comerciante, gestión, auditoría) bajo el título de cada rol, no «A1–A4».
- **Requiere:** M0 sobre `App.tsx` o `ArtefactosRoot` (D6).
- **`TerritorialNavStrip`:** montarlo donde corresponda o retirarlo (D5).

### F7. Ofertas como pantalla propia
- **Qué:** entrada propia desde Más (hoy vive dentro de la vitrina), con enlace a su comercio y, desde ahí, «Escribirle al comercio».
- **Endpoints:** los mismos (`GET /api/productos`); sin pagos en v1.

### F8. Sociales (diferidas; dependen del servidor)
Pedir apoyo, Vínculo, Mis horas, Usar mis horas y Mis fortalezas **ya están especificadas** en `ESPECIFICACION_PANTALLAS_M3_M4_M5.md` con sus huecos (las demandas no tienen consulta individual; faltan datos para canjear horas). Esta spec no las rehace: se retoman cuando el servidor los cierre.

## 3. Orden propuesto y dependencias

| Orden | Pantalla | Depende de |
|---|---|---|
| 1 | F1 Cuenta transversal | D4 (alcance del visitante) |
| 2 | F2 Mi comercio · bandeja (solo lectura + reclamo) | D1 (canal de respuesta) para lo que sigue |
| 3 | F6 Ordenar Más | D5, D6 (M0) |
| 4 | F5 Enlaces cruzados · F7 Ofertas propia | D7 (M0) |
| 5 | F4 Gestión de pedidos | D3 |
| 6 | F3 Responder consultas | **D2 (bloquea)** |
| 7 | F8 Sociales | cola de servidor |

## 4. Decisiones para la DH

| # | Decisión |
|---|---|
| D1 | El canal «Escribirle al comercio» es de una sola vía. ¿Se deja así (y se dice), o se agrega respuesta pública o un endpoint? |
| D2 | ¿Quién puede acreditar una respuesta del asistente? Hoy cualquier sesión. Hace falta rol o mandato exigidos por el servidor antes de dar pantalla. |
| D3 | ¿Presentar y responder pedidos a Vialidad se hace dentro de la app o por API? |
| D4 | ¿Una cuenta «visitante» puede enviar mensajes y consultas? |
| D5 | `TerritorialNavStrip`: ¿se monta o se retira? |
| D6 | ¿Se autoriza reordenar Más (M0 sobre `App.tsx`/`ArtefactosRoot`)? |
| D7 | ¿Se autorizan las rutas `#lugar/:id` y `#comercio/:id` (M0 sobre `App.tsx`)? |
| D8 | Orden y fecha de las pantallas Sociales. |

## 5. Límites de este relevamiento
- No confirmé si existe una pantalla de gestión de pedidos o de acreditación en rutas que no leí; busqué por endpoint y no aparece. Vibe debería confirmarlo.
- No confirmé qué rol obtiene una cuenta «visitante» (D4).
- No medí nada en un celular real.
- Las especificaciones no fueron contrastadas con la DH: son una propuesta para ratificar.
