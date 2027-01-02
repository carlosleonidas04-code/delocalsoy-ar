# Especificación del paquete 4.10: el encuentro, el lugar exacto y el hilo

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 1-ene-2027 |
| Base | `main @ 549bb14` |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe |
| Pedido | El cuaderno de la DH («la ciudad interfaz, el territorio interfaz») y su respuesta «Si me cierran» a las tres piezas, el 1-ene-2027 a las 19:49. La lectura completa está en [este documento](https://claude.ai/artifact/VjTPc62vM9w2UPX3EwfcGs) |
| Reglas que aplica | ADR-027, 036, 069, 074 y 094; D-PL-23 a 26; D-MA-23; D-VI-13 y 14 |
| Ventana | Con la ola 4, del 22-mar al 16-may. No mueve la beta ni el mercado |

Esa respuesta aprueba el rumbo de las tres piezas. Las reglas de abajo son nuevas y esperan la firma. La herencia de funciones a los barrios (D-AR-5), los cinco principios y la licencia del código siguen sin decidir y no entran acá.

## 1. Qué cambia para la persona

- **Quien vive en el lugar** ve en una sola lista la asamblea, la feria, el taller y la jornada de su barrio, con día, hora y lugar.
- **Quien abre la ficha de una plaza** encuentra lo que se reportó, lo que se propuso, lo que viene y lo que ya se hizo ahí.
- **Quien reportó** puede seguir qué pasó después: la propuesta, la asamblea, la presentación al organismo y la vuelta al lugar.
- **Quien organiza** carga las cosas una vez y se ven en todos lados.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| La asamblea es un día dentro de un tema (`procesos_participacion.asamblea_fecha`) | No tiene hora ni lugar, y la pantalla aprobada los muestra |
| La convocatoria de voluntariado tiene título, cupo y plazo | No guarda el día, el horario ni qué llevar |
| Ferias (5.15) y eventos (5.29) están dibujados | No tienen tabla. Cada paquete crearía la suya |
| Un reporte tiene un punto y un barrio | No se sabe que es «en la plaza» |
| Un mural tiene una esquina, y un tema, solo el departamento | Lo mismo |
| La señal de cada reporte ya guarda cuándo cambió (`senales.cambio_en`) | Ninguna pantalla dice hace cuánto está igual |
| Una propuesta tendrá hitos con fecha: presentada, recibida, ejecutada (D-PL-22) | No se unen con el reporte de donde salió |

## 3. El encuentro

**Un encuentro es un grupo que invita a un lugar, un día y para algo.** Es una sola pieza. Cada clase le suma lo suyo sin copiar el día ni el lugar.

### Las clases

| Clase | Quién invita | Cuándo se ve | Lo propio, en su tabla |
|---|---|---|---|
| Asamblea | Quien abre un tema de «Decidir juntos», en nombre de un grupo | Al abrir el tema, como hoy | Ideas, argumentos y lo que se resolvió |
| Jornada (voluntariado) | Una organización confirmada por un referente | Al publicarla, como dice su ficha | Cupo, acuerdo de la ley 25.855 y quiénes se anotaron |
| Feria | Cualquiera la suma. Para dar puestos, una organización confirmada | Después de la revisión | Puestos |
| Evento (taller abierto, música, visita, deporte, fiesta) | Quien lo organiza o es parte del grupo (D-VI-13) | Después de la revisión | Precio de la entrada |

- **La feria precisa una diferencia entre dos fichas.** La regla común dice que las ferias las arma una organización confirmada, y la pantalla deja que cualquiera sume una. Se cumplen las dos: sumarla es avisar que existe, y dar puestos es organizarla.
- **Una clase que alguien cobra** sigue siendo una oferta del mercado.
- **Una salida con guía o de aventura** sigue sin entrar (D-VI-13).

### Datos

**`encuentros`**

| Campo | Qué guarda |
|---|---|
| `clase`, `titulo`, `detalle` | Qué es y para qué. Con el control de datos personales de siempre |
| `tipo` | Solo en un evento: los tipos del filtro «¿Qué te gusta?» (música y teatro, patrimonio, deporte, cielo y naturaleza, fiestas del pueblo) |
| `nodo_key`, `subnodo_key` | El departamento y el barrio o paraje |
| `lugar_activo_id` o `lugar_feature_id` | El lugar con ficha (§4). Uno de los dos |
| `invita_tipo`, `invita_nombre`, `organizacion_id` | El grupo, la institución, el municipio o el comercio. Nunca una persona |
| `estado` | `espera`, `a_corregir`, `publicado`, `no_publicado` |
| `sin_escalones`, `como_se_entra`, `entrada` | `si`, `no` o `sin_dato`; un detalle corto («por el costado»); gratis, a la gorra o con entrada |
| `cargado_por` | La cuenta. No sale en ninguna respuesta |
| `ofrece` | En una asamblea: cuidado de chicos, intérprete, traslado o letra grande, y hasta qué día se pide cada uno |
| `que_paso`, `cuantos_fueron` | Lo que se cuenta después |

**`encuentro_fechas`**: el encuentro, desde, hasta, si está confirmada, si se suspendió y por qué. Una fila por día. Así entran un taller de cuatro martes y los tres encuentros de una mesa por sorteo.

- Las horas se guardan con su zona y se muestran en hora de San Juan.
- `procesos_participacion`, `voluntariado_convocatorias` y `asamblea_metrica_sesiones` (la revisión anual del ADR-068) suman `encuentro_id`, que puede quedar vacío.
- `asamblea_fecha` y `sesion_fecha` quedan, para no romper lo que ya funciona. Las calcula el servidor en la misma transacción, desde las fechas del encuentro. Nadie las manda aparte. La espera de 30 días del ADR-068 sigue igual.
- **Cuándo se puede resolver un tema:** cuando pasó el `hasta` de su última fecha confirmada y no suspendida. Sin ninguna, no se resuelve. Hoy se mira solo el día y se corta a las 23:59 UTC, las 20:59 de San Juan: una asamblea de 20 a 22 se podría cerrar antes de terminar.
- **Los temas que ya existen** quedan sin encuentro. La pantalla muestra el día y dice «Todavía no dijeron la hora ni el lugar». Quien abrió el tema los puede sumar.
- «Terminó» no se guarda: sale de la fecha, como «Sin respuesta» en los pedidos.

### Reglas

1. **D-EN-1. Una sola pieza.** Todo lo que junta gente en un lugar y un día usa `encuentros`. Ningún paquete crea otra tabla para eso.
2. **D-EN-2. Invita un grupo.** Se ve el nombre del grupo, nunca el de una persona. Dice «Organización confirmada» solo si lo es y la cuenta forma parte. Si no, dice «Lo escribió quien abrió el tema, sin comprobar».
3. **D-EN-3. En un lugar con ficha, nunca en una casa.** Si el lugar no está, se propone en el mismo paso y se revisan los dos juntos. Una asamblea en un lugar que espera revisión se ve igual, y en vez del lugar dice «Lugar a confirmar»: ni el nombre ni la dirección salen hasta que se apruebe. Si no, por ahí entraría la dirección de una casa.
4. **D-EN-4. Cada clase conserva su control**, el de la tabla de arriba.
5. **D-EN-5. Tres palabras: confirmado, falta confirmar y suspendido.** Suspender o cambiar la fecha pide un motivo y sale al instante. Lo hace quien lo cargó o quien modera; en una jornada o una feria con puestos, también la organización que la hace. La D-VI-13 lo permite al instante solo para suspender: acá se amplía al cambio de fecha. En una feria o un evento ya publicado, cambiar el nombre, el detalle o el lugar vuelve a revisión, y mientras tanto se ve lo anterior. El suspendido se ve hasta su fecha.
6. **D-EN-6. No se guarda quién va.** «Pienso ir» suma uno sin anotar la cuenta. Lo que alguien necesita para participar (traslado, intérprete, cuidado de chicos, letra grande) tampoco la lleva. Hay dos excepciones, porque ahí la persona se anota: la jornada, que pide un acuerdo por la ley 25.855, y la mesa por sorteo. Siguen con sus reglas.
7. **D-EN-7. «Avisame si cambia» es aparte y voluntario, y nunca junta una cuenta con una asamblea.** En una asamblea y en un evento no guarda nada en el servidor: el teléfono recuerda cuáles seguís y muestra el cambio al abrir. En una feria y en una jornada sí usa la cuenta para avisar. Al día siguiente se borran las dos cosas, el pedido y los avisos que se mandaron. No lo ve quien organiza.
8. **D-EN-8. Después se cuenta qué pasó.** Una asamblea y una jornada lo piden. Si a los 7 días nadie lo contó, dice «Todavía no contaron qué pasó». La cantidad de personas se muestra desde 5.
9. **D-EN-9. Van por fecha.** Sin «me gusta», sin comentarios, sin chat y sin decir cuál junta más gente.
10. **D-EN-10. No entra un acto de un partido ni de una campaña.** Lo decidió la DH el 1-ene-2027 («No entran»). Una sesión del concejo, una fiesta patronal o una reunión de la unión vecinal sí. Quien revisa rechaza lo otro con ese motivo. La asamblea no pasa por revisión previa: si se usa para eso, se avisa y la moderación la saca.

**Por qué no se guarda quién va.** Ir a una asamblea puede mostrar una opinión política, y pedir un intérprete, un dato de salud. La [ley 25.326](https://www.argentina.gob.ar/normativa/nacional/ley-25326-64790/actualizacion) llama sensibles a los dos (artículo 2) y prohíbe armar archivos que los revelen, aunque sea de manera indirecta (artículo 7). Un seudónimo no alcanza, porque es siempre el mismo.

**Cómo se hace.** El teléfono crea una clave al azar y con ella se puede sacar el «Pienso ir». La sesión se pide solo para frenar a quien quiera inflar el número. Seis cuidados:

- La fila guarda el encuentro y la huella de la clave. No lleva hora, y su código es al azar: un `cuid` tiene la hora adentro.
- El límite de intentos usa la cuenta, pero su clave en Redis no nombra el encuentro.
- La clave viaja en el cuerpo del pedido. En la ruta quedaría en el registro del servidor.
- Cada necesidad es una fila suelta, con su propia clave para sacarla. No se junta con las otras ni con el «Pienso ir» de la misma persona.
- Si son menos de 5, la pantalla no muestra el número.
- Lo borrado sigue hasta 35 días en las copias de respaldo (D-MA-23), y la pantalla de privacidad lo dice.

Alguien podría sumar dos veces desde dos teléfonos: para calcular las sillas no importa.

**Y el viaje.** «Sumar a mi viaje» sigue solo en el teléfono (D-VI-14). En los eventos no aparece «Pienso ir», y lo que la persona sigue queda en el teléfono. Las pantallas de turismo piden los encuentros de todo el departamento, sin mandar las fechas que eligió la persona; la cuenta la hace el teléfono.

## 4. El lugar exacto

Un reporte, un mural, un tema, una propuesta y un encuentro pueden decir a qué lugar con ficha pertenecen.

- El dato son dos columnas opcionales, `lugar_activo_id` y `lugar_feature_id`, con una como máximo. Es la misma forma que ya usa `lugar_aportes`, porque las fichas salen de dos tablas.
- Se aceptan solo los que `lugaresPublicados` abre como «lugar» o «patrimonio». Un comercio tiene su propia ficha y no entra.
- Si el lugar se retira, el reporte queda como estaba, sin el enlace.

### Reglas

1. **D-LE-1. Es opcional.** Un pozo en una esquina cualquiera sigue siendo un punto.
2. **D-LE-2. Lo dice una persona.** Al reportar se puede elegir «Es en un lugar con nombre» y buscarlo entre los del barrio. Si alguno tiene punto y está a menos de 30 metros, aparece primero como pregunta: «¿Es en la Plaza de ejemplo?». Nunca se enlaza solo. Los 30 metros son los de las paradas (D-PL-4), provisionales hasta probarlos en el lugar. «Reportar en una plaza» ya pide la plaza: guarda ese dato acá.
3. **D-LE-3. No cambia el reporte.** El punto, el tema y el estado quedan iguales.
4. **D-LE-4. Un lugar protegido no se ofrece.** Su ficha dice la zona y no el punto; un reporte enlazado lo mostraría. Si un lugar pasa a protegido, los enlaces dejan de verse.
5. **D-LE-5. Se puede corregir.** Lo corrigen quien lo cargó y quien modera. Queda en el historial qué cambió y qué rol lo hizo.

### La ficha del lugar

Suma cuatro partes. La que no tiene nada no aparece:

| Parte | De dónde sale |
|---|---|
| Qué pasa acá | Reportes abiertos con ese lugar |
| Qué se hace | Propuestas y temas con ese lugar |
| Lo que viene acá | Encuentros con fecha por delante |
| Lo que pasó acá | Reportes resueltos, encuentros terminados y murales, del más nuevo al más viejo |

«Lo que pasó acá» se lee de lo que ya está guardado. No hay una tabla de historia. No nombra personas.

**Después de la primera beta:** un cartel con código QR que abre la ficha de esa plaza, como el que ya existe para barrios y departamentos.

## 5. El hilo

El hilo une lo que nace de un mismo problema.

**`vinculos`**: de qué sale, a qué va, de qué clase es y cuándo se unió. Cuatro clases:

| De | A | Cuándo se crea |
|---|---|---|
| Reporte | Propuesta | Al armar la propuesta con ese reporte |
| Propuesta | Asamblea | Cuando quien convoca la suma |
| Asamblea | Propuesta | Al armar una propuesta con lo que se resolvió |
| Propuesta o jornada | Reporte | Cuando la propuesta llega al hito «ejecutada» o la jornada cuenta que se hizo, para volver a mirar |

El servidor los crea junto con el paso que los causa. Nadie arma un hilo a mano.

**La tabla `pedidos` no se toca.** Sus cinco bloques son los de la nota a Vialidad y la carga quien administra. Presentar una propuesta es un hito de la propuesta, con su comprobante, y lo registra quien la armó, como ya está decidido. El hilo lo lee de ahí. La D-PL-23 queda como está.

### Reglas

1. **D-HI-1. No todo pasa por los cinco pasos.** Una luz quemada va del reporte a la comprobación. La pantalla muestra solo los pasos que hubo.
2. **D-HI-2. Cada reporte abierto dice hace cuánto está igual:** «Hace 18 días que está en evaluación». Aparece desde los 7 días. Es un dato neutro, como en las propuestas (D-PL-25): sin rojo, sin «retraso» y sin comparar organismos (D-PL-26). El plazo de silencio de 30 días de las propuestas no cambia: los 7 días son solo desde cuándo se muestra la cuenta en un reporte.
3. **D-HI-3. La cuenta vuelve a cero solo si cambia el estado.** Si un vecino pasa y dice «sigue igual», los días siguen corriendo. Si no, los vecinos taparían la demora al participar.
4. **D-HI-4. Una propuesta que juntó su respaldo se ofrece a quien convoca la próxima asamblea de su barrio**, o de su departamento si el barrio no tiene una con fecha. Quien convoca la suma o escribe por qué no, y las dos respuestas se ven en la propuesta. Si la suma, se trata junto al tema y se escribe qué se dijo de ella, sin cambiar lo que se resolvió sobre el tema. Nadie le mete un punto a la asamblea de otro. Que falte una asamblea no frena presentarla al organismo.
5. **D-HI-5. Que se haya hecho lo confirma alguien en el lugar.** Siguen valiendo «¿Pasaste por ahí?» para un reporte y las tres personas de la D-PL-24 para una propuesta.

## 6. Cuánto se guarda

Se suma a la tabla de la D-MA-23. Lo borra el worker.

| Dato | Hasta cuándo |
|---|---|
| La clave de cada «Pienso ir» | El día siguiente. Queda la cantidad, si son 5 o más |
| Lo que alguien necesita para participar, con su clave | El día siguiente |
| «Avisame si cambia» en una feria o una jornada, y los avisos que mandó | El día siguiente, o antes si la persona lo saca o borra su cuenta. Es menos que los 90 días de los demás avisos |
| Qué cuenta cargó el encuentro, y el seudónimo de quien abrió el tema (`abierto_por_hash`) | Un año después de la última fecha, o antes si borra su cuenta |
| El encuentro y qué pasó | Queda como historia del lugar |

## 7. Rutas

| Ruta | Quién |
|---|---|
| `GET /api/encuentros?lugar=&desde=&hasta=&clase=` y `GET /api/encuentros/:id` | Cualquiera |
| `GET /api/encuentros/mios` | Con sesión, lo que cargó |
| `POST /api/encuentros` | Con sesión. Solo feria y evento: la asamblea y la jornada se crean desde su propia ruta |
| `PATCH /api/encuentros/:id` y `PATCH /api/encuentros/:id/fechas/:fechaId` | Quien lo cargó o quien modera; la organización, en la jornada y en la feria con puestos |
| `PATCH /api/encuentros/:id/estado` | Moderación, y no si lo cargó la misma persona |
| `POST /api/encuentros/:id/pienso-ir` y `/necesito`, y `POST …/sacar` en cada una | Con sesión, sin guardar la cuenta. La clave va en el cuerpo |
| `PUT` y `DELETE /api/encuentros/:id/avisame` | Con sesión. Solo feria y jornada |
| `GET /api/encuentros/:id/necesidades` | Quien organiza. Cantidades, sin cuentas |
| `PATCH /api/reportes/:id/lugar` | Quien reportó o quien modera |
| `GET /api/lugares/:id/historia` | Cualquiera |

- **Sellos:** `encuentro.propuesto`, `encuentro.decidido`, `encuentro.cambiado`, `encuentro.suspendido`, `encuentro.contado`, `reporte.lugar_dicho` y `vinculo.creado`. «Pienso ir», lo que alguien necesita y «Avisame» **no llevan sello**: el registro es público y no se puede borrar. Por lo mismo, ningún sello de estos nombra el lugar: dicen qué encuentro, reporte o vínculo cambió y nada más. Si el lugar pasa después a protegido, el registro no lo delata.
- **Avisos del 5.19:** «Cambió la fecha de algo que seguís», «Se suspendió algo que seguís», «Se publicó lo que cargaste» y «Hay que corregir lo que cargaste». Van adentro de la plataforma. Mandarlos al teléfono pide otra firma.

## 8. Pantallas

No hace falta ninguna nueva para empezar. Después de la firma se retocan en el lienzo:

| Pantalla | Qué suma |
|---|---|
| Decidir juntos y La asamblea | Hora y lugar con ficha al proponer un tema, y «Avisame si cambia» |
| Reportar y Detalle del reporte | «Es en un lugar con nombre», los días que está igual y el hilo |
| Un lugar público y Patrimonio | «Lo que pasó acá» |
| Qué pasa en cada lugar | Los días que está igual |
| Qué pasa estos días | La clase «Asamblea» y la clase «Jornada» |
| Sumar un evento y Sumar una feria | La pregunta «¿Es un acto de un partido o de una campaña?» |
| Una propuesta publicada | El hilo |
| Sumar un mural | El lugar con ficha |
| Reportar en una plaza | Nada a la vista: lo que se elige se guarda como lugar exacto |

## 9. En qué partes se programa

| Parte | Qué | Cuándo |
|---|---|---|
| A | Los días que un reporte está igual. Solo lee `senales.cambio_en`: sin tabla ni migración | Después del go/no-go del 31-ene y antes de la beta, si entra |
| B | El lugar exacto en reportes y murales, y la ficha del lugar | Al empezar la ola 4, antes del 4.2 |
| C | `vinculos`, con las propuestas y sus hitos | Junto con el 4.2 y el 4.3 |
| D | `encuentros` y la asamblea | Junto con el 4.7 |
| E | La jornada, la feria y el evento | Cada una con su paquete: 5.6, 5.15 y 5.29. Ya no crean tabla |

Si los eventos o las ferias se adelantan, la parte D va antes que ellos.

## 10. Aceptación

- Una asamblea, una jornada, una feria y un evento del mismo barrio salen en una sola lectura, por fecha.
- Después de tocar «Pienso ir» no queda en la base, en los sellos ni en los registros del servidor nada que diga qué cuenta fue.
- Al día siguiente de un encuentro, sus claves, necesidades y avisos ya no están en la base. En las copias de respaldo duran hasta 35 días.
- Un lugar protegido no aparece al buscar, y un reporte enlazado a uno que pasó a protegido no lo nombra.
- Un «sigue igual» no cambia los días de un reporte.
- Un tema con su asamblea suspendida no se puede resolver, ni uno con la asamblea todavía en curso.
- Un lugar que espera revisión no muestra su nombre ni su dirección.
- Una propuesta con respaldo no entra en una asamblea sin que quien convoca la sume.
- Un encuentro suspendido lo dice en la lista, en la ficha del lugar y en el tema.
- Ninguna pantalla de turismo manda al servidor las fechas del viaje.
- Un encuentro sin lugar con ficha no se puede guardar.
- La ficha de un lugar sin nada no muestra partes vacías.

## 11. Qué ratifica la firma

1. Las diez reglas del encuentro (D-EN-1 a 10).
2. Las cinco del lugar exacto (D-LE-1 a 5).
3. Las cinco del hilo (D-HI-1 a 5).
4. Que un cambio de fecha salga al instante, que amplía la D-VI-13.
5. Los plazos del §6 y las partes del §9.

Una conviene mirarla con cuidado, porque es de criterio y no técnica: **D-HI-4**, que ofrece cada propuesta con respaldo a la próxima asamblea y pide una respuesta a la vista.

## 12. Qué no sé

- Cuántos lugares con ficha tienen punto. Los que propone un vecino no lo piden, así que al principio la pregunta por cercanía va a aparecer poco y se va a usar más la búsqueda.
- Quién convoca y quién toma nota en cada asamblea. La ficha de «Decidir juntos» lo deja para que la DH lo defina con cada lugar.
- Si el abogado ve algo más en la asistencia a una asamblea. El diseño guarda lo mínimo; conviene sumarlo a la consulta que ya está armada.
