# Fichas de las pantallas de Mi comercio

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 21 pantallas. Es lo que ve quien tiene un comercio o un oficio. Lo que ve quien compra está en `FICHAS_PANTALLAS_MERCADO.md`, y sus reglas valen también acá. Parten de `ESPECIFICACION_PANTALLAS_PREGUNTAR_COMERCIO.md` §B, que conserva las decisiones de origen. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- Cualquiera puede sumar un comercio. Sumarlo no lo hace titular.
- Ser titular se comprueba. Hasta que se confirma no se leen mensajes ni encargos.
- Lo que escribe el comercio pasa por revisión antes de verse, salvo decir si hoy hay o no hay.
- Un cambio en la ficha queda en el historial, con su motivo. El historial no se borra.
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
Todavía no lo ve nadie más. Si no se publica, vas a poder leer el motivo.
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

- Se comprueba con el expediente o con el CUIT. Se guarda solo una huella del número.
- La casilla no viene marcada.
- Si dos personas reclaman el mismo comercio, lo decide la moderación.

**Aceptación:**

- El número no queda guardado en ningún lado, ni en los registros del servidor.
- La respuesta, con su motivo, llega a «Mi comercio».

**Textos, en orden:**

```text
[ Panadería de ejemplo ] → La vidriera de un comercio
Reclamar mi comercio
Panadería de ejemplo · Centro, Capital
Sirve para cargar ofertas, corregir la ficha y leer los mensajes de los vecinos.
¿Con qué lo comprobamos?
( ) Número de expediente de la habilitación
( ) CUIT del comercio
Número de expediente
(campo)
Guardamos solo una huella del número, para compararlo. No lo ve nadie ni aparece en la ficha.
[ ] Soy titular de este comercio y acepto que comprueben el número.
[ Enviar el reclamo ]
[ Cancelar ] → La vidriera de un comercio
Si alguien más ya lo reclamó, lo va a decidir la moderación.

(si falta algo o hay un error, uno por vez)
Elegí con qué lo comprobamos.
Escribí el número completo.
Marcá la casilla para poder enviarlo.

(al enviar)
[ Panadería de ejemplo ] → La vidriera de un comercio
Reclamo enviado
Panadería de ejemplo
- ✓ Reclamo enviado · Listo · 14 dic
- ● Revisión del número · Ahora · la hace la moderación
- ○ Titular confirmado · Falta
No hay un plazo fijo. Vas a ver la respuesta, con el motivo, en Mi comercio.
[ Ir a Mi comercio ] → Mi comercio

(al elegir «CUIT del comercio», en lugar de «Número de expediente»)
CUIT
```

### Mi comercio · resumen

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-micomercio)

**Para qué:** ver qué hay que atender hoy.

**Cómo se comporta:**

- Cada tarjeta dice cuántas cosas esperan y lleva a su pestaña.
- Con el reclamo en revisión solo se pueden preparar ofertas en el teléfono.
- Dejar el reclamo pide confirmación y no borra el comercio.
- Desde acá se llega a los problemas para contestar, a los turnos, a las propias cifras, a comprarle a otro, a la guía de papeles y al alojamiento.
- También a los precios que le piden, sus propuestas a instituciones, quiénes se anotaron y lo que alquila.

**Aceptación:**

