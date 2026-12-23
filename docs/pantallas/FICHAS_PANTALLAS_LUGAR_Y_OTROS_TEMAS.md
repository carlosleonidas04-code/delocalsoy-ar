# Fichas de las pantallas del lugar y de otros temas

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 4, después de la Ola 3 y de que existan las rutas del servidor que faltan (sección 3).

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 22 pantallas. Localidad, barrio, cuadra, corredor y plaza por sector; agua acumulada, calor, punto de encuentro, residuos y bicicleta. Parten de `ESPECIFICACION_PANTALLAS_PLANIFICACION_ADR090_091.md` (Q1 a Q11), que conserva las decisiones de origen y las rutas a pedir, y suman las que faltaban: Q12 a Q22. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las de `FICHAS_PANTALLAS_PARADAS.md` §1 y las de `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md` §1. Además:

- Localidad, barrio y corredor no tienen estado propio: dicen cuánto se relevó y qué falta.
- Los lugares no se comparan ni se ordenan por necesidad.
- No se dice que un punto, un recorrido o un cruce sea seguro.
- No se publican temperaturas, alertas ni consejos de salud, y no se dice si el agua es potable.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice adónde lleva. `( )` es una opción única y `[ ]`, una que se suma a otras.
- `|` separa lo que va en la misma línea.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo.
- `{…}` se completa con el dato.

Lugares, fechas, cantidades y propuestas son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

Los códigos con P (P1 a P13) están en `FICHAS_PANTALLAS_PARADAS.md`; los demás, en la ficha de su tema.

### Q1 · Localidad

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q1-localidad)

**Para qué:** ver qué se relevó y qué falta en una localidad.

**Cómo se comporta:**

- Suma lo de sus barrios y no tiene estado propio.
- Los barrios van por orden alfabético, nunca por necesidad.
- Dice qué hay o no hay. No compara con una cantidad ideal.

**Aceptación:**

