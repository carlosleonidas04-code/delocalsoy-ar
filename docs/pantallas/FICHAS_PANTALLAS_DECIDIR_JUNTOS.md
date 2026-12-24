# Fichas de las pantallas de Decidir juntos

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 4, junto con las propuestas del lugar.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 7 pantallas. Siguen ADR-074 (se conversa por acá y se decide en asamblea), ADR-075 (mesa por sorteo), ADR-076 (un voto por persona, con un referente que la conoce) y ADR-077 (qué se decide). Reemplazan a la consulta vecinal que `ESPECIFICACION_PANTALLAS_PORTAL.md` dejaba sin dibujar.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- Lo digital prepara y la asamblea en persona decide. Ningún tema se resuelve solo por la plataforma.
- Se vota sobre ideas, nunca sobre personas.
- No se muestra quién dijo, contestó o votó algo.
- No se delega el voto.
- Las cantidades y los porcentajes se muestran desde 5 personas.
- Si va poca gente o no vota la necesaria, se dice y no se aprueba.
- Se decide sobre las prioridades del barrio, las reglas del fondo y del banco de horas y la manera de medir el lugar. No reemplaza al Presupuesto Participativo ni a otra consulta de la municipalidad.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Decidir juntos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-decidir-temas)

**Para qué:** ver qué se está decidiendo en el lugar y proponer un tema.

**Cómo se comporta:**

- Cada tema está en discusión, en asamblea, resuelto o sin decisión.
- Para proponer uno hay que poner la fecha de la asamblea.
- Se ordenan por fecha, no por cuánta gente participa.

**Aceptación:**

- Un tema no se puede abrir sin fecha de asamblea.
- Un tema con poca gente dice «Sin decisión». No figura como aprobado.
- La pantalla dice que esto no reemplaza a la municipalidad.

**Textos, en orden:**

```text
[ Más ] → Más
Decidir juntos
Se conversa por acá y se decide en persona.
[ Todos ]
[ En discusión ]
[ En asamblea ]
[ Terminados ]
[ En discusión · Centro · Qué arreglar primero en el barrio · La asamblea es el sábado 16 ene ] → Un tema
[ En asamblea · Capital · Cuántas horas puede juntar cada persona · Se junta el viernes 18 dic ] → La asamblea
[ Resuelto · Capital · Cómo se mide la acogida del lugar · Lo resolvió la asamblea del 28 nov ] → La asamblea
[ Sin decisión · Trinidad · Cada cuánto se revisa lo que se activa · Fue poca gente y se vuelve a tratar ] → La asamblea
Cómo se decide
- Se conversa · Cada persona dice si está de acuerdo con cada idea.
- Se junta la asamblea · En persona, con lo conversado a la vista.
- Se resuelve · Y queda escrito qué y por qué.
Lo digital prepara. Nunca reemplaza a la asamblea.
[ Votaciones · Una abierta, hasta el 22 dic ] → Votaciones
[ Mesas por sorteo · Una recibe postulaciones ] → Una mesa por sorteo
Qué se decide acá
- Qué se arregla o se compra primero.
- Las reglas del fondo y del banco de horas.
- Cómo se mide el lugar.
No reemplaza a la municipalidad ni a sus consultas. No se decide sobre personas.
[ Proponer un tema ]

(si falta algo o hay un error, uno por vez)
Contalo con al menos 20 letras.
Poné la fecha de la asamblea.
Decí qué hay que decidir, con al menos 10 letras.

(al tocar «Proponer un tema»)
[ Más ] → Más
Proponer un tema
¿Qué hay que decidir?
(campo)
Ej.: qué arreglar primero en el barrio.
Contalo
Mínimo 20 letras. Sin nombres de personas.
(campo)
¿Cuándo es la asamblea?
(campo: fecha)
Es obligatoria y en persona.
[ Proponerlo ]
[ Volver ]

(al proponerlo)
[ Más ] → Más
✓ Quedó abierto.
Ya se pueden sumar ideas. La fecha de la asamblea no se cambia sin avisar el motivo.
[ Ir al tema ] → Un tema
[ Ver todos ]
```

