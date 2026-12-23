# Fichas de las pantallas de alojamiento

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5, después del mercado: usa sus pedidos y sus respuestas.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 9 pantallas. La sección la pidió la DH el 23-dic-2026, con sus propias pantallas y verificaciones. No tiene documento de origen. Valen también las reglas de `FICHAS_PANTALLAS_MERCADO.md` §1.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- Es una sección aparte. No es un rubro: los 11 de la doctrina del mercado no cambian.
- No se publica nada sin cuatro verificaciones: inscripción en Turismo, habilitación, titular, y que el lugar exista.
- La inscripción y la habilitación valen hasta su vencimiento. El titular y el lugar, 12 meses. Si una vence, la ficha queda en pausa sola.
- La ley provincial 2400-T pide inscribirse antes de ofrecer (artículo 19) y también alcanza a las viviendas particulares (artículos 20 y 25). [Texto de la ley](https://www.argentina.gob.ar/normativa/provincial/ley-2400-123456789-0abc-defg-004-2002jvorpyel/actualizacion).
- La dirección exacta y el teléfono se ven recién con el pedido aceptado. Antes, la pantalla da una ubicación aproximada, para no publicar qué casas están vacías.
- La plataforma no recibe la seña, no la guarda y no la devuelve.
- El documento de quien se aloja no se carga en la plataforma.
- Un aviso lo mira una persona en 2 días hábiles. Puede pausar la ficha mientras averigua. Las estadías aceptadas siguen.
- Quien comprueba no tiene relación con el alojamiento ni con otro que compita.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Dónde quedarse

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-alojamientos)

**Para qué:** encontrar dónde dormir entre lugares que se comprobaron.

**Cómo se comporta:**

- Se publica solo lo que pasó las cuatro verificaciones. Si una vence, queda a la vista como «En pausa» y no recibe pedidos.
- Los filtros son lugar, fechas, personas, tipo y entrada accesible.
- Las fechas no prometen que haya lugar: lo dice quien hospeda.
- Los consejos contra las estafas están en la misma pantalla que la lista.

**Aceptación:**

- El orden es alfabético. No hay ordenar por precio ni lugares destacados.
- Una búsqueda sin resultados dice que puede haber lugares que nadie cargó.
- Ningún renglón muestra la dirección exacta.

**Textos, en orden:**

```text
[ Mercado ] → Mercado
Dónde quedarse
En Iglesia. Se publica solo lo que está inscripto en Turismo y habilitado.
Lugar
(lista: Todo Iglesia / Angualasto / Las Flores / Rodeo)
Llegás
(campo: fecha)
Te vas
(campo: fecha)
¿Cuántas personas?
[ Uno menos ]
2
[ Uno más ]
¿Qué buscás?
[ Todo ]
[ Cabaña ]
[ Hostería u hotel ]
[ Habitación ]
[ Camping ]
[ ] Con entrada accesible
4 lugares para 2 personas
[ Cabañas de ejemplo · Cabaña para 4 personas · Rodeo · $ 60.000 por noche · Las 4 verificaciones al día ] → Un alojamiento
[ Camping de ejemplo · Lugar para carpa, con baño y fogón · Las Flores · $ 8.000 por persona · Las 4 verificaciones al día ] → Un alojamiento
[ Casa de familia de ejemplo · Habitación para 2 personas · Angualasto · $ 25.000 por noche · En pausa: venció la habilitación ] → Un alojamiento
[ Hostería de ejemplo · Habitación para 3 personas, con desayuno · Las Flores · $ 48.000 por noche · Las 4 verificaciones al día ] → Un alojamiento
En orden alfabético. Nadie paga para aparecer primero.
Antes de mandar plata
- Pedí el lugar desde acá y esperá que te acepten.
- La seña se arregla con el teléfono que aparece acá, no con otro.
- Si el precio es mucho más bajo que lo normal, desconfiá.
[ Qué comprobamos ] → Qué comprobamos
¿Hospedás gente?
Sumalo gratis. No cobramos comisión.
[ Sumar mi alojamiento ] → Sumar mi alojamiento
[ Ya lo tengo cargado ] → Mi alojamiento

(si falta algo o hay un error, uno por vez)
La salida tiene que ser después de la llegada.

(al elegir las fechas)
Del {llegada} al {salida}, 3 noches. Si queda lugar, te lo dice quien hospeda.

(si no hay ninguno con esos filtros)
0 lugares para 4 personas
No hay nada con eso
Puede haber lugares que nadie cargó. No quiere decir que no existan.
[ Sacar los filtros ]
[ Anotar que hace falta ] → Lo que hace falta
```

