# ADR-097 · La sesión se renueva sola

Estado: propuesto con el paquete 8.1. Se ratifica con la firma de la DH en su PR. Completa el ADR-031 y cumple la parte de la cookie de la D-MA-26.

## Por qué

El pase para usar la plataforma dura 15 minutos y no se renovaba. Quien tardaba en escribir un reporte tenía que volver a poner la contraseña, y quien moderaba, varias veces por hora.

## Qué se decide

1. El pase sigue durando 15 minutos. Al entrar se abre además una **sesión larga**, que solo sirve para pedir otro pase.
2. La sesión larga va en una cookie que la página no puede leer. En la base queda su huella (SHA-256), el rol, la época de la cuenta y dos fechas. No se guarda la IP ni el modelo del teléfono.
3. **Cuánto dura:**

| Quién | Sin usarla | En total |
| --- | --- | --- |
| Cualquier persona | 30 días | 90 días |
| Quien modera o administra | 2 horas | 12 horas |

4. Se cierra al salir en ese teléfono, al cerrar en todos los dispositivos, al activar o quitar el segundo paso y al borrar la cuenta. Quien pierde el rol de moderar o administrar tiene que volver a entrar.
5. El secreto no cambia en cada renovación. Cambiarlo dejaría afuera a quien tiene dos pestañas abiertas o pierde la señal justo en ese momento.
6. La página renueva y repite el pedido sin que la persona lo note. Lo que estaba escribiendo no se pierde.
7. Si al entrar no se puede abrir la sesión larga, la persona entra igual por 15 minutos y se saca la cookie que hubiera: sería la de otra cuenta.
8. Un pedido que llega desde otro sitio no renueva ni cierra nada (`Sec-Fetch-Site: cross-site`).

## Qué no resuelve

- El pase de 15 minutos sigue guardado donde la página lo puede leer. Quien lograra meter código en la página podría usarlo mientras está abierta, aunque no llevarse la sesión larga.
- Salir en un teléfono sin conexión lo cierra en ese teléfono. En el servidor la sesión queda hasta que vence.
- El aviso de entrada desde un teléfono nuevo y la lista de teléfonos con sesión abierta van aparte.