### Un tema

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-decidir-tema)

**Para qué:** decir si uno está de acuerdo con cada idea y sumar la que falta.

**Cómo se comporta:**

- Las ideas aparecen de a una. Se contesta «De acuerdo», «En desacuerdo» o «Paso».
- Se contesta una sola vez por idea.
- Una idea nueva se ve sin decir de quién es.

**Aceptación:**

- No se puede contestar sobre personas: se vota lo que dice una idea.
- Nadie puede ver qué contestó otra persona, tampoco quien organiza.
- La cantidad de personas se muestra desde 5.

**Textos, en orden:**

```text
[ Decidir juntos ] → Decidir juntos
Qué arreglar primero en el barrio
Centro, Capital
En discusión
El barrio puede encargar un arreglo por vez. Hay que elegir por dónde empezar.
Idea 1 de 4
Primero hay que arreglar la luz de las paradas.
¿Estás de acuerdo con esta idea?
[ De acuerdo ]
[ En desacuerdo ]
[ Paso ]
Contestás una vez por idea. Nadie ve qué contestaste.
¿Falta una idea?
Una sola por vez, para que se pueda contestar sí o no.
Tu idea
Entre 20 y 500 letras. Habla de cosas, no de personas.
(campo)
[ Sumarla ]
Lo que viene
Se conversa hasta | viernes 15 ene
Asamblea | sábado 16 ene, a las 10
Quiénes contestaron | 48 personas
[ Ver la asamblea ] → La asamblea
[ Ver acuerdos y argumentos ] → Acuerdos y argumentos

(si falta algo o hay un error, uno por vez)
Escribí la idea con al menos 20 letras.

(al contestar la primera)
Idea 2 de 4
Las veredas rotas son más urgentes que los bancos.

(al contestar la segunda)
Idea 3 de 4
Conviene terminar una plaza antes de empezar otra.

(al contestar la tercera)
Idea 4 de 4
Hay que plantar árboles aunque lo demás espere.

(al contestar la última)
✓ Ya contestaste todas.
Si alguien suma otra idea, aparece acá.
[ Ver en qué hay acuerdo ] → Acuerdos y argumentos

(al tocar «Sumarla»)
✓ Sumada. Se ve sin tu nombre.
[ Sumar otra ]
```

### Acuerdos y argumentos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-decidir-acuerdos)

**Para qué:** ver en qué coincide la gente y qué se dijo de cada lado, antes de la asamblea.

**Cómo se comporta:**

- Hay acuerdo cuando lo comparten 60 de cada 100 o más.
- Los argumentos y las preguntas van en orden de llegada.
- Los argumentos de la minoría quedan a la vista.

**Aceptación:**

- Con menos de 5 personas no se muestra ningún porcentaje.
- Un argumento no se borra porque pocos lo compartan.
- No hay «me gusta» ni cuentas por persona.

**Textos, en orden:**

```text
[ El tema ] → Un tema
Acuerdos y argumentos
Qué arreglar primero en el barrio · Centro
[ Acuerdos ]
[ Argumentos y preguntas ]
Primero hay que arreglar la luz de las paradas.
78 de cada 100 están de acuerdo
Hay acuerdo
Conviene terminar una plaza antes de empezar otra.
64 de cada 100 están de acuerdo
Hay acuerdo
Las veredas rotas son más urgentes que los bancos.
51 de cada 100 están de acuerdo
Está dividido
Hay que plantar árboles aunque lo demás espere.
Contestaron menos de 5 personas
Pocas respuestas
Hay acuerdo cuando lo comparten 60 de cada 100 o más. Con menos de 5 personas no se muestra ninguna cifra.
Para qué sirve
Es lo primero que se lee en la asamblea. No decide nada por sí solo.
[ Ver la asamblea ] → La asamblea

(si falta algo o hay un error, uno por vez)
Escribí al menos 20 letras.

(al tocar «Argumentos y preguntas»)
[ El tema ] → Un tema
Acuerdos y argumentos
Qué arreglar primero en el barrio · Centro
[ Acuerdos ]
[ Argumentos y preguntas ]
Argumento
Sin luz no se puede esperar el colectivo de noche. Afecta a quien vuelve de trabajar.
Argumento
En la vereda rota ya se cayó gente. La luz molesta, pero la vereda lastima.
Pregunta
¿La luz de la parada la arregla la municipalidad o la empresa?
Argumento
Un árbol tarda diez años. Si siempre espera, no se planta nunca.
En el orden en que llegaron. Los de la minoría no se borran. No se ve quién escribió ni hay «me gusta».
Sumar uno
[ Un argumento ]
[ Una pregunta ]
Escribilo
Entre 20 y 800 letras. Sin nombres de personas.
(campo)
[ Sumarlo ]
Para qué sirve
Es lo primero que se lee en la asamblea. No decide nada por sí solo.
[ Ver la asamblea ] → La asamblea

(al tocar «Sumarlo»)
✓ Sumado. Va a estar a la vista en la asamblea.
[ Sumar otro ]
```

