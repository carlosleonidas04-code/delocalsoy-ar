# Fichas de las pantallas de sombra y arbolado, y de iluminación

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 4, después de la Ola 3 y de que existan las rutas del servidor que faltan (sección 3).

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 18 pantallas. Parten de `ESPECIFICACION_PANTALLAS_PLANIFICACION_VERTICALES_3_A_7.md`, que conserva las decisiones de origen y las rutas a pedir, y suman las que faltaban: S6 a S9 e I5 a I9. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las de `FICHAS_PANTALLAS_PARADAS.md` §1 y las de `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md` §1. Además:

- Los momentos del día son los que confirmó la DH para San Juan: mañana, hasta las 11; mediodía, de 11 a 16; tarde, después de las 16.
- La sombra se observa y la luz también. No se publican temperaturas, consumos ni ahorros sin una fuente.
- No se propone podar ni sacar árboles.
- Nunca se pide ni se sugiere salir de noche.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice adónde lleva. `( )` es una opción única y `[ ]`, una que se suma a otras.
- `|` separa lo que va en la misma línea.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo.
- `{…}` se completa con el dato.

Lugares, fechas, cantidades y propuestas son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

Los códigos con P (P1 a P13) están en `FICHAS_PANTALLAS_PARADAS.md`; los demás, en la ficha de su tema.

### S1 · Sombra y arbolado del tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s1-sombra)

**Para qué:** ver qué se sabe de la sombra, los árboles, los lugares para plantar y el agua.

**Cómo se comporta:**

- La sombra se muestra en tres momentos: mañana, hasta las 11; mediodía, de 11 a 16; tarde, después de las 16. Son los horarios que confirmó la DH para San Juan.
- Cada momento lleva su propio estado y su propio mínimo de 5 vecinos.
- La sombra se observa, no se calcula. No se publican temperaturas.

**Aceptación:**

- Un momento sin observaciones dice «Sin dato», no «Sin sombra».

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Sombra
Sombra y arbolado
Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte. También se lee en las paradas.
La sombra se observa, no se calcula. No publicamos mediciones de temperatura ni de confort térmico. «Sin problema reportado» no significa «sin problema».
Sombra efectiva | ▲ Con problema reportado
Cada observación dice en qué momento del día se hizo.
Mañana | ○ Con sombra
Mediodía | ▲ Sin sombra
Tarde | ? Sin dato
Mediodía: 6 observaciones de 5 vecinos
Arbolado existente | ◌ Datos insuficientes
Vivo, seco, con ramas caídas o sin cuidados, según lo que se ve. 4 árboles cargados en este recorrido: no es el total.
Lugares para plantar | ? Sin dato
Espacios para el árbol en la vereda que están vacíos, y otros lugares disponibles.
Agua y riego | ? Sin dato
Cómo recibe agua el arbolado. Es una observación, no un dato de caudales ni de turnos de riego.
Estados que se pueden observar
Acequia activa | Acequia tapada | Otra vía | Sin riego visible
Lo estamos probando: puede no aplicar en todos los barrios.
Conflictos | ◌ Datos insuficientes
Raíces que levantan el piso, copas que tapan una luminaria, cables o ramas que estorban el paso.
[ Observar la sombra ] → S6
[ Observar un árbol ] → S3
[ Ver árboles cargados en este tramo (4) ] → S7
[ Ver propuestas para este tramo (1) ] → S9
[ Proponer plantar un árbol ] → S4
Esta ficha no ordena ni compara lugares.
```

### S2 · Ficha del árbol público

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s2-arbol)

**Para qué:** ver qué se observó de un árbol y cuándo.

**Cómo se comporta:**

- Solo árboles de la vereda o de un espacio público.
- Cada observación nueva se suma con su fecha. No borra la anterior.
- Si dos fichas parecen ser el mismo árbol, una persona revisora las une.

**Aceptación:**

- La plataforma no estima edad, salud ni riesgo del árbol.

**Textos, en orden:**

```text
[ Volver ] → S7
Árbol
Árbol 2 del tramo
Junto a la calle, en el tramo de ejemplo · punto de la vía pública, sin número de casa
▲ Vivo, con problemas visibles | Observación de vecinos
Esto es lo que se ve, no un diagnóstico técnico. La plataforma no estima edad, salud ni riesgo de caída.
Problemas visibles | Ramas secas · 5 dic
Riego observado | Acequia tapada
Conflictos observados | Raíces levantan el piso
Especie | Sin dato
Fuente | Vecinos · 5 dic
Historial
5 dic | Ramas secas visibles (vecino)
20 nov | Vivo, buen aspecto (vecina)
Una observación nueva no borra la anterior. Los cambios de estado llevan fecha.
Fotos
Foto fechada (ejemplo)
Sin personas, patentes ni frentes de casas identificables.
Qué se puede hacer
[ Sumar una observación ] → S3
[ Proponer plantar un árbol cerca ] → S4
Un árbol seco no habilita un pedido de extracción ni de poda. Eso se resuelve por la vía técnica municipal, no por apoyo vecinal. Si corre riesgo ahora, usá «Avisar riesgo».
¿Es el mismo árbol que otro cargado? Se sugiere por cercanía; una persona confirma y una persona revisora puede unirlos.
```

### S3 · Observar un árbol o avisar un riesgo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s3-arbolobservar)

**Para qué:** contar cómo está un árbol hoy.

**Cómo se comporta:**

- El riesgo va primero y separado: no entra como observación común, se deriva.
- Hay que elegir un estado. Los problemas y la foto son opcionales.

**Aceptación:**

- Un aviso de riesgo no llega a la ficha como reporte común.

**Textos, en orden:**

```text
[ Volver ] → S7
Árbol
Observar un árbol
Paso 1 de 3 · Qué ves
¿El árbol corre riesgo ahora? · Caída inminente, ramas sobre cables, una rama grande a punto de caer. No es un reporte común. Avisá por el canal de emergencias o de servicios municipales que corresponda (a confirmar). Esta plataforma no es un canal de emergencias y no promete respuesta.
Estado que ves hoy
( ) Vivo, con buen aspecto
( ) Vivo, con problemas visibles
( ) Seco o muerto
( ) No lo sé
Problemas visibles (opcional)
[ ] Ramas secas o caídas
[ ] Sin cuidados
[ ] Tronco dañado
[ ] Raíces que levantan el piso
[ ] Tapa una luminaria o un cable
No identificamos la especie ni estimamos la salud del árbol: describí solo lo que ves. Los árboles de patios y terrenos privados no se cargan.
[ Sumar una foto fechada (opcional) ]
[ Siguiente: dónde ] → S8 (cuando no falta nada)
[ Cancelar ] → S1

