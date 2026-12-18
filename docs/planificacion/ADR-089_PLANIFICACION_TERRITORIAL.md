# ADR-089 (propuesto) — Planificación territorial: del diagnóstico al seguimiento

| | |
|---|---|
| Estado | PROPUESTO. Vertical 1 (paradas): ciclo completo diseñado, seis iteraciones. Vertical 2 (veredas): ciclo diseñado. Vertical 3 (sombra y arbolado): ciclo diseñado. Vertical 4 (iluminación pública): ciclo diseñado. Criterio transversal de accesibilidad: ciclo diseñado. Vertical 5 (energía): ciclo diseñado. Vertical 6 (ruido): ciclo diseñado. Vertical 7 (contaminación visual): ciclo diseñado. Continúa en ADR-090 y ADR-091. Ratificadas por la DH el 18-dic: D-PL-1, 3, 5 a 78 (D-PL-14 fijada en 3; D-PL-25 con plazo de silencio de 30 días). D-PL-4 y D-PL-33 provisionales hasta validar en terreno. Abiertas: D-PL-2, el revisor técnico, quién tiene mandato para elevar, la figura de pedido a organismo y la normativa municipal sobre veredas y la de arbolado público, el canal municipal para árboles en riesgo, el área municipal que gestiona el arbolado y quién gestiona las acequias y quién mantiene el alumbrado público y de dónde saldrían los datos de inventario y consumo del alumbrado, y el canal y la normativa municipales sobre ruido, y la normativa municipal de cartelería y publicidad exterior. |
| Fecha | 18-dic-2026 |
| Autor | Claude (diseño y auditoría). Conformidad técnica R12 pendiente de agent-vibe |
| Número | A confirmar por agent-vibe (el ADR-088 sigue propuesto) |
| Alcance del PR | Solo docs: 0 rutas, 0 contratos, 0 migraciones. Implementación posterior al go/no-go (movido por la DH al 31 de enero de 2027) y a la ronda alfa OP-R3 |
| Método | El ADR crece por decisiones numeradas (D-PL-n), una por iteración, junto con una pantalla de demo. La demo es diseño, no evidencia |

## 1. Idea

Hoy el ciclo de la plataforma termina en «reporte → estado». Este módulo agrega el tramo que falta: **diagnóstico → propuesta → priorización → seguimiento**, para mejorar el espacio público con criterios sustentables, accesibles y justos (urbanismo táctico y humano). Retoma la planificación urbana participativa de la Estrategia 2026 (6.3).

Orden de verticales (decisión del DH, 18-dic): **1.º paradas de colectivo, 2.º veredas, 3.º sombra y arbolado.** Ruido, contaminación visual y eficiencia energética quedan para después, cuando haya fuente y método medible.

Unidad: primero la **parada puntual**; después se agrupa en corredor (iteración posterior).

## 2. Contexto leído

- Los reportes georreferenciados ya existen con categorías (iluminación, rampas, veredas, señalización, espacio público) y estados recibido → en evaluación → en gestión → resuelto.
- ADR-088 (propuesto): unidad territorial recursiva, activación derivada, «N de M» con escala y cobertura.
- Reglas que se aplican sin cambios: R15 (sin dato ≠ cero), ADR-036 (sin ranking; punto público, nunca domicilio), ADR-069 (mínimo 5), ADR-027 (consentimiento sin tildar), Ley 25.326.

No verifiqué: si existe una categoría de reporte «parada de colectivo», ni si hay un listado oficial de paradas utilizable. Hasta confirmarlo, ambas cosas son supuestos.

## 3. Decisión de esta iteración

### D-PL-1. La unidad de diagnóstico es la parada puntual

- Una parada es un **punto público** (nunca un domicilio) con identificador, ubicación, nodo/subnodo y fuente.
- El diagnóstico es una **vista de lectura derivada** de reportes, activos y observaciones asociados a esa parada. No se guarda un puntaje ni un estado de «calidad».
- Se muestran **cinco dimensiones**, cada una en palabras:

| Dimensión | Qué mira |
|---|---|
| Señalización | Cartel o poste de parada visible, recorridos indicados |
| Iluminación | Luz propia o de la calle en el punto de espera |
| Refugio y sombra | Refugio techado, asiento, sombra |
| Accesibilidad | Rampa, vereda de acceso, andén, cruce cercano |
| Seguridad percibida | Solo como reportes; sin índice (ver D-PL-3) |

- Cada dimensión toma uno de cuatro estados: **con problema reportado**, **sin problema reportado**, **mejorada** (hubo intervención verificada) o **sin dato**. «Sin problema reportado» no significa «sin problema»: la pantalla lo dice.
- Cada dimensión muestra su evidencia: cantidad de reportes y de vecinos distintos («N reportes de M vecinos»), fecha del último dato y fuente. Con menos de 5 vecinos distintos en un agregado, se muestra «datos insuficientes» (ADR-069); el reporte individual se sigue viendo como hoy.
- **Sin ranking ni comparación** entre paradas, barrios o nodos. Las cifras llevan escala y cobertura: «relevadas N de M paradas del corredor».
- El estado del diagnóstico de una parada se **deriva**: sin relevar → relevada en parte (alguna dimensión con dato) → relevada (las cinco con dato o declaradas «sin dato» por una persona). No se almacena.

## 4. Decisiones para la DH (iteración 1)

| ID | Decisión | Recomendación | Frena |
|---|---|---|---|
| D-PL-1 | Ratificar la parada puntual como unidad y la vista derivada sin puntaje | Ratificar | Todo el módulo |
| D-PL-2 | Fuente del listado de paradas (relevamiento comunitario, dato abierto de transporte provincial u otra) | Empezar con relevamiento propio en un corredor acotado del nodo piloto, con fuente y fecha por parada; sumar fuente oficial solo si se confirma su existencia y licencia | Alta de paradas |
| D-PL-3 | Seguridad percibida: ¿dimensión propia o solo categoría de reporte? | Solo reporte y agregado con k≥5, sin índice ni color de «riesgo»; evita estigmatizar barrios | Pantalla de diagnóstico |
| D-PL-4 | Cómo se asocia un reporte a una parada | Sugerencia por cercanía (radio de partida 30 m, a validar en terreno) y **confirmación por una persona**; el vínculo guarda quién y cuándo | Cálculo de evidencia |
| D-PL-5 | Categoría de reporte «Parada de colectivo» en el catálogo del nodo | Agregarla, con campos propios (señal, luz, refugio, rampa) | Reportes con datos útiles |

## 4 bis. Resolución de la DH sobre la iteración 1 (18-dic-2026)

| ID | Resolución |
|---|---|
| D-PL-1 | Ratificada: la parada puntual es la unidad de diagnóstico |
| D-PL-2 | Abierta: la DH buscará información de paradas. El diseño no depende de la fuente |
| D-PL-3 | Ratificada como se recomendó: seguridad solo como reporte y agregado con 5 vecinos o más, sin índice |
| D-PL-4 | Aceptada con condición: radio de 30 m y confirmación humana se validan en terreno. Provisional |
| D-PL-5 | Ratificada: se agrega la categoría de reporte «Parada de colectivo» |

Nota: las respuestas «Seguridad sí va» y «si así se confirma» se interpretaron de esa forma. Si no es lo que se quiso decir, corregir.

## 4 ter. Iteración 2: catálogo de intervenciones

### D-PL-6. Una intervención es una ficha del catálogo, y es una opción a evaluar

Nunca una obra comprometida. Campos de la ficha:

| Campo | Qué dice |
|---|---|
| Nombre | En lenguaje de vecino |
| Dimensiones que atiende | Una o más de las cinco de la parada |
| Problema que resuelve | Vinculado a categorías de reporte |
| Escala | Puntual, tramo o corredor |
| Plazo orientativo | Rango; «sin dato» si no hay fuente |
| Costo orientativo | Rango con fuente y fecha; «sin dato» si no hay fuente |
| Quién ejecuta y quién decide | Actor responsable (organismo, empresa, frentista, vecinos) |
| Requisitos | Permisos, autorizaciones, normas aplicables con versión |
| Cómo se verifica que mejoró | Evidencia concreta (foto, medición, reporte cerrado) |
| Limitaciones y riesgos | Qué no resuelve, qué puede salir mal |
| Fuente, fecha y versión | Obligatorias |
| Estado de revisión | Borrador, en revisión, verificada |

### D-PL-7. Quién mantiene el catálogo

Catálogo base común más extensiones por nodo (misma lógica que las categorías de reporte). Cada ficha pasa por borrador, en revisión y verificada. Revisa una persona con conocimiento técnico del tema, a designar por la DH. Cada cambio lleva justificación pública de al menos 10 letras, queda versionado y nada se borra.

### D-PL-8. Costos, plazos y normas

Solo rangos orientativos, con fuente y fecha. Sin fuente, «sin dato». Nunca una cotización ni un precio de licitación. Cada ficha cita la norma de accesibilidad o de obra que aplica y su versión. No verifiqué normativa vigente: toda cita a norma queda pendiente de revisión técnica.

### D-PL-9. Intervención simple frente a paquete

El catálogo tiene intervenciones simples. Un paquete («refugio con luz y señal») lo arma una propuesta (iteración 3), para que cada pieza conserve su costo, su plazo y su responsable.

### D-PL-10. Primer lote de fichas para parada

| Intervención | Dimensión |
|---|---|
| Señalización de parada y recorridos | Señalización |
| Iluminación peatonal en la parada | Iluminación, seguridad percibida |
| Refugio techado | Refugio y sombra |
| Asiento | Refugio y sombra, accesibilidad |
| Andén y rampa accesibles | Accesibilidad |
| Cruce peatonal demarcado cerca de la parada | Accesibilidad |
| Forestación para sombra | Refugio y sombra (se profundiza en la vertical 3) |

Recomendación: la seguridad percibida se atiende con luz, visibilidad y actividad del entorno. El catálogo no incluye medidas de vigilancia ni de control de personas.