### La asamblea

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-decidir-asamblea)

**Para qué:** ir a la asamblea, pedir lo que uno necesita y leer qué se resolvió.

**Cómo se comporta:**

- «Pienso ir» sirve para calcular las sillas y no compromete.
- Traslado, cuidado de chicos, intérprete y letra grande se piden sin explicar por qué.
- Lo resuelto dice qué, cuántas personas fueron y quién lo lleva adelante.

**Aceptación:**

- No se puede marcar como resuelto antes de la fecha de la asamblea.
- Lo que se resolvió queda registrado y no se cambia.
- Lo que no se eligió también se muestra.
- Lo que pide cada persona lo ve solo quien organiza, sin nombre.

**Textos, en orden:**

```text
[ Decidir juntos ] → Decidir juntos
La asamblea
Qué arreglar primero en el barrio · Centro
Falta la asamblea
Cuándo y dónde
Día | sábado 16 ene, a las 10
Dónde | centro vecinal del barrio
Dura | unas 2 horas
Entrada accesible | sí, por el costado
Cuidado de chicos | sí, avisando antes
Intérprete de señas | si se pide hasta el 11 ene
[ Pienso ir ]
Si necesitás algo para participar
[ Traslado ]
[ Cuidado de chicos ]
[ Intérprete de señas ]
[ Letra grande ]
[ Pedirlo ]
Qué se va a tratar
- Lo conversado: qué ideas tienen acuerdo y cuáles no.
- Los argumentos de cada parte, también los de la minoría.
- La decisión y quién la lleva adelante.
[ Ver acuerdos y argumentos ] → Acuerdos y argumentos

(si falta algo o hay un error, uno por vez)
Elegí qué necesitás.

(al tocar «Pienso ir»)
✓ Anotado. Sirve para calcular las sillas: no te compromete.
[ Al final no voy ]

(cuando ya se resolvió)
[ Decidir juntos ] → Decidir juntos
La asamblea
Qué arreglar primero en el barrio · Centro
Resuelto
Qué se resolvió
Se empieza por la luz de las paradas. Después, las veredas de la escuela.
Asamblea | sábado 16 ene
Fueron | 31 personas
Lo lleva adelante | Unión vecinal de ejemplo
Lo escribió la asamblea. Queda registrado con fecha y no se cambia.
Lo que no se eligió
Plantar árboles queda para el próximo tema. Los argumentos siguen a la vista.
[ Ver los argumentos ] → Acuerdos y argumentos
En qué quedó
Se armó una propuesta con esto.
[ Ver la propuesta ] → P7

(si fue poca gente)
[ Decidir juntos ] → Decidir juntos
La asamblea
Qué arreglar primero en el barrio · Centro
Sin decisión
Fue poca gente
La asamblea se hizo y no alcanzó para decidir.
No se da por aprobado. Se vuelve a tratar en otra fecha, con más aviso.
[ Ver los otros temas ] → Decidir juntos

(al tocar «Pedirlo»)
✓ Pedido. Lo ve solo quien organiza, sin tu nombre.
```

