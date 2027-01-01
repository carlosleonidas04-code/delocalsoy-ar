# Fichas de «Murales y arte del lugar»

Estado: la DH pidió el apartado el 24-dic-2026 y decidió ese día que se entra desde «Qué hay» del lugar y que los murales son una capa del mapa («A y C en mural»). Las 6 pantallas están dibujadas, y la DH les dio el visto el 25-dic-2026, al ratificar el paquete 3.10 en el #1149. La ratificación de esta ficha es la etiqueta `r9-ratificado` del pedido de fusión que la suma. Programado en el paquete 3.10 (EV-360), con lo que falta en `PAQUETES_PARA_PROGRAMAR.md`.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP), pantallas 227 a 232. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además, estas reglas son **propuestas** y quedan ratificadas con esta ficha:

- **La foto se ve solo si su artista dijo que sí.** En la Argentina no hay libertad de panorama: mostrar una obra necesita el permiso de su autor (ley 11.723). La excepción es la obra de dominio público, cuyo autor murió hace más de 70 años. Si no se sabe, va sin foto.
- **La foto que manda un vecino no se publica.** La ven la moderación y su artista, si aparece.
- **Solo se suma lo que se ve desde la calle** o desde un lugar público. Lo que está adentro de una casa no.
- **No se juzga si es arte ni si es lindo.** No se publica lo que discrimine o ataque a alguien.
- **Los aportes van directo** a una cuenta a nombre del artista. La moderación la comprueba, y cargarla pide el segundo paso. La plataforma no toca la plata ni cobra nada. Un aporte es un regalo: no hay factura ni devolución.
- **Las gracias y los mensajes los ve solo el artista.** No hay contadores públicos, estrellas, rankings ni «más vistos».
- **Los mensajes van sin datos de contacto.** El artista contesta cada uno una vez. «Avisar» bloquea a quien escribe y lo mira la moderación.
- **Sacar un mural de la plataforma no lo borra de la pared.** Se borran la ficha, la foto y los mensajes, y nadie lo vuelve a sumar sin permiso del artista.
- **La placa con el código** se pone con permiso de quien es dueño de la pared.
- **Quien comprueba no tiene relación** con quien lo sumó, con quien lo reclama ni con quien lo pintó. Lo declara en cada decisión.
- Si dos personas reclaman el mismo mural, se comparan las pruebas y a ninguna se le dice quién es la otra. Quien no esté de acuerdo puede pedir otra revisión.
- Los murales y los grafitis no se reportan como problema (ficha C2 de `FICHAS_PANTALLAS_RUIDO_Y_CARTELES.md`).

**Entradas:** «Qué hay» del lugar (`ola3-quehay`), la capa «Murales» del mapa (`ola2-mapa`), «¿Es un mural o un grafiti?» de C2 (`o4-c2-reportarcarteles`), «Mis murales» en Más (`ola2-mas`), y para moderación, «Herramientas por rol» (`rol-inicio`) y la bandeja de gestión (`ola2-gestion-lista`).

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato.

### Murales y arte

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-mur-lista)

**Para qué:** ver lo que pintaron en las paredes del lugar.

**Cómo se comporta:**

- Hay dos grupos: los que tienen su artista comprobado, con foto si aceptó, y los que esperan a su artista, sin foto.
- Se ordena por cercanía o por nombre. Viene «Más cerca primero».
- Lleva a sumar un mural, al mapa, a reclamar uno propio y a «Mis murales».

**Aceptación:**

- No hay orden por gustos, mensajes ni aportes.
- Ningún mural sin el sí de su artista muestra foto, ni en la lista ni en el mapa.

**Textos, en orden:**

```text
[ Qué hay ] → Qué hay
Murales y arte
Capital · lo que pintaron en las paredes del lugar
Ordenar
( ) Más cerca primero (viene elegida)
( ) Por nombre
Con su artista
[ El sol de la cordillera · Calle de ejemplo y Mendoza · a 300 m · de Colectivo de ejemplo ] → Un mural
[ Parras · Plaza de ejemplo · a 650 m · de Artista de ejemplo ] → Un mural
[ Zonda · Escuela de ejemplo · a 1,2 km · de Otra artista de ejemplo ] → Un mural
Las fotos se ven porque quien lo pintó dijo que sí. Mostrar una obra necesita el permiso de su autor (ley 11.723).
Esperan a su artista
[ Mural sin nombre · Pasaje de ejemplo · a 400 m · Espera a su artista ] → Un mural
[ Letras de colores · Paredón de las vías · a 900 m · Espera a su artista ] → Un mural
Los sumaron vecinos. Se ven sin foto hasta que aparezca quien los pintó.
No hay puntajes ni «más vistos». Se ordenan por cercanía o por nombre.
[ Sumar un mural ] → Sumar un mural
[ Verlos en el mapa ] → Mapa
[ ¿Pintaste alguno? · Decí que es tuyo y elegí qué se muestra ] → Es mi mural
[ Mis murales · Lo que te dejaron y qué se muestra ] → Mis murales
```

