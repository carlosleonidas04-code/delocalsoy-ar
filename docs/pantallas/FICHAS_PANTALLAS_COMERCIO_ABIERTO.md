# Fichas de las pantallas del comercio abierto: tablero, entregas y stock

Estado: pantallas aprobadas por la DH el 23-dic-2026, y las de normas, vuelta y seguridad el 24-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5, en dos partes. **Paquete 5.17, para abrir:** «Mi negocio hoy» en su versión corta, los horarios, entrega y cobro, cómo lo recibís, en camino, los avisos, lo que salió mal, las entregas que hace el propio titular, el pedido atrasado, la vuelta, «Hoy no reparto» y «Falta algo al preparar». **Paquete 5.18, después de abrir:** el equipo, armar la salida, entrar a repartir, rendir, la caja y el stock.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 23 pantallas. Es lo que usa quien vende para trabajar todos los días, y lo que ven quien reparte y quien espera el pedido. Se suma a `FICHAS_PANTALLAS_MI_COMERCIO.md` y a `FICHAS_PANTALLAS_MERCADO.md`: sus reglas valen también acá.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- Manda `../mercado/ADR-095_MERCADO_ABIERTO_Y_PAGO_DIRECTO.md`, secciones 10, 12 y 13.
- **Dos llaves** (D-MA-10). El local y los pedidos se abren y se cierran por separado. El local, los pedidos y la entrega tienen cada uno su horario.
- **La plataforma ordena la entrega y no la hace** (D-MA-11). Quien reparte es del comercio. La plataforma no lo contrata, no le paga y no cobra el envío.
- La entrega se cierra con el código que dice quien recibe. Aparece cuando el pedido sale, sirve una vez y se bloquea a los 5 intentos. Dice que llegó, no que está bien (D-MA-21).
- **Si no llega en su franja, elige quien compró** (D-MA-20): que lo cumplan, otro producto o la plata.
- **La vuelta la paga el comercio** y se cierra con un código, igual que la ida (D-MA-28).
- **No se promete de más** (D-MA-29): hay un tope por franja, «Hoy no reparto» avisa a todos, y nada cambia sin que quien compró acepte. El total nunca sube solo.
- **Reparto cuidado** (D-MA-22): quien reparte puede no entregar si no se siente seguro, y no le cuenta en contra.
- La dirección puede ser barrio, manzana y casa, o paraje y una referencia (D-MA-27).
- Sin señal, el código se escribe igual y la entrega queda «A confirmar» (D-MA-30).
- **La dirección está protegida** (D-MA-12). Se pide solo si hay entrega. La ve el comercio al aceptar, y quien reparte solo en camino. Se borra a los 15 días de la entrega o al cerrarse un problema, lo que pase último. Los avisos se borran con ella.
- El teléfono de quien compra no se muestra a nadie. No se rastrea a quien reparte.
- **Cada rol ve lo que necesita** (D-MA-13). Solo el titular cambia los permisos y la cuenta para cobrar.
- **Stock con cantidades, si el comercio quiere** (D-MA-14). Elección de la DH del 23-dic-2026: «Con cantidades». Se elige por producto. Aceptar un pedido aparta; cancelarlo devuelve. Quien compra nunca ve el número.
- Hasta que llegue el stock, el comercio marca a mano «Hoy hay» u «Hoy no hay».
- Ningún pedido se cancela solo.
- No entran variantes, SKU, insumos, costos ni fiados. No reemplaza la factura.
- Los botones que son una opción llevan una tilde cuando están elegidos. En los textos no se copia.
- Quien compra ve un toldo amarillo. Quien vende y quien reparte, uno verde.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Mi negocio hoy

> Hasta el 5.18 no se muestran «Cobros de hoy», «Mi día», «Salidas», «Stock», «Mi equipo» ni «Caja» (5.17 §15, firmado por la DH el 25-dic, #1164). Sus fichas siguen abajo para después.

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-tablero)

**Para qué:** ver qué hay que hacer hoy, y abrir o cerrar el local y los pedidos por separado.

**Cómo se comporta:**

- Hay dos llaves: una para el local y otra para los pedidos. Tocar una no mueve la otra.
- Al cerrar o pausar se elige hasta cuándo. Lo que ya se aceptó sigue igual.
- Debajo se ve la frase que lee quien compra.
- «Para hacer ahora» va de lo más urgente a lo menos urgente. Cada cosa se resuelve con un botón.
- Con dos pedidos seguidos sin contestar en horario, los pedidos se pausan solos y se avisa.
- «Entregas de hoy», «Mi día», el stock, las salidas y el equipo llegan con el paquete 5.18.
- «Hoy no reparto» y «Falta algo de un pedido» están a un toque.
- Si los pedidos del lugar están frenados, lo dice arriba de todo con el motivo.

**Aceptación:**

- La frase que ve quien compra la calcula el servidor con los horarios y las dos llaves. Es la misma en la ficha, la lista y el encargo.
- Lo que se cierra «hasta» una hora se abre solo a esa hora.
- Cada rol ve solo su parte: el mostrador no ve la cuenta para cobrar y quien reparte no entra acá.
- Lo que no llegó no se muestra. No queda ningún botón que no haga nada.
- Con el freno puesto, el comercio no puede volver a recibir pedidos por su cuenta.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Mi negocio hoy
Panadería de ejemplo · lunes 14 dic, 10:20
[ El local: abierto · Cierra solo a las 13. Tocá para cerrar antes. ]
[ Pedidos: recibís · Las 24 horas. Tocá para pausar. ]
Quien compra ve: «Abierto hasta las 13. Pedí o pasá»
Para hacer ahora
Contestar el pedido 118 | hace 25 min
2 kilos de pan casero, para hoy a la tarde.
[ Contestar ] → Mi comercio, encargos
Preparar el pedido 115 | para las 12
Una docena de semitas. Pasa a buscarla.
[ Ya está listo ]
Ver si entró un pago | $ 8.400
Pedido 112. Mirá tu cuenta y confirmalo.
[ La plata entró ]
Salir a entregar | de 18 a 21
3 entregas: 2 en Centro y 1 en Trinidad.
[ Ver las entregas ] → Quien reparte · mis entregas
Primero lo más urgente.
Entregas de hoy
Centro, de 18 a 21 | 2 entregas
Trinidad, de 18 a 21 | 1 entrega
Pasan a buscar | 4 pedidos
[ Ver las entregas ] → Quien reparte · mis entregas
Mi negocio
[ Ofertas ] → Mi comercio, ofertas
[ Horarios ] → Mis horarios
[ Entrega y cobro ] → Entrega y cobro
[ Promociones ] → Una promoción
[ Hoy no reparto ] → Hoy no reparto
[ Falta algo de un pedido ] → Falta algo al preparar
Los cobros del día, las salidas, el stock, el equipo y la caja se suman más adelante.

(al tocar «El local: abierto»)
¿Hasta cuándo cerrás el local?
[ Hasta el turno de la tarde · Abre solo a las 17 ]
[ Por hoy · Abre solo mañana a las 8 ]
[ Hasta que lo abra yo ]
[ Cerrar el local ]
[ Dejarlo abierto ]

(al cerrarlo)
[ El local: cerrado · Cerrado hasta el turno de la tarde. Tocá para abrir. ]
Quien compra ve: «Cerrado. Tu pedido se prepara hoy desde las 17»

(al tocar «Pedidos: recibís»)
¿Hasta cuándo pausás los pedidos?
[ Una hora ]
[ Por hoy ]
[ Hasta que los active yo ]
[ Pausar los pedidos ]
[ Seguir recibiendo ]
Los que ya aceptaste siguen igual.

(al pausarlos)
[ Pedidos: en pausa · En pausa por una hora. Tocá para volver. ]
Quien compra ve: «Abierto. Hoy no toma pedidos, podés pasar»

(si quedan dos pedidos seguidos sin contestar)
Quedaron dos pedidos sin contestar y los pusimos en pausa, para que no prometas de más.
[ Pedidos: en pausa · En pausa hasta que los actives vos. Tocá para volver. ]
[ Volver a recibir pedidos ]
Quien compra ve: «Abierto. Hoy no toma pedidos, podés pasar»

(de noche)
[ El local: cerrado · Abre solo mañana a las 8. ]
Quien compra ve: «Cerrado. Tu pedido se prepara mañana desde las 8»

(si los pedidos están frenados en el lugar)
[ Pedidos: frenados en Centro · Vuelven solos cuando se saque el freno. ]
Cortamos los pedidos nuevos en Centro, por una falla de la plataforma. No es por tu comercio y no te cuenta en contra. Entregá los que ya aceptaste.
Quien compra ve: «Abierto. Por ahora no se pueden hacer pedidos»

