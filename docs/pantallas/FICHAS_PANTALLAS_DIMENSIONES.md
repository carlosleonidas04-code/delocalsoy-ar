# Fichas de pantallas: cómo está el lugar, la rueda vecinal y «Tu mirada»

Estado: PROPUESTAS, dibujadas el 26-dic-2026 a pedido de la DH (ver `../planificacion/ADR-098_EVALUACION_DEL_DESARROLLO.md`, §1). Se ratifican con la firma de la DH en su PR. Paquete 4.8.

Lienzo: https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP (versión 1798314139-aeae). Cada dibujo se abre con `#artboard-<nombre>`.

## 1. Reglas para todas

1. Las ocho dimensiones son siempre las mismas, con los mismos nombres y en el mismo orden (ADR-098, D-DE-1).
2. Lo que dicen los vecinos va aparte de los datos con fuente (D-DE-2). La escala se rotula «respuestas voluntarias» donde se compara.
3. Todo lo que elige un vecino se muestra solo agregado y desde 5 personas. Nadie ve lo que eligió otra persona, tampoco quien modera (D-DE-7).
4. Ninguna pantalla para vecinos ordena lugares ni pone uno al lado del otro. Eso solo pasa en «Indicadores por dimensión» (D-DE-5).
5. Las dimensiones no se suman: no hay un número del lugar.
6. Los botones de la escala miden al menos 44 por 48 px. La rueda tiene su texto alternativo con las ocho medianas.

## 2. Pantallas nuevas

### 245 · Cómo está este lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-dim-lugar)

**Para qué:** ver en un vistazo cómo ven los vecinos su lugar, en las ocho dimensiones.

**Se entra desde:** Mi lugar (tarjeta «Cómo está»), Planificación del lugar (primera tarjeta) y «Ver cómo está este lugar» de «Tu mirada».

**Cómo se comporta:**

- La rueda dibuja un rayo por dimensión, de largo igual a la mediana, con el número en la punta. Una dimensión con menos de 5 respuestas lleva un círculo punteado y en la lista dice «Pocos».
- Con menos de 5 respuestas en total, la rueda aparece vacía con el aviso de «pocos vecinos» o «nadie contestó».
- Cada fila de la lista abre «Una parte del lugar».

**Aceptación:** no hay número total ni comparación con otro lugar.

**Textos, en orden:**

```text
[ ‹ Mi lugar ] → ola3-milugar
Cómo está Centro
Lo que dicen sus vecinos, en ocho partes.
(rueda: Moverse · Estar · Verde y agua · Seguridad · Servicios · Trabajo · Comunidad · Voz)
Respondieron 23 vecinos, entre el 2 y el 24 de diciembre.
[ Moverse y llegar · 23 vecinos · 3 de 7 ] → dim-una
(una fila por dimensión; con menos de 5: «4 vecinos: con 5 se muestra» · «Pocos»)
[ Contar cómo lo ves ] → dim-contar
Cómo se lee
1 es «hay mucho por mejorar» y 7 es «está muy bien».
Cada número es la respuesta del medio: la mitad de los vecinos contestó eso o menos.
Las partes no se suman en un puntaje ni se comparan con otros barrios.
Una parte con menos de 5 vecinos no se muestra.
Dice cómo lo ven quienes contestaron, no cómo es el lugar.
Datos con fuente
Todavía no hay datos oficiales cargados para estas partes. Cuando los haya, se ven acá con su fuente y su fecha, aparte de la rueda.
[ Planificación del lugar · Reportes y propuestas por tema ] → ola4-hub
(pocos vecinos)
Respondieron 3 vecinos
Con 5 aparece la rueda. Hasta entonces no mostramos lo que contestaron, para que no se sepa quién dijo qué.
(nadie)
Nadie contestó todavía
Sé la primera persona en contar cómo ves Centro. Con 5 vecinos aparece la rueda.
```

### 246 · Contar cómo lo ves

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-dim-contar)

**Para qué:** que cada vecino ponga su número, de 1 a 7, en las dimensiones que quiera.

**Cómo se comporta:**

- Una tarjeta por dimensión con 7 botones y «No sé». Tocar el elegido otra vez lo saca.
- «Mandar» pide al menos un número. Si la persona ya contestó, la pantalla abre con sus respuestas y cuenta la última.
- Pide cuenta. Sin cuenta, lleva a ingresar.

**Textos, en orden:**

