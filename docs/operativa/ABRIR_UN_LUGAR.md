# Abrir la plataforma en otro lugar

Guía para preparar un departamento y abrirlo (paquete 9.8, #1117). La puede seguir alguien que no programa; los pasos que necesitan a quien opera el servidor llevan **(servidor)**.

**La regla:** un lugar se abre recién cuando tiene una persona referente y dos que moderan. Sin eso, los reportes llegan y nadie contesta. Hasta entonces se puede mirar, pero no se invita a nadie.

## De un vistazo

| Paso | Listo cuando |
|---|---|
| 1. Elegir | Hay alguien del lugar que quiere hacerlo |
| 2. Equipo | Una persona referente ratificada y dos que moderan, con su segundo paso |
| 3. Datos | Cada dato de «Qué hay» dice su fuente, y se revisó con alguien de ahí |
| 4. Probar | Tres vecinos hacen las tres tareas sin ayuda |
| 5. Invitar | 30 a 50 personas entran con el enlace o el afiche |
| 6. Las primeras 8 semanas | Cada reporte tiene respuesta |

Los pasos 2 y 3 van a la vez. Si uno no se cumple, no se pasa al siguiente.

## 1. Elegir el lugar

- Empezar por un departamento, o por una parte: un barrio, una villa, un paraje. Los 19 departamentos y sus lugares ya están cargados.
- Preguntar antes que nada quién lo va a sostener: una unión vecinal, una escuela, un grupo que ya se junta. Si no aparece nadie, todavía no es el lugar.
- Mirar en qué está: «Dónde está la plataforma» (`#/territorio`) muestra los 19 departamentos. No es un orden ni una carrera.
- Avisar al municipio que se va a hacer. No hace falta un acuerdo para empezar, pero sin él hay que decirles a los vecinos que un reporte no es un reclamo oficial.

## 2. Armar el equipo

**La persona referente** conoce el lugar y dice si algo o alguien es de ahí. No decide por otros, no cobra y no representa al municipio.

1. Preguntarle si quiere, y acordar un alias. Nunca va su nombre y apellido.
2. Una cuenta de administración la propone en Gestión › Referentes › «Proponer a alguien».
3. **Otra** cuenta de administración la ratifica. Pide el acta y el código de su aplicación. Quien propone no ratifica, así que hacen falta dos.
4. La persona crea su cuenta y la une en «Lo que confirmo» (`#/mi/confirmo`) con el código que se le da. Empieza con RF, se ve una sola vez y sirve una sola vez.

**Las dos personas que moderan** leen lo que llega y deciden. Cada una:

1. Crea su cuenta desde la plataforma, como cualquiera.
2. **(servidor)** Recibe el rol. Todavía no hay una pantalla para esto: se hace en la base, con el correo de la cuenta. Antes, confirmar con la persona que ese correo es el suyo.

   ```sql
   UPDATE usuarios SET rol = 'moderador' WHERE email = '<correo>' AND rol = 'ciudadano' RETURNING id, rol;
   ```

   Tiene que contestar una sola fila. Anotar fuera de la plataforma a quién se le dio, cuándo y quién lo pidió: este cambio no deja sello.
3. **(servidor)** Recibe el código del segundo paso: `segundo-paso permiso <id>` (`docs/RUNBOOK.md`, secciones 1 y 4). Se le pasa por un medio que no sea su correo, y vence a los tres días.
4. Sale, vuelve a entrar y activa el segundo paso en «Mi cuenta». Sin eso no puede moderar.

Antes de abrir, acordar entre las tres:

- Quién mira cada día, y quién cubre si esa persona no está. Un aviso de «algo está mal» se contesta en 2 días hábiles: la plataforma lo promete.
- Un número o un grupo para que los vecinos pregunten. La plataforma todavía no tiene un canal de ayuda propio.
- Qué se hace si alguien cuenta un peligro: decirle que llame al 911. La plataforma no es para emergencias.

## 3. Revisar los datos

1. Abrir la ficha del lugar (`#/territorio/<clave>`) y mirar «Qué hay». Cada dato tiene que decir de dónde salió.
2. Recorrer la lista de barrios y parajes con alguien de ahí. Un barrio o un paraje que falta, o que está mal, se anota y lo carga quien opera el servidor. Una escuela, una plaza u otro lugar abierto a la comunidad se propone desde la misma ficha, con «Sumar un lugar que falta».
3. **(servidor)** Ver qué lugares no tienen un punto en el mapa. Esos no se pueden centrar:

   ```sql
   SELECT key, label FROM subnodos WHERE nodo_key = '<departamento>' AND lat IS NULL ORDER BY label;
   ```

   Al 1-ene-2027 faltan 25: Rawson 10, Rivadavia 8, Iglesia 4, y uno en Capital, 9 de Julio y Santa Lucía.
4. Sumar lo que haya con fuente pública: escuelas, centros de salud, calles. Cada carga entra por Gestión › Cargas de datos, con su fuente, y la avanza una cuenta de administración.
5. **No inventar ni poner ejemplos.** Un lugar con pocos datos dice «Sin dato todavía», y está bien.

## 4. Probar con tres vecinos

Seguir `docs/operativa/OP-R3-protocolo-alfa.md` con tres personas del lugar, en sus propios teléfonos y con datos móviles: crear la cuenta, contar un problema y ver en qué quedó.

- Se abre si al menos 2 de las 3 completan cada tarea sin ayuda y no queda ningún problema que no deje seguir.
- Probar también sin señal en un lugar donde de verdad falte.
- En el registro van P1, P2 y P3, nunca los nombres.

## 5. Invitar

1. Empezar con 30 a 50 personas. Que invite la persona referente, no la plataforma.
2. El enlace, por WhatsApp. Lo mejor es el de la ficha del lugar, para que no haya que buscarlo.
3. El afiche con QR, en A4 o agrandado a A3, para la unión vecinal, la escuela, el almacén o la sala de salud. Pedir permiso antes de pegarlo.

   ```
   node scripts/presentacion/afiche.mjs 'https://<dirección>/#/territorio/<clave>' afiche.pdf '<Nombre del lugar>'
   ```

   Leerlo con dos teléfonos antes de imprimir muchos.
4. Un encuentro de una hora, con gente que ayude a crear la cuenta. Si van a estar todos en el mismo wifi, **(servidor)** subir antes los dos límites por IP (`docs/RUNBOOK.md`, «Seguridad al publicar»).
5. Decir siempre lo mismo: qué es, que el nombre no se muestra, que no reemplaza al 911 ni al reclamo en el municipio, y que está en prueba.

## 6. Las primeras ocho semanas

Una vez por semana, entre las tres personas, veinte minutos:

- ¿Quedó algún reporte sin respuesta? Es lo primero.
- ¿Qué se contó más de una vez? Juntarlo y llevarlo a quien lo puede resolver.
- ¿Qué se arregló? Contarlo en el grupo: es lo que hace volver a la gente.
- ¿Alguien se trabó? Anotar dónde, sin su nombre.

El estado del lugar cambia solo: «En activación» con la persona referente ratificada, y «Activo» después de 8 semanas seguidas con alguna participación de vecinos. No se puede cambiar a mano.

## Cuándo parar

- **Se queda sin moderación:** si queda una sola persona, dejar de invitar hasta sumar otra. Si no queda ninguna, avisar en el grupo que los reportes no se están leyendo.
- **Algo sale mal con las ventas de un lugar:** una cuenta de administración frena los pedidos nuevos en Gestión › «Frenar los pedidos de un lugar».
- **Alguien escribió un dato de una persona en un reporte:** si está abierto, sacarlo primero, en Gestión, con «No corresponde», y averiguar después. No vuelve: si el problema era real, hay que contarlo de nuevo sin ese dato. Si ya está resuelto, Gestión no lo puede sacar: avisar en el momento a quien opera el servidor.

Parar no borra nada, y se puede volver a empezar.

## Qué falta para que esta guía alcance sola

- Una pantalla o un comando para dar y sacar el rol de moderación, con su sello.
- Una forma de que una persona deje de ser referente.
- Sacar de la vista un reporte ya resuelto. Hoy solo se puede desde la base.
- Recuperar la contraseña: hasta que haya correo saliente, quien la pierde no puede volver a entrar.
- La dirección pública y el servidor.
- Probarla: se escribió leyendo la plataforma, y todavía nadie abrió un lugar con ella. El lugar piloto es la primera prueba; lo que se aprenda ahí se corrige acá.
