# Especificación del paquete 5.8 — Mi comercio: publicar al instante y promociones

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 25-dic-2026 |
| Base | `main @ e2f5854`, con las especificaciones del 5.7, 5.13, 5.19 y 5.20 adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-1, 2, 4, 6, 15, 16, 18, 26, 32 y 37 |
| Pantallas | Aprobadas, en `../pantallas/FICHAS_PANTALLAS_MI_COMERCIO.md`: «Mi comercio · resumen», «· ofertas» y «· ficha», «Cargar una oferta», «Qué querés ofrecer», «Una promoción», «Armar mi vidriera» e «Historial de una ficha». «Mis comercios» está dibujada y va en el #1149. Los textos salen de ahí, con los cambios del §11 |
| Ventana | Después del 5.7 y de la parte A del 5.13 |

## 1. Qué cambia para la persona

- **Quien vende** publica, cambia el precio y retira en el momento, sin pedir permiso ni explicar por qué. Pone promociones que se apagan solas.
- **Quien compra** ve el precio final, qué pasa si se arrepiente y un precio tachado que es cierto.
- **Quien modera** deja de aprobar cada oferta. Mira solo lo que frenó el control del 5.13.

Tres ideas ordenan todo: decide el servidor quién publica en el momento; el precio que se ve se calcula en un solo lugar; y nada que venza depende de que alguien se acuerde de apagarlo.

Este paquete no arma la portada ni el buscador (5.10), no recibe pedidos (5.11), no sube fotos (5.9) y no guarda turnos de atención (5.17).

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| Toda oferta nace en `propuesto`, también la del titular comprobado | La D-MA-1 no se cumple |
| `PATCH /api/productos/:id` exige una justificación de 10 letras | La D-MA-1 dice sin motivo |
| La misma ruta deja que la moderación reescriba el nombre y el precio de una oferta ajena | Lo publicado obliga al comercio (ley 24.240, artículo 8). Nadie más puede escribirlo por él |
| `productos` guarda nombre, categoría, temporada, precio y fechas | Faltan la unidad, el precio sin impuestos, el arrepentimiento, el estado de hoy, la descripción y más (D-MA-16 y D-MA-18) |
| El precio tiene un tope de $ 1.000.000 | Una heladera o una moto usada no entran |
| No queda registro de los precios anteriores | No hay de dónde sacar el tachado (D-MA-2) |
| El teléfono de quien vende no se guarda | No se puede mostrar el WhatsApp (D-MA-6) |
| «Dejar de ser titular» no tiene ruta para un titular ya comprobado | Está en la ficha aprobada y el 5.7 no la incluye |

La semilla carga 0 productos: las columnas nuevas no obligan a convertir datos.

## 3. Datos

### `productos`: columnas nuevas

Sigue habiendo un solo catálogo (D-MA-1).

| Campo | Qué guarda |
|---|---|
| `tipo` | `producto`, `comida` o `trabajo`. Una clase y un alquiler llegan con sus paquetes (§4) |
| `descripcion` | Hasta 600 letras |
| `unidad` | `kilo`, `litro`, `metro`, `unidad`, `docena`, `hora` o `trabajo` |
| `contenido_cantidad`, `contenido_medida` | Cuánto trae, si se vende por unidad o por docena: 500 y `g`, 1 y `l`. Opcional |
| `sin_cargo` | `true` solo si se eligió. Un precio vacío no es «sin cargo» |
| `precio_sin_impuestos_centavos` | Obligatorio si hay precio |
| `arrepentimiento` | `tiene` o `no_tiene`, y la causa: `se_echa_a_perder`, `a_medida` o `personal` |
| `condicion` | `nuevo`, `usado` o `se_consume`. `null` en un trabajo |
| `cuotas` | Cantidad, monto y costo financiero total anual, o `null` |
| `formas` | `en_el_local`, `lo_llevo` y `por_encargo`, con la anticipación |
| `grande` | No entra en una moto |
| `hoy`, `hoy_confirmado_en` | `disponible`, `a_pedido`, `no_hay` o `null` («Prefiero no decirlo»), y desde cuándo |
| `se_hace_en` | Lo que elige el comercio, o `null` |
| `detalle` | Lo propio de cada tipo, validado por el contrato según `tipo`. Nunca un campo libre que el contrato no conozca |
| `version` | Sube en cada cambio. Evita que dos teléfonos se pisen |
| `clave_alta` | Número que arma el teléfono al abrir el formulario. Único por comercio: tocar «Publicar» dos veces deja una sola oferta |