- Lo que no se relevó dice «Sin dato» y no baja ninguna cifra.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Localidad
Localidad de ejemplo
Departamento de ejemplo · Distrito de ejemplo · Localidad
La localidad suma lo de sus barrios y no tiene estado propio. Acá se ve lo que se relevó y lo que falta. No se ordenan barrios ni localidades por carencia.
Cobertura | 48 de 312 cuadras
3 de 7 barrios tienen relevamiento. Último relevamiento: 12 dic. Lo que no se relevó es «sin dato», no «sin problemas».
Qué hay, según lo relevado
Decimos si hay o no hay. No comparamos con una cantidad ideal.
Caminar: vereda continua | 31 de 48 cuadras
Pedalear: bicisenda continua | ▲ Ausente en 9 de 12
Descansar: sombra y asientos | Parcial
Ver y ser visto: luz peatonal | Parcial
Agua e higiene | Sin dato en 5 de 6 espacios
Jugar y moverse | Sin dato
Orientarse: señalización | Parcial
Barrios y parajes
En orden alfabético. No es un orden de necesidad.
[ Barrio A · ◐ En parte ] → Q13
[ Barrio B · ◌ Sin relevar ] → Q13
[ Barrio C · ● Relevado ] → Q13
[ Paraje D (rural) · Pocos vecinos ] → Q13
En un paraje casi todas las cifras dicen «pocos vecinos». Lo que hay en el lugar (bancos, luces, rampas) sí se muestra, porque no es un dato de personas. Todos abren el mismo barrio de ejemplo.
Dónde intervenir primero lo decide una persona con mandato. La plataforma muestra lo relevado y lo que falta, y no ordena.
[ Ver propuestas de esta localidad ] → G5
```

### Q13 · Barrio o paraje

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q13-barrio)

**Para qué:** ver los temas y las cuadras de un barrio.

**Cómo se comporta:**

- Las cuadras van en el orden de las calles.
- En un paraje se usan tramos de camino entre referencias, en lugar de cuadras.
- Un tema sin nada relevado dice «Sin dato» y se puede abrir igual.

**Aceptación:**

- No hay ninguna comparación con otros barrios.

**Textos, en orden:**

```text
[ Volver ] → Q1
Barrio
Barrio A
Localidad de ejemplo · Distrito de ejemplo
Cobertura | 19 de 60 cuadras
Último relevamiento: 12 dic. Lo que falta es «sin dato», no «sin problemas».
Por tema, según lo relevado
[ Veredas · 19 cuadras ] → V2
[ Paradas · 3 paradas ] → P1
[ Sombra · 12 cuadras ] → S1
[ Luz · 14 cuadras ] → I1
[ Agua acumulada · 6 cuadras ] → Q14
[ Residuos · 8 cuadras ] → Q10
[ Ruido · Sin dato ] → R1
[ Plazas y parques · 1 plaza ] → E0
Cuadras
En el orden de las calles, no por necesidad.
[ Calle A, del 1 al 2 · ◐ En parte ] → Q2
[ Calle A, del 2 al 3 · ◌ Sin relevar ] → Q2
[ Calle A, del 3 al 4 · ◌ Sin relevar ] → Q2
[ Calle B, del 1 al 2 · ● Relevada ] → Q2
[ Calle B, del 2 al 3 · ◌ Sin relevar ] → Q2
[ Calle B, del 3 al 4 · ◐ En parte ] → Q2
[ Pasaje 1 · ◌ Sin relevar ] → Q2
[ Pasaje 2 · ◐ En parte ] → Q2
Se muestran 8 de ejemplo.
[ Ver propuestas de este barrio ] → G5
[ Elegir otro barrio ] → Q1
No comparamos este barrio con otros. En un paraje, en lugar de cuadras hay tramos de camino entre referencias: un cruce, una escuela, una capilla.
```

### Q2 · Cuadra

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q2-cuadraconvergencia)

**Para qué:** ver todos los temas de una misma cuadra.

**Cómo se comporta:**

- Con 3 temas o más con problema reportado, sugiere proponer las mejoras juntas. Ese número se tiene que poder cambiar sin programar.
- La sugerencia no da prioridad a la cuadra frente a otras.
- El borrador con inteligencia artificial es opcional y sigue las reglas de P11.

**Aceptación:**

- Con 2 temas la sugerencia no aparece.
- No hay índice ni suma de temas.

**Textos, en orden:**

```text
[ Volver ] → Q13
Cuadra
Cuadra de ejemplo
Barrio A · localidad de ejemplo
De qué se compone
2 tramos de vereda · 2 esquinas · 1 parada · 4 árboles cargados · 5 luminarias cargadas. Son los elementos relevados, no el total.
Este lugar tiene problemas reportados en vereda, luz y sombra. Podría convenir proponer las mejoras juntas, para ordenar las obras. Es una sugerencia de forma de trabajo, no una prioridad ni un puntaje. No se compara con otros lugares.
Por tema
[ Vereda · ▲ Con problema ] → V1
[ Luz · ▲ Con problema ] → I1
[ Sombra y árboles · ▲ Con problema ] → S1
[ Agua acumulada · Sin dato ] → Q14
[ Ruido · Pocos vecinos ] → R1
[ Carteles, cables y señales · ○ Sin problema reportado ] → C1
[ Residuos · Sin dato ] → Q10
«Sin problema reportado» no significa «sin problema». Cada tema abre su propio ejemplo.
[ Proponer mejoras para esta cuadra ] → Q5
[ Ver propuestas para esta cuadra (1) ] → Q12
[ Pedir un borrador a la IA · Opcional ] → P11
El borrador sale rotulado «asistido por IA, sin revisar» y una persona lo revisa antes de publicarlo.
La sugerencia aparece con 3 temas o más con problema reportado; ese número se puede ajustar.
```

### Q5 · Armar mejoras para la cuadra

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q5-paquete)

**Para qué:** juntar varias mejoras en una sola propuesta, con un orden sugerido.

**Cómo se comporta:**

- El orden es fijo: agua y lo que va bajo el suelo, piso, luz y postes, verde, uso. Se muestra como sugerencia a revisar.
- Los choques entre mejoras se señalan; la plataforma no los resuelve.
- Cada parte se puede presentar por separado. Una frenada no frena a las demás.

**Aceptación:**

- Quien reportó en varios temas cuenta una sola vez en el respaldo.

**Textos, en orden:**

```text
[ Volver ] → Q2
Proponer
Armar mejoras para la cuadra
Cuadra de ejemplo · Barrio A · varias mejoras en una sola propuesta
Borrador | Orden de obra: a revisar
Propuesta, no compromiso. El orden de obra es una sugerencia que todavía no revisó una persona técnica. Cada parte conserva su ficha, su responsable «a confirmar» y su efecto sobre el acceso.
1 · Agua y lo que va bajo el suelo
Desagüe pluvial en la esquina
Va antes: lo que se rompe después arruina lo hecho encima.
2 · Piso
Reparación del piso · Rampa en esquina
▲ Norma pendiente
Va antes de ubicar postes, árboles y asientos.
3 · Luz y postes
Luminaria adicional en zona oscura
Conviene ubicarlos antes de plantar.
4 · Verde
Plantación de un árbol en la vereda
▲ Fuente de agua sin confirmar
Necesita agua y un lugar ya definido.
5 · Uso
Asiento en la parada
Se apoya en todo lo anterior.
Conflictos a resolver
Árbol y luminaria: la copa podría tapar la luz.
Rampa y acequia: puede interferir con el desagüe de la esquina.
Poste y paso libre: revisar si el poste angosta el paso.
La plataforma los señala y no los resuelve: lo hace quien revisa o ejecuta.
Elevar por partes
Piso | No se puede elevar
Luz | ✓ Se puede elevar
Verde | No se puede elevar
Una parte frenada no impide elevar las demás. Cada parte va a su organismo, que sigue «a confirmar».
Respaldo
Respaldo en construcción
Se cuenta por lugar, una vez por vecino, aunque haya reportado en varios temas.
[ Publicar como propuesta comunitaria ] → Q12
[ Guardar borrador (solo lo ves vos) ] → G2
```

### Q12 · Mejoras de la cuadra, publicadas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q12-paquetepublicado)

**Para qué:** leer una propuesta con varias mejoras y sumarse a toda.

**Cómo se comporta:**

- Para sumarse hay que marcar que se vive o se pasa por la cuadra. Lo declara la persona y no se guarda su ubicación.
- Uno se suma a la propuesta entera, no a cada parte.

**Aceptación:**

- Sin marcar que vive o pasa por ahí, el botón explica qué falta.

**Textos, en orden:**

```text
[ Volver ] → Q2
Propuesta
Mejoras para esta cuadra
Propuesta de una vecina o un vecino · Cuadra de ejemplo · Barrio A
● Comunitaria | Todavía no elevada
Propuesta, no compromiso. Junta 5 mejoras en una sola propuesta. Nadie está obligado a ejecutarla y no es un reclamo formal.
Por qué
La vereda está rota, de noche no se ve y no hay sombra. Conviene ordenar las obras para no romper dos veces.
Evidencia
Vereda | ▲ Con problema
Iluminación | ▲ Con problema
Sombra y arbolado | ▲ Con problema
Cada tema tiene sus reportes. No se suman en un puntaje.
[ Ver la cuadra ] → Q2
Qué incluye, en orden
El orden es una sugerencia. Falta que lo revise una persona técnica.
1 · Agua · Desagüe para el agua de lluvia en la esquina · Sin revisar
2 · Piso · Reparación del piso y rampa en la esquina · ▲ Falta revisar la norma
3 · Luz · Luminaria nueva en una zona oscura · ✓ Se puede elevar
4 · Verde · Plantación de un árbol en la vereda · ▲ Agua sin confirmar
5 · Uso · Asiento en la parada · Sin revisar
Se puede presentar por partes
Lo que está frenado no frena a lo demás. Cada parte va al organismo que corresponda, todavía a confirmar. La plataforma no envía nada por su cuenta.
Respaldo vecinal
◐ Respaldo en construcción
Pocos vecinos se sumaron. Con 3 vecinos distintos pasa a «con respaldo vecinal». Con 5 o más se muestra la cifra. Contás una sola vez, aunque hayas reportado varios temas.
[ ] Vivo o paso por esta cuadra: Lo declarás vos. No se guarda tu ubicación.
[ Sumarme a esta propuesta ]
Te sumás a la propuesta entera. Es una señal de apoyo, no un voto. Podés retirarte cuando quieras. Es una vez por persona y con cuenta completa.
[ Ver cómo sigue ] → Q6

