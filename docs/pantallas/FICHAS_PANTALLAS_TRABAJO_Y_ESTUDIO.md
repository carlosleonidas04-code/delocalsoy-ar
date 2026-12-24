# Fichas de las pantallas de trabajo y estudio

Estado: pantallas aprobadas por la DH el 23-dic-2026, y las tres del módulo Social el 24-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Se construyen después de Organizaciones, en la Ola 5. «Cursos y recorridos» y la lista de prácticas ya tienen sus datos en el servidor y pueden ir antes.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 12 pantallas. No tienen documento de origen. Parten de lo que ya hace el servidor: `/api/apoyo-laboral` (ADR-059), los talleres de tránsito, `/api/pps`, `/api/practicas`, `/api/curricular` (ADR-082 y ADR-083) y `/api/portafolios` (ADR-069).

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- En el trabajo con apoyo, solo la persona dice en qué etapa está. Quien acompaña no la cambia.
- Seguir con apoyo siempre vale lo mismo que seguir por cuenta propia.
- No se piden diagnósticos ni certificados, y se dice en la pantalla.
- No se publica quién busca trabajo ni quién trabaja con apoyo. Se cuenta en total, por lugar y desde 5 personas.
- Un taller sin un plan escrito para pasar a un trabajo lo dice.
- No hay inscripción, notas ni puntajes.
- El portafolio nace cerrado. Se puede mostrar desde 5 cosas, con un alias al azar.
- El camino para vivir de lo que uno sabe, lo que sabe hacer el lugar y el trabajo entre varios son parte del módulo Social: valen también las reglas de `FICHAS_PANTALLAS_SOCIAL.md`.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Trabajo y estudio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-inicio)

**Para qué:** elegir un camino: trabajar, aprender o practicar.

**Cómo se comporta:**

- Junta lo que ya existe, separado en trabajo y estudio.
- Quien trabaja por su cuenta va al mercado.
- «Vivir de lo que sabés» junta el camino paso a paso, lo que sabe hacer el lugar y el trabajo entre varios.

**Aceptación:**

- Se ve sin cuenta.
- No hay notas ni puntajes, y no se publica quién busca trabajo.

**Textos, en orden:**

```text
[ Más ] → Más
Trabajo y estudio
Caminos para aprender, practicar y trabajar cerca.
Trabajo
[ Mi trabajo con apoyo · Para sostenerlo con alguien al lado ] → Mi trabajo con apoyo
[ Talleres hacia un trabajo · Los que tienen un plan escrito y los que no ] → Talleres hacia un trabajo
[ Acompaño a alguien · Si sos quien ayuda en el trabajo ] → Acompaño a alguien
Estudio
[ Cursos y recorridos · Qué se enseña y para qué sirve ] → Cursos y recorridos
[ Prácticas · Proyectos de estudiantes en el territorio ] → Prácticas
[ Mi portafolio · Lo que hiciste, para mostrarlo si querés ] → Mi portafolio
Vivir de lo que sabés
[ De aprender a vivir de eso · Tu camino, paso a paso ] → De aprender a vivir de eso
[ Lo que sabe hacer este lugar · Y lo que se pide y no se consigue ] → Lo que sabe hacer este lugar
[ Trabajar entre varios · Armar un grupo y repartir claro ] → Trabajar entre varios
Si trabajás por tu cuenta
Podés sumar tu oficio al mercado o dar una clase.
[ Sumar mi oficio ] → Sumar un comercio o un oficio
[ Ver oficios y clases ] → Oficios y servicios
No ponemos notas ni puntajes a nadie. No publicamos quién busca trabajo.
```

### De aprender a vivir de eso

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-camino)

**Para qué:** acompañar a alguien desde lo que sabe hasta poder vivir de eso.

**Cómo se comporta:**

- Son seis pasos. Cada uno abre pantallas que ya existen: fortalezas, talleres, práctica, herramientas, venta y papeles.
- Arranca en el paso que corresponde según lo que la persona dice: quiere aprender, ya sabe o ya vendió.
- Los pasos los marca la persona, y puede volver a uno anterior.
- **Regla ratificada por la DH (24-dic-2026):** a los seis meses se pregunta si sigue vendiendo. Si no, o a veces, muestra dónde encontrar ayuda.

**Aceptación:**

- Lo ve solo la propia persona. Quien la acompaña ve en qué paso está, y nada más, si la persona lo marca.
- No es una inscripción, no da certificados y no promete ingresos.
- La respuesta de los seis meses es opcional y se cuenta sin nombre, desde 5 personas.
- Ningún paso se marca solo.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
De aprender a vivir de eso
Un camino tuyo, paso a paso.
¿De qué te gustaría vivir?
( ) Panificación
( ) Costura
( ) Huerta y plantines
( ) Otra cosa
¿Dónde estás hoy?
[ Quiero aprender ]
[ Ya sé hacerlo ]
[ Ya vendí algo ]
[ Armar mi camino ]
Lo ves solo vos. No es una inscripción ni un compromiso.

(si falta algo o hay un error, uno por vez)
Elegí algo.
Decí qué es.

