# Fichas de las pantallas de paradas de colectivo

Estado: diseño ratificado por la DH el 23-dic-2026. Nada de esto está programado. Se construye en la Ola 4 (WP-4.1 a WP-4.3), después de la Ola 3 y de que existan las rutas del servidor que faltan (sección 3).

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP), fila «paradas». Son 16 pantallas: las 12 de `ESPECIFICACION_PANTALLAS_PLANIFICACION_PARADAS.md`, ajustadas, y 4 que se sumaron (P6a, P6b, P6c y P13). Las decisiones de origen y las rutas a pedir siguen en ese documento y en el ADR-089. Donde los textos difieren, vale esta ficha.

## 1. Reglas para todas

- **Quien arma una propuesta no la revisa.** Regla de la DH, 23-dic-2026. El servidor la hace cumplir; la pantalla la explica.
- Con menos de 5 vecinos distintos no se muestra la cifra: «Datos insuficientes». Cada reporte se sigue viendo.
- Con 3 vecinos distintos una propuesta pasa a «Con respaldo vecinal». La cifra se muestra recién con 5.
- «Sin dato» nunca se muestra como 0. «Sin problema reportado» no quiere decir que esté bien.
- Sin puntajes ni orden por necesidad entre paradas, propuestas u organismos.
- La autoría pública es «una vecina o un vecino». Nunca se muestra un nombre.
- La plataforma no envía nada a ningún organismo.
- Ninguna opción viene elegida de antes, salvo la parada en P4, cuando se llega desde su ficha.
- Un botón para seguir nunca queda mudo: si falta algo, dice qué falta con `role="alert"`.
- A 390 y 360 px no se corta nada. Botones y opciones de 44 px de alto como mínimo, texto de 14 px o más, y el estado siempre con palabra además de color.
- Cargando, falla y sin conexión usan los textos comunes de `docs/rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §2, salvo los que esta ficha indique.

## 2. Pantallas

En los textos, `[ … ]` es un botón o un enlace, `→` dice adónde lleva y lo que va entre paréntesis dice cuándo aparece. Lugares, fechas, cantidades y propuestas son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### P1 · Ficha de la parada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p1-main)

**Para qué:** ver qué se sabe de una parada y qué falta mirar.

**Cómo se comporta:**

- Muestra siempre las 5 cosas que se miran, en el mismo orden, aunque no tengan dato.
- Cada una lleva un solo estado de los de P2.
- La cantidad de propuestas va en el botón. Sin propuestas, el botón dice «Proponer algo para esta parada» y lleva a P6a.

**Aceptación:**

- Una dimensión con 4 vecinos no muestra ninguna cifra.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Parada
Parada de ejemplo · Av. de los Ríos
Caucete · punto público · fuente: relevamiento de la comunidad, 2 dic (ejemplo)
Estado del relevamiento
◐ Relevada en parte
De las 5 cosas que miramos en una parada, 3 tienen dato. En este corredor hay 12 de 31 paradas relevadas.
[ Reportar un problema en esta parada ] → P3
«Sin problema reportado» no significa «sin problema». Solo muestra lo que la gente reportó hasta hoy.
Señalización
▲ Con problema reportado
7 reportes de 6 vecinos · último dato: 12 dic · fuente: reportes vecinales
[ Ver los reportes ] → Reportes de la parada
Iluminación
◌ Datos insuficientes
Hasta ahora reportaron menos de 5 vecinos. Con tan pocos no mostramos la cifra. No quiere decir que haya algo grave.
[ Ver los reportes ] → Reportes de la parada
Refugio y sombra
○ Sin problema reportado
Ningún reporte hasta el 12 dic. No quiere decir que esté bien.
Accesibilidad
? Sin dato
Nadie la relevó todavía (rampa, vereda de acceso, andén, cruce cercano).
Seguridad percibida
? Sin dato
Nadie reportó sobre esto todavía. Acá solo contamos reportes: no hay puntaje ni color de riesgo.
[ Ver propuestas para esta parada (3) ] → P8
```