### Para la DH (iteración 2)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-6 | Campos de la ficha y principio «opción, no promesa» | Ratificar |
| D-PL-7 | Catálogo base más extensiones por nodo, con revisor técnico designado | Ratificar y designar revisor |
| D-PL-8 | Rangos con fuente o «sin dato»; norma citada con versión | Ratificar |
| D-PL-9 | Catálogo de intervenciones simples; los paquetes viven en la propuesta | Ratificar |
| D-PL-10 | Primer lote de 7 fichas, sin medidas de vigilancia | Ratificar o ajustar la lista |

Dependencias de servidor: entidad catálogo de intervenciones con versiones y vínculo a categorías de reporte. No se diseña ninguna ruta acá.

## 4 quater. Iteración 3: la propuesta

Resolución de la DH (18-dic): D-PL-6 a 10 ratificadas. La designación del revisor técnico (D-PL-7) queda abierta: mientras no haya revisor, todas las fichas del catálogo se muestran como «borrador, sin revisión técnica».

### D-PL-11. Qué es una propuesta

Un documento público sobre una parada que elige una o más intervenciones del catálogo para atender problemas ya diagnosticados. Es **«propuesta, no compromiso»**: nadie queda obligado a ejecutarla, y no es un reclamo ni un pedido formal. Si usa una ficha sin revisión técnica, la propuesta lo dice.

### D-PL-12. Quién puede armarla

Cualquier persona con cuenta completa, y también instituciones y gestores, identificados como tales. La cuenta «visitante» no, mientras no se resuelva su alcance (S3). La autoría se muestra como «una vecina o un vecino» o como la institución. Nunca nombre, correo ni identificador de una persona.

### D-PL-13. Qué lleva una propuesta

| Parte | Regla |
|---|---|
| Lugar | Una parada (o, más adelante, un tramo) |
| Problema | Una o más dimensiones del diagnóstico con problema reportado |
| Evidencia | Reportes ya vinculados y confirmados a esa parada, con «N reportes de M vecinos» |
| Intervención | Una o más fichas del catálogo; un paquete es una propuesta que elige varias |
| Por qué | Texto de hasta 500 letras, con aviso y bloqueo de datos personales |
| Quién decidiría y ejecutaría | Tomado de la ficha, editable con justificación |

Se rechaza todo contenido que apunte a personas o proponga vigilancia o control de personas.

### D-PL-14. Respaldo: dos umbrales distintos

No confundir dos reglas:

- **Privacidad (ADR-069):** un agregado solo se muestra con 5 vecinos o más. No cambia.
- **Respaldo vecinal:** cuántos vecinos distintos hacen falta para que la propuesta diga «con respaldo vecinal». Recomiendo 3 en lugares chicos, porque pediste que validar necesite menos reportes cuando el lugar es chico. Hasta llegar al umbral, la propuesta se publica igual y dice «respaldo en construcción», con el conteo exacto solo si llega a 5; con menos, «pocos vecinos».

### D-PL-15. Estados

Borrador (solo el autor) → comunitaria (publicada) → en revisión → verificada → observada → archivada, el mismo ciclo de los datos. «Verificada» significa que una persona revisora comprobó que la evidencia y la ficha coinciden con lo dicho. **No significa que se vaya a hacer.** Elevarla a un organismo es un acto aparte, hecho por una persona con mandato, que queda registrado con fecha. Propuestas casi iguales sobre la misma parada se sugieren al armar la nueva («¿querés sumarte a esta?»); sumarse se diseña en la iteración 4.

### Para la DH (iteración 3)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-11 | Propuesta = documento público «propuesta, no compromiso» | Ratificar |
| D-PL-12 | Quién puede armarla; sin nombres ni visitante | Ratificar |
| D-PL-13 | Partes obligatorias y rechazo de vigilancia | Ratificar |
| D-PL-14 | Umbral de respaldo vecinal separado del mínimo de 5 de privacidad | Fijar el umbral; propuesta: 3 en lugares chicos |
| D-PL-15 | Ciclo de estados y «verificada ≠ se hará»; elevar es un acto aparte | Ratificar, y designar quién tiene mandato para elevar |

Dependencias de servidor: entidad propuesta con vínculo a parada, intervenciones y reportes; estados con historial; hueco S1/S2 (rol y mandato) para quien revisa y quien eleva. No se diseña ninguna ruta acá.

## 4 quinquies. Iteración 4: priorización

Resolución de la DH (18-dic): D-PL-11 a 15 ratificadas. **D-PL-14 queda fijada en 3**: con 3 vecinos distintos la propuesta dice «con respaldo vecinal». El mínimo de 5 para mostrar un agregado (ADR-069) no cambia, así que con menos de 5 la pantalla dice «pocos vecinos» y no el número. Quién tiene mandato para elevar una propuesta (D-PL-15) queda pendiente.

### D-PL-16. Sumarse a una propuesta

Una persona con cuenta completa puede sumarse una vez a cada propuesta y retirarse cuando quiera. Es una señal de apoyo, **no un voto vinculante**. Quien ya reportó el problema cuenta una sola vez. Puede marcar «uso esta parada» (autodeclarado, sin ubicación ni domicilio). Se puede sumar a varias propuestas del mismo lugar: no son excluyentes.

Antiabuso (a definir con servidor): una adhesión por persona, límite diario y revisión de picos por moderación.

### D-PL-17. Cómo se ordenan las propuestas de un mismo lugar

Sin puntaje total. La pantalla ofrece una **lectura comparativa** por criterios visibles, con orden por fecha. Orden por respaldo solo si la persona lo pide, y siempre con el aviso «el respaldo mide cuánta gente se movilizó, no cuánta necesidad hay».

### D-PL-18. Criterios de la lectura comparativa

| Criterio | De dónde sale |
|---|---|
| Problema atendido | Dimensiones y evidencia del diagnóstico |
| Quiénes usan la parada | Marca «uso esta parada»; cifra solo si hay 5 o más |
| Mejora el acceso para quien hoy queda afuera | De la ficha (movilidad reducida, personas mayores, niñez, trabajo nocturno): sí, parcial, no, sin dato |
| Plazo y costo orientativos | De la ficha, o «sin dato» |
| Quién decide | De la ficha |
| Táctica o permanente | De la ficha |

Recomendación para la DH: dejar escrito que, ante dos propuestas parecidas, la lectura destaca primero la que mejora el acceso de quienes hoy quedan afuera. Es un criterio de justicia que le toca ratificar a la DH, no a la plataforma.

### D-PL-19. Entre lugares no hay ranking

Coherente con ADR-036: no se ordenan paradas, barrios ni nodos por necesidad, respaldo ni puntaje. Las vistas para gestores son filtros neutros (por dimensión con problema reportado, por cobertura) con orden alfabético o por cercanía. Tensión conocida: sin ranking, quien gestiona igual armará su orden afuera de la plataforma. La plataforma ofrece las evidencias por criterio y deja la decisión de «dónde primero» a una persona con mandato.

### D-PL-20. Qué pasa al llegar a 3

Al llegar a 3 vecinos distintos la propuesta muestra «con respaldo vecinal» y se avisa a la persona revisora. No se envía ni se eleva nada automáticamente. Esta señal no reemplaza al presupuesto participativo ni a ninguna votación verificada: si más adelante una propuesta verificada se lleva a votación, es otra decisión (queda abierta).

### Para la DH (iteración 4)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-16 | Sumarse es una señal, no un voto; una por persona, con antiabuso | Ratificar |
| D-PL-17 | Lectura comparativa sin puntaje total; orden por fecha | Ratificar |
| D-PL-18 | Criterios de comparación y el criterio de justicia que destaca el acceso de quienes quedan afuera | Ratificar, ajustando la lista de grupos |
| D-PL-19 | Sin ranking entre lugares; filtros neutros para gestores | Ratificar |
| D-PL-20 | A los 3 vecinos solo cambia la etiqueta y se avisa al revisor | Ratificar |

Dependencias de servidor: adhesiones con una por persona y límites, marca «uso esta parada» sin ubicación, y mínimo de 5 aplicado en servidor. No se diseña ninguna ruta acá.

## 4 sexies. Iteración 5: seguimiento

Resolución de la DH (18-dic): D-PL-16 a 20 ratificadas.

No pude verificar en los documentos del Proyecto cómo están definidos hoy los pedidos a organismos ni los sellos de verificación. Todo lo que sigue sobre ellos es un **supuesto de diseño** y debe contrastarse con el ADR y la especificación vigentes antes de ratificar.

### D-PL-21. Qué se sigue

Se sigue la **propuesta verificada** desde que una persona con mandato la eleva hasta que se comprueba el resultado. El seguimiento es una línea de tiempo pública de hechos con fecha. No es un tablero de cumplimiento ni una calificación del organismo.

### D-PL-22. Los hitos son hechos, no promesas

| Hito | Qué es | Quién lo registra |
|---|---|---|
| Elevada | La propuesta se presentó a un organismo (ver D-PL-23) | Persona con mandato |
| Recibida | El organismo acusó recibo | Persona con mandato, con comprobante |
| Respondida | Hubo respuesta del organismo | Persona con mandato, con comprobante |
| Programada | El organismo informó fecha o plazo | Persona con mandato, con comprobante |
| En obra | Hay trabajo visible en el lugar | Vecinos (evidencia) y persona revisora |
| Ejecutada | El organismo o ejecutor dice que terminó | Persona con mandato, con comprobante |
| Verificada en el lugar | Se comprobó que la mejora existe y funciona | Vecinos y persona revisora (ver D-PL-24) |
| Descartada o postergada | El organismo la rechazó o la difirió | Persona con mandato, con comprobante y motivo si lo hay |

Cada hito lleva fecha real, quién lo registró (rol, nunca nombre) y fuente. Los hitos no se borran: una corrección se registra como hito nuevo con motivo. No hay hito «aprobada» ni «comprometida» que la plataforma pueda poner por su cuenta: solo existe lo que el organismo informó y alguien documentó.

### D-PL-23. Vínculo con pedidos a organismos (supuesto)