### Un alojamiento

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-alojamiento)

**Para qué:** decidir si conviene pedir lugar, separando lo comprobado de lo que cuenta quien hospeda.

**Cómo se comporta:**

- Cada verificación lleva su fecha.
- La seña y la cancelación son condiciones de quien hospeda y se leen antes de pedir.
- La ubicación es aproximada hasta que aceptan el pedido.

**Aceptación:**

- El servidor no manda la dirección ni el teléfono sin un pedido aceptado.
- Con la ficha en pausa no se puede pedir lugar, tampoco pidiéndoselo directo al servidor.
- La salida tiene que ser posterior a la llegada.

**Textos, en orden:**

```text
[ Dónde quedarse ] → Dónde quedarse
Cabañas de ejemplo
Cabaña · Rodeo, Iglesia
✓ Las 4 verificaciones al día
Qué comprobamos
Inscripción en Turismo | comprobada el 2 dic
Habilitación | vigente hasta el 30 jun 2027
Titular | confirmado el 3 dic
El lugar existe | visto el 5 dic
[ Cómo lo comprobamos ] → Qué comprobamos
Cómo es
Entran | hasta 4 personas
Precio | $ 60.000 por noche
Llegada | desde las 14
Salida | hasta las 10
Agua caliente | sí
Calefacción | sí, a leña
Entrada accesible | dice que sí
Señal de celular | sin dato
Mascotas | preguntar
Lo cuenta quien hospeda. No lo comprobamos.
Pedir lugar
Llegás
(campo: fecha)
Te vas
(campo: fecha)
¿Cuántas personas?
[ Uno menos ]
2
[ Uno más ]
[ Pedir lugar ]
Hace falta una cuenta. Quien hospeda no ve tu nombre. No se paga acá.
Seña y cancelación
Seña | 30 %, al que hospeda
Si avisás 10 días antes | te la devuelve
Si avisás después | no la devuelve
Son condiciones de quien hospeda. Leelas antes de pedir.
Dónde queda
En Rodeo, a unas 10 cuadras de la plaza.
La dirección exacta la ves cuando te aceptan. Así no se publica qué casas están vacías.
Salió como decía
18 de 19 estadías de los últimos 12 meses.
Lo contestan quienes se quedaron. No hay estrellas.
[ Algo no coincide con lo que dice ] → Algo no coincide

(si falta algo o hay un error, uno por vez)
Poné qué día llegás y qué día te vas.
La salida tiene que ser después de la llegada.

(si una verificación venció)
En pausa
Venció la habilitación el 30 nov.
No se puede pedir lugar hasta que la renueve. Lo que ya estaba aceptado sigue: preguntale a quien hospeda.
[ Ver otros lugares ] → Dónde quedarse

(al elegir las fechas)
3 noches | $ 180.000

(al pedir lugar)
✓ Pedido enviado.
Del 8 ene al 11 ene, 2 personas. Suma $ 180.000.
No mandes plata todavía. Queda firme cuando te aceptan.
[ Ver mi estadía ] → Mi estadía
[ Cambiar las fechas ]
```

### Mi estadía

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-estadia)

**Para qué:** seguir una estadía desde el pedido hasta que termina.

**Cómo se comporta:**

- Quien hospeda tiene un día para contestar. Si no contesta, el pedido se cae solo.
- Al aceptar se ven el teléfono, la dirección y qué hacer con la seña.
- Al cancelar se dice si corresponde que devuelvan la seña, según las condiciones y los días que faltan.
- El documento se muestra al llegar. No se carga en la plataforma.