```text
[ ‹ Cómo está Centro ] → dim-lugar
Contar cómo lo ves
Centro, hoy, para vos.
Para cada parte, elegí un número. 1 es «hay mucho por mejorar» y 7 es «está muy bien». Si no sabés, tocá «No sé» o dejala sin contestar.
(por cada dimensión)
Moverse y llegar
Veredas, rampas, paradas, bicisendas y cruces.
[ 1 ] [ 2 ] [ 3 ] [ 4 ] [ 5 ] [ 6 ] [ 7 ]
[ No sé ]
1 · mucho por mejorar    7 · muy bien
Quién lo ve
Nadie ve lo que contestaste vos. Se muestra junto con lo de otros, desde 5 vecinos.
Contestás una vez por lugar. Podés cambiarlo cuando quieras: cuenta lo último.
Si algo está roto o es un peligro, reportalo: esto no le llega a nadie para arreglarlo.
(error) Elegí un número en al menos una parte.
[ Mandar ]
(listo)
Gracias.
Contestaste 3 partes. Suma a la rueda de Centro junto con lo de otros vecinos.
[ Ver la rueda ] → dim-lugar
[ Reportar algo que está roto ] → o4-p3-reportar
```

Qué entra en cada dimensión, como lo dice la tarjeta:

| Dimensión | Texto |
|---|---|
| Moverse y llegar | Veredas, rampas, paradas, bicisendas y cruces. |
| Calles y plazas para estar | Sombra, asientos, luz de noche, ruido y lugares para jugar. |
| Verde, agua y clima | Árboles, riego, calor, agua acumulada y residuos. |
| Sentirse seguro y cuidado | Cómo te sentís al andar y si el lugar se mantiene. |
| Servicios cerca | Salud, escuelas, agua, luz, gas y conexión. |
| Trabajo y comercio | Comercios del lugar, oficios y trabajo cerca. |
| Vida en comunidad | Encuentro, cuidados, organizaciones, memoria y arte. |
| Que te escuchen | Participar, saber qué se decide y que te respondan. |

### 247 · Una parte del lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-dim-una)

**Para qué:** ver una dimensión con todo lo que la plataforma sabe de ella en ese lugar, cada cosa por su lado.

**Cómo se comporta:** las barras dicen cuántos eligieron cada número; la de la mediana va en amarillo. Las barras se muestran desde 5 respuestas. Los reportes y las propuestas son los de los temas que entran en esa dimensión.

**Textos, en orden:**

```text
[ ‹ Cómo está Centro ] → dim-lugar
Moverse y llegar
Centro · veredas, rampas, paradas, bicisendas y cruces.
Cómo lo ven
Respuesta del medio · 3 de 7
Contestaron · 23 vecinos
(barras de 1 a 7 con su cantidad)
Cuántos vecinos eligieron cada número. En amarillo, la respuesta del medio.
Lo que se reportó
Reportes abiertos · 12, de 9 vecinos
El último · el 22 dic
De veredas y paradas. Son hechos con lugar y fecha, aparte de la rueda.
[ Paradas de colectivo · Ficha, reportes y propuestas ] → o4-p1-main
[ Veredas y rampas · Recorrido, tramos y esquinas ] → o4-v2-recorrido
Propuestas que la mejoran
Quien armó cada una marcó que mejora esta parte. Lo mira la persona revisora.
[ Cartel y refugio · Parada de ejemplo · con respaldo vecinal ] → o4-p7-propuesta
[ Señal y recorridos · Parada de ejemplo · respaldo en construcción ] → o4-p8-comparar
Datos con fuente
Viajes por modo · sin dato
Cuadras con rampa · sin dato
Se cargan con su fuente y su fecha. «Sin dato» no es cero.
[ Contar cómo lo ves ] → dim-contar
```

### 248 · Indicadores por dimensión

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-dim-tecnico)

**Para qué:** la capa técnica. Que un municipio, una universidad o una organización comparen lugares con método (D-DE-5 y D-DE-8).

**Se entra desde:** Datos abiertos (tarjeta «Indicadores por dimensión»). No hay entrada desde las pantallas para vecinos.

**Cómo se comporta:**

- Se elige la dimensión y el nivel (distritos de un departamento, o departamentos).
- Los lugares van **en orden alfabético**, siempre. No hay botón para ordenar por valor.
- La descarga lleva la versión del método, la fecha y la cantidad de respuestas de cada lugar.

**Textos, en orden:**

