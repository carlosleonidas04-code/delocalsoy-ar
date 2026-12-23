# Fichas de las pantallas de cuidados y horas

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 6 pantallas. Parten de `ESPECIFICACION_PANTALLAS_M3_M4_M5.md`, que conserva las decisiones de origen y los contratos. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- La decisión es de la persona, sola o con quien elija que la acompañe. Nadie pide ni termina un apoyo en su nombre.
- No se preguntan diagnósticos, medicación ni datos de salud, y se dice antes de cada campo.
- Lo que pide una persona lo ve solo ella. Suma en los totales del lugar, desde 5 personas.
- Los apoyos los ofrecen organizaciones, no personas sueltas.
- **Decisión de la DH del 23-dic-2026: con el pedido aceptado se ve el teléfono de quien ofrece.** Lo cargan la organización que da apoyo y quien ofrece algo por horas. Lo ve solo quien tiene el pedido aceptado, y deja de verse cuando termina o se cancela. La plataforma no muestra nunca el teléfono de quien pide. Si llama, su número lo va a ver quien atiende, y la pantalla se lo dice antes.
- Una hora vale una hora, sea de lo que sea. No se cambia por plata, no paga interés y se pueden juntar hasta 200.
- No se elige a nadie por puntaje y no hay comentarios públicos.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Cuidados

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cuidados)

**Para qué:** encontrar quién acompaña en el lugar y seguir lo que uno pidió.

**Cómo se comporta:**

- Lo pedido lo ve solo la propia persona.
- Cada organización dice cómo está hoy. Una que está completa o en pausa se ve igual y no recibe pedidos.
- Si el lugar no lo tiene activo, se explica qué falta. La decisión sale de «Funciones por lugar».

**Aceptación:**

- Nadie más puede saber que esa persona pidió apoyo.
- El orden es por fecha, no por cantidad ni por calidad.

**Textos, en orden:**

```text
[ Más ] → Más
Cuidados
Pedí apoyo cuando lo necesites. Vos decidís qué contás y con quién.
[ Pedir apoyo ] → Pedir apoyo
Lo que pediste
[ Compras y trámites en la calle · Organización de ejemplo · Esperando respuesta ] → Mi pedido de apoyo
Solo lo ves vos.
Quién ofrece apoyo en Capital
Centro de jubilados de ejemplo
Compañía y participación · en su sede
No toma más por ahora
Desde el 2 dic
Organización de ejemplo
Compras y trámites · va a tu casa
Recibe pedidos
Desde el 20 nov
Taller de ejemplo
Apoyo en el trabajo · por internet
En pausa
Desde el 3 nov
De la más nueva a la más vieja. No es un ranking. Cómo está lo dice cada organización.
Esto no es para urgencias. Si hay peligro, llamá al número de emergencias.
[ Mis horas · Las que diste y las que recibiste ] → Mis horas
[ Lo que sé hacer · Para dar una mano ] → Lo que sé hacer
[ Mi organización ofrece apoyo · Contestar pedidos y decir cómo están ] → Mi organización ofrece apoyo

(en un lugar donde no está activo)
[ Más ] → Más
Cuidados
Acá todavía no está activo.
Se activa cuando el lugar tiene quien lo sostenga. La decisión y el motivo se pueden leer.
[ Quién cuida este lugar ] → Quién lo cuida
[ Contar lo que sé hacer ] → Lo que sé hacer
```

### Pedir apoyo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-pedirapoyo)

**Para qué:** pedir apoyo contando solo lo necesario.

**Cómo se comporta:**

- No pregunta diagnósticos ni datos de salud, y lo dice antes del campo.
- La lista de organizaciones trae solo las que reciben pedidos y ofrecen eso.
- La casilla dice que la decisión es de la persona, sola o acompañada. No viene marcada.

**Aceptación:**

- Un texto con un nombre, un DNI o un teléfono no se envía.
- El pedido solo suma en los totales del lugar, y desde 5 personas.

**Textos, en orden:**

