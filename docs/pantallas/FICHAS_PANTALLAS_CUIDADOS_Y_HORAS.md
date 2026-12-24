# Fichas de las pantallas de cuidados y horas

Estado: pantallas aprobadas por la DH el 23-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construye en la Ola 5.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 10 pantallas. Parten de `ESPECIFICACION_PANTALLAS_M3_M4_M5.md`, que conserva las decisiones de origen y los contratos. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- La decisión es de la persona, sola o con quien elija que la acompañe. Nadie pide ni termina un apoyo en su nombre.
- No se preguntan diagnósticos, medicación ni datos de salud, y se dice antes de cada campo.
- Lo que pide una persona lo ve solo ella. Suma en los totales del lugar, desde 5 personas.
- Los apoyos los ofrecen organizaciones, no personas sueltas.
- **Decisión de la DH del 23-dic-2026: con el pedido aceptado se ve el teléfono de quien ofrece.** Lo cargan la organización que da apoyo y quien ofrece algo por horas. Lo ve solo quien tiene el pedido aceptado, y deja de verse cuando termina o se cancela. La plataforma no muestra nunca el teléfono de quien pide. Si llama, su número lo va a ver quien atiende, y la pantalla se lo dice antes.
- Una hora vale una hora, sea de lo que sea. No se cambia por plata, no paga interés y se pueden juntar hasta 200.
- No se elige a nadie por puntaje y no hay comentarios públicos.
- Las horas de un cambio pasan cuando las dos partes dicen que se hizo. Las de un apoyo se suman con la revisión del mes hecha de los dos lados.
- En el fondo de horas decide una persona referente, nunca un programa. Sigue las reglas de ADR-057 y ADR-073.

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
- Quien acompaña llega desde acá al apoyo que da.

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
[ El apoyo que doy · Anotar horas, pausar o dejar ] → El apoyo que doy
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
- Lleva a los apoyos en marcha.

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
[ Ver los apoyos en marcha ] → Apoyos en marcha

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
- Lleva al fondo del barrio, y cada pedido contestado abre cómo sigue.
- Lleva a «El apoyo que doy», para anotar las horas de un apoyo en marcha.
- Lleva a «Mi hogar», para compartir horas en la misma casa.
- Lleva a «Lo que ya cuidé», para mostrar las horas al cobrar por cuidar.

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
[ El apoyo que doy ] → El apoyo que doy
[ Dar horas al fondo del barrio ] → Fondo de horas
[ Lo que ya cuidé ] → Lo que ya cuidé
[ Compartir horas en mi hogar ] → Mi hogar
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
[ Ver cómo sigue ] → Un cambio por horas

(al tocar «No puedo»)
✓ Le avisamos que no podés.
[ Ver cómo sigue ] → Un cambio por horas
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

### Apoyos en marcha

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-apoyos)

**Para qué:** llevar los apoyos en marcha y no dejar ninguno sin revisar.

**Cómo se comporta:**

- Primero lo que está atrasado, después lo que vence antes.
- La revisión del mes se hace de los dos lados: la organización y la persona.
- Quien acompaña es alguien de la organización y empieza cuando dice que sí.
- Las horas las anota quien acompaña y se suman con la revisión hecha.

**Aceptación:**

- No hay campos de salud, y la pantalla pide no escribirlos.
- Lo que contó la persona lo lee solo la organización que la acompaña.
- Si la revisión dice «Termina», se avisa a las dos personas y los teléfonos dejan de verse.

**Textos, en orden:**