(si falta algo o hay un error, uno por vez)
Para sumarte, marcá si vivís o pasás por esta cuadra.

(al tocar «Sumarme a esta propuesta»)
✓ Te sumaste. Tu nombre no se muestra.
[ Retirarme ]
```

### Q6 · Seguimiento de esas mejoras

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q6-seguimientopaquete)

**Para qué:** ver qué pasó con cada parte de la propuesta.

**Cómo se comporta:**

- Una línea de tiempo por pedido, con las reglas de P9.
- Un tema pasa a «Mejorada» cuando se comprueba en el lugar, no cuando se hace la obra.

**Aceptación:**

- Un hecho sin comprobante no aparece.

**Textos, en orden:**

```text
[ Volver ] → Q12
Seguimiento
Seguimiento del paquete
Cuadra de ejemplo · Barrio A
Una línea de tiempo por paquete, con una sublínea por pedido. Solo hechos con fecha y comprobante.
Pedido 1 · Luz | En curso
Elevada | ✓ 3 mar
Recibida | ✓ 10 mar
Programada | ◌ Sin registro
Hace 41 días sin novedades. Podés sugerir que se repita.
Pedido 2 · Piso | Sin elevar
Bloqueado por norma pendiente de revisión técnica. Cuando se confirme, se puede elevar sin esperar a las otras partes.
Pedido 3 · Verde | Sin elevar
Bloqueado: fuente de agua sin confirmar.
Cómo cambia el estado del lugar
Cada tema pasa a «mejorada» solo cuando se verifica en el lugar lo que lo atiende. Que una obra esté «ejecutada» no alcanza.
Iluminación | ▲ Con problema
Vereda | ▲ Con problema
Sombra | ▲ Con problema
[ Sugerir que se repita el pedido 1 ]
La plataforma no envía nada a ningún organismo por su cuenta. Los hechos no se borran: una corrección se suma como hecho nuevo.

(al tocar «Sugerir que se repita el pedido 1»)
✓ Sugerencia registrada.
```

### Q4 · Plaza por sector

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q4-espacioverde)

**Para qué:** ver la misma plaza de E1, ordenada por sectores.

**Cómo se comporta:**

- Los sectores son juegos, estar y sombra, deporte, y accesos y bordes.
- Los datos son los mismos que en E1: las dos pantallas nunca dicen cosas distintas.
- «Uso este espacio» lo declara cada persona, sin ubicación ni horarios.

**Aceptación:**

- No se reportan personas ni grupos como problema.

**Textos, en orden:**

```text
[ Volver ] → E1
Plaza
Plaza de ejemplo, por sector
La usan vecinos de Barrio A y Barrio C, según lo que contaron · Quién la mantiene: a confirmar
Sin puntaje, sin estrellas y sin comparar con otras plazas. Lo que no hay se muestra como «no hay, según lo relevado».
Juegos | ◐ En parte
Juegos infantiles | ▲ Con problema reportado
Sombra, a la tarde | ▲ Con problema reportado
Juegos inclusivos | ? Sin dato
Hay una hamaca rota, según pocos vecinos. No evaluamos si un juego es seguro.
Estar y sombra | ◐ En parte
Sombra | ? Sin dato
Asientos | ○ Sin problema reportado
Bebedero o canilla | ? Sin dato
No afirmamos que el agua sea potable: lo informa el organismo responsable, con fuente.
Baño público | Sin dato
Se anota si hay, si está abierto y si se puede entrar sin escalón. Nunca fotos del interior.
Deporte | ? Sin dato
Cancha y aparatos para ejercicio: nadie los miró todavía.
Accesos y bordes | ◐ En parte
2 entradas. No hay rampa, según lo observado, y la senda está levantada cerca de una de ellas. Las veredas de alrededor se miran como cualquier otro tramo.
Usos observados
Juego, descanso, encuentro. Sin horarios ni personas.
[ ] Uso este espacio · Lo declarás vos. Sin ubicación ni recorridos.
No se reportan personas ni grupos como problema en una plaza. Esos reportes se rechazan.
[ Reportar algo de un sector ] → E2a
[ Ver la plaza por tema ] → E1
[ Proponer mejoras para un sector ] → E6
```

### Q14 · Agua acumulada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q14-agua)

**Para qué:** ver dónde se junta agua y de dónde parece venir.

**Cómo se comporta:**

- Agua acumulada, acequia y cuneta van juntas, sin decir que una cause la otra.
- Agua que entra a una casa, personas en peligro o una pérdida de la red se avisan. No se proponen.

**Aceptación:**

- No se señala a quien largó el agua.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Agua
Agua acumulada
Esquina de Calle A y Calle B · y los tramos que llegan ahí
Agua acumulada | ▲ Con problema reportado
6 reportes de 5 vecinos · último dato: 9 dic
De dónde viene, según lo que vieron: lluvia, la mayoría; los demás no lo saben.
Acequia | ▲ Tapada
Según pocos vecinos · 4 dic. Se muestra junto con el agua acumulada, sin afirmar que una cause la otra.
Cuneta | ? Sin dato
Nadie la miró todavía.
[ Reportar agua acumulada ] → Q7
[ Proponer algo por el agua ] → Q15
[ Ver propuestas de este lugar ] → G5
Esto se avisa, no se propone
Agua que entra a una casa o personas en peligro.
Una pérdida de agua de la red: va a la empresa del servicio, a confirmar.
[ Hay riesgo ahora ] → E9
Contá el agua, no a quién la largó. No señalamos a vecinos y no decimos por qué se junta.
```