```text
[ Cuidados ] → Cuidados
Pedir apoyo
Contás lo que querés contar. No pedimos diagnósticos.
¿Qué te serviría?
( ) Apoyo en el trabajo
( ) Apoyo para estudiar
( ) Compañía y participación
( ) Compras y trámites en la calle
( ) Comunicación con apoyo
( ) Cuidado de niños
( ) Ir y venir
( ) Tareas de la casa
( ) Trámites por internet
( ) Viajar con alguien
¿A quién se lo pedís?
(lista: Elegí / Organización de ejemplo)
¿Cómo preferís que sea?
( ) En mi casa
( ) En otro lugar
( ) Por teléfono o internet
Contá un poco más (opcional)
No escribas nombres, teléfonos, DNI ni datos de salud.
(campo)
[ ] Es mi decisión, o la tomé con alguien de mi confianza que me acompaña.
[ Enviar el pedido ]
No se publica. Solo cuenta en los totales del lugar, y desde 5 personas.

(si falta algo o hay un error, uno por vez)
Elegí qué te serviría.
Elegí a quién se lo pedís.
Elegí cómo preferís que sea.
Marcá la casilla para poder enviarlo.
Parece que hay un teléfono, un DNI o un correo. Sacalo y probá de nuevo.

(al enviar)
[ Cuidados ] → Cuidados
✓ Pedido enviado.
Empieza cuando la organización también acepta.
[ Ver cómo va ] → Mi pedido de apoyo
```

### Mi pedido de apoyo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-vinculo)

**Para qué:** ver cómo va un apoyo y decidir si sigue.

**Cómo se comporta:**

- Empieza cuando aceptan las dos partes. La persona puede terminarlo cuando quiera, sin dar motivos.
- Al mes pide una revisión. Sin esa revisión, las horas de quien acompaña no se suman.
- Lo que se cuenta lo lee la organización y no se publica.
- Con el apoyo activo se ve el teléfono de la organización. Cuando termina, deja de mostrarse.

**Aceptación:**

- Retirar el pedido antes de que lo acepten no deja nada a la vista.
- La organización no puede aceptar en nombre de la persona ni impedirle terminar.

**Textos, en orden:**

```text
[ Cuidados ] → Cuidados
Mi pedido de apoyo
Compras y trámites · Organización de ejemplo
Esperando respuesta
Empieza cuando la organización también acepta. Nadie puede aceptar por vos.
Cómo va
- ✓ Lo pediste · Listo
- ● La organización acepta · Ahora
- ○ Empieza el apoyo · Falta
- ○ Se revisa al mes · Falta
[ Retirar el pedido ]

(si falta algo o hay un error, uno por vez)
Elegí una opción.

(al tocar «Retirar el pedido»)
Retirado
Retiraste el pedido. No queda a la vista de nadie.
- ○ La organización acepta · No sigue
- ○ Empieza el apoyo · No sigue
- ○ Se revisa al mes · No sigue
[ Volver a Cuidados ] → Cuidados

(con las dos partes de acuerdo)
Activo
Las dos partes aceptaron el 10 dic.
- ✓ La organización acepta · Listo
- ✓ Empieza el apoyo · Listo
- ● Se revisa al mes · Ahora
Para organizarse
Teléfono de la organización | 264 [número]
[ Llamar ]
[ Copiar ]
Lo ves porque la organización aceptó. Cuando termina el apoyo, deja de mostrarse. Tu número no lo damos: lo ve solo si llamás.
8 horas de apoyo este mes.
Se anotan en «Mis horas» de quien te acompaña.
[ Contar cómo me fue ]
[ Terminar el apoyo ]

(al tocar «Contar cómo me fue», o a los 30 días)
Para revisar
Pasaron 30 días. Contá cómo va y decidí si sigue.
¿Cómo te fue?
( ) Me sirvió
( ) Me sirvió en parte
( ) No me sirvió
( ) Prefiero no decirlo
Contalo con tus palabras (opcional)
Lo lee la organización. No se publica.
(campo)
[ Enviar y seguir ]
[ Enviar y terminar ]

(al tocar «Terminar el apoyo»)
[ Cuidados ] → Cuidados
Mi pedido de apoyo
Compras y trámites · Organización de ejemplo
Terminado
Lo terminaste. No queda a la vista de nadie.
Cómo va
- ✓ Lo pediste · Listo
- ✓ La organización acepta · Listo
- ✓ Empieza el apoyo · Listo
- ✓ Se revisa al mes · Listo
[ Volver a Cuidados ] → Cuidados

(si la organización no puede)
No pueden ahora
Motivo: ya tienen todos los lugares ocupados.
- ○ La organización acepta · No sigue
- ○ Empieza el apoyo · No sigue
- ○ Se revisa al mes · No sigue
Podés pedírselo a otra organización.
[ Pedir de nuevo ] → Pedir apoyo
```

