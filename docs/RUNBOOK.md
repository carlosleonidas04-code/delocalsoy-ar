# RUNBOOK — operación de la plataforma

Estado: v0.1 (paquete M0). **Fuente de verdad:** si este runbook difiere del código o de los `package.json`, gana el código (R15) — corregir el runbook por PR. Los comandos corren en la terminal de la DH (el sandbox de los agentes no ejecuta node).

## 1. Prerrequisitos

- Node + pnpm; PostgreSQL con PostGIS; Redis.
- Variables de entorno mínimas: `DATABASE_URL`, `JWT_SECRET` (sin él, las rutas de escritura responden 503 — fail-closed, R15), `SEGUNDO_PASO_KEY` (32 caracteres o más; no cambiarla con cuentas activadas), `TITULARES_KEY` (32 caracteres o más; sin ella no se reclama un comercio con el expediente).
- Segundo paso para entrar: moderar y administrar lo exige. Para dar el rol, `pnpm --filter @delocalsoy/api equipo dar <correo> moderador` (o `admin`): cierra sus sesiones, deja sello y muestra un código. Pasárselo a la persona por un medio que no sea su correo. Para sacarlo, `equipo sacar <correo>`. No cambiar el rol a mano en la base: no deja sello y la sesión abierta no se entera. Si el código se pierde o vence, `segundo-paso permiso <id de la cuenta>` da otro. Sirve una vez, vence a los tres días y lo pide «Mi cuenta» al activarlo: con la contraseña sola nadie lo activa en su lugar. Si contesta que la cuenta ya tiene un segundo paso activo, confirmar con la persona que lo activó ella y repetirlo con `--confirmado`; si no fue ella, primero `segundo-paso quitar`.
- Teléfono perdido y sin códigos de repuesto: comprobar por otro medio quién lo pide y correr `pnpm --filter @delocalsoy/api segundo-paso quitar <id de la cuenta>`. Cierra las sesiones, deja sello y da un código nuevo. Los dos usan `DATABASE_URL` y el mismo `JWT_SECRET` que la API.
- Web: `VITE_DATA_SOURCE=synthetic|api` (ADR-029).
- Flags acreditadas: `REPORTES_DUPLICADOS_RADIO_M` (default 100 m); live-ws: `LIVE_WS_TOKEN`, `LIVE_WS_ALLOWED_ORIGINS`, `LIVE_WS_MAX_CLIENTS_PER_IP`, `LIVE_WS_MAX_FRAMES_PER_MIN`, `LIVE_WS_MAX_FRAME_BYTES` (superficie cerrada por defecto: sin token → 503).
- La lista completa de scripts/flags vive en los `package.json` de cada paquete y en los workflows (`.github/workflows/ci.yml`, `verify.yml`).

### Fotos (5.9)

- Sin configurar, no se suben fotos y todo lo demás sigue. Para programar y probar: `FOTOS_CARPETA`, con la ruta completa y la misma para la API y el worker. En producción (`NODE_ENV=production`) no se acepta.
- En producción: `FOTOS_ENDPOINT`, `FOTOS_DEPOSITO`, `FOTOS_CLAVE` y `FOTOS_SECRETO`, en la API y en el worker, y `FOTOS_REGION` si el proveedor la pide. El depósito tiene que ser privado y sin versiones (con versiones, el proveedor guarda lo borrado), y la clave, solo para ese depósito.
- Una foto sacada deja de verse en el momento, pero puede tardar hasta una hora en irse de un teléfono que ya la vio. El worker borra el archivo dentro de la hora; si el depósito no contesta, prueba de nuevo cada 10 minutos y lo anota como `fotos_borradas` con `pendientes`.
- Una vez por semana, y al arrancar, el worker anota en `fotos_comparadas` cuántos archivos sobran y cuántos faltan. No los borra: hay que mirarlo.
- No hay copia de respaldo de las fotos. Si el depósito se pierde, las ofertas siguen con el dibujo del rubro.

### Correo (8.2)