### P2 · Estados de la ficha

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p2-estados)

**Para qué:** fijar cómo se ve cada estado. Es una guía para construir P1, no una pantalla que se abra desde el menú.

**Cómo se comporta:**

- «Relevada» exige que las 5 cosas tengan dato o que una persona las haya declarado «sin dato».
- «Mejorada» exige 3 personas distintas y una persona revisora. Que la obra esté hecha no alcanza.

**Aceptación:**

- Cada estado se distingue sin color.

**Textos, en orden:**

```text
[ Volver ] → P1
Parada
Estados de la ficha
Cómo se ve una parada según lo que se sabe de ella. Ningún estado usa puntajes ni colores de riesgo.
La parada entera
Nadie la miró
◌ Sin relevar
Es «sin dato», no «sin problemas».
[ Relevar esta parada ] → P3
Se sabe una parte
◐ Relevada en parte
Al menos una de las 5 cosas que miramos tiene dato y otras siguen sin dato.
Se miró todo
● Relevada
Las 5 cosas tienen dato, o una persona las declaró «sin dato».
Cada cosa que miramos
Señalización, iluminación, refugio y sombra, accesibilidad y seguridad percibida.
Hay reportes
▲ Con problema reportado
Se muestra cuántos reportes y de cuántos vecinos, con la fecha y la fuente.
Pocos vecinos
◌ Datos insuficientes
Con menos de 5 vecinos distintos no se muestra la cifra. Cada reporte se sigue viendo.
Ningún reporte
○ Sin problema reportado
No quiere decir que esté bien.
Se arregló
✓ Mejorada
Se comprobó en el lugar que funciona: 3 personas distintas y una persona revisora. Hacer la obra no alcanza.
Nadie lo miró
? Sin dato
Todavía no hay información.
Si algo falla
No pudimos cargar la ficha
Revisá tu conexión y probá de nuevo.
[ Probar de nuevo ] → P1
Las cifras siempre dicen su escala: «relevadas 12 de 31 paradas del corredor», con la fecha del último relevamiento.
```

### P3 · Reportar en una parada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p3-reportar)

**Para qué:** contar un problema de esta parada.

**Cómo se comporta:**

- Se pueden marcar varias cosas. Hay que marcar al menos una para seguir.
- El texto es opcional. Si parece tener un dato personal, no se envía y el error no repite lo escrito.

**Aceptación:**

- El aviso de datos personales queda asociado al campo y se anuncia.

**Textos, en orden:**

```text
[ Volver ] → P1
Reportar
Reportar en una parada
Paso 1 de 3 · Qué pasó
Parada
Parada de ejemplo · Av. de los Ríos
La confirmás en el paso que sigue.
Categoría
Parada de colectivo
Elegida
¿Qué falta o está mal? Podés marcar varias
No hay cartel o no se ve
No hay luz donde se espera
No hay refugio ni sombra
Cuesta llegar o subir (rampa, vereda, cruce)
Otra cosa
Contanos qué pasó (opcional)
No escribas nombres, teléfonos, patentes ni direcciones de casas. Si aparece un dato así, no podemos enviar el reporte.
(si hay un dato personal) El texto parece tener un dato personal. Sacalo y probá de nuevo. Nunca repetimos lo que escribiste.
Si querés contar algo sobre seguridad, escribilo acá como un reporte. No se transforma en puntaje ni en color de riesgo.
[ Siguiente: dónde ] → P4
[ Cancelar ] → P1
```

### P4 · Confirmar la parada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p4-confirmar)

**Para qué:** decir de qué parada se trata.

**Cómo se comporta:**

- Si se llega desde la ficha de una parada, esa viene marcada. Si se llega desde Reportar, ninguna.
- Con «Ninguna de estas» se propone una parada nueva y la revisa una persona.
- Se guarda quién confirmó y cuándo; no se muestra.

**Aceptación:**