(al armar el camino)
Panificación
Tu camino. Lo ves solo vos.
Vas 0 de 6.
1. Contar qué sabés | Ahora
Marcás tus fortalezas. Es para vos.
[ Marcar lo que sé ] → Lo que sé hacer
[ Ya lo hice ]
2. Aprender lo que falta | Falta
Un taller o un curso, a tu ritmo.
3. Practicar con alguien | Falta
En un trabajo de verdad, con alguien al lado.
4. Conseguir las herramientas | Falta
Prestadas, alquiladas o en grupo.
5. Hacer la primera venta | Falta
A un vecino o a una institución.
6. Sostenerlo | Falta
Con los papeles al día y sin hacerlo solo.
¿Alguien te acompaña?
Puede ver en qué paso estás. Nada más.
[ ] Mostrárselo a quien me acompaña
[ Cambiar de oficio ]

(al marcar que se lo muestra a quien acompaña)
[ Elegir quién ] → Mi trabajo con apoyo

(al terminar el primer paso)
Vas 1 de 6.
1. Contar qué sabés | ✓ Hecho
[ Volver a este paso ]
2. Aprender lo que falta | Ahora
[ Ver talleres ] → Talleres hacia un trabajo
[ Ver cursos ] → Cursos y recorridos

(al elegir «Otra cosa»)
¿Qué es?
(campo)

(al terminar el segundo)
Vas 2 de 6.
2. Aprender lo que falta | ✓ Hecho
[ Volver a este paso ]
3. Practicar con alguien | Ahora
[ Buscar con quién practicar ] → Mi trabajo con apoyo
[ Ver prácticas ] → Prácticas

(al terminar el tercero)
Vas 3 de 6.
3. Practicar con alguien | ✓ Hecho
[ Volver a este paso ]
4. Conseguir las herramientas | Ahora
[ Ver herramientas para alquilar ] → Oficios y servicios
[ Juntarme con otros ] → Trabajar entre varios

(al terminar el sexto, y a los seis meses)
Panificación
Tu camino
✓ Hiciste los seis pasos.
Vivir de algo lleva tiempo. En seis meses te preguntamos cómo vas.
Pasaron seis meses. ¿Seguís vendiendo?
Sirve para saber si esto ayuda. Se cuenta sin tu nombre y desde 5 personas.
[ Sí ]
[ A veces ]
[ No ]
¿Le enseñarías a alguien?
[ Dar un taller ] → Mi taller
[ Enseñar por horas ] → Lo que sé hacer
[ Ver mi camino ]

(si contesta «A veces» o «No»)
✓ Gracias por contarlo.
[ Ver qué me puede ayudar ] → Ponerme en regla
[ Juntarme con otros ] → Trabajar entre varios

(al terminar el cuarto)
Vas 4 de 6.
4. Conseguir las herramientas | ✓ Hecho
[ Volver a este paso ]
5. Hacer la primera venta | Ahora
[ Publicar lo que ofrezco ] → Qué querés ofrecer
[ Ver qué piden las instituciones ] → Pedidos de instituciones

(al terminar el quinto)
Vas 5 de 6.
5. Hacer la primera venta | ✓ Hecho
[ Volver a este paso ]
6. Sostenerlo | Ahora
[ Ponerme en regla ] → Ponerme en regla
[ Comprar insumos en cantidad ] → Comprarle a otro del lugar
```

### Lo que sabe hacer este lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-capacidades)

**Para qué:** ver qué sabe hacer la gente del lugar y qué se pide sin que nadie lo ofrezca.

**Cómo se comporta:**

- Junta lo que cada persona contó de sus fortalezas, si quiso, con lo que piden vecinos e instituciones.
- Se filtra entre lo que hace falta y lo que hay para ofrecer.
- Desde cada una se puede aprender, ofrecerlo y cobrarlo, juntarse con otros o darlo por horas.

**Aceptación:**

- Se cuenta desde 5 personas. Con menos, lo dice y no muestra la cantidad (ADR-069).
- No se ve quiénes son.
- Un pedido se cuenta como «sin cubrir» solo si nadie lo tomó. No se estima.
- No se ordena a las personas ni se recomienda a nadie.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
Lo que sabe hacer este lugar
Y lo que se pide y no se consigue. Capital.
[ Todo ]
[ Hace falta ]
[ Hay para ofrecer ]
[ 2 pedidos sin cubrir · Cocina y alimentos · 14 personas lo saben hacer ]
[ 3 pedidos sin cubrir · Oficios y trabajos manuales · 9 personas lo saben hacer ]
[ Hay para ofrecer · Huerta y ambiente · 22 personas lo saben hacer ]
[ Menos de 5 personas · Informática y mundo digital · Todavía no se puede mostrar ]
De dónde sale
- De lo que cada persona dijo que sabe hacer, si quiso contarlo.
- De lo que piden vecinos e instituciones.
Se cuenta desde 5 personas. No se ve quiénes son.
[ Sumar lo que sé hacer ] → Lo que sé hacer
[ Ver lo que piden las instituciones ] → Pedidos de instituciones

(al abrir una que hace falta)
Cocina y alimentos
Capital
14
personas dicen que saben hacerlo
Se pide y no alcanza
Una escuela y el centro de jubilados piden viandas.
¿Lo querés aprender?
Taller | Taller de panificación
Dónde | en Capital
[ Armar mi camino ] → De aprender a vivir de eso
[ Ver los talleres ] → Talleres hacia un trabajo
¿Ya lo sabés hacer?
[ Ofrecerlo y cobrarlo ] → Sumar un comercio o un oficio
[ Juntarme con otros ] → Trabajar entre varios
[ Darlo por horas ] → Lo que sé hacer
[ Ver todo ]

(al abrir una que hay para ofrecer)
Hay para ofrecer
Hay plantines y verdura de más en diciembre.

(al abrir una con menos de 5 personas)
Todavía no se puede mostrar
Son menos de 5 personas y podría saberse quiénes son.
Si lo sabés hacer, sumate.
```