(hasta que llegue el paquete 5.18, no se ven «Entregas de hoy» ni «Mi día», y «Mi negocio» queda así)
Mi negocio
[ Ofertas ] → Mi comercio, ofertas
[ Horarios ] → Mis horarios
[ Entrega y cobro ] → Entrega y cobro
[ Promociones ] → Una promoción
```

### Mis horarios

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-horarios)

**Para qué:** decir cuándo abre el local, cuándo se puede pedir y cuándo se reparte.

**Cómo se comporta:**

- El local, los pedidos y la entrega tienen cada uno su horario.
- Cada día está cerrado, con turnos o las 24 horas. Los turnos son hasta tres.
- La entrega no usa «Desde» y «Hasta»: cada día reparte o no, y elige entre cinco franjas fijas, de 9 a 12, de 12 a 15, de 15 a 18, de 18 a 21 y de 21 a 24 (5.17 §4). «Entrega y cobro» las muestra.
- Sin nada cargado, muestra el texto viejo de la ficha a la vista y «Cargar mis horarios».
- Un turno puede terminar al día siguiente, y la pantalla lo dice.
- Lo de un día se copia de lunes a viernes con un toque.
- Se elige qué pasa los feriados y se cargan cierres por unos días. En esos días tampoco se reciben pedidos.
- Quien no tiene local a la calle lo marca.
- Si es solo por hoy, lleva a «Hoy no reparto».

**Aceptación:**

- Los turnos de un día no se pisan. Si se pisan, no se guarda y dice cuáles.
- Sin local a la calle, la ficha muestra solo el lugar. El domicilio para reclamos se ve en «Datos de quien vende» y puede ser otro que el de la casa.
- La hora es la de San Juan, aunque el teléfono tenga otra.
- Los feriados son los nacionales y los de San Juan.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Mis horarios
El local, los pedidos y la entrega van cada uno con el suyo.
¿Qué horario cambiás?
[ El local · Cuándo está abierta la puerta ]
[ Los pedidos · Cuándo te pueden pedir por acá ]
[ La entrega · Cuándo salís a repartir ]
Tocá un día
[ Lunes · 8 a 13 y 17 a 21 ]
[ Martes · 8 a 13 y 17 a 21 ]
[ Miércoles · 8 a 13 y 17 a 21 ]
[ Jueves · 8 a 13 y 17 a 21 ]
[ Viernes · 8 a 13 y 17 a 21 ]
[ Sábado · 8 a 13 y 17 a 21 ]
[ Domingo · cerrado ]
Lunes, el local
[ Cerrado ]
[ Con turnos ]
[ 24 horas ]
Turno 1
[ Sacar ]
Desde
(lista, cada media hora: 0:00 / 0:30 / … / 23:30)
Hasta
(lista, cada media hora: 0:00 / 0:30 / … / 23:30)
Turno 2
[ Sacar ]
Desde
(lista, cada media hora: 0:00 / 0:30 / … / 23:30)
Hasta
(lista, cada media hora: 0:00 / 0:30 / … / 23:30)
[ Sumar otro turno ]
[ Copiar de lunes a viernes ]
Los feriados
[ Cierro ]
[ Como un domingo ]
[ Como cualquier día ]
Cerrar unos días
[ Es solo por hoy: no reparto ] → Hoy no reparto
Desde
(campo: fecha)
Hasta
(campo: fecha)
[ Agregar el cierre ]
[ ] No tengo local a la calle
[ Guardar los horarios ]
Antes de abrir de noche o las 24 horas, preguntá en tu municipio qué te piden.

(con «La entrega»)
Lunes, la entrega
[ No reparto ]
[ Reparto ]
Franjas de reparto
[ De 9 a 12 ]
[ De 12 a 15 ]
[ De 15 a 18 ]
[ De 18 a 21 ]
[ De 21 a 24 ]
Son fijas, iguales para todos. Quien compra elige una de las que marcaste. «Entrega y cobro» las muestra.

(sin nada cargado)
Todavía no cargaste tus horarios
Mientras tanto, tu ficha muestra lo que escribiste antes:
«Lunes a sábado, 8 a 13 y 17 a 21.»
Ese texto no dice si estás abierto ahora. Con los horarios cargados, tu ficha dice sola «Abierto» o «Cerrado», y quien compra elige una franja.
[ Cargar mis horarios ]

(si falta algo o hay un error, uno por vez)
Poné desde cuándo y hasta cuándo cerrás.

(al guardar)
[ Mi negocio hoy ] → Mi negocio hoy
Mis horarios
El local, los pedidos y la entrega van cada uno con el suyo.
✓ Listo. Tus horarios ya se ven.
El local hoy | 8 a 13 y 17 a 21
Pedidos hoy | las 24 horas
Entrega hoy | 18 a 21
[ Cambiar algo ]
[ Volver a mi negocio ] → Mi negocio hoy

(al tocar «Los pedidos»)
[ {día} · las 24 horas ]
{…}
Lunes, los pedidos
Todo el día, sin cerrar.

(al tocar «La entrega»)
[ {día} · 18 a 21 ]
{…}
Lunes, la entrega
Horario

(al tocar un día que está cerrado, por ejemplo el domingo)
Domingo, el local
Ese día no.

(si queda un solo turno)
[ Lunes · 17 a 21 ]
Horario

(si un turno pasa la medianoche)
Termina al día siguiente.

(al sumar otro turno)
Turno 3
[ Sacar ]

(al tocar «Copiar de lunes a viernes»)
✓ Copiado de lunes a viernes.

(al marcar «No tengo local a la calle»)
Tu domicilio no se publica. Se ve solo el lugar: Centro, Capital.

(al tocar «Agregar el cierre»)
Cerrado del 10 ene al 20 ene. Tampoco se reciben pedidos.
[ Sacar este cierre ]
```

### Entrega y cobro

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-entregas)

**Para qué:** elegir cómo llega lo que se vende y cuándo se cobra.

**Cómo se comporta:**

- Hay cuatro formas: retiro, entrega propia, punto de encuentro y solo en el local. Las tres primeras se suman; la última saca a las otras.
- Cada forma que se marca abre sus preguntas.
- Se cobra antes o al recibir. Se elige por zona y, aparte, para la noche.
- El comercio pone un tope de efectivo por entrega.
- Los lugares y el costo se cambian en «Dónde entrego».
- Se elige cuántas entregas se hacen por franja. Cuando se completa, esa franja no se ofrece más.
- Quien lleva comida declara el envase, la caja y el carnet de manipulación de quien reparte.
- «Hoy no reparto» está acá, en los horarios y en «Mi negocio hoy».

**Aceptación:**

- El punto de encuentro es un lugar público. Sin nombrarlo no se guarda.
- Quien compra ve solo las formas y los pagos que valen para su lugar y su horario.
- Un pedido que pasa el tope de efectivo se paga antes de salir.
- Cambiar algo acá no cambia los pedidos ya aceptados.
- Lo de la comida se muestra como «declarado por el comercio», nunca como comprobado.
- Dos pedidos a la vez no pasan el tope de una franja.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Entrega y cobro
Elegí cómo llega lo que vendés y cuándo te pagan.
¿Cómo entregás? Podés marcar varias
[ Pasan a buscarlo · Por el local ]
[ Lo llevo yo · O alguien de mi equipo ]
[ Punto de encuentro · Un lugar público, si no tenés local ]
[ Solo en el local · No hago pedidos ni entregas ]
Pasan a buscarlo
¿Cuánto tardás en prepararlo?
[ En el momento ]
[ Una hora ]
[ De un día para otro ]
Lo llevás vos
Adónde y cuánto | Centro, Capital y Rivadavia
[ Cambiar los lugares y el costo ] → Dónde entrego
Pedido mínimo
[ Sin mínimo ]
[ $ 3.000 ]
[ $ 5.000 ]
En qué franjas repartís
Lunes a sábado, de 18 a 21.
[ Cambiarlas en «Mis horarios» ] → Mis horarios
¿Cuántas entregas podés hacer por franja?
[ Hasta 5 ]
[ Hasta 10 ]
[ Hasta 20 ]
[ Sin tope ]
Cuando se completa, esa franja no se ofrece más.
Si nadie abre, ¿cuánto esperás?
[ 5 minutos ]
[ 10 minutos ]
[ 15 minutos ]
Si llevás comida
[ ] Viaja en envase cerrado y en una caja solo para alimentos
[ ] Quien reparte tiene el carnet de manipulación
Se muestra como «declarado por el comercio». No lo comprobamos.
Si un día no podés
Avisás una vez y les ofrecemos otra franja a todos.
[ Hoy no reparto ] → Hoy no reparto
¿Cuándo te pagan?
Centro
[ Antes de salir ]
[ Al recibir ]
[ Como prefieran ]
El resto de Capital
[ Antes de salir ]
[ Al recibir ]
[ Como prefieran ]
Rivadavia
[ Antes de salir ]
[ Al recibir ]
[ Como prefieran ]
De noche, en cualquier lado
[ Antes de salir ]
[ Al recibir ]
[ Como prefieran ]
Efectivo
¿Hasta cuánto aceptás por entrega?
[ Nada ]
[ $ 10.000 ]
[ $ 20.000 ]
[ $ 30.000 ]
Quien compra avisa con cuánto paga, así llevás el vuelto. El tope evita repartir con mucha plata encima.
[ Guardar ]
Cada oferta puede tener su propia forma: una torta se retira y el pan se lleva.

(si falta algo o hay un error, uno por vez)
Poné el lugar público donde se encuentran.

(al guardar)
[ Mi negocio hoy ] → Mi negocio hoy
Entrega y cobro
Elegí cómo llega lo que vendés y cuándo te pagan.
✓ Listo. Ya se ve en tus ofertas.
Pasan a buscarlo | listo en una hora
Lo llevo yo | de 18 a 21
[ Cambiar algo ]
[ Volver a mi negocio ] → Mi negocio hoy

(al tocar «Punto de encuentro»)
Punto de encuentro
¿En qué lugar público?
(campo)
Una plaza, una terminal, un centro vecinal. No pongas una casa.

(al tocar «Solo en el local»)
Tus ofertas van a decir «Se compra en el local».

(al guardar, con punto de encuentro)
Punto de encuentro | {lugar}

(al guardar, si es solo en el local)
✓ Listo. Ya se ve en tus ofertas.
Entrega | solo en el local
```

### Quien compra · cómo lo recibís

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-recibir)

**Para qué:** elegir cómo se recibe un pedido y cuándo se paga, antes de mandarlo.

**Cómo se comporta:**

- Se ven solo las formas que ofrece ese comercio, con su costo y su horario.
- La dirección se pide solo si hay entrega. Puede ser barrio, manzana y casa; calle y número; o paraje y una referencia.
- Al pagar en efectivo se dice con cuánto, para que lleven el vuelto.
- Con el local cerrado se puede pedir, y dice desde cuándo se prepara.
- Si el comercio no toma pedidos, la lista queda guardada.
- Se paga recién cuando el comercio acepta.
- Se puede marcar un punto en el mapa. Es opcional y lo pone la persona.
- Una franja completa no se ofrece.
- Termina en «Revisar el pedido»: acá no se manda nada.
- Si los pedidos están frenados en el lugar, lo dice con el motivo y no deja seguir.

**Aceptación:**

- El total con el envío se ve antes de seguir.
- La dirección la ve el comercio al aceptar, y quien reparte solo mientras va en camino.
- La dirección va en un campo propio, fuera de los sellos, del historial y de los datos abiertos. Se borra a los 15 días de la entrega o al cerrarse un problema, lo que pase último.
- Si piden más de lo que queda, se abre «No alcanza» y no se manda nada.
- Ninguna de las tres formas de dirección exige calle y número.
- No se pide la ubicación del teléfono. El punto y la referencia se cuidan y se borran igual que la dirección.
- Con el freno puesto no se puede mandar el pedido, y la lista queda guardada.

**Textos, en orden:**

```text
[ Mi lista ] → Mi lista
¿Cómo lo recibís?
Panadería de ejemplo · 2 × Pan casero, 1 × Semitas
Abierto hasta las 13. Pedí o pasá
Elegí una forma
[ Paso a buscarlo · Hoy, en una hora ]
[ Que me lo lleven a Centro · $ 800. Hoy, de 18 a 21 ]
[ En la plaza · Punto de encuentro, a las 19 ]
¿Cuándo pagás?
[ Antes, por transferencia o QR · Cuando el comercio acepta ]
[ Al recibir, en efectivo · Con el paquete en la mano ]
Lo que pediste | $ 7.100
Envío | no lleva
Total | $ 7.100
[ Revisar el pedido ]
En el paso que sigue ves todo junto antes de confirmar.

(si falta algo o hay un error, uno por vez)
Elegí cómo lo recibís.
Elegí cuándo pagás.
Completá el barrio, la manzana y la casa.
Poné la calle y el número.
Poné el paraje y una referencia para encontrarte.

(al elegir que se lo lleven)
¿Cuándo?
[ Hoy, de 18 a 21 ]
[ Mañana, de 18 a 21 ]
¿Adónde?
¿Cómo es tu dirección?
[ Barrio, manzana y casa ]
[ Calle y número ]
[ Paraje ]
Barrio o villa
(campo)
Manzana
(campo)
Casa
(campo)
Una referencia (opcional)
(campo)
Ej.: portón verde, frente a la escuela.
[ Marcar el punto en el mapa (opcional) ]
Es para que te encuentren. La ve el comercio cuando acepta, y quien reparte solo mientras va en camino. Se borra a los 15 días de la entrega.
Envío | $ 800
Total | $ 7.900

(al elegir «Calle y número»)
Calle y número
(campo)

(al elegir «Paraje»)
Paraje o localidad
(campo)
Una referencia
(campo)

(al marcar el punto en el mapa)
Punto marcado. Lo pusiste vos: no usamos tu ubicación.
[ Sacar el punto ]

(al elegir pagar al recibir)
¿Con cuánto pagás?
[ Justo ]
[ $ 10.000 ]
[ $ 20.000 ]
Así te llevan el vuelto. Este comercio acepta hasta $ 20.000 en efectivo.

