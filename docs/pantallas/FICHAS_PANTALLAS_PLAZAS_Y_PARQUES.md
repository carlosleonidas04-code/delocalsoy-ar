# Fichas de las pantallas de plazas y parques

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 4, después de la Ola 3 y de que existan las rutas del servidor que faltan (sección 3).

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 17 pantallas. Parten de `ESPECIFICACION_PANTALLAS_ESPACIOS_VERDES.md` (E1 a E10), que conserva las decisiones de origen y las rutas a pedir, y suman la lista, los reportes, el recorrido de la visita y la propuesta publicada. E9, el aviso de riesgo, está en `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md` porque sirve para todos los temas. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las de `FICHAS_PANTALLAS_PARADAS.md` §1 y las de `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md` §1. Además:

- Una plaza no recibe número, color de calificación ni puesto. No se compara con otras.
- «No hay, según lo observado» es distinto de «Sin dato».
- No se reportan personas ni grupos como problema.
- No se dice que un juego, un cruce o un lugar sea seguro.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice adónde lleva. `( )` es una opción única y `[ ]`, una que se suma a otras.
- `|` separa lo que va en la misma línea.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo.
- `{…}` se completa con el dato.

Lugares, fechas, cantidades y propuestas son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

Los códigos con P (P1 a P13) están en `FICHAS_PANTALLAS_PARADAS.md`; los demás, en la ficha de su tema.

### E0 · Plazas y parques: lista

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-e0-lista)

**Para qué:** encontrar una plaza o un parque del lugar.

**Cómo se comporta:**

- Van por orden alfabético, no por estado.
- La búsqueda no distingue mayúsculas ni acentos y se actualiza mientras se escribe.
- Donde no hay lista cargada se puede reportar igual, escribiendo el nombre.

**Aceptación:**

- Siempre dice que no es el total.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Plazas y parques
Plazas y parques
Los que cargó una persona revisora, con fuente y fecha. Van por orden alfabético, no por estado.
Buscar por nombre
(campo: «Ejemplo: plaza»)
4 lugares cargados
[ Parque de ejemplo · Parque · Localidad de ejemplo · Sin observaciones todavía ] → E1
[ Plaza de ejemplo · Plaza · Caucete · Con observaciones · último dato: 3 dic ] → E1
[ Plaza del barrio de ejemplo · Plaza · Barrio A · Con observaciones · último dato: 14 nov ] → E1
[ Polideportivo de ejemplo · Espacio deportivo · Barrio C · Sin observaciones todavía ] → E1
No es el total. Puede haber plazas y parques que todavía nadie cargó.
¿Falta alguno?
Contá lo que viste y escribí el nombre. No hace falta que esté en la lista.
[ Reportar algo de una plaza o un parque ] → E2a
No comparamos plazas entre sí. Los baldíos privados no se cargan.

(si la búsqueda no encuentra nada)
No hay ninguno cargado con ese nombre. Podés reportar igual, acá abajo.

(si el lugar todavía no tiene lista)
Acá todavía no hay lista
Nadie cargó las plazas y los parques de este lugar.
Podés reportar igual: escribís el nombre y después una persona revisora lo une con el lugar que corresponde.

(con un solo resultado)
1 lugar cargado
```

### E1 · Ficha de una plaza

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-espacio)

**Para qué:** ver qué se sabe de una plaza en ocho temas.

**Cómo se comporta:**

- Los ocho temas van siempre en el mismo orden. Cada uno se abre para ver el detalle.
- Un tema toma «Con problema reportado» si alguna de sus cosas lo tiene.
- Con 3 temas o más con problema, sugiere proponer mejoras juntas.
- «Cuidado» y «Memoria y lugar» los carga una persona revisora, con fuente. No se preguntan.

**Aceptación:**

- No hay número total, color de calificación ni comparación con otras plazas.
- «No hay, según lo observado» se distingue de «Sin dato».

**Textos, en orden:**

```text
[ Volver ] → E0
Plaza
Plaza de ejemplo
Plaza · Caucete · Quién la mantiene: a confirmar
Mapa de la plaza (ejemplo)
[ Reportar algo de acá ] → E2a
[ Hacer una visita al espacio ] → E3
Ocho temas, siempre en el mismo orden
Llegar | ▲ Con problema reportado
3 de 7 con observaciones
Último dato: 3 dic · según pocos vecinos
[ Ver el detalle ]
Estar | ▲ Con problema reportado
2 de 5 con observaciones
Último dato: 4 dic · según 6 vecinos y una visita
[ Ver el detalle ]
Hacer | ▲ Con problema reportado
1 de 4 con observaciones
Último dato: 28 nov · según pocos vecinos
[ Ver el detalle ]
Verde vivo | Sin dato
Nadie lo miró todavía
[ Ver el detalle ]
Ambiente y riesgos | ▲ Con problema reportado
Último dato: 1 dic · según pocos vecinos
[ Ver el detalle ]
Luz de noche | Sin dato
Nadie la miró de noche todavía
[ Ver el detalle ]
Cuidado | A confirmar
No se pregunta en los reportes. Lo carga una persona revisora, con fuente.
[ Ver el detalle ]
Memoria y lugar | Sin dato
Solo con una fuente que lo diga.
[ Ver el detalle ]
Hay problemas reportados en 4 temas de esta plaza. Podría convenir proponer varias mejoras juntas. No es una prioridad ni una nota, y la plataforma no compara plazas.
[ Proponer mejoras para esta plaza ] → E6
[ Ver propuestas para esta plaza (1) ] → E6b
Ver de otra forma
[ Por sector: juegos, estar, deporte y accesos ] → Q4
[ Luz de noche, por sector ] → E7
[ Ruido, por momento del día ] → E8
«Sin dato» no es «está bien». «Sin problema reportado» no significa «sin problema».

(al abrir «Llegar»)
[ Ocultar el detalle ]
Senda o vereda | ▲ Con problema reportado
Rampas | — No hay, según lo observado
Cruces de llegada | ? Sin dato
Bicisenda | — No hay, según lo observado
Lugar para dejar bicicletas | ? Sin dato
Carteles con el nombre y las entradas | ? Sin dato
Plano con los recorridos | ? Sin dato
[ Ver los reportes de esta plaza ] → E1b

(al abrir «Estar»)
[ Ocultar el detalle ]
Sombra | ▲ Con problema reportado
Asientos | ○ Sin problema reportado
Refugios con techo | ? Sin dato
Bebedero o canilla | ? Sin dato
Baño público | ? Sin dato
[ Ver los reportes de esta plaza ] → E1b

