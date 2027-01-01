# Fichas de las pantallas de Mi comercio

Estado: pantallas aprobadas por la DH el 23-dic-2026, y las de normas, vuelta y seguridad el 24-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 25 pantallas. Es lo que ve quien tiene un comercio o un oficio. Lo que ve quien compra está en `FICHAS_PANTALLAS_MERCADO.md`, y sus reglas valen también acá. Parten de `ESPECIFICACION_PANTALLAS_PREGUNTAR_COMERCIO.md` §B, que conserva las decisiones de origen. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- Cualquiera puede sumar un comercio. Sumarlo no lo hace titular.
- Ser titular se comprueba. Hasta que se confirma no se leen mensajes ni encargos.
- **El titular comprobado publica y cambia en el momento** (D-MA-1), sin escribir un motivo. Un control automático frena lo que tiene datos personales, un precio fuera de lo común o algo que no se puede vender. Lo que carga otra persona espera revisión.
- El historial anota qué cambió y cuándo, y no se borra. Cuando la moderación frena o retira algo, el motivo es obligatorio.
- **La cuenta para cobrar** está a nombre del titular. Cambiarla pide el código de la aplicación (D-MA-26), avisa al teléfono anterior y tarda 24 horas en mostrarse (D-MA-3). Se ve solo en un pedido aceptado.
- El CUIT se guarda completo y se muestra antes de confirmar la compra, y sigue a la vista de quien compró tras aceptarse el pedido, siempre (D-MA-8, cambio de veredicto de la DH del 23-dic-2026, noche, adelantado por la D-MA-15).
- **Segundo paso obligatorio para vender** (D-MA-26). Las pantallas están en `FICHAS_PANTALLAS_CUENTA_Y_GESTION.md`.
- Un comercio no se cierra con pedidos pendientes. Si cambia el titular, se comprueba de nuevo (D-MA-32).
- La vidriera propia cambia cómo se ve la ficha del comercio. No cambia su lugar en ninguna lista.
- Las cinco pestañas van siempre en este orden: Resumen, Encargos, Mensajes, Ofertas, Ficha.
- Las cifras propias las ve solo el titular. No hay comparación con otros comercios.
- Quien pide lugar, turno o alquiler aparece con un número. El comercio no ve su nombre, su alias ni su teléfono.
- Entre comercios, los precios van en el orden en que llegan. La pantalla no marca cuál es más barato y nadie ve los que pasaron otros.
- Lo que contiene una comida lo declara quien la hace. «Sin TACC» se muestra solo cuando está comprobado.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Sumar un comercio o un oficio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-sumar)

**Para qué:** cargar un comercio o un oficio, sea propio o no.

**Cómo se comporta:**

- Son tres pasos y se puede volver sin perder lo escrito.
- Lo que se deja vacío dice «Sin dato». Nunca «no».
- Mientras se escribe el nombre se avisa si ya hay uno parecido en el lugar. No impide seguir.
- Pasa por revisión. Sumarlo no hace titular a nadie.
- Al terminar ofrece reclamarlo, para publicar en el momento.

**Aceptación:**

- Un nombre de persona, un teléfono o un correo no se publican.
- Hasta que se aprueba, no lo ve nadie más.
- Si no se aprueba, quien lo sumó lee el motivo.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Sumar un comercio
Paso 1 de 3
Cómo se llama
(campo)
El nombre del cartel, no el de una persona.
¿Qué es?
( ) Un local
( ) Alguien que hace un trabajo u oficio
Rubro
(lista: Elegí un rubro / Alimentación y bebidas / Comercio / Cultura, arte y recreación / Economía social y solidaria / Educación y formación / Espacios y alquileres / Hogar y servicios técnicos / Instituciones y organizaciones / Producción y emprendimientos / Salud y bienestar / Servicios profesionales)
Dónde está
Centro, Capital
Si es en otro lugar, cambialo arriba, donde dice «Cambiar».
[ Seguir ]

(si falta algo o hay un error, uno por vez)
El nombre necesita al menos 3 letras.
Decinos si es un local o alguien que hace un trabajo.
Elegí un rubro.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Marcá la casilla para poder mandarlo.

(al elegir un rubro que tiene otros adentro)
¿Cuál de estos?
(lista: Otro, o no sé / Almacén y alimentos / Cafetería / Carnicería, fiambrería y granja / Gastronomía regional / Heladería / Kiosco y despensa / Panadería y elaborados / Restaurante / Rotisería y viandas / Verdulería y agroecología / Vinos y otras bebidas)

(paso 2)
[ Mercado ] → Mercado
Sumar un comercio
Paso 2 de 3
Todo es opcional. Lo que dejes vacío va a decir «sin dato».
Cómo atiende
[ ] Vende en el local
[ ] Hace envíos
[ ] Trabaja por encargo
[ ] Atiende con turno
Cómo se puede pagar
[ ] Efectivo
[ ] QR
[ ] Débito
[ ] Crédito
¿Puede entrar una silla de ruedas?
( ) Sí
( ) No
( ) No sé
Contá qué hace
No escribas nombres, teléfonos ni direcciones.
(campo)
[ Seguir ]
[ Volver ]

(paso 3)
[ Mercado ] → Mercado
Sumar un comercio
Paso 3 de 3
Así va a quedar
Nombre | {nombre}
Qué es | Un local
Rubro | Alimentación y bebidas
Dónde | Centro, Capital
Cómo atiende | En el local
Se paga con | Sin dato
Entrada accesible | Sin dato
Habilitación | Sin dato
[ ] Lo que cuento es público y no puse datos de personas.
[ Mandar a revisión ]
[ Volver ]
Hace falta una cuenta. No se muestra quién lo sumó.

(al mandarlo)
[ Mercado ] → Mercado
✓ Listo. «{nombre}» quedó en revisión.
Todavía no lo ve nadie más. Si no se publica, vas a poder leer el motivo. Si es tuyo, reclamalo: con el titular comprobado publicás en el momento.
¿Es tuyo?
Reclamalo para cargar ofertas y leer los mensajes.
[ Reclamar el comercio ] → Es mi comercio
[ Volver a la vidriera ] → La vidriera
[ Sumar otro ]

(si el nombre se parece a uno que ya está)
¿Es alguno de estos?
[ Panadería de ejemplo · Alimentación y bebidas · Centro ] → La vidriera de un comercio
Si no es, seguí.
```

### Es mi comercio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-reclamar)

**Para qué:** demostrar que uno es titular de un comercio.

**Cómo se comporta:**

- Se comprueba con el expediente o con el CUIT. Del CUIT se guarda el número completo, para mostrarlo antes de confirmar la compra (D-MA-8 y D-MA-15, DH 23-dic-2026); del expediente, solo una huella.
- La casilla no viene marcada.
- Si dos personas reclaman el mismo comercio, lo decide la moderación.
- Dice qué se puede hacer con el titular comprobado, antes de pedir ningún dato.
- Pide los cuatro datos que ve quien compra: nombre o razón social, CUIT, domicilio y correo de atención. Antes dice para qué son, quién los ve y cuánto se guardan.
- Quien vende desde su casa puede poner otro domicilio para reclamos.

**Aceptación:**

- Del expediente, el número no queda guardado en ningún lado, ni en los registros del servidor. Del CUIT, se guarda completo (D-MA-8).
- La respuesta, con su motivo, llega a «Mi comercio».
- El CUIT se muestra antes de confirmar la compra y sigue a la vista de quien compró, siempre. En los listados no se muestra (D-MA-15).
- Sin los cuatro datos no se envía.

**Textos, en orden:**

```text
[ Panadería de ejemplo ] → La vidriera de un comercio
Reclamar mi comercio
Panadería de ejemplo · Centro, Capital
Con el titular comprobado publicás en el momento, ponés promociones, mostrás tu WhatsApp si querés y recibís encargos. Después podés comprobar tu cuenta para cobrar.
¿Con qué lo comprobamos?
( ) Número de expediente de la habilitación
( ) CUIT del comercio
Número de expediente
(campo)
Sirve para comprobar que sos titular. El expediente no lo ve nadie: guardamos solo una huella.
Lo que va a ver quien compre
Lo pide la ley, antes de cada compra. Se muestra en «Datos de quien vende», no en los listados. Se guarda mientras vendas y 3 años más.
Nombre o razón social
(campo)
CUIT
(campo)
Domicilio
(campo)
Si vendés desde tu casa, podés poner otro para recibir reclamos.
Correo de atención
(campo: correo)
Puede ser distinto del que usás para entrar.
[ Ver cómo queda ] → Datos de quien vende
[ ] Soy titular de este comercio y acepto que comprueben el número.
[ Enviar el reclamo ]
[ Cancelar ] → La vidriera de un comercio
Si alguien más ya lo reclamó, lo va a decidir la moderación.

(si falta algo o hay un error, uno por vez)
Elegí con qué lo comprobamos.
Escribí el número completo.
Completá los cuatro datos que ve quien compra.
Marcá la casilla para poder enviarlo.

(al enviar)
[ Panadería de ejemplo ] → La vidriera de un comercio
Reclamo enviado
Panadería de ejemplo
- ✓ Reclamo enviado · Listo · 14 dic
- ● Revisión del número · Ahora · la hace la moderación
- ○ Titular comprobado · Falta
No hay un plazo fijo. Vas a ver la respuesta, con el motivo, en Mi comercio.
[ Ir a Mi comercio ] → Mi comercio

(al elegir «CUIT del comercio», en lugar de «Número de expediente»)
CUIT
```

### Mi comercio · resumen

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-micomercio)

**Para qué:** ver qué hay que atender hoy.

**Cómo se comporta:**

- Arriba está «Mi negocio hoy», para abrir, cerrar, entregar y cobrar.
- Cada tarjeta dice cuántas cosas esperan y lleva a su pestaña. Lo primero son los pagos para confirmar y los encargos sin contestar.
- Dice qué está comprobado: el titular y la cuenta para cobrar.
- Desde acá se llega a las promociones, a dónde entrega y a la cuenta para cobrar.
- Con el reclamo en revisión se pueden preparar ofertas en el teléfono. No se publica en el momento, no se muestra WhatsApp y no se cobra por acá.
- Dejar el reclamo pide confirmación y no borra el comercio.
- También se llega a los problemas para contestar, a los turnos, a las propias cifras, a comprarle a otro, a la guía de papeles y al alojamiento.
- Y a los precios que le piden, sus propuestas a instituciones, quiénes se anotaron y lo que alquila.
- Desde acá se activa el segundo paso y se cierra o se pasa el comercio.

**Aceptación:**

- Sin titular confirmado no se leen mensajes ni encargos, ni pidiéndoselos directo al servidor.
- Las cantidades coinciden con las de cada pestaña.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular comprobado | ✓ Cobra por acá
Resumen (acá) | Encargos | Mensajes | Ofertas | Ficha
[ Mi negocio hoy · Abrir, cerrar, entregar y cobrar ] → Mi negocio hoy
[ 1 pago para confirmar · Encargo 112 · $ 8.400 ] → Mi comercio, encargos
[ 2 encargos sin contestar · Uno es para mañana ] → Mi comercio, encargos
[ 1 problema para contestar · Hasta el 22 dic ] → Contestar un problema
[ 3 mensajes de vecinos · El último, el 12 dic ] → Mi comercio, mensajes
[ 7 ofertas · 4 publicadas · 1 en revisión · 1 frenada · 1 borrador ] → Mi comercio, ofertas
[ Salió como decía: 11 de 12 · Lo que contestaron en 12 meses ] → La vidriera de un comercio
[ Promociones · 1 en marcha, hasta el 20 dic ] → Una promoción
[ Dónde entrego · Centro, Capital y Rivadavia ] → Dónde entrego
[ Mi cuenta para cobrar · Comprobada el 12 dic ] → Mi cuenta para cobrar
[ Mi vidriera · Elegí qué se ve y la frase de la semana ] → Armar mi vidriera
[ Ficha y habilitación · Habilitación comprobada al 2 dic ] → Mi comercio, ficha
[ Cómo me fue · 14 encargos en 30 días ] → Cómo me fue
[ Comprarle a otro del lugar · Por cantidad ] → Comprarle a otro del lugar
[ Precios que me piden · De otros comercios ] → Precios que me piden
[ Mis propuestas a instituciones · 1 elegida ] → Mis propuestas
[ Quiénes se anotaron · Si das clases ] → Quiénes se anotaron
[ Turnos y horarios · Si atendés con turno ] → Turnos y horarios
[ Lo que alquilo · Reservas y devoluciones ] → Lo que alquilo
[ Segundo paso para entrar · Obligatorio para vender ] → Activar el segundo paso
[ Cerrar o pasar el comercio · Unos días, del todo o a otra persona ] → Cerrar o pasar el comercio
[ Ponerme en regla · Qué te pueden pedir, y quién ] → Ponerme en regla
[ Mi alojamiento · Si además hospedás gente ] → Mi alojamiento
Para revisar
[ Tarta de calabaza no salió · Tiene un teléfono en la descripción ] → Mi comercio, ofertas
[ Facturas surtidas lleva 15 días sin confirmar · Decí si sigue disponible ] → Mi comercio, ofertas
[ Ver la ficha como la ven los vecinos ] → La vidriera de un comercio

(con el reclamo en revisión)
[ Mercado ] → Mercado
Mi comercio
Verdulería de ejemplo · Centro, Capital
Reclamado · en revisión
Cómo va tu reclamo
- ✓ Reclamo enviado · Listo · 14 dic
- ● Revisión del número · Ahora · la hace la moderación
- ○ Titular comprobado · Falta
Mientras tanto podés
- Preparar ofertas y guardarlas en este teléfono.
- Ver cómo está tu ficha.
[ Preparar una oferta ] → Cargar una oferta
Todavía no podés
- Leer los mensajes de los vecinos.
- Publicar en el momento.
- Mostrar tu WhatsApp ni cobrar por acá.
- Cambiar la ficha.
[ Dejar el reclamo ]

(al tocar «Dejar el reclamo»)
¿Dejamos el reclamo? El comercio sigue publicado y lo podés reclamar de nuevo.
[ Sí, dejarlo ]
[ Volver ]

(si el reclamo no se confirmó)
[ Mercado ] → Mercado
Mi comercio
Verdulería de ejemplo · Centro, Capital
No se pudo confirmar
Por qué
El número de expediente es de otro comercio.
Decidido por la moderación el 16 dic.
[ Reclamar de nuevo ] → Es mi comercio
[ Ver la ficha ] → La vidriera de un comercio

(sin comercio)
[ Mercado ] → Mercado
Mi comercio
Todavía no tenés un comercio acá.
Si ya está cargado, buscalo y reclamalo. Si no está, sumalo.
[ Buscar el mío ] → La vidriera
[ Sumarlo ] → Sumar un comercio o un oficio

(al dejar el reclamo)
✓ Dejaste el reclamo.
```