- Sin titular confirmado no se leen mensajes ni encargos, ni pidiéndoselos directo al servidor.
- Las cantidades coinciden con las de cada pestaña.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular confirmado
Resumen (acá) | Encargos | Mensajes | Ofertas | Ficha
[ 2 encargos sin contestar · Uno es para mañana ] → Mi comercio, encargos
[ 1 problema para contestar · Hasta el 22 dic ] → Contestar un problema
[ 3 mensajes de vecinos · El último, el 12 dic ] → Mi comercio, mensajes
[ 7 ofertas · 4 visibles · 1 en revisión · 1 no aprobada · 1 borrador ] → Mi comercio, ofertas
[ Salió como decía: 11 de 12 · Lo que contestaron en 12 meses ] → La vidriera de un comercio
[ Mi vidriera · Elegí qué se ve y la frase de la semana ] → Armar mi vidriera
[ Ficha y habilitación · Habilitación comprobada al 2 dic ] → Mi comercio, ficha
[ Cómo me fue · 14 encargos en 30 días ] → Cómo me fue
[ Comprarle a otro del lugar · Por cantidad ] → Comprarle a otro del lugar
[ Precios que me piden · De otros comercios ] → Precios que me piden
[ Mis propuestas a instituciones · 1 elegida ] → Mis propuestas
[ Quiénes se anotaron · Si das clases ] → Quiénes se anotaron
[ Lo que alquilo · Reservas y devoluciones ] → Lo que alquilo
[ Ponerme en regla · Qué te pueden pedir, y quién ] → Ponerme en regla
[ Mi alojamiento · Si además hospedás gente ] → Mi alojamiento
Para revisar
[ Tarta de calabaza no se aprobó · Mirá el motivo y corregila ] → Mi comercio, ofertas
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
- ○ Titular confirmado · Falta
Mientras tanto podés
- Preparar ofertas y guardarlas en este teléfono.
- Ver cómo está tu ficha.
[ Preparar una oferta ] → Cargar una oferta
Todavía no podés
- Leer los mensajes de los vecinos.
- Mandar ofertas a revisión.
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
- Un oficio contesta con un precio o con «Tengo que verlo antes».
- Quien retira se presenta con el número de encargo.
- Al aceptar, quien encargó ve el teléfono del comercio. La pantalla se lo dice al comercio.
- Con el precio aceptado, un oficio marca cuándo empieza y cuándo termina.
- Si cambia el precio, manda el nuevo con el motivo. Hasta que lo acepten vale el primero.

**Aceptación:**

- La plataforma no le muestra al comercio el nombre, el alias ni el teléfono de quien encargó.
- No hay ningún campo para escribirle a quien encargó.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular confirmado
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
Qué ves y qué no
Ves qué piden y para cuándo. No ves el nombre ni el teléfono: quien encarga se presenta con el número de encargo. Cuando aceptás, esa persona ve el teléfono que cargaste en tu ficha, hasta que el encargo termina.

(si falta algo o hay un error, uno por vez)
Poné un precio, o que tenés que verlo antes.
Poné el precio nuevo y por qué cambió.

(al tocar «En marcha»)
Para hoy | 12 dic
3 × Pan casero
Encargo 112 · se lo llevás
Aceptado
Quien encargó ya ve tu teléfono. Te va a llamar para decirte adónde llevarlo.
[ Ya está listo ]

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
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular confirmado
Resumen | Encargos (acá) | Mensajes | Ofertas | Ficha
[ Un vecino tuvo un problema · Contestá hasta el 22 dic ] → Contestar un problema
[ Turnos y horarios · Para los comercios que atienden con turno ] → Turnos y horarios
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
Qué ves y qué no
Ves qué piden y para cuándo. No ves el nombre ni el teléfono: quien encarga se presenta con el número de encargo. Cuando aceptás, esa persona ve el teléfono que cargaste en tu ficha, hasta que el encargo termina.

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

**Aceptación:**

