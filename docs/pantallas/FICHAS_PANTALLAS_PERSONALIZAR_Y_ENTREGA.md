# Fichas de pantallas: elegir y personalizar, la entrega y quien reparte

Estado: PROPUESTAS, dibujadas el 26-dic-2026 a pedido de la DH, con su visto bueno en el lienzo. Se ratifican con la firma de la DH en este PR. Paquetes 4.9, 5.24, 5.25 y 5.26.

Lienzo: https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP (versión 1798326999-46b0). Cada dibujo se abre con `#artboard-<nombre>`. Corrección del 1-ene-2027 (lienzo 1798789861-78ea): la 264 se había guardado con el nombre de la 193 («Revisá tu pedido», `ola5-revisar`) y la tapaba. Ahora la 264 es `ola5-revisarpaquete` y la 193 volvió a su lugar, sin cambios. Investigación de la tarifa: https://claude.ai/artifact/XHGqfCzNht2AEHYRq94Hhd

## 1. De dónde sale

- 26-dic, 18:57 y 18:58: que el vecino, el comercio y quien compra puedan elegir y personalizar. Tarjeta «Sí, las 12». A las 19:00 sumó el carrito y a las 19:07 qué pasa cuando recibe otra persona.
- 19:09: la entrega programada, el retiro, el transporte seguro y el encuentro en un lugar pactado. Tarjeta «Sí, las 5». Con el visto bueno pidió franjas con más horarios para elegir.
- Tarjeta «Sí, las dos»: Mis repartos y Cuándo puedo repartir.
- 20:05: tarifa digna y justa, que compita con las apps de reparto, y la herramienta de trabajo de quien reparte.
- 20:11 y tarjeta «Red del lugar, por propuesta»: repartos por punto de partida y de entrega, por vehículo y carga, con quien reparte para un comercio sumándose a la red, agrupados por subnodo y según oferta y demanda. La asignación automática con rutas queda para después de la consulta con el abogado.

## 2. Reglas propuestas por el diseño

Se ratifican con este PR. Ninguna cambia una regla firmada.

1. **D-PE-1.** Lo que elige o prefiere una persona lo ve solo ella. Lo que se muestra a otros va sumado y desde 5 personas: seguidores de un comercio, pedidos de los vecinos, «Tu mirada». Las alergias quedan solo en el teléfono.
2. **D-PE-2.** Nada se encarga, se cobra ni se publica solo. Repetir un pedido, «Para después» y la entrega programada pasan por Mi lista o por el aviso del día antes. Una oferta copiada «de lunes a viernes» se publica sola solo porque el comercio lo eligió, y se frena cuando quiere.
3. **D-PE-3.** Si recibe otra persona, se paga antes y nunca en efectivo. Esa persona da solo su nombre de pila y el código le llega de quien compró.
4. **D-PE-4.** Se entrega en la puerta o en un lugar público de una lista del lugar, nunca en una casa que no sea la de entrega. Nadie ve la ubicación del otro: solo «Estoy llegando» y «Ya estoy». El lugar se borra a los 15 días.
5. **D-PE-5.** El paquete sale cerrado y con el número de pedido. Quien recibe lo mira antes de dar el código y puede no recibirlo. Dar el código no quita el derecho a reclamar.
6. **D-PE-6.** Quien reparte puede decir que no sin explicar y no le cuenta en contra. Sus cuentas y su piso quedan en su teléfono, y ningún comercio ve para qué otros reparte. La propina es entera suya.
7. **D-PE-7.** La plataforma no asigna repartos, no paga ni contrata a quien reparte, no cobra comisión y no fija tarifas. La tarifa es un trato por escrito entre el comercio y quien reparte. La tarifa de referencia del lugar y la asignación automática esperan la consulta con el abogado (Ley 27.802, Título XII, y defensa de la competencia).
8. **D-PE-8.** En la red, una salida llega solo a quienes cubren esos subnodos en esa franja, y la toma quien quiere. Se ordena por hora, nunca por quién paga más. Oferta y demanda se muestran sumadas, y con menos de 3 personas dice «Pocas».

## 3. Lo que piden al servidor

- **Persona:** preferencias (sin alergias, que quedan en el teléfono), temas y lugares que sigue, avisos por cosa, «visto» de las novedades, comercios que sigue y sus avisos.
- **Comercio:** secciones y portada, ofertas copiadas con repetición, pedidos sumados de «Avisar que hace falta» (desde 5), franjas configurables con capacidad y lista de lugares públicos por lugar (con su fuente).
- **Pedido:** quién recibe (nombre de pila), programado o recurrente, cambio de franja con su límite de 2 horas, código para retirar, estados del encuentro con hora, revisión del paquete y constancia.
- **Quien reparte:** horarios, tratos por comercio con fecha, salidas publicadas en la red por subnodo, carga y franja, tomar una salida, y cuentas sumadas por subnodo y franja cada 15 minutos.
- **Nunca:** ubicación en vivo de nadie.

## 4. Pantallas nuevas

### Elegir y personalizar: comercio y quien compra (paquete 5.24)

#### 249 · Publicar rápido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-publicarrapido) · `ola5-publicarrapido`

**Para qué:** publicar una oferta con tres datos y completarla después.

**Se entra desde:** Mis ofertas («Publicar rápido»).

**Cómo se comporta:**

- Foto opcional: sin foto se ve un dibujo del rubro. A la foto se le saca la ubicación.
- Con precio, pide también el precio sin impuestos nacionales (Resolución 4/2025 y especificación del 5.12). Sin precio dice «Precio a consultar».
- El nombre va de 3 a 120 letras y no puede tener teléfonos ni direcciones (mismo control que el resto).
- Publicada, muestra «Para completar cuando puedas» y la oferta dice «Datos por completar» hasta que se complete.
- ¿Cómo se consigue?: En el local · Lo llevo · Por encargo.

**Aceptación:** publica al instante, como el resto de las ofertas del comercio comprobado (D-MA-1), y pasa por el control automático.

**Textos, en orden:**

```text
[ ‹ Mis ofertas ] → ola5-misofertas
{{ prH }}
Panadería de ejemplo · Centro
Tres datos y se publica. Lo demás lo completás cuando puedas.
Sacar una foto O elegila de tu teléfono. Si no ponés foto, se ve un dibujo del rubro.
[ Foto lista Le sacamos la ubicación. Que no se vean personas ni patentes. ]
¿Qué es?
(campo: Ej.: pan casero, el kilo)
Entre 3 y 120 letras. Sin teléfonos ni direcciones.
Precio (opcional)
(campo: Ej.: 2800)
Si lo dejás vacío, se ve «Precio a consultar».
Precio sin impuestos nacionales
(campo: Ej.: 2314)
Si ponés precio, la ley lo pide. Está en tu factura.
¿Cómo se consigue?
[ (una opción por botón) ]
[ Publicar ]
Un control automático frena lo que tiene un teléfono, un precio raro o algo que no se puede vender.
[ Prefiero cargarla completa Con todos los datos de una vez ] → ola5-ofertatipo
✓ Ya la ven los vecinos.
{{ prR }}
Para completar cuando puedas
Qué trae y de qué tamaño.
Qué tiene, para quien tiene una alergia.
Para cuándo hay y con cuánta anticipación se encarga.
Mientras falte algo, la oferta dice «Datos por completar».
[ Completarla ahora ] → ola5-oferta
[ Volver a mis ofertas ] → ola5-misofertas
```

