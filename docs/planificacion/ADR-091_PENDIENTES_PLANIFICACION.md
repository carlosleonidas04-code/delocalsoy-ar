# ADR-091 (propuesto) — Residuos, bicicleta como sistema y plazas como unidad

| | |
|---|---|
| Estado | PROPUESTO, iteración 1. D-PN-1 a D-PN-12 ratificadas por la DH el 18-dic |
| Fecha | 18-dic-2026 |
| Autor | Claude (diseño y auditoría). Conformidad técnica R12 pendiente de agent-vibe |
| Número | A confirmar por agent-vibe |
| Base | ADR-088, ADR-089 (78 decisiones ratificadas), ADR-090 (28 decisiones ratificadas, cerrado por D-PI-28) |
| Alcance | Solo diseño. 0 rutas, 0 contratos, 0 migraciones. Implementación después del go/no-go del 31-ene-2027 |

## 1. Resolución de la DH y encuadre

- D-PI-23 a D-PI-28 ratificadas: el ADR-090 queda cerrado y lo nuevo va a este ADR.
- La DH eligió diseñar este ADR **antes** del cierre y del paquete de entrega a agent-vibe. Eso **cambia la prioridad ratificada en P-6** y **excede el tope de cinco problemáticas de P-5**. Queda registrado como decisión de la DH del 18-dic. El cierre y la entrega siguen siendo obligatorios para el domingo 20-dic a las 20:00.
- Todo lo de este ADR reutiliza sin cambios las reglas ratificadas: lugar y escalera territorial, dos capas, estados y mínimos, sin ranking, sin vigilancia, sin datos personales, derivación de riesgos sin ciclo de propuesta, paquete integral y orden de obra, IA como borrador, lente de accesibilidad.

## 2. Residuos y microbasurales

No verifiqué los días de recolección, los puntos de reciclaje ni la normativa municipal de residuos. Todo eso queda «a confirmar» y, si existe, se muestra como dato del municipio con fuente.

### D-PN-1. Dimensiones observadas

| Dimensión | Qué mira |
|---|---|
| Residuos acumulados en espacio público | Bolsas sueltas, montículo o volumen grande, con fecha |
| Contenedores | Si hay, si están llenos, rotos o desbordados |
| Restos de poda y escombro | En vereda o espacio público |
| Limpieza | Si el lugar se ve limpio o sucio, observado con fecha |

Lee en tramo, esquina, cuadra, espacio verde y tramo de corredor. Mismos estados y mínimos de siempre.

### D-PN-2. Nadie es señalado

- **No se identifica a quién arroja residuos**: ni personas, ni viviendas, ni comercios, ni patentes. Las fotos no pueden mostrar personas, patentes ni fachadas identificables.
- **La plataforma no sirve para escrachar.** Un reporte que apunte a alguien se rechaza.
- Los **baldíos privados quedan fuera** (D-PI-6), aunque tengan residuos visibles desde la calle.

### D-PN-3. Riesgos que se derivan

Residuos sanitarios o peligrosos, animales muertos, **quema de residuos** o humo, y residuos que obstruyen un desagüe durante una lluvia se derivan al canal municipal o de emergencias, a confirmar. No entran al ciclo de propuestas. La plataforma **no indica a nadie manipular residuos peligrosos**.

### D-PN-4. Primer lote de fichas

Borrador, sin revisión técnica ni de personas usuarias, costo y plazo «sin dato», ejecución «a confirmar»:

- Contenedores en esquina o espacio verde.
- Punto de reciclaje o punto limpio.
- Retiro de restos de poda y escombro.
- Jornada de limpieza comunitaria: **voluntaria**, solo residuos comunes, con elementos de protección y sin residuos peligrosos; la ficha lo aclara.

## 3. Bicicleta como sistema

El Plan Estratégico de Capital señala que hay ciclovías pero que no forman un sistema integrado (PEC, mayo 2026, lectura parcial). La plataforma no diseña la red: **muestra lo relevado para que se vean los cortes**.

### D-PN-5. La red ciclable como conjunto de tramos

- La **red ciclable** de una localidad es el conjunto de tramos (capa 1 y capa 2) donde se relevó bicisenda o ciclovía, con su continuidad de D-PI-11: continuo, cortado, ausente, sin dato.
- La pantalla muestra en palabras **las conexiones y los cortes** entre tramos, y si la red llega o no a **lugares públicos de referencia** (escuelas, plazas, centros de salud, paradas). Nunca a viviendas ni a comercios particulares.
- Las ciclovías oficiales se incorporan **solo con fuente del municipio**, marcadas «dato del organismo».