### Q7 · Reportar agua acumulada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q7-aguaacumulada)

**Para qué:** contar dónde se junta agua.

**Cómo se comporta:**

- Pide de dónde viene y cuándo se vio. La foto es opcional.
- Si hay personas en peligro, el botón cambia y lleva a E9.
- Una pérdida de la red se deriva y no pasa a ser propuesta.

**Aceptación:**

- El aviso de emergencias aparece apenas se marca que hay personas en peligro.

**Textos, en orden:**

```text
[ Volver ] → Q14
Reportar
Reportar agua acumulada
Paso 1 de 3 · En una vereda, una esquina o una cuneta
¿De dónde viene el agua, según lo que ves?
( ) Lluvia
( ) Riego o acequia desbordada
( ) Una pérdida de agua visible: Se avisa a la empresa del servicio, a confirmar
( ) No sé
¿Pasa algo de esto?
[ ] Hay personas en peligro: Entra agua a una casa, no se puede pasar por la calle o alguien quedó atrapado
¿Cuándo lo viste?
[ Hoy ]
[ Esta semana ]
[ Antes ]
[ Sumar una foto fechada (opcional) ]
Sin personas, patentes ni frentes de casas que se puedan reconocer.
[ Siguiente: dónde ] → Reportar, paso 2 (cuando no falta nada)
[ Cancelar ] → Q14
Contá el agua, no a quién la largó. No señalamos a vecinos.

(si falta algo o hay un error, uno por vez)
Elegí de dónde viene el agua, o «no sé».
Elegí cuándo lo viste.

(al marcar «Hay personas en peligro», con role="alert")
Avisá ahora a emergencias. Esta plataforma no es un canal de emergencias y tu reporte puede tardar en leerse.

(con esa marca, en lugar de «Siguiente: dónde», cuando no falta nada)
[ Enviar y ver a quién avisar ] → E9

(al elegir «Una pérdida de agua visible»)
Una pérdida de la red no es una propuesta. Tu reporte se deriva y no prometemos una respuesta.

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]
```

### Q15 · Proponer algo por el agua

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q15-proponeragua)

**Para qué:** armar y publicar una propuesta por el agua acumulada.

**Cómo se comporta:**

- Se comporta como I9.
- Volver a abrir una acequia tapada no se propone acá.

**Aceptación:**

- El piso que deja pasar el agua muestra que falta revisarlo por el suelo y el riesgo.

**Textos, en orden:**

```text
[ Volver ] → Q14
Proponer
Proponer algo por el agua
Esquina de Calle A y Calle B
Qué se sabe de este tramo
Agua acumulada | 5 vecinos
Acequia tapada | ◌ Pocos vecinos
¿Qué proponés?
( ) Desagüe para la lluvia en la esquina: Ficha sin escribir
( ) Limpieza o arreglo de la cuneta: Ficha sin escribir
( ) Cruce de acequia: Ficha sin escribir
( ) Piso que deja pasar el agua: A revisar por el suelo y el riesgo · ficha sin escribir
[ Ver todas las soluciones ] → G7
Por qué lo proponés
(campo: «Contá qué pasa cuando se junta agua»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres de personas ni de comercios, teléfonos ni direcciones.
Quién decide y ejecuta | A confirmar
Plazo y costo | Sin dato
Volver a abrir una acequia tapada no entra acá: es otra decisión, con otros responsables.
Propuesta, no compromiso. Se ve como «una vecina o un vecino», nunca con tu nombre. Nadie queda obligado a cumplirla y no es un reclamo formal.
[ Publicar como propuesta comunitaria ]
[ Guardar borrador (solo lo ves vos) ] → G2
Con cuenta completa.

(si falta algo o hay un error, uno por vez)
Elegí qué proponés.
Contá por qué lo proponés, con al menos 10 letras.

(al publicar)
✓ Tu propuesta ya se puede ver.
{la opción elegida}
{texto}
● Comunitaria | Todavía no elevada
Otros vecinos se pueden sumar. Como la armaste vos, la revisa otra persona.
[ Ver lo que seguís ] → G2
[ Volver a agua ] → Q14
```