(si falta algo o hay un error, uno por vez)
Elegí cómo ves el árbol hoy.

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]
```

### S4 · Proponer plantar un árbol

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s4-plantacion)

**Para qué:** proponer un árbol nuevo diciendo de dónde tomaría agua.

**Cómo se comporta:**

- Decir cómo recibiría agua es obligatorio.
- Con «acequia tapada», «sin riego visible» o «no sé» la propuesta se publica con aviso y no se puede presentar hasta que en G4 se registre de dónde sale el agua.
- La especie la define una persona técnica o el listado oficial.

**Aceptación:**

- No se puede publicar sin responder lo del agua.
- No se ofrece poda, extracción ni plantar por cuenta propia.

**Textos, en orden:**

```text
[ Volver ] → S2
Proponer
Proponer plantar un árbol
Espacio para el árbol en la vereda · tramo de ejemplo
Opción | Ficha en borrador
Plantación de un árbol en la vereda
Especie: a definir por un técnico o según el listado oficial. El catálogo no recomienda especies.
Quién ejecuta | La Municipalidad (a confirmar)
Qué área | A confirmar
¿Cómo recibiría agua? (obligatorio)
( ) Acequia activa
( ) Otra vía de riego
( ) Acequia tapada
( ) Sin riego visible
( ) No sé
Lo que esta propuesta no incluye
Poda ni extracción de árboles.
Reabrir o restituir una acequia tapada: es otra decisión, con otros responsables.
Acciones de plantación por cuenta propia en la vía pública.
Por qué lo proponés
(campo: «Contá por qué falta sombra en este tramo»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
Propuesta, no compromiso. Un árbol nuevo no da sombra de inmediato.
[ Publicar propuesta ] → S9 (cuando no falta nada)
[ Guardar borrador ] → G2

(si falta algo o hay un error, uno por vez)
Contá cómo recibiría agua.
Contá por qué lo proponés, con al menos 10 letras.

(al elegir «Acequia tapada», «Sin riego visible» o «No sé»)
Fuente de agua sin confirmar | ▲ Se publica, no se eleva
Con «acequia tapada», «sin riego visible» o «no sé», la propuesta se puede publicar con este aviso. No se puede elevar hasta que alguien con conocimiento técnico confirme cómo se regaría: un árbol sin agua se seca.
[ Publicar con aviso de agua sin confirmar ]
```

### S5 · Verificar un árbol en el tiempo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s5-verificararbol)

**Para qué:** comprobar que el árbol se plantó, prendió y sigue vivo.

**Cómo se comporta:**

- Son tres controles en fechas distintas. Cada cuánto se miran lo fija una persona técnica: falta definirlo.
- Cada control necesita 3 personas distintas, foto fechada y una persona revisora (G3).
- La sombra del tramo pasa a «Mejorada» recién con «Sigue vivo».

**Aceptación:**

- Una observación sin foto queda en el historial y no cuenta entre las 3.

**Textos, en orden:**

```text
[ Volver ] → S2
Verificar
¿El árbol plantado sigue vivo?
Propuesta «Plantar un árbol» · tramo de ejemplo
Un árbol se verifica más de una vez: que se plantó, que prendió y que sigue vivo. La parada o el tramo solo pasan a «mejorada» cuando figura que sigue vivo.
Plantado | ✓ 12 abr
Confirmado con foto fechada y una persona revisora.
Prendió | ✓ 10 may
Confirmado por 3 personas distintas.
Sigue vivo | ◌ Sin dato
Cada cuánto se verifica lo fija una persona técnica revisora. Todavía sin definir.
Si lo viste hoy
( ) Sigue vivo
( ) Parece seco
( ) No lo encontré
[ Sumar una foto fechada (opcional) ]
[ Enviar mi observación ]
Si un control falla
La propuesta pasa a «observada» y se muestra el historial completo. Nadie queda señalado: un árbol puede secarse por muchas razones.
▲ Observada

(si falta algo o hay un error, uno por vez)
Elegí qué viste.

(al enviar)
✓ Gracias, quedó anotada. Tu nombre no se muestra.
Para darlo por comprobado hacen falta 3 personas distintas, con foto fechada, y que una persona revisora lo acepte.
[ Volver a la ficha del árbol ] → S2

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]
```

### S6 · Observar la sombra

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s6-observarsombra)

**Para qué:** contar si había sombra en un momento del día.

**Cómo se comporta:**

- Pide el día, el momento y si había sombra. Qué daba la sombra y la foto son opcionales.
- «No se podía saber» se guarda, pero no cuenta para el estado.
- La misma persona puede contar otro momento del día.

**Aceptación:**

- Una persona cuenta una sola vez por momento y por tramo.

**Textos, en orden:**

```text
[ Volver ] → S1
Sombra
Observar la sombra
Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
Contá lo que viste estando ahí. La sombra cambia con la hora: por eso cada observación dice en qué momento fue.
¿Cuándo la viste?
( ) Hoy
( ) Otro día de esta semana
¿En qué momento del día?
( ) Mañana: Hasta las 11
( ) Mediodía: De 11 a 16
( ) Tarde: Después de las 16
¿Había sombra donde se camina o se espera?
( ) Sí, en casi todo el tramo
( ) En una parte
( ) No había sombra
( ) No se podía saber: Por ejemplo, estaba nublado
[ Sumar una foto fechada (opcional) ]
Sin personas, patentes ni frentes de casas que se puedan reconocer.
[ Enviar mi observación ]
[ Cancelar ] → S1
No medimos temperatura ni calculamos la sombra.

