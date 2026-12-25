# Especificación del paquete 5.17 — Comercio abierto: horarios, entrega y cobro al entregar

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 25-dic-2026 |
| Base | `main @ 73f89d0`, con las especificaciones del 5.8, del 5.10 y del 5.11 adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-10 a 12, 20 a 23, 27 a 30 y 33 |
| Pantallas | Aprobadas. Las doce están en `../pantallas/FICHAS_PANTALLAS_COMERCIO_ABIERTO.md`: «Mi negocio hoy», «Mis horarios», «Entrega y cobro», «Cómo lo recibís», «En camino», «Avisos del pedido», «Algo salió mal», «Mis entregas», «Pedido atrasado», «La vuelta», «Hoy no reparto» y «Falta algo al preparar» |
| Ventana | Después del 5.11. Hace falta para abrir |

## 1. Qué cambia para la persona

- **Quien compra** sabe si está abierto, elige cómo recibirlo y ve en qué paso va. Si no llega a tiempo, elige qué hacer.
- **Quien vende** abre y cierra con un toque, reparte cuando puede y avisa una sola vez si un día no sale.
- **La dirección** la ve solo quien la necesita, el tiempo que la necesita, y se borra sola.

La plataforma ordena la entrega y no la hace: no pone repartidores, no cobra el envío y no sigue a nadie en un mapa.

**Al abrir reparte el propio titular.** El equipo, armar la salida, rendir, la caja y el stock son del 5.18. Por eso la regla «quien reparte ve la dirección solo en camino» se nota recién ahí: hasta entonces, quien acepta y quien lleva son la misma persona.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| El horario es un texto libre en `activos_operativa` | No se puede saber si algo está abierto |
| El 5.11 deja pedir solo para pasar a buscar | No hay dirección, franja ni código |
| Las tres franjas están escritas en «Entrega y cobro» y otra vez, con otras horas, en «Mis horarios» | Son dos respuestas para la misma pregunta |
| No se lee ninguna alerta del Servicio Meteorológico | «No te cuenta en contra» no se puede comprobar |

## 3. Abierto o cerrado

Una sola función del servidor contesta por un comercio y una hora. La usan la ficha, la lista, el encargo, la portada y los avisos. Ninguna pantalla lo calcula por su cuenta.

Mira en este orden, y gana la primera que se cumple:

1. **El freno** del comercio o del lugar (5.13): no recibe pedidos.
2. **La llave** que tocó el titular: cerrado o en pausa hasta una hora.
3. **Un cierre** de unos días: ni local ni pedidos.
4. **Un feriado,** según lo que eligió: cierra, como un domingo o como cualquier día. Sale de la tabla `feriados` del 5.11.
5. **El horario** de ese día.

- El local, los pedidos y la entrega tienen cada uno el suyo. Los dos primeros aceptan hasta tres turnos por día, y uno puede terminar al día siguiente.
- Los turnos no se pisan, tampoco el que pasa la medianoche con el primero del día siguiente.
- **Lo que se cierra «hasta» una hora se abre solo.** Se calcula al leer: no hay tarea que pueda fallar.
- La hora es la de San Juan, con el reloj del servidor.
- **Sin horario cargado no se dice «abierto» ni «cerrado».** Se muestra el texto que ya tenía, y para recibir pedidos hay que cargarlo. Entra en `faltaParaRecibirPedidos`.
- Con el local cerrado se puede pedir si los pedidos están abiertos, y dice desde cuándo se prepara. Las 48 horas para contestar (5.11 §3) se cuentan desde que abre.

**La pausa sola** (D-MA-10). Un pedido cuenta como «sin contestar» a las 2 horas con el local abierto. Quien no tiene local a la calle cuenta de 9 a 21. Dos seguidos ponen los pedidos en pausa hasta que el titular los active, y sale el aviso del 5.19. Los dos tienen que ser de cuentas distintas: si no, una persona podría pausar a un comercio.

Con esto el 5.10 suma «Abierto ahora», «Me lo llevan» y «Con envío», y el paso «primero lo abierto» del orden.

## 4. Cómo se entrega y cuándo se cobra