- El reporte se puede completar sin usar el mapa.

**Textos, en orden:**

```text
[ Volver ] → P3
Reportar
¿Es esta parada?
Paso 2 de 3 · Dónde. Venís de la ficha de una parada, por eso ya está marcada. La otra es la más cercana.
Mapa esquemático de ejemplo. El mapa es solo una ayuda visual; el registro es la parada que elijas.
Elegí una opción
A · Parada de ejemplo · Av. de los Ríos
a 12 m del punto · relevada en parte
B · Otra parada de ejemplo
a 27 m del punto · sin relevar
Ninguna de estas
Proponer una parada nueva
Siempre lo confirmás vos. Si tenés dudas, elegí «Ninguna de estas»: una persona lo revisa. Se guarda quién y cuándo lo confirmó, pero tu nombre no se muestra.
[ Confirmar y seguir ] → Reportar, paso 3
[ Atrás ] → P3
```

### P5 · Ficha de intervención

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p5-intervencion)

**Para qué:** entender una opción antes de proponerla.

**Cómo se comporta:**

- Lo que no tiene fuente dice «Sin dato» o «A confirmar». Nunca se estima.
- Mientras un grupo diga «Sin dato», la ficha no puede figurar como verificada.

**Aceptación:**

- Se muestran los 8 grupos, siempre.

**Textos, en orden:**

```text
[ Volver ] → P6c
Opción
Señalización de parada y recorridos
Una opción para evaluar. No es una obra comprometida.
✎ Borrador · sin revisión técnica Sin revisión de personas usuarias
Qué resuelve
No se ve que ahí para el colectivo, ni cuáles pasan. Atiende Señalización.
Escala Puntual
Plazo orientativo Sin dato
Costo orientativo Sin dato
Quién ejecuta A confirmar
Quién decide A confirmar
Normas que aplican Pendiente de revisión técnica
Cómo se verifica que mejoró
Foto con fecha del cartel colocado, donde se lean los recorridos, y confirmación de personas que usan la parada.
Limitaciones y riesgos
No resuelve la falta de luz ni de refugio. Mal ubicado, el poste puede angostar el paso. Si cambian los recorridos y no se actualiza, informa mal.
Efecto sobre el acceso
Para cada grupo, con palabras. «Sin dato» impide marcar la ficha como verificada.
Movilidad reducida ▲ A revisar
Ceguera o baja visión ▲ A revisar
Sordera o baja audición Sin dato
Discapacidad intelectual o cognitiva ✓ Mejora
Personas mayores Sin dato
Niñez y quienes empujan un cochecito Sin dato
Uso nocturno o trabajo de noche Sin dato
Hipersensibilidad sensorial Sin dato
Sin fuente todavía · versión 0.1 · fecha de ejemplo.
[ Usar en una propuesta ] → P6
```

### P6a · Armar, paso 1: problema

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p6a-problema)

**Para qué:** elegir qué problema resuelve la propuesta.

**Cómo se comporta:**

- Solo se pueden elegir problemas con al menos un reporte. Los demás se listan aparte.
- Con menos de 5 vecinos se puede proponer igual, y la propuesta lo va a decir.

**Aceptación:**

- Sin elegir nada, «Siguiente» muestra el aviso y no avanza.

**Textos, en orden:**

```text
[ Volver ] → P8
Proponer
Armar una propuesta
Paso 1 de 4 · Qué problema querés resolver
1 Problema 2 Evidencia 3 Opción 4 Por qué
Parada
Parada de ejemplo · Av. de los Ríos
Problemas reportados en esta parada. Podés elegir más de uno
Señalización
7 reportes de 6 vecinos · último dato: 12 dic
Iluminación
Datos insuficientes: reportaron menos de 5 vecinos. Se puede proponer igual.
Todavía sin reportes
Refugio y sombra Sin problema reportado
Accesibilidad Sin dato
Seguridad percibida Sin dato
Una propuesta parte de un problema reportado. Si ves uno que no está, reportalo primero.
[ Reportar un problema ] → P3
(si falta elegir)
Elegí al menos un problema para seguir.
(fin)
[ Siguiente ]
[ Cancelar ] → P8
```