### Mi comercio · encargos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-encargos)

**Para qué:** contestar los encargos y llevarlos hasta la entrega.

**Cómo se comporta:**

- Las respuestas son cerradas. El motivo de «No puedo» se elige de cuatro.
- Al aceptar, el encargo pasa a «En marcha». Cuando se retira, a «Terminados».
- Al aceptar, quien encargó ve el teléfono del comercio y cómo pagarle. La pantalla se lo dice al comercio.
- Cuando alguien dice que pagó, el comercio mira su propia cuenta y contesta «Entró la plata» o «Todavía no la veo».
- Un arrepentimiento llega con su código. La plata la devuelve el comercio, desde su cuenta.
- Un oficio contesta con un precio o con «Tengo que verlo antes».
- Quien retira se presenta con el número de encargo.
- Con el precio aceptado, un oficio marca cuándo empieza y cuándo termina.
- Si cambia el precio, manda el nuevo con el motivo. Hasta que lo acepten vale el primero.
- Desde acá se avisa que falta algo de un pedido, se sigue una devolución y se bloquea a alguien.

**Aceptación:**

- La plataforma no le muestra al comercio el nombre, el alias ni el teléfono de quien encargó.
- No hay ningún campo para escribirle a quien encargó.
- La plataforma no guarda comprobantes ni pide ver la cuenta del comercio.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular comprobado
Resumen | Encargos (acá) | Mensajes | Ofertas | Ficha
[ Un vecino tuvo un problema · Contestá hasta el 22 dic ] → Contestar un problema
[ Turnos y horarios · Para los comercios que atienden con turno ] → Turnos y horarios
[ Sin contestar ]
[ En marcha ]
[ Terminados ]
Para mañana | 14 dic
2 × Pan casero, 1 × Semitas
Encargo 118 · pasa a buscarlo
Sin contestar
[ Aceptar ]
[ No puedo ]
Para el sábado | 14 dic
6 × Budín de naranja
Encargo 117 · pasa a buscarlo
Sin contestar
[ Aceptar ]
[ No puedo ]
[ Me falta algo de un pedido ] → Falta algo al preparar
[ Una devolución ] → La vuelta de una compra
[ Bloquear a alguien ] → Bloquear
Si alguien se arrepiente
Te llega con un código. Le devolvés la plata vos, desde tu cuenta.
No vale para lo que se echa a perder ni para lo hecho a medida.
Qué ves y qué no
Ves qué piden y para cuándo. No ves el nombre ni el teléfono: quien encarga se presenta con el número de encargo. Cuando aceptás, esa persona ve el teléfono que cargaste en tu ficha y cómo pagarte, hasta que el encargo termina.

(si falta algo o hay un error, uno por vez)
Poné un precio, o que tenés que verlo antes.
Poné el precio nuevo y por qué cambió.

(al tocar «En marcha», con un pago para confirmar)
Para hoy | 12 dic
3 × Pan casero
Encargo 112 · se lo llevás
Aceptado
Llevalo a: [barrio, manzana y casa], Centro. Referencia: portón verde. La ves hasta que lo entregues. (la dirección llega con el 5.17: la carga quien compró en «Cómo lo recibís»)
Dice que te pagó $ 8.400 por transferencia.
Mirá tu cuenta, no una captura.
[ Entró la plata ]
[ Todavía no la veo ]
[ Ya está listo ]

(al tocar «Entró la plata»)
✓ Dijiste que entraron $ 8.400.

(al tocar «Todavía no la veo»)
Le avisamos que todavía no la ves.

(al tocar «Ya está listo»)
Listo para retirar
[ Ya lo retiró ]

(al tocar «Terminados»)
Para el 10 dic | 9 dic
1 × Pan casero
Encargo 104
Entregado

(al tocar «No puedo»)
¿Por qué?
[ No llego para ese día ]
[ No me queda ]
[ Ese día cierro ]
[ Otro motivo ]
Lo lee solo quien encargó.

(si es un oficio)
Así contesta un oficio
14 dic · Centro · esta semana
«Poner dos enchufes en una cocina.»
Tu presupuesto
(campo)
Un número, o «Tengo que verlo antes».
[ ] Incluye los materiales
Vale hasta
(campo: fecha)
[ Mandar el presupuesto ]
[ No puedo hacerlo ]

(al mandar el presupuesto)
✓ Enviado. Si lo acepta, te avisamos acá y esa persona ve tu teléfono.

(al tocar «No puedo hacerlo»)
Le avisamos que no podés.

(si aceptaron el precio de un oficio)
Aceptó tu precio
Ya ve tu teléfono y te va a llamar para arreglar el día.
[ Empecé el trabajo ]
[ Al final no puedo ]

(al tocar «Empecé el trabajo»)
En marcha
Si cambia el precio, avisá antes de seguir.
[ Lo terminé ]
[ Cambió el precio ]

(al tocar «Cambió el precio»)
El precio nuevo y por qué
(campo)
Vale solo si lo acepta.
[ Mandarlo ]
[ Volver ]

(al mandar el precio nuevo)
Falta que acepte el precio nuevo
Hasta que conteste, vale el primero.

(al tocar «Lo terminé»)
✓ Terminado
Esa persona puede contar cómo salió. Tu teléfono dejó de verse.
[ Ver cómo me fue ] → Cómo me fue

(al tocar «Al final no puedo»)
Le avisamos que no podés.
Queda anotado como «no se hizo».

(si eligió otra opción)
Eligió otra opción
No tiene que explicar por qué. Tu precio no lo ve nadie más.

(si no hay ninguno en esa lista)
No hay encargos acá.
```

### Mi comercio · mensajes

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mensajes)

**Para qué:** leer lo que preguntan los vecinos.

**Cómo se comporta:**

- Se leen y no se contestan por acá. La pantalla dice qué hacer si varios preguntan lo mismo.
- Van del más nuevo al más viejo.
- Con el reclamo sin comprobar se ve cuántos mensajes esperan, sin el texto.

**Aceptación:**

- Ningún mensaje dice quién lo escribió, y el servidor no manda ese dato.
- Hasta que se comprueba el titular, el servidor manda la cantidad y nada más.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular comprobado
Resumen | Encargos | Mensajes (acá) | Ofertas | Ficha
3 mensajes, del más nuevo al más viejo.
12 dic
¿Hacen pan sin sal? Compro para mi mamá.
9 dic
¿Los domingos a la mañana está abierto?
3 dic
Muy rico el budín. ¿Aceptan encargos para 20 personas?
Por ahora solo se leen
Los encargos se contestan en «Encargos». Las preguntas todavía no se pueden contestar por acá, y no se ve quién escribió. Si varios preguntan lo mismo, ponelo en la ficha o en la oferta: lo ven todos.
[ Cambiar la ficha ] → Mi comercio, ficha
[ Ir a las ofertas ] → Mi comercio, ofertas

(sin mensajes)
Todavía no recibiste mensajes.
Cuando alguien te escriba desde la ficha, va a aparecer acá.

(si el titular está sin comprobar)
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
Reclamo en revisión
Resumen | Encargos | Mensajes (acá) | Ofertas | Ficha
Te esperan 3 mensajes
Los vas a poder leer cuando comprobemos que sos titular.
Son de vecinos. Por eso no los mostramos antes.
[ Ver cómo va tu reclamo ] → Mi comercio
```

### Mi comercio · ofertas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-misofertas)

**Para qué:** mantener al día lo que ven los vecinos.

**Cómo se comporta:**

- Agrupa las ofertas por estado: publicadas, en revisión, frenadas y borradores.
- Con el titular comprobado, lo que se publica se ve en el momento.
- Un control automático frena lo que tiene un teléfono, un precio fuera de lo común o algo que no se puede vender. Dice el motivo.
- Decir cómo está hoy se guarda con un toque.
- Retirar una oferta la saca de la vidriera. El historial queda.
- Los borradores están solo en este teléfono.
- «Nueva oferta» pregunta primero qué se quiere ofrecer.
- Una prenda muestra sus talles con cuántas quedan. Tocar uno resta una, y se puede deshacer (paquete 5.27). Se edita en «Cargar una prenda», no en el formulario común.

**Aceptación:**

- Al corregir lo que la frenó, la oferta sale en el momento, sin que la mire nadie.
- Una oferta con un precio fuera de lo común la mira una persona, y se avisa que espera.
- Una oferta confirmada hoy deja de decir «Sin confirmar» en la vidriera.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular comprobado
Resumen | Encargos | Mensajes | Ofertas (acá) | Ficha
[ Nueva oferta ] → Qué querés ofrecer
[ Armar mi vidriera ] → Armar mi vidriera
Lo que publicás se ve en el momento. Un control automático frena lo que tiene un teléfono, un precio raro o algo que no se puede vender.
Pan casero 1 kg | $ 2.800
Publicada | Promoción hasta el 20 dic
Antes $ 3.100. La promoción se apaga sola.
[ Cambiar o apagar la promoción ] → Una promoción
¿Cómo está hoy?
[ Disponible ]
[ A pedido ]
[ Hoy no hay ]
Lo confirmaste hace 2 días. Tocá una opción si cambió.
[ Editar ] → Cargar una oferta
[ Retirar ]
Así se ve una prenda, en un comercio de ropa
Campera rompeviento | $ 48.000
Publicada
¿Vendiste una en el local?
Tocá el talle y restamos una. El número lo ves solo vos.
[ Azul | Rojo ] (se elige)
[ S · quedan 3 ]
[ M · quedan 2 ]
[ L · queda 1 ]
[ XL · no hay ]
[ XXL · queda 1 ]
[ Cambiar talles, colores o datos ] → Cargar una prenda
También publicadas
[ Budín de naranja · A consultar · A pedido ] → Cargar una oferta
[ Facturas surtidas · $ 3.200 la docena · Sin confirmar hace 15 días ] → Cargar una oferta
[ Semitas · $ 1.500 la docena · Disponible ] → Cargar una oferta
Pan sin sal | $ 3.000
En revisión
El precio es muy distinto al de cosas parecidas. Lo mira una persona antes de que se vea. Si está bien, no tenés que hacer nada.
[ Retirar ]
Tarta de calabaza | $ 4.500
Frenada
Motivo: la descripción tenía un teléfono. Sacalo y sale en el momento.
[ Corregir y publicar ] → Cargar una oferta
Pan dulce | $ 7.000
Borrador en este teléfono
No está publicada. Si cambiás de teléfono, no la vas a ver.
[ Seguir ] → Cargar una oferta
[ Borrar el borrador ]