- **Cuatro formas:** retiro, entrega propia, punto de encuentro y solo en el local. La última saca a las otras. Una oferta puede tener las suyas.
- **Las franjas** son fijas: de 9 a 12, de 12 a 15, de 15 a 18, de 18 a 21 y de 21 a 24. Se eligen por día en «Mis horarios», y «Entrega y cobro» las muestra. Con las tres del dibujo, «De noche» no se usaría nunca: acá es la de 21 a 24.
- **El tope por franja** se cuenta al mandar el pedido y no al aceptarlo, para no ofrecer un lugar que ya no hay. Se libera si vence, se cancela o el comercio no puede. Va con `turno()`.
- **Una franja deja de ofrecerse** cuando está completa, cuando ya empezó o cuando no alcanza el tiempo de preparación.
- **Cuándo se paga** se elige por lugar y para la noche. Si dicen cosas distintas, vale la de la noche.
- **Efectivo.** Un pedido que pasa el tope se paga antes. Quien compra dice con cuánto paga y el servidor calcula el vuelto.
- **El costo del envío** sale de «Dónde entrego» (5.11 §11) y se ve antes de seguir. Lo «grande» del 5.8 no ofrece entrega si el comercio no lo marca aparte.
- **Punto de encuentro:** un lugar público con nombre. Pasa el control de datos del 5.13.
- **La comida:** envase, caja y carnet se muestran como «declarado por el comercio».
- Cambiar algo acá no toca los pedidos ya mandados.

## 5. La dirección

| Momento | Quién la ve |
|---|---|
| Al escribirla | Solo quien compra. No se guarda en el teléfono |
| Enviado | Nadie. El comercio ve el lugar, por ejemplo «Centro» |
| Aceptado | El comercio |
| Entregado, cancelado, vencido o «No puedo» | Nadie, salvo un problema abierto |
| 15 días después de terminar, o al cerrarse el problema, lo que pase último | Se borra |

- Tres formas: barrio, manzana y casa; calle y número; paraje y referencia. Ninguna exige calle y número.
- El punto en el mapa lo pone la persona. No se pide la ubicación del teléfono.
- Va cifrada en una tabla propia. **No entra en la copia del pedido,** que dura 3 años: la copia dice «Entrega en Centro».
- Si el comercio no llegó a aceptar, se borra en el momento: nadie la necesitó.
- Con un problema abierto, el comercio la vuelve a ver solo si tiene que llevar algo de nuevo.
- Cada vez que se abre queda en `accesos_a_datos`.
- Lo borrado sigue en las copias de respaldo hasta 35 días, y la pantalla de privacidad lo dice.

## 6. En camino

La entrega del 5.11 §3 suma estos valores: `salio`, `en_la_puerta`, `no_recibieron`, `a_confirmar` y `entregado`.

**El código.**

- Se crea al marcar «Salió»: 4 números al azar. Uno nuevo por cada salida, y el anterior deja de servir.
- **El comercio nunca lo recibe.** No está en ninguna respuesta suya, ni en los avisos, los registros o el teléfono de quien reparte.
- Quien compró lo guarda en su teléfono apenas lo ve, y así se muestra sin señal.
- A los 5 intentos se bloquea. Se le pregunta a quien compró si lo recibió.

**Sin señal.** El teléfono de quien reparte guarda cada paso con su hora y lo sube después, una sola vez. El código escrito queda `a_confirmar`. Si no coincide, se le pregunta a quien compró. Mientras está así, el pedido no pasa a «Atrasado».

**«Cobré y entregué»** marca las dos cosas: entró la plata y se entregó. Con el código bien puesto, quien compró no puede decir después que no llegó, pero sí que llegó mal.

**Si nadie abre.** Se espera lo que fijó el comercio, contado desde «Estoy en la puerta». Después elige quien compró: que vuelvan, pasar a buscarlo o cancelar. Lo que marca quien reparte es una sugerencia. Si volver cuesta otro envío, se acepta antes.

**«No me siento seguro»** no guarda el motivo. Queda igual que un «no se pudo entregar», también para la administración: nadie puede contar cuántas veces lo usó una persona.

**Los pedidos del día** quedan guardados en el teléfono del comercio (D-MA-33), sin direcciones. Las direcciones de una salida se guardan mientras dura y se borran al terminar cada entrega o al cerrar la sesión.

## 7. Los avisos del pedido