### P6b · Armar, paso 2: evidencia

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p6b-evidencia)

**Para qué:** ver qué reportes acompañan la propuesta.

**Cómo se comporta:**

- Los reportes confirmados para la parada se suman solos. No se eligen ni se sacan a mano.
- Los que están cerca y sin confirmar se cuentan aparte.

**Aceptación:**

- El total coincide con el de P1.

**Textos, en orden:**

```text
[ Volver ] → P6a
Proponer
Armar una propuesta
Paso 2 de 4 · Con qué evidencia
✓ Problema 2 Evidencia 3 Opción 4 Por qué
Problema elegido
Señalización
7 reportes de 6 vecinos
Último dato: 12 dic · fuente: reportes vecinales
Reportes que acompañan la propuesta
Se suman solos. Son los que ya están confirmados para esta parada.
El cartel está tapado por una rama. Una vecina o un vecino · 12 dic
No se lee qué colectivos paran. Una vecina o un vecino · 9 dic
El poste no tiene cartel. Una vecina o un vecino · 2 dic
[ Ver los 7 reportes ] → Reportes de la parada
Sin contar
1 reporte
Está cerca, pero nadie confirmó que sea de esta parada. Si se confirma, se suma.
Si reportaron menos de 5 vecinos, acá dice «datos insuficientes» en lugar de la cifra. Podés seguir igual.
[ Siguiente ] → P6c
[ Atrás ] → P6a
```

### P6c · Armar, paso 3: opción

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p6c-opcion)

**Para qué:** elegir una o varias opciones.

**Cómo se comporta:**

- Solo se eligen opciones para los problemas del paso 1. Las otras se muestran, sin poder marcarlas, y dicen cómo sumarlas.

**Aceptación:**

- Al volver atrás no se pierde lo elegido.

**Textos, en orden:**

```text
[ Volver ] → P6b
Proponer
Armar una propuesta
Paso 3 de 4 · Qué opción proponés
✓ Problema ✓ Evidencia 3 Opción 4 Por qué
Opciones para el problema que elegiste
Señalización de parada y recorridos
Atiende Señalización · plazo y costo: sin dato Borrador · sin revisión técnica
[ Ver la ficha de esta opción ] → P5
Son opciones para evaluar, no obras comprometidas. Si la ficha está en borrador, tu propuesta lo va a decir.
Para otros problemas
Iluminación peatonal en la parada Iluminación, seguridad percibida
Refugio techado Refugio y sombra
Asiento Refugio y sombra, accesibilidad
Andén y rampa accesibles Accesibilidad
Cruce peatonal demarcado cerca Accesibilidad
Árboles para dar sombra Refugio y sombra
Para elegir una de estas, sumá ese problema en el paso 1. Si elegís varias, la propuesta las junta.
(si falta elegir)
Elegí al menos una opción para seguir.
(fin)
[ Siguiente ]
[ Atrás ] → P6b
```

### P6 · Armar, paso 4: por qué

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p6-armarpropuesta)

**Para qué:** explicar por qué y publicar.

**Cómo se comporta:**

- Si ya hay una propuesta parecida en la misma parada, avisa antes de escribir. «Seguir con la mía» cierra el aviso.
- Hasta 500 letras. El contador se actualiza al escribir.
- «Guardar borrador» lo deja en «Lo que seguís», a la vista solo de quien lo escribió.
- La ayuda para escribir es opcional y no publica nada.

**Aceptación:**

- El mismo filtro de datos personales de P3 se aplica a este texto.

**Textos, en orden:**