- Elevar una propuesta **no es un reclamo formal** ni reemplaza el trámite que el organismo exija. La plataforma ofrece el texto y la evidencia armados y deja constancia de que alguien los presentó, por el canal que corresponda.
- Si ya existe en la plataforma una figura de «pedido a organismo» (supuesto, no verificado), se vincula la propuesta a ese pedido en lugar de crear una segunda. Si no existe, queda fuera de este ADR y se decide aparte.
- La plataforma no envía nada a ningún organismo por su cuenta. Quien eleva decide a qué organismo, por qué canal y cuándo.

### D-PL-24. Qué es «verificada en el lugar»

Distinta de «ejecutada». Se registra cuando al menos 3 personas distintas, con cuenta completa, confirman con evidencia reciente (foto fechada, o reporte cerrado) que la mejora está y funciona, y una persona revisora la acepta. Con menos de 5 personas, la pantalla dice «pocas confirmaciones» sin el número (ADR-069). Si hay confirmaciones en contra, la propuesta pasa a **observada** y se muestra ambas cosas. La dimensión del diagnóstico de la parada pasa a «mejorada» solo con este hito (D-PL-1). «Ejecutada» sin verificación no la cambia.

### D-PL-25. Fechas, retrasos y silencio

- Las fechas son las reales de cada hito. La plataforma no calcula «días de retraso» ni pone semáforo al organismo.
- Se muestra el **tiempo transcurrido desde el último hito** como dato neutro («hace 41 días sin novedades»).
- Después de un plazo de silencio a definir por la DH se avisa a quien elevó y se **sugiere** reiterar el pedido. No se escala nada automáticamente.
- Sin dato es «sin dato»: una propuesta sin hitos no está «rechazada».

### D-PL-26. Sin rankings de organismos

Coherente con ADR-036: no se ordenan organismos ni áreas por rapidez, cumplimiento ni cantidad de obras. Se evitan titulares del tipo «el organismo que más tarda». Si una persona con mandato quiere un informe de seguimiento, lo arma con los hitos y sus fechas, sin puntaje, y lo firma como autora.

### Para la DH (iteración 5)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-21 | Se sigue la propuesta verificada, con línea de tiempo de hechos | Ratificar |
| D-PL-22 | Ocho hitos como hechos documentados; nada «aprobado» por la plataforma | Ratificar |
| D-PL-23 | Elevar no es un reclamo formal; la plataforma no envía nada; vínculo con pedidos solo si ya existe esa figura | Ratificar y confirmar si la figura existe |
| D-PL-24 | «Verificada en el lugar» con 3 confirmaciones y revisión; distinta de «ejecutada» | Ratificar el umbral de 3 |
| D-PL-25 | Fechas reales y tiempo neutro desde el último hito; plazo de silencio | Ratificar y fijar el plazo (propuesta: 30 días) |
| D-PL-26 | Sin rankings de organismos | Ratificar |

Dependencias de servidor: hitos inmutables con rol, fecha y fuente; adjuntos de comprobante; vínculo opcional con la figura de pedido si existe; mínimo de 5 aplicado en servidor; el mandato para elevar sigue pendiente (S1/S2).

## 4 septies. Iteración 6: papel de la IA

Resolución de la DH (18-dic): D-PL-21 a 26 ratificadas. D-PL-25: plazo de silencio fijado en **30 días**. Sobre D-PL-23, la DH cree que **no existe** hoy una figura de «pedido a organismo» (creencia, no verificada contra el código ni el schema). Si se confirma, ese pedido queda **fuera de este ADR** y se decide aparte; mientras tanto, «elevada» y «recibida» se registran solo como hitos con comprobante.

Esta iteración se apoya en los tres niveles ya vigentes (Dato, Interpretación, Sugerencia) y en los tres roles (ciudadano, gestor, auditor). No se verificó contra SPEC-RAG-001; se asume compatible y debe contrastarse.

### D-PL-27. Regla general

La IA **lee, ordena, resume y redacta borradores**. Nunca decide, nunca ordena lugares por necesidad, nunca asigna presupuesto, nunca eleva, nunca registra un hito y nunca verifica. Todo lo que produce es **borrador rotulado** («asistido por IA, sin revisar») hasta que una persona lo acepta, y esa aceptación queda registrada con rol y fecha.

### D-PL-28. Qué hace en cada etapa

| Etapa | Dato (con fuente) | Interpretación | Sugerencia | Revisa |
|---|---|---|---|---|
| Diagnóstico | Reportes y activos de la parada | «Estos reportes parecen referirse al mismo problema» | Vínculo probable reporte–parada (D-PL-4) | Persona que confirma el vínculo |
| Catálogo | Fichas y fuentes cargadas | Resumen de una norma o guía citada | Borrador de ficha para el revisor | Revisor técnico |
| Propuesta | Evidencia vinculada | Texto claro que resume el problema | Borrador del «por qué»; aviso de duplicados y de datos personales | Quien arma la propuesta |
| Priorización | Fichas y adhesiones | Resumen neutro de la lectura comparativa | Ninguna sobre el orden | Quien lee |
| Seguimiento | Hitos con fecha | Resumen de la línea de tiempo y del silencio | Borrador de texto para reiterar un pedido | Persona con mandato |

### D-PL-29. Límites duros

- **No inventa** costos, plazos, normas, fechas ni hitos. Si no hay fuente, escribe «sin dato». Toda cifra o cita que produzca lleva su fuente, o no se muestra.
- **No puntúa ni ordena** paradas, barrios, nodos ni organismos (D-PL-19, D-PL-26). En la priorización no sugiere orden entre propuestas.
- **No evalúa personas** ni infiere nada sobre quien reporta, apoya o se suma.
- **No recibe datos personales.** Se le pasan solo los textos ya filtrados, sin nombre, correo, teléfono ni domicilio. Lo que no pasó el filtro no se le envía.
- **No propone vigilancia ni control de personas.** Si una intervención o un texto apunta a eso, lo señala y no lo redacta.

### D-PL-30. Cómo se ve lo asistido

Todo contenido de IA lleva una marca visible («asistido por IA»), el nivel (Dato, Interpretación o Sugerencia), las fuentes que usó y el estado de revisión. Una persona puede descartarlo, editarlo o aceptarlo. Lo aceptado pasa a ser de la persona que lo aceptó; lo descartado no se guarda como si fuera propio de nadie. Una persona que no quiera usar IA puede hacer todo el ciclo sin ella.

### D-PL-31. Incertidumbre y errores

La IA indica cuando la evidencia es poca («solo 3 reportes») o contradictoria. Una interpretación equivocada se corrige con un registro, no se borra. Las correcciones de las personas revisoras se acumulan como material para revisar el catálogo y las reglas, nunca para ajustar a la IA a ciegas.

### D-PL-32. Cuándo y con qué alcance

Nada de esto se implementa antes del go/no-go (31 de enero de 2027, según la DH) y de la ronda alfa OP-R3. Hasta entonces es especificación. Primer alcance, cuando llegue el momento: solo etapas de diagnóstico y propuesta (vínculo probable y borrador del «por qué»), con revisión humana obligatoria, en un corredor acotado del nodo piloto. Costo y proveedor quedan sin decidir.

### Para la DH (iteración 6)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-27 | La IA lee, ordena, resume y redacta borradores; nunca decide, ordena lugares, eleva ni verifica | Ratificar |
| D-PL-28 | Papel por etapa según la tabla | Ratificar |
| D-PL-29 | Límites duros: sin inventar cifras, sin puntuar, sin datos personales, sin vigilancia | Ratificar |
| D-PL-30 | Marca visible, nivel, fuentes y revisión; uso opcional | Ratificar |
| D-PL-31 | Incertidumbre explícita y correcciones registradas | Ratificar |
| D-PL-32 | Sin implementar antes del go/no-go y la alfa; primer alcance acotado | Ratificar |

Dependencias de servidor: registro de qué produjo la IA, con qué fuentes y quién lo aceptó; filtro de datos personales previo a cualquier envío; marca de revisión. No se diseña ninguna ruta acá.

## 4 octies. Vertical 2: veredas (iteración V1)

Resolución de la DH (18-dic): D-PL-27 a 32 ratificadas. Con eso queda completo el ciclo de la vertical 1 (paradas).

Para veredas se **reutiliza** el ciclo ya ratificado (catálogo, propuesta, priorización, seguimiento, papel de la IA, umbral de 3 y mínimo de 5, sin ranking, sin vigilancia). Lo único nuevo es la **unidad** y sus **dimensiones**. Por eso esta iteración trae pocas decisiones.

Pendientes de la vertical 1 que siguen abiertos y no se tocan acá: agrupar paradas en corredor, y el cierre del ADR con el mapa completo.

### D-PL-33. La unidad es el tramo de vereda

- Un **tramo de vereda** es un lado de una cuadra, entre dos esquinas. Es un segmento del espacio público, no un lote, no una casa y no una persona.
- Se identifica por la calle, las dos calles que lo limitan y el lado (norte, sur, este u oeste). **Nunca por número de casa ni por nombre de frentista.**
- El diagnóstico es, como en la parada, una vista de lectura derivada, sin puntaje y sin ranking, con «N de M tramos relevados» y «sin dato» donde corresponda.
- Un reporte se asocia al tramo más cercano con **confirmación de una persona**, igual que D-PL-4. En las esquinas un reporte puede caer entre dos o más tramos: la persona elige. Provisional hasta validar en terreno.

### D-PL-34. Las cinco dimensiones del tramo

| Dimensión | Qué mira |
|---|---|
| Estado del solado | Roturas, desniveles, baldosas flojas, raíces levantando el piso |
| Continuidad y ancho libre | Obstáculos (postes, puestos, vehículos, cartelería) que cortan o angostan el paso |
| Esquinas y rampas | Rampa o vado en la esquina, cruce que se conecta con el tramo |
| Iluminación peatonal | Luz sobre la vereda, no solo sobre la calzada |
| Acequia y desagüe | Acequia abierta, puentes de acceso, charcos y escurrimiento sobre la vereda |

