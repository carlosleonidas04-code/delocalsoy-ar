# Fichas de las pantallas de la economía del lugar

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 9 pantallas. Se entra por «Qué circula», de `FICHAS_PANTALLAS_EXPEDIENTE_DEL_LUGAR.md`. El voluntariado parte de lo que ya hace el servidor (`/api/voluntariado`). Las demás no tienen documento de origen. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- Nada de esto se paga en la plataforma.
- Lo que cuenta quien organiza o quien produce se muestra como dicho por esa persona, no como comprobado.
- Una feria, un aviso y un producto de temporada pasan por revisión antes de verse.
- Lo que se da se entrega en un lugar público. No se muestran nombres, teléfonos ni casas.
- El voluntariado no reemplaza un empleo. Convocan organizaciones, nunca una persona. Rige el Acuerdo Básico Común de la ley 25.855.
- Ferias, voluntariado y compras los arma una organización confirmada por un referente. Las reglas están en `FICHAS_PANTALLAS_ORGANIZACIONES.md`.
- Quien se anota aparece con un número. La organización no ve su nombre ni su teléfono.
- Cada persona puede estar en 2 convocatorias a la vez, y se le pregunta cada 30 días si sigue. Son las dos reglas que ya aplica el servidor.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Ferias

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-ferias)

**Para qué:** saber qué ferias hay, qué día y si están confirmadas.

**Cómo se comporta:**

- Van por fecha, la más cercana primero.
- Cualquiera con cuenta puede sumar una. La revisa una persona antes de publicarla.
- Quien organiza llega desde acá a su feria.

**Aceptación:**

- Una feria que ya pasó deja de verse en la lista.
- Una sin confirmar lo dice al lado de la fecha.

**Textos, en orden:**

```text
[ Qué circula ] → Qué circula
Ferias
En Capital. Primero la que está más cerca en el tiempo.
[ Todas ]
[ Diciembre ]
[ Enero ]
[ Feria de la plaza de ejemplo · Centro · Capital · Sábado 19 dic, de 18 a 23 · 18 puestos · Confirmada ] → Una feria
[ Feria de productores de ejemplo · Desamparados · Capital · Domingo 20 dic, de 9 a 13 · 12 puestos · Confirmada ] → Una feria
[ Trueque del barrio de ejemplo · Trinidad · Capital · Sábado 9 ene, de 17 a 20 · Sin dato de puestos · Falta confirmar ] → Una feria
¿Organizás una?
[ Sumar una feria ]
[ Mi feria ] → Mi feria

(si falta algo o hay un error, uno por vez)
Poné qué día es.
Revisá el horario.
Decí cómo se llama.

(al tocar «Sumar una feria»)
¿Cómo se llama?
(campo)
¿Qué día?
(campo: fecha)
Desde
(campo)
Hasta
(campo)
¿Dónde?
(campo)
Una plaza, un club o una calle.
[ ] La municipalidad la autorizó o el lugar es de una organización.
[ Mandar a revisión ]

(al mandarla)
✓ Mandada. La revisa una persona antes de publicarla.
```

### Una feria

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-feria)

**Para qué:** ver una feria antes de ir y pedir un puesto.

**Cómo se comporta:**

- Los puestos se cuentan por tipo. No hay una lista de personas.
- El puesto queda firme cuando la organización lo acepta.
- Si se suspende, el motivo y la hora del aviso van arriba de todo.
- A quien le dieron un puesto le muestra el número, desde qué hora se arma y el teléfono de la organización, hasta que termina.
- Si no hay lugar, dice el motivo.

**Aceptación:**

- No se aceptan más puestos que lugares.
- A quien tenía un puesto se le avisa si se suspende.

**Textos, en orden:**

