# ADR-090 (propuesto) — Planificación territorial integral: lugar, capas y escalera territorial

| | |
|---|---|
| Estado | PROPUESTO, cerrado en la iteración I-3 (D-PI-28). Ratificadas por la DH el 18-dic: P-1 a P-6 del plan y D-PI-1 a D-PI-28 |
| Fecha | 18-dic-2026 |
| Autor | Claude (diseño y auditoría). Conformidad técnica R12 pendiente de agent-vibe |
| Número | A confirmar por agent-vibe |
| Base | ADR-088 (hiperlocalidad recursiva), ADR-089 (78 decisiones, todas ratificadas salvo D-PL-4 y D-PL-33, provisionales), Plan de planificación integral |
| Alcance | Solo diseño. 0 rutas, 0 contratos, 0 migraciones. Implementación después del go/no-go del 31-ene-2027 |

## 1. Resoluciones de la DH (18-dic)

- D-PL-74 a 78 (carteles, cables y señales) ratificadas.
- Plan de planificación integral, P-1 a P-6, ratificado: ADR-090 separado, el lugar recursivo como unidad integradora, tres piezas nuevas, el PEC como contexto citado, tope de cinco problemáticas nuevas y prioridad de la entrega a agent-vibe.
- La DH afirma que **cuadra, corredor y barrio son la unidad de análisis mínima de DELocalSoy.AR**, y le asigna valor central en la hiperlocalidad.
- La DH pide una **segunda capa de planificación**: urbanismo sustentable en corredores interurbanos y espacios verdes (plazas y parques), con veredas, rampas, puestos de agua potable, baños, iluminación, bicisenda, juegos y lugares para deporte, organizada según **barrio, paraje, localidad, distrito y departamento**.

**Encuadre de alcance.** Para respetar el tope ratificado (P-5), esta segunda capa **desarrolla la problemática 4** (verde de proximidad y baldíos) y la **parte de corredores de la problemática 3** (seguridad vial peatonal). No suma problemáticas nuevas.

## 2. Supuestos que hay que contrastar

- No verifiqué cómo están cargados en el repositorio los barrios, parajes, localidades y distritos de los 19 departamentos, ni qué relación de pertenencia tienen entre sí. Uso un orden de referencia que agent-vibe debe confirmar contra el schema.
- No verifiqué quién gestiona rutas, avenidas interurbanas, plazas ni parques en cada caso: queda «a confirmar» por tramo y por espacio.
- No cito estándares de distancia ni de dotación de equipamiento (cada cuánto un bebedero, cuántos baños): no tengo fuente verificada y no se inventan.

## 3. Decisiones de esta iteración

### D-PI-1. Unidad mínima de análisis (ratificada en su definición)

Cuadra, corredor y barrio son la unidad de análisis mínima de la plataforma. La cuadra se compone de los tramos, esquinas, paradas, árboles y luminarias del ADR-089. Todo lo que está por encima **se deriva** de estas unidades y muestra su cobertura.

En zona rural, el **paraje** ocupa el lugar del barrio, y la unidad equivalente a la cuadra es el **tramo de camino** entre referencias reconocibles (cruce, escuela, capilla, posta). A validar con los nodos rurales.

### D-PI-2. Dos capas de planificación

| Capa | Qué es | Unidades | Escala de uso |
|---|---|---|---|
| 1. Espacio cotidiano | Donde se camina, se espera y se vive todos los días | Tramo, esquina, parada, cuadra, corredor urbano | Cuadra y barrio |
| 2. Espacio estructurante | Lo que conecta lugares y concentra encuentro, verde y equipamiento | Corredor interurbano, espacio verde (plaza, parque), equipamiento puntual | Localidad, distrito y departamento |

Las dos capas usan **las mismas reglas transversales** del ADR-089: mínimo de 5, umbral de 3, sin ranking, sin vigilancia, sin datos personales, IA como borrador, «propuesta, no compromiso», lente de accesibilidad.

### D-PI-3. La escalera territorial

Orden de referencia, a confirmar contra el schema:

```
departamento
  └ distrito
      └ localidad
          ├ barrio (urbano)
          └ paraje (rural)
              └ cuadra o tramo de camino
```

