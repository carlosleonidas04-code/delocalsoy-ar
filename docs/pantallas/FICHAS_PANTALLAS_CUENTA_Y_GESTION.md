# Fichas de las pantallas de la cuenta y de gestión

Estado: pantallas aprobadas por la DH el 23-dic-2026, y las de normas, vuelta y seguridad el 24-dic-2026. La ratificación es la etiqueta `r9-ratificado` del pedido de fusión que suma esta ficha. Nada de esto está programado. Mi cuenta y Gestión se construyen en la Ola 2. Recuperar la contraseña, cambiar el correo y borrar la cuenta van en la Ola 8.

Dibujo que manda: [lienzo de la plataforma](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP). Son 12 pantallas. Parten de las fichas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §9 y §12 a §14, que conservan las decisiones de origen y las rutas del servidor. Donde los textos difieren, vale esta ficha.

## 1. Reglas

Valen las medidas de `../rediseno/FICHAS_PANTALLAS_OLA2_DESTRABADAS.md` §1 y los textos de espera, de falla y sin conexión de su §2. Además:

- «Mostrar» deja ver la contraseña y pasa a «Ocultar». Vale para todos los campos de contraseña.
- Ningún mensaje dice si un correo tiene cuenta.
- La plataforma no manda mensajes de texto ni llama por teléfono. Nadie pide un código por esos medios.
- **Segundo paso** (D-MA-26). Es obligatorio para quien vende, modera o administra, y opcional para el resto. Usa una aplicación de códigos.
- Lo que decide una persona de gestión lleva un motivo público. Nunca se muestra quién decidió.
- Los códigos con G, E y P (G3, E10, P12) son pantallas de `FICHAS_PANTALLAS_PLANIFICACION_COMUNES.md`, `FICHAS_PANTALLAS_PLAZAS_Y_PARQUES.md` y `FICHAS_PANTALLAS_PARADAS.md`.

## 2. Pantallas

En los textos:

- `[ … ]` es un botón o un enlace y `→` dice qué pantalla abre. `( )` es una opción única y `[ ]`, una que se suma a otras. «(viene elegida)» y «(viene marcada)» dicen cómo se abre la pantalla.
- `|` separa lo que va en la misma línea. «(acá)» es la pestaña abierta.
- Primero va la pantalla como se abre. Después de cada línea en blanco va lo que cambia, y entre paréntesis, cuándo. Lo que no se nombra queda igual.
- `{…}` se completa con el dato. `{…}` solo en una línea quiere decir que la lista sigue con los demás datos.

Nombres, lugares, fechas, precios y cantidades son de ejemplo: en la plataforma salen de los datos. No se copian los avisos de «diseño propuesto» ni los «atajos del prototipo».

### Ingresar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-ingresar)

**Para qué:** entrar, crear una cuenta o entrar como visitante sin perder lo que se estaba haciendo.

**Cómo se comporta:**

- Al llegar desde un botón que pide cuenta, «Seguir donde estaba» vuelve a esa pantalla con lo escrito.
- La casilla de aceptación nunca viene marcada, ni al crear la cuenta ni al entrar como visitante.
- Después de crear la cuenta se puede usar enseguida. Sin confirmar el correo no se puede recuperar la contraseña, y la pantalla lo dice.
- La visita elige departamento y lugar con las mismas listas del selector.
- Si la cuenta tiene el segundo paso, después de la contraseña se abre «Entrar con código».

**Aceptación:**

- Un correo que no existe y una contraseña equivocada dan el mismo mensaje.
- Con la sesión vencida, lo que la persona escribió sigue en la pantalla después de ingresar.
- El correo no aparece en ninguna pantalla pública ni en la dirección de la página.

**Textos, en orden:**

```text
Entrar con tu cuenta
Podés mirar todo sin cuenta. Para reportar, sumarte o contar cómo está algo, hace falta ingresar.
[ Ya tengo cuenta ]
[ Quiero crearla ]
[ Entrar como visitante ]
Tu correo
(campo: correo: «vos@ejemplo.com»)
Tu contraseña
(campo: contraseña)
[ Mostrar ]
[ Olvidé mi contraseña ] → Recuperar la contraseña
[ Entrar y continuar ]
Tu correo solo se usa para tu cuenta: nunca se muestra en pantallas públicas.
[ Volver (no se pierde lo que escribiste) ] → Mi lugar

(si falta algo o hay un error, uno por vez)
Escribí tu correo y tu contraseña para entrar.
Escribí tu correo y elegí una contraseña para continuar.
Escribí un alias público de al menos 3 letras.
No pudimos entrar con esos datos. Revisalos y probá de nuevo.
Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.
No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un momento.
Tu sesión se venció. Ingresá de nuevo: lo que escribiste sigue acá.
Elegí una contraseña más larga: al menos 8 letras, números o signos.
Falta aceptar el uso de tu correo: marcá la casilla para continuar.
Elegí el lugar donde te movés para continuar.
Revisá el correo: parece que le falta algo.

(al tocar «Entrar y continuar»)
Listo: ya ingresaste con tu cuenta.
[ Seguir donde estaba ] → Reportar, paso 1
[ Ir a Mi cuenta ] → Mi cuenta

(al tocar «Quiero crearla»)
Crear tu cuenta
Elegí una contraseña
Al menos 8 letras, números o signos.
[ Qué guardamos y para qué ]
[ ] Acepto que la plataforma guarde y use mi correo para gestionar mi cuenta (ley de datos personales 25.326).
[ Crear cuenta y continuar ]

(al abrir «Qué guardamos y para qué»)
- Tu correo, para que puedas entrar y recuperar la contraseña. No se muestra.
- Tu contraseña, de una forma que nadie puede leer.
- La zona que declares, si querés. Nunca tu domicilio.
- Un teléfono, solo si ofrecés algo y lo cargás. Lo ve solo quien tiene un pedido aceptado.
[ Leer todo sobre privacidad y condiciones ] → Privacidad y condiciones
Podés descargar tus datos, corregirlos o borrar la cuenta cuando quieras, desde Mi cuenta.

(al tocar «Entrar como visitante»)
Entrar como visitante
Tu alias público
(campo)
Es lo que se ve. Nunca se muestra tu correo.
Elegí una contraseña
Al menos 8 letras, números o signos.
¿En qué departamento te movés?
(lista: Elegí un departamento / 25 de Mayo / 9 de Julio / Albardón / Angaco / Calingasta / Capital / Caucete / Chimbas / Iglesia / Jáchal / Pocito / Rawson / Rivadavia / San Martín / Santa Lucía / Sarmiento / Ullum / Valle Fértil / Zonda)
¿En qué lugar te movés?
(lista: Primero elegí el departamento)
Lo declarás vos. La plataforma nunca te ubica.
[ Qué guardamos y para qué ]
[ Entrar como visitante y continuar ]

(al abrir el enlace del correo)
Tu correo
✓ Tu correo quedó confirmado.
Ya podés recuperar la contraseña si un día la perdés.
[ Ir a Mi cuenta ] → Mi cuenta

(al abrir un enlace del correo vencido o usado)
Tu correo
Este enlace ya no sirve
Venció o ya se usó.
[ Mandarme otro ]

(al tocar «Mandarme otro»)
Listo. Te mandamos otro. Usá el último que te llegue.

(al tocar «Crear cuenta y continuar»)
Listo: tu cuenta está creada.
Falta un paso: confirmá tu correo
Te mandamos un enlace. Abrilo desde este teléfono o desde cualquier otro.
Mientras tanto podés usar tu cuenta. Sin confirmar el correo no vas a poder recuperar la contraseña.
[ Mandarlo de nuevo ]
¿Dónde vivís?
Si declarás tu zona, te mostramos lo que pasa cerca y podés seguir los pedidos de tu departamento. Nunca pedimos tu domicilio.
[ Declarar mi zona ] → Selector de lugar
[ Seguir donde estaba ] → Reportar, paso 1
[ Ir a Mi cuenta ] → Mi cuenta

(al tocar «Mandarlo de nuevo»)
Listo. Te lo mandamos de nuevo.

(al elegir el departamento)
(lista: Elegí un lugar / Angualasto / Bella Vista / Las Flores / Pismanta / Rodeo (incl. Colola) / Tudcum / Villa Iglesia)

(al tocar «Entrar como visitante y continuar»)
Listo: entraste como visitante.
Falta un paso: confirmá tu correo
Te mandamos un enlace. Abrilo desde este teléfono o desde cualquier otro.
Mientras tanto podés usar tu cuenta. Sin confirmar el correo no vas a poder recuperar la contraseña.
[ Mandarlo de nuevo ]
[ Seguir donde estaba ] → Reportar, paso 1
[ Ir a Mi cuenta ] → Mi cuenta

(si la cuenta tiene el segundo paso)
Después de la contraseña se abre «Entrar con código».
```