- Tres fijos por lado. No hay texto libre ni fotos.
- Cada uno se manda una vez cada 10 minutos, y ninguno después de terminar.
- Van en una tabla propia y se borran junto con la dirección.
- «Hoy no llegamos» abre las opciones de §8. No cambia el pedido.
- «Salió» y «Está en la puerta» son las dos que llegan al teléfono (5.19). El aviso no dice el código, la dirección ni el comercio.

## 8. Cuando algo cambia

«Falta algo», «otra franja», «hoy no reparto», «volver a llevarlo» y «algo salió mal» son lo mismo por adentro: **una parte propone, la otra elige, y sin respuesta nada cambia.** Van en una sola tabla, `encargo_propuestas`.

- Hay una abierta por vez en cada pedido. Al contestar o vencer se cierra.
- Lo aceptado se suma a la copia, con su hora. El total nunca sube sin una respuesta de quien compró.
- Si ya pagó y el total baja, nace una devolución (5.11 §6).

| Caso | Quién elige | Qué puede elegir | Si no contesta |
|---|---|---|---|
| Falta algo | Quien compró | El cambio, sacarlo o cancelar todo | El pedido espera |
| Otra franja, antes de que venza | Quien compró | Sirve o no sirve | Sigue la de antes |
| Hoy no reparto | Quien compró | Otra franja, retirar o cancelar | Espera. Al pasar la franja, «Atrasado» |
| Atrasado | Quien compró | Que lo cumplan, otro producto o la plata | Espera |
| Algo salió mal | Primero el comercio propone, después quien compró | Lo que propuso, o pasar a un problema | A las 24 horas pasa a problema |

**Atrasado** (D-MA-20). Se marca solo al terminar la franja, si no hay entrega ni código a confirmar. Vale también si el comercio no tuvo la culpa: quien compró elige igual. «Que lo cumplan» muestra las franjas libres que tiene el comercio. Si en 24 horas no ofrece ninguna, se vuelve a elegir.

**Algo salió mal.** La regla dice «en el día». Si se avisa a las 23, el día dura una hora: por eso son 24 horas desde el aviso. Los 5 días hábiles del problema empiezan ahí. Lo que se lleva de nuevo es otra salida del mismo pedido, con otro código y sin costo.

**Hoy no reparto.**

- Cierra las franjas que quedan del día y avisa a cada persona, una vez.
- «Al final sí reparto» vuelve atrás solo para quien no eligió.
- Quien pasa a buscarlo no paga el envío.

**Qué quiere decir «no te cuenta en contra».** Los atrasos no se publican ni cambian el orden. Lo único que pesa es «¿Estuvo el día acordado?» en «Cómo salió». Con alerta naranja o roja, esa respuesta de ese día no se suma. Las otras dos, sí.

## 9. La alerta del Servicio Meteorológico