```text
[ Mi organización ofrece apoyo ] → Mi organización ofrece apoyo
Apoyos en marcha
Organización de ejemplo. Primero lo que está atrasado.
La revisión venció el 12 dic
Compañía por la tarde
Con pino_ejemplo
Acompaña: lector_ejemplo
5 horas en noviembre
[ Hacer la revisión del mes ]
[ Cambiar quién acompaña ]
La revisión vence el 5 ene
Compras y trámites
Con lila_ejemplo
Acompaña: taller_centro
8 horas en diciembre
[ Hacer la revisión del mes ]
[ Cambiar quién acompaña ]
Falta elegir quién acompaña
Acompañar a un turno médico
Con sol_ejemplo
Empieza el 28 dic
[ Elegir quién acompaña ]
Cómo se cuentan las horas
Las anota quien acompaña. Se suman cuando la revisión del mes está hecha de los dos lados: la de ustedes y la de la persona.

(si falta algo o hay un error, uno por vez)
Elegí cómo sigue.
Elegí a una persona.

(al tocar «Elegir quién acompaña»)
[ Mi organización ofrece apoyo ] → Mi organización ofrece apoyo
¿Quién acompaña?
Acompañar a un turno médico · sol_ejemplo
De la organización
( ) taller_centro
( ) lector_ejemplo
( ) huerta_ejemplo
Le va a llegar la propuesta. Empieza cuando dice que sí.
[ Proponérselo ]
[ Volver ]
[ Sumar a alguien a la organización ] → La gente de la organización

(al tocar «Proponérselo»)
[ Mi organización ofrece apoyo ] → Mi organización ofrece apoyo
✓ Propuesta enviada.
[ Volver a los apoyos ]

(al tocar «Hacer la revisión del mes»)
[ Mi organización ofrece apoyo ] → Mi organización ofrece apoyo
La revisión del mes
Compañía por la tarde · pino_ejemplo
Lo que contó la persona
«Me sirve. Preferiría que fuera a la mañana.»
Lo escribió el 14 dic. No se publica.
¿Cómo sigue?
( ) Sigue igual
( ) Hay que cambiar algo
( ) Termina
Contalo (opcional)
Sin nombres ni datos de salud.
(campo)
[ Guardar la revisión ]
[ Volver ]

(al guardar la revisión, si hay que cambiar algo)
✓ Revisión guardada. Arreglen el cambio con la persona.
[ Volver a los apoyos ]

(al guardar la revisión, si termina)
✓ El apoyo termina. Le avisamos a la persona y a quien la acompaña.
[ Volver a los apoyos ]

(la que ya está hecha se ve así)
Revisión hecha
[ Corregir la revisión ]

(la que se propuso se ve así)
Se lo propusiste
Acompaña: falta que diga que sí
```

### El apoyo que doy

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-doyapoyo)

**Para qué:** aceptar un apoyo, anotar las horas y poder parar.

**Cómo se comporta:**

- Antes de aceptar se ve qué, cuándo y hasta cuándo.
- Con el apoyo aceptado se ve el teléfono de la organización, no el de la persona.
- Lo anotado dice «sin sumar todavía» hasta que la revisión esté hecha.
- Se puede pausar o dejar sin dar un motivo.

**Aceptación:**

- Las horas de un día no se anotan dos veces.
- Lo que ya se anotó se suma aunque la persona deje.
- Los tres consejos de cuidado, con el 911, están siempre a la vista.

**Textos, en orden:**

```text
[ Mis horas ] → Mis horas
El apoyo que doy
Compras y trámites · con Organización de ejemplo
Falta que contestes
Te lo proponen
Qué | acompañar al banco y a hacer compras
Cuándo | martes, de 10 a 12
Hasta | cuando quieran las dos partes
Una hora que das es una hora que después podés usar.
[ Acepto ]
[ No puedo ]

(si falta algo o hay un error, uno por vez)
Poné qué día fue.

(al tocar «Acepto»)
[ Mis horas ] → Mis horas
El apoyo que doy
Compras y trámites · con Organización de ejemplo
En marcha
Teléfono de la organización | 264 [número]
[ Llamar ]
[ Copiar ]
Para avisar si no llegás o si pasa algo.
Anotar horas
¿Qué día?
(campo: fecha)
¿Cuántas horas?
[ Uno menos ]
1
[ Uno más ]
¿Qué hicieron?
[ Compras ]
[ Trámites ]
[ Compañía ]
[ Anotar ]
Este mes
mar 15 dic | 2 h
mar 8 dic | 3 h
mar 1 dic | 3 h
Sin sumar todavía: falta la revisión, que vence el 5 ene.
Si algo no está bien
- Si hay peligro ahora, llamá al 911.
- Si notás que la persona necesita otra cosa, decíselo a la organización.
- No manejes su plata ni guardes sus claves.
¿Necesitás parar?
Podés pausar o dejar cuando quieras. La organización busca a otra persona.
[ Hacer una pausa ]
[ Dejar de acompañar ]

(al anotar un día)
✓ Anotado: 10 dic, 1 h.
Se suma cuando esté hecha la revisión del mes.
[ Anotar otro día ]

(al tocar «No puedo»)
[ Mis horas ] → Mis horas
El apoyo que doy
Compras y trámites · con Organización de ejemplo
Dijiste que no
✓ Le avisamos que no podés.
[ Ver mis horas ] → Mis horas

(al tocar «Llamar»)
Se abre la llamada en tu teléfono.

(al tocar «Copiar»)
✓ Número copiado.

(al tocar «Hacer una pausa»)
✓ En pausa. Le avisamos a la organización.
[ Volver ]

(al tocar «Dejar de acompañar»)
[ Mis horas ] → Mis horas
El apoyo que doy
Compras y trámites · con Organización de ejemplo
Terminado
✓ Gracias por lo que diste.
Lo que anotaste se suma igual, con la revisión del mes.
[ Ver mis horas ] → Mis horas
```