### Recuperar la contraseña

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-clave)

**Para qué:** volver a entrar cuando se olvidó la contraseña.

**Cómo se comporta:**

- La respuesta es la misma exista o no la cuenta.
- El enlace sirve una vez y vence en 1 hora. Pedir otro anula el anterior.
- Hay un límite de pedidos seguidos, por correo y por conexión.

**Aceptación:**

- Con un correo sin cuenta se ve «Revisá tu correo», igual que con uno que la tiene.
- Un enlace ya usado abre «Este enlace ya no sirve».

**Textos, en orden:**

```text
[ Ingresar ] → Ingresar
Recuperar la contraseña
Escribí el correo de tu cuenta. Te mandamos un enlace para elegir una nueva.
Tu correo
(campo: correo: «vos@ejemplo.com»)
[ Mandarme el enlace ]
¿Ya no usás ese correo?
Sin ese correo no podemos comprobar que la cuenta es tuya, así que no la podemos recuperar. Podés crear otra. Lo que reportaste sigue publicado, sin tu nombre.
[ Crear otra cuenta ] → Ingresar

(si falta algo o hay un error, uno por vez)
Revisá el correo: parece que le falta algo.
Pediste el enlace muchas veces seguidas. Esperá unos minutos y probá de nuevo.
No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un momento.

(al tocar «Mandarme el enlace»)
[ Ingresar ] → Ingresar
Revisá tu correo
✓ Pedido recibido.
Si hay una cuenta con ese correo, en unos minutos te llega un enlace.
No decimos si la cuenta existe, para cuidar a quien la tiene.
Sobre el enlace
- Sirve una sola vez.
- Vence en 1 hora.
- Si pedís otro, el anterior deja de servir.
¿No te llegó?
Mirá en el correo no deseado y fijate si lo escribiste bien.
[ Mandarlo de nuevo ]
[ Escribir otro correo ]
¿Ya no usás ese correo?
Sin ese correo no podemos comprobar que la cuenta es tuya, así que no la podemos recuperar. Podés crear otra. Lo que reportaste sigue publicado, sin tu nombre.
[ Crear otra cuenta ] → Ingresar

(al tocar «Mandarlo de nuevo»)
Listo. Te mandamos otro. Usá el último que te llegue.
```

### Elegir una contraseña nueva

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-clavenueva)

**Para qué:** elegir la contraseña nueva desde el enlace del correo.

**Cómo se comporta:**

- Al guardarla se cierran todas las sesiones, también la de este teléfono.
- La pantalla no muestra de qué correo es la cuenta.

**Aceptación:**

- La contraseña anterior deja de servir en el momento.
- Volver atrás después de guardar no permite usar el enlace otra vez.

**Textos, en orden:**

```text
Elegí una contraseña nueva
Llegaste desde el enlace que te mandamos por correo.
Contraseña nueva
(campo: contraseña)
[ Mostrar ]
Al menos 8 letras, números o signos.
No uses la misma que en otras páginas.
[ Guardar la contraseña ]
¿No lo pediste vos?
Cerrá esta página. Si nadie usa el enlace, tu contraseña sigue igual.

(si falta algo o hay un error, uno por vez)
Elegí una contraseña más larga: al menos 8 letras, números o signos.

(al tocar «Guardar la contraseña»)
Tu contraseña cambió
✓ Ya podés usar la nueva.
Por seguridad cerramos tu sesión en todos los dispositivos. Ingresá de nuevo.
[ Ingresar ] → Ingresar

(si el enlace venció o ya se usó)
Este enlace ya no sirve
Venció, ya se usó o pediste otro después. Tu contraseña sigue igual.
[ Pedir otro enlace ] → Recuperar la contraseña
[ Volver a ingresar ] → Ingresar
```

### Corregir mis datos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-corregir)

**Para qué:** cambiar el nombre visible, el correo o la contraseña.

**Cómo se comporta:**

- Cada parte tiene su botón y se guarda sola. Un error en una no borra lo escrito en las otras.
- Cambiar el correo y la contraseña pide la contraseña de ahora.
- El correo cambia recién cuando se abre el enlace que llega al nuevo. El de antes recibe un aviso.
- Al cambiar la contraseña se cierran las otras sesiones y esta sigue.

**Aceptación:**

- El correo actual se muestra tapado, con la primera letra y el dominio.
- Quien no abre el enlace sigue entrando con el correo de antes.

**Textos, en orden:**

