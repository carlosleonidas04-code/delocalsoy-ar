# La alfa en Codespaces

Un enlace público, por unas horas, con la plataforma completa y una base propia. Es para la ronda con P1, P2 y P3 (protocolo: `docs/operativa/OP-R3-protocolo-alfa.md`). Cuando se borra el Codespace, se borran las cuentas y los reportes de prueba.

## Una vez, antes del día

Hacelo desde una computadora: el editor de GitHub es incómodo en el celular.

1. En [github.com/settings/codespaces](https://github.com/settings/codespaces), poné «Default idle timeout» en **240** minutos. Si queda en 30, GitHub apaga la alfa en el medio de la ronda.
2. [Creá el Codespace](https://codespaces.new/carlosleonidas04-code/delocalsoy-ar?devcontainer_path=.devcontainer%2Falfa%2Fdevcontainer.json). Donde dice «Dev container configuration» tiene que decir **Alfa de DELocalSoy.AR**. Con 2 núcleos alcanza.
3. Esperá a que la terminal muestre **«Enlace de la alfa: https://…»**. La primera vez tarda varios minutos.
4. Abrí ese enlace en un Android con datos móviles, sin wifi, y hacé las tres tareas del protocolo.

## El día de la ronda

1. Media hora antes, abrí el mismo Codespace desde [github.com/codespaces](https://github.com/codespaces). Arranca solo, con el mismo enlace.
2. En cada celular, **abrí vos el enlace primero**. GitHub muestra una vez un aviso en inglés que dice que sigas solo si confiás en quien te mandó el enlace. Pasalo y recién ahí dale el celular a la persona: el aviso es de GitHub, no de la plataforma.
3. Dejá abierta la pestaña del Codespace. La terminal cuenta lo que va pasando, sin datos de nadie: «10:42:07 Enviar un reporte: listo».

## Hasta dónde llega

- **12 horas seguidas** como máximo. Después se apaga; al abrirlo de nuevo vuelve con los mismos datos.
- **Costo:** la cuenta gratis de GitHub incluye 120 horas de núcleo por mes, o sea 60 horas de alfa con 2 núcleos. Apagalo cuando no se use.
- **No es producción:** no hay copias de respaldo ni dirección propia. El servidor definitivo es la ola 7 del plan (#1115).

## Si algo no anda

| Qué pasa | Qué hacer |
|---|---|
| El enlace pide entrar a GitHub | El puerto quedó privado. En la pestaña PORTS o PUERTOS, fila 3000: Port Visibility, Public |
| La página no abre | En la terminal: `bash .devcontainer/alfa/arrancar.sh` |
| Se quiere empezar de cero | Borrar el Codespace y crear otro |

## Al terminar

Pasá los resultados al registro del protocolo y borrá el Codespace en [github.com/codespaces](https://github.com/codespaces), con «Delete».
