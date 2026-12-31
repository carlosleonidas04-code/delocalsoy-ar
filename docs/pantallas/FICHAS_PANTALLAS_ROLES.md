# Fichas de las herramientas por rol

Estado: pantallas aprobadas por la DH el 23-dic-2026, y las del equipo y de referentes el 24-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construyen junto con lo que usan, entre las olas 2 y 6.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 15 pantallas. Parten de `ESPECIFICACION_PANTALLAS_FALTANTES.md` (F4) y de `../artefactos/ARTEFACTOS_ROLES_VISTA_GENERAL_v0.1.md`. La bandeja de pendientes, las cargas y las funciones están en `FICHAS_PANTALLAS_CUENTA_Y_GESTION.md`; organizar una compra y publicar un pedido, en `FICHAS_PANTALLAS_MERCADO.md`; publicar una práctica, en `FICHAS_PANTALLAS_TRABAJO_Y_ESTUDIO.md`. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- El rol sale de la cuenta. El servidor lo comprueba en cada pedido, no solo la pantalla.
- La auditoría mira y no cambia nada.
- «Comprobar un registro» y «Cómo viene cada lugar» usan solo datos públicos. La primera la puede usar cualquiera, sin cuenta.
- Un referente dice si conoce algo o a alguien. No da permisos, no confirma lo que le toca de cerca y solo decide sobre el fondo de horas.
- La segunda revisión la hace una persona distinta de la que tomó la primera decisión. Lo comprueba el servidor.
- **Quien decide sobre un comercio o una cuenta declara que no tiene relación** con las partes.
- **Frenar pedidos, avisar un incidente y sacar un segundo paso** piden el código de la aplicación (D-MA-26).
- Lo que lee una persona sobre su caso va sin nombres ni números de nadie.
- Lo que se publica desde acá no se edita ni se borra. Una corrección es una publicación nueva.
- Ninguna pantalla muestra quién hizo un cambio.
- P13 es la pantalla «Revisar una propuesta», de `FICHAS_PANTALLAS_PARADAS.md`.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Herramientas por rol

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-inicio)

**Para qué:** llegar a las herramientas del propio rol y a ninguna otra.

**Cómo se comporta:**

- El rol sale de la cuenta. No se elige en pantalla.
- Moderación, administración, auditoría y referente ven cada una lo suyo. Administración ve también lo de moderación.
- Moderación tiene «Comprobar titulares» y «Ofertas frenadas». Administración tiene «Frenar los pedidos de un lugar», «Incidentes con datos» y «Recuperar una cuenta».
- Administración tiene también «Proponer y ratificar referentes».

**Aceptación:**

- Sin rol, las herramientas no aparecen y el servidor las rechaza aunque se conozca la dirección.
- La auditoría no tiene ningún botón que cambie datos.

**Textos, en orden:**

```text
[ Más ] → Más
Herramientas por rol
Tu rol: | Moderación
Decidís qué se publica, siempre con un motivo.
Moderar
[ Decidir pendientes · Reportes, ofertas, altas y reclamos ] → Gestión, pendientes
[ Avisos y segundas revisiones · Lo que la gente dice que está mal ] → Avisos y segundas revisiones
[ Comprobar titulares · Quién vende, y la cuenta para cobrar ] → Comprobar titulares
[ Fotos nuevas · Las que se subieron a las ofertas esta semana ] → Fotos nuevas
[ Ofertas frenadas · Las que no salieron solas ] → Ofertas frenadas
[ Comprobar alojamientos · Papeles, titular y lugar ] → Comprobar alojamientos
[ Cuidar el patrimonio · Protección y qué se muestra ] → Cuidar el patrimonio
[ Revisar propuestas · Antes de que se publiquen ] → P13
[ Cómo viene cada lugar · Cifras con de cuántos se miraron ] → Cómo viene cada lugar
Lo que se hace con un rol queda registrado con fecha y motivo. No se publica quién lo hizo.

(con el rol de administración)
Tu rol: | Administración
Cargás datos, avisos y pedidos, además de moderar.
Administrar
[ Proponer y ratificar referentes · Quienes conocen cada lugar ] → Proponer y ratificar referentes
[ Frenar los pedidos de un lugar · Por una falla o una emergencia ] → Frenar los pedidos de un lugar
[ Incidentes con datos · Avisar en 72 horas ] → Incidentes con datos
[ Recuperar una cuenta · Perdió el teléfono y los códigos ] → Recuperar una cuenta
[ Acreditar una práctica · A quien trabaja en su barrio ] → Acreditar una práctica
[ Publicar una práctica · Proyectos de estudiantes ] → Publicar una práctica
[ Cargas de datos · Paso a paso hasta publicarlas ] → Cargas de datos
[ Funciones por lugar · Qué se prende en cada departamento ] → Funciones por lugar
[ Pedidos a organismos · Registrar lo presentado y la respuesta ] → Registrar pedidos a organismos
[ Publicar un aviso · Siempre con su fuente ] → Publicar un aviso

(con el rol de auditoría)
[ Más ] → Más
Herramientas por rol
Tu rol: | Auditoría
Mirás y comprobás. No podés cambiar nada.
Auditar
[ Comprobar un registro · Con su código o su huella ] → Comprobar un registro
[ Datos abiertos · Fuentes, licencias y controles ] → Datos abiertos
[ Libro de sellos · Todo lo que pasó, con fecha ] → Libro de sellos
[ Cómo viene cada lugar · Cifras con de cuántos se miraron ] → Cómo viene cada lugar
Lo que se hace con un rol queda registrado con fecha y motivo. No se publica quién lo hizo.

(con el rol de referente)
[ Más ] → Más
Herramientas por rol
Tu rol: | Referente
Conocés el lugar y decís si algo es así. No das permisos.
Referente
[ Lo que me toca confirmar · 4 pedidos ] → Lo que confirma un referente
[ Fondo de horas · Las reglas y lo que queda ] → Fondo de horas
[ Quiénes somos · Referentes y mediación ] → Quién lo cuida
Lo que se hace con un rol queda registrado con fecha y motivo. No se publica quién lo hizo.

(sin rol)
[ Más ] → Más
Herramientas por rol
Tu cuenta no tiene un rol.
Podés reportar, proponer y comprar igual. Los roles los da la dirección de la plataforma, con una decisión escrita.
[ Quién cuida este lugar ] → Quién lo cuida
[ Volver a Más ] → Más
Lo que se hace con un rol queda registrado con fecha y motivo. No se publica quién lo hizo.
```

### Comprobar titulares

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-titulares)

**Para qué:** comprobar que quien vende es quien dice ser, antes de que reciba pedidos.

**Cómo se comporta:**

- Es de moderación. Junta cuatro casos: primera vez, dos personas que reclaman lo mismo, cambio de titular y cuenta para cobrar.
- Los datos de la persona están tapados. Al abrirlos queda anotado quién los miró y cuándo.
- El número de expediente se le pide al municipio y se escribe. El servidor lo compara con la huella guardada y contesta si es el mismo.
- El teléfono para llamar sale del cartel o del local, nunca de quien reclama.
- Con dos reclamos, a ninguna de las dos personas se le dice quién es la otra.
- La cuenta para cobrar se compara con el nombre y el CUIT del titular, sin mandar plata.

**Aceptación:**

- No se confirma a un titular hasta que coinciden las tres comprobaciones: CUIT, comercio y persona.
- El número que se escribe para comparar no se guarda ni queda en los registros del servidor.
- Hay que marcar que no se tiene relación con las partes. Quien tiene relación no decide.
- Pedir una corrección o decidir entre dos personas exige un motivo de 10 letras, que lee quien reclamó.
- Mientras hay un cambio de titular o dos reclamos sin resolver, el comercio no recibe pedidos.
- La cuenta para cobrar no aparece en ningún pedido hasta que coincide. Mientras tanto se cobra en efectivo.
- Quien no esté de acuerdo puede pedir que lo mire otra persona.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Comprobar titulares
Que quien vende sea quien dice ser.
[ Primera vez · Verdulería de ejemplo · Reclamó el 9 dic · Centro ]
[ Dos personas lo reclaman · Kiosco de ejemplo · El 10 y el 12 dic · Trinidad ]
[ Cambia de titular · Panadería de ejemplo · Pidió el cambio el 13 dic · Centro ]
[ Cuenta para cobrar · Taller de bicicletas de ejemplo · La cargó el 14 dic · Centro ]
Del más viejo al más nuevo. Mientras esperan, la ficha se ve, pero no venden.

