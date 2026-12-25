# Especificación del paquete 5.11 — Encargos y pago directo

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 25-dic-2026 |
| Base | `main @ 4d46a87`, con las especificaciones del 5.8 y del 5.10 adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-3, 9, 15 a 18, 20, 21, 23, 28, 32 y 34 |
| Pantallas | Aprobadas: «Mi lista», «Un oficio», «Mi encargo», «Mis pedidos», «Cómo salió» y «Tuve un problema» en `../pantallas/FICHAS_PANTALLAS_MERCADO.md`; «Mi comercio · encargos», «Contestar un problema», «Dónde entrego» y «Cómo me fue» en `FICHAS_PANTALLAS_MI_COMERCIO.md`. «Cambiar o cancelar un pedido» y «Plata para devolver» están dibujadas y van en el #1149 |
| Ventana | Después del 5.10 y de la parte de adentro del 5.19 |

## 1. Qué cambia para la persona

- **Quien compra** arma su lista, la manda, ve cómo pagarle al comercio y sabe siempre en qué quedó.
- **Quien vende** contesta con un toque y cobra en su cuenta, sin que la plataforma toque la plata.
- **Si algo sale mal,** queda escrito qué pasó, qué contestó el comercio y qué plata falta devolver.

Tres ideas ordenan todo: lo que se lee antes de confirmar es lo que vale; cada paso lo da quien corresponde y nadie por otro; y la plataforma nunca dice «pagado» por su cuenta.

Este paquete deja pedir para **pasar a buscar**. Que lo lleven, la dirección, las franjas y el código de entrega son del 5.17. Los dos hacen falta para abrir.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| No hay encargos, presupuestos, problemas ni devoluciones en el servidor | Las pantallas están aprobadas y no tienen a quién llamar |
| `pedidos` y `/api/pedidos` ya existen: son los reclamos a Vialidad. `mercado_pedidos` es de las compras entre varios | Acá las tablas y las rutas se llaman `encargos` |
| Nada en el servidor cuenta días hábiles | Los 5 días hábiles de un problema y de una devolución no se pueden calcular |
| El servidor no guarda el correo de atención ni el CUIT del comercio | Los suma el 5.7: la copia del pedido sale de ahí |

## 3. Tres caminos que no se mezclan

Un encargo tiene tres cosas que avanzan por separado. Si fueran una sola, «pagado» y «listo» se pisarían.

| Camino | Valores |
|---|---|
| **El encargo** | `enviado`, `aceptado`, `terminado`, `no_puede`, `cancelado`, `sin_respuesta` |
| **El pago** | `al_retirar`, `falta`, `dice_que_pago`, `no_la_ve`, `entro` |
| **La entrega** | `sin_empezar`, `listo`, `retirado`. El 5.17 suma los de la entrega |

Quién da cada paso:

| Paso | Lo da |
|---|---|
| Enviar, cancelar, «Ya pagué», «Ya lo retiré», «Me llegó la devolución» | Quien compró |
| Aceptar, «No puedo», «Entró la plata», «Todavía no la veo», «Ya está listo», «Ya lo retiró», «Ya la devolví» | El comercio |
| `sin_respuesta` | El reloj |

- **Terminar.** Alcanza con que uno de los dos diga que se retiró. Si lo dice solo el comercio, quien compró puede decir «No lo retiré» durante 7 días, y eso abre un problema.
- **Sin respuesta.** Un encargo sin contestar vence a las 48 horas o cuando pasa el día pedido, lo que llegue primero. Ya no se puede aceptar. No es una cancelación: nunca estuvo reservado. Después de aceptado, ninguno se cancela solo.
- Un encargo no vuelve atrás. Corregir un «Entró la plata» marcado sin querer se puede durante 10 minutos.

## 4. Pedir

