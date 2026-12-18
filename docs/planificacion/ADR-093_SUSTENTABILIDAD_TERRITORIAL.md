# ADR-093 (propuesto) — Sustentabilidad territorial: marco de investigación

| | |
|---|---|
| Estado | PROPUESTO. I-1 a I-3 (D-SU-1 a 9, §3 a §3 ter y Anexo D) ratificadas por la DH el 18-dic, con lo anotado «a confirmar» todavía abierto (R9: ratifica la Dirección Humana) |
| Fecha | 18-dic-2026 |
| Autor | Claude (diseño y auditoría). Conformidad técnica R12 pendiente de agent-vibe |
| Número | A confirmar por agent-vibe, junto con el ADR-092 (ver su encabezado) |
| Base | M-SOST (épica #890: `docs/sost/` y `apps/web/src/lib/sostenibilidad.ts`), `docs/uci/UCI-DIMENSIONES-EJES.md`, ADR-089 a 091 y ADR-092. Lectura de `main @ bb885ef` |
| Alcance | Solo diseño y registro de fuentes. 0 rutas, 0 contratos, 0 migraciones. No produce datos ni indicadores |
| Tope P-5 | No suma problemáticas |

**Resumen.** Fija qué entiende la plataforma por «sustentabilidad territorial» cuando lee un espacio verde (D-SU-1), cómo trata las referencias internacionales (D-SU-2: se citan, no se adoptan) y cómo se registra la evidencia (D-SU-3). Trae el registro de fuentes (Anexo A) y una agenda de diez preguntas de investigación (Anexo B). La **I-2** (D-SU-4 a 6, §3 bis) suma un instrumento corto de observación con formulación propia (Anexo C), el diseño de un piloto de concordancia y una regla para las referencias locales. La **I-3** (D-SU-7 a 9, §3 ter) propone el orden de la agenda, arma el mapa de datos de los indicadores candidatos de UCI (Anexo D, sin calcular nada) y cierra el ADR. **No es un informe de investigación terminado:** las lecturas de la I-2 pasaron por un resumen automático, ninguna fuente llegó a «completa» y ninguna cifra externa entra a una ficha.

## 1. Resolución de la DH y lectura de la petición

La petición completa y su lectura están en el ADR-092, §1. Lo propio de este ADR:

| Frase | Lectura |
|---|---|
| «planificación en ADR de diseño e investigación en sustentabilidad territorial» | Un **marco**: qué se investiga, con qué evidencia y con qué límites. La investigación en sí (lectura completa de las fuentes, consultas a organismos y a la universidad, piloto con vecinos) es trabajo de las iteraciones siguientes |
| «Misma lógica… proceso iterativo» | Decisiones numeradas (D-SU-n), tabla «Para la DH» y ratificación por chat. El Anexo B es una propuesta de agenda, no una decisión |

## 2. Lo ya decidido que esta iteración no reabre

| Tema | Decisión vigente | Qué hace este ADR con ella |
|---|---|---|
| Límite de rol de M-SOST | `LIMITE_DE_ROL` en `sostenibilidad.ts`: el módulo documenta sostenibilidad y no regula, no fiscaliza, no certifica ni avala gestiones de terceros | Lo mantiene tal cual al bajar la lente de nodo a lugar |
| Las 14 lecturas | `SOST-DIRECTRICES-LECTURA.md`: cada regla es una lectura, no una norma | Las usa como vocabulario («lectura 5», «lectura 10») y no como criterio de cumplimiento |
| Dos caras del clima | `REGLA_DOS_CARAS` y `SOST-AMBIENTES-RIESGOS.md`: mitigar y adaptar | Se aplica a la dimensión «Ambiente y riesgos» (ADR-092, D-EV-5) |
| Anclas de San Juan | `SOST-ANCLAS-SJ.md`: las diez anclas están en estado `unverified` | Siguen así hasta que una persona las verifique con fuente |
| Sin ranking ni puntaje | ADR-036; D-PL-17 a 19; D-PI-8 y 12 | Ninguna referencia externa se usa para ordenar o calificar lugares |
| Estándares | D-PI-7: sin estándares de distancia ni dotación «hasta tener fuente»; D-PL-8: costos, plazos y normas solo con fuente o «sin dato» | Define D-SU-2 |
| El PEC como contexto | D-PI-10 y D-PI-27: se cita, no habla por el municipio; el vínculo lo carga una persona revisora, no la IA | El PEC entra al registro como contexto (F-SU-9 y 10) |
| Indicadores ambientales del nodo | La Estrategia 2026 (§4.2.4) propone indicadores como temperatura percibida en verano, sombra caminable, ruido por horario y agua superficial. D-PI-17 ratificó leer el calor como refugio, sin temperaturas | Este ADR no retoma la temperatura percibida: sería una decisión aparte |
| IA | D-PL-27 y 29: lee, resume y redacta borradores rotulados; nunca decide | Puede proponer fuentes y resumirlas; no marca nada como revisado |
| «Sin dato» | R15: no es cero; la comunidad corrobora y no verifica | Se aplica al registro de fuentes (estado de lectura) |
| Indicadores UCI | `UCI-DIMENSIONES-EJES.md`: los indicadores candidatos «nacen `null`» | Ninguno se calcula en este ADR |
| Ocho dimensiones sin índice | ADR-092, D-EV-5 | Es la forma en que se expresa la lente |

## 3. Decisiones de esta iteración (I-1)

### D-SU-1. Qué es la «sustentabilidad territorial» para la plataforma

1. Es una **lente de lectura**, no un puntaje, un sello ni una certificación. M-SOST ya la ofrece a escala de nodo; acá se baja a escala de lugar (un espacio verde) sin cambiar su límite de rol.
2. Se expresa como **perfil por dimensión** (ADR-092, D-EV-5), con las dos caras del clima, y **nunca como etiqueta de un lugar**: ninguna pantalla dice «sustentable», «insostenible» ni equivalentes, y no se compara un espacio con otro.
3. **Qué no hace:** no calcula sombra, temperatura ni ahorro de energía sin fuente (D-PL-44, D-PI-17, D-PL-65); no certifica ni avala obras de terceros (`LIMITE_DE_ROL`); no evalúa a organismos ni a personas (D-PL-26).
4. Las ocho dimensiones se corresponden con las lecturas de M-SOST como sigue. **Es mi lectura y la confirma la DH**, junto con quien redactó M-SOST:

| Dimensión (ADR-092) | Lecturas de M-SOST |
|---|---|
| Llegar | 2 (proximidad primero) y 11 (inclusión multidimensional) |
| Estar | 9 (ambientes declarados: aire y sonido) |
| Hacer | 1 (forma compacta y compleja) y 12 (mixticidad) |
| Verde vivo | 5 (verde adentro) y 6 (agua local) |
| Ambiente y riesgos | 10 (dos caras del clima) y 8 (prevención en origen) |
| Luz de noche | 7 (energía cercana) |
| Cuidado | Ninguna. Se apoya en el eje de gobernanza de UCI |
| Memoria y lugar | 3 (rehabilitar antes que construir) y 4 (suelo patrimonial) |

5. M-SOST también tiene las lecturas 13 (interfaz nítida) y 14 (gestión de la complejidad). Se aplican a **cómo se muestra** el perfil, no a qué mide: ocho dimensiones en una pantalla de celular es un supuesto a probar (ADR-092, S-EV-5).

### D-SU-2. Las referencias externas se citan, no se adoptan

Las referencias que encontré son tres. Esto es lo que dicen, según lo que alcancé a leer:

| Referencia | Qué dice | Registro |
|---|---|---|
| Recomendación de la OMS sobre acercamiento al verde | La EEA indica que la OMS recomienda residir a unos 300 m de un espacio verde y que las recomendaciones nacionales y locales varían. La condición adicional de una superficie mínima de 0,5 ha la vi **solo en fuentes secundarias** (un artículo de divulgación y un sitio de rankings): no la leí en un documento primario | F-SU-3 (posible fuente primaria; **la parte donde estaría el indicador no pude leerla**) y F-SU-4 |
| Regla 3–30–300 (Konijnendijk) | Tres árboles a la vista desde cada vivienda, escuela y lugar de trabajo; 30 % de cobertura de copas por barrio; no más de 300 m hasta el espacio verde público más cercano | F-SU-5 |
| ODS 11.7 e indicador 11.7.1 | Acceso universal a espacios verdes y públicos seguros, inclusivos y accesibles; el indicador es la proporción del área edificada de las ciudades que es espacio abierto de uso público, desagregada por sexo, edad y discapacidad | F-SU-6 |

**Por qué no se adoptan hoy:**

1. **Faltan los datos que piden.** Hacen falta polígonos, población por unidad y cobertura de copas. La plataforma no tiene inventario de espacios verdes y `features` y `activos` son puntuales (ADR-092, §3, hallazgo 4).
2. **Convertirían la lectura en un ranking de hecho.** Mostrar «cumple / no cumple» por barrio ordena a los barrios (ADR-036, D-PI-8).
3. **No hay fuente local.** D-PI-7 pide fuente para fijar estándares. Hay fuentes internacionales y ninguna norma local verificada. Esto no impide citar una referencia internacional: impide presentarla como norma.
4. **El indicador 11.7.1 pide sexo y edad.** La plataforma no recoge esos datos de quienes reportan (ADR-027, Ley 25.326; **a confirmar**), así que no podría desagregar como el indicador pide.

**Qué se decide:**

- Una referencia internacional puede aparecer en una ficha o pantalla solo si: (a) su fuente primaria está registrada con **lectura completa** (D-SU-3); (b) lleva el rótulo «referencia internacional, no norma local» con cita completa; y (c) no se usa para decir «cumple» ni «no cumple».
- **Adoptar una referencia como medida visible de un lugar es una decisión aparte de la DH**, con revisor técnico. No se toma acá.
- Las normas locales (arbolado, riego, espacios públicos) entran solo con cita, versión y vigencia, cargadas por una persona (D-PL-8, D-PI-27). No las busqué en esta iteración (Anexo B, pregunta 2).
- Nota de alcance: la OMS define el espacio verde urbano de forma muy amplia, e incluye vegetación en terreno privado (F-SU-1). D-PI-6 deja afuera los baldíos privados. Es una decisión de alcance de la plataforma, no una discrepancia técnica.

### D-SU-3. Un registro de evidencia para las fuentes de lectura

1. **Qué es:** un registro de las fuentes (documentos, estudios, normas, notas oficiales) que alimentan las lecturas de M-SOST y las fichas. **No reemplaza** `docs/EVIDENCIA.md` (registro de comandos y salidas, método HITUB): registra lo que se **leyó**, no lo que se **ejecutó**.
2. **Dónde:** un archivo nuevo junto a `docs/sost/`. El nombre y la ubicación los elige agent-vibe (supuesto S-SU-6).
3. **Identificador:** `F-SU-n`. No uso «EV» para no chocar con el registro de evidencia.
4. **Campos:** título, autoría, año, enlace, **qué afirma** (en palabras propias), lectura de M-SOST que alimenta, límites, **estado de lectura** (completa, parcial o solo resumen), revisado por (persona y fecha), estado (sin revisar o revisada).
5. **Reglas:**
   - Toda fuente entra «sin revisar». La marca «revisada» la pone una persona, nunca la IA (D-PL-27).
   - **Ninguna cifra de una fuente «parcial» o «solo resumen» entra a una ficha o pantalla.** El Anexo A no cumple esta condición todavía: es el punto de partida.
   - Se resume con palabras propias; no se copian pasajes.
   - Una fuente nueva **no cambia** una decisión ratificada: abre una decisión nueva.
   - Si dos fuentes se contradicen, se registran las dos y la contradicción.
   - El registro no incluye fuentes secundarias de divulgación como evidencia: se anota que la cifra circula y se pide la fuente primaria.

### Para la DH (iteración I-1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-SU-1 | La sustentabilidad territorial es una lente de lectura por dimensión, sin etiqueta de lugar, sin índice y con el límite de rol de M-SOST; correspondencia de las ocho dimensiones con las lecturas de M-SOST | Ratificar y confirmar la correspondencia |
| D-SU-2 | Las referencias internacionales (OMS, 3–30–300, ODS 11.7.1) se citan con rótulo y lectura completa; no se adoptan como medida ni como «cumple / no cumple» | Ratificar. **Es la más importante de mirar:** si querés adoptar una referencia visible, se abre una decisión aparte |
| D-SU-3 | Registro de fuentes `F-SU-n`, estado de lectura, ninguna cifra parcial en pantalla | Ratificar y que agent-vibe elija el lugar del registro |

El Anexo B (agenda de diez preguntas; la I-2 sumó la 9 y la 10) **no se numera ni se ratifica**: la DH la ordena, tacha o amplía en I-3 (orden propuesto en D-SU-7 y en el Anexo D).

**Condiciones abiertas que se suman** (no son decisiones numeradas): adoptar o no una referencia internacional como medida visible; designar al revisor técnico (ya abierta desde D-PL-7); leer completa la fuente primaria de los 300 m (F-SU-3).

## 3 bis. Decisiones de esta iteración (I-2)

**Resolución de la DH (18-dic).** «Ratifico vamos por I-2». Lo leí como la ratificación de **D-SU-1 a 3** (y de D-EV-1 a 6 del ADR-092) tal como las recomendé, y nada más. La correspondencia de las ocho dimensiones con las lecturas de M-SOST queda confirmada por la DH en la medida en que ratificó D-SU-1 como la recomendé. **Quedan abiertas, porque la ratificación no las incluye:** la confirmación de quien redactó M-SOST (S-SU-1 y S-SU-2); adoptar o no una referencia internacional como medida visible, que D-SU-2 reserva para una decisión aparte; la persona revisora técnica, abierta desde D-PL-7; y todo lo anotado «a confirmar». Si no es lo que quisiste decir, se corrige antes de seguir.

**Un límite de esta iteración.** La I-1 prometió para la I-2 la lectura completa de las fuentes marcadas «parcial». **No se logró.** Volví a leer varias, pero siempre a través de un resumen automático: desde el shell no llego a esos sitios y la única copia accesible de la OMS está cortada. Ninguna fuente pasó a «completa». Lo que cambió está en el Anexo A y es más detalle, no más certeza.

### D-SU-4. Instrumento corto de observación del espacio verde, versión 0.1

El texto está en el Anexo C. Acá van lo que es y sus reglas.

**Qué es.** Una forma guiada de contar lo que se ve en un espacio verde o en un sector (D-PN-8) en una sola visita, para quien quiera hacerlo: una vecina o un vecino, una persona mediadora o un practicante acreditado. **No crea una ficha nueva.** Cada fila respondida es una observación como las de la ficha de reporte (ADR-092, D-EV-1), anclada en espacio, sector y componente. Cómo esas observaciones llegan al perfil o a un problema derivado lo siguen decidiendo D-EV-4, D-PI-12 y el supuesto S-EV-1: este ADR no cambia quién puede «relevar» en el sentido de LIC-R2, y la comunidad corrobora, no verifica (R15).

**De dónde sale.** De lo ya ratificado: los 17 elementos de D-PI-7, los estados de D-PI-11 y 12, el riego observado de D-PL-49, el agua acumulada de D-PI-15, los residuos de D-PN-1 a 3 y los ejemplos de barreras de D-PL-59. La idea de una auditoría breve por observación viene de la literatura que registran F-SU-7 y F-SU-8. **No leí los ítems de ninguna de esas herramientas**, así que no sé en qué se parece o se diferencia de ellas: una persona revisora técnica puede compararlo.

**Reglas:**

1. Observa el espacio, nunca a las personas (D-PN-11; LIC-R2).
2. Una idea por pregunta, con palabras de vecino.
3. Respuestas cerradas. «No pude ver» y «no sé» están siempre y cuentan como respuesta: sin dato no es cero ni «bien» (R15).
4. **Sin puntaje ni suma** (ADR-036, D-PI-12). El resultado es una lista de observaciones con fecha, nunca un número por espacio.
5. Cada visita lleva fecha, momento, canal, rol (nunca el nombre) y la versión del instrumento. Una observación sin fecha no cuenta (LIC-R2).
6. Las barreras se preguntan como **qué** hay, nunca **a quién** le afecta (D-PL-59).
7. Debe poder completarse por los cuatro canales de D-EV-3 (web, papel, WhatsApp y presencial con mediador). Una fila que no entre en un mensaje queda opcional.
8. **No es una auditoría ni una certificación.** No dice si un espacio «cumple» (D-SU-2; `LIMITE_DE_ROL`).
9. Un riesgo inmediato que la persona vea se marca con la casilla de siempre y se deriva sin ciclo (D-EV-1, regla 2).

**Lo que no incluye:** potabilidad del agua; seguridad de un juego o de una estructura (D-PI-7 y 14); personas y delitos (D-PN-11); especies y sanidad de árboles (D-PL-45 y 52); decibeles y temperaturas. **El ruido no está:** es una experiencia declarada por vecinos y por momento (ADR-092, D-EV-8), y una visita no la observa. Las filas de luz de noche las responde solo quien ya estaba ahí por su propia razón (ADR-092, D-EV-7); las demás visitas contestan «no pude ver». «Cuidado» y «Memoria y lugar» no se relevan con este instrumento (D-EV-5).

**Lo que no sé.** Si es corto: tiene 21 filas, y que sea corto para quien lo completa es un supuesto a probar (S-SU-11). Tampoco sé si dos personas sin formación técnica lo completan igual: para eso es el piloto (D-SU-5).

### D-SU-5. Piloto de concordancia: solo diseño

La pregunta es si dos personas que observan el mismo sector el mismo día contestan lo mismo con el instrumento v0.1. **En esta iteración no se hace nada:** es el diseño de un piloto para cuando la DH lo decida.

| Punto | Diseño |
|---|---|
| Qué se prueba | El instrumento v0.1 (Anexo C), fila por fila. No se prueba la lista cerrada de reportes de ADR-092: esa se mira en la alfa por otro camino, con cuánto se usa «Otro» y cuánto reclasifica la moderación |
| Quiénes | Parejas que observan **cada una por su cuenta** el mismo sector, el mismo día y en la misma franja horaria, sin hablar antes. Con consentimiento informado. Se empareja con un código de visita, sin nombres: no se guarda quién observó (ADR-027; Ley 25.326, a confirmar) |
| Qué se compara | Por fila: cuánto coinciden las dos respuestas y con qué frecuencia alguien contesta «no pude ver». Una fila donde muchos no pueden ver dice algo de la fila, no de la persona |
| Qué medida y cuántas parejas | **Las define la persona revisora técnica.** No fijo umbrales ni cantidades. Los rangos de acuerdo que reporta F-SU-7 son de otras herramientas, en otro contexto: no son un valor esperado para este instrumento |
| Dónde | Dos tipos de espacio, a modo de sugerencia: una plaza urbana chica y un parque o espacio mayor con senda interna. **Qué nodo y qué espacios, lo elige la DH con el nodo.** No hay gestión hecha ni acuerdo con nadie |
| Qué queda afuera | Las filas de luz de noche (necesitan personas que ya estén ahí por su cuenta, D-EV-7), el ruido (no está en el instrumento) y el uso rural y de parajes (Anexo B, pregunta 7) |
| Qué sale | Un informe corto, **sin datos personales y sin orden entre espacios**. El resultado describe el instrumento, no el espacio ni a quienes observaron |

**Acordar no es acertar.** Dos personas pueden coincidir en algo que ninguna vio bien. El piloto mide si el instrumento se entiende igual, no si lo que dice es cierto. La verificación sigue siendo la de R15 y LIC-R2.

### D-SU-6. Las referencias locales reciben el mismo trato que las internacionales

D-SU-2 trató las referencias internacionales. En la I-2 pasé por un resumen automático tres estudios de la FAUD-UNSJ sobre calor y espacios verdes del Gran San Juan (F-SU-13 a 15) y encontré el mismo riesgo en versión local: uno propone «parámetros mínimos» que podrían leerse como una norma.

1. Un estudio local se cita solo con el rótulo **«estudio local, no norma»**, con cita completa y con lectura completa de su fuente primaria (D-SU-3). Hoy ninguno la tiene.
2. Los parámetros que proponga un estudio **no son umbrales de la plataforma**: no sirven para decir «cumple» ni «no cumple» ni para ordenar espacios (ADR-036).
3. Si una norma local los adoptara, entrarían por el camino de las normas: cita, versión y vigencia, cargadas por una persona (D-PL-8, D-PI-27).
4. D-PI-17 no cambia: el calor se lee como refugio y no como temperatura.

**Tensión registrada, no resuelta.** Según el resumen, F-SU-15 incluye entre sus parámetros una proporción mínima alta de césped. La plataforma trae, en cambio, la lectura 6 de M-SOST (agua local) y la ficha 7 del ADR-092 (sector de bajo requerimiento de agua), y el PEC describe pocos espacios con riego presurizado (F-SU-9 y 10, cifras sin verificar). No es una contradicción demostrada, pero tampoco se concilia sola: lo mira una persona técnica de la FAUD o equivalente.

**Un hallazgo para la DH.** D-PI-17 cita los estudios de isla de calor de la UNSJ sobre el Gran San Juan como contexto, y D-PI-18 pone «el estudio de la UNSJ» como referencia de las superficies de menor absorción de calor. Según su resumen, F-SU-13 mide la isla de calor y no vegetación ni superficies. **No sé a qué estudio se refiere D-PI-18** (S-SU-10). No toco el texto ratificado: si querés corregir la referencia, es una decisión aparte (D-SU-3, regla 4).

### Para la DH (iteración I-2)

| ID | Decisión | Recomendación |
|---|---|---|
| D-SU-4 | Instrumento corto de observación v0.1 (Anexo C): formulación propia, sin puntaje, con «no pude ver» como respuesta válida | Ratificar |
| D-SU-5 | Diseño del piloto de concordancia, sin umbrales y sin hacerlo todavía | Ratificar, y decidir con qué nodo y qué espacios, o dejarlo para la alfa |
| D-SU-6 | Las referencias locales se tratan como las internacionales: rótulo, cita y lectura completa, nunca «cumple / no cumple» | Ratificar |

**Condiciones abiertas que se suman** (no son decisiones numeradas): confirmar con quien redactó M-SOST la correspondencia de las ocho dimensiones (S-SU-1 y S-SU-2); saber qué estudio de la UNSJ quiso citar D-PI-18 (S-SU-10); leer completa la fuente primaria de los 300 m (F-SU-3), lo que necesita otra copia del documento; designar a la persona revisora técnica que el piloto necesita (abierta desde D-PL-7); y, si la DH quiere consultar a la FAUD-UNSJ, hacerlo: no hay gestión hecha.

## 3 ter. Decisiones de esta iteración (I-3)

**Resolución de la DH (18-dic).** «Ratifico vamos a i - 3». Lo leí como la ratificación de **D-SU-4 a 6** (y de D-EV-7 a 11 del ADR-092) tal como las recomendé, y nada más. **D-SU-5 queda ratificada como diseño:** su recomendación pedía además decidir con qué nodo y qué espacios se haría el piloto, o dejarlo para la alfa, y eso **no lo leí como decidido**. Tampoco lo leí como decisión sobre las demás condiciones abiertas: la confirmación de quien redactó M-SOST (S-SU-1 y S-SU-2), adoptar una referencia internacional como medida visible, la persona revisora técnica, el estudio de la UNSJ que cita D-PI-18 (S-SU-10) y las lecturas completas. Lo leí además como la orden de empezar la I-3. Si no es lo que quisiste decir, se corrige antes de seguir.

**Un límite de esta iteración.** La lectura completa de las fuentes sigue sin hacerse: la DH no la decidió, y necesita copias legibles de las fuentes o una persona revisora. En la I-3 no sumé lecturas de fuentes externas; lo nuevo sale de leer, en solo lectura, `UCI-DIMENSIONES-EJES.md` y `ciudadInteligente.ts`.

**Ratificación (18-dic, 13:17).** Respuesta «Si ratificado» a la tabla «Para la DH» de esta iteración. La leí así: **D-SU-7**, la DH acepta el orden propuesto; **D-SU-8** y **D-SU-9**, ratificadas tal como las recomendé. **No decidió** qué lecturas completas se hacen y con quién, ni la persona revisora técnica, ni el nodo del piloto, ni lo demás «a confirmar». Si no es lo que quisiste decir, se corrige.

### D-SU-7. Orden propuesto de la agenda (la ordena la DH)

El Anexo B no se numera ni se ratifica. El Anexo D, parte 2, propone un orden con su razón. **Es una propuesta de orden y no una priorización hecha por la DH:** ella la acepta, la cambia o la tacha. El criterio es poner primero lo que destraba la lista de espacios y los campos obligatorios de las fichas, después lo que necesita a la persona revisora y al final lo que espera a la alfa. La pregunta 6 queda hecha en esta iteración (Anexo D, parte 1).

### D-SU-8. Los indicadores candidatos de UCI: se declara qué datos hacen falta y no se calcula nada

1. El Anexo D, parte 1, mapea cuatro indicadores candidatos que tocan el verde y el espacio público: qué datos harían falta, qué aporta lo diseñado y qué no puede aportar. Cada uno es una declaración con fuente: nace vacío (`sin_ingesta`) y entra solo por la compuerta DL-7 con fuente acreditada.
2. **El perfil de ocho dimensiones no se convierte en un indicador de UCI.** Un perfil es una lectura de un espacio; un indicador de UCI es una declaración sobre un territorio. Ninguna ficha alimenta un indicador sin el dato fuente, y «sin dato» no es cero (R15).
3. La relación entre las fichas y UCI **no ordena espacios ni territorios** (ADR-036). Un cociente por habitante, si algún día se carga, se muestra para su unidad territorial con su fuente y nunca como comparación entre unidades.
4. **Tensión registrada, no resuelta.** `ciudadInteligente.ts` trae una referencia teórica de «percepción de seguridad registrada por perfil de usuaria» (mujeres, mayores, jóvenes). La plataforma no recoge sexo ni edad de quienes reportan (S-SU-8) y las barreras se preguntan como qué hay, nunca a quién afectan (D-PL-59). La percepción que diseña el ADR-092 (opción 16) es sobre condiciones del lugar y solo se agrega desde 5 vecinos. Desagregarla por perfil sería otra decisión, con consentimiento (Ley 25.326) y revisión técnica, y no se toma acá.

### D-SU-9. Cierre del ADR-093 y lo que queda pendiente

1. Con la I-3 el marco queda **completo como diseño**: la lente (D-SU-1), las referencias (D-SU-2 y 6), el registro de fuentes (D-SU-3), el instrumento y el piloto (D-SU-4 y 5), el orden de la agenda y el mapa de UCI (D-SU-7 y 8). No es un informe de investigación terminado.
2. **Pendiente, a decisión de la DH:** las lecturas completas de las fuentes «parcial» que alimentarían fichas (por ejemplo F-SU-3, 9, 10 y 13 a 15), que necesitan copias legibles o una persona revisora; la persona revisora técnica; el nodo y los espacios del piloto; la confirmación de quien redactó M-SOST; el estudio de D-PI-18; y dónde vive el registro `F-SU-n` (S-SU-6).
3. Una fuente nueva abre una decisión nueva (D-SU-3). Este ADR no se reabre.

### Para la DH (iteración I-3)

| ID | Decisión | Recomendación |
|---|---|---|
| D-SU-7 | Orden propuesto de la agenda de diez preguntas (Anexo D, parte 2) | Aceptar, cambiar o tachar |
| D-SU-8 | Mapa de datos de cuatro indicadores de UCI sin calcular nada; el perfil no se vuelve indicador; tensión con la percepción por perfil, registrada | Ratificar |
| D-SU-9 | Cierre del marco; lo pendiente queda a decisión de la DH | Ratificar y decidir qué lecturas completas se hacen y con quién |

**Condiciones abiertas que se suman** (no son decisiones numeradas): qué unidad es «bloque» en los indicadores de UCI (S-SU-14). Siguen abiertas las anotadas en §3 bis y en `PEDIDO_DECISIONES_DH_ESPACIOS_VERDES.md`.

## 4. Iteraciones previstas

| Iteración | Contenido |
|---|---|
| **I-2** (ratificada por la DH el 18-dic, §3 bis) | Instrumento corto de observación con formulación propia (Anexo C), diseño de un piloto de concordancia (Anexo B, pregunta 5) y regla para las referencias locales. **La lectura completa de las fuentes «parcial» que esta fila prometía no se logró:** solo hubo lecturas dirigidas por resumen automático (Anexo A) |
| **I-3** (ratificada por la DH el 18-dic, §3 ter y Anexo D) | Orden propuesto de la agenda (la ordena la DH); enlace de las preguntas con los indicadores candidatos de UCI y sus datos necesarios, sin calcular nada; cierre del ADR. **La lectura completa de las fuentes no se hizo:** la DH no la decidió y necesita copias legibles o una persona revisora (D-SU-9) |

## 5. Supuestos a contrastar

| ID | Supuesto | Quién lo verifica |
|---|---|---|
| S-SU-1 | Bajar la lente de M-SOST a escala de lugar es coherente con su límite de rol | DH, con quien redactó M-SOST |
| S-SU-2 | La correspondencia de las ocho dimensiones con las 14 lecturas es la correcta | DH |
| S-SU-3 | La recomendación de la OMS de 300 m, y la superficie mínima de 0,5 ha, existen tal como circulan. No leí la parte de F-SU-3 donde estaría el indicador: la única copia que pude abrir llega hasta cerca de la página 20 de 80 | DH o persona revisora, con otra copia de F-SU-3 |
| S-SU-4 | Las cifras del PEC 2025 que resume F-SU-9 vienen de una lectura automática y el propio documento no cita fuente para varias | DH, con una lectura completa |
| S-SU-5 | De la Actualización del PEC 2026 (F-SU-10), la I-1 leyó cerca del 16 % del texto y solo los títulos de los programas de espacios verdes y arbolado. La I-2 pasó el resto por un resumen automático (ver S-SU-13) | DH |
| S-SU-6 | El registro puede vivir junto a `docs/sost/` | agent-vibe |
| S-SU-7 | La FAUD-UNSJ puede ser consultada. **No hice ninguna gestión ni hay acuerdo** | DH |
| S-SU-8 | La plataforma no recoge sexo ni edad de quienes reportan | agent-vibe |
| S-SU-9 | Las lecturas de la I-2 de F-SU-7, 13, 14 y 15 son resúmenes de una herramienta de lectura, no del texto leído directamente: pueden omitir o deformar | DH o persona revisora |
| S-SU-10 | D-PI-18 se refiere a «el estudio de la UNSJ» sobre superficies de menor absorción de calor. F-SU-13, según su resumen, mide la isla de calor y no superficies. No sé cuál es el estudio | DH |
| S-SU-11 | Una persona sin formación técnica completa las 21 filas del instrumento v0.1 en una visita razonable | DH, en el piloto |
| S-SU-12 | Ninguna norma ni consejo adoptó los parámetros que propone F-SU-15. Los autores dicen que pensaban llevarlos a organismos provinciales y no verifiqué si lo hicieron | DH o persona revisora |
| S-SU-13 | El PEC 2026 (F-SU-10) se leyó en seis tramos de unos 100.000 caracteres con resumen automático. Los nombres de áreas, los estados de programas y las páginas pueden estar mal y no los comprobé | DH |
| S-SU-14 | «Bloque», en los indicadores de UCI, es una unidad ya definida. No la encontré definida en `UCI-DIMENSIONES-EJES.md` | agent-vibe y DH |
| S-SU-15 | Los indicadores candidatos del Anexo D siguen sin ingesta en `main`: nacen vacíos y entran por la compuerta DL-7 | agent-vibe |

El contraste de S-SU-1 a 15 con el repo está en `INVENTARIO_SUPUESTOS_ESPACIOS_VERDES.md`: 1 confirmado, 2 parciales y 12 que no se pueden verificar leyendo código.

## 6. Qué leí y qué no verifiqué

**Leí:** los documentos de `docs/sost/` y `sostenibilidad.ts`; `UCI-DIMENSIONES-EJES.md`; el protocolo LIC-R2, entero en la I-2; los ADR-088 a 091 del Proyecto, y en la I-2 los de 089 a 091 de nuevo, completos. Las fuentes web del Anexo A las leí **por buscador, fragmentos y resúmenes automáticos**, no completas; cada una dice su estado de lectura. En la I-2 sumé lecturas dirigidas de F-SU-3, 7, 10, 13, 14 y 15 y registré F-SU-16, siempre mediadas por un resumen automático. En la I-3 no sumé lecturas de fuentes externas: leí, en solo lectura, `UCI-DIMENSIONES-EJES.md` y `ciudadInteligente.ts` en las partes que cita el Anexo D, y el contraste de los supuestos con el repo está en `INVENTARIO_SUPUESTOS_ESPACIOS_VERDES.md`.

**No verifiqué:**

- Ninguna cifra del Anexo A contra su documento primario ni contra otra fuente.
- La existencia, el texto ni la vigencia de normas locales de arbolado, riego, espacios públicos o patrimonio.
- Que los organismos nombrados existan con esas atribuciones hoy.
- El estado de los PR #1030 y #1031 (la API de GitHub no está habilitada en esta sesión).
- La cifra de 300 m ni la superficie de 0,5 ha: la copia de F-SU-3 que pude abrir termina antes del indicador, y las otras dos rutas que probé no dieron el PDF (otra copia que no cargó y una ficha del repositorio de la OMS sin enlace al documento).
- Ningún ítem de las herramientas de auditoría de F-SU-7 y F-SU-8, ni que el instrumento v0.1 se parezca o se diferencie de ellas.
- Que los parámetros de F-SU-15 se hayan adoptado en alguna norma.
- Los nombres de áreas municipales, los estados de programas y las páginas del PEC 2026: salen de un resumen automático.
- Que el instrumento (Anexo C) se complete en una visita corta, ni que dos personas contesten lo mismo: el piloto es solo un diseño.
- Nada de lo diseñado se ejecutó ni se probó con personas.
- Qué unidad es «bloque» en los indicadores de UCI: no la encontré definida en lo que leí (S-SU-14).
- Que la lista de indicadores de UCI sea completa para este tema, ni que los cuatro del Anexo D sigan sin ingesta en `main` (S-SU-15): leí, no ejecuté.
- Ninguna cifra de población: el Anexo D dice qué datos faltan y no los busca.
- Si los formularios y los textos libres piden sexo o edad (S-SU-8).

## 7. Fila para `docs/DECISIONES.md`

| ADR-093 | Sustentabilidad territorial, marco de investigación: lente de lectura por dimensión sin etiqueta de lugar ni índice; las referencias internacionales se citan y no se adoptan; registro de fuentes F-SU-n con estado de lectura (D-SU-1 a 3, iteración I-1). Iteración I-2 (D-SU-4 a 6): instrumento corto de observación v0.1 sin puntaje, diseño de un piloto de concordancia sin umbrales, referencias locales tratadas como las internacionales. Iteración I-3 (D-SU-7 a 9): orden propuesto de la agenda, mapa de datos de los indicadores candidatos de UCI sin cálculo y cierre | Continuación de ADR-092 y de M-SOST (épica #890). Reglas transversales: ADR-036, D-PI-7, D-PL-8, R15. Detalle en `ADR-093_SUSTENTABILIDAD_TERRITORIAL.md` | PROPUESTA — I-1 a I-3 ratificadas por la DH el 18-dic (lectura de «Ratifico vamos por I-2», «Ratifico vamos a i - 3» y «Si ratificado»); solo diseño y registro de fuentes; pendiente de conformidad R12 y de rótulo R9 |

---

## Anexo A. Registro de fuentes (borrador, todas «sin revisar»)

**Estados de lectura:** *parcial* = leí fragmentos o el resumen de la fuente primaria; *solo resumen* = leí una ficha o un resumen de terceros, no el documento. Desde la I-2, *parcial, por resumen automático* quiere decir que una herramienta de lectura resumió el documento según una pregunta mía: no vi el texto entero. **Ninguna está «completa».**

| ID | Fuente | Qué aporta (en mis palabras) | Alimenta | Lectura | Límites |
|---|---|---|---|---|---|
| F-SU-1 | OMS Europa (2017). *Urban green spaces: a brief for action* | Síntesis para quienes deciden, basada en una reunión de personas expertas convocada por la OMS. Define el espacio verde urbano como toda tierra urbana cubierta de vegetación, incluida la privada | Verde vivo, Estar; alcance (D-SU-2) | Parcial | Leí la ficha y fragmentos del PDF |
| F-SU-2 | OMS Europa. *Urban green space interventions and health: a review of impacts and effectiveness. Full report* | Las intervenciones para crear o mejorar espacios verdes urbanos dan resultados positivos de salud, sociales y ambientales, sobre todo en grupos de menor nivel socioeconómico; faltan estudios que midan salud y equidad; como factores de éxito señala la planificación multidisciplinaria, la participación comunitaria y la colaboración entre sectores | Estar, Cuidado | Solo resumen | Leí la ficha de la OMS y un resumen de Climate-ADAPT. El año no figura en lo que leí |
| F-SU-3 | OMS Europa (2016). *Urban green spaces and health* (80 p.) | Resume la evidencia de beneficios para la salud y evalúa indicadores relevantes; según su resumen, incluye un ejemplo de indicador de accesibilidad con una caja de herramientas metodológica. En su sección 2.1 dice que no hay una definición de espacio verde urbano aceptada por todos, y que la europea más usada es la de Urban Atlas | Llegar; D-SU-2 | Parcial | La copia que pude abrir llega hasta cerca de la página 20: **el indicador (sección 4, según el índice) y la caja de herramientas no los pude leer.** Posible fuente primaria de la cifra de 300 m; **no verifiqué que ahí figure** |
| F-SU-4 | Agencia Europea de Medio Ambiente (2022). *Who benefits from nature in cities?* | El acceso al verde público es desigual: en comunidades de menor nivel socioeconómico suele haber menos espacio verde y de menor calidad; una acción dirigida puede reducir la desigualdad. Menciona la recomendación de la OMS de residir a unos 300 m y que las pautas varían entre países | Llegar, lente de justicia (D-PL-18) | Parcial | Contexto europeo. Nada sobre Argentina |
| F-SU-5 | Konijnendijk, C. C. (2023). «Evidence-based guidelines for greener, healthier, more resilient neighbourhoods: introducing the 3–30–300 rule». *Journal of Forestry Research* 34:821–830 | Propone la regla 3–30–300 (ver D-SU-2) | Verde vivo, Llegar | Parcial | Es una propuesta de un investigador, no una norma. Leí el resumen y reseñas; de un estudio de aplicación en París, Aarhus y Velika Gorica solo vi un resumen |
| F-SU-6 | ONU-Hábitat y División de Estadística de la ONU. Metadatos del indicador ODS 11.7.1 (actualización del 1-mar-2021) | Define la meta 11.7 y el indicador de espacio abierto de uso público (ver D-SU-2) | Llegar; D-SU-2 | Parcial | Metadatos; no vi cifras de Argentina |
| F-SU-7 | Joseph, R. P. y Maddock, J. E. (2016). Comparación de cinco herramientas de auditoría observacional del entorno físico de los parques. *Preventing Chronic Disease* 13:160176 | Compara cinco herramientas de auditoría de parques (BRAT-DO, CPAT, EAPRS, PARA, POST). La confiabilidad entre observadores se reporta como porcentaje de acuerdo o como kappa, de moderada a buena según la herramienta; solo BRAT-DO tiene validez publicada. Recomiendan CPAT (28 ítems en cuatro secciones) y PARA para personas voluntarias de la comunidad, por rápidas y sencillas | Instrumento corto (D-SU-4 y D-SU-5; Anexo C) | Parcial, por resumen automático | **No leí los ítems de ninguna herramienta.** Pensadas para actividad física y para otro contexto. Los rangos de acuerdo que reportan **no son un valor esperado** para este instrumento. No se copian ítems |
| F-SU-8 | Meng, X. y Wang, M. (2022). Revisión comparativa de herramientas de auditoría de espacios abiertos públicos desde la actividad infantil. *Int. J. Environ. Res. Public Health* 19(20):13514 | Revisa 25 estudios y 11 herramientas de auditoría de espacios abiertos públicos desde la actividad infantil; CPAT y EAPRS aparecen como las más completas | Instrumento corto | Parcial | Foco en niñez |
| F-SU-9 | CoPESJ. *PEC Avance de Diagnóstico 2025*, secciones 2.2 (espacios verdes) y 2.3 (arbolado público) | Según la lectura automática: la Dirección provincial de Espacios Verdes gestiona el Parque de Mayo, el Eje Cívico y el anillo de Circunvalación; el municipio de Capital reporta 188 espacios verdes, el 10,6 % con riego presurizado y el resto con camiones cisterna. Hay más cifras de arbolado y acequias | Cuidado, Verde vivo (contexto, D-PI-10) | Parcial | **Cifras no verificadas: varias no citan fuente específica en el texto. Ninguna se usa.** Las páginas son las que dio el resumen |
| F-SU-10 | CoPESJ. *Actualización del PEC de la Ciudad de San Juan* (mayo 2026) | El diagnóstico menciona déficit de espacios verdes en Barrio Frondizi, más de 1.600 parcelas sin edificar y un banco de tierras. En el Eje Ambiente figuran los programas «Espacios verdes sostenibles» y «Gestión integral del arbolado público». **Pistas de la lectura de la I-2, sin cifras:** nombra una Dirección de Árbolado, una Dirección de Ambiente, un Consejo de Arbolado Público Municipal (en reestructuración) y un vivero municipal. Entre los programas figuran la remodelación de espacios verdes con criterios de accesibilidad y sostenibilidad (rampas, sendas, equipamiento adaptado, riego), nuevos espacios verdes y forestación (páginas 202 a 204, según el resumen); un **relevamiento de condiciones de accesibilidad de espacios públicos, en estado de proyecto** (p. 197); una actualización de la base de datos ambiental que incluiría el agua para riego de espacios verdes, en estado de idea (p. 207); y más equipamiento lúdico-deportivo en plazas (p. 216). Quienes participaron del foro pidieron refugios climáticos, mejor iluminación en plazas y zonas seguras ante sismos. **No encontré un inventario ni un censo de espacios verdes**; sí un conteo municipal de arbolado de 2022 | Contexto; campo «programa municipal relacionado» (D-PI-27); preguntas 1, 2 y 10 | Parcial, por resumen automático | Texto completo (626.000 caracteres) pasado en seis tramos de un resumen automático. **Páginas, nombres de áreas y estados de programas sin comprobar (S-SU-13); varios programas no nombran responsable.** Una persona revisora debe leer completos los que se vayan a citar |
| F-SU-11 | Tiempo de San Juan (15-mar-2026). Nota sobre la puesta en valor de las plazas históricas de la Capital | Declaraciones del secretario de Planificación de Capital sobre el Plan «Volvamos a las Plazas»: refuncionalización de espacios verdes, muros corpóreos iluminados, mejora de la iluminación y obras en las plazas Aberastain, Gertrudis Funes y Desamparados | Contexto de gestión; Memoria y lugar | Parcial | Son declaraciones oficiales, no datos. Fechas y montos no se usan |
| F-SU-12 | Tiempo de San Juan. Nota sobre pedidos de informe del Concejo Deliberante de Capital por la remodelación de tres plazas | **Uso: solo identificar organismos a consultar** (Consejo de Arbolado Público; Dirección de Patrimonio Cultural). Sin postura y sin usar su contenido político ni sus números | Cuidado, Memoria y lugar | Solo resumen | Que esos organismos existan con esas atribuciones está sin verificar (Anexo B, preguntas 2 y 8) |
| F-SU-13 | Papparelli, A., Kurbán, A. y Cúnsulo, M. (2011). «Isla de calor y ocupación espacial urbana en San Juan, Argentina: análisis evolutivo». *Cuadernos de Vivienda y Urbanismo* 4(7):110–120 | Mide la evolución de la isla de calor urbana del Gran San Juan entre 1995 y 2010, en una muestra de nodos, y la relaciona con la ocupación del área urbana. Según el resumen, no mide vegetación ni superficies, y sus autores dicen que siguen estudiando qué rasgos urbanos la producen | Ambiente y riesgos (calor) | Parcial, por resumen automático | Estudio local, no norma (D-SU-6). **No sé si es «el estudio de la UNSJ» que D-PI-18 menciona** (S-SU-10) |
| F-SU-14 | Kurbán, A. y Cúnsulo, M. (2015, a confirmar). «Estudio del efecto térmico de espacios verdes urbanos del árido con sensores remotos». *Hábitat Sustentable* 5(2):42–55 (INEAA, FAUD-UNSJ) | Con imágenes satelitales Landsat 5 TM estima el efecto de enfriamiento de 19 espacios verdes urbanos del Gran San Juan (casi todos plazas de tamaño parecido y dos parques). Encuentra un efecto medible, mayor en el Parque de Mayo, que depende de la cobertura de copas. Los autores dicen que hacen falta mediciones en el lugar | Verde vivo, Ambiente y riesgos | Parcial, por resumen automático | Estudio local, no norma (D-SU-6). Sin cifras. El resumen señaló fechas de imágenes algo inconsistentes: **a verificar** |
| F-SU-15 | Kurbán López, A. y Cúnsulo Grasso, M. (2017). «Confort térmico en espacios verdes urbanos de ambientes áridos». *Hábitat Sustentable* 7(1):32–43 | Evalúa el confort térmico, con el índice UTCI, en 19 espacios verdes del Gran San Juan en diciembre de 2014 (verano austral) y propone «parámetros mínimos»: superficie, cobertura de copas, proporción de césped y de solado, altura y volumen de los árboles y permeabilidad solar. Los autores dicen que pensaban llevarlos a organismos provinciales (código de edificación y consejo de arbolado) | Estar, Verde vivo | Parcial, por resumen automático | Estudio local, no norma (D-SU-6). **No verifiqué si los parámetros se adoptaron** (S-SU-12). Tensión con el agua local: D-SU-6 |
| F-SU-16 | Diario de Cuyo (9-nov-2021). Columna de opinión «Las nuevas zonas verdes y el medio ambiente» | Cita a quien dirigía Ambiente en la Secretaría de Ambiente y Servicios de la Municipalidad de Capital: se estaba haciendo un relevamiento de las superficies de los espacios verdes, para calcular su necesidad de agua | Verde vivo; preguntas 1 y 3 | Parcial, por resumen automático | Columna de opinión que repite una declaración de 2021: **una pista, no una evidencia.** No sé si el relevamiento se terminó ni si es público. Uso el cargo y no el nombre de la persona. El buscador devolvió otras notas de ese año con cantidades distintas de espacios verdes de Capital; no las leí enteras y no sé si cuentan lo mismo |

**Enlaces** (los verifiqué solo en el sentido de que los devolvió el buscador):

- F-SU-1: https://www.who.int/europe/publications/i/item/9789289052498
- F-SU-2: https://www.who.int/europe/publications/m/item/urban-green-space-interventions-and-health--a-review-of-impacts-and-effectiveness.-full-report
- F-SU-3: https://www.who.int/europe/publications/i/item/who-euro-2016-3352-43111-60341
- F-SU-4: https://www.eea.europa.eu/en/analysis/publications/who-benefits-from-nature-in-cities-social-inequalities-in-access-to-urban-green-and-blue-spaces-across-europe
- F-SU-5: DOI 10.1007/s11676-022-01523-z
- F-SU-6: https://unstats.un.org/sdgs/metadata/files/Metadata-11-07-01.pdf
- F-SU-7: https://www.cdc.gov/pcd/issues/2016/16_0176.htm (DOI 10.5888/pcd13.160176)
- F-SU-8: https://www.mdpi.com/1660-4601/19/20/13514
- F-SU-9: https://planestrategico.sanjuan.gob.ar/wp-content/uploads/2025/10/PEC-Avance-de-Diagnostico-2025.pdf
- F-SU-10: https://planestrategico.sanjuan.gob.ar/wp-content/uploads/2026/06/PEC-Documento-final-Capital.pdf
- F-SU-11: https://www.tiempodesanjuan.com/san-juan/la-fisonomia-la-capital-sanjuanina-se-transforma-la-puesta-valor-sus-plazas-historicas-n425385
- F-SU-12: https://www.tiempodesanjuan.com/politica/la-oposicion-del-concejo-capital-presento-pedidos-informes-la-historica-remodelacion-las-plazas-n431031
- F-SU-13: https://revistas.javeriana.edu.co/index.php/cvyu/article/download/5573/4399
- F-SU-14: https://revistas.ubiobio.cl/index.php/RHS/article/download/1932/1993/6914
- F-SU-15: https://dialnet.unirioja.es/descarga/articulo/6045648.pdf (DOI 10.22320/07190700.2017.07.01.04)
- F-SU-16: https://diariodecuyo.com.ar/columnasdeopinion/Las-nuevas-zonas-verdes-y-el-medio-ambiente-20211109-0100.html

**No registradas a propósito:** dos fuentes secundarias donde vi la cifra de «0,5 ha a 300 m». Se anotan acá y no como evidencia (D-SU-3, regla final).

## Anexo B. Agenda de investigación (propuesta, sin numerar como decisiones)

Cada pregunta dice qué dimensión de ADR-092 alimenta, qué evidencia haría falta y quién podría tenerla. **«Quién la tiene» es a confirmar en todos los casos.** Lo que se puede hacer sin pedirle nada a nadie es lectura de documentos públicos.

| # | Pregunta | Dimensión | Evidencia necesaria | Quién podría tenerla | Se puede hacer ya |
|---|---|---|---|---|---|
| 1 | ¿Existe un inventario oficial de espacios verdes y quién es responsable de cada uno? | Cuidado; ancla de todo el perfil | Listado del organismo, con norma, licencia y vigencia | Municipalidad de Capital (la Secretaría de Ambiente y Servicios, según F-SU-16, a confirmar que siga con ese nombre); Dirección provincial de Espacios Verdes (F-SU-9) | Parte de lo que ya figura como averiguación de la DH («responsable de cada plaza o parque», ADR-091, §7). Pistas de la I-2: F-SU-16 habla de un relevamiento de superficies, y el PEC 2026 no muestra un inventario, pero sí un conteo de arbolado de 2022 (F-SU-10, sin verificar) |
| 2 | ¿Qué dice la norma de arbolado público, plantación y riego, y quién autoriza? | Verde vivo | Ordenanzas y leyes vigentes, con cita, versión y vigencia | Concejo Deliberante; organismos que nombran F-SU-11 y F-SU-12; Dirección de Árbolado, Dirección de Ambiente y Consejo de Arbolado Público Municipal, que nombra F-SU-10 (resumen automático, sin comprobar) | Búsqueda de normas publicadas, sin interpretarlas |
| 3 | ¿Cómo se riegan hoy los espacios verdes de Capital, frente a lo que dicen el PEC 2025 y el de 2026? | Verde vivo | Datos del organismo sobre riego; observaciones de riego (D-PL-49) | Municipalidad de Capital; F-SU-16 menciona un relevamiento de superficies para calcular la necesidad de agua | Registrar qué riego se observa, sin caudales ni turnos |
| 4 | ¿Qué se sabe del calor urbano y del confort en espacios verdes del Gran San Juan? | Ambiente y riesgos; Estar | Estudios de la FAUD-UNSJ (F-SU-13 a 15), leídos completos | FAUD-UNSJ (INEAA) | Los tres artículos pasaron por un resumen automático en la I-2 (hallazgos en D-SU-6 y S-SU-10). Falta leerlos completos. Una consulta a la FAUD es una opción; no hay gestión hecha |
| 5 | ¿Dos personas que observan el mismo sector contestan lo mismo con el instrumento corto? | Todas, salvo Cuidado y Memoria y lugar | Piloto de concordancia (D-SU-5) | Vecinos de un nodo, con consentimiento | Solo el diseño del piloto, ya hecho en la I-2. La lista cerrada de reportes se mira en la alfa por otro camino |
| 6 | ¿Qué datos hacen falta para calcular los indicadores de UCI relacionados (superficie verde, espacio público y percepción)? | Todas | Mapa de datos necesarios por indicador | UCI; fuentes oficiales de población | Armar el mapa de datos; no calcular nada. Hecho en la I-3 (Anexo D) |
| 7 | ¿Las ocho dimensiones y la lista cerrada sirven en parajes y en espacios que no son una plaza urbana? | Todas | Conversaciones y prueba en un nodo no capitalino | Vecinos de nodos como Iglesia o Caucete | Nada hasta la alfa |
| 8 | ¿Cómo se registra el valor patrimonial de una plaza sin juzgarlo? | Memoria y lugar | Listados patrimoniales oficiales, con cita | Dirección de Patrimonio Cultural u organismo equivalente (a confirmar) | Averiguar si existe un listado público |
| 9 | ¿Qué métodos de participación permiten leer la luz de noche y la seguridad percibida de un espacio sin pedirle a nadie que salga de noche? | Luz de noche; Cuidado | Métodos publicados y evaluados, con cita. No asumo que existan ni que sirvan | Equipos de extensión universitaria y organizaciones con experiencia (a confirmar); literatura | Buscar y leer, sin adoptar nada |
| 10 | ¿Qué hace la Municipalidad en accesibilidad de espacios públicos y cómo se coordina con la lente de accesibilidad de la plataforma (D-PL-59 a 62)? | Llegar | El «relevamiento de condiciones de accesibilidad de espacios públicos» que el PEC 2026 lista como proyecto (F-SU-10): si existe, su método y su estado | Municipalidad de Capital (área a confirmar) | Leer esa sección con una persona revisora. La consulta, si la DH la quiere, la hace ella |

**Pregunta 5.** El diseño del piloto está en D-SU-5 y se aplica al instrumento del Anexo C, no a la lista cerrada de reportes: la I-1 lo había pensado para la lista cerrada y la I-2 lo corrigió. La bibliografía (F-SU-7) informa confiabilidad entre observadores de moderada a buena en herramientas de otro contexto: no sirve como valor esperado para este instrumento. No fijo cifras.

## Anexo C. Instrumento corto de observación del espacio verde, versión 0.1 (borrador)

Es una propuesta de redacción para pantalla de celular y para papel. **Nadie lo probó.** Cada fila es una idea, las respuestas son cerradas y «no pude ver» está siempre. Las reglas están en D-SU-4.

**Encabezado de la visita**

| Campo | Qué se pide | Nota |
|---|---|---|
| Espacio | De la lista de espacios conocidos, o «no está en la lista» | ADR-092, D-EV-2 |
| Qué recorrí | El espacio entero, o un sector: juegos, deporte, estar o sombra, circulación o accesos | D-PN-8. «No hay» vale para lo que se recorrió (D-PI-12) |
| Fecha | Se completa sola o se escribe | Sin fecha no cuenta (LIC-R2) |
| Momento | Mañana, tarde o noche | Las filas de luz de noche solo valen de noche (ADR-092, D-EV-7) |
| Canal | Web, papel, WhatsApp o con mediador | ADR-092, D-EV-3 |
| Rol | Vecina o vecino; mediadora o mediador; practicante acreditado | **Nunca el nombre.** El alias se guarda solo con consentimiento (ADR-092, D-EV-1) |
| Versión | v0.1 | Sin versión no se pueden comparar visitas (LIC-R2) |

**Respuestas que se repiten en la tabla.** **H** («¿hay?»): hay; no hay, según lo que recorrí; no pude ver. **E** («¿cómo está?», D-PI-12): funciona; con problemas; no funciona; no sé. **C** («¿es continuo?», D-PI-11): continuo; cortado; no sé.

**«¿Qué barrera ves?»** Se puede marcar en cualquier fila, con varias opciones a la vez. Cada una sale de un ejemplo de D-PL-59 y pregunta qué hay, no a quién le afecta: escalón, cordón o desnivel; falta rampa o la rampa no conecta; poco ancho para pasar; solado roto o irregular; obstáculo sin aviso; borde sin referencia (no se distingue dónde termina el camino); señal confusa o recorrido sin referencias; aviso solo sonoro; poca luz; falta dónde descansar; otra (describila); **nada que yo vea**; **no sé**.

**Casilla «hay riesgo ahora».** También en cualquier fila. Si se marca, esa observación se deriva y no entra al ciclo de propuestas (ADR-092, D-EV-1, regla 2).

**Parte A. Los 17 elementos de D-PI-7**

| # | Elemento | Dimensión (ADR-092, D-EV-5) | Qué se pregunta | Respuestas | Límite |
|---|---|---|---|---|---|
| 1 | Senda o vereda | Llegar | ¿Hay una senda o vereda para recorrer el espacio? ¿Es continua? | H y C | Sin medidas ni materiales (D-PL-34 y 38) |
| 2 | Rampas | Llegar | ¿Hay rampa donde hay escalón o cordón? ¿Cómo está? | H y E | Sin medir pendientes ni anchos (D-PL-34 y 38) |
| 3 | Cruces demarcados | Llegar | En los accesos, ¿hay cruces demarcados? ¿Cómo están? | H y E | Solo accesos y borde (D-PN-9). No dice si el cruce es seguro (D-PI-5) |
| 4 | Bicisenda o ciclovía | Llegar | ¿Hay bicisenda? ¿Es continua? | H y C | No recomienda recorridos como seguros (D-PI-5) |
| 5 | Estacionamiento de bicicletas | Llegar | ¿Hay dónde dejar bicicletas? ¿Cómo está? | H y E | |
| 6 | Sombra | Estar | A la hora de esta visita, ¿hay sombra donde la gente se sienta o juega? | H | Sombra observada, no calculada (D-PL-44). Una visita da un solo momento: se completa con otras (D-PI-6) |
| 7 | Asientos | Estar | ¿Hay dónde sentarse? ¿Cómo están? | H y E | Un asiento roto es mantenimiento y no genera ficha de solución (ADR-092, D-EV-6) |
| 8 | Refugios | Estar | ¿Hay algún lugar techado para protegerse del sol o de la lluvia? ¿Cómo está? | H y E | |
| 9 | Iluminación peatonal | Luz de noche | a) ¿Hay luminarias en el sector? b) ¿Alguna está tapada por un árbol o una estructura? c) De noche, ¿funcionan? d) De noche, ¿alcanzan a iluminar la senda? | a) H. b) Sí; no; no sé. c) Sí; algunas; no; no pude ver. d) Sí; en parte; no; no pude ver | c y d solo de noche y solo si ya estabas ahí por tu propia razón (ADR-092, D-EV-7). No dice si hay más o menos seguridad (D-PL-55). Una copa que tapa una luz se deriva, sin propuesta de poda (D-PL-58) |
| 10 | Puesto de agua | Estar | ¿Hay bebedero o canilla? ¿Sale agua? | H. Sale agua: sí; no; no probé | No se pregunta ni se afirma si es potable (D-PI-7) |
| 11 | Baño público | Estar | a) ¿Hay baño público? b) ¿Estaba abierto cuando pasaste? c) ¿Se puede entrar sin escalón? | a) H. b) y c) sí; no; no sé | Sin fotos del interior ni de personas (D-PI-7). El horario lo informa el organismo (ADR-092, D-EV-9) |
| 12 | Juegos infantiles | Hacer | ¿Hay juegos infantiles? ¿Ves alguna rotura? | H. Roturas: sí (cuál); no vi; no sé | «No vi roturas» no quiere decir que sea seguro: la plataforma no evalúa la seguridad (D-PI-7 y 14). Una rotura peligrosa se marca «hay riesgo ahora» |
| 13 | Juegos inclusivos | Hacer | ¿Hay algún juego pensado para que jueguen niñas y niños con discapacidad? | H, y «no sé reconocerlo» | Se reconocen con dificultad: a probar (ADR-092, S-EV-15). Sin acceso accesible no sirven (D-PN-12) |
| 14 | Espacio deportivo | Hacer | ¿Hay cancha, playón o pista? ¿Cómo está? | H y E | No evalúa seguridad ni superficie. Sin horarios ni turnos (ADR-092, D-EV-9) |
| 15 | Equipamiento de ejercicio | Hacer | ¿Hay aparatos para hacer ejercicio? ¿Cómo están? | H y E | Igual que la fila 14 |
| 16 | Señalización | Llegar | a) ¿Hay carteles con el nombre del espacio, las entradas o los recorridos? b) ¿Se leen? c) ¿Se entienden? | a) H. b) sí; en parte; no. c) sí; no sé | Solo orientación: no se registran carteles de prohibición ni de normas de uso (ADR-092, D-EV-9; D-PN-11) |
| 17 | Información de recorridos | Llegar | ¿Hay un plano o mapa del espacio con los recorridos? ¿Cómo está? | H y E | Igual que la fila 16 |