### Trabajar entre varios

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-grupo)

**Para qué:** tomar entre varios un trabajo que una persona sola no puede, con las cuentas claras.

**Cómo se comporta:**

- El acuerdo dice cómo se reparte, quién cobra y factura y cuánto se guarda.
- Primero se pagan los materiales, después se aparta lo que se guarda y el resto se reparte.
- Se reparte en partes iguales o según las horas de trabajo de cada persona. Esas horas de trabajo no son las horas para cuidarse.
- Con el grupo en marcha se puede publicar, tomar un pedido grande y comprar materiales entre varios.

**Aceptación:**

- **Regla ratificada por la DH (24-dic-2026):** el acuerdo vale cuando lo aceptan todas las personas. Para cambiarlo, también.
- La plataforma no recibe ni reparte la plata. Solo hace la cuenta.
- La suma de las partes, lo guardado y los materiales da siempre lo que entró. Si sobra un peso, va a la primera persona.
- No se guarda una cuenta con más gastos que ingresos.
- La cuenta la ven solo las personas del grupo, y cualquiera puede decir que no está de acuerdo.
- No crea una cooperativa ni una sociedad, y lo dice.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
Trabajar entre varios
Juntarse para llegar a más, con las cuentas claras.
Grupos que buscan gente
Costura de guardapolvos
Desamparados · 3 personas · buscan 1 con máquina
[ Me interesa ]
Para qué sirve
- Tomar pedidos grandes que una persona sola no puede.
- Compartir herramientas y comprar juntos.
- Dejar escrito cómo se reparte, antes de empezar.
[ Armar un grupo ]

(si falta algo o hay un error, uno por vez)
Elegí cómo reparten.
Elegí quién cobra y factura.
Poné cuánto les pagaron.
Decí qué van a hacer.
Gastaron más de lo que entró. Revisá los números.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.

(al tocar «Armar un grupo»)
Armar un grupo
Lo hablan antes, así no hay lío después.
¿Qué van a hacer?
(campo)
Ej.: viandas para escuelas.
¿Cómo reparten lo que entra?
( ) Partes iguales
( ) Según las horas de cada persona
¿Quién cobra y factura?
( ) Una persona, por todos
( ) Cada persona lo suyo
¿Cuánto guardan para herramientas y materiales?
[ Nada ]
[ 10% ]
[ 20% ]
[ Escribir el acuerdo ]
[ Volver ]
Esto no crea una cooperativa ni una sociedad. Es un acuerdo entre ustedes, a la vista del grupo.

(al tocar «Me interesa»)
[ ✓ Les avisamos. Tocá para retirarlo ]

(al escribir el acuerdo, hasta que acepten todos)
Viandas para escuelas
Falta que acepten
El acuerdo
Se reparte | partes iguales
Cobra y factura | una persona, por todos
Se guarda | 10% para herramientas
Primero se pagan | los materiales
Vale cuando aceptan todos. Para cambiarlo, también.
Quiénes son
vecino_ejemplo | vos
lila_ejemplo | aceptó
sol_ejemplo | falta que acepte
Le mandás el código 482 913 a cada persona. Entra con su cuenta.
Hasta que acepten todos no pueden publicar como grupo.

(cuando aceptaron todos)
Quiénes son
vecino_ejemplo | vos
lila_ejemplo | aceptó
sol_ejemplo | aceptó
[ Hacer una cuenta ]
Lo que sigue
[ Publicar una oferta ] → Cargar una oferta
[ Tomar un pedido grande ] → Pedidos de instituciones
[ Comprar materiales entre varios ] → Comprar entre varios
[ Qué papeles hacen falta ] → Ponerme en regla

(al tocar «Hacer una cuenta»)
Repartir un trabajo
Viandas para escuelas
¿Cuánto les pagaron?
(campo)
Sin puntos ni centavos.
¿Cuánto gastaron en materiales?
(campo)
Así se reparte
Entró | $ 0
Materiales | $ 0
Se guarda | $ 0
vecino_ejemplo | $ 0
lila_ejemplo | $ 0
sol_ejemplo | $ 0
Poné cuánto les pagaron y se calcula solo.
[ Guardar esta cuenta ]
[ Volver al grupo ]
La plataforma no recibe ni reparte la plata. Solo hace la cuenta.

(con lo que les pagaron escrito)
Entró | $ 120.000
Se guarda | $ 12.000
vecino_ejemplo | $ 36.000
lila_ejemplo | $ 36.000
sol_ejemplo | $ 36.000
En partes iguales. Si sobra un peso, va a la primera persona.