(si falta algo o hay un error, uno por vez)
Elegí cuándo la viste.
Elegí el momento del día.
Contá si había sombra.

(al elegir «Sí, en casi todo el tramo» o «En una parte»)
¿Qué daba la sombra? (opcional)
( ) Árboles
( ) Un techo, un toldo o un edificio
( ) Las dos cosas

(al enviar)
✓ Gracias, quedó anotada.
Momento | {momento}
Sombra | {sombra}
Tu nombre no se muestra. La cifra de cada momento se muestra cuando contaron 5 vecinos o más.
[ Contar otro momento del día ]
[ Volver a la ficha de sombra ] → S1

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]

(al enviar «No se podía saber», cambia la última línea)
Como no se podía saber, no cambia lo que muestra la ficha.
```

### S7 · Árboles cargados en el tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s7-arboles)

**Para qué:** ver los árboles que alguien cargó en el tramo.

**Cómo se comporta:**

- Van en el orden de la calle, no por estado.
- Siempre dice que no es el total.

**Aceptación:**

- Un árbol sin observaciones dice «Sin dato».

**Textos, en orden:**

```text
[ Volver ] → S1
Sombra
Árboles cargados en este tramo
Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
4 árboles cargados
No es el total. Son los que alguien cargó. Puede haber más.
Van en el orden de la calle, no por estado ni por urgencia.
[ Árbol 1 · Cerca de la esquina con Calle A · ○ Vivo, con buen aspecto · Vecinos · 5 dic ] → S2
[ Árbol 2 · A mitad de cuadra · ▲ Vivo, con problemas visibles · Ramas secas · vecinos · 5 dic ] → S2
[ Árbol 3 · A mitad de cuadra, junto al puente de la acequia · ? Sin dato · Cargado, nadie contó cómo está ] → S2
[ Árbol 4 · Cerca de la esquina con Calle B · ▲ Seco o muerto · Vecinos · 28 nov ] → S2
Es lo que se ve, no un diagnóstico técnico. Un árbol seco no habilita un pedido de poda ni de extracción.
[ Cargar u observar un árbol ] → S3
Solo árboles de la vereda o de un espacio público. Los de patios y terrenos privados no se cargan.
```

### S8 · ¿Es este árbol?

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s8-esestearbol)

**Para qué:** evitar cargar dos veces el mismo árbol.

**Cómo se comporta:**

- Se muestran los árboles cargados más cercanos al punto, con la distancia.
- Para cargar uno nuevo hay que marcar que está en la vereda o en un espacio público.
- Con «No me doy cuenta» lo revisa una persona.

**Aceptación:**

- Se puede completar sin usar el mapa.

**Textos, en orden:**

```text
[ Volver ] → S3
Observar
¿Es este árbol?
Paso 2 de 3 · Dónde. Hay árboles cargados cerca de tu punto. Fijate si es uno de ellos, para no cargarlo dos veces.
Esquema de ejemplo. El mapa es solo una ayuda: vale el árbol que elijas.
Elegí uno
( ) Árbol 2 · a 4 m del punto: A mitad de cuadra · vivo, con problemas visibles · 5 dic
( ) Árbol 3 · a 9 m del punto: Junto al puente de la acequia · sin dato
( ) Ninguno: no está cargado: Lo cargás como árbol nuevo
( ) No me doy cuenta: Una persona lo revisa
[ Confirmar y seguir ] → Reportar, paso 3 (cuando no falta nada)
[ Atrás ] → S3
Siempre lo confirmás vos. Se guarda quién y cuándo, pero tu nombre no se muestra. Si dos fichas son del mismo árbol, una persona revisora puede unirlas.