**Aceptación:**

- El teléfono y la dirección dejan de verse cuando la estadía termina o se cancela.
- Mientras no aceptan, la pantalla dice que no se mande plata.
- La plataforma no recibe, no guarda ni devuelve la seña.

**Textos, en orden:**

```text
[ Mis pedidos ] → Mis pedidos
Mi estadía
Cabañas de ejemplo · Rodeo, Iglesia
Falta que acepten
Tu pedido 52
Llegás | vie 8 ene, desde las 14
Te vas | lun 11 ene, hasta las 10
Personas | 2
Suma | $ 180.000
Seña | $ 54.000
Esperá que te acepten
Tiene hasta mañana a las 14 para contestar. Si no contesta, el pedido se cae solo.
No mandes plata todavía.
[ Cancelar el pedido ]

(al tocar «Cancelar el pedido»)
¿Cancelamos? No perdés nada, todavía no hay seña.
[ Sí, cancelar ]
[ Volver ]

(al confirmar)
Cancelada
✓ Se canceló.
Si habías dado una seña, pedila por teléfono y guardá el recibo.
[ Ver otros lugares ] → Dónde quedarse
[ No me la devuelve ] → Tuve un problema

(cuando la aceptan)
Aceptada
Te aceptaron
Cabañas de ejemplo | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque te aceptaron. Cuando termina, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
Dónde queda
Calle de ejemplo [número], Rodeo.
No la compartas: la casa puede estar vacía otros días.
Para la seña
- Arreglala llamando a ese número. Si te escriben de otro, no pagues.
- Pedí un recibo con el nombre, las fechas y el monto.
- La plataforma no recibe ni guarda plata.
[ Me piden algo raro ] → Algo no coincide
Al llegar
Te van a pedir el documento: es obligatorio para quien hospeda. Mostralo ahí, no lo cargues acá.
[ Cancelar la estadía ]

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(al tocar «Cancelar la estadía»)
Faltan más de 10 días: te tiene que devolver la seña. ¿Cancelamos?
[ Sí, cancelar ]
[ Volver ]

(si no puede)
No puede
No puede esos días
Motivo: ya está ocupado.
[ Elegir otras fechas ] → Un alojamiento
[ Ver otros lugares ] → Dónde quedarse

(cuando termina)
Terminada
✓ Terminó tu estadía.
Contá si era como decía. Son tres preguntas.
[ Contar cómo salió ] → Cómo salió
[ Tuve un problema ] → Tuve un problema
```

### Qué comprobamos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-alojaverif)

**Para qué:** entender qué se comprobó, qué no y cuánto dura.

**Cómo se comporta:**

- Es texto fijo. Usa las mismas palabras que la ficha: «Comprobado», «Dice que sí» y «Sin dato».
- Dice con todas las letras lo que no se comprueba.

**Aceptación:**

- No aparece «seguro», «garantizado» ni «recomendado».
- Los artículos de la ley que cita son los vigentes al publicarla.

**Textos, en orden:**

```text
[ Dónde quedarse ] → Dónde quedarse
Qué comprobamos
Un alojamiento se publica recién cuando pasa las cuatro.
Las cuatro verificaciones
- Está inscripto en Turismo · Buscamos el número en el Registro de Prestadores de Servicios Turísticos de la provincia. La ley lo pide antes de ofrecer.
- Está habilitado · Miramos la habilitación y hasta cuándo vale. Las casas particulares también la necesitan.
- El titular es quien dice ser · El nombre coincide con la inscripción y atiende el teléfono que cargó.
- El lugar existe · Alguien del equipo fue, o lo vio en una videollamada hecha desde ahí.
Cuánto duran
Inscripción y habilitación | hasta su vencimiento
Titular y lugar | 12 meses
Si una vence, la ficha queda en pausa sola y no recibe pedidos.
Qué no comprobamos
- El precio, las comodidades y las fotos.
- Cuántas personas entran.
- Cómo te van a atender.
Eso lo cuenta quien hospeda. Por eso preguntamos cómo salió.
Qué quiere decir cada cosa
✓ Comprobado | lo vimos y decimos cuándo
Dice que sí | lo cuenta quien hospeda
Sin dato | nadie lo cargó
Una distinción o un premio no reemplaza la habilitación.
La norma
Ley provincial 2400-T, artículos 19, 20 y 25.
El turista puede pedir información y presentar quejas en el Ministerio de Turismo y Cultura.
[ Avisar que algo no coincide ] → Algo no coincide
```