(al guardarla)
Repartir un trabajo
✓ Guardada. La ven los tres.
Si alguien no está de acuerdo, puede decirlo. Queda marcada hasta que se arregle.
[ Volver al grupo ]

(si reparten según las horas)
Horas de cada persona
vecino_ejemplo
[ Uno menos ]
4
[ Uno más ]

(si reparten según las horas, abajo de la cuenta)
Según las horas: 12 en total.
```

### Mi trabajo con apoyo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-apoyo)

**Para qué:** sostener un trabajo con alguien al lado y decidir uno mismo cada paso.

**Cómo se comporta:**

- La carga la propia persona, y solo ella mueve en qué está.
- Quien acompaña lo pide y empieza cuando la persona acepta. Puede ver la etapa y anotar las revisiones.
- Desde «Trabajo con acompañamiento» se sigue por cuenta propia o con apoyo siempre. Las dos valen lo mismo.
- Lo que hace falta se pide con opciones cerradas a quien acompaña.
- Se puede dejar de registrar cuando se quiera.

**Aceptación:**

- No se pide diagnóstico, certificado ni el nombre de nadie.
- Quien acompaña no puede cambiar la etapa, tampoco pidiéndoselo directo al servidor.
- La cantidad de personas se cuenta solo en total, por lugar y desde 5.
- El lugar de trabajo es un comercio u organización, nunca una persona.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
Mi trabajo con apoyo
Lo cargás vos y lo movés vos. Nadie decide por vos.
¿De qué es el trabajo?
(campo)
Ej.: ayudante de cocina. Sin el nombre de nadie.
¿Dónde? (opcional)
(campo)
Un comercio u organización, nunca una persona.
¿En qué estás?
( ) Me lo ofrecieron
( ) Estoy probando
( ) Trabajo con acompañamiento
[ Guardar ]
Hace falta una cuenta. No pedimos diagnóstico ni certificado.

(si falta algo o hay un error, uno por vez)
Poné de qué es el trabajo.
Elegí en qué estás.
Parece que hay un teléfono o un correo. Sacalo y probá de nuevo.
Elegí qué necesitás.

(al guardar, si se lo ofrecieron)
[ Trabajo y estudio ] → Trabajo y estudio
{texto}
Lo ves vos y quien te acompaña.
En qué estoy
Me lo ofrecieron | Ahora
Estoy probando
Trabajo con acompañamiento
Sigo por mi cuenta
Sigo con apoyo siempre
[ Empecé a probar ]
Quién me acompaña
apoyo_ejemplo
Pide acompañarte. Puede ver en qué estás y anotar las revisiones. No puede cambiar nada.
[ Aceptar ]
[ No ]
¿Necesitás algo?
Cuando alguien te acompañe, acá le pedís lo que te haga falta.
[ Pedir apoyo a una organización ] → Pedir apoyo
Quién lo ve
No hay una lista de quién trabaja con apoyo. Solo se cuenta en total, por lugar y desde 5 personas.
[ Dejar de registrarlo ]

(si está probando)
[ Trabajo y estudio ] → Trabajo y estudio
Ayudante de cocina
Lo ves vos y quien te acompaña.
En qué estoy
Me lo ofrecieron | Listo
Estoy probando | Ahora
Trabajo con acompañamiento
Sigo por mi cuenta
Sigo con apoyo siempre
[ Sigo, con acompañamiento ]
Quién me acompaña
apoyo_ejemplo
Pide acompañarte. Puede ver en qué estás y anotar las revisiones. No puede cambiar nada.
[ Aceptar ]
[ No ]
¿Necesitás algo?
Cuando alguien te acompañe, acá le pedís lo que te haga falta.
[ Pedir apoyo a una organización ] → Pedir apoyo
Quién lo ve
No hay una lista de quién trabaja con apoyo. Solo se cuenta en total, por lugar y desde 5 personas.
[ Dejar de registrarlo ]

(al aceptar a quien acompaña)
Te acompaña | apoyo_ejemplo
Última revisión | todavía ninguna · se hace cada 30 días
[ Hoy lo revisamos ]
[ Que no me acompañe más ]
[ Más tiempo para aprender ]
[ Que me lo expliquen distinto ]
[ Cambiar el horario ]
[ Hablar con el lugar ]
[ Pedirlo ]

(al tocar «Sigo, con acompañamiento»)
Estoy probando | Listo
Trabajo con acompañamiento | Ahora
[ Sigo por mi cuenta ]
[ Sigo con apoyo siempre ]
Seguir con apoyo vale lo mismo que seguir por tu cuenta. No es quedarse a mitad de camino.

(al tocar «No»)
Por ahora nadie. Si alguien te ayuda en el trabajo, pasale tu código de cuenta.
[ Ver mi código ] → Mi cuenta

(al tocar «Dejar de registrarlo»)
¿Lo borramos? No cambia nada en tu trabajo.
[ Sí, borrarlo ]
[ Volver ]

(al tocar «Sigo con apoyo siempre»)
Trabajo con acompañamiento | Listo
Sigo con apoyo siempre | Ahora

(al tocar «Hoy lo revisamos»)
Última revisión | hoy

(al tocar «Pedirlo»)
✓ Se lo pedimos a quien te acompaña.
[ Pedir otra cosa ]

(al tocar «Sí, borrarlo»)
[ Trabajo y estudio ] → Trabajo y estudio
✓ Se borró.
[ Cargar otro ]
[ Volver ] → Trabajo y estudio
```