(con el local cerrado, si recibe pedidos)
Cerrado. Tu pedido se prepara mañana desde las 8
[ Paso a buscarlo · Mañana, desde las 9 ]
[ Que me lo lleven a Centro · $ 800. Mañana, de 18 a 21 ]

(al elegir que se lo lleven, con el local cerrado)
¿Cuándo?
[ Mañana, de 18 a 21 ]
[ Pasado, de 18 a 21 ]

(si no toma pedidos)
[ Mi lista ] → Mi lista
¿Cómo lo recibís?
Panadería de ejemplo · 2 × Pan casero, 1 × Semitas
Abierto. Hoy no toma pedidos, podés pasar
[ Ver el comercio ] → La vidriera de un comercio
[ Volver a mi lista ] → Mi lista
Tu lista queda guardada.

(si los pedidos están frenados en el lugar)
Por ahora no se pueden hacer pedidos en Centro, por una falla de la plataforma. Podés mirar y pasar por el local.
No es por este comercio. Lo que ya te aceptaron sigue igual.
[ Ver el comercio ] → La vidriera de un comercio
[ Volver a mi lista ] → Mi lista
Tu lista queda guardada.
```

### Quien compra · en camino

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-encamino)

**Para qué:** saber en qué paso va el pedido y cerrar la entrega con un código.

**Cómo se comporta:**

- Los pasos son cinco: aceptado, preparado, salió, en la puerta y entregado.
- El código de 4 números aparece recién cuando el pedido sale. Se dice con el paquete en la mano, y se puede escuchar o pasárselo a quien recibe.
- Dice cuánto se paga y cuánto es el vuelto.
- Si no encuentran la casa, se contesta con un toque o se llama al comercio.
- Si nadie recibió, se elige: que lo traigan de nuevo, pasar a buscarlo o cancelar.
- Si pasó la hora, lleva a «Pedido atrasado».
- Se llega desde «Mis pedidos», donde el pedido dice «En camino», y se vuelve ahí.
- Dar el código dice que llegó, no que está bien. «Tuve un problema» sigue abierto.

**Aceptación:**

- No se muestra dónde está quien reparte.
- El teléfono de quien compra no se le muestra a nadie. Si llama, su número lo ve quien atiende, y la pantalla lo dice antes.
- El código no viaja en ningún aviso ni lo ve quien reparte.
- Si traerlo de nuevo cuesta otro envío, se dice antes de aceptar.
- El botón de arrepentimiento sigue a la vista después de recibir.
- El código sirve una vez y para un solo pedido. Se ve sin conexión.
- La pantalla dice que nadie de la plataforma lo pide por teléfono ni por mensaje.
- No perjudica la garantía ni el arrepentimiento.

**Textos, en orden:**

```text
[ Mis pedidos ] → Mis pedidos
Tu pedido
Pedido 114 · Panadería de ejemplo
Salió del local. Llega entre las 18 y las 21.
Tu código
4827
Decilo recién con el paquete en la mano.
[ Escucharlo ]
Nadie de la plataforma te lo va a pedir por teléfono ni por mensaje.
Se ve aunque no tengas señal. Si recibe otra persona, pasáselo solo a ella.
Pagás $ 7.900
En efectivo, con $ 10.000. Te dan $ 2.100 de vuelto.
Cómo va
Aceptado | listo
Preparado | listo
Salió | 18:20
En la puerta | falta
Entregado | falta
No se muestra dónde está quien reparte. Tu teléfono no lo damos.
[ Avisos del pedido ] → Avisos del pedido
[ Pasó la hora y no llegó ] → Pedido atrasado
[ Ya lo recibí ]

(si falta algo o hay un error, uno por vez)
Elegí qué preferís.

(al tocar «Escucharlo»)
Lo estás escuchando: cuatro, ocho, dos, siete.

(al recibirlo)
[ Mis pedidos ] → Mis pedidos
Tu pedido
Pedido 114 · Panadería de ejemplo
✓ Entregado.
Tu dirección se borra sola el 29 dic.
Si abrís un problema, se borra cuando se cierre.
Dar el código dice que llegó, no que está bien. Si falta algo o vino mal, contalo igual.
[ Contar cómo salió ] → Cómo salió
[ Hubo un problema ] → Algo salió mal con la entrega
[ Botón de arrepentimiento ] → Botón de arrepentimiento

(antes de que salga)
Lo están preparando. Sale desde las 18.
Aparece acá cuando el pedido salga del local.
Si alguien te pide un código antes, no se lo des.
Preparado | ahora
Salió | falta

(cuando están en la puerta)
Están en la puerta.
En la puerta | ahora

(si no encuentran la casa)
Quien reparte no encuentra la casa.
No encuentran la casa
[ Salgo a la puerta ]
[ Llamo al comercio · Ve tu número solo si llamás ]

(al tocar «Salgo a la puerta»)
✓ Ya le avisamos que salís.

(al tocar «Llamo al comercio»)
Se abre la llamada en tu teléfono.

(si nadie recibió)
[ Mis pedidos ] → Mis pedidos
Tu pedido
Pedido 114 · Panadería de ejemplo
No pudieron entregarlo
Pasaron a las 19:10 y esperaron 10 minutos.
¿Qué preferís?
[ Que lo traigan de nuevo · Puede costar otro envío. Te lo dicen antes ]
[ Paso a buscarlo · Por el local ]
[ Cancelarlo · Si ya pagaste, el comercio te devuelve la plata ]
[ Avisarle al comercio ]
[ No fue así: contar un problema ] → Tuve un problema

(al pedir que lo traigan de nuevo)
[ Mis pedidos ] → Mis pedidos
Tu pedido
Pedido 114 · Panadería de ejemplo
✓ Le pedimos que lo traiga de nuevo.
El comercio te contesta en tu encargo.
[ Ver mi encargo ] → Mi encargo

(al elegir pasar a buscarlo)
✓ Le avisamos que pasás a buscarlo.
```

### Avisos del pedido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-avisos)

**Para qué:** avisarse lo justo entre quien compra, el comercio y quien reparte.

**Cómo se comporta:**

- Los tres ven la misma lista, con la hora y quién avisó: por rol, sin nombres.
- Cada uno tiene tres avisos fijos. No se escribe ni se mandan fotos.
- Si hace falta hablar, llama quien compró.
- Cuando el pedido termina no se mandan más avisos.

**Aceptación:**

- El comercio y quien reparte no ven el teléfono de quien compra.
- Los avisos se borran junto con la dirección. En el servidor no queda copia.
- Los avisos llegan dentro de la plataforma. No se mandan mensajes de texto.
- «Hoy no llegamos» le da a quien compra las opciones de otro día, retirar o cancelar.

**Textos, en orden:**

```text
[ Tu pedido ] → Quien compra · en camino
Avisos del pedido 114
Lo mismo ven quien compra, el comercio y quien reparte.
Hasta ahora
El comercio · 14:05 · Aceptó el pedido.
El comercio · 17:40 · Está preparado.
Quien reparte · 18:02 · Salió del local.
¿Qué querés avisar?
[ Salgo a la puerta · Le llega a quien reparte ]
[ Recibe otra persona · Con el código en la mano ]
[ Dejalo para otro momento · Le llega al comercio, que te contesta ]
Son avisos fijos. No se escribe ni se mandan fotos, así nadie da datos de más.
¿Hace falta hablar?
Llamás vos, si querés.
[ Llamar al comercio ]
Los avisos se borran con la dirección, a los 15 días de la entrega.

(al mandar uno, se suma a la lista)
Quien compra · recién · {aviso}

(al tocar «Llamar al comercio»)
Se abre la llamada en tu teléfono. El comercio ve tu número solo si llamás.

(si lo mira el comercio)
[ Sale en un rato · Le llega a quien compra ]
[ Se demora hasta las 21 · Le llega a quien compra ]
[ Hoy no llegamos · Quien compra elige otro día, retirar o cancelar ]
Quien compra te puede llamar. Vos no ves su teléfono.

(si lo mira quien reparte)
[ Estoy en la puerta · Le llega a quien compra ]
[ No encuentro la casa · Le llega a los dos ]
[ Me demoro 20 minutos · Le llega a los dos ]
Hablá con el local. No ves el teléfono de quien compra.

(cuando el pedido terminó)
Quien reparte · 18:20 · Entregado con el código.
Ya no se pueden mandar avisos: el pedido terminó.
```

### Pedido atrasado

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-atrasado)

**Para qué:** elegir qué hacer cuando un pedido no llegó en su franja.

**Cómo se comporta:**

- El pedido pasa solo a «Atrasado» cuando termina la franja.
- Quien compró elige: que lo cumplan, otro producto o la plata. El comercio no elige por esa persona.
- Antes de que venza la franja, el comercio puede proponer otra. Vale solo si la aceptan. Si nadie contesta, sigue la de antes.
- La plata la devuelve el comercio, por donde le pagaron. Quien compró confirma que le llegó.
- El comercio ve qué eligieron y hasta cuándo tiene.

**Aceptación:**

- La hora la cuenta el servidor, con la de San Juan.
- La devolución tiene 5 días hábiles. Si no llegó, cuenta como un problema sin resolver y se muestra dónde reclamar.
- El otro producto cuesta lo mismo o menos. La diferencia se devuelve.
- Un pedido no se cierra porque lo diga el comercio: lo cierra quien compró.

**Textos, en orden:**

```text
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
La franja era de 18 a 21 y no llegó. Ahora elegís vos.
¿Qué querés?
[ Que lo cumplan · Elegís una franja nueva ]
[ Otro producto · Parecido y del mismo comercio ]
[ La plata · Te devuelven todo, con el envío ]
[ Avisarle al comercio ]
El comercio no puede elegir por vos.

(si falta algo o hay un error, uno por vez)
Elegí qué querés.
Elegí qué producto.

(al avisarle, si eligió que lo cumplan)
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
✓ Le pedimos que lo cumpla.
El comercio te manda las franjas que tiene y elegís una.
[ Cambié de idea ]
[ Ver mi encargo ] → Mi encargo

(al tocar «Otro producto»)
¿Qué producto?
[ Semitas ]
[ Facturas ]
[ Pan sin sal ]
Tiene que costar lo mismo o menos. Si cuesta menos, te devuelve la diferencia.

(si el comercio propone otra franja antes de que venza)
[ Mi encargo ] → Mi encargo
Quieren cambiar la hora
Pedido 112 · Panadería de ejemplo
El comercio propone otra franja
Era | hoy, de 18 a 21
Propone | mañana, de 9 a 12
«Se demoró el horno.»
[ Me sirve ]
[ No, que lo traigan hoy ]
Si no contestás, sigue la franja de hoy.

(al tocar «Me sirve»)
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
✓ Quedó para mañana, de 9 a 12.
Si tampoco llega, volvés a elegir.
[ Ver mi encargo ] → Mi encargo

(al tocar «No, que lo traigan hoy»)
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
✓ Sigue para hoy, de 18 a 21.
Si no llega, elegís vos qué hacer.
[ Ver mi encargo ] → Mi encargo

(cuando el comercio dice que devolvió la plata)
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
¿Te llegó la devolución?
Monto | $ 8.400
El comercio dice | que la mandó el 15 dic
Mirá tu cuenta, no una captura.
[ Sí, me llegó ]
[ Todavía no ]