#### 250 · Copiar una oferta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-copiaroferta) · `ola5-copiaroferta`

**Para qué:** publicar de nuevo una oferta vieja cambiando solo lo que haga falta.

**Se entra desde:** Mis ofertas («Copiar una oferta»).

**Cómo se comporta:**

- Se elige una de las ofertas anteriores, publicadas o retiradas.
- «Qué cambia»: Nada · El precio (pide el precio nuevo) · Para cuándo (Hoy · Mañana · De lunes a viernes).
- «De lunes a viernes» publica sola cada día a las 8 y se saca a la hora límite para pedir.
- La copia es una oferta nueva: la anterior no cambia. Las promociones no se copian.

**Aceptación:** el precio tachado sale solo de lo que tuvo esa oferta, nunca de la copiada.

**Textos, en orden:**

```text
[ ‹ Mis ofertas ] → ola5-misofertas
{{ coH }}
Panadería de ejemplo
Elegí una oferta que ya publicaste. Se copia con su foto y sus datos, y cambiás solo lo que haga falta.
¿Cuál copiás?
[ (opción con su detalle) ]
¿Qué cambia?
[ (una opción por botón) ]
Precio nuevo
(campo: Ej.: 3000)
El precio final, en pesos y con impuestos.
¿Para cuándo?
[ (una opción por botón) ]
Se publica sola cada día a las 8 y se saca a la hora que pongas para pedir. La frenás cuando quieras.
Las promociones no se copian: el precio tachado sale solo de lo que tuvo la oferta.
[ Publicar la copia ]
✓ Publicada.
{{ coR }}
[ Ver mis ofertas ] → ola5-misofertas
[ Copiar otra ]
```

#### 251 · Mi vidriera por secciones

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-secciones) · `ola5-secciones`

**Para qué:** ordenar la ficha del comercio en secciones, con foto de portada y «Quiénes somos».

**Se entra desde:** Mi vidriera («Secciones y portada»).

**Cómo se comporta:**

- Portada: sin personas, patentes ni numeración de casas.
- «Quiénes somos»: hasta 300 letras, sin teléfonos ni direcciones.
- Secciones: se ordenan con ↑ y ↓, se suman hasta 8, una vacía no se ve. Cada oferta va en una sola sección.

**Aceptación:** el orden vale solo en la ficha del comercio; en la vidriera del lugar ordena quien busca (D-MA-2: nadie paga para aparecer primero).

**Textos, en orden:**

```text
[ ‹ Mi vidriera ] → ola5-mividriera
Secciones y portada
Así se ordena tu ficha. La ven los vecinos al entrar.
Foto de portada
Poner una foto del local La fachada, el mostrador o lo que hacés.
[ Foto de portada lista Tocá para cambiarla. ]
Que no se vean personas, patentes ni la numeración de una casa.
Quiénes somos
Contalo en pocas líneas
Hasta 300 letras. Sin teléfonos ni direcciones: esos van en tu ficha.
(campo: Ej.: horneamos desde 1998 con harina de molino sanjuanino)
Tus secciones
Con las flechas elegís el orden. Una sección vacía no se ve.
{{ x.t }} {{ x.q }}
[ ↑ ]
[ ↓ ]
Sumar una sección
(campo: Ej.: Sin azúcar)
[ Sumar la sección ]
¿En qué sección va «Budín de naranja»?
[ (una opción por botón) ]
Cada oferta va en una sola sección.
[ Guardar ]
✓ Guardado. Tu ficha ya se ve así.
El orden de tus secciones vale solo en tu ficha. En la vidriera del lugar el orden lo elige quien busca.
[ Ver la ficha como la ven los vecinos ] → ola5-comercio
```

#### 252 · Qué piden los vecinos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-piden) · `ola5-piden`

**Para qué:** que el comercio sepa qué buscan los vecinos de su lugar y no encuentran.

**Se entra desde:** Mi comercio («Qué piden los vecinos»).

**Cómo se comporta:**

- Filtro: De mi rubro · Todo Centro.
- Cada pedido dice cuántos vecinos lo pidieron y desde cuándo, y lleva a «Publicar rápido».
- Sale de «Avisar que hace falta»: cada persona cuenta una vez y no es un encargo.

**Aceptación:** un pedido se muestra desde 5 vecinos; nadie ve quién pidió, tampoco el comercio. «Sin TACC» sigue mostrándose solo comprobado.

**Textos, en orden:**

```text
[ ‹ Mi comercio ] → ola5-micomercio
Qué piden los vecinos
Lo que buscaron en Centro y no encontraron.
[ (una opción por botón) ]
{{ x.t }}
{{ x.q }}
{{ x.d }}
{{ x.n }}
[ Ofrecerlo ] → ola5-publicarrapido
Hay otros pedidos con menos de 5 vecinos. No se muestran, para que no se sepa quién pidió.
De dónde sale
Lo avisan vecinos con «Avisar que hace falta», cuando no encuentran algo.
Cada persona cuenta una vez. Nadie ve quién pidió, tampoco vos.
No es un encargo: nadie se compromete a comprar.
```

#### 253 · Comercios que sigo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-sigo) · `ola5-sigo`

**Para qué:** elegir qué avisos llegan de cada comercio que se sigue.

**Se entra desde:** Más («Comercios que sigo») y la ficha del comercio («Seguir este comercio»).

**Cómo se comporta:**

- Por comercio: Promociones · Ofertas nuevas · Cuando vuelve a abrir (varias).
- «Dejar de seguir» lo saca en el momento. Sin comercios, invita a ir a la vidriera.

**Aceptación:** el comercio ve cuántas personas lo siguen, desde 5, nunca quiénes. Los avisos van adentro y al teléfono solo si se prendieron (5.19).

**Textos, en orden:**

```text
[ ‹ Más ] → ola2-mas
Comercios que sigo
Te avisamos lo que elijas de cada uno.
{{ x.t }}
{{ x.q }}
Avisame de
[ {{ y.t }} ]
{{ x.r }}
[ Dejar de seguir ]
Todavía no seguís ningún comercio
Tocá «Seguir este comercio» en la ficha de uno.
[ Ir a la vidriera ] → ola5-mercado
Quién lo ve
El comercio ve cuántas personas lo siguen, desde 5. Nunca quiénes.
Los avisos llegan adentro de la plataforma, y al teléfono si los prendiste.
[ Avisos en el teléfono Prender o apagar ] → ola5-avisostel
```

#### 254 · Cómo me gusta comprar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-preferencias) · `ola5-preferencias`

**Para qué:** que la vidriera use siempre lo que la persona prefiere.

**Se entra desde:** Más y Mercado («Usando tus preferencias · Cambiar»).

**Cómo se comporta:**