### Algo no coincide

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-alojaaviso)

**Para qué:** avisar que un alojamiento no es lo que dice, antes de que otro caiga.

**Cómo se comporta:**

- El motivo se elige de seis. El detalle es opcional.
- Lo mira una persona en 2 días hábiles y puede pausar la ficha mientras averigua.
- La respuesta dice qué hacer si ya mandó plata.

**Aceptación:**

- Quien hospeda no sabe quién avisó.
- Un aviso solo no baja ninguna ficha.
- No se guardan datos de tarjetas ni de cuentas.

**Textos, en orden:**

```text
[ Cabañas de ejemplo ] → Un alojamiento
¿Qué no coincide?
Cabañas de ejemplo · Rodeo, Iglesia
Elegí lo que más se parezca
( ) El lugar no existe o es otro
( ) Me piden plata desde otro teléfono
( ) Usan las fotos de otro lugar
( ) No es como dice
( ) No me dejaron entrar y no dijeron por qué
( ) Otra cosa
Contá qué viste (opcional)
Sin nombres, teléfonos ni datos de tarjetas.
(campo)
[ Avisar ]
Quien hospeda no sabe quién avisó.

(si falta algo o hay un error, uno por vez)
Elegí qué no coincide.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al avisar)
[ Cabañas de ejemplo ] → Un alojamiento
✓ Aviso recibido.
Lo mira una persona en 2 días hábiles. Si hay riesgo de estafa, puede pausar la ficha mientras averigua.
Si ya mandaste plata
- Guardá los mensajes y el comprobante.
- Hablá con tu banco o billetera cuanto antes.
- Hacé la denuncia en la comisaría o en la fiscalía.
La plataforma no puede recuperar la plata.
[ Ver otros lugares ] → Dónde quedarse
```

### Sumar mi alojamiento

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-alojasumar)

**Para qué:** cargar un alojamiento con lo necesario para comprobarlo.

**Cómo se comporta:**

- Son tres pasos y se puede volver sin perder lo escrito.
- La dirección no se publica. «Cómo se ubica» sí.
- Sin los papeles, lo cargado queda guardado sin publicar.

**Aceptación:**

- Con una habilitación vencida no se puede mandar.
- Las dos casillas del final no vienen marcadas.
- Hasta que pasan las cuatro verificaciones, no lo ve nadie más.

**Textos, en orden:**