### D-PN-6. Sin rutas recomendadas

**No se recomiendan recorridos ni se los califica de seguros** (D-PI-5). No se usan datos de siniestros con personas. Un cruce peligroso se registra como observación.

### D-PN-7. Equipamiento y fichas

Se reusa la lista de D-PI-7 (estacionamiento de bicicletas, puesto de agua, sombra, iluminación). Primer lote de fichas, en las condiciones de siempre:

- Conexión de un corte entre dos tramos de bicisenda.
- Cruce ciclista demarcado.
- Estacionamiento de bicicletas en espacio público.
- Señalización de la red.

## 4. Plazas y parques como unidad propia

El ADR-090 trató el espacio verde como punto o polígono con componentes (D-PI-6 y 12). Esta pieza lo vuelve **unidad propia de análisis**, con interior.

### D-PN-8. Sectores dentro del espacio verde

Un espacio verde se divide en **sectores** reconocibles por la comunidad: juegos, deporte, estar o sombra, circulación, accesos. Cada sector tiene sus componentes de D-PI-7 y su estado. El espacio completo **no tiene estado propio**: muestra sectores relevados y lo que se sabe de cada uno.

### D-PN-9. Accesos y bordes

Los **accesos** (entradas, rampas, cruces que llegan a la plaza) y el **borde** (veredas que la rodean) se leen como tramos de capa 1. Una plaza sin acceso accesible se ve en la lente de accesibilidad aunque su interior esté bien.

### D-PN-10. A quién sirve, sin inventar radios

- La relación entre una plaza y los barrios que sirve se toma de la marca **«uso este espacio»**, agregada por barrio con mínimo de 5, y de lo que la comunidad declare.
- **No se dibujan radios de cobertura** ni distancias estándar sin fuente verificada.

### D-PN-11. Usos y convivencia

- Se registran **usos observados** por tipo (juego, deporte, descanso, encuentro, ferias), sin horarios ni personas.
- **No se reportan personas ni grupos** como problema en una plaza (por ejemplo, personas en situación de calle o jóvenes reunidos). Esos reportes se rechazan. La plataforma no es una herramienta de control del uso del espacio público.

### D-PN-12. Paquete integral en el espacio verde

El paquete integral (D-PI-23 a 25) aplica por sectores, con el mismo orden de obra. Ejemplos de dependencias: sin agua no hay riego ni bebedero, sin acceso accesible los juegos inclusivos no sirven.

## 5. Para la DH (iteración 1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PN-1 | Cuatro dimensiones de residuos observadas | Ratificar |
| D-PN-2 | Nadie es señalado; sin escraches; baldíos privados fuera | Ratificar |
| D-PN-3 | Residuos peligrosos, quema y animales muertos se derivan | Ratificar |
| D-PN-4 | Primer lote de cuatro fichas; limpieza voluntaria y sin peligrosos | Ratificar |
| D-PN-5 | Red ciclable como conjunto de tramos, con cortes y llegada a lugares públicos | Ratificar |
| D-PN-6 | Sin rutas recomendadas ni datos de siniestros con personas | Ratificar |
| D-PN-7 | Equipamiento y primer lote de cuatro fichas ciclistas | Ratificar |
| D-PN-8 | Espacio verde dividido en sectores, sin estado propio | Ratificar |
| D-PN-9 | Accesos y bordes como tramos de capa 1 | Ratificar |
| D-PN-10 | A quién sirve, por uso declarado; sin radios inventados | Ratificar |
| D-PN-11 | Usos observados; no se reportan personas ni grupos | Ratificar |
| D-PN-12 | Paquete integral por sectores | Ratificar |

## 6. Dependencias de servidor (a pedir si se ratifica)

- Categoría de reporte «Residuos» con las cuatro dimensiones y filtro de personas, patentes y fachadas en fotos.
- Agregación de tramos con bicisenda en una red por localidad, con conexiones y cortes.
- Sectores dentro de un espacio verde, con componentes propios.
- Rechazo de reportes sobre personas o grupos en espacios públicos.

No se diseña ninguna ruta acá.

## 7. Averiguaciones de la DH

Días de recolección y puntos de reciclaje del municipio; canal para residuos peligrosos y quema; ciclovías oficiales con fuente; responsable de cada plaza o parque.