- Qué no puede tener: Trigo, avena, cebada o centeno · Leche · Huevo · Maní o frutos secos · Pescado o mariscos · Soja. Primero lo que dice que no lo tiene; «Sin dato» va con aviso.
- Cómo lo querés · Hasta dónde · Entrada accesible · Primero lo hecho en San Juan (declarado).
- «Borrar mis preferencias» pide confirmar.

**Aceptación:** las alergias son un dato de salud: quedan solo en el teléfono, nunca en la cuenta. Ningún comercio ni la moderación ven las preferencias; cambian solo la vidriera de esa persona.

**Textos, en orden:**

```text
[ ‹ Mercado ] → ola5-mercado
Cómo me gusta comprar
La vidriera usa esto cada vez que entrás. Lo cambiás cuando quieras.
¿Qué no puede tener?
[ (una opción por botón) ]
Ves primero lo que dice que no lo tiene. Lo que dice «Sin dato» aparece con un aviso.
Esto es un dato de salud: queda solo en este teléfono, no en tu cuenta.
¿Cómo lo querés?
[ (una opción por botón) ]
¿Hasta dónde?
[ (una opción por botón) ]
Entrada al local
[ (una opción por botón) ]
¿Primero lo hecho en San Juan?
[ (una opción por botón) ]
Lo declara cada comercio.
Quién lo ve
Ningún comercio ve tus preferencias, tampoco la moderación.
Cambian solo tu vidriera. No cambian lo que ven otros.
Nadie paga para aparecer primero.
[ Guardar ]
✓ Guardado. La vidriera ya te muestra así.
[ Borrar mis preferencias ]
¿Las borramos? La vidriera vuelve a mostrar todo como viene.
[ Sí, borrarlas ]
[ Volver ]
```

#### 255 · Repetir un pedido

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-repetir) · `ola5-repetir`

**Para qué:** volver a pedir lo de un encargo anterior con los precios de hoy.

**Se entra desde:** Mis pedidos («Repetir un pedido»).

**Cómo se comporta:**

- Muestra el precio de hoy y si subió. Lo que ya no se ofrece no se puede sumar.
- Cantidades con − y + (0 a 20), total sin envío.
- «Pasar a mi lista» no encarga: se revisa en Mi lista y el comercio lo acepta de nuevo.

**Aceptación:** nunca se encarga solo ni se cobra.

**Textos, en orden:**

```text
[ ‹ Mis pedidos ] → ola5-mispedidos
{{ rpH }}
Encargo 98 · Panadería de ejemplo · 12 dic
Los precios son los de hoy. Cambiá lo que quieras antes de pasarlo a tu lista.
{{ x.t }} {{ x.p }}
{{ x.n }}
[ – ]
{{ x.q }}
[ + ]
Total de hoy, sin envío {{ rpT }}
[ Pasar a mi lista ]
No se encarga solo: lo revisás en tu lista y el comercio lo tiene que aceptar de nuevo.
✓ Está en tu lista.
{{ rpR }}
[ Ver mi lista ] → ola5-lista
[ Volver a mis pedidos ] → ola5-mispedidos
```

### Elegir y personalizar: vecino (paquete 4.9)

#### 256 · Lo que me importa

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-vec-importa) · `vec-importa`

**Para qué:** armar el inicio con los temas y lugares que le importan a cada vecino.

**Se entra desde:** Más («Lo que me importa») y «Qué cambió».

**Cómo se comporta:**

- Temas: hasta 6 de 12.
- Lugares que sigo: hasta 5; su lugar va siempre.
- Qué ve primero: Lo nuevo de mis temas · Lo que pasa cerca · Todo como viene.

**Aceptación:** nadie más lo ve y no cambia lo que ven otros; la plataforma no ordena por lo más mirado.

**Textos, en orden:**

```text
[ ‹ Más ] → ola2-mas
Lo que me importa
Tu inicio se arma con esto. Lo cambiás cuando quieras.
Temas
Elegí hasta 6.
[ (una opción por botón) ]
{{ imTr }}
Lugares que sigo
Hasta 5. Tu lugar va siempre.
{{ x.t }} {{ x.q }}
[ Sacar ]
Sumar un lugar
[ (una opción por botón) ]
¿Qué ves primero al entrar?
[ (una opción por botón) ]
Quién lo ve
Nadie más lo ve.
No cambia lo que ven otros.
La plataforma no ordena por lo que más se mira.
[ Guardar ]
✓ Guardado. Tu inicio ya se arma así.
```

#### 257 · Tengo una idea

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-vec-idea) · `vec-idea`

**Para qué:** que un vecino proponga algo que le gustaría que haya, sin que sea un reporte.

**Se entra desde:** Planificación del lugar («Tengo una idea»).

**Cómo se comporta:**

- Tema, dónde (una cuadra o esquina, o todo Centro), texto de 10 a 300 letras sin datos personales y hasta 2 dimensiones que mejora.
- Ideas de otros por fecha, nunca por cuántos se suman, con «Me sumo».
- Publicada, se ve como «Alguien de Centro» y cualquiera la puede convertir en propuesta (P6).

**Aceptación:** lo roto o peligroso va a Reportar, no a una idea.

**Textos, en orden:**

```text
[ ‹ Planificación del lugar ] → ola4-hub
{{ idH }}
Centro
Una idea es algo que te gustaría que haya. Si algo está roto o es un peligro, reportalo.
¿De qué tema?
[ (una opción por botón) ]
¿Dónde?
[ (una opción por botón) ]
¿Qué te gustaría?
Hasta 300 letras. Sin nombres de personas, teléfonos ni direcciones de casas.
(campo: Ej.: bancos a la sombra frente a la escuela)
¿Qué parte del lugar mejora?
Elegí hasta 2.
[ (una opción por botón) ]
[ Publicar la idea ]
Ideas de otros vecinos
Por fecha, de la más nueva. No se ordenan por cuántos se suman.
{{ x.t }} {{ x.q }}
{{ x.n }}
[ Me sumo ]
[ Reportar algo roto Va a quien lo tiene que arreglar ] → o4-p3-reportar
✓ Tu idea está publicada en Centro.
Se ve como «Alguien de Centro». Otros vecinos pueden sumarse, y cualquiera puede convertirla en una propuesta.
[ Convertirla en propuesta ] → o4-p6-armarpropuesta
[ Volver a planificación ] → ola4-hub
```

#### 258 · Avisos de lo que sigo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-vec-avisos) · `vec-avisos`

**Para qué:** elegir cuánto saber de cada reporte, propuesta o idea que se sigue.

**Se entra desde:** Más y «Qué cambió».

**Cómo se comporta:**

- Por cosa: Cada cambio · Solo cuando se decide · Nada.
- Resumen: No · Una vez por semana.

**Aceptación:** los avisos van adentro siempre, y al teléfono solo si se prendieron.

**Textos, en orden:**