```text
[ Volver ] → P6c
Proponer
Armar una propuesta
Paso 4 de 4 · Por qué lo proponés
✓ Problema ✓ Evidencia ✓ Opción 4 Por qué
Parada
Parada de ejemplo · Av. de los Ríos
Problema: Señalización
7 reportes de 6 vecinos
Opción elegida
Señalización de parada y recorridos Borrador
(si hay una propuesta parecida)
Ya hay una propuesta parecida
«Cartel y refugio» ya pide un cartel para esta parada. Si es lo mismo que querés, podés sumarte.
[ Verla ] → P8
[ Seguir con la mía ]
(fin)
Por qué lo proponés
{n} de 500 letras
[ Pedir ayuda para escribirlo Opcional ] → P11
Quién decidiría y ejecutaría
Tomado de la ficha A confirmar
Propuesta, no compromiso. Al publicarla se ve como «una vecina o un vecino»; nunca con tu nombre. Nadie queda obligado a ejecutarla y no es un reclamo formal.
[ Publicar como propuesta comunitaria ] → P7
[ Guardar borrador (solo lo ves vos) ] → Lo que seguís
```

### P7 · Propuesta publicada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p7-propuesta)

**Para qué:** leer una propuesta y sumarse.

**Cómo se comporta:**

- Una vez por persona, con cuenta completa. Se puede retirar cuando se quiera.
- Quien ya reportó el problema cuenta una sola vez.
- «Uso esta parada» lo declara la persona. No se guarda su ubicación.

**Aceptación:**

- Después de sumarse, el foco queda en el mensaje y «Retirarme» está a la vista.

**Textos, en orden:**

```text
[ Volver ] → P8
Propuesta
Señal y recorridos en la parada
Propuesta de una vecina o un vecino · Parada de ejemplo · Av. de los Ríos
● Comunitaria Todavía no elevada
Propuesta, no compromiso. Nadie está obligado a ejecutarla. No es un reclamo formal ni un pedido a un organismo.
Por qué
El cartel está tapado y no indica qué colectivos paran. Pedimos una señal visible con los recorridos.
Evidencia
Señalización: 7 reportes de 6 vecinos
Última actualización: 12 dic · reportes confirmados para esta parada
Opción elegida
Señalización de parada y recorridos
Ficha en borrador Sin revisión técnica
Respaldo vecinal
◐ Respaldo en construcción
Pocos vecinos se sumaron. Con 3 vecinos distintos la propuesta pasa a «con respaldo vecinal». Con 5 o más se muestra la cifra.
[ Sumarme a esta propuesta ]
(después de sumarse)
✓ Te sumaste. Tu nombre no se muestra.
[ Retirarme ]
(fin)
Uso esta parada
Lo declarás vos. No se guarda tu ubicación.
Sumarte es una señal de apoyo, no un voto. Podés retirarte cuando quieras. Es una vez por persona y con cuenta completa. Si ya reportaste el problema, contás una sola vez.
[ Ver otras propuestas para esta parada ] → P8
```

### P8 · Comparar propuestas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p8-comparar)

**Para qué:** leer juntas las propuestas de una parada.

**Cómo se comporta:**

- Arranca por fecha, la más reciente primero. El orden por respaldo es a pedido y trae su aviso.
- Al ordenar por respaldo, el texto pasa a «Orden: más respaldo primero» y el botón a «Ordenar por fecha».
- Todas muestran los mismos campos en el mismo orden.

**Aceptación:**

- No hay puntaje total ni número de puesto.

**Textos, en orden:**