1. **La lista** vive en el teléfono. Para saber si algo cambió manda solo los códigos y las cantidades, sin cuenta.
2. **Revisar.** El servidor arma el resumen completo, con el precio de hoy, y lo devuelve con una huella. Eso es lo que se ve en «Revisá tu pedido» (5.12).
3. **Confirmar** manda esa huella. Si cambió un precio, una promoción o quién vende, 409 con el resumen nuevo y hay que confirmar otra vez.
4. En la misma transacción se mira `faltaParaRecibirPedidos` (5.13 §7), se crea el encargo y se guarda la copia.

- **La copia** es ese mismo resumen: qué, precios, quién vende, pago, arrepentimiento y garantía. No se modifica. Lo que se acepte después se agrega abajo, con su hora.
- **El número** es de 5 cifras al azar y único en el comercio. No va en orden: el siguiente diría cuánto vende y serviría para retirar lo de otro.
- **Un comercio por encargo.** Si la lista tiene tres comercios, son tres encargos.
- Sin precio no se puede encargar. Una oferta «Hoy no hay» o vencida, tampoco.
- Nadie le encarga a su propio comercio.
- **Topes.** 10 encargos por día y 5 sin contestar a la vez por cuenta. 2 sin contestar en el mismo comercio.
- **Si el lugar no abrió,** la lista sirve para llevarla y la pantalla lo dice.

## 5. Pagar directo

- **Cuándo se ve.** El alias, el CBU, el enlace y el teléfono del comercio salen solo en `GET /api/encargos/:id`, solo para quien compró y solo entre `aceptado` y el final. No se guardan en el teléfono.
- **Qué se ve.** `cuentaVisible()` (5.7) en el momento de mirar, con el nombre de quién es y el monto. Si hay un cambio de cuenta en espera, ninguna: se ofrece efectivo.
- **«Ya pagué»** anota la hora y qué cuenta estaba a la vista. Si después hay una duda, se sabe adónde fue la plata.
- **«Todavía no la veo»** lleva a revisar el banco y a avisar de nuevo, una vez por día. Si el comercio no contesta en un día, se ofrece «Contar un problema».
- **No se sube ningún comprobante.** No hay campo ni ruta para mandarlo.
- **Freno por engaño** (5.13 §6): deja de mostrar cómo pagar en el momento, también a quien ya tenía el encargo aceptado.
- El QR llega con la parte D del 5.9, que no depende del guardado de fotos.

## 6. Cambiar, cancelar y devolver

**Quien compró.**

| Momento | Qué puede |
|---|---|
| Enviado | Cancelar |
| Aceptado, sin pagar y sin estar listo | Cancelar. El comercio se entera |
| Pagado o listo, y tiene arrepentimiento | Arrepentirse, sin explicar. Si no lo retiró, se cancela ahí mismo |
| Pagado o listo, y no tiene arrepentimiento | No lo cancela solo: ve el teléfono para arreglarlo, y «Tuve un problema» |

**El comercio** cancela siempre con motivo, que lee solo quien compró. No cambia nada más sin que quien compró acepte. El total nunca sube solo (D-MA-29).

**Una devolución** nace sola cuando se cancela algo con la plata adentro, cuando corresponde por un arrepentimiento o cuando el comercio la ofrece en un problema.

- Guarda el monto, por qué, el medio y dos fechas: 5 días hábiles y 7 corridos. La que termina después es la que cuenta para el freno (5.13 §6).
- El comercio marca «Ya la devolví» y quien compró contesta si le llegó. La plataforma no ve la cuenta de nadie.
- «Todavía no» no frena a nadie. Al vencer el plazo ofrece contar un problema.
- Si el comercio dice que nunca cobró, no cuenta para el freno y lo mira una persona.

**Los días hábiles.** Lunes a viernes, menos los feriados nacionales y los de San Juan. Van en una tabla que carga administración cada año. Dos meses antes de fin de año, si falta el siguiente, avisa. Con el año sin cargar no se vence nada: ante la duda, no se frena a un comercio.

## 7. Presupuestos de un oficio