```text
[ Ferias ] → Ferias
Feria de la plaza de ejemplo
Centro · Capital
Confirmada
Cuándo | sábado 19 dic, de 18 a 23
Dónde | plaza del barrio
Organiza | Unión vecinal de ejemplo
Si llueve | pasa al domingo
Entrada accesible | dice que sí
Se paga con | lo que diga cada puesto
Qué vas a encontrar
Comida y dulces | 7 puestos
Artesanías | 6 puestos
Plantas y semillas | 3 puestos
Ropa usada | 2 puestos
Lo cuenta quien organiza.
[ Ver comercios que van ] → La vidriera
Quiero un puesto
Quedan 4 de 22 lugares. Sin cargo.
¿Qué llevás?
[ Comida ]
[ Artesanías ]
[ Plantas ]
[ Ropa usada ]
[ Otra cosa ]
[ ] Llevo mesa y gazebo
[ ] Necesito electricidad
[ Pedir un puesto ]
[ La organizo yo: ver los puestos ] → Mi feria

(si falta algo o hay un error, uno por vez)
Elegí qué llevás.

(al tocar «Pedir un puesto»)
✓ Pediste un puesto
Queda firme cuando la unión vecinal te acepta. Si vendés comida, te va a pedir el carnet.
[ Ya no quiero ir ]
[ Ver mis pedidos ] → Mis pedidos

(si se suspende)
Suspendida
No se hace el sábado
Motivo: anuncian viento Zonda.
Avisó quien la organiza, hoy a las 10. La nueva fecha todavía no está.

(si le dieron el puesto)
Tenés tu puesto: el 14
Se arma desde las 17. Llevá el carnet, si vendés comida.
Unión vecinal de ejemplo | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque te aceptaron. Cuando termina la feria, deja de mostrarse.
[ Ya no puedo ir ]

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(si no hay lugar)
Esta vez no hay lugar
Motivo: ya hay 7 puestos de comida y pidieron variedad.
[ Pedir por otra cosa ]
[ Ver otras ferias ] → Ferias

(cuando terminó)
✓ La feria terminó
Gracias por ir. La próxima se avisa acá.
[ Ver las que vienen ] → Ferias
```

### Qué hay este mes

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-temporada)

**Para qué:** saber qué producen en San Juan este mes.

**Cómo se comporta:**

- Es lo que dicen los productores que lo cargaron. No es un calendario oficial.
- Lo que suma un productor pasa por revisión.
- Cada cosa abre la vidriera con esa búsqueda.

**Aceptación:**

- Que algo falte no se muestra como que no hay.
- No aparece un precio ni un pronóstico de cosecha.

**Textos, en orden:**

```text
[ Qué circula ] → Qué circula
Qué hay este mes
Lo que dicen que tienen quienes producen en San Juan.
[ Diciembre ]
[ Enero ]
[ Febrero ]
[ Marzo ]
4 cosas en diciembre
[ Acelga · Lo dice 1 productor ] → La vidriera
[ Albahaca · Lo dicen 2 productores ] → La vidriera
[ Dulce de membrillo · Lo dice 1 productor ] → La vidriera
[ Tomate · Lo dicen 3 productores ] → La vidriera
Que algo no esté no quiere decir que no haya: nadie lo cargó. Una helada o el granizo cambian las fechas.
Para comprar en cantidad
Cuando hay mucho, conviene juntarse.
[ Comprar entre varios ] → Comprar entre varios
[ Ver las ferias ] → Ferias
¿Producís algo?
¿Qué tenés?
(campo)
¿En qué meses?
[ Diciembre ]
[ Enero ]
[ Febrero ]
[ Marzo ]
[ Sumarlo ]

(si falta algo o hay un error, uno por vez)
Decí qué tenés.
Elegí al menos un mes.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al sumarlo)
✓ Mandado. Se ve cuando lo revisan.
[ Sumar otra cosa ]
```

### Dar y reusar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-dar)

**Para qué:** dar algo que ya no se usa o pedir algo que hace falta, sin plata.

**Cómo se comporta:**

- Va lo más nuevo primero y cada aviso dura 30 días.
- La entrega es en un lugar público de una lista. No se muestran nombres ni teléfonos.
- Los avisos pasan por revisión.
- «Mis entregas» lleva a lo que se da y a lo que se pidió.

**Aceptación:**