### Una mesa por sorteo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-decidir-mesa)

**Para qué:** anotarse en el sorteo de la mesa que escribe una propuesta.

**Cómo se comporta:**

- Los lugares de cada grupo se dicen antes y no se cambian.
- Cada persona se anota una vez y se puede bajar hasta el sorteo.
- Quien sale puede decir que no, y se llama a quien sigue.

**Aceptación:**

- No se pregunta ni se muestra cuánto participó antes cada persona.
- El número del sorteo se publica antes. Con ese número y la lista, cualquiera llega al mismo resultado.
- La mesa escribe y no decide.

**Textos, en orden:**

```text
[ Decidir juntos ] → Decidir juntos
Una mesa por sorteo
Escribe la propuesta que después vota el barrio.
Recibe postulaciones
Escribir las reglas del banco de horas
Lugares | 8
Vecinas y vecinos | 5
Trabajo comunitario | 2
Referente | 1
Se anotan hasta | 8 ene
Sorteo | 9 ene, a la vista de todos
Los lugares de cada grupo se dicen antes y no se cambian.
¿Desde qué lugar te anotás?
( ) Vecina o vecino
( ) Hago trabajo comunitario
( ) Soy referente
[ Anotarme ]
Hace falta una cuenta. No importa cuánto participaste antes: todos tienen la misma chance.
Cómo se puede comprobar
El sorteo usa un número que se publica antes. Con ese número y la lista, cualquiera obtiene el mismo resultado.
Número | [número]
Método | sorteo por grupos, versión 1
[ Cómo comprobar un registro ] → Transparencia
Qué hace la mesa
- Escribe un texto. No decide: después se vota.
- Se reúne en persona y publica lo que va haciendo.
- Nadie cobra ni gana puntos por estar.

(si falta algo o hay un error, uno por vez)
Elegí desde qué lugar te anotás.

(al tocar «Anotarme»)
Estás en el sorteo
Te avisamos en «Avisos para mí» si salís.
[ Bajarme ]
[ Ir a mis avisos ] → Avisos para mí

(si sale en el sorteo)
Sorteada
Saliste
Tenés un lugar en la mesa. Son 3 encuentros en persona.
[ Acepto ]
[ No puedo ]

(al tocar «Acepto»)
✓ Aceptaste. El primer encuentro es el 14 ene.

(al tocar «No puedo»)
✓ Gracias por avisar. Llamamos a quien sigue en la lista.

(si no sale)
Sorteada
No saliste
Salieron otras 8 personas. Quedás en la lista por si alguien no puede.

(al tocar «Bajarme»)
¿Te bajás del sorteo?
[ Sí, bajarme ]
[ Volver ]

(al tocar «Sí, bajarme»)
Te bajaste
Podés volver a anotarte hasta el 8 ene.
[ Anotarme de nuevo ]
```

### Votaciones

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-decidir-decisiones)

**Para qué:** ver las votaciones abiertas y cómo terminaron las otras.

**Cómo se comporta:**

- De una abierta se ve hasta cuándo se vota y nada más.
- De una cerrada se ve el resultado, cuántas personas votaron y cuántas hacían falta.

**Aceptación:**

- Mientras se vota, ni la pantalla ni el servidor dicen cómo va.
- Si no votó la gente necesaria, dice «Sin quórum» y no se aprueba nada.
- Las opciones, las fechas y la gente necesaria no se cambian con la votación abierta.

**Textos, en orden:**