- La [ficha de la Organización Meteorológica Mundial](https://alertingauthority.wmo.int/authorities.php?recId=4) nombra una dirección oficial con las alertas de la Argentina en formato CAP: `ssl.smn.gob.ar/CAP/AR.php`. **No la probamos:** antes de programar hay que confirmar que responde, si trae el nivel y el departamento, y con qué permiso se usa.
- Se lee cada 30 minutos desde el servidor. Se guarda departamento, nivel, desde, hasta y el enlace.
- **No se muestra como alerta** a la gente: la plataforma no reemplaza el aviso oficial. Sirve solo para esta cuenta.
- Si la fuente no responde, la pantalla dice «Todavía no pudimos comprobar la alerta». Cuando vuelva, se comprueba con la fecha.
- Si la dirección no sirve, el paquete sale igual sin la parte F: el motivo se anota y no descuenta nada.

## 10. La vuelta

- Empieza con un arrepentimiento o con un problema donde se acordó devolver el producto. Si no había salido, no hay vuelta: se cancela.
- El comercio tiene 2 días hábiles para ofrecer una forma o más. Si no ofrece ninguna, quien compró puede llevarlo al local, o seguir por un problema.
- **El código de vuelta** lo ve el comercio y lo escribe quien devuelve. 5 intentos, uno por vuelta, y se puede escribir sin señal.
- Con el código empiezan los 5 días hábiles para devolver la plata, con el envío de ida incluido.
- **«La recibió y no me da el código»** queda anotado. El comercio tiene 2 días hábiles para confirmar o decir que no la recibió. Si no contesta, se toma por recibida en la fecha del aviso. Si dice que no, va a un problema.
- «No está como lo mandé» abre un problema del lado del comercio. Es el único que puede abrir.
- El comercio ve «se arrepintió» y nada más.

## 11. Datos

| Tabla | Qué guarda | Hasta cuándo |
|---|---|---|
| `comercio_horarios` | Qué (local, pedidos o entrega), día, desde y hasta | Mientras vende |
| `comercio_cierres` | Desde y hasta | Un año después |
| `comercio_estado` | Las dos llaves, hasta cuándo y si la pausa fue sola. Qué hace los feriados | Mientras vende |
| `comercio_entrega` | Formas, preparación, mínimo, espera, tope por franja, efectivo, pagos por lugar y lo declarado de la comida | Mientras vende |
| `encargo_entregas` | Forma, lugar, franja, costo, con cuánto paga, en qué paso va | Con el encargo |
| `encargo_direcciones` | La dirección cifrada, `borrar_en` | §5 |
| `encargo_salidas` | Número de salida, código cifrado, intentos, horas de cada paso | El código, al terminar. El resto, con el encargo |
| `encargo_avisos` | Cuál, de qué lado y cuándo | Con la dirección |
| `encargo_propuestas` | Qué, opciones, respuesta y vencimiento | Con el encargo |
| `encargo_vueltas` | Forma, cuándo, código cifrado, intentos | El código, al terminar. El resto, con el encargo |
| `alertas_smn` | §9 | Un año |

- `encargo_pasos` del 5.11 suma los pasos nuevos. No guarda la dirección, el código ni «No me siento seguro».
- El sello es el mismo `encargo.paso`. No se suma ninguno.
- El texto de `activos_operativa.horario` no se convierte solo. El titular lo ve al lado mientras carga el nuevo.
- El borrado va en la tarea diaria del 5.7 §8. Un problema abierto corre `borrar_en`.

## 12. Rutas

Las escrituras usan `registrar()`, `turno(tx, 'encargo:' + id)` y `version`. Lo ajeno contesta 404. Las respuestas con dirección o código llevan `no-store`.

| Ruta | Quién | Reglas |
|---|---|---|
| `GET` y `PUT /api/comercios/:id/horarios`, `/cierres` y `/entrega` | El titular | §3 y §4 |
| `POST /api/comercios/:id/llaves` | El titular | Local o pedidos, y hasta cuándo. Con el freno puesto, 409 |
| `GET /api/comercios/:id/hoy` | El titular | Lo pendiente, lo urgente primero |
| `POST /api/mercado/entrega` | Cualquiera | Formas, franjas libres y costos para un lugar y una lista. No recibe la dirección |
| `POST /api/encargos` (5.11) | Con sesión | Suma la forma, la franja y la dirección. La huella no la incluye |
| `GET /api/comercios/:id/encargos/:n/direccion` | El titular | Según §5. Se anota |
| `POST /api/comercios/:id/encargos/:n/…` | El titular | `salio`, `en-la-puerta`, `entregar`, `nadie-abre`, `no-entrego`, `proponer` |
| `GET /api/encargos/:id/codigo` | Quien compró | Solo en camino |
| `POST /api/encargos/:id/elegir` y `/algo-mal` | Quien compró | §8 |
| `POST` y `GET /api/encargos/:id/avisos` | Las dos partes | §7 |
| `POST` y `DELETE /api/comercios/:id/hoy-no-reparto` | El titular | §8 |
| `POST /api/vueltas/:id/…` | Cada lado, lo suyo | §10 |

**Avisos** (5.19). Usa «Tus pedidos quedaron en pausa», «Salió», «Está en la puerta» y «Te toca elegir algo». Suma dos que no van al teléfono: «Eligieron sobre un pedido», al comercio; y «Te devuelven un producto», al comercio. Con la función de §3, los avisos del comercio ya pueden esperar a que abra.

## 13. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | Horarios, feriados, llaves y la función de §3, con «Mis horarios», «Mi negocio hoy» y lo que suma el 5.10 | 5.10 y 5.11, partes C y E |
| B | «Entrega y cobro» y «Cómo lo recibís», con la dirección y su borrado | A y 5.11, parte G |
| C | «Mis entregas», «En camino» y «Avisos del pedido», con el código y sin señal | B y 5.19, parte D |
| D | «Falta algo», «Hoy no reparto», «Pedido atrasado» y «Algo salió mal» | C |
| E | «La vuelta» | D y 5.11, parte F |
| F | La alerta del Servicio Meteorológico | D y la prueba de §9 |

A sirve sola: la portada ya dice quién está abierto.

## 14. Listo cuando

Quien no lo programó intenta cada uno de estos ataques y ninguno funciona. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Ver la dirección antes de aceptar, después de entregar o con otro comercio | 404, y el intento queda anotado |
| 2 | Encontrar una dirección en la copia, los sellos, los registros, los avisos, el RAG o los datos abiertos | No está |
| 3 | Buscar el código en todas las respuestas que recibe el comercio | No está |
| 4 | Adivinar el código | Se bloquea al quinto |
| 5 | Usar el código de otro pedido o el de una salida anterior | No cierra |
| 6 | Subir dos veces la misma entrega anotada sin señal | Una sola |
| 7 | Mandar una hora inventada desde el teléfono para no quedar atrasado | Se guardan la del teléfono y la del servidor. Sin código correcto no hay entrega |
| 8 | Dos pedidos a la vez por el último lugar de una franja | Entra uno |
| 9 | Subir el total con un cambio, una franja o un reintento | Rechazado sin la respuesta de quien compró |
| 10 | Contestar por la otra parte | 403 |
| 11 | Pausar a un competidor con dos pedidos de la misma cuenta | No se pausa |
| 12 | Volver a recibir pedidos con el freno puesto | 409 |
| 13 | Cambiar la hora del teléfono para ver «Abierto» | Manda el servidor |
| 14 | Turnos que se pisan pasando la medianoche | No se guardan, y dice cuáles |
| 15 | Decir «mal tiempo» sin alerta | Se anota y no descuenta nada |
| 16 | Una respuesta rota o con entidades externas desde la fuente de alertas | Se descarta. No se cae nada |
| 17 | Saber cuántas veces alguien usó «No me siento seguro» | No hay de dónde sacarlo |
| 18 | No contestar una vuelta para no devolver la plata | A los 2 días hábiles se toma por recibida |

Además, accesibilidad AA de las doce pantallas a 390 y 360 px, en claro y oscuro. El código se lee número por número en un lector de pantalla.

## 15. Lo que hay que corregir en las pantallas

1. **«Entrega y cobro»:** las franjas se eligen en «Mis horarios». Acá se ven, con un enlace para cambiarlas.
2. **«Mis horarios» · la entrega:** en vez de «Desde» y «Hasta», las cinco franjas de §4.
3. **«Mis horarios»:** falta el estado sin nada cargado, con el texto viejo a la vista.
4. **«Algo salió mal»:** «Si hoy no te contesta» pasa a «Si en 24 horas no te contesta».
5. **«Mis entregas»:** al tocar «Nadie abre», lo que marca quien reparte se propone, y elige quien compró.
6. **«Hoy no reparto»:** falta «Todavía no pudimos comprobar la alerta».
7. **«La vuelta»:** falta «Decir que no la recibí», del lado del comercio, y el plazo de 2 días hábiles.
8. **«Mi negocio hoy»:** hasta el 5.18 no se muestran «Cobros de hoy» con la suma del día, «Salidas», «Stock», «Mi equipo» ni «Caja».

## 16. Lo que decide la DH al firmar

1. **«Sin contestar» son 2 horas con el local abierto,** y los dos pedidos seguidos tienen que ser de cuentas distintas (§3).
2. **Cinco franjas fijas,** en vez de las tres del dibujo. La de 21 a 24 es «la noche» (§4).
3. **El lugar en la franja se toma al mandar el pedido** (§4).
4. **«En el día» son 24 horas** cuando algo salió mal (§8).
5. **Con alerta naranja o roja no se suma «¿Estuvo el día acordado?»** de ese día (§8).
6. **Una vuelta sin respuesta se toma por recibida** a los 2 días hábiles (§10).
7. **«No me siento seguro» no se guarda** (§6).
8. **Con el local cerrado, las 48 horas para contestar** (5.11, regla 1) empiezan cuando abre (§3).

Para el abogado, sin frenar la programación: si el reparto propio queda fuera de la ley 27.802, qué le toca al comercio por quien reparte, y si la regla 6 es válida. A cada municipio: qué pide para repartir comida y para abrir de noche.