### Un mural

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-mur-ficha)

**Para qué:** conocer un mural y a quien lo pintó, y darle las gracias, un mensaje o un aporte.

**Cómo se comporta:**

- Valorar es darle las gracias o dejarle unas palabras. No hay estrellas ni puntajes.
- Sin artista comprobado no hay foto, ni mensajes, ni aportes: ofrece «Es mío».
- El artista elige si recibe aportes. Si no, lo dice.
- El mensaje le llega como «alguien de {lugar}». Puede contestar una vez, y la respuesta llega a «Avisos para mí».
- «Hacerle un aporte» muestra el alias comprobado para transferir desde el banco o la billetera.

**Aceptación:**

- El mensaje no se manda con un teléfono, un correo o una red, ni con menos de 10 letras.
- La plataforma no recibe ni retiene plata: solo muestra el alias.
- El alias se ve solo si la moderación comprobó que la cuenta es del artista.
- Nadie ve cuántas gracias o mensajes tiene un mural, salvo su artista.

**Textos, en orden:**

```text
[ Murales y arte ] → Murales y arte
El sol de la cordillera
Calle de ejemplo y Mendoza · Centro
(foto del mural)
Quién lo pintó
Artista | Colectivo de ejemplo
Lo pintó | en marzo de 2025
Comprobado | el 12 dic, por la moderación
«Lo pintamos con chicas y chicos del barrio. El sol es el de todas las mañanas acá.»
Dijo que sí a que se vea la foto. La puede sacar cuando quiera.
Para quien lo pintó
Valorar acá es darle las gracias o dejarle unas palabras. No hay estrellas ni puntajes.
[ Darle las gracias ]
[ Dejarle un mensaje ]
[ Hacerle un aporte ]
[ Compartir el mural ]
[ Pedirle un trabajo · Ofrece murales por encargo en el mercado ] → Un oficio
[ Avisar que algo está mal · Ya no está, está dañado o no es de quien dice ] → Avisar que algo está mal

(al tocar «Darle las gracias»)
✓ Le llegó tu gracias. Solo lo ve quien lo pintó.

(al tocar «Compartir el mural»)
✓ Copiamos el enlace a la ficha.

(si no recibe aportes)
Quien lo pintó no recibe aportes por acá.

(si espera a su artista)
Mural sin nombre
Pasaje de ejemplo · Centro
Sin foto por ahora
Se ve cuando quien lo pintó diga que sí. Mostrar una obra necesita el permiso de su autor.
Quién lo pintó
Todavía no lo sabemos.
Si es tuyo, decilo: lo comprobamos y vos elegís qué se muestra. Hasta entonces no recibe mensajes ni aportes.
[ Es mío ] → Es mi mural
[ Avisar que algo está mal · Ya no está, está dañado o no es de quien dice ] → Avisar que algo está mal

(al tocar «Dejarle un mensaje»)
Dejarle un mensaje
A Colectivo de ejemplo
Tu mensaje
Lo lee solo quien lo pintó. Sin teléfonos, correos ni redes. Mínimo 10 letras.
(campo)
Le llega como «alguien de Centro». Puede contestarte una vez y lo ves en «Avisos para mí».
[ Mandar el mensaje ]
[ Volver al mural ]

(al mandarlo)
Listo
✓ Mensaje mandado.
Si te contesta, lo ves en «Avisos para mí».
[ Volver al mural ]
[ Ir a mis avisos ] → Avisos para mí

(al tocar «Hacerle un aporte»)
Hacerle un aporte
A Colectivo de ejemplo
Cómo llega
- Le transferís directo desde tu banco o billetera.
- La plataforma no toca la plata ni cobra nada.
- Es un regalo: no es una compra, así que no hay factura ni devolución.
- Elegís vos cuánto. No hay mínimo.
Su alias | sol.cordillera.ej
Comprobamos que la cuenta está a nombre de quien lo pintó.
[ Copiar el alias ]
Tu banco le muestra tu nombre a quien recibe.
Si te piden plata por otro lado
Aunque digan que es para este mural, no transfieras. El único alias comprobado es este.
[ Avisar ] → Avisar que algo está mal
[ Volver al mural ]

(al copiar el alias)
✓ Copiado. Pegalo en tu banco o billetera.
```