### Acompaño a alguien

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-acompano)

**Para qué:** llevar al día las revisiones de las personas a las que uno acompaña.

**Cómo se comporta:**

- Primero lo que vence antes. Una revisión atrasada se ve atrasada.
- La revisión se hace cada 30 días. Se anota que se hizo, no lo que se habló.
- Para acompañar a alguien hace falta su código de cuenta y que acepte.
- Se puede dejar de acompañar sin dar un motivo.

**Aceptación:**

- Ve solo el alias, el trabajo, la etapa y lo que la persona le pidió.
- No hay ningún campo para escribir sobre la persona.
- La casilla «me pidió que la acompañe» no viene marcada.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
Acompaño a alguien
Ayudás a sostener el trabajo. En qué etapa está lo decide la persona.
La revisión vence el 4 ene
Ayudante de cocina
rio_ejemplo · Está probando
Te pidió: Más tiempo para aprender
[ Ya lo hablamos ]
[ Hicimos la revisión ]
[ Dejar de acompañar ]
La revisión venció el 10 dic
Reposición en un almacén
sol_ejemplo · Trabaja con acompañamiento
[ Hicimos la revisión ]
[ Dejar de acompañar ]
Acompañar a otra persona
Código de cuenta
(campo)
Te lo pasa la persona. Está en «Mi cuenta».
[ ] La persona me pidió que la acompañe.
[ Pedírselo ]
La revisión del mes
- Cada 30 días se juntan y ven cómo va.
- Anotás que se hizo, no lo que hablaron.
- Si se atrasa, se ve atrasada. No se borra.

(si falta algo o hay un error, uno por vez)
El código tiene 12 letras y números. Fijate que esté completo.
Marcá que te lo pidió.

(al tocar «Pedírselo»)
✓ Pedido enviado. Empieza cuando la persona acepta.
[ Pedir otro ]

(al tocar «Hicimos la revisión»)
Revisión hecha hoy
```

### Talleres hacia un trabajo

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-talleres)

**Para qué:** encontrar un taller y saber si lleva a un trabajo.

**Cómo se comporta:**

- Cada taller dice si tiene un plan escrito para pasar a un trabajo, o que todavía no lo tiene.
- Arriba dice cuántos tienen plan, sobre el total.
- «Me interesa» le avisa a la organización sin mostrar quién es.

**Aceptación:**

- No se pide un certificado de discapacidad para entrar.
- Van del más nuevo al más viejo, tengan plan o no.
- Un taller sin plan nunca aparece como si lo tuviera.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
Talleres hacia un trabajo
Para aprender un oficio y pasar a un trabajo de verdad.
2 de 3 talleres tienen un plan escrito.
El plan dice cómo se pasa del taller a un trabajo. Si no lo tiene, lo decimos.
[ Todos ]
[ Con plan ]
[ Sin plan ]
Pasando a un trabajo | Tiene plan
Taller de panificación
Cooperativa de ejemplo · Concepción
Aprender a hacer pan y facturas para vender.
El plan: Seis meses en el taller. Después, dos tardes por semana en una panadería, con alguien del taller al lado.
[ Me interesa ]
En el taller | Sin plan todavía
Taller de costura
Taller de costura de ejemplo · Desamparados
Arreglos de ropa y guardapolvos.
[ Me interesa ]
Ya hay gente con trabajo | Tiene plan
Taller de huerta
Huerta comunitaria de ejemplo · Trinidad
Semillas, riego y plantines.
El plan: Un año en la huerta. Después, armar plantines para un vivero, con contrato.
[ Me interesa ]
Del más nuevo al más viejo. Entra cualquiera: nadie te pide un certificado de discapacidad.
¿Tu organización tiene uno?
[ Sumar un taller ] → Mi taller

(al tocar «Me interesa»)
✓ Avisado. Te contestan en «Avisos para mí».
[ Ya no me interesa ]
```

### Mi taller

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-mitaller)

**Para qué:** decir en qué está el taller, escribir su plan y contestar a quien se interesa.

**Cómo se comporta:**

- El taller avanza de a una etapa y no vuelve atrás.
- El plan lo lee cualquiera en la lista.
- Quien se interesa aparece con un número. Al invitarlo ve el teléfono de la organización.
- «No puedo» lleva un motivo elegido de una lista.

**Aceptación:**

- No se puede sumar un taller sin marcar que no reemplaza un trabajo que se paga. La casilla no viene marcada.
- Sumar un taller sin plan se puede, y queda dicho que no lo tiene.
- La organización no ve el nombre, el alias ni el teléfono de quien se interesó.

**Textos, en orden:**