- No se puede publicar comida abierta, remedios, armas ni algo peligroso.
- No hay ningún campo para un precio.
- El lugar de entrega nunca es una casa.

**Textos, en orden:**

```text
[ Qué circula ] → Qué circula
Dar y reusar
Cosas que ya no usás y a alguien le sirven. Sin plata.
[ Se da ]
[ Hace falta ]
Cuna de madera · Usada, en buen estado · Trinidad
[ Lo quiero ]
Frascos de vidrio · Unos 20, limpios · Centro
[ Lo quiero ]
Lo más nuevo primero. Cada aviso dura 30 días.
[ Publicar algo ]
[ Mis entregas ] → Una entrega
¿Se puede arreglar?
Antes de tirarlo, fijate quién lo arregla cerca.
[ Ver arreglos ] → Oficios y servicios
Cómo se entrega
- Se elige un lugar público y un horario de una lista.
- No se muestran nombres ni teléfonos.
- Si alguien pide plata, avisá: el aviso se saca.
[ Anotar que hace falta otra cosa ] → Lo que hace falta

(si falta algo o hay un error, uno por vez)
Marcá que no es algo peligroso.
Decí qué es, con al menos 3 letras.

(al tocar «Publicar algo»)
[ Qué circula ] → Qué circula
Publicar algo
[ Lo doy ]
[ Me hace falta ]
¿Qué es?
(campo)
Ej.: cuna de madera.
¿Cómo está?
[ Anda bien ]
[ Hay que arreglarlo ]
[ Sirve para repuesto ]
¿Dónde se entrega?
[ Plaza del barrio ]
[ Centro vecinal ]
[ Biblioteca ]
[ ] No es comida abierta, remedios, armas ni algo peligroso.
[ Publicar ]
[ Volver ]
Cómo se entrega
- Se elige un lugar público y un horario de una lista.
- No se muestran nombres ni teléfonos.
- Si alguien pide plata, avisá: el aviso se saca.
[ Anotar que hace falta otra cosa ] → Lo que hace falta

(al publicar)
[ Qué circula ] → Qué circula
✓ Listo. «{qué es}» se ve cuando lo revisan.
[ Publicar otra cosa ]
[ Ver los avisos ]
Cómo se entrega
- Se elige un lugar público y un horario de una lista.
- No se muestran nombres ni teléfonos.
- Si alguien pide plata, avisá: el aviso se saca.
[ Anotar que hace falta otra cosa ] → Lo que hace falta

(al tocar «Hace falta»)
Silla de ruedas · Hace falta por 2 meses · Concepción
[ Yo tengo ]
Libros de primaria · De 3.º y 4.º grado · Centro
[ Yo tengo ]

(al tocar «Yo tengo», después de «Hace falta»)
✓ Avisado. Falta que te contesten.
```

### Voluntariado

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-voluntariado)

**Para qué:** encontrar dónde dar una mano y publicar una convocatoria.

**Cómo se comporta:**

- Convocan solo organizaciones.
- Cada persona puede estar en 2 convocatorias a la vez.
- La organización acepta a cada persona. Si se completa, el resto queda en espera.
- Quien publicó llega desde acá a quienes se anotaron.
- Lleva a «Gastos cubiertos».

**Aceptación:**

- No se publica sin marcar que no reemplaza un trabajo que se paga.
- La tercera convocatoria no se puede tomar, tampoco pidiéndosela directo al servidor.
- No hay lista de voluntarios ni de quién hizo más.

**Textos, en orden:**