```text
[ ‹ Más ] → ola2-mas
Avisos de lo que sigo
Elegí cuánto querés saber de cada cosa.
{{ x.k }}
{{ x.t }}
[ {{ y.t }} ]
¿Querés un resumen?
[ (una opción por botón) ]
Junta en un solo aviso lo que pasó en la semana.
Por dónde llegan
Siempre adentro de la plataforma. Al teléfono, solo si los prendiste.
[ Avisos en el teléfono Prender o apagar ] → ola5-avisostel
[ Guardar ]
✓ Guardado.
```

#### 259 · Qué cambió

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-vec-novedades) · `vec-novedades`

**Para qué:** ver en un lugar lo que cambió desde la última visita en lo que se sigue.

**Se entra desde:** Mi lugar («Qué cambió»).

**Cómo se comporta:**

- Cada novedad lleva a su pantalla y tiene «Ya lo vi». «Marcar todo como visto» la vacía.
- Vacía dice «Estás al día».

**Aceptación:** cada persona ve solo lo suyo.

**Textos, en orden:**

```text
[ ‹ Mi lugar ] → ola3-milugar
Qué cambió
Desde tu última visita, el 19 dic.
{{ x.k }} · {{ x.f }}
[ {{ x.t }} ] → {{ x.h }}
[ Ya lo vi ]
[ Marcar todo como visto ]
Estás al día
Cuando pase algo de lo que seguís, aparece acá.
[ Lo que me importa Temas y lugares ] → vec-importa
[ Avisos de lo que sigo Cuánto querés saber ] → vec-avisos
Ves solo lo que seguís vos. Nadie más ve esta lista.
```

### La entrega de punta a punta (paquete 5.25)

#### 260 · Entrega programada

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-programada) · `ola5-programada`

**Para qué:** recibir otro día o cada semana, eligiendo la franja.

**Se entra desde:** Cómo lo recibís («Otras formas») y Mis pedidos.

**Cómo se comporta:**

- Cuándo: Hoy · Otro día (hasta 7 días, solo los que el comercio entrega) · Cada semana (día, y 4 semanas o hasta que lo frene).
- Franjas de 1 hora (las arma el comercio de 1, 2 o 3 horas). Muestra cuántos lugares quedan; una completa no deja seguir.
- El día antes a las 18: aviso con lo que llega, el total y si cambió un precio, con Me sirve · Cambiar la franja · Saltar esta semana.

**Aceptación:** cada semana es un pedido nuevo con los precios de ese día; se paga cada vez, nunca por adelantado. Se cambia o salta hasta 2 horas antes.

**Textos, en orden:**

```text
[ ‹ Cómo lo recibís ] → ola5-recibir
{{ epH }}
Panadería de ejemplo · Centro
¿Cuándo lo querés?
[ (una opción por botón) ]
¿Qué día?
[ (una opción por botón) ]
Hasta 7 días adelante. Ves solo los días que este comercio entrega.
¿Qué día de la semana?
[ (una opción por botón) ]
¿Hasta cuándo?
[ (una opción por botón) ]
Cada semana se arma un pedido nuevo con los precios de ese día. Se paga cada vez, nunca por adelantado.
¿En qué franja?
[ (una opción por botón) ]
{{ epL }}
[ Programar ]
✓ {{ epR }}
El comercio ya lo tiene en su día.
Qué pasa ahora
El día antes, a las 18, te avisamos qué llega y cuánto es.
Hasta 2 horas antes de la franja la podés cambiar o saltar esa entrega.
Si cambia un precio, te lo mostramos antes y elegís.
[ Ver mis pedidos ] → ola5-mispedidos
[ Cambiar algo ]
Mañana te llega
Lunes 28, de 9 a 10 · Panadería de ejemplo
Pan casero 1 kg $ 2.800
Semitas, la docena $ 1.500
Total, con envío $ 5.100
Semitas subió de $ 1.400 a $ 1.500 desde la semana pasada.
[ Me sirve ]
[ Cambiar la franja ] → ola5-cambiarfranja
[ Saltar esta semana ]
{{ epAm }}
Quién lo ve
El comercio ve el día, la franja y qué llevar. Tu dirección le aparece a quien reparte solo mientras va en camino.
Lo frenás cuando quieras, desde Mis pedidos.
```

#### 261 · Cambiar la franja

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cambiarfranja) · `ola5-cambiarfranja`

**Para qué:** que quien compra cambie la franja de un pedido aceptado.

**Se entra desde:** Mi encargo («Cambiar la franja»).

**Cómo se comporta:**

- Muestra las franjas con lugar. Con más de 2 horas de margen, cambia sola; con menos, se le pide al comercio, que decide.
- Si ya pagó no paga de nuevo; el envío no cambia; el código aparece cuando el pedido sale.

**Aceptación:** si el comercio no contesta, sigue la franja original.

**Textos, en orden:**

```text
[ ‹ Mi encargo ] → ola5-encamino
{{ cfH }}
Pedido 112 · Panadería de ejemplo
Era hoy, de 19 a 20. La podés cambiar hasta 2 horas antes de que empiece.
¿Cuándo te sirve?
[ (opción con su detalle) ]
[ Cambiar ]
Si ya pagaste, no pagás de nuevo. El envío no cambia.
✓ {{ cfR }}
El comercio ya lo ve. El código te aparece cuando el pedido sale.
[ Ver mi encargo ] → ola5-encamino
Faltan menos de 2 horas
El pedido puede estar armándose. Pedíselo al comercio: decide él.
¿Cuándo te sirve?
[ (opción con su detalle) ]
[ Pedirle el cambio ]
✓ Se lo pedimos. Si no contesta, sigue la franja de hoy.
```

#### 262 · Listo para retirar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-retirar) · `ola5-retirar`

**Para qué:** avisar que el pedido está listo y retirarlo con un código.

**Se entra desde:** Mis pedidos.

**Cómo se comporta:**

- Estados: lo están preparando · listo (código de 4, dirección del local, horario y hasta cuándo lo guardan) · retirado (lleva a la constancia).
- «Que lo retire otra persona» arma el mensaje con el código.
- Del lado del comercio: escribe el código, ve el pedido y marca «Entregado». Código mal: «Ese código no es de ningún pedido de hoy».

**Aceptación:** no se pide documento ni nombre: alcanza el código. Si no se retira a tiempo, el comercio avisa antes de cancelar y devuelve lo pagado.

**Textos, en orden:**

```text
[ ‹ Mis pedidos ] → ola5-mispedidos
{{ rtH }}
Pedido 121 · Panadería de ejemplo
Lo están preparando
Te avisamos cuando esté listo. Hasta entonces no hace falta que vayas.
Estaría listo Hoy, a las 18
Ya podés pasar a buscarlo
Tu código para retirar
5306
Dónde Calle de ejemplo 123, Centro
Abierto Hoy hasta las 21
Te lo guardan Hasta mañana a las 12
Mostrá el código en el mostrador. No te van a pedir documento.
[ Que lo retire otra persona ]
Se abre WhatsApp con el mensaje: «Tu código para retirar el pedido de Panadería de ejemplo es 5306». Pasáselo solo a esa persona.
[ Cómo llegar ] → ola2-mapa
Si no lo retirás a tiempo, el comercio te avisa antes de cancelarlo. Si pagaste, te devuelve la plata.
✓ Lo retiraste hoy a las 18:42.
El código ya no sirve.
[ Ver la constancia ] → ola5-constancia
[ Algo salió mal ] → ola5-entregamal
En el mostrador
Para el comercio. Pedí el código, no el nombre ni el documento.
Código que te muestran
(campo: 4 números)
[ Comprobar ]
✓ Es el pedido 121.
1 × Pan casero 1 kg y 1 × Semitas, la docena. Ya está pago.
[ Entregado ]
```

