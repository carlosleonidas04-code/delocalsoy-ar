# Fichas de las pantallas de ruido y de carteles, cables y señales

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 4, después de la Ola 3 y de que existan las rutas del servidor que faltan (sección 3).

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 11 pantallas. Parten de `ESPECIFICACION_PANTALLAS_PLANIFICACION_VERTICALES_3_A_7.md`, que conserva las decisiones de origen y las rutas a pedir, y suman las que faltaban: R4, R5 y C4 a C6. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las de `FICHAS_PANTALLAS_PARADAS.md` §1 y las de `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md` §1. Además:

- El diagnóstico es del tramo. Nunca de un negocio, una vivienda o una persona.
- En ruido no hay decibeles, audio, video ni foto. Se comprueba con 3 personas y una persona revisora.
- Los murales y los grafitis no se reportan como problema.
- Los acuerdos y las mediaciones son voluntarios. La plataforma no sanciona, no arbitra y no recibe denuncias.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice adónde lleva. `( )` es una opción única y `[ ]`, una que se suma a otras.
- `|` separa lo que va en la misma línea.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo.
- `{…}` se completa con el dato.

Lugares, fechas, cantidades y propuestas son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

Los códigos con P (P1 a P13) están en `FICHAS_PANTALLAS_PARADAS.md`; los demás, en la ficha de su tema.

### R1 · Ruido del tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-r1-ruido)

**Para qué:** ver qué se escucha en un tramo, por tipo y por momento del día.

**Cómo se comporta:**

- La tabla cruza cinco tipos de ruido con cuatro momentos. Cada casillero tiene su propio mínimo de 5 vecinos.
- La tabla se desliza de costado dentro de su marco. La página no.
- Cómo afecta va aparte y sale de una lista corta.

**Aceptación:**

- No aparecen decibeles ni comparaciones con límites legales.
- La tabla se puede recorrer con teclado y con lector de pantalla, con sus encabezados.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Ruido
Ruido
Tramo de vereda de ejemplo · lado norte. Se cuenta por tipo de fuente y momento del día.
No publicamos decibeles ni comparamos con límites legales. No hay instrumento ni método verificados. Esto es la experiencia que cuentan los vecinos.
Fuente por momento
Fuente | Mañana | Tarde | Noche | Madrugada
Tránsito | 7 vecinos | 6 vecinos | ◌ Pocos | Sin dato
Obras | ◌ Pocos | ◌ Pocos | Sin dato | Sin dato
Actividad nocturna | Sin dato | Sin dato | ◌ Pocos | ◌ Pocos
Bocinas y alarmas | ◌ Pocos | Sin dato | Sin dato | Sin dato
Otra | Sin dato | Sin dato | Sin dato | Sin dato
«◌ Pocos»: menos de 5 vecinos, no se muestra la cifra. «Sin dato» no es «sin ruido». Deslizá para ver todo.
Experiencia declarada
Lo que cuentan los vecinos, de una lista corta. Es experiencia, no medición.
Dificulta dormir | ◌ Pocos vecinos
Dificulta estudiar o conversar | ◌ Pocos vecinos
Dificulta escuchar avisos | Sin dato
Estado del tramo | ▲ Con problema reportado
«Sin problema reportado» no significa «sin ruido». El diagnóstico es del tramo, no de un negocio ni de una persona.
[ Contar cómo es el ruido acá ] → R2
[ Contar si cambió ] → R4
[ Ver qué se puede proponer ] → R3
[ Ver propuestas de este lugar ] → G5
No se ordenan tramos, barrios ni escuelas por ruido.
```

### R2 · Reportar ruido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-r2-reportarruido)

**Para qué:** contar qué se escucha y cuándo.

**Cómo se comporta:**

- Pide un tipo y al menos un momento del día. Cómo afecta es opcional.
- No recibe denuncias ni señala comercios, viviendas o personas.

**Aceptación:**

- No se puede adjuntar audio ni video.

**Textos, en orden:**

```text
[ Volver ] → R1
Reportar
Contar cómo es el ruido
Paso 1 de 3 · Qué escuchás
¿De qué tipo es? Elegí una
( ) Tránsito
( ) Obras o maquinaria
( ) Actividad nocturna (música, eventos, locales)
( ) Bocinas y alarmas
( ) Otro
¿En qué momento? Podés marcar varios
[ ] Mañana
[ ] Tarde
[ ] Noche
[ ] Madrugada
¿Cómo te afecta? (opcional)
[ ] Dificulta dormir
[ ] Dificulta estudiar o conversar
[ ] Dificulta escuchar avisos
Contá el tipo de ruido, no quién lo hace. No nombramos comercios, viviendas ni personas y no aceptamos grabaciones de audio ni de video con personas.
¿Querés hacer una queja formal?
Esta plataforma no recibe denuncias, no sanciona ni arbitra entre vecinos. Para formalizar una queja hay un canal municipal, a confirmar. No prometemos respuesta.
[ Siguiente: dónde ] → V4 (cuando no falta nada)
[ Cancelar ] → R1