```text
[ Mi cuenta ] → Mi cuenta
Corregir mis datos
Cada parte se guarda por separado.
Nombre visible
Cómo querés que te diga la plataforma
(campo)
Lo ves vos. En tus reportes, propuestas y respuestas no aparece ningún nombre.
[ Guardar el nombre ]
Correo
Ahora: v•••••@ejemplo.com
Correo nuevo
(campo: correo: «vos@ejemplo.com»)
Tu contraseña
(campo: contraseña)
[ Mostrar ]
[ Cambiar el correo ]
Contraseña
La de ahora
(campo: contraseña)
[ Mostrar ]
La nueva
(campo: contraseña)
[ Mostrar ]
Al menos 8 letras, números o signos.
[ Cambiar la contraseña ]
[ No me acuerdo de la de ahora ] → Recuperar la contraseña
La zona donde vivís
Se cambia desde Mi cuenta. No es tu domicilio y nadie la verifica.
[ Cambiar mi zona ] → Selector de lugar

(si falta algo o hay un error, uno por vez)
Revisá el correo nuevo: parece que le falta algo.
Escribí la contraseña que usás ahora.
Escribí un nombre de al menos 3 letras.
Elegí una contraseña más larga: al menos 8 letras, números o signos.
Escribí tu contraseña para confirmar que sos vos.

(al tocar «Guardar el nombre»)
✓ Listo. Tu nombre visible es vecino_ejemplo.

(al tocar «Cambiar el correo»)
✓ Te mandamos un enlace al correo nuevo. Hasta que lo abras, seguís entrando con el de antes. También avisamos al de antes.

(al tocar «Cambiar la contraseña»)
✓ Tu contraseña cambió. Cerramos tu sesión en los otros dispositivos.
```

### Borrar mi cuenta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-borrar)

**Para qué:** borrar la cuenta y entender antes qué se va y qué queda.

**Cómo se comporta:**

- Se borra en el momento. No hay período de espera ni se puede recuperar.
- Lo que ya se publicó queda, sin el nombre. El apoyo a propuestas se resta.
- Si se marcó la casilla de los datos propios, una persona revisora mira esos textos en 5 días hábiles como máximo. Si no se marcó, ese renglón no aparece al terminar.
- Quien tiene un rol tiene que dejarlo antes. La plataforma no puede negarle el borrado.
- Si la cuenta es titular de un comercio, el comercio queda publicado y sin titular.
- La confirmación es dentro de la página, con la contraseña y la casilla. No se usa una ventana del navegador.

**Aceptación:**

- Después de borrar, no se puede entrar con ese correo y el correo ya no está en la base.
- El teléfono que cargó para ofrecer algo tampoco queda en la base.
- Un reporte de esa persona se sigue leyendo y no dice de quién es.
- Una propuesta que tenía su apoyo muestra uno menos, con la regla del mínimo de 5.

**Textos, en orden:**

```text
[ Mi cuenta ] → Mi cuenta
Borrar mi cuenta
Es tu derecho (Ley 25.326). Se borra en el momento y no se puede deshacer.
Qué se borra
- Tu correo, tu contraseña y tu nombre visible.
- La zona que declaraste.
- El teléfono que cargaste, si ofrecías algo.
- Lo que seguís y tus borradores.
- Tu apoyo a propuestas: dejás de contar.
Qué queda, sin tu nombre
- Tus reportes y tus propuestas publicadas.
- Lo que contaste sobre cómo está un lugar.
- El registro de que eso pasó y cuándo, en el libro de sellos.
Queda porque otros vecinos se apoyaron en eso. Nadie puede llegar a vos desde ahí.
Antes de irte
[ Descargar mis datos ]
Una copia de los datos de tu cuenta y de los registros de lo que hiciste. Después de borrar, ya no se puede pedir.
[ ] En algo que escribí puede haber datos míos. Pido que una persona lo revise y los saque.
Confirmá que sos vos
Tu contraseña
(campo: contraseña)
[ Mostrar ]
[ ] Entiendo que no se puede deshacer.
[ Borrar mi cuenta para siempre ]
[ No, volver a Mi cuenta ] → Mi cuenta

(si falta algo o hay un error, uno por vez)
Escribí tu contraseña para confirmar que sos vos.
Esa no es tu contraseña. Probá de nuevo.
Marcá que entendés que no se puede deshacer.

(al tocar «Descargar mis datos»)
[ Descargando… ]

(si la cuenta tiene un rol, antes de «Qué se borra»)
Borrar mi cuenta
Es tu derecho (Ley 25.326). Se borra en el momento y no se puede deshacer.
Antes hay que quitar tu rol
Tu cuenta revisa reportes de Caucete.
Pedile a la administración que te quite esa tarea y volvé acá. Así ningún pendiente queda sin quien lo mire. No te pueden negar el borrado.

(si la cuenta es titular de un comercio, antes de «Qué se borra»)
Tenés un comercio a tu nombre
Queda publicado, pero sin titular: nadie puede cambiarlo ni leer sus mensajes hasta que otra persona lo reclame. Si no querés que se vea, retiralo antes desde Mi comercio.

(cuando termina de bajar)
[ ✓ Se descargó el archivo ]

(al borrar)
Tu cuenta se borró
✓ Ya no guardamos tu correo ni tu contraseña.
Cerramos tu sesión en todos los dispositivos.
Una persona revisora va a mirar tus textos y sacar lo que te identifique, en 5 días hábiles como máximo.
Podés seguir mirando la plataforma sin cuenta, y crear otra cuando quieras.
[ Ir al inicio ] → Mi lugar
```

### Programado (EV-376): «Textos para revisar» (`#/gestion/textos`)

La casilla necesita dónde contestarla. Es una pantalla de Gestión, solo para quien modera.

- La lista dice dónde está escrito cada texto y hasta qué día hay que mirarlo. Primero, lo que vence antes. No dice de quién es ni cuáles son de la misma persona.
- El texto se ve al abrirlo, y queda anotado quién lo abrió.
- Quien revisa elige: dejarlo como está, sacar una parte o sacar todo el texto. Solo se saca: nadie reescribe lo que dijo otra persona. En su lugar queda «[dato sacado]» o «[Texto sacado porque tenía datos de una persona]».
- No se puede deshacer. Al terminar, el pedido se borra.
- Si marcó la casilla y no quedó ningún texto, al final dice «No quedó ningún texto tuyo para revisar.»

### Mi cuenta

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-micuenta)

**Para qué:** encontrar lo propio: reportes, lo que uno sigue, la zona, los datos y la apariencia.

**Cómo se comporta:**

- Es la pantalla del WP-2.9. Cambian tres cosas: «Lo que seguís» pasa a tener pantalla propia (G2), «Corregir mis datos» y «Borrar mi cuenta» abren la suya, y «Mis reportes» pasa de página de verdad.
- De a 10 reportes, del más nuevo al más viejo. Con 10 o menos no aparecen «Anterior» ni «Siguiente».
- La apariencia se aplica al tocarla y queda guardada en el teléfono.
- Arriba dice cuántos avisos nuevos hay.
- Desde acá se activa el segundo paso y se ve a quiénes se bloqueó.

**Aceptación:**

- Con 12 reportes, «Siguiente» muestra los 2 que faltan y dice «Mostrando 11 a 12 de 12».
- Una visita no ve «Mis reportes».

**Textos, en orden:**

