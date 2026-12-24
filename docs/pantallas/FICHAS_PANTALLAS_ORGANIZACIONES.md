# Fichas de las pantallas de organizaciones

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construyen al principio de la Ola 5: las ferias, las compras, el voluntariado, los talleres y los apoyos las necesitan.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 5 pantallas. No tienen documento de origen. Parten de lo que ya hace el servidor (`/api/actores-sociales`) y de ADR-041.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- Una organización es una organización, una institución o una cooperativa. Una persona sola no se suma como organización.
- La carga cualquiera que sea parte. **Hasta que un referente del lugar diga que la conoce, no puede armar ferias ni compras, pedir voluntarios ni ofrecer apoyo.**
- Siempre hay al menos una persona que responde por ella.
- Afuera no se muestra quiénes la integran. Adentro, cada persona se ve con su alias.
- El teléfono es de la organización. Lo ve solo quien tiene un pedido aceptado.
- No hay puntajes. «Cumplió lo que organizó» cuenta hechos: lo que terminó sobre lo que armó en el año.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Organizaciones

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-org-lista)

**Para qué:** encontrar las organizaciones, instituciones y cooperativas del lugar.

**Cómo se comporta:**

- Primero va la que se sumó hace menos.
- Cada una dice si la confirmó un referente o si falta que la confirmen.
- Se entra desde «Más» y desde «Quién lo cuida».

**Aceptación:**

- No aparece ninguna persona. Una persona sola no se suma como organización.
- Se ve sin cuenta.
- No se ordenan por tamaño, por actividad ni por lo que cumplieron.

**Textos, en orden:**

```text
[ Quién lo cuida ] → Quién lo cuida
Organizaciones
De Capital. Primero la que se sumó hace menos.
[ Todas ]
[ Organizaciones ]
[ Instituciones ]
[ Cooperativas ]
[ Unión vecinal de ejemplo · Organización · Centro · Ferias, reuniones y arreglos del barrio. La confirmó un referente ] → Una organización
[ Biblioteca popular de ejemplo · Organización · Trinidad · Libros, apoyo escolar y talleres. La confirmó un referente ] → Una organización
[ Escuela de ejemplo · Institución · Centro · Escuela primaria. La confirmó un referente ] → Una organización
[ Cooperativa de ejemplo · Cooperativa · Concepción · Verdura, dulces y aceite. La confirmó un referente ] → Una organización
[ Centro de jubilados de ejemplo · Organización · Desamparados · Compañía y paseos. Falta que la confirmen ] → Una organización
¿Falta la tuya?
Una unión vecinal, un club, una escuela o una cooperativa. Una persona sola no se suma como organización.
[ Sumar mi organización ] → Sumar mi organización
¿Ya sos parte de una?
[ Ir a mi organización ] → Mi organización
```

### Una organización

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-org-ficha)

**Para qué:** saber quién es una organización antes de tratar con ella.

**Cómo se comporta:**

- Dice qué hace, contado por ella, y qué está haciendo ahora.
- El teléfono no se muestra acá. Se ve cuando acepta un pedido.
- Quien es parte puede pedir que la sumen. Contesta quien responde por la organización.
- A quien la organización invitó, le aparece la invitación arriba.

**Aceptación:**

- No se muestra quiénes la integran ni cuántas personas son.
- Sin confirmar, no se le ofrece a nadie anotarse en algo suyo.
- «Cumplió lo que organizó» sale de lo que terminó o se suspendió. No es una nota. Sin nada terminado dice «sin dato».

**Textos, en orden:**