- El pedido lleva qué se necesita, para cuándo y en qué zona. El texto pasa el control de datos del 5.13.
- El oficio contesta un precio, si incluye los materiales y hasta cuándo vale, o «Tengo que verlo antes». Pasada la fecha no se puede aceptar.
- Al aceptar se ve el teléfono. Recién ahí se da la dirección, por llamada. La plataforma no la pide.
- Si cambia el precio, vale el primero hasta que acepten el nuevo.
- El precio de un presupuesto no lo ve nadie más: ni otros oficios, ni las cifras del lugar.

## 8. Tuve un problema

- Lo leen las dos partes. No se publica, no se cuenta en la ficha y no cambia el orden de nada.
- El comercio contesta **una vez**, dentro de los 5 días hábiles: lo cambio, devuelvo la plata, termino el trabajo o no estoy de acuerdo.
- «Devuelvo la plata» abre la devolución de §6. Así no queda en una promesa.
- Se abre hasta 30 días después de terminar, y uno por encargo. Si es por la garantía, mientras dure la garantía.
- Retirarlo lo saca de la vista del comercio en el momento y no cuenta para el freno.
- Si no contesta o no sirve, se baja lo escrito en un archivo, con las fechas, para reclamar afuera. La plataforma no decide quién tiene razón.
- **Quien modera no los lee.** Puede leer uno solo si está frenando a ese comercio o si una de las partes lo pide, y queda anotado en `accesos_a_datos`.
- La foto llega cuando exista el guardado del 5.9, que está suspendido. Hasta entonces el botón no aparece.

## 9. El arrepentimiento

El servidor va acá y la pantalla va en el 5.12, con el texto que revisa el abogado.

- Sin cuenta y sin motivo. El código sale en el momento: `AR-` y 8 letras o números. Con 4, como en el dibujo, se podría adivinar.
- Con el código se ve en qué quedó, sin el nombre del comercio ni qué se compró. 10 intentos por hora y por IP.
- Si trae un número de encargo que coincide con el comercio y la fecha, se une a ese encargo. Si no, le llega igual al comercio como «No encontramos el encargo» y **no cuenta para ningún freno**: si no, cualquiera frena a un competidor con compras inventadas.
- El correo va cifrado, lo ve solo el comercio y se borra a los 90 días.
- **Mandar el código por correo** depende de la ola 8. Hasta entonces se muestra para copiar y la pantalla no dice que lo mandó. La plataforma no manda mensajes de texto, así que pide un correo y no un teléfono.

## 10. Cómo salió y cómo me fue

- Tres preguntas de sí o no, una vez por encargo terminado y hasta 60 días después. Se cambia durante 7 días.
- **Cuenta una vez por persona:** vale la última respuesta de cada una en 12 meses. Se muestra desde 5 personas.
- **La suma se actualiza los lunes.** Si cambiara al instante, el comercio sabría quién contestó mal.
- «Cómo me fue» lo ve solo el titular. «Abrieron tu ficha» es un contador por día, sin quién, y no suma las visitas del titular.

## 11. Dónde entrego y cerrar

- **Dónde entrego** guarda el precio por lugar, del más chico al más grande. Si dos lugares alcanzan, vale el más chico. Se muestra y se cobra con el 5.17.
- **Cerrar del todo** (lo dejó pendiente el 5.7): pide el código y no se puede con encargos, problemas o devoluciones abiertos. El comercio deja de verse, se borran el teléfono y la cuenta, y las copias siguen sus 3 años.

## 12. Datos

| Tabla | Qué guarda | Hasta cuándo |
|---|---|---|
| `encargos` | Número, comercio, quién compró, los tres caminos, total, para cuándo, `version` | 3 años. Después queda la cantidad por mes y departamento |
| `encargo_cosas` | Oferta, cantidad y precio del momento | Con el encargo |
| `encargo_copias` | El resumen aceptado y lo que se sumó. Solo se agrega | 3 años |
| `encargo_pasos` | Qué pasó, cuándo y de qué lado. Solo se agrega | 3 años |
| `presupuestos` | §7 | 3 años. El texto, 90 días si no se aceptó |
| `problemas` | §8 | 3 años |
| `devoluciones` | §6 | 3 años |
| `arrepentimientos` | Código, comercio, qué, cuándo, correo cifrado | 3 años, y el correo 90 días |
| `como_salio` | Las tres respuestas | 12 meses |
| `feriados` | Fecha, nombre y si es nacional o de San Juan | Siempre |