(al abrir «Hacer»)
[ Ocultar el detalle ]
Juegos infantiles | ▲ Con problema reportado
Juegos inclusivos | ? Sin dato
Cancha o playón | ? Sin dato
Aparatos para ejercicio | ? Sin dato
[ Ver los reportes de esta plaza ] → E1b

(al abrir «Verde vivo»)
[ Ocultar el detalle ]
Árboles | ? Sin dato
Riego | ? Sin dato

(al abrir «Ambiente y riesgos»)
[ Ocultar el detalle ]
Agua acumulada | ▲ Con problema reportado
Basura y cestos | ? Sin dato
[ Ver los reportes de esta plaza ] → E1b

(al abrir «Luz de noche»)
[ Ocultar el detalle ]
Luz para caminar | ? Sin dato
[ Ver la luz de noche por sector ] → E7

(al abrir «Cuidado»)
[ Ocultar el detalle ]
Quién la mantiene | ? Sin dato

(al abrir «Memoria y lugar»)
[ Ocultar el detalle ]
Valor patrimonial o historia | ? Sin dato
```

### E1b · Reportes de una plaza

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-e1b-reportes)

**Para qué:** leer los reportes unidos a una plaza.

**Cómo se comporta:**

- Es G1 con los temas de plazas.
- Solo entran los reportes que una persona revisora unió con esta plaza (E10).

**Aceptación:**

- Las mismas de G1.

**Textos, en orden:**

```text
[ Volver ] → E1
Plaza
Reportes de esta plaza
Plaza de ejemplo · Caucete
Ver reportes de
[ Todos ]
[ Llegar ]
[ Estar ]
[ Hacer ]
[ Ambiente y riesgos ]
Hay reportes de 4 temas.
Último dato: 4 dic. Solo los reportes unidos a esta plaza por una persona revisora.
[ Estar · 4 dic · En evaluación · A la tarde no hay sombra en los juegos. ] → Detalle del reporte
[ Llegar · 3 dic · Recibido · La senda está levantada cerca de la entrada. ] → Detalle del reporte
[ Estar · 2 dic · En evaluación · No hay sombra donde los chicos juegan. ] → Detalle del reporte
[ Ambiente y riesgos · 1 dic · Recibido · Queda agua junto a la canilla después del riego. ] → Detalle del reporte
[ Estar · 30 nov · En evaluación · Falta sombra en los juegos a la siesta. ] → Detalle del reporte
[ Ver más ]
Del más nuevo al más viejo. Nunca se muestra quién reportó.
[ Reportar algo de esta plaza ] → E2a
[ Ver el problema: falta sombra en los juegos ] → E4

(al tocar «Llegar»)
Llegar: datos insuficientes.
Reportaron menos de 5 vecinos, por eso no damos la cifra. Podés leer cada reporte.

(al tocar «Estar»)
7 reportes de 6 vecinos sobre estar.
Todos hablan de la sombra en los juegos.
[ Estar · 26 nov · Recibido · Los juegos quedan al sol toda la tarde. ] → Detalle del reporte
[ Estar · 22 nov · Recibido · No hay dónde ponerse a la sombra cerca de los juegos. ] → Detalle del reporte

(al tocar «Hacer»)
Hacer: datos insuficientes.
Reportaron menos de 5 vecinos, por eso no damos la cifra. Podés leer cada reporte.
[ Hacer · 28 nov · En gestión · Una hamaca está rota. ] → Detalle del reporte

(al tocar «Ambiente y riesgos»)
Ambiente y riesgos: datos insuficientes.
Reportaron menos de 5 vecinos, por eso no damos la cifra. Podés leer cada reporte.

(al tocar «Ver más»)
[ Hacer · 28 nov · En gestión · Una hamaca está rota. ] → Detalle del reporte
[ Estar · 26 nov · Recibido · Los juegos quedan al sol toda la tarde. ] → Detalle del reporte
[ Estar · 22 nov · Recibido · No hay dónde ponerse a la sombra cerca de los juegos. ] → Detalle del reporte
[ Estar · 20 nov · Recibido · Sin sombra en los juegos cuando salen de la escuela. ] → Detalle del reporte
[ Estar · 15 nov · Recibido · Hace falta sombra en el sector de juegos. ] → Detalle del reporte
```

### E2a · Reportar en una plaza: dónde

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e2-donde)

**Para qué:** decir en qué plaza y en qué parte.

**Cómo se comporta:**

- Se elige de la lista o se escribe el nombre. Con el nombre escrito, el reporte se guarda y después se une en E10.
- La parte de la plaza es opcional.
- Ninguna plaza viene elegida de antes.

**Aceptación:**

- Donde no hay lista, este paso muestra solo el campo del nombre y se puede completar.

**Textos, en orden:**

```text
[ Volver ] → E1
Reportar
Reportar en una plaza o un parque
Paso 1 de 3 · Dónde
¿En qué plaza o parque?
( ) Parque de ejemplo
( ) Plaza de ejemplo
( ) Plaza del barrio de ejemplo
( ) Polideportivo de ejemplo
( ) No está en la lista
¿En qué parte? (opcional)
[ Juegos ]
[ Deporte ]
[ Estar o sombra ]
[ Circulación ]
[ Accesos ]
[ No sé ]
[ Siguiente: qué viste ] → E2b (cuando no falta nada)
[ Cancelar ] → E1
Donde todavía no hay lista, este paso muestra solo el campo para escribir el nombre.

(si falta algo o hay un error, uno por vez)
Elegí una plaza o un parque, o marcá que no está en la lista.
Escribí el nombre de la plaza o el parque.

(al elegir «No está en la lista»)
Escribí el nombre
(campo: «Como la conocés en el barrio»)
Una persona revisora lo une después con el lugar que corresponde. Mientras tanto, tu reporte se guarda igual.
```

### E2b · Reportar en una plaza: qué viste

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e2-que)

**Para qué:** decir qué se vio, con una lista cerrada.

**Cómo se comporta:**

- Primero el tema, después qué se vio y, si hace falta, una pregunta más. Todo está en la tabla de abajo.
- Cambiar de tema borra lo elegido y también la marca de riesgo.
- La sombra y el ruido piden el momento del día.
- Un árbol o una rama por caer se trata siempre como riesgo.
- Lo que se siente de noche va aparte y no se convierte en puntaje.

**Aceptación:**

- Con riesgo marcado, al enviar el reporte se abre E9. No pasa a ser propuesta.
- No hay ninguna opción sobre personas o grupos.

**Textos, en orden:**

```text
[ Volver ] → E2a
Reportar
¿Qué viste?
Paso 2 de 3 · {plaza}
¿Sobre qué es?
[ Llegar ]
[ Estar ]
[ Hacer ]
[ Verde vivo ]
[ Ambiente y riesgos ]
[ Luz de noche ]
[ Otro problema ]
[ Siguiente: cuándo y dónde ] → E2c (cuando no falta nada)
[ Atrás ] → E2a
No afirmamos que el agua sea potable ni que un juego sea seguro.