### Sumar un mural

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-mur-sumar)

**Para qué:** que un vecino sume un mural que vio en el lugar.

**Cómo se comporta:**

- Primero pregunta si lo pintó quien lo suma. Si es así, lleva a «Es mi mural».
- Pide dónde, la esquina o la cuadra, y una foto. El nombre y el artista son opcionales.
- La foto no se publica. El mural aparece sin foto, como «Espera a su artista», cuando lo aprueba la moderación.

**Aceptación:**

- No se manda sin la calle o la esquina, sin foto o sin marcar que se ve desde la calle.
- El nombre y el artista no aceptan teléfonos, correos ni redes.
- Un mural que su artista pidió sacar no se puede volver a sumar.

**Textos, en orden:**

```text
[ Murales y arte ] → Murales y arte
Sumar un mural
Algo pintado en una pared del lugar.
¿Lo pintaste vos?
Si es tuyo, lo reclamás y elegís qué se muestra. Si lo viste en el barrio, lo sumás y se ve sin foto hasta que aparezca su artista.
[ Sí, lo pinté yo ] → Es mi mural
[ No, lo vi en el barrio ]

(al tocar «No, lo vi en el barrio»)
Un mural que viste
Lo mira una persona antes de que se vea.
Dónde | Centro, Capital
[ Cambiar ] → Elegir el lugar
¿En qué calle o esquina?
La esquina o la cuadra alcanza. Sin números de casa.
(campo)
Una foto
Sin personas que pasan, sin patentes y sin números de casa. No se publica: la ven la moderación y su artista, si aparece.
[ Sumar una foto ]
¿Tiene nombre? (opcional)
Si no sabés, dejalo vacío.
(campo)
¿Sabés quién lo pintó? (opcional)
Su nombre artístico, si lo firma. Sin teléfonos ni redes.
(campo)
[ ] Se ve desde la calle o desde un lugar público
[ Mandar ]
[ Volver ]

(si falta algo, uno por vez)
Contá en qué calle o esquina está.

(al sumar la foto)
✓ Foto de ejemplo
[ Quitar ]

(al mandarlo)
✓ Lo recibimos.
Lo mira una persona de la moderación. Si está bien, aparece en la lista sin foto, como «Espera a su artista».
Si sabés quién lo pintó, contale que puede reclamarlo acá. Así elige si se ve la foto y si recibe aportes.
[ Volver a murales ] → Murales y arte
```

### Es mi mural

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-mur-reclamar)

**Para qué:** que quien pintó un mural lo reclame y elija qué se muestra.

**Cómo se comporta:**

- Se elige un mural que ya está o se suma uno nuevo en el mismo paso.
- Pide al menos una prueba: un boceto, fotos pintándolo, una publicación de antes con fecha o la firma en el mural. Las ve solo la moderación.
- Se muestra con un nombre artístico, que puede ser el de un grupo. Las otras personas que lo pintaron se muestran cuando cada una acepta.
- Después elige qué acepta: que se vea la foto, recibir mensajes y recibir aportes. Lo cambia cuando quiera desde «Mis murales».
- Para recibir aportes pide el nombre completo, que no se muestra, y un alias a su nombre. Hace falta el segundo paso.
- Mientras se comprueba, el mural sigue sin foto y sin aportes.

**Aceptación:**

- Nada se ve sin su sí.
- El nombre completo solo se usa para comprobar la cuenta.
- La comprueba una persona sin relación con quien reclama.
- Si dos personas lo reclaman, a ninguna se le dice quién es la otra.

**Textos, en orden:**