(si falta algo o hay un error, uno por vez)
Elegí de qué tipo es.
Marcá al menos un momento del día.
```

### R3 · Ficha: mediación vecinal

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-r3-ficharuido)

**Para qué:** conocer una solución que es un proceso y no una obra.

**Cómo se comporta:**

- Mismas partes que P5, con «Quién media o decide» en lugar de «Quién ejecuta».
- Es voluntaria. La plataforma no obliga, no señala y no sanciona.

**Aceptación:**

- No se publica quiénes participan de una mediación.

**Textos, en orden:**

```text
[ Volver ] → R1
Catálogo
Mediación vecinal por ruido nocturno
Una opción para evaluar. Es un proceso, no una obra.
✎ Borrador · sin revisión técnica | Sin revisión de personas usuarias
Qué resuelve
Ruido de actividad nocturna que afecta el descanso en un tramo. Atiende la fuente «actividad nocturna».
Escala | Tramo
Plazo y costo | Sin dato
Quién media o decide | A confirmar
Norma municipal | ▲ Pendiente
Es voluntaria. La plataforma no obliga a nadie a participar, no señala a nadie y no sanciona.
Cómo se verifica
Experiencia declarada de vecinos en los mismos momentos del día, con el mínimo de 5 para mostrar cifras. No se verifica con decibeles.
Efecto sobre el acceso
Hipersensibilidad sensorial | ✓ Mejora
Sordera o baja audición | Sin dato
Personas mayores | ✓ Mejora
Niñez | Sin dato
Ejemplo. Las personas con hipersensibilidad sensorial (por ejemplo, algunas personas autistas) también se tienen en cuenta.
Otras fichas del primer lote
Zona de silencio señalizada junto a escuelas y centros de salud. No se comparan zonas entre sí.
Ordenamiento del tránsito pesado en un tramo, con revisión técnica vial.
[ Usar en una propuesta ] → R5
```

### R4 · Comprobar si cambió el ruido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-r4-cambioruido)

**Para qué:** contar si hay menos ruido después de lo que se hizo.

**Cómo se comporta:**

- Se comprueba sin foto: hacen falta 3 personas distintas con cuenta completa que cuenten que hay menos ruido en los mismos momentos, y una persona revisora.
- Las respuestas de que está igual o peor se muestran junto con las otras.
- «No lo sé» se guarda y no cuenta a favor ni en contra.

**Aceptación:**

- No se acepta audio, video ni foto.

**Textos, en orden:**

```text
[ Volver ] → R1
Comprobar
¿Cambió el ruido de la noche?
Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
Qué se hizo | Ejecutada, sin comprobar
Mediación vecinal por ruido nocturno
Se informó que la mediación terminó. 2 dic (ejemplo). No se publica quiénes participaron ni qué hablaron.
¿En qué momento lo escuchaste?
( ) Noche
( ) Madrugada
( ) En los dos
Desde que terminó, ¿cómo está?
( ) Hay menos ruido
( ) Está igual
( ) Hay más ruido
( ) No lo sé: No estuve en esos momentos
¿Todavía dificulta dormir?
( ) Sí
( ) A veces
( ) No
Contá cómo está el tramo, no quién hace el ruido. No hace falta foto, y no aceptamos audio ni video.
[ Enviar mi respuesta ]
[ Cancelar ] → R1
Antes y ahora
Noche y madrugada, actividad nocturna
Antes | ◌ Pocos vecinos
Ahora | ◌ Pocos vecinos
Con menos de 5 vecinos no mostramos la cifra. No medimos decibeles.
Cómo se da por mejorado
Hacen falta 3 personas distintas, con cuenta completa, que cuenten que hay menos ruido en los mismos momentos. Después lo acepta una persona revisora. Si otras dicen que sigue igual o peor, se muestran las dos cosas.

(si falta algo o hay un error, uno por vez)
Contá cómo está.
Elegí en qué momento lo escuchaste.
Contá si todavía dificulta dormir.

(al enviar, si hay menos ruido)
✓ Gracias, quedó anotada.
Tu nombre no se muestra. Cuenta entre las 3 personas que hacen falta, si tenés la cuenta completa.
[ Volver a la ficha de ruido ] → R1