(si falta algo o hay un error, uno por vez)
Elegí sobre qué es.
Elegí qué viste.
Falta una respuesta: {pregunta}
Elegí en qué momento.
Contalo con al menos 10 letras.

(con un tema elegido)
( ) {qué viste, de la tabla}

(si la opción tiene otra pregunta)
{pregunta, de la tabla}
( ) {respuestas, de la tabla}

(si la opción pide el momento)
¿En qué momento?
Hace falta para sombra, luz y ruido, porque cambian durante el día.
[ {momentos, de la tabla} ]

(en todas, menos «Un árbol o una rama caída…» y «De noche no me siento segura o seguro acá»)
[ ] Hay riesgo ahora: Alguien se puede lastimar si pasa por ahí

(al marcar «Hay riesgo ahora», y siempre con «Un árbol o una rama caída, o con riesgo de caer»)
Esto puede lastimar a alguien. Tu reporte se deriva y no pasa a ser una propuesta. Alejate y no toques nada.

(con «De noche no me siento segura o seguro acá»)
Contá cómo es el lugar, no a personas ni grupos. Se muestra solo cuando lo cuentan 5 vecinos o más, sin puntaje ni color. Nunca te vamos a pedir que salgas de noche.

(con «Otro problema»)
Contalo en pocas palabras
(campo: «Ejemplo: el cartel no se lee»)
```

| Tema | Qué viste | Pregunta | Respuestas | Momento |
|---|---|---|---|---|
| Llegar | No se puede entrar o circular con silla de ruedas, cochecito o bastón | ¿Qué lo impide? | Un escalón o desnivel; Falta la rampa o no conecta; Poco ancho para pasar; Piso roto o irregular; Algo cruzado en el camino; No sé | — |
| Llegar | La vereda o el cruce para llegar está roto o es peligroso | ¿Cómo está? | Con problemas; No funciona; No hay, según lo que vi; No sé | — |
| Estar | Falta sombra | — | — | Mañana, mediodía o tarde |
| Estar | Un banco, una mesa o un cesto roto, o falta | ¿Cómo está? | Con problemas; No funciona; No hay, según lo que vi; No sé | — |
| Estar | Bebedero o canilla: no sale agua o no hay | ¿Cómo está? | No sale agua; No hay, según lo que vi; No sé | — |
| Estar | Baño público: cerrado, roto o no se puede entrar | ¿Cómo está? | Cerrado cuando pasé; Roto; Tiene un escalón o no se puede entrar; No hay, según lo que vi | — |
| Estar | Ruido que molesta | ¿Qué se escucha? | Tránsito; Obras o máquinas; Música o un evento; Bocinas y alarmas; Otra cosa | Mañana, tarde, noche o madrugada |
| Hacer | Un juego o un aparato para deporte roto, o falta | ¿Cómo está? | Con problemas; No funciona; No hay, según lo que vi; No sé | — |
| Verde vivo | Un árbol que parece seco, enfermo o con ramas que molestan | ¿Qué ves? | Parece seco; Ramas que molestan; Otra cosa; No sé | — |
| Verde vivo | Un árbol o una rama caída, o con riesgo de caer | — | — | — |
| Verde vivo | Riego: no riega, pierde agua o hay una zona seca | ¿Cómo llega el agua? | Por una acequia activa; La acequia está tapada; Por otra vía; No se ve riego; No sé | — |
| Ambiente y riesgos | Agua acumulada o barro | ¿De dónde parece venir? | Lluvia; Riego o acequia desbordada; Una pérdida de agua visible; No sé | — |
| Ambiente y riesgos | Basura, basural o faltan cestos | ¿Qué ves? | Basura acumulada; Cesto roto o lleno; No hay cestos, según lo que vi | — |
| Ambiente y riesgos | Animales sueltos o sin dueño | — | — | — |
| Luz de noche | De noche hay poca luz o está apagada | ¿Cómo está? | Apagada; Prende y se apaga; Está tapada; Alumbra poco; No sé | Mañana, tarde, noche o madrugada |
| Luz de noche | De noche no me siento segura o seguro acá | ¿Por qué? Elegí lo que más pesa | Hay poca luz; Hay rincones que no se ven desde la calle; Hay poco movimiento; Falta mantenimiento | — |
| Otro problema | Otro problema de esta plaza | — | — | — |

### E2c · Reportar en una plaza: cuándo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e2-cuando)

**Para qué:** sumarse a un reporte parecido o enviar uno nuevo.

**Cómo se comporta:**

- Si hay un reporte parecido, se pregunta antes de seguir. «No, es otro» cierra esa pregunta. Si no hay ninguno, no aparece.
- Sumarse a uno que ya existe termina ahí y cuenta como respaldo.
- El punto, la foto y la nota son opcionales.
- Si la persona no tiene cuenta, se le pide al enviar y no pierde lo escrito.

**Aceptación:**

- Una persona no puede sumarse dos veces al mismo reporte.

**Textos, en orden:**

```text
[ Volver ] → E2b
Reportar
Cuándo y desde dónde
Paso 3 de 3
Tu reporte
Falta sombra, a la tarde
Plaza de ejemplo · juegos
Hay un reporte parecido
Falta sombra en los juegos · Plaza de ejemplo · hace 3 días
[ Sí, me sumo ]
[ No, es otro ]
¿Cuándo lo viste?
[ Hoy ]
[ Esta semana ]
[ Antes ]
El punto
Marcá la entrada o el sector. Nunca guardamos tu domicilio.
[ Usar mi ubicación ]
Es opcional: ya dijiste en qué plaza.
[ Sumar una foto fechada (opcional) ]
Sin personas ni patentes. Tampoco el interior de un baño.
Nota corta (opcional)
(campo: «Contá el lugar, no a personas»)
[ ] Uso este espacio: Va aparte del reporte. Sin horarios ni recorridos.
[ Enviar mi reporte ]
Para enviar hace falta una cuenta. Si no tenés, te la pedimos ahí y no perdés lo que escribiste.
[ Atrás ] → E2b

(si falta algo o hay un error, uno por vez)
Contanos si es el mismo problema del reporte parecido.
Elegí cuándo lo viste.

(al tocar «Sí, me sumo»)
✓ Te sumaste a ese reporte.
Suma respaldo, pero no lo verifica. Tu nombre no se muestra.
[ Volver a la plaza ] → E1
[ Ver lo que seguís ] → G2