### Un cambio por horas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-cambio)

**Para qué:** contestar un pedido de horas y cerrarlo de acuerdo.

**Cómo se comporta:**

- Antes de aceptar, la pantalla avisa que la otra parte va a ver el teléfono.
- Las horas pasan cuando las dos partes dicen que se hizo.
- Si no coinciden, se arregla otro día, se deja sin efecto o lo mira una persona.

**Aceptación:**

- Con una sola parte que confirma no se mueve ninguna hora.
- Si queda sin efecto, nadie pierde horas.
- El teléfono deja de verse cuando termina.

**Textos, en orden:**

```text
[ Mis horas ] → Mis horas
Huerta, 2 horas
Te lo pide el Centro vecinal de ejemplo
Falta que contestes
Cuándo | sábado 19 dic, a la mañana
Dónde | centro vecinal, Concepción
Sumás | 2 horas
¿Podés?
Al aceptar, ve el teléfono que cargaste para llamarte. Las horas pasan recién cuando se hizo.
[ Aceptar ]
[ No puedo ]

(al tocar «Aceptar»)
Aceptado
Aceptado
Te van a llamar para arreglar la hora. Tu teléfono deja de verse cuando termina.
[ Ya se hizo ]
[ No se hizo ]

(al tocar «No puedo»)
Dijiste que no
✓ Le avisamos que no podés.
Si no podés por un tiempo, poné lo que ofrecés en pausa.
[ Pausar lo que ofrezco ] → Lo que sé hacer

(al tocar «Ya se hizo»)
Falta la otra parte
Falta que lo diga la otra parte
Las horas pasan cuando las dos partes dicen que se hizo. Si en 7 días no contesta, le avisamos de nuevo.

(al tocar «No se hizo»)
No se hizo
No se hizo
No pasa ninguna hora. ¿Qué preferís?
[ Arreglar otro día ]
[ Dejarlo sin efecto ]
[ No es así: sí se hizo ]

(cuando las dos partes dijeron que se hizo)
Terminado
✓ Se sumaron 2 horas.
Ahora tenés 8.
[ Usar mis horas ] → Cambiar por horas
[ Ver mis horas ] → Mis horas

(al tocar «Dejarlo sin efecto»)
✓ Quedó sin efecto. Nadie pierde horas.
[ Ver mis horas ] → Mis horas

(al tocar «No es así: sí se hizo»)
✓ Lo mira una persona. Te contestan en «Avisos para mí».
[ Ver mis horas ] → Mis horas
```

### Fondo de horas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola5-fondo)

**Para qué:** dar horas al barrio o pedirlas cuando todavía no se pueden devolver.

**Cómo se comporta:**

- Dar horas las descuenta de la cuenta propia, y no vuelven.
- Lo que se pide lo decide una persona referente con las reglas a la vista. Nunca un programa.
- Las reglas las cambia el barrio en asamblea y dicen qué versión son.
- Si no quedan horas, lo dice.
- Lleva a «La comisión de horas», donde están quienes cuidan las reglas y lo que resolvieron.

**Aceptación:**

