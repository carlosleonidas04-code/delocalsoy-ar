# Fichas de las pantallas del comercio: lo que faltaba para abrir, avisos, preguntas y equipo

Estado: dibujadas el 24-dic-2026, esperan el visto de la DH. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 12 pantallas: 11 nuevas (títulos 233 a 243) y «Mi comercio · preguntas», que reemplaza a «Mensajes». Salen del repaso del ciclo del comercio del 24-dic (`/mnt/project-files/pendientes/pantallas-comercio-cierre/QUE_FALTA.md`) y de las decisiones de la DH del 24-dic: «Sí, también para quien compra» (D-MA-38) y «Sí, pregunta y respuesta a la vista» (D-MA-39). Se suma a `FICHAS_PANTALLAS_MI_COMERCIO.md`, `FICHAS_PANTALLAS_MERCADO.md` y `FICHAS_PANTALLAS_COMERCIO_ABIERTO.md`: sus reglas valen también acá.

## 1. Reglas

Valen las de `FICHAS_PANTALLAS_COMERCIO_ABIERTO.md` §1. Además:

- Manda `../mercado/ADR-095_MERCADO_ABIERTO_Y_PAGO_DIRECTO.md`, secciones 11 a 15, y `../mercado/ESPECIFICACION_5_13_FRENOS.md`. La sección 15 y la especificación del 5.13 están en el PR #1153.
- Las compras de un lugar abren con 5 comercios comprobados, de 2 rubros, y 3 con cuenta para cobrar comprobada (D-MA-34). Los rubros para empezar, D-MA-37.
- Nombre, CUIT, domicilio y correo de quien vende se ven antes de comprar (D-MA-15). La dirección de quien compra la ve el comercio al aceptar (D-MA-12).
- La plataforma nunca recibe ni devuelve plata ajena. Las horas nunca son plata.
- Lo público de un freno es solo «Por ahora no toma pedidos»; con causa de engaño, quien tiene un pedido pendiente ve «Todavía no pagues».
- Una sola persona con permiso de moderación alcanza para abrir: con una sola, ella contesta también la segunda revisión; con más de una, no la hace quien decidió primero (DH, 24-dic, comentario del #1153).
- Los avisos en el teléfono son solo del mercado, vienen apagados y nunca llevan un dato (D-MA-38). La regla «no manda avisos al teléfono» de `FICHAS_PANTALLAS_LO_BASICO.md` sigue para todo lo demás.
- Preguntas y respuestas: se ven cuando el comercio contesta, sin decir quién preguntó, con el mismo control que una oferta, sin votos y sin cambiar ningún orden (D-MA-39).
- Quién del lugar puede ayudar va por orden alfabético y sin recomendar (D-MA-35).
- Las reglas nuevas que propone el diseño dicen «Regla propuesta por el diseño». Se ratifican con esta ficha.

## 2. Pantallas

En los textos, igual que en las otras fichas: `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre; `[ ]` es una casilla. Primero va la pantalla como se abre, y después, entre paréntesis, cada estado o lo que aparece al tocar un botón. Nombres, lugares, fechas, precios y códigos son de ejemplo. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Qué te falta para vender

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-faltavender) · paquete 5.7

**Para qué:** que quien acaba de comprobar su comercio sepa qué le falta para publicar y para recibir pedidos, y por qué.

**Cómo se comporta:**

- Arriba dice cuántas cosas faltan y por dónde empezar. Cada fila abre la pantalla donde se resuelve.
- Separa lo que pide la ley y la seguridad (titular, datos de quien vende, segundo paso, rubro) de lo que hace falta para que te pidan (horarios, entrega, teléfono, primera oferta) y de lo opcional (cuenta para cobrar).
- La tarjeta «Tu lugar» muestra cuánto falta para que abran las compras: 5 comercios comprobados, de 2 rubros, y 3 con cuenta para cobrar comprobada (ADR-095 §14, D-MA-34). Mientras tanto la vidriera se ve y se puede visitar el local.
- Rubro en espera (D-MA-37): aparece en la guía de comercios, sin ofertas ni pedidos, y dice por qué espera.
- Comida: se publica cuando moderación comprueba la habilitación. «En trámite» no alcanza.
- Si cambia algo que se comprueba, como el CUIT o el rubro, la lista vuelve a aparecer en Mi comercio.

**Aceptación:**

- Con una sola cosa sin hacer, el comercio no publica o no recibe pedidos, y la fila lo dice.
- Los números de «Tu lugar» salen del servidor y son los mismos que usa la apertura del lugar.

**Textos, en orden:**

```text
[ ‹ Mi comercio ] → Mi comercio · resumen
Qué te falta para vender
Panadería de ejemplo · Centro, Capital
Te faltan 5 cosas
Empezá por el segundo paso: sin eso no publicás ni recibís pedidos.
Lo que pide la ley y la seguridad
Titular comprobado
Listo · el 12 dic
[ Datos de quien vende · Nombre, CUIT, domicilio y correo · listos ] → Mis datos de quien vende [ Segundo paso para entrar · Falta · lo pide la plataforma para vender ] → Activar el segundo paso
Tu rubro
Panadería · se vende desde el primer día
Para que te puedan pedir
[ Horarios · Falta · cuándo atendés y cuándo tomás pedidos ] → Mis horarios [ Cómo entregás · Falta · en el local, con envío o las dos ] → Entrega y cobro [ Teléfono para encargos · Falta · lo ve solo quien tiene un pedido aceptado ] → Mi comercio · ficha [ Tu primera oferta · Falta · se ve en el momento ] → Qué querés ofrecer
Hacelas en el orden que quieras.
Si querés
[ Cuenta para cobrar · Opcional · sin cuenta, te pagan en efectivo ] → Mi cuenta para cobrar
Tu lugar
Las compras en Centro todavía no abrieron.
Abren cuando hay 5 comercios comprobados, de 2 rubros o más, y 3 de ellos con la cuenta para cobrar comprobada.
Comercios comprobados
3 de 5
Rubros
2 de 2 ✓
Con cuenta para cobrar
1 de 3
Mientras tanto tu vidriera se ve, podés cargar ofertas y te pueden visitar en el local.
[ Sumar un comercio que conocés ] → Sumar un comercio o un oficio

(en el estado «Falta que abra el lugar»)
[ ‹ Mi comercio ] → Mi comercio · resumen
Qué te falta para vender
Panadería de ejemplo · Centro, Capital
✓ Ya podés publicar
Tus ofertas se ven. Los pedidos empiezan cuando abran las compras en Centro.
Lo que pide la ley y la seguridad
Titular comprobado
Listo · el 12 dic
[ Datos de quien vende · Nombre, CUIT, domicilio y correo · listos ] → Mis datos de quien vende [ Segundo paso para entrar · Listo · el 13 dic ] → Activar el segundo paso
Tu rubro
Panadería · se vende desde el primer día
Para que te puedan pedir
[ Horarios · Listos ] → Mis horarios [ Cómo entregás · En el local y con envío ] → Entrega y cobro [ Teléfono para encargos · Listo ] → Mi comercio · ficha [ Tus ofertas · 4 publicadas ] → Mi comercio · ofertas
Si querés
[ Cuenta para cobrar · Comprobada el 14 dic ] → Mi cuenta para cobrar
Tu lugar
Las compras en Centro todavía no abrieron.
Abren cuando hay 5 comercios comprobados, de 2 rubros o más, y 3 de ellos con la cuenta para cobrar comprobada.
Comercios comprobados
4 de 5
Rubros
2 de 2 ✓
Con cuenta para cobrar
2 de 3
Mientras tanto tu vidriera se ve, podés cargar ofertas y te pueden visitar en el local.
[ Sumar un comercio que conocés ] → Sumar un comercio o un oficio

(en el estado «Rubro en espera»)
[ ‹ Mi comercio ] → Mi comercio · resumen
Qué te falta para vender
Farmacia de ejemplo · Centro, Capital
Tu rubro todavía espera
Aparecés en la guía de comercios, pero no publicás ofertas ni recibís pedidos.
Lo que pide la ley y la seguridad
Titular comprobado
Listo · el 12 dic
[ Datos de quien vende · Nombre, CUIT, domicilio y correo · listos ] → Mis datos de quien vende [ Segundo paso para entrar · Listo · el 13 dic ] → Activar el segundo paso
Tu rubro
Farmacia · espera
Por qué espera
Se empieza con comida de todos los días, oficios de la casa sin matrícula, costura y artesanías, ferretería, librería y bicicletería.
Farmacia, gas, alcohol y alojamiento esperan, porque piden controles que todavía no están. Lo decide la Dirección Humana. Te avisamos cuando se sume el tuyo.
Mientras tanto
Tu ficha se ve en la guía de comercios, con tu horario y cómo llegar.
Podés cargar tu cuenta para cobrar, así estás listo el día que se sume tu rubro.
[ Cargar mi cuenta para cobrar ] → Mi cuenta para cobrar

(en el estado «Comida sin habilitación»)
[ ‹ Mi comercio ] → Mi comercio · resumen
Qué te falta para vender
Viandas de ejemplo · Centro, Capital
Te falta 1 cosa
La comida se publica cuando una persona de la moderación comprueba tu habilitación.
Lo que pide la ley y la seguridad
Titular comprobado
Listo · el 12 dic
[ Datos de quien vende · Nombre, CUIT, domicilio y correo · listos ] → Mis datos de quien vende [ Segundo paso para entrar · Listo · el 13 dic ] → Activar el segundo paso
Tu rubro
Comida de todos los días · se vende desde el primer día
[ Habilitación · Falta · la pide la comida ] → Mi comercio · ficha
Tu habilitación
Cargá el número que te dio el municipio. Si la estás tramitando, cargá el número del trámite y marcá «en trámite».
En trámite no alcanza para publicar comida. Te avisamos cuando se compruebe.
[ Cargar mi habilitación ] → Mi comercio · ficha
Para que te puedan pedir
[ Horarios · Listos ] → Mis horarios [ Cómo entregás · En el local ] → Entrega y cobro [ Teléfono para encargos · Listo ] → Mi comercio · ficha [ Tus ofertas · 2 en borrador · se publican con la habilitación ] → Mi comercio · ofertas

(en el estado «Todo listo»)
[ ‹ Mi comercio ] → Mi comercio · resumen
Listo
Panadería de ejemplo · Centro, Capital
✓ Ya podés vender.
Tus ofertas se ven y te pueden pedir. Las compras en Centro abrieron el 20 dic.
Si cambia algo que se comprueba, como tu CUIT o tu rubro, esta lista vuelve a aparecer en Mi comercio.
[ Ir a Mi negocio hoy ] → Mi negocio hoy [ Ver mis ofertas ] → Mi comercio · ofertas
```

### Recibir un comercio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-recibircomercio) · paquete 5.7

**Para qué:** que quien recibe un comercio que le pasan (D-MA-32) entre con su propia cuenta y lo haga comprobar.

**Cómo se comporta:**

- El código empieza con PC, vale 7 días y para una sola persona. Lo crea quien es titular en «Cerrar o pasar».
- Dice qué pasa a quien recibe (ficha, ofertas, historial) y qué no (cuenta para cobrar, equipo, mensajes y pedidos de antes; «Salió como decía» empieza de cero).
- Pide los 4 datos que ve quien compra antes de comprar (D-MA-15): nombre o razón social, CUIT, domicilio y correo. El CUIT se comprueba con su dígito verificador.
- Hace falta el segundo paso. Desde que se manda, el comercio no recibe pedidos nuevos hasta que se compruebe; quien lo pasó termina lo que estaba en marcha.

**Aceptación:**

- Un código vencido o usado no sirve, y el error lo dice.
- Un CUIT con el dígito mal no se manda.
- Lo comprueba moderación igual que a cualquier titular.

**Textos, en orden:**

```text
[ ‹ Mis comercios ] → Mis comercios
Recibir un comercio
Para quien recibe un comercio que le pasan.
Código que te pasó quien es titular
Empieza con PC. Vale 7 días y para una sola persona.
[ Seguir ]
Entrás con tu propia cuenta. Nadie tiene que darte su clave.

(en el estado «Lo que recibís»)
[ ‹ Mis comercios ] → Mis comercios
Panadería de ejemplo
Te la pasa quien es titular hoy.
Qué recibís
La ficha, las ofertas y el historial.
Los pedidos nuevos, cuando se compruebe que sos titular.
Qué no pasa a vos
La cuenta para cobrar y el equipo de antes: cargás los tuyos.
Los mensajes y los pedidos de antes.
«Salió como decía» empieza de cero. El historial dice desde cuándo cambió.
Lo que va a ver quien compre
Lo pide la ley, antes de cada compra. Se muestra en «Datos de quien vende», no en los listados.
Nombre o razón social
CUIT
11 números, con o sin guiones.
Domicilio
Si vendés desde tu casa, podés poner otro para recibir reclamos.
Correo de atención
Puede ser distinto del que usás para entrar.
Segundo paso
activado ✓
Sin el segundo paso no se puede comprobar.
[ ]
Voy a ser titular de este comercio y acepto que lo comprueben.
Desde que lo mandás, el comercio no recibe pedidos nuevos hasta que se compruebe.
[ Mandar para comprobar ] [ No, gracias ]

(en el estado «Mandado»)
[ ‹ Mis comercios ] → Mis comercios
Listo
Panadería de ejemplo · Centro, Capital
✓ Lo mandaste.
Lo comprueba una persona de la moderación, igual que a cualquier titular. Te avisamos en «Avisos para mí».
Hasta entonces la ficha se ve, sin recibir pedidos. Quien te lo pasó termina lo que estaba en marcha.
[ Ir a mis comercios ] → Mis comercios
```

### Mis datos de quien vende

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-misdatos) · paquete 5.7

**Para qué:** ver y corregir lo que la ley obliga a mostrar antes de cada compra (D-MA-15).

**Cómo se comporta:**

- Domicilio, correo de atención y enlace a la Data Fiscal se corrigen y se ven en el momento. El enlace tiene que empezar con la dirección de ARCA.
- El nombre y el CUIT se vuelven a comprobar. Mientras tanto no se vende.
- El domicilio puede ser otro, solo para recibir reclamos, si se vende desde la casa.

**Aceptación:**

- Un correo mal escrito o un enlace que no es de ARCA no se guarda.
- Cambiar el CUIT frena los pedidos nuevos hasta la nueva comprobación.

**Textos, en orden:**

```text
[ ‹ Ficha ] → Mi comercio · ficha
Mis datos de quien vende
Panadería de ejemplo · los pide la ley
Lo que ve quien compra
Nombre o razón social
[nombre completo]
CUIT
[CUIT]
Domicilio
[domicilio]
Correo de atención
[correo]
Data Fiscal
sin cargar
Lo ve antes de confirmar, en «Datos de quien vende». No sale en los listados ni en los buscadores.
[ Ver cómo lo ve quien compra ] → Datos de quien vende
Cambiar
[ Corregir el domicilio, el correo o la Data Fiscal ] [ Cambiar el nombre o el CUIT ]
Si el comercio pasa a otra persona, no lo cambies acá: usá «Pasarlo a otra persona».
[ Cerrar o pasar el comercio ] → Cerrar o pasar el comercio
Se guardan mientras vendas y 3 años más, por si alguien reclama. Después se borran solos.

(en el estado «Corregir»)
[ ‹ Ficha ] → Mi comercio · ficha
Corregir mis datos
Panadería de ejemplo
Domicilio
Si vendés desde tu casa, podés poner otro para recibir reclamos.
[ ]
Es solo para recibir reclamos: no vendo ahí
Correo de atención
Puede ser distinto del que usás para entrar.
Enlace a tu Data Fiscal (opcional)
Es el formulario 960 de ARCA. Empieza con https://www.arca.gob.ar.
Cambia en el momento. La copia de un pedido ya confirmado guarda los datos de ese día.
[ Guardar ] [ Volver ]

(en el estado «Cambiar el CUIT»)
[ ‹ Ficha ] → Mi comercio · ficha
Cambiar el nombre o el CUIT
Se comprueba de nuevo
Antes de cambiarlo
Lo comprobamos de nuevo, igual que la primera vez.
Mientras tanto tus ofertas se ven, pero no publicás ni recibís pedidos nuevos.
Los pedidos que ya aceptaste siguen.
Nombre o razón social
CUIT
11 números, con o sin guiones.
[ Mandar a comprobar ] [ Volver ]

(al tocar «Mandar a comprobar»)
[ ‹ Ficha ] → Mi comercio · ficha
Listo
Panadería de ejemplo
✓ Lo mandaste a comprobar.
Hasta que se compruebe no publicás ni recibís pedidos nuevos. Los aceptados siguen.
Te avisamos en «Avisos para mí».
[ Ir a Mi comercio ] → Mi comercio · resumen
```

### Cambiar o cancelar un pedido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cambiarpedido) · paquete 5.17

**Para qué:** que el comercio cancele o cambie un pedido ya aceptado, siempre con motivo, y que no elija por quien compró (D-MA-20 y D-MA-29).

**Cómo se comporta:**

- Cuatro caminos: ya no puedo, no me pagó, no lo vino a buscar, proponer otra franja.
- Cancelar pide un motivo, que lee solo quien compró. Si había pagado, se le devuelve por el mismo medio en 5 días hábiles, y aparece en «Plata para devolver».
- «No me pagó» recuerda mirar la cuenta, no una captura.
- Otra franja vale solo si quien compró la acepta. Si no contesta, sigue la de antes.
- Cuando quien compró eligió algo (que lo cumplan, otro producto, que lo traigan de nuevo), el comercio cumple o devuelve la plata. No puede elegir otra cosa.
- **Regla propuesta por el diseño.** si alguien no retira 3 pedidos en el mismo comercio, el comercio le puede pedir que pague antes. Lo ve solo el comercio, en el pedido.

**Aceptación:**

- Ningún pedido cambia sin que quien compró lo sepa, con el motivo.
- La plataforma no recibe ni devuelve plata.

**Textos, en orden:**

```text
[ ‹ Encargos ] → Mi comercio · encargos
Cambiar o cancelar
Encargo 117 · 6 × Budín de naranja
El pedido
Qué
6 × Budín de naranja
Total
$ 9.000
Retira
el sábado 14 dic, de 9 a 13
Pago
por transferencia, antes de retirarlo
¿Qué pasa?
[ Ya no puedo hacerlo · Se cancela. Si te pagó, le devolvés la plata. ] [ No me pagó · Quedaron en que pagaba antes y no entró la plata. ] [ No lo vino a buscar · Pasó el día que eligió para retirarlo. ] [ Proponer otra franja · Vale solo si quien compró la acepta. ]
[ Seguir ] [ Volver ] → Mi comercio · encargos
Antes de cancelar, mirá si le sirve otra franja. Quien compró ve que lo cancelaste, con el motivo.

(en el estado «Eligió que lo cumplan»)
[ ‹ Encargos ] → Mi comercio · encargos
Lo que eligió quien compró
Encargo 112 · 3 × Pan casero · se lo llevabas hoy, de 18 a 21
Qué eligió
«Que lo cumplan»
El pedido no llegó en la franja. Quiere que se lo lleves igual.
¿Cuándo se lo llevás?
[ Hoy, antes de las 22 ] [ Mañana, de 9 a 12 ] [ Mañana, de 18 a 21 ]
[ Avisarle ] [ No puedo: devolverle la plata ]
No podés elegir por quien compró. Si no podés cumplir, le devolvés la plata.

(en el estado «Eligió otro producto»)
[ ‹ Encargos ] → Mi comercio · encargos
Lo que eligió quien compró
Encargo 112 · 3 × Pan casero · se lo llevabas hoy, de 18 a 21
Qué eligió
«Otro producto»: 3 × Semitas, $ 4.500
Cuesta menos que lo que pagó: le devolvés $ 3.900.
¿Cuándo se lo llevás?
[ Hoy, antes de las 22 ] [ Mañana, de 9 a 12 ] [ Mañana, de 18 a 21 ]
[ Avisarle ] [ No puedo: devolverle la plata ]
No podés elegir por quien compró. Si no podés cumplir, le devolvés la plata.

(en el estado «Que lo traigan de nuevo»)
[ ‹ Encargos ] → Mi comercio · encargos
Lo que eligió quien compró
Encargo 112 · 3 × Pan casero · se lo llevabas hoy, de 18 a 21
Qué eligió
«Que lo traigan de nuevo»
Dice que la entrega salió mal. Quiere que se lo lleves otra vez.
¿Cuándo se lo llevás?
[ Hoy, antes de las 22 ] [ Mañana, de 9 a 12 ] [ Mañana, de 18 a 21 ]
[ Avisarle ] [ No puedo: devolverle la plata ]
No podés elegir por quien compró. Si no podés cumplir, le devolvés la plata.

(al tocar «Seguir»)
[ ‹ Encargos ] → Mi comercio · encargos
Cambiar o cancelar
Encargo 117 · 6 × Budín de naranja
¿Por qué? Lo lee solo quien compró
[ Me quedé sin ] [ Se rompió algo ] [ Ese día no abro ] [ Otro motivo ]
Si te pagó
Le devolvés $ 9.000 por el mismo medio, desde tu cuenta, en 5 días hábiles.
La plataforma no recibe ni devuelve plata.
[ Cancelar el pedido ] [ Volver ]

(al tocar «Cancelar el pedido»)
[ ‹ Encargos ] → Mi comercio · encargos
Listo
Encargo 117 · 6 × Budín de naranja
✓ Cancelaste el encargo 117.
Le avisamos con el motivo. Si te pagó, devolvele la plata en 5 días hábiles.
[ Ver la plata para devolver ] → Plata para devolver [ Volver a los encargos ] → Mi comercio · encargos

(al tocar «Seguir»)
[ ‹ Encargos ] → Mi comercio · encargos
Cambiar o cancelar
Encargo 117 · 6 × Budín de naranja
Era para retirar
Día
el sábado 14 dic, de 9 a 13
Hoy
domingo 15 dic
¿Qué hacés?
[ Guardárselo un día más · Le avisamos que lo puede pasar a buscar mañana. ] [ Cancelarlo · Si te pagó, le devolvés la plata. ]
[ Seguir ] [ Volver ]
Si no se ponen de acuerdo con la plata, lo que quedó escrito les sirve a los dos para reclamar.
Si alguien no retira 3 pedidos en tu comercio, le podés pedir que pague antes. Lo ves solo vos, en el pedido.
```

### Plata para devolver

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-devolver) · paquete 5.17

**Para qué:** que el comercio vea qué plata debe devolver y hasta cuándo, y que quien compró confirme que le llegó.

**Cómo se comporta:**

- Del lado del comercio: la lista con monto, motivo, cómo devolver y plazo de 5 días hábiles. Se marca «Ya lo devolví».
- Del lado de quien compró: «¿Te llegó?». Si dice que no, se abre un problema en el pedido.
- El efectivo se devuelve en mano. Una transferencia, a la cuenta desde la que pagó.
- Se entra desde «Mi negocio hoy» (comercio) y desde «Mis pedidos» (quien compró).
- Cada devolución vence a los 7 días y avisa dos días antes («Te quedan 2 días»), en un aviso que no se apaga. Con tres vencidas el comercio deja de recibir pedidos. A quien compró no se le promete eso: si a los 7 días no le llegó, sigue por «Tuve un problema».

**Aceptación:**

- La deuda queda abierta hasta que quien compró dice que le llegó o pasa el plazo para reclamar.
- La plataforma no mueve la plata: solo deja escrito qué se debe.

**Textos, en orden:**

```text
[ ‹ Mi negocio hoy ] → Mi negocio hoy
Plata para devolver
Lo que tenés que devolver, y hasta cuándo.
[ Falta devolver · Encargo 117 · $ 9.000 · Lo cancelaste · hasta el 23 dic · te quedan 2 días ] [ Falta devolver · Pedido 109 · $ 7.300 · Se arrepintió y te devolvió la taza · hasta el 23 dic ] [ Falta devolver · Encargo 115 · $ 1.200 · Bajó el total: faltaba algo · hasta el 26 dic ] [ Le llegó · Encargo 104 · $ 800 · La entrega salió mal: el envío · el 12 dic ]
Cómo se devuelve
Por el mismo medio con que te pagó, desde tu cuenta.
Tenés 5 días hábiles.
La plataforma no recibe ni devuelve plata.
Cada una vence a los 7 días. Con tres devoluciones vencidas dejás de recibir pedidos hasta que las hagas. Si no la cobraste, avisalo en el pedido: lo mira una persona y no cuenta.

(en el estado «Quien compró»)
[ ‹ Mis pedidos ] → Mis pedidos
Plata que te devuelven
Lo que un comercio te tiene que devolver.
[ Dice que la mandó · Encargo 117 · Panadería de ejemplo · Cancelaron el encargo · $ 9.000 · hasta el 23 dic ] [ Todavía no la mandó · Encargo 120 · Verdulería de ejemplo · Bajó el total · $ 1.200 · hasta el 26 dic ]
La devuelve el comercio, por el mismo medio con que pagaste, en 5 días hábiles. Si a los 7 días no te llegó, contalo en «Tuve un problema». La plataforma no toca la plata.

(al tocar «Encargo 117»)
[ ‹ Mi negocio hoy ] → Mi negocio hoy
Encargo 117 · $ 9.000
Lo cancelaste · hasta el 23 dic · te quedan 2 días
Cuánto y cómo
Monto
$ 9.000
Por qué
cancelaste el encargo
Cómo
por transferencia, como te pagó
Hasta
el 23 dic · 5 días hábiles
Transferile a la cuenta desde la que te pagó: está en el comprobante de tu banco.
[ Ya la devolví ] [ Volver ]
A los 7 días queda vencida. Con tres vencidas dejás de recibir pedidos hasta que las hagas. Quien compró confirma que le llegó; hasta entonces sigue en esta lista.

(al tocar «Encargo 117»)
[ ‹ Mis pedidos ] → Mis pedidos
Plata que te devuelven
Lo que un comercio te tiene que devolver.
¿Te llegó?
Monto
$ 9.000
Por qué
cancelaron el encargo
El comercio dice
que la mandó el 18 dic
Mirá tu cuenta, no una captura.
[ Sí, me llegó ] [ Todavía no ]

(al tocar «Todavía no»)
[ ‹ Mis pedidos ] → Mis pedidos
Plata que te devuelven
Lo que un comercio te tiene que devolver.
Esperamos hasta el 23 dic
Son 5 días hábiles desde que cancelaron.
Si a los 7 días no te llegó, contalo en «Tuve un problema»: queda escrito y te decimos dónde reclamar.
[ Contarlo ahora como un problema ] → Tuve un problema [ Ya me llegó ]
```

### Mi comercio está frenado

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-frenado) · paquete 5.13

**Para qué:** que el comercio sepa por qué no toma pedidos, qué puede hacer y cuándo se levanta; y que quien compró sepa que no tiene que pagar.

**Cómo se comporta:**

- Freno por moderación: dice la causa y que se puede pedir otra revisión en 30 días. Si modera más de una persona, la hace otra, no la que decidió; si modera una sola, la hace esa misma (decisión de la DH del 24-dic, comentario del #1153).
- Freno automático: 3 cosas vencidas de 3 personas en 90 días. Se levanta solo al ponerse al día.
- Lo público dice solo «Por ahora no toma pedidos». Con causa de engaño, quien tiene un pedido pendiente ve «Todavía no pagues».
- Freno por devolución (decisión de la DH del 24-dic, tarjeta: «Tres, como quedó en el PR 1154»): con tres devoluciones vencidas, cada una pasados sus 7 días, deja de recibir pedidos. Muestra cada pago con «Ya la devolví». **Regla propuesta por el diseño.** se saca solo cuando marcó las tres. Si el comercio dice que no cobró, o quien compró que no le llegó, lo mira una persona y no cuenta.
- El comercio no puede volver a recibir pedidos por su cuenta.

**Aceptación:**

- Lo que se publica es solo la frase fija, nunca la causa.
- El motivo del levantamiento queda en el registro, sin publicarse.

**Textos, en orden:**

```text
[ ‹ Avisos para mí ] → Avisos para mí
Tu comercio está frenado
Panadería de ejemplo · desde el 18 dic
Por qué
«Varias personas avisaron que cobraste pedidos y no los entregaste.»
Lo escribió la moderación el 18 dic. Lo leen solo vos y quien modera: afuera no se publica.
Qué cambia
Pedidos nuevos
no entran
Publicar ofertas
no se puede
Tu vidriera
se sigue viendo
Retirar ofertas
se puede
Pedidos aceptados
siguen: entregalos
Qué ven los demás
«Por ahora no toma pedidos.»
No decimos por qué. Quien tiene un pedido tuyo sin pagar ve «Todavía no pagues. Estamos mirando algo de este comercio».
Qué podés hacer
[ Entregar los pedidos aceptados · 3 en marcha ] → Mi comercio · encargos [ Contestar los problemas · 1, hasta el 22 dic ] → Contestar un problema
Lo saca una persona de la moderación, con motivo. No se saca solo.
[ No estoy de acuerdo: pedir otra revisión ] → Pedir otra revisión
Si modera más de una persona, la hace otra, no la que decidió. Tenés 30 días.

(en el estado «Por cosas sin contestar»)
[ ‹ Avisos para mí ] → Avisos para mí
Tu comercio está frenado
Panadería de ejemplo · desde hoy
Por qué
Tenés 3 cosas vencidas, de 3 personas distintas, en los últimos 90 días: problemas sin contestar o plata sin devolver.
Es automático. Cuenta lo que no contestaste o no devolviste, no los problemas que te mandaron.
Qué cambia
Pedidos nuevos
no entran
Publicar ofertas
no se puede
Tu vidriera
se sigue viendo
Retirar ofertas
se puede
Pedidos aceptados
siguen: entregalos
Ponete al día
[ Contestar el problema del encargo 118 · Venció el 22 dic ] → Contestar un problema [ Devolver $ 9.000 del encargo 117 · Venció el 23 dic ] → Plata para devolver [ Contestar el problema del encargo 120 · Venció el 26 dic ] → Contestar un problema
Cuando estés al día, se saca solo, en el momento.
Qué ven los demás
«Por ahora no toma pedidos.»
No decimos por qué.

(en el estado «Ya lo sacaron»)
[ ‹ Avisos para mí ] → Avisos para mí
Listo
Panadería de ejemplo
✓ Tu comercio volvió a tomar pedidos.
Lo sacó una persona de la moderación el 20 dic.
«Se comprobó que los pedidos se entregaron.»
Queda en el registro, sin publicarse.
[ Ir a Mi comercio ] → Mi comercio · resumen

(en el estado «Quien compró, sin pagar»)
[ ‹ Mis pedidos ] → Mis pedidos
Tu encargo
Encargo 121 · Panadería de ejemplo
Todavía no pagues.
Estamos mirando algo de este comercio.
Tu pedido sigue en pie. Las formas de pago vuelven cuando terminemos de mirar.
Tu encargo
Qué
2 × Pan casero
Total
$ 5.600
Cuándo
mañana, de 9 a 12
¿Ya pagaste?
Contalo como un problema. Así queda escrito y te ayudamos a seguirlo.
[ Ya pagué: contarlo ] → Tuve un problema
[ Volver a mis pedidos ] → Mis pedidos

(en el estado «Faltan devolver tres pagos»)
[ ‹ Avisos para mí ] → Avisos para mí
Tu comercio está frenado
Panadería de ejemplo · desde hoy
Por qué
Faltan devolver tres pagos, y los tres pasaron sus 7 días.
Es automático. Con una o dos vencidas seguís vendiendo.
Los tres pagos
Encargo 117 · $ 9.000
cancelaste el encargo · venció hace 1 días
[ Ya la devolví ]
Pedido 109 · $ 7.300
se arrepintió · venció hace 2 días
[ Ya la devolví ]
Encargo 115 · $ 1.200
faltaba algo al preparar · venció hace 3 días
[ Ya la devolví ]
Regla propuesta por el diseño: se saca solo cuando marcaste las tres. Quien compró confirma que le llegó; si dice que no, lo mira una persona.
¿No la cobraste?
Contalo en ese pedido. Lo mira una persona y, mientras tanto, no cuenta.
[ No la cobré ] → Tuve un problema
Qué ven los demás
«Por ahora no toma pedidos.»
No decimos por qué.
```

### Quién del lugar puede ayudar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-ayudan) · paquete 4.6

**Para qué:** que una propuesta del lugar (por ejemplo un bebedero) muestre comercios y oficios del mismo lugar que dicen hacer ese trabajo.

**Cómo se comporta:**

- Van por orden alfabético. No se recomiendan ni se comprueban para ese trabajo (D-MA-35).
- Dice que lo de la calle lo decide el municipio, que el trato es entre ellos y que nadie paga para aparecer.
- Sin nadie en el lugar, lleva a «Lo que hace falta».
- Se entra desde la propuesta (G6), la parada (P7) y el detalle de un reporte.
- En algunos reportes el bloque no aparece: luminarias, cloacas, agua, acequias, calles, cruces, árboles en riesgo, microbasurales, veredas obstruidas y «Otro problema». Son trabajos de un organismo, y en varios hay riesgo eléctrico, de caída o sanitario (especificación del 5.2 a 5.5, §5 y §11, firmada por la DH el 25-dic-2026).
- No hay contacto desde acá: lleva a la ficha del comercio. Al comercio no se le avisa que salió ni en qué reporte.

**Aceptación:**

- El orden es alfabético siempre.
- Aparece solo quien dice hacer ese trabajo en ese lugar.

**Textos, en orden:**

```text
[ ‹ La propuesta ] → Una propuesta publicada (luz, ruido, agua y otros)
Quién del lugar puede ayudar
Un bebedero en la plaza · Centro, Capital
Comercios y oficios de Centro que dicen hacer este tipo de trabajo. Van por orden alfabético: no los recomendamos ni los comprobamos para esto.
[ Ferretería de ejemplo · Comercio · Ferretería · Titular comprobado ] → La vidriera de un comercio [ Herrería de ejemplo · Oficio · Herrería y soldadura · Titular comprobado ] → Un oficio [ Plomería de ejemplo · Oficio · Plomería · Sin titular comprobado ] → Un oficio
Antes de contratar
Lo que es de la calle o de la plaza lo decide el municipio: un arreglo por tu cuenta puede no estar permitido.
El trato, el precio y la factura son entre ustedes. La plataforma no cobra nada.
Nadie paga para aparecer acá.
¿Hacés esto?
Aparecés acá si tu comercio u oficio dice que lo hace, en el mismo lugar.
[ Sumar mi comercio u oficio ] → Sumar un comercio o un oficio

(en el estado «Sin nadie en el lugar»)
[ ‹ La propuesta ] → Una propuesta publicada (luz, ruido, agua y otros)
Quién del lugar puede ayudar
Un bebedero en la plaza · Centro, Capital
Todavía no hay nadie en Centro que diga hacer esto.
Anotalo en «Lo que hace falta»: si alguien del lugar lo puede hacer, lo ve ahí y se ofrece.
[ Anotar que hace falta ] → Lo que hace falta [ Yo lo hago: sumar mi comercio u oficio ] → Sumar un comercio o un oficio
```

### Mis comercios

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-miscomercios) · paquete 5.7

**Para qué:** que quien tiene más de un comercio, o trabaja en uno, elija en cuál está.

**Cómo se comporta:**

- Separa los comercios donde se es titular de donde se trabaja, con el rol.
- Desde acá se recibe un comercio con código PC, se entra a un equipo con código EQ, se reclama uno que ya está o se suma uno nuevo.
- Cada comercio se comprueba por separado. La cuenta y el segundo paso son los mismos.

**Aceptación:**

- En cada comercio se ve solo lo que el rol permite.

**Textos, en orden:**

```text
[ ‹ Mi comercio ] → Mi comercio · resumen
Mis comercios
Elegí en cuál estás. Cada uno tiene sus pedidos, su equipo y sus números.
Donde sos titular
[ Panadería de ejemplo · Centro, Capital · ✓ Vende ] → Mi comercio · resumen [ Verdulería de ejemplo · Centro, Capital · Reclamo en revisión ] → Mi comercio · resumen
Donde trabajás
[ Ferretería de ejemplo · Trinidad, Capital · mostrador · Equipo ] → Mi negocio hoy [ Viandas de ejemplo · Rivadavia · repartís · Equipo ] → Quien reparte · mis entregas
En cada uno ves solo lo que te toca. Lo decide quien es titular.
Sumar otro
[ Me pasaron un comercio · Tengo un código que empieza con PC ] → Recibir un comercio [ Reclamar uno que ya está · Buscalo en la vidriera ] → La vidriera · productos y comercios [ Me sumaron a un equipo · Tengo un código que empieza con EQ ] → Entrar al equipo de un comercio [ Sumar uno que no está ] → Sumar un comercio o un oficio
Cada comercio se comprueba por separado. Tu cuenta y tu segundo paso son los mismos para todos.
```

### Avisos en este teléfono

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-avisostel) · paquete 5.19

**Para qué:** pedir permiso para los avisos en el teléfono, solo del mercado y sin datos (D-MA-38).

**Cómo se comporta:**

- Nunca se pide al entrar. Al comercio, cuando empieza a recibir pedidos (desde Encargos); a quien compra, después de confirmar su pedido (desde «Revisar el pedido»). También desde «Qué avisos veo».
- Muestra cómo se ve el aviso en la pantalla bloqueada, con las frases de la especificación del 5.19: sin nombre, dirección, monto, producto ni código.
- Lista qué se avisa a cada lado: al comercio, pedido nuevo, dice que pagó, problema o arrepentimiento, cambio de cuenta para cobrar y pregunta; a quien compra, aceptado o no puede, salió, en la puerta y le toca elegir.
- Adentro todo sigue igual y los plazos no dependen del aviso.
- Dice que el aviso pasa por Apple, Google o Mozilla, que no pueden leerlo pero ven cuándo y a qué teléfono.
- Se ofrece una sola vez en cada momento. Si dice que no, queda en «Qué avisos veo».
- Al prenderlo se ofrece uno de prueba, hasta 5 por hora.
- Con el local cerrado, los de un comercio no suenan hasta que abre, salvo un cambio de la cuenta para cobrar.
- Siete estados, según la especificación del 5.19 (PR #1154, sección 7): quien vende (con el consejo de agregarla a la pantalla de inicio en Android), quien compra, prendidos, iPhone desde el navegador (pasos, y entrar de nuevo al abrirla desde el ícono), «Este teléfono no puede recibirlos», permiso bloqueado (el botón no insiste) y «Por ahora no se puede prender».
- Vale por teléfono. Se apaga en «Qué avisos veo». Cerrar todas las sesiones los corta.

**Aceptación:**

- Viene apagado.
- Ningún aviso al teléfono lleva un dato.
- Sin permiso, los avisos de adentro llegan igual.

**Textos, en orden:**

```text
[ ‹ Encargos ] → Mi comercio · encargos
¿Te avisamos cuando entra un pedido?
Panadería de ejemplo · en este teléfono
Nunca dicen un nombre, una dirección, un monto, un producto ni un código. Para ver de qué se trata, entrás.
Qué te avisamos
Un pedido nuevo.
Quien compró dice que pagó.
Un problema o un arrepentimiento.
Un cambio en tu cuenta para cobrar.
Una pregunta nueva.
Ninguno es publicidad. Es solo del mercado. Con el local cerrado no suenan hasta que abrís, salvo un cambio en tu cuenta para cobrar.
Adentro está todo igual
Los avisos siguen en «Avisos para mí», con o sin teléfono.
Los plazos de un pedido corren igual, aunque el aviso no te llegue.
En Android, agregala a la pantalla de inicio
Chrome les saca el permiso a los sitios que se usan poco. A los que están en la pantalla de inicio, no.
[ Prender en este teléfono ] [ Ahora no ] → Mi comercio · encargos
Te lo ofrecemos una sola vez. Si decís que no, lo prendés después en «Qué avisos veo». Vale para este teléfono.

(en el estado «Quien compra»)
[ ‹ Tu pedido ] → Revisá tu pedido
¿Te avisamos cuando cambie tu pedido?
Pedido a Panadería de ejemplo · en este teléfono
Nunca dicen un nombre, una dirección, un monto, un producto ni un código. Para ver de qué se trata, entrás.
Qué te avisamos
El comercio aceptó tu pedido, o no puede.
Salió para tu casa.
Está en la puerta.
Te toca elegir algo, como cuando no llegó a tiempo.
Ninguno es publicidad. Es solo del mercado.
Adentro está todo igual
Los avisos siguen en «Avisos para mí», con o sin teléfono.
Los plazos de un pedido corren igual, aunque el aviso no te llegue.
[ Prender en este teléfono ] [ Ahora no ] → Mi encargo
Te lo ofrecemos una sola vez. Si decís que no, lo prendés después en «Qué avisos veo».

(en el estado «Prendidos»)
[ ‹ Encargos ] → Mi comercio · encargos [ ‹ Qué avisos veo ] → Qué avisos veo
Listo
Avisos en este teléfono
✓ Prendiste los avisos en este teléfono.
Llegan con la pantalla apagada y sin datos.
[ Mandarme uno de prueba ]
Así sabés si suena. Hasta 5 por hora.
Los apagás en «Qué avisos veo». Si cerrás todas las sesiones, se cortan y los volvés a prender al entrar.
Quién más ve algo
El aviso pasa por el servicio de Apple, Google o Mozilla, según tu teléfono.
El texto va cifrado y ese servicio no lo puede leer. Sí ve cuándo llega un aviso y a qué teléfono.
[ Ver privacidad ] → Privacidad y condiciones
[ Ir a Qué avisos veo ] → Qué avisos veo

(en el estado «En iPhone»)
[ ‹ Encargos ] → Mi comercio · encargos
Antes, un paso en tu iPhone
Avisos en este teléfono
En iPhone, primero va a la pantalla de inicio
Apple manda avisos solo a lo que está en la pantalla de inicio.
En Safari, tocá Compartir
El cuadrado con la flecha para arriba.
Elegí «Agregar a pantalla de inicio»
Abrí DELocalSoy.AR desde ese ícono
Vas a tener que entrar de nuevo con tu correo y tu clave: no comparte nada con Safari.
Volvé acá y tocá «Prender»
Hace falta iOS 16.4 o más. Lo ves en Ajustes › General › Información.
[ Mi iPhone es más viejo ]
[ Ya lo agregué: prender ] [ Ahora no ]

(en el estado «Bloqueados»)
[ ‹ Qué avisos veo ] → Qué avisos veo
Los avisos están bloqueados
Avisos en este teléfono
Tu teléfono no deja mandar avisos
Los bloqueaste alguna vez en este navegador. Desde acá no se pueden destrabar.
Tocá el candado al lado de la dirección
Entrá en Permisos o Configuración del sitio
En Notificaciones, elegí «Permitir»
Volvé acá y tocá «Ya lo permití»
Si usás la plataforma desde la pantalla de inicio, lo cambiás en los ajustes del teléfono, en Notificaciones.
[ Ya lo permití ] [ Seguir sin avisos al teléfono ] → Avisos para mí
Mientras tanto los ves adentro, en «Avisos para mí». Los plazos corren igual.

(en el estado «No puede»)
[ ‹ Encargos ] → Mi comercio · encargos [ ‹ Qué avisos veo ] → Qué avisos veo
Avisos en este teléfono
En este teléfono
Este teléfono no puede recibirlos.
Los avisos están siempre acá, en «Avisos para mí».
Pasa con iPhone de antes de iOS 16.4 y con algunos navegadores. Los plazos de un pedido corren igual.
[ Ir a Avisos para mí ] → Avisos para mí

(en el estado «Sin claves en el servidor»)
[ ‹ Encargos ] → Mi comercio · encargos [ ‹ Qué avisos veo ] → Qué avisos veo
Avisos en este teléfono
En este teléfono
Por ahora no se puede prender.
Es un problema de la plataforma, no de tu teléfono.
Los avisos de adentro siguen llegando, en «Avisos para mí». Probá más tarde.
[ Ir a Avisos para mí ] → Avisos para mí
```

### Preguntarle al comercio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-preguntar) · paquete 5.20

**Para qué:** que quien compra pregunte algo a un comercio y la respuesta quede a la vista de todos (D-MA-39). Sigue la especificación del 5.20 (en `/mnt/project-files/pendientes/comercio-preguntas/`, sin PR todavía).

**Cómo se comporta:**

- Hace falta una cuenta. Nadie sabe quién preguntó: ni el comercio ni quien modera.
- «¿Es sobre algo que ya pediste?» está siempre a la vista y lleva a «Mis pedidos». No se adivina por el texto.
- Antes de enviar: «La van a leer todos si el comercio contesta. No pongas tu nombre ni tu dirección».
- Mientras se escribe, si una pregunta contestada comparte palabras, aparece debajo «Esto ya lo contestaron». Lo compara el teléfono.
- Pasa por el control del 5.13: sin teléfonos, correos, documentos, enlaces, alias ni CBU.
- 5 preguntas por día por cuenta, y 2 esperando en el mismo comercio.
- No es para opinar: si hubo un problema, lleva al pedido.
- «Mis preguntas»: esperando, contestada, no la van a contestar y venció a los 30 días. Se puede retirar, con su respuesta, hasta que a los 90 días se borra el vínculo con la cuenta.
- Un comercio que apagó las preguntas, frenado o sin titular comprobado dice «Este comercio no recibe preguntas por ahora». Lo contestado sigue a la vista.

**Aceptación:**

- Una pregunta con un teléfono, un correo o un enlace no sale.
- La pregunta se ve recién cuando el comercio contesta.
- Una pregunta no se edita: se retira y se hace otra.

**Textos, en orden:**

```text
[ ‹ Pan casero ] → Un producto
Preguntarle al comercio
Pan casero · Panadería de ejemplo
[ ¿Es sobre algo que ya pediste? ] → Mis pedidos
Tu pregunta
Sin teléfonos, correos, documentos, enlaces, alias ni CBU.
La van a leer todos si el comercio contesta
No pongas tu nombre ni tu dirección. El comercio tampoco sabe quién sos.
[ Mandar la pregunta ]
Podés hacer 5 preguntas por día, y tener 2 esperando en el mismo comercio.
¿Te pasó algo con este comercio?
Esto no es para opinar. Si tuviste un problema, contalo en el pedido.
[ Tuve un problema ] → Tuve un problema
[ Ver mis preguntas ]

(en el estado «Mis preguntas»)
[ ‹ Avisos para mí ] → Avisos para mí
Mis preguntas
A los comercios del mercado
Las ves solo vos. A los 90 días dejan de estar unidas a tu cuenta y ya no las podés retirar.
Esperando
Panadería de ejemplo · Pan casero · 14 dic
¿El pan casero lleva grasa?
[ Retirarla ]
✓ Contestada
Panadería de ejemplo · Pan casero · 12 dic
¿Hacen pan sin sal? Compro para mi mamá.
Sí, los martes y viernes. Encargalo el día antes.
[ Ver en la oferta ] → Un producto [ Retirarla ]
No la van a contestar
Verdulería de ejemplo · su ficha · 2 dic
¿Me hacen precio por cantidad?
El comercio eligió no contestarla. No se publica.
Venció
Verdulería de ejemplo · Cajón de tomate · 10 nov
¿Tienen cajones de durazno?
Pasaron 30 días sin respuesta. No se publica. Podés preguntar de nuevo.

(en el estado «No recibe preguntas»)
[ ‹ Pan casero ] → Un producto
Preguntarle al comercio
Pan casero · Panadería de ejemplo
Este comercio no recibe preguntas por ahora.
Lo que ya contestó sigue a la vista, en la oferta y en su ficha.
[ Volver al local ] → La vidriera de un comercio

(al tocar «»)
[ ‹ Pan casero ] → Un producto
Preguntarle al comercio
Pan casero · Panadería de ejemplo
[ ¿Es sobre algo que ya pediste? ] → Mis pedidos
Tu pregunta
Sin teléfonos, correos, documentos, enlaces, alias ni CBU.
Esto ya lo contestaron
¿Hacen pan sin sal? Compro para mi mamá.
Sí, los martes y viernes. Encargalo el día antes.
La van a leer todos si el comercio contesta
No pongas tu nombre ni tu dirección. El comercio tampoco sabe quién sos.
[ Mandar la pregunta ]
Podés hacer 5 preguntas por día, y tener 2 esperando en el mismo comercio.
¿Te pasó algo con este comercio?
Esto no es para opinar. Si tuviste un problema, contalo en el pedido.
[ Tuve un problema ] → Tuve un problema
[ Ver mis preguntas ]

(al tocar «Mandar la pregunta»)
[ ‹ Pan casero ] → Un producto
Listo
Pan casero · Panadería de ejemplo
✓ Le mandamos tu pregunta.
Se ve en Pan casero cuando el comercio la conteste.
Te avisamos cuando conteste, si no la va a contestar o si pasan 30 días.
[ Volver a Pan casero ] → Un producto [ Ver mis preguntas ]

(al tocar «Retirarla»)
[ ‹ Avisos para mí ] → Avisos para mí
Listo
A los comercios del mercado
✓ Retiraste tu pregunta.
Sale de la oferta, con la respuesta si la tenía.
[ Volver a mis preguntas ]
```

### Mi comercio · preguntas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mensajes) · paquete 5.20

**Para qué:** que el comercio conteste a la vista, o elija no contestar (D-MA-39). Reemplaza a «Mensajes», que iban en un solo sentido; la pestaña pasa a llamarse «Preguntas».

**Cómo se comporta:**

- Sin contestar, contestadas y «Contestadas antes» (las de quien era titular antes: no se ven, y el nuevo puede mostrar cada una como suya).
- Antes de publicar: «Lo leen todos y te obliga, como lo que decís en la oferta» (ley 24.240, artículo 8).
- La respuesta pasa por el control: sin teléfonos, correos, documentos, enlaces, alias ni CBU. Espera revisión («Respuesta en revisión») si nombra algo que no se vende, o si dice «sin TACC», «sin gluten», «libre de gluten» o «apto celíacos» y la oferta no lo tiene comprobado (ficha de Mi comercio y ley 26.588).
- Corregir: se ve la nueva con «Corregida el [día]» y la de antes se guarda. Sacar: salen la pregunta y la respuesta.
- «No la contesto»: no se publica y quien preguntó se entera, sin motivo. Sin respuesta en 30 días, vence.
- «Avisar que está mal»: va a moderación sin contestarla. Si moderación saca 3 preguntas de una misma cuenta en 90 días, esa cuenta no pregunta por 30 días, sin que nadie sepa cuál es.
- El comercio puede apagar las preguntas. Lo contestado sigue a la vista.
- Contesta solo quien es titular comprobado. Con el reclamo en revisión, dice cuántas esperan. Frenado, no recibe ni contesta.

**Aceptación:**

- No hay votos ni cambia el orden de ninguna lista.
- No se ve quién preguntó.

**Textos, en orden:**

```text
[ ‹ Mercado ] → Mercado · portada
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular comprobado
[ Resumen ] → Mi comercio · resumen [ Encargos ] → Mi comercio · encargos [ Preguntas ] → Mi comercio · preguntas [ Ofertas ] → Mi comercio · ofertas [ Ficha ] → Mi comercio · ficha
2 sin contestar
No ves quién preguntó. La pregunta se ve en la oferta recién cuando la contestás. Si pasan 30 días, vence.
12 dic · sobre Pan casero
¿Hacen pan sin sal? Compro para mi mamá.
[ Contestar ] [ No la contesto ] [ Avisar que está mal ]
9 dic · sobre tu ficha
¿Los domingos a la mañana está abierto?
[ Contestar ] [ No la contesto ] [ Avisar que está mal ]
Contestadas
3 dic · se ve en Budín de naranja
¿Aceptan encargos para 20 personas?
Sí, con dos días de anticipación. Pedilo como encargo y elegí el día.
Corregida el 5 dic
[ Corregir ] [ Sacar ]
1 dic · sobre Facturas surtidas
¿Tienen sin TACC?
Sí, las de maicena. Las hacemos aparte.
Respuesta en revisión
Decís que es sin TACC y todavía no está comprobado. Lo mira una persona antes de que se vea.
Si varios preguntan lo mismo, ponelo también en la oferta.
Contestadas antes
Las contestó quien era titular antes que vos. No se ven: ya no responde por ellas. Podés mostrar cada una como tuya.
20 nov · sobre Pan casero
¿Hacen entregas a Rivadavia?
No, solo en Centro.
[ Mostrarla como mía ]
Recibir preguntas
Prendido
Si las apagás, no te llegan nuevas. Las contestadas siguen a la vista.
[ Apagar las preguntas ]

(en el estado «Reclamo en revisión»)
[ ‹ Mercado ] → Mercado · portada
Mi comercio
Panadería de ejemplo · Centro, Capital
Reclamo en revisión
[ Resumen ] → Mi comercio · resumen [ Encargos ] → Mi comercio · encargos [ Preguntas ] → Mi comercio · preguntas [ Ofertas ] → Mi comercio · ofertas [ Ficha ] → Mi comercio · ficha
Te esperan 3 preguntas
Las vas a poder leer y contestar cuando comprobemos que sos titular.
Contesta solo quien es titular comprobado. Hasta entonces no se ven.
[ Ver cómo va tu reclamo ] → Mi comercio · resumen

(en el estado «Sin preguntas»)
[ ‹ Mercado ] → Mercado · portada
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular comprobado
[ Resumen ] → Mi comercio · resumen [ Encargos ] → Mi comercio · encargos [ Preguntas ] → Mi comercio · preguntas [ Ofertas ] → Mi comercio · ofertas [ Ficha ] → Mi comercio · ficha
Todavía no te preguntaron nada.
Cuando alguien pregunte desde una oferta o desde tu ficha, aparece acá. Te avisamos en «Avisos para mí» y, si los prendiste, en el teléfono.
[ Avisos en este teléfono ] → Avisos en este teléfono

(en el estado «Apagadas»)
[ ‹ Mercado ] → Mercado · portada
Mi comercio
Panadería de ejemplo · Centro, Capital
✓ Titular comprobado
[ Resumen ] → Mi comercio · resumen [ Encargos ] → Mi comercio · encargos [ Preguntas ] → Mi comercio · preguntas [ Ofertas ] → Mi comercio · ofertas [ Ficha ] → Mi comercio · ficha
Apagaste las preguntas
No te llegan nuevas. Las contestadas siguen a la vista.
En tu ficha y en tus ofertas dice «Este comercio no recibe preguntas por ahora».
[ Prender las preguntas ]

(en el estado «Comercio frenado»)
[ ‹ Mercado ] → Mercado · portada
Mi comercio
Panadería de ejemplo · Centro, Capital
Frenado
[ Resumen ] → Mi comercio · resumen [ Encargos ] → Mi comercio · encargos [ Preguntas ] → Mi comercio · preguntas [ Ofertas ] → Mi comercio · ofertas [ Ficha ] → Mi comercio · ficha
Con el comercio frenado no recibís preguntas ni contestás
Lo que ya contestaste sigue a la vista.
[ Ver por qué está frenado ] → Mi comercio está frenado

(al tocar «Contestar»)
[ ‹ Mercado ] → Mercado · portada
Contestar
Panadería de ejemplo · Centro, Capital
La pregunta
12 dic · sobre Pan casero
¿Hacen pan sin sal? Compro para mi mamá.
Tu respuesta
Sin teléfonos, correos, documentos, enlaces, alias ni CBU: para eso están tu WhatsApp y tu cuenta para cobrar.
Lo leen todos y te obliga
Como lo que decís en la oferta (ley 24.240, artículo 8).
[ Publicar la respuesta ] [ Volver ]

(al tocar «Publicar la respuesta»)
[ ‹ Mercado ] → Mercado · portada
Listo
Panadería de ejemplo · Centro, Capital
✓ Publicaste la respuesta.
Se ve en Pan casero, con la pregunta y sin decir quién preguntó.
Le avisamos a quien preguntó. La podés corregir o sacar desde acá.
[ Ver cómo se ve ] → Un producto [ Volver a las preguntas ]

(al tocar «Corregir»)
[ ‹ Mercado ] → Mercado · portada
Corregir
Panadería de ejemplo · Centro, Capital
La pregunta
3 dic · se ve en Budín de naranja
¿Aceptan encargos para 20 personas?
La respuesta corregida
Se ve la nueva, con «Corregida el» y el día. La de antes se guarda.
[ Guardar la corrección ] [ Volver ]

(al tocar «Sacar»)
[ ‹ Mercado ] → Mercado · portada
Sacar la respuesta
Panadería de ejemplo · Centro, Capital
¿Sacás la respuesta?
Salen la pregunta y la respuesta de la oferta.
Quien preguntó la sigue viendo en lo suyo hasta los 90 días.
[ Sí, sacarla ] [ Volver ]

(al tocar «Avisar que está mal»)
[ ‹ Mercado ] → Mercado · portada
Avisar que está mal
Panadería de ejemplo · Centro, Capital
¿Qué tiene de malo?
12 dic · sobre Pan casero
¿Hacen pan sin sal? Compro para mi mamá.
Elegí uno
[ Insulta o discrimina ] [ Da datos de una persona ] [ Es publicidad ] [ Otra cosa ]
[ Avisar a la moderación ] [ Volver ]
No la contestás ni se publica. La moderación tampoco sabe quién la escribió.

(al tocar «No la contesto»)
[ ‹ Mercado ] → Mercado · portada
No contestarla
Panadería de ejemplo · Centro, Capital
La pregunta
9 dic · sobre tu ficha
¿Los domingos a la mañana está abierto?
No se publica nunca. Quien preguntó se entera de que no la contestás.
No le decimos por qué. Si es algo que se repite, ponelo en la ficha.
[ No la contesto ] [ Volver ]
```

### Entrar al equipo de un comercio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-entrarequipo) · paquete 5.18

**Para qué:** que quien trabaja en un comercio como encargado o mostrador entre con su propia cuenta (D-MA-13). La de quien reparte ya estaba.

**Cómo se comporta:**

- El código empieza con EQ, vale 24 horas y para una sola persona. Lo crea el titular en «Mi equipo». Si el código es para repartir, lleva a «Entrar a repartir».
- Dice qué puede y qué no puede hacer cada rol, qué ve el comercio de esa persona y que el trato laboral es con el comercio.
- Encargado: ofertas, precios, horarios, pedidos con dirección y caja. Pide el segundo paso.
- **Regla propuesta por el diseño.** mostrador ve los pedidos del día, los acepta y carga ventas, pero no ve la dirección de un envío: la ven titular, encargado y quien reparte.
- Se puede dejar el equipo. Lo hecho queda registrado con el apodo y se avisa al titular.

**Aceptación:**

- Un encargado sin segundo paso no entra.
- Quien deja el equipo deja de ver todo en el momento.

**Textos, en orden:**

```text
[ ‹ Mis comercios ] → Mis comercios
Entrar al equipo
Para quien trabaja en un comercio.
Código que te pasó el comercio
Empieza con EQ. Vale 24 horas y para una sola persona.
[ Seguir ]
Entrás con tu propia cuenta. Nadie tiene que darte su clave.

(en el estado «Encargado»)
[ ‹ Mis comercios ] → Mis comercios
Panadería de ejemplo te suma
Como encargado · Centro, Capital
Qué vas a poder hacer
Cargar y cambiar ofertas, precios y promociones.
Cambiar los horarios y abrir o cerrar los pedidos.
Aceptar pedidos y ver la dirección de un envío, como quien es titular.
Ver la caja y los números del día.
Qué no vas a poder hacer
Cambiar la cuenta para cobrar.
Sumar o sacar gente del equipo.
Cambiar los datos de quien vende, como el CUIT.
Cerrar el comercio o pasarlo a otra persona.
Eso lo hace solo quien es titular.
Qué ve el comercio de vos
Tu apodo y qué hiciste: queda registrado quién aceptó cada pedido o cambió cada precio.
No ve tu correo, tu teléfono ni dónde estás.
El trato es con el comercio
El sueldo, el horario y el seguro los arreglás con el comercio. La plataforma no te contrata ni te paga.
Segundo paso
Segundo paso
activado ✓
Lo pide para encargados, porque ven direcciones y la caja.
[ ]
Lo leí y quiero sumarme como encargado.
[ Aceptar ] [ No, gracias ]

(en el estado «Mostrador»)
[ ‹ Mis comercios ] → Mis comercios
Panadería de ejemplo te suma
Como mostrador · Centro, Capital
Qué vas a poder hacer
Ver los pedidos del día y aceptarlos.
Marcar que un pedido está listo o se entregó.
Cargar las ventas del local.
Qué no vas a poder hacer
Ver la dirección de un envío: la ven quien es titular, quien encarga y quien reparte.
Cambiar ofertas, precios u horarios.
Ver la caja ni los números del comercio.
Cambiar la cuenta para cobrar o el equipo.
Eso lo hace solo quien es titular.
Qué ve el comercio de vos
Tu apodo y qué hiciste: queda registrado quién aceptó cada pedido o cambió cada precio.
No ve tu correo, tu teléfono ni dónde estás.
El trato es con el comercio
El sueldo, el horario y el seguro los arreglás con el comercio. La plataforma no te contrata ni te paga.
[ ]
Lo leí y quiero sumarme como mostrador.
[ Aceptar ] [ No, gracias ]

(en el estado «Sin segundo paso»)
[ ‹ Mis comercios ] → Mis comercios
Te falta un paso
Como encargado · Centro, Capital
Antes, activá el segundo paso
Para entrar como encargado hace falta, porque vas a ver direcciones y la caja.
Es un código de una aplicación en tu teléfono, además de tu clave. Lo activás una vez.
[ Activar el segundo paso ] → Activar el segundo paso
La invitación sigue valiendo hasta que venza. Después de activarlo, volvé a poner el código.
[ Usar otro código ]

(en el estado «Ya estoy»)
[ ‹ Mis comercios ] → Mis comercios
Listo
Panadería de ejemplo · Centro, Capital
✓ Ya estás en el equipo de Panadería de ejemplo.
Entraste como encargado. Ves ofertas, horarios, pedidos y caja.
[ Ir a Mi negocio hoy ] → Mi negocio hoy [ Ver mis comercios ] → Mis comercios [ Dejar este equipo ]
```

## 3. Cambios en pantallas que ya estaban

Lo que no se nombra queda como dice su ficha. Las filas del 5.8, del 5.10, del 5.11, del 5.17, del 5.9, del 5.12 y del 5.2 a 5.5 siguen sus especificaciones, firmadas por la DH el 25-dic (#1158, #1160, #1162, #1164, #1166, #1167 y #1168). Los textos legales del 5.12 están en preparación hasta que los revise el abogado.

| Pantalla | Cambio | Regla |
|---|---|---|
| Cómo lo recibís (`ola5-recibir`) | Nuevo estado «Las compras todavía no abrieron en Centro», con cuántos comercios faltan. La lista queda guardada | D-MA-34 |
| La vidriera y el mercado (`ola5-comercio`, `ola5-mercado`) | Aviso de compras sin abrir. La pestaña «Dejarle un mensaje» pasa a «Preguntas», con las contestadas, «Corregida el [día]» y [ Hacer una pregunta ] → Preguntarle al comercio | D-MA-34, D-MA-39 |
| Una oferta (`ola5-producto`) | Sección «Preguntas», con las contestadas (día sin hora), la propia con «Retirarla» y [ Hacer una pregunta ] | D-MA-39 |
| Funciones del lugar (`ola2-funciones`) | «Compras» como primera función, con sus condiciones (Centro 3 de 5) y la nota de la prueba de seguridad y el abogado | D-MA-34 |
| Mi comercio (`ola5-micomercio`) | Los tres pasos del reclamo (corregir, papeles, visita); filas a «Qué te falta para vender» y «Plata para devolver»; «Cambiar de comercio»; «Me pasaron un comercio con un código»; la pestaña «Mensajes» pasa a «Preguntas» | D-MA-32, D-MA-36, D-MA-39 |
| Titulares (`rol-titulares`) | Nota de la visita (se mira, no se copia); un reclamo sobre un comercio ya comprobado no lo frena | D-MA-36 |
| Qué querés ofrecer (`ola5-ofertatipo`) y Cargar una oferta (`ola5-oferta`) | Precio sin impuestos nacionales y si tiene arrepentimiento; aviso de rubro en espera; control de enlace, alias y CBU; un cambio espera revisión | D-MA-16, D-MA-18, D-MA-37 |
| Encargos y Mi lista (`ola5-encargos`, `ola5-lista`) | La dirección se ve al aceptar («Llevalo a: …»), [ Cambiar o cancelar ]; fila «Que te avise al teléfono» | D-MA-12, D-MA-38 |
| Ficha (`ola5-mificha`) | El horario lleva a «Mis horarios»; «Dejar de ser titular» lleva a «Mis datos» y a «Cerrar o pasar» | D-MA-32 |
| Mis ofertas (`ola5-misofertas`) | Una oferta con teléfono queda «No se guardó» en borrador; «Un vecino avisó» y «Tu cambio espera revisión» | 5.13 |
| La vuelta y Un problema (`ola5-vuelta`, `ola5-problema`) | Lado del comercio: «La vuelta no vino como la mandé» | D-MA-28 |
| Cerrar o pasar (`ola5-cerrar`) | Código PC para «Recibir un comercio»; enlaces a cambiar un pedido y a la plata para devolver | D-MA-32 |
| Ofertas del equipo (`rol-ofertas`) y Freno (`rol-freno`) | «Cortar los pedidos de este comercio» y «Sacar el freno», con enlace a «Mi comercio está frenado» | 5.13 |
| Pedir otra revisión y Avisos y segundas revisiones (`ola2-otrarevision`, `rol-denuncias`) | Texto para una sola persona que modera: «…o soy la única persona que modera» | DH, comentario del #1153 |
| Avisos para mí y Qué avisos veo (`ola2-avisos`, `ola2-avisoselegir`) | Avisos «Tu comercio está frenado» y «Un teléfono dejó de recibir avisos»; los del mercado pueden llegar al teléfono; sección «En este teléfono» con la lista de tus teléfonos (hasta 5), «Apagar» en cada uno, «Apagar en todos» y «Mandarme uno de prueba» | D-MA-38 |
| Revisar el pedido (`ola5-revisar`) | Después de confirmar: [ Que me avise al teléfono cuando conteste ] | D-MA-38 |
| Cuenta para cobrar (`ola5-cuentacobro`) | El cambio de cuenta se avisa por correo, en «Avisos para mí» y al teléfono si se prendieron | D-MA-38 |
| Privacidad (`ola2-privacidad`) | Sección «Avisos en el teléfono» (qué ve Apple, Google o Mozilla); «Quién hizo una pregunta a un comercio», 90 días | D-MA-38, D-MA-39 |
| Mi equipo (`ola5-equipo`) y Mis comercios | Ver qué le aparece a encargado o mostrador | D-MA-13 |
| Cargar una oferta (`ola5-oferta`) | «por metro» en las unidades y «¿Cuánto trae?» para lo que se vende por unidad o por docena | 5.8 §11, D-MA-16 |
| Qué querés ofrecer (`ola5-ofertatipo`) | Comida con «¿Precio de qué?»; comida y trabajo con «¿Cómo se consigue?». Clase, alquiler, la agenda y la matrícula no se muestran al abrir | 5.8 §4 y §11 |
| Una promoción (`ola5-promocion`) | El tachado es el precio más bajo de los últimos 7 días a la vista sin promoción, mirando hasta 30 días; con menos de 7 días: «Podés poner un precio más bajo desde el [fecha]», y queda «Llevás más y pagás menos» | 5.8 §5 y §11 |
| Mi comercio · ficha (`ola5-mificha`) | Cargar o cambiar el teléfono y prender «Mostrar siempre mi WhatsApp» piden el código de la aplicación (apagarlo no); «Dejar de ser titular» también | 5.8 §6, D-MA-26 |
| Un producto (`ola5-producto`) | Sale «¿Cómo lo cortan?»: las variantes siguen afuera (ADR-085) | 5.8 §11 |
| Mercado y La vidriera (`ola5-mercado`, `ola5-comercios`, `ola5-oficios`, `ola5-comofunciona`) | La frase del orden no nombra lo abierto: «Primero tu lugar, después lo que sigue alrededor. Una oferta por comercio, y vuelve a empezar» | 5.10 §3 y §11 |
| La vidriera (`ola5-comercios`) | Con «Precio» no mezcla unidades: grupos con su título (Sin cargo, Por kilo, Por docena, Por unidad… y al final Sin precio) | 5.10 §3 y §11 |
| Mi comercio · ficha (`ola5-mificha`) | «¿Tenés local a la calle?»: con «Sí» se ve el punto y la distancia; si no, solo el lugar | 5.10 §4 y §11 |
| La vidriera de un comercio (`ola5-comercio`) | «¿Es tu comercio?» solo cuando nadie lo reclamó; «Compartir» dice «Enlace copiado, con el nombre, el rubro y el precio» (la foto llega con el 5.9) | 5.10 §6 y §11 |
| Mercado (`ola5-mercado`) | La portada muestra «Los 11 rubros» y «Oficios»; turnos, clases, alquileres, ferias, compras entre varios, instituciones, dónde quedarse y horas aparecen cuando existan | 5.10 §11 |
| Mi encargo (`ola5-encargo`) | «No contestó» a las 48 horas; «Cancelar» también aceptado y sin pagar; «No lo retiré» cuando lo dice solo el comercio; la dirección no se da por teléfono, salvo en los oficios | 5.11 §3, §6 y §16 |
| Mi lista (`ola5-lista`) | «Para cuándo» se elige una sola vez, en «Cómo lo recibís» | 5.11 §16 |
| Botón de arrepentimiento (`ola5-arrepentirme`) | Pide un correo, no un teléfono; el código es `AR-` y 8 letras o números; no dice que lo mandó | 5.11 §9 y §16 |
| Cómo salió (`ola5-comosalio`) | La suma cambia los lunes y cuenta una vez por persona | 5.11 §10 y §16 |
| Tuve un problema (`ola5-problema`) | Sin foto hasta el 5.9 | 5.11 §8 y §16 |
| Mi comercio · encargos (`ola5-encargos`) | Muestra la dirección para llevar, que llega con el 5.17 | 5.11 §16 |
| Entrega y cobro (`ola5-entregas`) | Las franjas se ven, con un enlace a «Mis horarios», donde se eligen | 5.17 §4 y §15 |
| Mis horarios (`ola5-horarios`) | La entrega elige entre cinco franjas fijas (de 9 a 12 hasta de 21 a 24), sin «Desde» ni «Hasta»; estado sin nada cargado, con el texto viejo a la vista | 5.17 §4 y §15 |
| Algo salió mal con la entrega (`ola5-entregamal`) | «Si en 24 horas no te contesta» | 5.17 §8 y §15 |
| Quien reparte · mis entregas (`ola5-reparto`) | «Nadie abre»: lo que marca quien reparte se propone y elige quien compró | 5.17 §8 y §15 |
| Hoy no reparto (`ola5-hoynoreparto`) | «Todavía no pudimos comprobar la alerta» | 5.17 §9 y §15 |
| La vuelta de una compra (`ola5-vuelta`) | 2 días hábiles para ofrecer la vuelta; del lado del comercio, «Decir que no la recibí» o «Sí, la recibí», con 2 días hábiles para contestar | 5.17 §10 y §15 |
| Mi negocio hoy (`ola5-tablero`) | Sin «Cobros de hoy», «Mi día», «Salidas», «Stock», «Mi equipo» ni «Caja» hasta el 5.18 | 5.17 §15 |
| Cargar una oferta (`ola5-oferta`) | «Las fotos no se guardan en el borrador» | 5.9 §11 |
| Mi cuenta para cobrar (`ola5-cuentacobro`) | El QR se guarda por lo que dice, se comprueba con la cuenta y espera las 24 horas; «No pudimos leer ese QR. Sacale una foto de cerca, sin brillo» | 5.9 §7 y §11 |
| Fotos nuevas (`rol-fotos`, pantalla nueva, 244) | Para quien modera: las fotos de los últimos 7 días, de la más nueva a la más vieja; «Está bien» o «Sacarla» con motivo. Ficha en `FICHAS_PANTALLAS_ROLES.md` | 5.9 §4, §8 y §11 |
| Revisá tu pedido (`ola5-revisar`) | La garantía primero; el arrepentimiento abajo, destacado, del tamaño del total y pegado a «Confirmar el pedido»; casos de cosas distintas y de un trabajo; «Al confirmar aceptás las condiciones para comprar, versión 1» (texto en preparación) | 5.12 §15 |
| Tu copia del pedido (`ola5-copia`) | Nunca lleva la dirección, solo «Entrega · en Centro»; dice la versión de las condiciones; número de 5 cifras; «Compartir» a secas | 5.12 §15 |
| Botón de arrepentimiento (`ola5-arrepentirme`) | Desde un encargo propio entra con el pedido y la fecha límite, sin pedir correo | 5.12 §15 |
| Mi encargo (`ola5-encargo`) | «Te podés arrepentir hasta el …» arriba del botón | 5.12 §15 |
| Cómo funciona el mercado (`ola5-comofunciona`) | «Dónde reclamar»: Ventanilla Federal Única y Defensa al Consumidor de San Juan, con fuente y fecha; llamar antes de publicar piso y horario | 5.12 §15 |
| Ponerme en regla (`ola5-enregla`) | «Atender consultas» (disposición 954/2025, art. 6) para quien vende a distancia; informa y no frena; lo revisa el abogado | 5.12 §15 |
| Privacidad y condiciones (`ola2-privacidad`) | En «Las condiciones», las de comprar y vender, con versión y para bajarlas (texto en preparación) | 5.12 §15 |
| Todas las pantallas y la bienvenida | En el pie, arriba de la barra de destinos, el enlace «Botón de arrepentimiento» (44 px) | 5.12 §15 |
| Qué circula (`ola5-circula`) | Cuenta por comercio al lado de la de ofertas; caso de un lugar sin comercios; al abrir solo el mercado, los oficios y «Lo que hace falta» | 5.2 a 5.5 §4 y §11 |
| De dónde viene (`ola5-origen`) | Al abrir, solo «Quién lo hace» y «Quién lo dice» | 5.2 a 5.5 §3 y §11 |
| Lo que hace falta (`ola5-oportunidades`) | La lista muestra solo lo publicado; lo que está en revisión se ve en Mi cuenta | 5.2 a 5.5 §6 y §11 |
| Lo que hace falta: una ficha (`ola5-falta`) | «Conozco a alguien» copia el enlace; «Todavía son pocas personas» por debajo de 5 | 5.2 a 5.5 §6 y §11 |
| Quién del lugar puede ayudar (`ola5-ayudan`) | La ficha dice en qué reportes no aparece | 5.2 a 5.5 §5 y §11 |
| La propuesta, la parada y el detalle (`o4-g6-propuesta`, `o4-p7-propuesta`, `ola3-detalle`) y Mi negocio hoy (`ola5-tablero`) | Enlace «Quién del lugar puede ayudar»; atajo «Plata para devolver» | D-MA-35 |

## 4. Qué falta antes de programarlas

- Que la DH firme el PR #1153 y el PR #1154 (especificación del 5.19) (sección 15 del ADR-095 y especificación del 5.13). Sin eso, los avisos al teléfono y las preguntas no se programan.
- Avisos al teléfono: el envío con Web Push cifrado (RFC 8291), las claves del servidor, borrar la suscripción al cerrar todas las sesiones, y sumar los servicios de Apple, Google y Mozilla a la lista de proveedores (D-MA-24).
- Preguntas: la especificación del 5.20 (datos, rutas, control, topes y vencimiento a los 30 días). Su PR se abre cuando se fusione el #1154.
- El código PC y el código EQ: crearlos, vencerlos y usarlos una sola vez.
- La deuda de «Plata para devolver» como dato, con su plazo de 5 días hábiles.
- El conteo del freno automático (3 vencidos de 3 personas en 90 días) y que se levante solo.
- Que el mostrador no reciba la dirección del envío en ninguna respuesta del servidor.
- Sin hacer en el dibujo: en «Avisos y segundas revisiones» (`rol-denuncias`), el tipo «una pregunta o una respuesta» para lo que se avisa de una pregunta publicada.
- Al abogado: si los avisos por un servicio de afuera del país piden algo más que decirlo (ADR-095 §15).