```text
[ Dónde quedarse ] → Dónde quedarse
Paso 1 de 3
¿Qué ofrecés?
Tipo
[ Cabaña o casa ]
[ Hostería u hotel ]
[ Habitación en mi casa ]
[ Camping ]
¿Cómo se llama?
(campo)
Ej.: Cabañas de ejemplo.
¿Cuántas personas entran?
[ Uno menos ]
2
[ Uno más ]
Precio (opcional)
(campo)
Si lo dejás vacío, se ve «Precio a consultar».
¿Precio de qué?
[ La noche ]
[ Por persona ]
¿Qué tiene?
[ ] Agua caliente
[ ] Calefacción
[ ] Cocina
[ ] Entrada accesible
[ ] Matafuego y botiquín
Lo que no marques se ve como «Sin dato».
[ Seguir ]

(si falta algo o hay un error, uno por vez)
Elegí qué tipo es.
Decí cómo se llama, con al menos 3 letras.
Poné la dirección. No se publica.
Poné un teléfono con característica.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Revisá el precio. Escribilo así: 1500 o 1.500,50
Elegí el lugar.
Poné el número de inscripción en Turismo.
Poné el número de habilitación.
Poné hasta cuándo vale la habilitación.
Esa habilitación está vencida.
Marcá que sos el titular o tenés permiso.
Marcá que podés mostrar el lugar.

(paso 2)
[ Dónde quedarse ] → Dónde quedarse
Paso 2 de 3
¿Dónde queda?
Lugar
(lista: Elegí / Angualasto / Las Flores / Rodeo)
Dirección
(campo)
No se publica. La ve quien vos aceptes.
Cómo se ubica
(campo)
Esto sí se ve. Ej.: a 10 cuadras de la plaza.
Teléfono
(campo)
Lo ve quien vos aceptes, hasta que termina la estadía.
[ Seguir ]
[ Volver ]

(paso 3)
[ Dónde quedarse ] → Dónde quedarse
Paso 3 de 3
Los papeles
Número de inscripción en Turismo
(campo)
Del Registro de Prestadores de Servicios Turísticos.
Número de habilitación
(campo)
Vence el
(campo: fecha)
[ ] Soy el titular o tengo permiso para cargarlo.
[ ] Puedo mostrar el lugar, en persona o por videollamada.
[ Mandar a comprobar ]
[ Todavía no los tengo ]
[ Volver ]

(al mandarlo)
[ Dónde quedarse ] → Dónde quedarse
✓ Mandado. Ahora lo comprobamos.
Todavía no lo ve nadie. Te contestamos en 5 días hábiles.
[ Ver cómo va ] → Mis verificaciones

(al tocar «Todavía no los tengo»)
[ Dónde quedarse ] → Dónde quedarse
Quedó guardado, sin publicar
La ley pide la inscripción y la habilitación antes de ofrecer. Cuando las tengas, seguís desde acá.
[ Cómo ponerme en regla ] → Ponerme en regla
[ Ya los tengo ]
```

### Mis verificaciones

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-alojapapeles)

**Para qué:** saber qué verificación falta y qué hacer con cada una.

**Cómo se comporta:**

- Se elige el día y la forma de mostrar el lugar: en persona o por videollamada.
- Si algo no coincide, dice qué, y se puede corregir o pedir que lo mire otra persona.
- Se avisa 30 días antes de que venza una.

**Aceptación:**

- Quien hace la segunda revisión no es quien hizo la primera.
- Al vencer una verificación, la ficha queda en pausa ese día, sin que nadie haga nada.
- La videollamada no se graba.

**Textos, en orden:**

