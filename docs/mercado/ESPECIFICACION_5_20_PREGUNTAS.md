# Especificación del paquete 5.20 — Preguntas a la vista

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 24-dic-2026 |
| Base | `main @ 8ce5e7a`, con la especificación del 5.19 (#1154) adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-23, 31, 38 y 39 |
| Pantallas | Aprobadas: «Un producto», «La vidriera de un comercio» y «Mi comercio · mensajes», en `../pantallas/FICHAS_PANTALLAS_MERCADO.md` y `FICHAS_PANTALLAS_MI_COMERCIO.md`. Los cambios de las tres están dibujados y van en el #1149 |
| Ventana | Después del 5.10 |

## 1. Qué cambia para la persona

- **Quien compra** pregunta desde la oferta o desde la vidriera y se entera cuando le contestan. No se dice quién preguntó.
- **Quien vende** contesta una vez y lo leen todos. Deja de recibir diez veces la misma pregunta.
- **Quien mira** encuentra lo que otros ya preguntaron.

Tres ideas ordenan todo: nada aparece hasta que el comercio contesta; nadie sabe quién preguntó, tampoco el comercio ni quien modera; y contestar es publicar, con las mismas reglas que una oferta.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| «Dejarle un mensaje» va en un solo sentido (`POST /api/comercios/:id/relay`) | El comercio lo lee y no puede contestar |
| Se puede escribir con el titular solo reclamado | Reclamar no prueba nada. Los mensajes quedan esperando a alguien que quizá no es el dueño |
| `GET /api/comercios/relay/mios` le manda al titular el seudónimo de quien escribió (`creado_por_hash`). La pantalla lo descarta | La ficha dice que el servidor no manda ese dato. El seudónimo es siempre el mismo, así que quien tiene dos comercios puede saber que escribió la misma persona |
| Los mensajes no se borran | La D-MA-23 dice 90 días |

No hay mensajes reales cargados: la tabla `comercio_relay` se puede retirar sin convertir nada.

## 3. Datos

### `preguntas`

| Campo | Qué guarda |
|---|---|
| `id`, `activo_id`, `producto_id` | Sobre qué comercio y, si se hizo desde una oferta, sobre cuál |
| `usuario_id` | Quién preguntó. Se pone en `null` a los 90 días, o antes si se borra la cuenta |
| `texto` | De 10 a 300 letras |
| `estado` | `espera`, `contestada`, `no_la_contesta`, `vencida`, `retirada`, `sacada` |
| `respuesta`, `titular_id` | De 2 a 500 letras, y qué titular la dio |
| `respuesta_en_revision` | Una respuesta frenada, o una corrección que espera |
| `preguntada_en`, `contestada_en`, `corregida_en` | |

- `usuario_id` no sale en ninguna respuesta del servidor, tampoco para quien modera. Quien preguntó recibe `es_mia: true` en las suyas.
- El comercio y el público ven el día, no la hora. Con la hora se puede adivinar quién estaba en el local.
- `comercio_ficha` suma `recibe_preguntas`, prendido.

**Cuánto se guarda.** Una pregunta sin contestar, 90 días. Una contestada, mientras la oferta o el comercio estén a la vista, y 3 años después de sacarla: es lo que el comercio dijo, y puede hacer falta en un reclamo. Los 90 días de «Mensajes con el comercio» (D-MA-23) quedan para lo que no se contestó y para el vínculo con la cuenta. El borrado lo hace el worker, en la misma pasada que los avisos.

## 4. El recorrido

| Paso | Qué pasa |
|---|---|
| Pregunta | Queda en `espera`. La ven quien preguntó y el titular. Al comercio le llega «Te hicieron una pregunta» |
| Contesta | Pasa el control (§5), se ve en la oferta y quien preguntó recibe el aviso |
| «No la contesto» | No se ve nunca. Quien preguntó se entera |
| Pasan 30 días sin respuesta | `vencida`. Sale de la lista del comercio y quien preguntó se entera |
| Quien preguntó la retira | Sale la pregunta con su respuesta. Puede hacerlo hasta que se borra el vínculo con su cuenta, a los 90 días |
| El comercio corrige la respuesta | Se ve la nueva, con «Corregida el [día]». La de antes se guarda |
| El comercio saca la respuesta | Salen las dos. Quien preguntó la sigue viendo en lo suyo hasta los 90 días |
| La moderación saca una de las dos | Salen las dos, con el motivo para quien la escribió |

- La clase del 5.19 «Contestaron tu pregunta» cubre los tres finales: la contestaron, no la van a contestar o venció.
- Una pregunta no se edita: se retira y se hace otra.
- **Si cambia el titular**, las respuestas del anterior dejan de verse: esa persona ya no responde por ellas. El nuevo las encuentra en «Contestadas antes» y puede volver a mostrar cada una como suya.
- **Si se retira la oferta**, sus preguntas dejan de verse con ella y vuelven si vuelve.

## 5. El control

Pasa por `controlOferta.ts` del 5.13. No todo se trata igual:

| Qué encuentra | En la pregunta | En la respuesta |
|---|---|---|
| Teléfono, correo, documento, enlace, alias o CBU | 400. No se guarda | 400. No se guarda. El comercio tiene su campo de WhatsApp y su cuenta para cobrar |
| Una palabra de lo que no se vende | Pasa: preguntar «¿venden cigarrillos?» no es vender | Espera revisión |
| «Sin TACC», «sin gluten», «libre de gluten» o «apto celíacos» | Pasa | Espera revisión, si esa oferta no lo tiene comprobado |
| Un nombre o una dirección | No lo encuentra el control. La pantalla lo pide y queda el aviso de la gente | Igual |

- **Sin TACC.** La ficha «Qué querés ofrecer» lo muestra solo cuando está comprobado, y una respuesta escrita se lo saltearía. La [ley 26.588](https://www.argentina.gob.ar/normativa/nacional/norma-162428/actualizacion) pide acreditarlo antes de vender (artículo 7) y prohíbe difundir como libre de gluten lo que no lo es (artículo 13). El mismo control se suma al texto de las ofertas, en la especificación del 5.13. Falta definir quién lo comprueba: hasta entonces la moderación pide sacar la frase.
- Antes de enviar, la pantalla dice: «La van a leer todos si el comercio contesta. No pongas tu nombre ni tu dirección».
- Antes de contestar, dice: «Lo leen todos y te obliga, como lo que decís en la oferta» ([ley 24.240](https://www.argentina.gob.ar/normativa/nacional/norma-638/actualizacion), artículo 8).
- Mientras se escribe, si alguna pregunta contestada comparte palabras, aparece debajo: «Esto ya lo contestaron». La comparación la hace el teléfono.
- **Si es sobre un pedido propio**, el enlace «¿Es sobre algo que ya pediste?» lleva a «Mis pedidos». Está siempre a la vista, sin adivinar por el texto.

## 6. Quién puede

- **Preguntar:** cualquiera con cuenta, a un comercio con titular comprobado que recibe preguntas y que está a la vista. 5 por día por cuenta, y 2 esperando respuesta en el mismo comercio.
- **Contestar:** solo el titular comprobado, y solo si `faltaParaPublicar` viene vacío, porque contestar es publicar. Un lugar sin abrir o frenado no lo impide.
- **Apagar las preguntas:** el comercio, cuando quiere. Las contestadas siguen a la vista.
- **Un comercio frenado** (5.13) no recibe preguntas ni contesta. Lo ya contestado sigue.
- **Quien está bloqueado** ve lo mismo que si el comercio hubiera apagado las preguntas.

**Contra el maltrato.** El comercio puede avisar que una pregunta está mal, sin contestarla. Si la moderación saca 3 preguntas de una misma cuenta en 90 días, esa cuenta no puede preguntar por 30 días. Lo cuenta el servidor solo, sin decirle a nadie qué cuenta es.

## 7. Rutas

| Ruta | Quién | Reglas |
|---|---|---|
| `GET /api/productos/:id/preguntas` y `GET /api/comercios/:id/preguntas` | Cualquiera | Solo las contestadas, de a 20, la contestada más nueva primero. Sin votos ni otro orden |
| `POST` en las dos | Con cuenta | Repetir el mismo texto no suma |
| `GET /api/me/preguntas` y `DELETE /:id` | Quien preguntó | Las propias, con su estado |
| `GET /api/comercios/:id/preguntas/recibidas` | El titular | Sin contestar y contestadas. Sin quién y sin hora |
| `PUT /api/comercios/:id/preguntas/:pid/respuesta` | El titular | Contesta o corrige. Lleva `desde`, con 409 si la pregunta cambió o se retiró |
| `DELETE /api/comercios/:id/preguntas/:pid/respuesta` | El titular | Saca las dos de la vista |
| `POST /api/comercios/:id/preguntas/:pid/no-la-contesto` | El titular | |
| `PATCH /api/comercios/:id/recibe-preguntas` | El titular | |

- Las respuestas frenadas entran a «Ofertas frenadas» y los avisos sobre una pregunta o una respuesta, a «Avisos y segundas revisiones». `avisos_de_contenido.objeto_tipo` suma `pregunta`. No hay pantallas nuevas para quien modera.
- Una pregunta oculta por un aviso cuenta en el tope de 2 por comercio del 5.13.
- `GET /api/me/export` suma las preguntas propias mientras existe el vínculo.
- Se retiran `POST /api/comercios/:id/relay`, `GET /api/comercios/relay/mios` y la tabla `comercio_relay`, cuando ninguna pantalla los llama.

## 8. Sellos

| Sello | Qué lleva |
|---|---|
| `pregunta.recibida` (nuevo) | `comercio_id`. Sin seudónimo. Va en `TIPOS_SOLO_CONTEO` |
| `pregunta.contestada` (nuevo) | `comercio_id`, `producto_id`, `accion` (`contestada`, `corregida`, `sacada`) y `texto_hash`, que prueba qué se dijo. El libro público no muestra las claves que terminan en `_hash` |
| `comercio.relay_recibido` | Deja de escribirse. Los que hay quedan |

Nunca llevan el texto. Cada tipo nuevo necesita su frase en `sellosEnPalabras.ts` y su fila en `docs/MATRIZ_SELLOS.md`.

## 9. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | La tabla, las rutas, el control, los avisos y el borrado | 5.7 parte A, 5.13 partes A y B, 5.19 parte A |
| B | Preguntar y leer, en «Un producto» y en «La vidriera de un comercio» | A, el 5.10 y los dibujos |
| C | «Mi comercio · mensajes» pasa a «Preguntas». Se retira lo viejo | A, el 5.8 y los dibujos |

B y C salen juntas: una pregunta sin nadie que la pueda contestar es peor que el mensaje de hoy.

## 10. Listo cuando

Quien no lo programó intenta cada uno y ninguno funciona. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Averiguar quién preguntó, con sesión de titular, de moderación y de administración, en todas las rutas y en los sellos | No aparece ni la cuenta ni un seudónimo |
| 2 | Saber si dos preguntas a dos comercios propios son de la misma persona | No hay ningún dato que las una |
| 3 | Leer sin sesión una pregunta sin contestar, por la lista o por su código | No aparece |
| 4 | Contestar con un reclamo sin comprobar, o siendo titular de otro comercio | 403 |
| 5 | Poner un teléfono, un alias o un enlace en la pregunta o en la respuesta | 400, y el texto no queda en ninguna tabla ni registro |
| 6 | Contestar «sí, tengo garrafas» | Espera revisión. No se ve |
| 7 | Contestar «sí, es apto celíacos» en una oferta que no lo tiene comprobado | Espera revisión. No se ve |
| 8 | Retirar la pregunta mientras el comercio contesta | Gana una sola. Si se retiró, el comercio recibe 409 y no se publica nada |
| 9 | Retirar la pregunta de otra cuenta | 404 |
| 10 | Mandar 30 preguntas al mismo comercio desde una cuenta | Entran 2 |
| 11 | Preguntar estando bloqueado y comparar con un comercio que apagó las preguntas | Es igual |
| 12 | Pasar el comercio a otra persona | Las respuestas del titular anterior dejan de verse en el momento |
| 13 | Mirar la base a los 91 días | `usuario_id` está en `null` en las contestadas y las sin contestar no están |
| 14 | Buscar la forma de subir una pregunta en la lista | No hay votos ni orden que elegir |
| 15 | Llamar a la ruta vieja de mensajes | 404 |

Además, accesibilidad AA de las tres pantallas a 390 y 360 px, en claro y oscuro.

## 11. Lo que decide la DH al firmar

1. **El comercio puede sacar una respuesta suya.** Deja de verse y se guarda 3 años por si hay un reclamo (§3 y §4).
2. **Si cambia el titular**, las respuestas del anterior dejan de verse hasta que el nuevo las haga suyas (§4).
3. **El comercio puede apagar las preguntas** (§6).
4. **Una pregunta sin contestar vence a los 30 días** y quien preguntó se entera (§4).
5. **Los números para empezar:** 5 preguntas por día, 2 esperando por comercio, y 30 días sin preguntar después de 3 sacadas por la moderación.
6. **Hace falta un titular comprobado** para preguntar. Hoy alcanza con que alguien lo haya reclamado (§2).
7. **«Sin TACC» escrito a mano** espera revisión si no está comprobado, en las respuestas y en las ofertas (§5).
8. **El freno por devolución se saca** cuando el comercio devolvió todas las vencidas, no una sola. Precisa la especificación del 5.13 (§6).

Para el abogado, sin frenar este paquete: qué papel alcanza para comprobar «sin TACC» en un comercio chico, si una respuesta obliga al comercio igual que la publicidad, y cuánto conviene guardarla.