«Acequia y desagüe» es una **hipótesis local** a validar con el nodo: no verifiqué qué tan común es en cada barrio. Si en un nodo no aplica, queda en «sin dato» o se retira de ese nodo. Sombra y arbolado se tratan en la vertical 3 y **no entran acá**.

Cada dimensión usa los mismos estados que la parada (con problema reportado, sin problema reportado, mejorada, sin dato) y la misma frase: «sin problema reportado» no significa «sin problema». Al principio las dimensiones registran **observaciones**, no mediciones. Un ancho libre medido es opcional y debe decir cómo se midió. **No se inventan umbrales**: las medidas mínimas de accesibilidad quedan pendientes de revisión técnica con la norma vigente.

### D-PL-35. Quién es responsable de una vereda

En muchos municipios el mantenimiento de la vereda recae en el frentista y no en el municipio. **No verifiqué qué rige en San Juan ni en cada municipio.** Hasta confirmarlo:

- Las fichas del catálogo de veredas dicen «quién ejecuta: a confirmar».
- La plataforma **no señala, no notifica ni intima** a ningún frentista, y no muestra propietario ni ocupante de un lote.
- Un reporte, propuesta o texto que apunte a una vivienda o a una persona se rechaza (mismo filtro de datos personales).
- La propuesta puede decir quién decidiría, siempre como «a confirmar», y tiene que citar la ordenanza o norma cuando se la verifique.

### D-PL-36. Cobertura y escala

Como hay muchísimos más tramos que paradas, el relevamiento se organiza por **recorrido** (un corredor o un grupo de cuadras del nodo piloto), nunca por todo un barrio de una vez. Cada vista dice «relevados N de M tramos del recorrido» y la fecha del último relevamiento. La falta de datos en una zona no se interpreta como que esté bien.

### D-PL-37. Primer lote de fichas del catálogo para veredas

Todas en borrador y sin revisión técnica, con costo y plazo «sin dato».

| Intervención | Dimensión |
|---|---|
| Reparación de solado | Estado del solado |
| Nivelación de desniveles y raíces | Estado del solado |
| Liberación de ancho libre (reubicar postes, puestos, cartelería) | Continuidad |
| Rampa o vado accesible en esquina | Esquinas y rampas |
| Iluminación peatonal sobre la vereda | Iluminación |
| Puente de acceso seguro sobre acequia | Acequia y desagüe |
| Desagüe o solución pluvial en la vereda | Acequia y desagüe |

### Para la DH (iteración V1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-33 | Unidad = tramo de vereda; sin números de casa ni frentistas; confirmación humana | Ratificar |
| D-PL-34 | Cinco dimensiones; «acequia y desagüe» como hipótesis local; observaciones antes que mediciones | Ratificar y validar la quinta con el nodo |
| D-PL-35 | Responsabilidad «a confirmar»; la plataforma no señala ni intima a frentistas | Ratificar y verificar la norma local |
| D-PL-36 | Relevamiento por recorrido, con cobertura visible | Ratificar |
| D-PL-37 | Primer lote de 7 fichas en borrador | Ratificar o ajustar la lista |

Dependencias de servidor: entidad tramo de vereda (geometría de línea con calle, límites y lado), vínculo reporte–tramo con persona y fecha, categoría de reporte «Vereda» con campos por dimensión, y el filtro de datos personales ya pedido. No se diseña ninguna ruta acá.

## 4 nonies. Vertical 2: veredas (iteración V2)

Resolución de la DH (18-dic): D-PL-33 a 37 ratificadas. La quinta dimensión («acequia y desagüe») se mantiene; igual conviene validarla con el nodo durante el relevamiento en terreno. La averiguación de la **normativa municipal sobre veredas** (quién mantiene, qué exige y qué mide la accesibilidad) queda **pendiente** para la DH. Hasta tenerla, nada de lo siguiente cita una medida ni una responsabilidad como si estuvieran verificadas.

Esta iteración baja el ciclo a un caso concreto, la **rampa o vado en esquina**, y define cómo se arma una propuesta sobre un tramo.

### D-PL-38. Ficha de ejemplo: rampa o vado accesible en esquina

Mismos campos que D-PL-6. Estado: **borrador, sin revisión técnica**.

| Campo | Contenido |
|---|---|
| Nombre | Rampa o vado accesible en esquina |
| Dimensiones que atiende | Esquinas y rampas; también continuidad |
| Problema que resuelve | Esquina sin rampa, rampa rota o con desnivel, rampa que no conecta con el cruce |
| Escala | Puntual (una esquina, que toca hasta cuatro tramos) |
| Plazo y costo | Sin dato |
| Quién ejecuta y quién decide | A confirmar |
| Requisitos | Norma de accesibilidad vigente y permisos de obra en vía pública: pendiente de revisión técnica |
| Cómo se verifica | Foto fechada de la rampa conectada con la vereda y con el cruce, más confirmación de personas que usan esa esquina |
| Limitaciones y riesgos | No resuelve un cruce sin señalizar ni una calzada en mal estado. Una rampa mal conectada puede ser peor que ninguna. Puede interferir con la acequia o el desagüe de la esquina: revisar |
| Fuente, fecha y versión | Sin fuente (versión 0.1) |

### D-PL-39. Una propuesta puede abarcar varios tramos

Una propuesta sobre veredas se arma sobre **uno o más tramos contiguos del mismo recorrido**, porque una esquina toca varios y un solado roto muchas veces cruza la esquina. Para que siga siendo evaluable, recomiendo empezar con **una cuadra y sus dos esquinas**; el tope exacto lo fija la DH tras el primer relevamiento. La evidencia se cuenta por tramo y se suma sin repetir vecinos. Valen sin cambios el umbral de 3 para «con respaldo vecinal» (D-PL-14) y el mínimo de 5 para mostrar un agregado.

### D-PL-40. Norma pendiente: se publica, pero no se eleva

Una propuesta que use una ficha con norma sin verificar:

- **Puede publicarse** como comunitaria, con el aviso «ficha en borrador, norma pendiente de revisión técnica».
- **No puede elevarse** (D-PL-21) hasta que el revisor técnico confirme la norma o la persona con mandato asuma por escrito que eleva sin esa confirmación, y eso queda registrado en la línea de tiempo.

Esto evita que una propuesta bien armada llegue a un organismo diciendo algo técnicamente incorrecto. Es una restricción nueva y no estaba en las iteraciones de paradas.

### D-PL-41. Grupos de justicia y «paso por este tramo»

- La lista de grupos para el criterio de justicia (D-PL-18) se amplía para veredas con **personas ciegas o con baja visión**, afectadas por el solado y por los obstáculos, y con **personas que empujan un cochecito o una silla de ruedas**. La lista completa la ratifica la DH.
- Se agrega la marca autodeclarada **«paso por este tramo»**, análoga a «uso esta parada». Se guarda sin ubicación, sin recorridos y sin horarios.

### Para la DH (iteración V2)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-38 | Ficha «rampa o vado en esquina» como modelo, en borrador | Ratificar |
| D-PL-39 | Propuesta sobre uno o más tramos contiguos; empezar con una cuadra y sus dos esquinas | Ratificar y fijar el tope tras el primer relevamiento |
| D-PL-40 | Norma pendiente: se publica, no se eleva hasta confirmar o asumir por escrito | Ratificar |
| D-PL-41 | Grupos de justicia ampliados y marca «paso por este tramo» | Ratificar, ajustando la lista |

Dependencias de servidor: vínculo propuesta–varios tramos sin repetir personas, estado de verificación de norma por ficha, y bloqueo de elevación mientras la norma esté pendiente (S1/S2 para quien puede asumirla). No se diseña ninguna ruta acá.

## 4 decies. Vertical 3: sombra y arbolado (iteración S1)

Resolución de la DH (18-dic): D-PL-38 a 41 ratificadas. El tope de tramos por propuesta se fija después del primer relevamiento.

Como en veredas, se **reutiliza** el ciclo ratificado (catálogo, propuesta, priorización, seguimiento, IA, umbrales, sin ranking, sin vigilancia). Lo nuevo es qué se mira, y dos rasgos propios del arbolado: es un ser vivo que tarda en dar sombra y su manejo es técnico. Por eso esta iteración trae más límites que funciones.

No verifiqué ninguna norma ni listado oficial de arbolado público. Todo lo que sigue sobre especies, riego y permisos es un supuesto de diseño.

### D-PL-42. Dónde se mira y qué es un árbol en la plataforma

- La sombra se diagnostica donde la gente **espera o camina**: la **parada** y el **tramo de vereda** ya definidos (D-PL-1 y D-PL-33). No se crea una unidad nueva. La dimensión «refugio y sombra» de la parada y la «sombra efectiva» del tramo usan la misma definición.
- El árbol es un **activo público puntual** (en vereda o en espacio público) dentro del tramo o la parada. **Los árboles de terrenos privados quedan fuera** y no se mapean.
- Un árbol se ubica como punto público junto a la calle, sin número de casa ni nombre de frentista (D-PL-35 sigue vigente). Si el árbol es de una vivienda, no se carga.

### D-PL-43. Las cinco dimensiones

| Dimensión | Qué mira |
|---|---|
| Sombra efectiva | Si hay sombra en las horas de más calor, observada por vecinos en momentos del día (mañana, mediodía, tarde) |
| Arbolado existente | Presencia y estado visible: vivo, seco, con ramas caídas, sin cuidados |
| Lugares para plantar | Espacios para el árbol vacíos en la vereda (en el lenguaje técnico, alcorques) y otros lugares disponibles |
| Agua y riego | Si el arbolado recibe agua, por acequia, manguera u otra vía |
| Conflictos | Raíces que levantan el solado, copas que tapan luminarias, cables, ramas que obstruyen el paso |

«Agua y riego» incluye una **hipótesis local**: que en la ciudad buena parte del riego del arbolado depende de la red de acequias. No la verifiqué y debe validarse con el nodo, igual que «acequia y desagüe» en veredas. Los estados son los mismos de siempre (con problema reportado, sin problema reportado, mejorada, sin dato), con el mismo mínimo de 5 y sin puntaje ni ranking.