```text
Mi cuenta
Entraste como vecino_ejemplo.
Sos vecino de Centro. Lo declaraste vos: la plataforma no lo verifica y nunca guarda tu domicilio.
Mis reportes
Luminaria
13 dic 2026
●●●○ · En gestión
Último cambio: Se pidió reparación al organismo.
Vereda
2 dic 2026
●●●● · Resuelto
Último cambio: Reparada, confirmado en el lugar.
Mostrando 1 a 10 de 12
[ Anterior ]
[ Siguiente ]
Lo que seguís
1 borrador y 2 novedades.
[ Ver lo que seguís ] → G2
[ Avisos para mí: 3 nuevos ] → Avisos para mí
Dónde vivís
Centro, Capital
[ Cambiar mi zona ] → Selector de lugar
La zona la declarás vos. No es tu domicilio y nadie la verifica.
Tus datos
La ley de protección de datos personales (Ley 25.326) te deja ver, corregir y borrar lo que guardamos de vos.
[ Descargar mis datos ]
Una copia de los datos de tu cuenta y de los registros de lo que hiciste.
[ Corregir mis datos ] → Corregir mis datos
[ Segundo paso para entrar ] → Activar el segundo paso
[ A quiénes bloqueé ] → Bloquear
[ Cerrar sesión en todos los dispositivos ]
Cierra tu sesión en todos tus dispositivos, también en este. Después tenés que ingresar de nuevo.
[ Borrar mi cuenta ] → Borrar mi cuenta
Tu código de cuenta
a41f-92d0-77c3
[ Copiar ]
Si la dirección de hito te pide acreditar tu práctica, pasale este código.
Acreditación de tu práctica: todavía no. La da la dirección de hito con tu código de cuenta.
Apariencia
[ Automático ]
[ Claro ]
[ Oscuro ]
[ Cerrar sesión ] → Ingresar

(al tocar «Siguiente»)
Arbolado | 4 sep 2026
Resuelto
Basura | 21 ago 2026
No corresponde
Mostrando 11 a 12 de 12

(al tocar «Descargar mis datos», cuando termina)
✓ La copia quedó en las descargas de tu teléfono.

(al tocar «Cerrar sesión en todos los dispositivos»)
¿Cerramos tu sesión en todos los dispositivos?
[ Sí, cerrar todas ] → Ingresar
[ Volver ]

(al tocar «Copiar»)
✓ Código copiado.
```

### Entrar con código

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-codigo)

**Para qué:** entrar con el código de la aplicación después de la contraseña.

**Cómo se comporta:**

- Aparece solo si la cuenta tiene el segundo paso activado.
- Se puede no pedirlo por 12 horas en ese teléfono. Nunca viene marcado y no reemplaza la contraseña.
- Sin la aplicación sirve uno de los códigos de repuesto. Dice cuántos quedan.
- Sin ninguno de los dos, una persona comprueba quién es y saca el segundo paso.
- La misma pantalla confirma un cambio importante: la cuenta para cobrar, el WhatsApp, el equipo o bajar los datos.
- Cada entrada desde un teléfono nuevo se avisa. «No fui yo» cierra todas las sesiones.
- Quien perdió el teléfono y los códigos escribe al correo de ayuda. **Regla ratificada por la DH (24-dic-2026):** antes de sacar el segundo paso se avisa y se esperan 24 horas. El otro lado está en «Recuperar una cuenta».

**Aceptación:**

- Con la contraseña sola no se abre ninguna sesión.
- Cada código sirve una vez. A los 5 intentos hay que esperar 5 minutos.
- Al abrirse, el foco va al campo del código. Se puede pegar y el teclado es de números.
- El aviso dice cuándo entraron, no dónde estaba el teléfono.
- El aviso de teléfono nuevo y la confirmación de cambios importantes no están en el #1144: se programan con lo que protegen.

**Textos, en orden:**

```text
[ Ingresar ] → Ingresar
Un paso más
Tu contraseña está bien. Falta el código.
Código de tu aplicación
(campo)
Son 6 números. Cambia cada 30 segundos.
[ ] No pedirlo por 12 horas en este teléfono
No lo marques en un teléfono prestado.
[ Entrar ]
[ No tengo la aplicación acá ]
Nadie de la plataforma te lo va a pedir, ni por teléfono ni por mensaje.

(si falta algo o hay un error, uno por vez)
Son 6 números.
Tiene 10 letras y números. Copialo como lo guardaste.
Probaste 5 veces. Esperá 5 minutos y volvé a intentar.
Ese código no es. Fijate que no haya cambiado. Te quedan 4.

(al tocar «No tengo la aplicación acá»)
[ Ingresar ] → Ingresar
Código de repuesto
Tu contraseña está bien. Falta el código.
Código de repuesto
(campo)
Uno de los 8 que guardaste. Cada uno sirve una sola vez.
[ Entrar con este código ]
[ Volver al código de la aplicación ]
[ Tampoco tengo los de repuesto ]

(al tocar «Tampoco tengo los de repuesto»)
[ Ingresar ] → Ingresar
Recuperar la cuenta
Tu contraseña está bien. Falta el código.
Hay que comprobar que sos vos
Sin el teléfono y sin los códigos, no podemos abrir la cuenta desde acá.
Escribí a [correo de ayuda]. Una persona lo comprueba con los datos que ya estaban en tu cuenta. Te avisamos y esperamos 24 horas, por si no fuiste vos. Después entrás y lo activás de nuevo.
Mientras tanto podés mirar todo sin cuenta. Tu comercio sigue publicado.
[ Encontré un código de repuesto ]

(antes de un cambio importante, con la sesión abierta)
Confirmá que sos vos
Vas a cambiar la cuenta para cobrar.
[ Confirmar ]

(al quinto intento equivocado)
[ Ingresar ] → Ingresar
Un paso más
Tu contraseña está bien. Falta el código.
Si no fuiste vos
Alguien tiene tu contraseña, pero no pudo entrar.
[ Cambiar la contraseña ] → Elegir una contraseña nueva
[ Usar un código de repuesto ]

(al entrar desde un teléfono nuevo, en la próxima visita)
[ Ingresar ] → Ingresar
¿Fuiste vos?
Te avisamos cada vez que se entra desde un teléfono nuevo.
Entraron a tu cuenta
Cuándo | hoy, a las 10:12
Desde | un teléfono nuevo
No guardamos dónde estaba.
[ Fui yo ]
[ No fui yo ]

(al tocar «Fui yo»)
[ Ingresar ] → Ingresar
Tu cuenta
Eras vos.
✓ Gracias. No hay que hacer nada más.
[ Ir a Mi cuenta ] → Mi cuenta

(al tocar «No fui yo»)
[ Ingresar ] → Ingresar
Tu cuenta
Entró otra persona.
Cerramos todas las sesiones
Quien entró ya no puede seguir. Ahora cambiá la contraseña.
[ Cambiar la contraseña ] → Elegir una contraseña nueva
[ Hacer códigos de repuesto nuevos ] → Activar el segundo paso

(al entrar)
[ Ingresar ] → Ingresar
Listo
La contraseña y el código están bien.
✓ Entraste.
[ Seguir ] → Mi comercio
[ Ir a Mi cuenta ] → Mi cuenta

(al entrar con uno de repuesto)
[ Ingresar ] → Ingresar
Listo
La contraseña y el código están bien.
✓ Entraste.
Te quedan 7 códigos de repuesto.
[ Hacer códigos nuevos ] → Activar el segundo paso
[ Seguir ] → Mi comercio
[ Ir a Mi cuenta ] → Mi cuenta
```