(al tocar «Sí, me llegó»)
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
✓ Cerrado. Te devolvieron la plata.
[ Contar cómo salió ] → Cómo salió
[ Volver al mercado ] → Mercado

(al tocar «Todavía no»)
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
Esperamos hasta el 21 dic
Son 5 días hábiles desde que la pediste.
Si para ese día no llegó, queda como un problema sin resolver y te mostramos dónde reclamar.
[ Ya me llegó ]
[ Contarlo ahora como un problema ] → Tuve un problema

(lo que ve el comercio)
[ Mi negocio hoy ] → Mi negocio hoy
Un pedido se atrasó
Pedido 112 · 3 kilos de pan casero
Son las 21:05 y el pedido 112 no se entregó.
Qué eligió quien compró
Que le devuelvas la plata.
Monto | $ 8.400
Cómo | transferencia, como te pagó
Hasta | el 21 dic
Tiene que ser desde tu cuenta. Cuando te confirme que le llegó, se cierra.
[ Ya la devolví ]
La próxima: si ves que no llegás, proponé otra franja antes de que venza.

(al tocar «Ya la devolví»)
[ Mi negocio hoy ] → Mi negocio hoy
Un pedido se atrasó
Pedido 112 · 3 kilos de pan casero
✓ Le preguntamos si le llegó.
[ Volver a mi negocio ] → Mi negocio hoy

(al avisarle, si eligió otro producto)
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
✓ Le pediste otro producto.
Si dice que sí, sigue con la misma entrega y sin otro envío.
[ Cambié de idea ]
[ Ver mi encargo ] → Mi encargo

(al avisarle, si eligió la plata)
[ Mi encargo ] → Mi encargo
Tu pedido se atrasó
Pedido 112 · Panadería de ejemplo
✓ Pediste la plata.
Son $ 8.400. La devuelve el comercio, por donde pagaste, hasta el 21 dic. Si no habías pagado, el pedido se cancela y listo.
[ Ver mi encargo ] → Mi encargo
```

### Algo salió mal con la entrega

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-entregamal)

**Para qué:** decir que una entrega salió mal y arreglarlo en el día.

**Cómo se comporta:**

- Se elige qué pasó, con qué producto y cómo se quiere arreglar.
- El comercio contesta con una propuesta: llevarlo, devolver una parte, devolver todo o decir que no está de acuerdo.
- Si a quien compró le sirve, se arregla. Si es un envío, lleva un código nuevo.
- Si no le sirve o el comercio no contesta en el día, pasa a «Tuve un problema».
- Vale aunque ya se haya dado el código.
- Si hay que devolver algo, lleva a «La vuelta de una compra».

**Aceptación:**

- Lo leen solo las dos partes. No se publica ni cuenta en «cómo salió».
- Pasa solo al terminar el día, sin que la persona haga nada. Los 5 días hábiles del problema empiezan ahí.
- La plata la devuelve el comercio desde su cuenta. La plataforma no la mueve.
- El comercio no ve el nombre ni el teléfono.
- No reemplaza el botón de arrepentimiento, que sigue valiendo.

**Textos, en orden:**

```text
[ Tu pedido ] → Quien compra · en camino
Algo salió mal
Pedido 114 · Panadería de ejemplo
¿Qué pasó?
[ Falta algo ]
[ Llegó roto o en mal estado ]
[ No es lo que pedí ]
[ No llegó · Ya pasó la hora ]
[ Me cobraron de más ]
¿Cómo querés que se arregle?
[ Que me lo lleven · Lo que falta o uno nuevo ]
[ Que me devuelvan la plata · La devuelve el comercio ]
[ Lo arreglo en el local ]
[ Avisarle al comercio ]
Vale aunque ya hayas dado el código. Lo leen vos y el comercio. No se publica.
[ Cómo se devuelve ] → La vuelta de una compra

(si falta algo o hay un error, uno por vez)
Elegí qué pasó.
Marcá con qué producto.
Elegí cómo querés que se arregle.
Elegí qué le proponés.

(al elegir qué pasó, si es con un producto)
¿Con qué?
[ Pan casero · 2 kilos ]
[ Semitas · 1 docena ]

(al avisarle)
[ Tu pedido ] → Quien compra · en camino
Algo salió mal
Pedido 114 · Panadería de ejemplo
El comercio ya lo sabe
Qué le dijiste
Qué pasó | falta algo
Con qué | pan casero
Qué pedís | que me lo lleven
Si en 24 horas no te contesta, pasa solo a «Tuve un problema», con 5 días hábiles para contestar.
[ Pasarlo ahora a un problema ] → Tuve un problema
[ Ver mi encargo ] → Mi encargo

(cuando el comercio contestó)
[ Tu pedido ] → Quien compra · en camino
Algo salió mal
Pedido 114 · Panadería de ejemplo
El comercio propone
Te llevamos 1 × Semitas hoy, antes de las 21, sin costo.
[ Me sirve ]
[ No me sirve ]

(al tocar «Me sirve»)
[ Tu pedido ] → Quien compra · en camino
Algo salió mal
Pedido 114 · Panadería de ejemplo
✓ Quedó arreglado.
Hoy te llega lo que faltó, con un código nuevo.
[ Ver cómo viene ] → Quien compra · en camino

(al tocar «No me sirve»)
[ Tu pedido ] → Quien compra · en camino
Algo salió mal
Pedido 114 · Panadería de ejemplo
No te sirve
Contalo como un problema. Queda por escrito y el comercio tiene 5 días hábiles para contestar.
[ Contar el problema ] → Tuve un problema
[ Volver ]

(si lo mira el comercio)
[ Tu pedido ] → Quien compra · en camino
Algo salió mal
Pedido 114 · Panadería de ejemplo
Pedido 114: falta algo
Qué dice quien compró
Qué pasó | falta algo
Con qué | 1 × Semitas
Qué pide | que se lo lleven
¿Qué le proponés?
[ Llevárselo hoy · Sin costo para quien compró ]
[ Devolverle esa parte · $ 1.500, desde tu cuenta ]
[ Devolverle todo · $ 7.900, desde tu cuenta ]
[ No estoy de acuerdo · Pasa a «Tuve un problema» ]
[ Mandar la propuesta ]
No ves su nombre ni su teléfono.

(al mandar la propuesta)
[ Tu pedido ] → Quien compra · en camino
Algo salió mal
Pedido 114 · Panadería de ejemplo
✓ Se lo propusiste.
Si dice que sí, el pedido vuelve a tus entregas.
[ Volver a mi negocio ] → Mi negocio hoy
```

### La vuelta de una compra

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vuelta)

**Para qué:** devolver una compra y recuperar la plata.

**Cómo se comporta:**

- Se llega desde el arrepentimiento y desde un problema.
- El comercio ofrece una o más formas: pasarla a buscar, que la lleven al local o un punto de encuentro. Elige quien compró.
- La vuelta la paga el comercio.
- **Regla ratificada por la DH (24-dic-2026):** el código de vuelta lo da quien recibe el producto, y lo escribe quien lo devuelve. Le queda como prueba.
- Si no le dan el código, lo avisa. Queda anotado con día y hora, y el comercio tiene que confirmarlo.
- Si lo devuelto no está como salió, el comercio no da el código y lo cuenta como un problema.

**Aceptación:**

- El código sirve una vez y para un solo pedido. Se bloquea a los 5 intentos.
- Sin señal se escribe igual y se comprueba cuando vuelve.
- La plata se devuelve dentro de los 5 días hábiles de recibido el producto, con el envío incluido.
- Al comercio no se le muestra el motivo de un arrepentimiento, ni el nombre o el teléfono.
- Si el pedido todavía no salió, no hay vuelta: se cancela.

**Textos, en orden:**

```text
[ Arrepentimiento ] → Botón de arrepentimiento
La vuelta
Pedido 109 · Taza de cerámica · $ 6.500
¿Cómo la devolvés?
[ La pasan a buscar · Por tu casa, de 18 a 21 ]
[ La llevo al local · Cuando esté abierto ]
[ En la plaza · Punto de encuentro, a las 19 ]
[ Acordar la vuelta ]
No pagás nada: la vuelta la paga el comercio.

(si falta algo o hay un error, uno por vez)
Elegí cómo la devolvés.
Ese código no es. Pedíselo de nuevo a quien la recibe.
Marcá al menos una opción.

(al elegir que la pasen a buscar)
¿Qué día?
[ Mañana ]
[ Miércoles ]
[ Jueves ]

(al tocar «Acordar la vuelta»)
[ Arrepentimiento ] → Botón de arrepentimiento
La vuelta
Pedido 109 · Taza de cerámica · $ 6.500
Así quedó
Cómo | la pasan a buscar
Cuándo | mañana, de 18 a 21
[ Cambiar ]
Cuando la entregues
Pedile a quien la recibe el código de vuelta. Con eso queda probado que la devolviste.
Código de vuelta
(campo)
Son 4 números.
[ Ya la devolví ]
[ La recibió y no me da el código ]
Si no hay señal, escribilo igual. Se comprueba cuando vuelva.

(al devolverla)
[ Arrepentimiento ] → Botón de arrepentimiento
La vuelta
Pedido 109 · Taza de cerámica · $ 6.500
✓ Devuelta el 16 dic.
Te devuelven | $ 7.300
Incluye | la taza y el envío
Hasta | el 23 dic
Son 5 días hábiles desde que la recibió.
¿Te llegó la plata?
[ Sí, me llegó ]
[ No llegó y ya pasó la fecha ] → Tuve un problema

(al tocar «Sí, me llegó»)
[ Arrepentimiento ] → Botón de arrepentimiento
La vuelta
Pedido 109 · Taza de cerámica · $ 6.500
✓ Terminado. La compra quedó sin efecto.
[ Volver al mercado ] → Mercado

(lo que ve el comercio)
[ Mi negocio hoy ] → Mi negocio hoy
La vuelta
Pedido 109 · Taza de cerámica · $ 6.500
Te devuelven una taza
Pedido | 109
Motivo | se arrepintió
Devolvés | $ 7.300
Quien compra no tiene que explicar por qué.
¿Qué le ofrecés? Podés marcar varias
[ Pasarla a buscar · En tu próximo reparto ]
[ Que la traiga al local · En tu horario ]
[ Punto de encuentro · Un lugar público ]
[ Mandarle las opciones ]
El costo de la vuelta es tuyo. Lo dice la ley.
Tenés 2 días hábiles para ofrecer una forma o más: hasta el 16 dic. Si no ofrecés ninguna, puede llevarla al local o seguir por un problema.

(cuando quien compró eligió)
[ Mi negocio hoy ] → Mi negocio hoy
La vuelta
Pedido 109 · Taza de cerámica · $ 6.500
Eligió que la pases a buscar, mañana de 18 a 21.
Código de vuelta
6153
Decilo recién con el producto en la mano.
Miralo antes. Si no está como lo mandaste, no des el código y contalo como un problema.
Después
Tenés 5 días hábiles para devolver $ 7.300, desde tu cuenta.
[ Volver a mi negocio ] → Mi negocio hoy
[ No está como lo mandé ] → Tuve un problema

(al acordarla, si la lleva al local)
Cómo | la llevás al local
Cuándo | {día}