- Cada escalón **agrega** lo de abajo y **no tiene estado propio**: muestra cobertura («relevadas N de M cuadras») y lo que se sabe.
- Un elemento de capa 2 puede **cruzar escalones**: un corredor interurbano atraviesa varias localidades o distritos; un parque puede servir a varios barrios. Se vincula a todas las unidades que toca y se muestra en cada una.
- Se mantiene el invariante de sensibilidad del ADR-088: cuanto más chico el lugar, más control de la comunidad sobre lo que se publica.

### D-PI-4. Tres formas de unidad

| Forma | Ejemplos | Cómo se diagnostica |
|---|---|---|
| Área | Barrio, paraje, localidad, distrito, departamento | Agregando cuadras y elementos; sin estado propio |
| Línea | Tramo de vereda, corredor urbano, corredor interurbano, bicisenda | Por tramos, mirando continuidad |
| Punto o polígono | Parada, árbol, luminaria, plaza, parque, playón deportivo, bebedero, baño | Con ficha propia y sus componentes |

### D-PI-5. Corredor interurbano

- Es una **línea que une localidades** (ruta, avenida, calle troncal) y se divide en **tramos entre referencias** (cruce, acceso a localidad, escuela).
- Su diagnóstico es de **continuidad**: para cada tramo, qué tiene y qué falta de la lista de D-PI-7. Una vereda o bicisenda que se corta a mitad de tramo cuenta como corte, no como «tiene».
- **Responsable por tramo: a confirmar.** Un mismo corredor puede depender de varios organismos.
- **La plataforma no recomienda un recorrido como seguro** para caminar o andar en bicicleta. Muestra lo observado y deja la decisión a cada persona. En corredores con tránsito rápido, la pantalla lo advierte.
- Los cruces y accesos peligrosos se registran como observación, sin calcular peligrosidad ni usar datos de siniestros de personas.

### D-PI-6. Espacio verde (plaza o parque)

Ficha propia de punto o polígono, con:

| Sección | Contenido |
|---|---|
| Identidad | Nombre público, unidades a las que sirve, responsable (a confirmar) |
| Componentes | Inventario observado de la lista de D-PI-7, cada uno con estado: funciona, con problemas, no funciona, sin dato |
| Sombra y arbolado | Reusa D-PL-42 a 53, con observación por momento del día |
| Agua y riego | Reusa D-PL-49 |
| Accesibilidad | Lente de D-PL-59 y 60, por componente (por ejemplo, juegos inclusivos) |
| Uso | Marca autodeclarada «uso este espacio», sin horarios ni recorridos |

**Los baldíos privados no son espacio verde.** No se cargan ni se proponen ocupaciones. Un baldío público solo entra si una fuente lo confirma.

### D-PI-7. Lista de equipamiento sustentable

Lista común para corredores y espacios verdes. Cada elemento se observa como presente o ausente y en qué estado, **sin estándares de distancia ni dotación** hasta tener fuente:

| Grupo | Elementos |
|---|---|
| Caminar | Vereda o senda continua, rampas, cruces demarcados |
| Pedalear | Bicisenda o ciclovía continua, estacionamiento de bicicletas |
| Descansar y protegerse | Sombra, asientos, refugios |
| Ver y ser visto | Iluminación peatonal |
| Hidratación e higiene | Puesto de agua, baño público |
| Jugar y moverse | Juegos infantiles, juegos inclusivos, espacio deportivo, equipamiento de ejercicio |
| Orientarse | Señalización, información de recorridos |

Notas que fijan límites:

- **Puesto de agua:** la plataforma registra si existe y si sale agua. **No afirma que el agua sea potable**: eso lo informa el organismo responsable, con fuente.
- **Baño público:** se registra si existe, si está abierto y si es accesible. **Nunca fotos del interior ni de personas.**
- **Juegos y espacios deportivos:** el estado de seguridad de un juego no lo evalúa la plataforma; se registran roturas visibles y se deriva.

### D-PI-8. Agregación hacia arriba sin ranking