(si falta algo o hay un error, uno por vez)
Elegí una opción para seguir.
Para cargarlo tiene que estar en la vereda o en un espacio público. Marcalo si es así.

(al elegir «Ninguno: no está cargado»)
Antes de cargarlo
[ ] Está en la vereda o en un espacio público, no en un patio ni en un terreno privado.
Se guarda el punto junto a la calle, sin número de casa.
```

### S9 · Plantación publicada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-s9-propuestaarbol)

**Para qué:** leer una propuesta de plantar un árbol y sumarse.

**Cómo se comporta:**

- Mismo comportamiento que P7.
- El aviso «Sin confirmar» del agua se va cuando se registra en G4 de dónde sale.
- El espacio vacío que contó quien propone figura como dato de una persona hasta que otras lo confirmen.

**Aceptación:**

- Con el agua sin confirmar no aparece como lista para presentar en P12.

**Textos, en orden:**

```text
[ Volver ] → S1
Propuesta
Plantar un árbol en la vereda
Propuesta de una vecina o un vecino · Tramo de vereda de ejemplo, entre Calle A y Calle B · lado norte
● Comunitaria | Todavía no elevada
Propuesta, no compromiso. Nadie está obligado a ejecutarla. No es un reclamo formal ni un pedido a un organismo.
Agua para el árbol | ▲ Sin confirmar
Quien la propuso marcó «Acequia tapada».
Se puede leer y apoyar, pero no se puede presentar a un organismo hasta que alguien con conocimiento técnico confirme cómo se regaría. Un árbol sin agua se seca.
Por qué
En este tramo no hay sombra al mediodía y hay un espacio para un árbol que está vacío.
Evidencia
Sombra al mediodía | ▲ Sin sombra
6 observaciones de 5 vecinos
Lugares para plantar | ? Sin dato
El espacio vacío lo contó quien propone. Falta que otros vecinos lo confirmen.
Qué se propone
Plantación de un árbol en la vereda
Especie | La define un técnico
Quién ejecuta | La Municipalidad (a confirmar)
Plazo y costo | Sin dato
Un árbol nuevo no da sombra de inmediato. Antes de ubicarlo hay que revisar cables, luminarias y el piso. La ficha es un borrador, sin revisión técnica.
Respaldo vecinal
◐ Respaldo en construcción
Pocos vecinos se sumaron. Con 3 vecinos distintos pasa a «con respaldo vecinal». Con 5 o más se muestra la cifra.
[ Sumarme a esta propuesta ]
Sumarte es una señal de apoyo, no un voto. Podés retirarte cuando quieras. Es una vez por persona y con cuenta completa.
Si se planta
Se comprueba más de una vez: que se plantó, que prendió y que sigue vivo. Recién ahí el tramo pasa a «mejorada».
[ Ver cómo se comprueba ] → S5
No incluye poda, extracción ni plantar por cuenta propia en la vía pública.

