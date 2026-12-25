# Fichas de las pantallas comunes de planificación

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 4, después de la Ola 3 y de que existan las rutas del servidor que faltan (sección 3).

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 10 pantallas. Sirven para todos los temas: la entrada, los reportes, lo que uno sigue, las propuestas, el catálogo, las tareas de quienes revisan y el aviso de riesgo. Se suman a las de paradas que ya se comparten: P8 (comparar), P9 (seguimiento), P10 (verificar en el lugar), P11 (borrador con ayuda), P12 y P13 (revisar). Las decisiones de origen están en ADR-089 a ADR-093.

## 1. Reglas

Valen las de `FICHAS_PANTALLAS_PARADAS.md` §1. Además, para todos los temas de planificación:

- **Algo que existía y se rompió es un arreglo.** Sigue como reporte hasta que se repara. No arma una propuesta ni aparece entre las soluciones.
- **Un riesgo se avisa, no se propone.** Se guarda como derivado y se abre E9. No pide respaldo.
- **Una propuesta a la que le falta algo se publica igual, con su aviso.** Con la norma pendiente o el agua sin confirmar se puede leer y apoyar, pero no presentar a un organismo. La norma se destraba en G8 y el agua, en G4.
- **Se comprueba en el lugar.** Hacen falta 3 personas distintas con cuenta completa, con una foto de estos días o un reporte cerrado, y una persona revisora (G3). En ruido se comprueba sin foto.
- **Los comercios que se suman a un acuerdo se cuentan aparte.** No suman al respaldo de los vecinos y no se muestra cuáles son.
- Las listas van por fecha, por orden alfabético o en el orden de la calle. Nunca por urgencia, por necesidad ni por apoyo.
- La foto es siempre opcional para contar algo. Donde se puede sumar, el botón cambia por «✓» con la foto y «Quitar». Sin personas, patentes ni frentes de casas que se puedan reconocer.
- El filtro de datos personales de P3 se aplica a todos los textos. También rechaza lo que señala una vivienda, a una persona o a un comercio (V8).
- Al enviar, el foco va al mensaje que confirma. Al cambiar de paso, al título.
- El lugar elegido se cambia desde el selector de la cabecera, igual en todas.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice adónde lleva. `( )` es una opción única y `[ ]`, una que se suma a otras.
- `|` separa lo que va en la misma línea.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo.
- `{…}` se completa con el dato.

Lugares, fechas, cantidades y propuestas son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

Los códigos con P (P1 a P13) están en `FICHAS_PANTALLAS_PARADAS.md`; los demás, en la ficha de su tema.

### Planificación del lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-hub)

**Para qué:** entrar a cada tema y a lo que está en marcha en el lugar elegido.

**Cómo se comporta:**

- El lugar viene del selector. Si se cambia, todo lo que se abre desde acá usa el lugar nuevo.
- El orden de los temas es fijo. No depende de cuántos reportes tenga cada uno.

**Aceptación:**

- Desde acá se llega a todas las fichas de temas, a «Propuestas de este lugar», a «Lo que seguís» y al catálogo.

**Textos, en orden:**

```text
Planificación del lugar
Lugar elegido: Caucete
Cada tema se lee con la misma regla: sin puntajes ni ranking, y «sin dato» no es cero. Las cifras dicen cuántas cuadras o tramos se relevaron.
Lo que hay en marcha
[ Propuestas de este lugar · De todos los temas, para leer y sumarte ] → G5
[ Lo que seguís · Tus borradores, propuestas y reportes ] → G2
[ Qué se puede proponer · Las soluciones, por tema ] → G7
Por tema
[ Paradas de colectivo · Ficha, reporte, propuestas y seguimiento ] → P1
[ Veredas y rampas · Recorrido, tramo y esquinas ] → V2
[ Sombra y arbolado · Árboles, plantación y agua ] → S1
[ Iluminación · Luminarias y obstrucciones ] → I1
[ Ruido · Fuente por momento ] → R1
[ Carteles, cables y señales · Con derivación de riesgo ] → C1
Por lugar
[ Localidad · Qué se relevó y qué falta ] → Q1
[ Barrio o paraje · Sus cuadras y qué se relevó ] → Q13
[ Cuadra · Varios temas en el mismo lugar ] → Q2
[ Corredor entre localidades · Tramos y quién se ocupa ] → Q3
[ Plazas y parques · Lista, ficha, visita y propuestas ] → E0
Otros temas
[ Agua acumulada ] → Q14
[ Calor ] → Q8
[ Punto de encuentro oficial ] → Q9
[ Residuos ] → Q10
[ Bicisendas ] → Q11
```

