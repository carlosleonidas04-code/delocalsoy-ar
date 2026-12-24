# Fichas de las herramientas por rol

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construyen junto con lo que usan, entre las olas 2 y 6.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 9 pantallas. Parten de `ESPECIFICACION_PANTALLAS_FALTANTES.md` (F4) y de `../artefactos/ARTEFACTOS_ROLES_VISTA_GENERAL_v0.1.md`. La bandeja de pendientes, las cargas y las funciones están en `FICHAS_PANTALLAS_CUENTA_Y_GESTION.md`; organizar una compra y publicar un pedido, en `FICHAS_PANTALLAS_MERCADO.md`; publicar una práctica, en `FICHAS_PANTALLAS_TRABAJO_Y_ESTUDIO.md`. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- El rol sale de la cuenta. El servidor lo comprueba en cada pedido, no solo la pantalla.
- La auditoría mira y no cambia nada.
- «Comprobar un registro» y «Cómo viene cada lugar» usan solo datos públicos. La primera la puede usar cualquiera, sin cuenta.
- Un referente dice si conoce algo o a alguien. No da permisos, no confirma lo que le toca de cerca y solo decide sobre el fondo de horas.
- La segunda revisión la hace una persona distinta de la que tomó la primera decisión. Lo comprueba el servidor.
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
[ Comprobar alojamientos · Papeles, titular y lugar ] → Comprobar alojamientos
[ Cuidar el patrimonio · Protección y qué se muestra ] → Cuidar el patrimonio
[ Revisar propuestas · Antes de que se publiquen ] → P13
[ Cómo viene cada lugar · Cifras con de cuántos se miraron ] → Cómo viene cada lugar
Lo que se hace con un rol queda registrado con fecha y motivo. No se publica quién lo hizo.

(con el rol de administración)
Tu rol: | Administración
Cargás datos, avisos y pedidos, además de moderar.
Administrar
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
- Se busca por código o por huella. La tercera vista dice cómo está todo el registro.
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
De un reporte, una propuesta, una oferta o una ficha.
[ Ver su historia ]

(si falta algo o hay un error, uno por vez)
Escribí un código.
No encontramos ese código. Fijate que esté bien escrito.
Falta la huella, o está incompleta.

(al tocar «Con una huella»)
Pegá la huella
Es el código largo de letras y números que acompaña a un sello. Los sellos con datos de una persona no la muestran.
[ Comprobar ]

(al tocar «Todo el registro»)
Cómo está el registro
Sellos guardados | 254
Huellas que no coinciden | 0 de 254
Último control | 19 dic, 3:00
Tipos de sello
Con movimientos | 30 de 132
Todavía sin movimientos | 102 de 132
Sin movimientos quiere decir que esa función todavía no se usó.
Decisiones publicadas
Cada cambio de la plataforma tiene un número, qué se cambió y quién lo aprobó.
[ Ver transparencia ] → Transparencia

(si el código existe)
R-1042 · Vereda rota
- Se recibió · 3 dic, 10:12
- 5 personas lo corroboraron · 7 dic
- Pasó a «En evaluación» · 9 dic. Motivo: hay fotos y varios vecinos.
Cada paso tiene su sello. No decimos quién lo hizo.
[ Ver el libro de sellos ] → Libro de sellos

(si la huella coincide)
✓ La huella coincide.
Es un sello del 19 dic 2026, 11:15: avanzó una carga de datos. No fue modificado.

(si no hay ningún sello con esa huella)
No hay ningún sello con esa huella. Fijate que esté completa.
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

### Avisos y segundas revisiones

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-denuncias)

**Para qué:** resolver los avisos sobre algo publicado y las segundas revisiones.

**Cómo se comporta:**

- Lo que muestra datos de alguien está oculto mientras se mira. Lo demás sigue a la vista.
- Primero lo que puede hacer daño. Después, del más viejo al más nuevo.
- Se puede sacar, pedir que lo corrija o dejarlo como está. Siempre con motivo.
- Una segunda revisión muestra la primera decisión, su motivo y por qué la piden.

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

## 3. Qué falta antes de programarlas

- Que el servidor tenga un rol de auditoría que solo lea. Hoy existen moderación y administración. Hasta que se cree, esa parte de «Herramientas por rol» no se muestra.
- El mandato por lugar (WP-1.8), para saber en qué lugares puede actuar cada persona.
- Rutas del servidor para seguir la historia de algo por su código, buscar un sello por su huella y conocer el último control del registro. Hoy el libro de sellos se filtra por lugar y por tipo.
- Que cada persona vea en «Mi cuenta» las prácticas que le acreditaron y pueda pedir que se saquen.
- Que una cuenta quede unida a su referente. Hoy el padrón (`/api/referentes`) guarda un alias y no sabe de qué cuenta es: sin eso el servidor no puede saber quién confirma.
- Las rutas del servidor para lo que confirma un referente, para los avisos sobre algo publicado y para las segundas revisiones. Hoy no existen.
- Al menos dos referentes por lugar, para lo que a uno le toca de cerca.
- Los indicadores salen del WP-6.1.