### Activar el segundo paso

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-segundopaso)

**Para qué:** sumar un código a la contraseña, en tres pasos.

**Cómo se comporta:**

- Primero explica para qué sirve y qué hace falta.
- Los pasos son tres: sumar la cuenta a la aplicación, probar un código y guardar los 8 de repuesto.
- La clave se agrega con un enlace que abre la aplicación o copiándola. No hace falta otro teléfono.
- Es obligatorio para quien vende, modera o administra. Para el resto es opcional.
- Quien modera o administra escribe además el código de un solo uso que recibió con el rol y vence a los 3 días. El dibujo no lo muestra: el campo y su texto son los del #1144.

**Aceptación:**

- No queda activo hasta probar un código bueno.
- Los códigos de repuesto se muestran una sola vez. No se termina sin marcar que se guardaron.
- Activarlo o sacarlo cierra las otras sesiones.
- Quien vende, modera o administra no lo puede sacar desde acá.
- No se usan mensajes de texto.

**Textos, en orden:**

```text
[ Mi cuenta ] → Mi cuenta
Cuidá tu cuenta con un segundo paso
Protege tu plata y los datos de quienes te compran.
Cómo funciona
- Entrás con tu contraseña, como siempre.
- Después ponés 6 números que muestra una aplicación en tu teléfono.
- Si alguien consigue tu contraseña, igual no puede entrar.
Qué hace falta
Una aplicación de códigos. Hay varias gratis en la tienda de tu teléfono: buscá «códigos de autenticación».
Anda sin conexión. No usamos mensajes de texto, porque se pueden robar cambiando el chip.
¿Es obligatorio?
Sí para quien vende, modera o administra. Para el resto es opcional.
[ Empezar ]
Son tres pasos y lleva unos minutos.

(si falta algo o hay un error, uno por vez)
Son 6 números.
Ese código no es. Si ya lo usaste, esperá el próximo: cada uno sirve una sola vez. Si es nuevo, revisá que la hora del teléfono sea automática.
Guardalos primero y marcá la casilla.

(al tocar «Empezar»)
[ Mi cuenta ] → Mi cuenta
Tu aplicación
Paso 1 de 3
Sumá la cuenta a tu aplicación
[ Abrir mi aplicación ]
Si no se abre
Copiá esta clave y pegala en la aplicación.
[clave de 32 letras y números]
[ Copiar la clave ]
No se la pases a nadie.
[ Ya la sumé ]

(con el segundo paso activado)
[ Mi cuenta ] → Mi cuenta
Segundo paso activado
Desde el 14 dic.
✓ Tu cuenta pide un código para entrar.
Cuándo te lo pedimos
- Al entrar.
- Antes de cambiar la cuenta para cobrar, el WhatsApp o el equipo.
- Antes de descargar tus datos.
Códigos de repuesto
Te quedan 8.
[ Hacer 8 nuevos ]
Los de antes dejan de servir.
Teléfonos que no lo piden por 12 horas
Este teléfono | hasta las 22:12
[ Pedirlo de nuevo acá ]
[ Cambié de teléfono ]
Si vendés, moderás o administrás, no se puede sacar.
[ Volver a Mi cuenta ] → Mi cuenta

(al probar el código, y al tocar «Hacer 8 nuevos»)
[ Mi cuenta ] → Mi cuenta
Guardá los de repuesto
Paso 3 de 3
Tus 8 códigos de repuesto
Sirven si perdés el teléfono. Cada uno, una sola vez.
[ Descargarlos ]
[ Copiar los 8 ]
- {código de repuesto}
{…}
Se muestran una sola vez. Guardalos fuera de este teléfono: anotados en papel, por ejemplo.
[ ] Ya los guardé
[ Terminar ]

(al tocar «Pedirlo de nuevo acá»)
✓ La próxima vez te lo pedimos.

(al tocar «Abrir mi aplicación»)
Se abre la aplicación y suma la cuenta sola.

(al tocar «Copiar la clave»)
[ ✓ Clave copiada ]

(al tocar «Ya la sumé»)
[ Mi cuenta ] → Mi cuenta
Probalo
Paso 2 de 3
Los 6 números que ves ahora
(campo)
Si están por cambiar, esperá los próximos.
[ Probar el código ]
[ Volver a la clave ]

(al tocar «Copiar los 8»)
[ ✓ Copiados ]

(al tocar «Descargarlos»)
[ ✓ Descargados ]
```

### Gestión · Pendientes

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-gestion-lista)

**Para qué:** ver qué espera una decisión y resolverlo sin perderse.

**Cómo se comporta:**

- Es la bandeja del WP-2.12. Se suman dos filtros, «Planificación» y «Altas, reclamos y sello», y se decide sin salir de la lista.
- El orden es del más antiguo al más nuevo, sin urgencias ni puntajes. De a 10.
- Una fila con pantalla propia la abre: planificación va a G3, G8, E10 o P13, y un reporte con confirmaciones de vecinos va al cierre.
- Las demás abren «Decidir» en la misma página, con las opciones de ese caso.
- Un comercio ya publicado no entra en la cola: se busca por nombre o por código.
- Si una de las listas falla, se muestran las otras y se dice cuál falta.
- «Ferias y avisos» junta las ferias, lo de Dar y reusar y lo de Qué hay este mes.
- Lleva a «Avisos y segundas revisiones».
- Lleva a «Comprobar titulares» y a «Ofertas frenadas».
- Una oferta que frenó el control automático aparece en «Ofertas» con su motivo.

**Aceptación:**

- Quien armó una propuesta no la ve entre las que puede revisar.
- El sello de economía social lo decide alguien de otra organización.
- Una propuesta presentada no aparece mientras espera novedades: lo que contesta el organismo lo registra quien la armó (G4) (decisión de la DH, 24-dic-2026). Vuelve a aparecer cuando hay que comprobar que la obra quedó hecha (G3).
- Con 18 pendientes se llega al último con «Siguiente», y los filtros suman lo mismo que «Todo».

**Textos, en orden:**