(al tocar «La recibió y no me da el código»)
[ Arrepentimiento ] → Botón de arrepentimiento
La vuelta
Pedido 109 · Taza de cerámica · $ 6.500
¿La entregaste y no te dieron el código?
Avisalo ahora. Queda anotado con el día y la hora, y le pedimos al comercio que lo confirme.
[ Avisar que la devolví ]
[ Volver: me lo dieron ]
Si todavía la tenés, no la dejes sin el código.

(al tocar «Avisar que la devolví»)
[ Arrepentimiento ] → Botón de arrepentimiento
La vuelta
Pedido 109 · Taza de cerámica · $ 6.500
✓ Quedó anotado.
Si el comercio no lo confirma, seguí por «Tuve un problema». Este aviso va incluido.
[ Seguir por un problema ] → Tuve un problema
[ Ver mi encargo ] → Mi encargo

(del lado del comercio, cuando quien compró avisa que la devolvió sin el código)
[ Mi negocio hoy ] → Mi negocio hoy
La vuelta
Dice que te la devolvió
Quien compró avisa que entregó la taza el 16 dic a las 18:40 y que no le dieron el código de vuelta.
Tenés 2 días hábiles para contestar: hasta el 18 dic. Si no contestás, se toma por recibida el 16 dic.
[ Sí, la recibí ]
[ Decir que no la recibí ] → Tuve un problema
Si decís que no, sigue como un problema y los dos cuentan qué pasó.

(al tocar «Sí, la recibí»)
✓ Anotado: la recibiste el 16 dic.
Después
Tenés 5 días hábiles para devolver $ 7.300, desde tu cuenta.
[ Volver a mi negocio ] → Mi negocio hoy

(al acordarla, si es en el punto de encuentro)
Cómo | en la plaza, a las 19
Cuándo | {día}
```

### Hoy no reparto

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-hoynoreparto)

**Para qué:** avisar una sola vez que hoy no salen las entregas.

**Cómo se comporta:**

- Antes de confirmar dice a cuántas personas afecta y cuántas ya pagaron.
- El comercio elige el motivo y qué ofrece: otra franja, pasar a buscarlo o las dos. Cancelar se ofrece siempre.
- Cada persona elige por su cuenta. Si no elige, el pedido espera.
- Después se ve qué eligió cada pedido.
- «Al final sí reparto» vuelve atrás para quienes todavía no eligieron.

**Aceptación:**

- Desde que se confirma, no se ofrece más entrega para ese día.
- Con alerta naranja o roja del Servicio Meteorológico en ese departamento no le cuenta en contra. Lo comprueba el servidor.
- Pasar a buscarlo baja el total, porque no hay envío.
- Ningún pedido se cambia ni se cancela solo.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Hoy no reparto
Panadería de ejemplo · hoy, de 18 a 21
A quiénes afecta
Entregas de hoy | 3
Ya pagaron | 1
Les avisamos a las tres apenas lo confirmes.
¿Por qué?
[ Viento Zonda o mal tiempo ]
[ Se rompió el vehículo ]
[ No tengo quien reparta ]
[ Otro motivo ]
¿Qué les ofrecés?
[ Otra franja · Mañana, de 18 a 21 ]
[ Pasar a buscarlo · Por el local, hasta las 21 ]
Cancelar y recuperar la plata se ofrece siempre.
[ Avisar y no repartir hoy ]
[ Volver ] → Mi negocio hoy

(si falta algo o hay un error, uno por vez)
Elegí por qué.
Elegí qué preferís.

(al elegir el mal tiempo)
Si hay alerta naranja o roja del Servicio Meteorológico en tu departamento, no te cuenta en contra.

(si la fuente de alertas no responde)
Todavía no pudimos comprobar la alerta. Cuando la fuente vuelva, lo comprobamos con la fecha de hoy.

(al confirmarlo)
[ Mi negocio hoy ] → Mi negocio hoy
Hoy no reparto
Panadería de ejemplo · hoy, de 18 a 21
✓ Avisado. Hoy no salen entregas.
Pedido 114 | esperando
Pedido 112 | pasó a mañana
Pedido 117 | pasa a buscarlo
Los pedidos nuevos ya no ofrecen entrega para hoy.
[ Al final sí reparto ]
[ Volver a mi negocio ] → Mi negocio hoy

(lo que ve quien compra)
[ Mi encargo ] → Mi encargo
Hoy no hay reparto
Panadería de ejemplo · hoy, de 18 a 21
Hoy no salen las entregas de Panadería de ejemplo. Motivo: viento Zonda.
¿Qué preferís?
[ Mañana, de 18 a 21 · Sin otro costo ]
[ Paso a buscarlo · No pagás el envío ]
[ Cancelarlo · Si ya pagaste, te devuelven todo ]
[ Avisarle al comercio ]
Si no elegís, el pedido espera. Nadie lo cambia por vos.

(al avisarle, si eligió otra franja)
[ Mi encargo ] → Mi encargo
Hoy no hay reparto
Panadería de ejemplo · hoy, de 18 a 21
✓ Quedó para mañana, de 18 a 21.
Te avisamos cuando salga.
[ Ver mi encargo ] → Mi encargo

(al avisarle, si pasa a buscarlo)
[ Mi encargo ] → Mi encargo
Hoy no hay reparto
Panadería de ejemplo · hoy, de 18 a 21
✓ Pasás a buscarlo.
Te esperan hasta las 21. El total baja a $ 7.100.
[ Ver mi encargo ] → Mi encargo

(al avisarle, si lo cancela)
[ Mi encargo ] → Mi encargo
Hoy no hay reparto
Panadería de ejemplo · hoy, de 18 a 21
✓ Pedido cancelado.
Si habías pagado, el comercio te devuelve la plata en 5 días hábiles.
[ Ver mi encargo ] → Mi encargo
```

### Falta algo al preparar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-faltapreparar)

**Para qué:** proponer un cambio cuando falta algo, sin decidir por quien compró.

**Cómo se comporta:**

- El comercio marca qué falta y propone: cambiarlo, sacarlo o tenerlo mañana.
- Quien compró ve cuánto pagaba y cuánto pagaría. Acepta, lo saca o cancela todo.
- El pedido espera hasta que conteste.

**Aceptación:**

- El total nunca sube por un cambio.
- Sin respuesta no se cambia nada ni se entrega distinto.
- Lo aceptado se suma a la copia del pedido, con su hora.
- Si ya había pagado y baja el total, el comercio devuelve la diferencia.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Falta algo
Pedido 114 · 2 kilos de pan y 1 docena de semitas
¿Qué te falta?
[ Semitas ]
[ Pan casero ]
[ Un poco de los dos ]
¿Qué le proponés?
[ Cambiarlo por otra cosa ]
[ Sacarlo y no cobrarlo · Le baja el total ]
[ Tenerlo mañana · Se entrega todo junto mañana ]
[ Proponérselo ]
No cambies nada hasta que te conteste.

(si falta algo o hay un error, uno por vez)
Elegí qué te falta.
Elegí qué le proponés.
Elegí por qué lo cambiás.
Elegí qué hacés.

(al elegir cambiarlo)
¿Por qué lo cambiás?
[ Facturas ]
[ Pan sin sal ]
[ Budín ]
Al mismo precio o menos. El total nunca sube.

(al proponerlo)
[ Mi negocio hoy ] → Mi negocio hoy
Falta algo
Pedido 114 · 2 kilos de pan y 1 docena de semitas
✓ Propuesta enviada.
El pedido espera hasta que conteste.
[ Volver a mi negocio ] → Mi negocio hoy

(lo que ve quien compra)
[ Mi encargo ] → Mi encargo
Falta algo de tu pedido
Pedido 114 · Panadería de ejemplo
El comercio propone
No quedaron semitas. Te ofrece una docena de facturas por el mismo precio.
Antes | $ 7.900
Con el cambio | $ 7.900
¿Qué hacés?
[ Acepto las facturas · Pagás lo mismo ]
[ Mejor sacalo · Pagás $ 6.400 ]
[ Cancelar todo · No pagás nada ]
[ Contestar ]
Si no contestás, nadie cambia tu pedido.

(al aceptar el cambio)
[ Mi encargo ] → Mi encargo
Falta algo de tu pedido
Pedido 114 · Panadería de ejemplo
✓ Aceptaste las facturas.
Tu copia del pedido suma este cambio, con la hora.
[ Ver mi encargo ] → Mi encargo

(al elegir sacarlo)
✓ Sin semitas. Pagás $ 6.400.
Tu copia del pedido suma este cambio, con la hora.
[ Ver mi encargo ] → Mi encargo

(al cancelar todo)
✓ Pedido cancelado.
[ Ver mi encargo ] → Mi encargo
```

### Quien reparte · mis entregas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-reparto)

**Para qué:** llevar los pedidos de una salida, de a uno.

**Cómo se comporta:**

- Antes de salir se ve el barrio, qué se cobra y cuánto vuelto llevar.
- La dirección aparece al salir, una por vez.
- Dice si hay que cobrar y cuánto. Si ya está pago, dice que no se cobre.
- La entrega se cierra con el código que dice quien recibe.
- Si nadie abre, se espera lo que fijó el comercio y se elige qué hacer.
- «No me siento seguro» deja no entregar sin explicar nada. Lleva a un lugar seguro, al 911 y a qué hacer con el pedido.
- Se entrega en la puerta, sin entrar a la casa.
- Sin señal se escribe el código igual y la entrega queda «A confirmar».

**Aceptación:**

- No se ve el nombre ni el teléfono de quien compró.
- Al terminar cada entrega, su dirección deja de llegar al teléfono de quien reparte.
- Un código equivocado no cierra la entrega. A los 5 intentos se bloquea y se llama al comercio.
- No se guarda ni se manda la ubicación de quien reparte.
- Cada paso se puede marcar sin conexión y se sube solo.
- No entregar por seguridad no cuenta en contra. A quien compró se le dice solo que no se pudo entregar.
- El código correcto nunca se guarda en el teléfono de quien reparte. Si al volver la señal no coincide, se le pregunta a quien compró si lo recibió.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Mis entregas
Panadería de ejemplo · hoy, de 18 a 21
Centro
Pedido 114 | se paga al recibir
Pedido 112 | ya está pago
Trinidad
Pedido 117 | se paga al recibir
Qué llevás
Paquetes | 3
Vuelto | $ 2.100
La dirección de cada uno aparece cuando salís.
[ Salir con las 3 ]

(si falta algo o hay un error, uno por vez)
Son 4 números.
Elegí qué hacemos con el pedido.
Elegí qué le proponés.
Ese código no es. Pedíselo de nuevo a quien recibe.
Se bloqueó después de 5 intentos. Llamá al comercio: puede preguntarle a quien compró si lo recibió.

(al salir)
[ Mi negocio hoy ] → Mi negocio hoy
Mis entregas
Panadería de ejemplo · hoy, de 18 a 21
Entrega 1 de 3 · Centro
Pedido 114
Barrio [nombre], manzana [letra], casa [número]
Portón verde, al fondo.
Cobrás $ 7.900
En efectivo. Paga con $ 10.000: el vuelto es $ 2.100.
Avisar
[ Estoy en la puerta ]
[ No encuentro la casa ]
Entregar
Código que te dice quien recibe
(campo)
Son 4 números. Pedilo con el paquete en la mano.
[ Cobré y entregué ]
[ Nadie abre ]
[ No me siento seguro ]
Entregá en la puerta. No entres a la casa.
No mostramos dónde estás. Solo en qué paso va el pedido.
[ Ver los avisos del pedido ] → Avisos del pedido

(al tocar «Estoy en la puerta»)
✓ Avisado: estás en la puerta.

(al tocar «No encuentro la casa»)
✓ Avisado. Quien compró puede salir a la puerta o llamar al local.

(al tocar «Nadie abre»)
[ Mi negocio hoy ] → Mi negocio hoy
Mis entregas
Panadería de ejemplo · hoy, de 18 a 21
Nadie abre
Esperá 10 minutos. Quien compró ya tiene el aviso.
Queda anotado a qué hora llegaste.
¿Qué le proponés a quien compró?
[ Volver a llevarlo · En otra franja, si le sirve ]
[ Que pase a buscarlo · Por el local ]
[ Cancelarlo · Si ya pagó, el comercio le devuelve la plata ]
Es una propuesta: elige quien compró. Mientras no conteste, el pedido vuelve al local y no se cancela.
[ Mandarle la propuesta ]
[ Volver: abrieron ]

(al tocar «No me siento seguro»)
[ Mi negocio hoy ] → Mi negocio hoy
Mis entregas
Panadería de ejemplo · hoy, de 18 a 21
Primero, andá a un lugar seguro
Podés no entregar. No tenés que explicar nada y no te cuenta en contra.
[ Llamar al 911 ]
¿Qué hacemos con el pedido 114?
[ Que pase a buscarlo · Vuelve al local ]
[ Que lo resuelva el comercio · Llama él a quien compró ]
[ Seguir con el reparto ]
[ Volver: está todo bien ]
A quien compró le decimos que no se pudo entregar. Nada más.

(al terminar)
[ Mi negocio hoy ] → Mi negocio hoy
Mis entregas
Panadería de ejemplo · hoy, de 18 a 21
✓ Terminaste el reparto.
Entregados | 3
A confirmar, sin señal | 0
No recibieron | 0
Efectivo para rendir | $ 11.400
Las direcciones ya no se ven
Se borran solas a los 15 días de cada entrega.
[ Rendir la plata ] → Rendir el reparto
[ Volver a mi negocio ] → Mi negocio hoy

(sin señal)
Sin señal. Escribí el código igual: queda «A confirmar» y se comprueba solo cuando vuelva.

(en la que sigue, si ya está pago)
Entrega 2 de 3 · Centro
Pedido 112
Timbre de la derecha.
Ya está pago
No cobres nada.
[ Entregado ]

(al tocar «Llamar al 911»)
Se abre la llamada en tu teléfono.
```