### Q8 · Calor

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q8-calor)

**Para qué:** ver dónde hay sombra, agua y asiento a la hora de más calor.

**Cómo se comporta:**

- Cada tramo dice cuáles de las tres cosas tiene. No compara tramos.
- Los estudios se citan con fuente y fecha, y los carga una persona revisora.

**Aceptación:**

- No se publican temperaturas, mapas de calor, alertas ni consejos de salud.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Calor
Dónde repararse del calor
Corredor de ejemplo · lugares con sombra, agua y asiento a la hora de más calor
No medimos ni publicamos temperaturas ni mapas de calor. Tampoco decimos que un lugar «es fresco». Solo mostramos lo que se observó.
Dónde coinciden
Tramo 1 | ✓ Sombra, agua y asiento
Tramo 2 | ◐ Sombra y asiento
Tramo 3 | ▲ Ninguno de los tres
Tramo 4 | ? Sin dato
Es lo que contaron los vecinos. No compara un tramo con otro.
Quién lo siente más
Cómo ayudaría la sombra que no es de árboles, según su ficha de ejemplo.
Personas mayores | ▲ A revisar
Niñez | Sin dato
Quienes trabajan en la calle | Sin dato
Estudios sobre el calor
Si hay estudios del Gran San Juan, se citan con fuente y fecha. No son datos propios.
Fuente: a cargar por una persona revisora
Alertas y consejos de salud
Esta plataforma no emite alertas de calor ni consejos de salud. Mirá al servicio meteorológico y a la autoridad sanitaria (a confirmar).
[ Contar qué hay en un tramo ] → Q16
[ Proponer algo por el calor ] → Q17
[ Ver propuestas de este lugar ] → G5
```

### Q16 · Contar dónde hay reparo del calor

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q16-contarcalor)

**Para qué:** contar qué hay en un tramo para repararse del calor.

**Cómo se comporta:**

- «No hay ninguna de las tres» desmarca las otras.
- Lo que no se marca queda «Sin dato», no «No hay».

**Aceptación:**

- No se puede enviar con «No hay ninguna» y otra opción marcadas a la vez.

**Textos, en orden:**

```text
[ Volver ] → Q8
Reportar
Contar dónde hay reparo del calor
Paso 1 de 3 · En las horas de más calor
¿Qué hay en este lugar? Podés marcar varias
[ ] Hay sombra donde se camina o se espera
[ ] Hay agua para tomar: Un bebedero o una canilla de donde sale agua
[ ] Hay dónde sentarse
[ ] No hay ninguna de las tres
Lo que no marques queda «sin dato», no «no hay».
¿Cuándo lo viste?
[ Hoy ]
[ Esta semana ]
[ Antes ]
[ Sumar una foto fechada (opcional) ]
Sin personas, patentes ni frentes de casas que se puedan reconocer.
[ Siguiente: dónde ] → V4 (cuando no falta nada)
[ Cancelar ] → Q8
No medimos temperatura ni decimos si el agua es potable.

(si falta algo o hay un error, uno por vez)
Marcá al menos una opción.
Elegí cuándo lo viste.

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]
```

### Q17 · Proponer algo por el calor

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q17-proponercalor)

**Para qué:** armar y publicar una propuesta por el calor.

**Cómo se comporta:**

- Se comporta como I9.
- Plantar un árbol se hace desde S4, porque pide decir de dónde sale el agua.

**Aceptación:**

- El puesto de agua dice que hace falta que llegue la red.

**Textos, en orden:**

```text
[ Volver ] → Q8
Proponer
Proponer algo por el calor
Corredor de ejemplo · tramo 3
Qué se sabe de este tramo
Sombra, agua y asiento | ▲ Ninguno de los tres
Según pocos vecinos. Se puede proponer igual, y la propuesta lo va a decir.
¿Qué proponés?
( ) Sombra que no es de árboles: En una parada o una plaza · ficha sin escribir
( ) Puesto de agua en el corredor: Hace falta que llegue la red de agua · ficha sin escribir
( ) Materiales que juntan menos calor: A revisar · ficha sin escribir
[ Ver todas las soluciones ] → G7
Por qué lo proponés
(campo: «Contá qué falta en ese lugar a la hora de más calor»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres de personas ni de comercios, teléfonos ni direcciones.
Quién decide y ejecuta | A confirmar
Plazo y costo | Sin dato
Para plantar un árbol, usá la propuesta de sombra: pide decir de dónde sale el agua.
[ Proponer plantar un árbol ] → S4
Propuesta, no compromiso. Se ve como «una vecina o un vecino», nunca con tu nombre. Nadie queda obligado a cumplirla y no es un reclamo formal.
[ Publicar como propuesta comunitaria ]
[ Guardar borrador (solo lo ves vos) ] → G2
Con cuenta completa.

(si falta algo o hay un error, uno por vez)
Elegí qué proponés.
Contá por qué lo proponés, con al menos 10 letras.

(al publicar)
✓ Tu propuesta ya se puede ver.
{la opción elegida}
{texto}
● Comunitaria | Todavía no elevada
Otros vecinos se pueden sumar. Como la armaste vos, la revisa otra persona.
[ Ver lo que seguís ] → G2
[ Volver a calor ] → Q8
```

### Q9 · Punto de encuentro oficial

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q9-puntoencuentro)

**Para qué:** ver un punto publicado por un organismo y cómo está lo que lo rodea.

**Cómo se comporta:**

- Un punto se muestra solo con fuente oficial y fecha.
- Durante un sismo se suspenden los resúmenes públicos de la zona hasta que una persona los reactive.
- Acá no se proponen obras.

**Aceptación:**

- Ningún texto dice que el punto es seguro.
- Los reportes de grietas o daños en edificios no se publican: se derivan.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Punto de encuentro
Punto de encuentro
Ejemplo de un punto publicado por un organismo oficial
Origen del dato | Dato del organismo
Organismo: a confirmar · fecha de publicación: de ejemplo. Si no hay una fuente oficial, este punto no se muestra.
Nunca decimos que este punto es seguro. La plataforma no evalúa edificios, estructuras ni suelos, y no marca «zonas seguras» por su cuenta.
Alrededor del punto
Lo que cualquiera puede ver desde la vereda. No miramos edificios.
Hay señal | ✓ Sí
Entrada | ▲ Tapada
Luz | ? Sin dato
Si algo tapa la entrada, se deriva al organismo, a confirmar.
[ Contar cómo está ] → Q18
Material de preparación
Solo de fuentes oficiales, citado, sin texto propio ni de la IA.
Sin fuente cargada
Así se ve si ocurre un sismo
Seguí las indicaciones del canal oficial.
Mientras dure el evento, se suspenden los resúmenes públicos de reportes de la zona hasta que la persona responsable los reabra. Esta plataforma no es un canal de emergencia.
No se publican reportes de grietas o daños en edificios: se derivan al canal oficial, para no generar alarma ni exponer viviendas.
Acá no se proponen obras.
```

### Q18 · Contar cómo está el punto de encuentro

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q18-contarpunto)