(al tocar un talle)
✓ Restamos una: azul, talle M.
[ Deshacer ]

(al deshacer)
Listo, la volvimos a sumar.

(al tocar un talle que no hay)
De ese talle ya no te quedan en azul.

(al decir cómo está hoy)
✓ Disponible · confirmado hoy

(al tocar «Retirar», en una que se ve)
¿La retiramos? Los vecinos dejan de verla. El historial no se borra.
[ Sí, retirar ]
[ Volver ]

(al confirmar)
✓ Pan casero 1 kg quedó retirada.

(al tocar «Retirar», en una en revisión)
¿La sacamos de la revisión?
[ Sí, retirar ]
[ Volver ]

(al confirmar)
✓ Pan sin sal salió de la revisión.

(al tocar «Borrar el borrador»)
¿Lo borramos? No se puede recuperar.
[ Sí, borrar el borrador ]
[ Volver ]

(al confirmar)
✓ El borrador se borró.
```

### Cargar una oferta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-oferta)

**Para qué:** cargar una oferta o cambiar una que ya está.

**Cómo se comporta:**

- Lo opcional vacío se muestra como «Sin dato de disponibilidad». Una oferta sin precio dice «Precio a consultar» y no se puede pedir hasta que lo tenga.
- El precio es el final, en pesos y con impuestos. Se escribe sin signos y al lado se ve cómo queda. Un cero no es «Sin cargo».
- Con el titular comprobado se publica en el momento. Si no, la mira una persona antes.
- Al editar no hace falta explicar el cambio. El historial anota solo qué cambió y cuándo.
- La vista previa se actualiza mientras se completa.
- Hasta 3 fotos. A cada una se le saca la ubicación antes de guardarla y hay que describirla. El botón aparece recién cuando haya dónde guardarlas.
- Pide el precio sin impuestos nacionales, si tiene arrepentimiento y si es nuevo, usado o se consume. De eso sale la garantía.
- Las cuotas son opcionales. Si las hay, se cargan la cantidad, el monto y el costo financiero total.
- Lo grande se marca «no entra en una moto».

**Aceptación:**

- El nombre va de 3 a 120 letras.
- Con «Por encargo» marcado aparece la anticipación.
- Una foto nunca se publica con su ubicación adentro.
- El borrador se recupera al volver a entrar.
- Quién puede publicar en el momento lo decide el servidor, no la pantalla.
- Sin el precio sin impuestos, el arrepentimiento y el estado no se publica.
- Lo que está en la lista de lo que no se vende (D-MA-31) no se publica.

**Textos, en orden:**

```text
[ Mis ofertas ] → Mi comercio, ofertas
Nueva oferta
Panadería de ejemplo
[ Nueva ]
[ Editar una ]
Nombre de la oferta
(campo)
Entre 3 y 120 letras.
Rubro
(lista: Alimentación y bebidas / Comercio / Cultura, arte y recreación / Economía social y solidaria / Educación y formación / Espacios y alquileres / Hogar y servicios técnicos / Instituciones y organizaciones / Producción y emprendimientos / Salud y bienestar / Servicios profesionales)
Precio (opcional)
(campo)
Si lo dejás vacío, se va a ver «Precio a consultar».
El precio final, en pesos y con impuestos.
Precio sin impuestos nacionales
(campo)
Está en tu factura. Si no sabés cuál es, preguntale a tu contador.
[ ] Es sin cargo
¿Precio de qué?
(lista: por kilo / por docena / cada una / por litro / por metro / por hora / por clase / por trabajo)
¿Cuánto trae?
Peso, volumen o cuántas unidades, por ejemplo «12 unidades de 60 gramos». Lo pide la ley para comparar precios.
(campo)
Si se arrepienten
[ Tiene 10 días ]
[ No tiene ]
Se lo decimos antes de comprar.
¿Es nuevo o usado?
[ Nuevo ]
[ Usado ]
[ Se consume ]
[ Vender en cuotas (opcional) ]
¿Cómo se consigue?
[ ] En el local
[ ] Lo llevo
[ ] Por encargo
[ ] Con turno
[ ] En una compra entre varios
[ ] Es grande: no entra en una moto
Qué es
Qué trae, de qué tamaño es. Sin teléfonos ni direcciones.
(campo)
Fotos (hasta 3)
Si no hay foto, se ve un dibujo del rubro.
[ Agregar una foto ]
¿Cómo está hoy?
( ) Disponible
( ) A pedido
( ) Hoy no hay
( ) Prefiero no decirlo
¿Dónde se hace?
( ) En Centro
( ) En Capital
( ) En otro lugar de San Juan
( ) Fuera de San Juan
( ) Prefiero no decirlo
Los vecinos lo leen como algo que dice el comercio.
[ Fechas y temporada (opcional) ]
Así se va a ver
Nombre de la oferta · A consultar · Sin dato de disponibilidad
[ Publicar ]
[ Guardar borrador en este teléfono ]
Las fotos no se guardan en el borrador.
[ Cancelar ] → Mi comercio, ofertas

(si falta algo o hay un error, uno por vez)
El nombre necesita al menos 3 letras.
Marcá al menos una forma de conseguirlo.
Revisá el precio. Escribilo así: 1500 o 1.500,50
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Contá qué se ve en cada foto.
La fecha «hasta» es anterior a la fecha «desde».
Decí si es nuevo, usado o se consume.
Poné el precio sin impuestos nacionales. Lo pide la ley.

(si el precio no se entiende, al lado del campo)
Escribilo así: 1500 o 1.500,50

(al marcar «Es sin cargo»)
Se va a ver: Sin cargo

(al elegir «Nuevo»)
Lleva 6 meses de garantía, por ley.

(al tocar «Editar una»)
Editar una oferta
Se va a ver: $ 2.800
No hace falta explicar el cambio. El historial anota qué cambió y cuándo.
Pan casero 1 kg · $ 2.800 por kilo · Sin dato de disponibilidad
[ Guardar y publicar ]

(al elegir «No tiene»)
¿Por qué no tiene arrepentimiento?
[ Se echa a perder ]
[ Es a medida ]
[ Es personal o de higiene ]

(al elegir «Usado»)
Lleva 3 meses de garantía, por ley.

(al elegir «Se consume»)
No lleva garantía, porque se consume.

(al abrir «Vender en cuotas (opcional)»)
Cantidad de cuotas
(campo)
Monto de cada una
(campo)
Costo financiero total anual, en %
(campo)
Si es sin interés, poné 0.

(al marcar «Por encargo»)
¿Con cuánta anticipación?
(lista: En el día / Un día / Dos días / Una semana)

(al marcar «Es grande: no entra en una moto»)
El envío se arregla con vos antes de confirmar.

(al agregar una foto)
Foto 1
Contá qué se ve
(campo)
[ Sacar esta foto ]
✓ Les sacamos la ubicación. Que no se vean personas, patentes ni la numeración de una casa. Lo que contás lo escucha quien usa lector de pantalla.

(al abrir «Fechas y temporada (opcional)»)
Se ofrece desde
(campo: fecha)
Hasta
(campo: fecha)
¿En qué meses?
Si es todo el año, no marques nada.
[ Ene ]
[ Feb ]
[ Mar ]
[ Abr ]
[ May ]
[ Jun ]
[ Jul ]
[ Ago ]
[ Sep ]
[ Oct ]
[ Nov ]
[ Dic ]

(al tocar «Guardar borrador en este teléfono»)
[ Mis ofertas ] → Mi comercio, ofertas
✓ Borrador guardado en este teléfono.
Todavía no la ve nadie más.
[ Volver a mis ofertas ] → Mi comercio, ofertas

(si el titular no está comprobado, en lugar de «Publicar»)
Todavía no comprobamos que seas titular. La mira una persona antes de que se vea.
[ Mandar a revisión ]

(al publicar, si el control automático la frena por el precio)
[ Mis ofertas ] → Mi comercio, ofertas
«{nombre}» espera una revisión
El precio es muy distinto al de cosas parecidas. Lo mira una persona antes de que se vea. Te avisamos en «Mis ofertas».
[ Volver a mis ofertas ] → Mi comercio, ofertas

(al mandarla, si el titular no está comprobado)
[ Mis ofertas ] → Mi comercio, ofertas
✓ Listo. «{nombre}» quedó en revisión.
Cuando comprobemos que sos titular, vas a publicar en el momento.
[ Volver a mis ofertas ] → Mi comercio, ofertas

(al publicarla o guardar un cambio, con el titular comprobado)
[ Mis ofertas ] → Mi comercio, ofertas
✓ «{nombre}» ya se ve
La ven los vecinos desde ahora. La cambiás o la retirás cuando quieras.
[ Ver cómo quedó ] → Un producto
[ Ponerle una promoción ] → Una promoción
[ Volver a mis ofertas ] → Mi comercio, ofertas

(«Así se va a ver», a medida que completa)
{nombre} · {precio} · {cómo está hoy}
```

### Armar mi vidriera

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mividriera)

**Para qué:** elegir qué se ve primero en la propia ficha.

**Cómo se comporta:**

- Entran hasta 3 productos, un color de toldo y una frase de 80 letras.
- La frase se ve en el momento, después del control automático, y se saca sola a los 7 días.
- Solo se pueden elegir ofertas que ya ven los vecinos.

**Aceptación:**

- No cambia el lugar del comercio en ninguna lista.
- Al querer marcar una cuarta, avisa y no la marca.
- El texto sobre los cuatro colores de toldo se lee bien.

**Textos, en orden:**

```text
[ Mis ofertas ] → Mi comercio, ofertas
Mi vidriera
Así la ven los vecinos en tu ficha.
Panadería de ejemplo
«Esta semana hay facturas de membrillo»
Qué se ve en la vidriera (hasta 3)
[ ] Budín de naranja
[ ] Facturas surtidas (viene marcada)
[ ] Pan casero (viene marcada)
[ ] Semitas (viene marcada)
Solo aparecen las que ya ven los vecinos.
Color del toldo
[ Amarillo ]
[ Celeste ]
[ Verde ]
[ Ladrillo ]
Frase de la semana
(campo)
{n} de 80 letras. Se saca sola a los 7 días. Sin teléfonos.
[ Guardar mi vidriera ]
Esto cambia solo tu ficha. En la vidriera del lugar el orden lo elige quien busca.
[ Poner una promoción ] → Una promoción
[ Ver la ficha como la ven los vecinos ] → La vidriera de un comercio