```text
[ Qué circula ] → Qué circula
Voluntariado
Organizaciones de Capital que piden una mano.
[ Plantar árboles en la plaza · Unión vecinal de ejemplo · Sábado 19 dic, de 8 a 11 · Quedan 6 de 15 lugares ] → Una convocatoria
[ Apoyo escolar de verano · Biblioteca popular de ejemplo · Martes y jueves de enero · Completo · hay lista de espera ] → Una convocatoria
Convocan solo organizaciones, nunca una persona.
Lo mío
Estás en 1 convocatoria.
Podés tener hasta 2 a la vez, para que no se haga pesado.
[ Gastos cubiertos ] → Gastos cubiertos
¿Son una organización?
[ Publicar una convocatoria ]
[ Ver quiénes se anotaron ] → Mi convocatoria

(si falta algo o hay un error, uno por vez)
Decí para qué es.
Decí cuántas personas hacen falta.
Poné hasta cuándo se anotan.
Marcá que no reemplaza un trabajo pago.
Poné el nombre de la organización.

(al tocar «Publicar una convocatoria»)
[ Qué circula ] → Qué circula
Publicar una convocatoria
Organización
(campo)
¿Para qué?
(campo)
Ej.: plantar árboles en la plaza.
¿Cuántas personas?
(campo: número)
Se anotan hasta el
(campo: fecha)
[ ] No reemplaza un trabajo que se paga.
[ Publicar ]
[ Volver ]

(al publicarla)
[ Qué circula ] → Qué circula
✓ Publicada.
Vos aceptás a cada persona. Si se completa, el resto queda en espera.
[ Ver quiénes se anotan ] → Mi convocatoria
[ Ver las convocatorias ]
```

### Una convocatoria

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-convocatoria)

**Para qué:** anotarse sabiendo a qué, y poder bajarse sin explicar.

**Cómo se comporta:**

- Antes de anotarse se acepta el Acuerdo Básico Común de la ley 25.855.
- En las que duran se pregunta cada 30 días si sigue.
- Al terminar, la participación queda en la cuenta y la ve solo la persona.
- Dice que, si la organización lo acordó antes, devuelve el boleto o los materiales, y que no es un pago.

**Aceptación:**

- La casilla del acuerdo no viene marcada.
- Bajarse no pide motivo y libera el lugar.
- Si se libera un lugar, se avisa por orden de espera.

**Textos, en orden:**

```text
[ Voluntariado ] → Voluntariado
Plantar árboles en la plaza
Unión vecinal de ejemplo · Centro, Capital
Hay lugares
Cuándo | sábado 19 dic, de 8 a 11
Lugares | quedan 6 de 15
Se anotan hasta | el 17 dic
Llevar | agua y sombrero
Antes de anotarte
- Es libre: te podés bajar cuando quieras, sin explicar.
- No es un empleo ni lo reemplaza.
- Si la organización lo acordó antes, te devuelve el boleto o los materiales. No es un pago.
- No hay premios ni listas de quién hizo más.
- No se publican tus datos.
Es el Acuerdo Básico Común, de la ley 25.855.
[ ] Lo leí y estoy de acuerdo.
[ Anotarme ]

(si falta algo o hay un error, uno por vez)
Marcá que leíste el acuerdo.

(al anotarse)
[ Voluntariado ] → Voluntariado
Plantar árboles en la plaza
Unión vecinal de ejemplo · Centro, Capital
Falta que te acepten
Cuándo | sábado 19 dic, de 8 a 11
Lugares | quedan 6 de 15
Se anotan hasta | el 17 dic
Llevar | agua y sombrero
Te anotaste
Queda firme cuando la organización te acepta.
[ Bajarme ]

(si está completa)
Completa
Lugares | 15 de 15 ocupados
[ Anotarme en la espera ]

(al anotarse en la espera)
[ Voluntariado ] → Voluntariado
Plantar árboles en la plaza
Unión vecinal de ejemplo · Centro, Capital
En lista de espera
Cuándo | sábado 19 dic, de 8 a 11
Lugares | 15 de 15 ocupados
Se anotan hasta | el 17 dic
Llevar | agua y sombrero
Te anotaste
Sos la segunda persona en la espera. Te avisamos si se libera un lugar.
[ Bajarme ]

(cuando la aceptan)
[ Voluntariado ] → Voluntariado
Plantar árboles en la plaza
Unión vecinal de ejemplo · Centro, Capital
Te aceptaron
Cuándo | sábado 19 dic, de 8 a 11
Lugares | quedan 6 de 15
Se anotan hasta | el 17 dic
Llevar | agua y sombrero
Te aceptaron
Nos vemos el sábado a las 8 en la plaza.
Pueden pasar imprevistos: si no vas, avisá así llaman a otra persona.
¿Seguís?
En las que duran, te preguntamos cada 30 días.
[ Sigo ]
[ Hago una pausa ]
[ Bajarme ]

(al tocar «Sigo»)
Anotado: seguís.

(al tocar «Hago una pausa»)
Anotado: en pausa. Volvés cuando quieras.

(al tocar «Bajarme»)
¿Te bajás? No tenés que explicar nada.
[ Sí, cancelar ]
[ Volver ]

(cuando termina)
[ Voluntariado ] → Voluntariado
Plantar árboles en la plaza
Unión vecinal de ejemplo · Centro, Capital
Terminada
Cuándo | sábado 19 dic, de 8 a 11
Lugares | quedan 6 de 15
Se anotan hasta | el 17 dic
Llevar | agua y sombrero
✓ Listo, gracias.
La unión vecinal confirmó que participaste.
Queda en tu cuenta como trabajo comunitario. Lo ves solo vos.
[ Ver mis horas ] → Mis horas

(al confirmar)
Te bajaste
✓ Te bajaste.
[ Ver otras convocatorias ] → Voluntariado
```