```text
Gestión
[ Cargas de datos ] → Cargas de datos
[ Funciones por lugar ] → Funciones por lugar
[ Comprobar titulares ] → Comprobar titulares
[ Ofertas frenadas ] → Ofertas frenadas
[ Avisos y segundas revisiones ] → Avisos y segundas revisiones
[ Todo ]
[ Reportes ]
[ Planificación ]
[ Ofertas ]
[ Altas, reclamos y sello ]
[ Comercios ]
[ Recursos propuestos ]
[ Oportunidades ]
[ Fichas ]
[ Ferias y avisos ]
Pendientes · del más antiguo al más nuevo
[ Solución del catálogo · Entró 1 dic · Rampa o vado accesible en esquina · Sirve para todos los lugares · Falta la revisión técnica ] → G8
[ Reporte · Entró 3 dic · Vereda rota frente a la escuela · Caucete · ●●○○ · En evaluación ]
[ Reclamo de titularidad · Entró 4 dic · Panadería de ejemplo · Centro · Por revisar ]
[ Reporte para ubicar · Entró 5 dic · El cartel de la entrada no se lee · Plazas y parques · Falta decir el tema ] → E10
[ Oferta · Entró 5 dic · Delivery de facturas · [comercio] · Pendiente de validación ]
[ Oferta · Entró 14 dic · Pan sin sal · Panadería de ejemplo · Frenada por el control automático ]
[ Reporte para ubicar · Entró 6 dic · No hay sombra en los juegos · Plazas y parques · Falta confirmar la plaza ] → E10
[ Comercio nuevo · Entró 6 dic · Kiosco de ejemplo · Trinidad · Por revisar ]
[ Recurso propuesto · Entró 7 dic · Canchita del barrio · Chimbas · Propuesto ]
[ Oportunidad · Entró 8 dic · Una huerta en el terreno vacío · Pocito · Recibida ]
Mostrando 1 a 10 de 18 · Página 1 de 2
[ Anterior ]
[ Siguiente ]
Un comercio por código
Si tenés el código de un comercio, podés ir directo y decidir acá.
Código del comercio
(campo)
Pasar a
( ) Publicar
( ) No publicar
Motivo público
Lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
(campo)
{n} de 10 caracteres como mínimo
[ Guardar decisión ]

(si falta algo o hay un error, uno por vez)
Escribí el código del comercio.
Elegí a qué estado pasa.
El motivo necesita al menos 10 caracteres.
El motivo parece incluir datos personales. Sacalos y probá de nuevo.
Alguien ya decidió esto mientras lo mirabas. Actualizá para ver cómo está.
Ya estaba en ese estado.
Tu cuenta no tiene permiso para decidir sobre esto.

(al tocar «Reportes»)
[ Reporte · Entró 9 dic · Luminaria apagada en la esquina · Centro · 3 vecinos dicen que se arregló · ●●●○ · En gestión ] → Cierre con confirmaciones
[ Reporte · Entró 10 dic · Árbol caído sobre la vereda · Rawson · ●○○○ · Recibido ]
Mostrando 1 a 3 de 3

(al tocar «Planificación»)
[ Propuesta · Entró 12 dic · Señal y recorridos en la parada · Av. de los Ríos · Sin revisar ] → P13
Mostrando 1 a 5 de 5
[ Ver las propuestas de un corredor ] → P12
[ Cargar una plaza o un parque ] → E10
Quien arma una propuesta no la revisa: esas las ve otra persona.

(al tocar «Ofertas»)
Mostrando 1 a 2 de 2

(al tocar «Altas, reclamos y sello»)
[ Sello de economía social · Entró 8 dic · Cooperativa de ejemplo · Concepción · Por revisar ]
Mostrando 1 a 3 de 3

(al tocar «Comercios»)
Comercios publicados · en orden alfabético
Buscá un comercio por nombre
[ Comercio · Almacén de ejemplo · Rawson · Publicado ]
[ Comercio · Kiosco de ejemplo · Centro · Publicado ]
[ Comercio · Panadería de ejemplo · Caucete · Publicado ]
[ Comercio · Verdulería de ejemplo · Chimbas · Publicado ]
Mostrando 1 a 4 de 4
(campo)

(al tocar «Recursos propuestos»)
Mostrando 1 a 1 de 1

(al tocar «Oportunidades»)
[ Oportunidad · Entró 8 dic · Una huerta en el terreno vacío · Pocito · Recibida ]
Mostrando 1 a 1 de 1

(al tocar «Fichas»)
[ Ficha · Entró 11 dic · El aljibe de la plaza · Jáchal · Testimonio ]
Mostrando 1 a 1 de 1

(al tocar «Ferias y avisos»)
[ Feria · Entró 13 dic · Feria del domingo · Desamparados · Por revisar ]
[ Dar y reusar · Entró 13 dic · Cuna de madera · Centro · Por revisar ]
[ Qué hay este mes · Entró 14 dic · Uva de mesa · Caucete · Por revisar ]
Mostrando 1 a 3 de 3

(al tocar «Feria», después de «Ferias y avisos»)
[ Volver a la lista ]
Decidir
Feria · Desamparados
Feria del domingo
Domingo 20 dic, de 9 a 13, en la plaza. Dice que la municipalidad la autorizó.
Estado ahora: | Por revisar
Pasar a
( ) Pedir que lo corrija
Motivo público
Este motivo lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
(campo)
{n} de 10 caracteres como mínimo
[ Guardar decisión ]
[ Cancelar ]

(al tocar algo que se decide acá; las opciones de cada caso están en la tabla)
[ Volver a la lista ]
Decidir
Reporte · Caucete
Vereda rota frente a la escuela
«Vereda rota frente a la escuela.»
Estado ahora: | ●●○○ · En evaluación
Pasar a
( ) En gestión
Motivo público
Este motivo lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
(campo)
{n} de 10 caracteres como mínimo
[ Guardar decisión ]
[ Cancelar ]

(al tocar «Siguiente»)
[ Sello de economía social · Entró 8 dic · Cooperativa de ejemplo · Concepción · Por revisar ]
[ Reporte · Entró 9 dic · Luminaria apagada en la esquina · Centro · 3 vecinos dicen que se arregló · ●●●○ · En gestión ] → Cierre con confirmaciones
[ Reporte · Entró 10 dic · Árbol caído sobre la vereda · Rawson · ●○○○ · Recibido ]
[ Ficha · Entró 11 dic · El aljibe de la plaza · Jáchal · Testimonio ]
[ Propuesta · Entró 12 dic · Señal y recorridos en la parada · Av. de los Ríos · Sin revisar ] → P13
[ Feria · Entró 13 dic · Feria del domingo · Desamparados · Por revisar ]
[ Dar y reusar · Entró 13 dic · Cuna de madera · Centro · Por revisar ]
[ Qué hay este mes · Entró 14 dic · Uva de mesa · Caucete · Por revisar ]
Mostrando 11 a 18 de 18 · Página 2 de 2

(en «Planificación», si una obra ya terminó)
[ Propuesta presentada · Último registro 20 jun · Cartel y refugio · Av. de los Ríos · Falta comprobar que quedó hecha ] → G3
[ Propuesta · Entró 12 dic · Señal y recorridos en la parada · Av. de los Ríos · Sin revisar ] → P13
Mostrando 1 a 5 de 5
[ Ver las propuestas de un corredor ] → P12
[ Cargar una plaza o un parque ] → E10
Quien arma una propuesta no la revisa: esas las ve otra persona.

(sin pendientes)
No hay pendientes. Todo lo que llegó ya tiene decisión.

(si no se pudo traer una de las listas)
No pudimos traer los reportes. Lo demás sí está al día. · [ Probar de nuevo ]

(si la cuenta no tiene permiso)
Gestión
Esta parte es solo para quienes moderan.
[ Volver a Más ] → Más

(al guardar la decisión de un comercio por código)
Vas a pasar el comercio a «Publicado». Queda registrado y no se borra.
[ Sí, guardar ]
[ Volver ]

(al confirmar)
✓ Listo. El comercio pasó a «Publicado».
[ Decidir otro ]

(en «Comercios», si la búsqueda no encuentra nada)
No hay comercios publicados con ese nombre.
```