### Mi organización ofrece apoyo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-ofrecerapoyo)

**Para qué:** contestar pedidos de apoyo y decir cómo está la organización.

**Cómo se comporta:**

- El alias de quien pide se ve recién al aceptar.
- «No podemos» lleva un motivo elegido de una lista.
- Para recibir pedidos, la organización carga un teléfono. Lo ve solo la persona a la que le aceptó el pedido.
- El estado de hoy se ve enseguida en «Cuidados».

**Aceptación:**

- La organización nunca ve un diagnóstico, un teléfono ni un correo.
- La cantidad de apoyos en marcha se publica desde 5.

**Textos, en orden:**

```text
[ Cuidados ] → Cuidados
Mi organización
Organización de ejemplo
Pedidos para contestar
14 dic · en su casa
Compras y trámites en la calle. «Necesito que alguien me acompañe al banco.»
[ Aceptar ]
[ No podemos ]
Ves su alias recién cuando aceptás. Nunca un diagnóstico ni un teléfono.
Qué ofrecemos
Compras y trámites · va a la casa
¿Cómo estamos hoy?
[ Recibe pedidos ]
[ No toma más ]
[ En pausa ]
Aparece en la lista y le pueden pedir.
Cuántas personas podemos acompañar
(campo: número)
Teléfono de la organización
No se publica. Lo ve solo la persona a la que le aceptaron el pedido, hasta que termina el apoyo.
(campo)
[ Guardar ]
Apoyos en marcha
Pocos todavía para mostrar una cifra.
La cantidad se publica desde 5.

(si falta algo o hay un error, uno por vez)
Para recibir pedidos, cargá un teléfono.

(al tocar «Aceptar»)
✓ Aceptaste. Esa persona ya ve el teléfono de la organización para arreglar el día.

(al tocar «No podemos»)
¿Por qué?
[ No tenemos lugar ]
[ No llegamos a esa zona ]
[ No hacemos eso ]

(al elegir el motivo)
✓ Le avisamos que no pueden, con el motivo.

(al tocar «No toma más»)
Aparece en la lista, pero no le pueden pedir.

(al tocar «En pausa»)
Aparece como «En pausa».

(al tocar «Guardar»)
✓ Guardado. Ya se ve en Cuidados.
```

### Mis horas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-mishoras)

**Para qué:** ver las horas que uno tiene y de dónde salieron.

**Cómo se comporta:**

- El saldo lo ve solo la propia persona. Se pueden juntar hasta 200.
- Lo que no se sumó también aparece, con el motivo.
- Antes de aceptar un pedido, la pantalla avisa que la otra parte va a ver el teléfono.
- Se suma con un apoyo aceptado y revisado, o cuando otra persona pasa horas suyas. Por ahora ninguna otra actividad crea horas nuevas.

**Aceptación:**

- El saldo es siempre la suma de los movimientos.
- Una hora vale lo mismo en cualquier actividad.
- El saldo no puede quedar por debajo de cero.

**Textos, en orden:**

```text
[ Más ] → Más
Mis horas
Una hora vale una hora, sea de lo que sea. No se cambian por plata.
Tenés
6
horas para usar
Solo lo ves vos. Se pueden juntar hasta 200.
[ Usar mis horas ] → Cambiar por horas
[ Ofrecer lo que sé hacer ] → Lo que sé hacer
Para contestar
Centro vecinal de ejemplo te pide 2 horas de huerta, el sábado a la mañana.
Si aceptás y se hace, sumás 2 horas. Al aceptar, ve el teléfono que cargaste para que te llamen.
[ Aceptar ]
[ No puedo ]
Movimientos
Acompañamiento a hacer compras · 5 dic · Diste | +3 h
Arreglo de una silla · 3 dic · Usaste, con el Taller de ejemplo | −2 h
Acompañamiento sin revisar · 1 dic · No se sumó: faltaba la revisión del mes | 0 h
Clase de apoyo · 24 nov · Diste | +5 h
Lo que no se sumó también se ve, con el motivo.
Cómo se suman
De dos formas: con un apoyo aceptado por las dos partes y revisado al mes, o cuando hacés algo y la otra persona te pasa horas suyas.

(al tocar «Aceptar»)
✓ Aceptaste. Ya ven tu teléfono para arreglar el día. Las 2 horas se suman cuando se haga.

(al tocar «No puedo»)
✓ Le avisamos que no podés.
```

