# Fichas de las pantallas de veredas y rampas

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 4, después de la Ola 3 y de que existan las rutas del servidor que faltan (sección 3).

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 12 pantallas. Parten de `ESPECIFICACION_PANTALLAS_PLANIFICACION_VEREDAS.md`, que conserva las decisiones de origen y las rutas a pedir. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las de `FICHAS_PANTALLAS_PARADAS.md` §1 y las de `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md` §1. Además:

- La unidad es el tramo: un lado de una cuadra. Una esquina puede tocar hasta cuatro.
- Nunca se muestran números de casa, frentistas, propietarios ni ocupantes.
- La plataforma no dice a quién le toca arreglar una vereda. Mientras no se confirme, dice «A confirmar».

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice adónde lleva. `( )` es una opción única y `[ ]`, una que se suma a otras.
- `|` separa lo que va en la misma línea.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo.
- `{…}` se completa con el dato.

Lugares, fechas, cantidades y propuestas son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

Los códigos con P (P1 a P13) están en `FICHAS_PANTALLAS_PARADAS.md`; los demás, en la ficha de su tema.

### V1 · Ficha del tramo de vereda

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v1-tramo)

**Para qué:** ver qué se sabe de un lado de una cuadra y qué falta mirar.

**Cómo se comporta:**

- Mismas reglas que la ficha de la parada (P1). Las 5 cosas que se miran acá son: estado del piso, esquinas y rampas, paso libre, luz para caminar, y acequia y desagüe.
- Un tramo es un lado de una cuadra. Nunca se muestran números de casa.
- Acequia y desagüe está a prueba: si en un barrio no aplica, no cuenta para el estado del tramo.

**Aceptación:**

- Una de las 5 cosas con 4 vecinos no muestra cifra.

**Textos, en orden:**

```text
[ Volver ] → V2
Tramo
Tramo de vereda de ejemplo
Av. de los Ríos, entre Calle A y Calle B · lado norte. Sin números de casa. Fuente: relevamiento de la comunidad, 9 dic (ejemplo)
Estado del relevamiento | ◐ Relevado en parte
De las 5 cosas que miramos en un tramo, 3 tienen dato. En este recorrido hay 9 de 24 tramos relevados.
[ Reportar un problema en este tramo ] → V3
«Sin problema reportado» no significa «sin problema». Son observaciones de vecinos, no mediciones.
Estado del piso | ▲ Con problema reportado
6 reportes de 5 vecinos · último dato: 9 dic · roturas, desniveles, raíces
[ Ver los reportes ] → V9
Esquinas y rampas | ◌ Datos insuficientes
Hasta ahora reportaron menos de 5 vecinos. Con tan pocos no mostramos la cifra. No quiere decir que haya algo grave.
[ Ver los reportes ] → V9
Paso libre | ? Sin dato
Nadie lo miró todavía (postes, puestos o vehículos que angostan el paso).
Luz para caminar | ○ Sin problema reportado
Ningún reporte hasta el 9 dic. De noche se mira poco: puede faltar información.
Acequia y desagüe | ? Sin dato
Nadie lo miró todavía (acequia abierta, puentes, charcos). Lo estamos probando: puede no aplicar en todos los barrios.
[ Ver propuestas para este tramo (1) ] → V7
[ Proponer algo para este tramo ] → V6a
Esta ficha no ordena ni compara tramos.
```

### V2 · Recorrido y cobertura

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v2-recorrido)

**Para qué:** ver qué tramos de una calle se miraron y cuáles faltan.

**Cómo se comporta:**

- Los tramos van en el orden de la calle, de a 4 cuadras.
- Los estados son los de P2.
- Se releva por recorrido, nunca un barrio entero de una vez.

**Aceptación:**

- «Sin relevar» se distingue de «Sin problema reportado» con palabras.

**Textos, en orden:**

