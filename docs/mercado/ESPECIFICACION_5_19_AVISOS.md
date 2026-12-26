# Especificación del paquete 5.19 — Avisos: adentro y en el teléfono

| | |
|---|---|
| Estado | PROPUESTO. Queda RATIFICADO cuando la DH pone `r9-ratificado` en el pedido de fusión que suma este documento |
| Fecha | 24-dic-2026 |
| Base | `main @ a900664` |
| Autor | Claude (diseño y auditoría). Implementa agent-vibe, un pedido de fusión por parte; la DH ratifica cada uno |
| Reglas que aplica | ADR-095: D-MA-10, 24, 38 y 39 |
| Pantallas | Aprobadas: «Avisos para mí» y «Qué avisos veo», en `../pantallas/FICHAS_PANTALLAS_LO_BASICO.md`. Falta dibujar lo del teléfono, que ya se pidió |
| Ventana | La parte A, con el 5.7, desde el 1-feb-2027. La del teléfono, antes del primer pedido real |

## 1. Qué cambia para la persona

- **Cualquiera con cuenta** ve en un solo lugar lo que cambió en lo suyo y lo que tiene que contestar.
- **Quien vende** se entera de un pedido con la pantalla apagada, si quiere.
- **Quien compra** se entera de que su pedido salió o está en la puerta, si quiere.

Tres ideas ordenan todo: el aviso de adentro está siempre y el del teléfono es una ayuda; lo que llega al teléfono no lleva ningún dato, tampoco por error; y nadie se entera de un aviso ajeno, ni siquiera en un teléfono compartido.

## 2. Cómo está hoy

