# Especificación del paquete 5.27 — Ropa, calzado y accesorios: talles y colores

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 1-ene-2027 |
| Base | `main @ 91fd36b`, con el 5.8 partes A y B adentro (EV-358 y EV-365) |
| Autor | Claude (diseño). Se programa en un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | D-VI-1, 2, 3, 9 y 11; ADR-095: D-MA-1, 2, 14, 16, 18 y 37. Cambia el ADR-085 solo para lo que se usa puesto (§12) |
| Pantallas | 276 `ola5-ropa`, 277 `ola5-prenda` y 278 `ola5-cargarprenda` (`../pantallas/FICHAS_PANTALLAS_VIDRIERAS.md`) |
| Ventana | Después del 5.8 parte C, para la A. El resto, en §9 |

## 1. Qué cambia para la persona

- **Quien vende** carga una prenda una sola vez, con todos sus talles y colores, y marca cuántas tiene de cada uno.
- **Quien compra** sabe qué hay de su talle antes de ir, y cuánto mide la prenda en centímetros.
- **Nadie** se entera de las medidas de nadie.

Tres ideas ordenan todo: una prenda es una sola oferta con un solo precio; lo que hay se sabe por color y talle; y el talle se elige por los centímetros de esa prenda, en el teléfono.

Este documento no suma ningún gasto ni ningún servicio. No incluye el video (D-VI-3), ni los movimientos y la reposición, que son del 5.18.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| Una oferta tiene un solo `hoy`: disponible, a pedido o no hay | No se puede decir «hay en M y no hay en L» |
| El contrato pide `detalle` vacío cuando el tipo es `producto` | No hay dónde guardar colores, talles ni medidas |
| El ADR-085 deja afuera las variantes y el stock numérico. La D-MA-14 ya cambió lo segundo | Falta cambiar lo primero, y solo donde hace falta |
| Contar lo que queda es del 5.18, después de abrir | La ropa necesita contar antes: con un talle agotado, el pedido no sirve |
| **La ropa no figura entre los rubros con los que se abre** (D-MA-37) ni tiene código en `directoryTaxonomy.ts` | Una tienda de ropa o una zapatillería no puede publicar nada. Sí un taller de costura o quien teje, cuando tengan su código |
| «Cargar una prenda» no pregunta el precio sin impuestos, cómo se consigue, el arrepentimiento ni la condición | El servidor rechaza la oferta: son obligatorios (5.8 §4). Se corrige en §11 |

## 3. Datos

### Lo que describe la prenda: `productos.detalle`

No hay un tipo nuevo. Es `tipo: producto`, y `detalle` acepta `null` o este esquema, cerrado y validado por el contrato. Así la prenda usa el control, la `version` y los permisos que ya existen.

| Campo | Qué guarda |
|---|---|
| `prenda` | `arriba`, `abajo`, `calzado` o `accesorio`. No cambia después de publicar |
| `marca` | `con_marca`, `sin_marca` o `propia`. Obligatoria. Con marca, el nombre como figura en la etiqueta, hasta 40 letras (D-VI-11) |
| `para_quien` | `adultos` o `ninez`. No se pregunta varón o mujer: el talle sale de los centímetros |
| `para` | Hasta 3: `todos_los_dias`, `correr`, `futbol`, `cerro_y_bici`, `gimnasio_y_danza`, `escuela`, `trabajo` |
| `colores` | De 1 a 8, en orden: negro, blanco, rojo, azul, verde, amarillo, violeta y natural |
| `talles` | De 1 a 12, en orden y de una sola lista (abajo) |
| `medidas` | Por talle, en milímetros enteros. Opcional |
| `medido_en` | El talle que se midió de verdad. Los demás se calcularon, salvo los que están en `corregidos` |
| `corregidos` | Los talles que quien vende corrigió a mano |
| `como_es` | Lo propio de cada prenda: corte, cintura, cierre, horma y demás. Solo opciones de una lista |
| `rinde` | De 1 a 5, opcional. Ropa: abrigo, viento, agua y respirar. Calzado: amortigua, agarre, sujeta y liviano. Accesorio: aguanta peso, agua y liviano |
| `composicion` | Hasta 120 letras. Es lo que dice la etiqueta |
| `peso_gramos`, `cuidado` | El peso, y hasta 5 cuidados de una lista |
| `cambio_dias` | 0, 7, 15 o 30 días para cambiar el talle, sin uso y con su etiqueta |
| `cuenta` | `true` si cuenta unidades. `false` si solo marca «hay» o «no hay» |

