#!/usr/bin/env bash
# Alfa (OP-ENV, #944): lo que se ve en la terminal al abrir el Codespace. El
# enlace y, debajo, una línea por cada cosa que pasa. Esas líneas también
# sirven para que GitHub no apague el Codespace por inactivo mientras alguien
# usa la alfa: el tráfico del enlace solo no cuenta como actividad.
set -euo pipefail
cd "$(dirname "$0")/../.."
bash .devcontainer/alfa/enlace.sh
echo "Dejá esta pestaña abierta. Acá se ve lo que pasa en la alfa:"
tail -n 0 -F /tmp/alfa/api.log 2> /dev/null | node .devcontainer/alfa/mirar.mjs