| Hoy | Problema |
|---|---|
| No hay ninguna tabla de avisos personales. La tabla `avisos` es la de cortes, clima y obras | El 5.7 y el 5.13 tienen que avisar y no tienen dónde |
| `apps/web/public/sw.js` guarda la portada para cuando no hay señal. No recibe avisos | No hay cómo avisar con la pantalla apagada |
| El ícono de la plataforma es solo SVG, y el manifiesto se agrega con código al abrir | En iPhone, el SVG recién sirve desde [iOS 26](https://firt.dev/notes/pwa-ios/). Antes, el ícono es una letra |
| La sesión dura 15 minutos y no se renueva | Quien toca un aviso tiene que escribir la contraseña cada vez. Lo resuelve el 8.1 |
| Un panel del laboratorio ya tira avisos del sistema si tiene permiso (`AdminSovereigntyDashboard.tsx:690`) | El permiso se va a dar para el mercado. Se quita en la parte C |

## 3. Las clases de aviso

El catálogo vive en `packages/contracts/src/avisosPropios.ts`. Cada clase dice su grupo, su frase, a qué pantalla lleva, si se puede apagar y si va al teléfono. Una clase que no está en el catálogo no se puede guardar.

| Clase | A quién | Se apaga | Teléfono | La suma |
|---|---|---|---|---|
| Se comprobó, hay que corregir o no se comprobó que sos titular | Quien reclamó | No | No | 5.7 |
| Cambió tu cuenta para cobrar | Titular | No | **Sí** | 5.7 |
| Tu cuenta para cobrar coincide o no coincide | Titular | No | No | 5.7 |
| El comercio pasó a otra persona | Los dos titulares | No | No | 5.7 |
| Cambió el teléfono de tu comercio | Titular | No | No | 5.8 |
| Se decidió sobre tu oferta | Titular | No | No | 5.13 |
| Alguien avisó que algo cambió en una oferta | Titular | Sí | No | 5.10 |
| Tus pedidos están frenados, o ya no | Titular | No | No | 5.13 |
| Se decidió sobre algo que avisaste | Quien avisó, si tiene cuenta | Sí | No | 5.13 |
| Contestaron tu segunda revisión | Quien la pidió | No | No | 5.13 |
| Toca mirar de nuevo el freno de un lugar | Administración | No | No | 5.13 |
| Pedido nuevo | Titular | No | **Sí** | 5.11 |
| Dice que pagó | Titular | No | **Sí** | 5.11 |
| Un problema con un pedido | Titular | No | **Sí** | 5.11 |
| Un arrepentimiento | Titular | No | **Sí** | 5.11 |
| Te quedan 2 días para devolver una plata | Titular | No | No | 5.11 |
| Cambiaron las condiciones | Titular | No | No | 5.12 |
| Se decidió sobre lo que anotaste | Quien lo anotó | Sí | No | 5.4 |
| Contestaron tu ofrecimiento | Titular | No | No | 5.4 |
| Quedan 10 días para contar cómo va | Titular | Sí | No | 5.4 |
| Cancelaron un pedido | Titular | No | No | 5.11 |
| Contestaron tu presupuesto | Titular | Sí | No | 5.11 |
| Tus pedidos quedaron en pausa | Titular | No | No | 5.17 |
| Eligieron sobre un pedido | Titular | No | No | 5.17 |
| Te devuelven un producto | Titular | No | No | 5.17 |
| Aceptado, o no puede | Quien compra | Sí | **Sí** | 5.11 |
| Salió | Quien compra | Sí | **Sí** | 5.17 |
| Está en la puerta | Quien compra | Sí | **Sí** | 5.17 |
| Te toca elegir algo | Quien compra | No | **Sí** | 5.11 |
| Contestaron tu problema | Quien compra | No | No | 5.11 |
| Te hicieron una pregunta | Titular | Sí | **Sí** | 5.20 |
| Contestaron tu pregunta | Quien preguntó | Sí | No | 5.20 |
| Un teléfono dejó de recibir avisos | Quien lo prendió | No | No | 5.19 |

- «Se apaga: Sí» quiere decir que se apaga con su grupo, como en la ficha. Lo que se apaga adentro tampoco va al teléfono.
- Las que van al teléfono son las de la D-MA-38 y ninguna más. Sumar una pide `r9-ratificado`: el archivo se suma a CODEOWNERS.
- La pantalla muestra solo los grupos que ya tienen alguna clase andando. «Propuestas» y «Decisiones» los suma el paquete de cada uno.
- «Tus reportes» queda para después: un reporte guarda un seudónimo y no la cuenta. Sumarlo es elegir si se guarda, y no se decide acá.
- Los tres avisos fijos entre quien compra y quien reparte («Avisos del pedido») son otra cosa: tienen su pantalla y van con el 5.17.

## 4. Datos

Tres tablas nuevas. Se borran solas con la cuenta.

### `avisos_propios`

| Campo | Qué guarda |
|---|---|
| `id`, `usuario_id`, `clase` | De quién es y cuál |
| `objeto_tipo`, `objeto_id` | Sobre qué: un comercio, una oferta, un pedido, una decisión |
| `hecho` | El código de lo que lo causó. Único con `usuario_id` y `clase`, para que un reintento no avise dos veces |
| `creado_en`, `visto_en` | |
| `telefono` | `no_va`, `espera`, `enviado`, `sin_telefono`, `vencido` |
| `telefono_desde`, `telefono_hasta`, `telefono_intentos` | Desde cuándo se puede mandar y hasta cuándo sirve |

**No guarda ningún texto.** El nombre del comercio, el de la oferta y el motivo de una decisión se leen de su lugar al abrir la lista, con el permiso de ese momento. Si la persona ya no puede verlo, porque el comercio pasó a otro titular o la oferta se sacó, el aviso queda sin el nombre. Así no hay copias para corregir ni para borrar.

### `avisos_preferencias`

`usuario_id`, `grupo`, `prendido`. Solo se guarda lo que la persona cambió.

### `telefonos_con_avisos`

| Campo | Qué guarda |
|---|---|
| `id`, `usuario_id` | |
| `direccion`, `clave`, `secreto` | Lo que da el navegador para poder mandarle. La dirección es única |
| `nombre` | «Teléfono Android», «iPhone» o «Computadora», de una lista cerrada. Sin modelo ni versión |
| `sesion` | El `session_epoch` del momento en que se prendió |
| `creado_en`, `ultimo_envio_en` | |

`direccion`, `clave` y `secreto` no salen en ninguna respuesta ni en los registros del servidor. Hasta 5 teléfonos por cuenta: al sumar el sexto, la pantalla pide sacar uno.

**Cuánto se guarda.** Los avisos, 90 días. El worker los borra una vez por hora, y la lectura ya filtra por fecha: si el worker está caído, un aviso viejo tampoco se ve.

## 5. Una sola forma de avisar

`packages/db/src/avisar.ts`, porque la usan la API y el worker:

```ts
/** Deja el aviso en la misma transacción que lo causó. Si el hecho no se guarda, el aviso tampoco. */
export function avisar(tx: Tx, a: {
  para: string[];           // cuentas
  clase: ClaseDeAviso;
  objeto: { tipo: ObjetoDeAviso; id: string };
  hecho: string;
  telefonoDesde?: Date;     // si el local está cerrado, cuándo abre
}): Promise<void>;
```

- Se llama adentro de `escribir`, en `registrar()`. No manda nada: deja la fila y el worker la manda.
- No recibe texto. Quien programa otro paquete no tiene dónde poner un dato.
- Quien hizo la acción no recibe un aviso de lo que hizo, salvo «Cambió tu cuenta para cobrar»: ese le llega justamente por si no fue esa persona.
- Los de un comercio van a su titular comprobado. Cuando exista el equipo (5.18), cada rol recibe los de su tarea.

## 6. Rutas

Todas piden sesión y son sobre lo propio. Lo ajeno contesta 404.

| Ruta | Qué hace | Reglas |
|---|---|---|
| `GET /api/me/avisos?grupo=&antes=` | La lista, de a 30, lo más nuevo primero, y cuántos hay nuevos | |
| `GET /api/me/avisos/nuevos` | Solo el número | La pantalla lo pide al abrir, al volver y como mucho una vez por minuto |
| `POST /api/me/avisos/:id/visto` | Lo marca | |
| `POST /api/me/avisos/vistos` | Marca todos los que se ven | Lleva la fecha del más nuevo de la pantalla. Uno que entra mientras se toca el botón no queda visto |
| `GET` y `PUT /api/me/avisos/preferencias` | Lo prendido y lo apagado | 400 si se intenta apagar lo que no se apaga |
| `GET /api/me/avisos/telefonos` | Qué teléfonos tienen avisos: nombre y desde cuándo | Con la clave pública del servidor para poder prenderlos |
| `POST /api/me/avisos/telefonos` | Prende este teléfono | §7. 10 por día |
| `DELETE /api/me/avisos/telefonos/:id`, y sin `:id` | Apaga uno o todos | |
| `POST /api/me/avisos/telefonos/:id/probar` | Manda uno de prueba | 5 por hora |

- Marcar visto y elegir preferencias no deja sello: cuándo leyó algo una persona no es historia de la plataforma. Prender o apagar un teléfono deja `cuenta.avisos_telefono` con `accion`, y va en `TIPOS_SOLO_CONTEO`. Necesita su frase en `sellosEnPalabras.ts` y su fila en `docs/MATRIZ_SELLOS.md`.
- `GET /api/me/export` suma los avisos, las preferencias y los teléfonos, sin `direccion`, `clave` ni `secreto`.

## 7. En el teléfono

### Prenderlo

- El permiso del sistema se pide solo cuando la persona toca «Prender». Nunca al entrar. `requestPermission` aparece en un solo archivo y una prueba lo comprueba.
- Se ofrece en dos momentos, una vez cada uno: al comercio cuando empieza a recibir pedidos y a quien compra después de confirmar el suyo. Si dice que no, no se vuelve a ofrecer. Queda en «Qué avisos veo».
- Al prenderlo se ofrece el de prueba. Un comercio necesita saber si suena antes de confiar.

| Situación | Qué muestra la pantalla |
|---|---|
| iPhone, desde el navegador | Los pasos para agregarla a la pantalla de inicio. Al abrirla desde ahí hay que entrar de nuevo: [no comparte nada con Safari](https://bugs.webkit.org/show_bug.cgi?id=181849) |
| iPhone con menos de iOS 16.4, o un navegador que no puede | «Este teléfono no puede recibirlos. Los avisos están siempre acá» |
| Permiso bloqueado | Cómo desbloquearlo en ese sistema. El botón no insiste |
| Android, comercio | Aconseja agregarla a la pantalla de inicio: Chrome les [saca el permiso](https://blog.google/chromium/automatic-notification-permission/?hl=en) a los sitios que se usan poco, y a los agregados no |
| El servidor no tiene las claves | «Por ahora no se puede prender». Lo de adentro sigue |

### Qué se manda

Viajan cuatro cosas, cifradas: la clase, el código del aviso, si son varios y hasta cuándo sirve. La frase la pone el teléfono, de una lista que está en `sw.js`. Una prueba compara esa lista con el catálogo.

| Clase | Lo que se lee con el teléfono bloqueado |
|---|---|
| Pedido nuevo | Tenés un pedido nuevo · Tenés pedidos nuevos |
| Dice que pagó | Te avisan que pagaron un pedido |
| Un problema | Hay un problema con un pedido |
| Un arrepentimiento | Alguien se arrepintió de una compra |
| Cambió tu cuenta para cobrar | Cambió tu cuenta para cobrar. Si no fuiste vos, entrá ahora |
| Te hicieron una pregunta | Te hicieron una pregunta |
| Aceptado | Aceptaron tu pedido |
| No puede | No pueden con tu pedido |
| Salió | Tu pedido salió |
| Está en la puerta | Tu pedido está en la puerta |
| Te toca elegir algo | Te toca elegir algo de un pedido |
| De prueba | Así te van a llegar los avisos |
| Una que el teléfono no conoce, o que venció | Tenés algo nuevo |

- Tocarlo abre ese aviso adentro de la plataforma, con la sesión de siempre. Si no hay sesión, primero se entra. Si la cuenta que está abierta es otra, no lo encuentra y muestra los avisos propios.
- Cada aviso que llega se muestra, también con la plataforma abierta. [WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) corta los avisos de un sitio que no los muestra.

**Lo que ve el servicio de Apple, Google o Mozilla:** a qué teléfono y cuándo. Para que no pueda deducir más, todos se mandan con el mismo tamaño, la misma urgencia y el mismo vencimiento, 4 horas desde que se puede mandar. «Está en la puerta» sirve 15 minutos: eso viaja cifrado, y si llega tarde el teléfono muestra «Tenés algo nuevo».

### Cómo lo manda el worker

Una pasada más en `apps/worker/src/index.ts`, cada 5 segundos: hasta 20 avisos, en paralelo, con 5 segundos de espera como mucho cada uno, para no frenar a las otras tareas.

- **Antes de mandar** comprueba que el aviso no se vio, que su clase sigue prendida, que no venció y que `sesion` es igual al `session_epoch` de la cuenta. Con eso, cerrar todas las sesiones corta los avisos en el momento.
- **De a uno por minuto.** Por cuenta y clase suena como mucho una vez por minuto. Los que entran en el medio salen juntos en el siguiente.
- **Con el local cerrado.** Los de un comercio esperan a que abra el local o los pedidos (D-MA-10). La excepción es el cambio de la cuenta para cobrar. Hasta que existan los horarios del 5.17, salen en el momento.
- **Si el servicio contesta** 404 o 410, el teléfono se borra y queda adentro «Un teléfono dejó de recibir avisos». Con 429 o 5xx se reintenta 3 veces, respetando el tiempo que pide. Con otro error se anota el código, sin la dirección, y no se borra nada.
- Un reintento puede llegar dos veces. El segundo reemplaza al primero en la pantalla.

### Cuándo se corta

| Qué pasa | Qué hace |
|---|---|
| «Apagar» en «Qué avisos veo» | Se borra la fila y el navegador se da de baja |
| «Salir» en ese teléfono | Lo mismo, antes de cerrar la sesión. Si no hay señal, el navegador deja de mostrarlos igual |
| «Cerrar todas las sesiones», cambiar la contraseña (8.3) o frenar un cambio de cuenta para cobrar | Se cortan todos los teléfonos. Al entrar de nuevo se prenden con un toque |
| Entra otra cuenta y prende los avisos en el mismo teléfono | El teléfono pasa a esa cuenta. Hacen falta la misma dirección, la misma clave y el mismo secreto: con la dirección sola no se le saca el teléfono a nadie |

## 8. Seguridad del envío

- **A dónde se puede mandar.** El servidor le escribe a una dirección que manda el navegador. Sin control, alguien puede hacer que el servidor le escriba a una máquina de adentro. Se acepta solo `https`, sin usuario ni puerto, con el host completo en esta lista: `fcm.googleapis.com`, `updates.push.services.mozilla.com`, o que termine en `.push.apple.com` o `.notify.windows.com`. Se comprueba al guardar y al mandar. No se siguen redirecciones. El de Apple sale de [WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/); los otros tres se confirman con una suscripción real de cada navegador antes de cerrar la parte C.
- **El cifrado** es el del [RFC 8291](https://datatracker.ietf.org/doc/html/rfc8291) y la firma del servidor, la del [RFC 8292](https://www.rfc-editor.org/rfc/rfc8292.html), con `node:crypto` y sin dependencias nuevas, como el segundo paso. El RFC trae un ejemplo entero con sus claves: es la primera prueba.
- **Variables nuevas:** `AVISOS_CLAVE_PUBLICA`, `AVISOS_CLAVE_PRIVADA` y `AVISOS_CONTACTO`, que es una página de contacto y nunca el correo de una persona. Se generan con un comando, como `segundo-paso`. Sin ellas no se prende ningún teléfono (503) y el resto sigue. Si cambian, todos los teléfonos se vuelven a prender: va al RUNBOOK.
- **El servidor** necesita salida a esos cuatro servicios. Se suma a lo que se pide en el 7.2.

## 9. En cuántas partes se hace

| Parte | Qué entra | Necesita |
|---|---|---|
| A | Las tablas `avisos_propios` y `avisos_preferencias`, el catálogo, `avisar()`, la lista, vistos, preferencias, el borrado y la copia de los datos | Nada. Va antes o junto con la parte A del 5.7 |
| B | «Avisos para mí», «Qué avisos veo» y el número en «Mi cuenta» | A y el 2.9 |
| C | El teléfono: tabla, rutas, envío, `sw.js`, íconos PNG, manifiesto fijo en `index.html` y pantallas | B, el 8.1, los dibujos y un servidor con `https` |
| D | Las clases de pedidos y la espera con el local cerrado | C, el 5.11 y el 5.17 |

Desde la parte A, el 5.7 y el 5.13 llaman a `avisar()` y no guardan avisos por su cuenta. Lo que esos paquetes dicen de «mandar un correo» sigue esperando al 8.2.

**El 8.1 pasa a ser condición de la parte C.** Con una sesión de 15 minutos, quien recibe un pedido tiene que escribir la contraseña con el cliente esperando. No hace falta para las partes A y B.

## 10. Listo cuando

Quien no lo programó intenta cada uno y ninguno funciona. Cada uno queda además como prueba automática, salvo el 16.

| # | Intento | Tiene que pasar |
|---|---|---|
| 1 | Leer, contar o marcar un aviso de otra cuenta | 404, y el número propio no cambia |
| 2 | Buscar un nombre, un comercio, un monto, una dirección o un producto en `avisos_propios` y en lo que se le manda al teléfono, ya descifrado | No aparece |
| 3 | Leer como titular anterior un aviso viejo del comercio que ya pasó | El aviso está, sin nombre ni enlace |
| 4 | Mandar dos veces el mismo pedido | Un aviso |
| 5 | Hacer fallar la operación después de avisar | Ningún aviso |
| 6 | Prender un teléfono con `http`, con puerto, con `localhost`, con una IP o con `fcm.googleapis.com.otro.com` | 400, y el servidor no se conecta a ningún lado |
| 7 | Contestar con una redirección desde el servicio de avisos | No se sigue |
| 8 | Prender un teléfono ajeno sabiendo su dirección | 400, y el teléfono sigue en su cuenta |
| 9 | Cerrar todas las sesiones y mandar un pedido enseguida | El teléfono no recibe nada |
| 10 | Salir en un teléfono compartido y que entre otra persona | No llega ninguno de la primera cuenta |
| 11 | Dejar el worker apagado 5 horas y prenderlo | No suena nada viejo. Adentro están todos |
| 12 | Mandar 30 pedidos en un minuto al mismo comercio | Suena una vez, y una más al minuto siguiente |
| 13 | Apagar «Mis pedidos y mi comercio» y recibir un pedido | Llega igual, porque hay que contestarlo |
| 14 | Pedir a las 3 de la mañana a un comercio cerrado | Adentro está. El teléfono suena cuando abre |
| 15 | Borrar la cuenta con teléfonos prendidos | No queda ninguna fila y no se manda nada más |
| 16 | Con un Android y un iPhone reales, pantalla apagada: prender, probar y recibir un pedido | Llegan los dos y no muestran ningún dato |

Además: el ejemplo del RFC 8291 da el mismo resultado; sin permiso, todo el camino de compra funciona igual; y accesibilidad AA de las pantallas a 390 y 360 px, en claro y oscuro.

## 11. Lo que decide la DH al firmar

1. **Con el local cerrado no suena.** Los avisos de quien vende esperan a que abra, salvo el cambio de la cuenta para cobrar (§7).
2. **Lo que hay que contestar no se apaga** adentro. En el teléfono manda la persona: lo apaga entero cuando quiere (§3).
3. **El botón de prueba** y el aviso de que un teléfono dejó de recibir (§3 y §7).
4. **Los números para empezar:** 5 teléfonos por cuenta, una vez por minuto por clase y 4 horas de vencimiento.
5. **Las frases** que se leen con el teléfono bloqueado (§7).
6. **El 8.1, sesión que se renueva, va antes** de la parte del teléfono (§9).

Para el abogado, sin frenar este paquete: si mandar por un servicio de afuera del país pide algo más que decirlo. Ya está en la lista de la sección 15 del ADR-095.

## 12. Cómo quedó la parte A (EV-330)

- **El catálogo** está en `packages/contracts/src/avisosPropios.ts`, con las siete clases que ya andan: cuatro de titulares y tres de la cuenta para cobrar. «Dejaste de ser titular» no estaba en la tabla del §3 y se suma. Las demás las trae cada paquete.
- **`avisar()` está en `apps/api/src/lib/avisar.ts`**, porque hoy solo avisa la API. Pasa a `packages/db` cuando el worker necesite avisar.
- **Las columnas del teléfono** (`telefono`, `telefono_desde`, `telefono_hasta`, `telefono_intentos`) van con la parte C, que es quien las usa.
- **Hoy no se puede apagar ningún grupo:** las siete clases te pueden hacer perder un plazo o plata. `PUT /avisos/preferencias` ya funciona y lo dice.
- **`POST /avisos/vistos` pide `hasta`**, la fecha del más nuevo que se ve. Uno que entra mientras se toca el botón no queda visto.
- **El nombre del comercio** se muestra solo a quien es titular, tiene un reclamo abierto o uno sin comprobar. A quien dejó de serlo le llega el aviso sin nombre ni enlace.
- **La limpieza del worker** pasa a correr cada hora.