### Una entrega

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-entrega)

**Para qué:** arreglar dónde y cuándo se entrega algo, sin nombres ni teléfonos.

**Cómo se comporta:**

- Quien da elige a quién y no tiene que explicar.
- Propone un lugar público de una lista, un día y una hora. La otra parte dice si puede.
- Se reconocen con una palabra.
- Lo prestado tiene fecha de vuelta. Se avisa tres días antes.

**Aceptación:**

- Ninguna de las dos partes ve el nombre, el alias ni el teléfono de la otra.
- No se puede escribir otro lugar: tiene que ser uno de la lista.
- Si alguien pide plata, el aviso está en la misma pantalla.

**Textos, en orden:**

```text
[ Dar y reusar ] → Dar y reusar
Mis avisos
Lo que das y lo que pediste.
[ Lo que doy ]
[ Lo que pedí ]
Elegí a quién
Cuna de madera
La quieren 2 personas. Elegís vos y no tenés que explicar.
Primera persona · Avisó el 14 dic
[ Dársela ]
Segunda persona · Avisó el 15 dic
[ Dársela ]
Prestado
Silla de ruedas | la tienen hasta el 15 feb
Te avisamos tres días antes.
[ Ya volvió ]
[ Se la dejo más tiempo ]

(al tocar «Lo que pedí»)
[ Dar y reusar ] → Dar y reusar
Mis avisos
Lo que das y lo que pediste.
[ Lo que doy ]
[ Lo que pedí ]
Te los dan
Frascos de vidrio
Dónde | Plaza del barrio
Cuándo | sábado 19 dic, a las 11
Palabra para reconocerse | limón
Te los dan a vos. Decí si podés.
[ Ahí voy ]
[ No puedo a esa hora ]
[ Ya no los quiero ]

(al tocar «Ahí voy»)
Arreglado
Andá de día. Podés ir con alguien.
[ Ya los tengo ]
[ Me pidieron plata u otra cosa rara ] → Avisar que algo está mal

(al tocar «No puedo a esa hora»)
[ Dar y reusar ] → Dar y reusar
Mis avisos
Lo que das y lo que pediste.
[ Lo que doy ]
[ Lo que pedí ]
Falta otro día
Frascos de vidrio
Le avisamos. Te va a proponer otro día.

(al tocar «Ya no los quiero»)
[ Dar y reusar ] → Dar y reusar
Mis avisos
Lo que das y lo que pediste.
[ Lo que doy ]
[ Lo que pedí ]
Dijiste que no
Frascos de vidrio
✓ Le avisamos. Se los puede dar a otra persona.
[ Ver otras cosas ] → Dar y reusar

(al tocar «Dársela»)
Falta arreglar el día
Elegiste a la primera persona. Proponé dónde y cuándo.
¿Dónde?
[ Plaza del barrio ]
[ Centro vecinal ]
[ Biblioteca ]
¿Qué día?
[ Sábado 19 ]
[ Domingo 20 ]
[ Lunes 21 ]
¿A qué hora?
[ 10 h ]
[ 11 h ]
[ 17 h ]
[ 18 h ]
[ Proponer ]
[ Elegir a otra persona ]

(al tocar «Ya volvió»)
✓ Volvió. Ya no se muestra como prestada.

(al tocar «Se la dejo más tiempo»)
✓ Avisado: la puede tener un mes más.
```