```text
[ Murales y arte ] → Murales y arte
Es mi mural
Lo comprobamos y vos elegís qué se ve.
¿Cuál es?
( ) Mural sin nombre · Pasaje de ejemplo · espera a su artista
( ) Uno que todavía no está · Lo sumás con este mismo paso
Cómo mostrás que es tuyo
Con una prueba alcanza. Mejor si son dos. Las ve solo la moderación.
[ ] Un boceto o el diseño
[ ] Fotos de cuando lo pintabas
[ ] Una publicación tuya de antes, con fecha
[ ] Tu firma en el mural
[ Sumar los archivos ]
Si otra persona también dice que es suyo, comparamos las pruebas. A ninguna le decimos quién es la otra.
Cómo te mostramos
Nombre artístico
Es el que se ve. Puede ser el de un grupo.
(campo)
Otras personas que lo pintaron (opcional)
Sus nombres artísticos. Cada una se muestra cuando acepta.
(campo)
Unas palabras sobre el mural (opcional)
Lo leen quienes pasan. Sin teléfonos ni correos.
(campo)
[ Seguir ]

(si falta algo, uno por vez)
Elegí cuál es.

(si es uno que todavía no está)
¿En qué calle o esquina?
La esquina o la cuadra alcanza.
(campo)
[ Sumar una foto del mural ]

(al tocar «Seguir»)
Qué se muestra
Vos decidís. Nada se ve sin tu sí.
Qué aceptás
Podés cambiar cada cosa cuando quieras, desde «Mis murales».
[ ] Que se vea la foto del mural
[ ] Recibir mensajes de quienes lo ven
[ ] Recibir aportes en plata
Los mensajes llegan sin datos de contacto y podés contestar cada uno una vez.

(si marca «Recibir aportes en plata»)
Para recibir aportes
Tu nombre completo
No se muestra. Lo usamos para comprobar que la cuenta es tuya.
(campo)
Tu alias para cobrar
Tiene que estar a tu nombre. Lo comprobamos antes de mostrarlo.
(campo)
Segundo paso | activado ✓
Lo que recibas lo declarás vos. La plataforma no cobra nada ni toca la plata.

[ ] Lo pinté yo, o con las personas que nombré
[ Mandar para comprobar ]
[ Volver ]

(al mandarlo)
Lo estamos comprobando
✓ Lo mandaste.
Lo comprueba una persona de la moderación que no tiene relación con vos. Te avisamos en «Avisos para mí».
Mientras tanto, el mural sigue sin foto y sin aportes.
[ Ir a mis murales ] → Mis murales
```

### Mis murales

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-mur-mio)

**Para qué:** que el artista vea lo que le dejaron y elija qué se muestra.

**Cómo se comporta:**

- Lista los murales comprobados y los que se están comprobando.
- Muestra las gracias y los mensajes sin contestar. Solo los ve el artista.
- Cada mensaje se contesta una vez. «Avisar» bloquea a quien lo mandó y lo mira la moderación.
- «Qué se muestra» cambia la foto, los mensajes y los aportes. Si saca la foto, se deja de ver en el momento.
- «Una placa para el muro» arma una placa A5 con el código que lleva a la ficha.
- Cambiar el alias lo vuelve a comprobar. Mientras tanto no se muestra ninguno.
- «Sacarlo de DELocalSoy.AR» borra la ficha, la foto y los mensajes. El mural sigue en la pared.

**Aceptación:**

- Las gracias y los mensajes no se publican ni se comparan con otros murales.
- La respuesta no acepta teléfonos, correos ni redes.
- Sacado un mural, nadie lo vuelve a sumar sin permiso del artista, y el código de la placa deja de andar.

**Textos, en orden:**