(si falta algo o hay un error, uno por vez)
Escribí el número que te dio el municipio.
Elegí quién es titular.
Falta comparar la cuenta.
Faltan comprobaciones.
Primero mirá los datos que mandó.
El motivo necesita al menos 10 letras.
Marcá que no tenés relación.

(al abrir uno que se comprueba por primera vez)
[ Herramientas por rol ] → Herramientas por rol
Verdulería de ejemplo
Primera vez · Reclamó el 9 dic · Centro
Lo que mandó
Son datos de una persona. Al abrirlos queda anotado que los miraste.
[ Ver los datos ]
El CUIT es suyo
Buscalo en la constancia de ARCA. Tiene que estar activo y a ese nombre.
[ Coincide ]
[ No coincide ]
[ Todavía no lo vi ]
El comercio es suyo
Pedile al municipio el número de expediente de la habilitación y comparalo.
[ Coincide ]
[ No coincide ]
[ Todavía no lo vi ]
Número que te dio el municipio
(campo)
Lo comparamos con la huella guardada. El número no se guarda.
[ Comparar ]
Es quien dice ser
Llamá al teléfono del cartel, o pasá por el local, y preguntá por el titular. No uses un teléfono que te haya pasado quien reclama.
[ Coincide ]
[ No coincide ]
[ Todavía no lo vi ]
[ ] No tengo relación con ninguna de las partes ni con un comercio que compita.
[ Confirmar al titular ]
[ Volver a la lista ]
Queda registrado con fecha. No se publica quién lo hizo.

(al tocar «Ver los datos»)
Nombre o razón social | [nombre completo]
CUIT | [CUIT]
Domicilio | [domicilio]
Correo de atención | [correo]
El domicilio y el correo los declara el comercio. Fijate solo que estén completos.

(si algo no coincide)
¿Qué tiene que corregir?
Lo lee quien reclamó. Sin nombres ni números.
(campo)
[ Pedir que lo corrija ]

(al abrir uno que reclaman dos personas)
[ Herramientas por rol ] → Herramientas por rol
Kiosco de ejemplo
Dos personas lo reclaman · El 10 y el 12 dic · Trinidad
Quien reclamó el 10 dic
CUIT y nombre | coinciden
Expediente | es de este comercio
Mandó todo.
Quien reclamó el 12 dic
CUIT y nombre | coinciden
Expediente | no lo mandó
Dice que trabaja ahí.
¿Quién es titular?
[ Quien reclamó el 10 dic · ✓ ]
[ Quien reclamó el 12 dic · ✓ ]
[ Todavía no se sabe · Les pedimos más papeles a las dos · ✓ ]
Motivo
Lo leen las dos personas. Mínimo 10 letras.
(campo)
[ Decidir ]
[ Volver a la lista ]
A ninguna le decimos quién es la otra. Quien no esté de acuerdo puede pedir que lo mire otra persona.

(al abrir un cambio de titular; las comprobaciones son las mismas)
Panadería de ejemplo
Cambia de titular · Pidió el cambio el 13 dic · Centro
Ya vendía con otro titular. Se comprueba todo de nuevo y no recibe pedidos hasta que termines.

(al abrir una cuenta para cobrar)
[ Herramientas por rol ] → Herramientas por rol
Taller de bicicletas de ejemplo
Cuenta para cobrar · La cargó el 14 dic · Centro
Lo que hay que comparar
Titular comprobado | [nombre completo]
Su CUIT | [CUIT]
Cuenta cargada | [alias]
Poné el alias en tu banco o billetera, como para transferir. Vas a ver a nombre de quién está. No mandes plata.
La cuenta es del titular
Tienen que coincidir el nombre y el CUIT.
[ Coincide ]
[ No coincide ]
[ Todavía no lo vi ]
[ Mostrarla en sus pedidos ]
[ Volver a la lista ]

(si la cuenta no coincide)
[ Avisar que no coincide ]

(si el número es el mismo)
✓ Es el mismo número.

(si no es el mismo)
No es el mismo número.

(al pedir que lo corrija)
[ Herramientas por rol ] → Herramientas por rol
Listo
Verdulería de ejemplo
✓ Le pedimos que lo corrija.
Lee tu motivo en Mi comercio y puede mandarlo de nuevo.
[ Ver lo que sigue ]
[ Volver a las herramientas ] → Herramientas por rol

(al decidir quién es)
Kiosco de ejemplo
✓ Quedó un titular.
La otra persona lee el motivo y puede pedir otra revisión.

(al decidir que todavía no se sabe)
Kiosco de ejemplo
✓ Les pedimos más papeles.
El comercio no recibe pedidos hasta que se sepa.

(al mostrar la cuenta)
Taller de bicicletas de ejemplo
✓ Cuenta comprobada.
Se ve en los pedidos que acepte.

(al avisar que no coincide)
Taller de bicicletas de ejemplo
✓ La cuenta no se muestra.
Le avisamos que tiene que ser del titular. Mientras tanto cobra en efectivo.

(al confirmar al titular)
✓ Titular comprobado.
```

### Fotos nuevas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-fotos)

**Para qué:** que quien modera mire las fotos que se suben a las ofertas.

**Cómo se comporta:**

- Es de moderación (5.9 §4 y §8, firmado por la DH el 25-dic, #1166). Las fotos se ven en el momento: mirarlas no frena ninguna publicación.
- Muestra las de los últimos 7 días, de la más nueva a la más vieja. Las que alguien avisó (5.13) dicen «Alguien avisó».
- Cada foto muestra qué se ve según el comercio, la oferta, el comercio y cuándo se subió.
- Se decide «Está bien» o «Sacarla». Sacarla lleva un motivo cerrado y uno escrito, y usa la decisión del 5.13.

**Aceptación:**

- La lista sale de `GET /api/gestion/fotos-nuevas`, solo para moderación.
- Sacar una foto pide motivo de al menos 10 letras, sin nombres ni números. Lo lee el comercio, que puede pedir otra revisión.
- La oferta sigue publicada con el dibujo del rubro.
- La pantalla no promete que el programa vea caras, patentes, teléfonos ni alias.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Fotos nuevas
Mirar las fotos que se suben a las ofertas.
Las fotos se ven en el momento: mirarlas no frena ninguna publicación. Estas son las de los últimos 7 días, de la más nueva a la más vieja.
[ Nueva · Pan casero · Panadería de ejemplo · Centro · hoy, 9:40 ]
[ Alguien avisó · Plantines de aromáticas · Huerta comunitaria de ejemplo · Desamparados · hoy, 8:15 ]
[ Nueva · Ruedos y cierres · Taller de costura de ejemplo · Desamparados · ayer, 18:02 ]
[ Nueva · Cajón de tomate · Verdulería de ejemplo · Centro · hace 3 días ]
Lo que el programa no ve
No reconoce caras, patentes, teléfonos ni alias escritos en una foto.
Para eso está esta lista, y los avisos de quien mira.

(al tocar una foto)
(foto)
Qué se ve, según el comercio | Un pan redondo sobre una tabla de madera
Oferta | Pan casero
Comercio | Panadería de ejemplo · Centro
Se subió | hoy, 9:40
Alguien avisó: «Se ve un número de teléfono en el cartel». (solo si alguien avisó)
Ya salió sin ubicación ni datos de la cámara.
¿Qué hacemos?
[ Está bien · Sigue a la vista ]
[ Sacarla · Deja de verse y le avisamos al comercio ]
¿Por qué la sacás? (al elegir «Sacarla»)
[ Se ve una cara o una patente ]
[ Se ve un teléfono, un alias o una dirección ]
[ No es lo que se ofrece ]
[ Otra cosa ]
Contalo
(campo)
Lo lee el comercio. Sin nombres ni números. Mínimo 10 letras.
[ Listo ]
[ Volver a la lista ]
Queda registrado con fecha. No se publica quién lo hizo.

(al decidir)
Sacaste la foto. / Queda a la vista.
Ya no se ve. El comercio lee el motivo y puede pedir que la mire otra persona. La oferta sigue, con el dibujo del rubro. / Sale de esta lista.
[ Ver lo que sigue ]
[ Volver a las herramientas ] → Herramientas por rol

(si falta algo, uno por vez)
Elegí qué hacemos.
Elegí por qué la sacás.
Contalo en al menos 10 letras.
```

### Ofertas frenadas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-ofertas)

**Para qué:** revisar las ofertas que el control automático no dejó salir.

**Cómo se comporta:**

- Es de moderación. Una oferta llega acá por un precio fuera de lo común, por una palabra de la lista de lo que no se vende (D-MA-31) o porque la cargó alguien que no es titular.
- Cada una dice por qué se frenó y cómo se vería.
- Se decide entre publicarla, pedir que la cambie o no publicarla.
- En «Ya publicadas» se puede pausar, sacar o dejar una que alguien avisó.