### D-PL-44. La sombra se observa, no se calcula

Mientras no haya una fuente y un método verificables, **no se calcula sombra con modelos ni se publican mediciones** de temperatura, cobertura o confort térmico. La dimensión «sombra efectiva» se alimenta con observaciones, y cada observación dice en qué momento del día se hizo. Se deja anotado como camino futuro, que requeriría fuente, método y revisor técnico, y no se promete.

### D-PL-45. Primer alcance: plantar, regar, proteger y liberar; sin poda ni extracción ni especies

- Las propuestas del primer alcance son **plantar, regar, proteger y liberar** (por ejemplo, despejar una luminaria tapada). Las propuestas de **poda o extracción** quedan **fuera**: son irreversibles y de seguridad, y deben resolverse por una vía técnica y municipal, no por apoyo vecinal.
- El catálogo **no recomienda especies**. Cada ficha de plantación dice «especie a definir por un técnico o según el listado oficial». La IA tampoco sugiere especies si no hay una fuente citada y revisada.
- Un reporte de árbol en riesgo (caída inminente, ramas sobre cables) **no entra al ciclo de propuestas**: se muestra una indicación clara de que debe comunicarse por el canal de emergencias o de servicios municipales, y la plataforma no promete respuesta. No verifiqué qué canal corresponde.
- Poda, extracción y plantación en vía pública suelen requerir autorización municipal: queda «a confirmar» como la normativa de veredas.

### D-PL-46. Un árbol se verifica a lo largo del tiempo

La verificación en el lugar (D-PL-24) de un árbol plantado es **repetida**, no un solo hito: se comprueba que fue plantado, que **prendió** y que **sigue vivo** a intervalos que fija el revisor técnico (sin dato por ahora). La dimensión «arbolado existente» pasa a «mejorada» solo cuando figura que sigue vivo, no al plantar. Si un hito de verificación posterior falla (el árbol se secó), la propuesta pasa a **observada** (D-PL-15) y se muestra el historial, sin culpar a nadie.

### Para la DH (iteración S1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-42 | La sombra se mira en parada y tramo; el árbol es un activo público puntual; privados fuera | Ratificar |
| D-PL-43 | Cinco dimensiones; «agua y riego» con hipótesis local a validar | Ratificar |
| D-PL-44 | Sombra observada, no calculada, hasta tener fuente y método | Ratificar |
| D-PL-45 | Primer alcance sin poda, extracción ni especies; el riesgo se deriva a emergencias | Ratificar y averiguar el canal que corresponde |
| D-PL-46 | Verificación repetida del árbol: plantado, prendió, sigue vivo | Ratificar |

Dependencias de servidor: activo árbol público con punto, estado y fecha; verificaciones repetidas vinculadas a una propuesta; indicación de riesgo sin ciclo de propuesta; el mismo filtro de datos personales. No se diseña ninguna ruta acá.

## 4 undecies. Vertical 3: sombra y arbolado (iteración S2)

Resolución de la DH (18-dic): D-PL-42 a 46 ratificadas. La DH averiguará el canal municipal para árboles en riesgo y la normativa correspondiente.

**Información aportada por la DH (conocimiento local, no verificado por mí contra ninguna fuente):**

- El arbolado depende de las acequias. En algunos lugares las acequias **se taparon**, y la acequia **principal sigue funcionando**.
- **La plantación de arbolado la gestiona la Municipalidad.**

Con esto, la hipótesis local de D-PL-43 («agua y riego») deja de ser solo una suposición mía. Sigue sin estar verificada con una fuente, y las decisiones que dependen de ella se marcan «a confirmar» hasta tenerla. El texto ratificado de D-PL-43 y D-PL-45 no se reescribe: esta iteración lo precisa.

### D-PL-47. Ficha modelo: plantación de un árbol en la vereda

Mismos campos que D-PL-6. Estado: **borrador, sin revisión técnica**.

| Campo | Contenido |
|---|---|
| Nombre | Plantación de un árbol en la vereda |
| Dimensiones que atiende | Lugares para plantar, sombra efectiva |
| Problema que resuelve | Espacio para el árbol vacío, o árbol muerto sin reposición, en un lugar sin sombra |
| Escala | Puntual (un espacio para el árbol) o varios de un tramo |
| Plazo y costo | Sin dato |
| Quién ejecuta | La Municipalidad (informado por la DH; norma a confirmar) |
| Quién decide | A confirmar, y qué área municipal lo hace |
| Requisitos | Criterios técnicos y autorización de arbolado público: pendiente de revisión técnica |
| Especie | A definir por un técnico o según un listado oficial; el catálogo no recomienda |
| Fuente de agua | Obligatoria: debe indicarse (ver D-PL-48) |
| Cómo se verifica | Plantado, prendió y sigue vivo, a intervalos que fija el revisor técnico (D-PL-46) |
| Limitaciones y riesgos | Un árbol nuevo no da sombra de inmediato. Sin agua, muere. Hay que revisar cables, luminarias y el solado antes de ubicarlo |
| Fuente, fecha y versión | Sin fuente (versión 0.1) |

### D-PL-48. Sin fuente de agua no se eleva

Toda propuesta de plantación debe **indicar la fuente de agua prevista** para ese espacio para el árbol.

- Opciones: acequia activa, otra vía de riego, acequia tapada o sin riego visible, o «no sé».
- Con «no sé», «acequia tapada» o «sin riego visible» la propuesta **puede publicarse** con el aviso «fuente de agua sin confirmar», pero **no puede elevarse** hasta que alguien con conocimiento técnico confirme cómo se regaría el árbol. Es el mismo mecanismo que D-PL-40 (norma pendiente): una propuesta bien intencionada no debe llegar a la Municipalidad pidiendo plantar un árbol que se va a secar.

### D-PL-49. La dimensión «agua y riego» registra el estado del riego

Se precisa D-PL-43. Además de reportes de problema, la dimensión toma un **estado de riego observado** por vecinos: acequia activa, acequia tapada, riego por otra vía, sin riego visible, sin dato. Esto es observación, no hidrología, y no se publica nada sobre caudales ni turnos de riego.

- **Reabrir o restituir una acequia tapada queda fuera del primer alcance.** Es una decisión de infraestructura urbana y de agua con otros responsables. Si surge, se trata como una propuesta aparte, con revisor técnico.
- Quién gestiona las acequias (las tapadas y la principal) queda **a confirmar**: la plataforma no lo asume.

### D-PL-50. Ejecución municipal y ninguna acción por cuenta propia

- Como la plantación en la vía pública la gestiona la Municipalidad, una propuesta de plantación es en la práctica un **pedido a ese organismo**. La plataforma sigue sin enviar nada por su cuenta (D-PL-23).
- El catálogo **no ofrece acciones de plantación por cuenta propia** de los vecinos en la vía pública mientras no se confirme la norma. Regar o proteger un árbol existente tampoco se presenta como acción vecinal hasta confirmar quién puede hacerlo.
- Qué área municipal tiene a cargo el arbolado queda a confirmar, y es dato para decidir el mandato para elevar.

### Para la DH (iteración S2)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-47 | Ficha modelo «plantación de un árbol en la vereda», en borrador | Ratificar |
| D-PL-48 | Sin fuente de agua confirmada: se publica, no se eleva | Ratificar |
| D-PL-49 | Estado de riego observado; reabrir acequias queda fuera; gestión de acequias a confirmar | Ratificar |
| D-PL-50 | Plantación municipal; sin acciones por cuenta propia hasta confirmar la norma | Ratificar |

Dependencias de servidor: campo de fuente de agua por propuesta de plantación con bloqueo de elevación, estado de riego por espacio para el árbol o tramo, y estado de verificación de norma por ficha (ya pedido). No se diseña ninguna ruta acá.

## 4 duodecies. Vertical 3: sombra y arbolado (iteración S3)

Resolución de la DH (18-dic): D-PL-47 a 50 ratificadas. La DH averiguará qué área de la Municipalidad tiene a cargo el arbolado. En las fichas y pantallas, «alcorque» se reemplaza por «espacio para el árbol en la vereda»; el término técnico aparece una sola vez, entre paréntesis, en D-PL-43.

**La pregunta de la DH: ¿hay una ficha sobre el estado de los árboles, o ya está incluida?** Está **incluida a medias**. La dimensión «arbolado existente» (D-PL-43) registra el estado visible, pero **por tramo o parada**, no por árbol. D-PL-42 define al árbol como activo público puntual y D-PL-46 verifica un árbol plantado a lo largo del tiempo, pero **faltaba el registro de cada árbol**. Esta iteración lo define.

### D-PL-51. Ficha del árbol público

Es un **registro de activo** (lo que hay en el territorio), distinto de la ficha de intervención del catálogo (lo que podría hacerse).

| Campo | Contenido |
|---|---|
| Ubicación | Punto público junto a la calle, con el tramo o la parada asociados. Sin número de casa |
| Estado visible | Vivo con buen aspecto, vivo con problemas visibles, seco o muerto, o sin dato. Es observación vecinal, **no diagnóstico técnico** |
| Problemas visibles | Ramas secas o caídas, sin cuidados, tronco dañado, cada una con su fecha |
| Riego observado | Los estados de D-PL-49 |
| Conflictos observados | Raíces que levantan el solado, cables, luminarias tapadas, obstáculo al paso |
| Especie | Sin dato, salvo que haya una fuente verificada. Ni los vecinos ni la IA la deducen |
| Historial | Observaciones con fecha y, si fue plantado por una propuesta, sus verificaciones: plantado, prendió, sigue vivo (D-PL-46) |
| Fotos | Opcionales y fechadas, sin personas, patentes ni fachadas identificables de viviendas |
| Fuente y fecha | Quién observó (rol, nunca nombre) y cuándo |

La ficha **no incluye** edad, salud técnica, riesgo de caída ni valor ecológico: nada de eso se estima desde la plataforma.