- **Las listas de talles:** letras, del XS al 5XL; números pares, del 36 al 60; niñez, 2 al 16; calzado, 17 al 48; `unico`; y `a_medida`. La pantalla abre con los del dibujo y «Más talles» muestra el resto.
- **Las medidas por prenda:** arriba, pecho, largo y manga; abajo, cintura, cadera y largo; calzado, plantilla, ancho y taco; accesorio, alto, ancho y fondo. Una medida que no corresponde da 400.
- **Los únicos textos libres son la marca y `composicion`.** Pasan el mismo control que el nombre y la descripción (5.13): hay que sumarlos a `loQueNoSeGuarda` y a `porQueEspera`. Las réplicas ya las frena ese control.
- **Lo que no se cargó no se muestra.** Nunca un cero ni «no informa» en lugar de un dato.

### Cuánto hay: tabla `oferta_variantes`

| Campo | Qué guarda |
|---|---|
| `id`, `producto_id`, `color`, `talle` | Única por oferta, color y talle. Se borra con la oferta |
| `cuantas` | Lo que tiene el comercio, de 0 a 999. `null` si no cuenta |
| `hay` | Sí o no, cuando no cuenta. `null` si cuenta. Una condición de la base pide uno de los dos |
| `apartadas` | Las de pedidos aceptados que todavía no se retiraron. Nunca menor que 0 |
| `por_revisar` | Las que volvieron después de entregadas y esperan que el comercio diga si se venden. No cuentan para vender |

- **Hay una fila por cada cruce** de color y talle, como mucho 96. Las crea y las saca el servidor, en la misma transacción que cambia `colores` o `talles`. Una nueva empieza en cero.
- **Para vender quedan** `cuantas − apartadas`. Puede dar menos de cero si se vendió en el mostrador algo que estaba apartado: se le avisa al comercio y no se cancela ningún pedido solo (D-MA-14).
- **No se puede sacar un color o un talle con unidades apartadas o por revisar:** 409, y dice en cuál.
- **Cambiar la grilla no sube la `version` de la oferta.** Si no, cada pedido le voltearía el formulario a quien la está editando. Cambiar colores, talles o medidas sí la sube.

Va en una tabla y no adentro de `detalle` porque la tocan dos personas a la vez, el comercio y quien compra, y porque el buscador filtra por ella.

### Lo que ve cualquiera

- **`ofertas_publicas`** calcula `hoy` desde la grilla cuando es una prenda. Si quien vende puso «Hoy no hay», gana eso. Si no: queda algo, `disponible`; no queda nada y acepta encargos, `a_pedido`; no queda nada, `no_hay`. `se_puede_pedir` sale de ahí, como hoy.
- **`ofertas_variantes_publicas`**, una vista nueva: oferta, color, talle y `hay`, `quedan_pocos` o `no_hay`. «Quedan pocos» es 1 o 2, y solo si el comercio cuenta. Cuando esté el 5.18, es el número que elija el comercio: 2, 4 o 6. **El número no sale del servidor** (D-MA-14).
- **Tocar la grilla confirma cómo está hoy**, igual que un toque en «Mis ofertas» (5.8 §4).

## 4. Un solo precio

Todos los talles y colores de una oferta cuestan lo mismo. Si un talle sale otra cosa, se carga aparte con «Cargar otra parecida».

Con un precio por talle habría que guardar el precio anterior, el tachado, la promoción, el precio sin impuestos y las cuotas de cada casilla, y la lista tendría que decir «desde». Con uno solo, el precio y las promociones del 5.8 andan sin cambiar nada. También evita que el talle más grande salga más caro sin que se note.

## 5. Publicar, contar y vender

- **Publicar.** Por la entrada de siempre, `POST /api/activos/:id/productos`, con `grilla` al lado de `detalle`. Una prenda con todo en cero se publica y dice «Hoy no hay».
- **Qué hace falta.** Lo del 5.8, más `prenda`, `marca`, `para_quien`, un color y un talle. Una prenda es nueva o usada, nunca `se_consume`, y se vende por unidad.
- **Hecho a medida.** Talle `a_medida`, por encargo, sin contar y sin arrepentimiento por `a_medida`. El servidor lo completa. Las medidas de la persona se toman en persona: no hay campo para mandarlas (D-VI-1).
- **Calcular las demás medidas.** Lo hace el teléfono desde la que se midió y quien vende las corrige. En «Una prenda» se dice: «Medida en el M. Las demás son calculadas».