Qué se puede decidir en cada caso:

| Qué es | Opciones | Queda en |
|---|---|---|
| Reporte | En gestión<br>No corresponde<br>En evaluación | En gestión<br>No corresponde<br>En evaluación |
| Reclamo de titularidad | Confirmar que es titular<br>No se puede confirmar | Titular comprobado<br>No confirmado |
| Oferta | Publicar<br>No publicar<br>Retirar de la vista pública | Publicada<br>No publicada<br>Retirada de la vista pública |
| Comercio nuevo | Publicar<br>No publicar | Publicado<br>No publicado |
| Recurso propuesto | Publicar en el mapa<br>No publicar | Publicado<br>No publicado |
| Oportunidad | En revisión<br>No sigue | En revisión<br>No sigue |
| Sello de economía social | Dar el sello por un año<br>No dar el sello | Con sello<br>Sin sello |
| Ficha | Corroborada por una persona<br>Corroborada en un taller<br>No publicar | Corroborada por una persona<br>Corroborada en un taller<br>No publicada |
| Feria | Publicar<br>Pedir que lo corrija<br>No publicar | Publicada<br>Para corregir<br>No publicada |
| Dar y reusar | Publicar<br>Pedir que lo corrija<br>No publicar | Publicado<br>Para corregir<br>No publicado |
| Qué hay este mes | Publicar<br>Pedir que lo corrija<br>No publicar | Publicado<br>Para corregir<br>No publicado |
| Comercio | Retirar de la vista pública<br>No corresponde | Retirado de la vista pública<br>No corresponde |

### Gestión · Decidir con motivo público

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-gestion-decision)

**Para qué:** decidir sobre un pendiente con un motivo que puede leer cualquiera.

**Cómo se comporta:**

- Nada viene elegido. Primero se confirma en la página y recién ahí se guarda.
- El motivo tiene 10 caracteres como mínimo y pasa por el filtro de datos personales.
- Si otra persona decidió antes, no se pisa: se avisa y se vuelve a cargar.

**Aceptación:**

- Después de guardar, el motivo se lee en el historial público y no dice quién decidió.
- Al volver a la lista, ese pendiente ya no está y el foco queda en el siguiente.

**Textos, en orden:**

```text
[ Volver a la lista ] → Gestión, pendientes
Decidir
Reporte · Caucete
Vereda rota frente a la escuela
«Vereda rota frente a la escuela.»
Estado ahora: | ●●○○ · En evaluación
Pasar a
( ) En gestión
( ) No corresponde
Motivo público
Este motivo lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
(campo)
{n} de 10 caracteres como mínimo
[ Guardar decisión ]
[ Cancelar ] → Gestión, pendientes

(si falta algo o hay un error, uno por vez)
Elegí a qué estado pasa.
El motivo necesita al menos 10 caracteres.
El motivo parece incluir datos personales. Sacalos y probá de nuevo.
Alguien ya decidió esto mientras lo mirabas. Actualizá para ver cómo está.
Ya estaba en ese estado.
Tu cuenta no tiene permiso para decidir sobre esto.

(al tocar «Guardar decisión», con todo completo)
Vas a pasar el reporte a «En gestión».
Queda registrado y no se borra.
Motivo: {motivo}
[ Sí, guardar ]
[ Volver ]

(si es una oferta)
Oferta · [comercio]
Delivery de facturas
«Facturas recién hechas, con envío en el barrio.»
Estado ahora: | Pendiente de validación
( ) Publicar
( ) No publicar
( ) Retirar de la vista pública

(si es un recurso)
Recurso propuesto · Chimbas
Canchita del barrio
«Canchita de tierra, abierta todo el día.»
Estado ahora: | Propuesto
( ) Publicar en el mapa
( ) No publicar

(si es una oportunidad)
Oportunidad · Pocito
Una huerta en el terreno vacío
«Hay un terreno vacío que podría ser una huerta.»
Estado ahora: | Recibida
( ) En revisión
( ) No sigue

(si es una ficha)
Ficha · Jáchal
El aljibe de la plaza
«Mi abuela contaba que de ahí sacaban agua todos.»
Estado ahora: | Testimonio
( ) Corroborada por una persona
( ) Corroborada en un taller
( ) No publicar

(al confirmar)
✓ Listo. El reporte pasó a «En gestión».
El motivo ya se puede leer en el historial.
[ Volver a la lista ] → Gestión, pendientes
```

### Gestión · Cargas de datos

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-cargas)

**Para qué:** saber de dónde salió cada carga de datos y hacerla avanzar.

**Cómo se comporta:**

- Es la ficha del WP-2.13, con el filtro por lugar funcionando y todos los errores del paso.
- Una carga avanza de a un paso y no vuelve atrás.
- Las que todavía no se publicaron no se listan: hace falta el código.

**Aceptación:**

- Moderación puede mirar la lista y no ve el formulario.
- Al elegir un lugar sin cargas aparece el aviso y «Ver todos los lugares».

**Textos, en orden:**

```text
[ Gestión ] → Gestión, pendientes
Cargas de datos
Cada carga cuenta de qué fuente viene, de qué fecha son los datos y por qué pasos pasó.
- Recibida → Revisada técnicamente → Validada en el territorio → Publicada
Lugar
(lista: Todos los lugares / 25 de Mayo / 9 de Julio / Albardón / Angaco / Calingasta / Capital / Caucete / Chimbas / Iglesia / Jáchal / Pocito / Rawson / Rivadavia / San Martín / Santa Lucía / Sarmiento / Ullum / Valle Fértil / Zonda)
[fuente] · [organismo]
Lugar: Capital
Datos al 30 nov 2026
Consultado el 2 dic 2026
Licencia: sin dato
Precisión: Una manzana
Pasó por: Se pasó a coordenadas del mapa
[ Detalle para quien audita ]
[fuente] · [organismo]
Lugar: Capital
Datos al 14 oct 2026
Consultado el 20 oct 2026
Licencia: sin dato
Precisión: sin dato
[ Detalle para quien audita ]
{…}
Mostrando 1 a 5 de 5
Acá solo aparecen las cargas que ya se publicaron.
Avanzar una carga
Una carga que todavía no se publicó no se puede listar. Necesitás su código.
Código de la carga
(campo)
Pasar a
(lista: Revisada técnicamente / Validada en el territorio / Publicada)
Motivo (opcional)
Hasta 500 caracteres. No escribas datos de personas.
(campo)
[ Avanzar ]

(si falta algo o hay un error, uno por vez)
Escribí el código de la carga.
Esa carga ya está en ese paso.
Ese no es el paso que sigue. Elegí el siguiente.
No encontramos una carga con ese código. Revisalo y probá de nuevo.

(al tocar «Avanzar», con el código)
Vas a pasar la carga a «Revisada técnicamente». Una carga solo avanza: no vuelve al paso anterior.
[ Sí, avanzar ]
[ Volver ]

(si no hay cargas publicadas de ese lugar)
Todavía no hay cargas publicadas de este lugar.
[ Ver todos los lugares ]

(al abrir «Detalle para quien audita»)
- Código de la carga: carga-ejemplo-1
- Tipo de fuente: [tipo]
- Sistema de coordenadas: [sistema]
- Huella del archivo: [huella]

(si la cuenta no es de administración, en lugar del formulario)
Solo la administración puede avanzar una carga.

(al avanzar a «Publicada»)
Vas a pasar la carga a «Publicada». Una carga solo avanza: no vuelve al paso anterior.
Desde ese momento la puede ver cualquiera.
[ Sí, avanzar ]
[ Volver ]

(al confirmar)
✓ Listo. La carga pasó a «Publicada».
[ Avanzar otra ]
```