### Mi equipo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-equipo)

**Para qué:** sumar gente que trabaja en el comercio y decidir qué ve cada una.

**Cómo se comporta:**

- Hay cuatro roles: titular, encargado, mostrador y quien reparte. Cada uno dice qué puede hacer.
- Se suma con un código que vale 24 horas y una sola persona. Esa persona entra con su cuenta.
- A cada persona se la nombra con un apodo que ve solo el equipo.
- Cambiar el rol o sacar a alguien vale en el momento. Sacar pide confirmación.

**Aceptación:**

- Solo el titular cambia los permisos y la cuenta para cobrar. Lo comprueba el servidor.
- Una invitación anulada, usada o vencida no sirve.
- A quien se saca se le cierra el acceso en el momento, también en lo que ya tenía abierto.
- El apodo no se publica ni sale en los datos abiertos.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Mi equipo
Cada persona ve solo lo que necesita para su trabajo.
Vos | titular
Todo, incluida la cuenta para cobrar.
La de la mañana | encargado
Ofertas, horarios, pedidos y caja.
[ Cambiar o sacar ]
Mostrador tarde | mostrador
Pedidos y ventas del día.
[ Cambiar o sacar ]
La moto | quien reparte
Solo las entregas que le tocan, mientras están en camino.
[ Cambiar o sacar ]
[ Sumar a alguien ]
Solo quien es titular cambia la cuenta para cobrar y los permisos.

(si falta algo o hay un error, uno por vez)
Poné cómo la llamás.
Elegí qué va a hacer.

(al tocar «Sumar a alguien»)
[ Mi negocio hoy ] → Mi negocio hoy
Mi equipo
Cada persona ve solo lo que necesita para su trabajo.
¿Qué va a hacer?
[ Encargado · Ofertas, horarios, pedidos y caja ]
[ Mostrador · Pedidos y ventas del día ]
[ Quien reparte · Solo las entregas que le tocan, mientras están en camino ]
¿Cómo la llamás?
(campo)
Un apodo que reconozcas. Lo ve solo tu equipo.
[ Crear la invitación ]
[ Volver ]

(al crear la invitación)
[ Mi negocio hoy ] → Mi negocio hoy
Mi equipo
Cada persona ve solo lo que necesita para su trabajo.
Pasale este código
EQ-7M2D
Vale 24 horas y para una sola persona. Tiene que entrar con su propia cuenta: no compartas tu clave.
[ Ver qué le aparece ] → Quien reparte · entrar
[ Copiar el código ]
[ Listo ]
[ Anular la invitación ]

(al tocar «Cambiar o sacar»)
[ Mi negocio hoy ] → Mi negocio hoy
Mi equipo
Cada persona ve solo lo que necesita para su trabajo.
La de la mañana
Qué puede hacer
[ Encargado · Ofertas, horarios, pedidos y caja ]
[ Mostrador · Pedidos y ventas del día ]
[ Quien reparte · Solo las entregas que le tocan, mientras están en camino ]
[ Guardar el cambio ]
[ Sacar del equipo ]
[ Volver ]

(al tocar «Sacar del equipo»)
¿Sacamos a esta persona? Deja de ver todo en el momento.
[ Sí, sacarla ]
[ Volver ]

(al copiarlo)
[ ✓ Copiado ]

(mientras no entró, en la lista)
La tarde | falta que entre
```

### Armar la salida

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-salida)

**Para qué:** juntar los pedidos de un horario y pasárselos a quien los lleva.

**Cómo se comporta:**

- Los pedidos van agrupados por lugar. Se marca cuáles salen.
- Al marcar, se recalculan los paquetes, las paradas, el efectivo para cobrar y el vuelto.
- Se elige quién los lleva: alguien del equipo que reparte hoy, o el propio titular.
- Antes de salir se cuentan los paquetes y el vuelto entre los dos.
- En la calle se ve en qué paso está cada pedido.

**Aceptación:**

- Un pedido que se paga antes no sale hasta que el comercio dice que la plata entró.
- Quien reparte recibe el barrio y qué cobrar. La dirección, recién al salir.
- No se muestra dónde está quien reparte.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Armar la salida
Panadería de ejemplo · hoy, de 18 a 21
Centro
[ Pedido 114 · se paga al recibir, $ 7.900 ]
[ Pedido 112 · ya está pago ]
Trinidad
[ Pedido 117 · se paga al recibir, $ 3.500 ]
La plaza, a las 19
[ Pedido 119 · ya está pago ]
[ Pedido 120 · se paga al recibir, $ 4.200 ]
¿Quién los lleva?
[ La moto · Reparte hoy, de 18 a 21 ]
[ La llevo yo · Titular ]
Esta salida
Paquetes | 3
Paradas | 3
Efectivo para cobrar | $ 11.400
Vuelto para llevar | $ 2.100
[ Pasarle la salida ]
Los pedidos sin pagar por transferencia no salen hasta que la plata entre.

(si falta algo o hay un error, uno por vez)
Elegí quién los lleva.

(al pasarle la salida)
[ Mi negocio hoy ] → Mi negocio hoy
Armar la salida
Panadería de ejemplo · hoy, de 18 a 21
Lista. La tiene La moto
Paquetes | 4
Paradas | 4
Efectivo para cobrar | $ 11.400
Vuelto para llevar | $ 2.100
Ve el barrio y qué cobra. Las direcciones le aparecen cuando sale.
Antes de darle los paquetes
Contá los paquetes y el vuelto con esa persona.
[ Ya salió ]
[ Cambiar algo ]

(cuando ya salió)
[ Mi negocio hoy ] → Mi negocio hoy
Armar la salida
Panadería de ejemplo · hoy, de 18 a 21
En la calle
Cómo va
Pedido 114 · Centro | entregado, 18:20
Pedido 112 · Centro | entregado, 18:35
Pedido 117 · Trinidad | no encuentra la casa
Ves en qué paso está cada pedido, no dónde está quien reparte.
Pedido 117: no encuentra la casa
¿Qué hacemos?
[ Que espere 10 minutos · Le avisamos a quien compró ]
[ Que vuelva al local · Quien compró elige cómo sigue ]
[ Ver los avisos del pedido 114 ] → Avisos del pedido
[ Volvió: rendir la plata ] → Rendir el reparto

(al tocar «Que espere 10 minutos»)
✓ Avisado. Quien compró puede salir a la puerta o llamarte.

(al tocar «Que vuelva al local»)
✓ Avisado. El pedido vuelve al local.
```

### Quien reparte · entrar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-entrarreparto)

**Para qué:** aceptar repartir para un comercio, sabiendo qué se ve y qué no.

**Cómo se comporta:**

- Se entra con el código que pasó el comercio y con la propia cuenta.
- Antes de aceptar dice qué va a ver, qué no y qué ve el comercio.
- Dice que el pago, el horario y el seguro se arreglan con el comercio.
- Cada día dice si reparte o no.
- Puede dejar de repartir cuando quiera.

**Aceptación:**

- Sin marcar la casilla no se acepta.
- La plataforma no contrata, no asigna y no califica a quien reparte.
- Al no aceptar, no queda nada del comercio en la cuenta.
- Al dejar de repartir se pierde el acceso en el momento.

**Textos, en orden:**

```text
[ Más ] → Más
Entrar a repartir
Para quien lleva los pedidos de un comercio.
Tu código
Código que te pasó el comercio
(campo)
Empieza con EQ. Vale 24 horas y para una sola persona.
[ Seguir ]
Entrás con tu propia cuenta. Nadie tiene que darte su clave.

(si falta algo o hay un error, uno por vez)
Revisá el código. Es como EQ-7M2D.
Marcá la casilla para poder aceptar.

(al poner el código)
[ Más ] → Más
Entrar a repartir
Para quien lleva los pedidos de un comercio.
Panadería de ejemplo te invita a repartir
Qué vas a ver
El barrio y qué cobrar en cada pedido.
La dirección, solo mientras vas en camino.
Los avisos de quien compró.
Qué no vas a ver
El nombre ni el teléfono de quien compró.
Los demás pedidos ni los números del comercio.
Qué ve el comercio de vos
En qué paso va cada entrega. No ve dónde estás.
El trato es con el comercio
El pago, el horario y el seguro los arreglás con el comercio. La plataforma no te contrata ni te paga.
[ ] Lo leí y quiero repartir para este comercio.
[ Aceptar ]
[ No, gracias ]

(al aceptar)
[ Más ] → Más
Entrar a repartir
Para quien lleva los pedidos de un comercio.
¿Repartís hoy?
[ Sí, hoy reparto · De 18 a 21 ]
[ Hoy no puedo ]
Todavía no hay una salida
Cuando el comercio te la pase, aparece acá.
[ Ver cómo es una salida ] → Quien reparte · mis entregas
[ Dejar de repartir para este comercio ]

(al no aceptar)
[ Más ] → Más
Entrar a repartir
Para quien lleva los pedidos de un comercio.
✓ No aceptaste la invitación.
No queda nada del comercio en tu cuenta.
[ Usar otro código ]

(al tocar «Hoy no puedo»)
Hoy no repartís
El comercio lo ve y se la pasa a otra persona.

(al tocar «Dejar de repartir para este comercio»)
¿Dejás de repartir? Dejás de ver todo en el momento.
[ Sí, dejar ]
[ Volver ]

(al dejar de repartir)
✓ Dejaste de repartir.
No queda nada del comercio en tu cuenta.
```