### D-PL-52. Lo que la ficha no hace

- **No diagnostica ni estima riesgo.** Si alguien marca que el árbol corre riesgo (caída inminente, ramas sobre cables), se muestra la derivación a emergencias de D-PL-45 y el caso **no entra al ciclo de propuestas**.
- **Un árbol «seco» no habilita un pedido de extracción**: poda y extracción siguen fuera del primer alcance (D-PL-45).
- **No hay «N de M árboles».** No existe un inventario del que salga el total, así que la pantalla dice «N árboles cargados en este recorrido» con el aviso «no es el total». Un tramo sin árboles cargados es «sin dato», no «sin árboles» (R15).
- Un cambio de estado necesita una **observación nueva con fecha**; la anterior no se borra.

### D-PL-53. Cómo se crea y se alimenta

- Se crea por una **observación vecinal** (cuenta completa) o automáticamente cuando una propuesta de plantación llega al hito «plantado».
- Dos personas pueden cargar el mismo árbol: se sugiere por cercanía que son el mismo y una **persona confirma** (como D-PL-4). Una persona revisora puede fusionar duplicados y la fusión queda registrada.
- Un árbol de terreno privado se rechaza (D-PL-42).
- La IA puede sugerir duplicados y resumir el historial. **No identifica especies ni estima salud** (D-PL-27, 29 y 45).

### Para la DH (iteración S3)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-51 | Ficha del árbol público como registro de activo, con estado visible no técnico | Ratificar |
| D-PL-52 | Sin diagnóstico ni riesgo; sin pedidos de extracción; sin totales inventados | Ratificar |
| D-PL-53 | Alta por observación o por hito «plantado»; fusión de duplicados con confirmación humana | Ratificar |

Dependencias de servidor: entidad árbol público con estado, observaciones fechadas y fotos con filtro; fusión de duplicados con registro; vínculo con las verificaciones de una propuesta. No se diseña ninguna ruta acá.

## 4 terdecies. Vertical 4: iluminación pública (iteración I1)

Resolución de la DH (18-dic): se pide seguir con las demás problemáticas con el mismo proceso. **D-PL-51 a 53 no fueron ratificadas** y siguen sin ratificar.

**Orden propuesto para las problemáticas restantes (a confirmar por la DH):** 1.º iluminación pública (esta), 2.º accesibilidad como **criterio transversal** y no como vertical (ya aparece en cada ficha y dimensión), 3.º uso eficiente de la energía, que depende de la iluminación, 4.º ruido y 5.º contaminación visual. Ruido y contaminación visual van al final porque necesitan método de observación y porque enfrentan a vecinos con comercios y vecinos entre sí, y el diseño debe cuidar eso. Sin un tope, el ADR sigue creciendo: se recomendaba cerrarlo antes del go/no-go y tratar lo que falte como lista de problemáticas pendientes. Actualización del 18-dic: la DH movió el go/no-go al 31 de enero de 2027 y confirmó este orden; el tope pasa a ser esa fecha.

No verifiqué quién mantiene el alumbrado público en cada municipio, ni qué categorías de reporte de iluminación existen hoy en el código. Las dos cosas son supuestos.

### D-PL-54. Unidad y alcance

- La iluminación se lee en el **tramo de vereda** y la **parada** ya definidos (D-PL-33 y D-PL-1). No hay unidad nueva.
- La **luminaria** es un activo público puntual dentro de un tramo o una parada, con ficha propia (D-PL-56).
- **Plazas, parques y pasos peatonales abiertos quedan fuera del primer alcance**: todavía no tienen una unidad definida.

### D-PL-55. Dimensiones observadas, sin mediciones ni promesas de seguridad

| Dimensión | Qué mira |
|---|---|
| Funcionamiento | Luminarias apagadas, intermitentes o rotas |
| Cobertura | Zonas oscuras entre luminarias, o una luz que alumbra la calzada pero no la vereda |
| Obstrucciones | Copas de árboles, cartelería o cables que tapan la luz |
| Cruces y esquinas | Esquinas y cruces con luz suficiente para ver a quien cruza |

- Cada observación dice **si se hizo de noche** y cuándo. Una observación diurna sobre una luminaria no sirve para decir que funciona.
- **No se miden niveles de luz.** La plataforma no publica valores ni umbrales hasta que haya instrumento, método y norma verificados por un técnico.
- **La plataforma no afirma que más luz reduzca la inseguridad ni el delito.** Registra si hay luz o no. La «seguridad percibida» sigue como D-PL-3: solo reportes y agregado de 5 o más, sin índice.

### D-PL-56. Ficha de la luminaria (activo)

| Campo | Contenido |
|---|---|
| Ubicación | Punto público junto a la calle, con el tramo o la parada asociados. Sin número de casa |
| Identificador | El que figure visible en el poste, si lo hay. Es dato del activo, no de una persona |
| Estado observado | Funciona, no funciona, intermitente o sin dato, con fecha y si fue de noche |
| Tipo | Sin dato, salvo fuente verificada |
| Obstrucción | Si algo tapa la luz, según D-PL-55 |
| Historial | Observaciones fechadas; una reparación se registra como observación nueva, no borra la anterior |
| Fuente y fecha | Rol de quien observó, nunca nombre |

- Sigue la regla de D-PL-52: **no hay «N de M luminarias»** porque no hay inventario. Dice «N luminarias cargadas en este recorrido, no es el total».
- **La plataforma no pide ni sugiere salir de noche a verificar.** Una confirmación nocturna la hace quien ya está ahí y puede hacerlo con seguridad. Nunca se premia ni se presiona para hacerlo.
- La confirmación de «reparada» sigue D-PL-24 (3 confirmaciones distintas y una persona revisora), con la condición de que sean observaciones nocturnas.

### D-PL-57. Dos caminos: mantenimiento y mejora

- **Mantenimiento:** una luminaria que existía y no funciona. Sigue el **flujo de reportes que ya existe**, no una propuesta. Se registra, se vincula a la ficha y se sigue su estado.
- **Mejora:** donde no hay luminaria o la que hay no alcanza (zona oscura, cruce sin luz, luz que no llega a la vereda). Es una **propuesta** con el ciclo ya ratificado (catálogo, propuesta, priorización, seguimiento).
- Quién mantiene el alumbrado (el municipio, una empresa u otro organismo) queda **a confirmar** y se trata como la normativa de veredas.

### D-PL-58. Aclaración a D-PL-45 y primer lote de fichas

**Corrección a una decisión ratificada.** D-PL-45 incluye en el primer alcance «liberar», con el ejemplo de despejar una luminaria tapada. En la práctica, despejar una luminaria tapada por un árbol suele requerir **poda**, que D-PL-45 deja afuera. Hay una contradicción mía que conviene corregir. Se propone esta redacción:

- «Liberar» se refiere solo a **obstrucciones que no son árboles** (cartelería, objetos, cables según quién corresponda).
- Una luz tapada por un árbol se registra como **conflicto** en la ficha del árbol y de la luminaria, y se deriva a la vía técnica municipal. **No genera una propuesta de poda.**

**Primer lote de fichas de intervención** (todas en borrador, sin revisión técnica, costo y plazo «sin dato», quién ejecuta «a confirmar»):

| Intervención | Dimensión |
|---|---|
| Luminaria adicional en zona oscura | Cobertura |
| Luz orientada a la vereda | Cobertura |
| Iluminación en esquina o cruce | Cruces y esquinas |
| Reubicación de cartelería o cables que tapan la luz | Obstrucciones |

### Para la DH (iteración I1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-54 | Luz en tramo y parada; luminaria como activo; plazas y parques afuera | Ratificar |
| D-PL-55 | Cuatro dimensiones observadas, de noche, sin mediciones ni promesas de seguridad | Ratificar |
| D-PL-56 | Ficha de luminaria; sin total inventado; nunca se pide salir de noche | Ratificar |
| D-PL-57 | Mantenimiento por el flujo de reportes; mejora por propuesta | Ratificar |
| D-PL-58 | Aclarar «liberar» en D-PL-45 y primer lote de 4 fichas | Ratificar |

Dependencias de servidor: activo luminaria con estado y marca de observación nocturna, vínculo con la ficha del árbol para conflictos de obstrucción, y confirmar si la categoría de reporte de iluminación existente sirve de base. No se diseña ninguna ruta acá.

## 4 quaterdecies. Accesibilidad como criterio transversal (iteración A1)

Resolución de la DH (18-dic):

- **D-PL-51 a 58 ratificadas**, incluida la aclaración de D-PL-45 sobre «liberar».
- **El go/no-go pasa al 31 de enero de 2027**, para tener todo calibrado. La DH da libertad para seguir generando ADR que nutran la plataforma y se lance en un estado de diseño avanzado. Se interpreta como más plazo para diseñar, no como alcance sin tope: se mantiene el método (una iteración por vez, decisiones numeradas, ratificación de la DH) y el tope es esa fecha.
- **Orden confirmado:** accesibilidad (esta), energía, ruido y contaminación visual.
- Quién mantiene el alumbrado público entra en las averiguaciones de la DH.

Accesibilidad **no es una vertical**: no tiene unidad propia. Es una **lente que se aplica a todo lo ya diseñado**, y esta iteración la vuelve explícita. También cierra el pendiente de D-PL-18 y D-PL-41: la lista de grupos. No se citan medidas ni normas; siguen pendientes de revisión técnica.

### D-PL-59. Los grupos de la lente de accesibilidad

Lista única para todo el módulo, que reemplaza a las listas parciales de D-PL-18 y D-PL-41:

| Grupo | Ejemplos de barreras |
|---|---|
| Movilidad reducida | Escalones, desniveles, rampas mal conectadas, ancho insuficiente |
| Ceguera o baja visión | Obstáculos sin avisar, falta de referencia del borde de la calzada, poca luz |
| Sordera o baja audición | Avisos solo sonoros, señalización que depende del sonido |
| Discapacidad intelectual o cognitiva | Señales confusas, recorridos sin referencias claras |
| Personas mayores | Distancias sin descanso, falta de asientos, solado irregular |
| Niñez y quienes empujan un cochecito | Esquinas sin rampa, cordón alto, vereda angosta |
| Uso nocturno o trabajo de noche | Poca luz, paradas sin refugio, trayectos largos sin luz |