(al tocar «Usar mi ubicación»)
✓ Punto cerca de los juegos
[ Quitar ]

(al enviar un reporte nuevo)
✓ Tu reporte quedó recibido.
Lo mira una persona revisora antes de contarlo en la ficha de la plaza. Tu nombre no se muestra.
[ Volver a la plaza ] → E1
[ Ver lo que seguís ] → G2
```

### E3 · Visita a una plaza: inicio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e3-visita)

**Para qué:** empezar una visita diciendo qué parte se recorrió y cuándo.

**Cómo se comporta:**

- Las tres preguntas son obligatorias.
- La fecha es la de hoy y la pone la plataforma.

**Aceptación:**

- Ningún texto invita a salir de noche.

**Textos, en orden:**

```text
[ Volver ] → E1
Visita
Visita a la plaza
Plaza de ejemplo · Caucete
Son 21 preguntas cortas sobre lo que ves. Podés saltear las que quieras y guardar a medias. Lo que no contestás queda «sin dato», nunca «no hay».
¿Qué parte recorriste?
[ La plaza entera ]
[ Juegos ]
[ Deporte ]
[ Estar o sombra ]
[ Circulación ]
[ Accesos ]
¿En qué momento?
[ Mañana ]
[ Mediodía ]
[ Tarde ]
[ Noche ]
Fecha: hoy, 23 dic. La luz se contesta de noche solo si ya estabas ahí por tu cuenta. No organizamos recorridos nocturnos.
¿Cómo hacés esta visita?
( ) Soy vecina o vecino
( ) Acompaño a otra persona a completarla
( ) Hago prácticas acreditadas
No pedimos ni mostramos tu nombre.
[ Empezar ]
[ Cancelar ] → E1
Cuestionario de prueba, versión 0.1: todavía no lo usó nadie.

(si falta algo o hay un error, uno por vez)
Contá qué parte recorriste.
Elegí el momento del día.
Contá cómo hacés la visita.
```

### E3b · Visita a una plaza: una pregunta por vez

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-e3b-visitapaso)

**Para qué:** contestar 21 preguntas cortas sobre lo que se ve.

**Cómo se comporta:**

- Una pregunta por pantalla. Se puede saltear cualquiera, volver atrás y guardar a medias.
- Con «Sí, hay» aparece lo que sigue. Con las otras respuestas, no.
- Lo que se saltea queda «Sin dato».
- La pregunta de la luz cambia si la visita es de noche.
- Las 21 preguntas, con sus respuestas, están en la tabla de abajo.

**Aceptación:**

- Se puede contestar toda la visita con teclado, y cada pregunta nueva recibe el foco.
- Una respuesta con riesgo se deriva al enviar la visita.

**Textos, en orden:**

```text
[ Volver ] → E3
Visita
Visita a la plaza
{plaza} · hoy a la {momento}
Paso {n} de 6 · {tema} | Pregunta {n} de {total} (con una sola: «Una sola pregunta»)
{nombre, de la tabla}
{pregunta, de la tabla}
( ) {respuestas, de la tabla}
{ayuda, de la tabla}
[ ¿Ves alguna barrera para pasar? ]
[ ] Hay riesgo ahora: Se deriva aparte. No toques nada.
[ Siguiente ]
[ Atrás ]
[ Guardar y seguir después ]
Cuestionario de prueba, versión 0.1: todavía no lo usó nadie.

(sin contestar, en lugar de «Siguiente»)
[ Saltear esta pregunta ]

(en la última pregunta contestada, en lugar de «Siguiente»)
[ Terminar ] → E3c

(en la luz, si la visita no es de noche)
Si funcionan y cuánto iluminan se pregunta solo cuando la visita es de noche.

(al tocar «¿Ves alguna barrera para pasar?»)
[ Ocultar las barreras ]
¿Qué barrera ves? Podés marcar varias
[ ] Escalón, cordón o desnivel
[ ] Falta la rampa o no conecta
[ ] Poco ancho para pasar
[ ] Piso roto o irregular
[ ] Un obstáculo sin aviso
[ ] No se distingue dónde termina el camino
[ ] Carteles o recorrido confusos
[ ] El aviso es solo sonoro
[ ] Poca luz
[ ] Falta dónde descansar
[ ] Otra
[ ] Nada que yo vea
[ ] No sé

(con barreras marcadas y la lista cerrada)
[ Barreras marcadas: {n} ]