- Localidad, distrito y departamento muestran **cobertura documentada y brechas documentadas**: cuántos elementos de la lista se relevaron, en cuántas unidades, y dónde falta dato.
- **No se ordenan barrios, parajes, localidades ni distritos** por carencia ni por dotación (ADR-036).
- Tensión conocida: la equidad territorial pide saber quién tiene menos, y la regla de no ranking impide ordenarlo. Propuesta: la plataforma muestra, por unidad y en palabras, qué elementos están **ausentes según lo relevado**, y la decisión de dónde intervenir primero queda en una persona con mandato (como D-PL-19).
- **Parajes y lugares chicos:** con el mínimo de 5, casi todos los agregados de un paraje dirán «pocos vecinos». Se mantiene: el reporte individual se ve como siempre, y el inventario de equipamiento (que no es dato de personas) sí se muestra. A validar en la alfa.

### D-PI-9. Paquete integral en la capa 2

El paquete de mejoramiento integral del plan (P-3) también aplica a corredores y espacios verdes, con orden de obra sugerido y marcado «a revisar» hasta validación técnica. Ejemplos de dependencias: no hay árbol sin agua, no hay bebedero sin red de agua, no hay bicisenda útil si se corta en el cruce.

### D-PI-10. Relación con el plan oficial

Los programas del PEC de Capital sobre espacios verdes, arbolado público y movilidad sustentable se citan como contexto en las fichas de capa 2, sin hablar por el municipio (P-4). Para otros departamentos, la existencia de un plan equivalente es una averiguación.

## 4. Para la DH (iteración I-1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PI-2 | Dos capas: cotidiana y estructurante, con las mismas reglas | Ratificar |
| D-PI-3 | Escalera departamento, distrito, localidad, barrio o paraje, cuadra o tramo; a confirmar contra el schema | Ratificar y pedir confirmación a agent-vibe |
| D-PI-4 | Tres formas de unidad: área, línea, punto o polígono | Ratificar |
| D-PI-5 | Corredor interurbano por tramos, con continuidad; sin recomendar recorridos como seguros | Ratificar |
| D-PI-6 | Ficha del espacio verde; baldíos privados fuera | Ratificar |
| D-PI-7 | Lista de equipamiento sin estándares inventados; agua sin afirmar potabilidad; baños sin fotos interiores | Ratificar y ajustar la lista |
| D-PI-8 | Agregación con brechas documentadas, sin ranking; parajes y mínimo de 5 | Ratificar |
| D-PI-9 | Paquete integral con orden de obra también en capa 2 | Ratificar |
| D-PI-10 | PEC como contexto en capa 2 | Ratificar |

## 4 bis. Iteración I-2: corredor interurbano y espacio verde en pantalla

Resolución de la DH (18-dic): D-PI-2 a D-PI-10 ratificadas. La DH confirma que **el orden de la escalera coincide con lo cargado en el repositorio** (confirmación de la DH; agent-vibe igual lo contrasta contra el schema). La lista de equipamiento de D-PI-7 queda aprobada sin cambios.

### D-PI-11. Estados de continuidad de un elemento en un tramo de corredor

Para cada elemento de D-PI-7 en cada tramo del corredor:

| Estado | Significado |
|---|---|
| Continuo | Existe a lo largo de todo el tramo, según lo observado |
| Cortado | Existe en partes y se interrumpe (se indica dónde, por referencia, no por domicilio) |
| Ausente | No existe en el tramo, según lo observado |
| Sin dato | Nadie lo relevó |

Siempre con palabras, nunca solo con color (D-PL-62). El corredor completo **no tiene estado propio**: muestra cuántos tramos se relevaron y, por elemento, en cuántos tramos es continuo, cortado o ausente.

### D-PI-12. El espacio verde muestra componentes, no una nota

La pantalla de una plaza o parque lista sus componentes de D-PI-7 con estado (funciona, con problemas, no funciona, sin dato) y fecha del último dato. **Sin puntaje, sin estrellas y sin comparación con otras plazas.** Lo ausente se muestra como «no hay, según lo relevado».

### D-PI-13. Propuestas en capa 2 con varios responsables

Una propuesta sobre un corredor o un espacio verde muestra **cada responsable por componente o por tramo**, todos «a confirmar» hasta verificarlo. Elevarla (D-PL-21) puede requerir **varios pedidos a varios organismos**: cada uno se sigue por separado en la línea de tiempo. La plataforma no elige el organismo.

### D-PI-14. Advertencias propias de la capa 2

- En un corredor con tránsito rápido, la pantalla advierte que la información **no indica que el recorrido sea seguro** (D-PI-5).
- En baños, juegos y puestos de agua se repiten los límites de D-PI-7 (no se afirma potabilidad, no hay fotos del interior de baños, el estado de seguridad de un juego no lo evalúa la plataforma).