- Ningún mensaje dice quién lo escribió, y el servidor no manda ese dato.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular confirmado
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
```

### Mi comercio · ofertas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-misofertas)

**Para qué:** mantener al día lo que ven los vecinos.

**Cómo se comporta:**

- Agrupa las ofertas por estado: se ven, en revisión, no aprobadas y borradores.
- Decir cómo está hoy se guarda con un toque y no pasa por revisión.
- Retirar una oferta la saca de la vidriera. El historial queda.
- Los borradores están solo en este teléfono.
- «Nueva oferta» pregunta primero qué se quiere ofrecer.

**Aceptación:**

- Una oferta no aprobada muestra el motivo y se puede corregir y mandar otra vez.
- Una oferta confirmada hoy deja de decir «Sin confirmar» en la vidriera.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular confirmado
Resumen | Encargos | Mensajes | Ofertas (acá) | Ficha
[ Nueva oferta ] → Qué querés ofrecer
[ Armar mi vidriera ] → Armar mi vidriera
Lo que mandás pasa por revisión antes de que lo vean los vecinos.
Pan casero 1 kg | $ 2.800
Visible para los vecinos
¿Cómo está hoy?
[ Disponible ]
[ A pedido ]
[ Hoy no hay ]
Lo confirmaste hace 2 días. Tocá una opción si cambió.
[ Editar ] → Cargar una oferta
[ Retirar ]
También visibles
[ Budín de naranja · A consultar · A pedido ] → Cargar una oferta
[ Facturas surtidas · $ 3.200 la docena · Sin confirmar hace 15 días ] → Cargar una oferta
[ Semitas · $ 1.500 la docena · Disponible ] → Cargar una oferta
Pan sin sal | $ 3.000
En revisión
Todavía no la ven los vecinos.
[ Retirar ]
Tarta de calabaza | $ 4.500
No aprobada
Motivo: la descripción tenía un teléfono. Sacalo y mandala de nuevo.
[ Corregir y mandar de nuevo ] → Cargar una oferta
Pan dulce | $ 7.000
Borrador en este teléfono
No está enviada. Si cambiás de teléfono, no la vas a ver.
[ Seguir ] → Cargar una oferta
[ Borrar el borrador ]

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

- Lo opcional vacío se muestra como «Precio a consultar» o «Sin dato de disponibilidad».
- El precio se escribe sin signos y al lado se ve cómo queda. Un cero no es «Sin cargo».
- Al editar se elige o se escribe qué cambió, y queda en el historial.
- La vista previa se actualiza mientras se completa.
- A la foto se le saca la ubicación antes de subirla y hay que describirla. El botón aparece recién cuando haya dónde guardarlas.

**Aceptación:**

- El nombre va de 3 a 120 letras.
- Con «Por encargo» marcado aparece la anticipación.
- Una foto nunca se publica con su ubicación adentro.
- El borrador se recupera al volver a entrar.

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
[ ] Es sin cargo
¿Precio de qué?
(lista: por kilo / por docena / cada una / por litro / por hora / por clase / por trabajo)
¿Cómo se consigue?
[ ] En el local
[ ] Lo llevo
[ ] Por encargo
[ ] Con turno
[ ] En una compra entre varios
Qué es
Qué trae, de qué tamaño es. Sin teléfonos ni direcciones.
(campo)
Foto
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
[ Mandar a revisión ]
[ Guardar borrador en este teléfono ]
[ Cancelar ] → Mi comercio, ofertas

(si falta algo o hay un error, uno por vez)
El nombre necesita al menos 3 letras.
Marcá al menos una forma de conseguirlo.
Revisá el precio. Escribilo así: 1500 o 1.500,50
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Si es gratis, marcá «Es sin cargo».
Contá qué cambiaste, con al menos 10 letras.
Contá qué se ve en la foto.
La fecha «hasta» es anterior a la fecha «desde».

(si el precio no se entiende, al lado del campo)
Escribilo así: 1500 o 1.500,50

(al marcar «Es sin cargo»)
Se va a ver: Sin cargo

(al tocar «Editar una»)
Editar una oferta
Se va a ver: $ 2.800
¿Qué cambiaste?
[ Actualicé el precio ]
[ Terminó la temporada ]
[ Corregí un error ]
[ Otro ]
Contalo con tus palabras
(campo)
Mínimo 10 letras. Lo puede leer cualquiera.

(al marcar «Por encargo»)
¿Con cuánta anticipación?
(lista: En el día / Un día / Dos días / Una semana)

(al tocar «Agregar una foto»)
✓ Le sacamos la ubicación. Que no se vean personas, patentes ni la numeración de una casa.
Contá qué se ve
(campo)
Lo escucha quien usa lector de pantalla.
[ Sacar la foto ]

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
No está enviado.
[ Volver a mis ofertas ] → Mi comercio, ofertas

(al escribir un precio, al lado del campo)
Se va a ver: $ 1.500,50

(si escribe cero en el precio, al lado del campo)
¿Es gratis? Marcá «Es sin cargo».

(al mandarla)
[ Mis ofertas ] → Mi comercio, ofertas
✓ Listo. «{nombre}» quedó en revisión.
Todavía no la ven los vecinos. Si no se aprueba, vas a leer el motivo en tus ofertas.
[ Volver a mis ofertas ] → Mi comercio, ofertas

(«Así se va a ver», a medida que completa)
{nombre} · {precio} · {cómo está hoy}
```

### Armar mi vidriera

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mividriera)

**Para qué:** elegir qué se ve primero en la propia ficha.

**Cómo se comporta:**

- Entran hasta 3 productos, un color de toldo y una frase de 80 letras.
- La frase pasa por revisión y se saca sola a los 7 días.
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
{n} de 80 letras. Se saca sola a los 7 días. Sin precios tachados ni teléfonos.
[ Guardar mi vidriera ]
Esto cambia solo tu ficha. En la vidriera del lugar todos van en orden alfabético.
[ Ver la ficha como la ven los vecinos ] → La vidriera de un comercio