Si alguien borra su cuenta, `usuario_id` queda en `null` y el resto sigue su plazo: el comercio también necesita su constancia.

**Lo que nunca ve el comercio:** nombre, alias, correo, teléfono, cuenta ni un número que se repita de una compra a otra. Ve «No retiró 3 pedidos» (5.13), que se calcula para ese comercio.

**Los sellos.** `encargo.paso` (nuevo): qué paso y el departamento, en `TIPOS_SOLO_CONTEO`. Sin el comercio, el número ni quién. Un sello no se borra y una compra sí se tiene que poder olvidar. La constancia de cada parte es `encargo_pasos`.

## 13. Rutas

Las escrituras usan `registrar()`, `turno(tx, 'encargo:' + id)` y `version`. Lo ajeno contesta 404.

| Ruta | Quién | Reglas |
|---|---|---|
| `POST /api/mercado/lista` | Cualquiera | Qué cambió de lo que está en la lista. No guarda nada |
| `POST /api/encargos/revisar` | Cualquiera | El resumen y su huella |
| `POST /api/encargos` | Con sesión | §4. La misma clave devuelve el mismo encargo |
| `GET /api/me/encargos` y `GET /api/encargos/:id` | Quien compró | `no-store` |
| `POST /api/encargos/:id/cancelar`, `/pague`, `/retire`, `/no-retire` | Quien compró | §3 y §6 |
| `GET /api/comercios/:id/encargos` | El titular | Los tres grupos, de a 20 |
| `POST /api/comercios/:id/encargos/:n/…` | El titular | `aceptar`, `no-puedo`, `entro`, `no-la-veo`, `listo`, `retiro`, `cancelar` |
| `POST /api/presupuestos` y sus pasos | Cada lado, los suyos | §7 |
| `POST /api/encargos/:id/problema`, `/retirar`, `/cierre` | Quien compró | §8 |
| `POST /api/comercios/:id/problemas/:n/respuesta` | El titular | Una sola |
| `GET /api/me/devoluciones` y `GET /api/comercios/:id/devoluciones`, con sus pasos | Cada lado, las suyas | §6 |
| `POST /api/arrepentimientos` y `POST /api/arrepentimientos/ver` | Cualquiera | §9. 5 por día y por IP. El código va en el cuerpo |
| `PUT /api/encargos/:id/como-salio` | Quien compró | §10 |
| `GET /api/comercios/:id/como-me-fue`, `PUT /:id/zonas` y `POST /:id/cerrar` | El titular | §10 y §11 |
| `GET` y `PUT /api/gestion/feriados` | Administración | |

**Avisos.** Usa las clases del 5.19: «Pedido nuevo», «Dice que pagó», «Un problema», «Un arrepentimiento», «Te quedan 2 días», «Aceptado, o no puede» y «Te toca elegir algo». Suma tres que no van al teléfono: «Cancelaron un pedido» y «Contestaron tu presupuesto», al comercio; y «Contestaron tu problema», a quien compró.

## 14. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | Revisar, confirmar, contestar, copia, pasos y cancelar | 5.8, parte A; 5.13, partes C y D; 5.19, parte A |
| B | Pagar directo | A y 5.7, parte B |
| C | Pantallas «Mi lista», «Mi encargo», «Mis pedidos» y «Mi comercio · encargos» | B, y «Revisá tu pedido» del 5.12 |
| D | Presupuestos y «Un oficio» | C |
| E | Problemas, devoluciones, feriados y el freno automático (5.13, parte E), con sus pantallas | C |
| F | El servidor del arrepentimiento | E |
| G | Cómo salió, cómo me fue, dónde entrego y cerrar | E |

## 15. Listo cuando