**Para qué:** contar lo que se ve desde la vereda.

**Cómo se comporta:**

- «Está todo a la vista» desmarca las otras opciones.
- Si algo tapa la entrada, además se deriva al organismo.

**Aceptación:**

- No hay opción para contar daños en edificios.

**Textos, en orden:**

```text
[ Volver ] → Q9
Reportar
Contar cómo está el punto de encuentro
Punto de encuentro de ejemplo · solo lo que se ve desde la vereda
¿Qué viste? Podés marcar varias
[ ] No está el cartel, o no se lee
[ ] Algo tapa la entrada: Un vehículo, escombros, una reja cerrada
[ ] De noche no hay luz
[ ] Está todo a la vista: cartel, entrada y luz
No cuentes grietas ni daños en edificios: eso va al canal oficial, a confirmar. Acá nunca decimos si el punto es seguro.
¿Cuándo lo viste?
[ Hoy ]
[ Esta semana ]
[ Antes ]
[ Sumar una foto fechada (opcional) ]
Solo el espacio público. Sin personas, patentes ni frentes de casas.
[ Enviar ]
[ Cancelar ] → Q9

(si falta algo o hay un error, uno por vez)
Marcá al menos una opción.
Elegí cuándo lo viste.

(al enviar)
✓ Gracias, quedó anotado.
Se suma a la ficha con su fecha. Si algo tapa la entrada, además se deriva al organismo, a confirmar. Tu nombre no se muestra.
[ Volver a la ficha ] → Q9
[ Ver lo que seguís ] → G2

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]
```

### Q10 · Residuos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q10-residuos)

**Para qué:** ver dónde se acumulan residuos y qué falta.

**Cómo se comporta:**

- Las 4 cosas que se miran: residuos acumulados, contenedores, restos de poda y escombro, y limpieza.
- Los residuos peligrosos, la quema, los animales muertos y lo que tapa un desagüe se avisan. No se proponen.
- Días de recolección y puntos de reciclaje se muestran solo si los publica el municipio.

**Aceptación:**

- No se señala a personas, casas, comercios ni patentes.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Residuos
Residuos
Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
No señalamos a quien deja residuos. Ni personas, ni casas, ni comercios, ni patentes. Un reporte que apunta a alguien se rechaza.
Residuos acumulados | ▲ Con problema reportado
6 reportes de 5 vecinos · bolsas y montículo · último dato: 11 dic
Contenedores | ? Sin dato
Si hay, y si están llenos, rotos o desbordados.
Restos de poda y escombro | ◌ Datos insuficientes
En vereda o espacio público.
Limpieza | ○ Sin problema reportado
Observada con fecha. No quiere decir que esté limpio hoy.
Esto se avisa, no se propone
Residuos de salud o peligrosos
Animales muertos
Quema de residuos o humo
Residuos que tapan un desagüe durante una lluvia
Canal municipal o de emergencias, a confirmar. No manipules residuos peligrosos.
Datos del municipio
Días de recolección | Sin dato
Puntos de reciclaje | Sin dato
Si el municipio los publica, se muestran como «dato del organismo».
[ Reportar residuos ] → Q19
[ Proponer algo por los residuos ] → Q20
[ Ver propuestas de este lugar ] → G5
Las fotos no pueden mostrar personas, patentes ni fachadas identificables. Los baldíos privados quedan fuera.
```

### Q19 · Reportar residuos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q19-contarresiduos)

**Para qué:** contar qué hay y dónde.

**Cómo se comporta:**

- Las opciones de riesgo van aparte. Si se marca una, el botón cambia y lleva a E9.
- Los baldíos privados quedan afuera.

**Aceptación:**

- Un reporte con riesgo no aparece en la ficha como reporte común.

**Textos, en orden:**

```text
[ Volver ] → Q10
Reportar
Reportar residuos
Paso 1 de 3 · En la vereda, una esquina, una plaza o un corredor
¿Qué ves? Podés marcar varias
[ ] Bolsas o basura suelta
[ ] Un montón o mucha cantidad
[ ] Un contenedor lleno, roto o desbordado
[ ] No hay contenedor
[ ] Restos de poda o escombro
¿Ves algo de esto? Es un riesgo
[ ] Residuos de salud o peligrosos
[ ] Un animal muerto
[ ] Se está quemando basura
[ ] Tapan un desagüe y está lloviendo
¿Cuándo lo viste?
[ Hoy ]
[ Esta semana ]
[ Antes ]
[ Sumar una foto fechada (opcional) ]
Sin personas, patentes ni frentes de casas. Contá qué hay, no quién lo dejó. Los baldíos privados quedan afuera.
[ Siguiente: dónde ] → Reportar, paso 2 (cuando no falta nada)
[ Cancelar ] → Q10