### G1 · Reportes de un punto

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-g1-reportes)

**Para qué:** leer uno por uno los reportes de una parada, un tramo, un árbol o una luminaria.

**Cómo se comporta:**

- Es una sola pantalla para todos los temas. Cambian el nombre del lugar, los filtros y el botón de reportar. En veredas es V9 y en plazas, E1b.
- Los filtros son las cosas que se miran en ese lugar y que tienen reportes.
- Con un filtro que tiene menos de 5 vecinos distintos no se da la cifra, pero los reportes se siguen leyendo.
- Se muestran de a 5, del más nuevo al más viejo. «Ver más» suma los que siguen.

**Aceptación:**

- Ningún reporte muestra quién lo hizo, y el servidor no manda ese dato a la pantalla.
- Con 4 vecinos en un filtro no aparece ningún número.

**Textos, en orden:**

```text
[ Volver ] → P1
Parada
Reportes de esta parada
Parada de ejemplo · Av. de los Ríos
[ Todos ]
[ Señalización ]
[ Iluminación ]
Hay reportes de señalización e iluminación.
Último dato: 12 dic. Solo los reportes confirmados para esta parada.
[ Señalización · 12 dic · En evaluación · El cartel está tapado por una rama. ] → Detalle del reporte
[ Señalización · 9 dic · En evaluación · No se lee qué colectivos paran. ] → Detalle del reporte
[ Iluminación · 7 dic · Recibido · De noche no se ve si viene el colectivo. ] → Detalle del reporte
[ Señalización · 2 dic · En evaluación · El poste no tiene cartel. ] → Detalle del reporte
[ Señalización · 29 nov · Recibido · Falta el cartel con los horarios. ] → Detalle del reporte
[ Ver más ]
Del más nuevo al más viejo. Nunca se muestra quién reportó.
[ Reportar un problema en esta parada ] → P3

(al tocar «Señalización»)
7 reportes de 6 vecinos sobre señalización.
[ Señalización · 24 nov · Recibido · El cartel está despintado. ] → Detalle del reporte

(al tocar «Iluminación»)
Iluminación: datos insuficientes.
Reportaron menos de 5 vecinos, por eso no damos la cifra. Podés leer cada reporte.
[ Iluminación · 26 nov · En gestión · La luz más cercana está apagada. ] → Detalle del reporte

(al tocar «Ver más»)
[ Iluminación · 26 nov · En gestión · La luz más cercana está apagada. ] → Detalle del reporte
[ Señalización · 24 nov · Recibido · El cartel está despintado. ] → Detalle del reporte
[ Señalización · 18 nov · Recibido · El cartel mira para el otro lado. ] → Detalle del reporte
[ Señalización · 11 nov · Recibido · No se sabe si la parada es de este lado. ] → Detalle del reporte
```

### G2 · Lo que seguís

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-g2-seguis)

**Para qué:** volver a un borrador, una propuesta o un reporte propio, y ver qué cambió.

**Cómo se comporta:**

- Solo la ve la propia persona, con su cuenta. No es una página que se pueda compartir.
- «Novedad» marca lo que cambió desde la última visita a esta pantalla.
- Borrar un borrador pide confirmación. No borra propuestas publicadas.
- Una visita a una plaza guardada a medias también queda en los borradores.

**Aceptación:**

- Otra cuenta no puede abrir esta lista ni con el enlace.
- No se manda ningún correo ni aviso al teléfono.

**Textos, en orden:**