| Medida, apoyada en la mesa | Cuánto cambia de un talle al siguiente |
|---|---|
| Pecho, cintura y cadera, en letras | 4 cm |
| Pecho, cintura y cadera, en números pares y niñez | 2 cm |
| Largo y manga | 1 cm |
| Plantilla | 0,7 cm |

Son un punto de partida nuestro, no una norma.

**Editar.** «Editar» en «Mis ofertas» lleva una prenda a «Cargar una prenda», no al formulario común: ese manda `detalle` vacío y borraría los talles. El servidor además lo rechaza: una oferta que ya es una prenda no puede dejar de serlo ni cambiar de clase, y da 400. Los borradores del teléfono hoy guardan solo producto, comida y trabajo: la parte B suma la prenda a ese tipo.

**Vender en el mostrador.** Un toque resta una. El teléfono manda cuántas había y cuántas hay: si en el medio cambió, 409 con lo que hay ahora. Así dos toques repetidos o dos teléfonos no restan de más.

**Cuando llega un pedido** (5.11):

| Momento | Qué pasa con esa casilla |
|---|---|
| Se pone en la lista | Nada. «Agregar a mi lista» pide elegir color y talle |
| Se revisa o se confirma | Se mira si queda. Si no alcanza, lo dice sin decir cuántas hay |
| El comercio acepta | Suben las apartadas. Si no alcanza, 409: no se acepta más de lo que queda, salvo que también sea por encargo |
| Se retira | Bajan las apartadas y las que tiene |
| Se cancela | Bajan las apartadas |
| Salió y vuelve sin entregarse | Bajan solas las apartadas. Está otra vez para vender |
| Vuelve después de entregada, por un arrepentimiento o un cambio | Queda «Por revisar». Con un toque, el comercio dice si se puede vender |

**Cuando un pedido vuelve.** La D-MA-14 dice que lo que vuelve se suma de nuevo al stock. Acá se cumple, separando dos casos:

- **Nunca llegó a manos de quien compró:** se canceló, no había nadie o no lo retiró. Se suma sola, sin que el comercio haga nada.
- **Ya la tuvo quien compró.** Puede volver usada, rota o con otra cosa adentro. Cuando el comercio confirma que la recibió, sube `por_revisar` y «Mis ofertas» pregunta: «Volvió una campera azul, talle M. ¿Se puede vender?». «Sí» la suma a las que tiene. «No» la deja afuera de la cuenta. Mientras no contesta, no está a la venta y se le recuerda ahí mismo. Contestar no cambia la devolución de la plata, que sigue sus plazos (5.11 §6).

Si el comercio no cuenta unidades, los dos casos dejan la casilla como estaba.

Aceptar es una sola orden a la base, que aparta únicamente si alcanza. Un encargo con varias cosas las toma siempre en el mismo orden, para que dos pedidos no se traben entre sí. `encargo_cosas` guarda la casilla y, aparte, el color y el talle en palabras: la copia no cambia aunque después se saque el talle.

**Hasta que esté la parte D, una prenda no se puede pedir.** La vista da `se_puede_pedir` falso y la pantalla muestra cómo ir a buscarla. Un pedido de ropa sin talle no le sirve a nadie.

## 6. Tu talle acá

La cuenta se hace en el teléfono. El servidor manda las medidas de cada prenda y no recibe las de nadie.

| Prenda | Regla para el primer talle que alcanza |
|---|---|
| Arriba | El doble del pecho de la prenda es mayor o igual al tuyo más 4 cm si es entallada, 6 si es recta o 10 si es amplia. Si se estira, sin sumar |
| Abajo | El doble de la cintura es mayor o igual a la tuya más 2 cm. Con elástico o si se estira, sin sumar |
| Calzado | La plantilla es mayor o igual a tu pie más 0,5 cm |
| Accesorio, a medida o sin medidas | No se sugiere nada |