(al enviar, si está igual o hay más ruido)
✓ Gracias, quedó anotada.
Tu nombre no se muestra. Se muestra junto con las respuestas que dicen que mejoró.
[ Volver a la ficha de ruido ] → R1

(al enviar, si no lo sabe)
✓ Gracias, quedó anotada.
Tu nombre no se muestra. No cuenta a favor ni en contra.
[ Volver a la ficha de ruido ] → R1
```

### R5 · Proponer algo por el ruido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-r5-proponerruido)

**Para qué:** armar y publicar una propuesta por el ruido.

**Cómo se comporta:**

- Se comporta como I9.
- La zona de silencio es solo junto a una escuela o un centro de salud.

**Aceptación:**

- El texto no puede nombrar comercios ni personas. Si lo hace, se aplica V8.

**Textos, en orden:**

```text
[ Volver ] → R3
Proponer
Proponer algo por el ruido
Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
Qué se sabe de este tramo
Tránsito, a la mañana | 7 vecinos
Actividad nocturna | ◌ Pocos vecinos
Con pocos vecinos se puede proponer igual, y la propuesta lo va a decir.
¿Qué proponés?
( ) Mediación vecinal por ruido nocturno: Es voluntaria · ficha en borrador
( ) Zona de silencio señalizada: Junto a una escuela o un centro de salud · ficha sin escribir
( ) Ordenar el tránsito pesado: Con revisión técnica · ficha sin escribir
[ Ver la ficha de la mediación ] → R3
Por qué lo proponés
(campo: «Contá cómo afecta el ruido en este tramo»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres de personas ni de comercios, teléfonos ni direcciones.
Quién media o decide | A confirmar
Plazo y costo | Sin dato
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
[ Volver a ruido ] → R1
```

### C1 · Carteles, cables y señales del tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-c1-carteles)

**Para qué:** ver qué tapa, confunde o estorba en un tramo.

**Cómo se comporta:**

- Las 4 cosas que se miran: señales tapadas o confusas, cables y postes, carteles que estorban, y estructuras en mal estado.
- Un cable caído o una estructura por caer no entran acá: se derivan.
- Murales y grafitis no se reportan como problema.

**Aceptación:**

- Ningún comercio aparece nombrado.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Carteles
Carteles, cables y señales
Tramo de vereda de ejemplo · lado norte. Solo lo que tapa, confunde o estorba. No opinamos sobre gustos.
«Sin problema reportado» no significa «sin problema». El diagnóstico es del tramo, no de un negocio ni de una persona.
Señales tapadas o confusas | ▲ Con problema reportado
Carteles que tapan una señal o la indicación de una parada, recorridos mal indicados. 6 reportes de 5 vecinos · último: 10 dic.
Cables y postes | ◌ Datos insuficientes
Cables enredados que se ven desordenados, postes que estorban el paso.
Carteles que estorban | ○ Sin problema reportado
Cartelería que obstruye el paso o la visión en una esquina, o cuya luz molesta.
Estructuras en mal estado | ? Sin dato
Carteles o estructuras rotas, sueltas o abandonadas.
Cables o estructuras en riesgo
Cables caídos, colgando al alcance o con chispas, y estructuras que podrían caerse no entran al ciclo de propuestas. Se deriva al canal de emergencias o de la empresa del servicio (a confirmar). Nunca tocar ni mover nada.
Qué no se reporta acá
Murales, grafitis y arte callejero no se reportan como problema. La plataforma no distingue arte de vandalismo ni recibe pedidos de borrarlos.
[ Reportar un problema en este tramo ] → C2
[ Ver propuestas de este tramo (1) ] → C6
[ Ver qué se puede proponer ] → C4
[ Soy comercio del tramo ] → C3
Esta ficha no ordena ni compara lugares.
```

### C2 · Reportar carteles, cables o señales

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-c2-reportarcarteles)

**Para qué:** contar qué tapa o estorba, sin señalar de quién es.

**Cómo se comporta:**

- La pregunta por un peligro va primero.
- Se elige una sola opción.
- Si el texto señala a un comercio o a una persona, no se envía.

**Aceptación:**

- El error no repite lo que la persona escribió.

**Textos, en orden:**

