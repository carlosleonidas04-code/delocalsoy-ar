#!/usr/bin/env bash
# Guardia de la evidencia: una fila, un archivo (docs/evidencia/EV-###.md).
#
#   1. Una fila que ya está en la base no se edita. El label correccion-r9, que
#      aplica la DH, lo habilita; NUNCA habilita borrarla.
#   2. Cada archivo se llama como su número y empieza con «# EV-### · ».
#   3. Un número se usa una sola vez, contando los de docs/EVIDENCIA.md.
#   4. docs/EVIDENCIA.md no suma filas: quedó cerrado con las que tiene. Lo que
#      ya dice lo cuida guardia-docs.sh.
#
# Uso: guardia-evidencia.sh <docs-de-la-base> <docs-del-pr> <label-correccion: 0|1>
set -u

BASE="$1"
PR="$2"
LABEL="$3"
fail=0
falla() {
  echo "::error::$1"
  fail=1
}
filas() { grep -oE '^\| \*\*EV-[0-9]+\*\*' "$1/EVIDENCIA.md" 2>/dev/null | grep -oE 'EV-[0-9]+' | sort -u; }

for f in "$BASE"/evidencia/EV-*.md; do
  [ -e "$f" ] || continue
  n=$(basename "$f")
  if [ ! -f "$PR/evidencia/$n" ]; then
    falla "Falta docs/evidencia/$n. Una fila de evidencia no se borra ni cambia de número."
  elif [ "$LABEL" != "1" ] && ! cmp -s "$f" "$PR/evidencia/$n"; then
    falla "docs/evidencia/$n ya está en main y no se edita. Si es una corrección con mandato de la DH, lleva el label correccion-r9."
  fi
done

for f in "$PR"/evidencia/*; do
  [ -e "$f" ] || continue
  n=$(basename "$f")
  [ "$n" = "LEEME.md" ] && continue
  if ! [[ "$n" =~ ^EV-[1-9][0-9]*\.md$ ]]; then
    falla "docs/evidencia/$n: el archivo se llama EV-###.md, sin ceros adelante."
    continue
  fi
  ev="${n%.md}"
  [[ "$(head -n 1 "$f")" == "# $ev · "?* ]] || falla "docs/evidencia/$n tiene que empezar con «# $ev · » y su título."
  if filas "$PR" | grep -qx "$ev"; then
    falla "$ev ya está en docs/EVIDENCIA.md: usá el número siguiente."
  fi
done

nuevas=$(comm -13 <(filas "$BASE") <(filas "$PR"))
if [ -n "$nuevas" ]; then
  falla "docs/EVIDENCIA.md está cerrado. Pasá estas filas a docs/evidencia/, una por archivo: $(echo $nuevas)."
fi

exit "$fail"
