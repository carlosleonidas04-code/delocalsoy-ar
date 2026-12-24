# Especificación de pantallas: espacios verdes, plazas y parques

| | |
|---|---|
| Fecha | 18-dic-2026 |
| Estado | PROPUESTO, solo diseño. 0 rutas, 0 contratos, 0 migraciones. Conformidad R12 pendiente de agent-vibe; R9: la ratifica la DH |
| Origen | ADR-092 (D-EV-1 a 16, en especial D-EV-12 a 15) y ADR-093 (D-SU-4 y el instrumento v0.1 del Anexo C) |
| Base | `main @ bb885ef`, leído en solo lectura. Nada se ejecutó ni se probó con personas |
| Mismo formato que | `ESPECIFICACION_PANTALLAS_PLANIFICACION_ADR090_091.md` |
| Visual | No hay tablero visual. Si la DH lo quiere, se arma aparte y con datos de ejemplo rotulados como tales |

**Actualización, 23-dic-2026:** la DH aprobó las pantallas, ya dibujadas. Los textos exactos y el comportamiento están en `FICHAS_PANTALLAS_PLAZAS_Y_PARQUES.md`, y el aviso de riesgo (E9), en `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md`; donde difieren, vale la ficha. Este documento conserva las decisiones de origen y las rutas a pedir.

**Lo esencial.** Diez tableros recorren la cadena reporte → problema → solución en un espacio verde. El perfil de ocho dimensiones se muestra **sin número, sin color de calificación y sin orden entre espacios**. Todo lo que falta se dice con frases fijas («sin dato», «pocos vecinos», «sin relevar»). El primer corte funciona aunque no haya lista de espacios (D-EV-14).

## 1. Qué ya existe y se reusa (leído en `main @ bb885ef`)

| Pieza | Qué hace hoy | Se reusa en |
|---|---|---|
| `ReportarDestino` (`components/artefactos/`) | Wizard de 3 pasos: chips con las categorías del nodo y «Otra»; aviso contra datos personales que coincide con la regla del servidor; «usar mi ubicación» y pin; sin sesión, «Crear cuenta y enviar» conservando el borrador; parecidos con «Sí, me sumo» (corroborar) y «No, es otro» | E2, E9 |
| `RelevamientoFormularioPanel` (`components/relevamiento/`) | Wizard de 3 pasos bajo sello (la compuerta DL-7 vive en la API); dimensiones en texto, nunca puntajes; «No lo sé» como declaración explícita | E3: solo el patrón de interfaz. **No el alta:** el alta de un vecino no pasa por el sello |
| `SostenibilidadPanel` con `DatoConFuente` y `PieDeFuente` (`components/sost/`, `components/base/`) | Presentación pura; los vacíos se muestran como vacíos; las estructuras van por orden de aparición del diseño, sin gráfico comparativo | E1, E6, E7, E8 |
| `MisReportesVecino`, `CrearCuentaVecino` | Estado de «mis reportes» y alta de cuenta | E2, E4 |
| `POST /api/reportes/:id/corroboracion` | Un vecino distinto es un peso; repetir no suma; el autor recibe 400 | E4 («Yo también lo vi») |
| `apps/api/src/lib/kanon.ts` | `K_ANON_MINIMO = 5`: con menos de 5 personas distintas devuelve `null` e `insuficiente_datos`, nunca un 0 inventado. Lo usan otras rutas; `reportes.ts` no | E1, E4, E7, E8 («pocos vecinos») |

**Reglas de pantalla que esos archivos ya fijan** y valen para los diez tableros: toque de 44 px (ADR-061), texto desde 0,875 rem (REF-R4), anuncio a lectores de pantalla con `aria-live` (WCAG 4.1.3, patrón EV-122), 360 px, lenguaje de producto sin siglas (OP-R1) y el mapa solo como capa visual (ADR-037).

**Una pieza cercana.** `PatrimonioPublicoPanel` tiene una «ficha de lugar» en lenguaje de vecino (textos en `lib/patrimonioTexto.ts`; `navegacionIA.ts` dice que vive en el Portal). No leí su cuerpo: no sé si admite dimensiones y no la cuento como existente para este uso. Tampoco leí el cuerpo de los demás componentes: solo sus encabezados e importaciones.

## 2. Tableros