#### 263 · Encuentro en un lugar público

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-encuentro) · `ola5-encuentro`

**Para qué:** entregar en un lugar público acordado, nunca en una casa.

**Se entra desde:** Cómo lo recibís («Otras formas»).

**Cómo se comporta:**

- Lugar de una lista de lugares públicos del lugar (plaza, terminal, centro vecinal, frente a la comisaría): no se escribe una dirección. Hora de las franjas del comercio.
- El comercio acepta o propone otro lugar de la lista.
- El día: palabra para reconocerse, código, «Estoy llegando» y «Ya estoy» sin ubicación, y el aviso del otro lado.
- «No llegó nadie» queda anotado con la hora y ofrece: otro horario, que lo lleven, cancelar y recuperar la plata.
- «No me siento seguro»: se va sin explicar, no cuenta en contra; si es una emergencia, 911.
- Quien reparte tiene su vista con el lugar, la hora y la palabra.

**Aceptación:** ninguno ve la ubicación del otro; el lugar se borra a los 15 días; el efectivo tiene el mismo tope que en el reparto.

**Textos, en orden:**

```text
[ ‹ Cómo lo recibís ] → ola5-recibir
{{ enH }}
Pedido 119 · Panadería de ejemplo
Se encuentran en un lugar público, con gente y luz. Nunca en una casa.
¿Dónde?
[ (opción con su detalle) ]
La lista es de lugares públicos de Centro. No se puede escribir una dirección.
¿Cuándo?
[ (una opción por botón) ]
[ Proponer el encuentro ]
Propusiste
Dónde {{ enD }}
Cuándo {{ enW }}
El comercio lo acepta o propone otro lugar de la lista.
[ Ver cuando lo acepte ]
Hoy, {{ enW }}
{{ enD }}
Para reconocerse La palabra «membrillo»
Tu código 4827
[ Estoy llegando ]
[ Ya estoy ]
{{ enM }}
{{ enO }}
Primero la palabra, después mirás el paquete y recién ahí das el código.
[ Revisar el paquete ] → ola5-revisarpaquete
[ No llegó nadie ]
[ No me siento seguro ]
No llegó nadie
Quedó anotado que estabas desde las 19:00. Quien llevaba el pedido ya tiene el aviso.
¿Qué hacemos?
[ (opción con su detalle) ]
[ Avisarle al comercio ]
✓ Avisado. El comercio tiene que contestarte hoy.
Andate tranquilo
No hace falta explicar nada. El encuentro queda suspendido y no te cuenta en contra.
Si es una emergencia, llamá al 911.
[ Proponer otro lugar ]
[ Contar qué pasó ] → ola5-entregamal
Para quien lleva el pedido
Dónde {{ enD }}
Cuándo {{ enW }}
Te dice La palabra «membrillo»
No ves dónde está quien compró. Solo si avisó que está llegando o que ya está.
[ Estoy llegando ]
[ Ya estoy ]
{{ enM }}
[ Entregar con el código ] → ola5-reparto
Para que salga bien
Solo lugares públicos de la lista, nunca una casa.
Ninguno ve la ubicación del otro.
El lugar se borra 15 días después de la entrega.
Si pagás al recibir, el efectivo tiene el mismo tope que en el reparto.
```

#### 264 · Revisar el paquete

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-revisarpaquete) · `ola5-revisarpaquete`

**Para qué:** mirar el paquete antes de dar el código.

**Se entra desde:** Mi encargo y el encuentro.

**Cómo se comporta:**

- Hay que marcar las tres: está cerrado · tiene el número de pedido · no está roto ni mojado. Si es comida, en caja o bolsa térmica cerrada.
- Bien: muestra el código. «No lo recibo»: Está abierto · No es mi pedido · Está roto o mojado; no se da el código y vuelve al local.

**Aceptación:** si no lo recibe, el comercio tiene 24 horas para proponer un arreglo y, si no hay y estaba pago, devuelve la plata. El código dice que llegó, no que está bien.

**Textos, en orden:**

```text
[ ‹ Mi encargo ] → ola5-encamino
{{ rvH }}
Pedido 114 · Panadería de ejemplo
Antes de dar el código, mirá el paquete. Es un minuto.
Fijate que
[ (una opción por botón) ]
Si es comida, viene en una caja o bolsa térmica cerrada.
[ Está bien: dar el código ]
[ No lo recibo ]
Decile el código
4827
El código dice que llegó, no que está bien. Si después falta algo, contalo igual.
[ Ver la constancia ] → ola5-constancia
[ Algo salió mal ] → ola5-entregamal
¿Qué pasa?
[ (una opción por botón) ]
No des el código. Quien reparte se lo lleva de vuelta al local.
[ Avisar y no recibirlo ]
[ Volver ]
✓ Avisado. No lo recibiste.
El comercio tiene 24 horas para proponerte cómo lo arregla. Si no hay arreglo y ya pagaste, te devuelve la plata.
[ Ver qué propone ] → ola5-entregamal
Quien reparte
Lleva cada paquete cerrado y con el número de pedido escrito afuera.
No lo abre ni lo cambia de paquete.
Si no lo recibís, no te puede insistir: se anota y vuelve al local.
```

#### 265 · Constancia de entrega

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-constancia) · `ola5-constancia`

**Para qué:** dejar por escrito cuándo y cómo se entregó.

**Se entra desde:** Mi encargo, Listo para retirar y Revisar el paquete.

**Cómo se comporta:**

- Cuándo, cómo (envío, retiro o lugar público), que el código coincidió, quién recibió, el paquete y el pago.
- «Guardarla en el teléfono» como PDF. «Algo salió mal» vale aunque se haya dado el código.

**Aceptación:** la ven solo quien compró y el comercio; quien reparte ve que la entrega quedó hecha, sin el nombre. No guarda dónde se entregó.

**Textos, en orden:**

```text
[ ‹ Mis pedidos ] → ola5-mispedidos
Constancia de entrega
Pedido 114 · Panadería de ejemplo
¿Cómo fue?
[ (una opción por botón) ]
✓ Entregado
Cuándo Hoy, 26 dic, a las 19:12
Cómo {{ csC }}
Código Coincidió
Recibió {{ csR }}
Paquete {{ csP }}
Pago $ 7.900, por transferencia, antes
La ven solo quien compró y el comercio. Quien reparte ve que la entrega quedó hecha, sin tu nombre.
No guarda dónde se entregó: la dirección y el lugar se borran a los 15 días, como siempre.
[ Guardarla en el teléfono ]
Se guarda como PDF, con estos mismos datos.
¿Algo no estuvo bien?
Vale aunque ya hayas dado el código.
[ Algo salió mal ] → ola5-entregamal
[ Repetir este pedido Con los precios de hoy ] → ola5-repetir
```