### Rendir el reparto

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-rendir)

**Para qué:** contar entre los dos el efectivo que volvió de la calle.

**Cómo se comporta:**

- La cuenta sale sola: lo cobrado más el vuelto que se llevó.
- Si volvió un paquete, lo suyo no se cuenta.
- Confirman los dos: el comercio y quien repartió.
- Si no coincide, se vuelve a contar.

**Aceptación:**

- El efectivo suma en la caja del día recién cuando confirman los dos.
- Una diferencia queda a la vista de los dos. No se descuenta de nada.
- La plataforma no guarda ni mueve esa plata.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Rendir el reparto
Lo que volvió de la calle · hoy, de 18 a 21
La plata
Pedido 114 | $ 7.900
Pedido 117 | $ 3.500
Vuelto que se llevó | $ 2.100
Tendría que volver | $ 13.500
¿Cuánto efectivo entregó?
(campo)
Con el vuelto que se llevó.
¿Volvió algún paquete?
[ Volvió el pedido 117 · Sus $ 3.500 no se cuentan ]
[ Confirmar ]
Quien repartió ve esta cuenta y también la confirma.

(si falta algo o hay un error, uno por vez)
Poné cuánto efectivo entregó.
Elegí una respuesta.

(si volvió un pedido)
Pedido 117 | volvió
Tendría que volver | $ 10.000

(lo que ve quien repartió, para confirmarlo)
[ Mi negocio hoy ] → Mi negocio hoy
Rendir el reparto
Lo que volvió de la calle · hoy, de 18 a 21
La cuenta de hoy
Tendría que volver | $ 13.500
Volvió | $ 13.500
Diferencia | ninguna
Paquetes que volvieron | ninguno
¿Está bien?
[ Sí, está bien ]
[ No, hay algo distinto · Lo vuelven a contar juntos ]
[ Contestar ]

(al confirmar los dos)
✓ Rendido.
El efectivo ya suma en tu caja de hoy.
[ Ver mi día ] → Mi día y la caja
[ Volver a mi negocio ] → Mi negocio hoy

(si dice que hay algo distinto)
✓ Queda para revisar.
Cuéntenla de nuevo juntos. La caja no se cierra con esto sin resolver.
[ Ver mi día ] → Mi día y la caja
[ Volver a mi negocio ] → Mi negocio hoy
```

### Mi día y la caja

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-midia)

**Para qué:** anotar lo que se vende en el mostrador y cerrar la caja.

**Cómo se comporta:**

- Se tocan los productos o se escribe solo el total.
- Lo que se anota con producto descuenta del stock, si ese producto se cuenta.
- Suma el mostrador y los pedidos ya cobrados.
- Para cerrar se cuenta el efectivo y se ve la diferencia. Se puede reabrir hasta el día siguiente.
- La última venta se puede borrar.

**Aceptación:**

- Los números los ve solo el comercio: el titular y quien tiene la caja.
- Las ventas se anotan sin conexión y se suben una sola vez.
- Dice que no reemplaza la factura ni el ticket.
- No se anotan fiados ni nombres de clientes.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Mi día
Lunes 14 dic. Estos números los ves solo vos y a quien le diste la caja.
Anotar una venta
[ + Pan casero ]
[ + Semitas ]
[ + Facturas ]
Monto
(campo)
Tocá los productos y se descuentan del stock, o escribí solo el total.
¿Cómo te pagaron?
[ Efectivo ]
[ Transferencia o QR ]
[ Débito ]
[ Anotar ]
Hasta ahora
Efectivo | $ 21.800
Transferencia o QR | $ 24.500
Débito | $ 12.700
Total | $ 59.000
Suma el mostrador y los pedidos ya cobrados.
[ Cerrar la caja ]
No reemplaza la factura ni el ticket.

(si falta algo o hay un error, uno por vez)
Poné el monto de la venta.

(al tocar «Cerrar la caja»)
[ Mi negocio hoy ] → Mi negocio hoy
Mi día
Lunes 14 dic. Estos números los ves solo vos y a quien le diste la caja.
Contá el efectivo
Tendría que haber | $ 21.800
¿Cuánto contaste?
(campo)
[ Cerrar la caja ]
[ Volver ]

(sin conexión)
Sin señal. Lo que anotes queda en este teléfono y se sube solo cuando vuelva.

(al anotar una venta)
✓ Anotada: $ 2.800, efectivo.
[ Borrar la última ]
Efectivo | $ 24.600
Total | $ 61.800

(al cerrarla, si falta o sobra plata)
[ Mi negocio hoy ] → Mi negocio hoy
Mi día
Lunes 14 dic. Estos números los ves solo vos y a quien le diste la caja.
✓ Caja cerrada.
Total del día | $ 59.000
Efectivo contado | $ 21.500
Diferencia | faltan $ 300
Se puede reabrir hasta mañana.
[ Reabrir ]
[ Ver cómo me fue ] → Cómo me fue
[ Volver a mi negocio ] → Mi negocio hoy
```

### Mi stock

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-stock)

**Para qué:** ver cuánto queda de lo que el comercio elige contar.

**Cómo se comporta:**

- El comercio elige producto por producto cuáles cuenta. El resto sigue con «Hay», «A pedido» u «Hoy no hay».
- Separa lo que hay, lo apartado para pedidos y lo que queda para vender.
- Arriba avisa lo que se terminó y lo que está por terminarse.
- Se puede ver todo, lo que hay que reponer o lo que tiene pedidos.

**Aceptación:**

- Los números los ve solo el equipo del comercio. No llegan al navegador de quien compra.
- Quien compra lee «Hay», «Quedan pocos» u «Hoy no hay», y siempre es cierto.
- Al llegar a cero, el producto pasa solo a «Hoy no hay».
- Tener stock o contarlo no cambia el lugar del comercio en ninguna lista.

**Textos, en orden:**

```text
[ Mi negocio hoy ] → Mi negocio hoy
Mi stock
Panadería de ejemplo. Estos números los ven solo vos y tu equipo.
Para mirar hoy
Quedan pocas facturas surtidas y se terminó el pan sin sal.
[ Ver qué reponer ] → Qué reponer
Mostrar
[ Todo ]
[ Por reponer ]
[ Con pedidos ]
[ Pan casero · Quedan pocos · 3 kilos para vender · Tenés 8. 5 están apartados para pedidos. ] → Stock de un producto
[ Semitas · Hay · 4 docenas para vender · Tenés 6. 2 están apartados para pedidos. ] → Stock de un producto
[ Facturas surtidas · Quedan pocos · 1 docena para vender · Tenés 1. Ninguno apartado. ] → Stock de un producto
[ Pan sin sal · Hoy no hay · 0 kilos para vender · Tenés 0. Ninguno apartado. ] → Stock de un producto
[ Contar otro producto ]
[ Contar todo de nuevo ] → Contar todo de nuevo
[ Ver los movimientos ] → Movimientos del stock
Qué ve quien compra
«Hay», «Quedan pocos» o «Hoy no hay». Nunca el número.
Lo que no contás sigue como siempre: vos decís si hoy hay.

(si falta algo o hay un error, uno por vez)
Elegí el producto.

(al tocar «Contar otro producto»)
¿Cuál querés contar?
[ Budín de naranja · Hoy lo hacés a pedido ]
¿Cuántas tenés ahora?
(campo)
[ Empezar a contarlo ]
[ Volver ]

(al empezar a contarlo)
[ Budín de naranja · Hay · 6 unidades para vender · Tenés 6. Ninguno apartado. ] → Stock de un producto
✓ Ya lo contamos.
```

### Stock de un producto

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-stockproducto)

**Para qué:** corregir cuánto hay de un producto y resolver cuando no alcanza.

**Cómo se comporta:**

- Se anota con cuatro opciones: entró, se vendió en el mostrador, se perdió o se contó de nuevo.
- Se elige desde cuánto avisar. Desde ahí quien compra ve «Quedan pocos».
- Lo que se hace todos los días puede arrancar cada mañana con la misma cantidad.
- Si un pedido pide más de lo que queda, se ofrece menos, se parte en dos veces o se dice que no.
- Si una venta anotada sin conexión deja menos de lo apartado, avisa y el comercio decide.
- Se puede dejar de contar cuando se quiera.

**Aceptación:**

- Se aparta al aceptar un pedido. Un pedido sin contestar no aparta nada.
- Si se cancela o vuelve, lo apartado queda otra vez para vender.
- No se acepta más de lo que queda, salvo que el producto también se haga a pedido.
- Dos pedidos aceptados a la vez no pueden apartar la misma unidad. Lo resuelve el servidor.
- Ningún pedido se cancela solo por falta de stock.
- Cada producto se cuenta en su unidad: kilo, docena o unidad.

**Textos, en orden:**

```text
[ Mi stock ] → Mi stock
Pan casero
Se cuenta por kilo.
Para vender
3 kilos
Tenés | 8 kilos
Apartado: pedido 112 | 3 kilos
Apartado: pedido 114 | 2 kilos
Quien compra ve: Quedan pocos
¿Qué pasó?
[ Entró más · Hiciste o compraste ]
[ Vendí en el mostrador · Si no lo anotaste en la caja ]
[ Se perdió · Se rompió, venció o lo usaste ]
[ Conté de nuevo · Poné lo que hay de verdad ]
Avisarme cuando queden
Menos de
[ 2 ]
[ 4 ]
[ 6 ]
Desde ahí, quien compra ve «Quedan pocos».
¿Cómo empieza cada día?
[ Sigue con lo que quedó · Para lo que dura ]
[ Arranca con lo mismo · Para lo que hacés todos los días ]
[ Ver los movimientos ] → Movimientos del stock
[ Dejar de contarlo ]

(si falta algo o hay un error, uno por vez)
Elegí por qué.
Elegí qué le contestás.
Elegí qué hacés.

(al tocar «Entró más»)
¿Cuántos kilos entraron?
[ Uno menos ]
1
[ Uno más ]
[ Guardar ]

(al guardar lo que entró)
4 kilos
Tenés | 9 kilos
Quien compra ve: Hay
✓ Guardado. Tenés 9 kilos.

(al tocar «Vendí en el mostrador»)
¿Cuántos kilos vendiste?
[ Uno menos ]
1
[ Uno más ]
[ Guardar ]

(al tocar «Se perdió»)
¿Cuántos kilos se perdieron?
[ Uno menos ]
1
[ Uno más ]
¿Por qué?
[ Se rompió ]
[ Venció ]
[ Lo usé yo ]
[ Guardar ]

(al tocar «Conté de nuevo»)
¿Cuántos kilos hay?
[ Uno menos ]
8
[ Uno más ]
[ Guardar ]

(al tocar «Arranca con lo mismo»)
Mañana a las 8 arranca con 10 kilos. Lo que sobró hoy no se suma.

(al tocar «Dejar de contarlo»)
[ Mi stock ] → Mi stock
Pan casero
Se cuenta por kilo.
¿Dejás de contarlo? Vuelve a «Hay», «A pedido» u «Hoy no hay», que lo decís vos.
Los pedidos aceptados siguen igual.
[ Sí, dejar de contarlo ] → Mi stock
[ Volver ]

(si un pedido no alcanza)
[ Mi stock ] → Mi stock
Pan casero
Se cuenta por kilo.
El pedido 118 no alcanza
Piden más de lo que queda
Pide | 4 kilos
Te quedan para vender | 3 kilos
¿Qué le contestás?
[ Ofrecerle 3 kilos · Te contesta si le sirve ]
[ 3 hoy y 1 mañana · En dos veces ]
[ No puedo · Le decimos que no alcanza ]
[ Contestar ]
No podés aceptar más de lo que queda, salvo que lo hagas a pedido.

(al contestarle)
[ Mi stock ] → Mi stock
Pan casero
Se cuenta por kilo.
✓ Le ofreciste 3 kilos.
Si dice que sí, se aparta solo.
[ Volver a los encargos ] → Mi comercio, encargos

(si una venta anotada sin conexión deja menos de lo apartado)
[ Mi stock ] → Mi stock
Pan casero
Se cuenta por kilo.
Falta 1 kilo para los pedidos que aceptaste.
Qué pasó
Se subió una venta del mostrador que anotaste sin conexión.
Tenés | 4 kilos
Apartado para pedidos | 5 kilos
No cancelamos ningún pedido. Lo resolvés vos.
¿Qué hacés?
[ Hago más hoy · Cuando entre, lo anotás ]
[ Le aviso a un pedido · Le ofrecés menos, otro día o cancelarlo ]
[ Conté mal · Lo contás de nuevo ]
[ Seguir ]

(al elegir hacer más)
[ Mi stock ] → Mi stock
Pan casero
Se cuenta por kilo.
✓ Anotado: hacés más hoy.
Mientras tanto, quien compra ve «Hoy no hay».
[ Volver a mi stock ] → Mi stock

(si la cantidad no se puede)
Son más de los que tenés libres. Los apartados son de pedidos aceptados.
Hay menos de lo que apartaste. Avisale a uno de los pedidos.
```