(al tocar «Sumarme a esta propuesta»)
✓ Te sumaste. Tu nombre no se muestra.
[ Retirarme ]
```

### I1 · Iluminación del tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i1-luz)

**Para qué:** ver qué se sabe de la luz de un tramo.

**Cómo se comporta:**

- Las 5 cosas que se miran: funcionamiento, cobertura, obstrucciones, cruces y esquinas, y seguridad percibida.
- Una observación de día no sirve para decir que una luz funciona.
- La seguridad percibida se cuenta como reportes, nunca como puntaje ni color.

**Aceptación:**

- Ningún texto afirma que más luz reduce la inseguridad.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Iluminación
Iluminación
Otro tramo de ejemplo, entre Calle C y Calle D · lado sur. También se lee en las paradas.
Cada observación dice si se hizo de noche. Una mirada de día no sirve para decir que la luz funciona. No medimos niveles de luz.
Funcionamiento | ▲ Con problema reportado
Luminarias apagadas, intermitentes o rotas. 6 observaciones de 5 vecinos, todas de noche · última: 8 dic.
Cobertura | ◌ Datos insuficientes
Zonas oscuras entre luminarias, o luz que llega a la calzada pero no a la vereda.
Obstrucciones | ? Sin dato
Algo que tapa la luz: copas, carteles o cables. Si es un árbol, se anota como conflicto y se deriva a la vía técnica municipal. No genera una propuesta de poda.
Cruces y esquinas | ○ Sin problema reportado
Ningún reporte. No quiere decir que haya luz suficiente.
Seguridad percibida | ◌ Solo reportes
Se cuenta como reportes, nunca como puntaje. No afirmamos que más luz reduzca la inseguridad ni el delito: registramos si hay luz o no.
4 luminarias cargadas en este recorrido: no es el total.
[ Reportar luz en este tramo ] → I3
[ Ver luminarias cargadas (4) ] → I5
[ Proponer una luz nueva ] → I7
[ Ver propuestas de este lugar ] → G5
Esta ficha no ordena ni compara lugares.
```

### I2 · Ficha de la luminaria

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i2-luminaria)

**Para qué:** ver qué se observó de una luminaria y cuándo.

**Cómo se comporta:**

- Cada observación dice si fue de noche.
- Las dos casillas de energía son observaciones. No son mediciones ni acusaciones.
- «Reparada» necesita 3 observaciones de noche de personas distintas y una revisión.

**Aceptación:**

- No se sugiere salir de noche a verificar.

**Textos, en orden:**

```text
[ Volver ] → I5
Luminaria
Luminaria 2 del tramo
Junto a la calle, en el tramo de ejemplo · punto de la vía pública, sin número de casa
▲ No funciona | Observado de noche
Identificador en el poste | Poste visible: «1234» (ejemplo)
Estado observado | No funciona · 8 dic · de noche
Tipo | Sin dato
Obstrucción | Sin dato
Observó | Vecino · 8 dic
Observaciones de energía
Son observaciones, no mediciones ni acusaciones. Sirven para que el organismo revise.
[ ] Está encendida de día · Contá cuándo la viste
[ ] La luz está mal dirigida · Se va al cielo o fuera de la vereda y la calle
Se describe el efecto, nunca se señala una vivienda ni a una persona.
Historial
8 dic | No funciona (vecino, de noche)
25 nov | Funciona (vecina, de noche)
Si te enteraste de que la repararon, podés contar cómo la viste. Una reparación se anota como observación nueva. No se borra la anterior. «Reparada» necesita 3 observaciones nocturnas distintas y una revisión.
No pedimos ni sugerimos salir de noche a verificar. Confirmá solo si ya estás ahí y podés hacerlo con seguridad. Nunca premiamos ni presionamos para hacerlo.
[ Sumar una observación ] → I3
[ Comprobar una reparación ] → I8
4 luminarias cargadas en este recorrido, no es el total. Un tramo sin luminarias cargadas es «sin dato», no «sin luz».
```

### I3 · Reportar luz

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i3-reportarluz)

**Para qué:** separar una luz que se rompió de un lugar que nunca tuvo.

**Cómo se comporta:**

- Una luz que existía y no anda es un arreglo: va como reporte y se sigue sola. No arma propuesta.
- Si no hay luz o no alcanza, lleva a la ficha de una luz nueva (I7).
- Pide decir si se vio de noche.

**Aceptación:**

- Marcar «No, de día» permite reportar una rota, pero no cuenta para decir que funciona.

**Textos, en orden:**