```text
[ Volver ] → P1
Propuestas
Propuestas para esta parada
Parada de ejemplo · Av. de los Ríos · 3 propuestas
Orden: más recientes primero
[ Ordenar por respaldo ]
(ordenada por respaldo)
El respaldo mide cuánta gente se movilizó, no cuánta necesidad hay. No hay puntaje total.
(fin)
Cartel y refugio
Con respaldo vecinal
Problema atendido Señalización, refugio
Usan la parada Pocos vecinos
Acceso para quien hoy queda afuera Mejora
Plazo y costo Sin dato
Quién decide A confirmar
Tipo Permanente
[ Ver cómo sigue ] → P9
Señal y recorridos
Respaldo en construcción
Problema atendido Señalización
Usan la parada Pocos vecinos
Acceso para quien hoy queda afuera Parcial
Plazo y costo Sin dato
Quién decide A confirmar
Tipo Para probar
[ Ver la propuesta ] → P7
Asiento en la parada
Respaldo en construcción
Problema atendido Refugio
Usan la parada Pocos vecinos
Acceso para quien hoy queda afuera Mejora
Plazo y costo Sin dato
Quién decide A confirmar
Tipo Para probar
Cuando dos propuestas se parecen, la lectura destaca primero la que mejora el acceso de quienes hoy quedan afuera. Las propuestas no son excluyentes: podés sumarte a varias.
[ Proponer algo para esta parada ] → P6a
```

### P9 · Seguimiento

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p9-seguimiento)

**Para qué:** ver qué pasó con una propuesta presentada.

**Cómo se comporta:**

- Los hitos solo se cargan con fecha y comprobante. Una corrección se suma con su motivo; nada se borra.
- A los 30 días sin novedades aparece el botón para sugerir que se repita el pedido.
- «Registrar qué pasó» lo ve y lo usa solo quien armó la propuesta (decisión de la DH, 24-dic-2026).
- El tiempo se cuenta en días, sin calificar al organismo.

**Aceptación:**

- «Sin registro» explica, sin abrir nada, que no es un rechazo.

**Textos, en orden:**

```text
[ Volver ] → P8
Seguimiento
Seguimiento
Cartel y refugio · Parada de ejemplo · Av. de los Ríos
Ejemplo de más adelante, cuando la propuesta ya se presentó a un organismo.
Acá solo se registran hechos con fecha y comprobante. La plataforma no aprueba, no promete y no califica a ningún organismo.
Elevada
✓ 3 mar
La presentó quien la armó. Comprobante adjunto.
Recibida
✓ 10 mar
El organismo acusó recibo. Comprobante adjunto.
Respondida
✓ 21 mar
El organismo contestó por escrito. Comprobante adjunto.
Programada
✓ 28 mar
El organismo informó un plazo: «segundo trimestre». Comprobante adjunto.
En obra
◌ Sin registro
Todavía nadie lo registró. Sin registro no quiere decir que se rechazó.
Ejecutada
◌ Sin registro
Lo informa el organismo o quien ejecuta, con comprobante.
Verificada en el lugar
◌ Sin registro
Se comprueba con vecinos y una persona revisora.
Hace 41 días sin novedades.
Pasaron más de 30 días desde el último hecho. Podés sugerir que se repita el pedido; lo hace quien la presentó.
[ Sugerir que se repita ]
(después de tocarlo)
✓ Sugerencia registrada.
(fin)
¿Pasó algo nuevo?
Lo registra quien armó la propuesta, con fecha y comprobante. Si la armaste vos, lo hacés desde acá.
[ Registrar qué pasó ] → G4
La plataforma no envía nada a ningún organismo por su cuenta. Si el organismo la descarta o la posterga, también se registra. Nada se borra: una corrección se suma aparte, con su motivo.
```

### P10 · Verificar en el lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p10-verificar)

**Para qué:** contar si la mejora está y funciona.

**Cómo se comporta:**

- Para contar entre las 3 personas hace falta cuenta completa y una foto de estos días o un reporte cerrado.
- Si hay confirmaciones en contra, pasa a «observada» y se muestran las dos cosas.
- La parada pasa a «mejorada» solo cuando una persona revisora lo acepta.

**Aceptación:**

- Se puede avisar sin foto, y la pantalla dice que no cuenta entre las 3.

**Textos, en orden:**