`detalle` lleva, para `comida`: para qué día es, hasta qué hora se pide y qué contiene. Para `trabajo`: cómo se cobra, qué incluye y hasta dónde va.

El tope del precio pasa a $ 20.000.000. Es lo que entra en la columna de hoy (`Int`, 21,4 millones en centavos) sin cambiarla de tipo.

### Tablas nuevas

| Tabla | Campos | Reglas |
|---|---|---|
| `oferta_precios` | `id`, `producto_id`, `precio_centavos`, `desde`, `hasta` | La escribe la misma transacción que publica o cambia el precio. Guarda solo el tiempo en que la oferta estuvo a la vista. No la escribe ninguna ruta aparte |
| `promociones` | `id`, `producto_id`, `forma` (`precio`, `llevas_pagas`), `precio_centavos`, `lleva`, `paga`, `limite` (60 letras), `precio_antes_centavos`, `desde`, `hasta`, `apagada_en`, `creada_en` | Una sola sin terminar por oferta. `precio_antes_centavos` lo calcula el servidor al publicarla |
| `comercio_contacto` | `activo_id`, `telefono`, `mostrar_whatsapp` | Tabla aparte: no se junta con `comercio_ficha` en ninguna lectura pública |
| `comercio_vidrieras` | `activo_id`, `destacadas` (hasta 3), `toldo`, `frase` (80 letras), `frase_hasta` | |

**Cuánto se guarda.** Los precios y las promociones, 3 años, porque respaldan un reclamo. El teléfono, hasta que se saca o la persona deja de ser titular. La frase se vacía al vencer.

### Un solo lugar para el precio de hoy

Una vista de la base, `ofertas_publicas`, devuelve cada oferta que se puede ver con el precio de hoy, el tachado, la promoción, el precio por kilo, litro o metro y si está confirmada. La leen todas las rutas públicas, y después el buscador (5.10) y el pedido (5.11). Ninguna vuelve a hacer la cuenta. Así una promoción vencida se apaga en todas las pantallas a la vez, sin tarea programada.

Las fechas se cuentan con el día de San Juan (UTC-3): «hasta el 20» vale hasta las 23:59 del 20.

## 4. Publicar y cambiar

**Quién.** `POST /api/activos/:id/productos` sigue siendo la única entrada y el servidor decide:

| Quién carga | Qué pasa |
|---|---|
| Titular comprobado y `faltaParaPublicar` vacío | Pasa el control del 5.13. Si no encuentra nada, sale en el momento; si no, espera revisión |
| Titular comprobado, pero falta algo | 409 con la lista de lo que falta. No se guarda: el borrador sigue en el teléfono |
| Otra persona, en un comercio | `propuesto`, como hoy |
| Activos que no son comercios | Todo como hoy |

La respuesta dice cuál de los dos caminos tomó. La pantalla nunca lo supone.

**Qué hace falta.** Nombre, tipo, al menos una forma de conseguirlo, arrepentimiento y, si es un producto, condición. Con precio, también la unidad y el precio sin impuestos, que no puede ser mayor que el final. Sin precio se publica «a consultar» y no se puede pedir.