### Quien reparte: su día, su tarifa y la red del lugar (paquete 5.26)

#### 266 · Mis repartos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-misrepartos) · `ola5-misrepartos`

**Para qué:** que quien reparte vea a todos sus comercios y su día.

**Se entra desde:** Más («Mis repartos») y Entrar a repartir.

**Cómo se comporta:**

- Hoy · Mañana: la salida de cada comercio, «Hoy no reparto» o «Mañana no llego».
- Aviso si dos comercios pasaron salidas a la misma hora.
- Lo que hizo en la semana; enlaces a la red, la tarifa, lo cobrado y los horarios.

**Aceptación:** ningún comercio ve para qué otros reparte. La plataforma no lo contrata ni le paga.

**Textos, en orden:**

```text
[ ‹ Más ] → ola2-mas
Mis repartos
Los comercios para los que repartís.
¿Qué día?
[ (una opción por botón) ]
Los dos comercios te pasaron una salida mañana de 9 a 10. Avisale a uno que no llegás.
{{ x.t }}
{{ x.q }}
{{ x.s }}
[ Ver la salida ] → ola5-reparto
[ {{ x.nt }} ]
{{ x.r }}
Lo que hiciste
Esta semana 14 entregas
Volvieron al local 1
Lo ves solo vos. Cada comercio ve solo sus propias entregas.
[ Salidas para tomar De otros comercios del lugar ] → ola5-salidasred
[ La red del lugar Tu vehículo y tus subnodos ] → ola5-sumarmered
[ Dónde faltan quienes repartan Por subnodo y franja ] → ola5-ofertademanda
[ Una salida para vos Mañana de 9 a 10 · Verdulería de ejemplo ] → ola5-aceptarsalida
[ Mi tarifa Tu piso y lo que proponés ] → ola5-mitarifa
[ Lo que cobré Por comercio y por semana ] → ola5-locobrado
[ Cuándo puedo repartir Tus franjas, para todos tus comercios ] → ola5-horariosreparto
[ Sumar otro comercio Con el código que te pasa ] → ola5-entrarreparto
Todavía no repartís para ningún comercio
Un comercio te tiene que pasar un código que empieza con EQ.
[ Tengo un código ] → ola5-entrarreparto
El trato
El pago, el horario y el seguro los arreglás con cada comercio. La plataforma no te contrata ni te paga.
Ningún comercio ve para qué otros repartís.
```

#### 267 · Cuándo puedo repartir

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-horariosreparto) · `ola5-horariosreparto`

**Para qué:** decir en qué días y horarios puede repartir.

**Se entra desde:** Mis repartos y Entrar a repartir.

**Cómo se comporta:**

- Días (Lun a Sáb), horarios (9 a 12 · 13 a 17 · 18 a 21), días que no puede esta semana y para qué comercios. Pide al menos uno de cada.

**Aceptación:** rechazar una salida fuera de sus horarios no le cuenta en contra (como la Ley 27.802, art. 126, aunque no nos alcance). Cada comercio ve solo si puede en sus franjas.

**Textos, en orden:**

```text
[ ‹ Mis repartos ] → ola5-misrepartos
Cuándo puedo repartir
Cada comercio ve solo si podés en sus franjas.
¿Qué días?
[ (una opción por botón) ]
¿En qué horarios?
[ (una opción por botón) ]
Valen para todos los días que elegiste.
¿Esta semana hay un día que no podés?
[ (una opción por botón) ]
Solo para esta semana. La que viene vuelve a ser como siempre.
¿Para qué comercios?
[ (una opción por botón) ]
Si un comercio te pasa una salida fuera de estos horarios, la podés rechazar y no te cuenta en contra.
[ Guardar ]
{{ hrR }}
Quién lo ve
Cada comercio ve si podés en sus franjas. No ve tus otros comercios ni tus otros horarios.
Nunca mostramos dónde estás.
```

#### 268 · Mi tarifa

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mitarifa) · `ola5-mitarifa`

**Para qué:** calcular cuánto necesita cobrar para que le rinda.

**Se entra desde:** Mis repartos, Entrar a repartir y Lo que cobré.

**Cómo se comporta:**

- Vehículo (Bici · Moto · Auto), km por litro y precio, km por pedido, pedidos por hora con la espera, gastos fijos del mes y horas.
- Piso por pedido = (limpio por hora + fijo por hora) ÷ pedidos por hora + km × costo por km. Limpio = salario mínimo por hora + 25 % ($ 2.540 en dic-2026). Costo por km: bici 20; moto nafta ÷ km/l + 40; auto + 80.
- Lo que propone (hasta 3 km y cada km más) se compara con su piso, en verde o en ámbar.

**Aceptación:** las cuentas quedan en el teléfono; a los comercios les llega solo la tarifa. No es obligatoria ni la fija la plataforma.

**Textos, en orden:**

```text
[ ‹ Mis repartos ] → ola5-misrepartos
Mi tarifa
Cuánto necesitás cobrar para que te rinda.
Tus cuentas quedan en este teléfono. A los comercios les llega solo la tarifa que les proponés.
Cómo repartís
¿En qué?
[ (una opción por botón) ]
¿Cuántos km hacés con un litro?
(campo: Ej.: 35)
Precio del litro
(campo: Ej.: 2100)
Fijate el último que pagaste.
Km de un pedido, ida y vuelta
(campo: Ej.: 5)
¿Cuántos pedidos hacés en una hora, contando la espera?
[ (una opción por botón) ]
Lo fijo del mes
Monotributo, seguro y teléfono, todo junto
(campo: Ej.: 90000)
¿Cuántas horas repartís por mes?
(campo: Ej.: 160)
Tu piso: {{ tfP }} por pedido
Menos que esto, no te rinde.
Lo que te queda limpio {{ tfA }}
Lo fijo del mes {{ tfB }}
Los km {{ tfC }}
Lo limpio es el salario mínimo por hora más un 25 %, porque no tenés aguinaldo ni vacaciones pagas: $ 2.540 la hora en diciembre.
Lo que proponés
Hasta 3 km
(campo: Ej.: 3500)
Cada km más
(campo: Ej.: 400)
{{ tfW }}
Las propinas son todas tuyas, aparte de la tarifa.
[ Proponérsela a mis comercios ] → ola5-trato
Es una cuenta para ayudarte. No es una tarifa obligatoria ni la fija la plataforma.
```

#### 269 · El trato

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-trato) · `ola5-trato`

**Para qué:** acordar la tarifa entre un comercio y quien reparte, por escrito.

**Se entra desde:** Mi tarifa, Dónde entrego y Publicar una salida.

**Cómo se comporta:**

- El comercio ve la propuesta y si su envío alcanza; acepta o propone otra.
- Quien reparte ve la contrapropuesta y, solo en su teléfono, si queda debajo de su piso; acepta igual, vuelve a su tarifa o no acepta.
- Trato hecho: tarifa, propinas de quien reparte, fecha. Para cambiarlo uno propone y el otro acepta; las salidas ya pasadas mantienen la tarifa.

