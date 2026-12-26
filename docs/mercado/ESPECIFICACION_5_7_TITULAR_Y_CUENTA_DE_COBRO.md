# Especificación del paquete 5.7 — Titular, CUIT y cuenta de cobro comprobados

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 24-dic-2026 |
| Base | `main @ 9322f4f`, con la Bandeja de gestión (#1150) adentro |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-1, 3, 8, 15, 19, 23, 26, 32, 34, 36 y 37 |
| Pantallas | Aprobadas. «Es mi comercio», «Mi cuenta para cobrar» y «Cerrar o pasar el comercio» en `../pantallas/FICHAS_PANTALLAS_MI_COMERCIO.md`; «Datos de quien vende» en `FICHAS_PANTALLAS_MERCADO.md`; «Comprobar titulares» en `FICHAS_PANTALLAS_ROLES.md`. Los textos salen de ahí |
| Ventana | Adelantada por la DH el 25-dic-2026 («Si adelantado mercado para ahora»). Era desde el 1-feb-2027 |
| Cómo quedó la parte A | §13 |

## 1. Qué cambia para la persona

- **Quien tiene un comercio** demuestra que es suyo, carga los cuatro datos que ve quien compra y, si quiere, su cuenta para cobrar.
- **Quien compra** ve a quién le compra antes de confirmar.
- **Quien modera** comprueba con una lista de tres cosas y no a ojo.

Este paquete no publica ofertas (5.8), no recibe pedidos (5.11) y no sube fotos (5.9). Deja lista la pregunta que esos paquetes van a hacer: «¿este comercio puede vender?» (§5).

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| La titularidad es un JSON en `comercio_ficha.titularidad` | Entra un solo reclamo por comercio: a la segunda persona le da 409. La ficha aprobada pide comparar a las dos |
| Los datos legales no se guardan | Sin CUIT, domicilio y correo no se cumple la D-MA-15 |
| `identificador_hash` es un sha256 sin clave, cortado a 32, y va dentro del sello | Un CUIT tiene 11 dígitos: probando todos se llega al número. El sello no se borra nunca, así que tampoco se cumpliría el plazo de borrado. Hoy no sale en ninguna lectura pública |
| `POST /:id/titular` hace cosas distintas según el rol | Quien modera no puede reclamar un comercio propio: la ruta lo toma como una confirmación |
| «¿Es el titular?» está escrito cinco veces, en `comercios.ts` y `productos.ts` | Cada paquete nuevo lo volvería a escribir |

No hay datos reales cargados, así que se puede corregir sin convertir nada.

## 3. Datos

Tres tablas nuevas. Ninguna se junta con `comercio_ficha` en las lecturas públicas, para que un dato no se escape por arrastre.

### `comercio_titulares`: un reclamo por fila

| Campo | Qué guarda |
|---|---|
| `id`, `activo_id`, `usuario_id` | El comercio y la cuenta. `usuario_id` queda en `null` si se borra la cuenta |
| `estado` | `reclamado`, `a_corregir`, `comprobado`, `no_comprobado`, `desistido`, `terminado` |
| `metodo` | `expediente` o `cuit` |
| `expediente_huella` | HMAC-SHA256 con `TITULARES_KEY`. Nunca el número. `null` si el método es `cuit` |
| `nombre_legal`, `cuit`, `domicilio`, `domicilio_es_para_reclamos`, `correo_atencion` | Los cuatro datos de la D-MA-15 y si el domicilio es otro que el de venta |
| `data_fiscal_url` | Opcional. Solo `https` y host de ARCA |
| `ok_cuit`, `ok_comercio`, `ok_persona` | `null` sin ver, `true` coincide, `false` no coincide |
| `persona_como` | `visita`, `videollamada` o `llamada` |
| `motivo` | Lo lee quien reclamó. Pasa por el control de datos personales |
| `creado_en`, `comprobado_en`, `terminado_en`, `borrar_en` | `borrar_en` es `terminado_en` más 3 años. Un reclamo que no llegó a comprobarse se borra a los 90 días |

- Índice único parcial: un solo `comprobado` por comercio.
- Índice único parcial: un solo reclamo abierto (`reclamado` o `a_corregir`) por cuenta y comercio.
- El CUIT no es único: una persona puede tener varios comercios.

### `comercio_cuentas_cobro`: una fila por cuenta cargada

| Campo | Qué guarda |
|---|---|
| `id`, `activo_id`, `titular_id` | De qué titular es. Si cambia el titular, no se hereda |
| `tipo`, `valor` | `alias` o `cbu` (también CVU, que tiene el mismo formato) |
| `enlace_pago` | Opcional, de la lista del §6 |
| `estado` | `por_comprobar`, `comprobada`, `no_coincide`, `frenada`, `quitada` |
| `visible_desde` | Primera cuenta: al comprobarse. Un cambio: 24 horas después de pedirlo |
| `creada_en`, `comprobada_en` | |

Al quitarla, reemplazarla o cerrar el comercio, `valor` y `enlace_pago` se ponen en `null` en la misma transacción. Queda la fila, sin el dato.

### `accesos_a_datos`: quién miró qué

`id`, `usuario_id`, `objeto_tipo`, `objeto_id`, `campos`, `en`. Solo se agrega. Se borra al año (D-MA-23). La usan después otros paquetes.

### Lo que se conserva

`comercio_ficha.titularidad` sigue, escrito en la misma transacción, solo con `estado`, `metodo` y `verificado_at`. Así las lecturas públicas de hoy no cambian. Los estados nuevos se escriben con los nombres de siempre: `reclamado` y `a_corregir` como `reclamada`, `comprobado` como `verificada`, `no_comprobado` como `rechazada`, `desistido` como `desistida` y `terminado` como `sin_reclamo`. `reclamado_por_hash` deja de usarse para dar permisos.

La migración pasa cada titularidad existente a una fila, sin los cuatro datos. Como el JSON guarda un seudónimo y no la cuenta, se busca la cuenta que lo produce; si no aparece, el comercio vuelve a `sin_reclamo`. Esos comercios no pueden vender hasta completar los datos.

## 4. Rutas

Todas las escrituras usan `registrar()`, piden sesión y tienen límite de intentos. Las que deciden sobre el mismo comercio toman antes `turno(tx, 'titular:' + activo_id)`.

### De quien tiene el comercio

| Ruta | Qué hace | Reglas |
|---|---|---|
| `POST /api/comercios/:id/reclamos` | Envía el reclamo con los cuatro datos | Cualquier cuenta que no sea de visitante, también la de quien modera. CUIT con dígito verificador válido. 409 si esa cuenta ya tiene uno abierto. 5 reclamos por cuenta y por día |
| `PATCH /api/comercios/:id/reclamos/mio` | Corrige lo que le pidieron | Solo en `a_corregir`. Vuelve a `reclamado` y pone en `null` las comprobaciones de lo que cambió |
| `DELETE /api/comercios/:id/reclamos/mio` | Desiste | Solo si está abierto |
| `GET /api/me/comercios` | Mis comercios, con estado, motivo y qué falta para vender | Solo los propios |
| `PATCH /api/comercios/:id/datos-legales` | El titular corrige domicilio, correo o Data Fiscal | En el momento. Cambiar el nombre legal o el CUIT abre una comprobación nueva y, mientras tanto, no vende |

### De quien compra

| Ruta | Qué hace | Reglas |
|---|---|---|
| `GET /api/comercios/:id/quien-vende` | Nombre legal, CUIT, domicilio, correo y qué está comprobado, con su fecha | Sin cuenta. Solo si hay titular comprobado; si no, `{ puede_vender: false }`. `X-Robots-Tag: noindex` y `Cache-Control: no-store`. 30 por hora y por IP, para que no se baje la lista entera. No hay ruta que devuelva varios juntos |

### De quien modera

| Ruta | Qué hace | Reglas |
|---|---|---|
| `GET /api/gestion/titulares` | La lista: primera vez, dos personas, cambio de titular y cuenta para cobrar | Del más viejo al más nuevo. Sin datos personales |
| `GET /api/gestion/titulares/:reclamoId/datos` | Los cuatro datos | Escribe en `accesos_a_datos` antes de contestar. Si no puede anotarlo, no contesta |
| `POST /api/gestion/titulares/:reclamoId/comparar` | Compara el número de expediente con la huella | Contesta solo `{ igual }`. El número no se guarda ni va a los registros. 5 intentos cada 5 minutos por reclamo |
| `POST /api/gestion/titulares/:reclamoId/decision` | `comprobar`, `pedir_correccion` o `no_comprobar` | Ver abajo |
| `POST /api/gestion/cuentas-cobro/:cuentaId/decision` | `coincide` o `no_coincide` | Solo si el titular sigue comprobado |

Para `comprobar` hacen falta las cuatro cosas, y el servidor dice cuál falta:

1. `ok_cuit`, `ok_comercio` y `ok_persona` en `true`.
2. Los cuatro datos completos.
3. El segundo paso activo en la cuenta de quien reclama (D-MA-26). Se comprueba en este momento, para que después nadie lo active en su lugar con la contraseña robada.
4. Que el reclamo sea el que se leyó. Se usa el mismo control del #1150 (`entro`), con 409 si cambió.

`ok_persona` por visita lo marca quien modera con lo que le informa quien fue (D-MA-36). Quien visita no necesita cuenta ni entra a los datos, y no se guardan fotos del documento.

Si había otros reclamos abiertos del mismo comercio, la misma decisión los pasa a `no_comprobado` con su motivo.

`pedir_correccion` y `no_comprobar` llevan un motivo de 10 letras o más.

**Relación con las partes.** Quien decide marca que no tiene relación, como dice la ficha. La excepción es su propio comercio: la DH decidió el 24-dic-2026 que quien modera puede confirmar su propio reclamo. En ese caso se manda `propio: true`, el motivo es obligatorio y el sello lo dice. El servidor compara las cuentas, así que no se puede ocultar.

La ruta de hoy, `POST /:id/titular`, se retira en la parte C, cuando ninguna pantalla la llama.

### De la cuenta para cobrar

| Ruta | Qué hace | Reglas |
|---|---|---|
| `GET /api/comercios/:id/cuenta-cobro` | La cuenta y en qué paso está | Solo el titular comprobado |
| `PUT /api/comercios/:id/cuenta-cobro` | Carga o cambia la cuenta | Pide el código de la aplicación en el mismo pedido (`comprobarCodigo`). El teléfono reconocido no alcanza |
| `POST /api/comercios/:id/cuenta-cobro/frenar` | Frena un cambio en espera y deja la de antes | Sin código: quien se da cuenta de un robo tiene que poder frenarlo ya |
| `DELETE /api/comercios/:id/cuenta-cobro` | Deja de cobrar por acá | Pide código |

- Un cambio se muestra cuando se cumplen las dos cosas: está `comprobada` y pasó `visible_desde`. Se calcula al leer; no hace falta una tarea programada.
- Durante un cambio no se muestra ninguna de las dos. La de antes conserva su valor hasta que la nueva se ve, por si se frena.
- Frenar cierra todas las sesiones (`session_epoch`) y pide cambiar la contraseña.
- **El aviso.** La ficha dice «avisamos al teléfono que ya tenías». La plataforma no manda mensajes de texto. El aviso va adentro de la plataforma y al correo de la cuenta. El correo depende de la ola 8: hasta que exista, el 5.7 deja el aviso con `avisar()` (`ESPECIFICACION_5_19_AVISOS.md` §5) y la pantalla no dice que mandó un correo.

### Pasar el comercio (D-MA-32)

- `POST /api/comercios/:id/pasar` pide código y devuelve otro, `PC-XXXXXX`, que vale 7 días y una vez. Se guarda su huella. No se puede con pedidos sin terminar: hasta el 5.11, esa cuenta da siempre cero.
- `POST /api/comercios/reclamos/con-codigo` lo usa otra cuenta, manda los cuatro datos y abre un reclamo de tipo «cambio de titular». Desde ahí el comercio no vende hasta que se decide.
- Al comprobarse, en una sola transacción: el titular anterior pasa a `terminado`, su cuenta de cobro se vacía y el nuevo queda `comprobado`.
- Cerrar del todo necesita pedidos, ventas y stock. Va con el 5.11.

## 5. Dos preguntas para los demás paquetes

Son dos y no una: un lugar que todavía no abrió no impide cargar la oferta, solo comprar (D-MA-34). El 5.13 les suma los frenos.

`apps/api/src/lib/titular.ts`:

```ts
/** La única forma de preguntar por el titular. Reemplaza las cinco comparaciones de hoy. */
export function esTitular(usuarioId: string, activoId: string): Promise<boolean>;

export type FaltaParaPublicar =
  | 'titular' | 'datos_legales' | 'segundo_paso' | 'cambio_de_titular' | 'comercio_no_visible'
  | 'rubro_en_espera';

/** Vacío: puede publicar. La usa el 5.8. */
export function faltaParaPublicar(activoId: string): Promise<FaltaParaPublicar[]>;

/** Vacío: puede recibir un pedido de esta cuenta. La usa el 5.11, adentro de la transacción. */
export function faltaParaRecibirPedidos(
  tx: Tx, activoId: string, usuarioId: string,
): Promise<(FaltaParaPublicar | 'lugar_sin_abrir')[]>;

/** null: se cobra en efectivo. Solo para un pedido aceptado (5.11). */
export function cuentaVisible(activoId: string): Promise<{ tipo: 'alias' | 'cbu'; valor: string; a_nombre_de: string; enlace_pago: string | null } | null>;
```

La respuesta sale de la base en cada pedido. No va en el pase de entrada.

Un lugar sin abrir o un rubro en espera (D-MA-34 y D-MA-37) no impide reclamar, comprobarse ni cargar la cuenta. El rubro en espera sí impide publicar. La lista de rubros y la de lugares abiertos están en un solo archivo, cerradas por defecto. La parte A también suma los comercios de los 19 departamentos: se quita `NODOS_VALIDOS` de `comercios.ts`. Con eso queda hecho el paquete 5.1.

**Un reclamo ajeno no apaga un comercio que ya vende.** La ficha dice que con dos reclamos sin resolver el comercio no recibe pedidos. Leído al pie de la letra, cualquiera podría frenar a un competidor con un reclamo falso. Por eso esa regla vale solo entre personas todavía sin comprobar. Si ya hay un titular comprobado, el reclamo entra a la lista de moderación y el comercio sigue vendiendo hasta que se decide.

## 6. Validaciones

| Dato | Regla |
|---|---|
| CUIT | 11 dígitos, con o sin guiones, y dígito verificador (módulo 11, pesos 5-4-3-2-7-6-5-4-3-2). Se guarda sin guiones |
| CBU o CVU | 22 dígitos y sus dos dígitos verificadores (pesos 7-1-3-9 en el primer bloque de 8 y 3-9-7-1 en el segundo de 14) |
| Alias | De 6 a 20 caracteres. El [Banco Central](https://www.bcra.gob.ar/alias-cbu/) nombra letras y números; punto y guion salen de la ficha aprobada. Se guarda en minúsculas |
| Enlace de pago | `https`, sin usuario ni puerto, y con el host completo en una lista cerrada. La lista empieza **vacía**: se suma cada medio con un enlace real a la vista. No alcanza con que el host «termine en» un nombre conocido |
| Correo de atención | Formato válido. Se avisa si es el mismo de la cuenta |
| Domicilio | De 8 a 160 letras. Acepta barrio, manzana y casa, o paraje y una referencia (D-MA-27) |

Los cuatro datos no pasan por el control de datos personales del texto libre: son datos personales a propósito y van en campos propios.

**El CUIT contra ARCA.** Al empezar, quien modera lo mira en la constancia de inscripción. ARCA tiene un [servicio de consulta](https://www.arca.gob.ar/ws/documentacion/catalogo.asp) (`ws_sr_constancia_inscripcion`) y avisa que algunos servicios piden autorización. Se averigua cuando haya persona jurídica; no frena este paquete.

**El QR.** Es una imagen y la ficha lo da como opcional. El botón aparece con el 5.9.

## 7. Sellos

| Sello | Qué lleva |
|---|---|
| `comercio.titularidad_reclamada` | `comercio_id`, `metodo`. **Deja de llevar `identificador_hash`** |
| `comercio.titularidad_verificada`, `_rechazada`, `_desistida` | Como hoy. La verificada suma `propio` si quien decide es quien reclamó |
| `comercio.titular_cambiado` (nuevo) | `comercio_id`. El historial muestra desde cuándo |
| `comercio.cuenta_cobro` (nuevo) | `comercio_id`, `accion`. Va en `TIPOS_SOLO_CONTEO`: que un comercio cambió de cuenta le sirve a un estafador |

Nunca llevan nombre, CUIT, domicilio, correo, alias ni CBU. Cada tipo nuevo necesita su frase en `apps/web/src/lib/sellosEnPalabras.ts` y su fila en `docs/MATRIZ_SELLOS.md`.

## 8. Borrado y copia de los datos

- `GET /api/me/export` suma los reclamos y las cuentas de cobro propias.
- Una tarea diaria del worker borra lo que pasó `borrar_en`, los accesos de más de un año y los códigos para pasar vencidos. Es idempotente y anota cuántos borró, sin decir cuáles.
- Un problema abierto frena el borrado (D-MA-23). Lo conecta el 5.11.

## 9. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | Tablas, migración, `lib/titular.ts`, reclamos, datos legales, «quién vende», decisión y accesos | Nada: el #1150 ya está en `main` |
| B | Cuenta para cobrar y su comprobación | A |
| C | Pantallas «Es mi comercio», «Datos de quien vende» y «Comprobar titulares». Se retira la ruta vieja | A |
| D | Pantalla «Mi cuenta para cobrar» | B y C |
| E | Pasar el comercio, servidor y pantalla | A y C |

Variable nueva: `TITULARES_KEY`, de 32 caracteres o más. Sin ella no se reclama con expediente (503) y el resto sigue. Si cambia, las huellas de antes no coinciden y se vuelve a pedir el número.

## 10. Listo cuando

1. Con la cuenta de otra persona, cada ruta de este paquete da 403 o 404 sin decir de quién es el comercio.
2. Un reclamo sin los cuatro datos, con un CUIT mal escrito o sin segundo paso no se comprueba, y la respuesta dice qué falta.
3. Dos personas reclaman el mismo comercio: entran los dos reclamos, se comprueba uno y a ninguna se le dice quién es la otra.
4. Dos decisiones a la vez dejan un solo titular y un solo sello.
5. Un reclamo ajeno sobre un comercio comprobado no le cambia `faltaParaPublicar` ni `faltaParaRecibirPedidos`.
6. Se busca el CUIT, el domicilio, el correo, el alias y el expediente de prueba en `events_raw`, en el historial, en los listados, en los datos abiertos, en el RAG y en los registros del servidor: no aparecen.
7. Una cuenta cambiada no se ve a las 23:59 horas y sí a las 24, con el reloj del servidor. Frenarla deja la de antes.
8. Al pasar el comercio, el titular anterior no puede leer mensajes, ofertas propias ni la cuenta, aunque tenga la sesión abierta.
9. Cada vez que alguien de moderación abre los datos queda una fila. Si la fila no se puede escribir, los datos no salen.
10. Accesibilidad AA de las cinco pantallas a 390 y 360 px, en claro y oscuro.

## 11. Lo que decide la DH al firmar

- Que un reclamo ajeno no frene a un comercio que ya vende (§5). Precisa una regla de la ficha «Comprobar titulares».
- Que un reclamo que no llegó a comprobarse se borre a los 90 días (§3).
- Que la lista de medios de cobro con enlace empiece vacía (§6). El alias y el CBU funcionan igual.

Sigue abierto, y no frena la parte A: si alcanza un domicilio electrónico (abogado).

## 12. Lo que sigue después del 5.7

| Orden | Paquete | Por qué en ese lugar | Qué falta saber antes |
|---|---|---|---|
| 1 | 5.7, partes A y B, con la parte A del 5.19 (`ESPECIFICACION_5_19_AVISOS.md`) | Todo lo demás pregunta si el comercio puede vender, y los dos paquetes tienen que avisar | Nada |
| 2 | 5.13, frenos | Los frenos se suman a las dos preguntas del §5. Conviene tenerlos antes de que alguien publique al instante. Está en `ESPECIFICACION_5_13_FRENOS.md` | Nada |
| 3 | 5.9, fotos | Agrega el QR de la cuenta. No depende de nadie, puede ir en paralelo. Está en `ESPECIFICACION_5_9_FOTOS.md` | Nada para programarla, con una carpeta local. El depósito se contrata cuando la DH retome los gastos |
| 4 | 5.12, lo legal en pantalla, partes A a C | Usa «quién vende» y deja listos los textos con versión. Las partes D y E van con el 5.11. Está en `ESPECIFICACION_5_12_LO_LEGAL_EN_PANTALLA.md` | Nada para programar. Los textos finales esperan al abogado, 15-feb, y sin ellos no se abre la compra |
| 5 | 5.8, publicar y promociones | Necesita el titular y el control. No espera las fotos ni al abogado. Está en `ESPECIFICACION_5_8_PUBLICAR_Y_PROMOCIONES.md` | Nada |
| 6 | 5.10, portada y buscador | Muestra lo que el 5.8 publica. Está en `ESPECIFICACION_5_10_PORTADA_Y_BUSCADOR.md` | Nada |
| 7 | 5.11, encargos y pago directo | Se encarga lo que el 5.10 muestra. «Revisá tu pedido» es del 5.12: su pantalla espera al abogado. Está en `ESPECIFICACION_5_11_ENCARGOS_Y_PAGO_DIRECTO.md` | Nada para la parte A |
| 8 | 5.17, horarios y entrega | Suma la dirección, la franja y el código a los encargos del 5.11. Su parte A, los horarios, sirve sola. Está en `ESPECIFICACION_5_17_COMERCIO_ABIERTO.md` | Nada. La parte F espera probar la fuente de alertas |
| 9 | 5.2 a 5.5, el comercio dentro de cada lugar | Muestra lo que ya se publica en cada lugar y junto a un reporte. Está en `ESPECIFICACION_5_2_A_5_5_COMERCIO_EN_EL_LUGAR.md` | Su parte A puede ir ya. «Qué circula» espera el expediente de la ola 3 |

## 13. Cómo quedó la parte A (EV-326)

Lo que cambió respecto de lo escrito arriba, y por qué:

- **`por_revisar_desde`, un campo más en `comercio_titulares`.** Dice si la fila espera a moderación y desde cuándo. Hace falta porque un titular comprobado que cambia su nombre o su CUIT también espera, sin dejar de ser titular. Es el `entro` que controla la decisión.
- **`comercio.titular_datos`, un sello más.** Las correcciones y los cambios de datos también escriben, y toda escritura lleva su sello. Dice qué comercio y qué se hizo (`corregidos`, `cambiados`, `correccion_pedida`), nunca cuál dato. Se cuenta, pero no se lista (`TIPOS_SOLO_CONTEO`).
- **Los sellos de titularidad dejan de llevar cualquier huella de la persona que reclama**, no solo la del expediente. Llevan `reclamo_id`. Siguen llevando el seudónimo de quien modera.
- **A un titular comprobado se le puede pedir una corrección, pero no sacarlo** con «no comprobar». Queda sin vender hasta que corrige y se revisa, aunque las tres comprobaciones estén bien (`correccion_pedida`).
- **La relación se mira con el comercio, no solo con el reclamo.** Si quien decide reclamó alguna vez ese comercio, tiene que mandar `propio: true` también para rechazar a otra persona o pedirle una corrección, y el sello lo dice. La ruta vieja no lo pregunta: lo anota sola.
- **`quien-vende` usa la misma cuenta que `falta_para_publicar`.** Un comercio sin aprobar, con el rubro en espera o con el titular sin segundo paso no muestra los datos de nadie.
- **`reclamado_por_hash` sigue en la ficha solo del comercio comprobado.** Lo usa la regla del punto exacto (#1159). No da permisos.
- **La ruta de hoy, `POST /:id/titular`, sigue hasta la parte C**, escrita sobre la tabla nueva. Lo que se comprueba por ahí no alcanza para vender: faltan los cuatro datos. Un reclamo hecho por la ruta nueva no se puede comprobar por la vieja.
- **`faltaParaRecibirPedidos` todavía no pregunta por la cuenta que compra.** Ese dato lo suma el 5.13, que es quien lo usa.
- **La tabla de cuentas para cobrar pasa a la parte B**, con sus rutas.
- **Cuatro rubros de la D-MA-37 no tienen código propio en el catálogo** (ferretería, bicicletería, costura y oficios). Quedan en espera hasta que se sumen.

**Para antes del borrado de cuentas (ola 8):** al borrar una cuenta, la fila comprobada queda sin cuenta, pero con sus datos y sin `borrar_en`. Ese borrado tiene que terminarla y ponerle fecha. Tampoco tiene fecha un reclamo que nadie decide. **Hecho en el 8.4 (EV-338):** borrar la cuenta termina la fila comprobada, le pone fecha a 3 años y quita la cuenta para cobrar; un reclamo sin comprobar se borra entero. Sigue sin fecha el reclamo que nadie decide de una cuenta que sigue abierta.

## 14. Cómo quedó la parte B (EV-330)

- **Las 24 horas corren desde que se pide el cambio.** Vale para toda cuenta que se carga cuando este titular ya tuvo una comprobada, también si la había quitado. La primera se ve apenas se comprueba.
- **Hasta dos cuentas conservan su dato:** la de antes y la nueva. Un cambio pedido sobre otro que espera lo reemplaza. Cuando la nueva ya se ve, el worker borra el dato de la vieja en la hora.
- **Una cuenta que nunca se comprobó sigue en espera** aunque pasen las 24 horas: se puede frenar y no reemplaza a la de antes.
- **La base no deja guardar el dato de una cuenta que no sirve** (`no_coincide`, `frenada`, `quitada`): se borra en la misma escritura.
- **Si no coincide, el cambio termina y vuelve la de antes.** El titular recibe un aviso para cargar otra.
- **Frenar pregunta si fuiste vos** (`no_fui_yo`). Con «No fui yo» se cierran todas las sesiones y la pantalla pide cambiar la contraseña. Con «Me arrepentí» solo se frena. Ninguna pide código.
- **Con otro nombre legal o CUIT, la cuenta se comprueba de nuevo**, sin reiniciar las 24 horas. No se decide mientras el titular tenga algo por revisar. Si se lo comprobó de nuevo después de abrir los datos, la decisión responde 409: hay que volver a comparar (`entro`).
- **Si cambia el titular, sus cuentas se borran** en la misma transacción.
- **La lista de medios con enlace empieza vacía** (`MEDIOS_CON_ENLACE`): todo enlace se rechaza y se ofrece el alias. Cada medio se suma con un enlace real a la vista.
- **Moderación tiene una lista aparte**, `GET /api/gestion/cuentas-cobro`, y no la mezcla con los reclamos: se mira otra cosa. Abrir los datos queda anotado igual.
- **`quien-vende` suma `cobra_por_aca`**, sí o no. La cuenta la da `cuentaVisible`, y ninguna ruta la muestra hasta el 5.11.
- **El sello es `comercio.cuenta_cobro`**, con qué comercio y qué se hizo. Se cuenta, pero no se lista.
- **El QR** va con el 5.9.

**Para tener en cuenta:** `cobra_por_aca` pasa a «no» durante un cambio, así que quien mira seguido puede deducirlo; no dice cuál es la cuenta. Y `cuentaVisible` no mira si el comercio sigue aprobado: el 5.11 pregunta antes con `faltaParaRecibirPedidos`.

## 15. Cómo quedó la parte C (EV-332)

Cuatro pantallas nuevas y la lista de comercios dentro de «Mi comercio»:

| Pantalla | Dirección | Quién entra |
|---|---|---|
| Es mi comercio | `#/comercio/:id/es-mio` | Cualquier cuenta que no sea visitante |
| Mis datos de quien vende | `#/mi/comercio/:id/datos` | Quien reclamó o es titular |
| Datos de quien vende | `#/comercio/:id/quien-vende` | Cualquiera, sin cuenta |
| Comprobar titulares | `#/gestion/titulares` | Moderación |
| Mi comercio | `#mi-comercio` (abre su bloque en Más) | Cada cuenta ve los suyos |

- **Se retiró `POST /api/comercios/:id/titular`.** Dejaba reclamar sin los datos que pide la ley. Queda un solo camino: `POST /:id/reclamos` y la decisión en `/api/gestion/titulares`. La bandeja de Gestión deja de listar reclamos y enlaza a «Comprobar titulares».
- **Los reclamos de antes sin los cuatro datos vuelven a quien los hizo** (`a_corregir`, con el motivo escrito y 90 días para completarlos; migración `20261231100000`). Quien ya estaba comprobado sigue siéndolo y completa sus datos cuando quiera vender.
- **Una corrección incompleta no vuelve a la lista**: responde 400 hasta que estén los cuatro.

**Diferencias con las fichas:**

- **Dos personas que reclaman lo mismo se miran por separado.** Confirmar a una cierra las otras; «No confirmar este reclamo» cierra solo ese. La ficha tenía una pantalla con las dos juntas.
- **«¿Cómo lo comprobaste?»** (visita, videollamada o llamada) se suma, porque el servidor lo guarda.
- **«Ver cómo queda»** muestra los datos en la misma pantalla.
- **A quien reclama se le dice que active el segundo paso**: sin eso no se lo puede confirmar.
- **No se promete todavía** publicar al instante ni recibir pedidos: llegan con el 5.8 y el 5.11.
- **En «Datos de quien vende» faltan** el horario para consultas (5.17), y «Avisar que un dato está mal», «Dónde reclamar» y «Bloquear» (5.12).
- **«Mi cuenta para cobrar»** y su caso en «Comprobar titulares» van en la parte D; **«Pasarlo a otra persona»**, en la E.
- **El laboratorio (A2)** pierde sus pasos de reclamo y enlaza a la pantalla real.

## 16. Cómo quedó la parte D (EV-334)

| Pantalla | Dirección | Quién entra |
|---|---|---|
| Mi cuenta para cobrar | `#/mi/comercio/:id/cobro`, desde «Mi comercio» | El titular comprobado |
| Comprobar titulares · «Cuentas para cobrar» | `#/gestion/titulares` | Moderación |

El servidor es el de la parte B, sin cambios. «Datos de quien vende» suma «Cobra por acá», sin el alias.

**Diferencias con las fichas:**

- **Primero se escribe la cuenta y después el código.** El código cambia cada medio minuto y va en el mismo pedido: si se pidiera antes, vencería mientras se escribe el alias.
- **Dejar de mostrarla también pide el código**, porque el servidor lo exige.
- **La lista de cuentas va aparte de la de reclamos**, en la misma pantalla. Dice desde cuándo espera, no cuándo se cargó: si el titular se comprobó después, vale ese día.
- **«No fui yo» avisa que cierra todas las sesiones** y manda a renovar el segundo paso. La ficha llevaba a cambiar la contraseña, que todavía no se puede.
- **No se promete un aviso al teléfono**: hoy el aviso es solo de adentro (5.19, parte A).
- **Quien perdió la aplicación y los códigos de repuesto no puede cambiar la cuenta.** «Comprobarlo de nuevo» espera a «Recuperar una cuenta» (8.1).
- **Una cuenta frenada sin otra anterior** muestra «No estás cobrando por acá», igual que una quitada.

**Falta:** el QR (5.9), los enlaces de pago (la lista de medios sigue vacía), «Pedir otra revisión» (5.13) y que quien compra la vea en su pedido (5.11).

## 17. Cómo quedó la parte E (EV-335)

| Pantalla | Dirección | Quién entra |
|---|---|---|
| Pasarlo a otra persona | `#/mi/comercio/:id/pasar`, desde «Mi comercio» | El titular comprobado |
| Recibir un comercio | `#/mi/recibir-comercio`, desde «Mi comercio» | Cualquier cuenta que no sea de visitante |

| Ruta | Qué hace |
|---|---|
| `GET /api/comercios/:id/pasar` | Si hay un código sin usar y si el cambio está en marcha. No dice quién lo recibe |
| `POST /api/comercios/:id/pasar` | Crea el código. Pide el de la aplicación. Reemplaza al anterior |
| `DELETE /api/comercios/:id/pasar` | Anula el código o corta el cambio antes de que se decida. No pide código: deja todo como estaba |
| `POST /api/comercios/reclamos/ver-codigo` | Qué comercio es, sin gastar el código. 20 intentos por hora y por cuenta, 60 por conexión |
| `POST /api/comercios/reclamos/con-codigo` | Gasta el código y abre el reclamo |

El código vive en `comercio_pases`, uno por comercio y solo su huella (`TITULARES_KEY`). La fila se borra al usarlo, al anularlo o al vencer. El reclamo queda marcado con `con_codigo`: solo ese frena al comercio (`cambio_de_titular`).

**Reglas que no estaban escritas:**

- **Quien es titular puede cortar el cambio hasta que se decida.** Si no, un comercio podría quedar 90 días sin vender esperando una corrección.
- **Para recibirlo hace falta tener ya activo el segundo paso.** El comercio deja de vender al mandarlo: no puede esperar a alguien que no se puede comprobar.
- **Los mensajes de los vecinos anteriores al cambio no pasan** al titular nuevo. La fecha queda en el comercio (`mensajes_desde`), porque la fila de quien terminó se borra a los 3 años y los mensajes no. A quien reclama un comercio que ya tiene titular tampoco se le cuenta cuántos hay.
- **Vencido, usado, anulado o mal escrito dan la misma respuesta**, para no confirmar qué códigos existieron.
- **El libro de sellos no dice de qué comercio se está pasando el código** (`comercio.pase` se publica solo como conteo). El cambio, una vez comprobado, sí.

**Diferencias con las fichas:**

- **«Cerrar o pasar el comercio» muestra solo «Pasarlo a otra persona».** Unos días va con el 5.17 y del todo, con el 5.11.
- **El código tiene 6 letras y números después del PC**, no 4, y no usa 0, 1, I, L ni O. Se ve una sola vez.
- **Quien es titular ve si el cambio está en marcha**, con el botón para cortarlo. No estaba dibujado.

**Falta:** controlar que no queden pedidos sin terminar (5.11) y borrar el equipo de antes (todavía no hay equipo). «Salió como decía» arranca de cero cuando exista. Los avisos `pase_usado` y `pase_sin_terminar` ya se guardan; se leen en «Avisos para mí» (5.19).