- Con los números del dibujo da lo mismo que se aprobó: con 98 de pecho y una prenda recta de 50 en S y 54 en M, es el M. Con un pie de 25,6, es el 41.
- Si ninguno alcanza: «Ninguno de estos talles te alcanza». Si hasta el más chico te queda con más de 12 cm de sobra, o 1,5 en calzado, tampoco se sugiere: «Esta prenda no viene en tu medida». Si el tuyo está agotado, se dice, y no se ofrece otro como si fuera el tuyo.
- **«9 en tu talle»** cuenta solo lo que ya se cargó en la pantalla. Para contar todo habría que mandar las medidas al servidor.
- Los márgenes van en un archivo de la web, con sus pruebas. Falta probarlos con ropa real antes de abrir.

## 7. Buscar y avisar

**La vidriera** es la lista del 5.10 con `vidriera=ropa`. Mismo orden, misma vuelta por comercio y mismas páginas.

- Filtros: qué es, talle, marca, para qué, color, para quién, precio, dónde se hizo, nuevo o usado y cómo se consigue. Van en la dirección, para volver atrás y compartir.
- El talle y el color encuentran solo prendas que hoy los tienen. Con los dos elegidos, tiene que haber de ese talle en ese color. Elegir un talle en el filtro no es mandar una medida: no se guarda con la cuenta.
- **La marca** se filtra sin mirar mayúsculas, acentos ni espacios de más, y se muestra como la escribió cada comercio. La lista sale de lo que hay publicado, en orden alfabético. Con más de diez se escribe para encontrarla. «Del S al XL» sale de los talles que quedan.
- «Me lo pruebo en el local» es `en_el_local`. «Me lo llevan» aparece con el 5.17.

**«Avisarme cuando haya».** Pide cuenta. Una tabla, `esperas_de_talle`: cuenta, casilla y fecha.

- Avisa una vez, cuando la casilla pasa de no haber a haber y la oferta se puede ver. Después la espera se borra. El aviso dice que no está guardada para nadie.
- Suma una clase al 5.19: «Volvió algo que esperabas». Se apaga y no va al teléfono.
- **No la ve el comercio, ni cuántas hay.** Un talle dice algo del cuerpo de una persona.
- Sale en la descarga de los datos de esa persona: es suya, aunque nadie más la vea.
- Hasta 20 por cuenta. Se borra a los 60 días, con la cuenta o con la oferta. No avisa a quien está bloqueado (5.13).

**Las fotos.** El tope pasa de 3 a 6 si la oferta es una prenda (D-VI-3). «De frente» o «La etiqueta» completan el texto de qué se ve: no hace falta otro dato. El resto es del 5.9, parte B.

## 8. Rutas y sellos

Las escrituras usan `registrar()`, preguntan `esTitular` a la base y toman `turno(tx, 'oferta:' + id)`. Con la cuenta de otra persona, lo mismo que contestan las demás rutas de la oferta.

| Ruta | Quién | Reglas |
|---|---|---|
| `POST /api/activos/:id/productos` y `PATCH /api/productos/:id` | El titular | Ya existen. Suman `detalle` de prenda y, en el alta, `grilla` |
| `PUT /api/productos/:id/grilla` | El titular | De 1 a 96 casillas, cada una con lo que había y lo que hay. Se guarda todo o nada. 1.000 por día y por comercio, aparte de los 200 cambios del 5.8 |
| `GET /api/comercios/:id/ofertas` | El titular | Ya existe. Suma la grilla con sus números |
| `GET /api/productos/:id` | Cualquiera | Suma `detalle` y las casillas, sin números |
| `GET /api/mercado/ofertas?vidriera=ropa` | Cualquiera | §7. Con las medidas de cada prenda |
| `POST /api/productos/:id/vueltas` | El titular | Casilla, si se puede vender y cuántas había por revisar cuando se tocó. Resuelve una sola por vez. Si ahora hay otra cantidad, 409 y devuelve la actual: así un «Sí» repetido por mala señal no suma dos |
| `PUT` y `DELETE /api/me/esperas/:casilla`, `GET /api/me/esperas` | Con sesión | §7. `no-store` |

**Sellos.** `producto.grilla` (nuevo): solo `accion`, en `TIPOS_SOLO_CONTEO`. No lleva la oferta, el talle ni la cantidad: con eso cualquiera sabría cuánto vende un comercio. Esperar un talle no deja sello ni aparece en los registros. Los pasos de un pedido usan los sellos del 5.11.