**Aceptación:**

- Un precio bajo o alto no alcanza para no publicarla: la pantalla lo dice.
- Una oferta frenada solo por un teléfono en el texto no pasa por acá. El comercio lo saca y sale.
- Todo lo que no sea publicarla exige un motivo de 10 letras, que lee el comercio.
- Una oferta corregida pasa otra vez por el control automático.
- Publicar una que no cargó el titular no la habilita a recibir pedidos.
- Pausar o sacar una oferta no cancela los pedidos ya aceptados.
- Hay que marcar que no se tiene relación con el comercio ni con uno que compita.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Ofertas frenadas
Las que el control automático no dejó salir solas.
[ Frenadas ]
[ Ya publicadas ]
[ Precio fuera de lo común · Pan sin sal · Panadería de ejemplo · desde ayer ]
[ Nombra algo que no se vende · Soporte para garrafa · Ferretería de ejemplo · desde hoy ]
[ La cargó otra persona · Arreglo de sillas · Carpintería de ejemplo · desde el 12 dic ]
Las demás salen solas. Si a una la frenó un teléfono en el texto, el comercio lo saca y sale, sin pasar por acá.

(si falta algo o hay un error, uno por vez)
Elegí qué hacemos.
Marcá que no tenés relación.
El motivo necesita al menos 10 letras.

(al tocar «Ya publicadas»)
[ Herramientas por rol ] → Herramientas por rol
Ofertas frenadas
Pausar o sacar una que ya se ve.
[ Frenadas ]
[ Ya publicadas ]
Budín de naranja
Panadería de ejemplo · publicada el 2 dic
Un vecino avisó que no es lo que recibió.
¿Qué hacemos?
( ) Pausarla mientras averiguo
( ) Sacarla
( ) Dejarla como está
Motivo
Lo leen el comercio y cualquiera que mire el historial. Mínimo 10 letras.
(campo)
[ Guardar ]
Los pedidos ya aceptados siguen. Sacar una oferta no cancela ninguno.
[ Ver todos los avisos ] → Avisos y segundas revisiones

(al abrir una frenada por el precio)
[ Herramientas por rol ] → Herramientas por rol
Pan sin sal
Panadería de ejemplo · desde ayer
Por qué se frenó
El precio es muy distinto al de cosas parecidas.
Pide $ 3.000 el kilo. Parecidos: de $ 4.200 a $ 6.500.
Cómo se vería
Precio | $ 3.000 el kilo
Hoy | disponible
Pan casero sin sal agregada.
¿Qué hacemos?
( ) Publicarla
( ) Pedir que la cambie
( ) No se publica
[ ] No tengo relación con ninguna de las partes ni con un comercio que compita.
[ Decidir ]
[ Volver a la lista ]
Barato o caro no es motivo para frenarla. Mirá solo si parece un error.

(al elegir pedir que la cambie, o que no se publica)
Motivo
Lo lee el comercio. Decile qué puede cambiar. Mínimo 10 letras.
(campo)

(al abrir una frenada por una palabra)
Soporte para garrafa
Ferretería de ejemplo · desde hoy
Por qué se frenó
Dice «garrafa», que está en la lista de lo que no se vende.
La lista frena por palabras y a veces se equivoca.
Cómo se vería
Precio | $ 12.000
Hoy | hay 4
Base de hierro con ruedas. No incluye la garrafa.
¿Qué hacemos?
No se venden armas, pirotecnia, garrafas, combustibles, agroquímicos, medicamentos, animales, tabaco, alcohol, réplicas ni comida casera sin habilitación.

(al abrir una que cargó otra persona)
Arreglo de sillas
Carpintería de ejemplo · desde el 12 dic
Por qué se frenó
Quien la cargó no es titular comprobado.
Por eso siempre la mira una persona antes de que se vea.
Cómo se vería
Precio | a consultar
Forma | por encargo
Encolado y tapizado.
¿Qué hacemos?
Aunque la publiques, no recibe pedidos hasta que haya un titular comprobado.

(al publicarla)
[ Herramientas por rol ] → Herramientas por rol
Listo
Pan sin sal
✓ Ya se ve.
Le avisamos al comercio.
[ Ver la que sigue ]
[ Volver a las herramientas ] → Herramientas por rol

(al pedir que la cambie)
Pan sin sal
✓ Le pedimos que la cambie.
Cuando la corrija, pasa otra vez por el control.

(al no publicarla)
Soporte para garrafa
✓ No se publica.
El comercio lee el motivo y puede pedir que lo mire otra persona.

(al pausar una publicada)
✓ En pausa. No recibe pedidos nuevos.
[ Volver a mostrarla ]

(al sacarla)
✓ Ya no se ve. El motivo quedó en el historial.

(al dejarla)
✓ Sigue a la vista.
```

### Avisos y segundas revisiones

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-denuncias)

**Para qué:** resolver los avisos sobre algo publicado y las segundas revisiones.

**Cómo se comporta:**

- Lo que muestra datos de alguien está oculto mientras se mira. Lo demás sigue a la vista.
- Primero lo que puede hacer daño. Después, del más viejo al más nuevo.
- Se puede sacar, pedir que lo corrija o dejarlo como está. Siempre con motivo.
- Una segunda revisión muestra la primera decisión, su motivo y por qué la piden.
- También llegan los avisos sobre una pregunta o una respuesta a un comercio (5.20). Mientras se mira, se ocultan las dos. No dice quién preguntó.

**Aceptación:**

- El servidor no deja que la segunda revisión la haga quien tomó la primera decisión. No alcanza con la casilla.
- Quien modera no ve quién avisó.
- Juntar avisos no saca nada solo.
- El motivo no se envía si repite un dato de la persona.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Avisos y segundas revisiones
Lo que la gente dice que está mal, y lo que pide mirar de nuevo.
[ Avisos ]
[ Segundas revisiones ]
[ Está oculto mientras lo mirás · Muestra datos de alguien · Reporte R-1042 · Vereda · Trinidad · Entró hoy · 1 aviso ]
[ Sigue a la vista · Vende algo que no se puede · Oferta «Remedios sueltos» · Centro · Entró ayer · 2 avisos ]
[ Sigue a la vista · No es cierto · Feria del domingo · Desamparados · Entró el 13 dic · 1 aviso ]
[ Está oculta mientras la mirás. La respuesta también · Una pregunta o respuesta con datos · Pregunta a Panadería de ejemplo · Centro · Entró hoy · 1 aviso ]
Primero lo que puede hacer daño. Lo demás, del más viejo al más nuevo.

(si falta algo o hay un error, uno por vez)
Elegí qué hacemos.
El motivo necesita al menos 10 letras.
La segunda revisión la hace otra persona. Marcalo si es así.

(al tocar «Segundas revisiones»)
[ Hasta el 29 dic · Piden mirarlo de nuevo · Reporte R-1038 · Basura · Lo pidieron el 20 dic ]

(al abrir una segunda revisión)
[ Herramientas por rol ] → Herramientas por rol
Mirarlo de nuevo
Reporte R-1038 · Basura
La primera decisión
Qué se decidió | No corresponde
Cuándo | 18 dic
Motivo: es un terreno privado y no se ve desde la calle.
Por qué lo piden
«La basura está en la vereda, no adentro del terreno.»
Se contesta hasta el 29 dic.
¿Qué hacemos?
( ) Cambiar la decisión
( ) Dejarla igual
Motivo
Mínimo 10 letras.
(campo)
[ ] Yo no tomé la primera decisión.
[ Decidir ]
[ Volver ]

(al abrir un aviso que muestra datos de alguien)
[ Herramientas por rol ] → Herramientas por rol
Muestra datos de alguien
Reporte R-1042 · Vereda · Trinidad
Lo que se publicó
«La vereda rota es la de [nombre], el del [número].»
Está oculto mientras lo mirás.
¿Qué hacemos?
( ) Sacarlo
( ) Pedir que lo corrija
( ) Dejarlo como está
Motivo
Mínimo 10 letras. Lo leen quien lo publicó y quien avisó. No repitas el dato de la persona.
(campo)
[ Decidir ]
[ Volver ]

(al abrir uno que sigue a la vista; las opciones son las mismas)
[ Herramientas por rol ] → Herramientas por rol
Vende algo que no se puede
Oferta «Remedios sueltos» · Centro
Lo que se publicó
«Tengo antibióticos y analgésicos por unidad.»
Sigue a la vista.
¿Qué hacemos?
Motivo
Mínimo 10 letras. Lo leen quien lo publicó y quien avisó. No repitas el dato de la persona.
(campo)
[ Decidir ]
[ Volver ]

(al decidir sacarlo)
[ Herramientas por rol ] → Herramientas por rol
✓ Se sacó.
Queda registrado con fecha y motivo. No se publica quién lo decidió.
[ Ver lo que sigue ]
[ Volver a las herramientas ] → Herramientas por rol

(al cambiar la primera decisión)
✓ Cambió la decisión. El reporte se publica.
Queda registrado con fecha y motivo. No se publica quién lo decidió.
[ Ver lo que sigue ]
[ Volver a las herramientas ] → Herramientas por rol
```