(al tocar «Guardar y seguir después»)
✓ Quedó guardada.
Llevás {n} de 21. Solo la ves vos.
Seguila cuando vuelvas a la plaza, desde «Lo que seguís». Si pasan varios días, conviene empezar otra.
[ Seguir ahora ]
[ Ver lo que seguís ] → G2
[ Volver a la plaza ] → E1
```

| N.º | Tema | Nombre | Preguntas y respuestas | Ayuda |
|---|---|---|---|---|
| 1 | Llegar | Senda o vereda | ¿Hay una senda o vereda para recorrer la plaza? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Es continua? Continua / Se corta / No sé | — |
| 2 | Llegar | Rampas | ¿Hay rampa donde hay un escalón o un cordón? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Cómo está? Funciona / Con problemas / No funciona / No sé | No hace falta medir nada. |
| 3 | Llegar | Cruces de llegada | En las entradas, ¿hay cruces marcados? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Cómo están? Funciona / Con problemas / No funciona / No sé | Solo en las entradas. No decimos si un cruce es seguro. |
| 4 | Llegar | Bicisenda | ¿Hay bicisenda? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Es continua? Continua / Se corta / No sé | No recomendamos recorridos. |
| 5 | Llegar | Lugar para dejar bicicletas | ¿Hay dónde dejar bicicletas? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Cómo está? Funciona / Con problemas / No funciona / No sé | — |
| 6 | Llegar | Carteles | ¿Hay carteles con el nombre, las entradas o los recorridos? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Se leen? Sí / En parte / No<br>si «Sí, hay»: ¿Se entienden? Sí / No sé | Solo los que orientan. Los de prohibición no se anotan. |
| 7 | Llegar | Plano con los recorridos | ¿Hay un plano o mapa de la plaza? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Cómo está? Funciona / Con problemas / No funciona / No sé | — |
| 8 | Estar | Sombra | A esta hora, ¿hay sombra donde la gente se sienta o juega? Sí, hay / No hay, según lo que recorrí / No pude ver | Vale para la hora de esta visita. Otras visitas completan el día. |
| 9 | Estar | Asientos | ¿Hay dónde sentarse? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Cómo están? Funciona / Con problemas / No funciona / No sé | — |
| 10 | Estar | Refugios con techo | ¿Hay algún lugar techado para el sol o la lluvia? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Cómo está? Funciona / Con problemas / No funciona / No sé | — |
| 11 | Estar | Bebedero o canilla | ¿Hay bebedero o canilla? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Sale agua? Sí / No / No probé | No decimos si el agua es potable. |
| 12 | Estar | Baño público | ¿Hay baño público? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Estaba abierto cuando pasaste? Sí / No / No sé<br>si «Sí, hay»: ¿Se puede entrar sin escalón? Sí / No / No sé | Nunca saques fotos del interior. |
| 13 | Hacer | Juegos infantiles | ¿Hay juegos infantiles? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Ves alguna rotura? Sí / No vi / No sé | No ver roturas no quiere decir que sea seguro. |
| 14 | Hacer | Juegos inclusivos | ¿Hay algún juego pensado para niñas y niños con discapacidad? Sí, hay / No hay, según lo que recorrí / No pude ver / No sé reconocerlo | — |
| 15 | Hacer | Cancha, playón o pista | ¿Hay cancha, playón o pista? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Cómo está? Funciona / Con problemas / No funciona / No sé | No evaluamos si es segura. |
| 16 | Hacer | Aparatos para ejercicio | ¿Hay aparatos para hacer ejercicio? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Cómo están? Funciona / Con problemas / No funciona / No sé | — |
| 17 | Luz de noche | Luz para caminar | ¿Hay luminarias en el lugar que recorriste? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Alguna está tapada por un árbol u otra cosa? Sí / No / No sé<br>si hay y es de noche: ¿Funcionan? Sí / Algunas / No / No pude ver<br>si hay y es de noche: ¿Alcanzan a iluminar la senda? Sí / En parte / No / No pude ver | Una luz tapada por un árbol se avisa. No se propone podar. |
| 18 | Verde vivo | Árboles | ¿Hay árboles? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si «Sí, hay»: ¿Ves alguno así? Parece seco / Ramas que molestan / Caído o con riesgo de caer / Nada que vea / No sé | «Parece seco» es lo que ves, no un diagnóstico. |
| 19 | Verde vivo | Riego | ¿Cómo llega el agua a las plantas? Por una acequia activa / La acequia está tapada / Por otra vía / No se ve riego / No sé | — |
| 20 | Ambiente y riesgos | Agua acumulada | ¿Hay agua acumulada o barro? Sí, hay / No / No pude ver<br>si «Sí, hay»: ¿De dónde parece venir? Lluvia / Riego o acequia desbordada / Una pérdida de agua visible / No sé | Contá el agua, no a quién la largó. |
| 21 | Ambiente y riesgos | Basura y cestos | ¿Hay basura acumulada? Sí / No / No sé<br>¿Hay cestos? Sí, hay / No hay, según lo que recorrí / No pude ver<br>si hay cestos: ¿Cómo están los cestos? Funciona / Con problemas / No funciona / No sé | No se anota quién la dejó. |

### E3c · Visita a una plaza: cierre

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-e3c-visitacierre)

**Para qué:** repasar lo contestado y enviar la visita.

**Cómo se comporta:**

- Cada tema se puede tocar para completarlo o corregirlo.
- Si se marcó un riesgo, se recuerda acá y se ofrece ver a quién avisar.
- Cada respuesta entra en la ficha como «según una visita», con su fecha.

**Aceptación:**

- La visita no recibe nota ni se compara con otras.

**Textos, en orden:**

```text
[ Volver ] → E1
Visita
Visita a la plaza
Plaza de ejemplo · hoy a la tarde
Contestaste 17 de 21.
Tocá un tema para completarlo o corregirlo.
[ Llegar · 4 de 7 · 3 sin dato ]
[ Estar · 5 de 5 · Completo ]
[ Hacer · 3 de 4 · 1 sin dato ]
[ Luz de noche · 1 de 1 · Completo ]
[ Verde vivo · 2 de 2 · Completo ]
[ Ambiente y riesgos · 2 de 2 · Completo ]
Marcaste riesgo
Juegos infantiles · Hacer
Se deriva aparte apenas envíes la visita y no pasa a ser una propuesta.
[ A quién avisar ahora ] → E9
Qué pasa con tu visita
Cada respuesta se suma a la ficha de la plaza como «según una visita», con su fecha. No pone nota ni compara. Quién la mantiene y su historia no se preguntan acá.
[ Enviar la visita ]
[ Guardar y seguir después ]
Cuestionario de prueba, versión 0.1: todavía no lo usó nadie.

(al enviar)
✓ Gracias, tu visita quedó enviada.
{n} respuestas sobre Plaza de ejemplo.
Tu nombre no se muestra. Otra visita a otra hora ayuda a completar la sombra y la luz.
[ Volver a la plaza ] → E1
[ Hacer otra visita ]

(al tocar «Guardar y seguir después»)
✓ Quedó guardada.
Llevás {n} de 21. Solo la ves vos.
Seguila cuando vuelvas a la plaza, desde «Lo que seguís». Si pasan varios días, conviene empezar otra.
[ Seguir ahora ]
[ Ver lo que seguís ] → G2
[ Volver a la plaza ] → E1

(si no contestó ninguna, en lugar de «Enviar la visita»)
Para enviarla hace falta contestar al menos una pregunta.
```

### E4 · Un problema de la plaza

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e4-problema)

**Para qué:** ver un problema con su evidencia y sumarse.

**Cómo se comporta:**

- Un problema junta los reportes que cuentan lo mismo.
- Si algo existía y se rompió, es un arreglo: no ofrece soluciones ni propuestas y sigue como reporte.
- El resumen con inteligencia artificial va rotulado «sin revisar» y se puede quitar sin que falte nada.

**Aceptación:**

- Quien ya reportó no suma dos veces.

**Textos, en orden:**

```text
[ Volver ] → E1
Problema
Falta sombra en los juegos
Plaza de ejemplo · juegos
✓ Con respaldo vecinal | Observado
Evidencia
7 reportes de 6 vecinos
Último dato: 4 dic · según vecinos y una visita
Todos cuentan lo mismo: pasa a la tarde.
[ Ver los reportes ] → E1b
En resumen
Varios vecinos cuentan que los juegos quedan al sol y que a la tarde no se pueden usar.
Asistido por IA, sin revisar
Respaldo
Con 3 vecinos distintos pasa a «con respaldo vecinal». Si ya lo reportaste, contás una sola vez.
[ Yo también lo vi ]
[ Ver soluciones posibles ] → E5
[ Ver la propuesta que lo atiende (1) ] → E6b
Si hay riesgo ahora, el reporte se deriva aparte. El canal está a confirmar.

(al tocar «Yo también lo vi»)
✓ Quedó anotado. Tu nombre no se muestra.
[ Retirarlo ]