### Lo que sé hacer

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-fortalezas)

**Para qué:** contar lo que uno sabe hacer y ofrecer algo por horas.

**Cómo se comporta:**

- Viene en «Solo yo». Compartirlo es una decisión de la persona.
- Lo que ayuda a participar es opcional y lo ve solo la propia persona.
- Una oferta se puede pausar sin borrarla.
- Para ofrecer algo por horas, la persona carga un teléfono. Lo ve solo quien tiene el pedido aceptado, hasta que se hace.

**Aceptación:**

- Con «Solo yo» el servidor no lo manda a nadie más.
- El teléfono no aparece en la oferta ni en ninguna lista.
- No se piden títulos ni certificados.

**Textos, en orden:**

```text
[ Mis horas ] → Mis horas
Lo que sé hacer
Empezamos por lo que sabés, no por lo que te falta.
Marcá lo que quieras compartir
[ ] Arte y cultura
[ ] Cocina y alimentos
[ ] Comunicación y difusión
[ ] Cuidado de personas
[ ] Deporte y recreación
[ ] Enseñanza y tutoría
[ ] Huerta y ambiente
[ ] Informática y mundo digital
[ ] Oficios y trabajos manuales
[ ] Organización y gestión
¿Quién lo puede ver?
( ) Solo yo (viene elegida)
( ) La gente de mi barrio
( ) Cualquiera
[ Qué me ayuda a participar (opcional) ]
[ Guardar ]
Ofrecer algo puntual
¿Qué ofrecés?
(campo)
Ej.: un taller de huerta.
¿Cuántas horas?
(lista: 1 hora / 2 horas / … / 8 horas)
¿Cómo?
( ) En persona
( ) Por internet
( ) De las dos formas
¿A qué teléfono te llaman?
No se publica. Lo ve solo quien tiene el pedido aceptado, hasta que se hace.
(campo)
[ Ofrecer por horas ]
No pedimos títulos ni certificados.
[ Si lo hacés por plata, sumá tu oficio al mercado ] → Sumar un comercio o un oficio

(si falta algo o hay un error, uno por vez)
Marcá al menos una cosa.
Decí qué ofrecés.
Poné un teléfono, para que puedan arreglar el día con vos.

(al guardar)
✓ Guardado. Lo podés cambiar o pausar cuando quieras.

(al abrir «Qué me ayuda a participar (opcional)»)
Por ejemplo, que me avisen con tiempo o que haya rampa. Lo ves solo vos, salvo que digas otra cosa.
Contalo con tus palabras
(campo)

(al tocar «Ofrecer por horas», con todo completo)
✓ Ya se puede pedir
{qué ofrecés} · 1 hora
[ Pausar ]
[ Ofrecer otra cosa ]
```

## 3. Qué falta antes de programarlas

- **El teléfono de quien ofrece.** Hoy el servidor no lo guarda: ver `FICHAS_PANTALLAS_MERCADO.md` §3. Hasta que esté, no se programan los apoyos fuera de la sede de la organización ni los cambios por horas.
- Que las rutas de cuidados, horas y fortalezas acepten los 19 departamentos. Hoy aceptan Capital, Caucete e Iglesia.
- Las rutas del servidor para leer el propio pedido de apoyo y sus pasos, retirarlo, contestar con un motivo y terminar un apoyo. Hoy se puede pedir, proponer, aceptar y evaluar.
- Decidir si otras actividades, además de los apoyos, van a crear horas nuevas. Hoy el servidor no lo permite.
- La activación en cada lugar, desde «Funciones por lugar» de `FICHAS_PANTALLAS_CUENTA_Y_GESTION.md`.
- Que una persona de cada organización pruebe estas pantallas antes de abrirlas.