### Lo que confirma un referente

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-referente)

**Para qué:** decir si uno conoce algo o a alguien, y contestar lo que le toca.

**Cómo se comporta:**

- Junta lo que esperan una organización, quien vota, una convocatoria y el fondo de horas.
- «No puedo confirmarlo» lleva un motivo elegido de una lista. «Me toca de cerca» lo pasa a otro referente.
- Solo en el fondo decide: da las horas o dice que esta vez no.
- Lo confirmado se puede corregir.

**Aceptación:**

- Ve el alias de la persona, nunca su nombre ni qué votó.
- Lo ven solo los referentes de ese lugar.
- Decir que no conoce a alguien no le resta nada ni se le muestra a otros.
- Lo confirmado queda en el registro con la fecha.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Lo que confirmo
Referente de hábitat · Centro
[ Por contestar ]
[ Contestados ]
Falta contestar
¿Conocés a esta organización?
Club de ejemplo · Centro
La cargaron el 14 dic. Dice que organiza fútbol infantil.
[ Sí, lo confirmo ]
[ No puedo confirmarlo ]
Falta contestar
¿Esta persona vive o participa acá?
rio_ejemplo · Centro
Quiere votar las reglas del fondo. Dice que la conocés.
[ Sí, lo confirmo ]
[ No puedo confirmarlo ]
Falta contestar
¿Participaron en la plantada?
Unión vecinal de ejemplo · 9 personas
Sábado 19 dic, de 8 a 11, en la plaza.
[ Sí, lo confirmo ]
[ No puedo confirmarlo ]
Lo decidís vos
Piden horas al fondo
lila_ejemplo · Centro
4 horas para un arreglo en la casa. Quedan 15.
En el fondo decide una persona referente, con las reglas a la vista.
[ Dar las horas ]
[ No esta vez ]
Qué hace un referente
- Dice si conoce algo o a alguien. No da permisos.
- No confirma lo que le toca de cerca: que lo mire otro referente.
- Si no sabés, decí que no sabés. No le resta nada a nadie.
[ Ver las reglas del fondo ] → Fondo de horas
[ Quiénes son referentes ] → Quién lo cuida

(en «Contestados», si no hay ninguno)
No hay nada acá.

(al tocar «No puedo confirmarlo»)
¿Por qué?
[ No lo conozco ]
[ No estuve ]
[ Me toca de cerca ]
[ No alcanza el fondo ]
[ Volver ]

(en «Contestados», después de confirmar)
[ Herramientas por rol ] → Herramientas por rol
Lo que confirmo
Referente de hábitat · Centro
[ Por contestar ]
[ Contestados ]
Lo confirmaste
¿Conocés a esta organización?
Club de ejemplo · Centro
La cargaron el 14 dic. Dice que organiza fútbol infantil.
Queda en el registro con la fecha.
[ Corregir ]
Qué hace un referente
- Dice si conoce algo o a alguien. No da permisos.
- No confirma lo que le toca de cerca: que lo mire otro referente.
- Si no sabés, decí que no sabés. No le resta nada a nadie.
[ Ver las reglas del fondo ] → Fondo de horas
[ Quiénes son referentes ] → Quién lo cuida
```

### Proponer y ratificar referentes

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-referentes)

**Para qué:** sumar a quien conoce el lugar, con dos decisiones distintas.

**Cómo se comporta:**

- Administración propone, con un alias, un tema y un lugar. La Dirección Humana ratifica con el número de acta y el código de la aplicación.
- Los temas son seis: educación, salud, producción, hábitat, comunicación y cultura.
- No ratificar exige un motivo, que lee quien propuso.

**Aceptación:**

- Un referente propuesto no puede confirmar nada hasta que lo ratifican.
- **Regla ratificada por la DH (24-dic-2026):** quien propone a alguien no lo ratifica, y tampoco propone a su familia.
- El acta no se guarda. Queda su huella.
- No se aceptan nombre y apellido: el alias va sin espacios.
- Hay que marcar que la persona está de acuerdo.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Referentes
Capital
[ Propuestos ]
[ Ratificados ]
[ Espera respuesta · taller_concepcion · Producción · Concepción · 12 dic ]
[ Espera respuesta · radio_centro · Comunicación · Centro · 10 dic ]
[ Proponer a alguien ]
Qué es un referente
- Conoce el lugar y dice si algo o alguien es de ahí.
- Confirma. No decide por otros ni da permisos.
- No cobra y no representa al municipio.

(si falta algo o hay un error, uno por vez)
El alias va sin espacios. No pongas nombre y apellido.
Poné un alias.
Elegí un tema.
Contalo en al menos 10 letras.
Preguntale primero y marcalo.
Marcá que no es de tu familia. Si lo es, que la proponga otra persona.
Poné el número de acta.
Poné los 6 números de tu aplicación.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al tocar «Proponer a alguien»)
Proponer a alguien
La propone administración.
Alias
(campo)
Nunca el nombre y apellido.
¿En qué tema?
( ) Educación
( ) Salud
( ) Producción
( ) Hábitat
( ) Comunicación
( ) Cultura
¿En qué lugar?
[ Centro ]
[ Concepción ]
[ Trinidad ]
¿Por qué esta persona?
Lo lee solo quien ratifica. Mínimo 10 letras.
(campo)
[ ] Le pregunté y está de acuerdo.
[ ] No es alguien de mi familia.
[ Proponer ]
[ Volver ]

(al elegir «Ratificados»)
Referentes
biblio_centro | Educación · Centro
huerta_trinidad | Hábitat · Trinidad
Con alias. Así también se ven en «Quién lo cuida».

(al abrir una propuesta)
taller_concepcion
Espera respuesta
La propuesta
Tema | Producción
Lugar | Concepción
Propuesta el | 12 dic
Lleva seis años en el taller y la conocen las cooperativas.
Espera a la Dirección Humana. Quien propone no ratifica.
[ Volver a la lista ]

(la misma, para la Dirección Humana)
Ratificar
Lo hace la Dirección Humana.
Número de acta
(campo)
El texto del acta no se guarda acá. Queda solo su huella.
Código de tu aplicación
(campo)
Son 6 números.
[ Ratificar ]
[ No ratificar ]

(al proponer)
feria_centro
✓ Quedó propuesto.
Todavía no puede confirmar nada. Lo mira la Dirección Humana.
[ Volver a la lista ]

(al ratificar)
taller_concepcion
✓ Ratificado.
Desde hoy puede confirmar en su lugar y su tema.
[ Volver a la lista ]

(al tocar «No ratificar»)
Motivo
Lo lee quien propuso. Mínimo 10 letras.
(campo)
[ Mandar el motivo ]

(al mandar el motivo)
✓ No se ratificó.
Quien propuso lee el motivo.
```

### Frenar los pedidos de un lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-freno)

**Para qué:** cortar los pedidos nuevos de un lugar cuando algo falla.

**Cómo se comporta:**

- Es de administración. Corta los pedidos nuevos y deja andando la vidriera, los mensajes y los pedidos ya aceptados.
- Se elige dónde, por qué y cuándo volver a mirarlo. Antes de confirmar se ve lo que van a leer vecinos y comercios.
- Pide el código de la aplicación.
- **Regla ratificada por la DH (24-dic-2026):** el freno no se saca solo. A la hora elegida avisa, y una persona decide.
- Para sacarlo hay que marcar que se hizo un pedido de prueba.

**Aceptación:**

- El servidor rechaza los pedidos nuevos del lugar desde que se confirma, aunque la pantalla de quien compra haya quedado abierta.
- Los pedidos aceptados siguen, y el freno no cuenta en contra de ningún comercio.
- Quien compra y quien vende ven el motivo y el lugar. No se muestra quién lo puso.
- La lista de quien estaba comprando queda guardada.
- Quedan registrados el lugar, el motivo, la hora en que se puso y la hora en que se sacó.
- Para un solo comercio no se usa el freno: se pausan sus ofertas.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Frenar los pedidos de un lugar
Corta los pedidos nuevos sin apagar la vidriera.
Qué hace el freno
Pedidos nuevos | se cortan
Pedidos aceptados | siguen
Vidriera y mensajes | siguen
Es para una falla o una emergencia. Para un solo comercio, pausá sus ofertas.
[ Ir a las ofertas ] → Ofertas frenadas
¿Dónde?
( ) Solo en Centro
( ) En todo Capital
( ) En todos los lugares
¿Por qué?
( ) Falla de la plataforma
( ) Emergencia en el lugar
( ) Sospecha de engaño
( ) Otro motivo
¿Cuándo lo miramos de nuevo?
( ) En 1 hora
( ) En 4 horas
( ) Mañana a las 8
No se saca solo. Desde esa hora, esta pantalla te dice que hay que mirarlo.
[ Seguir ]