```text
[ Volver ] → P9
Verificar
¿La mejora está y funciona?
Cartel y refugio · Parada de ejemplo · Av. de los Ríos
Qué se informó
Ejecutada
Un organismo informó que la obra terminó (15 jun, ejemplo). Todavía no está verificada en el lugar.
Si estás ahí o pasaste hoy
Sí, está y funciona
Está, pero tiene problemas
No está
[ Sumar una foto ]
Para verificar hace falta una foto de estos días o un reporte cerrado. Sin eso podés avisar igual, pero no cuenta entre las 3 personas. La foto se guarda con su fecha. Sin personas, patentes ni frentes de casas identificables.
[ Enviar mi confirmación ] → P9
Cómo se verifica
Confirmaciones Pocas confirmaciones
Hacen falta 3 personas distintas, con cuenta completa y foto o reporte cerrado, y que una persona revisora lo acepte. Con 5 o más se muestra la cifra.
Revisión Pendiente
Si hay confirmaciones en contra, la propuesta pasa a «observada» y se muestran ambas cosas. Que una obra esté «ejecutada» no cambia el estado de la parada: solo cambia con la verificación.
```

### P11 · Borrador con ayuda de inteligencia artificial

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p11-borradoria)

**Para qué:** recibir ayuda para escribir el «por qué».

**Cómo se comporta:**

- Siempre lleva la marca de que es una sugerencia sin revisar y dice qué usó.
- «Aceptar y editar» pasa el texto a P6. «Descartar» no guarda nada.

**Aceptación:**

- Todo el ciclo se puede hacer sin entrar acá.

**Textos, en orden:**

```text
[ Volver ] → P6
Propuesta
Borrador con ayuda de inteligencia artificial
Para el campo «Por qué lo proponés». Es opcional.
✎ Asistido por inteligencia artificial Sugerencia Sin revisar
«En esta parada, 7 reportes de 6 vecinos señalan que el cartel está tapado y no muestra los recorridos. Se propone una señal visible con los colectivos que paran.»
Es un borrador. Podés editarlo, aceptarlo o descartarlo.
Qué usó
7 reportes vinculados a esta parada
Ficha «Señalización de parada y recorridos» (borrador)
Cantidad de evidencia ▲ Poca: 7 reportes
[ Aceptar y editar ] → P6
[ Descartar ] → P6
Lo que aceptes pasa a ser tuyo y queda registrado. Lo que descartes no se guarda. Podés hacer todo el ciclo sin usarla.
Lo que no hace
No inventa costos, plazos ni normas: escribe «sin dato».
No ordena paradas, barrios ni propuestas.
No decide, no eleva ni verifica nada.
No recibe nombres, teléfonos ni domicilios.
No propone vigilancia ni control de personas.
```

### P12 · Revisión y elevación

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p12-revision)

**Para qué:** ver las propuestas que esperan revisión.

**Cómo se comporta:**

- Solo para personas revisoras y gestoras.
- La que armó quien mira no trae «Revisar»: dice «La armaste vos: la revisa otra persona.».
- Acá no se eleva: lo hace quien armó la propuesta, desde su seguimiento (G4), cuando ya está verificada (decisión de la DH, 24-dic-2026).

**Aceptación:**

- El servidor rechaza la revisión de una propuesta propia aunque se entre por la dirección directa.

**Textos, en orden:**

```text
[ Volver ] → Gestión
Revisión
Propuestas del corredor
Vista para personas revisoras y gestoras · Av. de los Ríos (ejemplo)
Esta vista no ordena lugares por necesidad ni por respaldo. Los filtros son neutros y el orden es alfabético o por cercanía.
Tema
Todos
Señalización
Iluminación
Refugio y sombra
Accesibilidad
Seguridad percibida
Orden
Alfabético
Por cercanía
Relevadas 12 de 31 paradas del corredor · último relevamiento: 12 dic.
Asiento en la parada
Comunitaria
La armaste vos: la revisa otra persona.
Cartel y refugio
En revisión
Con respaldo vecinal · evidencia verificada por la persona revisora · ficha en borrador
Señal y recorridos
Comunitaria
Respaldo en construcción · sin revisar
[ Revisar ] → P13
Elevar a un organismo
Elevar es un acto aparte: lo hace quien armó la propuesta, después de la revisión, con fecha y por el canal que corresponda. Una propuesta verificada no significa que se vaya a hacer.
La plataforma no envía nada por su cuenta.
```