(si falta algo o hay un error, uno por vez)
Marcá al menos una opción.
Elegí cuándo lo viste.

(al marcar cualquiera de las cuatro opciones de riesgo)
Alejate y no toques nada. Tu reporte se deriva y no pasa a ser una propuesta.

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]

(con una opción de riesgo, en lugar de «Siguiente: dónde», cuando no falta nada)
[ Enviar y ver a quién avisar ] → E9
```

### Q20 · Proponer algo por los residuos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q20-proponerresiduos)

**Para qué:** armar y publicar una propuesta por los residuos.

**Cómo se comporta:**

- Se comporta como I9.
- La jornada de limpieza es solo para residuos comunes y con protección.

**Aceptación:**

- La propuesta muestra que falta definir quién vacía o retira.

**Textos, en orden:**

```text
[ Volver ] → Q10
Proponer
Proponer algo por los residuos
Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
Qué se sabe de este tramo
Residuos acumulados | 5 vecinos
Restos de poda y escombro | ◌ Pocos vecinos
¿Qué proponés?
( ) Contenedores en una esquina o plaza: Ficha sin escribir
( ) Punto de reciclaje: Ficha sin escribir
( ) Retiro de restos de poda y escombro: Ficha sin escribir
( ) Jornada de limpieza voluntaria: Solo residuos comunes y con protección · ficha sin escribir
[ Ver todas las soluciones ] → G7
Por qué lo proponés
(campo: «Contá qué se junta y dónde»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres de personas ni de comercios, teléfonos ni direcciones.
Quién decide y ejecuta | A confirmar
Plazo y costo | Sin dato
Quién los vacía o los retira | A confirmar
Propuesta, no compromiso. Se ve como «una vecina o un vecino», nunca con tu nombre. Nadie queda obligado a cumplirla y no es un reclamo formal.
[ Publicar como propuesta comunitaria ]
[ Guardar borrador (solo lo ves vos) ] → G2
Con cuenta completa.

(si falta algo o hay un error, uno por vez)
Elegí qué proponés.
Contá por qué lo proponés, con al menos 10 letras.

(al publicar)
✓ Tu propuesta ya se puede ver.
{la opción elegida}
{texto}
● Comunitaria | Todavía no elevada
Otros vecinos se pueden sumar. Como la armaste vos, la revisa otra persona.
[ Ver lo que seguís ] → G2
[ Volver a residuos ] → Q10
```

### Q11 · Bicisendas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q11-redciclable)

**Para qué:** ver qué tramos se conectan y dónde se cortan.

**Cómo se comporta:**

- Las ciclovías oficiales se suman solo con fuente del municipio.
- Los cortes se ubican por una referencia, nunca por un domicilio.

**Aceptación:**

- No se recomienda ningún recorrido ni se lo llama seguro.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Bicicleta
Bicisendas y ciclovías
Localidad de ejemplo · los tramos que alguien relevó
No recomendamos recorridos ni los llamamos seguros. Mostramos lo relevado para que se vean los cortes. No usamos datos de siniestros con personas.
Cobertura | 12 tramos relevados
3 continuos · 4 cortados · 5 sin bicisenda. Lo que nadie miró es «sin dato».
Conexiones y cortes
Tramo 1 a Tramo 2 | ✓ Conectados
Tramo 2 a Tramo 3 | ▲ Corte en el cruce
Tramo 3 a Tramo 4 | ? Sin dato
Los cortes se ubican por referencia (un cruce, una escuela), nunca por domicilio.
Llega a lugares públicos
Solo lugares públicos de referencia; nunca viviendas ni comercios particulares.
Escuela de ejemplo | ✓ Llega
Plaza de ejemplo | ▲ No llega
Centro de salud de ejemplo | Sin dato
Parada de ejemplo | Sin dato
Ciclovías oficiales
Sin dato del municipio
Se suman solo con fuente del municipio, marcadas «dato del organismo».
[ Reportar un corte o una falta ] → Q21
[ Proponer algo para la bici ] → Q22
[ Ver propuestas de este lugar ] → G5
```

### Q3 · Corredor entre localidades

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q3-corredor)

**Para qué:** ver tramo por tramo qué hay entre dos localidades y quién se ocupa.

**Cómo se comporta:**

- Cada elemento lleva uno de cuatro estados: continua, cortada, ausente o sin dato.
- Una vereda que se corta a mitad de tramo cuenta como corte.
- Puede depender de varios organismos. La plataforma no elige uno.

**Aceptación:**

