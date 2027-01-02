# Recorridos automáticos

La plataforma entera (base, API, worker y web, compilados) recorrida como la usa una persona en su
celular, a 390 px. Corre sola en cada PR: `.github/workflows/recorridos.yml`.

## Qué mira

- **`alfa.spec.ts`**: las tres tareas de `docs/operativa/OP-R3-protocolo-alfa.md`, desde Iglesia,
  Caucete y Capital. Abrir, reportar con ubicación, crear la cuenta y ver «Recibido».
- **`murales.spec.ts`**: un mural de punta a punta, con fotos: lo suma un vecino, lo aprueba la
  moderación, lo reclama quien lo pintó, lo confirman, le dan las gracias, le escriben y contesta.
- **`ofertas.spec.ts`**: quien vende carga una oferta, la deja en borrador, la publica, la cambia y
  la retira; y un cambio que pide revisión espera sin sacar la que se ve.
- **`correo.spec.ts`**: crear la cuenta, confirmar el correo, perder la contraseña, recuperarla y
  cambiar el correo, con los enlaces que el worker manda a un servidor de correo de prueba (`correo.mjs`, cifrado).
- **`accesibilidad.spec.ts`**: todas las pantallas de `apps/web/src/rutas.ts`, en claro y en
  oscuro. Sin fallas de WCAG 2.2 A y AA que axe pueda ver, sin desborde de ancho, sin errores de
  la página, sin respuestas de error y sin quedar en «No encontramos…».
- **`vigilancia.spec.ts`**: la API ve que la base, Redis y el worker andan.
- **`sin-conexion.spec.ts`**: con una sola visita, la plataforma abre sin conexión. Solo en Chromium.

En GitHub se recorre también con WebKit, el motor de Safari, en claro.

## Cómo correrlo

Con una base de prueba en esta máquina, migrada y con las semillas (`db:deploy` y `db:seed`), y Redis:

```
export DATABASE_URL=… REDIS_URL=…
pnpm --filter @delocalsoy/recorridos exec playwright install chromium   # la primera vez
pnpm --filter @delocalsoy/recorridos recorrer
```

Con `CON_SAFARI=1` suma WebKit. Compila, levanta y apaga solo la API (3301), el worker y la
web (3300), como en producción. Carga tres
cuentas y los datos de prueba, por eso se niega a correr contra una base que no sea local.

## Al sumar una pantalla

`PANTALLAS` pide una entrada por cada ruta: sin ella, no compila. Se pone la dirección y con qué
cuenta se abre. Si necesita un dato, se carga en `preparar.ts`.

## Lo que no mira

- Una ruta que la web pide en todas las pantallas y la API no tiene: `/api/modelo-federado`. Está
  en `NO_EXISTEN`; al arreglarla, se saca.
- La maqueta interna (`#lab`): se abre y no tiene que dar errores, pero no cumple la norma y en
  Safari se va 739 px de ancho. Está pendiente.
- Estados que aparecen al tocar (un diálogo, un formulario con errores), salvo los de la alfa.
- Que los botones midan 44 px, el orden del teclado y si lo que se lee se entiende: eso sigue a
  mano, según `docs/OPERACION/COMPUERTA-AA.md`.
- Un celular de verdad y un lector de pantalla.
