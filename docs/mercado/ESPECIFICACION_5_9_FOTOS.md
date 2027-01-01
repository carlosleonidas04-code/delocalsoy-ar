# Especificación del paquete 5.9 — Fotos

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 25-dic-2026 |
| Base | `main @ 810d46a`, con las especificaciones del 5.8, 5.10, 5.11 y 5.17 adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-3, 7, 23, 24, 26 y 33 |
| Pantallas | No tiene una propia. Toca «Cargar una oferta» y «Mi cuenta para cobrar» (`../pantallas/FICHAS_PANTALLAS_MI_COMERCIO.md`), «Un producto» y «La vidriera de un comercio» (`FICHAS_PANTALLAS_MERCADO.md`) |
| Ventana | Desde el 1-feb-2027. La parte A, el guardado, no depende de ningún otro paquete |

## 1. Qué cambia para la persona

- **Quien vende** suma hasta 3 fotos a cada oferta desde el teléfono y cuenta qué se ve en cada una.
- **Quien compra** ve lo que compra. Quien usa lector de pantalla lo escucha.
- **Nadie** puede sacar de una foto dónde se tomó.

Tres ideas ordenan todo: la foto que llega nunca se guarda, se guarda otra hecha de nuevo; el lugar donde están guardadas no se ve desde afuera; y una foto sin oferta se borra sola.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| `merchantProductImageUpload.ts` achica la foto en el teléfono y la manda a `/api/merchant-products/photos` | Esa ruta no existe y la D-MA-1 dice que no se construye. La foto queda solo en el teléfono |
| El teléfono le saca la ubicación, el servidor no la mira | Quien manda la foto sin pasar por la pantalla la publica con la ubicación adentro (D-MA-33) |
| `sw.js` guarda para siempre en el teléfono todo lo que no empieza con `/api/` | Una foto retirada se seguiría viendo |
| La política de contenido solo deja imágenes del propio sitio y del IGN | Está bien así: las fotos tienen que salir del propio sitio |

## 3. Dónde se guardan