(si falta algo o hay un error, uno por vez)
Entran tres. Sacá una para poner otra.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al guardar)
✓ Guardada. Ya la ven los vecinos.
```

### Mi comercio · ficha

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mificha)

**Para qué:** corregir cómo atiende el comercio y su habilitación.

**Cómo se comporta:**

- Los cambios se ven enseguida. El historial anota solo qué cambió y cuándo.
- Un dato nuevo de habilitación no reemplaza al anterior hasta comprobarlo.
- Para recibir encargos, hacer envíos o mostrar WhatsApp hace falta cargar un teléfono.
- «Mostrar siempre mi WhatsApp» nunca viene marcado y se saca cuando el comercio quiere.
- Dejar de ser titular pide confirmación. El comercio sigue publicado.

**Aceptación:**

- Lo que cuenta el comercio nunca se muestra como comprobado.
- Sin el permiso de WhatsApp, el teléfono no aparece en la ficha pública. Con permiso o sin él, no aparece en el historial, en los sellos ni en los datos abiertos.
- Al dejar de ser titular se borran el teléfono y la cuenta para cobrar.
- Al dejar de ser titular, se pierde el acceso a mensajes y encargos en el momento.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular comprobado
Resumen | Encargos | Mensajes | Ofertas | Ficha (acá)
Cómo atiende
Los vecinos lo leen como algo que cuenta el comercio.
Venta
[ ] Vendo en el local
[ ] Hago envíos
[ ] Recibo encargos
[ ] Atiendo con turno
Teléfono para encargos
Lo ve quien tiene un pedido aceptado con vos, hasta que termina. Para cargarlo o cambiarlo te pedimos el código de tu aplicación, y te avisamos que cambió, sin el número.
(campo)
WhatsApp
[ ] Mostrar siempre mi WhatsApp
Lo ve cualquiera, en tu ficha y en tus ofertas. Prenderlo pide el código de tu aplicación. Lo sacás cuando quieras, sin código, y deja de verse en el momento.
Formas de pago
[ ] Transferencia
[ ] Efectivo
[ ] QR
[ ] Débito
[ ] Crédito
[ Mi cuenta para cobrar ] → Mi cuenta para cobrar
¿Puede entrar una silla de ruedas?
( ) Sí
( ) No
( ) Prefiero no decirlo
¿Tenés local a la calle?
Si decís que sí, el mapa muestra el punto de tu local y a cuántas cuadras queda. Si no, se ve solo tu lugar y nadie ve la distancia: así no se sabe dónde vivís.
( ) Sí, tengo local a la calle
( ) No, vendo desde mi casa o sin local
Qué hace el comercio
No escribas nombres, teléfonos ni direcciones.
(campo)
Horario
(campo)
Ej.: lunes a sábado, 8 a 13 y 17 a 21.
No hace falta explicar el cambio. El historial anota qué cambió y cuándo.
[ Guardar los cambios ]
Habilitación
✓ Comprobada
Municipal. Fuente: [fuente] · al 2 dic 2026
[ Qué más me pueden pedir ] → Ponerme en regla
[ Cargar un dato nuevo ]
[ Historial de la ficha ] → Historial de una ficha
[ Ver la ficha como la ven los vecinos ] → La vidriera de un comercio
[ Dejar de ser titular · Cerrar el comercio o pasarlo a otra persona. Pide el código de tu aplicación ]

(si falta algo o hay un error, uno por vez)
Para comprobarla hacen falta los cuatro datos.
Para recibir encargos, hacer envíos o mostrar tu WhatsApp, cargá un teléfono.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al guardar)
✓ Guardado. Ya lo ven los vecinos.
[ Ver la ficha ] → La vidriera de un comercio
[ Hacer otro cambio ]

(al tocar «Cargar un dato nuevo»)
¿De quién es la habilitación?
( ) Del municipio
( ) De la provincia (artesanos)
Número
(campo)
Enlace donde se puede ver
(campo)
Fecha
(campo: fecha)
[ Mandar a comprobar ]
[ Cancelar ]

(al tocar «Dejar de ser titular»)
¿Dejás de ser titular? No vas a poder leer los mensajes ni cambiar la ficha. Tu teléfono se borra. El comercio sigue publicado.
[ Sí, dejar de ser titular ]
[ Volver ]

(al confirmar)
✓ Ya no sos titular de este comercio.
[ Ver los comercios ] → La vidriera

(al mandar un dato de habilitación)
✓ Enviado. Hasta que se compruebe, sigue el dato de antes.
```

### Historial de una ficha

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-historial)

**Para qué:** ver qué cambió en una ficha y por qué.

**Cómo se comporta:**

- Sirve para comercios y para lugares públicos. Va del cambio más nuevo al más viejo.
- Lo que cambia el comercio lleva qué cambió y cuándo, sin un motivo.
- Lo que decide la moderación lleva siempre su motivo.
- No se puede borrar ni editar.

**Aceptación:**

- Ningún renglón dice quién hizo el cambio.
- De la cuenta para cobrar dice que se comprobó o que cambió, nunca el alias ni el número.
- Los motivos de la moderación son los que se escribieron al decidir, sin cambios.

**Textos, en orden:**

```text
[ Panadería de ejemplo ] → La vidriera de un comercio
Historial de la ficha
Qué cambió y cuándo. Del cambio más nuevo al más viejo.
13 dic 2026
Empezó una promoción
Pan casero: de $ 3.100 a $ 2.800, hasta el 20 dic.
12 dic 2026
Se comprobó la cuenta para cobrar
Está a nombre de quien vende. El número no se publica acá.
12 dic 2026
Se confirmó quién es titular
El número de expediente coincide con el registro municipal.
10 dic 2026
El reclamo quedó en revisión
2 dic 2026
Se comprobó la habilitación
Se vio en la fuente del municipio.
18 nov 2026
Se publicó la ficha
Datos completos y sin datos de personas.
15 nov 2026
Alguien sumó el comercio
Los cambios no se borran. Nunca decimos quién hizo cada uno.
[ Ver el libro de sellos ] → Libro de sellos
[ Volver a la ficha ] → La vidriera de un comercio
```

### Contestar un problema

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-contestarproblema)

**Para qué:** contestar un problema una vez, con una propuesta concreta.

**Cómo se comporta:**

- La respuesta se elige de cuatro. Si no está de acuerdo, tiene que decir por qué.
- La persona aparece por su número de encargo.
- Si no contesta a tiempo, la persona ve que no hubo respuesta. No se publica en la ficha.

**Aceptación:**

- Después de enviada no se puede cambiar ni mandar otra.
- El comercio no recibe el nombre, el correo ni el teléfono de la persona.

**Textos, en orden:**

```text
[ Encargos ] → Mi comercio, encargos
Un problema para contestar
Encargo 118 · 2 × Pan casero, 1 × Semitas
Qué contó
Qué pasó | No era lo que decía
Qué le serviría | Que se lo cambien
Contestá hasta | 22 dic
«Pedí pan casero y me dieron pan lactal.»
¿Qué vas a hacer?
( ) Se lo cambio
( ) Le devuelvo la plata
( ) Termino o rehago el trabajo
( ) No estoy de acuerdo
Contale algo más
Es opcional, salvo que no estés de acuerdo. Sin nombres ni teléfonos.
(campo)
[ Enviar la respuesta ]
Contestás una sola vez.
Qué pasa si no contestás
- La persona ve que no hubo respuesta, y dónde reclamar.
- No se publica en tu ficha.
No ves quién es. Se presenta con el número de encargo.

(si falta algo o hay un error, uno por vez)
Elegí qué vas a hacer.
Contá por qué no estás de acuerdo, con al menos 10 letras.

(al enviar)
✓ Enviado. Le decís que se lo cambiás.
Si la persona dice que quedó resuelto, te avisamos acá.
[ Volver a los encargos ] → Mi comercio, encargos

(al enviar «No estoy de acuerdo»)
✓ Enviado. Le decís que no estás de acuerdo.
```

### Qué querés ofrecer

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-ofertatipo)

**Para qué:** elegir qué se ofrece para que el formulario pida solo lo que corresponde.

**Cómo se comporta:**

- Un producto abre el formulario de siempre. Ropa, calzado o accesorios abre «Cargar una prenda» (paquete 5.27). Comida, trabajo, clase y alquiler tienen el suyo, acá mismo.
- «Así se va a ver» se arma mientras se completa.
- Lo que contiene una comida lo dice quien la hace. «Sin TACC» aparece solo cuando está comprobado.
- Con el titular comprobado se publica en el momento, con el mismo control automático que las demás ofertas.

**Aceptación:**

- Si no marca ningún ingrediente, la oferta dice «Sin dato». No dice que no tiene.
- Una matrícula cargada dice «sin comprobar» hasta que alguien la comprueba.
- Un alquiler para dormir no se carga acá: lleva a «Sumar mi alojamiento».

**Textos, en orden:**

```text
[ Mis ofertas ] → Mi comercio, ofertas
¿Qué querés ofrecer?
Cada cosa pide datos distintos.
[ Un producto · Algo que se vende por unidad, por kilo o por litro. ] → Cargar una oferta
[ Ropa, calzado o accesorios · Con sus talles, colores y medidas. ] → Cargar una prenda
[ Comida para hoy · Un plato o una vianda, con hora para pedir. ]
[ Un trabajo u oficio · Arreglos, instalaciones, limpieza, fletes. ]
Las clases, los alquileres y los turnos se suman después de abrir.

(si falta algo o hay un error, uno por vez)
Decí qué ofrecés, con al menos 3 letras.
Decí hasta qué hora se puede pedir.
Revisá el precio. Escribilo así: 1500 o 1.500,50
Marcá que lo que contás es público.
Decí qué días y a qué hora es.
Decí cuántos lugares hay.
Decí en qué días y horarios se puede.

(al tocar «Comida para hoy»)
[ Mis ofertas ] → Mi comercio, ofertas
Comida para hoy
Panadería de ejemplo
¿Qué es?
(campo)
Ej.: empanadas de carne, la docena.
Precio (opcional)
(campo)
Si lo dejás vacío, se ve «Precio a consultar».
¿Precio de qué?
[ la unidad ]
[ la docena ]
[ la porción ]
[ el kilo ]
¿Para cuándo?
[ Hoy ]
[ Mañana ]
[ Todos los días ]
Se pide hasta las
(campo)
¿Qué tiene?
[ ] Trigo, avena, cebada o centeno
[ ] Leche
[ ] Huevo
[ ] Maní o frutos secos
[ ] Pescado o mariscos
[ ] Soja
[ ] No estoy seguro
Le sirve a quien tiene una alergia. Si no marcás nada, dice «Sin dato». «Sin TACC» aparece solo cuando está comprobado.
¿Cómo se consigue?
[ ] La pasan a buscar
[ ] La llevo
[ ] Por encargo
Contá un poco más (opcional)
Sin nombres, teléfonos ni direcciones.
(campo)
[ ] Lo que cuento es público y no puse datos de personas.
Así se va a ver
Tu oferta
Precio a consultar · Hoy
[ Publicar ]
[ Elegir otra cosa ]

(al tocar «Un trabajo u oficio»)
[ Mis ofertas ] → Mi comercio, ofertas
Un trabajo u oficio
Electricista de ejemplo
¿Qué hacés?
(campo)
Ej.: instalación de enchufes.
¿Cómo cobrás?
[ Paso presupuesto ]
[ Por hora ]
[ Por trabajo ]
¿Qué incluye?
[ ] Los materiales
[ ] La visita para ver el trabajo
¿Hasta dónde vas?
[ Solo Centro ]
[ Todo Capital ]
[ Otros departamentos también ]
¿Cómo se consigue?
[ ] Voy a tu casa
[ ] En mi taller o local
[ ] Por encargo
Contá un poco más (opcional)
Sin nombres, teléfonos ni direcciones.
(campo)
Así se va a ver
Tu oferta
Pasa presupuesto · sin dato de matrícula
[ Publicar ]
[ Elegir otra cosa ]

(al tocar «Por hora», después de «Un trabajo u oficio»)
Precio (opcional)
Si lo dejás vacío, se ve «A convenir».
(campo)
A convenir

(lo que sigue, la clase y el alquiler, no se muestra al abrir: se suma después, según la especificación del 5.8, §4)

(al tocar «Una clase o un taller»)
[ Mis ofertas ] → Mi comercio, ofertas
Una clase o un taller
Taller de música de ejemplo
¿Qué enseñás?
(campo)
Ej.: clase de guitarra.
Días y horario
(campo)
Ej.: martes, de 18 a 19.
Empieza el
(campo: fecha)
¿Cuántos lugares hay?
(campo: número)
¿Para quién?
[ Todas las edades ]
[ Chicas y chicos ]
[ Adolescentes ]
[ Personas adultas ]
¿Cómo se paga?
[ Por clase ]
[ Por mes ]
[ Sin cargo ]
Precio (opcional)
(campo)
Si lo dejás vacío, se ve «Precio a consultar».
¿Dónde?
[ En el local ]
[ Por internet ]
[ De las dos formas ]
Contá un poco más (opcional)
Sin nombres, teléfonos ni direcciones.
(campo)
Así se va a ver
Tu oferta
Precio a consultar
[ Publicar ]
[ Elegir otra cosa ]

(al tocar «Un alquiler»)
[ Mis ofertas ] → Mi comercio, ofertas
Un alquiler
Centro vecinal de ejemplo
¿Qué alquilás?
[ Un salón o espacio ]
[ Una herramienta ]
[ Una cancha ]
[ Otra cosa ]
¿Cómo se llama?
(campo)
Ej.: salón para reuniones.
Precio (opcional)
(campo)
Si lo dejás vacío, se ve «Precio a consultar».
¿Precio de qué?
[ Por hora ]
[ Por día ]
[ Por semana ]
Días y horarios en que se puede
(campo)
Ej.: viernes a domingo, de 9 a 22.
Seña o garantía (opcional)
(campo)
Te la pagan directo a vos.
¿Es para que alguien se quede a dormir? Eso va aparte, porque se comprueba antes.
[ Sumar un alojamiento ] → Sumar mi alojamiento
Contá un poco más (opcional)
Sin nombres, teléfonos ni direcciones.
(campo)
Así se va a ver
Tu oferta
Precio a consultar
[ Publicar ]
[ Elegir otra cosa ]

(al publicar, con el titular comprobado)
[ Mis ofertas ] → Mi comercio, ofertas
✓ «{nombre}» ya se ve
La ven los vecinos desde ahora. La cambiás o la retirás cuando quieras, sin explicar por qué.
[ Ir a mis ofertas ] → Mi comercio, ofertas
[ Ofrecer otra cosa ]
```