(si falta algo o hay un error, uno por vez)
Elegí dónde.
Elegí por qué.
Elegí cuándo lo miramos de nuevo.
Poné los 6 números de tu aplicación.
Primero probá que ande y marcalo.
El motivo necesita al menos 10 letras.

(al tocar «Seguir»)
[ Herramientas por rol ] → Herramientas por rol
Revisá antes de frenar
Se frena apenas lo confirmes.
Vas a frenar
Dónde | Centro
Motivo | una falla de la plataforma
Comercios que venden | 15
Lo miramos | en 1 hora
Así lo van a leer
Quien quiere comprar
«Por ahora no se pueden hacer pedidos en Centro, por una falla de la plataforma. Podés mirar y pasar por el local. Lo que ya te aceptaron sigue igual.»
Quien vende
«Cortamos los pedidos nuevos en Centro, por una falla de la plataforma. No es por tu comercio y no te cuenta en contra. Entregá los que ya aceptaste.»
Código de tu aplicación
(campo)
Son 6 números.
[ Frenar ahora ]
[ Cambiar algo ]

(al elegir «Otro motivo»)
Contalo en una frase
Lo leen vecinos y comercios.
(campo)

(con el freno puesto)
[ Herramientas por rol ] → Herramientas por rol
Pedidos frenados
Desde hoy, 10:40.
Los pedidos nuevos están frenados en Centro.
Cómo viene
Dónde | Centro
Motivo | una falla de la plataforma
Comercios avisados | 15
Pedidos aceptados, en marcha | 8
Lo miramos | en 1 hora
Los aceptados hay que entregarlos igual.
¿Cuándo lo miramos de nuevo?
Sacar el freno
Antes hacé un pedido de prueba y fijate que llegue.
[ ] Lo probé y anda
[ Volver a recibir pedidos ]

(al sacarlo)
[ Herramientas por rol ] → Herramientas por rol
Listo
El freno se sacó.
✓ Ya entran pedidos en Centro.
Estuvo frenado | 2 horas y 10 minutos
Avisamos a | 15 comercios
Queda en el registro, con el motivo.
[ Si hubo datos afectados, anotá el incidente ] → Incidentes con datos
[ Volver a las herramientas ] → Herramientas por rol

(cuando llega la hora)
Ya es la hora de mirarlo. Si se arregló, sacá el freno. Si no, elegí otra hora.
```

### Incidentes con datos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-incidente)

**Para qué:** atender un problema con datos personales en orden y dentro del plazo.

**Cómo se comporta:**

- Es de administración. Guía cuatro pasos: cortarlo, avisar a las personas, avisar a la AAIP y contar qué cambió.
- Las 72 horas (D-MA-25) corren desde que se supo, no desde que se anota.
- El aviso a las personas dice qué pasó, qué datos, qué se hizo, qué conviene hacer y a quién preguntar.
- **Regla ratificada por la DH (24-dic-2026):** este aviso va por correo y también en los avisos de la cuenta. Es de los pocos que se mandan por correo.
- El de la AAIP se manda desde su sitio. Acá se copia el resumen y se anota el número de trámite.
- El registro guarda todos los incidentes, también los que no hizo falta avisar.

**Aceptación:**

- La cuenta de las horas la hace el servidor. Con pocas horas por delante, la pantalla lo resalta.
- El aviso llega solo a las personas afectadas. No pide claves ni lleva enlaces.
- Mandarlo pide el código de la aplicación y no se puede deshacer.
- No se cierra sin los cuatro pasos. Lo que cambió se publica sin datos de nadie.
- El registro no guarda nombres ni los datos que se vieron.
- El nombre y el contacto de la persona responsable, y de quien la reemplaza, se cargan antes de abrir.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Incidentes con datos
Cuando alguien vio, perdió o cambió datos que no debía.
[ Anotar un incidente ]
Registro
3 nov | copia perdida, sin datos de personas
18 sep | intento de entrada, sin éxito
Se guarda cada uno, aunque no haya que avisar a nadie.
Responsable: [nombre y contacto]. Si no está, sigue [segunda persona].

(si falta algo o hay un error, uno por vez)
Contá qué pasó, en al menos 10 letras.
Elegí cuándo lo supimos.
Marcá qué datos.
Poné los 6 números de tu aplicación.
Elegí qué pasó.
Poné el número de trámite.
El motivo necesita al menos 10 letras.

(al tocar «Anotar un incidente»)
[ Herramientas por rol ] → Herramientas por rol
Anotar un incidente
Con lo que sepas ahora. Después se completa.
¿Qué pasó?
( ) Entró alguien sin permiso
( ) Se mostró un dato de más
( ) Se perdieron datos
( ) Otra cosa
Contalo en dos frases
Qué se vio y cómo te enteraste. Sin nombres.
(campo)
¿Cuándo lo supimos?
( ) Recién
( ) Hoy, más temprano
( ) Ayer
Desde ahí corren las 72 horas, no desde que lo anotás.
¿Qué datos? Podés marcar varios
[ ] Correos
[ ] Direcciones de entrega
[ ] CUIT o cuentas para cobrar
[ ] Contraseñas o códigos
Si no sabés, marcá lo que pudo verse.
[ Anotarlo y empezar ]
[ Volver ]

(al anotarlo)
[ Herramientas por rol ] → Herramientas por rol
Un incidente abierto
Se hace en este orden.
Para avisar quedan
72 horas
Hasta el 17 dic, a las 13:20. Son 72 horas desde que lo supimos.
1. Cortarlo | Ahora
Que nadie más pueda ver esos datos.
- Apagá lo que falló, no todo.
- Cerrá las sesiones si hubo contraseñas.
- Guardá el registro de accesos antes de tocar nada.
[ Ya está cortado ]
2. Avisar a las personas | Falta
Solo a las afectadas, por correo y en sus avisos.
3. Avisar a la AAIP | Falta
La agencia que cuida los datos personales. Se manda desde su sitio.
4. Que no se repita | Falta
Qué cambiamos para que no vuelva a pasar.

(al tocar «Ya está cortado»)
1. Cortarlo | ✓ Hecho
2. Avisar a las personas | Ahora
Personas afectadas | 23
Datos | Direcciones de entrega
[ Escribir el aviso ]

(si quedan pocas horas)
Para avisar quedan
5 horas
Hasta el 17 dic, a las 9:20. Son 72 horas desde que lo supimos.

(al tocar «Escribir el aviso»)
[ Herramientas por rol ] → Herramientas por rol
El aviso a las personas
Corto y sin vueltas. Es lo primero que van a leer.
Qué pasó
(campo)
Qué hicimos
(campo)
Qué te conviene hacer
Algo concreto. Si no hay que hacer nada, decilo.
(campo)
También va a decir
Qué datos | Direcciones de entrega
Cuándo lo supimos | 14 dic, 9:20
A quién preguntar | [nombre y contacto]
Código de tu aplicación
(campo)
Son 6 números.
[ Mandarlo a 23 personas ]
[ Volver sin mandar ]
Una vez mandado no se puede deshacer. No pide claves ni lleva enlaces, para que no se confunda con un engaño.

(lo que recibe cada persona afectada)
[ Avisos para mí ] → Avisos para mí
Se vieron datos tuyos
Te lo contamos porque es tu derecho saberlo.
Qué pasó
Durante una hora, la dirección de tu última entrega la pudo ver otro comercio.
Qué datos tuyos
Direcciones de entrega.
Qué hicimos
Lo cortamos el mismo día y revisamos quién entró.
Qué te conviene hacer
No hace falta que hagas nada. Si te escribe alguien que no conocés por un pedido, no le contestes.
Si tenés dudas
Escribí a [nombre y contacto].
También podés reclamar en la Agencia de Acceso a la Información Pública.
Nunca te vamos a pedir la contraseña ni un código por este aviso.
[ Cambiar la contraseña ] → Elegir una contraseña nueva
[ Volver a mis avisos ] → Avisos para mí

(al mandar el aviso)
2. Avisar a las personas | ✓ Hecho
Solo a las afectadas, por correo y en sus avisos.
3. Avisar a la AAIP | Ahora
La agencia que cuida los datos personales. Se manda desde su sitio.
[ Copiar el resumen ]
Número de trámite
(campo)
Te lo dan al mandarlo.
[ Ya lo mandé ]
4. Que no se repita | Falta
Qué cambiamos para que no vuelva a pasar.

(al copiar el resumen)
[ ✓ Resumen copiado ]

(al anotar el trámite)
3. Avisar a la AAIP | ✓ Hecho
4. Que no se repita | Ahora
Qué cambiamos
Se publica, sin datos de nadie. Mínimo 10 letras.
[ Cerrar el incidente ]

(al cerrarlo)
[ Herramientas por rol ] → Herramientas por rol
Listo
Se terminó de atender.
✓ Incidente cerrado.
Personas avisadas | 23 de 23
Aviso a la AAIP | mandado
Tardamos | menos de un día
Queda en el registro con sus fechas.
[ Ver el registro ]
[ Volver a las herramientas ] → Herramientas por rol

(el registro, después)
Hoy | se mostró un dato de más
```