**Aceptación:** la plataforma no cobra comisión, no paga ni fija la tarifa.

**Textos, en orden:**

```text
[ ‹ Mis repartos ] → ola5-misrepartos
{{ trH }}
Panadería de ejemplo y Juana, que reparte
Juana te propone
Hasta 3 km $ 3.500
Cada km más $ 400
Propinas Todas de ella
Es una propuesta: la aceptás o proponés otra.
¿Te alcanza el envío?
Cobrás de envío en Centro $ 3.500
Le pagás a Juana $ 3.500
Si el envío no alcanza, lo cambiás en «Dónde entrego».
[ Dónde entrego ] → ola5-zonas
[ Aceptar ]
[ Proponer otra ]
Hasta 3 km
(campo: Ej.: 3200)
Cada km más
(campo: Ej.: 350)
[ Mandar la propuesta ]
Panadería de ejemplo te propone
Hasta 3 km {{ trTv }}
Cada km más {{ trEv }}
Está {{ trD }} debajo de tu piso. Lo ves solo vos: el comercio no sabe tu piso.
[ Aceptar igual ]
[ Volver a mi tarifa ] → ola5-mitarifa
[ No acepto ]
✓ Le avisamos. No repartís para este comercio hasta que se pongan de acuerdo.
✓ Quedó el trato.
Desde hoy, 26 dic. Lo ven los dos, por escrito.
El trato
Hasta 3 km {{ trTv }}
Cada km más {{ trEv }}
Propinas Todas de quien reparte
Cuándo se paga Lo arreglan entre ustedes
Para cambiarlo, uno propone y el otro acepta. Las salidas que ya se pasaron mantienen la tarifa.
[ Volver ] → ola5-misrepartos
Lo que la plataforma no hace
No cobra comisión ni se queda con nada.
No le paga a quien reparte ni lo contrata.
No fija la tarifa: es un acuerdo entre los dos.
```

#### 270 · Una salida para vos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-aceptarsalida) · `ola5-aceptarsalida`

**Para qué:** saber cuánto cobra y cuánta plata lleva antes de aceptar una salida.

**Se entra desde:** Mis repartos y Salidas para tomar.

**Cómo se comporta:**

- Franja, entregas, km aproximados (el recorrido lo elige quien reparte), cuánto cobra, efectivo a cobrar y vuelto.
- Aceptar lleva a la salida; «No puedo» avisa al comercio.

**Aceptación:** decir que no no se explica ni cuenta en contra.

**Textos, en orden:**

```text
[ ‹ Mis repartos ] → ola5-misrepartos
{{ asH }}
Panadería de ejemplo
Hoy, de 19 a 20
Entregas 3, en Centro y Trinidad
Recorrido Unos 9 km, lo elegís vos
Cobrás $ 11.300
3 entregas a $ 3.500, más 2 km a $ 400. Las propinas, aparte.
Plata que llevás
A cobrar en efectivo $ 7.900, de 2 entregas
Vuelto que te dan $ 2.100
Lo rendís al volver, con el comercio.
[ Aceptar ]
[ No puedo ]
Podés decir que no sin explicar. No te cuenta en contra.
✓ La aceptaste.
Las direcciones te aparecen cuando salís.
[ Ir a la salida ] → ola5-reparto
✓ Le avisamos al comercio.
Se la pasa a otra persona. No queda anotado en tu contra.
[ Volver a mis repartos ] → ola5-misrepartos
```

#### 271 · Lo que cobré

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-locobrado) · `ola5-locobrado`

**Para qué:** llevar la cuenta de lo cobrado por comercio y por semana.

**Se entra desde:** Mis repartos.

**Cómo se comporta:**

- Esta semana · La pasada: entregas, tarifa, propinas, efectivo rendido y si el comercio pagó o debe («Ya me pagó»).
- «Bajar mis datos» guarda una planilla.

**Aceptación:** lo ve solo quien reparte; cada comercio ve solo lo suyo. Las propinas son enteras de quien reparte.

**Textos, en orden:**

```text
[ ‹ Mis repartos ] → ola5-misrepartos
Lo que cobré
Por comercio y por semana.
[ (una opción por botón) ]
{{ x.t }}
Entregas {{ x.e }}
Por tarifa {{ x.p }}
Propinas, todas tuyas {{ x.g }}
Efectivo que rendiste {{ x.r }}
{{ x.q }}
[ Ya me pagó ]
Total de la semana {{ lcT }}
Lo ves solo vos. Cada comercio ve solo lo suyo. La plataforma no te paga ni se queda con nada.
[ Bajar mis datos ]
Se guarda en tu teléfono una planilla con todas tus entregas.
[ Mi tarifa Tu piso y lo que proponés ] → ola5-mitarifa
```

#### 272 · Sumarme a la red

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-sumarmered) · `ola5-sumarmered`

**Para qué:** que quien reparte pueda tomar salidas de otros comercios del lugar.

**Se entra desde:** Mis repartos y Oferta y demanda.

**Cómo se comporta:**

- Vehículo: Bici (5 kg) · Moto (20 kg) · Auto (100 kg) · Camioneta (600 kg) · Flete chico (1.500 kg).
- Hasta 4 subnodos del departamento. Mis comercios primero · Me da igual.
- Las salidas de la red llegan solo en sus horarios. «Salir de la red» no toca a sus comercios.

**Aceptación:** el comercio ve su vehículo y que cubre el subnodo; su nombre de pila recién cuando toma la salida; nunca dónde está.

**Textos, en orden:**

```text
[ ‹ Mis repartos ] → ola5-misrepartos
{{ smH }}
Capital · lo que pasa en tus subnodos
Además de tus comercios, podés tomar salidas de otros comercios del lugar que no tienen quien reparta. Las tomás solo si querés.
¿En qué repartís?
[ (una opción por botón) ]
{{ smC }}
¿Qué subnodos cubrís?
Capital. Elegí hasta 4.
[ (una opción por botón) ]
Tus comercios
[ (una opción por botón) ]
Si eligen lo mismo para la misma franja, ves primero la de tus comercios.
[ Cuándo puedo repartir Las salidas de la red te llegan solo en esos horarios ] → ola5-horariosreparto
[ Sumarme ]
Qué ve un comercio
Antes de que tomes la salida: tu vehículo y que cubrís ese subnodo.
Después: tu nombre de pila, para recibirte.
Nunca dónde estás ni para qué otros comercios repartís.
✓ {{ smR }}
Cuando un comercio publique una salida en tus subnodos y tus horarios, te llega un aviso.
[ Ver salidas para tomar ] → ola5-salidasred
[ Salir de la red ]
✓ Saliste. Seguís repartiendo para tus comercios.
El trato
Con cada comercio de la red arreglás la tarifa en «El trato». La plataforma no asigna, no paga ni cobra comisión.
```

#### 273 · Publicar una salida

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-publicarsalida) · `ola5-publicarsalida`

**Para qué:** que un comercio sin quien reparta le pase una salida a la red.

**Se entra desde:** Armar la salida («No tengo quien lo lleve»).