### Turnos y horarios

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-agenda)

**Para qué:** atender los turnos y decir cuándo se puede pedir uno.

**Cómo se comporta:**

- Un turno se confirma o se contesta «No puedo», con un motivo de una lista.
- «Vino» y «No vino» quedan para el comercio. No van a ningún lado más.
- Al cerrar un día se avisa a quien ya tenía turno.

**Aceptación:**

- No aparece el nombre de nadie, solo el número de turno.
- Lo marcado en «No vino» no se suma ni se le muestra a otros comercios.
- Los horarios que se ofrecen salen de lo que se guarda acá.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Mi agenda
Peluquería de ejemplo · Trinidad, Capital
[ Turnos ]
[ Horarios ]
[ Jueves 17 ]
[ Viernes 18 ]
[ Sábado 19 ]
9:00 | Turno 28
Corte de pelo
Confirmado
[ Vino ]
[ No vino ]
10:30 | Turno 31
Corte de pelo
Sin confirmar
[ Confirmar ]
[ No puedo ]
17:00 | Turno 30
Color
Confirmado
[ Vino ]
[ No vino ]
No ves el nombre: cada persona se presenta con el número de turno. Si alguien no vino, lo sabés solo vos.

(si falta algo o hay un error, uno por vez)
Poné desde y hasta qué hora.
La hora de cierre tiene que ser después de la de apertura.
Elegí el día.

(al tocar «Horarios»)
[ Mi comercio ] → Mi comercio
Mi agenda
Peluquería de ejemplo · Trinidad, Capital
[ Turnos ]
[ Horarios ]
Cuándo atendés
Días
[ Lun ]
[ Mar ]
[ Mié ]
[ Jue ]
[ Vie ]
[ Sáb ]
[ Dom ]
Desde
(campo)
Hasta
(campo)
Un turno cada
[ 20 minutos ]
[ 30 minutos ]
[ 1 hora ]
Se puede pedir hasta
[ El mismo día ]
[ Un día antes ]
[ Dos días antes ]
[ Guardar los horarios ]
Cerrar un día
¿Qué día?
(campo: fecha)
Por un feriado, un viaje o lo que sea.
[ Cerrar ese día ]

(en un día sin turnos)
No hay turnos para ese día.

(al tocar «Vino»)
Vino

(al tocar «No vino»)
No vino

(al tocar «No puedo»)
¿Por qué?
[ Ese día cierro ]
[ Ese horario ya está ]
[ Otro motivo ]

(al elegir el motivo)
Dijiste que no

(al tocar «Guardar los horarios»)
✓ Guardado. Ya se pueden pedir turnos.

(al tocar «Cerrar ese día»)
✓ Ese día no se pueden pedir turnos. A quien ya tenía uno le avisamos.
```

### Cómo me fue

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-comomefue)

**Para qué:** mirar el propio trabajo con números que no señalan a nadie.

**Cómo se comporta:**

- Lo ve solo el titular. No compara con otros comercios.
- Lo que buscaron y no hay se cuenta por lugar y se muestra desde 5 búsquedas. No se guarda quién buscó.
- Se puede bajar en un archivo.

**Aceptación:**

- Ninguna cifra permite saber quién abrió la ficha ni quién encargó.
- «Terminaron bien» coincide con los encargos terminados de la pestaña Encargos.
- Estas cifras no cambian el lugar del comercio en ninguna lista.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Cómo me fue
Panadería de ejemplo. Lo ves solo vos.
[ 30 días ]
[ 3 meses ]
Qué pasó
Abrieron tu ficha | 84 veces
Encargos que llegaron | 14
Los aceptaste | 12
Terminaron bien | 11
Dijiste que no | 2
Son cantidades. Nunca vas a ver quién fue.
Lo que más te encargaron
Pan casero | 6 encargos
Semitas | 4 encargos
Budín de naranja | 2 encargos
Por qué dijiste que no
No llegaba para ese día | 2 veces
Si pasa seguido, podés pedir más días de anticipación.
[ Cambiar mis ofertas ] → Mi comercio, ofertas
Salió como decía
11 de 12 en los últimos 12 meses.
Una persona dijo que no estuvo el día acordado.
Lo que buscaron y no hay
Pan sin TACC, en Centro.
Lo buscaron al menos 5 veces este mes. Si no llega a 5, no se muestra.
[ Ofrecerlo ] → Qué querés ofrecer
[ Bajar mis números ]
Para qué sirve
Para mirar tu propio trabajo. No te comparamos con otros comercios ni cambia tu lugar en ninguna lista.

(al tocar «Bajar mis números»)
✓ Se descargó el archivo.

(sin encargos todavía)
[ Mi comercio ] → Mi comercio
Cómo me fue
Panadería de ejemplo. Lo ves solo vos.
[ 30 días ]
[ 3 meses ]
Todavía no hay nada para mostrar
Aparece cuando llega tu primer encargo.
[ Armar mi vidriera ] → Armar mi vidriera
Para qué sirve
Para mirar tu propio trabajo. No te comparamos con otros comercios ni cambia tu lugar en ninguna lista.
```

### Ponerme en regla

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-enregla)

**Para qué:** saber qué le pueden pedir a uno y en qué oficina.

**Cómo se comporta:**

- La lista cambia según lo que hace la persona.
- Lo marcado queda en el teléfono y no se manda.
- Es una guía. Dice que manda lo que indique cada oficina.
- A quien vende a distancia le suma «Atender consultas»: publicar por dónde y en qué horario atiende, no menos que el de venta (disposición 954/2025, art. 6). Informa y no frena la publicación. Lo revisa un abogado (especificación del 5.12, §15, firmada por la DH el 25-dic-2026).

**Aceptación:**

- No aparece un costo, un plazo ni una dirección sin fuente y fecha.
- No tener los papeles cargados no impide publicar un comercio o un oficio. Un alojamiento, sí.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Ponerme en regla
Qué te pueden pedir, y quién.
¿Qué hacés?
( ) Tengo un local con comida
( ) Hago comida en casa
( ) Tengo un local sin comida
( ) Trabajo por mi cuenta en un oficio
( ) Hospedo gente
Elegí una opción y armamos la lista.
Antes de ir
- Preguntá qué papeles llevar y cuánto sale.
- Pedí un comprobante de lo que presentes.
- Si no te contestan, avisanos: puede contar como pedido sin respuesta.
Los costos, plazos y direcciones se publican cuando los comprobamos, con su fuente.
¿Hace falta para publicar?
Comercio u oficio | no, se ve «sin dato»
Alojamiento | sí, antes de publicar
[ Cargar mi habilitación ] → Mi comercio, ficha
Es una guía, no un asesoramiento. Manda lo que te diga cada oficina.

(al elegir una opción; las listas están en la tabla)
Tu lista
Tenés 0 de 4.
[ ] Inscribirte para facturar · ARCA y Rentas de la provincia · Casi siempre
[ ] Habilitar el local · La municipalidad de tu departamento · Si atendés en un lugar
[ ] Carnet de manipulación de alimentos · La municipalidad o Salud Pública · Si tocás comida
[ ] Atender consultas · Publicá por dónde y en qué horario, no menos que el de venta · Si vendés a distancia · lo revisa un abogado
Lo que marques queda en este teléfono. No lo ve nadie.
```

Qué lista arma cada opción:

| Qué hace | Qué le pueden pedir, quién y cuándo |
|---|---|
| Tengo un local con comida | Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre.<br>Habilitar el local: La municipalidad de tu departamento. Si atendés en un lugar.<br>Carnet de manipulación de alimentos: La municipalidad o Salud Pública. Si tocás comida.<br>Atender consultas: publicá por dónde y en qué horario, no menos que el de venta. Si vendés a distancia; lo revisa un abogado. |
| Hago comida en casa | Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre.<br>Carnet de manipulación de alimentos: La municipalidad o Salud Pública. Si tocás comida.<br>Registrar el lugar y el producto: Salud Pública de la provincia. Si vendés comida envasada.<br>Atender consultas: publicá por dónde y en qué horario, no menos que el de venta. Si vendés a distancia; lo revisa un abogado. |
| Tengo un local sin comida | Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre.<br>Habilitar el local: La municipalidad de tu departamento. Si atendés en un lugar.<br>Atender consultas: publicá por dónde y en qué horario, no menos que el de venta. Si vendés a distancia; lo revisa un abogado. |
| Trabajo por mi cuenta en un oficio | Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre.<br>Matrícula del oficio: El ente o colegio de tu trabajo. Gas, electricidad y otros.<br>Atender consultas: publicá por dónde y en qué horario, no menos que el de venta. Si vendés a distancia; lo revisa un abogado. |
| Hospedo gente | Inscribirte en Turismo: Ministerio de Turismo y Cultura. Antes de ofrecer alojamiento.<br>Habilitar el alojamiento: Turismo y la municipalidad. Antes de ofrecer alojamiento.<br>Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre. |

### Comprarle a otro del lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-entrecomercios)

**Para qué:** comprarle por cantidad a otro del lugar o publicar qué se necesita.

**Cómo se comporta:**

- Las ofertas por cantidad dicen desde cuánto se vende y dónde se hace.
- Un pedido publicado dura 30 días y lleva el nombre del comercio.
- Quien pide elige y no tiene que explicar por qué.
- Lleva a los precios que le pasaron y a los que le piden.

**Aceptación:**

- El orden es alfabético, no por precio.
- El teléfono se ve recién cuando una parte acepta.
- La plataforma no cobra comisión ni recibe pagos.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Comprarle a otro del lugar
Para comercios y organizaciones que compran por cantidad.
[ Quién vende ]
[ Lo que necesito ]
¿Qué necesitás?
(campo)
3 ofertas por cantidad en Capital
Aceite de oliva · Cooperativa de ejemplo · Concepción
Desde 20 litros · $ 7.600 por litro
Hecho en Capital
[ Pedir precio ]
Dulce de membrillo · Dulces caseros de ejemplo · Concepción
Desde 12 frascos · $ 3.700 por frasco
Hecho en Capital
[ Pedir precio ]
Tomate · Verdulería de ejemplo · Centro
Desde 5 cajones · precio a consultar
No dice dónde se hace
[ Pedir precio ]
En orden alfabético.
Lo que ya está andando
[ Precios que me pasaron · 2 pedidos míos ] → Precios que me pasaron
[ Precios que me piden · Si vendés por cantidad ] → Precios que me piden
Cómo se cierra
El precio | lo pone quien vende
Se paga | entre ustedes
El teléfono | se ve al aceptar
La plataforma no cobra comisión.

(si falta algo o hay un error, uno por vez)
Decí cuánto, con un número.

(al tocar «Pedir precio»)
✓ Pedido. Te contesta en «Mis pedidos».

(si nadie lo ofrece)
0 ofertas por cantidad en Capital
Nadie lo ofrece por cantidad.
[ Publicar que lo necesito ]

(al tocar «Publicar que lo necesito»)
Decí qué necesitás
¿Qué?
Ej.: harina integral.
¿Cuánto?
(campo)
Ej.: 50 kilos.
¿Cada cuánto?
[ Una vez ]
[ Todas las semanas ]
[ Todos los meses ]
¿De dónde?
[ De acá, si hay ]
[ De San Juan ]
[ Me da igual ]
[ Publicarlo ]
Se ve el nombre de tu comercio. Dura 30 días.

(al publicarlo)
[ Mi comercio ] → Mi comercio
Comprarle a otro del lugar
Para comercios y organizaciones que compran por cantidad.
[ Quién vende ]
[ Lo que necesito ]
✓ Publicado por 30 días.
{qué}, {cuánto}. {cada cuánto}.
Quien lo tenga te pasa su precio. Vos elegís y no tenés que explicar.
[ Ver los precios que me pasaron ] → Precios que me pasaron
[ Pedir otra cosa ]
[ Volver a mi comercio ] → Mi comercio
Lo que ya está andando
[ Precios que me pasaron · 2 pedidos míos ] → Precios que me pasaron
[ Precios que me piden · Si vendés por cantidad ] → Precios que me piden
Cómo se cierra
El precio | lo pone quien vende
Se paga | entre ustedes
El teléfono | se ve al aceptar
La plataforma no cobra comisión.
```