El servidor propuesto en el plan es Render, y [su página de regiones](https://render.com/docs/regions) no ofrece un depósito de archivos. Hace falta uno aparte.

**No se contrata ninguno ahora.** La DH suspendió los gastos el 24-dic-2026, servidor incluido. Se programa y se prueba con una carpeta local, y el país y el proveedor los elige la DH cuando retome el tema. Esta especificación no da ninguno por decidido. La tabla queda como referencia, con los precios vistos en diciembre de 2026.

| Opción | Dónde queda | Precio de lista | Qué se gana o se pierde |
|---|---|---|---|
| Hetzner Object Storage | Falkenstein o Núremberg, Alemania | [€ 6,49 por mes](https://www.hetzner.com/storage/object-storage/pricing/) sin impuestos, con 1 TB guardado y 1 TB de salida | Es una empresa alemana y sobra lugar. Suma un proveedor |
| Cloudflare R2 | Se puede limitar a la Unión Europea, no a un solo país. Falta confirmarlo al contratar | [Gratis hasta 10 GB](https://developers.cloudflare.com/r2/pricing/index.md), después USD 0,0185 por GB y por mes desde enero | Más barato al principio. Es una empresa de Estados Unidos |
| Disco del servidor | Donde esté el servidor | Sin comprobar | No suma proveedor. Ata las fotos a una sola copia de la API |

- Entra todo: 100 comercios con 200 ofertas y 3 fotos son 60.000 fotos, unos 15 GB. Es una cuenta nuestra, con 250 KB por foto.
- El programa usa el protocolo S3, que tienen los dos primeros. Cambiar de proveedor es cambiar cuatro variables y copiar los archivos.
- Este gasto no está en los USD 66 por mes del plan de lanzamiento, y tampoco está aprobado.
- El que se elija entra en la lista de la D-MA-24, con su contrato.

El depósito es **privado**. Nadie entra directo: cada foto sale por la API.

## 4. Cómo entra una foto

1. **En el teléfono.** Se achica a 1600 píxeles y se vuelve a armar. Sirve para gastar menos datos, no para la seguridad: el servidor no confía en eso.
2. **Llega.** `POST /api/comercios/:id/fotos`, una por pedido, hasta 3 MB. Ese tope vale solo en esta ruta.
3. **Se mira qué es.** Por los primeros bytes, no por el nombre ni por lo que dice el pedido. Entran JPG, PNG y WebP. No entran SVG, GIF ni PDF.
4. **Se arma de nuevo.** Con `sharp`: gira según la cámara, descarta todo lo que no es imagen y guarda dos medidas en WebP, de 1200 y 400 píxeles de ancho como mucho. Tope de 24 millones de píxeles y de 10 segundos.
5. **Se comprueba el resultado.** Si el archivo nuevo todavía tiene EXIF, XMP o IPTC, no se guarda y es un error nuestro.
6. **Se guarda** con un nombre al azar, sin el comercio ni la oferta adentro.

La foto que llegó vive solo en la memoria mientras se procesa. No toca el disco, el depósito ni los registros. Se procesa de a una por copia de la API; si hay cola, contesta 503 y el teléfono prueba de nuevo.

**Las de iPhone.** El formato HEIC lo abre el teléfono y lo manda como JPG. Si no puede: «No pudimos leer esa foto. Probá con otra».

**Qué se ve en ella.** Contarlo es obligatorio, de 3 a 200 letras, y pasa el control del 5.13. Sin eso la oferta no se publica.

**Lo que no se promete.** El programa no reconoce caras, patentes, teléfonos ni alias escritos en una foto. La pantalla lo pide antes de subir, cualquiera puede avisar (5.13) y quien modera tiene la lista de las fotos nuevas, de la más reciente a la más vieja. Mirarla no frena la publicación.

## 5. Datos

### `fotos`

| Campo | Qué guarda |
|---|---|
| `id` | Al azar. Es lo único que aparece en la dirección |
| `uso` | `oferta`. De acá salen quién puede subir, los topes, si se revisa antes y quién la ve. El 5.11 suma `problema`, que no es público, y la ola 3 puede sumar `reporte` |
| `activo_id`, `producto_id`, `orden` | De quién es. `activo_id` es obligatorio solo si el uso es de un comercio. `producto_id` queda en `null` hasta que se publica la oferta |
| `que_se_ve` | El texto |
| `ancho`, `alto` | Para que la pantalla no salte al cargar |
| `estado` | `suelta`, `en_revision`, `puesta`, `oculta` o `borrada`. Una oferta no pasa por `en_revision`: verse en el momento vale solo para ese uso |
| `creada_en`, `borrar_en` | |

No guarda el nombre del archivo, el modelo del teléfono ni quién la subió.

**Cuánto se guarda.**

| Foto | Hasta cuándo |
|---|---|
| Suelta, nunca puesta en una oferta | 24 horas |
| Sacada o reemplazada por el comercio | Se deja de ver en el momento y se borra en la hora |
| De una oferta retirada | 90 días, por si vuelve |
| Oculta por un aviso | Hasta que se decide |
| Del comercio que se da de baja | Se borra con la baja |

Una tarea del worker borra los archivos y recién después marca la fila. Si el depósito no contesta, prueba de nuevo. Una vez por semana compara los archivos con las filas y anota lo que sobra o falta.

**Sin copia de respaldo al abrir.** Si el depósito se perdiera, las ofertas siguen con el dibujo del rubro y el comercio sube las fotos otra vez. A cambio, lo borrado se borra de verdad y no queda 35 días en una copia.

## 6. Cómo sale una foto

`GET /api/fotos/:id/:medida`, sin cuenta.

- La API mira la fila antes de cada entrega. Suelta, en revisión, oculta o borrada, 404. La suelta la ve solo quien la puede poner, y la que está en revisión, además, quien modera.
- `Cache-Control: public, max-age=3600`: una foto ocultada puede tardar hasta una hora en irse de un teléfono que ya la vio. Se dice en el RUNBOOK.
- `Content-Type` fijo en `image/webp`, `X-Content-Type-Options: nosniff` y `Content-Disposition: inline`.
- Al empezar con `/api/`, `sw.js` no la guarda. La política de contenido no cambia.
- Los listados piden la de 400 píxeles y la cargan recién al acercarse. Con el ahorro de datos del teléfono prendido se ve el dibujo del rubro y un botón «Ver la foto».
- La oferta pública suma `fotos: [{ id, que_se_ve, ancho, alto }]`. Nunca la dirección del depósito.

## 7. El QR de la cuenta para cobrar

La ficha deja subir un QR. Guardarlo como imagen abre un agujero: puede llevar a otra cuenta que la comprobada, y a simple vista no se nota.

- El servidor lee el QR, guarda **el texto que tiene adentro** y descarta la imagen. La pantalla lo dibuja de nuevo.
- Es parte de la cuenta: cargarlo o cambiarlo pide el código, avisa, tarda 24 horas y vuelve a comprobarse (5.7 §4).
- Quien modera lo lee con una billetera y mira a nombre de quién sale, sin pagar. Si no es quien vende, no coincide.
- Si adentro hay un enlace, tiene que estar en la lista de medios de cobro. La lista empieza vacía (5.7 §6), así que al principio esos QR no entran.
- Si no se puede leer: «No pudimos leer ese QR. Sacale una foto de cerca, sin brillo».
- Se muestra en los mismos casos que la cuenta: solo en un pedido aceptado.

El texto va en `comercio_cuentas_cobro.qr_texto` y se vacía junto con `valor`.

## 8. Rutas

Las escrituras usan `registrar()`, piden sesión y preguntan `esTitular` a la base.

| Ruta | Quién | Reglas |
|---|---|---|
| `POST /api/comercios/:id/fotos` | El titular | §4. 60 por día y 10 sueltas a la vez por comercio. Devuelve el `id` |
| `PATCH /api/fotos/:id` | El titular | Qué se ve en ella |
| `DELETE /api/fotos/:id` | El titular | Deja de verse en el momento |
| `POST` y `PATCH` de la oferta (5.8) | El titular | Suman `fotos`, hasta 3 en orden. Todas tienen que ser de ese comercio |
| `GET /api/fotos/:id/:medida` | Cualquiera | §6 |
| `PUT /api/comercios/:id/cuenta-cobro` (5.7) | El titular | Suma el QR, §7 |
| `GET /api/gestion/fotos-nuevas` | Moderación | Las de los últimos 7 días. Sacar una lleva motivo y usa la decisión del 5.13 |

Cambiar las fotos de una oferta a la vista vale en el momento y no toca la promoción ni el precio.

**Variables nuevas:** `FOTOS_ENDPOINT`, `FOTOS_DEPOSITO`, `FOTOS_CLAVE` y `FOTOS_SECRETO`. Sin ellas la ruta da 503, el botón no aparece y todo lo demás sigue. La clave sirve solo para ese depósito. Para programar y probar se usa una carpeta local con las mismas funciones. En producción esa carpeta no se acepta.

**Sellos.** `producto.fotos` (nuevo): `producto_id`, cuántas hay. Va en `TIPOS_SOLO_CONTEO`. Nunca lleva el `id` de la foto ni el texto.

## 9. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | El guardado: tabla, depósito, rearmar, entregar, borrar y las variables. Una tabla de usos dice los permisos y los topes de cada uno | Nada para programarla. Para prenderla en producción, el depósito contratado |
| B | El uso `oferta`: subir siendo titular, el botón en «Cargar una oferta» y las fotos en la oferta. Se retira `merchantProductImageUpload.ts` | A, 5.7, parte A, y 5.8, parte B |
| C | «Fotos nuevas» para quien modera y ocultar por aviso | B y 5.13, parte B |
| D | El QR. No usa el depósito | 5.7, partes B y D |

La parte A es el mismo trabajo que el paquete 7.10, «Guardado de fotos», de la ola 7: se hace una sola vez y cierra los dos. Sirve también para las fotos de «se arregló» de la ola 3, que se revisan antes de publicarse y esperan su propia decisión (D-O3-7). Acá no se programan: solo no se les cierra la puerta.

Las fotos en la portada y en «Un producto» las pone el 5.10. Las de un problema, el 5.11.

## 10. Listo cuando

Quien no lo programó intenta cada uno de estos ataques y ninguno funciona. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Subir directo al servidor una foto con ubicación, en JPG, PNG y WebP | Se baja la publicada y no tiene ningún dato adentro |
| 2 | Mandar un SVG con código, un HTML o un PDF con nombre `foto.jpg` | 400. No se guarda nada |
| 3 | Mandar una imagen de pocos bytes que se abre en miles de millones de píxeles | 400, y la API sigue contestando |
| 4 | Mandar 50 fotos a la vez | De a una. Las demás, 503. La API sigue contestando |
| 5 | Poner en una oferta propia la foto de otro comercio | 403 |
| 6 | Borrar o cambiar el texto de una foto ajena | 403 |
| 7 | Entrar directo al depósito, con y sin el `id` | Rechazado |
| 8 | Pedir una foto suelta, en revisión, oculta o borrada | 404, igual que una que no existe |
| 9 | Sacar una foto y mirar el depósito a la hora | El archivo no está |
| 10 | Saber de qué comercio es una foto por su dirección | No se puede |
| 11 | Subir un QR que lleva a otra cuenta | No se ve hasta que una persona lo comprueba |
| 12 | Cambiar solo el QR, sin código | 401 |
| 13 | Cortar el depósito mientras se borra | La foto ya no se ve y el archivo se borra cuando vuelve |

Además, accesibilidad AA de lo que cambia a 390 y 360 px, en claro y oscuro, y la primera carga sigue debajo de 170 KB.

## 11. Lo que hay que corregir en las pantallas

1. **«Cargar una oferta»:** el borrador no guarda las fotos. Falta decirlo: «Las fotos no se guardan en el borrador».
2. **«Mi cuenta para cobrar»:** el QR también espera la comprobación y las 24 horas. Faltan ese estado y el de «no pudimos leerlo».
3. **«Fotos nuevas»** para quien modera: no está dibujada.

## 12. Lo que decide la DH al firmar

1. **Se programa con una carpeta local y no se contrata nada** hasta que la DH retome los gastos. Sin depósito, la plataforma anda y el botón de fotos no aparece (§3 y §8).
2. **Una foto se ve en el momento**, sin que nadie la mire antes. Quien modera tiene la lista de las nuevas (§4).
3. **No hay copia de respaldo de las fotos** al abrir (§5).
4. **Los plazos:** 24 horas para una suelta y 90 días para las de una oferta retirada (§5).
5. **Del QR se guarda lo que dice, no la imagen**, y se comprueba igual que la cuenta (§7).

Para el abogado, sin frenar este paquete: si hay fotos que, después de sacarlas, hay que conservar para una denuncia, y por cuánto tiempo.

## 13. Cómo quedó el guardado, la parte A (EV-351)

Cierra también el paquete 7.10. Todavía no se ve nada en la pantalla: el botón de fotos y ponerlas en una oferta llegan con la parte B, después del 5.8. Lo que cambió al programarlo:

- **Subir, contar qué se ve y sacar** entraron en esta parte. Sin eso los ataques del §10 no se pueden probar de verdad. Una foto que se sube queda suelta, no la ve nadie más y a las 24 horas se borra.
- **Quien no es titular recibe 404,** no 403: es lo que contestan las demás rutas de un comercio. Así tampoco se sabe si la foto existe.
- **Una foto se ve solo si su oferta y su comercio se ven.** Con la oferta pausada o el comercio sacado, su foto da 404, sin tener que cambiarle el estado.
- **Primero se anota la foto, ya marcada para borrar, y después se guardan los archivos.** Si algo se corta en el medio, el worker sabe qué limpiar.
- **El alto también tiene tope,** 2400 píxeles, para que no entre una tira larguísima.
- **Una foto oculta por un aviso no la puede sacar quien vende, ni cambiarle el texto,** hasta que se decide (409).
- **Dos plazos del §5 quedan para la parte B:** borrar a los 90 días la foto de una oferta retirada, y borrar con la baja la de un comercio que se da de baja. Hoy ninguna foto puede estar en una oferta, y falta anotar desde cuándo una oferta está retirada. La parte B no está lista sin esos dos, cada uno con su prueba.
- **Si el comercio cambia de titular,** las que quedaron sueltas se borran: eran borradores de otra persona.
- **El worker** borra cada 10 minutos. Compara el depósito con la base al arrancar y una vez por semana, y anota cuántos archivos sobran o faltan. No los borra solo.
- **Si el depósito está mal puesto,** la foto no figura borrada: queda pendiente y el worker prueba de nuevo.
- **Una foto suelta no deja sello:** todavía no es nada público. `producto.fotos` llega con la parte B.
- **Variables:** las cuatro del §8, más `FOTOS_CARPETA` para programar y probar, y `FOTOS_REGION` si el proveedor la pide. La carpeta no se acepta con `NODE_ENV=production`.
- **Dos programas nuevos:** `sharp`, que rearma la foto, y `aws4fetch`, que firma los pedidos al depósito.

De los ataques del §10 quedan como prueba el 1 al 4, el 6 al 10 y el 13. El 5 es de la parte B, y el 11 y el 12, de la D. No se probó contra un depósito real, porque no hay ninguno contratado: se probó contra uno de mentira que habla el mismo protocolo.
