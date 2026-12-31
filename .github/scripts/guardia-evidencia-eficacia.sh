#!/usr/bin/env bash
# Casos armados: la guardia de la evidencia tiene que atajar cada uno.
set -euo pipefail
S="$(cd "$(dirname "$0")" && pwd)/guardia-evidencia.sh"
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT

armar() {
  rm -rf "$T/pr"
  cp -r "$T/base" "$T/pr"
}
check() {
  if bash "$S" "$T/base" "$T/pr" "$3" > /dev/null 2>&1; then got=0; else got=1; fi
  if [ "$got" -ne "$2" ]; then
    echo "::error::Fallo de eficacia: $1 (esperaba $2, obtuve $got)"
    exit 1
  fi
  echo "ok: $1"
}

mkdir -p "$T/base/evidencia"
printf '%s\n' '# Registro' '| **EV-1** | algo, después de EV-9 | ok |' > "$T/base/EVIDENCIA.md"
printf '%s\n' '# EV-2 · Algo' 'Texto' > "$T/base/evidencia/EV-2.md"
echo 'Cómo se escribe' > "$T/base/evidencia/LEEME.md"

armar; check "sin cambios pasa" 0 0
armar; echo '# EV-3 · Otra' > "$T/pr/evidencia/EV-3.md"; check "una fila nueva pasa" 0 0
armar; echo '# EV-9 · Otra' > "$T/pr/evidencia/EV-9.md"; check "un número solo mencionado se puede usar" 0 0
armar; echo 'más' >> "$T/pr/evidencia/EV-2.md"; check "editar una fila falla" 1 0; check "editarla con label pasa" 0 1
armar; rm "$T/pr/evidencia/EV-2.md"; check "borrar una fila falla" 1 0; check "borrarla con label también falla" 1 1
armar; mv "$T/pr/evidencia/EV-2.md" "$T/pr/evidencia/EV-4.md"; check "cambiarle el número falla" 1 1
armar; echo '# EV-1 · Repetida' > "$T/pr/evidencia/EV-1.md"; check "un número ya usado en EVIDENCIA.md falla" 1 0
armar; echo '# EV-5 · Otra' > "$T/pr/evidencia/EV-3.md"; check "el título con otro número falla" 1 0
armar; echo '# EV-3 · Otra' > "$T/pr/evidencia/fila-3.md"; check "otro nombre de archivo falla" 1 0
armar; echo '| **EV-3** | nueva | ok |' >> "$T/pr/EVIDENCIA.md"; check "una fila nueva en EVIDENCIA.md falla" 1 0
armar; echo '| EV-3 | sin negrita | ok |' >> "$T/pr/EVIDENCIA.md"; check "tampoco sin negrita" 1 0
rm -r "$T/base/evidencia"; armar; mkdir "$T/pr/evidencia"; echo '# EV-3 · Otra' > "$T/pr/evidencia/EV-3.md"; check "la primera carpeta pasa" 0 0