### P13 · Revisar una propuesta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-p13-revisarpropuesta)

**Para qué:** comprobar que la evidencia y la ficha coinciden con lo que dice la propuesta.

**Cómo se comporta:**

- Al empezar, la propuesta pasa a «En revisión».
- «Verificada» se habilita con las tres respuestas en «Sí». Con alguna en «No», dice «No se puede: hay una respuesta en «No».».
- Los errores son: «Respondé las tres preguntas.», «Elegí a qué estado pasa.» y «El motivo necesita al menos 10 caracteres.».
- Antes de guardar pide confirmación.
- Al terminar, según el estado: «Presentarla a un organismo es otro paso y lo hace quien la armó.» (Verificada), «Sigue publicada, con el motivo a la vista.» (Observada) o «Sigue en el registro, con el motivo a la vista.» (Archivada).
- El respaldo vecinal no cuenta para esta revisión.

**Aceptación:**

- Quien armó la propuesta no puede abrir esta revisión.
- El motivo público pasa por el filtro de datos personales.

**Textos, en orden:**

```text
[ Volver ] → P12
Revisión
Señal y recorridos en la parada
Propuesta de una vecina o un vecino · Parada de ejemplo · Av. de los Ríos
Estado ahora {estado}
Lo que dice
«El cartel está tapado y no indica qué colectivos paran. Pedimos una señal visible con los recorridos.»
Respaldo en construcción. El respaldo no cuenta para esta revisión.
[ Verla como la ve un vecino ] → P7
(antes de empezar)
Revisar es comprobar que la evidencia y la ficha coinciden con lo que dice. No es aprobar la obra.
[ Empezar la revisión ]
(fin)
(revisando)
Qué comprobar
¿La evidencia muestra ese problema?
Señalización: 7 reportes de 6 vecinos, confirmados para esta parada · 12 dic
Sí
No
[ Ver los reportes ] → Reportes de la parada
¿La opción elegida responde a ese problema?
Señalización de parada y recorridos · ficha en borrador, sin revisión técnica
Sí
No
[ Ver la ficha ] → P5
¿El texto cuida a las personas?
No tiene datos personales, no apunta a nadie y no pide vigilancia ni control de personas.
Sí
No
Pasar a
(con las tres en «Sí»)
Verificada
La evidencia y la ficha coinciden con lo dicho. No significa que se vaya a hacer.
(fin)
(si no se puede elegir)
Verificada
Se habilita con las tres respuestas en «Sí».
(fin)
Observada
Hay algo para aclarar o corregir. El motivo se ve en la propuesta.
Archivada
Deja de estar activa. No se borra.
Este motivo lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
Motivo público
{n} de 10 caracteres como mínimo
(si hay un error)
{error}
(fin)
[ Guardar decisión ]
[ Cancelar ] → P12
(al guardar)
Vas a pasar la propuesta a {estado}. Queda registrado y no se borra.
[ Sí, guardar ]
[ Volver ]
(fin)
(fin)
(al terminar)
Listo. La propuesta pasó a {estado}.
Motivo público: {motivo}
{qué sigue}
[ Volver a las propuestas ] → P12
(fin)
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor de la columna «Endpoint» de `ESPECIFICACION_PANTALLAS_PLANIFICACION_PARADAS.md` §1. P6a, P6b y P6c usan las de la propuesta. P13 necesita, además, guardar la decisión con su motivo público y rechazar a quien armó la propuesta.
- Cuatro pantallas que se usan desde acá y sirven para todos los temas: la lista de reportes de un punto, «Lo que seguís», aceptar una verificación y registrar qué contestó el organismo. Están en `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md` (G1 a G4), aprobadas por la DH el 23-dic-2026.