| Tablero | Para quién | Decisiones de origen | Endpoint |
|---|---|---|---|
| E1 Ficha del espacio | Cualquiera | D-EV-5, 12, 13; D-PI-6, 8, 12; D-SU-1 | A confirmar: no hay entidad espacio (S-EV-1) |
| E2 Reportar en un espacio | Vecina o vecino, mediadora o mediador | D-EV-1 a 3, 7, 8, 14, 15 | `POST /api/reportes` existe; dónde van espacio, sector y componente: a confirmar |
| E3 Visita al espacio | Vecina o vecino, mediadora o mediador, practicante acreditado | D-SU-4 y 5; ADR-093, Anexo C | A confirmar |
| E4 Ficha del problema | Cualquiera | D-EV-4, 13 | La corroboración existe; la derivación del problema: a confirmar |
| E5 Soluciones posibles y ficha de solución | Cualquiera | D-EV-6, 10 | A confirmar |
| E6 Paquete del espacio | Cualquiera | D-EV-5 (regla 4), 11 | A confirmar |
| E7 Luz de noche del sector | Cualquiera | D-EV-7 | A confirmar |
| E8 Ruido del sector | Cualquiera | D-EV-8 | A confirmar |
| E9 Derivación de riesgo inmediato | Quien marcó «hay riesgo ahora» | D-EV-1 (regla 2), 3 | `riesgo_inmediato` existe; la marca «derivado» y el canal: a confirmar |
| E10 Revisión: lista de espacios y vínculos | Persona revisora | D-EV-2, 9, 14 | A confirmar |

## 3. Qué muestra cada tablero

**E1. Ficha del espacio.**

- Nombre, tipo (vocabulario de `cat-espacio-civico`: plaza departamental, parque urbano, paseo peatonal, corredor verde), responsable «a confirmar» con fuente si la hay, y el mapa de referencia.
- Ocho tarjetas **siempre en el mismo orden** (Llegar, Estar, Hacer, Verde vivo, Ambiente y riesgos, Luz de noche, Cuidado, Memoria y lugar). Cada una dice «X de Y con observaciones», el estado en palabras, la fecha del último dato y de dónde sale (D-EV-13). Sin observaciones: «Sin relevar».
- Convergencia en palabras cuando tres o más dimensiones tienen un problema derivado: sugiere considerar un paquete, no fija prioridad. El número 3 lo ajusta la DH.
- Mejoras: cambios verificados, con fecha, en palabras (D-EV-5, regla 5).
- Acciones: reportar algo aquí (E2), hacer una visita (E3), ver problemas (E4), ver soluciones posibles (E5).
- No tiene: nota, estrellas, número, color de calificación, «mejor» o «peor», comparación con otro espacio, la palabra «sustentable» (D-SU-1).

**E2. Reportar en un espacio.** Tres pasos, como `ReportarDestino`.

1. *¿Dónde?* El espacio de la lista o «no está en la lista» (se escribe el nombre) y, si se quiere, el sector: juegos, deporte, estar o sombra, circulación, accesos o «no sé».
2. *¿Qué viste?* En dos niveles (D-EV-15): primero la dimensión, después una de las 17 opciones. Luego «cómo está», el momento (obligatorio en sombra, en luz de noche y en ruido; en ruido con los cuatro valores) y la casilla «hay riesgo ahora». La opción 16 muestra los motivos cerrados y dice que se trata del lugar.
3. *¿Cuándo y desde dónde?* Cuándo lo viste, el punto, una foto opcional (sin personas, patentes ni fachadas, y sin el interior de un baño), una nota corta con el aviso «describí el lugar, no a personas» y, aparte, «uso este espacio». Si hay parecidos: «Sí, me sumo» o «No, es otro». Sin sesión: «Crear cuenta y enviar».

La misma ficha debe poder completarse por papel, WhatsApp (palabra clave PLAZA) y presencial con mediador. La versión corta para esos canales sigue pendiente (S-EV-5).

**E3. Visita al espacio.** El instrumento v0.1 de ADR-093, Anexo C: encabezado de visita (espacio, qué recorrí, fecha, momento, canal, rol sin nombre y versión) y 21 filas en seis pasos por dimensión (Llegar 7, Estar 5, Hacer 4, Luz de noche 1, Verde vivo 2, Ambiente y riesgos 2). Respuestas cerradas; «no pude ver» siempre disponible; «¿qué barrera ves?» con 13 respuestas (diez barreras, «otra», «nada que yo vea» y «no sé»); casilla «hay riesgo ahora» en cualquier fila.

- Una fila sin responder queda «sin dato», nunca «no hay» (R15). Se puede guardar a medias.
- Las filas de luz de noche solo se responden de noche y solo si la persona ya estaba ahí por su propia razón (D-EV-7). El ruido no está en el instrumento. «Cuidado» y «Memoria y lugar» no se relevan con él.
- Cada fila respondida es una observación anclada en espacio, sector y componente; **no crea una ficha nueva** (D-SU-4). Qué se guarda y cómo se empareja por código de visita es una dependencia de servidor (V12).