```text
[ ‹ Datos abiertos ] → ola2-datos
Indicadores por dimensión
Para municipios, universidades y organizaciones. Cada número con su método y su fuente.
Dimensión: [ Moverse ] [ Estar ] [ Verde y agua ] [ Seguridad ] [ Servicios ] [ Trabajo ] [ Comunidad ] [ Voz ]
Lugares: [ Distritos de Capital ] [ Departamentos ]
Orden alfabético. Acá no se ordena de mejor a peor, y esta comparación se ve solo en datos abiertos.
(por lugar)
Centro
Escala vecinal · 3 de 7 · 23 respuestas
Cuadras con vereda continua · 41 de 120 cuadras relevadas · relevamiento propio
(con menos de 5: «pocos vecinos (3)»; sin ninguna: «sin respuestas»; sin indicador: «sin dato»)
Ficha de método
Qué mide · Cómo ven los vecinos «Moverse y llegar»: veredas, rampas, paradas, bicisendas y cruces.
Cómo se calcula · La respuesta del medio (mediana) de 1 a 7. Se muestra desde 5 respuestas.
Unidad · distrito
Indicador · cuadras con vereda continua sobre las relevadas
Versión · v0.1 · 26 dic 2026
Las respuestas son voluntarias: no son una muestra del lugar. Para comparar con rigor hace falta un relevamiento con muestra.
[ Bajar los datos (CSV) ] → ✓ Se baja con la versión del método, la fecha y la cantidad de respuestas de cada lugar.
[ Bajar la ficha de método ] → ✓ Ficha de método, versión 0.1.
Licencia de los datos: a definir. Los datos de vecinos se publican solo agregados, desde 5 personas.
```

## 3. Cambios en pantallas que ya estaban

### Propuestas: el efecto por dimensión (D-DE-4)

| Pantalla | Cambio |
|---|---|
| P6 · Armar, paso 4 (`o4-p6-armarpropuesta`) | Tarjeta nueva antes de «Quién decidiría y ejecutaría» |
| P7 · Propuesta publicada (`o4-p7-propuesta`) | Tarjeta «Qué cambia en el lugar» después de «Opción elegida» |
| P8 · Comparar propuestas (`o4-p8-comparar`) | Dos filas más en cada propuesta, antes de «Acceso para quien hoy queda afuera» |
| P13 · Revisar una propuesta (`o4-p13-revisarpropuesta`) | La misma tarjeta que P7, sin el enlace |

```text
(P6)
¿Qué cambia en el lugar?
Para cada parte, marcá qué haría tu propuesta. Lo mira la persona revisora.
(por cada dimensión) [ Mejora ] [ Sin efecto ] [ Puede empeorar ] [ No sé ]
(si alguna «Puede empeorar») ¿Qué podría empeorar?   (hasta 300 letras; ejemplo: «el refugio quita lugar en la vereda»)
Mejora 2 partes.  |  Para publicarla, marcá al menos una parte que mejora.
(P7)
Qué cambia en el lugar
Mejora · Moverse y llegar
Puede empeorar · Nada marcado
Lo marcó quien la armó. Lo mira la persona revisora.
[ Ver cómo está Centro ] → dim-lugar
(P13: igual, con) Lo marcó quien la armó. Si no te cuadra, contalo en el motivo: la revisión no lo cambia.
(P8, en cada propuesta)
Mejora · Moverse, Calles y plazas
Puede empeorar · Nada marcado
```

### Entradas nuevas

| Pantalla | Cambio |
|---|---|
| Mi lugar (`ola3-milugar`) | Tarjeta «Cómo está · Lo que dicen 23 vecinos, en ocho partes · Respuestas voluntarias · desde 5 vecinos» antes de «Qué hay» → `dim-lugar` |
| Planificación del lugar (`ola4-hub`) | Tarjeta «Cómo está este lugar · La rueda de sus vecinos, en ocho partes · Aparte, los datos con fuente» antes de «Lo que hay en marcha» → `dim-lugar` |
| Datos abiertos (`ola2-datos`) | Tarjeta «Indicadores por dimensión · Comparar lugares con su método y su fuente · Para municipios, universidades y organizaciones» antes de «De dónde salen los datos» → `dim-tecnico` |

### «Tu mirada» (D-DE-6)

Un bloque con borde amarillo, al final del contenido de cada pantalla. Siempre termina con:

```text
Nadie ve lo que elegís vos. Se muestra junto con lo de otros, desde 5 vecinos. Podés cambiarlo cuando quieras.
[ Ver cómo está este lugar ] → dim-lugar
```