```text
[ Volver ] → I1
Reportar
Reportar luz
Paso 1 de 3 · Qué pasa
Elegí el caso
( ) Una luz que existía no funciona: Apagada, intermitente o rota. Va como reporte y se sigue su estado.
( ) Anda, pero mal: Queda prendida de día, o alumbra al cielo o fuera de la vereda y la calle. Contá el efecto, sin señalar una vivienda.
( ) No hay luz, o no alcanza: Zona oscura, cruce sin luz o luz que no llega a la vereda. Se puede armar como propuesta.
¿Lo viste de noche?
( ) Sí, de noche
( ) No, de día
( ) No sé
Una observación de día sirve para anotar una luminaria rota, pero no para decir que funciona. Anotamos la hora aproximada, no tu recorrido.
Si la tapa un árbol
Se anota como conflicto en la ficha del árbol y de la luminaria y se deriva a la vía técnica municipal. No genera una propuesta de poda.
Solo si ya estás ahí y es seguro. No hace falta salir de noche para reportar.
[ Siguiente ]
[ Cancelar ] → I1

(si falta algo o hay un error, uno por vez)
Elegí el caso.
Contá si lo viste de noche.

(con uno de los dos primeros casos y la pregunta de la noche contestada)
[ Siguiente: dónde ] → I6

(con «No hay luz, o no alcanza» y la pregunta de la noche contestada)
Donde falta luz no hay luminaria para marcar: te mostramos qué se puede proponer.
[ Siguiente: qué se puede proponer ] → I7
```

### I4 · Ficha con datos de energía

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i4-fichaenergia)

**Para qué:** conocer una solución de menor consumo y qué datos faltan.

**Cómo se comporta:**

- Los campos de energía se completan solo con una fuente verificada. Si no hay, dicen «Sin dato».
- La ayuda de inteligencia artificial no estima consumos ni ahorros.

**Aceptación:**

- No aparece ninguna cifra de ahorro sin fuente.

**Textos, en orden:**

```text
[ Volver ] → I2
Catálogo
Reemplazo de luminaria por una de menor consumo
Una opción para evaluar. No es una obra comprometida.
✎ Borrador · sin revisión técnica | Sin revisión de personas usuarias
La energía no la diagnostican los vecinos. Estos campos se completan solo con una fuente verificada. No se publican cifras de ahorro, de consumo ni de emisiones sin fuente, método y revisión técnica.
Energía
Efecto esperado sobre el consumo | Sin dato
Fuente de energía | Sin dato
Efecto sobre la calidad de la luz | ▲ A revisar
Cambiar la tecnología puede alterar cómo se ve la calle. Pendiente de revisión técnica.
Quién paga energía y mantenimiento | A confirmar
Riesgos | A evaluar
Por ejemplo, el robo o daño de equipos expuestos, y el mantenimiento.
Dato del organismo
Si el organismo o la empresa que gestiona el alumbrado aporta inventario o consumo, se muestra con su fuente y fecha.
Sin datos del organismo
La plataforma no infiere ni toma esos datos de ningún otro lado. Si existen y cómo conseguirlos está por confirmar.
Efecto sobre el acceso
Movilidad reducida | Sin dato
Ceguera o baja visión | ▲ A revisar
Uso nocturno | ✓ Mejora
Ejemplo. Los grupos que faltan figuran como «sin dato».
Primeras fichas de energía
Control de encendido (que no quede prendida de día)
Reemplazo de luminaria por una de menor consumo
Refugio de parada con luz autónoma
[ Usar en una propuesta ] → I9
La IA no estima consumos ni ahorros.
```

### I5 · Luminarias cargadas en el tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i5-luminarias)

**Para qué:** ver las luminarias que alguien cargó.

**Cómo se comporta:**

- Van en el orden de la calle, no por estado.
- El número del poste se muestra si se ve. Si no, lo dice.

**Aceptación:**

- Un tramo sin luminarias cargadas dice «Sin dato», no «Sin luz».

**Textos, en orden:**

```text
[ Volver ] → I1
Iluminación
Luminarias cargadas en este tramo
Otro tramo de ejemplo, entre Calle C y Calle D · lado sur
4 luminarias cargadas
No es el total. Son las que alguien cargó. Un tramo sin luminarias cargadas es «sin dato», no «sin luz».
Van en el orden de la calle, no por estado ni por urgencia.
[ Luminaria 1 · Esquina con Calle C · poste sin número visible · ○ Funciona · Vecinos · 8 dic · de noche ] → I2
[ Luminaria 2 · Mitad de cuadra · poste «1234» · ▲ No funciona · Vecinos · 8 dic · de noche ] → I2
[ Luminaria 3 · Mitad de cuadra · poste «1236» · ▲ Intermitente · Vecinos · 6 dic · de noche ] → I2
[ Luminaria 4 · Esquina con Calle D · poste «1238» · ? Sin dato · Cargada, nadie contó cómo está de noche ] → I2
Para decir que una luz funciona hay que haberla visto de noche. Los números de poste son de ejemplo.
[ Reportar luz en este tramo ] → I3
```

### I6 · ¿Es esta luminaria?

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i6-esestaluminaria)

**Para qué:** evitar cargar dos veces la misma luminaria.

**Cómo se comporta:**

- Igual que S8. El número del poste ayuda a reconocerla y es opcional.
- Para cargar una nueva hay que marcar que es del alumbrado de la calle.