(si el problema es un arreglo, cambia desde el título)
Una hamaca rota
◐ Respaldo en construcción | Observado
Pocos vecinos
Último dato: 28 nov. Con menos de 5 vecinos no damos la cifra.
Cuentan que una hamaca está rota y no se puede usar.
Esto es un arreglo
El juego ya existía y se rompió. No hace falta proponer nada: sigue como reporte hasta que lo reparen.
[ Ver cómo sigue el reporte ] → Detalle del reporte
```

### E5 · Soluciones posibles

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e5-solucion)

**Para qué:** ver qué se puede hacer con un problema de la plaza.

**Cómo se comporta:**

- Primero las soluciones que atienden ese problema. El resto se abre aparte.
- Reparar algo que ya existía no está en esta lista.

**Aceptación:**

- Cada solución dice si su ficha está en borrador.

**Textos, en orden:**

```text
[ Volver ] → E4
Soluciones
Soluciones posibles
Para: falta sombra en los juegos · Plaza de ejemplo
Son opciones para evaluar, no obras comprometidas. Están en borrador: todavía no las revisó una persona técnica ni quienes usan la plaza.
Para este problema
[ Más árboles en un sector · Atiende Estar y Verde vivo · hace falta una fuente de agua · ✎ Borrador ] → E5b
[ Sombra que no es de árboles · Atiende Estar · un techo o una tela sobre los juegos · ✎ Borrador ] → E5b
[ Ver otras 10 soluciones ]
[ Proponer mejoras para esta plaza ] → E6
Reparar algo que ya existía no está en esta lista: eso sigue como reporte.

(al tocar «Ver otras 10 soluciones»)
[ Ocultar las otras ]
Llegar
[ Senda interna accesible ] → E5b
[ Carteles y orientación ] → E5b
Estar
[ Asientos en un sector ] → E5b
[ Bebedero en la plaza ] → E5b
[ Baño público accesible ] → E5b
Hacer
[ Juegos infantiles inclusivos ] → E5b
[ Cancha o playón en un sector ] → E5b
Verde vivo
[ Mejor riego para los árboles ] → E5b
[ Un sector que pide menos agua ] → E5b
Luz de noche
[ Más luz en un sector ] → E5b
```

### E5b · Ficha de una solución para plazas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-e5b-ficha)

**Para qué:** conocer una solución y qué puede pasar con los otros temas.

**Cómo se comporta:**

- Mismas partes que P5, más «Qué puede pasar con los otros temas».
- Esos efectos son suposiciones: no se suman ni se compensan.
- El programa municipal relacionado lo carga una persona revisora, nunca la inteligencia artificial.

**Aceptación:**

- No hay un resultado final ni un saldo entre temas.

**Textos, en orden:**

```text
[ Volver ] → E5
Solución
Más árboles en un sector
Una opción para evaluar. No es una obra comprometida.
Borrador, sin revisión técnica ni de personas usuarias. Propuesta, no compromiso.
Qué resuelve
Un sector de juegos o de descanso que no tiene sombra, o que perdió árboles y nadie los repuso.
Atiende Estar y Verde vivo.
Tamaño | Un sector
Plazo | Sin dato
Costo | Sin dato
Quién ejecuta | A confirmar
Quién decide | A confirmar
Fuente de agua | ▲ Sin confirmar
Es obligatoria. Sin agua confirmada la propuesta se puede publicar, pero no presentar a un organismo.
Qué hace falta antes
Autorización y criterios de arbolado público: pendiente de revisión técnica. La especie la define una persona técnica; acá no se recomienda ninguna.
Cómo se comprueba que mejoró
Que se plantó, que prendió y que sigue vivo. Se mira varias veces, en fechas que fija una persona técnica.
Limitaciones y riesgos
Un árbol nuevo no da sombra enseguida. Sin agua, muere. Hay que mirar cables, luces y piso antes de elegir el lugar.
Efecto sobre el acceso
Movilidad reducida | ▲ A revisar
Ceguera o baja visión | Sin dato
Sordera o baja audición | Sin dato
Discapacidad intelectual o cognitiva | Sin dato
Personas mayores | ▲ A revisar
Niñez y quienes empujan un cochecito | Sin dato
Uso nocturno o trabajo de noche | Sin dato
Hipersensibilidad sensorial | Sin dato
Las raíces podrían levantar el piso. Mientras haya un «sin dato», la ficha no se puede dar por verificada.
Qué puede pasar con los otros temas
Son suposiciones, sin revisión técnica. No se suman ni se compensan.
Llegar · ▲ A considerar · Las raíces pueden levantar el piso de la senda.
Hacer · Sin dato · Nadie lo analizó.
Ambiente y riesgos · ✓ A favor · Suma lugares para protegerse del calor.
Luz de noche · ▲ A considerar · Las copas pueden tapar luces. Se avisa; no se propone podar.
Cuidado · ▲ A considerar · Pide riego y control durante años.
Memoria y lugar · ▲ A considerar · Si la plaza tiene un diseño original declarado, puede pedir otra revisión.
Programa municipal relacionado | Sin dato
Lo carga una persona revisora, nunca la IA. Sin fuente todavía · versión 0.1.
[ Usar en una propuesta ] → E6
```

### E6 · Proponer mejoras para una plaza

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-e6-armar)

**Para qué:** elegir una o varias mejoras, ver su orden y publicarlas.

**Cómo se comporta:**

- Tres pasos en la misma pantalla. «Atrás» no pierde lo elegido.
- Con dos mejoras o más se numeran las etapas y se muestran los choques conocidos. Las tablas están abajo.
- Lo que necesita agua lleva el aviso «Agua sin confirmar» y no se presenta hasta que se registre en G4.
- El título de la propuesta es la mejora elegida o, si son varias, «{n} mejoras para la plaza».

**Aceptación:**

- Algo que se rompió no se puede elegir como mejora.
- Sin choques conocidos lo dice, y aclara que puede haber otros.

**Textos, en orden:**

```text
[ Volver ] → E1
Proponer
Proponer mejoras para esta plaza
Plaza de ejemplo · Paso 1 de 3
1 Qué | 2 Orden | 3 Por qué
¿Para qué parte?
[ Toda la plaza ]
[ Juegos ]
[ Deporte ]
[ Estar o sombra ]
[ Circulación ]
[ Accesos ]
Qué se reportó en esta plaza
Sombra en los juegos | 6 vecinos
Senda levantada | ◌ Pocos vecinos
Agua junto a la canilla | ◌ Pocos vecinos
La hamaca rota es un arreglo: sigue como reporte.
Llegar
[ ] Senda interna accesible
[ ] Carteles y orientación
Estar
[ ] Asientos en un sector
[ ] Sombra que no es de árboles
[ ] Bebedero en la plaza
[ ] Baño público accesible
Hacer
[ ] Juegos infantiles inclusivos
[ ] Cancha o playón en un sector
Verde vivo
[ ] Más árboles en un sector
[ ] Mejor riego para los árboles
[ ] Un sector que pide menos agua
Luz de noche
[ ] Más luz en un sector
Podés elegir una o varias. No incluimos cámaras, rejas, cierres de horario ni nada sobre personas.
[ Siguiente ]
[ Cancelar ] → E1
Con cuenta completa.