(si falta algo o hay un error, uno por vez)
Entran tres. Sacá una para poner otra.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al guardar)
✓ Guardada. La frase pasa por revisión antes de verse.
```

### Mi comercio · ficha

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mificha)

**Para qué:** corregir cómo atiende el comercio y su habilitación.

**Cómo se comporta:**

- Los cambios se ven enseguida y quedan en el historial con el motivo.
- Un dato nuevo de habilitación no reemplaza al anterior hasta comprobarlo.
- Para recibir encargos, hacer envíos o pasar presupuestos hace falta cargar un teléfono. No sale en la ficha.
- Dejar de ser titular pide confirmación. El comercio sigue publicado.

**Aceptación:**

- Lo que cuenta el comercio nunca se muestra como comprobado.
- El teléfono no aparece en la ficha pública, en el historial, en los sellos ni en los datos abiertos.
- Al dejar de ser titular, el teléfono se borra.
- Al dejar de ser titular, se pierde el acceso a mensajes y encargos en el momento.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular confirmado
Resumen | Encargos | Mensajes | Ofertas | Ficha (acá)
Cómo atiende
Los vecinos lo leen como algo que cuenta el comercio.
Venta
[ ] Vendo en el local
[ ] Hago envíos
[ ] Recibo encargos
[ ] Atiendo con turno
Teléfono para encargos
No sale en la ficha. Lo ve solo quien tiene un pedido aceptado con vos, hasta que termina.
(campo)
Formas de pago
[ ] Efectivo
[ ] QR
[ ] Débito
[ ] Crédito
¿Puede entrar una silla de ruedas?
( ) Sí
( ) No
( ) Prefiero no decirlo
Qué hace el comercio
No escribas nombres, teléfonos ni direcciones.
(campo)
Horario
(campo)
Ej.: lunes a sábado, 8 a 13 y 17 a 21.
¿Qué cambiaste?
(campo)
Mínimo 10 letras. Queda en el historial.
[ Guardar los cambios ]
Habilitación
✓ Comprobada
Municipal. Fuente: [fuente] · al 2 dic 2026
[ Qué más me pueden pedir ] → Ponerme en regla
[ Cargar un dato nuevo ]
[ Historial de la ficha ] → Historial de una ficha
[ Ver la ficha como la ven los vecinos ] → La vidriera de un comercio
[ Dejar de ser titular ]

(si falta algo o hay un error, uno por vez)
Contá qué cambiaste, con al menos 10 letras.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Para comprobarla hacen falta los cuatro datos.
Para recibir encargos o hacer envíos, cargá un teléfono.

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

(al mandarlo)
✓ Enviado. Hasta que se compruebe, sigue el dato de antes.
```

### Historial de una ficha

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-historial)

**Para qué:** ver qué cambió en una ficha y por qué.

**Cómo se comporta:**

- Sirve para comercios y para lugares públicos. Va del cambio más nuevo al más viejo.
- No se puede borrar ni editar.

**Aceptación:**

- Ningún renglón dice quién hizo el cambio.
- Los motivos son los que se escribieron al decidir, sin cambios.

**Textos, en orden:**

