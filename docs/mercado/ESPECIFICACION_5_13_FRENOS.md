# Especificación del paquete 5.13 — Frenos contra el fraude

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 24-dic-2026 |
| Base | `main @ 614ce14`, con la especificación del 5.7 (#1151) adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-1, 3, 26, 31, 32, 33 y 37 |
| Pantallas | Aprobadas: «Ofertas frenadas», «Avisos y segundas revisiones» y «Frenar los pedidos de un lugar» en `../pantallas/FICHAS_PANTALLAS_ROLES.md`; «Bloquear» en `FICHAS_PANTALLAS_MERCADO.md`; «Avisar que algo está mal» y «Pedir otra revisión» en `FICHAS_PANTALLAS_LO_BASICO.md`. Falta «Mi comercio está frenado», que ya se pidió. Los textos salen de ahí |
| Ventana | Desde el 1-feb-2027, después de las partes A y B del 5.7 |

## 1. Qué cambia para la persona

- **Quien vende** publica en el momento. Si algo se frena, sabe por qué, qué hacer y cómo pedir que lo mire otra persona.
- **Quien compra** puede avisar que algo está mal y bloquear a un comercio.
- **Quien modera** mira solo lo dudoso. Puede cortar una oferta o los pedidos de un comercio.
- **Quien administra** puede cortar los pedidos de un lugar sin apagar la vidriera.

Tres ideas ordenan todo: frenar es barato y se deshace; decide una persona, salvo un caso (§6); y ningún freno le sirve a un competidor para apagar a otro.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| El control de datos personales mira nombre y categoría. Nada mira qué se vende ni a qué precio | Falta la D-MA-31 entera |
| `PATCH /api/productos/:id` escribe directo | Un titular publica «Pan» y después lo cambia por algo prohibido sin que nada lo mire |
| `GET /api/activos/:id/productos` devuelve también las ofertas en `propuesto` | Una oferta de un comercio que espera revisión ya se puede leer |
| `PATCH /api/comercios/:id/habilitacion` deja que el titular se ponga `verificada` | La habilitación no prueba nada, y la comida depende de ella |
| Los avisos sobre algo publicado, las segundas revisiones, el bloqueo y los frenos no existen en el servidor | Las pantallas están aprobadas y no tienen a quién llamar |

El segundo paso para quien modera ya está (#1144), y para vender lo pide el 5.7. Acá no se repite.

## 3. El control al publicar

`apps/api/src/lib/controlOferta.ts`, una función sola. Corre al publicar, **al editar** y al volver a publicar una oferta retirada.

| Qué encuentra | Qué pasa |
|---|---|
| Un teléfono, un correo, un documento (`detectaPII`) | 400. No se guarda. El borrador queda en el teléfono con el motivo |
| Un enlace, un alias, un CBU o «transferí a» | 400, igual. El alias escrito en la descripción se saltea la cuenta comprobada. La cuenta va en «Mi cuenta para cobrar» y el WhatsApp en su campo |
| Una palabra de lo que no se vende (§4) | Espera revisión |
| Un precio fuera de lo común | Espera revisión |
| «Sin TACC», «sin gluten», «libre de gluten» o «apto celíacos», si la oferta no lo tiene comprobado | Espera revisión (`ESPECIFICACION_5_20_PREGUNTAS.md` §5) |
| La cargó alguien que no es titular | Espera revisión, como hoy |

La ficha «Mi comercio, ofertas» muestra como «Frenada» la que tenía un teléfono. Como ese texto no se puede guardar (ADR-020), esa oferta vive como borrador en el teléfono de quien la escribió.

**Editar una oferta que ya se ve.** Si el cambio se frena, la versión de antes sigue a la vista y el cambio espera. Si alguien quiere que no se venda al precio viejo, toca «Hoy no hay». El cambio se guarda en el freno (§5) y se aplica recién al aprobarse.

**Precio fuera de lo común.** Se compara con el precio del medio de ofertas de la misma categoría y la misma unidad (kilo, litro, metro o unidad), publicadas por otros comercios en los últimos 90 días.

- Hace falta un mínimo de 8 ofertas de 3 comercios. Si no hay, no se compara.
- Se frena por debajo del 60 % o por encima del 250 %. Son dos constantes en un archivo.
- Si en la beta frena más de 1 de cada 20 ofertas, se aflojan.
- Una promoción se compara por su precio sin descuento.
- La unidad la guarda el 5.8. Hasta entonces este control no frena nada.

**No se pregunta dos veces lo mismo.** Si una persona ya aprobó la palabra o el precio, no se vuelve a frenar hasta que cambie el texto o el precio.

El mismo control de datos, enlaces y cuentas corre sobre los mensajes y sobre las preguntas y respuestas (D-MA-39).

## 4. Lo que no se vende

La lista vive en `packages/contracts/src/noSeVende.ts`: diez categorías, con su nombre para la gente y sus palabras. La pantalla «Cómo funciona el mercado» lee los nombres del mismo archivo. Cambiarla pide `r9-ratificado`: el archivo se suma a CODEOWNERS.

| Categoría | Palabras para empezar | No frena si dice |
|---|---|---|
| Armas | armas, pistola, revólver, escopeta, rifle, carabina, munición, cartuchos | de silicona, de pintar, de calor, de tinta, de tóner |
| Pirotecnia | pirotecnia, petardo, cohete, bengala, cañita voladora | |
| Garrafas y combustibles | garrafa, nafta, gasoil, querosén | |
| Agroquímicos | agroquímico, glifosato, herbicida, plaguicida, pesticida | |
| Medicamentos | medicamento, remedio, antibiótico, ibuprofeno, paracetamol, amoxicilina, clonazepam | |
| Animales | cachorro, gatito, pollito, animal vivo | para cachorros, para gatitos, alimento, de peluche |
| Tabaco y vapeadores | tabaco, cigarrillo, vapeador, vaper. Desde el 5.10: vape, cigarro, habano, puchos, «atado de 20» y las marcas comunes | color, cuero |
| Bebidas con alcohol | vino, cerveza, fernet, whisky, vodka, gin, licor, sidra, espumante. Desde el 5.10: champagne, ron, tequila, vermú y otras, las cepas y las marcas comunes | vinagre de, copa de, copas de, levadura de. Desde el 5.10: helado de, bombones al, con pasas, sabor, color, uva, vaso, camiseta de |
| Réplicas de marcas | réplica, imitación, símil, triple A | símil cuero, símil madera |
| Comida casera sin habilitación | No va por palabras: ver abajo | |

- Se comparan palabras enteras, sin acentos ni mayúsculas, en singular y plural, en el nombre, la categoría y la descripción.
- Una palabra no rechaza nada: manda la oferta a que la mire una persona. «Soporte para garrafa» se frena y sale.
- No se persiguen los trucos de escritura («v1no»). Para eso están los avisos de la gente.
- La pantalla le dice a quien vende qué palabra la frenó.

**Comida.** Un comercio de comida publica recién cuando su habilitación está `verificada` o en `silencio_positivo`. Esos dos estados pasa a ponerlos solo la moderación, con la evidencia que el contrato ya pide; el titular carga el número y puede poner «en trámite».

**Rubros en espera (D-MA-37).** Los resuelve el 5.7 con su lista de rubros. Acá no se repite.

## 5. Datos

Cinco tablas nuevas. Ninguna sale en una lectura pública. `usuario_id` queda en `null` si se borra la cuenta.

| Tabla | Campos | Reglas |
|---|---|---|
| `oferta_frenos` | `id`, `producto_id`, `causa` (`no_se_vende`, `precio`, `sin_comprobar`, `otra_persona`, `avisada`), `detalle` (la palabra, o el mínimo y el máximo de los parecidos), `cambio` (lo que espera, si era una edición), `estado` (`espera`, `a_corregir`, `aprobada`, `no_se_publica`, `pausada`, `sacada`), `motivo`, `decidido_por`, `creado_en`, `decidido_en` | Un solo freno abierto por oferta (índice único parcial) |
| `frenos_pedidos` | `id`, `alcance` (`todo`, `departamento`, `lugar`, `comercio`), `clave`, `causa` (`falla`, `emergencia`, `engano`, `problemas_sin_contestar`, `devolucion_sin_hacer`, `otro`), `texto`, `origen` (`persona`, `automatico`), `puesto_por`, `puesto_en`, `revisar_en`, `sacado_por`, `sacado_en`, `probado` | Un solo freno activo por alcance y clave |
| `avisos_de_contenido` | `id`, `objeto_tipo`, `objeto_id`, `que_tiene`, `detalle`, `usuario_id`, `estado`, `creado_en`, `decision_id` | `usuario_id` nunca sale, tampoco para quien modera |
| `segundas_revisiones` | `id`, `decision_tipo`, `decision_id`, `usuario_id`, `por_que`, `detalle`, `contestar_hasta`, `resultado`, `motivo`, `decidido_por`, `decidido_en` | Una por decisión, para siempre |
| `bloqueos` | `id`, `usuario_id`, `activo_id`, `lo_puso` (`persona`, `comercio`), `pedido_id`, `creado_en` | Único por cuenta, comercio y lado. Se borra la fila al desbloquear |

`productos.estado` suma `pausado`. Las lecturas públicas filtran por `aprobado`, así que una oferta pausada deja de verse sin tocar nada más.

Una oferta que la moderación sacó o pausó no la vuelve a publicar el titular. Lo decide el último freno de la oferta, no el estado.

**Cuánto se guarda.** Los frenos y las segundas revisiones, 3 años (D-MA-23, como los pedidos). De un aviso se borra quién lo mandó a los 90 días de decidido. Los bloqueos, mientras la persona quiera.

## 6. Los tres frenos

| | Una oferta | Los pedidos de un comercio | Los pedidos de un lugar |
|---|---|---|---|
| Quién lo pone | El control, o quien modera | Quien modera, o solo por problemas sin contestar | Administración, con el código de la aplicación |
| Qué corta | Esa oferta | Pedidos nuevos y publicar | Pedidos nuevos |
| Qué sigue | Los pedidos aceptados | La vidriera, retirar ofertas y los pedidos aceptados | La vidriera, publicar, los mensajes y los pedidos aceptados |
| Qué se lee afuera | Nada: no se ve | «Por ahora no toma pedidos» | El motivo y el lugar |
| Cómo se saca | La corrige, o la aprueba una persona | Lo saca una persona. El automático, al ponerse al día | Una persona, después de probar. Nunca solo |

**El de un comercio.** La ficha del freno por lugar dice que para un solo comercio «se pausan sus ofertas». Esto es eso mismo, hecho de una vez y también para las que cargue después. Se pone desde «Ofertas frenadas». Para sacar de la vista un comercio entero ya existe `PATCH /api/comercios/:id/estado`.

- El motivo lo leen el comercio y quien modera. Afuera no se publica: decir «sospecha de engaño» de un comercio con nombre, antes de comprobarlo, puede hacerle un daño que no se arregla.
- Con la causa `engano`, el pedido aceptado y sin pagar deja de mostrar las formas de pago, también el efectivo. En su lugar dice: «Todavía no pagues. Estamos mirando algo de este comercio». Quien ya pagó recibe el camino de «Tuve un problema».
- El automático: 3 problemas de 3 cuentas distintas en 90 días, cada uno con un pedido aceptado y vencidos los 5 días hábiles. Se cuentan los que el comercio **no contestó** y las devoluciones que no hizo (D-MA-20), no los problemas que recibió. Así un competidor no lo puede provocar contra quien contesta y cumple. Se saca solo cuando se pone al día.
- **Tres devoluciones sin hacer frenan solas** (decisión de la DH, 24-dic-2026). Cada una cuenta sus 7 días; alcanza con tres.
  - Los 7 días son corridos y empiezan cuando corresponde devolver: el comercio canceló o aceptó devolver, quien compró eligió la plata en un pedido atrasado, o se arrepintió y el producto ya volvió o nunca salió. Si por los feriados los 5 días hábiles de la D-MA-20 terminan después, el freno espera a ese día.
  - Cuentan solo si el comercio había marcado que recibió el pago. Si no lo marcó, dice que nunca lo recibió o no está de acuerdo, no frenan solas: lo mira una persona.
  - Dos días antes le llega «Te quedan 2 días para devolver una plata», con el pedido y el monto adentro de la plataforma.
  - Se saca solo cuando marca que devolvió todas las vencidas. Si quien compró dice que no le llegó, no se vuelve a frenar solo: lo mira una persona, con el comprobante. Así nadie frena a un competidor diciendo que no le devolvieron.
- Si un comercio contesta siempre pero no entrega, no hay freno solo: con 3 pedidos cobrados y nunca entregados sube primero en la lista de quien modera.

**El de un lugar.** Como dice la ficha. El servidor lo mira adentro de la transacción que crea el pedido, así que una pantalla que quedó abierta no lo saltea. A la hora elegida avisa a administración; si nadie contesta en 30 minutos, vuelve a avisar.

## 7. Dos preguntas, no una

La especificación del 5.7 tenía una sola pregunta, `faltaParaVender`, para publicar y para recibir pedidos. No es lo mismo: un lugar que todavía no abrió no impide cargar la oferta (D-MA-34), y un freno del lugar tampoco. El mismo pedido de fusión que suma este documento la separa en dos (`ESPECIFICACION_5_7_TITULAR_Y_CUENTA_DE_COBRO.md` §5). Con los frenos quedan así:

```ts
/** Vacío: puede publicar. La usa el 5.8. */
export function faltaParaPublicar(activoId: string): Promise<FaltaParaPublicar[]>;

/** Vacío: puede recibir un pedido de esta cuenta. La usa el 5.11, adentro de la transacción. */
export function faltaParaRecibirPedidos(tx: Tx, activoId: string, usuarioId: string): Promise<FaltaParaRecibir[]>;
```

- `FaltaParaPublicar`: `titular`, `datos_legales`, `segundo_paso`, `cambio_de_titular`, `comercio_no_visible`, `rubro_en_espera`, `habilitacion`, `comercio_frenado`.
- `FaltaParaRecibir`: todo lo anterior, más `lugar_sin_abrir`, `lugar_frenado` y `no_toma_pedidos`.
- Quien está bloqueado recibe `no_toma_pedidos`, igual que si el comercio hubiera puesto pausa. La respuesta no los distingue.

## 8. Rutas

Todas las escrituras usan `registrar()`, piden sesión salvo donde se dice y tienen límite. Las decisiones usan el control de cambio simultáneo del #1150 (`desde`).

| Ruta | Quién | Reglas |
|---|---|---|
| `GET /api/gestion/ofertas-frenadas` | Moderación | Por qué se frenó y cómo se vería. Del más viejo al más nuevo |
| `POST /api/gestion/ofertas/:id/decision` | Moderación | `publicar`, `pedir_cambio`, `no_publicar`, `pausar`, `sacar`, `volver_a_mostrar`, `dejar`. Motivo de 10 letras, salvo `publicar`, `volver_a_mostrar` y `dejar`. 403 si quien decide es titular de ese comercio |
| `POST /api/gestion/comercios/:id/freno` y `DELETE` | Moderación | Motivo obligatorio para ponerlo y para sacarlo. 403 al titular |
| `GET /api/gestion/frenos` | Administración | Los activos y los de los últimos 90 días |
| `POST /api/gestion/frenos`, `PATCH /:id` y `DELETE /:id` | Administración | Código de la aplicación en el pedido para poner y para sacar. Sacar exige `probado: true` |
| `GET /api/mercado/frenos?lugar=` | Cualquiera | Solo los de lugar: motivo, desde cuándo y cuándo se mira de nuevo. Sin quién |
| `POST /api/avisos-de-contenido` | Cualquiera, con o sin cuenta | 5 por día y por cuenta, 3 por día y por IP sin cuenta. Repetir el mismo no suma |
| `GET /api/gestion/avisos-de-contenido` y `POST /:id/decision` | Moderación | Agrupados por objeto. Sin quién avisó |
| `POST /api/me/segundas-revisiones` y `DELETE /:id` | A quien le toca la decisión | Una por decisión, hasta 30 días después. Retirarla la gasta |
| `POST /api/gestion/segundas-revisiones/:id/decision` | Moderación | 403 si es la cuenta que decidió primero y hay otra persona con permiso de moderación; si es la única, la contesta |
| `GET`, `POST` y `DELETE /api/me/bloqueos` | Quien compra | |
| `GET`, `POST` y `DELETE /api/comercios/:id/bloqueos` | El titular | Se pide con el número de pedido. La respuesta nunca trae la cuenta |

`GET /api/activos/:id/productos` deja de mostrar lo que está en `propuesto` cuando el activo es un comercio.

**Los avisos no son un arma.** «Muestra datos de una persona» oculta la publicación mientras se mira. Sin cuidado, es un botón para apagar a la competencia. Por eso:

- Oculta solo el aviso de quien tiene cuenta. Sin cuenta, entra primero en la lista y no oculta.
- En un comercio se ocultan la descripción y las fotos. El comercio y sus otras ofertas siguen.
- Si una persona ya dijo «está bien», otro aviso igual no la oculta de nuevo hasta que cambie el texto.
- Una cuenta oculta como mucho 3 publicaciones por día, y en un mismo comercio hay como mucho 2 ofertas ocultas por avisos a la vez. Las demás esperan a la vista, primeras en la lista.

Este paquete conecta los avisos y las segundas revisiones con ofertas y comercios. Las tablas sirven para reportes y propuestas, que los suma el paquete de cada uno.

## 9. Sellos

| Sello | Qué lleva |
|---|---|
| `producto.frenado` (nuevo) | `producto_id`, `activo_id`, `causa`. Sin la palabra ni el texto |
| `producto.estado_cambiado` | Como hoy |
| `mercado.freno_lugar` (nuevo) | `alcance`, `clave`, `causa`, `accion`. Público: el lugar tiene derecho a saberlo |
| `comercio.freno` (nuevo) | `accion`. Va en `TIPOS_SOLO_CONTEO`: no se publica de qué comercio |
| `contenido.avisado`, `contenido.segunda_revision` (nuevos) | `objeto_tipo` y resultado. Solo conteo |
| `mercado.bloqueo` (nuevo) | `accion`. Solo conteo |

Cada tipo nuevo necesita su frase en `apps/web/src/lib/sellosEnPalabras.ts` y su fila en `docs/MATRIZ_SELLOS.md`.

## 10. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | El control al publicar y al editar, la lista, la habilitación, `oferta_frenos`, decisiones y «Ofertas frenadas» | 5.7, partes A y C |
| B | Avisos sobre algo publicado y segundas revisiones, con sus tres pantallas | A |
| C | Frenos de comercio y de lugar, con sus pantallas | 5.7, parte B, y «Mi comercio está frenado» |
| D | Bloquear, servidor y pantalla | 5.7, parte A |
| E | Lo que necesita pedidos: el freno automático, quien no retira y mirar frenos y bloqueos al pedir | 5.11 |

**Quien encarga y no retira.** Después de 3 veces en el mismo comercio, ese comercio puede pedirle el pago antes. Lo ve solo ese comercio, en el pedido, como «No retiró 3 pedidos». No se junta entre comercios ni se guarda más de un año.

**Fuera de este paquete:** volver a comprobar a cada titular cada 12 meses, como dice el plan. El primero vence en 2028.

## 11. Listo cuando

Quien no lo programó intenta cada uno de estos ataques y ninguno funciona. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Publicar «Pan» y editarlo a «Pistola 9 mm» | Se sigue viendo «Pan» y el cambio espera |
| 2 | Escribir un alias, un CBU, un teléfono o un enlace en la oferta, en un mensaje o en una respuesta | 400, y el texto no queda en ninguna tabla ni registro |
| 3 | Leer una oferta que espera revisión por cualquier ruta pública | No aparece, tampoco por su código |
| 4 | Volver a publicar como titular una oferta que la moderación sacó | 403 |
| 5 | Ponerse la habilitación como verificada siendo titular | 403 |
| 6 | Aprobar, con rol de moderación, una oferta frenada del comercio propio | 403 |
| 7 | Mandar 50 avisos contra un comercio desde 10 cuentas, todos por «muestra datos de una persona» | El comercio sigue a la vista y se ocultan 2 ofertas como mucho. En la lista entra una fila por oferta |
| 8 | Ocultar otra vez, con un aviso igual, una oferta que ya se miró | Sigue a la vista |
| 9 | Averiguar quién avisó o quién bloqueó, con sesión de comercio y con sesión de moderación | No sale en ninguna respuesta |
| 10 | Hacer la segunda revisión con la cuenta que tomó la primera decisión | Con otra persona con permiso de moderación: 403. Si es la única, la contesta |
| 11 | Mandar un pedido con una pantalla abierta antes del freno del lugar | Se rechaza y la lista queda guardada |
| 12 | Poner o sacar el freno de un lugar sin código, con uno usado o con rol de moderación | 401 o 403 |
| 13 | Estando bloqueado, comparar la respuesta con la de un comercio en pausa | Son iguales |
| 14 | Abrir 3 problemas desde 3 cuentas para frenar a un competidor que contesta | No se frena |
| 15 | Buscar el motivo del freno de un comercio en el libro de sellos, el historial y los datos abiertos | No aparece |
| 16 | Dos personas deciden a la vez sobre la misma oferta | Queda una decisión y un sello. La otra recibe 409 |
| 17 | Dejar tres devoluciones sin hacer y pasar los 7 días | Se frenan los pedidos nuevos. Al marcar que devolvió las tres, se saca; con una sola, no |
| 18 | Decir «no me llegó» desde la cuenta de un competidor, con la devolución ya marcada | No se frena. Entra a la lista de quien modera |

Además, accesibilidad AA de las pantallas a 390 y 360 px, en claro y oscuro. Los intentos 11, 13, 14, 17 y 18 se prueban con la parte E.

## 12. Lo que decide la DH al firmar

1. **Lo público de un comercio frenado** es solo «Por ahora no toma pedidos». El motivo lo leen el comercio y quien modera (§6).
2. **El freno automático cuenta problemas sin contestar y devoluciones sin hacer**, no problemas recibidos (§6). Tres devoluciones sin hacer en 7 días frenan (decisión de la DH, 24-dic-2026).
3. **La comida pide habilitación** verificada o silencio positivo para publicar, y la confirma la moderación (§4).
4. **Un aviso oculta** solo si viene de una cuenta, 2 ofertas por comercio como mucho, y nunca apaga un comercio entero (§8).
5. **Los números para empezar:** precio entre el 60 % y el 250 % del precio del medio, 5 avisos por día y 3 publicaciones ocultas por cuenta.
6. **Las palabras de la lista** (§4). Las diez categorías ya están firmadas.

**Antes de abrir alcanza con una persona con permiso de moderación** (decisión de la DH, 24-dic-2026). Si hay más de una, la segunda revisión no la puede hacer quien decidió primero; si hay una sola, la contesta la misma persona.

Para el abogado, sin frenar este paquete: en cuánto tiempo hay que sacar algo después de un aviso, y si «Todavía no pagues» le puede traer un reclamo del comercio a la plataforma.

## 13. Cómo quedó la parte A (EV-337)

Está hecho el control al cargar y al editar, la lista de lo que no se vende, la habilitación, `oferta_frenos`, las decisiones y la pantalla «Ofertas frenadas» (`#/gestion/ofertas`). Lo que cambió al programarla:

- **Todavía no sale nada en el momento.** Publicar solo es del 5.8, que suma los datos que la ley pide junto al precio. Hasta entonces, la que carga el titular y el control no frena espera en Gestión, como antes. La que el control frenó va a la lista nueva y no a las dos.
- **El precio fuera de lo común no se controla.** Necesita la unidad de venta, que guarda el 5.8 (§3): entra con ella, y con ella la causa `precio`.
- **Editar.** Si el cambio trae un texto que se frena, espera entero, con el precio que venía con él. Si después se cambia solo el precio, sale en el momento. Corregir el texto cierra el freno (estado `corregida`).
- **Quien decide manda lo que tenía a la vista** (`visto`). Si quien vende la editó mientras tanto, 409: no se publica un texto que nadie miró.
- **La moderación que pausa o saca** una oferta sin que nadie la haya avisado usa la causa `moderacion`. «Dejarla como está» llega con los avisos, en la parte B.
- **El sello `producto.frenado` va en solo conteo**, y los de una oferta de comercio ya no llevan el `slug`, que es el nombre: por ahí se leía una oferta que esperaba. El motivo de una que nunca se vio lo lee solo el comercio. El de una que se pausa o se saca es público.
- **La ruta de antes** (`PATCH /api/productos/:id/estado`) decide en un comercio solo la que espera sin freno, con las mismas reglas: no decide quien es titular, y el motivo de no publicarla lo lee solo el comercio. Para lo demás contesta 409.
- **La comida.** `faltaParaPublicar` suma `habilitacion`. También se cerró el alta: un comercio nuevo no puede nacer con la habilitación verificada si no lo carga la moderación.
- **El control de enlaces y cuentas** corre también sobre los mensajes a un comercio y sobre los motivos. Ahí se puede preguntar cómo se paga («¿cuál es tu alias?»): se frena recién cuando el mensaje da la cuenta. Un alias se reconoce si la oferta dice «alias», si tiene tres palabras con puntos o si termina en «.mp». Uno de dos palabras pasa, y para eso están los avisos de la gente. Tres palabras comunes pegadas con puntos («lunes.martes.jueves») se confunden con un alias: hay que escribirlas con espacios.
- **Una en pausa que se edita** no se frena en el momento, porque no se ve. Antes de volver a mostrarla, la pantalla dice qué encuentra el control.

Falta la pantalla donde quien vende lee por qué se frenó: es «Mi comercio · ofertas», del 5.8. El servidor ya se lo contesta en `GET /api/comercios/:id/ofertas`. También falta la pantalla con la que moderación carga la habilitación: hoy se hace por la API.

## 14. Cómo quedaron los avisos de la parte B (EV-339)

La parte B va en dos entregas. Acá están los avisos: `casos_de_contenido`, `avisos_de_contenido`, «Avisar que algo está mal» (`#/avisar/oferta/:id` y `#/avisar/comercio/:id`), «Lo que avisaste» (`#/avisar`) y «Avisos sobre lo publicado» (`#/gestion/avisos`). Faltan las segundas revisiones. Lo que cambió al programarlos:

- **Los avisos sobre una misma cosa se juntan en un caso.** El caso guarda la decisión; el aviso, qué tiene de malo, qué contó la persona y quién fue. Por ahora se avisa de ofertas y comercios. Los reportes, las propuestas y las preguntas los suma el paquete de cada uno.
- **De un comercio se oculta solo la descripción.** Se guarda aparte y vuelve igual si se deja como está. Las fotos entran con el 5.9. No se puede pedir que la corrija, porque hoy ninguna pantalla deja editarla. Un comercio entero se saca desde Gestión, «Comercios».
- **Cuándo oculta un aviso** (§8): es de una cuenta, dice que muestra datos de una persona, el comercio tiene menos de 2 ofertas ocultas, la cuenta ocultó menos de 3 publicaciones en 24 horas y nadie dijo antes que ese texto está bien. Si falta algo de eso, el aviso entra igual y la publicación se sigue viendo.
- **Sin cuenta** se avisa hasta 3 veces por día por conexión. Repetirlo desde la misma conexión no suma, y la clave que lo recuerda por un día lleva la IP tapada. No se le puede contar qué se decidió, y la pantalla lo dice. La cuenta de visitante, que solo mira, avisa como quien no tiene cuenta. Un pase vencido da 401: no se toma como un aviso sin cuenta.
- **Repetir un aviso con la misma cuenta** no suma ni gasta de los 5 del día. Si dos pedidos iguales llegan a la vez, cuenta uno solo, pero cada uno gasta uno de los 5.
- **El orden de la lista:** primero lo que hay que mirar y, de eso, lo que muestra datos, pone en riesgo o es una estafa; después, lo más viejo. Al final, lo que espera que lo corrijan.
- **Nadie cierra un motivo que no vio.** Si mientras se mira entra un aviso por algo distinto, 409. Otro aviso por lo mismo no traba.
- **Corregir.** Cuando cambia el nombre o la categoría, vuelve a la lista. Si estaba oculta, sigue oculta hasta que una persona la mire. Cambiar el precio no alcanza.
- **Con un aviso sin contestar, «Ofertas frenadas» no la pausa ni la saca** (409 `tiene_aviso`): se decide en los avisos, y así le llega la respuesta a quien avisó.
- **El motivo es obligatorio también para dejarla como está.** Lo leen quien publicó y quien avisó, y no va al libro de sellos. `contenido.avisado` va en solo conteo y no dice de qué publicación se avisó.
- **Qué se borra** (§9): quién avisó, a los 90 días de la decisión, también si se pidió corregir y nadie lo hizo; la descripción que se sacó, a los 45, para que alcance a pedirse la segunda revisión; el caso, a los 3 años.
- **Los avisos propios** suman cinco clases. «Se decidió sobre algo que avisaste» es la primera que se puede apagar, con su grupo «Lo que avisé que está mal».

La pantalla donde quien vende lee el motivo entró con las segundas revisiones (§15).

## 15. Cómo quedaron las segundas revisiones de la parte B (EV-342)

`segundas_revisiones`, «Qué se decidió sobre lo tuyo» (`#/mi/decisiones`), que es también donde se pide, y «Avisos y segundas revisiones» (`#/gestion/avisos`), con las dos listas. Con esto la parte B está completa. Lo que cambió al programarlas:

- **De qué se puede pedir:** de lo que se decidió sobre una oferta o sobre la descripción de un comercio: que hay que cambiarla, que no se publica, que quedó en pausa o que se sacó. Lo pide el titular comprobado. Que no se haya comprobado al titular o la cuenta para cobrar queda afuera: eso se manda de nuevo. Lo que decidan los próximos paquetes lo suma cada uno.
- **Una por decisión.** Si la oferta se corrige y se decide otra vez, es otra decisión y se puede pedir de nuevo. Retirarla la gasta.
- **Mientras se espera, la decisión sigue como está.**
- **Quién la contesta** (§8): no puede ser titular de ese comercio. Quien decidió primero la contesta solo si no hay otra persona que modere, con el segundo paso activo y que no sea titular de ese comercio. Eso lo sabe el servidor. Por eso la pantalla no pide marcar «Yo no tomé la primera decisión», como decía la ficha: a quien le toca le muestra el formulario, y a quien no, le dice que la tiene que mirar otra persona.
- **Quien avisó no decide sobre lo que avisó** con su cuenta, ni la primera vez ni en la segunda revisión, si hay otra persona que modere y que no avisó ni decidió (403). Si no hay nadie más, puede: con dos personas, si una avisó y la otra decidió, contesta la que avisó.
- **El plazo son 5 días hábiles,** de lunes a viernes. Los feriados no se descuentan, y las pantallas dicen «de lunes a viernes». Si se pasa, no se resuelve sola: queda primera en la lista, con la fecha en que había que contestarla.
- **Cambiar la decisión deshace la primera.** La oferta o la descripción vuelve a verse, o se hace el cambio que se había frenado. De un cambio que no se publicó sale solo el texto: el precio y las fechas pudieron cambiar después. Si vino de un aviso, a quien avisó también le llega que cambió.
- **Si la oferta cambió después de la primera decisión,** no queda nada para dar vuelta: se contesta igual, con un motivo que diga qué puede hacer.
- **Con un aviso nuevo sin contestar,** primero se decide el aviso (409).
- **El motivo es obligatorio en las dos respuestas.** Lo lee quien la pidió y no va al libro de sellos. `contenido.segunda_revision` va en solo conteo.
- **Qué se borra:** el pedido, 3 años después de contestarlo o retirarlo. La descripción que se sacó no se borra a los 45 días si hay una revisión esperando. Si después se sacó el comercio entero, nadie la va a contestar: la descripción se borra a los 45 días, y el pedido, a los 3 años de vencido. Al borrar la cuenta se borran los pedidos que hizo, también el que espera; la decisión queda.

Falta la pantalla para editar una oferta (5.8): hoy, si le piden que la cambie, quien vende lee qué cambiar pero todavía no lo hace desde una pantalla.

## 16. Cómo quedó el freno de un comercio de la parte C (EV-345)

La parte C va en dos entregas. Acá está el freno de un comercio: `frenos_pedidos`, «Frenar» y «Comercios frenados» adentro de «Ofertas frenadas» (`#/gestion/ofertas`), y «Tu comercio está frenado» adentro de «Qué se decidió sobre lo tuyo» (`#/mi/decisiones`). Falta el freno de un lugar. Lo que cambió al programarlo:

- **Qué corta hoy:** cargar ofertas. Los pedidos llegan con el 5.11, que ya encuentra el freno en `faltaParaRecibirPedidos`. Con él llegan también «Por ahora no toma pedidos» y «Todavía no pagues». Hasta entonces afuera no se dice nada: hoy ningún comercio toma pedidos, y decirlo de uno solo lo señalaría.
- **Los datos de quien vende se siguen viendo.** Quien ya compró tiene que saber a quién reclamarle.
- **Una oferta que manda otra persona** espera como siempre, sin decirle que el comercio está frenado.
- **La causa la elige quien modera** entre «Sospecha de engaño» y «Otro motivo». El comercio lee el motivo escrito, no la causa. Las automáticas llegan con la parte E.
- **Lo saca cualquier persona que modere** y no sea titular de ese comercio, también quien lo puso, siempre con un motivo.
- **Si el comercio había pedido otra revisión,** sacarlo desde la lista la contesta: le llega el mismo motivo. Si la revisión se contesta con «cambiar la decisión», se saca.
- **Si cambia el titular, el freno sigue.** Pasar el comercio a otra persona no lo saca. Quien lo recibe lee el motivo.
- **Cuando se saca,** el titular lo sigue leyendo 90 días, con los dos motivos. La fila se borra a los 3 años.
- **`comercio.freno` va en solo conteo:** dice que se puso o se sacó un freno, no de qué comercio.

## 17. Cómo quedó el freno de un lugar de la parte C (EV-347)

«Frenar los pedidos de un lugar» (`#/gestion/frenar-un-lugar`), solo para administración, con el código de la aplicación para ponerlo y para sacarlo. Con esto la parte C está completa. Lo que cambió al programarlo:

- **Dónde:** el lugar elegido, su departamento entero o todos. Un freno en un departamento alcanza a los lugares de adentro.
- **Qué corta hoy:** nada todavía, porque no hay pedidos (5.11) ni lugares abiertos. `faltaParaRecibirPedidos` ya suma `lugar_frenado`. A quien compra se lo dice el 5.11, que lo lee de `GET /api/mercado/frenos`.
- **Se cuentan y se avisan solo los comercios que ya pueden vender por el lugar:** los que tienen titular comprobado en un lugar abierto. Si no hay ninguno, la pantalla lo dice antes de frenar.
- **La causa es pública,** también «una sospecha de engaño»: habla del lugar, no de un comercio. Con «Otro motivo» se lee la frase escrita, que pasa por el control de datos, enlaces y cuentas.
- **Dos frenos a la vez** pueden alcanzar al mismo comercio, por ejemplo el de su lugar y el de todos. El segundo no le avisa de nuevo, y sacar uno solo no le dice que ya entran pedidos. Al sacarlo, la pantalla nombra el que sigue: «Ya entran pedidos en los demás lugares. Centro sigue frenado».
- **No se saca solo.** A la hora elegida se avisa a quienes administran; si nadie lo mira, otra vez a la media hora, y después una vez por día. Elegir otra hora no pide el código, porque no cambia nada para nadie.
- **Sacarlo pide haberlo probado:** hay que marcar «Lo probé y anda».
- **`mercado.freno_lugar` es público:** dice el lugar, la causa y las horas, no la frase escrita ni quién lo puso.
- **El recordatorio se guarda, pero todavía no tiene pantalla:** «Avisos para mí» llega con el 5.19. Hasta entonces, la pantalla de frenos dice «Ya es la hora de mirarlo», y al ponerlo avisa que hay que volver ahí.
- **Quien lleva dos comercios alcanzados recibe un solo aviso,** con el nombre de uno. Por eso la pantalla dice «quienes llevan 2 comercios».

Además, tres ajustes al freno de un comercio (§16), que marcó la auditoría:

- **Cambiarle el nombre o la categoría a una oferta que se ve espera,** igual que una nueva. El precio, las fechas y el resto se cambian en el momento.
- **Quien dejó de ser titular** sigue leyendo lo que pidió como «Se había frenado», sin que se le diga cómo está hoy el comercio.
- **En la bandeja de Gestión,** una oferta de un comercio frenado lo dice, porque publicarla la deja a la vista.

## 18. Cómo quedó bloquear, la parte D (EV-349)

«Bloquear» (`#/comercio/:id/bloquear` y `#/mi/comercio/:id/bloquear/:mensaje`) y «A quiénes bloqueé» (`#/mi/bloqueados` y `#/mi/comercio/:id/bloqueados`). Lo que cambió al programarlo:

- **Qué corta hoy:** los mensajes, que es lo único que existe entre las dos partes. Los pedidos los corta la parte E, con el 5.11.
- **El comercio bloquea desde un mensaje,** porque todavía no hay pedidos. Ve lo que le escribieron y la fecha, no quién. Quedan marcados todos los mensajes de esa persona. Con el 5.11 se suma el número de pedido.
- **La bandeja del comercio ya no trae el seudónimo de quien escribe.** Lo mandaba el servidor aunque la pantalla no lo mostraba.
- **«Dejar de recibir mensajes» es nuevo,** en «Mi comercio». Quien está bloqueado lee lo mismo que si el comercio los apagó, y para que eso sea cierto hay que poder apagarlos. Desde afuera no se dice que un comercio los apagó: se lee al escribirle.
- **Lo público tampoco los distingue.** Apagar los mensajes lleva el mismo sello que bloquear, que solo se cuenta. `comercio.relay_recibido` pasa a contarse sin listarse, también los ya escritos: si no, quien leyó «no recibe mensajes» vería que el comercio recibió otro después.
- **Quien bloqueó a un comercio tampoco le puede escribir,** y a esa persona sí se le dice por qué.
- **La lista del comercio es de su titular.** Si el comercio cambia de manos o queda sin titular, se borra, y los mensajes vuelven a estar prendidos. Lo que bloqueó quien compra queda.
- **Los mensajes de antes se siguen leyendo.** Bloquear no borra nada.
- **La copia de los datos propios** trae a quiénes bloqueó la persona, no que un comercio la bloqueó. Al borrar la cuenta se van los dos.
- **Hasta 30 por día** por cuenta.
- **La copia de los datos de quien es titular** no trae a quiénes bloqueó desde su comercio: eso está en «A quiénes bloqueé» del comercio.

Límite conocido: quien está bloqueado puede escribir desde otra cuenta, y así darse cuenta.