### Precios que me piden

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-pidenprecio)

**Para qué:** pasarle un precio a otro comercio que compra por cantidad.

**Cómo se comporta:**

- Junta lo que le pidieron directo y lo que otros publicaron que buscan.
- El precio dice por qué unidad es, cómo se entrega y hasta cuándo vale.
- Si lo eligen, el otro comercio ve su teléfono.

**Aceptación:**

- Nadie ve los precios que pasaron otros.
- Un precio vencido no se puede elegir.
- La plataforma no sugiere precios ni cobra comisión.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Me piden precio
Otros comercios que compran por cantidad.
[ Me lo piden a mí ]
[ Lo que buscan ]
Falta contestar
Aceite de oliva
40 litros, todos los meses
Panadería de ejemplo · Centro
[ Pasar un precio ]
[ No puedo ]
Falta contestar
Dulce de membrillo
24 frascos, una vez
Almacén de ejemplo · Trinidad
[ Pasar un precio ]
[ No puedo ]
Cómo se cierra
- El precio lo ponés vos. Nadie ve los que pasaron otros.
- Si te eligen, ven tu teléfono y te llaman.
- Se paga entre ustedes. No hay comisión.

(si falta algo o hay un error, uno por vez)
Poné el precio con números. Ej.: 7600.

(al tocar «Pasar un precio»)
[ Mi comercio ] → Mi comercio
Pasar un precio
Dulce de membrillo · Almacén de ejemplo · Trinidad
Precio
(campo)
Solo el número. Ej.: 7600.
¿Precio de qué?
[ Por kilo ]
[ Por litro ]
[ Por unidad ]
[ Por todo ]
¿Cómo se entrega?
[ Lo llevo yo ]
[ Lo pasan a buscar ]
Vale hasta
(campo: fecha)
Algo más (opcional)
Sin teléfonos ni direcciones.
(campo)
[ Pasar el precio ]
[ Volver ]

(al tocar «Lo que buscan»)
Tomate para salsa
80 kilos, en enero
Restaurante de ejemplo · Centro
[ No lo tengo ]

(si no hay ninguno)
No hay nada para contestar.

(si lo eligieron)
[ Mi comercio ] → Mi comercio
Te eligieron
Aceite de oliva · Panadería de ejemplo
Pidió | 40 litros, todos los meses
Tu precio | $ 7.600 por litro
Entrega | lo llevás vos
Ya ve tu teléfono y te va a llamar para arreglar el día.
[ Ya lo entregué ]

(al tocar «Ya lo entregué»)
[ Mi comercio ] → Mi comercio
✓ Listo. La primera entrega quedó anotada.
El otro comercio va a contar si llegó lo que pidió, a ese precio y ese día.
[ Volver a los pedidos ]
```

### Precios que me pasaron

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mepasaron)

**Para qué:** elegir entre los precios que llegaron.

**Cómo se comporta:**

- Van en el orden en que llegaron. La pantalla no marca cuál es más barato.
- Al elegir uno se ve su teléfono. A los demás se les avisa que se eligió otro, sin decir cuál.
- Si ninguno sirve, se puede esperar o sacar el pedido.

**Aceptación:**

- No se puede ordenar por precio.
- Se elige uno solo por pedido.
- Cada precio dice de dónde es lo que se vende, o que no se sabe.

**Textos, en orden:**

```text
[ Comprarle a otro del lugar ] → Comprarle a otro del lugar
Harina integral
50 kilos, todas las semanas · Panadería de ejemplo
Te pasaron 2 precios
Molino de ejemplo · Pocito
$ 900 por kilo
Lo lleva · vale hasta el 8 ene
Hecho en San Juan
[ Elegir este ]
Cooperativa de ejemplo · Concepción
$ 1.050 por kilo
Lo pasás a buscar · vale hasta el 30 dic
No dice dónde se hace
[ Elegir este ]
En el orden en que llegaron. No marcamos cuál es más barato: mirá también el origen y la entrega.
[ No me sirve ninguno ]

(al tocar «Elegir este»)
[ Comprarle a otro del lugar ] → Comprarle a otro del lugar
Harina integral
50 kilos, todas las semanas · Panadería de ejemplo
Elegiste uno
Elegiste
Te vende | Cooperativa de ejemplo · Concepción
Precio | $ 1.050 por kilo
Teléfono | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque elegiste su precio. Arreglen el día y la forma de pago.
[ Ya lo recibí ]
[ No lo compro ]

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(al tocar «Ya lo recibí»)
[ Comprarle a otro del lugar ] → Comprarle a otro del lugar
Harina integral
50 kilos, todas las semanas · Panadería de ejemplo
Terminado
✓ Anotado.
A los demás les avisamos que elegiste otro, sin decir cuál.
[ Contar cómo salió ] → Cómo salió
[ Pedir otra cosa ] → Comprarle a otro del lugar

(al tocar «No lo compro»)
¿Lo dejás sin efecto? Le avisamos.
[ Sí, dejarlo ]
[ Volver ]

(al tocar «No me sirve ninguno»)
[ Comprarle a otro del lugar ] → Comprarle a otro del lugar
Harina integral
50 kilos, todas las semanas · Panadería de ejemplo
Te pasaron 2 precios
¿Qué hacemos?
Tu pedido sigue publicado hasta el 13 ene. Puede llegar otro precio.
[ Seguir esperando ]
[ Sacar el pedido ]

(al tocar «Sacar el pedido»)
[ Comprarle a otro del lugar ] → Comprarle a otro del lugar
Harina integral
50 kilos, todas las semanas · Panadería de ejemplo
Retirado
✓ El pedido ya no se ve.
[ Volver ] → Comprarle a otro del lugar
```

### Mis propuestas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mispropuestas)

**Para qué:** seguir lo que uno les ofreció a escuelas, hospitales y municipios.

**Cómo se comporta:**

- Una propuesta está enviada, elegida, entregada, retirada, no elegida o sin respuesta.
- Siempre se ve el motivo de la institución.
- Si el plazo venció y no contestaron, lo dice.

**Aceptación:**

- Se puede retirar mientras el plazo esté abierto.
- No se ve cuánto ofrecieron los demás.
- Lo da por cumplido la institución. Quien entrega solo avisa que entregó.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Mis propuestas
A pedidos de escuelas, hospitales y municipios.
[ En marcha ]
[ Terminadas ]
Enviada
Pan para la merienda
Escuela de ejemplo · Centro
La mandaste el 14 dic. Reciben hasta el 18.
[ Retirar ]
Te eligieron
Arreglo de 40 sillas
Biblioteca de ejemplo · Trinidad
Motivo: queda cerca y lo hace en enero.
La institución ya ve tu teléfono y te va a llamar.
[ Ya entregué todo ]
Cuando te eligen
- La institución te llama. Pedí la orden de compra por escrito.
- La plataforma no firma ni cobra.
- Cuando lo marcan como cumplido, tu teléfono deja de verse.
[ Ver los pedidos abiertos ] → Pedidos de instituciones

(al tocar «Terminadas»)
Eligieron otra
Verdura para el comedor
Hospital de ejemplo · Centro
Motivo: otra propuesta podía empezar antes.
No contestó
Guardapolvos
El plazo venció hace 9 días.
Queda a la vista de todos hasta que conteste.

(en una lista vacía)
No hay nada acá.

(en «Terminadas», después de retirar una y entregar otra)
Retirada
Pan para la merienda
Escuela de ejemplo · Centro
La mandaste el 14 dic. Reciben hasta el 18.
Entregado
Arreglo de 40 sillas
Biblioteca de ejemplo · Trinidad
Motivo: queda cerca y lo hace en enero.
Falta que la institución lo marque como cumplido.
Eligieron otra
Verdura para el comedor
Hospital de ejemplo · Centro
Motivo: otra propuesta podía empezar antes.
No contestó
Guardapolvos
Escuela de ejemplo · Centro
El plazo venció hace 9 días.
Queda a la vista de todos hasta que conteste.
```

### Quiénes se anotaron

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-inscriptos)

**Para qué:** contestar a quienes piden lugar en una clase y manejar la espera.

**Cómo se comporta:**

- Quien da la clase ve un número de lugar y si es para una persona adulta o para un chico o una chica.
- Si se libera un lugar, se lo ofrece a quien está primero en la espera. Tiene un día para contestar.
- Un aviso le llega a quienes tienen lugar, y a nadie más.
- Al cerrarla, a cada persona se le pregunta cómo salió.

**Aceptación:**

- No se puede aceptar a más gente que lugares.
- No se ven nombres, alias ni teléfonos.
- Al cerrar la clase, el teléfono de quien la da deja de verse.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Quiénes se anotaron
Clase de guitarra · martes, de 18 a 19
Lugares | 10
Ocupados | 8
Empieza | martes 5 ene
[ Por contestar ]
[ Con lugar ]
[ En espera ]
[ Que no ]
Falta contestar
Lugar 14
Para una persona adulta
Pidió lugar el 14 dic
[ Aceptar ]
[ No puedo ]
Falta contestar
Lugar 13
Para un chico o una chica
Pidió lugar el 13 dic
[ Aceptar ]
[ No puedo ]
Cómo funciona la espera
Si se libera un lugar, se lo ofrecés a quien está primero. Tiene un día para contestar. Después pasa a quien sigue.
Avisar un cambio
[ Se suspende un día ]
[ Cambia el horario ]
[ Otra cosa ]
Contalo
Mínimo 10 letras. Lo leen quienes tienen lugar.
(campo)
[ Avisar ]
Cuando termina
Al cerrarla, a cada persona le preguntamos cómo salió. Tu teléfono deja de mostrarse.
[ Cerrar la clase ]
No ves nombres: cada persona se presenta con su número de lugar.

(si falta algo o hay un error, uno por vez)
Contalo con al menos 10 letras.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al tocar «Avisar»)
✓ Avisado a quienes tienen lugar.
[ Avisar otra cosa ]

(al tocar «Con lugar»)
Tiene lugar
Lugar 11
Ya ve tu teléfono.
Tiene lugar
Lugar 10
Para una persona adulta
Ya ve tu teléfono.

(al tocar «En espera»)
En espera
Lugar 12
Primera en la espera
[ Ofrecerle un lugar ]

(al tocar «Ofrecerle un lugar»)
Le ofreciste el lugar
Tiene un día para contestar.

(en una lista vacía)
No hay nada acá.

(al tocar «Aceptar»)
Ocupados | 9

(al tocar «No puedo»)
¿Por qué?
[ No quedan lugares ]
[ No es para esa edad ]
[ Se suspende ]
[ Otro motivo ]
[ Volver ]

(al tocar «Cerrar la clase»)
¿La cerramos? No se pueden anotar más personas.
[ Sí, cerrarla ]
[ Volver ]