```text
[ Volver ] → Planificación del lugar
Recorrido
Recorrido: Av. de los Ríos, 12 cuadras
Las veredas se relevan por recorrido, nunca un barrio entero de una vez.
Cobertura | 9 de 24 tramos
Un tramo es un lado de una cuadra. Último relevamiento: 9 dic. Si faltan datos, no quiere decir que esté bien.
[ Relevar un tramo ] → V3
Cuadras 1 a 4 de 12. Van en el orden de la calle, no por necesidad.
[ Cuadra 1 · lado norte · ◐ En parte ] → V1
[ Cuadra 1 · lado sur · ● Relevado ] → V1
[ Cuadra 2 · lado norte · ◌ Sin relevar ] → V1
[ Cuadra 2 · lado sur · ◐ En parte ] → V1
[ Cuadra 3 · lado norte · ◌ Sin relevar ] → V1
[ Cuadra 3 · lado sur · ◌ Sin relevar ] → V1
[ Cuadra 4 · lado norte · ✓ Mejorado ] → V1
[ Cuadra 4 · lado sur · ◌ Sin relevar ] → V1
[ Anteriores ]
[ Siguientes ]
«Sin relevar» es «sin dato», no «sin problemas».

(al tocar «Siguientes»)
Cuadras 5 a 8 de 12. Van en el orden de la calle, no por necesidad.
[ Cuadra 5 · lado norte · ◌ Sin relevar ] → V1
[ Cuadra 5 · lado sur · ◐ En parte ] → V1
[ Cuadra 6 · lado norte · ◌ Sin relevar ] → V1
[ Cuadra 6 · lado sur · ◌ Sin relevar ] → V1
[ Cuadra 7 · lado norte · ● Relevado ] → V1
[ Cuadra 7 · lado sur · ◌ Sin relevar ] → V1
[ Cuadra 8 · lado norte · ◌ Sin relevar ] → V1
[ Cuadra 8 · lado sur · ◌ Sin relevar ] → V1
```

### V3 · Reportar en un tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v3-reportartramo)

**Para qué:** contar un problema de la vereda.

**Cómo se comporta:**

- Se pueden marcar varias cosas. Hay que marcar al menos una para seguir.
- Los centímetros son opcionales. Al lado se pregunta cómo se midió.
- Si el texto parece señalar una vivienda o a una persona, no se envía y se abre V8.

**Aceptación:**

- El error de datos personales no repite lo que la persona escribió.

**Textos, en orden:**

```text
[ Volver ] → V1
Reportar
Reportar en un tramo de vereda
Paso 1 de 3 · Qué pasó
Tramo
Tramo de vereda de ejemplo
Av. de los Ríos, entre Calle A y Calle B · lado norte. Lo confirmás en el paso que sigue.
Categoría
Vereda | Elegida
¿Qué ves en este tramo? Podés marcar varias
[ ] El piso está roto, flojo o desnivelado
[ ] Algo corta o angosta el paso (poste, puesto, vehículo)
[ ] La esquina no tiene rampa o está rota
[ ] Hay poca luz sobre la vereda
[ ] Acequia abierta, charco o falta un puente
[ ] Otra cosa
Cuánto lugar queda para pasar (opcional)
(campo: «Ej.: 90»)
cm
Cómo lo mediste
(campo: «Ej.: con una cinta métrica»)
Si no lo mediste, dejalo vacío: contá lo que ves.
Contanos qué pasó (opcional)
(campo: «Por ejemplo: las raíces levantan el piso a mitad de cuadra»)
Contá el tramo, no a las personas. No pongas números de casa, nombres, ni quién vive o tiene un negocio.
(si apunta a una vivienda o a una persona) El texto parece apuntar a una vivienda o a una persona. Describí el lugar y probá de nuevo. Nunca repetimos lo que escribiste.
[ Siguiente: dónde ] → V4
[ Cancelar ] → V1

(si no marcó nada; este texto lo suma la ficha)
Marcá al menos una opción para seguir.
```

### V4 · Elegir tramo en una esquina

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v4-elegirtramo)

**Para qué:** decir en qué tramo está el problema.

**Cómo se comporta:**

- Sirve también para ruido, carteles, calor, bici y corredor.
- Si se llega desde la ficha de un tramo, ese viene marcado. Si no, ninguno.
- Una esquina puede tocar hasta cuatro tramos y se pueden marcar varios. «Ninguno de estos» desmarca los demás.
- Se guarda quién confirmó y cuándo; no se muestra.

**Aceptación:**

- Se puede completar sin usar el mapa.

**Textos, en orden:**