```text
[ Mi alojamiento ] → Mi alojamiento
Mis verificaciones
Cabañas de ejemplo · Rodeo, Iglesia
Faltan 2 de 4
Cómo va
- ✓ Inscripción en Turismo · Listo · 2 dic
- ✓ Habilitación · Listo · 2 dic
- ● Titular · Ahora · te vamos a llamar
- ○ El lugar existe · Falta
Se publica cuando están las cuatro.
Mostrar el lugar
¿Cuándo te queda bien?
[ Jueves 17 dic ]
[ Viernes 18 dic ]
[ Lunes 21 dic ]
[ En persona ]
[ Por videollamada ]
[ Confirmar el día ]

(si falta algo o hay un error, uno por vez)
Elegí un día.
Elegí cómo lo mostrás.
Poné el número.
Poné hasta cuándo vale.
Esa fecha ya pasó.

(al confirmar el día)
✓ Anotado. Si no podés, cambialo hasta el día antes.

(con las cuatro al día)
[ Mi alojamiento ] → Mi alojamiento
Mis verificaciones
Cabañas de ejemplo · Rodeo, Iglesia
Publicado
Las cuatro al día
Inscripción en Turismo | comprobada el 2 dic
Habilitación | vigente hasta el 30 jun 2027
Titular | confirmado el 3 dic
El lugar existe | visto el 5 dic
Te avisamos 30 días antes de que venza una.
[ Ver mi ficha ] → Un alojamiento

(si una no coincide)
[ Mi alojamiento ] → Mi alojamiento
Mis verificaciones
Cabañas de ejemplo · Rodeo, Iglesia
Sin publicar
Una no coincide
Inscripción en Turismo: el número es de otro alojamiento.
Revisado el 14 dic.
Número correcto
(campo)
[ Mandar de nuevo ]
¿No estás de acuerdo?
Pedí que lo mire otra persona. Contesta en 5 días hábiles.
[ Pedir otra revisión ]

(al mandarla de nuevo)
[ Mi alojamiento ] → Mi alojamiento
Mis verificaciones
Cabañas de ejemplo · Rodeo, Iglesia
En revisión
✓ Mandado. Lo comprobamos en 5 días hábiles.
[ Volver a mi alojamiento ] → Mi alojamiento

(al tocar «Pedir otra revisión»)
¿La pedimos? La ficha sigue sin publicarse mientras tanto.
[ Sí, pedir otra revisión ]
[ Volver ]

(si una venció)
[ Mi alojamiento ] → Mi alojamiento
Mis verificaciones
Cabañas de ejemplo · Rodeo, Iglesia
En pausa
Venció la habilitación
Venció el 30 nov. Tu ficha está en pausa y no recibe pedidos.
Número nuevo
(campo)
Vence el
(campo: fecha)
[ Mandar la renovación ]
[ Cómo renovarla ] → Ponerme en regla

(al confirmar)
✓ Pedida. La mira otra persona.
```

### Mi alojamiento

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-alojagestion)

**Para qué:** contestar pedidos y cerrar fechas.

**Cómo se comporta:**

- Cada pedido dice hasta cuándo se puede contestar.
- «No puedo» lleva un motivo de una lista.
- Un pedido aceptado ocupa sus días solo.

**Aceptación:**

- El nombre de quien pide no aparece en ningún momento.
- No se pueden aceptar dos pedidos para los mismos días en la misma unidad.
- Los días cerrados se ven como ocupados, sin decir por qué.

**Textos, en orden:**

```text
[ Mi comercio ] → Mi comercio
Mi alojamiento
Cabañas de ejemplo · Rodeo, Iglesia
✓ Publicado
[ Pedidos ]
[ Fechas ]
Pedido 52
vie 8 al lun 11 ene · 3 noches
2 personas · $ 180.000
Sin contestar
Contestá hasta mañana a las 14.
[ Aceptar ]
[ No puedo ]
Pedido 49
sáb 2 al dom 3 ene · 1 noche
4 personas · $ 60.000
Aceptado
[ Ya se fueron ]
No ves el nombre hasta que llegan. Al aceptar, ven tu teléfono y la dirección.
[ Mis verificaciones · La primera vence el 30 jun 2027 ] → Mis verificaciones
[ Cómo me fue · Pedidos y estadías ] → Cómo me fue
[ Ver la ficha como la ven ] → Un alojamiento

(si falta algo o hay un error, uno por vez)
Poné desde y hasta qué día.
La fecha de fin tiene que ser después.

(al tocar «Fechas»)
[ Mi comercio ] → Mi comercio
Mi alojamiento
Cabañas de ejemplo · Rodeo, Iglesia
✓ Publicado
[ Pedidos ]
[ Fechas ]
Días ocupados
2 y 3 ene | pedido 49
Cerrar días
Desde
(campo: fecha)
Hasta
(campo: fecha)
[ Cerrar esos días ]
Los días cerrados no se muestran: solo dicen «ocupado».
[ Mis verificaciones · La primera vence el 30 jun 2027 ] → Mis verificaciones
[ Cómo me fue · Pedidos y estadías ] → Cómo me fue
[ Ver la ficha como la ven ] → Un alojamiento

(al tocar «No puedo»)
¿Por qué?
[ Ya está ocupado ]
[ Esos días cierro ]
[ No entran tantas personas ]

(al elegir el motivo)
Dijiste que no

(al tocar «Ya se fueron»)
Terminado

(al cerrar los días)
20 ene al 22 ene | cerrado
```