- Sin configurar, no salen correos y todo lo demás sigue: la contraseña no se recupera y el correo no se cambia. La pantalla lo dice.
- En producción: `CORREO_SERVIDOR`, `CORREO_USUARIO`, `CORREO_CLAVE`, `CORREO_REMITENTE` y `SITIO_WEB` (con `https://`), en la API y en el worker, y `CORREO_PUERTO` si no es 587. Si el servidor no cifra, no se manda nada. Al cambiar de proveedor se cambian solo estas variables.
- Para programar y probar: `CORREO_CARPETA`, con la ruta completa y la misma para los dos. Cada correo queda como un archivo. Compilados no se acepta. Esos archivos traen enlaces que abren cuentas: borrarlos al terminar.
- El worker anota `correos` con `mandados`, `descartados` y `pendientes`, sin direcciones. Si falla, prueba de nuevo cada vez más espaciado, hasta que el enlace pierde sentido. `pendientes` que no baja quiere decir que el proveedor no contesta o rechaza la clave.
- Recuperar la contraseña no saltea el segundo paso. Quien modera y además perdió el teléfono sigue necesitando a otra persona del equipo.

### Recuperar una cuenta (8.1)

- Quien perdió el teléfono y los códigos de repuesto lo pide desde Ingresar. Lo atiende quien administra, en `#/gestion/cuentas`, y necesita correo configurado: sin aviso no hay espera, y sin espera no se saca.
- Si la cuenta modera o administra hacen falta dos personas que administren, y ninguna puede ser la dueña. Si hay una sola, se hace desde el servidor con `segundo-paso.js quitar <id>`, como dice «Equipo y segundo paso», más abajo.
- El código que se le da a quien modera deja de servir si cambia la contraseña antes de usarlo. Otro: `segundo-paso.js permiso <id>`.

### Seguridad al publicar

- API detrás de un proxy: `TRUST_PROXY` con la cantidad de proxies propios (casi siempre `1`). Sin ella, los límites por IP no se aplican; con un número de más, cualquiera inventa su IP.
- API en producción: `NODE_ENV=production`. Con eso la cookie de la sesión sale siempre con `Secure`; sin eso ni `TRUST_PROXY`, detrás de un proxy sale sin esa marca.
- `MERCADO_MEMORIA_SEG` (60): cuántos segundos recuerda la API el orden y las cantidades del mercado. Con 0, los calcula cada vez. Lo que se retira o se oculta deja de verse en el momento igual.
- Límites de uso, si hiciera falta moverlos: `RATE_LIMIT_MAX` (5 por correo e IP), `RATE_LIMIT_IP_MAX` (60 por IP) y `RATE_LIMIT_WINDOW_SEG` (300) para registro y login; `RATE_LIMIT_ESCRITURAS_MAX` (60 por cuenta y por minuto) y `RATE_LIMIT_ESCRITURAS_IP_MAX` (300 por IP y por minuto, para todo lo que no es leer). En un taller con muchos celulares en el mismo wifi, subir las dos que son por IP.
- El servidor de la web tiene que mandar las cabeceras de `CABECERAS_WEB` (`apps/web/politicaContenido.ts`; en Vercel ya las manda `apps/web/vercel.json`) y, con HTTPS, `Strict-Transport-Security`. El resto de la política de contenido ya va en el HTML.
- Base y Redis escuchan solo en la propia máquina (`docker-compose.yml`). En producción, sin puerto público, y la base con otra clave.

### Cómo se presenta

- Al compilar la web, `SITIO_WEB` con la dirección pública (`https://…`): suma la imagen al enlace compartido. Sin ella sale el texto solo.
- Afiche con QR: `node scripts/presentacion/afiche.mjs <dirección> <archivo.pdf> [lugar]`. Probarlo con dos teléfonos antes de imprimir muchos.
- Si cambia la marca o la frase, `node scripts/presentacion/imagenes.mjs` vuelve a dibujar la imagen y los íconos.

### Prueba de carga

Antes de abrir a más gente, en una máquina de prueba: base `carga` con las migraciones y la carga inicial, `psql -d carga -f scripts/carga/llenar.sql`, la API contra esa base y `node scripts/carga/cien.mjs 100 http://127.0.0.1:3000`. Falla si algo no contesta bien o si 1 de cada 20 pedidos tarda más de un segundo.

## 2. Instalación