```text
[ Organizaciones ] → Organizaciones
Unión vecinal de ejemplo
Organización · Centro, Capital
La confirmó un referente
Qué hace
Organiza la feria de la plaza, las reuniones del barrio y los pedidos a la municipalidad.
Lo cuenta la organización.
Qué está haciendo
[ Feria de la plaza de ejemplo · Sábado 19 dic, de 18 a 23 ] → Una feria
[ Plantar árboles en la plaza · Pide voluntarios hasta el 17 dic ] → Una convocatoria
[ Qué arreglar primero en el barrio · Lleva adelante lo que se resolvió ] → La asamblea
Para saber con quién tratás
En la plataforma desde | 2 dic 2026
La confirmó | un referente de hábitat, el 3 dic
Cumplió lo que organizó | 4 de 4 en el año
No se muestra quiénes la integran. El teléfono se ve cuando te aceptan un pedido.
¿Sos parte?
Pedí que te sumen. Contesta quien responde por la organización.
[ Pedir que me sumen ]
[ Avisar que algo está mal publicado ] → Avisar que algo está mal

(al tocar «Pedir que me sumen»)
✓ Pedido enviado. Te contestan en «Avisos para mí».
[ Retirar el pedido ]

(si falta confirmarla)
Falta que la confirmen
Qué quiere decir
La cargó alguien que dice ser parte. Todavía no la confirmó un referente del lugar. Hasta entonces no puede armar ferias ni compras, pedir voluntarios ni ofrecer apoyo.
La confirmó | nadie todavía
Cumplió lo que organizó | sin dato

(si la organización invitó a la persona)
Te invitaron
La unión vecinal quiere que ayudes a contestar sus pedidos.
[ Aceptar ]
[ No, gracias ]

(al tocar «Aceptar»)
✓ Listo. Ya podés contestar en su nombre.
[ Ir a mi organización ] → Mi organización

(al tocar «No, gracias»)
✓ Listo. Le avisamos que no.
[ Ir a mi organización ] → Mi organización
```

### Sumar mi organización

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-org-sumar)

**Para qué:** cargar una organización para poder armar cosas en su nombre.

**Cómo se comporta:**

- Se carga una vez y queda en espera hasta que un referente del lugar diga que la conoce.
- El teléfono es de la organización y no se publica.
- Si no se pudo confirmar, dice el motivo y se puede pedir de nuevo.
- Se puede retirar mientras espera.

**Aceptación:**

- La casilla «Soy parte» no viene marcada.
- El nombre no puede ser el de una persona, y un texto con datos de contacto no se envía.
- Hasta que esté confirmada, el servidor rechaza que publique, no solo la pantalla.

**Textos, en orden:**

```text
[ Organizaciones ] → Organizaciones
Sumar mi organización
Para armar ferias, compras, voluntariado o apoyo en su nombre.
¿Qué es?
[ Organización ]
[ Institución ]
[ Cooperativa ]
¿Cómo se llama?
(campo)
El nombre de la organización, no el de una persona.
¿Qué hace? (opcional)
Sin nombres, teléfonos ni direcciones.
(campo)
Teléfono de la organización
(campo)
No se publica. Lo ve solo quien tiene un pedido aceptado.
¿Dónde está?
Centro, Capital
Si es en otro lugar, cambialo arriba, donde dice «Cambiar».
[ ] Soy parte y me pidieron que la sume.
[ Mandar ]
Hace falta una cuenta. No se muestra quién la cargó.

(si falta algo o hay un error, uno por vez)
Elegí qué es.
Poné el nombre.
Poné un teléfono, para que puedan llamar cuando aceptes un pedido.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al mandarla)
[ Organizaciones ] → Organizaciones
Club de ejemplo
Centro, Capital
Cómo va
- ✓ La cargaste · Listo · hoy
- ● La confirma un referente · Ahora · tiene que conocerla
- ○ Ya puede publicar · Falta
Un referente es alguien del lugar que ayuda a comprobar. Si no la conoce ninguno, te decimos cómo seguir.
[ Ir a mi organización ] → Mi organización
[ Retirarla ]

(al tocar «Retirarla»)
¿La retiramos? Se borra lo que cargaste.
[ Sí, retirarla ]
[ Volver ]

(si no se pudo confirmar)
[ Organizaciones ] → Organizaciones
Club de ejemplo
Centro, Capital
No se pudo confirmar
Motivo: ningún referente del lugar la conoce.
Podés invitar a un referente a una reunión y pedirlo de nuevo.
[ Pedirlo de nuevo ]
[ Pedir otra revisión ] → Pedir otra revisión
```