(al confirmar)
✓ La clase quedó cerrada.
[ Ver cómo me fue ] → Cómo me fue
```

### Lo que alquilo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-misalquileres)

**Para qué:** contestar pedidos de alquiler y anotar cómo volvió cada cosa.

**Cómo se comporta:**

- Al aceptar, el día se ocupa solo. Los demás ven «ocupado», sin el motivo.
- Lo prestado pasa por entregado y devuelto. Si volvió con un problema, queda anotado.
- La garantía se arregla entre las partes, por escrito.

**Aceptación:**

- Dos pedidos aceptados no se pisan.
- La plataforma no recibe ni guarda la garantía.
- No se ve quién pidió: se presenta con el número de pedido.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Mis alquileres
Centro vecinal de ejemplo · Concepción
[ Por contestar ]
[ En marcha ]
[ Terminados ]
Falta contestar
Salón para reuniones
Pedido 27 · sábado 26 dic, de 16 a 19
Suma $ 9.000
[ Aceptar ]
[ No puedo ]
Días ocupados
Salón | sáb 26 dic, de 16 a 19
Hormigonera | 18 dic
Al aceptar, el día se ocupa solo. Los vecinos ven «ocupado», sin el motivo.
Cerrar otro día
(campo: fecha)
[ Cerrar ese día ]
La garantía
Si pedís una, se arregla entre ustedes y va por escrito. La plataforma no la recibe ni la guarda.
[ Si no se ponen de acuerdo ] → Cómo funciona el mercado
[ Sumar algo para alquilar ] → Qué querés ofrecer

(si falta algo o hay un error, uno por vez)
Elegí el día.

(en una lista vacía)
No hay nada acá.

(al tocar «En marcha»)
Aceptado
Hormigonera
Pedido 25 · viernes 18 dic, 1 día
Ya ve tu teléfono. Te va a llamar para arreglar la entrega.
[ Ya lo entregué ]
Lo tiene
Hormigonera
Pedido 21 · lunes 14 dic, 2 días
Suma $ 18.000
Anotaste la entrega. Falta que vuelva.
[ Volvió bien ]
[ Volvió con un problema ]

(al tocar «Terminados»)
Terminado
Pedido 19 · sábado 5 dic, de 10 a 13
Volvió bien.

(al tocar «No puedo»)
¿Por qué?
[ Ya está ocupado ]
[ Ese día no abrimos ]
[ Está en arreglo ]
[ Otro motivo ]
[ Volver ]
```

### Mi cuenta para cobrar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cuentacobro)

**Para qué:** cargar la cuenta donde le pagan y cambiarla sin riesgo.

**Cómo se comporta:**

- La plata va directo a esa cuenta. La plataforma no la recibe ni cobra comisión.
- Se carga un alias o un CBU. El QR y el enlace de pago son opcionales.
- Se comprueba que la cuenta esté a nombre de quien es titular. Mientras tanto se cobra en efectivo.
- Cambiarla pide el código de la aplicación, o uno de repuesto, y avisa al teléfono que ya estaba.
- La cuenta nueva se muestra a las 24 horas. En ese tiempo no se ve ninguna y se puede frenar el cambio.
- Se puede dejar de mostrar cuando se quiera. Las ofertas siguen publicadas.

**Aceptación:**

- La cuenta se ve solo dentro de un pedido aceptado. En la ficha dice «Cobra por acá», sin el alias.
- Una cuenta a nombre de otra persona no se muestra nunca.
- Se aceptan solo enlaces de una lista de medios de cobro conocidos.
- Las 24 horas las cuenta el servidor y no se pueden saltear desde el teléfono.
- El alias y el CBU van en un campo propio, fuera de los sellos, del historial y de los datos abiertos.
- Sin el segundo paso activado no se carga ni se cambia la cuenta.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Mi cuenta para cobrar
Panadería de ejemplo
✓ Comprobada el 12 dic
Cómo la ve quien compra
Alias | panaderia.ejemplo
A nombre de | [titular del comercio]
QR | cargado
Enlace de pago | sin cargar
Se ve solo en un pedido que aceptaste. En tu ficha dice «Cobra por acá», sin el alias.
Enlace de pago
[ Agregar un enlace ]
[ Cambiar la cuenta ]
[ Dejar de cobrar por acá ]

(si falta algo o hay un error, uno por vez)
Pegá el enlace completo, empieza con https.
El código tiene 6 números.
Revisá el alias: de 6 a 20 letras, números, puntos o guiones. El CBU tiene 22 números.
No conocemos ese medio de cobro. Probá con el alias.
La cuenta tiene que ser de quien es titular. Marcá la casilla si es así.

(al tocar «Agregar un enlace»)
Pegá el enlace
(campo)
Tiene que ser de un medio de cobro conocido.
[ Guardar ]
[ Volver ]

(al tocar «Cambiar la cuenta»)
[ Mi comercio ] → Mi comercio
Mi cuenta para cobrar
Panadería de ejemplo
Primero, comprobemos que sos vos
Abrí tu aplicación de códigos y poné el que ves ahora.
Código
(campo)
Son 6 números. No se lo digas a nadie: nunca te lo vamos a pedir.
[ Seguir ]
[ Usar un código de repuesto ] → Entrar con código
[ Todavía no lo activé ] → Activar el segundo paso
[ Volver ]
¿No tenés la aplicación ni los códigos de repuesto? Entonces hay que comprobar otra vez quién es titular.
[ Comprobarlo de nuevo ] → Es mi comercio

(al tocar «Dejar de cobrar por acá»)
¿Dejamos de mostrar tu cuenta? Los pedidos en marcha se pagan en efectivo.
[ Sí, dejar de mostrarla ]
[ Volver ]

(al confirmar)
[ Mi comercio ] → Mi comercio
Mi cuenta para cobrar
Panadería de ejemplo
No estás cobrando por acá
Tus ofertas siguen publicadas. Los pedidos se pagan en efectivo.
[ Cargar una cuenta ]
[ Ir a Mi comercio ] → Mi comercio

(sin una cuenta cargada)
[ Mi comercio ] → Mi comercio
Mi cuenta para cobrar
Panadería de ejemplo
Quien te compra te paga directo a esta cuenta. La plataforma no recibe la plata y no cobra comisión.
Alias o CBU
(campo)
De un banco o de una billetera.
QR (opcional)
[ Subir el QR ]
[ ] La cuenta está a nombre de quien es titular del comercio.
[ Comprobar la cuenta ]
[ Ahora no ] → Mi comercio
Si está a nombre de otra persona, no la podemos mostrar.

(al subir el QR)
✓ QR cargado.
Guardamos lo que dice adentro, no la foto. Se comprueba junto con la cuenta, a nombre de quién sale, y se ve recién a las 24 horas.

(si no se puede leer el QR)
No pudimos leer ese QR. Sacale una foto de cerca, sin brillo.
[ Probar con otra foto ]

(mientras se comprueba)
[ Mi comercio ] → Mi comercio
Mi cuenta para cobrar
Panadería de ejemplo
La estamos comprobando
Cómo va
- ✓ Cargaste la cuenta · Listo · hoy
- ● Comprobamos a nombre de quién está · Ahora · tiene que coincidir con el titular, y el QR también
- ○ Se muestra en tus pedidos · Falta
Mientras tanto podés cobrar en efectivo.
[ Dejar todo como estaba ]

(con un cambio de cuenta, durante 24 horas)
[ Mi comercio ] → Mi comercio
Mi cuenta para cobrar
Panadería de ejemplo
Cambio en espera
La cuenta nueva se muestra mañana a las 10
Avisamos al teléfono que ya tenías. Si no fuiste vos, todavía estás a tiempo.
Cuenta nueva | panaderia.nueva
QR | el de la cuenta nueva
Se muestra desde | 15 dic, a las 10
Hasta entonces no se ve ninguna de las dos, y los pedidos se pagan en efectivo.
[ No fui yo: frenar el cambio ]
[ Me arrepentí, dejar la de antes ]

(al tocar «No fui yo: frenar el cambio»)
[ Mi comercio ] → Mi comercio
Mi cuenta para cobrar
Panadería de ejemplo
Frenamos el cambio
Tu cuenta de antes sigue siendo la que vale. La nueva no se mostró a nadie.
Cambiá tu contraseña ahora: alguien pudo entrar a tu cuenta.
[ Cambiar la contraseña ] → Elegir una contraseña nueva
[ Volver a mi cuenta para cobrar ]

(si la cuenta no es de quien es titular)
[ Mi comercio ] → Mi comercio
Mi cuenta para cobrar
Panadería de ejemplo
No la pudimos comprobar
Por qué
La cuenta está a nombre de otra persona.
Tiene que ser de quien es titular del comercio. Si cambió el titular, primero hay que comprobarlo.
[ Cargar otra cuenta ]
[ Pedir otra revisión ] → Pedir otra revisión

(al guardar el enlace)
✓ Guardado. Lo mostramos junto al alias.
```

### Una promoción

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-promocion)

**Para qué:** poner una promoción con fecha de fin y apagarla.

**Cómo se comporta:**

- Hay dos formas: un precio más bajo, o llevar más y pagar menos.
- El precio tachado sale solo: es el precio más bajo de los últimos 7 días a la vista sin promoción, mirando hasta 30 días atrás (especificación del 5.8). Con menos de 7 días se avisa «Podés poner un precio más bajo desde el {fecha}».
- La fecha de fin es obligatoria. Ese día se apaga sola y el precio vuelve al de antes.
- El límite es un texto del comercio, no un inventario.
- Dice que la pone el comercio, con su nombre.
- Apagarla antes pide confirmación. Quien ya encargó mantiene el precio.
- Se publica con la frase que manda la resolución 446/2025 y el enlace a «Datos de quien vende».

**Aceptación:**

- Sin fecha de fin no se publica.
- El precio de la promoción es más bajo que el de hoy. Si no, no se publica.
- No se puede escribir el precio anterior a mano.
- Un sorteo atado a una compra no se publica.
- Solo puede ponerla el titular comprobado, y lo comprueba el servidor.
- Una promoción no cambia el lugar del comercio en ninguna lista. Solo aparece en el filtro de promociones.

**Textos, en orden:**

```text
[ Mis ofertas ] → Mi comercio, ofertas
Promociones
La ponés vos, con tu nombre y con fecha de fin.
En marcha
Pan casero | $ 2.800
Antes $ 3.100 · del 13 al 20 dic · hasta 20 kilos por día
Se apaga sola el 20 dic. El precio vuelve a $ 3.100.
[ Apagarla ahora ]
[ Poner otra promoción ]

(si falta algo o hay un error, uno por vez)
Poné el precio con la promoción.
Tiene que ser más bajo que el precio de hoy.
Poné hasta cuándo dura. Sin fecha de fin no se publica.
Contá cuántas llevan y cuántas pagan.
No se puede atar un sorteo a una compra.

(al tocar «Poner otra promoción»)
[ Mis ofertas ] → Mi comercio, ofertas
Promociones
La ponés vos, con tu nombre y con fecha de fin.
¿De qué oferta?
(lista: Facturas surtidas / Semitas / Pan casero)
¿Qué promoción es?
[ Un precio más bajo ]
[ Llevás más y pagás menos ]
Precio de hoy | $ 3.200 la docena
Precio con la promoción
(campo)
El tachado sale solo: es el precio más bajo que tuvo la oferta en sus últimos 7 días a la vista sin promoción, mirando hasta 30 días atrás. No se escribe a mano. El precio con la promoción tiene que ser más bajo que ese y que el de hoy.
Si la oferta tiene menos de 7 días a la vista, dice: «Podés poner un precio más bajo desde el {fecha}».
Mientras tanto podés poner «Llevás más y pagás menos», que no tiene tachado.
Desde
(campo: fecha)
Hasta
(campo: fecha)
Hace falta. Ese día se apaga sola.
¿Hay un límite? (opcional)
(campo)
Ej.: hasta 20 docenas por día.
Así se va a ver
Facturas surtidas
Falta el precio
Falta la fecha de fin · la pone Panadería de ejemplo
[ Publicar la promoción ]
[ Volver ]
Se publica con la frase que pide la ley y un enlace: «PARA MÁS INFORMACIÓN O LIMITACIONES APLICABLES CONSULTE EN [enlace a tu ficha]».
[ Qué datos tuyos se ven ] → Datos de quien vende
No se puede atar un sorteo a una compra.