```text
[ Volver ] → V3
Reportar
¿En qué tramo?
Paso 2 de 3 · Dónde. Venís de la ficha de un tramo, por eso ya está marcado. El punto cae en la esquina, que toca otros tramos.
Esquema de ejemplo. El mapa es solo una ayuda visual; el registro es el tramo que elijas.
Marcá todos los que correspondan
[ ] 1 · Tramo de vereda de ejemplo: Av. de los Ríos, entre Calle A y Calle B · lado norte
[ ] 2 · El tramo que sigue: Av. de los Ríos, pasando Calle B · lado norte
[ ] 3 · Sobre Calle B: Lado oeste, hacia el sur
[ ] Ninguno de estos: Una persona lo revisa
Una esquina puede tocar hasta cuatro tramos. Lo confirmás vos; se guarda quién y cuándo, pero tu nombre no se muestra.
[ Confirmar y seguir ] → Reportar, paso 3
[ Atrás ] → V3

(si falta algo o hay un error, uno por vez)
Marcá al menos una opción para seguir.
```

### V5 · Ficha: rampa o vado en esquina

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v5-rampa)

**Para qué:** conocer una solución antes de proponerla.

**Cómo se comporta:**

- Es el modelo de todas las fichas de soluciones de este tema. Mismas partes que P5.
- Los ocho grupos se muestran siempre, aunque digan «Sin dato».
- Mientras la norma esté pendiente, la propuesta que la use se puede publicar pero no presentar.

**Aceptación:**

- Ningún dato sin fuente se muestra como cierto.

**Textos, en orden:**

```text
[ Volver ] → V6c
Opción
Rampa o vado accesible en esquina
Una opción para evaluar. No es una obra comprometida.
✎ Borrador · sin revisión técnica | Sin revisión de personas usuarias
Qué resuelve
Esquina sin rampa, rampa rota o con desnivel, o rampa que no conecta con el cruce. Atiende Esquinas y rampas y también Paso libre.
Escala | Puntual (una esquina, hasta 4 tramos)
Plazo orientativo | Sin dato
Costo orientativo | Sin dato
Quién ejecuta | A confirmar
Quién decide | A confirmar
Norma de accesibilidad | ▲ Pendiente de revisión técnica
Permisos de obra en vía pública | A confirmar
Cómo se verifica que mejoró
Foto con fecha de la rampa conectada con la vereda y con el cruce, más confirmación de personas que usan esa esquina.
Limitaciones y riesgos
No resuelve un cruce sin señalizar ni una calzada en mal estado. Una rampa mal conectada puede ser peor que ninguna. Puede interferir con la acequia o el desagüe de la esquina: hay que revisarlo.
Efecto sobre el acceso
Para cada grupo, con palabras. Pendiente de revisión técnica. «Sin dato» impide marcar la ficha como verificada.
Movilidad reducida | ✓ Mejora
Ceguera o baja visión | ▲ A revisar
Sordera o baja audición | Sin dato
Discapacidad intelectual o cognitiva | Sin dato
Personas mayores | ✓ Mejora
Niñez y quienes empujan un cochecito | ✓ Mejora
Uso nocturno o trabajo de noche | Sin dato
Hipersensibilidad sensorial | Sin dato
«A revisar» en baja visión: una rampa sin marca del borde de la calzada podría dificultar la orientación. Falta confirmarlo con personas usuarias y una revisión técnica.
Sin fuente todavía · versión 0.1 · fecha de ejemplo.
[ Usar en una propuesta ] → V6
```

### V6a · Armar una propuesta, paso 1: problema y lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v6a-problema)

**Para qué:** elegir qué problema se quiere resolver.

**Cómo se comporta:**

- Solo se pueden elegir problemas ya reportados. Los que no tienen reportes se ven, pero no se eligen.
- Con pocos vecinos se puede proponer igual.
- Para empezar, una propuesta abarca una cuadra y sus dos esquinas.

**Aceptación:**

- Con ningún problema elegido, «Siguiente» muestra el error.

**Textos, en orden:**

```text
[ Volver ] → V1
Proponer
Armar una propuesta
Paso 1 de 4 · Qué problema querés resolver
1 Problema | 2 Evidencia | 3 Opción | 4 Por qué
Problemas reportados en este tramo. Podés elegir más de uno
[ ] Estado del piso: 6 reportes de 5 vecinos · último dato: 9 dic
[ ] Esquinas y rampas: Datos insuficientes: reportaron menos de 5 vecinos. Se puede proponer igual.
Todavía sin reportes
Paso libre | Sin dato
Luz para caminar | Sin problema reportado
Acequia y desagüe | Sin dato
Una propuesta parte de un problema reportado. Si ves uno que no está, reportalo primero.
[ Reportar un problema ] → V3
Dónde
Tramo de vereda de ejemplo
Av. de los Ríos, entre Calle A y Calle B · lado norte
¿También sus esquinas?
[ ] Esquina con Calle A: Sin dato
[ ] Esquina con Calle B: Datos insuficientes
Para empezar, una propuesta abarca una cuadra y sus dos esquinas.
[ Siguiente ] → V6b (cuando no falta nada)
[ Cancelar ] → V1
Con cuenta completa.

(si falta algo o hay un error, uno por vez)
Elegí al menos un problema para seguir.
```