### Mi organización

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-org-panel)

**Para qué:** ver de un vistazo qué espera respuesta en la organización.

**Cómo se comporta:**

- Quien es parte de varias elige cuál. Todo lo que sigue es de esa.
- Cada fila dice cuánto falta contestar y abre su pantalla.
- «Empezar algo» lleva a armar una feria, una convocatoria, una compra, un pedido, un taller o un apoyo.
- Cambiar lo que hace o el teléfono se guarda acá mismo.
- Lleva a «Trabajar con otra organización».

**Aceptación:**

- Quien no es parte de la organización no puede abrir su panel, tampoco si conoce la dirección.
- Las cantidades coinciden con las de cada pantalla.
- Sin confirmar, se puede completar la ficha y sumar personas, y nada más.

**Textos, en orden:**

```text
[ Más ] → Más
Mi organización
¿Cuál?
[ Unión vecinal de ejemplo ]
[ Cooperativa de ejemplo ]
La confirmó un referente
Lo que está en marcha
[ Puestos de la feria · 3 sin contestar ] → Mi feria
[ Plantar árboles en la plaza · 2 personas para aceptar ] → Mi convocatoria
[ Personas de la organización · 1 quiere sumarse ] → La gente de la organización
[ Los inscriptos de una clase · Al día ] → Quiénes se anotaron
[ Alquiler del salón · 1 pedido nuevo ] → Lo que alquilo
Empezar algo
[ Una feria · Con día, lugar y puestos ] → Ferias
[ Pedir voluntarios · Para una tarea que no se paga ] → Voluntariado
[ Una compra entre varios · Se junta el pedido y se retira en un lugar ] → Organizar una compra
[ Un pedido de la institución · Para escuelas, hospitales y municipios ] → Publicar un pedido
[ Un taller hacia un trabajo · Con un plan escrito ] → Mi taller
[ Trabajar con otra organización · Sugerencias y propuestas en marcha ] → Trabajar con otra organización
[ Ofrecer apoyo · A quien lo necesita en su casa o en el lugar ] → Mi organización ofrece apoyo
La ficha
Qué hace | feria, reuniones y pedidos
Teléfono | 264 [número]
[ Cambiar ]
[ Ver la ficha como la ven ] → Una organización
[ Quiénes responden · 3 personas ] → La gente de la organización
[ El sello de economía social · Pedirlo o renovarlo ] → Sello de economía social

(si falta algo o hay un error, uno por vez)
Contá qué hace, con al menos 10 letras.

(al elegir otra organización)
[ Verdura de la semana · 12 pedidos · se cierra el 17 dic ] → Organizar una compra
[ Me piden precio · 2 sin contestar ] → Precios que me piden
[ Pedidos de apoyo · 1 para contestar ] → Mi organización ofrece apoyo
[ Apoyos en marcha · 1 revisión vencida ] → Apoyos en marcha
[ Taller de panificación · 2 personas interesadas ] → Mi taller
Qué hace | verdura, dulces y aceite

(al tocar «Cambiar»)
¿Qué hace?
Sin nombres, teléfonos ni direcciones.
(campo)
Teléfono
(campo)
No se publica.
[ Guardar ]
[ Volver ]

(si falta confirmarla)
[ Más ] → Más
Mi organización
Club de ejemplo · Centro
Falta que la confirmen
Mientras tanto
- Podés completar la ficha y sumar a otras personas.
- Todavía no podés armar ferias ni compras, pedir voluntarios ni ofrecer apoyo.
[ Sumar personas ] → La gente de la organización
[ Ver cómo va ] → Sumar mi organización

(si no es parte de ninguna)
[ Más ] → Más
Mi organización
Todavía no sos parte de ninguna
Si ya está cargada, buscala y pedí que te sumen. Si no está, sumala.
[ Buscar la mía ] → Organizaciones
[ Sumarla ] → Sumar mi organización
```