### Comprobar alojamientos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-alojamientos)

**Para qué:** comprobar un alojamiento punto por punto y atender los avisos.

**Cómo se comporta:**

- Cada verificación se marca aparte: coincide, no coincide o todavía no se vio.
- Si algo no coincide, se escribe qué hay que corregir. Lo lee quien lo cargó.
- Pausar por un aviso se puede deshacer. Las estadías aceptadas siguen.

**Aceptación:**

- Con menos de cuatro «Coincide», el servidor no publica.
- Quien tiene relación con el alojamiento o con otro que compita no lo comprueba.
- Queda registrado con fecha. No se publica quién lo hizo.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Comprobar alojamientos
Nada se publica sin las cuatro.
[ Para comprobar · 1 ]
[ Avisos · 1 ]
Cabañas de ejemplo
Rodeo, Iglesia · cargado el 1 dic · contestar hasta el 21 dic
Cabaña, hasta 4 personas.
Inscripción en Turismo
N.º [número]. Buscalo en el registro provincial.
[ Coincide ]
[ No coincide ]
[ Todavía no lo vi ]
Habilitación
N.º [número], vence el 30 jun 2027.
[ Coincide ]
[ No coincide ]
[ Todavía no lo vi ]
Titular
Llamá al teléfono cargado y compará el nombre.
[ Coincide ]
[ No coincide ]
[ Todavía no lo vi ]
El lugar existe
Videollamada: viernes 18 dic, a las 11.
[ Coincide ]
[ No coincide ]
[ Todavía no lo vi ]
[ ] No tengo relación con este alojamiento ni con otro que compita.
[ Publicar ]
Queda registrado con fecha. No se publica quién lo hizo.

(si falta algo o hay un error, uno por vez)
Faltan verificaciones. No se puede publicar.
Marcá que no tenés relación.
Contá qué tiene que corregir.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al publicar)
✓ Publicado. Vence con la primera de las cuatro.
[ Ver el siguiente ]
[ Volver ] → Herramientas por rol

(al tocar «Avisos»)
[ Herramientas por rol ] → Herramientas por rol
Comprobar alojamientos
Nada se publica sin las cuatro.
[ Para comprobar · 1 ]
[ Avisos · 1 ]
«Me piden plata desde otro teléfono»
Hostería de ejemplo · Las Flores · avisado hoy
2 avisos en 7 días.
[ Pausar mientras averiguo ]
[ Sigue publicado ]
Pausar se puede deshacer. Las estadías aceptadas siguen.

(al tocar «Pausar mientras averiguo», después de «Avisos»)
✓ En pausa. Le avisamos a quien hospeda y por qué.
[ Deshacer ]

(al tocar «Sigue publicado», después de «Avisos»)
✓ Sigue publicado. Anotá qué averiguaste.
[ Deshacer ]

(al tocar «No coincide»)
¿Qué tiene que corregir?
Lo lee quien lo cargó. Sin nombres.
(campo)
[ Pedir que lo corrija ]

(al pedir la corrección)
✓ Le pedimos que lo corrija.
[ Ver el siguiente ]
[ Volver ] → Herramientas por rol
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor. Hoy no existe ninguna de alojamiento.
- Saber si el registro provincial de prestadores se puede consultar en línea o hay que pedirlo. De eso depende la primera verificación.
- Saber si sigue vigente el decreto 186/81, que limita la seña al 30 % y ordena devolverla con 10 días de aviso. No lo pude comprobar. Mientras tanto son condiciones que pone quien hospeda, y las cifras del dibujo son de ejemplo.
- Decidir quién hace las comprobaciones en cada departamento y con qué tiempo. Sin esas personas, la sección no se abre.
- Guardar la dirección y el teléfono fuera de la ficha pública, igual que en `FICHAS_PANTALLAS_MERCADO.md` §3.
- Un acuerdo con el área de Turismo para derivar quejas, y sus datos de contacto comprobados.