### Para la DH (iteración I-2)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PI-11 | Cuatro estados de continuidad por elemento y tramo | Ratificar |
| D-PI-12 | Espacio verde con componentes y estado, sin nota ni comparación | Ratificar |
| D-PI-13 | Varios responsables y varios pedidos, seguidos por separado | Ratificar |
| D-PI-14 | Advertencias de seguridad y límites repetidos en pantalla | Ratificar |

## 4 ter. Iteración I-P: drenaje, calor y riesgo sísmico

Resolución de la DH (18-dic): diseñar ahora las problemáticas 1, 2 y 5 del plan, para que queden generadas y se sumen al paquete de entrega del domingo. D-PI-11 a 14 siguen sin ratificar.

Las tres reutilizan lo ya ratificado: lugar y escalera (D-PI-1 a 4), dos capas, estados y mínimos del ADR-089, derivación de riesgos sin ciclo de propuesta (D-PL-45 y 75). Lo nuevo es **qué se observa** y, sobre todo, **qué no hace la plataforma**.

### Problemática 1. Drenaje, cunetas y anegamiento

#### D-PI-15. Agua acumulada como dimensión observada

- Nueva dimensión del tramo, la esquina y el tramo de corredor: **agua acumulada en la vereda, la esquina o la cuneta**, observada con fecha y momento.
- La persona indica **el origen que ve**, de una lista: lluvia, riego o acequia desbordada, pérdida de agua visible, o **no sé**. La plataforma **no infiere causas** ni habla de napas, pendientes o caudales.
- Se cruza con la dimensión «agua y riego» (D-PL-49) y con «acequia y desagüe» de veredas (D-PL-34): una acequia tapada y agua acumulada en la misma cuadra se muestran juntas en la ficha del lugar, sin afirmar que una cause la otra.
- En capa 2, la cuneta de un corredor se lee por continuidad (D-PI-11): continua, cortada, ausente o sin dato.

#### D-PI-16. Límites del drenaje

- **No se culpa a frentistas** por riego o desbordes. El reporte describe el agua, no a quién la largó (D-PL-35).
- Una **pérdida de agua de la red** se deriva a la empresa del servicio, a confirmar. No es una propuesta.
- **Agua dentro de viviendas, calles intransitables o personas en riesgo** se derivan al canal de emergencias. No entran al ciclo de propuestas.
- Primer lote de fichas (borrador, sin revisión técnica, costo y plazo «sin dato», ejecución «a confirmar»): limpieza o restitución de cuneta, desagüe pluvial en esquina, badén o cruce de acequia, y solado que deja infiltrar el agua (marcada «a revisar» por suelo y riesgo).

### Problemática 2. Calor urbano

#### D-PI-17. El calor se lee como refugio, no como temperatura

- **No se miden ni se publican temperaturas** propias, ni mapas de calor propios. Estudios de isla de calor (por ejemplo, los de la UNSJ sobre el Gran San Juan) solo se citan con fuente y fecha, como contexto.
- Lo que se observa es el **refugio del calor**: si en un lugar hay **sombra, agua y descanso** a la hora de más calor. Se reusan sombra por momento del día (D-PL-43), puesto de agua y asientos (D-PI-7).
- **Red de refugio:** en un corredor o barrio, la pantalla muestra en palabras dónde coinciden sombra, agua y asiento según lo relevado, y los tramos donde no hay ninguno de los tres. Sin ranking y sin afirmar que un lugar «es fresco».

#### D-PI-18. Límites del calor

- La plataforma **no emite alertas de calor ni consejos de salud**. Remite a las fuentes oficiales (servicio meteorológico y autoridad sanitaria), a confirmar.
- Lente de accesibilidad: el calor afecta de forma particular a personas mayores, niñez y quienes trabajan en la calle. Las fichas de calor declaran su efecto para esos grupos (D-PL-60).
- Primer lote de fichas (mismas condiciones): sombra artificial en parada o plaza, puesto de agua en corredor, forestación para sombra (ya en el catálogo), y superficies de menor absorción de calor (marcada «a revisar», con el estudio de la UNSJ como referencia).

### Problemática 5. Riesgo sísmico en el espacio público