La DH completa o ajusta esta lista; **la última palabra sobre quién queda incluido es suya**, no de la plataforma.

### D-PL-60. Toda ficha declara su efecto sobre el acceso

Se agrega un campo a la ficha de intervención (D-PL-6), sin cambiar los demás: **«Efecto sobre el acceso»**. Para cada grupo de D-PL-59 la ficha dice una de estas cuatro cosas, siempre con palabras y nunca solo con color:

- **Mejora**
- **Sin efecto**
- **A revisar**, cuando la intervención podría empeorar el acceso de ese grupo si se hace mal. Ejemplo hipotético, pendiente de revisión técnica: una rampa que no marca el borde de la calzada podría dificultar a personas ciegas.
- **Sin dato**

Una ficha que no completó el campo para algún grupo queda en «sin dato» y no puede mostrarse como «verificada» (D-PL-7). La lectura comparativa de D-PL-18 usa este campo: destaca primero la propuesta que mejora el acceso de quienes hoy quedan afuera.

### D-PL-61. Las personas usuarias participan en la revisión

Las fichas con efecto sobre el acceso se revisan **con la participación de personas que usan ese acceso**, y no solo de un revisor técnico. La participación es **voluntaria, no se exige a nadie y se agradece de forma visible, sin incentivos que presionen**. Cómo se convoca y con qué organizaciones queda a definir por la DH; no se nombran organizaciones concretas porque no verifiqué cuáles existen en la zona. Mientras no haya revisión de personas usuarias, la ficha lo dice («sin revisión de personas usuarias»).

### D-PL-62. Piso de accesibilidad de las pantallas del módulo

Las pantallas del módulo deben poder usarse sin ver, sin oír y con poca destreza:

- Ninguna información depende solo del color: cada estado lleva su texto.
- Textos y controles de tamaño suficiente, con zonas táctiles de al menos 44 px.
- Etiquetas para lector de pantalla en cada control, y orden de lectura lógico.
- Lenguaje simple, sin términos técnicos sin explicar (como pasó con «alcorque»).
- El estándar a cumplir y cómo se comprueba lo define un revisor técnico (por ejemplo, la familia de pautas WCAG); hoy **no se verificó ninguna pantalla contra un estándar**. Las pantallas de demo son diseño y no acreditan cumplimiento.

### Para la DH (iteración A1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-59 | Lista única de siete grupos para la lente; la DH la completa | Ratificar y ajustar la lista |
| D-PL-60 | Campo «efecto sobre el acceso» en toda ficha, con cuatro valores | Ratificar |
| D-PL-61 | Revisión con personas usuarias, voluntaria; convocatoria a definir | Ratificar y designar cómo se convoca |
| D-PL-62 | Piso de accesibilidad de las pantallas, sin acreditar cumplimiento | Ratificar y asignar revisor técnico |

Dependencias de servidor: campo de efecto por grupo en la ficha del catálogo, regla que impide marcar «verificada» con grupos en «sin dato», y marca de revisión de personas usuarias. No se diseña ninguna ruta acá.

## 4 quindecies. Vertical 5: uso eficiente de la energía (iteración E1)

Resolución de la DH (18-dic): D-PL-59 a 62 ratificadas, y el plan de trabajo con inventario de supuestos aceptado. **agent-vibe vuelve a activarse el domingo 20-dic a las 20:00**; hasta entonces se trabaja de forma intensiva para entregarle el material elaborado: energía, ruido, contaminación visual, cierre del ADR, inventario de supuestos y paquete de entrega. Lo que no esté ratificado para ese momento se entrega marcado como **propuesto**.

No verifiqué ninguna fuente de datos de consumo ni de inventario del alumbrado, ni qué tecnología tienen hoy las luminarias. Todo lo siguiente es diseño.

### D-PL-63. La energía no es un problema que los vecinos diagnostiquen

El consumo de energía no se ve desde la vereda. Por eso **energía no tiene diagnóstico vecinal propio**: es una **dimensión técnica** que se agrega a las fichas de luminaria (D-PL-56) y de intervención (D-PL-6), y se completa **solo con fuente verificada**. Los vecinos aportan únicamente lo que pueden observar (D-PL-64).

### D-PL-64. Dos observaciones vecinales nuevas en la luminaria

Se suman a D-PL-56, con fecha y momento del día (mismo criterio que D-PL-55):

- **Encendida de día:** una luminaria que sigue prendida con luz de día.
- **Luz mal dirigida:** la luz se va hacia el cielo o fuera de la vereda y la calle. Se describe el efecto, **nunca se señala una vivienda ni a una persona**.

No son mediciones ni acusaciones: son observaciones que ayudan al organismo a revisar. Un único reporte aislado se ve uno por uno, sin cifra, como siempre (mínimo de 5).

### D-PL-65. Campos de energía en la ficha de intervención

Se agregan a D-PL-6, sin cambiar los demás:

| Campo | Contenido |
|---|---|
| Efecto esperado sobre el consumo | Sin dato, salvo fuente, fecha y método citados |
| Fuente de energía | Red, solar, mixta o sin dato |
| Efecto sobre la calidad de la luz | A revisar: cambiar la tecnología puede alterar cómo se ve la calle. Pendiente de revisión técnica |
| Efecto sobre el acceso | El campo de D-PL-60, que sigue siendo obligatorio |
| Riesgos | Por ejemplo, robo o daño de equipos expuestos, y mantenimiento. A evaluar |
| Quién paga la energía y el mantenimiento | A confirmar |

**No se publican cifras de ahorro, de consumo ni de emisiones sin fuente, método y revisor técnico.** Una propuesta no puede decir «ahorra X» por su cuenta. La IA no estima consumos ni ahorros (D-PL-29).

### D-PL-66. De dónde salen los datos de energía

Los datos de inventario y de consumo del alumbrado pertenecen al organismo o empresa que lo gestiona. La plataforma **no los infiere ni los raspa de ningún lado**: los incorpora solo si hay un convenio o un dato abierto verificable, y cada cifra aparece con su fuente, fecha y la leyenda «dato del organismo». De dónde podrían venir y si existen queda **a confirmar** y se suma a las averiguaciones de la DH junto con quién mantiene el alumbrado.

### D-PL-67. Primer lote de fichas

Todas en borrador, sin revisión técnica ni de personas usuarias, costo y plazo «sin dato», ejecución «a confirmar».

| Intervención | Qué atiende |
|---|---|
| Control de encendido (que no quede prendida de día) | Encendida de día |
| Reemplazo de luminaria por una de menor consumo | Funcionamiento y consumo, solo con dato del organismo |
| Refugio de parada con luz autónoma | Iluminación y refugio de la parada, con energía propia |

### Para la DH (iteración E1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-63 | La energía es una dimensión técnica de las fichas, no un diagnóstico vecinal | Ratificar |
| D-PL-64 | Observaciones vecinales: «encendida de día» y «luz mal dirigida», sin señalar viviendas | Ratificar |
| D-PL-65 | Campos de energía en la ficha; sin cifras de ahorro sin fuente ni método | Ratificar |
| D-PL-66 | Datos de energía solo del organismo, con fuente; averiguar si existen | Ratificar y sumar a las averiguaciones |
| D-PL-67 | Primer lote de tres fichas en borrador | Ratificar |

Dependencias de servidor: campos de energía en la luminaria y en la ficha, marca «dato del organismo» con fuente y fecha, y observaciones nuevas en el activo luminaria. No se diseña ninguna ruta acá.

## 4 sedecies. Vertical 6: ruido (iteración R1)

Resolución de la DH (18-dic): D-PL-63 a 67 ratificadas y plan de trabajo hasta el domingo 20-dic aprobado.

El ruido es la problemática **más expuesta a conflictos**: un reporte puede terminar apuntando a un comercio, una vivienda o una persona, y varios actores de la plataforma (vecinos y comercios verificados) pueden estar de los dos lados. Por eso esta iteración tiene más límites que funciones. No verifiqué ninguna ordenanza ni límite legal de ruido, ni qué canal municipal recibe denuncias. Todo eso queda **a confirmar**.

### D-PL-68. Unidad y alcance

El ruido se lee en el **tramo de vereda** y la **parada** (D-PL-33 y D-PL-1). No hay unidad nueva. Plazas, parques y entornos de eventos quedan fuera del primer alcance. Los establecimientos sensibles (escuelas, centros de salud) **no se usan para ordenar ni comparar zonas**.

### D-PL-69. Lectura por fuente y momento

El diagnóstico del ruido no usa las cinco dimensiones de otras verticales. Muestra una **matriz de fuente por momento del día**, con el vecino que reporta eligiendo de una lista:

| Fuentes | Momentos |
|---|---|
| Tránsito, obras o maquinaria, actividad nocturna (música, eventos, locales), bocinas y alarmas, otra | Mañana, tarde, noche, madrugada |

- Cada celda cuenta **vecinos distintos**. Con menos de 5 vecinos la celda dice «pocos vecinos» y no muestra la cifra (ADR-069). Sin reportes es «sin dato», nunca «sin ruido».
- Aparte se muestra la **experiencia declarada** por los vecinos, en sus palabras elegidas de una lista corta («dificulta dormir», «dificulta estudiar o conversar», «dificulta escuchar avisos»). Es experiencia, no medición.
- El estado general del tramo usa los mismos valores de siempre: con problema reportado, sin problema reportado, mejorada o sin dato. «Sin problema reportado» no significa «sin ruido».

### D-PL-70. Sin nombres, sin sanciones, sin audio