- Se cuentan horas, nunca personas ni para quién fueron.
- No se pueden dar más horas que las que uno tiene ni sacar más que las que hay.
- No se muestra quién dio ni quién pidió.

**Textos, en orden:**

```text
[ Mis horas ] → Mis horas
Fondo de horas
Horas que da la gente para quien necesita una mano y todavía no puede devolverla.
En Centro
15 horas disponibles
Entraron | 46 horas
Se usaron | 31 horas
Se cuentan horas, nunca personas ni para quién fueron.
Dar horas
Tenés 6 horas para usar.
¿Cuántas das?
[ Uno menos ]
1
[ Uno más ]
[ Darlas al fondo ]
No vuelven a tu cuenta. No se muestra quién las dio.
Pedir horas
Lo decide un referente, con las reglas a la vista. Nunca un programa.
¿Para qué?
[ Cuidar a alguien ]
[ Un arreglo en casa ]
[ Un trámite ]
[ Otra cosa ]
¿Cuántas te servirían?
[ Uno menos ]
2
[ Uno más ]
[ Pedirlas ]
El referente ve tu alias. Afuera no se muestra nada.
Las reglas
- Las horas se dan porque uno quiere.
- Van a quien todavía no puede devolverlas.
- Decide una persona referente. Queda anotado cuándo y por qué.
- Si no alcanzan, se dice que se terminaron.
Versión 1. Las cambia el barrio, en asamblea.
[ Ver qué se está decidiendo ] → Decidir juntos
[ La comisión de horas ] → La comisión de horas

(si falta algo o hay un error, uno por vez)
Elegí para qué.

(al tocar «Pedirlas»)
- ✓ Lo pediste · Listo · hoy
- ● Lo mira un referente · Ahora · te contesta en «Avisos para mí»
- ○ Se arregla quién te ayuda · Falta
[ Retirar el pedido ]

(al tocar «Darlas al fondo»)
16 horas disponibles
Entraron | 47 horas
✓ Diste 1 hora. Gracias.
[ Ver mis horas ] → Mis horas

(si no quedan horas)
0 horas disponibles
Entraron | 31 horas
No quedan horas. Que falten también es un dato: muestra lo que necesita el lugar.
```

## 3. Qué falta antes de programarlas

- **El teléfono de quien ofrece.** Hoy el servidor no lo guarda: ver `FICHAS_PANTALLAS_MERCADO.md` §3. Hasta que esté, no se programan los apoyos fuera de la sede de la organización ni los cambios por horas.
- Que los resúmenes de cuidados y de horas cubran los 19 departamentos. Las rutas para cargar ya los aceptan. Los resúmenes (`/api/cuidados/indice` y `/api/reciprocidad/saldos/resumen`) todavía recorren solo Capital, Caucete e Iglesia.
- **Un cambio respecto de hoy: quién asigna horas del fondo.** `POST /api/voluntariado/fondo/asignaciones` lo puede usar cualquier cuenta, y el referente es un texto que escribe quien la carga. Falta que el servidor compruebe que esa cuenta es de un referente de ese lugar.
- **Un cambio respecto de hoy: dar horas al fondo.** `POST /api/voluntariado/fondo/horas` suma las horas al fondo sin mirar si la persona las tiene ni descontárselas.
- **Un cambio respecto de hoy: la revisión del mes.** El servidor guarda una sola evaluación por apoyo y la acepta de cualquier cuenta. Hacen falta dos, la de la organización y la de la persona, y comprobar que cada una sea parte.
- Las rutas del servidor para pedir horas al fondo, para anotar las horas de un apoyo, para pausarlo o dejarlo y para elegir quién acompaña. Hoy no existen.
- Las rutas del servidor para leer el propio pedido de apoyo y sus pasos, retirarlo, contestar con un motivo y terminar un apoyo. Hoy se puede pedir, proponer, aceptar y evaluar.
- Decidir si otras actividades, además de los apoyos, van a crear horas nuevas. Hoy el servidor no lo permite.
- La activación en cada lugar, desde «Funciones por lugar» de `FICHAS_PANTALLAS_CUENTA_Y_GESTION.md`.
- Que una persona de cada organización pruebe estas pantallas antes de abrirlas.