**Índices.** Uno en `oferta_variantes` por color y oferta, y uno en `productos` para las que son prendas.

## 9. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | Contrato, migración, publicar y cambiar con grilla, las dos vistas, los rubros nuevos | 5.8, partes A y C |
| B | «Cargar una prenda», con sus borradores, y la grilla en «Mis ofertas» | A y 5.8, parte B |
| C | La vidriera, «Una prenda», «Tu talle acá» y 6 fotos | B, 5.9 parte B y 5.10 partes A a C |
| D | Apartar, descontar y devolver con los pedidos, y «Por revisar» | A, B, 5.11, partes A y E, y 5.17, parte E (el código de vuelta dice cuándo volvió la prenda) |
| E | «Avisarme cuando haya» | C |

- **La migración** va después de la del 5.8, parte C: las dos cambian `ofertas_publicas` (aquella suma la promoción y toca el precio; esta, solo `hoy` y `se_puede_pedir`) y la segunda tiene que partir de cómo quedó la primera. Su fecha, posterior a la última de main.
- **Con el 5.18,** «Mi stock» lee las prendas de `oferta_variantes` y les suma los movimientos. No se crea otra cuenta. Hasta entonces el enlace «Ver mi stock» no aparece.

## 10. Listo cuando

Quien no lo programó intenta cada uno de estos ataques y ninguno funciona. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Cambiar la grilla de otro comercio | Rechazado, sin decir de quién es |
| 2 | Leer cuántas quedan desde la oferta, la lista, la vidriera, los sellos o los datos abiertos | No está en ninguna respuesta |
| 3 | Aceptar dos pedidos a la vez por la última de un talle | Se aparta una. El otro recibe 409 |
| 4 | Aceptar dos pedidos con las mismas dos cosas en orden cruzado, 100 veces | Ninguno se traba y no se aparta de más |
| 5 | Tocar «Vendí una» dos veces, o sin señal y de nuevo | Resta una |
| 6 | Vender en el mostrador la que estaba apartada | Se avisa. El pedido sigue |
| 7 | Sacar un talle con un pedido aceptado, o con una unidad por revisar | 409 |
| 8 | Tocar la grilla mientras en otro teléfono se edita la oferta | Se guardan los dos |
| 9 | Mandar un color, un talle o una medida que no corresponde a esa prenda | 400. No se guarda nada |
| 10 | Escribir un teléfono, un alias o «réplica» en la composición | Lo mismo que si estuviera en la descripción |
| 11 | Publicar una prenda como `se_consume`, o «a medida» con arrepentimiento | 400, o lo corrige el servidor |
| 12 | Editar una prenda desde el formulario común, o mandar `detalle` vacío | 400. Los talles y lo que hay siguen igual |
| 13 | Buscar las medidas de una persona en lo que manda el teléfono, con «Mis medidas» puestas y usando todos los filtros | No salen en ningún pedido |
| 14 | Saber, siendo el comercio, quién o cuántos esperan un talle | No hay forma |
| 15 | Pasar un talle de 0 a 1 diez veces | Cada persona recibe un aviso |
| 16 | Pedir una prenda sin elegir talle, o antes de la parte D | Rechazado |
| 17 | Agotar todos los talles | La oferta dice «Hoy no hay» en todas las rutas a la vez |
| 18 | Cancelar un pedido aceptado, o que vuelva sin entregarse | La unidad está otra vez para vender, una sola vez |
| 19 | Devolver una prenda ya entregada, y que el comercio conteste dos veces. Repetirlo con dos iguales por revisar | No está a la venta hasta que contesta. Se suma una, y la otra sigue por revisar |
| 20 | Escribir un teléfono o «réplica» en la marca, o publicar sin decir la marca | Lo mismo que en la descripción. Sin decirla, 400 |
| 21 | Subir en la lista con más talles, más colores o más fotos | La lista sale igual |

Además, accesibilidad AA de las tres pantallas a 390 y 360 px, en claro y oscuro. La grilla se usa con teclado y cada casilla dice su color y su talle. El color nunca es la única señal.

## 11. Lo que hay que corregir en las pantallas