- La fuente se describe **por tipo**. **No se nombra** un comercio, una vivienda ni una persona como fuente, ni se acepta una descripción que permita identificarlos. Los reportes que lo hagan se rechazan con el filtro de datos personales, que se extiende a nombres de comercios en esta categoría.
- **No se aceptan grabaciones de audio ni de video con personas.** Una grabación puede registrar conversaciones y voces identificables.
- La plataforma **no recibe denuncias formales, no sanciona ni arbitra** entre vecinos. Si alguien quiere formalizar una queja, se le indica el canal municipal, **a confirmar**, y la plataforma no promete respuesta.
- Un comercio verificado **no es una parte del diagnóstico**: el diagnóstico es del tramo, no de un negocio.

### D-PL-71. Sin decibeles

**No se publican mediciones en decibeles ni comparaciones con límites legales.** No hay instrumento, método ni norma verificados por un técnico, y una lectura informal de un teléfono no es una medición. Si un organismo aporta mediciones oficiales, se muestran como «dato del organismo» con fuente, fecha y método (D-PL-66). La IA no analiza audio, no estima niveles de ruido ni dice si se cumple una norma (D-PL-29).

### D-PL-72. Intervenciones: soluciones colectivas antes que sanciones

Primer lote, todo en borrador, sin revisión técnica ni de personas usuarias, costo y plazo «sin dato», ejecución «a confirmar»:

| Intervención | Qué atiende |
|---|---|
| Mediación vecinal por ruido nocturno | Actividad nocturna; es un proceso, no una obra |
| Zona de silencio señalizada junto a escuelas y centros de salud | Bocinas y tránsito; sin comparar zonas entre sí |
| Ordenamiento del tránsito pesado en un tramo | Tránsito; requiere revisión técnica vial |

Quién media o decide queda **a confirmar**. La ficha de mediación aclara que es voluntaria y que la plataforma no obliga a nadie a participar.

### D-PL-73. Un grupo más para la lente de accesibilidad

El ruido afecta de forma particular a un grupo que no está en D-PL-59: las **personas con hipersensibilidad sensorial** (por ejemplo, algunas personas autistas, que pueden tener dificultad con ruidos intensos). Se propone sumarlo a la lista de grupos. La decisión sobre la lista es de la DH.

### Para la DH (iteración R1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-68 | Ruido en tramo y parada; sin ordenar por establecimientos sensibles | Ratificar |
| D-PL-69 | Matriz fuente por momento, con mínimo de 5 y experiencia declarada aparte | Ratificar |
| D-PL-70 | Sin nombres de comercios, viviendas ni personas; sin audio; sin denuncias ni sanciones | Ratificar |
| D-PL-71 | Sin decibeles ni comparación con límites legales | Ratificar |
| D-PL-72 | Primer lote: mediación, zona de silencio, ordenamiento del tránsito pesado | Ratificar |
| D-PL-73 | Sumar «hipersensibilidad sensorial» a los grupos de la lente | Ratificar |

Dependencias de servidor: categoría de reporte «Ruido» con fuente y momento como listas cerradas, filtro de nombres de comercios para esa categoría, rechazo de adjuntos de audio y video con personas, y agregado por celda con el mínimo de 5 aplicado en servidor. No se diseña ninguna ruta acá.

## 4 septendecies. Vertical 7: contaminación visual (iteración V1)

Resolución de la DH (18-dic): D-PL-68 a 73 ratificadas, incluida la ampliación de la lente con «hipersensibilidad sensorial».

«Contaminación visual» es la problemática **más subjetiva**: lo que a una persona le resulta desordenado, a otra le parece parte del barrio, y puede apuntar contra comercios, murales o expresiones populares. Por eso esta iteración se limita a lo que **tapa, confunde o estorba**, y deja fuera el gusto estético. No verifiqué ninguna ordenanza de cartelería o publicidad exterior ni qué empresa gestiona los cables aéreos: queda **a confirmar**.

### D-PL-74. Alcance funcional, no estético

- La plataforma registra cuando algo visual **tapa** una señal, **confunde** un recorrido o **estorba** el paso o la visión. **No diagnostica belleza ni gusto**, ni dice qué es «feo».
- En las pantallas se usa **«Carteles, cables y señales»** en lugar de «contaminación visual», para que se entienda sin conocer el término.
- Unidad: el **tramo de vereda** y la **parada** (D-PL-33 y D-PL-1). Sin unidad nueva.

### D-PL-75. Cuatro dimensiones, y riesgos que no son propuestas

| Dimensión | Qué mira |
|---|---|
| Señales tapadas o confusas | Carteles que tapan señales de tránsito o de parada, recorridos mal indicados, señales contradictorias |
| Cables y postes | Cables enredados o sueltos que se ven desordenados, postes que estorban |
| Carteles y publicidad que estorban | Cartelería que obstruye el paso o la visión en esquinas, o cuya luz molesta |
| Estructuras en mal estado | Carteles o estructuras rotas, sueltas o abandonadas |

Mismos estados de siempre y mismo mínimo de 5, sin puntaje ni ranking. Una señal confusa o tapada se registra también en la lente de accesibilidad (por ejemplo, para personas con baja visión o con discapacidad cognitiva).

**Riesgos que no entran al ciclo de propuestas** (misma lógica que D-PL-45 con los árboles):

- **Cables caídos, colgando al alcance o con chispas**, y **estructuras que podrían caerse**, se tratan como riesgo. La pantalla indica el canal de emergencias o de la empresa del servicio, **a confirmar**, y la plataforma no promete respuesta.
- **La plataforma no indica a nadie tocar, mover o cortar cables ni estructuras.**

### D-PL-76. Murales, grafitis y arte callejero quedan fuera

- **No se reportan como problema** murales, grafitis ni expresiones culturales en espacios públicos. La plataforma **no distingue arte de vandalismo** y no recibe pedidos de borrar o tapar.
- Un reporte de ese tipo se rechaza con una explicación y, si existe la capa de murales prevista para el proyecto, se ofrece sumar el mural allí. No verifiqué el estado actual de esa capa.
- Esto protege la expresión popular y evita usar la plataforma para «limpiar» lo que algunos vecinos no comparten.

### D-PL-77. Comercios: sin nombres, sin infracciones, con invitación

- La cartelería comercial es parte de la vida económica del barrio. El diagnóstico es **del tramo**, no de un negocio: no se nombra un comercio, no se evalúa el cartel de un negocio concreto y no se publica un listado de «infractores» (misma regla de D-PL-70).
- Los **comercios verificados del tramo pueden ver el diagnóstico agregado y sumarse a una propuesta**; no se les notifica como infractores.
- Las intervenciones privilegian **acuerdos colectivos** antes que sanciones. La normativa de cartelería y publicidad exterior queda a confirmar, y la plataforma no la aplica ni la interpreta.

### D-PL-78. Primer lote de fichas

Todas en borrador, sin revisión técnica ni de personas usuarias, costo y plazo «sin dato», ejecución «a confirmar».

| Intervención | Qué atiende |
|---|---|
| Despeje de señales tapadas por cartelería | Señales tapadas |
| Ordenamiento de cables y postes | Cables y postes; lo ejecuta quien gestione la red, **a confirmar**, y la plataforma no instruye a manipular nada |
| Acuerdo de criterios de cartelería entre comercios del tramo | Carteles que estorban; es un proceso voluntario |
| Señalización unificada de paradas y recorridos | Señales confusas; se conecta con la vertical de paradas |

### Para la DH (iteración V1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-PL-74 | Solo lo que tapa, confunde o estorba; sin estética; nombre «Carteles, cables y señales» | Ratificar |
| D-PL-75 | Cuatro dimensiones; cables o estructuras en riesgo se derivan, no son propuestas | Ratificar |
| D-PL-76 | Murales, grafitis y arte callejero fuera; no se reportan como problema | Ratificar |
| D-PL-77 | Sin nombrar comercios; comercios invitados; acuerdos antes que sanciones | Ratificar |
| D-PL-78 | Primer lote de cuatro fichas | Ratificar |

Dependencias de servidor: categoría de reporte «Carteles, cables y señales» con las cuatro dimensiones, filtro de nombres de comercios (ya pedido para ruido), rechazo de reportes sobre murales y grafitis, y derivación de riesgo sin ciclo de propuesta. No se diseña ninguna ruta acá.

## 5. Dependencias de servidor (a pedir si se ratifica)

- Entidad parada como unidad territorial (o activo de tipo «parada») con punto público y procedencia.
- Vínculo reporte–parada con persona y fecha.
- Consulta de lectura del diagnóstico con el mínimo de 5 aplicado en servidor (no solo en cliente; mismo hueco que S6).

No se diseña ninguna ruta acá.

## 6. Fuera de alcance de esta iteración

Catálogo de intervenciones (iteración 2), propuestas (3), priorización (4), seguimiento de obra y vínculo con pedidos a Vialidad (5), papel de la IA (6), corredor, veredas y sombra.

## 7. Riesgos

- Una parada «sin reportes» puede leerse como «en buen estado»: la pantalla debe decir lo contrario.
- Un diagnóstico publicado puede leerse como promesa de obra: toda vista de planificación lleva «propuesta, no compromiso» desde la iteración 3.
- Expansión de alcance: este módulo no entra en la postulación SECITI ni en el Pitch Day como funcionalidad existente; es hoja de ruta.

## 8. Qué leí y qué no

Leí los documentos del Proyecto (Estrategia 2026, ADR-088, especificaciones de pantallas, protocolo OP-R3). No leí el código ni el schema vigente, ni medí nada en terreno.

## 9. Fila para `docs/DECISIONES.md`

| ADR-089 | Planificación territorial: diagnóstico → propuesta → priorización → seguimiento; unidad inicial = parada puntual; diagnóstico derivado, sin puntaje ni ranking | Petición DH 2026-12-18 | PROPUESTA, verticales 1 a 4 y accesibilidad con ciclo diseñado, vertical 5 (energía) con ciclo diseñado, vertical 6 (ruido) con ciclo diseñado, vertical 7 (contaminación visual) con ciclo diseñado — D-PL-1, 3, 5 a 78 ratificadas; D-PL-4 y D-PL-33 provisionales |