### V6b · Armar una propuesta, paso 2: evidencia

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v6b-evidencia)

**Para qué:** ver los reportes que acompañan la propuesta.

**Cómo se comporta:**

- Los reportes confirmados se suman solos. La persona no los elige ni los quita.
- Quien reportó dos problemas del mismo lugar cuenta una sola vez.

**Aceptación:**

- No se muestra ningún nombre ni la cifra de lo que tiene menos de 5 vecinos.

**Textos, en orden:**

```text
[ Volver ] → V6a
Proponer
Armar una propuesta
Paso 2 de 4 · Con qué evidencia
✓ Problema | 2 Evidencia | 3 Opción | 4 Por qué
Problema elegido
Estado del piso
6 reportes de 5 vecinos
Tramo de vereda de ejemplo · último dato: 9 dic
Problema elegido
Esquinas y rampas | ◌ Datos insuficientes
Esquina con Calle B · reportaron menos de 5 vecinos. Podés seguir igual.
Reportes que acompañan la propuesta
Se suman solos. Son los que ya están confirmados para este tramo y sus esquinas.
Las raíces levantan el piso a mitad de cuadra. Estado del piso · 9 dic
Hay baldosas flojas cerca de Calle A. Estado del piso · 4 dic
En la esquina no hay rampa. Esquinas y rampas · 28 nov
[ Ver todos los reportes ] → V9
Cómo se cuenta
Si alguien reportó el piso y la esquina, cuenta una sola vez.
[ Siguiente ] → V6c
[ Atrás ] → V6a
```

### V6c · Armar una propuesta, paso 3: opción

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v6c-opcion)

**Para qué:** elegir una o varias soluciones para los problemas elegidos.

**Cómo se comporta:**

- Solo se eligen soluciones de los problemas del paso 1. Las otras se ven para saber que existen.
- Cada solución dice si su ficha está en borrador.

**Aceptación:**

- Con ninguna opción elegida, «Siguiente» muestra el error.

**Textos, en orden:**

```text
[ Volver ] → V6b
Proponer
Armar una propuesta
Paso 3 de 4 · Qué opción proponés
✓ Problema | ✓ Evidencia | 3 Opción | 4 Por qué
Para el estado del piso
[ ] Reparación del piso: Plazo y costo: sin dato · Borrador · sin revisión técnica
[ ] Nivelación de desniveles y raíces: Plazo y costo: sin dato · Borrador · sin revisión técnica
Para esquinas y rampas
[ ] Rampa o vado accesible en esquina: Plazo y costo: sin dato · Borrador · sin revisión técnica
[ Ver la ficha de la rampa ] → V5
Son opciones para evaluar, no obras comprometidas. Si la ficha está en borrador, tu propuesta lo va a decir.
Para otros problemas
Despejar el paso (postes, puestos, carteles) | Paso libre
Iluminación peatonal sobre la vereda | Luz para caminar
Puente de acceso seguro sobre la acequia | Acequia y desagüe
Desagüe para el agua de lluvia | Acequia y desagüe
Para elegir una de estas, sumá ese problema en el paso 1.
[ Siguiente ] → V6 (cuando no falta nada)
[ Atrás ] → V6b

(si falta algo o hay un error, uno por vez)
Elegí al menos una opción para seguir.
```

### V6 · Armar una propuesta, paso 4: por qué

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v6-propuestatramos)

**Para qué:** explicar la propuesta y publicarla.

**Cómo se comporta:**

- Mismo comportamiento que P6: pide el texto, permite guardar un borrador y pide cuenta completa.
- Si una solución tiene la norma pendiente, el botón lo dice y la propuesta sale con ese aviso.

**Aceptación:**

- Volver atrás no pierde lo escrito.

**Textos, en orden:**

