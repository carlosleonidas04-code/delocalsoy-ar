# ADR-096 · La base controla que ningún sello haya cambiado

Estado: propuesto con el paquete 2.18. Se ratifica con la firma de la DH en su PR.

## Por qué

La ficha de «Comprobar un registro» promete decir que un sello «no fue modificado» y cuántas huellas no coinciden. Con lo que había no se podía saber:

- La huella de un sello se calcula con su contenido en el orden en que llegó. La base guarda ese contenido en JSONB, que cambia el orden de las claves: al volver a calcularla da otra cosa aunque nadie lo haya tocado.
- Muchas huellas no salen del contenido completo. Las de las cargas iniciales son un nombre («seed-subnodo-…») y otras se calculan con datos que el sello no guarda, para no repetir un registro.
- En una base de prueba con 1.656 sellos, 10 huellas se pudieron recalcular directamente y 99 más probando órdenes. Otras 1.528 no dieron con ningún orden, y 19 tenían demasiadas claves para probar.

## Qué se decide

1. `events_raw` suma una columna, `control`. La escribe la base al guardar cada sello: es el SHA-256 de su id, su tipo, su huella, su fecha y su contenido, tal como quedaron guardados.
2. Comprobar un sello es volver a hacer esa cuenta y comparar.
3. **Ninguna huella cambia.** El ADR-032 y las reglas para no repetir un registro quedan igual.
4. Los sellos guardados antes de este cambio quedan sin control. La pantalla dice que son anteriores y que no se puede saber si cambiaron. No se les calcula uno ahora, porque los daría por buenos sin haberlos controlado.
5. `control` no sale en ninguna respuesta. Se calcula con los datos que el libro oculta: quien los tuviera podría confirmar de quién es un sello.
6. Un sello con datos de una persona no se comprueba por su huella. La respuesta es la misma que si no existiera.

## Qué no resuelve

- No avisa si alguien borra un sello.
- No frena a quien tenga permiso para escribir en la base y vuelva a hacer la cuenta. Tampoco a quien borre el control de un sello: pasa a mostrarse como anterior. Para eso hay que guardar una copia del control fuera del servidor, y se puede sumar al respaldo (7.5).
- Si se copian sellos de una base a otra con `INSERT` o `COPY`, se anota un control nuevo para cada uno y un sello cambiado antes pasa por bueno. Un respaldo completo conserva los originales. Ver `docs/BACKUPS.md`.
