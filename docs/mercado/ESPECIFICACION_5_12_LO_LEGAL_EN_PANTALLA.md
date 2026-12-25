# Especificación del paquete 5.12 — Lo legal en pantalla

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento. **Los textos marcados «espera al abogado» no quedan aprobados con esa firma** |
| Fecha | 25-dic-2026 |
| Base | `main @ 83d460e`, con las demás especificaciones del mercado para abrir adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-15 a 21, 23, 28 y 31 |
| Pantallas | «Revisá tu pedido», «Tu copia del pedido», «Botón de arrepentimiento» y «Cómo funciona el mercado» en `../pantallas/FICHAS_PANTALLAS_MERCADO.md`; «Ponerme en regla» en `FICHAS_PANTALLAS_MI_COMERCIO.md`. «Datos de quien vende» la programa el 5.7 |
| Ventana | Partes A, B y C desde el 1-feb-2027. Las demás, con el 5.11 |

Es una lectura para diseñar, no un dictamen. Las normas se consultaron el 24 y el 25-dic-2026.

## 1. Qué cambia para la persona

- **Quien compra** lee, justo antes de confirmar, a quién le compra, cuánto paga y si se puede arrepentir. Después se queda con una copia que no cambia.
- **Quien se arrepiente** lo hace sin cuenta y sin explicar, desde cualquier pantalla.
- **Quien vende** sabe qué le toca antes de empezar.

Tres ideas ordenan todo: lo que dice la pantalla sale del mismo lugar que lo que hace el servidor; lo que la persona aceptó queda guardado tal como lo leyó; y sin textos aprobados no se compra en ningún lugar.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| Las cinco pantallas están dibujadas y ninguna está programada | |
| No hay condiciones, versiones ni registro de quién aceptó qué | No se puede probar qué leyó una persona |
| El pie (`PieProducto.tsx`) tiene solo «Transparencia» | El botón de arrepentimiento tiene que verse en el primer acceso |
| Los plazos y la lista de lo que no se vende están escritos en las fichas | Si se copian a mano en la pantalla, un día dejan de coincidir con el servidor |

## 3. Qué encontramos al revisar las normas

Cinco cosas que cambian un detalle de lo dibujado o de lo ya especificado.