```text
[ Volver ] → Mi cuenta
Mi cuenta
Lo que seguís
Lo que empezaste, armaste, apoyaste o reportaste. Esta pantalla solo la ves vos.
Tus borradores
Iluminación peatonal en la parada
Parada de ejemplo · Av. de los Ríos · te falta contar por qué lo proponés · guardado el 20 dic
[ Seguir ] → P6
[ Borrar ]
Propuestas que armaste
[ Asiento en la parada · Comunitaria · Respaldo en construcción · sin cambios desde el 14 dic ] → P8
Propuestas a las que te sumaste
[ Cartel y refugio · ● Novedad · Pasó a «en revisión» · 19 dic ] → P8
[ Rampa en la esquina y arreglo del piso · Comunitaria · Sin cambios desde el 15 dic ] → V7
Reportes que seguís
[ Luminaria · Centro · ● Novedad · Lo corroboraste · pasó a «en gestión»: se pidió la reparación al organismo responsable · 11 dic ] → Detalle del reporte
[ Vereda · Trinidad · En evaluación · Lo reportaste · 7 dic ] → Detalle del reporte
«Novedad» marca lo que cambió desde tu última visita. Los cambios se ven solo acá: no mandamos correos ni avisos al teléfono.

(al tocar «Borrar», con role="alert")
¿Borrar este borrador? No se puede recuperar.
[ Sí, borrar ]
[ No ]

(si no quedan borradores)
No tenés borradores. Cuando guardes una propuesta a medias, la vas a ver acá.
```

### G5 · Propuestas de este lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-g5-propuestas)

**Para qué:** leer lo que propusieron otras personas, de todos los temas, y sumarse.

**Cómo se comporta:**

- Ordenadas de la más nueva a la más vieja. No hay orden por apoyo ni por urgencia.
- La lista de temas muestra solo los que tienen alguna propuesta, por orden alfabético.
- Muestra 6 y después «Ver más».
- Cada propuesta abre su detalle: P7, V7, S9, C6, Q12 o E6b según el tema. Luz, ruido, agua, calor, residuos y bici usan G6.

**Aceptación:**

- Elegir un tema cambia la cantidad y la lista sin recargar la página, y el cambio se anuncia.
- No aparece ningún puntaje ni posición.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Propuestas
Propuestas de este lugar
Lo que propusieron vecinas y vecinos, de todos los temas.
Tema
(lista: Todos / Agua / Bici / Calor / Carteles / Luz / Paradas / Plazas / Residuos / Ruido / Sombra / Varios temas / Veredas)
12 propuestas
[ Paradas · 19 dic · Cartel y refugio · Parada de ejemplo · ✓ Con respaldo vecinal ] → P7
[ Veredas · 15 dic · Rampa en la esquina y arreglo del piso · Tramo de vereda de ejemplo · ◐ Respaldo en construcción ] → V7
[ Plazas · 14 dic · Sombra y senda para los juegos · Plaza de ejemplo · ◐ Respaldo en construcción ] → E6b
[ Sombra · 13 dic · Plantar un árbol en la vereda · Tramo de vereda de ejemplo · ◐ Respaldo en construcción ] → S9
[ Luz · 12 dic · Luminaria nueva en una zona oscura · Tramo de vereda de ejemplo · ◐ Respaldo en construcción ]
[ Carteles · 11 dic · Acuerdo sobre los carteles del tramo · Tramo de vereda de ejemplo · ◐ Respaldo en construcción ] → C6
[ Ver más ]
Van de la más nueva a la más vieja. No se ordenan por apoyo ni por urgencia.
[ Proponer algo: elegí un tema ] → Planificación del lugar
[ Ver qué se puede proponer ] → G7
```

### G6 · Una propuesta publicada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-g6-propuesta)

**Para qué:** leer una propuesta de luz, ruido, agua, calor, residuos o bici, y sumarse.

**Cómo se comporta:**

- Es la misma pantalla para esos seis temas. Cambian los textos de «Por qué», «Evidencia» y «Qué se propone».
- El aviso debajo de lo que se propone dice qué le falta para poder presentarse. Es uno de los de la tabla de abajo.
- Sumarse pide cuenta completa, cuenta una vez por persona y se puede retirar.

**Aceptación:**

- Con 4 personas sumadas el texto dice «Pocos vecinos se sumaron» y no da la cifra.
- Después de sumarse, «Retirarme» está a la vista.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Propuestas
Luminaria nueva en una zona oscura
Propuesta de una vecina o un vecino · Tramo de vereda de ejemplo
● Comunitaria | Todavía no elevada
Propuesta, no compromiso. Nadie está obligado a ejecutarla. No es un reclamo formal ni un pedido a un organismo.
Por qué
«De noche esa parte queda a oscuras y cuesta ver el piso.»
Evidencia
Zonas sin luz | 6 vecinos
Con menos de 5 vecinos decimos «pocos vecinos» en lugar de la cifra.
Qué se propone
Luminaria nueva en una zona oscura
Falta revisar la norma.
Quién decide y ejecuta | A confirmar
Respaldo vecinal
◐ Respaldo en construcción
Pocos vecinos se sumaron. Con 3 vecinos distintos pasa a «con respaldo vecinal». Con 5 o más se muestra la cifra.
[ Sumarme a esta propuesta ]
Sumarte es una señal de apoyo, no un voto. Podés retirarte cuando quieras. Es una vez por persona y con cuenta completa.
Cómo sigue
Una persona revisora comprueba que la evidencia y la solución coinciden con lo que dice. Después, quien la armó puede presentarla a un organismo. Cada paso queda con fecha.
[ Ver un ejemplo de seguimiento ] → P9
[ Ver las otras propuestas ]

(al tocar «Sumarme a esta propuesta»)
✓ Te sumaste. Tu nombre no se muestra.
[ Retirarme ]
```