**E4. Ficha del problema.** Derivada: nadie la escribe. Muestra dónde, qué, evidencia («N reportes de M vecinos distintos», con el número desde 5 vecinos y «pocos vecinos» antes), respaldo («con respaldo vecinal» desde 3; antes, «respaldo en construcción»), corroboración, frescura, fuente, cierre (cuando exista) y derivación. Acciones: «Yo también lo vi» (no disponible para quien lo reportó) y «Ver soluciones posibles». Un resumen escrito por la IA, si lo hay, va rotulado como borrador (D-PL-27). Los problemas del mismo espacio van por fecha.

**E5. Soluciones posibles y ficha de solución.** La lista se arma con las fichas cuyo «reporte que la origina» (D-EV-10) coincide con el problema. La ficha lleva los 16 campos de D-EV-6, un cartel fijo («Borrador, sin revisión técnica ni de personas usuarias. Propuesta, no compromiso»), el efecto sobre el acceso por cada grupo de D-PL-59 y 73, y los efectos cruzados con una sola etiqueta por dimensión (a favor, a considerar, sin efecto, sin dato; si hay dos efectos, «a considerar»). Una ficha con alguna dimensión «sin dato» no puede mostrarse como «verificada». No hay botón «elevar»: si la tabla `pedidos` sirve de vehículo se decide aparte (D-PL-23, S-EV-9).

**E6. Paquete del espacio.** Aparece cuando hay convergencia o alguien arma un paquete (D-PI-23 a 25). Agrupa las fichas elegidas en las cinco etapas de D-EV-11, marcadas «a revisar», y lista los conflictos conocidos. La plataforma señala los conflictos y no los resuelve. No ordena paquetes entre espacios.

**E7. Luz de noche del sector.** «N luminarias cargadas en este sector, no es el total»; observaciones con fecha y momento (una de día no dice que una luz funciona); conflictos con copas, cartelería o cables, derivados y sin propuesta de poda; seguridad percibida (opción 16) solo agregada desde 5 vecinos, sin índice ni color. Un cartel fijo dice que la plataforma no organiza ni sugiere recorridos nocturnos. Si el espacio cierra de noche (S-EV-10), solo cabe lo visible desde el borde. La energía es dato del organismo, sin cifras de ahorro (D-PL-63 a 67).

**E8. Ruido del sector.** Matriz de fuente (tránsito; obras o maquinaria; música amplificada o evento; bocinas y alarmas; otra) por momento (mañana, tarde, noche, madrugada), con vecinos distintos por celda. Menos de 5: «pocos vecinos». Sin reportes: «sin dato», nunca «sin ruido». Más la experiencia declarada (las tres de D-PL-69 y «dificulta descansar o estar»). No hay «voces» ni decibeles. El aviso de «otra» es «describí el sonido, no a personas». Para el ruido nocturno, el camino es la mediación vecinal voluntaria de D-PL-72.

**E9. Derivación de riesgo inmediato.** Se muestra después de marcar «hay riesgo ahora» o de elegir una opción que se deriva (árbol o rama en riesgo de caída; cables o estructuras; residuos peligrosos o sanitarios; animales muertos y quema; pérdidas de agua y emergencias; rotura visible de un juego). Dice que el reporte quedó registrado como derivado, que la plataforma no promete respuesta e indica el canal. **El canal está «a confirmar»:** no inventé ningún número ni organismo. Hasta que la DH lo defina, esta pantalla no le da a la persona una indicación útil.

**E10. Revisión: lista de espacios y vínculos.** Para la persona revisora: cargar un espacio con nombre, tipo, fuente y fecha, y responsable «a confirmar»; confirmar el vínculo de cada reporte «sin vincular» con un espacio (se guarda quién y cuándo, sin radio); reclasificar los «Otro problema del espacio» (en especial señalización); rechazar reportes sobre personas o grupos y datos personales. El sello de cierre vecinal (3 vecinos y moderación) es la propuesta de `DISENO_CIERRE_DEL_CICLO.md`: no se diseña acá.

## 4. Frases fijas (D-EV-13)

Son propuestas de redacción. Van en un solo módulo de textos, como `FRASE_NO_LO_SE` en `lib/relevamientoFormulario`, para que la DH ajuste las palabras sin tocar componentes.