```text
[ Decidir juntos ] → Decidir juntos
Votaciones
Para ratificar lo que se trabajó en una asamblea o en una mesa.
[ Todas ]
[ Abiertas ]
[ Cerradas ]
Abierta | Centro
Reglas del fondo de horas
Hasta el 22 dic
[ Votar ] → Votar
Aprobada | Capital
Tope de horas por persona
Cerró el 30 nov · votaron 86 personas y hacían falta 50
Hasta 200 horas | 71%
Hasta 100 horas | 29%
Sin quórum | Trinidad
Cada cuánto se junta la asamblea
Cerró el 12 nov · votaron 14 personas y hacían falta 40
No se aprueba nada: faltó gente. Se puede volver a votar.
Las reglas
- Un voto por persona. No se puede delegar.
- Las opciones, las fechas y cuánta gente hace falta se dicen antes y no se cambian.
- Mientras está abierta no se muestra cómo va.
- Si no vota la gente necesaria, no se aprueba.
Antes de votar
Todo lo que se vota pasó antes por una conversación y una asamblea.
[ Ver los temas ] → Decidir juntos
```

### Votar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-decidir-votar)

**Para qué:** votar una sola vez, con un referente que confirme que uno vive o participa en el lugar.

**Cómo se comporta:**

- El texto que se vota se puede leer entero antes de elegir.
- La pantalla repite el voto antes de guardarlo. Después no se cambia.
- Al votar se recibe un código para comprobar que el voto está.

**Aceptación:**

- No se pide documento, foto ni domicilio.
- Un segundo voto de la misma cuenta se rechaza, aunque llegue desde otro teléfono.
- El referente confirma a la persona y no ve qué votó.

**Textos, en orden:**

```text
[ Votaciones ] → Votaciones
Reglas del fondo de horas
Centro, Capital · hasta el 22 dic
Qué se vota
Si el texto que escribió la mesa pasa a ser la regla del fondo de horas.
[ Leer el texto ]
Hacen falta | 40 votos
Salió de | la mesa por sorteo
Tu voto
( ) A favor
( ) En contra
( ) Me abstengo
¿Quién te conoce en el lugar?
Un referente confirma que vivís o participás acá. No hace falta mostrar el documento.
Referente
(lista: Elegí / Referente de la unión vecinal / Referente de la biblioteca)
[ ] Este referente me conoce y puede confirmarlo.
[ Seguir ]

(si falta algo o hay un error, uno por vez)
Elegí tu voto.
Elegí quién te conoce.
Marcá que puede confirmarlo.

(al tocar «Seguir»)
[ Votaciones ] → Votaciones
¿Confirmás tu voto?
Se vota | Reglas del fondo de horas
Tu voto | A favor
Después no se puede cambiar.
[ Votar ]
[ Volver ]

(al abrir «Leer el texto»)
Las horas donadas van a quien necesita ayuda y no tiene horas. Cada persona puede pedir una vez por mes. Las cuentas se publican cada tres meses.

(si ya votó)
[ Votaciones ] → Votaciones
Ya votaste
Reglas del fondo de horas
Se vota una sola vez. El resultado se ve el 22 dic.
[ Volver a las votaciones ] → Votaciones

(al votar)
[ Votaciones ] → Votaciones
Tu voto quedó
✓ Contado.
Guardá este comprobante. Sirve para ver que tu voto está, sin decir qué votaste.
Comprobante | [código]
[ Copiar el comprobante ]
[ Volver a las votaciones ] → Votaciones
El resultado se ve cuando cierra, el 22 dic. El referente no sabe qué votaste.

(al tocar «Copiar el comprobante»)
✓ Copiado.
```

## 3. Qué falta antes de programarlas

- Las rutas principales ya existen en `/api/participacion`: temas, ideas, respuestas, argumentos, mesas, sorteo, votaciones y votos.
- Faltan las de «Pienso ir», lo que pide cada persona para ir, bajarse del sorteo, y aceptar o rechazar un lugar en la mesa.
- **Un cambio respecto de hoy: el resultado parcial.** `GET /api/participacion/decisiones` manda los porcentajes de una votación abierta desde el quinto voto. Hay que dejar de mandarlos hasta el cierre: no alcanza con que la pantalla no los muestre.
- **Un cambio respecto de hoy: el aval.** Hoy quien vota declara que un referente lo conoce y el servidor lo da por bueno. Falta un paso para que el referente lo confirme, y decidir si el voto cuenta recién con esa confirmación.
- Quién convoca y quién toma nota en cada asamblea: lo define la DH con cada lugar.