```text
[ Panadería de ejemplo ] → La vidriera de un comercio
Historial de la ficha
Del cambio más nuevo al más viejo.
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

- Un producto abre el formulario de siempre. Comida, trabajo, clase y alquiler tienen el suyo, acá mismo.
- «Así se va a ver» se arma mientras se completa.
- Lo que contiene una comida lo dice quien la hace. «Sin TACC» aparece solo cuando está comprobado.
- Todo pasa por revisión antes de verse.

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
[ Comida para hoy · Un plato o una vianda, con hora para pedir. ]
[ Un trabajo u oficio · Arreglos, instalaciones, limpieza, fletes. ]
[ Una clase o un taller · Con días, horario y lugares. ]
[ Un alquiler · Un salón, una herramienta, una cancha. ]
¿Atendés con turno?
Cargá tus horarios y los vecinos eligen el suyo.
[ Ir a mi agenda ] → Turnos y horarios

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
Contá un poco más (opcional)
Sin nombres, teléfonos ni direcciones.
(campo)
[ ] Lo que cuento es público y no puse datos de personas.
Así se va a ver
Tu oferta
Precio a consultar · Hoy
[ Mandar a revisión ]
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
Matrícula, si tu trabajo la pide (opcional)
(campo)
Por ejemplo, para gas. Se ve como comprobada cuando la comprobamos. Si la dejás vacía dice «Sin dato de matrícula».
Contá un poco más (opcional)
Sin nombres, teléfonos ni direcciones.
(campo)
Así se va a ver
Tu oferta
Pasa presupuesto · sin dato de matrícula
[ Mandar a revisión ]
[ Elegir otra cosa ]

(al tocar «Por hora», después de «Un trabajo u oficio»)
Precio (opcional)
Si lo dejás vacío, se ve «A convenir».
(campo)
A convenir · sin dato de matrícula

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
[ Mandar a revisión ]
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
Se arregla y se paga con vos, no en la plataforma.
¿Es para que alguien se quede a dormir? Eso va aparte, porque se comprueba antes.
[ Sumar un alojamiento ] → Sumar mi alojamiento
Contá un poco más (opcional)
Sin nombres, teléfonos ni direcciones.
(campo)
Así se va a ver
Tu oferta
Precio a consultar
[ Mandar a revisión ]
[ Elegir otra cosa ]

(al mandarla)
[ Mis ofertas ] → Mi comercio, ofertas
✓ Listo. «{nombre}» quedó en revisión.
Todavía no lo ve nadie más. Si no se publica, vas a poder leer el motivo.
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
- Lo que buscaron y no hay se muestra desde 5 personas.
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
Lo buscaron al menos 5 personas este mes. Si no llega a 5, no se muestra.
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
Tenés 0 de 3.
[ ] Inscribirte para facturar · ARCA y Rentas de la provincia · Casi siempre
[ ] Habilitar el local · La municipalidad de tu departamento · Si atendés en un lugar
[ ] Carnet de manipulación de alimentos · La municipalidad o Salud Pública · Si tocás comida
Lo que marques queda en este teléfono. No lo ve nadie.
```

Qué lista arma cada opción:

| Qué hace | Qué le pueden pedir, quién y cuándo |
|---|---|
| Tengo un local con comida | Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre.<br>Habilitar el local: La municipalidad de tu departamento. Si atendés en un lugar.<br>Carnet de manipulación de alimentos: La municipalidad o Salud Pública. Si tocás comida. |
| Hago comida en casa | Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre.<br>Carnet de manipulación de alimentos: La municipalidad o Salud Pública. Si tocás comida.<br>Registrar el lugar y el producto: Salud Pública de la provincia. Si vendés comida envasada. |
| Tengo un local sin comida | Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre.<br>Habilitar el local: La municipalidad de tu departamento. Si atendés en un lugar. |
| Trabajo por mi cuenta en un oficio | Inscribirte para facturar: ARCA y Rentas de la provincia. Casi siempre.<br>Matrícula del oficio: El ente o colegio de tu trabajo. Gas, electricidad y otros. |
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

## 3. Qué falta antes de programarlas

- Guardar el teléfono del comercio y mostrarlo solo con el pedido aceptado: ver `FICHAS_PANTALLAS_MERCADO.md` §1 y §3.
- D-AR-12: hoy el servidor acepta comercios solo en Capital, Caucete e Iglesia. El dibujo sirve para los 19 departamentos.
- **Un cambio respecto de hoy.** El servidor deja leer los mensajes apenas alguien reclama un comercio, antes de comprobarlo. Así lo ratificó la DH el 7-nov-2026 (#427). Esta ficha pide esperar a que se confirme, para que nadie lea mensajes ajenos con un reclamo falso.
- Las rutas del servidor para contestar encargos y presupuestos, para la lista de comercios de una persona, para el toldo, la frase y los productos elegidos, y para decir cómo está hoy cada oferta.
- Las rutas del servidor para la agenda de turnos, para contestar un problema, para las cifras propias y para la compra por cantidad entre comercios. Hoy no existen.
- Las rutas del servidor para la lista de inscriptos y su espera, para las devoluciones de un alquiler y para pasar y elegir precios entre comercios. Hoy no existen.
- Que quien se ofreció para un pedido de una institución pueda leer sus propias propuestas y retirarlas. Hoy el servidor las recibe (`/api/mercado/anclas`) y no se las devuelve.
- Comprobar, con fuente y fecha, qué pide cada oficina, cuánto sale y dónde queda. Hasta entonces «Ponerme en regla» nombra el trámite y la oficina, sin costos, plazos ni direcciones.
- Definir quién comprueba una matrícula y el «Sin TACC».
- Que el servidor no guarde el número de CUIT ni el de expediente en sus registros.
- Guardar fotos y sacarles la ubicación (D-MK-7). Hasta entonces no aparece el botón de la foto.