```text
[ Mi organización ] → Mi organización
Mi taller
Taller de panificación · Cooperativa de ejemplo
En qué está
En el taller | Listo
Pasando a un trabajo | Ahora
Ya hay gente con trabajo
[ Ya hay gente con trabajo ]
Se avanza de a uno y no se vuelve atrás.
El plan
Seis meses en el taller. Después, dos tardes por semana en una panadería, con alguien del taller al lado.
Lo lee cualquiera en la lista de talleres.
[ Cambiarlo ]
A quién le interesa
[ Por contestar ]
[ Contestadas ]
Falta contestar
Persona 4
Avisó el 14 dic
[ Invitar ]
[ No puedo ]
Falta contestar
Persona 3
Avisó el 11 dic
[ Invitar ]
[ No puedo ]
[ Sumar otro taller ]
[ Ver la lista de talleres ] → Talleres hacia un trabajo

(si falta algo o hay un error, uno por vez)
Poné el nombre, con al menos 4 letras.
Marcá que no reemplaza un trabajo pago.

(al tocar «Ya hay gente con trabajo»)
Pasando a un trabajo | Listo
Ya hay gente con trabajo | Ahora

(al tocar «Cambiarlo»)
¿Cómo se pasa del taller a un trabajo?
Entre 10 y 2.000 letras. Qué se aprende, cuánto dura y quién acompaña.
(campo)
[ Guardar el plan ]
[ Volver ]

(al tocar «Contestadas»)
Invitada
Persona 2
Avisó el 2 dic
Ya ve tu teléfono y te va a llamar.
[ Ya empezó ]

(al tocar «Ya empezó»)
Está en el taller

(al tocar «No puedo»)
¿Por qué?
[ No quedan lugares ]
[ El grupo ya empezó ]
[ Otro motivo ]
[ Volver ]

(al tocar «Sumar otro taller»)
[ Mi organización ] → Mi organización
Sumar un taller
Cooperativa de ejemplo
¿Cómo se llama?
(campo)
Ej.: taller de panificación.
¿Qué se hace? (opcional)
Sin nombres ni teléfonos.
(campo)
El plan (opcional)
Si lo dejás vacío, se ve «sin plan todavía».
(campo)
[ ] No reemplaza un trabajo que se paga.
[ Sumarlo ]
[ Volver ]
Los talleres son de organizaciones, nunca de una persona.

(al sumarlo)
[ Mi organización ] → Mi organización
✓ «Taller de tejido» ya se ve en la lista.
[ Volver a mi taller ]
[ Ver la lista ] → Talleres hacia un trabajo
```

### Prácticas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-practicas)

**Para qué:** ver los proyectos de estudiantes y el estado de la propia práctica.

**Cómo se comporta:**

- La inscripción se hace en la facultad o el instituto. Acá se ve qué hay.
- «Mi práctica» dice si está acreditada, desde cuándo y qué habilita.
- Se puede pedir que se saque la acreditación. Lo relevado queda.

**Aceptación:**

- No aparecen nombres de estudiantes ni de docentes.
- La acreditación no es un rol ni una nota.
- «Mi práctica» la ve solo su dueño.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
Prácticas
Proyectos de estudiantes con una institución que los acompaña.
[ Los proyectos ]
[ Mi práctica ]
[ Todos ]
[ Propuestos ]
[ En curso ]
[ Terminados ]
En curso
Relevar sombra en paradas
[carrera] · la recibe la Unión vecinal de ejemplo
160 horas · Con convenio
Propuesto
Señales para el centro
[carrera] · la recibe el Centro vecinal de ejemplo
240 horas · Sin convenio todavía
Terminado
Censo de árboles de una plaza
[carrera] · la recibió la Biblioteca de ejemplo
160 horas · Con convenio
Cómo se entra
Te anotás en tu facultad o instituto, no acá. Acá se ve qué proyectos hay y en qué están.
¿Tu institución quiere publicar uno?
Lo carga la administración, con el convenio si lo hay.

(al tocar «Mi práctica»)
[ Trabajo y estudio ] → Trabajo y estudio
Prácticas
Proyectos de estudiantes con una institución que los acompaña.
[ Los proyectos ]
[ Mi práctica ]
Tu práctica está acreditada
Desde | 3 nov 2026
La conoce | un referente de hábitat
No es un rol ni una nota. Dice que lo que relevás sigue un método.
Qué podés hacer
[ Relevar un tramo · Con foto y paso a paso ] → Planificación del lugar
[ Sumarla a mi portafolio ] → Mi portafolio
[ Que se saque la acreditación ]

(al tocar «Que se saque la acreditación»)
¿Pedimos que se saque? Lo que ya relevaste queda.
[ Sí, pedirlo ]
[ Volver ]

(si la práctica no está acreditada)
[ Trabajo y estudio ] → Trabajo y estudio
Prácticas
Proyectos de estudiantes con una institución que los acompaña.
[ Los proyectos ]
[ Mi práctica ]
Todavía no está acreditada
Para acreditarla, pasale tu código de cuenta a quien coordina tu práctica. Lo hace la administración.
Tu código | a41f-92d0-77c3
[ Ir a mi cuenta ] → Mi cuenta

