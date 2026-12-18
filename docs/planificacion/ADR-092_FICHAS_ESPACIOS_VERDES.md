# ADR-092 (propuesto) — Fichas de reporte, problema y solución para espacios verdes, plazas y parques

| | |
|---|---|
| Estado | PROPUESTO. I-1 a I-3 (D-EV-1 a 16, §4 a §4 ter) ratificadas por la DH el 18-dic, con la fuente del listado de espacios todavía abierta (R9: ratifica la Dirección Humana) |
| Fecha | 18-dic-2026 |
| Autor | Claude (diseño y auditoría). Conformidad técnica R12 pendiente de agent-vibe |
| Número | A confirmar por agent-vibe. En `main @ bb885ef` el último ADR de `docs/DECISIONES.md` es el 085 y el de `REGISTRO_ADRS_RATIFICADOS.md` es el 087. Los ADR-089 a 091 viajan en los PR #1030 y #1031 y el 088 no figura en ninguno de los dos: este queda como «siguiente libre», sujeto a que Vibe confirme la secuencia |
| Base | ADR-089 (D-PL-1 a 78), ADR-090 (D-PI-1 a 28), ADR-091 (D-PN-1 a 12), M-SOST (`docs/sost/`), LIC-R2, `DISENO_CIERRE_DEL_CICLO.md`. Lectura de `main @ bb885ef` |
| Alcance | Solo diseño. 0 rutas, 0 contratos, 0 migraciones. Implementación posterior al go/no-go del 31-ene-2027 y a la ronda alfa |
| Tope P-5 | No suma problemáticas: desarrolla la 4 (verde de proximidad) con las fichas que ADR-090 y ADR-091 dejaron pendientes |

**Resumen de la iteración.** Define la cadena **reporte → problema → solución** para plazas y parques (D-EV-1 a 6): cómo se ancla un reporte, qué lleva, cómo se deriva el problema, cómo se lee un espacio en ocho dimensiones **sin índice** y qué lleva una ficha de solución, con un campo nuevo («efectos cruzados»). La **I-2** (D-EV-7 a 11, §4 bis) amplía la luz de noche y el ruido a plazas y parques, fija los límites de baños, espacio deportivo y señalización, trae el primer lote de 12 fichas de solución y las etapas y conflictos de un paquete en un espacio verde. La **I-3** (D-EV-12 a 16, §4 ter) trae las diez pantallas, cómo se leen los vacíos y las fuentes, el primer corte sin lista de espacios y el cierre. El marco de investigación está en el ADR-093.

## 1. Resolución de la DH y lectura de la petición

Petición del 18-dic-2026, por dictado, copiada como llegó, con sus errores de transcripción: «Vamos a continuar luego de un análisis generañ y especifico del repositorio continuamos con el diseño de fichas de reportes orobles solución sobre espacios verdes, plazas, y parques, evaluando multidemensionalmente para la mejora en el desarrollo local y territoriial. Con los adr siguientes continuamos con la planificación en adr de diseño e investigación en sustentsbilidad territorial. Misma lógica que las anterio ñr sesión. Proceso iterativo.»

Cómo la leí. Si alguna lectura no es la tuya, se corrige antes de ratificar:

| Frase | Lectura |
|---|---|
| «fichas de reportes orobles solución» | Fichas de **reporte, problema y solución**. La transcripción dice «orobles»; leí «problemas» |
| «análisis general y específico del repositorio» | Ya hecho antes de redactar: `main @ bb885ef`, los PR #1030 y #1031 y los documentos del Proyecto. Resumen en la §3 |
| «evaluando multidimensionalmente» | **Perfil por dimensión, con evidencia y «sin dato». No es un índice ni un puntaje.** Un índice chocaría con ADR-036 (sin ranking), D-PL-17 y D-PL-19 (sin puntaje total ni ranking entre lugares) y D-PI-12 (sin nota ni comparación entre plazas). Si querés un índice, hay que decirlo y abrir una decisión aparte |
| «para la mejora en el desarrollo local y territorial» | La mejora se registra como cambio **verificado** en una dimensión, con fecha (D-PI-25), nunca como diferencia de puntaje |
| «ADR de diseño e investigación en sustentabilidad territorial» | Dos ADR: este (diseño de las fichas) y el ADR-093 (**marco** de investigación: qué se investiga, con qué evidencia y con qué límites; no es un informe de investigación terminado) |
| «misma lógica… proceso iterativo» | Decisiones numeradas, tabla «Para la DH», ratificación por chat y siguiente iteración. Al 18-dic: I-3 redactada |

## 2. Lo ya decidido que esta iteración no reabre

| Tema | Decisión vigente | Qué hace este ADR con ella |
|---|---|---|
| Lugar, escalera y formas de unidad | D-PI-1 a 4 | La usa tal cual: el espacio verde es punto o polígono de la capa 2 |
| Ficha del espacio verde | D-PI-6: identidad, componentes, sombra y arbolado, agua y riego, accesibilidad, uso; baldíos privados fuera | No la cambia: le agrega la cadena reporte → problema → solución y las dimensiones (D-EV-5) |
| Equipamiento y sus límites | D-PI-7 y D-PI-14: el agua no se afirma potable; baños sin fotos del interior; la seguridad de un juego no la evalúa la plataforma | Los repite en la ficha de reporte (D-EV-3) |
| Componentes con estado | D-PI-11 y D-PI-12: sin nota, sin estrellas, sin comparación entre plazas | Los usa como lenguaje de estado |
| Sectores, accesos, usos, paquete | D-PN-8 a 12 | Los usa como anclaje (D-EV-2) |
| Sombra, arbolado y riego | D-PL-42 a 53, con D-PL-45 (sin poda, extracción ni especies), D-PL-48 (sin fuente de agua confirmada se publica, no se eleva) y D-PL-49 (riego observado; reabrir acequias queda fuera) | Los hereda toda ficha que toque verde |
| Seguridad percibida | D-PL-3: solo reporte y agregado desde 5 vecinos, sin índice ni color de «riesgo» | La extiende a espacios verdes, a confirmar por la DH (D-EV-3) |
| Respaldo y privacidad | D-PL-14 (3 vecinos distintos para «con respaldo vecinal») y ADR-069 (mínimo 5 para mostrar un número) | Se aplican sin cambios |
| Ficha de intervención | D-PL-6 a 9; D-PL-60 (efecto sobre el acceso), D-PL-61 y 62 | La reusa y agrega un campo (D-EV-6) |
| Mantenimiento y mejora | D-PL-57: la luminaria que existía y no funciona es mantenimiento (flujo de reportes); la mejora es propuesta | Se aplica por analogía a todo componente (D-EV-6) |
| Derivación de riesgos | D-PL-45, D-PL-75, D-PN-3, D-PI-16 | Se aplica: el riesgo inmediato no entra al ciclo (D-EV-1) |
| Paquete y convergencia | D-PI-23 a 26 | Es una de las tres formas de «evaluar multidimensionalmente» (D-EV-5) |
| IA | D-PL-27: lee, ordena, resume y redacta borradores rotulados | Se aplica |
| Cierre con confirmación vecinal | `DISENO_CIERRE_DEL_CICLO.md` (propuesta): evidencia sí, sello del moderador | Se enlaza sin cambiarlo; la comunidad corrobora y nunca verifica (R15) |

## 3. Lo que leí en el repo (`main @ bb885ef`) y qué implica

| # | Hallazgo | Dónde | Implicancia |
|---|---|---|---|
| 1 | `reportes` guarda solo puntos (`geometry(Point,4326)`). Tiene `subnodo_key`, `dominio` (9 valores, entre ellos `espacio_publico` y `clima_ambiente`), `tipo` (N3 de la taxonomía VIG-000, opcional), `canal_ingreso` (web, papel, whatsapp, presencial), `precision` (gps, referencial, aproximado), `riesgo_inmediato`, `observado_en`, `cluster_key` y `relevamiento`; además `categoria`, `descripcion` libre y `estado` (received, evaluating, in_progress, resolved, descartado) | `packages/db/prisma/schema.prisma` (modelo `reportes`) | La ficha de reporte puede viajar por el canal que ya existe y debe poder completarse por los cuatro canales. El dominio `espacio_publico` ya tiene la palabra clave de WhatsApp «PLAZA». El `estado` del reporte lo mueve la gestión: el problema derivado no agrega estados (D-EV-4) y «resolved» no equivale a «mejorada» (D-PI-25) |
| 2 | `relevamiento` es el canal v1 del **practicante acreditado** (LIC-R2): cuatro dimensiones fijas (funcional, seguridad, confort, destino), en texto, «jamás puntajes». El precedente para sumar un frame es una clave opcional en el alta: sin ella la fila queda como reporte legacy (VIG-011, LIC-R3) | `packages/contracts/src/index.ts` (`PracticaDimensionesSchema`, `ReportePracticaAltaSchema`) | No está pensado para el reporte de un vecino ni para ocho dimensiones. El reporte vecinal de un espacio verde no tiene hoy dónde guardar espacio, sector, componente y estado (supuesto S-EV-1) |
| 3 | `cluster_key` agrupa por mismo dominio y categoría, a unos 500 m y dentro de 90 días | `schema.prisma` (comentario del campo) | Dentro de una plaza no distingue sector ni componente: para derivar el problema hace falta agrupar por espacio, sector y componente |
| 4 | No hay inventario de espacios verdes, ni polígonos, ni sectores, ni componentes: `features` y `activos` son de tipo punto. `corredor_hitos` admite los tipos «plaza» y «parque» como hitos puntuales. El seed de Capital carga dos, sin coordenadas: Parque de Mayo y Plaza de Desamparados | `schema.prisma`; `CorredorHitoTipoSchema`; `seed-corredores-capital.sql` | Define D-EV-2. No verifiqué cuántos hitos de ese tipo hay en la base más allá del seed |
| 5 | Categorías de `espacio_publico` en el contrato: `street_lighting`, `sidewalk_condition`, `plaza_furniture`, `waste_dumping`, `tree_damage`, `stray_animals`, `noise_dust_nuisance`. Los seeds usan además `missing_shade_trees`, `insufficient_lighting`, `accessibility`, `sewer_drainage`, `active_mobility_risk` y `bus_stop_issue`. No hay categoría de riego, bebedero ni baño | `AMC_CATEGORIAS_POR_DOMINIO` en `index.ts`; `seed*.sql` | Define la lista cerrada de D-EV-3 y qué categorías serían nuevas |
| 6 | La tabla `pedidos` existe (bloques A a E, destinatario, plazo, estado, `evidencia_cluster_keys`) | `schema.prisma` | Corrige el supuesto de que no existe un «pedido a organismo». D-PL-23 ya prevé que, si existe, ese vínculo se decide aparte: no lo decido acá |
| 7 | M-SOST ya lee el verde a escala de nodo: `MATRIZ_VERDE` (arbolado de calle, corredor de canal, borde perimetral, pulmón interno) y `ETIQUETAS_CONECTIVIDAD_VERDE` (continua, discontinua, aislada, sin dato). `LIMITE_DE_ROL`: documenta, no regula ni certifica. Las anclas de San Juan están todas `unverified` | `docs/sost/`; `apps/web/src/lib/sostenibilidad.ts` | Este ADR no crea otra lente: baja la existente a escala de espacio (D-EV-5; ADR-093) |
| 8 | Relevamiento por dimensiones sin puntaje global, con la regla «X de Y tramos relevados» | `docs/nodes/capital/LIC-R2-PROTOCOLO-ACCESIBILIDAD.md` | Es el patrón de forma que sigue el perfil de D-EV-5 |
| 9 | Los indicadores candidatos de UCI «nacen `null`»: entre ellos «superficie verde por habitante» y «metros cuadrados de espacio público por habitante» | `docs/uci/UCI-DIMENSIONES-EJES.md` | Ninguno puede calcularse hoy (faltan polígonos y población): no se inventan |
| 10 | El directorio ya tiene `cat-espacio-civico` «Plazas, Parques y Ejes Peatonales» con subcategorías Plaza departamental, Parque urbano, Paseo peatonal y Corredor verde | `packages/contracts/src/directoryTaxonomy.ts` | Vocabulario de tipo de espacio existente: se reusa |
| 11 | La semilla `seed-f-cap-102` («Plaza 25 de Mayo — mobiliario en buen estado») figura con `estado='verified'`, `fuente_label='Ilustrativa · inventario institucional'` e `is_synthetic=true` | `packages/db/prisma/seed.sql` | Un registro «verificado» cuya fuente dice «ilustrativa» contradice R15. No lo toco: lo señalo para agent-vibe |