| Pantalla | Escala de | Segunda pregunta | Opciones | Resultado de ejemplo |
|---|---|---|---|---|
| `o4-p1-main` · Ficha de la parada | Moverse y llegar | ¿Esperás el colectivo en esta parada? | Seguido, A veces, No | Contestaron 14 vecinos: 9 seguido, 3 a veces y 2 no. |
| `o4-s1-sombra` · Sombra | Calles y plazas para estar | ¿Te falta sombra al caminar por acá? | Sí, A veces, No | Contestaron 12 vecinos: 8 sí, 3 a veces y 1 no. |
| `o4-i1-luz` · Iluminación | Sentirse seguro y cuidado | ¿De noche te falta luz por acá? | Sí, A veces, No | Contestaron 9 vecinos: 6 sí, 2 a veces y 1 no. |
| `o4-r1-ruido` · Ruido | Calles y plazas para estar | ¿Te molesta el ruido acá? | Sí, A veces, No | Contestaron 7 vecinos: 3 sí, 3 a veces y 1 no. |
| `o4-q8-calor` · Calor | Verde, agua y clima | ¿Encontrás dónde refugiarte del calor? | Sí, A veces, No | Contestaron 11 vecinos: 2 sí, 4 a veces y 5 no. |
| `o4-q14-agua` · Agua acumulada | Verde, agua y clima | ¿Se te junta agua cerca cuando llueve? | Sí, A veces, No | Contestaron 8 vecinos: 5 sí, 2 a veces y 1 no. |
| `o4-q10-residuos` · Residuos | Verde, agua y clima | ¿Sabés dónde dejar lo que se recicla? | Sí, Más o menos, No | Contestaron 10 vecinos: 3 sí, 2 más o menos y 5 no. |
| `ola5-circula` · Qué circula | Trabajo y comercio | ¿Comprás en comercios del lugar? | Seguido, A veces, Casi nunca | Contestaron 17 vecinos: 6 seguido, 8 a veces y 3 casi nunca. |
| `portal-obras` · Obras | Que te escuchen | ¿Estos datos están bien? | Sí, No, No sé | Si algo no está bien, contalo en «Avisar». |
| `portal-salud` · Salud | Servicios cerca | ¿Estos datos están bien? | Sí, No, No sé | Igual |
| `portal-transparencia` · Transparencia | Que te escuchen | ¿Estos datos están bien? | Sí, No, No sé | Igual |
| `mur-lista` · Murales y arte | Vida en comunidad | — | — | — |
| `soc-inicio` · Social | Vida en comunidad | — | — | — |
| `ola3-milugar`, `o4-q1-localidad`, `o4-q13-barrio`, `o4-q2-cuadraconvergencia` | — | ¿Qué querés que se trabaje primero acá? | Hasta 3 de las 8 dimensiones | Lo que más eligieron 31 vecinos: Verde, agua y clima · Moverse y llegar · Que te escuchen. |

Textos de cada parte del bloque:

```text
Tu mirada
(escala) ¿Cómo ves «Moverse y llegar» acá?
1 es «hay mucho por mejorar» y 7 es «está muy bien».
[ 1 ] … [ 7 ] [ No sé ]
✓ Guardado. Suma a la rueda de este lugar.
(segunda pregunta) ¿Esperás el colectivo en esta parada?
[ Seguido ] [ A veces ] [ No ]
(después de elegir, desde 5) Contestaron 14 vecinos: 9 seguido, 3 a veces y 2 no.
(datos del portal, al elegir «No») ✓ Gracias. Lo mira una persona que carga los datos, y te avisamos qué encontró.
(prioridades) ¿Qué querés que se trabaje primero acá?
Elegí hasta 3. No es un voto: ayuda a quien arma y revisa las propuestas.
(las 8 dimensiones) · Elegiste 2 de 3. | Todavía no elegiste.
Lo que más eligieron 31 vecinos: …
```

**Aceptación de «Tu mirada»:**

- La escala de una pantalla es la misma respuesta que la de «Contar cómo lo ves» para esa dimensión y ese lugar.
- Un cuarto tema en prioridades no se suma: hay que sacar uno.
- Lo agregado no aparece con menos de 5 respuestas: en su lugar dice «Pocos vecinos contestaron todavía.».
- En el portal, «No» manda un aviso a quien carga esa fuente, sin el nombre de quien avisó.

## 4. Qué falta antes de programarlas

- Que la DH ratifique el ADR-098.
- Las rutas de §7 del ADR-098: escala por cuenta, lugar y dimensión; «¿te pasa?», prioridades y avisos de datos; efecto por dimensión en la propuesta; descarga con versión.
- La licencia de los datos abiertos de vecinos.
- Para «Indicadores por dimensión»: al menos un indicador propio con su ficha de método. El primero propuesto es «cuadras con vereda continua sobre las relevadas», que sale del relevamiento de veredas (V).