### La gente de la organización

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-org-gente)

**Para qué:** decidir quién contesta en nombre de la organización.

**Cómo se comporta:**

- Hay dos permisos: responder por la organización o ayudar a contestar.
- Se suma a alguien con su código de cuenta. Empieza cuando esa persona acepta.
- Quien pidió sumarse aparece arriba, con su alias.
- Cualquiera puede salir cuando quiera.

**Aceptación:**

- Siempre queda al menos una persona que responde. El servidor no deja sacar a la última.
- Los alias se ven solo adentro de la organización.
- A quien se saca deja de poder contestar en el momento, también en otro teléfono.

**Textos, en orden:**

```text
[ Mi organización ] → Mi organización
Quiénes responden
Unión vecinal de ejemplo
Quiere sumarse
taller_centro
Lo pidió el 14 dic. Preguntá en la organización si es quien dice.
[ Sumar ]
[ No ]
Las personas
union_centro (vos) · Responde por la organización
[ Pasar a ayudar ]
[ Sacar ]
vecina_ejemplo · Ayuda a contestar
[ Pasar a responder ]
[ Sacar ]
lector_ejemplo · Ayuda a contestar
[ Pasar a responder ]
[ Sacar ]
Qué puede cada una
Responde | todo, y suma o saca personas
Ayuda | contestar pedidos y publicar
Tiene que haber siempre al menos una persona que responda. Cada una se ve acá con su alias. Afuera no se muestran.
Sumar a alguien
Código de cuenta
(campo)
Te lo pasa la persona. Está en «Mi cuenta».
¿Qué va a poder?
[ Ayudar a contestar ]
[ Responder por la organización ]
[ Invitar ]
[ Salir de la organización ]

(si falta algo o hay un error, uno por vez)
El código tiene 12 letras y números. Fijate que esté completo.
Tiene que quedar al menos una persona que responda.

(al tocar «Invitar»)
✓ Invitación enviada. Se suma cuando la acepta.
[ Invitar a otra persona ]

(al tocar «Sumar»)
✓ Se sumó. Ayuda a contestar.

(al tocar «No»)
✓ Le avisamos que no.

(al tocar «Pasar a responder»)
vecina_ejemplo · Responde por la organización
[ Pasar a ayudar ]

(al tocar «Sacar»)
¿Sacamos a esta persona? No va a poder contestar en nombre de la organización.
[ Sí, sacar ]
[ Volver ]

(al tocar «Salir de la organización», si nadie más responde)
Primero tiene que quedar otra persona que responda. Elegila arriba y después salí.
[ Entendido ]
[ Volver ]
```

## 3. Qué falta antes de programarlas

- Las rutas del servidor para pertenecer a una organización: pedir sumarse, invitar, cambiar el permiso, sacar y salir. Hoy una organización guarda solo quién la cargó.
- La confirmación de un referente. Hoy cualquier cuenta puede cargar una organización y usarla en el momento.
- Que cada ruta que publica en nombre de una organización compruebe que la cuenta es parte y que la organización está confirmada. Hoy, por ejemplo, cualquier cuenta puede sumar un taller a nombre de una organización que no es la suya.
- Cambiar la ficha y retirarla. Hoy se puede cargar y leer.
- Dejar afuera de la lista el tipo «persona», que el servidor admite.
- Guardar el teléfono fuera de la ficha pública, igual que en `FICHAS_PANTALLAS_MERCADO.md` §3.
- Qué se hace si ningún referente la conoce: la pantalla propone invitar a uno a una reunión. Lo confirma la DH.