| Norma | Qué dice | Qué hacemos |
|---|---|---|
| [Código Civil y Comercial](https://codigocivilonline.com.ar/contratos-de-consumo-arts-1092-a-1122/), artículo 1111 | El derecho a arrepentirse se informa destacado y justo antes de la firma. Si no se informó, **no vence** | El aviso pasa a ser lo último que se lee antes de «Confirmar el pedido» (§5), y queda en la copia |
| El mismo, artículo 1110 | Si el plazo termina en un día inhábil, sigue hasta el primer día hábil | La fecha límite se calcula con la tabla `feriados` del 5.11 (§7) |
| [Disposición 954/2025](https://www.argentina.gob.ar/normativa/nacional/norma-417152/texto), artículo 3 | Un servicio ya usado no tiene arrepentimiento | Un trabajo lo tiene hasta que se termina. Después rige la corrección sin costo por 30 días ([ley 24.240](https://www.argentina.gob.ar/normativa/nacional/638/actualizacion), artículo 23) |
| [Disposición 3/2026](https://www.argentina.gob.ar/normativa/nacional/disposici%C3%B3n-3-2026-423007/texto) | El vendedor puede pedir una comprobación razonable de identidad al arrepentirse | No la pedimos. El encargo que coincide alcanza (5.11 §9) |
| [Disposición 377/2026](https://www.argentina.gob.ar/normativa/nacional/disposici%C3%B3n-377-2026-423801/texto) | Lista nueva de cláusulas abusivas. Navegar una página no es aceptar | §8 |

## 4. Los textos, en un solo lugar

`packages/contracts/src/textosLegales.ts` guarda cada texto con su código, su versión, desde cuándo vale y si está aprobado.

| Código | Qué es | Estado |
|---|---|---|
| `arrepentimiento` | El aviso antes de confirmar, en sus variantes | Espera al abogado |
| `garantia` | Lo mismo para la garantía | Espera al abogado |
| `comprar` | Condiciones para comprar | Espera al abogado |
| `vender` | Condiciones para vender | Espera al abogado |
| `como_funciona` | «Cómo funciona el mercado» | Lo firma la DH |
| `en_regla` | Las listas de «Ponerme en regla» | Lo firma la DH |

- **Un texto se cambia con un pedido de fusión,** que firma la DH. No hay un editor adentro de la plataforma: así queda quién lo cambió y cuándo.
- **Una versión aprobada no se edita.** Se agrega la siguiente. Una prueba compara la huella de cada versión aprobada.
- **La llave.** `faltaParaRecibirPedidos` (5.7, 5.13) suma `textos_sin_aprobar`. Mientras falte aprobar uno de los cuatro primeros, ningún lugar abre la compra. En una copia de prueba se puede saltear con una variable, que en producción no arranca.
- Hasta que se aprueben, las pantallas muestran «Texto en preparación».

**Lo que no es texto.** Los plazos, la lista de lo que no se vende y la regla del orden se leen de la constante que usa el servidor. «Cómo funciona» no los repite escritos a mano, y una prueba lo comprueba.

## 5. «Revisá tu pedido»

Muestra lo que contesta `POST /api/encargos/revisar` (5.11 §4). La pantalla no calcula ni redacta nada: `loLegalDelPedido()` arma las frases en el servidor y entran en la huella del resumen.

**El orden de lectura:** qué comprás, cómo te llega, cómo pagás, quién te vende, garantía, si te arrepentís, total y «Confirmar el pedido». El aviso de arrepentimiento va pegado al botón, con el mismo tamaño de letra que el total. No va en un desplegable, en letra chica ni detrás de un enlace.

**Por cada cosa, no por pedido.** Un pedido puede llevar pan y una taza:

| Cosa | Arrepentimiento | Garantía |
|---|---|---|
| Se echa a perder | No tiene. Se dice por qué | No lleva, porque se consume |
| Se consume y no se echa a perder | Lo que cargó el comercio (5.8) | No lleva, porque se consume |
| Hecho a medida o personal | No tiene. Se dice por qué | Según sea nuevo o usado |
| Nuevo | 10 días | 6 meses |
| Usado | 10 días | 3 meses |
| Trabajo | 10 días, hasta que se termina | 30 días para corregirlo sin costo |

- Si todas dicen lo mismo, se dice una vez. Si no, se nombra cada una.
- Siempre se agrega: «Si falta algo, viene mal o está vencido, podés reclamar igual».
- Un comercio puede dar más de lo que pide la norma. Nunca menos: el servidor pone el mínimo.
- **Precio.** Total final en pesos y, al lado, el precio sin impuestos nacionales. Con cuotas: contado, cantidad, monto y costo financiero total. El envío ya está sumado.
- **Sin casillas.** Tocar «Confirmar el pedido» es la confirmación. Arriba del botón dice: «Al confirmar aceptás las condiciones para comprar», con el enlace y su versión.
- **Sin cuenta,** se puede leer todo. La cuenta se pide al confirmar y el pedido vuelve igual.
- Un presupuesto de un oficio (5.11 §7) se acepta con esta misma pantalla.

## 6. «Tu copia del pedido»

- Es lo que el servidor guardó en `encargo_copias` (5.11 §12): **las frases tal como se leyeron,** no solo los datos, y la versión de cada texto. Si mañana cambia un texto, la copia de ayer no.
- **No tiene la dirección,** ni siquiera los primeros días. Dice «Entrega en Centro», como fija el 5.17 §5. Así se puede compartir sin pensar.
- **«Guardar en el teléfono»** baja un archivo HTML que se abre sin conexión, sin código ni imágenes de afuera. Un lector de pantalla lo lee mejor que un PDF. Se imprime en una hoja.
- **«Compartir»** manda el mismo archivo. Si el teléfono no puede, copia el texto.
- Lo aceptado después se agrega abajo, con su hora.
- La ven quien compró y el comercio. Al comercio no le dice de quién es.
- «No es una factura. La factura te la da el comercio.»

## 7. «Botón de arrepentimiento»

El servidor es del 5.11 §9. Acá va la pantalla.

- **Dónde está.** Se llama «Botón de arrepentimiento», con esas palabras. Está en el pie de todas las pantallas, en la bienvenida, en la portada del mercado, en la ficha de cada comercio y en cada encargo. Desde la portada, un solo toque y sin desplegar nada.
- **Tiene su propia dirección,** `#/arrepentimiento`, para poner en un cartel o en un mensaje. Se abre sin cuenta.
- **Desde un encargo propio** llega con todo completo y no pide correo: el código queda en ese encargo.
- **El código sale en el momento,** en la misma pantalla. La norma da 24 horas y pide que sea por el mismo medio. Mientras no haya correo saliente (8.2), la pantalla no dice que mandó nada.
- **Hasta cuándo.** En cada encargo dice la fecha: «Te podés arrepentir hasta el 24 de diciembre». Son 10 días corridos desde que se confirmó el pedido o se recibió, lo último que pase. Si cae en sábado, domingo o feriado, pasa al primer día hábil. Con el año sin cargar en `feriados`, no se muestra una fecha límite.
- **Fuera de plazo o si no corresponde,** avisa y deja mandarlo igual. Contesta el comercio.
- **Con la plata.** Dice que la devuelve el comercio y que la vuelta también la paga él. La plataforma no promete la devolución.
- Se puede usar con lector de pantalla y solo con teclado. Si se corta la conexión, lo escrito no se pierde y no se manda dos veces.

## 8. Las condiciones

Dos textos cortos: uno para comprar y otro para vender. Van en «Privacidad y condiciones» y se pueden bajar, porque la ley 24.240, artículo 38, pide publicar el modelo.

**Cómo se aceptan.** Con un botón, nunca por navegar ni por silencio. Quien vende las acepta al reclamar su comercio; quien compra, al confirmar un pedido. Se guarda en `aceptaciones`.

**Cuando cambian.** La versión nueva vale para los pedidos nuevos. Los ya hechos siguen con la suya. Quien compra la ve al confirmar el siguiente. A quien vende se le avisa y tiene 15 días para aceptarla; si no, su vidriera sigue y deja de recibir pedidos nuevos (`condiciones_sin_aceptar`, que también se suma a `faltaParaRecibirPedidos`).

**Qué tienen que decir**, para que el abogado lo redacte:

| Comprar | Vender |
|---|---|
| Le comprás al comercio. La plataforma los junta y no recibe la plata | Lo que publicás te obliga |
| El pedido queda firme cuando el comercio acepta. Hasta ahí lo cancelás cuando quieras | Tus datos se ven antes de comprar |
| Qué pasa si no llega, si viene mal o si te arrepentís | Aceptás el arrepentimiento, la garantía y la vuelta, y los pagás vos |
| Dónde reclamar | La factura, la habilitación y los impuestos son tuyos |
| Qué hace la plataforma si algo sale mal, y qué no | Por qué se frena un comercio y cómo pedir otra revisión |

**Lo que no pueden decir.** Sale de la disposición 377/2026 y se controla en cada cambio: que la plataforma cambie lo pactado por su cuenta; que no responde por nada; que hay que reclamar en otra ciudad; que quien compra tiene que probar todo; que se limita el arrepentimiento; que no se puede hablar mal de una compra; o que alcanza con usar la página para aceptar.

## 9. «Cómo funciona» y «Dónde reclamar»

«Cómo funciona el mercado» lleva el texto de su ficha. Lo que sigue es lo que faltaba: los lugares para reclamar, que se publican solo comprobados.

`packages/contracts/src/dondeReclamar.ts` guarda cada lugar con su fuente y la fecha en que se comprobó.

| Lugar | Qué encontramos | Qué falta |
|---|---|---|
| [Ventanilla Federal Única](https://www.argentina.gob.ar/servicio/iniciar-un-reclamo-ante-defensa-del-consumidor) | Por internet, gratis. Deriva a quien corresponde | Nada. Se puede publicar |
| [Defensa al Consumidor de San Juan](https://tramite.sanjuan.gov.ar/index.php/tramite/d/62/reclamo-o-denuncia-en-defensa-al-consumidor) | Centro Cívico, gratis. Página actualizada el 22-abr-2026 | La misma página da dos pisos y dos horarios distintos. Hay que llamar antes de publicar el detalle |
| Oficinas municipales y asociaciones | Sin comprobar | No se publican |

- Pasados 6 meses sin volver a mirarlo, dice «Puede haber cambiado. Lo comprobamos el {fecha}». No se esconde: quien necesita reclamar tiene que tener por dónde empezar.
- El reclamo va donde se recibió la compra (D-MA-20). La pantalla no manda a otra ciudad.
- Lleva a bajar la copia y lo escrito en «Tuve un problema», que es lo que van a pedir.

## 10. «Ponerme en regla»

- Son las cinco listas de la ficha. Lo que se marca queda en el teléfono: no hay ruta ni tabla.
- Cada renglón guarda quién lo pide, su fuente y su fecha. Sin fuente, no muestra costo, plazo ni dirección.
- Suma un renglón a las cuatro listas de quien vende: «Atender consultas». La disposición 954/2025, artículo 6, pide publicar el canal y el horario, que no puede ser menor al de venta; y si se atiende solo por teléfono o internet, 8 horas de lunes a viernes. **Espera al abogado:** no sabemos si alcanza a quien vende desde su casa. Hasta que conteste, se informa y no frena a nadie.
- No reemplaza a «Qué te falta para vender», que dice lo que pide la plataforma. Esta dice lo que pueden pedir afuera, y ninguna frena a la otra.

## 11. Para qué se pide cada dato

La D-MA-19 pide decirlo antes de pedirlo. `packages/contracts/src/datosQuePedimos.ts` tiene una fila por dato personal del mercado: para qué es, quién lo ve y cuánto se guarda.

- La frase va debajo del campo, antes de escribir, y la escucha un lector de pantalla.
- La tabla «Cuánto se guardan» de «Privacidad y condiciones» y la tarea que borra usan los mismos plazos.
- Una prueba recorre los formularios del mercado: un campo personal sin su fila hace fallar la prueba.
- El texto general de privacidad, el responsable y la edad mínima son del 8.5.

## 12. Datos y rutas

| Tabla | Qué guarda | Hasta cuándo |
|---|---|---|
| `aceptaciones` | `usuario_id`, texto, versión y cuándo. Solo se agrega | 3 años desde el último pedido o desde que deja de vender |

Sin IP ni modelo de teléfono. La copia de los datos propios la incluye. Al borrar la cuenta, la aceptación de una compra queda en la copia del encargo y la fila se borra.

| Ruta | Quién | Reglas |
|---|---|---|
| `GET /api/textos-legales/:codigo` | Cualquiera | La vigente, o `?version=`. Una sin aprobar lo dice |
| `POST /api/me/aceptaciones` | Con sesión | Solo la versión vigente. Otra, 409 |
| `GET /api/encargos/:id/copia` | Quien compró y el titular | `no-store`. `?formato=html` la baja |

Lo demás es del 5.11. Una aceptación no deja sello: qué aceptó una persona no es historia de la plataforma. Un aviso nuevo en el 5.19, sin teléfono: «Cambiaron las condiciones».

## 13. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | Textos con versión, la llave, aceptaciones y `loLegalDelPedido()` | 5.7, parte A |
| B | «Cómo funciona», «Dónde reclamar» y «Ponerme en regla» | A |
| C | Para qué se pide cada dato | A. Cada paquete suma sus campos |
| D | «Revisá tu pedido» y «Tu copia del pedido» | A y 5.11, parte A |
| E | «Botón de arrepentimiento» y sus entradas | 5.11, parte F |
| F | Los textos finales, con la revisión del abogado | Abogado, 15-feb |

Las partes A a E se programan con textos en preparación. La F cambia solo textos y es la que habilita la compra. Las partes D y E van después de lo que dice el orden del 5.7 §12, porque dependen del 5.11.

## 14. Listo cuando

Quien no lo programó intenta cada uno de estos casos. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Comprar con un texto sin aprobar | Se rechaza y dice que todavía no abrió |
| 2 | Arrancar en producción con la variable de prueba | No arranca |
| 3 | Cambiar una letra de una versión aprobada | La prueba falla |
| 4 | Confirmar un pedido cuyo aviso de arrepentimiento cambió mientras se leía | 409 con el nuevo |
| 5 | Cambiar un texto y abrir una copia de ayer | Dice lo de ayer |
| 6 | Pedir pan y una taza juntos | Dice cuál tiene arrepentimiento y cuál no |
| 7 | Buscar una dirección en la copia, bajada o compartida | No está |
| 8 | Abrir la copia bajada sin conexión | Se lee entera |
| 9 | Leer la copia de otro | 404 |
| 10 | Llegar al botón desde la portada sin cuenta, solo con teclado | Un toque |
| 11 | Que el día 10 caiga en un feriado o un domingo | La fecha pasa al primer día hábil |
| 12 | Arrepentirse de un trabajo terminado | Avisa que puede no corresponder, y deja mandarlo |
| 13 | Aceptar una versión vieja de las condiciones | 409 |
| 14 | Cambiar un plazo solo en el servidor o solo en la pantalla | No se puede: es la misma constante |
| 15 | Sumar un campo personal sin decir para qué es | La prueba falla |
| 16 | Buscar lo marcado en «Ponerme en regla» en el servidor | No llegó |

Además: accesibilidad AA de las cinco pantallas a 390 y 360 px, en claro y oscuro; se entienden leídas en voz alta en el orden en que están; y la primera carga sigue debajo de 170 KB.

## 15. Lo que hay que corregir en las pantallas

1. **«Revisá tu pedido»:** «Si te arrepentís» pasa abajo de la garantía, pegado al botón y destacado. Falta el caso con cosas distintas, el del trabajo y la línea de las condiciones.
2. **«Tu copia del pedido»:** muestra la dirección y avisa que se borra. No va nunca: queda «Entrega en Centro» y un solo «Compartir». El número es de 5 cifras. Falta la versión de las condiciones.
3. **«Botón de arrepentimiento»:** falta la entrada desde un encargo propio, sin pedir correo. El correo y las 8 letras ya las corrigió el 5.11 §16.
4. **«Mi encargo»:** falta la fecha límite para arrepentirse.
5. **«Cómo funciona el mercado»:** faltan los lugares para reclamar, con su fuente y su fecha.
6. **«Ponerme en regla»:** falta «Atender consultas».
7. **«Privacidad y condiciones»:** faltan las condiciones para comprar y para vender, y bajarlas.
8. **Pie de todas las pantallas y bienvenida:** falta el botón.

## 16. Lo que decide la DH al firmar

1. **Sin los cuatro textos aprobados no se compra en ningún lugar** (§4).
2. **El aviso de arrepentimiento va pegado al botón de confirmar** y queda en la copia tal como se leyó (§5 y §6).
3. **La copia nunca lleva la dirección** (§6). Precisa la ficha.
4. **No se pide comprobar la identidad para arrepentirse,** aunque la norma lo permite (§3).
5. **Si cambian las condiciones,** los pedidos hechos siguen con las suyas y quien vende tiene 15 días para aceptar (§8).
6. **Un lugar para reclamar se vuelve a comprobar cada 6 meses** (§9).

## 17. Para el abogado y el contador

Van juntas, para una sola consulta. Las de otros paquetes siguen en sus documentos.

**Al abogado, antes de abrir:**

1. Los cuatro textos de §4.
2. Si alcanza con mostrar el código de arrepentimiento en la pantalla, o hace falta mandarlo.
3. Si la plataforma, que no vende ni cobra, tiene que tener su propio botón o alcanza con dárselo a cada comercio.
4. Desde cuándo corren los 10 días cuando el pedido se confirma un día y el comercio acepta otro. Usamos lo último que pase.
5. Si un trabajo empezado y sin terminar todavía tiene arrepentimiento, y quién paga lo hecho.
6. Si el horario mínimo de atención alcanza a quien vende desde su casa.
7. Si «queda firme cuando el comercio acepta» entra en el inciso d de la disposición 377/2026. Creemos que no, porque quien compra puede cancelar hasta ahí.
8. Si la devolución dentro de los 5 días hábiles (D-MA-28) cumple con el artículo 1113 del Código Civil y Comercial, que habla de restituirse al mismo tiempo.
9. Si las condiciones pueden dar 15 días a quien vende para aceptar un cambio.
10. Si 3 años alcanzan para guardar la copia y la aceptación.

**Al contador:** qué precio sin impuestos nacionales muestra un monotributista, y si la ficha de un comercio exige el Data Fiscal.

**Para seguir de cerca:** la reforma de la ley provincial de Defensa al Consumidor, que [en marzo de 2026](https://noticiasd.com/argentina/san-juan/san-juan-avanza-en-la-reforma-de-la-ley-de-defensa-del-consumidor-1292360) el gobierno pensaba mandar a la Legislatura ese año. No encontramos que se haya aprobado.