## 4. Decisiones de esta iteración (I-1)

### D-EV-1. Tres fichas encadenadas: reporte → problema → solución

| Ficha | Qué es | Quién la origina | Qué no es |
|---|---|---|---|
| **Reporte** | Lo que una persona observó en un espacio, sector o componente, con fecha | Una vecina o un vecino, o una persona mediadora. El alias (`reportado_por`) se guarda solo con consentimiento | No es un reclamo formal ni una denuncia |
| **Problema** | Lectura derivada de uno o más reportes o relevamientos sobre el mismo espacio, sector y componente | Se **deriva**: nadie la escribe. La IA puede redactar su resumen como borrador rotulado (D-PL-27) | No es un veredicto, una prioridad ni una nota |
| **Solución** | Ficha del catálogo de intervenciones (D-PL-6) y, si alguien la arma, propuesta con el ciclo de D-PL-11 a 26 | La persona revisora del catálogo; la propuesta, quien la arma | No es una obra comprometida: «propuesta, no compromiso» |

Reglas de la cadena:

1. Un reporte puede existir sin problema (todavía no alcanza el respaldo) y un problema puede existir sin solución («sin propuesta todavía»). **Una solución no se publica sin un problema derivado que la origine.** El problema sale de reportes o de un relevamiento, por ejemplo «no hay, según lo relevado» (D-PI-12).
2. **Los riesgos inmediatos se derivan y no entran al ciclo de propuestas** (derivación sin ciclo, como en D-PL-45 y 75). El reporte queda registrado y marcado como derivado. Son: árbol o rama en riesgo de caída (D-PL-45), cables o estructuras en riesgo (D-PL-75), residuos sanitarios o peligrosos, animales muertos y quema (D-PN-3), pérdidas de agua y emergencias (D-PI-16) y las roturas visibles de un juego, que se registran y se derivan (D-PI-7). La pantalla indica el canal (a confirmar) y la plataforma no promete respuesta.
3. Ninguna ficha de la cadena lleva puntaje, prioridad automática ni orden entre espacios (ADR-036, D-PL-19). Entre problemas del mismo espacio: orden por fecha y lectura por criterios visibles (D-PL-17 y 18).

### D-EV-2. Anclaje de un reporte y listado de espacios

Un reporte se ancla en tres niveles, de mayor a menor: **espacio › sector (D-PN-8) › componente (D-PI-7)**. El punto del reporte sigue siendo un punto, como hoy.

No hay inventario de espacios verdes ni entidad polígono (hallazgo 4). Hasta que existan:

- El espacio se elige de una **lista de espacios conocidos**, cargada por una persona revisora, con fuente y fecha por espacio. Si no está, la persona escribe el nombre y el reporte queda **«sin vincular»**.
- El vínculo reporte–espacio lo confirma una persona revisora y guarda quién y cuándo (confirmación humana, como en D-PL-4 y D-PL-33, que siguen provisionales). **No se fija un radio**: D-PL-4 usa 30 m para paradas, pero un espacio verde no es un punto y no tengo fuente para un radio; D-PN-10 ya rechaza los radios inventados.
- **Fuente del listado: abierta**, igual que D-PL-2 para las paradas. Recomiendo empezar con lista propia (los nombres que dicen los vecinos y los hitos de tipo plaza o parque de los corredores cargados) y sumar un inventario de un organismo solo si se confirma que existe, su licencia y su vigencia. El PEC (Avance de Diagnóstico 2025, sección 2.2) habla de 188 espacios verdes municipales y de espacios de gestión provincial, pero no encontré una lista publicable (lectura parcial: ver F-SU-9 en el ADR-093). La Estrategia 2026 (§4.2.2) distingue el catálogo municipal de áreas verdes, que según ese documento los municipios ya tienen, del mapa de lo que los vecinos perciben como verde: esta decisión sigue esa distinción.
- **Responsable de cada espacio: «a confirmar»** (D-PI-6, D-PI-13). El mismo documento atribuye a la provincia el Parque de Mayo, el Eje Cívico y el anillo de Circunvalación; la plataforma no lo asume hasta que una persona lo cargue con fuente.

### D-EV-3. La ficha de reporte: campos, lista cerrada y lo que no se acepta

Debe poder completarse por los cuatro canales que el repo ya soporta (web, papel, WhatsApp y presencial con mediador). Por eso es corta, la lista es cerrada y lo que no cabe en un mensaje queda opcional.

| Campo | Qué es | Regla |
|---|---|---|
| Espacio | De la lista de espacios conocidos, o «no está en la lista» | D-EV-2 |
| Sector | Juegos, deporte, estar o sombra, circulación, accesos o «no sé» | D-PN-8. Opcional. Los accesos y el borde también se leen como tramos de la capa 1 (D-PN-9) |
| Qué observaste | Una opción de la lista cerrada de abajo | Obligatorio |
| Cómo está | Funciona, con problemas, no funciona, no hay (según lo que viste), sin dato | D-PI-12 |
| Momento | Mañana, tarde o noche | Opcional, salvo en sombra (se observa por momento del día, D-PI-6) y en luz (se dice si fue de noche y cuándo, D-PL-55), donde es obligatorio |
| ¿Hay riesgo ahora? | Casilla de riesgo inmediato (`riesgo_inmediato`) | Si se marca, el reporte se deriva (D-EV-1, regla 2) |
| Cuándo lo viste | Hoy, esta semana o antes (`observado_en`) | La precisión de la ubicación ya existe (`precision`) |
| Foto | Opcional | Sin personas, patentes ni fachadas (filtro ya pedido en ADR-091, §6, para residuos) y sin interior de baños (suma de este ADR) |
| Nota | Texto corto con el aviso «describí el lugar, no a personas» | Compuerta de datos personales existente; el largo lo define agent-vibe |
| «Uso este espacio» | Marca autodeclarada, aparte del reporte | D-PN-10. Sin horarios ni recorridos |

**Lista cerrada v1 («Qué observaste»), agrupada por dimensión (D-EV-5):**

| # | Dimensión | Qué observaste (texto para la persona) | Equivale hoy a | Estado en esta iteración |
|---|---|---|---|---|
| 1 | Llegar | No se puede entrar o circular con silla de ruedas, cochecito o bastón | `accessibility` (seed) | Listo. Se pregunta qué barrera, nunca quién (D-PL-59, 73) |
| 2 | Llegar | Vereda o cruce de llegada roto o peligroso | `sidewalk_condition`, `active_mobility_risk` (seed) | Listo. El borde se lee como tramo de capa 1 (D-PN-9) |
| 3 | Estar | Falta sombra | `missing_shade_trees` (seed) | Listo. Con momento del día; sombra observada, no calculada (D-PL-44) |
| 4 | Estar | Banco, mesa o cesto roto o faltante | `plaza_furniture` | Listo |
| 5 | Estar | Bebedero o canilla: no sale agua o no hay | **Nueva** | Listo. Registra si existe y si sale agua; **no afirma potabilidad** (D-PI-7) |
| 6 | Estar | Baño público: cerrado, roto o no accesible | **Nueva** | Listo. Existe, está abierto, es accesible; **sin fotos del interior** (D-PI-7) |
| 7 | Estar | Ruido que molesta | `noise_dust_nuisance` | Se habilita en I-2: D-PL-68 deja afuera plazas y parques. Sin decibeles, audio ni nombres (D-PL-70 y 71) |
| 8 | Hacer | Juego o equipamiento deportivo roto o faltante | `plaza_furniture` | Listo. La plataforma **no evalúa la seguridad** del juego: registra la rotura visible y deriva (D-PI-7) |
| 9 | Verde vivo | Árbol seco, enfermo o con ramas que molestan | `tree_damage` | Listo. No genera propuesta de poda ni de extracción (D-PL-45) |
| 10 | Verde vivo | Árbol o rama caída, o con riesgo de caer | `tree_damage` + `riesgo_inmediato` | Listo. **Se deriva** (D-PL-45) |
| 11 | Verde vivo | Riego: no riega, pierde agua o hay zona seca | **Nueva** | Listo. Estado de riego observado: acequia activa, acequia tapada, otra vía, sin riego visible, sin dato; sin caudales ni turnos (D-PL-49) |
| 12 | Ambiente y riesgos | Agua acumulada o barro | `sewer_drainage` (seed) | Listo. Origen visible o «no sé»; sin culpar a nadie (D-PI-15, 16) |
| 13 | Ambiente y riesgos | Basura, basural o falta de cestos | `waste_dumping` | Listo. Peligrosos y quema se derivan (D-PN-1 a 3) |
| 14 | Ambiente y riesgos | Animales sueltos o sin dueño | `stray_animals` | Listo. Nunca se identifica a dueños ni a personas |
| 15 | Luz de noche | De noche hay poca luz o está apagada | `street_lighting`, `insufficient_lighting` (seed) | Listo como componente (D-PI-7 «Ver y ser visto»). D-PL-54 dejó afuera plazas y parques porque entonces no tenían unidad definida: se amplía en I-2. Nunca se pide salir de noche (D-PL-56) |
| 16 | Luz de noche | De noche no me siento segura o seguro en este espacio, por: poca luz, rincones que no se ven desde la calle, poco movimiento o falta de mantenimiento | **Nueva** | Requiere confirmar que D-PL-3 se extiende a espacios verdes. Los motivos son condiciones **del lugar**, nunca personas ni grupos (D-PN-11). Solo agregado desde 5 vecinos, sin índice ni color de riesgo |
| 17 | (ninguna) | Otro problema del espacio (describilo) | — | Listo. Lo clasifica la moderación |