### Recuperar una cuenta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-cuenta)

**Para qué:** devolverle la cuenta a quien perdió el teléfono y los códigos, sin abrírsela a otra persona.

**Cómo se comporta:**

- Es de administración. Solo saca el segundo paso: la contraseña no se ve ni se cambia desde acá.
- Lo que hay que comprobar depende de la cuenta. Un vecino o vecina: contestar desde su correo. Quien vende: dos de tres, entre el correo, el teléfono ya cargado y verse. Quien modera o administra: el correo y verse.
- **Regla ratificada por la DH (24-dic-2026):** antes de sacarlo se avisa al correo de la cuenta y se esperan 24 horas. Si la persona toca «No fui yo», se cancela.
- **Regla ratificada por la DH (24-dic-2026):** si la cuenta modera o administra, lo confirma además otra persona del equipo.
- A quien modera o administra se le da un código para activar de nuevo el segundo paso. Sirve una vez y vence a los 3 días.

**Aceptación:**

- Se usan solo los datos que ya estaban en la cuenta. Nunca se pide la contraseña ni un código.
- La espera de 24 horas la cuenta y la exige el servidor. No hay forma de saltearla desde la pantalla.
- La segunda persona confirma desde su propia cuenta. El servidor comprueba que no sea la misma.
- Al sacarlo se cierran todas las sesiones y dejan de servir los códigos de repuesto.
- Una cuenta que vende no recibe pedidos nuevos hasta que activa otra vez el segundo paso.
- Con «No fui yo» el segundo paso sigue activo, se cierran las sesiones y se pide cambiar la contraseña.
- Si no se pudo comprobar, se contesta sin decir qué falló.
- No se guardan fotos ni copias del documento.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Recuperar una cuenta
Sacar el segundo paso a quien ya no puede usarlo.
[ Modera · mod_ejemplo · Lo pidió ayer ]
[ Vende · panaderia_ejemplo · Lo pidió hoy, 8:15 ]
[ Vecino o vecina · rio_ejemplo · Lo pidió hoy, 9:30 ]
Son personas que perdieron el teléfono y también los códigos de repuesto. Si solo olvidaron la contraseña, la cambian desde Ingresar.

(si falta algo o hay un error, uno por vez)
Todavía no alcanza para comprobarlo.
Falta que lo confirme otra persona del equipo.
Poné los 6 números de tu aplicación.
Marcá que no es alguien cercano.
El motivo necesita al menos 10 letras.

(si la cuenta modera o administra)
[ Herramientas por rol ] → Herramientas por rol
Comprobar quién lo pide
mod_ejemplo · modera
Antes de empezar
- No le pidas la contraseña ni un código. Si te los ofrece, no los leas.
- Usá los datos que ya estaban en la cuenta, no los que te pase ahora.
- Si te apura, frená. Es lo que hace quien quiere entrar a una cuenta ajena.
Contesta desde su correo
Escribile al correo que ya estaba en la cuenta y esperá la respuesta.
[ Sí ]
[ No ]
[ Todavía no ]
La viste
En persona o por videollamada, con su documento. No saques fotos ni lo copies.
[ Sí ]
[ No ]
[ Todavía no ]
Hacen falta las dos, y después otra persona del equipo.
[ ] No es alguien de mi familia ni con quien trabaje.
[ Avisar y esperar 24 horas ]
[ Volver a la lista ]
Queda registrado con fecha. No se publica quién lo hizo.

(si algo no coincide)
¿Qué no coincide?
Lo lee solo el equipo. Sin datos de la persona.
(campo)
[ Cerrar sin cambiar nada ]

(si la cuenta vende)
Atiende en su teléfono
Llamá al que el comercio ya tenía cargado.
[ Sí ]
[ No ]
[ Todavía no ]
La viste
En persona o por videollamada, con su documento. No saques fotos ni lo copies.
[ Sí ]
[ No ]
[ Todavía no ]
Hacen falta dos de las tres.

(si es de un vecino o vecina)
Alcanza con el correo: es lo único que tenemos de esta cuenta.

(cuando pasaron las 24 horas, si modera)
[ Herramientas por rol ] → Herramientas por rol
Ya se puede
mod_ejemplo · modera
Pasaron las 24 horas
Comprobado por | correo y en persona
Contestó «No fui yo» | no
Falta otra persona del equipo
Esta cuenta puede moderar. Tiene que confirmarlo alguien que no seas vos.
[ ] La otra persona ya lo confirmó
Al sacar el segundo paso
- Se cierran todas sus sesiones.
- Los códigos de repuesto viejos dejan de servir.
- Entra con su contraseña y lo activa de nuevo.
Código de tu aplicación
(campo)
Son 6 números.
[ Sacar el segundo paso ]
[ Volver a la lista ]

(si la persona contestó «No fui yo»)
[ Herramientas por rol ] → Herramientas por rol
No era quien decía
mod_ejemplo · modera
La persona dueña de la cuenta contestó «No fui yo».
Ya está cancelado
- El segundo paso sigue activo.
- Se cerraron todas las sesiones.
- Le pedimos que cambie la contraseña.
No le contestes más a quien lo pidió. Queda anotado.
[ Si alguien llegó a entrar, anotá el incidente ] → Incidentes con datos
[ Ver lo que sigue ]

(al tocar «Avisar y esperar 24 horas»)
[ Herramientas por rol ] → Herramientas por rol
Pedido en espera
rio_ejemplo · vecino o vecina
Esperamos 24 horas
Avisamos a su correo | hoy, 10:40
Se puede sacar | mañana, 10:40
Si no lo pidió, toca «No fui yo» y se cancela solo.
La cuenta sigue cerrada con su segundo paso.
[ Volver a la lista ]

(en la lista, mientras se espera)
[ Vecino o vecina · rio_ejemplo · Avisado hoy, 10:40. Falta esperar ]

(al cerrar sin cambiar nada)
Pedido cerrado
rio_ejemplo · vecino o vecina
✓ No se cambió nada.
Le contestamos que no pudimos comprobar que la cuenta es suya, sin decirle qué falló.
Puede pedirlo de nuevo.

(al sacarlo, si modera)
[ Herramientas por rol ] → Herramientas por rol
Listo
mod_ejemplo · modera
✓ Listo. Ya puede entrar con su contraseña.
Le avisamos a su correo.
Pasale este código
[código]
Se lo piden al activar el segundo paso. Dáselo en persona o por teléfono, no por correo.
Sirve una vez y vence a los 3 días. No lo vas a volver a ver.
[ Ver lo que sigue ]
[ Volver a las herramientas ] → Herramientas por rol