**Cómo se comporta:**

- Adónde va (subnodos), carga (hasta 5 · 20 · 100 kg · más) que sugiere el vehículo, franja y pago por entrega.
- Dice a cuántas personas de la red les llega. Si nadie la toma a las 18:30, se avisa para ofrecer otra franja a quien compró.
- Cuando alguien la toma, el comercio ve su nombre de pila y su vehículo.

**Aceptación:** la plataforma no asigna: la toma quien quiere.

**Textos, en orden:**

```text
[ ‹ Armar la salida ] → ola5-salida
{{ psH }}
Panadería de ejemplo · sale de Centro
Para cuando no tenés quien lo lleve. La salida les llega a quienes están en la red, cubren esos subnodos y pueden en esa franja.
¿Adónde va?
[ (una opción por botón) ]
Entregas 3
¿Cómo es la carga?
[ (una opción por botón) ]
Vehículo que alcanza: {{ psV }}
¿En qué franja?
[ (una opción por botón) ]
¿Cuánto pagás por entrega, hasta 3 km?
(campo: Ej.: 3500)
Lo que arreglaste en «El trato». Si es con alguien nuevo, esto es tu propuesta.
{{ psN }}
[ Publicar la salida ]
✓ Publicada.
{{ psN }}
Mientras nadie la tome
A las 18:30, si nadie la tomó, te avisamos para que ofrezcas otra franja a quien compró.
[ Ver cuando alguien la tome ]
[ Sacarla ]
✓ Juana la tomó.
Reparte en moto. Desde ahora ve el barrio y qué cobrar; las direcciones, cuando sale.
[ Ver el trato ] → ola5-trato
[ Volver a la salida ] → ola5-salida
```

#### 274 · Salidas para tomar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-salidasred) · `ola5-salidasred`

**Para qué:** ver las salidas de la red en sus subnodos y horarios.

**Se entra desde:** Mis repartos.

**Cómo se comporta:**

- Filtro: Las que puedo con mi vehículo · Todas. Cada salida: de dónde sale y adónde va, cuándo, carga, cuánto cobra y km.
- «Ver y decidir» lleva a «Una salida para vos». Vacía: cambiar los subnodos.

**Aceptación:** se ordenan por hora, no por quién paga más; nadie paga para aparecer primero.

**Textos, en orden:**

```text
[ ‹ Mis repartos ] → ola5-misrepartos
Salidas para tomar
De la red, en tus subnodos y tus horarios.
[ (una opción por botón) ]
{{ x.t }}
{{ x.q }}
Cuándo {{ x.w }}
Carga {{ x.c }}
Cobrás {{ x.p }}
Recorrido {{ x.k }}
[ Ver y decidir ] → ola5-aceptarsalida
Se ordenan por hora, no por quién paga más. Ningún comercio paga para aparecer primero.
No hay salidas para tomar
Cuando un comercio publique una en tus subnodos y tus horarios, te avisamos.
[ Cambiar mis subnodos ] → ola5-sumarmered
[ Dónde faltan quienes repartan Por subnodo y franja ] → ola5-ofertademanda
```

#### 275 · Oferta y demanda del reparto

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-ofertademanda) · `ola5-ofertademanda`

**Para qué:** ver dónde faltan quienes repartan, por subnodo y franja.

**Se entra desde:** Mis repartos, Salidas para tomar y Mi comercio («Reparto en el lugar»).

**Cómo se comporta:**

- Por franja: entregas sin quien las lleve y personas de la red que pueden, con «Faltan» o «Alcanza».

**Aceptación:** cuentas sumadas cada 15 minutos; con menos de 3 personas dice «Pocas»; no se ve quién ni dónde.

**Textos, en orden:**

```text
[ ‹ Mis repartos ] → ola5-misrepartos
Dónde faltan quienes repartan
Capital · hoy
Franja
[ (una opción por botón) ]
{{ x.t }}
{{ x.e }}
Entregas sin quien las lleve {{ x.d }}
Personas de la red que pueden {{ x.o }}
Cómo se lee
Son cuentas sumadas, que se actualizan cada 15 minutos.
Si en un subnodo pueden menos de 3 personas, dice «Pocas», para que no se sepa quién.
No se ve quién reparte ni dónde está nadie.
[ Sumarme a la red Elegí tus subnodos ] → ola5-sumarmered
[ Cuándo puedo repartir Tus franjas ] → ola5-horariosreparto
```

## 5. Cambios en pantallas que ya estaban

Cada cambio entra con el paquete de su pantalla; ninguno espera a los nuevos.

- `ola3-milugar`: Tarjeta «Qué cambió».
- `ola4-hub`: Tarjeta «Tengo una idea».
- `ola2-mas`: Lo que me importa, Avisos de lo que sigo, Comercios que sigo, Cómo me gusta comprar y Mis repartos.
- `ola5-misofertas`: Publicar rápido y Copiar una oferta.
- `ola5-micomercio`: Qué piden los vecinos y Reparto en el lugar; Mi vidriera dice «Lo que se ve, la frase, las secciones y la portada».
- `ola5-mividriera`: Secciones y portada.
- `ola5-mispedidos`: Repetir un pedido, Listo para retirar y Entrega programada.
- `ola5-comercio`: «Seguir este comercio» (el comercio ve cuántos, desde 5).
- `ola5-mercado`: «Usando tus preferencias · Cambiar» y «Tu mirada» de la dimensión 5: «¿Conseguís cerca lo que necesitás?» (D-DE-6, desde 5).
- `ola5-lista`: Carrito: aviso si cambió un precio desde que se agregó; envío del comercio; «Nota para el comercio» (sin teléfonos ni direcciones); «Para después», que no encarga ni reserva y avisa si cambia el precio o se agota.
- `ola5-recibir`: «¿Quién lo recibe?»: Yo · Otra persona (solo nombre de pila). Si recibe otra persona se paga antes, por transferencia o QR, nunca en efectivo; quien reparte ve solo «Recibe: Marta». Suma «Otras formas»: programada y lugar público.
- `ola5-encamino`: Quién lo recibe, «Pasarle el código a Marta» (mensaje que vence al entregar), aviso con la hora de entrega, y enlaces a Revisar el paquete, Cambiar la franja y Constancia.
- `ola5-entregas`: Franjas de 1, 2 o 3 horas; el lugar público se elige de una lista; los programados ocupan lugar en su franja.
- `ola5-salida`: Paquete cerrado con el número de pedido afuera, la comida en caja o bolsa térmica; quien reparte ve cuánto cobra antes de aceptar; «No tengo quien lo lleve: publicarla en la red».
- `ola5-zonas`: Que el envío alcance para pagarle a quien reparte, con enlace a El trato.
- `ola5-entrarreparto`: Enlaces a Mis repartos, Cuándo puedo repartir y Mi tarifa.

## 6. Comprobación

Las 27 pantallas nuevas y los 16 cambios pasaron el control de contraste (texto al menos 6,7 a 1) y el de tamaño de botones (44 por 48 px o más) en todos sus estados, y ninguna se pisa en el lienzo (384 pantallas).