Quien no lo programó intenta cada uno de estos ataques y ninguno funciona. Cada uno queda además como prueba automática.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Leer el encargo de otra persona cambiando el código | 404 |
| 2 | Mandar un total o un precio propio al confirmar | Se ignora: lo pone el servidor |
| 3 | Confirmar con un resumen viejo, después de un cambio de precio | 409 con el nuevo |
| 4 | Tocar «Confirmar» dos veces, o sin señal y de nuevo | Un encargo, una copia y un aviso |
| 5 | Ver el alias o el teléfono antes de que acepten, después de terminar o con la cuenta en cambio | No llegan al navegador |
| 6 | Marcar «Entró la plata» siendo quien compró, o «Ya pagué» siendo el comercio | 403 |
| 7 | Aceptar y cancelar en el mismo momento desde los dos lados | Queda uno. El otro recibe 409 |
| 8 | Encargarle al propio comercio para sumar «Salió como decía» | 403 |
| 9 | Contestar «Cómo salió» 10 veces con 10 encargos de la misma cuenta | Cuenta una |
| 10 | Saber quién contestó mal mirando la suma después de cada entrega | Cambia solo los lunes |
| 11 | Frenar a un competidor con arrepentimientos inventados | No cuentan |
| 12 | Adivinar códigos de arrepentimiento | Se corta a los 10. No se ve ningún dato |
| 13 | Cambiar la copia después de aceptada, también desde la base con la cuenta de la API | Rechazado |
| 14 | Unir dos compras de la misma persona siendo el comercio | No hay ningún dato en común |
| 15 | Encontrar una compra en los sellos, los datos abiertos, el RAG o los registros | No está |
| 16 | Contar 5 días hábiles con un feriado de San Juan en el medio | Se corre un día |
| 17 | Cerrar el comercio con plata para devolver | 409, y dice qué falta |
| 18 | Mandar un pedido a un lugar que no abrió, a un comercio frenado o estando bloqueado | Se rechaza y la lista queda guardada |

Además, accesibilidad AA de las doce pantallas a 390 y 360 px, en claro y oscuro.

## 16. Lo que hay que corregir en las pantallas

1. **«Mi lista» y «Mi encargo»:** dicen que la dirección se da por teléfono. Con entrega se carga en «Cómo lo recibís» (5.17). Por teléfono queda solo en los oficios.
2. **«Mi encargo»:** faltan «No contestó», «Cancelar» con el encargo aceptado y sin pagar, y «No lo retiré».
3. **«Mi lista»:** «Para cuándo» se elige acá y otra vez en «Cómo lo recibís». Alcanza con una.
4. **«Botón de arrepentimiento»:** pide «un correo o un teléfono» y el código tiene 4 letras. Son un correo y 8.
5. **«Cómo salió»:** falta decir que la suma cambia los lunes.
6. **«Tuve un problema»:** la foto no aparece hasta el 5.9.
7. **«Mi comercio · encargos»:** dice «Te va a llamar para decirte adónde llevarlo». Pasa a mostrar la dirección, con el 5.17.

## 17. Lo que decide la DH al firmar

1. **Un encargo sin contestar vence** a las 48 horas o al pasar el día pedido (§3).
2. **Aceptado y sin pagar, quien compró puede cancelar** hasta que esté listo. Ya pagado, solo si tiene arrepentimiento (§6).
3. **Alcanza con que una parte diga que se retiró,** y la otra tiene 7 días para negarlo (§3).
4. **El número de encargo es al azar** (§4).
5. **«Salió como decía» cuenta una vez por persona y cambia los lunes** (§10).
6. **Un arrepentimiento sin encargo que coincida no cuenta para frenar** (§9).
7. **Quien modera no lee los problemas,** salvo un freno o a pedido de una parte (§8).
8. **Los números para empezar:** 10 encargos por día, 5 sin contestar a la vez, 30 días para contar un problema.

Para el abogado, sin frenar este paquete: si un comercio que publicó una oferta puede contestar «No puedo» sin incumplir (ley 24.240, artículo 7); si alcanza con mostrar el código de arrepentimiento en pantalla mientras no haya correo; y si 3 años de copia alcanzan.