- El corredor no tiene estado propio.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Corredor
Corredor interurbano de ejemplo
Une Localidad A y Localidad B · 5 tramos entre referencias · quién se ocupa: a confirmar
Esto no indica que el recorrido sea seguro para caminar ni para andar en bicicleta. En este corredor el tránsito puede ser rápido. Cada persona decide.
Cobertura | 3 de 5 tramos
El corredor no tiene estado propio: muestra cuántos tramos están continuos, cortados o faltan.
Por elemento
Vereda o senda | 2 continuos · 1 cortado
Bicisenda | 0 continuos · 3 ausentes
Cruces marcados | 1 continuo · 2 ausentes
Iluminación peatonal | 1 continua · 2 cortadas
Puesto de agua | Sin dato
Tramo 3 | Entre el cruce y la escuela (ejemplo)
Vereda o senda | ◐ Cortada
Se interrumpe después del cruce, a la altura de la escuela.
Bicisenda | ▲ Ausente
Iluminación peatonal | ✓ Continua
Cuneta | ◐ Cortada
Puesto de agua | ? Sin dato
Una vereda que se corta a mitad de tramo cuenta como corte, no como «tiene». Los cortes se ubican por referencia, nunca por domicilio.
Quién se ocupa
Tramos 1 y 2 | A confirmar
Tramos 3 a 5 | A confirmar
Un mismo corredor puede depender de varios organismos. La plataforma no elige uno.
[ Reportar un corte o una falta ] → Q21
[ Proponer algo para la bici ] → Q22
[ Proponer algo para la vereda o la senda ] → V6a
[ Ver propuestas de este lugar ] → G5
Los cruces peligrosos se anotan como observación; no se calcula peligrosidad.
```

### Q21 · Reportar un corte o una falta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q21-contarcorte)

**Para qué:** contar dónde se corta una bicisenda, una senda o la luz.

**Cómo se comporta:**

- Se usa desde la ficha de bici y desde la de un corredor.
- No se cuentan siniestros ni a quién le pasó.

**Aceptación:**

- El aviso de no parar en un lugar con tránsito rápido está antes del botón de seguir.

**Textos, en orden:**

```text
[ Volver ] → Q11
Reportar
Reportar un corte o una falta
Paso 1 de 3 · En una bicisenda o un corredor
¿Qué ves? Podés marcar varias
[ ] La bicisenda se corta: Termina de golpe o no sigue del otro lado
[ ] No hay bicisenda en este tramo
[ ] El cruce no está marcado
[ ] La vereda o la senda se corta
[ ] No hay dónde dejar la bici
[ ] La luz se corta en una parte
No recomendamos recorridos ni decimos que uno sea seguro. No cuentes siniestros ni a quién le pasó.
¿Cuándo lo viste?
[ Hoy ]
[ Esta semana ]
[ Antes ]
[ Sumar una foto fechada (opcional) ]
Sin personas ni patentes. No pares en un lugar con tránsito rápido para sacar una foto.
[ Siguiente: dónde ] → V4 (cuando no falta nada)
[ Cancelar ] → Q11

(si falta algo o hay un error, uno por vez)
Marcá al menos una opción.
Elegí cuándo lo viste.

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]
```

### Q22 · Proponer algo para la bici

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-q22-proponerbici)

**Para qué:** armar y publicar una propuesta para la bici.

**Cómo se comporta:**

- Se comporta como I9.

**Aceptación:**

- En un corredor avisa que cada tramo puede depender de un organismo distinto.

**Textos, en orden:**

```text
[ Volver ] → Q11
Proponer
Proponer algo para la bici
Tramo 2 a tramo 3 · corte en el cruce
Qué se sabe de este tramo
Corte en el cruce | ◌ Pocos vecinos
Se puede proponer igual, y la propuesta lo va a decir.
¿Qué proponés?
( ) Unir un corte entre dos tramos: Ficha sin escribir
( ) Cruce demarcado para bicicletas: Ficha sin escribir
( ) Lugar para dejar bicicletas: Ficha sin escribir
( ) Carteles de la red: Ficha sin escribir
[ Ver todas las soluciones ] → G7
Por qué lo proponés
(campo: «Contá dónde se corta y cómo ayudaría»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres de personas ni de comercios, teléfonos ni direcciones.
Quién decide y ejecuta | A confirmar
Plazo y costo | Sin dato
En un corredor, cada tramo puede depender de un organismo distinto.
Propuesta, no compromiso. Se ve como «una vecina o un vecino», nunca con tu nombre. Nadie queda obligado a cumplirla y no es un reclamo formal.
[ Publicar como propuesta comunitaria ]
[ Guardar borrador (solo lo ves vos) ] → G2
Con cuenta completa.

(si falta algo o hay un error, uno por vez)
Elegí qué proponés.
Contá por qué lo proponés, con al menos 10 letras.

(al publicar)
✓ Tu propuesta ya se puede ver.
{la opción elegida}
{texto}
● Comunitaria | Todavía no elevada
Otros vecinos se pueden sumar. Como la armaste vos, la revisa otra persona.
[ Ver lo que seguís ] → G2
[ Volver a bicicleta ] → Q11
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor de `ESPECIFICACION_PANTALLAS_PLANIFICACION_ADR090_091.md`, la escalera de lugares (ítem P1 de `PEDIDO_COLA_SERVIDOR_PLANIFICACION.md`), los datos oficiales (P13) y la suspensión de resúmenes después de un sismo (P14).
- Que el barrio tenga cargado su distrito o localidad.
- Que la DH confirme el número de temas que dispara la sugerencia de Q2. Hoy es 3.
- Que haya una fuente oficial para los puntos de encuentro, las ciclovías y la recolección. Sin fuente, esas partes dicen «Sin dato».
- Q5 muestra los textos de una cuadra de ejemplo. Los de cada mejora y de cada choque salen del catálogo, que todavía no tiene todas las fichas.