Es la problemática con más posibilidad de daño si se diseña mal. Por eso casi todo son límites.

#### D-PI-19. Lo que la plataforma nunca hace

- **No evalúa ni clasifica edificios, estructuras ni suelos.** No dice que algo es seguro o inseguro.
- **No marca «zonas seguras» por su cuenta** ni sugiere a dónde ir durante un sismo.
- **No publica reportes de grietas o daños en edificios.** Un reporte así se deriva al canal oficial y no se muestra, para no generar alarma ni exponer viviendas.
- **No funciona como canal de emergencia** durante o después de un sismo. Ante un evento, la pantalla muestra solo el canal oficial y suspende los agregados públicos de reportes de la zona hasta que la DH decida reabrirlos.

#### D-PI-20. Lo que sí puede hacer, solo con fuente oficial

- Mostrar **puntos de encuentro y recorridos de evacuación publicados por un organismo oficial**, con fuente y fecha, como capa de solo lectura. Los organismos posibles (protección civil provincial o municipal, el instituto nacional de prevención sísmica) quedan **a confirmar**. Sin fuente, la capa no existe.
- Mostrar **material de preparación** solo de fuentes oficiales, citado, sin redacción propia ni de la IA.

#### D-PI-21. Observación vecinal del punto de encuentro

Sobre un punto de encuentro oficial ya publicado, los vecinos pueden observar el **espacio público**, no la estructura: si la señal existe, si el acceso está libre o obstruido, y si tiene luz. Una obstrucción se registra como observación y, si es grave, se deriva. **Nunca se evalúa el punto como seguro.**

#### D-PI-22. Sin fichas de obra sísmica

No hay fichas del catálogo para refuerzo sísmico ni obras de estructura: no son del alcance de la plataforma. Solo se admiten fichas de **espacio público alrededor** de un punto oficial (señalización, despeje del acceso, iluminación), con las condiciones de siempre.

### Para la DH (iteración I-P)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PI-15 | Agua acumulada observada, con origen visible o «no sé»; sin inferir causas | Ratificar |
| D-PI-16 | Sin culpar a frentistas; pérdidas y emergencias derivadas; primer lote de cuatro fichas | Ratificar |
| D-PI-17 | Calor como refugio (sombra, agua, descanso); sin temperaturas ni mapas propios | Ratificar |
| D-PI-18 | Sin alertas ni consejos de salud; lente de accesibilidad; primer lote | Ratificar |
| D-PI-19 | La plataforma no evalúa estructuras, no marca zonas seguras, no publica daños, no es canal de emergencia | Ratificar |
| D-PI-20 | Puntos de encuentro y material solo de fuente oficial | Ratificar y averiguar el organismo |
| D-PI-21 | Observación vecinal del espacio público del punto, nunca de su seguridad | Ratificar |
| D-PI-22 | Sin fichas de obra sísmica; solo espacio público alrededor del punto | Ratificar |

## 4 quater. Iteración I-3: paquete integral, orden de obra, convergencia y PEC

Resolución de la DH (18-dic): D-PI-11 a D-PI-22 ratificadas.

Esta iteración junta las dos capas y todas las verticales en la pieza que da sentido a la planificación integral: **un paquete de mejoramiento sobre un lugar**.

### D-PI-23. Qué es un paquete integral

- Una **propuesta** (D-PL-11) sobre un lugar de la escalera (cuadra, corredor, espacio verde o barrio) que combina fichas del catálogo de **varias verticales y de las dos capas**.
- Mantiene «propuesta, no compromiso», la autoría sin nombres, la evidencia vinculada y los umbrales: respaldo vecinal con 3 vecinos distintos **del lugar**, contados una sola vez aunque hayan reportado en varias dimensiones, y agregados con mínimo de 5.
- Cada componente conserva su ficha, su responsable «a confirmar» y su efecto sobre el acceso (D-PL-60).

### D-PI-24. Orden de obra sugerido, a revisar

El paquete propone un **orden de obra por etapas**, con reglas generales que **valida un revisor técnico**. Hasta entonces, cada regla dice «a revisar»:

| Etapa | Qué va | Por qué va antes |
|---|---|---|
| 1. Agua y lo que va bajo el suelo | Acequia, cuneta, desagüe, redes | Lo que se rompe después arruina lo hecho encima |
| 2. Piso | Cordón, vereda, rampas, cruces | Define dónde van postes, árboles y mobiliario |
| 3. Luz y postes | Luminarias, reubicación de postes y cables | Conviene ubicarlos antes de plantar |
| 4. Verde | Plantación, con fuente de agua confirmada (D-PL-48) | Necesita agua y lugar definido |
| 5. Uso | Asientos, refugios, puestos de agua, juegos, señalización | Se apoyan en todo lo anterior |

Además, el paquete lista los **conflictos a resolver** entre componentes ya conocidos: árbol y luminaria, rampa y acequia, poste y ancho libre. La plataforma los señala y **no los resuelve**: los resuelve el revisor técnico o quien ejecuta.

### D-PI-25. Bloqueos heredados y elevación por partes

- El paquete **hereda los bloqueos** de sus fichas: norma pendiente (D-PL-40) y fuente de agua sin confirmar (D-PL-48). Se puede publicar igual.
- Se puede **elevar por partes**: cada componente o grupo de componentes con su organismo (D-PI-13). Un componente bloqueado no impide elevar los demás.
- El seguimiento (D-PL-21 a 26) es **una línea de tiempo por paquete con una sublínea por pedido**. El lugar pasa a «mejorada» en cada dimensión solo con la verificación en el lugar de lo que la atiende.

### D-PI-26. Lectura de convergencia

- La ficha del lugar dice en palabras cuándo **tres o más dimensiones** tienen problema reportado en el mismo lugar, y sugiere considerar un paquete: «Este lugar tiene problemas reportados en vereda, luz y sombra. Un paquete puede ordenar las obras».
- Es una **sugerencia de forma de trabajo**, no un índice ni una prioridad. No se compara con otros lugares (ADR-036). El número tres es una regla de pantalla, ajustable por la DH.
- La IA puede redactar el borrador del paquete a partir de la convergencia (D-PL-28), siempre rotulado y con revisión humana.

### D-PI-27. Articulación con el PEC de Capital

- Cada ficha del catálogo puede llevar un campo **«programa municipal relacionado»**, con cita al PEC (documento, fecha y página) y la leyenda «contexto, no compromiso del municipio».
- El vínculo lo carga una persona revisora, **no la IA**, y se revisa cuando el plan se actualiza.
- Solo para el nodo Capital mientras no se confirme un plan equivalente en otros departamentos (D-PI-10).

### D-PI-28. Cierre del ADR-090

Con esta iteración, el ADR-090 queda completo en su primera versión: unidad y escalera, dos capas, corredor y espacio verde, cinco problemáticas del tope, paquete integral, convergencia y PEC. Lo que surja después (residuos, bicicleta como sistema, plazas como unidad propia, aprendizajes de la alfa) va a un ADR posterior, no a este.

### Para la DH (iteración I-3)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PI-23 | Paquete integral como propuesta multi-vertical y multi-capa, con respaldo contado por lugar | Ratificar |
| D-PI-24 | Orden de obra en cinco etapas y conflictos señalados, todo «a revisar» | Ratificar |
| D-PI-25 | Bloqueos heredados, elevación por partes, seguimiento con sublíneas | Ratificar |
| D-PI-26 | Convergencia en palabras a partir de tres dimensiones, sin índice | Ratificar o ajustar el número |
| D-PI-27 | «Programa municipal relacionado» citado, cargado por una persona | Ratificar |
| D-PI-28 | El ADR-090 se cierra acá; lo nuevo va a un ADR posterior | Ratificar |

## 5. Dependencias de servidor (a pedir si se ratifica)

- Confirmar la relación de pertenencia entre departamento, distrito, localidad, barrio y paraje en lo ya cargado.
- Entidades línea (corredor interurbano con tramos) y polígono (espacio verde) vinculadas a varias unidades territoriales.
- Componentes de equipamiento con estado observado, comunes a corredores y espacios verdes.
- Agregación por escalón con cobertura, aplicada en servidor con el mínimo de 5 para datos de personas.

No se diseña ninguna ruta acá.

## 6. Fuera de alcance de esta iteración

Pantallas de corredor interurbano y de plaza (iteración I-2), paquete integral con orden de obra (I-3), drenaje, calor y riesgo sísmico (problemáticas 1, 2 y 5 del plan), residuos y movilidad en bicicleta como sistema (pendientes).