```text
[ Volver ] → V6c
Proponer
Armar una propuesta
Paso 4 de 4 · Por qué lo proponés
✓ Problema | ✓ Evidencia | ✓ Opción | 4 Por qué
Dónde
Tramo de vereda de ejemplo y esquina con Calle B
Estado del piso | 6 reportes de 5 vecinos
Esquinas y rampas | ◌ Datos insuficientes
Opciones elegidas
Reparación del piso | Borrador
Rampa o vado accesible en esquina | Borrador
Falta revisar la norma
Una persona técnica todavía no revisó qué norma se aplica a la rampa. Podés publicar igual, con ese aviso a la vista.
Todavía no se puede presentar a un organismo. Se podrá cuando se confirme la norma, o si quien tiene mandato asume por escrito presentarla sin esa confirmación. Eso queda registrado.
Por qué lo proponés
(campo: «Contá el problema del tramo y cómo ayudaría la opción»)
{n} de 500 letras
Quién decidiría y ejecutaría
Tomado de la ficha | A confirmar
No señalamos a frentistas ni a personas, y no mostramos propietarios ni ocupantes.
Propuesta, no compromiso. Al publicarla se ve como «una vecina o un vecino»; nunca con tu nombre. Nadie queda obligado a ejecutarla y no es un reclamo formal.
[ Publicar con aviso de norma pendiente ] → V7
[ Guardar borrador (solo lo ves vos) ] → G2
```

### V7 · Propuesta publicada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v7-propuestavereda)

**Para qué:** leer una propuesta de vereda y sumarse.

**Cómo se comporta:**

- Mismo comportamiento que P7. El aviso de norma pendiente se va cuando la ficha pasa a «Verificada» en G8.
- «Paso por este tramo» lo declara cada persona y va aparte del respaldo.

**Aceptación:**

- No se guarda ubicación, recorridos ni horarios de quien marca que pasa.

**Textos, en orden:**

```text
[ Volver ] → V1
Propuesta
Rampa en la esquina y arreglo del piso
Propuesta de una vecina o un vecino · Av. de los Ríos, entre Calle A y Calle B · lado norte
● Comunitaria | Todavía no elevada
Ficha en borrador, norma pendiente de revisión técnica. Esta propuesta se puede leer y apoyar, pero todavía no se puede presentar a un organismo.
Propuesta, no compromiso. Nadie está obligado a ejecutarla. No es un reclamo formal ni un pedido a un organismo.
Por qué
En esta cuadra el piso está levantado por raíces y la esquina no tiene rampa. Resulta difícil pasar con un cochecito o una silla de ruedas.
Evidencia
Estado del piso | 6 reportes de 5 vecinos
Esquinas y rampas | ◌ Datos insuficientes
Última actualización: 9 dic · reportes confirmados para este tramo y sus esquinas
Opciones elegidas
Reparación del piso
Rampa o vado accesible en esquina
[ Ver la ficha de la rampa ] → V5
Respaldo vecinal
◐ Respaldo en construcción
Pocos vecinos se sumaron. Con 3 vecinos distintos la propuesta pasa a «con respaldo vecinal». Con 5 o más se muestra la cifra.
Quiénes pasan por este tramo
Lo declara cada persona. No se guarda ubicación, recorridos ni horarios.
Pasan por acá | Pocos vecinos
[ ] Paso por este tramo · Podés retirar la marca cuando quieras.
Para quién mejora o empeora
Según la ficha, que todavía es un borrador:
Movilidad reducida, cochecitos | ✓ Mejora
Ceguera o baja visión | ▲ A revisar
[ Sumarme a esta propuesta ]
Sumarte es una señal de apoyo, no un voto. Podés retirarte cuando quieras. Es una vez por persona y con cuenta completa. Si ya reportaste el problema, contás una sola vez.
[ Proponer otra cosa para este tramo ] → V6a

(al tocar «Sumarme a esta propuesta»)
✓ Te sumaste. Tu nombre no se muestra.
[ Retirarme ]
```

### V8 · Reporte que apunta a personas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v8-rechazo)

**Para qué:** explicar por qué no se envió un reporte y cómo contarlo.

**Cómo se comporta:**

- Lo escrito vuelve al formulario para corregirlo. No se guarda en el servidor.
- La pantalla no repite el texto rechazado.
- Sirve para todos los temas.

**Aceptación:**

- El texto rechazado no queda en ningún registro.

**Textos, en orden:**