(al tocar «Sí, pedirlo»)
✓ Pedido. Te contestan en «Avisos para mí».
```

### Publicar una práctica

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-proyecto)

**Para qué:** publicar una práctica de estudiantes y mantener al día en qué está.

**Cómo se comporta:**

- La usa la administración. Un proyecto nace «propuesto» y pasa a «en curso» y a «terminado».
- Suspender lleva un motivo elegido de una lista. Se puede retomar.
- Un proyecto terminado no se vuelve a abrir.

**Aceptación:**

- Un proyecto sin convenio lo dice. No se da a entender que lo tiene.
- La institución es una institución, nunca una persona.
- No se cargan nombres de estudiantes ni de docentes.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Prácticas de estudiantes
Qué proyectos hay y en qué están. Los ve cualquiera.
[ Todos ]
[ En curso ]
[ Propuestos ]
En curso
Relevar sombra en paradas
[carrera] · Unión vecinal de ejemplo
160 horas · con convenio
[ Terminó ]
[ Suspender ]
Propuesto
Señales para el centro
[carrera] · Centro vecinal de ejemplo
240 horas · sin convenio todavía
[ Empezó ]
[ Suspender ]
Terminado
Censo de árboles de una plaza
[carrera] · Biblioteca de ejemplo
160 horas · con convenio
No se vuelve a abrir.
[ Publicar un proyecto ]
[ Ver la lista pública ] → Prácticas universitarias

(si falta algo o hay un error, uno por vez)
Poné la institución.
Poné el nombre, con al menos 3 letras.

(al tocar «Publicar un proyecto»)
[ Herramientas por rol ] → Herramientas por rol
Publicar un proyecto
¿Cómo se llama?
(campo)
Entre 3 y 160 letras.
Institución
(campo)
El nombre de la institución, nunca el de una persona.
¿Qué hace la institución?
[ Recibe ]
[ Organiza ]
[ Las dos cosas ]
Convenio
(lista: Sin convenio todavía / [convenio de ejemplo] · vigente)
Horas (opcional)
(campo: número)
Contalo (opcional)
Sin nombres de estudiantes ni docentes.
(campo)
[ Publicarlo ]
[ Volver ]

(al publicarlo)
[ Herramientas por rol ] → Herramientas por rol
✓ Publicado como «propuesto».
Cuando empiece, pasalo a «en curso».
[ Volver a los proyectos ]

(al tocar «Suspender»)
¿Por qué?
[ Falta el convenio ]
[ No hay estudiantes ]
[ Lo pidió la institución ]
[ Volver ]

(al elegir el motivo)
Suspendido
[ Retomarlo ]
```

### Cursos y recorridos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-cursos)

**Para qué:** saber qué se enseña y para qué sirve cada cosa.

**Cómo se comporta:**

- Se mira de tres maneras: por curso, por lo que se aprende y por recorridos.
- Un curso que no dice para qué sirve lo aclara.
- Los recorridos terminan en algo para hacer en el lugar.

**Aceptación:**

- No hay inscripción, notas ni personas.
- Dice de qué plan de estudios sale y de qué fecha es.
- Ningún curso va primero por ser mejor.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
Cursos y recorridos
Qué se enseña y para qué sirve cada cosa.
[ Cursos ]
[ Lo que se aprende ]
[ Recorridos ]
[ Todos ]
[ Comunes ]
[ En el territorio ]
[ A elección ]
Comunes
Cartografía del barrio
Aprendés: leer un mapa, relevar un tramo
Comunes
Diseño para todas las personas
Aprendés: accesibilidad
En el territorio
Taller de paradas
Aprendés: relevar un tramo, accesibilidad
A elección
Historia de la arquitectura
No dice para qué sirve: nadie lo cargó todavía.
De dónde sale
Fuente | [plan de estudios]
Con fecha de | [fecha]
Dicen para qué sirven | 3 de 4 cursos
Es una lista para mirar. No hay inscripción ni notas acá, y ningún curso va primero.
[ Sumar algo que aprendí a mi portafolio ] → Mi portafolio

(al tocar «Lo que se aprende»)
Accesibilidad
Se aprende en
Diseño para todas las personas · Taller de paradas
Leer un mapa
Se aprende en
Relevar un tramo
Se aprende en
Cartografía del barrio · Taller de paradas

(al tocar «Recorridos»)
[ Trabajo y estudio ] → Trabajo y estudio
Cursos y recorridos
Qué se enseña y para qué sirve cada cosa.
[ Cursos ]
[ Lo que se aprende ]
[ Recorridos ]
Para relevar tu barrio
- Cartografía del barrio · Leer un mapa
- Diseño para todas las personas · Qué mirar en una vereda
- Taller de paradas · Salir y hacerlo
[ Practicar: relevar un tramo ] → Planificación del lugar
Para armar una propuesta
- Taller de paradas · Encontrar el problema
- Diseño para todas las personas · Que sirva a todos
[ Ver cómo se arma una propuesta ] → P6a
De dónde sale
Fuente | [plan de estudios]
Con fecha de | [fecha]
Dicen para qué sirven | 3 de 4 cursos
Es una lista para mirar. No hay inscripción ni notas acá, y ningún curso va primero.
[ Sumar algo que aprendí a mi portafolio ] → Mi portafolio
```

### Mi portafolio

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-est-portafolio)

**Para qué:** juntar lo que uno hizo y decidir si se muestra.

**Cómo se comporta:**

- Lo de la plataforma se enlaza, no se copia. Lo de afuera lleva quién lo puede decir y la fecha.
- Nace cerrado: lo ve solo la persona.
- Para mostrarlo hacen falta 5 cosas y marcar que se quiere mostrar.
- Si se saca algo y quedan menos de 5, deja de verse.

**Aceptación:**

- Se muestra con un alias al azar, sin nombre ni contacto.
- No hay notas, puntajes ni comparación con otras personas.
- La casilla para mostrarlo no viene marcada y se puede ocultar en cualquier momento.
- La copia para guardar se arma en el teléfono.

**Textos, en orden:**

```text
[ Trabajo y estudio ] → Trabajo y estudio
Mi portafolio
Lo que hiciste, con de dónde sale. Sin notas ni puntajes.
Lo ves solo vos
Lo que hay
Luminaria arreglada · Reporte resuelto · 2 dic
[ Sacar ]
Práctica territorial · Acreditada · 3 nov
[ Sacar ]
El aljibe de la plaza · Historia comprobada en un taller · 11 oct
[ Sacar ]
3 cosas. Con 5 lo podés mostrar.
Sumar algo
¿Qué es?
( ) Un reporte mío que se resolvió
( ) Mi práctica
( ) Una historia del lugar que conté
( ) Un recurso que sumé al mapa
( ) Algo de afuera
[ Sumarlo ]
Lo de la plataforma se enlaza, no se copia.
¿Quién lo puede ver?
( ) Solo yo
( ) La gente de mi lugar
( ) Cualquiera
[ Guardar ]
Guardarlo afuera
[ Descargar una copia ]
La copia sí puede llevar tu nombre: la completás vos.