El calor no es una categoría de reporte: se lee como refugio a partir de sombra, agua y asientos, sin temperaturas (D-PI-17 y 18). «Cuidado» y «Memoria y lugar» no tienen categoría de reporte: se leen de otras fuentes (D-EV-5). El aporte vecinal de memoria (inventario de espacios y vistas significativas, bitácora del paisaje cotidiano; Estrategia 2026, §4.2.2 y 4.2.3) es otra función y no se diseña acá.

**Lo que la ficha no pide ni acepta:**

- **Personas ni grupos como problema** (por ejemplo, personas en situación de calle o jóvenes reunidos): se rechazan (D-PN-11). La plataforma no controla el uso del espacio público.
- **Delitos.** No es canal de denuncia: la pantalla indica a dónde acudir (a confirmar). La única excepción es la seguridad percibida (#16), como reporte de una condición del lugar.
- Nombres de vecinos, frentistas o comercios, y números de casa (D-PL-33, 35 y 77; D-PN-2).
- Potabilidad del agua y seguridad de un juego (D-PI-7 y 14), y diagnósticos fitosanitarios (D-PL-52): «parece seco» es lo que se ve, no un diagnóstico.
- Baldíos privados (D-PI-6), especies, poda y extracción (D-PL-45).

### D-EV-4. La ficha de problema (derivada)

La ficha de problema **muestra hechos y no inventa estados nuevos**, igual que el diagnóstico de D-PL-1, que es derivado.

| Campo | Cómo se obtiene |
|---|---|
| Dónde | Espacio › sector › componente, tomados de los reportes vinculados (D-EV-2) |
| Qué | Categoría de D-EV-3 y dimensión de D-EV-5 |
| Evidencia | «N reportes de M vecinos distintos», con la fecha del primero y la del último. Un vecino que reporta en varias dimensiones cuenta una sola vez (D-PI-23). Desde 5 vecinos se muestra el número; con menos, «pocos vecinos» (ADR-069) |
| Respaldo | «Con respaldo vecinal» desde 3 vecinos distintos; antes, «respaldo en construcción» (D-PL-14) |
| Corroboración | Cuántos vecinos distintos del autor la corroboraron. El autor no corrobora el suyo y la corroboración **nunca verifica** (R15): la validación es de la moderación |
| Frescura | Fecha del último dato y tiempo desde entonces, en palabras neutras. «Sin novedades» no es «resuelto» (R15, D-PL-25) |
| Fuente | Reporte vecinal, relevamiento propio o dato del organismo, siempre rotulada |
| Cierre | Cuando exista: lo que dicen los vecinos en el lugar («se arregló», «sigue igual», «cambió pero no del todo»). El sello es del moderador y se necesitan 3 vecinos distintos (`DISENO_CIERRE_DEL_CICLO.md`, propuesta) |
| Derivación | Si hay riesgo inmediato, la indicación del canal; sin ciclo (D-EV-1, regla 2) |

Lo que **no** tiene: puntaje, prioridad automática, orden entre espacios, ni un campo escrito por una persona como «veredicto».

### D-EV-5. El espacio se lee en ocho dimensiones, sin índice

Esto es lo que este ADR entiende por «evaluar multidimensionalmente». Son tres formas, y **ninguna produce un número**: (a) el perfil por dimensión de esta decisión, (b) los efectos cruzados de cada solución (D-EV-6) y (c) la convergencia en palabras (regla 4).

| # | Dimensión | Elementos que se leen | Se apoya en | Lectura de M-SOST (mi lectura, a confirmar) |
|---|---|---|---|---|
| 1 | **Llegar** | Entradas, rampas, cruces de llegada, veredas del borde, senda continua, bicisenda y estacionamiento de bicicletas, señalización | D-PI-7 (Caminar, Pedalear, Orientarse); D-PN-9 | Lecturas 2 (proximidad primero) y 11 (inclusión multidimensional) |
| 2 | **Estar** | Sombra, asientos, refugios, puesto de agua, baño público; ruido (en I-2) | D-PI-7 (Descansar y protegerse, Hidratación e higiene) | Lectura 9 (ambientes declarados: sonido) |
| 3 | **Hacer** | Juegos infantiles e inclusivos, espacio deportivo, equipamiento de ejercicio; usos observados (juego, deporte, descanso, encuentro, ferias) | D-PI-7 (Jugar y moverse); D-PN-11 | Lecturas 1 y 12 (forma compacta y compleja; mixticidad) |
| 4 | **Verde vivo** | Árboles (estado visible), riego observado, conexión con otros espacios y corredores (continua, discontinua, aislada, sin dato) | D-PL-42 a 53; D-PL-49; `MATRIZ_VERDE` | Lecturas 5 (verde adentro) y 6 (agua local) |
| 5 | **Ambiente y riesgos** | Refugio de calor (sombra, agua y asientos), agua acumulada, residuos, punto de encuentro sísmico (solo de fuente oficial) | D-PI-15 a 22; D-PN-1 a 4 | Lecturas 10 (dos caras del clima) y 8 (prevención en origen) |
| 6 | **Luz de noche** | Iluminación peatonal observada de noche; seguridad percibida (solo reporte y agregado) | D-PI-7 (Ver y ser visto); D-PL-3. Vertical completa: I-2 | Lectura 7 (energía cercana); UCI «Seguridad: percepción» |
| 7 | **Cuidado** | Quién figura como responsable (a confirmar), mantenimiento observado en los componentes, jornadas voluntarias | D-PI-6; D-PI-13; D-PN-4 | Sin lectura de M-SOST; UCI «Gobernanza» |
| 8 | **Memoria y lugar** | Valor patrimonial declarado por una fuente, identidad barrial | Fuente oficial citada; aporte vecinal | Lecturas 3 (rehabilitar antes que construir) y 4 (suelo patrimonial) |

Reglas del perfil:

1. Por dimensión se muestra: elementos relevados «X de Y» (cuando hay lista de D-PI-7; el «no hay, según lo relevado» cuenta como relevado), su estado en palabras, la fecha del último dato y la fuente. Una dimensión sin relevar dice «sin relevar».
2. **Sin puntaje, nota, estrellas ni color de calificación; sin orden entre dimensiones ni entre espacios** (ADR-036, D-PI-8, D-PI-12). Un perfil nunca dice «mejor» ni «peor».
3. «Sin dato» no es «bien» ni cero (R15). Lo ausente se dice «no hay, según lo relevado».
4. **Convergencia** (D-PI-26): cuando tres o más dimensiones tienen problema derivado en el mismo espacio, la ficha lo dice en palabras y sugiere considerar un paquete (D-PI-23 a 25). Es una forma de trabajo, no una prioridad. El número tres lo ajusta la DH.
5. **Mejora = cambio verificado en una dimensión**, con fecha, mostrado como historial en palabras. Una dimensión pasa a «mejorada» solo con verificación en el lugar de lo que la atiende (D-PI-25) y, para árboles, repetida en el tiempo (D-PL-46).
6. La lente de accesibilidad (ocho grupos, D-PL-59 y 73) **cruza** todas las dimensiones, por componente (D-PI-6). No es una novena dimensión: ADR-089 la trata como criterio transversal y no como vertical (D-PL-59 a 62).
7. «Cuidado» **no evalúa a organismos ni a personas**: no ordena ni califica cumplimiento (D-PL-26, D-PN-2). Registra quién figura como responsable, con fuente.

### D-EV-6. La ficha de solución y sus efectos cruzados

Es la ficha de intervención de D-PL-6, con estos campos. Lo único nuevo es el campo 15. Los campos 2 y 4 adaptan D-PL-6 a este caso; los demás ya están ratificados.

| # | Campo | Qué dice | Origen |
|---|---|---|---|
| 1 | Nombre | En lenguaje de vecino | D-PL-6 |
| 2 | Dimensiones que atiende | Una o más de las ocho de D-EV-5 | D-PL-6, adaptada |
| 3 | Problema que resuelve | Vinculado a las categorías de D-EV-3 | D-PL-6 |
| 4 | Escala | Componente, sector o espacio completo | D-PL-6, adaptada |
| 5 | Plazo orientativo | Rango con fuente o «sin dato» | D-PL-6, 8 |
| 6 | Costo orientativo | Rango con fuente y fecha o «sin dato» | D-PL-6, 8 |
| 7 | Quién ejecuta y quién decide | «A confirmar»; puede haber varios responsables, seguidos por separado | D-PL-6; D-PI-13 |
| 8 | Requisitos | Permisos y normas aplicables, con versión | D-PL-6, 8 |
| 9 | Cómo se verifica que mejoró | Evidencia concreta en el lugar; los árboles, a lo largo del tiempo | D-PL-6; D-PL-46 |
| 10 | Limitaciones y riesgos | Qué no resuelve y qué puede salir mal | D-PL-6 |
| 11 | Fuente, fecha y versión | Obligatorias | D-PL-6 |
| 12 | Estado de revisión | Borrador, en revisión, verificada | D-PL-6, 7 |
| 13 | Efecto sobre el acceso | Por cada grupo de D-PL-59 y 73: mejora, sin efecto, a revisar o sin dato | D-PL-60 |
| 14 | Fuente de agua | Obligatoria si la ficha implica plantar o regar | D-PL-48 |
| 15 | **Efectos cruzados** | **Nuevo.** Ver abajo | Este ADR |
| 16 | Programa municipal relacionado | Opcional. Lo carga una persona revisora, **no la IA** | D-PI-27 |

**Efectos cruzados.** Para cada dimensión que la ficha **no** atiende, una de cuatro etiquetas en palabras, con una frase de por qué:

- **A favor:** la ayuda.
- **A considerar:** podría perjudicarla o tensionarla si se hace mal.
- **Sin efecto.**
- **Sin dato.**

Reglas:

- Son **hipótesis** hasta que una persona técnica las revisa, y la ficha lo dice. Una ficha con alguna dimensión en «sin dato» no puede mostrarse como «verificada» (extiende a este campo la regla de D-PL-60).
- **Sin pesos ni suma.** La plataforma señala las tensiones y **no las resuelve** (D-PI-24): las resuelve el revisor técnico o quien ejecuta. Si la misma tensión aparece en dos fichas del mismo espacio, se muestra en el paquete.
- Para riesgos climáticos se aplica además la regla de dos caras de M-SOST (`REGLA_DOS_CARAS`): mitigar y adaptar, nunca una sola.

**Mantenimiento y mejora** (por analogía con D-PL-57). Un componente que existía y no funciona (banco roto, juego roto, luminaria apagada, riego roto) es **mantenimiento**: sigue el flujo de reportes y no genera propuesta. Donde no hay componente o el que hay no alcanza (sin sombra, sin bebedero, sin rampa) es **mejora**: va al catálogo y, si alguien la arma, a propuesta.

**El catálogo de espacios verdes no incluye:** cámaras, rejas, cierres horarios ni patrullaje, ni ninguna intervención sobre personas o grupos (D-PL-10, D-PN-11); especies, poda ni extracción (D-PL-45); obras sísmicas (D-PI-22); reapertura de acequias (D-PL-49); ni acciones por cuenta propia de los vecinos sobre el arbolado (D-PL-50).

**Ficha modelo (borrador, sin revisión técnica ni de personas usuarias): «Más árboles en un sector del espacio verde».** Parte de D-PL-47.

| Campo | Contenido |
|---|---|
| Nombre | Más árboles en un sector del espacio verde |
| Dimensiones que atiende | Estar (sombra), Verde vivo |
| Problema que resuelve | Sector de juegos o de estar sin sombra, o con árboles muertos sin reposición |
| Escala | Sector |
| Plazo y costo | Sin dato |
| Quién ejecuta | La Municipalidad, según lo informado por la DH para la plantación en la vía pública (D-PL-47 y 50). En plazas y parques, a confirmar: hay espacios de gestión provincial (S-EV-8) |
| Quién decide | A confirmar |
| Requisitos | Criterios técnicos y autorización de arbolado público: pendiente de revisión técnica |
| Especie | A definir por un técnico o según un listado oficial; el catálogo no recomienda |
| Fuente de agua | Obligatoria (D-PL-48): sin fuente confirmada se publica, no se eleva |
| Cómo se verifica | Plantado, prendió y sigue vivo, a intervalos que fija el revisor técnico (D-PL-46) |
| Efecto sobre el acceso | Sin dato en todos los grupos, salvo un ejemplo hipotético pendiente de revisión técnica: movilidad reducida y personas mayores, «a revisar» (raíces que levanten el solado, desniveles en la senda) |
| Efectos cruzados | Se listan las seis dimensiones que la ficha no atiende. **A favor:** Ambiente y riesgos (aporta al refugio de calor, D-PI-17). **A considerar:** Llegar (las raíces pueden levantar el solado); Luz de noche (las copas pueden tapar luminarias: se registra el conflicto y se deriva a la vía técnica municipal, sin propuesta de poda, D-PL-58); Cuidado (exige riego y verificación en el tiempo); Memoria y lugar (en un espacio con diseño original declarado por una fuente, la ubicación de árboles podría requerir revisión patrimonial: a confirmar). **Sin dato:** Hacer |
| Limitaciones y riesgos | Un árbol nuevo no da sombra de inmediato. Sin agua, muere. Hay que revisar cables, luminarias y solado antes de ubicarlo |
| Programa municipal relacionado | A cargar por una persona revisora (D-PI-27) |
| Fuente, fecha y versión | Sin fuente (versión 0.1) |
| Estado de revisión | Borrador, sin revisión técnica ni de personas usuarias |

### Para la DH (iteración I-1)

| ID | Decisión | Recomendación |
|---|---|---|
| D-EV-1 | Tres fichas encadenadas (reporte, problema, solución); los riesgos inmediatos se derivan; sin puntaje ni prioridad | Ratificar |
| D-EV-2 | Anclaje espacio › sector › componente; lista propia de espacios; vínculo confirmado por una persona, sin radio; responsable «a confirmar» | Ratificar y decidir la fuente del listado (abierta, como D-PL-2) |
| D-EV-3 | Ficha de reporte: 10 campos, lista cerrada de 17 opciones, cuatro canales; lo que no se pide ni se acepta; D-PL-3 extendida a espacios verdes | Ratificar y confirmar la extensión de D-PL-3 (opción 16) |
| D-EV-4 | Ficha de problema derivada: hechos y no estados nuevos; respaldo 3, número desde 5; la corroboración no verifica | Ratificar |
| D-EV-5 | Perfil en ocho dimensiones, sin índice; «X de Y» y «sin dato»; convergencia desde 3; mejora = cambio verificado | Ratificar o ajustar la lista de dimensiones |
| D-EV-6 | Ficha de solución con D-PL-6, 60 y 48 más «efectos cruzados»; mantenimiento frente a mejora; el catálogo no incluye vigilancia | Ratificar |

**Condiciones abiertas que se suman a las seis ya anotadas** (no son decisiones numeradas): fuente del listado de espacios y de sus responsables; norma municipal de arbolado, plantación y riego; canal de emergencias para árboles, cables y residuos peligrosos; qué organismos intervienen en una plaza histórica y en qué orden.

## 4 bis. Iteración I-2: luz y ruido en plazas y parques, tres componentes y el primer lote de soluciones

**Resolución de la DH (18-dic).** «Ratifico vamos por I-2». Lo leí como la ratificación de **D-EV-1 a 6** (y de D-SU-1 a 3 del ADR-093) tal como las recomendé, y nada más. Eso incluye confirmar la extensión de D-PL-3 a espacios verdes (opción 16), que la recomendación pedía, las ocho dimensiones y el número 3 de convergencia. **No lo leí como una decisión sobre** la fuente del listado de espacios (D-EV-2), que mi recomendación dejaba abierta, ni sobre el resto de lo anotado «a confirmar» (responsables, normas, canales de derivación). Si no es lo que quisiste decir, se corrige antes de seguir.

El texto ratificado no se reescribe: esta iteración lo precisa o lo enmienda donde lo dice. No suma problemáticas (P-5): lleva a plazas y parques la luz (D-PL-54 a 58) y el ruido (D-PL-68 a 73), que ya estaban diseñadas.

### D-EV-7. Luz de noche en plazas y parques (enmienda D-PL-54)

D-PL-54 dejó afuera plazas y parques porque «todavía no tienen una unidad definida». ADR-090 (D-PI-6) y ADR-091 (D-PN-8) ya la definieron: esa razón se levanta. **Los pasos peatonales abiertos siguen afuera**, porque su razón no se levantó.

| Punto | Cómo queda |
|---|---|
| Dónde se lee | Por sector (D-PN-8). Los accesos y el borde ya estaban adentro como tramos de capa 1 (D-PN-9) |
| Luminaria | Sigue siendo un activo puntual con ficha propia (D-PL-56). Su ubicación pasa de «junto a la calle» a «punto público, con el tramo, la parada o el sector asociados», siempre sin número de casa. Sin total inventado: donde D-PL-56 dice «en este recorrido», acá dice «N luminarias cargadas en este sector, no es el total» |
| Dimensiones | Las tres primeras de D-PL-55: funcionamiento, cobertura y obstrucciones. La cuarta (cruces y esquinas) se lee en los accesos. Cada observación dice si fue de noche y cuándo; una observación de día no dice que una luz funciona |
| Lo que tapa la luz | Un árbol que la tapa se registra como conflicto en las fichas del árbol y de la luminaria y se deriva a la vía técnica municipal, sin propuesta de poda (D-PL-58). Cartelería y cables ya figuran como obstrucciones en D-PL-55. Una estructura del propio espacio, como una sombra artificial, se registra igual: es una extensión de esta decisión |
| Nadie va de noche por la plataforma | D-PL-56 ya dice que no se pide ni se sugiere salir de noche. Acá se suma: **la plataforma no organiza ni sugiere recorridos nocturnos por un espacio verde, tampoco con mediadores**. Observa de noche quien ya está ahí por su propia razón, por ejemplo quien lo cruza para ir a trabajar (grupo «uso nocturno o trabajo de noche», D-PL-59). Si el espacio cierra de noche, a confirmar (S-EV-10), solo cabe lo visible desde el borde |
| Lo que no afirma | Que más luz haga más seguro un espacio (D-PL-55). La seguridad percibida sigue como D-PL-3: solo reporte, agregado desde 5 vecinos, sin índice ni color. Ningún espacio se rotula «seguro» ni «inseguro» |
| En el perfil | El elemento «iluminación peatonal» de D-PI-7 cuenta en el «X de Y» de cada sector. Las luminarias cargadas se cuentan aparte y sin total (D-PL-56). Son dos cosas distintas |
| Mantenimiento y mejora | Como D-PL-57: luminaria que existía y no funciona, reporte; zona sin luz o luz que no alcanza, mejora (ficha 11 de D-EV-10). La energía sigue D-PL-63 a 67: dato del organismo, sin cifras de ahorro, «encendida de día» y «luz mal dirigida» como observaciones |

### D-EV-8. Ruido en plazas y parques (enmienda D-PL-68 y precisa D-EV-3)

D-PL-68 también dejó afuera plazas y parques. Entran, por la misma razón que en D-EV-7. **Los entornos de eventos siguen afuera.** Los establecimientos sensibles no se usan para ordenar ni comparar zonas (D-PL-68), y tampoco espacios verdes.

| Punto | Cómo queda |
|---|---|
| Dónde se lee | Por sector, y en los accesos como tramos de capa 1 |
| Matriz | La de D-PL-69: fuente por momento, con vecinos distintos en cada celda. Con menos de 5, «pocos vecinos». Sin reportes, «sin dato» y nunca «sin ruido» |
| Fuentes en un espacio verde | Tránsito; obras o maquinaria (incluye el mantenimiento del propio espacio); música amplificada o evento; bocinas y alarmas; otra. D-PL-69 trae «actividad nocturna (música, eventos, locales)»: acá se acota a «música amplificada o evento», porque «locales» apuntaría a comercios (D-PL-70) y «actividad nocturna» sola podría leerse como las personas que están ahí. **No figura «voces» ni «reunión de personas»**: sería reportar a personas o grupos, que D-PN-11 rechaza. «Otra» lleva el aviso «describí el sonido, no a personas» y el filtro de D-PL-70 |
| Momento | En «Ruido que molesta» (opción 7 de D-EV-3) el campo «Momento» tiene los cuatro valores de D-PL-69 (mañana, tarde, noche y madrugada) y es obligatorio. D-EV-3 tenía tres y lo pedía opcional: esto lo precisa |
| Experiencia declarada | Las tres de D-PL-69 y una más para espacios verdes: «dificulta descansar o estar». Es experiencia, no medición |
| En el perfil | La matriz se muestra aparte del «X de Y»: el ruido no es un elemento de D-PI-7 |
| Lo que no se hace | Sin decibeles, sin audio ni video con personas, sin nombres de comercios, viviendas ni personas, sin denuncias ni sanciones (D-PL-70 y 71). Ningún espacio se rotula «tranquilo» ni «ruidoso» |

**Tensión conocida.** Para quien vive frente a una plaza, el ruido de una reunión nocturna es real. La plataforma no lo recibe como problema de un grupo, porque dejaría de leer el espacio y pasaría a controlar su uso (D-PN-11). Lo que sí recibe es la fuente por tipo (música amplificada, evento, obras) y la experiencia declarada. Para el ruido nocturno, el camino es la mediación vecinal de D-PL-72, que es voluntaria y no obliga a nadie.

### D-EV-9. Tres componentes con límites propios: baño, espacio deportivo y señalización

Los tres usan los estados de D-PI-12 (funciona, con problemas, no funciona, sin dato) y el «no hay, según lo relevado». Lo que cambia es qué se observa y qué no se hace.

| Componente | Qué se observa | Qué no se hace |
|---|---|---|
| Baño público (D-PI-7) | Si existe; si está abierto, con fecha y momento de la observación; si es accesible (observación, no medición, D-PL-34); estado | Sin fotos del interior ni de personas (D-PI-14). El horario es del responsable: se muestra solo como «dato del organismo», con fuente y fecha, y no se deduce de una visita. La plataforma no controla el acceso ni el uso (D-PN-11) |
| Espacio deportivo y equipamiento de ejercicio (D-PI-7) | Si existe; estado; roturas visibles; usos observados por tipo, sin horarios ni personas (D-PN-11) | No evalúa la seguridad ni la superficie: registra la rotura visible y la deriva (D-PI-7). No administra horarios, turnos ni reservas: es gestión del responsable y se parece al control del uso que D-PN-11 deja afuera |
| Señalización e información de recorridos (D-PI-7, «Orientarse») | Si hay señales con el nombre del espacio, las entradas y los recorridos; si se leen o están tapadas; si se entienden (lente de D-PL-59: señales confusas, avisos solo sonoros) | Sin carteles de prohibición, de normas de uso ni avisos sobre personas (D-PN-11), y sin evaluar el cartel de un comercio concreto (D-PL-77) |

**Señalización sin opción propia.** La lista cerrada de D-EV-3 no tiene una opción para señales. Hasta la alfa se reporta con la 17 («Otro problema del espacio») y la clasifica la moderación (S-EV-13). Si ahí aparece seguido, se evalúa una opción 18 en otra decisión: agregarla ahora subiría de 17 a 18 las opciones y agravaría el riesgo de S-EV-5.

### D-EV-10. Primer lote de fichas de solución para espacios verdes

Doce fichas, todas **en borrador, sin revisión técnica ni de personas usuarias**, con plazo y costo «sin dato» y «quién ejecuta y quién decide» a confirmar. De las doce, siete son nuevas, cuatro reusan una ficha ya ratificada y una ya está modelada en D-EV-6. El acceso accesible al espacio no tiene ficha nueva: usa las del tramo de acceso (rampa o vado, D-PL-37 y 38), porque los accesos son tramos de capa 1 (D-PN-9). Los cestos y contenedores usan D-PN-4 y la bicisenda, D-PN-7.

| # | Ficha | Dimensión que atiende | Origen | Lo que la limita, ya ratificado | Reporte que la origina |
|---|---|---|---|---|---|
| 1 | Senda interna accesible | Llegar | Nueva | Sin medidas ni materiales: las medidas mínimas de accesibilidad siguen pendientes de revisión técnica con la norma vigente (D-PL-34 y 38) | Opción 1 |
| 2 | Asientos en un sector de estar | Estar | Reusa «Asiento» (D-PL-10) | Un asiento roto es mantenimiento y no genera ficha (D-EV-6) | Opción 4, cuando falta |
| 3 | Sombra no vegetal en un sector de juegos o de estar | Estar | Reusa «Sombra artificial en parada o plaza» (D-PI-18) | No mide ni promete temperatura (D-PI-17). No reemplaza al árbol: la plantación es la ficha 5 | Opción 3 |
| 4 | Puesto de agua en el espacio | Estar | Reusa «Puesto de agua en corredor» (D-PI-18) | No afirma potabilidad (D-PI-7). Pide red de agua confirmada (regla 2, abajo) | Opción 5 |
| 5 | Más árboles en un sector | Estar y Verde vivo | Ya modelada en D-EV-6 | Sin especies, poda ni extracción (D-PL-45). Fuente de agua obligatoria (D-PL-48) | Opciones 3 y 9 |
| 6 | Mejora del riego del arbolado de un sector, con fuente confirmada | Verde vivo | Nueva | Fuente de agua confirmada (D-PL-48). Reabrir acequias queda afuera (D-PL-49). Sin caudales ni turnos. Una pérdida de agua de la red se deriva a la empresa del servicio (D-PI-16) | Opción 11 |
| 7 | Sector de bajo requerimiento de agua | Verde vivo | Nueva | Sin especies ni cubresuelos: lo define un técnico (D-PL-45). No rotula al sector «sustentable» (D-SU-1). Referencia local en tensión: ADR-093, D-SU-6 | Opción 11, cuando hay zona seca |
| 8 | Juegos infantiles inclusivos | Hacer | Nueva | La plataforma no evalúa la seguridad de un juego (D-PI-7 y 14). Sin acceso accesible los juegos inclusivos no sirven (D-PN-12) | Opción 8, cuando falta |
| 9 | Espacio deportivo en un sector | Hacer | Nueva | Sin evaluación de seguridad ni de superficie, sin horarios ni turnos (D-EV-9) | Opción 8, cuando falta |
| 10 | Baño público accesible | Estar | Nueva | Pide red de agua y desagüe confirmadas y un responsable que lo abra y lo mantenga, a confirmar. Horario: dato del organismo. Sin fotos del interior (D-PI-14) | Opción 6, cuando falta |
| 11 | Iluminación del sector | Luz de noche | Reusa «Luminaria adicional en zona oscura» y «Luz orientada a la vereda» (D-PL-58), aplicadas a un sector o una senda | Sin niveles de luz ni promesa de seguridad (D-PL-55). Consumo solo con dato del organismo (D-PL-65 y 66). Copa que tapa la luz: conflicto derivado, sin poda (D-PL-58) | Opción 15, cuando hay zona oscura |
| 12 | Señalización y orientación del espacio | Llegar | Nueva, cercana a «Señalización unificada de paradas y recorridos» (D-PL-78) | Solo orientación: sin carteles de prohibición ni de control del uso (D-PN-11) | Opción 17, por moderación (D-EV-9) |

**Efecto sobre el acceso y efectos cruzados conocidos.** Solo figura lo que sale de una decisión ratificada, que se cita, o lo que dice «hipótesis». **Todo lo que no figura queda «sin dato»**, y por eso ninguna de las doce puede mostrarse como «verificada» (D-PL-60; D-EV-6).

| # | Efecto sobre el acceso | Efectos cruzados conocidos |
|---|---|---|
| 1 | **Mejora (hipótesis, a partir de los ejemplos de barreras de D-PL-59):** movilidad reducida, personas mayores, niñez y quienes empujan un cochecito. **A revisar:** ceguera o baja visión (un borde o un cambio de solado sin referencia puede ser un obstáculo, como en D-PL-38) | **A considerar:** Verde vivo (las raíces pueden levantar el solado, D-PL-43); Luz de noche (una senda sin luz no sirve de noche; hipótesis) |
| 2 | **Mejora:** personas mayores («falta de asientos» figura entre sus barreras, D-PL-59). **A revisar:** ceguera o baja visión (un asiento en la senda es un obstáculo sin aviso; hipótesis) | **A considerar:** Llegar (ancho libre de la senda, D-PL-34) |
| 3 | **Mejora:** personas mayores y niñez (el calor las afecta de forma particular, D-PI-18). **A revisar:** ceguera o baja visión (postes o estructuras en el recorrido; hipótesis) | **A favor:** Ambiente y riesgos (refugio de calor, D-PI-17). **A considerar:** Luz de noche (una estructura puede tapar luz y vistas; D-PL-10 liga la seguridad percibida con la visibilidad) |
| 4 | **Mejora:** personas mayores y niñez (calor, D-PI-18). **A revisar:** movilidad reducida (alcance y espacio para acercarse; hipótesis) | **A considerar:** Ambiente y riesgos (mixto: ayuda al refugio de calor, D-PI-17, y puede dejar agua o barro alrededor si falta desagüe, D-PI-15); Cuidado (exige mantenimiento sostenido) |
| 5 | Ver la ficha modelo de D-EV-6 | Ver la ficha modelo de D-EV-6 |
| 6 | Sin dato en todos los grupos | **A favor:** Estar (los árboles regados sostienen la sombra). **A considerar:** Llegar (agua o barro sobre la senda: el riego o una acequia desbordada figura como origen visible de agua acumulada, D-PI-15); Ambiente y riesgos (mixto: sostiene el refugio de calor y puede acumular agua); Cuidado (exige mantenimiento y verificación en el tiempo) |
| 7 | Sin dato en todos los grupos | **A considerar:** Ambiente y riesgos (con menos copas podría haber menos refugio de calor; hipótesis, y ADR-093 F-SU-14 relaciona el enfriamiento con la cobertura de copas, lectura parcial y sin cifras); Memoria y lugar (en un espacio con diseño original declarado por una fuente, a confirmar) |
| 8 | **Mejora:** niñez, movilidad reducida, discapacidad intelectual o cognitiva (hipótesis). **A revisar:** hipersensibilidad sensorial (estímulos fuertes o ruido del equipo; hipótesis) | **A considerar:** Llegar (sin acceso accesible los juegos inclusivos no sirven, D-PN-12; que además haga falta una senda interna hasta el juego es hipótesis); Cuidado (mantenimiento sostenido: la rotura visible se deriva) |
| 9 | Sin dato en todos los grupos | **A considerar:** Llegar (acceso al sector); Luz de noche (si el sector se usa de noche, depende de la ficha 11) |
| 10 | **Mejora:** movilidad reducida, personas mayores, niñez y quienes empujan un cochecito (hipótesis) | **A considerar:** Ambiente y riesgos (red de agua y desagüe; una pérdida de agua de la red se deriva, D-PI-16); Cuidado (apertura y mantenimiento sostenidos, responsable a confirmar) |
| 11 | **Mejora:** uso nocturno o trabajo de noche y ceguera o baja visión («poca luz» figura entre sus barreras, D-PL-59). **A revisar:** hipersensibilidad sensorial (luz intensa o intermitente; hipótesis, y D-PL-65 ya marca la calidad de la luz «a revisar») | **A considerar:** Verde vivo (las copas pueden tapar la luz: conflicto derivado, D-PL-58); Ambiente y riesgos (una luz mal dirigida se va hacia el cielo o fuera de la vereda y la calle, D-PL-64; que una obra nueva la produzca es hipótesis); Cuidado (quién paga la energía y el mantenimiento, a confirmar, D-PL-65) |
| 12 | **Mejora:** discapacidad intelectual o cognitiva («señales confusas») y sordera o baja audición («avisos solo sonoros»), ambas en D-PL-59. **A revisar:** ceguera o baja visión (una señal solo visual no orienta sin otra forma de orientación; hipótesis) | **A considerar:** Luz de noche (una señal sin luz no se lee de noche; hipótesis); Memoria y lugar (cartelería en un espacio con valor patrimonial declarado, a confirmar) |

Reglas del lote:

1. Todo lo de la tabla es hipótesis hasta la revisión técnica y la de personas usuarias (D-PL-61). Sin pesos ni suma (D-EV-6).
2. **Fuente de agua (precisa el campo 14 de D-EV-6).** Pasa de «obligatoria si la ficha implica plantar o regar» a «obligatoria si implica plantar, regar o **proveer agua**». Las fichas 4 y 10 llevan «red de agua confirmada» como fuente, con el bloqueo de D-PL-48: se publican y no se elevan hasta confirmarla (D-PI-9: no hay bebedero sin red de agua).
3. **Programa municipal relacionado:** vacío en las doce, a cargar por una persona revisora (D-PI-27). Las pistas del PEC 2026 están en el ADR-093, Anexo A (F-SU-10), con las páginas que dio una lectura automática y sin verificar.
4. **Quién ejecuta y quién decide:** a confirmar en todas. F-SU-10 nombra áreas municipales como pistas; ninguna se asume.

### D-EV-11. El paquete de un espacio verde: etapas, conflictos y etiqueta cautelosa

D-PN-12 y D-PI-23 a 25 ya dicen que el paquete de un espacio verde se arma por sectores y con el orden de obra en cinco etapas, «a revisar». Esta decisión lo aplica al lote.

| Etapa (D-PI-24) | Fichas del lote | Nota |
|---|---|---|
| 1. Agua y lo que va bajo el suelo | 6 (riego), 4 (puesto de agua: conexión a la red), 10 (baño: red y desagüe) | Lo que depende del agua no se eleva sin su fuente confirmada |
| 2. Piso | 1 (senda) y el acceso, que usa las fichas de capa 1 | |
| 3. Luz y postes | 11 (iluminación del sector) | Conviene ubicarla antes de plantar |
| 4. Verde | 5 (árboles) y 7 (bajo requerimiento de agua) | Con fuente de agua confirmada (D-PL-48) |
| 5. Uso | 2 (asientos), 3 (sombra no vegetal), 8 (juegos), 9 (espacio deportivo), 10 (el edificio del baño), 12 (señalización) | Se apoyan en lo anterior. Sin acceso accesible los juegos inclusivos no sirven (D-PN-12) |

La asignación de fichas a etapas es mía y la valida una persona revisora técnica. Hasta entonces dice «a revisar» (D-PI-24).

**Conflictos que el paquete señala y no resuelve** (D-PI-24):

| Entre | Qué puede pasar | Origen |
|---|---|---|
| Árbol (5) y luminaria (11) | Las copas tapan la luz: se registra y se deriva a la vía técnica, sin poda | D-PL-58, ratificado |
| Árbol (5) y senda (1) | Las raíces levantan el solado | D-PL-43, ratificado |
| Riego (6) y senda (1) | Agua o barro sobre la senda si el riego o una acequia desbordan | D-PI-15, ratificado |
| Juegos inclusivos (8) y acceso accesible (accesos de capa 1 y ficha 1) | Sin acceso accesible, la ficha no sirve. Que además haga falta una senda interna hasta el juego es hipótesis | D-PN-12, ratificado; la senda interna, hipótesis |
| Puesto de agua (4) y desagüe | Agua o barro alrededor si falta salida de agua | Hipótesis |
| Sombra no vegetal (3) y luz o vistas (11) | Una estructura puede tapar luz y vistas | Hipótesis, a partir de D-PL-10 |
| Bajo requerimiento de agua (7) y árboles (5) | Menos riego podría chocar con la plantación | Hipótesis; ver ADR-093, D-SU-6 |

**Etiqueta cautelosa (precisa D-EV-6).** Un efecto cruzado lleva una sola etiqueta por dimensión. Si una dimensión recibe un efecto a favor y otro a considerar, la etiqueta es «A considerar» y la frase dice los dos. Nunca se promedia: lo que ayuda no compensa lo que tensiona, y la plataforma no resuelve tensiones (D-PI-24).

### Para la DH (iteración I-2)

| ID | Decisión | Recomendación |
|---|---|---|
| D-EV-7 | Plazas y parques entran a la luz de noche, por sector; la plataforma no organiza recorridos nocturnos, ni con mediadores; sin promesa de seguridad. Enmienda D-PL-54 | Ratificar |
| D-EV-8 | Plazas y parques entran al ruido; fuentes por tipo y sin «voces»; cuarto momento «madrugada»; una experiencia declarada nueva. Enmienda D-PL-68 y precisa D-EV-3 | Ratificar |
| D-EV-9 | Baño, espacio deportivo y señalización: qué se observa y qué no; señalización por «otro» hasta la alfa | Ratificar |
| D-EV-10 | Lote de 12 fichas con el acceso y los efectos cruzados como hipótesis; «fuente de agua» también para puesto de agua y baño | Ratificar o ajustar la lista |
| D-EV-11 | Etapas, conflictos conocidos y etiqueta cautelosa para efectos mixtos | Ratificar |

**Condiciones abiertas que se suman** (no son decisiones numeradas): si los espacios de la lista cierran de noche; quién abre y mantiene cada baño y con qué horario; qué área municipal autoriza la plantación en plazas y parques (F-SU-10 nombra dos áreas y un consejo, sin verificar); si avanzó el relevamiento de condiciones de accesibilidad de espacios públicos que el PEC 2026 lista como proyecto, según una lectura automática (conviene no duplicarlo ni contradecirlo); y quién redactó M-SOST, para cerrar S-SU-1 y S-SU-2.

**Dependencias de servidor (I-2).** Las que extienden pedidos anteriores lo dicen y no se duplican. No se diseña ninguna ruta acá.

1. Activo luminaria con ubicación en un sector de un espacio verde, además de tramo y parada. Extiende lo ya pedido en ADR-089 (activo luminaria con estado y marca de observación nocturna).
2. Categoría de reporte «Ruido» para espacios verdes: fuentes sin «voces», cuatro momentos, una experiencia declarada nueva y filtro del texto «otra». Extiende lo pedido para D-PL-69 y 70 (listas cerradas, filtro de nombres, rechazo de audio y video con personas).
3. Componentes baño, espacio deportivo y señalización con los estados de D-PI-12 y, para el baño, «abierto ahora» con fecha y momento. Extiende lo pedido en ADR-091, §6 (componentes dentro de un espacio verde).
4. Doce fichas en el catálogo, en borrador, con los campos de D-EV-6. El campo 14 («fuente de agua») también obligatorio para las fichas de puesto de agua y baño, con el bloqueo de elevación de D-PL-48.
5. Etapa de obra (1 a 5) y lista de conflictos conocidos por ficha, para armar el paquete. Extiende lo pedido para D-PI-24.

## 4 ter. Iteración I-3: pantallas y cierre

**Resolución de la DH (18-dic).** «Ratifico vamos a i - 3». Lo leí como la ratificación de **D-EV-7 a 11** (y de D-SU-4 a 6 del ADR-093) tal como las recomendé, y nada más. Eso incluye las enmiendas a D-PL-54 y D-PL-68, la lista de las doce fichas de D-EV-10 **sin ajustes** y la precisión del campo 14 (fuente de agua también para puesto de agua y baño). **No lo leí como una decisión sobre** la fuente del listado de espacios (D-EV-2), que sigue abierta, ni sobre el resto de lo anotado «a confirmar» (responsables, normas, cierre nocturno, baños, canal de emergencias, persona revisora técnica). Lo leí además como la orden de empezar la I-3. Si no es lo que quisiste decir, se corrige antes de seguir.

El texto ratificado no se reescribe. La I-3 no suma problemáticas (P-5) y no cambia ninguna decisión: dice cómo se ve en pantalla lo ya decidido y qué pasa cuando falta un dato. El detalle de los tableros está en `ESPECIFICACION_PANTALLAS_ESPACIOS_VERDES.md`; acá van las decisiones.

**Ratificación (18-dic, 13:17).** Respuesta «Si ratificado» a la tabla «Para la DH» de esta iteración. La leí como ratificación de **D-EV-12 a 16** tal como las recomendé (en D-EV-13, con las palabras ajustables por la DH). **No decide** la fuente del listado de espacios, el canal de derivación de E9 (A1) ni lo demás anotado «a confirmar». Si no es lo que quisiste decir, se corrige.

### D-EV-12. Diez tableros hechos con piezas que ya existen

| Tablero | Qué es |
|---|---|
| E1 | Ficha del espacio, con el perfil de ocho dimensiones |
| E2 | Reportar en un espacio |
| E3 | Visita al espacio con el instrumento v0.1 (ADR-093, Anexo C) |
| E4 | Ficha del problema |
| E5 | Soluciones posibles y ficha de solución |
| E6 | Paquete del espacio |
| E7 | Luz de noche del sector |
| E8 | Ruido del sector |
| E9 | Derivación de riesgo inmediato |
| E10 | Revisión: lista de espacios y vínculos |

1. Se arman con dos piezas parametrizadas, como recomendó la especificación de planificación: una «ficha de lugar con dimensiones» (E1 y E4 a E8) y un «reporte» por categoría (E2 y E9), que reusa el wizard de `ReportarDestino`. Existe una «ficha de lugar» de patrimonio que podría ser el punto de partida de la primera; no leí su cuerpo (S-EV-17).
2. Las ocho tarjetas del perfil van **siempre en el orden de D-EV-5**, no por estado, sin número, sin color de calificación y sin gráfico comparativo, como hace hoy `SostenibilidadPanel` con sus estructuras.
3. Valen para los diez tableros las reglas de pantalla que los componentes existentes ya fijan: toque de 44 px (ADR-061), texto desde 0,875 rem (REF-R4), anuncio a lectores de pantalla con `aria-live`, 360 px, lenguaje sin siglas (OP-R1) y el mapa solo como capa visual (ADR-037).

### D-EV-13. Cómo se lee el perfil en pantalla: fuente rotulada, «X de Y con observaciones» y frases fijas

D-EV-5 habla de elementos «relevados», y D-SU-4 aclara que este diseño no cambia quién puede «relevar» en el sentido de LIC-R2 (una persona acreditada). Una vecina que hace la visita del Anexo C observa, pero no releva. Para que la pantalla no mezcle las dos cosas:

1. Cada elemento del perfil rotula **de dónde sale**: «según N vecinos» (con «pocos vecinos» si son menos de 5), «según una visita», «según relevamiento acreditado» o «dato del organismo». Una dimensión que mezcla fuentes lo dice.
2. El «X de Y» se escribe **«X de Y con observaciones»** y cuenta los elementos con alguna observación fechada de cualquier fuente rotulada. «Relevado» queda para lo que hace una persona acreditada. Es una precisión de palabras sobre D-EV-5, regla 1: no cambia qué elementos entran.
3. **«Verificado» solo lo pone el sello de la moderación** (`DISENO_CIERRE_DEL_CICLO.md`, propuesta), nunca la corroboración (R15).
4. Los vacíos se dicen con **frases fijas**, listadas en la especificación (§4) y guardadas en un solo módulo de textos, para que la DH ajuste las palabras sin tocar componentes. «Sin reportes cargados» nunca se traduce en «sin problemas».

### D-EV-14. El primer corte funciona sin lista de espacios

La fuente del listado sigue abierta (D-EV-2). Para que la alfa no dependa de ella:

1. **E2 no exige espacio.** Si el espacio no está en la lista, la persona escribe el nombre y el reporte queda «sin vincular». El punto y los demás campos viajan igual.
2. **E1 existe solo para los espacios que una persona revisora cargó** con fuente y fecha. Si el nodo no tiene lista, E1 no se muestra y no se inventa una.
3. **E10 es donde se vincula:** la persona revisora confirma el vínculo reporte–espacio y se guarda quién y cuándo, sin radio (D-EV-2).
4. Un reporte «sin vincular» no alimenta ningún perfil ni problema derivado hasta que se vincula: D-EV-4 toma el dónde de los reportes vinculados.

### D-EV-15. El reporte se elige en dos niveles

La lista cerrada de 17 opciones no cambia (D-EV-3). Cambia cómo se muestra, por el riesgo de S-EV-5:

1. **Primer nivel:** seis dimensiones (Llegar, Estar, Hacer, Verde vivo, Ambiente y riesgos, Luz de noche) y «Otro problema del espacio». **Segundo nivel:** las opciones de esa dimensión, como máximo cinco a la vez (Estar). Cuenta: 2 + 5 + 1 + 3 + 3 + 2 + 1 = 17.
2. «Cuidado» y «Memoria y lugar» no aparecen: no tienen opción de reporte (D-EV-5).
3. Es una hipótesis para probar en la alfa (S-EV-18), junto con la versión corta para WhatsApp y papel que sigue pendiente (S-EV-5). Si dos niveles cuestan más de lo que ahorran, se vuelve a una lista agrupada.

### D-EV-16. Cierre del ADR-092

1. Con la I-3 el diseño queda **completo**: la cadena de fichas (D-EV-1 a 6), la luz, el ruido, los componentes, el lote de soluciones y el paquete (D-EV-7 a 11) y las pantallas (D-EV-12 a 15). Es diseño de escritorio: nada se probó con personas ni se implementó.
2. El paquete queda listo para que la DH lo pase a agent-vibe: este ADR, el ADR-093, la especificación de pantallas, el inventario de supuestos contrastado con el repo (`INVENTARIO_SUPUESTOS_ESPACIOS_VERDES.md`) y la cola de servidor (`PEDIDO_COLA_SERVIDOR_ESPACIOS_VERDES.md`). A agent-vibe le toca la conformidad R12, el número del ADR y las pruebas de los supuestos. La implementación es posterior al go/no-go del 31-ene-2027 y a la ronda alfa.
3. Lo que queda abierto no se cierra por haber cerrado el diseño: figura en `PEDIDO_DECISIONES_DH_ESPACIOS_VERDES.md`, con lo que cada punto frena.

### Para la DH (iteración I-3)

| ID | Decisión | Recomendación |
|---|---|---|
| D-EV-12 | Diez tableros con piezas existentes; ocho tarjetas en orden fijo, sin número ni color de calificación; reglas de pantalla ya vigentes | Ratificar |
| D-EV-13 | Fuente rotulada por elemento; «X de Y con observaciones»; «verificado» solo con sello; frases fijas para los vacíos | Ratificar y ajustar las palabras |
| D-EV-14 | El primer corte funciona sin lista de espacios: reportes «sin vincular» y cola de vínculos en E10 | Ratificar |
| D-EV-15 | Reporte en dos niveles (dimensión y luego opción, hasta cinco a la vez), a probar en la alfa; la lista de 17 no cambia | Ratificar |
| D-EV-16 | Diseño completo; el paquete de la I-3 queda listo para agent-vibe (R12) | Ratificar |

**Condiciones abiertas que se suman** (no son decisiones numeradas): el canal de derivación de E9 (mientras esté «a confirmar», quien marca «hay riesgo ahora» no recibe una indicación útil; es el punto más delicado de la alfa); quién modera E10 y con qué criterio escrito; el número 3 de convergencia (D-EV-5, regla 4), que ajusta la DH.

**Dependencias de servidor (I-3).** La cola consolidada V1 a V14 está en `PEDIDO_COLA_SERVIDOR_ESPACIOS_VERDES.md`. Lo nuevo de esta iteración, que no estaba en §5 ni en §4 bis: (a) una observación por fila de la visita, con código de visita para emparejar sin nombres (ADR-093, D-SU-5); (b) el gate de «mínimo 5» (`kanon.ts`) aplicado a los agregados de espacios verdes, que hoy `reportes.ts` no usa; (c) el umbral de respaldo de 3 vecinos distintos, que no encontré implementado; (d) la marca «derivado» de un reporte con riesgo inmediato, además del campo `riesgo_inmediato` que ya existe; (e) una carga de fotos: no encontré ninguna en `apps/api/src` y D-EV-3 prevé la foto como opcional (S-EV-20).

## 5. Dependencias de servidor (a pedir si se ratifica)

Las marcadas «ya pedida» repiten pedidos de ADR-090 o ADR-091: no se duplican.

1. Entidad **espacio verde** (polígono o punto) con nombre, identificador estable, tipo (vocabulario de `cat-espacio-civico`), vínculo a varias unidades territoriales y estado del vínculo con el reporte (confirmado por quién y cuándo). Ya pedida en parte: entidades de línea y polígono vinculadas a varias unidades (supuesto 2 de `ESPECIFICACION_PANTALLAS_PLANIFICACION_ADR090_091.md`).
2. **Sectores y componentes** con estado observado y fecha. Ya pedido en ADR-091, §6 («Sectores dentro de un espacio verde, con componentes propios»).
3. **Dónde guarda el reporte vecinal** el espacio, el sector, el componente y el estado. Hoy no hay campo, y `relevamiento` es del practicante acreditado. Precedente a seguir: una clave opcional en el alta, sin tocar el reporte legacy.
4. **Agrupamiento por espacio, sector y componente** para derivar el problema (el `cluster_key` actual agrupa por categoría y unos 500 m).
5. **Tres categorías de reporte nuevas** (riego, bebedero, baño) más la de seguridad percibida con motivos cerrados y agregación con mínimo 5, si la DH confirma la extensión de D-PL-3.
6. Filtro de fotos de personas, patentes y fachadas, ya pedido en ADR-091, §6, para residuos: se extiende a los reportes de espacios verdes y se suma el interior de baños (nuevo).
7. Rechazo de reportes sobre personas o grupos en espacios públicos. Ya pedido en ADR-091, §6.
8. Campos «efectos cruzados» y «dimensiones» en la entidad del catálogo de intervenciones (extiende lo pedido para D-PL-6 a 9).

Las de la I-2 están al final de §4 bis y las de la I-3 al final de §4 ter; no se repiten acá.

No se diseña ninguna ruta acá.

## 6. Iteraciones previstas

| Iteración | Contenido |
|---|---|
| **I-2** (ratificada por la DH el 18-dic, §4 bis) | Luz y ruido en plazas y parques (D-EV-7 y 8); límites de baño, espacio deportivo y señalización (D-EV-9); primer lote de 12 fichas de solución, con acceso y efectos cruzados como hipótesis (D-EV-10); etapas y conflictos del paquete (D-EV-11) |
| **I-3** (ratificada por la DH el 18-dic, §4 ter) | Diez pantallas y su especificación (`ESPECIFICACION_PANTALLAS_ESPACIOS_VERDES.md`); inventario de supuestos contrastado con el repo (`INVENTARIO_SUPUESTOS_ESPACIOS_VERDES.md`); cierre del ADR (D-EV-12 a 16) |

Investigación: ADR-093, iteraciones I-1 a I-3 en documento aparte.

## 7. Supuestos a contrastar (R12)

| ID | Supuesto | Quién lo verifica |
|---|---|---|
| S-EV-1 | Dónde guarda el servidor espacio, sector, componente y estado de un reporte vecinal. `relevamiento` es del practicante acreditado y tiene cuatro dimensiones fijas | agent-vibe |
| S-EV-2 | Los reportes de espacios verdes van en `dominio = espacio_publico`; la sombra y el calor podrían ir en `clima_ambiente`. A decidir | agent-vibe y DH |
| S-EV-3 | `cat-espacio-civico` alcanza como vocabulario de tipo de espacio | agent-vibe |
| S-EV-4 | Se pueden agrupar reportes por espacio, sector y componente | agent-vibe |
| S-EV-5 | Ocho dimensiones y 17 opciones caben en una pantalla de celular. Riesgo de uso: demasiadas opciones. Probar con personas y preparar una versión corta para WhatsApp y papel | DH, en la alfa |
| S-EV-6 | En plazas chicas y parajes, los agregados dirán «pocos vecinos»: el inventario se muestra igual (D-PI-8) | DH, en la alfa |
| S-EV-7 | Las cifras del PEC 2025 vienen de una lectura parcial por resumen automático, y el propio documento no cita fuente para varias: ninguna entra a una ficha | DH, con una lectura completa |
| S-EV-8 | La división entre gestión provincial y municipal de los espacios verdes sale del PEC 2025, sin norma que la respalde | DH |
| S-EV-9 | La tabla `pedidos` puede ser el vehículo de «elevar»; D-PL-23 manda decidirlo aparte | DH y agent-vibe |
| S-EV-10 | Algunos espacios verdes pueden cerrar de noche, y no sé cuáles ni a qué hora. Si cierran, solo se lee la luz visible desde el borde (D-EV-7) | DH, con el nodo |
| S-EV-11 | «Madrugada» como cuarto momento se entiende igual en toda la provincia y cabe en la pantalla de celular junto a los otros tres (D-EV-8) | DH, en la alfa |
| S-EV-12 | La asignación de las doce fichas a las cinco etapas de obra es mía y no la validó una persona técnica (D-EV-11) | Revisión técnica |
| S-EV-13 | La señalización puede reportarse por la opción 17 y clasificarse en moderación sin perderse. Si aparece seguido, se evalúa una opción 18 (D-EV-9) | DH y moderación, en la alfa |
| S-EV-14 | No sé qué plazas y parques tienen baño público, ni quién lo abre ni con qué horario. La ficha 10 se publica sin nada de eso | DH, con quien administre cada espacio |
| S-EV-15 | Un vecino puede no distinguir un juego inclusivo de uno común: observabilidad baja de la ficha 8 y del ítem correspondiente del instrumento (ADR-093, Anexo C) | DH, en la alfa |
| S-EV-16 | El efecto sobre el acceso y los efectos cruzados de las doce fichas son hipótesis de redacción, sin revisión técnica ni de personas de los grupos afectados (D-PL-61) | Revisión técnica y personas usuarias |
| S-EV-17 | Los diez tableros se pueden armar con piezas que ya existen (`ReportarDestino`, `RelevamientoFormularioPanel`, `SostenibilidadPanel` y la «ficha de lugar» de patrimonio). Leí sus encabezados, no sus cuerpos | agent-vibe |
| S-EV-18 | Elegir el reporte en dos niveles (D-EV-15) ayuda en el celular y no cansa más que una lista agrupada | DH, en la alfa |
| S-EV-19 | «X de Y con observaciones» y las fuentes rotuladas (D-EV-13) no se leen como «verificado» ni como puntaje | DH, en la alfa |
| S-EV-20 | La «Foto» opcional de D-EV-3 tiene dónde cargarse: en `apps/api/src` no encontré ninguna carga de fotos | agent-vibe |

El contraste de S-EV-1 a 20 con `main @ bb885ef` está en `INVENTARIO_SUPUESTOS_ESPACIOS_VERDES.md`: 1 confirmado, 4 parciales, 3 que no están y 12 que no se pueden verificar leyendo código.

## 8. Qué leí y qué no verifiqué

**Leí:** el schema (`reportes`, `features`, `activos`, `corredores`, `corredor_hitos`, `pedidos`); los contratos (`AmcDominioSchema`, `AMC_CATEGORIAS_POR_DOMINIO`, `CorredorHitoTipoSchema`, `PracticaDimensionesSchema`); los seeds citados; `docs/sost/`, `docs/uci/` y el protocolo LIC-R2; ADR-088 a 091 y los documentos de entrega del Proyecto; las secciones 2.2 y 2.3 del PEC Avance de Diagnóstico 2025 y el índice del PEC Actualización 2026 (por resumen automático, ver ADR-093, Anexo A).

**En la I-2 además leí**, completos y desde el Proyecto, los textos de ADR-089, ADR-090 y ADR-091 que esta iteración amplía o reusa (luz D-PL-54 a 58, energía D-PL-63 a 67, ruido D-PL-68 a 73, plantación D-PL-45 a 53, accesibilidad D-PL-59 a 62, perfil y paquete D-PI-6 a 28, residuos, bici y sectores D-PN-1 a 12), y el protocolo LIC-R2 entero. Las lecturas de fuentes externas están en el ADR-093: son lecturas dirigidas por un resumen automático y ninguna es completa.

**En la I-3 además leí**, en solo lectura y sobre `main @ bb885ef` (que `git ls-remote` confirmó sin cambios al empezar): los encabezados de `ReportarDestino`, `RelevamientoFormularioPanel` y `SostenibilidadPanel`; `kanon.ts` y los módulos que lo usan; la ruta de corroboración; los modelos `reportes`, `usuarios` y `categorias`; el cálculo de `cluster_key`; las categorías por dominio de `AMC_CATEGORIAS_POR_DOMINIO`; la taxonomía del directorio; y `UCI-DIMENSIONES-EJES.md` con `ciudadInteligente.ts`. La «ficha de lugar» de patrimonio la encontré por búsqueda de texto (`PatrimonioPublicoPanel`, `patrimonioTexto.ts`, `navegacionIA.ts`) y no leí su cuerpo. El contraste de los supuestos está en `INVENTARIO_SUPUESTOS_ESPACIOS_VERDES.md`.

**No verifiqué:**

- El estado actual de los PR #1030 y #1031: la API de GitHub no está habilitada en esta sesión. Los leí antes; al empezar la I-2 comprobé con `git ls-remote` que `main` seguía en `bb885ef`.
- Cuántos hitos de plaza o parque hay en la base, más allá del seed de Capital.
- Ninguna cifra del PEC contra otra fuente, ninguna norma local ni el canal de emergencias.
- Que las ocho dimensiones y las 17 opciones funcionen con personas.
- Que alguna de las doce fichas, su efecto sobre el acceso o el orden de etapas de D-EV-11 sirva en un espacio real: son diseño de escritorio.
- Qué plazas o parques tienen baño, luminarias cargadas o cierre nocturno: no hay dato cargado.
- Las pistas que da el PEC 2026 (áreas municipales, páginas, un relevamiento de accesibilidad en estado de proyecto): salen de un resumen automático en tramos, sin comprobar páginas ni nombres.
- Compatibilidad con SPEC-RAG-001. No ejecuté tests ni build.
- El cuerpo de los componentes citados en la I-3 (`ReportarDestino`, `RelevamientoFormularioPanel`, `SostenibilidadPanel`): solo leí los encabezados (S-EV-17).
- Que `App.tsx` pueda alojar los diez tableros, ni que la «ficha de lugar» de patrimonio admita ocho dimensiones.
- Que alguna pantalla se entienda en un celular de 360 px o con lector de pantalla: no se probó nada.

## 9. Fila para `docs/DECISIONES.md`

| ADR-092 | Fichas de reporte, problema y solución para espacios verdes, plazas y parques: cadena de tres fichas; reporte anclado en espacio, sector y componente con lista cerrada de 17 opciones; problema derivado sin estados nuevos; perfil en ocho dimensiones sin índice ni puntaje; ficha de solución con efectos cruzados; sin personas ni grupos como problema (D-EV-1 a 6, iteración I-1). Iteración I-2 (D-EV-7 a 11): luz y ruido en plazas y parques (enmienda D-PL-54 y D-PL-68, precisa D-EV-3), límites de baño, espacio deportivo y señalización, primer lote de 12 fichas de solución con efectos sobre el acceso como hipótesis, etapas y conflictos del paquete. Iteración I-3 (D-EV-12 a 16): diez pantallas, perfil con fuente rotulada, «X de Y con observaciones» y frases fijas, primer corte sin lista de espacios, reporte en dos niveles y cierre | Continuación de ADR-089 a 091: plazas y parques quedaron como componentes y sectores pero sin cadena de fichas. Reglas transversales: ADR-036, ADR-069, R15. Detalle en `ADR-092_FICHAS_ESPACIOS_VERDES.md` | PROPUESTA — I-1 a I-3 ratificadas por la DH el 18-dic (lectura de «Ratifico vamos por I-2», «Ratifico vamos a i - 3» y «Si ratificado»), con la fuente del listado de espacios abierta; solo diseño, nada implementado; pendiente de conformidad R12 y de rótulo R9 |