**Aceptación:**

- No se puede cargar la luz de una casa o un comercio.

**Textos, en orden:**

```text
[ Volver ] → I3
Reportar
¿Es esta luminaria?
Paso 2 de 3 · Dónde. Hay luminarias cargadas cerca de tu punto. Si el poste tiene un número, compará.
Esquema de ejemplo. El mapa es solo una ayuda: vale la luminaria que elijas.
Elegí una
( ) Luminaria 2 · a 5 m del punto: Poste «1234» · no funciona · 8 dic
( ) Luminaria 3 · a 9 m del punto: Poste «1236» · intermitente · 6 dic
( ) Ninguna: no está cargada: La cargás como luminaria nueva
( ) No me doy cuenta: Una persona lo revisa
[ Confirmar y seguir ] → Reportar, paso 3 (cuando no falta nada)
[ Atrás ] → I3
Siempre lo confirmás vos. Se guarda quién y cuándo, pero tu nombre no se muestra.

(si falta algo o hay un error, uno por vez)
Elegí una opción para seguir.
Para cargarla tiene que ser del alumbrado de la calle. Marcalo si es así.

(al elegir «Ninguna: no está cargada»)
Antes de cargarla
[ ] Es del alumbrado de la calle, no la luz de una casa o un comercio.
Número del poste (opcional)
(campo: «El que se lee en el poste»)
Se guarda el punto junto a la calle, sin número de casa.
```

### I7 · Ficha: luz nueva en una zona oscura

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i7-luznueva)

**Para qué:** conocer la solución antes de proponerla.

**Cómo se comporta:**

- Mismas partes que P5.
- Si la luz ya existía, deriva a reportarla.
- Las otras opciones de luz se nombran; sus fichas no están escritas.

**Aceptación:**

- Nunca se propone podar un árbol para que pase la luz.

**Textos, en orden:**

```text
[ Volver ] → I1
Opción
Luminaria nueva en una zona oscura
Una opción para evaluar. No es una obra comprometida.
✎ Borrador · sin revisión técnica | Sin revisión de personas usuarias
Qué resuelve
Una parte de la vereda queda a oscuras porque no hay luminaria, o porque la que hay no llega.
Si la luz ya existía y dejó de andar, no hace falta proponer nada: se reporta.
[ Reportar una luz que no funciona ] → I3
Escala | Puntual
Plazo orientativo | Sin dato
Costo orientativo | Sin dato
Quién ejecuta | A confirmar
Quién decide | A confirmar
Quién paga la energía y el mantenimiento | A confirmar
Normas que aplican | Pendiente de revisión
Cómo se comprueba que mejoró
Con observaciones hechas de noche por 3 personas distintas y una persona revisora. Nadie tiene que salir de noche para eso.
Limitaciones y riesgos
El poste puede angostar el paso. La luz mal dirigida molesta y no alumbra la vereda. Si la tapa un árbol, no se resuelve con otra luminaria ni con una propuesta de poda. No afirmamos que más luz reduzca el delito.
Efecto sobre el acceso
Para cada grupo, con palabras. «Sin dato» impide dar la ficha por verificada.
Movilidad reducida | ▲ A revisar
Ceguera o baja visión | ▲ A revisar
Sordera o baja audición | Sin dato
Discapacidad intelectual o cognitiva | Sin dato
Personas mayores | Sin dato
Niñez y quienes empujan un cochecito | Sin dato
Uso nocturno o trabajo de noche | ✓ Mejora
Hipersensibilidad sensorial | ▲ A revisar
Otras opciones de luz
Luz orientada a la vereda
Cuando alumbra la calle pero no la vereda
Luz en una esquina o un cruce
Cuando no se ve a quien cruza
Mover un cartel o un cable que tapa la luz
Nunca un árbol
Sus fichas todavía no están escritas.
[ Usar en una propuesta ] → I9
Sin fuente todavía · versión 0.1.
```

### I8 · Comprobar una reparación

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i8-comprobarluz)

**Para qué:** contar si una luz informada como reparada volvió a andar.

**Cómo se comporta:**

- Para dar la luz por reparada cuentan las observaciones de noche de 3 personas distintas con cuenta completa, con una foto de estos días o un reporte cerrado. Después lo acepta una persona revisora.
- Si alguien la vio apagada, la reparación pasa a «Observada» y se muestran las dos cosas.
- El mensaje final cambia según lo que contestó la persona.

**Aceptación:**

- Una respuesta de día queda en el historial y no cuenta para la reparación.

**Textos, en orden:**