`pnpm install --frozen-lockfile`. La deuda de lockfile por lucide-react (#238) quedó **RESUELTA**: lockfile regenerado y CI con frozen-lockfile desde los PRs #354/#355 (EV-066 re-anclada, ver `docs/EV_NUMERACION_F0C1.md`).

## 3. Base de datos

- **Migraciones**: las migraciones de `packages/db/prisma/` se aplican con el runner documentado en `packages/db/package.json`; en CI corren desde cero contra PostGIS real en cada corrida.
- **Seed**: `db:seed` — cadena idempotente de SQL (`ON CONFLICT DO NOTHING`). Re-ejecutar es seguro (acreditado por tests de idempotencia). Timeout: la cadena tarda — los tests usan ≥30 s.
- **Producción**: `db:seed:limpia`, nunca `db:seed` (trae datos de ejemplo). Ver `docs/OPERACION/CARGA-INICIAL-LIMPIA.md`.
- **Entorno limpio**: migrar desde cero + `db:seed` (es exactamente lo que hace CI).

## 4. Levantar servicios

- **Para programar**: `pnpm --filter @delocalsoy/api dev` y `pnpm --filter @delocalsoy/worker dev`. Corren con tsx, sin compilar.
- **En producción (7.1)**: compilados y solo con Node 20 o más. Así los corren `Recorridos` y el job `vertical` en cada PR.
  1. `pnpm install --frozen-lockfile`, `pnpm --filter @delocalsoy/db db:generate` y `pnpm --filter "@delocalsoy/api..." --filter "@delocalsoy/worker..." build`.
  2. API, desde `apps/api`: `node --conditions=compilado --enable-source-maps dist/server.js`. Worker, desde `apps/worker`: lo mismo con `dist/index.js`. Sin `--conditions=compilado` no arranca: busca los paquetes sin compilar. En el servidor, siempre `node` directo: con `pnpm start` el aviso de apagado llega a pnpm y la API queda viva. Lo que los corra tiene que volver a levantarlos si se caen: el worker se cae si Redis no contesta justo al arrancar.
  3. Compilados, `NODE_ENV` es `production` si falta o está vacía; con otro valor, las claves no se comprueban. Si falta o está mal `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `SEGUNDO_PASO_KEY` o `TITULARES_KEY` (las tres claves, de 32 caracteres o más), la API no arranca y anota cuáles en `api_sin_configurar`. El worker pide las dos direcciones (`worker_sin_configurar`).
  4. La API escucha solo en la propia máquina. Si el proxy está en otra, `HOST=0.0.0.0`.
  5. Para apagarlos, `SIGTERM`: terminan lo que están haciendo, hasta 8 segundos, y anotan `api_detenida` y `worker_detenido`. Si no llegan, salen con error. Lo que el worker deje a medias lo retoma al volver.
  6. Equipo y segundo paso, en el servidor: desde `apps/api`, `node --conditions=compilado dist/equipo.js dar <correo> moderador` o `sacar <correo>`, y `node --conditions=compilado dist/segundo-paso.js permiso <id>` o `quitar <id>`.
- `REDIS_URL` con contraseña o cifrado (`rediss://`) todavía no se puede usar: el cliente propio no los manda, y el arranque lo avisa. El Redis va en la red privada.
- **Worker**: `WORKER_INTERVAL_MS` es cada cuánto mira (CI: 500). Tres consumer groups: `core004-worker`, `vig003-kpi`, `vig006-rag-index`.
- **Web**: dev server de Vite en puerto 3000; build con `tsc -b` estricto (un import sin uso en un test rompe el build — TS6133).

## 5. Flujo vertical E2E

`apps/api/scripts/flujo-vertical-e2e.ts` — 33 checks: registro → login → alta → sello en `events_raw` → publicación a Redis Streams → proyección exactly-once → lectura bbox → auditoría + ciclo completo de reportes (alta, duplicados sugeridos, moderación justificada, historial, `/mios`). Corre contra PostGIS/Redis reales con el worker vivo; es el mismo script del job `vertical` de CI.

## 6. Diagnóstico de eventos

- Estado del stream: `XINFO GROUPS events:raw` (lag por consumer group).
- Un evento no proyectado: verificar `event_projections` y los logs del worker.
- Deuda declarada: sin reconciliador de eventos previos al consumer group o con Redis caído (AUD-08, #103) y sin health detallado con `projection_lag` (mejora A1, hoja M1).

### Que avise al teléfono cuando algo falla (7.6)

- `GET /api/health/vigilancia` contesta 200 si todo anda y 503 si algo falla, con los nombres: `base`, `redis`, `procesador` (el worker no da señales hace 5 minutos), `atraso` (algo guardado hace más de 10 minutos que el worker no tomó), `errores` (5 errores 500 en 10 minutos) o `tarea_…` (una tarea del worker que falla hace 10 minutos o más). No usarla para que el servidor decida reiniciar la API: para eso, `/api/health`.
- El vigía es un programa aparte que la mira cada minuto y avisa. Después de compilar, `node apps/worker/dist/vigilar.js`. Ese archivo solo alcanza: no usa la base, Redis ni otros paquetes, y se puede copiar a otra máquina con Node 20 o más.
- Variables: `VIGIA_API` (la dirección de la API), `VIGIA_AVISOS` (el tema de ntfy, `https://ntfy.sh/<tema>` o uno propio), `SITIO_WEB` si además tiene que mirar que abra la página, y `VIGIA_AVISOS_CLAVE` si el tema pide clave. Si falta alguna de las dos primeras, no arranca.
- En el teléfono: la aplicación ntfy, suscripta al mismo tema. Al arrancar el vigía tiene que llegar «Empecé a mirar». **Quien sabe el nombre del tema lee los avisos y puede mandar falsos**: que sea largo y al azar (`openssl rand -hex 16`), y no subirlo al repositorio, que es público.
- Avisa a la segunda lectura mala seguida; con 5 lecturas malas sueltas en media hora («falla de a ratos»); cuando se suma otra falla o vuelve una que se había ido; cada 3 horas mientras siga; y cuando lleva 5 lecturas buenas.
- Una misma falla suena a lo sumo cada 3 horas: en el medio, el aviso llega callado. `errores` nunca suena, porque la puede provocar un extraño con pedidos raros.
- Si no pasa nada avisa una vez por día: **si un día no llega, el que se cayó es el vigía.** Si hubo lecturas malas sueltas, lo dice en lugar de «todo anda». Los avisos no llevan datos de personas.
- «Volvió a andar» después de un `atraso` puede querer decir que pasaron 24 horas: lo que quedó sin tomar desde antes ya no se cuenta. Mirarlo con la sección de arriba.
- La comparación semanal de fotos no avisa: queda en los registros, en `fotos_comparadas`.
- Ponerlo en otra máquina que la plataforma: si se apagan las dos, no avisa nadie.
- Falta, para cuando haya servidor: dónde corre el vigía, y sumar el respaldo diario (7.5), el disco y la memoria.

## 7. Backups

NO IMPLEMENTADO (v0.1). Política objetivo (mejora D3): backup diario de Postgres + simulacro de restauración documentado. `events_raw` es la única fuente de verdad — el backup de Postgres ES el backup de la plataforma.

**Al restaurar una copia vieja** vuelven las cuentas borradas después de esa copia. Antes de pisar la base, guardar los `id` de `usuarios` que existen en ese momento. Después de restaurar y antes de abrir, borrar de la copia las cuentas que no estén en esa lista (EV-338). Si la base se perdió y no hay lista, no se puede saber cuáles eran: el sello `system.cuenta` con acción `borrada` dice cuándo hubo una baja, no de quién.

## 8. CI caído / restauración de Actions

- **CI RESTAURADA el 2026-11-01** (bloqueo de spending 2026-10-15 → 2026-11-01 resuelto). La cascada de 31 PRs de `docs/MANTENIMIENTO.md` §3 se mergeó con CI verde tras la restauración.
- Protocolo ante un nuevo bloqueo: re-run de jobs desde la UI o push trivial por rama (evento synchronize); vaciar la cascada antes de abrir frentes nuevos (regla 2 de `docs/MANTENIMIENTO.md`).
- Diagnóstico: si los checks mueren en ~2–3 s sin arrancar runner, el bloqueo persiste — re-programar y NO forzar merges (R15).

## 9. Reglas de emergencia

Nunca merge sin CI verde (R15). Nunca simular datos (R15). La cascada de merge vive en `docs/MANTENIMIENTO.md` §3.