1. **«Una prenda»:** dice «quedan 3» y «queda 1». Pasa a «hay», «quedan pocos» y «no hay», también en la grilla (§12, punto 3).
2. **«Cargar una prenda»:** falta lo obligatorio: precio sin impuestos, cómo se consigue, arrepentimiento, nueva o usada y para quién es.
3. **«Cargar una prenda»:** falta un «Más datos», cerrado, con lo que «Una prenda» muestra y nadie carga: para qué, cómo rinde, peso, cuidado, cambio de talle y dónde se hizo.
4. **«Cargar una prenda»:** «Si un talle sale otra cosa, lo cambiás después» pasa a «Si un talle sale otra cosa, cargalo aparte».
5. **«Cargar una prenda»:** faltan los talles de niñez, los más grandes y «A medida», y la opción «No las cuento: marco si hay».
6. **«Cargar una prenda»:** «Se descuenta sola» aparece recién con la parte D, y «Ver mi stock», con el 5.18.
7. **«Una prenda»:** faltan «Medida en el M, las demás son calculadas», «Ninguno de estos talles te alcanza» y el enlace a la tabla de medidas del cuerpo, si el abogado dice que corresponde.
8. **«Ropa, calzado y deporte»:** «9 en tu talle» pasa a «9 en tu talle, de las que ves».
9. **«Qué querés ofrecer» y «Mis ofertas»:** falta la entrada a ropa y el toque para restar una.
10. **«Mis ofertas»:** falta «Volvió una… ¿Se puede vender?», con «Sí» y «No».

11. **Las tres pantallas:** faltaban la marca y los filtros por tipo de prenda y por talle. Los pidió la DH el 1-ene-2027.

Del 1 al 9 y el 11 ya están corregidos en el lienzo (versión 1798819668-8342) y en las fichas, salvo el enlace a la tabla de medidas del 7, que espera al abogado. El 10 se dibuja antes de la parte D.

## 12. Lo que decide la DH al firmar

1. **Entran las variantes, solo para ropa, calzado y accesorios.** Cambia el ADR-085 y precisa el final de la D-MA-14 («Siguen afuera variantes»). El resto del mercado sigue sin variantes, sin SKU y sin costos.
2. **La ropa, el calzado y los artículos deportivos se suman a los rubros para abrir.** Amplía la D-MA-37, que hoy no los nombra. No piden una habilitación especial para vender, como la comida. Sin esto, una tienda de ropa no puede publicar.
3. **Quien compra lee «quedan pocos», no el número.** Sigue la D-MA-14, que ya está firmada, y se corrige el dibujo. El número le contaría a la competencia cuánto vende cada uno.
4. **Un solo precio para todos los talles de una oferta** (§4).
5. **Contar por talle se adelanta al 5.18,** y es opcional: quien no quiere contar marca «hay» o «no hay» (§3).
6. **Nadie le dice al comercio cuántas personas esperan un talle** (§7).
7. **Una prenda que vuelve después de entregada espera que el comercio la mire** antes de ponerse a la venta. La que no llegó a entregarse vuelve sola. Precisa la D-MA-14, solo para estas prendas (§5).
8. **La marca la declara quien vende** (D-VI-11, en las fichas): con marca, sin marca o «La hago yo».
9. **Los números para empezar:** 8 colores, 12 talles, «quedan pocos» desde 2 (hasta que el 5.18 deje elegir), 20 avisos por cuenta y 60 días.

**Para el abogado, sin frenar la parte A.** La [ley 27.521](https://www.argentina.gob.ar/normativa/nacional/ley-27521-333533/texto) y el [decreto 375/2021](https://www.argentina.gob.ar/normativa/nacional/norma-350787/texto) piden a quien vende ropa o calzado mostrar la tabla normalizada de medidas del cuerpo, también en la venta a distancia. Dejan afuera los accesorios, lo hecho a medida y el diseño de autor. Las medidas de la prenda que guarda este paquete son otra cosa y no la reemplazan. No encontré publicada esa tabla para el comercio: el decreto la ata a un estudio del INTI, cuyos [resultados se presentaron en noviembre de 2024](https://www.infobae.com/tendencias/2024/11/06/las-medidas-del-cuerpo-de-los-argentinos-que-revelo-el-estudio-antropometrico-clave-para-la-ley-de-talles/). Hay dos preguntas: si hoy ya se puede exigir, y si alcanza con que la plataforma la muestre una vez para todos los comercios. También falta comprobar que la ley no esté entre las que derogó el Senado el 18-dic-2026 («Hojarasca»): las notas que leí no la nombran, y el texto oficial todavía no estaba publicado.