Los otros temas usan la misma pantalla. Cambian estos textos:

| Tema | Título de ejemplo | Evidencia | Qué se propone | Aviso |
|---|---|---|---|---|
| Luz | Luminaria nueva en una zona oscura | Zonas sin luz: 6 vecinos | Luminaria nueva en una zona oscura | Falta revisar la norma. |
| Agua | Desagüe para la lluvia en la esquina | Agua acumulada: 5 vecinos | Desagüe para el agua de lluvia en la esquina | Falta que lo mire una persona técnica. |
| Calor | Bebedero en el corredor | Agua para tomar: Pocos vecinos | Puesto de agua en el corredor | Hace falta confirmar que llega la red de agua. |
| Residuos | Contenedores en la esquina | Residuos acumulados: 5 vecinos | Contenedores en la esquina | Falta definir quién los vacía. |
| Ruido | Mediación por el ruido de la noche | Ruido de noche: Pocos vecinos | Mediación vecinal por ruido nocturno | Es voluntaria. Nadie está obligado a participar. |
| Bici | Unir el corte del cruce | Corte en el cruce: Pocos vecinos | Unir un corte entre dos tramos | Falta revisar la norma. |

### G7 · Qué se puede proponer

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-g7-catalogo)

**Para qué:** ver las soluciones de cada tema antes de armar una propuesta.

**Cómo se comporta:**

- Un tema por vez. Los 11 temas y las 50 soluciones están en la tabla de abajo.
- Una solución con ficha es un enlace. Las que dicen «Sin escribir» no se abren.
- La cuenta de revisadas, en borrador y sin escribir sale de los datos.

**Aceptación:**