### Gestión · Funciones por lugar

[Dibujo](https://claude.ai/artifact/HZvjQojiVXp2ZPsVEJVtZP#artboard-ola2-funciones)

**Para qué:** activar o pausar lo que se puede usar en cada lugar, con un motivo a la vista.

**Cómo se comporta:**

- Reemplaza la ficha provisoria del WP-2.14 («Capacidades por lugar»). En pantalla dice «Funciones».
- Lo que se decide en un departamento no baja a sus barrios, distritos ni parajes.
- Pausar frena lo nuevo. Lo publicado se sigue leyendo.
- Cada función en pausa muestra el texto que ve el vecino.

**Aceptación:**

- Un lugar sin registro muestra todo «Inactivo», nunca un error.
- El motivo que se escribe es el que se lee en la pantalla del vecino, sin cambios.
- Sin mandato sobre ese lugar no hay botones para activar ni pausar.

**Textos, en orden:**

```text
[ Gestión ] → Gestión, pendientes
Funciones por lugar
Qué se puede usar en cada lugar, desde cuándo y por qué.
Lugar
(lista: Capital / Capital · Centro / Caucete / Rawson)
Vale solo para este lugar, no para los de adentro.
Cuidados | Inactivo
Pedir y ofrecer ayuda entre vecinos.
[ Activar ]
Ofertas y comercios | Pausado
Lo que venden los comercios del lugar.
Desde el 5 dic 2026
Motivo: Falta quien valide las ofertas nuevas.
Así lo ve un vecino
«Ofertas y comercios» está en pausa en este lugar desde el 5 dic 2026. Motivo: Falta quien valide las ofertas nuevas.
[ Activar ]
Oportunidades | Inactivo
Ideas para mejorar un lugar que alguien puede tomar.
[ Activar ]
Planificación | Activo
Armar y apoyar propuestas para paradas, veredas, luz y sombra.
Desde el 10 dic 2026
Motivo: La asamblea lo pidió.
[ Pausar ]
Preguntar | Activo
Hacer preguntas sobre el lugar.
Desde el 1 dic 2026
Motivo: Hay datos con fuente para responder.
[ Pausar ]
Reportar | Activo
Avisar de un problema.
Desde el 1 dic 2026
Motivo: Se probó con vecinos y hay quien revise.
[ Pausar ]
[ Detalle para quien audita ]

(si falta algo o hay un error, uno por vez)
El motivo necesita al menos 10 caracteres.
Escribí qué decisión lo respalda.
El motivo parece incluir datos personales. Sacalos y probá de nuevo.

(en un lugar de adentro, por ejemplo «Centro»)
Ofertas y comercios | Inactivo
Planificación | Inactivo
[ Activar ]
Preguntar | Inactivo
[ Activar ]

(al tocar «Activar» o «Pausar»)
Motivo público
Lo puede leer cualquiera. No escribas nombres, teléfonos ni direcciones.
(campo)
{n} de 10 caracteres como mínimo
Qué decisión lo respalda
(campo: «Acta o resolución, con su fecha»)
[ Cancelar ]

(al elegir «Caucete»)
Ofertas y comercios | Inactivo
Planificación | Inactivo
[ Activar ]
Preguntar | Pausado
Desde el 9 dic 2026
Motivo: Todavía hay pocos datos con fuente.
«Preguntar» está en pausa en este lugar desde el 9 dic 2026. Motivo: Todavía hay pocos datos con fuente.
[ Activar ]
Desde el 3 dic 2026

(en un lugar sin nada activo, por ejemplo «Rawson»)
Este lugar todavía no tiene funciones activas.
Se puede mirar todo igual.
Ofertas y comercios | Inactivo
Planificación | Inactivo
[ Activar ]
Preguntar | Inactivo
[ Activar ]
Reportar | Inactivo
[ Activar ]

(al abrir «Detalle para quien audita»)
- Cada cambio deja un sello con la huella de la decisión que lo respalda.
- Si no hay registro, la función está inactiva en ese lugar.

(si la cuenta no tiene mandato)
Solo la administración, o quien tiene mandato sobre este lugar, puede activar o pausar.

(al tocar «Pausar», con todo completo)
Vas a pausar «Planificación» en Capital. Queda registrado y no se borra.
Lo que ya se publicó sigue a la vista. Solo se frena lo nuevo.
[ Sí, pausar ]
[ Volver ]

(al confirmar)
✓ «Planificación» quedó en pausa en Capital.
Planificación | Pausado
Desde el 15 dic 2026
Motivo: Falta quien revise.
Así lo ve un vecino
«Planificación» está en pausa en este lugar desde el 15 dic 2026. Motivo: Falta quien revise.
[ Activar ]
```

## 3. Qué falta antes de programarlas

- Un servicio para mandar correos. Sin eso no andan recuperar la contraseña, confirmar el correo ni cambiarlo.
- El segundo paso para moderar y administrar lo programa el PR #1144, con su propia pantalla en «Mi cuenta». Al pasar a este dibujo se conservan sus reglas. Faltan: pedirlo a quien vende, volver a pedirlo antes de un cambio importante, avisar una entrada desde un teléfono nuevo y hacer 8 códigos nuevos.
- El correo de ayuda para quien perdió el teléfono y los códigos, y quién comprueba que es esa persona.
- Las rutas del servidor para recuperar y cambiar la contraseña, confirmar y cambiar el correo, corregir los datos y borrar la cuenta. Hoy existen registrarse, ingresar, cerrar las sesiones, cambiar la residencia y bajar los propios datos.
- Los textos de privacidad y de condiciones que se aceptan al crear la cuenta, y la edad mínima: los define la DH.
- La lista de pendientes de planificación necesita las rutas de `PEDIDO_COLA_SERVIDOR_PLANIFICACION.md`. Hasta que existan, ese filtro no se muestra.
- «Funciones por lugar» espera el mandato por lugar del WP-1.8. Si al ratificarlo cambian las funciones o quién puede activarlas, se ajusta esta ficha.