(al sacarlo, si vende)
✓ Listo. Ya puede entrar con su contraseña.
Le avisamos a su correo.
Es una cuenta que vende. No recibe pedidos nuevos hasta que lo active de nuevo.
```

### Publicar un aviso

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-aviso)

**Para qué:** publicar un aviso con su fuente, o un desmentido.

**Cómo se comporta:**

- Antes de publicar se ve cómo queda. Recién ahí aparece «Publicar el aviso».
- El título va de 8 a 180 letras y el texto, de 20 a 4.000.
- «Vale hasta» es obligatorio, menos en los comunitarios y en los desmentidos.
- Un desmentido va siempre como rumor descartado.
- Un aviso publicado no se edita ni se borra.

**Aceptación:**

- Sin fuente o sin fecha no se puede publicar.
- El vencimiento no puede ser anterior a la fecha de la fuente.
- Al volver con «Corregir» no se pierde nada.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Publicar un aviso
Sin fuente no hay aviso. La plataforma cuenta lo que dice otro, no da alertas.
¿De qué es?
(lista: Clima / Agua y aluviones / Rutas y calles / Servicio público / Comunitario / Desmentido)
Título
(campo)
{n} de 180 letras. Mínimo 8.
Qué pasa
No escribas nombres de personas, teléfonos, correos ni documentos.
(campo)
{n} de 4000 letras. Mínimo 20.
¿Para qué lugar?
(lista: Todo San Juan / Capital / Caucete / Iglesia)
¿Quién lo dice?
(campo)
El organismo o medio. Ej.: Servicio Meteorológico Nacional.
Enlace a la fuente (opcional)
(campo)
Fecha de la fuente
(campo: fecha)
¿Qué tan seguro es?
( ) Verificado por la fuente
( ) Reportado, sin confirmar
Vale hasta
(campo: fecha)
[ Ver cómo queda ]

(si falta algo o hay un error, uno por vez)
El título es muy corto.
Contá un poco más qué pasa.
Decí quién lo dice. Sin fuente no hay aviso.
Poné la fecha de la fuente.
Elegí qué tan seguro es.
Poné hasta cuándo vale.
Parece que hay un teléfono, un DNI o un correo. Sacalo y probá de nuevo.
El vencimiento no puede ser antes que la fecha de la fuente.

(al tocar «Ver cómo queda», con todo completo)
Así lo van a ver
Clima
{título}
{qué pasa}
Fuente: {quién lo dice} · {fecha}
Vale hasta el {fecha}
La plataforma no es una alerta oficial: citá y seguí la fuente oficial.
Una vez publicado no se borra. Si estaba mal, se publica un desmentido.
[ Publicar el aviso ]
[ Corregir ]

(al elegir «Comunitario»)
Vale hasta (opcional)

(al elegir «Desmentido», en lugar de «¿Qué tan seguro es?»)
Un desmentido siempre va como «rumor descartado».
Vale hasta (opcional)

(al tocar «Publicar el aviso»)
✓ Aviso publicado.
Ya se ve en el Portal y en el lugar.
[ Ver los avisos ] → Avisos
[ Publicar otro ]
```

### Registrar pedidos a organismos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-pedidos)

**Para qué:** registrar lo que ya se presentó a un organismo y lo que contestó.

**Cómo se comporta:**

- Se registra lo presentado, con su fecha real. No prepara ni manda la nota.
- El plazo va de 1 a 365 días.
- Si contestó a tiempo lo calcula la plataforma.

**Aceptación:**

- Las fechas no pueden ser posteriores a hoy.
- La lista de respuestas trae solo pedidos sin contestar.
- Lo registrado se ve enseguida en el tablero público.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Pedidos a organismos
Se registra lo que ya se presentó, con su fecha real. Preparar la nota no es presentarla.
[ Un pedido presentado ]
[ Una respuesta ]
¿Sobre qué es?
(lista: Datos de cargas / Proyecto de la ruta / Red provincial y emergencias / Seguimiento vecinal / Seguridad y desvíos)
¿Qué se pidió?
No escribas nombres de personas, teléfonos, correos ni documentos.
(campo)
¿A quién?
(campo)
El organismo, no una persona.
¿Qué día se presentó?
(campo: fecha)
¿Cuántos días tiene para contestar?
(campo: número)
[ Registrar el pedido ]

(si falta algo o hay un error, uno por vez)
Contá qué se pidió, con 10 letras o más.
Decí a qué organismo.
Poné la fecha en que se presentó.
El plazo va de 1 a 365 días.
Parece que hay un teléfono, un DNI o un correo. Sacalo y probá de nuevo.
Elegí qué pedido contestaron.
La fecha no puede ser posterior a hoy.
Poné la fecha de la respuesta.

(al registrar el pedido)
✓ El pedido quedó registrado.
[ Ver el tablero público ] → Pedidos a organismos
[ Registrar otro ]

(al tocar «Una respuesta»)
¿Qué pedido contestaron?
( ) Banquinas en la zona de curvas · venció el 2 dic
( ) Luces en el cruce de la escuela · vence el 26 dic
¿Qué día contestaron?
(campo: fecha)
¿Qué dijeron? (opcional)
No escribas nombres de personas, teléfonos, correos ni documentos.
(campo)
[ Registrar la respuesta ]
Si contestaron a tiempo lo calcula la plataforma con las fechas. No se elige a mano.

(al registrar la respuesta, si llegó tarde)
✓ La respuesta quedó registrada: fuera de plazo.
[ Ver el tablero público ] → Pedidos a organismos
[ Registrar otro ]

(al registrar la respuesta, si llegó a tiempo)
✓ La respuesta quedó registrada: en plazo.
```

### Acreditar una práctica

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-practica)

**Para qué:** reconocer a quien trabaja en su barrio, con su acuerdo.

**Cómo se comporta:**

- Se hace con el código de cuenta que da la persona. No se busca por nombre ni por correo.
- No es un rol y no da permisos.
- El nombre para mostrar aparece recién al marcar que la persona está de acuerdo. Vacío, no se muestra ninguno.

**Aceptación:**

- La persona la ve en «Mi cuenta» y puede pedir que se saque.
- La decisión que lo respalda no se muestra a nadie.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Acreditar una práctica
Para reconocer a quien trabaja en su barrio. No es un rol ni da permisos.
Código de cuenta
(campo)
Te lo pasa la persona. Está en «Mi cuenta».
¿Qué decisión lo respalda?
Entre 10 y 300 letras. No se muestra a nadie.
(campo)
[ ] La persona me dijo que está de acuerdo.
Referencia (opcional)
(campo)
Ej.: número de acta.
[ Acreditar ]

(si falta algo o hay un error, uno por vez)
Escribí el código de cuenta.
Contá qué decisión lo respalda, con 10 letras o más.
Falta que la persona esté de acuerdo.

(al marcar «La persona me dijo que está de acuerdo.»)
Nombre con el que quiere figurar (opcional)
Solo si aceptó. Si lo dejás vacío, no se muestra ningún nombre.
(campo)

(al acreditar)
✓ Práctica acreditada.
La persona ya la ve en «Mi cuenta» y puede pedir que se saque.
[ Acreditar otra ]
[ Volver a las herramientas ] → Herramientas por rol
```

### Cuidar el patrimonio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-patrimonio)

**Para qué:** cambiar la protección de un lugar y qué se muestra.

**Cómo se comporta:**

- La ficha la lee siempre cualquiera: la DH lo decidió para los lugares con protección. Lo que se reserva es la ubicación: el punto exacto, solo la zona o nada.
- La nota interna se guarda y no se vuelve a mostrar en ninguna pantalla.
- Todo cambio pide un motivo público de 10 a 500 letras.

**Aceptación:**

- Con la ubicación en reserva, el servidor no manda el punto exacto.
- El motivo se lee en el historial de la ficha.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Cuidar el patrimonio
Molino de ejemplo
Protección | Nacional
Por decreto
La ficha | La lee cualquiera
La protección es un dato público
Ubicación | Solo la zona
El punto exacto está en reserva
[ Ver la ficha pública ] → Patrimonio
Qué protección tiene
(lista: Municipal / Nacional, por decreto / Nacional, por ley / Provincial, por ley / Sin declaratoria registrada)
Norma (opcional)
(campo)
Estado de conservación (opcional)
(campo)
Solo si hay un informe técnico oficial.
¿Qué se muestra de la ubicación?
( ) El punto exacto
( ) Solo la zona (viene elegida)
( ) Nada: no sale en el mapa
Nota interna (opcional)
Se guarda y no se vuelve a mostrar en ninguna pantalla.
(campo)
Motivo público
Lo puede leer cualquiera. No escribas nombres de personas, teléfonos, correos ni documentos.
(campo)
{n} de 500 letras. Mínimo 10.
[ Guardar el cambio ]

(si falta algo o hay un error, uno por vez)
El motivo es muy corto.
Parece que hay un teléfono, un DNI o un correo. Sacalo y probá de nuevo.