```text
[ Más ] → Más
Mis murales
Los que pintaste y ya comprobamos.
[ Se ve con foto · El sol de la cordillera · Calle de ejemplo y Mendoza · 2 mensajes sin contestar ]
[ Lo estamos comprobando · Mural sin nombre · Pasaje de ejemplo · lo mandaste el 21 dic ]
[ Reclamar otro mural ] → Es mi mural
[ Ver todos los murales ] → Murales y arte

(al abrir un mural comprobado)
[ Mis murales ]
El sol de la cordillera
Calle de ejemplo y Mendoza · Centro
Lo que te dejaron
Gracias | 38 personas
Sin contestar | 2
Solo lo ves vos. No se publica ni se compara con otros murales.
Mensajes
Alguien de Centro · 22 dic
Paso todos los días para ir al trabajo y me cambia la mañana. Gracias.
[ Contestar ]
[ Avisar ] → Avisar que algo está mal
Alguien de Trinidad · 20 dic
¿Van a pintar otro en la escuela? A mis hijos les encantó.
[ Contestar ]
[ Avisar ] → Avisar que algo está mal
Si alguien te molesta, tocá «Avisar» en su mensaje: no te puede escribir más y lo mira la moderación.
Qué se muestra
[ ] Que se vea la foto (viene marcada)
[ ] Recibir mensajes (viene marcada)
[ ] Recibir aportes (viene marcada)
Si sacás la foto, se deja de ver en el momento.
Una placa para el muro
Un código para que quien pasa llegue a esta ficha y te deje algo.
Pedí permiso a quien es dueño de la pared antes de ponerla.
[ Ver la placa ]
Tu alias
Alias | sol.cordillera.ej
Comprobado | el 12 dic
[ Cambiar el alias ]
Mientras comprobamos el nuevo, no se muestra ningún alias.
[ Sacarlo de DELocalSoy.AR ]

(al cambiar qué se muestra)
✓ Guardado.

(al tocar «Contestar»)
Te escribió | Alguien de Centro · 22 dic
«Paso todos los días para ir al trabajo y me cambia la mañana. Gracias.»
Tu respuesta
Una sola vez. Sin teléfonos, correos ni redes.
(campo)
[ Mandar la respuesta ]
[ Volver ]

(al mandarla)
✓ Le contestaste.

(al tocar «Ver la placa»)
DELocalSoy.AR · Murales y arte
El sol de la cordillera
de Colectivo de ejemplo
(código)
Escaneá para conocer a quien lo pintó, dejarle un mensaje o un aporte.
[ Bajar para imprimir ]
El código lleva a la ficha del mural. Si sacás el mural de la plataforma, el código deja de andar.
[ Volver ]

(al bajarla)
✓ Lista para imprimir, en tamaño A5.

(si se está comprobando)
Lo estamos comprobando
Mandaste | 2 pruebas, el 21 dic
Pediste | foto y mensajes
Mientras tanto sigue sin foto. Te avisamos en «Avisos para mí».
[ Volver ]

(al tocar «Sacarlo de DELocalSoy.AR»)
Si lo sacás
- El mural sigue en la pared. Acá se borran la ficha y la foto.
- Se borran los mensajes que te mandaron.
- Nadie puede volver a sumarlo sin tu permiso.
[ Sacarlo ]
[ Volver ]

(al sacarlo)
✓ Lo sacamos.
Ya no se ve en «Murales y arte» ni en el mapa.
[ Volver a mis murales ]
```

### Comprobar murales y artistas

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-rol-murales)

**Para qué:** que la moderación compruebe que se puede mostrar cada mural y que es de quien dice.

**Cómo se comporta:**

- Hay cuatro casos: un mural sugerido, alguien que dice que es suyo, dos personas que lo reclaman y una cuenta para aportes.
- Van del más viejo al más nuevo.
- **Mural sugerido:** mira la foto (sin personas, patentes ni números de casa), que se vea desde la calle y que no esté ya ni entre los que su artista pidió sacar. Decide publicarlo sin foto, con foto solo si es de dominio público, pedir otra foto o no publicarlo.
- **Dice que es suyo:** abre las pruebas, que quedan anotadas como miradas. Compara el boceto o las fotos con el mural y la firma o la publicación con el nombre. Comprueba o pide que sume algo.
- **Dos personas lo reclaman:** compara las pruebas de las dos y decide de quién es, que son las dos, o que todavía no se sabe y pide más pruebas. A ninguna le dice quién es la otra.
- **Cuenta para aportes:** pone el alias en el banco o la billetera, como para transferir, y mira a nombre de quién está, sin mandar plata.

**Aceptación:**

- No se decide sin marcar que no hay relación con quien lo sumó, quien lo reclama ni quien lo pintó.
- No publicar o pedir más necesita un motivo de al menos 10 letras, sin datos de personas.
- Queda registrado con fecha. No se publica quién lo decidió.
- Con foto solo si su autor murió hace más de 70 años. Si no se sabe, sin foto.

**Textos, en orden:**