```text
[ Volver ] → C1
Reportar
Reportar carteles, cables o señales
Paso 1 de 3 · Qué pasa
¿Hay un peligro ahora? · Un cable caído o con chispas, una estructura que se está cayendo. No toques ni muevas nada. Avisá por el canal de emergencias o de la empresa del servicio que corresponda (a confirmar). Esta plataforma no es un canal de emergencias y no promete respuesta.
Si no hay peligro, elegí qué ves
( ) Un cartel tapa una señal o una parada
( ) Una señal está confusa o contradice otra
( ) Cables o postes estorban el paso
( ) Un cartel estorba el paso o la visión
( ) Una estructura está rota o abandonada
Contá lo que tapa o estorba, no a quién es el cartel. No nombramos comercios ni evaluamos el cartel de un negocio concreto.
¿Es un mural o un grafiti?
No se reporta como problema: la plataforma no distingue arte de vandalismo ni recibe pedidos de borrar o tapar. Si querés que figure como parte del barrio, sumalo a «Murales y arte», en «Qué hay» del lugar. Su artista decide si se ve la foto.
[ Sumar un mural ] → Sumar un mural
(si señala a un comercio o a una persona) El texto señala a un comercio o a una persona. Describí lo que tapa y probá de nuevo. Nunca repetimos lo que escribiste.
[ Siguiente: dónde ] → V4 (cuando no falta nada)
[ Cancelar ] → C1

(si falta algo o hay un error, uno por vez)
Elegí qué ves.
```

### C3 · Vista para comercios del tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-c3-comerciostramo)

**Para qué:** que un comercio verificado vea lo mismo que todos, en conjunto, y se pueda sumar a un acuerdo.

**Cómo se comporta:**

- Solo para comercios verificados. Muestra datos agregados.
- Los comercios que se suman se cuentan aparte del respaldo de los vecinos y no se muestra cuáles son.
- Se pueden retirar cuando quieran.

**Aceptación:**

- No hay ninguna lista de comercios con carteles en problemas.
- Un comercio que se suma no cambia la cuenta de vecinos.

**Textos, en orden:**

```text
[ Volver ] → C1
Comercios
Tu tramo, en conjunto
Vista para comercios verificados del tramo de ejemplo
Nadie es señalado. Acá no figura ningún negocio como infractor ni se evalúa un cartel en particular. Lo que ves es el diagnóstico del tramo, igual para todos.
Carteles, cables y señales del tramo
Señales tapadas o confusas | ▲ Con problema
Cables y postes | ◌ Pocos vecinos
Carteles que estorban | ○ Sin problema reportado
Estructuras en mal estado | Sin dato
Propuesta abierta
Acuerdo sobre los carteles del tramo
Ficha en borrador | Voluntario
Es un proceso voluntario: vecinos y comercios se ponen de acuerdo para que los carteles no tapen señales ni el paso. No hay sanciones ni listados.
[ Ver la ficha del acuerdo ] → C4
[ Sumar mi comercio ]
Qué no hacemos
No notificamos a ningún comercio como infractor.
No aplicamos ni interpretamos la normativa de cartelería: está por confirmar.
No publicamos un listado de negocios con carteles en problemas.
Los comercios verificados pueden ver este diagnóstico agregado y sumarse a una propuesta. Es opcional.

(al tocar «Sumar mi comercio»)
✓ Tu comercio se sumó. No se muestra cuál es, y se cuenta aparte del respaldo de los vecinos.
[ Retirarlo ]
```

### C4 · Ficha: acuerdo sobre los carteles

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-c4-acuerdo)

**Para qué:** conocer una solución que se arma entre vecinos y comercios.

**Cómo se comporta:**

- Mismas partes que P5. Es voluntario.
- La plataforma no aplica ni interpreta la norma municipal de carteles.

**Aceptación:**

- En las fotos para comprobar no puede leerse el nombre de un comercio.

**Textos, en orden:**

```text
[ Volver ] → C1
Opción
Acuerdo sobre los carteles del tramo
Una opción para evaluar. Es un proceso entre vecinos y comercios, no una obra.
✎ Borrador · sin revisión técnica | Sin revisión de personas usuarias
Qué resuelve
Carteles que tapan una señal, el paso o la visión en una esquina.
No trata de gustos ni de cómo se ve un negocio. Los murales y grafitis quedan afuera.
Es voluntario. Nadie está obligado a participar. No hay sanciones ni listas de comercios.
Qué se podría acordar
Que ningún cartel tape una señal de tránsito o de parada.
Que quede libre el paso en la vereda.
Que en las esquinas se vea a quien cruza.
Son ejemplos. Lo definen quienes participen.
Escala | Un tramo
Plazo y costo | Sin dato
Quién convoca | A confirmar
Norma municipal de carteles | A confirmar
La plataforma no aplica ni interpreta esa norma.
Cómo se comprueba que mejoró
Con fotos de la señal o del paso ya despejados, de 3 personas distintas, y una persona revisora. En las fotos no puede leerse el nombre de un comercio.
Limitaciones y riesgos
Si pocos comercios participan, el cambio puede ser chico. No sirve para un cartel que se puede caer: eso es un riesgo y se avisa aparte.
Efecto sobre el acceso
Movilidad reducida | ✓ Mejora
Ceguera o baja visión | ▲ A revisar
Sordera o baja audición | Sin dato
Discapacidad intelectual o cognitiva | ✓ Mejora
Personas mayores | Sin dato
Niñez y quienes empujan un cochecito | Sin dato
Uso nocturno o trabajo de noche | Sin dato
Hipersensibilidad sensorial | Sin dato
Ejemplo. «Sin dato» impide dar la ficha por verificada.
[ Usar en una propuesta ] → C5
Sin fuente todavía · versión 0.1.
```