**Parte B. Cuatro filas que no son de la lista de D-PI-7**

| # | Elemento | Dimensión | Qué se pregunta | Respuestas | Límite |
|---|---|---|---|---|---|
| 18 | Árboles | Verde vivo | a) ¿Hay árboles? b) ¿Ves alguno que parezca seco, con ramas que molestan, o caído o con riesgo de caer? | a) H. b) parece seco; ramas que molestan; caído o con riesgo de caer; nada que vea; no sé | «Parece seco» es lo que se ve, no un diagnóstico (D-PL-52). Caído o con riesgo de caer se marca «hay riesgo ahora» y se deriva (D-PL-45). No genera propuesta de poda ni de extracción |
| 19 | Riego | Verde vivo | ¿Cómo llega el agua a las plantas? | Acequia activa; acequia tapada; otra vía; sin riego visible; sin dato | Sin caudales ni turnos (D-PL-49). Reabrir acequias queda afuera |
| 20 | Agua acumulada | Ambiente y riesgos | a) ¿Hay agua acumulada o barro? b) ¿De dónde parece venir? | a) H. b) lluvia; riego o acequia desbordada; pérdida de agua visible; no sé | No se culpa a nadie ni se infieren causas (D-PI-15 y 16). Una pérdida de agua de la red o agua dentro de viviendas se deriva |
| 21 | Basura y cestos | Ambiente y riesgos | a) ¿Hay basura acumulada? b) ¿Hay cestos? c) ¿Están rotos? | a) sí; no; no sé. b) H. c) E | Residuos peligrosos y quema se marcan «hay riesgo ahora» y se derivan (D-PN-3). No se registra quién dejó la basura |