- Una solución sin ficha escrita no se puede tocar y no parece un enlace.
- No hay cámaras, rejas, cierres de horario, podas ni nada sobre personas o grupos.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Soluciones
Qué se puede proponer
Soluciones para evaluar, por tema. No son obras comprometidas.
Revisión técnica | 0 de 50 revisadas
18 tienen la ficha en borrador y 32 todavía no están escritas. Las de plazas abren la misma de ejemplo. Igual se pueden proponer: la propuesta lo avisa. Las revisa el área técnica del municipio de cada departamento.
Elegí un tema
[ Paradas ]
[ Veredas ]
[ Sombra ]
[ Luz ]
[ Ruido ]
[ Carteles ]
[ Plazas ]
[ Agua ]
[ Calor ]
[ Residuos ]
[ Bici ]
Paradas
[ Señalización de la parada y los recorridos · ✎ Borrador ] → P5
Iluminación peatonal en la parada · Sin escribir
Refugio techado · Sin escribir
Asiento · Sin escribir
Andén y rampa accesibles · Sin escribir
Cruce peatonal demarcado cerca · Sin escribir
Acá no hay cámaras, rejas, cierres de horario, podas ni nada sobre personas o grupos.
[ Proponer algo: elegí un tema ] → Planificación del lugar
```

El catálogo completo. «Borrador» tiene la ficha escrita y sin revisar; «sin escribir» todavía no tiene ficha.

| Tema | En borrador | Sin escribir |
|---|---|---|
| Paradas | Señalización de la parada y los recorridos | Iluminación peatonal en la parada; Refugio techado; Asiento; Andén y rampa accesibles; Cruce peatonal demarcado cerca |
| Veredas | Rampa o vado accesible en esquina | Reparación del piso; Nivelación de desniveles y raíces; Despejar el paso; Puente de acceso seguro sobre la acequia |
| Sombra | Plantación de un árbol en la vereda | Ninguna |
| Luz | Luminaria nueva en una zona oscura | Luz orientada a la vereda; Luz en una esquina o un cruce; Mover un cartel o un cable que tapa la luz |
| Ruido | Mediación vecinal por ruido nocturno | Zona de silencio señalizada; Ordenar el tránsito pesado |
| Carteles | Acuerdo sobre los carteles del tramo | Despejar señales tapadas por carteles; Ordenar cables y postes; Señales iguales para paradas y recorridos |
| Plazas | Senda interna accesible; Carteles y orientación; Asientos en un sector; Sombra que no es de árboles; Bebedero en la plaza; Baño público accesible; Juegos infantiles inclusivos; Cancha o playón en un sector; Más árboles en un sector; Mejor riego para los árboles; Un sector que pide menos agua; Más luz en un sector | Ninguna |
| Agua | Ninguna | Desagüe para la lluvia en la esquina; Limpieza o arreglo de la cuneta; Cruce de acequia; Piso que deja pasar el agua |
| Calor | Ninguna | Sombra que no es de árboles, en una parada o plaza; Puesto de agua en el corredor; Materiales que juntan menos calor |
| Residuos | Ninguna | Contenedores en una esquina o plaza; Punto de reciclaje; Retiro de restos de poda y escombro; Jornada de limpieza voluntaria |
| Bici | Ninguna | Unir un corte entre dos tramos; Cruce demarcado para bicicletas; Lugar para dejar bicicletas; Carteles de la red |

### G3 · Aceptar una verificación

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-g3-aceptar)

**Para qué:** que una persona revisora decida si una mejora quedó comprobada en el lugar.

**Cómo se comporta:**

- Solo para personas revisoras. Nadie acepta la verificación de una propuesta que armó: el servidor lo rechaza.
- Se llega desde «Pendientes» cuando hay 3 personas distintas con cuenta completa. Con foto de estos días o reporte cerrado, salvo en ruido, donde no se pide foto.
- «Verificada en el lugar» se habilita con las tres respuestas en «Sí». Con un «No» solo queda «Observada».
- El motivo es público. Antes de guardar se confirma, y lo guardado no se borra.

**Aceptación:**

- Con una respuesta en «No» no se puede guardar «Verificada en el lugar» ni llamando directo al servidor.
- La cifra exacta de confirmaciones se ve solo en esta pantalla.

**Textos, en orden:**

```text
[ Volver ] → Pendientes
Revisión
¿Quedó verificada en el lugar?
Cartel y refugio · Parada de ejemplo · Av. de los Ríos
Qué se informó | Ejecutada
El organismo informó que la obra terminó. 15 jun, con comprobante.
Qué contaron los vecinos
Está y funciona | 3 personas
Está, pero con problemas | Ninguna
No está | Ninguna
Foto · 16 jun | Foto · 18 jun | Foto · 20 jun
Son 3 personas distintas, con cuenta completa y foto con fecha. La cifra exacta se ve solo en esta pantalla: al público le decimos «pocas confirmaciones» hasta llegar a 5.
¿Las fotos son de este lugar?
Compará con el mapa y con la ficha de la parada.
( ) Sí
( ) No
¿Muestran que la mejora está y funciona?
El cartel se lee y el refugio da reparo.
( ) Sí
( ) No
¿Las fotos cuidan a las personas?
No se ven caras, patentes ni frentes de casas que se puedan reconocer.
( ) Sí
( ) No
Pasar a
Verificada en el lugar · Primero respondé las tres preguntas.
( ) Observada: Algo no cierra. La ficha de la parada no cambia y se muestran las dos cosas.
Motivo público
(campo: «Por ejemplo: tres personas confirmaron con fotos que el cartel se lee»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
[ Guardar decisión ]
[ Cancelar ] → Pendientes
Solo para personas revisoras. Nadie acepta la verificación de una propuesta que armó.

(si falta algo o hay un error, uno por vez)
Respondé las tres preguntas.
Elegí a qué estado pasa.
Contá el motivo con al menos 10 letras.

(con las tres respuestas en «Sí», en lugar de «Verificada en el lugar · Primero respondé…»)
( ) Verificada en el lugar: Señalización y refugio pasan a «mejorada» en la ficha de la parada.

(al guardar)
Vas a pasar la propuesta a «verificada en el lugar». Queda registrado y no se borra.
[ Sí, guardar ]
[ Volver ]

(al confirmar)
✓ Listo. La propuesta pasó a «verificada en el lugar».
Motivo público: {texto}
[ Ver el seguimiento ] → P9
[ Volver a pendientes ] → Pendientes

(con alguna respuesta en «No»)
Verificada en el lugar · No se puede: respondiste «No» en una de las tres preguntas.

(al guardar, si eligió «Observada»)
Vas a pasar la propuesta a «observada». Queda registrado y no se borra.
[ Sí, guardar ]
[ Volver ]

(al confirmar, si eligió «Observada»)
✓ Listo. La propuesta pasó a «observada».
Motivo público: {texto}
[ Ver el seguimiento ] → P9
[ Volver a pendientes ] → Pendientes
```

### G4 · Registrar qué pasó

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-g4-registrar)

**Para qué:** anotar qué hizo o contestó un organismo, con fecha y comprobante.

**Cómo se comporta:**

- Solo para quien armó la propuesta, después de que otra persona la revisó (decisión de la DH, 24-dic-2026). Se entra desde su seguimiento (P9), con «Registrar qué pasó».
- El servidor rechaza a cualquier otra cuenta, aunque entre por la dirección directa.
- Sin comprobante no se registra nada.
- La pregunta del texto cambia según lo que pasó.
- Nada se borra. «Corregir algo ya registrado» suma un registro nuevo.
- «Confirmó de dónde sale el agua» quita el aviso de agua sin confirmar en árboles, riego, bebederos y baños.
- La plataforma no envía nada: acá se anota lo que ya pasó.

**Aceptación:**

- El hecho aparece en P9 con su fecha y sin el nombre de quien lo registró.

**Textos, en orden:**

```text
[ Volver ] → P9
Seguimiento
Registrar qué pasó
Cartel y refugio · Parada de ejemplo · Av. de los Ríos
Solo hechos con fecha y comprobante. La plataforma no envía nada al organismo: acá queda anotado lo que ya pasó.
Último registro
El organismo contestó
21 mar · con comprobante
¿Qué pasó?
( ) Se presentó a un organismo: Es el primer paso, después de la revisión.
( ) El organismo la recibió: Acusó recibo.
( ) El organismo contestó
( ) Informó una fecha o un plazo
( ) Informó que la obra terminó: Falta que los vecinos lo comprueben en el lugar.
( ) La descartó o la postergó
( ) Confirmó de dónde sale el agua: Para árboles, riego, bebederos y baños. Destraba que se puedan presentar.
( ) Corregir algo ya registrado: Lo anterior no se borra: se suma la corrección.
¿Qué día pasó?
(campo: fecha)
¿Qué organismo?
(campo: «El área, sin nombres de personas»)
Comprobante
La nota sellada, el número de trámite o la respuesta. Tapá los datos de personas antes de subirlo.
[ Adjuntar comprobante ]
Contalo en pocas palabras
(campo: «Contalo con las palabras del organismo»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
[ Registrar ]
[ Cancelar ] → P9
Solo para quien armó la propuesta, después de que otra persona la revisó.

(si falta algo o hay un error, uno por vez)
Elegí qué pasó.
Poné el día en que pasó.
Escribí qué organismo es.
Adjuntá el comprobante. Sin comprobante no se registra.
Contalo con al menos 10 letras.

(con «Informó una fecha o un plazo», en lugar de «Contalo en pocas palabras»)
¿Qué fecha o plazo informó?

(con «La descartó o la postergó»)
¿Qué motivo dio?

(con «Confirmó de dónde sale el agua»)
¿De dónde sale el agua?

(con «Corregir algo ya registrado»)
¿Qué corregís y por qué?

(al tocar «Adjuntar comprobante»)
✓ Comprobante de ejemplo
[ Quitar ]

(al tocar «Registrar»)
Vas a registrar: {lo que pasó}. Lo va a ver cualquiera y no se borra.
[ Sí, registrar ]
[ Volver ]

(al confirmar)
✓ Quedó registrado. {lo que pasó}.
En el seguimiento figura que lo registró quien armó la propuesta, sin su nombre.
[ Ver el seguimiento ] → P9
[ Volver a lo que seguís ] → G2

(con «Confirmó de dónde sale el agua», {lo que pasó} se escribe así)
Se confirmó de dónde sale el agua
```

### G8 · Revisar una solución

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-g8-revisarficha)

**Para qué:** que una persona técnica revise la ficha de una solución y diga si se puede usar para presentar propuestas.

**Cómo se comporta:**

- Solo para quien designe el área técnica del municipio del departamento (decisión de la DH, 24-dic-2026). Quien escribió la ficha no la revisa.
- **Regla propuesta por el diseño:** la revisión vale para las propuestas del departamento de quien la revisó. En otro departamento la revisa su municipio, porque las normas son de cada municipio.
- «Verificada» se habilita con la norma citada, el efecto elegido en los ocho grupos, ninguno en «Sin dato», y al menos una persona usuaria que la haya mirado. Si no, dice qué falta.
- Guardar cambia el estado de la ficha y el aviso de todas las propuestas del departamento que la usan.
- Cada revisión queda con su versión, su fecha y su motivo.

**Aceptación:**

- Con un grupo en «Sin dato» no se puede guardar «Verificada».
- Revisar una solución no aprueba ninguna obra, y la pantalla lo dice.

**Textos, en orden:**

```text
[ Volver ] → Pendientes
Revisión técnica
Revisar una solución
Rampa o vado accesible en esquina · veredas · versión 0.1
Revisar una solución sirve para todas las propuestas de tu departamento que la usan. En otro departamento la revisa su municipio. No aprueba ninguna obra. Quien escribió la ficha no la revisa.
[ Leer la ficha completa ] → V5
1 · Norma que se aplica
( ) La encontré: Se cita con su versión y dónde leerla
( ) No la encontré: La propuesta sigue sin poder presentarse
2 · Efecto sobre el acceso
Uno por cada grupo.
Movilidad reducida
(lista: Elegí / Mejora / Sin efecto / A revisar / Sin dato)
Ceguera o baja visión
(lista: Elegí / Mejora / Sin efecto / A revisar / Sin dato)
Sordera o baja audición
(lista: Elegí / Mejora / Sin efecto / A revisar / Sin dato)
Discapacidad intelectual o cognitiva
(lista: Elegí / Mejora / Sin efecto / A revisar / Sin dato)
Personas mayores
(lista: Elegí / Mejora / Sin efecto / A revisar / Sin dato)
Niñez y quienes empujan un cochecito
(lista: Elegí / Mejora / Sin efecto / A revisar / Sin dato)
Uso nocturno o trabajo de noche
(lista: Elegí / Mejora / Sin efecto / A revisar / Sin dato)
Hipersensibilidad sensorial
(lista: Elegí / Mejora / Sin efecto / A revisar / Sin dato)
3 · ¿La miraron personas que la van a usar?
( ) Sí: Al menos una persona de los grupos de arriba
( ) Todavía no
4 · ¿Cómo queda la ficha?
( ) En revisión: Falta completar algo
Verificada · No se puede: falta citar la norma.
( ) Vuelve a borrador: Hay algo para corregir
Motivo, lo ve cualquiera
(campo: «Qué miraste y qué falta»)
{n} letras (mínimo 10)
[ Guardar la revisión ]
[ Cancelar ] → Pendientes
Solo para quien designe el área técnica del municipio de este departamento.

(si falta algo o hay un error, uno por vez)
Contá si encontraste la norma.
Escribí cuál es la norma y su versión.
Falta elegir el efecto en algún grupo.
Contá si la miraron personas usuarias.
Elegí cómo queda la ficha.
Contá el motivo, con al menos 10 letras.

(al elegir «La encontré»)
Cuál es, qué versión y dónde se lee
(campo: «Nombre, versión y enlace»)

(con la norma citada, en lugar de «Verificada · No se puede: falta citar la norma.»)
Verificada · No se puede: falta el efecto en algún grupo.

(con los ocho efectos elegidos)
Verificada · No se puede: falta que la miren personas usuarias.

(con personas usuarias que la miraron)
( ) Verificada: La norma está, la vieron personas usuarias y no quedan «sin dato»

(al guardar «En revisión»)
✓ La ficha quedó: en revisión.
{texto}
Las propuestas que la usan siguen con su aviso y todavía no se pueden presentar.
[ Ver el catálogo ] → G7
[ Volver a pendientes ] → Pendientes

(al guardar «Verificada»)
✓ La ficha quedó: verificada.
{texto}
Las propuestas que la usan dejan de mostrar «falta revisar la norma» y ya se pueden presentar, si no les falta otra cosa.
[ Ver el catálogo ] → G7
[ Volver a pendientes ] → Pendientes

(al guardar «Vuelve a borrador»)
✓ La ficha quedó: borrador.
{texto}
Las propuestas que la usan siguen con su aviso y todavía no se pueden presentar.
[ Ver el catálogo ] → G7
[ Volver a pendientes ] → Pendientes

(con algún grupo en «Sin dato»)
Verificada · No se puede: hay un grupo «sin dato».
```

### E9 · Reporte con riesgo ahora

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola4-riesgo)

**Para qué:** decirle a la persona que se aleje, y qué pasa con su reporte.

**Cómo se comporta:**

- Sirve para todos los temas. Se llega cuando alguien marca que hay riesgo.
- El reporte se guarda como derivado. No pasa a ser propuesta, no pide respaldo y no aparece en las listas públicas de propuestas.
- Siempre muestra el 911 (decisión de la DH, 24-dic-2026). Los números de luz, agua y gas se suman cuando cada empresa u organismo los confirme por escrito, con fecha. Hasta entonces no se muestra ningún otro.
- «Llamar al 911» abre el teléfono.

**Aceptación:**

- El título recibe el foco al abrir la pantalla.
- No promete respuesta ni plazo.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Reporte
Tu reporte quedó derivado
Marcaste que hay riesgo ahora.
Alejate y no toques nada. Si hay alguien en peligro, llamá ahora al 911. No esperes una respuesta de esta plataforma.
A quién avisar ahora
[ Llamar al 911 ] → teléfono 911
Es el número de emergencias. Los de luz, agua y gas los sumamos cuando cada empresa u organismo los confirme por escrito, con fecha.
Qué pasa con tu reporte
Queda guardado como derivado, con la fecha. No pasa a ser una propuesta y no se le pide respaldo a nadie. No prometemos una respuesta.
[ Ver lo que seguís ] → G2
[ Volver a Planificación ] → Planificación del lugar
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor de `PEDIDO_COLA_SERVIDOR_PLANIFICACION.md`: catálogo con versiones (ítem P4), propuestas y seguimiento (P5), adhesiones (P6), mínimo de 5 calculado en el servidor (P7), verificación en el lugar (P8), filtro de datos personales extendido (P11), y roles y mandato (P12). Esos códigos son del pedido, no de las pantallas.
- La DH decidió el 24-dic-2026: presenta quien armó la propuesta, después de la revisión (G4); revisa las soluciones el área técnica del municipio (G8); en un riesgo, el 911 siempre y los demás números cuando se confirmen por escrito (E9). Falta que cada municipio designe a quien revisa: hasta entonces ninguna de las 50 soluciones está revisada y ninguna propuesta se puede presentar. Faltan los números de luz, agua y gas confirmados por escrito.
- «Pendientes» lleva a aceptar una verificación (G3), revisar una solución (G8), plazas y parques (E10) y revisar una propuesta (P13). Registrar qué pasó (G4) no está ahí: se abre desde el seguimiento de quien armó la propuesta.