### Contar todo de nuevo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-contar)

**Para qué:** contar todo el estante de una vez.

**Cómo se comporta:**

- Se pone lo que se ve, con lo apartado incluido.
- Lo que queda vacío no cambia.
- Antes de guardar muestra las diferencias.

**Aceptación:**

- No se guarda menos de lo apartado para pedidos, y dice de qué producto.
- Cada diferencia queda en los movimientos como «conté de nuevo».
- Se puede contar sin conexión. Si mientras tanto hubo ventas o pedidos, muestra las diferencias otra vez antes de guardar.

**Textos, en orden:**

```text
[ Mi stock ] → Mi stock
Contar todo
Poné lo que ves en el estante, con lo apartado incluido.
Pan casero, en kilos
(campo)
Semitas, en docenas
(campo)
Facturas surtidas, en docenas
(campo)
Pan sin sal, en kilos
(campo)
Lo que dejes vacío queda como está.
[ Ver las diferencias ]
Podés contar sin conexión. Se guarda en este teléfono y se sube solo.

(si falta algo o hay un error, uno por vez)
Poné al menos una cantidad.
Poné solo números.
Pan casero: hay menos de lo que apartaste para pedidos.

(al ver las diferencias)
[ Mi stock ] → Mi stock
Contar todo
Poné lo que ves en el estante, con lo apartado incluido.
Qué cambia
Pan casero | de 8 a 9 kilos
Las diferencias quedan en los movimientos como «conté de nuevo».
[ Guardar lo que conté ]
[ Corregir ]

(al guardar)
[ Mi stock ] → Mi stock
Contar todo
Poné lo que ves en el estante, con lo apartado incluido.
✓ Stock al día.
Lo que llegó a cero ya dice «Hoy no hay».
[ Volver a mi stock ] → Mi stock

(si no cambia nada)
Qué cambia
Nada. Lo que contaste coincide.
```

### Qué reponer

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-reponer)

**Para qué:** decidir qué reponer y cómo.

**Cómo se comporta:**

- Va primero lo que se terminó y después lo que está por debajo del aviso.
- Dice cuánto se vende por día, con las ventas propias.
- Se elige si se hace o se compra. Si se hace, cuándo va a estar.
- Para comprar, lleva a «Comprarle a otro del lugar».

**Aceptación:**

- La cantidad no se suma al anotarlo: se suma al decir que entró.
- El promedio por día sale solo de las ventas anotadas. Sin ventas anotadas dice «Sin dato».
- La fecha en que vuelve la ve quien compra solo si el comercio la puso.

**Textos, en orden:**

```text
[ Mi stock ] → Mi stock
Qué reponer
Lo que está por debajo de tu aviso, primero lo que se terminó.
Marcá lo que vas a reponer
[ Pan sin sal · Se terminó. Vendés 4 kilos por día ]
[ Facturas surtidas · Queda 1 docena. Vendés 5 por día ]
[ Guardar ]
La cantidad se suma cuando digas que entró, no antes.

(si falta algo o hay un error, uno por vez)
Marcá al menos un producto.
Elegí cómo lo reponés.

(al marcar uno)
¿Cómo lo reponés?
[ Lo hago yo ]
[ Lo compro ]

(al tocar «Lo hago yo»)
¿Cuándo va a estar?
[ Hoy a la tarde ]
[ Mañana ]
[ Otro día ]
Hasta entonces, quien compra ve «Hoy no hay» o «Quedan pocos», y desde cuándo vuelve.

(al guardar)
[ Mi stock ] → Mi stock
Qué reponer
Lo que está por debajo de tu aviso, primero lo que se terminó.
✓ Anotado.
Pan sin sal: hoy a la tarde.
[ Volver a mi stock ] → Mi stock

(al tocar «Lo compro»)
Podés pedirle precio a otro comercio del lugar, por cantidad.
[ Comprarle a otro del lugar ] → Comprarle a otro del lugar
```

### Movimientos del stock

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-movimientos)

**Para qué:** ver qué entró y qué salió, y por qué.

**Cómo se comporta:**

- Va de lo más nuevo a lo más viejo. Se filtra por lo que entró, salió, se perdió o se apartó.
- Suma lo que se perdió en la semana.
- Apartar no es salir: descuenta de lo que hay recién al entregar.

**Aceptación:**

- Un movimiento no se borra ni se edita. Un error se arregla contando de nuevo.
- Dice el rol que lo anotó, no el nombre.
- No se publica, no va al libro de sellos ni a los datos abiertos.

**Textos, en orden:**

```text
[ Mi stock ] → Mi stock
Movimientos
Qué entró y qué salió. No se publica.
Mostrar
[ Todo ]
[ Entró ]
[ Salió ]
[ Se perdió ]
[ Apartado ]
Hoy
Pan casero · 2 kilos · 10:05 · apartado, pedido 114
Pan casero · −1 kilo · 9:50 · mostrador
Semitas · 2 docenas · 9:40 · apartado, pedidos 114 y 115
Pan casero · 3 kilos · 9:30 · apartado, pedido 112
Pan sin sal · −1 kilo · 9:15 · mostrador. Se terminó
Pan casero · −1 kilo · 8:30 · se perdió, venció
Pan casero · +10 kilos · 8:00 · arrancó el día
Esta semana se perdió
Pan casero | 3 kilos, vencido
Semitas | 1 docena, rota
Para ver si conviene hacer menos.
Un movimiento no se borra. Si te equivocaste, contá de nuevo.
Dice qué rol lo anotó: titular, encargado o mostrador.
```

### Quien compra · no alcanza

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-noalcanza)

**Para qué:** elegir qué hacer cuando un comercio no tiene todo lo que se pidió.

**Cómo se comporta:**

- Hay cuatro salidas: llevar lo que hay, recibirlo en dos veces, pedir un aviso o buscar en otro comercio.
- Dice que todavía no se pagó nada.
- El aviso llega una sola vez y se puede sacar.

**Aceptación:**

- Se ve cuánto se puede llevar de lo pedido, no cuánto le queda al comercio.
- El aviso no le dice al comercio quién lo pidió.
- Al buscar en otro comercio vale el orden de siempre: primero lo más cercano.
- Lo que está en una lista no queda apartado.

**Textos, en orden:**

```text
[ Mi lista ] → Mi lista
No alcanza
Pan casero · Panadería de ejemplo
Pediste 4 kilos y hoy no llegan. Puede que otra persona haya pedido antes.
¿Qué preferís?
[ Llevar lo que hay hoy · 3 kilos, $ 8.400 ]
[ Una parte hoy y otra mañana · 3 kilos y 1 kilo ]
[ Avisarme cuando haya ]
[ Buscar en otro comercio · Primero, cerca de tu lugar ]
[ Seguir ]
Todavía no pagaste nada. Nadie guarda lo que está en una lista: se aparta cuando el comercio acepta.

(si falta algo o hay un error, uno por vez)
Elegí qué preferís.

(al elegir lo que hay hoy)
[ Mi lista ] → Mi lista
No alcanza
Pan casero · Panadería de ejemplo
✓ Quedó en 3 kilos.
La suma cambió a $ 8.400.
[ Seguir con el encargo ] → Quien compra · cómo lo recibís

(al elegir una parte y otra mañana)
✓ 3 kilos hoy y 1 mañana.
El comercio te contesta si puede las dos veces. El envío puede cobrarse dos veces: te lo dice antes.
[ Seguir con el encargo ] → Quien compra · cómo lo recibís

(al elegir que le avisen)
✓ Te avisamos cuando haya.
Una sola vez, por «Avisos». Lo podés sacar cuando quieras.
[ Volver al mercado ] → Mercado
```

## 3. Qué falta antes de programarlas

- La parte del 5.17 y la del 5.18 se programan por separado. Lo que no llegó no se muestra.
- Los horarios como datos y el estado de apertura calculado en el servidor, con feriados y cierres. Hoy el horario es un texto.
- La dirección en un campo propio, quién la puede leer en cada paso y el borrado a los 15 días.
- El código de entrega y el de vuelta: crearlos cuando corresponde, comprobarlos, bloquearlos a los 5 intentos y recibir los que se anotaron sin señal.
- El paso solo a «Atrasado», la propuesta de otra franja y la devolución de la plata con su plazo de 5 días hábiles.
- El tope de entregas por franja y «Hoy no reparto», con el aviso a cada persona.
- Una fuente para los alertas del Servicio Meteorológico por departamento. Sin ella, el mal tiempo se anota y no se descuenta solo.
- Los avisos fijos y su borrado. Los avisos dentro de la plataforma dependen de `FICHAS_PANTALLAS_LO_BASICO.md`.
- Los roles y las invitaciones. Hoy un comercio tiene solo titular.
- Las cantidades: lo que hay, lo apartado y los movimientos. Hoy el servidor guarda un estado, no un número. Dos pedidos a la vez no pueden apartar la misma unidad.
- Las ventas del mostrador sin conexión, que se suban una sola vez.
- Los movimientos, las ventas y las cajas se guardan mientras el comercio sigue, y 90 días después de cerrarlo (D-MA-32). Falta el borrado automático.
- Que el comercio tenga los pedidos del día guardados en su teléfono (D-MA-33).
- Al abogado: si este modelo queda fuera de la ley 27.802 y qué le toca al comercio por quien reparte. A cada municipio: qué pide para repartir comida y para abrir 24 horas.