**Cuentas.** 17 filas de la parte A más 4 de la parte B son 21. Por dimensión: Llegar 7 (filas 1 a 5, 16 y 17), Estar 5 (6, 7, 8, 10 y 11), Hacer 4 (12 a 15), Luz de noche 1 (fila 9), Verde vivo 2 (18 y 19) y Ambiente y riesgos 2 (20 y 21). El «X de Y» de ADR-092, D-EV-5, regla 1, usa solo las filas de D-PI-7, y las de la parte B se muestran aparte.

**Qué se hace con las respuestas.** Nada nuevo: siguen las reglas de ADR-092, D-EV-3 a 5 (agregados desde 5 vecinos, respaldo desde 3, sin puntaje ni orden entre espacios).

**Pendiente.** Redacción en palabras del barrio para cada canal; una versión corta para WhatsApp y papel (ADR-092, S-EV-5); y revisión con personas de los grupos de D-PL-59 (D-PL-61), que por ahora no la tiene.

## Anexo D. Mapa de datos de UCI y orden propuesto de la agenda (I-3)

### Parte 1. Mapa de datos de los indicadores candidatos de UCI relacionados

Fuente: `docs/uci/UCI-DIMENSIONES-EJES.md` (v0.1, 6-dic-2026; épica #829, slice UCI-R3 #832) y `DIMENSIONES_UCI` en `apps/web/src/lib/ciudadInteligente.ts`. Los indicadores candidatos nacen `null` (`sin_ingesta`), entran por la compuerta DL-7 con fuente acreditada y cada uno es una declaración con fuente. **Acá no se calcula nada.**

| Indicador candidato | Eje de UCI | Datos que harían falta | Qué aporta lo diseñado | Qué no puede aportar |
|---|---|---|---|---|
| «superficie verde por habitante» | Ambiente: ecología urbana y resiliencia | (1) La superficie de cada espacio verde, con fuente y fecha: hoy no hay polígonos ni un campo de superficie en la ficha (ADR-092, §3, hallazgo 4). (2) Qué cuenta como espacio verde: la OMS lo define amplio, con vegetación privada (F-SU-1), y D-PI-6 deja afuera los baldíos privados. (3) La población de la unidad territorial, de una fuente oficial a confirmar | La lista de espacios (D-EV-2), con tipo, fuente y fecha | La superficie: si la DH la quiere en la ficha, es una decisión aparte. Tampoco un valor por espacio ni un orden entre unidades |
| «metros cuadrados de espacio público por habitante» | Planeamiento urbano: espacio público | (1) La superficie de espacio público, que es más amplia que la verde: qué entra lo define la DH. (2) La población de la unidad | Nada por ahora | Una comparación con el indicador 11.7.1 de la ONU: según F-SU-6 mide otra cosa, la proporción del área edificada que es espacio abierto de uso público |
| «percepción declarada por bloque» | Desarrollo humano: seguridad | Declaraciones con consentimiento (Ley 25.326, ADR-027), con un mínimo de 5 personas distintas (ADR-069). La unidad «bloque» no la encontré definida (S-SU-14) | La opción 16 de ADR-092 (D-EV-3 y D-EV-7): percepción **del lugar**, con motivos cerrados, agregada desde 5 vecinos | Percepción por perfil de usuaria, porque no se recogen sexo ni edad (S-SU-8). Tampoco una percepción «por bloque»: la del ADR-092 es por espacio |
| «protocolo de alerta vigente» | Ambiente: ecología urbana y resiliencia | Un documento de un organismo, con fuente, versión y vigencia, cargado por una persona | Nada diseñado lo alimenta. El perfil muestra el punto de encuentro sísmico solo si lo da una fuente oficial (D-EV-5) | Que la plataforma elabore o avale un protocolo (`LIMITE_DE_ROL`) |

**Qué preguntas de la agenda tocan un indicador.** Solo tres. La 1 (el listado condiciona los dos indicadores por habitante), la 6 (este anexo) y la 9 (la percepción). Las otras siete no alimentan ninguno directamente: sirven a las fichas, no a UCI.

### Parte 2. Orden propuesto de la agenda (la ordena la DH)

| Orden | Pregunta del Anexo B | Por qué en ese lugar | Qué necesita |
|---|---|---|---|
| 1 | 1. Inventario de espacios verdes y responsable | Destraba la lista de espacios (D-EV-2) y los dos indicadores por habitante | Averiguación de la DH y lectura de documentos públicos |
| 2 | 2. Norma de arbolado, plantación y riego | Completa «requisitos» y «quién decide» de las fichas 5, 6 y 7 | Buscar normas publicadas, sin interpretarlas |
| 3 | 10. Accesibilidad municipal de espacios públicos | Evita duplicar o contradecir un relevamiento que el PEC 2026 lista como proyecto (F-SU-10) | Lectura con una persona revisora |
| 4 | 6. Datos de UCI | Hecha en esta iteración (parte 1) | Nada más |
| 5 | 5. Piloto de concordancia | El diseño está hecho; falta elegir nodo y espacios, y la persona revisora | La DH y la persona revisora técnica |
| 6 | 3. Riego actual | Alimenta las fichas 6 y 7; depende de la 1 | Datos del organismo |
| 7 | 4. Calor urbano y confort | Pide leer completos F-SU-13 a 15 | Copias legibles o persona revisora |
| 8 | 8. Valor patrimonial | Ver si existe un listado público | Averiguación |
| 9 | 9. Métodos para la luz de noche y la seguridad percibida | Literatura, sin adoptar nada | Búsqueda y lectura |
| 10 | 7. Parajes y espacios no urbanos | Espera a la alfa | Un nodo no capitalino |