**Lo que la pantalla no pregunta y el servidor completa.** Una comida queda como `se_consume` y sin arrepentimiento por `se_echa_a_perder`. Un trabajo queda con arrepentimiento. El [artículo 1116](https://codigocivilonline.com.ar/articulo-1116/) del Código Civil y Comercial deja afuera lo hecho a medida y lo que se deteriora rápido, no los servicios en general.

**Precio por medida** (D-MA-16). La [resolución 4/2025](https://www.argentina.gob.ar/normativa/nacional/resoluci%C3%B3n-4-2025-408455/texto), artículo 2, pide mostrar cuánto sale el kilo, el litro o el metro. Si la unidad ya es una de esas, no se repite. Si se vende por unidad o por docena y hay contenido, la vista lo calcula; hasta 50 g o ml, por cada 10. Si no hay contenido, la pantalla lo pide con un aviso y no frena la publicación: un corte de pelo o una silla no lo llevan.

**Cambiar.** `PATCH /api/productos/:id` deja de pedir justificación al titular. Corre el mismo control. La moderación ya no edita ofertas de un comercio con titular: pide un cambio, pausa o saca (5.13). Con una promoción sin terminar no se cambian el precio ni la unidad: primero se apaga.

**Retirar y volver.** Retirar la saca en el momento y apaga su promoción. Volver a publicarla pasa otra vez por el control. Lo que sacó la moderación no vuelve por acá.

**Cómo está hoy.** Se guarda con un toque. A los 15 días sin confirmar, la vista dice «Sin confirmar» y la oferta sigue a la vista. Publicar y editar también confirman. «Hoy no hay» queda hasta que el comercio lo cambie: la plataforma no supone que volvió a haber.

**Comida para hoy.** «Hoy» y «Mañana» se guardan como una fecha. Pasada la hora, la oferta deja de salir en los listados. En «Mis ofertas» queda el botón para publicarla de nuevo con un toque.

**Lo que ya terminó.** Una oferta con fecha «hasta» vencida deja de salir en los listados y no se puede pedir. Quien entra por un enlace viejo lee cuándo terminó. Hoy sigue en los listados marcada como vencida.

**Las que cargó otra persona antes.** Cuando alguien comprueba que es titular, esas ofertas aparecen en «Mis ofertas» para completar o retirar. Hasta que las completa no se pueden pedir.

**Límites.** 200 ofertas a la vista por comercio, 50 altas por día y 200 cambios por día. Son constantes en un archivo.

**Qué tipos al abrir.** Producto, comida y trabajo. Los turnos, las clases y los alquileres van después (ADR-095 §6): sus botones no aparecen hasta que su paquete pueda reservarlos. Lo mismo «Con turno» y «En una compra entre varios».

**La matrícula.** Se abre con oficios que no la necesitan (D-MA-37) y nadie está encargado de comprobarla. El campo no aparece hasta que se sume el primer oficio que la pide.

## 5. Promociones

- Solo el titular comprobado, sobre una oferta a la vista y con precio, y una por vez en cada oferta.
- La fecha de fin es obligatoria. Dura 30 días como mucho y se puede dejar lista hasta 30 días antes.
- Un precio más bajo, o llevar más y pagar menos: de 2 a 12, y siempre se paga al menos una.
- El precio sin impuestos de la promoción sale solo, en la misma proporción que el de siempre.
- Mientras dura un precio más bajo no se muestran las cuotas: están calculadas sobre el otro precio.
- El límite es un texto y pasa el control. Si habla de un sorteo, una rifa o un premio, 400: no se ata a una compra (D-MA-2).
- Se publica con la frase que manda la [resolución 446/2025](https://www.boletinoficial.gob.ar/detalleAviso/primera/333879/20251103), artículo 1, y el enlace a «Datos de quien vende», también cuando se comparte.
- Apagarla vuelve al precio de antes en el momento. Un pedido ya hecho guarda su propio precio (5.11).

**El tachado, para que sea cierto.** Es el precio más bajo que tuvo la oferta en sus últimos 7 días a la vista sin promoción, mirando hasta 30 días atrás.

| Caso | Qué pasa |
|---|---|
| Sube el precio hoy y pone la promoción mañana | El tachado es el de antes de subirlo |
| Repite la promoción todos los martes | Se puede: los otros días vendió al precio de siempre |
| Encadena una promoción atrás de otra todo el mes | Tiene que vender 7 días al precio de siempre antes de poner la próxima |
| La oferta tiene menos de 7 días | Todavía no puede poner un precio más bajo. Sí «Llevás más y pagás menos», que no tiene tachado |

La norma prohíbe engañar y no fija días: el número es nuestro. El precio de la promoción tiene que ser más bajo que el tachado y que el de hoy.

**Lo que no hace.** No cambia el lugar en ninguna lista, la plataforma no la sugiere y no hay promociones de la plataforma (D-MA-4).

## 6. La ficha, el teléfono y la vidriera

- **La ficha.** `PATCH /api/comercios/:id` guarda en el momento. La descripción y el horario pasan el control de datos del 5.13. La habilitación la resuelve el 5.13. El horario es un texto hasta el 5.17.
- **El teléfono.** Va en `comercio_contacto`. Cargarlo, cambiarlo o prender «Mostrar siempre mi WhatsApp» pide el código de la aplicación (D-MA-26): quien roba una sesión no puede poner el suyo. Apagarlo no pide código y deja de verse en el momento. Al cambiarlo le llega a la cuenta «Cambió el teléfono de tu comercio», sin el número (5.19).
- **Dónde sale el WhatsApp.** En la ficha y en la oferta, una por una, si está prendido. No en los listados, para que no se bajen todos juntos. Sin permiso, solo quien tiene un pedido aceptado (5.11).
- **La vidriera.** Hasta 3 ofertas a la vista, uno de cuatro toldos y una frase que se vacía a los 7 días. Una oferta que se retira sale sola de las elegidas. La frase pasa el control; si algo la frena, no se guarda y dice por qué.
- **El historial.** Suma ofertas publicadas y retiradas, promociones y vidriera. El nombre de la oferta se busca al leer, así el sello no lo guarda.
- **El resumen.** Una sola ruta da todas las cantidades, y usa las mismas consultas que cada pestaña. Una tarjeta aparece cuando existe su paquete.

**Dejar de ser titular.** Pide el código. No se puede con pedidos sin terminar; hasta el 5.11 esa cuenta da siempre cero. En una transacción: el titular pasa a `terminado`, se borran el teléfono y la cuenta para cobrar, se apagan las promociones y se retiran las ofertas, porque ya nadie responde por ellas. El comercio sigue en la guía.

**Si cambia el titular** (5.7, parte E), las promociones se apagan y las ofertas quedan a la vista sin poder pedirse. Quien lo recibe las revisa y las confirma una por una: desde ahí lo obligan.

**Los borradores.** Viven en el teléfono, separados por cuenta y por comercio, hasta 20. No van al servidor. Al cerrar la sesión se pregunta si se borran.

## 7. Rutas

Todas las escrituras usan `registrar()`, piden sesión, preguntan `esTitular` a la base y tienen límite. Las que tocan una oferta toman `turno(tx, 'oferta:' + id)` y comparan `version`: si otro teléfono la cambió, 409.

| Ruta | Quién | Reglas |
|---|---|---|
| `POST /api/activos/:id/productos` | Con sesión | §4. El slug lo arma el servidor. La misma `clave_alta` devuelve la oferta que ya está |
| `PATCH /api/productos/:id` | El titular | §4. Sin justificación |
| `PUT /api/productos/:id/hoy` | El titular | Solo `hoy`. Con «Disponible» o «A pedido» sobre una comida vencida, 409: hay que volver a publicarla |
| `POST /api/productos/:id/retirar` y `/volver` | El titular | `volver` corre el control. 403 si la sacó la moderación |
| `GET /api/comercios/:id/ofertas` | El titular | Ya existe. Suma la causa del freno, el estado de hoy, la promoción y `version` |
| `POST /api/productos/:id/promocion` y `DELETE` | El titular | §5. Devuelve el tachado que calculó |
| `GET /api/productos/:id/precio-antes` | El titular | El tachado que saldría hoy, o desde qué día puede poner una promoción |
| `PATCH /api/comercios/:id` | El titular | Ya existe. Suma el control |
| `PUT /api/comercios/:id/contacto` | El titular | Código, salvo para apagar el WhatsApp |
| `PUT /api/comercios/:id/vidriera` | El titular | §6 |
| `POST /api/comercios/:id/dejar` | El titular | Código. §6 |
| `GET /api/me/comercios/:id/resumen` | El titular | Cantidades. Sin nombres de quien compra |
| `GET /api/productos`, `/api/productos/:id`, `/api/activos/:id/productos` y `/api/comercios/:id` | Cualquiera | Leen `ofertas_publicas` cuando es un comercio. Devuelven una lista cerrada de campos |

Con la cuenta de otra persona, las rutas del titular dan 403 sin decir de quién es el comercio. El 5.18 suma a quien trabaja en el comercio cambiando una sola función.

## 8. Sellos

| Sello | Qué lleva |
|---|---|
| `producto.publicado` (nuevo) | `producto_id`, `activo_id` y el lugar. Sin el seudónimo de quien publicó: uniría su comercio con sus reportes |
| `producto.atributos_editados` | Pierde `justificacion` y `actualizado_por_hash`. Queda qué campos cambiaron |
| `producto.estado_cambiado` | Como hoy. Si retira el titular, sin motivo y sin seudónimo |
| `comercio.promocion` (nuevo) | `comercio_id`, `producto_id`, `accion`, precios y fechas |
| `producto.hoy`, `comercio.vidriera`, `comercio.contacto` (nuevos) | `accion`. Van en `TIPOS_SOLO_CONTEO` |

Nunca llevan el nombre de la oferta, la descripción, el límite, la frase ni el teléfono. Un sello no se borra, y esos textos sí tienen que poder borrarse. Cada tipo nuevo necesita su frase en `apps/web/src/lib/sellosEnPalabras.ts` y su fila en `docs/MATRIZ_SELLOS.md`.

## 9. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | Columnas, `oferta_precios`, `ofertas_publicas`, publicar, cambiar, retirar y cómo está hoy | 5.7, parte A, y 5.13, parte A |
| B | Pantallas «Mi comercio · ofertas», «Qué querés ofrecer» y «Cargar una oferta», con los borradores | A |
| C | Promociones, servidor y pantalla | A |
| D | Ficha, teléfono, dejar de ser titular, resumen, historial y «Mis comercios», con sus pantallas | A y 5.7, parte C |
| E | La vidriera, servidor y pantalla | A |

B, C y D pueden ir en paralelo. Las fotos se suman a la parte B cuando esté el 5.9.

## 10. Listo cuando

Quien no lo programó intenta cada uno de estos ataques y ninguno funciona. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Publicar, editar, retirar o poner una promoción en el comercio de otra persona | 403, sin decir de quién es |
| 2 | Mandar `estado: aprobado` en el alta desde una cuenta que no es titular | Entra como `propuesto` |
| 3 | Publicar siendo titular sin segundo paso o con el rubro en espera | 409 con lo que falta. No se guarda nada |
| 4 | Reescribir, con rol de moderación, el precio de un comercio | 403 |
| 5 | Subir el precio y poner la promoción en el mismo día | El tachado es el precio de antes de subirlo |
| 6 | Mandar un `precio_antes_centavos` a mano | Se ignora: lo calcula el servidor |
| 7 | Encadenar promociones para no cobrar nunca el precio tachado | La segunda da 400 y dice desde qué día puede |
| 8 | Mirar la oferta a las 23:59 del último día y a las 00:00, por cada ruta pública | Con promoción y sin promoción, igual en todas |
| 9 | Escribir un sorteo, un teléfono o un alias en el límite, en la frase o en la descripción | 400, y el texto no queda en ninguna tabla ni registro |
| 10 | Tocar «Publicar» dos veces seguidas o sin señal y de nuevo | Queda una sola oferta y un solo sello |
| 11 | Cambiar el precio desde dos teléfonos a la vez | Queda uno. El otro recibe 409 y ve el precio nuevo |
| 12 | Poner otro WhatsApp con la sesión robada y sin el código | 401 |
| 13 | Juntar los WhatsApp desde los listados, los datos abiertos, el historial o los sellos | No aparecen |
| 14 | Apagar el WhatsApp y volver a pedir la ficha | Ya no está, tampoco en una respuesta guardada |
| 15 | Volver a publicar lo que sacó la moderación | 403 |
| 16 | Publicar con precio y sin el precio sin impuestos, o con uno mayor que el final | 400, y dice cuál falta |
| 17 | Unir un comercio con los reportes de su titular desde los sellos | No hay ningún dato en común |
| 18 | Dejar de ser titular y volver a escribir con la sesión abierta | 403. El teléfono y la cuenta ya no están en la base |

Además, accesibilidad AA de las pantallas a 390 y 360 px, en claro y oscuro.

## 11. Lo que hay que corregir en las pantallas

Lo dibuja el hilo de pantallas. La parte A no lo espera.

1. **«Cargar una oferta»:** falta «por metro» en la lista de unidades y falta «¿Cuánto trae?» para lo que se vende por unidad o por docena. Sin eso no se cumple la D-MA-16.
2. **«Qué querés ofrecer», comida y trabajo:** falta el precio sin impuestos cuando hay precio. En comida falta también «¿Precio de qué?». En las dos falta cómo se consigue.
3. **«Qué querés ofrecer»:** clase, alquiler, agenda y matrícula no se muestran al abrir (§4).
4. **«Una promoción»:** falta el aviso «Podés poner un precio más bajo desde el {fecha}» y falta decir de qué días sale el tachado.
5. **«Mi comercio · ficha»:** cambiar el teléfono y dejar de ser titular piden el código.
6. **«Un producto»:** muestra «¿Cómo lo cortan?» y ningún formulario lo carga. Las variantes siguen afuera (ADR-085): o se saca, o se decide aparte.

## 12. Lo que decide la DH al firmar

1. **El tachado** es el precio más bajo de los últimos 7 días sin promoción (§5).
2. **Una promoción dura 30 días como mucho** (§5).
3. **La moderación no edita ofertas de un comercio con titular**: pide un cambio, pausa o saca (§4).
4. **Lo que terminó sale de los listados** y se lee solo por su enlace (§4). Cambia cómo está hoy.
5. **Al abrir se cargan producto, comida y trabajo**, y no se pide matrícula (§4).
6. **Cambiar el teléfono pide el código**, y el WhatsApp no sale en los listados (§6).
7. **Al dejar de ser titular se retiran sus ofertas** (§6).
8. **Los números para empezar:** precio de hasta $ 20.000.000, 200 ofertas a la vista, 50 altas y 200 cambios por día.

Para el abogado, sin frenar este paquete: si un trabajo u oficio tiene siempre 10 días para arrepentirse, también cuando ya empezó. Para el contador: qué pone como precio sin impuestos nacionales quien es monotributista.

## 13. Cómo quedó la parte A (EV-358)

Lo de esta sección manda sobre lo de arriba donde no coincidan.

- **El precio de cada momento lo anota la base**, con un disparador, y no cada ruta: publican, pausan y sacan varias, y una que se olvide dejaría un tachado falso. Lo mismo la `version`.
- **Las columnas `arrepentimiento` y `formas`** se guardan en dos cada una: `sin_arrepentimiento_por` y `anticipacion_dias`. A las unidades se suma `porcion`, que pide la ficha de comida.
- **`a_cargo_de`** dice qué titular publicó o revisó la oferta por última vez. Si ya no es el comprobado, `se_puede_pedir` da falso. Así se cumple «si cambia el titular» sin tocar las ofertas.
- **El nombre que la identifica en una dirección** (`slug`) no sale del nombre de la oferta: quedaría a la vista aunque después se corrija.

- **`se_hace_en`** acepta solo los valores del §3 de la especificación del 5.2: el lugar del comercio, su departamento, `san_juan` o `fuera`. Con texto libre entraba un teléfono.
- **Quien modera** tampoco publica una comida si el comercio perdió la habilitación mientras no se veía: al aprobarla, al volver a mostrarla, al descartar un aviso o en una segunda revisión.

Reglas que faltaban y se deciden al firmar:

1. **Comida sin habilitación no se publica**, tampoco desde un comercio de otro rubro. Antes se miraba solo el rubro del comercio.
2. **Una oferta que esperaba sale sola cuando el titular la corrige**, si el control ya no encuentra nada y al comercio no le falta nada.
3. **El cambio que frena el control espera entero**, con su precio. Lo único que se aplica en el momento es cómo está hoy.
4. **Volver a mostrar una que terminó es publicar**: con el comercio frenado, no se puede.
5. **La que retiró quien vende no vuelve a verse** porque la moderación cambie su decisión.

## 14. Cómo quedó la parte B (EV-365)

Lo de esta sección manda sobre lo de arriba donde no coincidan.

- **Direcciones:** `#/mi/comercio/:id/ofertas`, y adentro `/nueva`, `/nueva/producto|comida|trabajo`, `/borrador/:id` y `/editar/:id`. Se llega desde «Mi comercio».
- **Qué falta lo dice la misma función que usa el servidor** (`faltaEnLaOferta`), de a una cosa por vez y con el foco en el campo.
- **Por dónde salió una oferta lo dice el servidor:** publicada, en revisión o guardada. La pantalla no lo supone.
- **No hay «Mandar a revisión»** para quien todavía no es titular comprobado: la pantalla lo manda a «Mi comercio» a comprobarse. El servidor sigue aceptando la carga de otra persona.
- **Los borradores** viven solo en el teléfono, separados por cuenta y por comercio, hasta 20. Al cerrar la sesión, acá o en todos los dispositivos, se pregunta si se borran. Una oferta que no se pudo publicar porque al comercio le falta algo queda como borrador.
- **Si se corta la conexión**, tocar «Publicar» de nuevo no la publica dos veces: el borrador y el alta usan la misma clave. Si en el medio se cambió algo, se guarda como un cambio de la que ya había llegado.
- **Las medidas se leen como los precios:** «1.500» gramos son mil quinientos y «1,5», uno y medio. «1,500» se rechaza, porque puede ser dos cosas. Al lado se ve cómo quedó.
- **Una comida que terminó** se publica de nuevo con un toque, para hoy o para mañana.
- **Quien modera ve la oferta entera** en «Ofertas frenadas», y no solo el nombre y el precio.
- **Se retira el panel «Productos ofrecidos»**, que guardaba solo en el navegador y llamaba a una ruta que no existe. Lo que alguien tenga guardado ahí deja de verse: nunca estuvo publicado. Queda en el teléfono hasta que se borra la cuenta o los datos del navegador.

Queda para después: las fotos (5.9, parte B), las promociones (parte C) y «Ver cómo quedó», que necesita la ficha nueva (parte D).

## 15. Cómo quedó la parte C (EV-366)

Lo de esta sección manda sobre lo de arriba donde no coincidan.

- **Direcciones:** `#/mi/comercio/:id/promociones`, y `/nueva` o `/nueva/:oferta` para ponerla. Se llega desde «Mis ofertas», también desde cada oferta.
- **El precio de hoy sale de la vista `ofertas_publicas`.** Con una promoción en curso trae su precio, el precio sin impuestos en la misma proporción, el precio por medida sobre el de hoy y las cuotas vacías. Toda ruta pública la lee de ahí, así que empieza y termina igual en todas, a las 0 de San Juan.
- **La base apaga la promoción** si la oferta se retira, cambia de precio, de unidad o de cuánto trae, o si su titular deja de serlo. No depende de que cada ruta se acuerde.
- **Mientras haya una sin terminar, el precio, la unidad y cuánto trae no se cambian:** 409 `con_promocion`, también si todavía no empezó. Hay que apagarla primero. Lo demás se edita como siempre.
- **Un cambio de precio en revisión** frena poner la promoción hasta que salga.
- **El límite no espera revisión:** si dice algo que tendría que mirar una persona, como «sin TACC», no se guarda.
- **El sorteo se busca por palabras** («sorteo», «rifa», «premio», «bingo» y parecidas). Uno dicho de otra forma pasa, y queda para «Avisar que algo está mal».
- **Mandar la misma dos veces** no crea otra ni suma un sello.
- **El tachado cuenta solo los precios de lo mismo:** la misma unidad y la misma cantidad. Pasar de «la docena» a «cada una», o de 1.000 g a 100 g, empieza de nuevo los 7 días.
- **«A la vista» es mientras se podía comprar.** Los días en que la oferta ya había terminado no cuentan, aunque después se le ponga otra fecha. La que se deja lista para más adelante cuenta desde que empieza.
- **La frase de la ley y su enlace** van en la tarjeta de «Ofertas» y en la ficha. Todavía no hay cómo compartir una oferta: cuando lo haya, tiene que ir ahí también.

Queda para después: el filtro de promociones (5.10), la vidriera (parte E) y el borrado de los precios y promociones viejos.

## 16. Cómo quedó la parte D (EV-369)

Lo de esta sección manda sobre lo de arriba donde no coincidan.

- **Direcciones:** `#/mi/comercio/:id` (resumen), `#/mi/comercio/:id/ficha` y `#/comercio/:id/historial`, que lee cualquiera. «Mis comercios» lleva al resumen, y de ahí se entra a todo lo demás.
- **El WhatsApp se ve en «Datos de quien vende»**, y no en la ficha ni en cada oferta: desde las dos se llega ahí. Es una pantalla que no guardan los buscadores ni el teléfono y que tiene límite por conexión. En los listados, los teléfonos de todos se bajarían juntos.
- **Con el comercio frenado, el WhatsApp no se muestra.** Los datos para reclamar sí.
- **El código:** cargar, cambiar o borrar el teléfono, prender el WhatsApp y dejar de ser titular lo piden. Apagar el WhatsApp, no. Si falta o está mal contesta 403 `codigo`, como en el resto de la plataforma, y no el 401 del §6. Una cuenta que no es la titular recibe 404 en el teléfono, en dejar el comercio y en el resumen, y no el 403 del §7: así no se sabe si el comercio tiene titular.
- **El teléfono no se borra con «Hago envíos» marcado:** 409 `hace_envios`. Primero se saca eso.
- **La descripción no espera revisión.** Lo que en una oferta quedaría frenado, acá no se guarda, y un sorteo tampoco. Una que ocultó o sacó la moderación no se reemplaza por la misma, y si después se decide que estaba bien, no pisa la nueva.
- **Nada de lo que cuenta el comercio queda como comprobado,** y la tarjeta pública lo dice. Si el comercio se queda sin titular, la ficha conserva lo escrito. Ahí se leen, desde ahora, qué hace, el horario y cómo atiende.
- **Dejar de ser titular retira todas sus ofertas,** también la que está mirando la moderación: decida lo que decida, no vuelve a salir sin nadie que responda. Tampoco la que había sacado o rechazado, si después otra persona cambia esa decisión. Lo que proponga un vecino más tarde sigue como siempre. Lo mismo pasa al borrar la cuenta. «Hago envíos» se apaga, porque ya no hay teléfono. Con pedidos sin terminar no se va a poder: esa cuenta la suma el 5.11.
- **El resumen y cada pantalla cuentan con la misma función,** así que las cantidades coinciden. Quien escribió un mensaje no aparece.
- **El historial** suma las ofertas, las promociones, qué campos cambiaron y cuándo alguien dejó de ser titular: los últimos 200 cambios. Ya no trae ningún seudónimo. Una oferta se nombra solo si hoy se ve. Una rechazada o en pausa no se cuenta, y de la cuenta para cobrar no dice nada: el dibujo la nombraba, y el sello no dice de qué comercio es a propósito.
- **El sello del teléfono no dice de qué comercio es,** solo que alguien cambió uno.

Queda para después: «Recibo encargos» (5.11) y «Atiendo con turno» (5.17); cargar un dato nuevo de habilitación, que hoy carga la moderación; y avisar en el teléfono que cambió el número (5.19).

## 17. Cómo quedó la parte E (EV-370)

Lo de esta sección manda sobre lo de arriba donde no coincidan.

- **Dirección:** `#/mi/comercio/:id/vidriera`. Se llega desde el resumen y desde «Mis ofertas».
- **Dónde se ve:** en la tarjeta del comercio de la guía. Cuando llegue la página propia del comercio (5.10), va ahí arriba.
- **No mueve nada en las listas.** El orden sigue siendo el mismo con vidriera o sin ella.
- **Las elegidas salen en el orden en que se marcan,** con el precio de hoy. Si una tiene promoción, lleva el tachado y la frase de la ley.
- **Una que se retira, se frena o termina sale sola.** Si vuelve a verse y no se cambió la vidriera, vuelve a su lugar.
- **La frase dura 7 días desde que se escribe.** Cambiar el toldo no le suma días.
- **La frase no espera revisión.** Lo que en una oferta quedaría frenado, acá no se guarda, y un sorteo tampoco.
- **Quien modera mira la descripción y la frase juntas,** y si las saca, son las dos. Un aviso por datos de una persona oculta solo lo que nadie miró todavía: si la descripción ya se dejó, una frase nueva se oculta sola, y que la frase se venza no cuenta como un cambio.
- **El caso guarda la frase que se ocultó o se sacó,** aunque se venza mientras espera. Con eso el titular lee por qué se sacó y puede pedir otra revisión, y quien la contesta la ve. Se borra a los 45 días, como la descripción.
- **Una frase sacada no se puede volver a poner.** Si después se decide que estaba bien, no vuelve sola, pero se puede escribir de nuevo.
- **Con el comercio frenado no entra una frase ni una descripción nueva:** 409 `comercio_frenado`. Sacar la que está, sí. Vale también para la ficha de la parte D.
- **El sello `comercio.vidriera` dice de qué comercio es,** y no qué escribió: el §8 lo pedía sin el comercio, y así el historial del §6 no lo podía contar.
- **Al dejar de ser titular, o al pasar el comercio, la vidriera se borra.**

Queda para después: ordenar las ofertas «como lo elige quien busca» dentro de la vidriera del lugar, que llega con el 5.10.