### Mi feria

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-miferia)

**Para qué:** contestar los pedidos de puesto y decir si la feria se hace.

**Cómo se comporta:**

- Cada pedido dice qué lleva y qué necesita. La electricidad y el gazebo se ven antes de aceptar.
- El carnet de manipulación de alimentos se pide solo a quien lleva comida. Lo muestra en papel y no se carga.
- Se confirma el día antes. Suspenderla lleva un motivo y le avisa a cada puesto.
- Al terminar se anota cuántos puestos hubo.

**Aceptación:**

- No se aceptan más puestos que lugares.
- Sin confirmar, la ficha pública dice «falta confirmar».
- Una persona que no tiene comercio aparece sin nombre.

**Textos, en orden:**

```text
[ Mi organización ] → Mi organización
Feria de la plaza de ejemplo
Sábado 19 dic, de 18 a 23 · Centro
Falta confirmar
Los puestos
[ Por contestar ]
[ Aceptados ]
[ Que no ]
Falta contestar
Puesto 19 · comida y dulces
Panadería de ejemplo
Lleva mesa y gazebo. Necesita electricidad.
[ Aceptar ]
[ Pedir el carnet ]
[ No hay lugar ]
Falta contestar
Puesto 20 · artesanías
Una persona de Trinidad
Lleva mesa.
[ Aceptar ]
[ No hay lugar ]
Falta el carnet
Puesto 18 · comida y dulces
Dulces caseros de ejemplo
Lleva mesa y gazebo.
Le pediste el carnet de manipulación de alimentos. Lo muestra en papel: no se carga acá.
[ Ya lo mostró: aceptar ]
[ No lo tiene ]
Lugares
En total | 22
Aceptados | 18
Se cobra el puesto | no
¿Se hace?
Confirmala el día antes. Si no la confirmás, la ficha dice «falta confirmar».
[ Sí, se hace ]
[ Suspenderla ]
[ Ya terminó: cerrarla ]
[ Ver la ficha como la ven ] → Una feria

(si falta algo o hay un error, uno por vez)
Poné cuántos puestos hubo.

(al tocar «Sí, se hace»)
Confirmada
✓ Confirmada. Se ve en la ficha.

(al tocar «Aceptados»)
Aceptado
Puesto 17 · plantas y semillas
Huerta comunitaria de ejemplo

(en una lista vacía)
No hay nada acá.

(al tocar «Aceptar»)
Aceptados | 19

(al tocar «No hay lugar»)
¿Por qué?
[ No quedan lugares ]
[ Ya hay muchos de lo mismo ]
[ Falta el carnet ]
[ Otro motivo ]
[ Volver ]

(al tocar «Suspenderla»)
[ Mi organización ] → Mi organización
Feria de la plaza de ejemplo
Sábado 19 dic, de 18 a 23 · Centro
Falta confirmar
Suspender la feria
¿Por qué?
[ Viento Zonda ]
[ Lluvia ]
[ Falta un permiso ]
[ Otro motivo ]
Nueva fecha (opcional)
(campo: fecha)
Le avisamos a cada puesto y se ve arriba en la ficha.
[ Suspenderla ]
[ Volver ]

(al tocar «Ya terminó: cerrarla»)
[ Mi organización ] → Mi organización
Feria de la plaza de ejemplo
Sábado 19 dic, de 18 a 23 · Centro
Falta confirmar
¿Cómo fue?
¿Cuántos puestos hubo?
(campo: número)
¿Se repite?
[ Todos los meses ]
[ Todavía no sé ]
[ No ]
[ Cerrarla ]
[ Volver ]
```