### C5 · Proponer algo por los carteles

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-c5-proponercarteles)

**Para qué:** armar y publicar una propuesta por carteles, cables o señales.

**Cómo se comporta:**

- Se comporta como I9. Publicada, se abre en C6.

**Aceptación:**

- No se sugiere tocar, mover ni cortar cables o carteles por cuenta propia.

**Textos, en orden:**

```text
[ Volver ] → C4
Proponer
Proponer algo por los carteles
Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
Qué se sabe de este tramo
Señales tapadas o confusas | ▲ Con problema
6 reportes de 5 vecinos · último: 10 dic
¿Qué proponés?
( ) Acuerdo sobre los carteles del tramo: Es voluntario · ficha en borrador
( ) Despejar señales tapadas por carteles: Ficha sin escribir
( ) Ordenar cables y postes: Lo hace quien maneja la red · ficha sin escribir
( ) Señales iguales para paradas y recorridos: Ficha sin escribir
[ Ver la ficha del acuerdo ] → C4
Por qué lo proponés
(campo: «Contá qué señal o qué paso queda tapado»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres de personas ni de comercios, teléfonos ni direcciones.
Quién decide y ejecuta | A confirmar
Plazo y costo | Sin dato
Nadie tiene que tocar, mover ni cortar cables o carteles por su cuenta.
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
[ Volver a carteles ] → C1
```

### C6 · Acuerdo de carteles publicado

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-c6-propuestacarteles)

**Para qué:** leer un acuerdo propuesto y sumarse.

**Cómo se comporta:**

- Mismo comportamiento que P7.
- El respaldo de vecinos y el de comercios van en dos lugares separados.

**Aceptación:**

- No se nombra a ningún comercio.

**Textos, en orden:**

```text
[ Volver ] → C1
Propuesta
Acuerdo sobre los carteles del tramo
Propuesta de una vecina o un vecino · Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
● Comunitaria | Todavía no elevada
Propuesta, no compromiso. Participar es voluntario. No es una denuncia ni un reclamo formal, y no señala a ningún comercio.
Por qué
Hay carteles que tapan la señal de la parada. Si nos ponemos de acuerdo entre todos, se puede ver sin que nadie salga perjudicado.
Evidencia
Señales tapadas o confusas | ▲ Con problema
6 reportes de 5 vecinos · último: 10 dic
Qué se propone
Un acuerdo entre vecinos y comercios para que los carteles no tapen señales ni el paso.
Quién convoca | A confirmar
[ Ver la ficha del acuerdo ] → C4
Respaldo vecinal
◐ Respaldo en construcción
Pocos vecinos se sumaron. Con 3 vecinos distintos pasa a «con respaldo vecinal». Con 5 o más se muestra la cifra.
Comercios del tramo
Todavía ninguno se sumó
Los comercios verificados se pueden sumar. Se cuentan aparte del respaldo vecinal y no se muestra cuáles son.
[ Sumarme a esta propuesta ]
Sumarte es una señal de apoyo, no un voto. Podés retirarte cuando quieras. Es una vez por persona y con cuenta completa.

(al tocar «Sumarme a esta propuesta»)
✓ Te sumaste. Tu nombre no se muestra.
[ Retirarme ]
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor de `ESPECIFICACION_PANTALLAS_PLANIFICACION_VERTICALES_3_A_7.md` §4, y las categorías «Ruido» y «Carteles, cables y señales» (ítem P3 de `PEDIDO_COLA_SERVIDOR_PLANIFICACION.md`).
- Que el filtro de datos personales reconozca nombres de comercios (ítem P11).
- Que la DH averigüe las normas municipales de ruido y de carteles y quién puede mediar.
- Las pantallas de «Murales y arte» (la DH decidió el 24-dic-2026 que se ven en «Qué hay» del lugar y como capa del mapa). Están dibujadas y esperan el visto de la DH para tener su ficha.
