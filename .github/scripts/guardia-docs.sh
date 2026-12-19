#!/usr/bin/env bash
# Guardia de documentos (Ola 0; incidente del #1054, lecciones #1019 y #1024).
#
# Reglas que cuida:
#   1. La primera línea de docs/EVIDENCIA.md y docs/DECISIONES.md no cambia.
#   2. No se borran filas (líneas que empiezan con '|') de ninguno de los dos:
#      DECISIONES.md edita filas al ratificar, pero no las borra;
#      EVIDENCIA.md es de solo agregar.
#   3. EVIDENCIA.md no toca líneas existentes: el contenido de la base queda
#      como prefijo byte a byte del archivo nuevo.
#
# El label de corrección (correccion-r9, que aplica la DH) habilita tocar
# líneas existentes (reglas 1 y 3); NUNCA habilita borrar filas (regla 2).
#
# Uso: guardia-docs.sh <archivo-base> <archivo-pr> <modo: evidencia|decisiones> <label-correccion: 0|1>
set -u

BASE="$1"
PR="$2"
MODO="$3"
LABEL="$4"

fail=0

if [ "$LABEL" = "1" ]; then
  bypass=1
else
  bypass=0
fi

# Regla 1: primera línea
if [ "$bypass" = "0" ]; then
  base_primera=$(head -n 1 "$BASE")
  pr_primera=$(head -n 1 "$PR")
  if [ "$base_primera" != "$pr_primera" ]; then
    echo "::error::La primera línea cambió: «${base_primera}» → «${pr_primera}». El título del registro no se toca (incidente del #1054; lecciones #1019 y #1024). Si es una corrección con mandato de la DH, aplicá el label correccion-r9."
    fail=1
  fi
fi

# Regla 2: filas (sin bypass: las filas no se borran nunca)
base_filas=$(grep -c '^|' "$BASE")
pr_filas=$(grep -c '^|' "$PR")
if [ "$pr_filas" -lt "$base_filas" ]; then
  echo "::error::Se borraron filas: ${base_filas} → ${pr_filas}. DECISIONES.md edita filas al ratificar, pero no las borra; EVIDENCIA.md es de solo agregar. El label de corrección NO habilita borrar filas."
  fail=1
fi

# Regla 3: EVIDENCIA.md es de solo agregar (prefijo byte a byte)
if [ "$MODO" = "evidencia" ] && [ "$bypass" = "0" ]; then
  base_bytes=$(wc -c < "$BASE")
  head -c "$base_bytes" "$PR" > /tmp/guardia-docs-prefijo.md
  if ! cmp -s "$BASE" /tmp/guardia-docs-prefijo.md; then
    echo "::error::Se tocaron líneas existentes de EVIDENCIA.md, que es de solo agregar (incidente del #1054). Si es una corrección con mandato de la DH, aplicá el label correccion-r9."
    fail=1
  fi
fi

exit "$fail"