### Mi convocatoria

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-miconvocatoria)

**Para qué:** aceptar a quienes se anotaron y decir quién vino.

**Cómo se comporta:**

- Cada persona aparece con un número, y el día de la tarea dice ese número.
- Después de marcar quién vino, lo confirma un referente del lugar.
- «No vino» no se muestra a nadie ni le resta nada.
- Al cerrarla se le avisa a quien estaba esperando.
- Lleva a «Acuerdo de gastos».

**Aceptación:**

- No se ven nombres ni teléfonos.
- La organización no puede confirmar sola la participación.
- No hay ningún conteo de cuántas veces faltó alguien.

**Textos, en orden:**

```text
[ Mi organización ] → Mi organización
Plantar árboles en la plaza
Sábado 19 dic, de 8 a 11 · Unión vecinal de ejemplo
Lugares | 15
Aceptadas | 9
Se anotan hasta | el 17 dic
Ver
[ Quiénes se anotaron ]
[ Quiénes vinieron ]
[ Por contestar ]
[ Aceptadas ]
[ Que no ]
Falta contestar
Persona 11
Se anotó el 14 dic
«Puedo llevar una pala.»
[ Aceptar ]
[ No puedo ]
Falta contestar
Persona 10
Se anotó el 13 dic
[ Aceptar ]
[ No puedo ]
No ves nombres. El sábado cada persona dice su número.
La convocatoria
[ Cerrarla ]
[ Acuerdo de gastos ] → Acuerdo de gastos
[ Verla como la ven ] → Una convocatoria
Es voluntario: no reemplaza un trabajo que se paga.

(si falta algo o hay un error, uno por vez)
Elegí quién lo confirma.

(al tocar «Quiénes vinieron»)
Marcá quién vino. Después lo confirma un referente del lugar.
Aceptada
Persona 9
Estaba aceptada
[ Vino ]
[ No vino ]
Aceptada
Persona 8
Estaba aceptada
[ Vino ]
[ No vino ]
Mandar a confirmar
Referente que estuvo o lo conoce
(lista: Elegí / Referente de hábitat / Referente de educación)
[ Mandar ]

(al tocar «Vino»)
Participó
Falta que lo confirme un referente.
[ Corregir ]

(al tocar «No vino»)
No vino
No se muestra a nadie ni le resta nada.
[ Corregir ]

(al tocar «Aceptadas»)
Aceptada
Persona 9
Se anotó el 12 dic
Ya ve dónde y a qué hora.
Aceptada
Persona 8
Se anotó el 11 dic
Ya ve dónde y a qué hora.

(en una lista vacía)
No hay nada acá.

(al tocar «No puedo»)
¿Por qué?
[ No quedan lugares ]
[ Hace falta ser mayor de edad ]
[ Se suspende ]
[ Otro motivo ]
[ Volver ]

(al tocar «Cerrarla»)
¿La cerramos? No se puede anotar nadie más. A quien está esperando le avisamos.
[ Sí, cerrarla ]
[ Volver ]

(al confirmar)
✓ Quedó cerrada.
[ Publicar otra ] → Voluntariado
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor para ferias y puestos, para lo que hay cada mes y para dar y reusar. Hoy no existen.
- El voluntariado tiene sus rutas: publicar, anotarse, aceptar el acuerdo, revisar cada 30 días y confirmar. Falta que una persona pueda leer sus propias participaciones, y guardar el día, el horario y qué llevar: hoy la convocatoria tiene título, descripción, cupo y plazo.
- Que la organización pueda leer a quienes se anotaron. Hoy puede aceptarlos o no, pero no hay una ruta que le dé la lista.
- Que un referente confirme quién vino. Hoy la participación la confirma la propia persona, después de que la aceptan.
- La lista de lugares públicos de entrega de cada barrio, acordada con quien los cuida.
- Quién revisa las ferias, los avisos y lo de temporada, y en cuánto tiempo.