| Situación | Frase propuesta | Regla |
|---|---|---|
| El nodo no tiene lista de espacios | «Este nodo aún no tiene lista de espacios. Escribí el nombre: se vincula después.» | D-EV-2, 14 |
| Reporte sin espacio | «Sin vincular a un espacio» | D-EV-2 |
| Dimensión sin observaciones | «Sin relevar» | D-EV-5 |
| Elemento sin observación | «Sin dato» | R15 |
| Elemento que no existe, según lo recorrido | «No hay, según lo relevado» | D-PI-12 |
| Menos de 5 vecinos | «Pocos vecinos» | ADR-069 |
| Problema con menos de 3 vecinos distintos | «Respaldo en construcción» | D-PL-14 |
| Problema con 3 o más vecinos distintos | «Con respaldo vecinal» | D-PL-14 |
| Ningún reporte | «Sin reportes cargados». Nunca «sin problemas» | R15 |
| Sin novedades | «Sin novedades». No es «resuelto» | D-PL-25 |
| Efecto cruzado o efecto sobre el acceso sin revisión | «Hipótesis, sin revisión técnica» | D-EV-6, D-PL-61 |
| Ficha de solución | «Borrador. Propuesta, no compromiso» | D-PL-6, 7 |
| Luminarias | «N luminarias cargadas en este sector, no es el total» | D-EV-7 |
| Origen de una observación | «Según N vecinos», «según una visita», «según relevamiento acreditado» o «dato del organismo» | D-EV-13 |
| Nota del reporte | «Describí el lugar, no a personas» | D-EV-3 |
| Nota del ruido | «Describí el sonido, no a personas» | D-EV-8 |

## 5. Cómo se implementaría (recomendación)

1. Dos piezas parametrizadas, como en la especificación de planificación: una «ficha de lugar con dimensiones» (E1 y E4 a E8), que podría partir de la «ficha de lugar» que ya existe para patrimonio (a confirmar), y un «reporte» por categoría (E2 y E9).
2. Orden de construcción sugerido, después del go/no-go del 31-ene-2027 y de la ronda alfa: E2 con E10 (funcionan sin lista de espacios), luego E1, E4, E7 y E8, luego E5 y E6, y al final E3, que es la que más depende de servidor (V12).
3. Dónde viven los tableros en la navegación lo decide agent-vibe: `App.tsx` ya monta `ReportarDestino` en `#reportar` y sus encabezados piden no tocarlo.

## 6. Supuestos nuevos de esta iteración

S-EV-17 a S-EV-20, definidos en ADR-092, §7 y contrastados en `INVENTARIO_SUPUESTOS_ESPACIOS_VERDES.md`: las piezas reusables alcanzan (S-EV-17), los dos niveles ayudan en la alfa (S-EV-18), «X de Y con observaciones» no se lee como «verificado» (S-EV-19) y la foto opcional depende de una carga que no encontré en la API (S-EV-20).

## 7. Riesgos de uso

1. **Leer el perfil como un ranking aunque no tenga número.** Se mitiga con el orden fijo, sin color y sin comparación. Hay que mirarlo con personas en la alfa.
2. **«Sin reportes» leído como «sin problemas».** Los espacios poco visitados quedarían «mejor» que los muy usados. Por eso la frase fija y el «sin dato» (R15).
3. **Estigmatizar un espacio** por la opción 16 (seguridad percibida): solo agregada desde 5 vecinos, con motivos de lugar y sin color (D-PL-3, D-PN-11).
4. **Reportes sobre personas disfrazados de problema del lugar.** La lista cerrada no tiene «voces»; hay filtro y moderación.
5. **Visita larga.** 21 filas pueden ser demasiado para quien no tiene tiempo (S-SU-11). Por eso se guarda a medias y «sin dato» vale.
6. **Una visita da un solo momento.** Sombra y luz se completan con otras observaciones.
7. **Los carteles de «hipótesis» se vuelven ruido** y la gente deja de leerlos. Se prueba en la alfa.
8. **Derivación sin canal.** Mientras E9 diga «a confirmar», quien marca un riesgo no recibe una indicación útil. Es el punto más delicado y conviene resolverlo antes de la alfa.

## 8. Fuera de alcance

Rutas, contratos, migraciones y código. Diseño visual (colores, tipografía, íconos). La versión corta para WhatsApp y papel y los textos del barrio por canal. Pantallas para organismos. Edición de fichas por la persona revisora técnica. El cierre con confirmación vecinal más allá de lo que propone `DISENO_CIERRE_DEL_CICLO.md`. El aporte vecinal de memoria del lugar.

## 9. Qué NO se verificó

- El cuerpo de los componentes: solo leí encabezados e importaciones.
- Que `App.tsx` pueda alojar los diez tableros.
- Si la «ficha de lugar» de `PatrimonioPublicoPanel` admite ocho dimensiones: no leí su cuerpo.
- Nada se probó en un celular de 360 px ni con lector de pantalla.
- Ninguna pantalla se mostró a vecinas o vecinos, ni a personas de los grupos de D-PL-59 (D-PL-61).
- No hay tablero visual: solo texto.