(al tocar «Apagarla ahora»)
¿La apagamos? Quien ya encargó mantiene el precio.
[ Sí, apagarla ]
[ Volver ]

(al confirmar)
[ Mis ofertas ] → Mi comercio, ofertas
Promociones
La ponés vos, con tu nombre y con fecha de fin.
No hay promociones en marcha
El precio de pan casero volvió a $ 3.100.
[ Poner una promoción ]

(si el titular no está comprobado)
[ Mis ofertas ] → Mi comercio, ofertas
Promociones
La ponés vos, con tu nombre y con fecha de fin.
Todavía no podés poner promociones
Primero comprobamos quién es titular del comercio. Así, quien compra sabe de quién es la promoción.
[ Comprobar que soy titular ] → Es mi comercio

(«Así se va a ver», a medida que completa)
{precio} la docena
Antes $ 3.200
Hasta el {fecha} · {límite} · la pone Panadería de ejemplo

(al publicarla)
[ Mis ofertas ] → Mi comercio, ofertas
Promociones
La ponés vos, con tu nombre y con fecha de fin.
✓ La promoción ya se ve.
Hasta el 20 dic · hasta 20 docenas por día · la pone Panadería de ejemplo
[ Ver mis promociones ]
[ Ver mi ficha ] → La vidriera de un comercio

(al elegir «Llevás más y pagás menos»)
¿Cuántas llevan y cuántas pagan?
Ej.: llevás 3 y pagás 2.
Llevás 3 y pagás 2
```

### Dónde entrego

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-zonas)

**Para qué:** decir adónde lleva sus pedidos y cuánto cobra en cada lugar.

**Cómo se comporta:**

- Va de lo más cercano a lo más lejano: el distrito, el resto del departamento, otros departamentos y el resto de la provincia.
- En cada lugar se elige «No llego», «Gratis» o «Con costo».
- Abajo se ve cómo lo va a leer quien compra.
- Entrega el comercio, no la plataforma.
- Los pedidos ya aceptados mantienen el precio que tenían.

**Aceptación:**

- El costo aparece en el producto, la ficha y la lista antes de pedir.
- Con «Con costo» y sin precio no se puede guardar.
- No llegar a un lugar no esconde al comercio en ese lugar.
- Solo puede cambiarlo el titular comprobado.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Dónde entrego
Elegí los lugares y cuánto cobrás en cada uno. Quien compra lo ve antes de pedir.
¿Llevás lo que vendés?
[ Sí, llevo ]
[ No, pasan a buscarlo ]
Centro | tu distrito
[ No llego ]
[ Gratis ]
[ Con costo ]
¿Cuánto cobrás?
(campo)
El resto de Capital | tu departamento
[ No llego ]
[ Gratis ]
[ Con costo ]
¿Cuánto cobrás?
(campo)
Rivadavia | departamento
[ No llego ]
[ Gratis ]
[ Con costo ]
¿Cuánto cobrás?
(campo)
El resto de San Juan | los demás departamentos
[ No llego ]
[ Gratis ]
[ Con costo ]
Sumar otro lugar
[ + Rawson ]
[ + Santa Lucía ]
[ + Chimbas ]
[ + Pocito ]
Así lo ve quien compra
Centro: te lo lleva por $ 800
El resto de Capital: te lo lleva por $ 1.500
Rivadavia: te lo lleva por $ 2.200
El resto de San Juan: no llega
[ Guardar ]
[ Ahora no ] → Mi comercio
La entrega la hacés vos, no la plataforma. Los pedidos que ya aceptaste mantienen el precio que tenían.

(si falta algo o hay un error, uno por vez)
Poné cuánto cobrás en Rawson, o elegí «Gratis».

(al guardar)
[ Mi comercio ] → Mi comercio
Dónde entrego
Elegí los lugares y cuánto cobrás en cada uno. Quien compra lo ve antes de pedir.
✓ Listo. Ya se ve en tus ofertas.
Centro: te lo lleva por $ 800
El resto de Capital: te lo lleva por $ 1.500
Rivadavia: te lo lleva por $ 2.200
El resto de San Juan: no llega
[ Cambiar algo ]
[ Ver mi ficha ] → La vidriera de un comercio

(al tocar «No, pasan a buscarlo»)
[ Mi comercio ] → Mi comercio
Dónde entrego
Elegí los lugares y cuánto cobrás en cada uno. Quien compra lo ve antes de pedir.
¿Llevás lo que vendés?
[ Sí, llevo ]
[ No, pasan a buscarlo ]
En tus ofertas va a decir «No lleva: pasás a buscarlo».
Igual te encuentran desde cualquier lugar.
[ Guardar ]
[ Ahora no ] → Mi comercio
La entrega la hacés vos, no la plataforma. Los pedidos que ya aceptaste mantienen el precio que tenían.

(al tocar «No llego», en un lugar)
Centro: no llega

(al tocar «Gratis», en un lugar)
Centro: te lo lleva gratis

(al tocar «Con costo», hasta poner el precio)
¿Cuánto cobrás?
(campo)
El resto de San Juan: falta el precio

(al sumar un lugar, por ejemplo Rawson)
Rawson | departamento
¿Cuánto cobrás?
(campo)
[ No llego ]
[ Gratis ]
[ Con costo ]
Rawson: falta el precio

(al guardar, si pasan a buscarlo)
✓ Listo. Ya se ve en tus ofertas.
No lleva: pasás a buscarlo
[ Cambiar algo ]
[ Ver mi ficha ] → La vidriera de un comercio
```

### Cerrar o pasar el comercio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cerrar)

**Para qué:** cerrar el comercio por unos días o del todo, o pasarlo a otra persona.

**Cómo se comporta:**

- Hay tres caminos: unos días, a otra persona o del todo. El primero lleva a los horarios.
- Del todo no se puede con pedidos, problemas o devoluciones sin terminar. Cada uno lleva a donde se resuelve, y mientras tanto se pueden dejar de recibir pedidos.
- Antes de cerrar ofrece bajar las ventas, las cajas y el stock en una planilla, y dice qué se borra y cuándo.
- Para pasarlo se crea un código. **Regla ratificada por la DH (24-dic-2026):** vale 7 días y para una sola persona, que entra con su cuenta.

**Aceptación:**

- Cerrar y pasar piden el código de la aplicación.
- A quien lo recibe se le comprueba de nuevo que es titular. Hasta entonces no recibe pedidos.
- La cuenta para cobrar y el equipo de antes se borran. «Salió como decía» empieza de cero y el historial dice desde cuándo.
- La planilla no lleva nombres ni direcciones. Se puede bajar durante 90 días.
- El CUIT, el domicilio y los pedidos quedan 3 años, fuera de la vista.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Cerrar o pasar el comercio
Panadería de ejemplo
¿Qué querés hacer?
[ Cerrar unos días · Vacaciones o arreglos. No se borra nada ]
[ Pasarlo a otra persona · Cambia quién es titular ]
[ Cerrarlo del todo · Deja de verse ]
[ Seguir ]
[ Volver ] → Mi comercio

(si falta algo o hay un error, uno por vez)
Elegí qué querés hacer.
Marcá la casilla para poder cerrarlo.

(si quedan cosas pendientes)
[ Mi comercio ] → Mi comercio
Falta terminar algo
Panadería de ejemplo
Todavía no se puede. Quedan cosas pendientes.
[ 3 pedidos en marcha · Entregalos o cancelalos ] → Mi comercio, encargos
[ 1 problema sin contestar · Hasta el 22 dic ] → Contestar un problema
[ 1 devolución de plata · $ 7.300, hasta el 23 dic ] → La vuelta de una compra
Mientras tanto
Podés dejar de recibir pedidos nuevos hoy mismo.
[ Dejar de recibir pedidos ]
[ Volver ]

(al tocar «Dejar de recibir pedidos»)
✓ Ya no entran pedidos nuevos.

(al cerrarlo del todo, sin pendientes)
[ Mi comercio ] → Mi comercio
Cerrar el comercio
Panadería de ejemplo
Llevate tus números
Ventas, cajas y movimientos del stock, en una planilla.
[ Descargar la planilla ]
Van sin nombres ni direcciones de quienes compraron.
Qué se borra y cuándo
Cuenta para cobrar, WhatsApp y equipo | hoy
Ofertas y promociones | dejan de verse hoy
Ventas, cajas y stock | el 14 mar
CUIT, domicilio y pedidos | a los 3 años
Eso último queda guardado y fuera de la vista, por si alguien reclama.
[ ] Entiendo que no se puede deshacer
[ Cerrar el comercio ]
[ Volver ]
Te vamos a pedir el código de tu aplicación.

(al cerrarlo)
[ Mi comercio ] → Mi comercio
Listo
Panadería de ejemplo
✓ El comercio quedó cerrado.
Podés bajar tus números hasta el 14 mar.
[ Descargar la planilla ]
[ Ir a Mi cuenta ] → Mi cuenta

(al descargar la planilla)
[ ✓ Planilla descargada ]

(al pasarlo a otra persona)
[ Mi comercio ] → Mi comercio
Pasarlo a otra persona
Panadería de ejemplo
Qué pasa cuando cambia el titular
- Comprobamos quién es, igual que a vos.
- Hasta entonces la ficha se ve, sin recibir pedidos.
- Tu cuenta para cobrar y tu equipo se borran.
- «Salió como decía» empieza de cero.
- El historial dice desde qué día cambió.
[ Crear el código para el nuevo titular ]
[ Volver ]
Antes se terminan los pedidos en marcha.

(al crear el código)
Pasale este código
PC-3N8W
Vale 7 días y para una sola persona. Entra con su propia cuenta.
[ Anularlo ]
```

## 3. Qué falta antes de programarlas

- Guardar el teléfono del comercio y mostrarlo con el pedido aceptado, o siempre si el comercio lo elige: ver `FICHAS_PANTALLAS_MERCADO.md` §1 y §3.
- Que el servidor distinga quién carga una oferta. Hoy alcanza con tener una cuenta. La del titular comprobado tiene que salir en el momento y la de otra persona, esperar.
- El control automático: qué no se puede vender y desde cuánto un precio es fuera de lo común.
- La cuenta para cobrar: guardarla aparte, comprobar a nombre de quién está, el código, la espera de 24 horas y el freno. Falta decidir con qué medio se comprueba el nombre.
- La lista de medios de cobro conocidos.
- Quién comprueba titulares en cada lugar (ADR-095 §8).
- D-AR-12: hoy el servidor acepta comercios solo en Capital, Caucete e Iglesia. El dibujo sirve para los 19 departamentos.
- **Un cambio respecto de hoy.** El servidor deja leer los mensajes apenas alguien reclama un comercio, antes de comprobarlo. Así lo ratificó la DH el 7-nov-2026 (#427). Esta ficha pide esperar a que se confirme, para que nadie lea mensajes ajenos con un reclamo falso.
- Las rutas del servidor para contestar encargos y presupuestos, para la lista de comercios de una persona, para el toldo, la frase y los productos elegidos, y para decir cómo está hoy cada oferta.
- Las rutas del servidor para la agenda de turnos, para contestar un problema, para las cifras propias y para la compra por cantidad entre comercios. Hoy no existen.
- Las rutas del servidor para la lista de inscriptos y su espera, para las devoluciones de un alquiler y para pasar y elegir precios entre comercios. Hoy no existen.
- Que quien se ofreció para un pedido de una institución pueda leer sus propias propuestas y retirarlas. Hoy el servidor las recibe (`/api/mercado/anclas`) y no se las devuelve.
- Comprobar, con fuente y fecha, qué pide cada oficina, cuánto sale y dónde queda. Hasta entonces «Ponerme en regla» nombra el trámite y la oficina, sin costos, plazos ni direcciones.
- Cerrar y pasar un comercio: comprobar que no queda nada pendiente, crear el código, armar la planilla y borrar cada cosa en su plazo. Hoy no existe.
- Que la revisión de una oferta conozca la lista de lo que no se vende (D-MA-31).
- Definir quién comprueba una matrícula y el «Sin TACC».
- Que el servidor guarde el CUIT completo para mostrarlo antes de confirmar la compra (D-MA-8 y D-MA-15, DH 23-dic-2026) y siga sin guardar el número de expediente.
- Guardar fotos y sacarles la ubicación (D-MA-7). Hasta entonces no aparece el botón de la foto.