```text
[ Volver ] → V3
Reportar
No pudimos enviar este reporte
Lo que escribiste sigue en el formulario para que lo corrijas. No se envió nada.
Motivo · ▲ · Apunta a una vivienda o persona · En DELocalSoy.AR describimos el tramo, no a quienes viven o trabajan en él. No señalamos a vecinos, frentistas ni comercios.
Qué podés hacer
Contá lo que se ve en la vereda: el piso roto, el paso angosto, la falta de rampa. Dejá afuera números de casa, nombres y quién es el responsable.
[ Volver a escribirlo ] → V3
[ Ver ejemplos de cómo contar un tramo ]
¿Quién se encarga de arreglar una vereda?
A confirmar
Según el municipio, el mantenimiento puede corresponder a distintos actores. Estamos confirmando la norma local. Hasta entonces no decimos quién debe arreglarla y no avisamos ni intimamos a nadie.
Si hay un peligro ahora (un hundimiento, un cable caído), avisá por el canal de emergencias que corresponda. Esta plataforma no es un canal de emergencias y no promete respuesta.
Este mensaje nunca repite ni guarda lo que escribiste.

(al tocar «Ver ejemplos de cómo contar un tramo»)
[ Ocultar los ejemplos ]
«A mitad de cuadra las raíces levantan el piso.» · Dice qué pasa y en qué parte del tramo
«Un cartel deja poco lugar para pasar.» · Habla del obstáculo, no de quién lo puso
«En la esquina con Calle B no hay rampa.» · Ubica con calles, sin número de casa
```

### V9 · Reportes de un tramo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-o4-v9-reportes)

**Para qué:** leer los reportes de un tramo y sus esquinas.

**Cómo se comporta:**

- Es G1 con los filtros de veredas.

**Aceptación:**

- Las mismas de G1.

**Textos, en orden:**

```text
[ Volver ] → V1
Tramo
Reportes de este tramo
Av. de los Ríos, entre Calle A y Calle B · lado norte
Ver reportes de
[ Todos ]
[ Estado del piso ]
[ Esquinas y rampas ]
Hay reportes del piso y de las esquinas.
Último dato: 9 dic. Solo los reportes confirmados para este tramo y sus esquinas.
[ Estado del piso · 9 dic · En evaluación · Las raíces levantan el piso a mitad de cuadra. ] → Detalle del reporte
[ Estado del piso · 7 dic · En evaluación · Un cochecito no pasa por el escalón que quedó. ] → Detalle del reporte
[ Estado del piso · 4 dic · Recibido · Hay baldosas flojas cerca de Calle A. ] → Detalle del reporte
[ Esquinas y rampas · 28 nov · Recibido · En la esquina con Calle B no hay rampa. ] → Detalle del reporte
[ Estado del piso · 25 nov · Recibido · El piso está hundido junto a la acequia. ] → Detalle del reporte
[ Ver más ]
Del más nuevo al más viejo. Nunca se muestra quién reportó.
[ Reportar un problema en este tramo ] → V3

(al tocar «Estado del piso»)
6 reportes de 5 vecinos sobre el estado del piso.
Último dato: 9 dic.
[ Estado del piso · 19 nov · Recibido · Faltan baldosas a mitad de cuadra. ] → Detalle del reporte

(al tocar «Esquinas y rampas»)
Esquinas y rampas: datos insuficientes.
Reportaron menos de 5 vecinos, por eso no damos la cifra. Podés leer cada reporte.
[ Esquinas y rampas · 14 nov · Recibido · La rampa de Calle A termina en un escalón. ] → Detalle del reporte

(al tocar «Ver más»)
[ Estado del piso · 19 nov · Recibido · Faltan baldosas a mitad de cuadra. ] → Detalle del reporte
[ Esquinas y rampas · 14 nov · Recibido · La rampa de Calle A termina en un escalón. ] → Detalle del reporte
[ Estado del piso · 11 nov · Recibido · Hay un desnivel que no se ve de noche. ] → Detalle del reporte
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor de `ESPECIFICACION_PANTALLAS_PLANIFICACION_VEREDAS.md` §2, y la categoría «Vereda» (ítem P3 de `PEDIDO_COLA_SERVIDOR_PLANIFICACION.md`).
- Que el servidor asigne el punto a uno o varios tramos.
- Quién mantiene la vereda y qué norma de accesibilidad se aplica: lo averigua la DH.
- Validar en terreno «Acequia y desagüe».
- El dibujo de V3 no muestra el error de «no marcó nada». El texto lo fija esta ficha y es el mismo de V4.