(si falta algo o hay un error, uno por vez)
Elegí quién lo puede ver.
Elegí qué es.
Elegí cuál.
Decí qué hiciste.
Marcá que querés que se vea.
Te faltan 2 para poder mostrarlo.

(al elegir «Un reporte mío que se resolvió»)
¿Cuál?
(lista: Elegí / Rampa en la esquina / Basura en el canal)

(al guardar «Solo yo»)
✓ Lo ves solo vos.

(al tocar «Sacar»)
2 cosas. Con 5 lo podés mostrar.

(al elegir «Algo de afuera»)
¿Qué hiciste?
(campo)
Ej.: curso de soldadura.
¿Quién lo puede decir?
(campo)
La institución o el enlace. Sin nombres de personas.
Fecha
(campo: fecha)

(al elegir otra cosa que «Solo yo», con menos de 5)
Para mostrarlo hacen falta 5 cosas. Así nadie adivina quién sos por una sola.

(al tocar «Descargar una copia»)
✓ La copia quedó en las descargas de tu teléfono.

(con 5 cosas)
Canchita del barrio · Recurso en el mapa · 7 sep
[ Sacar ]
Vereda de la escuela · Reporte resuelto · 21 ago
[ Sacar ]
5 cosas. Ya lo podés mostrar.

(al elegir «La gente de mi lugar» o «Cualquiera», con 5 cosas)
Se ve con un alias al azar, sin tu nombre ni cómo contactarte.
[ ] Quiero que se vea. Lo puedo ocultar cuando quiera.

(al sumar un reporte)
Rampa en la esquina · Reporte resuelto
[ Sacar ]
4 cosas. Con 5 lo podés mostrar.
✓ Sumado.
[ Sumar otra cosa ]

(al sumar algo de afuera)
Curso de soldadura · De afuera · Escuela de oficios
[ Sacar ]
5 cosas. Ya lo podés mostrar.
✓ Sumado.
[ Sumar otra cosa ]

(al guardar «Cualquiera»)
Lo ve cualquiera
✓ Ya lo puede ver cualquiera.
```

## 3. Qué falta antes de programarlas

- Que la persona pueda leer su propio trabajo con apoyo, y quien la acompaña, los suyos. Hoy se puede cargar, cambiar de etapa y anotar la revisión, pero no hay cómo volver a leerlo.
- **Un cambio respecto de hoy: quién acompaña.** El servidor deja que cualquier cuenta se anote como acompañante de un trabajo si conoce su código, y no espera que la persona acepte. Falta ese paso.
- Las rutas del servidor para lo que pide la persona, para dejar de acompañar y para dejar de registrar un trabajo.
- Las rutas del servidor para «Me interesa» en un taller y para contestarle a esa persona.
- Que cada persona lea si su práctica está acreditada y pueda pedir que se saque. Hoy el servidor solo acredita.
- El motivo al suspender un proyecto de estudiantes: hoy se cambia el estado sin motivo.
- Ver la lista de lo que hay en el propio portafolio y poder sacar algo. Hoy el servidor devuelve la cantidad y no deja sacar.
- Qué plan de estudios se carga y de qué fecha: la lista de cursos nace vacía.
- Que alguien que trabaja con apoyo, y quien acompaña, prueben estas pantallas antes de abrirlas.
- Para el camino: guardar en qué paso está la persona, a quién se lo muestra y la pregunta de los seis meses. Hoy no existe.
- Para lo que sabe hacer el lugar: juntar las fortalezas con los pedidos sin cubrir. El servidor ya cuenta las fortalezas desde 5 personas (`/api/capacidades/agregado`), pero no los pedidos por rubro.
- Para el trabajo entre varios: el grupo, el acuerdo que aceptan todos y las cuentas. Hoy no existe.
- Al contador: qué factura cada persona cuando una sola cobra por el grupo. La pantalla no lo resuelve.