(si falta algo o hay un error, uno por vez)
Elegí para qué parte es.
Elegí al menos una mejora.

(paso 2, con una sola mejora)
{plaza} · Paso 2 de 3
✓ Qué | 2 Orden | 3 Por qué
Piso
Senda interna accesible
No hay choques conocidos entre lo que elegiste. Puede haber otros que nadie anotó.
Qué se podrá presentar
Cada parte va a su organismo, que todavía está a confirmar. Una parte frenada no frena a las demás. Lo que necesita agua espera hasta que se confirme.
[ Atrás ]

(paso 3)
{plaza} · Paso 3 de 3
✓ Qué | ✓ Orden | 3 Por qué
Plaza de ejemplo · toda
Por qué lo proponés
(campo: «Contá qué pasa en la plaza y cómo ayudaría»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
Propuesta, no compromiso. Se ve como «una vecina o un vecino», nunca con tu nombre. Nadie queda obligado a cumplirla y no es un reclamo formal.
[ Publicar como propuesta comunitaria ]
[ Guardar borrador (solo lo ves vos) ] → G2

(al publicar)
{plaza} · Publicada
✓ Qué | ✓ Orden | ✓ Por qué
✓ Tu propuesta ya se puede ver.
{la mejora elegida, o «{n} mejoras para la plaza»}
{texto}
● Comunitaria | Todavía no elevada
Otros vecinos se pueden sumar. Como la armaste vos, la revisa otra persona.
[ Ver cómo la ven los demás ] → E6b
[ Ver lo que seguís ] → G2
[ Volver a la plaza ] → E1

(paso 2, con dos mejoras o más, después del título)
Orden sugerido, a revisar. Todavía no lo miró una persona técnica.
{n} · {etapa, de la tabla}
{mejoras elegidas de esa etapa}
▲ Agua sin confirmar (en las etapas 1 y 4)
Para resolver antes
{título}. {texto del choque, de la tabla}
La plataforma los señala y no los resuelve: lo hace quien revisa o quien ejecuta.
```

Las mejoras, su tema y su etapa. Las etapas 1 y 4 llevan «Agua sin confirmar».

| Mejora | Tema | Etapa |
|---|---|---|
| Senda interna accesible | Llegar | 2 · Piso |
| Carteles y orientación | Llegar | 5 · Uso |
| Asientos en un sector | Estar | 5 · Uso |
| Sombra que no es de árboles | Estar | 5 · Uso |
| Bebedero en la plaza | Estar | 1 · Agua y lo que va bajo el suelo |
| Baño público accesible | Estar | 1 · Agua y lo que va bajo el suelo |
| Juegos infantiles inclusivos | Hacer | 5 · Uso |
| Cancha o playón en un sector | Hacer | 5 · Uso |
| Más árboles en un sector | Verde vivo | 4 · Verde |
| Mejor riego para los árboles | Verde vivo | 1 · Agua y lo que va bajo el suelo |
| Un sector que pide menos agua | Verde vivo | 4 · Verde |
| Más luz en un sector | Luz de noche | 3 · Luz y postes |

Los choques que se avisan:

| Cuando se elige | Título | Texto |
|---|---|---|
| Más árboles en un sector + Más luz en un sector | Árboles y luz | Las copas pueden tapar la luz. |
| Más árboles en un sector + Senda interna accesible | Árboles y senda | Las raíces pueden levantar el piso. |
| Mejor riego para los árboles + Senda interna accesible | Riego y senda | Puede quedar agua o barro sobre la senda. |
| Bebedero en la plaza | Bebedero y desagüe | Puede quedar agua alrededor si no tiene salida. |
| Sombra que no es de árboles + Más luz en un sector | Techo y luz | Una estructura puede tapar la luz y la vista. |
| Un sector que pide menos agua + Más árboles en un sector | Menos agua y árboles | Regar menos podría chocar con plantar. |
| Juegos infantiles inclusivos | Juegos inclusivos y entrada | Si no se puede entrar sin escalón, los juegos no sirven. |

### E6b · Propuesta de la plaza, publicada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-e6b-publicada)

**Para qué:** leer una propuesta para una plaza y sumarse.

**Cómo se comporta:**

- Mismo comportamiento que P7, con las partes en orden y qué le falta a cada una.

**Aceptación:**

- Cada parte dice si ya se puede presentar o qué la frena.

**Textos, en orden:**

```text
[ Volver ] → E1
Propuesta
Sombra y senda para los juegos
Propuesta de una vecina o un vecino · Plaza de ejemplo · juegos
● Comunitaria | Todavía no elevada
Propuesta, no compromiso. Nadie está obligado a ejecutarla. No es un reclamo formal ni un pedido a un organismo.
Por qué
«A la tarde los chicos no pueden usar los juegos por el sol, y con el cochecito cuesta llegar.»
Evidencia
Sombra en los juegos | 7 reportes de 6 vecinos
Senda levantada | ◌ Pocos vecinos
[ Ver los reportes ] → E1b
Qué se propone
En este orden, sugerido y a revisar.
1 · Piso · Senda interna accesible · ▲ Falta revisar la norma
2 · Verde · Más árboles en un sector · ▲ Agua sin confirmar
[ Ver la ficha de los árboles ] → E5b
Para resolver antes
Árboles y senda. Las raíces pueden levantar el piso.
La plataforma lo señala y no lo resuelve.
Presentar por partes
Senda | Todavía no se puede
Árboles | Todavía no se puede
Quién decide y ejecuta | A confirmar
Cada parte va a su organismo. Se destraban cuando alguien revise la norma y confirme el agua.
Respaldo vecinal
◐ Respaldo en construcción
Pocos vecinos se sumaron. Con 3 vecinos distintos pasa a «con respaldo vecinal». Con 5 o más se muestra la cifra. Se cuenta una vez por vecino, aunque haya reportado en varios temas.
[ Sumarme a esta propuesta ]
Sumarte es una señal de apoyo, no un voto. Podés retirarte cuando quieras. Es una vez por persona y con cuenta completa.
[ Ver cómo se sigue una propuesta así ] → Q6
[ Proponer otra cosa para esta plaza ] → E6

(al tocar «Sumarme a esta propuesta»)
✓ Te sumaste. Tu nombre no se muestra.
[ Retirarme ]
```

### E7 · Luz de noche en la plaza

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e7-luz)

**Para qué:** ver qué se observó de la luz en un sector.

**Cómo se comporta:**

- Separa lo visto de noche de lo visto de día.
- Cómo se siente de noche se muestra solo con 5 vecinos o más.

**Aceptación:**

- No dice si el lugar es seguro.
- Si la plaza cierra, alcanza con lo que se ve desde el borde.

**Textos, en orden:**

```text
[ Volver ] → E1
Plaza
Luz de noche
Plaza de ejemplo · sector para estar
4 luminarias cargadas
No es el total. Son las que alguien cargó en este sector.
Qué se vio
3 dic · de noche · Una luminaria apagada · ▲ Con problema reportado
1 dic · de día · Una luz encendida de día · Observado
Lo que se ve de día no dice si una luz funciona de noche.
Luces tapadas | Sin dato
Por copas, carteles o cables. Se avisa a quien corresponda. No se propone podar.
Cómo se siente de noche | ◌ Pocos vecinos
Se muestra solo cuando lo cuentan 5 vecinos o más. Sin puntaje ni color. No dice si el lugar es seguro.
[ Reportar algo de la luz ] → E2b
[ Proponer más luz en un sector ] → E6
No organizamos ni sugerimos recorridos de noche. Contá solo lo que viste si ya estabas ahí. Si la plaza cierra, alcanza con lo que se ve desde el borde.
Los datos de energía son del organismo, con su fuente. No prometemos ahorros.
```

### E8 · Ruido en la plaza

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e8-ruido)

**Para qué:** ver qué se escucha en la plaza según el momento.

**Cómo se comporta:**

- Un momento por vez. Los tipos y el mínimo de 5 son los de R1.

**Aceptación:**

- No se graba, no se mide y no se dice si algo es legal.

**Textos, en orden:**

```text
[ Volver ] → E1
Plaza
Ruido
Plaza de ejemplo · sector para estar
¿De qué momento?
[ Mañana ]
[ Tarde ]
[ Noche ]
[ Madrugada ]
Qué se escucha a la mañana
Tránsito | 7 vecinos
Obras o máquinas | Pocos vecinos
Música o un evento | Sin dato
Bocinas y alarmas | Sin dato
Otra cosa | Sin dato
Con menos de 5 vecinos decimos «pocos vecinos». «Sin dato» no quiere decir que no haya ruido.
Dificulta descansar o estar | ◌ Pocos vecinos
Es lo que cuentan las personas. Va aparte de lo que se escucha.
[ Contar un ruido ] → E2b
[ Ver qué se puede hacer por el ruido de la noche ] → R3
Contá el sonido, no a personas. No medimos decibeles, no grabamos y no decimos si algo es legal o no.

(al elegir «Tarde»; cada momento cambia el título y los estados)
Qué se escucha a la tarde
Tránsito | Sin dato
Obras o máquinas | Sin dato
Música o un evento | Pocos vecinos
```

### E10 · Revisión de plazas y parques

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-e10-revision)

**Para qué:** cargar plazas, unir reportes con su plaza y ubicar los que quedaron en «Otro problema».

**Cómo se comporta:**

- Solo para personas revisoras.
- Para cargar una plaza hacen falta nombre, tipo, fuente y fecha.
- Un reporte se une a mano. No se usa una distancia en metros.
- Se puede deshacer. Queda registrado quién lo hizo y cuándo.

**Aceptación:**

- Un reporte sin plaza confirmada no cuenta en ninguna ficha.

**Textos, en orden:**

```text
[ Volver ] → Pendientes
Revisión
Plazas y parques
Para la persona revisora
Cargar una plaza o un parque
Nombre
(campo: «Como la conocen en el barrio»)
Tipo
[ Plaza ]
[ Parque ]
[ Espacio deportivo ]
[ Otro ]
De dónde sale el dato
(campo: «Quién lo informó»)
Fecha del dato
(campo: fecha)
Quién la mantiene | A confirmar
[ Cargarla en la lista ]
Reportes sin plaza confirmada
«No hay sombra en los juegos.»
La persona escribió: «la placita de la escuela» · 6 dic
¿Cuál es?
( ) Parque de ejemplo
( ) Plaza de ejemplo
( ) Plaza del barrio de ejemplo
( ) Polideportivo de ejemplo
( ) Ninguna: falta cargarla
[ Confirmar ]
«Otro problema», para ubicar
«El cartel de la entrada no se lee.» · 5 dic
¿De qué tema es?
[ Llegar ]
[ Estar ]
[ Hacer ]
[ Verde vivo ]
[ Ambiente y riesgos ]
[ Luz de noche ]
[ Rechazar ]
Un reporte sin plaza confirmada no cuenta en ninguna ficha.
Solo para personas revisoras.

(si falta algo o hay un error, uno por vez)
Elegí una opción.
Escribí el nombre.
Elegí el tipo.
Escribí de dónde sale el dato.
Poné la fecha del dato.

(al confirmar)
✓ Quedó unido a {lugar}.
Queda registrado quién lo confirmó y cuándo. No usamos un radio en metros.
[ Deshacer ]

(al elegir el tema de un «Otro problema»)
✓ Quedó en {tema}.
[ Deshacer ]

(al cargar una plaza)
✓ {nombre} quedó en la lista.
Fuente: {fuente}. Quién la mantiene: a confirmar.
[ Cargar otra ]
[ Ver la lista ] → E0

(al tocar «Rechazar»)
¿Por qué no se publica?
( ) Apunta a una persona o a un grupo
( ) Tiene datos personales
( ) No es sobre una plaza o un parque

(al elegir el motivo)
✓ No se publica: {motivo}.
[ Deshacer ]

(al confirmar «Ninguna: falta cargarla»)
✓ Quedó esperando a que se cargue la plaza.
Queda registrado quién lo confirmó y cuándo. No usamos un radio en metros.
[ Deshacer ]
```

## 3. Qué falta antes de programarlas

- Los pedidos de `PEDIDO_COLA_SERVIDOR_ESPACIOS_VERDES.md`: hoy no existe la plaza como lugar en la base.
- Una lista cargada de plazas y parques. Mientras no exista, E2a funciona con el nombre escrito.
- La carga de fotos, que la especificación no encontró en el servidor.
- El cuestionario de la visita es la versión 0.1 y todavía no lo usó nadie: conviene probarlo con personas antes de programarlo entero.