```text
[ Herramientas por rol ] → Herramientas por rol
Comprobar murales y artistas
Que se vea solo lo que se puede mostrar, y que cada mural sea de quien dice.
[ Mural sugerido · Mural sin nombre · Lo sumó alguien de Trinidad el 20 dic ]
[ Dice que es suyo · Mural sin nombre · Reclamó el 21 dic · Centro ]
[ Dos personas lo reclaman · Zonda · El 18 y el 22 dic · Rawson ]
[ Cuenta para aportes · El sol de la cordillera · La cargó el 22 dic · Centro ]
Del más viejo al más nuevo. No juzgamos si es arte o si es lindo: no se publica lo que discrimine o ataque a alguien.

(sin nada)
No queda nada para comprobar.

(al abrir un mural sugerido)
Mural sin nombre
Mural sugerido · Lo sumó alguien de Trinidad el 20 dic
La foto que mandó
No se publica. La ves vos y, si aparece, su artista.
No hay personas que pasan, patentes ni números de casa
Si hay, pedí otra foto.
( ) Sí ( ) No
Se ve desde la calle o desde un lugar público
Lo que está adentro de una casa no se suma.
( ) Sí ( ) No
No está ya en la lista
Tampoco entre los que su artista pidió sacar.
( ) Sí ( ) No
¿Qué hacemos?
( ) Publicarlo sin foto
( ) Publicarlo con foto: es de dominio público
( ) Pedir otra foto
( ) No se publica
Con foto solo si su autor murió hace más de 70 años. Si no sabés, sin foto.
Motivo
Lo lee quien lo sumó. Mínimo 10 letras.
(campo)
[ ] No tengo relación con quien lo sumó, con quien lo reclama ni con quien lo pintó.
[ Decidir ]
[ Volver a la lista ]
Queda registrado con fecha. No se publica quién lo hizo.

(al abrir un reclamo)
Lo que mandó
Nombre artístico | Artista de ejemplo
Pruebas | un boceto y 3 fotos pintándolo
Pide | foto y mensajes
Son archivos de una persona. Al abrirlos queda anotado que los miraste.
[ Ver las pruebas ]
Las pruebas son de este mural
Compará el boceto o las fotos con el mural. Si podés, pasá a verlo.
( ) Coincide ( ) No coincide ( ) Todavía no lo vi
La firma o la publicación
Si firma en el mural o lo publicó antes, tiene que ser el mismo nombre.
( ) Coincide ( ) No coincide ( ) No firma ni lo publicó
¿Qué tiene que sumar?
Lo lee quien reclamó. Sin nombres ni números.
(campo, si algo no coincide)
[ ] No tengo relación con quien lo sumó, con quien lo reclama ni con quien lo pintó.
[ Confirmar al artista ]
[ Volver a la lista ]
La cuenta para aportes se comprueba aparte, cuando la carga.

(si dos personas lo reclaman)
Quien reclamó el 18 dic | Pruebas: boceto y fotos pintándolo | Firma: coincide
Quien reclamó el 22 dic | Pruebas: una publicación de 2023 | Firma: no tiene
Dice que lo pintaron juntos.
¿De quién es?
( ) Quien reclamó el 18 dic
( ) Quien reclamó el 22 dic
( ) Las dos personas · Se muestran las dos y cada una decide sus aportes
( ) Todavía no se sabe · Sigue sin foto ni aportes. Les pedimos más pruebas
Motivo
Lo leen las dos personas. Mínimo 10 letras.
(campo)
[ ] No tengo relación con quien lo sumó, con quien lo reclama ni con quien lo pintó.
[ Decidir ]
[ Volver a la lista ]
A ninguna le decimos quién es la otra. Quien no esté de acuerdo puede pedir que lo mire otra persona.

(si es una cuenta para aportes)
Lo que hay que comparar
Artista comprobado | [nombre completo]
Cuenta cargada | [alias]
Poné el alias en tu banco o billetera, como para transferir. Vas a ver a nombre de quién está. No mandes plata.
La cuenta es del artista
Tiene que coincidir el nombre.
( ) Coincide ( ) No coincide ( ) Todavía no lo vi
[ ] No tengo relación con quien lo sumó, con quien lo reclama ni con quien lo pintó.
[ Mostrar el alias ]
[ Volver a la lista ]

(al decidir)
✓ {lo que se decidió}
{qué pasa ahora}
[ Ver lo que sigue ]
[ Volver a las herramientas ] → Herramientas por rol
```

## 3. Lo que falta para programarlo

- El servidor guarda la foto de un vecino fuera del almacenamiento público: la ven solo la moderación y el artista.
- El alias se comprueba como la cuenta para cobrar del mercado (5.7), y cargarlo pide el segundo paso (8.1).
- Los mensajes usan la misma regla de una respuesta y el bloqueo que las preguntas a un comercio (5.20).
- La capa del mapa usa solo los murales publicados, y la foto solo de los que el artista aceptó.

### Límites de lo programado que no están en EV-360

La evidencia que ya está en `main` no se edita, así que se anotan acá (1-ene-2027):

- Quien borra su reclamo y empieza de cero con otro alias no espera las 24 horas. La espera se cuenta solo si ese mismo reclamo ya había tenido un alias comprobado.
- Si la foto de un mural se borró con la cuenta de su artista, quien se comprueba después no puede subir otra.