(al guardar)
✓ Cambio guardado.
El motivo ya se puede leer en el historial de la ficha.
[ Hacer otro cambio ]
[ Volver a las herramientas ] → Herramientas por rol
```

### Comprobar un registro

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-auditoria)

**Para qué:** comprobar que un registro existe y que nadie lo cambió.

**Cómo se comporta:**

- No pide cuenta ni rol. Se llega desde «Transparencia», desde el libro de sellos y desde las herramientas por rol.
- Se busca por código o por huella. La tercera vista dice cómo está todo el registro. Cada vista tiene su dirección.
- El código es el de un reporte, un comercio o una oportunidad. Lo que no está publicado responde igual que lo que no existe.
- Que un sello no cambió lo dice el control de la base (`../rediseno/ADR-096_CONTROL_DE_LOS_SELLOS.md`). Uno anterior al control se muestra como tal, sin afirmar que está bien.
- Los sellos con datos de una persona no muestran su huella, así que no se comprueban por huella. Se siguen por el código de la ficha o del reporte.

**Aceptación:**

- La historia de un reporte no dice quién hizo cada paso.
- Una huella incompleta, una que no existe y una que coincide dan tres respuestas distintas.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Comprobar un registro
Cualquiera puede hacerlo. No hace falta tener un rol.
[ Con un código ]
[ Con una huella ]
[ Todo el registro ]
Código
(campo)
De un reporte, un comercio o una oportunidad. El de tus reportes está en «Mis reportes».
[ Ver su historia ]

(si falta algo o hay un error, uno por vez)
Escribí un código.
Un código lleva solo letras, números y guiones.
No encontramos ese código. Fijate que esté bien escrito. Lo que no está publicado tampoco aparece.
Falta la huella, o está incompleta.

(al tocar «Con una huella»)
Pegá la huella
Es el código largo que acompaña a un sello. Los sellos con datos de una persona no la muestran, así que no se comprueban por acá.
[ Comprobar ]

(al tocar «Todo el registro»)
Cómo está el registro
Sellos guardados | 254
Anteriores al control | 54 de 254 (solo si hay)
No están como se guardaron | 0 de 200
Último control | 19 dic 2026, 03:00
Al guardar un sello anotamos una suma de su contenido. El control la vuelve a hacer y compara. No alcanza para saber si falta un sello.
Tipos de sello
Con movimientos | 30 de 132
Todavía sin movimientos | 102 de 132
Sin movimientos quiere decir que esa función todavía no se usó.
Decisiones publicadas
Cada cambio de la plataforma tiene un número, qué se cambió y quién lo aprobó.
[ Ver transparencia ] → Transparencia

(si el código existe)
Reporte: Vereda rota
Código cm4x…
- Se recibió · 3 dic 2026, 10:12
- 5 personas lo confirmaron · La última, 7 dic 2026, 11:20
- Pasó a «En evaluación» · 9 dic 2026, 9:05. Motivo: hay fotos y varios vecinos.
Cada paso tiene su sello. No decimos quién lo hizo.
[ Ver el libro de sellos ] → Libro de sellos

(si la huella coincide)
✓ La huella coincide
Es un sello del 19 dic 2026, 11:15. Avanzó una carga de datos. No fue modificado desde que se guardó.

(si el sello cambió después de guardarse)
El sello no está como se guardó
Es un sello del 19 dic 2026, 11:15. Avanzó una carga de datos. Su contenido cambió después. Eso no tendría que pasar.

(si es anterior al control)
Hay un sello con esa huella
Es un sello del 19 dic 2026, 11:15. Avanzó una carga de datos. Es anterior al control: no podemos decir si cambió.

(si no hay ningún sello con esa huella)
No hay ningún sello público con esa huella. Fijate que esté completa.
```

### Cómo viene cada lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-indicadores)

**Para qué:** saber dónde falta mirar, sin poner nota a ningún lugar.

**Cómo se comporta:**

- Son las cifras públicas del lugar elegido, ordenadas para quien administra.
- Todo grupo de personas se muestra desde 5.

**Aceptación:**

- No hay una lista de lugares ordenada por estas cifras.
- No muestra nada que no se pueda ver en «Cifras y descargas» o en su pestaña.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Cómo viene Capital
Para saber dónde falta mirar. No es una nota ni un puntaje.
Lo que se sabe
Lugares de adentro con datos | 12 de 148
Lugares públicos con su punto en el mapa | 41 de 48
Tramos de vereda mirados | 22 de 310
Lo que se mueve
Reportes abiertos | 38
Barrios con algún reporte | 9 de 148
Mitad de los reportes, primera respuesta | antes de 3 días
Lo que circula
Comercios con titular confirmado | 4 de 11
Con habilitación comprobada | 3 de 11
Ofertas confirmadas este mes | 11 de 15
Lo que se pide
Pedidos con respuesta | 1 de 3
Personas que participaron este mes | 24
Al 19 dic 2026. Es lo mismo que puede ver cualquiera en las cifras del lugar.
[ Ver las cifras públicas ] → Cifras y descargas
```

## 3. Qué falta antes de programarlas

- Que el servidor tenga un rol de auditoría que solo lea. Hoy existen moderación y administración. Hasta que se cree, esa parte de «Herramientas por rol» no se muestra.
- El mandato por lugar (WP-1.8), para saber en qué lugares puede actuar cada persona.
- Que cada persona vea en «Mi cuenta» las prácticas que le acreditaron y pueda pedir que se saquen.
- Que una cuenta quede unida a su referente. Hoy el padrón (`/api/referentes`) guarda un alias y no sabe de qué cuenta es: sin eso el servidor no puede saber quién confirma.
- Las rutas del servidor para lo que confirma un referente, para los avisos sobre algo publicado y para las segundas revisiones. Hoy no existen.
- Al menos dos referentes por lugar, para lo que a uno le toca de cerca.
- Los indicadores salen del WP-6.1.
- Para titulares: comparar el número de expediente con su huella, anotar cada vez que se abren los datos y resolver dos reclamos sobre el mismo comercio. Falta definir quién hace las comprobaciones (31-ene-2027).
- Para ofertas: guardar por qué se frenó cada una, y los pasos «pedir que la cambie», pausar y volver a mostrar.
- Para el freno: guardar el freno por lugar, revisarlo al recibir cada pedido y avisar a los comercios.
- Para incidentes: el registro, la cuenta de 72 horas, el aviso por correo, y los nombres de la persona responsable y de quien la reemplaza.
- Para recuperar una cuenta: el aviso, la espera de 24 horas, «No fui yo» y la confirmación de otra persona. Hoy el PR #1144 lo resuelve con un comando y sin espera. Mientras tanto, la espera se cumple a mano.
- Para proponer y ratificar referentes: guardar a quien propuso y no dejar que ratifique la misma cuenta. Hoy `POST /api/referentes` y `POST /api/referentes/:id/ratificar` piden solo ser de administración. Faltan también «no ratificar» con su motivo y el código de la aplicación.

## 4. Qué cambió al programar «Cuidar el patrimonio» y «Publicar un aviso» (3.7 parte B, EV-343)

- Las dos se abren desde Gestión, que es adonde vuelven, hasta que se programe «Herramientas por rol». «Publicar un aviso» la ve solo quien administra.
- **Cuidar el patrimonio:** primero se elige el lugar. Se manda solo lo que cambió. «No cambiaste nada de la ficha.» es un texto nuevo. Al guardar se puede ver también la ficha pública.
- **Publicar un aviso:** la lista de lugares tiene «Todo San Juan» y los 19 departamentos. «Cómo queda» suma para qué lugar es y qué tan seguro. Un aviso repetido, con la misma fuente y la misma fecha, no se publica dos veces y se dice.

## 5. Qué cambió al programar «Lo que confirma un referente» y «Proponer y ratificar referentes» (3.9, EV-348)

- «Referentes» se abre desde Gestión, solo quien administra, y «Lo que confirmo», desde Mi cuenta («Soy referente de un lugar»), hasta que se programe «Herramientas por rol».
- **Unir la cuenta (nuevo):** la ficha no decía cómo se sabe qué cuenta es la de un referente. Desde «Ratificados», quien administra crea un código que empieza con RF, sirve una vez y vale 7 días. La persona lo pone en su cuenta. Si se crea otro, la cuenta anterior deja de confirmar.
- **Ratificar** y crear el código piden el código de la aplicación. Quien propone no ratifica ni rechaza: hacen falta dos cuentas de administración.
- **Lo que confirmo:** por ahora, solo organizaciones. Los votos llegan con Decidir juntos (4.7); las convocatorias y el fondo de horas, con el 5.6. Por eso no están «No estuve», «No alcanza el fondo» ni «Ver las reglas del fondo».
- Un referente ve las organizaciones de su lugar, de los que están adentro y de los que lo contienen, menos las que cargó. Que no conoce a una no se publica, y se borra con su cuenta o al crear otro código.
- **Lo confirmado** se publica con la fecha, sin el alias ni el tema. Si en el lugar hay un solo referente se puede suponer quién fue, y la pantalla lo dice: «Queda en el registro con la fecha, sin tu alias. Si sos el único referente del lugar, se puede suponer que fuiste vos.»
- «Quién lo cuida» muestra solo a quienes ya se ratificaron.