```text
[ Volver ] → I2
Comprobar
¿La luz volvió a funcionar?
Luminaria 2 · poste «1234» (ejemplo) · Otro tramo de ejemplo, entre Calle C y Calle D · lado sur
Qué se informó | Reparada, sin comprobar
El organismo informó que la reparó. 18 dic (ejemplo). Todavía nadie lo comprobó en el lugar.
Solo si ya estás ahí y es seguro. No hace falta salir de noche para esto.
¿Cómo la viste?
( ) Prendida y estable
( ) Titila o se apaga sola
( ) Sigue apagada
( ) No la encontré
¿Era de noche?
( ) Sí, de noche
( ) No, de día
[ Sumar una foto fechada (opcional) ]
Sin personas, patentes ni frentes de casas que se puedan reconocer.
[ Enviar mi observación ]
[ Cancelar ] → I2
Cómo se da por reparada
Observaciones de noche | Pocas confirmaciones
Hacen falta 3 personas distintas, con cuenta completa, que la hayan visto prendida de noche, con una foto de estos días o un reporte cerrado. Después lo acepta una persona revisora.
Si alguien la vio apagada, se muestran las dos cosas y pasa a «observada».

(si falta algo o hay un error, uno por vez)
Elegí cómo la viste.
Contá si era de noche.

(al enviar sin foto)
✓ Gracias, quedó anotada. Tu nombre no se muestra.
La sumamos al historial. Sin foto ni reporte cerrado, no cuenta entre las 3 que hacen falta.
[ Volver a la ficha de la luminaria ] → I2

(al tocar «Sumar una foto fechada (opcional)»)
✓ Foto de ejemplo
[ Quitar ]

(al enviar con foto, si la vio andar de noche)
✓ Gracias, quedó anotada. Tu nombre no se muestra.
Cuenta entre las 3 que hacen falta si tenés la cuenta completa.
[ Volver a la ficha de la luminaria ] → I2

(al enviar, si no era de noche y la vio prendida)
✓ Gracias, quedó anotada. Tu nombre no se muestra.
Como fue de día, no cuenta para darla por reparada. Puede servir para avisar que queda prendida de día.
[ Volver a la ficha de la luminaria ] → I2

(al enviar, si la vio apagada o fallando de noche)
✓ Gracias, quedó anotada. Tu nombre no se muestra.
La reparación pasa a «observada»: se muestra lo que informó el organismo y lo que viste vos.
[ Volver a la ficha de la luminaria ] → I2

(al enviar «No la encontré»)
Una persona va a revisar dónde está. No cuenta a favor ni en contra.

(al enviar otra observación de día)
La sumamos al historial. De día no se puede saber si anda, así que no cambia el estado.
```

### I9 · Proponer una mejora de luz

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-i9-proponerluz)

**Para qué:** armar y publicar una propuesta de luz en una sola pantalla.

**Cómo se comporta:**

- Es el modelo de las pantallas de proponer de una sola hoja: R5, C5, Q15, Q17, Q20 y Q22 se comportan igual.
- Pide elegir una opción y un texto de 10 letras o más. Hace falta cuenta completa.
- Una opción con la ficha en borrador o sin escribir se puede proponer, y la propuesta lo dice.
- Publicada, se abre en G6.

**Aceptación:**

- Un error no borra lo escrito.
- La autoría pública es «una vecina o un vecino».

**Textos, en orden:**

```text
[ Volver ] → I7
Proponer
Proponer una mejora de luz
Otro tramo de ejemplo, entre Calle C y Calle D · lado sur
Qué se sabe de este tramo
Zonas oscuras | ◌ Datos insuficientes
Contaron menos de 5 vecinos. Se puede proponer igual, y la propuesta lo va a decir.
¿Qué proponés?
( ) Luminaria nueva en una zona oscura: Ficha en borrador
( ) Luz orientada a la vereda: Ficha sin escribir
( ) Luz en una esquina o un cruce: Ficha sin escribir
( ) Cambiarla por una de menor consumo: Ficha en borrador
Por qué lo proponés
(campo: «Contá qué parte queda a oscuras»)
{n} letras (mínimo 10)
Este texto lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
Quién decide y ejecuta | A confirmar
Plazo y costo | Sin dato
Sin cifras de ahorro: no hay una fuente que las respalde.
Propuesta, no compromiso. Se ve como «una vecina o un vecino», nunca con tu nombre. Nadie queda obligado a ejecutarla y no es un reclamo formal.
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
[ Volver a iluminación ] → I1
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor de `ESPECIFICACION_PANTALLAS_PLANIFICACION_VERTICALES_3_A_7.md` §2 y §3, y las fichas de árbol y luminaria (ítem P9 de `PEDIDO_COLA_SERVIDOR_PLANIFICACION.md`).
- Cada cuánto se verifica un árbol: lo fija la persona técnica, todavía sin designar.
- Qué área municipal se ocupa del arbolado, de las acequias y del alumbrado: lo averigua la DH.
